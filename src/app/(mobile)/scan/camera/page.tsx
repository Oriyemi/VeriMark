"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Scanner, type IDetectedBarcode } from "@yudiel/react-qr-scanner";
import { Flashlight, FlashlightOff, X } from "lucide-react";

type CameraError = "denied" | "no-camera" | "other" | null;

export default function CameraPage() {
  const router = useRouter();
  const containerRef = useRef<HTMLElement>(null);

  const [scanned, setScanned] = useState<string | null>(null);
  const [error, setError] = useState<CameraError>(null);
  const [attempt, setAttempt] = useState(0); // changing this restarts the camera
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  // Get the camera track from the live <video> inside this page
  const getTrack = () => {
    const video = containerRef.current?.querySelector("video");
    const stream = video?.srcObject as MediaStream | null | undefined;
    return stream?.getVideoTracks()[0] ?? null;
  };

  // After the camera starts, check whether this phone has a flash we can control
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
      // this device refused: hide the button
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
    // The verify API is called on the next screen, only after the user taps Yes
    router.push(`/result?code=${encodeURIComponent(scanned)}`);
  };

  return (
    <main
      ref={containerRef}
      className="relative mx-auto h-dvh w-full max-w-xl overflow-hidden bg-black"
    >
      {/* Camera */}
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

      {/* Scan frame: dims everything outside it, like the Figma */}
      {!error && (
        <div className="pointer-events-none absolute inset-0 z-10">
          <div
            className={`absolute left-1/2 top-[57%] aspect-[1/0.96] w-[90%] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[28px] border-2 shadow-[0_0_0_100vmax_rgba(0,0,0,0.45)] transition-colors duration-300 ${
              scanned ? "border-green-400" : "border-white/90"
            }`}
          >
            {/* hint text sits just above the frame */}
            <p className="absolute inset-x-0 -top-8 text-center text-xs text-white">
              Let barcode be in the scanner frame
            </p>

            {/* moving scan line, hidden once a code is found */}
            {!scanned && (
              <div className="animate-scan-line absolute inset-x-4 h-0.5 rounded-full bg-[#2B5CFF] shadow-[0_0_8px_#2B5CFF]" />
            )}
          </div>
        </div>
      )}

      {/* Close button (top left) */}
      <button
        type="button"
        onClick={() => router.push("/scan")}
        aria-label="Close scanner"
        className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white active:scale-95"
      >
        <X size={20} />
      </button>

      {/* Flash button (top right), only on phones that support it */}
      {!error && torchSupported && (
        <button
          type="button"
          onClick={toggleTorch}
          aria-label={torchOn ? "Turn off light" : "Turn on light"}
          aria-pressed={torchOn}
          className={`absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-20 flex h-10 w-10 items-center justify-center rounded-full text-white transition active:scale-95 ${
            torchOn ? "bg-[#2B5CFF]" : "bg-black/50"
          }`}
        >
          {torchOn ? <Flashlight size={20} /> : <FlashlightOff size={20} />}
        </button>
      )}

      {/* Camera error states */}
      {error && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-white px-8 text-center">
          <h1 className="text-xl font-semibold text-black">
            {error === "denied" && "Camera access is off"}
            {error === "no-camera" && "No camera found"}
            {error === "other" && "We couldn't start the camera"}
          </h1>
          <p className="max-w-xs text-sm text-neutral-600">
            {error === "denied" &&
              "VeriMark needs your camera to scan product codes. Allow camera access in your browser settings, then try again."}
            {error === "no-camera" && "This device doesn't seem to have a camera."}
            {error === "other" &&
              "Close other apps that may be using the camera, then try again."}
          </p>
          <button
            type="button"
            onClick={retryCamera}
            className="rounded-full bg-[#2B5CFF] px-8 py-3 text-sm font-medium text-white"
          >
            Try again
          </button>
        </div>
      )}

      {/* Confirm sheet: slides up after a successful scan */}
      <div
        inert={!scanned}
        className={`absolute inset-x-0 bottom-0 z-30 rounded-t-3xl bg-white px-6 pb-6 pt-6 text-center transition-transform duration-300 ease-out ${
          scanned ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <p className="text-sm font-semibold text-black">
          Proceed to verify product?
        </p>
        <div className="mt-3 flex justify-center gap-3">
          <button
            type="button"
            onClick={proceed}
            className="rounded-full bg-[#2B5CFF] px-7 py-1.5 text-xs font-medium text-white active:scale-95"
          >
            Yes
          </button>
          <button
            type="button"
            onClick={() => setScanned(null)}
            className="rounded-full bg-neutral-200 px-5 py-1.5 text-xs font-medium text-neutral-800 active:scale-95"
          >
            No, rescan
          </button>
        </div>
        <div className="mx-auto mt-5 h-1 w-32 rounded-full bg-black" aria-hidden="true" />
      </div>
    </main>
  );
}