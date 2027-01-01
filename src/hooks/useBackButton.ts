"use client";

import { useEffect, useRef, useCallback } from "react";

/**
 * Custom Hook for Modal & Overlay History Handling
 * Pushes a history state when modal opens, and listens for popstate (back button / swipe back).
 * Pressing back/swiping back closes the modal first instead of navigating away.
 */
export function useModalHistory(
  isOpen: boolean,
  onClose: () => void,
  modalKey: string = "modal"
) {
  const isPushedRef = useRef<boolean>(false);
  const closedByBackRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isOpen) {
      if (isPushedRef.current && !closedByBackRef.current) {
        isPushedRef.current = false;
        try {
          window.history.back();
        } catch (e) {}
      }
      closedByBackRef.current = false;
      return;
    }

    closedByBackRef.current = false;
    const stateKey = `jobmaster_modal_${modalKey}`;

    try {
      window.history.pushState({ [stateKey]: true }, "", window.location.href);
      isPushedRef.current = true;
    } catch (e) {
      console.warn("pushState error:", e);
    }

    const handlePopState = () => {
      closedByBackRef.current = true;
      isPushedRef.current = false;
      onClose();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isOpen, onClose, modalKey]);
}

/**
 * Custom Hook for Active Exam Exit Protection
 */
export function useExamExitProtection(
  isExamActive: boolean,
  onTriggerExitConfirm: () => void
) {
  const isGuardedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isExamActive) {
      if (isGuardedRef.current) {
        isGuardedRef.current = false;
      }
      return;
    }

    try {
      window.history.pushState({ jobmaster_exam_guard: true }, "", window.location.href);
      isGuardedRef.current = true;
    } catch (e) {}

    const handlePopState = () => {
      if (!isExamActive) return;

      try {
        window.history.pushState({ jobmaster_exam_guard: true }, "", window.location.href);
      } catch (e) {}

      onTriggerExitConfirm();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [isExamActive, onTriggerExitConfirm]);

  const removeExamGuard = useCallback(() => {
    if (isGuardedRef.current) {
      isGuardedRef.current = false;
      try {
        window.history.back();
      } catch (e) {}
    }
  }, []);

  return { removeExamGuard };
}

/**
 * Helper to generate a universal deep link share URL for any section or item.
 */
export function generateShareUrl(params: {
  view: string;
  id?: string | null;
  subId?: string | null;
  q?: string | null;
}): string {
  if (typeof window === "undefined") return "";
  const origin = window.location.origin;
  const searchParams = new URLSearchParams();
  if (params.view && params.view !== "home") {
    searchParams.set("view", params.view);
  }
  if (params.id) {
    searchParams.set("id", params.id);
  }
  if (params.subId) {
    searchParams.set("subId", params.subId);
  }
  if (params.q) {
    searchParams.set("q", params.q);
  }
  const queryString = searchParams.toString();
  return `${origin}/open${queryString ? `?${queryString}` : ""}`;
}

/**
 * Builds the URL query string based on the current app UI state.
 */
