"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import MathRenderer from "@/src/components/MathRenderer";
import { LeaderboardUser, fetchLeaderboard, adminUpdateLeaderboardUser } from "@/src/lib/leaderboard";
import { 
  Users, 
  Search,
  BookOpen, 
  Plus, 
  Trash2, 
  ArrowLeft, 
  ArrowRight,
  LogOut, 
  LogIn, 
  Award, 
  Trophy,
  Crown,
  Check, 
  CheckSquare,
  X, 
  HelpCircle, 
  Megaphone,
  Bell,
  ShieldCheck,
  AlertOctagon,
  Eye,
  Settings,
  Database,
  Lock,
  Compass,
  FileText,
  Pencil,
  Filter,
  ListFilter,
  Sparkles,
  RefreshCw,
  Loader2,
  Archive,
  Package,
  Tag,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Layers,
  Grid,
  ChevronRight,
  ChevronDown,
  Briefcase,
  Zap,
  Globe,
  Calculator,
  GraduationCap,
  Calendar,
  Sliders,
  Flame,
  Newspaper,
  TrendingUp,
  Laptop,
  Monitor,
  Clock,
  FlaskConical,
  Atom,
  Book,
  Video,
  Database as DbIcon,
  PlayCircle,
  Tv,
  Film,
  User,
  Mail,
  UserCheck,
  UserX,
  UserPlus,
  UserCog,
  ShieldAlert,
  KeyRound,
  EyeOff,
  RotateCw,
  RotateCcw,
  Smartphone,
  Upload,
  Image as ImageIcon,
  ExternalLink,
  Copy,
  CreditCard,
  CheckCircle2
} from "lucide-react";
import Link from "next/link";
import { QUIZ_QUESTIONS, Question } from "../../data";
import { getSupabase } from "../../lib/supabase";
import { 
  fetchAllProfilesFromDb, 
  updateUserStatusInDb, 
  deleteUserProfileFromDb, 
  UserProfile 
} from "../../lib/user_profiles";
import { ExamPaper, fetchExamPapersFromDb, fetchExamPaperById, saveExamPaperToDb, syncRenamedSubSubjectInExamPapers, deleteExamPaperFromDb, getExamStatus, sortExamPapersForDisplay, subscribeToExamPapers, isQuestionBankPaper, isPrepHubPaper, isQuestionBankSubject, QUESTION_BANK_SUBJECT, QUESTION_BANK_SUBJECT_VARIANTS, QB_MONTH_NAMES, QB_MONTH_NAMES_BN, formatQuestionBankDisplayDate, parseQuestionBankDateInfo, sortQuestionBankPapers, toBanglaDigits, getCachedExamParticipantCounts, fetchExamParticipantCountsFromDb, subscribeToExamParticipantCounts } from "../../lib/exams";
import { PackageItem, fetchPackagesFromDb, savePackageToDb, deletePackageFromDb, subscribeToPackages, syncAllPackagesToSupabase } from "../../lib/packages";
import { PaymentTransaction, UserSubscription, SUBSCRIPTIONS_SUPABASE_SQL, formatSubscriptionDateBn, getManualPaymentMethodInfo, isSubscriptionActive, getPackageDurationDays } from "../../lib/subscriptions";
import ProVerifiedBadge from "../../components/ProVerifiedBadge";
import { AppSettings, DEFAULT_APP_SETTINGS, DEFAULT_POPUP_CONFIG, getCachedAppSettings, fetchAppSettingsFromDb, saveAppSettingsToDb, subscribeToAppSettings } from "../../lib/app_settings";
import { 
  CourseItem, 
  PrepSubjectItem, 
  SubCategoryItem, 
  SubCategory2Item,
  getCachedCourses, 
  getCachedPrepSubjects, 
  getCachedQbSubjects,
  fetchCoursesFromDb, 
  fetchPrepSubjectsFromDb, 
  fetchQbSubjectsFromDb,
  saveCoursesToDb, 
  savePrepSubjectsToDb, 
  saveQbSubjectsToDb,
  subscribeToCoursesAndPrep,
  subscribeToQbSubjects,
  sanitizeSubSubjects,
  mergeSubSubjectAliases,
  SUB_SUBJECT_BG_PRESETS,
  SUB_SUBJECT_BADGE_PRESETS,
  SUB_SUBJECT_BADGE_QUICK_TEXTS,
  SUB_SUBJECT_ICON_OPTIONS,
  resolveSubSubjectBgPreset,
  resolveSubSubjectBadgePreset
} from "../../lib/courses_and_subjects";
import CourseSubSubjectCard, { renderCourseSubIcon } from "@/src/components/CourseSubSubjectCard";
import {
  JobCircularCategory,
  JobCircularPost,
  CircularFileType,
  CIRCULAR_ARTWORK_PRESETS,
  JOB_CIRCULARS_SUPABASE_SQL,
  extractGoogleDriveFileId,
  detectCircularFileType,
  getCircularPostCategoryIds,
  postMatchesCircularCategory,
  formatBanglaDateFromISO,
  formatCircularDeadlineDisplay,
  getCircularDeadlineStatus,
  parseBanglaDateToISO,
  getCachedJobCircularCategories,
  getCachedJobCircularPosts,
  fetchJobCircularCategoriesOnlyFromDb,
  fetchJobCircularsPageFromDb,
  saveJobCircularCategoriesToDb,
  upsertJobCircularPostInDb,
  toggleJobCircularPostInDb,
  deleteJobCircularPostInDb,
  subscribeToJobCirculars
} from "../../lib/job_circulars";
import {
  AdminRole,
  AdminAccountStatus,
  AdminStaffUser,
  MASTER_ADMIN_EMAIL,
  canManageStaff,
  canManageSettings,
  canManageUsers,
  canManageExams,
  canManagePackages,
  canManageCourses,
  canManageOffers,
  canManageLeaderboard,
  canManageNotifications,
  canManageQuestions,
  getRoleLabelBangla,
  getStatusLabelBangla,
  getCachedAdminStaff,
  fetchAdminStaffFromDb,
  saveAdminStaffToDb,
  getCurrentAdminSession,
  loginAdminWithCredentials,
  registerAdminStaffRequest,
  approveStaffRequest,
  updateStaffRole,
  toggleStaffStatus,
  deleteStaffAccount,
  clearAdminSession,
  validateAdminSessionAgainstDb
} from "../../lib/admin_auth";
import {
  normalizeSearchText,
  matchesMathOrTextQuery,
  questionMatchesSearch,
  getQuestionSearchScore,
  filterAndRankQuestions
} from "../../lib/search_normalizer";
import dynamic from "next/dynamic";
import { AdminProvider } from "@/src/components/admin/AdminContext";

const AdminTabLoader = () => (
  <div className="bg-white border border-slate-100 rounded-[2rem] p-10 flex items-center justify-center gap-2.5 text-xs font-extrabold text-slate-500 shadow-sm">
    <Loader2 className="w-5 h-5 animate-spin text-[#129AE8]" />
    <span>অ্যাডমিন সেকশন লোড হচ্ছে...</span>
  </div>
);

const AdminPushNotificationTab = dynamic(() => import("@/src/components/AdminPushNotificationTab"), { ssr: false, loading: AdminTabLoader });
const AdminPdfSectionTab = dynamic(() => import("@/src/components/admin/AdminPdfSectionTab"), { ssr: false, loading: AdminTabLoader });
const AdminPrivacyPoliciesTab = dynamic(() => import("@/src/components/admin/AdminPrivacyPoliciesTab"), { ssr: false, loading: AdminTabLoader });
const AdminLeaderboardTab = dynamic(() => import("@/src/components/admin/AdminLeaderboardTab"), { ssr: false, loading: AdminTabLoader });
const AdminPaymentApprovalsTab = dynamic(() => import("@/src/components/admin/AdminPaymentApprovalsTab"), { ssr: false, loading: AdminTabLoader });
const AdminStaffTab = dynamic(() => import("@/src/components/admin/AdminStaffTab"), { ssr: false, loading: AdminTabLoader });
const AdminPackagesTab = dynamic(() => import("@/src/components/admin/AdminPackagesTab"), { ssr: false, loading: AdminTabLoader });
const AdminProUsersTab = dynamic(() => import("@/src/components/admin/AdminProUsersTab"), { ssr: false, loading: AdminTabLoader });
const AdminOffersTab = dynamic(() => import("@/src/components/admin/AdminOffersTab"), { ssr: false, loading: AdminTabLoader });
const AdminSwitchesTab = dynamic(() => import("@/src/components/admin/AdminSwitchesTab"), { ssr: false, loading: AdminTabLoader });
const AdminQuestionsTab = dynamic(() => import("@/src/components/admin/AdminQuestionsTab"), { ssr: false, loading: AdminTabLoader });
const AdminExamPapersTab = dynamic(() => import("@/src/components/admin/AdminExamPapersTab"), { ssr: false, loading: AdminTabLoader });
const AdminQuestionBankTab = dynamic(() => import("@/src/components/admin/AdminQuestionBankTab"), { ssr: false, loading: AdminTabLoader });
const AdminUsersTab = dynamic(() => import("@/src/components/admin/AdminUsersTab"), { ssr: false, loading: AdminTabLoader });
const AdminCoursesTab = dynamic(() => import("@/src/components/admin/AdminCoursesTab"), { ssr: false, loading: AdminTabLoader });
const AdminPrepHubTab = dynamic(() => import("@/src/components/admin/AdminPrepHubTab"), { ssr: false, loading: AdminTabLoader });
const AdminJobCircularsTab = dynamic(() => import("@/src/components/admin/AdminJobCircularsTab"), { ssr: false, loading: AdminTabLoader });
const AdminModals = dynamic(() => import("@/src/components/admin/AdminModals"), { ssr: false });
import QuestionMedia from "@/src/components/QuestionMedia";
import QuestionMediaInput from "@/src/components/QuestionMediaInput";
import {
  QUESTIONS_SELECT_FULL,
  QUESTIONS_SELECT_BASE,
  isMissingMediaColumnError,
  extractQuestionMediaFields,
  normalizeMediaValue,
  normalizeOptionImages,
  hasAnyOptionImages,
} from "@/src/lib/question_media";

// Interfaces for local state types
import {
  renderPrepIcon,
  ADMIN_ACTIVE_TAB_KEY,
  VALID_ADMIN_TABS,
  type AdminDashboardTab,
  isValidAdminTab,
  readPersistedAdminTab,
  formatDisplayDate,
  formatAdminExamDateTime,
  getNowLocalDateTimeStr,
  getTodayEndDateTimeStr,
  BN_MONTH_OPTIONS,
  getBanglaDayPeriodLabel,
  parseSplitDateTime,
  formatBanglaDateTimePreview,
  AdminSplitDateTimePicker,
  toDateTimeLocalInput,
  formatQuestionShortDateDdMmYy,
  normalizeQuestion,
  matchesSubject,
  getSubjectVariants,
  type AdminUser,
  type AdminOffer,
} from "@/src/components/admin/admin_helpers";

