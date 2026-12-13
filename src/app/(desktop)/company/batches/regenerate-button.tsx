"use client";

import { useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";

type ProductCredential = {
  id: string;
  serialNumber: string;
  qrToken: string;
  pin: string;
};

export default function RegenerateButton({
  batchId,
}: {
  batchId: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<ProductCredential[]>([]);
  const [qrImages, setQrImages] = useState<Record<string, string>>({});

  async function regenerate() {
    const confirmed = window.confirm(
      "Regenerate credentials for every active product in this batch? Existing QR codes and PINs will stop working.",
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setProducts([]);
    setQrImages({});

    try {
      const response = await fetch(
        `/api/company/batches/${batchId}/regenerate`,
        { method: "POST" },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to regenerate credentials.",
        );
      }

      const regeneratedProducts: ProductCredential[] = data.products;

      setProducts(regeneratedProducts);

      try {
        const imageEntries = await Promise.all(
          regeneratedProducts.map(async (product) => {
            const image = await QRCode.toDataURL(product.qrToken, {
              errorCorrectionLevel: "H",
              margin: 2,
              width: 240,
            });

            return [product.id, image] as const;
          }),
        );

        setQrImages(Object.fromEntries(imageEntries));
      } catch (qrError) {
        console.error("QR code generation failed:", qrError);
        setError(
          "Credentials were regenerated, but QR images could not be generated. The QR tokens are still available below.",
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to regenerate credentials.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyCredentials() {
    const content = [
      "Serial Number,QR Token,PIN",
      ...products.map(
        (product) =>
          `${product.serialNumber},${product.qrToken},${product.pin}`,
      ),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(content);
      setError("");
    } catch {
      setError(
        "Unable to copy credentials. Please copy them manually.",
      );
    }
  }

  return (
    <div className="min-w-48 space-y-3">
      <button
        type="button"
        onClick={regenerate}
        disabled={loading}
        className="rounded-lg border border-[#315CF5] px-3 py-2 text-xs font-semibold text-[#315CF5] hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Regenerating..." : "Regenerate credentials"}
      </button>

      {error && (
        <p className="max-w-72 text-xs text-red-600">{error}</p>
      )}

      {products.length > 0 && (
        <div className="w-72 space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-3">
          <p className="text-sm font-semibold text-[#0F172A]">
            New credentials generated
          </p>

          <p className="text-xs text-amber-700">
            Save these credentials now. They will not be available again.
            Previous QR codes and PINs are no longer valid.
          </p>

          <button
            type="button"
            onClick={copyCredentials}
            className="rounded-lg bg-[#315CF5] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2448CC]"
          >
            Copy all credentials
          </button>

          <div className="max-h-[32rem] space-y-3 overflow-y-auto">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs"
              >
                <div className="flex flex-col items-center gap-2 border-b border-[#E2E8F0] pb-3">
                  <p className="font-semibold text-[#0F172A]">
                    Product verification QR
                  </p>

                  {qrImages[product.id] ? (
                    <Image
                      src={qrImages[product.id]}
                      alt={`Verification QR code for ${product.serialNumber}`}
                      width={160}
                      height={160}
                      unoptimized
                      className="h-40 w-40"
                    />
                  ) : (
                    <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-white text-[#64748B]">
                      Generating QR code...
                    </div>
                  )}
                </div>

                <p className="mt-3 font-semibold text-[#0F172A]">
                  {product.serialNumber}
                </p>

                <p className="mt-2 break-all text-[#64748B]">
                  QR token: {product.qrToken}
                </p>

                <p className="mt-1 font-semibold text-[#64748B]">
                  PIN: {product.pin}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}