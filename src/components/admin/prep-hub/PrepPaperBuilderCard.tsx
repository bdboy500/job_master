"use client";

import React from "react";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import { Plus, Trash2, Check, CheckSquare, Database, FileText, Sparkles, RefreshCw, Upload } from "lucide-react";
import { toBanglaDigits } from "@/src/lib/exams";

export interface PrepPaperBuilderCardProps {
  prepBuilderRef: React.RefObject<HTMLDivElement | null>;
  SUBJECTS: string[];
  prepSubjectsList: any[];
  getAdminSubOptions: (cat: string, id: string) => { id: string; name: string }[];
  prepPaperEditingId: string | null;
  resetPrepPaperForm: () => void;
  handleSavePrepPaper: (e: React.FormEvent) => void;
  prepPaperTitle: string;
  setPrepPaperTitle: (val: string) => void;
  prepPaperTopic: string;
  setPrepPaperTopic: (val: string) => void;
  paperPrepSubjectId: string;
  setPaperPrepSubjectId: (val: string) => void;
  paperPrepSubSubject: string;
  setPaperPrepSubSubject: (val: string) => void;
  prepPaperBulkJsonOpen: boolean;
  setPrepPaperBulkJsonOpen: (val: boolean) => void;
  prepPaperBulkJsonText: string;
  setPrepPaperBulkJsonText: (val: string) => void;
  handlePrepPaperBulkJsonImport: (content: string) => void;
  prepPaperTargetCount: number;
  setPrepPaperTargetCount: (val: number) => void;
  loadPrepPaperQuestionsFromDb: (subjects: string[], query: string, count: number) => void;
  prepPaperSearchSubjects: string[];
  prepPaperSearchQuery: string;
  setPrepPaperSearchQuery: (val: string) => void;
  prepPaperLoadingQuestions: boolean;
  handlePrepPaperAutoFill: () => void;
  togglePrepPaperSearchSubject: (sub: string) => void;
  prepPaperHasFetched: boolean;
  prepPaperAvailableQuestions: any[];
  handlePrepPaperSelectAllAvailable: () => void;
  prepPaperQuestions: any[];
  setPrepPaperQuestions: React.Dispatch<React.SetStateAction<any[]>>;
  handleAddQuestionToPrepPaper: (q: any) => void;
  prepPaperSaving: boolean;
  requestDeleteConfirmation: (config: {
    title: string;
    itemName: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  }) => void;
}

