
import "server-only";

import { createHash, randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { db } from "@/lib/db";
import type { ProductRecord } from "@/lib/product-display";

export type { ProductRecord } from "@/lib/product-display";

export type VerifyResult =
  | {
      status: "pin_required" | "verified";
      record: ProductRecord;
    }
  | {
      status:
        | "unverified"
        | "invalid_pin"
        | "suspicious"
        | "revoked";
      record?: ProductRecord;
    };

type Metadata = {
  ipAddress?: string;
  userAgent?: string;
};

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function getIpHash(metadata?: Metadata): string | null {
  if (!metadata?.ipAddress || metadata.ipAddress === "unknown") {
    return null;
  }

  return hash(metadata.ipAddress);
}

async function logScan(
  client: PoolClient,
  productUnitId: string | null,
  status:
    | "qr_valid"
    | "pin_verified"
    | "invalid_qr"
    | "invalid_pin"
    | "suspicious"
    | "revoked",
  metadata?: Metadata,
): Promise<void> {
  await client.query(
    `INSERT INTO product_scans (
      id,
      product_unit_id,
      verification_status,
      ip_hash,
      user_agent
    )
    VALUES ($1, $2, $3, $4, $5)`,
    [
      randomUUID(),
      productUnitId,
      status,
      getIpHash(metadata),
      metadata?.userAgent ?? null,
    ],
  );
}

async function getProductRecord(
  client: PoolClient,
  productUnitId: string,
): Promise<ProductRecord | null> {
  const result = await client.query(
    `SELECT
       c.registered_name AS manufacturer_name,
       b.product_name,
       pu.serial_number,
       b.manufacture_date,
       b.expiry_date
     FROM product_units pu
     JOIN batches b ON b.id = pu.batch_id
     JOIN companies c ON c.id = b.company_id
     WHERE pu.id = $1
     LIMIT 1`,
    [productUnitId],
  );

  const row = result.rows[0];

  if (!row) {
    return null;
  }

  return {
    name: row.manufacturer_name,
    product: row.product_name,
    serialNo: row.serial_number,
    mfgDate: row.manufacture_date,
    expDate: row.expiry_date,
  };
}

export async function verifyCode(
  token: string,
  metadata?: Metadata,
): Promise<VerifyResult> {
  if (!token || token.length > 200) {
    return { status: "unverified" };
  }

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `SELECT
         pu.id,
         pu.status AS product_status,
         b.status AS batch_status,
         c.status AS company_status
       FROM product_units pu
       JOIN batches b ON b.id = pu.batch_id
       JOIN companies c ON c.id = b.company_id
       WHERE pu.qr_token_hash = $1
       LIMIT 1
       FOR UPDATE OF pu`,
      [hash(token)],
    );

    const product = result.rows[0];

    if (!product) {
      await logScan(client, null, "invalid_qr", metadata);

      await client.query("COMMIT");
      transactionStarted = false;

      return { status: "unverified" };
    }

    const record = await getProductRecord(client, product.id);

    const active =
      product.product_status === "active" &&
      product.batch_status === "active" &&
      product.company_status === "active";

    if (!active) {
      await logScan(client, product.id, "revoked", metadata);

      await client.query("COMMIT");
      transactionStarted = false;

      return {
        status: "revoked",
        record: record ?? undefined,
      };
    }

    if (!record) {
      throw new Error("Product record could not be loaded.");
    }

    await client.query(
      `UPDATE product_units
       SET first_scanned_at = COALESCE(first_scanned_at, NOW()),
           updated_at = NOW()
       WHERE id = $1`,
      [product.id],
    );

    await logScan(client, product.id, "qr_valid", metadata);

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      status: "pin_required",
      record,
    };
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function verifyProductPin(
  token: string,
  pin: string,
  metadata?: Metadata,
): Promise<VerifyResult> {
  if (!token || token.length > 200 || !/^\d{6}$/.test(pin)) {
    return { status: "unverified" };
  }

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `SELECT
         pu.id,
         pu.pin_hash,
         pu.status AS product_status,
         b.status AS batch_status,
         c.status AS company_status
       FROM product_units pu
       JOIN batches b ON b.id = pu.batch_id
       JOIN companies c ON c.id = b.company_id
       WHERE pu.qr_token_hash = $1
       LIMIT 1
       FOR UPDATE OF pu`,
      [hash(token)],
    );

    const product = result.rows[0];

    if (!product) {
      await logScan(client, null, "invalid_qr", metadata);

      await client.query("COMMIT");
      transactionStarted = false;

      return { status: "unverified" };
    }

    const record = await getProductRecord(client, product.id);

    const active =
      product.product_status === "active" &&
      product.batch_status === "active" &&
      product.company_status === "active";

    if (!active) {
      await logScan(client, product.id, "revoked", metadata);

      await client.query("COMMIT");
      transactionStarted = false;

      return {
        status: "revoked",
        record: record ?? undefined,
      };
    }

    if (!record) {
      throw new Error("Product record could not be loaded.");
    }

    const ipHash = getIpHash(metadata);

    const attempts = await client.query(
      `SELECT COUNT(*)::int AS total
       FROM product_scans
       WHERE product_unit_id = $1
         AND verification_status IN ('invalid_pin', 'suspicious')
         AND scanned_at >= NOW() - INTERVAL '15 minutes'
         AND (
           ($2::text IS NOT NULL AND ip_hash = $2)
           OR ($2::text IS NULL AND ip_hash IS NULL)
         )`,
      [product.id, ipHash],
    );

    if (attempts.rows[0].total >= 5) {
      await logScan(client, product.id, "suspicious", metadata);

      await client.query("COMMIT");
      transactionStarted = false;

      return {
        status: "suspicious",
        record,
      };
    }

    const suppliedPinHash = hash(pin);

    if (suppliedPinHash !== product.pin_hash) {
      await logScan(client, product.id, "invalid_pin", metadata);

      await client.query("COMMIT");
      transactionStarted = false;

      return {
        status: "invalid_pin",
        record,
      };
    }

    await client.query(
      `UPDATE product_units
       SET pin_verified_at = NOW(),
           updated_at = NOW()
       WHERE id = $1`,
      [product.id],
    );

    await logScan(client, product.id, "pin_verified", metadata);

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      status: "verified",
      record,
    };
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    client.release();
  }
}
