"use client";

import React, { useRef, useCallback, useEffect } from "react";
import {
  ChevronRight,
  GraduationCap,
  BookOpen,
  Briefcase,
  Zap,
  Share2,
  LayoutGrid,
  MessageCircle,
  Landmark,
  Building2,
  HeartHandshake,
  ShieldCheck,
  Shield,
  FlaskConical,
  FileText,
  Newspaper,
} from "lucide-react";
import SmartAppBanner from "@/src/components/SmartAppBanner";
import CourseSubSubjectCard from "@/src/components/CourseSubSubjectCard";
import HomeLectureNoteSection from "@/src/components/HomeLectureNoteSection";
import { type ExamPaper, getExamStatus, toBanglaDigits } from "@/src/lib/exams";
import type { JobCircularCategory } from "@/src/lib/job_circulars";
import type { AppSettings } from "@/src/lib/app_settings";
import { type UserSubscription, isSubscriptionActive } from "@/src/lib/subscriptions";
import type { LectureSubjectId } from "@/src/lib/lecture_sheets";
import { formatLiveElapsed, getExamParticipantDisplay } from "@/src/lib/home_helpers";
import { quizAudio } from "@/src/lib/audio";

export interface HomeMainScreenProps {
  isExamsLoading: boolean;
  liveExamsList: ExamPaper[];
  activeLiveExamIndex: number;
  liveDragOffsetPx: number;
  isLiveTransitioning: boolean;
  mouseStartXRef: React.MutableRefObject<number | null>;
  didLiveSwipeRef: React.MutableRefObject<boolean>;
  onLiveMouseDown: (e: React.MouseEvent) => void;
  onLiveMouseMove: (e: React.MouseEvent) => void;
  onLiveMouseUp: (e: React.MouseEvent) => void;
  onLiveTouchStart: (e: React.TouchEvent) => void;
  onLiveTouchMove: (e: React.TouchEvent) => void;
  onLiveTouchEnd: (e: React.TouchEvent) => void;
  onLiveTouchCancel: () => void;
  onLiveCarouselMouseEnter: () => void;
  onLiveCarouselMouseLeave: () => void;
  onSelectLiveExamModal: (paper: ExamPaper) => void;
  examParticipantCounts: Record<string, number>;
  isLoggedIn: boolean;
  activeSubscription: UserSubscription | null;
  soundEnabled: boolean;
  allCoursesData: any[];
  filteredCoursesList: any[];
  appSettings: AppSettings;
  examPapers: ExamPaper[];
  allProSectionData: any[];
  allPrepSubjectsData: any[];
  jobCircularCategories: JobCircularCategory[];
  onOpenAllLiveExams: () => void;
  onOpenAuthSignIn: () => void;
  onOpenAllCourses: (mode: "subjects" | "sub-courses") => void;
  onSelectCourse: (course: any) => void;
  onPrefetchLiveQuiz: () => void;
  onStartLiveQuiz: () => void;
  onOpenWeeklyModelTest: () => void;
  onShareLink: (params: {
    view: string;
    id?: string | null;
    subId?: string | null;
    q?: string | null;
    title: string;
    text?: string;
  }) => void;
  onRequireLecturePackage: () => void;
  onOpenAllLectureSheets: () => void;
  onOpenLectureSheet: (sheet: { subjectId: LectureSubjectId }) => void;
  onSelectRunningSubCourse: (course: any, subItem: any) => void;
  onOpenAllFeatures: () => void;
  onOpenFeature: (subject: any) => void;
  onSelectCircularCategory: (categoryId: string) => void;
  onOpenAllPrepSubjects: () => void;
  onShowToast: (msg: string, type?: "success" | "offline" | "error" | "info") => void;
}

