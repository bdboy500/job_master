"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { X, ChevronRight, Search, ArrowLeft } from "lucide-react";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import { QUIZ_QUESTIONS } from "@/src/data";
import { isQuestionBankPaper } from "@/src/lib/exams";
import { questionMatchesSearch } from "@/src/lib/search_normalizer";
import { quizAudio } from "@/src/lib/audio";

export default function HomeSearchScreen() {
  const {
    allCoursesData,
    allPrepSubjectsData,
    desktopSearchQuery,
    examPapers,
    handleOpenTakeExam,
    previousScreen,
    requireWelcomeLogin,
    searchCategoryFilter,
    setActiveExamSection,
    setCourseOriginScreen,
    setCurrentScreen,
    setDesktopSearchQuery,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setPreviousScreen,
    setSearchCategoryFilter,
    setSelectedCourseDetail,
    setSelectedPrepSubject,
    shouldRestoreNextScrollRef,
    soundEnabled,
  } = useHomeContext();

            const query = desktopSearchQuery.toLowerCase().trim();

            // Filter 1: Exam Papers (excludes Question Bank papers)
            const matchedExams = examPapers.filter(p => 
              !isQuestionBankPaper(p) && (
                !query || 
                p.title.toLowerCase().includes(query) || 
                p.course.toLowerCase().includes(query) || 
                p.examType.toLowerCase().includes(query) ||
                (p.subject && p.subject.toLowerCase().includes(query)) ||
                (p.topic && p.topic.toLowerCase().includes(query))
              )
            );

            // Filter 2: Courses
            const matchedCourses = allCoursesData.filter(c => 
              !query || 
              c.title.toLowerCase().includes(query) || 
              c.desc.toLowerCase().includes(query) ||
              c.category.toLowerCase().includes(query)
            );

            // Filter 3: Subjects
            const allSubjects = [
              { name: "বাংলা ব্যাকরণ ও সাহিত্য", key: "bangla", icon: "\uD83D\uDCDA", color: "text-red-500 bg-red-50" },
              { name: "English Language & Literature", key: "english", icon: "\uD83C\uDF10", color: "text-blue-500 bg-blue-50" },
              { name: "গাণিতিক যুক্তি ও মানসিক দক্ষতা", key: "math", icon: "\uD83D\uDCD0", color: "text-emerald-500 bg-emerald-50" },
              { name: "সাধারণ বিজ্ঞান ও তথ্যপ্রযুক্তি", key: "science", icon: "\uD83E\uDDEA", color: "text-purple-500 bg-purple-50" },
              { name: "বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি", key: "gk", icon: "\uD83D\uDDFA️", color: "text-blue-600 bg-blue-50" },
              { name: "কম্পিউটার ও তথ্যপ্রযুক্তি", key: "ict", icon: "\uD83D\uDCBB", color: "text-indigo-500 bg-indigo-50" }
            ];
            const matchedSubjects = allSubjects.filter(s => 
              !query || s.name.toLowerCase().includes(query) || s.key.toLowerCase().includes(query)
            );

            // Filter 4: Questions Bank
            const matchedQuestions = QUIZ_QUESTIONS.filter(q => 
              !query || questionMatchesSearch(q, query)
            );

            return (
              <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in text-left pb-16">
                
                {/* Top Search Input Box */}
                <div className="bg-white border border-slate-200 rounded-3xl p-3 sm:p-4 shadow-sm space-y-3">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => {
                        shouldRestoreNextScrollRef.current = true;
                        setCurrentScreen(previousScreen || "home");
                        if (soundEnabled) quizAudio.playClick();
                      }}
                      className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
                      title="ফিরে যান"
                    >
                      <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
                    </button>

                    <div className="relative flex-1">
                      <input
                        type="text"
                        autoFocus
                        placeholder="পরীক্ষা, কোর্স, বিষয় বা প্রশ্ন খুঁজুন..."
                        value={desktopSearchQuery}
                        onChange={(e) => setDesktopSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-blue-600/20 rounded-2xl pl-10 pr-10 py-3 text-xs sm:text-sm font-bold text-slate-800 transition-all outline-none"
                      />
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      {desktopSearchQuery && (
                        <button 
                          onClick={() => setDesktopSearchQuery("")}
                          className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Category Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none">
                    {[
                      { id: "all", label: "সকল তথ্য" },
                      { id: "exams", label: `পরীক্ষা (${matchedExams.length})` },
                      { id: "courses", label: `কোর্স (${matchedCourses.length})` },
                      { id: "subjects", label: `বিষয় (${matchedSubjects.length})` },
                      { id: "questions", label: `প্রশ্ন ব্যাংক (${matchedQuestions.length})` }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSearchCategoryFilter(cat.id as any);
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black tracking-wide shrink-0 transition-all cursor-pointer ${
                          searchCategoryFilter === cat.id
                            ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Suggested Hot Search Keywords if query empty */}
                {!query && (
                  <div className="bg-blue-50/60 border border-blue-100 rounded-3xl p-4 space-y-2.5">
                    <span className="text-[10px] font-black text-[#129AE8] uppercase tracking-wider block">{"\uD83D\uDD25"} জনপ্রিয় বিষয়গুলো খুঁজুন</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "বিসিএস প্রিলি",
                        "ব্যাংক নিয়োগ স্পেশাল",
                        "প্রাথমিক শিক্ষক নিয়োগ",
                        "গণিত স্পেশাল",
                        "বাংলা ব্যাকরণ",
                        "ইংরেজি গ্রামার",
                        "সাধারণ জ্ঞান বাংলাদেশ",
                        "NTRCA শিক্ষক নিবন্ধন"
                      ].map((tag) => (
                        <button
                          key={tag}
                          onClick={() => {
                            setDesktopSearchQuery(tag);
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className="bg-white hover:bg-blue-100 border border-blue-200/60 text-slate-700 hover:text-[#129AE8] px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* SEARCH RESULTS LISTING */}
                <div className="space-y-6">

                  {/* 1. EXAM PAPERS RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "exams") && matchedExams.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center justify-between">
                        <span>{"\uD83D\uDCCB"} প্রশ্নপত্র ও পরীক্ষা ({matchedExams.length})</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchedExams.slice(0, 6).map((paper) => (
                          <div
                            key={paper.id}
                            onClick={() => {
                              handleOpenTakeExam(paper);
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
                          >
                            <div className="space-y-1">
                              <span className="text-[9px] font-black uppercase text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded">
                                {paper.course.toUpperCase()} • {paper.examType}
                              </span>
                              <h5 className="font-extrabold text-xs sm:text-sm text-slate-800 group-hover:text-[#129AE8] transition-colors leading-snug">
                                <MathRenderer content={paper.title} />
                              </h5>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold text-slate-500">
                                <span>{paper.questionCount} টি প্রশ্ন</span>
                                <span>•</span>
                                <span>{Math.max(1, Math.ceil((paper.totalDurationSeconds || (paper.questionCount || 10) * 36) / 60))} মিনিট</span>
                                {paper.topic && paper.topic.trim() !== "" && (
                                  <>
                                    <span>•</span>
                                    <span className="text-slate-600 font-semibold">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                    </span>
                                  </>
                                )}
                              </div>
                              <span className="text-[11px] text-[#129AE8] font-black flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
                                পরীক্ষা দিন <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. COURSES RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "courses") && matchedCourses.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                        {"\uD83C\uDF93"} কোর্স ও প্রোগ্রাম ({matchedCourses.length})
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchedCourses.map((course) => (
                          <div
                            key={course.id}
                            onClick={() => {
                              setIsQuestionBankActive(false);
                              setIsProSectionActive(false);
                              setSelectedCourseDetail(course);
                              setActiveExamSection(null);
                              setCourseOriginScreen("search");
                              setPreviousScreen("search");
                              setCurrentScreen("course-detail");
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3 group"
                          >
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black text-lg shrink-0">
                              {"\uD83C\uDF93"}
                            </div>
                            <div className="space-y-0.5 flex-1 min-w-0">
                              <h5 className="font-extrabold text-base sm:text-lg text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                                {course.title}
                              </h5>
                              <p className="text-[10px] text-slate-400 font-medium truncate">
                                {course.desc}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. SUBJECTS RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "subjects") && matchedSubjects.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                        {"\uD83D\uDCDA"} প্রস্তুতি বিষয়সমূহ ({matchedSubjects.length})
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchedSubjects.map((sub) => (
                          <div
                            key={sub.key}
                            onClick={() => {
                              const kLow = sub.key.trim().toLowerCase();
                              const keyToId: Record<string, string> = {
                                bangla: "prep-bangla",
                                english: "prep-english",
                                math: "prep-math",
                                science: "prep-science",
                                gk: "prep-gk",
                                ict: "prep-ict"
                              };
                              const targetPrepId = keyToId[kLow] || kLow;
                              const matchedPrep = allPrepSubjectsData.find(
                                (s: any) =>
                                  s.id?.toLowerCase() === targetPrepId ||
                                  s.name?.toLowerCase() === kLow ||
                                  (s.bnName && s.bnName.toLowerCase() === kLow)
                              );
                              if (!requireWelcomeLogin()) return;
                              setSelectedCourseDetail(null);
                              setIsQuestionBankActive(false);
                              setIsProSectionActive(false);
                              setSelectedPrepSubject((matchedPrep?.name || sub.key) as any);
                              setPreviousScreen("search");
                              setCurrentScreen("prep-sub");
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center justify-between group"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xl p-2 rounded-xl bg-slate-50">{sub.icon}</span>
                              <span className="font-extrabold text-base sm:text-lg text-slate-800 group-hover:text-emerald-600 transition-colors">
                                {sub.name}
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. QUESTIONS BANK RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "questions") && matchedQuestions.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                        ❓ প্রশ্ন ব্যাংক ম্যাচিং ({matchedQuestions.length})
                      </h4>
                      <div className="space-y-3">
                        {matchedQuestions.slice(0, 10).map((q, idx) => (
                          <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <h5 className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                                  <span className="font-black text-[#129AE8] mr-1.5">{idx + 1}.</span>
                                  <MathRenderer content={q.question} />
                                </h5>
                                <QuestionMedia media={(q as any).questionImage || (q as any).question_image} variant="question" />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {q.options.map((opt, oIdx) => (
                                <div 
                                  key={oIdx} 
                                  className={`p-2 rounded-xl border text-[11px] font-semibold flex items-start gap-1.5 ${
                                    oIdx === q.correctIndex 
                                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-extrabold" 
                                      : "bg-slate-50 border-slate-100 text-slate-600"
                                  }`}
                                >
                                  <span className="w-4 h-4 rounded-full bg-slate-200/80 text-[9px] flex items-center justify-center font-bold text-slate-600 shrink-0 mt-0.5">
                                    {String.fromCharCode(2453 + oIdx)}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    {opt && opt.trim() !== "" && <MathRenderer content={opt} />}
                                    <QuestionMedia media={(q as any).optionImages?.[oIdx] || (q as any).option_images?.[oIdx]} variant="option" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* NO RESULTS FOUND STATE */}
                  {query && matchedExams.length === 0 && matchedCourses.length === 0 && matchedSubjects.length === 0 && matchedQuestions.length === 0 && (
                    <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-3">
                      <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto text-2xl">
                        {"\uD83D\uDD0D"}
                      </div>
                      <h4 className="font-black text-slate-800 text-sm sm:text-base">কোনো ফলাফল পাওয়া যায়নি</h4>
                      <p className="text-xs text-slate-400 max-w-xs mx-auto">
                        "{query}" সম্পর্কিত কোনো তথ্য পাওয়া যায়নি। অনুগ্রহ করে অন্য কীওয়ার্ড দিয়ে চেষ্টা করুন।
                      </p>
                    </div>
                  )}

                </div>

              </div>
            );
}
