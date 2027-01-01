"use client";

import React from "react";
import { useHomeContext } from "./HomeContext";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import { isQuestionBankPaper } from "@/src/lib/exams";
import { quizAudio } from "@/src/lib/audio";
import CourseSubSubjectCard from "@/src/components/CourseSubSubjectCard";
import CourseLectureSheetCard from "@/src/components/CourseLectureSheetCard";

const CourseExamRoutineView = dynamic(() => import("@/src/components/CourseExamRoutineView"), {
  loading: () => (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 shadow-2xs">
      <Loader2 className="w-7 h-7 animate-spin text-[#129AE8]" />
      <p className="text-xs font-black text-slate-500">কোর্স ও রুটিন লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});

export default function HomeCourseDetailScreen() {
  const {
    examPapers,
    formatBengaliExamDate,
    handleShareLink,
    selectedCourseDetail,
    setCurrentScreen,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setLectureSheetHeaderTitle,
    setPreviousScreen,
    setSelectedLevel3Topic,
    setSelectedLiveExamModal,
    setSelectedPrepSubSubject,
    setSelectedPrepSubject,
    soundEnabled,
  } = useHomeContext();

            const cId = (selectedCourseDetail.id || "").trim().toLowerCase();
            const cName = (selectedCourseDetail.name || "").trim().toLowerCase();
            const cTitle = (selectedCourseDetail.title || "").trim().toLowerCase();
            const cCat = (selectedCourseDetail.category || "").trim().toLowerCase();
            const isBcsCourse =
              cId === "bcs" ||
              cCat === "bcs" ||
              cName.includes("bcs") ||
              cName.includes("বিসিএস") ||
              cTitle.includes("bcs") ||
              cTitle.includes("বিসিএস");
            const isNtrcaCourse =
              cId === "ntrca_exam" ||
              cId === "ntrca" ||
              cName.includes("ntrca") ||
              cName.includes("শিক্ষক নিবন্ধন") ||
              cTitle.includes("ntrca") ||
              cTitle.includes("শিক্ষক নিবন্ধন");
            const isPrimaryCourse =
              cId === "hade_master" ||
              cId === "primary" ||
              cName.includes("প্রাইমারি") ||
              cName.includes("primary") ||
              cTitle.includes("প্রাইমারি") ||
              cTitle.includes("প্রধান শিক্ষক");
            const isOfficeAssistantCourse =
              cId === "office_assistant" ||
              cName.includes("অফিস সহায়ক") ||
              cName.includes("office assistant") ||
              cTitle.includes("অফিস সহায়ক");
            const isGrade11To20Course =
              cId === "___" ||
              cName.includes("১১-২০") ||
              cTitle.includes("১৩তম - ২০তম") ||
              cTitle.includes("১১-২০");
            const showWeeklyModelTestCard =
              isBcsCourse ||
              isNtrcaCourse ||
              isPrimaryCourse ||
              isOfficeAssistantCourse ||
              isGrade11To20Course;
            const courseSectionHeading = isBcsCourse
              ? "বিসিএস এর কোর্স সমূহ"
              : isOfficeAssistantCourse
              ? "অফিস সহায়ক এর কোর্স সমূহ"
              : isPrimaryCourse
              ? "প্রাইমারী এর কোর্স সমূহ"
              : isNtrcaCourse
              ? "শিক্ষক নিবন্ধন (NTRCA) এর কোর্স সমূহ"
              : isGrade11To20Course
              ? "১১-২০ তম গ্রেডের কোর্স সমূহ"
              : `${selectedCourseDetail.name || selectedCourseDetail.title || "কোর্স"} এর কোর্স সমূহ`;
            const subSubjectsList = Array.isArray(selectedCourseDetail.subSubjects)
              ? selectedCourseDetail.subSubjects
              : [];
            const totalCardCount = subSubjectsList.length + (showWeeklyModelTestCard ? 1 : 0) + 1;
            const directCoursePapers = examPapers.filter(p => {
              const pCat = (p.categoryType || "").trim().toLowerCase();
              if (isQuestionBankPaper(p) || pCat === "prep_hub" || pCat === "pro_feature" || pCat === "weekly_model_test") return false;

              const pCourse = (p.course || "").trim().toLowerCase();
              if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;

              const isCourseMatch =
                (cId && pCourse === cId) ||
                (cTitle && pCourse === cTitle) ||
                (cName && pCourse === cName);
              if (!isCourseMatch) return false;

              const rawSub = (p.subSubject || "").trim().toLowerCase();
              const hasSpecificSubSubject =
                rawSub !== "" &&
                rawSub !== "none" &&
                rawSub !== "all" &&
                rawSub !== "all subjects" &&
                rawSub !== cId &&
                rawSub !== cName &&
                rawSub !== cTitle;
              if (hasSpecificSubSubject) return false;

              return true;
            });

            return (
            <div className="px-4 sm:px-6 pt-3.5 sm:pt-5 pb-12 animate-fade-in text-left space-y-3.5 sm:space-y-4">
              {/* Section Heading Directly Below App Bar */}
              <div className="text-center pt-0.5 pb-1">
                <h3 className="font-extrabold text-[15px] sm:text-lg text-[#129AE8] tracking-tight">
                  {courseSectionHeading}
                </h3>
              </div>

              {/* Other Courses & Sub-Subjects Section (Two-Part Banner Cards) */}
              {totalCardCount > 0 && (
                <div
                  className={`grid gap-3 sm:gap-4 ${
                    totalCardCount === 1
                      ? "grid-cols-1 max-w-sm mx-auto"
                      : totalCardCount === 2
                      ? "grid-cols-2 max-w-2xl mx-auto"
                      : "grid-cols-2 md:grid-cols-3"
                  }`}
                >
                  {subSubjectsList.map((subItem: any, sIdx: number) => (
                    <CourseSubSubjectCard
                      key={subItem.id || sIdx}
                      subItem={subItem}
                      index={sIdx}
                      onClick={() => {
                        setIsQuestionBankActive(false);
                        setIsProSectionActive(false);
                        setSelectedPrepSubject(selectedCourseDetail.title || selectedCourseDetail.name || "Course");
                        setSelectedPrepSubSubject(subItem);
                        setSelectedLevel3Topic(null);
                        setPreviousScreen("course-detail");
                        setCurrentScreen("prep-sub-detail");
                        if (soundEnabled) quizAudio.playClick();
                      }}
                    />
                  ))}

                  {showWeeklyModelTestCard && (
                    <CourseSubSubjectCard
                      subItem={{
                        id: `${cId || "course"}-weekly-model-test`,
                        name: "সাপ্তাহিক মডেল টেস্ট",
                        sub: "সকল পরীক্ষার্থীর জন্য উন্মুক্ত",
                        bannerTitle: "সাপ্তাহিক",
                        bannerSubtitle: "মডেল টেস্ট",
                        icon: "Calendar",
                        badgeText: "Free",
                        badgeColor: "green",
                        bgColor: "orange",
                      }}
                      index={subSubjectsList.length}
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                        setPreviousScreen("course-detail");
                        setCurrentScreen("daily-quick-test");
                      }}
                    />
                  )}

                  <CourseLectureSheetCard
                    onClick={() => {
                      if (soundEnabled) quizAudio.playClick();
                      setLectureSheetHeaderTitle(null);
                      setPreviousScreen("course-detail");
                      setCurrentScreen("lecture-sheets");
                    }}
                  />
                </div>
              )}

              {/* Direct Course Exam Papers (shown when course has no sub-subjects OR has unassigned papers directly under the course) */}
              {(subSubjectsList.length === 0 || directCoursePapers.length > 0) && (
                <div className={totalCardCount > 0 ? "pt-2" : ""}>
                  <CourseExamRoutineView
                    key={`course-${selectedCourseDetail.id}`}
                    courseName={selectedCourseDetail.name}
                    courseTitle={selectedCourseDetail.title}
                    papers={directCoursePapers}
                    onStartExam={(paper) => {
                      setSelectedLiveExamModal(paper);
                    }}
                    onSharePaper={(paper) => {
                      handleShareLink({
                        view: "live-exam",
                        id: paper.id,
                        title: paper.title,
                        text: `${paper.title} - JobMaster পরীক্ষা`
                      });
                    }}
                    onViewLeaderboard={() => {
                      setCurrentScreen("rankings");
                    }}
                    soundEnabled={soundEnabled}
                    quizAudio={quizAudio}
                    formatBengaliExamDate={formatBengaliExamDate}
                    showRecentArchiveOnEmpty={subSubjectsList.length === 0}
                  />
                </div>
              )}

            </div>
            );
}
