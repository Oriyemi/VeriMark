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

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  _request: NextRequest,
  { params }: RouteContext,
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || !session.user.emailVerified) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 },
    );
  }

  const { id: batchId } = await params;

  if (!batchId || typeof batchId !== "string") {
    return NextResponse.json(
      { error: "Invalid batch ID." },
      { status: 400 },
    );
  }

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const batchResult = await client.query(
      `SELECT
         b.id,
         b.company_id,
         b.batch_number
       FROM batches b
       INNER JOIN companies c
         ON c.id = b.company_id
       INNER JOIN company_members cm
         ON cm.company_id = c.id
       WHERE b.id = $1
         AND cm.user_id = $2
         AND cm.status = 'active'
         AND cm.role IN ('owner', 'manager')
         AND c.status = 'active'
       FOR UPDATE OF b`,
      [batchId, session.user.id],
    );

    const batch = batchResult.rows[0];

    if (!batch) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { error: "Batch not found or permission denied." },
        { status: 404 },
      );
    }

    const productsResult = await client.query(
      `SELECT id, serial_number
       FROM product_units
       WHERE batch_id = $1
         AND status = 'active'
       ORDER BY serial_number
       FOR UPDATE`,
      [batchId],
    );

    if (productsResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        {
          error:
            "No active products are available for regeneration.",
        },
        { status: 400 },
      );
    }

    const regeneratedProducts: Array<{
      id: string;
      serialNumber: string;
      qrToken: string;
      pin: string;
    }> = [];

    for (const product of productsResult.rows) {
      const qrToken = generateQrToken();
      const pin = generateProductPin();

      await client.query(
        `UPDATE product_units
         SET qr_token_hash = $1,
             pin_hash = $2,
             pin_verified_at = NULL,
             updated_at = NOW()
         WHERE id = $3
           AND status = 'active'`,
        [
          hashQrToken(qrToken),
          hashProductPin(pin),
          product.id,
        ],
      );

      regeneratedProducts.push({
        id: product.id,
        serialNumber: product.serial_number,
        qrToken,
        pin,
      });
    }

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
       VALUES (
         $1,
         'company_user',
         $2,
         $3,
         'batch.credentials_regenerated',
         'batch',
         $4,
         $5
       )`,
      [
        randomUUID(),
        session.user.id,
        batch.company_id,
        batchId,
        JSON.stringify({
          batchNumber: batch.batch_number,
          productsRegenerated: regeneratedProducts.length,
        }),
      ],
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json(
      {
        message: "Product credentials regenerated successfully.",
        products: regeneratedProducts,
      },
      { status: 200 },
    );
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    console.error(
      "[company] Credential regeneration failed:",
      error,
    );

    return NextResponse.json(
      { error: "Unable to regenerate product credentials." },
      { status: 500 },
    );
  } finally {
    client.release();
  }
}