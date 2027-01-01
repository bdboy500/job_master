"use client";

import dynamic from "next/dynamic";
import {
  PwaProvider,
  InstallPwaPopup,
  BottomInstallBanner,
} from "@/src/components/InstallPwaPopup";
import { useHomeController } from "@/src/hooks/home/useHomeController";
import { HomeProvider } from "@/src/components/home/HomeContext";
import HomeTopHeader from "@/src/components/home/HomeTopHeader";
import HomeDashboardAdapter from "@/src/components/home/HomeDashboardAdapter";
import HomeBottomNav from "@/src/components/home/HomeBottomNav";

const HomeSecondaryScreens = dynamic(
  () => import("@/src/components/home/HomeSecondaryScreens"),
  { ssr: false }
);
const HomeDrawerAndModals = dynamic(
  () => import("@/src/components/home/HomeDrawerAndModals"),
  { ssr: false }
);
const HomeOverlaysAndModals = dynamic(
  () => import("@/src/components/home/HomeOverlaysAndModals"),
  { ssr: false }
);

export default function Home() {
  const controller = useHomeController();
  const {
    currentScreen,
    mainScrollContainerRef,
    handleMainContainerScroll,
  } = controller;

  return (
    <PwaProvider>
      <HomeProvider value={controller}>
        <div className="h-full min-h-full h-[100dvh] max-h-[100dvh] w-full bg-slate-50 flex flex-col items-center justify-start p-0 selection:bg-blue-600 selection:text-white relative overflow-hidden">
          {/* Global PWA Toast & Guide Modals */}
          <InstallPwaPopup />

          {/* Floating Bottom Sheet Banner directly above Bottom Navigation */}
          <BottomInstallBanner />

          {/* Dynamic Background Blur Balls */}
          <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-300/25 rounded-full blur-[120px] pointer-events-none z-0 hidden sm:block" />
          <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-300/25 rounded-full blur-[120px] pointer-events-none z-0 hidden sm:block" />

          {/* Primary Container - Adaptive Full Desktop & Tablet View */}
          <div className="w-full max-w-full bg-slate-50 flex-1 flex flex-col min-h-0 relative overflow-hidden z-10">
            <HomeTopHeader />

            {/* Scrollable Main Content Frame */}
            <div
              ref={mainScrollContainerRef}
              onScroll={handleMainContainerScroll}
              className="flex-1 min-h-0 overflow-y-auto overscroll-y-auto pb-24 sm:pb-28 md:pb-8 bg-slate-50/60 relative touch-pan-y px-0 sm:px-6 md:px-12 lg:px-[16.666%] xl:px-[16.666%] 2xl:px-[20%]"
            >
              {currentScreen === "home" ? (
                <HomeDashboardAdapter />
              ) : (
                <HomeSecondaryScreens />
              )}
            </div>

            <HomeDrawerAndModals />
            <HomeBottomNav />
            <HomeOverlaysAndModals />
          </div>
        </div>
      </HomeProvider>
    </PwaProvider>
  );
}
