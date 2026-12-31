"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  X,
} from "lucide-react";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import type { ExamPaper } from "@/src/lib/exams";

export interface HomeAnswerSheetData {
  paper: ExamPaper;
  summary: any;
  userAnswers: Record<number, number>;
}

interface HomeAnswerSheetModalProps {
  viewingAnswerSheetData: HomeAnswerSheetData | null;
  onClose: () => void;
}

export default function HomeAnswerSheetModal({
  viewingAnswerSheetData,
  onClose,
}: HomeAnswerSheetModalProps) {
  const answerSheetScrollRef = useRef<HTMLDivElement>(null);
  const [, setShowAnswerSheetScrollTop] = useState<boolean>(false);
  const [expandedExplanations, setExpandedExplanations] = useState<Record<number, boolean>>({});

  if (!viewingAnswerSheetData) return null;

  return (
    <div
      ref={answerSheetScrollRef}
      onScroll={(e) => setShowAnswerSheetScrollTop(e.currentTarget.scrollTop > 200)}
      className="fixed inset-0 z-[130] bg-slate-900/80 backdrop-blur-md overflow-y-auto animate-fade-in p-4 sm:p-6 text-left"
    >
      <div className="max-w-3xl mx-auto bg-slate-50 border border-slate-200/80 rounded-[2.5rem] shadow-2xl overflow-hidden my-4 sm:my-8 space-y-6 pb-12 relative">
        {/* Top Header */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
              title="বন্ধ করুন"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
            </button>
            <div>
              <h2 className="font-black text-base text-slate-900 leading-snug">
                উত্তরপত্র ও রেজাল্ট কার্ড
              </h2>
              <p className="text-xs text-slate-500 font-bold">
                {viewingAnswerSheetData.paper.title}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <main className="px-5 sm:px-8 space-y-6">
          {/* RESULT CARD SUMMARY */}
          <div className="bg-white border border-slate-200/80 rounded-[2rem] p-6 shadow-2xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-blue-100 text-[#129AE8] rounded-2xl flex items-center justify-center font-black">
                  <Award className="w-6 h-6 stroke-[2.5px]" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#129AE8] bg-blue-50 px-2.5 py-1 rounded-full">
                    Result Card
                  </span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    আপনার পরীক্ষার ফলাফল
                  </h3>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-400 font-bold block">প্রাপ্ত নম্বর</span>
                <span className="text-2xl font-black text-[#129AE8]">
                  {viewingAnswerSheetData.summary.netMarks}{" "}
                  <span className="text-xs font-extrabold text-slate-400">
                    / {viewingAnswerSheetData.summary.totalQuestions}
                  </span>
                </span>
              </div>
            </div>

            {/* Detailed Metric Badges Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-bold">
              {/* Score */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-1">
                <span className="text-slate-400 text-[11px]">Score (স্কোর)</span>
                <p className="text-base font-black text-slate-900">
                  {viewingAnswerSheetData.summary.netMarks}
                </p>
              </div>

              {/* Percentage */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-1">
                <span className="text-slate-400 text-[11px]">Percentage</span>
                <p className="text-base font-black text-purple-600">
                  {viewingAnswerSheetData.summary.percentage}%
                </p>
              </div>

              {/* Time Taken */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-1">
                <span className="text-slate-400 text-[11px]">Time Taken</span>
                <p className="text-base font-black text-sky-600">
                  {viewingAnswerSheetData.summary.timeTakenFormatted}
                </p>
              </div>

              {/* Right Answers */}
              <div className="bg-emerald-50/90 border border-emerald-200/90 rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center justify-between text-emerald-800">
                  <span className="text-[11px]">সঠিক উত্তর</span>
                  <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                </div>
                <p className="text-lg font-black text-emerald-800">
                  {viewingAnswerSheetData.summary.correctCount} টি
                </p>
              </div>

              {/* Wrong Answers */}
              <div className="bg-rose-50/90 border border-rose-200/90 rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center justify-between text-rose-800">
                  <span className="text-[11px]">ভুল উত্তর</span>
                  <X className="w-4 h-4 text-rose-600 stroke-[3]" />
                </div>
                <p className="text-lg font-black text-rose-800">
                  {viewingAnswerSheetData.summary.wrongCount} টি
                </p>
              </div>

              {/* Skipped Answers */}
              <div className="bg-slate-100 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                <div className="flex items-center justify-between text-slate-700">
                  <span className="text-[11px]">এড়িয়ে গেছেন</span>
                  <ChevronRight className="w-4 h-4 text-slate-500 stroke-[3]" />
                </div>
                <p className="text-lg font-black text-slate-700">
                  {viewingAnswerSheetData.summary.skippedCount} টি
                </p>
              </div>
            </div>

            {/* Negative Marking Explanation Banner */}
            <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-xs text-amber-900 font-extrabold flex items-center justify-between">
              <span>⚠️ ভুল উত্তরের জন্য কাটা মার্ক (Negative Marks):</span>
              <span className="text-rose-600 font-black text-sm">
                -{viewingAnswerSheetData.summary.penalty}
              </span>
            </div>
          </div>

          {/* QUESTION & ANSWER LIST SECTION */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-2">
              <span>{"\uD83D\uDCCB"} প্রশ্ন ও বিস্তারিত উত্তর সমাধান</span>
              <span className="text-xs text-slate-400 font-bold">
                ({viewingAnswerSheetData.paper.questions.length} টি)
              </span>
            </h3>

            {viewingAnswerSheetData.paper.questions.map((q, qIdx) => {
              const userChoice = viewingAnswerSheetData.userAnswers[qIdx];
              const correctChoice = q.correctIndex;
              const isCorrect = userChoice === correctChoice;
              const isSkipped = userChoice === undefined;
              const isWrong = !isSkipped && !isCorrect;

              const optionLetters = ["ক", "খ", "গ", "ঘ"];

              return (
                <div
                  key={qIdx}
                  className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5 ${
                    isCorrect
                      ? "border-emerald-200/80"
                      : isWrong
                      ? "border-rose-200/80"
                      : "border-slate-200/80"
                  }`}
                >
                  {/* Header with question & status pill */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm sm:text-base font-black text-slate-800 leading-relaxed flex items-start gap-1.5">
                        <span className="text-[#129AE8] shrink-0">{qIdx + 1})</span>
                        <span className="min-w-0 flex-1">
                          <MathRenderer content={q.question} />
                        </span>
                      </h4>
                      <QuestionMedia
                        media={(q as any).questionImage || (q as any).question_image}
                        variant="question"
                      />
                    </div>

                    {/* Status Badge */}
                    {isCorrect && (
                      <span className="bg-emerald-50 border border-emerald-300 text-emerald-700 font-black text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                        <span>সঠিক উত্তর</span>
                      </span>
                    )}
                    {isWrong && (
                      <span className="bg-rose-50 border border-rose-300 text-rose-700 font-black text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <X className="w-3.5 h-3.5 text-rose-600 stroke-[3]" />
                        <span>ভুল উত্তর</span>
                      </span>
                    )}
                    {isSkipped && (
                      <span className="bg-slate-100 border border-slate-300 text-slate-700 font-black text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <ChevronRight className="w-3.5 h-3.5 text-slate-500 stroke-[3]" />
                        <span>এড়িয়ে গেছেন</span>
                      </span>
                    )}
                  </div>

                  {/* Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {(q.options || []).map((opt, optIdx) => {
                      const isThisCorrectOpt = optIdx === correctChoice;
                      const isThisUserSelected = userChoice === optIdx;
                      const optImg = (q as any).optionImages?.[optIdx] || (q as any).option_images?.[optIdx];

                      let optBg = "bg-slate-50 border-slate-200/80 text-slate-700";
                      let badgeBg = "bg-white border border-slate-300 text-slate-600";

                      if (isThisCorrectOpt) {
                        // Correct option is ALWAYS GREEN (whether chosen, wrong or skipped)
                        optBg = "bg-emerald-50/90 border-2 border-emerald-500 text-emerald-950 font-black shadow-2xs";
                        badgeBg = "bg-emerald-600 text-white";
                      } else if (isThisUserSelected && !isThisCorrectOpt) {
                        // User selected wrong option is RED
                        optBg = "bg-rose-50/90 border-2 border-rose-500 text-rose-950 font-black shadow-2xs";
                        badgeBg = "bg-rose-600 text-white";
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`p-2.5 rounded-xl border text-sm font-bold transition-all flex items-start gap-2.5 ${optBg}`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${badgeBg}`}
                          >
                            {optionLetters[optIdx] || optIdx + 1}
                          </span>
                          <span className="leading-tight flex-1 min-w-0">
                            {opt && opt.trim() !== "" && <MathRenderer content={opt} />}
                            <QuestionMedia
                              media={optImg}
                              variant="option"
                              alt={`অপশন ${optionLetters[optIdx] || optIdx + 1}`}
                            />
                          </span>
                          {isThisCorrectOpt && <Check className="w-4 h-4 text-emerald-600 ml-auto shrink-0 stroke-[3] mt-0.5" />}
                          {isThisUserSelected && !isThisCorrectOpt && (
                            <X className="w-4 h-4 text-rose-600 ml-auto shrink-0 stroke-[3] mt-0.5" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation Toggle Button & Collapsible Body */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedExplanations((prev) => ({
                          ...prev,
                          [qIdx]: !prev[qIdx],
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#129AE8] border border-blue-200/80 rounded-xl text-xs font-black transition-all cursor-pointer active:scale-95"
                    >
                      <HelpCircle className="w-3.5 h-3.5 stroke-[2.5]" />
                      <span>{expandedExplanations[qIdx] ? "ব্যাখ্যা লুকান" : "ব্যাখ্যা দেখুন"}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          expandedExplanations[qIdx] ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {expandedExplanations[qIdx] && (
                      <div className="mt-2.5 p-3.5 bg-slate-50 border border-blue-100 rounded-xl text-xs text-slate-800 space-y-1.5 animate-fade-in">
                        <div className="font-extrabold text-[#129AE8] flex items-center gap-1">
                          {"\uD83D\uDCCC"} <span>ব্যাখ্যা ও সমাধান:</span>
                        </div>
                        <div className="text-slate-700 font-medium leading-relaxed">
                          <MathRenderer
                            content={
                              q.explanation ||
                              `সঠিক উত্তর: ${q.options[q.correctIndex] || optionLetters[q.correctIndex]}। বিসিএস ও পিএসসি স্ট্যান্ডার্ড বিষয়ভিত্তিক পর্যালোচনার ভিত্তিতে সমাধান প্রদান করা হয়েছে।`
                            }
                          />
                          <QuestionMedia
                            media={(q as any).explanationImage || (q as any).explanation_image}
                            variant="explanation"
                            alt="ব্যাখ্যার চিত্র"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Exit Button */}
          <div className="pt-8 pb-4 flex justify-center border-t border-slate-200/80">
            <button
              onClick={onClose}
              className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-lg shadow-slate-900/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
              <span>উত্তরপত্র বন্ধ করুন (Exit Answer Sheet)</span>
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}
