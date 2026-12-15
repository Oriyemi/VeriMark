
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
    <main
      className="relative h-dvh w-full overflow-hidden bg-[#FBE9CF] font-[Helvetica,Arial,sans-serif]"
      style={{ containerType: "inline-size" }}
    >
      {/* Hero illustration */}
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

      {/* Plum circular background */}
      <div
        className="absolute rounded-full bg-[#40233D]"
        style={{
          left: "-32.09cqw",
          top: "104.98cqw",
          width: "163.68cqw",
          aspectRatio: "1 / 1",
        }}
        aria-hidden="true"
      />

      {/* QR illustration */}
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

      {/* Introductory message */}
      <p
        className="absolute text-center font-medium text-[#FBE9CF]"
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

      {/* Get started */}
      <button
        type="button"
        onClick={handleGetStarted}
        className="absolute flex items-center justify-center bg-[#FF5146] font-bold text-[#FFF9EF] transition-transform duration-150 active:scale-[0.98]"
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
