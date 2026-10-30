import Image from "next/image";
import Link from "next/link";

export default function ScanHomePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-white px-6 text-center">
      <div className="flex w-full max-w-sm flex-col items-center gap-[clamp(1rem,2.5vh,1.75rem)]">
        {/* Scan button */}
        <Link
          href="/scan/camera"
          aria-label="Scan product code"
          className="relative flex aspect-square items-center justify-center rounded-full bg-[#2B5CFF] shadow-lg shadow-[#2B5CFF]/25 transition hover:bg-[#2452e6] active:scale-95"
          style={{ width: "clamp(9rem, 38vw, 13rem)" }}
        >
          <Image
            src="/scan.svg"
            alt=""
            width={96}
            height={96}
            unoptimized
            aria-hidden="true"
            style={{ width: "46%", height: "46%" }}
          />
        </Link>

        {/* Text */}
        <div className="flex flex-col items-center gap-2">
          <h1 className="text-[clamp(1.5rem,2.2vw,2rem)] font-semibold tracking-tight text-black">
            Scan here
          </h1>
          <p className="max-w-[22ch] text-[clamp(0.8rem,1.1vw,1rem)] leading-snug text-neutral-600">
            Click button to scan and verify products in minutes
          </p>
        </div>
      </div>
    </main>
  );
}