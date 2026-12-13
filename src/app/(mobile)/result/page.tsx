
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, ScanLine, X, AlertTriangle } from "lucide-react";
import BottomNav from "@/components/bottom-nav";
import { formatDate, verifyCode } from "@/lib/products";

type Props = {
  searchParams: Promise<{ code?: string }>;
};

export default function ResultPage({ searchParams }: Props) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl bg-[#F4F5F2] pb-32">
      <Suspense fallback={<ResultSkeleton />}>
        <ResultContent searchParams={searchParams} />
      </Suspense>
      <BottomNav />
    </main>
  );
}

async function ResultContent({ searchParams }: Props) {
  const { code } = await searchParams;

  if (!code) redirect("/scan");

  const result = await verifyCode(code);
  const verified = result.status === "verified";
  const record = result.record;
  const scannedOn = new Date().toLocaleDateString("en-GB");

  return (
    <>
      <section
        className={`px-5 pb-8 pt-[max(1rem,env(safe-area-inset-top))] text-white ${
          verified ? "bg-[#0F5132]" : "bg-[#9F1D1D]"
        }`}
      >
        <header className="flex items-center justify-between">
          <p className="text-sm font-medium text-white/80">
            Scan result
          </p>

          <Link
            href="/scan"
            aria-label="Close result"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition active:scale-95"
          >
            <X size={18} />
          </Link>
        </header>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold leading-[1.05] tracking-tight">
              {verified ? "Genuine product" : "Could not verify"}
            </h1>

            <p className="mt-3 max-w-[16rem] text-sm leading-relaxed text-white/85">
              {verified
                ? "This product matches an active manufacturer's record."
                : record
                  ? "This product exists in our records but is not currently valid for verification."
                  : "No manufacturer record matches this QR code."}
            </p>
          </div>

          <span
            className="animate-seal flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white ring-4 ring-white/30"
            style={{ color: verified ? "#0F5132" : "#9F1D1D" }}
          >
            {verified ? (
              <Check size={40} strokeWidth={3} />
            ) : (
              <AlertTriangle size={40} strokeWidth={3} />
            )}
          </span>
        </div>
      </section>

      <section className="flex items-center gap-4 px-5 pt-6">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-white ring-1 ring-black/5">
          {record?.image ? (
            <Image
              src={record.image}
              alt={record.name}
              fill
              unoptimized
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-2 text-center text-[11px] leading-tight text-neutral-400">
              No image
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h2 className="text-xl font-semibold leading-tight text-[#14201A]">
            {record?.name ?? "Unknown manufacturer"}
          </h2>

          <p className="mt-1 text-sm text-neutral-500">
            {record?.product ?? "No product details on record"}
          </p>
        </div>
      </section>

      <dl className="mx-5 mt-6 divide-y divide-[#DDE1DA] border-y border-[#DDE1DA] text-sm">
        <Row label="Serial number" value={record?.serialNo ?? "Not found"} />
        <Row label="Manufactured" value={formatDate(record?.mfgDate)} />
        <Row label="Expires" value={formatDate(record?.expDate)} />
        <Row label="Scanned on" value={scannedOn} />
      </dl>

      {!verified && (
        <section className="mx-5 mt-6 border-l-4 border-[#9F1D1D] bg-white py-4 pl-4 pr-4">
          <h3 className="text-sm font-semibold text-[#14201A]">
            Before you buy or use it
          </h3>

          <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-neutral-600">
            <li>Check that the QR code was scanned correctly.</li>
            <li>Ask the seller where they sourced the product.</li>
            <li>Contact the manufacturer if the product details are recognised.</li>
            <li>If the packaging looks tampered with, do not use the product.</li>
          </ul>
        </section>
      )}

      <div className="px-5 pt-8">
        <Link
          href="/scan"
          className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white transition active:scale-[0.98] ${
            verified ? "bg-[#0F5132]" : "bg-[#9F1D1D]"
          }`}
        >
          <ScanLine size={18} />
          Scan another product
        </Link>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3.5">
      <dt className="shrink-0 text-neutral-500">{label}</dt>
      <dd className="break-all text-right font-medium tabular-nums text-[#14201A]">
        {value}
      </dd>
    </div>
  );
}

function ResultSkeleton() {
  return (
    <div
      className="animate-pulse"
      aria-busy="true"
      aria-label="Verifying product"
    >
      <div className="h-56 bg-neutral-300" />

      <div className="mx-5 mt-6 flex items-center gap-4">
        <div className="h-20 w-20 rounded-2xl bg-neutral-200" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-3/4 rounded bg-neutral-200" />
          <div className="h-4 w-1/2 rounded bg-neutral-200" />
        </div>
      </div>

      <div className="mx-5 mt-6 h-40 rounded bg-neutral-200" />
    </div>
  );
}
