"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  BookOpen,
  BookText,
  Brain,
  Calculator,
  ChevronRight,
  Compass,
  Download,
  Flag,
  FlaskConical,
  Globe,
  Languages,
  Laptop,
  Loader2,
  Lock,
  PenTool,
  Scale,
  X,
} from "lucide-react";
import { toBanglaDigits } from "@/src/lib/exams";
import {
  INITIAL_LECTURE_SHEETS,
  LECTURE_SUBJECTS,
  REFERENCE_PDF_SHEETS,
  LectureSheet,
  LectureSubject,
  LectureSubjectId,
  triggerLecturePdfDownload,
} from "@/src/lib/lecture_sheets";
import { fetchPdfSectionItems } from "@/src/lib/pdf_section";
import LectureBookCover from "./LectureBookCover";
import { triggerAndroidInterstitialAd, waitForAndroidAdClose } from "@/src/lib/android_bridge";

const LecturePdfReader = dynamic(() => import("./LecturePdfReader"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-[120] bg-[#E2E4E8] flex flex-col items-center justify-center gap-2.5">
      <Loader2 className="w-8 h-8 animate-spin text-[#129AE8]" />
      <p className="text-xs font-bold text-slate-600">পিডিএফ রিডার লোড হচ্ছে...</p>
    </div>
  ),
});

function isFirstLectureSheet(sheet: LectureSheet): boolean {
  const num = (sheet.lectureNumber || "").replace(/\s+/g, "");
  return (
    num.endsWith("-০১") ||
    num.endsWith("-01") ||
    num.endsWith("-১") ||
    num.endsWith("-1") ||
    sheet.id.includes("-lecture-01-")
  );
}

interface LectureSheetsViewProps {
  mode?: "lecture-sheets" | "pdf-section";
  isLocked?: boolean;
  initialSubjectId?: LectureSubjectId | null;
  initialSheetId?: string | null;
  onRequirePackage?: () => void;
  onClickSound?: () => void;
  onTitleChange?: (title: string | null) => void;
  backHandlerRef?: React.MutableRefObject<(() => boolean) | null>;
  onNavStateChange?: (state: {
    subjectId: LectureSubjectId | null;
    modalSheetId: string | null;
    readingSheetId: string | null;
  }) => void;
}