const PrepPaperBuilderCard = React.memo(function PrepPaperBuilderCard({
  prepBuilderRef,
  SUBJECTS,
  prepSubjectsList,
  getAdminSubOptions,
  prepPaperEditingId,
  resetPrepPaperForm,
  handleSavePrepPaper,
  prepPaperTitle,
  setPrepPaperTitle,
  prepPaperTopic,
  setPrepPaperTopic,
  paperPrepSubjectId,
  setPaperPrepSubjectId,
  paperPrepSubSubject,
  setPaperPrepSubSubject,
  prepPaperBulkJsonOpen,
  setPrepPaperBulkJsonOpen,
  prepPaperBulkJsonText,
  setPrepPaperBulkJsonText,
  handlePrepPaperBulkJsonImport,
  prepPaperTargetCount,
  setPrepPaperTargetCount,
  loadPrepPaperQuestionsFromDb,
  prepPaperSearchSubjects,
  prepPaperSearchQuery,
  setPrepPaperSearchQuery,
  prepPaperLoadingQuestions,
  handlePrepPaperAutoFill,
  togglePrepPaperSearchSubject,
  prepPaperHasFetched,
  prepPaperAvailableQuestions,
  handlePrepPaperSelectAllAvailable,
  prepPaperQuestions,
  setPrepPaperQuestions,
  handleAddQuestionToPrepPaper,
  prepPaperSaving,
  requestDeleteConfirmation,
}: PrepPaperBuilderCardProps) {
  const subOptions = getAdminSubOptions("prep_hub", paperPrepSubjectId);
  const hasSubs = subOptions.length > 0;

  return (
    <div ref={prepBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-5 scroll-mt-4">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 stroke-[2.2px]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
              {prepPaperEditingId ? "প্রিপারেশন হাবের প্রশ্নপত্র এডিট করুন" : "প্রিপারেশন হাবে নতুন প্রশ্নপত্র তৈরি করুন"}
            </h3>
            <p className="text-[11px] font-bold text-slate-400">
              এখানে তৈরি প্রশ্নপত্র লাইভ/আসন্ন/আর্কাইভ এক্সাম লিস্টে দেখাবে না — শুধুমাত্র প্রিপারেশন হাবের ভেতরে থাকবে (কোনো তারিখ বা সময়সূচির প্রয়োজন নেই)।
            </p>
          </div>
        </div>

        {prepPaperEditingId && (
          <button
            type="button"
            onClick={resetPrepPaperForm}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            বাতিল করুন
          </button>
        )}
      </div>

      <form onSubmit={handleSavePrepPaper} className="space-y-5">
        {/* Title & Topic */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              ১. প্রশ্নপত্রের শিরোনাম (Title) *
            </label>
            <input
              type="text"
              placeholder="যেমন: বাংলা ব্যাকরণ — ধ্বনি ও বর্ণ টেস্ট ০১"
              value={prepPaperTitle}
              onChange={(e) => setPrepPaperTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              ২. টপিক / বিবরণ (ঐচ্ছিক)
            </label>
            <input
              type="text"
              placeholder="যেমন: ধ্বনি ও বর্ণ, সন্ধি, সমাস ইত্যাদি"
              value={prepPaperTopic}
              onChange={(e) => setPrepPaperTopic(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
            />
          </div>
        </div>

        {/* Prep Subject & Sub-Subject */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              ৩. প্রিপারেশন সাবজেক্ট (Prep Subject) *
            </label>
            <select
              value={paperPrepSubjectId}
              onChange={(e) => {
                const val = e.target.value;
                setPaperPrepSubjectId(val);
                const list = getAdminSubOptions("prep_hub", val);
                setPaperPrepSubSubject(list.length > 0 ? list[0].id : "");
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 cursor-pointer"
              required
            >
              {prepSubjectsList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.bnName || s.name} {s.sub ? `(${s.sub})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className={`text-[11px] font-extrabold uppercase block pl-1 ${hasSubs ? "text-[#129AE8]" : "text-slate-400"}`}>
              ৩.১ সাব-সাবজেক্ট / পেপার (Sub-Subject) {hasSubs ? "*" : "(প্রযোজ্য নয়)"}
            </label>
            <select
              value={hasSubs ? paperPrepSubSubject : ""}
              disabled={!hasSubs}
              onChange={(e) => setPaperPrepSubSubject(e.target.value)}
              className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all ${
                hasSubs
                  ? "bg-blue-50/50 border border-blue-200/90 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 text-slate-800 cursor-pointer"
                  : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
              }`}
              required={hasSubs}
            >
              {hasSubs ? (
                subOptions.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              ) : (
                <option value="">কোনো সাব-সাবজেক্ট নেই (সরাসরি যুক্ত হবে)</option>
              )}
            </select>
          </div>
        </div>

        {/* Bulk JSON Import Drawer */}
        <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#129AE8]" />
              <span className="text-xs font-black text-slate-800">
                ৪. প্রশ্ন যুক্ত করার দ্রুত মাধ্যম (JSON ফাইল / পেস্ট অথবা সার্ভার ব্যাংক)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setPrepPaperBulkJsonOpen(!prepPaperBulkJsonOpen)}
              className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-blue-200 text-[#129AE8] rounded-xl text-xs font-black transition-all cursor-pointer"
            >
              {prepPaperBulkJsonOpen ? "JSON বক্স বন্ধ করুন" : "📥 JSON দিয়ে একসাথে প্রশ্ন যোগ করুন"}
            </button>
          </div>

          {prepPaperBulkJsonOpen && (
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
                        setPrepPaperBulkJsonText(content);
                        handlePrepPaperBulkJsonImport(content);
                      };
                      reader.readAsText(file);
                      ev.target.value = "";
                    }}
                  />
                </label>
              </div>

              <textarea
                rows={5}
                value={prepPaperBulkJsonText}
                onChange={(e) => setPrepPaperBulkJsonText(e.target.value)}
                placeholder='[{"question":"বাংলাদেশের রাজধানী কোনটি?","options":["ঢাকা","খুলনা","সিলেট","রাজশাহী"],"correctIndex":0,"explanation":"ঢাকা বাংলাদেশের রাজধানী।"}]'
                className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => handlePrepPaperBulkJsonImport(prepPaperBulkJsonText)}
                  className="px-4 py-2 bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs rounded-xl cursor-pointer"
                >
                  JSON প্রশ্নগুলো যুক্ত করুন
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Question Picker */}
        <div className="space-y-3 pt-1">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-[#129AE8]" />
              <span>৫. এমসিকিউ ভান্ডার থেকে প্রশ্ন সার্চ ও যোগ করুন:</span>
            </h4>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {[10, 20, 50, 100, 200].map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setPrepPaperTargetCount(cnt)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                    prepPaperTargetCount === cnt
                      ? "bg-slate-800 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cnt} টি
                </button>
              ))}
              <button
                type="button"
                onClick={() => loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount)}
                disabled={prepPaperLoadingQuestions}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${prepPaperLoadingQuestions ? "animate-spin" : ""}`} />
                <span>{prepPaperLoadingQuestions ? "লোড হচ্ছে..." : "🔍 প্রশ্ন লোড করুন"}</span>
              </button>
              <button
                type="button"
                onClick={handlePrepPaperAutoFill}
                disabled={prepPaperLoadingQuestions}
                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Auto Fill</span>
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pl-0.5">
              <span>সাবজেক্ট ফিল্টার (একাধিক সাবজেক্ট সিলেক্ট করা যাবে):</span>
              <span className="text-[#129AE8] font-extrabold">
                {prepPaperSearchSubjects.length === 0 || prepPaperSearchSubjects.includes("All")
                  ? "সকল বিষয় (All)"
                  : `সিলেক্টেড: ${prepPaperSearchSubjects.length} টি বিষয়`}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200/80 rounded-2xl max-h-32 overflow-y-auto">
              <button
                type="button"
                onClick={() => togglePrepPaperSearchSubject("All")}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer ${
                  prepPaperSearchSubjects.length === 0 || prepPaperSearchSubjects.includes("All")
                    ? "bg-purple-600 text-white shadow-2xs"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                🌐 সকল বিষয় (All)
              </button>

              {SUBJECTS.filter((s) => s !== "BCS Health Question").map((s) => {
                const isSelected = !prepPaperSearchSubjects.includes("All") && prepPaperSearchSubjects.includes(s);
                return (
                  <button
                    type="button"
                    key={s}
                    onClick={() => togglePrepPaperSearchSubject(s)}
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
              })}
            </div>
          </div>

          <input
            type="text"
            placeholder="প্রশ্ন, গণিত সমীকরণ বা কীওয়ার্ড দিয়ে সার্চ করুন..."
            value={prepPaperSearchQuery}
            onChange={(e) => setPrepPaperSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount);
              }
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#129AE8]"
          />

          {prepPaperHasFetched && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-blue-50/70 border border-blue-200/80 rounded-xl">
                <span className="text-xs font-extrabold text-slate-800">
                  লোডকৃত প্রশ্ন: <strong className="text-[#129AE8]">{prepPaperAvailableQuestions.length}</strong> টি
                </span>
                <button
                  type="button"
                  onClick={handlePrepPaperSelectAllAvailable}
                  disabled={prepPaperAvailableQuestions.length === 0}
                  className="px-3 py-1.5 bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-200 text-white font-black text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>সিলেক্ট অল (সব যোগ করুন)</span>
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50 p-2 space-y-1.5">
                {prepPaperAvailableQuestions.length === 0 ? (
                  <div className="p-4 text-center text-xs font-bold text-slate-400">
                    কোনো প্রশ্ন পাওয়া যায়নি।
                  </div>
                ) : (
                  prepPaperAvailableQuestions.map((q, idx) => {
                    const isAdded = prepPaperQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === q.question);
                    const rawQSub = q.subject || q.subjectName || "General";
                    return (
                      <div key={q.id || idx} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-2xs">
                        <div className="text-xs text-slate-800 font-semibold flex-1 flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-extrabold text-[#129AE8] bg-blue-50 px-1.5 py-0.5 rounded shrink-0">
                            {rawQSub}
                          </span>
                          <div className="space-y-1">
                            <MathRenderer content={q.question || q.questionText} />
                            <QuestionMedia media={q.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddQuestionToPrepPaper(q)}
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
              <span>৬. প্রশ্নপত্রে যুক্ত প্রশ্নসমূহ ({toBanglaDigits(prepPaperQuestions.length)} টি):</span>
            </h4>
            {prepPaperQuestions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  requestDeleteConfirmation({
                    title: "সব প্রশ্ন পরিষ্কার করার সতর্কবার্তা",
                    itemName: `${toBanglaDigits(prepPaperQuestions.length)} টি যুক্ত প্রশ্ন`,
                    message: "আপনি কি নিশ্চিত যে প্রশ্নপত্র থেকে যুক্ত করা সবগুলো প্রশ্ন একসাথে মুছে ফেলতে চান?",
                    confirmLabel: "হ্যাঁ, সব মুছুন",
                    onConfirm: () => setPrepPaperQuestions([]),
                  });
                }}
                className="text-[11px] font-extrabold text-rose-600 hover:underline cursor-pointer"
              >
                সব প্রশ্ন পরিষ্কার করুন
              </button>
            )}
          </div>

          {prepPaperLoadingQuestions && prepPaperQuestions.length === 0 ? (
            <div className="p-6 border-2 border-dashed border-blue-200 bg-blue-50/40 rounded-2xl text-center text-xs font-bold text-[#129AE8] flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>প্রশ্নসমূহ লোড হচ্ছে...</span>
            </div>
          ) : prepPaperQuestions.length === 0 ? (
            <div className="p-5 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs font-bold text-slate-400">
              এখনো কোনো প্রশ্ন যুক্ত হয়নি। উপরের JSON ইমপোর্ট অথবা এমসিকিউ ভান্ডার থেকে প্রশ্ন যোগ করুন।
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {prepPaperQuestions.map((pq, idx) => (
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
                        onConfirm: () => setPrepPaperQuestions((prev) => prev.filter((_, i) => i !== idx)),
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
            disabled={prepPaperSaving}
            className="bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/20 cursor-pointer flex items-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            <span>
              {prepPaperSaving
                ? "সংরক্ষণ হচ্ছে..."
                : prepPaperEditingId
                ? "প্রশ্নপত্র আপডেট করুন"
                : "প্রিপারেশন হাবে যুক্ত করুন"}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
});

export default PrepPaperBuilderCard;