export function buildUrlSearchString(navState: {
  currentScreen: string;
  selectedCourseDetail?: any;
  selectedCourseId?: string | null;
  selectedPrepSubject?: string;
  selectedPrepSubSubject?: any;
  selectedLevel3Topic?: string | null;
  selectedPurchasePkg?: any;
  selectedLiveExamModal?: any;
  takingExamModal?: any;
  activeQuizTitle?: string;
  searchQuery?: string;
  lectureSubjectId?: string | null;
  lectureModalSheetId?: string | null;
  lectureReadingSheetId?: string | null;
}): string {
  const params = new URLSearchParams();

  if (navState.takingExamModal) {
    params.set("view", "exam");
    if (navState.takingExamModal.id) params.set("id", String(navState.takingExamModal.id));
    return params.toString() ? `?${params.toString()}` : "";
  }

  if (navState.selectedLiveExamModal) {
    params.set("view", "exam");
    if (navState.selectedLiveExamModal.id) params.set("id", String(navState.selectedLiveExamModal.id));
    return params.toString() ? `?${params.toString()}` : "";
  }

  if (navState.selectedPurchasePkg) {
    params.set("view", "package");
    const pkgId = navState.selectedPurchasePkg.id || navState.selectedPurchasePkg.title;
    if (pkgId) params.set("id", String(pkgId));
    return params.toString() ? `?${params.toString()}` : "";
  }

  switch (navState.currentScreen) {
    case "quiz":
      if (navState.activeQuizTitle === "Live Quiz Game") {
        params.set("view", "live-quiz");
      } else {
        params.set("view", "quiz");
        if (navState.activeQuizTitle) params.set("id", navState.activeQuizTitle);
      }
      break;
    case "courses":
      params.set("view", "courses");
      break;
    case "course-detail":
      params.set("view", "course");
      const courseId = navState.selectedCourseId || navState.selectedCourseDetail?.id;
      if (courseId) params.set("id", String(courseId));
      break;
    case "prep-all-subjects":
      params.set("view", "prep-all-subjects");
      break;
    case "prep-sub":
      params.set("view", "prep-sub");
      if (navState.selectedPrepSubject) params.set("id", navState.selectedPrepSubject);
      break;
    case "prep-sub-detail":
      params.set("view", "prep-sub-detail");
      if (navState.selectedPrepSubject) params.set("id", navState.selectedPrepSubject);
      if (navState.selectedPrepSubSubject?.name) params.set("subId", navState.selectedPrepSubSubject.name);
      break;
    case "packages":
      params.set("view", "packages");
      break;
    case "routine":
      params.set("view", "routine");
      break;
    case "tests":
      params.set("view", "tests");
      break;
    case "all-live-exams":
      params.set("view", "all-live-exams");
      break;
    case "daily-quick-test":
      params.set("view", "daily-quick-test");
      break;
    case "smart-custom-exam":
      params.set("view", "custom-exam");
      break;
    case "rankings":
      params.set("view", "rankings");
      break;
    case "profile":
      params.set("view", "profile");
      break;
    case "notice":
      params.set("view", "notice");
      break;
    case "job-circulars":
      params.set("view", "job-circulars");
      break;
    case "cv-maker":
      params.set("view", "cv-maker");
      break;
    case "age-checker":
      params.set("view", "age-checker");
      break;
    case "lecture-sheets":
      params.set("view", "lecture-sheets");
      if (navState.lectureSubjectId) params.set("id", navState.lectureSubjectId);
      if (navState.lectureReadingSheetId) params.set("subId", navState.lectureReadingSheetId);
      break;
    case "pdf-section":
      params.set("view", "pdf-section");
      if (navState.lectureReadingSheetId) params.set("subId", navState.lectureReadingSheetId);
      break;
    case "search":
      params.set("view", "search");
      if (navState.searchQuery) params.set("q", navState.searchQuery);
      break;
    case "home":
    default:
      break;
  }

  const res = params.toString();
  return res ? `?${res}` : "";
}

/**
 * Full App PWA Navigation Sync Engine
 * Synchronizes screen navigation (Home -> Courses -> Subject -> Topic), Modals, Drawers, and Exams
 * with the browser's History Stack (`window.history.pushState` and `popstate`) and Dynamic URL Parameters.
 * Enables deep-linking, direct sharing, mobile hardware back button and iOS/Android swipe-to-back gestures.
 */
