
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

    if (!barcode || barcode.length > 100) {
      return NextResponse.json(
        { message: "A valid barcode is required." },
        { status: 400 }
      );
    }

    // First, check whether this is an individual VeriMark product.
    const manufacturerResult = await db.query(
      `SELECT
         pu.id AS product_unit_id,
         pu.retail_barcode AS barcode,
         pu.serial_number,
         pu.status AS unit_status,
         b.product_name,
         b.product_category,
         b.status AS batch_status,
         c.registered_name AS manufacturer
       FROM product_units pu
       JOIN batches b ON b.id = pu.batch_id
       JOIN companies c ON c.id = b.company_id
       WHERE pu.retail_barcode = $1
       LIMIT 1`,
      [barcode]
    );

    if (manufacturerResult.rows[0]) {
      const unit = manufacturerResult.rows[0];

      if (
        unit.unit_status !== "active" ||
        unit.batch_status !== "active"
      ) {
        return NextResponse.json(
          { message: "This manufactured product is not available for sale." },
          { status: 409 }
        );
      }

      const existingSale = await db.query(
        `SELECT 1
         FROM retail_sale_items rsi
         JOIN retail_sales rs ON rs.id = rsi.sale_id
         WHERE rsi.product_unit_id = $1
           AND rs.status = 'completed'
         LIMIT 1`,
        [unit.product_unit_id]
      );

      if (existingSale.rows.length > 0) {
        return NextResponse.json(
          { message: "This physical product has already been sold." },
          { status: 409 }
        );
      }

      const catalogueResult = await db.query(
        `SELECT id, barcode, product_name, unit_price
         FROM retail_products
         WHERE store_id = $1
           AND barcode = $2
           AND status = 'active'
         LIMIT 1`,
        [store.id, barcode]
      );

      if (!catalogueResult.rows[0]) {
        return NextResponse.json(
          {
            code: "MANUFACTURER_PRICE_REQUIRED",
            message: "Genuine VeriMark product recognised. Set your store's selling price to continue.",
            manufacturerProduct: {
              barcode: unit.barcode,
              product_name: unit.product_name,
              product_category: unit.product_category,
              manufacturer: unit.manufacturer,
              serial_number: unit.serial_number,
            },
          },
          { status: 409 }
        );
      }

      return NextResponse.json({
        product: {
          ...catalogueResult.rows[0],
          product_unit_id: unit.product_unit_id,
          product_type: "manufacturer",
          manufacturer: unit.manufacturer,
        },
      });
    }

    // A VMR barcode must never be registered as an ordinary product
    // if it does not correspond to a genuine product unit.
    if (barcode.startsWith("VMR-")) {
      return NextResponse.json(
        {
          message: "This VeriMark barcode could not be verified. Do not register it manually.",
        },
        { status: 404 }
      );
    }

    // Ordinary retailer catalogue product.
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

    return NextResponse.json({
      product: {
        ...result.rows[0],
        product_unit_id: null,
        product_type: "retailer",
      },
    });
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
      typeof body.productName === "string"
        ? body.productName.trim()
        : "";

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

    // If this is a manufacturer barcode, verify it before
    // allowing the retailer to set a price.
    let productUnitId: string | null = null;

    if (barcode.startsWith("VMR-")) {
      const unitResult = await db.query(
        `SELECT
           pu.id,
           pu.status AS unit_status,
           b.status AS batch_status,
           b.product_name
         FROM product_units pu
         JOIN batches b ON b.id = pu.batch_id
         WHERE pu.retail_barcode = $1
         LIMIT 1`,
        [barcode]
      );

      const unit = unitResult.rows[0];

      if (!unit) {
        return NextResponse.json(
          { message: "This VeriMark barcode is not recognised." },
          { status: 404 }
        );
      }

      if (
        unit.unit_status !== "active" ||
        unit.batch_status !== "active"
      ) {
        return NextResponse.json(
          { message: "This product is not available for retail sale." },
          { status: 409 }
        );
      }

      productUnitId = unit.id;

      // Use the manufacturer's registered product name.
      // Do not allow a retailer to rename a manufacturer's product.
      if (productName !== unit.product_name) {
        return NextResponse.json(
          { message: "The product name must match the manufacturer's registered name." },
          { status: 400 }
        );
      }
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
        message: "Product price saved successfully.",
        product: {
          ...result.rows[0],
          product_unit_id: productUnitId,
          product_type: productUnitId ? "manufacturer" : "retailer",
        },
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
