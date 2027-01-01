"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { ChevronRight, BookOpen, Calendar, Clock, Sparkles, Database } from "lucide-react";
import MathRenderer from "@/src/components/MathRenderer";
import { QUIZ_QUESTIONS, type Question } from "@/src/data";
import { sortExamPapersForDisplay, isQuestionBankPaper, sortQuestionBankPapers, formatQuestionBankDisplayDate, parseQuestionBankDateInfo, toBanglaDigits } from "@/src/lib/exams";
import { DEFAULT_PRO_SECTION, collectSubSubjectMatchKeys } from "@/src/lib/courses_and_subjects";
import { quizAudio } from "@/src/lib/audio";

export default function HomePrepSubScreen() {
  const {
    allPrepSubjectsData,
    allProSectionData,
    examPapers,
    handleOpenTakeExam,
    handleOpenViewPaper,
    isCurrentSubjectProFeature,
    isProSectionActive,
    isQuestionBankActive,
    isQuestionBankTarget,
    prepSubjectsList,
    proSectionList,
    qbSubjectsList,
    selectedPrepSubject,
    setActiveExamSection,
    setCurrentScreen,
    setPreviousScreen,
    setSelectedLevel3Topic,
    setSelectedLiveExamModal,
    setSelectedPrepExamTypeFilter,
    setSelectedPrepSubSubject,
    soundEnabled,
  } = useHomeContext();

  return (
            <div className="px-1.5 sm:px-2.5 pt-1 sm:pt-1.5 pb-10 animate-fade-in text-left space-y-2.5 sm:space-y-3">
              {/* Sub-subjects grid */}
              <div className="space-y-2.5 pt-0.5">
                <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
                    {(() => {
                    let subSubjectsList: { id?: string; name: string; sub: string; aliases?: string[]; questions: Question[]; subCategories2?: any[] }[] = [];

                    const selNorm = selectedPrepSubject.trim().toLowerCase();
                    const isQbView =
                      isQuestionBankActive ||
                      (!isProSectionActive && isQuestionBankTarget(selNorm));

                    const searchAliasMap: Record<string, string> = {
                      bangla: "prep-bangla",
                      english: "prep-english",
                      math: "prep-math",
                      science: "prep-science",
                      gk: "prep-gk",
                      ict: "prep-ict"
                    };
                    const aliasedNorm = searchAliasMap[selNorm] || selNorm;

                    if (isQbView) {
                      subSubjectsList = [...qbSubjectsList]
                        .sort((a, b) => (a.serial || 999) - (b.serial || 999))
                        .map(sub => ({
                          id: sub.id,
                          name: sub.name,
                          sub: sub.sub || "বিগত সালের প্রশ্নপত্র ও অনুশীলন",
                          aliases: sub.aliases || [],
                          questions: QUIZ_QUESTIONS,
                          subCategories2: sub.subCategories2 || []
                        }));
                    } else {
                      const dbMatch = prepSubjectsList.find((s: any) => 
                        s.name?.trim().toLowerCase() === selNorm || 
                        (s.bnName && s.bnName.trim().toLowerCase() === selNorm) || 
                        s.id?.trim().toLowerCase() === selNorm ||
                        s.id?.trim().toLowerCase() === aliasedNorm
                      ) || (proSectionList || []).filter((s) => s.id !== "pro-question-bank" && s.name?.trim() !== "প্রশ্ন ব্যাংক").find((s: any) => 
                        s.name?.trim().toLowerCase() === selNorm || 
                        s.id?.trim().toLowerCase() === selNorm
                      ) || (DEFAULT_PRO_SECTION || []).filter((s) => s.id !== "pro-question-bank" && s.name?.trim() !== "প্রশ্ন ব্যাংক").find((s: any) => 
                        s.name?.trim().toLowerCase() === selNorm || 
                        s.id?.trim().toLowerCase() === selNorm
                      );

                      if (dbMatch && dbMatch.subSubjects && dbMatch.subSubjects.length > 0) {
                        subSubjectsList = dbMatch.subSubjects.map(sub => ({
                          id: sub.id,
                          name: sub.name,
                          sub: sub.sub || "অধ্যায় ভিত্তিক প্রস্তুতি",
                          aliases: sub.aliases || [],
                          questions: QUIZ_QUESTIONS,
                          subCategories2: sub.subCategories2 || []
                        }));
                      } else {
                        const DEFAULT_SUB_SUBJECTS_MAP: Record<string, { name: string; sub: string }[]> = {
                          "বাংলা": [
                            { name: "বাংলা সাহিত্য", sub: "প্রাচীন, মধ্য ও আধুনিক যুগ" },
                            { name: "বাংলা ব্যাকরণ", sub: "শব্দ, বাক্য, কারক ও সমাস" }
                          ],
                          "english": [
                            { name: "English Literature", sub: "Authors, Quotations & Periods" },
                            { name: "English Grammar", sub: "Parts of Speech, Tenses & Idioms" }
                          ],
                          "গণিত": [
                            { name: "পাটিগণিত", sub: "ঐকিক নিয়ম, শতকরা ও লাভ-ক্ষতি" },
                            { name: "বীজগণিত", sub: "সূচক, লগারিদম ও সমীকরণ" },
                            { name: "জ্যামিতি", sub: "রেখা, কোণ, ত্রিভুজ ও বৃত্ত" },
                            { name: "ত্রিকোণমিতি", sub: "ত্রিকোণমিতিক অনুপাত ও দূরত্ব-উচ্চতা" }
                          ],
                          "সাধারণ জ্ঞান": [
                            { name: "বাংলাদেশ বিষয়াবলী", sub: "ইতিহাস, সংবিধান ও অর্থনীতি" },
                            { name: "আন্তর্জাতিক বিষয়াবলী", sub: "বৈশ্বিক রাজনীতি, সংস্থা ও চুক্তি" }
                          ],
                          "প্রযুক্তি": [
                            { name: "কম্পিউটার প্রযুক্তি", sub: "হার্ডওয়্যার, সফটওয়্যার ও ডাটাবেস" },
                            { name: "তথ্য প্রযুক্তি & ইন্টারনেট", sub: "নেটওয়ার্কিং, সাইবার সিকিউরিটি ও আইসিটি" }
                          ],
                          "সাধারণ বিজ্ঞান": [
                            { name: "ভৌত বিজ্ঞান", sub: "পদার্থ ও রসায়ন" },
                            { name: "জীববিজ্ঞান", sub: "উদ্ভিদ ও প্রাণী বিজ্ঞান" },
                            { name: "আধুনিক বিজ্ঞান", sub: "মহাকাশ, তথ্য ও দৈনন্দিন বিজ্ঞান" }
                          ],
                          "ভূগোল": [
                            { name: "বাংলাদেশ ও আঞ্চলিক ভূগোল", sub: "ভূ-প্রকৃতি, জলবায়ু ও মানচিত্র" },
                            { name: "পরিবেশ ও দুর্যোগ ব্যবস্থাপনা", sub: "পরিবেশ দূষণ ও প্রাকৃতিক দুর্যোগ" }
                          ],
                          "মানসিক দক্ষতা": [
                            { name: "ভাষাগত ও গাণিতিক যুক্তি", sub: "সিরিজ, কোডিং ও সম্পর্ক" },
                            { name: "স্থানসংক্রান্ত ও স্থানাঙ্ক যুক্তি", sub: "দিক নির্ণয়, দর্পণ প্রতিফলন ও চিত্র" }
                          ],
                          "নৈতিকতা ও সুশাসন": [
                            { name: "মূল্যবোধ ও নৈতিকতা", sub: "মানবিক মূল্যবোধ ও সামাজিক নীতি" },
                            { name: "সুশাসন", sub: "সুশাসনের উপাদান, রাষ্ট্র ও নাগরিক" }
                          ]
                        };

                        const subjKey = Object.keys(DEFAULT_SUB_SUBJECTS_MAP).find(k => 
                          k.toLowerCase() === selectedPrepSubject.toLowerCase() ||
                          selectedPrepSubject.toLowerCase().includes(k.toLowerCase()) ||
                          k.toLowerCase().includes(selectedPrepSubject.toLowerCase())
                        );

                        if (subjKey && DEFAULT_SUB_SUBJECTS_MAP[subjKey]) {
                          subSubjectsList = DEFAULT_SUB_SUBJECTS_MAP[subjKey].map(sub => ({
                            name: sub.name,
                            sub: sub.sub,
                            questions: QUIZ_QUESTIONS,
                            subCategories2: []
                          }));
                        }
                      }
                    }

                    if (subSubjectsList.length === 0) {
                      const targetLow = selectedPrepSubject.trim().toLowerCase();
                      const matchedProObj =
                        !isQbView
                          ? (allProSectionData || []).find(
                              (s: any) =>
                                s.name?.toLowerCase() === targetLow ||
                                s.id?.toLowerCase() === targetLow
                            ) ||
                            (DEFAULT_PRO_SECTION || []).filter((s) => s.id !== "pro-question-bank").find(
                              (s: any) =>
                                s.name?.toLowerCase() === targetLow ||
                                s.id?.toLowerCase() === targetLow
                            )
                          : null;
                      const matchedPrepObj = allPrepSubjectsData.find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === targetLow ||
                          (s.bnName && s.bnName.trim().toLowerCase() === targetLow) ||
                          (s.enName && s.enName.trim().toLowerCase() === targetLow) ||
                          (s.id && s.id.trim().toLowerCase() === targetLow) ||
                          (s.id && s.id.trim().toLowerCase() === aliasedNorm)
                      );

                      const validKeys = new Set<string>(
                        [
                          targetLow,
                          aliasedNorm,
                          matchedProObj?.id?.trim().toLowerCase(),
                          matchedProObj?.name?.trim().toLowerCase(),
                          matchedProObj?.id === "pro-job-solution" ? "job_solution" : "",
                          (matchedPrepObj as any)?.id?.trim().toLowerCase(),
                          matchedPrepObj?.name?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.bnName?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.enName?.trim().toLowerCase()
                        ].filter(Boolean) as string[]
                      );

                      const isQbParent = isQbView || isQuestionBankTarget(targetLow);

                      const matchingPapers = examPapers.filter(p => {
                        const pCat = (p.categoryType || "").trim().toLowerCase();
                        const pCourse = (p.course || "").trim().toLowerCase();
                        if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;

                        if (isQbParent) {
                          if (!isQuestionBankPaper(p)) return false;
                          if (!validKeys.has(pCourse) && pCat !== "question_bank") return false;
                        } else if (isCurrentSubjectProFeature) {
                          if (isQuestionBankPaper(p) || pCat !== "pro_feature") return false;
                          if (!validKeys.has(pCourse)) return false;
                        } else {
                          if (isQuestionBankPaper(p) || pCat !== "prep_hub") return false;
                          if (!validKeys.has(pCourse)) return false;
                        }

                        const rawSub = (p.subSubject || "").trim().toLowerCase();
                        const hasSpecificSubSubject =
                          rawSub !== "" &&
                          rawSub !== "none" &&
                          rawSub !== "all" &&
                          rawSub !== "all subjects" &&
                          !validKeys.has(rawSub);
                        if (hasSpecificSubSubject) return false;

                        return true;
                      });

                      if (isQbParent) {
                        const qbSorted = sortQuestionBankPapers(matchingPapers);
                        if (qbSorted.length === 0) {
                          return (
                            <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                              <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                                <Database className="w-6 h-6" />
                              </div>
                              <h3 className="text-sm sm:text-base font-black text-slate-800">
                                {selectedPrepSubject}
                              </h3>
                              <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                                এই সেকশনে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-3">
                            {qbSorted.map((paper) => {
                              const qCount = paper.questionCount || paper.questions?.length || 0;
                              const durationMins = Math.max(1, Math.round((paper.totalDurationSeconds || qCount * 36) / 60));
                              const dateInfo = parseQuestionBankDateInfo(paper);
                              const displayDate = dateInfo.year > 0
                                ? formatQuestionBankDisplayDate(dateInfo.year, dateInfo.month > 0 ? dateInfo.month : undefined)
                                : (paper.examDate || "");

                                return (
                                  <div
                                    key={paper.id}
                                    onClick={() => handleOpenViewPaper(paper)}
                                    className="bg-white border-[1.5px] border-blue-300/85 hover:border-[#129AE8] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(18, 154, 232,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(18, 154, 232,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                                  >
                                    <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#129AE8] transition-colors">
                                      <MathRenderer content={paper.title} />
                                    </h4>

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

                      if (isCurrentSubjectProFeature) {
                        const proSorted = sortExamPapersForDisplay(matchingPapers);
                        if (proSorted.length === 0) {
                          return (
                            <div className="bg-white border border-purple-100/90 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto">
                                <Sparkles className="w-6 h-6" />
                              </div>
                              <h3 className="text-sm sm:text-base font-black text-slate-800">
                                {selectedPrepSubject}
                              </h3>
                              <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                                এই প্রো ফিচার সেকশনের বিশেষ কনটেন্ট ও প্রশ্নপত্র শীঘ্রই যুক্ত করা হবে।
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-3">
                            {proSorted.map((paper) => {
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

                      const prepRootSorted = [...matchingPapers].sort((a, b) => {
                        const tA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                        const tB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                        return tB - tA;
                      });

                      if (prepRootSorted.length === 0) {
                        return (
                          <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                            <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                              <BookOpen className="w-6 h-6" />
                            </div>
                            <h3 className="text-sm sm:text-base font-black text-slate-800">
                              {selectedPrepSubject}
                            </h3>
                            <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                              এই সেকশনে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-3">
                          {prepRootSorted.map((paper) => {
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

                    return subSubjectsList.map((sub, idx) => {
                      // Calculate count of specific exam papers for badge (strict parent & sub-subject match)
                      const selectedNorm = selectedPrepSubject.trim().toLowerCase();
                      const matchedProObj =
                        !isQbView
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
                      const matchedPrepObj = allPrepSubjectsData.find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          (s.bnName && s.bnName.trim().toLowerCase() === selectedNorm) ||
                          (s.enName && s.enName.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === aliasedNorm)
                      );
                      const validParentKeys = new Set<string>(
                        [
                          selectedNorm,
                          aliasedNorm,
                          matchedProObj?.id?.trim().toLowerCase(),
                          matchedProObj?.name?.trim().toLowerCase(),
                          matchedProObj?.id === "pro-job-solution" ? "job_solution" : "",
                          (matchedPrepObj as any)?.id?.trim().toLowerCase(),
                          matchedPrepObj?.name?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.bnName?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.enName?.trim().toLowerCase()
                        ].filter(Boolean) as string[]
                      );
                      const validSubKeys = collectSubSubjectMatchKeys(sub);

                      const isQbParent = isQbView || isQuestionBankTarget(selectedNorm);

                      const specificPapersCount = examPapers.filter(p => {
                        const pCat = (p.categoryType || "").trim().toLowerCase();
                        const pCourse = (p.course || "").trim().toLowerCase();
                        if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;

                        if (isQbParent) {
                          if (!isQuestionBankPaper(p)) return false;
                        } else if (isCurrentSubjectProFeature) {
                          if (isQuestionBankPaper(p) || pCat !== "pro_feature") return false;
                          if (!validParentKeys.has(pCourse)) return false;
                        } else {
                          if (isQuestionBankPaper(p) || pCat !== "prep_hub") return false;
                          if (!validParentKeys.has(pCourse)) return false;
                        }

                        const rawSub = (p.subSubject || "").trim().toLowerCase();
                        const effectiveSub =
                          rawSub && rawSub !== "none" && rawSub !== "all" && rawSub !== "all subjects"
                            ? rawSub
                            : (p.subject || "").trim().toLowerCase();
                        if (!effectiveSub || effectiveSub === "all subjects" || effectiveSub === "all" || effectiveSub === "none") return false;

                        return validSubKeys.has(effectiveSub);
                      }).length;

                      return (
                        <div 
                          key={idx}
                          onClick={() => {
                            setSelectedPrepSubSubject(sub);
                            setSelectedLevel3Topic(null);
                            setSelectedPrepExamTypeFilter(null);
                            setActiveExamSection(null);
                            setPreviousScreen("prep-sub");
                            setCurrentScreen("prep-sub-detail");
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className="bg-white border border-slate-100 hover:border-[#129AE8]/40 rounded-[2rem] p-4.5 shadow-xs cursor-pointer hover:shadow-md transition-all active:scale-[0.98] group space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-[#129AE8] group-hover:text-white transition-colors">
                                <BookOpen className="w-5.5 h-5.5 stroke-[2.2px]" />
                              </div>
                              <div className="text-left space-y-0.5 truncate">
                                <h5 className="text-base sm:text-lg font-black text-slate-800 leading-snug group-hover:text-[#129AE8] transition-colors truncate">
                                  {sub.name}
                                </h5>
                                <p className="text-[10px] font-bold text-slate-400 truncate">{sub.sub}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {specificPapersCount > 0 ? (
                                <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                                  {specificPapersCount}টি প্রশ্নপত্র
                                </span>
                              ) : (
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-400">
                                  ভেতরে দেখুন
                                </span>
                              )}
                              <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-blue-50 group-hover:text-[#129AE8] flex items-center justify-center text-slate-400 transition-colors">
                                <ChevronRight className="w-4 h-4 stroke-[2.5px]" />
                              </div>
                            </div>
                          </div>

                          {/* Level 3 Sub-Categories / Topics Badges */}
                          {sub.subCategories2 && sub.subCategories2.length > 0 && (
                            <div className="pt-2 border-t border-slate-100/80 flex flex-wrap items-center gap-1.5 text-left">
                              <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200/80 px-2 py-0.5 rounded-lg shrink-0">
                                {"\uD83C\uDFF7"}️ লেভেল ৩ ({sub.subCategories2.length}টি টপিক):
                              </span>
                              {sub.subCategories2.map((s2: any, s2Idx: number) => (
                                <span key={s2Idx} className="text-[10px] font-bold text-slate-700 bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-lg">
                                  {"\uD83D\uDD39"} {s2.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
  );
}
