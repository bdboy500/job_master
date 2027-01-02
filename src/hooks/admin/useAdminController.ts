"use client";

import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchAdminStaffFromDb } from "@/src/lib/admin_auth";
import {
  ADMIN_ACTIVE_TAB_KEY,
  type AdminDashboardTab,
} from "@/src/components/admin/admin_helpers";
import {
  ExamPaper,
  fetchExamPapersFromDb,
  fetchExamParticipantCountsFromDb,
  getCachedExamParticipantCounts,
  isPrepHubPaper,
  isQuestionBankPaper,
  sortQuestionBankPapers,
  subscribeToExamPapers,
  subscribeToExamParticipantCounts,
} from "@/src/lib/exams";
import {
  fetchAppSettingsFromDb,
  subscribeToAppSettings,
} from "@/src/lib/app_settings";
import {
  fetchCoursesFromDb,
  fetchPrepSubjectsFromDb,
  fetchQbSubjectsFromDb,
  subscribeToCoursesAndPrep,
  subscribeToQbSubjects,
} from "@/src/lib/courses_and_subjects";
import { Question } from "@/src/data";
import { fetchAllProfilesFromDb } from "@/src/lib/user_profiles";
import { fetchPackagesFromDb, subscribeToPackages } from "@/src/lib/packages";
import {
  fetchJobCircularCategoriesOnlyFromDb,
  fetchJobCircularsPageFromDb,
  subscribeToJobCirculars,
} from "@/src/lib/job_circulars";
import { useAdminCatalogAndCirculars } from "./useAdminCatalogAndCirculars";
import { useAdminPaymentsAndPro } from "./useAdminPaymentsAndPro";
import { useAdminQuestions } from "./useAdminQuestions";
import { useAdminQbAndPrepPapers } from "./useAdminQbAndPrepPapers";
import { useAdminExamPapers } from "./useAdminExamPapers";
import { useAdminSubjectMaps } from "./useAdminSubjectMaps";
import { useAdminAuthAndStaff } from "./useAdminAuthAndStaff";
import { useAdminLeaderboard } from "./useAdminLeaderboard";
import { useAdminUsersAndSettings } from "./useAdminUsersAndSettings";

const ADMIN_LAST_COUNTS_KEY = "job_master_admin_last_counts_v1";

type DeleteConfirmConfig = {
  title: string;
  message: string;
  itemName?: string;
  confirmLabel?: string;
  onConfirm: () => Promise<void> | void;
};

