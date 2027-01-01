"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdminRole, AdminStaffUser, MASTER_ADMIN_EMAIL, approveStaffRequest, clearAdminSession, deleteStaffAccount, fetchAdminStaffFromDb, getCachedAdminStaff, getCurrentAdminSession, getRoleLabelBangla, loginAdminWithCredentials, registerAdminStaffRequest, saveAdminStaffToDb, toggleStaffStatus, updateStaffRole, validateAdminSessionAgainstDb } from "@/src/lib/admin_auth";
import { ADMIN_ACTIVE_TAB_KEY, getSubjectVariants, matchesSubject, readPersistedAdminTab, type AdminDashboardTab, type AdminOffer, type AdminUser } from "@/src/components/admin/admin_helpers";
import { LeaderboardUser, fetchLeaderboard } from "@/src/lib/leaderboard";
import { ExamPaper, QUESTION_BANK_SUBJECT, fetchExamPapersFromDb, fetchExamParticipantCountsFromDb, getCachedExamParticipantCounts, isPrepHubPaper, isQuestionBankPaper, sortQuestionBankPapers, subscribeToExamPapers, subscribeToExamParticipantCounts } from "@/src/lib/exams";
import { AppSettings, DEFAULT_APP_SETTINGS, fetchAppSettingsFromDb, getCachedAppSettings, subscribeToAppSettings } from "@/src/lib/app_settings";
import { fetchCoursesFromDb, fetchPrepSubjectsFromDb, fetchQbSubjectsFromDb, sanitizeSubSubjects, subscribeToCoursesAndPrep, subscribeToQbSubjects } from "@/src/lib/courses_and_subjects";
import { Question } from "@/src/data";
import { deleteUserProfileFromDb, fetchAllProfilesFromDb, updateUserStatusInDb } from "@/src/lib/user_profiles";
import { fetchPackagesFromDb, subscribeToPackages } from "@/src/lib/packages";
import { fetchJobCircularCategoriesOnlyFromDb, fetchJobCircularsPageFromDb, subscribeToJobCirculars } from "@/src/lib/job_circulars";
import { useAdminCatalogAndCirculars } from "./useAdminCatalogAndCirculars";
import { useAdminPaymentsAndPro } from "./useAdminPaymentsAndPro";
import { useAdminQuestions } from "./useAdminQuestions";
import { useAdminQbAndPrepPapers } from "./useAdminQbAndPrepPapers";
import { useAdminExamPapers } from "./useAdminExamPapers";

