"use client";

import React, { useMemo } from "react";
import { Users, Search, BookOpen, Trash2, X, Pencil, Filter, RefreshCw, Archive } from "lucide-react";
import { fetchExamPapersFromDb, getExamStatus, toBanglaDigits, fetchExamParticipantCountsFromDb } from "@/src/lib/exams";
import { formatAdminExamDateTime } from "@/src/components/admin/admin_helpers";

export interface ExamPapersListCardProps {
  regularExamPapers: any[];
  coursesList: any[];
  prepSubjectsList: any[];
  SUB_SUBJECTS_MAP: Record<string, { id: string; name: string }[]>;
  examParticipantCounts: Record<string, number>;
  isSyncingPapers: boolean;
  setIsSyncingPapers: (val: boolean) => void;
  setExamPapers: (val: any[]) => void;
  setExamParticipantCounts: (val: Record<string, number>) => void;
  triggerNotification: (type: string, message: string) => void;
  examPaperDisplayLimit: number;
  setExamPaperDisplayLimit: (val: number) => void;
  filterPaperCategory: string;
  setFilterPaperCategory: (val: any) => void;
  filterPaperCourse: string;
  setFilterPaperCourse: (val: string) => void;
  filterPaperSubSubject: string;
  setFilterPaperSubSubject: (val: string) => void;
  filterPaperStatus: string;
  setFilterPaperStatus: (val: string) => void;
  filterPaperSearch: string;
  setFilterPaperSearch: (val: string) => void;
  handleViewExamPaperDetails: (paper: any) => void;
  handleToggleArchiveExamPaper: (paper: any) => void;
  handleEditExamPaper: (paper: any) => void;
  handleDeleteExamPaper: (id: string, title: string) => void;
}