export function useAdminController() {
  // Tab navigation states (persisted across page refresh)
  const [activeTab, setActiveTab] = useState<AdminDashboardTab>("questions");
  const hasRestoredAdminTabRef = useRef<boolean>(false);

  useEffect(() => {
    if (!hasRestoredAdminTabRef.current) return;
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(ADMIN_ACTIVE_TAB_KEY, activeTab);
        const url = new URL(window.location.href);
        if (url.searchParams.get("tab") !== activeTab) {
          url.searchParams.set("tab", activeTab);
          window.history.replaceState(null, "", url.pathname + url.search + url.hash);
        }
      }
    } catch {}
  }, [activeTab]);

  // Full Exam Paper Viewing State Modal
  const [viewingExamPaper, setViewingExamPaper] = useState<ExamPaper | null>(null);
  const [examParticipantCounts, setExamParticipantCounts] = useState<Record<string, number>>({});
  const [examPapers, setExamPapers] = useState<ExamPaper[]>([]);

  // Notifications (with safe timer cleanup)
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const notificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerNotification = useCallback((type: "success" | "error", message: string) => {
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current);
    }
    setNotification({ type, message });
    notificationTimerRef.current = setTimeout(() => {
      setNotification(null);
      notificationTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  // Centralized Delete Confirmation Warning Modal
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<DeleteConfirmConfig | null>(null);
  const [isExecutingDeleteConfirm, setIsExecutingDeleteConfirm] = useState<boolean>(false);

  const requestDeleteConfirmation = useCallback((config: DeleteConfirmConfig) => {
    setDeleteConfirmModal(config);
  }, []);

  const handleExecuteDeleteConfirm = useCallback(async () => {
    if (!deleteConfirmModal || isExecutingDeleteConfirm) return;
    setIsExecutingDeleteConfirm(true);
    try {
      await deleteConfirmModal.onConfirm();
    } finally {
      setIsExecutingDeleteConfirm(false);
      setDeleteConfirmModal(null);
    }
  }, [deleteConfirmModal, isExecutingDeleteConfirm]);

  // Throttle refs to prevent redundant Supabase egress on tab switches & focus events
  const lastSessionCheckRef = useRef<number>(0);
  const lastPaymentsFetchRef = useRef<number>(0);
  const hasLoadedAdminDataRef = useRef<boolean>(false);
  const packagesFetchedRef = useRef<boolean>(false);
  const coursesFetchedRef = useRef<boolean>(false);
  const prepSubjectsFetchedRef = useRef<boolean>(false);
  const offersLoadedRef = useRef<boolean>(false);
  const circularsFetchedRef = useRef<boolean>(false);
  const questionsCacheRef = useRef<Map<string, { questions: Question[]; totalCount: number }>>(
    new Map()
  );
  const adminMainRef = useRef<HTMLElement | null>(null);

  const scrollToAdminSection = useCallback(
    (targetRef?: React.RefObject<HTMLDivElement | null>) => {
      setTimeout(() => {
        if (targetRef?.current) {
          targetRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (adminMainRef.current) {
          adminMainRef.current.scrollTo({ top: 0, behavior: "smooth" });
        }
        if (typeof window !== "undefined") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }, 60);
    },
    []
  );

  // 1. Auth, Session Validation & Staff Management
  const authAndStaff = useAdminAuthAndStaff({
    setActiveTab,
    hasRestoredAdminTabRef,
    lastSessionCheckRef,
    triggerNotification,
    requestDeleteConfirmation,
  });
  const { isAuthenticated, currentStaffSession, setAdminStaffList } = authAndStaff;

  // 2. Users Directory, Offers & App Settings
  const usersAndSettings = useAdminUsersAndSettings({
    triggerNotification,
    requestDeleteConfirmation,
  });
  const { users, setUsers, setUsersLoaded, setOffers, syncAppSettings } = usersAndSettings;

  // 3. Leaderboard Management & Cleanup
  const leaderboard = useAdminLeaderboard({
    isAuthenticated,
    activeTab,
    triggerNotification,
    requestDeleteConfirmation,
  });
  const { adminLeaderboardUsers, leaderboardLoaded } = leaderboard;

  // 4. Catalog (Courses, Prep Hub) & Job Circulars
  const catalog = useAdminCatalogAndCirculars({
    triggerNotification,
    requestDeleteConfirmation,
  });
  const {
    coursesList,
    setCoursesList,
    editingCourseId,
    setCourseFormSerial,
    prepSubjectsList,
    setPrepSubjectsList,
    editingPrepId,
    setPrepFormSerial,
    setCircularCategories,
    setCircularPosts,
    editingCircularCatId,
    setCircularCatSerial,
    setIsLoadingCirculars,
    setCircularCategoryCounts,
    setCircularTotalCount,
    setCircularHasMore,
  } = catalog;

  // 5. Static Subject Constants & Memoized Course/Sub-Subject Resolvers
  const subjectMaps = useAdminSubjectMaps(coursesList, prepSubjectsList);
  const {
    SUBJECTS,
    ALL_ADMIN_MCQ_SUBJECTS,
    SUBJECT_BN_MAP,
    SUB_SUBJECTS_MAP,
    resolveAdminCourseId,
    findAdminParentObject,
    getAdminSubOptions,
    resolveAdminSubOptionId,
    resolveFilterSubjectsForEdit,
  } = subjectMaps;

  // Remember last known counts in localStorage so dashboard & tab badges show instantly with zero egress
  const [lastAdminCounts, setLastAdminCounts] = useState<{
    totalQuestions?: number;
    regularExamPapers?: number;
    questionBankPapers?: number;
    users?: number;
    pendingApprovals?: number;
    proUsers?: number;
    leaderboard?: number;
  }>({});
  const [hasHydratedAdminCounts, setHasHydratedAdminCounts] = useState<boolean>(false);
  const [examPapersLoaded, setExamPapersLoaded] = useState<boolean>(false);
  const [paymentsLoaded, setPaymentsLoaded] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADMIN_LAST_COUNTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          setLastAdminCounts(parsed);
        }
      }
    } catch {}
    setHasHydratedAdminCounts(true);
  }, []);

  const regularExamPapers = useMemo(
    () => examPapers.filter((p) => !isQuestionBankPaper(p) && !isPrepHubPaper(p)),
    [examPapers]
  );

  const prepHubPapers = useMemo(
    () =>
      [...examPapers.filter((p) => isPrepHubPaper(p))].sort((a, b) => {
        const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return timeB - timeA;
      }),
    [examPapers]
  );

  const questionBankPapers = useMemo(
    () => sortQuestionBankPapers(examPapers.filter((p) => isQuestionBankPaper(p))),
    [examPapers]
  );

  // 6. Questions Bank & Subject Counts
  const questionsHook = useAdminQuestions({
    isAuthenticated,
    ALL_ADMIN_MCQ_SUBJECTS,
    SUBJECTS,
    SUBJECT_BN_MAP,
    questionsCacheRef,
    triggerNotification,
    requestDeleteConfirmation,
  });
  const { questions, totalQuestionsCount, fetchSubjectWiseCounts } = questionsHook;

  // 7. Question Bank & Prep Hub Papers
  const qbAndPrepHook = useAdminQbAndPrepPapers({
    SUB_SUBJECTS_MAP,
    examPapers,
    questionBankPapers,
    prepSubjectsList,
    findAdminParentObject,
    getAdminSubOptions,
    resolveAdminCourseId,
    resolveAdminSubOptionId,
    resolveFilterSubjectsForEdit,
    scrollToAdminSection,
    setActiveTab,
    triggerNotification,
    requestDeleteConfirmation,
  });
  const {
    qbSubjectsList,
    setQbSubjectsList,
    qbSubSubject,
    setQbSubSubject,
    handleEditQbPaper,
    handleEditPrepPaper,
  } = qbAndPrepHook;

  // 8. Exam Papers Builder
  const examPapersHook = useAdminExamPapers({
    SUBJECTS,
    SUB_SUBJECTS_MAP,
    coursesList,
    examPapers,
    questions,
    qbSubSubject,
    setQbSubSubject,
    qbSubjectsList,
    findAdminParentObject,
    getAdminSubOptions,
    resolveAdminCourseId,
    resolveAdminSubOptionId,
    resolveFilterSubjectsForEdit,
    handleEditQbPaper,
    handleEditPrepPaper,
    scrollToAdminSection,
    setActiveTab,
    setViewingExamPaper,
    triggerNotification,
    requestDeleteConfirmation,
  });

  // 9. Payments & Pro Membership
  const paymentsHook = useAdminPaymentsAndPro({
    isAuthenticated,
    activeTab,
    currentStaffSession,
    users,
    lastPaymentsFetchRef,
    setPaymentsLoaded,
    triggerNotification,
    requestDeleteConfirmation,
  });
  const {
    setPackagesList,
    setGrantProPkgId,
    pendingApprovalTransactions,
    activeProUsers,
  } = paymentsHook;

  const loadExamPapersFromDb = useCallback(async () => {
    const papers = await fetchExamPapersFromDb();
    setExamPapers(papers);
    if (Array.isArray(papers) && papers.length > 0) {
      setExamPapersLoaded(true);
    }
  }, []);

  // Load admin data only after authentication, respecting built-in caches to minimize egress
  useEffect(() => {
    if (!isAuthenticated) {
      hasLoadedAdminDataRef.current = false;
      packagesFetchedRef.current = false;
      coursesFetchedRef.current = false;
      prepSubjectsFetchedRef.current = false;
      offersLoadedRef.current = false;
      circularsFetchedRef.current = false;
      return;
    }
    if (hasLoadedAdminDataRef.current) return;
    hasLoadedAdminDataRef.current = true;

    fetchAdminStaffFromDb(false).then((staff) => {
      if (staff && staff.length > 0) {
        setAdminStaffList(staff);
      }
    });

    fetchAllProfilesFromDb().then((dbProfiles) => {
      if (dbProfiles && dbProfiles.length > 0) {
        setUsers(dbProfiles);
        setUsersLoaded(true);
      } else {
        const cachedUsers =
          localStorage.getItem("job_master_registered_users") ||
          localStorage.getItem("job_master_admin_users");
        if (cachedUsers) {
          try {
            const parsed = JSON.parse(cachedUsers);
            if (Array.isArray(parsed)) {
              setUsers(parsed);
              setUsersLoaded(true);
            }
          } catch {}
        }
      }
    });

    loadExamPapersFromDb();
    fetchSubjectWiseCounts();
    const cachedParticipantCounts = getCachedExamParticipantCounts();
    if (Object.keys(cachedParticipantCounts).length > 0) {
      setExamParticipantCounts(cachedParticipantCounts);
    }
    fetchExamParticipantCountsFromDb(false).then((counts) => {
      if (counts) setExamParticipantCounts(counts);
    });
    const unsubExams = subscribeToExamPapers((papers) => {
      setExamPapers(papers);
      if (Array.isArray(papers) && papers.length > 0) {
        setExamPapersLoaded(true);
      }
    });
    const unsubExamParticipants = subscribeToExamParticipantCounts(setExamParticipantCounts);
    const unsubPkgs = subscribeToPackages(setPackagesList);

    fetchAppSettingsFromDb(false).then(syncAppSettings);
    const unsubAppSettings = subscribeToAppSettings(syncAppSettings);

    fetchQbSubjectsFromDb(false).then((qbSubs) => {
      if (qbSubs) setQbSubjectsList(qbSubs);
    });
    fetchJobCircularCategoriesOnlyFromDb().then((categories) => {
      if (categories && categories.length > 0) {
        setCircularCategories(categories);
        if (!editingCircularCatId) setCircularCatSerial(categories.length + 1);
      }
    });
    const unsubCoursesPrep = subscribeToCoursesAndPrep(setCoursesList, setPrepSubjectsList);
    const unsubQbSubjects = subscribeToQbSubjects(setQbSubjectsList);
    const unsubCirculars = subscribeToJobCirculars(setCircularCategories, (incomingPosts) => {
      if (!Array.isArray(incomingPosts) || incomingPosts.length === 0) return;
      const incomingMap = new Map(incomingPosts.map((p) => [p.id, p]));
      setCircularPosts((prev) => {
        if (prev.length === 0) return prev;
        let changed = false;
        const next = prev.map((item) => {
          const match = incomingMap.get(item.id);
          if (match && match.views !== item.views) {
            changed = true;
            return { ...item, views: match.views };
          }
          return item;
        });
        return changed ? next : prev;
      });
    });

    return () => {
      unsubExams();
      unsubExamParticipants();
      unsubPkgs();
      unsubCoursesPrep();
      unsubQbSubjects();
      unsubCirculars();
      unsubAppSettings();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Lazy-load offers, packages, courses, and prep subjects only when their tabs are opened
  useEffect(() => {
    if (!isAuthenticated) return;

    if (activeTab === "offers" && !offersLoadedRef.current) {
      offersLoadedRef.current = true;
      try {
        const cachedOffers = localStorage.getItem("job_master_admin_offers");
        if (cachedOffers) setOffers(JSON.parse(cachedOffers));
      } catch {}
    }

    if ((activeTab === "packages" || activeTab === "pro_users") && !packagesFetchedRef.current) {
      packagesFetchedRef.current = true;
      fetchPackagesFromDb().then((pkgs) => {
        setPackagesList(pkgs);
        if (pkgs.length > 0) {
          const firstPkg = pkgs.find((p) => p.active !== false) || pkgs[0];
          setGrantProPkgId((prev) => prev || firstPkg.id);
        }
      });
    }

    if ((activeTab === "courses" || activeTab === "exam_papers") && !coursesFetchedRef.current) {
      coursesFetchedRef.current = true;
      fetchCoursesFromDb(false).then((courses) => {
        setCoursesList(courses);
      });
    }

    if (
      (activeTab === "prep_hub" || activeTab === "exam_papers") &&
      !prepSubjectsFetchedRef.current
    ) {
      prepSubjectsFetchedRef.current = true;
      fetchPrepSubjectsFromDb(false).then((prep) => {
        setPrepSubjectsList(prep);
      });
    }

    if (activeTab === "job_circulars" && !circularsFetchedRef.current) {
      circularsFetchedRef.current = true;
      setIsLoadingCirculars(true);
      fetchJobCircularsPageFromDb({ limit: 10, offset: 0 })
        .then((page) => {
          if (page.categories && page.categories.length > 0) {
            setCircularCategories(page.categories);
            if (!editingCircularCatId) setCircularCatSerial(page.categories.length + 1);
          }
          if (page.categoryCounts) {
            setCircularCategoryCounts(page.categoryCounts);
          }
          if (page.ok) {
            setCircularPosts(page.posts.slice(0, 10));
          } else if (page.posts.length > 0) {
            setCircularPosts(page.posts.slice(0, 10));
          }
          setCircularTotalCount(page.total);
          setCircularHasMore(page.hasMore);
        })
        .finally(() => {
          setIsLoadingCirculars(false);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, activeTab]);

  // Auto-set default serial for new course or new prep subject
  useEffect(() => {
    if (!editingCourseId) {
      setCourseFormSerial(coursesList.length + 1);
    }
  }, [coursesList, editingCourseId, setCourseFormSerial]);

  useEffect(() => {
    if (!editingPrepId) {
      setPrepFormSerial(prepSubjectsList.length + 1);
    }
  }, [prepSubjectsList, editingPrepId, setPrepFormSerial]);

  // Persist live counts into localStorage whenever each dataset finishes loading/updating
  useEffect(() => {
    if (!hasHydratedAdminCounts) return;
    setLastAdminCounts((prev) => {
      const next = { ...prev };
      let changed = false;

      const updateField = (key: keyof typeof prev, value: number) => {
        if (next[key] !== value) {
          next[key] = value;
          changed = true;
        }
      };

      const liveTotalQuestions = totalQuestionsCount || questions.length;
      if (liveTotalQuestions > 0) {
        updateField("totalQuestions", liveTotalQuestions);
      }
      if (examPapersLoaded) {
        updateField("regularExamPapers", regularExamPapers.length);
        updateField("questionBankPapers", questionBankPapers.length);
      }
      if (usersAndSettings.usersLoaded) {
        updateField("users", users.length);
      }
      if (paymentsLoaded) {
        updateField("pendingApprovals", pendingApprovalTransactions.length);
        updateField("proUsers", activeProUsers.length);
      }
      if (leaderboardLoaded) {
        updateField("leaderboard", adminLeaderboardUsers.length);
      }

      if (!changed) return prev;
      try {
        localStorage.setItem(ADMIN_LAST_COUNTS_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, [
    hasHydratedAdminCounts,
    totalQuestionsCount,
    questions.length,
    examPapersLoaded,
    regularExamPapers.length,
    questionBankPapers.length,
    usersAndSettings.usersLoaded,
    users.length,
    paymentsLoaded,
    pendingApprovalTransactions.length,
    activeProUsers.length,
    leaderboardLoaded,
    adminLeaderboardUsers.length,
  ]);

  const displayCounts = useMemo(
    () => ({
      displayTotalQuestionsCount:
        totalQuestionsCount || questions.length || lastAdminCounts.totalQuestions || 0,
      displayRegularExamCount: examPapersLoaded
        ? regularExamPapers.length
        : (lastAdminCounts.regularExamPapers ?? regularExamPapers.length),
      displayQuestionBankCount: examPapersLoaded
        ? questionBankPapers.length
        : (lastAdminCounts.questionBankPapers ?? questionBankPapers.length),
      displayUsersCount: usersAndSettings.usersLoaded
        ? users.length
        : (lastAdminCounts.users ?? 0),
      displayPendingApprovalsCount: paymentsLoaded
        ? pendingApprovalTransactions.length
        : (lastAdminCounts.pendingApprovals ?? pendingApprovalTransactions.length),
      displayProUsersCount: paymentsLoaded
        ? activeProUsers.length
        : (lastAdminCounts.proUsers ?? activeProUsers.length),
      displayLeaderboardCount: leaderboardLoaded
        ? adminLeaderboardUsers.length
        : (lastAdminCounts.leaderboard ?? adminLeaderboardUsers.length),
    }),
    [
      totalQuestionsCount,
      questions.length,
      lastAdminCounts,
      examPapersLoaded,
      regularExamPapers.length,
      questionBankPapers.length,
      usersAndSettings.usersLoaded,
      users.length,
      paymentsLoaded,
      pendingApprovalTransactions.length,
      activeProUsers.length,
      leaderboardLoaded,
      adminLeaderboardUsers.length,
    ]
  );

  return useMemo(
    () => ({
      ...catalog,
      ...questionsHook,
      ...qbAndPrepHook,
      ...examPapersHook,
      ...paymentsHook,
      ...authAndStaff,
      ...leaderboard,
      ...subjectMaps,
      // Users, offers & app settings (exclude internal syncAppSettings)
      users: usersAndSettings.users,
      setUsers: usersAndSettings.setUsers,
      userSearchQuery: usersAndSettings.userSearchQuery,
      setUserSearchQuery: usersAndSettings.setUserSearchQuery,
      userVisibleLimit: usersAndSettings.userVisibleLimit,
      setUserVisibleLimit: usersAndSettings.setUserVisibleLimit,
      showSearchSuggestions: usersAndSettings.showSearchSuggestions,
      setShowSearchSuggestions: usersAndSettings.setShowSearchSuggestions,
      showSqlModal: usersAndSettings.showSqlModal,
      setShowSqlModal: usersAndSettings.setShowSqlModal,
      offers: usersAndSettings.offers,
      setOffers: usersAndSettings.setOffers,
      appSettings: usersAndSettings.appSettings,
      setAppSettings: usersAndSettings.setAppSettings,
      assetLinksPkgInput: usersAndSettings.assetLinksPkgInput,
      setAssetLinksPkgInput: usersAndSettings.setAssetLinksPkgInput,
      assetLinksShaInput: usersAndSettings.assetLinksShaInput,
      setAssetLinksShaInput: usersAndSettings.setAssetLinksShaInput,
      savingAssetLinks: usersAndSettings.savingAssetLinks,
      setSavingAssetLinks: usersAndSettings.setSavingAssetLinks,
      assetLinksSaveMsg: usersAndSettings.assetLinksSaveMsg,
      setAssetLinksSaveMsg: usersAndSettings.setAssetLinksSaveMsg,
      usersLoaded: usersAndSettings.usersLoaded,
      setUsersLoaded: usersAndSettings.setUsersLoaded,
      saveUsers: usersAndSettings.saveUsers,
      saveOffers: usersAndSettings.saveOffers,
      toggleUserStatus: usersAndSettings.toggleUserStatus,
      handleDeleteUser: usersAndSettings.handleDeleteUser,
      // Tabs, modals & papers
      activeTab,
      setActiveTab,
      hasRestoredAdminTabRef,
      viewingExamPaper,
      setViewingExamPaper,
      examParticipantCounts,
      setExamParticipantCounts,
      notification,
      setNotification,
      deleteConfirmModal,
      setDeleteConfirmModal,
      isExecutingDeleteConfirm,
      setIsExecutingDeleteConfirm,
      requestDeleteConfirmation,
      handleExecuteDeleteConfirm,
      examPapers,
      setExamPapers,
      questionsCacheRef,
      adminMainRef,
      scrollToAdminSection,
      lastSessionCheckRef,
      lastPaymentsFetchRef,
      hasLoadedAdminDataRef,
      packagesFetchedRef,
      coursesFetchedRef,
      prepSubjectsFetchedRef,
      offersLoadedRef,
      circularsFetchedRef,
      ADMIN_LAST_COUNTS_KEY,
      lastAdminCounts,
      setLastAdminCounts,
      hasHydratedAdminCounts,
      setHasHydratedAdminCounts,
      examPapersLoaded,
      setExamPapersLoaded,
      paymentsLoaded,
      setPaymentsLoaded,
      loadExamPapersFromDb,
      regularExamPapers,
      prepHubPapers,
      questionBankPapers,
      ...displayCounts,
      triggerNotification,
    }),
    [
      catalog,
      questionsHook,
      qbAndPrepHook,
      examPapersHook,
      paymentsHook,
      authAndStaff,
      leaderboard,
      subjectMaps,
      usersAndSettings,
      activeTab,
      viewingExamPaper,
      examParticipantCounts,
      notification,
      deleteConfirmModal,
      isExecutingDeleteConfirm,
      requestDeleteConfirmation,
      handleExecuteDeleteConfirm,
      examPapers,
      scrollToAdminSection,
      lastAdminCounts,
      hasHydratedAdminCounts,
      examPapersLoaded,
      paymentsLoaded,
      loadExamPapersFromDb,
      regularExamPapers,
      prepHubPapers,
      questionBankPapers,
      displayCounts,
      triggerNotification,
    ]
  );
}
