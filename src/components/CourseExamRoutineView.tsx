"use client";

import React, { useState, useMemo, useRef, useCallback } from "react";
import { Calendar, Archive, Award } from "lucide-react";
import { ExamPaper, getExamStatus, fetchExamPaperById } from "../lib/exams";
import { triggerAndroidInterstitialAd } from "../lib/android_bridge";
import ArchivePaperCard from "./course-routine/ArchivePaperCard";
import RoutinePapersTab from "./course-routine/RoutinePapersTab";
import ExamQuestionsModal from "./course-routine/ExamQuestionsModal";
import ExamSyllabusModal from "./course-routine/ExamSyllabusModal";

interface CourseExamRoutineViewProps {
  courseName: string;
  courseTitle?: string;
  subSubjectName?: string;
  papers: ExamPaper[];
  onStartExam: (paper: ExamPaper) => void;
  onSharePaper: (paper: ExamPaper) => void;
  onViewLeaderboard?: (paper: ExamPaper) => void;
  soundEnabled: boolean;
  quizAudio?: any;
  formatBengaliExamDate: (dateStr?: string) => string;
  showRecentArchiveOnEmpty?: boolean;
  showRecentArchiveWhenNoUpcoming?: boolean;
}

export default function CourseExamRoutineView({
  courseName,
  courseTitle,
  papers,
  onStartExam,
  onSharePaper,
  onViewLeaderboard,
  soundEnabled,
  quizAudio,
  formatBengaliExamDate,
  showRecentArchiveOnEmpty = false,
  showRecentArchiveWhenNoUpcoming = false,
}: CourseExamRoutineViewProps) {
  const [activeTab, setActiveTab] = useState<"routine" | "archive" | "results">("routine");
  const [selectedSyllabusPaper, setSelectedSyllabusPaper] = useState<ExamPaper | null>(null);
  const [selectedQuestionsPaper, setSelectedQuestionsPaper] = useState<ExamPaper | null>(null);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState<boolean>(false);
  const [questionsLoadError, setQuestionsLoadError] = useState<string | null>(null);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [revealedExplanations, setRevealedExplanations] = useState<Record<number, boolean>>({});
  const [userSelectedOptions, setUserSelectedOptions] = useState<Record<number, number>>({});
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const loadingPaperIdRef = useRef<string | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Filter and sort papers
  const { livePapers, upcomingPapers, archivedPapers } = useMemo(() => {
    const live: ExamPaper[] = [];
    const upcoming: ExamPaper[] = [];
    const archived: ExamPaper[] = [];

    papers.forEach((p) => {
      const status = getExamStatus(p);
      if (status === "Live") {
        live.push(p);
      } else if (status === "Upcoming") {
        upcoming.push(p);
      } else {
        archived.push(p);
      }
    });

    // Upcoming: Earliest start date first (chronological order)
    upcoming.sort((a, b) => {
      const timeA = new Date(a.startDateTime || a.examDate || a.createdAt || 0).getTime();
      const timeB = new Date(b.startDateTime || b.examDate || b.createdAt || 0).getTime();
      return timeA - timeB;
    });

    // Archived: Most recently archived first (reverse chronological)
    archived.sort((a, b) => {
      const timeA = new Date(a.endDateTime || a.startDateTime || a.createdAt || 0).getTime();
      const timeB = new Date(b.endDateTime || b.startDateTime || b.createdAt || 0).getTime();
      if (timeB !== timeA) return timeB - timeA;
      const upA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const upB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return upB - upA;
    });

    return { livePapers: live, upcomingPapers: upcoming, archivedPapers: archived };
  }, [papers]);

  const playClick = useCallback(() => {
    if (soundEnabled && quizAudio?.playClick) {
      quizAudio.playClick();
    }
  }, [soundEnabled, quizAudio]);

  const handleOptionSelect = useCallback((qIdx: number, optIdx: number) => {
    setUserSelectedOptions((prev) => ({ ...prev, [qIdx]: optIdx }));
    setRevealedAnswers((prev) => ({ ...prev, [qIdx]: true }));
    if (soundEnabled && quizAudio?.playClick) {
      quizAudio.playClick();
    }
  }, [soundEnabled, quizAudio]);

  const toggleRevealAnswer = useCallback((qIdx: number) => {
    setRevealedAnswers((prev) => {
      const current = prev[qIdx] !== undefined ? prev[qIdx] : showAllAnswers;
      return { ...prev, [qIdx]: !current };
    });
    if (soundEnabled && quizAudio?.playClick) {
      quizAudio.playClick();
    }
  }, [showAllAnswers, soundEnabled, quizAudio]);

  const toggleRevealExplanation = useCallback((qIdx: number) => {
    setRevealedExplanations((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }));
    if (soundEnabled && quizAudio?.playClick) {
      quizAudio.playClick();
    }
  }, [soundEnabled, quizAudio]);

  const handleToggleShowAllAnswers = useCallback(() => {
    setShowAllAnswers((prev) => !prev);
    setRevealedAnswers({});
    playClick();
  }, [playClick]);

  const handleOpenPaperQuestions = useCallback(async (paper: ExamPaper) => {
    triggerAndroidInterstitialAd("open_question_paper");
    loadingPaperIdRef.current = paper.id;
    setSelectedQuestionsPaper(paper);
    setRevealedAnswers({});
    setRevealedExplanations({});
    setUserSelectedOptions({});
    setShowAllAnswers(false);
    setQuestionsLoadError(null);
    setIsLoadingQuestions(true);
    playClick();

    try {
      const fullPaper = await fetchExamPaperById(paper.id, true);
      if (loadingPaperIdRef.current !== paper.id) return;

      if (fullPaper && Array.isArray(fullPaper.questions) && fullPaper.questions.length > 0) {
        setSelectedQuestionsPaper(fullPaper);
      } else if (fullPaper && Array.isArray(fullPaper.questions)) {
        setSelectedQuestionsPaper(fullPaper);
      } else if (!paper.questions || paper.questions.length === 0) {
        setQuestionsLoadError("সার্ভার থেকে প্রশ্নপত্র লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।");
      }
    } catch {
      if (loadingPaperIdRef.current !== paper.id) return;
      if (!paper.questions || paper.questions.length === 0) {
        setQuestionsLoadError("সার্ভার থেকে প্রশ্নপত্র লোড করতে সমস্যা হয়েছে।");
      }
    } finally {
      if (loadingPaperIdRef.current === paper.id) {
        setIsLoadingQuestions(false);
      }
    }
  }, [playClick]);

  const closeQuestionsModal = useCallback(() => {
    loadingPaperIdRef.current = null;
    setIsLoadingQuestions(false);
    setQuestionsLoadError(null);
    setSelectedQuestionsPaper(null);
  }, []);

  const closeSyllabusModal = useCallback(() => {
    setSelectedSyllabusPaper(null);
  }, []);

  const handleShowArchiveTab = useCallback(() => {
    setActiveTab("archive");
    playClick();
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [playClick]);

  return (
    <div ref={rootRef} className="space-y-3 pt-0">
      {/* Sticky Tab Bar - Sits right below app-bar with zero redundant whitespace */}
      <div className="sticky top-0 z-20 bg-slate-50/95 backdrop-blur-md py-1.5 px-0.5 border-b border-slate-200/80 -mx-1.5 sm:-mx-2.5 px-2 sm:px-3 mb-2.5 sm:mb-3">
        <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => {
              setActiveTab("routine");
              playClick();
            }}
            className={`px-3 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "routine"
                ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                : "bg-white text-slate-700 border border-slate-200/90 hover:bg-blue-50 hover:text-[#129AE8]"
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>পরীক্ষার রুটিন</span>
            {livePapers.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("archive");
              playClick();
            }}
            className={`px-3 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "archive"
                ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                : "bg-white text-slate-700 border border-slate-200/90 hover:bg-blue-50 hover:text-[#129AE8]"
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>আর্কাইভ</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("results");
              playClick();
            }}
            className={`px-3 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
              activeTab === "results"
                ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                : "bg-white text-slate-700 border border-slate-200/90 hover:bg-blue-50 hover:text-[#129AE8]"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>ফলাফল</span>
          </button>
        </div>
      </div>

      {/* 1. ROUTINE TAB */}
      {activeTab === "routine" && (
        <RoutinePapersTab
          livePapers={livePapers}
          upcomingPapers={upcomingPapers}
          archivedPapers={archivedPapers}
          showRecentArchiveOnEmpty={showRecentArchiveOnEmpty}
          showRecentArchiveWhenNoUpcoming={showRecentArchiveWhenNoUpcoming}
          formatBengaliExamDate={formatBengaliExamDate}
          onStartExam={onStartExam}
          onOpenPaperQuestions={handleOpenPaperQuestions}
          onViewLeaderboard={onViewLeaderboard}
          onSelectSyllabus={setSelectedSyllabusPaper}
          onSharePaper={onSharePaper}
          onPlayClick={playClick}
          onShowArchiveTab={handleShowArchiveTab}
        />
      )}

      {/* 2. ARCHIVE TAB */}
      {activeTab === "archive" && (
        <div className="space-y-4 animate-fade-in">
          {archivedPapers.length === 0 ? (
            <div className="bg-white border border-slate-200/90 rounded-3xl p-8 text-center space-y-3 shadow-2xs">
              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-black">
                <Archive className="w-6 h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-800">
                আর্কাইভে এখনো কোনো পরীক্ষা জমা হয়নি
              </h3>
              <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                লাইভ পরীক্ষা শেষ হয়ে গেলে তা স্বয়ংক্রিয়ভাবে এই আর্কাইভে চলে আসবে এবং যেকোনো সময় অনুশীলন করা যাবে।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-xs font-extrabold text-slate-500 px-1 text-left">
                সর্বমোট {archivedPapers.length}টি আর্কাইভ পরীক্ষা (যেকোনো সময় অনুশীলনযোগ্য):
              </p>

              {archivedPapers.map((paper, idx) => (
                <ArchivePaperCard
                  key={paper.id || idx}
                  paper={paper}
                  formattedDate={formatBengaliExamDate(paper.endDateTime || paper.startDateTime || paper.examDate)}
                  onStartExam={onStartExam}
                  onOpenPaperQuestions={handleOpenPaperQuestions}
                  onViewLeaderboard={onViewLeaderboard}
                  onSelectSyllabus={setSelectedSyllabusPaper}
                  onSharePaper={onSharePaper}
                  onPlayClick={playClick}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. RESULTS TAB */}
      {activeTab === "results" && (
        <div className="space-y-4 animate-fade-in text-left">
          <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-black text-sm sm:text-base text-slate-900">
                    {courseTitle || courseName} পরীক্ষার মেধা তালিকা ও ফলাফল
                  </h4>
                  <p className="text-[11px] font-bold text-slate-400">
                    আর্কাইভ পরীক্ষার মেধা তালিকা ও আপনার অর্জিত স্কোর
                  </p>
                </div>
              </div>

              {onViewLeaderboard && (
                <button
                  type="button"
                  onClick={() => {
                    if (archivedPapers[0]) {
                      onViewLeaderboard(archivedPapers[0]);
                    }
                  }}
                  className="px-3 py-1.5 bg-[#129AE8] text-white rounded-xl text-xs font-black shadow-xs hover:bg-[#0E82C6] transition-all cursor-pointer"
                >
                  সার্বক্ষণিক লিডারবোর্ড
                </button>
              )}
            </div>

            {archivedPapers.length === 0 ? (
              <p className="text-xs font-bold text-slate-400 py-4 text-center">
                ফলাফল দেখার জন্য এখনো কোনো পরীক্ষা সম্পন্ন হয়নি।
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {archivedPapers.map((paper, idx) => (
                  <div key={paper.id || idx} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h5 className="font-bold text-xs sm:text-sm text-slate-800 truncate">
                        {paper.title}
                      </h5>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {formatBengaliExamDate(paper.endDateTime || paper.startDateTime || paper.examDate)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onViewLeaderboard && (
                        <button
                          type="button"
                          onClick={() => {
                            triggerAndroidInterstitialAd("view_exam_result");
                            onViewLeaderboard(paper);
                            playClick();
                          }}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>ফলাফল দেখুন</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* INTERACTIVE QUESTION PAPER MODAL */}
      {selectedQuestionsPaper && (
        <ExamQuestionsModal
          paper={selectedQuestionsPaper}
          isLoadingQuestions={isLoadingQuestions}
          questionsLoadError={questionsLoadError}
          revealedAnswers={revealedAnswers}
          revealedExplanations={revealedExplanations}
          userSelectedOptions={userSelectedOptions}
          showAllAnswers={showAllAnswers}
          onToggleShowAllAnswers={handleToggleShowAllAnswers}
          onOptionSelect={handleOptionSelect}
          onToggleRevealAnswer={toggleRevealAnswer}
          onToggleRevealExplanation={toggleRevealExplanation}
          onRetry={handleOpenPaperQuestions}
          onClose={closeQuestionsModal}
        />
      )}

      {/* SYLLABUS MODAL */}
      {selectedSyllabusPaper && (
        <ExamSyllabusModal
          paper={selectedSyllabusPaper}
          onClose={closeSyllabusModal}
        />
      )}
    </div>
  );
}