const ExamPapersListCard = React.memo(function ExamPapersListCard({
  regularExamPapers,
  coursesList,
  prepSubjectsList,
  SUB_SUBJECTS_MAP,
  examParticipantCounts,
  isSyncingPapers,
  setIsSyncingPapers,
  setExamPapers,
  setExamParticipantCounts,
  triggerNotification,
  examPaperDisplayLimit,
  setExamPaperDisplayLimit,
  filterPaperCategory,
  setFilterPaperCategory,
  filterPaperCourse,
  setFilterPaperCourse,
  filterPaperSubSubject,
  setFilterPaperSubSubject,
  filterPaperStatus,
  setFilterPaperStatus,
  filterPaperSearch,
  setFilterPaperSearch,
  handleViewExamPaperDetails,
  handleToggleArchiveExamPaper,
  handleEditExamPaper,
  handleDeleteExamPaper,
}: ExamPapersListCardProps) {
  const subOptionItems = useMemo(() => {
    if (filterPaperCourse !== "all") {
      const subs = SUB_SUBJECTS_MAP[filterPaperCourse] || [];
      return subs.filter((s) => s.id !== "none");
    }
    const allSubs: { id: string; name: string }[] = [];
    const seen = new Set<string>();
    (Object.values(SUB_SUBJECTS_MAP) as { id: string; name: string }[][]).forEach((items) => {
      items.forEach((item) => {
        if (item.id !== "none" && !seen.has(item.id)) {
          seen.add(item.id);
          allSubs.push(item);
        }
      });
    });
    return allSubs;
  }, [SUB_SUBJECTS_MAP, filterPaperCourse]);

  const { filteredCount, visibleAdminPapers } = useMemo(() => {
    const filteredList = regularExamPapers.filter((paper) => {
      if (filterPaperCategory !== "all") {
        const pCat = paper.categoryType || "our_course";
        if (pCat !== filterPaperCategory) return false;
      }

      if (filterPaperCourse !== "all") {
        const fLow = filterPaperCourse.trim().toLowerCase();
        const pCourseLow = (paper.course || "").trim().toLowerCase();
        const matchedCourseObj = coursesList.find((c) => c.id.toLowerCase() === fLow);
        const matchedPrepObj = prepSubjectsList.find((p) => p.id.toLowerCase() === fLow);
        const validFilterKeys = new Set(
          [
            fLow,
            matchedCourseObj?.name?.toLowerCase(),
            matchedCourseObj?.title?.toLowerCase(),
            matchedPrepObj?.name?.toLowerCase(),
            matchedPrepObj?.bnName?.toLowerCase(),
          ].filter(Boolean) as string[]
        );
        if (!validFilterKeys.has(pCourseLow)) return false;
      }

      if (filterPaperSubSubject !== "all") {
        const pSub = (paper.subSubject || paper.subject || "").trim().toLowerCase();
        const targetSub = filterPaperSubSubject.trim().toLowerCase();
        if (!pSub.includes(targetSub) && targetSub !== pSub) return false;
      }

      if (filterPaperStatus !== "all") {
        const computedStatus =
          paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
            ? "Archive"
            : getExamStatus(paper);
        if (computedStatus.toLowerCase() !== filterPaperStatus.toLowerCase()) return false;
      }

      if (filterPaperSearch.trim()) {
        const q = filterPaperSearch.trim().toLowerCase();
        const titleMatch = (paper.title || "").toLowerCase().includes(q);
        const topicMatch = (paper.topic || "").toLowerCase().includes(q);
        const subjectMatch = (paper.subject || "").toLowerCase().includes(q);
        const subSubjectMatch = (paper.subSubject || "").toLowerCase().includes(q);
        const resolvedName = (
          coursesList.find((c) => c.id === paper.course || c.name === paper.course)?.name ||
          prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.bnName ||
          prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.name ||
          (paper.course === "question_bank" ? "প্রশ্ন ব্যাংক" : paper.course === "job_solution" ? "জব সল্যুশন" : "") ||
          paper.course ||
          ""
        ).toLowerCase();
        const courseMatch = resolvedName.includes(q) || (paper.course || "").toLowerCase().includes(q);
        const examNumberMatch = (paper.examNumber || "").toLowerCase().includes(q);
        if (!titleMatch && !topicMatch && !subjectMatch && !subSubjectMatch && !courseMatch && !examNumberMatch) return false;
      }

      return true;
    });

    const sortedAdminPapers = [...filteredList].sort((a, b) => {
      const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
      if (timeB !== timeA) return timeB - timeA;
      const createdA = new Date(a.createdAt || 0).getTime();
      const createdB = new Date(b.createdAt || 0).getTime();
      return createdB - createdA;
    });

    return {
      filteredCount: filteredList.length,
      visibleAdminPapers: sortedAdminPapers.slice(0, examPaperDisplayLimit),
    };
  }, [
    regularExamPapers,
    coursesList,
    prepSubjectsList,
    filterPaperCategory,
    filterPaperCourse,
    filterPaperSubSubject,
    filterPaperStatus,
    filterPaperSearch,
    examPaperDisplayLimit,
  ]);

  return (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#129AE8]" />
          <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
            পাবলিশকৃত প্রশ্ন পত্রসমূহের তালিকা ({regularExamPapers.length} টি)
          </h3>
        </div>

        {/* Top Actions: Sync from Server & Display Limit */}
        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <button
            type="button"
            onClick={async () => {
              setIsSyncingPapers(true);
              try {
                const [refreshed, counts] = await Promise.all([
                  fetchExamPapersFromDb(true),
                  fetchExamParticipantCountsFromDb(true),
                ]);
                setExamPapers(refreshed);
                if (counts) setExamParticipantCounts(counts);
                triggerNotification(
                  "success",
                  `✅ সার্ভারের সাথে সফলভাবে সিঙ্ক্রোনাইজ হয়েছে! মোট ${refreshed.length} টি প্রশ্নপত্র সংরক্ষিত রয়েছে।`
                );
              } catch (err) {
                console.error("Sync error:", err);
                triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
              } finally {
                setIsSyncingPapers(false);
              }
            }}
            disabled={isSyncingPapers}
            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
            title="সার্ভার থেকে সর্বশেষ প্রশ্নপত্রের তালিকা রিফ্রেশ ও সিঙ্ক করুন"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingPapers ? "animate-spin" : ""}`} />
            <span>{isSyncingPapers ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
          </button>

          {/* Display Limit Selector: 10 / 20 / 30 / 40 / 50 */}
          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
            <span className="text-[10px] font-bold text-slate-500 px-1.5">দেখান:</span>
            {[10, 20, 30, 40, 50].map((limit) => (
              <button
                key={limit}
                type="button"
                onClick={() => setExamPaperDisplayLimit(limit)}
                className={`px-2 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                  examPaperDisplayLimit === limit
                    ? "bg-[#129AE8] text-white shadow-2xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                {limit}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* DYNAMIC FILTER CONTROLS BAR (Zero Server Load, 0 Extra Egress) */}
      <div className="bg-slate-50/90 border border-slate-200/70 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-600" />
            <span className="text-xs font-black text-slate-700">প্রশ্নপত্র ফিল্টার করুন:</span>
          </div>

          {(filterPaperCategory !== "all" ||
            filterPaperCourse !== "all" ||
            filterPaperSubSubject !== "all" ||
            filterPaperStatus !== "all" ||
            filterPaperSearch.trim() !== "") && (
            <button
              type="button"
              onClick={() => {
                setFilterPaperCategory("all");
                setFilterPaperCourse("all");
                setFilterPaperSubSubject("all");
                setFilterPaperStatus("all");
                setFilterPaperSearch("");
              }}
              className="text-[11px] font-extrabold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 cursor-pointer flex items-center gap-1 transition-all"
            >
              <X className="w-3 h-3" />
              <span>ফিল্টার রিসেট</span>
            </button>
          )}
        </div>

        {/* Filter Selectors Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
          {/* 1. Category Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 block">ক্যাটাগরি / সেকশন:</label>
            <select
              value={filterPaperCategory}
              onChange={(e) => {
                setFilterPaperCategory(e.target.value as any);
                setFilterPaperCourse("all");
                setFilterPaperSubSubject("all");
              }}
              className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="all">সকল ক্যাটাগরি</option>
              <option value="our_course">আওয়ার কোর্স (Our Course)</option>
              <option value="weekly_model_test">সাপ্তাহিক মডেল টেস্ট (Weekly Model Test)</option>
            </select>
          </div>

          {/* 2. Course / Subject Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 block">কোর্স / বিষয়:</label>
            <select
              value={filterPaperCourse}
              onChange={(e) => {
                setFilterPaperCourse(e.target.value);
                setFilterPaperSubSubject("all");
              }}
              className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="all">সকল কোর্স ও বিষয়</option>
              {(filterPaperCategory === "all" || filterPaperCategory === "our_course") && (
                <optgroup label="── আওয়ার কোর্স ──">
                  {coursesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.title})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          {/* 3. Sub-Subject / Topic Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 block">সাব-সাবজেক্ট / অধ্যায়:</label>
            <select
              value={filterPaperSubSubject}
              onChange={(e) => setFilterPaperSubSubject(e.target.value)}
              className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="all">সকল সাব-সাবজেক্ট</option>
              {subOptionItems.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Live / Status Filter */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 block">স্ট্যাটাস:</label>
            <select
              value={filterPaperStatus}
              onChange={(e) => setFilterPaperStatus(e.target.value)}
              className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="all">সকল স্ট্যাটাস</option>
              <option value="live">🔴 Live (লাইভ পরীক্ষা)</option>
              <option value="upcoming">⏳ Upcoming (আসন্ন পরীক্ষা)</option>
              <option value="archive">📁 Archive (আর্কাইভকৃত)</option>
            </select>
          </div>
        </div>

        {/* Search Query Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterPaperSearch}
            onChange={(e) => setFilterPaperSearch(e.target.value)}
            placeholder="প্রশ্নপত্রের শিরোনাম, বিষয় বা টপিক দিয়ে সার্চ করুন..."
            className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-600"
          />
          {filterPaperSearch && (
            <button
              type="button"
              onClick={() => setFilterPaperSearch("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Filtered Paper List */}
      <div className="space-y-3">
        {/* Active Filter Counter */}
        <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
          <span>
            মোট {regularExamPapers.length} টির মধ্যে ফিল্টার অনুযায়ী <strong className="text-[#129AE8] font-black">{filteredCount}</strong> টি প্রশ্নপত্র পাওয়া গেছে
          </span>
          {filteredCount > examPaperDisplayLimit && (
            <span className="text-[11px] text-slate-400">
              (প্রথম {examPaperDisplayLimit} টি দেখানো হচ্ছে)
            </span>
          )}
        </div>

        {visibleAdminPapers.map((paper) => {
          const computedStatus =
            paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
              ? "Archive"
              : getExamStatus(paper);

          const resolvedParentLabel =
            paper.categoryType === "weekly_model_test"
              ? "সাপ্তাহিক মডেল টেস্ট"
              : paper.categoryType === "pro_feature"
              ? paper.course === "question_bank"
                ? "প্রশ্ন ব্যাংক"
                : paper.course === "job_solution"
                ? "জব সল্যুশন"
                : paper.course
              : paper.categoryType === "prep_hub"
              ? prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.bnName ||
                prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.name ||
                paper.course
              : coursesList.find((c) => c.id === paper.course || c.name === paper.course)?.name ||
                coursesList.find((c) => c.id === paper.course || c.name === paper.course)?.title ||
                paper.course;

          const hasRealSubSubject = Boolean(
            paper.categoryType !== "weekly_model_test" &&
              paper.subSubject &&
              paper.subSubject !== "all" &&
              paper.subSubject !== "none" &&
              paper.subSubject !== "All Subjects" &&
              paper.subSubject.toLowerCase() !== (resolvedParentLabel || "").toLowerCase()
          );

          return (
            <div
              key={paper.id}
              onClick={() => handleViewExamPaperDetails(paper)}
              className="p-4 bg-slate-50/70 border border-slate-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-blue-200 transition-all cursor-pointer group"
            >
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                      computedStatus === "Live"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold animate-pulse"
                        : computedStatus === "Upcoming"
                        ? "bg-blue-50 text-blue-700 border border-blue-200 font-extrabold"
                        : "bg-slate-100 text-slate-600 border border-slate-200 font-bold"
                    }`}
                  >
                    {computedStatus === "Live" && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>}
                    {computedStatus}
                  </span>
                  <span className="text-[10px] font-extrabold text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded uppercase">
                    {paper.categoryType === "weekly_model_test"
                      ? "সাপ্তাহিক মডেল টেস্ট"
                      : paper.categoryType === "pro_feature"
                      ? "PRO FEATURE"
                      : paper.categoryType === "prep_hub"
                      ? "PREP HUB"
                      : "OUR COURSE"}{" "}
                    • {resolvedParentLabel} • {paper.examType.toUpperCase()}
                  </span>
                  {hasRealSubSubject && (
                    <span className="text-[9px] font-bold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded">
                      {paper.subSubject}
                    </span>
                  )}
                  {paper.examNumber && paper.examNumber.trim() !== "" && (
                    <span className="text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                      পরীক্ষা নং- {paper.examNumber.trim()}
                    </span>
                  )}
                </div>

                <h4 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-[#129AE8] transition-colors">
                  {paper.title}
                </h4>

                {paper.topic && paper.topic.trim() !== "" && (
                  <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                    <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                  </p>
                )}

                <div className="text-[11px] font-bold text-slate-500 flex flex-wrap items-center gap-3 pt-0.5">
                  <span>প্রশ্ন: {paper.questionCount} টি</span>
                  <span>সময়: {Math.floor(paper.totalDurationSeconds / 60)} মিনিট</span>
                  {(() => {
                    const startLabel = formatAdminExamDateTime(paper.startDateTime);
                    const endLabel = formatAdminExamDateTime(paper.endDateTime);
                    if (startLabel || endLabel) {
                      return (
                        <>
                          {startLabel && (
                            <span className="text-blue-700 bg-blue-50/80 border border-blue-100 px-2 py-0.5 rounded-md">
                              শুরু: {startLabel}
                            </span>
                          )}
                          {endLabel && (
                            <span className="text-rose-700 bg-rose-50/80 border border-rose-100 px-2 py-0.5 rounded-md">
                              শেষ: {endLabel}
                            </span>
                          )}
                        </>
                      );
                    }
                    return <span>তারিখ: {paper.examDate}</span>;
                  })()}
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                    <Users className="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>রিয়েল পরীক্ষা দিয়েছে: {toBanglaDigits(examParticipantCounts[paper.id] || 0)} জন</span>
                  </span>
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewExamPaperDetails(paper);
                    }}
                    className="text-[10px] font-bold text-slate-400 underline group-hover:text-blue-600 cursor-pointer"
                  >
                    🔍 বিস্তারিত দেখতে ক্লিক করুন
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleArchiveExamPaper(paper);
                  }}
                  className={`px-3 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                    computedStatus === "Archive"
                      ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                      : "bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                  }`}
                  title={computedStatus === "Archive" ? "লাইভ করুন" : "আর্কাইভ করুন"}
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{computedStatus === "Archive" ? "লাইভ করুন" : "আর্কাইভ"}</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditExamPaper(paper);
                  }}
                  className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>এডিট</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteExamPaper(paper.id, paper.title);
                  }}
                  className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                  title="ডিলেট করুন"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredCount === 0 && (
          <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            কোনো প্রশ্ন পত্র পাওয়া যায়নি। ফিল্টারের মান পরিবর্তন করে আবার চেষ্টা করুন অথবা নতুন প্রশ্ন পত্র তৈরি করুন।
          </div>
        )}
      </div>
    </div>
  );
});

export default ExamPapersListCard;
