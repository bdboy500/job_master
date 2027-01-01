"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import { Trophy, FileText, Briefcase, Calendar, Share2 } from "lucide-react";
import { toBanglaDigits } from "@/src/lib/exams";
import { quizAudio } from "@/src/lib/audio";
import { formatLiveElapsed, getExamParticipantDisplay } from "@/src/lib/home_helpers";

export default function HomeLiveExamsScreen() {
  const {
    examParticipantCounts,
    formatBengaliExamDate,
    getPaperSubjectDisplayName,
    handleOpenViewPaper,
    handleShareLink,
    isExamsLoading,
    liveExamsList,
    setCurrentScreen,
    setSelectedLiveExamModal,
    soundEnabled,
    upcomingExamsList,
  } = useHomeContext();

  return (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12 text-left">
              <div className="pt-1 pb-1">
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  সকল লাইভ পরীক্ষা (Live Exams)
                </h3>
                <p className="text-xs font-extrabold text-slate-400">
                  চলমান সকল লাইভ পরীক্ষা এবং নিয়মিত পরীক্ষা প্যানেল
                </p>
              </div>

              {isExamsLoading ? (
                <div className="bg-white border border-slate-100/90 rounded-3xl p-6 shadow-2xs space-y-3.5 animate-pulse">
                  <div className="h-4 bg-slate-200/80 rounded-full w-48" />
                  <div className="h-4 bg-slate-200/80 rounded-lg w-3/4" />
                  <div className="h-3.5 bg-slate-200/80 rounded-md w-1/2" />
                </div>
              ) : liveExamsList.length === 0 ? (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 sm:p-10 text-center space-y-3 shadow-2xs">
                  <div className="w-14 h-14 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto text-2xl font-black">
                    {"\uD83D\uDCE2"}
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-800">
                    এই মুহূর্তে কোনো লাইভ এক্সাম নেই
                  </h3>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-400 max-w-xs mx-auto">
                    নতুন লাইভ এক্সাম চালু হলে তা আপনার ড্যাশবোর্ডে এবং এখানে নোটিফিকেশনের মাধ্যমে সরাসরি আপডেট দেখাবে।
                  </p>
                  <button
                    onClick={() => {
                      setCurrentScreen("rankings");
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#129AE8] hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-xs active:scale-95 transition-all cursor-pointer"
                  >
                    <Trophy className="w-4 h-4 text-amber-300" />
                    <span>Rankings দেখুন</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {liveExamsList.map((currentLive, idx) => {
                    const qCount = currentLive.questions?.length || currentLive.questionCount || 10;
                    const mins = Math.ceil((qCount * 36) / 60);
                    const participantCount = ((currentLive.id.length * 17 + qCount * 3) % 150 + 45);

                    return (
                      <div 
                        key={currentLive.id || idx}
                        onClick={() => {
                          setSelectedLiveExamModal(currentLive);
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className="bg-white border border-slate-200/90 rounded-[5px] overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] relative"
                      >
                        {/* Top Banner Strip: Exam Title in White + Share Button */}
                        <div className="bg-gradient-to-r from-[#129AE8] via-[#0E82C6] to-[#0B6AA3] px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center justify-between gap-2 text-white shadow-2xs">
                          <h4 className="text-[13px] sm:text-[14.5px] font-black tracking-tight leading-snug text-white line-clamp-2 flex-1 min-w-0 text-left">
                            {currentLive.title}
                          </h4>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareLink({
                                view: "exam",
                                id: currentLive.id,
                                title: currentLive.title,
                                text: `${currentLive.title} - JobMaster লাইভ পরীক্ষায় অংশ নিন!`
                              });
                            }}
                            className="px-2 py-0.5 bg-white/20 hover:bg-white/30 border border-white/40 text-white rounded-lg transition-all active:scale-90 cursor-pointer flex items-center gap-1 text-[10px] font-black shrink-0"
                            title="পরীক্ষা লিংক শেয়ার করুন"
                          >
                            <Share2 className="w-3 h-3" />
                            <span>Share</span>
                          </button>
                        </div>

                        {/* Card Content: Question count, duration, Exam No & Topic kept on All Live Exams */}
                        <div className="px-3 py-2 sm:px-3.5 sm:py-2.5 space-y-1.5">
                          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5 flex-wrap leading-snug">
                            <span>প্রশ্ন {qCount} টি</span>
                            <span className="text-slate-300">•</span>
                            <span>{mins} মিনিট</span>
                            {currentLive.examNumber && currentLive.examNumber.trim() !== "" && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="font-extrabold text-slate-800">
                                  পরীক্ষা নং- {currentLive.examNumber.trim()}
                                </span>
                              </>
                            )}
                            {currentLive.topic && currentLive.topic.trim() !== "" && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="text-slate-600 font-semibold">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {currentLive.topic}
                                </span>
                              </>
                            )}
                          </p>

                          {/* Footer Row: Live Timer & Participant Count */}
                          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
                            <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100/80">
                              <span className="relative flex h-2 w-2 shrink-0">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                              </span>
                              <span>{formatLiveElapsed(currentLive.startDateTime, currentLive.createdAt, currentLive.endDateTime)}</span>
                            </div>

                            <div className="text-slate-500 text-[11px] font-bold tracking-tight">
                              {getExamParticipantDisplay(currentLive.startDateTime, currentLive.createdAt, examParticipantCounts[currentLive.id] || 0)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Upcoming Exams Section (Max 10 cards across all courses sorted by date) */}
              {!isExamsLoading && upcomingExamsList.length > 0 && (
                <div className="pt-4 space-y-3">
                  <div className="pt-1 pb-0.5 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-blue-600 shrink-0" />
                        <span>আপকামিং পরীক্ষা ({toBanglaDigits(upcomingExamsList.length)} টি)</span>
                      </h3>
                      <p className="text-xs font-extrabold text-slate-400">
                        সকল কোর্স থেকে তারিখ অনুযায়ী পরবর্তী আসন্ন পরীক্ষাসমূহ
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {upcomingExamsList.map((upcomingExam, idx) => {
                      const qCount = upcomingExam.questions?.length || upcomingExam.questionCount || 10;
                      const mins = Math.ceil((qCount * 36) / 60);
                      const formattedDate = formatBengaliExamDate(upcomingExam.startDateTime || upcomingExam.examDate);

                      return (
                        <div
                          key={upcomingExam.id || idx}
                          onClick={() => {
                            if (soundEnabled) quizAudio.playClick();
                            handleOpenViewPaper(upcomingExam);
                          }}
                          className="bg-white border border-blue-200/80 rounded-3xl overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] relative"
                        >
                          {/* Top Banner Strip */}
                          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 px-3.5 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between text-white shadow-2xs">
                            <span className="text-xs font-black tracking-wide flex items-center gap-1.5 truncate max-w-[65%]">
                              <Briefcase className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                              <span className="truncate">{getPaperSubjectDisplayName(upcomingExam)}</span>
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleShareLink({
                                    view: "exam",
                                    id: upcomingExam.id,
                                    title: upcomingExam.title,
                                    text: `${upcomingExam.title} - JobMaster আসন্ন পরীক্ষা (${formattedDate})`
                                  });
                                }}
                                className="px-2 py-0.5 bg-white/20 hover:bg-white/30 border border-white/40 text-white rounded-lg transition-all active:scale-90 cursor-pointer flex items-center gap-1 text-[10px] font-black"
                                title="পরীক্ষা লিংক শেয়ার করুন"
                              >
                                <Share2 className="w-3 h-3" />
                                <span>Share</span>
                              </button>
                              <span className="bg-white/20 border border-white/40 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs flex items-center gap-1 shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0"></span>
                                <span>Upcoming</span>
                              </span>
                            </div>
                          </div>

                          {/* Card Content */}
                          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-1.5 sm:space-y-2">
                            <div>
                              <h4 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                                {upcomingExam.title}
                              </h4>
                              <p className="text-xs font-bold text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                                <span>প্রশ্ন {qCount} টি</span>
                                <span className="text-slate-300">•</span>
                                <span>{mins} মিনিট</span>
                                {upcomingExam.topic && upcomingExam.topic.trim() !== "" && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-slate-600 font-semibold">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {upcomingExam.topic}
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>

                            {/* Footer Row: Date & View Question Paper Action */}
                            <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-extrabold">
                              <div className="flex items-center gap-1.5 text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100/90 min-w-0">
                                <Calendar className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{formattedDate}</span>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (soundEnabled) quizAudio.playClick();
                                  handleOpenViewPaper(upcomingExam);
                                }}
                                className="px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/80 rounded-xl text-[11px] font-black transition-all active:scale-95 cursor-pointer flex items-center gap-1 shrink-0"
                              >
                                <FileText className="w-3 h-3" />
                                <span>প্রশ্নপত্র</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
  );
}
