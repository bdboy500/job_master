"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import type { Question } from "@/src/data";
import { type ExamPaper, DEFAULT_EXAM_PAPERS } from "@/src/lib/exams";
import { type PackageItem, DEFAULT_PACKAGES } from "@/src/lib/packages";
import {
  type CourseItem,
  type PrepSubjectItem,
  type ProSectionItem,
  type SubCategoryItem,
  DEFAULT_PRO_SECTION,
  getCachedProSection,
  getCachedQbSubjects,
} from "@/src/lib/courses_and_subjects";
import {
  type JobCircularCategory,
  type JobCircularPost,
  DEFAULT_JOB_CIRCULAR_CATEGORIES,
} from "@/src/lib/job_circulars";
import { type AppSettings, getCachedAppSettings } from "@/src/lib/app_settings";
import type { UserProfile } from "@/src/lib/user_profiles";
import type { LectureSubjectId } from "@/src/lib/lecture_sheets";
import { useAppNavigationHistory } from "@/src/hooks/useBackButton";
import { useOneSignal } from "@/src/hooks/useOneSignal";
import { ALL_COURSES_DATA } from "@/src/lib/home_helpers";
import {
  HOME_ICON_MAP,
  HOME_PRO_SECTION_DATA,
  DEFAULT_PREP_SUBJECTS_DATA,
  formatBengaliExamDateHelper,
  isQuestionBankTargetHelper,
  resolvePaperSubjectDisplayName,
  type DrawerModalId,
  type HomeScreenId,
  type SelectedPrepSubSubject,
} from "./homeUtils";
import { useHomeEnvironment } from "./useHomeEnvironment";
import { useHomeScrollAndDrawerLock } from "./useHomeScrollAndDrawerLock";
import { useHomeUserStats } from "./useHomeUserStats";
import { useHomeRoutineAndShare } from "./useHomeRoutineAndShare";
import { useLiveExamCarousel } from "./useLiveExamCarousel";
import { useHomeExamEngine } from "./useHomeExamEngine";
import { useHomeQuizEngine } from "./useHomeQuizEngine";
import { useHomeAuthAndBilling } from "./useHomeAuthAndBilling";
import { useHomeDataBootstrap } from "./useHomeDataBootstrap";
import { useHomeDeepLink } from "./useHomeDeepLink";

