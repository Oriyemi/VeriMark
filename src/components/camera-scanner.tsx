"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BrowserMultiFormatReader } from "@zxing/browser";

export default function CameraScanner() {
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<{ stop: () => void } | null>(null);
  const lockedRef = useRef(false);

  const [code, setCode] = useState<string | null>(null);
  const [torchOn, setTorchOn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const reader = new BrowserMultiFormatReader();

    const video = videoRef.current;

    if (!video) return;

    reader
      .decodeFromConstraints(
        {
          video: {
            facingMode: { ideal: "environment" },
          },
        },
        video,
        (result) => {
          if (!result || lockedRef.current) return;

          const scannedCode = result.getText().trim();

          if (!scannedCode) return;

          lockedRef.current = true;
          navigator.vibrate?.(100);
          videoRef.current?.pause();
          setCode(scannedCode);
        },
      )
      .then((controls) => {
        if (cancelled) {
          controls.stop();
        } else {
          controlsRef.current = controls;
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Camera access denied or unavailable.");
        }
      });

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, []);

  const rescan = () => {
    setCode(null);
    setError(null);
    setTorchOn(false);
    lockedRef.current = false;

    videoRef.current?.play().catch(() => {
      setError("Unable to restart camera. Please refresh.");
    });
  };

  const toggleTorch = async () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    const track = stream?.getVideoTracks()[0];

    if (!track) {
      setError("Flash is not available.");
      return;
    }

    try {
      await track.applyConstraints({
        advanced: [
          { torch: !torchOn } as MediaTrackConstraintSet,
        ],
      });

      setTorchOn((current) => !current);
      setError(null);
    } catch {
      setError("Flash is not supported on this device.");
    }
  };

  const proceedToVerify = () => {
    if (!code) return;

    sessionStorage.setItem("verimark_pending_qr", code);
    router.push("/result");
  };

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#40233D] font-[Helvetica,Arial,sans-serif]">
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover"
        playsInline
        muted
      />

      <div className="pointer-events-none absolute inset-0 bg-[#40233D]/35" />

      <div
        className={`pointer-events-none absolute left-1/2 top-[52%] aspect-square w-[78%] max-w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-[28px] border-2 transition-colors duration-300 shadow-[0_0_0_100vmax_rgba(64,35,61,0.48)] ${
          code ? "border-[#FF5146]" : "border-[#FBE9CF]"
        }`}
      >
        <span className="absolute -left-[2px] -top-[2px] h-10 w-10 rounded-tl-[28px] border-l-[5px] border-t-[5px] border-[#FF5146]" />
        <span className="absolute -right-[2px] -top-[2px] h-10 w-10 rounded-tr-[28px] border-r-[5px] border-t-[5px] border-[#FF5146]" />
        <span className="absolute -bottom-[2px] -left-[2px] h-10 w-10 rounded-bl-[28px] border-b-[5px] border-l-[5px] border-[#FF5146]" />
        <span className="absolute -bottom-[2px] -right-[2px] h-10 w-10 rounded-br-[28px] border-b-[5px] border-r-[5px] border-[#FF5146]" />

        {!code && (
          <div className="absolute inset-x-4 top-1/2 h-[2px] -translate-y-1/2 animate-scan-line bg-[#FF5146] shadow-[0_0_12px_#FF5146]" />
        )}

        {code && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="rounded-full bg-[#40233D] px-4 py-2 text-sm font-semibold text-[#FBE9CF]">
              Code captured
            </span>
          </div>
        )}
      </div>

      <header className="absolute inset-x-0 top-0 flex items-center justify-between px-6 pb-5 pt-[max(1.5rem,env(safe-area-inset-top))]">
        <button
          onClick={() => router.back()}
          aria-label="Close scanner"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#FBE9CF]/30 bg-[#40233D]/60 text-[#FBE9CF]"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="text-center">
          <p className="text-base font-semibold tracking-wide text-[#FBE9CF]">
            VeriMark
          </p>
          <p className="text-[10px] tracking-[0.2em] text-[#FBE9CF]/65">
            VERIFY · TRUST · TRADE
          </p>
        </div>

        <button
          onClick={toggleTorch}
          aria-label="Toggle flash"
          className={`flex h-11 w-11 items-center justify-center rounded-full border border-[#FBE9CF]/30 ${
            torchOn
              ? "bg-[#FF5146] text-white"
              : "bg-[#40233D]/60 text-[#FBE9CF]"
          }`}
        >
          <svg
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
          </svg>
        </button>
      </header>

      <div className="pointer-events-none absolute inset-x-6 top-[23%] text-center">
        <p className="text-2xl font-medium tracking-tight text-[#FBE9CF]">
          Scan to verify.
        </p>
        <p className="mt-2 text-sm text-[#FBE9CF]/75">
          Position the product QR code inside the frame.
        </p>
      </div>

      {error && (
        <div className="absolute inset-x-6 bottom-36 rounded-xl border border-[#FF5146]/40 bg-[#40233D] px-4 py-3 text-center text-sm text-[#FBE9CF]">
          {error}
        </div>
      )}

      <section
        className={`absolute inset-x-0 bottom-0 rounded-t-[32px] bg-[#FBE9CF] px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-7 text-[#40233D] shadow-2xl transition-transform duration-300 ease-out ${
          code ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto mb-5 h-1 w-12 rounded-full bg-[#40233D]/20" />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FF5146]/15 text-[#FF5146]">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </div>

        <h2 className="mt-4 text-center text-xl font-semibold">
          QR code detected
        </h2>

        <p className="mt-2 text-center text-sm leading-6 text-[#40233D]/65">
          Your product code has been captured. Continue to check its authenticity.
        </p>

        <div className="mt-7 grid grid-cols-2 gap-3">
          <button
            onClick={proceedToVerify}
            disabled={!code}
            className="rounded-full bg-[#FF5146] px-5 py-3.5 text-sm font-semibold text-white transition active:scale-95 disabled:opacity-50"
          >
            Verify product
          </button>

          <button
            onClick={rescan}
            className="rounded-full border border-[#40233D]/25 px-5 py-3.5 text-sm font-semibold text-[#40233D] transition active:scale-95"
          >
            Scan again
          </button>
        </div>
      </section>
    </main>
  );
}