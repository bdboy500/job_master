"use client";

import React from "react";
import { Archive, Calendar, ChevronRight, Clock, FileText, Play, Share2 } from "lucide-react";
import { ExamPaper, toBanglaDigits } from "../../lib/exams";
import ArchivePaperCard from "./ArchivePaperCard";

interface RoutinePapersTabProps {
  livePapers: ExamPaper[];
  upcomingPapers: ExamPaper[];
  archivedPapers: ExamPaper[];
  showRecentArchiveOnEmpty: boolean;
  showRecentArchiveWhenNoUpcoming: boolean;
  formatBengaliExamDate: (dateStr?: string) => string;
  onStartExam: (paper: ExamPaper) => void;
  onOpenPaperQuestions: (paper: ExamPaper) => void;
  onViewLeaderboard?: (paper: ExamPaper) => void;
  onSelectSyllabus: (paper: ExamPaper) => void;
  onSharePaper: (paper: ExamPaper) => void;
  onPlayClick: () => void;
  onShowArchiveTab: () => void;
}

const RoutinePapersTab = React.memo(function RoutinePapersTab({
  livePapers,
  upcomingPapers,
  archivedPapers,
  showRecentArchiveOnEmpty,
  showRecentArchiveWhenNoUpcoming,
  formatBengaliExamDate,
  onStartExam,
  onOpenPaperQuestions,
  onViewLeaderboard,
  onSelectSyllabus,
  onSharePaper,
  onPlayClick,
  onShowArchiveTab,
}: RoutinePapersTabProps) {
  const routineTotalCount = livePapers.length + upcomingPapers.length;

  const renderRecentArchiveSlice = (extraTopPadding = "pt-1") => (
    <div className={`space-y-3 ${extraTopPadding}`}>
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Archive className="w-4 h-4 text-purple-600 shrink-0" />
          <span className="text-xs sm:text-sm font-black text-slate-800">
            সর্বশেষ আর্কাইভ প্রশ্নপত্র
          </span>
        </div>
        <span className="text-[11px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200/80 px-2.5 py-0.5 rounded-full">
          {toBanglaDigits(Math.min(5, archivedPapers.length))} টি
        </span>
      </div>

      <div className="space-y-3">
        {archivedPapers.slice(0, 5).map((paper, idx) => (
          <ArchivePaperCard
            key={paper.id || idx}
            paper={paper}
            formattedDate={formatBengaliExamDate(paper.endDateTime || paper.startDateTime || paper.examDate)}
            onStartExam={onStartExam}
            onOpenPaperQuestions={onOpenPaperQuestions}
            onViewLeaderboard={onViewLeaderboard}
            onSelectSyllabus={onSelectSyllabus}
            onSharePaper={onSharePaper}
            onPlayClick={onPlayClick}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={onShowArchiveTab}
        className="w-full py-3 px-4 bg-white hover:bg-blue-50/80 border border-blue-200 hover:border-[#129AE8] text-[#129AE8] rounded-2xl text-xs sm:text-sm font-black shadow-2xs hover:shadow-sm transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <span>আরো দেখুন</span>
        <ChevronRight className="w-4 h-4 stroke-[2.6px]" />
      </button>
    </div>
  );

  return (
    <div className="space-y-4 animate-fade-in">
      {routineTotalCount === 0 ? (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-7 text-center space-y-2.5 shadow-2xs">
            <div className="w-11 h-11 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto text-xl font-black">
              <Calendar className="w-5.5 h-5.5" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-800">
              বর্তমানে কোনো লাইভ বা আসন্ন পরীক্ষা নেই
            </h3>
            <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
              এই বিষয়ের জন্য শীঘ্রই নতুন পরীক্ষার রুটিন প্রকাশ করা হবে। আগের পরীক্ষাগুলো অনুশীলন করতে &apos;আর্কাইভ&apos; ট্যাবে দেখুন।
            </p>
          </div>

          {(showRecentArchiveOnEmpty || showRecentArchiveWhenNoUpcoming) && archivedPapers.length > 0 && (
            renderRecentArchiveSlice("pt-1")
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* LIVE EXAMS (Top priority) */}
          {livePapers.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs sm:text-sm font-black text-emerald-700 uppercase tracking-wide">
                  চলমান লাইভ পরীক্ষা ({livePapers.length} টি)
                </span>
              </div>

              {livePapers.map((paper) => (
                <div
                  key={paper.id}
                  className="bg-white border-2 border-emerald-400/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-xs hover:shadow-md transition-all space-y-3 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-black px-3 py-0.5 rounded-bl-xl uppercase tracking-wider flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                    Live Now
                  </div>

                  <div className="space-y-1 text-left pr-16">
                    <h4 className="font-black text-sm sm:text-base text-slate-900 leading-snug">
                      {paper.title}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-slate-500 flex-wrap">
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
                      <span>•</span>
                      <span className="text-emerald-600 font-extrabold">পূর্ণমান: {paper.totalMarks || paper.questionCount || 20}</span>
                    </div>
                  </div>

                  {/* Card Action Buttons: পরীক্ষা দিন, সিলেবাস, প্রশ্নপত্র (Inactive for live), Share */}
                  <div className="flex items-center gap-1.5 sm:gap-2 pt-1 border-t border-slate-100 flex-wrap sm:flex-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        onStartExam(paper);
                        onPlayClick();
                      }}
                      className="flex-1 py-2 sm:py-2.5 px-3 bg-[#129AE8] hover:bg-[#0E82C6] text-white rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black shadow-md shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer min-w-[90px]"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>পরীক্ষা দিন</span>
                    </button>

                    {/* প্রশ্নপত্র বাটন: লাইভ এক্সামের সময় আন-অ্যাক্টিভ (Inactive during live) */}
                    <button
                      type="button"
                      disabled
                      className="py-2 sm:py-2.5 px-2.5 sm:px-3 bg-slate-100 text-slate-400 border border-slate-200/60 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold opacity-50 cursor-not-allowed flex items-center gap-1 shrink-0"
                      title="লাইভ পরীক্ষা চলাকালীন প্রশ্নপত্র দেখা যাবে না"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>প্রশ্নপত্র</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectSyllabus(paper)}
                      className="py-2 sm:py-2.5 px-2.5 sm:px-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer shrink-0"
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
              ))}
            </div>
          )}

          {/* UPCOMING EXAMS (Sorted by date - earliest on top) */}
          {upcomingPapers.length > 0 && (
            <div className="space-y-4">
              {upcomingPapers.map((paper, idx) => {
                const formattedDate = formatBengaliExamDate(paper.startDateTime || paper.examDate);
                return (
                  <div key={paper.id || idx} className="space-y-1.5">
                    {/* Clean Date Header above card */}
                    <div className="text-xs sm:text-sm font-black text-slate-800 px-1 pt-1 flex items-center gap-1.5 text-left">
                      <Calendar className="w-3.5 h-3.5 text-[#129AE8]" />
                      <span>{formattedDate}</span>
                    </div>

                    {/* Exam Card */}
                    <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all space-y-3 text-left">
                      <div className="space-y-1">
                        <h4 className="font-black text-sm sm:text-base text-slate-900 leading-snug">
                          {paper.title}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] sm:text-xs font-bold text-slate-500 flex-wrap">
                          <span>প্রশ্ন {paper.questionCount || paper.questions?.length || 20} টি</span>
                          <span>-</span>
                          <span>{Math.ceil(((paper.questionCount || paper.questions?.length || 20) * 36) / 60)} মিনিট</span>
                          {paper.topic && paper.topic.trim() !== "" && (
                            <>
                              <span>•</span>
                              <span className="text-slate-600 font-semibold">
                                <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                              </span>
                            </>
                          )}
                          <span>•</span>
                          <span className="text-blue-600 font-extrabold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                            Upcoming
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons: আসন্ন, প্রশ্নপত্র (ACTIVE), সিলেবাস, Share */}
                      <div className="flex items-center gap-1.5 sm:gap-2 pt-1 border-t border-slate-100 flex-wrap sm:flex-nowrap">
                        <button
                          disabled
                          className="flex-1 py-2 sm:py-2.5 px-3 bg-slate-100 text-slate-400 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-not-allowed min-w-[90px]"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>আসন্ন (Upcoming)</span>
                        </button>

                        {/* প্রশ্নপত্র বাটন: আপকামিং এর জন্য একটিভ (Active for upcoming) */}
                        <button
                          type="button"
                          onClick={() => onOpenPaperQuestions(paper)}
                          className="py-2 sm:py-2.5 px-2.5 sm:px-3.5 bg-purple-50 hover:bg-purple-100 border border-purple-200/80 text-purple-700 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black transition-all active:scale-95 cursor-pointer flex items-center gap-1 shrink-0"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>প্রশ্নপত্র</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectSyllabus(paper)}
                          className="py-2 sm:py-2.5 px-2.5 sm:px-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold transition-all active:scale-95 cursor-pointer shrink-0"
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
                  </div>
                );
              })}
            </div>
          )}

          {/* When there are no upcoming exams, show up to 5 latest archived papers if enabled */}
          {showRecentArchiveWhenNoUpcoming && upcomingPapers.length === 0 && archivedPapers.length > 0 && (
            renderRecentArchiveSlice("pt-2")
          )}
        </div>
      )}
    </div>
  );
});

export default RoutinePapersTab;
