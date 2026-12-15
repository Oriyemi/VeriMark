
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Check,
  ScanLine,
  X,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import BottomNav from "@/components/bottom-nav";
import { formatDate, verifyCode } from "@/lib/products";

type Props = {
  searchParams: Promise<{ code?: string }>;
};

export default function ResultPage({ searchParams }: Props) {
  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl bg-[#FBE9CF] pb-32 font-[Helvetica,Arial,sans-serif]">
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
      {/* Verification status */}
      <section
        className={`relative overflow-hidden px-5 pb-9 pt-[max(1.5rem,env(safe-area-inset-top))] ${
          verified ? "bg-[#40233D]" : "bg-[#FF5146]"
        }`}
      >
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#FBE9CF]">
            <ShieldCheck size={19} />
            <span className="text-sm font-semibold tracking-wide">
              VeriMark
            </span>
          </div>

          <Link
            href="/scan"
            aria-label="Close result"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <X size={18} />
          </Link>
        </header>

        <div className="mt-12 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/70">
              Scan result
            </p>

            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
              {verified ? "Genuine product" : "Could not verify"}
            </h1>

            <p className="mt-3 max-w-[17rem] text-sm leading-6 text-white/85">
              {verified
                ? "This product matches an active manufacturer's record."
                : record
                  ? "This product exists in our records but is not currently valid for verification."
                  : "No manufacturer record matches this QR code."}
            </p>
          </div>

          <div
            className={`flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-full bg-[#FBE9CF] ring-4 ring-white/20 ${
              verified ? "text-[#40233D]" : "text-[#FF5146]"
            }`}
          >
            {verified ? (
              <Check size={38} strokeWidth={3} />
            ) : (
              <AlertTriangle size={36} strokeWidth={2.5} />
            )}
          </div>
        </div>

        <div className="mt-9 flex items-center gap-2 border-t border-white/20 pt-4">
          <span className="h-2 w-2 rounded-full bg-[#FBE9CF]" />
          <p className="text-xs font-medium text-white/80">
            {verified
              ? "Manufacturer record matched"
              : "Verification unsuccessful"}
          </p>
        </div>
      </section>

      {/* Product information */}
      <section className="px-5 pt-7">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#806D7A]">
            Product information
          </h2>

          {verified && (
            <span className="rounded-full bg-[#40233D] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FBE9CF]">
              Verified
            </span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] p-4">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F5EBDD]">
            {record?.image ? (
              <Image
                src={record.image}
                alt={record.name}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center px-2 text-center text-[11px] text-[#9B8792]">
                No image
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-tight text-[#40233D]">
              {record?.name ?? "Unknown manufacturer"}
            </h3>

            <p className="mt-1 text-sm leading-5 text-[#806D7A]">
              {record?.product ?? "No product details on record"}
            </p>
          </div>
        </div>
      </section>

      {/* Product details */}
      <section className="px-5 pt-8">
        <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#806D7A]">
          Product details
        </h2>

        <dl className="mt-4 divide-y divide-[#E9D7C2] rounded-2xl border border-[#E9D7C2] bg-[#FFF9EF] px-4">
          <Row label="Serial number" value={record?.serialNo ?? "Not found"} />
          <Row label="Manufactured" value={formatDate(record?.mfgDate)} />
          <Row label="Expires" value={formatDate(record?.expDate)} />
          <Row label="Scanned on" value={scannedOn} />
        </dl>
      </section>

      {/* Safety guidance */}
      {!verified && (
        <section className="mx-5 mt-7 rounded-2xl border border-[#F3B8AE] bg-[#FFF0EC] p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="text-[#D9443B]" />
            <h3 className="text-sm font-bold text-[#40233D]">
              Before you buy or use it
            </h3>
          </div>

          <ul className="mt-4 space-y-3 text-sm leading-6 text-[#725B63]">
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">01.</span>
              Check that the QR code was scanned correctly.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">02.</span>
              Ask the seller where they sourced the product.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">03.</span>
              Contact the manufacturer if the product details are recognised.
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-[#FF5146]">04.</span>
              If the packaging looks tampered with, do not use the product.
            </li>
          </ul>
        </section>
      )}

      {/* Scan again */}
      <div className="px-5 pt-8">
        <Link
          href="/scan"
          className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#40233D] text-sm font-bold text-[#FBE9CF] transition hover:bg-[#56334F] active:scale-[0.98]"
        >
          <ScanLine size={19} />
          Scan another product
        </Link>

        <p className="mt-4 text-center text-xs leading-5 text-[#806D7A]">
          Thank you for choosing to verify before you buy.
        </p>
      </div>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-5 py-4">
      <dt className="shrink-0 text-sm text-[#806D7A]">{label}</dt>
      <dd className="break-all text-right text-sm font-semibold tabular-nums text-[#40233D]">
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
      <div className="h-64 bg-[#40233D] px-5 pt-10">
        <div className="h-4 w-24 rounded bg-white/20" />
        <div className="mt-14 h-8 w-52 rounded bg-white/20" />
        <div className="mt-4 h-4 w-64 rounded bg-white/20" />
      </div>

      <div className="mx-5 mt-7 flex items-center gap-4">
        <div className="h-20 w-20 rounded-xl bg-[#E9D7C2]" />
        <div className="flex-1 space-y-3">
          <div className="h-5 w-3/4 rounded bg-[#E9D7C2]" />
          <div className="h-4 w-1/2 rounded bg-[#E9D7C2]" />
        </div>
      </div>

      <div className="mx-5 mt-8 h-48 rounded-2xl bg-[#E9D7C2]" />
    </div>
  );
}
