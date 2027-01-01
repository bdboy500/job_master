"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import MathRenderer from "@/src/components/MathRenderer";
import { Plus, Trash2, AlertOctagon, Pencil, Sparkles, RefreshCw } from "lucide-react";
import { isQuestionBankSubject, QUESTION_BANK_SUBJECT } from "@/src/lib/exams";
import QuestionMedia from "@/src/components/QuestionMedia";
import QuestionMediaInput from "@/src/components/QuestionMediaInput";
import { formatQuestionShortDateDdMmYy } from "@/src/components/admin/admin_helpers";

export default function AdminQuestionsTab() {
  const {
    ALL_ADMIN_MCQ_SUBJECTS,
    correctOptionIdx,
    dbError,
    dbLoading,
    displayLimit,
    fetchSubjectWiseCounts,
    handleAddQuestion,
    handleDeleteQuestion,
    handleEditClick,
    handleOptionChange,
    handleOptionImageChange,
    handleSeedDatabase,
    loadQuestionsFromDb,
    newExplanation,
    newExplanationImage,
    newOptionImages,
    newOptions,
    newQuestionImage,
    newQuestionText,
    newSubjectName,
    questions,
    questionsCacheRef,
    renderSubjectWiseCounts,
    requestDeleteConfirmation,
    searchQuery,
    selectedSubjectFilter,
    setCorrectOptionIdx,
    setDisplayLimit,
    setNewExplanation,
    setNewExplanationImage,
    setNewQuestionImage,
    setNewQuestionText,
    setNewSubjectName,
    setSearchQuery,
    setSelectedSubjectFilter,
    totalQuestionsCount,
    triggerNotification,
  } = useAdminContext();

            const displayedQuestions = questions;

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-left">
                
                {/* Left Column (Desktop View): Add New MCQ Question Form */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
                      <div className="w-7 h-7 bg-blue-50 text-[#129AE8] rounded-lg flex items-center justify-center shrink-0">
                        <Plus className="w-4 h-4 stroke-[2.5px]" />
                      </div>
                      <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                        নতুন প্রশ্ন যোগ করুন (Add New MCQ Question)
                      </h3>
                    </div>

                    <form onSubmit={handleAddQuestion} className="space-y-4">
                      <div className="space-y-3">
                        {/* Question Text */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            প্রশ্ন (Question Text in Bangla/English)
                          </label>
                          <input 
                            type="text"
                            placeholder="যেমন: নিচের কোন চিত্রটি সঠিক?"
                            value={newQuestionText}
                            onChange={(e) => setNewQuestionText(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                          />
                          <QuestionMediaInput
                            label="প্রশ্নের চিত্র"
                            value={newQuestionImage}
                            onChange={setNewQuestionImage}
                            folder="questions"
                            compact
                          />
                        </div>

                        {/* Subject Selector */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            বিষয় নির্বাচন করুন (MCQ Subject Group)
                          </label>
                          <select
                            value={newSubjectName}
                            onChange={(e) => setNewSubjectName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                          >
                            {ALL_ADMIN_MCQ_SUBJECTS.map((sub) => (
                              <option key={sub} value={sub}>{sub === QUESTION_BANK_SUBJECT ? "আউটডেটেড" : sub}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Options inputs */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          সম্ভাব্য অপশনসমূহ (4 MCQ Options)
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {newOptions.map((opt, idx) => (
                            <div key={idx} className="space-y-1.5 bg-slate-50/40 p-2 rounded-2xl border border-slate-100">
                              <span className="text-[9px] font-black text-slate-400 pl-1">অপশন {idx + 1}</span>
                              <input 
                                type="text"
                                placeholder={`অপশন ${idx + 1} (টেক্সট বা চিত্র দিন)`}
                                value={opt}
                                onChange={(e) => handleOptionChange(idx, e.target.value)}
                                className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                              />
                              <QuestionMediaInput
                                label={`অপশন ${idx + 1} চিত্র`}
                                value={newOptionImages[idx] || ""}
                                onChange={(val) => handleOptionImageChange(idx, val)}
                                folder="options"
                                compact
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {/* Correct Answer Index Selector */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            সঠিক উত্তর নির্বাচন করুন (Correct Option Index)
                          </label>
                          <select
                            value={correctOptionIdx}
                            onChange={(e) => setCorrectOptionIdx(parseInt(e.target.value))}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                          >
                            <option value={0}>অপশন ১ (Option 1)</option>
                            <option value={1}>অপশন ২ (Option 2)</option>
                            <option value={2}>অপশন ৩ (Option 3)</option>
                            <option value={3}>অপশন ৪ (Option 4)</option>
                          </select>
                        </div>

                        {/* Explanation */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            বিশ্লেষণ বা ব্যাখ্যা (Explanation - Multi-line auto-expand)
                          </label>
                          <textarea 
                            rows={3}
                            placeholder="যেমন: মেঘনা নদী বাংলাদেশের দীর্ঘতম ও বৃহত্তম নদী।&#10;প্রয়োজনে এন্টার চেপে নতুন লাইনে বিস্তারিত ব্যাখ্যা লিখুন..."
                            value={newExplanation}
                            onChange={(e) => {
                              setNewExplanation(e.target.value);
                              e.target.style.height = "auto";
                              e.target.style.height = `${e.target.scrollHeight}px`;
                            }}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 resize-y min-h-[90px] leading-relaxed"
                          />
                          <QuestionMediaInput
                            label="ব্যাখ্যার ডায়াগ্রাম"
                            value={newExplanationImage}
                            onChange={setNewExplanationImage}
                            folder="explanations"
                            compact
                          />
                        </div>
                      </div>

                      {/* Submit button */}
                      <div className="pt-2 flex items-center gap-3">
                        <button
                          type="submit"
                          disabled={dbLoading}
                          className="bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/10 cursor-pointer flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5px]" />
                          প্রশ্ন যুক্ত করুন
                        </button>

                        {dbLoading && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
                            <RefreshCw className="w-4 h-4 animate-spin text-blue-600" />
                            সংরক্ষণ হচ্ছে...
                          </div>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Desktop View: Subject-wise Question Count Widget */}
                  <div className="hidden lg:block">
                    {renderSubjectWiseCounts(false)}
                  </div>
                </div>

                {/* Right Column (Desktop View): Question Bank Filter, Controls & Question List */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Search, Filter, Refresh, Seeding Toolbar & Display Limit Selection */}
                  <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-slate-800 text-sm">প্রশ্ন ব্যাংক ফিল্টারিং ও অনুসন্ধান</h4>
                        <p className="text-[11px] text-slate-400 font-bold">বিষয়ভিত্তিক অনুসন্ধান এবং সরাসরি লাইভ ডেটাবেজ সিঙ্কিং টুলস</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Manual Sync */}
                        <button
                          onClick={() => {
                            questionsCacheRef.current.clear();
                            loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
                            fetchSubjectWiseCounts(true);
                            triggerNotification("success", "ডেটাবেজ থেকে সর্বশেষ প্রশ্নসমূহ সফলভাবে রিফ্রেশ করা হয়েছে!");
                          }}
                          disabled={dbLoading}
                          className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                          title="লাইভ Supabase থেকে ডেটা রিফ্রেশ করুন"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 text-[#129AE8] ${dbLoading ? "animate-spin" : ""}`} />
                          রিফ্রেশ সিঙ্ক
                        </button>

                        {/* Seed Database button */}
                        <button
                          onClick={handleSeedDatabase}
                          disabled={dbLoading}
                          className="bg-blue-50 hover:bg-blue-100 border border-blue-200/50 text-[#129AE8] font-black text-xs px-3.5 py-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                          title="৩১টি প্রশ্ন দিয়ে ডেটাবেজ সিড করুন"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          ৩১টি ডেমো সিড
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {/* Search Query Input */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase pl-1 block">কীওয়ার্ড বা গণিত সমীকরণ খুঁজুন</label>
                        <input 
                          type="text"
                          placeholder="প্রশ্ন বা গণিত সমীকরণ দিয়ে সার্চ করুন (যেমন: x/y, 2y/x, a+b=12, a^2-b^2)..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                        />
                      </div>

                      {/* Subject Filter Dropdown */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase pl-1 block">বিষয় অনুযায়ী ফিল্টার</label>
                        <select
                          value={selectedSubjectFilter}
                          onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                        >
                          <option value="All">সকল বিষয় (All Subjects)</option>
                          {ALL_ADMIN_MCQ_SUBJECTS.map((sub) => (
                            <option key={sub} value={sub}>{sub === QUESTION_BANK_SUBJECT ? "আউটডেটেড" : sub}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Display Limit Options (10, 20, 30, 40, 50) */}
                    <div className="pt-2 border-t border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                        সর্বোচ্চ কতটি প্রশ্ন দেখাবে (সর্বশেষ সংযোজিত):
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[10, 20, 30, 40, 50].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              setDisplayLimit(num);
                              loadQuestionsFromDb(num, selectedSubjectFilter, searchQuery);
                            }}
                            className={`px-3 py-1 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                              displayLimit === num
                                ? "bg-[#129AE8] text-white shadow-sm shadow-blue-600/20"
                                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
                            }`}
                          >
                            {num}টি
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Mobile View: Subject Question Count Section */}
                    <div className="block lg:hidden pt-3 border-t border-slate-200/60">
                      {renderSubjectWiseCounts(true)}
                    </div>

                  </div>

                  {/* Table / Card List Container */}
                  <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <h3 className="font-extrabold text-sm text-slate-800">
                          বিদ্যমান প্রশ্ন ব্যাংক তালিকা
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold">লাইভ Supabase প্রশ্ন ব্যাংক সংগ্রহশালা (সর্বশেষ প্রশ্নসমূহ প্রথমে)</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-extrabold bg-slate-100 text-slate-500 px-3 py-1 rounded-full">
                          মোট: {totalQuestionsCount || questions.length} টি
                        </span>
                        <span className="text-[10px] font-extrabold bg-blue-50 text-[#129AE8] border border-blue-100 px-3 py-1 rounded-full">
                          প্রদর্শিত: {displayedQuestions.length} টি (সর্বোচ্চ {displayLimit} টি)
                        </span>
                      </div>
                    </div>

                    {dbError && (
                      <div className="p-4 bg-amber-50 border-b border-amber-100 text-amber-800 text-xs font-semibold flex items-center gap-2">
                        <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{dbError} প্যানেলটি এখন ডেমো/লোকাল মেমোরি ফলব্যাকে চলছে।</span>
                      </div>
                    )}

                    {/* Question Bank Cards View (Desktop & Mobile) */}
                    <div className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 bg-slate-50/50">
                      {displayedQuestions.map((q) => {
                        const idVal = q.id;
                        const subjectLabel = q.subjectName || q.subject_name || "Bangla Literature";
                        const questionText = q.questionText || q.question || q.title || q.question_text || "Untitled Question";
                        const explanationText = q.explanation || "";
                        
                        let options: string[] = ["", "", "", ""];
                        const rawOpts = q.options || q.choices || q.answers;
                        if (Array.isArray(rawOpts)) {
                          options = rawOpts.map(String);
                        } else if (typeof rawOpts === "string") {
                          try {
                            const parsed = JSON.parse(rawOpts);
                            if (Array.isArray(parsed)) options = parsed.map(String);
                          } catch {
                            options = rawOpts.split(",").map((s: string) => s.trim());
                          }
                        }

                        const correctIdxVal = q.correctOptionIndex !== undefined ? q.correctOptionIndex : (q.correct_option_index !== undefined ? q.correct_option_index : (q.correctIndex !== undefined ? q.correctIndex : 0));
                        const correctIdx = Number(correctIdxVal);
                        const addedDateLabel = formatQuestionShortDateDdMmYy((q as any).created_at || (q as any).createdAt);

                        return (
                          <div key={idVal} className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs relative space-y-3">
                            
                            {/* Header Row: Subject Badge + Time/Date & Edit Button on Top Right */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-md">
                                  {typeof idVal === "number" ? `#${idVal}` : `#${String(idVal).slice(0, 6)}`}
                                </span>
                                <span className="text-[10px] font-extrabold bg-[#129AE8]/10 text-[#129AE8] border border-[#129AE8]/20 px-3 py-0.5 rounded-full">
                                  {isQuestionBankSubject(subjectLabel) ? "আউটডেটেড" : subjectLabel}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 ml-auto max-w-full">
                                {addedDateLabel && (
                                  <span
                                    className="text-[10px] sm:text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg leading-tight"
                                    title="প্রশ্ন এডের সময় ও তারিখ"
                                  >
                                    {addedDateLabel}
                                  </span>
                                )}
                                <button
                                  onClick={() => handleEditClick(q)}
                                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all active:scale-90 cursor-pointer shadow-2xs flex items-center gap-1 text-xs font-extrabold shrink-0"
                                  title="Edit Question"
                                >
                                  <Pencil className="w-4 h-4 text-slate-600" />
                                  <span className="hidden sm:inline">এডিট</span>
                                </button>
                              </div>
                            </div>

                            {/* 1. Question Text & Diagram */}
                            <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug pt-0.5 pr-2 space-y-2">
                              {questionText && <MathRenderer content={questionText} />}
                              <QuestionMedia media={q.questionImage} variant="question" alt="প্রশ্নের চিত্র" />
                            </div>

                            {/* 2. 4 Options Stacked One Below Another */}
                            <div className="space-y-1.5 pt-0.5">
                              {options.map((opt, oIdx) => {
                                const optImg = q.optionImages?.[oIdx];
                                return (
                                  <div 
                                    key={oIdx}
                                    className={`p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-start gap-2.5 transition-all ${
                                      oIdx === correctIdx 
                                        ? "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold" 
                                        : "bg-slate-50 text-slate-700 border-slate-100"
                                    }`}
                                  >
                                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-black shrink-0 mt-0.5 ${
                                      oIdx === correctIdx ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                                    }`}>
                                      {oIdx + 1}
                                    </span>
                                    <div className="flex-1 min-w-0 leading-tight space-y-1.5">
                                      {(opt || !optImg) && (
                                        <MathRenderer content={opt || `অপশন ${oIdx + 1}`} />
                                      )}
                                      <QuestionMedia media={optImg} variant="option" alt={`অপশন ${oIdx + 1}`} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* 3. Correct Answer */}
                            <div className="p-2.5 sm:p-3 bg-emerald-50/90 border border-emerald-100 rounded-xl text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-2 flex-wrap">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                              <span>সঠিক উত্তর:</span>
                              <span className="font-extrabold text-emerald-950 flex items-center gap-2 flex-wrap">
                                {options[correctIdx] ? (
                                  <MathRenderer content={options[correctIdx]} />
                                ) : !q.optionImages?.[correctIdx] ? (
                                  <MathRenderer content={options[0] || "অপশন ১"} />
                                ) : (
                                  <span>অপশন {correctIdx + 1}</span>
                                )}
                                <QuestionMedia media={q.optionImages?.[correctIdx]} variant="option" alt="সঠিক উত্তর চিত্র" />
                              </span>
                            </div>

                            {/* 4. Explanation & Bottom Right Delete Button */}
                            <div className="flex items-start justify-between gap-3 pt-1">
                              <div className="flex-1 min-w-0 bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs sm:text-sm text-slate-600 space-y-2">
                                <span className="text-[11px] sm:text-xs font-black text-slate-700 block mb-1">ব্যাখ্যা:</span>
                                {explanationText || q.explanationImage ? (
                                  <>
                                    {explanationText && <MathRenderer content={explanationText} />}
                                    <QuestionMedia media={q.explanationImage} variant="explanation" alt="ব্যাখ্যার চিত্র" />
                                  </>
                                ) : (
                                  <span className="text-slate-400 italic">কোন ব্যাখ্যা দেওয়া নেই</span>
                                )}
                              </div>

                              {/* Bottom Right Delete Button */}
                              <button
                                onClick={() => {
                                  const plainPreview = String(questionText || "").replace(/<[^>]+>/g, "").slice(0, 80);
                                  requestDeleteConfirmation({
                                    title: "প্রশ্ন ডিলেট সতর্কবার্তা",
                                    itemName: plainPreview || "নির্বাচিত প্রশ্ন",
                                    message: "আপনি কি নিশ্চিত যে আপনি এই প্রশ্নটি প্রশ্নভান্ডার থেকে স্থায়ীভাবে ডিলেট করতে চান?",
                                    onConfirm: () => handleDeleteQuestion(idVal),
                                  });
                                }}
                                className="p-2.5 sm:p-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-xl transition-all active:scale-90 cursor-pointer shrink-0 self-end flex items-center gap-1 text-xs font-extrabold"
                                title="Delete Question"
                              >
                                <Trash2 className="w-4 h-4 text-rose-600" />
                                <span className="hidden sm:inline">ডিলেট</span>
                              </button>
                            </div>

                          </div>
                        );
                      })}

                      {displayedQuestions.length === 0 && (
                        <div className="p-8 text-center text-xs font-bold text-slate-400">
                          কোনো প্রশ্ন পাওয়া যায়নি! দয়া করে ডেমো প্রশ্ন সিড করুন অথবা নতুন প্রশ্ন যোগ করুন।
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            );
}
