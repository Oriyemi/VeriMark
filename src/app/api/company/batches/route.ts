
import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  generateQrToken,
  generateProductPin,
  hashQrToken,
  hashProductPin,
} from "@/lib/product-security";

export async function POST(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || !session.user.emailVerified) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;

  try {
    const parsedBody: unknown = await request.json();

    if (
      !parsedBody ||
      typeof parsedBody !== "object" ||
      Array.isArray(parsedBody)
    ) {
      return NextResponse.json(
        { error: "Invalid request body." },
        { status: 400 },
      );
    }

    body = parsedBody as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const productName =
    typeof body.productName === "string"
      ? body.productName.trim()
      : "";

  const productCategory =
    typeof body.productCategory === "string"
      ? body.productCategory.trim()
      : "";

  const batchNumber =
    typeof body.batchNumber === "string"
      ? body.batchNumber.trim()
      : "";

  const quantity =
    typeof body.quantity === "string" ||
    typeof body.quantity === "number"
      ? Number(body.quantity)
      : NaN;

  const quantityUnit =
    typeof body.quantityUnit === "string"
      ? body.quantityUnit.trim()
      : "";

  const manufactureDate =
    typeof body.manufactureDate === "string" &&
    body.manufactureDate
      ? body.manufactureDate
      : null;

  const expiryDate =
    typeof body.expiryDate === "string" &&
    body.expiryDate
      ? body.expiryDate
      : null;

  if (
    !productName ||
    productName.length > 150 ||
    !productCategory ||
    productCategory.length > 100 ||
    !batchNumber ||
    batchNumber.length > 100 ||
    !quantityUnit ||
    quantityUnit.length > 30 ||
    !Number.isSafeInteger(quantity) ||
    quantity < 1 ||
    quantity > 10000
  ) {
    return NextResponse.json(
      {
        error:
          "Provide valid product details and a whole-number quantity between 1 and 10,000.",
      },
      { status: 400 },
    );
  }

  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  function isValidDate(value: string | null) {
    if (!value) return true;
    if (!datePattern.test(value)) return false;

    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }

  if (
    !isValidDate(manufactureDate) ||
    !isValidDate(expiryDate) ||
    (manufactureDate &&
      expiryDate &&
      expiryDate < manufactureDate)
  ) {
    return NextResponse.json(
      { error: "Provide valid manufacture and expiry dates." },
      { status: 400 },
    );
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const membershipResult = await client.query(
      `SELECT
         cm.company_id
       FROM company_members cm
       INNER JOIN companies c
         ON c.id = cm.company_id
       WHERE cm.user_id = $1
         AND cm.status = 'active'
         AND c.status = 'active'
       ORDER BY cm.joined_at DESC
       LIMIT 1
       FOR UPDATE OF cm`,
      [session.user.id],
    );

    const membership = membershipResult.rows[0];

    if (!membership) {
      await client.query("ROLLBACK");

      return NextResponse.json(
        { error: "You do not have an active company membership." },
        { status: 403 },
      );
    }

    const batchId = randomUUID();

    const batchResult = await client.query(
      `INSERT INTO batches (
         id,
         company_id,
         created_by_user_id,
         product_name,
         product_category,
         batch_number,
         manufacture_date,
         expiry_date,
         quantity,
         quantity_unit,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'draft')
       RETURNING id, batch_number, status`,
      [
        batchId,
        membership.company_id,
        session.user.id,
        productName,
        productCategory,
        batchNumber,
        manufactureDate,
        expiryDate,
        quantity,
        quantityUnit,
      ],
    );

    const generatedProducts: Array<{
      id: string;
      serialNumber: string;
      qrToken: string;
      pin: string;
      retailBarcode: string;
    }> = [];

    // Generate individual product identities.
    for (let index = 0; index < quantity; index++) {
      const productId = randomUUID();

      const qrToken = generateQrToken();
      const pin = generateProductPin();

      const serialNumber = `VM-${randomUUID()
        .replace(/-/g, "")
        .toUpperCase()}`;

      const retailBarcode = `VMR-${randomUUID()
        .replace(/-/g, "")
        .toUpperCase()}`;

      await client.query(
        `INSERT INTO product_units (
           id,
           batch_id,
           serial_number,
           qr_token_hash,
           pin_hash,
           retail_barcode
         )
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          productId,
          batchId,
          serialNumber,
          hashQrToken(qrToken),
          hashProductPin(pin),
          retailBarcode,
        ],
      );

      generatedProducts.push({
        id: productId,
        serialNumber,
        qrToken,
        pin,
        retailBarcode,
      });
    }

    // Record batch creation in the audit log.
    await client.query(
      `INSERT INTO audit_logs (
         id,
         actor_type,
         actor_user_id,
         company_id,
         action,
         entity_type,
         entity_id,
         details
       )
       VALUES ($1, 'company_user', $2, $3, $4, 'batch', $5, $6)`,
      [
        randomUUID(),
        session.user.id,
        membership.company_id,
        "batch.created",
        batchId,
        JSON.stringify({
          batchNumber,
          productName,
          quantity,
          productUnitsGenerated: generatedProducts.length,
          retailBarcodesGenerated: generatedProducts.length,
        }),
      ],
    );

    await client.query("COMMIT");

    return NextResponse.json(
      {
        message: "Batch created successfully.",
        batch: batchResult.rows[0],
        products: generatedProducts,
      },
      { status: 201 },
    );
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("[company] Batch creation failed:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        {
          error:
            "This batch number or generated product identifier already exists.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { error: "Unable to create the batch." },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}
