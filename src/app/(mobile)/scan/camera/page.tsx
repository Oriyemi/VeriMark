
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Scanner,
  type IDetectedBarcode,
} from "@yudiel/react-qr-scanner";
import {
  Flashlight,
  FlashlightOff,
  X,
  Camera,
  AlertCircle,
  ScanLine,
  ArrowRight,
} from "lucide-react";

type CameraError = "denied" | "no-camera" | "other" | null;

export default function CameraPage() {
  const router = useRouter();
  const containerRef = useRef<HTMLElement>(null);

  const [scanned, setScanned] = useState<string | null>(null);
  const [error, setError] = useState<CameraError>(null);
  const [attempt, setAttempt] = useState(0);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const getTrack = () => {
    const video = containerRef.current?.querySelector("video");
    const stream = video?.srcObject as MediaStream | null | undefined;
    return stream?.getVideoTracks()[0] ?? null;
  };

  useEffect(() => {
    setTorchSupported(false);
    setTorchOn(false);

    if (error) return;

    const timer = setTimeout(() => {
      const track = getTrack();

      const caps = track?.getCapabilities?.() as
        | (MediaTrackCapabilities & { torch?: boolean })
        | undefined;

      setTorchSupported(!!caps?.torch);
    }, 800);

    return () => clearTimeout(timer);
  }, [attempt, error]);

  const toggleTorch = async () => {
    const track = getTrack();
    if (!track) return;

    try {
      await track.applyConstraints({
        advanced: [{ torch: !torchOn } as MediaTrackConstraintSet],
      });

      setTorchOn(!torchOn);
    } catch {
      setTorchSupported(false);
    }
  };

  const handleScan = (codes: IDetectedBarcode[]) => {
    const value = codes[0]?.rawValue;

    if (value && !scanned) {
      navigator.vibrate?.(100);
      setScanned(value);
    }
  };

  const handleError = (err: unknown) => {
    const name = err instanceof Error ? err.name : "";

    if (name === "NotAllowedError") setError("denied");
    else if (name === "NotFoundError") setError("no-camera");
    else setError("other");
  };

  const retryCamera = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  const proceed = () => {
    if (!scanned) return;

    router.push(`/result?code=${encodeURIComponent(scanned)}`);
  };

  return (
    <main
      ref={containerRef}
      className="relative mx-auto h-dvh w-full max-w-xl overflow-hidden bg-[#40233D] font-[Helvetica,Arial,sans-serif]"
    >
      {/* Live camera */}
      {!error && (
        <Scanner
          key={attempt}
          onScan={handleScan}
          onError={handleError}
          paused={!!scanned}
          constraints={{ facingMode: "environment" }}
          formats={["qr_code", "ean_13", "ean_8", "upc_a", "code_128"]}
          scanDelay={300}
          components={{ finder: false, torch: false }}
          styles={{
            container: { width: "100%", height: "100%" },
            video: { objectFit: "cover" },
          }}
        />
      )}

      {/* Scanner frame */}
      {!error && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <div
            className={`absolute left-1/2 top-[57%] aspect-[1/0.96] w-[90%] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[28px] border-2 shadow-[0_0_0_100vmax_rgba(64,35,61,0.55)] transition-colors duration-300 ${
              scanned ? "border-[#FBE9CF]" : "border-white/90"
            }`}
          >
            <p className="absolute inset-x-0 -top-9 text-center text-xs font-medium tracking-wide text-white drop-shadow">
              Position the product code inside the frame
            </p>

            {!scanned && (
              <>
                <div className="absolute inset-3 rounded-2xl border border-white/20" />

                <div className="animate-scan-line absolute inset-x-4 h-0.5 rounded-full bg-[#FF5146] shadow-[0_0_12px_#FF5146]" />
              </>
            )}
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
        <button
          type="button"
          onClick={() => router.push("/scan")}
          aria-label="Close scanner"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-[#40233D]/75 text-[#FBE9CF] backdrop-blur-md transition hover:bg-[#40233D] active:scale-95"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#40233D]/75 px-4 py-2 text-[#FBE9CF] backdrop-blur-md">
          <ScanLine size={16} />
          <span className="text-xs font-semibold tracking-wide">
            VeriMark Scanner
          </span>
        </div>

        {!error && torchSupported ? (
          <button
            type="button"
            onClick={toggleTorch}
            aria-label={torchOn ? "Turn off light" : "Turn on light"}
            aria-pressed={torchOn}
            className={`flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-[#FBE9CF] backdrop-blur-md transition active:scale-95 ${
              torchOn ? "bg-[#FF5146]" : "bg-[#40233D]/75"
            }`}
          >
            {torchOn ? (
              <Flashlight size={20} />
            ) : (
              <FlashlightOff size={20} />
            )}
          </button>
        ) : (
          <div className="h-11 w-11" />
        )}
      </div>

      {/* Camera error states */}
      {error && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FBE9CF] px-7 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#40233D] text-[#FBE9CF]">
            {error === "denied" ? (
              <Camera size={29} />
            ) : (
              <AlertCircle size={29} />
            )}
          </div>

          <p className="mt-8 text-xs font-bold uppercase tracking-[0.18em] text-[#FF5146]">
            Camera unavailable
          </p>

          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#40233D]">
            {error === "denied" && "Camera access is off"}
            {error === "no-camera" && "No camera found"}
            {error === "other" && "We couldn't start the camera"}
          </h1>

          <p className="mt-4 max-w-xs text-sm leading-7 text-[#806D7A]">
            {error === "denied" &&
              "VeriMark needs your camera to scan product codes. Allow camera access in your browser settings, then try again."}

            {error === "no-camera" &&
              "This device doesn't seem to have a camera."}

            {error === "other" &&
              "Close other apps that may be using the camera, then try again."}
          </p>

          <button
            type="button"
            onClick={retryCamera}
            className="mt-8 flex w-full max-w-xs items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#E9443B] active:scale-[0.98]"
          >
            Try again
            <ArrowRight size={17} />
          </button>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="mt-5 text-sm font-semibold text-[#40233D]"
          >
            Return home
          </button>
        </div>
      )}

      {/* Confirmation sheet */}
      <div
        inert={!scanned}
        className={`absolute inset-x-0 bottom-0 z-30 rounded-t-[30px] border-t border-[#E9D7C2] bg-[#FFF9EF] px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-7 text-center shadow-[0_-12px_40px_rgba(0,0,0,0.15)] transition-transform duration-300 ease-out ${
          scanned ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#40233D] text-[#FBE9CF]">
          <CheckIcon />
        </div>

        <p className="mt-5 text-lg font-semibold tracking-tight text-[#40233D]">
          Code detected
        </p>

        <p className="mt-2 text-sm leading-6 text-[#806D7A]">
          Your product code has been scanned. Continue to check its
          authenticity.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setScanned(null)}
            className="rounded-xl border border-[#DCC9B8] px-4 py-4 text-sm font-bold text-[#40233D] transition hover:bg-[#F5EBDD] active:scale-[0.98]"
          >
            Rescan
          </button>

          <button
            type="button"
            onClick={proceed}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#FF5146] px-4 py-4 text-sm font-bold text-white transition hover:bg-[#E9443B] active:scale-[0.98]"
          >
            Verify product
            <ArrowRight size={16} />
          </button>
        </div>

        <div
          className="mx-auto mt-7 h-1 w-28 rounded-full bg-[#DCC9B8]"
          aria-hidden="true"
        />
      </div>
    </main>
  );
}

function CheckIcon() {
  return <ScanLine size={23} />;
}
