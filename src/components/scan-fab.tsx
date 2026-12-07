import Link from "next/link";
import Image from "next/image";


export default function ScanFab() {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-28 z-30 mx-auto flex w-full max-w-xl justify-end px-5">
      <Link
        href="/scan/camera"
        aria-label="Scan a product"
        className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2B5CFF] text-white shadow-[0_10px_24px_rgba(43,92,255,0.4)] transition active:scale-90"
      >
        <Image
          src="/add.svg" 
          alt=""
          width={26}
          height={26}
          unoptimized
          aria-hidden="true"
          style={{ filter: "brightness(0) invert(1)" }}
        />
      </Link>
    </div>
  );
}