"use client";

import HomeMainScreen from "@/src/components/home/HomeMainScreen";
import { quizAudio } from "@/src/lib/audio";
import { DEFAULT_EXAM_PAPERS, fetchExamPapersFromDb, isExamPapersLoadedFromServer } from "@/src/lib/exams";
import { triggerAndroidInterstitialAd, triggerAndroidRewardedAd } from "@/src/lib/android_bridge";
import { isSubscriptionActive } from "@/src/lib/subscriptions";
import { useHomeContext } from "./HomeContext";

export default function HomeDashboardAdapter() {
  const {
    activeLiveExamIndex,
    activeSubscription,
    allCoursesData,
    allPrepSubjectsData,
    allProSectionData,
    appSettings,
    clearLiveResumeTimer,
    currentScreen,
    didLiveSwipeRef,
    examPapers,
    examParticipantCounts,
    filteredCoursesList,
    handleLiveMouseDown,
    handleLiveMouseMove,
    handleLiveMouseUp,
    handleLiveTouchCancel,
    handleLiveTouchEnd,
    handleLiveTouchMove,
    handleLiveTouchStart,
    handleOpenSmartCustomExam,
    handleShareLink,
    isExamsLoading,
    isLiveTransitioning,
    isLoggedIn,
    jobCircularCategories,
    liveDragOffsetPx,
    liveExamsList,
    mouseStartXRef,
    openAuthScreen,
    prefetchLiveQuizBatch,
    requireWelcomeLogin,
    router,
    scheduleLiveAutoResume,
    setActiveExamSection,
    setCircularSearchQuery,
    setCourseOriginScreen,
    setCoursesViewMode,
    setCurrentScreen,
    setExamPapers,
    setInitialLectureSheetId,
    setInitialLectureSubjectId,
    setIsExamsLoading,
    setIsLivePaused,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setLectureSheetHeaderTitle,
    setLiveDragOffsetPx,
    setPrepSubjectOrigin,
    setPreviousScreen,
    setSelectedCircularCategoryId,
    setSelectedCircularPost,
    setSelectedCourseDetail,
    setSelectedCourseId,
    setSelectedLevel3Topic,
    setSelectedLiveExamModal,
    setSelectedPrepExamTypeFilter,
    setSelectedPrepSubSubject,
    setSelectedPrepSubject,
    setShowLectureSheetProModal,
    showShareToast,
    soundEnabled,
    startQuizFlow,
  } = useHomeContext();

  return (
    <>
          {currentScreen === "home" && (
            <HomeMainScreen
              isExamsLoading={isExamsLoading}
              liveExamsList={liveExamsList}
              activeLiveExamIndex={activeLiveExamIndex}
              liveDragOffsetPx={liveDragOffsetPx}
              isLiveTransitioning={isLiveTransitioning}
              mouseStartXRef={mouseStartXRef}
              didLiveSwipeRef={didLiveSwipeRef}
              onLiveMouseDown={handleLiveMouseDown}
              onLiveMouseMove={handleLiveMouseMove}
              onLiveMouseUp={handleLiveMouseUp}
              onLiveTouchStart={handleLiveTouchStart}
              onLiveTouchMove={handleLiveTouchMove}
              onLiveTouchEnd={handleLiveTouchEnd}
              onLiveTouchCancel={handleLiveTouchCancel}
              onLiveCarouselMouseEnter={() => {
                clearLiveResumeTimer();
                setIsLivePaused(true);
              }}
              onLiveCarouselMouseLeave={() => {
                setLiveDragOffsetPx(0);
                scheduleLiveAutoResume();
              }}
              onSelectLiveExamModal={(paper) => setSelectedLiveExamModal(paper)}
              examParticipantCounts={examParticipantCounts}
              isLoggedIn={isLoggedIn}
              activeSubscription={activeSubscription}
              soundEnabled={soundEnabled}
              allCoursesData={allCoursesData}
              filteredCoursesList={filteredCoursesList}
              appSettings={appSettings}
              examPapers={examPapers}
              allProSectionData={allProSectionData}
              allPrepSubjectsData={allPrepSubjectsData}
              jobCircularCategories={jobCircularCategories}
              onOpenAllLiveExams={() => {
                setPreviousScreen("home");
                setCurrentScreen("all-live-exams");
                if (soundEnabled) quizAudio.playClick();
              }}
              onOpenAuthSignIn={() => openAuthScreen("signin")}
              onOpenAllCourses={(mode) => {
                setCoursesViewMode(mode);
                setPreviousScreen("home");
                setCurrentScreen("courses");
                if (soundEnabled) quizAudio.playClick();
              }}
              onSelectCourse={(course) => {
                setIsQuestionBankActive(false);
                setIsProSectionActive(false);
                setSelectedCourseDetail(course);
                setActiveExamSection(null);
                setCourseOriginScreen("home");
                setPreviousScreen("home");
                setCurrentScreen("course-detail");
                if (soundEnabled) quizAudio.playClick();
              }}
              onPrefetchLiveQuiz={() => prefetchLiveQuizBatch()}
              onStartLiveQuiz={() => startQuizFlow("Live Quiz Game", "লাইভ কুইজ")}
              onOpenWeeklyModelTest={() => {
                if (soundEnabled) quizAudio.playClick();
                setPreviousScreen("home");
                setCurrentScreen("daily-quick-test");
              }}
              onShareLink={(params) => handleShareLink(params)}
              onRequireLecturePackage={() => setShowLectureSheetProModal(true)}
              onOpenAllLectureSheets={() => {
                setInitialLectureSubjectId(null);
                setInitialLectureSheetId(null);
                setLectureSheetHeaderTitle(null);
                setPreviousScreen("home");
                setCurrentScreen("lecture-sheets");
              }}
              onOpenLectureSheet={(sheet) => {
                setInitialLectureSubjectId(sheet.subjectId);
                setInitialLectureSheetId(null);
                setLectureSheetHeaderTitle(null);
                setPreviousScreen("home");
                setCurrentScreen("lecture-sheets");
              }}
              onSelectRunningSubCourse={(course, subItem) => {
                setIsQuestionBankActive(false);
                setIsProSectionActive(false);
                setActiveExamSection(null);
                setSelectedPrepExamTypeFilter(null);
                setSelectedCourseId(course.id);
                setSelectedCourseDetail(course);
                setSelectedPrepSubject(course.title || course.name || "Course");
                setSelectedPrepSubSubject(subItem);
                setSelectedLevel3Topic(null);
                setPreviousScreen("home");
                setCurrentScreen("prep-sub-detail");
                if (!isExamPapersLoadedFromServer()) {
                  setIsExamsLoading(true);
                  fetchExamPapersFromDb(false)
                    .then((papers) => {
                      if (papers && papers.length > 0 && papers !== DEFAULT_EXAM_PAPERS) {
                        setExamPapers(papers);
                      }
                      setIsExamsLoading(false);
                    })
                    .catch(() => setIsExamsLoading(false));
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              onOpenAllFeatures={() => {
                setSelectedCourseDetail(null);
                setIsQuestionBankActive(false);
                setIsProSectionActive(true);
                setPreviousScreen("home");
                setCurrentScreen("prep-all-subjects");
                if (soundEnabled) quizAudio.playClick();
              }}
              onOpenFeature={(subject) => {
                if (soundEnabled) quizAudio.playClick();
                if (subject.id === "feature-lecture-sheet") {
                  setInitialLectureSubjectId(null);
                  setInitialLectureSheetId(null);
                  setLectureSheetHeaderTitle(null);
                  setPreviousScreen("home");
                  setCurrentScreen("lecture-sheets");
                  return;
                }
                if (subject.id === "feature-question-bank") {
                  if (!requireWelcomeLogin()) return;
                  setSelectedCourseDetail(null);
                  setIsProSectionActive(false);
                  setIsQuestionBankActive(true);
                  setSelectedPrepSubject("প্রশ্ন ব্যাংক");
                  setPrepSubjectOrigin("home");
                  setPreviousScreen("home");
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
                  setPreviousScreen("home");
                  setCurrentScreen("age-checker");
                  return;
                }
                if (subject.id === "feature-custom-exam") {
                  handleOpenSmartCustomExam("home");
                  return;
                }
                if (subject.id === "feature-pdf-section") {
                  if (!(isLoggedIn && isSubscriptionActive(activeSubscription))) {
                    setShowLectureSheetProModal(true);
                    return;
                  }
                  setLectureSheetHeaderTitle(null);
                  setPreviousScreen("home");
                  setCurrentScreen("pdf-section");
                  return;
                }
                showShareToast(`${subject.name} — Coming Soon!`, "info");
              }}
              onSelectCircularCategory={(categoryId) => {
                if (!requireWelcomeLogin()) return;
                setSelectedCircularCategoryId(categoryId);
                setSelectedCircularPost(null);
                setCircularSearchQuery("");
                setPreviousScreen("home");
                setCurrentScreen("job-circulars");
                if (soundEnabled) quizAudio.playClick();
              }}
              onOpenAllPrepSubjects={() => {
                setSelectedCourseDetail(null);
                setIsQuestionBankActive(false);
                setIsProSectionActive(false);
                setPreviousScreen("home");
                setCurrentScreen("prep-all-subjects");
                if (soundEnabled) quizAudio.playClick();
              }}
              onShowToast={(msg, type) => showShareToast(msg, type)}
            />
          )}
    </>
  );
}
