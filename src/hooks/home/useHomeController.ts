"use client";

import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from "react";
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
import {
  EMPTY_USER_STATS,
  type UserQuestionStats,
  type UserQuestionStatsDelta,
  addUserStatsDelta,
  buildUserStatsKey,
  fetchServerUserStats,
  getLocalUserStats,
  incrementServerUserStats,
  mergeUserStatsMax,
  saveLocalUserStats,
} from "@/src/lib/user_stats";
import type { UserProfile } from "@/src/lib/user_profiles";
import type { LectureSubjectId } from "@/src/lib/lecture_sheets";
import { quizAudio } from "@/src/lib/audio";
import { subscribeAndroidAdState } from "@/src/lib/android_bridge";
import { useAppNavigationHistory, generateShareUrl } from "@/src/hooks/useBackButton";
import { useOneSignal } from "@/src/hooks/useOneSignal";
import { type RoutineItem, type TakenTest, ALL_COURSES_DATA } from "@/src/lib/home_helpers";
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
import { useLiveExamCarousel } from "./useLiveExamCarousel";
import { useHomeExamEngine } from "./useHomeExamEngine";
import { useHomeQuizEngine } from "./useHomeQuizEngine";
import { useHomeAuthAndBilling } from "./useHomeAuthAndBilling";
import { useHomeDataBootstrap } from "./useHomeDataBootstrap";
import { useHomeDeepLink } from "./useHomeDeepLink";

