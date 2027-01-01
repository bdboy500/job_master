"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import dynamic from "next/dynamic";
import { Loader2, BookOpen, Calendar, Clock, Sparkles, Database } from "lucide-react";
import MathRenderer from "@/src/components/MathRenderer";
import { sortExamPapersForDisplay, isQuestionBankPaper, sortQuestionBankPapers, formatQuestionBankDisplayDate, parseQuestionBankDateInfo, toBanglaDigits } from "@/src/lib/exams";
import { DEFAULT_PRO_SECTION, collectSubSubjectMatchKeys } from "@/src/lib/courses_and_subjects";
import { quizAudio } from "@/src/lib/audio";

const CourseExamRoutineView = dynamic(() => import("@/src/components/CourseExamRoutineView"), {
  loading: () => (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 shadow-2xs">
      <Loader2 className="w-7 h-7 animate-spin text-[#129AE8]" />
      <p className="text-xs font-black text-slate-500">কোর্স ও রুটিন লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});

export default function HomePrepSubDetailScreen() {
  const {
    allPrepSubjectsData,
    allProSectionData,
    examPapers,
    formatBengaliExamDate,
    handleOpenTakeExam,
    handleOpenViewPaper,
    handleShareLink,
    isCurrentSubjectProFeature,
    isExamsLoading,
    isQuestionBankActive,
    isQuestionBankTarget,
    selectedCourseDetail,
    selectedLevel3Topic,
    selectedPrepSubSubject,
    selectedPrepSubject,
    setCurrentScreen,
    setSelectedLevel3Topic,
    setSelectedLiveExamModal,
    soundEnabled,
  } = useHomeContext();

  return (
            <div className="px-1.5 sm:px-2.5 pt-1.5 sm:pt-2 pb-10 animate-fade-in text-left space-y-2.5 sm:space-y-3">
              {/* Full Sub-Subject Title Banner Card (matches login banner style) */}
              <div className="w-full bg-gradient-to-r from-[#129AE8] via-[#0E82C6] to-[#0B6AA3] rounded-xl sm:rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-center text-center shadow-sm shadow-blue-600/20">
                <h2 className="text-white font-bold text-[13.5px] min-[380px]:text-[14.5px] sm:text-base leading-snug break-words">
                  {selectedPrepSubSubject.name}
                </h2>
              </div>

              {/* Level 3 Topics / Sub-categories Bar */}
              {selectedPrepSubSubject.subCategories2 && selectedPrepSubSubject.subCategories2.length > 0 && (
                <div className="bg-white border border-slate-200/90 rounded-[2rem] p-4.5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs sm:text-sm font-black text-slate-800 flex items-center gap-1.5">
                      <span>{"\uD83C\uDFF7"}️</span>
                      <span>লেভেল ৩ সাব-ক্যাটাগরি ও টপিকসমূহ:</span>
                    </h5>
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                      {selectedPrepSubSubject.subCategories2.length}টি টপিক
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => setSelectedLevel3Topic(null)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        !selectedLevel3Topic
                          ? "bg-[#129AE8] text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      সকল টপিক ({selectedPrepSubSubject.subCategories2.length})
                    </button>
                    {selectedPrepSubSubject.subCategories2.map((sub2: any, sub2Idx: number) => {
                      const isSelected = selectedLevel3Topic === sub2.name;
                      return (
                        <button
                          key={sub2.id || sub2Idx}
                          onClick={() => setSelectedLevel3Topic(isSelected ? null : sub2.name)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                            isSelected
                              ? "bg-purple-600 text-white shadow-xs"
                              : "bg-purple-50 text-purple-800 border border-purple-200/80 hover:bg-purple-100"
                          }`}
                        >
                          <span>{"\uD83D\uDD39"}</span>
                          <span>{sub2.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Routine, Archive, and Results Tabs View (Strictly isolated per subject & sub-subject) */}
              {(() => {
                const isCourseOrigin = Boolean(selectedCourseDetail);
                const selectedNorm = selectedPrepSubject.trim().toLowerCase();
                const searchAliasMap: Record<string, string> = {
                  bangla: "prep-bangla",
                  english: "prep-english",
                  math: "prep-math",
                  science: "prep-science",
                  gk: "prep-gk",
                  ict: "prep-ict"
                };
                const aliasedNorm = searchAliasMap[selectedNorm] || selectedNorm;

                const isQbSubView =
                  !isCourseOrigin &&
                  (isQuestionBankActive || isQuestionBankTarget(selectedNorm));

                const matchedProObj =
                  !isCourseOrigin && !isQbSubView && isCurrentSubjectProFeature
                    ? (allProSectionData || []).find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          s.id?.trim().toLowerCase() === selectedNorm
                      ) ||
                      (DEFAULT_PRO_SECTION || []).filter((s) => s.id !== "pro-question-bank").find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          s.id?.trim().toLowerCase() === selectedNorm
                      )
                    : null;

                const matchedPrepObj =
                  !isCourseOrigin && !isQbSubView && !isCurrentSubjectProFeature
                    ? allPrepSubjectsData.find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          (s.bnName && s.bnName.trim().toLowerCase() === selectedNorm) ||
                          (s.enName && s.enName.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === aliasedNorm)
                      )
                    : null;

                const validCourseKeys = new Set<string>(
                  (isCourseOrigin && selectedCourseDetail
                    ? [
                        selectedCourseDetail.id?.trim().toLowerCase(),
                        selectedCourseDetail.name?.trim().toLowerCase(),
                        selectedCourseDetail.title?.trim().toLowerCase(),
                        selectedNorm
                      ]
                    : isQbSubView
                    ? [
                        "question_bank",
                        "question-bank",
                        "pro-question-bank",
                        "প্রশ্ন ব্যাংক",
                        selectedNorm
                      ]
                    : isCurrentSubjectProFeature
                    ? [
                        selectedNorm,
                        matchedProObj?.id?.trim().toLowerCase(),
                        matchedProObj?.name?.trim().toLowerCase(),
                        matchedProObj?.id === "pro-job-solution" ? "job_solution" : ""
                      ]
                    : [
                        selectedNorm,
                        aliasedNorm,
                        (matchedPrepObj as any)?.id?.trim().toLowerCase(),
                        matchedPrepObj?.name?.trim().toLowerCase(),
                        (matchedPrepObj as any)?.bnName?.trim().toLowerCase(),
                        (matchedPrepObj as any)?.enName?.trim().toLowerCase()
                      ]
                  ).filter(Boolean) as string[]
                );

                const validSubKeys = collectSubSubjectMatchKeys(selectedPrepSubSubject);

                const subPapers = examPapers.filter(paper => {
                  const pCat = (paper.categoryType || "").trim().toLowerCase();
                  const pCourse = (paper.course || "").trim().toLowerCase();
                  if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;

                  if (isCourseOrigin) {
                    if (isQuestionBankPaper(paper) || pCat === "prep_hub" || pCat === "pro_feature" || pCat === "weekly_model_test") return false;
                    if (!validCourseKeys.has(pCourse)) return false;
                  } else if (isQbSubView) {
                    if (!isQuestionBankPaper(paper)) return false;
                  } else if (isCurrentSubjectProFeature) {
                    if (isQuestionBankPaper(paper) || pCat !== "pro_feature") return false;
                    if (!validCourseKeys.has(pCourse)) return false;
                  } else {
                    if (isQuestionBankPaper(paper) || pCat !== "prep_hub") return false;
                    if (!validCourseKeys.has(pCourse)) return false;
                  }

                  const rawSub = (paper.subSubject || "").trim().toLowerCase();
                  const rawSubject = (paper.subject || "").trim().toLowerCase();
                  const cleanSub =
                    rawSub && rawSub !== "none" && rawSub !== "all" && rawSub !== "all subjects"
                      ? rawSub
                      : "";
                  const effectiveSub =
                    cleanSub ||
                    (rawSubject && rawSubject !== "none" && rawSubject !== "all" && rawSubject !== "all subjects"
                      ? rawSubject
                      : "");

                  if (!effectiveSub || !validSubKeys.has(effectiveSub)) return false;

                  if (selectedLevel3Topic) {
                    const normTopic = selectedLevel3Topic.trim().toLowerCase();
                    const matchedLevel3 = (selectedPrepSubSubject.subCategories2 || []).find(
                      (s2: any) => (s2?.name || "").trim().toLowerCase() === normTopic
                    );
                    const level3Keys = [
                      normTopic,
                      (matchedLevel3?.id || "").trim().toLowerCase(),
                      ...((matchedLevel3?.aliases || []).map((a: string) => (a || "").trim().toLowerCase()))
                    ].filter(Boolean);
                    const pTopic = (paper.topic || "").toLowerCase();
                    const pTitle = (paper.title || "").toLowerCase();
                    return level3Keys.some(
                      (k) => effectiveSub === k || pTopic.includes(k) || pTitle.includes(k)
                    );
                  }

                  return true;
                });

                if (isQbSubView) {
                  const qbSubSorted = sortQuestionBankPapers(subPapers);
                  if (qbSubSorted.length === 0) {
                    return (
                      <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                          <Database className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-800">
                          {selectedPrepSubSubject.name}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                          এই সাব-সাবজেক্টে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {qbSubSorted.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        const durationMins = Math.max(
                          1,
                          Math.round((paper.totalDurationSeconds || qCount * 36) / 60)
                        );
                        const dateInfo = parseQuestionBankDateInfo(paper);
                        const displayDate = dateInfo.year > 0
                          ? formatQuestionBankDisplayDate(
                              dateInfo.year,
                              dateInfo.month > 0 ? dateInfo.month : undefined
                            )
                          : (paper.examDate || "");

                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleOpenViewPaper(paper)}
                            className="bg-white border-[1.5px] border-blue-300/85 hover:border-[#129AE8] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(18, 154, 232,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(18, 154, 232,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                          >
                            {/* Top Row: Title */}
                            <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#129AE8] transition-colors">
                              <MathRenderer content={paper.title} />
                            </h4>

                            {/* Middle Row: Duration, Question Count, and Month Year on one single line */}
                            <div className="flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap">
                              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-blue-300/90 bg-blue-50/70 text-[#129AE8] text-[11px] sm:text-xs font-black whitespace-nowrap">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span>{toBanglaDigits(durationMins)} মিনিট</span>
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                  <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                                </span>
                              </div>

                              {displayDate && (
                                <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-500 min-w-0">
                                  <Calendar className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                                  <span className="truncate whitespace-nowrap">{displayDate}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                if (!isCourseOrigin && isCurrentSubjectProFeature) {
                  const proSubSorted = sortExamPapersForDisplay(subPapers);
                  if (proSubSorted.length === 0) {
                    return (
                      <div className="bg-white border border-purple-100/90 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-800">
                          {selectedPrepSubSubject.name}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                          এই প্রো ফিচার সেকশনের বিশেষ কনটেন্ট ও প্রশ্নপত্র শীঘ্রই যুক্ত করা হবে।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {proSubSorted.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 10;
                        const durationMins = Math.ceil((paper.totalDurationSeconds || qCount * 36) / 60);
                        return (
                          <div key={paper.id} className="bg-white border border-purple-100/90 hover:border-purple-300 rounded-[2rem] p-4 sm:p-5 shadow-2xs space-y-3 transition-all text-left">
                            <div className="space-y-1">
                              <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                                <MathRenderer content={paper.title} />
                              </h4>
                              <p className="text-xs font-bold text-slate-500 flex items-center gap-2 flex-wrap">
                                <span>প্রশ্ন: {qCount} টি</span>
                                <span className="text-slate-300">•</span>
                                <span>সময়: {durationMins} মিনিট</span>
                                {paper.topic && paper.topic.trim() !== "" && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-slate-600 font-semibold">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLiveExamModal(paper);
                                  if (soundEnabled) quizAudio.playClick();
                                }}
                                className="flex-1 py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl sm:rounded-2xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                              >
                                📝 পরীক্ষা / অনুশীলন করুন
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenViewPaper(paper)}
                                className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl sm:rounded-2xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                              >
                                📄 প্রশ্নপত্র
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                if (!isCourseOrigin && !isCurrentSubjectProFeature && !isQbSubView) {
                  const prepSubSorted = [...subPapers].sort((a, b) => {
                    const tA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                    const tB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                    return tB - tA;
                  });

                  if (prepSubSorted.length === 0) {
                    return (
                      <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-800">
                          {selectedPrepSubSubject.name}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                          এই সাব-সাবজেক্টে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {prepSubSorted.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleOpenViewPaper(paper)}
                            className="bg-white border-[1.5px] border-blue-300/85 hover:border-[#129AE8] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(18, 154, 232,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(18, 154, 232,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                          >
                            <div className="space-y-1">
                              <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#129AE8] transition-colors">
                                <MathRenderer content={paper.title} />
                              </h4>
                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                              </span>

                              <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (soundEnabled) quizAudio.playClick();
                                    handleOpenTakeExam(paper);
                                  }}
                                  className="px-3 py-1.5 bg-[#129AE8] hover:bg-blue-700 text-white rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer shadow-xs"
                                >
                                  📝 পরীক্ষা দিন
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (soundEnabled) quizAudio.playClick();
                                    handleOpenViewPaper(paper);
                                  }}
                                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer"
                                >
                                  📄 প্রশ্নপত্র
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                if (subPapers.length === 0 && isExamsLoading) {
                  return (
                    <div className="bg-white border border-blue-100 rounded-3xl p-8 text-center space-y-3 shadow-2xs">
                      <div className="w-11 h-11 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                        <Loader2 className="w-5 h-5 animate-spin" />
                      </div>
                      <h3 className="text-sm font-black text-slate-800">
                        পরীক্ষাগুলো লোড হচ্ছে...
                      </h3>
                      <p className="text-xs font-semibold text-slate-400">
                        অনুগ্রহ করে একটু অপেক্ষা করুন।
                      </p>
                    </div>
                  );
                }

                return (
                  <CourseExamRoutineView
                    key={`detail-${selectedCourseDetail?.id || selectedPrepSubject}-${selectedPrepSubSubject.id || selectedPrepSubSubject.name}`}
                    courseName={selectedPrepSubject}
                    subSubjectName={selectedPrepSubSubject.name}
                    papers={subPapers}
                    onStartExam={(paper) => {
                      setSelectedLiveExamModal(paper);
                    }}
                    onSharePaper={(paper) => {
                      handleShareLink({
                        view: "live-exam",
                        id: paper.id,
                        title: paper.title,
                        text: `${paper.title} - JobMaster পরীক্ষা`
                      });
                    }}
                    onViewLeaderboard={() => {
                      setCurrentScreen("rankings");
                    }}
                    soundEnabled={soundEnabled}
                    quizAudio={quizAudio}
                    formatBengaliExamDate={formatBengaliExamDate}
                    showRecentArchiveOnEmpty={true}
                  />
                );
              })()}
            </div>
  );
}
