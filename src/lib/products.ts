
import { createHash, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { hashQrToken } from "@/lib/product-security";

export type ProductRecord = {
  name: string;
  product: string;
  serialNo: string;
  mfgDate: string;
  expDate: string;
  image?: string;
};

export type VerifyResult =
  | { status: "verified"; record: ProductRecord }
  | { status: "unverified"; record?: ProductRecord };

type ScanMetadata = {
  ipAddress?: string;
  userAgent?: string | null;
};

export async function verifyCode(
  code: string,
  metadata?: ScanMetadata,
): Promise<VerifyResult> {
  const token = code.trim();

  if (!token || token.length > 200) {
    return { status: "unverified" };
  }

  const requestHeaders = metadata ? null : await headers();

  const ipAddress =
    metadata?.ipAddress ??
    requestHeaders?.get("x-real-ip") ??
    "unknown";

  const userAgent =
    metadata?.userAgent ??
    requestHeaders?.get("user-agent")?.slice(0, 500) ??
    null;

  const ipHash = createHash("sha256")
    .update(ipAddress)
    .digest("hex");

  const productResult = await db.query(
    `SELECT
       pu.id AS product_unit_id,
       pu.serial_number,
       pu.status AS product_status,
       b.product_name,
       b.manufacture_date,
       b.expiry_date,
       b.status AS batch_status,
       c.registered_name,
       c.status AS company_status
     FROM product_units pu
     INNER JOIN batches b
       ON b.id = pu.batch_id
     INNER JOIN companies c
       ON c.id = b.company_id
     WHERE pu.qr_token_hash = $1
     LIMIT 1`,
    [hashQrToken(token)],
  );

  const product = productResult.rows[0];

  if (!product) {
    await db.query(
      `INSERT INTO product_scans (
         id,
         product_unit_id,
         verification_status,
         ip_hash,
         user_agent
       )
       VALUES ($1, NULL, 'invalid_qr', $2, $3)`,
      [randomUUID(), ipHash, userAgent],
    );

    return { status: "unverified" };
  }

  const isVerified =
    product.product_status === "active" &&
    product.batch_status === "active" &&
    product.company_status === "active";

  await db.query(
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
      product.product_unit_id,
      isVerified ? "qr_valid" : "revoked",
      ipHash,
      userAgent,
    ],
  );

  const record: ProductRecord = {
    name: product.registered_name,
    product: product.product_name,
    serialNo: product.serial_number,
    mfgDate: product.manufacture_date,
    expDate: product.expiry_date,
  };

  return {
    status: isVerified ? "verified" : "unverified",
    record,
  };
}

export function formatDate(iso?: string) {
  if (!iso) return "—";

  return new Date(iso).toLocaleDateString("en-GB");
}
