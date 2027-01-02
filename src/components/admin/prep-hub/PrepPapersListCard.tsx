"use client";

import React, { useMemo } from "react";
import { Users, Search, BookOpen, Trash2, X, Eye, Pencil, RefreshCw } from "lucide-react";
import { fetchExamPapersFromDb, toBanglaDigits, fetchExamParticipantCountsFromDb } from "@/src/lib/exams";

export interface PrepPapersListCardProps {
  prepHubPapers: any[];
  prepSubjectsList: any[];
  examParticipantCounts: Record<string, number>;
  prepPaperSyncing: boolean;
  setPrepPaperSyncing: (val: boolean) => void;
  setExamPapers: (val: any[]) => void;
  setExamPapersLoaded: (val: boolean) => void;
  setExamParticipantCounts: (val: Record<string, number>) => void;
  triggerNotification: (type: string, message: string) => void;
  prepPaperDisplayLimit: number;
  setPrepPaperDisplayLimit: (val: number) => void;
  prepPaperFilterSubject: string;
  setPrepPaperFilterSubject: (val: string) => void;
  prepPaperFilterSub: string;
  setPrepPaperFilterSub: (val: string) => void;
  prepPaperSearchText: string;
  setPrepPaperSearchText: (val: string) => void;
  getAdminSubOptions: (cat: string, id: string) => { id: string; name: string }[];
  resolveAdminCourseId: (cat: string, id: string) => string;
  handleViewExamPaperDetails: (paper: any) => void;
  handleEditPrepPaper: (paper: any) => void;
  handleDeleteExamPaper: (id: string, title: string) => void;
}

