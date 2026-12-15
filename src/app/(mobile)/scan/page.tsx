
import Link from "next/link";
import Image from "next/image";
import BottomNav from "@/components/bottom-nav";

export default function ScanHomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center bg-[#FBE9CF] px-8 pb-32 text-center font-[Helvetica,Arial,sans-serif]">

      {/* Brand */}
      <p className="mb-12 text-xs font-bold uppercase tracking-[0.22em] text-[#FF5146]">
        VeriMark
      </p>

      {/* Scanner button */}
      <Link
        href="/scan/camera"
        aria-label="Open scanner"
        className="group rounded-full border border-[#E9D7C2] bg-[#FFF9EF] p-5 transition duration-200 hover:scale-[1.03] active:scale-95"
      >
        <span className="block rounded-full bg-[#FBE9CF] p-5">
          <span className="flex h-28 w-28 items-center justify-center rounded-full bg-[#FF5146] text-white shadow-[0_16px_36px_rgba(255,81,70,0.25)] transition group-hover:bg-[#E9443B]">
            <Image
              src="/scan.svg"
              alt=""
              width={52}
              height={52}
              unoptimized
              aria-hidden="true"
              style={{ filter: "brightness(0) invert(1)" }}
            />
          </span>
        </span>
      </Link>

      {/* Instructions */}
      <h1 className="mt-9 text-3xl font-semibold tracking-tight text-[#40233D]">
        Scan a product
      </h1>

      <p className="mt-3 max-w-xs text-sm leading-7 text-[#806D7A]">
        Point your camera at the barcode or QR code on the pack to check
        if it's genuine.
      </p>

      {/* Supporting instruction */}
      <div className="mt-9 flex items-center gap-2 rounded-full border border-[#E9D7C2] bg-[#FFF9EF] px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-[#FF5146]" />
        <p className="text-xs font-medium text-[#806D7A]">
          Quick. Simple. Authentic.
        </p>
      </div>

      <BottomNav />
    </main>
  );
}
