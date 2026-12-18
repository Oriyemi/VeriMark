
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();

  const handleGetStarted = () => {
    document.cookie =
      "verimark_onboarded=1; path=/; max-age=31536000; samesite=lax";

    router.push("/scan");
  };

  return (
    <main className="relative isolate min-h-[100svh] w-full overflow-hidden bg-[#FBE9CF] font-[Helvetica,Arial,sans-serif]">

      {/* TOP ILLUSTRATION */}
      <div
        className="absolute left-0 top-0 h-[57svh] w-full"
        aria-hidden="true"
      >
        <Image
          src="/Snanner.svg"
          alt=""
          fill
          priority
          unoptimized
          sizes="100vw"
          className="object-cover object-top"
        />
      </div>

      {/* DARK BACKGROUND CIRCLE */}
      <div
        className="absolute left-1/2 top-[44svh] aspect-square w-[164vw] max-w-none -translate-x-1/2 rounded-full bg-[#40233D]"
        aria-hidden="true"
      />

      {/* QR CODE */}
      <div className="absolute left-1/2 top-[48svh] w-[50vw] max-w-[220px] -translate-x-1/2">
        <div className="relative aspect-square w-full">
          <Image
            src="/Qr-code.svg"
            alt=""
            fill
            unoptimized
            sizes="50vw"
            aria-hidden="true"
            className="object-contain"
          />
        </div>
      </div>

      {/* ONBOARDING MESSAGE */}
      <p className="absolute left-1/2 top-[min(76svh,calc(100svh-160px))] w-[min(72%,300px)] -translate-x-1/2 text-center text-[clamp(15px,4.5vw,20px)] font-medium leading-[1.4] tracking-tight text-[#FBE9CF]">
        Verify the authenticity of what you buy in minutes
      </p>

      {/* GET STARTED BUTTON */}
      <div className="absolute inset-x-0 bottom-[max(16px,env(safe-area-inset-bottom))] z-10 px-3">
        <button
          type="button"
          onClick={handleGetStarted}
          className="flex min-h-[54px] w-full items-center justify-center rounded-[22px] bg-[#FF5146] px-5 py-3 text-base font-bold text-[#FFF9EF] transition-transform duration-150 active:scale-[0.98]"
        >
          Get Started
        </button>
      </div>
    </main>
  );
}
