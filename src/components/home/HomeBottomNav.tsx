"use client";

import { quizAudio } from "@/src/lib/audio";
import { CircleUser, Home as HomeIcon, Menu, Tag, Trophy } from "lucide-react";
import { useHomeContext } from "./HomeContext";

export default function HomeBottomNav() {
  const {
    attemptExitQuiz,
    currentScreen,
    drawerOpen,
    mainScrollContainerRef,
    scrollPositionsRef,
    setCurrentScreen,
    setDrawerOpen,
    shouldRestoreNextScrollRef,
    soundEnabled,
  } = useHomeContext();

  return (
    <>
        {/* Android/iOS App-Style Bottom Navigation Bar (Persistent across all screens including Quiz) */}
        <nav 
          className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-[#EDF7FD] border-t-2 border-[#129AE8]/30 flex justify-around items-center pt-1.5 pb-[clamp(0.35rem,env(safe-area-inset-bottom),0.85rem)] shadow-[0_-6px_20px_rgba(18,154,232,0.08)] z-50 transition-all duration-300 select-none"
          id="mobile-bottom-nav"
        >
          {/* Home Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "home") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["home"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("home");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-home"
          >
            <HomeIcon 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "home" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "home" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Home
            </span>
          </button>

          {/* Rankings Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "rankings") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["rankings"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("rankings");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-rankings"
          >
            <Trophy 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "rankings" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "rankings" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Rankings
            </span>
          </button>

          {/* Packages Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "packages") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["packages"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("packages");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-packages"
          >
            <Tag 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "packages" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "packages" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Packages
            </span>
          </button>

          {/* Profile Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "profile") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["profile"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("profile");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-profile"
          >
            <CircleUser 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "profile" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "profile" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Profile
            </span>
          </button>

          {/* Others/Menu Tab */}
          <button
            onClick={() => {
              setDrawerOpen(!drawerOpen);
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-others"
          >
            <Menu 
              className={`w-5 h-5 transition-colors ${
                drawerOpen ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                drawerOpen ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Others
            </span>
          </button>
        </nav>
    </>
  );
}
