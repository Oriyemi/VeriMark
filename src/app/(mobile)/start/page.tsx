
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import SplashScreen from "@/components/splash-screen";

const ONBOARDED_COOKIE = "verimark_onboarded";

export default function SplashPage() {
  const router = useRouter();

  const goNext = () => {
    const onboarded = document.cookie
      .split("; ")
      .some((cookie) => cookie === `${ONBOARDED_COOKIE}=1`);

    router.replace(onboarded ? "/scan" : "/onboarding");
  };

  useEffect(() => {
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;

    if (isDesktop) {
      router.replace("/sign-in");
    }
  }, [router]);

  return <SplashScreen finishLoading={goNext} />;
}
