"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import MathRenderer from "@/src/components/MathRenderer";
import { Users, Search, BookOpen, Plus, Trash2, Check, CheckSquare, X, Database, Compass, FileText, Pencil, Filter, Sparkles, RefreshCw, Archive, Calendar, RotateCcw } from "lucide-react";
import { fetchExamPapersFromDb, getExamStatus, toBanglaDigits, fetchExamParticipantCountsFromDb } from "@/src/lib/exams";
import QuestionMedia from "@/src/components/QuestionMedia";
import { formatDisplayDate, formatAdminExamDateTime, getNowLocalDateTimeStr, getTodayEndDateTimeStr, AdminSplitDateTimePicker } from "@/src/components/admin/admin_helpers";

export default function AdminExamPapersTab() {
  const {
    SUBJECTS,
    SUB_SUBJECTS_MAP,
    coursesList,
    editingPaperId,
    examPaperBuilderRef,
    examPaperDisplayLimit,
    examParticipantCounts,
    filterPaperCategory,
    filterPaperCourse,
    filterPaperSearch,
    filterPaperStatus,
    filterPaperSubSubject,
    getAdminSubOptions,
    handleAddQuestionToPaper,
    handleAutoFillQuestions,
    handleDeleteExamPaper,
    handleEditExamPaper,
    handlePublishExamPaper,
    handleRemoveQuestionFromPaper,
    handleResetAllPaperQuestions,
    handleSelectAllAvailableQuestions,
    handleToggleArchiveExamPaper,
    handleViewExamPaperDetails,
    isSyncingPapers,
    loadPaperQuestionsFromDb,
    paperAvailableQuestions,
    paperCategoryType,
    paperCourse,
    paperEndDateTime,
    paperExamNumber,
    paperExamType,
    paperHasFetched,
    paperLoadingQuestions,
    paperQuestions,
    paperQuestionsCacheRef,
    paperSearchQuery,
    paperSearchSubjects,
    paperStartDateTime,
    paperStatus,
    paperSubSubject,
    paperTargetCount,
    paperTitle,
    paperTopic,
    prepSubjectsList,
    regularExamPapers,
    resetExamPaperForm,
    resolveAdminCourseId,
    resolveAdminSubOptionId,
    setExamPaperDisplayLimit,
    setExamPapers,
    setExamParticipantCounts,
    setFilterPaperCategory,
    setFilterPaperCourse,
    setFilterPaperSearch,
    setFilterPaperStatus,
    setFilterPaperSubSubject,
    setIsSyncingPapers,
    setPaperCategoryType,
    setPaperCourse,
    setPaperDate,
    setPaperEndDateTime,
    setPaperExamNumber,
    setPaperExamType,
    setPaperSearchQuery,
    setPaperSearchSubjects,
    setPaperStartDateTime,
    setPaperStatus,
    setPaperSubSubject,
    setPaperTargetCount,
    setPaperTitle,
    setPaperTopic,
    togglePaperSearchSubject,
    triggerNotification,
  } = useAdminContext();

  return (
            <div className="space-y-6 animate-fade-in text-left">
              
              {/* Paper Builder Form Card */}
              <div ref={examPaperBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-6 scroll-mt-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        {editingPaperId ? "প্রশ্ন পত্র এডিট করুন" : "নতুন প্রশ্ন সেট / প্রশ্ন পত্র তৈরি করুন"}
                      </h3>
                    </div>
                  </div>

                  {editingPaperId && (
                    <button
                      type="button"
                      onClick={() => resetExamPaperForm()}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                    >
                      বাতিল করুন
                    </button>
                  )}
                </div>

                <form onSubmit={handlePublishExamPaper} className="space-y-6">
                  {/* Mode Selector: Our Course vs Weekly Model Test (Prep Hub moved to its own section) */}
                  <div className="p-4 bg-blue-50/60 border border-blue-200/80 rounded-2xl space-y-2">
                    <label className="text-[11px] font-black text-slate-700 uppercase block">
                      প্রশ্নপত্র তৈরির সেকশন সিলেক্ট করুন (Target Section) *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPaperCategoryType("our_course");
                          if (paperSearchSubjects.includes("All")) setPaperSearchSubjects(["All"]);
                          const nextCourse = resolveAdminCourseId("our_course", paperCourse);
                          setPaperCourse(nextCourse);
                          setPaperSubSubject(resolveAdminSubOptionId("our_course", nextCourse, paperSubSubject));
                        }}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          paperCategoryType === "our_course"
                            ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Compass className="w-4 h-4 shrink-0" />
                        <span>আওয়ার কোর্স (Our Courses)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaperCategoryType("weekly_model_test");
                          setPaperExamType("weekly");
                          if (paperSearchSubjects.length === 0) setPaperSearchSubjects(["All"]);
                        }}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          paperCategoryType === "weekly_model_test"
                            ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span>Weekly Model Test</span>
                      </button>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-4">
                    {/* 1. Exam Title */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        {paperCategoryType === "weekly_model_test"
                          ? "১. পরীক্ষার নাম (Exam Title - ঐচ্ছিক)"
                          : "১. পরীক্ষার নাম (Exam Title) *"}
                      </label>
                      <input 
                        type="text"
                        placeholder={
                          paperCategoryType === "weekly_model_test"
                            ? "যেমন: সাপ্তাহিক মডেল টেস্ট - ০১ (খালি রাখলে অটো নাম হবে)"
                            : "যেমন: Live MCQ ফ্রি সাপ্তাহিক ফুল মডেল টেস্ট: বিসিএস"
                        }
                        value={paperTitle}
                        onChange={(e) => setPaperTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required={paperCategoryType !== "weekly_model_test"}
                      />
                    </div>

                    {/* 2. Exam Number & Topic */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          ২. পরীক্ষা নং (ঐচ্ছিক)
                        </label>
                        <input
                          type="text"
                          placeholder="যেমন: ৮"
                          value={paperExamNumber}
                          onChange={(e) => setPaperExamNumber(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        />
                        {paperExamNumber.trim() !== "" && (
                          <p className="text-[11px] font-bold text-[#129AE8] pl-1">
                            ইউজার সাইটে দেখাবে: পরীক্ষা নং- {paperExamNumber.trim()}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          {paperCategoryType === "weekly_model_test"
                            ? "টপিক (Topic - ঐচ্ছিক)"
                            : "টপিক / বিষয় বিবরণ (Topic)"}
                        </label>
                        <input 
                          type="text"
                          placeholder={
                            paperCategoryType === "weekly_model_test"
                              ? 'যেমন: বাংলা, ইংরেজি ও সাধারণ জ্ঞান (খালি রাখলে কার্ডে "টপিক:" দেখাবে না)'
                              : 'যেমন: "Award Mania" এর জন্য প্রযোজ্য'
                          }
                          value={paperTopic}
                          onChange={(e) => setPaperTopic(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        />
                      </div>
                    </div>

                    {/* 3. Target Section Selection (Hidden for Weekly Model Test) */}
                    {paperCategoryType === "weekly_model_test" ? null : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            ৩. কোর্স / ক্যাটাগরি (Course) *
                          </label>
                          <select
                            value={paperCourse}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPaperCourse(val);
                              const list = getAdminSubOptions("our_course", val);
                              setPaperSubSubject(list.length > 0 ? list[0].id : "");
                            }}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 cursor-pointer"
                          >
                            {coursesList.map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>

                        {(() => {
                          const list = getAdminSubOptions("our_course", paperCourse);
                          const hasSubs = list.length > 0;

                          return (
                            <div className="space-y-1.5 animate-fade-in">
                              <label className={`text-[11px] font-extrabold uppercase block pl-1 ${
                                hasSubs ? "text-[#129AE8]" : "text-slate-400"
                              }`}>
                                ৩.১ বিষয় পেপার / সাব-ক্যাটাগরি (Sub-Subject / Paper) {hasSubs ? "*" : "(প্রযোজ্য নয়)"}
                              </label>
                              <select
                                value={hasSubs ? paperSubSubject : ""}
                                disabled={!hasSubs}
                                onChange={(e) => setPaperSubSubject(e.target.value)}
                                className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all ${
                                  hasSubs
                                    ? "bg-blue-50/50 border border-blue-200/90 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 text-slate-800 cursor-pointer"
                                    : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                                }`}
                                required={hasSubs}
                              >
                                {hasSubs ? (
                                  list.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                  ))
                                ) : (
                                  <option value="">কোনো সাব-সাবজেক্ট নেই (সরাসরি যুক্ত হবে)</option>
                                )}
                              </select>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* 4. Status (Exam Type removed; defaults to model_test/weekly on save) */}
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ৪. পরীক্ষার স্ট্যাটাস (Status) *
                      </label>
                      <select
                        value={paperStatus}
                        onChange={(e) => {
                          const newStatus = e.target.value as any;
                          setPaperStatus(newStatus);
                          if (newStatus === "Live") {
                            const nowLocal = getNowLocalDateTimeStr();
                            const todayEnd = getTodayEndDateTimeStr();
                            setPaperStartDateTime(nowLocal);
                            setPaperEndDateTime(todayEnd);
                            setPaperDate(formatDisplayDate(nowLocal));
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none text-slate-800 cursor-pointer"
                      >
                        <option value="Upcoming">Upcoming (আসন্ন)</option>
                        <option value="Live">Live (লাইভ)</option>
                        <option value="Archive">Archive (আর্কাইভ)</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2.5: START & END DATE & TIME PICKER (CALENDAR) - Dynamic for Live, Upcoming & Archive */}
                  <div className="p-4 bg-purple-50/60 border border-purple-100 rounded-2xl space-y-3.5">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <span>📅</span> <span>পরীক্ষার সময়কাল নির্ধারণ (Start & End Date/Time Calendar) *</span>
                      </label>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        paperStatus === "Live" 
                          ? "text-emerald-700 bg-emerald-100" 
                          : paperStatus === "Archive"
                          ? "text-slate-700 bg-slate-200"
                          : "text-purple-700 bg-purple-100"
                      }`}>
                        {paperStatus === "Live" 
                          ? "🔴 লাইভ পরীক্ষার সময়সূচি" 
                          : paperStatus === "Archive"
                          ? "📁 আর্কাইভ পরীক্ষার তারিখ"
                          : "⏳ আসন্ন পরীক্ষার সময়সূচি"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          পরীক্ষা শুরুর সময় (Start Date & Time)
                        </label>
                        <AdminSplitDateTimePicker
                          value={paperStartDateTime}
                          defaultHour={0}
                          defaultMinute={0}
                          onChange={(val) => {
                            setPaperStartDateTime(val);
                            if (val) {
                              setPaperDate(formatDisplayDate(val));
                            }
                          }}
                        />
                        <p className="text-[10px] font-bold text-slate-500 pl-1 pt-0.5">
                          * ২৪ ঘণ্টা ফরম্যাটে সিলেক্ট করুন (যেমন 0 ঘণ্টা 1 মিনিট = রাত ১২:০১ AM)।
                        </p>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          কখন শেষ হবে (End Date & Time)
                        </label>
                        <AdminSplitDateTimePicker
                          value={paperEndDateTime}
                          defaultHour={23}
                          defaultMinute={59}
                          onChange={(val) => setPaperEndDateTime(val)}
                        />
                        <p className="text-[10px] font-bold text-purple-700 pl-1 pt-0.5">
                          * শেষের সময় পার হয়ে গেলে পরীক্ষাটি স্বয়ংক্রিয়ভাবে আর্কাইভে চলে যাবে।
                        </p>
                      </div>
                    </div>

                    {/* Calculated Live Status Banner */}
                    {paperStartDateTime && paperEndDateTime && (
                      <div className="pt-2 border-t border-purple-100/80 flex items-center justify-between text-xs font-bold flex-wrap gap-2">
                        <span className="text-slate-600">নির্ধারিত সময়সূচি অনুযায়ী বর্তমান অবস্থা:</span>
                        {(() => {
                          const now = new Date();
                          const start = new Date(paperStartDateTime);
                          const end = new Date(paperEndDateTime);
                          if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                            return <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-extrabold">তারিখ অসম্পূর্ণ</span>;
                          }
                          if (now < start) {
                            return (
                              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                                ⏳ Upcoming (বর্তমান সময় শুরুর আগের - আসন্ন পরীক্ষা)
                              </span>
                            );
                          } else if (now >= start && now <= end) {
                            return (
                              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                                🔴 Live (বর্তমান সময় এই টাইমের মধ্যে - পরীক্ষা লাইভ চলছে)
                              </span>
                            );
                          } else {
                            return (
                              <span className="bg-slate-200 text-slate-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                                📁 Archive (শেষের ডেট পার হয়ে গেছে - আর্কাইভে রয়েছে)
                              </span>
                            );
                          }
                        })()}
                      </div>
                    )}
                  </div>

                  {/* Row 3: Target Question Count & Timer Calc */}
                  <div className="p-4 bg-blue-50/50 border border-blue-100/80 rounded-2xl space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-[#129AE8]" />
                        <span>৬. প্রতি সেটে কতটি প্রশ্ন থাকবে (Question Capacity):</span>
                      </label>
                      
                      <div className="flex items-center gap-1.5">
                        {[10, 20, 50, 100, 200].map(cnt => (
                          <button
                            type="button"
                            key={cnt}
                            onClick={() => {
                              setPaperTargetCount(cnt);
                              if (paperHasFetched) {
                                paperQuestionsCacheRef.current.clear();
                                loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true, cnt);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                              paperTargetCount === cnt
                                ? "bg-[#129AE8] text-white shadow-sm"
                                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {cnt} টি
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="text-[11px] font-bold text-slate-600 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-blue-100/60">
                      <span>
                        মোট সিলেক্টেড প্রশ্ন: <strong className="text-[#129AE8]">{paperQuestions.length} / {paperTargetCount}</strong> টি
                      </span>
                      <span>
                        পরীক্ষার সময় নির্ধারণ: <strong className="text-slate-800">{paperQuestions.length * 36} সেকেন্ড</strong> ({Math.floor((paperQuestions.length * 36) / 60)} মিনিট {(paperQuestions.length * 36) % 60} সেকেন্ড @ ৩৬ সেকেন্ড/প্রশ্ন)
                      </span>
                    </div>
                  </div>

                  {/* Row 4: Search & Select Questions from Server Bank */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-purple-600" />
                        <span>৭. সার্ভার প্রশ্ন ব্যাংক থেকে সার্চ ও প্রশ্ন যোগ করুন:</span>
                      </h4>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            paperQuestionsCacheRef.current.clear();
                            loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true, paperTargetCount);
                          }}
                          disabled={paperLoadingQuestions}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${paperLoadingQuestions ? "animate-spin" : ""}`} />
                          <span>{paperLoadingQuestions ? "লোড হচ্ছে..." : "🔍 প্রশ্ন লোড করুন"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleAutoFillQuestions}
                          disabled={paperLoadingQuestions}
                          className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                          <span>অটো সিলেক্ট / র‍্যান্ডম ফিল (Auto Fill)</span>
                        </button>
                      </div>
                    </div>

                    {/* Filter controls & Multi-subject Selection Chips */}
                    <div className="space-y-2">
                      <input 
                        type="text"
                        placeholder="প্রশ্ন, গণিত সমীকরণ বা কীওয়ার্ড দিয়ে খুঁজুন (যেমন: x/y, 2y/x, a+b=12)..."
                        value={paperSearchQuery}
                        onChange={(e) => setPaperSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#129AE8]"
                      />

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pl-0.5">
                          <span>বিষয় ফিল্টার (একাধিক সাবজেক্ট সিলেক্ট করা যাবে):</span>
                          <span className="text-[#129AE8] font-extrabold">
                            {paperSearchSubjects.includes("All") 
                              ? "সকল বিষয় (All)" 
                              : `সিলেক্টেড: ${paperSearchSubjects.length} টি বিষয়`}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200/80 rounded-2xl max-h-32 overflow-y-auto">
                          <button
                            type="button"
                            onClick={() => togglePaperSearchSubject("All")}
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer ${
                              paperSearchSubjects.includes("All")
                                 ? "bg-purple-600 text-white shadow-2xs"
                                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            🌐 সকল বিষয় (All)
                          </button>

                          {SUBJECTS
                            .filter(s => paperExamType === "special" || s !== "BCS Health Question")
                            .map(s => {
                              const isSelected = !paperSearchSubjects.includes("All") && paperSearchSubjects.includes(s);
                              return (
                                <button
                                  type="button"
                                  key={s}
                                  onClick={() => togglePaperSearchSubject(s)}
                                  className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                                    isSelected
                                      ? "bg-[#129AE8] text-white shadow-2xs"
                                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                  <span>{s}</span>
                                </button>
                              );
                            })
                          }
                        </div>
                      </div>

                      {/* সিলেক্ট অল অপশন (সব প্রশ্ন এক ক্লিকে যুক্ত করার বার) */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-gradient-to-r from-purple-50 via-purple-50/60 to-blue-50/50 border border-purple-200/90 rounded-2xl shadow-xs">
                        <div className="flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-purple-700 shrink-0" />
                          <span className="text-xs font-extrabold text-slate-800">
                            লোডকৃত প্রশ্ন: <span className="text-purple-700 font-black">{paperAvailableQuestions.length}</span> টি
                            {paperAvailableQuestions.length > 0 && (
                              <span className="text-[11px] text-slate-500 font-bold ml-1.5">
                                (প্রশ্নপত্রে যুক্ত: {paperAvailableQuestions.filter(q => paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === q.question)).length} টি)
                              </span>
                            )}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleSelectAllAvailableQuestions}
                          disabled={paperAvailableQuestions.length === 0}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                        >
                          <CheckSquare className="w-4 h-4" />
                          <span>সিলেক্ট অল (সবগুলো প্রশ্ন এক ক্লিকে প্রশ্নপত্রে যোগ করুন)</span>
                        </button>
                      </div>
                    </div>

                    {/* Searched Results Box */}
                    <div className="max-h-96 overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50 p-2 space-y-2">
                      {paperLoadingQuestions ? (
                        <div className="p-6 text-center text-xs font-bold text-purple-600 flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>সার্ভার থেকে প্রশ্ন লোড করা হচ্ছে...</span>
                        </div>
                      ) : !paperHasFetched && paperAvailableQuestions.length === 0 ? (
                        <div className="p-5 bg-purple-50/60 border border-purple-100 rounded-xl text-center space-y-2">
                          <p className="text-xs font-bold text-slate-700">
                            বিষয় ফিল্টারে ক্লিক করুন অথবা 'প্রশ্ন লোড করুন' বাটনে ক্লিক করে প্রশ্ন দেখুন
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              paperQuestionsCacheRef.current.clear();
                              loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true, paperTargetCount);
                            }}
                            className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>🔍 প্রশ্ন লোড করুন</span>
                          </button>
                        </div>
                      ) : paperAvailableQuestions.length === 0 ? (
                        <div className="p-5 text-center text-xs font-bold text-slate-400">
                          সিলেক্টেড ফিল্টার বা সার্চে কোনো প্রশ্ন পাওয়া যায়নি।
                        </div>
                      ) : (
                        paperAvailableQuestions
                          .map((q, idx) => {
                            const isAdded = paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === q.question);
                            return (
                              <div key={q.id || idx} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-2xs hover:border-blue-200">
                                <div className="text-xs text-slate-800 font-semibold flex-1 flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[10px] font-extrabold text-[#129AE8] bg-blue-50 px-1.5 py-0.5 rounded mr-1 shrink-0">
                                    {q.subject || q.subjectName || "General"}
                                  </span>
                                  <span className="inline-block space-y-1">
                                    <MathRenderer content={q.question || q.questionText} />
                                    <QuestionMedia media={q.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleAddQuestionToPaper(q)}
                                  disabled={isAdded}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer shrink-0 ${
                                    isAdded
                                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                      : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                  }`}
                                >
                                  {isAdded ? "যোগ করা হয়েছে ✓" : "+ যোগ করুন"}
                                </button>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>

                  {/* Selected Questions List */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>৮. প্রশ্নপত্রে যুক্ত প্রশ্নসমূহ ({paperQuestions.length} টি):</span>
                      </h4>

                      {paperQuestions.length > 0 && !paperLoadingQuestions && (
                        <button
                          type="button"
                          onClick={handleResetAllPaperQuestions}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95"
                          title="সব যুক্ত প্রশ্ন একসাথে মুছুন"
                        >
                          <RotateCcw className="w-3.5 h-3.5 stroke-[2.4px]" />
                          <span>রিসেট করুন</span>
                        </button>
                      )}
                    </div>

                    {paperLoadingQuestions ? (
                      <div className="p-6 border-2 border-dashed border-purple-200 bg-purple-50/50 rounded-2xl text-center text-xs font-bold text-purple-700 flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                        <span>সংরক্ষিত প্রশ্নসমূহ লোড করা হচ্ছে...</span>
                      </div>
                    ) : paperQuestions.length === 0 ? (
                      <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs font-bold text-slate-400">
                        এখনো কোনো প্রশ্ন যোগ করা হয়নি! উপরের সার্চ বক্স থেকে অথবা "অটো সিলেক্ট" বাটনে ক্লিক করে প্রশ্ন যোগ করুন।
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {paperQuestions.map((pq, idx) => (
                          <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3 shadow-2xs">
                            <div className="text-xs text-slate-800 font-bold flex items-center gap-2">
                              <span className="w-5 h-5 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">
                                {idx + 1}
                              </span>
                              <div className="space-y-1">
                                <MathRenderer content={pq.question || pq.questionText} />
                                <QuestionMedia media={pq.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveQuestionFromPaper(idx)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all shrink-0 cursor-pointer"
                              title="প্রশ্নটি সরান"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      className="bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/10 cursor-pointer flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>{editingPaperId ? "প্রশ্ন পত্র আপডেট করুন" : "প্রশ্ন পত্র পাবলিশ করুন"}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Published Exam Papers Table / List */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#129AE8]" />
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      পাবলিশকৃত প্রশ্ন পত্রসমূহের তালিকা ({regularExamPapers.length} টি)
                    </h3>
                  </div>

                  {/* Top Actions: Sync from Server & Display Limit */}
                  <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={async () => {
                        setIsSyncingPapers(true);
                        try {
                          const [refreshed, counts] = await Promise.all([
                            fetchExamPapersFromDb(true),
                            fetchExamParticipantCountsFromDb(true),
                          ]);
                          setExamPapers(refreshed);
                          if (counts) setExamParticipantCounts(counts);
                          triggerNotification("success", `✅ সার্ভারের সাথে সফলভাবে সিঙ্ক্রোনাইজ হয়েছে! মোট ${refreshed.length} টি প্রশ্নপত্র সংরক্ষিত রয়েছে।`);
                        } catch (err) {
                          console.error("Sync error:", err);
                          triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
                        } finally {
                          setIsSyncingPapers(false);
                        }
                      }}
                      disabled={isSyncingPapers}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                      title="সার্ভার থেকে সর্বশেষ প্রশ্নপত্রের তালিকা রিফ্রেশ ও সিঙ্ক করুন"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingPapers ? "animate-spin" : ""}`} />
                      <span>{isSyncingPapers ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
                    </button>

                    {/* Display Limit Selector: 10 / 20 / 30 / 40 / 50 */}
                    <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      <span className="text-[10px] font-bold text-slate-500 px-1.5">দেখান:</span>
                      {[10, 20, 30, 40, 50].map((limit) => (
                        <button
                          key={limit}
                          type="button"
                          onClick={() => setExamPaperDisplayLimit(limit)}
                          className={`px-2 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                            examPaperDisplayLimit === limit
                              ? "bg-[#129AE8] text-white shadow-2xs"
                              : "text-slate-600 hover:bg-slate-200/60"
                          }`}
                        >
                          {limit}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* DYNAMIC FILTER CONTROLS BAR (Zero Server Load, 0 Extra Egress) */}
                <div className="bg-slate-50/90 border border-slate-200/70 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-slate-600" />
                      <span className="text-xs font-black text-slate-700">প্রশ্নপত্র ফিল্টার করুন:</span>
                    </div>

                    {(filterPaperCategory !== "all" || filterPaperCourse !== "all" || filterPaperSubSubject !== "all" || filterPaperStatus !== "all" || filterPaperSearch.trim() !== "") && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterPaperCategory("all");
                          setFilterPaperCourse("all");
                          setFilterPaperSubSubject("all");
                          setFilterPaperStatus("all");
                          setFilterPaperSearch("");
                        }}
                        className="text-[11px] font-extrabold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <X className="w-3 h-3" />
                        <span>ফিল্টার রিসেট</span>
                      </button>
                    )}
                  </div>

                  {/* Filter Selectors Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                    {/* 1. Category Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">ক্যাটাগরি / সেকশন:</label>
                      <select
                        value={filterPaperCategory}
                        onChange={(e) => {
                          setFilterPaperCategory(e.target.value as any);
                          setFilterPaperCourse("all");
                          setFilterPaperSubSubject("all");
                        }}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
                      >
                        <option value="all">সকল ক্যাটাগরি</option>
                        <option value="our_course">আওয়ার কোর্স (Our Course)</option>
                        <option value="weekly_model_test">সাপ্তাহিক মডেল টেস্ট (Weekly Model Test)</option>
                      </select>
                    </div>

                    {/* 2. Course / Subject Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">কোর্স / বিষয়:</label>
                      <select
                        value={filterPaperCourse}
                        onChange={(e) => {
                          setFilterPaperCourse(e.target.value);
                          setFilterPaperSubSubject("all");
                        }}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
                      >
                        <option value="all">সকল কোর্স ও বিষয়</option>
                        {(filterPaperCategory === "all" || filterPaperCategory === "our_course") && (
                          <optgroup label="── আওয়ার কোর্স ──">
                            {coursesList.map(c => (
                              <option key={c.id} value={c.id}>{c.name} ({c.title})</option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>

                    {/* 3. Sub-Subject / Topic Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">সাব-সাবজেক্ট / অধ্যায়:</label>
                      <select
                        value={filterPaperSubSubject}
                        onChange={(e) => setFilterPaperSubSubject(e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
                      >
                        <option value="all">সকল সাব-সাবজেক্ট</option>
                        {(() => {
                          if (filterPaperCourse !== "all") {
                            const subs = SUB_SUBJECTS_MAP[filterPaperCourse] || [];
                            return subs.filter(s => s.id !== "none").map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ));
                          }
                          // Collect all available sub-subjects across map
                          const allSubs: { id: string; name: string }[] = [];
                          const seen = new Set<string>();
                          (Object.values(SUB_SUBJECTS_MAP) as { id: string; name: string }[][]).forEach((items) => {
                            items.forEach((item) => {
                              if (item.id !== "none" && !seen.has(item.id)) {
                                seen.add(item.id);
                                allSubs.push(item);
                              }
                            });
                          });
                          return allSubs.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ));
                        })()}
                      </select>
                    </div>

                    {/* 4. Live / Status Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">স্ট্যাটাস:</label>
                      <select
                        value={filterPaperStatus}
                        onChange={(e) => setFilterPaperStatus(e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
                      >
                        <option value="all">সকল স্ট্যাটাস</option>
                        <option value="live">🔴 Live (লাইভ পরীক্ষা)</option>
                        <option value="upcoming">⏳ Upcoming (আসন্ন পরীক্ষা)</option>
                        <option value="archive">📁 Archive (আর্কাইভকৃত)</option>
                      </select>
                    </div>
                  </div>

                  {/* Search Query Input */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={filterPaperSearch}
                      onChange={(e) => setFilterPaperSearch(e.target.value)}
                      placeholder="প্রশ্নপত্রের শিরোনাম, বিষয় বা টপিক দিয়ে সার্চ করুন..."
                      className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-600"
                    />
                    {filterPaperSearch && (
                      <button
                        type="button"
                        onClick={() => setFilterPaperSearch("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Filter Results Counter Banner */}
                {(() => {
                  // Perform client-side filter computation (strictly excluding Question Bank papers)
                  const filteredList = regularExamPapers.filter((paper) => {
                    // Category Filter
                    if (filterPaperCategory !== "all") {
                      const pCat = paper.categoryType || "our_course";
                      if (pCat !== filterPaperCategory) return false;
                    }

                    // Course Filter
                    if (filterPaperCourse !== "all") {
                      const fLow = filterPaperCourse.trim().toLowerCase();
                      const pCourseLow = (paper.course || "").trim().toLowerCase();
                      const matchedCourseObj = coursesList.find(c => c.id.toLowerCase() === fLow);
                      const matchedPrepObj = prepSubjectsList.find(p => p.id.toLowerCase() === fLow);
                      const validFilterKeys = new Set(
                        [
                          fLow,
                          matchedCourseObj?.name?.toLowerCase(),
                          matchedCourseObj?.title?.toLowerCase(),
                          matchedPrepObj?.name?.toLowerCase(),
                          matchedPrepObj?.bnName?.toLowerCase(),
                        ].filter(Boolean) as string[]
                      );
                      if (!validFilterKeys.has(pCourseLow)) return false;
                    }

                    // Sub-Subject Filter
                    if (filterPaperSubSubject !== "all") {
                      const pSub = (paper.subSubject || paper.subject || "").trim().toLowerCase();
                      const targetSub = filterPaperSubSubject.trim().toLowerCase();
                      if (!pSub.includes(targetSub) && targetSub !== pSub) return false;
                    }

                    // Exam Type Filter

                    // Status Filter
                    if (filterPaperStatus !== "all") {
                      const computedStatus = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
                        ? "Archive"
                        : getExamStatus(paper);
                      if (computedStatus.toLowerCase() !== filterPaperStatus.toLowerCase()) return false;
                    }

                    // Search Query Filter
                    if (filterPaperSearch.trim()) {
                      const q = filterPaperSearch.trim().toLowerCase();
                      const titleMatch = (paper.title || "").toLowerCase().includes(q);
                      const topicMatch = (paper.topic || "").toLowerCase().includes(q);
                      const subjectMatch = (paper.subject || "").toLowerCase().includes(q);
                      const subSubjectMatch = (paper.subSubject || "").toLowerCase().includes(q);
                      const resolvedName = (
                        coursesList.find(c => c.id === paper.course || c.name === paper.course)?.name ||
                        prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.bnName ||
                        prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.name ||
                        (paper.course === "question_bank" ? "প্রশ্ন ব্যাংক" : paper.course === "job_solution" ? "জব সল্যুশন" : "") ||
                        paper.course ||
                        ""
                      ).toLowerCase();
                      const courseMatch = resolvedName.includes(q) || (paper.course || "").toLowerCase().includes(q);
                      const examNumberMatch = (paper.examNumber || "").toLowerCase().includes(q);
                      if (!titleMatch && !topicMatch && !subjectMatch && !subSubjectMatch && !courseMatch && !examNumberMatch) return false;
                    }

                    return true;
                  });

                  const sortedAdminPapers = [...filteredList].sort((a, b) => {
                    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                    if (timeB !== timeA) return timeB - timeA;
                    const createdA = new Date(a.createdAt || 0).getTime();
                    const createdB = new Date(b.createdAt || 0).getTime();
                    return createdB - createdA;
                  });
                  const visibleAdminPapers = sortedAdminPapers.slice(0, examPaperDisplayLimit);

                  return (
                    <div className="space-y-3">
                      {/* Active Filter Counter */}
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
                        <span>
                          মোট {regularExamPapers.length} টির মধ্যে ফিল্টার অনুযায়ী <strong className="text-[#129AE8] font-black">{filteredList.length}</strong> টি প্রশ্নপত্র পাওয়া গেছে
                        </span>
                        {filteredList.length > examPaperDisplayLimit && (
                          <span className="text-[11px] text-slate-400">
                            (প্রথম {examPaperDisplayLimit} টি দেখানো হচ্ছে)
                          </span>
                        )}
                      </div>

                      {visibleAdminPapers.map((paper) => {
                        // Dynamically calculate actual status based on start/end date-time unless explicitly set to Archive
                        const computedStatus = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
                          ? "Archive"
                          : getExamStatus(paper);

                        const resolvedParentLabel =
                          paper.categoryType === "weekly_model_test"
                            ? "সাপ্তাহিক মডেল টেস্ট"
                            : paper.categoryType === "pro_feature"
                            ? (
                                paper.course === "question_bank"
                                  ? "প্রশ্ন ব্যাংক"
                                  : paper.course === "job_solution"
                                  ? "জব সল্যুশন"
                                  : paper.course
                              )
                            : paper.categoryType === "prep_hub"
                            ? (
                                prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.bnName ||
                                prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.name ||
                                paper.course
                              )
                            : (
                                coursesList.find(c => c.id === paper.course || c.name === paper.course)?.name ||
                                coursesList.find(c => c.id === paper.course || c.name === paper.course)?.title ||
                                paper.course
                              );

                        const hasRealSubSubject = Boolean(
                          paper.categoryType !== "weekly_model_test" &&
                          paper.subSubject &&
                          paper.subSubject !== "all" &&
                          paper.subSubject !== "none" &&
                          paper.subSubject !== "All Subjects" &&
                          paper.subSubject.toLowerCase() !== (resolvedParentLabel || "").toLowerCase()
                        );

                        return (
                          <div 
                            key={paper.id}
                            onClick={() => handleViewExamPaperDetails(paper)}
                            className="p-4 bg-slate-50/70 border border-slate-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-200 transition-all cursor-pointer group"
                          >
                            <div className="space-y-1 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                                  computedStatus === "Live" 
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold animate-pulse" 
                                    : computedStatus === "Upcoming"
                                    ? "bg-blue-50 text-blue-700 border border-blue-200 font-extrabold"
                                    : "bg-slate-100 text-slate-600 border border-slate-200 font-bold"
                                }`}>
                                  {computedStatus === "Live" && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>}
                                  {computedStatus}
                                </span>
                                <span className="text-[10px] font-extrabold text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded uppercase">
                                  {paper.categoryType === "weekly_model_test" ? "সাপ্তাহিক মডেল টেস্ট" : paper.categoryType === "pro_feature" ? "PRO FEATURE" : paper.categoryType === "prep_hub" ? "PREP HUB" : "OUR COURSE"} • {resolvedParentLabel} • {paper.examType.toUpperCase()}
                                </span>
                                {hasRealSubSubject && (
                                  <span className="text-[9px] font-bold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded">
                                    {paper.subSubject}
                                  </span>
                                )}
                                {paper.examNumber && paper.examNumber.trim() !== "" && (
                                  <span className="text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                                    পরীক্ষা নং- {paper.examNumber.trim()}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-[#129AE8] transition-colors">
                                {paper.title}
                              </h4>

                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                </p>
                              )}

                              <div className="text-[11px] font-bold text-slate-500 flex flex-wrap items-center gap-3 pt-0.5">
                                <span>প্রশ্ন: {paper.questionCount} টি</span>
                                <span>সময়: {Math.floor(paper.totalDurationSeconds / 60)} মিনিট</span>
                                {(() => {
                                  const startLabel = formatAdminExamDateTime(paper.startDateTime);
                                  const endLabel = formatAdminExamDateTime(paper.endDateTime);
                                  if (startLabel || endLabel) {
                                    return (
                                      <>
                                        {startLabel && (
                                          <span className="text-blue-700 bg-blue-50/80 border border-blue-100 px-2 py-0.5 rounded-md">
                                            শুরু: {startLabel}
                                          </span>
                                        )}
                                        {endLabel && (
                                          <span className="text-rose-700 bg-rose-50/80 border border-rose-100 px-2 py-0.5 rounded-md">
                                            শেষ: {endLabel}
                                          </span>
                                        )}
                                      </>
                                    );
                                  }
                                  return <span>তারিখ: {paper.examDate}</span>;
                                })()}
                                <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                  <Users className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <span>রিয়েল পরীক্ষা দিয়েছে: {toBanglaDigits(examParticipantCounts[paper.id] || 0)} জন</span>
                                </span>
                                <span 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewExamPaperDetails(paper);
                                  }}
                                  className="text-[10px] font-bold text-slate-400 underline group-hover:text-blue-600 cursor-pointer"
                                >
                                  🔍 বিস্তারিত দেখতে ক্লিক করুন
                                </span>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleToggleArchiveExamPaper(paper); }}
                                className={`px-3 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                                  computedStatus === "Archive"
                                    ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    : "bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                                }`}
                                title={computedStatus === "Archive" ? "লাইভ করুন" : "আর্কাইভ করুন"}
                              >
                                <Archive className="w-3.5 h-3.5" />
                                <span>{computedStatus === "Archive" ? "লাইভ করুন" : "আর্কাইভ"}</span>
                              </button>

                              <button
                                onClick={(e) => { e.stopPropagation(); handleEditExamPaper(paper); }}
                                className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>

                              <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteExamPaper(paper.id, paper.title); }}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                title="ডিলেট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {filteredList.length === 0 && (
                        <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                          কোনো প্রশ্ন পত্র পাওয়া যায়নি। ফিল্টারের মান পরিবর্তন করে আবার চেষ্টা করুন অথবা নতুন প্রশ্ন পত্র তৈরি করুন।
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

            </div>
  );
}
