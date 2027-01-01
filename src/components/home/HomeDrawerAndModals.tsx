"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { Check, X, Trophy, HelpCircle, Bell, BookOpen, FileText, Home as HomeIcon, CircleUser, Volume2, VolumeX, Settings, LogOut, LogIn, Download, ShieldCheck, ExternalLink, Tag } from "lucide-react";
import { quizAudio } from "@/src/lib/audio";
import ProfileImage from "@/src/components/ProfileImage";
import ProVerifiedBadge from "@/src/components/ProVerifiedBadge";
import { isSubscriptionActive } from "@/src/lib/subscriptions";

export default function HomeDrawerAndModals() {
  const {
    activeDrawerModal,
    activeSubscription,
    attemptExitQuiz,
    currentScreen,
    currentUser,
    drawerOpen,
    isLoggedIn,
    isUsingFallback,
    openAuthScreen,
    profileAvatarUrl,
    profileEmail,
    profileId,
    profileName,
    promptSignOut,
    selectedLanguage,
    setActiveDrawerModal,
    setCurrentScreen,
    setDrawerOpen,
    setSelectedLanguage,
    setSoundEnabled,
    showInstallAppButton,
    soundEnabled,
  } = useHomeContext();

  return (
<>
        {/* Backdrop overlay for Drawer */}
        <div 
          onClick={() => {
            setDrawerOpen(false);
            if (soundEnabled) quizAudio.playClick();
          }}
          className={`absolute inset-0 bg-slate-900/60 backdrop-blur-xs z-40 transition-all duration-300 ease-in-out overscroll-none ${
            drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          id="drawer-backdrop"
        />

        {/* Drawer Panel */}
        <div 
          className={`absolute top-0 left-0 bottom-0 h-full bg-white shadow-2xl z-50 transition-all duration-300 ease-in-out transform overscroll-none ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          } w-[280px] flex flex-col border-r border-slate-100`}
          id="app-drawer-panel"
        >
          {/* Drawer Header */}
          <div className="bg-gradient-to-r from-[#129AE8] to-[#0B6AA3] p-5 pt-8 text-white flex flex-col gap-3 relative shrink-0">
            <button 
              onClick={() => {
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className="absolute top-4 right-4 p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95"
              id="drawer-close-button"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Avatar inside Drawer */}
            <div className="flex flex-col items-center text-center gap-2.5 mt-2">
              <ProfileImage
                src={isLoggedIn ? profileAvatarUrl : ""}
                fallbackName={isLoggedIn ? profileName : "Guest User"}
                size={64}
                className="rounded-full shadow-inner ring-2 ring-white/40"
              />
              <div className="flex flex-col items-center min-w-0 w-full">
                <div className="flex items-center justify-center gap-1 max-w-full min-w-0">
                  <span className="font-extrabold text-sm tracking-tight leading-tight truncate">
                    {isLoggedIn ? (profileName || currentUser?.full_name || "শিক্ষার্থী") : "Guest User"}
                  </span>
                  {isLoggedIn && isSubscriptionActive(activeSubscription) && (
                    <ProVerifiedBadge size="xs" onDark />
                  )}
                </div>
                <span className="text-[10px] text-white/80 font-semibold truncate max-w-full">
                  {isLoggedIn ? (profileEmail || currentUser?.email || "") : "guest@jobmaster.com"}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1.5">
                  {!isLoggedIn ? (
                    <span className="inline-block text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-black/20 text-white/90">
                      Guest User
                    </span>
                  ) : isSubscriptionActive(activeSubscription) ? (
                    <span className="inline-flex items-center gap-0.5 text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 shadow-xs">
                      <ShieldCheck className="w-2.5 h-2.5 stroke-[2.5]" />
                      Pro Member
                    </span>
                  ) : (
                    <span className="inline-block text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-white text-[#0B6AA3] shadow-xs">
                      Free Member
                    </span>
                  )}
                  {isLoggedIn && (profileId || currentUser?.student_id) && (
                    <span className="inline-block text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-white/20 text-white">
                      Student Id: {profileId || currentUser?.student_id}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Menu Items */}
          <div id="drawer-menu-scroll" className="flex-1 overflow-y-auto overscroll-none py-3 px-3.5 space-y-2 bg-slate-50/50">
            {/* 0. Home */}
            <button
              onClick={() => {
                setCurrentScreen("home");
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "home" 
                  ? "bg-blue-50 text-[#129AE8] font-black" 
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-home"
            >
              <HomeIcon className={`w-6 h-6 ${currentScreen === "home" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Home</span>
            </button>

            {/* 1. Profile */}
            <button
              onClick={() => {
                setCurrentScreen("profile");
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "profile" 
                  ? "bg-blue-50 text-[#129AE8] font-black" 
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-profile"
            >
              <CircleUser className={`w-6 h-6 ${currentScreen === "profile" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Profile</span>
            </button>

            {/* 1.5 Leaderboard */}
            <button
              onClick={() => {
                attemptExitQuiz(() => {
                  setDrawerOpen(false);
                  setCurrentScreen("rankings");
                });
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "rankings"
                  ? "bg-blue-50 text-[#129AE8] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-leaderboard"
            >
              <Trophy className={`w-6 h-6 ${currentScreen === "rankings" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Leaderboard</span>
            </button>

            {/* 2. Package */}
            <button
              onClick={() => {
                attemptExitQuiz(() => {
                  setDrawerOpen(false);
                  setCurrentScreen("packages");
                });
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "packages"
                  ? "bg-blue-50 text-[#129AE8] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-package"
            >
              <Tag className={`w-6 h-6 ${currentScreen === "packages" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Package</span>
            </button>

            {/* 5. Settings */}
            <button
              onClick={() => {
                setActiveDrawerModal("settings");
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all text-slate-800 hover:bg-slate-100 font-extrabold text-base sm:text-lg"
              id="drawer-item-settings"
            >
              <Settings className="w-6 h-6 text-slate-500" />
              <span>Settings</span>
            </button>

            {/* 7. Contact Us */}
            <button
              onClick={() => {
                attemptExitQuiz(() => {
                  setDrawerOpen(false);
                  setCurrentScreen("contact");
                });
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "contact"
                  ? "bg-blue-50 text-[#129AE8] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg cursor-pointer`}
              id="drawer-item-contact"
            >
              <HelpCircle className={`w-6 h-6 ${currentScreen === "contact" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Contact Us</span>
            </button>

            {/* Install App Button - Visible exclusively on Mobile & Tablet Browsers (Hidden on Desktop & inside Android App) */}
            {showInstallAppButton && (
              <a
                href="https://play.google.com/store/apps/details?id=com.bd.jobmaster.app"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDrawerOpen(false);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="w-full flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-md shadow-emerald-700/20 active:scale-[0.98] transition-all cursor-pointer group mt-2 border border-emerald-500/30"
                id="drawer-item-install-app"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0 shadow-2xs">
                    <Download className="w-5 h-5 text-white stroke-[2.5]" />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-sm sm:text-base text-white">Install App</span>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-400 text-slate-900 leading-none">
                        App
                      </span>
                    </div>
                    <p className="text-[10px] font-bold text-emerald-100 truncate mt-0.5">
                      Google Play Store থেকে ইনস্টল করুন
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            )}

            {/* 8. Logout/LogIn */}
            <button
              onClick={() => {
                setDrawerOpen(false);
                if (isLoggedIn) {
                  promptSignOut();
                } else {
                  openAuthScreen("signin");
                  if (soundEnabled) quizAudio.playClick();
                }
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all font-black text-base sm:text-lg mt-2 border-t border-slate-200/80 pt-4 cursor-pointer ${
                isLoggedIn ? "text-red-600 hover:bg-red-50" : "text-[#129AE8] hover:bg-blue-50"
              }`}
              id="drawer-item-auth"
            >
              {isLoggedIn ? (
                <>
                  <LogOut className="w-6 h-6 text-red-500" />
                  <span>Logout</span>
                </>
              ) : (
                <>
                  <LogIn className="w-6 h-6 text-[#129AE8]" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </div>

          {/* Drawer Footer copyright & Privacy / Terms */}
          <div className="p-4 pt-3 pb-24 md:pb-4 border-t border-slate-100 bg-slate-50 shrink-0 text-center space-y-2">
            <div className="flex flex-nowrap items-center justify-center gap-1.5">
              <a
                href="https://jobmaster.com.bd/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDrawerOpen(false);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 hover:text-[#129AE8] transition-colors py-1.5 px-2.5 rounded-xl hover:bg-blue-50 border border-slate-200/90 bg-white shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                id="drawer-footer-privacy-link"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                <span>Privacy Policy</span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
              </a>

              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDrawerOpen(false);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 hover:text-[#129AE8] transition-colors py-1.5 px-2.5 rounded-xl hover:bg-blue-50 border border-slate-200/90 bg-white shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                id="drawer-footer-terms-link"
              >
                <FileText className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                <span>T&amp;C</span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
              </a>
            </div>

            {/* Latency & DB Connected Status */}
            <div className="flex items-center justify-center gap-2 text-[8px] font-bold text-slate-500 py-0.5">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Latency: Normal</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>DB: Connected {isUsingFallback && "(Fallback)"}</span>
              </span>
            </div>

            <div>
              <span className="text-[8px] text-slate-400 block font-medium">All Rights Reserved © 2026 • jobmaster.com.bd</span>
            </div>
          </div>
        </div>

        {/* Modal views for Drawer Menus */}
        {activeDrawerModal !== "none" && (
          <div 
            className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
            id="drawer-modal-overlay"
          >
            <div 
              className="w-full max-w-[320px] bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[80%] animate-scale-up"
              id="drawer-modal-container"
            >
              {/* Modal Header */}
              <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-[#1E293B] uppercase tracking-wider">
                  {activeDrawerModal === "package" && "Premium Packages"}
                  {activeDrawerModal === "bookstore" && "Job Master Book Store"}
                  {activeDrawerModal === "language" && "Select Language"}
                  {activeDrawerModal === "settings" && "Application Settings"}
                  {activeDrawerModal === "ourapps" && "More Apps by Us"}
                </span>
                <button 
                  onClick={() => {
                    setActiveDrawerModal("none");
                    if (soundEnabled) quizAudio.playClick();
                  }}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 transition-all active:scale-95"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 overflow-y-auto space-y-3.5">
                
                {/* 1. PACKAGE MODAL */}
                {activeDrawerModal === "package" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Upgrade to unlock advanced model questions, custom schedules, and professional analytical tools.
                    </p>
                    
                    {/* Package 1 */}
                    <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-2.5 flex items-center justify-between">
                      <div>
                        <h4 className="text-[11px] font-black text-slate-800">Basic Starter</h4>
                        <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Free Access • Standard MCQs</p>
                      </div>
                      <span className="text-[9px] font-black text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full uppercase">Active</span>
                    </div>

                    {/* Package 2 */}
                    <div className="border-2 border-blue-600 bg-blue-50/10 rounded-xl p-2.5 flex items-center justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 bg-blue-600 text-white text-[7px] font-extrabold px-1.5 py-0.5 rounded-bl-lg uppercase tracking-wider">Pop</div>
                      <div>
                        <h4 className="text-[11px] font-black text-slate-800">BCS Premium Pro</h4>
                        <p className="text-[9px] text-blue-700 font-bold mt-0.5">৳৫০০ / Year • Full Exam Sync</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          alert("Thank you for choosing BCS Premium Pro! Subscriptions are simulated in the preview environment.");
                          setActiveDrawerModal("none");
                        }}
                        className="text-[9px] font-black text-white bg-blue-600 hover:bg-blue-700 px-2.5 py-1 rounded-lg shadow-sm transition-all active:scale-95"
                      >
                        Buy
                      </button>
                    </div>

                    {/* Package 3 */}
                    <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-2.5 flex items-center justify-between">
                      <div>
                        <h4 className="text-[11px] font-black text-slate-800">Primary Teacher Special</h4>
                        <p className="text-[9px] text-slate-500 font-bold mt-0.5">৳৩০০ / Year • Papers Boost</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          alert("Thank you for choosing Primary Teacher Special! Subscriptions are simulated in the preview.");
                          setActiveDrawerModal("none");
                        }}
                        className="text-[9px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-all active:scale-95"
                      >
                        Upgrade
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. BOOK STORE MODAL */}
                {activeDrawerModal === "bookstore" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Buy official physical and digital guide books curated by experts. Free home delivery across Bangladesh!
                    </p>

                    {/* Book 1 */}
                    <div className="flex gap-2.5 items-center border border-slate-100 rounded-xl p-2 bg-slate-50/20">
                      <div className="w-10 h-13 bg-gradient-to-br from-blue-400 to-red-500 rounded-lg flex items-center justify-center text-white shrink-0 shadow">
                        <BookOpen className="w-4 h-4 text-white/90" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-slate-800 truncate">BCS MCQ Booster 2026</h4>
                        <p className="text-[8px] text-slate-400 font-bold mt-0.5">Author: Job Master Panel</p>
                        <p className="text-[11px] font-black text-blue-600 mt-0.5">৳২৫০</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Book order placed successfully!")}
                        className="text-[8px] font-black text-white bg-blue-600 px-2 py-1 rounded-md active:scale-95"
                      >
                        Order
                      </button>
                    </div>

                    {/* Book 2 */}
                    <div className="flex gap-2.5 items-center border border-slate-100 rounded-xl p-2 bg-slate-50/20">
                      <div className="w-10 h-13 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center text-white shrink-0 shadow">
                        <BookOpen className="w-4 h-4 text-white/90" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-slate-800 truncate">Primary Teacher Guide</h4>
                        <p className="text-[8px] text-slate-400 font-bold mt-0.5">With last 10-year papers</p>
                        <p className="text-[11px] font-black text-blue-600 mt-0.5">৳১৮০</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Book order placed successfully!")}
                        className="text-[8px] font-black text-white bg-blue-600 px-2 py-1 rounded-md active:scale-95"
                      >
                        Order
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. LANGUAGE MODAL */}
                {activeDrawerModal === "language" && (
                  <div className="space-y-2">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Choose your default system language for standard displays and navigation headers.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLanguage("BN");
                        setActiveDrawerModal("none");
                        if (soundEnabled) quizAudio.playSuccess();
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between font-bold text-xs ${
                        selectedLanguage === "BN" 
                          ? "border-[#129AE8] bg-blue-50/10 text-[#129AE8]" 
                          : "border-slate-100 bg-slate-50/50 text-slate-700"
                      }`}
                    >
                      <span>বাংলা (Bangla)</span>
                      {selectedLanguage === "BN" && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLanguage("EN");
                        setActiveDrawerModal("none");
                        if (soundEnabled) quizAudio.playSuccess();
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between font-bold text-xs ${
                        selectedLanguage === "EN" 
                          ? "border-[#129AE8] bg-blue-50/10 text-[#129AE8]" 
                          : "border-slate-100 bg-slate-50/50 text-slate-700"
                      }`}
                    >
                      <span>English (ইংরেজি)</span>
                      {selectedLanguage === "EN" && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}

                {/* 4. SETTINGS MODAL */}
                {activeDrawerModal === "settings" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Manage sounds, mock limits, and general application preferences easily.
                    </p>

                    {/* Sound Effects Toggle */}
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2">
                        {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-blue-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
                        <span className="text-[11px] font-bold text-slate-700">Sound Effects</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          setSoundEnabled(!soundEnabled);
                          if (typeof window !== "undefined") {
                            localStorage.setItem("job_master_sound", String(!soundEnabled));
                          }
                        }}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors ${soundEnabled ? "bg-[#129AE8]" : "bg-slate-300"}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${soundEnabled ? "translate-x-4" : "translate-x-0"}`} />
                      </button>
                    </div>

                    {/* Daily Reminders Toggle */}
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2">
                        <Bell className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-[11px] font-bold text-slate-700">Daily Notifications</span>
                      </div>
                      <span className="text-[9px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded font-black">ON</span>
                    </div>

                    {/* Clear storage cache */}
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Are you sure you want to clear your study data cache? This resets your study routine & test logs.")) {
                          localStorage.clear();
                          window.location.reload();
                        }
                      }}
                      className="w-full text-center bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-[10px] py-2 rounded-xl transition-colors mt-2"
                    >
                      Reset Local Storage Cache
                    </button>
                  </div>
                )}

                {/* 5. OUR APPS MODAL */}
                {activeDrawerModal === "ourapps" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Check out other popular educational platforms developed by our team:
                    </p>

                    <div className="p-2 border border-slate-100 rounded-xl bg-slate-50/50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center text-white font-black text-xs">G</div>
                        <div>
                          <h4 className="text-[10px] font-black text-slate-800">GK Master Pro</h4>
                          <p className="text-[8px] text-slate-400 font-bold">General Knowledge Daily</p>
                        </div>
                      </div>
                      <span className="text-[8px] font-black text-[#129AE8] bg-blue-50 px-1.5 py-0.5 rounded-full">Installed</span>
                    </div>

                    <div className="p-2 border border-slate-100 rounded-xl bg-slate-50/50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-black text-xs">V</div>
                        <div>
                          <h4 className="text-[10px] font-black text-slate-800">Vocabulary builder</h4>
                          <p className="text-[8px] text-slate-400 font-bold">Bangla to English Cards</p>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Redirecting to app store placeholder")}
                        className="text-[8px] font-black text-white bg-blue-600 px-2 py-1 rounded-md active:scale-95"
                      >
                        Install
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}
</>
  );
}
