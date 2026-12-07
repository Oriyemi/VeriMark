import Link from "next/link";
import Image from "next/image";
import BottomNav from "@/components/bottom-nav";

export default function ScanHomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center bg-[#F6F7FB] px-8 pb-24 text-center">
      <Link
        href="/scan/camera"
        aria-label="Open scanner"
        className="group rounded-full bg-[#2B5CFF]/5 p-5 transition active:scale-95"
      >
        <span className="block rounded-full bg-[#2B5CFF]/10 p-5">
          <span className="flex h-28 w-28 items-center justify-center rounded-full bg-[#2B5CFF] text-white shadow-[0_16px_36px_rgba(43,92,255,0.4)]">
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

      <h1 className="mt-8 text-2xl font-semibold tracking-tight text-[#0F172A]">
        Scan a product
      </h1>
      <p className="mt-2 max-w-xs text-sm text-neutral-500">
        Point your camera at the barcode or QR code on the pack to check if it's genuine.
      </p>

      <BottomNav />
    </main>
  );
}