export type ProductRecord = {
  name: string;
  product: string;
  serialNo: string;
  mfgDate: string; // ISO date
  expDate: string; // ISO date
  image?: string; // e.g. "/products/charm-kam.jpg" in /public
};

export type VerifyResult =
  | { status: "verified"; record: ProductRecord }
  | { status: "unverified"; record?: ProductRecord };

// Demo data. Add the value of any real barcode you scan to test "verified".
const DB: Record<string, ProductRecord & { flagged?: boolean }> = {
  AED1245GH6TZ001: {
    name: "CHARM KAM",
    product: "Moisturizing Cream",
    serialNo: "AED1245GH6TZ001",
    mfgDate: "2025-03-14",
    expDate: "2027-03-14",
  },
  "FAKE-0001": {
    name: "Calming Moisture Barrier Cream",
    product: "Moisturizing Cream",
    serialNo: "FAKE-0001",
    mfgDate: "2025-03-14",
    expDate: "2027-03-14",
    flagged: true, // known bad serial
  },
};

// Later: replace the body with a fetch to your verification API.
export async function verifyCode(code: string): Promise<VerifyResult> {
  const hit = DB[code];
  if (!hit) return { status: "unverified" };
  const { flagged, ...record } = hit;
  return flagged
    ? { status: "unverified", record }
    : { status: "verified", record };
}

export function formatDate(iso?: string) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB"); // 14/03/2025
}