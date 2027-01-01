"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, GraduationCap, Home, Loader2 } from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { quizAudio } from "@/src/lib/audio";

const CvMakerView = dynamic(() => import("@/src/components/CvMakerView"), {
  loading: () => (
    <div className="bg-white border border-purple-100 rounded-[2rem] p-8 sm:p-12 flex flex-col items-center justify-center gap-3 shadow-2xs my-6">
      <Loader2 className="w-7 h-7 animate-spin text-purple-600" />
      <p className="text-xs font-black text-slate-500">সিভি মেকার লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});

export default function CvMakerPageClient() {
  const router = useRouter();
  const { user } = useAuth();
  const [fallbackName, setFallbackName] = useState("");
  const [fallbackEmail, setFallbackEmail] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedSound = localStorage.getItem("job_master_sound_enabled");
      if (savedSound === "false") {
        setSoundEnabled(false);
      }
      const savedUserRaw = localStorage.getItem("job_master_current_user");
      if (savedUserRaw) {
        const parsed = JSON.parse(savedUserRaw);
        if (parsed?.full_name && parsed.full_name !== "Guest User") {
          setFallbackName(String(parsed.full_name));
        }
        if (parsed?.email && parsed.email !== "guest@jobmaster.com") {
          setFallbackEmail(String(parsed.email));
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const initialName =
    user?.full_name && user.full_name !== "Guest User"
      ? user.full_name
      : fallbackName;

  const initialEmail =
    user?.email && user.email !== "guest@jobmaster.com"
      ? user.email
      : fallbackEmail;

  const handleBack = () => {
    if (soundEnabled) {
      try {
        quizAudio.playClick();
      } catch {}
    }
    if (
      typeof window !== "undefined" &&
      window.history.length > 1 &&
      document.referrer &&
      document.referrer.startsWith(window.location.origin)
    ) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-800 flex flex-col">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-6 py-2.5 shadow-2xs">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              aria-label="ফিরে যান"
              className="p-2 rounded-xl text-slate-600 hover:text-[#129AE8] hover:bg-blue-50 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.3px]" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-black text-base sm:text-lg text-[#1E293B] tracking-tight leading-none truncate">
                CV <span className="text-[#129AE8]">Maker</span>
              </h1>
              <span className="hidden sm:inline-block text-[10px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                প্রফেশনাল সিভি তৈরি
              </span>
            </div>
          </div>

          <Link
            href="/"
            prefetch={false}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200/80 hover:border-blue-200 text-slate-700 hover:text-[#129AE8] transition-all active:scale-95 shrink-0"
          >
            <div className="bg-[#129AE8] p-1 rounded-lg">
              <GraduationCap className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-xs font-extrabold hidden sm:inline">Job Master</span>
            <Home className="w-3.5 h-3.5 sm:hidden" />
          </Link>
        </div>
      </header>

      {/* Main CV Maker Body */}
      <main className="w-full max-w-5xl mx-auto px-1.5 sm:px-3 pt-2 sm:pt-3 pb-10 flex-1 text-left">
        <CvMakerView
          initialName={initialName}
          initialEmail={initialEmail}
          soundEnabled={soundEnabled}
          quizAudio={quizAudio}
        />
      </main>
    </div>
  );
}
