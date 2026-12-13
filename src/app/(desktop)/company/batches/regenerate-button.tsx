
"use client";

import { useState } from "react";

type ProductCredential = {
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

  async function regenerate() {
    const confirmed = window.confirm(
      "Regenerate credentials for every active product in this batch? Existing QR codes and PINs will stop working."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setProducts([]);

    try {
      const response = await fetch(
        `/api/company/batches/${batchId}/regenerate`,
        { method: "POST" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to regenerate credentials.");
      }

      setProducts(data.products);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to regenerate credentials."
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
          `${product.serialNumber},${product.qrToken},${product.pin}`
      ),
    ].join("\n");

    try {
      await navigator.clipboard.writeText(content);
    } catch {
      setError("Unable to copy credentials. Please copy them manually.");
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
        <p className="text-xs text-red-600">{error}</p>
      )}

      {products.length > 0 && (
        <div className="w-72 space-y-3 rounded-lg border border-[#E2E8F0] bg-white p-3">
          <p className="text-sm font-semibold text-[#0F172A]">
            New credentials generated
          </p>

          <p className="text-xs text-amber-700">
            Save these credentials now. They will not be available again.
          </p>

          <button
            type="button"
            onClick={copyCredentials}
            className="rounded-lg bg-[#315CF5] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2448CC]"
          >
            Copy all credentials
          </button>

          <div className="max-h-48 space-y-2 overflow-y-auto">
            {products.map((product) => (
              <div
                key={product.serialNumber}
                className="rounded-md bg-[#F8FAFC] p-2 text-xs"
              >
                <p className="font-semibold text-[#0F172A]">
                  {product.serialNumber}
                </p>
                <p className="mt-1 break-all text-[#64748B]">
                  QR: {product.qrToken}
                </p>
                <p className="text-[#64748B]">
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
