"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { RotateCcw, Timer, Award, AlertCircle, Loader2, ChevronDown, HelpCircle, BookOpen, Sparkles, Zap } from "lucide-react";
import { toBanglaDigits } from "@/src/lib/exams";
import { quizAudio } from "@/src/lib/audio";

export default function HomeSmartCustomExamScreen() {
  const {
    activeCustomSheet,
    handleStartCustomLiveExam,
    isCustomExamSlowLoading,
    isCustomSheetVisible,
    isStartingCustomExam,
    openCustomSheet,
    resetCustomExamSelection,
    selectedCustomCount,
    selectedCustomSubject,
    soundEnabled,
  } = useHomeContext();

  return (
            <div className="px-1.5 sm:px-2.5 py-4 sm:py-5 space-y-5 animate-fade-in pb-16 text-left">
              {/* Top Heading (Centered) */}
              <div className="space-y-4">
                <h3 className="text-center text-base sm:text-lg font-black text-slate-900 tracking-tight px-1">
                  বিষয় ও প্রশ্ন সিলেক্ট করুন
                </h3>

                {/* Full-Width Stacked Unique Selector Boxes (Orange border from start) */}
                <div className="flex flex-col gap-3 w-full">
                  {/* Subject Box Header Row with Compact Reset Button on Right */}
                  <div className="space-y-1.5">
                    <div className="flex justify-end px-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (soundEnabled) quizAudio.playClick();
                          resetCustomExamSelection();
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-all active:scale-95 cursor-pointer border ${
                          selectedCustomSubject || selectedCustomCount
                            ? "bg-blue-50 hover:bg-blue-100 text-[#129AE8] border-blue-200/80"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200/80"
                        }`}
                      >
                        <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                        <span>রিসেট করুন</span>
                      </button>
                    </div>

                    {/* Box 1: Subject Selector */}
                    <button
                      type="button"
                      onClick={() => openCustomSheet("subject")}
                      className={`w-full px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-2xl border-[1.5px] border-[#129AE8] flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer text-left ${
                        selectedCustomSubject
                          ? "bg-blue-50/85 ring-2 ring-[#129AE8]/15 shadow-[0_6px_18px_-6px_rgba(18, 154, 232,0.28)]"
                          : "bg-white hover:bg-blue-50/40 shadow-[0_6px_16px_-6px_rgba(18, 154, 232,0.18)]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            selectedCustomSubject
                              ? "bg-[#129AE8] text-white shadow-sm shadow-blue-600/25"
                              : "bg-blue-50 text-[#129AE8] border border-blue-200/70"
                          }`}
                        >
                          <BookOpen className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className={`block text-sm sm:text-base font-black leading-snug truncate transition-colors ${
                              selectedCustomSubject ? "text-[#129AE8]" : "text-slate-950"
                            }`}
                          >
                            {selectedCustomSubject ? selectedCustomSubject.bnName : "সাবজেক্ট সিলেক্ট করুন"}
                          </span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-xl bg-[#129AE8] text-white shadow-sm shadow-blue-600/20 flex items-center justify-center shrink-0">
                        <ChevronDown
                          className={`w-4 h-4 stroke-[2.8] transition-transform ${
                            activeCustomSheet === "subject" && isCustomSheetVisible ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </button>
                  </div>

                  {/* Box 2: Question Count Selector (Locked until a subject is selected) */}
                  <button
                    type="button"
                    disabled={!selectedCustomSubject}
                    onClick={() => openCustomSheet("count")}
                    className={`w-full px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-2xl border-[1.5px] border-[#129AE8] flex items-center justify-between gap-3 transition-all text-left ${
                      !selectedCustomSubject
                        ? "bg-white/75 opacity-55 cursor-not-allowed shadow-none"
                        : selectedCustomCount
                        ? "bg-blue-50/85 ring-2 ring-[#129AE8]/15 shadow-[0_6px_18px_-6px_rgba(18, 154, 232,0.28)] active:scale-[0.99] cursor-pointer"
                        : "bg-white hover:bg-blue-50/40 shadow-[0_6px_16px_-6px_rgba(18, 154, 232,0.18)] active:scale-[0.99] cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          selectedCustomCount
                            ? "bg-[#129AE8] text-white shadow-sm shadow-blue-600/25"
                            : "bg-blue-50 text-[#129AE8] border border-blue-200/70"
                        }`}
                      >
                        <HelpCircle className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block text-sm sm:text-base font-black leading-snug truncate transition-colors ${
                            selectedCustomCount ? "text-[#129AE8]" : "text-slate-950"
                          }`}
                        >
                          {selectedCustomCount ? `${toBanglaDigits(selectedCustomCount)} টি প্রশ্ন` : "প্রশ্ন সিলেক্ট করুন"}
                        </span>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-xl bg-[#129AE8] text-white shadow-sm shadow-blue-600/20 flex items-center justify-center shrink-0">
                      <ChevronDown
                        className={`w-4 h-4 stroke-[2.8] transition-transform ${
                          activeCustomSheet === "count" && isCustomSheetVisible ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>
                </div>
              </div>

              {/* Clean Center Preview / Selection Summary (Shows subject immediately on select) */}
              {!selectedCustomSubject ? (
                <div className="py-10 sm:py-12 px-4 text-center space-y-4">
                  <div className="w-24 h-24 rounded-[2rem] bg-blue-50 border border-blue-100/90 flex items-center justify-center mx-auto shadow-inner">
                    <div className="w-14 h-14 rounded-2xl bg-[#129AE8] text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
                      <Sparkles className="w-7 h-7 stroke-[2.2]" />
                    </div>
                  </div>
                  <div className="space-y-1.5 max-w-xs mx-auto">
                    <p className="text-sm sm:text-base font-extrabold text-slate-800 leading-snug">
                      উপরের বক্স থেকে সাবজেক্ট ও প্রশ্ন সংখ্যা সিলেক্ট করুন
                    </p>
                    <p className="text-xs font-semibold text-slate-400 leading-relaxed">
                      পছন্দের বিষয় থেকে রেন্ডম প্রশ্নে সাথে সাথেই লাইভ পরীক্ষা দিতে পারবেন।
                    </p>
                  </div>
                </div>
              ) : (() => {
                const effectiveCount = selectedCustomCount
                  ? Math.min(selectedCustomCount, selectedCustomSubject.count)
                  : null;
                const durationMins = effectiveCount ? Math.ceil((effectiveCount * 36) / 60) : null;
                return (
                  <div className="bg-white border border-blue-200/80 rounded-[1.75rem] p-4 sm:p-5 shadow-2xs space-y-3.5 animate-fade-in">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-[10.5px] font-extrabold text-[#129AE8] uppercase tracking-wider block">
                          নির্বাচিত সাবজেক্ট
                        </span>
                        <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug truncate">
                          {selectedCustomSubject.bnName}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCustomSheet("subject")}
                        className="text-[11px] font-extrabold text-[#129AE8] bg-blue-50 hover:bg-blue-100 border border-blue-200/70 px-2.5 py-1 rounded-full shrink-0 cursor-pointer transition-all"
                      >
                        পরিবর্তন
                      </button>
                    </div>

                    {selectedCustomCount && effectiveCount !== null && durationMins !== null ? (
                      <>
                        <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-extrabold text-slate-700">
                          <div className="flex items-center gap-2">
                            <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                            <span>প্রশ্ন: {toBanglaDigits(effectiveCount)} টি</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>মোট মার্ক: {toBanglaDigits(effectiveCount)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            <span>কাট মার্ক: -০.৫০</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Timer className="w-4 h-4 text-purple-500 shrink-0" />
                            <span>সময়: {toBanglaDigits(durationMins)} মিনিট</span>
                          </div>
                        </div>

                        {selectedCustomSubject.count < selectedCustomCount && (
                          <p className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/70 rounded-xl px-3 py-2 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              এই বিষয়ে সর্বোচ্চ {toBanglaDigits(selectedCustomSubject.count)}টি প্রশ্ন রয়েছে — সবগুলো রেন্ডমভাবে আসবে।
                            </span>
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-2xl text-xs font-bold text-slate-600 flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#129AE8] shrink-0" />
                        <span>এবার উপরের বক্স থেকে প্রশ্ন সংখ্যা সিলেক্ট করুন।</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Shown ONLY if server takes >=450ms (zero artificial delay) */}
              {isCustomExamSlowLoading && (
                <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-[#129AE8] bg-blue-50/90 border border-blue-200/80 rounded-2xl px-3.5 py-2.5 animate-fade-in">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>প্রশ্ন লোড হচ্ছে, একটু অপেক্ষা করুন...</span>
                </div>
              )}

              {/* Primary Direct Exam Start Button */}
              <div className="pt-1">
                <button
                  type="button"
                  disabled={!selectedCustomSubject || !selectedCustomCount || isStartingCustomExam}
                  onClick={() => {
                    if (!selectedCustomSubject || !selectedCustomCount || isStartingCustomExam) return;
                    if (soundEnabled) quizAudio.playClick();
                    handleStartCustomLiveExam();
                  }}
                  className={`w-full py-3.5 sm:py-4 rounded-2xl font-black text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
                    selectedCustomSubject && selectedCustomCount
                      ? "bg-gradient-to-r from-[#129AE8] to-[#0E82C6] hover:from-[#0E82C6] hover:to-[#0B6AA3] text-white shadow-lg shadow-blue-600/25 active:scale-[0.99] cursor-pointer disabled:opacity-80"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {isCustomExamSlowLoading ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin" />
                      <span>প্রশ্ন লোড হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current" />
                      <span>পরীক্ষা দিন</span>
                    </>
                  )}
                </button>
              </div>
            </div>
  );
}
