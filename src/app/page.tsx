"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Play,
  SkipForward,
  RotateCcw,
  Check,
  X,
  Timer,
  Award,
  Trophy,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  Loader2,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Menu,
  Search,
  Bell,
  BookOpen,
  Calculator,
  GraduationCap,
  FileText,
  Briefcase,
  Users,
  Home as HomeIcon,
  Calendar,
  ClipboardList,
  CircleUser,
  Trash2,
  ArrowLeft,
  Volume2,
  VolumeX,
  Clock,
  Sparkles,
  Settings,
  LogOut,
  LogIn,
  Package,
  Download,
  ShieldCheck,
  ExternalLink,
  Archive,
  Filter,
  Zap,
  Newspaper,
  User,
  Lock,
  Book,
  Database,
  WifiOff,
  Share2,
  Building2,
  Eye,
  Image as ImageIcon,
  Copy,
  Tag,
} from "lucide-react";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import { QuizGiftBanner, QuizGiftRulesModal } from "@/src/components/QuizGiftBanner";
import { QUIZ_QUESTIONS, type Question } from "../data";
import {
  fetchExamPapersFromDb,
  sortExamPapersForDisplay,
  DEFAULT_EXAM_PAPERS,
  isExamPapersLoadedFromServer,
  isQuestionBankPaper,
  sortQuestionBankPapers,
  formatQuestionBankDisplayDate,
  parseQuestionBankDateInfo,
  toBanglaDigits,
  incrementExamParticipantCount,
} from "../lib/exams";
import { DEFAULT_PRO_SECTION, collectSubSubjectMatchKeys } from "../lib/courses_and_subjects";
import {
  detectCircularFileType,
  getCircularPreviewUrl,
  getCircularDownloadUrl,
  incrementJobCircularViewCount,
  postMatchesCircularCategory,
  getCircularPostCategoryIds,
  getCircularDeadlineStatus,
  isCircularAutoExpired,
  getCircularPublicViewDisplay,
} from "../lib/job_circulars";
import { questionMatchesSearch } from "../lib/search_normalizer";
import { quizAudio } from "../lib/audio";
import { PwaProvider, BottomInstallBanner, InstallPwaPopup } from "../components/InstallPwaPopup";
import ProfileImage from "../components/ProfileImage";
import LeaderboardSkeleton from "../components/LeaderboardSkeleton";
import ProVerifiedBadge from "../components/ProVerifiedBadge";
import { triggerAndroidInterstitialAd, triggerAndroidRewardedAd } from "../lib/android_bridge";
import { isSubscriptionActive } from "../lib/subscriptions";
import CourseSubSubjectCard from "../components/CourseSubSubjectCard";
import CourseLectureSheetCard from "../components/CourseLectureSheetCard";
import HomeLectureNoteSection from "../components/HomeLectureNoteSection";
import HomeDesktopModals from "../components/home/HomeDesktopModals";
import HomeProfileScreen from "../components/home/HomeProfileScreen";
import HomePackagesScreen from "../components/home/HomePackagesScreen";
import HomeMainScreen from "../components/home/HomeMainScreen";
import HomeExamArenaModals from "../components/home/HomeExamArenaModals";
import HomeQuickToolAndQuitModals from "../components/home/HomeQuickToolAndQuitModals";
import HomeGlobalOverlays from "../components/home/HomeGlobalOverlays";
import HomeNoticeScreen from "../components/home/HomeNoticeScreen";
import HomeRoutineScreen from "../components/home/HomeRoutineScreen";
import {
  HomeCoursesScreen,
  HomePrepAllSubjectsScreen,
} from "../components/home/HomeCoursesAndSubjectsScreens";
import HomePurchaseModal from "../components/home/HomePurchaseModal";
import HomeAnswerSheetModal from "../components/home/HomeAnswerSheetModal";
import {
  formatLiveElapsed,
  getExamParticipantDisplay,
  BANGLA_QUESTIONS,
  ENGLISH_QUESTIONS,
  SCIENCE_QUESTIONS,
  MATH_QUESTIONS,
} from "@/src/lib/home_helpers";
import { useHomeController } from "@/src/hooks/home/useHomeController";