export default function AdminPage() {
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

  // Packages Management State
  const [packagesList, setPackagesList] = useState<PackageItem[]>([]);
  const [adminTransactions, setAdminTransactions] = useState<PaymentTransaction[]>([]);
  const [adminSubscriptions, setAdminSubscriptions] = useState<UserSubscription[]>([]);
  const [loadingPayments, setLoadingPayments] = useState<boolean>(false);
  const [approvalActionLoadingId, setApprovalActionLoadingId] = useState<string | null>(null);

  // Pro Users Management State
  const [proListSearchQuery, setProListSearchQuery] = useState<string>("");
  const [selectedUserForPro, setSelectedUserForPro] = useState<AdminUser | null>(null);
  const [grantProPkgId, setGrantProPkgId] = useState<string>("pkg-1m");
  const [grantProExpiryDate, setGrantProExpiryDate] = useState<string>("");
  const [proActionLoadingKey, setProActionLoadingKey] = useState<string | null>(null);

  // Our Courses Management State
  const [coursesList, setCoursesList] = useState<CourseItem[]>(getCachedCourses());
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseFormSerial, setCourseFormSerial] = useState<number>(1);
  const [courseFormId, setCourseFormId] = useState<string>("");
  const [courseFormName, setCourseFormName] = useState<string>("");
  const [courseFormTitle, setCourseFormTitle] = useState<string>("");
  const [courseFormDesc, setCourseFormDesc] = useState<string>("");
  const [courseFormCategory, setCourseFormCategory] = useState<string>("BCS");
  const [courseFormIcon, setCourseFormIcon] = useState<string>("BookOpen");
  const [courseFormBg, setCourseFormBg] = useState<string>("bg-[#EDF7FD]");
  const [courseFormIconColor, setCourseFormIconColor] = useState<string>("text-blue-700");
  const [courseFormSubSubjects, setCourseFormSubSubjects] = useState<SubCategoryItem[]>([]);

  // Preparation Hub Management State
  const [prepSubjectsList, setPrepSubjectsList] = useState<PrepSubjectItem[]>(getCachedPrepSubjects());
  const [editingPrepId, setEditingPrepId] = useState<string | null>(null);
  const [prepFormSerial, setPrepFormSerial] = useState<number>(1);
  const [prepFormId, setPrepFormId] = useState<string>("");
  const [prepFormName, setPrepFormName] = useState<string>("");
  const [prepFormBnName, setPrepFormBnName] = useState<string>("");
  const [prepFormSub, setPrepFormSub] = useState<string>("");
  const [prepFormIcon, setPrepFormIcon] = useState<string>("BookOpen");
  const [prepFormBg, setPrepFormBg] = useState<string>("bg-[#EDF7FD]");
  const [prepFormText, setPrepFormText] = useState<string>("text-blue-700");
  const [prepFormShowQuickTools, setPrepFormShowQuickTools] = useState<boolean>(true);
  const [prepFormSubSubjects, setPrepFormSubSubjects] = useState<SubCategoryItem[]>([]);
  const [hasUnsavedPrepChanges, setHasUnsavedPrepChanges] = useState<boolean>(false);

  // Standalone Question Bank Subjects Management State
  const [qbSubjectsList, setQbSubjectsList] = useState<SubCategoryItem[]>(getCachedQbSubjects());
  const [qbEditingSubId, setQbEditingSubId] = useState<string | null>(null);

  // Job Circulars Management State
  const [circularCategories, setCircularCategories] = useState<JobCircularCategory[]>(getCachedJobCircularCategories());
  const [circularPosts, setCircularPosts] = useState<JobCircularPost[]>(() => getCachedJobCircularPosts().slice(0, 10));
  const [circularVisibleLimit, setCircularVisibleLimit] = useState<number>(10);
  const [circularTotalCount, setCircularTotalCount] = useState<number>(0);
  const [circularCategoryCounts, setCircularCategoryCounts] = useState<Record<string, number>>({});
  const [circularHasMore, setCircularHasMore] = useState<boolean>(false);
  const [isLoadingCirculars, setIsLoadingCirculars] = useState<boolean>(false);
  const [isLoadingMoreCirculars, setIsLoadingMoreCirculars] = useState<boolean>(false);
  const [editingCircularCatId, setEditingCircularCatId] = useState<string | null>(null);
  const [circularCatSerial, setCircularCatSerial] = useState<number>(9);
  const [circularCatName, setCircularCatName] = useState<string>("");
  const [circularCatImageUrl, setCircularCatImageUrl] = useState<string>("/assets/circulars/govt.svg");
  const [circularCatIcon, setCircularCatIcon] = useState<string>("Briefcase");
  const [circularCatActive, setCircularCatActive] = useState<boolean>(true);

  const [editingCircularPostId, setEditingCircularPostId] = useState<string | null>(null);
  const [circularPostCategoryIds, setCircularPostCategoryIds] = useState<string[]>(["circ-govt"]);
  const [circularPostTitle, setCircularPostTitle] = useState<string>("");
  const [circularPostOrganization, setCircularPostOrganization] = useState<string>("");
  const [circularPostVacancies, setCircularPostVacancies] = useState<string>("");
  const [circularPostDeadline, setCircularPostDeadline] = useState<string>("");
  const [circularPostFileType, setCircularPostFileType] = useState<CircularFileType>("pdf");
  const [circularPostFileUrl, setCircularPostFileUrl] = useState<string>("");
  const [circularPostApplyUrl, setCircularPostApplyUrl] = useState<string>("");
  const [circularPostDescription, setCircularPostDescription] = useState<string>("");
  const [circularPostActive, setCircularPostActive] = useState<boolean>(true);
  const [showCircularSqlBox, setShowCircularSqlBox] = useState<boolean>(false);
  const circularDeadlineInputRef = useRef<HTMLInputElement | null>(null);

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

  // ==========================================
  // EXAM PAPERS BUILDER STATE
  // ==========================================
  const [examPapers, setExamPapers] = useState<ExamPaper[]>([]);
  const [editingPaperId, setEditingPaperId] = useState<string | null>(null);
  const [examPaperDisplayLimit, setExamPaperDisplayLimit] = useState<number>(10);

  // Dynamic Filtering for Published Exam Papers
  const [filterPaperCategory, setFilterPaperCategory] = useState<"all" | "our_course" | "prep_hub" | "weekly_model_test">("all");
  const [filterPaperCourse, setFilterPaperCourse] = useState<string>("all");
  const [filterPaperSubSubject, setFilterPaperSubSubject] = useState<string>("all");
  const [filterPaperExamType, setFilterPaperExamType] = useState<string>("all");
  const [filterPaperStatus, setFilterPaperStatus] = useState<string>("all");
  const [filterPaperSearch, setFilterPaperSearch] = useState<string>("");
  const [isSyncingPapers, setIsSyncingPapers] = useState<boolean>(false);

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

  const resetExamPaperForm = (overrideCategoryType?: "our_course" | "weekly_model_test") => {
    const activeCat = overrideCategoryType ?? paperCategoryType;
    setEditingPaperId(null);
    setPaperTitle("");
    setPaperExamNumber("");
    setPaperTopic("");
    setPaperSubject("");
    const defaultCourseId = coursesList[0]?.id || "bcs";
    setPaperCourse(defaultCourseId);
    setPaperSubSubject(resolveAdminSubOptionId("our_course", defaultCourseId, ""));
    setPaperQuestions([]);
    setPaperResetUndo(null);
    setPaperResetUndoSeconds(0);
    setPaperSearchQuery("");
    setPaperAvailableQuestions([]);
    setPaperHasFetched(false);
    setPaperSearchSubjects(["All"]);
    setPaperStartDateTime(getNowLocalDateTimeStr());
    setPaperEndDateTime(getTodayEndDateTimeStr());
    setPaperDate(formatDisplayDate(getNowLocalDateTimeStr()));
    setPaperStatus("Upcoming");
    if (activeCat === "weekly_model_test") {
      setPaperExamType("weekly");
    }
  };

  // Form states for creating/editing paper (Our Courses & Weekly Model Test only; Prep Hub lives in its own tab)
  const [paperCategoryType, setPaperCategoryType] = useState<"our_course" | "weekly_model_test">("our_course");
  const [paperTitle, setPaperTitle] = useState("");
  const [paperCourse, setPaperCourse] = useState<string>(() => coursesList[0]?.id || "bcs");
  const [paperSubSubject, setPaperSubSubject] = useState<string>(() => {
    const firstCourse = coursesList[0]?.id || "bcs";
    const list = SUB_SUBJECTS_MAP[firstCourse] || SUB_SUBJECTS_MAP["bcs"] || [];
    return list.length > 0 ? list[0].id : "";
  });
  const [paperPrepSubjectId, setPaperPrepSubjectId] = useState<string>(() => {
    return prepSubjectsList[0]?.id || prepSubjectsList[0]?.name || "prep-bangla";
  });
  const [paperPrepSubSubject, setPaperPrepSubSubject] = useState<string>(() => {
    const firstId = prepSubjectsList[0]?.id || prepSubjectsList[0]?.name || "prep-bangla";
    const list = SUB_SUBJECTS_MAP[firstId] || SUB_SUBJECTS_MAP["Bangla"] || SUB_SUBJECTS_MAP["bangla"] || [];
    return list.length > 0 ? list[0].id : "";
  });
  const [paperExamType, setPaperExamType] = useState<string>("model_test");
  const [paperSubject, setPaperSubject] = useState("");
  const [paperExamNumber, setPaperExamNumber] = useState("");
  const [paperTopic, setPaperTopic] = useState("");
  const [paperStartDateTime, setPaperStartDateTime] = useState<string>(() => getNowLocalDateTimeStr());
  const [paperEndDateTime, setPaperEndDateTime] = useState<string>(() => getTodayEndDateTimeStr());
  const [paperDate, setPaperDate] = useState(() => formatDisplayDate(getNowLocalDateTimeStr()));
  const [paperStatus, setPaperStatus] = useState<"Live" | "Upcoming" | "Completed" | "Archive">("Upcoming");
  const [paperTargetCount, setPaperTargetCount] = useState<number>(20);
  const [paperQuestions, setPaperQuestions] = useState<Question[]>([]);
  const [paperResetUndo, setPaperResetUndo] = useState<{ questions: Question[]; expiresAt: number } | null>(null);
  const [paperResetUndoSeconds, setPaperResetUndoSeconds] = useState<number>(0);

  const clearPaperResetUndo = () => {
    setPaperResetUndo(null);
    setPaperResetUndoSeconds(0);
  };

  useEffect(() => {
    if (!paperResetUndo) {
      setPaperResetUndoSeconds(0);
      return;
    }

    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((paperResetUndo.expiresAt - Date.now()) / 1000));
      if (remaining <= 0) {
        setPaperResetUndo(null);
        setPaperResetUndoSeconds(0);
      } else {
        setPaperResetUndoSeconds(remaining);
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 250);
    return () => clearInterval(timer);
  }, [paperResetUndo]);

  // Keep parent course and sub-subject select values valid whenever lists load or section switches
  useEffect(() => {
    if (paperCategoryType === "our_course") {
      const resolvedCourse = resolveAdminCourseId("our_course", paperCourse);
      if (resolvedCourse !== paperCourse) {
        setPaperCourse(resolvedCourse);
      }
      const opts = getAdminSubOptions("our_course", resolvedCourse);
      if (opts.length > 0 && !opts.some(o => o.id === paperSubSubject)) {
        setPaperSubSubject(resolveAdminSubOptionId("our_course", resolvedCourse, paperSubSubject));
      } else if (opts.length === 0 && paperSubSubject !== "") {
        setPaperSubSubject("");
      }
    }
  }, [paperCategoryType, coursesList]);
  
  // Search & filter within question bank for adding to paper
  const [paperSearchQuery, setPaperSearchQuery] = useState("");
  const [paperSearchSubjects, setPaperSearchSubjects] = useState<string[]>(["All"]);
  const [paperAvailableQuestions, setPaperAvailableQuestions] = useState<Question[]>([]);
  const [paperLoadingQuestions, setPaperLoadingQuestions] = useState<boolean>(false);
  const [paperHasFetched, setPaperHasFetched] = useState<boolean>(false);
  const paperQuestionsCacheRef = useRef<Map<string, Question[]>>(new Map());
  const questionsCacheRef = useRef<Map<string, { questions: Question[]; totalCount: number }>>(new Map());
  const adminMainRef = useRef<HTMLElement | null>(null);
  const examPaperBuilderRef = useRef<HTMLDivElement | null>(null);
  const qbBuilderRef = useRef<HTMLDivElement | null>(null);
  const prepBuilderRef = useRef<HTMLDivElement | null>(null);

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
  // DEDICATED QUESTION BANK (প্রশ্ন ব্যাংক) STATE
  // ==========================================
  const [qbEditingPaperId, setQbEditingPaperId] = useState<string | null>(null);
  const [qbTitle, setQbTitle] = useState<string>("");
  const [qbSubSubject, setQbSubSubject] = useState<string>("");
  const [qbYear, setQbYear] = useState<number>(() => new Date().getFullYear());
  const [qbMonth, setQbMonth] = useState<string>("January");
  const [qbDurationMinutes, setQbDurationMinutes] = useState<number>(60);
  const [qbTopic, setQbTopic] = useState<string>("");
  const [qbQuestions, setQbQuestions] = useState<Question[]>([]);
  const [qbTargetCount, setQbTargetCount] = useState<number>(100);
  const [qbSearchQuery, setQbSearchQuery] = useState<string>("");
  const [qbSearchSubjects, setQbSearchSubjects] = useState<string[]>(["All"]);
  const [qbAvailableQuestions, setQbAvailableQuestions] = useState<Question[]>([]);
  const [qbLoadingQuestions, setQbLoadingQuestions] = useState<boolean>(false);
  const [qbHasFetched, setQbHasFetched] = useState<boolean>(false);
  const [qbBulkJsonOpen, setQbBulkJsonOpen] = useState<boolean>(false);
  const [qbBulkJsonText, setQbBulkJsonText] = useState<string>("");
  const [qbNewSubName, setQbNewSubName] = useState<string>("");
  const [qbNewSubDesc, setQbNewSubDesc] = useState<string>("");
  const [qbFilterSub, setQbFilterSub] = useState<string>("all");
  const [qbSearchPaper, setQbSearchPaper] = useState<string>("");
  const [qbDisplayLimit, setQbDisplayLimit] = useState<number>(20);
  const [qbSavingPaper, setQbSavingPaper] = useState<boolean>(false);
  const [qbSyncing, setQbSyncing] = useState<boolean>(false);

  // ==========================================
  // DEDICATED PREPARATION HUB PAPERS STATE
  // ==========================================
  const [prepPaperEditingId, setPrepPaperEditingId] = useState<string | null>(null);
  const [prepPaperTitle, setPrepPaperTitle] = useState<string>("");
  const [prepPaperTopic, setPrepPaperTopic] = useState<string>("");
  const [prepPaperQuestions, setPrepPaperQuestions] = useState<Question[]>([]);
  const [prepPaperTargetCount, setPrepPaperTargetCount] = useState<number>(20);
  const [prepPaperSearchQuery, setPrepPaperSearchQuery] = useState<string>("");
  const [prepPaperSearchSubjects, setPrepPaperSearchSubjects] = useState<string[]>([]);
  const [prepPaperAvailableQuestions, setPrepPaperAvailableQuestions] = useState<Question[]>([]);
  const [prepPaperLoadingQuestions, setPrepPaperLoadingQuestions] = useState<boolean>(false);
  const [prepPaperHasFetched, setPrepPaperHasFetched] = useState<boolean>(false);
  const [prepPaperBulkJsonOpen, setPrepPaperBulkJsonOpen] = useState<boolean>(false);
  const [prepPaperBulkJsonText, setPrepPaperBulkJsonText] = useState<string>("");
  const [prepPaperSaving, setPrepPaperSaving] = useState<boolean>(false);
  const [prepPaperSyncing, setPrepPaperSyncing] = useState<boolean>(false);
  const [prepPaperFilterSubject, setPrepPaperFilterSubject] = useState<string>("all");
  const [prepPaperFilterSub, setPrepPaperFilterSub] = useState<string>("all");
  const [prepPaperSearchText, setPrepPaperSearchText] = useState<string>("");
  const [prepPaperDisplayLimit, setPrepPaperDisplayLimit] = useState<number>(20);

  const loadPaperQuestionsFromDb = async (
    overrideSubjects?: string[],
    overrideQuery?: string,
    overrideForceRefresh: boolean = false,
    overrideCount?: number
  ): Promise<Question[]> => {
    const targetSubjects = overrideSubjects !== undefined ? overrideSubjects : paperSearchSubjects;
    const targetQuery = overrideQuery !== undefined ? overrideQuery : paperSearchQuery;
    const targetCount = overrideCount !== undefined ? overrideCount : paperTargetCount;
    const cleanQuery = targetQuery.trim();

    // Text search query
    const effectiveQuery = cleanQuery.length >= 2 ? cleanQuery.toLowerCase() : "";

    const cacheKey = `${paperCategoryType}_${paperCourse}_${[...targetSubjects].sort().join(",")}_${normalizeSearchText(effectiveQuery)}_${targetCount}`;

    if (!overrideForceRefresh && paperQuestionsCacheRef.current.has(cacheKey)) {
      const cached = paperQuestionsCacheRef.current.get(cacheKey)!;
      // Shuffle & pick top targetCount questions for display
      const sliced = [...cached].sort(() => 0.5 - Math.random()).slice(0, targetCount);
      setPaperAvailableQuestions(sliced);
      setPaperHasFetched(true);
      return cached;
    }

    setPaperLoadingQuestions(true);
    let fetchedList: Question[] = [];

    try {
      const supabase = getSupabase();
      if (supabase) {
        const buildPaperQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(1000);

          if (targetSubjects.length > 0 && !targetSubjects.includes("All")) {
            const allVariants: string[] = [];
            targetSubjects.forEach(s => {
              if (!isQuestionBankSubject(s)) {
                allVariants.push(...getSubjectVariants(s));
              }
            });
            if (allVariants.length > 0) {
              query = query.in("subjectName", Array.from(new Set(allVariants)));
            }
          } else {
            query = query
              .not("subjectName", "ilike", "%আউটডেটেড%")
              .not("subjectName", "ilike", "%outdated%")
              .not("subjectName", "ilike", "%question bank%")
              .not("subjectName", "ilike", "%question_bank%")
              .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
              .not("subjectName", "ilike", "%প্রশ্নব্যাংক%");
          }
          return query;
        };

        let { data, error } = await buildPaperQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildPaperQuery(QUESTIONS_SELECT_BASE));
        }
        if (!error && Array.isArray(data) && data.length > 0) {
          fetchedList = data.map(q => normalizeQuestion(q));
        }
      }
    } catch (err) {
      console.warn("Could not load paper questions from Supabase, using local pool fallback:", err);
    }

    // Always merge with local QUIZ_QUESTIONS fallback
    const localPool = QUIZ_QUESTIONS.map(q => normalizeQuestion(q));
    const combinedMap = new Map<string, Question>();

    fetchedList.forEach(q => {
      const norm = normalizeQuestion(q);
      const key = String(norm.id || norm.question);
      if (key) combinedMap.set(key, norm);
    });

    localPool.forEach(q => {
      const norm = normalizeQuestion(q);
      const key = String(norm.id || norm.question);
      if (key && !combinedMap.has(key)) {
        combinedMap.set(key, norm);
      }
    });

    let merged = Array.from(combinedMap.values());

    // Strictly exclude Question Bank MCQs from regular exam papers (Our Course, Prep Hub, Pro, Weekly Model Test)
    merged = merged.filter(q => !isQuestionBankSubject(q.subject || q.subjectName));

    // Exclude BCS Health Question if not special exam
    if (paperExamType !== "special") {
      merged = merged.filter(q => (q.subject || q.subjectName) !== "BCS Health Question");
    }

    // Filter STRICTLY by subject using matchesSubject
    if (!targetSubjects.includes("All") && targetSubjects.length > 0) {
      merged = merged.filter(q => matchesSubject(q.subject || q.subjectName || "", targetSubjects));
    }

    // Filter and Rank by math & text normalized search query
    // Matches in Question Text are prioritized at the TOP; Option matches are placed BELOW
    if (cleanQuery.length > 0) {
      merged = filterAndRankQuestions(merged, cleanQuery);
    }

    paperQuestionsCacheRef.current.set(cacheKey, merged);

    // Show up to targetCount questions (10, 20, 50, 100, 200) based on selected capacity
    const displayList = cleanQuery.length > 0
      ? merged.slice(0, targetCount)
      : [...merged].sort(() => 0.5 - Math.random()).slice(0, targetCount);

    setPaperAvailableQuestions(displayList);
    setPaperHasFetched(true);
    setPaperLoadingQuestions(false);
    return merged;
  };

  const togglePaperSearchSubject = (sub: string) => {
    let next: string[] = [];
    if (sub === "All") {
      next = ["All"];
    } else {
      const prev = paperSearchSubjects.filter(s => s !== "All");
      if (prev.includes(sub)) {
        next = prev.filter(s => s !== sub);
      } else {
        next = [...prev, sub];
      }
      if (next.length === 0) {
        next = ["All"];
      }
    }
    setPaperSearchSubjects(next);
    loadPaperQuestionsFromDb(next, paperSearchQuery);
  };

  useEffect(() => {
    if (!paperHasFetched) return;
    const timer = setTimeout(() => {
      loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery);
    }, 400);
    return () => clearTimeout(timer);
  }, [paperSearchQuery]);

  useEffect(() => {
    if (paperExamType !== "special" && paperSearchSubjects.includes("BCS Health Question")) {
      setPaperSearchSubjects(prev => {
        const filtered = prev.filter(s => s !== "BCS Health Question");
        return filtered.length === 0 ? ["All"] : filtered;
      });
    }
  }, [paperExamType, paperSearchSubjects]);

  // ==========================================
  // 1. QUESTIONS STATE & COMPONENT
  // ==========================================
  const [questions, setQuestions] = useState<any[]>([]);
  const [totalQuestionsCount, setTotalQuestionsCount] = useState<number>(0);
  
  // Smart SWR Cache for Subject-wise Question Counts (Zero unnecessary egress)
  const SUBJECT_COUNTS_CACHE_KEY = "job_master_subject_counts_v2";
  const SUBJECT_COUNTS_TTL = 60 * 60 * 1000; // 60 minutes cache TTL (saves egress on question counts)

  const [subjectWiseCounts, setSubjectWiseCounts] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    ALL_ADMIN_MCQ_SUBJECTS.forEach((s) => {
      init[s] = 0;
    });
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(SUBJECT_COUNTS_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.counts) {
            Object.entries(parsed.counts).forEach(([k, v]) => {
              const targetKey = isQuestionBankSubject(k) ? QUESTION_BANK_SUBJECT : k;
              init[targetKey] = (init[targetKey] || 0) + (Number(v) || 0);
            });
            return init;
          }
        }
      } catch {}
    }
    return init;
  });

  const [subjectCountsLastUpdated, setSubjectCountsLastUpdated] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(SUBJECT_COUNTS_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.timestamp) return parsed.timestamp;
        }
      } catch {}
    }
    return null;
  });

  const subjectCountsCacheRef = useRef<{ counts: Record<string, number>; total: number; timestamp: number } | null>(null);
  const subjectCountsPromiseRef = useRef<Promise<Record<string, number>> | null>(null);

  const [loadingSubjectCounts, setLoadingSubjectCounts] = useState<boolean>(false);
  const [dbLoading, setDbLoading] = useState<boolean>(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // Search, Subject Filter & Display Limit states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("All");
  const [displayLimit, setDisplayLimit] = useState<number>(10);

  // Add Question form states
  const [newSubjectName, setNewSubjectName] = useState<string>("General Science");
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newQuestionImage, setNewQuestionImage] = useState("");
  const [newOptions, setNewOptions] = useState<string[]>(["", "", "", ""]);
  const [newOptionImages, setNewOptionImages] = useState<string[]>(["", "", "", ""]);
  const [correctOptionIdx, setCorrectOptionIdx] = useState<number>(0);
  const [newExplanation, setNewExplanation] = useState("");
  const [newExplanationImage, setNewExplanationImage] = useState("");

  // Edit Question modal state
  const [editingQuestion, setEditingQuestion] = useState<any | null>(null);
  const [editSubjectName, setEditSubjectName] = useState<string>("Bangla Literature");
  const [editQuestionText, setEditQuestionText] = useState("");
  const [editQuestionImage, setEditQuestionImage] = useState("");
  const [editOptions, setEditOptions] = useState<string[]>(["", "", "", ""]);
  const [editOptionImages, setEditOptionImages] = useState<string[]>(["", "", "", ""]);
  const [editCorrectOptionIdx, setEditCorrectOptionIdx] = useState<number>(0);
  const [editExplanation, setEditExplanation] = useState("");
  const [editExplanationImage, setEditExplanationImage] = useState("");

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

  const fetchAdminPaymentsData = async (
    sessionOverride?: { email?: string; id?: string } | null,
    force = false
  ) => {
    const email = (sessionOverride?.email ?? currentStaffSession?.email ?? "").trim();
    const id = (sessionOverride?.id ?? currentStaffSession?.id ?? "").trim();
    if (!email && !id) return;

    const now = Date.now();
    if (!force && lastPaymentsFetchRef.current > 0 && now - lastPaymentsFetchRef.current < 2 * 60 * 1000) {
      return;
    }
    lastPaymentsFetchRef.current = now;

    setLoadingPayments(true);
    try {
      const qs = new URLSearchParams({ mode: "admin" });
      if (email) qs.set("adminEmail", email);
      if (id) qs.set("adminId", id);

      const res = await fetch(`/api/packages/subscription?${qs.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAdminTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        setAdminSubscriptions(Array.isArray(data.subscriptions) ? data.subscriptions : []);
        setPaymentsLoaded(true);
      }
    } catch {
      // Ignore network issues
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    const isPaymentTab =
      activeTab === "payment_approvals" ||
      activeTab === "pro_users" ||
      activeTab === "packages" ||
      activeTab === "users";
    if (
      isAuthenticated &&
      isPaymentTab &&
      currentStaffSession &&
      (canManageUsers(currentStaffSession) || canManagePackages(currentStaffSession))
    ) {
      fetchAdminPaymentsData(currentStaffSession, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, currentStaffSession?.id, currentStaffSession?.email, activeTab]);

  const pendingApprovalTransactions = useMemo(
    () =>
      adminTransactions.filter((tx) => tx.status === "pending"),
    [adminTransactions]
  );

  // Helper: format any date/ISO into YYYY-MM-DD in Asia/Dhaka timezone for <input type="date">
  const formatDateInputYMD = (input?: string | Date | number | null): string => {
    const ts =
      input instanceof Date
        ? input.getTime()
        : typeof input === "number"
        ? input
        : input
        ? Date.parse(input)
        : Date.now();
    const validTs = Number.isFinite(ts) ? ts : Date.now();
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(validTs));
    } catch {
      return new Date(validTs).toISOString().slice(0, 10);
    }
  };

  const addDaysToDateYMD = (days: number, baseIso?: string | null): string => {
    const baseTs = baseIso && Number.isFinite(Date.parse(baseIso)) ? Date.parse(baseIso) : Date.now();
    const startTs = Math.max(baseTs, Date.now());
    return formatDateInputYMD(startTs + days * 24 * 60 * 60 * 1000);
  };

  // Deduplicated Active Pro Users (matched with profiles for full name, student_id, phone)
  const activeProUsers = useMemo(() => {
    const dedupMap = new Map<string, UserSubscription>();
    for (const sub of adminSubscriptions) {
      if (!isSubscriptionActive(sub)) continue;
      const key = (sub.userId || sub.userEmail || sub.id).trim().toLowerCase();
      const existing = dedupMap.get(key);
      if (!existing || Date.parse(sub.expiresAt) > Date.parse(existing.expiresAt)) {
        dedupMap.set(key, sub);
      }
    }

    return Array.from(dedupMap.values())
      .map((sub) => {
        const subEmailLow = (sub.userEmail || "").trim().toLowerCase();
        const matchedProfile = users.find(
          (u) =>
            (sub.userId && u.id === sub.userId) ||
            (subEmailLow && u.email.trim().toLowerCase() === subEmailLow)
        );
        const remainingDays = Math.max(
          0,
          Math.ceil((Date.parse(sub.expiresAt) - Date.now()) / (24 * 60 * 60 * 1000))
        );
        return {
          sub,
          profile: matchedProfile || null,
          remainingDays,
        };
      })
      .sort(
        (a, b) =>
          Date.parse(b.sub.updatedAt || b.sub.startsAt) -
          Date.parse(a.sub.updatedAt || a.sub.startsAt)
      );
  }, [adminSubscriptions, users]);

  const activeProKeySet = useMemo(() => {
    const set = new Set<string>();
    for (const item of activeProUsers) {
      if (item.sub.userId) set.add(item.sub.userId.trim());
      if (item.sub.userEmail) set.add(item.sub.userEmail.trim().toLowerCase());
      if (item.profile?.id) set.add(item.profile.id.trim());
      if (item.profile?.email) set.add(item.profile.email.trim().toLowerCase());
    }
    return set;
  }, [activeProUsers]);

  const handleSelectUserForPro = (user: AdminUser) => {
    const activePkgs = packagesList.filter((p) => p.active !== false);
    const chosenPkg =
      activePkgs.find((p) => p.id === grantProPkgId) || activePkgs[0] || packagesList[0];
    const pkgId = chosenPkg?.id || "pkg-1m";
    const days = chosenPkg ? getPackageDurationDays(chosenPkg) : 30;
    setSelectedUserForPro(user);
    setGrantProPkgId(pkgId);
    setGrantProExpiryDate(addDaysToDateYMD(days));
  };

  const handleGrantProSubmit = async (e: React.FormEvent): Promise<boolean> => {
    e.preventDefault();
    if (!selectedUserForPro) {
      triggerNotification("error", "দয়া করে আগে একজন ইউজার নির্বাচন করুন।");
      return false;
    }
    const chosenPkg = packagesList.find((p) => p.id === grantProPkgId);
    const expiryDate =
      grantProExpiryDate.trim() ||
      addDaysToDateYMD(chosenPkg ? getPackageDurationDays(chosenPkg) : 30);

    setProActionLoadingKey(`grant_${selectedUserForPro.id}`);
    try {
      const res = await fetch("/api/packages/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grant_pro",
          adminEmail: currentStaffSession?.email || "",
          adminId: currentStaffSession?.id || "",
          userId: selectedUserForPro.id,
          userEmail: selectedUserForPro.email,
          packageId: chosenPkg?.id || grantProPkgId || "pkg-1m",
          packageTitle: chosenPkg?.title || "Admin Granted Pro Access",
          category: chosenPkg?.category || "all",
          expiresAt: expiryDate,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        triggerNotification("error", data?.error || "প্রো ইউজার বানাতে সমস্যা হয়েছে।");
        return false;
      }
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      if (Array.isArray(data.transactions)) setAdminTransactions(data.transactions);
      triggerNotification(
        "success",
        `${selectedUserForPro.full_name || selectedUserForPro.email} কে সফলভাবে প্রো ইউজার বানানো হয়েছে!`
      );
      setSelectedUserForPro(null);
      return true;
    } catch (err: any) {
      triggerNotification("error", err?.message || "সার্ভার কানেকশনে সমস্যা হয়েছে।");
      return false;
    } finally {
      setProActionLoadingKey(null);
    }
  };

  const handleUpdateProExpiry = async (
    sub: UserSubscription,
    newExpiryDateYMD: string,
    newPackageId?: string
  ): Promise<boolean> => {
    if (!newExpiryDateYMD) {
      triggerNotification("error", "সঠিক মেয়াদ তারিখ নির্বাচন করুন।");
      return false;
    }
    const chosenPkg = newPackageId
      ? packagesList.find((p) => p.id === newPackageId)
      : undefined;

    setProActionLoadingKey(`edit_${sub.id}`);
    try {
      const res = await fetch("/api/packages/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_expiry",
          adminEmail: currentStaffSession?.email || "",
          adminId: currentStaffSession?.id || "",
          subscriptionId: sub.id,
          userId: sub.userId,
          userEmail: sub.userEmail,
          newExpiresAt: newExpiryDateYMD,
          ...(chosenPkg
            ? {
                packageId: chosenPkg.id,
                packageTitle: chosenPkg.title,
                category: chosenPkg.category,
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        triggerNotification("error", data?.error || "মেয়াদ আপডেট করতে সমস্যা হয়েছে।");
        return false;
      }
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      triggerNotification("success", "প্রো ইউজারের মেয়াদ ও প্যাকেজ সফলভাবে আপডেট করা হয়েছে!");
      return true;
    } catch (err: any) {
      triggerNotification("error", err?.message || "মেয়াদ আপডেট ব্যর্থ হয়েছে।");
      return false;
    } finally {
      setProActionLoadingKey(null);
    }
  };

  const handleShiftProExpiryDays = async (sub: UserSubscription, deltaDays: number) => {
    const currentExpMs = Date.parse(sub.expiresAt);
    const baseTs = Number.isFinite(currentExpMs) ? currentExpMs : Date.now();
    const nextTs = baseTs + deltaDays * 24 * 60 * 60 * 1000;

    if (nextTs <= Date.now()) {
      requestDeleteConfirmation({
        title: "প্রো মেয়াদ শেষ করার নিশ্চিতকরণ",
        itemName: sub.userEmail || sub.userId,
        message: `${Math.abs(deltaDays)} দিন কমালে এই ইউজারের মেয়াদ আজকের আগেই শেষ হয়ে যাবে এবং তিনি প্রো তালিকা থেকে সরে যাবেন। এগিয়ে যেতে চান?`,
        confirmLabel: "হ্যাঁ, মেয়াদ শেষ করুন",
        onConfirm: async () => {
          await handleUpdateProExpiry(sub, formatDateInputYMD(nextTs));
        },
      });
      return;
    }

    await handleUpdateProExpiry(sub, formatDateInputYMD(nextTs));
  };

  const handleRemoveProUser = (sub: UserSubscription, displayName?: string) => {
    requestDeleteConfirmation({
      title: "প্রো ইউজার থেকে সরানোর নিশ্চিতকরণ",
      itemName: displayName ? `${displayName} (${sub.userEmail})` : sub.userEmail || sub.userId,
      message: "আপনি কি নিশ্চিত যে এই ইউজারকে প্রো ইউজার তালিকা থেকে সরাতে চান? সরিয়ে দিলে তিনি ফ্রি মেম্বারে ফিরে যাবেন।",
      confirmLabel: "হ্যাঁ, প্রো থেকে সরান",
      onConfirm: async () => {
        setProActionLoadingKey(`remove_${sub.id}`);
        try {
          const res = await fetch("/api/packages/subscription", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "remove_pro",
              adminEmail: currentStaffSession?.email || "",
              adminId: currentStaffSession?.id || "",
              subscriptionId: sub.id,
              userId: sub.userId,
              userEmail: sub.userEmail,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data?.success) {
            triggerNotification("error", data?.error || "প্রো ইউজার সরাতে সমস্যা হয়েছে।");
            return;
          }
          if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
          triggerNotification("success", "ইউজারকে সফলভাবে প্রো তালিকা থেকে সরানো হয়েছে।");
        } catch (err: any) {
          triggerNotification("error", err?.message || "সার্ভার সমস্যা হয়েছে।");
        } finally {
          setProActionLoadingKey(null);
        }
      },
    });
  };

  const handleApprovePaymentRequest = async (tx: PaymentTransaction) => {
    setApprovalActionLoadingId(tx.id);
    try {
      const res = await fetch("/api/packages/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve_payment",
          transactionId: tx.id,
          adminEmail: currentStaffSession?.email || "",
          adminId: currentStaffSession?.id || "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        triggerNotification("error", data?.error || "পেমেন্ট অনুমোদন করা যায়নি।");
        return;
      }
      if (Array.isArray(data.transactions)) setAdminTransactions(data.transactions);
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      triggerNotification(
        "success",
        `${tx.userEmail} এর পেমেন্ট অনুমোদন করা হয়েছে এবং প্রো অ্যাক্সেস চালু হয়েছে!`
      );
    } catch (err: any) {
      triggerNotification("error", err?.message || "সার্ভার কানেকশনে সমস্যা হয়েছে।");
    } finally {
      setApprovalActionLoadingId(null);
    }
  };

  const handleRejectPaymentRequest = (tx: PaymentTransaction) => {
    requestDeleteConfirmation({
      title: "পেমেন্ট রিকোয়েস্ট বাতিলের নিশ্চিতকরণ",
      itemName: `${tx.userEmail} — ৳${tx.amount} (TrxID: ${tx.trxId || "—"})`,
      message: "আপনি কি নিশ্চিত যে এই পেমেন্ট রিকোয়েস্টটি বাতিল (Reject) করতে চান?",
      confirmLabel: "হ্যাঁ, বাতিল করুন",
      onConfirm: async () => {
        setApprovalActionLoadingId(tx.id);
        try {
          const res = await fetch("/api/packages/subscription", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "reject_payment",
              transactionId: tx.id,
              adminEmail: currentStaffSession?.email || "",
              adminId: currentStaffSession?.id || "",
            }),
          });
          const data = await res.json();
          if (!res.ok || !data?.success) {
            triggerNotification("error", data?.error || "রিকোয়েস্ট বাতিল করা যায়নি।");
            return;
          }
          if (Array.isArray(data.transactions)) setAdminTransactions(data.transactions);
          if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
          triggerNotification("success", "পেমেন্ট রিকোয়েস্ট বাতিল করা হয়েছে।");
        } catch (err: any) {
          triggerNotification("error", err?.message || "সার্ভার কানেকশনে সমস্যা হয়েছে।");
        } finally {
          setApprovalActionLoadingId(null);
        }
      },
    });
  };

  // --- OUR COURSES HANDLERS ---
  const handleEditCourse = (course: CourseItem) => {
    setEditingCourseId(course.id);
    setCourseFormSerial(course.serial || 1);
    setCourseFormId(course.id);
    setCourseFormName(course.name);
    setCourseFormTitle(course.title);
    setCourseFormDesc(course.desc);
    setCourseFormIcon(course.icon || "BookOpen");
    setCourseFormBg(course.bg || "bg-[#EDF7FD]");
    setCourseFormIconColor(course.iconColor || "text-blue-700");
    setCourseFormSubSubjects(course.subSubjects ? JSON.parse(JSON.stringify(course.subSubjects)) : []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelCourseEdit = () => {
    setEditingCourseId(null);
    setCourseFormSerial(coursesList.length + 1);
    setCourseFormId("");
    setCourseFormName("");
    setCourseFormTitle("");
    setCourseFormDesc("");
    setCourseFormIcon("BookOpen");
    setCourseFormBg("bg-[#EDF7FD]");
    setCourseFormIconColor("text-blue-700");
    setCourseFormSubSubjects([]);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseFormName.trim() || !courseFormTitle.trim()) {
      triggerNotification("error", "কোর্সের নাম এবং টাইটেল দেওয়া বাধ্যতামূলক।");
      return;
    }
    const cId = courseFormId.trim() || courseFormName.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    const previousCourse = editingCourseId
      ? coursesList.find(c => c.id === editingCourseId)
      : coursesList.find(c => c.id === cId);
    const prevSubById = new Map<string, SubCategoryItem>();
    for (const ps of previousCourse?.subSubjects || []) {
      if (ps?.id) prevSubById.set(ps.id, ps);
    }

    const renamedPairs: Array<{ oldNames: string[]; newName: string }> = [];
    const normalizedSubs = (courseFormSubSubjects || [])
      .filter(s => s && s.name && s.name.trim() !== "")
      .map((s, idx) => {
        const cleanName = s.name.trim();
        const prevSub = s.id ? prevSubById.get(s.id) : undefined;
        const mergedAliases = mergeSubSubjectAliases(
          [...(prevSub?.aliases || []), ...(s.aliases || [])],
          prevSub?.name,
          cleanName
        );
        if (prevSub?.name && prevSub.name.trim().toLowerCase() !== cleanName.toLowerCase()) {
          renamedPairs.push({ oldNames: [prevSub.name, ...mergedAliases], newName: cleanName });
        }
        const prevSub2ById = new Map<string, SubCategory2Item>();
        for (const ps2 of prevSub?.subCategories2 || []) {
          if (ps2?.id) prevSub2ById.set(ps2.id, ps2);
        }
        const normalizedSub2 = Array.isArray(s.subCategories2)
          ? s.subCategories2.map((s2, s2Idx) => {
              const cleanS2Name = (s2.name || "").trim();
              const prevS2 = s2.id ? prevSub2ById.get(s2.id) : undefined;
              const s2Aliases = mergeSubSubjectAliases(
                [...(prevS2?.aliases || []), ...(s2.aliases || [])],
                prevS2?.name,
                cleanS2Name
              );
              if (prevS2?.name && prevS2.name.trim().toLowerCase() !== cleanS2Name.toLowerCase()) {
                renamedPairs.push({ oldNames: [prevS2.name, ...s2Aliases], newName: cleanS2Name });
              }
              return {
                ...s2,
                name: cleanS2Name,
                serial: s2Idx + 1,
                ...(s2Aliases.length > 0 ? { aliases: s2Aliases } : {}),
              };
            })
          : s.subCategories2;

        return {
          ...s,
          name: cleanName,
          sub: (s.sub || "").trim(),
          serial: idx + 1,
          ...(mergedAliases.length > 0 ? { aliases: mergedAliases } : {}),
          ...(normalizedSub2 ? { subCategories2: normalizedSub2 } : {}),
          bannerTitle: (s.bannerTitle || "").trim(),
          bannerSubtitle: (s.bannerSubtitle || "").trim(),
          icon: s.icon || "GraduationCap",
          badgeText: (s.badgeText || "").trim(),
          badgeColor: s.badgeColor || "red",
          bgColor: s.bgColor || SUB_SUBJECT_BG_PRESETS[idx % SUB_SUBJECT_BG_PRESETS.length].key,
        };
      });

    const newCourse: CourseItem = {
      id: cId,
      name: courseFormName.trim(),
      title: courseFormTitle.trim(),
      desc: courseFormDesc.trim(),
      category: "",
      icon: courseFormIcon,
      bg: courseFormBg,
      iconColor: courseFormIconColor,
      serial: Number(courseFormSerial) || 1,
      subSubjects: normalizedSubs
    };

    let updatedList = [...coursesList];
    if (editingCourseId) {
      const idx = updatedList.findIndex(c => c.id === editingCourseId);
      if (idx >= 0) updatedList[idx] = newCourse;
      else updatedList.push(newCourse);
    } else {
      updatedList.push(newCourse);
    }

    updatedList.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    setCoursesList(updatedList);
    await saveCoursesToDb(updatedList);

    if (renamedPairs.length > 0) {
      const parentKeys = [
        cId,
        previousCourse?.id || "",
        newCourse.name,
        previousCourse?.name || "",
        newCourse.title,
        previousCourse?.title || "",
      ].filter(Boolean);
      let totalSynced = 0;
      for (const pair of renamedPairs) {
        totalSynced += await syncRenamedSubSubjectInExamPapers({
          oldNames: pair.oldNames,
          newName: pair.newName,
          parentKeys,
          categoryTypes: ["our_course"],
        });
      }
      if (totalSynced > 0) {
        triggerNotification("success", `কোর্স আপডেট হয়েছে এবং ${totalSynced}টি প্রশ্নপত্র নতুন নামে যুক্ত রাখা হয়েছে!`);
        handleCancelCourseEdit();
        return;
      }
    }

    triggerNotification("success", "কোর্স সফলভাবে সার্ভারে আপডেট করা হয়েছে!");
    handleCancelCourseEdit();
  };

  const handleDeleteCourse = (id: string, name: string) => {
    requestDeleteConfirmation({
      title: "কোর্স ডিলেট সতর্কবার্তা",
      itemName: name,
      message: `আপনি কি নিশ্চিত যে "${name}" কোর্সটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = coursesList.filter(c => c.id !== id);
        setCoursesList(updated);
        await saveCoursesToDb(updated);
        triggerNotification("success", "কোর্স সফলভাবে ডিলিট করা হয়েছে।");
        if (editingCourseId === id) handleCancelCourseEdit();
      },
    });
  };

  const handleMoveCourseSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= coursesList.length) return;
    const newList = [...coursesList];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    newList.forEach((item, idx) => { item.serial = idx + 1; });
    setCoursesList(newList);
    await saveCoursesToDb(newList);
    triggerNotification("success", "কোর্স সিরিয়াল আপডেট করা হয়েছে!");
  };

  // --- PREPARATION HUB HANDLERS ---
  const handleEditPrep = (prep: PrepSubjectItem) => {
    setEditingPrepId(prep.id);
    setPrepFormSerial(prep.serial || 1);
    setPrepFormId(prep.id);
    setPrepFormName(prep.name || prep.bnName || "");
    setPrepFormBnName(prep.bnName || prep.name || "");
    setPrepFormSub(prep.sub || "");
    setPrepFormIcon(prep.icon || "BookOpen");
    setPrepFormBg(prep.bg || "bg-[#EDF7FD]");
    setPrepFormText(prep.text || "text-blue-700");
    setPrepFormShowQuickTools(prep.showQuickTools !== false);
    setPrepFormSubSubjects(prep.subSubjects ? JSON.parse(JSON.stringify(prep.subSubjects)) : []);
    setHasUnsavedPrepChanges(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelPrepEdit = () => {
    setEditingPrepId(null);
    setPrepFormSerial(prepSubjectsList.length + 1);
    setPrepFormId("");
    setPrepFormName("");
    setPrepFormBnName("");
    setPrepFormSub("");
    setPrepFormIcon("BookOpen");
    setPrepFormBg("bg-[#EDF7FD]");
    setPrepFormText("text-blue-700");
    setPrepFormShowQuickTools(true);
    setPrepFormSubSubjects([]);
    setHasUnsavedPrepChanges(false);
  };

  const handleSavePrep = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameVal = prepFormName.trim() || prepFormBnName.trim();
    if (!nameVal) {
      triggerNotification("error", "সাবজেক্টের নাম দেওয়া বাধ্যতামূলক।");
      return;
    }
    const pId = prepFormId.trim() || `prep_${nameVal.toLowerCase().replace(/\s+/g, "_")}`;
    const previousPrep = editingPrepId
      ? prepSubjectsList.find(p => p.id === editingPrepId)
      : prepSubjectsList.find(p => p.id === pId);
    const prevPrepSubById = new Map<string, SubCategoryItem>();
    for (const ps of previousPrep?.subSubjects || []) {
      if (ps?.id) prevPrepSubById.set(ps.id, ps);
    }

    const prepRenamedPairs: Array<{ oldNames: string[]; newName: string }> = [];
    const normalizedPrepSubs = (prepFormSubSubjects || [])
      .filter(s => s && s.name && s.name.trim() !== "")
      .map((s, idx) => {
        const cleanName = s.name.trim();
        const prevSub = s.id ? prevPrepSubById.get(s.id) : undefined;
        const mergedAliases = mergeSubSubjectAliases(
          [...(prevSub?.aliases || []), ...(s.aliases || [])],
          prevSub?.name,
          cleanName
        );
        if (prevSub?.name && prevSub.name.trim().toLowerCase() !== cleanName.toLowerCase()) {
          prepRenamedPairs.push({ oldNames: [prevSub.name, ...mergedAliases], newName: cleanName });
        }
        const prevSub2ById = new Map<string, SubCategory2Item>();
        for (const ps2 of prevSub?.subCategories2 || []) {
          if (ps2?.id) prevSub2ById.set(ps2.id, ps2);
        }
        const normalizedSub2 = Array.isArray(s.subCategories2)
          ? s.subCategories2.map((s2, s2Idx) => {
              const cleanS2Name = (s2.name || "").trim();
              const prevS2 = s2.id ? prevSub2ById.get(s2.id) : undefined;
              const s2Aliases = mergeSubSubjectAliases(
                [...(prevS2?.aliases || []), ...(s2.aliases || [])],
                prevS2?.name,
                cleanS2Name
              );
              if (prevS2?.name && prevS2.name.trim().toLowerCase() !== cleanS2Name.toLowerCase()) {
                prepRenamedPairs.push({ oldNames: [prevS2.name, ...s2Aliases], newName: cleanS2Name });
              }
              return {
                ...s2,
                name: cleanS2Name,
                serial: s2Idx + 1,
                ...(s2Aliases.length > 0 ? { aliases: s2Aliases } : {}),
              };
            })
          : s.subCategories2;

        return {
          ...s,
          name: cleanName,
          sub: (s.sub || "").trim(),
          serial: idx + 1,
          ...(mergedAliases.length > 0 ? { aliases: mergedAliases } : {}),
          ...(normalizedSub2 ? { subCategories2: normalizedSub2 } : {}),
        };
      });

    const newPrep: PrepSubjectItem = {
      id: pId,
      name: nameVal,
      bnName: nameVal,
      sub: prepFormSub.trim(),
      icon: prepFormIcon,
      bg: prepFormBg,
      text: prepFormText,
      showQuickTools: prepFormShowQuickTools,
      serial: Number(prepFormSerial) || 1,
      subSubjects: normalizedPrepSubs
    };

    let updatedList = [...prepSubjectsList];
    if (editingPrepId) {
      const idx = updatedList.findIndex(p => p.id === editingPrepId);
      if (idx >= 0) updatedList[idx] = newPrep;
      else updatedList.push(newPrep);
    } else {
      updatedList.push(newPrep);
    }

    updatedList.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    setPrepSubjectsList(updatedList);
    await savePrepSubjectsToDb(updatedList);

    if (prepRenamedPairs.length > 0) {
      const parentKeys = [
        pId,
        previousPrep?.id || "",
        newPrep.name,
        previousPrep?.name || "",
        newPrep.bnName || "",
        previousPrep?.bnName || "",
      ].filter(Boolean);
      let totalSynced = 0;
      for (const pair of prepRenamedPairs) {
        totalSynced += await syncRenamedSubSubjectInExamPapers({
          oldNames: pair.oldNames,
          newName: pair.newName,
          parentKeys,
          categoryTypes: ["prep_hub"],
        });
      }
      if (totalSynced > 0) {
        setHasUnsavedPrepChanges(false);
        triggerNotification("success", `সাবজেক্ট আপডেট হয়েছে এবং ${totalSynced}টি প্রশ্নপত্র নতুন নামে যুক্ত রাখা হয়েছে!`);
        handleCancelPrepEdit();
        return;
      }
    }

    setHasUnsavedPrepChanges(false);
    triggerNotification("success", "প্রিপারেশন সাবজেক্ট সফলভাবে সার্ভারে আপডেট হয়েছে!");
    handleCancelPrepEdit();
  };

  const handleDeletePrep = (id: string, name: string) => {
    requestDeleteConfirmation({
      title: "প্রিপারেশন সাবজেক্ট ডিলেট সতর্কবার্তা",
      itemName: name,
      message: `আপনি কি নিশ্চিত যে "${name}" প্রিপারেশন সাবজেক্টটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = prepSubjectsList.filter(p => p.id !== id);
        setPrepSubjectsList(updated);
        await savePrepSubjectsToDb(updated);
        triggerNotification("success", "সাবজেক্ট ডিলিট করা হয়েছে।");
        if (editingPrepId === id) handleCancelPrepEdit();
      },
    });
  };

  const handleMovePrepSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= prepSubjectsList.length) return;
    const newList = [...prepSubjectsList];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    newList.forEach((item, idx) => { item.serial = idx + 1; });
    setPrepSubjectsList(newList);
    await savePrepSubjectsToDb(newList);
    triggerNotification("success", "সাবজেক্ট সিরিয়াল আপডেট করা হয়েছে!");
  };

  // Job Circulars CRUD & Reorder Handlers
  const handleCircularImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 360;
        const maxH = 270;
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#FFF5EE";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
          setCircularCatImageUrl(dataUrl);
          triggerNotification("success", "ছবি আপলোড এবং অপটিমাইজ সম্পন্ন হয়েছে!");
        }
      };
      if (typeof reader.result === "string") {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCircularCat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!circularCatName.trim()) {
      triggerNotification("error", "দয়া করে সাবজেক্ট / ক্যাটাগরির নাম লিখুন।");
      return;
    }

    const newCat: JobCircularCategory = {
      id: editingCircularCatId || `circ_${Date.now()}`,
      name: circularCatName.trim(),
      imageUrl: circularCatImageUrl.trim(),
      icon: circularCatIcon || "Briefcase",
      serial: Number(circularCatSerial) || (circularCategories.length + 1),
      active: circularCatActive,
    };

    const updated = [...circularCategories];
    if (editingCircularCatId) {
      const idx = updated.findIndex((c) => c.id === editingCircularCatId);
      if (idx >= 0) updated[idx] = newCat;
      else updated.push(newCat);
    } else {
      updated.push(newCat);
    }
    updated.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    updated.forEach((c, idx) => { c.serial = idx + 1; });

    setCircularCategories(updated);
    await saveJobCircularCategoriesToDb(updated);
    triggerNotification("success", editingCircularCatId ? "ক্যাটাগরি আপডেট করা হয়েছে!" : "নতুন ক্যাটাগরি যোগ করা হয়েছে!");
    handleCancelCircularCatEdit(updated.length + 1);
  };

  const handleCancelCircularCatEdit = (nextSerial?: number) => {
    setEditingCircularCatId(null);
    setCircularCatSerial(nextSerial ?? circularCategories.length + 1);
    setCircularCatName("");
    setCircularCatImageUrl("/assets/circulars/govt.svg");
    setCircularCatIcon("Briefcase");
    setCircularCatActive(true);
  };

  const handleEditCircularCat = (cat: JobCircularCategory) => {
    setEditingCircularCatId(cat.id);
    setCircularCatSerial(cat.serial || 1);
    setCircularCatName(cat.name || "");
    setCircularCatImageUrl(cat.imageUrl || "");
    setCircularCatIcon(cat.icon || "Briefcase");
    setCircularCatActive(cat.active !== false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteCircularCat = (id: string, name: string) => {
    requestDeleteConfirmation({
      title: "চাকরির ক্যাটাগরি ডিলেট সতর্কবার্তা",
      itemName: name,
      message: `আপনি কি নিশ্চিত যে "${name}" ক্যাটাগরিটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = circularCategories
          .filter((c) => c.id !== id)
          .map((c, idx) => ({ ...c, serial: idx + 1 }));
        setCircularCategories(updated);
        await saveJobCircularCategoriesToDb(updated);
        triggerNotification("success", `"${name}" ডিলিট করা হয়েছে।`);
        if (editingCircularCatId === id) handleCancelCircularCatEdit(updated.length + 1);
      },
    });
  };

  const handleToggleCircularCatActive = async (id: string) => {
    const updated = circularCategories.map((c) =>
      c.id === id ? { ...c, active: c.active === false } : c
    );
    setCircularCategories(updated);
    await saveJobCircularCategoriesToDb(updated);
    triggerNotification("success", "ক্যাটাগরি স্ট্যাটাস আপডেট করা হয়েছে!");
  };

  const handleMoveCircularCatSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= circularCategories.length) return;
    const newList = [...circularCategories];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    newList.forEach((item, idx) => { item.serial = idx + 1; });
    setCircularCategories(newList);
    await saveJobCircularCategoriesToDb(newList);
    triggerNotification("success", "সাবজেক্টের সিরিয়াল পরিবর্তন সেভ হয়েছে!");
  };

  const mergeCircularPosts = (prev: JobCircularPost[], incoming: JobCircularPost[]) => {
    const map = new Map<string, JobCircularPost>();
    for (const p of prev) map.set(p.id, p);
    for (const p of incoming) map.set(p.id, p);
    return Array.from(map.values()).sort(
      (a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)
    );
  };

  const ensureCircularPostsLoaded = async (targetCount: number) => {
    if (circularPosts.length >= targetCount || !circularHasMore || isLoadingMoreCirculars) return;
    const needed = Math.max(1, targetCount - circularPosts.length);
    setIsLoadingMoreCirculars(true);
    try {
      const page = await fetchJobCircularsPageFromDb({
        limit: needed,
        offset: circularPosts.length,
        postsOnly: true,
      });
      if (page.posts.length > 0) {
        setCircularPosts((prev) => mergeCircularPosts(prev, page.posts));
      }
      setCircularTotalCount(page.total);
      setCircularHasMore(page.hasMore);
    } finally {
      setIsLoadingMoreCirculars(false);
    }
  };

  const handleSelectCircularLimit = (lim: number) => {
    setCircularVisibleLimit(lim);
    void ensureCircularPostsLoaded(lim);
  };

  const handleLoadMoreCirculars = () => {
    const nextLimit = circularVisibleLimit + 5;
    setCircularVisibleLimit(nextLimit);
    void ensureCircularPostsLoaded(nextLimit);
  };

  const handleSaveCircularPost = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCatIds = circularPostCategoryIds.filter(Boolean);
    if (!circularPostTitle.trim() || cleanCatIds.length === 0) {
      triggerNotification("error", "শিরোনাম ও অন্তত একটি ক্যাটাগরি নির্বাচন করুন।");
      return;
    }
    const existing = editingCircularPostId ? circularPosts.find((p) => p.id === editingCircularPostId) : null;
    const cleanFileUrl = circularPostFileUrl.trim();
    const cleanApplyUrl = circularPostApplyUrl.trim();
    const post: JobCircularPost = {
      id: editingCircularPostId || `circ_post_${Date.now()}`,
      categoryId: cleanCatIds[0],
      categoryIds: cleanCatIds,
      title: circularPostTitle.trim(),
      organization: circularPostOrganization.trim(),
      vacancies: circularPostVacancies.trim(),
      deadline: circularPostDeadline.trim(),
      fileType: detectCircularFileType(cleanFileUrl || cleanApplyUrl, circularPostFileType),
      fileUrl: cleanFileUrl,
      applyUrl: cleanApplyUrl,
      description: circularPostDescription.trim(),
      views: existing?.views ?? 0,
      publishedAt: existing?.publishedAt || new Date().toISOString(),
      active: circularPostActive,
    };

    const updated = (editingCircularPostId
      ? circularPosts.map((p) => (p.id === editingCircularPostId ? post : p))
      : [post, ...circularPosts]
    ).sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0));

    setCircularPosts(updated);
    if (!editingCircularPostId) {
      setCircularTotalCount((prev) => Math.max(prev, circularPosts.length) + 1);
    }
    if (Object.keys(circularCategoryCounts).length > 0) {
      setCircularCategoryCounts((prev) => {
        const next = { ...prev };
        if (existing) {
          getCircularPostCategoryIds(existing).forEach((cid) => {
            if (next[cid]) next[cid] = Math.max(0, next[cid] - 1);
          });
        }
        getCircularPostCategoryIds(post).forEach((cid) => {
          next[cid] = (next[cid] || 0) + 1;
        });
        return next;
      });
    }
    await upsertJobCircularPostInDb(post);
    triggerNotification("success", editingCircularPostId ? "বিজ্ঞপ্তি আপডেট ও Supabase-এ সেভ হয়েছে!" : "নতুন চাকরির বিজ্ঞপ্তি প্রকাশ ও সেভ হয়েছে!");
    handleCancelCircularPostEdit();
  };

  const handleCancelCircularPostEdit = () => {
    setEditingCircularPostId(null);
    setCircularPostCategoryIds([circularCategories[0]?.id || "circ-govt"]);
    setCircularPostTitle("");
    setCircularPostOrganization("");
    setCircularPostVacancies("");
    setCircularPostDeadline("");
    setCircularPostFileType("pdf");
    setCircularPostFileUrl("");
    setCircularPostApplyUrl("");
    setCircularPostDescription("");
    setCircularPostActive(true);
  };

  const handleEditCircularPost = (post: JobCircularPost) => {
    setEditingCircularPostId(post.id);
    const ids = getCircularPostCategoryIds(post);
    setCircularPostCategoryIds(ids.length > 0 ? ids : [circularCategories[0]?.id || ""]);
    setCircularPostTitle(post.title || "");
    setCircularPostOrganization(post.organization || "");
    setCircularPostVacancies(post.vacancies || "");
    setCircularPostDeadline(post.deadline || "");
    setCircularPostFileType(post.fileType || detectCircularFileType(post.fileUrl || post.applyUrl));
    setCircularPostFileUrl(post.fileUrl || "");
    setCircularPostApplyUrl(post.applyUrl || "");
    setCircularPostDescription(post.description || "");
    setCircularPostActive(post.active !== false);
  };

  const handleToggleCircularPostActive = async (id: string) => {
    const target = circularPosts.find((p) => p.id === id);
    const nextActive = target ? target.active === false : true;
    const updated = circularPosts.map((p) =>
      p.id === id ? { ...p, active: nextActive } : p
    );
    setCircularPosts(updated);
    await toggleJobCircularPostInDb(id, nextActive);
    triggerNotification("success", "বিজ্ঞপ্তির স্ট্যাটাস আপডেট হয়েছে!");
  };

  const handleDeleteCircularPost = (id: string, title?: string) => {
    requestDeleteConfirmation({
      title: "চাকরির বিজ্ঞপ্তি ডিলেট সতর্কবার্তা",
      itemName: title || "চাকরির বিজ্ঞপ্তি",
      message: `আপনি কি নিশ্চিত যে ${title ? `"${title}" ` : "এই "}বিজ্ঞপ্তিটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const target = circularPosts.find((p) => p.id === id);
        const updated = circularPosts.filter((p) => p.id !== id);
        setCircularPosts(updated);
        setCircularTotalCount((prev) => Math.max(updated.length, prev - 1));
        if (target && Object.keys(circularCategoryCounts).length > 0) {
          setCircularCategoryCounts((prev) => {
            const next = { ...prev };
            getCircularPostCategoryIds(target).forEach((cid) => {
              if (next[cid]) next[cid] = Math.max(0, next[cid] - 1);
            });
            return next;
          });
        }
        await deleteJobCircularPostInDb(id);
        triggerNotification("success", "বিজ্ঞপ্তি ডিলিট করা হয়েছে।");
        if (editingCircularPostId === id) handleCancelCircularPostEdit();
      },
    });
  };

  const handleMoveCourseSubSubjectInList = async (courseIndex: number, subIndex: number, direction: "up" | "down") => {
    const course = coursesList[courseIndex];
    if (!course || !course.subSubjects) return;
    const targetSubIdx = direction === "up" ? subIndex - 1 : subIndex + 1;
    if (targetSubIdx < 0 || targetSubIdx >= course.subSubjects.length) return;
    const updatedSubs = [...course.subSubjects];
    const temp = updatedSubs[subIndex];
    updatedSubs[subIndex] = updatedSubs[targetSubIdx];
    updatedSubs[targetSubIdx] = temp;
    updatedSubs.forEach((s, i) => { s.serial = i + 1; });

    const newList = coursesList.map((c, idx) =>
      idx === courseIndex ? { ...c, subSubjects: updatedSubs } : c
    );
    setCoursesList(newList);
    if (editingCourseId === course.id) {
      setCourseFormSubSubjects(JSON.parse(JSON.stringify(updatedSubs)));
    }
    await saveCoursesToDb(newList);
    triggerNotification("success", "সাব-সাবজেক্টের সিরিয়াল আপডেট করা হয়েছে!");
  };

  const handleMovePrepSubSubjectInList = async (prepIndex: number, subIndex: number, direction: "up" | "down") => {
    const prep = prepSubjectsList[prepIndex];
    if (!prep || !prep.subSubjects) return;
    const targetSubIdx = direction === "up" ? subIndex - 1 : subIndex + 1;
    if (targetSubIdx < 0 || targetSubIdx >= prep.subSubjects.length) return;
    const updatedSubs = [...prep.subSubjects];
    const temp = updatedSubs[subIndex];
    updatedSubs[subIndex] = updatedSubs[targetSubIdx];
    updatedSubs[targetSubIdx] = temp;
    updatedSubs.forEach((s, i) => { s.serial = i + 1; });

    const newList = prepSubjectsList.map((p, idx) =>
      idx === prepIndex ? { ...p, subSubjects: updatedSubs } : p
    );
    setPrepSubjectsList(newList);
    if (editingPrepId === prep.id) {
      setPrepFormSubSubjects(JSON.parse(JSON.stringify(updatedSubs)));
    }
    await savePrepSubjectsToDb(newList);
    triggerNotification("success", "সাব-সাবজেক্টের সিরিয়াল আপডেট করা হয়েছে!");
  };

  const handleDeletePrepSubSubjectInList = (prepIndex: number, subIndex: number) => {
    const prep = prepSubjectsList[prepIndex];
    if (!prep || !prep.subSubjects) return;
    const subItem = prep.subSubjects[subIndex];
    if (!subItem) return;

    requestDeleteConfirmation({
      title: "সাব-সাবজেক্ট ডিলেট সতর্কবার্তা",
      itemName: `${prep.bnName || prep.name} → ${subItem.name}`,
      message: `আপনি কি নিশ্চিত যে "${prep.bnName || prep.name}" থেকে "${subItem.name}" সাব-সাবজেক্টটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updatedSubs = prep.subSubjects!
          .filter((_, i) => i !== subIndex)
          .map((s, i) => ({ ...s, serial: i + 1 }));

        const newList = prepSubjectsList.map((p, idx) =>
          idx === prepIndex ? { ...p, subSubjects: updatedSubs } : p
        );
        setPrepSubjectsList(newList);
        if (editingPrepId === prep.id) {
          setPrepFormSubSubjects(JSON.parse(JSON.stringify(updatedSubs)));
          setHasUnsavedPrepChanges(false);
        }
        await savePrepSubjectsToDb(newList);
        triggerNotification("success", "সাব-সাবজেক্ট স্থায়ীভাবে ডিলিট ও সার্ভারে সেভ করা হয়েছে!");
      },
    });
  };

  // Exam Paper Builder handlers
  const handleAddQuestionToPaper = (q: any) => {
    const normQ = normalizeQuestion(q);
    if (paperQuestions.some(item => item.id === normQ.id || (item.question || item.questionText) === normQ.question)) {
      triggerNotification("error", "এই প্রশ্নটি ইতিমধ্যেই সিলেক্ট করা হয়েছে।");
      return;
    }
    setPaperQuestions(prev => [...prev, normQ]);
    triggerNotification("success", "প্রশ্নটি প্রশ্নপত্রে যোগ করা হয়েছে।");
  };

  const handleSelectAllAvailableQuestions = () => {
    if (paperAvailableQuestions.length === 0) {
      triggerNotification("error", "যোগ করার জন্য কোনো প্রশ্ন লোড করা নেই! প্রথমে '🔍 প্রশ্ন লোড করুন' বাটনে ক্লিক করুন।");
      return;
    }
    const unadded = paperAvailableQuestions.filter(q => {
      const normQ = normalizeQuestion(q);
      return !paperQuestions.some(item => item.id === normQ.id || (item.question || item.questionText) === normQ.question);
    });
    if (unadded.length === 0) {
      triggerNotification("error", "প্রদর্শিত সবকয়টি প্রশ্ন ইতিমধ্যেই প্রশ্নপত্রে যুক্ত আছে।");
      return;
    }
    setPaperQuestions(prev => [...prev, ...unadded.map(normalizeQuestion)]);
    triggerNotification("success", `সবগুলো (${unadded.length} টি) প্রশ্ন এক ক্লিকে সফলভাবে যুক্ত করা হয়েছে!`);
  };

  const handleRemoveQuestionFromPaper = (index: number) => {
    const q = paperQuestions[index];
    const preview = String(q?.question || q?.questionText || "").replace(/<[^>]+>/g, "").slice(0, 70);
    requestDeleteConfirmation({
      title: "প্রশ্নপত্র থেকে প্রশ্ন সরান",
      itemName: preview ? `#${index + 1}: ${preview}` : `প্রশ্ন #${index + 1}`,
      message: "আপনি কি নিশ্চিত যে এই প্রশ্নটি প্রশ্নপত্রের তালিকা থেকে মুছে ফেলতে চান?",
      confirmLabel: "হ্যাঁ, সরান",
      onConfirm: () => {
        setPaperQuestions(prev => prev.filter((_, i) => i !== index));
      },
    });
  };

  const handleResetAllPaperQuestions = () => {
    if (paperQuestions.length === 0) return;
    const totalCount = paperQuestions.length;
    requestDeleteConfirmation({
      title: "সকল যুক্ত প্রশ্ন রিসেট সতর্কবার্তা",
      itemName: `মোট ${totalCount} টি যুক্ত প্রশ্ন`,
      message: "আপনি কি নিশ্চিত যে প্রশ্নপত্রে যুক্ত সকল প্রশ্ন একসাথে মুছে ফেলতে চান? ভুলে মুছে ফেললে পরবর্তী ৩০ সেকেন্ডের মধ্যে নিচ থেকে আনডু (Undo) করতে পারবেন।",
      confirmLabel: "হ্যাঁ, সব রিসেট করুন",
      onConfirm: () => {
        const snapshot = [...paperQuestions];
        setPaperQuestions([]);
        setPaperResetUndo({
          questions: snapshot,
          expiresAt: Date.now() + 30000,
        });
        setPaperResetUndoSeconds(30);
        triggerNotification("success", `${snapshot.length} টি প্রশ্ন রিসেট করা হয়েছে। ৩০ সেকেন্ডের মধ্যে নিচ থেকে আনডু করতে পারবেন।`);
      },
    });
  };

  const handleUndoResetPaperQuestions = () => {
    if (!paperResetUndo) return;
    const snapshot = paperResetUndo.questions;
    setPaperQuestions((prev) => {
      if (prev.length === 0) return snapshot;
      const snapshotKeys = new Set(
        snapshot.map((q) => String(q.id || q.question || q.questionText || ""))
      );
      const newlyAdded = prev.filter(
        (q) => !snapshotKeys.has(String(q.id || q.question || q.questionText || ""))
      );
      return [...snapshot, ...newlyAdded];
    });
    clearPaperResetUndo();
    triggerNotification("success", "রিসেট করা প্রশ্নগুলো সফলভাবে ফিরিয়ে আনা হয়েছে!");
  };

  const handleAutoFillQuestions = async () => {
    const needed = paperTargetCount - paperQuestions.length;
    if (needed <= 0) {
      triggerNotification("error", `প্রশ্নপত্র ইতিমধ্যেই ${paperQuestions.length} টি প্রশ্নে পূর্ণ!`);
      return;
    }

    setPaperLoadingQuestions(true);

    // Fetch candidate pool matching selected subjects
    const fullCandidates = await loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true);

    let candidates = fullCandidates.filter(q => 
      !paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText))
    );

    if (candidates.length < needed) {
      const extraLocal = QUIZ_QUESTIONS
        .map(q => normalizeQuestion(q))
        .filter(q => {
          if (isQuestionBankSubject(q.subject || q.subjectName)) return false;
          if (paperExamType !== "special" && (q.subject || q.subjectName) === "BCS Health Question") return false;
          if (!paperSearchSubjects.includes("All") && paperSearchSubjects.length > 0) {
            if (!matchesSubject(q.subject || q.subjectName || "", paperSearchSubjects)) return false;
          }
          const alreadyInPaper = paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText));
          const alreadyInCandidates = candidates.some(cq => cq.id === q.id || (cq.question || cq.questionText) === (q.question || q.questionText));
          return !alreadyInPaper && !alreadyInCandidates;
        });
      candidates = [...candidates, ...extraLocal];
    }

    if (candidates.length === 0) {
      setPaperLoadingQuestions(false);
      triggerNotification("error", "সিলেক্টেড বিষয় বা ফিল্টারে নতুন কোনো প্রশ্ন পাওয়া যায়নি। অন্য বিষয় সিলেক্ট করুন বা সার্চ পরিবর্তন করুন।");
      return;
    }

    const shuffled = [...candidates].sort(() => 0.5 - Math.random());
    const toAdd = shuffled.slice(0, needed);

    setPaperQuestions(prev => [...prev, ...toAdd]);
    setPaperLoadingQuestions(false);
    triggerNotification("success", `${toAdd.length} টি প্রশ্ন স্বয়ংক্রিয়ভাবে যোগ করা হয়েছে! (মোট: ${paperQuestions.length + toAdd.length}/${paperTargetCount})`);
  };

  const handlePublishExamPaper = async (e: React.FormEvent) => {
    e.preventDefault();

    if (paperCategoryType !== "weekly_model_test" && !paperTitle.trim()) {
      triggerNotification("error", "দয়া করে পরীক্ষার নাম প্রদান করুন।");
      return;
    }

    if (paperQuestions.length === 0) {
      triggerNotification("error", "দয়া করে অন্তত ১ টি প্রশ্ন প্রশ্নপত্রে যোগ করুন।");
      return;
    }

    const normalizedPaperQuestions = paperQuestions.map(q => normalizeQuestion(q));
    const totalSeconds = normalizedPaperQuestions.length * 36; // 36 seconds per question

    let finalStartDT: string | undefined = paperStartDateTime || undefined;
    let finalEndDT: string | undefined = paperEndDateTime || undefined;
    let finalStatus: "Live" | "Upcoming" | "Archive" = paperStatus === "Completed" ? "Archive" : paperStatus;

    if (finalStatus === "Archive") {
      // Respect explicit Archive selection even if dates are still current or future
      finalStatus = "Archive";
    } else if (finalStartDT && finalEndDT) {
      const now = new Date();
      const start = new Date(finalStartDT);
      const end = new Date(finalEndDT);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        if (now < start) {
          finalStatus = "Upcoming";
        } else if (now >= start && now <= end) {
          finalStatus = "Live";
        } else {
          finalStatus = "Archive";
        }
      }
    } else if (paperStatus === "Live" && !finalStartDT) {
      finalStartDT = getNowLocalDateTimeStr();
      finalEndDT = getTodayEndDateTimeStr();
      finalStatus = "Live";
    }

    let rawTargetCourse = paperCourse;
    let targetSubSubject = paperSubSubject;

    if (paperCategoryType === "weekly_model_test") {
      rawTargetCourse = "weekly_model_test";
      targetSubSubject = "";
    }

    const targetCourse = resolveAdminCourseId(paperCategoryType, rawTargetCourse);

    // Validation: সাবজেক্ট এর ভেতর যদি সাব সাবজেক্ট থাকে তাহলে ৩.১ বিষয় পেপার / সাব-ক্যাটাগরি সিলেক্ট করা বাধ্যতামূলক
    const availableSubs = getAdminSubOptions(paperCategoryType, targetCourse);

    if (availableSubs.length > 0) {
      if (!targetSubSubject || targetSubSubject === "none" || targetSubSubject === "all" || targetSubSubject === "All Subjects" || targetSubSubject.trim() === "") {
        triggerNotification("error", "এই বিষয়ের সাব-সাবজেক্ট রয়েছে। দয়া করে ৩.১ বিষয় পেপার / সাব-ক্যাটাগরি সিলেক্ট করুন (বাধ্যতামূলক)।");
        return;
      }
    } else {
      targetSubSubject = "";
    }

    const cleanSubSubject =
      targetSubSubject && targetSubSubject !== "all" && targetSubSubject !== "none" && targetSubSubject !== "All Subjects"
        ? targetSubSubject.trim()
        : "";

    const resolvedParentName = (() => {
      if (paperCategoryType === "weekly_model_test") {
        return "সাপ্তাহিক মডেল টেস্ট";
      }
      const matched = findAdminParentObject("our_course", targetCourse);
      return matched ? (matched.name || matched.title) : targetCourse;
    })();

    const toBnDigit = (n: number) => n.toString().replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]);
    const existingWeeklyCount = examPapers.filter(p => p.categoryType === "weekly_model_test").length;
    const autoWeeklyTitle = `সাপ্তাহিক মডেল টেস্ট - ${toBnDigit(existingWeeklyCount + 1)}`;
    const finalTitle = paperCategoryType === "weekly_model_test"
      ? (paperTitle.trim() || autoWeeklyTitle)
      : paperTitle.trim();
    const finalExamType = paperCategoryType === "weekly_model_test" ? "weekly" : paperExamType;

    const existingPaper = editingPaperId ? examPapers.find(p => p.id === editingPaperId) : null;
    const nowIso = new Date().toISOString();
    const savedFilterSubjects = paperSearchSubjects.includes("All")
      ? ["All"]
      : paperSearchSubjects.filter((s) => s && s !== "All");

    const newPaper: ExamPaper = {
      id: editingPaperId || `exam-${Date.now()}`,
      title: finalTitle,
      course: targetCourse,
      subSubject: cleanSubSubject,
      categoryType: paperCategoryType,
      examType: finalExamType,
      subject: paperCategoryType === "weekly_model_test"
        ? "সাপ্তাহিক মডেল টেস্ট"
        : (cleanSubSubject || resolvedParentName || ""),
      questionCount: normalizedPaperQuestions.length,
      timePerQuestionSeconds: 36,
      totalDurationSeconds: totalSeconds,
      totalMarks: normalizedPaperQuestions.length,
      examNumber: paperExamNumber.trim(),
      topic: paperTopic.trim(),
      examDate: paperDate.trim() || (finalStartDT ? formatDisplayDate(finalStartDT) : "Fri, Jul 31, 2026"),
      startDateTime: finalStartDT,
      endDateTime: finalEndDT,
      status: finalStatus,
      questions: normalizedPaperQuestions,
      filterSubjects: savedFilterSubjects,
      createdAt: existingPaper?.createdAt || nowIso,
      updatedAt: nowIso
    };

    clearPaperResetUndo();
    const success = await saveExamPaperToDb(newPaper);

    if (success) {
      triggerNotification("success", editingPaperId ? "প্রশ্ন পত্র সফলভাবে আপডেট করা হয়েছে!" : "প্রশ্ন পত্র সফলভাবে পাবলিশ করা হয়েছে!");
      resetExamPaperForm();
    } else {
      triggerNotification("error", "প্রশ্ন পত্র লোকাল সেভ হয়েছে কিন্তু সার্ভারে সেভ করতে সমস্যা হয়েছে।");
    }
  };

  const handleEditExamPaper = async (paper: ExamPaper) => {
    if (isPrepHubPaper(paper)) {
      handleEditPrepPaper(paper);
      return;
    }
    if (isQuestionBankPaper(paper)) {
      handleEditQbPaper(paper);
      return;
    }

    clearPaperResetUndo();
    setPaperHasFetched(false);
    setPaperAvailableQuestions([]);
    setEditingPaperId(paper.id);
    setPaperTitle(paper.title);
    const cleanedEditSub =
      paper.subSubject && paper.subSubject !== "none" && paper.subSubject !== "all" && paper.subSubject !== "All Subjects"
        ? paper.subSubject.trim()
        : "";

    let targetCategory: "our_course" | "weekly_model_test" = "our_course";
    if (paper.categoryType === "weekly_model_test") {
      targetCategory = "weekly_model_test";
      setPaperCategoryType("weekly_model_test");
    } else {
      targetCategory = "our_course";
      setPaperCategoryType("our_course");
      const resolvedCourse = resolveAdminCourseId("our_course", paper.course);
      setPaperCourse(resolvedCourse);
      setPaperSubSubject(resolveAdminSubOptionId("our_course", resolvedCourse, cleanedEditSub));
    }

    setPaperExamType(paper.examType);
    setPaperSubject(paper.subject && paper.subject !== "All Subjects" ? paper.subject : "");
    setPaperExamNumber(paper.examNumber || "");
    setPaperTopic(paper.topic || "");
    
    // Parse preserved exam paper dates properly
    const resolvedStartDT = toDateTimeLocalInput(paper.startDateTime || paper.examDate || paper.createdAt, getNowLocalDateTimeStr());
    const resolvedEndDT = toDateTimeLocalInput(paper.endDateTime, getTodayEndDateTimeStr());
    const resolvedDateStr = paper.examDate || formatDisplayDate(resolvedStartDT);
    
    // Resolve computed actual status based on dates
    const resolvedStatus = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
      ? "Archive"
      : getExamStatus({
          ...paper,
          startDateTime: resolvedStartDT,
          endDateTime: resolvedEndDT
        });

    setPaperDate(resolvedDateStr);
    setPaperStartDateTime(resolvedStartDT);
    setPaperEndDateTime(resolvedEndDT);
    setPaperStatus(resolvedStatus);
    setActiveTab("exam_papers");

    scrollToAdminSection(examPaperBuilderRef);

    if (Array.isArray(paper.questions) && paper.questions.length > 0) {
      setPaperTargetCount(paper.questionCount || paper.questions.length || 10);
      setPaperQuestions(paper.questions);
      setPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, targetCategory));
    } else {
      if (Array.isArray(paper.filterSubjects)) {
        setPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, targetCategory));
      }
      setPaperLoadingQuestions(true);
      setPaperQuestions([]);
      try {
        const fullPaper = await fetchExamPaperById(paper.id);
        if (fullPaper && Array.isArray(fullPaper.questions) && fullPaper.questions.length > 0) {
          setPaperQuestions(fullPaper.questions);
          setPaperTargetCount(fullPaper.questionCount || fullPaper.questions.length || 10);
          setPaperSearchSubjects(resolveFilterSubjectsForEdit(fullPaper, targetCategory));
          paper.questions = fullPaper.questions;
          if (Array.isArray(fullPaper.filterSubjects)) {
            paper.filterSubjects = fullPaper.filterSubjects;
          }
        } else {
          setPaperTargetCount(paper.questionCount || 10);
          setPaperSearchSubjects(resolveFilterSubjectsForEdit(fullPaper || paper, targetCategory));
        }
      } catch (err) {
        console.error("Error loading exam paper questions for edit:", err);
        setPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, targetCategory));
      } finally {
        setPaperLoadingQuestions(false);
      }
    }
  };

  const handleViewExamPaperDetails = async (paper: ExamPaper) => {
    setViewingExamPaper(paper);

    if (!paper.questions || paper.questions.length === 0) {
      try {
        const fullPaper = await fetchExamPaperById(paper.id);
        if (fullPaper) {
          setViewingExamPaper(fullPaper);
          paper.questions = fullPaper.questions;
        }
      } catch (err) {
        console.error("Error fetching full exam paper for view:", err);
      }
    }
  };

  const handleDeleteExamPaper = (id: string, title?: string) => {
    requestDeleteConfirmation({
      title: "প্রশ্নপত্র ডিলেট সতর্কবার্তা",
      itemName: title || "প্রশ্নপত্র",
      message: `আপনি কি নিশ্চিত যে ${title ? `"${title}" ` : "এই "}প্রশ্ন পত্রটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        await deleteExamPaperFromDb(id);
        triggerNotification("success", "প্রশ্ন পত্র ডিলেট করা হয়েছে।");
      },
    });
  };

  const handleToggleArchiveExamPaper = async (paper: ExamPaper) => {
    const isArchived = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived";
    const now = new Date();
    const endDt = paper.endDateTime ? new Date(paper.endDateTime) : null;
    const isEndExpired = !endDt || isNaN(endDt.getTime()) || endDt <= now;

    const nowLocal = getNowLocalDateTimeStr();
    const todayEnd = getTodayEndDateTimeStr();

    const updatedPaper: ExamPaper = {
      ...paper,
      status: isArchived ? "Live" : "Archive",
      ...(isArchived && isEndExpired
        ? {
            startDateTime: nowLocal,
            endDateTime: todayEnd,
            examDate: formatDisplayDate(nowLocal),
          }
        : {}),
    };
    await saveExamPaperToDb(updatedPaper);
    triggerNotification("success", isArchived ? "প্রশ্নপত্রটি পুনরায় লাইভ করা হয়েছে!" : "প্রশ্নপত্রটি আর্কাইভে পাঠানো হয়েছে!");
  };

  // ==========================================
  // DEDICATED QUESTION BANK (প্রশ্ন ব্যাংক) HELPERS & HANDLERS (INDEPENDENT OF PRO FEATURE)
  // ==========================================
  const qbSubSubjectsList = useMemo(() => {
    return [...qbSubjectsList].sort((a, b) => (a.serial || 999) - (b.serial || 999));
  }, [qbSubjectsList]);

  useEffect(() => {
    if (!qbSubSubject && qbSubSubjectsList.length > 0) {
      setQbSubSubject(qbSubSubjectsList[0].name);
    }
  }, [qbSubSubjectsList, qbSubSubject]);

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

  const resetQbForm = () => {
    setQbEditingPaperId(null);
    setQbTitle("");
    setQbSubSubject(qbSubSubjectsList[0]?.name || "");
    setQbYear(new Date().getFullYear());
    setQbMonth("January");
    setQbDurationMinutes(60);
    setQbTopic("");
    setQbQuestions([]);
    setQbSearchSubjects(["All"]);
    setQbBulkJsonText("");
    setQbBulkJsonOpen(false);
  };

  const handleEditQbSubSubject = (sub: SubCategoryItem) => {
    setQbEditingSubId(sub.id);
    setQbNewSubName(sub.name);
    setQbNewSubDesc(sub.sub || "");
  };

  const handleCancelEditQbSubSubject = () => {
    setQbEditingSubId(null);
    setQbNewSubName("");
    setQbNewSubDesc("");
  };

  const handleAddQbSubSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = qbNewSubName.trim();
    const cleanDesc = qbNewSubDesc.trim();
    if (!cleanName) {
      triggerNotification("error", "সাবজেক্টের নাম লিখুন (যেমন: বিসিএস প্রশ্নব্যাংক / প্রাইমারি প্রশ্নব্যাংক)।");
      return;
    }

    const currentSubs = [...qbSubSubjectsList];

    if (qbEditingSubId) {
      const targetIdx = currentSubs.findIndex((s) => s.id === qbEditingSubId);
      if (targetIdx < 0) {
        setQbEditingSubId(null);
        return;
      }

      const duplicate = currentSubs.some(
        (s) => s.id !== qbEditingSubId && s.name?.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (duplicate) {
        triggerNotification("error", `"${cleanName}" সাবজেক্টটি ইতিমধ্যেই যুক্ত আছে।`);
        return;
      }

      const oldName = currentSubs[targetIdx].name;
      const mergedQbAliases = mergeSubSubjectAliases(
        currentSubs[targetIdx].aliases,
        oldName,
        cleanName
      );
      const updatedList = currentSubs.map((s, idx) =>
        idx === targetIdx
          ? {
              ...s,
              name: cleanName,
              sub: cleanDesc,
              ...(mergedQbAliases.length > 0 ? { aliases: mergedQbAliases } : {}),
            }
          : s
      );

      setQbSubjectsList(updatedList);
      await saveQbSubjectsToDb(updatedList);

      // Keep existing Question Bank papers linked if subject was renamed
      if (oldName && oldName.trim().toLowerCase() !== cleanName.toLowerCase()) {
        const affectedPapers = questionBankPapers.filter(
          (p) => (p.subSubject || "").trim().toLowerCase() === oldName.trim().toLowerCase()
        );
        for (const p of affectedPapers) {
          const full = (!p.questions || p.questions.length === 0) ? await fetchExamPaperById(p.id) : p;
          const sourcePaper = full || p;
          await saveExamPaperToDb({
            ...sourcePaper,
            subSubject: cleanName,
            subject: cleanName,
          });
        }
        if (qbSubSubject.trim().toLowerCase() === oldName.trim().toLowerCase()) {
          setQbSubSubject(cleanName);
        }
        if (qbFilterSub.trim().toLowerCase() === oldName.trim().toLowerCase()) {
          setQbFilterSub(cleanName);
        }
      }

      setQbEditingSubId(null);
      setQbNewSubName("");
      setQbNewSubDesc("");
      triggerNotification("success", `"${cleanName}" সাবজেক্টটি সফলভাবে আপডেট হয়েছে!`);
      return;
    }

    if (currentSubs.some((s) => s.name?.trim().toLowerCase() === cleanName.toLowerCase())) {
      triggerNotification("error", `"${cleanName}" সাবজেক্টটি ইতিমধ্যেই যুক্ত আছে।`);
      return;
    }

    const newSub: SubCategoryItem = {
      id: `qb_sub_${Date.now()}`,
      name: cleanName,
      sub: cleanDesc,
      serial: currentSubs.length + 1,
      subCategories2: []
    };

    const updatedList = [...currentSubs, newSub].map((s, idx) => ({ ...s, serial: idx + 1 }));
    setQbSubjectsList(updatedList);
    await saveQbSubjectsToDb(updatedList);
    setQbSubSubject(cleanName);
    setQbNewSubName("");
    setQbNewSubDesc("");
    triggerNotification("success", `"${cleanName}" প্রশ্ন ব্যাংকের সাবজেক্ট হিসেবে যুক্ত হয়েছে!`);
  };

  const handleMoveQbSubjectSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= qbSubSubjectsList.length) return;

    const newList = [...qbSubSubjectsList];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;

    const reindexed = newList.map((s, i) => ({ ...s, serial: i + 1 }));
    setQbSubjectsList(reindexed);
    await saveQbSubjectsToDb(reindexed);
    triggerNotification("success", "প্রশ্ন ব্যাংকের সাবজেক্ট সিরিয়াল আপডেট হয়েছে!");
  };

  const handleDeleteQbSubSubject = (subIdOrName: string, displayName?: string) => {
    const label = displayName || subIdOrName;
    requestDeleteConfirmation({
      title: "প্রশ্ন ব্যাংকের সাবজেক্ট ডিলেট",
      itemName: label,
      message: `আপনি কি নিশ্চিত যে "${label}" সাবজেক্টটি প্রশ্ন ব্যাংক থেকে স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updatedSubs = qbSubSubjectsList
          .filter((s) => s.id !== subIdOrName && s.name !== subIdOrName)
          .map((s, idx) => ({ ...s, serial: idx + 1 }));

        setQbSubjectsList(updatedSubs);
        await saveQbSubjectsToDb(updatedSubs);
        if (qbEditingSubId === subIdOrName) {
          handleCancelEditQbSubSubject();
        }
        if (qbSubSubject === subIdOrName || qbSubSubject === displayName) {
          setQbSubSubject(updatedSubs[0]?.name || "");
        }
        if (qbFilterSub === displayName || qbFilterSub === subIdOrName) {
          setQbFilterSub("all");
        }
        triggerNotification("success", "সাবজেক্ট ডিলিট করা হয়েছে।");
      },
    });
  };

  // Load MCQs across ALL subjects (including আউটডেটেড) for Question Bank papers
  const loadQbQuestionsFromDb = async (
    overrideQuery?: string,
    _overrideForceRefresh: boolean = false,
    overrideCount?: number,
    overrideSubjects?: string[]
  ): Promise<Question[]> => {
    const targetQuery = overrideQuery !== undefined ? overrideQuery : qbSearchQuery;
    const targetCount = overrideCount !== undefined ? overrideCount : qbTargetCount;
    const targetSubjects = overrideSubjects !== undefined ? overrideSubjects : qbSearchSubjects;
    const cleanQuery = targetQuery.trim();
    const isAllSubjects = !targetSubjects || targetSubjects.length === 0 || targetSubjects.includes("All");

    setQbLoadingQuestions(true);
    let fetchedList: Question[] = [];

    try {
      const supabase = getSupabase();
      if (supabase) {
        const buildQbQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(2000);

          if (!isAllSubjects) {
            const allVariants: string[] = [];
            targetSubjects.forEach((s) => {
              allVariants.push(...getSubjectVariants(s));
            });
            if (allVariants.length > 0) {
              query = query.in("subjectName", Array.from(new Set(allVariants)));
            }
          }
          return query;
        };

        let { data, error } = await buildQbQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildQbQuery(QUESTIONS_SELECT_BASE));
        }

        if (!error && Array.isArray(data) && data.length > 0) {
          fetchedList = data.map((q) => normalizeQuestion(q));
        }
      }
    } catch (err) {
      console.warn("Could not load Question Bank MCQs from Supabase:", err);
    }

    const combinedMap = new Map<string, Question>();
    fetchedList.forEach((q) => {
      const key = (q.question || q.questionText || "").trim();
      if (key && !combinedMap.has(key)) {
        combinedMap.set(key, q);
      }
    });

    if (typeof window !== "undefined") {
      try {
        const cachedMock = localStorage.getItem("job_master_admin_questions");
        if (cachedMock) {
          const parsed = JSON.parse(cachedMock);
          if (Array.isArray(parsed)) {
            parsed.forEach((raw: unknown) => {
              const q = normalizeQuestion(raw);
              const key = (q.question || q.questionText || "").trim();
              if (key && !combinedMap.has(key)) {
                combinedMap.set(key, q);
              }
            });
          }
        }
      } catch {}
    }

    QUIZ_QUESTIONS.forEach((raw) => {
      const q = normalizeQuestion(raw);
      const key = (q.question || q.questionText || "").trim();
      if (key && !combinedMap.has(key)) {
        combinedMap.set(key, q);
      }
    });

    let pool = Array.from(combinedMap.values());
    if (!isAllSubjects) {
      pool = pool.filter((q) => matchesSubject(q.subject || q.subjectName || "", targetSubjects));
    }
    if (cleanQuery.length > 0) {
      pool = filterAndRankQuestions(pool, cleanQuery);
    }

    const displaySlice = pool.slice(0, targetCount);

    setQbAvailableQuestions(displaySlice);
    setQbHasFetched(true);
    setQbLoadingQuestions(false);
    return pool;
  };

  const toggleQbSearchSubject = (sub: string) => {
    let next: string[] = [];
    if (sub === "All") {
      next = ["All"];
    } else {
      const prev = qbSearchSubjects.filter((s) => s !== "All");
      if (prev.includes(sub)) {
        next = prev.filter((s) => s !== sub);
      } else {
        next = [...prev, sub];
      }
      if (next.length === 0) {
        next = ["All"];
      }
    }
    setQbSearchSubjects(next);
    loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, next);
  };

  useEffect(() => {
    if (!qbHasFetched && !qbSearchQuery.trim()) return;
    const timer = setTimeout(() => {
      loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, qbSearchSubjects);
    }, 350);
    return () => clearTimeout(timer);
  }, [qbSearchQuery]);

  const handleAddQuestionToQbPaper = (q: Question) => {
    const normQ = normalizeQuestion(q);
    if (qbQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question)) {
      triggerNotification("error", "এই প্রশ্নটি ইতিমধ্যেই সিলেক্ট করা হয়েছে।");
      return;
    }
    setQbQuestions((prev) => [...prev, normQ]);
  };

  const handleQbSelectAllAvailable = () => {
    if (qbAvailableQuestions.length === 0) {
      triggerNotification("error", "যোগ করার জন্য কোনো প্রশ্ন লোড করা নেই! প্রথমে '🔍 প্রশ্ন লোড করুন' ক্লিক করুন।");
      return;
    }
    const unadded = qbAvailableQuestions.filter((q) => {
      const normQ = normalizeQuestion(q);
      return !qbQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question);
    });
    if (unadded.length === 0) {
      triggerNotification("error", "প্রদর্শিত সবকয়টি প্রশ্ন ইতিমধ্যেই যুক্ত আছে।");
      return;
    }
    setQbQuestions((prev) => [...prev, ...unadded.map(normalizeQuestion)]);
    triggerNotification("success", `${unadded.length} টি প্রশ্ন এক ক্লিকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
  };

  const handleQbAutoFillQuestions = async () => {
    const needed = qbTargetCount - qbQuestions.length;
    if (needed <= 0) {
      triggerNotification("error", `প্রশ্নপত্র ইতিমধ্যেই ${qbQuestions.length} টি প্রশ্নে পূর্ণ!`);
      return;
    }
    const pool = await loadQbQuestionsFromDb(qbSearchQuery, true, Math.max(qbTargetCount, 500), qbSearchSubjects);
    const candidates = pool.filter(
      (q) => !qbQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText))
    );
    if (candidates.length === 0) {
      triggerNotification("error", "সিলেক্টেড সাবজেক্টে নতুন কোনো প্রশ্ন পাওয়া যায়নি।");
      return;
    }
    const shuffled = [...candidates].sort(() => 0.5 - Math.random()).slice(0, needed);
    setQbQuestions((prev) => [...prev, ...shuffled]);
    triggerNotification("success", `${shuffled.length} টি প্রশ্ন স্বয়ংক্রিয়ভাবে প্রশ্নপত্রে যোগ করা হয়েছে!`);
  };

  const handleQbBulkJsonImport = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      triggerNotification("error", "দয়া করে প্রশ্নগুলোর JSON ডাটা পেস্ট করুন অথবা JSON ফাইল আপলোড করুন।");
      return;
    }
    try {
      const parsed = JSON.parse(trimmed);
      const rawArray = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.questions)
        ? parsed.questions
        : null;
      if (!rawArray || rawArray.length === 0) {
        triggerNotification("error", "সঠিক JSON অ্যারে পাওয়া যায়নি। কমপক্ষে ১টি প্রশ্ন থাকতে হবে।");
        return;
      }
      const imported: Question[] = [];
      for (const item of rawArray) {
        if (!item || typeof item !== "object") continue;
        const norm = normalizeQuestion(item);
        if (!norm.subject || norm.subject === "General") {
          norm.subject = QUESTION_BANK_SUBJECT;
          norm.subjectName = QUESTION_BANK_SUBJECT;
        }
        if (!norm.question && !norm.questionText) continue;
        if (!Array.isArray(norm.options) || norm.options.length < 2) continue;
        const alreadyInPaper = qbQuestions.some(
          (pq) => (pq.question || pq.questionText) === norm.question
        );
        const alreadyInImport = imported.some(
          (iq) => (iq.question || iq.questionText) === norm.question
        );
        if (!alreadyInPaper && !alreadyInImport) {
          imported.push(norm);
        }
      }
      if (imported.length === 0) {
        triggerNotification("error", "কোনো নতুন বৈধ প্রশ্ন পাওয়া যায়নি (সবগুলো হয়তো ডুপ্লিকেট বা ফরম্যাট ভুল)।");
        return;
      }
      setQbQuestions((prev) => [...prev, ...imported]);
      setQbBulkJsonText("");
      setQbBulkJsonOpen(false);
      triggerNotification("success", `✅ ${imported.length} টি প্রশ্ন JSON থেকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
    } catch {
      triggerNotification("error", "JSON ফরম্যাট সঠিক নয়! কমা, ব্র্যাকেট ও কোটেশন চেক করুন।");
    }
  };

  const handleSaveQbPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qbTitle.trim()) {
      triggerNotification("error", "দয়া করে প্রশ্নপত্রের শিরোনাম লিখুন (যেমন: ৫০ তম বিসিএস প্রিলিমিনারি টেস্ট)।");
      return;
    }
    if (qbSubSubjectsList.length > 0 && !qbSubSubject.trim()) {
      triggerNotification("error", "দয়া করে একটি সাব-সাবজেক্ট সিলেক্ট করুন।");
      return;
    }
    if (qbQuestions.length === 0) {
      triggerNotification("error", "দয়া করে অন্তত ১টি প্রশ্ন প্রশ্নপত্রে যোগ করুন।");
      return;
    }
    const cleanYear = Number(qbYear) || new Date().getFullYear();
    const cleanDurationMins = Math.max(1, Number(qbDurationMinutes) || 60);
    const normalizedQs = qbQuestions.map((q) => normalizeQuestion(q));
    const totalSeconds = cleanDurationMins * 60;
    const perQuestionSecs = Math.max(1, Math.round(totalSeconds / normalizedQs.length));

    const monthIndex = qbMonth ? QB_MONTH_NAMES.findIndex((m) => m === qbMonth) + 1 : 0;
    const monthStr = String(monthIndex > 0 ? monthIndex : 1).padStart(2, "0");
    const displayDate = formatQuestionBankDisplayDate(cleanYear, qbMonth || undefined);
    const existingOriginal = qbEditingPaperId
      ? examPapers.find((p) => p.id === qbEditingPaperId)
      : undefined;

    const qbPaper: ExamPaper = {
      id: qbEditingPaperId || `qb-${Date.now()}`,
      title: qbTitle.trim(),
      course: "question_bank",
      subSubject: qbSubSubject.trim(),
      categoryType: "question_bank",
      examType: "model_test",
      subject: qbSubSubject.trim() || "প্রশ্ন ব্যাংক",
      questionCount: normalizedQs.length,
      timePerQuestionSeconds: perQuestionSecs,
      totalDurationSeconds: totalSeconds,
      totalMarks: normalizedQs.length,
      topic: qbTopic.trim(),
      examDate: displayDate,
      startDateTime: `${cleanYear}-${monthStr}-01T00:00`,
      endDateTime: "2099-12-31T23:59",
      status: "Live",
      questions: normalizedQs,
      createdAt: existingOriginal?.createdAt || new Date().toISOString()
    };

    setQbSavingPaper(true);
    const ok = await saveExamPaperToDb(qbPaper);
    setQbSavingPaper(false);

    if (ok) {
      triggerNotification(
        "success",
        qbEditingPaperId
          ? "প্রশ্ন ব্যাংকের প্রশ্নপত্র সফলভাবে আপডেট করা হয়েছে!"
          : "প্রশ্ন ব্যাংকে নতুন প্রশ্নপত্র সফলভাবে যুক্ত করা হয়েছে!"
      );
      resetQbForm();
    } else {
      triggerNotification("error", "লোকাল সেভ হয়েছে, কিন্তু সার্ভারে সেভ করতে সমস্যা হয়েছে।");
    }
  };

  const handleEditQbPaper = async (paper: ExamPaper) => {
    setQbEditingPaperId(paper.id);
    setQbTitle(paper.title);
    setQbSubSubject(paper.subSubject || qbSubSubjectsList[0]?.name || "");
    const dateInfo = parseQuestionBankDateInfo(paper);
    setQbYear(dateInfo.year || new Date().getFullYear());
    setQbMonth(dateInfo.month >= 1 && dateInfo.month <= 12 ? QB_MONTH_NAMES[dateInfo.month - 1] : "");
    const mins = Math.max(1, Math.round((paper.totalDurationSeconds || (paper.questionCount || 10) * 36) / 60));
    setQbDurationMinutes(mins);
    setQbTopic(paper.topic || "");
    setActiveTab("question_bank");

    scrollToAdminSection(qbBuilderRef);

    if (Array.isArray(paper.questions) && paper.questions.length > 0) {
      setQbQuestions(paper.questions.map((q) => normalizeQuestion(q)));
      setQbTargetCount(Math.max(paper.questions.length, 50));
    } else {
      setQbLoadingQuestions(true);
      setQbQuestions([]);
      try {
        const fullPaper = await fetchExamPaperById(paper.id, true);
        if (fullPaper && Array.isArray(fullPaper.questions)) {
          setQbQuestions(fullPaper.questions.map((q) => normalizeQuestion(q)));
          setQbTargetCount(Math.max(fullPaper.questions.length, 50));
        }
      } catch (err) {
        console.error("Failed loading QB paper questions for edit:", err);
      } finally {
        setQbLoadingQuestions(false);
      }
    }
  };

  // ==========================================
  // DEDICATED PREPARATION HUB PAPER HANDLERS
  // ==========================================
  useEffect(() => {
    const resolvedPrep = resolveAdminCourseId("prep_hub", paperPrepSubjectId);
    if (resolvedPrep !== paperPrepSubjectId) {
      setPaperPrepSubjectId(resolvedPrep);
    }
    const opts = getAdminSubOptions("prep_hub", resolvedPrep);
    if (opts.length > 0 && !opts.some((o) => o.id === paperPrepSubSubject)) {
      setPaperPrepSubSubject(resolveAdminSubOptionId("prep_hub", resolvedPrep, paperPrepSubSubject));
    } else if (opts.length === 0 && paperPrepSubSubject !== "") {
      setPaperPrepSubSubject("");
    }
  }, [prepSubjectsList]);

  const resetPrepPaperForm = () => {
    setPrepPaperEditingId(null);
    setPrepPaperTitle("");
    setPrepPaperTopic("");
    const defaultPrepId = resolveAdminCourseId("prep_hub", paperPrepSubjectId || prepSubjectsList[0]?.id || "");
    setPaperPrepSubjectId(defaultPrepId);
    setPaperPrepSubSubject(resolveAdminSubOptionId("prep_hub", defaultPrepId, ""));
    setPrepPaperQuestions([]);
    setPrepPaperTargetCount(20);
    setPrepPaperSearchQuery("");
    setPrepPaperSearchSubjects([]);
    setPrepPaperAvailableQuestions([]);
    setPrepPaperHasFetched(false);
    setPrepPaperBulkJsonText("");
    setPrepPaperBulkJsonOpen(false);
  };

  const loadPrepPaperQuestionsFromDb = async (
    overrideSubjects?: string[],
    overrideQuery?: string,
    overrideCount?: number
  ): Promise<Question[]> => {
    const targetSubjects = overrideSubjects !== undefined ? overrideSubjects : prepPaperSearchSubjects;
    const targetQuery = overrideQuery !== undefined ? overrideQuery : prepPaperSearchQuery;
    const targetCount = overrideCount !== undefined ? overrideCount : prepPaperTargetCount;
    const cleanQuery = targetQuery.trim();
    const isAllSubjects = !targetSubjects || targetSubjects.length === 0 || targetSubjects.includes("All");

    setPrepPaperLoadingQuestions(true);
    let fetchedList: Question[] = [];

    try {
      const supabase = getSupabase();
      if (supabase) {
        const buildQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(1500);

          if (!isAllSubjects) {
            const allVariants: string[] = [];
            targetSubjects.forEach((s) => {
              if (!isQuestionBankSubject(s)) {
                allVariants.push(...getSubjectVariants(s));
              }
            });
            if (allVariants.length > 0) {
              query = query.in("subjectName", Array.from(new Set(allVariants)));
            }
          } else {
            query = query
              .not("subjectName", "ilike", "%আউটডেটেড%")
              .not("subjectName", "ilike", "%outdated%")
              .not("subjectName", "ilike", "%question bank%")
              .not("subjectName", "ilike", "%question_bank%")
              .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
              .not("subjectName", "ilike", "%প্রশ্নব্যাংক%");
          }
          return query;
        };

        let { data, error } = await buildQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildQuery(QUESTIONS_SELECT_BASE));
        }
        if (!error && Array.isArray(data) && data.length > 0) {
          fetchedList = data.map((q) => normalizeQuestion(q));
        }
      }
    } catch (err) {
      console.warn("Could not load Prep Hub MCQs from Supabase:", err);
    }

    const combinedMap = new Map<string, Question>();
    fetchedList.forEach((q) => {
      const norm = normalizeQuestion(q);
      const key = String(norm.id || norm.question);
      if (key) combinedMap.set(key, norm);
    });
    QUIZ_QUESTIONS.forEach((raw) => {
      const norm = normalizeQuestion(raw);
      const key = String(norm.id || norm.question);
      if (key && !combinedMap.has(key)) combinedMap.set(key, norm);
    });

    let merged = Array.from(combinedMap.values()).filter(
      (q) => !isQuestionBankSubject(q.subject || q.subjectName) && (q.subject || q.subjectName) !== "BCS Health Question"
    );

    if (!isAllSubjects) {
      merged = merged.filter((q) => matchesSubject(q.subject || q.subjectName || "", targetSubjects));
    }
    if (cleanQuery.length > 0) {
      merged = filterAndRankQuestions(merged, cleanQuery);
    }

    const displayList =
      cleanQuery.length > 0
        ? merged.slice(0, targetCount)
        : [...merged].sort(() => 0.5 - Math.random()).slice(0, targetCount);

    setPrepPaperAvailableQuestions(displayList);
    setPrepPaperHasFetched(true);
    setPrepPaperLoadingQuestions(false);
    return merged;
  };

  const togglePrepPaperSearchSubject = (sub: string) => {
    let next: string[] = [];
    if (sub === "All") {
      next = ["All"];
    } else {
      const prev = prepPaperSearchSubjects.filter((s) => s !== "All");
      next = prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub];
    }
    setPrepPaperSearchSubjects(next);
    loadPrepPaperQuestionsFromDb(next, prepPaperSearchQuery, prepPaperTargetCount);
  };

  useEffect(() => {
    if (!prepPaperHasFetched && !prepPaperSearchQuery.trim()) return;
    const timer = setTimeout(() => {
      loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount);
    }, 350);
    return () => clearTimeout(timer);
  }, [prepPaperSearchQuery]);

  const handleAddQuestionToPrepPaper = (q: Question) => {
    const normQ = normalizeQuestion(q);
    if (prepPaperQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question)) {
      triggerNotification("error", "এই প্রশ্নটি ইতিমধ্যেই সিলেক্ট করা হয়েছে।");
      return;
    }
    setPrepPaperQuestions((prev) => [...prev, normQ]);
  };

  const handlePrepPaperSelectAllAvailable = () => {
    if (prepPaperAvailableQuestions.length === 0) {
      triggerNotification("error", "যোগ করার জন্য কোনো প্রশ্ন লোড করা নেই! প্রথমে '🔍 প্রশ্ন লোড করুন' ক্লিক করুন।");
      return;
    }
    const unadded = prepPaperAvailableQuestions.filter((q) => {
      const normQ = normalizeQuestion(q);
      return !prepPaperQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question);
    });
    if (unadded.length === 0) {
      triggerNotification("error", "প্রদর্শিত সবকয়টি প্রশ্ন ইতিমধ্যেই যুক্ত আছে।");
      return;
    }
    setPrepPaperQuestions((prev) => [...prev, ...unadded.map(normalizeQuestion)]);
    triggerNotification("success", `${unadded.length} টি প্রশ্ন এক ক্লিকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
  };

  const handlePrepPaperAutoFill = async () => {
    const needed = prepPaperTargetCount - prepPaperQuestions.length;
    if (needed <= 0) {
      triggerNotification("error", `প্রশ্নপত্র ইতিমধ্যেই ${prepPaperQuestions.length} টি প্রশ্নে পূর্ণ!`);
      return;
    }
    const pool = await loadPrepPaperQuestionsFromDb(
      prepPaperSearchSubjects,
      prepPaperSearchQuery,
      Math.max(prepPaperTargetCount, 300)
    );
    const candidates = pool.filter(
      (q) => !prepPaperQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText))
    );
    if (candidates.length === 0) {
      triggerNotification("error", "সিলেক্টেড সাবজেক্টে নতুন কোনো প্রশ্ন পাওয়া যায়নি।");
      return;
    }
    const shuffled = [...candidates].sort(() => 0.5 - Math.random()).slice(0, needed);
    setPrepPaperQuestions((prev) => [...prev, ...shuffled]);
    triggerNotification("success", `${shuffled.length} টি প্রশ্ন স্বয়ংক্রিয়ভাবে প্রশ্নপত্রে যোগ করা হয়েছে!`);
  };

  const handlePrepPaperBulkJsonImport = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      triggerNotification("error", "দয়া করে প্রশ্নগুলোর JSON ডাটা পেস্ট করুন অথবা JSON ফাইল আপলোড করুন।");
      return;
    }
    try {
      const parsed = JSON.parse(trimmed);
      const rawArray = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.questions)
        ? parsed.questions
        : null;
      if (!rawArray || rawArray.length === 0) {
        triggerNotification("error", "সঠিক JSON অ্যারে পাওয়া যায়নি। কমপক্ষে ১টি প্রশ্ন থাকতে হবে।");
        return;
      }
      const imported: Question[] = [];
      for (const item of rawArray) {
        if (!item || typeof item !== "object") continue;
        const norm = normalizeQuestion(item);
        if (!norm.question && !norm.questionText) continue;
        if (!Array.isArray(norm.options) || norm.options.length < 2) continue;
        const alreadyInPaper = prepPaperQuestions.some(
          (pq) => (pq.question || pq.questionText) === norm.question
        );
        const alreadyInImport = imported.some(
          (iq) => (iq.question || iq.questionText) === norm.question
        );
        if (!alreadyInPaper && !alreadyInImport) {
          imported.push(norm);
        }
      }
      if (imported.length === 0) {
        triggerNotification("error", "কোনো নতুন বৈধ প্রশ্ন পাওয়া যায়নি (সবগুলো হয়তো ডুপ্লিকেট বা ফরম্যাট ভুল)।");
        return;
      }
      setPrepPaperQuestions((prev) => [...prev, ...imported]);
      setPrepPaperBulkJsonText("");
      setPrepPaperBulkJsonOpen(false);
      triggerNotification("success", `✅ ${imported.length} টি প্রশ্ন JSON থেকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
    } catch {
      triggerNotification("error", "JSON ফরম্যাট সঠিক নয়! কমা, ব্র্যাকেট ও কোটেশন চেক করুন।");
    }
  };

  const handleSavePrepPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prepPaperTitle.trim()) {
      triggerNotification("error", "দয়া করে প্রশ্নপত্রের শিরোনাম লিখুন।");
      return;
    }
    if (prepPaperQuestions.length === 0) {
      triggerNotification("error", "দয়া করে অন্তত ১টি প্রশ্ন প্রশ্নপত্রে যোগ করুন।");
      return;
    }

    const targetCourse = resolveAdminCourseId("prep_hub", paperPrepSubjectId);
    const availableSubs = getAdminSubOptions("prep_hub", targetCourse);
    let targetSubSubject = paperPrepSubSubject;

    if (availableSubs.length > 0) {
      if (!targetSubSubject || targetSubSubject === "none" || targetSubSubject === "all" || targetSubSubject === "All Subjects" || targetSubSubject.trim() === "") {
        triggerNotification("error", "এই বিষয়ের সাব-সাবজেক্ট রয়েছে। দয়া করে সাব-ক্যাটাগরি সিলেক্ট করুন।");
        return;
      }
    } else {
      targetSubSubject = "";
    }

    const cleanSubSubject =
      targetSubSubject && targetSubSubject !== "all" && targetSubSubject !== "none" && targetSubSubject !== "All Subjects"
        ? targetSubSubject.trim()
        : "";
    const matchedParent = findAdminParentObject("prep_hub", targetCourse);
    const resolvedParentName = matchedParent ? (matchedParent.bnName || matchedParent.name) : targetCourse;

    const normalizedQs = prepPaperQuestions.map((q) => normalizeQuestion(q));
    const totalSeconds = normalizedQs.length * 36;
    const existingOriginal = prepPaperEditingId
      ? examPapers.find((p) => p.id === prepPaperEditingId)
      : undefined;
    const nowIso = new Date().toISOString();

    const prepPaper: ExamPaper = {
      id: prepPaperEditingId || `prep-paper-${Date.now()}`,
      title: prepPaperTitle.trim(),
      course: targetCourse,
      subSubject: cleanSubSubject,
      categoryType: "prep_hub",
      examType: "subject",
      subject: cleanSubSubject || resolvedParentName || "",
      questionCount: normalizedQs.length,
      timePerQuestionSeconds: 36,
      totalDurationSeconds: totalSeconds,
      totalMarks: normalizedQs.length,
      topic: prepPaperTopic.trim(),
      examDate: "",
      startDateTime: undefined,
      endDateTime: undefined,
      status: "Live",
      questions: normalizedQs,
      filterSubjects: prepPaperSearchSubjects.filter((s) => s && s !== "All"),
      createdAt: existingOriginal?.createdAt || nowIso,
      updatedAt: nowIso
    };

    setPrepPaperSaving(true);
    const ok = await saveExamPaperToDb(prepPaper);
    setPrepPaperSaving(false);

    if (ok) {
      triggerNotification(
        "success",
        prepPaperEditingId
          ? "প্রিপারেশন হাবের প্রশ্নপত্র সফলভাবে আপডেট করা হয়েছে!"
          : "প্রিপারেশন হাবে নতুন প্রশ্নপত্র সফলভাবে যুক্ত করা হয়েছে!"
      );
      resetPrepPaperForm();
    } else {
      triggerNotification("error", "লোকাল সেভ হয়েছে, কিন্তু সার্ভারে সেভ করতে সমস্যা হয়েছে।");
    }
  };

  const handleEditPrepPaper = async (paper: ExamPaper) => {
    setPrepPaperEditingId(paper.id);
    setPrepPaperTitle(paper.title);
    setPrepPaperTopic(paper.topic || "");
    const cleanedEditSub =
      paper.subSubject && paper.subSubject !== "none" && paper.subSubject !== "all" && paper.subSubject !== "All Subjects"
        ? paper.subSubject.trim()
        : "";
    const resolvedPrep = resolveAdminCourseId("prep_hub", paper.course);
    setPaperPrepSubjectId(resolvedPrep);
    setPaperPrepSubSubject(resolveAdminSubOptionId("prep_hub", resolvedPrep, cleanedEditSub));
    setPrepPaperHasFetched(false);
    setPrepPaperAvailableQuestions([]);
    setActiveTab("prep_hub");
    scrollToAdminSection(prepBuilderRef);

    if (Array.isArray(paper.questions) && paper.questions.length > 0) {
      setPrepPaperQuestions(paper.questions.map((q) => normalizeQuestion(q)));
      setPrepPaperTargetCount(Math.max(paper.questions.length, 20));
      setPrepPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, "prep_hub"));
    } else {
      setPrepPaperLoadingQuestions(true);
      setPrepPaperQuestions([]);
      try {
        const fullPaper = await fetchExamPaperById(paper.id, true);
        if (fullPaper && Array.isArray(fullPaper.questions)) {
          setPrepPaperQuestions(fullPaper.questions.map((q) => normalizeQuestion(q)));
          setPrepPaperTargetCount(Math.max(fullPaper.questions.length, 20));
          setPrepPaperSearchSubjects(resolveFilterSubjectsForEdit(fullPaper, "prep_hub"));
        }
      } catch (err) {
        console.error("Failed loading Prep Hub paper questions for edit:", err);
      } finally {
        setPrepPaperLoadingQuestions(false);
      }
    }
  };

  // Sync users and offers updates
  const saveUsers = (updatedUsers: AdminUser[]) => {
    setUsers(updatedUsers);
    localStorage.setItem("job_master_admin_users", JSON.stringify(updatedUsers));
  };

  const saveOffers = (updatedOffers: AdminOffer[]) => {
    setOffers(updatedOffers);
    localStorage.setItem("job_master_admin_offers", JSON.stringify(updatedOffers));
  };

  // Helper to show brief toast notifications
  const triggerNotification = (type: "success" | "error", message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // -------------------------------------------------------------
  // SUPABASE ASYNC CRUD HANDLERS WITH ZERO-EGRESS SMART CACHE
  // -------------------------------------------------------------

  // Optimistic In-Memory & LocalStorage Counts Updater (0ms latency, 0 Bytes server egress)
  const updateOptimisticSubjectCounts = (
    action: "add" | "delete" | "update",
    payload: { subject?: string; oldSubject?: string; newSubject?: string }
  ) => {
    setSubjectWiseCounts((prev) => {
      const updated: Record<string, number> = { ...prev };
      ALL_ADMIN_MCQ_SUBJECTS.forEach((sub) => {
        if (updated[sub] === undefined) updated[sub] = 0;
      });

      if (action === "add" && payload.subject) {
        const sub = isQuestionBankSubject(payload.subject) ? QUESTION_BANK_SUBJECT : payload.subject;
        updated[sub] = (updated[sub] || 0) + 1;
        setTotalQuestionsCount((t) => t + 1);
      } else if (action === "delete" && payload.subject) {
        const sub = isQuestionBankSubject(payload.subject) ? QUESTION_BANK_SUBJECT : payload.subject;
        updated[sub] = Math.max(0, (updated[sub] || 0) - 1);
        setTotalQuestionsCount((t) => Math.max(0, t - 1));
      } else if (action === "update" && payload.oldSubject && payload.newSubject) {
        const oldSub = isQuestionBankSubject(payload.oldSubject) ? QUESTION_BANK_SUBJECT : payload.oldSubject;
        const newSub = isQuestionBankSubject(payload.newSubject) ? QUESTION_BANK_SUBJECT : payload.newSubject;
        if (oldSub !== newSub) {
          updated[oldSub] = Math.max(0, (updated[oldSub] || 0) - 1);
          updated[newSub] = (updated[newSub] || 0) + 1;
        }
      }

      const total = Object.values(updated).reduce((a, b) => a + b, 0);
      const cacheData = { counts: updated, total, timestamp: Date.now() };
      subjectCountsCacheRef.current = cacheData;
      setSubjectCountsLastUpdated(Date.now());

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(SUBJECT_COUNTS_CACHE_KEY, JSON.stringify(cacheData));
        } catch {}
      }

      return updated;
    });
  };

  // Fetch Subject-wise Question Counts with SWR & Deduping
  const fetchSubjectWiseCounts = async (forceRefresh: boolean = false) => {
    const now = Date.now();

    // 1. Check in-memory cache if not forcing refresh
    if (!forceRefresh && subjectCountsCacheRef.current) {
      if (now - subjectCountsCacheRef.current.timestamp < SUBJECT_COUNTS_TTL) {
        setSubjectWiseCounts(subjectCountsCacheRef.current.counts);
        setSubjectCountsLastUpdated(subjectCountsCacheRef.current.timestamp);
        return subjectCountsCacheRef.current.counts;
      }
    }

    // 2. Check localStorage cache if memory ref is empty
    if (!forceRefresh && typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(SUBJECT_COUNTS_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.counts && (now - (parsed.timestamp || 0) < SUBJECT_COUNTS_TTL)) {
            subjectCountsCacheRef.current = parsed;
            setSubjectWiseCounts(parsed.counts);
            setSubjectCountsLastUpdated(parsed.timestamp);
            return parsed.counts;
          }
        }
      } catch {}
    }

    // 3. Request Deduplication: if a request is already running, return its promise
    if (subjectCountsPromiseRef.current) {
      return subjectCountsPromiseRef.current;
    }

    // 4. Dispatch lightweight network request
    const promise = (async () => {
      setLoadingSubjectCounts(true);
      try {
        const supabase = getSupabase();
        if (supabase) {
          // Paginate in 1,000-row chunks because PostgREST caps unpaginated selects at 1,000 rows
          const pageSize = 1000;
          const maxPages = 100;
          const allRows: { subjectName?: string | null; subject_name?: string | null }[] = [];
          let fetchError: any = null;

          for (let page = 0; page < maxPages; page++) {
            const from = page * pageSize;
            const to = from + pageSize - 1;
            const { data: batch, error } = await supabase
              .from("questions")
              .select("subjectName")
              .order("id", { ascending: true })
              .range(from, to);

            if (error) {
              fetchError = error;
              break;
            }
            if (!batch || batch.length === 0) break;

            allRows.push(...batch);
            if (batch.length < pageSize) break;
          }

          if (!fetchError) {
            const counts: Record<string, number> = {};
            ALL_ADMIN_MCQ_SUBJECTS.forEach((sub) => {
              counts[sub] = 0;
            });

            const normalizeSubject = (val: string) =>
              val.replace(/\s+/g, " ").replace(/\s+\)/g, ")").trim().toLowerCase();

            allRows.forEach((row: any) => {
              const rawSub = (row.subjectName || row.subject_name || "Other").trim();
              const normalizedRaw = normalizeSubject(rawSub);
              const matched = isQuestionBankSubject(rawSub)
                ? QUESTION_BANK_SUBJECT
                : ALL_ADMIN_MCQ_SUBJECTS.find(
                    (s) =>
                      s.trim().toLowerCase() === rawSub.toLowerCase() ||
                      normalizeSubject(s) === normalizedRaw
                  );
              const key = matched || rawSub;
              counts[key] = (counts[key] || 0) + 1;
            });

            const total = allRows.length;
            const updatedAt = Date.now();
            const cacheData = { counts, total, timestamp: updatedAt };

            subjectCountsCacheRef.current = cacheData;
            setSubjectWiseCounts(counts);
            setSubjectCountsLastUpdated(updatedAt);
            if (totalQuestionsCount === 0 && total > 0) {
              setTotalQuestionsCount(total);
            }

            if (typeof window !== "undefined") {
              try {
                localStorage.setItem(SUBJECT_COUNTS_CACHE_KEY, JSON.stringify(cacheData));
              } catch {}
            }

            return counts;
          }
        }
      } catch (e) {
        console.warn("Could not fetch subject counts from Supabase:", e);
      } finally {
        setLoadingSubjectCounts(false);
        subjectCountsPromiseRef.current = null;
      }

      // Fallback: calculate from cached local questions or QUIZ_QUESTIONS
      const counts: Record<string, number> = {};
      ALL_ADMIN_MCQ_SUBJECTS.forEach((sub) => {
        counts[sub] = 0;
      });

      let pool: any[] = [];
      const cachedMock = typeof window !== "undefined" ? localStorage.getItem("job_master_admin_questions") : null;
      if (cachedMock) {
        try {
          pool = JSON.parse(cachedMock);
        } catch {}
      }
      if (!pool || pool.length === 0) {
        pool = questions && questions.length > 0 ? questions : QUIZ_QUESTIONS;
      }

      pool.forEach((q: any) => {
        const rawSub = (q.subjectName || q.subject || "Other").trim();
        const matched = isQuestionBankSubject(rawSub)
          ? QUESTION_BANK_SUBJECT
          : ALL_ADMIN_MCQ_SUBJECTS.find(s => s.trim().toLowerCase() === rawSub.toLowerCase());
        const key = matched || rawSub;
        counts[key] = (counts[key] || 0) + 1;
      });

      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      const cacheData = { counts, total, timestamp: Date.now() };
      subjectCountsCacheRef.current = cacheData;
      setSubjectWiseCounts(counts);
      setSubjectCountsLastUpdated(Date.now());

      return counts;
    })();

    subjectCountsPromiseRef.current = promise;
    return promise;
  };

  // Reusable Subject-wise Question Count Widget for Desktop and Mobile
  const renderSubjectWiseCounts = (isMobileView: boolean = false) => {
    const totalInMap = Object.values(subjectWiseCounts).reduce((a, b) => a + b, 0);
    const displayTotal =
      totalInMap > 0
        ? totalInMap
        : selectedSubjectFilter === "All" && !searchQuery.trim()
        ? totalQuestionsCount
        : 0;
    const allSubjects = Array.from(
      new Set([
        ...ALL_ADMIN_MCQ_SUBJECTS,
        ...Object.keys(subjectWiseCounts).filter((k) => !isQuestionBankSubject(k) || k === QUESTION_BANK_SUBJECT)
      ])
    ).sort((a, b) => (subjectWiseCounts[b] || 0) - (subjectWiseCounts[a] || 0));

    // Calculate time elapsed since last cache
    const formattedLastUpdated = subjectCountsLastUpdated
      ? (() => {
          const diffSec = Math.floor((Date.now() - subjectCountsLastUpdated) / 1000);
          if (diffSec < 60) return "এইমাত্র সিঙ্কড";
          const diffMin = Math.floor(diffSec / 60);
          if (diffMin < 60) return `${diffMin} মিনিট আগে`;
          return `${Math.floor(diffMin / 60)} ঘণ্টা আগে`;
        })()
      : "ক্যাশড";

    return (
      <div className={`bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4 ${
        isMobileView ? "bg-white/95 border-slate-200/90 shadow-sm mt-3" : ""
      }`}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0 border border-blue-100/80">
              <Layers className="w-4 h-4 stroke-[2.5px]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                  সার্ভারে বিষয়ভিত্তিক প্রশ্ন সংখ্যা
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[9px] font-extrabold border border-emerald-200/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  ০ egress ক্যাশ
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold">
                প্রতিটি বিষয়ে মোট সংরক্ষিত প্রশ্নের লাইভ পরিসংখ্যান • {formattedLastUpdated}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-gradient-to-r from-blue-600/10 to-amber-500/10 text-[#129AE8] font-black text-xs rounded-xl border border-[#129AE8]/20 whitespace-nowrap">
              মোট: {displayTotal} টি
            </span>
            <button
              type="button"
              onClick={() => fetchSubjectWiseCounts(true)}
              disabled={loadingSubjectCounts}
              className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-[#129AE8] rounded-xl transition-all cursor-pointer border border-slate-100 hover:border-blue-200 active:scale-95"
              title="তাজা ডাটার জন্য রিফ্রেশ করুন (সাধারণত স্মার্ট ক্যাশে সংরক্ষিত থাকে যাতে সার্ভার ব্যান্ডউইথ সাশ্রয় হয়)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingSubjectCounts ? "animate-spin text-[#129AE8]" : ""}`} />
            </button>
          </div>
        </div>

        {/* Grid of Subject Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
          {allSubjects.map((sub) => {
            const count = subjectWiseCounts[sub] || 0;
            const meta = SUBJECT_BN_MAP[sub] || { bn: sub };
            const percentage = displayTotal > 0 ? Math.round((count / displayTotal) * 100) : 0;
            const isSelected = selectedSubjectFilter === sub;

            return (
              <div
                key={sub}
                onClick={() => {
                  const nextFilter = selectedSubjectFilter === sub ? "All" : sub;
                  setSelectedSubjectFilter(nextFilter);
                  loadQuestionsFromDb(displayLimit, nextFilter, searchQuery);
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer select-none group relative ${
                  isSelected
                    ? "bg-blue-50/80 border-[#129AE8] ring-2 ring-[#129AE8]/25 shadow-xs"
                    : "bg-slate-50/70 hover:bg-white hover:border-blue-200/80 border-slate-100 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs text-slate-800 group-hover:text-[#129AE8] transition-colors truncate">
                        {meta.bn}
                      </span>
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#129AE8] shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold block truncate">
                      {sub}
                    </span>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className={`inline-block px-2.5 py-1 text-xs font-black rounded-xl border ${
                      count > 0
                        ? "bg-white text-[#129AE8] border-blue-200 shadow-xs"
                        : "bg-slate-100/90 text-slate-400 border-slate-200"
                    }`}>
                      {count} টি
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-400 to-[#129AE8] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(count > 0 ? 6 : 0, percentage))}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 shrink-0">
                    {percentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Info / Filter Reset */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-bold">
          <span>💡 বিষয়ে ক্লিক করে ফিল্টার করুন</span>
          {selectedSubjectFilter !== "All" && (
            <button
              type="button"
              onClick={() => {
                setSelectedSubjectFilter("All");
                loadQuestionsFromDb(displayLimit, "All", searchQuery);
              }}
              className="text-[#129AE8] hover:underline font-extrabold cursor-pointer"
            >
              ফিল্টার মুছুন (সব দেখুন)
            </button>
          )}
        </div>
      </div>
    );
  };

  const loadQuestionsFromDb = async (
    overrideLimit?: number,
    overrideSubject?: string,
    overrideSearch?: string,
    overrideForceRefresh: boolean = false
  ) => {
    const limitVal = overrideLimit !== undefined ? overrideLimit : displayLimit;
    const subjectVal = overrideSubject !== undefined ? overrideSubject : selectedSubjectFilter;
    const searchVal = overrideSearch !== undefined ? overrideSearch : searchQuery;
    const cleanSearch = searchVal.trim();
    const isSearching = cleanSearch.length > 0;

    const cacheKey = `${limitVal}_${subjectVal}_${normalizeSearchText(cleanSearch)}`;

    if (!overrideForceRefresh && questionsCacheRef.current.has(cacheKey)) {
      const cached = questionsCacheRef.current.get(cacheKey)!;
      setQuestions(cached.questions);
      setTotalQuestionsCount(cached.totalCount);
      return;
    }

    try {
      setDbLoading(true);
      setDbError(null);
      const supabase = getSupabase();
      
      if (supabase) {
        // 1. Exact count query for dashboard and stats without downloading table body
        let countQuery = supabase
          .from("questions")
          .select("id", { count: "exact", head: true });

        if (subjectVal && subjectVal !== "All") {
          const variants = getSubjectVariants(subjectVal);
          if (variants.length === 1) {
            countQuery = countQuery.eq("subjectName", variants[0]);
          } else if (variants.length > 1) {
            countQuery = countQuery.in("subjectName", variants);
          }
        }

        const { count, error: countErr } = await countQuery;

        let currentTotal = count || 0;
        if (!countErr && count !== null && count !== undefined) {
          setTotalQuestionsCount(count);
        }

        // 2. Server query: if searching, fetch a generous candidate batch (up to 500) to allow full math KaTeX normalization
        const fetchLimit = isSearching ? 500 : limitVal;
        const buildAdminListQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(fetchLimit);

          if (subjectVal && subjectVal !== "All") {
            const variants = getSubjectVariants(subjectVal);
            if (variants.length === 1) {
              query = query.eq("subjectName", variants[0]);
            } else if (variants.length > 1) {
              query = query.in("subjectName", variants);
            }
          }
          return query;
        };

        let { data, error } = await buildAdminListQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildAdminListQuery(QUESTIONS_SELECT_BASE));
        }

        if (error) {
          console.warn("Could not load from 'questions' table. Fallback to mock state.", error);
          setDbError("Supabase 'questions' table not found or query failed.");
          
          const cachedMock = localStorage.getItem("job_master_admin_questions");
          let pool: any[] = [];
          if (cachedMock) {
            try {
              pool = JSON.parse(cachedMock).map((item: any) => normalizeQuestion(item));
            } catch {
              pool = QUIZ_QUESTIONS.map(item => normalizeQuestion(item));
            }
          } else {
            pool = QUIZ_QUESTIONS.map(item => normalizeQuestion(item));
          }

          if (subjectVal && subjectVal !== "All") {
            pool = pool.filter((q: any) => matchesSubject(q.subjectName || q.subject || "", [subjectVal]));
          }
          if (isSearching) {
            pool = filterAndRankQuestions(pool, cleanSearch);
          }
          const sliced = pool.slice(0, limitVal);
          setQuestions(sliced);
          setTotalQuestionsCount(pool.length);
          questionsCacheRef.current.set(cacheKey, { questions: sliced, totalCount: pool.length });
        } else if (data) {
          let normalized = data.map(item => normalizeQuestion(item));
          if (subjectVal && subjectVal !== "All") {
            normalized = normalized.filter((q: any) => matchesSubject(q.subjectName || q.subject || "", [subjectVal]));
          }
          if (isSearching) {
            normalized = filterAndRankQuestions(normalized, cleanSearch);
          }
          const sliced = isSearching ? normalized.slice(0, limitVal) : normalized;
          setQuestions(sliced);
          const finalCount = isSearching ? normalized.length : (currentTotal || normalized.length);
          setTotalQuestionsCount(finalCount);
          questionsCacheRef.current.set(cacheKey, { questions: sliced, totalCount: finalCount });
          if (subjectVal === "All" && !isSearching && normalized.length > 0) {
            localStorage.setItem("job_master_admin_questions", JSON.stringify(normalized));
          }
        }
      }
    } catch (err: any) {
      console.error("Error connecting to Supabase:", err);
      setDbError(err.message || "Unknown error connecting to Supabase");
    } finally {
      setDbLoading(false);
    }
  };

  // Debounced Effect to handle initial load (only when authenticated), limit changes, subject filter changes, and search query typing
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [displayLimit, selectedSubjectFilter, searchQuery, isAuthenticated]);

  // Handle Add Question to Supabase
  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQImg = normalizeMediaValue(newQuestionImage);
    const cleanOptImgs = normalizeOptionImages(newOptionImages, newOptions.length);
    const cleanExpImg = normalizeMediaValue(newExplanationImage);

    if (!newQuestionText.trim() && !cleanQImg) {
      triggerNotification("error", "দয়া করে প্রশ্নের মূল টেক্সট অথবা চিত্র/SVG প্রদান করুন।");
      return;
    }

    // Check options (each option needs either text OR image/SVG)
    if (newOptions.some((opt, idx) => !opt.trim() && !cleanOptImgs[idx])) {
      triggerNotification("error", "দয়া করে সবকয়টি অপশনের টেক্সট অথবা চিত্র/SVG প্রদান করুন।");
      return;
    }

    const hasAnyMedia = Boolean(cleanQImg || cleanExpImg || hasAnyOptionImages(cleanOptImgs));

    try {
      setDbLoading(true);
      const supabase = getSupabase();

      const payload: any = {
        subjectName: newSubjectName,
        questionText: newQuestionText.trim(),
        options: newOptions.map((o) => o.trim()),
        correctOptionIndex: correctOptionIdx,
        explanation: newExplanation.trim() || null
      };

      if (hasAnyMedia) {
        if (cleanQImg) payload.questionImage = cleanQImg;
        if (hasAnyOptionImages(cleanOptImgs)) payload.optionImages = cleanOptImgs;
        if (cleanExpImg) payload.explanationImage = cleanExpImg;
      }

      const { error } = await supabase
        .from("questions")
        .insert([payload])
        .select();

      if (error) {
        if (hasAnyMedia && isMissingMediaColumnError(error)) {
          triggerNotification(
            "error",
            "ইমেজ/SVG সংরক্ষণের জন্য Supabase এ নতুন কলাম যোগ করতে হবে। অনুগ্রহ করে SQL কোডটি রান করুন।"
          );
          return;
        }
        throw error;
      }

      triggerNotification("success", "নতুন প্রশ্ন সফলভাবে Supabase ডেটাবেজে যুক্ত করা হয়েছে!");
      
      // Reset form fields
      setNewQuestionText("");
      setNewQuestionImage("");
      setNewOptions(["", "", "", ""]);
      setNewOptionImages(["", "", "", ""]);
      setCorrectOptionIdx(0);
      setNewExplanation("");
      setNewExplanationImage("");

      // Optimistic instant subject count update (0ms, 0 bytes egress)
      updateOptimisticSubjectCounts("add", { subject: newSubjectName });

      // Clear cache and reload database list
      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
    } catch (err: any) {
      console.error("Error creating question in Supabase:", err);
      // Fallback local operation if database not synced yet
      const nextId = questions.length > 0 ? Math.max(...questions.map(q => Number(q.id) || 0)) + 1 : 1;
      const fallbackQuestion = {
        id: nextId,
        subjectName: newSubjectName,
        questionText: newQuestionText.trim(),
        options: newOptions.map((o) => o.trim()),
        correctOptionIndex: correctOptionIdx,
        explanation: newExplanation.trim() || null,
        questionImage: cleanQImg,
        optionImages: hasAnyOptionImages(cleanOptImgs) ? cleanOptImgs : null,
        explanationImage: cleanExpImg,
        created_at: new Date().toISOString()
      };
      const updated = [fallbackQuestion, ...questions];
      setQuestions(updated);
      localStorage.setItem("job_master_admin_questions", JSON.stringify(updated));
      updateOptimisticSubjectCounts("add", { subject: newSubjectName });
      triggerNotification("success", `প্রশ্ন #${nextId} সফলভাবে লোকাল মেমোরিতে সেভ হয়েছে (লোকাল ফলব্যাক)!`);

      // Reset form fields
      setNewQuestionText("");
      setNewQuestionImage("");
      setNewOptions(["", "", "", ""]);
      setNewOptionImages(["", "", "", ""]);
      setCorrectOptionIdx(0);
      setNewExplanation("");
      setNewExplanationImage("");
    } finally {
      setDbLoading(false);
    }
  };

  // Handle Edit click: populates modal state
  const handleEditClick = (q: any) => {
    setEditingQuestion(q);
    const rawEditSub = q.subjectName || q.subject_name || "Bangla Literature";
    setEditSubjectName(isQuestionBankSubject(rawEditSub) ? QUESTION_BANK_SUBJECT : rawEditSub);
    setEditQuestionText(q.questionText || q.question_text || q.question || "");
    
    let opts = ["", "", "", ""];
    const rawOpts = q.options || q.choices || q.answers || q.option_list;
    if (Array.isArray(rawOpts)) {
      opts = rawOpts.map(String);
    }
    setEditOptions(opts);

    const media = extractQuestionMediaFields(q, opts.length);
    setEditQuestionImage(media.questionImage || "");
    setEditOptionImages([0, 1, 2, 3].map((i) => media.optionImages[i] || ""));
    setEditExplanationImage(media.explanationImage || "");

    const correctIdxVal = q.correctOptionIndex !== undefined ? q.correctOptionIndex : (q.correct_option_index !== undefined ? q.correct_option_index : (q.correctIndex !== undefined ? q.correctIndex : 0));
    setEditCorrectOptionIdx(Number(correctIdxVal));
    setEditExplanation(q.explanation || "");
  };

  // Handle Update Question on Supabase
  const handleUpdateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;

    const cleanQImg = normalizeMediaValue(editQuestionImage);
    const cleanOptImgs = normalizeOptionImages(editOptionImages, editOptions.length);
    const cleanExpImg = normalizeMediaValue(editExplanationImage);

    if (!editQuestionText.trim() && !cleanQImg) {
      triggerNotification("error", "দয়া করে প্রশ্নের মূল টেক্সট অথবা চিত্র/SVG লিখুন।");
      return;
    }
    if (editOptions.some((opt, idx) => !opt.trim() && !cleanOptImgs[idx])) {
      triggerNotification("error", "দয়া করে সবকয়টি অপশনের টেক্সট অথবা চিত্র/SVG প্রদান করুন।");
      return;
    }

    const previousSubject = editingQuestion.subjectName || editingQuestion.subject_name || "Bangla Literature";
    const hasAnyMedia = Boolean(cleanQImg || cleanExpImg || hasAnyOptionImages(cleanOptImgs));
    const hadMediaCols =
      editingQuestion &&
      ("questionImage" in editingQuestion ||
        "optionImages" in editingQuestion ||
        "explanationImage" in editingQuestion);

    try {
      setDbLoading(true);
      const supabase = getSupabase();

      // Dynamically map payload properties to prevent sending non-existent columns to Supabase
      const payload: any = {};
      
      const setFieldIfInModel = (standardKey: string, fallbacks: string[], val: any) => {
        let matchedKey = standardKey;
        for (const key of [standardKey, ...fallbacks]) {
          if (editingQuestion && key in editingQuestion) {
            matchedKey = key;
          }
        }
        payload[matchedKey] = val;
      };

      setFieldIfInModel("subjectName", ["subject_name"], editSubjectName);
      setFieldIfInModel("questionText", ["question_text", "question", "text"], editQuestionText.trim());
      setFieldIfInModel("options", ["choices", "answers", "option_list"], editOptions.map((o) => o.trim()));
      setFieldIfInModel("correctOptionIndex", ["correct_option_index", "correctIndex", "correct_index"], editCorrectOptionIdx);
      
      // Explanation field
      let explanationKey = "explanation";
      if (editingQuestion) {
        if ("explanation" in editingQuestion) explanationKey = "explanation";
        else if ("explanation_text" in editingQuestion) explanationKey = "explanation_text";
      }
      payload[explanationKey] = editExplanation.trim() || null;

      if (hasAnyMedia || hadMediaCols) {
        payload.questionImage = cleanQImg;
        payload.optionImages = hasAnyOptionImages(cleanOptImgs) ? cleanOptImgs : [];
        payload.explanationImage = cleanExpImg;
      }

      const { error } = await supabase
        .from("questions")
        .update(payload)
        .eq("id", editingQuestion.id);

      if (error) {
        if (hasAnyMedia && isMissingMediaColumnError(error)) {
          triggerNotification(
            "error",
            "ইমেজ/SVG আপডেট করার জন্য Supabase এ নতুন কলাম যোগ করতে হবে। অনুগ্রহ করে SQL কোডটি রান করুন।"
          );
          return;
        }
        throw error;
      }

      triggerNotification("success", "প্রশ্নটি সফলভাবে Supabase ডেটাবেজে আপডেট করা হয়েছে!");
      
      // Optimistic subject counts update (0ms, 0 bytes egress)
      updateOptimisticSubjectCounts("update", { oldSubject: previousSubject, newSubject: editSubjectName });

      setEditingQuestion(null);
      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
    } catch (err: any) {
      console.error("Error updating question in Supabase:", err);
      // Fallback local update
      const updated = questions.map(q => {
        if (q.id === editingQuestion.id) {
          return {
            ...q,
            subjectName: editSubjectName,
            questionText: editQuestionText.trim(),
            options: editOptions.map((o) => o.trim()),
            correctOptionIndex: editCorrectOptionIdx,
            explanation: editExplanation.trim() || null,
            questionImage: cleanQImg,
            optionImages: hasAnyOptionImages(cleanOptImgs) ? cleanOptImgs : null,
            explanationImage: cleanExpImg,
          };
        }
        return q;
      });
      setQuestions(updated);
      localStorage.setItem("job_master_admin_questions", JSON.stringify(updated));
      updateOptimisticSubjectCounts("update", { oldSubject: previousSubject, newSubject: editSubjectName });
      triggerNotification("success", "প্রশ্নটি লোকাল মেমোরিতে সফলভাবে আপডেট হয়েছে!");
      setEditingQuestion(null);
    } finally {
      setDbLoading(false);
    }
  };

  // Handle Delete Question from Supabase
  const handleDeleteQuestion = async (id: string | number) => {
    const targetQ = questions.find(q => String(q.id) === String(id));
    const targetSubject = targetQ?.subjectName || targetQ?.subject_name || targetQ?.subject;

    try {
      setDbLoading(true);
      const supabase = getSupabase();

      const { error } = await supabase
        .from("questions")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      triggerNotification("success", "প্রশ্নটি সফলভাবে Supabase থেকে ডিলিট করা হয়েছে!");
      
      // Optimistic subject count decrement (0ms, 0 bytes egress)
      if (targetSubject) {
        updateOptimisticSubjectCounts("delete", { subject: targetSubject });
      }

      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
    } catch (err: any) {
      console.error("Error deleting question from Supabase:", err);
      // Fallback local delete
      const updated = questions.filter(q => q.id !== id);
      setQuestions(updated);
      localStorage.setItem("job_master_admin_questions", JSON.stringify(updated));
      if (targetSubject) {
        updateOptimisticSubjectCounts("delete", { subject: targetSubject });
      }
      triggerNotification("success", "প্রশ্নটি লোকাল মেমোরি থেকে মুছে ফেলা হয়েছে।");
    } finally {
      setDbLoading(false);
    }
  };

  // Seeding Database Helper
  const handleSeedDatabase = () => {
    requestDeleteConfirmation({
      title: "ডেমো প্রশ্ন সিড সতর্কবার্তা",
      itemName: "৩১টি প্রাক-সংজ্ঞায়িত ডেমো প্রশ্ন",
      message: "আপনি কি নিশ্চিত যে আপনি ৩১টি প্রাক-সংজ্ঞায়িত ডেমো প্রশ্ন Supabase ডেটাবেজে সিড করতে চান?",
      confirmLabel: "হ্যাঁ, সিড করুন",
      onConfirm: async () => {
        try {
          setDbLoading(true);
          const supabase = getSupabase();

      const payloads = QUIZ_QUESTIONS.map((q, idx) => {
        const subIndex = idx % SUBJECTS.length;
        return {
          subjectName: SUBJECTS[subIndex],
          questionText: q.question,
          options: q.options,
          correctOptionIndex: q.correctIndex,
          explanation: `এটি ${SUBJECTS[subIndex]} বিষয়ের একটি অত্যন্ত গুরুত্বপূর্ণ প্রশ্ন যা বিগত বছরগুলোতে প্রতিযোগিতামূলক পরীক্ষায় এসেছে।`
        };
      });

      const { error } = await supabase
        .from("questions")
        .insert(payloads);

      if (error) {
        throw error;
      }

      triggerNotification("success", "৩১টি ডেমো প্রশ্ন সফলভাবে Supabase-এ সিড করা হয়েছে!");
      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
      fetchSubjectWiseCounts(true);
        } catch (err: any) {
          console.error("Error seeding database:", err);
          triggerNotification("error", `সিড করতে ব্যর্থ: ${err.message}`);
        } finally {
          setDbLoading(false);
        }
      },
    });
  };

  // Handle Option Value Change
  const handleOptionChange = (index: number, val: string) => {
    const updated = [...newOptions];
    updated[index] = val;
    setNewOptions(updated);
  };

  const handleOptionImageChange = (index: number, val: string) => {
    const updated = [...newOptionImages];
    updated[index] = val;
    setNewOptionImages(updated);
  };

  // Handle Edit Option Value Change
  const handleEditOptionChange = (index: number, val: string) => {
    const updated = [...editOptions];
    updated[index] = val;
    setEditOptions(updated);
  };

  const handleEditOptionImageChange = (index: number, val: string) => {
    const updated = [...editOptionImages];
    updated[index] = val;
    setEditOptionImages(updated);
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

  // Loading indicator for mounting hook consistency
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="w-10 h-10 border-4 border-[#129AE8] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-semibold text-slate-500">লোডিং হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...</p>
      </div>
    );
  }

  // ==========================================
  // RENDER: LOGIN COMPONENT
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#1e293b] to-slate-950 flex flex-col items-center justify-center p-4 font-sans selection:bg-[#129AE8] selection:text-white">
        
        {/* Toast Notification */}
        {notification && (
          <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border text-xs font-bold transition-all animate-bounce ${
            notification.type === "success" 
              ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}>
            {notification.type === "success" ? <Check className="w-4 h-4 shrink-0 text-emerald-600" /> : <X className="w-4 h-4 shrink-0 text-rose-600" />}
            {notification.message}
          </div>
        )}

        {/* EDIT LEADERBOARD USER SCORE MODAL */}
        {editingLeaderboardUser && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-2xl max-w-md w-full space-y-5 relative animate-fade-in">
              <button
                onClick={() => setEditingLeaderboardUser(null)}
                className="absolute top-5 right-5 p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-500 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                    ইউজার কুইজ স্কোর মডিফাই করুন
                  </h3>
                  <p className="text-[11px] text-slate-400 font-bold">
                    ID: {editingLeaderboardUser.student_id || editingLeaderboardUser.id}
                  </p>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const updatedUsers = await adminUpdateLeaderboardUser({
                    userId: editingLeaderboardUser.id,
                    name: editUserName,
                    today_score: editTodayScore,
                    week_score: editWeekScore,
                    month_score: editMonthScore,
                    all_time_score: editAllTimeScore
                  });
                  setAdminLeaderboardUsers(updatedUsers);
                  setEditingLeaderboardUser(null);
                  triggerNotification("success", "ইউজারের কুইজ স্কোর সফলভাবে সার্ভারে আপডেট করা হয়েছে!");
                }}
                className="space-y-4"
              >
                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    ইউজার নাম (Name)
                  </label>
                  <input
                    type="text"
                    value={editUserName}
                    onChange={(e) => setEditUserName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Today Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editTodayScore}
                      onChange={(e) => setEditTodayScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Week Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editWeekScore}
                      onChange={(e) => setEditWeekScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Month Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editMonthScore}
                      onChange={(e) => setEditMonthScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      All Time Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editAllTimeScore}
                      onChange={(e) => setEditAllTimeScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingLeaderboardUser(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="bg-[#129AE8] hover:bg-blue-700 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md shadow-blue-600/20 cursor-pointer transition-all"
                  >
                    স্কোর সেভ করুন (Save Changes)
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
          {/* Accent decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#129AE8] opacity-5 rounded-full translate-x-12 -translate-y-12"></div>
          
          <div className="text-center space-y-2">
            <div className="inline-flex w-14 h-14 bg-blue-50 text-[#129AE8] rounded-2xl items-center justify-center shadow-inner">
              <ShieldCheck className="w-8 h-8 stroke-[2]" />
            </div>
            
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              Job Master <span className="text-[#129AE8]">Admin Hub</span>
            </h2>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
              Role-Based Access Control (Admin • Supervisor • Editor)
            </p>
          </div>

          {/* Auth Tab Switcher */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
            <button
              type="button"
              onClick={() => { setAdminAuthMode("login"); setLoginError(""); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                adminAuthMode === "login"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>লগইন (Sign In)</span>
            </button>
            <button
              type="button"
              onClick={() => { setAdminAuthMode("register"); setLoginError(""); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                adminAuthMode === "register"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>এক্সেস আবেদন (Request Access)</span>
            </button>
          </div>

          {adminAuthMode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 block pl-1">
                  ইমেইল বা মোবাইল নম্বর
                </label>
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="আপনার ইমেইল বা মোবাইল নম্বর দিন..."
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#129AE8] focus:border-transparent transition-all font-semibold"
                    required
                  />
                  <div className="absolute left-3.5 top-3.5 text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 block pl-1">
                  পাসওয়ার্ড (Password)
                </label>
                <div className="relative">
                  <input 
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="আপনার পাসওয়ার্ড দিন..."
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-11 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#129AE8] focus:border-transparent transition-all font-semibold"
                    required
                  />
                  <div className="absolute left-3.5 top-3.5 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    title={showLoginPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold rounded-2xl p-3 flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#129AE8] hover:bg-blue-700 active:scale-95 text-white font-black py-3.5 rounded-2xl text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {authLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>লগইন করুন (ADMIN ACCESS)</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterStaff} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                  আপনার পূর্ণ নাম (Full Name)
                </label>
                <input 
                  type="text"
                  placeholder="যেমন: তানভীর আহমেদ"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                    ইমেইল (Email Address)
                  </label>
                  <input 
                    type="email"
                    placeholder="name@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                    মোবাইল নম্বর (Phone)
                  </label>
                  <input 
                    type="tel"
                    placeholder="017xxxxxxxx"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                  পাসওয়ার্ড সেট করুন
                </label>
                <div className="relative">
                  <input 
                    type={showRegPassword ? "text" : "password"}
                    placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড..."
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-10 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    title={showRegPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                  কাঙ্ক্ষিত পদবী (Requested Role)
                </label>
                <select
                  value={regRequestedRole}
                  onChange={(e) => setRegRequestedRole(e.target.value as AdminRole)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                >
                  <option value="editor">এডিটর (Editor - শুধুমাত্র প্রশ্ন ব্যাংক তৈরি ও এডিট)</option>
                  <option value="supervisor">সুপারভাইজার (Supervisor - ইউজার, অফার ও প্রশ্ন ম্যানেজ)</option>
                  <option value="admin">অ্যাডমিন (Admin - সম্পূর্ণ ক্ষমতা)</option>
                </select>
              </div>

              {loginError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold rounded-2xl p-3 flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#129AE8] hover:bg-blue-700 active:scale-95 text-white font-black py-3 rounded-2xl text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {authLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>এক্সেস আবেদন জমা দিন (Submit Request)</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-center items-center text-[11px] font-bold text-slate-400">
            <Link href="/" prefetch={false} className="flex items-center gap-1.5 hover:text-[#129AE8] transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> মেইন সাইটে ফিরুন
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: DASHBOARD COMPONENT
  // ==========================================
  const adminContextValue = {
    ALL_ADMIN_MCQ_SUBJECTS,
    COURSES,
    SUBJECTS,
    SUB_SUBJECTS_MAP,
    activeProKeySet,
    activeTab,
    appSettings,
    circularCatActive,
    circularCatIcon,
    circularCatImageUrl,
    circularCatName,
    circularCatSerial,
    circularCategories,
    circularCategoryCounts,
    circularDeadlineInputRef,
    circularHasMore,
    circularPostActive,
    circularPostApplyUrl,
    circularPostCategoryIds,
    circularPostDeadline,
    circularPostDescription,
    circularPostFileType,
    circularPostFileUrl,
    circularPostOrganization,
    circularPostTitle,
    circularPostVacancies,
    circularPosts,
    circularTotalCount,
    circularVisibleLimit,
    clearPaperResetUndo,
    correctOptionIdx,
    courseFormBg,
    courseFormDesc,
    courseFormIcon,
    courseFormIconColor,
    courseFormId,
    courseFormName,
    courseFormSerial,
    courseFormSubSubjects,
    courseFormTitle,
    coursesList,
    dbError,
    dbLoading,
    deleteConfirmModal,
    displayLimit,
    editAllTimeScore,
    editCorrectOptionIdx,
    editExplanation,
    editExplanationImage,
    editMonthScore,
    editOptionImages,
    editOptions,
    editQuestionImage,
    editQuestionText,
    editSubjectName,
    editTodayScore,
    editUserName,
    editWeekScore,
    editingCircularCatId,
    editingCircularPostId,
    editingCourseId,
    editingLeaderboardUser,
    editingPaperId,
    editingPrepId,
    editingQuestion,
    examPaperBuilderRef,
    examPaperDisplayLimit,
    examParticipantCounts,
    fetchSubjectWiseCounts,
    filterPaperCategory,
    filterPaperCourse,
    filterPaperSearch,
    filterPaperStatus,
    filterPaperSubSubject,
    getAdminSubOptions,
    handleAddNewStaffDirect,
    handleAddQbSubSubject,
    handleAddQuestion,
    handleAddQuestionToPaper,
    handleAddQuestionToPrepPaper,
    handleAddQuestionToQbPaper,
    handleAutoFillQuestions,
    handleCancelCircularCatEdit,
    handleCancelCircularPostEdit,
    handleCancelCourseEdit,
    handleCancelEditQbSubSubject,
    handleCancelPrepEdit,
    handleCircularImageUpload,
    handleCleanQuizScores,
    handleDeleteCircularCat,
    handleDeleteCircularPost,
    handleDeleteCourse,
    handleDeleteExamPaper,
    handleDeletePrep,
    handleDeletePrepSubSubjectInList,
    handleDeleteQbSubSubject,
    handleDeleteQuestion,
    handleDeleteUser,
    handleEditCircularCat,
    handleEditCircularPost,
    handleEditClick,
    handleEditCourse,
    handleEditExamPaper,
    handleEditOptionChange,
    handleEditOptionImageChange,
    handleEditPrep,
    handleEditPrepPaper,
    handleEditQbPaper,
    handleEditQbSubSubject,
    handleExecuteDeleteConfirm,
    handleLoadMoreCirculars,
    handleMoveCircularCatSerial,
    handleMoveCourseSerial,
    handleMoveCourseSubSubjectInList,
    handleMovePrepSerial,
    handleMovePrepSubSubjectInList,
    handleMoveQbSubjectSerial,
    handleOptionChange,
    handleOptionImageChange,
    handlePrepPaperAutoFill,
    handlePrepPaperBulkJsonImport,
    handlePrepPaperSelectAllAvailable,
    handlePublishExamPaper,
    handleQbAutoFillQuestions,
    handleQbBulkJsonImport,
    handleQbSelectAllAvailable,
    handleRemoveQuestionFromPaper,
    handleResetAllPaperQuestions,
    handleSaveCircularCat,
    handleSaveCircularPost,
    handleSaveCourse,
    handleSavePrep,
    handleSavePrepPaper,
    handleSaveQbPaper,
    handleSeedDatabase,
    handleSelectAllAvailableQuestions,
    handleSelectCircularLimit,
    handleSelectUserForPro,
    handleToggleArchiveExamPaper,
    handleToggleCircularCatActive,
    handleToggleCircularPostActive,
    handleUndoResetPaperQuestions,
    handleUpdateQuestion,
    handleViewExamPaperDetails,
    hasUnsavedPrepChanges,
    isCleaningScores,
    isExecutingDeleteConfirm,
    isLoadingCirculars,
    isLoadingMoreCirculars,
    isSyncingPapers,
    loadPaperQuestionsFromDb,
    loadPrepPaperQuestionsFromDb,
    loadQbQuestionsFromDb,
    loadQuestionsFromDb,
    newExplanation,
    newExplanationImage,
    newOptionImages,
    newOptions,
    newQuestionImage,
    newQuestionText,
    newStaffEmail,
    newStaffModalOpen,
    newStaffName,
    newStaffPassword,
    newStaffPhone,
    newStaffRole,
    newSubjectName,
    paperAvailableQuestions,
    paperCategoryType,
    paperCourse,
    paperEndDateTime,
    paperExamNumber,
    paperExamType,
    paperHasFetched,
    paperLoadingQuestions,
    paperPrepSubSubject,
    paperPrepSubjectId,
    paperQuestions,
    paperQuestionsCacheRef,
    paperResetUndo,
    paperResetUndoSeconds,
    paperSearchQuery,
    paperSearchSubjects,
    paperStartDateTime,
    paperStatus,
    paperSubSubject,
    paperTargetCount,
    paperTitle,
    paperTopic,
    prepBuilderRef,
    prepFormBg,
    prepFormIcon,
    prepFormId,
    prepFormName,
    prepFormSerial,
    prepFormSub,
    prepFormSubSubjects,
    prepFormText,
    prepHubPapers,
    prepPaperAvailableQuestions,
    prepPaperBulkJsonOpen,
    prepPaperBulkJsonText,
    prepPaperDisplayLimit,
    prepPaperEditingId,
    prepPaperFilterSub,
    prepPaperFilterSubject,
    prepPaperHasFetched,
    prepPaperLoadingQuestions,
    prepPaperQuestions,
    prepPaperSaving,
    prepPaperSearchQuery,
    prepPaperSearchSubjects,
    prepPaperSearchText,
    prepPaperSyncing,
    prepPaperTargetCount,
    prepPaperTitle,
    prepPaperTopic,
    prepSubjectsList,
    qbAvailableQuestions,
    qbBuilderRef,
    qbBulkJsonOpen,
    qbBulkJsonText,
    qbDisplayLimit,
    qbDurationMinutes,
    qbEditingPaperId,
    qbEditingSubId,
    qbFilterSub,
    qbHasFetched,
    qbLoadingQuestions,
    qbMonth,
    qbNewSubDesc,
    qbNewSubName,
    qbQuestions,
    qbSavingPaper,
    qbSearchPaper,
    qbSearchQuery,
    qbSearchSubjects,
    qbSubSubject,
    qbSubSubjectsList,
    qbSyncing,
    qbTargetCount,
    qbTitle,
    qbTopic,
    qbYear,
    questionBankPapers,
    questions,
    questionsCacheRef,
    regularExamPapers,
    renderSubjectWiseCounts,
    requestDeleteConfirmation,
    resetExamPaperForm,
    resetPrepPaperForm,
    resetQbForm,
    resolveAdminCourseId,
    resolveAdminSubOptionId,
    searchQuery,
    selectedSubjectFilter,
    setActiveTab,
    setAdminLeaderboardUsers,
    setAppSettings,
    setCircularCatActive,
    setCircularCatIcon,
    setCircularCatImageUrl,
    setCircularCatName,
    setCircularCatSerial,
    setCircularPostActive,
    setCircularPostApplyUrl,
    setCircularPostCategoryIds,
    setCircularPostDeadline,
    setCircularPostDescription,
    setCircularPostFileType,
    setCircularPostFileUrl,
    setCircularPostOrganization,
    setCircularPostTitle,
    setCircularPostVacancies,
    setCorrectOptionIdx,
    setCourseFormBg,
    setCourseFormDesc,
    setCourseFormIcon,
    setCourseFormIconColor,
    setCourseFormId,
    setCourseFormName,
    setCourseFormSerial,
    setCourseFormSubSubjects,
    setCourseFormTitle,
    setDeleteConfirmModal,
    setDisplayLimit,
    setEditAllTimeScore,
    setEditCorrectOptionIdx,
    setEditExplanation,
    setEditExplanationImage,
    setEditMonthScore,
    setEditQuestionImage,
    setEditQuestionText,
    setEditSubjectName,
    setEditTodayScore,
    setEditUserName,
    setEditWeekScore,
    setEditingLeaderboardUser,
    setEditingQuestion,
    setExamPaperDisplayLimit,
    setExamPapers,
    setExamPapersLoaded,
    setExamParticipantCounts,
    setFilterPaperCategory,
    setFilterPaperCourse,
    setFilterPaperSearch,
    setFilterPaperStatus,
    setFilterPaperSubSubject,
    setHasUnsavedPrepChanges,
    setIsSyncingPapers,
    setNewExplanation,
    setNewExplanationImage,
    setNewQuestionImage,
    setNewQuestionText,
    setNewStaffEmail,
    setNewStaffModalOpen,
    setNewStaffName,
    setNewStaffPassword,
    setNewStaffPhone,
    setNewStaffRole,
    setNewSubjectName,
    setPaperCategoryType,
    setPaperCourse,
    setPaperDate,
    setPaperEndDateTime,
    setPaperExamNumber,
    setPaperExamType,
    setPaperPrepSubSubject,
    setPaperPrepSubjectId,
    setPaperSearchQuery,
    setPaperSearchSubjects,
    setPaperStartDateTime,
    setPaperStatus,
    setPaperSubSubject,
    setPaperTargetCount,
    setPaperTitle,
    setPaperTopic,
    setPrepFormBg,
    setPrepFormBnName,
    setPrepFormIcon,
    setPrepFormId,
    setPrepFormName,
    setPrepFormSerial,
    setPrepFormSub,
    setPrepFormSubSubjects,
    setPrepFormText,
    setPrepPaperBulkJsonOpen,
    setPrepPaperBulkJsonText,
    setPrepPaperDisplayLimit,
    setPrepPaperFilterSub,
    setPrepPaperFilterSubject,
    setPrepPaperQuestions,
    setPrepPaperSearchQuery,
    setPrepPaperSearchText,
    setPrepPaperSyncing,
    setPrepPaperTargetCount,
    setPrepPaperTitle,
    setPrepPaperTopic,
    setProListSearchQuery,
    setQbBulkJsonOpen,
    setQbBulkJsonText,
    setQbDisplayLimit,
    setQbDurationMinutes,
    setQbFilterSub,
    setQbMonth,
    setQbNewSubDesc,
    setQbNewSubName,
    setQbQuestions,
    setQbSearchPaper,
    setQbSearchQuery,
    setQbSubSubject,
    setQbSyncing,
    setQbTargetCount,
    setQbTitle,
    setQbTopic,
    setQbYear,
    setSearchQuery,
    setSelectedSubjectFilter,
    setShowCircularSqlBox,
    setShowNewStaffPassword,
    setShowSearchSuggestions,
    setShowSqlModal,
    setUserSearchQuery,
    setUserVisibleLimit,
    setViewingExamPaper,
    showCircularSqlBox,
    showNewStaffPassword,
    showSearchSuggestions,
    showSqlModal,
    togglePaperSearchSubject,
    togglePrepPaperSearchSubject,
    toggleQbSearchSubject,
    toggleUserStatus,
    totalQuestionsCount,
    triggerNotification,
    userSearchQuery,
    userVisibleLimit,
    users,
    viewingExamPaper,
  };

  return (
    <AdminProvider value={adminContextValue}>
    <div className="admin-panel admin-root h-screen h-dvh w-full bg-slate-50/50 flex flex-col font-sans selection:bg-[#129AE8] selection:text-white overflow-hidden">
      


      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border text-xs font-bold transition-all animate-bounce ${
          notification.type === "success" 
            ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
            : "bg-rose-50 border-rose-200 text-rose-800"
        }`}>
          {notification.type === "success" ? <Check className="w-4 h-4 shrink-0 text-emerald-600" /> : <X className="w-4 h-4 shrink-0 text-rose-600" />}
          {notification.message}
        </div>
      )}

      {/* Header Container */}
      <header className="bg-white border-b border-slate-100 px-4 sm:px-6 py-4 flex flex-row justify-between items-center shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black tracking-[0.1em] text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded uppercase">
                ADMIN HUB
              </span>
              <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                ONLINE
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-black text-slate-800 tracking-tight flex items-center gap-1.5">
              Job <span className="text-[#129AE8]">Master Panel</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* User profile identifier */}
          <div className="hidden md:flex flex-col text-right">
            <div className="flex items-center justify-end gap-1.5">
              <span className="text-xs font-black text-slate-800">
                {currentStaffSession?.name || "Super Admin"}
              </span>
              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${
                (currentStaffSession?.role || "admin") === "admin"
                  ? "bg-purple-100 text-purple-800 border border-purple-200"
                  : (currentStaffSession?.role || "admin") === "supervisor"
                  ? "bg-blue-100 text-blue-800 border border-blue-200"
                  : "bg-emerald-100 text-emerald-800 border border-emerald-200"
              }`}>
                {getRoleLabelBangla(currentStaffSession?.role || "admin")}
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-400">
              {currentStaffSession?.email || "mobileseba247@gmail.com"}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-2 sm:px-4.5 sm:py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 active:scale-95 transition-all border border-rose-100/50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">লগআউট (Logout)</span>
          </button>
        </div>
      </header>

      {/* Main Body with Sidebar & Content */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        
        {/* Navigation Tabs - Mobile Lazy Row UI */}
        <div className="block md:hidden w-full bg-white border-b border-slate-100 p-2.5 overflow-x-auto shrink-0 shadow-2xs">
          <div className="flex items-center gap-2 min-w-max px-1">
            {canManageQuestions(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("questions")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "questions"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <HelpCircle className={`w-4 h-4 ${activeTab === "questions" ? "text-white" : "text-[#129AE8]"}`} />
                <span>এমসিকিউ ভান্ডার ({displayTotalQuestionsCount})</span>
              </button>
            )}

            {canManageExams(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("exam_papers")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "exam_papers"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <FileText className={`w-4 h-4 ${activeTab === "exam_papers" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্রশ্ন পত্র তৈরি ({displayRegularExamCount})</span>
              </button>
            )}

            {(canManageExams(currentStaffSession) || canManageQuestions(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("question_bank")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "question_bank"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Database className={`w-4 h-4 ${activeTab === "question_bank" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্রশ্ন ব্যাংক ({displayQuestionBankCount})</span>
              </button>
            )}

            {canManageUsers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("users")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "users"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Users className={`w-4 h-4 ${activeTab === "users" ? "text-white" : "text-[#129AE8]"}`} />
                <span>ইউজার লিস্ট ({displayUsersCount})</span>
              </button>
            )}

            {(canManageUsers(currentStaffSession) || canManagePackages(currentStaffSession)) && (
              <>
                <button
                  onClick={() => setActiveTab("payment_approvals")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "payment_approvals"
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/30 scale-[1.02]"
                      : "bg-blue-50 text-blue-800 border-blue-200/80 hover:bg-blue-100"
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 ${activeTab === "payment_approvals" ? "text-white" : "text-blue-600"}`} />
                  <span>Approval ({displayPendingApprovalsCount})</span>
                </button>

                <button
                  onClick={() => setActiveTab("pro_users")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "pro_users"
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/30 scale-[1.02]"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100"
                  }`}
                >
                  <Crown className={`w-4 h-4 ${activeTab === "pro_users" ? "text-white" : "text-emerald-600"}`} />
                  <span>প্রো ইউজার ({displayProUsersCount})</span>
                </button>
              </>
            )}

            {canManageOffers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("offers")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "offers"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Megaphone className={`w-4 h-4 ${activeTab === "offers" ? "text-white" : "text-[#129AE8]"}`} />
                <span>ব্যানার ও অফার</span>
              </button>
            )}

            {canManagePackages(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("packages")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "packages"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Tag className={`w-4 h-4 ${activeTab === "packages" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্যাকেজ কন্ট্রোল</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("courses")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "courses"
                      ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                      : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                  }`}
                >
                  <Compass className={`w-4 h-4 ${activeTab === "courses" ? "text-white" : "text-[#129AE8]"}`} />
                  <span>কোর্সসমূহ</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("prep_hub")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "prep_hub"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <BookOpen className={`w-4 h-4 ${activeTab === "prep_hub" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্রিপারেশন হাব</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("job_circulars")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "job_circulars"
                      ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                      : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                  }`}
                >
                  <Newspaper className={`w-4 h-4 ${activeTab === "job_circulars" ? "text-white" : "text-[#129AE8]"}`} />
                  <span>চাকরির বিজ্ঞপ্তি ({circularCategories.length})</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("pdf_section")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "pdf_section"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <FileText className={`w-4 h-4 ${activeTab === "pdf_section" ? "text-white" : "text-[#129AE8]"}`} />
                <span>PDF সেকশন</span>
              </button>
            )}

            {canManageSettings(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("switches")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "switches"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Sliders className={`w-4 h-4 ${activeTab === "switches" ? "text-white" : "text-[#129AE8]"}`} />
                <span>কন্ট্রোল সুইচ</span>
              </button>
            )}

            {canManageLeaderboard(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "leaderboard"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Trophy className={`w-4 h-4 ${activeTab === "leaderboard" ? "text-white" : "text-[#129AE8]"}`} />
                <span>কুইজ লিডারবোর্ড ({displayLeaderboardCount})</span>
              </button>
            )}

            {canManageNotifications(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("notifications")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "notifications"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Bell className={`w-4 h-4 ${activeTab === "notifications" ? "text-white" : "text-[#129AE8]"}`} />
                <span>পুশ নোটিফিকেশন</span>
              </button>
            )}

            {canManageStaff(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("staff")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "staff"
                    ? "bg-purple-600 text-white border-purple-600 shadow-sm shadow-purple-500/30 scale-[1.02]"
                    : "bg-purple-50 text-purple-700 border-purple-200/70 hover:bg-purple-100"
                }`}
              >
                <ShieldCheck className={`w-4 h-4 ${activeTab === "staff" ? "text-white" : "text-purple-600"}`} />
                <span>স্টাফ ও রোল ({adminStaffList.length})</span>
              </button>
            )}

            {canManageStaff(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("privacy_policies")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "privacy_policies"
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/30 scale-[1.02]"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200/70 hover:bg-indigo-100"
                }`}
              >
                <Lock className={`w-4 h-4 ${activeTab === "privacy_policies" ? "text-white" : "text-indigo-600"}`} />
                <span>প্রাইভেসি পলিসি (2)</span>
              </button>
            )}
          </div>
        </div>

        {/* Sidebar Left on Desktop */}
        <aside className="hidden md:flex md:w-64 bg-white border-r border-slate-100 p-4 shrink-0 flex-col justify-between overflow-y-auto">
          
          <div className="w-full flex flex-col gap-1.5">
            {/* Nav Title Desktop */}
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2.5 py-2">
              ম্যানেজমেন্ট ড্যাশবোর্ড
            </h3>

            {/* Tab Button 1: Questions */}
            {canManageQuestions(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("questions")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "questions"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>এমসিকিউ ভান্ডার ({displayTotalQuestionsCount})</span>
              </button>
            )}

            {/* Tab Button 2: Exam Papers / Question Sets */}
            {canManageExams(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("exam_papers")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "exam_papers"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>প্রশ্ন পত্র তৈরি ({displayRegularExamCount})</span>
              </button>
            )}

            {/* Tab Button 2B: Dedicated Question Bank Section */}
            {(canManageExams(currentStaffSession) || canManageQuestions(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("question_bank")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "question_bank"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Database className="w-4 h-4" />
                <span>প্রশ্ন ব্যাংক ({displayQuestionBankCount})</span>
              </button>
            )}

            {/* Tab Button 3: Users */}
            {canManageUsers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("users")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "users"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>ইউজার লিস্ট ({displayUsersCount})</span>
              </button>
            )}

            {/* Tab Button 3A & 3B: Payment Approval & Pro Users Management */}
            {(canManageUsers(currentStaffSession) || canManagePackages(currentStaffSession)) && (
              <>
                <button
                  onClick={() => setActiveTab("payment_approvals")}
                  className={`flex flex-none items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "payment_approvals"
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-blue-50/60 hover:text-blue-700"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>Approval</span>
                  </span>
                  {displayPendingApprovalsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                      {displayPendingApprovalsCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("pro_users")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "pro_users"
                      ? "bg-emerald-50 text-emerald-700"
                      : "text-slate-600 hover:bg-emerald-50/60 hover:text-emerald-700"
                  }`}
                >
                  <Crown className="w-4 h-4 text-emerald-600" />
                  <span>প্রো ইউজার ({displayProUsersCount})</span>
                </button>
              </>
            )}

            {/* Tab Button 4: Offers */}
            {canManageOffers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("offers")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "offers"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Megaphone className="w-4 h-4" />
                <span>ব্যানার ও অফার</span>
              </button>
            )}

            {/* Tab Button 5: Packages Management */}
            {canManagePackages(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("packages")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "packages"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>প্যাকেজ কন্ট্রোল</span>
              </button>
            )}

            {/* Tab Button 6: Our Courses Management */}
            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("courses")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "courses"
                      ? "bg-blue-50 text-[#129AE8]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>কোর্সসমূহ</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("prep_hub")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "prep_hub"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>প্রিপারেশন হাব</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("job_circulars")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "job_circulars"
                      ? "bg-blue-50 text-[#129AE8]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Newspaper className="w-4 h-4" />
                  <span>চাকরির বিজ্ঞপ্তি ({circularCategories.length})</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("pdf_section")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "pdf_section"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>PDF সেকশন (Supabase)</span>
              </button>
            )}

            {/* Tab Button 8: Control Switches */}
            {canManageSettings(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("switches")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "switches"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>কন্ট্রোল সুইচ (Settings)</span>
              </button>
            )}

            {/* Tab Button 9: Quiz Leaderboard */}
            {canManageLeaderboard(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "leaderboard"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Trophy className="w-4 h-4 text-[#129AE8]" />
                <span>কুইজ লিডারবোর্ড ({displayLeaderboardCount})</span>
              </button>
            )}

            {/* Tab Button 10: Push Notifications Dispatcher */}
            {canManageNotifications(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("notifications")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "notifications"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Bell className="w-4 h-4 text-[#129AE8]" />
                <span>পুশ নোটিফিকেশন হাব</span>
              </button>
            )}

            {/* Tab Button 11: Staff & RBAC Management */}
            {canManageStaff(currentStaffSession) && (
              <div className="pt-2 mt-2 border-t border-slate-100 space-y-1.5">
                <button
                  onClick={() => setActiveTab("staff")}
                  className={`w-full flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "staff"
                      ? "bg-purple-100 text-purple-900 shadow-sm"
                      : "text-purple-700 bg-purple-50/70 hover:bg-purple-100"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  <span>স্টাফ ও এডমিন এক্সেস ({adminStaffList.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab("privacy_policies")}
                  className={`w-full flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "privacy_policies"
                      ? "bg-indigo-100 text-indigo-900 shadow-sm"
                      : "text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100"
                  }`}
                >
                  <Lock className="w-4 h-4 text-indigo-600" />
                  <span>প্রাইভেসি পলিসি (2)</span>
                </button>
              </div>
            )}
          </div>

          {/* Infrastructure status - desktop footer */}
          <div className="hidden md:block mt-auto p-3.5 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
            <div className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-[10px] font-black text-slate-600 uppercase">Supabase Status</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold leading-normal">
              Schema triggers are optimized. All mutation events log in standard JSON arrays.
            </p>
          </div>
        </aside>

        {/* Content Panel Right */}
        <main ref={adminMainRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-6 touch-pan-y">
          
          {/* 1. Summary Cards Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            
            {/* Stat Box 1: Questions */}
            <div className="bg-white border border-slate-100 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#129AE8] opacity-5 rounded-full translate-x-4 -translate-y-4"></div>
              <div className="w-10 h-10 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">মোট প্রশ্ন সংখ্যা</span>
                <span className="text-base sm:text-lg font-black text-slate-800 leading-none">{displayTotalQuestionsCount} টি</span>
              </div>
            </div>

            {/* Stat Box 2: Total Registered Users (Clickable -> switches to Users Tab) */}
            <div 
              onClick={() => setActiveTab("users")}
              className="bg-white border border-slate-100 hover:border-blue-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all hover:shadow-md group"
              title="ইউজার লিস্ট দেখতে ক্লিক করুন"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-600 opacity-5 group-hover:opacity-10 rounded-full translate-x-4 -translate-y-4 transition-opacity"></div>
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Users className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">মোট নিবন্ধিত ইউজার</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-slate-800 leading-none">{displayUsersCount} জন</span>
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">লিস্ট দেখুন &rarr;</span>
                </div>
              </div>
            </div>

            {/* Stat Box 3: Pro Users Count (Clickable -> switches to Pro Users Management) */}
            <div 
              onClick={() => setActiveTab("pro_users")}
              className="bg-white border border-slate-100 hover:border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all hover:shadow-md group"
              title="প্রো ইউজার তালিকা ও মেয়াদ ম্যানেজ করতে ক্লিক করুন"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-600 opacity-5 group-hover:opacity-10 rounded-full translate-x-4 -translate-y-4 transition-opacity"></div>
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Crown className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">প্রো ইউজার</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-emerald-700 leading-none">
                    {displayProUsersCount} জন
                  </span>
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">ম্যানেজ &rarr;</span>
                </div>
              </div>
            </div>

            {/* Stat Box 4: Quiz Contestants / Leaderboard */}
            <div 
              onClick={() => setActiveTab("leaderboard")}
              className="bg-white border border-slate-100 hover:border-blue-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all hover:shadow-md group"
              title="কুইজ লিডারবোর্ড ও প্রতিযোগী তালিকা দেখতে ক্লিক করুন"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#129AE8] opacity-5 group-hover:opacity-10 rounded-full translate-x-4 -translate-y-4 transition-opacity"></div>
              <div className="w-10 h-10 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Trophy className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">কুইজ প্রতিযোগী</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-[#129AE8] leading-none">
                    {displayLeaderboardCount} জন
                  </span>
                  <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">লিডারবোর্ড &rarr;</span>
                </div>
              </div>
            </div>

          </div>

          {/* 2. Dynamic Panel Views */}
          
          {/* ========================================================= */}
          {/* VIEW A: QUESTIONS MANAGEMENT                               */}
          {/* ========================================================= */}
          {activeTab === "questions" && <AdminQuestionsTab />}

          {/* ========================================================= */}
          {/* VIEW EXAM PAPERS: CREATOR & MANAGEMENT                     */}
          {/* ========================================================= */}
          {activeTab === "exam_papers" && <AdminExamPapersTab />}

          {/* ========================================================= */}
          {/* VIEW QUESTION BANK: SUB-SUBJECTS & PAST QUESTION PAPERS   */}
          {/* ========================================================= */}
          {activeTab === "question_bank" && <AdminQuestionBankTab />}

          {/* ========================================================= */}
          {/* VIEW B: USER MANAGEMENT                                    */}
          {/* ========================================================= */}
          {activeTab === "users" && <AdminUsersTab />}

          {/* ========================================================= */}
          {/* VIEW B1: MANUAL PAYMENT APPROVAL QUEUE                    */}
          {/* ========================================================= */}
          {activeTab === "payment_approvals" && (
            <AdminPaymentApprovalsTab
              transactions={adminTransactions}
              users={users}
              loadingPayments={loadingPayments}
              approvalActionLoadingId={approvalActionLoadingId}
              onRefresh={() => fetchAdminPaymentsData(undefined, true)}
              onApprove={handleApprovePaymentRequest}
              onReject={handleRejectPaymentRequest}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW B2: PRO USERS MANAGEMENT                             */}
          {/* ========================================================= */}
          {activeTab === "pro_users" && (
            <AdminProUsersTab
              users={users}
              packagesList={packagesList}
              activeProUsers={activeProUsers}
              activeProKeySet={activeProKeySet}
              loadingPayments={loadingPayments}
              proListSearchQuery={proListSearchQuery}
              onChangeProListSearchQuery={setProListSearchQuery}
              selectedUserForPro={selectedUserForPro}
              onSelectUserForPro={handleSelectUserForPro}
              onClearSelectedUserForPro={() => setSelectedUserForPro(null)}
              grantProPkgId={grantProPkgId}
              onChangeGrantProPkgId={setGrantProPkgId}
              grantProExpiryDate={grantProExpiryDate}
              onChangeGrantProExpiryDate={setGrantProExpiryDate}
              proActionLoadingKey={proActionLoadingKey}
              formatDateInputYMD={formatDateInputYMD}
              addDaysToDateYMD={addDaysToDateYMD}
              onRefreshPayments={() => fetchAdminPaymentsData(undefined, true)}
              onGrantProSubmit={handleGrantProSubmit}
              onUpdateProExpiry={handleUpdateProExpiry}
              onShiftProExpiryDays={handleShiftProExpiryDays}
              onRemoveProUser={handleRemoveProUser}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW C: OFFERS & ANNOUNCEMENTS                             */}
          {/* ========================================================= */}
          {activeTab === "offers" && (
            <AdminOffersTab
              offers={offers}
              onSaveOffers={saveOffers}
              onNotify={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW E: PACKAGES MANAGEMENT                                */}
          {/* ========================================================= */}
          {activeTab === "packages" && (
            <AdminPackagesTab
              packagesList={packagesList}
              onSetPackagesList={setPackagesList}
              adminTransactions={adminTransactions}
              adminSubscriptions={adminSubscriptions}
              pendingApprovalCount={pendingApprovalTransactions.length}
              activeProUsersCount={activeProUsers.length}
              loadingPayments={loadingPayments}
              onRefreshPayments={() => fetchAdminPaymentsData(undefined, true)}
              onOpenApprovalTab={() => setActiveTab("payment_approvals")}
              onRequestDeleteConfirmation={requestDeleteConfirmation}
              onNotify={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW F: OUR COURSES MANAGEMENT                             */}
          {/* ========================================================= */}
          {activeTab === "courses" && <AdminCoursesTab />}

          {/* ========================================================= */}
          {/* VIEW G: PREPARATION HUB & SUB-CATEGORIES MANAGEMENT       */}
          {/* ========================================================= */}
          {activeTab === "prep_hub" && <AdminPrepHubTab />}

          {/* ========================================================= */}
          {/* VIEW: JOB CIRCULARS ("চাকরির বিজ্ঞপ্তি") MANAGEMENT          */}
          {/* ========================================================= */}
          {activeTab === "job_circulars" && <AdminJobCircularsTab />}

          {/* ========================================================= */}
          {/* VIEW: CONTROL SWITCHES & HOME LIMITS                       */}
          {/* ========================================================= */}
          {activeTab === "switches" && (
            <AdminSwitchesTab
              appSettings={appSettings}
              setAppSettings={setAppSettings}
              saveAppSettingsToDb={saveAppSettingsToDb}
              triggerNotification={triggerNotification}
              requestDeleteConfirmation={requestDeleteConfirmation}
              assetLinksPkgInput={assetLinksPkgInput}
              setAssetLinksPkgInput={setAssetLinksPkgInput}
              assetLinksShaInput={assetLinksShaInput}
              setAssetLinksShaInput={setAssetLinksShaInput}
              savingAssetLinks={savingAssetLinks}
              setSavingAssetLinks={setSavingAssetLinks}
              assetLinksSaveMsg={assetLinksSaveMsg}
              setAssetLinksSaveMsg={setAssetLinksSaveMsg}
            />
          )}

          {/* TAB 9: LEADERBOARD MANAGEMENT */}
          {activeTab === "leaderboard" && (
            <AdminLeaderboardTab
              users={adminLeaderboardUsers}
              activeProKeySet={activeProKeySet}
              lastSync={adminLeaderboardLastSync}
              isLoading={isAdminLeaderboardLoading}
              isCleaningScores={isCleaningScores}
              onRefresh={refreshAdminLeaderboard}
              onCleanScores={handleCleanQuizScores}
              onEditUser={(user) => {
                setEditingLeaderboardUser(user);
                setEditUserName(user.name);
                setEditTodayScore(user.today_score || 0);
                setEditWeekScore(user.week_score || 0);
                setEditMonthScore(user.month_score || 0);
                setEditAllTimeScore(user.all_time_score || 0);
              }}
            />
          )}

          {/* TAB 10: STAFF & RBAC MANAGEMENT */}
          {activeTab === "staff" && (
            <AdminStaffTab
              staffList={adminStaffList}
              onSetStaffList={setAdminStaffList}
              onOpenNewStaffModal={() => setNewStaffModalOpen(true)}
              onApproveStaff={handleApproveStaff}
              onUpdateStaffRole={handleUpdateStaffRole}
              onToggleStaffStatus={handleToggleStaffStatus}
              onDeleteStaff={handleDeleteStaff}
              onNotify={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW K: PUSH NOTIFICATIONS BROADCAST HUB                  */}
          {/* ========================================================= */}
          {activeTab === "notifications" && canManageNotifications(currentStaffSession) && (
            <AdminPushNotificationTab
              examPapers={regularExamPapers}
              triggerNotification={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW K2: PDF SECTION (SUPABASE STORAGE + DELETE/READ)     */}
          {/* ========================================================= */}
          {activeTab === "pdf_section" &&
            (canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <AdminPdfSectionTab
                adminEmail={currentStaffSession?.email || MASTER_ADMIN_EMAIL}
                bearerToken={adminBearerToken}
                onTokenRefreshed={(token) => setAdminBearerToken(token)}
                onNotify={triggerNotification}
              />
            )}

          {/* ========================================================= */}
          {/* VIEW L: PRIVACY POLICIES HUB (ADMIN ONLY)                 */}
          {/* ========================================================= */}
          {activeTab === "privacy_policies" && canManageStaff(currentStaffSession) && (
            <AdminPrivacyPoliciesTab onNotify={triggerNotification} />
          )}

        </main>

        <AdminModals />

      </div>
    </div>
    </AdminProvider>
  );
}
