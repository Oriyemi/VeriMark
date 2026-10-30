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
  if (isDesktop) {
    router.replace("/onboarding"); // desktop: skip splash, go straight to onboarding
  } else {
    setShowSplash(true);
  }
}, [router]);

  if (!showSplash) return null;

  return <SplashScreen finishLoading={goNext} />;
}