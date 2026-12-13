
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

    reader
      .decodeFromConstraints(
        { video: { facingMode: { ideal: "environment" } } },
        videoRef.current!,
        (result) => {
          if (!result || lockedRef.current) return;

          lockedRef.current = true;
          navigator.vibrate?.(100);
          videoRef.current?.pause();
          setCode(result.getText().trim());
        }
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
    };
  }, []);

  const rescan = () => {
    setCode(null);
    setError(null);
    lockedRef.current = false;
    videoRef.current?.play().catch(() => {
      setError("Unable to restart camera. Please refresh.");
    });
  };

  const toggleTorch = async () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    const track = stream?.getVideoTracks()[0];

    try {
      await track?.applyConstraints({
        advanced: [{ torch: !torchOn } as MediaTrackConstraintSet],
      });

      setTorchOn((current) => !current);
    } catch {
      setError("Flash is not supported on this device.");
    }
  };

  const proceedToVerify = () => {
    if (!code) return;

    router.push(`/result?code=${encodeURIComponent(code)}`);
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <video
        ref={videoRef}
        className="h-full w-full object-cover"
        playsInline
        muted
      />

      <div
        className={`pointer-events-none absolute left-1/2 top-[57%] aspect-[1/0.96] w-[90%]
          -translate-x-1/2 -translate-y-1/2 rounded-[28px] border-2
          shadow-[0_0_0_100vmax_rgba(0,0,0,0.45)] transition-colors duration-300 ${
            code ? "border-green-400" : "border-white/90"
          }`}
      >
        {!code && (
          <div className="animate-scan-line absolute inset-x-4 h-0.5 rounded-full bg-[#2B5CFF] shadow-[0_0_8px_#2B5CFF]" />
        )}
      </div>

      <p className="pointer-events-none absolute inset-x-0 top-[31%] text-center text-xs text-white">
        Let barcode be in the scanner frame
      </p>

      <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
        <button
          onClick={() => router.back()}
          aria-label="Close"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white active:scale-95"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <button
          onClick={toggleTorch}
          aria-label="Toggle flash"
          className={`flex h-9 w-9 items-center justify-center rounded-full text-white active:scale-95 ${
            torchOn ? "bg-yellow-500" : "bg-black/40"
          }`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
          </svg>
        </button>
      </div>

      {error && (
        <p className="absolute inset-x-6 bottom-28 text-center text-sm text-red-300">
          {error}
        </p>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 rounded-t-3xl bg-white px-6 pb-6 pt-6 text-center
          transition-transform duration-300 ease-out ${
            code ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <p className="text-sm font-semibold">
          Proceed to verify product?
        </p>

        <div className="mt-3 flex justify-center gap-3">
          <button
            onClick={proceedToVerify}
            className="rounded-full bg-[#2B5CFF] px-7 py-1.5 text-xs font-medium text-white active:scale-95"
          >
            Yes
          </button>

          <button
            onClick={rescan}
            className="rounded-full bg-neutral-200 px-5 py-1.5 text-xs font-medium text-neutral-800 active:scale-95"
          >
            No, rescan
          </button>
        </div>

        <div className="mx-auto mt-5 h-1 w-32 rounded-full bg-black" aria-hidden="true" />
      </div>
    </div>
  );
}
