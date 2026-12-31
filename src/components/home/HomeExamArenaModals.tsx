"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Award,
  Bell,
  Bookmark,
  Calendar,
  Check,
  Filter,
  HelpCircle,
  Menu,
  Play,
  Timer,
  Volume2,
  X,
} from "lucide-react";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import {
  ExamPaper,
  getExamStatus,
  isPrepHubPaper,
  isQuestionBankPaper,
  toBanglaDigits,
} from "@/src/lib/exams";
import { quizAudio } from "@/src/lib/audio";
import { triggerAndroidInterstitialAd } from "@/src/lib/android_bridge";

export interface ViewingAnswerSheetPayload {
  paper: ExamPaper;
  summary: any;
  userAnswers: Record<number, number>;
}

interface HomeExamArenaModalsProps {
  // Archive modal
  archiveModalOpen: boolean;
  setArchiveModalOpen: (open: boolean) => void;
  allCoursesData: any[];
  allPrepSubjectsData: any[];
  examPapers: ExamPaper[];

  // View question paper modal
  viewingPaperModal: ExamPaper | null;
  setViewingPaperModal: (paper: ExamPaper | null) => void;
  paperFilterSubject: string;
  setPaperFilterSubject: (subject: string) => void;
  revealedAnswers: Record<number, boolean>;
  setRevealedAnswers: React.Dispatch<React.SetStateAction<Record<number, boolean>>>;
  revealedExplanations: Record<number, boolean>;
  setRevealedExplanations: React.Dispatch<React.SetStateAction<Record<number, boolean>>>;

  // Take exam modal
  takingExamModal: ExamPaper | null;
  setTakingExamModal: (paper: ExamPaper | null) => void;
  examTimer: number;
  examUserAnswers: Record<number, number>;
  examSubmitted: boolean;
  examResultSummary: any | null;
  showExamSubmitConfirmModal: boolean;
  setShowExamSubmitConfirmModal: (show: boolean) => void;
  setShowQuitConfirmModal: (show: boolean) => void;
  setViewingAnswerSheetData: (data: ViewingAnswerSheetPayload | null) => void;

  // Handlers & preferences
  soundEnabled: boolean;
  handleOpenTakeExam: (paper: ExamPaper) => void;
  handleOpenViewPaper: (paper: ExamPaper) => void;
  handleOptionSelectExam: (qIndex: number, optionIdx: number) => void;
  handleFinishExam: () => void;
}

