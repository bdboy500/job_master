"use client";

import React from "react";
import { AlertCircle, X } from "lucide-react";
import type { ExamPaper } from "@/src/lib/exams";

interface HomeQuickToolAndQuitModalsProps {
  showQuitConfirmModal: boolean;
  setShowQuitConfirmModal: (show: boolean) => void;
  takingExamModal: ExamPaper | null;
  setTakingExamModal: (paper: ExamPaper | null) => void;
  setExamSubmitted: (submitted: boolean) => void;
  submittedCount: number;
  questionsLength: number;
  setPendingNavigation: (nav: any) => void;
  setDrawerOpen: (open: boolean) => void;
  finishQuizEarly: () => void;
  quickToolModal: { name: string; icon: string } | null;
  setQuickToolModal: (tool: { name: string; icon: string } | null) => void;
  selectedCourseDetail: any;
  selectedPrepSubject: string | null;
  allPrepSubjectsData: any[];
}

export default function HomeQuickToolAndQuitModals({
  showQuitConfirmModal,
  setShowQuitConfirmModal,
  takingExamModal,
  setTakingExamModal,
  setExamSubmitted,
  submittedCount,
  questionsLength,
  setPendingNavigation,
  setDrawerOpen,
  finishQuizEarly,
  quickToolModal,
  setQuickToolModal,
  selectedCourseDetail,
  selectedPrepSubject,
  allPrepSubjectsData,
}: HomeQuickToolAndQuitModalsProps) {
  return (
    <>
      {/* Exit Confirmation Modal Popup */}
      {showQuitConfirmModal && (
        <div className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center shadow-2xl space-y-4 border border-slate-100">
            <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6 stroke-[2.5px]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-extrabold text-base text-slate-800">
                {takingExamModal ? "পরীক্ষা থেকে বের হতে চান?" : "কুইজ থেকে বের হতে চান?"}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed font-medium">
                {takingExamModal
                  ? "আপনি কি নিশ্চিত যে পরীক্ষাটি বাতিল করতে চান? আপনার অগ্রগতি সংরক্ষিত নাও হতে পারে।"
                  : `আপনি এখন বের হয়ে গেলে এ পর্যন্ত দেওয়া আপনার উত্তরগুলোর (${submittedCount}/${questionsLength}) ওপর ভিত্তি করে ফলাফল দেখানো হবে।`}
              </p>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                onClick={() => {
                  setShowQuitConfirmModal(false);
                  setPendingNavigation(null);
                }}
                className="flex-1 py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer active:scale-95"
              >
                {takingExamModal ? "পরীক্ষায় থাকুন" : "থাকুন (Continue)"}
              </button>
              <button
                onClick={() => {
                  setShowQuitConfirmModal(false);
                  setPendingNavigation(null);
                  setDrawerOpen(false);
                  if (takingExamModal) {
                    setTakingExamModal(null);
                    setExamSubmitted(false);
                    try {
                      window.history.back();
                    } catch (e) {}
                  } else {
                    finishQuizEarly();
                  }
                }}
                className="flex-1 py-3 px-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-red-500/20 cursor-pointer active:scale-95"
              >
                {takingExamModal ? "পরীক্ষা বাতিল" : "বের হন (Exit)"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Generic Quick Tool Placeholder Modal */}
      {quickToolModal && (
        <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white border border-slate-200 rounded-[2rem] max-w-sm w-full p-6 shadow-2xl space-y-4 relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">{quickToolModal.icon}</span>
                <h3 className="font-extrabold text-slate-900 text-base">{quickToolModal.name}</h3>
              </div>
              <button
                onClick={() => setQuickToolModal(null)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {quickToolModal.name.toLowerCase().includes("syllabus") ||
            quickToolModal.name.toLowerCase().includes("সিলেবাস") ? (
              <div className="max-h-[60vh] overflow-y-auto space-y-3 py-2 pr-1">
                {(() => {
                  let subList: any[] = [];
                  if (selectedCourseDetail?.subSubjects?.length > 0) {
                    subList = selectedCourseDetail.subSubjects;
                  } else if (selectedPrepSubject) {
                    const matchObj: any = allPrepSubjectsData.find(
                      (s: any) =>
                        s.name.toLowerCase() === selectedPrepSubject.toLowerCase() ||
                        (s.bnName && s.bnName.toLowerCase() === selectedPrepSubject.toLowerCase())
                    );
                    if (matchObj && matchObj.subSubjects) {
                      subList = matchObj.subSubjects;
                    }
                  }

                  if (subList.length === 0) {
                    return (
                      <div className="py-6 text-center text-slate-400 text-xs font-bold">
                        এই বিষয়ের কোনো নির্দিষ্ট সিলেবাস সেট করা নেই।
                      </div>
                    );
                  }

                  return subList.map((sub: any, sIdx: number) => (
                    <div
                      key={sIdx}
                      className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2 text-left"
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-blue-100 text-[#129AE8] font-extrabold text-[11px] flex items-center justify-center shrink-0">
                          #{sIdx + 1}
                        </span>
                        <div>
                          <h5 className="text-xs sm:text-sm font-black text-slate-800">{sub.name}</h5>
                          {sub.sub && <p className="text-[10px] font-bold text-slate-400">{sub.sub}</p>}
                        </div>
                      </div>

                      {sub.subCategories2 && sub.subCategories2.length > 0 && (
                        <div className="pt-2 border-t border-slate-200/60 flex flex-wrap gap-1">
                          {sub.subCategories2.map((s2: any, s2Idx: number) => (
                            <span
                              key={s2Idx}
                              className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200/70"
                            >
                              {"\uD83D\uDD39"} {s2.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ));
                })()}
              </div>
            ) : (
              <div className="py-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 mx-auto flex items-center justify-center text-xl text-slate-400">
                  {quickToolModal.icon}
                </div>
                <p className="text-xs font-bold text-slate-500">
                  কোন তথ্য পাওয়া যায়নি। শীঘ্রই আপডেট করা হবে।
                </p>
              </div>
            )}

            <button
              onClick={() => setQuickToolModal(null)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}
    </>
  );
}
