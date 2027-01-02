"use client";

import React from "react";
import { BookOpen, HelpCircle, Timer, X } from "lucide-react";
import { ExamPaper } from "../../lib/exams";

interface ExamSyllabusModalProps {
  paper: ExamPaper;
  onClose: () => void;
}

const ExamSyllabusModal = React.memo(function ExamSyllabusModal({
  paper,
  onClose,
}: ExamSyllabusModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-md w-full shadow-2xl border border-slate-100 space-y-4 animate-scale-up text-left">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-[#129AE8] flex items-center justify-center font-black">
              <BookOpen className="w-4 h-4" />
            </div>
            <h4 className="font-black text-base text-slate-800">পরীক্ষার সিলেবাস</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <h5 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">পরীক্ষার নাম</h5>
            <p className="font-black text-sm text-slate-800 mt-0.5">{paper.title}</p>
          </div>

          <div className="p-3.5 bg-blue-50/70 rounded-2xl border border-blue-200/80 space-y-1">
            <h5 className="text-xs font-black text-[#129AE8] uppercase tracking-wide">সিলেবাস ও বিষয় বিবরণ</h5>
            <p className="text-xs font-bold text-slate-700 leading-relaxed pt-0.5">
              {paper.topic || "এই পরীক্ষার নির্দিষ্ট কোনো সিলেবাস নেই। সাধারণ পাঠ্যক্রম ও বিষয়ভিত্তিক প্রস্তুতি অনুযায়ী পরীক্ষা অনুষ্ঠিত হবে।"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-bold text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
              <span>প্রশ্ন: {paper.questionCount || 20} টি</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Timer className="w-4 h-4 text-purple-500 shrink-0" />
              <span>সময়: {Math.ceil(((paper.questionCount || 20) * 36) / 60)} মিনিট</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 bg-[#129AE8] hover:bg-[#0E82C6] text-white font-black rounded-xl text-xs sm:text-sm active:scale-95 transition-all cursor-pointer shadow-md shadow-blue-600/20"
        >
          বন্ধ করুন
        </button>
      </div>
    </div>
  );
});

export default ExamSyllabusModal;
