
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session || !session.user.emailVerified) {
    return NextResponse.json(
      { message: "Please sign in with a verified account." },
      { status: 401 }
    );
  }

  const body = await request.json();

  if (
    !Array.isArray(body.items) ||
    body.items.length === 0 ||
    body.items.length > 100
  ) {
    return NextResponse.json(
      { message: "Your cart is empty or contains too many items." },
      { status: 400 }
    );
  }

  const items: { productId: string; quantity: number }[] = [];

  for (const item of body.items) {
    if (
      typeof item.productId !== "string" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 10000
    ) {
      return NextResponse.json(
        { message: "One or more cart items are invalid." },
        { status: 400 }
      );
    }

    items.push({
      productId: item.productId,
      quantity: item.quantity,
    });
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const membership = await client.query(
      `SELECT s.id
       FROM retail_store_members m
       JOIN retail_stores s ON s.id = m.store_id
       WHERE m.user_id = $1
         AND m.status = 'active'
         AND s.status = 'active'
       LIMIT 1
       FOR UPDATE OF s`,
      [session.user.id]
    );

    const store = membership.rows[0];

    if (!store) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { message: "No active retail store found." },
        { status: 403 }
      );
    }

    const productIds = items.map((item) => item.productId);

    const productsResult = await client.query(
      `SELECT id, barcode, product_name, unit_price
       FROM retail_products
       WHERE store_id = $1
         AND status = 'active'
         AND id = ANY($2::text[])
       FOR SHARE`,
      [store.id, productIds]
    );

    const products = new Map(
      productsResult.rows.map((product) => [product.id, product])
    );

    if (products.size !== new Set(productIds).size) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { message: "A product in your cart is no longer available." },
        { status: 400 }
      );
    }

    const saleItems = items.map((item) => {
      const product = products.get(item.productId)!;
      const unitPrice = Number(product.unit_price);

      return {
        productId: product.id,
        barcode: product.barcode,
        productName: product.product_name,
        quantity: item.quantity,
        unitPrice,
        lineTotal: Math.round(unitPrice * item.quantity * 100) / 100,
      };
    });

    const subtotal = Math.round(
      saleItems.reduce((sum, item) => sum + item.lineTotal, 0) * 100
    ) / 100;

    const saleId = randomUUID();
    const receiptNumber =
      `VM-${Date.now()}-${randomUUID().slice(0, 6).toUpperCase()}`;

    await client.query(
      `INSERT INTO retail_sales (
         id, store_id, cashier_user_id, receipt_number,
         subtotal, total, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, 'completed')`,
      [
        saleId,
        store.id,
        session.user.id,
        receiptNumber,
        subtotal,
        subtotal,
      ]
    );

    for (const item of saleItems) {
      await client.query(
        `INSERT INTO retail_sale_items (
           id, sale_id, product_id, barcode, product_name,
           quantity, unit_price, line_total
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          randomUUID(),
          saleId,
          item.productId,
          item.barcode,
          item.productName,
          item.quantity,
          item.unitPrice,
          item.lineTotal,
        ]
      );
    }

    await client.query("COMMIT");

    return NextResponse.json(
      {
        message: "Sale completed successfully.",
        sale: {
          id: saleId,
          receiptNumber,
          subtotal,
          total: subtotal,
          items: saleItems,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    console.error("Retail sale error:", error);

    return NextResponse.json(
      { message: "Unable to complete this sale." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
