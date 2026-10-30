"use client";

import { useEffect, useRef } from "react";
import { createTimeline } from "animejs";
import { LogoMark } from "@/components/logo-mark";

interface SplashScreenProps {
  finishLoading: () => void;
}

const SplashScreen = ({ finishLoading }: SplashScreenProps) => {
  const iconRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);

  // Keep the latest callback without restarting the animation on re-renders
  const finishRef = useRef(finishLoading);
  useEffect(() => {
    finishRef.current = finishLoading;
  }, [finishLoading]);

  useEffect(() => {
    if (!iconRef.current || !nameRef.current) return;

    const timeline = createTimeline({
      onComplete: () => finishRef.current(),
    });

    timeline
      .set(iconRef.current, { scale: 0, opacity: 0 })
      .set(nameRef.current, { opacity: 0, translateY: 12 })
      .add(iconRef.current, {
        scale: 1.2,
        opacity: 1,
        duration: 700,
        ease: "outBack",
      })
      .add(iconRef.current, { scale: 1, duration: 400, ease: "inOutQuad" })
      .add(nameRef.current, {
        opacity: 1,
        translateY: 0,
        duration: 500,
        ease: "outQuad",
      })
      .add(iconRef.current, { scale: 1.08, duration: 350, ease: "outQuad" })
      .add(iconRef.current, { scale: 1, duration: 300, ease: "inOutQuad" });

    return () => {
      timeline.pause(); // stop the animation if the component unmounts early
    };
  }, []);

  return (
   <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#2B5CFF] text-white">
      <div className="flex flex-col items-center gap-3 px-6 text-center">
        <div ref={iconRef} className="opacity-0">
          <LogoMark size={64} />
        </div>
        <h1
          ref={nameRef}
          className="text-2xl font-semibold tracking-tight opacity-0"
        >
          Verimark
        </h1>
      </div>

      {/* Home indicator bar from the design */}
      <div
        className="absolute bottom-2 h-1 w-32 rounded-full bg-white/80"
        aria-hidden="true"
      />
    </div>
  );
};

export default SplashScreen;