"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import CourseSubSubjectCard from "@/src/components/CourseSubSubjectCard";
import CourseLectureSheetCard from "@/src/components/CourseLectureSheetCard";
import { quizAudio } from "@/src/lib/audio";
import { triggerAndroidInterstitialAd, triggerAndroidRewardedAd } from "@/src/lib/android_bridge";
import { isSubscriptionActive, type UserSubscription } from "@/src/lib/subscriptions";

interface HomeCoursesScreenProps {
  coursesViewMode: "all" | "subjects" | "sub-courses";
  filteredCoursesList: any[];
  soundEnabled: boolean;
  setIsQuestionBankActive: (active: boolean) => void;
  setIsProSectionActive: (active: boolean) => void;
  setSelectedCourseDetail: (course: any) => void;
  setActiveExamSection: (section: any) => void;
  setCourseOriginScreen: (screen: any) => void;
  setPreviousScreen: (screen: any) => void;
  setCurrentScreen: (screen: any) => void;
  setLectureSheetHeaderTitle: (title: string | null) => void;
  setSelectedPrepSubject: (subject: string | null) => void;
  setSelectedPrepSubSubject: (sub: any) => void;
  setSelectedLevel3Topic: (topic: any) => void;
}

export function HomeCoursesScreen({
  coursesViewMode,
  filteredCoursesList,
  soundEnabled,
  setIsQuestionBankActive,
  setIsProSectionActive,
  setSelectedCourseDetail,
  setActiveExamSection,
  setCourseOriginScreen,
  setPreviousScreen,
  setCurrentScreen,
  setLectureSheetHeaderTitle,
  setSelectedPrepSubject,
  setSelectedPrepSubSubject,
  setSelectedLevel3Topic,
}: HomeCoursesScreenProps) {
  if (coursesViewMode === "subjects") {
    return (
      <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12">
        <div className="pt-1 pb-1 text-center">
          <h3 className="font-extrabold text-base sm:text-lg text-[#129AE8] tracking-tight">
            আমাদের কোর্স সমূহ
          </h3>
        </div>

        {/* Original Parent Course Subjects Grid */}
        {filteredCoursesList.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center text-slate-400 text-xs">
            কোনো কোর্স পাওয়া যায়নি।
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1 items-stretch">
            {filteredCoursesList.map((course: any) => {
              const CourseIcon = course.icon || BookOpen;
              return (
                <div
                  key={course.id}
                  onClick={() => {
                    setIsQuestionBankActive(false);
                    setIsProSectionActive(false);
                    setSelectedCourseDetail(course);
                    setActiveExamSection(null);
                    setCourseOriginScreen("courses");
                    setPreviousScreen("courses");
                    setCurrentScreen("course-detail");
                    if (soundEnabled) quizAudio.playClick();
                  }}
                  className="h-full bg-white border border-slate-100 rounded-2xl pl-1.5 pr-2 min-[360px]:pl-2 min-[360px]:pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-1.5 min-[360px]:gap-1.5 sm:gap-2 shadow-xs hover:shadow-md hover:border-blue-200 transition-all cursor-pointer active:scale-95 min-w-0"
                >
                  <div
                    className={`w-7 h-7 min-[360px]:w-7.5 min-[360px]:h-7.5 sm:w-8.5 sm:h-8.5 ${course.bg} rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${course.iconColor} shrink-0 self-center`}
                  >
                    <CourseIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                  </div>
                  <span className="text-[12px] min-[360px]:text-[12.5px] min-[480px]:text-[13px] sm:text-[13.5px] lg:text-[14px] font-semibold text-[#334155] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0 flex-1">
                    {course.name || course.title}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  const allSubCourses = filteredCoursesList.flatMap((course: any) =>
    (Array.isArray(course.subSubjects) ? course.subSubjects : []).map((subItem: any) => ({
      course,
      subItem,
    }))
  );

  return (
    <div className="px-4 sm:px-6 pt-3.5 sm:pt-5 pb-12 space-y-3.5 sm:space-y-4 animate-fade-in">
      <div className="pt-0.5 pb-1 text-center">
        <h3 className="font-extrabold text-[15px] sm:text-lg text-[#129AE8] tracking-tight">
          আমাদের কোর্স সমূহ
        </h3>
      </div>

      {/* All Sub-Subject Course Cards + 1 Weekly Model Test Card */}
      {allSubCourses.length === 0 ? (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 max-w-2xl mx-auto gap-3">
            <CourseSubSubjectCard
              subItem={{
                id: "all-courses-weekly-model-test",
                name: "সাপ্তাহিক মডেল টেস্ট",
                sub: "সকল পরীক্ষার্থীর জন্য উন্মুক্ত",
                bannerTitle: "সাপ্তাহিক",
                bannerSubtitle: "মডেল টেস্ট",
                icon: "Calendar",
                badgeText: "Free",
                badgeColor: "green",
                bgColor: "orange",
              }}
              index={0}
              onClick={() => {
                if (soundEnabled) quizAudio.playClick();
                setPreviousScreen("courses");
                setCurrentScreen("daily-quick-test");
              }}
            />
            <CourseLectureSheetCard
              onClick={() => {
                if (soundEnabled) quizAudio.playClick();
                setLectureSheetHeaderTitle(null);
                setPreviousScreen("courses");
                setCurrentScreen("lecture-sheets");
              }}
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 items-stretch">
          {allSubCourses.map(({ course, subItem }, idx) => (
            <CourseSubSubjectCard
              key={`${course.id}-${subItem.id || idx}`}
              subItem={subItem}
              index={idx}
              onClick={() => {
                setIsQuestionBankActive(false);
                setIsProSectionActive(false);
                setSelectedCourseDetail(course);
                setSelectedPrepSubject(course.title || course.name || "Course");
                setSelectedPrepSubSubject(subItem);
                setSelectedLevel3Topic(null);
                setPreviousScreen("courses");
                setCurrentScreen("prep-sub-detail");
                if (soundEnabled) quizAudio.playClick();
              }}
            />
          ))}

          <CourseSubSubjectCard
            subItem={{
              id: "all-courses-weekly-model-test",
              name: "সাপ্তাহিক মডেল টেস্ট",
              sub: "সকল পরীক্ষার্থীর জন্য উন্মুক্ত",
              bannerTitle: "সাপ্তাহিক",
              bannerSubtitle: "মডেল টেস্ট",
              icon: "Calendar",
              badgeText: "Free",
              badgeColor: "green",
              bgColor: "orange",
            }}
            index={allSubCourses.length}
            onClick={() => {
              if (soundEnabled) quizAudio.playClick();
              setPreviousScreen("courses");
              setCurrentScreen("daily-quick-test");
            }}
          />

          <CourseLectureSheetCard
            onClick={() => {
              if (soundEnabled) quizAudio.playClick();
              setLectureSheetHeaderTitle(null);
              setPreviousScreen("courses");
              setCurrentScreen("lecture-sheets");
            }}
          />
        </div>
      )}
    </div>
  );
}

interface HomePrepAllSubjectsScreenProps {
  isProSectionActive: boolean;
  allProSectionData: any[];
  allPrepSubjectsData: any[];
  prepSubjectSearchQuery: string;
  soundEnabled: boolean;
  isLoggedIn: boolean;
  activeSubscription: UserSubscription | null;
  requireWelcomeLogin: () => boolean;
  setLectureSheetHeaderTitle: (title: string | null) => void;
  setPreviousScreen: (screen: any) => void;
  setCurrentScreen: (screen: any) => void;
  setSelectedCourseDetail: (course: any) => void;
  setIsProSectionActive: (active: boolean) => void;
  setIsQuestionBankActive: (active: boolean) => void;
  setSelectedPrepSubject: (subject: string | null) => void;
  setPrepSubjectOrigin: (origin: any) => void;
  handleOpenSmartCustomExam: (origin?: any) => void;
  setShowLectureSheetProModal: (show: boolean) => void;
  showShareToast: (msg: string, type?: "success" | "error" | "offline" | "info") => void;
}

export function HomePrepAllSubjectsScreen({
  isProSectionActive,
  allProSectionData,
  allPrepSubjectsData,
  prepSubjectSearchQuery,
  soundEnabled,
  isLoggedIn,
  activeSubscription,
  requireWelcomeLogin,
  setLectureSheetHeaderTitle,
  setPreviousScreen,
  setCurrentScreen,
  setSelectedCourseDetail,
  setIsProSectionActive,
  setIsQuestionBankActive,
  setSelectedPrepSubject,
  setPrepSubjectOrigin,
  handleOpenSmartCustomExam,
  setShowLectureSheetProModal,
  showShareToast,
}: HomePrepAllSubjectsScreenProps) {
  const router = useRouter();
  return (
    <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-10 text-left">
      <div className="pt-1 pb-1">
        <h3 className="font-black text-base sm:text-lg text-slate-900 tracking-tight">
          {isProSectionActive ? "অন্যান্য ফিচার" : "বিষয়সমূহ সিলেক্ট করুন (Select Subject)"}
        </h3>
        <p className="text-xs font-extrabold text-slate-400">
          {isProSectionActive
            ? "আপনার প্রস্তুতির সহায়ক ফিচারসমূহ"
            : "নিচের যেকোনো বিষয় সিলেক্ট করে কুইজ ও প্রশ্নপত্র প্র্যাকটিস করুন"}
        </p>
      </div>

      {/* Subjects / Pro Features Grid - Apple UI Cards */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3 items-stretch">
        {(isProSectionActive ? allProSectionData : allPrepSubjectsData)
          .filter(
            (s: any) =>
              s.name.toLowerCase().includes(prepSubjectSearchQuery.toLowerCase()) ||
              (s.bnName && s.bnName.includes(prepSubjectSearchQuery))
          )
          .map((subject, idx) => {
            const SubIcon = subject.icon || BookOpen;
            return (
              <div
                key={idx}
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  if (isProSectionActive) {
                    if (subject.id === "feature-lecture-sheet") {
                      setLectureSheetHeaderTitle(null);
                      setPreviousScreen("prep-all-subjects");
                      setCurrentScreen("lecture-sheets");
                      return;
                    }
                    if (subject.id === "feature-question-bank") {
                      if (!requireWelcomeLogin()) return;
                      setSelectedCourseDetail(null);
                      setIsProSectionActive(false);
                      setIsQuestionBankActive(true);
                      setSelectedPrepSubject("প্রশ্ন ব্যাংক");
                      setPrepSubjectOrigin("prep-all-subjects");
                      setPreviousScreen("prep-all-subjects");
                      setCurrentScreen("prep-sub");
                      return;
                    }
                    if (subject.id === "feature-cv-maker") {
                      triggerAndroidRewardedAd("open_cv_maker_reward");
                      router.push("/cvmaker");
                      return;
                    }
                    if (subject.id === "feature-age-checker") {
                      triggerAndroidInterstitialAd("age_checker");
                      setPreviousScreen("prep-all-subjects");
                      setCurrentScreen("age-checker");
                      return;
                    }
                    if (subject.id === "feature-custom-exam") {
                      handleOpenSmartCustomExam("prep-all-subjects");
                      return;
                    }
                    if (subject.id === "feature-pdf-section") {
                      if (!(isLoggedIn && isSubscriptionActive(activeSubscription))) {
                        setShowLectureSheetProModal(true);
                        return;
                      }
                      setLectureSheetHeaderTitle(null);
                      setPreviousScreen("prep-all-subjects");
                      setCurrentScreen("pdf-section");
                      return;
                    }
                    showShareToast(`${subject.name} — Coming Soon!`, "info");
                    return;
                  }
                  showShareToast(`${subject.name} — শীঘ্রই আসিতেছে!`, "info");
                }}
                className="h-full bg-white border border-slate-100 hover:border-[#129AE8]/40 rounded-2xl pl-1.5 pr-2 min-[360px]:pl-2 min-[360px]:pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-1.5 min-[360px]:gap-1.5 sm:gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95 group text-left min-w-0"
              >
                <div
                  className={`w-7 h-7 min-[360px]:w-7.5 min-[360px]:h-7.5 sm:w-8.5 sm:h-8.5 ${subject.bg} ${subject.text} rounded-lg min-[360px]:rounded-xl flex items-center justify-center shrink-0 self-center`}
                >
                  <SubIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[13px] min-[360px]:text-[13.5px] min-[380px]:text-sm sm:text-base font-semibold text-[#334155] tracking-[0.01em] block line-clamp-2 break-words leading-tight sm:leading-snug group-hover:text-[#129AE8] transition-colors min-w-0">
                    {subject.name}
                  </span>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
