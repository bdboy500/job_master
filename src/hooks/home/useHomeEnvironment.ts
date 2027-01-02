"use client";

import { useEffect, useState } from "react";
import { subscribeAndroidAdState } from "@/src/lib/android_bridge";

export function useHomeEnvironment(router: { prefetch: (href: string) => void }) {
  const [showInstallAppButton, setShowInstallAppButton] = useState<boolean>(false);
  const [isAndroidAdPlaying, setIsAndroidAdPlaying] = useState<boolean>(false);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(false);

  // Pre-warm standalone /cvmaker route so first click opens immediately
  useEffect(() => {
    try {
      router.prefetch("/cvmaker");
    } catch {}
  }, [router]);

  // Detect mobile & tablet browser environment for install button
  useEffect(() => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;

    const ua = navigator.userAgent || "";
    const isAndroidWebView =
      /;\s*wv\b/i.test(ua) ||
      (/\bwv\b/i.test(ua) && /Android/i.test(ua)) ||
      (/Version\/[0-9.]+/i.test(ua) && /Chrome\/[0-9.]+/i.test(ua) && /Android/i.test(ua));

    const isStandalone =
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(display-mode: standalone)").matches) ||
      (navigator as any).standalone === true ||
      (document.referrer && document.referrer.includes("android-app://"));

    const isInsideJobMasterApp =
      isAndroidWebView ||
      isStandalone ||
      ua.includes("com.bd.jobmaster.app") ||
      ua.includes("JobMasterApp") ||
      (window as any).isJobMasterApp === true;

    if (isInsideJobMasterApp) {
      setShowInstallAppButton(false);
      return;
    }

    const isMobileOrTabletUA =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Tablet|Mobile/i.test(ua);
    const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    const isMobileOrTabletScreen =
      window.innerWidth < 1024 || (navigator.maxTouchPoints > 0 && window.innerWidth < 1200);

    setShowInstallAppButton((isMobileOrTabletUA || isIPadOS) && isMobileOrTabletScreen);
  }, []);

  // Pause Exam & Quiz timers automatically while an Android ad is showing or WebView is in background
  useEffect(() => {
    if (typeof window === "undefined") return;
    const unsubAd = subscribeAndroidAdState(setIsAndroidAdPlaying);
    const syncVisibility = () => {
      setIsPageHidden(typeof document !== "undefined" ? document.hidden : false);
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      unsubAd();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  return {
    showInstallAppButton,
    isAndroidAdPlaying,
    isPageHidden,
  };
}