export function useHomeController() {
  const router = useRouter();

  // Pre-warm standalone /cvmaker route so first click opens immediately
  useEffect(() => {
    try {
      router.prefetch("/cvmaker");
    } catch {}
  }, [router]);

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
  const [showInstallAppButton, setShowInstallAppButton] = useState<boolean>(false);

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
  const [isAndroidAdPlaying, setIsAndroidAdPlaying] = useState<boolean>(false);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(false);

  // Courses Search, Routine & Taken Tests History
  const [coursesSearchQuery] = useState<string>("");
  const [routineTasks, setRoutineTasks] = useState<RoutineItem[]>([]);
  const [newRoutineText, setNewRoutineText] = useState<string>("");
  const [newRoutineCategory, setNewRoutineCategory] = useState<string>("GK");
  const [takenTests, setTakenTests] = useState<TakenTest[]>([]);

  // Global Notification Toast Engine State
  const [shareToastMessage, setShareToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "offline" | "info">("success");
  const shareToastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showShareToast = useCallback(
    (msg: string, type: "success" | "error" | "offline" | "info" = "success") => {
      if (shareToastTimerRef.current) clearTimeout(shareToastTimerRef.current);
      setToastType(type);
      setShareToastMessage(msg);
      shareToastTimerRef.current = setTimeout(() => {
        setShareToastMessage(null);
      }, 3500);
    },
    []
  );

  // Scroll restoration refs
  const mainScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const activeViewKeyRef = useRef<string>("home");
  const shouldRestoreNextScrollRef = useRef<boolean>(false);
  const isProgrammaticScrollRef = useRef<boolean>(false);

  const markBackNavigation = useCallback(() => {
    shouldRestoreNextScrollRef.current = true;
  }, []);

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

  // Prevent browser refresh & mobile pull-to-refresh ONLY while the drawer is open
  useEffect(() => {
    if (!drawerOpen || typeof window === "undefined") return;

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverscroll = htmlEl.style.overscrollBehaviorY;
    const prevBodyOverscroll = bodyEl.style.overscrollBehaviorY;
    htmlEl.style.overscrollBehaviorY = "none";
    bodyEl.style.overscrollBehaviorY = "none";

    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      const scrollContainer = target?.closest("#drawer-menu-scroll") as HTMLElement | null;
      if (scrollContainer) {
        const currentY = e.touches[0]?.clientY ?? 0;
        const pullingDown = currentY > touchStartY;
        if (pullingDown && scrollContainer.scrollTop <= 0) {
          e.preventDefault();
        }
        return;
      }
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isReloadKey =
        e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r");
      if (isReloadKey) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      htmlEl.style.overscrollBehaviorY = prevHtmlOverscroll;
      bodyEl.style.overscrollBehaviorY = prevBodyOverscroll;
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [drawerOpen]);

  // Detect mobile & tablet browser environment for install button
  useEffect(() => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;

    const ua = navigator.userAgent || "";
    const isAndroidWebView =
      /;\s*wv\b/i.test(ua) ||
      (/\bwv\b/i.test(ua) && /Android/i.test(ua)) ||
      (/Version\/[0-9.]+/i.test(ua) && /Chrome\/[0-9.]+/i.test(ua) && /Android/i.test(ua));

    const isStandalone =
      (typeof window.matchMedia === "function" &&
        window.matchMedia("(display-mode: standalone)").matches) ||
      (navigator as any).standalone === true ||
      (document.referrer && document.referrer.includes("android-app://"));

    const isInsideJobMasterApp =
      isAndroidWebView ||
      isStandalone ||
      ua.includes("com.bd.jobmaster.app") ||
      ua.includes("JobMasterApp") ||
      (window as any).isJobMasterApp === true;

    if (isInsideJobMasterApp) {
      setShowInstallAppButton(false);
      return;
    }

    const isMobileOrTabletUA =
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Tablet|Mobile/i.test(ua);
    const isIPadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    const isMobileOrTabletScreen =
      window.innerWidth < 1024 || (navigator.maxTouchPoints > 0 && window.innerWidth < 1200);

    setShowInstallAppButton((isMobileOrTabletUA || isIPadOS) && isMobileOrTabletScreen);
  }, []);

  // Pause Exam & Quiz timers automatically while an Android ad is showing or WebView is in background
  useEffect(() => {
    if (typeof window === "undefined") return;
    const unsubAd = subscribeAndroidAdState(setIsAndroidAdPlaying);
    const syncVisibility = () => {
      setIsPageHidden(typeof document !== "undefined" ? document.hidden : false);
    };
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      unsubAd();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  // Per-user cumulative question stats
  const [userQuestionStats, setUserQuestionStats] = useState<UserQuestionStats>(EMPTY_USER_STATS);
  const userStatsKeyRef = useRef<string>("guest");
  const activeStatsEmail = isLoggedIn ? currentUser?.email || profileEmail : "";
  const activeStatsUserId = isLoggedIn ? currentUser?.id || "" : "";

  const recordQuestionStats = useCallback((delta: UserQuestionStatsDelta) => {
    const key = userStatsKeyRef.current || "guest";
    setUserQuestionStats((prev) => {
      const next = addUserStatsDelta(prev, delta);
      saveLocalUserStats(key, next);
      return next;
    });
    if (key !== "guest") {
      incrementServerUserStats(key, delta).then((serverStats) => {
        if (!serverStats || userStatsKeyRef.current !== key) return;
        setUserQuestionStats((prev) => {
          const merged = mergeUserStatsMax(prev, serverStats);
          saveLocalUserStats(key, merged);
          return merged;
        });
      });
    }
  }, []);

  useEffect(() => {
    const key = buildUserStatsKey({
      email: activeStatsEmail,
      userId: activeStatsUserId,
    });
    userStatsKeyRef.current = key;
    const local = getLocalUserStats(key);
    setUserQuestionStats(local);

    if (key === "guest") return;
    let cancelled = false;
    fetchServerUserStats(key).then((serverStats) => {
      if (cancelled || !serverStats || userStatsKeyRef.current !== key) return;
      setUserQuestionStats((prev) => {
        const merged = mergeUserStatsMax(prev, serverStats);
        saveLocalUserStats(key, merged);
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [activeStatsEmail, activeStatsUserId]);

  useEffect(() => {
    if (currentScreen !== "profile") return;
    const key = userStatsKeyRef.current;
    if (!key || key === "guest") return;
    let cancelled = false;
    fetchServerUserStats(key).then((serverStats) => {
      if (cancelled || !serverStats || userStatsKeyRef.current !== key) return;
      setUserQuestionStats((prev) => {
        const merged = mergeUserStatsMax(prev, serverStats);
        saveLocalUserStats(key, merged);
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [currentScreen]);

  const saveRoutine = (updated: RoutineItem[]) => {
    setRoutineTasks(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_routine", JSON.stringify(updated));
    }
  };

  const saveTakenTests = (updated: TakenTest[]) => {
    setTakenTests(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_tests_history", JSON.stringify(updated));
    }
  };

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

  // Scroll Position Preservation
  const viewScrollKey = useMemo(() => {
    if (currentScreen === "course-detail") {
      const cId = selectedCourseDetail?.id || selectedCourseId || "none";
      return activeExamSection
        ? `course-detail:${cId}:sec:${activeExamSection}`
        : `course-detail:${cId}`;
    }
    if (currentScreen === "prep-sub") {
      const sub = selectedPrepSubject || "none";
      return activeExamSection ? `prep-sub:${sub}:sec:${activeExamSection}` : `prep-sub:${sub}`;
    }
    if (currentScreen === "prep-sub-detail") {
      const sub = selectedPrepSubject || "none";
      const sub2 = selectedPrepSubSubject?.id || selectedPrepSubSubject?.name || "none";
      return `prep-sub-detail:${sub}:${sub2}`;
    }
    if (currentScreen === "job-circulars") {
      return selectedCircularPost
        ? `job-circulars:detail:${selectedCircularPost.id}`
        : "job-circulars:list";
    }
    return currentScreen;
  }, [
    currentScreen,
    selectedCourseDetail?.id,
    selectedCourseId,
    activeExamSection,
    selectedPrepSubject,
    selectedPrepSubSubject?.id,
    selectedPrepSubSubject?.name,
    selectedCircularPost?.id,
  ]);

  const handleMainContainerScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (isProgrammaticScrollRef.current) return;
    const key = activeViewKeyRef.current;
    if (key) {
      scrollPositionsRef.current[key] = e.currentTarget.scrollTop;
    }
  }, []);

  useLayoutEffect(() => {
    const el = mainScrollContainerRef.current;
    if (!el) return;

    const isRestoring = shouldRestoreNextScrollRef.current;
    shouldRestoreNextScrollRef.current = false;
    activeViewKeyRef.current = viewScrollKey;

    const targetY = isRestoring ? (scrollPositionsRef.current[viewScrollKey] ?? 0) : 0;
    if (!isRestoring) {
      scrollPositionsRef.current[viewScrollKey] = 0;
    }

    isProgrammaticScrollRef.current = true;
    el.scrollTop = targetY;

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      if (mainScrollContainerRef.current && activeViewKeyRef.current === viewScrollKey) {
        isProgrammaticScrollRef.current = true;
        mainScrollContainerRef.current.scrollTop = targetY;
      }
      raf2 = window.requestAnimationFrame(() => {
        isProgrammaticScrollRef.current = false;
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      isProgrammaticScrollRef.current = false;
    };
  }, [viewScrollKey]);

  useEffect(() => {
    shouldRestoreNextScrollRef.current = false;
  });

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

  // Share Link Handler
  const handleShareLink = async (params: {
    view: string;
    id?: string | null;
    subId?: string | null;
    q?: string | null;
    title: string;
    text?: string;
  }) => {
    if (soundEnabled) quizAudio.playClick();
    const url = generateShareUrl({
      view: params.view,
      id: params.id,
      subId: params.subId,
      q: params.q,
    });

    const shareData = {
      title: params.title || "JobMaster - চাকরি প্রস্তুতি প্ল্যাটফর্ম",
      text: params.text || params.title || "JobMaster এ পরীক্ষা ও কুইজ খেলে প্রস্তুতি নিন!",
      url,
    };

    if (
      typeof navigator !== "undefined" &&
      navigator.share &&
      typeof navigator.canShare === "function"
    ) {
      try {
        if (navigator.canShare(shareData)) {
          await navigator.share(shareData);
          return;
        }
      } catch (e: any) {
        if (e?.name === "AbortError") return;
      }
    }

    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        showShareToast("লিংক কপি হয়েছে! বন্ধুদের সাথে শেয়ার করুন।");
        return;
      }
    } catch (err) {}

    try {
      const tempInput = document.createElement("textarea");
      tempInput.value = url;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand("copy");
      document.body.removeChild(tempInput);
      showShareToast("লিংক কপি হয়েছে! বন্ধুদের সাথে শেয়ার করুন।");
    } catch (e) {
      showShareToast("লিংক কপি করতে ব্যর্থ হয়েছে");
    }
  };

  // Routine & Test History Handlers
  const handleToggleRoutine = (id: string) => {
    const updated = routineTasks.map((item) =>
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveRoutine(updated);
    if (soundEnabled) quizAudio.playClick();
  };

  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoutineText.trim()) return;

    const newItem: RoutineItem = {
      id: "routine_" + Date.now(),
      title: newRoutineText.trim(),
      completed: false,
      category: newRoutineCategory,
    };

    const updated = [...routineTasks, newItem];
    saveRoutine(updated);
    setNewRoutineText("");
    if (soundEnabled) quizAudio.playSuccess();
  };

  const handleDeleteRoutine = (id: string) => {
    const updated = routineTasks.filter((item) => item.id !== id);
    saveRoutine(updated);
  };

  const handleClearTestHistory = () => {
    saveTakenTests([]);
  };

  const completedRoutineCount = routineTasks.filter((r) => r.completed).length;
  const routinePercentage =
    routineTasks.length > 0 ? Math.round((completedRoutineCount / routineTasks.length) * 100) : 0;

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

  return {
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
  };
}
