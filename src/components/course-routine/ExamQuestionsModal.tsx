"use client";

import React from "react";
import { AlertCircle, BookOpen, Check, CheckCircle2, Eye, EyeOff, HelpCircle, Loader2, X } from "lucide-react";
import { ExamPaper } from "../../lib/exams";
import MathRenderer from "../MathRenderer";
import QuestionMedia from "../QuestionMedia";

function getQuestionCorrectIndex(q: any): number {
  const candidates = [
    q?.correctIndex,
    q?.correctOptionIndex,
    q?.correct_index,
    q?.correct_option_index,
    q?.correctAnswer,
  ];
  for (const val of candidates) {
    if (typeof val === "number" && !isNaN(val) && val >= 0) return val;
    if (typeof val === "string" && val.trim() !== "") {
      const num = parseInt(val.trim(), 10);
      if (!isNaN(num) && num >= 0 && num <= 10) return num;
    }
  }
  if (typeof q?.correctAnswer === "string" && Array.isArray(q.options)) {
    const idx = q.options.findIndex((opt: string) => opt?.trim() === q.correctAnswer?.trim());
    if (idx >= 0) return idx;
  }
  return 0;
}

interface ExamQuestionsModalProps {
  paper: ExamPaper;
  isLoadingQuestions: boolean;
  questionsLoadError: string | null;
  revealedAnswers: Record<number, boolean>;
  revealedExplanations: Record<number, boolean>;
  userSelectedOptions: Record<number, number>;
  showAllAnswers: boolean;
  onToggleShowAllAnswers: () => void;
  onOptionSelect: (qIdx: number, optIdx: number) => void;
  onToggleRevealAnswer: (qIdx: number) => void;
  onToggleRevealExplanation: (qIdx: number) => void;
  onRetry: (paper: ExamPaper) => void;
  onClose: () => void;
}