const PrepPapersListCard = React.memo(function PrepPapersListCard({
  prepHubPapers,
  prepSubjectsList,
  examParticipantCounts,
  prepPaperSyncing,
  setPrepPaperSyncing,
  setExamPapers,
  setExamPapersLoaded,
  setExamParticipantCounts,
  triggerNotification,
  prepPaperDisplayLimit,
  setPrepPaperDisplayLimit,
  prepPaperFilterSubject,
  setPrepPaperFilterSubject,
  prepPaperFilterSub,
  setPrepPaperFilterSub,
  prepPaperSearchText,
  setPrepPaperSearchText,
  getAdminSubOptions,
  resolveAdminCourseId,
  handleViewExamPaperDetails,
  handleEditPrepPaper,
  handleDeleteExamPaper,
}: PrepPapersListCardProps) {
  const visiblePrep = useMemo(() => {
    const filteredPrep = prepHubPapers.filter((p) => {
      if (prepPaperFilterSubject !== "all") {
        const matchedSubject = prepSubjectsList.find((s) => s.id === prepPaperFilterSubject);
        const validKeys = new Set(
          [
            prepPaperFilterSubject.toLowerCase(),
            matchedSubject?.name?.toLowerCase(),
            matchedSubject?.bnName?.toLowerCase(),
          ].filter(Boolean) as string[]
        );
        if (!validKeys.has((p.course || "").trim().toLowerCase())) return false;
      }
      if (prepPaperFilterSub !== "all") {
        const subLow = prepPaperFilterSub.trim().toLowerCase();
        const pSub = (p.subSubject || p.subject || "").trim().toLowerCase();
        if (!pSub.includes(subLow) && pSub !== subLow) return false;
      }
      if (prepPaperSearchText.trim()) {
        const q = prepPaperSearchText.trim().toLowerCase();
        const matchTitle = (p.title || "").toLowerCase().includes(q);
        const matchTopic = (p.topic || "").toLowerCase().includes(q);
        const matchSub = (p.subSubject || "").toLowerCase().includes(q);
        if (!matchTitle && !matchTopic && !matchSub) return false;
      }
      return true;
    });

    return filteredPrep.slice(0, prepPaperDisplayLimit);
  }, [prepHubPapers, prepSubjectsList, prepPaperFilterSubject, prepPaperFilterSub, prepPaperSearchText, prepPaperDisplayLimit]);

  return (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#129AE8]" />
          <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
            প্রিপারেশন হাবের সংরক্ষিত প্রশ্নপত্র ({toBanglaDigits(prepHubPapers.length)} টি)
          </h3>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={async () => {
              setPrepPaperSyncing(true);
              try {
                const [refreshed, counts] = await Promise.all([
                  fetchExamPapersFromDb(true),
                  fetchExamParticipantCountsFromDb(true),
                ]);
                setExamPapers(refreshed);
                setExamPapersLoaded(true);
                if (counts) setExamParticipantCounts(counts);
                triggerNotification("success", "✅ সার্ভার থেকে প্রিপারেশন হাব প্রশ্নপত্র সিঙ্ক সম্পন্ন হয়েছে!");
              } catch {
                triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
              } finally {
                setPrepPaperSyncing(false);
              }
            }}
            disabled={prepPaperSyncing}
            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${prepPaperSyncing ? "animate-spin" : ""}`} />
            <span>{prepPaperSyncing ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
            {[20, 50, 100].map((lim) => (
              <button
                key={lim}
                type="button"
                onClick={() => setPrepPaperDisplayLimit(lim)}
                className={`px-2 py-1 text-xs font-black rounded-lg cursor-pointer ${
                  prepPaperDisplayLimit === lim ? "bg-[#129AE8] text-white" : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                {lim}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
        <select
          value={prepPaperFilterSubject}
          onChange={(e) => {
            setPrepPaperFilterSubject(e.target.value);
            setPrepPaperFilterSub("all");
          }}
          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8] cursor-pointer"
        >
          <option value="all">সকল সাবজেক্ট ({prepHubPapers.length} টি)</option>
          {prepSubjectsList.map((s) => (
            <option key={s.id} value={s.id}>
              {s.bnName || s.name}
            </option>
          ))}
        </select>

        <select
          value={prepPaperFilterSub}
          onChange={(e) => setPrepPaperFilterSub(e.target.value)}
          disabled={prepPaperFilterSubject === "all"}
          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8] cursor-pointer disabled:opacity-50"
        >
          <option value="all">সকল সাব-সাবজেক্ট</option>
          {prepPaperFilterSubject !== "all" &&
            getAdminSubOptions("prep_hub", prepPaperFilterSubject).map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
        </select>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={prepPaperSearchText}
            onChange={(e) => setPrepPaperSearchText(e.target.value)}
            placeholder="শিরোনাম বা টপিক দিয়ে খুঁজুন..."
            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8]"
          />
          {prepPaperSearchText && (
            <button
              type="button"
              onClick={() => setPrepPaperSearchText("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Sorted List (Question Bank style — no Live/Upcoming/Archive, no date) */}
      {visiblePrep.length === 0 ? (
        <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
          প্রিপারেশন হাবে এখনো কোনো প্রশ্নপত্র যুক্ত হয়নি। উপরের ফর্ম থেকে যুক্ত করুন।
        </div>
      ) : (
        <div className="space-y-3">
          {visiblePrep.map((paper) => {
            const qCount = paper.questionCount || paper.questions?.length || 0;
            const resolvedParentLabel =
              prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.bnName ||
              prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.name ||
              paper.course;
            const rawSub = (paper.subSubject || "").trim();
            const resolvedSubObj = rawSub
              ? getAdminSubOptions("prep_hub", resolveAdminCourseId("prep_hub", paper.course)).find(
                  (o) => o.id.toLowerCase() === rawSub.toLowerCase() || o.name.toLowerCase() === rawSub.toLowerCase()
                )
              : undefined;
            const subLabel = resolvedSubObj?.name || rawSub;

            return (
              <div
                key={paper.id}
                onClick={() => handleViewExamPaperDetails(paper)}
                className="p-4 bg-slate-50/80 border border-slate-200/80 hover:border-blue-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer group"
              >
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black text-[#129AE8] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                      প্রিপারেশন হাব
                    </span>
                    {resolvedParentLabel && (
                      <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full">
                        {resolvedParentLabel}
                      </span>
                    )}
                    {subLabel &&
                      subLabel !== "all" &&
                      subLabel !== "none" &&
                      subLabel.toLowerCase() !== (resolvedParentLabel || "").toLowerCase() && (
                        <span className="text-[10px] font-extrabold text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                          {subLabel}
                        </span>
                      )}
                    {paper.examNumber && paper.examNumber.trim() !== "" && (
                      <span className="text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                        পরীক্ষা নং- {paper.examNumber.trim()}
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
                    onClick={() => handleEditPrepPaper(paper)}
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
      )}
    </div>
  );
});

export default PrepPapersListCard;