export default function HomeExamArenaModals({
  archiveModalOpen,
  setArchiveModalOpen,
  allCoursesData,
  allPrepSubjectsData,
  examPapers,
  viewingPaperModal,
  setViewingPaperModal,
  paperFilterSubject,
  setPaperFilterSubject,
  revealedAnswers,
  setRevealedAnswers,
  revealedExplanations,
  setRevealedExplanations,
  takingExamModal,
  setTakingExamModal,
  examTimer,
  examUserAnswers,
  examSubmitted,
  examResultSummary,
  showExamSubmitConfirmModal,
  setShowExamSubmitConfirmModal,
  setShowQuitConfirmModal,
  setViewingAnswerSheetData,
  soundEnabled,
  handleOpenTakeExam,
  handleOpenViewPaper,
  handleOptionSelectExam,
  handleFinishExam,
}: HomeExamArenaModalsProps) {
  const [archiveFilterCourse, setArchiveFilterCourse] = useState<string>("all");
  const [archiveFilterCategory, setArchiveFilterCategory] = useState<string>("all");
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<Record<number, boolean>>({});
  const [showExamNoticeAlert, setShowExamNoticeAlert] = useState<boolean>(true);
  const [examQuestionsDrawerOpen, setExamQuestionsDrawerOpen] = useState<boolean>(false);

  useEffect(() => {
    if (takingExamModal) {
      setShowExamNoticeAlert(true);
      setExamQuestionsDrawerOpen(false);
    }
  }, [takingExamModal]);

  return (
    <>
      {/* ========================================================= */}
      {/* QUICK TOOLS ARCHIVE MODAL (আর্কাইভকৃত প্রশ্নপত্র)          */}
      {/* ========================================================= */}
      {archiveModalOpen && (
        <div className="fixed inset-0 z-[110] bg-slate-50 overflow-y-auto animate-fade-in text-left">
          {/* Top Header */}
          <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setArchiveModalOpen(false)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer active:scale-95"
              >
                <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
              </button>
              <div>
                <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight flex items-center gap-1.5">
                  <span className="text-lg">{"\uD83D\uDCC2"}</span>
                  <span>আর্কাইভড মডেল টেস্ট (Archive)</span>
                </h2>
                <p className="text-[10px] font-bold text-slate-400">পূর্বের অনুষ্ঠিত সকল প্রশ্নপত্র</p>
              </div>
            </div>

            <button
              onClick={() => setArchiveModalOpen(false)}
              className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-all cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.5px]" />
            </button>
          </header>

          {/* Body Content */}
          <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5 pb-24">
            {/* Informational Banner */}
            <div className="bg-purple-50 border border-purple-200/80 rounded-2xl p-4 text-xs font-semibold text-purple-900 flex items-start gap-3 shadow-2xs">
              <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center text-purple-700 shrink-0 font-black">
                {"\uD83D\uDCC2"}
              </div>
              <div className="space-y-0.5">
                <h4 className="font-extrabold text-sm text-purple-950">মডেল টেস্ট আর্কাইভ সেন্টার</h4>
                <p className="text-purple-800 text-xs">
                  এখানে পূর্বের অনুষ্ঠিত সাপ্তাহিক, ডেইলি ও বিষয়ভিত্তিক সকল মডেল টেস্ট সংরক্ষিত আছে। যেকোনো সময় সিলেক্ট করে অনুশীলন করতে পারবেন।
                </p>
              </div>
            </div>

            {/* Filter Controls: Course & Exam Category */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3.5 shadow-2xs">
              {/* Course Filter Dropdown */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <Filter className="w-4 h-4 text-[#129AE8]" />
                  <span>কোর্স ফিল্টার করুন:</span>
                </label>
                <select
                  value={archiveFilterCourse}
                  onChange={(e) => setArchiveFilterCourse(e.target.value)}
                  className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-extrabold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#129AE8] cursor-pointer"
                >
                  <option value="all">{"\uD83C\uDF10"} সকল কোর্স (All Courses)</option>
                  {allCoursesData.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name || c.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter Tabs */}
              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-extrabold text-slate-500 block">পরীক্ষার ধরন (Exam Section):</span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {[
                    { id: "all", label: "সকল" },
                    { id: "daily", label: "⚡ ডেইলি" },
                    { id: "weekly", label: "\uD83D\uDCC5 সাপ্তাহিক" },
                    { id: "subject", label: "\uD83D\uDCDA বিষয়ভিত্তিক" },
                  ].map((tab) => {
                    const isActive = archiveFilterCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setArchiveFilterCategory(tab.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 transition-all cursor-pointer ${
                          isActive
                            ? "bg-purple-600 text-white shadow-sm"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Archived Exam Cards List */}
            {(() => {
              const archivedPapers = examPapers.filter((p) => {
                // 0. Exclude Question Bank & Preparation Hub papers strictly
                if (isQuestionBankPaper(p) || isPrepHubPaper(p)) return false;

                // 1. Must be calculated as Archive status (or manually marked Archive)
                const currentStatus = getExamStatus(p);
                if (currentStatus !== "Archive") return false;

                // 2. Strict Course / Subject filter
                if (archiveFilterCourse !== "all") {
                  const targetLow = archiveFilterCourse.trim().toLowerCase();
                  const pCourse = (p.course || "").trim().toLowerCase();
                  if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;
                  const matchedCourse = allCoursesData.find(
                    (c: any) =>
                      c.id?.toLowerCase() === targetLow ||
                      c.name?.toLowerCase() === targetLow ||
                      c.title?.toLowerCase() === targetLow
                  );
                  const matchedPrep = allPrepSubjectsData.find(
                    (s: any) =>
                      s.id?.toLowerCase() === targetLow ||
                      s.name?.toLowerCase() === targetLow ||
                      (s.bnName && s.bnName.toLowerCase() === targetLow)
                  );
                  const validFilterKeys = new Set<string>(
                    [
                      targetLow,
                      matchedCourse?.id?.toLowerCase(),
                      matchedCourse?.name?.toLowerCase(),
                      matchedCourse?.title?.toLowerCase(),
                      (matchedPrep as any)?.id?.toLowerCase(),
                      matchedPrep?.name?.toLowerCase(),
                      (matchedPrep as any)?.bnName?.toLowerCase(),
                    ].filter(Boolean) as string[]
                  );
                  if (!validFilterKeys.has(pCourse)) return false;
                }

                // 3. Category filter
                if (archiveFilterCategory !== "all") {
                  if (p.examType !== archiveFilterCategory) return false;
                }

                return true;
              });

              if (archivedPapers.length === 0) {
                return (
                  <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                    <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-black">
                      {"\uD83D\uDCC2"}
                    </div>
                    <h3 className="text-sm font-black text-slate-800">কোনো আর্কাইভড মডেল টেস্ট পাওয়া যায়নি</h3>
                    <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                      এই ফিল্টারে বর্তমানে কোনো প্রশ্নপত্র আর্কাইভ করা নেই। পরীক্ষার সময় শেষ হলে তা স্বয়ংক্রিয়ভাবে এখানে চলে আসবে এবং যেকোনো সময় এক্সাম/রি-এক্সাম দেওয়া যাবে।
                    </p>
                  </div>
                );
              }

              const typeBadgeMap: Record<string, string> = {
                daily: "⚡ ডেইলি কুইক টেস্ট",
                weekly: "\uD83D\uDCC5 সাপ্তাহিক মডেল টেস্ট",
                subject: "\uD83D\uDCDA বিষয়ভিত্তিক",
                special: "\uD83E\uDE7A BCS Health Quiz",
              };

              return (
                <div className="space-y-4">
                  <div className="text-xs font-extrabold text-slate-500 pl-1 flex items-center justify-between">
                    <span>মোট আর্কাইভড প্রশ্নপত্র ({archivedPapers.length} টি)</span>
                  </div>

                  {archivedPapers.map((paper) => {
                    const totalSec = paper.totalDurationSeconds || (paper.questions?.length || 10) * 36;
                    const durationMins = Math.floor(totalSec / 60);

                    return (
                      <div
                        key={paper.id}
                        className="bg-white border border-slate-200/80 rounded-[2rem] p-5 shadow-2xs space-y-3.5 hover:border-purple-300 transition-all"
                      >
                        {/* Card Top Row */}
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-[11px] font-extrabold text-slate-500">
                            {"\uD83D\uDCC5"} {paper.examDate || "Archive"}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="bg-purple-100 text-purple-700 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full uppercase">
                              {typeBadgeMap[paper.examType] || paper.examType}
                            </span>
                            <span className="bg-slate-100 text-slate-600 font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase">
                              {"\uD83D\uDCC2"} ARCHIVED
                            </span>
                          </div>
                        </div>

                        {/* Title, Specs & Topic */}
                        <div className="space-y-1">
                          <h4 className="text-sm font-black text-slate-800 leading-snug">{paper.title}</h4>
                          <div className="text-xs font-bold text-slate-500 flex items-center gap-2 flex-wrap">
                            <span>
                              কোর্স: <strong className="text-slate-800 uppercase">{paper.course}</strong>
                            </span>
                            <span>•</span>
                            <span>প্রশ্ন: {paper.questionCount || paper.questions?.length || 10} টি</span>
                            <span>•</span>
                            <span>সময়: {durationMins} মিনিট</span>
                            {paper.topic && paper.topic.trim() !== "" && (
                              <>
                                <span>•</span>
                                <span className="text-slate-600 font-semibold">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <button
                            onClick={() => {
                              setArchiveModalOpen(false);
                              handleOpenTakeExam(paper);
                            }}
                            className="bg-purple-600 hover:bg-purple-700 text-white font-black text-xs py-3 rounded-2xl active:scale-95 transition-all shadow-md shadow-purple-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <span>{"\uD83D\uDCDD"} অনুশীলন করুন</span>
                          </button>

                          <button
                            onClick={() => {
                              setArchiveModalOpen(false);
                              handleOpenViewPaper(paper);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-3 rounded-2xl active:scale-95 transition-all shadow-md shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <span>{"\uD83D\uDCC4"} প্রশ্নপত্র দেখুন</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </main>
        </div>
      )}

      {/* ========================================================= */}
      {/* VIEW QUESTION PAPER MODAL ("প্রশ্নপত্র")                      */}
      {/* ========================================================= */}
      {viewingPaperModal && (
        <div className="fixed inset-0 z-[110] bg-slate-50 overflow-y-auto animate-fade-in text-left">
          {/* Top Header */}
          <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewingPaperModal(null)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                title="ফিরে যান"
              >
                <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
              </button>
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 bg-[#129AE8] text-white font-black text-xs rounded-lg flex items-center justify-center">
                  LM
                </span>
                <h2 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                  Live <span className="text-[#129AE8]">MCQ</span> • প্রশ্নপত্র
                </h2>
              </div>
            </div>

            {/* Subject filter dropdown */}
            <div className="flex items-center gap-2">
              <select
                value={paperFilterSubject}
                onChange={(e) => setPaperFilterSubject(e.target.value)}
                className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-extrabold rounded-xl px-3 py-2 focus:outline-none focus:border-[#129AE8] cursor-pointer"
              >
                <option value="All">সকল বিষয়</option>
                {Array.from(new Set(viewingPaperModal.questions.map((q) => q.subject).filter(Boolean))).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </header>

          {/* Paper Content */}
          <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6 pb-20">
            {/* Title Banner */}
            <div className="bg-white border border-blue-100/90 rounded-[2rem] p-5 shadow-2xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase text-[#129AE8] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200/70">
                  {isQuestionBankPaper(viewingPaperModal)
                    ? `প্রশ্ন ব্যাংক${viewingPaperModal.subSubject ? ` • ${viewingPaperModal.subSubject}` : ""}`
                    : isPrepHubPaper(viewingPaperModal)
                    ? `প্রিপারেশন হাব${viewingPaperModal.subSubject ? ` • ${viewingPaperModal.subSubject}` : ""}`
                    : `${viewingPaperModal.course.toUpperCase()} • ${viewingPaperModal.examType}`}
                </span>
                {!isPrepHubPaper(viewingPaperModal) && viewingPaperModal.examDate && (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                    <Calendar className="w-3.5 h-3.5 text-[#129AE8]" />
                    <span>{viewingPaperModal.examDate}</span>
                  </span>
                )}
              </div>
              <h1 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                {viewingPaperModal.title}
              </h1>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs font-extrabold text-slate-500">
                  মোট প্রশ্ন: {toBanglaDigits(viewingPaperModal.questions.length)} টি | সময়:{" "}
                  {toBanglaDigits(
                    Math.max(
                      1,
                      Math.round((viewingPaperModal.totalDurationSeconds || viewingPaperModal.questions.length * 36) / 60)
                    )
                  )}{" "}
                  মিনিট
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const paperToTake = viewingPaperModal;
                    setViewingPaperModal(null);
                    handleOpenTakeExam(paperToTake);
                  }}
                  className="px-4 py-2 bg-[#129AE8] hover:bg-blue-700 text-white rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 shadow-sm shadow-blue-600/20"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>এই প্রশ্নপত্রে পরীক্ষা দিন</span>
                </button>
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {viewingPaperModal.questions
                .filter((q) => {
                  const qSub = q.subject || (q as any).subjectName;
                  return paperFilterSubject === "All" || qSub === paperFilterSubject;
                })
                .map((q, idx) => {
                  const isAnswerRevealed = revealedAnswers[idx];
                  const isExpRevealed = revealedExplanations[idx];
                  const isFav = bookmarkedQuestions[idx];
                  const qSubject = q.subject || (q as any).subjectName;
                  const qText = q.question || (q as any).questionText || (q as any).question_text || "";
                  const rawCorrectIdx =
                    q.correctIndex !== undefined && q.correctIndex !== null
                      ? Number(q.correctIndex)
                      : (q as any).correctOptionIndex !== undefined && (q as any).correctOptionIndex !== null
                      ? Number((q as any).correctOptionIndex)
                      : 0;
                  const correctIdx = isNaN(rawCorrectIdx) ? 0 : rawCorrectIdx;
                  const optionLetters = ["ক", "খ", "গ", "ঘ"];

                  return (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5"
                    >
                      {/* Question header */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm sm:text-base font-black text-slate-800 leading-relaxed flex items-start gap-1.5">
                            <span className="text-[#129AE8] shrink-0">{idx + 1})</span>
                            <span className="min-w-0 flex-1">
                              <MathRenderer content={qText} />
                            </span>
                          </h3>
                          <QuestionMedia
                            media={(q as any).questionImage || (q as any).question_image}
                            variant="question"
                          />
                        </div>
                        {qSubject && (
                          <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md shrink-0">
                            {qSubject}
                          </span>
                        )}
                      </div>

                      {/* Options Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(q.options || []).map((opt, optIdx) => {
                          const isCorrect = optIdx === correctIdx;
                          const showAsCorrect = isAnswerRevealed && isCorrect;
                          const optImg = (q as any).optionImages?.[optIdx] || (q as any).option_images?.[optIdx];

                          return (
                            <div
                              key={optIdx}
                              className={`p-2.5 rounded-xl border text-sm font-bold transition-all flex items-start gap-2.5 ${
                                showAsCorrect
                                  ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-extrabold"
                                  : "bg-slate-50 border-slate-200/80 text-slate-700"
                              }`}
                            >
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                                  showAsCorrect
                                    ? "bg-emerald-600 text-white"
                                    : "bg-white border border-slate-300 text-slate-600"
                                }`}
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
                              {showAsCorrect && <Check className="w-4 h-4 text-emerald-600 ml-auto shrink-0 mt-0.5" />}
                            </div>
                          );
                        })}
                      </div>

                      {/* Bottom Control Bar for each question */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                            className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                              isAnswerRevealed
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-purple-50 text-purple-700 hover:bg-purple-100"
                            }`}
                          >
                            {isAnswerRevealed ? "উত্তর লুকান" : "উত্তর দেখুন"}
                          </button>

                          <button
                            onClick={() => setRevealedExplanations((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                            className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                              isExpRevealed
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {isExpRevealed ? "ব্যাখ্যা লুকান" : "ব্যাখ্যা দেখুন"}
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-slate-400">
                          <button
                            onClick={() => {
                              setBookmarkedQuestions((prev) => ({ ...prev, [idx]: !prev[idx] }));
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                              isFav ? "text-rose-500 bg-rose-50" : "hover:text-slate-600"
                            }`}
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </button>

                          <button
                            onClick={() => {
                              if ("speechSynthesis" in window) {
                                const utterance = new SpeechSynthesisUtterance(qText);
                                utterance.lang = "bn-BD";
                                window.speechSynthesis.speak(utterance);
                              }
                            }}
                            className="p-1.5 rounded-lg hover:text-slate-600 transition-all cursor-pointer"
                            title="শুনুন"
                          >
                            <Volume2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Correct Answer Box (Only when "উত্তর দেখুন" is active) */}
                      {isAnswerRevealed && (
                        <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs text-emerald-950 font-bold space-y-1 animate-fade-in">
                          <div className="font-extrabold text-emerald-800 flex items-start gap-1.5">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div className="flex-1 min-w-0">
                              সঠিক উত্তর: {optionLetters[correctIdx] || correctIdx + 1}.{" "}
                              {q.options?.[correctIdx] && <MathRenderer content={q.options[correctIdx] || ""} />}
                              <QuestionMedia
                                media={(q as any).optionImages?.[correctIdx] || (q as any).option_images?.[correctIdx]}
                                variant="option"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Explanation Box (Only when "ব্যাখ্যা দেখুন" is active) */}
                      {isExpRevealed && (
                        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-950 font-semibold space-y-1 animate-fade-in">
                          <div className="font-extrabold text-amber-800">{"\uD83D\uDCCC"} ব্যাখ্যা ও রেফারেন্স:</div>
                          {q.explanation || (q as any).explanationImage || (q as any).explanation_image ? (
                            <div>
                              {q.explanation && <MathRenderer content={q.explanation} />}
                              <QuestionMedia
                                media={(q as any).explanationImage || (q as any).explanation_image}
                                variant="explanation"
                                alt="ব্যাখ্যার চিত্র"
                              />
                            </div>
                          ) : (
                            <p className="text-slate-500 italic text-[11px]">
                              এই প্রশ্নের জন্য কোনো অতিরিক্ত ব্যাখ্যা সংরক্ষিত নেই।
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </main>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAKE EXAM MODAL ("পরীক্ষা দিন")                            */}
      {/* ========================================================= */}
      {takingExamModal && (
        <div className="fixed inset-0 z-[110] bg-slate-50 overflow-y-auto animate-fade-in text-left">
          {/* Sticky Top Bar (Matching Image 3) */}
          <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setExamQuestionsDrawerOpen(!examQuestionsDrawerOpen)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Menu className="w-4 h-4" />
                <span className="hidden sm:inline">All Questions</span>
              </button>

              <button
                onClick={() => {
                  setShowQuitConfirmModal(true);
                }}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Timer Countdown Display */}
            <div className="flex items-center gap-2 bg-blue-50 border border-blue-200/80 px-3 py-1.5 rounded-xl">
              <Timer className="w-4 h-4 text-[#129AE8] animate-pulse" />
              <span className="font-black text-xs sm:text-sm text-slate-800 tracking-wider">
                {Math.floor(examTimer / 60).toString().padStart(2, "0")}:
                {(examTimer % 60).toString().padStart(2, "0")}
              </span>
            </div>

            {/* Submit Button */}
            <button
              onClick={() => setShowExamSubmitConfirmModal(true)}
              className="bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-600/20 cursor-pointer active:scale-95"
            >
              Submit
            </button>
          </header>

          {/* Yellow Alert Notice (Image 3) */}
          {showExamNoticeAlert && (
            <div className="bg-amber-100 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs font-bold flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-700 shrink-0" />
                <span>{"\uD83D\uDD14"} প্রতি প্রশ্নের মান ১ ও ভুল উত্তরের জন্য ০.৫০ কাটা যাবে।</span>
              </div>
              <button
                onClick={() => setShowExamNoticeAlert(false)}
                className="text-amber-800 hover:text-amber-950 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Questions List */}
          <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-4 pb-28">
            {takingExamModal.questions.map((q, qIdx) => {
              const optionLetters = ["ক", "খ", "গ", "ঘ"];
              const selectedOpt = examUserAnswers[qIdx];

              return (
                <div
                  key={qIdx}
                  className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 text-left"
                >
                  {/* Real Question Text with Answered / Not Answered status on top-right */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm sm:text-base font-black text-slate-800 leading-relaxed flex items-start gap-1.5">
                        <span className="text-[#129AE8] shrink-0 font-extrabold">{qIdx + 1}.</span>
                        <span className="min-w-0 flex-1 break-words">
                          <MathRenderer content={q.question} />
                        </span>
                      </h3>
                      <QuestionMedia
                        media={(q as any).questionImage || (q as any).question_image}
                        variant="question"
                      />
                    </div>

                    <div className="shrink-0 pt-0.5">
                      {selectedOpt !== undefined ? (
                        <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/90 px-2.5 py-1 rounded-full text-[10px] font-black tracking-tight shadow-2xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          Answered
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-full text-[10px] font-black tracking-tight">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                          Not Answered
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Choices */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isChoiceSelected = selectedOpt === oIdx;
                      const optImg = (q as any).optionImages?.[oIdx] || (q as any).option_images?.[oIdx];

                      return (
                        <div
                          key={oIdx}
                          onClick={() => handleOptionSelectExam(qIdx, oIdx)}
                          className={`p-3 rounded-xl border text-sm font-bold transition-all cursor-pointer flex items-start gap-2.5 ${
                            isChoiceSelected
                              ? "bg-sky-100 border-2 border-sky-400 text-sky-950 font-black shadow-2xs"
                              : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                              isChoiceSelected
                                ? "bg-sky-500 text-white"
                                : "bg-white border border-slate-300 text-slate-600"
                            }`}
                          >
                            {optionLetters[oIdx] || oIdx + 1}
                          </span>
                          <span className="leading-tight flex-1 min-w-0">
                            {opt && opt.trim() !== "" && <MathRenderer content={opt} />}
                            <QuestionMedia
                              media={optImg}
                              variant="option"
                              alt={`অপশন ${optionLetters[oIdx] || oIdx + 1}`}
                            />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </main>

          {/* Bottom Floating Bar */}
          <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 p-3 flex items-center justify-between px-6 shadow-lg">
            <span className="text-xs font-black text-slate-600">
              Answered: <strong className="text-[#129AE8]">{Object.keys(examUserAnswers).length}</strong> /{" "}
              {takingExamModal.questions.length}
            </span>

            <button
              onClick={() => setShowExamSubmitConfirmModal(true)}
              className="bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs px-6 py-2.5 rounded-xl transition-all active:scale-95 shadow-md shadow-blue-600/20 cursor-pointer"
            >
              পরীক্ষা জমা দিন (Submit Exam)
            </button>
          </div>

          {/* Exam Submit Confirmation Popup Modal */}
          {showExamSubmitConfirmModal && (
            <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center shadow-2xl space-y-4 border border-slate-100 relative">
                <div className="w-12 h-12 bg-blue-100 text-[#129AE8] rounded-full flex items-center justify-center mx-auto shadow-2xs">
                  <HelpCircle className="w-6 h-6 stroke-[2.5px]" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-extrabold text-base text-slate-800">পরীক্ষার খাতা জমা দিবেন?</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium">
                    আপনি কি নিশ্চিত যে আপনার পরীক্ষার খাতা জমা দিবেন? নাকি এখনো পরীক্ষা চালিয়ে যেতে চান?
                  </p>
                  <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs text-slate-600 font-bold flex justify-around mt-2">
                    <span>
                      উত্তর দিয়েছেন: <strong className="text-[#129AE8]">{Object.keys(examUserAnswers).length}</strong>
                    </span>
                    <span>
                      বাকি:{" "}
                      <strong className="text-slate-800">
                        {takingExamModal.questions.length - Object.keys(examUserAnswers).length}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    onClick={() => setShowExamSubmitConfirmModal(false)}
                    className="flex-1 py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer active:scale-95"
                  >
                    Continue
                  </button>
                  <button
                    onClick={() => {
                      setShowExamSubmitConfirmModal(false);
                      handleFinishExam();
                    }}
                    className="flex-1 py-3 px-3 bg-[#129AE8] hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-blue-600/20 cursor-pointer active:scale-95"
                  >
                    Yes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Result Summary Modal */}
          {examSubmitted && examResultSummary && (
            <div className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
              <div className="bg-white rounded-[2rem] p-6 max-w-sm w-full text-center shadow-2xl space-y-4 border border-slate-100">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                  <Award className="w-7 h-7 stroke-[2.5px]" />
                </div>

                <div className="space-y-1">
                  <h3 className="font-extrabold text-base text-slate-800">পরীক্ষা সফলভাবে সম্পন্ন হয়েছে!</h3>
                  <p className="text-xs font-bold text-slate-400">{takingExamModal.title}</p>
                </div>

                {/* Results Grid */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 gap-2 text-xs font-bold text-slate-700">
                  <div>
                    মোট প্রশ্ন: <strong className="text-slate-900">{examResultSummary.totalQuestions}</strong>
                  </div>
                  <div>
                    উত্তর প্রদান: <strong className="text-purple-600">{examResultSummary.answeredCount}</strong>
                  </div>
                  <div>
                    সঠিক: <strong className="text-emerald-600">{examResultSummary.correctCount}</strong>
                  </div>
                  <div>
                    ভুল: <strong className="text-rose-600">{examResultSummary.wrongCount}</strong>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-slate-200 flex justify-between text-sm">
                    <span>প্রাপ্ত নম্বর:</span>
                    <span className="font-black text-[#129AE8]">{examResultSummary.netMarks}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      triggerAndroidInterstitialAd("view_exam_result");
                      const paper = takingExamModal;
                      setViewingAnswerSheetData({
                        paper,
                        summary: examResultSummary,
                        userAnswers: { ...examUserAnswers },
                      });
                      setTakingExamModal(null);
                    }}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-500/20"
                  >
                    {"\uD83D\uDCC4"} উত্তরপত্র দেখুন
                  </button>
                  <button
                    onClick={() => setTakingExamModal(null)}
                    className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    বন্ধ করুন
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