export function useHomeController() {
  const router = useRouter();

  // Environment, install prompt, Android ad state & page visibility
  const { showInstallAppButton, isAndroidAdPlaying, isPageHidden } = useHomeEnvironment(router);

  // Navigation & Screen State
  const [currentScreen, setCurrentScreen] = useState<HomeScreenId>("home");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedCourseDetail, setSelectedCourseDetail] = useState<any | null>(null);
  const [previousScreen, setPreviousScreen] = useState<HomeScreenId>("home");
  const [courseOriginScreen, setCourseOriginScreen] = useState<"home" | "courses" | "search">(
    "home"
  );
  const [coursesViewMode, setCoursesViewMode] = useState<"subjects" | "sub-courses">("subjects");
  const [selectedPrepSubject, setSelectedPrepSubject] = useState<string>("");
  const [prepSubjectOrigin, setPrepSubjectOrigin] = useState<HomeScreenId>("home");

  // Lecture Sheet State
  const [lectureSheetHeaderTitle, setLectureSheetHeaderTitle] = useState<string | null>(null);
  const [initialLectureSubjectId, setInitialLectureSubjectId] = useState<LectureSubjectId | null>(
    null
  );
  const [initialLectureSheetId, setInitialLectureSheetId] = useState<string | null>(null);
  const [lectureSheetNavState, setLectureSheetNavState] = useState<{
    subjectId: LectureSubjectId | null;
    modalSheetId: string | null;
    readingSheetId: string | null;
  }>({ subjectId: null, modalSheetId: null, readingSheetId: null });
  const lectureSheetBackRef = useRef<(() => boolean) | null>(null);
  const handleLectureSheetBack = useCallback(() => {
    return lectureSheetBackRef.current?.() ?? false;
  }, []);
  const handleLectureNavStateChange = useCallback(
    (next: {
      subjectId: LectureSubjectId | null;
      modalSheetId: string | null;
      readingSheetId: string | null;
    }) => {
      setLectureSheetNavState((prev) =>
        prev.subjectId === next.subjectId &&
        prev.modalSheetId === next.modalSheetId &&
        prev.readingSheetId === next.readingSheetId
          ? prev
          : next
      );
    },
    []
  );
  useEffect(() => {
    if (currentScreen !== "lecture-sheets") {
      setInitialLectureSubjectId(null);
      setInitialLectureSheetId(null);
    }
    if (currentScreen !== "lecture-sheets" && currentScreen !== "pdf-section") {
      setLectureSheetNavState((prev) =>
        prev.subjectId === null && prev.modalSheetId === null && prev.readingSheetId === null
          ? prev
          : { subjectId: null, modalSheetId: null, readingSheetId: null }
      );
    }
  }, [currentScreen]);

  const [showLectureSheetProModal, setShowLectureSheetProModal] = useState<boolean>(false);
  const [selectedPrepSubSubject, setSelectedPrepSubSubject] =
    useState<SelectedPrepSubSubject | null>(null);
  const [selectedLevel3Topic, setSelectedLevel3Topic] = useState<string | null>(null);
  const [selectedPrepExamTypeFilter, setSelectedPrepExamTypeFilter] = useState<
    "daily" | "weekly" | "subject" | null
  >(null);
  const [prepSubjectSearchQuery, setPrepSubjectSearchQuery] = useState<string>("");
  const [isProSectionActive, setIsProSectionActive] = useState<boolean>(false);
  const [isQuestionBankActive, setIsQuestionBankActive] = useState<boolean>(false);

  // Drawer & Overlay States
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<"BN" | "EN">("BN");
  const [activeDrawerModal, setActiveDrawerModal] = useState<DrawerModalId>("none");

  // Shared Auth & Profile States
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [authHydrated, setAuthHydrated] = useState<boolean>(false);
  const [showWelcomeLoginPopup, setShowWelcomeLoginPopup] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">("signin");
  const [authModalCustomTitle, setAuthModalCustomTitle] = useState<string>("");
  const [authModalCustomSubtitle, setAuthModalCustomSubtitle] = useState<string>("");
  const [pendingExamAction, setPendingExamAction] = useState<(() => void) | null>(null);
  const [profileName, setProfileName] = useState<string>("Guest User");
  const [profileEmail, setProfileEmail] = useState<string>("guest@jobmaster.com");
  const [profilePhone, setProfilePhone] = useState<string>("");
  const [profileId, setProfileId] = useState<string>("");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState<string>("");

  // Dynamic Dataset States
  const [examPapers, setExamPapers] = useState<ExamPaper[]>(DEFAULT_EXAM_PAPERS);
  const [examParticipantCounts, setExamParticipantCounts] = useState<Record<string, number>>({});
  const [isExamsLoading, setIsExamsLoading] = useState<boolean>(false);
  const [packagesList, setPackagesList] = useState<PackageItem[]>(DEFAULT_PACKAGES);
  const [coursesList, setCoursesList] = useState<CourseItem[]>([]);
  const [prepSubjectsList, setPrepSubjectsList] = useState<PrepSubjectItem[]>([]);
  const [proSectionList, setProSectionList] = useState<ProSectionItem[]>(getCachedProSection());
  const [qbSubjectsList, setQbSubjectsList] = useState<SubCategoryItem[]>(() =>
    getCachedQbSubjects()
  );
  const [jobCircularCategories, setJobCircularCategories] = useState<JobCircularCategory[]>(
    DEFAULT_JOB_CIRCULAR_CATEGORIES
  );
  const [jobCircularPosts, setJobCircularPosts] = useState<JobCircularPost[]>([]);
  const [isCircularPostsLoading, setIsCircularPostsLoading] = useState<boolean>(false);
  const [selectedCircularCategoryId, setSelectedCircularCategoryId] = useState<string>("all");
  const [selectedCircularPost, setSelectedCircularPost] = useState<JobCircularPost | null>(null);
  const [showCircularApplyLinkBox, setShowCircularApplyLinkBox] = useState<boolean>(false);
  const [circularApplyLinkCopied, setCircularApplyLinkCopied] = useState<boolean>(false);
  const [circularSearchQuery, setCircularSearchQuery] = useState<string>("");
  const [appSettings, setAppSettings] = useState<AppSettings>(getCachedAppSettings());
  const [activeExamSection, setActiveExamSection] = useState<
    "daily" | "weekly" | "subject" | "special" | null
  >(null);

  // Quick Tools & Desktop Navigation Modals
  const [archiveModalOpen, setArchiveModalOpen] = useState<boolean>(false);
  const [quickToolModal, setQuickToolModal] = useState<{ name: string; icon: string } | null>(null);
  const [showContactModal, setShowContactModal] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);
  const [showSearchModal, setShowSearchModal] = useState<boolean>(false);
  const [showNotificationModal, setShowNotificationModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [desktopSearchQuery, setDesktopSearchQuery] = useState<string>("");
  const [searchCategoryFilter, setSearchCategoryFilter] = useState<
    "all" | "exams" | "courses" | "subjects" | "questions"
  >("all");

  // Leaderboard & Settings
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState<number>(0);
  const [isRefreshingLeaderboard, setIsRefreshingLeaderboard] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [coursesSearchQuery] = useState<string>("");

  // Routine, Test History, Share Link & Toast Engine
  const routineAndShare = useHomeRoutineAndShare(soundEnabled);
  const {
    routineTasks,
    setRoutineTasks,
    newRoutineText,
    setNewRoutineText,
    newRoutineCategory,
    setNewRoutineCategory,
    takenTests,
    setTakenTests,
    shareToastMessage,
    toastType,
    showShareToast,
    saveTakenTests,
    handleShareLink,
    handleToggleRoutine,
    handleAddRoutine,
    handleDeleteRoutine,
    handleClearTestHistory,
    completedRoutineCount,
    routinePercentage,
  } = routineAndShare;

  // Scroll Restoration & Drawer Pull-To-Refresh Lock
  const {
    mainScrollContainerRef,
    scrollPositionsRef,
    shouldRestoreNextScrollRef,
    markBackNavigation,
    handleMainContainerScroll,
  } = useHomeScrollAndDrawerLock({
    drawerOpen,
    currentScreen,
    selectedCourseDetailId: selectedCourseDetail?.id,
    selectedCourseId,
    activeExamSection,
    selectedPrepSubject,
    selectedPrepSubSubject,
    selectedCircularPost,
  });

  // Per-User Cumulative Question Stats
  const activeStatsEmail = isLoggedIn ? currentUser?.email || profileEmail : "";
  const activeStatsUserId = isLoggedIn ? currentUser?.id || "" : "";
  const { userQuestionStats, recordQuestionStats } = useHomeUserStats({
    activeStatsEmail,
    activeStatsUserId,
    currentScreen,
  });

  // Bridge refs to avoid circular hook initialization
  const handleOpenTakeExamDirectlyRef = useRef<
    (paper: ExamPaper, options?: { skipStartAd?: boolean }) => Promise<void>
  >(async () => {});
  const startQuizFlowRef = useRef<
    (
      title: string,
      subtitle: string,
      customQuestionSet?: Question[],
      skipAuthCheck?: boolean
    ) => void
  >(() => {});
  const handleOneSignalLogoutRef = useRef<() => Promise<void>>(async () => {});

  const openAuthScreenDirect = useCallback(
    (mode: "signin" | "signup" = "signin") => {
      setPreviousScreen(currentScreen === "auth" ? "home" : currentScreen);
      setAuthModalMode(mode);
      setCurrentScreen("auth");
      setShowAuthModal(false);
    },
    [currentScreen]
  );

  // 1. Live Exam Carousel
  const liveCarousel = useLiveExamCarousel(examPapers);

  // 2. Exam Taking, Paper Viewing & Smart Custom Exam Engine
  const examEngine = useHomeExamEngine({
    currentScreen,
    soundEnabled,
    isAndroidAdPlaying,
    isPageHidden,
    takenTests,
    saveTakenTests,
    currentUser,
    profileEmail,
    profileName,
    profileId,
    profileAvatarUrl,
    setExamPapers,
    setExamParticipantCounts,
    setCurrentScreen,
    setPreviousScreen,
    recordQuestionStats,
    showShareToast,
  });
  handleOpenTakeExamDirectlyRef.current = examEngine.handleOpenTakeExamDirectly;

  // 3. Quiz Engine
  const quizEngine = useHomeQuizEngine({
    currentScreen,
    setCurrentScreen,
    soundEnabled,
    isAndroidAdPlaying,
    isPageHidden,
    isLoggedIn,
    currentUser,
    profileEmail,
    profileName,
    profileId,
    profileAvatarUrl,
    takenTests,
    saveTakenTests,
    recordQuestionStats,
    showShareToast,
    openAuthScreen: openAuthScreenDirect,
    setShowWelcomeLoginPopup,
    setAuthModalCustomSubtitle,
    setPendingExamAction,
    mainScrollContainerRef,
    shouldRestoreNextScrollRef,
  });
  startQuizFlowRef.current = quizEngine.startQuizFlow;

  // 4. Auth, Profile & Manual Payment / Subscription Engine
  const authBilling = useHomeAuthAndBilling({
    currentScreen,
    setCurrentScreen,
    previousScreen,
    setPreviousScreen,
    soundEnabled,
    isLoggedIn,
    setIsLoggedIn,
    authHydrated,
    setAuthHydrated,
    currentUser,
    setCurrentUser,
    showAuthModal,
    setShowAuthModal,
    authModalMode,
    setAuthModalMode,
    authModalCustomTitle,
    setAuthModalCustomTitle,
    authModalCustomSubtitle,
    setAuthModalCustomSubtitle,
    pendingExamAction,
    setPendingExamAction,
    showWelcomeLoginPopup,
    setShowWelcomeLoginPopup,
    profileName,
    setProfileName,
    profileEmail,
    setProfileEmail,
    profilePhone,
    setProfilePhone,
    profileId,
    setProfileId,
    profileAvatarUrl,
    setProfileAvatarUrl,
    examPapers,
    setExamPapers,
    packagesList,
    setPackagesList,
    takingExamModal: examEngine.takingExamModal,
    setTakingExamModal: examEngine.setTakingExamModal,
    setQuizStarted: quizEngine.setQuizStarted,
    setLoading: quizEngine.setLoading,
    setDrawerOpen,
    shouldRestoreNextScrollRef,
    handleOpenTakeExamDirectlyRef,
    startQuizFlowRef,
    handleOneSignalLogoutRef,
  });

  // 5. PWA Navigation History Sync
  useAppNavigationHistory(
    {
      currentScreen,
      selectedCourseId,
      selectedCourseDetail,
      selectedPrepSubject,
      selectedPrepSubSubject,
      selectedLevel3Topic,
      selectedPrepExamTypeFilter,
      activeExamSection,
      drawerOpen,
      activeDrawerModal,
      showAuthModal,
      showContactModal,
      showAboutModal,
      showSearchModal,
      showNotificationModal,
      showSettingsModal,
      showLogoutConfirmModal: authBilling.showLogoutConfirmModal,
      showQuitConfirmModal: quizEngine.showQuitConfirmModal,
      showExamSubmitConfirmModal: examEngine.showExamSubmitConfirmModal,
      isEditProfileOpen: authBilling.isEditProfileOpen,
      isChangePasswordOpen: authBilling.isChangePasswordOpen,
      selectedLiveExamModal: liveCarousel.selectedLiveExamModal,
      takingExamModal: examEngine.takingExamModal,
      examSubmitted: examEngine.examSubmitted,
      viewingAnswerSheetData: examEngine.viewingAnswerSheetData,
      viewingPaperModal: examEngine.viewingPaperModal,
      archiveModalOpen,
      quickToolModal,
      selectedPurchasePkg: authBilling.selectedPurchasePkg,
      quizStarted: quizEngine.quizStarted,
      isCompleted: quizEngine.isCompleted,
      isSubmitted: quizEngine.isSubmitted,
      isTimedOut: quizEngine.isTimedOut,
      activeQuizTitle: quizEngine.activeQuizTitle,
      searchQuery: desktopSearchQuery,
      previousScreen,
      courseOriginScreen,
      prepSubjectOrigin,
      selectedCircularPost,
      lectureSubjectId: lectureSheetNavState.subjectId,
      lectureModalSheetId: lectureSheetNavState.modalSheetId,
      lectureReadingSheetId: lectureSheetNavState.readingSheetId,
      activeCustomSheet: examEngine.activeCustomSheet,
    },
    {
      setCurrentScreen,
      setSelectedCourseId,
      setSelectedCourseDetail,
      setSelectedPrepSubject,
      setSelectedPrepSubSubject,
      setSelectedLevel3Topic,
      setSelectedPrepExamTypeFilter,
      setActiveExamSection,
      setDrawerOpen,
      setActiveDrawerModal,
      setShowAuthModal,
      setShowContactModal,
      setShowAboutModal,
      setShowSearchModal,
      setShowNotificationModal,
      setShowSettingsModal,
      setShowLogoutConfirmModal: authBilling.setShowLogoutConfirmModal,
      setShowQuitConfirmModal: quizEngine.setShowQuitConfirmModal,
      setShowExamSubmitConfirmModal: examEngine.setShowExamSubmitConfirmModal,
      setIsEditProfileOpen: authBilling.setIsEditProfileOpen,
      setIsChangePasswordOpen: authBilling.setIsChangePasswordOpen,
      setSelectedLiveExamModal: liveCarousel.setSelectedLiveExamModal,
      setTakingExamModal: examEngine.setTakingExamModal,
      setViewingAnswerSheetData: examEngine.setViewingAnswerSheetData,
      setViewingPaperModal: examEngine.setViewingPaperModal,
      setArchiveModalOpen,
      setQuickToolModal,
      setSelectedPurchasePkg: authBilling.setSelectedPurchasePkg,
      setQuizStarted: quizEngine.setQuizStarted,
      handleResetQuizToHome: quizEngine.handleResetQuizToHome,
      setSelectedCircularPost,
      handleLectureSheetBack,
      closeCustomSheetImmediate: examEngine.closeCustomSheetImmediate,
      onBackNavigate: markBackNavigation,
    }
  );

  // 6. OneSignal Push Notification Hook
  const {
    showSoftPrompt,
    handleAcceptSoftPrompt,
    handleDismissSoftPrompt,
    handleUserLogout: handleOneSignalLogout,
  } = useOneSignal({
    currentUserId: currentUser?.id || null,
    userRole: currentUser?.role || "user",
    userEmail: currentUser?.email,
    onDeepLink: (data) => {
      if (data?.type === "live_exam" && data?.targetId) {
        const targetPaper = examPapers.find((p) => p.id === data.targetId);
        if (targetPaper) {
          examEngine.handleOpenTakeExam(targetPaper);
        } else {
          setCurrentScreen("all-live-exams");
        }
      } else if (data?.type === "courses" || data?.type === "course") {
        setCurrentScreen("courses");
      } else if (data?.type === "routine") {
        setCurrentScreen("routine");
      }
    },
  });
  handleOneSignalLogoutRef.current = handleOneSignalLogout;

  // 7. Data Bootstrap, OAuth Session Sync & Real-Time Subscriptions
  useHomeDataBootstrap({
    currentScreen,
    examPapers,
    packagesList,
    coursesList,
    prepSubjectsList,
    proSectionList,
    qbSubjectsList,
    selectedCourseDetail,
    selectedPrepSubject,
    selectedPrepSubSubject,
    selectedCircularPost,
    isProSectionActive,
    isQuestionBankActive,
    currentUser,
    profileId,
    handleOpenTakeExamDirectlyRef,
    setRoutineTasks,
    setTakenTests,
    setSoundEnabled,
    setProfileAvatarUrl,
    setCurrentUser,
    setIsLoggedIn,
    setAuthHydrated,
    setShowAuthModal,
    setProfileName,
    setProfileEmail,
    setProfilePhone,
    setProfileId,
    setExamPapers,
    setIsExamsLoading,
    setExamParticipantCounts,
    setPackagesList,
    setCoursesList,
    setPrepSubjectsList,
    setProSectionList,
    setQbSubjectsList,
    setJobCircularCategories,
    setJobCircularPosts,
    setIsCircularPostsLoading,
    setShowCircularApplyLinkBox,
    setCircularApplyLinkCopied,
    setAppSettings,
    setCurrentScreen,
    setSelectedManualMethod: authBilling.setSelectedManualMethod,
    setManualSenderNumber: authBilling.setManualSenderNumber,
    setManualTrxId: authBilling.setManualTrxId,
    setManualPaymentError: authBilling.setManualPaymentError,
    setManualPaymentSuccessMsg: authBilling.setManualPaymentSuccessMsg,
    setCopiedManualNumber: authBilling.setCopiedManualNumber,
    setSelectedPurchasePkg: authBilling.setSelectedPurchasePkg,
    setPendingAutoStartLiveQuiz: quizEngine.setPendingAutoStartLiveQuiz,
    setSelectedCourseDetail,
    setSelectedPrepSubSubject,
  });

  // Derived Display Data
  const isQuestionBankTarget = useCallback((val?: string | null): boolean => {
    return isQuestionBankTargetHelper(val);
  }, []);

  const allProSectionData = useMemo(() => HOME_PRO_SECTION_DATA, []);

  const isCurrentSubjectProFeature = useMemo(() => {
    if (isQuestionBankActive) return false;
    if (!isProSectionActive && isQuestionBankTarget(selectedPrepSubject)) return false;
    if (isProSectionActive) return true;
    if (!selectedPrepSubject) return false;
    const target = selectedPrepSubject.trim().toLowerCase();
    if (isQuestionBankTarget(target)) return false;
    return (
      (allProSectionData || []).some(
        (p: any) =>
          p.name?.toLowerCase() === target ||
          p.id?.toLowerCase() === target ||
          (p.bnName && p.bnName.toLowerCase() === target)
      ) ||
      (proSectionList || []).some(
        (p: any) =>
          p.id !== "pro-question-bank" &&
          p.name?.trim() !== "প্রশ্ন ব্যাংক" &&
          (p.name?.toLowerCase() === target || p.id?.toLowerCase() === target)
      ) ||
      (DEFAULT_PRO_SECTION || []).some(
        (p: any) =>
          p.id !== "pro-question-bank" &&
          p.name?.trim() !== "প্রশ্ন ব্যাংক" &&
          (p.name?.toLowerCase() === target || p.id?.toLowerCase() === target)
      )
    );
  }, [
    isQuestionBankActive,
    isProSectionActive,
    selectedPrepSubject,
    allProSectionData,
    proSectionList,
    isQuestionBankTarget,
  ]);

  const allCoursesData = useMemo(() => {
    if (coursesList && coursesList.length > 0) {
      return coursesList.map((c) => ({
        ...c,
        icon: HOME_ICON_MAP[c.icon || "BookOpen"] || BookOpen,
      }));
    }
    return ALL_COURSES_DATA;
  }, [coursesList]);

  const allPrepSubjectsData = useMemo(() => {
    if (prepSubjectsList && prepSubjectsList.length > 0) {
      return prepSubjectsList.map((s) => ({
        ...s,
        icon: HOME_ICON_MAP[s.icon || "BookOpen"] || BookOpen,
        text: s.text || (s as any).iconColor || "text-blue-700",
      }));
    }
    return DEFAULT_PREP_SUBJECTS_DATA;
  }, [prepSubjectsList]);

  const formatBengaliExamDate = useCallback((dateStr?: string): string => {
    return formatBengaliExamDateHelper(dateStr);
  }, []);

  const getPaperSubjectDisplayName = useCallback(
    (paper: ExamPaper | null | undefined): string => {
      return resolvePaperSubjectDisplayName(
        paper,
        allCoursesData,
        allPrepSubjectsData,
        allProSectionData,
        qbSubjectsList
      );
    },
    [allCoursesData, allPrepSubjectsData, allProSectionData, qbSubjectsList]
  );

  // 8. Universal Deep Link Processing
  useHomeDeepLink({
    router,
    examPapers,
    packagesList,
    allCoursesData,
    allPrepSubjectsData,
    allProSectionData,
    qbSubjectsList,
    isQuestionBankTarget,
    startQuizFlow: quizEngine.startQuizFlow,
    setCurrentScreen,
    setSelectedLiveExamModal: liveCarousel.setSelectedLiveExamModal,
    setSelectedPurchasePkg: authBilling.setSelectedPurchasePkg,
    setSelectedCourseId,
    setSelectedCourseDetail,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setSelectedPrepSubject,
    setSelectedPrepSubSubject,
    setSelectedCircularCategoryId,
    setSelectedCircularPost,
    setDesktopSearchQuery,
    setActiveDrawerModal,
    setDrawerOpen,
  });

  const filteredCoursesList = useMemo(() => {
    return allCoursesData.filter((course) => {
      const query = coursesSearchQuery.toLowerCase();
      return (
        !query ||
        (course.name && course.name.toLowerCase().includes(query)) ||
        (course.title && course.title.toLowerCase().includes(query)) ||
        (course.desc && course.desc.toLowerCase().includes(query))
      );
    });
  }, [allCoursesData, coursesSearchQuery]);

  return useMemo(
    () => ({
      router,
      currentScreen,
      setCurrentScreen,
      selectedCourseId,
      setSelectedCourseId,
      selectedCourseDetail,
      setSelectedCourseDetail,
      previousScreen,
      setPreviousScreen,
      courseOriginScreen,
      setCourseOriginScreen,
      coursesViewMode,
      setCoursesViewMode,
      selectedPrepSubject,
      setSelectedPrepSubject,
      prepSubjectOrigin,
      setPrepSubjectOrigin,
      lectureSheetHeaderTitle,
      setLectureSheetHeaderTitle,
      initialLectureSubjectId,
      setInitialLectureSubjectId,
      initialLectureSheetId,
      setInitialLectureSheetId,
      lectureSheetBackRef,
      handleLectureNavStateChange,
      showLectureSheetProModal,
      setShowLectureSheetProModal,
      selectedPrepSubSubject,
      setSelectedPrepSubSubject,
      selectedLevel3Topic,
      setSelectedLevel3Topic,
      selectedPrepExamTypeFilter,
      setSelectedPrepExamTypeFilter,
      prepSubjectSearchQuery,
      setPrepSubjectSearchQuery,
      isProSectionActive,
      setIsProSectionActive,
      isQuestionBankActive,
      setIsQuestionBankActive,
      drawerOpen,
      setDrawerOpen,
      selectedLanguage,
      setSelectedLanguage,
      activeDrawerModal,
      setActiveDrawerModal,
      showInstallAppButton,
      isLoggedIn,
      showWelcomeLoginPopup,
      currentUser,
      showAuthModal,
      authModalMode,
      setAuthModalMode,
      authModalCustomTitle,
      authModalCustomSubtitle,
      profileName,
      setProfileName,
      profileEmail,
      setProfileEmail,
      profilePhone,
      setProfilePhone,
      profileId,
      setProfileId,
      profileAvatarUrl,
      examPapers,
      setExamPapers,
      examParticipantCounts,
      setExamParticipantCounts,
      isExamsLoading,
      setIsExamsLoading,
      packagesList,
      prepSubjectsList,
      proSectionList,
      qbSubjectsList,
      jobCircularCategories,
      jobCircularPosts,
      setJobCircularPosts,
      isCircularPostsLoading,
      selectedCircularCategoryId,
      setSelectedCircularCategoryId,
      selectedCircularPost,
      setSelectedCircularPost,
      showCircularApplyLinkBox,
      setShowCircularApplyLinkBox,
      circularApplyLinkCopied,
      setCircularApplyLinkCopied,
      circularSearchQuery,
      setCircularSearchQuery,
      appSettings,
      activeExamSection,
      setActiveExamSection,
      archiveModalOpen,
      setArchiveModalOpen,
      quickToolModal,
      setQuickToolModal,
      showContactModal,
      setShowContactModal,
      showAboutModal,
      setShowAboutModal,
      showNotificationModal,
      setShowNotificationModal,
      showSettingsModal,
      setShowSettingsModal,
      desktopSearchQuery,
      setDesktopSearchQuery,
      searchCategoryFilter,
      setSearchCategoryFilter,
      leaderboardRefreshKey,
      setLeaderboardRefreshKey,
      isRefreshingLeaderboard,
      setIsRefreshingLeaderboard,
      soundEnabled,
      setSoundEnabled,
      routineTasks,
      newRoutineText,
      setNewRoutineText,
      newRoutineCategory,
      setNewRoutineCategory,
      takenTests,
      shareToastMessage,
      toastType,
      showShareToast,
      mainScrollContainerRef,
      scrollPositionsRef,
      shouldRestoreNextScrollRef,
      handleMainContainerScroll,
      userQuestionStats,
      recordQuestionStats,
      showSoftPrompt,
      handleAcceptSoftPrompt,
      handleDismissSoftPrompt,
      allProSectionData,
      isCurrentSubjectProFeature,
      allCoursesData,
      allPrepSubjectsData,
      filteredCoursesList,
      isQuestionBankTarget,
      formatBengaliExamDate,
      getPaperSubjectDisplayName,
      handleShareLink,
      handleToggleRoutine,
      handleAddRoutine,
      handleDeleteRoutine,
      handleClearTestHistory,
      completedRoutineCount,
      routinePercentage,
      // Live Carousel
      activeLiveExamIndex: liveCarousel.activeLiveExamIndex,
      isLiveTransitioning: liveCarousel.isLiveTransitioning,
      selectedLiveExamModal: liveCarousel.selectedLiveExamModal,
      setSelectedLiveExamModal: liveCarousel.setSelectedLiveExamModal,
      liveTick: liveCarousel.liveTick,
      setIsLivePaused: liveCarousel.setIsLivePaused,
      liveDragOffsetPx: liveCarousel.liveDragOffsetPx,
      setLiveDragOffsetPx: liveCarousel.setLiveDragOffsetPx,
      mouseStartXRef: liveCarousel.mouseStartXRef,
      didLiveSwipeRef: liveCarousel.didLiveSwipeRef,
      clearLiveResumeTimer: liveCarousel.clearLiveResumeTimer,
      scheduleLiveAutoResume: liveCarousel.scheduleLiveAutoResume,
      liveExamsList: liveCarousel.liveExamsList,
      upcomingExamsList: liveCarousel.upcomingExamsList,
      handleLiveTouchStart: liveCarousel.handleLiveTouchStart,
      handleLiveTouchMove: liveCarousel.handleLiveTouchMove,
      handleLiveTouchEnd: liveCarousel.handleLiveTouchEnd,
      handleLiveTouchCancel: liveCarousel.handleLiveTouchCancel,
      handleLiveMouseDown: liveCarousel.handleLiveMouseDown,
      handleLiveMouseMove: liveCarousel.handleLiveMouseMove,
      handleLiveMouseUp: liveCarousel.handleLiveMouseUp,
      // Exam Engine
      viewingPaperModal: examEngine.viewingPaperModal,
      setViewingPaperModal: examEngine.setViewingPaperModal,
      paperFilterSubject: examEngine.paperFilterSubject,
      setPaperFilterSubject: examEngine.setPaperFilterSubject,
      revealedAnswers: examEngine.revealedAnswers,
      setRevealedAnswers: examEngine.setRevealedAnswers,
      revealedExplanations: examEngine.revealedExplanations,
      setRevealedExplanations: examEngine.setRevealedExplanations,
      takingExamModal: examEngine.takingExamModal,
      setTakingExamModal: examEngine.setTakingExamModal,
      isPaperLoading: examEngine.isPaperLoading,
      examUserAnswers: examEngine.examUserAnswers,
      setExamUserAnswers: examEngine.setExamUserAnswers,
      examTimer: examEngine.examTimer,
      examSubmitted: examEngine.examSubmitted,
      setExamSubmitted: examEngine.setExamSubmitted,
      examResultSummary: examEngine.examResultSummary,
      setExamResultSummary: examEngine.setExamResultSummary,
      showExamSubmitConfirmModal: examEngine.showExamSubmitConfirmModal,
      setShowExamSubmitConfirmModal: examEngine.setShowExamSubmitConfirmModal,
      viewingAnswerSheetData: examEngine.viewingAnswerSheetData,
      setViewingAnswerSheetData: examEngine.setViewingAnswerSheetData,
      customExamSubjects: examEngine.customExamSubjects,
      isLoadingCustomSubjects: examEngine.isLoadingCustomSubjects,
      customSubjectsError: examEngine.customSubjectsError,
      selectedCustomSubject: examEngine.selectedCustomSubject,
      setSelectedCustomSubject: examEngine.setSelectedCustomSubject,
      selectedCustomCount: examEngine.selectedCustomCount,
      setSelectedCustomCount: examEngine.setSelectedCustomCount,
      activeCustomSheet: examEngine.activeCustomSheet,
      isCustomSheetVisible: examEngine.isCustomSheetVisible,
      isStartingCustomExam: examEngine.isStartingCustomExam,
      isCustomExamSlowLoading: examEngine.isCustomExamSlowLoading,
      handleOpenTakeExam: examEngine.handleOpenTakeExam,
      handleOpenViewPaper: examEngine.handleOpenViewPaper,
      handleOptionSelectExam: examEngine.handleOptionSelectExam,
      handleFinishExam: examEngine.handleFinishExam,
      loadCustomExamSubjects: examEngine.loadCustomExamSubjects,
      resetCustomExamSelection: examEngine.resetCustomExamSelection,
      openCustomSheet: examEngine.openCustomSheet,
      closeCustomSheet: examEngine.closeCustomSheet,
      handleOpenSmartCustomExam: examEngine.handleOpenSmartCustomExam,
      handleStartCustomLiveExam: examEngine.handleStartCustomLiveExam,
      // Quiz Engine
      questions: quizEngine.questions,
      loading: quizEngine.loading,
      isUsingFallback: quizEngine.isUsingFallback,
      activeQuizTitle: quizEngine.activeQuizTitle,
      quizStarted: quizEngine.quizStarted,
      currentQuestionIndex: quizEngine.currentQuestionIndex,
      score: quizEngine.score,
      submittedCount: quizEngine.submittedCount,
      showQuizGiftRulesModal: quizEngine.showQuizGiftRulesModal,
      selectedOptionIndex: quizEngine.selectedOptionIndex,
      isSubmitted: quizEngine.isSubmitted,
      timeLeft: quizEngine.timeLeft,
      isTimedOut: quizEngine.isTimedOut,
      waitingForQuizAd: quizEngine.waitingForQuizAd,
      isCompleted: quizEngine.isCompleted,
      currentQuestion: quizEngine.currentQuestion,
      showQuitConfirmModal: quizEngine.showQuitConfirmModal,
      setShowQuitConfirmModal: quizEngine.setShowQuitConfirmModal,
      setPendingNavigation: quizEngine.setPendingNavigation,
      showOfflineWarning: quizEngine.showOfflineWarning,
      setShowOfflineWarning: quizEngine.setShowOfflineWarning,
      prefetchLiveQuizBatch: quizEngine.prefetchLiveQuizBatch,
      handleResetQuizToHome: quizEngine.handleResetQuizToHome,
      attemptExitQuiz: quizEngine.attemptExitQuiz,
      finishQuizEarly: quizEngine.finishQuizEarly,
      handleOpenQuizGiftRules: quizEngine.handleOpenQuizGiftRules,
      handleCloseQuizGiftRules: quizEngine.handleCloseQuizGiftRules,
      startQuizFlow: quizEngine.startQuizFlow,
      handleSelectOption: quizEngine.handleSelectOption,
      handleNext: quizEngine.handleNext,
      handleSkipQuestion: quizEngine.handleSkipQuestion,
      handleRestart: quizEngine.handleRestart,
      // Auth & Billing
      authViewRefreshKey: authBilling.authViewRefreshKey,
      setAuthViewRefreshKey: authBilling.setAuthViewRefreshKey,
      isRefreshingAuthView: authBilling.isRefreshingAuthView,
      setIsRefreshingAuthView: authBilling.setIsRefreshingAuthView,
      showLogoutConfirmModal: authBilling.showLogoutConfirmModal,
      setShowLogoutConfirmModal: authBilling.setShowLogoutConfirmModal,
      isEditProfileOpen: authBilling.isEditProfileOpen,
      setIsEditProfileOpen: authBilling.setIsEditProfileOpen,
      isChangePasswordOpen: authBilling.isChangePasswordOpen,
      setIsChangePasswordOpen: authBilling.setIsChangePasswordOpen,
      isSavingProfile: authBilling.isSavingProfile,
      editProfileError: authBilling.editProfileError,
      setEditProfileError: authBilling.setEditProfileError,
      editProfileSuccess: authBilling.editProfileSuccess,
      setEditProfileSuccess: authBilling.setEditProfileSuccess,
      currentPasswordInput: authBilling.currentPasswordInput,
      setCurrentPasswordInput: authBilling.setCurrentPasswordInput,
      newPasswordInput: authBilling.newPasswordInput,
      setNewPasswordInput: authBilling.setNewPasswordInput,
      confirmNewPasswordInput: authBilling.confirmNewPasswordInput,
      setConfirmNewPasswordInput: authBilling.setConfirmNewPasswordInput,
      isChangingPassword: authBilling.isChangingPassword,
      changePasswordError: authBilling.changePasswordError,
      setChangePasswordError: authBilling.setChangePasswordError,
      changePasswordSuccess: authBilling.changePasswordSuccess,
      setChangePasswordSuccess: authBilling.setChangePasswordSuccess,
      selectedPurchasePkg: authBilling.selectedPurchasePkg,
      activeSubscription: authBilling.activeSubscription,
      selectedManualMethod: authBilling.selectedManualMethod,
      setSelectedManualMethod: authBilling.setSelectedManualMethod,
      manualSenderNumber: authBilling.manualSenderNumber,
      setManualSenderNumber: authBilling.setManualSenderNumber,
      isSubmittingManualPayment: authBilling.isSubmittingManualPayment,
      manualPaymentError: authBilling.manualPaymentError,
      setManualPaymentError: authBilling.setManualPaymentError,
      manualPaymentSuccessMsg: authBilling.manualPaymentSuccessMsg,
      copiedManualNumber: authBilling.copiedManualNumber,
      openAuthScreen: authBilling.openAuthScreen,
      handleDismissWelcomeLoginPopup: authBilling.handleDismissWelcomeLoginPopup,
      handleConfirmWelcomeLoginPopup: authBilling.handleConfirmWelcomeLoginPopup,
      requireWelcomeLogin: authBilling.requireWelcomeLogin,
      handleSaveProfile: authBilling.handleSaveProfile,
      handleUpdatePassword: authBilling.handleUpdatePassword,
      handleAuthSuccess: authBilling.handleAuthSuccess,
      openPackagePurchaseModal: authBilling.openPackagePurchaseModal,
      closePackagePurchaseModal: authBilling.closePackagePurchaseModal,
      handleRequireEmailAuthForPackage: authBilling.handleRequireEmailAuthForPackage,
      handleCopyManualTargetNumber: authBilling.handleCopyManualTargetNumber,
      handleSubmitManualPayment: authBilling.handleSubmitManualPayment,
      handleCloseAuthScreen: authBilling.handleCloseAuthScreen,
      handleCloseAuthModal: authBilling.handleCloseAuthModal,
      promptSignOut: authBilling.promptSignOut,
      handleSignOut: authBilling.handleSignOut,
    }),
    [
      router,
      currentScreen,
      selectedCourseId,
      selectedCourseDetail,
      previousScreen,
      courseOriginScreen,
      coursesViewMode,
      selectedPrepSubject,
      prepSubjectOrigin,
      lectureSheetHeaderTitle,
      initialLectureSubjectId,
      initialLectureSheetId,
      handleLectureNavStateChange,
      showLectureSheetProModal,
      selectedPrepSubSubject,
      selectedLevel3Topic,
      selectedPrepExamTypeFilter,
      prepSubjectSearchQuery,
      isProSectionActive,
      isQuestionBankActive,
      drawerOpen,
      selectedLanguage,
      activeDrawerModal,
      showInstallAppButton,
      isLoggedIn,
      showWelcomeLoginPopup,
      currentUser,
      showAuthModal,
      authModalMode,
      authModalCustomTitle,
      authModalCustomSubtitle,
      profileName,
      profileEmail,
      profilePhone,
      profileId,
      profileAvatarUrl,
      examPapers,
      examParticipantCounts,
      isExamsLoading,
      packagesList,
      prepSubjectsList,
      proSectionList,
      qbSubjectsList,
      jobCircularCategories,
      jobCircularPosts,
      isCircularPostsLoading,
      selectedCircularCategoryId,
      selectedCircularPost,
      showCircularApplyLinkBox,
      circularApplyLinkCopied,
      circularSearchQuery,
      appSettings,
      activeExamSection,
      archiveModalOpen,
      quickToolModal,
      showContactModal,
      showAboutModal,
      showNotificationModal,
      showSettingsModal,
      desktopSearchQuery,
      searchCategoryFilter,
      leaderboardRefreshKey,
      isRefreshingLeaderboard,
      soundEnabled,
      routineTasks,
      newRoutineText,
      newRoutineCategory,
      takenTests,
      shareToastMessage,
      toastType,
      showShareToast,
      mainScrollContainerRef,
      scrollPositionsRef,
      shouldRestoreNextScrollRef,
      handleMainContainerScroll,
      userQuestionStats,
      recordQuestionStats,
      showSoftPrompt,
      handleAcceptSoftPrompt,
      handleDismissSoftPrompt,
      allProSectionData,
      isCurrentSubjectProFeature,
      allCoursesData,
      allPrepSubjectsData,
      filteredCoursesList,
      isQuestionBankTarget,
      formatBengaliExamDate,
      getPaperSubjectDisplayName,
      handleShareLink,
      handleToggleRoutine,
      handleAddRoutine,
      handleDeleteRoutine,
      handleClearTestHistory,
      completedRoutineCount,
      routinePercentage,
      liveCarousel,
      examEngine,
      quizEngine,
      authBilling,
    ]
  );
}
