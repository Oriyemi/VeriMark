"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";

type GeneratedProduct = {
  id: string;
  serialNumber: string;
  qrToken: string;
  pin: string;
};

type CreatedBatch = {
  id: string;
  batch_number: string;
  status: string;
};

export default function NewBatchPage() {
  const [form, setForm] = useState({
    productName: "",
    productCategory: "",
    batchNumber: "",
    manufactureDate: "",
    expiryDate: "",
    quantity: "1",
    quantityUnit: "units",
  });

  const [products, setProducts] = useState<GeneratedProduct[]>([]);
  const [qrImages, setQrImages] = useState<Record<string, string>>({});
  const [batch, setBatch] = useState<CreatedBatch | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(field: keyof typeof form, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setProducts([]);
    setQrImages({});
    setBatch(null);
    setLoading(true);

    try {
      const response = await fetch("/api/company/batches", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          quantity: Number(form.quantity),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to create batch.");
      }

      const generatedProducts: GeneratedProduct[] = data.products;

      setBatch(data.batch);
      setProducts(generatedProducts);

      try {
        const imageEntries = await Promise.all(
          generatedProducts.map(async (product) => {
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
          "The batch was created, but some QR images could not be generated. Your credentials are still available below.",
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }

  function downloadCredentials() {
    const content = [
      "VeriMark Product Credentials",
      `Batch: ${batch?.batch_number}`,
      "",
      "Serial Number,QR Token,Concealed PIN",
      ...products.map(
        (product) =>
          `${product.serialNumber},${product.qrToken},${product.pin}`,
      ),
    ].join("\n");

    const blob = new Blob([content], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `verimark-${batch?.batch_number}-credentials.csv`;
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-dvh bg-[#F6F7FB] px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <Link
            href="/company/dashboard"
            className="text-sm font-medium text-[#315CF5] hover:underline"
          >
            ← Back to dashboard
          </Link>

          <p className="mt-6 text-sm font-medium text-[#64748B]">
            Company portal
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">
            Create product batch
          </h1>

          <p className="mt-2 text-sm text-[#64748B]">
            Register a product batch and generate unique verification
            credentials for every physical product.
          </p>
        </header>

        {!batch && (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8"
          >
            <section className="space-y-5">
              <h2 className="font-semibold text-[#0F172A]">
                Product information
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">
                    Product name
                  </label>
                  <input
                    required
                    maxLength={150}
                    value={form.productName}
                    onChange={(e) =>
                      updateField("productName", e.target.value)
                    }
                    placeholder="e.g. Moisturizing Cream"
                    className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#315CF5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">
                    Product category
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={form.productCategory}
                    onChange={(e) =>
                      updateField("productCategory", e.target.value)
                    }
                    placeholder="e.g. Skincare"
                    className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#315CF5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">
                    Batch number
                  </label>
                  <input
                    required
                    maxLength={100}
                    value={form.batchNumber}
                    onChange={(e) =>
                      updateField("batchNumber", e.target.value)
                    }
                    placeholder="e.g. BATCH-2026-001"
                    className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#315CF5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">
                    Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    max="10000"
                    step="1"
                    value={form.quantity}
                    onChange={(e) =>
                      updateField("quantity", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#315CF5]"
                  />
                  <p className="mt-1 text-xs text-[#94A3B8]">
                    One unique QR code and PIN will be generated per unit.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">
                    Quantity unit
                  </label>
                  <input
                    required
                    maxLength={30}
                    value={form.quantityUnit}
                    onChange={(e) =>
                      updateField("quantityUnit", e.target.value)
                    }
                    placeholder="units"
                    className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#315CF5]"
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-[#E2E8F0]" />

            <section className="space-y-5">
              <h2 className="font-semibold text-[#0F172A]">
                Production dates
              </h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">
                    Manufacture date
                  </label>
                  <input
                    type="date"
                    value={form.manufactureDate}
                    onChange={(e) =>
                      updateField("manufactureDate", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#315CF5]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#334155]">
                    Expiry date
                  </label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) =>
                      updateField("expiryDate", e.target.value)
                    }
                    className="w-full rounded-lg border border-[#CBD5E1] px-4 py-3 text-sm outline-none focus:border-[#315CF5]"
                  />
                </div>
              </div>
            </section>

            {error && (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#315CF5] px-5 py-3 font-semibold text-white transition hover:bg-[#2448CC] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {loading ? "Creating batch..." : "Create batch"}
            </button>
          </form>
        )}

        {batch && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <h2 className="text-lg font-semibold text-emerald-800">
                Batch created successfully
              </h2>
              <p className="mt-2 text-sm text-emerald-700">
                Batch {batch.batch_number} has been created with{" "}
                {products.length} unique product credentials.
              </p>
              <p className="mt-2 text-sm font-medium capitalize text-emerald-800">
                Status: {batch.status}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
              <p className="font-semibold text-amber-900">
                Important: Save these credentials now.
              </p>
              <p className="mt-2 text-sm text-amber-800">
                QR tokens and concealed PINs are shown only in this
                creation response. They cannot currently be retrieved
                from the database later. Keep the downloaded credentials
                secure.
              </p>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-[#0F172A]">
                  Generated product credentials
                </h2>
                <p className="mt-1 text-sm text-[#64748B]">
                  {products.length} individual products
                </p>
              </div>

              <button
                type="button"
                onClick={downloadCredentials}
                className="rounded-lg bg-[#315CF5] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2448CC]"
              >
                Download credentials CSV
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-5"
                >
                  <div className="flex flex-col items-center gap-3 border-b border-[#E2E8F0] pb-5">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      Product verification QR
                    </p>

                    {qrImages[product.id] ? (
                      <Image
                        src={qrImages[product.id]}
                        alt={`Verification QR code for ${product.serialNumber}`}
                        width={200}
                        height={200}
                        unoptimized
                        className="h-48 w-48"
                      />
                    ) : (
                      <div className="flex h-48 w-48 items-center justify-center rounded-lg bg-[#F8FAFC] text-sm text-[#64748B]">
                        Generating QR code...
                      </div>
                    )}

                    <p className="text-xs text-[#64748B]">
                      Scan this code to verify the product.
                    </p>
                  </div>

                  <div className="space-y-3 pt-4 text-sm">
                    <div>
                      <p className="text-xs text-[#64748B]">
                        Serial number
                      </p>
                      <p className="mt-1 break-all font-semibold text-[#0F172A]">
                        {product.serialNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#64748B]">
                        QR token
                      </p>
                      <p className="mt-1 break-all font-mono text-xs text-[#475569]">
                        {product.qrToken}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#64748B]">
                        Concealed PIN
                      </p>
                      <p className="mt-1 font-mono font-semibold tracking-widest text-[#0F172A]">
                        {product.pin}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setBatch(null);
                setProducts([]);
                setQrImages({});
                setError("");
                setForm({
                  productName: "",
                  productCategory: "",
                  batchNumber: "",
                  manufactureDate: "",
                  expiryDate: "",
                  quantity: "1",
                  quantityUnit: "units",
                });
              }}
              className="rounded-lg border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
            >
              Create another batch
            </button>
          </section>
        )}
      </div>
    </main>
  );
}