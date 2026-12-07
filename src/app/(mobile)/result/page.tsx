import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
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
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col bg-white px-5 pb-28 pt-[max(1rem,env(safe-area-inset-top))]">
      {/* header */}
      <header className="flex items-center justify-between">
        <h1 className="text-xs font-medium text-neutral-800">
          Product Verification
        </h1>
        <Link href="/scan" aria-label="Close" className="p-1 text-neutral-800">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </Link>
      </header>

      {/* product image */}
      <div className="relative mx-auto mt-4 aspect-[4/3] w-full max-w-sm overflow-hidden rounded-2xl bg-neutral-100">
        {record?.image ? (
          <Image src={record.image} alt={record.name} fill unoptimized className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-neutral-400">
            No product image
          </div>
        )}
      </div>

      {/* status */}
      <div className="mt-5 flex flex-col items-center gap-2 text-center">
        {verified ? (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500 text-white">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </span>
            <p className="text-xs font-medium text-neutral-800">Product Verified</p>
          </>
        ) : (
          <>
            <span className="flex h-12 w-12 items-center justify-center bg-red-600 text-white [clip-path:polygon(30%_0,70%_0,100%_30%,100%_70%,70%_100%,30%_100%,0_70%,0_30%)]">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </span>
            <p className="text-xs font-medium text-red-600">
              Warning: Verification unknown
            </p>
          </>
        )}
      </div>

      {/* details card */}
      <section className="mt-5 rounded-2xl bg-neutral-100 p-4">
        <Field label="Name" value={record?.name ?? "Unknown product"} big />

        <div className="mt-4 grid grid-cols-2 gap-y-4">
          <Field label="Product" value={record?.product ?? "—"} />
          <Field label="Mfg Date" value={formatDate(record?.mfgDate)} right />
          <Field label="Serial No" value={record?.serialNo ?? code} />
          <Field label="Exp Date" value={formatDate(record?.expDate)} right />
        </div>

        <div className="mt-4 text-right">
          <Field label="Date Scanned" value={scannedOn} right />
        </div>
      </section>

      {/* temporary until the bottom nav exists */}
      <Link
        href="/scan/camera"
        className="mx-auto mt-6 rounded-full bg-[#2B5CFF] px-8 py-3 text-sm font-medium text-white active:scale-95"
      >
        Scan another product
      </Link>
    </main>
  );
}

function Field({
  label,
  value,
  big,
  right,
}: {
  label: string;
  value: string;
  big?: boolean;
  right?: boolean;
}) {
  return (
    <div className={right ? "text-right" : ""}>
      <p className="text-[10px] text-neutral-500">{label}</p>
      <p
        className={
          big
            ? "text-xl font-bold uppercase text-neutral-900"
            : "text-xs font-medium text-neutral-900"
        }
      >
        {value}
      </p>
    </div>
  );
}