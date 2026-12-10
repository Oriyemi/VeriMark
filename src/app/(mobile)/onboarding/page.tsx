"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

export default function OnboardingPage() {
  const router = useRouter();

  const handleGetStarted = () => {
    // Cookie so the proxy can skip onboarding for returning users (1 year)
    document.cookie =
      "verimark_onboarded=1; path=/; max-age=31536000; samesite=lax";
    router.push("/scan");
  };

  return (
    // 1cqw = 1% of width, so px / 402 * 100
    <main
      className="relative h-dvh w-full overflow-hidden bg-white"
      style={{ containerType: "inline-size" }}
    >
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
          left: "20.15cqw",
          top: "168.41cqw",
          width: "59.45cqw",
          fontSize: "4.975cqw",
          lineHeight: "6.716cqw",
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
          left: "2.99cqw",
          bottom: "10.45cqw",
          width: "94.03cqw",
          height: "12.69cqw",
          borderRadius: "5.97cqw",
          fontSize: "3.98cqw",
          lineHeight: "1",
          letterSpacing: "-0.075cqw",
        }}
      >
        Get Started
      </button>
    </main>
  );
}