
"use client";

import { useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import {
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  AlertTriangle,
  QrCode,
} from "lucide-react";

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
  const [copied, setCopied] = useState(false);

  async function regenerate() {
    const confirmed = window.confirm(
      "Regenerate credentials for every active product in this batch? Existing QR codes and PINs will stop working.",
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setProducts([]);
    setQrImages({});
    setCopied(false);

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
      setCopied(true);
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
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF5146] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#E9443B] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RefreshCw
          size={14}
          className={loading ? "animate-spin" : ""}
        />
        {loading ? "Regenerating..." : "Regenerate credentials"}
      </button>

      {error && (
        <p className="max-w-72 rounded-lg bg-[#FF5146]/10 p-3 text-xs leading-5 text-[#A8322C]">
          {error}
        </p>
      )}

      {products.length > 0 && (
        <div className="w-72 space-y-4 rounded-xl border border-[#E9D7C2] bg-[#FFF9EF] p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FBE9CF] text-[#FF5146]">
              <ShieldCheck size={17} />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#40233D]">
                New credentials generated
              </p>
              <p className="text-xs text-[#806D7A]">
                {products.length} product credentials
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[#FF5146]/20 bg-[#FFF1E9] p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle
                size={16}
                className="mt-0.5 shrink-0 text-[#FF5146]"
              />
              <p className="text-xs leading-5 text-[#806D7A]">
                Save these credentials now. They will not be available
                again. Previous QR codes and PINs are no longer valid.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={copyCredentials}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#40233D] px-3 py-3 text-xs font-semibold text-[#FBE9CF] transition hover:bg-[#57334F]"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "Credentials copied" : "Copy all credentials"}
          </button>

          <div className="max-h-[32rem] space-y-3 overflow-y-auto pr-1">
            {products.map((product) => (
              <div
                key={product.id}
                className="rounded-lg border border-[#E9D7C2] bg-white p-3 text-xs"
              >
                <div className="flex flex-col items-center gap-2 border-b border-[#E9D7C2] pb-3">
                  <div className="flex items-center gap-2 font-semibold text-[#40233D]">
                    <QrCode size={15} className="text-[#FF5146]" />
                    Product verification QR
                  </div>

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
                    <div className="flex h-40 w-40 items-center justify-center rounded-lg bg-[#FBE9CF] text-[#806D7A]">
                      Generating QR code...
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-3">
                  <div>
                    <p className="text-[#806D7A]">Serial number</p>
                    <p className="mt-1 break-all font-semibold text-[#40233D]">
                      {product.serialNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-[#806D7A]">QR token</p>
                    <p className="mt-1 break-all font-mono text-[#806D7A]">
                      {product.qrToken}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#FBE9CF] p-3">
                    <p className="text-[#806D7A]">Concealed PIN</p>
                    <p className="mt-1 font-mono font-bold tracking-[0.2em] text-[#40233D]">
                      {product.pin}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