export function useAppNavigationHistory(
  navState: {
    currentScreen: string;
    selectedCourseDetail?: any;
    selectedCourseId?: string | null;
    selectedPrepSubject?: string;
    selectedPrepSubSubject?: any;
    selectedLevel3Topic?: string | null;
    selectedPrepExamTypeFilter?: string | null;
    activeExamSection?: any;
    drawerOpen?: boolean;
    activeDrawerModal?: string;
    showAuthModal?: boolean;
    showContactModal?: boolean;
    showAboutModal?: boolean;
    showSearchModal?: boolean;
    showNotificationModal?: boolean;
    showSettingsModal?: boolean;
    showLogoutConfirmModal?: boolean;
    showQuitConfirmModal?: boolean;
    showExamSubmitConfirmModal?: boolean;
    isEditProfileOpen?: boolean;
    isChangePasswordOpen?: boolean;
    selectedLiveExamModal?: any;
    takingExamModal?: any;
    examSubmitted?: boolean;
    viewingAnswerSheetData?: any;
    viewingPaperModal?: any;
    archiveModalOpen?: boolean;
    quickToolModal?: any;
    selectedPurchasePkg?: any;
    quizStarted?: boolean;
    isCompleted?: boolean;
    isSubmitted?: boolean;
    isTimedOut?: boolean;
    previousScreen?: string;
    courseOriginScreen?: string;
    prepSubjectOrigin?: string;
    activeQuizTitle?: string;
    searchQuery?: string;
    selectedCircularPost?: any;
    lectureSubjectId?: string | null;
    lectureModalSheetId?: string | null;
    lectureReadingSheetId?: string | null;
    activeCustomSheet?: "subject" | "count" | null;
  },
  handlers: {
    setCurrentScreen: (s: any) => void;
    setSelectedCourseDetail?: (c: any) => void;
    setSelectedCourseId?: (id: any) => void;
    setSelectedPrepSubject?: (sub: string) => void;
    setSelectedPrepSubSubject?: (sub: any) => void;
    setSelectedLevel3Topic?: (topic: string | null) => void;
    setSelectedPrepExamTypeFilter?: (filter: any) => void;
    setActiveExamSection?: (sec: any) => void;
    setDrawerOpen: (open: boolean) => void;
    setActiveDrawerModal: (modal: any) => void;
    setShowAuthModal: (open: boolean) => void;
    setShowContactModal: (open: boolean) => void;
    setShowAboutModal: (open: boolean) => void;
    setShowSearchModal: (open: boolean) => void;
    setShowNotificationModal: (open: boolean) => void;
    setShowSettingsModal: (open: boolean) => void;
    setShowLogoutConfirmModal: (open: boolean) => void;
    setShowQuitConfirmModal: (open: boolean) => void;
    setShowExamSubmitConfirmModal?: (open: boolean) => void;
    setIsEditProfileOpen: (open: boolean) => void;
    setIsChangePasswordOpen: (open: boolean) => void;
    setSelectedLiveExamModal?: (modal: any) => void;
    setTakingExamModal?: (modal: any) => void;
    setViewingAnswerSheetData?: (data: any) => void;
    setViewingPaperModal?: (modal: any) => void;
    setArchiveModalOpen?: (open: boolean) => void;
    setQuickToolModal?: (modal: any) => void;
    setSelectedPurchasePkg?: (pkg: any) => void;
    setQuizStarted?: (started: boolean) => void;
    handleResetQuizToHome?: () => void;
    setSelectedCircularPost?: (post: any) => void;
    handleLectureSheetBack?: () => boolean;
    closeCustomSheetImmediate?: () => void;
    onBackNavigate?: () => void;
  }
) {
  const isPopstateHandlingRef = useRef<boolean>(false);
  const isInitializedRef = useRef<boolean>(false);
  const lastStateKeyRef = useRef<string>("");
  const pushedCountRef = useRef<number>(0);

  // Create a composite key representing the current UI state
  const stateKey = [
    navState.currentScreen,
    navState.selectedCourseId || "",
    navState.selectedCourseDetail ? "course_active" : "",
    navState.selectedPrepSubject || "",
    navState.selectedPrepSubSubject ? "subsub_active" : "",
    navState.selectedLevel3Topic || "",
    navState.selectedPrepExamTypeFilter || "",
    navState.activeExamSection ? "sec_active" : "",
    navState.drawerOpen ? "drawer_open" : "",
    navState.activeDrawerModal && navState.activeDrawerModal !== "none" ? `dmodal_${navState.activeDrawerModal}` : "",
    navState.showAuthModal ? "auth_open" : "",
    navState.showContactModal ? "contact_open" : "",
    navState.showAboutModal ? "about_open" : "",
    navState.showSearchModal ? "search_open" : "",
    navState.showNotificationModal ? "notif_open" : "",
    navState.showSettingsModal ? "sett_open" : "",
    navState.showLogoutConfirmModal ? "logout_open" : "",
    navState.showQuitConfirmModal ? "quit_open" : "",
    navState.showExamSubmitConfirmModal ? "subm_confirm_open" : "",
    navState.isEditProfileOpen ? "editprof_open" : "",
    navState.isChangePasswordOpen ? "chpass_open" : "",
    navState.selectedLiveExamModal ? `liveexam_${navState.selectedLiveExamModal.id || "open"}` : "",
    navState.takingExamModal ? `takingexam_${navState.takingExamModal.id || "open"}` : "",
    navState.viewingAnswerSheetData ? "answersheet_open" : "",
    navState.viewingPaperModal ? "viewpaper_open" : "",
    navState.archiveModalOpen ? "archive_open" : "",
    navState.quickToolModal ? "quicktool_open" : "",
    navState.selectedPurchasePkg ? `pkg_${navState.selectedPurchasePkg.id || "open"}` : "",
    navState.selectedCircularPost ? `circular_${navState.selectedCircularPost.id || "open"}` : "",
    (navState.currentScreen === "lecture-sheets" || navState.currentScreen === "pdf-section") && navState.lectureSubjectId ? `ls_sub_${navState.lectureSubjectId}` : "",
    (navState.currentScreen === "lecture-sheets" || navState.currentScreen === "pdf-section") && navState.lectureModalSheetId ? `ls_modal_${navState.lectureModalSheetId}` : "",
    (navState.currentScreen === "lecture-sheets" || navState.currentScreen === "pdf-section") && navState.lectureReadingSheetId ? `ls_read_${navState.lectureReadingSheetId}` : "",
    navState.currentScreen === "smart-custom-exam" && navState.activeCustomSheet ? `customsheet_${navState.activeCustomSheet}` : "",
    (navState.quizStarted && !navState.isCompleted && !navState.isSubmitted && !navState.isTimedOut) ? "quiz_playing" : (navState.isCompleted ? "quiz_completed" : ""),
  ].join("|");

  // Push / Replace history state whenever user navigates or opens modals/drawers
  useEffect(() => {
    if (typeof window === "undefined") return;
    // Never interfere with other Next.js App Router pages (e.g. /cvmaker)
    if (window.location.pathname !== "/") return;

    const searchStr = buildUrlSearchString(navState);
    const currentUrl = window.location.pathname + window.location.search;
    const targetUrl = window.location.pathname + searchStr;

    const mergeHistoryState = (extra: Record<string, any>) => {
      const existing =
        window.history.state && typeof window.history.state === "object"
          ? window.history.state
          : {};
      return { ...existing, ...extra };
    };

    // First time mount initialization
    if (!isInitializedRef.current) {
      isInitializedRef.current = true;
      lastStateKeyRef.current = stateKey;
      
      // CRITICAL FIX: If browser loaded with URL query parameters (Deep Link), DO NOT overwrite with "/"!
      const initialSearch = window.location.search;
      if (initialSearch && initialSearch.length > 1) {
        // Keep the existing deep link query string intact for the deep link engine to process
        return;
      }
      try {
        window.history.replaceState(mergeHistoryState({ appRoot: true, key: stateKey }), "", targetUrl);
      } catch (e) {}
      return;
    }

    // If state change was caused by popstate (browser back button / gesture), do not push state!
    if (isPopstateHandlingRef.current) {
      lastStateKeyRef.current = stateKey;
      isPopstateHandlingRef.current = false;
      return;
    }

    // Special handling for Home screen when no overlays are active
    const isAtHomeClean = navState.currentScreen === "home" && 
      !navState.drawerOpen &&
      (!navState.activeDrawerModal || navState.activeDrawerModal === "none") &&
      !navState.showAuthModal &&
      !navState.showContactModal &&
      !navState.showAboutModal &&
      !navState.showSearchModal &&
      !navState.showNotificationModal &&
      !navState.showSettingsModal &&
      !navState.showLogoutConfirmModal &&
      !navState.showQuitConfirmModal &&
      !navState.isEditProfileOpen &&
      !navState.isChangePasswordOpen &&
      !navState.selectedLiveExamModal &&
      !navState.takingExamModal &&
      !navState.viewingAnswerSheetData &&
      !navState.viewingPaperModal &&
      !navState.archiveModalOpen &&
      !navState.quickToolModal &&
      !navState.selectedPurchasePkg &&
      !navState.quizStarted;

    if (isAtHomeClean) {
      const stateChanged = stateKey !== lastStateKeyRef.current;
      lastStateKeyRef.current = stateKey;
      // Only sync history if state or URL actually changed; calling replaceState on every 1s tick
      // cancels in-flight Next.js App Router navigations (like router.push("/cvmaker"))!
      if (stateChanged || currentUrl !== window.location.pathname) {
        try {
          window.history.replaceState(
            mergeHistoryState({ appRoot: true, key: stateKey }),
            "",
            window.location.pathname
          );
        } catch (e) {}
      }
      return;
    }

    // Quiz state transitions (e.g. playing -> completed/score) should replace history instead of pushing new entries
    const isQuizInternalTransition =
      navState.currentScreen === "quiz" &&
      lastStateKeyRef.current.includes("quiz_") &&
      stateKey.includes("quiz_");

    // Lecture Sheets transitions:
    // - Modal -> PDF reader replaces so Back from PDF goes straight to the subject lecture list
    // - Closing reader/modal or returning from subject -> all subjects replaces so history stays clean
    const isLectureScreen =
      navState.currentScreen === "lecture-sheets" || navState.currentScreen === "pdf-section";
    const lastWasLectureScreen =
      lastStateKeyRef.current.startsWith("lecture-sheets|") ||
      lastStateKeyRef.current.startsWith("pdf-section|");
    const isLectureModalToReader =
      isLectureScreen &&
      lastWasLectureScreen &&
      lastStateKeyRef.current.includes("ls_modal_") &&
      stateKey.includes("ls_read_");
    const isLectureStepDown =
      isLectureScreen &&
      lastWasLectureScreen &&
      ((lastStateKeyRef.current.includes("ls_read_") && !stateKey.includes("ls_read_")) ||
        (lastStateKeyRef.current.includes("ls_modal_") &&
          !stateKey.includes("ls_modal_") &&
          !stateKey.includes("ls_read_")) ||
        (lastStateKeyRef.current.includes("ls_sub_") && !stateKey.includes("ls_sub_")));

    const isCustomSheetStepDown =
      navState.currentScreen === "smart-custom-exam" &&
      lastStateKeyRef.current.includes("customsheet_") &&
      !stateKey.includes("customsheet_");

    // Only push if the state key actually changed and not an internal quiz status update
    if (stateKey !== lastStateKeyRef.current) {
      lastStateKeyRef.current = stateKey;
      if (isQuizInternalTransition || isLectureModalToReader || isLectureStepDown || isCustomSheetStepDown) {
        try {
          window.history.replaceState(mergeHistoryState({ appNav: true, key: stateKey }), "", targetUrl);
        } catch (e) {}
      } else {
        pushedCountRef.current += 1;
        try {
          window.history.pushState({ appNav: true, key: stateKey }, "", targetUrl);
        } catch (e) {}
      }
    } else if (currentUrl !== targetUrl) {
      try {
        window.history.replaceState(mergeHistoryState({ appNav: true, key: stateKey }), "", targetUrl);
      } catch (e) {}
    }
  }, [stateKey, navState]);

  // Global popstate listener for back button / swipe back gesture
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePopState = (event: PopStateEvent) => {
      isPopstateHandlingRef.current = true;
      if (pushedCountRef.current > 0) {
        pushedCountRef.current -= 1;
      }

      // Root Home Protection: If already at Home with no overlays/modals active, stay at Home and do NOT pop into past quiz
      const isAlreadyCleanAtHome = navState.currentScreen === "home" &&
        !navState.drawerOpen &&
        (!navState.activeDrawerModal || navState.activeDrawerModal === "none") &&
        !navState.showAuthModal &&
        !navState.showContactModal &&
        !navState.showAboutModal &&
        !navState.showSearchModal &&
        !navState.showNotificationModal &&
        !navState.showSettingsModal &&
        !navState.showLogoutConfirmModal &&
        !navState.showQuitConfirmModal &&
        !navState.isEditProfileOpen &&
        !navState.isChangePasswordOpen &&
        !navState.selectedLiveExamModal &&
        !navState.takingExamModal &&
        !navState.viewingAnswerSheetData &&
        !navState.viewingPaperModal &&
        !navState.archiveModalOpen &&
        !navState.quickToolModal &&
        !navState.selectedPurchasePkg &&
        !navState.quizStarted;

      if (isAlreadyCleanAtHome) {
        lastStateKeyRef.current = stateKey;
        try {
          window.history.replaceState({ appRoot: true, key: stateKey }, "", window.location.pathname);
        } catch (e) {}
        handlers.setCurrentScreen("home");
        if (handlers.setQuizStarted) handlers.setQuizStarted(false);
        return;
      }

      // 0. If Exit Confirmation Warning Popup is OPEN:
      // Pressing back button closes the popup (equivalent to clicking "Stay / Continue")
      if (navState.showQuitConfirmModal) {
        handlers.setShowQuitConfirmModal(false);
        return;
      }

      // 1. ACTIVE EXAM PROTECTION: If actively taking an exam (and not submitted)
      if (navState.takingExamModal && !navState.examSubmitted) {
        try {
          window.history.pushState({ appNav: true, key: lastStateKeyRef.current }, "", window.location.href);
          pushedCountRef.current += 1;
        } catch (e) {}
        handlers.setShowQuitConfirmModal(true);
        return;
      }

      // 2. ACTIVE QUIZ PROTECTION: Only if actively playing a quiz (and not completed, timed out, or submitted)
      if (
        navState.currentScreen === "quiz" &&
        navState.quizStarted &&
        !navState.isCompleted &&
        !navState.isTimedOut &&
        !navState.isSubmitted
      ) {
        try {
          window.history.pushState({ appNav: true, key: lastStateKeyRef.current }, "", window.location.href);
          pushedCountRef.current += 1;
        } catch (e) {}
        handlers.setShowQuitConfirmModal(true);
        return;
      }

      // 3. QUESTION PAPER VIEW ("প্রশ্নপত্র") MODAL
      if (navState.viewingPaperModal) {
        if (handlers.setViewingPaperModal) {
          handlers.setViewingPaperModal(null);
        }
        return;
      }

      // 4. ARCHIVE MODAL ("আর্কাইভড মডেল টেস্ট")
      if (navState.archiveModalOpen) {
        if (handlers.setArchiveModalOpen) {
          handlers.setArchiveModalOpen(false);
        }
        return;
      }

      // 5. QUICK TOOL MODAL
      if (navState.quickToolModal) {
        if (handlers.setQuickToolModal) {
          handlers.setQuickToolModal(null);
        }
        return;
      }

      // 6. PURCHASE PACKAGE MODAL
      if (navState.selectedPurchasePkg) {
        if (handlers.setSelectedPurchasePkg) {
          handlers.setSelectedPurchasePkg(null);
        }
        return;
      }

      // 7. ANSWER SHEET VIEW ("উত্তরপত্র") MODAL
      if (navState.viewingAnswerSheetData) {
        if (handlers.setViewingAnswerSheetData) {
          handlers.setViewingAnswerSheetData(null);
        }
        return;
      }

      // 8. SUBMITTED EXAM SUMMARY MODAL
      if (navState.takingExamModal && navState.examSubmitted) {
        if (handlers.setTakingExamModal) handlers.setTakingExamModal(null);
        return;
      }

      // 9. MODALS & DRAWERS (Close 1-by-1)
      if (navState.showExamSubmitConfirmModal && handlers.setShowExamSubmitConfirmModal) {
        handlers.setShowExamSubmitConfirmModal(false);
        return;
      }
      if (navState.drawerOpen) {
        handlers.setDrawerOpen(false);
        return;
      }
      if (navState.activeDrawerModal && navState.activeDrawerModal !== "none") {
        handlers.setActiveDrawerModal("none");
        return;
      }
      if (navState.showAuthModal) {
        handlers.setShowAuthModal(false);
        return;
      }
      if (navState.showLogoutConfirmModal) {
        handlers.setShowLogoutConfirmModal(false);
        return;
      }
      if (navState.showContactModal) {
        handlers.setShowContactModal(false);
        return;
      }
      if (navState.showAboutModal) {
        handlers.setShowAboutModal(false);
        return;
      }
      if (navState.showSearchModal) {
        handlers.setShowSearchModal(false);
        return;
      }
      if (navState.showNotificationModal) {
        handlers.setShowNotificationModal(false);
        return;
      }
      if (navState.showSettingsModal) {
        handlers.setShowSettingsModal(false);
        return;
      }
      if (navState.isEditProfileOpen) {
        handlers.setIsEditProfileOpen(false);
        return;
      }
      if (navState.isChangePasswordOpen) {
        handlers.setIsChangePasswordOpen(false);
        return;
      }
      if (navState.selectedLiveExamModal) {
        if (handlers.setSelectedLiveExamModal) handlers.setSelectedLiveExamModal(null);
        return;
      }

      // 10. SCREEN HIERARCHY & SUB-VIEW BACK NAVIGATION (1-by-1)
      if (
        (navState.currentScreen === "lecture-sheets" || navState.currentScreen === "pdf-section") &&
        handlers.handleLectureSheetBack?.()
      ) {
        handlers.onBackNavigate?.();
        return;
      }

      if (navState.currentScreen === "job-circulars" && navState.selectedCircularPost) {
        handlers.onBackNavigate?.();
        if (handlers.setSelectedCircularPost) handlers.setSelectedCircularPost(null);
        return;
      }

      if (navState.activeExamSection) {
        handlers.onBackNavigate?.();
        if (handlers.setActiveExamSection) handlers.setActiveExamSection(null);
        return;
      }

      if (navState.currentScreen === "quiz") {
        handlers.onBackNavigate?.();
        if (handlers.setQuizStarted) {
          handlers.setQuizStarted(false);
        }
        if (handlers.handleResetQuizToHome) {
          handlers.handleResetQuizToHome();
        } else {
          handlers.setCurrentScreen("home");
        }
        return;
      }

      if (navState.currentScreen === "prep-sub-detail") {
        if (navState.selectedPrepExamTypeFilter) {
          if (handlers.setSelectedPrepExamTypeFilter) handlers.setSelectedPrepExamTypeFilter(null);
        } else if (navState.selectedLevel3Topic) {
          if (handlers.setSelectedLevel3Topic) handlers.setSelectedLevel3Topic(null);
        } else {
          handlers.onBackNavigate?.();
          const dest = (navState.previousScreen && navState.previousScreen !== "prep-sub-detail")
            ? navState.previousScreen
            : "prep-sub";
          handlers.setCurrentScreen(dest);
        }
        return;
      }

      if (navState.currentScreen === "prep-sub") {
        handlers.onBackNavigate?.();
        const dest = navState.prepSubjectOrigin || "courses";
        handlers.setCurrentScreen(dest);
        return;
      }

      if (navState.currentScreen === "course-detail") {
        handlers.onBackNavigate?.();
        const dest = (navState.previousScreen && navState.previousScreen !== "course-detail")
          ? navState.previousScreen
          : (navState.courseOriginScreen || "courses");
        handlers.setCurrentScreen(dest);
        return;
      }

      if (navState.currentScreen === "auth") {
        handlers.onBackNavigate?.();
        const dest = (navState.previousScreen && navState.previousScreen !== "auth")
          ? navState.previousScreen
          : "home";
        handlers.setCurrentScreen(dest);
        return;
      }

      if (navState.currentScreen === "smart-custom-exam") {
        if (navState.activeCustomSheet && handlers.closeCustomSheetImmediate) {
          handlers.closeCustomSheetImmediate();
          return;
        }
        handlers.onBackNavigate?.();
        const dest = navState.previousScreen === "prep-all-subjects" ? "prep-all-subjects" : "home";
        handlers.setCurrentScreen(dest);
        return;
      }

      if (
        navState.currentScreen === "courses" ||
        navState.currentScreen === "prep-all-subjects" ||
        navState.currentScreen === "quiz" ||
        navState.currentScreen === "routine" ||
        navState.currentScreen === "tests" ||
        navState.currentScreen === "profile" ||
        navState.currentScreen === "packages" ||
        navState.currentScreen === "search" ||
        navState.currentScreen === "notice" ||
        navState.currentScreen === "job-circulars" ||
        navState.currentScreen === "cv-maker" ||
        navState.currentScreen === "age-checker" ||
        navState.currentScreen === "lecture-sheets" ||
        navState.currentScreen === "pdf-section" ||
        navState.currentScreen === "all-live-exams" ||
        navState.currentScreen === "rankings" ||
        navState.currentScreen === "daily-quick-test" ||
        navState.currentScreen === "privacy-policy" ||
        navState.currentScreen === "privacy" ||
        navState.currentScreen === "contact"
      ) {
        handlers.onBackNavigate?.();
        handlers.setCurrentScreen("home");
        return;
      }

      // 11. If at home, popstate allows natural browser exit/close
      isPopstateHandlingRef.current = true;
      lastStateKeyRef.current = stateKey;
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [navState, handlers, stateKey]);
}
