
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

type CartItemInput = {
  productId: string;
  productUnitId: string | null;
  quantity: number;
};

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

  let body: { items?: unknown };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request body." },
      { status: 400 }
    );
  }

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

  const items: CartItemInput[] = [];

  for (const item of body.items) {
    if (
      !item ||
      typeof item.productId !== "string" ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 10000 ||
      (
        item.productUnitId !== undefined &&
        item.productUnitId !== null &&
        typeof item.productUnitId !== "string"
      )
    ) {
      return NextResponse.json(
        { message: "One or more cart items are invalid." },
        { status: 400 }
      );
    }

    const productUnitId = item.productUnitId ?? null;

    if (productUnitId && item.quantity !== 1) {
      return NextResponse.json(
        { message: "Each manufactured physical product must be sold individually." },
        { status: 400 }
      );
    }

    items.push({
      productId: item.productId,
      productUnitId,
      quantity: item.quantity,
    });
  }

  const unitIds = items
    .map((item) => item.productUnitId)
    .filter((id): id is string => id !== null);

  if (new Set(unitIds).size !== unitIds.length) {
    return NextResponse.json(
      { message: "The same physical product cannot appear twice in one sale." },
      { status: 400 }
    );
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

    const productIds = [...new Set(items.map((item) => item.productId))];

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

    if (products.size !== productIds.length) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { message: "A product in your cart is no longer available." },
        { status: 400 }
      );
    }

    // Lock every manufacturer product unit before checking its sale status.
    const manufacturerUnits = new Map<string, {
      id: string;
      retail_barcode: string;
      unit_status: string;
      batch_status: string;
    }>();

    if (unitIds.length > 0) {
      const unitsResult = await client.query(
        `SELECT
           pu.id,
           pu.retail_barcode,
           pu.status AS unit_status,
           b.status AS batch_status
         FROM product_units pu
         JOIN batches b ON b.id = pu.batch_id
         WHERE pu.id = ANY($1::text[])
         FOR UPDATE OF pu`,
        [unitIds]
      );

      for (const unit of unitsResult.rows) {
        manufacturerUnits.set(unit.id, unit);
      }

      if (manufacturerUnits.size !== unitIds.length) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "A manufactured product could not be found." },
          { status: 404 }
        );
      }
    }

    const saleItems = [];

    for (const item of items) {
      const product = products.get(item.productId)!;
      const unitPrice = Number(product.unit_price);

      if (!Number.isFinite(unitPrice) || unitPrice < 0) {
        throw new Error("Invalid product price.");
      }

      if (item.productUnitId) {
        const unit = manufacturerUnits.get(item.productUnitId)!;

        if (
          unit.unit_status !== "active" ||
          unit.batch_status !== "active"
        ) {
          await client.query("ROLLBACK");

          return NextResponse.json(
            { message: "A manufactured product is no longer available for sale." },
            { status: 409 }
          );
        }

        if (unit.retail_barcode !== product.barcode) {
          await client.query("ROLLBACK");

          return NextResponse.json(
            { message: "The manufactured product does not match its retail catalogue entry." },
            { status: 400 }
          );
        }

        const soldResult = await client.query(
          `SELECT 1
           FROM retail_sale_items rsi
           JOIN retail_sales rs ON rs.id = rsi.sale_id
           WHERE rsi.product_unit_id = $1
             AND rs.status = 'completed'
           LIMIT 1`,
          [item.productUnitId]
        );

        if (soldResult.rows.length > 0) {
          await client.query("ROLLBACK");

          return NextResponse.json(
            { message: "This physical product has already been sold." },
            { status: 409 }
          );
        }
      } else if (product.barcode.startsWith("VMR-")) {
        await client.query("ROLLBACK");

        return NextResponse.json(
          { message: "A VeriMark manufacturer product must be linked to its product unit." },
          { status: 400 }
        );
      }

      saleItems.push({
        productId: product.id,
        productUnitId: item.productUnitId,
        barcode: product.barcode,
        productName: product.product_name,
        quantity: item.quantity,
        unitPrice,
        lineTotal:
          Math.round(unitPrice * item.quantity * 100) / 100,
      });
    }

    const subtotal =
      Math.round(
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
           id,
           sale_id,
           product_id,
           product_unit_id,
           barcode,
           product_name,
           quantity,
           unit_price,
           line_total
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          randomUUID(),
          saleId,
          item.productId,
          item.productUnitId,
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
