
import { createHash, randomBytes, randomInt } from "node:crypto";

const QR_TOKEN_BYTES = 32;

export function generateQrToken(): string {
  return randomBytes(QR_TOKEN_BYTES).toString("base64url");
}

export function generateProductPin(): string {
  return randomInt(0, 1_000_000)
    .toString()
    .padStart(6, "0");
}

export function hashQrToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function hashProductPin(pin: string): string {
  return createHash("sha256").update(pin).digest("hex");
}