export function useAdminController() {
  // Authentication & RBAC states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentStaffSession, setCurrentStaffSession] = useState<AdminStaffUser | null>(null);
  const [adminBearerToken, setAdminBearerToken] = useState<string | null>(null);
  const [adminStaffList, setAdminStaffList] = useState<AdminStaffUser[]>(() => getCachedAdminStaff());
  const [adminAuthMode, setAdminAuthMode] = useState<"login" | "register">("login");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regRequestedRole, setRegRequestedRole] = useState<AdminRole>("editor");
  const [authLoading, setAuthLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Staff Management State
  const [newStaffModalOpen, setNewStaffModalOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPhone, setNewStaffPhone] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");
  const [showNewStaffPassword, setShowNewStaffPassword] = useState(false);
  const [newStaffRole, setNewStaffRole] = useState<AdminRole>("editor");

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

  // Leaderboard Admin Management State
  const [adminLeaderboardUsers, setAdminLeaderboardUsers] = useState<LeaderboardUser[]>([]);
  const [isAdminLeaderboardLoading, setIsAdminLeaderboardLoading] = useState<boolean>(false);
  const [adminLeaderboardLastSync, setAdminLeaderboardLastSync] = useState<string>("");
  const [editingLeaderboardUser, setEditingLeaderboardUser] = useState<LeaderboardUser | null>(null);
  const [editTodayScore, setEditTodayScore] = useState<number>(0);
  const [editWeekScore, setEditWeekScore] = useState<number>(0);
  const [editMonthScore, setEditMonthScore] = useState<number>(0);
  const [editAllTimeScore, setEditAllTimeScore] = useState<number>(0);
  const [editUserName, setEditUserName] = useState<string>("");

  // Full Exam Paper Viewing State Modal
  const [viewingExamPaper, setViewingExamPaper] = useState<ExamPaper | null>(null);
  const [examParticipantCounts, setExamParticipantCounts] = useState<Record<string, number>>({});

  // App Settings State (Grid Display Limits)
  const [appSettings, setAppSettings] = useState<AppSettings>(getCachedAppSettings());
  const [assetLinksPkgInput, setAssetLinksPkgInput] = useState<string>(
    getCachedAppSettings().pwaAssetLinks?.packageName ||
      DEFAULT_APP_SETTINGS.pwaAssetLinks?.packageName ||
      "com.bd.jobmaster.app"
  );
  const [assetLinksShaInput, setAssetLinksShaInput] = useState<string>(
    (
      (getCachedAppSettings().pwaAssetLinks?.sha256Fingerprints?.length
        ? getCachedAppSettings().pwaAssetLinks?.sha256Fingerprints
        : DEFAULT_APP_SETTINGS.pwaAssetLinks?.sha256Fingerprints) || []
    ).join("\n")
  );
  const [savingAssetLinks, setSavingAssetLinks] = useState<boolean>(false);
  const [assetLinksSaveMsg, setAssetLinksSaveMsg] = useState<string>("");


  // Notifications
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Centralized Delete Confirmation Warning Modal
  const [deleteConfirmModal, setDeleteConfirmModal] = useState<{
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  } | null>(null);
  const [isExecutingDeleteConfirm, setIsExecutingDeleteConfirm] = useState<boolean>(false);

  const requestDeleteConfirmation = (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => {
    setDeleteConfirmModal(config);
  };

  const handleExecuteDeleteConfirm = async () => {
    if (!deleteConfirmModal || isExecutingDeleteConfirm) return;
    setIsExecutingDeleteConfirm(true);
    try {
      await deleteConfirmModal.onConfirm();
    } finally {
      setIsExecutingDeleteConfirm(false);
      setDeleteConfirmModal(null);
    }
  };


  // Helper to show brief toast notifications
  const triggerNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Catalog (Courses, Prep Hub) & Job Circulars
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
    ensureCircularPostsLoaded,
  } = catalog;

  // Predefined Subjects required for Exam MCQ Hub
  const SUBJECTS = [
    "Bangla Literature",
    "Bangla Grammer",
    "English Literature",
    "English Grammer",
    "Bangladesh Affairs",
    "International Affairs",
    "Geography",
    "General Science",
    "Technology",
    "Mathematics (Arithmetic)",
    "Mathematics (Algebra )",
    "Mathematics (Geometry)",
    "Trigonometry",
    "Mental Ability",
    "Good Governance",
    "Physics",
    "Chemistry",
    "Biology",
    "Recent & Updated"
  ];

  // Full MCQ repository subject options (Question Bank is kept strictly separate from regular exam subjects)
  const ALL_ADMIN_MCQ_SUBJECTS = [...SUBJECTS, QUESTION_BANK_SUBJECT];

  // Subject Bengali Names & Metadata Map
  const SUBJECT_BN_MAP: Record<string, { bn: string }> = {
    "Bangla Literature": { bn: "বাংলা সাহিত্য" },
    "Bangla Grammer": { bn: "বাংলা ব্যাকরণ" },
    "English Literature": { bn: "ইংরেজি সাহিত্য" },
    "English Grammer": { bn: "ইংরেজি ব্যাকরণ" },
    "Bangladesh Affairs": { bn: "বাংলাদেশ বিষয়াবলী" },
    "International Affairs": { bn: "আন্তর্জাতিক বিষয়াবলী" },
    "Geography": { bn: "ভূগোল ও পরিবেশ" },
    "General Science": { bn: "সাধারণ বিজ্ঞান" },
    "Technology": { bn: "তথ্যপ্রযুক্তি" },
    "Mathematics (Arithmetic)": { bn: "গণিত (পাটিগণিত)" },
    "Mathematics (Algebra )": { bn: "গণিত (বীজগণিত)" },
    "Mathematics (Geometry)": { bn: "গণিত (জ্যামিতি)" },
    "Trigonometry": { bn: "গণিত (ত্রিকোণমিতি)" },
    "Mental Ability": { bn: "মানসিক দক্ষতা" },
    "Good Governance": { bn: "নৈতিকতা ও সুশাসন" },
    "Physics": { bn: "পদার্থবিজ্ঞান" },
    "Chemistry": { bn: "রসায়ন" },
    "Biology": { bn: "জীববিজ্ঞান" },
    "Recent & Updated": { bn: "সাম্প্রতিক ও আপডেটেড" },
    "আউটডেটেড": { bn: "আউটডেটেড" },
    "Question Bank": { bn: "আউটডেটেড" }
  };

  // Dynamic Courses & Exam Types list
  const COURSES = [
    ...coursesList.map(c => ({
      id: c.id,
      name: `${c.name} (${c.title})`
    }))
  ];

  // Dynamic Sub Subjects Map from dynamic Preparation Subjects and Courses
  const SUB_SUBJECTS_MAP: Record<string, { id: string; name: string }[]> = {};

  prepSubjectsList.forEach(subject => {
    const cleanPrepSubs = sanitizeSubSubjects([subject])[0]?.subSubjects || [];
    const subs: { id: string; name: string }[] = [];
    cleanPrepSubs.forEach(sub => {
      const subName = (sub.name || "").trim();
      if (!subName) return;
      subs.push({ id: subName, name: `${subName}${sub.sub ? ` (${sub.sub})` : ""}` });
      (sub.subCategories2 || []).forEach(sub2 => {
        const sub2Name = (sub2.name || "").trim();
        if (sub2Name) {
          subs.push({ id: sub2Name, name: `└─ ${sub2Name}` });
        }
      });
    });

    if (subject.id) {
      SUB_SUBJECTS_MAP[subject.id] = subs;
      SUB_SUBJECTS_MAP[subject.id.toLowerCase()] = subs;
    }
    if (subject.name) {
      SUB_SUBJECTS_MAP[subject.name] = subs;
      SUB_SUBJECTS_MAP[subject.name.toLowerCase()] = subs;
    }
    if (subject.bnName) {
      SUB_SUBJECTS_MAP[subject.bnName] = subs;
      SUB_SUBJECTS_MAP[subject.bnName.toLowerCase()] = subs;
    }
  });

  coursesList.forEach(course => {
    const cleanCourseSubs = sanitizeSubSubjects([course])[0]?.subSubjects || [];
    const subs: { id: string; name: string }[] = [];
    cleanCourseSubs.forEach(sub => {
      const subName = (sub.name || "").trim();
      if (!subName) return;
      subs.push({ id: subName, name: `${subName}${sub.sub ? ` (${sub.sub})` : ""}` });
      (sub.subCategories2 || []).forEach(sub2 => {
        const sub2Name = (sub2.name || "").trim();
        if (sub2Name) {
          subs.push({ id: sub2Name, name: `└─ ${sub2Name}` });
        }
      });
    });

    if (course.id) {
      SUB_SUBJECTS_MAP[course.id] = subs;
      SUB_SUBJECTS_MAP[course.id.toLowerCase()] = subs;
    }
    if (course.name) {
      SUB_SUBJECTS_MAP[course.name] = subs;
      SUB_SUBJECTS_MAP[course.name.toLowerCase()] = subs;
    }
    if (course.title) {
      SUB_SUBJECTS_MAP[course.title] = subs;
      SUB_SUBJECTS_MAP[course.title.toLowerCase()] = subs;
    }
  });

  // Helpers to canonically resolve Course / Prep Subject IDs and Sub-Subject option IDs
  const resolveAdminCourseId = (
    sectionType: "our_course" | "prep_hub" | "weekly_model_test",
    rawCourse?: string
  ): string => {
    const raw = (rawCourse || "").trim();
    const low = raw.toLowerCase();

    if (sectionType === "weekly_model_test") return "weekly_model_test";

    if (sectionType === "prep_hub") {
      const matched = prepSubjectsList.find(
        (s) =>
          (s.id && s.id.trim().toLowerCase() === low) ||
          (s.name && s.name.trim().toLowerCase() === low) ||
          (s.bnName && s.bnName.trim().toLowerCase() === low)
      );
      if (matched) return matched.id || matched.name;
      return prepSubjectsList[0]?.id || prepSubjectsList[0]?.name || raw || "prep-bangla";
    }

    const matchedCourse = coursesList.find(
      (c) =>
        (c.id && c.id.trim().toLowerCase() === low) ||
        (c.name && c.name.trim().toLowerCase() === low) ||
        (c.title && c.title.trim().toLowerCase() === low)
    );
    if (matchedCourse) return matchedCourse.id;
    return coursesList[0]?.id || raw || "bcs";
  };

  const findAdminParentObject = (
    sectionType: "our_course" | "prep_hub" | "weekly_model_test",
    parentId?: string
  ): any | null => {
    const low = (parentId || "").trim().toLowerCase();
    if (!low || sectionType === "weekly_model_test") return null;

    if (sectionType === "prep_hub") {
      return (
        prepSubjectsList.find(
          (s) =>
            (s.id && s.id.trim().toLowerCase() === low) ||
            (s.name && s.name.trim().toLowerCase() === low) ||
            (s.bnName && s.bnName.trim().toLowerCase() === low)
        ) || null
      );
    }

    return (
      coursesList.find(
        (c) =>
          (c.id && c.id.trim().toLowerCase() === low) ||
          (c.name && c.name.trim().toLowerCase() === low) ||
          (c.title && c.title.trim().toLowerCase() === low)
      ) || null
    );
  };

  const getAdminSubOptions = (
    sectionType: "our_course" | "prep_hub" | "weekly_model_test",
    parentId?: string
  ): { id: string; name: string }[] => {
    if (sectionType === "weekly_model_test") return [];
    const raw = (parentId || "").trim();
    const low = raw.toLowerCase();
    const direct = SUB_SUBJECTS_MAP[raw] || SUB_SUBJECTS_MAP[low];
    if (direct && direct.length > 0) return direct;

    const parentObj = findAdminParentObject(sectionType, raw);
    if (!parentObj) return [];
    return (
      (parentObj.id && (SUB_SUBJECTS_MAP[parentObj.id] || SUB_SUBJECTS_MAP[parentObj.id.toLowerCase()])) ||
      (parentObj.name && (SUB_SUBJECTS_MAP[parentObj.name] || SUB_SUBJECTS_MAP[parentObj.name.toLowerCase()])) ||
      (parentObj.bnName && (SUB_SUBJECTS_MAP[parentObj.bnName] || SUB_SUBJECTS_MAP[parentObj.bnName.toLowerCase()])) ||
      (parentObj.title && (SUB_SUBJECTS_MAP[parentObj.title] || SUB_SUBJECTS_MAP[parentObj.title.toLowerCase()])) ||
      []
    );
  };

  const resolveAdminSubOptionId = (
    sectionType: "our_course" | "prep_hub" | "weekly_model_test",
    parentId: string,
    rawSub?: string
  ): string => {
    const subOptions = getAdminSubOptions(sectionType, parentId);
    if (subOptions.length === 0) return "";

    const cleaned = (rawSub || "").trim();
    const cleanedLow = cleaned.toLowerCase();
    if (
      cleaned &&
      cleanedLow !== "none" &&
      cleanedLow !== "all" &&
      cleanedLow !== "all subjects" &&
      cleanedLow !== "all_courses"
    ) {
      const directOpt = subOptions.find(
        (opt) =>
          opt.id.trim().toLowerCase() === cleanedLow ||
          opt.name.replace(/^└─\s*/, "").trim().toLowerCase() === cleanedLow
      );
      if (directOpt) return directOpt.id;

      const parentObj = findAdminParentObject(sectionType, parentId);
      if (parentObj && Array.isArray(parentObj.subSubjects)) {
        for (const sub of parentObj.subSubjects) {
          if (sub.id && sub.id.trim().toLowerCase() === cleanedLow) {
            const optByName = subOptions.find(
              (o) => o.id.trim().toLowerCase() === (sub.name || "").trim().toLowerCase()
            );
            if (optByName) return optByName.id;
          }
          for (const sub2 of sub.subCategories2 || []) {
            if (sub2.id && sub2.id.trim().toLowerCase() === cleanedLow) {
              const optByName = subOptions.find(
                (o) => o.id.trim().toLowerCase() === (sub2.name || "").trim().toLowerCase()
              );
              if (optByName) return optByName.id;
            }
          }
        }
      }
    }

    return subOptions[0].id;
  };

  const EXAM_TYPES = [
    { id: "model_test", name: "মডেল টেস্ট / রুটিন পরীক্ষা (Routine / Model Test)" },
    { id: "daily", name: "ডেইলি কুইক টেস্ট (Daily Quick Test)" }
  ];


  const [examPapers, setExamPapers] = useState<ExamPaper[]>([]);

  const resolveFilterSubjectsForEdit = (
    targetPaper: ExamPaper,
    targetCategory: "our_course" | "prep_hub" | "weekly_model_test"
  ): string[] => {
    if (Array.isArray(targetPaper.filterSubjects)) {
      if (targetCategory !== "prep_hub" && targetPaper.filterSubjects.includes("All")) {
        return ["All"];
      }
      const cleaned = targetPaper.filterSubjects.filter((s) => s && s !== "All");
      if (targetCategory === "prep_hub") {
        return cleaned;
      }
      return cleaned.length > 0 ? cleaned : ["All"];
    }

    // Legacy papers saved before filterSubjects existed: infer subjects from attached questions if clear
    if (Array.isArray(targetPaper.questions) && targetPaper.questions.length > 0) {
      const inferredSet = new Set<string>();
      targetPaper.questions.forEach((q) => {
        const qSub = String(q?.subject || q?.subjectName || "").trim();
        if (!qSub) return;
        const directMatch = SUBJECTS.find((s) => {
          const sLow = s.toLowerCase().trim();
          const qLow = qSub.toLowerCase();
          if (sLow === qLow) return true;
          return getSubjectVariants(s).some((v) => v.toLowerCase().trim() === qLow);
        });
        if (directMatch) {
          inferredSet.add(directMatch);
        } else {
          const fuzzyMatches = SUBJECTS.filter((s) => matchesSubject(qSub, [s]));
          if (fuzzyMatches.length === 1) {
            inferredSet.add(fuzzyMatches[0]);
          }
        }
      });

      const inferred = Array.from(inferredSet);
      if (inferred.length > 0 && inferred.length < SUBJECTS.length) {
        return inferred;
      }
    }

    return targetCategory === "prep_hub" ? [] : ["All"];
  };


  const questionsCacheRef = useRef<Map<string, { questions: Question[]; totalCount: number }>>(new Map());
  const adminMainRef = useRef<HTMLElement | null>(null);

  const scrollToAdminSection = (targetRef?: React.RefObject<HTMLDivElement | null>) => {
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
  };

  // ==========================================
  // 2. USERS STATE & COMPONENT
  // ==========================================
  const [users, setUsers] = useState<AdminUser[]>([
    { id: "u-101", email: "hassan.bcs@gmail.com", full_name: "হসান মাহমুদ", phone_number: "01711223344", student_id: "JM-884201", role: "Student", status: "Active" },
    { id: "u-102", email: "tasnim_sheikh@yahoo.com", full_name: "তাসনিম শেখ", phone_number: "01822334455", student_id: "JM-884202", role: "Student", status: "Active" },
    { id: "u-103", email: "kamrul.dev@outlook.com", full_name: "কামরুল ইসলাম", phone_number: "01933445566", student_id: "JM-884203", role: "Moderator", status: "Active" },
    { id: "u-104", email: "spambot99@gmail.com", full_name: "স্প্যাম ব্যবহারকারী", phone_number: "01544556677", student_id: "JM-884204", role: "Student", status: "Banned" },
    { id: "u-105", email: "rahima_begum@gmail.com", full_name: "রাহিমা বেগম", phone_number: "01655667788", student_id: "JM-884205", role: "Student", status: "Active" },
  ]);

  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userVisibleLimit, setUserVisibleLimit] = useState<number>(10);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [isCleaningScores, setIsCleaningScores] = useState(false);

  // Offers state
  const [offers, setOffers] = useState<AdminOffer[]>([
    { 
      id: "o-1", 
      title: "\uD83D\uDD25 বিসিএস স্পেশাল মাস্টারক্লাস - ৫০% ছাড়!", 
      description: "কুপন কোড BCS50 ব্যবহার করে আজই এনরোল করুন অর্ধেকেরও কম মূল্যে। অফারটি সীমিত সময়ের জন্য প্রযোজ্য।", 
      active: true 
    },
    { 
      id: "o-2", 
      title: "\uD83D\uDE80 ফ্রি মেগা মক টেস্ট সপ্তাহ", 
      description: "সকল শিক্ষার্থীদের জন্য এই সপ্তাহের সবকয়টি স্পেশাল মডেল টেস্ট সম্পূর্ণ ফ্রি! এখনই প্র্যাকটিস শুরু করুন।", 
      active: true 
    },
    { 
      id: "o-3", 
      title: "\uD83D\uDCDA রেলওয়ে স্পেশাল স্পিড প্যাক বোনাস", 
      description: "রেলওয়ে রিক্রুটমেন্ট ইউনিভার্সাল প্যাকে অতিরিক্ত ২০টি স্পিড টেস্ট সেট একদম ফ্রিতে যোগ করা হয়েছে।", 
      active: false 
    }
  ]);

  // Throttle refs to prevent redundant Supabase egress on tab switches & focus events
  const lastSessionCheckRef = useRef<number>(0);
  const lastPaymentsFetchRef = useRef<number>(0);
  const hasLoadedAdminDataRef = useRef<boolean>(false);
  const packagesFetchedRef = useRef<boolean>(false);
  const coursesFetchedRef = useRef<boolean>(false);
  const prepSubjectsFetchedRef = useRef<boolean>(false);
  const offersLoadedRef = useRef<boolean>(false);
  const circularsFetchedRef = useRef<boolean>(false);

  // Remember last known counts in localStorage so dashboard & tab badges show instantly with zero egress
  const ADMIN_LAST_COUNTS_KEY = "job_master_admin_last_counts_v1";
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
  const [usersLoaded, setUsersLoaded] = useState<boolean>(false);
  const [paymentsLoaded, setPaymentsLoaded] = useState<boolean>(false);
  const [leaderboardLoaded, setLeaderboardLoaded] = useState<boolean>(false);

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


  // Questions Bank & Subject Counts
  const questionsHook = useAdminQuestions({
    isAuthenticated,
    ALL_ADMIN_MCQ_SUBJECTS,
    SUBJECTS,
    SUBJECT_BN_MAP,
    questionsCacheRef,
    triggerNotification,
    requestDeleteConfirmation,
  });
  const {
    questions,
    totalQuestionsCount,
    loadQuestionsFromDb,
    fetchSubjectWiseCounts,
    setLoadingSubjectCounts,
  } = questionsHook;

  // Question Bank & Prep Hub Papers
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

  // Exam Papers Builder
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

  // Payments & Pro Membership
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
    fetchAdminPaymentsData,
    pendingApprovalTransactions,
    activeProUsers,
  } = paymentsHook;

  // Check authentication session on mount (no heavy DB queries for unauthenticated visitors)
  useEffect(() => {
    const session = getCurrentAdminSession();
    if (session && session.status === "active") {
      setCurrentStaffSession(session);
      setIsAuthenticated(true);
      if (session.role === "editor") {
        setActiveTab("questions");
      } else {
        const persistedTab = readPersistedAdminTab();
        if (persistedTab) {
          setActiveTab(persistedTab);
        }
      }
      hasRestoredAdminTabRef.current = true;
      lastSessionCheckRef.current = Date.now();
      validateAdminSessionAgainstDb(session).then((validated) => {
        if (!validated) {
          setIsAuthenticated(false);
          setCurrentStaffSession(null);
          triggerNotification("error", "আপনার অ্যাডমিন অ্যাক্সেস বাতিল বা স্থগিত করা হয়েছে।");
        } else {
          setCurrentStaffSession(validated);
        }
      });
    } else {
      hasRestoredAdminTabRef.current = true;
      setIsAuthenticated(false);
      setCurrentStaffSession(null);
    }
  }, []);

  // Throttled session validator (every 5 minutes when tab is visible; focus throttled to 2 min)
  useEffect(() => {
    if (!isAuthenticated) return;

    const checkLiveSession = async (force = false) => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      const now = Date.now();
      if (!force && now - lastSessionCheckRef.current < 2 * 60 * 1000) return;
      lastSessionCheckRef.current = now;

      const activeSession = getCurrentAdminSession();
      if (activeSession) {
        const validated = await validateAdminSessionAgainstDb(activeSession);
        if (!validated) {
          setIsAuthenticated(false);
          setCurrentStaffSession(null);
          triggerNotification("error", "আপনার অ্যাডমিন অ্যাকাউন্টটি বাতিল অথবা স্থগিত করা হয়েছে!");
        } else {
          setCurrentStaffSession(validated);
        }
      }
    };

    const sessionInterval = setInterval(() => checkLiveSession(true), 5 * 60 * 1000);
    const handleWindowFocus = () => { checkLiveSession(false); };
    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleWindowFocus);

    return () => {
      clearInterval(sessionInterval);
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleWindowFocus);
    };
  }, [isAuthenticated]);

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

    // Load admin staff list from cache/DB
    fetchAdminStaffFromDb(false).then((staff) => {
      if (staff && staff.length > 0) {
        setAdminStaffList(staff);
      }
    });

    // Load users from Supabase DB or cache
    fetchAllProfilesFromDb().then((dbProfiles) => {
      if (dbProfiles && dbProfiles.length > 0) {
        setUsers(dbProfiles);
        setUsersLoaded(true);
      } else {
        const cachedUsers = localStorage.getItem("job_master_registered_users") || localStorage.getItem("job_master_admin_users");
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

    // Fetch exam papers & cached subject counts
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

    // Fetch app settings, courses, prep subjects, QB subjects & circulars respecting cache
    fetchAppSettingsFromDb(false).then((s) => {
      if (s) {
        setAppSettings(s);
        setAssetLinksPkgInput(
          s.pwaAssetLinks?.packageName ||
            DEFAULT_APP_SETTINGS.pwaAssetLinks?.packageName ||
            "com.bd.jobmaster.app"
        );
        const fps = s.pwaAssetLinks?.sha256Fingerprints?.length
          ? s.pwaAssetLinks.sha256Fingerprints
          : DEFAULT_APP_SETTINGS.pwaAssetLinks?.sha256Fingerprints || [];
        setAssetLinksShaInput(fps.join("\n"));
      }
    });
    const unsubAppSettings = subscribeToAppSettings((s) => {
      if (s) {
        setAppSettings(s);
        setAssetLinksPkgInput(
          s.pwaAssetLinks?.packageName ||
            DEFAULT_APP_SETTINGS.pwaAssetLinks?.packageName ||
            "com.bd.jobmaster.app"
        );
        const fps = s.pwaAssetLinks?.sha256Fingerprints?.length
          ? s.pwaAssetLinks.sha256Fingerprints
          : DEFAULT_APP_SETTINGS.pwaAssetLinks?.sha256Fingerprints || [];
        setAssetLinksShaInput(fps.join("\n"));
      }
    });
    fetchQbSubjectsFromDb(false).then((qbSubs) => {
      if (qbSubs) setQbSubjectsList(qbSubs);
    });
    // Fetch only lightweight circular categories on mount (posts lazy-load max 10 when tab opens)
    fetchJobCircularCategoriesOnlyFromDb().then((categories) => {
      if (categories && categories.length > 0) {
        setCircularCategories(categories);
        if (!editingCircularCatId) setCircularCatSerial(categories.length + 1);
      }
    });
    const unsubCoursesPrep = subscribeToCoursesAndPrep(setCoursesList, setPrepSubjectsList);
    const unsubQbSubjects = subscribeToQbSubjects(setQbSubjectsList);
    const unsubCirculars = subscribeToJobCirculars(setCircularCategories, (incomingPosts) => {
      // Only sync updates (e.g., live views) for already-loaded rows so pagination & egress stay intact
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

    if ((activeTab === "prep_hub" || activeTab === "exam_papers") && !prepSubjectsFetchedRef.current) {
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
  }, [isAuthenticated, activeTab]);

  // Auto-set default serial for new course or new prep subject (Issue 2)
  useEffect(() => {
    if (!editingCourseId) {
      setCourseFormSerial(coursesList.length + 1);
    }
  }, [coursesList, editingCourseId]);

  useEffect(() => {
    if (!editingPrepId) {
      setPrepFormSerial(prepSubjectsList.length + 1);
    }
  }, [prepSubjectsList, editingPrepId]);

  const loadExamPapersFromDb = async () => {
    const papers = await fetchExamPapersFromDb();
    setExamPapers(papers);
    if (Array.isArray(papers) && papers.length > 0) {
      setExamPapersLoaded(true);
    }
  };

  // Refresh Leaderboard from server (respects cache when force=false)
  const refreshAdminLeaderboard = async (silent = false, force = true) => {
    setIsAdminLeaderboardLoading(true);
    try {
      const users = await fetchLeaderboard(force);
      if (users) {
        setAdminLeaderboardUsers(users);
        setLeaderboardLoaded(true);
        const nowBd = new Date().toLocaleTimeString("en-US", {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        });
        setAdminLeaderboardLastSync(nowBd);
        if (!silent) {
          triggerNotification("success", "লাইভ সার্ভার থেকে কুইজ লিডারবোর্ড তথ্য সফলভাবে আপডেট করা হয়েছে।");
        }
      }
    } catch (err: any) {
      console.error("Leaderboard refresh error:", err);
      if (!silent) triggerNotification("error", "লিডারবোর্ড তথ্য লোড করতে ব্যর্থ হয়েছে।");
    } finally {
      setIsAdminLeaderboardLoading(false);
    }
  };

  // Lazy-fetch leaderboard only when opening the leaderboard tab (respecting 30s/45s cache)
  useEffect(() => {
    if (isAuthenticated && activeTab === "leaderboard") {
      refreshAdminLeaderboard(true, false);
    }
  }, [activeTab, isAuthenticated]);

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
      if (usersLoaded) {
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
    usersLoaded,
    users.length,
    paymentsLoaded,
    pendingApprovalTransactions.length,
    activeProUsers.length,
    leaderboardLoaded,
    adminLeaderboardUsers.length,
  ]);

  const displayTotalQuestionsCount =
    totalQuestionsCount || questions.length || lastAdminCounts.totalQuestions || 0;
  const displayRegularExamCount = examPapersLoaded
    ? regularExamPapers.length
    : (lastAdminCounts.regularExamPapers ?? regularExamPapers.length);
  const displayQuestionBankCount = examPapersLoaded
    ? questionBankPapers.length
    : (lastAdminCounts.questionBankPapers ?? questionBankPapers.length);
  const displayUsersCount = usersLoaded
    ? users.length
    : (lastAdminCounts.users ?? 0);
  const displayPendingApprovalsCount = paymentsLoaded
    ? pendingApprovalTransactions.length
    : (lastAdminCounts.pendingApprovals ?? pendingApprovalTransactions.length);
  const displayProUsersCount = paymentsLoaded
    ? activeProUsers.length
    : (lastAdminCounts.proUsers ?? activeProUsers.length);
  const displayLeaderboardCount = leaderboardLoaded
    ? adminLeaderboardUsers.length
    : (lastAdminCounts.leaderboard ?? adminLeaderboardUsers.length);


  // Sync users and offers updates
  const saveUsers = (updatedUsers: AdminUser[]) => {
    setUsers(updatedUsers);
    localStorage.setItem("job_master_admin_users", JSON.stringify(updatedUsers));
  };

  const saveOffers = (updatedOffers: AdminOffer[]) => {
    setOffers(updatedOffers);
    localStorage.setItem("job_master_admin_offers", JSON.stringify(updatedOffers));
  };


  // Handle Login authentication
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setAuthLoading(true);

    const identifier = loginIdentifier.trim();
    const pass = loginPassword.trim();

    const result = await loginAdminWithCredentials(identifier, pass);
    setAuthLoading(false);

    if (result.success && result.user) {
      setCurrentStaffSession(result.user);
      setIsAuthenticated(true);
      // Mint server-signed Bearer token in memory for protected API mutations
      fetch("/api/admin/auth-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password: pass }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (d?.token) setAdminBearerToken(d.token);
        })
        .catch(() => {});
      if (result.user.role === "editor") {
        setActiveTab("questions");
      } else {
        const persistedTab = readPersistedAdminTab();
        if (persistedTab) {
          setActiveTab(persistedTab);
        }
      }
      hasRestoredAdminTabRef.current = true;
      setLoginIdentifier("");
      setLoginPassword("");
      // Refresh staff list
      const staff = await fetchAdminStaffFromDb(true);
      setAdminStaffList(staff);
      triggerNotification("success", `স্বাগতম ${result.user.name}! (${getRoleLabelBangla(result.user.role)})`);
    } else {
      setLoginError(result.error || "লগইন ব্যর্থ হয়েছে! ইমেইল/ফোন ও পাসওয়ার্ড চেক করুন।");
      triggerNotification("error", result.error || "লগইন ব্যর্থ হয়েছে!");
    }
  };

  // Handle Staff Access Request / Registration
  const handleRegisterStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setAuthLoading(true);

    const res = await registerAdminStaffRequest(regName, regEmail, regPhone, regPassword, regRequestedRole);
    setAuthLoading(false);

    if (res.success) {
      setRegName("");
      setRegEmail("");
      setRegPhone("");
      setRegPassword("");
      setAdminAuthMode("login");
      const staff = await fetchAdminStaffFromDb();
      setAdminStaffList(staff);
      triggerNotification("success", res.message || "আবেদন সফলভাবে গৃহীত হয়েছে! অ্যাডমিন অনুমোদনের পর লগইন করতে পারবেন।");
    } else {
      setLoginError(res.error || "আবেদন জমা দিতে সমস্যা হয়েছে।");
      triggerNotification("error", res.error || "আবেদন জমা দিতে সমস্যা হয়েছে।");
    }
  };

  // Handle Staff Direct Create (Admin modal)
  const handleAddNewStaffDirect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffEmail.trim() || !newStaffPassword.trim()) {
      triggerNotification("error", "দয়া করে নাম, ইমেইল ও পাসওয়ার্ড প্রদান করুন।");
      return;
    }

    const newStaff: AdminStaffUser = {
      id: `staff_${Date.now()}`,
      name: newStaffName.trim(),
      email: newStaffEmail.trim().toLowerCase(),
      phone: newStaffPhone.trim() || undefined,
      passwordHash: newStaffPassword.trim(),
      password: newStaffPassword.trim(),
      role: newStaffRole,
      status: "active",
      createdAt: new Date().toISOString(),
      approvedAt: new Date().toISOString(),
      approvedBy: currentStaffSession?.email || "admin"
    };

    const updated = await saveAdminStaffToDb([...adminStaffList.filter(s => s.email !== newStaff.email), newStaff]);
    setAdminStaffList(updated);
    setNewStaffModalOpen(false);
    setNewStaffName("");
    setNewStaffEmail("");
    setNewStaffPhone("");
    setNewStaffPassword("");
    setNewStaffRole("editor");
    triggerNotification("success", `নতুন ${getRoleLabelBangla(newStaff.role)} (${newStaff.name}) সফলভাবে যুক্ত করা হয়েছে!`);
  };

  // Handle Approve Staff Request
  const handleApproveStaff = async (staffId: string, role?: AdminRole) => {
    const target = adminStaffList.find(s => s.id === staffId);
    if (!target) return;
    const targetRole = role || target.role || "editor";
    const updated = await approveStaffRequest(staffId, targetRole, currentStaffSession?.email || "admin");
    setAdminStaffList(updated);
    triggerNotification("success", `${target.name}-এর আবেদন (${getRoleLabelBangla(targetRole)}) সফলভাবে অনুমোদিত হয়েছে!`);
  };

  // Handle Update Staff Role
  const handleUpdateStaffRole = async (staffId: string, newRole: AdminRole) => {
    const target = adminStaffList.find(s => s.id === staffId);
    if (!target) return;
    if (target.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
      triggerNotification("error", "মূল মাস্টার অ্যাডমিনের রোল পরিবর্তনযোগ্য নয়!");
      return;
    }
    const updated = await updateStaffRole(staffId, newRole);
    setAdminStaffList(updated);
    triggerNotification("success", `${target.name}-এর রোল সফলভাবে "${getRoleLabelBangla(newRole)}" হিসেবে আপডেট করা হয়েছে!`);
  };

  // Handle Toggle Staff Active/Suspended
  const handleToggleStaffStatus = async (staffId: string) => {
    const target = adminStaffList.find(s => s.id === staffId);
    if (!target) return;
    if (target.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
      triggerNotification("error", "মূল মাস্টার অ্যাডমিনকে সাসপেন্ড করা যাবে না!");
      return;
    }
    const updated = await toggleStaffStatus(staffId);
    setAdminStaffList(updated);
    const updatedTarget = updated.find(s => s.id === staffId);
    const newStatus = updatedTarget?.status;

    // If active session was suspended, kick out
    if (currentStaffSession && currentStaffSession.id === staffId && newStatus !== "active") {
      handleLogout();
      triggerNotification("error", "আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে!");
      return;
    }

    triggerNotification("success", `${target.name}-এর একাউন্ট স্ট্যাটাস: ${newStatus === "active" ? "সক্রিয়" : "স্থগিত"} করা হয়েছে।`);
  };

  // Handle Delete Staff
  const handleDeleteStaff = (staffId: string) => {
    const target = adminStaffList.find(s => s.id === staffId);
    if (!target) return;
    if (target.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
      triggerNotification("error", "মূল মাস্টার অ্যাডমিন একাউন্ট মুছে ফেলা যাবে না!");
      return;
    }
    requestDeleteConfirmation({
      title: "স্টাফ অ্যাকাউন্ট ডিলেট সতর্কবার্তা",
      itemName: `${target.name} (${target.email})`,
      message: `আপনি কি নিশ্চিত যে "${target.name}" (${target.email}) এর অ্যাডমিন একাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান?`,
      onConfirm: async () => {
        const updated = await deleteStaffAccount(staffId);
        setAdminStaffList(updated);

        // If active session was deleted, kick out
        if (currentStaffSession && currentStaffSession.id === staffId) {
          handleLogout();
          triggerNotification("error", "আপনার অ্যাডমিন অ্যাকাউন্টটি মুছে ফেলা হয়েছে!");
          return;
        }

        triggerNotification("success", `${target.name}-এর একাউন্ট সফলভাবে মুছে ফেলা হয়েছে।`);
      },
    });
  };

  // Handle Logout
  const handleLogout = () => {
    clearAdminSession();
    setAdminBearerToken(null);
    setIsAuthenticated(false);
    setCurrentStaffSession(null);
    setLoginIdentifier("");
    setLoginPassword("");
    triggerNotification("success", "সফলভাবে লগআউট করা হয়েছে।");
  };

  // Handle Clean & Optimize Quiz Scores in Database (Strategies 1-4)
  const handleCleanQuizScores = () => {
    requestDeleteConfirmation({
      title: "কুইজ স্কোর ডুপ্লিকেট ক্লিনআপ সতর্কবার্তা",
      itemName: "ডুপ্লিকেট কুইজ স্কোর রেকর্ডসমূহ",
      message: "আপনি কি Supabase এর কুইজ স্কোর টেবিল অপ্টিমাইজ ও অপ্রয়োজনীয় ডুপ্লিকেট রেকর্ড ক্লিন করতে চান? এতে ১ ইউজার = ১ রেকর্ড বজায় থাকবে এবং ডাটাবেজ হালকা ও দ্রুত থাকবে।",
      confirmLabel: "হ্যাঁ, ক্লিন করুন",
      onConfirm: async () => {
        setIsCleaningScores(true);
        try {
          const res = await fetch("/api/leaderboard", { method: "DELETE" });
          const data = await res.json();
          if (res.ok && data.success) {
            triggerNotification("success", data.message || "কুইজ স্কোর ডাটাবেজ সফলভাবে ক্লিন ও অপ্টিমাইজ করা হয়েছে!");
            const freshUsers = await fetchLeaderboard(true);
            setAdminLeaderboardUsers(freshUsers);
          } else {
            triggerNotification("error", data.error || "ক্লিনআপ সম্পন্ন হয়নি");
          }
        } catch (err: any) {
          triggerNotification("error", "ক্লিনআপ রিকোয়েস্ট ব্যর্থ হয়েছে: " + err.message);
        } finally {
          setIsCleaningScores(false);
        }
      },
    });
  };

  // Handle User Status Change (Ban/Unban toggle) with Supabase DB sync
  const toggleUserStatus = async (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;
    const nextStatus = target.status === "Active" ? "Banned" : "Active";

    const updated = users.map(user => {
      if (user.id === userId) {
        return { ...user, status: nextStatus as "Active" | "Banned" };
      }
      return user;
    });

    setUsers(updated);
    saveUsers(updated);

    // Sync to Supabase DB
    await updateUserStatusInDb(userId, nextStatus);

    triggerNotification(
      "success", 
      `ইউজার ${target.email} কে ${nextStatus === "Active" ? "সক্রিয়" : "নিষিদ্ধ"} করা হয়েছে।`
    );
  };

  // Handle Delete User Account
  const handleDeleteUser = (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;

    requestDeleteConfirmation({
      title: "ইউজার অ্যাকাউন্ট ডিলেট সতর্কবার্তা",
      itemName: `${target.full_name || "ইউজার"} (${target.email})`,
      message: `আপনি কি নিশ্চিত যে ইউজার (${target.email}) কে স্থায়ীভাবে মুছে ফেলতে চান?`,
      onConfirm: async () => {
        const updated = users.filter(u => u.id !== userId);
        setUsers(updated);
        saveUsers(updated);

        // Sync to Supabase DB
        await deleteUserProfileFromDb(userId);

        triggerNotification("success", `ইউজার ${target.email} সফলভাবে মুছে ফেলা হয়েছে।`);
      },
    });
  };


  return {
    ...catalog,
    ...questionsHook,
    ...qbAndPrepHook,
    ...examPapersHook,
    ...paymentsHook,
    isAuthenticated,
    setIsAuthenticated,
    currentStaffSession,
    setCurrentStaffSession,
    adminBearerToken,
    setAdminBearerToken,
    adminStaffList,
    setAdminStaffList,
    adminAuthMode,
    setAdminAuthMode,
    loginIdentifier,
    setLoginIdentifier,
    loginPassword,
    setLoginPassword,
    showLoginPassword,
    setShowLoginPassword,
    regName,
    setRegName,
    regEmail,
    setRegEmail,
    regPhone,
    setRegPhone,
    regPassword,
    setRegPassword,
    showRegPassword,
    setShowRegPassword,
    regRequestedRole,
    setRegRequestedRole,
    authLoading,
    setAuthLoading,
    loginError,
    setLoginError,
    newStaffModalOpen,
    setNewStaffModalOpen,
    newStaffName,
    setNewStaffName,
    newStaffEmail,
    setNewStaffEmail,
    newStaffPhone,
    setNewStaffPhone,
    newStaffPassword,
    setNewStaffPassword,
    showNewStaffPassword,
    setShowNewStaffPassword,
    newStaffRole,
    setNewStaffRole,
    activeTab,
    setActiveTab,
    hasRestoredAdminTabRef,
    adminLeaderboardUsers,
    setAdminLeaderboardUsers,
    isAdminLeaderboardLoading,
    setIsAdminLeaderboardLoading,
    adminLeaderboardLastSync,
    setAdminLeaderboardLastSync,
    editingLeaderboardUser,
    setEditingLeaderboardUser,
    editTodayScore,
    setEditTodayScore,
    editWeekScore,
    setEditWeekScore,
    editMonthScore,
    setEditMonthScore,
    editAllTimeScore,
    setEditAllTimeScore,
    editUserName,
    setEditUserName,
    viewingExamPaper,
    setViewingExamPaper,
    examParticipantCounts,
    setExamParticipantCounts,
    appSettings,
    setAppSettings,
    assetLinksPkgInput,
    setAssetLinksPkgInput,
    assetLinksShaInput,
    setAssetLinksShaInput,
    savingAssetLinks,
    setSavingAssetLinks,
    assetLinksSaveMsg,
    setAssetLinksSaveMsg,
    notification,
    setNotification,
    deleteConfirmModal,
    setDeleteConfirmModal,
    isExecutingDeleteConfirm,
    setIsExecutingDeleteConfirm,
    requestDeleteConfirmation,
    handleExecuteDeleteConfirm,
    SUBJECTS,
    ALL_ADMIN_MCQ_SUBJECTS,
    SUBJECT_BN_MAP,
    COURSES,
    SUB_SUBJECTS_MAP,
    resolveAdminCourseId,
    findAdminParentObject,
    getAdminSubOptions,
    resolveAdminSubOptionId,
    EXAM_TYPES,
    examPapers,
    setExamPapers,
    resolveFilterSubjectsForEdit,
    questionsCacheRef,
    adminMainRef,
    scrollToAdminSection,
    users,
    setUsers,
    userSearchQuery,
    setUserSearchQuery,
    userVisibleLimit,
    setUserVisibleLimit,
    showSearchSuggestions,
    setShowSearchSuggestions,
    showSqlModal,
    setShowSqlModal,
    isCleaningScores,
    setIsCleaningScores,
    offers,
    setOffers,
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
    usersLoaded,
    setUsersLoaded,
    paymentsLoaded,
    setPaymentsLoaded,
    leaderboardLoaded,
    setLeaderboardLoaded,
    loadExamPapersFromDb,
    refreshAdminLeaderboard,
    regularExamPapers,
    prepHubPapers,
    questionBankPapers,
    displayTotalQuestionsCount,
    displayRegularExamCount,
    displayQuestionBankCount,
    displayUsersCount,
    displayPendingApprovalsCount,
    displayProUsersCount,
    displayLeaderboardCount,
    saveUsers,
    saveOffers,
    handleLogin,
    handleRegisterStaff,
    handleAddNewStaffDirect,
    handleApproveStaff,
    handleUpdateStaffRole,
    handleToggleStaffStatus,
    handleDeleteStaff,
    handleLogout,
    handleCleanQuizScores,
    toggleUserStatus,
    handleDeleteUser,
    triggerNotification,
  };
}
