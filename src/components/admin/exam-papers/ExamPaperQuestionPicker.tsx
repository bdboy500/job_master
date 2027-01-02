"use client";

import React from "react";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import { Check, CheckSquare, Database, Compass, Sparkles, RefreshCw, Trash2, RotateCcw } from "lucide-react";

export interface ExamPaperQuestionPickerProps {
  SUBJECTS: string[];
  paperExamType: string;
  paperTargetCount: number;
  setPaperTargetCount: (cnt: number) => void;
  paperHasFetched: boolean;
  paperQuestionsCacheRef: React.MutableRefObject<Map<string, any>>;
  loadPaperQuestionsFromDb: (subjects: string[], query: string, force?: boolean, count?: number) => void;
  paperSearchSubjects: string[];
  paperSearchQuery: string;
  setPaperSearchQuery: (q: string) => void;
  paperLoadingQuestions: boolean;
  handleAutoFillQuestions: () => void;
  togglePaperSearchSubject: (s: string) => void;
  paperAvailableQuestions: any[];
  paperQuestions: any[];
  handleSelectAllAvailableQuestions: () => void;
  handleAddQuestionToPaper: (q: any) => void;
  handleResetAllPaperQuestions: () => void;
  handleRemoveQuestionFromPaper: (idx: number) => void;
}

const ExamPaperQuestionPicker = React.memo(function ExamPaperQuestionPicker({
  SUBJECTS,
  paperExamType,
  paperTargetCount,
  setPaperTargetCount,
  paperHasFetched,
  paperQuestionsCacheRef,
  loadPaperQuestionsFromDb,
  paperSearchSubjects,
  paperSearchQuery,
  setPaperSearchQuery,
  paperLoadingQuestions,
  handleAutoFillQuestions,
  togglePaperSearchSubject,
  paperAvailableQuestions,
  paperQuestions,
  handleSelectAllAvailableQuestions,
  handleAddQuestionToPaper,
  handleResetAllPaperQuestions,
  handleRemoveQuestionFromPaper,
}: ExamPaperQuestionPickerProps) {
  return (
    <>
      {/* Row 3: Target Question Count & Timer Calc */}
      <div className="p-4 bg-blue-50/50 border border-blue-100/80 rounded-2xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-[#129AE8]" />
            <span>৬. প্রতি সেটে কতটি প্রশ্ন থাকবে (Question Capacity):</span>
          </label>

          <div className="flex items-center gap-1.5">
            {[10, 20, 50, 100, 200].map((cnt) => (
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

              {SUBJECTS.filter((s) => paperExamType === "special" || s !== "BCS Health Question").map((s) => {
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
              })}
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
                    (প্রশ্নপত্রে যুক্ত: {paperAvailableQuestions.filter((q) => paperQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === q.question)).length} টি)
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
                বিষয় ফিল্টারে ক্লিক করুন অথবা &apos;প্রশ্ন লোড করুন&apos; বাটনে ক্লিক করে প্রশ্ন দেখুন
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
            paperAvailableQuestions.map((q, idx) => {
              const isAdded = paperQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === q.question);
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
            এখনো কোনো প্রশ্ন যোগ করা হয়নি! উপরের সার্চ বক্স থেকে অথবা &quot;অটো সিলেক্ট&quot; বাটনে ক্লিক করে প্রশ্ন যোগ করুন।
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
    </>
  );
});

export default ExamPaperQuestionPicker;
