"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import MathRenderer from "@/src/components/MathRenderer";
import { Users, Search, BookOpen, Plus, Trash2, Check, CheckSquare, X, Eye, Database, Pencil, Sparkles, RefreshCw, ArrowUp, ArrowDown, Layers, Calendar, Upload } from "lucide-react";
import { fetchExamPapersFromDb, isQuestionBankSubject, QUESTION_BANK_SUBJECT, QB_MONTH_NAMES, QB_MONTH_NAMES_BN, formatQuestionBankDisplayDate, parseQuestionBankDateInfo, toBanglaDigits, fetchExamParticipantCountsFromDb } from "@/src/lib/exams";
import QuestionMedia from "@/src/components/QuestionMedia";

export default function AdminQuestionBankTab() {
  const {
    ALL_ADMIN_MCQ_SUBJECTS,
    examParticipantCounts,
    handleAddQbSubSubject,
    handleAddQuestionToQbPaper,
    handleCancelEditQbSubSubject,
    handleDeleteExamPaper,
    handleDeleteQbSubSubject,
    handleEditQbPaper,
    handleEditQbSubSubject,
    handleMoveQbSubjectSerial,
    handleQbAutoFillQuestions,
    handleQbBulkJsonImport,
    handleQbSelectAllAvailable,
    handleSaveQbPaper,
    handleViewExamPaperDetails,
    loadQbQuestionsFromDb,
    qbAvailableQuestions,
    qbBuilderRef,
    qbBulkJsonOpen,
    qbBulkJsonText,
    qbDisplayLimit,
    qbDurationMinutes,
    qbEditingPaperId,
    qbEditingSubId,
    qbFilterSub,
    qbHasFetched,
    qbLoadingQuestions,
    qbMonth,
    qbNewSubDesc,
    qbNewSubName,
    qbQuestions,
    qbSavingPaper,
    qbSearchPaper,
    qbSearchQuery,
    qbSearchSubjects,
    qbSubSubject,
    qbSubSubjectsList,
    qbSyncing,
    qbTargetCount,
    qbTitle,
    qbTopic,
    qbYear,
    questionBankPapers,
    requestDeleteConfirmation,
    resetQbForm,
    setExamPapers,
    setExamParticipantCounts,
    setQbBulkJsonOpen,
    setQbBulkJsonText,
    setQbDisplayLimit,
    setQbDurationMinutes,
    setQbFilterSub,
    setQbMonth,
    setQbNewSubDesc,
    setQbNewSubName,
    setQbQuestions,
    setQbSearchPaper,
    setQbSearchQuery,
    setQbSubSubject,
    setQbSyncing,
    setQbTargetCount,
    setQbTitle,
    setQbTopic,
    setQbYear,
    toggleQbSearchSubject,
    triggerNotification,
  } = useAdminContext();

  return (
            <div className="space-y-6 animate-fade-in text-left">

              {/* 1. Standalone Subjects Manager for Question Bank (Add, Edit, Delete, Reorder Up/Down) */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        প্রশ্ন ব্যাংকের সাবজেক্ট ম্যানেজমেন্ট ({qbSubSubjectsList.length} টি)
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400">
                        এখান থেকেই প্রশ্ন ব্যাংকের সাবজেক্ট যোগ, এডিট, ডিলিট এবং সিরিয়াল উপর-নিচ করতে পারবেন।
                      </p>
                    </div>
                  </div>
                </div>

                {/* Existing Question Bank Subjects List with Up/Down, Edit, Delete */}
                <div className="space-y-2">
                  {qbSubSubjectsList.length === 0 ? (
                    <div className="w-full p-4 bg-blue-50/50 border border-dashed border-blue-200 rounded-2xl text-xs font-bold text-slate-500 text-center">
                      এখনো কোনো সাবজেক্ট তৈরি করা হয়নি! নিচের ফর্ম থেকে যুক্ত করুন (যেমন: বিসিএস প্রশ্নব্যাংক)।
                    </div>
                  ) : (
                    qbSubSubjectsList.map((sub, idx) => {
                      const paperCnt = questionBankPapers.filter(
                        (p) => (p.subSubject || "").trim().toLowerCase() === (sub.name || "").trim().toLowerCase()
                      ).length;
                      const isEditingThis = qbEditingSubId === sub.id;
                      return (
                        <div
                          key={sub.id || sub.name}
                          className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                            isEditingThis
                              ? "bg-blue-50/70 border-[#129AE8]"
                              : "bg-slate-50 border-slate-200/80 hover:border-blue-300"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            {/* Reorder Up / Down Controls */}
                            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200/80 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMoveQbSubjectSerial(idx, "up")}
                                disabled={idx === 0}
                                className="p-1 hover:bg-blue-50 text-slate-600 hover:text-[#129AE8] disabled:opacity-25 rounded-lg cursor-pointer"
                                title="উপরে তুলুন"
                              >
                                <ArrowUp className="w-3.5 h-3.5 stroke-[2.5px]" />
                              </button>
                              <span className="text-[10px] font-black text-slate-700 px-0.5">
                                #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleMoveQbSubjectSerial(idx, "down")}
                                disabled={idx === qbSubSubjectsList.length - 1}
                                className="p-1 hover:bg-blue-50 text-slate-600 hover:text-[#129AE8] disabled:opacity-25 rounded-lg cursor-pointer"
                                title="নিচে নামান"
                              >
                                <ArrowDown className="w-3.5 h-3.5 stroke-[2.5px]" />
                              </button>
                            </div>

                            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#129AE8] flex items-center justify-center shrink-0">
                              <BookOpen className="w-4 h-4 stroke-[2.2px]" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                                  {sub.name}
                                </span>
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-100 text-[#129AE8] shrink-0">
                                  {toBanglaDigits(paperCnt)}টি প্রশ্নপত্র
                                </span>
                              </div>
                              {sub.sub && (
                                <p className="text-[11px] font-semibold text-slate-400 truncate mt-0.5">
                                  {sub.sub}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditQbSubSubject(sub)}
                              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#129AE8] border border-blue-200/80 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              title="সাবজেক্ট এডিট করুন"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQbSubSubject(sub.id || sub.name, sub.name)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 rounded-xl transition-all cursor-pointer"
                              title="সাবজেক্ট মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add / Edit Question Bank Subject Form */}
                <form onSubmit={handleAddQbSubSubject} className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-700">
                      {qbEditingSubId ? "✏️ সাবজেক্ট এডিট করুন:" : "➕ নতুন সাবজেক্ট যুক্ত করুন:"}
                    </span>
                    {qbEditingSubId && (
                      <button
                        type="button"
                        onClick={handleCancelEditQbSubSubject}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                      >
                        বাতিল করুন
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={qbNewSubName}
                        onChange={(e) => setQbNewSubName(e.target.value)}
                        placeholder="সাবজেক্টের নাম (যেমন: বিসিএস প্রশ্নব্যাংক)"
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={qbNewSubDesc}
                        onChange={(e) => setQbNewSubDesc(e.target.value)}
                        placeholder="সংক্ষিপ্ত বিবরণ (ঐচ্ছিক, যেমন: ১০ম-৫০তম বিসিএস)"
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <button
                        type="submit"
                        className="w-full h-full py-2.5 px-4 bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-blue-600/20"
                      >
                        {qbEditingSubId ? (
                          <>
                            <Check className="w-4 h-4 stroke-[2.5px]" />
                            <span>আপডেট করুন</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 stroke-[2.5px]" />
                            <span>সাবজেক্ট যোগ করুন</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* 2. Add / Edit Question Bank Paper Card */}
              <div ref={qbBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-5 scroll-mt-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                      <Database className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        {qbEditingPaperId ? "প্রশ্ন ব্যাংকের প্রশ্নপত্র এডিট করুন" : "প্রশ্ন ব্যাংকে নতুন প্রশ্নপত্র যুক্ত করুন"}
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400">
                        এগুলো কোনো লাইভ/আসন্ন/আর্কাইভ এক্সাম লিস্টে যাবে না — শুধুমাত্র প্রশ্ন ব্যাংক সেকশনে সাল ও মাস অনুযায়ী সিরিয়ালে থাকবে।
                      </p>
                    </div>
                  </div>

                  {qbEditingPaperId && (
                    <button
                      type="button"
                      onClick={resetQbForm}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      বাতিল করুন
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveQbPaper} className="space-y-5">
                  {/* Title & Sub-subject */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-7 space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ১. প্রশ্নপত্রের শিরোনাম (Title) *
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: ৫০ তম বিসিএস প্রিলিমিনারি টেস্ট / প্রাথমিক বিদ্যালয় প্রধান শিক্ষক নিয়োগ পরীক্ষা-2012-(নাগলিঙ্গম-01)"
                        value={qbTitle}
                        onChange={(e) => setQbTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    <div className="md:col-span-5 space-y-1.5">
                      <label className="text-[11px] font-extrabold text-[#129AE8] uppercase block pl-1">
                        ২. সাব-সাবজেক্ট সিলেক্ট করুন *
                      </label>
                      <select
                        value={qbSubSubject}
                        onChange={(e) => setQbSubSubject(e.target.value)}
                        className="w-full bg-blue-50/50 border border-blue-200/90 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none text-slate-800 cursor-pointer"
                        required={qbSubSubjectsList.length > 0}
                      >
                        {qbSubSubjectsList.length === 0 ? (
                          <option value="">আগে উপরে সাব-সাবজেক্ট তৈরি করুন</option>
                        ) : (
                          qbSubSubjectsList.map((s) => (
                            <optgroup key={s.id || s.name} label={s.name}>
                              <option value={s.name}>{s.name}</option>
                              {(s.subCategories2 || []).map((s2) => (
                                <option key={s2.id || s2.name} value={s2.name}>
                                  └─ {s2.name}
                                </option>
                              ))}
                            </optgroup>
                          ))
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Year, Month & Duration */}
                  <div className="p-4 bg-blue-50/50 border border-blue-200/70 rounded-2xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-[#129AE8]" />
                        <span>৩. পরীক্ষার সাল, মাস ও সময় নির্ধারণ (সাল অনুযায়ী সিরিয়াল হবে) *</span>
                      </span>
                      <span className="text-xs font-black text-[#129AE8] bg-white border border-blue-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>কার্ডে দেখাবে: {formatQuestionBankDisplayDate(qbYear, qbMonth || undefined)}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          সাল (Year, যেমন: 2026 / 2012) *
                        </label>
                        <input
                          type="number"
                          min={1971}
                          max={2099}
                          value={qbYear}
                          onChange={(e) => setQbYear(Number(e.target.value) || new Date().getFullYear())}
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-black text-slate-800 focus:outline-none"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          মাস (Month)
                        </label>
                        <select
                          value={qbMonth}
                          onChange={(e) => setQbMonth(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none cursor-pointer"
                        >
                          <option value="">মাস ছাড়া (শুধু সাল)</option>
                          {QB_MONTH_NAMES.map((m, idx) => (
                            <option key={m} value={m}>{QB_MONTH_NAMES_BN[idx]} ({m})</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          সময় (মিনিট / Duration in Minutes) *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={600}
                          value={qbDurationMinutes}
                          onChange={(e) => setQbDurationMinutes(Math.max(1, Number(e.target.value) || 60))}
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-black text-slate-800 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] font-bold text-slate-500">দ্রুত সময়:</span>
                      {[30, 45, 60, 90, 100, 120].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setQbDurationMinutes(m)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                            qbDurationMinutes === m
                              ? "bg-[#129AE8] text-white shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-600 hover:border-blue-300"
                          }`}
                        >
                          {toBanglaDigits(m)} মিনিট
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Topic / Short Note */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      ৪. টপিক / নোট (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: ৫০তম বিসিএস প্রিলিমিনারি পূর্ণাঙ্গ প্রশ্ন ও সমাধান"
                      value={qbTopic}
                      onChange={(e) => setQbTopic(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>

                  {/* Bulk JSON Import Drawer */}
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-[#129AE8]" />
                        <span className="text-xs font-black text-slate-800">
                          ৫. প্রশ্ন যুক্ত করার দ্রুত মাধ্যম (JSON ফাইল / পেস্ট অথবা সার্ভার ব্যাংক)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQbBulkJsonOpen(!qbBulkJsonOpen)}
                        className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-blue-200 text-[#129AE8] rounded-xl text-xs font-black transition-all cursor-pointer"
                      >
                        {qbBulkJsonOpen ? "JSON বক্স বন্ধ করুন" : "📥 JSON দিয়ে একসাথে ৮০-২০০ প্রশ্ন যোগ করুন"}
                      </button>
                    </div>

                    {qbBulkJsonOpen && (
                      <div className="space-y-3 pt-2 border-t border-slate-200">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-500">
                            ফরম্যাট: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">[{"{ question, options: [...], correctIndex: 0, explanation, subject }"}]</code>
                          </span>
                          <label className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-black cursor-pointer inline-flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>.JSON ফাইল আপলোড</span>
                            <input
                              type="file"
                              accept=".json,application/json"
                              className="hidden"
                              onChange={(ev) => {
                                const file = ev.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  const content = String(reader.result || "");
                                  setQbBulkJsonText(content);
                                  handleQbBulkJsonImport(content);
                                };
                                reader.readAsText(file);
                                ev.target.value = "";
                              }}
                            />
                          </label>
                        </div>

                        <textarea
                          rows={5}
                          value={qbBulkJsonText}
                          onChange={(e) => setQbBulkJsonText(e.target.value)}
                          placeholder='[{"question":"বাংলাদেশের রাজধানী কোনটি?","options":["ঢাকা","খুলনা","সিলেট","রাজশাহী"],"correctIndex":0,"explanation":"ঢাকা বাংলাদেশের রাজধানী।"}]'
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none"
                        />

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleQbBulkJsonImport(qbBulkJsonText)}
                            className="px-4 py-2 bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs rounded-xl cursor-pointer"
                          >
                            JSON প্রশ্নগুলো যুক্ত করুন
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* All Subjects Picker for Question Bank Papers */}
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-[#129AE8]" />
                        <span>৬. সকল সাবজেক্ট থেকে প্রশ্ন সার্চ ও যোগ করুন:</span>
                      </h4>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {[50, 80, 100, 160, 200].map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setQbTargetCount(cnt)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                              qbTargetCount === cnt
                                ? "bg-slate-800 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {cnt} টি
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, qbSearchSubjects)}
                          disabled={qbLoadingQuestions}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${qbLoadingQuestions ? "animate-spin" : ""}`} />
                          <span>{qbLoadingQuestions ? "লোড হচ্ছে..." : "🔍 প্রশ্ন লোড করুন"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleQbAutoFillQuestions}
                          disabled={qbLoadingQuestions}
                          className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Auto Fill</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pl-0.5">
                        <span>সাবজেক্ট ফিল্টার (সকল সাবজেক্ট বা একাধিক সাবজেক্ট সিলেক্ট করা যাবে):</span>
                        <span className="text-[#129AE8] font-extrabold">
                          {qbSearchSubjects.includes("All") || qbSearchSubjects.length === 0
                            ? "সকল বিষয় (All)"
                            : `সিলেক্টেড: ${qbSearchSubjects.length} টি বিষয়`}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200/80 rounded-2xl max-h-32 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => toggleQbSearchSubject("All")}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer ${
                            qbSearchSubjects.includes("All") || qbSearchSubjects.length === 0
                              ? "bg-purple-600 text-white shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          🌐 সকল বিষয় (All)
                        </button>

                        {ALL_ADMIN_MCQ_SUBJECTS.map((s) => {
                          const isSelected = !qbSearchSubjects.includes("All") && qbSearchSubjects.includes(s);
                          return (
                            <button
                              type="button"
                              key={s}
                              onClick={() => toggleQbSearchSubject(s)}
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? "bg-[#129AE8] text-white shadow-2xs"
                                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              <span>{s === QUESTION_BANK_SUBJECT ? "আউটডেটেড" : s}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="সকল সাবজেক্ট থেকে প্রশ্ন বা কীওয়ার্ড দিয়ে সার্চ করুন..."
                      value={qbSearchQuery}
                      onChange={(e) => setQbSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, qbSearchSubjects);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#129AE8]"
                    />

                    {qbHasFetched && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-blue-50/70 border border-blue-200/80 rounded-xl">
                          <span className="text-xs font-extrabold text-slate-800">
                            লোডকৃত প্রশ্ন: <strong className="text-[#129AE8]">{qbAvailableQuestions.length}</strong> টি
                          </span>
                          <button
                            type="button"
                            onClick={handleQbSelectAllAvailable}
                            disabled={qbAvailableQuestions.length === 0}
                            className="px-3 py-1.5 bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-200 text-white font-black text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>সিলেক্ট অল (সব যোগ করুন)</span>
                          </button>
                        </div>

                        <div className="max-h-64 overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50 p-2 space-y-1.5">
                          {qbAvailableQuestions.length === 0 ? (
                            <div className="p-4 text-center text-xs font-bold text-slate-400">
                              কোনো প্রশ্ন পাওয়া যায়নি।
                            </div>
                          ) : (
                            qbAvailableQuestions.map((q, idx) => {
                              const isAdded = qbQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === q.question);
                              const rawQSub = q.subject || q.subjectName || "General";
                              return (
                                <div key={q.id || idx} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-2xs">
                                  <div className="text-xs text-slate-800 font-semibold flex-1 flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-extrabold text-[#129AE8] bg-blue-50 px-1.5 py-0.5 rounded shrink-0">
                                      {isQuestionBankSubject(rawQSub) ? "আউটডেটেড" : rawQSub}
                                    </span>
                                    <div className="space-y-1">
                                      <MathRenderer content={q.question || q.questionText} />
                                      <QuestionMedia media={q.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleAddQuestionToQbPaper(q)}
                                    disabled={isAdded}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 cursor-pointer ${
                                      isAdded
                                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    }`}
                                  >
                                    {isAdded ? "যুক্ত আছে ✓" : "+ যোগ করুন"}
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selected Questions Preview */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>৭. প্রশ্নপত্রে যুক্ত প্রশ্নসমূহ ({toBanglaDigits(qbQuestions.length)} টি):</span>
                      </h4>
                      {qbQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            requestDeleteConfirmation({
                              title: "সব প্রশ্ন পরিষ্কার করার সতর্কবার্তা",
                              itemName: `${toBanglaDigits(qbQuestions.length)} টি যুক্ত প্রশ্ন`,
                              message: "আপনি কি নিশ্চিত যে প্রশ্নপত্র থেকে যুক্ত করা সবগুলো প্রশ্ন একসাথে মুছে ফেলতে চান?",
                              confirmLabel: "হ্যাঁ, সব মুছুন",
                              onConfirm: () => setQbQuestions([]),
                            });
                          }}
                          className="text-[11px] font-extrabold text-rose-600 hover:underline cursor-pointer"
                        >
                          সব প্রশ্ন পরিষ্কার করুন
                        </button>
                      )}
                    </div>

                    {qbLoadingQuestions && qbQuestions.length === 0 ? (
                      <div className="p-6 border-2 border-dashed border-blue-200 bg-blue-50/40 rounded-2xl text-center text-xs font-bold text-[#129AE8] flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>প্রশ্নসমূহ লোড হচ্ছে...</span>
                      </div>
                    ) : qbQuestions.length === 0 ? (
                      <div className="p-5 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs font-bold text-slate-400">
                        এখনো কোনো প্রশ্ন যুক্ত হয়নি। উপরের JSON ইমপোর্ট অথবা এমসিকিউ ভান্ডার থেকে প্রশ্ন যোগ করুন।
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {qbQuestions.map((pq, idx) => (
                          <div key={idx} className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3">
                            <div className="text-xs text-slate-800 font-bold flex items-center gap-2 min-w-0">
                              <span className="w-6 h-6 bg-blue-100 text-[#129AE8] rounded-full flex items-center justify-center text-[10px] font-black shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0 truncate space-y-1">
                                <MathRenderer content={pq.question || pq.questionText} />
                                <QuestionMedia media={pq.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const preview = String(pq.question || pq.questionText || "").replace(/<[^>]+>/g, "").slice(0, 70);
                                requestDeleteConfirmation({
                                  title: "প্রশ্ন সরানোর সতর্কবার্তা",
                                  itemName: preview ? `#${idx + 1}: ${preview}` : `প্রশ্ন #${idx + 1}`,
                                  message: "আপনি কি নিশ্চিত যে এই প্রশ্নটি প্রশ্নপত্রের তালিকা থেকে সরিয়ে ফেলতে চান?",
                                  confirmLabel: "হ্যাঁ, সরান",
                                  onConfirm: () => setQbQuestions((prev) => prev.filter((_, i) => i !== idx)),
                                });
                              }}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg shrink-0 cursor-pointer"
                              title="সরান"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={qbSavingPaper}
                      className="bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/20 cursor-pointer flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>
                        {qbSavingPaper
                          ? "সংরক্ষণ হচ্ছে..."
                          : qbEditingPaperId
                          ? "প্রশ্নপত্র আপডেট করুন"
                          : "প্রশ্ন ব্যাংকে যুক্ত করুন"}
                      </span>
                    </button>
                  </div>
                </form>
              </div>

              {/* 3. Published Question Bank Papers List (Sorted Latest First) */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#129AE8]" />
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      প্রশ্ন ব্যাংকের সংরক্ষিত প্রশ্নপত্র ({toBanglaDigits(questionBankPapers.length)} টি) — লেটেস্ট ডেট সবার আগে
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={async () => {
                        setQbSyncing(true);
                        try {
                          const [refreshed, counts] = await Promise.all([
                            fetchExamPapersFromDb(true),
                            fetchExamParticipantCountsFromDb(true),
                          ]);
                          setExamPapers(refreshed);
                          if (counts) setExamParticipantCounts(counts);
                          triggerNotification("success", "✅ সার্ভার থেকে প্রশ্ন ব্যাংক সিঙ্ক সম্পন্ন হয়েছে!");
                        } catch {
                          triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
                        } finally {
                          setQbSyncing(false);
                        }
                      }}
                      disabled={qbSyncing}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${qbSyncing ? "animate-spin" : ""}`} />
                      <span>{qbSyncing ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
                    </button>

                    <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      {[20, 50, 100].map((lim) => (
                        <button
                          key={lim}
                          type="button"
                          onClick={() => setQbDisplayLimit(lim)}
                          className={`px-2 py-1 text-xs font-black rounded-lg cursor-pointer ${
                            qbDisplayLimit === lim ? "bg-[#129AE8] text-white" : "text-slate-600 hover:bg-slate-200/60"
                          }`}
                        >
                          {lim}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Filter Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
                  <select
                    value={qbFilterSub}
                    onChange={(e) => setQbFilterSub(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8] cursor-pointer"
                  >
                    <option value="all">সকল সাব-সাবজেক্ট ({questionBankPapers.length} টি)</option>
                    {qbSubSubjectsList.map((sub) => (
                      <option key={sub.id || sub.name} value={sub.name}>{sub.name}</option>
                    ))}
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={qbSearchPaper}
                      onChange={(e) => setQbSearchPaper(e.target.value)}
                      placeholder="শিরোনাম বা সাল দিয়ে খুঁজুন (যেমন: ৫০ তম, ২০২৬, প্রধান শিক্ষক)..."
                      className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8]"
                    />
                    {qbSearchPaper && (
                      <button
                        type="button"
                        onClick={() => setQbSearchPaper("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sorted Question Bank List */}
                {(() => {
                  const filteredQb = questionBankPapers.filter((p) => {
                    if (qbFilterSub !== "all") {
                      const pSub = (p.subSubject || p.subject || "").trim().toLowerCase();
                      if (pSub !== qbFilterSub.trim().toLowerCase()) return false;
                    }
                    if (qbSearchPaper.trim()) {
                      const q = qbSearchPaper.trim().toLowerCase();
                      const matchTitle = (p.title || "").toLowerCase().includes(q);
                      const matchDate = (p.examDate || "").toLowerCase().includes(q);
                      const matchSub = (p.subSubject || "").toLowerCase().includes(q);
                      if (!matchTitle && !matchDate && !matchSub) return false;
                    }
                    return true;
                  });

                  const visibleQb = filteredQb.slice(0, qbDisplayLimit);

                  if (visibleQb.length === 0) {
                    return (
                      <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                        প্রশ্ন ব্যাংকে এখনো কোনো প্রশ্নপত্র যুক্ত হয়নি। উপরের ফর্ম থেকে যুক্ত করুন।
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {visibleQb.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        const durationMins = Math.max(
                          1,
                          Math.round((paper.totalDurationSeconds || qCount * 36) / 60)
                        );
                        const dateInfo = parseQuestionBankDateInfo(paper);
                        const formattedDate =
                          dateInfo.year > 0
                            ? formatQuestionBankDisplayDate(
                                dateInfo.year,
                                dateInfo.month > 0 ? dateInfo.month : undefined
                              )
                            : paper.examDate || "";

                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleViewExamPaperDetails(paper)}
                            className="p-4 bg-slate-50/80 border border-slate-200/80 hover:border-blue-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer group"
                          >
                            <div className="space-y-1.5 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black text-[#129AE8] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                                  প্রশ্ন ব্যাংক
                                </span>
                                {paper.subSubject && (
                                  <span className="text-[10px] font-extrabold text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                                    {paper.subSubject}
                                  </span>
                                )}
                                {paper.examNumber && paper.examNumber.trim() !== "" && (
                                  <span className="text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                                    পরীক্ষা নং- {paper.examNumber.trim()}
                                  </span>
                                )}
                                {formattedDate && (
                                  <span className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#129AE8]" />
                                    {formattedDate}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#129AE8] transition-colors">
                                {paper.title}
                              </h4>

                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                </p>
                              )}

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-blue-200 bg-blue-50 text-[#129AE8]">
                                  {toBanglaDigits(durationMins)} মিনিট
                                </span>
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                                  {toBanglaDigits(qCount)}টি প্রশ্ন
                                </span>
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 inline-flex items-center gap-1">
                                  <Users className="w-3 h-3 shrink-0" />
                                  <span>রিয়েল দিয়েছে: {toBanglaDigits(examParticipantCounts[paper.id] || 0)} জন</span>
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleViewExamPaperDetails(paper)}
                                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>দেখুন</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditQbPaper(paper)}
                                className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExamPaper(paper.id, paper.title)}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                title="ডিলেট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
  );
}
