import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, X } from "lucide-react";
import BottomNav from "@/components/bottom-nav";
import { formatDate, verifyCode } from "@/lib/products";

export default async function ResultPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code } = await searchParams;
  if (!code) redirect("/scan");

  const result = await verifyCode(code);
  const verified = result.status === "verified";
  const record = result.record;
  const scannedOn = new Date().toLocaleDateString("en-GB");

  return (
    <main className="mx-auto min-h-dvh w-full max-w-xl bg-[#F6F7FB] pb-32">
      {/* status header */}
      <section
        className={`rounded-b-[32px] px-5 pb-12 pt-[max(1rem,env(safe-area-inset-top))] ${
          verified ? "bg-[#E6F6EC]" : "bg-[#FDEBE9]"
        }`}
      >
        <header className="flex items-center justify-between">
          <h1 className="text-sm font-medium text-[#0F172A]">
            Product verification
          </h1>
          <Link
            href="/scan"
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-[#0F172A] transition active:scale-95"
          >
            <X size={18} />
          </Link>
        </header>

        <div className="relative mx-auto mt-5 w-full max-w-xs">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12)]">
            {record?.image ? (
              <Image
                src={record.image}
                alt={record.name}
                fill
                unoptimized
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-neutral-400">
                No product image
              </div>
            )}
          </div>

          {/* status seal on the image edge */}
          <span
            className={`animate-seal absolute -bottom-7 left-1/2 -ml-7 flex h-14 w-14 items-center justify-center rounded-full text-white ring-4 ring-white ${
              verified ? "bg-[#12A150]" : "bg-[#D92D20]"
            }`}
          >
            {verified ? (
              <Check size={28} strokeWidth={3} />
            ) : (
              <X size={28} strokeWidth={3} />
            )}
          </span>
        </div>
      </section>

      {/* verdict */}
      <div className="px-5 pt-6 text-center">
        <p
          className={`text-xl font-semibold tracking-tight ${
            verified ? "text-[#0B7A3E]" : "text-[#B42318]"
          }`}
        >
          {verified ? "Product Verified" : "Warning: Verification unknown"}
        </p>
        <p className="mx-auto mt-1.5 max-w-xs text-sm text-neutral-600">
          {verified
            ? "This serial number matches the manufacturer's record."
            : "We couldn't match this code to a genuine record. Check with the seller before you buy or use it."}
        </p>
      </div>

      {/* details */}
      <section className="mx-5 mt-6 rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06)]">
        <p className="text-xs text-neutral-500">Name</p>
        <p className="mt-0.5 text-xl font-bold uppercase tracking-tight text-[#0F172A]">
          {record?.name ?? "Unknown product"}
        </p>

        <dl className="mt-4 divide-y divide-[#EEF0F6] text-sm">
          <Row label="Product" value={record?.product ?? "—"} />
          <Row label="Serial No" value={record?.serialNo ?? code} />
          <Row label="Mfg Date" value={formatDate(record?.mfgDate)} />
          <Row label="Exp Date" value={formatDate(record?.expDate)} />
          <Row label="Date Scanned" value={scannedOn} />
        </dl>
      </section>

      <BottomNav />
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <dt className="text-neutral-500">{label}</dt>
      <dd className="break-all text-right font-medium tabular-nums text-[#0F172A]">
        {value}
      </dd>
    </div>
  );
}