const ExamQuestionsModal = React.memo(function ExamQuestionsModal({
  paper,
  isLoadingQuestions,
  questionsLoadError,
  revealedAnswers,
  revealedExplanations,
  userSelectedOptions,
  showAllAnswers,
  onToggleShowAllAnswers,
  onOptionSelect,
  onToggleRevealAnswer,
  onToggleRevealExplanation,
  onRetry,
  onClose,
}: ExamQuestionsModalProps) {
  const paperQuestions = Array.isArray(paper.questions) ? paper.questions : [];
  const displayCount =
    isLoadingQuestions && paperQuestions.length === 0
      ? paper.questionCount || 0
      : paperQuestions.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-100 animate-scale-up text-left overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-600 via-[#129AE8] to-amber-500 text-white flex items-center justify-between shrink-0 shadow-sm">
          <div className="space-y-0.5 min-w-0 pr-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black bg-white/20 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                প্রশ্নপত্র ও সমাধান
              </span>
              <span className="text-[10px] font-bold text-white/90">
                মোট {displayCount} টি প্রশ্ন
              </span>
            </div>
            <h3 className="font-black text-sm sm:text-base text-white truncate">
              {paper.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {paperQuestions.length > 0 && (
              <button
                type="button"
                onClick={onToggleShowAllAnswers}
                className="hidden sm:flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-black transition-all cursor-pointer"
                title={showAllAnswers ? "উত্তর লুকান" : "সব উত্তর দেখুন"}
              >
                {showAllAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showAllAnswers ? "উত্তর লুকান" : "সব উত্তর দেখুন"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 hover:bg-white/20 rounded-full text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sub-bar for mobile toggle */}
        {paperQuestions.length > 0 && (
          <div className="sm:hidden px-4 py-2 bg-blue-50 border-b border-blue-100 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-600">
              যেকোনো অপশনে ক্লিক করে উত্তর যাচাই করুন
            </span>
            <button
              type="button"
              onClick={onToggleShowAllAnswers}
              className="px-2.5 py-1 rounded-lg bg-[#129AE8] text-white text-[11px] font-black cursor-pointer flex items-center gap-1"
            >
              {showAllAnswers ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{showAllAnswers ? "লুকান" : "সব উত্তর"}</span>
            </button>
          </div>
        )}

        {/* Scrollable Questions List */}
        <div className="p-3 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {isLoadingQuestions && paperQuestions.length === 0 ? (
            <div className="py-14 flex flex-col items-center justify-center gap-3 text-center">
              <Loader2 className="w-8 h-8 text-[#129AE8] animate-spin" />
              <p className="text-sm font-black text-slate-700">সার্ভার থেকে প্রশ্নপত্র লোড হচ্ছে...</p>
              <p className="text-xs font-bold text-slate-400">অনুগ্রহ করে কিছুক্ষণ অপেক্ষা করুন</p>
            </div>
          ) : questionsLoadError && paperQuestions.length === 0 ? (
            <div className="py-12 px-4 flex flex-col items-center justify-center gap-3 text-center">
              <AlertCircle className="w-9 h-9 text-rose-500" />
              <p className="text-sm font-black text-slate-800">{questionsLoadError}</p>
              <button
                type="button"
                onClick={() => onRetry(paper)}
                className="px-4 py-2 bg-[#129AE8] text-white text-xs font-black rounded-xl cursor-pointer active:scale-95 transition-all"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : paperQuestions.length === 0 ? (
            <div className="py-12 px-4 flex flex-col items-center justify-center gap-2 text-center">
              <HelpCircle className="w-9 h-9 text-slate-300" />
              <p className="text-sm font-black text-slate-700">এই প্রশ্নপত্রে এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।</p>
            </div>
          ) : (
            paperQuestions.map((q: any, qIdx: number) => {
              const correctIdx = getQuestionCorrectIndex(q);
              const isAnswerRevealed =
                revealedAnswers[qIdx] !== undefined ? revealedAnswers[qIdx] : showAllAnswers;
              const isExpRevealed = !!revealedExplanations[qIdx];
              const userChoice = userSelectedOptions[qIdx];
              const qText = q.question || q.questionText || q.question_text || q.title || `প্রশ্ন ${qIdx + 1}`;
              const optionsList: string[] = Array.isArray(q.options) ? q.options : [];
              const explanation = q.explanation || "";
              const qSub = q.subject || q.subjectName;

              return (
                <div
                  key={q.id || qIdx}
                  className="p-3.5 sm:p-4.5 bg-slate-50/80 border border-slate-200/80 rounded-2xl sm:rounded-3xl space-y-3 transition-all hover:border-blue-200"
                >
                  {/* Question Text */}
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#129AE8] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
                      {qIdx + 1}
                    </span>
                    <div className="flex-1 space-y-1 min-w-0">
                      <h4 className="text-xs sm:text-sm font-black text-slate-900 leading-snug">
                        <MathRenderer content={qText} />
                      </h4>
                      <QuestionMedia media={q.questionImage || q.question_image} variant="question" />
                      {qSub && (
                        <span className="inline-block text-[10px] font-bold bg-blue-100 text-blue-900 px-2 py-0.2 rounded-md">
                          {qSub}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Options Grid (Click to reveal / test answer) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-0 sm:pl-8">
                    {optionsList.map((optText: string, optIdx: number) => {
                      const isCorrect = optIdx === correctIdx;
                      const isSelectedByUser = userChoice === optIdx;

                      let btnStyle = "bg-white border-slate-200/90 text-slate-700 hover:border-blue-300 hover:bg-blue-50/40";

                      if (isAnswerRevealed) {
                        if (isCorrect) {
                          btnStyle = "bg-emerald-50 border-emerald-400 text-emerald-900 font-black shadow-xs ring-1 ring-emerald-300";
                        } else if (isSelectedByUser) {
                          btnStyle = "bg-rose-50 border-rose-300 text-rose-800 font-bold line-through";
                        } else {
                          btnStyle = "bg-white/70 border-slate-200 text-slate-400 opacity-60";
                        }
                      } else if (isSelectedByUser) {
                        btnStyle = "bg-blue-50 border-[#129AE8] text-[#129AE8] font-black";
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() => onOptionSelect(qIdx, optIdx)}
                          className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl text-xs text-left border transition-all flex items-center justify-between cursor-pointer ${btnStyle}`}
                        >
                          <span className="flex items-center gap-2 min-w-0 flex-1">
                            <span
                              className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10.5px] font-black shrink-0 ${
                                isAnswerRevealed && isCorrect
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span className="break-words leading-tight flex-1 min-w-0">
                              {optText && optText.trim() !== "" && <MathRenderer content={optText} />}
                              <QuestionMedia
                                media={q.optionImages?.[optIdx] || q.option_images?.[optIdx]}
                                variant="option"
                                alt={`অপশন ${String.fromCharCode(65 + optIdx)}`}
                              />
                            </span>
                          </span>

                          {isAnswerRevealed && isCorrect && (
                            <span className="text-[10px] font-black text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0 ml-1">
                              <Check className="w-3 h-3 stroke-[2.5px]" />
                              <span>সঠিক উত্তর</span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Separate Answer & Explanation Toggle Buttons */}
                  <div className="pl-0 sm:pl-8 pt-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleRevealAnswer(qIdx)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all border ${
                            isAnswerRevealed
                              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200/80 hover:bg-emerald-100"
                          }`}
                        >
                          {isAnswerRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          <span>{isAnswerRevealed ? "উত্তর লুকান" : "উত্তর দেখুন"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleRevealExplanation(qIdx)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black flex items-center gap-1 cursor-pointer transition-all border ${
                            isExpRevealed
                              ? "bg-amber-100 text-amber-800 border-amber-200"
                              : "bg-amber-50 text-amber-700 border-amber-200/80 hover:bg-amber-100"
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{isExpRevealed ? "ব্যাখ্যা লুকান" : "ব্যাখ্যা দেখুন"}</span>
                        </button>
                      </div>

                      {userChoice !== undefined && (
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            userChoice === correctIdx
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {userChoice === correctIdx ? "আপনার উত্তর সঠিক 🎉" : "আপনার উত্তর ভুল হয়েছে"}
                        </span>
                      )}
                    </div>

                    {/* Answer Box (Shown ONLY when "উত্তর দেখুন" is active) */}
                    {isAnswerRevealed && (
                      <div className="p-2.5 sm:p-3 bg-emerald-50/90 border border-emerald-200/90 rounded-2xl text-xs text-emerald-950 animate-fade-in text-left flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div className="font-extrabold text-emerald-800 leading-snug flex-1 min-w-0">
                          সঠিক উত্তর: {String.fromCharCode(65 + correctIdx)}.{" "}
                          {optionsList[correctIdx] && <MathRenderer content={optionsList[correctIdx] || ""} />}
                          <QuestionMedia media={q.optionImages?.[correctIdx] || q.option_images?.[correctIdx]} variant="option" />
                        </div>
                      </div>
                    )}

                    {/* Explanation Box (Shown ONLY when "ব্যাখ্যা দেখুন" is active) */}
                    {isExpRevealed && (
                      <div className="p-3 bg-amber-50/90 border border-amber-200/90 rounded-2xl text-xs text-amber-950 space-y-1 animate-fade-in text-left">
                        <span className="font-black text-amber-800 block text-[11px] uppercase tracking-wide">
                          💡 ব্যাখ্যা:
                        </span>
                        {explanation || q.explanationImage || q.explanation_image ? (
                          <div className="text-slate-700 leading-relaxed text-[11.5px] font-medium">
                            {explanation && <MathRenderer content={explanation} />}
                            <QuestionMedia media={q.explanationImage || q.explanation_image} variant="explanation" alt="ব্যাখ্যার চিত্র" />
                          </div>
                        ) : (
                          <p className="text-slate-500 italic text-[11px]">
                            এই প্রশ্নের জন্য কোনো অতিরিক্ত ব্যাখ্যা সংরক্ষিত নেই।
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
          <span className="text-xs font-bold text-slate-500">
            মোট {paperQuestions.length} টি প্রশ্নের সেট
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 sm:px-6 py-2 bg-[#129AE8] hover:bg-[#0E82C6] text-white font-black text-xs sm:text-sm rounded-xl cursor-pointer shadow-md shadow-blue-600/20 active:scale-95 transition-all"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
});

export default ExamQuestionsModal;
