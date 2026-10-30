"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { LogoMark } from "@/components/logo-mark";

const ONBOARDED_KEY = "verimark_onboarded";

export default function OnboardingPage() {
  const router = useRouter();

  const handleGetStarted = () => {
    try {
      localStorage.setItem(ONBOARDED_KEY, "true");
    } catch {
      // storage unavailable: onboarding will just show again next visit
    }
    router.push("/scan");
  };

  return (
    <>
      {/* PHONE: Figma layout. 1cqw = 1% of width, so px / 402 * 100 */}
      <main
        className="relative h-dvh w-full overflow-hidden bg-white md:hidden"
        style={{ containerType: "inline-size" }}
      >
        {/* Photo: 427 x 455, top 42, left -13 */}
        {/* Photo: starts at the very top, ends where it did in Figma */}
<div
  className="absolute overflow-hidden"
  style={{
    left: "-3.23cqw",
    top: "0",
    width: "106.2cqw",
    height: "123.6cqw",
  }}
>
  <Image
    src="/Snanner.svg"
    alt="A shopper scanning a product with a phone"
    fill
    priority
    unoptimized
    className="origin-bottom scale-110 object-cover object-bottom"
  />
</div>

        {/* Blue circle: 658 x 658, top 422, left -129 */}
        <div
          className="absolute rounded-full bg-[#2B5CFF]"
          style={{
            left: "-32.09cqw",
            top: "104.98cqw",
            width: "163.68cqw",
            aspectRatio: "1 / 1",
          }}
          aria-hidden="true"
        />

        {/* QR: 204 x 204, top 473, left 99 */}
        <div
          className="absolute"
          style={{
            left: "24.63cqw",
            top: "117.66cqw",
            width: "50.75cqw",
            aspectRatio: "1 / 1",
          }}
        >
          <Image
            src="/Qr-code.svg"
            alt=""
            fill
            unoptimized
            aria-hidden="true"
            className="object-contain"
          />
        </div>

       {/* Text: 239 x 54, top 677, left 81, Inter Medium 20/27, -1% */}
<p
  className="absolute text-center font-medium text-white"
  style={{
    left: "20.15cqw",      // 81 / 402
    top: "168.41cqw",      // 677 / 402
    width: "59.45cqw",     // 239 / 402
    fontSize: "4.975cqw",  // 20 / 402
    lineHeight: "6.716cqw", // 27 / 402
    letterSpacing: "-0.01em",
  }}
>
  Verify the authenticity of what you buy in minutes
</p>

{/* Button: 378 x 51, left 12, radius 24, Inter Medium 16, -0.3px */}
<button
  type="button"
  onClick={handleGetStarted}
  className="absolute flex items-center justify-center bg-white font-medium text-[#2B5CFF] transition active:scale-[0.98]"
  style={{
    left: "2.99cqw",       // 12 / 402
    bottom: "10.45cqw",    // (874 - 781 - 51) / 402
    width: "94.03cqw",     // 378 / 402
    height: "12.69cqw",    // 51 / 402
    borderRadius: "5.97cqw", // 24 / 402
    fontSize: "3.98cqw",   // 16 / 402
    lineHeight: "1",
    letterSpacing: "-0.075cqw", // -0.3 / 402 * 100
  }}
>
  Get Started
</button>
      </main>

      {/* DESKTOP: flex split, photo left, content right */}
          <main className="hidden min-h-dvh md:flex">
              
        <div className="relative w-1/2 bg-neutral-100">
          <Image
            src="/Snanner.svg"
            alt="A shopper scanning a product with a phone"
            fill
            unoptimized
            className="object-cover"
          />
        </div>

        <div className="flex w-1/2 flex-col items-center justify-center gap-8 bg-[#2B5CFF] px-12 text-center text-white">
          <Image
            src="/Qr-code.svg"
            alt=""
            width={200}
            height={200}
            unoptimized
            aria-hidden="true"
          />
          <p className="max-w-sm text-2xl font-medium leading-snug">
            Verify the authenticity of what you buy in minutes
          </p>
          <button
            type="button"
            onClick={handleGetStarted}
            className="w-full max-w-sm rounded-full bg-white py-4 text-base font-semibold text-[#2B5CFF] transition hover:bg-white/90 active:scale-[0.98]"
          >
            Get Started
          </button>
        </div>
      </main>
    </>
  );
}