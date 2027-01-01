"use client";

import React from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Crown,
  LogOut,
  WifiOff,
  X,
} from "lucide-react";
import { quizAudio } from "@/src/lib/audio";

interface HomeGlobalOverlaysProps {
  showLogoutConfirmModal: boolean;
  setShowLogoutConfirmModal: (show: boolean) => void;
  handleSignOut: () => Promise<void>;
  isPaperLoading: boolean;
  showWelcomeLoginPopup: boolean;
  isLoggedIn: boolean;
  handleDismissWelcomeLoginPopup: () => void;
  handleConfirmWelcomeLoginPopup: () => void;
  showLectureSheetProModal: boolean;
  setShowLectureSheetProModal: (show: boolean) => void;
  onGoToPackages: () => void;
  shareToastMessage: string | null;
  toastType: "success" | "error" | "offline" | "info";
  soundEnabled: boolean;
}

export default function HomeGlobalOverlays({
  showLogoutConfirmModal,
  setShowLogoutConfirmModal,
  handleSignOut,
  isPaperLoading,
  showWelcomeLoginPopup,
  isLoggedIn,
  handleDismissWelcomeLoginPopup,
  handleConfirmWelcomeLoginPopup,
  showLectureSheetProModal,
  setShowLectureSheetProModal,
  onGoToPackages,
  shareToastMessage,
  toastType,
  soundEnabled,
}: HomeGlobalOverlaysProps) {
  return (
    <>
      {/* Logout Confirmation Modal */}
      {showLogoutConfirmModal && (
        <div className="fixed inset-0 z-[1200] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-100 flex flex-col items-center animate-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4 shadow-inner">
              <LogOut className="w-7 h-7 stroke-[2.2]" />
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">লগআউট নিশ্চিতকরণ</h3>
            <p className="text-sm font-semibold text-slate-600 mb-6 leading-relaxed">
              আপনি কি নিশ্চিত যে আপনি আপনার অ্যাকাউন্ট থেকে লগআউট করতে চান?
            </p>
            <div className="flex items-center justify-center gap-3 w-full">
              <button
                onClick={() => {
                  setShowLogoutConfirmModal(false);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="flex-1 py-3 px-4 bg-[#129AE8] hover:bg-[#0E82C6] text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-blue-600/25 active:scale-95 transition-all cursor-pointer"
                id="logout-cancel-no-button"
              >
                না (No)
              </button>
              <button
                onClick={async () => {
                  await handleSignOut();
                }}
                className="flex-1 py-3 px-4 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 font-bold text-sm rounded-2xl border border-slate-200 active:scale-95 transition-all cursor-pointer"
                id="logout-confirm-yes-button"
              >
                হ্যাঁ (Yes)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lazy Loading Question Paper Overlay */}
      {isPaperLoading && (
        <div className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl p-5 shadow-2xl flex items-center gap-3.5 border border-slate-100">
            <div className="w-6 h-6 border-3 border-[#129AE8] border-t-transparent rounded-full animate-spin"></div>
            <span className="text-xs font-black text-slate-800">প্রশ্নপত্র প্রস্তুত করা হচ্ছে...</span>
          </div>
        </div>
      )}

      {/* Guest Welcome Login Popup (Shown once per app session for unregistered users) */}
      {showWelcomeLoginPopup && !isLoggedIn && (
        <div
          className="fixed inset-0 z-[1500] bg-black/45 flex items-center justify-center px-3 sm:px-4 py-6 animate-welcome-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-login-popup-title"
        >
          <div className="bg-white rounded-[8px] sm:rounded-[10px] w-full max-w-[440px] sm:max-w-[460px] px-5 sm:px-8 pt-8 pb-7 shadow-[0_12px_40px_rgba(0,0,0,0.22)] text-center animate-welcome-card">
            {/* Animated Info Icon (SweetAlert style) */}
            <div className="relative mx-auto mb-5 w-[84px] h-[84px] flex items-center justify-center">
              <svg
                viewBox="0 0 84 84"
                className="w-[84px] h-[84px] overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  stroke="#9DE0F6"
                  strokeWidth="3.5"
                  className="animate-welcome-info-pulse"
                />
                <circle
                  cx="42"
                  cy="42"
                  r="36"
                  stroke="#9DE0F6"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="animate-welcome-info-ring"
                />
                <circle
                  cx="42"
                  cy="25.5"
                  r="2.6"
                  fill="#3FC3EE"
                  className="animate-welcome-info-dot"
                />
                <line
                  x1="42"
                  y1="34.5"
                  x2="42"
                  y2="57.5"
                  stroke="#3FC3EE"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  className="animate-welcome-info-stem"
                />
              </svg>
            </div>

            <h2
              id="welcome-login-popup-title"
              className="text-[28px] sm:text-[31px] font-bold text-[#545454] leading-tight mb-3 tracking-tight"
            >
              স্বাগতম!
            </h2>

            <p className="text-[15.5px] sm:text-[17px] font-normal text-[#545454] leading-[1.6] mb-7 px-1 sm:px-2">
              অ্যাপের প্রিমিয়াম সব ফিচার উপভোগ করতে অনুগ্রহ করে এক ক্লিকে লগইন করুন।
            </p>

            <div className="flex items-center justify-center gap-3 sm:gap-3.5 relative z-10">
              <button
                type="button"
                onClick={handleDismissWelcomeLoginPopup}
                className="bg-[#6E7881]/35 hover:bg-[#6E7881]/50 text-[#3F474E] font-medium text-[15px] sm:text-[15.5px] min-w-[122px] sm:min-w-[136px] px-6 py-2.5 sm:py-3 rounded-[5px] transition-colors active:scale-95 cursor-pointer whitespace-nowrap shadow-xs pointer-events-auto"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={handleConfirmWelcomeLoginPopup}
                className="bg-[#7066E0] hover:bg-[#5F55D4] text-white font-medium text-[15px] sm:text-[15.5px] min-w-[122px] sm:min-w-[136px] px-6 py-2.5 sm:py-3 rounded-[5px] transition-colors active:scale-95 cursor-pointer whitespace-nowrap shadow-xs pointer-events-auto"
              >
                লগইন করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lecture Sheet Pro-Only Access Popup Modal */}
      {showLectureSheetProModal && (
        <div
          className="fixed inset-0 z-[150] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="প্যাকেজ প্রয়োজন"
          onClick={() => setShowLectureSheetProModal(false)}
        >
          <div
            className="relative w-full max-w-xs sm:max-w-sm bg-white rounded-2xl p-6 pt-8 text-center shadow-2xl border border-blue-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                if (soundEnabled) quizAudio.playClick();
                setShowLectureSheetProModal(false);
              }}
              aria-label="বন্ধ করুন"
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
            >
              <X className="w-4.5 h-4.5 stroke-[2.4]" />
            </button>

            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EDF7FD] text-[#129AE8] flex items-center justify-center shadow-2xs">
              <Crown className="w-7 h-7 stroke-[2.2]" />
            </div>

            <p className="text-[15px] sm:text-base font-bold text-slate-800 leading-relaxed px-1">
              লেকচার শিট ও PDF দেখতে যে কোনো একটি প্যাকেজ কিনুন।
            </p>

            <button
              type="button"
              onClick={() => {
                if (soundEnabled) quizAudio.playClick();
                setShowLectureSheetProModal(false);
                onGoToPackages();
              }}
              className="w-full h-11 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Crown className="w-4 h-4 stroke-[2.3]" />
              <span>প্যাকেজ কিনুন</span>
            </button>
          </div>
        </div>
      )}

      {/* Universal In-App Toast Notification (Offline / Success / Error) */}
      {shareToastMessage && (
        <div
          className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-[2000] backdrop-blur-md text-xs sm:text-sm font-black px-4.5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 border animate-fade-in pointer-events-none max-w-[90vw] text-center ${
            toastType === "offline"
              ? "bg-slate-900/95 text-amber-300 border-amber-500/40 shadow-amber-950/40"
              : toastType === "error"
              ? "bg-rose-950/95 text-rose-200 border-rose-500/40 shadow-rose-950/40"
              : "bg-slate-900/95 text-white border-white/20 shadow-slate-950/50"
          }`}
        >
          {toastType === "offline" ? (
            <WifiOff className="w-4.5 h-4.5 text-amber-400 shrink-0 animate-pulse" />
          ) : toastType === "error" ? (
            <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0" />
          ) : toastType === "info" ? (
            <Clock className="w-4.5 h-4.5 text-sky-400 shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span className="leading-snug">{shareToastMessage}</span>
        </div>
      )}
    </>
  );
}
