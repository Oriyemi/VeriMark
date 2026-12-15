
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Package,
  ShieldCheck,
  AlertTriangle,
  Plus,
} from "lucide-react";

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

const initialForm = {
  productName: "",
  productCategory: "",
  batchNumber: "",
  manufactureDate: "",
  expiryDate: "",
  quantity: "1",
  quantityUnit: "units",
};

const inputClass =
  "w-full rounded-xl border border-[#E5D5C8] bg-[#FFF9EF] px-4 py-3.5 text-sm text-[#40233D] outline-none transition placeholder:text-[#AD9B9F] focus:border-[#FF5146] focus:ring-2 focus:ring-[#FF5146]/10";

const labelClass =
  "mb-2 block text-sm font-medium text-[#40233D]";

export default function NewBatchPage() {
  const [form, setForm] = useState(initialForm);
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
        err instanceof Error ? err.message : "Something went wrong.",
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

  function resetForm() {
    setBatch(null);
    setProducts([]);
    setQrImages({});
    setError("");
    setForm(initialForm);
  }

  return (
    <main className="min-h-dvh bg-[#FBE9CF] px-5 py-8 font-[Helvetica,Arial,sans-serif] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* Header */}
        <header>
          <Link
            href="/company/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#806D7A] transition hover:text-[#FF5146]"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div className="mt-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#40233D] text-[#FBE9CF]">
              <Package size={21} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF5146]">
                Company portal
              </p>
              <p className="mt-1 text-xs text-[#806D7A]">
                Product management
              </p>
            </div>
          </div>

          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[#40233D] sm:text-4xl">
            Create product batch
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#806D7A]">
            Register a production batch and generate unique verification
            credentials for every physical product.
          </p>
        </header>

        {/* Batch form */}
        {!batch && (
          <form
            onSubmit={handleSubmit}
            className="space-y-8 rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-5 shadow-sm sm:p-8"
          >
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBE9CF] text-[#40233D]">
                  <Package size={18} />
                </div>
                <div>
                  <h2 className="font-semibold text-[#40233D]">
                    Product information
                  </h2>
                  <p className="mt-1 text-xs text-[#806D7A]">
                    Enter the details of the products being registered.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Product name</label>
                  <input
                    required
                    maxLength={150}
                    value={form.productName}
                    onChange={(e) =>
                      updateField("productName", e.target.value)
                    }
                    placeholder="e.g. Moisturizing Cream"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Product category</label>
                  <input
                    required
                    maxLength={100}
                    value={form.productCategory}
                    onChange={(e) =>
                      updateField("productCategory", e.target.value)
                    }
                    placeholder="e.g. Skincare"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Batch number</label>
                  <input
                    required
                    maxLength={100}
                    value={form.batchNumber}
                    onChange={(e) =>
                      updateField("batchNumber", e.target.value)
                    }
                    placeholder="e.g. BATCH-2026-001"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Quantity</label>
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
                    className={inputClass}
                  />
                  <p className="mt-2 text-xs leading-5 text-[#806D7A]">
                    Each unit receives its own unique QR code and PIN.
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Quantity unit</label>
                  <input
                    required
                    maxLength={30}
                    value={form.quantityUnit}
                    onChange={(e) =>
                      updateField("quantityUnit", e.target.value)
                    }
                    placeholder="units"
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-[#E9D7C2]" />

            <section className="space-y-6">
              <div>
                <h2 className="font-semibold text-[#40233D]">
                  Production dates
                </h2>
                <p className="mt-1 text-xs text-[#806D7A]">
                  Add the manufacture and expiry dates where applicable.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Manufacture date</label>
                  <input
                    type="date"
                    value={form.manufactureDate}
                    onChange={(e) =>
                      updateField("manufactureDate", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Expiry date</label>
                  <input
                    type="date"
                    value={form.expiryDate}
                    onChange={(e) =>
                      updateField("expiryDate", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </section>

            {error && (
              <div className="rounded-xl border border-[#FF5146]/20 bg-[#FF5146]/10 p-4 text-sm text-[#A8322C]">
                {error}
              </div>
            )}

            <div className="border-t border-[#E9D7C2] pt-6">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#FF5146] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#E9443B] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {loading ? "Creating batch..." : "Create batch"}
                {!loading && <ArrowRight size={17} />}
              </button>
            </div>
          </form>
        )}

        {/* Successful batch creation */}
        {batch && (
          <section className="space-y-6">

            <div className="rounded-2xl bg-[#40233D] p-6 text-[#FBE9CF] sm:p-8">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FBE9CF]/10 text-[#FF5146]">
                  <CheckCircle2 size={23} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF9B91]">
                    Batch successfully created
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">
                    {batch.batch_number}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-[#FBE9CF]/75">
                    {products.length} individual product credentials have
                    been generated for this batch.
                  </p>
                  <p className="mt-4 inline-flex rounded-full bg-[#FBE9CF]/10 px-3 py-1.5 text-xs font-medium capitalize text-[#FBE9CF]">
                    Status: {batch.status}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#FF5146]/25 bg-[#FFF4E9] p-5">
              <div className="flex items-start gap-3">
                <AlertTriangle
                  size={20}
                  className="mt-0.5 shrink-0 text-[#FF5146]"
                />
                <div>
                  <p className="font-semibold text-[#40233D]">
                    Keep these credentials secure
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#806D7A]">
                    QR tokens and concealed PINs are shown only in this
                    creation response. They cannot currently be retrieved
                    from the database later. Download and securely store
                    the credentials.
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-[#FF5146]/20 bg-[#FF5146]/10 p-4 text-sm text-[#A8322C]">
                {error}
              </div>
            )}

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-semibold text-[#40233D]">
                  Generated credentials
                </h2>
                <p className="mt-1 text-sm text-[#806D7A]">
                  {products.length} individual products
                </p>
              </div>

              <button
                type="button"
                onClick={downloadCredentials}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#40233D] px-5 py-3.5 text-sm font-semibold text-[#FBE9CF] transition hover:bg-[#57334F]"
              >
                <Download size={17} />
                Download credentials CSV
              </button>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="overflow-hidden rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF]"
                >
                  <div className="flex flex-col items-center gap-3 border-b border-[#E9D7C2] p-6">
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#40233D]">
                      <ShieldCheck size={17} className="text-[#FF5146]" />
                      Product verification QR
                    </div>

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
                      <div className="flex h-48 w-48 items-center justify-center rounded-xl bg-[#FBE9CF] text-sm text-[#806D7A]">
                        Generating QR code...
                      </div>
                    )}

                    <p className="text-xs text-[#806D7A]">
                      Scan this code to verify the product.
                    </p>
                  </div>

                  <div className="space-y-4 p-5">
                    <div>
                      <p className="text-xs font-medium text-[#806D7A]">
                        Serial number
                      </p>
                      <p className="mt-1 break-all text-sm font-semibold text-[#40233D]">
                        {product.serialNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-medium text-[#806D7A]">
                        QR token
                      </p>
                      <p className="mt-1 break-all font-mono text-xs text-[#806D7A]">
                        {product.qrToken}
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#FBE9CF] p-4">
                      <p className="text-xs font-medium text-[#806D7A]">
                        Concealed PIN
                      </p>
                      <p className="mt-1 font-mono text-lg font-bold tracking-[0.25em] text-[#40233D]">
                        {product.pin}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-2 rounded-xl border border-[#40233D]/20 bg-[#FFF9EF] px-5 py-3.5 text-sm font-semibold text-[#40233D] transition hover:border-[#FF5146] hover:text-[#FF5146]"
            >
              <Plus size={17} />
              Create another batch
            </button>
          </section>
        )}
      </div>
    </main>
  );
}
