"use client";

import React from "react";
import { Plus, Compass, FileText, Calendar } from "lucide-react";
import {
  formatDisplayDate,
  getNowLocalDateTimeStr,
  getTodayEndDateTimeStr,
  AdminSplitDateTimePicker,
} from "@/src/components/admin/admin_helpers";

export interface ExamPaperBuilderCardProps {
  examPaperBuilderRef: React.RefObject<HTMLDivElement | null>;
  editingPaperId: string | null;
  resetExamPaperForm: () => void;
  handlePublishExamPaper: (e: React.FormEvent) => void;
  paperCategoryType: string;
  setPaperCategoryType: (val: string) => void;
  paperSearchSubjects: string[];
  setPaperSearchSubjects: (val: string[]) => void;
  resolveAdminCourseId: (cat: string, id: string) => string;
  resolveAdminSubOptionId: (cat: string, courseId: string, subId: string) => string;
  paperCourse: string;
  setPaperCourse: (val: string) => void;
  paperSubSubject: string;
  setPaperSubSubject: (val: string) => void;
  setPaperExamType: (val: string) => void;
  paperTitle: string;
  setPaperTitle: (val: string) => void;
  paperExamNumber: string;
  setPaperExamNumber: (val: string) => void;
  paperTopic: string;
  setPaperTopic: (val: string) => void;
  coursesList: any[];
  getAdminSubOptions: (cat: string, id: string) => { id: string; name: string }[];
  paperStatus: string;
  setPaperStatus: (val: any) => void;
  paperStartDateTime: string;
  setPaperStartDateTime: (val: string) => void;
  paperEndDateTime: string;
  setPaperEndDateTime: (val: string) => void;
  setPaperDate: (val: string) => void;
  questionPicker: React.ReactNode;
}