// Code-split heavy interactive modals & components via next/dynamic
const AgeCheckerView = dynamic(() => import("../components/AgeCheckerView"), { ssr: false });
const LeaderboardView = dynamic(() => import("@/src/components/LeaderboardView"), {
  loading: () => <LeaderboardSkeleton />,
  ssr: false,
});
const PrivacyPolicyView = dynamic(() => import("@/src/components/PrivacyPolicyView"), {
  ssr: false,
});
const ContactUsView = dynamic(() => import("@/src/components/ContactUsView"), {
  ssr: false,
});
const AuthView = dynamic(() => import("../components/AuthView"), { ssr: false });
const AuthModal = dynamic(() => import("../components/AuthModal"), { ssr: false });
const ExamStartModal = dynamic(() => import("../components/ExamStartModal"), { ssr: false });
const IntroOffer = dynamic(() => import("../components/intro-offer"), { ssr: false });
const PushPermissionModal = dynamic(() => import("../components/PushPermissionModal"), {
  ssr: false,
});
const LectureSheetsView = dynamic(() => import("../components/LectureSheetsView"), {
  loading: () => (
    <div className="px-4 py-12 flex flex-col items-center justify-center gap-2.5">
      <Loader2 className="w-7 h-7 animate-spin text-[#129AE8]" />
      <p className="text-xs font-bold text-slate-500">লেকচার শিট লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});
const CourseExamRoutineView = dynamic(() => import("../components/CourseExamRoutineView"), {
  loading: () => (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 shadow-2xs">
      <Loader2 className="w-7 h-7 animate-spin text-[#129AE8]" />
      <p className="text-xs font-black text-slate-500">কোর্স ও রুটিন লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});

export default function Home() {
  const {
    activeCustomSheet,
    activeDrawerModal,
    activeExamSection,
    activeLiveExamIndex,
    activeQuizTitle,
    activeSubscription,
    allCoursesData,
    allPrepSubjectsData,
    allProSectionData,
    appSettings,
    archiveModalOpen,
    attemptExitQuiz,
    authModalCustomSubtitle,
    authModalCustomTitle,
    authModalMode,
    authViewRefreshKey,
    changePasswordError,
    changePasswordSuccess,
    circularApplyLinkCopied,
    circularSearchQuery,
    clearLiveResumeTimer,
    closeCustomSheet,
    closePackagePurchaseModal,
    completedRoutineCount,
    confirmNewPasswordInput,
    copiedManualNumber,
    courseOriginScreen,
    coursesViewMode,
    currentPasswordInput,
    currentQuestion,
    currentQuestionIndex,
    currentScreen,
    currentUser,
    customExamSubjects,
    customSubjectsError,
    desktopSearchQuery,
    didLiveSwipeRef,
    drawerOpen,
    editProfileError,
    editProfileSuccess,
    examPapers,
    examParticipantCounts,
    examResultSummary,
    examSubmitted,
    examTimer,
    examUserAnswers,
    filteredCoursesList,
    finishQuizEarly,
    formatBengaliExamDate,
    getPaperSubjectDisplayName,
    handleAcceptSoftPrompt,
    handleAddRoutine,
    handleAuthSuccess,
    handleClearTestHistory,
    handleCloseAuthModal,
    handleCloseAuthScreen,
    handleCloseQuizGiftRules,
    handleConfirmWelcomeLoginPopup,
    handleCopyManualTargetNumber,
    handleDeleteRoutine,
    handleDismissSoftPrompt,
    handleDismissWelcomeLoginPopup,
    handleFinishExam,
    handleLectureNavStateChange,
    handleLiveMouseDown,
    handleLiveMouseMove,
    handleLiveMouseUp,
    handleLiveTouchCancel,
    handleLiveTouchEnd,
    handleLiveTouchMove,
    handleLiveTouchStart,
    handleMainContainerScroll,
    handleNext,
    handleOpenQuizGiftRules,
    handleOpenSmartCustomExam,
    handleOpenTakeExam,
    handleOpenViewPaper,
    handleOptionSelectExam,
    handleRequireEmailAuthForPackage,
    handleResetQuizToHome,
    handleRestart,
    handleSaveProfile,
    handleSelectOption,
    handleShareLink,
    handleSignOut,
    handleSkipQuestion,
    handleStartCustomLiveExam,
    handleSubmitManualPayment,
    handleToggleRoutine,
    handleUpdatePassword,
    initialLectureSheetId,
    initialLectureSubjectId,
    isChangePasswordOpen,
    isChangingPassword,
    isCircularPostsLoading,
    isCompleted,
    isCurrentSubjectProFeature,
    isCustomExamSlowLoading,
    isCustomSheetVisible,
    isEditProfileOpen,
    isExamsLoading,
    isLiveTransitioning,
    isLoadingCustomSubjects,
    isLoggedIn,
    isPaperLoading,
    isProSectionActive,
    isQuestionBankActive,
    isQuestionBankTarget,
    isRefreshingAuthView,
    isRefreshingLeaderboard,
    isSavingProfile,
    isStartingCustomExam,
    isSubmitted,
    isSubmittingManualPayment,
    isTimedOut,
    isUsingFallback,
    jobCircularCategories,
    jobCircularPosts,
    leaderboardRefreshKey,
    lectureSheetBackRef,
    lectureSheetHeaderTitle,
    liveDragOffsetPx,
    liveExamsList,
    liveTick,
    loadCustomExamSubjects,
    loading,
    mainScrollContainerRef,
    manualPaymentError,
    manualPaymentSuccessMsg,
    manualSenderNumber,
    mouseStartXRef,
    newPasswordInput,
    newRoutineCategory,
    newRoutineText,
    openAuthScreen,
    openCustomSheet,
    openPackagePurchaseModal,
    packagesList,
    paperFilterSubject,
    prefetchLiveQuizBatch,
    prepSubjectOrigin,
    prepSubjectSearchQuery,
    prepSubjectsList,
    previousScreen,
    proSectionList,
    profileAvatarUrl,
    profileEmail,
    profileId,
    profileName,
    profilePhone,
    promptSignOut,
    qbSubjectsList,
    questions,
    quickToolModal,
    quizStarted,
    recordQuestionStats,
    requireWelcomeLogin,
    resetCustomExamSelection,
    revealedAnswers,
    revealedExplanations,
    router,
    routinePercentage,
    routineTasks,
    scheduleLiveAutoResume,
    score,
    scrollPositionsRef,
    searchCategoryFilter,
    selectedCircularCategoryId,
    selectedCircularPost,
    selectedCourseDetail,
    selectedCourseId,
    selectedCustomCount,
    selectedCustomSubject,
    selectedLanguage,
    selectedLevel3Topic,
    selectedLiveExamModal,
    selectedManualMethod,
    selectedOptionIndex,
    selectedPrepExamTypeFilter,
    selectedPrepSubSubject,
    selectedPrepSubject,
    selectedPurchasePkg,
    setActiveDrawerModal,
    setActiveExamSection,
    setArchiveModalOpen,
    setAuthModalMode,
    setAuthViewRefreshKey,
    setChangePasswordError,
    setChangePasswordSuccess,
    setCircularApplyLinkCopied,
    setCircularSearchQuery,
    setConfirmNewPasswordInput,
    setCourseOriginScreen,
    setCoursesViewMode,
    setCurrentPasswordInput,
    setCurrentScreen,
    setDesktopSearchQuery,
    setDrawerOpen,
    setEditProfileError,
    setEditProfileSuccess,
    setExamPapers,
    setExamParticipantCounts,
    setExamResultSummary,
    setExamSubmitted,
    setExamUserAnswers,
    setInitialLectureSheetId,
    setInitialLectureSubjectId,
    setIsChangePasswordOpen,
    setIsEditProfileOpen,
    setIsExamsLoading,
    setIsLivePaused,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setIsRefreshingAuthView,
    setIsRefreshingLeaderboard,
    setJobCircularPosts,
    setLeaderboardRefreshKey,
    setLectureSheetHeaderTitle,
    setLiveDragOffsetPx,
    setManualPaymentError,
    setManualSenderNumber,
    setNewPasswordInput,
    setNewRoutineCategory,
    setNewRoutineText,
    setPaperFilterSubject,
    setPendingNavigation,
    setPrepSubjectOrigin,
    setPreviousScreen,
    setProfileEmail,
    setProfileId,
    setProfileName,
    setProfilePhone,
    setQuickToolModal,
    setRevealedAnswers,
    setRevealedExplanations,
    setSearchCategoryFilter,
    setSelectedCircularCategoryId,
    setSelectedCircularPost,
    setSelectedCourseDetail,
    setSelectedCourseId,
    setSelectedCustomCount,
    setSelectedCustomSubject,
    setSelectedLanguage,
    setSelectedLevel3Topic,
    setSelectedLiveExamModal,
    setSelectedManualMethod,
    setSelectedPrepExamTypeFilter,
    setSelectedPrepSubSubject,
    setSelectedPrepSubject,
    setShowAboutModal,
    setShowCircularApplyLinkBox,
    setShowContactModal,
    setShowExamSubmitConfirmModal,
    setShowLectureSheetProModal,
    setShowLogoutConfirmModal,
    setShowNotificationModal,
    setShowOfflineWarning,
    setShowQuitConfirmModal,
    setShowSettingsModal,
    setSoundEnabled,
    setTakingExamModal,
    setViewingAnswerSheetData,
    setViewingPaperModal,
    shareToastMessage,
    shouldRestoreNextScrollRef,
    showAboutModal,
    showAuthModal,
    showCircularApplyLinkBox,
    showContactModal,
    showExamSubmitConfirmModal,
    showInstallAppButton,
    showLectureSheetProModal,
    showLogoutConfirmModal,
    showNotificationModal,
    showOfflineWarning,
    showQuitConfirmModal,
    showQuizGiftRulesModal,
    showSettingsModal,
    showShareToast,
    showSoftPrompt,
    showWelcomeLoginPopup,
    soundEnabled,
    startQuizFlow,
    submittedCount,
    takenTests,
    takingExamModal,
    timeLeft,
    toastType,
    upcomingExamsList,
    userQuestionStats,
    viewingAnswerSheetData,
    viewingPaperModal,
    waitingForQuizAd,
  } = useHomeController();

  return (
    <PwaProvider>
      <div className="h-full min-h-full h-[100dvh] max-h-[100dvh] w-full bg-slate-50 flex flex-col items-center justify-start p-0 selection:bg-blue-600 selection:text-white relative overflow-hidden">
        
        {/* Global PWA Toast & Guide Modals */}
        <InstallPwaPopup />

        {/* Floating Bottom Sheet Banner directly above Bottom Navigation */}
        <BottomInstallBanner />

        {/* Dynamic Background Blur Balls */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-300/25 rounded-full blur-[120px] pointer-events-none z-0 hidden sm:block" />
        <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-300/25 rounded-full blur-[120px] pointer-events-none z-0 hidden sm:block" />

        {/* Primary Container - Adaptive Full Desktop & Tablet View */}
        <div className="w-full max-w-full bg-slate-50 flex-1 flex flex-col min-h-0 relative overflow-hidden z-10">

        {/* Main Header of the App (Strictly Fixed on Top, Never Scrolls Out of View) */}
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 px-3 sm:px-6 md:px-12 lg:px-[16.666%] xl:px-[16.666%] 2xl:px-[20%] py-2.5 sm:py-3 flex items-center justify-between shadow-xs z-40 shrink-0 sticky top-0 select-none">
          {/* Left side: Hamburger/Back (Hidden on desktop md:hidden) and brand name */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 lg:flex-initial mr-2">
            <button 
              onClick={() => {
                setDrawerOpen(false);
                if (currentScreen !== "home") {
                  shouldRestoreNextScrollRef.current = true;
                }
                if (currentScreen === "quiz") {
                  if (quizStarted && !isCompleted && !isTimedOut) {
                    attemptExitQuiz(() => {
                      setDrawerOpen(false);
                      handleResetQuizToHome();
                    });
                  } else {
                    setDrawerOpen(false);
                    handleResetQuizToHome();
                  }
                } else if (currentScreen === "course-detail") {
                  if (activeExamSection) {
                    setActiveExamSection(null);
                  } else {
                    setDrawerOpen(false);
                    const dest = (previousScreen && previousScreen !== "course-detail") ? previousScreen : (courseOriginScreen || "home");
                    setCurrentScreen(dest);
                    if (dest === "courses") {
                      setPreviousScreen("home");
                    }
                  }
                } else if (currentScreen === "courses") {
                  setDrawerOpen(false);
                  setCurrentScreen("home");
                  setPreviousScreen("home");
                } else if (currentScreen === "prep-all-subjects") {
                  setDrawerOpen(false);
                  setCurrentScreen("home");
                } else if (currentScreen === "prep-sub") {
                  setDrawerOpen(false);
                  if (activeExamSection) {
                    setActiveExamSection(null);
                  } else {
                    setIsQuestionBankActive(false);
                    setIsProSectionActive(false);
                    setCurrentScreen(prepSubjectOrigin || "home");
                  }
                } else if (currentScreen === "prep-sub-detail") {
                  setDrawerOpen(false);
                  if (selectedPrepExamTypeFilter) {
                    setSelectedPrepExamTypeFilter(null);
                  } else if (selectedLevel3Topic) {
                    setSelectedLevel3Topic(null);
                  } else {
                    const dest = (previousScreen && previousScreen !== "prep-sub-detail") ? previousScreen : "prep-sub";
                    setCurrentScreen(dest);
                    if (dest === "course-detail") {
                      setPreviousScreen(courseOriginScreen || "home");
                    }
                  }
                } else if (currentScreen === "profile") {
                  setDrawerOpen(false);
                  setCurrentScreen("home");
                } else if (currentScreen === "all-live-exams") {
                  setDrawerOpen(false);
                  const dest = (previousScreen && previousScreen !== "all-live-exams") ? previousScreen : "home";
                  setCurrentScreen(dest);
                } else if (currentScreen === "packages") {
                  setDrawerOpen(false);
                  const dest = (previousScreen && previousScreen !== "packages") ? previousScreen : "home";
                  setCurrentScreen(dest);
                } else if (currentScreen === "auth") {
                  setDrawerOpen(false);
                  handleCloseAuthScreen();
                } else if (currentScreen === "job-circulars" && selectedCircularPost) {
                  setDrawerOpen(false);
                  setSelectedCircularPost(null);
                } else if (currentScreen === "age-checker") {
                  setDrawerOpen(false);
                  setCurrentScreen(previousScreen === "prep-all-subjects" ? "prep-all-subjects" : "home");
                } else if (currentScreen === "lecture-sheets" || currentScreen === "pdf-section") {
                  setDrawerOpen(false);
                  if (lectureSheetBackRef.current?.()) {
                    // Handled nested step (reader -> modal -> subject list)
                  } else {
                    setLectureSheetHeaderTitle(null);
                    if (previousScreen === "course-detail" && selectedCourseDetail) {
                      setCurrentScreen("course-detail");
                      setPreviousScreen(courseOriginScreen || "home");
                    } else if (previousScreen === "courses") {
                      setCurrentScreen("courses");
                      setPreviousScreen("home");
                    } else if (previousScreen === "prep-all-subjects") {
                      setCurrentScreen("prep-all-subjects");
                    } else {
                      setCurrentScreen("home");
                    }
                  }
                } else if (currentScreen === "daily-quick-test") {
                  setDrawerOpen(false);
                  if (previousScreen === "course-detail" && selectedCourseDetail) {
                    setCurrentScreen("course-detail");
                    setPreviousScreen(courseOriginScreen || "home");
                  } else if (previousScreen === "courses") {
                    setCurrentScreen("courses");
                    setPreviousScreen("home");
                  } else {
                    setCurrentScreen("home");
                  }
                } else if (currentScreen === "smart-custom-exam") {
                  setDrawerOpen(false);
                  setCurrentScreen(previousScreen === "prep-all-subjects" ? "prep-all-subjects" : "home");
                } else if (currentScreen === "search" || currentScreen === "routine" || currentScreen === "tests" || currentScreen === "rankings" || currentScreen === "notice" || currentScreen === "job-circulars" || currentScreen === "cv-maker" || currentScreen === "privacy-policy" || currentScreen === "contact") {
                  setDrawerOpen(false);
                  setSelectedCircularPost(null);
                  setCurrentScreen("home");
                } else {
                  setDrawerOpen(!drawerOpen);
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 active:scale-95 transition-all z-50 relative cursor-pointer"
              id="menu-toggle-button"
            >
              {currentScreen === "all-live-exams" || currentScreen === "course-detail" || currentScreen === "courses" || currentScreen === "prep-all-subjects" || currentScreen === "prep-sub" || currentScreen === "prep-sub-detail" || currentScreen === "quiz" || currentScreen === "search" || currentScreen === "profile" || currentScreen === "rankings" || currentScreen === "notice" || currentScreen === "job-circulars" || currentScreen === "cv-maker" || currentScreen === "age-checker" || currentScreen === "lecture-sheets" || currentScreen === "pdf-section" || currentScreen === "packages" || currentScreen === "privacy-policy" || currentScreen === "contact" || currentScreen === "auth" || currentScreen === "daily-quick-test" || currentScreen === "smart-custom-exam" ? (
                <ArrowLeft className="w-6 h-6 stroke-[2.2px]" />
              ) : drawerOpen ? (
                <X className="w-6 h-6 stroke-[2.2px] text-blue-700 animate-spin-once" />
              ) : (
                <Menu className="w-6 h-6 stroke-[2.2px]" />
              )}
            </button>
            
            <button 
              onClick={() => {
                if (currentScreen === "auth") {
                  handleCloseAuthScreen();
                } else if (currentScreen === "packages") {
                  shouldRestoreNextScrollRef.current = true;
                  const dest = (previousScreen && previousScreen !== "packages") ? previousScreen : "home";
                  setCurrentScreen(dest);
                } else if (currentScreen === "quiz") {
                  if (quizStarted && !isCompleted && !isTimedOut) {
                    attemptExitQuiz(() => {
                      handleResetQuizToHome();
                    });
                  } else {
                    handleResetQuizToHome();
                  }
                } else if (currentScreen === "home") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["home"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setIsQuestionBankActive(false);
                    setIsProSectionActive(false);
                    setCurrentScreen("home");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className="flex items-center gap-1.5 sm:gap-2 ml-0.5 sm:ml-1 text-left cursor-pointer active:scale-95 transition-all min-w-0 flex-1"
              id="header-brand-button"
            >
              {/* Custom icon combining orange graduation cap */}
              <div className="bg-[#129AE8] p-1.5 sm:p-2 rounded-xl shadow-md shadow-blue-600/20 shrink-0">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="flex flex-col justify-center min-w-0 flex-1">
                <span
                  className={`font-black text-[#1E293B] tracking-tight ${
                    currentScreen === "prep-sub-detail"
                      ? "text-[14px] min-[390px]:text-[15px] sm:text-lg md:text-xl leading-snug truncate"
                      : "text-base sm:text-lg md:text-xl leading-snug truncate"
                  }`}
                >
                  {currentScreen === "course-detail" && selectedCourseDetail ? (() => {
                    const cIdLow = (selectedCourseDetail.id || "").trim().toLowerCase();
                    const cNameLow = (selectedCourseDetail.name || "").trim().toLowerCase();
                    const cTitleLow = (selectedCourseDetail.title || "").trim().toLowerCase();
                    const isGrade1120 =
                      cIdLow === "___" ||
                      cNameLow.includes("১১-২০") ||
                      cTitleLow.includes("১৩তম - ২০তম") ||
                      cTitleLow.includes("১১-২০");
                    if (isGrade1120) {
                      return (
                        <>
                          ১১-২০ গ্রেডের <span className="text-[#129AE8]">সকল চাকরি</span>
                        </>
                      );
                    }
                    return (
                      <>
                        {selectedCourseDetail.title.split(" ")[0]}{" "}
                        <span className="text-[#129AE8]">
                          {selectedCourseDetail.title.split(" ").slice(1).join(" ")}
                        </span>
                      </>
                    );
                  })() : currentScreen === "prep-all-subjects" ? (
                    <>
                      {isProSectionActive ? "Pro" : "Preparation"} <span className="text-[#129AE8]">{isProSectionActive ? "Features" : "Hub"}</span>
                    </>
                  ) : currentScreen === "prep-sub" ? (
                    isQuestionBankActive || (!isProSectionActive && isQuestionBankTarget(selectedPrepSubject)) ? (
                      <>
                        প্রশ্ন <span className="text-[#129AE8]">ব্যাংক</span>
                      </>
                    ) : (
                      <>
                        {selectedPrepSubject}{" "}
                        <span className="text-[#129AE8]">
                          {isCurrentSubjectProFeature ? "Pro" : "Hub"}
                        </span>
                      </>
                    )
                  ) : currentScreen === "prep-sub-detail" && selectedPrepSubSubject ? (() => {
                    const cleanName = (selectedPrepSubSubject.name || "").trim();
                    const parts = cleanName.split(/\s+/).filter(Boolean);
                    if (parts.length <= 1) return cleanName;
                    return (
                      <>
                        {parts[0]} <span className="text-[#129AE8]">{parts.slice(1).join(" ")}</span>
                      </>
                    );
                  })() : currentScreen === "quiz" ? (
                    <>
                      Quiz <span className="text-[#129AE8]">Master</span>
                    </>
                  ) : currentScreen === "all-live-exams" ? (
                    <>
                      Live <span className="text-[#129AE8]">Exams</span>
                    </>
                  ) : currentScreen === "packages" ? (
                    <>
                      Packages
                    </>
                  ) : currentScreen === "profile" ? (
                    <>
                      Profile
                    </>
                  ) : currentScreen === "rankings" ? (
                    <>
                      Rankings
                    </>
                  ) : currentScreen === "notice" ? (
                    <>
                      Notice <span className="text-[#129AE8]">Board</span>
                    </>
                  ) : currentScreen === "job-circulars" ? (
                    <>
                      চাকরির <span className="text-[#129AE8]">বিজ্ঞপ্তি</span>
                    </>
                  ) : currentScreen === "cv-maker" ? (
                    <>
                      CV <span className="text-[#129AE8]">Maker</span>
                    </>
                  ) : currentScreen === "age-checker" ? (
                    <>
                      বয়স <span className="text-[#129AE8]">যাচাই</span>
                    </>
                  ) : currentScreen === "lecture-sheets" ? (
                    lectureSheetHeaderTitle ? (
                      <>{lectureSheetHeaderTitle}</>
                    ) : (
                      <>
                        লেকচার <span className="text-[#129AE8]">শিট</span>
                      </>
                    )
                  ) : currentScreen === "pdf-section" ? (
                    <>
                      PDF <span className="text-[#129AE8]">সেকশন</span>
                    </>
                  ) : currentScreen === "privacy-policy" ? (
                    <>
                      Privacy <span className="text-[#129AE8]">Policy</span>
                    </>
                  ) : currentScreen === "contact" ? (
                    <>
                      Contact & <span className="text-[#129AE8]">Support</span>
                    </>
                  ) : currentScreen === "auth" ? (
                    <>
                      {authModalMode === "signup" ? (
                        <>Sign <span className="text-[#129AE8]">Up</span></>
                      ) : (
                        <>Sign <span className="text-[#129AE8]">In</span></>
                      )}
                    </>
                  ) : currentScreen === "daily-quick-test" ? (
                    <>
                      সাপ্তাহিক <span className="text-[#129AE8]">মডেল টেস্ট</span>
                    </>
                  ) : currentScreen === "smart-custom-exam" ? (
                    <>
                      কাস্টম <span className="text-[#129AE8]">পরীক্ষা</span>
                    </>
                  ) : (
                    <span className="text-[20px] sm:text-[23px] md:text-[26px] leading-none tracking-tight">
                      Job <span className="text-[#129AE8]">Master</span>
                    </span>
                  )}
                </span>
              </div>
            </button>
          </div>

          {/* Center: Apple UI Navigation Menu for Desktop */}
          <nav className="hidden lg:flex bg-slate-100/90 border border-slate-200/70 p-1 rounded-xl items-center gap-1 shadow-inner lg:mx-auto lg:mr-10 xl:mr-16 2xl:mr-24">
            <button
              onClick={() => {
                if (currentScreen === "home") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["home"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setIsQuestionBankActive(false);
                    setIsProSectionActive(false);
                    setCurrentScreen("home");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "home"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Home
            </button>

            <button
              onClick={() => {
                if (currentScreen === "profile") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["profile"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setCurrentScreen("profile");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "profile"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Profile
            </button>

            <button
              onClick={() => {
                if (currentScreen === "rankings") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["rankings"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setCurrentScreen("rankings");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "rankings"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Rankings
            </button>

            <button
              onClick={() => {
                if (currentScreen === "packages") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["packages"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setCurrentScreen("packages");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "packages"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Package
            </button>
          </nav>

          {/* Right side: Share, Search, Notification, and Settings icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0 lg:ml-6 xl:ml-10">
            {/* Sign In Page Only: Refresh Sign In View Button */}
            {currentScreen === "auth" && authModalMode === "signin" && (
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  setIsRefreshingAuthView(true);
                  setAuthViewRefreshKey((k) => k + 1);
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  setTimeout(() => setIsRefreshingAuthView(false), 600);
                }}
                className="p-1.5 sm:p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-blue-50 text-slate-700 hover:text-[#129AE8] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-2xs"
                title="সাইন ইন পেজ রিফ্রেশ করুন"
                aria-label="Refresh Sign In Page"
              >
                <RefreshCw className={`w-4 h-4 stroke-[2.3px] ${isRefreshingAuthView ? "animate-spin text-[#129AE8]" : ""}`} />
              </button>
            )}

            {/* Quick Share Link Button */}
            <button 
              onClick={() => {
                let shareTitle = "JobMaster - চাকরি প্রস্তুতি প্ল্যাটফর্ম";
                let shareText = "JobMaster এ পরীক্ষা ও কুইজ খেলে চাকরি প্রস্তুতি নিন!";
                let shareView: string = currentScreen;
                let shareId: string | null = null;
                let shareSubId: string | null = null;

                if (currentScreen === "quiz") {
                  shareView = activeQuizTitle === "Live Quiz Game" ? "live-quiz" : "quiz";
                  shareTitle = activeQuizTitle || "JobMaster Live Quiz";
                  shareText = `${activeQuizTitle} খেলে উপহার ও পুরস্কার জিতুন!`;
                  shareId = activeQuizTitle;
                } else if (currentScreen === "course-detail" && selectedCourseDetail) {
                  shareView = "course";
                  shareId = selectedCourseId || selectedCourseDetail.id;
                  shareTitle = `JobMaster - ${selectedCourseDetail.title || selectedCourseDetail.name}`;
                  shareText = `${selectedCourseDetail.title} এর পূর্ণাঙ্গ প্রস্তুতি নিতে এখনই যোগ দিন!`;
                } else if (currentScreen === "prep-sub" && (isQuestionBankActive || isQuestionBankTarget(selectedPrepSubject))) {
                  shareView = "question-bank";
                  shareTitle = "JobMaster - প্রশ্ন ব্যাংক";
                  shareText = "প্রশ্ন ব্যাংক এর সকল বিগত সালের প্রশ্নপত্র ও অনুশীলন দেখুন!";
                } else if (currentScreen === "prep-sub-detail" && (isQuestionBankActive || isQuestionBankTarget(selectedPrepSubject))) {
                  shareView = "question-bank";
                  shareSubId = selectedPrepSubSubject?.name || null;
                  shareTitle = `JobMaster - ${selectedPrepSubSubject?.name || "প্রশ্ন ব্যাংক"}`;
                  shareText = `${selectedPrepSubSubject?.name || "প্রশ্ন ব্যাংক"} এর সকল বিগত সালের প্রশ্নপত্র দেখুন!`;
                } else if (currentScreen === "prep-sub" && selectedPrepSubject) {
                  shareView = "prep-sub";
                  shareId = selectedPrepSubject;
                  shareTitle = `JobMaster - ${selectedPrepSubject}`;
                  shareText = `${selectedPrepSubject} এর বিষয়ভিত্তিক প্রস্তুতি ও অধ্যায় টেস্ট!`;
                } else if (currentScreen === "prep-sub-detail" && selectedPrepSubject) {
                  shareView = "prep-sub-detail";
                  shareId = selectedPrepSubject;
                  shareSubId = selectedPrepSubSubject?.name || null;
                  shareTitle = `JobMaster - ${selectedPrepSubSubject?.name || selectedPrepSubject}`;
                } else if (currentScreen === "packages") {
                  shareView = "packages";
                  shareTitle = "JobMaster Premium Packages";
                  shareText = "JobMaster এর প্রিমিয়াম প্যাকেজ দিয়ে সকল পরীক্ষার আনলিমিটেড এক্সেস পান!";
                } else if (currentScreen === "routine") {
                  shareView = "routine";
                  shareTitle = "JobMaster Exam Routine";
                  shareText = "চলতি সপ্তাহের লাইভ পরীক্ষার সময়সূচি ও রুটিন দেখুন!";
                } else if (currentScreen === "rankings") {
                  shareView = "rankings";
                  shareTitle = "JobMaster Live Leaderboard";
                  shareText = "লাইভ কুইজ ও মডেল টেস্টের শীর্ষ পরীক্ষার্থীদের তালিকা!";
                } else if (currentScreen === "all-live-exams") {
                  shareView = "all-live-exams";
                  shareTitle = "JobMaster Live Exams";
                  shareText = "চলতি সপ্তাহের সকল লাইভ পরীক্ষা সমূহ!";
                } else if (currentScreen === "daily-quick-test") {
                  shareView = "weekly-model-test";
                  shareTitle = "JobMaster সাপ্তাহিক মডেল টেস্ট";
                  shareText = "সকল চাকরি প্রার্থীদের জন্য সাপ্তাহিক মডেল টেস্টে অংশগ্রহণ করে আপনার প্রস্তুতি যাচাই করুন!";
                }

                handleShareLink({
                  view: shareView,
                  id: shareId,
                  subId: shareSubId,
                  title: shareTitle,
                  text: shareText
                });
              }}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-blue-50 text-slate-700 hover:text-[#129AE8] active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-black shadow-2xs"
              title="লিংক শেয়ার করুন"
            >
              <Share2 className="w-4 h-4 stroke-[2.2px]" />
              <span className={currentScreen === "prep-sub-detail" ? "hidden sm:inline" : ""}>Share</span>
            </button>

            {currentScreen === "rankings" ? (
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  setIsRefreshingLeaderboard(true);
                  setLeaderboardRefreshKey((prev) => prev + 1);
                }}
                disabled={isRefreshingLeaderboard}
                className="p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-blue-50 text-slate-700 hover:text-[#129AE8] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-2xs disabled:opacity-70"
                title="স্কোর রিফ্রেশ করুন"
                aria-label="স্কোর রিফ্রেশ করুন"
              >
                <RefreshCw className={`w-4 h-4 stroke-[2.3px] ${isRefreshingLeaderboard ? "animate-spin text-[#129AE8]" : ""}`} />
              </button>
            ) : (
              <button 
                onClick={() => {
                  setDrawerOpen(false);
                  if (currentScreen === "notice") {
                    setCurrentScreen(previousScreen || "home");
                  } else {
                    setPreviousScreen(currentScreen);
                    setCurrentScreen("notice");
                  }
                  if (soundEnabled) quizAudio.playClick();
                }}
                className={`p-2 rounded-xl relative active:scale-95 transition-all cursor-pointer ${
                  currentScreen === "notice" ? "bg-blue-50 text-[#129AE8]" : "text-slate-600 hover:bg-slate-100"
                }`}
                title="নোটিশ ও বিজ্ঞপ্তি"
              >
                <Bell className="w-5 h-5 stroke-[2.2px]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#129AE8] rounded-full animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#129AE8] rounded-full" />
              </button>
            )}

            {isLoggedIn ? (
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  if (currentScreen === "profile") {
                    setCurrentScreen(previousScreen && previousScreen !== "profile" ? previousScreen : "home");
                  } else {
                    setPreviousScreen(currentScreen);
                    setCurrentScreen("profile");
                  }
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-xl transition-all cursor-pointer active:scale-95"
                title="প্রোফাইল"
              >
                <ProfileImage src={profileAvatarUrl} fallbackName={profileName} size={24} className="rounded-full" />
                <span className="hidden sm:inline-flex items-center gap-1 min-w-0">
                  <span className="text-xs font-black text-slate-800 truncate max-w-[80px]">
                    {profileName.split(" ")[0]}
                  </span>
                  {isLoggedIn && isSubscriptionActive(activeSubscription) && (
                    <ProVerifiedBadge size="xs" />
                  )}
                </span>
              </button>
            ) : currentScreen !== "auth" ? (
              <button
                onClick={() => {
                  openAuthScreen("signin");
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="px-2.5 py-1.5 bg-[#129AE8] hover:bg-blue-700 text-white rounded-xl font-extrabold text-xs shadow-md shadow-blue-600/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
              >
                <User className="w-3.5 h-3.5 stroke-[2.5px]" />
                <span className="hidden sm:inline-block">Sign In</span>
              </button>
            ) : null}
          </div>
        </header>

        {/* Scrollable Main Content Frame */}
        <div
          ref={mainScrollContainerRef}
          onScroll={handleMainContainerScroll}
          className="flex-1 min-h-0 overflow-y-auto overscroll-y-auto pb-24 sm:pb-28 md:pb-8 bg-slate-50/60 relative touch-pan-y px-0 sm:px-6 md:px-12 lg:px-[16.666%] xl:px-[16.666%] 2xl:px-[20%]"
        >
          
          {/* ========================================================= */}
          {/* 1. SCREEN: HOME                                           */}
          {/* ========================================================= */}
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

          {/* ========================================================= */}
          {/* 2. SCREEN: ACTIVE PLAYABLE QUIZ CONTAINER                 */}
          {/* ========================================================= */}
          {currentScreen === "quiz" && (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in text-left">
              
              {/* TOP HUD (ss2 Style): Left Correct Count & Green Pill | Center Circular Countdown | Right Wrong Count & Red Pill */}
              {/* Strictly hidden on result screen, exit screen, timed out screen, ad-wait, or loading state */}
              {quizStarted && !waitingForQuizAd && !isCompleted && !isTimedOut && !loading && currentQuestion && (() => {
                const wrongCount = Math.max(0, submittedCount - score);
                return (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-3 sm:p-4 shadow-xs flex items-center justify-between px-4 sm:px-6">
                    {/* Left: Correct Indicator (Number first, then Green Pill) */}
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-base sm:text-lg text-emerald-600 leading-none">
                        {score < 10 ? `0${score}` : score}
                      </span>
                      <span className="w-6 sm:w-8 h-2 sm:h-2.5 rounded-full bg-emerald-500 shadow-xs inline-block" />
                    </div>

                    {/* Center: Circular Animated Countdown Timer */}
                    <div className="relative w-18 h-18 sm:w-20 sm:h-20 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                        {/* Background track ring */}
                        <circle
                          cx="40"
                          cy="40"
                          r="31"
                          className="stroke-slate-100"
                          strokeWidth="7"
                          fill="transparent"
                        />
                        {/* Animated circular progress stroke */}
                        <circle
                          cx="40"
                          cy="40"
                          r="31"
                          stroke={timeLeft <= 10 ? "#EF4444" : "#129AE8"}
                          strokeWidth="7"
                          strokeDasharray={194.78}
                          strokeDashoffset={194.78 * (1 - timeLeft / 30)}
                          strokeLinecap="round"
                          fill="transparent"
                          className="transition-all duration-1000 ease-linear"
                        />
                      </svg>

                      {/* Inside timer number */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className={`font-mono font-black text-xl sm:text-2xl leading-none ${
                          timeLeft <= 10 ? "text-red-600 animate-pulse scale-105" : "text-black"
                        }`}>
                          {timeLeft < 10 ? `0${timeLeft}` : timeLeft}
                        </span>
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-0.5">SEC</span>
                      </div>
                    </div>

                    {/* Right: Wrong Indicator (Red Pill + Number) */}
                    <div className="flex items-center gap-2">
                      <span className="w-6 sm:w-8 h-2 sm:h-2.5 rounded-full bg-rose-500 shadow-xs inline-block" />
                      <span className="font-mono font-black text-base sm:text-lg text-rose-600 leading-none">
                        {wrongCount < 10 ? `0${wrongCount}` : wrongCount}
                      </span>
                    </div>
                  </div>
                );
              })()}



              {/* Loader: Full Quiz Question Skeleton with Left-to-Right Shimmer Sweep */}
              {(loading || waitingForQuizAd) && (
                <div className="space-y-3.5 animate-fade-in">
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
                    {/* Top Row: Question Count Skeleton + Live Quiz Skeleton */}
                    <div className="flex items-center justify-between">
                      <div className="h-7 w-28 rounded-xl bg-blue-100/70 animate-shimmer" />
                      <div className="h-7 w-24 rounded-full bg-rose-100/80 border border-rose-200/60 animate-shimmer" />
                    </div>

                    {/* Question Title Skeleton (2 lines) */}
                    <div className="space-y-2 pt-1">
                      <div className="h-5 w-11/12 bg-slate-200/80 rounded-lg animate-shimmer" />
                      <div className="h-5 w-3/4 bg-slate-200/80 rounded-lg animate-shimmer" />
                    </div>

                    {/* Options List Skeleton (4 Options) */}
                    <div className="space-y-2.5 sm:space-y-3 pt-1">
                      {[1, 2, 3, 4].map((idx) => (
                        <div
                          key={idx}
                          className="w-full p-3.5 sm:p-4 rounded-2xl border-2 border-slate-100 bg-slate-50/50 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-7 h-7 rounded-xl bg-blue-200/70 shrink-0 animate-shimmer" />
                            <div
                              className={`h-4 rounded-md bg-slate-200 animate-shimmer ${
                                idx === 1 ? "w-3/5" : idx === 2 ? "w-4/5" : idx === 3 ? "w-1/2" : "w-2/3"
                              }`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Action Button Skeleton */}
                    <div className="pt-2">
                      <div className="w-full h-13 rounded-2xl bg-gradient-to-r from-blue-200 via-amber-100 to-blue-200 animate-shimmer" />
                    </div>

                    {/* Bottom Question Count Indicator Skeleton */}
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-center">
                      <div className="h-4 w-48 rounded-md bg-slate-100 animate-shimmer" />
                    </div>
                  </div>

                  {/* Informative loading banner underneath skeleton */}
                  <div className="bg-white/95 border border-blue-200/80 rounded-2xl py-3 px-4 shadow-xs flex flex-col items-center justify-center text-center gap-1.5 animate-pulse">
                    <div className="flex items-center gap-2 text-[#129AE8] font-black text-xs sm:text-sm">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#129AE8]" />
                      <span>{waitingForQuizAd ? "বিজ্ঞাপন প্রদর্শিত হচ্ছে..." : "কুইজ লোড হচ্ছে..."}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 font-bold">
                      {waitingForQuizAd
                        ? "বিজ্ঞাপন শেষ হওয়ার পরপরই কুইজ ও সময় গণনা শুরু হবে"
                        : "সার্ভার থেকে দ্রুত প্রশ্ন প্রস্তুত করা হচ্ছে, অনুগ্রহ করে একটু অপেক্ষা করুন"}
                    </p>
                  </div>
                </div>
              )}

              {/* Timed out screen */}
              {!loading && !waitingForQuizAd && quizStarted && isTimedOut && (
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center gap-4 shadow-md animate-fade-in">
                  <div className="w-14 h-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center border border-red-100 animate-bounce">
                    <AlertTriangle className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-lg sm:text-xl text-slate-900">সময় শেষ! (Time's Up)</h3>
                    <p className="text-slate-500 text-xs leading-relaxed max-w-[280px] mx-auto">
                      প্রতিটি প্রশ্নের উত্তর ৩০ সেকেন্ডের মধ্যে দিতে হবে। আবার খেলুন অথবা Rankings দেখুন!
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 w-full pt-1">
                    <button
                      onClick={handleRestart}
                      className="py-3.5 px-4 bg-[#129AE8] hover:bg-[#0B6AA3] text-white font-extrabold text-xs rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      আবার খেলুন
                    </button>
                    <button
                      onClick={() => {
                        triggerAndroidRewardedAd("quiz_rankings_reward");
                        setCurrentScreen("rankings");
                      }}
                      className="py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span>Rankings দেখুন</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Completed Screen */}
              {!loading && !waitingForQuizAd && isCompleted && (
                <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 text-center flex flex-col items-center gap-5 shadow-md">
                  <div className="w-16 h-16 bg-blue-50 text-[#129AE8] rounded-3xl flex items-center justify-center border border-blue-200 shadow-2xs">
                    <Award className="w-8 h-8" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-black text-xl sm:text-2xl text-slate-900">অভিনন্দন! কুইজ সম্পন্ন</h3>
                    <p className="text-slate-500 text-xs leading-relaxed max-w-[280px] mx-auto">
                      {score === questions.length 
                        ? "চমৎকার! আপনি সবকটি প্রশ্নের শতভাগ সঠিক উত্তর দিয়েছেন। 🏆" 
                        : score >= questions.length / 2 
                        ? "দুর্দান্ত চেষ্টা! আপনার প্রস্তুতি আরও জোরদার করতে নিয়মিত কুইজ খেলুন। 🎉" 
                        : "ভালো চেষ্টা! নিয়মিত কুইজ প্র্যাকটিস করে স্কোর বৃদ্ধি করুন।"}
                    </p>
                  </div>

                  {/* Score breakdown stats */}
                  <div className="grid grid-cols-3 gap-2 w-full">
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট প্রশ্ন</span>
                      <span className="text-base font-black text-slate-800">{questions.length}</span>
                    </div>
                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-extrabold text-emerald-600 uppercase block">সঠিক উত্তর</span>
                      <span className="text-base font-black text-emerald-700">{score}</span>
                    </div>
                    <div className="bg-rose-50 border border-rose-100 rounded-2xl p-3 text-center">
                      <span className="text-[10px] font-extrabold text-rose-600 uppercase block">ভুল উত্তর</span>
                      <span className="text-base font-black text-rose-700">{Math.max(0, submittedCount - score)}</span>
                    </div>
                  </div>

                  <div className="w-full bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3.5 flex justify-between items-center text-xs font-extrabold text-slate-700">
                    <span>সঠিক উত্তর হার (Accuracy)</span>
                    <span className="text-[#129AE8] font-mono font-black text-lg">
                      {submittedCount > 0 ? Math.round((score / submittedCount) * 100) : 0}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full">
                    <button
                      onClick={handleRestart}
                      className="py-3.5 bg-[#129AE8] hover:bg-[#0B6AA3] text-white font-extrabold rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer text-xs"
                    >
                      <RotateCcw className="w-4 h-4" /> আবার খেলুন
                    </button>
                    <button
                      onClick={() => {
                        triggerAndroidRewardedAd("quiz_rankings_reward");
                        setCurrentScreen("rankings");
                      }}
                      className="py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer text-xs"
                    >
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <span>Rankings দেখুন</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Active Quiz Card */}
              {quizStarted && !waitingForQuizAd && !isTimedOut && !isCompleted && !loading && currentQuestion && (
                <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
                  
                  {/* Top Question Header: Question index badge & Animated Red Live Quiz Badge */}
                  <div className="flex items-center justify-between">
                    <span className="bg-blue-50 text-[#129AE8] border border-blue-200/90 font-black text-xs px-3 py-1 rounded-xl">
                      প্রশ্ন {currentQuestionIndex + 1} / {questions.length}
                    </span>
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200/80 shadow-2xs">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                      </span>
                      <span className="text-[11px] font-black text-rose-600 uppercase tracking-wider">
                        Live Quiz
                      </span>
                    </div>
                  </div>

                  {/* Question Text & Diagram */}
                  <div className="text-left pt-0.5 space-y-2">
                    <h4 className="font-black text-base sm:text-lg text-black leading-snug text-left">
                      <MathRenderer content={(currentQuestion as any).questionText || currentQuestion.question || (currentQuestion as any).title || "Untitled Question"} />
                    </h4>
                    <QuestionMedia media={(currentQuestion as any).questionImage || (currentQuestion as any).question_image} variant="question" />
                  </div>

                  {/* Options List */}
                  <div className="space-y-2.5 sm:space-y-3 pt-1">
                    {currentQuestion.options.map((option, index) => {
                      const isSelected = selectedOptionIndex === index;
                      const isCorrectOption = index === currentQuestion.correctIndex;
                      const prefixLetters = ["A", "B", "C", "D"];
                      
                      let containerStyle = "border-2 border-slate-200/90 bg-white text-black hover:border-[#129AE8]/70 hover:bg-blue-50/20";
                      let prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                      let rightIndicator = null;

                      if (isSubmitted) {
                        if (isSelected && isCorrectOption) {
                          // Correctly selected option (Theme orange border, orange bg tint, orange checkmark)
                          containerStyle = "bg-blue-50/90 border-2 border-[#129AE8] text-black font-black shadow-xs";
                          prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-[#129AE8] text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Check className="w-3.5 h-3.5 stroke-[3.5px]" />
                            </div>
                          );
                        } else if (isSelected && !isCorrectOption) {
                          // Wrong option selected (Red border, red bg tint, X mark)
                          containerStyle = "bg-rose-50/90 border-2 border-rose-500 text-black font-black shadow-xs";
                          prefixStyle = "bg-rose-500 text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <X className="w-3.5 h-3.5 stroke-[3.5px]" />
                            </div>
                          );
                        } else if (isCorrectOption) {
                          // Show the correct answer in theme orange when user answered wrongly
                          containerStyle = "bg-blue-50/70 border-2 border-[#129AE8] text-black font-black";
                          prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-[#129AE8] text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Check className="w-3.5 h-3.5 stroke-[3.5px]" />
                            </div>
                          );
                        } else {
                          containerStyle = "bg-slate-50/80 border-2 border-slate-200/70 text-black";
                          prefixStyle = "bg-[#129AE8]/80 text-white";
                        }
                      } else if (isSelected) {
                        containerStyle = "border-2 border-[#129AE8] bg-blue-50/90 text-black font-black shadow-xs";
                        prefixStyle = "bg-[#129AE8] text-white shadow-xs";
                      }

                      return (
                        <button
                          key={index}
                          onClick={() => handleSelectOption(index)}
                          disabled={isSubmitted}
                          className={`w-full text-left p-3.5 sm:p-4 rounded-2xl text-sm sm:text-base flex items-center justify-between gap-3 transition-all ${containerStyle} ${
                            !isSubmitted ? "cursor-pointer active:scale-[0.99]" : "cursor-default"
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs shrink-0 mt-0.5 transition-colors ${prefixStyle}`}>
                              {prefixLetters[index] || String.fromCharCode(65 + index)}
                            </span>
                            <div className="leading-normal flex-1 font-bold text-black text-sm sm:text-base min-w-0">
                              {option && option.trim() !== "" && <MathRenderer content={option} />}
                              <QuestionMedia
                                media={(currentQuestion as any).optionImages?.[index] || (currentQuestion as any).option_images?.[index]}
                                variant="option"
                                alt={`অপশন ${prefixLetters[index] || String.fromCharCode(65 + index)}`}
                              />
                            </div>
                          </div>
                          {rightIndicator}
                        </button>
                      );
                    })}
                  </div>

                  {/* Action row (Submit / Next button) */}
                  <div className="pt-2 space-y-2.5">
                    <button
                      onClick={handleNext}
                      disabled={!isSubmitted}
                      className={`w-full py-4 px-6 font-black rounded-2xl text-xs sm:text-sm tracking-wider uppercase transition-all flex items-center justify-center gap-2 ${
                        isSubmitted
                          ? "bg-gradient-to-r from-[#129AE8] to-[#0B6AA3] hover:from-[#0E82C6] hover:to-[#085483] text-white shadow-md shadow-blue-600/25 active:scale-[0.98] cursor-pointer"
                          : "bg-slate-100 text-slate-400 border border-slate-200/60 cursor-not-allowed opacity-75"
                      }`}
                    >
                      {currentQuestionIndex + 1 >= questions.length ? (
                        <>
                          <span>ফলাফল দেখুন</span>
                          <Award className="w-4 h-4 stroke-[2.5px]" />
                        </>
                      ) : (
                        <>
                          <span>{isSubmitted ? "পরবর্তী প্রশ্ন" : "একটি উত্তর নির্বাচন করুন"}</span>
                          <ChevronRight className="w-4 h-4 stroke-[3px]" />
                        </>
                      )}
                    </button>

                    {/* Skip Question Button */}
                    <button
                      type="button"
                      onClick={handleSkipQuestion}
                      disabled={isSubmitted || isTimedOut || loading || waitingForQuizAd}
                      className={`w-full py-3 px-6 rounded-2xl text-sm font-black tracking-widest uppercase border transition-all flex items-center justify-center gap-2 ${
                        isSubmitted || isTimedOut || loading || waitingForQuizAd
                          ? "bg-slate-50 border-slate-200 text-slate-300 cursor-not-allowed opacity-75"
                          : "bg-blue-50 hover:bg-blue-100/90 border-blue-200 text-[#129AE8] shadow-xs active:scale-[0.98] cursor-pointer"
                      }`}
                      title="এই প্রশ্ন স্কিপ করুন"
                    >
                      <SkipForward className="w-4.5 h-4.5 stroke-[2.5]" />
                      <span>SKIP</span>
                    </button>
                  </div>

                  {/* Bottom Question Count / Progress Indicator */}
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-center text-center text-xs sm:text-sm font-bold text-slate-700">
                    <span>
                      {questions.length} টির মধ্যে <span className="text-[#129AE8] font-black">{submittedCount}</span> টি উত্তর দেওয়া হয়েছে
                    </span>
                  </div>

                </div>
              )}

              {/* Safety Fallback: Never leave the quiz screen blank */}
              {!loading && !waitingForQuizAd && !isTimedOut && !isCompleted && (!quizStarted || !currentQuestion) && (
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 text-center shadow-sm space-y-3.5 animate-fade-in">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200/70 text-[#129AE8] flex items-center justify-center mx-auto">
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-black text-slate-800">কুইজ প্রস্তুত করা হচ্ছে...</p>
                    <p className="text-xs font-semibold text-slate-500">
                      প্রশ্ন লোড না হলে নিচের বাটনে ট্যাপ করুন
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startQuizFlow("Live Quiz Game", "লাইভ কুইজ", undefined, false)}
                      className="px-4 py-2 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs font-black shadow-sm transition-all active:scale-95 cursor-pointer"
                    >
                      কুইজ শুরু করুন
                    </button>
                    <button
                      type="button"
                      onClick={handleResetQuizToHome}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black transition-all active:scale-95 cursor-pointer"
                    >
                      হোমে ফিরুন
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Sound Control Row */}
              <div className="flex items-center justify-end px-1 pt-1">
                <button 
                  onClick={() => {
                    setSoundEnabled(!soundEnabled);
                    if (typeof window !== "undefined") {
                      localStorage.setItem("job_master_sound", String(!soundEnabled));
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200/80 rounded-full text-slate-600 shadow-xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
                  title={soundEnabled ? "Sound On" : "Sound Off"}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-[#129AE8]" />
                      <span className="text-xs font-bold text-slate-700">শব্দ চালু</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-3.5 h-3.5 text-red-500" />
                      <span className="text-xs font-bold text-red-500">শব্দ বন্ধ</span>
                    </>
                  )}
                </button>
              </div>

              {/* Quiz Gift Contest SVG Banner & Rules Link */}
              <div className="pt-2 space-y-2">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleOpenQuizGiftRules}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleOpenQuizGiftRules();
                    }
                  }}
                  className="rounded-[22px] overflow-hidden shadow-md shadow-blue-600/15 border border-blue-200/60 cursor-pointer active:scale-[0.99] transition-transform"
                  aria-label="কুইজ খেলে জিতুন মোবাইল, ওয়াচ এবং এয়ারপড উপহার — নিয়মাবলী দেখুন"
                >
                  <QuizGiftBanner />
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleOpenQuizGiftRules}
                    className="text-[11.5px] sm:text-xs font-bold text-[#0B6AA3] hover:text-[#129AE8] underline underline-offset-4 decoration-blue-300 cursor-pointer transition-colors py-0.5 px-2 active:scale-95"
                  >
                    প্রতিযোগীতার নিয়ম জানতে ক্লিক করুন
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SCREEN: ALL LIVE EXAMS SCREEN                             */}
          {/* ========================================================= */}
          {currentScreen === "all-live-exams" && (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12 text-left">
              <div className="pt-1 pb-1">
                <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight">
                  সকল লাইভ পরীক্ষা (Live Exams)
                </h3>
                <p className="text-xs font-extrabold text-slate-400">
                  চলমান সকল লাইভ পরীক্ষা এবং নিয়মিত পরীক্ষা প্যানেল
                </p>
              </div>

              {isExamsLoading ? (
                <div className="bg-white border border-slate-100/90 rounded-3xl p-6 shadow-2xs space-y-3.5 animate-pulse">
                  <div className="h-4 bg-slate-200/80 rounded-full w-48" />
                  <div className="h-4 bg-slate-200/80 rounded-lg w-3/4" />
                  <div className="h-3.5 bg-slate-200/80 rounded-md w-1/2" />
                </div>
              ) : liveExamsList.length === 0 ? (
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 sm:p-10 text-center space-y-3 shadow-2xs">
                  <div className="w-14 h-14 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto text-2xl font-black">
                    {"\uD83D\uDCE2"}
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-slate-800">
                    এই মুহূর্তে কোনো লাইভ এক্সাম নেই
                  </h3>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-400 max-w-xs mx-auto">
                    নতুন লাইভ এক্সাম চালু হলে তা আপনার ড্যাশবোর্ডে এবং এখানে নোটিফিকেশনের মাধ্যমে সরাসরি আপডেট দেখাবে।
                  </p>
                  <button
                    onClick={() => {
                      setCurrentScreen("rankings");
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#129AE8] hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-xs active:scale-95 transition-all cursor-pointer"
                  >
                    <Trophy className="w-4 h-4 text-amber-300" />
                    <span>Rankings দেখুন</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {liveExamsList.map((currentLive, idx) => {
                    const qCount = currentLive.questions?.length || currentLive.questionCount || 10;
                    const mins = Math.ceil((qCount * 36) / 60);
                    const participantCount = ((currentLive.id.length * 17 + qCount * 3) % 150 + 45);

                    return (
                      <div 
                        key={currentLive.id || idx}
                        onClick={() => {
                          setSelectedLiveExamModal(currentLive);
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className="bg-white border border-slate-200/90 rounded-[5px] overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] relative"
                      >
                        {/* Top Banner Strip: Exam Title in White + Share Button */}
                        <div className="bg-gradient-to-r from-[#129AE8] via-[#0E82C6] to-[#0B6AA3] px-3 py-1.5 sm:px-3.5 sm:py-2 flex items-center justify-between gap-2 text-white shadow-2xs">
                          <h4 className="text-[13px] sm:text-[14.5px] font-black tracking-tight leading-snug text-white line-clamp-2 flex-1 min-w-0 text-left">
                            {currentLive.title}
                          </h4>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareLink({
                                view: "exam",
                                id: currentLive.id,
                                title: currentLive.title,
                                text: `${currentLive.title} - JobMaster লাইভ পরীক্ষায় অংশ নিন!`
                              });
                            }}
                            className="px-2 py-0.5 bg-white/20 hover:bg-white/30 border border-white/40 text-white rounded-lg transition-all active:scale-90 cursor-pointer flex items-center gap-1 text-[10px] font-black shrink-0"
                            title="পরীক্ষা লিংক শেয়ার করুন"
                          >
                            <Share2 className="w-3 h-3" />
                            <span>Share</span>
                          </button>
                        </div>

                        {/* Card Content: Question count, duration, Exam No & Topic kept on All Live Exams */}
                        <div className="px-3 py-2 sm:px-3.5 sm:py-2.5 space-y-1.5">
                          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5 flex-wrap leading-snug">
                            <span>প্রশ্ন {qCount} টি</span>
                            <span className="text-slate-300">•</span>
                            <span>{mins} মিনিট</span>
                            {currentLive.examNumber && currentLive.examNumber.trim() !== "" && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="font-extrabold text-slate-800">
                                  পরীক্ষা নং- {currentLive.examNumber.trim()}
                                </span>
                              </>
                            )}
                            {currentLive.topic && currentLive.topic.trim() !== "" && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="text-slate-600 font-semibold">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {currentLive.topic}
                                </span>
                              </>
                            )}
                          </p>

                          {/* Footer Row: Live Timer & Participant Count */}
                          <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
                            <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100/80">
                              <span className="relative flex h-2 w-2 shrink-0">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                              </span>
                              <span>{formatLiveElapsed(currentLive.startDateTime, currentLive.createdAt, currentLive.endDateTime)}</span>
                            </div>

                            <div className="text-slate-500 text-[11px] font-bold tracking-tight">
                              {getExamParticipantDisplay(currentLive.startDateTime, currentLive.createdAt, examParticipantCounts[currentLive.id] || 0)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Upcoming Exams Section (Max 10 cards across all courses sorted by date) */}
              {!isExamsLoading && upcomingExamsList.length > 0 && (
                <div className="pt-4 space-y-3">
                  <div className="pt-1 pb-0.5 flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-base sm:text-lg text-slate-900 tracking-tight flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-blue-600 shrink-0" />
                        <span>আপকামিং পরীক্ষা ({toBanglaDigits(upcomingExamsList.length)} টি)</span>
                      </h3>
                      <p className="text-xs font-extrabold text-slate-400">
                        সকল কোর্স থেকে তারিখ অনুযায়ী পরবর্তী আসন্ন পরীক্ষাসমূহ
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3.5">
                    {upcomingExamsList.map((upcomingExam, idx) => {
                      const qCount = upcomingExam.questions?.length || upcomingExam.questionCount || 10;
                      const mins = Math.ceil((qCount * 36) / 60);
                      const formattedDate = formatBengaliExamDate(upcomingExam.startDateTime || upcomingExam.examDate);

                      return (
                        <div
                          key={upcomingExam.id || idx}
                          onClick={() => {
                            if (soundEnabled) quizAudio.playClick();
                            handleOpenViewPaper(upcomingExam);
                          }}
                          className="bg-white border border-blue-200/80 rounded-3xl overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] relative"
                        >
                          {/* Top Banner Strip */}
                          <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 px-3.5 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between text-white shadow-2xs">
                            <span className="text-xs font-black tracking-wide flex items-center gap-1.5 truncate max-w-[65%]">
                              <Briefcase className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                              <span className="truncate">{getPaperSubjectDisplayName(upcomingExam)}</span>
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleShareLink({
                                    view: "exam",
                                    id: upcomingExam.id,
                                    title: upcomingExam.title,
                                    text: `${upcomingExam.title} - JobMaster আসন্ন পরীক্ষা (${formattedDate})`
                                  });
                                }}
                                className="px-2 py-0.5 bg-white/20 hover:bg-white/30 border border-white/40 text-white rounded-lg transition-all active:scale-90 cursor-pointer flex items-center gap-1 text-[10px] font-black"
                                title="পরীক্ষা লিংক শেয়ার করুন"
                              >
                                <Share2 className="w-3 h-3" />
                                <span>Share</span>
                              </button>
                              <span className="bg-white/20 border border-white/40 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs flex items-center gap-1 shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0"></span>
                                <span>Upcoming</span>
                              </span>
                            </div>
                          </div>

                          {/* Card Content */}
                          <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-1.5 sm:space-y-2">
                            <div>
                              <h4 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                                {upcomingExam.title}
                              </h4>
                              <p className="text-xs font-bold text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                                <span>প্রশ্ন {qCount} টি</span>
                                <span className="text-slate-300">•</span>
                                <span>{mins} মিনিট</span>
                                {upcomingExam.topic && upcomingExam.topic.trim() !== "" && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-slate-600 font-semibold">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {upcomingExam.topic}
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>

                            {/* Footer Row: Date & View Question Paper Action */}
                            <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs font-extrabold">
                              <div className="flex items-center gap-1.5 text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100/90 min-w-0">
                                <Calendar className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{formattedDate}</span>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (soundEnabled) quizAudio.playClick();
                                  handleOpenViewPaper(upcomingExam);
                                }}
                                className="px-3 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/80 rounded-xl text-[11px] font-black transition-all active:scale-95 cursor-pointer flex items-center gap-1 shrink-0"
                              >
                                <FileText className="w-3 h-3" />
                                <span>প্রশ্নপত্র</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* SCREEN: SMART CUSTOM EXAM (স্মার্ট কাস্টম এক্সাম)        */}
          {/* ========================================================= */}
          {currentScreen === "smart-custom-exam" && (
            <div className="px-1.5 sm:px-2.5 py-4 sm:py-5 space-y-5 animate-fade-in pb-16 text-left">
              {/* Top Heading (Centered) */}
              <div className="space-y-4">
                <h3 className="text-center text-base sm:text-lg font-black text-slate-900 tracking-tight px-1">
                  বিষয় ও প্রশ্ন সিলেক্ট করুন
                </h3>

                {/* Full-Width Stacked Unique Selector Boxes (Orange border from start) */}
                <div className="flex flex-col gap-3 w-full">
                  {/* Subject Box Header Row with Compact Reset Button on Right */}
                  <div className="space-y-1.5">
                    <div className="flex justify-end px-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (soundEnabled) quizAudio.playClick();
                          resetCustomExamSelection();
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-all active:scale-95 cursor-pointer border ${
                          selectedCustomSubject || selectedCustomCount
                            ? "bg-blue-50 hover:bg-blue-100 text-[#129AE8] border-blue-200/80"
                            : "bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200/80"
                        }`}
                      >
                        <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                        <span>রিসেট করুন</span>
                      </button>
                    </div>

                    {/* Box 1: Subject Selector */}
                    <button
                      type="button"
                      onClick={() => openCustomSheet("subject")}
                      className={`w-full px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-2xl border-[1.5px] border-[#129AE8] flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer text-left ${
                        selectedCustomSubject
                          ? "bg-blue-50/85 ring-2 ring-[#129AE8]/15 shadow-[0_6px_18px_-6px_rgba(18, 154, 232,0.28)]"
                          : "bg-white hover:bg-blue-50/40 shadow-[0_6px_16px_-6px_rgba(18, 154, 232,0.18)]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            selectedCustomSubject
                              ? "bg-[#129AE8] text-white shadow-sm shadow-blue-600/25"
                              : "bg-blue-50 text-[#129AE8] border border-blue-200/70"
                          }`}
                        >
                          <BookOpen className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className={`block text-sm sm:text-base font-black leading-snug truncate transition-colors ${
                              selectedCustomSubject ? "text-[#129AE8]" : "text-slate-950"
                            }`}
                          >
                            {selectedCustomSubject ? selectedCustomSubject.bnName : "সাবজেক্ট সিলেক্ট করুন"}
                          </span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-xl bg-[#129AE8] text-white shadow-sm shadow-blue-600/20 flex items-center justify-center shrink-0">
                        <ChevronDown
                          className={`w-4 h-4 stroke-[2.8] transition-transform ${
                            activeCustomSheet === "subject" && isCustomSheetVisible ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                    </button>
                  </div>

                  {/* Box 2: Question Count Selector (Locked until a subject is selected) */}
                  <button
                    type="button"
                    disabled={!selectedCustomSubject}
                    onClick={() => openCustomSheet("count")}
                    className={`w-full px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-2xl border-[1.5px] border-[#129AE8] flex items-center justify-between gap-3 transition-all text-left ${
                      !selectedCustomSubject
                        ? "bg-white/75 opacity-55 cursor-not-allowed shadow-none"
                        : selectedCustomCount
                        ? "bg-blue-50/85 ring-2 ring-[#129AE8]/15 shadow-[0_6px_18px_-6px_rgba(18, 154, 232,0.28)] active:scale-[0.99] cursor-pointer"
                        : "bg-white hover:bg-blue-50/40 shadow-[0_6px_16px_-6px_rgba(18, 154, 232,0.18)] active:scale-[0.99] cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          selectedCustomCount
                            ? "bg-[#129AE8] text-white shadow-sm shadow-blue-600/25"
                            : "bg-blue-50 text-[#129AE8] border border-blue-200/70"
                        }`}
                      >
                        <HelpCircle className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block text-sm sm:text-base font-black leading-snug truncate transition-colors ${
                            selectedCustomCount ? "text-[#129AE8]" : "text-slate-950"
                          }`}
                        >
                          {selectedCustomCount ? `${toBanglaDigits(selectedCustomCount)} টি প্রশ্ন` : "প্রশ্ন সিলেক্ট করুন"}
                        </span>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-xl bg-[#129AE8] text-white shadow-sm shadow-blue-600/20 flex items-center justify-center shrink-0">
                      <ChevronDown
                        className={`w-4 h-4 stroke-[2.8] transition-transform ${
                          activeCustomSheet === "count" && isCustomSheetVisible ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>
                </div>
              </div>

              {/* Clean Center Preview / Selection Summary (Shows subject immediately on select) */}
              {!selectedCustomSubject ? (
                <div className="py-10 sm:py-12 px-4 text-center space-y-4">
                  <div className="w-24 h-24 rounded-[2rem] bg-blue-50 border border-blue-100/90 flex items-center justify-center mx-auto shadow-inner">
                    <div className="w-14 h-14 rounded-2xl bg-[#129AE8] text-white flex items-center justify-center shadow-lg shadow-blue-600/25">
                      <Sparkles className="w-7 h-7 stroke-[2.2]" />
                    </div>
                  </div>
                  <div className="space-y-1.5 max-w-xs mx-auto">
                    <p className="text-sm sm:text-base font-extrabold text-slate-800 leading-snug">
                      উপরের বক্স থেকে সাবজেক্ট ও প্রশ্ন সংখ্যা সিলেক্ট করুন
                    </p>
                    <p className="text-xs font-semibold text-slate-400 leading-relaxed">
                      পছন্দের বিষয় থেকে রেন্ডম প্রশ্নে সাথে সাথেই লাইভ পরীক্ষা দিতে পারবেন।
                    </p>
                  </div>
                </div>
              ) : (() => {
                const effectiveCount = selectedCustomCount
                  ? Math.min(selectedCustomCount, selectedCustomSubject.count)
                  : null;
                const durationMins = effectiveCount ? Math.ceil((effectiveCount * 36) / 60) : null;
                return (
                  <div className="bg-white border border-blue-200/80 rounded-[1.75rem] p-4 sm:p-5 shadow-2xs space-y-3.5 animate-fade-in">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-[10.5px] font-extrabold text-[#129AE8] uppercase tracking-wider block">
                          নির্বাচিত সাবজেক্ট
                        </span>
                        <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug truncate">
                          {selectedCustomSubject.bnName}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCustomSheet("subject")}
                        className="text-[11px] font-extrabold text-[#129AE8] bg-blue-50 hover:bg-blue-100 border border-blue-200/70 px-2.5 py-1 rounded-full shrink-0 cursor-pointer transition-all"
                      >
                        পরিবর্তন
                      </button>
                    </div>

                    {selectedCustomCount && effectiveCount !== null && durationMins !== null ? (
                      <>
                        <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-extrabold text-slate-700">
                          <div className="flex items-center gap-2">
                            <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                            <span>প্রশ্ন: {toBanglaDigits(effectiveCount)} টি</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>মোট মার্ক: {toBanglaDigits(effectiveCount)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            <span>কাট মার্ক: -০.৫০</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Timer className="w-4 h-4 text-purple-500 shrink-0" />
                            <span>সময়: {toBanglaDigits(durationMins)} মিনিট</span>
                          </div>
                        </div>

                        {selectedCustomSubject.count < selectedCustomCount && (
                          <p className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200/70 rounded-xl px-3 py-2 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              এই বিষয়ে সর্বোচ্চ {toBanglaDigits(selectedCustomSubject.count)}টি প্রশ্ন রয়েছে — সবগুলো রেন্ডমভাবে আসবে।
                            </span>
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-2xl text-xs font-bold text-slate-600 flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#129AE8] shrink-0" />
                        <span>এবার উপরের বক্স থেকে প্রশ্ন সংখ্যা সিলেক্ট করুন।</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Shown ONLY if server takes >=450ms (zero artificial delay) */}
              {isCustomExamSlowLoading && (
                <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-[#129AE8] bg-blue-50/90 border border-blue-200/80 rounded-2xl px-3.5 py-2.5 animate-fade-in">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>প্রশ্ন লোড হচ্ছে, একটু অপেক্ষা করুন...</span>
                </div>
              )}

              {/* Primary Direct Exam Start Button */}
              <div className="pt-1">
                <button
                  type="button"
                  disabled={!selectedCustomSubject || !selectedCustomCount || isStartingCustomExam}
                  onClick={() => {
                    if (!selectedCustomSubject || !selectedCustomCount || isStartingCustomExam) return;
                    if (soundEnabled) quizAudio.playClick();
                    handleStartCustomLiveExam();
                  }}
                  className={`w-full py-3.5 sm:py-4 rounded-2xl font-black text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
                    selectedCustomSubject && selectedCustomCount
                      ? "bg-gradient-to-r from-[#129AE8] to-[#0E82C6] hover:from-[#0E82C6] hover:to-[#0B6AA3] text-white shadow-lg shadow-blue-600/25 active:scale-[0.99] cursor-pointer disabled:opacity-80"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {isCustomExamSlowLoading ? (
                    <>
                      <Loader2 className="w-4.5 h-4.5 animate-spin" />
                      <span>প্রশ্ন লোড হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current" />
                      <span>পরীক্ষা দিন</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* SCREEN: WEEKLY MODEL TEST SCREEN (সাপ্তাহিক মডেল টেস্ট)  */}
          {/* ========================================================= */}
          {currentScreen === "daily-quick-test" && (
            <div className="px-1.5 sm:px-2.5 pt-1 sm:pt-1.5 pb-10 animate-fade-in text-left space-y-2.5 sm:space-y-3">
              <CourseExamRoutineView
                courseName="সাপ্তাহিক মডেল টেস্ট"
                courseTitle="সাপ্তাহিক মডেল টেস্ট"
                papers={examPapers.filter(p => {
                  const pCat = (p.categoryType || "").trim().toLowerCase();
                  return pCat === "weekly_model_test";
                })}
                onStartExam={(paper) => {
                  setSelectedLiveExamModal(paper);
                }}
                onSharePaper={(paper) => {
                  handleShareLink({
                    view: "live-exam",
                    id: paper.id,
                    title: paper.title,
                    text: `${paper.title} - JobMaster সাপ্তাহিক মডেল টেস্ট`
                  });
                }}
                onViewLeaderboard={() => {
                  setCurrentScreen("rankings");
                }}
                soundEnabled={soundEnabled}
                quizAudio={quizAudio}
                formatBengaliExamDate={formatBengaliExamDate}
                showRecentArchiveOnEmpty={true}
                showRecentArchiveWhenNoUpcoming={true}
              />
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. SCREEN: COURSES SCREEN                                 */}
          {/* ========================================================= */}
          {currentScreen === "courses" && (
            <HomeCoursesScreen
              coursesViewMode={coursesViewMode}
              filteredCoursesList={filteredCoursesList}
              soundEnabled={soundEnabled}
              setIsQuestionBankActive={setIsQuestionBankActive}
              setIsProSectionActive={setIsProSectionActive}
              setSelectedCourseDetail={setSelectedCourseDetail}
              setActiveExamSection={setActiveExamSection}
              setCourseOriginScreen={setCourseOriginScreen}
              setPreviousScreen={setPreviousScreen}
              setCurrentScreen={setCurrentScreen}
              setLectureSheetHeaderTitle={setLectureSheetHeaderTitle}
              setSelectedPrepSubject={setSelectedPrepSubject}
              setSelectedPrepSubSubject={setSelectedPrepSubSubject}
              setSelectedLevel3Topic={setSelectedLevel3Topic}
            />
          )}

          {/* ========================================================= */}
          {/* PREPARATION HUB ALL SUBJECTS SCREEN                        */}
          {/* ========================================================= */}
          {currentScreen === "prep-all-subjects" && (
            <HomePrepAllSubjectsScreen
              isProSectionActive={isProSectionActive}
              allProSectionData={allProSectionData}
              allPrepSubjectsData={allPrepSubjectsData}
              prepSubjectSearchQuery={prepSubjectSearchQuery}
              soundEnabled={soundEnabled}
              isLoggedIn={isLoggedIn}
              activeSubscription={activeSubscription}
              requireWelcomeLogin={requireWelcomeLogin}
              setLectureSheetHeaderTitle={setLectureSheetHeaderTitle}
              setPreviousScreen={setPreviousScreen}
              setCurrentScreen={setCurrentScreen}
              setSelectedCourseDetail={setSelectedCourseDetail}
              setIsProSectionActive={setIsProSectionActive}
              setIsQuestionBankActive={setIsQuestionBankActive}
              setSelectedPrepSubject={setSelectedPrepSubject}
              setPrepSubjectOrigin={setPrepSubjectOrigin}
              handleOpenSmartCustomExam={handleOpenSmartCustomExam}
              setShowLectureSheetProModal={setShowLectureSheetProModal}
              showShareToast={showShareToast}
            />
          )}

          {/* ========================================================= */}
          {/* DEDICATED AGE CHECKER SCREEN (বয়স যাচাই)                  */}
          {/* ========================================================= */}
          {currentScreen === "age-checker" && (
            <div className="px-1.5 sm:px-2.5 pt-2 sm:pt-3 pb-10 animate-fade-in text-left">
              <AgeCheckerView
                soundEnabled={soundEnabled}
                onClickSound={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
              />
            </div>
          )}

          {/* ========================================================= */}
          {/* DEDICATED LECTURE SHEETS & PDF SECTION SCREENS             */}
          {/* ========================================================= */}
          {(currentScreen === "lecture-sheets" || currentScreen === "pdf-section") && (
            currentScreen === "pdf-section" && !(isLoggedIn && isSubscriptionActive(activeSubscription)) ? (
              <div className="px-4 py-12 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200/80 text-[#129AE8] flex items-center justify-center shadow-2xs">
                  <Lock className="w-7 h-7 stroke-[2.2]" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  PDF সেকশনটি শুধুমাত্র প্রো ইউজারদের জন্য
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xs leading-relaxed">
                  PDF সেকশন দেখতে অনুগ্রহ করে যেকোনো একটি প্যাকেজ কিনুন।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) quizAudio.playClick();
                    setShowLectureSheetProModal(true);
                  }}
                  className="mt-1 px-5 py-2.5 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-sm font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  প্যাকেজ কিনুন
                </button>
              </div>
            ) : (
              <LectureSheetsView
                key={`${currentScreen}-${initialLectureSubjectId || "all"}-${initialLectureSheetId || "none"}`}
                mode={currentScreen === "pdf-section" ? "pdf-section" : "lecture-sheets"}
                isLocked={!(isLoggedIn && isSubscriptionActive(activeSubscription))}
                initialSubjectId={currentScreen === "pdf-section" ? null : initialLectureSubjectId}
                initialSheetId={currentScreen === "pdf-section" ? null : initialLectureSheetId}
                onRequirePackage={() => setShowLectureSheetProModal(true)}
                onClickSound={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
                onTitleChange={setLectureSheetHeaderTitle}
                backHandlerRef={lectureSheetBackRef}
                onNavStateChange={handleLectureNavStateChange}
              />
            )
          )}

          {/* ========================================================= */}
          {/* PREPARATION HUB SUB-SUBJECTS SCREEN                        */}
          {/* ========================================================= */}
          {currentScreen === "prep-sub" && (
            <div className="px-1.5 sm:px-2.5 pt-1 sm:pt-1.5 pb-10 animate-fade-in text-left space-y-2.5 sm:space-y-3">
              {/* Sub-subjects grid */}
              <div className="space-y-2.5 pt-0.5">
                <div className="grid grid-cols-1 gap-2.5 sm:gap-3">
                    {(() => {
                    let subSubjectsList: { id?: string; name: string; sub: string; aliases?: string[]; questions: Question[]; subCategories2?: any[] }[] = [];

                    const selNorm = selectedPrepSubject.trim().toLowerCase();
                    const isQbView =
                      isQuestionBankActive ||
                      (!isProSectionActive && isQuestionBankTarget(selNorm));

                    const searchAliasMap: Record<string, string> = {
                      bangla: "prep-bangla",
                      english: "prep-english",
                      math: "prep-math",
                      science: "prep-science",
                      gk: "prep-gk",
                      ict: "prep-ict"
                    };
                    const aliasedNorm = searchAliasMap[selNorm] || selNorm;

                    if (isQbView) {
                      subSubjectsList = [...qbSubjectsList]
                        .sort((a, b) => (a.serial || 999) - (b.serial || 999))
                        .map(sub => ({
                          id: sub.id,
                          name: sub.name,
                          sub: sub.sub || "বিগত সালের প্রশ্নপত্র ও অনুশীলন",
                          aliases: sub.aliases || [],
                          questions: QUIZ_QUESTIONS,
                          subCategories2: sub.subCategories2 || []
                        }));
                    } else {
                      const dbMatch = prepSubjectsList.find((s: any) => 
                        s.name?.trim().toLowerCase() === selNorm || 
                        (s.bnName && s.bnName.trim().toLowerCase() === selNorm) || 
                        s.id?.trim().toLowerCase() === selNorm ||
                        s.id?.trim().toLowerCase() === aliasedNorm
                      ) || (proSectionList || []).filter((s) => s.id !== "pro-question-bank" && s.name?.trim() !== "প্রশ্ন ব্যাংক").find((s: any) => 
                        s.name?.trim().toLowerCase() === selNorm || 
                        s.id?.trim().toLowerCase() === selNorm
                      ) || (DEFAULT_PRO_SECTION || []).filter((s) => s.id !== "pro-question-bank" && s.name?.trim() !== "প্রশ্ন ব্যাংক").find((s: any) => 
                        s.name?.trim().toLowerCase() === selNorm || 
                        s.id?.trim().toLowerCase() === selNorm
                      );

                      if (dbMatch && dbMatch.subSubjects && dbMatch.subSubjects.length > 0) {
                        subSubjectsList = dbMatch.subSubjects.map(sub => ({
                          id: sub.id,
                          name: sub.name,
                          sub: sub.sub || "অধ্যায় ভিত্তিক প্রস্তুতি",
                          aliases: sub.aliases || [],
                          questions: QUIZ_QUESTIONS,
                          subCategories2: sub.subCategories2 || []
                        }));
                      } else {
                        const DEFAULT_SUB_SUBJECTS_MAP: Record<string, { name: string; sub: string }[]> = {
                          "বাংলা": [
                            { name: "বাংলা সাহিত্য", sub: "প্রাচীন, মধ্য ও আধুনিক যুগ" },
                            { name: "বাংলা ব্যাকরণ", sub: "শব্দ, বাক্য, কারক ও সমাস" }
                          ],
                          "english": [
                            { name: "English Literature", sub: "Authors, Quotations & Periods" },
                            { name: "English Grammar", sub: "Parts of Speech, Tenses & Idioms" }
                          ],
                          "গণিত": [
                            { name: "পাটিগণিত", sub: "ঐকিক নিয়ম, শতকরা ও লাভ-ক্ষতি" },
                            { name: "বীজগণিত", sub: "সূচক, লগারিদম ও সমীকরণ" },
                            { name: "জ্যামিতি", sub: "রেখা, কোণ, ত্রিভুজ ও বৃত্ত" },
                            { name: "ত্রিকোণমিতি", sub: "ত্রিকোণমিতিক অনুপাত ও দূরত্ব-উচ্চতা" }
                          ],
                          "সাধারণ জ্ঞান": [
                            { name: "বাংলাদেশ বিষয়াবলী", sub: "ইতিহাস, সংবিধান ও অর্থনীতি" },
                            { name: "আন্তর্জাতিক বিষয়াবলী", sub: "বৈশ্বিক রাজনীতি, সংস্থা ও চুক্তি" }
                          ],
                          "প্রযুক্তি": [
                            { name: "কম্পিউটার প্রযুক্তি", sub: "হার্ডওয়্যার, সফটওয়্যার ও ডাটাবেস" },
                            { name: "তথ্য প্রযুক্তি & ইন্টারনেট", sub: "নেটওয়ার্কিং, সাইবার সিকিউরিটি ও আইসিটি" }
                          ],
                          "সাধারণ বিজ্ঞান": [
                            { name: "ভৌত বিজ্ঞান", sub: "পদার্থ ও রসায়ন" },
                            { name: "জীববিজ্ঞান", sub: "উদ্ভিদ ও প্রাণী বিজ্ঞান" },
                            { name: "আধুনিক বিজ্ঞান", sub: "মহাকাশ, তথ্য ও দৈনন্দিন বিজ্ঞান" }
                          ],
                          "ভূগোল": [
                            { name: "বাংলাদেশ ও আঞ্চলিক ভূগোল", sub: "ভূ-প্রকৃতি, জলবায়ু ও মানচিত্র" },
                            { name: "পরিবেশ ও দুর্যোগ ব্যবস্থাপনা", sub: "পরিবেশ দূষণ ও প্রাকৃতিক দুর্যোগ" }
                          ],
                          "মানসিক দক্ষতা": [
                            { name: "ভাষাগত ও গাণিতিক যুক্তি", sub: "সিরিজ, কোডিং ও সম্পর্ক" },
                            { name: "স্থানসংক্রান্ত ও স্থানাঙ্ক যুক্তি", sub: "দিক নির্ণয়, দর্পণ প্রতিফলন ও চিত্র" }
                          ],
                          "নৈতিকতা ও সুশাসন": [
                            { name: "মূল্যবোধ ও নৈতিকতা", sub: "মানবিক মূল্যবোধ ও সামাজিক নীতি" },
                            { name: "সুশাসন", sub: "সুশাসনের উপাদান, রাষ্ট্র ও নাগরিক" }
                          ]
                        };

                        const subjKey = Object.keys(DEFAULT_SUB_SUBJECTS_MAP).find(k => 
                          k.toLowerCase() === selectedPrepSubject.toLowerCase() ||
                          selectedPrepSubject.toLowerCase().includes(k.toLowerCase()) ||
                          k.toLowerCase().includes(selectedPrepSubject.toLowerCase())
                        );

                        if (subjKey && DEFAULT_SUB_SUBJECTS_MAP[subjKey]) {
                          subSubjectsList = DEFAULT_SUB_SUBJECTS_MAP[subjKey].map(sub => ({
                            name: sub.name,
                            sub: sub.sub,
                            questions: QUIZ_QUESTIONS,
                            subCategories2: []
                          }));
                        }
                      }
                    }

                    if (subSubjectsList.length === 0) {
                      const targetLow = selectedPrepSubject.trim().toLowerCase();
                      const matchedProObj =
                        !isQbView
                          ? (allProSectionData || []).find(
                              (s: any) =>
                                s.name?.toLowerCase() === targetLow ||
                                s.id?.toLowerCase() === targetLow
                            ) ||
                            (DEFAULT_PRO_SECTION || []).filter((s) => s.id !== "pro-question-bank").find(
                              (s: any) =>
                                s.name?.toLowerCase() === targetLow ||
                                s.id?.toLowerCase() === targetLow
                            )
                          : null;
                      const matchedPrepObj = allPrepSubjectsData.find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === targetLow ||
                          (s.bnName && s.bnName.trim().toLowerCase() === targetLow) ||
                          (s.enName && s.enName.trim().toLowerCase() === targetLow) ||
                          (s.id && s.id.trim().toLowerCase() === targetLow) ||
                          (s.id && s.id.trim().toLowerCase() === aliasedNorm)
                      );

                      const validKeys = new Set<string>(
                        [
                          targetLow,
                          aliasedNorm,
                          matchedProObj?.id?.trim().toLowerCase(),
                          matchedProObj?.name?.trim().toLowerCase(),
                          matchedProObj?.id === "pro-job-solution" ? "job_solution" : "",
                          (matchedPrepObj as any)?.id?.trim().toLowerCase(),
                          matchedPrepObj?.name?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.bnName?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.enName?.trim().toLowerCase()
                        ].filter(Boolean) as string[]
                      );

                      const isQbParent = isQbView || isQuestionBankTarget(targetLow);

                      const matchingPapers = examPapers.filter(p => {
                        const pCat = (p.categoryType || "").trim().toLowerCase();
                        const pCourse = (p.course || "").trim().toLowerCase();
                        if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;

                        if (isQbParent) {
                          if (!isQuestionBankPaper(p)) return false;
                          if (!validKeys.has(pCourse) && pCat !== "question_bank") return false;
                        } else if (isCurrentSubjectProFeature) {
                          if (isQuestionBankPaper(p) || pCat !== "pro_feature") return false;
                          if (!validKeys.has(pCourse)) return false;
                        } else {
                          if (isQuestionBankPaper(p) || pCat !== "prep_hub") return false;
                          if (!validKeys.has(pCourse)) return false;
                        }

                        const rawSub = (p.subSubject || "").trim().toLowerCase();
                        const hasSpecificSubSubject =
                          rawSub !== "" &&
                          rawSub !== "none" &&
                          rawSub !== "all" &&
                          rawSub !== "all subjects" &&
                          !validKeys.has(rawSub);
                        if (hasSpecificSubSubject) return false;

                        return true;
                      });

                      if (isQbParent) {
                        const qbSorted = sortQuestionBankPapers(matchingPapers);
                        if (qbSorted.length === 0) {
                          return (
                            <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                              <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                                <Database className="w-6 h-6" />
                              </div>
                              <h3 className="text-sm sm:text-base font-black text-slate-800">
                                {selectedPrepSubject}
                              </h3>
                              <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                                এই সেকশনে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-3">
                            {qbSorted.map((paper) => {
                              const qCount = paper.questionCount || paper.questions?.length || 0;
                              const durationMins = Math.max(1, Math.round((paper.totalDurationSeconds || qCount * 36) / 60));
                              const dateInfo = parseQuestionBankDateInfo(paper);
                              const displayDate = dateInfo.year > 0
                                ? formatQuestionBankDisplayDate(dateInfo.year, dateInfo.month > 0 ? dateInfo.month : undefined)
                                : (paper.examDate || "");

                                return (
                                  <div
                                    key={paper.id}
                                    onClick={() => handleOpenViewPaper(paper)}
                                    className="bg-white border-[1.5px] border-blue-300/85 hover:border-[#129AE8] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(18, 154, 232,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(18, 154, 232,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                                  >
                                    <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#129AE8] transition-colors">
                                      <MathRenderer content={paper.title} />
                                    </h4>

                                    <div className="flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap">
                                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                        <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-blue-300/90 bg-blue-50/70 text-[#129AE8] text-[11px] sm:text-xs font-black whitespace-nowrap">
                                          <Clock className="w-3 h-3 shrink-0" />
                                          <span>{toBanglaDigits(durationMins)} মিনিট</span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                          <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                                        </span>
                                      </div>

                                      {displayDate && (
                                        <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-500 min-w-0">
                                          <Calendar className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                                          <span className="truncate whitespace-nowrap">{displayDate}</span>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                            })}
                          </div>
                        );
                      }

                      if (isCurrentSubjectProFeature) {
                        const proSorted = sortExamPapersForDisplay(matchingPapers);
                        if (proSorted.length === 0) {
                          return (
                            <div className="bg-white border border-purple-100/90 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                              <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto">
                                <Sparkles className="w-6 h-6" />
                              </div>
                              <h3 className="text-sm sm:text-base font-black text-slate-800">
                                {selectedPrepSubject}
                              </h3>
                              <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                                এই প্রো ফিচার সেকশনের বিশেষ কনটেন্ট ও প্রশ্নপত্র শীঘ্রই যুক্ত করা হবে।
                              </p>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-3">
                            {proSorted.map((paper) => {
                              const qCount = paper.questionCount || paper.questions?.length || 10;
                              const durationMins = Math.ceil((paper.totalDurationSeconds || qCount * 36) / 60);
                              return (
                                <div key={paper.id} className="bg-white border border-purple-100/90 hover:border-purple-300 rounded-[2rem] p-4 sm:p-5 shadow-2xs space-y-3 transition-all text-left">
                                  <div className="space-y-1">
                                    <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                                      <MathRenderer content={paper.title} />
                                    </h4>
                                    <p className="text-xs font-bold text-slate-500 flex items-center gap-2 flex-wrap">
                                      <span>প্রশ্ন: {qCount} টি</span>
                                      <span className="text-slate-300">•</span>
                                      <span>সময়: {durationMins} মিনিট</span>
                                      {paper.topic && paper.topic.trim() !== "" && (
                                        <>
                                          <span className="text-slate-300">•</span>
                                          <span className="text-slate-600 font-semibold">
                                            <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                          </span>
                                        </>
                                      )}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedLiveExamModal(paper);
                                        if (soundEnabled) quizAudio.playClick();
                                      }}
                                      className="flex-1 py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl sm:rounded-2xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                                    >
                                      📝 পরীক্ষা / অনুশীলন করুন
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenViewPaper(paper)}
                                      className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl sm:rounded-2xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                                    >
                                      📄 প্রশ্নপত্র
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      }

                      const prepRootSorted = [...matchingPapers].sort((a, b) => {
                        const tA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                        const tB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                        return tB - tA;
                      });

                      if (prepRootSorted.length === 0) {
                        return (
                          <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                            <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                              <BookOpen className="w-6 h-6" />
                            </div>
                            <h3 className="text-sm sm:text-base font-black text-slate-800">
                              {selectedPrepSubject}
                            </h3>
                            <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                              এই সেকশনে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-3">
                          {prepRootSorted.map((paper) => {
                            const qCount = paper.questionCount || paper.questions?.length || 0;
                            return (
                              <div
                                key={paper.id}
                                onClick={() => handleOpenViewPaper(paper)}
                                className="bg-white border-[1.5px] border-blue-300/85 hover:border-[#129AE8] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(18, 154, 232,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(18, 154, 232,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                              >
                                <div className="space-y-1">
                                  <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#129AE8] transition-colors">
                                    <MathRenderer content={paper.title} />
                                  </h4>
                                  {paper.topic && paper.topic.trim() !== "" && (
                                    <p className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-snug">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                    <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                                  </span>

                                  <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (soundEnabled) quizAudio.playClick();
                                        handleOpenTakeExam(paper);
                                      }}
                                      className="px-3 py-1.5 bg-[#129AE8] hover:bg-blue-700 text-white rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer shadow-xs"
                                    >
                                      📝 পরীক্ষা দিন
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (soundEnabled) quizAudio.playClick();
                                        handleOpenViewPaper(paper);
                                      }}
                                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer"
                                    >
                                      📄 প্রশ্নপত্র
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    }

                    return subSubjectsList.map((sub, idx) => {
                      // Calculate count of specific exam papers for badge (strict parent & sub-subject match)
                      const selectedNorm = selectedPrepSubject.trim().toLowerCase();
                      const matchedProObj =
                        !isQbView
                          ? (allProSectionData || []).find(
                              (s: any) =>
                                s.name?.trim().toLowerCase() === selectedNorm ||
                                s.id?.trim().toLowerCase() === selectedNorm
                            ) ||
                            (DEFAULT_PRO_SECTION || []).filter((s) => s.id !== "pro-question-bank").find(
                              (s: any) =>
                                s.name?.trim().toLowerCase() === selectedNorm ||
                                s.id?.trim().toLowerCase() === selectedNorm
                            )
                          : null;
                      const matchedPrepObj = allPrepSubjectsData.find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          (s.bnName && s.bnName.trim().toLowerCase() === selectedNorm) ||
                          (s.enName && s.enName.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === aliasedNorm)
                      );
                      const validParentKeys = new Set<string>(
                        [
                          selectedNorm,
                          aliasedNorm,
                          matchedProObj?.id?.trim().toLowerCase(),
                          matchedProObj?.name?.trim().toLowerCase(),
                          matchedProObj?.id === "pro-job-solution" ? "job_solution" : "",
                          (matchedPrepObj as any)?.id?.trim().toLowerCase(),
                          matchedPrepObj?.name?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.bnName?.trim().toLowerCase(),
                          (matchedPrepObj as any)?.enName?.trim().toLowerCase()
                        ].filter(Boolean) as string[]
                      );
                      const validSubKeys = collectSubSubjectMatchKeys(sub);

                      const isQbParent = isQbView || isQuestionBankTarget(selectedNorm);

                      const specificPapersCount = examPapers.filter(p => {
                        const pCat = (p.categoryType || "").trim().toLowerCase();
                        const pCourse = (p.course || "").trim().toLowerCase();
                        if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;

                        if (isQbParent) {
                          if (!isQuestionBankPaper(p)) return false;
                        } else if (isCurrentSubjectProFeature) {
                          if (isQuestionBankPaper(p) || pCat !== "pro_feature") return false;
                          if (!validParentKeys.has(pCourse)) return false;
                        } else {
                          if (isQuestionBankPaper(p) || pCat !== "prep_hub") return false;
                          if (!validParentKeys.has(pCourse)) return false;
                        }

                        const rawSub = (p.subSubject || "").trim().toLowerCase();
                        const effectiveSub =
                          rawSub && rawSub !== "none" && rawSub !== "all" && rawSub !== "all subjects"
                            ? rawSub
                            : (p.subject || "").trim().toLowerCase();
                        if (!effectiveSub || effectiveSub === "all subjects" || effectiveSub === "all" || effectiveSub === "none") return false;

                        return validSubKeys.has(effectiveSub);
                      }).length;

                      return (
                        <div 
                          key={idx}
                          onClick={() => {
                            setSelectedPrepSubSubject(sub);
                            setSelectedLevel3Topic(null);
                            setSelectedPrepExamTypeFilter(null);
                            setActiveExamSection(null);
                            setPreviousScreen("prep-sub");
                            setCurrentScreen("prep-sub-detail");
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className="bg-white border border-slate-100 hover:border-[#129AE8]/40 rounded-[2rem] p-4.5 shadow-xs cursor-pointer hover:shadow-md transition-all active:scale-[0.98] group space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 bg-blue-50 text-blue-700 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-[#129AE8] group-hover:text-white transition-colors">
                                <BookOpen className="w-5.5 h-5.5 stroke-[2.2px]" />
                              </div>
                              <div className="text-left space-y-0.5 truncate">
                                <h5 className="text-base sm:text-lg font-black text-slate-800 leading-snug group-hover:text-[#129AE8] transition-colors truncate">
                                  {sub.name}
                                </h5>
                                <p className="text-[10px] font-bold text-slate-400 truncate">{sub.sub}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              {specificPapersCount > 0 ? (
                                <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                                  {specificPapersCount}টি প্রশ্নপত্র
                                </span>
                              ) : (
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-400">
                                  ভেতরে দেখুন
                                </span>
                              )}
                              <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-blue-50 group-hover:text-[#129AE8] flex items-center justify-center text-slate-400 transition-colors">
                                <ChevronRight className="w-4 h-4 stroke-[2.5px]" />
                              </div>
                            </div>
                          </div>

                          {/* Level 3 Sub-Categories / Topics Badges */}
                          {sub.subCategories2 && sub.subCategories2.length > 0 && (
                            <div className="pt-2 border-t border-slate-100/80 flex flex-wrap items-center gap-1.5 text-left">
                              <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200/80 px-2 py-0.5 rounded-lg shrink-0">
                                {"\uD83C\uDFF7"}️ লেভেল ৩ ({sub.subCategories2.length}টি টপিক):
                              </span>
                              {sub.subCategories2.map((s2: any, s2Idx: number) => (
                                <span key={s2Idx} className="text-[10px] font-bold text-slate-700 bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded-lg">
                                  {"\uD83D\uDD39"} {s2.name}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* PREPARATION HUB SUB-SUBJECT DETAIL SCREEN (Requirement 2, 3, 4) */}
          {/* ========================================================= */}
          {currentScreen === "prep-sub-detail" && selectedPrepSubSubject && (
            <div className="px-1.5 sm:px-2.5 pt-1.5 sm:pt-2 pb-10 animate-fade-in text-left space-y-2.5 sm:space-y-3">
              {/* Full Sub-Subject Title Banner Card (matches login banner style) */}
              <div className="w-full bg-gradient-to-r from-[#129AE8] via-[#0E82C6] to-[#0B6AA3] rounded-xl sm:rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-center text-center shadow-sm shadow-blue-600/20">
                <h2 className="text-white font-bold text-[13.5px] min-[380px]:text-[14.5px] sm:text-base leading-snug break-words">
                  {selectedPrepSubSubject.name}
                </h2>
              </div>

              {/* Level 3 Topics / Sub-categories Bar */}
              {selectedPrepSubSubject.subCategories2 && selectedPrepSubSubject.subCategories2.length > 0 && (
                <div className="bg-white border border-slate-200/90 rounded-[2rem] p-4.5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h5 className="text-xs sm:text-sm font-black text-slate-800 flex items-center gap-1.5">
                      <span>{"\uD83C\uDFF7"}️</span>
                      <span>লেভেল ৩ সাব-ক্যাটাগরি ও টপিকসমূহ:</span>
                    </h5>
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                      {selectedPrepSubSubject.subCategories2.length}টি টপিক
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <button
                      onClick={() => setSelectedLevel3Topic(null)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                        !selectedLevel3Topic
                          ? "bg-[#129AE8] text-white shadow-xs"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      সকল টপিক ({selectedPrepSubSubject.subCategories2.length})
                    </button>
                    {selectedPrepSubSubject.subCategories2.map((sub2: any, sub2Idx: number) => {
                      const isSelected = selectedLevel3Topic === sub2.name;
                      return (
                        <button
                          key={sub2.id || sub2Idx}
                          onClick={() => setSelectedLevel3Topic(isSelected ? null : sub2.name)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                            isSelected
                              ? "bg-purple-600 text-white shadow-xs"
                              : "bg-purple-50 text-purple-800 border border-purple-200/80 hover:bg-purple-100"
                          }`}
                        >
                          <span>{"\uD83D\uDD39"}</span>
                          <span>{sub2.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Routine, Archive, and Results Tabs View (Strictly isolated per subject & sub-subject) */}
              {(() => {
                const isCourseOrigin = Boolean(selectedCourseDetail);
                const selectedNorm = selectedPrepSubject.trim().toLowerCase();
                const searchAliasMap: Record<string, string> = {
                  bangla: "prep-bangla",
                  english: "prep-english",
                  math: "prep-math",
                  science: "prep-science",
                  gk: "prep-gk",
                  ict: "prep-ict"
                };
                const aliasedNorm = searchAliasMap[selectedNorm] || selectedNorm;

                const isQbSubView =
                  !isCourseOrigin &&
                  (isQuestionBankActive || isQuestionBankTarget(selectedNorm));

                const matchedProObj =
                  !isCourseOrigin && !isQbSubView && isCurrentSubjectProFeature
                    ? (allProSectionData || []).find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          s.id?.trim().toLowerCase() === selectedNorm
                      ) ||
                      (DEFAULT_PRO_SECTION || []).filter((s) => s.id !== "pro-question-bank").find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          s.id?.trim().toLowerCase() === selectedNorm
                      )
                    : null;

                const matchedPrepObj =
                  !isCourseOrigin && !isQbSubView && !isCurrentSubjectProFeature
                    ? allPrepSubjectsData.find(
                        (s: any) =>
                          s.name?.trim().toLowerCase() === selectedNorm ||
                          (s.bnName && s.bnName.trim().toLowerCase() === selectedNorm) ||
                          (s.enName && s.enName.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === selectedNorm) ||
                          (s.id && s.id.trim().toLowerCase() === aliasedNorm)
                      )
                    : null;

                const validCourseKeys = new Set<string>(
                  (isCourseOrigin && selectedCourseDetail
                    ? [
                        selectedCourseDetail.id?.trim().toLowerCase(),
                        selectedCourseDetail.name?.trim().toLowerCase(),
                        selectedCourseDetail.title?.trim().toLowerCase(),
                        selectedNorm
                      ]
                    : isQbSubView
                    ? [
                        "question_bank",
                        "question-bank",
                        "pro-question-bank",
                        "প্রশ্ন ব্যাংক",
                        selectedNorm
                      ]
                    : isCurrentSubjectProFeature
                    ? [
                        selectedNorm,
                        matchedProObj?.id?.trim().toLowerCase(),
                        matchedProObj?.name?.trim().toLowerCase(),
                        matchedProObj?.id === "pro-job-solution" ? "job_solution" : ""
                      ]
                    : [
                        selectedNorm,
                        aliasedNorm,
                        (matchedPrepObj as any)?.id?.trim().toLowerCase(),
                        matchedPrepObj?.name?.trim().toLowerCase(),
                        (matchedPrepObj as any)?.bnName?.trim().toLowerCase(),
                        (matchedPrepObj as any)?.enName?.trim().toLowerCase()
                      ]
                  ).filter(Boolean) as string[]
                );

                const validSubKeys = collectSubSubjectMatchKeys(selectedPrepSubSubject);

                const subPapers = examPapers.filter(paper => {
                  const pCat = (paper.categoryType || "").trim().toLowerCase();
                  const pCourse = (paper.course || "").trim().toLowerCase();
                  if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;

                  if (isCourseOrigin) {
                    if (isQuestionBankPaper(paper) || pCat === "prep_hub" || pCat === "pro_feature" || pCat === "weekly_model_test") return false;
                    if (!validCourseKeys.has(pCourse)) return false;
                  } else if (isQbSubView) {
                    if (!isQuestionBankPaper(paper)) return false;
                  } else if (isCurrentSubjectProFeature) {
                    if (isQuestionBankPaper(paper) || pCat !== "pro_feature") return false;
                    if (!validCourseKeys.has(pCourse)) return false;
                  } else {
                    if (isQuestionBankPaper(paper) || pCat !== "prep_hub") return false;
                    if (!validCourseKeys.has(pCourse)) return false;
                  }

                  const rawSub = (paper.subSubject || "").trim().toLowerCase();
                  const rawSubject = (paper.subject || "").trim().toLowerCase();
                  const cleanSub =
                    rawSub && rawSub !== "none" && rawSub !== "all" && rawSub !== "all subjects"
                      ? rawSub
                      : "";
                  const effectiveSub =
                    cleanSub ||
                    (rawSubject && rawSubject !== "none" && rawSubject !== "all" && rawSubject !== "all subjects"
                      ? rawSubject
                      : "");

                  if (!effectiveSub || !validSubKeys.has(effectiveSub)) return false;

                  if (selectedLevel3Topic) {
                    const normTopic = selectedLevel3Topic.trim().toLowerCase();
                    const matchedLevel3 = (selectedPrepSubSubject.subCategories2 || []).find(
                      (s2: any) => (s2?.name || "").trim().toLowerCase() === normTopic
                    );
                    const level3Keys = [
                      normTopic,
                      (matchedLevel3?.id || "").trim().toLowerCase(),
                      ...((matchedLevel3?.aliases || []).map((a: string) => (a || "").trim().toLowerCase()))
                    ].filter(Boolean);
                    const pTopic = (paper.topic || "").toLowerCase();
                    const pTitle = (paper.title || "").toLowerCase();
                    return level3Keys.some(
                      (k) => effectiveSub === k || pTopic.includes(k) || pTitle.includes(k)
                    );
                  }

                  return true;
                });

                if (isQbSubView) {
                  const qbSubSorted = sortQuestionBankPapers(subPapers);
                  if (qbSubSorted.length === 0) {
                    return (
                      <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                          <Database className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-800">
                          {selectedPrepSubSubject.name}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                          এই সাব-সাবজেক্টে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {qbSubSorted.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        const durationMins = Math.max(
                          1,
                          Math.round((paper.totalDurationSeconds || qCount * 36) / 60)
                        );
                        const dateInfo = parseQuestionBankDateInfo(paper);
                        const displayDate = dateInfo.year > 0
                          ? formatQuestionBankDisplayDate(
                              dateInfo.year,
                              dateInfo.month > 0 ? dateInfo.month : undefined
                            )
                          : (paper.examDate || "");

                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleOpenViewPaper(paper)}
                            className="bg-white border-[1.5px] border-blue-300/85 hover:border-[#129AE8] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(18, 154, 232,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(18, 154, 232,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                          >
                            {/* Top Row: Title */}
                            <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#129AE8] transition-colors">
                              <MathRenderer content={paper.title} />
                            </h4>

                            {/* Middle Row: Duration, Question Count, and Month Year on one single line */}
                            <div className="flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap">
                              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-blue-300/90 bg-blue-50/70 text-[#129AE8] text-[11px] sm:text-xs font-black whitespace-nowrap">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span>{toBanglaDigits(durationMins)} মিনিট</span>
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                  <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                                </span>
                              </div>

                              {displayDate && (
                                <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-500 min-w-0">
                                  <Calendar className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                                  <span className="truncate whitespace-nowrap">{displayDate}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                if (!isCourseOrigin && isCurrentSubjectProFeature) {
                  const proSubSorted = sortExamPapersForDisplay(subPapers);
                  if (proSubSorted.length === 0) {
                    return (
                      <div className="bg-white border border-purple-100/90 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-800">
                          {selectedPrepSubSubject.name}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                          এই প্রো ফিচার সেকশনের বিশেষ কনটেন্ট ও প্রশ্নপত্র শীঘ্রই যুক্ত করা হবে।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {proSubSorted.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 10;
                        const durationMins = Math.ceil((paper.totalDurationSeconds || qCount * 36) / 60);
                        return (
                          <div key={paper.id} className="bg-white border border-purple-100/90 hover:border-purple-300 rounded-[2rem] p-4 sm:p-5 shadow-2xs space-y-3 transition-all text-left">
                            <div className="space-y-1">
                              <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                                <MathRenderer content={paper.title} />
                              </h4>
                              <p className="text-xs font-bold text-slate-500 flex items-center gap-2 flex-wrap">
                                <span>প্রশ্ন: {qCount} টি</span>
                                <span className="text-slate-300">•</span>
                                <span>সময়: {durationMins} মিনিট</span>
                                {paper.topic && paper.topic.trim() !== "" && (
                                  <>
                                    <span className="text-slate-300">•</span>
                                    <span className="text-slate-600 font-semibold">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                    </span>
                                  </>
                                )}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 pt-1 border-t border-slate-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLiveExamModal(paper);
                                  if (soundEnabled) quizAudio.playClick();
                                }}
                                className="flex-1 py-2.5 px-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl sm:rounded-2xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                              >
                                📝 পরীক্ষা / অনুশীলন করুন
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenViewPaper(paper)}
                                className="py-2.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl sm:rounded-2xl text-xs font-black transition-all active:scale-95 cursor-pointer"
                              >
                                📄 প্রশ্নপত্র
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                if (!isCourseOrigin && !isCurrentSubjectProFeature && !isQbSubView) {
                  const prepSubSorted = [...subPapers].sort((a, b) => {
                    const tA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                    const tB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                    return tB - tA;
                  });

                  if (prepSubSorted.length === 0) {
                    return (
                      <div className="bg-white border border-blue-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                          <BookOpen className="w-6 h-6" />
                        </div>
                        <h3 className="text-sm sm:text-base font-black text-slate-800">
                          {selectedPrepSubSubject.name}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                          এই সাব-সাবজেক্টে এখনো কোনো প্রশ্নপত্র যুক্ত করা হয়নি।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {prepSubSorted.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleOpenViewPaper(paper)}
                            className="bg-white border-[1.5px] border-blue-300/85 hover:border-[#129AE8] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(18, 154, 232,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(18, 154, 232,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                          >
                            <div className="space-y-1">
                              <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#129AE8] transition-colors">
                                <MathRenderer content={paper.title} />
                              </h4>
                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                              </span>

                              <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (soundEnabled) quizAudio.playClick();
                                    handleOpenTakeExam(paper);
                                  }}
                                  className="px-3 py-1.5 bg-[#129AE8] hover:bg-blue-700 text-white rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer shadow-xs"
                                >
                                  📝 পরীক্ষা দিন
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (soundEnabled) quizAudio.playClick();
                                    handleOpenViewPaper(paper);
                                  }}
                                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer"
                                >
                                  📄 প্রশ্নপত্র
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                }

                if (subPapers.length === 0 && isExamsLoading) {
                  return (
                    <div className="bg-white border border-blue-100 rounded-3xl p-8 text-center space-y-3 shadow-2xs">
                      <div className="w-11 h-11 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center mx-auto">
                        <Loader2 className="w-5 h-5 animate-spin" />
                      </div>
                      <h3 className="text-sm font-black text-slate-800">
                        পরীক্ষাগুলো লোড হচ্ছে...
                      </h3>
                      <p className="text-xs font-semibold text-slate-400">
                        অনুগ্রহ করে একটু অপেক্ষা করুন।
                      </p>
                    </div>
                  );
                }

                return (
                  <CourseExamRoutineView
                    key={`detail-${selectedCourseDetail?.id || selectedPrepSubject}-${selectedPrepSubSubject.id || selectedPrepSubSubject.name}`}
                    courseName={selectedPrepSubject}
                    subSubjectName={selectedPrepSubSubject.name}
                    papers={subPapers}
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
                    showRecentArchiveOnEmpty={true}
                  />
                );
              })()}
            </div>
          )}

          {/* ========================================================= */}
          {/* COURSE DETAIL SCREEN                                      */}
          {/* ========================================================= */}
          {currentScreen === "course-detail" && selectedCourseDetail && (() => {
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
          })()}

          {/* ========================================================= */}
          {/* 4. SCREEN: ROUTINE & STUDY PLANNER                        */}
          {/* ========================================================= */}
          {currentScreen === "routine" && (
            <HomeRoutineScreen
              routineTasks={routineTasks}
              completedRoutineCount={completedRoutineCount}
              routinePercentage={routinePercentage}
              newRoutineText={newRoutineText}
              setNewRoutineText={setNewRoutineText}
              newRoutineCategory={newRoutineCategory}
              setNewRoutineCategory={setNewRoutineCategory}
              handleAddRoutine={handleAddRoutine}
              handleToggleRoutine={handleToggleRoutine}
              handleDeleteRoutine={handleDeleteRoutine}
            />
          )}

          {/* ========================================================= */}
          {/* 5. SCREEN: TEST CENTER / CHOOSE MOCK                      */}
          {/* ========================================================= */}
          {currentScreen === "tests" && (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in">
              <div className="space-y-1">
                <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">Exam Results & Tests</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your last exam performance & mock test bank</p>
              </div>

              {/* Last Exam Results Section */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-base text-[#1E293B] tracking-tight flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-blue-600" />
                    Last Exam Results
                  </h3>
                  {takenTests.length > 0 && (
                    <button 
                      onClick={handleClearTestHistory}
                      className="text-[10px] font-bold text-[#64748B] hover:text-red-500 hover:underline flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Clear History
                    </button>
                  )}
                </div>

                {takenTests.length === 0 ? (
                  <div className="bg-white border border-slate-100 rounded-3xl p-5 text-center text-slate-400 text-xs">
                    No exam results yet. Complete a quiz to see your score here!
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {takenTests.map((test) => (
                      <div 
                        key={test.id}
                        className="bg-white border border-slate-100 rounded-3xl p-4 flex items-center justify-between shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#EDF7FD] rounded-xl flex items-center justify-center text-blue-700 shrink-0">
                            <FileText className="w-5 h-5 stroke-[2px]" />
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-[#334155] leading-snug">
                              {test.name}
                            </h4>
                            <p className="text-[10px] font-bold text-[#94A3B8] mt-0.5">
                              Score: {test.score}/{test.total} • {test.time}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-extrabold text-green-600">
                            {test.percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Main test center banner */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2rem] p-5 text-white shadow-sm flex items-center justify-between relative overflow-hidden">
                <div className="space-y-1 relative z-10 max-w-[180px]">
                  <span className="text-[8px] font-extrabold bg-white/20 px-2.5 py-0.5 rounded-full tracking-wider uppercase">FEATURED TEST</span>
                  <h4 className="text-sm font-black leading-snug">45th BCS International Affairs</h4>
                  <p className="text-[10px] text-white/80 leading-snug font-medium">Full set with 31 mock questions from database.</p>
                </div>
                
                <div className="flex items-center gap-2 relative z-10">
                  <button 
                    onClick={() => {
                      handleShareLink({
                        view: "quiz",
                        id: "45th BCS International Affairs",
                        title: "45th BCS International Affairs Mock Test",
                        text: "JobMaster এ 45th BCS International Affairs মক টেস্ট দিন!"
                      });
                    }}
                    className="px-3 py-1.5 bg-white/20 hover:bg-white/30 border border-white/40 text-white rounded-xl transition-all active:scale-90 cursor-pointer flex items-center gap-1.5 text-xs font-black"
                    title="টেস্ট লিংক শেয়ার করুন"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                  <button 
                    onClick={() => startQuizFlow("General Quiz Game", "45th BCS International Affairs", isUsingFallback ? QUIZ_QUESTIONS : questions)}
                    className="bg-white hover:bg-slate-50 text-blue-600 font-extrabold text-[10px] px-4.5 py-3 rounded-xl shadow cursor-pointer"
                  >
                    Launch Quiz
                  </button>
                </div>

                <div className="absolute top-[-30px] right-[-30px] w-28 h-28 bg-white/10 rounded-full blur-xl pointer-events-none" />
              </div>

              {/* Grid lists of other subject exams */}
              <div className="space-y-3">
                <span className="text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider">Choose Question bank</span>
                
                <div className="space-y-3">
                  
                  {/* Test choice 1: Daily GK Challenge */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-700 shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">General Knowledge Daily Challenge</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">31 Questions • GK & Bangladesh Studies</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Daily Challenge",
                            title: "General Knowledge Daily Challenge",
                            text: "JobMaster Daily GK Challenge এ অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-600 hover:text-blue-700 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("General Quiz Game", "Daily Challenge", QUIZ_QUESTIONS)}
                        className="p-2 hover:bg-blue-50 text-blue-700 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                  {/* Test choice 2: Quantitative Aptitude */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                        <Calculator className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">Mathematics Practice Series #12</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">3 Questions • Equations & Geometry</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Mathematics",
                            title: "Mathematics Practice Series #12",
                            text: "JobMaster গণিত প্র্যাকটিস টেস্টে অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-blue-50 border border-slate-200 text-slate-600 hover:text-blue-600 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("Mathematics practice #12", "Equations & Geometry", MATH_QUESTIONS)}
                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                  {/* Test choice 3: Bangla & English Literature */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600 shrink-0">
                        <BookOpen className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">Bangla & English Literature Mock</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">6 Questions • Grammar & authors</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Bangla",
                            title: "Bangla & English Literature Mock",
                            text: "JobMaster বাংলা ও ইংরেজি লিটারেচার মক টেস্টে অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-purple-50 border border-slate-200 text-slate-600 hover:text-purple-600 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("Bangla & English Mastery", "Grammar & Authors", [...BANGLA_QUESTIONS, ...ENGLISH_QUESTIONS])}
                        className="p-2 hover:bg-purple-50 text-purple-600 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                  {/* Test choice 4: General Science */}
                  <div className="bg-white border border-slate-100 rounded-[1.5rem] p-4 flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-snug">General Science Mock</h4>
                        <p className="text-[9px] font-bold text-slate-400 mt-0.5">5 Questions • Anatomy & Environment</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => {
                          handleShareLink({
                            view: "quiz",
                            id: "Science",
                            title: "General Science Mock Test",
                            text: "JobMaster সাধারণ বিজ্ঞান মক টেস্টে অংশ নিন!"
                          });
                        }}
                        className="px-2.5 py-1 bg-slate-50 hover:bg-green-50 border border-slate-200 text-slate-600 hover:text-green-600 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("General Science Mock", "Anatomy & Climate", SCIENCE_QUESTIONS)}
                        className="p-2 hover:bg-green-50 text-green-600 rounded-lg active:scale-90 transition-all cursor-pointer"
                        title="শুরু করুন"
                      >
                        <Play className="w-4 h-4 fill-current" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* JOB CIRCULARS ("চাকরির বিজ্ঞপ্তি") SCREEN                   */}
          {/* ========================================================= */}
          {currentScreen === "job-circulars" && (
            <div className="px-1.5 sm:px-2.5 py-2.5 sm:py-4 space-y-3.5 animate-fade-in pb-16 text-left">
              {(() => {
                const activeCats = [...jobCircularCategories]
                  .filter((c) => c.active !== false)
                  .sort((a, b) => (a.serial || 99) - (b.serial || 99));

                const activeCategoryObj = activeCats.find((c) => c.id === selectedCircularCategoryId) || null;
                const query = circularSearchQuery.trim().toLowerCase();

                const visiblePosts = [...jobCircularPosts]
                  .filter((post) => post.active !== false && !isCircularAutoExpired(post))
                  .filter((post) => postMatchesCircularCategory(post, selectedCircularCategoryId))
                  .filter((post) => {
                    if (!query) return true;
                    return (
                      post.title.toLowerCase().includes(query) ||
                      (post.organization || "").toLowerCase().includes(query) ||
                      (post.description || "").toLowerCase().includes(query)
                    );
                  })
                  .sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0));

                const activeDetailPost = selectedCircularPost
                  ? jobCircularPosts.find((p) => p.id === selectedCircularPost.id) || selectedCircularPost
                  : null;

                if (activeDetailPost) {
                  const detailCatNames = getCircularPostCategoryIds(activeDetailPost)
                    .map((cid) => jobCircularCategories.find((c) => c.id === cid)?.name)
                    .filter((name): name is string => Boolean(name));
                  const mediaUrl = (activeDetailPost.fileUrl || "").trim() ||
                    ((activeDetailPost.applyUrl || "").includes("drive.google.com") || /\.(pdf|png|jpe?g|webp)(\?|$)/i.test(activeDetailPost.applyUrl || "")
                      ? (activeDetailPost.applyUrl || "").trim()
                      : "");
                  const fileType = detectCircularFileType(mediaUrl || activeDetailPost.applyUrl, activeDetailPost.fileType);
                  const previewSrc = mediaUrl ? getCircularPreviewUrl(mediaUrl, fileType) : "";
                  const downloadHref = mediaUrl ? getCircularDownloadUrl(mediaUrl, activeDetailPost.title, fileType) : "";

                  return (
                    <div className="space-y-3.5 animate-fade-in">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            shouldRestoreNextScrollRef.current = true;
                            setSelectedCircularPost(null);
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-blue-200 text-[#129AE8] hover:bg-blue-50 text-xs font-extrabold cursor-pointer shadow-2xs transition-colors"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>তালিকায় ফিরে যান</span>
                        </button>
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {(detailCatNames.length > 0 ? detailCatNames : ["নিয়োগ বিজ্ঞপ্তি"]).map((cName) => (
                            <span
                              key={cName}
                              className="text-[11px] font-black text-[#129AE8] bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200"
                            >
                              {cName}
                            </span>
                          ))}
                          <span
                            className={`text-[11px] font-black text-white px-2.5 py-1 rounded-lg ${
                              fileType === "image" ? "bg-indigo-600" : "bg-[#129AE8]"
                            }`}
                          >
                            {fileType === "image" ? "IMAGE" : "PDF"}
                          </span>
                        </div>
                      </div>

                      <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5">
                        <div className="space-y-1.5">
                          <h3 className="font-black text-base sm:text-lg text-slate-900 leading-snug">
                            {activeDetailPost.title}
                          </h3>
                          {activeDetailPost.organization && (
                            <p className="text-xs sm:text-sm font-bold text-[#129AE8] flex items-center gap-1.5">
                              <Building2 className="w-4 h-4 shrink-0" />
                              <span>{activeDetailPost.organization}</span>
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-blue-50/60 border border-blue-100 rounded-xl p-3 text-xs font-bold">
                          {(() => {
                            const detailDeadlineStatus = getCircularDeadlineStatus(activeDetailPost.deadline);
                            return (
                              <div className="text-slate-700 flex items-center gap-1.5">
                                <Clock
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    detailDeadlineStatus.status === "expired_grace"
                                      ? "text-rose-600"
                                      : "text-[#129AE8]"
                                  }`}
                                />
                                {detailDeadlineStatus.status === "expired_grace" ? (
                                  <span className="text-rose-600 font-extrabold">
                                    {detailDeadlineStatus.displayText}
                                  </span>
                                ) : (
                                  <span>আবেদনের শেষ তারিখঃ {detailDeadlineStatus.displayText}</span>
                                )}
                              </div>
                            );
                          })()}
                          {activeDetailPost.vacancies && (
                            <div className="text-slate-700 flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>
                                পদসংখ্যাঃ <span className="text-black font-black">{activeDetailPost.vacancies}</span>
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 pt-1">
                          {downloadHref && (
                            <a
                              href={downloadHref}
                              download
                              onClick={() => {
                                triggerAndroidInterstitialAd("download_circular");
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs sm:text-sm font-black shadow-md shadow-blue-600/20 active:scale-[0.98] transition-all"
                            >
                              <Download className="w-4 h-4 shrink-0" />
                              <span>১ ক্লিকে ডাউনলোড করুন ({fileType === "image" ? "Image" : "PDF"})</span>
                            </a>
                          )}

                          {activeDetailPost.applyUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setShowCircularApplyLinkBox((prev) => !prev);
                                setCircularApplyLinkCopied(false);
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold shadow-xs transition-all cursor-pointer active:scale-[0.98] ${
                                showCircularApplyLinkBox
                                  ? "bg-[#129AE8] hover:bg-[#0E82C6] text-white"
                                  : "bg-slate-900 hover:bg-slate-800 text-white"
                              }`}
                            >
                              <span>আবেদন লিংক দেখুন</span>
                              {showCircularApplyLinkBox ? (
                                <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                              )}
                            </button>
                          )}
                        </div>

                        {activeDetailPost.applyUrl && showCircularApplyLinkBox && (
                          <div className="bg-slate-50 border border-blue-200 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2.5 animate-fade-in">
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <span className="text-[10px] font-black text-[#129AE8] block">
                                অনলাইন আবেদন লিংকঃ
                              </span>
                              <p className="text-xs font-bold text-slate-800 break-all select-all">
                                {activeDetailPost.applyUrl}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                const textToCopy = activeDetailPost.applyUrl || "";
                                let copiedOk = false;
                                try {
                                  if (navigator.clipboard && navigator.clipboard.writeText) {
                                    await navigator.clipboard.writeText(textToCopy);
                                    copiedOk = true;
                                  }
                                } catch {}
                                if (!copiedOk && typeof document !== "undefined") {
                                  try {
                                    const ta = document.createElement("textarea");
                                    ta.value = textToCopy;
                                    ta.setAttribute("readonly", "");
                                    ta.style.position = "fixed";
                                    ta.style.opacity = "0";
                                    document.body.appendChild(ta);
                                    ta.select();
                                    copiedOk = document.execCommand("copy");
                                    document.body.removeChild(ta);
                                  } catch {}
                                }
                                setCircularApplyLinkCopied(true);
                                if (soundEnabled) quizAudio.playClick();
                                setTimeout(() => setCircularApplyLinkCopied(false), 2500);
                              }}
                              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer border ${
                                circularApplyLinkCopied
                                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                                  : "bg-white hover:bg-blue-50 text-[#129AE8] border-blue-200 shadow-2xs"
                              }`}
                            >
                              {circularApplyLinkCopied ? (
                                <>
                                  <Check className="w-3.5 h-3.5 shrink-0" />
                                  <span>কপি হয়েছে</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 shrink-0" />
                                  <span>কপি করুন</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>

                      {previewSrc && (
                        <div className="bg-white border border-blue-100 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5">
                          <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                              {fileType === "image" ? (
                                <ImageIcon className="w-4 h-4 text-[#129AE8]" />
                              ) : (
                                <FileText className="w-4 h-4 text-[#129AE8]" />
                              )}
                              <span>সার্কুলার এর ছবি</span>
                            </div>
                            {downloadHref && (
                              <a
                                href={downloadHref}
                                download
                                onClick={() => {
                                  triggerAndroidInterstitialAd("download_circular");
                                  if (soundEnabled) quizAudio.playClick();
                                }}
                                className="text-[11px] font-extrabold text-[#129AE8] hover:underline flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" />
                                <span>ডাউনলোড করুন</span>
                              </a>
                            )}
                          </div>

                          {fileType === "image" ? (
                            <img
                              src={previewSrc}
                              alt={activeDetailPost.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-auto max-h-[75vh] object-contain rounded-xl bg-slate-50 border border-slate-100"
                            />
                          ) : (
                            <iframe
                              src={previewSrc}
                              title={activeDetailPost.title}
                              className="w-full h-[500px] sm:h-[640px] rounded-xl border border-slate-200 bg-slate-50"
                              allow="autoplay"
                            />
                          )}

                          <p className="text-[11px] font-semibold text-slate-500 text-center">
                            ফাইল প্রিভিউ লোড হতে দেরি হলে উপরের &ldquo;১ ক্লিকে ডাউনলোড করুন&rdquo; বাটনে ক্লিক করুন।
                          </p>
                        </div>
                      )}

                      {activeDetailPost.description && (
                        <div className="bg-white border border-blue-100 rounded-2xl p-4 sm:p-5 shadow-xs">
                          <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed whitespace-pre-line bg-slate-50/70 rounded-xl p-3 border border-slate-100">
                            {activeDetailPost.description}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <>
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={circularSearchQuery}
                        onChange={(e) => setCircularSearchQuery(e.target.value)}
                        placeholder={
                          activeCategoryObj
                            ? `${activeCategoryObj.name} বিভাগে পদ বা প্রতিষ্ঠানের নাম খুঁজুন...`
                            : "প্রতিষ্ঠান বা পদের নাম দিয়ে খুঁজুন..."
                        }
                        className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none shadow-2xs"
                      />
                    </div>

                    {/* Circular Posts List matching reference card format & JobMaster #129AE8 theme */}
                    {isCircularPostsLoading && visiblePosts.length === 0 ? (
                      <div className="space-y-2.5">
                        {[1, 2, 3].map((sk) => (
                          <div
                            key={sk}
                            className="bg-white border border-blue-100 rounded-2xl p-3.5 shadow-xs flex items-center gap-3 animate-pulse"
                          >
                            <div className="w-[54px] h-[62px] rounded-xl bg-slate-100 shrink-0" />
                            <div className="flex-1 space-y-2">
                              <div className="h-3.5 bg-blue-100/70 rounded w-28" />
                              <div className="h-4 bg-slate-200 rounded w-5/6" />
                              <div className="h-3 bg-slate-100 rounded w-1/2" />
                              <div className="flex justify-between pt-1">
                                <div className="h-3 bg-slate-100 rounded w-1/3" />
                                <div className="h-3 bg-slate-100 rounded w-16" />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : visiblePosts.length === 0 ? (
                      <div className="bg-white border border-slate-200/80 rounded-2xl p-8 text-center space-y-2.5 shadow-2xs">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#129AE8] flex items-center justify-center mx-auto">
                          <Newspaper className="w-6 h-6" />
                        </div>
                        <h4 className="font-extrabold text-sm text-slate-800">
                          এই ক্যাটাগরিতে এখনো কোনো বিজ্ঞপ্তি প্রকাশ হয়নি
                        </h4>
                        <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
                          অ্যাডমিন প্যানেল থেকে নতুন চাকরির বিজ্ঞপ্তি যুক্ত করা হলে সাথে সাথে এখানে দেখতে পাবেন।
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {visiblePosts.map((post) => {
                          const effectiveUrl = (post.fileUrl || post.applyUrl || "").trim();
                          const fileType = detectCircularFileType(effectiveUrl, post.fileType);
                          const isImage = fileType === "image";
                          const deadlineStatus = getCircularDeadlineStatus(post.deadline);

                          return (
                            <button
                              key={post.id}
                              type="button"
                              onClick={() => {
                                triggerAndroidInterstitialAd("job_circular_post_click");
                                setSelectedCircularPost(post);
                                setJobCircularPosts((prev) =>
                                  prev.map((p) => (p.id === post.id ? { ...p, views: (p.views || 0) + 1 } : p))
                                );
                                incrementJobCircularViewCount(post.id);
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className="w-full text-left bg-white border border-blue-100 hover:border-[#129AE8]/60 rounded-2xl p-3 sm:p-3.5 shadow-xs flex items-center gap-3 transition-colors cursor-pointer"
                            >
                              {/* Left Document Badge (Folded Page + PDF / IMG Pill matching reference card) */}
                              <div className="w-[54px] h-[62px] shrink-0 relative flex items-center justify-end pr-0.5">
                                <div className="w-[44px] h-[56px] bg-slate-100 border border-slate-200/90 rounded-lg relative overflow-hidden flex flex-col items-end">
                                  <div className="w-3.5 h-3.5 bg-slate-200 rounded-bl-md" />
                                  <div className="w-full px-1.5 pt-1 space-y-1 opacity-45">
                                    <div className="h-1 bg-slate-300 rounded-full w-3/4" />
                                    <div className="h-1 bg-slate-300 rounded-full w-full" />
                                  </div>
                                </div>
                                <span
                                  className={`absolute left-0 top-1/2 -translate-y-1/2 px-2 py-0.5 rounded-md text-[10px] font-black tracking-wide text-white shadow-xs ${
                                    isImage ? "bg-indigo-600" : "bg-[#129AE8]"
                                  }`}
                                >
                                  {isImage ? "PNG" : "PDF"}
                                </span>
                              </div>

                              {/* Right Stacked Circular Details */}
                              <div className="flex-1 min-w-0 space-y-1">
                                <h4 className="font-extrabold text-[13.5px] sm:text-[15px] text-slate-900 leading-snug line-clamp-2">
                                  {post.title}
                                </h4>

                                {/* পদ সংখ্যা (left) + মন্ত্রণালয়/প্রতিষ্ঠানের নাম (right) on the same line */}
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 border border-blue-200/80 text-[#129AE8] text-[10.5px] sm:text-[11px] font-black leading-tight shrink-0">
                                    <span>পদ সংখ্যাঃ</span>
                                    <span className="text-black font-black">{post.vacancies || "বিজ্ঞপ্তি অনুযায়ী"}</span>
                                  </span>
                                  {post.organization && (
                                    <p className="text-[12px] sm:text-[13px] font-bold text-[#129AE8] leading-snug truncate min-w-0">
                                      {post.organization}
                                    </p>
                                  )}
                                </div>

                                {/* Bottom Row: Deadline / Expired status on Left, Dynamic Public View pushed Far Right */}
                                <div className="flex items-center justify-between gap-2 pt-0.5">
                                  {deadlineStatus.status === "expired_grace" ? (
                                    <p className="text-[11px] sm:text-xs font-extrabold text-rose-600 leading-snug truncate">
                                      {deadlineStatus.displayText}
                                    </p>
                                  ) : (
                                    <p className="text-[11px] sm:text-xs font-bold text-[#085483] leading-snug truncate">
                                      আবেদনের শেষ তারিখঃ {deadlineStatus.displayText}
                                    </p>
                                  )}
                                  <p className="text-[11px] font-bold text-slate-500 flex items-center gap-1 shrink-0 ml-auto">
                                    <Eye className="w-3 h-3 text-slate-400 shrink-0" />
                                    <span>মোট ভিউঃ {getCircularPublicViewDisplay(post.publishedAt, post.views || 0, liveTick)}</span>
                                  </p>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {/* ========================================================= */}
          {/* NOTICE BOARD / NOTIFICATIONS SCREEN                       */}
          {/* ========================================================= */}
          {currentScreen === "notice" && <HomeNoticeScreen />}

          {/* ========================================================= */}
          {/* 6. SCREEN: PROFILE / STUDENT DATA (Apple UI Style)         */}
          {/* ========================================================= */}
          {currentScreen === "profile" && (
            <HomeProfileScreen
              profileAvatarUrl={profileAvatarUrl}
              profileName={profileName}
              profileEmail={profileEmail}
              profileId={profileId}
              studentId={currentUser?.student_id}
              isLoggedIn={isLoggedIn}
              activeSubscription={activeSubscription}
              userQuestionStats={userQuestionStats}
              soundEnabled={soundEnabled}
              onOpenPackages={() => {
                if (soundEnabled) quizAudio.playClick();
                setPreviousScreen("profile");
                setCurrentScreen("packages");
              }}
              onOpenEditProfile={() => {
                if (currentUser) {
                  setProfileName(currentUser.full_name || profileName);
                  setProfilePhone(currentUser.phone_number || profilePhone);
                  setProfileEmail(currentUser.email || profileEmail);
                  setProfileId(currentUser.student_id || profileId);
                }
                setEditProfileError("");
                setEditProfileSuccess("");
                setIsEditProfileOpen(true);
                if (soundEnabled) quizAudio.playClick();
              }}
              onOpenChangePassword={() => setIsChangePasswordOpen(true)}
              onPromptSignOut={() => promptSignOut()}
              onOpenAuthScreen={() => openAuthScreen("signin")}
            />
          )}

          {/* ========================================================= */}
          {/* 7. SCREEN: PACKAGES (Manual Mobile Banking Payment Flow)  */}
          {/* ========================================================= */}
          {currentScreen === "packages" && (
            <HomePackagesScreen
              activeSubscription={activeSubscription}
              isLoggedIn={isLoggedIn}
              userEmail={currentUser?.email}
              packagesList={packagesList}
              soundEnabled={soundEnabled}
              onOpenAuthSignUp={() => openAuthScreen("signup")}
              onOpenPackagePurchase={(pkg) => openPackagePurchaseModal(pkg)}
              onSharePackage={(pkg) =>
                handleShareLink({
                  view: "package",
                  id: pkg.id,
                  title: `JobMaster - ${pkg.title}`,
                  text: `JobMaster এর ${pkg.title} প্যাকেজ সাবস্ক্রাইব করে সকল পরীক্ষার আনলিমিটেড ও অ্যাড-ফ্রি এক্সেস পান!`,
                })
              }
            />
          )}

          {/* ========================================================= */}
          {/* 8. SCREEN: FULL SEARCH VIEW                                */}
          {/* ========================================================= */}
          {currentScreen === "search" && (() => {
            const query = desktopSearchQuery.toLowerCase().trim();

            // Filter 1: Exam Papers (excludes Question Bank papers)
            const matchedExams = examPapers.filter(p => 
              !isQuestionBankPaper(p) && (
                !query || 
                p.title.toLowerCase().includes(query) || 
                p.course.toLowerCase().includes(query) || 
                p.examType.toLowerCase().includes(query) ||
                (p.subject && p.subject.toLowerCase().includes(query)) ||
                (p.topic && p.topic.toLowerCase().includes(query))
              )
            );

            // Filter 2: Courses
            const matchedCourses = allCoursesData.filter(c => 
              !query || 
              c.title.toLowerCase().includes(query) || 
              c.desc.toLowerCase().includes(query) ||
              c.category.toLowerCase().includes(query)
            );

            // Filter 3: Subjects
            const allSubjects = [
              { name: "বাংলা ব্যাকরণ ও সাহিত্য", key: "bangla", icon: "\uD83D\uDCDA", color: "text-red-500 bg-red-50" },
              { name: "English Language & Literature", key: "english", icon: "\uD83C\uDF10", color: "text-blue-500 bg-blue-50" },
              { name: "গাণিতিক যুক্তি ও মানসিক দক্ষতা", key: "math", icon: "\uD83D\uDCD0", color: "text-emerald-500 bg-emerald-50" },
              { name: "সাধারণ বিজ্ঞান ও তথ্যপ্রযুক্তি", key: "science", icon: "\uD83E\uDDEA", color: "text-purple-500 bg-purple-50" },
              { name: "বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি", key: "gk", icon: "\uD83D\uDDFA️", color: "text-blue-600 bg-blue-50" },
              { name: "কম্পিউটার ও তথ্যপ্রযুক্তি", key: "ict", icon: "\uD83D\uDCBB", color: "text-indigo-500 bg-indigo-50" }
            ];
            const matchedSubjects = allSubjects.filter(s => 
              !query || s.name.toLowerCase().includes(query) || s.key.toLowerCase().includes(query)
            );

            // Filter 4: Questions Bank
            const matchedQuestions = QUIZ_QUESTIONS.filter(q => 
              !query || questionMatchesSearch(q, query)
            );

            return (
              <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in text-left pb-16">
                
                {/* Top Search Input Box */}
                <div className="bg-white border border-slate-200 rounded-3xl p-3 sm:p-4 shadow-sm space-y-3">
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => {
                        shouldRestoreNextScrollRef.current = true;
                        setCurrentScreen(previousScreen || "home");
                        if (soundEnabled) quizAudio.playClick();
                      }}
                      className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all cursor-pointer shrink-0"
                      title="ফিরে যান"
                    >
                      <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
                    </button>

                    <div className="relative flex-1">
                      <input
                        type="text"
                        autoFocus
                        placeholder="পরীক্ষা, কোর্স, বিষয় বা প্রশ্ন খুঁজুন..."
                        value={desktopSearchQuery}
                        onChange={(e) => setDesktopSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-blue-600/20 rounded-2xl pl-10 pr-10 py-3 text-xs sm:text-sm font-bold text-slate-800 transition-all outline-none"
                      />
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      {desktopSearchQuery && (
                        <button 
                          onClick={() => setDesktopSearchQuery("")}
                          className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 p-0.5 rounded-full hover:bg-slate-200 transition-all"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Category Pills */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-none">
                    {[
                      { id: "all", label: "সকল তথ্য" },
                      { id: "exams", label: `পরীক্ষা (${matchedExams.length})` },
                      { id: "courses", label: `কোর্স (${matchedCourses.length})` },
                      { id: "subjects", label: `বিষয় (${matchedSubjects.length})` },
                      { id: "questions", label: `প্রশ্ন ব্যাংক (${matchedQuestions.length})` }
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setSearchCategoryFilter(cat.id as any);
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black tracking-wide shrink-0 transition-all cursor-pointer ${
                          searchCategoryFilter === cat.id
                            ? "bg-[#129AE8] text-white shadow-md shadow-blue-600/20"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Suggested Hot Search Keywords if query empty */}
                {!query && (
                  <div className="bg-blue-50/60 border border-blue-100 rounded-3xl p-4 space-y-2.5">
                    <span className="text-[10px] font-black text-[#129AE8] uppercase tracking-wider block">{"\uD83D\uDD25"} জনপ্রিয় বিষয়গুলো খুঁজুন</span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "বিসিএস প্রিলি",
                        "ব্যাংক নিয়োগ স্পেশাল",
                        "প্রাথমিক শিক্ষক নিয়োগ",
                        "গণিত স্পেশাল",
                        "বাংলা ব্যাকরণ",
                        "ইংরেজি গ্রামার",
                        "সাধারণ জ্ঞান বাংলাদেশ",
                        "NTRCA শিক্ষক নিবন্ধন"
                      ].map((tag) => (
                        <button
                          key={tag}
                          onClick={() => {
                            setDesktopSearchQuery(tag);
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className="bg-white hover:bg-blue-100 border border-blue-200/60 text-slate-700 hover:text-[#129AE8] px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
                        >
                          #{tag}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* SEARCH RESULTS LISTING */}
                <div className="space-y-6">

                  {/* 1. EXAM PAPERS RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "exams") && matchedExams.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center justify-between">
                        <span>{"\uD83D\uDCCB"} প্রশ্নপত্র ও পরীক্ষা ({matchedExams.length})</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchedExams.slice(0, 6).map((paper) => (
                          <div
                            key={paper.id}
                            onClick={() => {
                              handleOpenTakeExam(paper);
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
                          >
                            <div className="space-y-1">
                              <span className="text-[9px] font-black uppercase text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded">
                                {paper.course.toUpperCase()} • {paper.examType}
                              </span>
                              <h5 className="font-extrabold text-xs sm:text-sm text-slate-800 group-hover:text-[#129AE8] transition-colors leading-snug">
                                <MathRenderer content={paper.title} />
                              </h5>
                            </div>

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-1.5 flex-wrap text-[11px] font-bold text-slate-500">
                                <span>{paper.questionCount} টি প্রশ্ন</span>
                                <span>•</span>
                                <span>{Math.max(1, Math.ceil((paper.totalDurationSeconds || (paper.questionCount || 10) * 36) / 60))} মিনিট</span>
                                {paper.topic && paper.topic.trim() !== "" && (
                                  <>
                                    <span>•</span>
                                    <span className="text-slate-600 font-semibold">
                                      <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                    </span>
                                  </>
                                )}
                              </div>
                              <span className="text-[11px] text-[#129AE8] font-black flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
                                পরীক্ষা দিন <ChevronRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. COURSES RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "courses") && matchedCourses.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                        {"\uD83C\uDF93"} কোর্স ও প্রোগ্রাম ({matchedCourses.length})
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchedCourses.map((course) => (
                          <div
                            key={course.id}
                            onClick={() => {
                              setIsQuestionBankActive(false);
                              setIsProSectionActive(false);
                              setSelectedCourseDetail(course);
                              setActiveExamSection(null);
                              setCourseOriginScreen("search");
                              setPreviousScreen("search");
                              setCurrentScreen("course-detail");
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-200 hover:border-blue-300 rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3 group"
                          >
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-black text-lg shrink-0">
                              {"\uD83C\uDF93"}
                            </div>
                            <div className="space-y-0.5 flex-1 min-w-0">
                              <h5 className="font-extrabold text-base sm:text-lg text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                                {course.title}
                              </h5>
                              <p className="text-[10px] text-slate-400 font-medium truncate">
                                {course.desc}
                              </p>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. SUBJECTS RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "subjects") && matchedSubjects.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                        {"\uD83D\uDCDA"} প্রস্তুতি বিষয়সমূহ ({matchedSubjects.length})
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {matchedSubjects.map((sub) => (
                          <div
                            key={sub.key}
                            onClick={() => {
                              const kLow = sub.key.trim().toLowerCase();
                              const keyToId: Record<string, string> = {
                                bangla: "prep-bangla",
                                english: "prep-english",
                                math: "prep-math",
                                science: "prep-science",
                                gk: "prep-gk",
                                ict: "prep-ict"
                              };
                              const targetPrepId = keyToId[kLow] || kLow;
                              const matchedPrep = allPrepSubjectsData.find(
                                (s: any) =>
                                  s.id?.toLowerCase() === targetPrepId ||
                                  s.name?.toLowerCase() === kLow ||
                                  (s.bnName && s.bnName.toLowerCase() === kLow)
                              );
                              if (!requireWelcomeLogin()) return;
                              setSelectedCourseDetail(null);
                              setIsQuestionBankActive(false);
                              setIsProSectionActive(false);
                              setSelectedPrepSubject((matchedPrep?.name || sub.key) as any);
                              setPreviousScreen("search");
                              setCurrentScreen("prep-sub");
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-200 hover:border-emerald-300 rounded-2xl p-3.5 shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center justify-between group"
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xl p-2 rounded-xl bg-slate-50">{sub.icon}</span>
                              <span className="font-extrabold text-base sm:text-lg text-slate-800 group-hover:text-emerald-600 transition-colors">
                                {sub.name}
                              </span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 4. QUESTIONS BANK RESULTS */}
                  {(searchCategoryFilter === "all" || searchCategoryFilter === "questions") && matchedQuestions.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
                        ❓ প্রশ্ন ব্যাংক ম্যাচিং ({matchedQuestions.length})
                      </h4>
                      <div className="space-y-3">
                        {matchedQuestions.slice(0, 10).map((q, idx) => (
                          <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <h5 className="text-xs sm:text-sm font-bold text-slate-800 leading-relaxed">
                                  <span className="font-black text-[#129AE8] mr-1.5">{idx + 1}.</span>
                                  <MathRenderer content={q.question} />
                                </h5>
                                <QuestionMedia media={(q as any).questionImage || (q as any).question_image} variant="question" />
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {q.options.map((opt, oIdx) => (
                                <div 
                                  key={oIdx} 
                                  className={`p-2 rounded-xl border text-[11px] font-semibold flex items-start gap-1.5 ${
                                    oIdx === q.correctIndex 
                                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 font-extrabold" 
                                      : "bg-slate-50 border-slate-100 text-slate-600"
                                  }`}
                                >
                                  <span className="w-4 h-4 rounded-full bg-slate-200/80 text-[9px] flex items-center justify-center font-bold text-slate-600 shrink-0 mt-0.5">
                                    {String.fromCharCode(2453 + oIdx)}
                                  </span>
                                  <div className="flex-1 min-w-0">
                                    {opt && opt.trim() !== "" && <MathRenderer content={opt} />}
                                    <QuestionMedia media={(q as any).optionImages?.[oIdx] || (q as any).option_images?.[oIdx]} variant="option" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* NO RESULTS FOUND STATE */}
                  {query && matchedExams.length === 0 && matchedCourses.length === 0 && matchedSubjects.length === 0 && matchedQuestions.length === 0 && (
                    <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center space-y-3">
                      <div className="w-14 h-14 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto text-2xl">
                        {"\uD83D\uDD0D"}
                      </div>
                      <h4 className="font-black text-slate-800 text-sm sm:text-base">কোনো ফলাফল পাওয়া যায়নি</h4>
                      <p className="text-xs text-slate-400 max-w-xs mx-auto">
                        "{query}" সম্পর্কিত কোনো তথ্য পাওয়া যায়নি। অনুগ্রহ করে অন্য কীওয়ার্ড দিয়ে চেষ্টা করুন।
                      </p>
                    </div>
                  )}

                </div>

              </div>
            );
          })()}

          {/* ========================================================= */}
          {/* 9. SCREEN: LEADERBOARD / RANKINGS VIEW                    */}
          {/* ========================================================= */}
          {currentScreen === "rankings" && (
            <LeaderboardView
              onBack={() => {
                shouldRestoreNextScrollRef.current = true;
                setCurrentScreen("home");
              }}
              currentUserProfile={currentUser}
              userEmail={currentUser?.email || profileEmail || ""}
              profileAvatarUrl={profileAvatarUrl}
              isCurrentUserPro={isLoggedIn && isSubscriptionActive(activeSubscription)}
              refreshSignal={leaderboardRefreshKey}
              onLoadingChange={setIsRefreshingLeaderboard}
            />
          )}

          {/* ========================================================= */}
          {/* 10. SCREEN: PRIVACY POLICY VIEW                           */}
          {/* ========================================================= */}
          {currentScreen === "privacy-policy" && (
            <PrivacyPolicyView onBack={() => {
              shouldRestoreNextScrollRef.current = true;
              setCurrentScreen("home");
            }} />
          )}

          {/* ========================================================= */}
          {/* 11. SCREEN: CONTACT US VIEW                               */}
          {/* ========================================================= */}
          {currentScreen === "contact" && (
            <ContactUsView onBack={() => {
              shouldRestoreNextScrollRef.current = true;
              setCurrentScreen("home");
            }} />
          )}

          {/* ========================================================= */}
          {/* 12. SCREEN: AUTHENTICATION (SIGN IN / SIGN UP) VIEW      */}
          {/* ========================================================= */}
          {currentScreen === "auth" && (
            <AuthView
              key={authViewRefreshKey}
              onBack={handleCloseAuthScreen}
              onAuthSuccess={handleAuthSuccess}
              initialMode={authModalMode}
              onModeChange={(newMode) => setAuthModalMode(newMode)}
              noticeMessage={authModalCustomSubtitle || undefined}
            />
          )}

        </div>

        {/* Backdrop overlay for Drawer */}
        <div 
          onClick={() => {
            setDrawerOpen(false);
            if (soundEnabled) quizAudio.playClick();
          }}
          className={`absolute inset-0 bg-slate-900/60 backdrop-blur-xs z-40 transition-all duration-300 ease-in-out overscroll-none ${
            drawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          id="drawer-backdrop"
        />

        {/* Drawer Panel */}
        <div 
          className={`absolute top-0 left-0 bottom-0 h-full bg-white shadow-2xl z-50 transition-all duration-300 ease-in-out transform overscroll-none ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          } w-[280px] flex flex-col border-r border-slate-100`}
          id="app-drawer-panel"
        >
          {/* Drawer Header */}
          <div className="bg-gradient-to-r from-[#129AE8] to-[#0B6AA3] p-5 pt-8 text-white flex flex-col gap-3 relative shrink-0">
            <button 
              onClick={() => {
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className="absolute top-4 right-4 p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all active:scale-95"
              id="drawer-close-button"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Avatar inside Drawer */}
            <div className="flex flex-col items-center text-center gap-2.5 mt-2">
              <ProfileImage
                src={isLoggedIn ? profileAvatarUrl : ""}
                fallbackName={isLoggedIn ? profileName : "Guest User"}
                size={64}
                className="rounded-full shadow-inner ring-2 ring-white/40"
              />
              <div className="flex flex-col items-center min-w-0 w-full">
                <div className="flex items-center justify-center gap-1 max-w-full min-w-0">
                  <span className="font-extrabold text-sm tracking-tight leading-tight truncate">
                    {isLoggedIn ? (profileName || currentUser?.full_name || "শিক্ষার্থী") : "Guest User"}
                  </span>
                  {isLoggedIn && isSubscriptionActive(activeSubscription) && (
                    <ProVerifiedBadge size="xs" onDark />
                  )}
                </div>
                <span className="text-[10px] text-white/80 font-semibold truncate max-w-full">
                  {isLoggedIn ? (profileEmail || currentUser?.email || "") : "guest@jobmaster.com"}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1.5">
                  {!isLoggedIn ? (
                    <span className="inline-block text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-black/20 text-white/90">
                      Guest User
                    </span>
                  ) : isSubscriptionActive(activeSubscription) ? (
                    <span className="inline-flex items-center gap-0.5 text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-emerald-400 text-slate-950 shadow-xs">
                      <ShieldCheck className="w-2.5 h-2.5 stroke-[2.5]" />
                      Pro Member
                    </span>
                  ) : (
                    <span className="inline-block text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-white text-[#0B6AA3] shadow-xs">
                      Free Member
                    </span>
                  )}
                  {isLoggedIn && (profileId || currentUser?.student_id) && (
                    <span className="inline-block text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-white/20 text-white">
                      Student Id: {profileId || currentUser?.student_id}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Drawer Menu Items */}
          <div id="drawer-menu-scroll" className="flex-1 overflow-y-auto overscroll-none py-3 px-3.5 space-y-2 bg-slate-50/50">
            {/* 0. Home */}
            <button
              onClick={() => {
                setCurrentScreen("home");
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "home" 
                  ? "bg-blue-50 text-[#129AE8] font-black" 
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-home"
            >
              <HomeIcon className={`w-6 h-6 ${currentScreen === "home" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Home</span>
            </button>

            {/* 1. Profile */}
            <button
              onClick={() => {
                setCurrentScreen("profile");
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "profile" 
                  ? "bg-blue-50 text-[#129AE8] font-black" 
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-profile"
            >
              <CircleUser className={`w-6 h-6 ${currentScreen === "profile" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Profile</span>
            </button>

            {/* 1.5 Leaderboard */}
            <button
              onClick={() => {
                attemptExitQuiz(() => {
                  setDrawerOpen(false);
                  setCurrentScreen("rankings");
                });
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "rankings"
                  ? "bg-blue-50 text-[#129AE8] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-leaderboard"
            >
              <Trophy className={`w-6 h-6 ${currentScreen === "rankings" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Leaderboard</span>
            </button>

            {/* 2. Package */}
            <button
              onClick={() => {
                attemptExitQuiz(() => {
                  setDrawerOpen(false);
                  setCurrentScreen("packages");
                });
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "packages"
                  ? "bg-blue-50 text-[#129AE8] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-package"
            >
              <Tag className={`w-6 h-6 ${currentScreen === "packages" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Package</span>
            </button>

            {/* 5. Settings */}
            <button
              onClick={() => {
                setActiveDrawerModal("settings");
                setDrawerOpen(false);
                if (soundEnabled) quizAudio.playClick();
              }}
              className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all text-slate-800 hover:bg-slate-100 font-extrabold text-base sm:text-lg"
              id="drawer-item-settings"
            >
              <Settings className="w-6 h-6 text-slate-500" />
              <span>Settings</span>
            </button>

            {/* 7. Contact Us */}
            <button
              onClick={() => {
                attemptExitQuiz(() => {
                  setDrawerOpen(false);
                  setCurrentScreen("contact");
                });
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all ${
                currentScreen === "contact"
                  ? "bg-blue-50 text-[#129AE8] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg cursor-pointer`}
              id="drawer-item-contact"
            >
              <HelpCircle className={`w-6 h-6 ${currentScreen === "contact" ? "text-[#129AE8]" : "text-slate-500"}`} />
              <span>Contact Us</span>
            </button>

            {/* Install App Button - Visible exclusively on Mobile & Tablet Browsers (Hidden on Desktop & inside Android App) */}
            {showInstallAppButton && (
              <a
                href="https://play.google.com/store/apps/details?id=com.bd.jobmaster.app"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDrawerOpen(false);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="w-full flex items-center justify-between p-3 sm:p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-md shadow-emerald-700/20 active:scale-[0.98] transition-all cursor-pointer group mt-2 border border-emerald-500/30"
                id="drawer-item-install-app"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0 shadow-2xs">
                    <Download className="w-5 h-5 text-white stroke-[2.5]" />
                  </div>
                  <div className="text-left min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-sm sm:text-base text-white">Install App</span>
                      <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-400 text-slate-900 leading-none">
                        App
                      </span>
                    </div>
                    <p className="text-[10px] font-bold text-emerald-100 truncate mt-0.5">
                      Google Play Store থেকে ইনস্টল করুন
                    </p>
                  </div>
                </div>
                <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center text-white shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            )}

            {/* 8. Logout/LogIn */}
            <button
              onClick={() => {
                setDrawerOpen(false);
                if (isLoggedIn) {
                  promptSignOut();
                } else {
                  openAuthScreen("signin");
                  if (soundEnabled) quizAudio.playClick();
                }
              }}
              className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all font-black text-base sm:text-lg mt-2 border-t border-slate-200/80 pt-4 cursor-pointer ${
                isLoggedIn ? "text-red-600 hover:bg-red-50" : "text-[#129AE8] hover:bg-blue-50"
              }`}
              id="drawer-item-auth"
            >
              {isLoggedIn ? (
                <>
                  <LogOut className="w-6 h-6 text-red-500" />
                  <span>Logout</span>
                </>
              ) : (
                <>
                  <LogIn className="w-6 h-6 text-[#129AE8]" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </div>

          {/* Drawer Footer copyright & Privacy / Terms */}
          <div className="p-4 pt-3 pb-24 md:pb-4 border-t border-slate-100 bg-slate-50 shrink-0 text-center space-y-2">
            <div className="flex flex-nowrap items-center justify-center gap-1.5">
              <a
                href="https://jobmaster.com.bd/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDrawerOpen(false);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 hover:text-[#129AE8] transition-colors py-1.5 px-2.5 rounded-xl hover:bg-blue-50 border border-slate-200/90 bg-white shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                id="drawer-footer-privacy-link"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                <span>Privacy Policy</span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
              </a>

              <a
                href="/terms"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  setDrawerOpen(false);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 hover:text-[#129AE8] transition-colors py-1.5 px-2.5 rounded-xl hover:bg-blue-50 border border-slate-200/90 bg-white shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                id="drawer-footer-terms-link"
              >
                <FileText className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                <span>T&amp;C</span>
                <ExternalLink className="w-3 h-3 text-slate-400 shrink-0" />
              </a>
            </div>

            {/* Latency & DB Connected Status */}
            <div className="flex items-center justify-center gap-2 text-[8px] font-bold text-slate-500 py-0.5">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Latency: Normal</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span>DB: Connected {isUsingFallback && "(Fallback)"}</span>
              </span>
            </div>

            <div>
              <span className="text-[8px] text-slate-400 block font-medium">All Rights Reserved © 2026 • jobmaster.com.bd</span>
            </div>
          </div>
        </div>

        {/* Modal views for Drawer Menus */}
        {activeDrawerModal !== "none" && (
          <div 
            className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in"
            id="drawer-modal-overlay"
          >
            <div 
              className="w-full max-w-[320px] bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-100 flex flex-col max-h-[80%] animate-scale-up"
              id="drawer-modal-container"
            >
              {/* Modal Header */}
              <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-[#1E293B] uppercase tracking-wider">
                  {activeDrawerModal === "package" && "Premium Packages"}
                  {activeDrawerModal === "bookstore" && "Job Master Book Store"}
                  {activeDrawerModal === "language" && "Select Language"}
                  {activeDrawerModal === "settings" && "Application Settings"}
                  {activeDrawerModal === "ourapps" && "More Apps by Us"}
                </span>
                <button 
                  onClick={() => {
                    setActiveDrawerModal("none");
                    if (soundEnabled) quizAudio.playClick();
                  }}
                  className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 transition-all active:scale-95"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 overflow-y-auto space-y-3.5">
                
                {/* 1. PACKAGE MODAL */}
                {activeDrawerModal === "package" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Upgrade to unlock advanced model questions, custom schedules, and professional analytical tools.
                    </p>
                    
                    {/* Package 1 */}
                    <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-2.5 flex items-center justify-between">
                      <div>
                        <h4 className="text-[11px] font-black text-slate-800">Basic Starter</h4>
                        <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Free Access • Standard MCQs</p>
                      </div>
                      <span className="text-[9px] font-black text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full uppercase">Active</span>
                    </div>

                    {/* Package 2 */}
                    <div className="border-2 border-blue-600 bg-blue-50/10 rounded-xl p-2.5 flex items-center justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 bg-blue-600 text-white text-[7px] font-extrabold px-1.5 py-0.5 rounded-bl-lg uppercase tracking-wider">Pop</div>
                      <div>
                        <h4 className="text-[11px] font-black text-slate-800">BCS Premium Pro</h4>
                        <p className="text-[9px] text-blue-700 font-bold mt-0.5">৳৫০০ / Year • Full Exam Sync</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          alert("Thank you for choosing BCS Premium Pro! Subscriptions are simulated in the preview environment.");
                          setActiveDrawerModal("none");
                        }}
                        className="text-[9px] font-black text-white bg-blue-600 hover:bg-blue-700 px-2.5 py-1 rounded-lg shadow-sm transition-all active:scale-95"
                      >
                        Buy
                      </button>
                    </div>

                    {/* Package 3 */}
                    <div className="border border-slate-100 bg-slate-50/50 rounded-xl p-2.5 flex items-center justify-between">
                      <div>
                        <h4 className="text-[11px] font-black text-slate-800">Primary Teacher Special</h4>
                        <p className="text-[9px] text-slate-500 font-bold mt-0.5">৳৩০০ / Year • Papers Boost</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          alert("Thank you for choosing Primary Teacher Special! Subscriptions are simulated in the preview.");
                          setActiveDrawerModal("none");
                        }}
                        className="text-[9px] font-black text-slate-700 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-lg transition-all active:scale-95"
                      >
                        Upgrade
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. BOOK STORE MODAL */}
                {activeDrawerModal === "bookstore" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Buy official physical and digital guide books curated by experts. Free home delivery across Bangladesh!
                    </p>

                    {/* Book 1 */}
                    <div className="flex gap-2.5 items-center border border-slate-100 rounded-xl p-2 bg-slate-50/20">
                      <div className="w-10 h-13 bg-gradient-to-br from-blue-400 to-red-500 rounded-lg flex items-center justify-center text-white shrink-0 shadow">
                        <BookOpen className="w-4 h-4 text-white/90" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-slate-800 truncate">BCS MCQ Booster 2026</h4>
                        <p className="text-[8px] text-slate-400 font-bold mt-0.5">Author: Job Master Panel</p>
                        <p className="text-[11px] font-black text-blue-600 mt-0.5">৳২৫০</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Book order placed successfully!")}
                        className="text-[8px] font-black text-white bg-blue-600 px-2 py-1 rounded-md active:scale-95"
                      >
                        Order
                      </button>
                    </div>

                    {/* Book 2 */}
                    <div className="flex gap-2.5 items-center border border-slate-100 rounded-xl p-2 bg-slate-50/20">
                      <div className="w-10 h-13 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center text-white shrink-0 shadow">
                        <BookOpen className="w-4 h-4 text-white/90" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-slate-800 truncate">Primary Teacher Guide</h4>
                        <p className="text-[8px] text-slate-400 font-bold mt-0.5">With last 10-year papers</p>
                        <p className="text-[11px] font-black text-blue-600 mt-0.5">৳১৮০</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Book order placed successfully!")}
                        className="text-[8px] font-black text-white bg-blue-600 px-2 py-1 rounded-md active:scale-95"
                      >
                        Order
                      </button>
                    </div>
                  </div>
                )}

                {/* 3. LANGUAGE MODAL */}
                {activeDrawerModal === "language" && (
                  <div className="space-y-2">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Choose your default system language for standard displays and navigation headers.
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLanguage("BN");
                        setActiveDrawerModal("none");
                        if (soundEnabled) quizAudio.playSuccess();
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between font-bold text-xs ${
                        selectedLanguage === "BN" 
                          ? "border-[#129AE8] bg-blue-50/10 text-[#129AE8]" 
                          : "border-slate-100 bg-slate-50/50 text-slate-700"
                      }`}
                    >
                      <span>বাংলা (Bangla)</span>
                      {selectedLanguage === "BN" && <Check className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSelectedLanguage("EN");
                        setActiveDrawerModal("none");
                        if (soundEnabled) quizAudio.playSuccess();
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between font-bold text-xs ${
                        selectedLanguage === "EN" 
                          ? "border-[#129AE8] bg-blue-50/10 text-[#129AE8]" 
                          : "border-slate-100 bg-slate-50/50 text-slate-700"
                      }`}
                    >
                      <span>English (ইংরেজি)</span>
                      {selectedLanguage === "EN" && <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}

                {/* 4. SETTINGS MODAL */}
                {activeDrawerModal === "settings" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Manage sounds, mock limits, and general application preferences easily.
                    </p>

                    {/* Sound Effects Toggle */}
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2">
                        {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-blue-600" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
                        <span className="text-[11px] font-bold text-slate-700">Sound Effects</span>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          setSoundEnabled(!soundEnabled);
                          if (typeof window !== "undefined") {
                            localStorage.setItem("job_master_sound", String(!soundEnabled));
                          }
                        }}
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors ${soundEnabled ? "bg-[#129AE8]" : "bg-slate-300"}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${soundEnabled ? "translate-x-4" : "translate-x-0"}`} />
                      </button>
                    </div>

                    {/* Daily Reminders Toggle */}
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2">
                        <Bell className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-[11px] font-bold text-slate-700">Daily Notifications</span>
                      </div>
                      <span className="text-[9px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded font-black">ON</span>
                    </div>

                    {/* Clear storage cache */}
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("Are you sure you want to clear your study data cache? This resets your study routine & test logs.")) {
                          localStorage.clear();
                          window.location.reload();
                        }
                      }}
                      className="w-full text-center bg-red-50 hover:bg-red-100 text-red-600 font-extrabold text-[10px] py-2 rounded-xl transition-colors mt-2"
                    >
                      Reset Local Storage Cache
                    </button>
                  </div>
                )}

                {/* 5. OUR APPS MODAL */}
                {activeDrawerModal === "ourapps" && (
                  <div className="space-y-2.5">
                    <p className="text-slate-500 text-[10px] leading-relaxed font-semibold">
                      Check out other popular educational platforms developed by our team:
                    </p>

                    <div className="p-2 border border-slate-100 rounded-xl bg-slate-50/50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center justify-center text-white font-black text-xs">G</div>
                        <div>
                          <h4 className="text-[10px] font-black text-slate-800">GK Master Pro</h4>
                          <p className="text-[8px] text-slate-400 font-bold">General Knowledge Daily</p>
                        </div>
                      </div>
                      <span className="text-[8px] font-black text-[#129AE8] bg-blue-50 px-1.5 py-0.5 rounded-full">Installed</span>
                    </div>

                    <div className="p-2 border border-slate-100 rounded-xl bg-slate-50/50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-black text-xs">V</div>
                        <div>
                          <h4 className="text-[10px] font-black text-slate-800">Vocabulary builder</h4>
                          <p className="text-[8px] text-slate-400 font-bold">Bangla to English Cards</p>
                        </div>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Redirecting to app store placeholder")}
                        className="text-[8px] font-black text-white bg-blue-600 px-2 py-1 rounded-md active:scale-95"
                      >
                        Install
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

        {/* Android/iOS App-Style Bottom Navigation Bar (Persistent across all screens including Quiz) */}
        <nav 
          className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-[#EDF7FD] border-t-2 border-[#129AE8]/30 flex justify-around items-center pt-1.5 pb-[clamp(0.35rem,env(safe-area-inset-bottom),0.85rem)] shadow-[0_-6px_20px_rgba(18,154,232,0.08)] z-50 transition-all duration-300 select-none"
          id="mobile-bottom-nav"
        >
          {/* Home Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "home") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["home"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("home");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-home"
          >
            <HomeIcon 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "home" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "home" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Home
            </span>
          </button>

          {/* Rankings Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "rankings") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["rankings"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("rankings");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-rankings"
          >
            <Trophy 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "rankings" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "rankings" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Rankings
            </span>
          </button>

          {/* Packages Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "packages") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["packages"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("packages");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-packages"
          >
            <Tag 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "packages" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "packages" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Packages
            </span>
          </button>

          {/* Profile Tab */}
          <button
            onClick={() => {
              setDrawerOpen(false);
              if (currentScreen === "profile") {
                mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                scrollPositionsRef.current["profile"] = 0;
              } else {
                attemptExitQuiz(() => {
                  shouldRestoreNextScrollRef.current = false;
                  setCurrentScreen("profile");
                });
              }
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-profile"
          >
            <CircleUser 
              className={`w-5 h-5 transition-colors ${
                currentScreen === "profile" ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "profile" ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Profile
            </span>
          </button>

          {/* Others/Menu Tab */}
          <button
            onClick={() => {
              setDrawerOpen(!drawerOpen);
              if (soundEnabled) quizAudio.playClick();
            }}
            className="flex flex-col items-center justify-center flex-1 py-1 active:scale-95 transition-transform cursor-pointer"
            id="bottom-nav-others"
          >
            <Menu 
              className={`w-5 h-5 transition-colors ${
                drawerOpen ? "text-[#129AE8]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                drawerOpen ? "text-[#129AE8]" : "text-slate-500"
              }`}
            >
              Others
            </span>
          </button>
        </nav>

        {/* Offline Connection Warning Modal Popup */}
        {showOfflineWarning && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] max-w-sm w-[92%] bg-slate-900/95 text-white p-4 rounded-2xl shadow-2xl border border-red-500/50 backdrop-blur-md flex items-center gap-3 animate-fade-in">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
              <WifiOff className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-black text-red-400 tracking-wide">ইন্টারনেট কানেকশন নেই!</h4>
              <p className="text-[11px] font-bold text-slate-200 leading-snug">
                লাইভ কুইজে অংশ নিতে দয়া করে ইন্টারনেট কানেক্ট করুন।
              </p>
            </div>
            <button 
              onClick={() => setShowOfflineWarning(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <HomeQuickToolAndQuitModals
          showQuitConfirmModal={showQuitConfirmModal}
          setShowQuitConfirmModal={setShowQuitConfirmModal}
          takingExamModal={takingExamModal}
          setTakingExamModal={setTakingExamModal}
          setExamSubmitted={setExamSubmitted}
          submittedCount={submittedCount}
          questionsLength={questions.length}
          setPendingNavigation={setPendingNavigation}
          setDrawerOpen={setDrawerOpen}
          finishQuizEarly={finishQuizEarly}
          quickToolModal={quickToolModal}
          setQuickToolModal={setQuickToolModal}
          selectedCourseDetail={selectedCourseDetail}
          selectedPrepSubject={selectedPrepSubject}
          allPrepSubjectsData={allPrepSubjectsData}
        />

        <HomeExamArenaModals
          archiveModalOpen={archiveModalOpen}
          setArchiveModalOpen={setArchiveModalOpen}
          allCoursesData={allCoursesData}
          allPrepSubjectsData={allPrepSubjectsData}
          examPapers={examPapers}
          viewingPaperModal={viewingPaperModal}
          setViewingPaperModal={setViewingPaperModal}
          paperFilterSubject={paperFilterSubject}
          setPaperFilterSubject={setPaperFilterSubject}
          revealedAnswers={revealedAnswers}
          setRevealedAnswers={setRevealedAnswers}
          revealedExplanations={revealedExplanations}
          setRevealedExplanations={setRevealedExplanations}
          takingExamModal={takingExamModal}
          setTakingExamModal={setTakingExamModal}
          examTimer={examTimer}
          examUserAnswers={examUserAnswers}
          examSubmitted={examSubmitted}
          examResultSummary={examResultSummary}
          showExamSubmitConfirmModal={showExamSubmitConfirmModal}
          setShowExamSubmitConfirmModal={setShowExamSubmitConfirmModal}
          setShowQuitConfirmModal={setShowQuitConfirmModal}
          setViewingAnswerSheetData={setViewingAnswerSheetData}
          soundEnabled={soundEnabled}
          handleOpenTakeExam={handleOpenTakeExam}
          handleOpenViewPaper={handleOpenViewPaper}
          handleOptionSelectExam={handleOptionSelectExam}
          handleFinishExam={handleFinishExam}
        />

        {/* Apple UI Package Purchase Modal (Email Required + bKash / Nagad / Rocket Manual Payment) */}
        <HomePurchaseModal
          selectedPurchasePkg={selectedPurchasePkg}
          selectedManualMethod={selectedManualMethod}
          setSelectedManualMethod={setSelectedManualMethod}
          manualPaymentError={manualPaymentError}
          setManualPaymentError={setManualPaymentError}
          manualPaymentSuccessMsg={manualPaymentSuccessMsg}
          manualSenderNumber={manualSenderNumber}
          setManualSenderNumber={setManualSenderNumber}
          copiedManualNumber={copiedManualNumber}
          isSubmittingManualPayment={isSubmittingManualPayment}
          isLoggedIn={isLoggedIn}
          currentUser={currentUser}
          soundEnabled={soundEnabled}
          closePackagePurchaseModal={closePackagePurchaseModal}
          handleShareLink={handleShareLink}
          handleRequireEmailAuthForPackage={handleRequireEmailAuthForPackage}
          handleSubmitManualPayment={handleSubmitManualPayment}
          handleCopyManualTargetNumber={handleCopyManualTargetNumber}
        />

        {/* ========================================================= */}
        {/* ANSWER SHEET / DETAILED RESULT CARD MODAL                  */}
        {/* ========================================================= */}
        <HomeAnswerSheetModal
          viewingAnswerSheetData={viewingAnswerSheetData}
          onClose={() => setViewingAnswerSheetData(null)}
        />

        {/* DESKTOP MODALS */}
        <HomeDesktopModals
          showContactModal={showContactModal}
          onCloseContactModal={() => setShowContactModal(false)}
          showAboutModal={showAboutModal}
          onCloseAboutModal={() => setShowAboutModal(false)}
          isEditProfileOpen={isEditProfileOpen}
          onCloseEditProfile={() => {
            setIsEditProfileOpen(false);
            setEditProfileError("");
            setEditProfileSuccess("");
          }}
          editProfileError={editProfileError}
          editProfileSuccess={editProfileSuccess}
          profileAvatarUrl={profileAvatarUrl}
          profileName={profileName}
          onChangeProfileName={setProfileName}
          profilePhone={profilePhone}
          onChangeProfilePhone={setProfilePhone}
          profileEmail={profileEmail}
          onChangeProfileEmail={setProfileEmail}
          profileId={profileId}
          isSavingProfile={isSavingProfile}
          onSubmitProfile={handleSaveProfile}
          isChangePasswordOpen={isChangePasswordOpen}
          onCloseChangePassword={() => {
            setIsChangePasswordOpen(false);
            setChangePasswordError("");
            setChangePasswordSuccess("");
          }}
          changePasswordError={changePasswordError}
          changePasswordSuccess={changePasswordSuccess}
          currentPasswordInput={currentPasswordInput}
          onChangeCurrentPasswordInput={setCurrentPasswordInput}
          newPasswordInput={newPasswordInput}
          onChangeNewPasswordInput={setNewPasswordInput}
          confirmNewPasswordInput={confirmNewPasswordInput}
          onChangeConfirmNewPasswordInput={setConfirmNewPasswordInput}
          isChangingPassword={isChangingPassword}
          onSubmitPassword={handleUpdatePassword}
          showNotificationModal={showNotificationModal}
          onCloseNotificationModal={() => setShowNotificationModal(false)}
          showSettingsModal={showSettingsModal}
          onCloseSettingsModal={() => setShowSettingsModal(false)}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />

        {/* Live Exam Details Apple UI Modal */}
        {selectedLiveExamModal && (
          <div className="fixed inset-0 z-[140] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-100 relative animate-scale-up">
              
              {/* Top Badge & Close button */}
              <div className="flex items-center justify-between">
                <span className="bg-blue-100 text-[#129AE8] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#129AE8] animate-ping"></span>
                  🔴 লাইভ পরীক্ষা বিবরণ
                </span>
                <div className="flex items-center gap-1.5">
                  <button 
                    type="button"
                    onClick={() => {
                      handleShareLink({
                        view: "exam",
                        id: selectedLiveExamModal.id,
                        title: selectedLiveExamModal.title,
                        text: `${selectedLiveExamModal.title} - JobMaster লাইভ পরীক্ষায় অংশ নিন!`
                      });
                    }}
                    className="px-2.5 py-1 text-slate-600 hover:text-[#129AE8] bg-slate-100 hover:bg-blue-50 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                    title="পরীক্ষা লিংক শেয়ার করুন"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                  <button 
                    onClick={() => setSelectedLiveExamModal(null)}
                    className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Exam Title & Course */}
              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  {selectedLiveExamModal.title}
                </h3>
                <p className="text-xs font-extrabold text-[#129AE8]">
                  {getPaperSubjectDisplayName(selectedLiveExamModal)}
                </p>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-extrabold text-slate-700">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>প্রশ্ন: {selectedLiveExamModal.questions?.length || selectedLiveExamModal.questionCount || 10} টি</span>
                </div>
                <div className="flex items-center gap-2">
                  <Timer className="w-4 h-4 text-purple-500 shrink-0" />
                  <span>সময়: {Math.ceil(((selectedLiveExamModal.questions?.length || selectedLiveExamModal.questionCount || 10) * 36) / 60)} মিনিট</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>মোট নম্বর: {selectedLiveExamModal.totalMarks || selectedLiveExamModal.questions?.length || 10}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>নেগেটিভ মার্কস: ০.৫০</span>
                </div>
              </div>

              {selectedLiveExamModal.topic && selectedLiveExamModal.topic.trim() !== "" && (
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-2xl text-xs font-semibold text-slate-700 space-y-0.5">
                  <span className="font-black text-[#129AE8] block text-[11px]">টপিক / বিষয়বস্তু:</span>
                  <p>{selectedLiveExamModal.topic}</p>
                </div>
              )}

              {/* Live Running Timer Box & Participants */}
              <div className="p-3 bg-rose-50/80 border border-rose-100 rounded-2xl flex items-center justify-between text-xs font-bold text-rose-700">
                <span className="flex items-center gap-1.5 font-extrabold text-slate-700">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                  <span>{getExamParticipantDisplay(selectedLiveExamModal.startDateTime, selectedLiveExamModal.createdAt, examParticipantCounts[selectedLiveExamModal.id] || 0)}</span>
                </span>
                <span className="font-black text-rose-600 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatLiveElapsed(selectedLiveExamModal.startDateTime, selectedLiveExamModal.createdAt, selectedLiveExamModal.endDateTime)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setSelectedLiveExamModal(null)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-2xl text-xs transition-all active:scale-95 cursor-pointer"
                >
                  বাতিল করুন
                </button>
                <button
                  onClick={() => {
                    const paperToTake = selectedLiveExamModal;
                    setSelectedLiveExamModal(null);
                    handleOpenTakeExam(paperToTake);
                  }}
                  className="w-full py-3 bg-gradient-to-r from-[#129AE8] to-[#0E82C6] hover:from-[#0E82C6] hover:to-[#0B6AA3] text-white font-extrabold rounded-2xl text-xs shadow-md shadow-blue-600/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  পরীক্ষা শুরু করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Smart Custom Exam Half-Screen Bottom Sheet (Subject / Question Count) */}
        {activeCustomSheet && (
          <div
            className={`fixed inset-0 z-[115] flex items-end justify-center transition-opacity duration-300 ${
              isCustomSheetVisible ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* Dim Backdrop */}
            <div
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
              onClick={closeCustomSheet}
            />

            {/* Sliding Sheet Container */}
            <div
              className={`relative w-full max-w-lg bg-white rounded-t-[2rem] shadow-2xl border-t border-slate-100 max-h-[76vh] flex flex-col transform transition-transform duration-300 ease-out ${
                isCustomSheetVisible ? "translate-y-0" : "translate-y-full"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle */}
              <div className="pt-2.5 pb-1 flex justify-center shrink-0">
                <div className="w-11 h-1.5 rounded-full bg-slate-300/90" />
              </div>

              {/* Sheet Header with Top-Right Close (Cross) Button */}
              <div className="px-4 sm:px-5 pb-3 pt-1 flex items-center justify-between gap-2 border-b border-slate-100 shrink-0">
                <div className="min-w-0 text-left">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                    {activeCustomSheet === "subject" ? "সাবজেক্ট সিলেক্ট করুন" : "প্রশ্ন সংখ্যা সিলেক্ট করুন"}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                    {activeCustomSheet === "subject"
                      ? "যেকোনো একটি বিষয় বেছে ক্রস (×) বাটনে ক্লিক করুন"
                      : "কতটি প্রশ্নে পরীক্ষা দিতে চান বেছে নিন"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {activeCustomSheet === "subject" && (
                    <button
                      type="button"
                      onClick={() => loadCustomExamSubjects(true)}
                      disabled={isLoadingCustomSubjects}
                      title="রিফ্রেশ"
                      className="p-2 text-slate-500 hover:text-[#129AE8] hover:bg-blue-50 rounded-full transition-all cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingCustomSubjects ? "animate-spin" : ""}`} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeCustomSheet}
                    aria-label="বন্ধ করুন"
                    className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full transition-all active:scale-95 cursor-pointer"
                  >
                    <X className="w-4.5 h-4.5 stroke-[2.4]" />
                  </button>
                </div>
              </div>

              {/* Sheet Body */}
              <div className="p-4 sm:p-5 overflow-y-auto pb-8">
                {activeCustomSheet === "subject" ? (
                  isLoadingCustomSubjects ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-12 rounded-xl border border-slate-200/80 bg-slate-50 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : customSubjectsError ? (
                    <div className="py-6 text-center space-y-3">
                      <p className="text-xs sm:text-sm font-bold text-slate-600">{customSubjectsError}</p>
                      <button
                        type="button"
                        onClick={() => loadCustomExamSubjects(true)}
                        className="px-4 py-2 bg-[#129AE8] hover:bg-blue-700 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>আবার চেষ্টা করুন</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {customExamSubjects.map((subj) => {
                        const isSelected = selectedCustomSubject?.name === subj.name;
                        return (
                          <button
                            key={subj.name}
                            type="button"
                            onClick={() => {
                              if (soundEnabled) quizAudio.playClick();
                              setSelectedCustomSubject(subj);
                            }}
                            className={`px-3 py-3 rounded-xl border text-left transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2.5 min-w-0 ${
                              isSelected
                                ? "bg-blue-50/90 border-[#129AE8] shadow-xs shadow-blue-600/10"
                                : "bg-white border-slate-200/90 hover:border-blue-300"
                            }`}
                          >
                            {/* Radio Circle */}
                            <span
                              className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected ? "border-[#129AE8]" : "border-slate-400"
                              }`}
                            >
                              {isSelected && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#129AE8]" />
                              )}
                            </span>

                            <span
                              className={`text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 min-w-0 flex-1 ${
                                isSelected ? "text-[#0B6AA3]" : "text-slate-800"
                              }`}
                            >
                              {subj.bnName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {([10, 20, 50] as const).map((cnt) => {
                      const isSelected = selectedCustomCount === cnt;
                      const effectiveCnt = selectedCustomSubject ? Math.min(cnt, selectedCustomSubject.count) : cnt;
                      const mins = Math.ceil((effectiveCnt * 36) / 60);
                      return (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            if (soundEnabled) quizAudio.playClick();
                            setSelectedCustomCount(cnt);
                          }}
                          className={`px-3.5 py-3.5 rounded-xl border text-left transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2.5 min-w-0 ${
                            isSelected
                              ? "bg-blue-50/90 border-[#129AE8] shadow-xs shadow-blue-600/10"
                              : "bg-white border-slate-200/90 hover:border-blue-300"
                          }`}
                        >
                          {/* Radio Circle */}
                          <span
                            className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isSelected ? "border-[#129AE8]" : "border-slate-400"
                            }`}
                          >
                            {isSelected && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#129AE8]" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span
                              className={`text-xs sm:text-sm font-black block leading-tight ${
                                isSelected ? "text-[#0B6AA3]" : "text-slate-800"
                              }`}
                            >
                              {toBanglaDigits(cnt)} টি প্রশ্ন
                            </span>
                            <span className="text-[10.5px] font-bold text-slate-400 block mt-0.5">
                              সময়: {toBanglaDigits(mins)} মিনিট
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Auth Protection Modal */}
        <AuthModal
          isOpen={showAuthModal}
          initialMode={authModalMode}
          customTitle={authModalCustomTitle}
          customSubtitle={authModalCustomSubtitle}
          onClose={handleCloseAuthModal}
          onAuthSuccess={handleAuthSuccess}
        />

        {/* Offline Exam Start & Execution Component */}
        <ExamStartModal
          paper={takingExamModal}
          isOpen={false}
          onClose={() => setTakingExamModal(null)}
          onSubmitExam={(paper, answers, timeSpent) => {
            setTakingExamModal(null);
            setExamUserAnswers(answers);
            setExamSubmitted(true);
            incrementExamParticipantCount(paper.id).then((updatedCounts) => {
              if (updatedCounts) {
                setExamParticipantCounts(updatedCounts);
              }
            });
            // Calculate exam score and result summary
            const questions = paper.questions || [];
            let correct = 0;
            let wrong = 0;
            let skipped = 0;
            questions.forEach((q, idx) => {
              const userAns = answers[idx];
              const correctIdx = (q as any).correctAnswer ?? (q as any).correctIndex ?? q.correctOptionIndex ?? 0;
              if (userAns === undefined) {
                skipped++;
              } else if (userAns === correctIdx) {
                correct++;
              } else {
                wrong++;
              }
            });
            const marks = correct * 1 - wrong * 0.25;
            setExamResultSummary({
              totalQuestions: questions.length,
              correct,
              wrong,
              skipped,
              marks: Math.max(0, marks),
              timeSpentSeconds: timeSpent,
            });
            if (questions.length > 0) {
              recordQuestionStats({
                seen: questions.length,
                correct,
                wrong,
                skipped,
              });
            }
            if (soundEnabled) quizAudio.playSuccess();
          }}
        />

        {/* Intro Special Offer Popup Modal */}
        {appSettings?.popupNotification?.enabled !== false && (
          <IntroOffer 
            config={appSettings?.popupNotification}
            disabled={showWelcomeLoginPopup || currentScreen === "auth" || currentScreen === "quiz" || takingExamModal !== null || (typeof window !== "undefined" && (window.location.search.includes("quiz") || window.location.search.includes("live-quiz")))} 
            onAction={(targetScreen) => setCurrentScreen((targetScreen as any) || "all-live-exams")} 
          />
        )}

        {/* Soft-Prompt Push Notification Modal */}
        <PushPermissionModal
          isOpen={showSoftPrompt && currentScreen !== "auth" && currentScreen !== "quiz" && !showAuthModal && !showWelcomeLoginPopup}
          onAccept={handleAcceptSoftPrompt}
          onDismiss={handleDismissSoftPrompt}
        />

        {/* Quiz Gift Contest Rules Modal */}
        <QuizGiftRulesModal
          isOpen={showQuizGiftRulesModal}
          onClose={handleCloseQuizGiftRules}
        />

        <HomeGlobalOverlays
          showLogoutConfirmModal={showLogoutConfirmModal}
          setShowLogoutConfirmModal={setShowLogoutConfirmModal}
          handleSignOut={handleSignOut}
          isPaperLoading={isPaperLoading}
          showWelcomeLoginPopup={showWelcomeLoginPopup}
          isLoggedIn={isLoggedIn}
          handleDismissWelcomeLoginPopup={handleDismissWelcomeLoginPopup}
          handleConfirmWelcomeLoginPopup={handleConfirmWelcomeLoginPopup}
          showLectureSheetProModal={showLectureSheetProModal}
          setShowLectureSheetProModal={setShowLectureSheetProModal}
          onGoToPackages={() => {
            setPreviousScreen(currentScreen);
            setCurrentScreen("packages");
          }}
          shareToastMessage={shareToastMessage}
          toastType={toastType}
          soundEnabled={soundEnabled}
        />

      </div>

    </div>
    </PwaProvider>
  );
}
