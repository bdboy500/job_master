"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { SkipForward, RotateCcw, Check, X, Award, Trophy, AlertTriangle, RefreshCw, ChevronRight, Volume2, VolumeX } from "lucide-react";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import { QuizGiftBanner } from "@/src/components/QuizGiftBanner";
import { triggerAndroidRewardedAd } from "@/src/lib/android_bridge";

export default function HomeQuizScreen() {
  const {
    currentQuestion,
    currentQuestionIndex,
    handleNext,
    handleOpenQuizGiftRules,
    handleResetQuizToHome,
    handleRestart,
    handleSelectOption,
    handleSkipQuestion,
    isCompleted,
    isSubmitted,
    isTimedOut,
    loading,
    questions,
    quizStarted,
    score,
    selectedOptionIndex,
    setCurrentScreen,
    setSoundEnabled,
    soundEnabled,
    startQuizFlow,
    submittedCount,
    timeLeft,
    waitingForQuizAd,
  } = useHomeContext();

  return (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in text-left">
              
              {/* TOP HUD (ss2 Style): Left Correct Count & Green Pill | Center Circular Countdown | Right Wrong Count & Red Pill */}
              {/* Strictly hidden on result screen, exit screen, timed out screen, ad-wait, or loading state */}
              {quizStarted && !waitingForQuizAd && !isCompleted && !isTimedOut && !loading && currentQuestion && (() => {
                const wrongCount = Math.max(0, submittedCount - score);
                return (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-3 sm:p-4 shadow-xs flex items-center justify-between px-4 sm:px-6">
                    {/* Left: Correct Indicator (Number first, then Green Pill) */}
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-base sm:text-lg text-emerald-600 leading-none">
                        {score < 10 ? `0${score}` : score}
                      </span>
                      <span className="w-6 sm:w-8 h-2 sm:h-2.5 rounded-full bg-emerald-500 shadow-xs inline-block" />
                    </div>

                    {/* Center: Circular Animated Countdown Timer */}
                    <div className="relative w-18 h-18 sm:w-20 sm:h-20 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                        {/* Background track ring */}
                        <circle
                          cx="40"
                          cy="40"
                          r="31"
                          className="stroke-slate-100"
                          strokeWidth="7"
                          fill="transparent"
                        />
                        {/* Animated circular progress stroke */}
                        <circle
                          cx="40"
                          cy="40"
                          r="31"
                          stroke={timeLeft <= 10 ? "#EF4444" : "#129AE8"}
                          strokeWidth="7"
                          strokeDasharray={194.78}
                          strokeDashoffset={194.78 * (1 - timeLeft / 30)}
                          strokeLinecap="round"
                          fill="transparent"
                          className="transition-all duration-1000 ease-linear"
                        />
                      </svg>

                      {/* Inside timer number */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`font-mono font-black text-xl sm:text-2xl leading-none ${
                          timeLeft <= 10 ? "text-red-600 animate-pulse scale-105" : "text-black"
                        }`}>
                          {timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                        </span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5">SEC</span>
                      </div>
                    </div>

                    {/* Right: Wrong Indicator (Red Pill + Number) */}
                    <div className="flex items-center gap-2">
                      <span className="w-6 sm:w-8 h-2 sm:h-2.5 rounded-full bg-rose-500 shadow-xs inline-block" />
                      <span className="font-mono font-black text-base sm:text-lg text-rose-600 leading-none">
                        {wrongCount < 10 ? `0${wrongCount}` : wrongCount}
                      </span>
                    </div>
                  </div>
                );
              })()}



              {/* Loader: Full Quiz Question Skeleton with Left-to-Right Shimmer Sweep */}
              {(loading || waitingForQuizAd) && (
                <div className="space-y-3.5 animate-fade-in">
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
                    {/* Top Row: Question Count Skeleton + Live Quiz Skeleton */}
                    <div className="flex items-center justify-between">
                      <div className="h-7 w-28 rounded-xl bg-blue-100/70 animate-shimmer" />
                      <div className="h-7 w-24 rounded-full bg-rose-100/80 border border-rose-200/60 animate-shimmer" />
                    </div>

                    {/* Question Title Skeleton (2 lines) */}
                    <div className="space-y-2 pt-1">
                      <div className="h-5 w-11/12 bg-slate-200/80 rounded-lg animate-shimmer" />
                      <div className="h-5 w-3/4 bg-slate-200/80 rounded-lg animate-shimmer" />
                    </div>

                    {/* Options List Skeleton (4 Options) */}
                    <div className="space-y-2.5 sm:space-y-3 pt-1">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className="w-full p-3.5 sm:p-4 rounded-2xl border-2 border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-7 h-7 rounded-xl bg-blue-200/70 shrink-0 animate-shimmer" />
                            <div
                              className={`h-4 rounded-md bg-slate-200 animate-shimmer ${
                                idx === 1 ? "w-3/5" : idx === 2 ? "w-4/5" : idx === 3 ? "w-1/2" : "w-2/3"
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action Button Skeleton */}
                    <div className="pt-2">
                      <div className="w-full h-13 rounded-2xl bg-gradient-to-r from-blue-200 via-amber-100 to-blue-200 animate-shimmer" />
                    </div>

                    {/* Bottom Question Count Indicator Skeleton */}
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-center">
                      <div className="h-4 w-48 rounded-md bg-slate-100 animate-shimmer" />
                    </div>
                  </div>

                  {/* Informative loading banner underneath skeleton */}
                  <div className="bg-white/95 border border-blue-200/80 rounded-2xl py-3 px-4 shadow-xs flex flex-col items-center justify-center text-center gap-1.5 animate-pulse">
                    <div className="flex items-center gap-2 text-[#129AE8] font-black text-xs sm:text-sm">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#129AE8]" />
                      <span>{waitingForQuizAd ? "বিজ্ঞাপন প্রদর্শিত হচ্ছে..." : "কুইজ লোড হচ্ছে..."}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-bold">
                      {waitingForQuizAd
                        ? "বিজ্ঞাপন শেষ হওয়ার পরপরই কুইজ ও সময় গণনা শুরু হবে"
                        : "সার্ভার থেকে দ্রুত প্রশ্ন প্রস্তুত করা হচ্ছে, অনুগ্রহ করে একটু অপেক্ষা করুন"}
                    </p>
                  </div>
                </div>
              )}

              {/* Timed out screen */}
              {!loading && !waitingForQuizAd && quizStarted && isTimedOut && (
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center gap-4 shadow-md animate-fade-in">
                  <div className="w-14 h-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center border border-red-100 animate-bounce">
                    <AlertTriangle className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-lg sm:text-xl text-slate-900">সময় শেষ! (Time's Up)</h3>
                    <p className="text-slate-500 text-xs leading-relaxed max-w-[280px] mx-auto">
                      প্রতিটি প্রশ্নের উত্তর ৩০ সেকেন্ডের মধ্যে দিতে হবে। আবার খেলুন অথবা Rankings দেখুন!
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 w-full pt-1">
                    <button
                      onClick={handleRestart}
                      className="py-3.5 px-4 bg-[#129AE8] hover:bg-[#0B6AA3] text-white font-extrabold text-xs rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      আবার খেলুন
                    </button>
                    <button
                      onClick={() => {
                        triggerAndroidRewardedAd("quiz_rankings_reward");
                        setCurrentScreen("rankings");
                      }}
                      className="py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span>Rankings দেখুন</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Completed Screen */}
              {!loading && !waitingForQuizAd && isCompleted && (
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center gap-5 shadow-md">
                  <div className="w-16 h-16 bg-blue-50 text-[#129AE8] rounded-3xl flex items-center justify-center border border-blue-200 shadow-2xs">
                    <Award className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-black text-xl sm:text-2xl text-slate-900">অভিনন্দন! কুইজ সম্পন্ন</h3>
                    <p className="text-slate-500 text-xs leading-relaxed max-w-[280px] mx-auto">
                      {score === questions.length 
                        ? "চমৎকার! আপনি সবকটি প্রশ্নের শতভাগ সঠিক উত্তর দিয়েছেন। 🏆" 
                        : score >= questions.length / 2 
                        ? "দুর্দান্ত চেষ্টা! আপনার প্রস্তুতি আরও জোরদার করতে নিয়মিত কুইজ খেলুন। 🎉" 
                        : "ভালো চেষ্টা! নিয়মিত কুইজ প্র্যাকটিস করে স্কোর বৃদ্ধি করুন।"}
                    </p>
                  </div>

                  {/* Score breakdown stats */}
                  <div className="grid grid-cols-3 gap-2 w-full">
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট প্রশ্ন</span>
                      <span className="text-base font-black text-slate-800">{questions.length}</span>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-extrabold text-emerald-600 uppercase block">সঠিক উত্তর</span>
                      <span className="text-base font-black text-emerald-700">{score}</span>
                    </div>
                    <div className="bg-rose-50 border border-rose-100 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-extrabold text-rose-600 uppercase block">ভুল উত্তর</span>
                      <span className="text-base font-black text-rose-700">{Math.max(0, submittedCount - score)}</span>
                    </div>
                  </div>

                  <div className="w-full bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3.5 flex justify-between items-center text-xs font-extrabold text-slate-700">
                    <span>সঠিক উত্তর হার (Accuracy)</span>
                    <span className="text-[#129AE8] font-mono font-black text-lg">
                      {submittedCount > 0 ? Math.round((score / submittedCount) * 100) : 0}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full">
                    <button
                      onClick={handleRestart}
                      className="py-3.5 bg-[#129AE8] hover:bg-[#0B6AA3] text-white font-extrabold rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer text-xs"
                    >
                      <RotateCcw className="w-4 h-4" /> আবার খেলুন
                    </button>
                    <button
                      onClick={() => {
                        triggerAndroidRewardedAd("quiz_rankings_reward");
                        setCurrentScreen("rankings");
                      }}
                      className="py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer text-xs"
                    >
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span>Rankings দেখুন</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Active Quiz Card */}
              {quizStarted && !waitingForQuizAd && !isTimedOut && !isCompleted && !loading && currentQuestion && (
                <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
                  
                  {/* Top Question Header: Question index badge & Animated Red Live Quiz Badge */}
                  <div className="flex items-center justify-between">
                    <span className="bg-blue-50 text-[#129AE8] border border-blue-200/90 font-black text-xs px-3 py-1 rounded-xl">
                      প্রশ্ন {currentQuestionIndex + 1} / {questions.length}
                    </span>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200/80 shadow-2xs">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                      </span>
                      <span className="text-[11px] font-black text-rose-600 uppercase tracking-wider">
                        Live Quiz
                      </span>
                    </div>
                  </div>

                  {/* Question Text & Diagram */}
                  <div className="text-left pt-0.5 space-y-2">
                    <h4 className="font-black text-base sm:text-lg text-black leading-snug text-left">
                      <MathRenderer content={(currentQuestion as any).questionText || currentQuestion.question || (currentQuestion as any).title || "Untitled Question"} />
                    </h4>
                    <QuestionMedia media={(currentQuestion as any).questionImage || (currentQuestion as any).question_image} variant="question" />
                  </div>

                  {/* Options List */}
                  <div className="space-y-2.5 sm:space-y-3 pt-1">
                    {currentQuestion.options.map((option, index) => {
                      const isSelected = selectedOptionIndex === index;
                      const isCorrectOption = index === currentQuestion.correctIndex;
                      const prefixLetters = ["A", "B", "C", "D"];
                      
                      let containerStyle = "border-2 border-slate-200/90 bg-white text-black hover:border-[#129AE8]/70 hover:bg-blue-50/20";
                      let prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                      let rightIndicator = null;

                      if (isSubmitted) {
                        if (isSelected && isCorrectOption) {
                          // Correctly selected option (Theme orange border, orange bg tint, orange checkmark)
                          containerStyle = "bg-blue-50/90 border-2 border-[#129AE8] text-black font-black shadow-xs";
                          prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-[#129AE8] text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Check className="w-3.5 h-3.5 stroke-[3.5px]" />
                            </div>
                          );
                        } else if (isSelected && !isCorrectOption) {
                          // Wrong option selected (Red border, red bg tint, X mark)
                          containerStyle = "bg-rose-50/90 border-2 border-rose-500 text-black font-black shadow-xs";
                          prefixStyle = "bg-rose-500 text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <X className="w-3.5 h-3.5 stroke-[3.5px]" />
                            </div>
                          );
                        } else if (isCorrectOption) {
                          // Show the correct answer in theme orange when user answered wrongly
                          containerStyle = "bg-blue-50/70 border-2 border-[#129AE8] text-black font-black";
                          prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-[#129AE8] text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Check className="w-3.5 h-3.5 stroke-[3.5px]" />
                            </div>
                          );
                        } else {
                          containerStyle = "bg-slate-50/80 border-2 border-slate-200/70 text-black";
                          prefixStyle = "bg-[#129AE8]/80 text-white";
                        }
                      } else if (isSelected) {
                        containerStyle = "border-2 border-[#129AE8] bg-blue-50/90 text-black font-black shadow-xs";
                        prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                      }

                      return (
                        <button
                          key={index}
                          onClick={() => handleSelectOption(index)}
                          disabled={isSubmitted}
                          className={`w-full text-left p-3.5 sm:p-4 rounded-2xl text-sm sm:text-base flex items-center justify-between gap-3 transition-all ${containerStyle} ${
                            !isSubmitted ? "cursor-pointer active:scale-[0.99]" : "cursor-default"
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0 mt-0.5 transition-colors ${prefixStyle}`}>
                              {prefixLetters[index] || String.fromCharCode(65 + index)}
                            </span>
                            <div className="leading-normal flex-1 font-bold text-black text-sm sm:text-base min-w-0">
                              {option && option.trim() !== "" && <MathRenderer content={option} />}
                              <QuestionMedia
                                media={(currentQuestion as any).optionImages?.[index] || (currentQuestion as any).option_images?.[index]}
                                variant="option"
                                alt={`অপশন ${prefixLetters[index] || String.fromCharCode(65 + index)}`}
                              />
                            </div>
                          </div>
                          {rightIndicator}
                        </button>
                      );
                    })}
                  </div>

                  {/* Action row (Submit / Next button) */}
                  <div className="pt-2 space-y-2.5">
                    <button
                      onClick={handleNext}
                      disabled={!isSubmitted}
                      className={`w-full py-4 px-6 font-black rounded-2xl text-xs sm:text-sm tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                        isSubmitted
                          ? "bg-gradient-to-r from-[#129AE8] to-[#0B6AA3] hover:from-[#0E82C6] hover:to-[#085483] text-white shadow-md shadow-blue-600/25 active:scale-[0.98] cursor-pointer"
                          : "bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed opacity-75"
                      }`}
                    >
                      {currentQuestionIndex + 1 >= questions.length ? (
                        <>
                          <span>ফলাফল দেখুন</span>
                          <Award className="w-4 h-4 stroke-[2.5px]" />
                        </>
                      ) : (
                        <>
                          <span>{isSubmitted ? "পরবর্তী প্রশ্ন" : "একটি উত্তর নির্বাচন করুন"}</span>
                          <ChevronRight className="w-4 h-4 stroke-[3px]" />
                        </>
                      )}
                    </button>

                    {/* Skip Question Button */}
                    <button
                      type="button"
                      onClick={handleSkipQuestion}
                      disabled={isSubmitted || isTimedOut || loading || waitingForQuizAd}
                      className={`w-full py-3 px-6 rounded-2xl text-sm font-black tracking-widest uppercase border transition-all flex items-center justify-center gap-2 ${
                        isSubmitted || isTimedOut || loading || waitingForQuizAd
                          ? "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed opacity-75"
                          : "bg-blue-50 hover:bg-blue-100/90 border-blue-200 text-[#129AE8] shadow-xs active:scale-[0.98] cursor-pointer"
                      }`}
                      title="এই প্রশ্ন স্কিপ করুন"
                    >
                      <SkipForward className="w-4.5 h-4.5 stroke-[2.5]" />
                      <span>SKIP</span>
                    </button>
                  </div>

                  {/* Bottom Question Count / Progress Indicator */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-center text-center text-xs sm:text-sm font-bold text-slate-700">
                    <span>
                      {questions.length} টির মধ্যে <span className="text-[#129AE8] font-black">{submittedCount}</span> টি উত্তর দেওয়া হয়েছে
                    </span>
                  </div>

                </div>
              )}

              {/* Safety Fallback: Never leave the quiz screen blank */}
              {!loading && !waitingForQuizAd && !isTimedOut && !isCompleted && (!quizStarted || !currentQuestion) && (
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 text-center shadow-sm space-y-3.5 animate-fade-in">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/70 text-[#129AE8] flex items-center justify-center mx-auto">
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-800">কুইজ প্রস্তুত করা হচ্ছে...</p>
                    <p className="text-xs font-semibold text-slate-500">
                      প্রশ্ন লোড না হলে নিচের বাটনে ট্যাপ করুন
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startQuizFlow("Live Quiz Game", "লাইভ কুইজ", undefined, false)}
                      className="px-4 py-2 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs font-black shadow-sm transition-all active:scale-95 cursor-pointer"
                    >
                      কুইজ শুরু করুন
                    </button>
                    <button
                      type="button"
                      onClick={handleResetQuizToHome}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black transition-all active:scale-95 cursor-pointer"
                    >
                      হোমে ফিরুন
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Sound Control Row */}
              <div className="flex items-center justify-end px-1 pt-1">
                <button 
                  onClick={() => {
                    setSoundEnabled(!soundEnabled);
                    if (typeof window !== "undefined") {
                      localStorage.setItem("job_master_sound", String(!soundEnabled));
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200/80 rounded-full text-slate-600 shadow-xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
                  title={soundEnabled ? "Sound On" : "Sound Off"}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-[#129AE8]" />
                      <span className="text-xs font-bold text-slate-700">শব্দ চালু</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-red-500" />
                      <span className="text-xs font-bold text-red-500">শব্দ বন্ধ</span>
                    </>
                  )}
                </button>
              </div>

              {/* Quiz Gift Contest SVG Banner & Rules Link */}
              <div className="pt-2 space-y-2">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleOpenQuizGiftRules}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenQuizGiftRules();
                    }
                  }}
                  className="rounded-[22px] overflow-hidden shadow-md shadow-blue-600/15 border border-blue-200/60 cursor-pointer active:scale-[0.99] transition-transform"
                  aria-label="কুইজ খেলে জিতুন মোবাইল, ওয়াচ এবং এয়ারপড উপহার — নিয়মাবলী দেখুন"
                >
                  <QuizGiftBanner />
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleOpenQuizGiftRules}
                    className="text-[11.5px] sm:text-xs font-bold text-[#0B6AA3] hover:text-[#129AE8] underline underline-offset-4 decoration-blue-300 cursor-pointer transition-colors py-0.5 px-2 active:scale-95"
                  >
                    প্রতিযোগীতার নিয়ম জানতে ক্লিক করুন
                  </button>
                </div>
              </div>
            </div>
  );
}