const ExamPaperBuilderCard = React.memo(function ExamPaperBuilderCard({
  examPaperBuilderRef,
  editingPaperId,
  resetExamPaperForm,
  handlePublishExamPaper,
  paperCategoryType,
  setPaperCategoryType,
  paperSearchSubjects,
  setPaperSearchSubjects,
  resolveAdminCourseId,
  resolveAdminSubOptionId,
  paperCourse,
  setPaperCourse,
  paperSubSubject,
  setPaperSubSubject,
  setPaperExamType,
  paperTitle,
  setPaperTitle,
  paperExamNumber,
  setPaperExamNumber,
  paperTopic,
  setPaperTopic,
  coursesList,
  getAdminSubOptions,
  paperStatus,
  setPaperStatus,
  paperStartDateTime,
  setPaperStartDateTime,
  paperEndDateTime,
  setPaperEndDateTime,
  setPaperDate,
  questionPicker,
}: ExamPaperBuilderCardProps) {
  const courseSubOptions = getAdminSubOptions("our_course", paperCourse);
  const hasSubs = courseSubOptions.length > 0;

  return (
    <div ref={examPaperBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-6 scroll-mt-4">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 stroke-[2.2px]" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
              {editingPaperId ? "প্রশ্ন পত্র এডিট করুন" : "নতুন প্রশ্ন সেট / প্রশ্ন পত্র তৈরি করুন"}
            </h3>
          </div>
        </div>

        {editingPaperId && (
          <button
            type="button"
            onClick={() => resetExamPaperForm()}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
          >
            বাতিল করুন
          </button>
        )}
      </div>

      <form onSubmit={handlePublishExamPaper} className="space-y-6">
        {/* Mode Selector: Our Course vs Weekly Model Test (Prep Hub moved to its own section) */}
        <div className="p-4 bg-blue-50/60 border border-blue-200/80 rounded-2xl space-y-2">
          <label className="text-[11px] font-black text-slate-700 uppercase block">
            প্রশ্নপত্র তৈরির সেকশন সিলেক্ট করুন (Target Section) *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setPaperCategoryType("our_course");
                if (paperSearchSubjects.includes("All")) setPaperSearchSubjects(["All"]);
                const nextCourse = resolveAdminCourseId("our_course", paperCourse);
                setPaperCourse(nextCourse);
                setPaperSubSubject(resolveAdminSubOptionId("our_course", nextCourse, paperSubSubject));
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                paperCategoryType === "our_course"
                  ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Compass className="w-4 h-4 shrink-0" />
              <span>আওয়ার কোর্স (Our Courses)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPaperCategoryType("weekly_model_test");
                setPaperExamType("weekly");
                if (paperSearchSubjects.length === 0) setPaperSearchSubjects(["All"]);
              }}
              className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                paperCategoryType === "weekly_model_test"
                  ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              <Calendar className="w-4 h-4 shrink-0" />
              <span>Weekly Model Test</span>
            </button>
          </div>
        </div>

        {/* Form fields */}
        <div className="space-y-4">
          {/* 1. Exam Title */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              {paperCategoryType === "weekly_model_test"
                ? "১. পরীক্ষার নাম (Exam Title - ঐচ্ছিক)"
                : "১. পরীক্ষার নাম (Exam Title) *"}
            </label>
            <input
              type="text"
              placeholder={
                paperCategoryType === "weekly_model_test"
                  ? "যেমন: সাপ্তাহিক মডেল টেস্ট - ০১ (খালি রাখলে অটো নাম হবে)"
                  : "যেমন: Live MCQ ফ্রি সাপ্তাহিক ফুল মডেল টেস্ট: বিসিএস"
              }
              value={paperTitle}
              onChange={(e) => setPaperTitle(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
              required={paperCategoryType !== "weekly_model_test"}
            />
          </div>

          {/* 2. Exam Number & Topic */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                ২. পরীক্ষা নং (ঐচ্ছিক)
              </label>
              <input
                type="text"
                placeholder="যেমন: ৮"
                value={paperExamNumber}
                onChange={(e) => setPaperExamNumber(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
              />
              {paperExamNumber.trim() !== "" && (
                <p className="text-[11px] font-bold text-[#129AE8] pl-1">
                  ইউজার সাইটে দেখাবে: পরীক্ষা নং- {paperExamNumber.trim()}
                </p>
              )}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                {paperCategoryType === "weekly_model_test"
                  ? "টপিক (Topic - ঐচ্ছিক)"
                  : "টপিক / বিষয় বিবরণ (Topic)"}
              </label>
              <input
                type="text"
                placeholder={
                  paperCategoryType === "weekly_model_test"
                    ? 'যেমন: বাংলা, ইংরেজি ও সাধারণ জ্ঞান (খালি রাখলে কার্ডে "টপিক:" দেখাবে না)'
                    : 'যেমন: "Award Mania" এর জন্য প্রযোজ্য'
                }
                value={paperTopic}
                onChange={(e) => setPaperTopic(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
              />
            </div>
          </div>

          {/* 3. Target Section Selection (Hidden for Weekly Model Test) */}
          {paperCategoryType === "weekly_model_test" ? null : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
              <div className="space-y-1.5">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  ৩. কোর্স / ক্যাটাগরি (Course) *
                </label>
                <select
                  value={paperCourse}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPaperCourse(val);
                    const list = getAdminSubOptions("our_course", val);
                    setPaperSubSubject(list.length > 0 ? list[0].id : "");
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 cursor-pointer"
                >
                  {coursesList.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 animate-fade-in">
                <label
                  className={`text-[11px] font-extrabold uppercase block pl-1 ${
                    hasSubs ? "text-[#129AE8]" : "text-slate-400"
                  }`}
                >
                  ৩.১ বিষয় পেপার / সাব-ক্যাটাগরি (Sub-Subject / Paper) {hasSubs ? "*" : "(প্রযোজ্য নয়)"}
                </label>
                <select
                  value={hasSubs ? paperSubSubject : ""}
                  disabled={!hasSubs}
                  onChange={(e) => setPaperSubSubject(e.target.value)}
                  className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all ${
                    hasSubs
                      ? "bg-blue-50/50 border border-blue-200/90 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 text-slate-800 cursor-pointer"
                      : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                  }`}
                  required={hasSubs}
                >
                  {hasSubs ? (
                    courseSubOptions.map((s) => (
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
          )}
        </div>

        {/* 4. Status */}
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              ৪. পরীক্ষার স্ট্যাটাস (Status) *
            </label>
            <select
              value={paperStatus}
              onChange={(e) => {
                const newStatus = e.target.value as any;
                setPaperStatus(newStatus);
                if (newStatus === "Live") {
                  const nowLocal = getNowLocalDateTimeStr();
                  const todayEnd = getTodayEndDateTimeStr();
                  setPaperStartDateTime(nowLocal);
                  setPaperEndDateTime(todayEnd);
                  setPaperDate(formatDisplayDate(nowLocal));
                }
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none text-slate-800 cursor-pointer"
            >
              <option value="Upcoming">Upcoming (আসন্ন)</option>
              <option value="Live">Live (লাইভ)</option>
              <option value="Archive">Archive (আর্কাইভ)</option>
            </select>
          </div>
        </div>

        {/* Row 2.5: START & END DATE & TIME PICKER (CALENDAR) */}
        <div className="p-4 bg-purple-50/60 border border-purple-100 rounded-2xl space-y-3.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <span>📅</span> <span>পরীক্ষার সময়কাল নির্ধারণ (Start & End Date/Time Calendar) *</span>
            </label>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                paperStatus === "Live"
                  ? "text-emerald-700 bg-emerald-100"
                  : paperStatus === "Archive"
                  ? "text-slate-700 bg-slate-200"
                  : "text-purple-700 bg-purple-100"
              }`}
            >
              {paperStatus === "Live"
                ? "🔴 লাইভ পরীক্ষার সময়সূচি"
                : paperStatus === "Archive"
                ? "📁 আর্কাইভ পরীক্ষার তারিখ"
                : "⏳ আসন্ন পরীক্ষার সময়সূচি"}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                পরীক্ষা শুরুর সময় (Start Date & Time)
              </label>
              <AdminSplitDateTimePicker
                value={paperStartDateTime}
                defaultHour={0}
                defaultMinute={0}
                onChange={(val) => {
                  setPaperStartDateTime(val);
                  if (val) {
                    setPaperDate(formatDisplayDate(val));
                  }
                }}
              />
              <p className="text-[10px] font-bold text-slate-500 pl-1 pt-0.5">
                * ২৪ ঘণ্টা ফরম্যাটে সিলেক্ট করুন (যেমন 0 ঘণ্টা 1 মিনিট = রাত ১২:০১ AM)।
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                কখন শেষ হবে (End Date & Time)
              </label>
              <AdminSplitDateTimePicker
                value={paperEndDateTime}
                defaultHour={23}
                defaultMinute={59}
                onChange={(val) => setPaperEndDateTime(val)}
              />
              <p className="text-[10px] font-bold text-purple-700 pl-1 pt-0.5">
                * শেষের সময় পার হয়ে গেলে পরীক্ষাটি স্বয়ংক্রিয়ভাবে আর্কাইভে চলে যাবে।
              </p>
            </div>
          </div>

          {/* Calculated Live Status Banner */}
          {paperStartDateTime && paperEndDateTime && (
            <div className="pt-2 border-t border-purple-100/80 flex items-center justify-between text-xs font-bold flex-wrap gap-2">
              <span className="text-slate-600">নির্ধারিত সময়সূচি অনুযায়ী বর্তমান অবস্থা:</span>
              {(() => {
                const now = new Date();
                const start = new Date(paperStartDateTime);
                const end = new Date(paperEndDateTime);
                if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                  return <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-extrabold">তারিখ অসম্পূর্ণ</span>;
                }
                if (now < start) {
                  return (
                    <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                      ⏳ Upcoming (বর্তমান সময় শুরুর আগের - আসন্ন পরীক্ষা)
                    </span>
                  );
                } else if (now >= start && now <= end) {
                  return (
                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                      🔴 Live (বর্তমান সময় এই টাইমের মধ্যে - পরীক্ষা লাইভ চলছে)
                    </span>
                  );
                } else {
                  return (
                    <span className="bg-slate-200 text-slate-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                      📁 Archive (শেষের ডেট পার হয়ে গেছে - আর্কাইভে রয়েছে)
                    </span>
                  );
                }
              })()}
            </div>
          )}
        </div>

        {questionPicker}

        {/* Submit Button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="submit"
            className="bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/10 cursor-pointer flex items-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            <span>{editingPaperId ? "প্রশ্ন পত্র আপডেট করুন" : "প্রশ্ন পত্র পাবলিশ করুন"}</span>
          </button>
        </div>
      </form>
    </div>
  );
});

export default ExamPaperBuilderCard;
