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
  Archive,
  Package,
  Tag,
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  Layers,
  Grid,
  ChevronRight,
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
import { ExamPaper, fetchExamPapersFromDb, fetchExamPaperById, saveExamPaperToDb, deleteExamPaperFromDb, getExamStatus, sortExamPapersForDisplay, subscribeToExamPapers, isQuestionBankPaper, isPrepHubPaper, isQuestionBankSubject, QUESTION_BANK_SUBJECT, QUESTION_BANK_SUBJECT_VARIANTS, QB_MONTH_NAMES, QB_MONTH_NAMES_BN, formatQuestionBankDisplayDate, parseQuestionBankDateInfo, sortQuestionBankPapers, toBanglaDigits, getCachedExamParticipantCounts, fetchExamParticipantCountsFromDb, subscribeToExamParticipantCounts } from "../../lib/exams";
import { PackageItem, fetchPackagesFromDb, savePackageToDb, deletePackageFromDb, subscribeToPackages, syncAllPackagesToSupabase } from "../../lib/packages";
import { PaymentTransaction, UserSubscription, SUBSCRIPTIONS_SUPABASE_SQL, formatSubscriptionDateBn, getManualPaymentMethodInfo, isSubscriptionActive, getPackageDurationDays } from "../../lib/subscriptions";
import { AppSettings, DEFAULT_APP_SETTINGS, DEFAULT_POPUP_CONFIG, getCachedAppSettings, fetchAppSettingsFromDb, saveAppSettingsToDb, subscribeToAppSettings } from "../../lib/app_settings";
import { 
  CourseItem, 
  PrepSubjectItem, 
  SubCategoryItem, 
  SubCategory2Item,
  ProSectionItem,
  DEFAULT_PRO_SECTION,
  getCachedCourses, 
  getCachedPrepSubjects, 
  getCachedProSection,
  getCachedQbSubjects,
  fetchCoursesFromDb, 
  fetchPrepSubjectsFromDb, 
  fetchProSectionFromDb,
  fetchQbSubjectsFromDb,
  saveCoursesToDb, 
  savePrepSubjectsToDb, 
  saveProSectionToDb,
  saveQbSubjectsToDb,
  subscribeToCoursesAndPrep,
  subscribeToQbSubjects,
  sanitizeSubSubjects,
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
  fetchJobCircularsFromDb,
  saveJobCircularCategoriesToDb,
  saveJobCircularPostsToDb,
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
import AdminPushNotificationTab from "@/src/components/AdminPushNotificationTab";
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
function renderPrepIcon(iconName?: string, className = "w-5 h-5 stroke-[2.2px]") {
  const iconMap: Record<string, any> = {
    BookOpen: BookOpen,
    Calculator: Calculator,
    Globe: Globe,
    GraduationCap: GraduationCap,
    FileText: FileText,
    Briefcase: Briefcase,
    Users: Users,
    Shield: ShieldCheck,
    ShieldCheck: ShieldCheck,
    Zap: Zap,
    Award: Award,
    Flame: Flame,
    Sparkles: Sparkles,
    Layers: Layers,
    Grid: Grid,
    Tag: Tag,
    Compass: Compass,
    HelpCircle: HelpCircle,
    Newspaper: Newspaper,
    TrendingUp: TrendingUp,
    Laptop: Laptop,
    Monitor: Monitor,
    FlaskConical: FlaskConical,
    Atom: Atom,
    Book: Book,
  };
  const IconComp = (iconName && iconMap[iconName]) || BookOpen;
  return <IconComp className={className} />;
}

const ADMIN_ACTIVE_TAB_KEY = "jobmaster_admin_active_tab_v1";
const VALID_ADMIN_TABS = [
  "questions",
  "exam_papers",
  "question_bank",
  "users",
  "payment_approvals",
  "pro_users",
  "offers",
  "packages",
  "courses",
  "prep_hub",
  "pro_section",
  "job_circulars",
  "switches",
  "leaderboard",
  "notifications",
  "staff",
  "privacy_policies",
] as const;
type AdminDashboardTab = (typeof VALID_ADMIN_TABS)[number];

function isValidAdminTab(value: string | null | undefined): value is AdminDashboardTab {
  return Boolean(value && (VALID_ADMIN_TABS as readonly string[]).includes(value));
}

function readPersistedAdminTab(): AdminDashboardTab | null {
  if (typeof window === "undefined") return null;
  try {
    const params = new URLSearchParams(window.location.search);
    const urlTab = params.get("tab");
    if (isValidAdminTab(urlTab)) return urlTab;
    const savedTab = localStorage.getItem(ADMIN_ACTIVE_TAB_KEY);
    if (isValidAdminTab(savedTab)) return savedTab;
  } catch {}
  return null;
}

function formatDisplayDate(dateTimeStr: string): string {
  if (!dateTimeStr) return "";
  try {
    const d = new Date(dateTimeStr);
    if (isNaN(d.getTime())) return dateTimeStr;
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const dayName = days[d.getDay()];
    const monthName = months[d.getMonth()];
    const dateNum = d.getDate();
    const year = d.getFullYear();
    return `${dayName}, ${monthName} ${dateNum}, ${year}`;
  } catch {
    return dateTimeStr;
  }
}

function formatAdminExamDateTime(raw?: string | null): string | null {
  if (!raw || !String(raw).trim()) return null;
  const trimmed = String(raw).trim();
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const localMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/);
  if (localMatch) {
    const year = Number(localMatch[1]);
    const monthIdx = Number(localMatch[2]) - 1;
    const day = Number(localMatch[3]);
    let hour = Number(localMatch[4]);
    const minute = localMatch[5];
    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    const monthName = months[monthIdx] || localMatch[2];
    return `${day} ${monthName} ${year}, ${hour}:${minute} ${ampm}`;
  }
  const d = new Date(trimmed);
  if (isNaN(d.getTime())) return trimmed;
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(d);
    const day = parts.find((p) => p.type === "day")?.value || "";
    const month = parts.find((p) => p.type === "month")?.value || "";
    const year = parts.find((p) => p.type === "year")?.value || "";
    const hour = parts.find((p) => p.type === "hour")?.value || "";
    const minute = parts.find((p) => p.type === "minute")?.value || "";
    const dayPeriod = parts.find((p) => p.type === "dayPeriod")?.value || "";
    return `${day} ${month} ${year}, ${hour}:${minute} ${dayPeriod}`;
  } catch {
    return trimmed;
  }
}

function getNowLocalDateTimeStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getTodayEndDateTimeStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T23:59`;
}

function toDateTimeLocalInput(dateInput?: string | Date | null, fallback?: string): string {
  if (!dateInput) return fallback || getNowLocalDateTimeStr();
  try {
    if (typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dateInput)) {
      return dateInput;
    }
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) {
      return fallback || getNowLocalDateTimeStr();
    }
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch {
    return fallback || getNowLocalDateTimeStr();
  }
}

function formatQuestionShortDateDdMmYy(rawDate?: string | Date | null): string | null {
  if (!rawDate) return null;
  const ts = rawDate instanceof Date ? rawDate.getTime() : Date.parse(String(rawDate));
  if (!Number.isFinite(ts)) return null;
  const dateObj = new Date(ts);
  try {
    const dateParts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    }).formatToParts(dateObj);
    const dd = dateParts.find((p) => p.type === "day")?.value;
    const mm = dateParts.find((p) => p.type === "month")?.value;
    const yy = dateParts.find((p) => p.type === "year")?.value;

    const timeParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Dhaka",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).formatToParts(dateObj);
    const hh = timeParts.find((p) => p.type === "hour")?.value;
    const min = timeParts.find((p) => p.type === "minute")?.value;
    const dayPeriod = (timeParts.find((p) => p.type === "dayPeriod")?.value || "").toUpperCase();

    if (dd && mm && yy && hh && min && dayPeriod) {
      return `সময়ঃ ${hh}:${min} ${dayPeriod}, তারিখ : ${dd}/${mm}/${yy}`;
    }
  } catch {
    // Fallback below
  }
  const hours24 = dateObj.getHours();
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = String(hours24 % 12 || 12).padStart(2, "0");
  const mins = String(dateObj.getMinutes()).padStart(2, "0");
  const dd = String(dateObj.getDate()).padStart(2, "0");
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const yy = String(dateObj.getFullYear()).slice(-2);
  return `সময়ঃ ${hours12}:${mins} ${period}, তারিখ : ${dd}/${mm}/${yy}`;
}

function normalizeQuestion(q: any): Question {
  if (!q) {
    return {
      id: 0,
      question: "",
      questionText: "",
      subject: "General",
      subjectName: "General",
      options: ["", "", "", ""],
      correctIndex: 0,
      correctOptionIndex: 0,
      explanation: "",
      questionImage: null,
      optionImages: [null, null, null, null],
      explanationImage: null,
    };
  }
  const qText = String(q.question || q.questionText || q.question_text || q.title || "").trim();
  const subName = String(q.subject || q.subjectName || q.subject_name || "General").trim();
  const cIdx = q.correctIndex !== undefined && q.correctIndex !== null 
    ? Number(q.correctIndex) 
    : (q.correctOptionIndex !== undefined && q.correctOptionIndex !== null ? Number(q.correctOptionIndex) : 0);
  const opts = Array.isArray(q.options) ? q.options.map((o: any) => String(o || "")) : ["", "", "", ""];
  const media = extractQuestionMediaFields(q, opts.length);

  return {
    ...q,
    id: q.id || `q_${Math.random()}`,
    question: qText,
    questionText: qText,
    subject: subName,
    subjectName: subName,
    correctIndex: isNaN(cIdx) ? 0 : cIdx,
    correctOptionIndex: isNaN(cIdx) ? 0 : cIdx,
    options: opts,
    explanation: String(q.explanation || "").trim(),
    questionImage: media.questionImage,
    optionImages: media.optionImages,
    explanationImage: media.explanationImage,
  };
}

function matchesSubject(questionSubject: string, targetSubjects: string[]): boolean {
  const qSub = (questionSubject || "").toLowerCase().trim();
  if (!targetSubjects || targetSubjects.length === 0 || targetSubjects.includes("All")) {
    return !isQuestionBankSubject(qSub);
  }

  if (!qSub) return false;

  return targetSubjects.some(target => {
    const tSub = target.toLowerCase().trim();
    if (!tSub || tSub === "all") return !isQuestionBankSubject(qSub);

    // Strictly isolate Question Bank MCQs from all non-Question-Bank subjects
    if (isQuestionBankSubject(qSub)) {
      return isQuestionBankSubject(tSub);
    }
    if (isQuestionBankSubject(tSub)) {
      return false;
    }

    // Direct exact match or bidirectional substring match
    if (qSub === tSub || qSub.includes(tSub) || tSub.includes(qSub)) return true;

    // 1. Bangla (Literature, Grammar, General)
    if (tSub.includes("bangla") || tSub.includes("বাংলা")) {
      if (tSub.includes("literature") || tSub.includes("সাহিত্য")) {
        if (qSub.includes("gramm") || qSub.includes("ব্যাকরণ")) return false;
        return qSub.includes("bangla literature") || qSub.includes("বাংলা সাহিত্য") || qSub.includes("bangla lit") || qSub === "bangla" || qSub === "বাংলা";
      }
      if (tSub.includes("gramm") || tSub.includes("ব্যাকরণ")) {
        if (qSub.includes("literat") || qSub.includes("সাহিত্য")) return false;
        return qSub.includes("bangla gramm") || qSub.includes("bangla gram") || qSub.includes("বাংলা ব্যাকরণ") || qSub === "bangla" || qSub === "বাংলা";
      }
      return qSub.includes("bangla") || qSub.includes("বাংলা");
    }

    // 2. English (Literature, Grammar, General)
    if (tSub.includes("english") || tSub.includes("ইংরেজি")) {
      if (tSub.includes("literature") || tSub.includes("সাহিত্য")) {
        if (qSub.includes("gramm") || qSub.includes("ব্যাকরণ")) return false;
        return qSub.includes("english literature") || qSub.includes("ইংরেজি সাহিত্য") || qSub.includes("eng lit") || qSub === "english" || qSub === "ইংরেজি";
      }
      if (tSub.includes("gramm") || tSub.includes("ব্যাকরণ")) {
        if (qSub.includes("literat") || qSub.includes("সাহিত্য")) return false;
        return qSub.includes("english gramm") || qSub.includes("english gram") || qSub.includes("ইংরেজি ব্যাকরণ") || qSub === "english" || qSub === "ইংরেজি";
      }
      return qSub.includes("english") || qSub.includes("ইংরেজি");
    }

    // 3. Bangladesh Affairs
    if (tSub.includes("bangladesh") || tSub.includes("বাংলাদেশ")) {
      if (qSub.includes("international") || qSub.includes("আন্তর্জাতিক")) return false;
      return qSub.includes("bangladesh") || qSub.includes("বাংলাদেশ");
    }

    // 4. International Affairs
    if (tSub.includes("international") || tSub.includes("আন্তর্জাতিক")) {
      if (qSub.includes("bangladesh") || qSub.includes("বাংলাদেশ")) return false;
      return qSub.includes("international") || qSub.includes("আন্তর্জাতিক");
    }

    // 5. Geography
    if (tSub.includes("geography") || tSub.includes("ভূগোল")) {
      return qSub.includes("geography") || qSub.includes("ভূগোল") || qSub.includes("environment") || qSub.includes("দুর্যোগ");
    }

    // 6. General Science
    if (tSub.includes("general science") || tSub.includes("সাধারণ বিজ্ঞান") || tSub === "science" || tSub === "বিজ্ঞান") {
      if (qSub.includes("computer") || qSub.includes("technology") || qSub.includes("ict") || qSub.includes("কম্পিউটার") || qSub.includes("তথ্যপ্রযুক্তি")) return false;
      return qSub.includes("science") || qSub.includes("বিজ্ঞান");
    }

    // 7. Technology / Computer / ICT
    if (tSub.includes("technology") || tSub.includes("computer") || tSub.includes("ict") || tSub.includes("তথ্যপ্রযুক্তি") || tSub.includes("কম্পিউটার")) {
      return qSub.includes("technology") || qSub.includes("computer") || qSub.includes("ict") || qSub.includes("তথ্যপ্রযুক্তি") || qSub.includes("কম্পিউটার");
    }

    // 8. Mathematics (Arithmetic, Algebra, Geometry, Trigonometry, General Math)
    if (tSub.includes("math") || tSub.includes("গণিত") || tSub.includes("arithmetic") || tSub.includes("algebra") || tSub.includes("geometry") || tSub.includes("trigonometr") || tSub.includes("ত্রিকোণমিতি") || tSub.includes("বীজগণিত") || tSub.includes("পাটিগণিত") || tSub.includes("জ্যামিতি") || tSub.includes("গাণিতিক যুক্তি")) {
      // If the question is generally labeled Mathematics, Math, গণিত, or গাণিতিক যুক্তি, match all math sub-disciplines
      if (qSub === "mathematics" || qSub === "math" || qSub === "গণিত" || qSub === "গাণিতিক যুক্তি" || qSub === "সাধারণ গণিত" || qSub === "general math") {
        return true;
      }
      if (tSub.includes("arithmetic") || tSub.includes("পাটিগণিত")) {
        if (qSub.includes("algebra") || qSub.includes("geometry") || qSub.includes("trigonometr") || qSub.includes("বীজগণিত") || qSub.includes("জ্যামিতি") || qSub.includes("ত্রিকোণমিতি")) return false;
        return qSub.includes("arithmetic") || qSub.includes("পাটিগণিত") || qSub.includes("math") || qSub.includes("গণিত");
      }
      if (tSub.includes("algebra") || tSub.includes("বীজগণিত")) {
        if (qSub.includes("arithmetic") || qSub.includes("geometry") || qSub.includes("trigonometr") || qSub.includes("পাটিগণিত") || qSub.includes("জ্যামিতি") || qSub.includes("ত্রিকোণমিতি")) return false;
        return qSub.includes("algebra") || qSub.includes("বীজগণিত") || qSub.includes("math") || qSub.includes("গণিত");
      }
      if (tSub.includes("geometry") || tSub.includes("জ্যামিতি")) {
        if (qSub.includes("arithmetic") || qSub.includes("algebra") || qSub.includes("trigonometr") || qSub.includes("পাটিগণিত") || qSub.includes("বীজগণিত") || qSub.includes("ত্রিকোণমিতি")) return false;
        return qSub.includes("geometry") || qSub.includes("জ্যামিতি") || qSub.includes("math") || qSub.includes("গণিত");
      }
      if (tSub.includes("trigonometr") || tSub.includes("ত্রিকোণমিতি")) {
        if (qSub.includes("arithmetic") || qSub.includes("algebra") || qSub.includes("geometry") || qSub.includes("পাটিগণিত") || qSub.includes("বীজগণিত") || qSub.includes("জ্যামিতি")) return false;
        return qSub.includes("trigonometr") || qSub.includes("ত্রিকোণমিতি") || qSub.includes("math") || qSub.includes("গণিত");
      }
      return qSub.includes("math") || qSub.includes("গণিত");
    }

    // 9. Mental Ability
    if (tSub.includes("mental ability") || tSub.includes("মানসিক দক্ষতা") || tSub.includes("mental")) {
      return qSub.includes("mental") || qSub.includes("মানসিক");
    }

    // 10. Good Governance & Ethics
    if (tSub.includes("governance") || tSub.includes("ethics") || tSub.includes("সুশাসন") || tSub.includes("নৈতিকতা")) {
      return qSub.includes("governance") || qSub.includes("ethics") || qSub.includes("সুশাসন") || qSub.includes("নৈতিকতা") || qSub.includes("মূল্যবোধ");
    }

    // 11. Physics, Chemistry, Biology
    if (tSub.includes("physics") || tSub.includes("পদার্থ")) {
      return qSub.includes("physics") || qSub.includes("পদার্থ");
    }
    if (tSub.includes("chemistry") || tSub.includes("রসায়ন")) {
      return qSub.includes("chemistry") || qSub.includes("রসায়ন");
    }
    if (tSub.includes("biology") || tSub.includes("জীববিজ্ঞান") || tSub.includes("জীব")) {
      return qSub.includes("biology") || qSub.includes("জীব");
    }

    // 12. Recent & Updated
    if (tSub.includes("recent") || tSub.includes("updated") || tSub.includes("সাম্প্রতিক") || tSub.includes("আপডেট")) {
      return qSub.includes("recent") || qSub.includes("updated") || qSub.includes("সাম্প্রতিক") || qSub.includes("আপডেট");
    }

    return false;
  });
}

function getSubjectVariants(subject: string): string[] {
  if (!subject || subject === "All") return [];
  const s = subject.trim();
  const variants = new Set<string>([s]);
  const lower = s.toLowerCase();

  // Recent & Updated variants
  if (lower.includes("recent") || lower.includes("updated") || lower.includes("সাম্প্রতিক") || lower.includes("আপডেট")) {
    variants.add("Recent & Updated");
    variants.add("Recent and Updated");
    variants.add("Recent & updated");
    variants.add("Recent");
  }
  // Math Algebra variants
  else if (lower.includes("algebra") || lower.includes("বীজগণিত")) {
    variants.add("Mathematics (Algebra )");
    variants.add("Mathematics (Algebra)");
    variants.add("Algebra");
    variants.add("Mathematics(Algebra)");
  }
  // Math Arithmetic variants
  else if (lower.includes("arithmetic") || lower.includes("পাটিগণিত")) {
    variants.add("Mathematics (Arithmetic)");
    variants.add("Arithmetic");
    variants.add("Mathematics(Arithmetic)");
  }
  // Math Geometry variants
  else if (lower.includes("geometry") || lower.includes("জ্যামিতি")) {
    variants.add("Mathematics (Geometry)");
    variants.add("Geometry");
    variants.add("Mathematics(Geometry)");
  }
  // Math Trigonometry variants
  else if (lower.includes("trigonometr") || lower.includes("ত্রিকোণমিতি")) {
    variants.add("Trigonometry");
    variants.add("Mathematics (Trigonometry)");
    variants.add("Mathematics(Trigonometry)");
    variants.add("ত্রিকোণমিতি");
  }
  // Question Bank variants
  else if (isQuestionBankSubject(lower)) {
    QUESTION_BANK_SUBJECT_VARIANTS.forEach(v => variants.add(v));
  }

  return Array.from(variants);
}

interface AdminUser {
  id: string;
  email: string;
  full_name?: string;
  phone_number?: string;
  student_id?: string;
  role: string;
  status: "Active" | "Banned";
  created_at?: string;
}

interface AdminOffer {
  id: string;
  title: string;
  description: string;
  active: boolean;
}

export default function AdminPage() {
  // Authentication & RBAC states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentStaffSession, setCurrentStaffSession] = useState<AdminStaffUser | null>(null);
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
  const [staffSearchQuery, setStaffSearchQuery] = useState("");
  const [staffRoleFilter, setStaffRoleFilter] = useState<string>("all");
  const [staffStatusFilter, setStaffStatusFilter] = useState<string>("all");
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
  const [expandedPrivacyPolicyId, setExpandedPrivacyPolicyId] = useState<"jobmaster" | "brainbox" | null>(null);
  const [copiedPolicyUrl, setCopiedPolicyUrl] = useState<string | null>(null);

  // Leaderboard Admin Management State
  const [adminLeaderboardUsers, setAdminLeaderboardUsers] = useState<LeaderboardUser[]>([]);
  const [leaderboardSearchQuery, setLeaderboardSearchQuery] = useState("");
  const [adminLeaderboardSortPeriod, setAdminLeaderboardSortPeriod] = useState<"today" | "week" | "month" | "all_time">("today");
  const [adminLeaderboardVisibleLimit, setAdminLeaderboardVisibleLimit] = useState<number>(10);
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
  const [pkgFormTitle, setPkgFormTitle] = useState("");
  const [pkgFormDesc, setPkgFormDesc] = useState("");
  const [pkgFormPrice, setPkgFormPrice] = useState("");
  const [pkgFormOldPrice, setPkgFormOldPrice] = useState("");
  const [pkgFormBadgePreset, setPkgFormBadgePreset] = useState<"none" | "POPULAR" | "BEST VALUE" | "NEW" | "BASIC" | "custom">("none");
  const [pkgFormBadgeCustom, setPkgFormBadgeCustom] = useState("");
  const [pkgFormCategory, setPkgFormCategory] = useState<"all" | "course">("all");
  const [pkgFormOrder, setPkgFormOrder] = useState<number>(1);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [adminTransactions, setAdminTransactions] = useState<PaymentTransaction[]>([]);
  const [adminSubscriptions, setAdminSubscriptions] = useState<UserSubscription[]>([]);
  const [loadingPayments, setLoadingPayments] = useState<boolean>(false);
  const [showPaymentsSqlBox, setShowPaymentsSqlBox] = useState<boolean>(false);
  const [approvalFilterStatus, setApprovalFilterStatus] = useState<"pending" | "completed" | "rejected" | "all">("pending");
  const [approvalSearchQuery, setApprovalSearchQuery] = useState<string>("");
  const [approvalActionLoadingId, setApprovalActionLoadingId] = useState<string | null>(null);

  // Pro Users Management State
  const [proListSearchQuery, setProListSearchQuery] = useState<string>("");
  const [grantProSearchQuery, setGrantProSearchQuery] = useState<string>("");
  const [selectedUserForPro, setSelectedUserForPro] = useState<AdminUser | null>(null);
  const [grantProPkgId, setGrantProPkgId] = useState<string>("pkg-1m");
  const [grantProExpiryDate, setGrantProExpiryDate] = useState<string>("");
  const [editingProSubId, setEditingProSubId] = useState<string | null>(null);
  const [editProExpiryDate, setEditProExpiryDate] = useState<string>("");
  const [editProPkgId, setEditProPkgId] = useState<string>("");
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
  const [courseFormBg, setCourseFormBg] = useState<string>("bg-[#FFF1E6]");
  const [courseFormIconColor, setCourseFormIconColor] = useState<string>("text-orange-600");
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
  const [prepFormBg, setPrepFormBg] = useState<string>("bg-[#FFF1E6]");
  const [prepFormText, setPrepFormText] = useState<string>("text-orange-600");
  const [prepFormShowQuickTools, setPrepFormShowQuickTools] = useState<boolean>(true);
  const [prepFormSubSubjects, setPrepFormSubSubjects] = useState<SubCategoryItem[]>([]);
  const [hasUnsavedPrepChanges, setHasUnsavedPrepChanges] = useState<boolean>(false);

  // Pro Section Management State
  const [proSectionList, setProSectionList] = useState<ProSectionItem[]>(getCachedProSection());
  const [editingProId, setEditingProId] = useState<string | null>(null);
  const [proFormSerial, setProFormSerial] = useState<number>(1);
  const [proFormId, setProFormId] = useState<string>("");
  const [proFormName, setProFormName] = useState<string>("");
  const [proFormSub, setProFormSub] = useState<string>("");
  const [proFormIcon, setProFormIcon] = useState<string>("Briefcase");
  const [proFormBg, setProFormBg] = useState<string>("bg-purple-50");
  const [proFormText, setProFormText] = useState<string>("text-purple-600");
  const [proFormActive, setProFormActive] = useState<boolean>(true);
  const [proFormSubSubjects, setProFormSubSubjects] = useState<SubCategoryItem[]>([]);

  // Standalone Question Bank Subjects Management State
  const [qbSubjectsList, setQbSubjectsList] = useState<SubCategoryItem[]>(getCachedQbSubjects());
  const [qbEditingSubId, setQbEditingSubId] = useState<string | null>(null);

  // Job Circulars Management State
  const [circularCategories, setCircularCategories] = useState<JobCircularCategory[]>(getCachedJobCircularCategories());
  const [circularPosts, setCircularPosts] = useState<JobCircularPost[]>(getCachedJobCircularPosts());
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
  const SUBJECT_COUNTS_TTL = 10 * 60 * 1000; // 10 minutes cache TTL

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
  const [newOfferTitle, setNewOfferTitle] = useState("");
  const [newOfferDesc, setNewOfferDesc] = useState("");
  const [newOfferActive, setNewOfferActive] = useState(true);

  // Load state and auth status from localStorage on mount
  useEffect(() => {
    // Check authentication and RBAC session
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
      // Strictly cross-check against database to make sure user was not removed or suspended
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

    // Real-time heartbeat & focus validator: kicks out immediately if an admin is deleted or suspended
    const checkLiveSession = async () => {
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

    const sessionInterval = setInterval(checkLiveSession, 15000); // Check every 15s
    const handleWindowFocus = () => { checkLiveSession(); };
    window.addEventListener("focus", handleWindowFocus);
    window.addEventListener("visibilitychange", handleWindowFocus);

    // Load admin staff list from Supabase/cache
    fetchAdminStaffFromDb(true).then((staff) => {
      if (staff && staff.length > 0) {
        setAdminStaffList(staff);
      }
    });

    // Load users from Supabase DB or cache
    fetchAllProfilesFromDb().then((dbProfiles) => {
      if (dbProfiles && dbProfiles.length > 0) {
        setUsers(dbProfiles);
      } else {
        const cachedUsers = localStorage.getItem("job_master_registered_users") || localStorage.getItem("job_master_admin_users");
        if (cachedUsers) setUsers(JSON.parse(cachedUsers));
      }
    });

    const cachedOffers = localStorage.getItem("job_master_admin_offers");
    if (cachedOffers) setOffers(JSON.parse(cachedOffers));

    // Fetch questions & exam papers from Supabase/Storage
    loadExamPapersFromDb();
    fetchSubjectWiseCounts();
    const cachedParticipantCounts = getCachedExamParticipantCounts();
    if (Object.keys(cachedParticipantCounts).length > 0) {
      setExamParticipantCounts(cachedParticipantCounts);
    }
    fetchExamParticipantCountsFromDb(true).then((counts) => {
      if (counts) setExamParticipantCounts(counts);
    });
    const unsubExams = subscribeToExamPapers(setExamPapers);
    const unsubExamParticipants = subscribeToExamParticipantCounts(setExamParticipantCounts);

    // Fetch packages & subscriptions & subscribe
    fetchPackagesFromDb().then((pkgs) => {
      setPackagesList(pkgs);
      setPkgFormOrder(pkgs.length + 1);
      if (pkgs.length > 0) {
        const firstPkg = pkgs.find((p) => p.active !== false) || pkgs[0];
        setGrantProPkgId((prev) => prev || firstPkg.id);
      }
    });
    fetchAdminPaymentsData();
    const unsubPkgs = subscribeToPackages(setPackagesList);

    // Fetch courses & prep subjects & appSettings & subscribe
    fetchAppSettingsFromDb(true).then((s) => {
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
    fetchCoursesFromDb(true).then((courses) => {
      setCoursesList(courses);
    });
    fetchPrepSubjectsFromDb(true).then((prep) => {
      setPrepSubjectsList(prep);
    });
    fetchProSectionFromDb(true).then((pro) => {
      if (pro) setProSectionList(pro);
    });
    fetchQbSubjectsFromDb(true).then((qbSubs) => {
      if (qbSubs) setQbSubjectsList(qbSubs);
    });
    fetchJobCircularsFromDb().then(({ categories, posts }) => {
      if (categories && categories.length > 0) {
        setCircularCategories(categories);
        if (!editingCircularCatId) setCircularCatSerial(categories.length + 1);
      }
      if (posts) setCircularPosts(posts);
    });
    fetchLeaderboard().then((lbUsers) => {
      if (lbUsers) setAdminLeaderboardUsers(lbUsers);
    });
    const unsubCoursesPrep = subscribeToCoursesAndPrep(setCoursesList, setPrepSubjectsList, setProSectionList);
    const unsubQbSubjects = subscribeToQbSubjects(setQbSubjectsList);
    const unsubCirculars = subscribeToJobCirculars(setCircularCategories, setCircularPosts);

    return () => {
      clearInterval(sessionInterval);
      window.removeEventListener("focus", handleWindowFocus);
      window.removeEventListener("visibilitychange", handleWindowFocus);
      unsubExams();
      unsubExamParticipants();
      unsubPkgs();
      unsubCoursesPrep();
      unsubQbSubjects();
      unsubCirculars();
      unsubAppSettings();
    };
  }, []);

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
  };

  // Refresh Leaderboard from server
  const refreshAdminLeaderboard = async (silent = false) => {
    setIsAdminLeaderboardLoading(true);
    try {
      const users = await fetchLeaderboard(true);
      if (users) {
        setAdminLeaderboardUsers(users);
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

  // Auto-fetch fresh server leaderboard when switching to leaderboard tab
  useEffect(() => {
    if (activeTab === "leaderboard") {
      refreshAdminLeaderboard(true);
    }
  }, [activeTab]);

  // Dynamic sorting according to selected period (Today, Week, Month, All Time)
  const sortedLeaderboardUsers = useMemo(() => {
    const list = [...adminLeaderboardUsers];
    list.sort((a, b) => {
      let scoreA = 0;
      let scoreB = 0;
      if (adminLeaderboardSortPeriod === "today") {
        scoreA = Number(a.today_score) || 0;
        scoreB = Number(b.today_score) || 0;
      } else if (adminLeaderboardSortPeriod === "week") {
        scoreA = Number(a.week_score) || 0;
        scoreB = Number(b.week_score) || 0;
      } else if (adminLeaderboardSortPeriod === "month") {
        scoreA = Number(a.month_score) || 0;
        scoreB = Number(b.month_score) || 0;
      } else {
        scoreA = Number(a.all_time_score) || 0;
        scoreB = Number(b.all_time_score) || 0;
      }

      if (scoreB !== scoreA) {
        return scoreB - scoreA;
      }
      return (Number(b.all_time_score) || 0) - (Number(a.all_time_score) || 0);
    });
    return list;
  }, [adminLeaderboardUsers, adminLeaderboardSortPeriod]);

  // Search filtered leaderboard users
  const filteredLeaderboardUsers = useMemo(() => {
    if (!leaderboardSearchQuery.trim()) return sortedLeaderboardUsers;
    const q = leaderboardSearchQuery.toLowerCase().trim();
    return sortedLeaderboardUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.student_id && u.student_id.toLowerCase().includes(q))
    );
  }, [sortedLeaderboardUsers, leaderboardSearchQuery]);

  // Display limited leaderboard users (Default 10, or 20, 30, 40, 50)
  const visibleLeaderboardUsers = useMemo(() => {
    return filteredLeaderboardUsers.slice(0, adminLeaderboardVisibleLimit);
  }, [filteredLeaderboardUsers, adminLeaderboardVisibleLimit]);

  // Package Management Handlers
  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgFormTitle.trim() || !pkgFormPrice.trim()) {
      triggerNotification("error", "প্যাকেজের শিরোনাম এবং মূল্য পূরণ করা বাধ্যতামূলক।");
      return;
    }

    let badgeVal: string | null = null;
    if (pkgFormBadgePreset === "custom") {
      badgeVal = pkgFormBadgeCustom.trim() || null;
    } else if (pkgFormBadgePreset !== "none") {
      badgeVal = pkgFormBadgePreset;
    }

    let bgVal = "bg-white";
    let borderVal = "border-slate-200/80";
    if (badgeVal === "POPULAR") {
      bgVal = "bg-gradient-to-b from-white to-amber-50/20";
      borderVal = "border-amber-200/80";
    } else if (badgeVal === "BEST VALUE") {
      bgVal = "bg-gradient-to-b from-white to-blue-50/20";
      borderVal = "border-blue-200/80";
    } else if (badgeVal === "NEW") {
      bgVal = "bg-gradient-to-b from-white to-indigo-50/20";
      borderVal = "border-indigo-200/80";
    }

    const pkgToSave: PackageItem = {
      id: editingPkgId || `pkg_${Date.now()}`,
      title: pkgFormTitle.trim(),
      desc: pkgFormDesc.trim(),
      price: pkgFormPrice.trim(),
      oldPrice: pkgFormOldPrice.trim() || null,
      badge: badgeVal,
      category: pkgFormCategory,
      bg: bgVal,
      border: borderVal,
      order: Number(pkgFormOrder) || (packagesList.length + 1),
      active: true,
      createdAt: new Date().toISOString()
    };

    const updated = await savePackageToDb(pkgToSave);
    setPackagesList(updated);
    triggerNotification("success", editingPkgId ? "প্যাকেজ আপডেট ও সার্ভারে সিঙ্ক করা হয়েছে!" : "নতুন প্যাকেজ যুক্ত ও সার্ভারে সিঙ্ক করা হয়েছে!");

    handleCancelPkgEdit();
  };

  const handleSyncPackagesToSupabase = async () => {
    triggerNotification("success", "সার্ভারে সিঙ্ক করা হচ্ছে...");
    const res = await syncAllPackagesToSupabase(packagesList);
    if (res.success) {
      triggerNotification("success", "✅ " + res.message);
    } else {
      triggerNotification("error", "⚠️ সিঙ্ক এরর: " + res.message);
    }
  };

  const handleStartEditPackage = (pkg: PackageItem) => {
    setEditingPkgId(pkg.id);
    setPkgFormTitle(pkg.title);
    setPkgFormDesc(pkg.desc);
    setPkgFormPrice(pkg.price);
    setPkgFormOldPrice(pkg.oldPrice || "");
    if (!pkg.badge) {
      setPkgFormBadgePreset("none");
      setPkgFormBadgeCustom("");
    } else if (["POPULAR", "BEST VALUE", "NEW", "BASIC"].includes(pkg.badge)) {
      setPkgFormBadgePreset(pkg.badge as any);
      setPkgFormBadgeCustom("");
    } else {
      setPkgFormBadgePreset("custom");
      setPkgFormBadgeCustom(pkg.badge);
    }
    setPkgFormCategory(pkg.category || "all");
    setPkgFormOrder(pkg.order || 1);
  };

  const handleCancelPkgEdit = () => {
    setEditingPkgId(null);
    setPkgFormTitle("");
    setPkgFormDesc("");
    setPkgFormPrice("");
    setPkgFormOldPrice("");
    setPkgFormBadgePreset("none");
    setPkgFormBadgeCustom("");
    setPkgFormCategory("all");
    setPkgFormOrder(packagesList.length + 1);
  };

  const handleDeletePackage = (id: string, title: string) => {
    requestDeleteConfirmation({
      title: "প্যাকেজ ডিলেট সতর্কবার্তা",
      itemName: title,
      message: `আপনি কি নিশ্চিত যে "${title}" প্যাকেজটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = await deletePackageFromDb(id);
        setPackagesList(updated);
        triggerNotification("success", "প্যাকেজ সফলভাবে ডিলিট করা হয়েছে।");
        if (editingPkgId === id) {
          handleCancelPkgEdit();
        }
      },
    });
  };

  const fetchAdminPaymentsData = async (sessionOverride?: { email?: string; id?: string } | null) => {
    const email = (sessionOverride?.email ?? currentStaffSession?.email ?? "").trim();
    const id = (sessionOverride?.id ?? currentStaffSession?.id ?? "").trim();
    if (!email && !id) return;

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
      }
    } catch {
      // Ignore network issues
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    if (
      currentStaffSession &&
      (canManageUsers(currentStaffSession) || canManagePackages(currentStaffSession))
    ) {
      fetchAdminPaymentsData(currentStaffSession);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStaffSession?.id, currentStaffSession?.email, activeTab]);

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

  const handleGrantProSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserForPro) {
      triggerNotification("error", "দয়া করে আগে একজন ইউজার নির্বাচন করুন।");
      return;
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
        return;
      }
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      if (Array.isArray(data.transactions)) setAdminTransactions(data.transactions);
      triggerNotification(
        "success",
        `${selectedUserForPro.full_name || selectedUserForPro.email} কে সফলভাবে প্রো ইউজার বানানো হয়েছে!`
      );
      setSelectedUserForPro(null);
      setGrantProSearchQuery("");
    } catch (err: any) {
      triggerNotification("error", err?.message || "সার্ভার কানেকশনে সমস্যা হয়েছে।");
    } finally {
      setProActionLoadingKey(null);
    }
  };

  const handleUpdateProExpiry = async (
    sub: UserSubscription,
    newExpiryDateYMD: string,
    newPackageId?: string
  ) => {
    if (!newExpiryDateYMD) {
      triggerNotification("error", "সঠিক মেয়াদ তারিখ নির্বাচন করুন।");
      return;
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
        return;
      }
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      setEditingProSubId(null);
      triggerNotification("success", "প্রো ইউজারের মেয়াদ ও প্যাকেজ সফলভাবে আপডেট করা হয়েছে!");
    } catch (err: any) {
      triggerNotification("error", err?.message || "মেয়াদ আপডেট ব্যর্থ হয়েছে।");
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
    setCourseFormBg(course.bg || "bg-[#FFF1E6]");
    setCourseFormIconColor(course.iconColor || "text-orange-600");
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
    setCourseFormBg("bg-[#FFF1E6]");
    setCourseFormIconColor("text-orange-600");
    setCourseFormSubSubjects([]);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseFormName.trim() || !courseFormTitle.trim()) {
      triggerNotification("error", "কোর্সের নাম এবং টাইটেল দেওয়া বাধ্যতামূলক।");
      return;
    }
    const cId = courseFormId.trim() || courseFormName.toLowerCase().replace(/\s+/g, "_").replace(/[^a-z0-9_]/g, "");
    const normalizedSubs = (courseFormSubSubjects || [])
      .filter(s => s && s.name && s.name.trim() !== "")
      .map((s, idx) => ({
        ...s,
        name: s.name.trim(),
        sub: (s.sub || "").trim(),
        serial: idx + 1,
        bannerTitle: (s.bannerTitle || "").trim(),
        bannerSubtitle: (s.bannerSubtitle || "").trim(),
        icon: s.icon || "GraduationCap",
        badgeText: (s.badgeText || "").trim(),
        badgeColor: s.badgeColor || "red",
        bgColor: s.bgColor || SUB_SUBJECT_BG_PRESETS[idx % SUB_SUBJECT_BG_PRESETS.length].key,
      }));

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
    setPrepFormBg(prep.bg || "bg-[#FFF1E6]");
    setPrepFormText(prep.text || "text-orange-600");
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
    setPrepFormBg("bg-[#FFF1E6]");
    setPrepFormText("text-orange-600");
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
    const normalizedPrepSubs = (prepFormSubSubjects || [])
      .filter(s => s && s.name && s.name.trim() !== "")
      .map((s, idx) => ({
        ...s,
        name: s.name.trim(),
        sub: (s.sub || "").trim(),
        serial: idx + 1
      }));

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

  // Pro Section Handlers
  const handleSavePro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proFormName.trim()) {
      triggerNotification("error", "দয়া করে নাম ফিল্ড পূরণ করুন।");
      return;
    }

    const normalizedProSubs = (proFormSubSubjects || [])
      .filter(s => s && s.name && s.name.trim() !== "")
      .map((s, idx) => ({
        ...s,
        name: s.name.trim(),
        sub: (s.sub || "").trim(),
        serial: idx + 1
      }));

    const newItem: ProSectionItem = {
      id: editingProId || proFormId.trim() || `pro_${Date.now()}`,
      serial: Number(proFormSerial) || (proSectionList.length + 1),
      name: proFormName.trim(),
      sub: proFormSub.trim(),
      icon: proFormIcon,
      bg: proFormBg,
      text: proFormText,
      active: proFormActive,
      subSubjects: normalizedProSubs
    };

    let updated: ProSectionItem[] = [...proSectionList];
    if (editingProId) {
      const idx = updated.findIndex(p => p.id === editingProId);
      if (idx >= 0) updated[idx] = newItem;
      else updated.push(newItem);
    } else {
      updated.push(newItem);
    }

    updated.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    setProSectionList(updated);
    await saveProSectionToDb(updated);
    triggerNotification("success", editingProId ? "প্রো সেকশন আইটেম আপডেট করা হয়েছে!" : "নতুন প্রো সেকশন আইটেম যোগ করা হয়েছে!");
    handleCancelProEdit();
  };

  const handleCancelProEdit = () => {
    setEditingProId(null);
    setProFormSerial(proSectionList.length + 1);
    setProFormId("");
    setProFormName("");
    setProFormSub("");
    setProFormIcon("Briefcase");
    setProFormBg("bg-purple-50");
    setProFormText("text-purple-600");
    setProFormActive(true);
    setProFormSubSubjects([]);
  };

  const handleEditPro = (item: ProSectionItem) => {
    setEditingProId(item.id);
    setProFormSerial(item.serial || 1);
    setProFormId(item.id);
    setProFormName(item.name || "");
    setProFormSub(item.sub || "");
    setProFormIcon(item.icon || "Briefcase");
    setProFormBg(item.bg || "bg-purple-50");
    setProFormText(item.text || "text-purple-600");
    setProFormActive(item.active !== false);
    setProFormSubSubjects(item.subSubjects ? JSON.parse(JSON.stringify(item.subSubjects)) : []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeletePro = (id: string, name: string) => {
    requestDeleteConfirmation({
      title: "প্রো সেকশন আইটেম ডিলেট সতর্কবার্তা",
      itemName: name,
      message: `আপনি কি নিশ্চিত যে "${name}" প্রো সেকশন আইটেমটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = proSectionList.filter(p => p.id !== id);
        setProSectionList(updated);
        await saveProSectionToDb(updated);
        triggerNotification("success", `"${name}" ডিলিট করা হয়েছে।`);
        if (editingProId === id) handleCancelProEdit();
      },
    });
  };

  const handleMoveProSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= proSectionList.length) return;
    const newList = [...proSectionList];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;
    newList.forEach((item, idx) => { item.serial = idx + 1; });
    setProSectionList(newList);
    await saveProSectionToDb(newList);
    triggerNotification("success", "প্রো সেকশন সিরিয়াল আপডেট করা হয়েছে!");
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
    await saveJobCircularPostsToDb(updated);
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
    const updated = circularPosts.map((p) =>
      p.id === id ? { ...p, active: p.active === false } : p
    );
    setCircularPosts(updated);
    await saveJobCircularPostsToDb(updated);
    triggerNotification("success", "বিজ্ঞপ্তির স্ট্যাটাস আপডেট হয়েছে!");
  };

  const handleDeleteCircularPost = (id: string, title?: string) => {
    requestDeleteConfirmation({
      title: "চাকরির বিজ্ঞপ্তি ডিলেট সতর্কবার্তা",
      itemName: title || "চাকরির বিজ্ঞপ্তি",
      message: `আপনি কি নিশ্চিত যে ${title ? `"${title}" ` : "এই "}বিজ্ঞপ্তিটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = circularPosts.filter((p) => p.id !== id);
        setCircularPosts(updated);
        await saveJobCircularPostsToDb(updated);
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

  const handleMoveProSubSubjectInList = async (proIndex: number, subIndex: number, direction: "up" | "down") => {
    const proItem = proSectionList[proIndex];
    if (!proItem || !proItem.subSubjects) return;
    const targetSubIdx = direction === "up" ? subIndex - 1 : subIndex + 1;
    if (targetSubIdx < 0 || targetSubIdx >= proItem.subSubjects.length) return;
    const updatedSubs = [...proItem.subSubjects];
    const temp = updatedSubs[subIndex];
    updatedSubs[subIndex] = updatedSubs[targetSubIdx];
    updatedSubs[targetSubIdx] = temp;
    updatedSubs.forEach((s, i) => { s.serial = i + 1; });

    const newList = proSectionList.map((p, idx) =>
      idx === proIndex ? { ...p, subSubjects: updatedSubs } : p
    );
    setProSectionList(newList);
    if (editingProId === proItem.id) {
      setProFormSubSubjects(JSON.parse(JSON.stringify(updatedSubs)));
    }
    await saveProSectionToDb(newList);
    triggerNotification("success", "সাব-সাবজেক্টের সিরিয়াল আপডেট করা হয়েছে!");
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
      const updatedList = currentSubs.map((s, idx) =>
        idx === targetIdx
          ? {
              ...s,
              name: cleanName,
              sub: cleanDesc,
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
    );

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
            <div className="w-8 h-8 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0 border border-orange-100/80">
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
            <span className="px-3 py-1 bg-gradient-to-r from-orange-500/10 to-amber-500/10 text-[#FF6A00] font-black text-xs rounded-xl border border-[#FF6A00]/20 whitespace-nowrap">
              মোট: {displayTotal} টি
            </span>
            <button
              type="button"
              onClick={() => fetchSubjectWiseCounts(true)}
              disabled={loadingSubjectCounts}
              className="p-1.5 hover:bg-orange-50 text-slate-400 hover:text-[#FF6A00] rounded-xl transition-all cursor-pointer border border-slate-100 hover:border-orange-200 active:scale-95"
              title="তাজা ডাটার জন্য রিফ্রেশ করুন (সাধারণত স্মার্ট ক্যাশে সংরক্ষিত থাকে যাতে সার্ভার ব্যান্ডউইথ সাশ্রয় হয়)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingSubjectCounts ? "animate-spin text-[#FF6A00]" : ""}`} />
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
                    ? "bg-orange-50/80 border-[#FF6A00] ring-2 ring-[#FF6A00]/25 shadow-xs"
                    : "bg-slate-50/70 hover:bg-white hover:border-orange-200/80 border-slate-100 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs text-slate-800 group-hover:text-[#FF6A00] transition-colors truncate">
                        {meta.bn}
                      </span>
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00] shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold block truncate">
                      {sub}
                    </span>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className={`inline-block px-2.5 py-1 text-xs font-black rounded-xl border ${
                      count > 0
                        ? "bg-white text-[#FF6A00] border-orange-200 shadow-xs"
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
                      className="h-full bg-gradient-to-r from-orange-400 to-[#FF6A00] rounded-full transition-all duration-500"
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
              className="text-[#FF6A00] hover:underline font-extrabold cursor-pointer"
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

  // Debounced Effect to handle initial load, limit changes, subject filter changes, and search query typing
  useEffect(() => {
    const timer = setTimeout(() => {
      loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [displayLimit, selectedSubjectFilter, searchQuery]);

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

  // Handle Add Offer Banner
  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfferTitle.trim() || !newOfferDesc.trim()) {
      triggerNotification("error", "অফারের শিরোনাম এবং বিবরণ উভয়ই প্রদান করুন।");
      return;
    }

    const newOffer: AdminOffer = {
      id: `o-${Date.now()}`,
      title: newOfferTitle.trim(),
      description: newOfferDesc.trim(),
      active: newOfferActive
    };

    const updated = [newOffer, ...offers];
    saveOffers(updated);

    // Reset Form
    setNewOfferTitle("");
    setNewOfferDesc("");
    setNewOfferActive(true);
    triggerNotification("success", "নতুন অফার ব্যানারটি সফলভাবে তৈরি করা হয়েছে!");
  };

  // Toggle Offer Active State
  const toggleOfferActive = (offerId: string) => {
    const updated = offers.map(offer => {
      if (offer.id === offerId) {
        const nextActive = !offer.active;
        triggerNotification(
          "success", 
          `ব্যানার "${offer.title.slice(0, 20)}..." ${nextActive ? "চালু" : "বন্ধ"} করা হয়েছে।`
        );
        return { ...offer, active: nextActive };
      }
      return offer;
    });
    saveOffers(updated);
  };

  // Loading indicator for mounting hook consistency
  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="w-10 h-10 border-4 border-[#FF6A00] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-semibold text-slate-500">লোডিং হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...</p>
      </div>
    );
  }

  // ==========================================
  // RENDER: LOGIN COMPONENT
  // ==========================================
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#1e293b] to-slate-950 flex flex-col items-center justify-center p-4 font-sans selection:bg-[#FF6A00] selection:text-white">
        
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
                <div className="w-8 h-8 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0">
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
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                    className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md shadow-orange-500/20 cursor-pointer transition-all"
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
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#FF6A00] opacity-5 rounded-full translate-x-12 -translate-y-12"></div>
          
          <div className="text-center space-y-2">
            <div className="inline-flex w-14 h-14 bg-orange-50 text-[#FF6A00] rounded-2xl items-center justify-center shadow-inner">
              <ShieldCheck className="w-8 h-8 stroke-[2]" />
            </div>
            
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              Job Master <span className="text-[#FF6A00]">Admin Hub</span>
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all font-semibold"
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-11 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#FF6A00] focus:border-transparent transition-all font-semibold"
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
                className="w-full bg-[#FF6A00] hover:bg-orange-600 active:scale-95 text-white font-black py-3.5 rounded-2xl text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-50"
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-10 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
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
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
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
                className="w-full bg-[#FF6A00] hover:bg-orange-600 active:scale-95 text-white font-black py-3 rounded-2xl text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-orange-500/20 transition-all cursor-pointer disabled:opacity-50"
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
            <Link href="/" prefetch={false} className="flex items-center gap-1.5 hover:text-[#FF6A00] transition-colors">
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
  return (
    <div className="admin-panel admin-root h-screen h-dvh w-full bg-slate-50/50 flex flex-col font-sans selection:bg-[#FF6A00] selection:text-white overflow-hidden">
      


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
              <span className="text-[9px] font-black tracking-[0.1em] text-[#FF6A00] bg-orange-50 px-2 py-0.5 rounded uppercase">
                ADMIN HUB
              </span>
              <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                ONLINE
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-black text-slate-800 tracking-tight flex items-center gap-1.5">
              Job <span className="text-[#FF6A00]">Master Panel</span>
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
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <HelpCircle className={`w-4 h-4 ${activeTab === "questions" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>এমসিকিউ ভান্ডার ({totalQuestionsCount || questions.length})</span>
              </button>
            )}

            {canManageExams(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("exam_papers")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "exam_papers"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <FileText className={`w-4 h-4 ${activeTab === "exam_papers" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>প্রশ্ন পত্র তৈরি ({regularExamPapers.length})</span>
              </button>
            )}

            {(canManageExams(currentStaffSession) || canManageQuestions(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("question_bank")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "question_bank"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <Database className={`w-4 h-4 ${activeTab === "question_bank" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>প্রশ্ন ব্যাংক ({questionBankPapers.length})</span>
              </button>
            )}

            {canManageUsers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("users")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "users"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <Users className={`w-4 h-4 ${activeTab === "users" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>ইউজার লিস্ট ({users.length})</span>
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
                  <span>Approval ({pendingApprovalTransactions.length})</span>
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
                  <span>প্রো ইউজার ({activeProUsers.length})</span>
                </button>
              </>
            )}

            {canManageOffers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("offers")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "offers"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <Megaphone className={`w-4 h-4 ${activeTab === "offers" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>ব্যানার ও অফার ({offers.length})</span>
              </button>
            )}

            {canManagePackages(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("packages")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "packages"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <Package className={`w-4 h-4 ${activeTab === "packages" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>প্যাকেজ কন্ট্রোল ({packagesList.length})</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("courses")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "courses"
                      ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                      : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                  }`}
                >
                  <Compass className={`w-4 h-4 ${activeTab === "courses" ? "text-white" : "text-[#FF6A00]"}`} />
                  <span>কোর্সসমূহ ({coursesList.length})</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("prep_hub")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "prep_hub"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <BookOpen className={`w-4 h-4 ${activeTab === "prep_hub" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>প্রিপারেশন হাব ({prepHubPapers.length})</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("pro_section")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "pro_section"
                      ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                      : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                  }`}
                >
                  <Briefcase className={`w-4 h-4 ${activeTab === "pro_section" ? "text-white" : "text-[#FF6A00]"}`} />
                  <span>প্রো সেকশন ({proSectionList.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab("job_circulars")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "job_circulars"
                      ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                      : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                  }`}
                >
                  <Newspaper className={`w-4 h-4 ${activeTab === "job_circulars" ? "text-white" : "text-[#FF6A00]"}`} />
                  <span>চাকরির বিজ্ঞপ্তি ({circularCategories.length})</span>
                </button>
              </>
            )}

            {canManageSettings(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("switches")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "switches"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <Sliders className={`w-4 h-4 ${activeTab === "switches" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>কন্ট্রোল সুইচ</span>
              </button>
            )}

            {canManageLeaderboard(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "leaderboard"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <Trophy className={`w-4 h-4 ${activeTab === "leaderboard" ? "text-white" : "text-[#FF6A00]"}`} />
                <span>কুইজ লিডারবোর্ড ({adminLeaderboardUsers.length})</span>
              </button>
            )}

            {canManageNotifications(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("notifications")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "notifications"
                    ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm shadow-orange-500/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                }`}
              >
                <Bell className={`w-4 h-4 ${activeTab === "notifications" ? "text-white" : "text-[#FF6A00]"}`} />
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
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>এমসিকিউ ভান্ডার ({totalQuestionsCount || questions.length})</span>
              </button>
            )}

            {/* Tab Button 2: Exam Papers / Question Sets */}
            {canManageExams(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("exam_papers")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "exam_papers"
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>প্রশ্ন পত্র তৈরি ({regularExamPapers.length})</span>
              </button>
            )}

            {/* Tab Button 2B: Dedicated Question Bank Section */}
            {(canManageExams(currentStaffSession) || canManageQuestions(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("question_bank")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "question_bank"
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Database className="w-4 h-4" />
                <span>প্রশ্ন ব্যাংক ({questionBankPapers.length})</span>
              </button>
            )}

            {/* Tab Button 3: Users */}
            {canManageUsers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("users")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "users"
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>ইউজার লিস্ট ({users.length})</span>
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
                  {pendingApprovalTransactions.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                      {pendingApprovalTransactions.length}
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
                  <span>প্রো ইউজার ({activeProUsers.length})</span>
                </button>
              </>
            )}

            {/* Tab Button 4: Offers */}
            {canManageOffers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("offers")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "offers"
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Megaphone className="w-4 h-4" />
                <span>ব্যানার ও অফার ({offers.length})</span>
              </button>
            )}

            {/* Tab Button 5: Packages Management */}
            {canManagePackages(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("packages")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "packages"
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Package className="w-4 h-4" />
                <span>প্যাকেজ কন্ট্রোল ({packagesList.length})</span>
              </button>
            )}

            {/* Tab Button 6: Our Courses Management */}
            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("courses")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "courses"
                      ? "bg-orange-50 text-[#FF6A00]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>কোর্সসমূহ ({coursesList.length})</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("prep_hub")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "prep_hub"
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>প্রিপারেশন হাব ({prepHubPapers.length})</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("pro_section")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "pro_section"
                      ? "bg-orange-50 text-[#FF6A00]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>প্রো সেকশন ({proSectionList.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab("job_circulars")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "job_circulars"
                      ? "bg-orange-50 text-[#FF6A00]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Newspaper className="w-4 h-4" />
                  <span>চাকরির বিজ্ঞপ্তি ({circularCategories.length})</span>
                </button>
              </>
            )}

            {/* Tab Button 8: Control Switches */}
            {canManageSettings(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("switches")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "switches"
                    ? "bg-orange-50 text-[#FF6A00]"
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
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Trophy className="w-4 h-4 text-[#FF6A00]" />
                <span>কুইজ লিডারবোর্ড ({adminLeaderboardUsers.length})</span>
              </button>
            )}

            {/* Tab Button 10: Push Notifications Dispatcher */}
            {canManageNotifications(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("notifications")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "notifications"
                    ? "bg-orange-50 text-[#FF6A00]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Bell className="w-4 h-4 text-[#FF6A00]" />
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
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#FF6A00] opacity-5 rounded-full translate-x-4 -translate-y-4"></div>
              <div className="w-10 h-10 bg-orange-50 text-[#FF6A00] rounded-2xl flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">মোট প্রশ্ন সংখ্যা</span>
                <span className="text-base sm:text-lg font-black text-slate-800 leading-none">{totalQuestionsCount || questions.length} টি</span>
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
                  <span className="text-base sm:text-lg font-black text-slate-800 leading-none">{users.length} জন</span>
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
                    {activeProUsers.length} জন
                  </span>
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">ম্যানেজ &rarr;</span>
                </div>
              </div>
            </div>

            {/* Stat Box 4: Quiz Contestants / Leaderboard */}
            <div 
              onClick={() => setActiveTab("leaderboard")}
              className="bg-white border border-slate-100 hover:border-orange-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all hover:shadow-md group"
              title="কুইজ লিডারবোর্ড ও প্রতিযোগী তালিকা দেখতে ক্লিক করুন"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#FF6A00] opacity-5 group-hover:opacity-10 rounded-full translate-x-4 -translate-y-4 transition-opacity"></div>
              <div className="w-10 h-10 bg-orange-50 text-[#FF6A00] rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Trophy className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">কুইজ প্রতিযোগী</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-[#FF6A00] leading-none">
                    {adminLeaderboardUsers.length} জন
                  </span>
                  <span className="text-[10px] font-black text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">লিডারবোর্ড &rarr;</span>
                </div>
              </div>
            </div>

          </div>

          {/* 2. Dynamic Panel Views */}
          
          {/* ========================================================= */}
          {/* VIEW A: QUESTIONS MANAGEMENT                               */}
          {/* ========================================================= */}
          {activeTab === "questions" && (() => {
            const displayedQuestions = questions;

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-left">
                
                {/* Left Column (Desktop View): Add New MCQ Question Form */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
                      <div className="w-7 h-7 bg-orange-50 text-[#FF6A00] rounded-lg flex items-center justify-center shrink-0">
                        <Plus className="w-4 h-4 stroke-[2.5px]" />
                      </div>
                      <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                        নতুন প্রশ্ন যোগ করুন (Add New MCQ Question)
                      </h3>
                    </div>

                    <form onSubmit={handleAddQuestion} className="space-y-4">
                      <div className="space-y-3">
                        {/* Question Text */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            প্রশ্ন (Question Text in Bangla/English)
                          </label>
                          <input 
                            type="text"
                            placeholder="যেমন: নিচের কোন চিত্রটি সঠিক?"
                            value={newQuestionText}
                            onChange={(e) => setNewQuestionText(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                          />
                          <QuestionMediaInput
                            label="প্রশ্নের চিত্র"
                            value={newQuestionImage}
                            onChange={setNewQuestionImage}
                            folder="questions"
                            compact
                          />
                        </div>

                        {/* Subject Selector */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            বিষয় নির্বাচন করুন (MCQ Subject Group)
                          </label>
                          <select
                            value={newSubjectName}
                            onChange={(e) => setNewSubjectName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                          >
                            {ALL_ADMIN_MCQ_SUBJECTS.map((sub) => (
                              <option key={sub} value={sub}>{sub === QUESTION_BANK_SUBJECT ? "আউটডেটেড" : sub}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Options inputs */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          সম্ভাব্য অপশনসমূহ (4 MCQ Options)
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {newOptions.map((opt, idx) => (
                            <div key={idx} className="space-y-1.5 bg-slate-50/40 p-2 rounded-2xl border border-slate-100">
                              <span className="text-[9px] font-black text-slate-400 pl-1">অপশন {idx + 1}</span>
                              <input 
                                type="text"
                                placeholder={`অপশন ${idx + 1} (টেক্সট বা চিত্র দিন)`}
                                value={opt}
                                onChange={(e) => handleOptionChange(idx, e.target.value)}
                                className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                              />
                              <QuestionMediaInput
                                label={`অপশন ${idx + 1} চিত্র`}
                                value={newOptionImages[idx] || ""}
                                onChange={(val) => handleOptionImageChange(idx, val)}
                                folder="options"
                                compact
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3">
                        {/* Correct Answer Index Selector */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            সঠিক উত্তর নির্বাচন করুন (Correct Option Index)
                          </label>
                          <select
                            value={correctOptionIdx}
                            onChange={(e) => setCorrectOptionIdx(parseInt(e.target.value))}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                          >
                            <option value={0}>অপশন ১ (Option 1)</option>
                            <option value={1}>অপশন ২ (Option 2)</option>
                            <option value={2}>অপশন ৩ (Option 3)</option>
                            <option value={3}>অপশন ৪ (Option 4)</option>
                          </select>
                        </div>

                        {/* Explanation */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            বিশ্লেষণ বা ব্যাখ্যা (Explanation - Multi-line auto-expand)
                          </label>
                          <textarea 
                            rows={3}
                            placeholder="যেমন: মেঘনা নদী বাংলাদেশের দীর্ঘতম ও বৃহত্তম নদী।&#10;প্রয়োজনে এন্টার চেপে নতুন লাইনে বিস্তারিত ব্যাখ্যা লিখুন..."
                            value={newExplanation}
                            onChange={(e) => {
                              setNewExplanation(e.target.value);
                              e.target.style.height = "auto";
                              e.target.style.height = `${e.target.scrollHeight}px`;
                            }}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 resize-y min-h-[90px] leading-relaxed"
                          />
                          <QuestionMediaInput
                            label="ব্যাখ্যার ডায়াগ্রাম"
                            value={newExplanationImage}
                            onChange={setNewExplanationImage}
                            folder="explanations"
                            compact
                          />
                        </div>
                      </div>

                      {/* Submit button */}
                      <div className="pt-2 flex items-center gap-3">
                        <button
                          type="submit"
                          disabled={dbLoading}
                          className="bg-[#FF6A00] hover:bg-orange-600 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-orange-500/10 cursor-pointer flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5px]" />
                          প্রশ্ন যুক্ত করুন
                        </button>

                        {dbLoading && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
                            <RefreshCw className="w-4 h-4 animate-spin text-orange-500" />
                            সংরক্ষণ হচ্ছে...
                          </div>
                        )}
                      </div>
                    </form>
                  </div>

                  {/* Desktop View: Subject-wise Question Count Widget */}
                  <div className="hidden lg:block">
                    {renderSubjectWiseCounts(false)}
                  </div>
                </div>

                {/* Right Column (Desktop View): Question Bank Filter, Controls & Question List */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Search, Filter, Refresh, Seeding Toolbar & Display Limit Selection */}
                  <div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-5 sm:p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-slate-800 text-sm">প্রশ্ন ব্যাংক ফিল্টারিং ও অনুসন্ধান</h4>
                        <p className="text-[11px] text-slate-400 font-bold">বিষয়ভিত্তিক অনুসন্ধান এবং সরাসরি লাইভ ডেটাবেজ সিঙ্কিং টুলস</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {/* Manual Sync */}
                        <button
                          onClick={() => {
                            questionsCacheRef.current.clear();
                            loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
                            fetchSubjectWiseCounts(true);
                            triggerNotification("success", "ডেটাবেজ থেকে সর্বশেষ প্রশ্নসমূহ সফলভাবে রিফ্রেশ করা হয়েছে!");
                          }}
                          disabled={dbLoading}
                          className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 text-slate-700 font-bold text-xs px-3.5 py-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                          title="লাইভ Supabase থেকে ডেটা রিফ্রেশ করুন"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 text-[#FF6A00] ${dbLoading ? "animate-spin" : ""}`} />
                          রিফ্রেশ সিঙ্ক
                        </button>

                        {/* Seed Database button */}
                        <button
                          onClick={handleSeedDatabase}
                          disabled={dbLoading}
                          className="bg-orange-50 hover:bg-orange-100 border border-orange-200/50 text-[#FF6A00] font-black text-xs px-3.5 py-2 rounded-xl transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                          title="৩১টি প্রশ্ন দিয়ে ডেটাবেজ সিড করুন"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          ৩১টি ডেমো সিড
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {/* Search Query Input */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase pl-1 block">কীওয়ার্ড বা গণিত সমীকরণ খুঁজুন</label>
                        <input 
                          type="text"
                          placeholder="প্রশ্ন বা গণিত সমীকরণ দিয়ে সার্চ করুন (যেমন: x/y, 2y/x, a+b=12, a^2-b^2)..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                        />
                      </div>

                      {/* Subject Filter Dropdown */}
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase pl-1 block">বিষয় অনুযায়ী ফিল্টার</label>
                        <select
                          value={selectedSubjectFilter}
                          onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                        >
                          <option value="All">সকল বিষয় (All Subjects)</option>
                          {ALL_ADMIN_MCQ_SUBJECTS.map((sub) => (
                            <option key={sub} value={sub}>{sub === QUESTION_BANK_SUBJECT ? "আউটডেটেড" : sub}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Display Limit Options (10, 20, 30, 40, 50) */}
                    <div className="pt-2 border-t border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                        সর্বোচ্চ কতটি প্রশ্ন দেখাবে (সর্বশেষ সংযোজিত):
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[10, 20, 30, 40, 50].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => {
                              setDisplayLimit(num);
                              loadQuestionsFromDb(num, selectedSubjectFilter, searchQuery);
                            }}
                            className={`px-3 py-1 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                              displayLimit === num
                                ? "bg-[#FF6A00] text-white shadow-sm shadow-orange-500/20"
                                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80"
                            }`}
                          >
                            {num}টি
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Mobile View: Subject Question Count Section */}
                    <div className="block lg:hidden pt-3 border-t border-slate-200/60">
                      {renderSubjectWiseCounts(true)}
                    </div>

                  </div>

                  {/* Table / Card List Container */}
                  <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <h3 className="font-extrabold text-sm text-slate-800">
                          বিদ্যমান প্রশ্ন ব্যাংক তালিকা
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold">লাইভ Supabase প্রশ্ন ব্যাংক সংগ্রহশালা (সর্বশেষ প্রশ্নসমূহ প্রথমে)</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-extrabold bg-slate-100 text-slate-500 px-3 py-1 rounded-full">
                          মোট: {totalQuestionsCount || questions.length} টি
                        </span>
                        <span className="text-[10px] font-extrabold bg-orange-50 text-[#FF6A00] border border-orange-100 px-3 py-1 rounded-full">
                          প্রদর্শিত: {displayedQuestions.length} টি (সর্বোচ্চ {displayLimit} টি)
                        </span>
                      </div>
                    </div>

                    {dbError && (
                      <div className="p-4 bg-amber-50 border-b border-amber-100 text-amber-800 text-xs font-semibold flex items-center gap-2">
                        <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{dbError} প্যানেলটি এখন ডেমো/লোকাল মেমোরি ফলব্যাকে চলছে।</span>
                      </div>
                    )}

                    {/* Question Bank Cards View (Desktop & Mobile) */}
                    <div className="p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 bg-slate-50/50">
                      {displayedQuestions.map((q) => {
                        const idVal = q.id;
                        const subjectLabel = q.subjectName || q.subject_name || "Bangla Literature";
                        const questionText = q.questionText || q.question || q.title || q.question_text || "Untitled Question";
                        const explanationText = q.explanation || "";
                        
                        let options: string[] = ["", "", "", ""];
                        const rawOpts = q.options || q.choices || q.answers;
                        if (Array.isArray(rawOpts)) {
                          options = rawOpts.map(String);
                        } else if (typeof rawOpts === "string") {
                          try {
                            const parsed = JSON.parse(rawOpts);
                            if (Array.isArray(parsed)) options = parsed.map(String);
                          } catch {
                            options = rawOpts.split(",").map((s: string) => s.trim());
                          }
                        }

                        const correctIdxVal = q.correctOptionIndex !== undefined ? q.correctOptionIndex : (q.correct_option_index !== undefined ? q.correct_option_index : (q.correctIndex !== undefined ? q.correctIndex : 0));
                        const correctIdx = Number(correctIdxVal);
                        const addedDateLabel = formatQuestionShortDateDdMmYy((q as any).created_at || (q as any).createdAt);

                        return (
                          <div key={idVal} className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs relative space-y-3">
                            
                            {/* Header Row: Subject Badge + Time/Date & Edit Button on Top Right */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                                <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 px-2.5 py-0.5 rounded-md">
                                  {typeof idVal === "number" ? `#${idVal}` : `#${String(idVal).slice(0, 6)}`}
                                </span>
                                <span className="text-[10px] font-extrabold bg-[#FF6A00]/10 text-[#FF6A00] border border-[#FF6A00]/20 px-3 py-0.5 rounded-full">
                                  {isQuestionBankSubject(subjectLabel) ? "আউটডেটেড" : subjectLabel}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5 ml-auto max-w-full">
                                {addedDateLabel && (
                                  <span
                                    className="text-[10px] sm:text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200/80 px-2.5 py-1 rounded-lg leading-tight"
                                    title="প্রশ্ন এডের সময় ও তারিখ"
                                  >
                                    {addedDateLabel}
                                  </span>
                                )}
                                <button
                                  onClick={() => handleEditClick(q)}
                                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all active:scale-90 cursor-pointer shadow-2xs flex items-center gap-1 text-xs font-extrabold shrink-0"
                                  title="Edit Question"
                                >
                                  <Pencil className="w-4 h-4 text-slate-600" />
                                  <span className="hidden sm:inline">এডিট</span>
                                </button>
                              </div>
                            </div>

                            {/* 1. Question Text & Diagram */}
                            <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug pt-0.5 pr-2 space-y-2">
                              {questionText && <MathRenderer content={questionText} />}
                              <QuestionMedia media={q.questionImage} variant="question" alt="প্রশ্নের চিত্র" />
                            </div>

                            {/* 2. 4 Options Stacked One Below Another */}
                            <div className="space-y-1.5 pt-0.5">
                              {options.map((opt, oIdx) => {
                                const optImg = q.optionImages?.[oIdx];
                                return (
                                  <div 
                                    key={oIdx}
                                    className={`p-2.5 sm:p-3 rounded-xl border text-xs sm:text-sm font-semibold flex items-start gap-2.5 transition-all ${
                                      oIdx === correctIdx 
                                        ? "bg-emerald-50 text-emerald-800 border-emerald-200 font-bold" 
                                        : "bg-slate-50 text-slate-700 border-slate-100"
                                    }`}
                                  >
                                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center text-[10px] sm:text-xs font-black shrink-0 mt-0.5 ${
                                      oIdx === correctIdx ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-600"
                                    }`}>
                                      {oIdx + 1}
                                    </span>
                                    <div className="flex-1 min-w-0 leading-tight space-y-1.5">
                                      {(opt || !optImg) && (
                                        <MathRenderer content={opt || `অপশন ${oIdx + 1}`} />
                                      )}
                                      <QuestionMedia media={optImg} variant="option" alt={`অপশন ${oIdx + 1}`} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* 3. Correct Answer */}
                            <div className="p-2.5 sm:p-3 bg-emerald-50/90 border border-emerald-100 rounded-xl text-xs sm:text-sm font-bold text-emerald-800 flex items-center gap-2 flex-wrap">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></span>
                              <span>সঠিক উত্তর:</span>
                              <span className="font-extrabold text-emerald-950 flex items-center gap-2 flex-wrap">
                                {options[correctIdx] ? (
                                  <MathRenderer content={options[correctIdx]} />
                                ) : !q.optionImages?.[correctIdx] ? (
                                  <MathRenderer content={options[0] || "অপশন ১"} />
                                ) : (
                                  <span>অপশন {correctIdx + 1}</span>
                                )}
                                <QuestionMedia media={q.optionImages?.[correctIdx]} variant="option" alt="সঠিক উত্তর চিত্র" />
                              </span>
                            </div>

                            {/* 4. Explanation & Bottom Right Delete Button */}
                            <div className="flex items-start justify-between gap-3 pt-1">
                              <div className="flex-1 min-w-0 bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs sm:text-sm text-slate-600 space-y-2">
                                <span className="text-[11px] sm:text-xs font-black text-slate-700 block mb-1">ব্যাখ্যা:</span>
                                {explanationText || q.explanationImage ? (
                                  <>
                                    {explanationText && <MathRenderer content={explanationText} />}
                                    <QuestionMedia media={q.explanationImage} variant="explanation" alt="ব্যাখ্যার চিত্র" />
                                  </>
                                ) : (
                                  <span className="text-slate-400 italic">কোন ব্যাখ্যা দেওয়া নেই</span>
                                )}
                              </div>

                              {/* Bottom Right Delete Button */}
                              <button
                                onClick={() => {
                                  const plainPreview = String(questionText || "").replace(/<[^>]+>/g, "").slice(0, 80);
                                  requestDeleteConfirmation({
                                    title: "প্রশ্ন ডিলেট সতর্কবার্তা",
                                    itemName: plainPreview || "নির্বাচিত প্রশ্ন",
                                    message: "আপনি কি নিশ্চিত যে আপনি এই প্রশ্নটি প্রশ্নভান্ডার থেকে স্থায়ীভাবে ডিলেট করতে চান?",
                                    onConfirm: () => handleDeleteQuestion(idVal),
                                  });
                                }}
                                className="p-2.5 sm:p-3 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-xl transition-all active:scale-90 cursor-pointer shrink-0 self-end flex items-center gap-1 text-xs font-extrabold"
                                title="Delete Question"
                              >
                                <Trash2 className="w-4 h-4 text-rose-600" />
                                <span className="hidden sm:inline">ডিলেট</span>
                              </button>
                            </div>

                          </div>
                        );
                      })}

                      {displayedQuestions.length === 0 && (
                        <div className="p-8 text-center text-xs font-bold text-slate-400">
                          কোনো প্রশ্ন পাওয়া যায়নি! দয়া করে ডেমো প্রশ্ন সিড করুন অথবা নতুন প্রশ্ন যোগ করুন।
                        </div>
                      )}
                    </div>
                  </div>

                </div>

              </div>
            );
          })()}

          {/* ========================================================= */}
          {/* VIEW EXAM PAPERS: CREATOR & MANAGEMENT                     */}
          {/* ========================================================= */}
          {activeTab === "exam_papers" && (
            <div className="space-y-6 animate-fade-in text-left">
              
              {/* Paper Builder Form Card */}
              <div ref={examPaperBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-6 scroll-mt-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        {editingPaperId ? "প্রশ্ন পত্র এডিট করুন" : "নতুন প্রশ্ন সেট / প্রশ্ন পত্র তৈরি করুন"}
                      </h3>
                    </div>
                  </div>

                  {editingPaperId && (
                    <button
                      type="button"
                      onClick={() => resetExamPaperForm()}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                    >
                      বাতিল করুন
                    </button>
                  )}
                </div>

                <form onSubmit={handlePublishExamPaper} className="space-y-6">
                  {/* Mode Selector: Our Course vs Weekly Model Test (Prep Hub moved to its own section) */}
                  <div className="p-4 bg-orange-50/60 border border-orange-200/80 rounded-2xl space-y-2">
                    <label className="text-[11px] font-black text-slate-700 uppercase block">
                      প্রশ্নপত্র তৈরির সেকশন সিলেক্ট করুন (Target Section) *
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setPaperCategoryType("our_course");
                          if (paperSearchSubjects.includes("All")) setPaperSearchSubjects(["All"]);
                          const nextCourse = resolveAdminCourseId("our_course", paperCourse);
                          setPaperCourse(nextCourse);
                          setPaperSubSubject(resolveAdminSubOptionId("our_course", nextCourse, paperSubSubject));
                        }}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          paperCategoryType === "our_course"
                            ? "bg-[#FF6A00] text-white shadow-md shadow-orange-500/20"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Compass className="w-4 h-4 shrink-0" />
                        <span>আওয়ার কোর্স (Our Courses)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setPaperCategoryType("weekly_model_test");
                          setPaperExamType("weekly");
                          if (paperSearchSubjects.length === 0) setPaperSearchSubjects(["All"]);
                        }}
                        className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                          paperCategoryType === "weekly_model_test"
                            ? "bg-[#FF6A00] text-white shadow-md shadow-orange-500/20"
                            : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <Calendar className="w-4 h-4 shrink-0" />
                        <span>Weekly Model Test</span>
                      </button>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-4">
                    {/* 1. Exam Title */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        {paperCategoryType === "weekly_model_test"
                          ? "১. পরীক্ষার নাম (Exam Title - ঐচ্ছিক)"
                          : "১. পরীক্ষার নাম (Exam Title) *"}
                      </label>
                      <input 
                        type="text"
                        placeholder={
                          paperCategoryType === "weekly_model_test"
                            ? "যেমন: সাপ্তাহিক মডেল টেস্ট - ০১ (খালি রাখলে অটো নাম হবে)"
                            : "যেমন: Live MCQ ফ্রি সাপ্তাহিক ফুল মডেল টেস্ট: বিসিএস"
                        }
                        value={paperTitle}
                        onChange={(e) => setPaperTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required={paperCategoryType !== "weekly_model_test"}
                      />
                    </div>

                    {/* 2. Topic (Separate optional option for all categories including Weekly Model Test) */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        {paperCategoryType === "weekly_model_test"
                          ? "২. টপিক (Topic - ঐচ্ছিক)"
                          : "২. টপিক / বিষয় বিবরণ (Topic)"}
                      </label>
                      <input 
                        type="text"
                        placeholder={
                          paperCategoryType === "weekly_model_test"
                            ? 'যেমন: বাংলা, ইংরেজি ও সাধারণ জ্ঞান (খালি রাখলে কার্ডে "টপিক:" দেখাবে না)'
                            : 'যেমন: "Award Mania" এর জন্য প্রযোজ্য'
                        }
                        value={paperTopic}
                        onChange={(e) => setPaperTopic(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                      />
                    </div>

                    {/* 3. Target Section Selection (Hidden for Weekly Model Test) */}
                    {paperCategoryType === "weekly_model_test" ? null : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                            ৩. কোর্স / ক্যাটাগরি (Course) *
                          </label>
                          <select
                            value={paperCourse}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPaperCourse(val);
                              const list = getAdminSubOptions("our_course", val);
                              setPaperSubSubject(list.length > 0 ? list[0].id : "");
                            }}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 cursor-pointer"
                          >
                            {coursesList.map(c => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>

                        {(() => {
                          const list = getAdminSubOptions("our_course", paperCourse);
                          const hasSubs = list.length > 0;

                          return (
                            <div className="space-y-1.5 animate-fade-in">
                              <label className={`text-[11px] font-extrabold uppercase block pl-1 ${
                                hasSubs ? "text-[#FF6A00]" : "text-slate-400"
                              }`}>
                                ৩.১ বিষয় পেপার / সাব-ক্যাটাগরি (Sub-Subject / Paper) {hasSubs ? "*" : "(প্রযোজ্য নয়)"}
                              </label>
                              <select
                                value={hasSubs ? paperSubSubject : ""}
                                disabled={!hasSubs}
                                onChange={(e) => setPaperSubSubject(e.target.value)}
                                className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all ${
                                  hasSubs
                                    ? "bg-orange-50/50 border border-orange-200/90 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 text-slate-800 cursor-pointer"
                                    : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                                }`}
                                required={hasSubs}
                              >
                                {hasSubs ? (
                                  list.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                  ))
                                ) : (
                                  <option value="">কোনো সাব-সাবজেক্ট নেই (সরাসরি যুক্ত হবে)</option>
                                )}
                              </select>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* 4. Exam Type (Hidden for Weekly Model Test) & 5. Status */}
                  <div className={`grid grid-cols-1 ${paperCategoryType !== "weekly_model_test" ? "md:grid-cols-2" : ""} gap-4`}>
                    {paperCategoryType !== "weekly_model_test" && (
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          ৪. পরীক্ষার ধরন (Type) *
                        </label>
                        <select
                          value={paperExamType}
                          onChange={(e) => setPaperExamType(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 cursor-pointer"
                        >
                          {EXAM_TYPES.map(t => (
                            <option key={t.id} value={t.id}>{t.name}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ৫. পরীক্ষার স্ট্যাটাস (Status) *
                      </label>
                      <select
                        value={paperStatus}
                        onChange={(e) => {
                          const newStatus = e.target.value as any;
                          setPaperStatus(newStatus);
                          if (newStatus === "Live") {
                            const nowLocal = getNowLocalDateTimeStr();
                            const todayEnd = getTodayEndDateTimeStr();
                            setPaperStartDateTime(nowLocal);
                            setPaperEndDateTime(todayEnd);
                            setPaperDate(formatDisplayDate(nowLocal));
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none text-slate-800 cursor-pointer"
                      >
                        <option value="Upcoming">Upcoming (আসন্ন)</option>
                        <option value="Live">Live (লাইভ)</option>
                        <option value="Archive">Archive (আর্কাইভ)</option>
                      </select>
                    </div>
                  </div>

                  {/* Row 2.5: START & END DATE & TIME PICKER (CALENDAR) - Dynamic for Live, Upcoming & Archive */}
                  <div className="p-4 bg-purple-50/60 border border-purple-100 rounded-2xl space-y-3.5">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <span>📅</span> <span>পরীক্ষার সময়কাল নির্ধারণ (Start & End Date/Time Calendar) *</span>
                      </label>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        paperStatus === "Live" 
                          ? "text-emerald-700 bg-emerald-100" 
                          : paperStatus === "Archive"
                          ? "text-slate-700 bg-slate-200"
                          : "text-purple-700 bg-purple-100"
                      }`}>
                        {paperStatus === "Live" 
                          ? "🔴 লাইভ পরীক্ষার সময়সূচি" 
                          : paperStatus === "Archive"
                          ? "📁 আর্কাইভ পরীক্ষার তারিখ"
                          : "⏳ আসন্ন পরীক্ষার সময়সূচি"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          পরীক্ষা শুরুর সময় (Start Date & Time)
                        </label>
                        <input 
                          type="datetime-local"
                          value={paperStartDateTime}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPaperStartDateTime(val);
                            if (val) {
                              setPaperDate(formatDisplayDate(val));
                            }
                          }}
                          className="w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 shadow-2xs"
                          required
                        />
                        <p className="text-[10px] font-bold text-slate-500 pl-1 pt-0.5">
                          * বর্তমান সময় অথবা অতীত/ভবিষ্যতের যেকোনো তারিখ ও সময় সিলেক্ট করতে পারবেন।
                        </p>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          কখন শেষ হবে (End Date & Time)
                        </label>
                        <input 
                          type="datetime-local"
                          value={paperEndDateTime}
                          onChange={(e) => setPaperEndDateTime(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 shadow-2xs"
                          required
                        />
                        <p className="text-[10px] font-bold text-purple-700 pl-1 pt-0.5">
                          * শেষের সময় পার হয়ে গেলে পরীক্ষাটি স্বয়ংক্রিয়ভাবে আর্কাইভে চলে যাবে।
                        </p>
                      </div>
                    </div>

                    {/* Quick Presets */}
                    <div className="flex items-center gap-2 flex-wrap text-[10px] font-bold text-slate-600 pt-1">
                      <span className="text-slate-400">দ্রুত সময় সেট করুন:</span>
                      <button
                        type="button"
                        onClick={() => {
                          const nowLocal = getNowLocalDateTimeStr();
                          const todayEnd = getTodayEndDateTimeStr();
                          setPaperStartDateTime(nowLocal);
                          setPaperEndDateTime(todayEnd);
                          setPaperDate(formatDisplayDate(nowLocal));
                          setPaperStatus("Live");
                        }}
                        className="px-2.5 py-1 bg-white border border-slate-200 hover:border-purple-300 rounded-lg text-slate-700 cursor-pointer active:scale-95 transition-all"
                      >
                        ⚡ আজকের লাইভ মক (এখন থেকে - রাত ১১:৫৯)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const now = new Date();
                          const nowLocal = getNowLocalDateTimeStr();
                          const future = new Date(now.getTime() + 3 * 24 * 3600 * 1000);
                          const year = future.getFullYear();
                          const month = String(future.getMonth() + 1).padStart(2, '0');
                          const day = String(future.getDate()).padStart(2, '0');
                          const endVal = `${year}-${month}-${day}T23:59`;
                          setPaperStartDateTime(nowLocal);
                          setPaperEndDateTime(endVal);
                          setPaperDate(`${formatDisplayDate(nowLocal)} - ${formatDisplayDate(endVal)}`);
                          setPaperStatus("Live");
                        }}
                        className="px-2.5 py-1 bg-white border border-slate-200 hover:border-purple-300 rounded-lg text-slate-700 cursor-pointer active:scale-95 transition-all"
                      >
                        📅 ৩ দিনের লাইভ এক্সাম
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const now = new Date();
                          const nowLocal = getNowLocalDateTimeStr();
                          const future = new Date(now.getTime() + 7 * 24 * 3600 * 1000);
                          const year = future.getFullYear();
                          const month = String(future.getMonth() + 1).padStart(2, '0');
                          const day = String(future.getDate()).padStart(2, '0');
                          const endVal = `${year}-${month}-${day}T23:59`;
                          setPaperStartDateTime(nowLocal);
                          setPaperEndDateTime(endVal);
                          setPaperDate(`${formatDisplayDate(nowLocal)} - ${formatDisplayDate(endVal)}`);
                          setPaperStatus("Live");
                        }}
                        className="px-2.5 py-1 bg-white border border-slate-200 hover:border-purple-300 rounded-lg text-slate-700 cursor-pointer active:scale-95 transition-all"
                      >
                        🗓️ ৭ দিনের লাইভ এক্সাম
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const now = new Date();
                          const pastStart = new Date(now.getTime() - 7 * 24 * 3600 * 1000);
                          const pastEnd = new Date(now.getTime() - 1 * 24 * 3600 * 1000);
                          const sYear = pastStart.getFullYear();
                          const sMonth = String(pastStart.getMonth() + 1).padStart(2, '0');
                          const sDay = String(pastStart.getDate()).padStart(2, '0');
                          const eYear = pastEnd.getFullYear();
                          const eMonth = String(pastEnd.getMonth() + 1).padStart(2, '0');
                          const eDay = String(pastEnd.getDate()).padStart(2, '0');
                          const startVal = `${sYear}-${sMonth}-${sDay}T09:00`;
                          const endVal = `${eYear}-${eMonth}-${eDay}T23:59`;
                          setPaperStartDateTime(startVal);
                          setPaperEndDateTime(endVal);
                          setPaperDate(`${formatDisplayDate(startVal)} - ${formatDisplayDate(endVal)}`);
                          setPaperStatus("Archive");
                        }}
                        className="px-2.5 py-1 bg-white border border-slate-200 hover:border-purple-300 rounded-lg text-slate-700 cursor-pointer active:scale-95 transition-all"
                      >
                        📁 পূর্বের আর্কাইভ পরীক্ষা (Past Archive)
                      </button>
                    </div>

                    {/* Calculated Live Status Banner */}
                    {paperStartDateTime && paperEndDateTime && (
                      <div className="pt-2 border-t border-purple-100/80 flex items-center justify-between text-xs font-bold flex-wrap gap-2">
                        <span className="text-slate-600">নির্ধারিত সময়সূচি অনুযায়ী বর্তমান অবস্থা:</span>
                        {(() => {
                          const now = new Date();
                          const start = new Date(paperStartDateTime);
                          const end = new Date(paperEndDateTime);
                          if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                            return <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-extrabold">তারিখ অসম্পূর্ণ</span>;
                          }
                          if (now < start) {
                            return (
                              <span className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                                ⏳ Upcoming (বর্তমান সময় শুরুর আগের - আসন্ন পরীক্ষা)
                              </span>
                            );
                          } else if (now >= start && now <= end) {
                            return (
                              <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                                🔴 Live (বর্তমান সময় এই টাইমের মধ্যে - পরীক্ষা লাইভ চলছে)
                              </span>
                            );
                          } else {
                            return (
                              <span className="bg-slate-200 text-slate-800 px-3 py-1 rounded-full font-extrabold flex items-center gap-1">
                                📁 Archive (শেষের ডেট পার হয়ে গেছে - আর্কাইভে রয়েছে)
                              </span>
                            );
                          }
                        })()}
                      </div>
                    )}
                  </div>

                  {/* Row 3: Target Question Count & Timer Calc */}
                  <div className="p-4 bg-orange-50/50 border border-orange-100/80 rounded-2xl space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <label className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Compass className="w-4 h-4 text-[#FF6A00]" />
                        <span>৬. প্রতি সেটে কতটি প্রশ্ন থাকবে (Question Capacity):</span>
                      </label>
                      
                      <div className="flex items-center gap-1.5">
                        {[10, 20, 50, 100, 200].map(cnt => (
                          <button
                            type="button"
                            key={cnt}
                            onClick={() => {
                              setPaperTargetCount(cnt);
                              if (paperHasFetched) {
                                paperQuestionsCacheRef.current.clear();
                                loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true, cnt);
                              }
                            }}
                            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                              paperTargetCount === cnt
                                ? "bg-[#FF6A00] text-white shadow-sm"
                                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {cnt} টি
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="text-[11px] font-bold text-slate-600 flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-orange-100/60">
                      <span>
                        মোট সিলেক্টেড প্রশ্ন: <strong className="text-[#FF6A00]">{paperQuestions.length} / {paperTargetCount}</strong> টি
                      </span>
                      <span>
                        পরীক্ষার সময় নির্ধারণ: <strong className="text-slate-800">{paperQuestions.length * 36} সেকেন্ড</strong> ({Math.floor((paperQuestions.length * 36) / 60)} মিনিট {(paperQuestions.length * 36) % 60} সেকেন্ড @ ৩৬ সেকেন্ড/প্রশ্ন)
                      </span>
                    </div>
                  </div>

                  {/* Row 4: Search & Select Questions from Server Bank */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-purple-600" />
                        <span>৭. সার্ভার প্রশ্ন ব্যাংক থেকে সার্চ ও প্রশ্ন যোগ করুন:</span>
                      </h4>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        <button
                          type="button"
                          onClick={() => {
                            paperQuestionsCacheRef.current.clear();
                            loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true, paperTargetCount);
                          }}
                          disabled={paperLoadingQuestions}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${paperLoadingQuestions ? "animate-spin" : ""}`} />
                          <span>{paperLoadingQuestions ? "লোড হচ্ছে..." : "🔍 প্রশ্ন লোড করুন"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleAutoFillQuestions}
                          disabled={paperLoadingQuestions}
                          className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                          <span>অটো সিলেক্ট / র‍্যান্ডম ফিল (Auto Fill)</span>
                        </button>
                      </div>
                    </div>

                    {/* Filter controls & Multi-subject Selection Chips */}
                    <div className="space-y-2">
                      <input 
                        type="text"
                        placeholder="প্রশ্ন, গণিত সমীকরণ বা কীওয়ার্ড দিয়ে খুঁজুন (যেমন: x/y, 2y/x, a+b=12)..."
                        value={paperSearchQuery}
                        onChange={(e) => setPaperSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#FF6A00]"
                      />

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pl-0.5">
                          <span>বিষয় ফিল্টার (একাধিক সাবজেক্ট সিলেক্ট করা যাবে):</span>
                          <span className="text-[#FF6A00] font-extrabold">
                            {paperSearchSubjects.includes("All") 
                              ? "সকল বিষয় (All)" 
                              : `সিলেক্টেড: ${paperSearchSubjects.length} টি বিষয়`}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200/80 rounded-2xl max-h-32 overflow-y-auto">
                          <button
                            type="button"
                            onClick={() => togglePaperSearchSubject("All")}
                            className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer ${
                              paperSearchSubjects.includes("All")
                                 ? "bg-purple-600 text-white shadow-2xs"
                                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            🌐 সকল বিষয় (All)
                          </button>

                          {SUBJECTS
                            .filter(s => paperExamType === "special" || s !== "BCS Health Question")
                            .map(s => {
                              const isSelected = !paperSearchSubjects.includes("All") && paperSearchSubjects.includes(s);
                              return (
                                <button
                                  type="button"
                                  key={s}
                                  onClick={() => togglePaperSearchSubject(s)}
                                  className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                                    isSelected
                                      ? "bg-[#FF6A00] text-white shadow-2xs"
                                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                                  }`}
                                >
                                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                  <span>{s}</span>
                                </button>
                              );
                            })
                          }
                        </div>
                      </div>

                      {/* সিলেক্ট অল অপশন (সব প্রশ্ন এক ক্লিকে যুক্ত করার বার) */}
                      <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-gradient-to-r from-purple-50 via-purple-50/60 to-orange-50/50 border border-purple-200/90 rounded-2xl shadow-xs">
                        <div className="flex items-center gap-2">
                          <CheckSquare className="w-4 h-4 text-purple-700 shrink-0" />
                          <span className="text-xs font-extrabold text-slate-800">
                            লোডকৃত প্রশ্ন: <span className="text-purple-700 font-black">{paperAvailableQuestions.length}</span> টি
                            {paperAvailableQuestions.length > 0 && (
                              <span className="text-[11px] text-slate-500 font-bold ml-1.5">
                                (প্রশ্নপত্রে যুক্ত: {paperAvailableQuestions.filter(q => paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === q.question)).length} টি)
                              </span>
                            )}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleSelectAllAvailableQuestions}
                          disabled={paperAvailableQuestions.length === 0}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                        >
                          <CheckSquare className="w-4 h-4" />
                          <span>সিলেক্ট অল (সবগুলো প্রশ্ন এক ক্লিকে প্রশ্নপত্রে যোগ করুন)</span>
                        </button>
                      </div>
                    </div>

                    {/* Searched Results Box */}
                    <div className="max-h-96 overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50 p-2 space-y-2">
                      {paperLoadingQuestions ? (
                        <div className="p-6 text-center text-xs font-bold text-purple-600 flex items-center justify-center gap-2">
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>সার্ভার থেকে প্রশ্ন লোড করা হচ্ছে...</span>
                        </div>
                      ) : !paperHasFetched && paperAvailableQuestions.length === 0 ? (
                        <div className="p-5 bg-purple-50/60 border border-purple-100 rounded-xl text-center space-y-2">
                          <p className="text-xs font-bold text-slate-700">
                            বিষয় ফিল্টারে ক্লিক করুন অথবা 'প্রশ্ন লোড করুন' বাটনে ক্লিক করে প্রশ্ন দেখুন
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              paperQuestionsCacheRef.current.clear();
                              loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true, paperTargetCount);
                            }}
                            className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>🔍 প্রশ্ন লোড করুন</span>
                          </button>
                        </div>
                      ) : paperAvailableQuestions.length === 0 ? (
                        <div className="p-5 text-center text-xs font-bold text-slate-400">
                          সিলেক্টেড ফিল্টার বা সার্চে কোনো প্রশ্ন পাওয়া যায়নি।
                        </div>
                      ) : (
                        paperAvailableQuestions
                          .map((q, idx) => {
                            const isAdded = paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === q.question);
                            return (
                              <div key={q.id || idx} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-2xs hover:border-orange-200">
                                <div className="text-xs text-slate-800 font-semibold flex-1 flex items-center gap-1.5 flex-wrap">
                                  <span className="text-[10px] font-extrabold text-[#FF6A00] bg-orange-50 px-1.5 py-0.5 rounded mr-1 shrink-0">
                                    {q.subject || q.subjectName || "General"}
                                  </span>
                                  <span className="inline-block space-y-1">
                                    <MathRenderer content={q.question || q.questionText} />
                                    <QuestionMedia media={q.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                                  </span>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleAddQuestionToPaper(q)}
                                  disabled={isAdded}
                                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer shrink-0 ${
                                    isAdded
                                      ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                      : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                  }`}
                                >
                                  {isAdded ? "যোগ করা হয়েছে ✓" : "+ যোগ করুন"}
                                </button>
                              </div>
                            );
                          })
                      )}
                    </div>
                  </div>

                  {/* Selected Questions List */}
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>৮. প্রশ্নপত্রে যুক্ত প্রশ্নসমূহ ({paperQuestions.length} টি):</span>
                      </h4>

                      {paperQuestions.length > 0 && !paperLoadingQuestions && (
                        <button
                          type="button"
                          onClick={handleResetAllPaperQuestions}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-[11px] font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs active:scale-95"
                          title="সব যুক্ত প্রশ্ন একসাথে মুছুন"
                        >
                          <RotateCcw className="w-3.5 h-3.5 stroke-[2.4px]" />
                          <span>রিসেট করুন</span>
                        </button>
                      )}
                    </div>

                    {paperLoadingQuestions ? (
                      <div className="p-6 border-2 border-dashed border-purple-200 bg-purple-50/50 rounded-2xl text-center text-xs font-bold text-purple-700 flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin text-purple-600" />
                        <span>সংরক্ষিত প্রশ্নসমূহ লোড করা হচ্ছে...</span>
                      </div>
                    ) : paperQuestions.length === 0 ? (
                      <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs font-bold text-slate-400">
                        এখনো কোনো প্রশ্ন যোগ করা হয়নি! উপরের সার্চ বক্স থেকে অথবা "অটো সিলেক্ট" বাটনে ক্লিক করে প্রশ্ন যোগ করুন।
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {paperQuestions.map((pq, idx) => (
                          <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3 shadow-2xs">
                            <div className="text-xs text-slate-800 font-bold flex items-center gap-2">
                              <span className="w-5 h-5 bg-slate-100 text-slate-600 rounded-full flex items-center justify-center text-[10px] font-black shrink-0">
                                {idx + 1}
                              </span>
                              <div className="space-y-1">
                                <MathRenderer content={pq.question || pq.questionText} />
                                <QuestionMedia media={pq.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveQuestionFromPaper(idx)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition-all shrink-0 cursor-pointer"
                              title="প্রশ্নটি সরান"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-orange-500/10 cursor-pointer flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>{editingPaperId ? "প্রশ্ন পত্র আপডেট করুন" : "প্রশ্ন পত্র পাবলিশ করুন"}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Published Exam Papers Table / List */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#FF6A00]" />
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      পাবলিশকৃত প্রশ্ন পত্রসমূহের তালিকা ({regularExamPapers.length} টি)
                    </h3>
                  </div>

                  {/* Top Actions: Sync from Server & Display Limit */}
                  <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={async () => {
                        setIsSyncingPapers(true);
                        try {
                          const [refreshed, counts] = await Promise.all([
                            fetchExamPapersFromDb(true),
                            fetchExamParticipantCountsFromDb(true),
                          ]);
                          setExamPapers(refreshed);
                          if (counts) setExamParticipantCounts(counts);
                          triggerNotification("success", `✅ সার্ভারের সাথে সফলভাবে সিঙ্ক্রোনাইজ হয়েছে! মোট ${refreshed.length} টি প্রশ্নপত্র সংরক্ষিত রয়েছে।`);
                        } catch (err) {
                          console.error("Sync error:", err);
                          triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
                        } finally {
                          setIsSyncingPapers(false);
                        }
                      }}
                      disabled={isSyncingPapers}
                      className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6A00] text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                      title="সার্ভার থেকে সর্বশেষ প্রশ্নপত্রের তালিকা রিফ্রেশ ও সিঙ্ক করুন"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingPapers ? "animate-spin" : ""}`} />
                      <span>{isSyncingPapers ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
                    </button>

                    {/* Display Limit Selector: 10 / 20 / 30 / 40 / 50 */}
                    <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      <span className="text-[10px] font-bold text-slate-500 px-1.5">দেখান:</span>
                      {[10, 20, 30, 40, 50].map((limit) => (
                        <button
                          key={limit}
                          type="button"
                          onClick={() => setExamPaperDisplayLimit(limit)}
                          className={`px-2 py-1 text-xs font-black rounded-lg transition-all cursor-pointer ${
                            examPaperDisplayLimit === limit
                              ? "bg-[#FF6A00] text-white shadow-2xs"
                              : "text-slate-600 hover:bg-slate-200/60"
                          }`}
                        >
                          {limit}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* DYNAMIC FILTER CONTROLS BAR (Zero Server Load, 0 Extra Egress) */}
                <div className="bg-slate-50/90 border border-slate-200/70 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-slate-600" />
                      <span className="text-xs font-black text-slate-700">প্রশ্নপত্র ফিল্টার করুন:</span>
                    </div>

                    {(filterPaperCategory !== "all" || filterPaperCourse !== "all" || filterPaperSubSubject !== "all" || filterPaperExamType !== "all" || filterPaperStatus !== "all" || filterPaperSearch.trim() !== "") && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilterPaperCategory("all");
                          setFilterPaperCourse("all");
                          setFilterPaperSubSubject("all");
                          setFilterPaperExamType("all");
                          setFilterPaperStatus("all");
                          setFilterPaperSearch("");
                        }}
                        className="text-[11px] font-extrabold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 cursor-pointer flex items-center gap-1 transition-all"
                      >
                        <X className="w-3 h-3" />
                        <span>ফিল্টার রিসেট</span>
                      </button>
                    )}
                  </div>

                  {/* Filter Selectors Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
                    {/* 1. Category Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">ক্যাটাগরি / সেকশন:</label>
                      <select
                        value={filterPaperCategory}
                        onChange={(e) => {
                          setFilterPaperCategory(e.target.value as any);
                          setFilterPaperCourse("all");
                          setFilterPaperSubSubject("all");
                        }}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="all">সকল ক্যাটাগরি</option>
                        <option value="our_course">আওয়ার কোর্স (Our Course)</option>
                        <option value="weekly_model_test">সাপ্তাহিক মডেল টেস্ট (Weekly Model Test)</option>
                      </select>
                    </div>

                    {/* 2. Course / Subject Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">কোর্স / বিষয়:</label>
                      <select
                        value={filterPaperCourse}
                        onChange={(e) => {
                          setFilterPaperCourse(e.target.value);
                          setFilterPaperSubSubject("all");
                        }}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="all">সকল কোর্স ও বিষয়</option>
                        {(filterPaperCategory === "all" || filterPaperCategory === "our_course") && (
                          <optgroup label="── আওয়ার কোর্স ──">
                            {coursesList.map(c => (
                              <option key={c.id} value={c.id}>{c.name} ({c.title})</option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                    </div>

                    {/* 3. Sub-Subject / Topic Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">সাব-সাবজেক্ট / অধ্যায়:</label>
                      <select
                        value={filterPaperSubSubject}
                        onChange={(e) => setFilterPaperSubSubject(e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="all">সকল সাব-সাবজেক্ট</option>
                        {(() => {
                          if (filterPaperCourse !== "all") {
                            const subs = SUB_SUBJECTS_MAP[filterPaperCourse] || [];
                            return subs.filter(s => s.id !== "none").map(s => (
                              <option key={s.id} value={s.id}>{s.name}</option>
                            ));
                          }
                          // Collect all available sub-subjects across map
                          const allSubs: { id: string; name: string }[] = [];
                          const seen = new Set<string>();
                          Object.values(SUB_SUBJECTS_MAP).forEach(items => {
                            items.forEach(item => {
                              if (item.id !== "none" && !seen.has(item.id)) {
                                seen.add(item.id);
                                allSubs.push(item);
                              }
                            });
                          });
                          return allSubs.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ));
                        })()}
                      </select>
                    </div>

                    {/* 4. Exam Type Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">পরীক্ষার ধরন:</label>
                      <select
                        value={filterPaperExamType}
                        onChange={(e) => setFilterPaperExamType(e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="all">সকল ধরন</option>
                        <option value="model_test">📋 মডেল টেস্ট / রুটিন পরীক্ষা (Model Test)</option>
                        <option value="daily">⚡ ডেইলি কুইক টেস্ট (Daily)</option>
                      </select>
                    </div>

                    {/* 5. Live / Status Filter */}
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 block">স্ট্যাটাস:</label>
                      <select
                        value={filterPaperStatus}
                        onChange={(e) => setFilterPaperStatus(e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 font-bold focus:outline-none focus:border-orange-500 cursor-pointer"
                      >
                        <option value="all">সকল স্ট্যাটাস</option>
                        <option value="live">🔴 Live (লাইভ পরীক্ষা)</option>
                        <option value="upcoming">⏳ Upcoming (আসন্ন পরীক্ষা)</option>
                        <option value="archive">📁 Archive (আর্কাইভকৃত)</option>
                      </select>
                    </div>
                  </div>

                  {/* Search Query Input */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={filterPaperSearch}
                      onChange={(e) => setFilterPaperSearch(e.target.value)}
                      placeholder="প্রশ্নপত্রের শিরোনাম, বিষয় বা টপিক দিয়ে সার্চ করুন..."
                      className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 placeholder-slate-400 focus:outline-none focus:border-orange-500"
                    />
                    {filterPaperSearch && (
                      <button
                        type="button"
                        onClick={() => setFilterPaperSearch("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Filter Results Counter Banner */}
                {(() => {
                  // Perform client-side filter computation (strictly excluding Question Bank papers)
                  const filteredList = regularExamPapers.filter((paper) => {
                    // Category Filter
                    if (filterPaperCategory !== "all") {
                      const pCat = paper.categoryType || "our_course";
                      if (pCat !== filterPaperCategory) return false;
                    }

                    // Course Filter
                    if (filterPaperCourse !== "all") {
                      const fLow = filterPaperCourse.trim().toLowerCase();
                      const pCourseLow = (paper.course || "").trim().toLowerCase();
                      const matchedCourseObj = coursesList.find(c => c.id.toLowerCase() === fLow);
                      const matchedPrepObj = prepSubjectsList.find(p => p.id.toLowerCase() === fLow);
                      const matchedProObj = proSectionList.find(pro => pro.id.toLowerCase() === fLow);
                      const validFilterKeys = new Set(
                        [
                          fLow,
                          matchedCourseObj?.name?.toLowerCase(),
                          matchedCourseObj?.title?.toLowerCase(),
                          matchedPrepObj?.name?.toLowerCase(),
                          matchedPrepObj?.bnName?.toLowerCase(),
                          matchedProObj?.name?.toLowerCase(),
                          matchedProObj?.id === "pro-job-solution" ? "job_solution" : "",
                          matchedProObj?.id === "pro-question-bank" ? "question_bank" : ""
                        ].filter(Boolean) as string[]
                      );
                      if (!validFilterKeys.has(pCourseLow)) return false;
                    }

                    // Sub-Subject Filter
                    if (filterPaperSubSubject !== "all") {
                      const pSub = (paper.subSubject || paper.subject || "").trim().toLowerCase();
                      const targetSub = filterPaperSubSubject.trim().toLowerCase();
                      if (!pSub.includes(targetSub) && targetSub !== pSub) return false;
                    }

                    // Exam Type Filter
                    if (filterPaperExamType !== "all") {
                      if (paper.examType !== filterPaperExamType) return false;
                    }

                    // Status Filter
                    if (filterPaperStatus !== "all") {
                      const computedStatus = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
                        ? "Archive"
                        : getExamStatus(paper);
                      if (computedStatus.toLowerCase() !== filterPaperStatus.toLowerCase()) return false;
                    }

                    // Search Query Filter
                    if (filterPaperSearch.trim()) {
                      const q = filterPaperSearch.trim().toLowerCase();
                      const titleMatch = (paper.title || "").toLowerCase().includes(q);
                      const topicMatch = (paper.topic || "").toLowerCase().includes(q);
                      const subjectMatch = (paper.subject || "").toLowerCase().includes(q);
                      const subSubjectMatch = (paper.subSubject || "").toLowerCase().includes(q);
                      const resolvedName = (
                        coursesList.find(c => c.id === paper.course || c.name === paper.course)?.name ||
                        prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.bnName ||
                        prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.name ||
                        proSectionList.find(pro => pro.id === paper.course || pro.name === paper.course)?.name ||
                        (paper.course === "question_bank" ? "প্রশ্ন ব্যাংক" : paper.course === "job_solution" ? "জব সল্যুশন" : "") ||
                        paper.course ||
                        ""
                      ).toLowerCase();
                      const courseMatch = resolvedName.includes(q) || (paper.course || "").toLowerCase().includes(q);
                      if (!titleMatch && !topicMatch && !subjectMatch && !subSubjectMatch && !courseMatch) return false;
                    }

                    return true;
                  });

                  const sortedAdminPapers = [...filteredList].sort((a, b) => {
                    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
                    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
                    if (timeB !== timeA) return timeB - timeA;
                    const createdA = new Date(a.createdAt || 0).getTime();
                    const createdB = new Date(b.createdAt || 0).getTime();
                    return createdB - createdA;
                  });
                  const visibleAdminPapers = sortedAdminPapers.slice(0, examPaperDisplayLimit);

                  return (
                    <div className="space-y-3">
                      {/* Active Filter Counter */}
                      <div className="flex items-center justify-between text-xs font-bold text-slate-500 px-1">
                        <span>
                          মোট {regularExamPapers.length} টির মধ্যে ফিল্টার অনুযায়ী <strong className="text-[#FF6A00] font-black">{filteredList.length}</strong> টি প্রশ্নপত্র পাওয়া গেছে
                        </span>
                        {filteredList.length > examPaperDisplayLimit && (
                          <span className="text-[11px] text-slate-400">
                            (প্রথম {examPaperDisplayLimit} টি দেখানো হচ্ছে)
                          </span>
                        )}
                      </div>

                      {visibleAdminPapers.map((paper) => {
                        // Dynamically calculate actual status based on start/end date-time unless explicitly set to Archive
                        const computedStatus = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
                          ? "Archive"
                          : getExamStatus(paper);

                        const resolvedParentLabel =
                          paper.categoryType === "weekly_model_test"
                            ? "সাপ্তাহিক মডেল টেস্ট"
                            : paper.categoryType === "pro_feature"
                            ? (
                                paper.course === "question_bank"
                                  ? "প্রশ্ন ব্যাংক"
                                  : paper.course === "job_solution"
                                  ? "জব সল্যুশন"
                                  : proSectionList.find(pro => pro.id === paper.course || pro.name === paper.course)?.name || paper.course
                              )
                            : paper.categoryType === "prep_hub"
                            ? (
                                prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.bnName ||
                                prepSubjectsList.find(p => p.id === paper.course || p.name === paper.course)?.name ||
                                paper.course
                              )
                            : (
                                coursesList.find(c => c.id === paper.course || c.name === paper.course)?.name ||
                                coursesList.find(c => c.id === paper.course || c.name === paper.course)?.title ||
                                paper.course
                              );

                        const hasRealSubSubject = Boolean(
                          paper.categoryType !== "weekly_model_test" &&
                          paper.subSubject &&
                          paper.subSubject !== "all" &&
                          paper.subSubject !== "none" &&
                          paper.subSubject !== "All Subjects" &&
                          paper.subSubject.toLowerCase() !== (resolvedParentLabel || "").toLowerCase()
                        );

                        return (
                          <div 
                            key={paper.id}
                            onClick={() => handleViewExamPaperDetails(paper)}
                            className="p-4 bg-slate-50/70 border border-slate-100 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-orange-200 transition-all cursor-pointer group"
                          >
                            <div className="space-y-1 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[9px] font-black px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1 ${
                                  computedStatus === "Live" 
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold animate-pulse" 
                                    : computedStatus === "Upcoming"
                                    ? "bg-blue-50 text-blue-700 border border-blue-200 font-extrabold"
                                    : "bg-slate-100 text-slate-600 border border-slate-200 font-bold"
                                }`}>
                                  {computedStatus === "Live" && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>}
                                  {computedStatus}
                                </span>
                                <span className="text-[10px] font-extrabold text-[#FF6A00] bg-orange-50 px-2 py-0.5 rounded uppercase">
                                  {paper.categoryType === "weekly_model_test" ? "সাপ্তাহিক মডেল টেস্ট" : paper.categoryType === "pro_feature" ? "PRO FEATURE" : paper.categoryType === "prep_hub" ? "PREP HUB" : "OUR COURSE"} • {resolvedParentLabel} • {paper.examType.toUpperCase()}
                                </span>
                                {hasRealSubSubject && (
                                  <span className="text-[9px] font-bold text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded">
                                    {paper.subSubject}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-xs sm:text-sm font-black text-slate-800 group-hover:text-[#FF6A00] transition-colors">
                                {paper.title}
                              </h4>

                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
                                </p>
                              )}

                              <div className="text-[11px] font-bold text-slate-500 flex flex-wrap items-center gap-3 pt-0.5">
                                <span>প্রশ্ন: {paper.questionCount} টি</span>
                                <span>সময়: {Math.floor(paper.totalDurationSeconds / 60)} মিনিট</span>
                                {(() => {
                                  const startLabel = formatAdminExamDateTime(paper.startDateTime);
                                  const endLabel = formatAdminExamDateTime(paper.endDateTime);
                                  if (startLabel || endLabel) {
                                    return (
                                      <>
                                        {startLabel && (
                                          <span className="text-blue-700 bg-blue-50/80 border border-blue-100 px-2 py-0.5 rounded-md">
                                            শুরু: {startLabel}
                                          </span>
                                        )}
                                        {endLabel && (
                                          <span className="text-rose-700 bg-rose-50/80 border border-rose-100 px-2 py-0.5 rounded-md">
                                            শেষ: {endLabel}
                                          </span>
                                        )}
                                      </>
                                    );
                                  }
                                  return <span>তারিখ: {paper.examDate}</span>;
                                })()}
                                <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                                  <Users className="w-3 h-3 text-emerald-600 shrink-0" />
                                  <span>রিয়েল পরীক্ষা দিয়েছে: {toBanglaDigits(examParticipantCounts[paper.id] || 0)} জন</span>
                                </span>
                                <span 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewExamPaperDetails(paper);
                                  }}
                                  className="text-[10px] font-bold text-slate-400 underline group-hover:text-orange-500 cursor-pointer"
                                >
                                  🔍 বিস্তারিত দেখতে ক্লিক করুন
                                </span>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                              <button
                                onClick={(e) => { e.stopPropagation(); handleToggleArchiveExamPaper(paper); }}
                                className={`px-3 py-2 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1 ${
                                  computedStatus === "Archive"
                                    ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    : "bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200"
                                }`}
                                title={computedStatus === "Archive" ? "লাইভ করুন" : "আর্কাইভ করুন"}
                              >
                                <Archive className="w-3.5 h-3.5" />
                                <span>{computedStatus === "Archive" ? "লাইভ করুন" : "আর্কাইভ"}</span>
                              </button>

                              <button
                                onClick={(e) => { e.stopPropagation(); handleEditExamPaper(paper); }}
                                className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>

                              <button
                                onClick={(e) => { e.stopPropagation(); handleDeleteExamPaper(paper.id, paper.title); }}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                title="ডিলেট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {filteredList.length === 0 && (
                        <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                          কোনো প্রশ্ন পত্র পাওয়া যায়নি। ফিল্টারের মান পরিবর্তন করে আবার চেষ্টা করুন অথবা নতুন প্রশ্ন পত্র তৈরি করুন।
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW QUESTION BANK: SUB-SUBJECTS & PAST QUESTION PAPERS   */}
          {/* ========================================================= */}
          {activeTab === "question_bank" && (
            <div className="space-y-6 animate-fade-in text-left">

              {/* 1. Standalone Subjects Manager for Question Bank (Add, Edit, Delete, Reorder Up/Down) */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        প্রশ্ন ব্যাংকের সাবজেক্ট ম্যানেজমেন্ট ({qbSubSubjectsList.length} টি)
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400">
                        এখান থেকেই প্রশ্ন ব্যাংকের সাবজেক্ট যোগ, এডিট, ডিলিট এবং সিরিয়াল উপর-নিচ করতে পারবেন (প্রো ফিচার থেকে সম্পূর্ণ আলাদা)।
                      </p>
                    </div>
                  </div>
                </div>

                {/* Existing Question Bank Subjects List with Up/Down, Edit, Delete */}
                <div className="space-y-2">
                  {qbSubSubjectsList.length === 0 ? (
                    <div className="w-full p-4 bg-orange-50/50 border border-dashed border-orange-200 rounded-2xl text-xs font-bold text-slate-500 text-center">
                      এখনো কোনো সাবজেক্ট তৈরি করা হয়নি! নিচের ফর্ম থেকে যুক্ত করুন (যেমন: বিসিএস প্রশ্নব্যাংক)।
                    </div>
                  ) : (
                    qbSubSubjectsList.map((sub, idx) => {
                      const paperCnt = questionBankPapers.filter(
                        (p) => (p.subSubject || "").trim().toLowerCase() === (sub.name || "").trim().toLowerCase()
                      ).length;
                      const isEditingThis = qbEditingSubId === sub.id;
                      return (
                        <div
                          key={sub.id || sub.name}
                          className={`p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 transition-all ${
                            isEditingThis
                              ? "bg-orange-50/70 border-[#FF6A00]"
                              : "bg-slate-50 border-slate-200/80 hover:border-orange-300"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            {/* Reorder Up / Down Controls */}
                            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200/80 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleMoveQbSubjectSerial(idx, "up")}
                                disabled={idx === 0}
                                className="p-1 hover:bg-orange-50 text-slate-600 hover:text-[#FF6A00] disabled:opacity-25 rounded-lg cursor-pointer"
                                title="উপরে তুলুন"
                              >
                                <ArrowUp className="w-3.5 h-3.5 stroke-[2.5px]" />
                              </button>
                              <span className="text-[10px] font-black text-slate-700 px-0.5">
                                #{idx + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleMoveQbSubjectSerial(idx, "down")}
                                disabled={idx === qbSubSubjectsList.length - 1}
                                className="p-1 hover:bg-orange-50 text-slate-600 hover:text-[#FF6A00] disabled:opacity-25 rounded-lg cursor-pointer"
                                title="নিচে নামান"
                              >
                                <ArrowDown className="w-3.5 h-3.5 stroke-[2.5px]" />
                              </button>
                            </div>

                            <div className="w-8 h-8 rounded-xl bg-orange-50 text-[#FF6A00] flex items-center justify-center shrink-0">
                              <BookOpen className="w-4 h-4 stroke-[2.2px]" />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                                  {sub.name}
                                </span>
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-orange-100 text-[#FF6A00] shrink-0">
                                  {toBanglaDigits(paperCnt)}টি প্রশ্নপত্র
                                </span>
                              </div>
                              {sub.sub && (
                                <p className="text-[11px] font-semibold text-slate-400 truncate mt-0.5">
                                  {sub.sub}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditQbSubSubject(sub)}
                              className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#FF6A00] border border-orange-200/80 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              title="সাবজেক্ট এডিট করুন"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteQbSubSubject(sub.id || sub.name, sub.name)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 rounded-xl transition-all cursor-pointer"
                              title="সাবজেক্ট মুছুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add / Edit Question Bank Subject Form */}
                <form onSubmit={handleAddQbSubSubject} className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-700">
                      {qbEditingSubId ? "✏️ সাবজেক্ট এডিট করুন:" : "➕ নতুন সাবজেক্ট যুক্ত করুন:"}
                    </span>
                    {qbEditingSubId && (
                      <button
                        type="button"
                        onClick={handleCancelEditQbSubSubject}
                        className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                      >
                        বাতিল করুন
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                    <div className="sm:col-span-5">
                      <input
                        type="text"
                        value={qbNewSubName}
                        onChange={(e) => setQbNewSubName(e.target.value)}
                        placeholder="সাবজেক্টের নাম (যেমন: বিসিএস প্রশ্নব্যাংক)"
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={qbNewSubDesc}
                        onChange={(e) => setQbNewSubDesc(e.target.value)}
                        placeholder="সংক্ষিপ্ত বিবরণ (ঐচ্ছিক, যেমন: ১০ম-৫০তম বিসিএস)"
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <button
                        type="submit"
                        className="w-full h-full py-2.5 px-4 bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-orange-500/20"
                      >
                        {qbEditingSubId ? (
                          <>
                            <Check className="w-4 h-4 stroke-[2.5px]" />
                            <span>আপডেট করুন</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4 stroke-[2.5px]" />
                            <span>সাবজেক্ট যোগ করুন</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* 2. Add / Edit Question Bank Paper Card */}
              <div ref={qbBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-5 scroll-mt-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0">
                      <Database className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        {qbEditingPaperId ? "প্রশ্ন ব্যাংকের প্রশ্নপত্র এডিট করুন" : "প্রশ্ন ব্যাংকে নতুন প্রশ্নপত্র যুক্ত করুন"}
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400">
                        এগুলো কোনো লাইভ/আসন্ন/আর্কাইভ এক্সাম লিস্টে যাবে না — শুধুমাত্র প্রশ্ন ব্যাংক সেকশনে সাল ও মাস অনুযায়ী সিরিয়ালে থাকবে।
                      </p>
                    </div>
                  </div>

                  {qbEditingPaperId && (
                    <button
                      type="button"
                      onClick={resetQbForm}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      বাতিল করুন
                    </button>
                  )}
                </div>

                <form onSubmit={handleSaveQbPaper} className="space-y-5">
                  {/* Title & Sub-subject */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-7 space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ১. প্রশ্নপত্রের শিরোনাম (Title) *
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: ৫০ তম বিসিএস প্রিলিমিনারি টেস্ট / প্রাথমিক বিদ্যালয় প্রধান শিক্ষক নিয়োগ পরীক্ষা-2012-(নাগলিঙ্গম-01)"
                        value={qbTitle}
                        onChange={(e) => setQbTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    <div className="md:col-span-5 space-y-1.5">
                      <label className="text-[11px] font-extrabold text-[#FF6A00] uppercase block pl-1">
                        ২. সাব-সাবজেক্ট সিলেক্ট করুন *
                      </label>
                      <select
                        value={qbSubSubject}
                        onChange={(e) => setQbSubSubject(e.target.value)}
                        className="w-full bg-orange-50/50 border border-orange-200/90 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none text-slate-800 cursor-pointer"
                        required={qbSubSubjectsList.length > 0}
                      >
                        {qbSubSubjectsList.length === 0 ? (
                          <option value="">আগে উপরে সাব-সাবজেক্ট তৈরি করুন</option>
                        ) : (
                          qbSubSubjectsList.map((s) => (
                            <optgroup key={s.id || s.name} label={s.name}>
                              <option value={s.name}>{s.name}</option>
                              {(s.subCategories2 || []).map((s2) => (
                                <option key={s2.id || s2.name} value={s2.name}>
                                  └─ {s2.name}
                                </option>
                              ))}
                            </optgroup>
                          ))
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Year, Month & Duration */}
                  <div className="p-4 bg-orange-50/50 border border-orange-200/70 rounded-2xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-[#FF6A00]" />
                        <span>৩. পরীক্ষার সাল, মাস ও সময় নির্ধারণ (সাল অনুযায়ী সিরিয়াল হবে) *</span>
                      </span>
                      <span className="text-xs font-black text-[#FF6A00] bg-white border border-orange-200 px-3 py-1 rounded-full flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>কার্ডে দেখাবে: {formatQuestionBankDisplayDate(qbYear, qbMonth || undefined)}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          সাল (Year, যেমন: 2026 / 2012) *
                        </label>
                        <input
                          type="number"
                          min={1971}
                          max={2099}
                          value={qbYear}
                          onChange={(e) => setQbYear(Number(e.target.value) || new Date().getFullYear())}
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-black text-slate-800 focus:outline-none"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          মাস (Month)
                        </label>
                        <select
                          value={qbMonth}
                          onChange={(e) => setQbMonth(e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-800 focus:outline-none cursor-pointer"
                        >
                          <option value="">মাস ছাড়া (শুধু সাল)</option>
                          {QB_MONTH_NAMES.map((m, idx) => (
                            <option key={m} value={m}>{QB_MONTH_NAMES_BN[idx]} ({m})</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-extrabold text-slate-600 uppercase block pl-1">
                          সময় (মিনিট / Duration in Minutes) *
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={600}
                          value={qbDurationMinutes}
                          onChange={(e) => setQbDurationMinutes(Math.max(1, Number(e.target.value) || 60))}
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-black text-slate-800 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] font-bold text-slate-500">দ্রুত সময়:</span>
                      {[30, 45, 60, 90, 100, 120].map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setQbDurationMinutes(m)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                            qbDurationMinutes === m
                              ? "bg-[#FF6A00] text-white shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-600 hover:border-orange-300"
                          }`}
                        >
                          {toBanglaDigits(m)} মিনিট
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Topic / Short Note */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      ৪. টপিক / নোট (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      placeholder="যেমন: ৫০তম বিসিএস প্রিলিমিনারি পূর্ণাঙ্গ প্রশ্ন ও সমাধান"
                      value={qbTopic}
                      onChange={(e) => setQbTopic(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>

                  {/* Bulk JSON Import Drawer */}
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-[#FF6A00]" />
                        <span className="text-xs font-black text-slate-800">
                          ৫. প্রশ্ন যুক্ত করার দ্রুত মাধ্যম (JSON ফাইল / পেস্ট অথবা সার্ভার ব্যাংক)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setQbBulkJsonOpen(!qbBulkJsonOpen)}
                        className="px-3 py-1.5 bg-white hover:bg-orange-50 border border-orange-200 text-[#FF6A00] rounded-xl text-xs font-black transition-all cursor-pointer"
                      >
                        {qbBulkJsonOpen ? "JSON বক্স বন্ধ করুন" : "📥 JSON দিয়ে একসাথে ৮০-২০০ প্রশ্ন যোগ করুন"}
                      </button>
                    </div>

                    {qbBulkJsonOpen && (
                      <div className="space-y-3 pt-2 border-t border-slate-200">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-500">
                            ফরম্যাট: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">[{"{ question, options: [...], correctIndex: 0, explanation, subject }"}]</code>
                          </span>
                          <label className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-black cursor-pointer inline-flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>.JSON ফাইল আপলোড</span>
                            <input
                              type="file"
                              accept=".json,application/json"
                              className="hidden"
                              onChange={(ev) => {
                                const file = ev.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  const content = String(reader.result || "");
                                  setQbBulkJsonText(content);
                                  handleQbBulkJsonImport(content);
                                };
                                reader.readAsText(file);
                                ev.target.value = "";
                              }}
                            />
                          </label>
                        </div>

                        <textarea
                          rows={5}
                          value={qbBulkJsonText}
                          onChange={(e) => setQbBulkJsonText(e.target.value)}
                          placeholder='[{"question":"বাংলাদেশের রাজধানী কোনটি?","options":["ঢাকা","খুলনা","সিলেট","রাজশাহী"],"correctIndex":0,"explanation":"ঢাকা বাংলাদেশের রাজধানী।"}]'
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none"
                        />

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleQbBulkJsonImport(qbBulkJsonText)}
                            className="px-4 py-2 bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs rounded-xl cursor-pointer"
                          >
                            JSON প্রশ্নগুলো যুক্ত করুন
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* All Subjects Picker for Question Bank Papers */}
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-[#FF6A00]" />
                        <span>৬. সকল সাবজেক্ট থেকে প্রশ্ন সার্চ ও যোগ করুন:</span>
                      </h4>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {[50, 80, 100, 160, 200].map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setQbTargetCount(cnt)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                              qbTargetCount === cnt
                                ? "bg-slate-800 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {cnt} টি
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, qbSearchSubjects)}
                          disabled={qbLoadingQuestions}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${qbLoadingQuestions ? "animate-spin" : ""}`} />
                          <span>{qbLoadingQuestions ? "লোড হচ্ছে..." : "🔍 প্রশ্ন লোড করুন"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleQbAutoFillQuestions}
                          disabled={qbLoadingQuestions}
                          className="px-3 py-2 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6A00] font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Auto Fill</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pl-0.5">
                        <span>সাবজেক্ট ফিল্টার (সকল সাবজেক্ট বা একাধিক সাবজেক্ট সিলেক্ট করা যাবে):</span>
                        <span className="text-[#FF6A00] font-extrabold">
                          {qbSearchSubjects.includes("All") || qbSearchSubjects.length === 0
                            ? "সকল বিষয় (All)"
                            : `সিলেক্টেড: ${qbSearchSubjects.length} টি বিষয়`}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200/80 rounded-2xl max-h-32 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => toggleQbSearchSubject("All")}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer ${
                            qbSearchSubjects.includes("All") || qbSearchSubjects.length === 0
                              ? "bg-purple-600 text-white shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          🌐 সকল বিষয় (All)
                        </button>

                        {ALL_ADMIN_MCQ_SUBJECTS.map((s) => {
                          const isSelected = !qbSearchSubjects.includes("All") && qbSearchSubjects.includes(s);
                          return (
                            <button
                              type="button"
                              key={s}
                              onClick={() => toggleQbSearchSubject(s)}
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? "bg-[#FF6A00] text-white shadow-2xs"
                                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              <span>{s === QUESTION_BANK_SUBJECT ? "আউটডেটেড" : s}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="সকল সাবজেক্ট থেকে প্রশ্ন বা কীওয়ার্ড দিয়ে সার্চ করুন..."
                      value={qbSearchQuery}
                      onChange={(e) => setQbSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, qbSearchSubjects);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#FF6A00]"
                    />

                    {qbHasFetched && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-orange-50/70 border border-orange-200/80 rounded-xl">
                          <span className="text-xs font-extrabold text-slate-800">
                            লোডকৃত প্রশ্ন: <strong className="text-[#FF6A00]">{qbAvailableQuestions.length}</strong> টি
                          </span>
                          <button
                            type="button"
                            onClick={handleQbSelectAllAvailable}
                            disabled={qbAvailableQuestions.length === 0}
                            className="px-3 py-1.5 bg-[#FF6A00] hover:bg-orange-600 disabled:bg-slate-200 text-white font-black text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>সিলেক্ট অল (সব যোগ করুন)</span>
                          </button>
                        </div>

                        <div className="max-h-64 overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50 p-2 space-y-1.5">
                          {qbAvailableQuestions.length === 0 ? (
                            <div className="p-4 text-center text-xs font-bold text-slate-400">
                              কোনো প্রশ্ন পাওয়া যায়নি।
                            </div>
                          ) : (
                            qbAvailableQuestions.map((q, idx) => {
                              const isAdded = qbQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === q.question);
                              const rawQSub = q.subject || q.subjectName || "General";
                              return (
                                <div key={q.id || idx} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-2xs">
                                  <div className="text-xs text-slate-800 font-semibold flex-1 flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-extrabold text-[#FF6A00] bg-orange-50 px-1.5 py-0.5 rounded shrink-0">
                                      {isQuestionBankSubject(rawQSub) ? "আউটডেটেড" : rawQSub}
                                    </span>
                                    <div className="space-y-1">
                                      <MathRenderer content={q.question || q.questionText} />
                                      <QuestionMedia media={q.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleAddQuestionToQbPaper(q)}
                                    disabled={isAdded}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 cursor-pointer ${
                                      isAdded
                                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    }`}
                                  >
                                    {isAdded ? "যুক্ত আছে ✓" : "+ যোগ করুন"}
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selected Questions Preview */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>৭. প্রশ্নপত্রে যুক্ত প্রশ্নসমূহ ({toBanglaDigits(qbQuestions.length)} টি):</span>
                      </h4>
                      {qbQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            requestDeleteConfirmation({
                              title: "সব প্রশ্ন পরিষ্কার করার সতর্কবার্তা",
                              itemName: `${toBanglaDigits(qbQuestions.length)} টি যুক্ত প্রশ্ন`,
                              message: "আপনি কি নিশ্চিত যে প্রশ্নপত্র থেকে যুক্ত করা সবগুলো প্রশ্ন একসাথে মুছে ফেলতে চান?",
                              confirmLabel: "হ্যাঁ, সব মুছুন",
                              onConfirm: () => setQbQuestions([]),
                            });
                          }}
                          className="text-[11px] font-extrabold text-rose-600 hover:underline cursor-pointer"
                        >
                          সব প্রশ্ন পরিষ্কার করুন
                        </button>
                      )}
                    </div>

                    {qbLoadingQuestions && qbQuestions.length === 0 ? (
                      <div className="p-6 border-2 border-dashed border-orange-200 bg-orange-50/40 rounded-2xl text-center text-xs font-bold text-[#FF6A00] flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>প্রশ্নসমূহ লোড হচ্ছে...</span>
                      </div>
                    ) : qbQuestions.length === 0 ? (
                      <div className="p-5 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs font-bold text-slate-400">
                        এখনো কোনো প্রশ্ন যুক্ত হয়নি। উপরের JSON ইমপোর্ট অথবা এমসিকিউ ভান্ডার থেকে প্রশ্ন যোগ করুন।
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {qbQuestions.map((pq, idx) => (
                          <div key={idx} className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3">
                            <div className="text-xs text-slate-800 font-bold flex items-center gap-2 min-w-0">
                              <span className="w-6 h-6 bg-orange-100 text-[#FF6A00] rounded-full flex items-center justify-center text-[10px] font-black shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0 truncate space-y-1">
                                <MathRenderer content={pq.question || pq.questionText} />
                                <QuestionMedia media={pq.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const preview = String(pq.question || pq.questionText || "").replace(/<[^>]+>/g, "").slice(0, 70);
                                requestDeleteConfirmation({
                                  title: "প্রশ্ন সরানোর সতর্কবার্তা",
                                  itemName: preview ? `#${idx + 1}: ${preview}` : `প্রশ্ন #${idx + 1}`,
                                  message: "আপনি কি নিশ্চিত যে এই প্রশ্নটি প্রশ্নপত্রের তালিকা থেকে সরিয়ে ফেলতে চান?",
                                  confirmLabel: "হ্যাঁ, সরান",
                                  onConfirm: () => setQbQuestions((prev) => prev.filter((_, i) => i !== idx)),
                                });
                              }}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg shrink-0 cursor-pointer"
                              title="সরান"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={qbSavingPaper}
                      className="bg-[#FF6A00] hover:bg-orange-600 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>
                        {qbSavingPaper
                          ? "সংরক্ষণ হচ্ছে..."
                          : qbEditingPaperId
                          ? "প্রশ্নপত্র আপডেট করুন"
                          : "প্রশ্ন ব্যাংকে যুক্ত করুন"}
                      </span>
                    </button>
                  </div>
                </form>
              </div>

              {/* 3. Published Question Bank Papers List (Sorted Latest First) */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#FF6A00]" />
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      প্রশ্ন ব্যাংকের সংরক্ষিত প্রশ্নপত্র ({toBanglaDigits(questionBankPapers.length)} টি) — লেটেস্ট ডেট সবার আগে
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={async () => {
                        setQbSyncing(true);
                        try {
                          const [refreshed, counts] = await Promise.all([
                            fetchExamPapersFromDb(true),
                            fetchExamParticipantCountsFromDb(true),
                          ]);
                          setExamPapers(refreshed);
                          if (counts) setExamParticipantCounts(counts);
                          triggerNotification("success", "✅ সার্ভার থেকে প্রশ্ন ব্যাংক সিঙ্ক সম্পন্ন হয়েছে!");
                        } catch {
                          triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
                        } finally {
                          setQbSyncing(false);
                        }
                      }}
                      disabled={qbSyncing}
                      className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6A00] text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${qbSyncing ? "animate-spin" : ""}`} />
                      <span>{qbSyncing ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
                    </button>

                    <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      {[20, 50, 100].map((lim) => (
                        <button
                          key={lim}
                          type="button"
                          onClick={() => setQbDisplayLimit(lim)}
                          className={`px-2 py-1 text-xs font-black rounded-lg cursor-pointer ${
                            qbDisplayLimit === lim ? "bg-[#FF6A00] text-white" : "text-slate-600 hover:bg-slate-200/60"
                          }`}
                        >
                          {lim}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Filter Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
                  <select
                    value={qbFilterSub}
                    onChange={(e) => setQbFilterSub(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6A00] cursor-pointer"
                  >
                    <option value="all">সকল সাব-সাবজেক্ট ({questionBankPapers.length} টি)</option>
                    {qbSubSubjectsList.map((sub) => (
                      <option key={sub.id || sub.name} value={sub.name}>{sub.name}</option>
                    ))}
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={qbSearchPaper}
                      onChange={(e) => setQbSearchPaper(e.target.value)}
                      placeholder="শিরোনাম বা সাল দিয়ে খুঁজুন (যেমন: ৫০ তম, ২০২৬, প্রধান শিক্ষক)..."
                      className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6A00]"
                    />
                    {qbSearchPaper && (
                      <button
                        type="button"
                        onClick={() => setQbSearchPaper("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sorted Question Bank List */}
                {(() => {
                  const filteredQb = questionBankPapers.filter((p) => {
                    if (qbFilterSub !== "all") {
                      const pSub = (p.subSubject || p.subject || "").trim().toLowerCase();
                      if (pSub !== qbFilterSub.trim().toLowerCase()) return false;
                    }
                    if (qbSearchPaper.trim()) {
                      const q = qbSearchPaper.trim().toLowerCase();
                      const matchTitle = (p.title || "").toLowerCase().includes(q);
                      const matchDate = (p.examDate || "").toLowerCase().includes(q);
                      const matchSub = (p.subSubject || "").toLowerCase().includes(q);
                      if (!matchTitle && !matchDate && !matchSub) return false;
                    }
                    return true;
                  });

                  const visibleQb = filteredQb.slice(0, qbDisplayLimit);

                  if (visibleQb.length === 0) {
                    return (
                      <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                        প্রশ্ন ব্যাংকে এখনো কোনো প্রশ্নপত্র যুক্ত হয়নি। উপরের ফর্ম থেকে যুক্ত করুন।
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {visibleQb.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        const durationMins = Math.max(
                          1,
                          Math.round((paper.totalDurationSeconds || qCount * 36) / 60)
                        );
                        const dateInfo = parseQuestionBankDateInfo(paper);
                        const formattedDate =
                          dateInfo.year > 0
                            ? formatQuestionBankDisplayDate(
                                dateInfo.year,
                                dateInfo.month > 0 ? dateInfo.month : undefined
                              )
                            : paper.examDate || "";

                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleViewExamPaperDetails(paper)}
                            className="p-4 bg-slate-50/80 border border-slate-200/80 hover:border-orange-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer group"
                          >
                            <div className="space-y-1.5 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black text-[#FF6A00] bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                                  প্রশ্ন ব্যাংক
                                </span>
                                {paper.subSubject && (
                                  <span className="text-[10px] font-extrabold text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                                    {paper.subSubject}
                                  </span>
                                )}
                                {formattedDate && (
                                  <span className="text-[11px] font-bold text-slate-600 inline-flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#FF6A00]" />
                                    {formattedDate}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#FF6A00] transition-colors">
                                {paper.title}
                              </h4>

                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
                                </p>
                              )}

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-orange-200 bg-orange-50 text-[#FF6A00]">
                                  {toBanglaDigits(durationMins)} মিনিট
                                </span>
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                                  {toBanglaDigits(qCount)}টি প্রশ্ন
                                </span>
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 inline-flex items-center gap-1">
                                  <Users className="w-3 h-3 shrink-0" />
                                  <span>রিয়েল দিয়েছে: {toBanglaDigits(examParticipantCounts[paper.id] || 0)} জন</span>
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleViewExamPaperDetails(paper)}
                                className="px-3 py-2 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6A00] text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>দেখুন</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditQbPaper(paper)}
                                className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExamPaper(paper.id, paper.title)}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                title="ডিলেট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW B: USER MANAGEMENT                                    */}
          {/* ========================================================= */}
          {activeTab === "users" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* User Management Card */}
              <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-800">
                      নিবন্ধিত শিক্ষার্থীদের তালিকা (User Directory)
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                      স্টুডেন্ট আইডি, নাম, ইমেইল ও মোবাইল নম্বর দিয়ে খুঁজুন এবং স্ট্যাটাস ম্যানেজ করুন
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-extrabold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                      মোট: {users.length}
                    </span>
                    <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-3 py-1 rounded-full">
                      সক্রিয়: {users.filter(u => u.status === "Active").length}
                    </span>
                    <span className="text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200/80 px-3 py-1 rounded-full">
                      নিষিদ্ধ: {users.filter(u => u.status === "Banned").length}
                    </span>
                    <button
                      onClick={handleCleanQuizScores}
                      disabled={isCleaningScores}
                      className="text-[10px] font-black bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 active:scale-95 disabled:opacity-50"
                      title="ডুপ্লিকেট স্কোর মুছে ফেলে ১ ইউজার = ১ রেকর্ড অপ্টিমাইজ করুন"
                    >
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      <span>{isCleaningScores ? "অপ্টিমাইজ হচ্ছে..." : "কুইজ স্কোর অপ্টিমাইজ"}</span>
                    </button>
                    <button
                      onClick={() => setShowSqlModal(!showSqlModal)}
                      className="text-[10px] font-black bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200/80 px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1"
                    >
                      <DbIcon className="w-3 h-3" />
                      <span>Supabase SQL কোড</span>
                    </button>
                  </div>
                </div>

                {/* Real-time Search Input & Autocomplete Suggestions Bar */}
                <div className="p-4 bg-slate-50/70 border-b border-slate-100 relative">
                  <div className="relative max-w-lg">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={userSearchQuery}
                      onChange={(e) => {
                        setUserSearchQuery(e.target.value);
                        setShowSearchSuggestions(true);
                      }}
                      onFocus={() => setShowSearchSuggestions(true)}
                      placeholder="ইমেইল, মোবাইল নম্বর, স্টুডেন্ট আইডি বা নাম লিখে সার্চ করুন..."
                      className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                    />
                    {userSearchQuery && (
                      <button
                        onClick={() => {
                          setUserSearchQuery("");
                          setShowSearchSuggestions(false);
                        }}
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}

                    {/* Live Suggestion Popover Dropdown */}
                    {showSearchSuggestions && userSearchQuery.trim() !== "" && (
                      <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-30 overflow-hidden divide-y divide-slate-100 animate-fade-in">
                        <div className="p-2 text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50 flex items-center justify-between">
                          <span>সার্চ সাজেশন (Matching Users)</span>
                          <span className="text-[9px] text-[#FF6A00] font-bold">
                            {users.filter(u => 
                              u.email.toLowerCase().includes(userSearchQuery.toLowerCase().trim()) ||
                              (u.full_name && u.full_name.toLowerCase().includes(userSearchQuery.toLowerCase().trim())) ||
                              (u.phone_number && u.phone_number.includes(userSearchQuery.trim())) ||
                              (u.student_id && u.student_id.toLowerCase().includes(userSearchQuery.toLowerCase().trim()))
                            ).length} রেজাল্ট পাওয়া গেছে
                          </span>
                        </div>
                        {users
                          .filter(u => 
                            u.email.toLowerCase().includes(userSearchQuery.toLowerCase().trim()) ||
                            (u.full_name && u.full_name.toLowerCase().includes(userSearchQuery.toLowerCase().trim())) ||
                            (u.phone_number && u.phone_number.includes(userSearchQuery.trim())) ||
                            (u.student_id && u.student_id.toLowerCase().includes(userSearchQuery.toLowerCase().trim()))
                          )
                          .slice(0, 5)
                          .map((sug) => (
                            <div
                              key={sug.id}
                              onClick={() => {
                                setUserSearchQuery(sug.student_id || sug.email || sug.full_name || "");
                                setShowSearchSuggestions(false);
                              }}
                              className="p-3 hover:bg-orange-50/80 transition-colors cursor-pointer flex items-center justify-between group"
                            >
                              <div className="flex flex-col min-w-0 pr-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-xs font-black text-slate-800 group-hover:text-[#FF6A00] truncate">
                                    {sug.full_name || "শিক্ষার্থী"}
                                  </span>
                                  <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded whitespace-nowrap">
                                    {sug.student_id || `JM-${sug.id.substring(0,6)}`}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-500 font-semibold truncate mt-0.5">
                                  ✉ {sug.email} {sug.phone_number ? `• 📱 ${sug.phone_number}` : ""} {sug.created_at ? `• 📅 ${sug.created_at}` : ""}
                                </span>
                              </div>
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                                sug.status === "Active" 
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}>
                                {sug.status}
                              </span>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Table Data */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/60 border-b border-slate-100">
                        <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center w-36 whitespace-nowrap">স্টুডেন্ট ID</th>
                        <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">ইউজারের নাম ও ইমেইল</th>
                        <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-32">মোবাইল নম্বর</th>
                        <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-32 text-center whitespace-nowrap">নিবন্ধনের তারিখ</th>
                        <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-28 text-center">ভূমিকা</th>
                        <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-28 text-center">স্ট্যাটাস</th>
                        <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center w-44">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(() => {
                        const q = userSearchQuery.toLowerCase().trim();
                        const list = users.filter((u) => {
                          if (!q) return true;
                          return (
                            u.email.toLowerCase().includes(q) ||
                            (u.full_name && u.full_name.toLowerCase().includes(q)) ||
                            (u.phone_number && u.phone_number.includes(q)) ||
                            (u.student_id && u.student_id.toLowerCase().includes(q)) ||
                            u.id.toLowerCase().includes(q)
                          );
                        });

                        if (list.length === 0) {
                          return (
                            <tr>
                              <td colSpan={7} className="p-8 text-center text-xs font-bold text-slate-400">
                                🔍 কোনো ইউজার পাওয়া যায়নি। অন্য কিছু লিখে খুঁজুন।
                              </td>
                            </tr>
                          );
                        }

                        return list.map((user) => {
                          const isUserPro =
                            activeProKeySet.has(user.id.trim()) ||
                            activeProKeySet.has(user.email.trim().toLowerCase());
                          return (
                          <tr key={user.id} className="hover:bg-slate-50/40 transition-all">
                            <td className="p-3.5 text-xs font-mono font-bold text-slate-700 text-center whitespace-nowrap">
                              <span className="inline-block bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200/80 whitespace-nowrap shadow-2xs">
                                {user.student_id || `JM-${user.id.substring(0, 6)}`}
                              </span>
                            </td>
                            <td className="p-3.5">
                              <div className="flex flex-col">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs sm:text-sm font-black text-slate-800">
                                    {user.full_name || "অজ্ঞাত শিক্ষার্থী"}
                                  </span>
                                  {isUserPro && (
                                    <span className="inline-flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                                      <Crown className="w-2.5 h-2.5" />
                                      PRO
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  {user.email}
                                </span>
                              </div>
                            </td>
                            <td className="p-3.5 text-xs font-semibold text-slate-700">
                              {user.phone_number || "—"}
                            </td>
                            <td className="p-3.5 text-center whitespace-nowrap">
                              <span className="text-[11px] font-bold text-slate-600 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-lg inline-block">
                                {(() => {
                                  const raw = user.created_at;
                                  if (!raw) return "—";
                                  if (/\d{4}-\d{2}-\d{2}/.test(raw)) {
                                    const d = new Date(raw);
                                    if (!Number.isNaN(d.getTime())) {
                                      return d.toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka" });
                                    }
                                  }
                                  return raw;
                                })()}
                              </span>
                            </td>
                            <td className="p-3.5 text-center">
                              <span className="text-[10px] font-extrabold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200/60 inline-block">
                                {user.role || "Student"}
                              </span>
                            </td>
                            <td className="p-3.5 text-center">
                              <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full inline-block border ${
                                user.status === "Active"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-rose-50 text-rose-700 border-rose-200"
                              }`}>
                                {user.status === "Active" ? "সক্রিয় (Active)" : "নিষিদ্ধ (Banned)"}
                              </span>
                            </td>
                            <td className="p-3.5 text-center">
                              <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                <button
                                  onClick={() => {
                                    if (isUserPro) {
                                      setProListSearchQuery(user.email || user.student_id || user.full_name || "");
                                    } else {
                                      handleSelectUserForPro(user);
                                    }
                                    setActiveTab("pro_users");
                                  }}
                                  className={`text-[10px] font-black px-2.5 py-1.5 rounded-xl transition-all active:scale-95 border cursor-pointer flex items-center gap-1 ${
                                    isUserPro
                                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                                      : "bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200"
                                  }`}
                                  title={isUserPro ? "প্রো মেয়াদ ও প্যাকেজ ম্যানেজ করুন" : "এই ইউজারকে প্রো ইউজার বানান"}
                                >
                                  <Crown className="w-3 h-3" />
                                  <span>{isUserPro ? "প্রো ম্যানেজ" : "প্রো বানান"}</span>
                                </button>

                                <button
                                  onClick={() => toggleUserStatus(user.id)}
                                  className={`text-[10px] font-black px-3 py-1.5 rounded-xl transition-all active:scale-95 border cursor-pointer ${
                                    user.status === "Active"
                                      ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border-rose-200/80"
                                      : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-200/80"
                                  }`}
                                >
                                  {user.status === "Active" ? "Ban Account" : "Activate"}
                                </button>

                                <button
                                  onClick={() => handleDeleteUser(user.id)}
                                  className="p-1.5 bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 rounded-xl transition-all cursor-pointer border border-slate-200/60"
                                  title="ইউজার ডিলিট করুন"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Supabase SQL instructions Card / Drawer */}
              {showSqlModal && (
                <div className="bg-slate-900 text-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-xl space-y-4 border border-slate-800 animate-fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <DbIcon className="w-5 h-5 text-amber-400" />
                      <h4 className="font-extrabold text-sm text-white">
                        Supabase Database Setup Script (SQL Editor Code)
                      </h4>
                    </div>
                    <button
                      onClick={() => setShowSqlModal(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-300">
                    Supabase এর SQL Editor এ নিচের কোডটি হুবহু কপি করে Run চাপুন। এতে <code className="text-amber-300">profiles</code> টেবিল, অটো-ইউজার ট্রিগার ও ইনডেক্স তৈরি হয়ে যাবে:
                  </p>

                  <div className="bg-black/60 p-4 rounded-xl font-mono text-[11px] leading-relaxed text-emerald-400 overflow-x-auto border border-slate-800 selection:bg-amber-400 selection:text-black">
                    <pre>{`-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT,
  student_id TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'Student',
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable RLS or permissions
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles viewable by all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin full access" ON public.profiles FOR ALL USING (true);

-- 3. Automatic Profile Creation Trigger on Sign Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone_number, student_id, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'phone_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'student_id', CONCAT('JM-', FLOOR(100000 + RANDOM() * 900000)::TEXT)),
    'Student',
    'Active'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Search Indexes for fast searching
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone_number);
CREATE INDEX IF NOT EXISTS idx_profiles_student_id ON public.profiles(student_id);
CREATE INDEX IF NOT EXISTS idx_profiles_full_name ON public.profiles(full_name);

-- 5. 4-Category Quiz Scores Table (Daily, Weekly, Monthly, All-Time Scores)
CREATE TABLE IF NOT EXISTS public.quiz_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  user_name TEXT DEFAULT 'শিক্ষার্থী',
  student_id TEXT,
  avatar_url TEXT,
  today_score NUMERIC DEFAULT 0,
  week_score NUMERIC DEFAULT 0,
  month_score NUMERIC DEFAULT 0,
  all_time_score NUMERIC DEFAULT 0,
  score NUMERIC DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_user_quiz_score UNIQUE (user_id)
);

-- If you already had quiz_scores table, add the 4 score columns:
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS user_name TEXT DEFAULT 'শিক্ষার্থী';
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS student_id TEXT;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS today_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS week_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS month_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS all_time_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE public.quiz_scores ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public quiz scores viewable by all" ON public.quiz_scores;
DROP POLICY IF EXISTS "Users can upsert own quiz score" ON public.quiz_scores;
CREATE POLICY "Public quiz scores viewable by all" ON public.quiz_scores FOR SELECT USING (true);
CREATE POLICY "Users can upsert own quiz score" ON public.quiz_scores FOR ALL USING (true);
CREATE INDEX IF NOT EXISTS idx_quiz_scores_user_id ON public.quiz_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_scores_all_time ON public.quiz_scores(all_time_score DESC);

-- 6. Questions Table SVG / Diagram / Image Columns, Sequence Sync & Storage Bucket
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS "questionImage" TEXT,
  ADD COLUMN IF NOT EXISTS "optionImages" JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "explanationImage" TEXT;

SELECT setval(
  pg_get_serial_sequence('public.questions', 'id'),
  COALESCE((SELECT MAX(id) FROM public.questions), 1),
  true
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('mcq-images', 'mcq-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read mcq-images" ON storage.objects;
DROP POLICY IF EXISTS "Public upload mcq-images" ON storage.objects;
DROP POLICY IF EXISTS "Public update mcq-images" ON storage.objects;
DROP POLICY IF EXISTS "Public delete mcq-images" ON storage.objects;

CREATE POLICY "Public read mcq-images" ON storage.objects FOR SELECT USING (bucket_id = 'mcq-images');
CREATE POLICY "Public upload mcq-images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'mcq-images');
CREATE POLICY "Public update mcq-images" ON storage.objects FOR UPDATE USING (bucket_id = 'mcq-images');
CREATE POLICY "Public delete mcq-images" ON storage.objects FOR DELETE USING (bucket_id = 'mcq-images');`}</pre>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW B1: MANUAL PAYMENT APPROVAL QUEUE                    */}
          {/* ========================================================= */}
          {activeTab === "payment_approvals" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 border border-blue-200/70">
                      <CheckCircle2 className="w-4 h-4 stroke-[2.5px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800">
                        Approval • ম্যানুয়াল পেমেন্ট যাচাইকরণ
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-500">
                        বিকাশ, নগদ ও রকেট নাম্বার এবং ট্রানজেকশন আইডি মিলিয়ে Approve করলে ইউজার সাথে সাথে প্রো এক্সেস পাবেন
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchAdminPaymentsData()}
                    disabled={loadingPayments}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border border-blue-200/70"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingPayments ? "animate-spin" : ""}`} />
                    <span>রিফ্রেশ</span>
                  </button>
                </div>

                {/* Status Filter Pills + Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[
                      { id: "pending" as const, label: `অপেক্ষমাণ (${adminTransactions.filter((t) => t.status === "pending").length})` },
                      { id: "completed" as const, label: `অনুমোদিত (${adminTransactions.filter((t) => t.status === "completed").length})` },
                      { id: "rejected" as const, label: `বাতিল (${adminTransactions.filter((t) => t.status === "rejected" || t.status === "cancelled").length})` },
                      { id: "all" as const, label: `সকল (${adminTransactions.length})` },
                    ].map((tabItem) => (
                      <button
                        key={tabItem.id}
                        type="button"
                        onClick={() => setApprovalFilterStatus(tabItem.id)}
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer border ${
                          approvalFilterStatus === tabItem.id
                            ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {tabItem.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative flex-1 sm:max-w-xs">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={approvalSearchQuery}
                      onChange={(e) => setApprovalSearchQuery(e.target.value)}
                      placeholder="নাম্বার, TrxID, ইমেইল বা প্যাকেজ..."
                      className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
                    />
                    {approvalSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setApprovalSearchQuery("")}
                        className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Approval Cards */}
                {(() => {
                  const q = approvalSearchQuery.trim().toLowerCase();
                  const filteredTxs = adminTransactions.filter((tx) => {
                    if (approvalFilterStatus === "pending" && tx.status !== "pending") return false;
                    if (approvalFilterStatus === "completed" && tx.status !== "completed") return false;
                    if (
                      approvalFilterStatus === "rejected" &&
                      tx.status !== "rejected" &&
                      tx.status !== "cancelled"
                    ) {
                      return false;
                    }
                    if (!q) return true;
                    const matchedProfile = users.find(
                      (u) =>
                        (tx.userId && u.id === tx.userId) ||
                        (tx.userEmail && u.email.trim().toLowerCase() === tx.userEmail.trim().toLowerCase())
                    );
                    return (
                      tx.userEmail.toLowerCase().includes(q) ||
                      (tx.customerMsisdn || "").toLowerCase().includes(q) ||
                      (tx.trxId || "").toLowerCase().includes(q) ||
                      tx.packageTitle.toLowerCase().includes(q) ||
                      tx.payerReference.toLowerCase().includes(q) ||
                      (matchedProfile?.full_name || "").toLowerCase().includes(q)
                    );
                  });

                  if (filteredTxs.length === 0) {
                    return (
                      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-2">
                        <CreditCard className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="text-xs font-extrabold text-slate-500">
                          এই তালিকায় কোনো পেমেন্ট রিকোয়েস্ট নেই।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                      {filteredTxs.map((tx) => {
                        const methodInfo = getManualPaymentMethodInfo(tx.payerReference);
                        const matchedProfile = users.find(
                          (u) =>
                            (tx.userId && u.id === tx.userId) ||
                            (tx.userEmail && u.email.trim().toLowerCase() === tx.userEmail.trim().toLowerCase())
                        );
                        const isBusy = approvalActionLoadingId === tx.id;

                        return (
                          <div
                            key={tx.id}
                            className={`rounded-2xl border p-4 space-y-3 transition-all shadow-2xs ${
                              tx.status === "pending"
                                ? "bg-amber-50/40 border-amber-200/90"
                                : tx.status === "completed"
                                  ? "bg-emerald-50/30 border-emerald-200/80"
                                  : "bg-slate-50/80 border-slate-200/80"
                            }`}
                          >
                            {/* Header: User & Status */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-sm font-black text-slate-900 truncate">
                                    {matchedProfile?.full_name || tx.userEmail || "শিক্ষার্থী"}
                                  </span>
                                  <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-lg border ${methodInfo.badgeClass}`}>
                                    <img src={methodInfo.logoPath} alt={methodInfo.en} className="h-3.5 w-auto object-contain" />
                                    <span>{methodInfo.bn}</span>
                                  </span>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-500 truncate">
                                  {tx.userEmail || tx.userId}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                                  tx.status === "pending"
                                    ? "bg-amber-100 text-amber-800 border-amber-200"
                                    : tx.status === "completed"
                                      ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                                      : "bg-rose-100 text-rose-800 border-rose-200"
                                }`}
                              >
                                {tx.status === "pending"
                                  ? "Pending"
                                  : tx.status === "completed"
                                    ? "Approved"
                                    : "Rejected"}
                              </span>
                            </div>

                            {/* Key Details: Package, Amount, Sender Number, TrxID */}
                            <div className="bg-white border border-slate-200/80 rounded-xl p-3 space-y-2 text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-500">প্যাকেজ:</span>
                                <span className="font-black text-slate-900 text-right truncate">
                                  {tx.packageTitle}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-500">টাকার পরিমাণ:</span>
                                <span className="text-sm font-black text-[#007AFF] text-right">
                                  ৳{tx.amount}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                                <span className="text-[11px] font-bold text-slate-500">
                                  {methodInfo.bn} নাম্বার:
                                </span>
                                <span className="font-mono font-black text-slate-900 select-all">
                                  {tx.customerMsisdn || "—"}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-500">Transaction ID:</span>
                                <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded select-all">
                                  {tx.trxId || "—"}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100">
                                <span>সময়:</span>
                                <span>{formatSubscriptionDateBn(tx.createdAt)}</span>
                              </div>
                            </div>

                            {/* Approve / Reject Controls */}
                            {tx.status === "pending" && (
                              <div className="flex items-center gap-2 pt-0.5">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleApprovePaymentRequest(tx)}
                                  className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-xs rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/20"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>{isBusy ? "প্রসেস হচ্ছে..." : "Approve করুন"}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleRejectPaymentRequest(tx)}
                                  className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 disabled:opacity-60 text-rose-700 border border-rose-200 font-black text-xs rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW B2: PRO USERS MANAGEMENT                             */}
          {/* ========================================================= */}
          {activeTab === "pro_users" && (
            <div className="space-y-6 animate-fade-in text-left">

              {/* Top Card: Search Any User & Make Pro User */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0 border border-amber-200/70">
                      <UserPlus className="w-4 h-4 stroke-[2.5px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800">
                        অন্যান্য ইউজার সার্চ করে প্রো ইউজার বানান
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-400">
                        নাম, ইমেইল, মোবাইল নম্বর বা স্টুডেন্ট ID দিয়ে যেকোনো ইউজার খুঁজে প্যাকেজ ও মেয়াদ সহ প্রো বানান
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => fetchAdminPaymentsData()}
                    disabled={loadingPayments}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border border-emerald-200/70"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingPayments ? "animate-spin" : ""}`} />
                    <span>ডাটা রিফ্রেশ</span>
                  </button>
                </div>

                {/* User Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={grantProSearchQuery}
                    onChange={(e) => setGrantProSearchQuery(e.target.value)}
                    placeholder="ইউজারের নাম, ইমেইল, মোবাইল নম্বর বা স্টুডেন্ট ID লিখে সার্চ করুন..."
                    className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
                  />
                  {grantProSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setGrantProSearchQuery("")}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Matching Search Results */}
                {grantProSearchQuery.trim() !== "" && (() => {
                  const q = grantProSearchQuery.toLowerCase().trim();
                  const matches = users.filter(
                    (u) =>
                      u.email.toLowerCase().includes(q) ||
                      (u.full_name && u.full_name.toLowerCase().includes(q)) ||
                      (u.phone_number && u.phone_number.includes(q)) ||
                      (u.student_id && u.student_id.toLowerCase().includes(q)) ||
                      u.id.toLowerCase().includes(q)
                  );

                  if (matches.length === 0) {
                    return (
                      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-5 text-center text-xs font-bold text-slate-400">
                        কোনো নিবন্ধিত ইউজার খুঁজে পাওয়া যায়নি।
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                      {matches.slice(0, 12).map((u) => {
                        const alreadyPro =
                          activeProKeySet.has(u.id.trim()) ||
                          activeProKeySet.has(u.email.trim().toLowerCase());
                        const isSelected = selectedUserForPro?.id === u.id;

                        return (
                          <div
                            key={u.id}
                            className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                              isSelected
                                ? "bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-500/20"
                                : "bg-slate-50/80 border-slate-200/80 hover:bg-white"
                            }`}
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-black text-slate-800 truncate">
                                  {u.full_name || "অজ্ঞাত শিক্ষার্থী"}
                                </span>
                                <span className="text-[10px] font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-600">
                                  {u.student_id || `JM-${u.id.substring(0, 6)}`}
                                </span>
                                {alreadyPro && (
                                  <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200">
                                    ইতিমধ্যে প্রো
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-semibold text-slate-500 truncate">
                                {u.email}
                              </p>
                              {u.phone_number && u.phone_number !== "—" && (
                                <p className="text-[10px] font-semibold text-slate-400">
                                  মোবাইল: {u.phone_number}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleSelectUserForPro(u)}
                              className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer active:scale-95 flex items-center gap-1 ${
                                alreadyPro
                                  ? "bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                              }`}
                            >
                              <Crown className="w-3 h-3" />
                              <span>{alreadyPro ? "প্যাকেজ পরিবর্তন" : "প্রো বানান"}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                {/* Grant Pro Configuration Form for Selected User */}
                {selectedUserForPro && (
                  <form
                    onSubmit={handleGrantProSubmit}
                    className="bg-gradient-to-br from-emerald-50/90 to-teal-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4 animate-fade-in"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                          <Crown className="w-3 h-3" /> নির্বাচিত ইউজার
                        </span>
                        <h4 className="text-sm font-black text-slate-900">
                          {selectedUserForPro.full_name || "শিক্ষার্থী"}{" "}
                          <span className="text-xs font-mono font-bold text-slate-500">
                            ({selectedUserForPro.student_id})
                          </span>
                        </h4>
                        <p className="text-[11px] font-semibold text-slate-600">
                          {selectedUserForPro.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedUserForPro(null)}
                        className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-500 cursor-pointer border border-emerald-200/70"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-600 block">
                          প্যাকেজ নির্বাচন করুন
                        </label>
                        <select
                          value={grantProPkgId}
                          onChange={(e) => {
                            const nextId = e.target.value;
                            setGrantProPkgId(nextId);
                            const matchedPkg = packagesList.find((p) => p.id === nextId);
                            if (matchedPkg) {
                              setGrantProExpiryDate(addDaysToDateYMD(getPackageDurationDays(matchedPkg)));
                            }
                          }}
                          className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
                        >
                          {packagesList.map((pkg) => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.title} ({pkg.price})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-600 block">
                          লাস্ট মেয়াদ তারিখ (Expiry Date)
                        </label>
                        <input
                          type="date"
                          value={grantProExpiryDate}
                          onChange={(e) => setGrantProExpiryDate(e.target.value)}
                          required
                          className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                    </div>

                    {/* Quick Duration Presets */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-extrabold text-slate-500 mr-1">দ্রুত মেয়াদ সেট:</span>
                      {[
                        { label: "৭ দিন", days: 7 },
                        { label: "১৫ দিন", days: 15 },
                        { label: "১ মাস", days: 30 },
                        { label: "৩ মাস", days: 90 },
                        { label: "৬ মাস", days: 180 },
                        { label: "১ বছর", days: 365 },
                      ].map((preset) => (
                        <button
                          key={preset.days}
                          type="button"
                          onClick={() => setGrantProExpiryDate(addDaysToDateYMD(preset.days))}
                          className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-black transition-all cursor-pointer"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedUserForPro(null)}
                        className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs rounded-xl border border-slate-200 cursor-pointer"
                      >
                        বাতিল
                      </button>
                      <button
                        type="submit"
                        disabled={proActionLoadingKey === `grant_${selectedUserForPro.id}`}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-sm transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 disabled:opacity-60"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {proActionLoadingKey === `grant_${selectedUserForPro.id}`
                            ? "অ্যাক্টিভ হচ্ছে..."
                            : "প্রো ইউজার হিসেবে অ্যাক্টিভ করুন"}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Bottom Card: Active Pro Users List & Controls */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 border border-emerald-200/80">
                      <Crown className="w-4 h-4 stroke-[2.5px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800">
                        বর্তমান প্রো ইউজার তালিকা ({activeProUsers.length} জন)
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-400">
                        কেনা প্যাকেজ, লাস্ট মেয়াদ দেখুন এবং এখান থেকেই মেয়াদ বাড়ান/কমান বা প্রো থেকে সরান
                      </p>
                    </div>
                  </div>

                  {/* Filter Active Pro Users */}
                  <div className="relative sm:w-72">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={proListSearchQuery}
                      onChange={(e) => setProListSearchQuery(e.target.value)}
                      placeholder="প্রো ইউজার খুঁজুন (নাম, ইমেইল, প্যাকেজ)..."
                      className="w-full pl-8 pr-7 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 outline-none"
                    />
                    {proListSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setProListSearchQuery("")}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {(() => {
                  const q = proListSearchQuery.toLowerCase().trim();
                  const filteredPro = activeProUsers.filter(({ sub, profile }) => {
                    if (!q) return true;
                    return (
                      sub.userEmail.toLowerCase().includes(q) ||
                      sub.packageTitle.toLowerCase().includes(q) ||
                      sub.userId.toLowerCase().includes(q) ||
                      (profile?.full_name && profile.full_name.toLowerCase().includes(q)) ||
                      (profile?.student_id && profile.student_id.toLowerCase().includes(q)) ||
                      (profile?.phone_number && profile.phone_number.includes(q))
                    );
                  });

                  if (filteredPro.length === 0) {
                    return (
                      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-2">
                        <Crown className="w-8 h-8 text-slate-300 mx-auto" />
                        <p className="text-xs font-extrabold text-slate-500">
                          {activeProUsers.length === 0
                            ? "বর্তমানে কোনো অ্যাক্টিভ প্রো ইউজার নেই।"
                            : "আপনার সার্চের সাথে কোনো প্রো ইউজার মেলেনি।"}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                      {filteredPro.map(({ sub, profile, remainingDays }) => {
                        const isEditingThis = editingProSubId === sub.id;
                        const isBusy =
                          proActionLoadingKey === `edit_${sub.id}` ||
                          proActionLoadingKey === `remove_${sub.id}`;

                        return (
                          <div
                            key={sub.id}
                            className="bg-slate-50/70 border border-emerald-200/80 rounded-2xl p-4 space-y-3 hover:bg-white transition-all shadow-2xs"
                          >
                            {/* Top Row: User Info + Remaining Badge */}
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-sm font-black text-slate-900 truncate">
                                    {profile?.full_name || sub.userEmail || "প্রো শিক্ষার্থী"}
                                  </span>
                                  {profile?.student_id && (
                                    <span className="text-[10px] font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-600">
                                      {profile.student_id}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] font-semibold text-slate-500 truncate">
                                  {sub.userEmail || sub.userId}
                                  {profile?.phone_number && profile.phone_number !== "—"
                                    ? ` • ${profile.phone_number}`
                                    : ""}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 text-[10px] font-black px-2.5 py-1 rounded-full border ${
                                  remainingDays <= 3
                                    ? "bg-amber-50 text-amber-700 border-amber-200"
                                    : "bg-emerald-100 text-emerald-800 border-emerald-200"
                                }`}
                              >
                                বাকি: {toBanglaDigits(remainingDays)} দিন
                              </span>
                            </div>

                            {/* Package & Expiry Summary Box */}
                            <div className="bg-white border border-slate-200/70 rounded-xl p-3 space-y-1.5 text-xs">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                                  <Package className="w-3.5 h-3.5 text-[#FF6A00]" />
                                  প্যাকেজ:
                                </span>
                                <span className="font-black text-slate-800 text-right truncate">
                                  {sub.packageTitle}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                                  লাস্ট মেয়াদ:
                                </span>
                                <span className="font-black text-emerald-700 text-right">
                                  {formatSubscriptionDateBn(sub.expiresAt)}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 font-semibold pt-0.5 border-t border-slate-100">
                                <span>
                                  শুরু: {formatSubscriptionDateBn(sub.startsAt)}
                                </span>
                                <span>
                                  {sub.trxId === "ADMIN_GRANTED"
                                    ? "Admin Granted"
                                    : `৳${sub.amount} • ${sub.trxId || "Paid"}`}
                                </span>
                              </div>
                            </div>

                            {/* Inline Custom Date & Package Editor */}
                            {isEditingThis ? (
                              <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 space-y-2.5 animate-fade-in">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-600 block">
                                      নতুন মেয়াদ তারিখ
                                    </label>
                                    <input
                                      type="date"
                                      value={editProExpiryDate}
                                      onChange={(e) => setEditProExpiryDate(e.target.value)}
                                      className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-black text-slate-600 block">
                                      প্যাকেজ (ঐচ্ছিক)
                                    </label>
                                    <select
                                      value={editProPkgId}
                                      onChange={(e) => setEditProPkgId(e.target.value)}
                                      className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                                    >
                                      {packagesList.map((pkg) => (
                                        <option key={pkg.id} value={pkg.id}>
                                          {pkg.title}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => setEditingProSubId(null)}
                                    className="px-3 py-1.5 bg-white text-slate-600 font-bold text-[11px] rounded-lg border border-slate-200 cursor-pointer"
                                  >
                                    বাতিল
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleUpdateProExpiry(sub, editProExpiryDate, editProPkgId)
                                    }
                                    className="px-3.5 py-1.5 bg-[#007AFF] hover:bg-blue-600 text-white font-black text-[11px] rounded-lg cursor-pointer flex items-center gap-1 disabled:opacity-60"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>সেভ করুন</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              /* Quick Actions Bar: -7d / +7d / +30d / Edit Date / Remove Pro */
                              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                                <div className="flex flex-wrap items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleShiftProExpiryDays(sub, -7)}
                                    className="px-2 py-1.5 bg-white hover:bg-amber-50 text-amber-700 border border-amber-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                                    title="মেয়াদ ৭ দিন কমান"
                                  >
                                    -৭ দিন
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleShiftProExpiryDays(sub, 7)}
                                    className="px-2 py-1.5 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                                    title="মেয়াদ ৭ দিন বাড়ান"
                                  >
                                    +৭ দিন
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleShiftProExpiryDays(sub, 30)}
                                    className="px-2 py-1.5 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                                    title="মেয়াদ ৩০ দিন বাড়ান"
                                  >
                                    +৩০ দিন
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => {
                                      setEditingProSubId(sub.id);
                                      setEditProExpiryDate(formatDateInputYMD(sub.expiresAt));
                                      setEditProPkgId(sub.packageId || packagesList[0]?.id || "pkg-1m");
                                    }}
                                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] border border-blue-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 disabled:opacity-50"
                                  >
                                    <Calendar className="w-3 h-3" />
                                    <span>মেয়াদ এডিট</span>
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleRemoveProUser(sub, profile?.full_name)}
                                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 active:scale-95 disabled:opacity-50"
                                >
                                  <UserX className="w-3 h-3" />
                                  <span>প্রো থেকে সরান</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW C: OFFERS & ANNOUNCEMENTS                             */}
          {/* ========================================================= */}
          {activeTab === "offers" && (
            <div className="space-y-6 animate-fade-in">
              
              {/* Add Offer Form Card */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-50">
                  <div className="w-7 h-7 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center shrink-0">
                    <Plus className="w-4 h-4 stroke-[2.5px]" />
                  </div>
                  <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                    নতুন অফার ও প্রমোশনাল ব্যানার যোগ করুন
                  </h3>
                </div>

                <form onSubmit={handleAddOffer} className="space-y-4">
                  {/* Title */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      ব্যানার শিরোনাম (Title)
                    </label>
                    <input 
                      type="text"
                      placeholder="যেমন: \uD83D\uDD25 বিসিএস মেগা কোর্স ২০% ছাড়!"
                      value={newOfferTitle}
                      onChange={(e) => setNewOfferTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                      required
                    />
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      বিস্তারিত অফার বিবরণ (Description)
                    </label>
                    <textarea 
                      placeholder="অফারটির বিশদ বিবরণ, কুপন কোড এবং শেষ হওয়ার সময়সীমা ইত্যাদি সুন্দর করে উল্লেখ করুন..."
                      value={newOfferDesc}
                      onChange={(e) => setNewOfferDesc(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 resize-none"
                      required
                    />
                  </div>

                  {/* Toggle Active state immediately */}
                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox"
                      id="offer-active-checkbox"
                      checked={newOfferActive}
                      onChange={(e) => setNewOfferActive(e.target.checked)}
                      className="w-4.5 h-4.5 rounded border-slate-300 text-[#FF6A00] focus:ring-[#FF6A00] cursor-pointer"
                    />
                    <label htmlFor="offer-active-checkbox" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                      তৈরি করার সাথে সাথে ব্যানারটি সরাসরি ওয়েবসাইটে লাইভ দেখান
                    </label>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs sm:text-sm px-6 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-orange-500/10 cursor-pointer flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4 stroke-[2.5px]" />
                    ব্যানার যুক্ত করুন
                  </button>
                </form>
              </div>

              {/* Offers List Display Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider pl-1">
                  বর্তমান সচল ও অচল ব্যানারসমূহ
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {offers.map((offer) => (
                    <div 
                      key={offer.id} 
                      className={`bg-white border rounded-[2rem] p-5 shadow-sm transition-all space-y-3 ${
                        offer.active ? "border-orange-100" : "border-slate-100 opacity-75"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="space-y-1 text-left">
                          <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${
                            offer.active 
                              ? "bg-orange-50 text-[#FF6A00] border border-orange-100" 
                              : "bg-slate-100 text-slate-400 border border-transparent"
                          }`}>
                            {offer.active ? "ACTIVE BANNER" : "INACTIVE"}
                          </span>
                          <h4 className="text-xs sm:text-sm font-black text-slate-800 leading-snug">
                            {offer.title}
                          </h4>
                        </div>

                        {/* Slide Toggle Switch */}
                        <button
                          onClick={() => toggleOfferActive(offer.id)}
                          className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-1 shrink-0 ${
                            offer.active ? "bg-[#FF6A00]" : "bg-slate-300"
                          }`}
                          title="ব্যানার স্ট্যাটাস পরিবর্তন করুন"
                        >
                          <span className={`w-4 h-4 bg-white rounded-full shadow-sm transition-all transform ${
                            offer.active ? "translate-x-5" : "translate-x-0"
                          }`}></span>
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-500 font-semibold leading-relaxed text-left">
                        {offer.description}
                      </p>

                      <div className="pt-3 border-t border-slate-50 flex items-center justify-between text-[10px] font-bold text-slate-400">
                        <span>ID: {offer.id}</span>
                        <span className={offer.active ? "text-orange-500" : "text-slate-400"}>
                          {offer.active ? "● লাইভ প্রদর্শিত হচ্ছে" : "● ড্রাফট মোডে রয়েছে"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW E: PACKAGES MANAGEMENT                                */}
          {/* ========================================================= */}
          {activeTab === "packages" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-left">
              
              {/* Left Column: Add/Edit Package Form */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-50 text-[#007AFF] rounded-xl flex items-center justify-center shrink-0">
                        <Package className="w-4 h-4 stroke-[2.5px]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                          {editingPkgId ? "প্যাকেজ এডিট করুন" : "নতুন প্যাকেজ যোগ করুন"}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold">
                          {editingPkgId ? "প্যাকেজের তথ্য সংশোধন করুন" : "অ্যাপে প্রদর্শনের জন্য প্যাকেজ এড করুন"}
                        </p>
                      </div>
                    </div>
                    {editingPkgId && (
                      <button
                        onClick={handleCancelPkgEdit}
                        className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSavePackage} className="space-y-3.5">
                    {/* Title */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        প্যাকেজ শিরোনাম (Title) *
                      </label>
                      <input 
                        type="text"
                        placeholder="যেমন: ৬ মাসের ফুল অ্যাপ এক্সেস \uD83C\uDF1F"
                        value={pkgFormTitle}
                        onChange={(e) => setPkgFormTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        বিস্তারিত বিবরণ (Description)
                      </label>
                      <textarea 
                        rows={2}
                        placeholder="যেমন: ১৮০ দিনের জন্য সকল ফিচারের ফুল এক্সেস..."
                        value={pkgFormDesc}
                        onChange={(e) => setPkgFormDesc(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20 rounded-2xl px-4 py-2.5 text-xs font-medium focus:outline-none transition-all text-slate-800 resize-none"
                      />
                    </div>

                    {/* Category & Order */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          ক্যাটাগরি
                        </label>
                        <select
                          value={pkgFormCategory}
                          onChange={(e) => setPkgFormCategory(e.target.value as "all" | "course")}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3 py-2.5 text-xs font-bold focus:outline-none text-slate-800 cursor-pointer"
                        >
                          <option value="all">ফুল অ্যাপ এক্সেস</option>
                          <option value="course">কোর্সভিত্তিক</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          ক্রম (Order)
                        </label>
                        <input 
                          type="number"
                          value={pkgFormOrder}
                          onChange={(e) => setPkgFormOrder(parseInt(e.target.value) || 1)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2.5 text-xs font-bold focus:outline-none text-slate-800"
                          min={1}
                        />
                      </div>
                    </div>

                    {/* Price & Old Price */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          মূল্য (Price) *
                        </label>
                        <input 
                          type="text"
                          placeholder="যেমন: ৳৪৯৯"
                          value={pkgFormPrice}
                          onChange={(e) => setPkgFormPrice(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2.5 text-xs font-bold focus:outline-none text-slate-800"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          পূর্বের মূল্য (Old Price)
                        </label>
                        <input 
                          type="text"
                          placeholder="যেমন: ৳৬৯৯ (ঐচ্ছিক)"
                          value={pkgFormOldPrice}
                          onChange={(e) => setPkgFormOldPrice(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2.5 text-xs font-bold focus:outline-none text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Badge Selection */}
                    <div className="space-y-2 pt-1 border-t border-slate-100">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ব্যাজ লেবেল (Badge Option)
                      </label>
                      <select
                        value={pkgFormBadgePreset}
                        onChange={(e) => setPkgFormBadgePreset(e.target.value as any)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3 py-2.5 text-xs font-bold focus:outline-none text-slate-800 cursor-pointer"
                      >
                        <option value="none">কোনো ব্যাজ নেই (None)</option>
                        <option value="POPULAR">POPULAR (পপুলার)</option>
                        <option value="BEST VALUE">BEST VALUE (সেরা মান)</option>
                        <option value="NEW">NEW (নতুন)</option>
                        <option value="BASIC">BASIC (বেসিক)</option>
                        <option value="custom">✍️ নিজ থেকে কাস্টম ব্যাজ নাম লিখুন</option>
                      </select>

                      {pkgFormBadgePreset === "custom" && (
                        <input 
                          type="text"
                          placeholder="কাস্টম ব্যাজ টেক্সট (যেমন: SPECIAL OFFER)"
                          value={pkgFormBadgeCustom}
                          onChange={(e) => setPkgFormBadgeCustom(e.target.value)}
                          className="w-full bg-amber-50/50 border border-amber-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2 text-xs font-extrabold text-amber-900 placeholder:text-amber-400"
                        />
                      )}
                    </div>

                    {/* Submit Action */}
                    <div className="pt-3 flex items-center gap-2">
                      {editingPkgId && (
                        <button
                          type="button"
                          onClick={handleCancelPkgEdit}
                          className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl transition-all cursor-pointer"
                        >
                          বাতিল
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 py-3 bg-[#007AFF] hover:bg-blue-600 text-white font-extrabold text-xs sm:text-sm rounded-2xl transition-all shadow-md shadow-blue-500/20 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-4 h-4 stroke-[2.5px]" />
                        <span>{editingPkgId ? "প্যাকেজ আপডেট করুন" : "প্যাকেজ সেভ করুন"}</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Packages List */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-100 rounded-2xl p-4 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#007AFF]" />
                    <h3 className="font-extrabold text-sm text-slate-800">
                      বিদ্যমান প্যাকেজসমূহ ({packagesList.length} টি)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncPackagesToSupabase}
                    className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                    title="সকল প্যাকেজ Supabase লাইভ ডেটাবেসে আপলোড করুন"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Supabase এ সিঙ্ক করুন</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {packagesList.length === 0 ? (
                    <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 font-semibold text-xs">
                      কোনো প্যাকেজ পাওয়া যায়নি। বামপাশের ফর্ম থেকে নতুন প্যাকেজ যোগ করুন।
                    </div>
                  ) : (
                    packagesList.map((pkg) => (
                      <div 
                        key={pkg.id}
                        className={`bg-white border ${
                          editingPkgId === pkg.id ? "border-[#007AFF] ring-2 ring-[#007AFF]/10" : "border-slate-100"
                        } rounded-2xl p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                                #{pkg.order || 0}
                              </span>
                              <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                                pkg.category === "course"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-blue-100 text-blue-800"
                              }`}>
                                {pkg.category === "course" ? "কোর্সভিত্তিক" : "ফুল অ্যাপ এক্সেস"}
                              </span>
                              {pkg.badge && (
                                <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200/80">
                                  {pkg.badge}
                                </span>
                              )}
                            </div>
                            <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                              {pkg.title}
                            </h4>
                            <p className="text-xs font-medium text-slate-500 leading-relaxed">
                              {pkg.desc}
                            </p>
                          </div>

                          <div className="shrink-0 text-right space-y-1">
                            <div className="text-base font-black text-[#007AFF]">
                              {pkg.price}
                            </div>
                            {pkg.oldPrice && (
                              <div className="text-xs font-bold text-slate-400 line-through">
                                {pkg.oldPrice}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] font-mono font-bold text-slate-400">
                            ID: {pkg.id}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleStartEditPackage(pkg)}
                              className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              onClick={() => handleDeletePackage(pkg.id, pkg.title)}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>ডিলেট</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Full-width Bottom Panel: Manual Payments & Subscriptions Log + Supabase SQL */}
              <div className="lg:col-span-12 space-y-4">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                        <CreditCard className="w-4 h-4 stroke-[2.5px]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-800">
                          পেমেন্ট রিকোয়েস্ট (bKash • Nagad • Rocket) ও সাবস্ক্রিপশন লগ
                        </h3>
                        <p className="text-[11px] font-bold text-slate-500">
                          অপেক্ষমাণ Approval: {pendingApprovalTransactions.length} টি{" • "}মোট অ্যাক্টিভ সাবস্ক্রিপশন: {activeProUsers.length} জন
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {pendingApprovalTransactions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab("payment_approvals")}
                          className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approval প্যানেল ({pendingApprovalTransactions.length})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPaymentsSqlBox((v) => !v)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <Database className="w-3.5 h-3.5" />
                        <span>{showPaymentsSqlBox ? "SQL লুকান" : "Supabase SQL দেখুন"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => fetchAdminPaymentsData()}
                        disabled={loadingPayments}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${loadingPayments ? "animate-spin" : ""}`} />
                        <span>রিফ্রেশ</span>
                      </button>
                    </div>
                  </div>

                  {showPaymentsSqlBox && (
                    <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-emerald-400">
                          নিরাপদ Non-Destructive SQL (আগের কোনো ডাটা ডিলিট হবে না)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(SUBSCRIPTIONS_SUPABASE_SQL);
                            triggerNotification("success", "SQL কপি করা হয়েছে!");
                          }}
                          className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>কপি SQL</span>
                        </button>
                      </div>
                      <pre className="text-[10px] font-mono overflow-x-auto max-h-56 text-slate-300 leading-relaxed">
                        {SUBSCRIPTIONS_SUPABASE_SQL}
                      </pre>
                    </div>
                  )}

                  {/* Transactions Table / List */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-black text-slate-700">
                      সাম্প্রতিক পেমেন্ট ট্রানজেকশন ({adminTransactions.length} টি)
                    </h4>
                    {adminTransactions.length === 0 ? (
                      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-center text-xs font-semibold text-slate-400">
                        এখনো কোনো পেমেন্ট ট্রানজেকশন রেকর্ড পাওয়া যায়নি।
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                        {adminTransactions.map((tx) => {
                          const methodInfo = getManualPaymentMethodInfo(tx.payerReference);
                          return (
                            <div
                              key={tx.id}
                              className="bg-slate-50/70 border border-slate-200/70 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                            >
                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-slate-800">{tx.packageTitle}</span>
                                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${methodInfo.badgeClass}`}>
                                    {methodInfo.bn}
                                  </span>
                                  <span
                                    className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                                      tx.status === "completed"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : tx.status === "pending"
                                          ? "bg-amber-100 text-amber-800"
                                          : tx.status === "refunded"
                                            ? "bg-slate-200 text-slate-700"
                                            : "bg-rose-100 text-rose-800"
                                    }`}
                                  >
                                    {tx.status}
                                  </span>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-600 truncate">
                                  ইমেইল: {tx.userEmail} • পরিমাণ: ৳{tx.amount}
                                  {tx.customerMsisdn ? ` • নম্বর: ${tx.customerMsisdn}` : ""}
                                </p>
                                <p className="text-[10px] font-mono text-slate-500 truncate">
                                  {tx.trxId ? `TrxID: ${tx.trxId}` : `PayID: ${tx.paymentId}`}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Active Subscribers Summary */}
                  {adminSubscriptions.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <h4 className="text-xs font-black text-slate-700">
                        ইউজার সাবস্ক্রিপশন ও অ্যাড-ফ্রি স্ট্যাটাস ({adminSubscriptions.length} টি)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                        {adminSubscriptions.map((sub) => (
                          <div key={sub.id} className="bg-emerald-50/50 border border-emerald-200/70 rounded-xl p-3 text-[11px] space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-black text-slate-800 truncate">{sub.userEmail}</span>
                              <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                                sub.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700"
                              }`}>
                                {sub.status}
                              </span>
                            </div>
                            <p className="font-bold text-slate-600 truncate">{sub.packageTitle}</p>
                            <p className="text-[10px] text-slate-500">
                              মেয়াদ শেষ: {formatSubscriptionDateBn(sub.expiresAt)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW F: OUR COURSES MANAGEMENT                             */}
          {/* ========================================================= */}
          {activeTab === "courses" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-left">
              
              {/* Left Column: Add/Edit Course Form */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0">
                        <Compass className="w-4 h-4 stroke-[2.5px]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                          {editingCourseId ? "কোর্স এডিট করুন" : "নতুন কোর্স যোগ করুন"}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold">
                          {editingCourseId ? "কোর্সের তথ্য সংশোধন করুন" : "হোম পেজে 'Our Courses' এ প্রদর্শনের জন্য"}
                        </p>
                      </div>
                    </div>
                    {editingCourseId && (
                      <button
                        onClick={handleCancelCourseEdit}
                        className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveCourse} className="space-y-3.5">
                    {/* Serial Order & ID */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          সিরিয়াল (Serial) *
                        </label>
                        <input 
                          type="number"
                          min={1}
                          value={courseFormSerial}
                          onChange={(e) => setCourseFormSerial(parseInt(e.target.value) || 1)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          কোর্স আইডি (ID)
                        </label>
                        <input 
                          type="text"
                          placeholder="যেমন: office_assistant"
                          value={courseFormId}
                          onChange={(e) => setCourseFormId(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        কোর্সের নাম (Course Short Name) *
                      </label>
                      <input 
                        type="text"
                        placeholder="যেমন: অফিস সহায়ক (Office Assistant)"
                        value={courseFormName}
                        onChange={(e) => setCourseFormName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        কোর্স ফুল টাইটেল (Title) *
                      </label>
                      <input 
                        type="text"
                        placeholder="যেমন: অফিস সহকারী ও কম্পিউটার অপারেটর প্রস্তুতি"
                        value={courseFormTitle}
                        onChange={(e) => setCourseFormTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        বিবরণ (Description)
                      </label>
                      <textarea 
                        rows={2}
                        placeholder="কোর্স সম্পর্কে সংক্ষিপ্ত বিবরণ লিখুন..."
                        value={courseFormDesc}
                        onChange={(e) => setCourseFormDesc(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                      />
                    </div>

                    {/* Icon */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        আইকন (Icon) *
                      </label>
                      <select
                        value={courseFormIcon}
                        onChange={(e) => setCourseFormIcon(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                      >
                        <option value="BookOpen">📖 BookOpen</option>
                        <option value="Compass">🧭 Compass</option>
                        <option value="Briefcase">💼 Briefcase</option>
                        <option value="GraduationCap">🎓 GraduationCap</option>
                        <option value="Award">🏆 Award</option>
                        <option value="Building2">🏢 Building</option>
                        <option value="Users">👥 Users</option>
                        <option value="CheckCircle">✅ CheckCircle</option>
                      </select>
                    </div>

                    {/* Color Presets */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          ব্যাকগ্রাউন্ড কালার
                        </label>
                        <select
                          value={courseFormBg}
                          onChange={(e) => setCourseFormBg(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <option value="bg-orange-50">Orange Light (bg-orange-50)</option>
                          <option value="bg-[#FFF1E6]">Warm Peach (bg-[#FFF1E6])</option>
                          <option value="bg-purple-50">Purple Light (bg-purple-50)</option>
                          <option value="bg-blue-50">Blue Light (bg-blue-50)</option>
                          <option value="bg-emerald-50">Emerald Light (bg-emerald-50)</option>
                          <option value="bg-rose-50">Rose Light (bg-rose-50)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          আইকন কালার
                        </label>
                        <select
                          value={courseFormIconColor}
                          onChange={(e) => setCourseFormIconColor(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <option value="text-orange-600">Orange (text-orange-600)</option>
                          <option value="text-purple-600">Purple (text-purple-600)</option>
                          <option value="text-blue-600">Blue (text-blue-600)</option>
                          <option value="text-emerald-600">Emerald (text-emerald-600)</option>
                          <option value="text-rose-600">Rose (text-rose-600)</option>
                        </select>
                      </div>
                    </div>

                    {/* SUB-SUBJECTS EDITOR (Level 2 & Level 3) FOR OUR COURSES */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-[#FF6A00]" />
                            <span>সাব-সাবজেক্ট ও অধ্যায়সমূহ (Sub-Subjects)</span>
                          </h4>
                          <p className="text-[10px] text-slate-400 font-bold">
                            এখান থেকে সাব-সাবজেক্ট যোগ, এডিট, ডিলিট ও উপরে-নিচে সাজাতে পারবেন
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const defaultBgPreset = SUB_SUBJECT_BG_PRESETS[courseFormSubSubjects.length % SUB_SUBJECT_BG_PRESETS.length];
                            const newSub: SubCategoryItem = {
                              id: `course_sub_${Date.now()}`,
                              name: "",
                              sub: "",
                              bannerTitle: "",
                              bannerSubtitle: "",
                              icon: "GraduationCap",
                              badgeText: "",
                              badgeColor: "red",
                              bgColor: defaultBgPreset.key,
                              serial: courseFormSubSubjects.length + 1,
                              subCategories2: []
                            };
                            setCourseFormSubSubjects([...courseFormSubSubjects, newSub]);
                          }}
                          className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#FF6A00] font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer active:scale-95 shrink-0 border border-orange-200/80"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                          <span>সাব-সাবজেক্ট</span>
                        </button>
                      </div>

                      <div className="space-y-3.5 max-h-[680px] overflow-y-auto pr-1">
                        {courseFormSubSubjects.length === 0 ? (
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 text-center text-slate-400 text-xs font-semibold">
                            কোনো সাব-সাবজেক্ট যুক্ত করা হয়নি। প্রয়োজন হলে উপরের &apos;+ সাব-সাবজেক্ট&apos; বাটনে ক্লিক করুন।
                          </div>
                        ) : (
                          courseFormSubSubjects.map((subItem, sIdx) => (
                            <div key={subItem.id || sIdx} className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3 space-y-3">
                              {/* Header: Up/Down Serial Move + Index + Main Title + Delete */}
                              <div className="flex items-center gap-1.5">
                                <div className="flex flex-col gap-0.5 bg-white border border-slate-200 rounded-lg p-0.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={sIdx === 0}
                                    onClick={() => {
                                      if (sIdx === 0) return;
                                      const updated = [...courseFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx - 1];
                                      updated[sIdx - 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-orange-50 text-slate-600 hover:text-[#FF6A00] disabled:opacity-25 rounded cursor-pointer"
                                    title="উপরে তুলুন"
                                  >
                                    <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={sIdx === courseFormSubSubjects.length - 1}
                                    onClick={() => {
                                      if (sIdx === courseFormSubSubjects.length - 1) return;
                                      const updated = [...courseFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx + 1];
                                      updated[sIdx + 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-orange-50 text-slate-600 hover:text-[#FF6A00] disabled:opacity-25 rounded cursor-pointer"
                                    title="নিচে নামান"
                                  >
                                    <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                </div>

                                <span className="text-[10px] font-mono font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded-md border border-slate-200 shrink-0">
                                  #{sIdx + 1}
                                </span>

                                <input
                                  type="text"
                                  placeholder="মেইন টাইটেল (যেমন: ৫২ তম বিসিএস প্রস্তুতি)"
                                  value={subItem.name}
                                  onChange={(e) => {
                                    const updated = [...courseFormSubSubjects];
                                    updated[sIdx] = { ...updated[sIdx], name: e.target.value };
                                    setCourseFormSubSubjects(updated);
                                  }}
                                  className="flex-1 min-w-0 bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                                />

                                <button
                                  type="button"
                                  onClick={() => {
                                    requestDeleteConfirmation({
                                      title: "কোর্স সাব-সাবজেক্ট ডিলেট সতর্কবার্তা",
                                      itemName: subItem.name || `সাব-সাবজেক্ট #${sIdx + 1}`,
                                      message: `আপনি কি নিশ্চিত যে "${subItem.name || `সাব-সাবজেক্ট #${sIdx + 1}`}" ডিলেট করতে চান?`,
                                      onConfirm: () => {
                                        const updated = courseFormSubSubjects
                                          .filter((_, i) => i !== sIdx)
                                          .map((s, i) => ({ ...s, serial: i + 1 }));
                                        setCourseFormSubSubjects(updated);
                                      },
                                    });
                                  }}
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all shrink-0 cursor-pointer"
                                  title="সাব-সাবজেক্ট ডিলিট করুন"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Live Card Preview */}
                              <div className="bg-white/80 border border-slate-200/70 rounded-2xl p-2.5 flex flex-col gap-1.5">
                                <span className="text-[10px] font-extrabold text-slate-500 pl-0.5">
                                  লাইভ কার্ড প্রিভিউ:
                                </span>
                                <div className="max-w-[230px]">
                                  <CourseSubSubjectCard subItem={subItem} index={sIdx} preview />
                                </div>
                              </div>

                              {/* Banner Title & Banner Subtitle */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                    ব্যানার টাইটেল (উপরের সাদা লেখা)
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="যেমন: ৫২ তম"
                                    value={subItem.bannerTitle || ""}
                                    onChange={(e) => {
                                      const updated = [...courseFormSubSubjects];
                                      updated[sIdx] = { ...updated[sIdx], bannerTitle: e.target.value };
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                    ব্যানার সাব-টাইটেল (ছোট সাদা লেখা)
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="যেমন: বিসিএস প্রস্তুতি"
                                    value={subItem.bannerSubtitle ?? subItem.sub ?? ""}
                                    onChange={(e) => {
                                      const updated = [...courseFormSubSubjects];
                                      updated[sIdx] = {
                                        ...updated[sIdx],
                                        bannerSubtitle: e.target.value,
                                        sub: e.target.value,
                                      };
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
                                  />
                                </div>
                              </div>

                              {/* Badge Text + Quick Presets */}
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <label className="text-[10px] font-extrabold text-slate-500 pl-0.5">
                                    ব্যাজ টেক্সট (উপরের কোণায়)
                                  </label>
                                  {subItem.badgeText && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = [...courseFormSubSubjects];
                                        updated[sIdx] = { ...updated[sIdx], badgeText: "" };
                                        setCourseFormSubSubjects(updated);
                                      }}
                                      className="text-[10px] font-bold text-rose-500 hover:text-rose-600 cursor-pointer"
                                    >
                                      ব্যাজ মুছুন
                                    </button>
                                  )}
                                </div>
                                <input
                                  type="text"
                                  placeholder="যেমন: New Cycle, ফ্রি, HOT Topics"
                                  value={subItem.badgeText || ""}
                                  onChange={(e) => {
                                    const updated = [...courseFormSubSubjects];
                                    updated[sIdx] = { ...updated[sIdx], badgeText: e.target.value };
                                    setCourseFormSubSubjects(updated);
                                  }}
                                  className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                                />
                                <div className="flex flex-wrap gap-1">
                                  {SUB_SUBJECT_BADGE_QUICK_TEXTS.map((quickText) => (
                                    <button
                                      key={quickText}
                                      type="button"
                                      onClick={() => {
                                        const updated = [...courseFormSubSubjects];
                                        updated[sIdx] = { ...updated[sIdx], badgeText: quickText };
                                        setCourseFormSubSubjects(updated);
                                      }}
                                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                        subItem.badgeText === quickText
                                          ? "bg-slate-900 text-white border-slate-900"
                                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                                      }`}
                                    >
                                      {quickText}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Badge Color Picker (6 distinct colors) */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                  ব্যাজ কালার (৬টি অপশন)
                                </label>
                                <div className="grid grid-cols-6 gap-1.5">
                                  {SUB_SUBJECT_BADGE_PRESETS.map((badge) => {
                                    const isSelected = (subItem.badgeColor || "red") === badge.key;
                                    return (
                                      <button
                                        key={badge.key}
                                        type="button"
                                        onClick={() => {
                                          const updated = [...courseFormSubSubjects];
                                          updated[sIdx] = { ...updated[sIdx], badgeColor: badge.key };
                                          setCourseFormSubSubjects(updated);
                                        }}
                                        style={{ backgroundColor: badge.bg, color: badge.text }}
                                        className={`h-8 rounded-xl text-[9px] font-black transition-all cursor-pointer flex items-center justify-center shadow-2xs ${
                                          isSelected
                                            ? "ring-2 ring-offset-2 ring-slate-900 scale-[1.03]"
                                            : "opacity-80 hover:opacity-100"
                                        }`}
                                        title={badge.label}
                                      >
                                        {badge.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Banner Background Color Picker (4 distinct gradient colors) */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                  ব্যানার ব্যাকগ্রাউন্ড কালার (৪টি অপশন)
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                  {SUB_SUBJECT_BG_PRESETS.map((bg) => {
                                    const currentKey = resolveSubSubjectBgPreset(subItem.bgColor, sIdx).key;
                                    const isSelected = currentKey === bg.key;
                                    return (
                                      <button
                                        key={bg.key}
                                        type="button"
                                        onClick={() => {
                                          const updated = [...courseFormSubSubjects];
                                          updated[sIdx] = { ...updated[sIdx], bgColor: bg.key };
                                          setCourseFormSubSubjects(updated);
                                        }}
                                        style={{ background: bg.gradient }}
                                        className={`h-9 rounded-xl text-[10px] font-black text-white px-2 transition-all cursor-pointer flex items-center justify-center shadow-2xs ${
                                          isSelected
                                            ? "ring-2 ring-offset-2 ring-slate-900 scale-[1.02]"
                                            : "opacity-85 hover:opacity-100"
                                        }`}
                                      >
                                        {bg.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Icon Picker (used on left box & background watermark) */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                  আইকন সিলেক্ট (ব্যানারের বামে ও পেছনে হালকা দেখাবে)
                                </label>
                                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 bg-white border border-slate-200/80 rounded-xl p-2 max-h-[120px] overflow-y-auto">
                                  {SUB_SUBJECT_ICON_OPTIONS.map((opt) => {
                                    const isSelected = (subItem.icon || "GraduationCap") === opt.key;
                                    return (
                                      <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => {
                                          const updated = [...courseFormSubSubjects];
                                          updated[sIdx] = { ...updated[sIdx], icon: opt.key };
                                          setCourseFormSubSubjects(updated);
                                        }}
                                        title={opt.label}
                                        className={`h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer border ${
                                          isSelected
                                            ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-xs"
                                            : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-orange-50 hover:text-[#FF6A00]"
                                        }`}
                                      >
                                        {renderCourseSubIcon(opt.key, "w-4 h-4 stroke-[2.2px]")}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Level 3 Topics inside Course Sub-Subject */}
                              <div className="bg-white border border-slate-200/60 rounded-xl p-2 space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                                  <span>🏷️ লেভেল ৩ টপিকসমূহ (ঐচ্ছিক):</span>
                                  <span className="text-[#FF6A00] font-bold">
                                    {(subItem.subCategories2 || []).length}টি টপিক
                                  </span>
                                </div>

                                {(subItem.subCategories2 || []).length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {(subItem.subCategories2 || []).map((sub2, sub2Idx) => (
                                      <span
                                        key={sub2.id || sub2Idx}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-50 border border-orange-200 text-orange-900 rounded-lg text-[11px] font-bold"
                                      >
                                        <span>{sub2.name}</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            requestDeleteConfirmation({
                                              title: "টপিক ডিলেট সতর্কবার্তা",
                                              itemName: sub2.name,
                                              message: `আপনি কি নিশ্চিত যে "${sub2.name}" টপিকটি ডিলেট করতে চান?`,
                                              onConfirm: () => {
                                                const updated = JSON.parse(JSON.stringify(courseFormSubSubjects));
                                                if (updated[sIdx]?.subCategories2) {
                                                  updated[sIdx].subCategories2 = updated[sIdx].subCategories2.filter((_: any, i: number) => i !== sub2Idx);
                                                  setCourseFormSubSubjects(updated);
                                                }
                                              },
                                            });
                                          }}
                                          className="hover:text-rose-600 text-orange-400 p-0.5 cursor-pointer"
                                        >
                                          <X className="w-3 h-3 stroke-[3px]" />
                                        </button>
                                      </span>
                                    ))}
                                  </div>
                                )}

                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    id={`input_course_sub2_${sIdx}`}
                                    placeholder="নতুন টপিক লিখুন..."
                                    className="flex-1 min-w-0 bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        const input = e.currentTarget;
                                        if (input.value.trim()) {
                                          const updated = JSON.parse(JSON.stringify(courseFormSubSubjects));
                                          if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                          updated[sIdx].subCategories2!.push({
                                            id: `sub2_${Date.now()}_${Math.random()}`,
                                            name: input.value.trim(),
                                            serial: updated[sIdx].subCategories2!.length + 1
                                          });
                                          setCourseFormSubSubjects(updated);
                                          input.value = "";
                                        }
                                      }
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const input = document.getElementById(`input_course_sub2_${sIdx}`) as HTMLInputElement;
                                      if (input && input.value.trim()) {
                                        const updated = JSON.parse(JSON.stringify(courseFormSubSubjects));
                                        if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                        updated[sIdx].subCategories2!.push({
                                          id: `sub2_${Date.now()}_${Math.random()}`,
                                          name: input.value.trim(),
                                          serial: updated[sIdx].subCategories2!.length + 1
                                        });
                                        setCourseFormSubSubjects(updated);
                                        input.value = "";
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-[#FF6A00] hover:bg-orange-600 text-white font-bold text-[11px] rounded-lg transition-all cursor-pointer shrink-0"
                                  >
                                    + যোগ
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#FF6A00] hover:bg-orange-600 text-white font-extrabold py-3 rounded-2xl text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      <span>{editingCourseId ? "কোর্স আপডেট করুন" : "কোর্স সেভ করুন"}</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: List of All Courses */}
              <div className="lg:col-span-7 space-y-4">
                {/* Toggle Card for "সকল কোর্স দেখুন" Card on Home Screen */}
                <div className="bg-white border border-slate-100 rounded-[2rem] p-4 sm:p-5 shadow-sm flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Briefcase className="w-4 h-4 text-[#FF6A00] shrink-0" />
                      <h3 className="font-extrabold text-xs sm:text-sm text-slate-800">
                        হোমে &ldquo;সকল কোর্স দেখুন&rdquo; কার্ড দেখান
                      </h3>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          appSettings.showAllCoursesCard !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        {appSettings.showAllCoursesCard !== false ? "চালু" : "বন্ধ"}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500 leading-snug">
                      {appSettings.showAllCoursesCard !== false
                        ? "হোম স্ক্রিনে কোর্স গ্রিডের নিচে 'সকল কোর্স দেখুন' কার্ড শো করছে (জোড় কোর্সে সেন্টারে, বিজোড় কোর্সে ডান পাশে)।"
                        : "হোম স্ক্রিন থেকে 'সকল কোর্স দেখুন' কার্ড হাইড করা আছে, তাই জোড় কোর্সে নিচে কোনো ফাঁকা জায়গা থাকবে না।"}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={appSettings.showAllCoursesCard !== false}
                    onClick={() => {
                      const nextValue = !(appSettings.showAllCoursesCard !== false);
                      const newSettings = { ...appSettings, showAllCoursesCard: nextValue };
                      setAppSettings(newSettings);
                      saveAppSettingsToDb(newSettings);
                      triggerNotification(
                        "success",
                        nextValue
                          ? "'সকল কোর্স দেখুন' কার্ড হোম স্ক্রিনে চালু করা হয়েছে।"
                          : "'সকল কোর্স দেখুন' কার্ড হোম স্ক্রিন থেকে হাইড করা হয়েছে।"
                      );
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none ${
                      appSettings.showAllCoursesCard !== false ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                        appSettings.showAllCoursesCard !== false ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#FF6A00]" />
                      <h3 className="font-extrabold text-sm text-slate-800">
                        বিদ্যমান কোর্সসমূহ ({coursesList.length}টি)
                      </h3>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">
                      হোমে প্রদর্শনের সিরিয়াল অনুযায়ী সাজানো
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {coursesList.length === 0 ? (
                      <div className="text-center py-12 text-slate-400 text-xs font-semibold">
                        কোনো কোর্স যোগ করা হয়নি।
                      </div>
                    ) : (
                      coursesList.map((course, idx) => (
                        <div
                          key={course.id || idx}
                          className={`bg-slate-50/70 border ${
                            editingCourseId === course.id ? "border-[#FF6A00] ring-2 ring-[#FF6A00]/10" : "border-slate-100"
                          } hover:border-orange-200 rounded-2xl p-3.5 space-y-2.5 transition-all`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {/* Serial Move Controls */}
                              <div className="flex flex-col gap-0.5 shrink-0">
                                <button
                                  disabled={idx === 0}
                                  onClick={() => handleMoveCourseSerial(idx, "up")}
                                  className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                  title="উপরে সরান"
                                >
                                  <ArrowUp className="w-3.5 h-3.5 stroke-[2.5px]" />
                                </button>
                                <button
                                  disabled={idx === coursesList.length - 1}
                                  onClick={() => handleMoveCourseSerial(idx, "down")}
                                  className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                  title="নিচে সরান"
                                >
                                  <ArrowDown className="w-3.5 h-3.5 stroke-[2.5px]" />
                                </button>
                              </div>

                              {/* Course Icon & Details */}
                              <div className={`w-10 h-10 ${course.bg || "bg-orange-50"} rounded-xl flex items-center justify-center ${course.iconColor || "text-orange-600"} shrink-0`}>
                                {renderPrepIcon(course.icon, "w-5 h-5 stroke-[2.2px]")}
                              </div>

                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-xs text-slate-900 truncate">
                                    {course.name}
                                  </span>
                                  {(course.subSubjects || []).length > 0 && (
                                    <span className="text-[10px] font-black text-[#FF6A00] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200/80">
                                      {(course.subSubjects || []).length} টি সাব-সাবজেক্ট
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] font-medium text-slate-500 truncate">
                                  {course.title}
                                </p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleEditCourse(course)}
                                className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#FF6A00] font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>
                              <button
                                onClick={() => handleDeleteCourse(course.id, course.name)}
                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Sub-subjects reorderable pills directly inside Course Card */}
                          {(course.subSubjects || []).length > 0 && (
                            <div className="pt-2 border-t border-slate-200/60 space-y-1.5 pl-1">
                              <span className="text-[10px] font-extrabold text-slate-400 block">
                                সাব-সাবজেক্ট অর্ডার (উপরে/নিচে সাজান):
                              </span>
                              <div className="flex flex-col gap-1.5">
                                {course.subSubjects!.map((subItem, sIdx) => (
                                  <div
                                    key={subItem.id || sIdx}
                                    className="flex items-center justify-between gap-2 bg-white border border-slate-200/80 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-700"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="text-[10px] font-mono text-slate-400 shrink-0">#{sIdx + 1}</span>
                                      <span
                                        style={{ background: resolveSubSubjectBgPreset(subItem.bgColor, sIdx).gradient }}
                                        className="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0"
                                      >
                                        {renderCourseSubIcon(subItem.icon || "GraduationCap", "w-3 h-3 stroke-[2.2px]")}
                                      </span>
                                      <span className="truncate">{subItem.name}</span>
                                      {subItem.badgeText && (
                                        <span
                                          style={{
                                            backgroundColor: resolveSubSubjectBadgePreset(subItem.badgeColor).bg,
                                            color: resolveSubSubjectBadgePreset(subItem.badgeColor).text,
                                          }}
                                          className="text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0"
                                        >
                                          {subItem.badgeText}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      <button
                                        type="button"
                                        disabled={sIdx === 0}
                                        onClick={() => handleMoveCourseSubSubjectInList(idx, sIdx, "up")}
                                        className="p-1 hover:bg-orange-50 text-slate-600 hover:text-[#FF6A00] disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="উপরে তুলুন"
                                      >
                                        <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={sIdx === course.subSubjects!.length - 1}
                                        onClick={() => handleMoveCourseSubSubjectInList(idx, sIdx, "down")}
                                        className="p-1 hover:bg-orange-50 text-slate-600 hover:text-[#FF6A00] disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="নিচে নামান"
                                      >
                                        <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW G: PREPARATION HUB & SUB-CATEGORIES MANAGEMENT       */}
          {/* ========================================================= */}
          {activeTab === "prep_hub" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Add/Edit Prep Subject & Multi-Level Sub-Categories Form */}
              <div className="lg:col-span-6 space-y-6">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                        <BookOpen className="w-4 h-4 stroke-[2.5px]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                          {editingPrepId ? "প্রিপারেশন সাবজেক্ট এডিট করুন" : "নতুন প্রিপারেশন সাবজেক্ট যোগ করুন"}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold">
                          {editingPrepId ? "সাবজেক্ট ও সাব-ক্যাটাগরি আপডেট করুন" : "হোম পেজে Preparation Hub এ দেখাবে"}
                        </p>
                      </div>
                    </div>
                    {editingPrepId && (
                      <button
                        onClick={handleCancelPrepEdit}
                        className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSavePrep} className="space-y-4">
                    {/* Serial Order & ID */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          সিরিয়াল (Serial) *
                        </label>
                        <input 
                          type="number"
                          min={1}
                          value={prepFormSerial}
                          onChange={(e) => setPrepFormSerial(parseInt(e.target.value) || 1)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          সাবজেক্ট আইডি (ID)
                        </label>
                        <input 
                          type="text"
                          placeholder="যেমন: prep_bangla"
                          value={prepFormId}
                          onChange={(e) => setPrepFormId(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Single Subject Name Field */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        সাবজেক্টের নাম (Subject Name) *
                      </label>
                      <input 
                        type="text"
                        placeholder="যেমন: বাংলা, English, সাধারণ জ্ঞান ইত্যাদি"
                        value={prepFormName}
                        onChange={(e) => {
                          setPrepFormName(e.target.value);
                          setPrepFormBnName(e.target.value);
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800"
                        required
                      />
                    </div>

                    {/* Sub-title */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ছোট বিবরণ / সাব-টাইটেল (Sub-title)
                      </label>
                      <input 
                        type="text"
                        placeholder="যেমন: সাহিত্য ও ব্যাকরণ"
                        value={prepFormSub}
                        onChange={(e) => setPrepFormSub(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-800"
                      />
                    </div>

                    {/* Icon & Theme Color Selection */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          আইকন (Icon) *
                        </label>
                        <select
                          value={prepFormIcon}
                          onChange={(e) => setPrepFormIcon(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <option value="BookOpen">📖 BookOpen (Open Book)</option>
                          <option value="Book">📘 Book (Closed Book)</option>
                          <option value="Laptop">💻 Laptop (Computer)</option>
                          <option value="Monitor">🖥️ Monitor (Computer)</option>
                          <option value="FlaskConical">🧪 Flask (Science)</option>
                          <option value="Atom">⚛️ Atom (Science)</option>
                          <option value="Calculator">🧮 Calculator</option>
                          <option value="Globe">🌐 Globe</option>
                          <option value="GraduationCap">🎓 GraduationCap</option>
                          <option value="FileText">📄 FileText</option>
                          <option value="Briefcase">💼 Briefcase</option>
                          <option value="Users">👥 Users</option>
                          <option value="ShieldCheck">🛡️ Shield</option>
                          <option value="Zap">⚡ Zap</option>
                          <option value="Award">🏆 Award</option>
                          <option value="Flame">🔥 Flame</option>
                          <option value="Sparkles">✨ Sparkles</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          ব্যাকগ্রাউন্ড কালার
                        </label>
                        <select
                          value={prepFormBg}
                          onChange={(e) => setPrepFormBg(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <option value="bg-[#FFF1E6]">Orange Tint</option>
                          <option value="bg-[#E6F0FA]">Blue Tint</option>
                          <option value="bg-[#EBF7EE]">Green Tint</option>
                          <option value="bg-[#F3E8FF]">Purple Tint</option>
                          <option value="bg-[#FCE7F3]">Rose Tint</option>
                          <option value="bg-[#FEF3C7]">Amber Tint</option>
                          <option value="bg-[#DCFCE7]">Emerald Tint</option>
                          <option value="bg-[#E0F2FE]">Sky Tint</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          আইকন কালার
                        </label>
                        <select
                          value={prepFormText}
                          onChange={(e) => setPrepFormText(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <option value="text-orange-600">Orange</option>
                          <option value="text-blue-600">Blue</option>
                          <option value="text-green-600">Green</option>
                          <option value="text-purple-600">Purple</option>
                          <option value="text-rose-600">Rose</option>
                          <option value="text-amber-600">Amber</option>
                          <option value="text-emerald-600">Emerald</option>
                          <option value="text-sky-600">Sky</option>
                        </select>
                      </div>
                    </div>

                    {/* MULTI-LEVEL SUB-CATEGORY EDITOR (Level 2 & Level 3) */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-purple-600" />
                            <span>সাব-ক্যাটাগরি ও সাব-টপিকসমূহ (Level 2 & Level 3)</span>
                          </h4>
                          <p className="text-[10px] text-slate-400 font-bold">
                            লেভেল ২: সাব-ক্যাটাগরি, লেভেল ৩: সাব-ক্যাটাগরি ২ (যেমন: ধ্বনি ও বর্ণ)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newSub: SubCategoryItem = {
                              id: `sub_${Date.now()}`,
                              name: "নতুন সাব-ক্যাটাগরি",
                              sub: "সংক্ষিপ্ত তথ্য",
                              serial: prepFormSubSubjects.length + 1,
                              subCategories2: []
                            };
                            setPrepFormSubSubjects([...prepFormSubSubjects, newSub]);
                          }}
                          className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer active:scale-95 shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                          <span>+ সাব-ক্যাটাগরি</span>
                        </button>
                      </div>

                      {/* List of Level 2 Sub-Categories */}
                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                        {prepFormSubSubjects.length === 0 ? (
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 text-center text-slate-400 text-xs">
                            কোনো সাব-ক্যাটাগরি যুক্ত হয়নি। '+ সাব-ক্যাটাগরি' বাটনে ক্লিক করে যোগ করুন।
                          </div>
                        ) : (
                          prepFormSubSubjects.map((subItem, sIdx) => (
                            <div key={subItem.id || sIdx} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-3">
                              {/* Level 2 Sub-Category Header & Controls */}
                              <div className="flex items-center gap-1.5">
                                <div className="flex flex-col gap-0.5 bg-white border border-slate-200 rounded-lg p-0.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={sIdx === 0}
                                    onClick={() => {
                                      if (sIdx === 0) return;
                                      const updated = [...prepFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx - 1];
                                      updated[sIdx - 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setPrepFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded cursor-pointer"
                                    title="উপরে তুলুন"
                                  >
                                    <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={sIdx === prepFormSubSubjects.length - 1}
                                    onClick={() => {
                                      if (sIdx === prepFormSubSubjects.length - 1) return;
                                      const updated = [...prepFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx + 1];
                                      updated[sIdx + 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setPrepFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded cursor-pointer"
                                    title="নিচে নামান"
                                  >
                                    <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                </div>
                                <span className="text-[10px] font-mono font-bold text-slate-400 bg-white px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                                  Level 2 #{sIdx + 1}
                                </span>
                                <input 
                                  type="text"
                                  placeholder="সাব-ক্যাটাগরির নাম (e.g. Bangla 1st Paper)"
                                  value={subItem.name}
                                  onChange={(e) => {
                                    const updated = [...prepFormSubSubjects];
                                    updated[sIdx].name = e.target.value;
                                    setPrepFormSubSubjects(updated);
                                  }}
                                  className="flex-1 min-w-0 bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    requestDeleteConfirmation({
                                      title: "সাব-ক্যাটাগরি ডিলেট সতর্কবার্তা",
                                      itemName: subItem.name || `Level 2 #${sIdx + 1}`,
                                      message: `আপনি কি নিশ্চিত যে "${subItem.name || `Level 2 #${sIdx + 1}`}" সাব-ক্যাটাগরিটি ডিলেট করতে চান?`,
                                      onConfirm: () => {
                                        const updated = prepFormSubSubjects
                                          .filter((_, i) => i !== sIdx)
                                          .map((s, i) => ({ ...s, serial: i + 1 }));
                                        setPrepFormSubSubjects(updated);
                                        if (editingPrepId) setHasUnsavedPrepChanges(true);
                                      },
                                    });
                                  }}
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all shrink-0 cursor-pointer"
                                  title="মুছে ফেলুন"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Level 2 Sub-text */}
                              <input 
                                type="text"
                                placeholder="বিবরণ / সাব-টাইটেল (e.g. বাংলা সাহিত্য)"
                                value={subItem.sub || ""}
                                onChange={(e) => {
                                  const updated = [...prepFormSubSubjects];
                                  updated[sIdx].sub = e.target.value;
                                  setPrepFormSubSubjects(updated);
                                }}
                                className="w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3 py-1.5 text-xs text-slate-600"
                              />

                              {/* Level 3 Sub-Categories 2 (Sub-sub-categories) Manager */}
                              <div className="bg-white border border-slate-200/60 rounded-xl p-2.5 space-y-2">
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                  <span>🏷️ সাব-ক্যাটাগরি ২ / টপিকসমূহ (Level 3 Topics):</span>
                                  <span className="text-[10px] text-purple-600 font-bold">
                                    {(subItem.subCategories2 || []).length}টি টপিক
                                  </span>
                                </div>

                                {/* Tags list for Level 3 */}
                                <div className="flex flex-wrap gap-1.5">
                                  {(subItem.subCategories2 || []).map((sub2, sub2Idx) => (
                                    <span 
                                      key={sub2.id || sub2Idx}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 border border-purple-200 text-purple-800 rounded-lg text-xs font-bold"
                                    >
                                      <span>{sub2.name}</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          requestDeleteConfirmation({
                                            title: "সাব-টপিক ডিলেট সতর্কবার্তা",
                                            itemName: sub2.name,
                                            message: `আপনি কি নিশ্চিত যে "${sub2.name}" টপিকটি ডিলেট করতে চান?`,
                                            onConfirm: () => {
                                              const updated = JSON.parse(JSON.stringify(prepFormSubSubjects));
                                              if (updated[sIdx]?.subCategories2) {
                                                updated[sIdx].subCategories2 = updated[sIdx].subCategories2.filter((_: any, i: number) => i !== sub2Idx);
                                                setPrepFormSubSubjects(updated);
                                                if (editingPrepId) setHasUnsavedPrepChanges(true);
                                              }
                                            },
                                          });
                                        }}
                                        className="hover:text-rose-600 text-purple-400 p-0.5 cursor-pointer"
                                      >
                                        <X className="w-3 h-3 stroke-[3px]" />
                                      </button>
                                    </span>
                                  ))}
                                </div>

                                {/* Add Level 3 item form */}
                                <div className="flex items-center gap-2 pt-1">
                                  <input 
                                    type="text"
                                    id={`input_sub2_${sIdx}`}
                                    placeholder="নতুন টপিক যোগ করুন (যেমন: ধ্বনি ও বর্ণ)"
                                    className="flex-1 bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-lg px-2.5 py-1 text-xs text-slate-800"
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const input = e.currentTarget;
                                        if (input.value.trim()) {
                                          const updated = JSON.parse(JSON.stringify(prepFormSubSubjects));
                                          if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                          updated[sIdx].subCategories2!.push({
                                            id: `sub2_${Date.now()}_${Math.random()}`,
                                            name: input.value.trim(),
                                            serial: updated[sIdx].subCategories2!.length + 1
                                          });
                                          setPrepFormSubSubjects(updated);
                                          input.value = "";
                                        }
                                      }
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const input = document.getElementById(`input_sub2_${sIdx}`) as HTMLInputElement;
                                      if (input && input.value.trim()) {
                                        const updated = JSON.parse(JSON.stringify(prepFormSubSubjects));
                                        if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                        updated[sIdx].subCategories2!.push({
                                          id: `sub2_${Date.now()}_${Math.random()}`,
                                          name: input.value.trim(),
                                          serial: updated[sIdx].subCategories2!.length + 1
                                        });
                                        setPrepFormSubSubjects(updated);
                                        input.value = "";
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
                                  >
                                    + যোগ করুন
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {editingPrepId && hasUnsavedPrepChanges && (
                      <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3 py-2 text-[11px] font-bold">
                        সাব-সাবজেক্ট পরিবর্তন করা হয়েছে — স্থায়ীভাবে সেভ করতে নিচের &quot;প্রিপারেশন সাবজেক্ট আপডেট করুন&quot; বাটনে ক্লিক করুন।
                      </div>
                    )}

                    {/* Submit Button */}
                    <button
                      type="submit"
                      className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs sm:text-sm rounded-2xl active:scale-95 transition-all shadow-md shadow-purple-500/20 cursor-pointer flex items-center justify-center gap-2 mt-2"
                    >
                      <Check className="w-4 h-4 stroke-[3px]" />
                      <span>{editingPrepId ? "প্রিপারেশন সাবজেক্ট আপডেট করুন" : "সাবজেক্ট সার্ভারে সেভ করুন"}</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Prep Subjects List & Re-ordering */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      প্রিপারেশন সাবজেক্টস ({prepSubjectsList.length})
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400">
                      সিরিয়াল অর্ডার কন্ট্রোল
                    </span>
                  </div>

                  <div className="space-y-3">
                    {prepSubjectsList.length === 0 ? (
                      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs">
                        কোনো প্রিপারেশন সাবজেক্ট নেই। বামপাশের ফর্ম থেকে যুক্ত করুন।
                      </div>
                    ) : (
                      prepSubjectsList.map((prep, idx) => {
                        const totalSub2Count = (prep.subSubjects || []).reduce((acc, sub) => acc + (sub.subCategories2?.length || 0), 0);
                        return (
                          <div 
                            key={prep.id}
                            className={`bg-white border ${
                              editingPrepId === prep.id ? "border-purple-600 ring-2 ring-purple-600/10" : "border-slate-100"
                            } rounded-2xl p-3.5 shadow-xs hover:shadow-md transition-all space-y-2.5`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                {/* Serial re-ordering controls */}
                                <div className="flex flex-col items-center justify-center gap-0.5 bg-slate-50 border border-slate-100 rounded-xl p-1 shrink-0">
                                  <button
                                    onClick={() => handleMovePrepSerial(idx, "up")}
                                    disabled={idx === 0}
                                    className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                    title="উপরে সরান"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5 stroke-[2.5px]" />
                                  </button>
                                  <span className="text-[10px] font-mono font-black text-slate-700">
                                    #{prep.serial || idx + 1}
                                  </span>
                                  <button
                                    onClick={() => handleMovePrepSerial(idx, "down")}
                                    disabled={idx === prepSubjectsList.length - 1}
                                    className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                    title="নিচে সরান"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5 stroke-[2.5px]" />
                                  </button>
                                </div>

                                {/* Subject Icon & Title */}
                                <div className={`w-10 h-10 ${prep.bg || "bg-purple-50"} rounded-xl flex items-center justify-center ${prep.text || "text-purple-600"} shrink-0 font-extrabold`}>
                                  {renderPrepIcon(prep.icon, "w-5 h-5 stroke-[2.2px]")}
                                </div>

                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-extrabold text-xs text-slate-900">
                                      {prep.bnName && prep.bnName !== prep.name ? `${prep.bnName} (${prep.name})` : (prep.name || prep.bnName)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                                    <span>Level 2: {(prep.subSubjects || []).length}টি</span>
                                    <span>•</span>
                                    <span>Level 3: {totalSub2Count}টি টপিক</span>
                                  </div>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => handleEditPrep(prep)}
                                  className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>এডিট</span>
                                </button>
                                <button
                                  onClick={() => handleDeletePrep(prep.id, prep.bnName)}
                                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Sub-subjects reorder list */}
                            {(prep.subSubjects || []).length > 0 && (
                              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                                {prep.subSubjects!.map((subItem, sIdx) => (
                                  <div
                                    key={subItem.id || sIdx}
                                    className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-700"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="text-[10px] font-mono text-slate-400 shrink-0">#{sIdx + 1}</span>
                                      <span className="truncate">{subItem.name}</span>
                                    </div>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      <button
                                        type="button"
                                        disabled={sIdx === 0}
                                        onClick={() => handleMovePrepSubSubjectInList(idx, sIdx, "up")}
                                        className="p-1 hover:bg-white text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="উপরে তুলুন"
                                      >
                                        <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={sIdx === prep.subSubjects!.length - 1}
                                        onClick={() => handleMovePrepSubSubjectInList(idx, sIdx, "down")}
                                        className="p-1 hover:bg-white text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="নিচে নামান"
                                      >
                                        <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeletePrepSubSubjectInList(idx, sIdx)}
                                        className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg cursor-pointer ml-0.5"
                                        title="সাব-সাবজেক্ট ডিলিট করুন"
                                      >
                                        <Trash2 className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
              </div>

              {/* ========================================================= */}
              {/* 2. ADD / EDIT PREPARATION HUB QUESTION PAPER              */}
              {/* ========================================================= */}
              <div ref={prepBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-5 scroll-mt-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        {prepPaperEditingId ? "প্রিপারেশন হাবের প্রশ্নপত্র এডিট করুন" : "প্রিপারেশন হাবে নতুন প্রশ্নপত্র তৈরি করুন"}
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400">
                        এখানে তৈরি প্রশ্নপত্র লাইভ/আসন্ন/আর্কাইভ এক্সাম লিস্টে দেখাবে না — শুধুমাত্র প্রিপারেশন হাবের ভেতরে থাকবে (কোনো তারিখ বা সময়সূচির প্রয়োজন নেই)।
                      </p>
                    </div>
                  </div>

                  {prepPaperEditingId && (
                    <button
                      type="button"
                      onClick={resetPrepPaperForm}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      বাতিল করুন
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePrepPaper} className="space-y-5">
                  {/* Title & Topic */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ১. প্রশ্নপত্রের শিরোনাম (Title) *
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: বাংলা ব্যাকরণ — ধ্বনি ও বর্ণ টেস্ট ০১"
                        value={prepPaperTitle}
                        onChange={(e) => setPrepPaperTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ২. টপিক / বিবরণ (ঐচ্ছিক)
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: ধ্বনি ও বর্ণ, সন্ধি, সমাস ইত্যাদি"
                        value={prepPaperTopic}
                        onChange={(e) => setPrepPaperTopic(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Prep Subject & Sub-Subject */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ৩. প্রিপারেশন সাবজেক্ট (Prep Subject) *
                      </label>
                      <select
                        value={paperPrepSubjectId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPaperPrepSubjectId(val);
                          const list = getAdminSubOptions("prep_hub", val);
                          setPaperPrepSubSubject(list.length > 0 ? list[0].id : "");
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 cursor-pointer"
                        required
                      >
                        {prepSubjectsList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.bnName || s.name} {s.sub ? `(${s.sub})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    {(() => {
                      const list = getAdminSubOptions("prep_hub", paperPrepSubjectId);
                      const hasSubs = list.length > 0;
                      return (
                        <div className="space-y-1.5">
                          <label className={`text-[11px] font-extrabold uppercase block pl-1 ${hasSubs ? "text-[#FF6A00]" : "text-slate-400"}`}>
                            ৩.১ সাব-সাবজেক্ট / পেপার (Sub-Subject) {hasSubs ? "*" : "(প্রযোজ্য নয়)"}
                          </label>
                          <select
                            value={hasSubs ? paperPrepSubSubject : ""}
                            disabled={!hasSubs}
                            onChange={(e) => setPaperPrepSubSubject(e.target.value)}
                            className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all ${
                              hasSubs
                                ? "bg-orange-50/50 border border-orange-200/90 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 text-slate-800 cursor-pointer"
                                : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                            }`}
                            required={hasSubs}
                          >
                            {hasSubs ? (
                              list.map((s) => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                              ))
                            ) : (
                              <option value="">কোনো সাব-সাবজেক্ট নেই (সরাসরি যুক্ত হবে)</option>
                            )}
                          </select>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Bulk JSON Import Drawer */}
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-[#FF6A00]" />
                        <span className="text-xs font-black text-slate-800">
                          ৪. প্রশ্ন যুক্ত করার দ্রুত মাধ্যম (JSON ফাইল / পেস্ট অথবা সার্ভার ব্যাংক)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrepPaperBulkJsonOpen(!prepPaperBulkJsonOpen)}
                        className="px-3 py-1.5 bg-white hover:bg-orange-50 border border-orange-200 text-[#FF6A00] rounded-xl text-xs font-black transition-all cursor-pointer"
                      >
                        {prepPaperBulkJsonOpen ? "JSON বক্স বন্ধ করুন" : "📥 JSON দিয়ে একসাথে প্রশ্ন যোগ করুন"}
                      </button>
                    </div>

                    {prepPaperBulkJsonOpen && (
                      <div className="space-y-3 pt-2 border-t border-slate-200">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-500">
                            ফরম্যাট: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">[{"{ question, options: [...], correctIndex: 0, explanation, subject }"}]</code>
                          </span>
                          <label className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-black cursor-pointer inline-flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>.JSON ফাইল আপলোড</span>
                            <input
                              type="file"
                              accept=".json,application/json"
                              className="hidden"
                              onChange={(ev) => {
                                const file = ev.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  const content = String(reader.result || "");
                                  setPrepPaperBulkJsonText(content);
                                  handlePrepPaperBulkJsonImport(content);
                                };
                                reader.readAsText(file);
                                ev.target.value = "";
                              }}
                            />
                          </label>
                        </div>

                        <textarea
                          rows={5}
                          value={prepPaperBulkJsonText}
                          onChange={(e) => setPrepPaperBulkJsonText(e.target.value)}
                          placeholder='[{"question":"বাংলাদেশের রাজধানী কোনটি?","options":["ঢাকা","খুলনা","সিলেট","রাজশাহী"],"correctIndex":0,"explanation":"ঢাকা বাংলাদেশের রাজধানী।"}]'
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none"
                        />

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handlePrepPaperBulkJsonImport(prepPaperBulkJsonText)}
                            className="px-4 py-2 bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs rounded-xl cursor-pointer"
                          >
                            JSON প্রশ্নগুলো যুক্ত করুন
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Question Picker */}
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-[#FF6A00]" />
                        <span>৫. এমসিকিউ ভান্ডার থেকে প্রশ্ন সার্চ ও যোগ করুন:</span>
                      </h4>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {[10, 20, 50, 100, 200].map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setPrepPaperTargetCount(cnt)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                              prepPaperTargetCount === cnt
                                ? "bg-slate-800 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {cnt} টি
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount)}
                          disabled={prepPaperLoadingQuestions}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${prepPaperLoadingQuestions ? "animate-spin" : ""}`} />
                          <span>{prepPaperLoadingQuestions ? "লোড হচ্ছে..." : "🔍 প্রশ্ন লোড করুন"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handlePrepPaperAutoFill}
                          disabled={prepPaperLoadingQuestions}
                          className="px-3 py-2 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6A00] font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Auto Fill</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pl-0.5">
                        <span>সাবজেক্ট ফিল্টার (একাধিক সাবজেক্ট সিলেক্ট করা যাবে):</span>
                        <span className="text-[#FF6A00] font-extrabold">
                          {prepPaperSearchSubjects.length === 0 || prepPaperSearchSubjects.includes("All")
                            ? "সকল বিষয় (All)"
                            : `সিলেক্টেড: ${prepPaperSearchSubjects.length} টি বিষয়`}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200/80 rounded-2xl max-h-32 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => togglePrepPaperSearchSubject("All")}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer ${
                            prepPaperSearchSubjects.length === 0 || prepPaperSearchSubjects.includes("All")
                              ? "bg-purple-600 text-white shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          🌐 সকল বিষয় (All)
                        </button>

                        {SUBJECTS.filter((s) => s !== "BCS Health Question").map((s) => {
                          const isSelected = !prepPaperSearchSubjects.includes("All") && prepPaperSearchSubjects.includes(s);
                          return (
                            <button
                              type="button"
                              key={s}
                              onClick={() => togglePrepPaperSearchSubject(s)}
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? "bg-[#FF6A00] text-white shadow-2xs"
                                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              <span>{s}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="প্রশ্ন, গণিত সমীকরণ বা কীওয়ার্ড দিয়ে সার্চ করুন..."
                      value={prepPaperSearchQuery}
                      onChange={(e) => setPrepPaperSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#FF6A00]"
                    />

                    {prepPaperHasFetched && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-orange-50/70 border border-orange-200/80 rounded-xl">
                          <span className="text-xs font-extrabold text-slate-800">
                            লোডকৃত প্রশ্ন: <strong className="text-[#FF6A00]">{prepPaperAvailableQuestions.length}</strong> টি
                          </span>
                          <button
                            type="button"
                            onClick={handlePrepPaperSelectAllAvailable}
                            disabled={prepPaperAvailableQuestions.length === 0}
                            className="px-3 py-1.5 bg-[#FF6A00] hover:bg-orange-600 disabled:bg-slate-200 text-white font-black text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>সিলেক্ট অল (সব যোগ করুন)</span>
                          </button>
                        </div>

                        <div className="max-h-64 overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50 p-2 space-y-1.5">
                          {prepPaperAvailableQuestions.length === 0 ? (
                            <div className="p-4 text-center text-xs font-bold text-slate-400">
                              কোনো প্রশ্ন পাওয়া যায়নি।
                            </div>
                          ) : (
                            prepPaperAvailableQuestions.map((q, idx) => {
                              const isAdded = prepPaperQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === q.question);
                              const rawQSub = q.subject || q.subjectName || "General";
                              return (
                                <div key={q.id || idx} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-2xs">
                                  <div className="text-xs text-slate-800 font-semibold flex-1 flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-extrabold text-[#FF6A00] bg-orange-50 px-1.5 py-0.5 rounded shrink-0">
                                      {rawQSub}
                                    </span>
                                    <div className="space-y-1">
                                      <MathRenderer content={q.question || q.questionText} />
                                      <QuestionMedia media={q.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleAddQuestionToPrepPaper(q)}
                                    disabled={isAdded}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 cursor-pointer ${
                                      isAdded
                                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    }`}
                                  >
                                    {isAdded ? "যুক্ত আছে ✓" : "+ যোগ করুন"}
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selected Questions Preview */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>৬. প্রশ্নপত্রে যুক্ত প্রশ্নসমূহ ({toBanglaDigits(prepPaperQuestions.length)} টি):</span>
                      </h4>
                      {prepPaperQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            requestDeleteConfirmation({
                              title: "সব প্রশ্ন পরিষ্কার করার সতর্কবার্তা",
                              itemName: `${toBanglaDigits(prepPaperQuestions.length)} টি যুক্ত প্রশ্ন`,
                              message: "আপনি কি নিশ্চিত যে প্রশ্নপত্র থেকে যুক্ত করা সবগুলো প্রশ্ন একসাথে মুছে ফেলতে চান?",
                              confirmLabel: "হ্যাঁ, সব মুছুন",
                              onConfirm: () => setPrepPaperQuestions([]),
                            });
                          }}
                          className="text-[11px] font-extrabold text-rose-600 hover:underline cursor-pointer"
                        >
                          সব প্রশ্ন পরিষ্কার করুন
                        </button>
                      )}
                    </div>

                    {prepPaperLoadingQuestions && prepPaperQuestions.length === 0 ? (
                      <div className="p-6 border-2 border-dashed border-orange-200 bg-orange-50/40 rounded-2xl text-center text-xs font-bold text-[#FF6A00] flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>প্রশ্নসমূহ লোড হচ্ছে...</span>
                      </div>
                    ) : prepPaperQuestions.length === 0 ? (
                      <div className="p-5 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs font-bold text-slate-400">
                        এখনো কোনো প্রশ্ন যুক্ত হয়নি। উপরের JSON ইমপোর্ট অথবা এমসিকিউ ভান্ডার থেকে প্রশ্ন যোগ করুন।
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {prepPaperQuestions.map((pq, idx) => (
                          <div key={idx} className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3">
                            <div className="text-xs text-slate-800 font-bold flex items-center gap-2 min-w-0">
                              <span className="w-6 h-6 bg-orange-100 text-[#FF6A00] rounded-full flex items-center justify-center text-[10px] font-black shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0 truncate space-y-1">
                                <MathRenderer content={pq.question || pq.questionText} />
                                <QuestionMedia media={pq.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const preview = String(pq.question || pq.questionText || "").replace(/<[^>]+>/g, "").slice(0, 70);
                                requestDeleteConfirmation({
                                  title: "প্রশ্ন সরানোর সতর্কবার্তা",
                                  itemName: preview ? `#${idx + 1}: ${preview}` : `প্রশ্ন #${idx + 1}`,
                                  message: "আপনি কি নিশ্চিত যে এই প্রশ্নটি প্রশ্নপত্রের তালিকা থেকে সরিয়ে ফেলতে চান?",
                                  confirmLabel: "হ্যাঁ, সরান",
                                  onConfirm: () => setPrepPaperQuestions((prev) => prev.filter((_, i) => i !== idx)),
                                });
                              }}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg shrink-0 cursor-pointer"
                              title="সরান"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={prepPaperSaving}
                      className="bg-[#FF6A00] hover:bg-orange-600 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-orange-500/20 cursor-pointer flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>
                        {prepPaperSaving
                          ? "সংরক্ষণ হচ্ছে..."
                          : prepPaperEditingId
                          ? "প্রশ্নপত্র আপডেট করুন"
                          : "প্রিপারেশন হাবে যুক্ত করুন"}
                      </span>
                    </button>
                  </div>
                </form>
              </div>

              {/* ========================================================= */}
              {/* 3. SAVED PREPARATION HUB PAPERS LIST                      */}
              {/* ========================================================= */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#FF6A00]" />
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      প্রিপারেশন হাবের সংরক্ষিত প্রশ্নপত্র ({toBanglaDigits(prepHubPapers.length)} টি)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={async () => {
                        setPrepPaperSyncing(true);
                        try {
                          const [refreshed, counts] = await Promise.all([
                            fetchExamPapersFromDb(true),
                            fetchExamParticipantCountsFromDb(true),
                          ]);
                          setExamPapers(refreshed);
                          if (counts) setExamParticipantCounts(counts);
                          triggerNotification("success", "✅ সার্ভার থেকে প্রিপারেশন হাব প্রশ্নপত্র সিঙ্ক সম্পন্ন হয়েছে!");
                        } catch {
                          triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
                        } finally {
                          setPrepPaperSyncing(false);
                        }
                      }}
                      disabled={prepPaperSyncing}
                      className="px-3 py-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6A00] text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${prepPaperSyncing ? "animate-spin" : ""}`} />
                      <span>{prepPaperSyncing ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
                    </button>

                    <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      {[20, 50, 100].map((lim) => (
                        <button
                          key={lim}
                          type="button"
                          onClick={() => setPrepPaperDisplayLimit(lim)}
                          className={`px-2 py-1 text-xs font-black rounded-lg cursor-pointer ${
                            prepPaperDisplayLimit === lim ? "bg-[#FF6A00] text-white" : "text-slate-600 hover:bg-slate-200/60"
                          }`}
                        >
                          {lim}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Filter Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
                  <select
                    value={prepPaperFilterSubject}
                    onChange={(e) => {
                      setPrepPaperFilterSubject(e.target.value);
                      setPrepPaperFilterSub("all");
                    }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6A00] cursor-pointer"
                  >
                    <option value="all">সকল সাবজেক্ট ({prepHubPapers.length} টি)</option>
                    {prepSubjectsList.map((s) => (
                      <option key={s.id} value={s.id}>{s.bnName || s.name}</option>
                    ))}
                  </select>

                  <select
                    value={prepPaperFilterSub}
                    onChange={(e) => setPrepPaperFilterSub(e.target.value)}
                    disabled={prepPaperFilterSubject === "all"}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6A00] cursor-pointer disabled:opacity-50"
                  >
                    <option value="all">সকল সাব-সাবজেক্ট</option>
                    {prepPaperFilterSubject !== "all" &&
                      getAdminSubOptions("prep_hub", prepPaperFilterSubject).map((sub) => (
                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                      ))}
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={prepPaperSearchText}
                      onChange={(e) => setPrepPaperSearchText(e.target.value)}
                      placeholder="শিরোনাম বা টপিক দিয়ে খুঁজুন..."
                      className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#FF6A00]"
                    />
                    {prepPaperSearchText && (
                      <button
                        type="button"
                        onClick={() => setPrepPaperSearchText("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sorted List (Question Bank style — no Live/Upcoming/Archive, no date) */}
                {(() => {
                  const filteredPrep = prepHubPapers.filter((p) => {
                    if (prepPaperFilterSubject !== "all") {
                      const matchedSubject = prepSubjectsList.find((s) => s.id === prepPaperFilterSubject);
                      const validKeys = new Set(
                        [
                          prepPaperFilterSubject.toLowerCase(),
                          matchedSubject?.name?.toLowerCase(),
                          matchedSubject?.bnName?.toLowerCase()
                        ].filter(Boolean) as string[]
                      );
                      if (!validKeys.has((p.course || "").trim().toLowerCase())) return false;
                    }
                    if (prepPaperFilterSub !== "all") {
                      const subLow = prepPaperFilterSub.trim().toLowerCase();
                      const pSub = (p.subSubject || p.subject || "").trim().toLowerCase();
                      if (!pSub.includes(subLow) && pSub !== subLow) return false;
                    }
                    if (prepPaperSearchText.trim()) {
                      const q = prepPaperSearchText.trim().toLowerCase();
                      const matchTitle = (p.title || "").toLowerCase().includes(q);
                      const matchTopic = (p.topic || "").toLowerCase().includes(q);
                      const matchSub = (p.subSubject || "").toLowerCase().includes(q);
                      if (!matchTitle && !matchTopic && !matchSub) return false;
                    }
                    return true;
                  });

                  const visiblePrep = filteredPrep.slice(0, prepPaperDisplayLimit);

                  if (visiblePrep.length === 0) {
                    return (
                      <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                        প্রিপারেশন হাবে এখনো কোনো প্রশ্নপত্র যুক্ত হয়নি। উপরের ফর্ম থেকে যুক্ত করুন।
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {visiblePrep.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        const resolvedParentLabel =
                          prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.bnName ||
                          prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.name ||
                          paper.course;
                        const rawSub = (paper.subSubject || "").trim();
                        const resolvedSubObj = rawSub
                          ? getAdminSubOptions("prep_hub", resolveAdminCourseId("prep_hub", paper.course)).find(
                              (o) => o.id.toLowerCase() === rawSub.toLowerCase() || o.name.toLowerCase() === rawSub.toLowerCase()
                            )
                          : undefined;
                        const subLabel = resolvedSubObj?.name || rawSub;

                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleViewExamPaperDetails(paper)}
                            className="p-4 bg-slate-50/80 border border-slate-200/80 hover:border-orange-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer group"
                          >
                            <div className="space-y-1.5 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black text-[#FF6A00] bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                                  প্রিপারেশন হাব
                                </span>
                                {resolvedParentLabel && (
                                  <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full">
                                    {resolvedParentLabel}
                                  </span>
                                )}
                                {subLabel && subLabel !== "all" && subLabel !== "none" && subLabel.toLowerCase() !== (resolvedParentLabel || "").toLowerCase() && (
                                  <span className="text-[10px] font-extrabold text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                                    {subLabel}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#FF6A00] transition-colors">
                                {paper.title}
                              </h4>

                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
                                </p>
                              )}

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                                  {toBanglaDigits(qCount)}টি প্রশ্ন
                                </span>
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 inline-flex items-center gap-1">
                                  <Users className="w-3 h-3 shrink-0" />
                                  <span>রিয়েল দিয়েছে: {toBanglaDigits(examParticipantCounts[paper.id] || 0)} জন</span>
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleViewExamPaperDetails(paper)}
                                className="px-3 py-2 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-[#FF6A00] text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>দেখুন</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditPrepPaper(paper)}
                                className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExamPaper(paper.id, paper.title)}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                title="ডিলেট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW: PRO SECTION MANAGEMENT                               */}
          {/* ========================================================= */}
          {activeTab === "pro_section" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-left">
              {/* Left Column: Form */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-purple-600" />
                      <span>{editingProId ? "প্রো সেকশন আইটেম এডিট করুন" : "নতুন প্রো সেকশন আইটেম যোগ করুন"}</span>
                    </h3>
                    {editingProId && (
                      <button
                        type="button"
                        onClick={handleCancelProEdit}
                        className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg hover:bg-rose-100 cursor-pointer"
                      >
                        বাতিল করুন
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSavePro} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">সিরিয়াল নম্বর</label>
                        <input
                          type="number"
                          value={proFormSerial}
                          onChange={(e) => setProFormSerial(parseInt(e.target.value) || 1)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">আইডি (Unique ID)</label>
                        <input
                          type="text"
                          placeholder="e.g. pro_bcs"
                          value={proFormId}
                          onChange={(e) => setProFormId(e.target.value)}
                          disabled={!!editingProId}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none disabled:opacity-50"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">শিরোনাম/নাম (Name)</label>
                      <input
                        type="text"
                        placeholder="e.g. বিসিএস প্রিলি বিশেষ"
                        value={proFormName}
                        onChange={(e) => setProFormName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">সাবটাইটেল (Subtitle)</label>
                      <input
                        type="text"
                        placeholder="e.g. প্রিলিমিনারি প্রিপারেশন"
                        value={proFormSub}
                        onChange={(e) => setProFormSub(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">আইকন নাম (Lucide Icon)</label>
                        <select
                          value={proFormIcon}
                          onChange={(e) => setProFormIcon(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        >
                          {["Briefcase", "Sparkles", "Zap", "Award", "Video", "PlayCircle", "Tv", "Film", "BookOpen", "Globe", "GraduationCap", "FileText", "ShieldCheck", "HelpCircle"].map(ic => (
                            <option key={ic} value={ic}>{ic}</option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">ব্যাকগ্রাউন্ড কালার Class</label>
                        <select
                          value={proFormBg}
                          onChange={(e) => setProFormBg(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        >
                          <option value="bg-purple-50">bg-purple-50 (Purple)</option>
                          <option value="bg-orange-50">bg-orange-50 (Orange)</option>
                          <option value="bg-blue-50">bg-blue-50 (Blue)</option>
                          <option value="bg-rose-50">bg-rose-50 (Rose)</option>
                          <option value="bg-emerald-50">bg-emerald-50 (Emerald)</option>
                          <option value="bg-amber-50">bg-amber-50 (Amber)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-xs font-extrabold text-slate-700">স্ট্যাটাস (Active / Inactive)</span>
                      <button
                        type="button"
                        onClick={() => setProFormActive(!proFormActive)}
                        className={`px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                          proFormActive ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-600"
                        }`}
                      >
                        {proFormActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                      </button>
                    </div>

                    {/* MULTI-LEVEL SUB-CATEGORY EDITOR (Level 2 & Level 3) for Pro Section */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-purple-600" />
                            <span>সাব-ক্যাটাগরি ও সাব-টপিকসমূহ (Level 2 & Level 3)</span>
                          </h4>
                          <p className="text-[10px] text-slate-400 font-bold">
                            লেভেল ২: সাব-ক্যাটাগরি, লেভেল ৩: সেকেন্ড সাব-সাবজেক্ট (টপিক)
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const newSub: SubCategoryItem = {
                              id: `pro_sub_${Date.now()}`,
                              name: "নতুন সাব-ক্যাটাগরি",
                              sub: "সংক্ষিপ্ত তথ্য",
                              serial: proFormSubSubjects.length + 1,
                              subCategories2: []
                            };
                            setProFormSubSubjects([...proFormSubSubjects, newSub]);
                          }}
                          className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer active:scale-95 shrink-0"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                          <span>+ সাব-ক্যাটাগরি</span>
                        </button>
                      </div>

                      {/* List of Level 2 Sub-Categories */}
                      <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                        {proFormSubSubjects.length === 0 ? (
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 text-center text-slate-400 text-xs">
                            কোনো সাব-ক্যাটাগরি যুক্ত হয়নি। '+ সাব-ক্যাটাগরি' বাটনে ক্লিক করে যোগ করতে পারেন।
                          </div>
                        ) : (
                          proFormSubSubjects.map((subItem, sIdx) => (
                            <div key={subItem.id || sIdx} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-3">
                              {/* Level 2 Sub-Category Header & Controls */}
                              <div className="flex items-center gap-1.5">
                                <div className="flex flex-col gap-0.5 bg-white border border-slate-200 rounded-lg p-0.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={sIdx === 0}
                                    onClick={() => {
                                      if (sIdx === 0) return;
                                      const updated = [...proFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx - 1];
                                      updated[sIdx - 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setProFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded cursor-pointer"
                                    title="উপরে তুলুন"
                                  >
                                    <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={sIdx === proFormSubSubjects.length - 1}
                                    onClick={() => {
                                      if (sIdx === proFormSubSubjects.length - 1) return;
                                      const updated = [...proFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx + 1];
                                      updated[sIdx + 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setProFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded cursor-pointer"
                                    title="নিচে নামান"
                                  >
                                    <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                </div>
                                <span className="text-[10px] font-mono font-bold text-slate-400 bg-white px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                                  Level 2 #{sIdx + 1}
                                </span>
                                <input 
                                  type="text"
                                  placeholder="সাব-ক্যাটাগরির নাম (e.g. বিগত বিসিএস প্রিলি)"
                                  value={subItem.name}
                                  onChange={(e) => {
                                    const updated = [...proFormSubSubjects];
                                    updated[sIdx].name = e.target.value;
                                    setProFormSubSubjects(updated);
                                  }}
                                  className="flex-1 min-w-0 bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    requestDeleteConfirmation({
                                      title: "প্রো সাব-ক্যাটাগরি ডিলেট সতর্কবার্তা",
                                      itemName: subItem.name || `Level 2 #${sIdx + 1}`,
                                      message: `আপনি কি নিশ্চিত যে "${subItem.name || `Level 2 #${sIdx + 1}`}" সাব-ক্যাটাগরিটি ডিলেট করতে চান?`,
                                      onConfirm: () => {
                                        const updated = proFormSubSubjects.filter((_, i) => i !== sIdx);
                                        setProFormSubSubjects(updated);
                                      },
                                    });
                                  }}
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all shrink-0 cursor-pointer"
                                  title="মুছে ফেলুন"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Level 2 Sub-text */}
                              <input 
                                type="text"
                                placeholder="বিবরণ / সাব-টাইটেল (e.g. বিষয়ভিত্তিক সমাধান)"
                                value={subItem.sub || ""}
                                onChange={(e) => {
                                  const updated = [...proFormSubSubjects];
                                  updated[sIdx].sub = e.target.value;
                                  setProFormSubSubjects(updated);
                                }}
                                className="w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3 py-1.5 text-xs text-slate-600"
                              />

                              {/* Level 3 Sub-Categories 2 (Second Sub-Category / Topics) Manager */}
                              <div className="bg-white border border-slate-200/60 rounded-xl p-2.5 space-y-2">
                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                                  <span>🏷️ সেকেন্ড সাব-সাবজেক্ট / টপিকসমূহ (Level 3 Topics):</span>
                                  <span className="text-[10px] text-purple-600 font-bold">
                                    {(subItem.subCategories2 || []).length}টি টপিক
                                  </span>
                                </div>

                                {/* Tags list for Level 3 */}
                                <div className="flex flex-wrap gap-1.5">
                                  {(subItem.subCategories2 || []).map((sub2, sub2Idx) => (
                                    <span 
                                      key={sub2.id || sub2Idx}
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 border border-purple-200 text-purple-800 rounded-lg text-xs font-bold"
                                    >
                                      <span>{sub2.name}</span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          requestDeleteConfirmation({
                                            title: "টপিক ডিলেট সতর্কবার্তা",
                                            itemName: sub2.name,
                                            message: `আপনি কি নিশ্চিত যে "${sub2.name}" টপিকটি ডিলেট করতে চান?`,
                                            onConfirm: () => {
                                              const updated = JSON.parse(JSON.stringify(proFormSubSubjects));
                                              if (updated[sIdx]?.subCategories2) {
                                                updated[sIdx].subCategories2 = updated[sIdx].subCategories2.filter((_: any, i: number) => i !== sub2Idx);
                                                setProFormSubSubjects(updated);
                                              }
                                            },
                                          });
                                        }}
                                        className="hover:text-rose-600 text-purple-400 p-0.5 cursor-pointer"
                                      >
                                        <X className="w-3 h-3 stroke-[3px]" />
                                      </button>
                                    </span>
                                  ))}
                                </div>

                                {/* Add Level 3 item form */}
                                <div className="flex items-center gap-2 pt-1">
                                  <input 
                                    type="text"
                                    id={`input_pro_sub2_${sIdx}`}
                                    placeholder="নতুন সেকেন্ড সাব-সাবজেক্ট যোগ করুন (যেমন: ধ্বনি ও বর্ণ)"
                                    className="flex-1 bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-lg px-2.5 py-1 text-xs text-slate-800"
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const input = e.currentTarget;
                                        if (input.value.trim()) {
                                          const updated = JSON.parse(JSON.stringify(proFormSubSubjects));
                                          if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                          updated[sIdx].subCategories2!.push({
                                            id: `sub2_${Date.now()}_${Math.random()}`,
                                            name: input.value.trim(),
                                            serial: updated[sIdx].subCategories2!.length + 1
                                          });
                                          setProFormSubSubjects(updated);
                                          input.value = "";
                                        }
                                      }
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const input = document.getElementById(`input_pro_sub2_${sIdx}`) as HTMLInputElement;
                                      if (input && input.value.trim()) {
                                        const updated = JSON.parse(JSON.stringify(proFormSubSubjects));
                                        if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                        updated[sIdx].subCategories2!.push({
                                          id: `sub2_${Date.now()}_${Math.random()}`,
                                          name: input.value.trim(),
                                          serial: updated[sIdx].subCategories2!.length + 1
                                        });
                                        setProFormSubSubjects(updated);
                                        input.value = "";
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold cursor-pointer"
                                  >
                                    যোগ করুন
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs py-3 rounded-2xl transition-all cursor-pointer shadow-md shadow-purple-500/20 flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>{editingProId ? "সংরক্ষণ করুন" : "নতুন আইটেম যোগ করুন"}</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: List */}
              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-purple-600" />
                      <span>বিদ্যমান প্রো সেকশন তালিকা ({proSectionList.length} টি)</span>
                    </h3>
                  </div>

                  <div className="space-y-2">
                    {proSectionList.map((item, idx) => (
                      <div
                        key={item.id}
                        className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col gap-2 hover:border-purple-300 transition-all"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200/60 shrink-0">
                              <button
                                onClick={() => handleMoveProSerial(idx, "up")}
                                disabled={idx === 0}
                                className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg cursor-pointer"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-[10px] font-black text-slate-700">#{item.serial || idx + 1}</span>
                              <button
                                onClick={() => handleMoveProSerial(idx, "down")}
                                disabled={idx === proSectionList.length - 1}
                                className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg cursor-pointer"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className={`w-9 h-9 ${item.bg || "bg-purple-50"} rounded-xl flex items-center justify-center ${item.text || "text-purple-600"} shrink-0`}>
                              {renderPrepIcon(item.icon, "w-4 h-4 stroke-[2.2px]")}
                            </div>

                            <div className="flex flex-col min-w-0 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-extrabold text-xs text-slate-900 truncate">{item.name}</span>
                                {(item.subSubjects || []).length > 0 && (
                                  <span className="text-[10px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full border border-purple-200">
                                    {(item.subSubjects || []).length} টি সাব-সাবজেক্ট
                                  </span>
                                )}
                              </div>
                              {item.sub && <span className="text-[10px] font-bold text-slate-400 truncate">{item.sub}</span>}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => handleEditPro(item)}
                              className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              onClick={() => handleDeletePro(item.id, item.name)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Reorderable sub-subjects directly inside Pro Section Card */}
                        {(item.subSubjects || []).length > 0 && (
                          <div className="pt-2 border-t border-slate-200/60 space-y-1.5 pl-1">
                            {item.subSubjects!.map((s, sIdx) => (
                              <div
                                key={s.id || sIdx}
                                className="flex items-center justify-between gap-2 bg-white border border-slate-200 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-700"
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-[10px] font-mono text-slate-400 shrink-0">#{sIdx + 1}</span>
                                  <span className="truncate">{s.name}</span>
                                  {(s.subCategories2 || []).length > 0 && (
                                    <span className="text-[9px] bg-purple-50 text-purple-700 px-1.5 rounded font-black shrink-0">
                                      +{s.subCategories2!.length}
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={sIdx === 0}
                                    onClick={() => handleMoveProSubSubjectInList(idx, sIdx, "up")}
                                    className="p-1 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                                    title="উপরে তুলুন"
                                  >
                                    <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={sIdx === item.subSubjects!.length - 1}
                                    onClick={() => handleMoveProSubSubjectInList(idx, sIdx, "down")}
                                    className="p-1 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                                    title="নিচে নামান"
                                  >
                                    <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW: JOB CIRCULARS ("চাকরির বিজ্ঞপ্তি") MANAGEMENT          */}
          {/* ========================================================= */}
          {activeTab === "job_circulars" && (
            <div className="space-y-8 animate-fade-in text-left">
              {/* Part 1: Category / Subject Horizontal Cards CRUD + Reordering */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Add / Edit Category Form */}
                <div className="lg:col-span-5 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-[#FF6A00]" />
                      <span>{editingCircularCatId ? "বিজ্ঞপ্তি সাবজেক্ট এডিট করুন" : "নতুন বিজ্ঞপ্তি সাবজেক্ট যোগ করুন"}</span>
                    </h3>
                    {editingCircularCatId && (
                      <button
                        type="button"
                        onClick={() => handleCancelCircularCatEdit()}
                        className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg hover:bg-rose-100 cursor-pointer"
                      >
                        বাতিল করুন
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveCircularCat} className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1 col-span-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">সিরিয়াল</label>
                        <input
                          type="number"
                          min={1}
                          value={circularCatSerial}
                          onChange={(e) => setCircularCatSerial(parseInt(e.target.value) || 1)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                          required
                        />
                      </div>
                      <div className="space-y-1 col-span-2">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">সাবজেক্ট / ক্যাটাগরির নাম</label>
                        <input
                          type="text"
                          placeholder="যেমন: সরকারি, ব্যাংক, রেলওয়ে"
                          value={circularCatName}
                          onChange={(e) => setCircularCatName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    {/* Visual Card Preview (Exact 80px × 90px Home Ratio) */}
                    <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-3 flex items-center gap-4">
                      <div className="w-[80px] h-[90px] shrink-0 rounded-xl bg-white border border-orange-200 shadow-xs overflow-hidden flex flex-col text-center">
                        <div className="w-full h-[62px] bg-orange-50 flex items-center justify-center overflow-hidden shrink-0">
                          {circularCatImageUrl ? (
                            <img
                              src={circularCatImageUrl}
                              alt="Preview"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover block"
                            />
                          ) : (
                            <Briefcase className="w-5 h-5 text-[#FF6A00]" />
                          )}
                        </div>
                        <div className="w-full flex-1 bg-white px-1 flex items-center justify-center">
                          <span className="text-[11px] font-semibold text-slate-900 leading-tight line-clamp-1">
                            {circularCatName.trim() || "সাবজেক্ট"}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs text-slate-600 flex-1 min-w-0">
                        <p className="font-extrabold text-slate-800">হোম কার্ড প্রিভিউ</p>
                        <p className="text-[11px] leading-snug text-slate-500">
                          নিচের রেডিমেড অরেঞ্জ-থিম ছবি থেকে বেছে নিন অথবা নিজস্ব ছবি আপলোড / লিংক দিন।
                        </p>
                      </div>
                    </div>

                    {/* Preset Artwork Picker */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        রেডিমেড ইলাস্ট্রেশন বাছাই করুন
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {CIRCULAR_ARTWORK_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setCircularCatImageUrl(preset.imageUrl);
                              setCircularCatIcon(preset.icon);
                            }}
                            className={`rounded-xl border p-1 transition-all cursor-pointer flex flex-col items-center gap-1 ${
                              circularCatImageUrl === preset.imageUrl
                                ? "border-[#FF6A00] bg-orange-50 ring-2 ring-[#FF6A00]/20"
                                : "border-slate-200 bg-white hover:border-orange-200"
                            }`}
                          >
                            <img
                              src={preset.imageUrl}
                              alt={preset.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-11 object-cover rounded-lg bg-[#FFF5EE]"
                            />
                            <span className="text-[9px] font-extrabold text-slate-700 line-clamp-1">
                              {preset.label.split(" ")[0]}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Image URL or Upload */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        অথবা নিজস্ব ইমেজ লিংক / আপলোড
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="/assets/circulars/govt.svg বা https://..."
                          value={circularCatImageUrl}
                          onChange={(e) => setCircularCatImageUrl(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none min-w-0"
                        />
                        <label className="px-3 py-2 bg-orange-50 hover:bg-orange-100 text-[#FF6A00] border border-orange-200 rounded-2xl text-xs font-extrabold cursor-pointer flex items-center gap-1 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>আপলোড</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCircularImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 items-center">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">ফলব্যাক আইকন</label>
                        <select
                          value={circularCatIcon}
                          onChange={(e) => setCircularCatIcon(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        >
                          {["Landmark", "Building2", "Briefcase", "HeartHandshake", "ShieldCheck", "Shield", "GraduationCap", "FlaskConical", "Newspaper", "FileText"].map((ic) => (
                            <option key={ic} value={ic}>{ic}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">স্ট্যাটাস</label>
                        <button
                          type="button"
                          onClick={() => setCircularCatActive(!circularCatActive)}
                          className={`w-full py-2.5 rounded-2xl text-xs font-extrabold transition-all cursor-pointer border ${
                            circularCatActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {circularCatActive ? "সক্রিয় (দেখাবে)" : "নিষ্ক্রিয় (লুকানো)"}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#FF6A00] hover:bg-[#E05E00] text-white font-extrabold text-xs py-3 rounded-2xl transition-all cursor-pointer shadow-md shadow-orange-500/20 flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>{editingCircularCatId ? "সাবজেক্ট আপডেট করুন" : "নতুন সাবজেক্ট যোগ করুন"}</span>
                    </button>
                  </form>
                </div>

                {/* Right Column: Existing Categories List + Serial Reordering */}
                <div className="lg:col-span-7 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#FF6A00]" />
                        <span>বিজ্ঞপ্তি সাবজেক্ট তালিকা ও ক্রমবিন্যাস ({circularCategories.length} টি)</span>
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                        উপরে/নিচে তীর বাটন দিয়ে ডানে-বামে দেখানোর সিরিয়াল পরিবর্তন করুন
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {circularCategories.map((cat, idx) => (
                      <div
                        key={cat.id}
                        className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          cat.active === false
                            ? "bg-slate-50/70 border-slate-200 opacity-65"
                            : "bg-slate-50 border-slate-200/80 hover:border-orange-200"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200/80 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMoveCircularCatSerial(idx, "up")}
                              disabled={idx === 0}
                              className="p-1 hover:bg-orange-50 hover:text-[#FF6A00] text-slate-600 disabled:opacity-25 rounded-lg cursor-pointer"
                              title="আগে নিন"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-[11px] font-black text-slate-700 min-w-[22px] text-center">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleMoveCircularCatSerial(idx, "down")}
                              disabled={idx === circularCategories.length - 1}
                              className="p-1 hover:bg-orange-50 hover:text-[#FF6A00] text-slate-600 disabled:opacity-25 rounded-lg cursor-pointer"
                              title="পরে নিন"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="w-12 h-10 rounded-xl overflow-hidden bg-[#FFF5EE] border border-orange-100 shrink-0 flex items-center justify-center">
                            {cat.imageUrl ? (
                              <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Briefcase className="w-4 h-4 text-[#FF6A00]" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-sm text-slate-900 truncate">{cat.name}</span>
                              {cat.active === false && (
                                <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                                  লুকানো
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {circularPosts.filter((p) => postMatchesCircularCategory(p, cat.id)).length} টি বিজ্ঞপ্তি
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                          <button
                            type="button"
                            onClick={() => handleToggleCircularCatActive(cat.id)}
                            className={`px-2 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
                              cat.active === false
                                ? "bg-slate-200 text-slate-700 hover:bg-emerald-100 hover:text-emerald-700"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {cat.active === false ? "চালু করুন" : "সক্রিয়"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditCircularCat(cat)}
                            className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#FF6A00] font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>এডিট</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteCircularCat(cat.id, cat.name)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                            title="ডিলিট করুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Part 2: Circular Notices / Posts Management under Categories */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#FF6A00]" />
                      <span>{editingCircularPostId ? "বিজ্ঞপ্তি এডিট করুন" : "নতুন চাকরির বিজ্ঞপ্তি পোস্ট করুন"}</span>
                    </h3>
                    {editingCircularPostId && (
                      <button
                        type="button"
                        onClick={handleCancelCircularPostEdit}
                        className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg hover:bg-rose-100 cursor-pointer"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveCircularPost} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between pl-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase">
                          সাবজেক্ট / ক্যাটাগরি (একাধিক নির্বাচন করা যাবে)
                        </label>
                        <span className="text-[10px] font-black text-[#FF6A00]">
                          {circularPostCategoryIds.length} টি নির্বাচিত
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {circularCategories.map((c) => {
                          const isSelected = circularPostCategoryIds.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setCircularPostCategoryIds((prev) =>
                                  prev.includes(c.id)
                                    ? prev.filter((id) => id !== c.id)
                                    : [...prev, c.id]
                                );
                              }}
                              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 text-left transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-orange-50 border-[#FF6A00] text-[#FF6A00] shadow-2xs"
                                  : "bg-slate-50 border-slate-200 text-slate-700 hover:border-orange-200"
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? "bg-[#FF6A00] border-[#FF6A00] text-white"
                                    : "bg-white border-slate-300"
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3 stroke-[3px]" />}
                              </span>
                              <span className="truncate">{c.name}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[10px] font-semibold text-slate-400 pl-1">
                        উদাহরণ: &ldquo;ডিফেন্স&rdquo; ও &ldquo;সরকারি&rdquo; দুটোই সিলেক্ট করলে দুটি ক্যাটাগরিতেই বিজ্ঞপ্তিটি শো করবে।
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">বিজ্ঞপ্তির শিরোনাম</label>
                      <input
                        type="text"
                        placeholder="যেমন: বাংলাদেশ ব্যাংক অফিসার (জেনারেল) নিয়োগ ২০২৬"
                        value={circularPostTitle}
                        onChange={(e) => setCircularPostTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">প্রতিষ্ঠানের নাম</label>
                      <input
                        type="text"
                        placeholder="যেমন: বাংলাদেশ ব্যাংক / গণপ্রজাতন্ত্রী বাংলাদেশ সরকার"
                        value={circularPostOrganization}
                        onChange={(e) => setCircularPostOrganization(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">পদসংখ্যা</label>
                        <input
                          type="text"
                          placeholder="যেমন: ৩২০ জন"
                          value={circularPostVacancies}
                          onChange={(e) => setCircularPostVacancies(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          আবেদনের শেষ তারিখ (ক্যালেন্ডার থেকে সিলেক্ট করুন)
                        </label>
                        <div className="flex items-center gap-2">
                          <div
                            onClick={() => {
                              try {
                                circularDeadlineInputRef.current?.showPicker?.();
                              } catch (e) {}
                              circularDeadlineInputRef.current?.focus();
                            }}
                            className="flex-1 flex items-center gap-2 bg-slate-50 border border-slate-200 hover:border-[#FF6A00] focus-within:border-[#FF6A00] rounded-2xl px-3 py-2 cursor-pointer transition-colors"
                          >
                            <Calendar className="w-4 h-4 text-[#FF6A00] shrink-0" />
                            <input
                              ref={circularDeadlineInputRef}
                              type="date"
                              value={parseBanglaDateToISO(circularPostDeadline)}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCircularPostDeadline(val ? formatBanglaDateFromISO(val) : "");
                              }}
                              className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                            />
                          </div>
                          {circularPostDeadline && (
                            <button
                              type="button"
                              onClick={() => setCircularPostDeadline("")}
                              title="তারিখ মুছুন"
                              className="p-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 cursor-pointer transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {circularPostDeadline && (
                          <div className="bg-orange-50 border border-orange-200/80 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold text-[#9A3412] flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                              <span>বাংলা প্রিভিউ: {formatCircularDeadlineDisplay(circularPostDeadline)}</span>
                            </span>
                            <span className="text-[10px] font-bold text-[#FF6A00] bg-white px-2 py-0.5 rounded-md border border-orange-200">
                              সঠিক ফরম্যাট
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ফাইলের ধরন ও Google Drive লিংক (PDF / Image)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setCircularPostFileType("pdf")}
                          className={`py-2 px-3 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            circularPostFileType === "pdf"
                              ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>PDF ফাইল</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCircularPostFileType("image")}
                          className={`py-2 px-3 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            circularPostFileType === "image"
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Image (PNG/JPG)</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="https://drive.google.com/file/d/.../view বা সরাসরি ফাইল লিংক"
                        value={circularPostFileUrl}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCircularPostFileUrl(val);
                          if (/\.(png|jpe?g|webp|gif)(\?|$)/i.test(val)) {
                            setCircularPostFileType("image");
                          } else if (/\.pdf(\?|$)/i.test(val)) {
                            setCircularPostFileType("pdf");
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                      {extractGoogleDriveFileId(circularPostFileUrl) ? (
                        <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
                          Google Drive ফাইল শনাক্ত হয়েছে — ওয়েবসাইটে প্রিভিউ এবং ১-ক্লিক ডাউনলোড কাজ করবে (শেয়ার সেটিংস &ldquo;Anyone with the link&rdquo; রাখুন)।
                        </p>
                      ) : (
                        <p className="text-[10px] font-semibold text-slate-400 pl-1">
                          গুগল ড্রাইভ শেয়ার লিংক দিলে ইউজার সার্কুলারের ভেতর থেকেই প্রিভিউ ও ১ ক্লিকে ডাউনলোড করতে পারবে।
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">অনলাইন আবেদন লিংক (ঐচ্ছিক)</label>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={circularPostApplyUrl}
                        onChange={(e) => setCircularPostApplyUrl(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">বিস্তারিত তথ্য (ঐচ্ছিক)</label>
                      <textarea
                        rows={3}
                        placeholder="যোগ্যতা, বয়সসীমা ও আবেদন প্রক্রিয়া..."
                        value={circularPostDescription}
                        onChange={(e) => setCircularPostDescription(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2">
                      <span className="text-xs font-extrabold text-slate-700">ওয়েবসাইটে প্রকাশের অবস্থা</span>
                      <button
                        type="button"
                        onClick={() => setCircularPostActive(!circularPostActive)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all border ${
                          circularPostActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-200 text-slate-600 border-slate-300"
                        }`}
                      >
                        {circularPostActive ? "সক্রিয় (দেখাবে)" : "লুকানো"}
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#FF6A00] hover:bg-[#E05E00] text-white font-extrabold text-xs py-3 rounded-2xl transition-all cursor-pointer shadow-md shadow-orange-500/20 flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>{editingCircularPostId ? "বিজ্ঞপ্তি আপডেট করুন" : "বিজ্ঞপ্তি প্রকাশ করুন"}</span>
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                        <Megaphone className="w-4 h-4 text-[#FF6A00]" />
                        <span>প্রকাশিত চাকরির বিজ্ঞপ্তি ({circularPosts.length} টি)</span>
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                        সর্বশেষ যোগ করা বিজ্ঞপ্তি সবার উপরে দেখাবে
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCircularSqlBox(!showCircularSqlBox)}
                      className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Database className="w-3.5 h-3.5 text-amber-400" />
                      <span>{showCircularSqlBox ? "SQL বন্ধ করুন" : "Supabase SQL কোড"}</span>
                    </button>
                  </div>

                  {showCircularSqlBox && (
                    <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-2.5 border border-slate-800">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-amber-300">
                          Supabase SQL Editor-এ একবার রান করুন (job_circulars + app_config)
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(JOB_CIRCULARS_SUPABASE_SQL);
                            triggerNotification("success", "Supabase SQL কোড কপি করা হয়েছে!");
                          }}
                          className="px-3 py-1 rounded-lg bg-[#FF6A00] hover:bg-[#E05E00] text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          <span>SQL কপি করুন</span>
                        </button>
                      </div>
                      <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-56 p-2 bg-slate-950 rounded-xl border border-slate-800 leading-relaxed">
                        {JOB_CIRCULARS_SUPABASE_SQL}
                      </pre>
                    </div>
                  )}

                  {circularPosts.length === 0 ? (
                    <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500 font-semibold">
                      এখনো কোনো চাকরির বিজ্ঞপ্তি পোস্ট করা হয়নি। বামের ফর্ম থেকে বিজ্ঞপ্তি যোগ করুন।
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {[...circularPosts]
                        .sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0))
                        .map((post) => {
                        const catNames = getCircularPostCategoryIds(post)
                          .map((cid) => circularCategories.find((c) => c.id === cid)?.name)
                          .filter((name): name is string => Boolean(name));
                        const postFileType = detectCircularFileType(post.fileUrl || post.applyUrl, post.fileType);
                        const isDriveLink = Boolean(extractGoogleDriveFileId(post.fileUrl || post.applyUrl));
                        return (
                          <div
                            key={post.id}
                            className={`p-3.5 border rounded-2xl flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap ${
                              post.active === false
                                ? "bg-slate-50/60 border-slate-200 opacity-70"
                                : "bg-slate-50 border-slate-200/80"
                            }`}
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`text-[10px] font-black text-white px-2 py-0.5 rounded-md ${
                                    postFileType === "image" ? "bg-indigo-600" : "bg-[#FF6A00]"
                                  }`}
                                >
                                  {postFileType === "image" ? "PNG/IMG" : "PDF"}
                                </span>
                                {(catNames.length > 0 ? catNames : ["অজানা"]).map((cName) => (
                                  <span
                                    key={cName}
                                    className="text-[10px] font-black text-[#FF6A00] bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200"
                                  >
                                    {cName}
                                  </span>
                                ))}
                                {post.deadline && (() => {
                                  const dStatus = getCircularDeadlineStatus(post.deadline);
                                  return dStatus.status === "expired_grace" ? (
                                    <span className="text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-md">
                                      আবেদনের সময় শেষ (শেষ তারিখ: {formatCircularDeadlineDisplay(post.deadline)})
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-bold text-rose-600">
                                      শেষ তারিখ: {formatCircularDeadlineDisplay(post.deadline)}
                                    </span>
                                  );
                                })()}
                                <span className="text-[10px] font-extrabold text-slate-700 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                                  <Eye className="w-3 h-3 text-[#FF6A00]" />
                                  <span>রিয়েল ভিউ: {post.views ?? 0}</span>
                                </span>
                                {isDriveLink && (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                                    Drive যুক্ত
                                  </span>
                                )}
                              </div>
                              <p className="font-extrabold text-xs sm:text-sm text-slate-900 leading-snug">
                                {post.title}
                              </p>
                              {post.organization && (
                                <p className="text-[11px] font-bold text-[#FF6A00]">{post.organization}</p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                              <button
                                type="button"
                                onClick={() => handleToggleCircularPostActive(post.id)}
                                className={`px-2 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer ${
                                  post.active === false
                                    ? "bg-slate-200 text-slate-700"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {post.active === false ? "চালু করুন" : "সক্রিয়"}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditCircularPost(post)}
                                className="px-2.5 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#FF6A00] font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCircularPost(post.id, post.title)}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer"
                                title="বিজ্ঞপ্তি ডিলিট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* VIEW: CONTROL SWITCHES & HOME LIMITS                       */}
          {/* ========================================================= */}
          {activeTab === "switches" && (
            <div className="space-y-6 animate-fade-in text-left">
              {/* POPUP NOTIFICATION CONTROLLER */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#FF6A00] flex items-center justify-center font-black">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <h3 className="font-black text-base sm:text-lg text-slate-800 tracking-tight">
                        সহজ পপ-আপ নোটিফিকেশন ম্যানেজার ও অফার ব্যানার (Popup Notification Manager)
                      </h3>
                    </div>
                    <p className="text-xs font-semibold text-slate-500">
                      অ্যাপে ইউজার প্রবেশের সাথে সাথে আকর্ষণীয় পপ-আপ মেসেজ বা স্পেশাল অফার ডিসপ্লে করুন। যেকোনো সময় অন/অফ ও এডিট করা যাবে।
                    </p>
                  </div>

                  {/* Master Toggle Switch */}
                  <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-2xl shrink-0">
                    <span className="text-xs font-black text-slate-700">
                      {appSettings.popupNotification?.enabled !== false ? "পপ-আপ চালু আছে" : "পপ-আপ বন্ধ আছে"}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                        const newEnabled = !(current.enabled !== false);
                        const updated: AppSettings = {
                          ...appSettings,
                          popupNotification: {
                            ...current,
                            enabled: newEnabled
                          }
                        };
                        setAppSettings(updated);
                        const ok = await saveAppSettingsToDb(updated);
                        if (ok) {
                          triggerNotification(
                            "success",
                            newEnabled ? "পপ-আপ নোটিফিকেশন চালু করা হয়েছে!" : "পপ-আপ নোটিফিকেশন সফলভাবে বন্ধ করা হয়েছে এবং মেইন সাইটে আর দেখাবে না।"
                          );
                        } else {
                          triggerNotification("error", "সেটিংস আপডেট করতে সমস্যা হয়েছে।");
                        }
                      }}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        appSettings.popupNotification?.enabled !== false ? "bg-[#FF6A00]" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          appSettings.popupNotification?.enabled !== false ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Main Config Form & Live Preview Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  {/* Left: Input Controls (7 cols) */}
                  <div className="lg:col-span-7 space-y-4">
                    
                    {/* Frequency Setting */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        প্রদর্শনের সময়সীমা ও ফ্রিকোয়েন্সি (Display Frequency)
                      </label>
                      <select
                        value={appSettings.popupNotification?.showFrequency || "once_a_day"}
                        onChange={(e) => {
                          const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                          setAppSettings({
                            ...appSettings,
                            popupNotification: { 
                              ...current, 
                              showFrequency: e.target.value as any 
                            }
                          });
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                      >
                        <option value="once_a_day">প্রতিদিন ১ বার দেখাবে (Once a Day - Recommended)</option>
                        <option value="once_per_session">প্রতি সেশনে ১ বার (Once per browser session)</option>
                        <option value="every_visit">প্রত্যেকবার পেজ লোড হলে (Every Visit)</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {/* Badge Text */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          টপ ব্যাজ টেক্সট (Badge Text)
                        </label>
                        <input
                          type="text"
                          placeholder="যেমন: বিশেষ শিক্ষার্থী অফার"
                          value={appSettings.popupNotification?.badgeText || ""}
                          onChange={(e) => {
                            const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                            setAppSettings({
                              ...appSettings,
                              popupNotification: { ...current, badgeText: e.target.value }
                            });
                          }}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        />
                      </div>

                      {/* Highlighted Slogan Text */}
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          হাইলাইট করা টেক্সট (Orange Highlight)
                        </label>
                        <input
                          type="text"
                          placeholder="যেমন: সম্পূর্ণ ফ্রিতে!"
                          value={appSettings.popupNotification?.highlightText || ""}
                          onChange={(e) => {
                            const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                            setAppSettings({
                              ...appSettings,
                              popupNotification: { ...current, highlightText: e.target.value }
                            });
                          }}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Popup Title */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        প্রধান শিরোনাম (Popup Title)
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: প্রথমবার প্রস্তুতি শুরু করুন"
                        value={appSettings.popupNotification?.title || ""}
                        onChange={(e) => {
                          const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                          setAppSettings({
                            ...appSettings,
                            popupNotification: { ...current, title: e.target.value }
                          });
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    {/* Optional Image Banner URL */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ব্যানার ইমেজ লিংক (Optional Image URL)
                      </label>
                      <input
                        type="url"
                        placeholder="https://... (ইমেজের সরাসরি লিংক দিলে উপরে ছবি শো করবে)"
                        value={appSettings.popupNotification?.bannerImageUrl || ""}
                        onChange={(e) => {
                          const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                          setAppSettings({
                            ...appSettings,
                            popupNotification: { ...current, bannerImageUrl: e.target.value }
                          });
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none font-mono"
                      />
                    </div>

                    {/* Message / Description */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        বিস্তারিত মেসেজ / বর্ণনা (Description)
                      </label>
                      <textarea
                        rows={2}
                        placeholder="পপ-আপের মূল বার্তা লিখুন..."
                        value={appSettings.popupNotification?.message || ""}
                        onChange={(e) => {
                          const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                          setAppSettings({
                            ...appSettings,
                            popupNotification: { ...current, message: e.target.value }
                          });
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none"
                      />
                    </div>

                    {/* Feature Points Manager */}
                    <div className="space-y-2 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-extrabold text-slate-700 uppercase">
                          ফিচার পয়েন্ট / বুলেট লিস্ট (Bullet Points)
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                            const pts = [...(current.points || [])];
                            pts.push("নতুন অফার সুবিধা");
                            setAppSettings({
                              ...appSettings,
                              popupNotification: { ...current, points: pts }
                            });
                          }}
                          className="text-[10px] font-black bg-orange-100 text-[#FF6A00] hover:bg-orange-200 px-2.5 py-1 rounded-lg cursor-pointer transition-all flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3 stroke-[3]" />
                          <span>পয়েন্ট যোগ করুন</span>
                        </button>
                      </div>

                      <div className="space-y-2 max-h-36 overflow-y-auto">
                        {(appSettings.popupNotification?.points || []).map((pt, pIdx) => (
                          <div key={pIdx} className="flex items-center gap-2">
                            <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] shrink-0 font-bold">
                              ✓
                            </span>
                            <input
                              type="text"
                              value={pt}
                              onChange={(e) => {
                                const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                                const pts = [...(current.points || [])];
                                pts[pIdx] = e.target.value;
                                setAppSettings({
                                  ...appSettings,
                                  popupNotification: { ...current, points: pts }
                                });
                              }}
                              className="flex-1 bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                requestDeleteConfirmation({
                                  title: "পয়েন্ট ডিলেট সতর্কবার্তা",
                                  itemName: pt || `পয়েন্ট #${pIdx + 1}`,
                                  message: `আপনি কি নিশ্চিত যে "${pt || `পয়েন্ট #${pIdx + 1}`}" পয়েন্টটি মুছে ফেলতে চান?`,
                                  onConfirm: () => {
                                    const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                                    const pts = (current.points || []).filter((_, i) => i !== pIdx);
                                    setAppSettings({
                                      ...appSettings,
                                      popupNotification: { ...current, points: pts }
                                    });
                                  },
                                });
                              }}
                              className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                              title="পয়েন্ট ডিলেট করুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons Configuration */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          মূল বাটন টেক্সট (Primary CTA)
                        </label>
                        <input
                          type="text"
                          placeholder="যেমন: এখনই পরীক্ষা দিন"
                          value={appSettings.popupNotification?.buttonText || ""}
                          onChange={(e) => {
                            const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                            setAppSettings({
                              ...appSettings,
                              popupNotification: { ...current, buttonText: e.target.value }
                            });
                          }}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          বাটন ক্লিক করলে কোথায় যাবে?
                        </label>
                        <select
                          value={appSettings.popupNotification?.buttonActionValue || "all-live-exams"}
                          onChange={(e) => {
                            const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                            setAppSettings({
                              ...appSettings,
                              popupNotification: { 
                                ...current, 
                                buttonActionType: "screen",
                                buttonActionValue: e.target.value 
                              }
                            });
                          }}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                        >
                          <option value="all-live-exams">লাইভ এক্সাম পেজ (Live Exams)</option>
                          <option value="all-courses">সকল কোর্স পেজ (All Courses)</option>
                          <option value="packages">প্যাকেজ সাবস্ক্রিপশন (Packages)</option>
                          <option value="leaderboard">লিডারবোর্ড পেজ (Leaderboard)</option>
                          <option value="question-bank">প্রশ্ন ব্যাংক (Question Bank)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          বাতিল বাটন (Close/Cancel)
                        </label>
                        <input
                          type="text"
                          placeholder="যেমন: পরে দেখব"
                          value={appSettings.popupNotification?.cancelButtonText || ""}
                          onChange={(e) => {
                            const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                            setAppSettings({
                              ...appSettings,
                              popupNotification: { ...current, cancelButtonText: e.target.value }
                            });
                          }}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        />
                      </div>
                    </div>

                  </div>

                  {/* Right: Live Visual Preview Card (5 cols) */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="flex items-center justify-between pb-1">
                      <span className="text-xs font-black text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-[#FF6A00]" />
                        <span>লাইভ প্রিভিউ (Real-Time Preview)</span>
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">
                        {appSettings.popupNotification?.enabled !== false ? "ইউজাররা এটি দেখতে পাবে" : "বর্তমানে বন্ধ আছে"}
                      </span>
                    </div>

                    {/* Pop-up Simulation Box */}
                    <div className="relative bg-gradient-to-b from-slate-900/90 to-slate-900/95 backdrop-blur-md p-4 rounded-3xl border border-slate-700 shadow-2xl text-left">
                      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xl space-y-3 relative overflow-hidden">
                        
                        {/* Top decorative gradient accent */}
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500" />

                        {/* Badge */}
                        <div className="inline-flex items-center gap-1.5 bg-orange-100 text-[#FF6A00] px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide">
                          <Sparkles className="w-3 h-3 text-amber-500 fill-amber-400" />
                          <span>{appSettings.popupNotification?.badgeText || "বিশেষ শিক্ষার্থী অফার"}</span>
                        </div>

                        {/* Title */}
                        <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                          {appSettings.popupNotification?.title || "প্রথমবার প্রস্তুতি শুরু করুন"}{" "}
                          <span className="text-[#FF6A00]">
                            {appSettings.popupNotification?.highlightText || "সম্পূর্ণ ফ্রিতে!"}
                          </span>
                        </h4>

                        {/* Description */}
                        <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                          {appSettings.popupNotification?.message || "বিসিএস, প্রাইমারি ও ব্যাংক পরীক্ষার লাইভ মডেল টেস্ট, ব্যাখ্যাসহ বিগত সালের প্রশ্ন ও ডেইলি রুটিন প্র্যাকটিস করুন যেকোনো সময়।"}
                        </p>

                        {/* Bullet Points */}
                        <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                          {(appSettings.popupNotification?.points || []).map((pt, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-[11px] font-bold text-slate-700">
                              <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] shrink-0">
                                ✓
                              </span>
                              <span className="truncate">{pt}</span>
                            </div>
                          ))}
                        </div>

                        {/* Simulated Buttons */}
                        <div className="space-y-1.5 pt-1">
                          <button
                            type="button"
                            className="w-full py-2.5 bg-gradient-to-r from-[#FF5500] to-[#FF6A00] text-white text-xs font-black rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-default"
                          >
                            <span>{appSettings.popupNotification?.buttonText || "এখনই পরীক্ষা দিন"}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            className="w-full py-1.5 text-slate-400 hover:text-slate-600 text-[11px] font-bold text-center cursor-default"
                          >
                            {appSettings.popupNotification?.cancelButtonText || "পরে দেখব"}
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>

                </div>

                {/* Save Popup Settings Button */}
                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      const success = await saveAppSettingsToDb(appSettings);
                      if (success) {
                        triggerNotification("success", "পপ-আপ নোটিফিকেশন কনফিগারেশন সফলভাবে সেভ ও সার্ভারে আপডেট হয়েছে!");
                      } else {
                        triggerNotification("error", "সেটিংস সেভ করতে সমস্যা হয়েছে।");
                      }
                    }}
                    className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black px-6 py-3 rounded-2xl text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>পপ-আপ সেটিংস সেভ করুন (Save Popup Settings)</span>
                  </button>
                </div>
              </div>

              {/* GRID DISPLAY LIMITS & SWITCHES */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6">
                <div>
                  <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-[#FF6A00]" />
                    <span>হোম স্ক্রিন গ্রিড ডিসপ্লে কন্ট্রোল ও সেটিংস (Control Switches)</span>
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    এখানে আপনি হোম স্ক্রিনে বিষয় ও কোর্স কয়টি প্রদর্শিত হবে তা ১ থেকে ১২ টি পর্যন্ত নিমিষেই পরিবর্তন করতে পারবেন।
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Our Course Section Settings */}
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                        <Compass className="w-4 h-4 text-[#FF6A00]" />
                        <span>১. আওয়ার কোর্স (Our Courses)</span>
                      </h4>
                      <span className="text-xs font-black bg-orange-100 text-[#FF6A00] px-2.5 py-1 rounded-full">
                        {appSettings.ourCoursesHomeLimit || 5} টি কোর্স
                      </span>
                    </div>
                    
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      ইউজার হোম স্ক্রিনের &quot;Our Courses&quot; গ্রিডে কয়টি সাবজেক্ট/কোর্স শো করবে সিলেক্ট করুন (১ - ১২ টি):
                    </p>

                    <div className="grid grid-cols-6 gap-2 pt-1">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            const newSettings = { ...appSettings, ourCoursesHomeLimit: num };
                            setAppSettings(newSettings);
                            saveAppSettingsToDb(newSettings);
                          }}
                          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            appSettings.ourCoursesHomeLimit === num
                              ? "bg-[#FF6A00] text-white shadow-sm shadow-orange-500/20 scale-105"
                              : "bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:border-orange-300"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] font-bold text-slate-400 bg-white p-2.5 rounded-xl border border-slate-100">
                      {"\uD83D\uDCA1"} তথ্য: বর্তমানে হোমে {appSettings.ourCoursesHomeLimit || 5} টি কোর্স কার্ড{appSettings.showAllCoursesCard !== false ? " + ১ টি কমলা রঙের 'সকল কোর্স দেখুন' কার্ড" : ""} প্রদর্শিত হবে।
                    </p>
                  </div>

                  {/* Preparation Hub Section Settings */}
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#FF6A00]" />
                        <span>২. প্রেপারেশন হাব (Preparation Hub)</span>
                      </h4>
                      <span className="text-xs font-black bg-orange-100 text-[#FF6A00] px-2.5 py-1 rounded-full">
                        {appSettings.prepHubHomeLimit || 4} টি বিষয়
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      ইউজার হোম স্ক্রিনের &quot;Preparation Hub&quot; গ্রিডে কয়টি বিষয় শো করবে সিলেক্ট করুন (১ - ১২ টি):
                    </p>

                    <div className="grid grid-cols-6 gap-2 pt-1">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            const newSettings = { ...appSettings, prepHubHomeLimit: num };
                            setAppSettings(newSettings);
                            saveAppSettingsToDb(newSettings);
                          }}
                          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            appSettings.prepHubHomeLimit === num
                              ? "bg-[#FF6A00] text-white shadow-sm shadow-orange-500/20 scale-105"
                              : "bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:border-orange-300"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] font-bold text-slate-400 bg-white p-2.5 rounded-xl border border-slate-100">
                      {"\uD83D\uDCA1"} তথ্য: বর্তমানে হোমে {appSettings.prepHubHomeLimit || 4} টি সাবজেক্ট কার্ড প্রদর্শিত হবে।
                    </p>
                  </div>

                  {/* Pro Feature Section Settings */}
                  <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-[#FF6A00]" />
                        <span>৩. প্রো ফিচার (Pro Feature)</span>
                      </h4>
                      <span className="text-xs font-black bg-orange-100 text-[#FF6A00] px-2.5 py-1 rounded-full">
                        {appSettings.proSectionHomeLimit || 4} টি ফিচার
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      ইউজার হোম স্ক্রিনের &quot;Pro Feature&quot; গ্রিডে কয়টি ফিচার কার্ড শো করবে সিলেক্ট করুন (১ - ১২ টি):
                    </p>

                    <div className="grid grid-cols-6 gap-2 pt-1">
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => {
                            const newSettings = { ...appSettings, proSectionHomeLimit: num };
                            setAppSettings(newSettings);
                            saveAppSettingsToDb(newSettings);
                          }}
                          className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                            (appSettings.proSectionHomeLimit || 4) === num
                              ? "bg-[#FF6A00] text-white shadow-sm shadow-orange-500/20 scale-105"
                              : "bg-white text-slate-700 border border-slate-200 hover:bg-orange-50 hover:border-orange-300"
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] font-bold text-slate-400 bg-white p-2.5 rounded-xl border border-slate-100">
                      {"\uD83D\uDCA1"} তথ্য: বর্তমানে হোমে {appSettings.proSectionHomeLimit || 4} টি প্রো ফিচার কার্ড প্রদর্শিত হবে।
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    type="button"
                    onClick={async () => {
                      const success = await saveAppSettingsToDb(appSettings);
                      if (success) {
                        triggerNotification("success", "হোম স্ক্রিন গ্রিড ডিসপ্লে সেটিংস সফলভাবে সেভ করা হয়েছে!");
                      } else {
                        triggerNotification("error", "সেটিংস সেভ করতে সমস্যা হয়েছে।");
                      }
                    }}
                    className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black px-6 py-3 rounded-2xl text-xs sm:text-sm shadow-md shadow-orange-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>সেটিংস সেভ করুন (Save Settings)</span>
                  </button>
                </div>
              </div>

              {/* MOBILE APK & PWA SETTINGS */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
                      <Smartphone className="w-5 h-5 text-[#0056b3]" />
                      <span>মোবাইল অ্যাপ ও ব্রাউজার ইনস্টল স্ট্যাটাস (Android Kotlin & PWA Status)</span>
                    </h3>
                    <p className="text-xs font-medium text-slate-500 mt-1">
                      Job Master এখন Android Studio-তে Kotlin দিয়ে Native WebView App হিসেবে সরাসরি চালিত। সাধারণ মোবাইল ব্রাউজার ভিজিটরদের জন্য মিনিমাল PWA Install সক্রিয় রয়েছে।
                    </p>
                  </div>
                  <span className="text-[10px] font-black px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-full shrink-0">
                    Native Kotlin & PWA Active
                  </span>
                </div>

                <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1">
                      <span className="text-[11px] font-extrabold text-slate-700 block">
                        ১. Android Studio (Kotlin Native WebView App)
                      </span>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                        আপনার অ্যান্ড্রয়েড অ্যাপটি সরাসরি নেটিভ ওয়েবভিউতে নির্বিঘ্নে লাইভ চলছে। অপ্রয়োজনীয় TWA ও PWABuilder কোড সম্পূর্ণ ক্লিন করা হয়েছে।
                      </p>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1">
                      <span className="text-[11px] font-extrabold text-slate-700 block">
                        ২. ব্রাউজার PWA Install Prompt
                      </span>
                      <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                        Chrome, Edge বা Safari দিয়ে ভিজিট করলে স্বয়ংক্রিয়ভাবে "Install Job Master App" বোতাম শো করবে যাতে ব্যবহারকারীরা মোবাইলের হোম স্ক্রিনে যুক্ত করতে পারেন।
                      </p>
                    </div>
                  </div>

                  <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3 text-[11px] text-blue-900 font-medium leading-relaxed">
                    💡 <strong>সুবিধা:</strong> অ্যাপের নাম (Job Master), থিম কালার (#0056b3), এবং ৫১২x৫১২ ও ১৯২x১৯২ সাইজের Maskable Icon সেট করা আছে। Kotlin WebView এপে ওয়েবসাইটটি কোনো প্রকার অতিরিক্ত স্ক্রিপ্ট বা বিলম্ব ছাড়াই ফাস্ট স্পিডে লোড হবে।
                  </div>
                </div>

                {/* Android App Links & Smart Deep Link (Open App or Play Store) Settings */}
                <div className="bg-orange-50/50 border border-orange-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#FF6A00]" />
                        <span>Android App Links ও Smart Play Store Fallback</span>
                      </h4>
                      <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                        শেয়ার করা লিংকে ক্লিক করলে অ্যাপ ইনস্টল থাকলে সরাসরি অ্যাপ খুলবে, আর অ্যাপ না থাকলে Play Store-এ নিয়ে যাবে।
                      </p>
                    </div>
                    <a
                      href="/.well-known/assetlinks.json"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#FF6A00] bg-white border border-orange-200 px-3 py-1.5 rounded-xl hover:bg-orange-50 transition-colors shrink-0 self-start"
                    >
                      <span>assetlinks.json দেখুন</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-700 block">
                        Android Package Name
                      </label>
                      <input
                        type="text"
                        value={assetLinksPkgInput}
                        onChange={(e) => setAssetLinksPkgInput(e.target.value)}
                        placeholder="com.bd.jobmaster.app"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF6A00]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-700 block">
                        Smart App Link (শেয়ার/ক্যাম্পেইন লিংক)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          readOnly
                          value="https://jobmaster.com.bd/open"
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText("https://jobmaster.com.bd/open");
                            setAssetLinksSaveMsg("স্মার্ট লিংক কপি হয়েছে!");
                            setTimeout(() => setAssetLinksSaveMsg(""), 2500);
                          }}
                          className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#FF6A00] text-xs font-extrabold text-slate-700 hover:text-[#FF6A00] flex items-center gap-1 cursor-pointer shrink-0"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>কপি</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-extrabold text-slate-700 block">
                      SHA-256 Certificate Fingerprints (Google Play Console → App Signing থেকে কপি করে দিন)
                    </label>
                    <textarea
                      rows={3}
                      value={assetLinksShaInput}
                      onChange={(e) => setAssetLinksShaInput(e.target.value)}
                      placeholder="AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:border-[#FF6A00]"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <button
                      type="button"
                      disabled={savingAssetLinks}
                      onClick={async () => {
                        setSavingAssetLinks(true);
                        setAssetLinksSaveMsg("");
                        const fps = assetLinksShaInput
                          .split(/[\n,;]+/)
                          .map((s) => s.trim().toUpperCase())
                          .filter(Boolean);
                        const nextSettings: AppSettings = {
                          ...appSettings,
                          pwaAssetLinks: {
                            packageName: assetLinksPkgInput.trim() || "com.bd.jobmaster.app",
                            sha256Fingerprints: fps,
                          },
                        };
                        setAppSettings(nextSettings);
                        const ok = await saveAppSettingsToDb(nextSettings);
                        setSavingAssetLinks(false);
                        setAssetLinksSaveMsg(
                          ok
                            ? "App Links সেটিংস সেভ হয়েছে!"
                            : "সেভ করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।"
                        );
                        setTimeout(() => setAssetLinksSaveMsg(""), 3500);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#FF6A00] hover:bg-[#e55f00] text-white text-xs font-black shadow-sm active:scale-95 transition-all cursor-pointer disabled:opacity-60"
                    >
                      {savingAssetLinks ? "সেভ হচ্ছে..." : "App Links সেভ করুন"}
                    </button>

                    {assetLinksSaveMsg && (
                      <span className="text-xs font-extrabold text-emerald-700 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>{assetLinksSaveMsg}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 9: LEADERBOARD MANAGEMENT */}
          {activeTab === "leaderboard" && (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6">
                {/* Header & Server Sync Actions */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center text-[#FF6A00] shadow-xs shrink-0">
                        <Trophy className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-black text-base sm:text-lg text-slate-800 flex items-center gap-2">
                          <span>কুইজ লিডারবোর্ড ও ইউজার র‍্যাঙ্কিং</span>
                          <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-orange-100 text-[#FF6A00]">
                            {adminLeaderboardUsers.length} জন প্রতিযোগী
                          </span>
                        </h3>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">
                          লাইভ কুইজ প্রতিযোগীদের সার্ভার স্কোর মনিটরিং ও র‍্যাঙ্ক ফিল্টারিং
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {adminLeaderboardLastSync && (
                      <span className="text-[11px] font-bold text-slate-400 bg-slate-50 border border-slate-200/60 px-3 py-2 rounded-xl">
                        সিঙ্ক: {adminLeaderboardLastSync}
                      </span>
                    )}

                    <button
                      onClick={handleCleanQuizScores}
                      disabled={isCleaningScores}
                      className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all active:scale-95 disabled:opacity-50"
                      title="ডুপ্লিকেট স্কোর মুছে ফেলে ১ ইউজার = ১ রেকর্ড বজায় রাখুন"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{isCleaningScores ? "অপ্টিমাইজ হচ্ছে..." : "স্কোর অপ্টিমাইজ"}</span>
                    </button>

                    <button
                      onClick={() => refreshAdminLeaderboard(false)}
                      disabled={isAdminLeaderboardLoading}
                      className="inline-flex items-center gap-2 bg-[#FF6A00] hover:bg-orange-600 text-white border border-orange-500 px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-all shadow-sm shadow-orange-500/20 active:scale-95 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isAdminLeaderboardLoading ? "animate-spin" : ""}`} />
                      <span>{isAdminLeaderboardLoading ? "লোড হচ্ছে..." : "সার্ভার রিফ্রেশ"}</span>
                    </button>
                  </div>
                </div>

                {/* Score Period Filter Buttons (Today, Week, Month, All Time) */}
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">
                    স্কোর ফিল্টার অনুযায়ী সাজান (Sort by Period):
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setAdminLeaderboardSortPeriod("today")}
                      className={`flex items-center justify-between p-3 rounded-2xl border text-xs font-black transition-all cursor-pointer ${
                        adminLeaderboardSortPeriod === "today"
                          ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 scale-[1.01]"
                          : "bg-emerald-50/50 hover:bg-emerald-50 text-emerald-800 border-emerald-200/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Flame className={`w-4 h-4 ${adminLeaderboardSortPeriod === "today" ? "text-emerald-200" : "text-emerald-600"}`} />
                        <span>Today Score (আজকের স্কোর)</span>
                      </div>
                      {adminLeaderboardSortPeriod === "today" && (
                        <Check className="w-4 h-4 stroke-[3]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAdminLeaderboardSortPeriod("week")}
                      className={`flex items-center justify-between p-3 rounded-2xl border text-xs font-black transition-all cursor-pointer ${
                        adminLeaderboardSortPeriod === "week"
                          ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20 scale-[1.01]"
                          : "bg-blue-50/50 hover:bg-blue-50 text-blue-800 border-blue-200/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Award className={`w-4 h-4 ${adminLeaderboardSortPeriod === "week" ? "text-blue-200" : "text-blue-600"}`} />
                        <span>Week Score (সাপ্তাহিক)</span>
                      </div>
                      {adminLeaderboardSortPeriod === "week" && (
                        <Check className="w-4 h-4 stroke-[3]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAdminLeaderboardSortPeriod("month")}
                      className={`flex items-center justify-between p-3 rounded-2xl border text-xs font-black transition-all cursor-pointer ${
                        adminLeaderboardSortPeriod === "month"
                          ? "bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-600/20 scale-[1.01]"
                          : "bg-purple-50/50 hover:bg-purple-50 text-purple-800 border-purple-200/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Calendar className={`w-4 h-4 ${adminLeaderboardSortPeriod === "month" ? "text-purple-200" : "text-purple-600"}`} />
                        <span>Month Score (মাসিক)</span>
                      </div>
                      {adminLeaderboardSortPeriod === "month" && (
                        <Check className="w-4 h-4 stroke-[3]" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setAdminLeaderboardSortPeriod("all_time")}
                      className={`flex items-center justify-between p-3 rounded-2xl border text-xs font-black transition-all cursor-pointer ${
                        adminLeaderboardSortPeriod === "all_time"
                          ? "bg-[#FF6A00] text-white border-[#FF6A00] shadow-md shadow-orange-500/20 scale-[1.01]"
                          : "bg-orange-50/50 hover:bg-orange-50 text-orange-800 border-orange-200/70"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Trophy className={`w-4 h-4 ${adminLeaderboardSortPeriod === "all_time" ? "text-orange-200" : "text-[#FF6A00]"}`} />
                        <span>All Time Score (সর্বকালীন)</span>
                      </div>
                      {adminLeaderboardSortPeriod === "all_time" && (
                        <Check className="w-4 h-4 stroke-[3]" />
                      )}
                    </button>
                  </div>
                </div>

                {/* List Limit Selection Buttons (10 / 20 / 30 / 40 / 50) & Search */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pt-2">
                  {/* Limit Filter Buttons */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-slate-500 flex items-center gap-1">
                      <ListFilter className="w-3.5 h-3.5 text-[#FF6A00]" />
                      <span>সর্বোচ্চ তালিকা সংখ্যা:</span>
                    </span>
                    <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200/70 gap-1">
                      {[10, 20, 30, 40, 50].map((limit) => (
                        <button
                          key={limit}
                          type="button"
                          onClick={() => setAdminLeaderboardVisibleLimit(limit)}
                          className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${
                            adminLeaderboardVisibleLimit === limit
                              ? "bg-[#FF6A00] text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                          }`}
                        >
                          {limit} জন
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Search Filter Box */}
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="নাম বা স্টুডেন্ট আইডি খুঁজুন..."
                      value={leaderboardSearchQuery}
                      onChange={(e) => setLeaderboardSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl pl-10 pr-9 py-2 text-xs font-bold text-slate-800 focus:outline-none transition-all"
                    />
                    {leaderboardSearchQuery && (
                      <button
                        onClick={() => setLeaderboardSearchQuery("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Active Filter Summary */}
                <div className="flex items-center justify-between text-xs font-extrabold text-slate-500 bg-slate-50/80 px-4 py-2.5 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>
                      সাজানো হয়েছে: <strong className="text-slate-800">
                        {adminLeaderboardSortPeriod === "today" ? "Today Score (আজকের স্কোর)"
                          : adminLeaderboardSortPeriod === "week" ? "Week Score (সাপ্তাহিক স্কোর)"
                          : adminLeaderboardSortPeriod === "month" ? "Month Score (মাসিক স্কোর)"
                          : "All Time Score (সর্বকালীন স্কোর)"}
                      </strong>
                    </span>
                  </div>
                  <div>
                    প্রদর্শন: <span className="text-[#FF6A00] font-black">{visibleLeaderboardUsers.length}</span> / {filteredLeaderboardUsers.length} জন
                  </div>
                </div>

                {/* Users Table */}
                <div className="overflow-x-auto border border-slate-100 rounded-2xl shadow-2xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[11px] font-black text-slate-500 uppercase border-b border-slate-200/80">
                        <th className="p-3.5">র‍্যাঙ্ক ও ইউজার</th>
                        <th className="p-3.5">স্টুডেন্ট আইডি</th>
                        <th className={`p-3.5 transition-colors ${adminLeaderboardSortPeriod === "today" ? "bg-emerald-50/70 text-emerald-900 font-extrabold" : ""}`}>
                          <div className="flex items-center gap-1">
                            <span>Today Score</span>
                            {adminLeaderboardSortPeriod === "today" && <ArrowDown className="w-3 h-3 text-emerald-600" />}
                          </div>
                        </th>
                        <th className={`p-3.5 transition-colors ${adminLeaderboardSortPeriod === "week" ? "bg-blue-50/70 text-blue-900 font-extrabold" : ""}`}>
                          <div className="flex items-center gap-1">
                            <span>Week Score</span>
                            {adminLeaderboardSortPeriod === "week" && <ArrowDown className="w-3 h-3 text-blue-600" />}
                          </div>
                        </th>
                        <th className={`p-3.5 transition-colors ${adminLeaderboardSortPeriod === "month" ? "bg-purple-50/70 text-purple-900 font-extrabold" : ""}`}>
                          <div className="flex items-center gap-1">
                            <span>Month Score</span>
                            {adminLeaderboardSortPeriod === "month" && <ArrowDown className="w-3 h-3 text-purple-600" />}
                          </div>
                        </th>
                        <th className={`p-3.5 transition-colors ${adminLeaderboardSortPeriod === "all_time" ? "bg-orange-50/70 text-orange-900 font-extrabold" : ""}`}>
                          <div className="flex items-center gap-1">
                            <span>All Time Score</span>
                            {adminLeaderboardSortPeriod === "all_time" && <ArrowDown className="w-3 h-3 text-[#FF6A00]" />}
                          </div>
                        </th>
                        <th className="p-3.5 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-700">
                      {visibleLeaderboardUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-12 text-slate-400 font-medium">
                            <Trophy className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                            কোনো লিডারবোর্ড তথ্য পাওয়া যায়নি।
                          </td>
                        </tr>
                      ) : (
                        visibleLeaderboardUsers.map((user, idx) => {
                          const rank = idx + 1;
                          return (
                            <tr key={user.id || idx} className="hover:bg-slate-50/80 transition-colors">
                              <td className="p-3.5 flex items-center gap-3">
                                <div className="w-7 text-center shrink-0">
                                  {rank === 1 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-600 font-black text-xs shadow-2xs">
                                      🥇
                                    </span>
                                  ) : rank === 2 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-200 text-slate-700 font-black text-xs">
                                      🥈
                                    </span>
                                  ) : rank === 3 ? (
                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-50 text-amber-700 font-black text-xs border border-amber-200">
                                      🥉
                                    </span>
                                  ) : (
                                    <span className="font-black text-slate-400 text-xs">{rank}</span>
                                  )}
                                </div>
                                <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                                  <img
                                    src={
                                      user.avatar_url ||
                                      `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=f1f5f9&color=475569`
                                    }
                                    alt={user.name}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                                <div>
                                  <div className="font-extrabold text-slate-900">{user.name}</div>
                                  {user.updated_at && (
                                    <div className="text-[10px] text-slate-400 font-normal">
                                      আপডেট: {new Date(user.updated_at).toLocaleDateString("bn-BD")}
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="p-3.5 font-mono text-slate-500 font-bold">{user.student_id || "—"}</td>
                              <td className={`p-3.5 font-black text-emerald-600 transition-colors ${adminLeaderboardSortPeriod === "today" ? "bg-emerald-50/40" : ""}`}>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-100">
                                  {user.today_score || 0} pt
                                </span>
                              </td>
                              <td className={`p-3.5 font-black text-blue-600 transition-colors ${adminLeaderboardSortPeriod === "week" ? "bg-blue-50/40" : ""}`}>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 border border-blue-100">
                                  {user.week_score || 0} pt
                                </span>
                              </td>
                              <td className={`p-3.5 font-black text-purple-600 transition-colors ${adminLeaderboardSortPeriod === "month" ? "bg-purple-50/40" : ""}`}>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-50 border border-purple-100">
                                  {user.month_score || 0} pt
                                </span>
                              </td>
                              <td className={`p-3.5 font-black text-[#FF6A00] transition-colors ${adminLeaderboardSortPeriod === "all_time" ? "bg-orange-50/40" : ""}`}>
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-orange-50 border border-orange-100">
                                  {user.all_time_score || 0} pt
                                </span>
                              </td>
                              <td className="p-3.5 text-right">
                                <button
                                  onClick={() => {
                                    setEditingLeaderboardUser(user);
                                    setEditUserName(user.name);
                                    setEditTodayScore(user.today_score || 0);
                                    setEditWeekScore(user.week_score || 0);
                                    setEditMonthScore(user.month_score || 0);
                                    setEditAllTimeScore(user.all_time_score || 0);
                                  }}
                                  className="bg-orange-50 hover:bg-orange-100 text-[#FF6A00] font-black px-3.5 py-1.5 rounded-xl border border-orange-200/60 cursor-pointer transition-all inline-flex items-center gap-1.5 active:scale-95"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>স্কোর মডিফাই</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

              </div>
            </div>
          )}

          {/* TAB 10: STAFF & RBAC MANAGEMENT */}
          {activeTab === "staff" && (
            <div className="space-y-6 animate-fade-in text-left">
              {/* Header & Quick Stats */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full">
                        RBAC Security
                      </span>
                      <span className="text-[11px] font-black text-slate-400">
                        মোট {adminStaffList.length} জন কর্মী
                      </span>
                    </div>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-800 flex items-center gap-2">
                      <ShieldCheck className="w-5 h-5 text-purple-600" />
                      <span>স্টাফ ও রোল-বেসড এক্সেস কন্ট্রোল (Staff & RBAC Directory)</span>
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      অ্যাডমিন, সুপারভাইজার ও এডিটরদের এক্সেস ম্যানেজমেন্ট, রোল অনুমোদন ও পারমিশন কন্ট্রোল করুন।
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5 flex-wrap">
                    <button
                      onClick={async () => {
                        const fresh = await fetchAdminStaffFromDb(true);
                        setAdminStaffList(fresh);
                        triggerNotification("success", "স্টাফ তালিকা রিলোড করা হয়েছে!");
                      }}
                      className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-3.5 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all active:scale-95"
                    >
                      <RotateCw className="w-3.5 h-3.5 text-purple-600" />
                      <span>রিফ্রেশ (Sync DB)</span>
                    </button>

                    <button
                      onClick={() => setNewStaffModalOpen(true)}
                      className="inline-flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl text-xs font-black cursor-pointer transition-all shadow-md shadow-purple-500/20 active:scale-95"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>+ নতুন স্টাফ যোগ করুন</span>
                    </button>
                  </div>
                </div>

                {/* Stat Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  <div className="p-3.5 bg-purple-50/70 border border-purple-100 rounded-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-black">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-purple-800 uppercase block">প্রধান অ্যাডমিন</span>
                      <span className="text-base font-black text-purple-950">
                        {adminStaffList.filter(s => s.role === "admin").length} জন
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black">
                      <UserCog className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-blue-800 uppercase block">সুপারভাইজার</span>
                      <span className="text-base font-black text-blue-950">
                        {adminStaffList.filter(s => s.role === "supervisor").length} জন
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-emerald-50/70 border border-emerald-100 rounded-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-emerald-800 uppercase block">এডিটর</span>
                      <span className="text-base font-black text-emerald-950">
                        {adminStaffList.filter(s => s.role === "editor").length} জন
                      </span>
                    </div>
                  </div>

                  <div className="p-3.5 bg-amber-50/70 border border-amber-100 rounded-2xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-black">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold text-amber-800 uppercase block">পেন্ডিং আবেদন</span>
                      <span className="text-base font-black text-amber-950">
                        {adminStaffList.filter(s => s.status === "pending").length} টি
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pending Requests Banner (if any) */}
                {adminStaffList.some(s => s.status === "pending") && (
                  <div className="p-4 sm:p-5 bg-amber-50/90 border border-amber-200 rounded-2xl space-y-3">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                      <h4 className="font-extrabold text-xs sm:text-sm text-amber-900">
                        অপেক্ষমাণ এক্সেস আবেদন ({adminStaffList.filter(s => s.status === "pending").length} টি)
                      </h4>
                    </div>
                    <div className="divide-y divide-amber-200/70">
                      {adminStaffList.filter(s => s.status === "pending").map((pending) => (
                        <div key={pending.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="font-black text-xs text-slate-900">{pending.name}</span>
                              <span className="text-[10px] font-extrabold bg-amber-200 text-amber-900 px-2 py-0.5 rounded">
                                কাঙ্ক্ষিত রোল: {getRoleLabelBangla(pending.role)}
                              </span>
                            </div>
                            <div className="text-[11px] font-semibold text-slate-600 flex items-center gap-3 flex-wrap">
                              <span>✉ {pending.email}</span>
                              {pending.phone && <span>☎ {pending.phone}</span>}
                              <span>আবেদনের সময়: {formatDisplayDate(pending.createdAt)}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              onClick={() => handleApproveStaff(pending.id, "editor")}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black px-3 py-1.5 rounded-lg shadow-sm cursor-pointer transition-all active:scale-95 flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>এডিটর হিসেবে অনুমোদন</span>
                            </button>
                            <button
                              onClick={() => handleApproveStaff(pending.id, "supervisor")}
                              className="bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-black px-3 py-1.5 rounded-lg shadow-sm cursor-pointer transition-all active:scale-95 flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>সুপারভাইজার অনুমোদন</span>
                            </button>
                            <button
                              onClick={() => handleApproveStaff(pending.id, "admin")}
                              className="bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-black px-3 py-1.5 rounded-lg shadow-sm cursor-pointer transition-all active:scale-95 flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>অ্যাডমিন অনুমোদন</span>
                            </button>
                            <button
                              onClick={() => handleDeleteStaff(pending.id)}
                              className="bg-rose-100 hover:bg-rose-200 text-rose-700 text-[11px] font-black px-2.5 py-1.5 rounded-lg cursor-pointer transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Filters */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="নাম, ইমেইল বা ফোন নম্বর দিয়ে খুঁজুন..."
                      value={staffSearchQuery}
                      onChange={(e) => setStaffSearchQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-2xl pl-10 pr-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={staffRoleFilter}
                      onChange={(e) => setStaffRoleFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="all">সকল রোল (All Roles)</option>
                      <option value="admin">প্রধান এডমিন (Admin)</option>
                      <option value="supervisor">সুপারভাইজার (Supervisor)</option>
                      <option value="editor">এডিটর (Editor)</option>
                    </select>

                    <select
                      value={staffStatusFilter}
                      onChange={(e) => setStaffStatusFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
                    >
                      <option value="all">সকল স্ট্যাটাস (All Status)</option>
                      <option value="active">সক্রিয় (Active)</option>
                      <option value="pending">পেন্ডিং (Pending)</option>
                      <option value="suspended">স্থগিত (Suspended)</option>
                    </select>
                  </div>
                </div>

                {/* Staff Table */}
                <div className="overflow-x-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-[11px] font-black text-slate-400 uppercase border-b border-slate-100">
                        <th className="p-3.5">স্টাফ মেম্বার</th>
                        <th className="p-3.5">যোগাযোগ</th>
                        <th className="p-3.5">রোল / পদবী</th>
                        <th className="p-3.5">স্ট্যাটাস</th>
                        <th className="p-3.5">অনুমতি ও এক্সেস</th>
                        <th className="p-3.5">লাস্ট লগইন</th>
                        <th className="p-3.5 text-right">অ্যাকশন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-700">
                      {adminStaffList
                        .filter((staff) => {
                          const q = staffSearchQuery.toLowerCase();
                          const matchSearch =
                            !q ||
                            staff.name.toLowerCase().includes(q) ||
                            staff.email.toLowerCase().includes(q) ||
                            (staff.phone && staff.phone.includes(q));
                          const matchRole = staffRoleFilter === "all" || staff.role === staffRoleFilter;
                          const matchStatus = staffStatusFilter === "all" || staff.status === staffStatusFilter;
                          return matchSearch && matchRole && matchStatus;
                        })
                        .map((staff, idx) => {
                          const isMaster =
                            staff.isPrimaryMaster ||
                            staff.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase();
                          const statusMeta = getStatusLabelBangla(staff.status);

                          return (
                            <tr key={staff.id || idx} className="hover:bg-slate-50/80 transition-colors">
                              {/* Member Info */}
                              <td className="p-3.5">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-800 border border-purple-200 flex items-center justify-center font-black text-xs shrink-0">
                                    {staff.name ? staff.name.charAt(0).toUpperCase() : "U"}
                                  </div>
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-extrabold text-slate-900">{staff.name}</span>
                                      {isMaster && (
                                        <span className="text-[9px] font-black bg-purple-600 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">
                                          Master
                                        </span>
                                      )}
                                    </div>
                                    <span className="text-[11px] text-slate-400 block font-mono">
                                      {staff.email}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* Phone / Contact */}
                              <td className="p-3.5 font-mono text-slate-600">
                                {staff.phone || "—"}
                              </td>

                              {/* Role Selector */}
                              <td className="p-3.5">
                                {isMaster ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-black bg-purple-100 text-purple-900 border border-purple-200 px-2.5 py-1 rounded-xl">
                                    <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                                    <span>প্রধান অ্যাডমিন</span>
                                  </span>
                                ) : (
                                  <select
                                    value={staff.role}
                                    onChange={(e) => handleUpdateStaffRole(staff.id, e.target.value as AdminRole)}
                                    className={`text-[11px] font-black px-2.5 py-1 rounded-xl border focus:outline-none cursor-pointer ${
                                      staff.role === "admin"
                                        ? "bg-purple-50 text-purple-900 border-purple-200"
                                        : staff.role === "supervisor"
                                        ? "bg-blue-50 text-blue-900 border-blue-200"
                                        : "bg-emerald-50 text-emerald-900 border-emerald-200"
                                    }`}
                                  >
                                    <option value="editor">এডিটর (Editor)</option>
                                    <option value="supervisor">সুপারভাইজার (Supervisor)</option>
                                    <option value="admin">প্রধান এডমিন (Admin)</option>
                                  </select>
                                )}
                              </td>

                              {/* Status Badge */}
                              <td className="p-3.5">
                                <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-0.5 rounded-full border ${statusMeta.bg} ${statusMeta.textCol}`}>
                                  <span className={`w-1.5 h-1.5 rounded-full ${
                                    staff.status === "active" ? "bg-emerald-500" : staff.status === "pending" ? "bg-amber-500" : "bg-rose-500"
                                  }`}></span>
                                  <span>{statusMeta.text}</span>
                                </span>
                              </td>

                              {/* Permissions summary */}
                              <td className="p-3.5 text-[11px]">
                                {staff.role === "admin" ? (
                                  <span className="text-purple-700 font-extrabold">পূর্ণ ক্ষমতা (Full Control)</span>
                                ) : staff.role === "supervisor" ? (
                                  <span className="text-blue-700 font-extrabold">প্রশ্ন, ইউজার, অফার ও কোর্স</span>
                                ) : (
                                  <span className="text-emerald-700 font-extrabold">শুধুমাত্র প্রশ্ন তৈরি ও এডিট</span>
                                )}
                              </td>

                              {/* Last Login / Joined */}
                              <td className="p-3.5 text-[11px] text-slate-500 font-medium">
                                {staff.lastLoginAt ? formatDisplayDate(staff.lastLoginAt) : "লগইন হয়নি"}
                              </td>

                              {/* Actions */}
                              <td className="p-3.5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  {!isMaster && (
                                    <>
                                      <button
                                        onClick={() => handleToggleStaffStatus(staff.id)}
                                        title={staff.status === "active" ? "সাসপেন্ড করুন" : "সক্রিয় করুন"}
                                        className={`px-2.5 py-1 rounded-xl text-[11px] font-black border transition-all cursor-pointer ${
                                          staff.status === "active"
                                            ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"
                                            : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                                        }`}
                                      >
                                        {staff.status === "active" ? "সাসপেন্ড" : "সক্রিয় করুন"}
                                      </button>

                                      <button
                                        onClick={() => handleDeleteStaff(staff.id)}
                                        title="অ্যাকাউন্ট ডিলিট করুন"
                                        className="p-1.5 bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-xl transition-all cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </>
                                  )}
                                  {isMaster && (
                                    <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
                                      রক্ষিত (Protected)
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {/* Role Matrix Helper Cards */}
                <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-3">
                  <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-purple-600" />
                    <span>রোল ও পারমিশন গাইডলাইন (RBAC Access Levels)</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-xs">
                    <div className="bg-white p-3.5 rounded-xl border border-purple-100 space-y-1">
                      <span className="font-black text-purple-800 block">১. প্রধান অ্যাডমিন (Super Admin)</span>
                      <p className="text-[11px] text-slate-600 font-medium">
                        সকল ফিচারে পূর্ণ নিয়ন্ত্রণ: প্রশ্ন তৈরি/এডিট, ইউজার ব্যান/আনব্যান, অফার, প্যাকেজ, কোর্স, সুইচ সেটিংস এবং নতুন স্টাফ যোগ ও রোল পরিবর্তন।
                      </p>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-blue-100 space-y-1">
                      <span className="font-black text-blue-800 block">২. সুপারভাইজার (Supervisor)</span>
                      <p className="text-[11px] text-slate-600 font-medium">
                        প্রশ্নপত্র তৈরি, প্রশ্ন এডিট, ইউজার পরিচালনা, ব্যানার-অফার, প্যাকেজ ও কোর্স ম্যানেজ করতে পারবেন। স্টাফ পরিবর্তন করতে পারবেন না।
                      </p>
                    </div>

                    <div className="bg-white p-3.5 rounded-xl border border-emerald-100 space-y-1">
                      <span className="font-black text-emerald-800 block">৩. এডিটর (Editor)</span>
                      <p className="text-[11px] text-slate-600 font-medium">
                        শুধুমাত্র প্রশ্ন ব্যাংকে নতুন প্রশ্ন যুক্ত করা এবং বিদ্যমান প্রশ্ন এডিট করার ক্ষমতা পাবেন। অন্যান্য স্পর্শকাতর মেনু দেখতে পাবেন না।
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>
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
          {/* VIEW L: PRIVACY POLICIES HUB (ADMIN ONLY)                 */}
          {/* ========================================================= */}
          {activeTab === "privacy_policies" && canManageStaff(currentStaffSession) && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-7 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                        প্রাইভেসি পলিসি ম্যানেজমেন্ট (Privacy Policy)
                      </h2>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5">
                        আপনার ওয়েবসাইটে যুক্ত করা সকল অ্যাপের অফিশিয়াল প্রাইভেসি পলিসি এখান থেকে এক ক্লিকে দেখুন ও লিংক শেয়ার করুন।
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-black self-start sm:self-center">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>মোট ২টি পলিসি যুক্ত আছে</span>
                  </span>
                </div>

                {/* Policy Cards List (Job Master first, BrainBox Trivia below it) */}
                <div className="space-y-4">
                  {/* 1. Job Master Privacy Policy */}
                  <div className="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-orange-50/50 to-white p-5 space-y-4 shadow-2xs">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-[#FF6A00] text-white flex items-center justify-center shadow-sm shadow-orange-500/25 shrink-0">
                          <GraduationCap className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-black text-slate-900">
                              ১. Job Master — Privacy Policy
                            </h3>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black">
                              <Eye className="w-3 h-3" />
                              ইউজার সাইটে দৃশ্যমান
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-600">
                            Job Master ওয়েবসাইট এবং অ্যান্ড্রয়েড অ্যাপের মূল গোপনীয়তা নীতি (ইউজার সেকশন ও প্রোফাইল ড্রয়ারে সংযুক্ত)।
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 pt-0.5 break-all">
                            <Globe className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
                            <span>https://jobmaster.com.bd/privacy-policy</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href="/privacy-policy"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FF6A00] hover:bg-[#e65f00] text-white text-xs font-black shadow-sm shadow-orange-500/25 active:scale-95 transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>এক ক্লিকে দেখুন</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            const url = "https://jobmaster.com.bd/privacy-policy";
                            navigator.clipboard?.writeText(url);
                            setCopiedPolicyUrl(url);
                            triggerNotification("success", "Job Master প্রাইভেসি পলিসি লিংক কপি হয়েছে!");
                            setTimeout(() => setCopiedPolicyUrl(null), 2500);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-black active:scale-95 transition-all cursor-pointer"
                        >
                          {copiedPolicyUrl === "https://jobmaster.com.bd/privacy-policy" ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">কপি হয়েছে</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>লিংক কপি</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 2. BrainBox Trivia Privacy Policy (Admin + Direct Link Only) */}
                  <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 to-white p-5 space-y-4 shadow-2xs">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm shadow-indigo-500/25 shrink-0">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-black text-slate-900">
                              ২. BrainBox Trivia — Privacy Policy
                            </h3>
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-black">
                              <EyeOff className="w-3 h-3 text-indigo-600" />
                              শুধু ডাইরেক্ট লিংক (ইউজার সাইটে হাইড)
                            </span>
                          </div>
                          <p className="text-xs font-medium text-slate-600">
                            BrainBox Trivia মোবাইল অ্যাপ ও Google Play Console এর জন্য স্বতন্ত্র প্রাইভেসি পলিসি। ইউজার সাইটে কোথাও এটি দেখানো হয় না।
                          </p>
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 pt-0.5 break-all">
                            <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span>https://jobmaster.com.bd/brainbox-trivia-privacy-policy</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href="/brainbox-trivia-privacy-policy"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm shadow-indigo-500/25 active:scale-95 transition-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>এক ক্লিকে দেখুন</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            const url = "https://jobmaster.com.bd/brainbox-trivia-privacy-policy";
                            navigator.clipboard?.writeText(url);
                            setCopiedPolicyUrl(url);
                            triggerNotification("success", "BrainBox Trivia প্রাইভেসি পলিসি লিংক কপি হয়েছে!");
                            setTimeout(() => setCopiedPolicyUrl(null), 2500);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-black active:scale-95 transition-all cursor-pointer"
                        >
                          {copiedPolicyUrl === "https://jobmaster.com.bd/brainbox-trivia-privacy-policy" ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">কপি হয়েছে</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>লিংক কপি</span>
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedPrivacyPolicyId(
                              expandedPrivacyPolicyId === "brainbox" ? null : "brainbox"
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-black active:scale-95 transition-all cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>{expandedPrivacyPolicyId === "brainbox" ? "প্রিভিউ বন্ধ করুন" : "এখানে পড়ুন"}</span>
                        </button>
                      </div>
                    </div>

                    {expandedPrivacyPolicyId === "brainbox" && (
                      <div className="mt-3 pt-4 border-t border-indigo-100">
                        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 text-xs text-slate-700 space-y-2.5 leading-relaxed">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <span className="font-black text-sm text-slate-900">
                              Privacy Policy for BrainBox Trivia
                            </span>
                            <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                              Contact: mobileseba247@gmail.com
                            </span>
                          </div>
                          <p>
                            <strong>1. Information We Collect:</strong> User Profile Data (display name, email, custom bio, avatar via Google Auth/email), Gameplay &amp; Performance Statistics (quiz answers, scores, daily streaks, coin balances, power-up inventory, rankings), Device Identifiers &amp; Technical Data (device model, OS, unique IDs, IP address, Google Advertising ID / AAID), and Usage &amp; Log Data.
                          </p>
                          <p>
                            <strong>2. Third-Party Services:</strong> Google AdMob (App Open, Banner, Interstitial, Rewarded Video Ads), Google Play Services, and Supabase (secure profile, leaderboard, and quiz storage).
                          </p>
                          <p>
                            <strong>3. How We Use Information:</strong> Provide &amp; maintain app features, personalize gameplay &amp; global leaderboards, serve ads/rewards, and monitor security &amp; crash analytics.
                          </p>
                          <p>
                            <strong>4. Children&apos;s Privacy:</strong> Not intended for children under age 16. Any inadvertently collected data from under-16 users is deleted immediately upon notice.
                          </p>
                          <p>
                            <strong>5–8. Retention, Deletion, Security &amp; Contact:</strong> Account/data deletion requests can be sent anytime to <strong>mobileseba247@gmail.com</strong>. Protected via HTTPS/TLS and role-restricted storage.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </main>

        {/* 3. EDIT QUESTION MODAL */}
        {editingQuestion && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto text-left space-y-5 relative animate-fade-in">
              <button 
                onClick={() => setEditingQuestion(null)}
                className="absolute top-5 right-5 p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-500 hover:text-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-7 h-7 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center shrink-0">
                  <Pencil className="w-4 h-4 stroke-[2.5px]" />
                </div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                  প্রশ্ন এডিট ও আপডেট করুন (Edit MCQ Question)
                </h3>
              </div>

              <form onSubmit={handleUpdateQuestion} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Question Text & Media */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      প্রশ্ন (Question Text)
                    </label>
                    <input 
                      type="text"
                      placeholder="যেমন: নিচের কোন চিত্রটি সঠিক?"
                      value={editQuestionText}
                      onChange={(e) => setEditQuestionText(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                    />
                    <QuestionMediaInput
                      label="প্রশ্নের চিত্র"
                      value={editQuestionImage}
                      onChange={setEditQuestionImage}
                      folder="questions"
                      compact
                    />
                  </div>

                  {/* Subject Selector */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                      বিষয় নির্বাচন (MCQ Subject Group)
                    </label>
                    <select
                      value={editSubjectName}
                      onChange={(e) => setEditSubjectName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                    >
                      {ALL_ADMIN_MCQ_SUBJECTS.map((sub) => (
                        <option key={sub} value={sub}>{sub === QUESTION_BANK_SUBJECT ? "আউটডেটেড" : sub}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Options inputs */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                    সম্ভাব্য অপশনসমূহ (4 MCQ Options)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {editOptions.map((opt, idx) => (
                      <div key={idx} className="space-y-1.5 bg-slate-50/40 p-2 rounded-2xl border border-slate-100">
                        <span className="text-[9px] font-black text-slate-400 pl-1 font-sans">অপশন {idx + 1}</span>
                        <input 
                          type="text"
                          placeholder={`অপশন ${idx + 1} (টেক্সট বা চিত্র দিন)`}
                          value={opt}
                          onChange={(e) => handleEditOptionChange(idx, e.target.value)}
                          className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                        />
                        <QuestionMediaInput
                          label={`অপশন ${idx + 1} চিত্র`}
                          value={editOptionImages[idx] || ""}
                          onChange={(val) => handleEditOptionImageChange(idx, val)}
                          folder="options"
                          compact
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Correct Answer Index Selector */}
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                    সঠিক উত্তর নির্বাচন (Correct Option Index)
                  </label>
                  <select
                    value={editCorrectOptionIdx}
                    onChange={(e) => setEditCorrectOptionIdx(parseInt(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all text-slate-800 cursor-pointer"
                  >
                    <option value={0}>অপশন ১ (Option 1)</option>
                    <option value={1}>অপশন ২ (Option 2)</option>
                    <option value={2}>অপশন ৩ (Option 3)</option>
                    <option value={3}>অপশন ৪ (Option 4)</option>
                  </select>
                </div>

                {/* Explanation - Full Width across Popup */}
                <div className="space-y-1.5 w-full">
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                    বিশ্লেষণ বা ব্যাখ্যা (Explanation - Multi-line auto-expand)
                  </label>
                  <textarea 
                    rows={3}
                    placeholder="যেমন: মেঘনা নদী বাংলাদেশের দীর্ঘতম ও বৃহত্তম নদী।&#10;প্রয়োজনে এন্টার চেপে নতুন লাইনে বিস্তারিত ব্যাখ্যা লিখুন..."
                    value={editExplanation}
                    onChange={(e) => {
                      setEditExplanation(e.target.value);
                      e.target.style.height = "auto";
                      e.target.style.height = `${e.target.scrollHeight}px`;
                    }}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 resize-y min-h-[100px] leading-relaxed"
                  />
                  <QuestionMediaInput
                    label="ব্যাখ্যার ডায়াগ্রাম"
                    value={editExplanationImage}
                    onChange={setEditExplanationImage}
                    folder="explanations"
                    compact
                  />
                  
                  {/* Live Math / Markdown Preview */}
                  {editExplanation && (
                    <div className="mt-2 p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-1">
                      <span className="text-[10px] font-extrabold text-[#FF6A00] uppercase block">
                        {"\uD83D\uDCD0"} লাইভ গাণিতিক সংকেত প্রাকদর্শন (Live Math Preview):
                      </span>
                      <MathRenderer content={editExplanation} />
                    </div>
                  )}
                </div>

                {/* Action buttons */}
                <div className="pt-4 border-t border-slate-50 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setEditingQuestion(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl active:scale-95 transition-all cursor-pointer animate-fade-in"
                  >
                    বাতিল করুন
                  </button>
                  <button
                    type="submit"
                    disabled={dbLoading}
                    className="bg-[#FF6A00] hover:bg-orange-600 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-6 py-3 rounded-2xl active:scale-95 transition-all shadow-md shadow-orange-500/10 cursor-pointer flex items-center gap-1.5"
                  >
                    {dbLoading ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4 stroke-[2.5px]" />
                    )}
                    আপডেট করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}



        {/* VIEW FULL EXAM PAPER MODAL */}
        {viewingExamPaper && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
            <div className="bg-white rounded-[2rem] max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-100">
              
              {/* Modal Header */}
              <div className="p-5 sm:p-6 bg-[#1A0B2E] text-white flex items-center justify-between shrink-0">
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-black bg-[#FF6A00] text-white px-2.5 py-0.5 rounded-full uppercase">
                      {(COURSES.find(c => c.id === viewingExamPaper.course)?.name || viewingExamPaper.course).toUpperCase()}
                    </span>
                    <span className="text-[10px] font-extrabold bg-white/10 text-slate-200 px-2.5 py-0.5 rounded-full uppercase">
                      {viewingExamPaper.examType}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-black text-white">{viewingExamPaper.title}</h2>
                  {viewingExamPaper.topic && viewingExamPaper.topic.trim() !== "" && (
                    <p className="text-xs text-purple-200 font-medium">টপিক: {viewingExamPaper.topic}</p>
                  )}
                </div>

                <button
                  onClick={() => setViewingExamPaper(null)}
                  className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer shrink-0"
                  title="বন্ধ করুন"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Exam Info Metadata Bar */}
              <div className="bg-purple-50/70 border-b border-purple-100 p-4 grid grid-cols-2 sm:grid-cols-5 gap-3 text-left">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট সময়</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-purple-600" />
                    {Math.floor(viewingExamPaper.totalDurationSeconds / 60)} মিনিট
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট প্রশ্ন</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-purple-600" />
                    {viewingExamPaper.questionCount || (viewingExamPaper.questions || []).length} টি
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">মোট মার্কস</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-purple-600" />
                    {viewingExamPaper.totalMarks || viewingExamPaper.questionCount}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">তৈরির তারিখ</span>
                  <span className="text-xs sm:text-sm font-black text-purple-900 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-purple-600" />
                    {viewingExamPaper.examDate}
                  </span>
                </div>

                <div className="space-y-0.5">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase block">রিয়েল পরীক্ষার্থী</span>
                  <span className="text-xs sm:text-sm font-black text-emerald-700 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-emerald-600" />
                    {toBanglaDigits(examParticipantCounts[viewingExamPaper.id] || 0)} জন
                  </span>
                </div>
              </div>

              {/* Questions List with Correct Answers Highlighted in Green */}
              <div className="p-5 sm:p-6 overflow-y-auto space-y-6 flex-1 text-left">
                {!viewingExamPaper.questions ? (
                  <div className="py-12 text-center text-purple-600 font-bold flex items-center justify-center gap-2">
                    <RefreshCw className="w-5 h-5 animate-spin text-purple-600" />
                    <span>প্রশ্নপত্র লোড করা হচ্ছে...</span>
                  </div>
                ) : viewingExamPaper.questions.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 font-bold">
                    এই প্রশ্নপত্রে কোনো প্রশ্ন সংরক্ষিত নেই।
                  </div>
                ) : (
                  viewingExamPaper.questions.map((q, qIndex) => {
                    const normQ = normalizeQuestion(q);
                    return (
                      <div key={q.id || qIndex} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                        <div className="flex items-start gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#1A0B2E] text-white text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                            {qIndex + 1}
                          </span>
                          <div className="space-y-2 flex-1">
                            { (normQ.questionText || normQ.question) && (
                              <h4 className="text-sm font-extrabold text-slate-900 leading-snug">
                                <MathRenderer content={normQ.questionText || normQ.question} />
                              </h4>
                            )}
                            <QuestionMedia media={normQ.questionImage} variant="question" alt="প্রশ্নের চিত্র" />
                            {normQ.subjectName && (
                              <span className="inline-block text-[10px] font-extrabold bg-purple-100 text-purple-800 px-2 py-0.5 rounded">
                                {normQ.subjectName}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-8">
                          {normQ.options.map((opt, optIndex) => {
                            const rawQ = q as any;
                            const isCorrect = optIndex === normQ.correctOptionIndex || optIndex === rawQ?.correctIndex || optIndex === rawQ?.correctOptionIndex || opt === rawQ?.correctAnswer || optIndex.toString() === rawQ?.correctAnswer;
                            const optImg = normQ.optionImages?.[optIndex];
                            return (
                              <div
                                key={optIndex}
                                className={`p-2.5 rounded-xl text-xs font-extrabold border transition-all flex items-start justify-between gap-2 ${
                                  isCorrect
                                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 shadow-2xs font-black"
                                    : "bg-white border-slate-200 text-slate-700 opacity-80"
                                }`}
                              >
                                <span className="flex items-start gap-1.5 flex-1 min-w-0">
                                  <span>{String.fromCharCode(65 + optIndex)}.</span>
                                  <div className="space-y-1 flex-1 min-w-0">
                                    {opt && <MathRenderer content={opt} />}
                                    <QuestionMedia media={optImg} variant="option" alt={`অপশন ${optIndex + 1}`} />
                                  </div>
                                </span>
                                {isCorrect && (
                                  <span className="text-[10px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0">
                                    <Check className="w-3 h-3" /> সঠিক উত্তর
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation */}
                        {(normQ.explanation || normQ.explanationImage) && (
                          <div className="ml-8 mt-2 p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl text-xs text-amber-950 space-y-2">
                            <span className="font-extrabold text-amber-800 block">ব্যাখ্যা:</span>
                            {normQ.explanation && <MathRenderer content={normQ.explanation} />}
                            <QuestionMedia media={normQ.explanationImage} variant="explanation" alt="ব্যাখ্যার চিত্র" />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">
                  মোট {viewingExamPaper.questions?.length || 0} টি প্রশ্ন প্রদর্শিত হচ্ছে
                </span>
                <button
                  onClick={() => setViewingExamPaper(null)}
                  className="bg-slate-900 hover:bg-black text-white font-black text-xs px-6 py-2.5 rounded-xl cursor-pointer transition-all"
                >
                  বন্ধ করুন (Close)
                </button>
              </div>

            </div>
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
                <div className="w-8 h-8 bg-orange-50 text-[#FF6A00] rounded-xl flex items-center justify-center shrink-0">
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
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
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
                    className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md shadow-orange-500/20 cursor-pointer transition-all"
                  >
                    স্কোর সেভ করুন (Save Changes)
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DIRECT ADD NEW STAFF MODAL */}
        {newStaffModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-2xl max-w-md w-full space-y-5 relative animate-fade-in text-left">
              <button
                onClick={() => setNewStaffModalOpen(false)}
                className="absolute top-5 right-5 p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-500 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                    নতুন স্টাফ মেম্বার যোগ করুন
                  </h3>
                  <p className="text-[11px] text-slate-400 font-bold">
                    সরাসরি সক্রিয় একাউন্ট তৈরি করে ভূমিকা বরাদ্দ করুন
                  </p>
                </div>
              </div>

              <form onSubmit={handleAddNewStaffDirect} className="space-y-4">
                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    পুরো নাম (Full Name)
                  </label>
                  <input
                    type="text"
                    placeholder="যেমন: মোঃ কামরুল ইসলাম"
                    value={newStaffName}
                    onChange={(e) => setNewStaffName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    ইমেইল এড্রেস (Email)
                  </label>
                  <input
                    type="email"
                    placeholder="staff@example.com"
                    value={newStaffEmail}
                    onChange={(e) => setNewStaffEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    মোবাইল নম্বর (Phone - ঐচ্ছিক)
                  </label>
                  <input
                    type="tel"
                    placeholder="017xxxxxxxx"
                    value={newStaffPhone}
                    onChange={(e) => setNewStaffPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    পাসওয়ার্ড সেট করুন (Password)
                  </label>
                  <div className="relative">
                    <input
                      type={showNewStaffPassword ? "text" : "password"}
                      placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড..."
                      value={newStaffPassword}
                      onChange={(e) => setNewStaffPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl pl-3.5 pr-10 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewStaffPassword(!showNewStaffPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                      title={showNewStaffPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                    >
                      {showNewStaffPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    রোল / পদবী নির্ধারণ করুন
                  </label>
                  <select
                    value={newStaffRole}
                    onChange={(e) => setNewStaffRole(e.target.value as AdminRole)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-600 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="editor">এডিটর (Editor - শুধুমাত্র প্রশ্ন তৈরি ও এডিট)</option>
                    <option value="supervisor">সুপারভাইজার (Supervisor - প্রশ্ন, অফার, প্যাকেজ, ইউজার)</option>
                    <option value="admin">প্রধান এডমিন (Super Admin - সম্পূর্ণ ক্ষমতা)</option>
                  </select>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setNewStaffModalOpen(false)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="bg-purple-600 hover:bg-purple-700 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md shadow-purple-500/20 cursor-pointer transition-all active:scale-95"
                  >
                    স্টাফ যুক্ত করুন (Add Staff)
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* 30-SECOND BOTTOM UNDO BAR FOR RESETTING PAPER QUESTIONS   */}
        {/* ========================================================= */}
        {paperResetUndo && activeTab === "exam_papers" && (
          <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[115] w-[calc(100%-1.5rem)] max-w-lg animate-fade-in">
            <div className="bg-slate-900 text-white border border-slate-700/90 shadow-2xl rounded-2xl overflow-hidden">
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
                    <RotateCcw className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-black text-white truncate">
                      {paperResetUndo.questions.length} টি যুক্ত প্রশ্ন মুছে ফেলা হয়েছে
                    </p>
                    <p className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5 mt-0.5">
                      <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                      <span>ফিরিয়ে আনতে বাকি: <span className="text-amber-400 font-black">{paperResetUndoSeconds} সেকেন্ড</span></span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleUndoResetPaperQuestions}
                    className="px-3.5 py-2 rounded-xl bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 stroke-[2.5px]" />
                    <span>আনডু (Undo)</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearPaperResetUndo}
                    className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    title="বন্ধ করুন"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="h-1 w-full bg-slate-800">
                <div
                  className="h-full bg-[#FF6A00] transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(0, (paperResetUndoSeconds / 30) * 100))}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* GLOBAL DELETE WARNING CONFIRMATION MODAL (ALL ADMIN TABS) */}
        {/* ========================================================= */}
        {deleteConfirmModal && (
          <div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
            onClick={() => {
              if (!isExecutingDeleteConfirm) setDeleteConfirmModal(null);
            }}
          >
            <div
              className="w-full max-w-md bg-white rounded-[2rem] border border-rose-100 shadow-2xl overflow-hidden text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-5 sm:p-6 bg-rose-50/70 border-b border-rose-100 flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 shadow-xs">
                  <AlertOctagon className="w-6 h-6 stroke-[2.2px]" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-black text-base text-slate-900 leading-snug">
                    {deleteConfirmModal.title || "ডিলেট সতর্কবার্তা!"}
                  </h3>
                  <p className="text-[11px] font-bold text-rose-600 mt-0.5">
                    অনুমতি দিলে এটি মুছে ফেলা হবে
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isExecutingDeleteConfirm}
                  onClick={() => setDeleteConfirmModal(null)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors cursor-pointer disabled:opacity-40"
                  title="বন্ধ করুন"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                {deleteConfirmModal.itemName && (
                  <div className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs font-black text-slate-800 break-words">
                    {deleteConfirmModal.itemName}
                  </div>
                )}

                <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                  {deleteConfirmModal.message}
                </p>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={isExecutingDeleteConfirm}
                    onClick={() => setDeleteConfirmModal(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold transition-all cursor-pointer disabled:opacity-50"
                  >
                    বাতিল করুন
                  </button>
                  <button
                    type="button"
                    disabled={isExecutingDeleteConfirm}
                    onClick={handleExecuteDeleteConfirm}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-md shadow-rose-500/20 transition-all active:scale-95 cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>
                      {isExecutingDeleteConfirm
                        ? "ডিলেট হচ্ছে..."
                        : deleteConfirmModal.confirmLabel || "হ্যাঁ, ডিলেট করুন"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
