"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SplashScreen from "@/components/splash-screen";

const ONBOARDED_KEY = "verimark_onboarded";

export default function SplashPage() {
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(false);

  const goNext = () => {
    let onboarded = false;
    try {
      onboarded = localStorage.getItem(ONBOARDED_KEY) === "true";
    } catch {
      // storage unavailable: treat as first visit
    }
    router.replace(onboarded ? "/scan" : "/onboarding");
  };

  useEffect(() => {
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    if (isDesktop) goNext(); // desktop: skip splash, same onboarded check
    else setShowSplash(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!showSplash) return null;

  return <SplashScreen finishLoading={goNext} />;
}