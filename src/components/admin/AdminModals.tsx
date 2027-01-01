"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import MathRenderer from "@/src/components/MathRenderer";
import { adminUpdateLeaderboardUser } from "@/src/lib/leaderboard";
import { Users, Trash2, Award, Trophy, Check, X, HelpCircle, AlertOctagon, Eye, Pencil, RefreshCw, Calendar, Clock, UserPlus, EyeOff, RotateCcw } from "lucide-react";
import { QUESTION_BANK_SUBJECT, toBanglaDigits } from "@/src/lib/exams";
import { AdminRole } from "@/src/lib/admin_auth";
import QuestionMedia from "@/src/components/QuestionMedia";
import QuestionMediaInput from "@/src/components/QuestionMediaInput";
import { normalizeQuestion } from "@/src/components/admin/admin_helpers";

export default function AdminModals() {
  const {
    ALL_ADMIN_MCQ_SUBJECTS,
    COURSES,
    activeTab,
    clearPaperResetUndo,
    dbLoading,
    deleteConfirmModal,
    editAllTimeScore,
    editCorrectOptionIdx,
    editExplanation,
    editExplanationImage,
    editMonthScore,
    editOptionImages,
    editOptions,
    editQuestionImage,
    editQuestionText,
    editSubjectName,
    editTodayScore,
    editUserName,
    editWeekScore,
    editingLeaderboardUser,
    editingQuestion,
    examParticipantCounts,
    handleAddNewStaffDirect,
    handleEditOptionChange,
    handleEditOptionImageChange,
    handleExecuteDeleteConfirm,
    handleUndoResetPaperQuestions,
    handleUpdateQuestion,
    isExecutingDeleteConfirm,
    newStaffEmail,
    newStaffModalOpen,
    newStaffName,
    newStaffPassword,
    newStaffPhone,
    newStaffRole,
    paperResetUndo,
    paperResetUndoSeconds,
    setAdminLeaderboardUsers,
    setDeleteConfirmModal,
    setEditAllTimeScore,
    setEditCorrectOptionIdx,
    setEditExplanation,
    setEditExplanationImage,
    setEditMonthScore,
    setEditQuestionImage,
    setEditQuestionText,
    setEditSubjectName,
    setEditTodayScore,
    setEditUserName,
    setEditWeekScore,
    setEditingLeaderboardUser,
    setEditingQuestion,
    setNewStaffEmail,
    setNewStaffModalOpen,
    setNewStaffName,
    setNewStaffPassword,
    setNewStaffPhone,
    setNewStaffRole,
    setShowNewStaffPassword,
    setViewingExamPaper,
    showNewStaffPassword,
    triggerNotification,
    viewingExamPaper,
  } = useAdminContext();

  return (
<>
        {/* 3. EDIT QUESTION MODAL */}
        {editingQuestion && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto text-left space-y-5 relative animate-fade-in">
              <button 
                onClick={() => setEditingQuestion(null)}
                className="absolute top-5 right-5 p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-500 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-7 h-7 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center shrink-0">
                  <Pencil className="w-4 h-4 stroke-[2.5px]" />
                </div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                  প্রশ্ন এডিট ও আপডেট করুন (Edit MCQ Question)
                </h3>
              </div>

              <form onSubmit={handleUpdateQuestion} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Question Text & Media */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      প্রশ্ন (Question Text)
                    </label>
                    <input 
                      type="text"
                      placeholder="যেমন: নিচের কোন চিত্রটি সঠিক?"
                      value={editQuestionText}
                      onChange={(e) => setEditQuestionText(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                    />
                    <QuestionMediaInput
                      label="প্রশ্নের চিত্র"
                      value={editQuestionImage}
                      onChange={setEditQuestionImage}
                      folder="questions"
                      compact
                    />
                  </div>

                  {/* Subject Selector */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      বিষয় নির্বাচন (MCQ Subject Group)
                    </label>
                    <select
                      value={editSubjectName}
                      onChange={(e) => setEditSubjectName(e.target.value)}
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
                    {editOptions.map((opt, idx) => (
                      <div key={idx} className="space-y-1.5 bg-slate-50/40 p-2 rounded-2xl border border-slate-100">
                        <span className="text-[9px] font-black text-slate-400 pl-1 font-sans">অপশন {idx + 1}</span>
                        <input 
                          type="text"
                          placeholder={`অপশন ${idx + 1} (টেক্সট বা চিত্র দিন)`}
                          value={opt}
                          onChange={(e) => handleEditOptionChange(idx, e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                        />
                        <QuestionMediaInput
                          label={`অপশন ${idx + 1} চিত্র`}
                          value={editOptionImages[idx] || ""}
                          onChange={(val) => handleEditOptionImageChange(idx, val)}
                          folder="options"
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Correct Answer Index Selector */}
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                    সঠিক উত্তর নির্বাচন (Correct Option Index)
                  </label>
                  <select
                    value={editCorrectOptionIdx}
                    onChange={(e) => setEditCorrectOptionIdx(parseInt(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                  >
                    <option value={0}>অপশন ১ (Option 1)</option>
                    <option value={1}>অপশন ২ (Option 2)</option>
                    <option value={2}>অপশন ৩ (Option 3)</option>
                    <option value={3}>অপশন ৪ (Option 4)</option>
                  </select>
                </div>

                {/* Explanation - Full Width across Popup */}
                <div className="space-y-1.5 w-full">
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                    বিশ্লেষণ বা ব্যাখ্যা (Explanation - Multi-line auto-expand)
                  </label>
                  <textarea 
                    rows={3}
                    placeholder="যেমন: মেঘনা নদী বাংলাদেশের দীর্ঘতম ও বৃহত্তম নদী।&#10;প্রয়োজনে এন্টার চেপে নতুন লাইনে বিস্তারিত ব্যাখ্যা লিখুন..."
                    value={editExplanation}
                    onChange={(e) => {
                      setEditExplanation(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${e.target.scrollHeight}px`;
                    }}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 resize-y min-h-[100px] leading-relaxed"
                  />
                  <QuestionMediaInput
                    label="ব্যাখ্যার ডায়াগ্রাম"
                    value={editExplanationImage}
                    onChange={setEditExplanationImage}
                    folder="explanations"
                    compact
                  />
                  
                  {/* Live Math / Markdown Preview */}
                  {editExplanation && (
                    <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-1">
                      <span className="text-[10px] font-extrabold text-[#129AE8] uppercase block">
                        {"\uD83D\uDCD0"} লাইভ গাণিতিক সংকেত প্রাকদর্শন (Live Math Preview):
                      </span>
                      <MathRenderer content={editExplanation} />
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div className="pt-4 border-t border-slate-50 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingQuestion(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl active:scale-95 transition-all cursor-pointer animate-fade-in"
                  >
                    বাতিল করুন
                  </button>
                  <button
                    type="submit"
                    disabled={dbLoading}
                    className="bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-6 py-3 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/10 cursor-pointer flex items-center gap-1.5"
                  >
                    {dbLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4 stroke-[2.5px]" />
                    )}
                    আপডেট করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}



        {/* VIEW FULL EXAM PAPER MODAL */}
        {viewingExamPaper && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
            <div className="bg-white rounded-[2rem] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
              
              {/* Modal Header */}
              <div className="p-5 sm:p-6 bg-[#1A0B2E] text-white flex items-center justify-between shrink-0">
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black bg-[#129AE8] text-white px-2.5 py-0.5 rounded-full uppercase">
                      {(COURSES.find(c => c.id === viewingExamPaper.course)?.name || viewingExamPaper.course).toUpperCase()}
                    </span>
                    <span className="text-[10px] font-extrabold bg-white/10 text-slate-200 px-2.5 py-0.5 rounded-full uppercase">
                      {viewingExamPaper.examType}
                    </span>
                    {viewingExamPaper.examNumber && viewingExamPaper.examNumber.trim() !== "" && (
                      <span className="text-[10px] font-black bg-amber-400 text-slate-900 px-2.5 py-0.5 rounded-full">
                        পরীক্ষা নং- {viewingExamPaper.examNumber.trim()}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-white">{viewingExamPaper.title}</h2>
                  {viewingExamPaper.topic && viewingExamPaper.topic.trim() !== "" && (
                    <p className="text-xs text-purple-200 font-medium">টপিক: {viewingExamPaper.topic}</p>
                  )}
                </div>

                <button
                  onClick={() => setViewingExamPaper(null)}
                  className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer shrink-0"
                  title="বন্ধ করুন"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Exam Info Metadata Bar */}
              <div className="bg-purple-50/70 border-b border-purple-100 p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 text-left">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট সময়</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-purple-600" />
                    {Math.floor(viewingExamPaper.totalDurationSeconds / 60)} মিনিট
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট প্রশ্ন</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
                    {viewingExamPaper.questionCount || (viewingExamPaper.questions || []).length} টি
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট মার্কস</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-purple-600" />
                    {viewingExamPaper.totalMarks || viewingExamPaper.questionCount}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">তৈরির তারিখ</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-purple-600" />
                    {viewingExamPaper.examDate}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">রিয়েল পরীক্ষার্থী</span>
                  <span className="text-xs sm:text-sm font-black text-emerald-700 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    {toBanglaDigits(examParticipantCounts[viewingExamPaper.id] || 0)} জন
                  </span>
                </div>
              </div>

              {/* Questions List with Correct Answers Highlighted in Green */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-left">
                {!viewingExamPaper.questions ? (
                  <div className="py-12 text-center text-purple-600 font-bold flex items-center justify-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-purple-600" />
                    <span>প্রশ্নপত্র লোড করা হচ্ছে...</span>
                  </div>
                ) : viewingExamPaper.questions.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 font-bold">
                    এই প্রশ্নপত্রে কোনো প্রশ্ন সংরক্ষিত নেই।
                  </div>
                ) : (
                  viewingExamPaper.questions.map((q, qIndex) => {
                    const normQ = normalizeQuestion(q);
                    return (
                      <div key={q.id || qIndex} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                        <div className="flex items-start gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#1A0B2E] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                            {qIndex + 1}
                          </span>
                          <div className="space-y-2 flex-1">
                            { (normQ.questionText || normQ.question) && (
                              <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                                <MathRenderer content={normQ.questionText || normQ.question} />
                              </h4>
                            )}
                            <QuestionMedia media={normQ.questionImage} variant="question" alt="প্রশ্নের চিত্র" />
                            {normQ.subjectName && (
                              <span className="inline-block text-[10px] font-extrabold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                                {normQ.subjectName}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                          {normQ.options.map((opt, optIndex) => {
                            const rawQ = q as any;
                            const isCorrect = optIndex === normQ.correctOptionIndex || optIndex === rawQ?.correctIndex || optIndex === rawQ?.correctOptionIndex || opt === rawQ?.correctAnswer || optIndex.toString() === rawQ?.correctAnswer;
                            const optImg = normQ.optionImages?.[optIndex];
                            return (
                              <div
                                key={optIndex}
                                className={`p-2.5 rounded-xl text-xs font-extrabold border transition-all flex items-start justify-between gap-2 ${
                                  isCorrect
                                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 shadow-2xs font-black"
                                    : "bg-white border-slate-200 text-slate-700 opacity-80"
                                }`}
                              >
                                <span className="flex items-start gap-1.5 flex-1 min-w-0">
                                  <span>{String.fromCharCode(65 + optIndex)}.</span>
                                  <div className="space-y-1 flex-1 min-w-0">
                                    {opt && <MathRenderer content={opt} />}
                                    <QuestionMedia media={optImg} variant="option" alt={`অপশন ${optIndex + 1}`} />
                                  </div>
                                </span>
                                {isCorrect && (
                                  <span className="text-[10px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                                    <Check className="w-3 h-3" /> সঠিক উত্তর
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation */}
                        {(normQ.explanation || normQ.explanationImage) && (
                          <div className="ml-8 mt-2 p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-xs text-amber-950 space-y-2">
                            <span className="font-extrabold text-amber-800 block">ব্যাখ্যা:</span>
                            {normQ.explanation && <MathRenderer content={normQ.explanation} />}
                            <QuestionMedia media={normQ.explanationImage} variant="explanation" alt="ব্যাখ্যার চিত্র" />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  মোট {viewingExamPaper.questions?.length || 0} টি প্রশ্ন প্রদর্শিত হচ্ছে
                </span>
                <button
                  onClick={() => setViewingExamPaper(null)}
                  className="bg-slate-900 hover:bg-black text-white font-black text-xs px-6 py-2.5 rounded-xl cursor-pointer transition-all"
                >
                  বন্ধ করুন (Close)
                </button>
              </div>

            </div>
          </div>
        )}

        {/* EDIT LEADERBOARD USER SCORE MODAL */}
        {editingLeaderboardUser && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-2xl max-w-md w-full space-y-5 relative animate-fade-in">
              <button
                onClick={() => setEditingLeaderboardUser(null)}
                className="absolute top-5 right-5 p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-500 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                    ইউজার কুইজ স্কোর মডিফাই করুন
                  </h3>
                  <p className="text-[11px] text-slate-400 font-bold">
                    ID: {editingLeaderboardUser.student_id || editingLeaderboardUser.id}
                  </p>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const updatedUsers = await adminUpdateLeaderboardUser({
                    userId: editingLeaderboardUser.id,
                    name: editUserName,
                    today_score: editTodayScore,
                    week_score: editWeekScore,
                    month_score: editMonthScore,
                    all_time_score: editAllTimeScore
                  });
                  setAdminLeaderboardUsers(updatedUsers);
                  setEditingLeaderboardUser(null);
                  triggerNotification("success", "ইউজারের কুইজ স্কোর সফলভাবে সার্ভারে আপডেট করা হয়েছে!");
                }}
                className="space-y-4"
              >
                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    ইউজার নাম (Name)
                  </label>
                  <input
                    type="text"
                    value={editUserName}
                    onChange={(e) => setEditUserName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Today Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editTodayScore}
                      onChange={(e) => setEditTodayScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Week Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editWeekScore}
                      onChange={(e) => setEditWeekScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Month Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editMonthScore}
                      onChange={(e) => setEditMonthScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      All Time Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editAllTimeScore}
                      onChange={(e) => setEditAllTimeScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingLeaderboardUser(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="bg-[#129AE8] hover:bg-blue-700 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md shadow-blue-600/20 cursor-pointer transition-all"
                  >
                    স্কোর সেভ করুন (Save Changes)
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DIRECT ADD NEW STAFF MODAL */}
        {newStaffModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-2xl max-w-md w-full space-y-5 relative animate-fade-in text-left">
              <button
                onClick={() => setNewStaffModalOpen(false)}
                className="absolute top-5 right-5 p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-500 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                    নতুন স্টাফ মেম্বার যোগ করুন
                  </h3>
                  <p className="text-[11px] text-slate-400 font-bold">
                    সরাসরি সক্রিয় একাউন্ট তৈরি করে ভূমিকা বরাদ্দ করুন
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddNewStaffDirect} className="space-y-4">
                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    পুরো নাম (Full Name)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: মোঃ কামরুল ইসলাম"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    ইমেইল এড্রেস (Email)
                  </label>
                  <input
                    type="email"
                    placeholder="staff@example.com"
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    মোবাইল নম্বর (Phone - ঐচ্ছিক)
                  </label>
                  <input
                    type="tel"
                    placeholder="017xxxxxxxx"
                    value={newStaffPhone}
                    onChange={(e) => setNewStaffPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    পাসওয়ার্ড সেট করুন (Password)
                  </label>
                  <div className="relative">
                    <input
                      type={showNewStaffPassword ? "text" : "password"}
                      placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড..."
                      value={newStaffPassword}
                      onChange={(e) => setNewStaffPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl pl-3.5 pr-10 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewStaffPassword(!showNewStaffPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                      title={showNewStaffPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                    >
                      {showNewStaffPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    রোল / পদবী নির্ধারণ করুন
                  </label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value as AdminRole)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="editor">এডিটর (Editor - শুধুমাত্র প্রশ্ন তৈরি ও এডিট)</option>
                    <option value="supervisor">সুপারভাইজার (Supervisor - প্রশ্ন, অফার, প্যাকেজ, ইউজার)</option>
                    <option value="admin">প্রধান এডমিন (Super Admin - সম্পূর্ণ ক্ষমতা)</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setNewStaffModalOpen(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-700 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md shadow-purple-500/20 cursor-pointer transition-all active:scale-95"
                  >
                    স্টাফ যুক্ত করুন (Add Staff)
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 30-SECOND BOTTOM UNDO BAR FOR RESETTING PAPER QUESTIONS   */}
        {/* ========================================================= */}
        {paperResetUndo && activeTab === "exam_papers" && (
          <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[115] w-[calc(100%-1.5rem)] max-w-lg animate-fade-in">
            <div className="bg-slate-900 text-white border border-slate-700/90 shadow-2xl rounded-2xl overflow-hidden">
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
                    <RotateCcw className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-black text-white truncate">
                      {paperResetUndo.questions.length} টি যুক্ত প্রশ্ন মুছে ফেলা হয়েছে
                    </p>
                    <p className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                      <span>ফিরিয়ে আনতে বাকি: <span className="text-amber-400 font-black">{paperResetUndoSeconds} সেকেন্ড</span></span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleUndoResetPaperQuestions}
                    className="px-3.5 py-2 rounded-xl bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 stroke-[2.5px]" />
                    <span>আনডু (Undo)</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearPaperResetUndo}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    title="বন্ধ করুন"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="h-1 w-full bg-slate-800">
                <div
                  className="h-full bg-[#129AE8] transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(0, (paperResetUndoSeconds / 30) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* GLOBAL DELETE WARNING CONFIRMATION MODAL (ALL ADMIN TABS) */}
        {/* ========================================================= */}
        {deleteConfirmModal && (
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
            onClick={() => {
              if (!isExecutingDeleteConfirm) setDeleteConfirmModal(null);
            }}
          >
            <div
              className="w-full max-w-md bg-white rounded-[2rem] border border-rose-100 shadow-2xl overflow-hidden text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 sm:p-6 bg-rose-50/70 border-b border-rose-100 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                  <AlertOctagon className="w-6 h-6 stroke-[2.2px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-base text-slate-900 leading-snug">
                    {deleteConfirmModal.title || "ডিলেট সতর্কবার্তা!"}
                  </h3>
                  <p className="text-[11px] font-bold text-rose-600 mt-0.5">
                    অনুমতি দিলে এটি মুছে ফেলা হবে
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isExecutingDeleteConfirm}
                  onClick={() => setDeleteConfirmModal(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors cursor-pointer disabled:opacity-40"
                  title="বন্ধ করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                {deleteConfirmModal.itemName && (
                  <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-black text-slate-800 break-words">
                    {deleteConfirmModal.itemName}
                  </div>
                )}

                <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                  {deleteConfirmModal.message}
                </p>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={isExecutingDeleteConfirm}
                    onClick={() => setDeleteConfirmModal(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50"
                  >
                    বাতিল করুন
                  </button>
                  <button
                    type="button"
                    disabled={isExecutingDeleteConfirm}
                    onClick={handleExecuteDeleteConfirm}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md shadow-rose-500/20 transition-all active:scale-95 cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      {isExecutingDeleteConfirm
                        ? "ডিলেট হচ্ছে..."
                        : deleteConfirmModal.confirmLabel || "হ্যাঁ, ডিলেট করুন"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
</>
  );
}