export default function HomeMainScreen({
  isExamsLoading,
  liveExamsList,
  activeLiveExamIndex,
  liveDragOffsetPx,
  isLiveTransitioning,
  mouseStartXRef,
  didLiveSwipeRef,
  onLiveMouseDown,
  onLiveMouseMove,
  onLiveMouseUp,
  onLiveTouchStart,
  onLiveTouchMove,
  onLiveTouchEnd,
  onLiveTouchCancel,
  onLiveCarouselMouseEnter,
  onLiveCarouselMouseLeave,
  onSelectLiveExamModal,
  examParticipantCounts,
  isLoggedIn,
  activeSubscription,
  soundEnabled,
  allCoursesData,
  filteredCoursesList,
  appSettings,
  examPapers,
  allProSectionData,
  allPrepSubjectsData,
  jobCircularCategories,
  onOpenAllLiveExams,
  onOpenAuthSignIn,
  onOpenAllCourses,
  onSelectCourse,
  onPrefetchLiveQuiz,
  onStartLiveQuiz,
  onOpenWeeklyModelTest,
  onShareLink,
  onRequireLecturePackage,
  onOpenAllLectureSheets,
  onOpenLectureSheet,
  onSelectRunningSubCourse,
  onOpenAllFeatures,
  onOpenFeature,
  onSelectCircularCategory,
  onOpenAllPrepSubjects,
  onShowToast,
}: HomeMainScreenProps) {
  // Bidirectional Infinite Scroll refs & handlers for Job Circulars ("চাকরির বিজ্ঞপ্তি") strip
  const circularStripRef = useRef<HTMLDivElement | null>(null);
  const circularBlockRef = useRef<HTMLDivElement | null>(null);
  const isCircularAdjustingRef = useRef<boolean>(false);
  const circularIsDraggingRef = useRef<boolean>(false);
  const circularHasDraggedRef = useRef<boolean>(false);
  const circularDragStartXRef = useRef<number>(0);
  const circularDragStartScrollRef = useRef<number>(0);

  // Drag-to-scroll refs for Running Courses ("চলমান কোর্স সমূহ") horizontal strip
  const runningCoursesStripRef = useRef<HTMLDivElement | null>(null);
  const runningCoursesIsDraggingRef = useRef<boolean>(false);
  const runningCoursesHasDraggedRef = useRef<boolean>(false);
  const runningCoursesDragStartXRef = useRef<number>(0);
  const runningCoursesDragStartScrollRef = useRef<number>(0);

  const handleCircularInfiniteScroll = useCallback(() => {
    const scroller = circularStripRef.current;
    const block = circularBlockRef.current;
    if (!scroller || !block || isCircularAdjustingRef.current) return;
    const blockWidth = block.offsetWidth;
    if (blockWidth <= 0) return;

    if (scroller.scrollLeft <= blockWidth * 0.25) {
      isCircularAdjustingRef.current = true;
      scroller.scrollLeft += blockWidth;
      requestAnimationFrame(() => {
        isCircularAdjustingRef.current = false;
      });
    } else if (scroller.scrollLeft >= blockWidth * 1.75) {
      isCircularAdjustingRef.current = true;
      scroller.scrollLeft -= blockWidth;
      requestAnimationFrame(() => {
        isCircularAdjustingRef.current = false;
      });
    }
  }, []);

  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      const scroller = circularStripRef.current;
      const block = circularBlockRef.current;
      if (!scroller || !block) return;
      const blockWidth = block.offsetWidth;
      if (blockWidth > 0 && (scroller.scrollLeft < blockWidth * 0.25 || scroller.scrollLeft > blockWidth * 1.75)) {
        isCircularAdjustingRef.current = true;
        scroller.scrollLeft = blockWidth;
        requestAnimationFrame(() => {
          isCircularAdjustingRef.current = false;
        });
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [jobCircularCategories.length]);

  const weeklyLiveCount = examPapers.filter((p) => {
    const status = getExamStatus(p);
    if (status !== "Live") return false;
    const pCat = (p.categoryType || "").trim().toLowerCase();
    return pCat === "weekly_model_test";
  }).length;

  const displayedHomeCourses = allCoursesData.slice(0, appSettings.ourCoursesHomeLimit || 5);
  const showAllCoursesCard = appSettings.showAllCoursesCard !== false;
  const isEvenCoursesCount = displayedHomeCourses.length % 2 === 0;

  const runningSubCourses = filteredCoursesList
    .flatMap((course: any) =>
      (Array.isArray(course.subSubjects) ? course.subSubjects : []).map((subItem: any) => ({
        course,
        subItem,
      }))
    )
    .filter(({ subItem }) => {
      const idStr = String(subItem?.id || "").toLowerCase();
      const nameStr = String(subItem?.name || "").trim().toLowerCase();
      const bannerTitleStr = String(subItem?.bannerTitle || "").trim().toLowerCase();
      const isWeekly =
        idStr.includes("weekly-model-test") ||
        idStr.includes("weekly_model_test") ||
        nameStr.includes("সাপ্তাহিক মডেল টেস্ট") ||
        bannerTitleStr.includes("সাপ্তাহিক");
      const isLectureSheet =
        idStr.includes("lecture-sheet") ||
        idStr.includes("lecture_sheet") ||
        nameStr.includes("লেকচার শিট") ||
        bannerTitleStr.includes("লেকচার শিট");
      return !isWeekly && !isLectureSheet;
    });

  const activeCircularCats = [...jobCircularCategories]
    .filter((c) => c.active !== false)
    .sort((a, b) => (a.serial || 99) - (b.serial || 99));

  const circularFallbackIcons: Record<string, any> = {
    Landmark,
    Building2,
    Briefcase,
    HeartHandshake,
    ShieldCheck,
    Shield,
    GraduationCap,
    FlaskConical,
    FileText,
    Newspaper,
  };

  const repeatCount = activeCircularCats.length > 0 ? Math.max(1, Math.ceil(12 / activeCircularCats.length)) : 1;
  const circularUnitCats = Array.from({ length: repeatCount }, () => activeCircularCats).flat();

  const renderCircularCardsBlock = (blockIndex: number, isMeasuredBlock: boolean) => (
    <div
      key={`circular-block-${blockIndex}`}
      ref={isMeasuredBlock ? circularBlockRef : undefined}
      className="flex items-stretch gap-2 shrink-0 pr-2"
    >
      {circularUnitCats.map((cat, idx) => {
        const FallbackIcon = (cat.icon && circularFallbackIcons[cat.icon]) || Briefcase;
        return (
          <button
            key={`${cat.id}-${blockIndex}-${idx}`}
            type="button"
            onClick={() => {
              if (circularHasDraggedRef.current) {
                circularHasDraggedRef.current = false;
                return;
              }
              onSelectCircularCategory(cat.id);
            }}
            className="w-[80px] h-[90px] sm:w-[92px] sm:h-[100px] shrink-0 rounded-xl bg-white border border-blue-200 shadow-xs cursor-pointer overflow-hidden flex flex-col text-center select-none [-webkit-tap-highlight-color:transparent]"
          >
            <div className="w-full h-[62px] sm:h-[68px] bg-blue-50 relative overflow-hidden flex items-center justify-center shrink-0">
              {cat.imageUrl ? (
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  width={80}
                  height={62}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover block pointer-events-none select-none"
                />
              ) : (
                <div className="relative w-10 h-10 flex items-center justify-center">
                  <div className="w-8 h-8 bg-blue-200 rounded-full opacity-60" />
                  <FallbackIcon className="w-4 h-4 text-[#129AE8] relative z-10 stroke-[2px]" />
                </div>
              )}
            </div>
            <div className="w-full flex-1 bg-white px-1 flex items-center justify-center">
              <span className="text-[11px] sm:text-xs font-semibold text-slate-900 leading-tight line-clamp-1">
                {cat.name}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <>
      <SmartAppBanner />
      <div className="px-1.5 sm:px-2.5 pt-2 sm:pt-3 pb-5 space-y-3.5 sm:space-y-5 animate-fade-in">
        {/* ========================================================= */}
        {/* LIVE EXAM SECTION (লাইভ পরীক্ষা)                         */}
        {/* ========================================================= */}
        <div className="space-y-2.5 sm:space-y-3">
          {/* Header Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
              </span>
              <h3 className="font-black text-[15px] sm:text-lg text-[#129AE8] tracking-tight">
                Live Exam (
                <button
                  type="button"
                  onClick={onOpenAllLiveExams}
                  className="text-black hover:text-[#129AE8] hover:underline active:scale-95 transition-all cursor-pointer font-black inline"
                >
                  {toBanglaDigits(liveExamsList.length)} টি
                </button>
                )
              </h3>
            </div>
            <button
              onClick={onOpenAllLiveExams}
              className="text-xs font-bold text-[#129AE8] hover:underline active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
            >
              <span>সকল পরীক্ষা দেখুন</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {/* Live Exam Card / Carousel / Skeleton Loader */}
          {isExamsLoading ? (
            /* Compact Skeleton Screen animation matching redesigned Home Live Exam card */
            <div className="bg-white border border-slate-100/90 rounded-[5px] overflow-hidden shadow-2xs animate-pulse">
              <div className="h-8 bg-blue-200/70 w-full" />
              <div className="px-3 py-2 sm:px-3.5 sm:py-2.5 space-y-2">
                <div className="h-3.5 bg-slate-200/80 rounded-md w-2/3" />
                <div className="flex items-center justify-between pt-1.5 border-t border-slate-100">
                  <div className="h-4 bg-slate-200/80 rounded-full w-24" />
                  <div className="h-3.5 bg-slate-200/80 rounded-md w-20" />
                </div>
              </div>
            </div>
          ) : liveExamsList.length === 0 ? null : (
            (() => {
              const displayList = liveExamsList.length > 1 ? [...liveExamsList, liveExamsList[0]] : liveExamsList;

              return (
                <div>
                  {/* Smooth Sliding Carousel Container with Tap & Hold & Swipe Gesture */}
                  <div
                    className="overflow-hidden rounded-[5px] w-full select-none touch-pan-y"
                    onMouseDown={onLiveMouseDown}
                    onMouseMove={onLiveMouseMove}
                    onMouseUp={onLiveMouseUp}
                    onTouchStart={onLiveTouchStart}
                    onTouchMove={onLiveTouchMove}
                    onTouchEnd={onLiveTouchEnd}
                    onTouchCancel={onLiveTouchCancel}
                    onMouseEnter={onLiveCarouselMouseEnter}
                    onMouseLeave={() => {
                      if (mouseStartXRef.current !== null) {
                        mouseStartXRef.current = null;
                      }
                      onLiveCarouselMouseLeave();
                    }}
                  >
                    <div
                      className="flex w-full"
                      style={{
                        transform: `translateX(calc(-${activeLiveExamIndex * 100}% + ${liveDragOffsetPx}px))`,
                        transition:
                          liveDragOffsetPx !== 0
                            ? "none"
                            : isLiveTransitioning
                            ? "transform 500ms cubic-bezier(0.4, 0, 0.2, 1)"
                            : "none",
                      }}
                    >
                      {displayList.map((currentLive, idx) => (
                        <div key={(currentLive.id || "live") + "-" + idx} className="w-full shrink-0">
                          {/* Live Exam Apple UI Card */}
                          <div
                            onClick={() => {
                              if (didLiveSwipeRef.current) {
                                didLiveSwipeRef.current = false;
                                return;
                              }
                              onSelectLiveExamModal(currentLive);
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-200/90 rounded-[5px] overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] relative"
                          >
                            {/* Top Banner Strip: Exam Title in White */}
                            <div className="bg-gradient-to-r from-[#129AE8] via-[#0E82C6] to-[#0B6AA3] px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center text-white shadow-2xs">
                              <h4 className="text-[13px] sm:text-[14.5px] font-black tracking-tight leading-snug text-white line-clamp-2 w-full text-left">
                                {currentLive.title}
                              </h4>
                            </div>

                            {/* Compact Card Content */}
                            <div className="px-3 py-2 sm:px-3.5 sm:py-2.5 space-y-1.5">
                              {((currentLive.examNumber && currentLive.examNumber.trim() !== "") ||
                                (currentLive.topic && currentLive.topic.trim() !== "")) && (
                                <p className="text-xs font-bold text-slate-600 flex items-center gap-1.5 flex-wrap leading-snug">
                                  {currentLive.examNumber && currentLive.examNumber.trim() !== "" && (
                                    <span className="font-extrabold text-slate-800">
                                      পরীক্ষা নং- {currentLive.examNumber.trim()}
                                    </span>
                                  )}
                                  {currentLive.examNumber &&
                                    currentLive.examNumber.trim() !== "" &&
                                    currentLive.topic &&
                                    currentLive.topic.trim() !== "" && (
                                      <span className="text-slate-300">•</span>
                                    )}
                                  {currentLive.topic && currentLive.topic.trim() !== "" && (
                                    <span className="text-slate-600 font-semibold">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {currentLive.topic}
                                    </span>
                                  )}
                                </p>
                              )}

                              {/* Footer Row: Live Timer & Participant Count */}
                              <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
                                {/* Live Timer */}
                                <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100/80">
                                  <span className="relative flex h-2 w-2 shrink-0">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                                  </span>
                                  <span>
                                    {formatLiveElapsed(
                                      currentLive.startDateTime,
                                      currentLive.createdAt,
                                      currentLive.endDateTime
                                    )}
                                  </span>
                                </div>

                                {/* Participant Count */}
                                <div className="text-slate-500 text-[11px] font-bold tracking-tight">
                                  {getExamParticipantDisplay(
                                    currentLive.startDateTime,
                                    currentLive.createdAt,
                                    examParticipantCounts[currentLive.id] || 0
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>

        {/* Guest Login CTA Banner (visible only when user is NOT logged in) */}
        {!isLoggedIn && (
          <div
            onClick={() => {
              if (soundEnabled) quizAudio.playClick();
              onOpenAuthSignIn();
            }}
            className="w-full bg-gradient-to-r from-[#129AE8] via-[#0E82C6] to-[#0B6AA3] rounded-xl sm:rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 shadow-sm shadow-blue-600/20 cursor-pointer active:scale-[0.99] transition-all"
          >
            <p className="text-white font-normal text-[12px] min-[380px]:text-[13px] sm:text-sm leading-snug text-left min-w-0">
              অ্যাপের সকল ফিচার উপভোগ করতে লগইন করুন
            </p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (soundEnabled) quizAudio.playClick();
                onOpenAuthSignIn();
              }}
              className="animate-login-ghost animate-shimmer-dark bg-white hover:bg-blue-50 text-[#129AE8] font-bold text-xs sm:text-[13px] shadow-xs px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl shrink-0 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
            >
              লগইন করুন
            </button>
          </div>
        )}

        {/* Our Courses Section */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[15px] sm:text-lg text-[#129AE8] tracking-tight flex items-center gap-2">
              <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#129AE8] stroke-[2.3] shrink-0" />
              <span>আমাদের কোর্স সমূহ</span>
            </h3>
            <button
              onClick={() => onOpenAllCourses("subjects")}
              className="text-xs font-extrabold text-[#129AE8] bg-blue-100/90 border border-blue-200/60 px-3 py-1 rounded-full hover:bg-blue-200/80 active:scale-95 transition-all cursor-pointer"
            >
              সকল কোর্স দেখুন
            </button>
          </div>

          {/* Dynamic Course Grid on Home Screen */}
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5 items-stretch">
            {displayedHomeCourses.map((course) => {
              const CourseIcon = course.icon || BookOpen;
              return (
                <div
                  key={course.id}
                  onClick={() => onSelectCourse(course)}
                  className="bg-white border border-slate-100 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-2 sm:gap-2.5 shadow-xs hover:shadow-md hover:border-slate-200 transition-all cursor-pointer active:scale-95 min-w-0 h-full"
                >
                  <div
                    className={`w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 ${
                      course.bg || "bg-blue-50"
                    } rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${
                      course.iconColor || "text-blue-700"
                    } shrink-0 self-center`}
                  >
                    <CourseIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                  </div>
                  <span className="text-[12px] min-[360px]:text-[12.5px] min-[480px]:text-[13px] sm:text-[13.5px] lg:text-[14px] font-semibold text-[#334155] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0 flex-1 text-left">
                    {course.name || course.title}
                  </span>
                </div>
              );
            })}

            {/* Grid Item: All Job / সকল কোর্স দেখুন (Centered when even courses count, right column when odd) */}
            {showAllCoursesCard && (
              <div
                onClick={() => onOpenAllCourses("sub-courses")}
                className={`bg-blue-100/90 hover:bg-blue-200/80 border border-blue-200/90 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center justify-center gap-2 sm:gap-2.5 shadow-2xs transition-all cursor-pointer active:scale-95 text-[#129AE8] min-w-0 h-full text-center ${
                  isEvenCoursesCount
                    ? "col-span-2 justify-self-center w-[calc(50%-0.25rem)] sm:w-[calc(50%-0.3125rem)]"
                    : ""
                }`}
              >
                <div className="w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 bg-[#129AE8]/10 rounded-lg min-[360px]:rounded-xl flex items-center justify-center text-[#129AE8] shrink-0 self-center">
                  <Briefcase className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.5px]" />
                </div>
                <span className="text-[12px] min-[360px]:text-[12.5px] min-[480px]:text-[13px] sm:text-[13.5px] lg:text-[14px] font-semibold text-[#129AE8] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0">
                  সকল কোর্স দেখুন
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Live Quiz Game + Weekly Model Test Two-Column Action Cards Row */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 items-stretch pt-2 sm:pt-2.5 my-1.5 sm:my-2">
          {/* LEFT CARD: Live Quiz Game */}
          <div
            onMouseEnter={onPrefetchLiveQuiz}
            onTouchStart={onPrefetchLiveQuiz}
            onClick={onStartLiveQuiz}
            className="bg-[#129AE8] rounded-[5px] px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-white relative overflow-hidden shadow-md shadow-blue-600/15 border border-blue-600/20 flex items-center justify-between gap-1.5 sm:gap-2 cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center gap-1.5">
              <h3 className="text-[12.5px] min-[360px]:text-[13px] sm:text-base font-semibold tracking-tight leading-tight text-white truncate w-full text-center">
                Live Quiz Game
              </h3>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onStartLiveQuiz();
                }}
                className="animate-quiz-cta w-fit max-w-full self-center mx-auto bg-white hover:bg-blue-50 text-[#0B6AA3] font-black text-[11px] min-[360px]:text-xs sm:text-sm px-2.5 py-1 min-h-[28px] sm:min-h-[32px] leading-[1.2] rounded-xl shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1 border border-white/80"
              >
                <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#0B6AA3] fill-[#0B6AA3] animate-zap-icon shrink-0" />
                <span className="font-black leading-[1.2] truncate">Start Quiz</span>
              </button>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onShareLink({
                  view: "live-quiz",
                  title: "JobMaster Live Quiz Game",
                  text: "JobMaster Live Quiz খেলুন!",
                });
              }}
              title="কুইজ লিংক শেয়ার করুন"
              className="bg-white/20 hover:bg-white/30 text-white p-1.5 rounded-xl active:scale-95 transition-all cursor-pointer border border-white/30 shrink-0 flex items-center justify-center self-center"
            >
              <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>

          {/* RIGHT CARD: সাপ্তাহিক মডেল টেস্ট */}
          <div className="relative p-[2.5px] rounded-[5px] overflow-hidden group shadow-2xs hover:shadow-md transition-shadow h-full">
            {/* Clockwise rotating animated glowing border */}
            <div className="absolute -inset-[150%] bg-[conic-gradient(from_0deg_at_50%_50%,#129AE8_0deg,#38ADF0_90deg,#63C2F5_180deg,#0E82C6_270deg,#129AE8_360deg)] animate-border-clockwise opacity-90 group-hover:opacity-100 pointer-events-none" />

            <div
              onClick={onOpenWeeklyModelTest}
              className="relative w-full h-full bg-white rounded-[3px] px-2 py-2 sm:px-3.5 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-2 active:scale-[0.99] cursor-pointer text-center"
            >
              {/* Center Content: Title */}
              <div className="flex-1 min-w-0 flex flex-col items-center justify-center h-full">
                <div className="min-w-0 w-full flex flex-col items-center">
                  <div className="flex items-center justify-center gap-1 min-w-0 max-w-full">
                    <h4 className="font-black text-[15px] min-[360px]:text-[16px] sm:text-[19px] text-slate-900 group-hover:text-[#129AE8] transition-colors leading-tight text-center">
                      সাপ্তাহিক মডেল টেস্ট
                    </h4>
                    {weeklyLiveCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" title="Live Now" />
                    )}
                  </div>
                </div>
              </div>

              {/* Right Share Button (Vertically Centered) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onShareLink({
                    view: "weekly-model-test",
                    title: "JobMaster সাপ্তাহিক মডেল টেস্ট",
                    text: "JobMaster সাপ্তাহিক মডেল টেস্ট এ অংশগ্রহণ করে আপনার প্রস্তুতি যাচাই করুন! এখনই যুক্ত হোন।",
                  });
                }}
                title="সাপ্তাহিক মডেল টেস্ট লিংক কপি / শেয়ার করুন"
                className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-900 border border-amber-200/80 rounded-xl transition-all cursor-pointer active:scale-90 flex items-center justify-center shrink-0 self-center shadow-2xs"
              >
                <Share2 className="w-3.5 h-3.5 stroke-[2.2px]" />
              </button>
            </div>
          </div>
        </div>

        {/* Lecture Note Cover Shelf Section (লেকচার নোট) */}
        <HomeLectureNoteSection
          isLocked={!(isLoggedIn && isSubscriptionActive(activeSubscription))}
          onClickSound={() => {
            if (soundEnabled) quizAudio.playClick();
          }}
          onRequirePackage={onRequireLecturePackage}
          onOpenAll={onOpenAllLectureSheets}
          onOpenSheet={onOpenLectureSheet}
        />

        {/* Running Courses Section ("চলমান কোর্স সমূহ") */}
        {runningSubCourses.length > 0 && (
          <div className="space-y-2 pt-2 sm:pt-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-[15px] sm:text-lg text-[#129AE8] tracking-tight flex items-center gap-2">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#129AE8] stroke-[2.3] shrink-0" />
                <span>চলমান কোর্স সমূহ</span>
              </h3>
            </div>

            <div
              ref={runningCoursesStripRef}
              onMouseDown={(e) => {
                const scroller = runningCoursesStripRef.current;
                if (!scroller) return;
                runningCoursesIsDraggingRef.current = true;
                runningCoursesHasDraggedRef.current = false;
                runningCoursesDragStartXRef.current = e.clientX;
                runningCoursesDragStartScrollRef.current = scroller.scrollLeft;
              }}
              onMouseMove={(e) => {
                if (!runningCoursesIsDraggingRef.current) return;
                const scroller = runningCoursesStripRef.current;
                if (!scroller) return;
                const dx = e.clientX - runningCoursesDragStartXRef.current;
                if (Math.abs(dx) > 5) {
                  runningCoursesHasDraggedRef.current = true;
                  scroller.scrollLeft = runningCoursesDragStartScrollRef.current - dx;
                }
              }}
              onMouseUp={() => {
                runningCoursesIsDraggingRef.current = false;
              }}
              onMouseLeave={() => {
                runningCoursesIsDraggingRef.current = false;
              }}
              className="flex items-stretch gap-2.5 sm:gap-3 overflow-x-auto pb-1.5 pt-0.5 snap-x snap-proximity cursor-grab active:cursor-grabbing [touch-action:pan-x_pan-y] [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {runningSubCourses.map(({ course, subItem }, idx) => (
                <div
                  key={`${course.id}-${subItem.id || idx}`}
                  className="w-[168px] min-[360px]:w-[178px] sm:w-[210px] shrink-0 snap-start flex select-none"
                >
                  <CourseSubSubjectCard
                    subItem={subItem}
                    index={idx}
                    className="h-full"
                    onClick={() => {
                      if (runningCoursesHasDraggedRef.current) {
                        runningCoursesHasDraggedRef.current = false;
                        return;
                      }
                      onSelectRunningSubCourse(course, subItem);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Other Features Section (অন্যান্য ফিচার) */}
        <div className="space-y-2 pt-2 sm:pt-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[15px] sm:text-lg text-[#129AE8] tracking-tight flex items-center gap-2">
              <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 text-[#129AE8] stroke-[2.3] shrink-0" />
              <span>অন্যান্য ফিচার</span>
            </h3>
            <button
              onClick={onOpenAllFeatures}
              className="text-xs font-extrabold text-[#129AE8] bg-blue-100/90 border border-blue-200/60 px-3 py-1 rounded-full hover:bg-blue-200/80 active:scale-95 transition-all cursor-pointer"
            >
              সকল ফিচার দেখুন
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 items-stretch">
            {allProSectionData.map((subject, idx) => {
              const SubIcon = subject.icon || Briefcase;
              return (
                <div
                  key={subject.id || idx}
                  onClick={() => onOpenFeature(subject)}
                  className="bg-white border border-purple-100/80 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-2 sm:gap-2.5 shadow-xs hover:shadow-md hover:border-purple-300 transition-all cursor-pointer active:scale-95 min-w-0 h-full"
                >
                  <div
                    className={`w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 ${
                      subject.bg || "bg-purple-50"
                    } rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${
                      subject.text || "text-purple-600"
                    } shrink-0 shadow-2xs self-center`}
                  >
                    <SubIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                  </div>
                  <div className="flex flex-col min-w-0 text-left flex-1 justify-center">
                    <span className="text-[12.5px] min-[360px]:text-[13px] min-[380px]:text-[13.5px] sm:text-base font-semibold text-slate-800 tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0">
                      {subject.name}
                    </span>
                    {subject.sub && (
                      <span className="text-[10px] min-[360px]:text-[10.5px] sm:text-xs font-medium text-slate-400 line-clamp-1 break-words mt-0.5 tracking-[0.01em]">
                        {subject.sub}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* চাকরির বিজ্ঞপ্তি (Job Circulars Horizontal Scroll Section) */}
        {activeCircularCats.length > 0 && (
          <div className="space-y-1.5 pt-2 sm:pt-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-[15px] sm:text-lg text-[#129AE8] tracking-tight flex items-center gap-2">
                <Briefcase className="w-5 h-5 sm:w-6 sm:h-6 text-[#129AE8] stroke-[2.3] shrink-0" />
                <span>চাকরির বিজ্ঞপ্তি</span>
              </h3>
            </div>

            <div
              ref={circularStripRef}
              onScroll={handleCircularInfiniteScroll}
              onMouseDown={(e) => {
                const scroller = circularStripRef.current;
                if (!scroller) return;
                circularIsDraggingRef.current = true;
                circularHasDraggedRef.current = false;
                circularDragStartXRef.current = e.clientX;
                circularDragStartScrollRef.current = scroller.scrollLeft;
              }}
              onMouseMove={(e) => {
                if (!circularIsDraggingRef.current) return;
                const scroller = circularStripRef.current;
                if (!scroller) return;
                const dx = e.clientX - circularDragStartXRef.current;
                if (Math.abs(dx) > 5) {
                  circularHasDraggedRef.current = true;
                  scroller.scrollLeft = circularDragStartScrollRef.current - dx;
                  handleCircularInfiniteScroll();
                }
              }}
              onMouseUp={() => {
                circularIsDraggingRef.current = false;
              }}
              onMouseLeave={() => {
                circularIsDraggingRef.current = false;
              }}
              className="flex items-stretch overflow-x-auto pb-1.5 pt-0.5 cursor-grab active:cursor-grabbing [touch-action:pan-x_pan-y] [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {renderCircularCardsBlock(0, true)}
              {renderCircularCardsBlock(1, false)}
              {renderCircularCardsBlock(2, false)}
            </div>
          </div>
        )}

        {/* Preparation Hub Section */}
        <div className="space-y-2 pt-2 sm:pt-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[15px] sm:text-lg text-[#129AE8] tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-[#129AE8] stroke-[2.3] shrink-0" />
              <span>প্রিপারেশন হাব</span>
            </h3>
            <button
              onClick={onOpenAllPrepSubjects}
              className="text-xs font-extrabold text-[#129AE8] bg-blue-100/90 border border-blue-200/60 px-3 py-1 rounded-full hover:bg-blue-200/80 active:scale-95 transition-all cursor-pointer"
            >
              সকল বিষয় দেখুন
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 items-stretch">
            {allPrepSubjectsData.slice(0, appSettings.prepHubHomeLimit || 4).map((subject, idx) => {
              const SubIcon = subject.icon || BookOpen;
              return (
                <div
                  key={subject.id || idx}
                  onClick={() => {
                    if (soundEnabled) quizAudio.playClick();
                    onShowToast(`${subject.name} — শীঘ্রই আসিতেছে!`, "info");
                  }}
                  className="bg-white border border-slate-100 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-2 sm:gap-2.5 shadow-xs hover:shadow-md hover:border-slate-200 transition-all cursor-pointer active:scale-95 min-w-0 h-full"
                >
                  <div
                    className={`w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 ${
                      subject.bg || "bg-blue-50"
                    } rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${
                      subject.text || "text-blue-700"
                    } shrink-0 self-center`}
                  >
                    <SubIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                  </div>
                  <span className="text-[12.5px] min-[360px]:text-[13px] min-[380px]:text-[13.5px] sm:text-base font-semibold text-[#334155] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0 flex-1 text-left">
                    {subject.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Community Section (কমিউনিটি) */}
        <div className="space-y-2 pt-2 sm:pt-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[15px] sm:text-lg text-[#129AE8] tracking-tight flex items-center gap-2">
              <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-[#129AE8] stroke-[2.3] shrink-0" />
              <span>কমিউনিটি</span>
            </h3>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl px-1.5 py-3 sm:px-4 sm:py-4 shadow-2xs">
            <div className="grid grid-cols-5 gap-1 sm:gap-2 items-start">
              {/* 1. অ্যাপ রিভিউ (Google Play Store) */}
              <a
                href="https://play.google.com/store/apps/details?id=com.bd.jobmaster.app"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                    <path d="M24 6l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6L24 6z" fill="#F59E0B" />
                    <path d="M13 11l1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4L13 11z" fill="#FBBF24" />
                    <path d="M35 11l1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4L35 11z" fill="#FBBF24" />
                    <path d="M14 27h5v14h-5a2 2 0 01-2-2V29a2 2 0 012-2z" fill="#63C2F5" />
                    <path
                      d="M19 28l5.3-7.6a2.3 2.3 0 014.1 1.4V27h5.2a3.4 3.4 0 013.3 4.2l-1.9 7.8a3.2 3.2 0 01-3.1 2.5H19V28z"
                      fill="#FDE68A"
                      stroke="#F59E0B"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#129AE8] leading-tight text-center">
                  অ্যাপ রিভিউ
                </span>
              </a>

              {/* 2. ফেসবুক পেজ */}
              <a
                href="https://www.facebook.com/jobmasterApp/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" fill="#1877F2" />
                    <path
                      d="M27.3 43.7V27.6h5.4l.8-6.3h-6.2v-4c0-1.8.5-3.1 3.1-3.1h3.3V8.6c-.6-.1-2.5-.2-4.8-.2-4.8 0-8 2.9-8 8.3v4.6h-5.4v6.3h5.4v16.1a20.1 20.1 0 006.4 0z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>
                <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#129AE8] leading-tight text-center">
                  ফেসবুক পেজ
                </span>
              </a>

              {/* 3. মেসেঞ্জার */}
              <a
                href="https://m.me/jobmasterApp"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                    <defs>
                      <linearGradient id="jmMessengerGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#0099FF" />
                        <stop offset="55%" stopColor="#A033FF" />
                        <stop offset="100%" stopColor="#FF5280" />
                      </linearGradient>
                    </defs>
                    <circle cx="24" cy="24" r="20" fill="url(#jmMessengerGrad)" />
                    <path
                      d="M24 12.5c-6.8 0-12 4.9-12 11.4 0 3.4 1.4 6.4 3.8 8.5.2.2.3.4.3.7l.1 2.2c0 .7.7 1.1 1.3.9l2.4-1.1c.2-.1.4-.1.6-.1 1.1.3 2.3.5 3.5.5 6.8 0 12-4.9 12-11.6S30.8 12.5 24 12.5zm7.2 8.7l-3.5 5.6c-.6.9-1.8 1.1-2.6.5l-2.8-2.1c-.3-.2-.6-.2-.9 0l-3.8 2.9c-.5.4-1.2-.2-.8-.8l3.5-5.6c.6-.9 1.8-1.1 2.6-.5l2.8 2.1c.3.2.6.2.9 0l3.8-2.9c.5-.4 1.2.2.8.8z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>
                <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#129AE8] leading-tight text-center">
                  মেসেঞ্জার
                </span>
              </a>

              {/* 4. হোয়াটসঅ্যাপ */}
              <a
                href="https://wa.me/8801830235681"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
                aria-label="WhatsApp 01830235681"
                className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 48 48" className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" fill="#25D366" />
                    <path
                      d="M24 12.2c-6.4 0-11.6 5.2-11.6 11.6 0 2 .5 4 1.5 5.8L12.3 35.7l6.3-1.6c1.7.9 3.5 1.4 5.4 1.4 6.4 0 11.6-5.2 11.6-11.6S30.4 12.2 24 12.2zm0 21.3c-1.7 0-3.4-.5-4.9-1.3l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.5-1.5-3.3-1.5-5.1 0-5.3 4.3-9.6 9.6-9.6s9.6 4.3 9.6 9.6-4.2 9.6-9.5 9.6zm5.3-7.2c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.6.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.4.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.6-1.6-.9-2.1-.2-.6-.5-.5-.6-.5h-.5c-.2 0-.5.1-.7.3-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3z"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>
                <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#25D366] leading-tight text-center">
                  হোয়াটসঅ্যাপ
                </span>
              </a>

              {/* 5. ফেসবুক গ্রুপ (Coming Soon) */}
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  onShowToast("ফেসবুক গ্রুপ — Coming Soon!", "info");
                }}
                className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" fill="#0EA5E9" />
                    <circle cx="24" cy="18.5" r="4.2" fill="#FFFFFF" />
                    <path d="M16.2 31.5c0-3.8 3.5-6.6 7.8-6.6s7.8 2.8 7.8 6.6v1.2H16.2v-1.2z" fill="#FFFFFF" />
                    <circle cx="14.2" cy="21" r="2.9" fill="#E0F2FE" />
                    <path d="M9.8 31.5c0-2.6 2-4.6 4.7-4.8-.4 1-.6 2.1-.6 3.3v1.5H9.8z" fill="#E0F2FE" />
                    <circle cx="33.8" cy="21" r="2.9" fill="#E0F2FE" />
                    <path d="M38.2 31.5h-4.1V30c0-1.2-.2-2.3-.6-3.3 2.7.2 4.7 2.2 4.7 4.8z" fill="#E0F2FE" />
                  </svg>
                </div>
                <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#129AE8] leading-tight text-center">
                  ফেসবুক গ্রুপ
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
