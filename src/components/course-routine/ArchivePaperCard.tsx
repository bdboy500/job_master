"use client";

import React from "react";
import { Award, FileText, RefreshCw, Share2 } from "lucide-react";
import { ExamPaper } from "../../lib/exams";
import { triggerAndroidInterstitialAd } from "../../lib/android_bridge";

interface ArchivePaperCardProps {
  paper: ExamPaper;
  formattedDate: string;
  onStartExam: (paper: ExamPaper) => void;
  onOpenPaperQuestions: (paper: ExamPaper) => void;
  onViewLeaderboard?: (paper: ExamPaper) => void;
  onSelectSyllabus: (paper: ExamPaper) => void;
  onSharePaper: (paper: ExamPaper) => void;
  onPlayClick: () => void;
}

const ArchivePaperCard = React.memo(function ArchivePaperCard({
  paper,
  formattedDate,
  onStartExam,
  onOpenPaperQuestions,
  onViewLeaderboard,
  onSelectSyllabus,
  onSharePaper,
  onPlayClick,
}: ArchivePaperCardProps) {
  return (
    <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all space-y-3 text-left">
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-400">
          <span>{formattedDate}</span>
          <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 font-black">আর্কাইভ</span>
        </div>
        <h4 className="font-black text-sm sm:text-base text-slate-900 leading-snug">
          {paper.title}
        </h4>
        <p className="text-[11px] sm:text-xs font-bold text-slate-500 flex items-center gap-2 flex-wrap">
          <span>প্রশ্ন: {paper.questionCount || paper.questions?.length || 20} টি</span>
          <span>•</span>
          <span>সময়: {Math.ceil(((paper.questionCount || paper.questions?.length || 20) * 36) / 60)} মিনিট</span>
          {paper.topic && paper.topic.trim() !== "" && (
            <>
              <span>•</span>
              <span className="text-slate-600 font-semibold">
                <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
              </span>
            </>
          )}
        </p>
      </div>

      {/* Action Buttons: অনুশীলন করুন, প্রশ্নপত্র (ACTIVE), মেধা তালিকা, সিলেবাস, Share */}
      <div className="flex items-center gap-1.5 sm:gap-2 pt-1 border-t border-slate-100 flex-wrap sm:flex-nowrap">
        <button
          type="button"
          onClick={() => {
            onStartExam(paper);
            onPlayClick();
          }}
          className="flex-1 py-2 sm:py-2.5 px-3 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/80 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[90px]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>অনুশীলন</span>
        </button>

        {/* প্রশ্নপত্র বাটন: আর্কাইভের জন্য এক্টিভ (Active for archive) */}
        <button
          type="button"
          onClick={() => onOpenPaperQuestions(paper)}
          className="py-2 sm:py-2.5 px-2.5 sm:px-3 bg-purple-100 hover:bg-purple-200/70 border border-purple-300/80 text-purple-800 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black transition-all active:scale-95 cursor-pointer flex items-center gap-1 shrink-0"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>প্রশ্নপত্র</span>
        </button>

        {onViewLeaderboard && (
          <button
            type="button"
            onClick={() => {
              triggerAndroidInterstitialAd("view_exam_result");
              onViewLeaderboard(paper);
              onPlayClick();
            }}
            className="py-2 sm:py-2.5 px-2.5 sm:px-3 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/80 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Award className="w-3.5 h-3.5" />
            <span>মেধা তালিকা</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelectSyllabus(paper)}
          className="py-2 sm:py-2.5 px-2.5 sm:px-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer shrink-0"
        >
          সিলেবাস
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSharePaper(paper);
          }}
          className="p-2 sm:p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl sm:rounded-2xl transition-all active:scale-95 cursor-pointer shrink-0"
          title="শেয়ার করুন"
        >
          <Share2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
});

export default ArchivePaperCard;
