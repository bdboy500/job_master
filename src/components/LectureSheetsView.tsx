"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  Download,
  FileText,
  Globe,
  Loader2,
  X,
} from "lucide-react";
import { toBanglaDigits } from "@/src/lib/exams";
import {
  INITIAL_LECTURE_SHEETS,
  LECTURE_SUBJECTS,
  REFERENCE_PDF_SHEETS,
  LectureSheet,
  LectureSubject,
  triggerLecturePdfDownload,
} from "@/src/lib/lecture_sheets";
import LecturePdfReader from "./LecturePdfReader";

interface LectureSheetsViewProps {
  mode?: "lecture-sheets" | "pdf-section";
  onClickSound?: () => void;
  onTitleChange?: (title: string | null) => void;
  backHandlerRef?: React.MutableRefObject<(() => boolean) | null>;
}

export default function LectureSheetsView({
  mode = "lecture-sheets",
  onClickSound,
  onTitleChange,
  backHandlerRef,
}: LectureSheetsViewProps) {
  const isPdfSection = mode === "pdf-section";
  const [selectedSubject, setSelectedSubject] = useState<LectureSubject | null>(null);
  const [modalSheet, setModalSheet] = useState<LectureSheet | null>(null);
  const [readingSheet, setReadingSheet] = useState<LectureSheet | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  useEffect(() => {
    if (isPdfSection) {
      onTitleChange?.(null);
      return;
    }
    onTitleChange?.(selectedSubject ? selectedSubject.name : null);
    return () => {
      onTitleChange?.(null);
    };
  }, [selectedSubject, onTitleChange, isPdfSection]);

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (readingSheet) {
        setReadingSheet(null);
        return true;
      }
      if (modalSheet) {
        setModalSheet(null);
        return true;
      }
      if (selectedSubject) {
        setSelectedSubject(null);
        return true;
      }
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [backHandlerRef, readingSheet, modalSheet, selectedSubject]);

  const handleDownloadSheet = async (sheet: LectureSheet) => {
    if (downloadingId) return;
    onClickSound?.();
    setDownloadingId(sheet.id);
    setDownloadError(null);
    try {
      const ok = await triggerLecturePdfDownload(sheet);
      if (!ok) {
        setDownloadError("PDF ফাইলটি ডাউনলোড করা যায়নি। ফাইলটি পাওয়া যাচ্ছে না।");
      }
    } finally {
      setDownloadingId(null);
    }
  };

  const activeSheets = isPdfSection
    ? REFERENCE_PDF_SHEETS
    : selectedSubject
    ? INITIAL_LECTURE_SHEETS.filter((s) => s.subjectId === selectedSubject.id)
    : [];

  return (
    <div className="px-2 sm:px-3 pt-2.5 sm:pt-3 pb-12 text-left">
      {/* Step 1: Subject List ("বাংলা সাহিত্য" & "সাধারণ জ্ঞান") */}
      {!isPdfSection && !selectedSubject && (
        <div className="space-y-3">
          <div className="px-1">
            <h2 className="text-[15px] sm:text-base font-bold text-slate-800">
              বিষয় নির্বাচন করুন
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
              পড়তে বা ডাউনলোড করতে আপনার পছন্দের বিষয়টি বেছে নিন
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LECTURE_SUBJECTS.map((subject) => {
              const count = INITIAL_LECTURE_SHEETS.filter(
                (s) => s.subjectId === subject.id
              ).length;
              const SubjectIcon =
                subject.id === "bangla-literature" ? BookOpen : Globe;

              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setSelectedSubject(subject);
                  }}
                  className={`w-full bg-white border ${subject.borderColor} hover:border-[#FF6A00] rounded-2xl p-4 flex items-center gap-3.5 shadow-xs hover:shadow-md active:scale-[0.99] transition-all text-left cursor-pointer group`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl ${subject.accentBg} ${subject.accentText} flex items-center justify-center shrink-0 shadow-2xs`}
                  >
                    <SubjectIcon className="w-6 h-6 stroke-[2.2]" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] sm:text-base font-bold text-slate-800 group-hover:text-[#FF6A00] transition-colors truncate">
                        {subject.name}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {subject.subtitle}
                    </p>
                    <span className="inline-block text-[11px] font-semibold text-[#FF6A00] mt-1.5">
                      {count > 0
                        ? `${toBanglaDigits(count)}টি লেকচার শিট`
                        : "শীঘ্রই আসছে"}
                    </span>
                  </div>

                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#FF6A00] group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Step 2: 2-Column Notebook Spiral Cover Grid */}
      {(isPdfSection || selectedSubject) && (
        <div className="space-y-3.5">
          {isPdfSection && (
            <div className="px-1">
              <h2 className="text-[15px] sm:text-base font-bold text-slate-800">
                পিডিএফ ও রেফারেন্স নোট
              </h2>
              <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5">
                পড়তে বা ডাউনলোড করতে নিচের PDF-এ ট্যাপ করুন
              </p>
            </div>
          )}
          {!isPdfSection && selectedSubject?.id === "bangla-literature" && (
            <div className="px-1 pt-0.5 text-center">
              <h2 className="text-[16px] sm:text-[18px] font-bold text-slate-800 tracking-tight">
                বাংলা সাহিত্যের লেকচার শিট
              </h2>
            </div>
          )}
          {activeSheets.length > 0 ? (
            <div className="mx-auto w-full max-w-[336px] sm:max-w-[520px] md:max-w-[700px] px-2.5 sm:px-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-3 gap-y-4 sm:gap-x-3.5 sm:gap-y-5">
              {activeSheets.map((sheet) => (
                <button
                  key={sheet.id}
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setDownloadError(null);
                    setModalSheet(sheet);
                  }}
                  className="group relative flex flex-col w-full text-left cursor-pointer active:scale-[0.98] transition-transform focus:outline-none"
                >
                  {/* Spiral notebook cover card in Job Master orange theme */}
                  <div className="relative w-full aspect-[3/4] rounded-r-2xl rounded-l-md bg-gradient-to-br from-[#FF7A18] via-[#FF6A00] to-[#C2410C] shadow-[0_5px_15px_rgba(234,88,12,0.26)] group-hover:shadow-[0_8px_20px_rgba(234,88,12,0.34)] overflow-hidden flex flex-col justify-between p-2.5 pl-5 transition-shadow border border-orange-400/40">
                    {/* Left spiral spine */}
                    <div
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-3.5 bg-gradient-to-r from-orange-950/35 to-transparent flex flex-col items-center justify-evenly py-2"
                    >
                      {Array.from({ length: 8 }, (_, idx) => (
                        <span
                          key={idx}
                          className="w-2 h-1.5 rounded-full bg-white/90 shadow-[inset_0_1px_2px_rgba(15,23,42,0.45)] ring-1 ring-orange-900/25"
                        />
                      ))}
                    </div>

                    {/* Top decorative accent */}
                    <div className="relative flex items-start justify-between gap-1">
                      <span className="text-[9.5px] sm:text-[10px] font-bold tracking-wide text-white/95 bg-white/20 backdrop-blur-xs px-1.5 py-0.5 rounded-md whitespace-nowrap">
                        {sheet.lectureNumber}
                      </span>
                      {sheet.tag && (
                        <span className="text-[8.5px] font-bold text-[#EA580C] bg-white px-1.5 py-0.5 rounded shrink-0">
                          {sheet.tag}
                        </span>
                      )}
                    </div>

                    {/* Center cover title */}
                    <div className="relative my-auto py-1.5">
                      <div className="w-7 h-7 rounded-lg bg-white/20 border border-white/30 flex items-center justify-center mb-2">
                        <FileText className="w-4 h-4 text-white stroke-[2.2]" />
                      </div>
                      <h3 className="text-[12.5px] sm:text-[13.5px] font-extrabold text-white leading-snug line-clamp-3 drop-shadow-xs">
                        {sheet.shortTitle}
                      </h3>
                      <p className="text-[10px] font-medium text-orange-100 mt-1 line-clamp-1">
                        {isPdfSection ? "বাংলা সাহিত্য" : selectedSubject?.name}
                      </p>
                    </div>

                    {/* Bottom cover meta */}
                    <div className="relative pt-1.5 border-t border-white/25 flex items-center justify-between text-[9.5px] font-semibold text-white/95">
                      <span>Job Master</span>
                      {sheet.pageCount ? (
                        <span>{toBanglaDigits(sheet.pageCount)} পৃষ্ঠা</span>
                      ) : (
                        <span>PDF</span>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-xs space-y-2.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF1E6] text-[#FF6A00] flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-800">
                শীঘ্রই যুক্ত হচ্ছে
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
                {selectedSubject?.name || "PDF"} বিষয়ের লেকচার শিটগুলো প্রস্তুত করা হচ্ছে। খুব শীঘ্রই এখানে পেয়ে যাবেন।
              </p>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Action Popup Modal ("লেকচার শিট" | X | Download & Read buttons) */}
      {modalSheet && (
        <div
          className="fixed inset-0 z-[100] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setModalSheet(null)}
          role="dialog"
          aria-modal="true"
          aria-label="লেকচার শিট"
        >
          <div
            className="w-full max-w-sm bg-white rounded-2xl overflow-hidden shadow-2xl border border-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#FF6A00] to-[#EA580C] px-4 py-3 flex items-center justify-between text-white">
              <span className="text-[15px] font-bold">লেকচার শিট</span>
              <button
                type="button"
                onClick={() => {
                  onClickSound?.();
                  setModalSheet(null);
                }}
                aria-label="বন্ধ করুন"
                className="w-7 h-7 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF1E6] text-[#FF6A00] flex items-center justify-center">
                <FileText className="w-6 h-6 stroke-[2.2]" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base sm:text-[17px] font-bold text-slate-800 leading-snug">
                  {modalSheet.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-500 leading-relaxed">
                  {modalSheet.description}
                </p>
                {modalSheet.pageCount ? (
                  <p className="text-[11.5px] font-semibold text-slate-400 pt-0.5">
                    মোট পৃষ্ঠা: {toBanglaDigits(modalSheet.pageCount)}
                  </p>
                ) : null}
              </div>

              {downloadError && (
                <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {downloadError}
                </p>
              )}

              {/* Side-by-side Download (Red) & Read (Orange) buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleDownloadSheet(modalSheet)}
                  disabled={downloadingId === modalSheet.id}
                  className="h-11 rounded-xl bg-rose-600 hover:bg-rose-700 active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-70"
                >
                  {downloadingId === modalSheet.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 stroke-[2.3]" />
                  )}
                  <span>ডাউনলোড</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    const target = modalSheet;
                    setModalSheet(null);
                    setReadingSheet(target);
                  }}
                  className="h-11 rounded-xl bg-[#FF6A00] hover:bg-[#EA580C] active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 stroke-[2.3]" />
                  <span>পড়ুন</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Step 4: Full-screen PDF Reader */}
      {readingSheet && (
        <LecturePdfReader
          sheet={readingSheet}
          onClose={() => setReadingSheet(null)}
          onClickSound={onClickSound}
        />
      )}
    </div>
  );
}
