
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

async function getRetailStore(userId: string) {
  const result = await db.query(
    `SELECT s.id, s.store_name
     FROM retail_store_members m
     JOIN retail_stores s ON s.id = m.store_id
     WHERE m.user_id = $1
       AND m.status = 'active'
       AND s.status = 'active'
     LIMIT 1`,
    [userId]
  );

  return result.rows[0] ?? null;
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session || !session.user.emailVerified) {
      return NextResponse.json(
        { message: "Please sign in with a verified account." },
        { status: 401 }
      );
    }

    const store = await getRetailStore(session.user.id);

    if (!store) {
      return NextResponse.json(
        { message: "No active retail store found." },
        { status: 403 }
      );
    }

    const barcode = request.nextUrl.searchParams.get("barcode")?.trim();

    if (!barcode) {
      return NextResponse.json(
        { message: "A barcode is required." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `SELECT id, barcode, product_name, unit_price
       FROM retail_products
       WHERE store_id = $1
         AND barcode = $2
         AND status = 'active'
       LIMIT 1`,
      [store.id, barcode]
    );

    if (!result.rows[0]) {
      return NextResponse.json(
        { message: "Product not found.", product: null },
        { status: 404 }
      );
    }

    return NextResponse.json({ product: result.rows[0] });
  } catch (error) {
    console.error("Retail product lookup error:", error);
    return NextResponse.json(
      { message: "Unable to look up this product." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session || !session.user.emailVerified) {
      return NextResponse.json(
        { message: "Please sign in with a verified account." },
        { status: 401 }
      );
    }

    const store = await getRetailStore(session.user.id);

    if (!store) {
      return NextResponse.json(
        { message: "No active retail store found." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const barcode =
      typeof body.barcode === "string" ? body.barcode.trim() : "";
    const productName =
      typeof body.productName === "string" ? body.productName.trim() : "";
    const unitPrice = Number(body.unitPrice);

    if (
      !barcode ||
      barcode.length > 100 ||
      !productName ||
      productName.length > 255 ||
      !Number.isFinite(unitPrice) ||
      unitPrice < 0 ||
      unitPrice > 9999999999.99
    ) {
      return NextResponse.json(
        { message: "Enter a valid barcode, product name and price." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `INSERT INTO retail_products (
         id, store_id, barcode, product_name, unit_price
       )
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (store_id, barcode)
       DO UPDATE SET
         product_name = EXCLUDED.product_name,
         unit_price = EXCLUDED.unit_price,
         status = 'active',
         updated_at = NOW()
       RETURNING id, barcode, product_name, unit_price`,
      [
        randomUUID(),
        store.id,
        barcode,
        productName,
        unitPrice,
      ]
    );

    return NextResponse.json(
      {
        message: "Product saved successfully.",
        product: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Retail product save error:", error);
    return NextResponse.json(
      { message: "Unable to save this product." },
      { status: 500 }
    );
  }
}