export default function LectureSheetsView({
  mode = "lecture-sheets",
  isLocked = false,
  initialSubjectId = null,
  initialSheetId = null,
  onRequirePackage,
  onClickSound,
  onTitleChange,
  backHandlerRef,
  onNavStateChange,
}: LectureSheetsViewProps) {
  const isPdfSection = mode === "pdf-section";
  const [selectedSubject, setSelectedSubject] = useState<LectureSubject | null>(() => {
    if (isPdfSection || !initialSubjectId) return null;
    return LECTURE_SUBJECTS.find((s) => s.id === initialSubjectId) || null;
  });
  const [modalSheet, setModalSheet] = useState<LectureSheet | null>(() => {
    if (isPdfSection || !initialSheetId) return null;
    return INITIAL_LECTURE_SHEETS.find((s) => s.id === initialSheetId) || null;
  });
  const [readingSheet, setReadingSheet] = useState<LectureSheet | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [isOpeningReadAd, setIsOpeningReadAd] = useState<boolean>(false);
  const [remotePdfSheets, setRemotePdfSheets] = useState<LectureSheet[]>([]);
  const [isLoadingRemotePdfs, setIsLoadingRemotePdfs] = useState<boolean>(isPdfSection);

  useEffect(() => {
    if (!isPdfSection) return;
    let cancelled = false;
    const load = async () => {
      setIsLoadingRemotePdfs(true);
      try {
        const res = await fetchPdfSectionItems();
        if (!cancelled && Array.isArray(res.items)) {
          setRemotePdfSheets(res.items);
        }
      } catch {
        // Keep fallback
      } finally {
        if (!cancelled) setIsLoadingRemotePdfs(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [isPdfSection]);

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
    onNavStateChange?.({
      subjectId: isPdfSection ? null : selectedSubject?.id || null,
      modalSheetId: modalSheet?.id || null,
      readingSheetId: readingSheet?.id || null,
    });
  }, [isPdfSection, selectedSubject?.id, modalSheet?.id, readingSheet?.id, onNavStateChange]);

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
    if (isLocked) {
      onClickSound?.();
      onRequirePackage?.();
      return;
    }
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

  const combinedPdfSectionSheets = (() => {
    if (!isPdfSection) return [];
    const seen = new Set<string>();
    const list: LectureSheet[] = [];
    for (const item of remotePdfSheets) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        list.push(item);
      }
    }
    for (const item of REFERENCE_PDF_SHEETS) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        list.push(item);
      }
    }
    return list;
  })();

  const activeSheets = isPdfSection
    ? combinedPdfSectionSheets
    : selectedSubject
    ? INITIAL_LECTURE_SHEETS.filter((s) => s.subjectId === selectedSubject.id)
    : [];

  return (
    <div className="px-2 sm:px-3 pt-2.5 sm:pt-3 pb-12 text-left">
      {/* Step 1: Subject List */}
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

          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            {LECTURE_SUBJECTS.map((subject) => {
              const count = INITIAL_LECTURE_SHEETS.filter(
                (s) => s.subjectId === subject.id
              ).length;
              const SubjectIcon =
                subject.id === "bangla-literature"
                  ? BookOpen
                  : subject.id === "bangla-language"
                  ? PenTool
                  : subject.id === "general-knowledge"
                  ? Flag
                  : subject.id === "international-affairs"
                  ? Globe
                  : subject.id === "english-literature"
                  ? BookText
                  : subject.id === "english-language"
                  ? Languages
                  : subject.id === "general-science"
                  ? FlaskConical
                  : subject.id === "geography"
                  ? Compass
                  : subject.id === "computer-ict"
                  ? Laptop
                  : subject.id === "mathematical-reasoning"
                  ? Calculator
                  : subject.id === "mental-ability"
                  ? Brain
                  : Scale;

              return (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setSelectedSubject(subject);
                  }}
                  className={`w-full h-full bg-white border ${subject.borderColor} hover:border-[#129AE8] rounded-2xl p-3 sm:p-4 flex flex-col gap-2 shadow-xs hover:shadow-md active:scale-[0.99] transition-all text-left cursor-pointer group`}
                >
                  <div className="flex items-start justify-between gap-2 w-full">
                    <div
                      className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${subject.accentBg} ${subject.accentText} flex items-center justify-center shrink-0 shadow-2xs`}
                    >
                      <SubjectIcon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.2]" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#129AE8] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </div>

                  <div className="min-w-0 flex-1 flex flex-col">
                    <span className="text-[13.5px] sm:text-[15px] font-bold text-slate-800 group-hover:text-[#129AE8] transition-colors leading-snug">
                      {subject.name}
                    </span>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-1 line-clamp-2 leading-snug">
                      {subject.subtitle}
                    </p>
                    <span className="mt-auto pt-2 inline-block text-[10.5px] sm:text-[11px] font-semibold text-[#129AE8] leading-snug">
                      {count > 0
                        ? `${toBanglaDigits(count)}টি লেকচার শিট`
                        : "শীঘ্রই আসছে"}
                    </span>
                  </div>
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
          {!isPdfSection && selectedSubject && (
            <div className="px-1 pt-0.5 text-center">
              <h2 className="text-[16px] sm:text-[18px] font-bold text-slate-800 tracking-tight">
                {selectedSubject.id === "bangla-literature"
                  ? "বাংলা সাহিত্যের লেকচার শিট"
                  : selectedSubject.id === "bangla-language"
                  ? "বাংলা ভাষার লেকচার শিট"
                  : selectedSubject.id === "general-knowledge"
                  ? "বাংলাদেশ বিষয়াবলীর লেকচার শিট"
                  : `${selectedSubject.name}-এর লেকচার শিট`}
              </h2>
            </div>
          )}
          {isPdfSection && isLoadingRemotePdfs && activeSheets.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-xs flex flex-col items-center gap-2.5">
              <Loader2 className="w-7 h-7 animate-spin text-[#129AE8]" />
              <p className="text-xs sm:text-sm font-semibold text-slate-500">
                পিডিএফ শিট লোড হচ্ছে...
              </p>
            </div>
          ) : activeSheets.length > 0 ? (
            <div className="w-full px-0.5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-5 sm:gap-x-7 sm:gap-y-6">
              {activeSheets.map((sheet, idx) => {
                const isFreePreview =
                  !isPdfSection && (idx === 0 || isFirstLectureSheet(sheet));
                const canOpenSheet = !isLocked || isFreePreview;

                return (
                  <button
                    key={sheet.id}
                    type="button"
                    onClick={() => {
                      onClickSound?.();
                      if (!canOpenSheet) {
                        onRequirePackage?.();
                        return;
                      }
                      setDownloadError(null);
                      setModalSheet(sheet);
                    }}
                    className="group relative flex flex-col w-full text-left cursor-pointer active:scale-[0.98] transition-transform focus:outline-none"
                  >
                    <LectureBookCover
                      sheet={sheet}
                      subjectLabel={
                        isPdfSection
                          ? "বাংলা সাহিত্য"
                          : selectedSubject?.name || "বাংলা সাহিত্য"
                      }
                    />
                    {isLocked && isFreePreview && (
                      <span className="pointer-events-none absolute top-1.5 right-1.5 z-30 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold shadow-sm border border-emerald-400/50">
                        ফ্রি
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center shadow-xs space-y-2.5">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EDF7FD] text-[#129AE8] flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-slate-800">
                নতুন আপডেটেড সব লেকচার শিঘ্রই আসছে
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xs mx-auto leading-relaxed">
                {selectedSubject?.name || "PDF"} বিষয়ের লেকচার শিটগুলো যুক্ত হলেই এখানে পড়তে ও ডাউনলোড করতে পারবেন।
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
            <div className="bg-gradient-to-r from-[#129AE8] to-[#0E82C6] px-4 py-3 flex items-center justify-between text-white">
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
              <div className="w-[104px] mx-auto">
                <LectureBookCover
                  sheet={modalSheet}
                  subjectLabel={
                    isPdfSection
                      ? LECTURE_SUBJECTS.find((s) => s.id === modalSheet.subjectId)?.name || "PDF সেকশন"
                      : selectedSubject?.name || "বাংলা সাহিত্য"
                  }
                  compact
                />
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

              {isLocked && (
                <p className="text-[11.5px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-3 py-1.5 leading-snug">
                  ফ্রি ইউজাররা শুধু পড়তে পারবেন; ডাউনলোড করতে প্যাকেজ কিনুন।
                </p>
              )}

              {/* Side-by-side Download (Red) & Read (Orange) buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleDownloadSheet(modalSheet)}
                  disabled={downloadingId === modalSheet.id}
                  className={`h-11 rounded-xl active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-70 ${
                    isLocked
                      ? "bg-slate-600 hover:bg-slate-700"
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {downloadingId === modalSheet.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isLocked ? (
                    <Lock className="w-4 h-4 stroke-[2.3]" />
                  ) : (
                    <Download className="w-4 h-4 stroke-[2.3]" />
                  )}
                  <span>ডাউনলোড</span>
                </button>

                <button
                  type="button"
                  disabled={isOpeningReadAd}
                  onClick={async () => {
                    if (isOpeningReadAd) return;
                    onClickSound?.();
                    const target = modalSheet;
                    const adShown = triggerAndroidInterstitialAd("open_lecture_sheet_read");
                    if (adShown) {
                      setIsOpeningReadAd(true);
                      try {
                        await waitForAndroidAdClose(15000);
                      } finally {
                        setIsOpeningReadAd(false);
                      }
                    }
                    setModalSheet(null);
                    setReadingSheet(target);
                  }}
                  className="h-11 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-75"
                >
                  {isOpeningReadAd ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <BookOpen className="w-4 h-4 stroke-[2.3]" />
                  )}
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
          canDownload={!isLocked}
          onRequirePackage={onRequirePackage}
        />
      )}
    </div>
  );
}
