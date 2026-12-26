"use client";

import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";
import MathRenderer from "@/src/components/MathRenderer";
import QuestionMedia from "@/src/components/QuestionMedia";
import { QuizGiftBanner, QuizGiftRulesModal } from "@/src/components/QuizGiftBanner";
import {
  QUESTIONS_SELECT_FULL,
  QUESTIONS_SELECT_BASE,
  isMissingMediaColumnError,
  extractQuestionMediaFields,
  hasAnyOptionImages,
} from "@/src/lib/question_media";
import { submitLiveQuizScore, normalizeEmail } from "@/src/lib/leaderboard";
import ProfileDashboardStats from "@/src/components/ProfileDashboardStats";
import {
  EMPTY_USER_STATS,
  UserQuestionStats,
  UserQuestionStatsDelta,
  addUserStatsDelta,
  buildUserStatsKey,
  fetchServerUserStats,
  getLocalUserStats,
  incrementServerUserStats,
  mergeUserStatsMax,
  saveLocalUserStats,
} from "@/src/lib/user_stats";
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
  Globe,
  GraduationCap,
  FileText,
  Briefcase,
  Users,
  Home as HomeIcon,
  Calendar,
  ClipboardList,
  CircleUser,
  Plus,
  Trash2,
  ArrowLeft,
  Volume2,
  VolumeX,
  Flame,
  Clock,
  Sparkles,
  Bookmark,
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
  LayoutGrid,
  Newspaper,
  TrendingUp,
  User,
  Lock,
  Pencil,
  Laptop,
  Monitor,
  FlaskConical,
  Atom,
  Book,
  Video,
  Database,
  PlayCircle,
  Tv,
  Film,
  WifiOff,
  Share2,
  MessageCircle,
  Mail,
  Building2,
  Landmark,
  HeartHandshake,
  Shield,
  Eye,
  Image as ImageIcon,
  CreditCard,
  CheckCircle2,
  Copy,
  Crown,
  Tag
} from "lucide-react";
import Link from "next/link";
import { QUIZ_QUESTIONS, Question, LIVE_QUIZ_ALLOWED_SUBJECTS } from "../data";
import { getSupabase } from "../lib/supabase";
import { fetchExamPapersFromDb, fetchExamPaperById, subscribeToExamPapers, ExamPaper, getExamStatus, sortExamPapersForDisplay, DEFAULT_EXAM_PAPERS, getCachedExamPapers, isExamPapersLoadedFromServer, isQuestionBankPaper, isPrepHubPaper, isQuestionBankSubject, sortQuestionBankPapers, formatQuestionBankDisplayDate, parseQuestionBankDateInfo, toBanglaDigits, getCachedExamParticipantCounts, fetchExamParticipantCountsFromDb, incrementExamParticipantCount, subscribeToExamParticipantCounts } from "../lib/exams";
import { PackageItem, fetchPackagesFromDb, subscribeToPackages, DEFAULT_PACKAGES, getCachedPackages, isPackagesLoadedFromServer } from "../lib/packages";
import { CourseItem, PrepSubjectItem, ProSectionItem, SubCategoryItem, DEFAULT_PRO_SECTION, getCachedCourses, getCachedPrepSubjects, getCachedProSection, getCachedQbSubjects, fetchCoursesFromDb, fetchPrepSubjectsFromDb, fetchProSectionFromDb, fetchQbSubjectsFromDb, subscribeToCoursesAndPrep, subscribeToQbSubjects, isCoursesLoadedFromServer, isPrepSubjectsLoadedFromServer, isProSectionLoadedFromServer, isQbSubjectsLoadedFromServer } from "../lib/courses_and_subjects";
import { JobCircularCategory, JobCircularPost, DEFAULT_JOB_CIRCULAR_CATEGORIES, getCachedJobCircularCategories, getCachedJobCircularPosts, fetchJobCircularCategoriesOnlyFromDb, fetchJobCircularsFromDb, subscribeToJobCirculars, detectCircularFileType, getCircularPreviewUrl, getCircularDownloadUrl, incrementJobCircularViewCount, postMatchesCircularCategory, getCircularPostCategoryIds, formatCircularDeadlineDisplay, getCircularDeadlineStatus, isCircularAutoExpired, getCircularPublicViewDisplay } from "../lib/job_circulars";
import { AppSettings, getCachedAppSettings, fetchAppSettingsFromDb, subscribeToAppSettings, isAppSettingsLoadedFromServer } from "../lib/app_settings";
import { questionMatchesSearch } from "../lib/search_normalizer";
import { quizAudio } from "../lib/audio";
import { PwaProvider, BottomInstallBanner, InstallPwaPopup } from "../components/InstallPwaPopup";
import SmartAppBanner from "../components/SmartAppBanner";
import ProfileImage from "../components/ProfileImage";
import AgeCheckerView from "../components/AgeCheckerView";
import LectureSheetsView from "../components/LectureSheetsView";
import LeaderboardSkeleton from "../components/LeaderboardSkeleton";
import { useModalHistory, useExamExitProtection, useAppNavigationHistory, generateShareUrl, buildUrlSearchString } from "../hooks/useBackButton";
import { UserProfile, fetchUserProfile, upsertUserProfile, generateStudentId } from "../lib/user_profiles";
import { updateUsernameOnServer, changeUserPasswordOnServer } from "../lib/user_auth";
import { useOneSignal } from "../hooks/useOneSignal";
import ProVerifiedBadge from "../components/ProVerifiedBadge";
import { triggerAndroidInterstitialAd, triggerAndroidRewardedAd, triggerCircularPostInterstitialWithCooldown, subscribeAndroidAdState, isAndroidAdPlayingNow, setAndroidAdsSuppressed } from "../lib/android_bridge";
import {
  UserSubscription,
  PaymentTransaction,
  ManualPaymentMethod,
  MANUAL_PAYMENT_TARGET_NUMBER_DISPLAY,
  MANUAL_PAYMENT_TARGET_NUMBER_RAW,
  getManualPaymentMethodInfo,
  isSubscriptionActive,
  isValidBdPhoneNumber,
  isValidRegisteredEmail,
  fetchActiveUserSubscription,
  getCachedUserSubscription,
  formatSubscriptionDateBn,
} from "../lib/subscriptions";

// Code-split heavy interactive modals & components via next/dynamic
const LeaderboardView = dynamic(() => import("@/src/components/LeaderboardView"), { 
  loading: () => <LeaderboardSkeleton />,
  ssr: false 
});
const PrivacyPolicyView = dynamic(() => import("@/src/components/PrivacyPolicyView"), { 
  ssr: false 
});
const ContactUsView = dynamic(() => import("@/src/components/ContactUsView"), { 
  ssr: false 
});
const AuthView = dynamic(() => import("../components/AuthView"), { ssr: false });
const AuthModal = dynamic(() => import("../components/AuthModal"), { ssr: false });
const ExamStartModal = dynamic(() => import("../components/ExamStartModal"), { ssr: false });
const IntroOffer = dynamic(() => import("../components/intro-offer"), { ssr: false });
const PushPermissionModal = dynamic(() => import("../components/PushPermissionModal"), { ssr: false });
import CourseSubSubjectCard from "../components/CourseSubSubjectCard";
const CvMakerView = dynamic(() => import("../components/CvMakerView"), {
  loading: () => (
    <div className="bg-white border border-purple-100 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 shadow-2xs">
      <Loader2 className="w-7 h-7 animate-spin text-purple-600" />
      <p className="text-xs font-black text-slate-500">সিভি মেকার লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false
});
const CourseExamRoutineView = dynamic(() => import("../components/CourseExamRoutineView"), {
  loading: () => (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 shadow-2xs">
      <Loader2 className="w-7 h-7 animate-spin text-[#FF6A00]" />
      <p className="text-xs font-black text-slate-500">কোর্স ও রুটিন লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});

// Type definition for routine items
interface RoutineItem {
  id: string;
  title: string;
  completed: boolean;
  category: string;
}

// Type definition for Taken Test
interface TakenTest {
  id: string;
  name: string;
  score: number;
  total: number;
  time: string;
  percentage: number;
}

// Bengali number converter helper
function toBnDigits(num: number | string): string {
  return String(num).replace(/\d/g, digit => "০১২৩৪৫৬৭৮৯"[+digit]);
}

// Live Exam Remaining Time Formatter
// রুলস: দিন থাকলে সাথে ঘণ্টা শো করবে। ঘণ্টা থাকলে ০ দিন দেখাবে না, ঘণ্টা ও মিনিট দেখাবে।
// আর শুধু মিনিট থাকলে শুধু মিনিট দেখাবে, দিন এবং ঘণ্টা বা ০ দিন ০ ঘণ্টা দেখাবে না।
function formatLiveRemaining(endDateTime?: string, startDateTime?: string, createdAt?: string): string {
  const nowMs = Date.now();
  let endMs: number = 0;

  if (endDateTime) {
    const parsed = new Date(endDateTime).getTime();
    if (!isNaN(parsed)) endMs = parsed;
  }
  if (!endMs && startDateTime) {
    const parsed = new Date(startDateTime).getTime();
    if (!isNaN(parsed)) endMs = parsed + 24 * 60 * 60 * 1000;
  }
  if (!endMs && createdAt) {
    const parsed = new Date(createdAt).getTime();
    if (!isNaN(parsed)) endMs = parsed + 24 * 60 * 60 * 1000;
  }
  if (!endMs) {
    endMs = nowMs + 12 * 60 * 60 * 1000;
  }

  const diffMs = Math.max(0, endMs - nowMs);
  const totalSecs = Math.floor(diffMs / 1000);

  if (totalSecs <= 0) {
    return "সময় শেষ";
  }

  const days = Math.floor(totalSecs / 86400);
  const remDaySecs = totalSecs % 86400;
  const hours = Math.floor(remDaySecs / 3600);
  const mins = Math.floor((remDaySecs % 3600) / 60);
  const secs = remDaySecs % 60;

  // ১. দিন থাকলে সাথে ঘণ্টা শো করবে
  if (days > 0) {
    return `সময় বাকী: ${toBnDigits(days)} দিন ${toBnDigits(hours)} ঘণ্টা`;
  }

  // ২. দিন না থাকলে কিন্তু ঘণ্টা থাকলে (০ দিন দেখাবে না), ঘণ্টা আর মিনিট দেখাবে
  if (hours > 0) {
    return `সময় বাকী: ${toBnDigits(hours)} ঘণ্টা ${toBnDigits(mins)} মিনিট`;
  }

  // ৩. দিন ও ঘণ্টা না থাকলে (শুধু মিনিট থাকলে শুধু মিনিট দেখাবে, দিন এবং ঘণ্টা বা ০ দিন ০ ঘণ্টা দেখাবে না)
  if (mins > 0) {
    return `সময় বাকী: ${toBnDigits(mins)} মিনিট`;
  }

  // ৪. শুধু সেকেন্ড অবশিষ্ট থাকলে
  return `সময় বাকী: ${toBnDigits(secs)} সেকেন্ড`;
}

function formatLiveElapsed(startDateTime?: string, createdAt?: string, endDateTime?: string): string {
  return formatLiveRemaining(endDateTime, startDateTime, createdAt);
}

// Live Exam Participant Display Helper
// প্রথম ঘন্টায় ১০+ জন, প্রতি ঘন্টায় ১০ জন করে ২৪ ঘন্টা পর্যন্ত ১০ জন করে বাড়বে। এরপর প্রতি ১ দিনে ১০ জন করে বাড়বে।
// এর সাথে রিয়েল পরীক্ষার্থীর সংখ্যা যোগ করে ইউজারকে দেখানো হয়।
function getExamParticipantDisplay(
  startDateTime?: string,
  createdAt?: string,
  realParticipants: number = 0
): string {
  let startMs = 0;
  if (startDateTime) {
    const parsed = new Date(startDateTime).getTime();
    if (!isNaN(parsed)) startMs = parsed;
  }
  if (!startMs && createdAt) {
    const parsed = new Date(createdAt).getTime();
    if (!isNaN(parsed)) startMs = parsed;
  }
  if (!startMs) {
    startMs = Date.now();
  }

  const nowMs = Date.now();
  const elapsedMs = Math.max(0, nowMs - startMs);
  const elapsedHours = Math.floor(elapsedMs / (1000 * 60 * 60));

  let demoCount = 10;
  if (elapsedHours < 24) {
    // ১ম ঘন্টায় (elapsedHours = 0) ১০+, এরপর প্রতি ঘন্টায় ১০ জন করে ২৪ ঘন্টা পর্যন্ত
    demoCount = (elapsedHours + 1) * 10;
  } else {
    // ২৪ ঘন্টা পর্যন্ত ২৪০+ জন, এরপর প্রতি ১ দিনে ১০ জন করে বাড়বে
    const additionalDays = Math.floor((elapsedHours - 24) / 24) + 1;
    demoCount = 240 + (additionalDays * 10);
  }

  const totalCount = demoCount + Math.max(0, Number(realParticipants) || 0);
  return `পরীক্ষা দিয়েছেঃ ${toBnDigits(totalCount)}+ জন`;
}

// Extra mock question databases for other test subjects
const BANGLA_1ST_QUESTIONS: Question[] = [
  {
    id: 1001,
    question: "'কবর' কবিতাটি কার রচনা?",
    options: ["কাজী নজরুল ইসলাম", "রবীন্দ্রনাথ ঠাকুর", "জসীমউদ্দীন", "জীবনানন্দ দাশ"],
    correctIndex: 2
  },
  {
    id: 1002,
    question: "'গীতাঞ্জলি' কাব্যের জন্য রবীন্দ্রনাথ ঠাকুর কত সালে নোবেল পুরস্কার পান?",
    options: ["১৯১০", "১৯১৩", "১৯২১", "১৯৩০"],
    correctIndex: 1
  },
  {
    id: 1003,
    question: "'লালসালু' উপন্যাসের লেখক কে?",
    options: ["শওকত ওসমান", "সৈয়দ ওয়ালীউল্লাহ", "মানিক বন্দ্যোপাধ্যায়", "তারাশঙ্কর বন্দ্যোপাধ্যায়"],
    correctIndex: 1
  }
];

const BANGLA_2ND_QUESTIONS: Question[] = [
  {
    id: 1004,
    question: "বাংলা ব্যাকরণের প্রধান আলোচ্য বিষয় কয়টি?",
    options: ["২টি", "৩টি", "৪টি", "৫টি"],
    correctIndex: 2
  },
  {
    id: 1005,
    question: "'সন্ধি' ব্যাকরণের কোন অংশে আলোচিত হয়?",
    options: ["ধ্বনি তত্ত্বে", "শব্দ তত্ত্বে", "বাক্য তত্ত্বে", "অর্থ তত্ত্বে"],
    correctIndex: 0
  },
  {
    id: 1006,
    question: "'নীল আকাশ' কোন সমাস?",
    options: ["দ্বন্দ্ব সমাস", "তৎপুরুষ সমাস", "বহুব্রীহি সমাস", "কর্মধারয় সমাস"],
    correctIndex: 3
  }
];

const ENGLISH_1ST_QUESTIONS: Question[] = [
  {
    id: 1007,
    question: "Who wrote 'Paradise Lost'?",
    options: ["John Milton", "William Shakespeare", "William Wordsworth", "John Keats"],
    correctIndex: 0
  },
  {
    id: 1008,
    question: "'To be or not to be, that is the question' is from which play?",
    options: ["Macbeth", "Othello", "Hamlet", "King Lear"],
    correctIndex: 2
  },
  {
    id: 1009,
    question: "Who is known as the 'Poet of Nature' in English literature?",
    options: ["Lord Byron", "P. B. Shelley", "William Wordsworth", "John Keats"],
    correctIndex: 2
  }
];

const ENGLISH_2ND_QUESTIONS: Question[] = [
  {
    id: 1010,
    question: "What is the plural form of 'Louse'?",
    options: ["Louses", "Lice", "Lices", "Louse"],
    correctIndex: 1
  },
  {
    id: 1011,
    question: "Choose the correct spelling:",
    options: ["Leiutenant", "Lieutenant", "Liautenant", "Lieutanant"],
    correctIndex: 1
  },
  {
    id: 1012,
    question: "What is the antonym of 'Gentle'?",
    options: ["Kind", "Rude/Harsh", "Soft", "Polite"],
    correctIndex: 1
  }
];

const PHYSICS_QUESTIONS: Question[] = [
  {
    id: 1013,
    question: "শব্দের গতি কোন মাধ্যমে সবচেয়ে বেশি?",
    options: ["বায়বীয় মাধ্যম", "তরল মাধ্যম", "কঠিন মাধ্যম", "শূন্য মাধ্যম"],
    correctIndex: 2
  },
  {
    id: 1014,
    question: "ক্ষমতার একক কী?",
    options: ["জুল", "ওয়াট", "প্যাসকেল", "নিউটন"],
    correctIndex: 1
  },
  {
    id: 1015,
    question: "মহাকর্ষীয় ধ্রুবক (G) এর মান কত?",
    options: ["6.673 x 10^-11 N m^2/kg^2", "9.8 m/s^2", "3 x 10^8 m/s", "1.6 x 10^-19 C"],
    correctIndex: 0
  }
];

const CHEMISTRY_QUESTIONS: Question[] = [
  {
    id: 1016,
    question: "সাধারণ লবণের রাসায়নিক সংকেত কোনটি?",
    options: ["HCl", "NaOH", "NaCl", "CaCO3"],
    correctIndex: 2
  },
  {
    id: 1017,
    question: "পর্যায় সারণির প্রথম মৌল কোনটি?",
    options: ["হিলিয়াম", "হাইড্রোজেন", "লিথিয়াম", "অক্সিজেন"],
    correctIndex: 1
  },
  {
    id: 1018,
    question: "উড়োজাহাজের টায়ারে কোন নিষ্ক্রিয় গ্যাস ব্যবহার করা হয়?",
    options: ["আর্গন", "নিয়ন", "হিলিয়াম", "ক্রিপ্টন"],
    correctIndex: 2
  }
];

const BIOLOGY_QUESTIONS: Question[] = [
  {
    id: 1019,
    question: "রক্তের গ্রুপ কে আবিষ্কার করেন?",
    options: ["আলেকজান্ডার ফ্লেমিং", "কার্ল ল্যান্ডস্টেইনার", "রবার্ট হুক", "লুই পাস্তুর"],
    correctIndex: 1
  },
  {
    id: 1020,
    question: "কোষের পাওয়ার হাউস (Power House) বলা হয় কাকে?",
    options: ["নিউক্লিয়াস", "ক্রোমোজোম", "সাইটোপ্লাজম", "মাইটোকন্ড্রিয়া"],
    correctIndex: 3
  },
  {
    id: 1021,
    question: "লোহিত রক্তকণিকার গড় আয়ু কত দিন?",
    options: ["৬০ দিন", "৯০ দিন", "১২০ দিন", "১৫০ দিন"],
    correctIndex: 2
  }
];

const ARITHMETIC_QUESTIONS: Question[] = [
  {
    id: 1022,
    question: "১ থেকে ১০০ পর্যন্ত মৌলিক সংখ্যা কয়টি?",
    options: ["১৫টি", "২০টি", "২৫টি", "৩০টি"],
    correctIndex: 2
  },
  {
    id: 1023,
    question: "৩, ৯ ও ৪ এর চতুর্থ সমানুপাতী কত?",
    options: ["৮", "১০", "১২", "১৬"],
    correctIndex: 2
  },
  {
    id: 1024,
    question: "পিতা ও পুত্রের বয়সের সমষ্টি ৬০ বছর। পিতার বয়স পুত্রের বয়সের ৪ গুণ হলে, পুত্রের বয়স কত?",
    options: ["১০ বছর", "১২ বছর", "১৫ বছর", "২০ বছর"],
    correctIndex: 1
  }
];

const ALGEBRA_QUESTIONS: Question[] = [
  {
    id: 1025,
    question: "(a + b)^2 এর সঠিক সূত্র কোনটি?",
    options: ["a^2 - 2ab + b^2", "a^2 + 2ab + b^2", "a^2 + b^2", "a^2 - b^2"],
    correctIndex: 1
  },
  {
    id: 1026,
    question: "x^2 - 5x + 6 = 0 সমীকরণের মূলদ্বয় কত?",
    options: ["1, 6", "2, 3", "-2, -3", "0, 5"],
    correctIndex: 1
  },
  {
    id: 1027,
    question: "log2 (8) এর মান কত?",
    options: ["১", "২", "৩", "৪"],
    correctIndex: 2
  }
];

const GEOMETRY_QUESTIONS: Question[] = [
  {
    id: 1028,
    question: "ত্রিভুজের তিন কোণের সমষ্টি কত ডিগ্রি?",
    options: ["৯০°", "১৮০°", "৩৬০°", "২৭০°"],
    correctIndex: 1,
    explanation: "যেকোনো ত্রিভুজের তিন কোণের সমষ্টি সর্বদা ১৮০ ডিগ্রি (বা ২ সমকোণ)।"
  },
  {
    id: 1029,
    question: "বৃত্তের ব্যাস ব্যাসার্ধের কত গুণ?",
    options: ["সমান", "দ্বিগুণ", "তিনগুণ", "অর্ধেক"],
    correctIndex: 1,
    explanation: "বৃত্তের কেন্দ্রগামী জ্যা-কে ব্যাস বলে। ব্যাস ব্যাসার্ধের দ্বিগুণ (d = 2r)।"
  },
  {
    id: 1030,
    question: "সমকোণী ত্রিভুজের অতিভুজের ওপর অঙ্কিত বর্গক্ষেত্রের ক্ষেত্রফল অপর দুই বাহুর ওপর অঙ্কিত বর্গক্ষেত্রদ্বয়ের ক্ষেত্রফলের কীসের সমান?",
    options: ["সমষ্টির সমান", "অন্তরের সমান", "গুণফলের সমান", "অর্ধেকের সমান"],
    correctIndex: 0,
    explanation: "পিথাগোরাসের উপপাদ্য অনুযায়ী: অতিভুজ^২ = লম্ব^২ + ভূমি^২।"
  }
];

const BANGLA_QUESTIONS: Question[] = [...BANGLA_1ST_QUESTIONS, ...BANGLA_2ND_QUESTIONS];
const ENGLISH_QUESTIONS: Question[] = [...ENGLISH_1ST_QUESTIONS, ...ENGLISH_2ND_QUESTIONS];
const SCIENCE_QUESTIONS: Question[] = [...PHYSICS_QUESTIONS, ...CHEMISTRY_QUESTIONS, ...BIOLOGY_QUESTIONS];
const MATH_QUESTIONS: Question[] = [...ARITHMETIC_QUESTIONS, ...ALGEBRA_QUESTIONS, ...GEOMETRY_QUESTIONS];

const ALL_COURSES_DATA = [
  { id: "bcs", name: "BCS", title: "BCS Preparation Masterclass", desc: "পূর্ণাঙ্গ বিসিএস সিলেবাসের ওপর ভিত্তি করে অধ্যায়ভিত্তিক লাইভ এমসিকিউ ও বিশ্লেষণমূলক লেকচার শীট।", category: "BCS", icon: BookOpen, bg: "bg-[#FFF1E6]", iconColor: "text-orange-600" },
  { id: "bank", name: "Bank", title: "Bank Job Officer Premium", desc: "সরকারি ও বেসরকারি ব্যাংক সিনিয়র অফিসার নিয়োগ পরীক্ষার উপযোগী প্রিপারেশন গাইড এবং শর্টকাট ম্যাথ।", category: "Bank", icon: Calculator, bg: "bg-[#E6F0FA]", iconColor: "text-blue-600" },
  { id: "primary", name: "Primary", title: "Primary School Teacher Prep", desc: "প্রাথমিক সহকারী শিক্ষক নিয়োগের বিগত বছরের প্রশ্ন এবং বোর্ড বই ভিত্তিক বিশেষ স্পিড কুইজ মডিউল।", category: "Teachers", icon: Globe, bg: "bg-[#EBF7EE]", iconColor: "text-green-600" },
  { id: "ntrca", name: "NTRCA", title: "NTRCA School & College Registration", desc: "১৭তম ও ১৮তম শিক্ষক নিবন্ধন পরীক্ষার সর্বশেষ সিলেবাস ভিত্তিক সাধারণ জ্ঞান এবং সাবজেক্ট প্রস্তুতি।", category: "Teachers", icon: GraduationCap, bg: "bg-[#F3E8FF]", iconColor: "text-purple-600" },
  { id: "psc", name: "PSC", title: "PSC Non-Cadre Mock Series", desc: "বাংলাদেশ সরকারী কর্ম কমিশন (PSC) আয়োজিত বিভিন্ন গ্রেডের ও নন-ক্যাডার পদের জন্য সুপার মক টেস্ট।", category: "Other", icon: FileText, bg: "bg-[#FCE7F3]", iconColor: "text-rose-600" },
  { id: "yuba", name: "যুব উন্নয়ন", title: "Youth Development Officer Prep", desc: "যুব উন্নয়ন অধিদপ্তরের বিভিন্ন পদ ও পরীক্ষার বিষয়ভিত্তিক প্রস্তুতি ও স্পেশাল মক টেস্ট।", category: "Other", icon: Award, bg: "bg-[#E0F2FE]", iconColor: "text-sky-600" },
  { id: "somaj", name: "সমাজ সেবা", title: "Social Services Dept Prep", desc: "সমাজসেবা অধিদপ্তরের ফিল্ড অফিসার, সমাজকর্মী ও অন্যান্য পদের নিয়োগ পরীক্ষা প্রস্তুতি।", category: "Other", icon: Briefcase, bg: "bg-[#FEF3C7]", iconColor: "text-amber-600" },
  { id: "office", name: "অফিস সহায়ক", title: "Office Assistant Preparation", desc: "সরকারি দপ্তর ও পরিদপ্তরে অফিস সহকারী ও কম্পিউটার অপারেটর পদের জন্য বিশেষ সিলেবাস কুইজ।", category: "Other", icon: FileText, bg: "bg-[#DCFCE7]", iconColor: "text-emerald-600" }
];

export default function Home() {
  // Navigation State
  const [currentScreen, setCurrentScreen] = useState<"home" | "quiz" | "courses" | "routine" | "tests" | "profile" | "course-detail" | "prep-sub" | "prep-sub-detail" | "prep-all-subjects" | "packages" | "search" | "notice" | "job-circulars" | "cv-maker" | "age-checker" | "lecture-sheets" | "pdf-section" | "all-live-exams" | "rankings" | "privacy-policy" | "contact" | "auth" | "daily-quick-test" | "smart-custom-exam">("home");
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [selectedCourseDetail, setSelectedCourseDetail] = useState<any | null>(null);
  const [previousScreen, setPreviousScreen] = useState<"home" | "quiz" | "courses" | "routine" | "tests" | "profile" | "course-detail" | "prep-sub" | "prep-sub-detail" | "prep-all-subjects" | "packages" | "search" | "notice" | "job-circulars" | "cv-maker" | "age-checker" | "lecture-sheets" | "pdf-section" | "all-live-exams" | "rankings" | "privacy-policy" | "contact" | "auth" | "daily-quick-test" | "smart-custom-exam">("home");
  const [courseOriginScreen, setCourseOriginScreen] = useState<"home" | "courses" | "search">("home");
  const [coursesViewMode, setCoursesViewMode] = useState<"subjects" | "sub-courses">("subjects");
  const [selectedPrepSubject, setSelectedPrepSubject] = useState<string>("");
  const [prepSubjectOrigin, setPrepSubjectOrigin] = useState<"home" | "quiz" | "courses" | "routine" | "tests" | "profile" | "course-detail" | "prep-sub" | "prep-sub-detail" | "prep-all-subjects" | "packages" | "search" | "notice" | "job-circulars" | "cv-maker" | "age-checker" | "lecture-sheets" | "pdf-section" | "all-live-exams" | "rankings" | "privacy-policy" | "contact" | "auth" | "daily-quick-test" | "smart-custom-exam">("home");
  const [lectureSheetHeaderTitle, setLectureSheetHeaderTitle] = useState<string | null>(null);
  const lectureSheetBackRef = useRef<(() => boolean) | null>(null);
  const [showLectureSheetProModal, setShowLectureSheetProModal] = useState<boolean>(false);
  const [selectedPrepSubSubject, setSelectedPrepSubSubject] = useState<{ id?: string; name: string; sub: string; questions: Question[]; subCategories2?: any[] } | null>(null);
  const [selectedLevel3Topic, setSelectedLevel3Topic] = useState<string | null>(null);
  const [selectedPrepExamTypeFilter, setSelectedPrepExamTypeFilter] = useState<"daily" | "weekly" | "subject" | null>(null);
  const [prepSubjectSearchQuery, setPrepSubjectSearchQuery] = useState<string>("");
  const [selectedPurchasePkg, setSelectedPurchasePkg] = useState<any | null>(null);
  const [isProSectionActive, setIsProSectionActive] = useState<boolean>(false);
  const [isQuestionBankActive, setIsQuestionBankActive] = useState<boolean>(false);
  const [activeSubscription, setActiveSubscription] = useState<UserSubscription | null>(null);
  const [userPaymentTransactions, setUserPaymentTransactions] = useState<PaymentTransaction[]>([]);
  const [selectedManualMethod, setSelectedManualMethod] = useState<ManualPaymentMethod | null>(null);
  const [manualSenderNumber, setManualSenderNumber] = useState<string>("");
  const [manualTrxId, setManualTrxId] = useState<string>("");
  const [isSubmittingManualPayment, setIsSubmittingManualPayment] = useState<boolean>(false);
  const [manualPaymentError, setManualPaymentError] = useState<string>("");
  const [manualPaymentSuccessMsg, setManualPaymentSuccessMsg] = useState<string>("");
  const [copiedManualNumber, setCopiedManualNumber] = useState<boolean>(false);
  
  // Drawer & Overlay States
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [authHydrated, setAuthHydrated] = useState<boolean>(false);
  const [showWelcomeLoginPopup, setShowWelcomeLoginPopup] = useState<boolean>(false);
  const welcomePopupCheckedRef = useRef<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<"BN" | "EN">("BN");
  const [activeDrawerModal, setActiveDrawerModal] = useState<"none" | "package" | "bookstore" | "language" | "settings" | "ourapps" | "contact">("none");
  const [showInstallAppButton, setShowInstallAppButton] = useState<boolean>(false);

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

  // Detect mobile & tablet browser environment (hide on desktop browsers and inside Android app/WebView)
  useEffect(() => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;

    const ua = navigator.userAgent || "";

    // 1. Detect if running inside Android WebView or standalone PWA/TWA app
    const isAndroidWebView = 
      /;\s*wv\b/i.test(ua) || 
      (/\bwv\b/i.test(ua) && /Android/i.test(ua)) || 
      (/Version\/[0-9.]+/i.test(ua) && /Chrome\/[0-9.]+/i.test(ua) && /Android/i.test(ua));

    const isStandalone = 
      (typeof window.matchMedia === "function" && window.matchMedia('(display-mode: standalone)').matches) || 
      (navigator as any).standalone === true ||
      (document.referrer && document.referrer.includes('android-app://'));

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

    // 2. Detect if user is on a mobile or tablet device browser (NOT desktop computer)
    const isMobileOrTabletUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Tablet|Mobile/i.test(ua);
    const isIPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
    const isMobileOrTabletScreen = window.innerWidth < 1024 || (navigator.maxTouchPoints > 0 && window.innerWidth < 1200);

    const isMobileOrTablet = (isMobileOrTabletUA || isIPadOS) && isMobileOrTabletScreen;

    setShowInstallAppButton(isMobileOrTablet);
  }, []);
  
  // Auth & Profile States
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup">("signin");
  const [authViewRefreshKey, setAuthViewRefreshKey] = useState<number>(0);
  const [isRefreshingAuthView, setIsRefreshingAuthView] = useState<boolean>(false);
  const [authModalCustomTitle, setAuthModalCustomTitle] = useState<string>("");
  const [authModalCustomSubtitle, setAuthModalCustomSubtitle] = useState<string>("");
  const [pendingExamAction, setPendingExamAction] = useState<(() => void) | null>(null);

  // Automatically route any legacy auth modal trigger to the dedicated full Auth screen
  useEffect(() => {
    if (showAuthModal) {
      setShowAuthModal(false);
      setPreviousScreen(currentScreen === "auth" ? "home" : currentScreen);
      setCurrentScreen("auth");
    }
  }, [showAuthModal, currentScreen]);

  const [profileName, setProfileName] = useState<string>("Guest User");
  const [profileEmail, setProfileEmail] = useState<string>("guest@jobmaster.com");
  const [profilePhone, setProfilePhone] = useState<string>("");
  const [profileId, setProfileId] = useState<string>("");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState<string>("");
  const profileFileInputRef = useRef<HTMLInputElement | null>(null);

  // Logout confirmation modal state
  const [showLogoutConfirmModal, setShowLogoutConfirmModal] = useState<boolean>(false);

  const getSafeHttpAvatarUrl = (url?: string | null): string => {
    const trimmed = String(url || "").trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "";
  };

  const handleProfileImageUpload = (_e: React.ChangeEvent<HTMLInputElement>) => {
    // Custom profile photo uploads are disabled to protect database egress.
    return;
  };
  const [isEditProfileOpen, setIsEditProfileOpen] = useState<boolean>(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState<boolean>(false);

  // Edit Profile form state & feedback
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [editProfileError, setEditProfileError] = useState<string>("");
  const [editProfileSuccess, setEditProfileSuccess] = useState<string>("");

  // Change Password form state & feedback
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>("");
  const [newPasswordInput, setNewPasswordInput] = useState<string>("");
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState<string>("");
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);
  const [changePasswordError, setChangePasswordError] = useState<string>("");
  const [changePasswordSuccess, setChangePasswordSuccess] = useState<string>("");

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setEditProfileError("");
    setEditProfileSuccess("");

    const newName = profileName.trim();
    const newPhone = profilePhone.trim();
    const newEmail = profileEmail.trim();

    if (!newName) {
      setEditProfileError("অনুগ্রহ করে আপনার নাম লিখুন।");
      return;
    }

    if (newEmail && !newEmail.includes("@")) {
      setEditProfileError("অনুগ্রহ করে একটি সঠিক ইমেইল এড্রেস লিখুন।");
      return;
    }

    setIsSavingProfile(true);

    try {
      const userId = currentUser?.id || `usr-${Date.now()}`;
      const activeStudentId = currentUser?.student_id || profileId || undefined;
      const safeAvatarToSave = getSafeHttpAvatarUrl(profileAvatarUrl || currentUser?.avatar_url);
      let res: any;
      try {
        const apiRes = await fetch("/api/user/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update-profile",
            userId,
            newFullName: newName,
            phoneNumber: newPhone,
            avatarUrl: safeAvatarToSave || undefined,
            newEmail,
            studentId: activeStudentId,
          }),
        });
        const apiData = await apiRes.json();
        if (apiData.success && apiData.user) {
          res = apiData;
        } else {
          // Fallback to library function
          res = await updateUsernameOnServer(userId, newName, newPhone, safeAvatarToSave || undefined, newEmail, activeStudentId);
          if (!res.success && apiData.error) {
            res.error = apiData.error;
          }
        }
      } catch (e) {
        res = await updateUsernameOnServer(userId, newName, newPhone, safeAvatarToSave || undefined, newEmail, activeStudentId);
      }

      if (!res.success || !res.user) {
        setEditProfileError(res.error || "প্রোফাইল আপডেট করতে সমস্যা হয়েছে।");
        setIsSavingProfile(false);
        return;
      }

      const confirmedStudentId = res.user.student_id || activeStudentId || profileId;

      // Update state & storage
      setCurrentUser(res.user);
      setProfileName(res.user.full_name);
      if (res.user.phone_number) setProfilePhone(res.user.phone_number);
      if (res.user.email) setProfileEmail(res.user.email);
      if (confirmedStudentId) setProfileId(confirmedStudentId);
      if (typeof window !== "undefined") {
        localStorage.setItem("job_master_current_user", JSON.stringify({ ...res.user, student_id: confirmedStudentId }));
      }

      // Synchronize Leaderboard immediately with updated name, permanent student_id & deduplicate
      try {
        await fetch("/api/leaderboard", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            email: normalizeEmail(newEmail || res.user.email || profileEmail) || undefined,
            userName: newName,
            studentId: confirmedStudentId,
            avatarUrl: safeAvatarToSave || undefined,
            oldStudentId: profileId && profileId !== confirmedStudentId ? profileId : undefined,
          }),
        });
      } catch (lbErr) {
        console.warn("Leaderboard sync warning:", lbErr);
      }

      // Update in registered users cache array
      const localUsersRaw = localStorage.getItem("job_master_registered_users");
      if (localUsersRaw) {
        try {
          const localUsers: UserProfile[] = JSON.parse(localUsersRaw);
          const idx = localUsers.findIndex(u => u.id === userId || (u.email && u.email.toLowerCase() === newEmail.toLowerCase()));
          if (idx !== -1) {
            localUsers[idx] = { 
              ...localUsers[idx], 
              full_name: newName, 
              phone_number: newPhone, 
              email: newEmail || localUsers[idx].email,
              avatar_url: safeAvatarToSave || localUsers[idx].avatar_url || ""
            };
            localStorage.setItem("job_master_registered_users", JSON.stringify(localUsers));
          }
        } catch (err) {}
      }

      setEditProfileSuccess("🎉 আপনার নাম, মোবাইল নম্বর ও ইমেইল সার্ভারে সফলভাবে আপডেট হয়েছে!");
      if (soundEnabled) quizAudio.playSuccess();

      setTimeout(() => {
        setIsEditProfileOpen(false);
        setEditProfileSuccess("");
        setIsSavingProfile(false);
      }, 1000);
    } catch (err: any) {
      setEditProfileError(err?.message || "প্রোফাইল আপডেট করতে সমস্যা হয়েছে।");
      setIsSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setChangePasswordError("");
    setChangePasswordSuccess("");

    if (!newPasswordInput.trim() || newPasswordInput.trim().length < 6) {
      setChangePasswordError("নতুন পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।");
      return;
    }

    if (newPasswordInput.trim() !== confirmNewPasswordInput.trim()) {
      setChangePasswordError("নতুন পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।");
      return;
    }

    setIsChangingPassword(true);

    try {
      const userId = currentUser?.id || "";
      const userEmail = currentUser?.email || profileEmail || "";

      const res = await changeUserPasswordOnServer(
        userId,
        userEmail,
        currentPasswordInput.trim(),
        newPasswordInput.trim()
      );

      if (!res.success) {
        setChangePasswordError(res.error || "পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে।");
        setIsChangingPassword(false);
        return;
      }

      setChangePasswordSuccess(res.message || "🎉 আপনার নতুন পাসওয়ার্ড সার্ভারে সফলভাবে সংরক্ষিত হয়েছে!");
      if (soundEnabled) quizAudio.playSuccess();
      setCurrentPasswordInput("");
      setNewPasswordInput("");
      setConfirmNewPasswordInput("");

      setTimeout(() => {
        setIsChangePasswordOpen(false);
        setChangePasswordSuccess("");
        setIsChangingPassword(false);
      }, 1200);
    } catch (err: any) {
      setChangePasswordError(err?.message || "পাসওয়ার্ড আপডেট করতে সমস্যা হয়েছে।");
      setIsChangingPassword(false);
    }
  };
  
  // Database & Loaded Questions State
  const [questions, setQuestions] = useState<Question[]>([]);
  const [allRawQuestions, setAllRawQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isUsingFallback, setIsUsingFallback] = useState<boolean>(false);
  const [activeQuizTitle, setActiveQuizTitle] = useState<string>("General Quiz Game");
  const [activeQuizSubtitle, setActiveQuizSubtitle] = useState<string>("45th BCS International Affairs");

  // Dynamic Exam Papers & Packages State (Initialized synchronously with cached/default data for instant 0ms display)
  const [examPapers, setExamPapers] = useState<ExamPaper[]>(DEFAULT_EXAM_PAPERS);
  const [examParticipantCounts, setExamParticipantCounts] = useState<Record<string, number>>({});
  const [isExamsLoading, setIsExamsLoading] = useState<boolean>(false);
  const [packagesList, setPackagesList] = useState<PackageItem[]>(DEFAULT_PACKAGES);
  const [coursesList, setCoursesList] = useState<CourseItem[]>([]);
  const [prepSubjectsList, setPrepSubjectsList] = useState<PrepSubjectItem[]>([]);
  const [proSectionList, setProSectionList] = useState<ProSectionItem[]>(getCachedProSection());
  const [qbSubjectsList, setQbSubjectsList] = useState<SubCategoryItem[]>(() => getCachedQbSubjects());
  const [jobCircularCategories, setJobCircularCategories] = useState<JobCircularCategory[]>(DEFAULT_JOB_CIRCULAR_CATEGORIES);
  const [jobCircularPosts, setJobCircularPosts] = useState<JobCircularPost[]>([]);
  const [isCircularPostsLoading, setIsCircularPostsLoading] = useState<boolean>(false);
  const [selectedCircularCategoryId, setSelectedCircularCategoryId] = useState<string>("all");
  const [selectedCircularPost, setSelectedCircularPost] = useState<JobCircularPost | null>(null);
  const [showCircularApplyLinkBox, setShowCircularApplyLinkBox] = useState<boolean>(false);
  const [circularApplyLinkCopied, setCircularApplyLinkCopied] = useState<boolean>(false);
  const [circularSearchQuery, setCircularSearchQuery] = useState<string>("");
  const [appSettings, setAppSettings] = useState<AppSettings>(getCachedAppSettings());
  const [selectedExamCategory, setSelectedExamCategory] = useState<"all" | "daily" | "weekly" | "subject" | "special">("all");
  const [activeExamSection, setActiveExamSection] = useState<"daily" | "weekly" | "subject" | "special" | null>(null);

  // Live Exam Carousel & Modal State
  const [activeLiveExamIndex, setActiveLiveExamIndex] = useState<number>(0);
  const [isLiveTransitioning, setIsLiveTransitioning] = useState<boolean>(true);
  const [selectedLiveExamModal, setSelectedLiveExamModal] = useState<ExamPaper | null>(null);
  const [liveTick, setLiveTick] = useState<number>(0);
  const [isLivePaused, setIsLivePaused] = useState<boolean>(false);
  const [liveAutoPlayKey, setLiveAutoPlayKey] = useState<number>(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isHorizontalLiveSwipeRef = useRef<boolean | null>(null);
  const mouseStartXRef = useRef<number | null>(null);
  const didLiveSwipeRef = useRef<boolean>(false);
  const liveResumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [liveDragOffsetPx, setLiveDragOffsetPx] = useState<number>(0);

  const clearLiveResumeTimer = useCallback(() => {
    if (liveResumeTimeoutRef.current) {
      clearTimeout(liveResumeTimeoutRef.current);
      liveResumeTimeoutRef.current = null;
    }
  }, []);

  const resetLiveAutoPlay = useCallback(() => {
    clearLiveResumeTimer();
    setLiveAutoPlayKey(prev => prev + 1);
  }, [clearLiveResumeTimer]);

  // Quick Tools Archive & Modal State
  const [archiveModalOpen, setArchiveModalOpen] = useState<boolean>(false);
  const [archiveFilterCourse, setArchiveFilterCourse] = useState<string>("all");
  const [archiveFilterCategory, setArchiveFilterCategory] = useState<string>("all");
  const [quickToolModal, setQuickToolModal] = useState<{ name: string; icon: string } | null>(null);
  
  // View Question Paper Modal ("প্রশ্নপত্র") State
  const [viewingPaperModal, setViewingPaperModal] = useState<ExamPaper | null>(null);
  const [paperFilterSubject, setPaperFilterSubject] = useState<string>("All");
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [revealedExplanations, setRevealedExplanations] = useState<Record<number, boolean>>({});
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState<Record<number, boolean>>({});

  // Take Exam Modal ("পরীক্ষা দিন") State
  const [takingExamModal, setTakingExamModal] = useState<ExamPaper | null>(null);
  const [isPaperLoading, setIsPaperLoading] = useState<boolean>(false);
  const [examUserAnswers, setExamUserAnswers] = useState<Record<number, number>>({});
  const [examInitialTime, setExamInitialTime] = useState<number>(0);
  const [examTimer, setExamTimer] = useState<number>(0);
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [examResultSummary, setExamResultSummary] = useState<any | null>(null);
  const [showExamNoticeAlert, setShowExamNoticeAlert] = useState<boolean>(true);
  const [examQuestionsDrawerOpen, setExamQuestionsDrawerOpen] = useState<boolean>(false);
  const [showExamSubmitConfirmModal, setShowExamSubmitConfirmModal] = useState<boolean>(false);

  // Show Welcome Login Popup once per app session for unregistered users
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (authHydrated) return;
    const fallbackTimer = setTimeout(() => {
      setAuthHydrated(true);
    }, 650);
    return () => clearTimeout(fallbackTimer);
  }, [authHydrated]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!authHydrated || welcomePopupCheckedRef.current) return;
    try {
      if (sessionStorage.getItem("jobmaster_welcome_login_popup_dismissed") === "true") {
        welcomePopupCheckedRef.current = true;
        return;
      }
    } catch {}

    // Never show if already logged in or cached valid user exists
    if (isLoggedIn || currentUser) {
      welcomePopupCheckedRef.current = true;
      return;
    }
    try {
      const cachedRaw = localStorage.getItem("job_master_current_user");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && parsed.status !== "Banned") {
          welcomePopupCheckedRef.current = true;
          return;
        }
      }
    } catch {}

    // Avoid interrupting auth/quiz deep links or OAuth callbacks
    const search = window.location.search || "";
    const hash = window.location.hash || "";
    if (
      currentScreen === "auth" ||
      currentScreen === "quiz" ||
      showAuthModal ||
      takingExamModal !== null ||
      search.includes("code=") ||
      hash.includes("access_token=") ||
      search.includes("view=live-quiz") ||
      search.includes("view=quiz") ||
      search.includes("view=live_quiz") ||
      search.includes("view=exam") ||
      search.includes("view=auth")
    ) {
      welcomePopupCheckedRef.current = true;
      return;
    }

    const showTimer = setTimeout(() => {
      welcomePopupCheckedRef.current = true;
      try {
        if (sessionStorage.getItem("jobmaster_welcome_login_popup_dismissed") === "true") {
          return;
        }
      } catch {}
      setShowWelcomeLoginPopup(true);
    }, 250);

    return () => clearTimeout(showTimer);
  }, [authHydrated, isLoggedIn, currentUser, currentScreen, showAuthModal, takingExamModal]);

  // Immediately close welcome popup if user logs in or opens auth screen
  useEffect(() => {
    if (showWelcomeLoginPopup && (isLoggedIn || currentUser || currentScreen === "auth")) {
      setShowWelcomeLoginPopup(false);
    }
  }, [showWelcomeLoginPopup, isLoggedIn, currentUser, currentScreen]);

  const handleDismissWelcomeLoginPopup = () => {
    if (soundEnabled) quizAudio.playClick();
    try {
      sessionStorage.setItem("jobmaster_welcome_login_popup_dismissed", "true");
    } catch {}
    setShowWelcomeLoginPopup(false);
  };

  const handleConfirmWelcomeLoginPopup = () => {
    if (soundEnabled) quizAudio.playClick();
    try {
      sessionStorage.setItem("jobmaster_welcome_login_popup_dismissed", "true");
    } catch {}
    setShowWelcomeLoginPopup(false);
    openAuthScreen("signin");
  };

  // Show the same site-entry welcome login popup for unregistered users trying gated features
  const requireWelcomeLogin = (): boolean => {
    if (isLoggedIn && currentUser) return true;
    if (soundEnabled) quizAudio.playClick();
    setShowWelcomeLoginPopup(true);
    return false;
  };

  // Smart Custom Exam ("স্মার্ট কাস্টম এক্সাম") State
  const [customExamSubjects, setCustomExamSubjects] = useState<{ name: string; bnName: string; count: number }[]>([]);
  const [isLoadingCustomSubjects, setIsLoadingCustomSubjects] = useState<boolean>(false);
  const [customSubjectsError, setCustomSubjectsError] = useState<string | null>(null);
  const [selectedCustomSubject, setSelectedCustomSubject] = useState<{ name: string; bnName: string; count: number } | null>(null);
  const [selectedCustomCount, setSelectedCustomCount] = useState<10 | 20 | 50 | null>(null);
  const [activeCustomSheet, setActiveCustomSheet] = useState<"subject" | "count" | null>(null);
  const [isCustomSheetVisible, setIsCustomSheetVisible] = useState<boolean>(false);
  const customSheetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isStartingCustomExam, setIsStartingCustomExam] = useState<boolean>(false);
  const [isCustomExamSlowLoading, setIsCustomExamSlowLoading] = useState<boolean>(false);
  const customExamSlowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Detailed Answer Sheet State
  const answerSheetScrollRef = useRef<HTMLDivElement>(null);
  const [showAnswerSheetScrollTop, setShowAnswerSheetScrollTop] = useState<boolean>(false);
  const [expandedExplanations, setExpandedExplanations] = useState<Record<number, boolean>>({});
  const [viewingAnswerSheetData, setViewingAnswerSheetData] = useState<{
    paper: ExamPaper;
    summary: any;
    userAnswers: Record<number, number>;
  } | null>(null);

  // Desktop Navigation Modals
  const [showContactModal, setShowContactModal] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);
  const [showSearchModal, setShowSearchModal] = useState<boolean>(false);
  const [showNotificationModal, setShowNotificationModal] = useState<boolean>(false);
  const [showSettingsModal, setShowSettingsModal] = useState<boolean>(false);
  const [desktopSearchQuery, setDesktopSearchQuery] = useState<string>("");
  const [searchCategoryFilter, setSearchCategoryFilter] = useState<"all" | "exams" | "courses" | "subjects" | "questions">("all");

  // Game/Quiz States
  const [quizStarted, setQuizStarted] = useState<boolean>(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [submittedCount, setSubmittedCount] = useState<number>(0);
  const [quizSkipCount, setQuizSkipCount] = useState<number>(0);
  const [showQuizGiftRulesModal, setShowQuizGiftRulesModal] = useState<boolean>(false);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState<number>(0);
  const [isRefreshingLeaderboard, setIsRefreshingLeaderboard] = useState<boolean>(false);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [isTimedOut, setIsTimedOut] = useState<boolean>(false);
  const [isAndroidAdPlaying, setIsAndroidAdPlaying] = useState<boolean>(false);
  const [isPageHidden, setIsPageHidden] = useState<boolean>(false);
  const [waitingForQuizAd, setWaitingForQuizAd] = useState<boolean>(false);
  const [pendingAutoStartLiveQuiz, setPendingAutoStartLiveQuiz] = useState<boolean>(false);
  const quizDataReadyRef = useRef<boolean>(false);
  const quizScoreSubmittedRef = useRef<boolean>(false);
  const isCompleted = quizStarted && questions.length > 0 && currentQuestionIndex >= questions.length;

  // Per-user cumulative question stats (Total Seen, Correct, Wrong, Skipped, Accuracy)
  const [userQuestionStats, setUserQuestionStats] = useState<UserQuestionStats>(EMPTY_USER_STATS);
  const userStatsKeyRef = useRef<string>("guest");
  const recordedQuizQuestionsRef = useRef<Set<string>>(new Set());
  const quizSessionCounterRef = useRef<number>(0);

  const activeStatsEmail = isLoggedIn ? (currentUser?.email || profileEmail) : "";
  const activeStatsUserId = isLoggedIn ? (currentUser?.id || "") : "";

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

  // Refresh stats from server whenever Profile screen is opened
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

  const mainScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const activeViewKeyRef = useRef<string>("home");
  const shouldRestoreNextScrollRef = useRef<boolean>(false);
  const isProgrammaticScrollRef = useRef<boolean>(false);

  const markBackNavigation = useCallback(() => {
    shouldRestoreNextScrollRef.current = true;
  }, []);

  const handleResetQuizToHome = useCallback(() => {
    shouldRestoreNextScrollRef.current = true;
    quizDataReadyRef.current = false;
    quizScoreSubmittedRef.current = false;
    recordedQuizQuestionsRef.current.clear();
    quizSessionCounterRef.current += 1;
    setWaitingForQuizAd(false);
    setQuizStarted(false);
    setLoading(false);
    setIsTimedOut(false);
    setIsSubmitted(false);
    setSelectedOptionIndex(null);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSubmittedCount(0);
    setQuizSkipCount(0);
    setShowQuizGiftRulesModal(false);
    setCurrentScreen("home");
    if (typeof window !== "undefined") {
      try {
        window.history.replaceState({ appRoot: true }, "", window.location.pathname);
      } catch (e) {}
    }
  }, []);

  // Quit Confirm Modal State
  const [showQuitConfirmModal, setShowQuitConfirmModal] = useState<boolean>(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);

  // Offline warning popup state
  const [showOfflineWarning, setShowOfflineWarning] = useState<boolean>(false);
  const offlineTimerRef = useRef<NodeJS.Timeout | null>(null);

  const triggerOfflineWarning = () => {
    if (offlineTimerRef.current) clearTimeout(offlineTimerRef.current);
    setShowOfflineWarning(true);
    offlineTimerRef.current = setTimeout(() => {
      setShowOfflineWarning(false);
    }, 3000);
  };

  // Full App PWA Navigation Sync Engine (Handles Android/iOS Back Button & Swipe Gestures across all courses, subjects, topics, modals, and active exams)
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
      showLogoutConfirmModal,
      showQuitConfirmModal,
      showExamSubmitConfirmModal,
      isEditProfileOpen,
      isChangePasswordOpen,
      selectedLiveExamModal,
      takingExamModal,
      examSubmitted,
      viewingAnswerSheetData,
      viewingPaperModal,
      archiveModalOpen,
      quickToolModal,
      selectedPurchasePkg,
      quizStarted,
      isCompleted,
      isSubmitted,
      isTimedOut,
      activeQuizTitle,
      searchQuery: desktopSearchQuery,
      previousScreen,
      courseOriginScreen,
      prepSubjectOrigin,
      selectedCircularPost,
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
      setShowLogoutConfirmModal,
      setShowQuitConfirmModal,
      setShowExamSubmitConfirmModal,
      setIsEditProfileOpen,
      setIsChangePasswordOpen,
      setSelectedLiveExamModal,
      setTakingExamModal,
      setViewingAnswerSheetData,
      setViewingPaperModal,
      setArchiveModalOpen,
      setQuickToolModal,
      setSelectedPurchasePkg,
      setQuizStarted,
      handleResetQuizToHome,
      setSelectedCircularPost,
      onBackNavigate: markBackNavigation,
    }
  );

  const viewScrollKey = useMemo(() => {
    if (currentScreen === "course-detail") {
      const cId = selectedCourseDetail?.id || selectedCourseId || "none";
      return activeExamSection ? `course-detail:${cId}:sec:${activeExamSection}` : `course-detail:${cId}`;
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

  // OneSignal Native & Web Push Notification Hook
  const {
    showSoftPrompt,
    triggerContextualSoftPrompt,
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
          handleOpenTakeExam(targetPaper);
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

  // Settings
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [isStartingQuiz, setIsStartingQuiz] = useState<boolean>(false);

  // Helper function to shuffle questions
  const shuffleArray = <T,>(array: T[]): T[] => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Derive active question
  const currentQuestion: Question | undefined = questions[currentQuestionIndex];

  // Intercept navigation during active quiz
  const attemptExitQuiz = (targetAction?: () => void) => {
    if (currentScreen === "quiz" && quizStarted && !isCompleted && !isTimedOut) {
      setPendingNavigation(() => targetAction || null);
      setShowQuitConfirmModal(true);
    } else {
      if (targetAction) targetAction();
    }
  };

  // Exit quiz early and calculate current score result
  const finishQuizEarly = () => {
    const totalAnswered = submittedCount;
    const scoreObtained = score;
    const pct = totalAnswered > 0 ? Math.round((scoreObtained / totalAnswered) * 100) : 0;

    if (totalAnswered > 0) {
      const newTestLog: TakenTest = {
        id: "log_" + Date.now(),
        name: activeQuizTitle + " (" + activeQuizSubtitle + ")",
        score: scoreObtained,
        total: totalAnswered,
        time: "Just now",
        percentage: pct
      };
      saveTakenTests([newTestLog, ...takenTests]);
    }

    if (activeQuizTitle === "Live Quiz Game" && scoreObtained > 0 && currentUser?.id && !quizScoreSubmittedRef.current) {
      quizScoreSubmittedRef.current = true;
      submitLiveQuizScore({
        userId: currentUser.id,
        email: normalizeEmail(currentUser.email || profileEmail) || undefined,
        userName: profileName || currentUser.full_name || "শিক্ষার্থী",
        studentId: profileId || currentUser.student_id || undefined,
        avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
        score: scoreObtained
      });
    }

    setCurrentQuestionIndex(questions.length);
  };

  // Search filter
  const [coursesSearchQuery, setCoursesSearchQuery] = useState<string>("");
  const [selectedCourseCategory, setSelectedCourseCategory] = useState<string>("All");
  const [expandedCourse, setExpandedCourse] = useState<string | null>(null);

  // Custom User Routine State (persisted inside localStorage if client-side)
  const [routineTasks, setRoutineTasks] = useState<RoutineItem[]>([]);
  const [newRoutineText, setNewRoutineText] = useState<string>("");
  const [newRoutineCategory, setNewRoutineCategory] = useState<string>("GK");

  // Test History State (persisted inside localStorage)
  const [takenTests, setTakenTests] = useState<TakenTest[]>([]);

  // Load state from local storage on mount (Safe client-side execution)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedRoutine = localStorage.getItem("job_master_routine");
      if (savedRoutine) {
        try {
          setRoutineTasks(JSON.parse(savedRoutine));
        } catch (e) {
          console.warn("Failed to parse saved routine:", e);
        }
      }

      const savedTests = localStorage.getItem("job_master_tests_history");
      if (savedTests) {
        try {
          setTakenTests(JSON.parse(savedTests));
        } catch (e) {
          console.warn("Failed to parse saved tests history:", e);
        }
      }

      const savedSound = localStorage.getItem("job_master_sound");
      if (savedSound !== null) {
        setSoundEnabled(savedSound === "true");
      }

      const savedAvatar = localStorage.getItem("job_master_user_avatar");
      const safeSavedAvatar = getSafeHttpAvatarUrl(savedAvatar);
      if (safeSavedAvatar) {
        setProfileAvatarUrl(safeSavedAvatar);
      } else if (savedAvatar) {
        localStorage.removeItem("job_master_user_avatar");
      }

      // Restore cached user profile from localStorage
      const cachedUserRaw = localStorage.getItem("job_master_current_user");
      if (cachedUserRaw) {
        try {
          const u: UserProfile = JSON.parse(cachedUserRaw);
          if (u && u.status !== "Banned") {
            setCurrentUser(u);
            setIsLoggedIn(true);
            setProfileName(u.full_name || "শিক্ষার্থী");
            setProfileEmail(u.email || "");
            setProfilePhone(u.phone_number || "");
            setProfileId(u.student_id || `JM-${u.id.substring(0, 6)}`);
          }
        } catch (e) {}
      }

      // Sync Supabase Auth Session
      const syncUserFromSession = async (session: any) => {
        if (!session?.user) return;
        const user = session.user;

        let profile = await fetchUserProfile(user.id);
        if (!profile) {
          // Auto create profile from OAuth metadata if DB row isn't fetched yet
          profile = {
            id: user.id,
            email: user.email || "",
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "শিক্ষার্থী",
            phone_number: user.user_metadata?.phone_number || "",
            student_id: user.user_metadata?.student_id || generateStudentId(),
            role: "Student",
            status: "Active",
          };
          await upsertUserProfile(profile);
        }

        if (profile.status === "Banned") {
          alert("আপনার অ্যাকাউন্টটি স্থগিত/নিষিদ্ধ করা হয়েছে।");
          localStorage.removeItem("job_master_current_user");
          const supabase = getSupabase();
          if (supabase) await supabase.auth.signOut();
          setCurrentUser(null);
          setIsLoggedIn(false);
          return;
        }

        const persistentSid = profile.student_id || currentUser?.student_id || profileId || (profile.id ? `JM-${profile.id.substring(0, 6)}` : generateStudentId());
        profile.student_id = persistentSid;
        // Google Auth Avatar from user metadata (HTTP/HTTPS URL only; ignore base64 gallery overrides)
        const googleAvatar = getSafeHttpAvatarUrl(
          user.user_metadata?.avatar_url || user.user_metadata?.picture || user.user_metadata?.avatar || profile.avatar_url || ""
        );
        if (googleAvatar) {
          profile.avatar_url = googleAvatar;
          if (typeof window !== "undefined") {
            localStorage.setItem("job_master_cached_avatar", googleAvatar);
            localStorage.setItem("job_master_user_avatar", googleAvatar);
          }
          // Keep DB profile avatar_url synced with Google CDN URL if missing
          upsertUserProfile(profile).catch(() => {});
        }
        setCurrentUser(profile);
        setIsLoggedIn(true);
        setShowAuthModal(false);
        setProfileName(profile.full_name || user.email?.split("@")[0] || "শিক্ষার্থী");
        setProfileEmail(profile.email || user.email || "");
        setProfilePhone(profile.phone_number || "");
        setProfileId(persistentSid);
        localStorage.setItem("job_master_current_user", JSON.stringify(profile));
        setProfileAvatarUrl(googleAvatar);

        // Auto redirect to Model Test / Exam option if coming from pending intent or pending paper
        const pendingPaperId = localStorage.getItem("job_master_pending_paper_id");
        if (pendingPaperId) {
          localStorage.removeItem("job_master_pending_paper_id");
          localStorage.removeItem("job_master_pending_intent");
          
          let paper = examPapers.find(p => p.id === pendingPaperId);
          if (!paper) {
            try {
              const allPapers = await fetchExamPapersFromDb();
              if (allPapers && allPapers.length > 0) {
                setExamPapers(allPapers);
                paper = allPapers.find(p => p.id === pendingPaperId);
              }
            } catch (e) {
              console.error("Failed to fetch papers for pending exam redirect", e);
            }
          }
          if (paper) {
            handleOpenTakeExamDirectly(paper);
            return;
          }
        }

        const pendingPkgId = localStorage.getItem("job_master_pending_package_id");
        if (pendingPkgId) {
          localStorage.removeItem("job_master_pending_package_id");
          localStorage.removeItem("job_master_pending_intent");
          let matchedPkg =
            packagesList.find((p) => p.id === pendingPkgId) ||
            DEFAULT_PACKAGES.find((p) => p.id === pendingPkgId);
          if (!matchedPkg) {
            try {
              const freshPkgs = await fetchPackagesFromDb();
              if (freshPkgs && freshPkgs.length > 0) {
                setPackagesList(freshPkgs);
                matchedPkg = freshPkgs.find((p) => p.id === pendingPkgId);
              }
            } catch (e) {}
          }
          setCurrentScreen("packages");
          if (matchedPkg) {
            setSelectedManualMethod(null);
            setManualSenderNumber("");
            setManualTrxId("");
            setManualPaymentError("");
            setManualPaymentSuccessMsg("");
            setCopiedManualNumber(false);
            setSelectedPurchasePkg(matchedPkg);
          }
          return;
        }

        const pendingIntent = localStorage.getItem("job_master_pending_intent");
        if (pendingIntent) {
          localStorage.removeItem("job_master_pending_intent");
          if (pendingIntent === "exams" || pendingIntent === "all-live-exams" || pendingIntent === "model_test") {
            setCurrentScreen("all-live-exams");
          } else if (pendingIntent === "live_quiz" || pendingIntent === "quiz") {
            setPendingAutoStartLiveQuiz(true);
          } else if (pendingIntent === "packages") {
            setCurrentScreen("packages");
          }
        }
      };

      const supabase = getSupabase();
      if (supabase) {
        // Exchange code if redirected back from OAuth PKCE flow or Implicit hash
        if (typeof window !== "undefined") {
          // 1. PKCE flow code exchange (?code=...)
          const urlParams = new URLSearchParams(window.location.search);
          const code = urlParams.get("code");
          if (code) {
            supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
              if (error) {
                console.warn("OAuth exchangeCodeForSession error:", error.message);
              } else if (data?.session) {
                syncUserFromSession(data.session);
              }
              // Clean query parameter from URL without reloading
              const cleanUrl = new URL(window.location.href);
              cleanUrl.searchParams.delete("code");
              cleanUrl.searchParams.delete("state");
              cleanUrl.searchParams.delete("error");
              cleanUrl.searchParams.delete("error_description");
              window.history.replaceState({}, document.title, cleanUrl.toString());
            }).catch((err) => {
              console.warn("OAuth exchange error:", err);
            });
          }

          // 2. Implicit flow hash token extraction (#access_token=...&refresh_token=...)
          if (window.location.hash && window.location.hash.includes("access_token=")) {
            try {
              const hashString = window.location.hash.startsWith("#") ? window.location.hash.substring(1) : window.location.hash;
              const hashParams = new URLSearchParams(hashString);
              const accessToken = hashParams.get("access_token");
              const refreshToken = hashParams.get("refresh_token");
              if (accessToken && refreshToken) {
                supabase.auth.setSession({
                  access_token: accessToken,
                  refresh_token: refreshToken,
                }).then(({ data, error }) => {
                  if (data?.session) {
                    syncUserFromSession(data.session);
                  }
                  window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
                }).catch((err) => {
                  console.warn("OAuth setSession error:", err);
                });
              }
            } catch (hashErr) {
              console.warn("Hash session parse error:", hashErr);
            }
          }

          // 3. Popup window callback detection: If opened as popup by parent window
          if (window.opener && window.opener !== window) {
            try {
              window.opener.postMessage({ type: "SUPABASE_AUTH_SUCCESS" }, "*");
            } catch (e) {}
            setTimeout(() => {
              try { window.close(); } catch (e) {}
            }, 600);
          }

          // 4. Main window listener for popup success and callback messages
          const handlePopupMessage = async (e: MessageEvent) => {
            if (e.data?.type === "SUPABASE_AUTH_SUCCESS" || e.data?.type === "SUPABASE_AUTH_CALLBACK") {
              if (e.data?.code) {
                try {
                  await supabase.auth.exchangeCodeForSession(e.data.code);
                } catch (err) {}
              }
              const { data: { session } } = await supabase.auth.getSession();
              if (session?.user) {
                syncUserFromSession(session);
              }
            }
          };
          window.addEventListener("message", handlePopupMessage);

          // 5. BroadcastChannel listener across tabs/windows
          if (typeof BroadcastChannel !== "undefined") {
            try {
              const bc = new BroadcastChannel("jobmaster_auth_channel");
              bc.onmessage = async (e) => {
                if (e.data?.type === "SUPABASE_AUTH_CALLBACK" || e.data?.type === "SUPABASE_AUTH_SUCCESS") {
                  if (e.data?.code) {
                    try {
                      await supabase.auth.exchangeCodeForSession(e.data.code);
                    } catch (err) {}
                  }
                  const { data: { session } } = await supabase.auth.getSession();
                  if (session?.user) {
                    syncUserFromSession(session);
                  }
                }
              };
            } catch (bcErr) {}
          }
        }

        supabase.auth.getSession().then(({ data: { session } }) => {
          if (session?.user) {
            syncUserFromSession(session).finally(() => setAuthHydrated(true));
          } else {
            setAuthHydrated(true);
          }
        }).catch(() => {
          setAuthHydrated(true);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
          if (session?.user) {
            await syncUserFromSession(session);
          } else if (event === "SIGNED_OUT") {
            setCurrentUser(null);
            setIsLoggedIn(false);
            setProfileName("Guest User");
            setProfileEmail("guest@jobmaster.com");
            setProfilePhone("");
            setProfileId("");
            localStorage.removeItem("job_master_current_user");
          }
        });
      }

      // Synchronously load cached exam papers & packages for instant 0ms rendering
      const cachedExams = getCachedExamPapers();
      if (cachedExams && cachedExams.length > 0) {
        setExamPapers(cachedExams);
        setIsExamsLoading(false);
      }

      const cachedPkgs = getCachedPackages();
      if (cachedPkgs && cachedPkgs.length > 0) {
        setPackagesList(cachedPkgs);
      }

      const cachedCourses = getCachedCourses();
      if (cachedCourses && cachedCourses.length > 0) {
        setCoursesList(cachedCourses);
      }

      const cachedPrep = getCachedPrepSubjects();
      if (cachedPrep && cachedPrep.length > 0) {
        setPrepSubjectsList(cachedPrep);
      }

      const cachedQbSubs = getCachedQbSubjects();
      if (cachedQbSubs) {
        setQbSubjectsList(cachedQbSubs);
      }

      const cachedCircCats = getCachedJobCircularCategories();
      if (cachedCircCats && cachedCircCats.length > 0) {
        setJobCircularCategories(cachedCircCats);
      }

      fetchAppSettingsFromDb().then(settings => {
        if (settings) setAppSettings(settings);
      });

      const unsubAppSettings = subscribeToAppSettings((newSettings) => {
        if (newSettings) setAppSettings(newSettings);
      });

      // Background fetch dynamic published exam papers & subscribe to real-time changes (SWR pattern)
      fetchExamPapersFromDb()
        .then(papers => {
          if (papers && papers.length > 0) {
            setExamPapers(papers);
          }
          setIsExamsLoading(false);
        })
        .catch(() => {
          setIsExamsLoading(false);
        });

      const unsubscribe = subscribeToExamPapers((updatedPapers) => {
        if (updatedPapers && updatedPapers.length > 0) {
          setExamPapers(updatedPapers);
        }
        setIsExamsLoading(false);
      });

      // Fetch dynamic packages & subscribe
      fetchPackagesFromDb().then(pkgs => {
        if (pkgs && pkgs.length > 0) {
          setPackagesList(pkgs);
        }
      });

      const unsubPkgs = subscribeToPackages((updatedPkgs) => {
        if (updatedPkgs && updatedPkgs.length > 0) {
          setPackagesList(updatedPkgs);
        }
      });

      // Fetch dynamic courses & prep subjects & pro section & subscribe
      fetchCoursesFromDb().then(courses => {
        if (courses) {
          setCoursesList(courses);
        }
      });
      fetchPrepSubjectsFromDb().then(prep => {
        if (prep) {
          setPrepSubjectsList(prep);
        }
      });
      fetchProSectionFromDb().then(pro => {
        if (pro && pro.length > 0) {
          setProSectionList(pro);
        }
      });
      fetchQbSubjectsFromDb().then(qbSubs => {
        if (qbSubs) {
          setQbSubjectsList(qbSubs);
        }
      });

      const unsubCoursesPrep = subscribeToCoursesAndPrep(
        (updatedCourses) => setCoursesList(updatedCourses),
        (updatedPrep) => setPrepSubjectsList(updatedPrep),
        (updatedPro) => setProSectionList(updatedPro)
      );
      const unsubQbSubjects = subscribeToQbSubjects((updatedQb) => {
        if (updatedQb) setQbSubjectsList(updatedQb);
      });

      const cachedParticipantCounts = getCachedExamParticipantCounts();
      if (Object.keys(cachedParticipantCounts).length > 0) {
        setExamParticipantCounts(cachedParticipantCounts);
      }

      fetchExamParticipantCountsFromDb().then((counts) => {
        if (counts) setExamParticipantCounts(counts);
      });

      const unsubExamParticipants = subscribeToExamParticipantCounts((counts) => {
        setExamParticipantCounts(counts);
      });

      fetchJobCircularCategoriesOnlyFromDb().then((categories) => {
        if (categories && categories.length > 0) setJobCircularCategories(categories);
      });

      const unsubCirculars = subscribeToJobCirculars((updatedCats) => {
        if (updatedCats && updatedCats.length > 0) setJobCircularCategories(updatedCats);
      });

      // Automatic background recovery for slow mobile / Android WebView cold starts when initial fetch hit fallback
      let isMounted = true;
      const syncPendingDatasets = () => {
        if (!isMounted) return;
        if (!isExamPapersLoadedFromServer()) {
          fetchExamPapersFromDb(true)
            .then((papers) => {
              if (isMounted && papers && papers.length > 0) setExamPapers(papers);
            })
            .catch(() => {});
        }
        if (!isCoursesLoadedFromServer()) {
          fetchCoursesFromDb(true)
            .then((courses) => {
              if (isMounted && courses && courses.length > 0) setCoursesList(courses);
            })
            .catch(() => {});
        }
        if (!isPrepSubjectsLoadedFromServer()) {
          fetchPrepSubjectsFromDb(true)
            .then((prep) => {
              if (isMounted && prep && prep.length > 0) setPrepSubjectsList(prep);
            })
            .catch(() => {});
        }
        if (!isProSectionLoadedFromServer()) {
          fetchProSectionFromDb(true)
            .then((pro) => {
              if (isMounted && pro && pro.length > 0) setProSectionList(pro);
            })
            .catch(() => {});
        }
        if (!isQbSubjectsLoadedFromServer()) {
          fetchQbSubjectsFromDb(true)
            .then((qbSubs) => {
              if (isMounted && qbSubs) setQbSubjectsList(qbSubs);
            })
            .catch(() => {});
        }
        if (!isPackagesLoadedFromServer()) {
          fetchPackagesFromDb(true)
            .then((pkgs) => {
              if (isMounted && pkgs && pkgs.length > 0) setPackagesList(pkgs);
            })
            .catch(() => {});
        }
        if (!isAppSettingsLoadedFromServer()) {
          fetchAppSettingsFromDb(true)
            .then((settings) => {
              if (isMounted && settings) setAppSettings(settings);
            })
            .catch(() => {});
        }
      };

      const retryTimers = [3500, 9000, 20000].map((delayMs) =>
        setTimeout(() => {
          syncPendingDatasets();
        }, delayMs)
      );

      const handlePageShow = (e: PageTransitionEvent) => {
        if (e.persisted) {
          syncPendingDatasets();
        }
      };
      window.addEventListener("pageshow", handlePageShow);

      return () => {
        isMounted = false;
        retryTimers.forEach((t) => clearTimeout(t));
        window.removeEventListener("pageshow", handlePageShow);
        if (unsubscribe) unsubscribe();
        if (unsubExamParticipants) unsubExamParticipants();
        if (unsubPkgs) unsubPkgs();
        if (unsubCoursesPrep) unsubCoursesPrep();
        if (unsubQbSubjects) unsubQbSubjects();
        if (unsubCirculars) unsubCirculars();
        if (unsubAppSettings) unsubAppSettings();
      };
    }
  }, []);

  // Reset inline apply-link reveal box whenever active circular post changes
  const selectedCircularPostId = selectedCircularPost?.id || "";
  useEffect(() => {
    setShowCircularApplyLinkBox(false);
    setCircularApplyLinkCopied(false);
  }, [selectedCircularPostId]);

  // Lazy-load job circular posts ONLY after user clicks a circular card (enters job-circulars screen)
  useEffect(() => {
    if (typeof window === "undefined" || currentScreen !== "job-circulars") return;

    let cancelled = false;
    const cachedPosts = getCachedJobCircularPosts();
    if (cachedPosts && cachedPosts.length > 0) {
      setJobCircularPosts(cachedPosts);
      setIsCircularPostsLoading(false);
    } else {
      setIsCircularPostsLoading(true);
    }

    fetchJobCircularsFromDb()
      .then(({ categories, posts }) => {
        if (cancelled) return;
        if (categories && categories.length > 0) setJobCircularCategories(categories);
        if (posts) setJobCircularPosts(posts);
        setIsCircularPostsLoading(false);
      })
      .catch(() => {
        if (!cancelled) setIsCircularPostsLoading(false);
      });

    const unsubPosts = subscribeToJobCirculars(
      (updatedCats) => {
        if (!cancelled && updatedCats && updatedCats.length > 0) {
          setJobCircularCategories(updatedCats);
        }
      },
      (updatedPosts) => {
        if (!cancelled && updatedPosts) {
          setJobCircularPosts(updatedPosts);
          setIsCircularPostsLoading(false);
        }
      }
    );

    return () => {
      cancelled = true;
      if (unsubPosts) unsubPosts();
    };
  }, [currentScreen]);

  // Keep selectedCourseDetail in sync when coursesList updates
  useEffect(() => {
    if (selectedCourseDetail && coursesList && coursesList.length > 0) {
      const freshCourse = coursesList.find(c => c.id === selectedCourseDetail.id);
      if (freshCourse) {
        if (JSON.stringify(freshCourse) !== JSON.stringify(selectedCourseDetail)) {
          setSelectedCourseDetail(freshCourse);
        }
      }
    }
  }, [coursesList, selectedCourseDetail]);

  // Keep selectedPrepSubSubject in sync within its actual parent (Course vs Prep Subject vs Pro Section)
  useEffect(() => {
    if (!selectedPrepSubSubject) return;

    const subMatches = (s: any) =>
      (s?.id && selectedPrepSubSubject.id && s.id.trim().toLowerCase() === selectedPrepSubSubject.id.trim().toLowerCase()) ||
      (s?.name && selectedPrepSubSubject.name && s.name.trim().toLowerCase() === selectedPrepSubSubject.name.trim().toLowerCase());

    let foundInSub: any = null;

    if (selectedCourseDetail && coursesList) {
      const parentCourse = coursesList.find(
        c =>
          (c.id && selectedCourseDetail.id && c.id === selectedCourseDetail.id) ||
          (c.name && selectedCourseDetail.name && c.name.toLowerCase() === selectedCourseDetail.name.toLowerCase())
      );
      if (parentCourse?.subSubjects) {
        foundInSub = parentCourse.subSubjects.find(subMatches) || null;
      }
    } else if (isQuestionBankActive || (!isProSectionActive && (selectedPrepSubject || "").trim().toLowerCase().includes("প্রশ্ন ব্যাংক"))) {
      foundInSub = qbSubjectsList.find(subMatches) || null;
    } else if (isProSectionActive && proSectionList) {
      const normParent = (selectedPrepSubject || "").trim().toLowerCase();
      const parentPro = proSectionList.find(
        (p: any) =>
          (p.id && p.id.toLowerCase() === normParent) ||
          (p.name && p.name.toLowerCase() === normParent)
      );
      if (parentPro?.subSubjects) {
        foundInSub = parentPro.subSubjects.find(subMatches) || null;
      }
    } else if (prepSubjectsList) {
      const normParent = (selectedPrepSubject || "").trim().toLowerCase();
      const parentPrep = prepSubjectsList.find(
        (p: any) =>
          (p.id && p.id.toLowerCase() === normParent) ||
          (p.name && p.name.toLowerCase() === normParent) ||
          (p.bnName && p.bnName.toLowerCase() === normParent)
      );
      if (parentPrep?.subSubjects) {
        foundInSub = parentPrep.subSubjects.find(subMatches) || null;
      }
    }

    if (foundInSub && JSON.stringify(foundInSub) !== JSON.stringify(selectedPrepSubSubject)) {
      setSelectedPrepSubSubject(foundInSub);
    }
  }, [coursesList, prepSubjectsList, proSectionList, qbSubjectsList, selectedCourseDetail, selectedPrepSubject, isProSectionActive, isQuestionBankActive, selectedPrepSubSubject]);

  // 1-second interval tick for live exam elapsed timer
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTick(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Memoized current active live exams (instant 0ms filtering & sorting; excludes Question Bank & Preparation Hub)
  const liveExamsList = useMemo(() => {
    const lives = examPapers.filter(p => !isQuestionBankPaper(p) && !isPrepHubPaper(p) && getExamStatus(p) === "Live");
    return sortExamPapersForDisplay(lives);
  }, [examPapers, liveTick]);

  // Memoized upcoming exams across all courses sorted chronologically by nearest date (max 10 cards)
  const upcomingExamsList = useMemo(() => {
    const upcomings = examPapers.filter(
      p => !isQuestionBankPaper(p) && !isPrepHubPaper(p) && getExamStatus(p) === "Upcoming"
    );
    upcomings.sort((a, b) => {
      const rawA = a.startDateTime || a.examDate || "";
      const rawB = b.startDateTime || b.examDate || "";
      const timeA = rawA ? new Date(rawA).getTime() : NaN;
      const timeB = rawB ? new Date(rawB).getTime() : NaN;
      const safeA = Number.isNaN(timeA) ? Number.MAX_SAFE_INTEGER : timeA;
      const safeB = Number.isNaN(timeB) ? Number.MAX_SAFE_INTEGER : timeB;
      if (safeA !== safeB) return safeA - safeB;
      const createdA = new Date(a.createdAt || 0).getTime() || 0;
      const createdB = new Date(b.createdAt || 0).getTime() || 0;
      return createdA - createdB;
    });
    return upcomings.slice(0, 10);
  }, [examPapers, liveTick]);

  // 4-second carousel auto-rotation with continuous left-sliding infinite loop
  useEffect(() => {
    if (liveExamsList.length <= 1 || isLivePaused) return;
    const interval = setInterval(() => {
      setIsLiveTransitioning(true);
      setActiveLiveExamIndex(prev => prev + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, [liveExamsList.length, isLivePaused, liveAutoPlayKey]);

  // Pause immediately when user interacts; resume auto-scroll from current card 5s after user stops
  const scheduleLiveAutoResume = useCallback(() => {
    clearLiveResumeTimer();
    if (liveExamsList.length <= 1) {
      setIsLivePaused(false);
      return;
    }
    setIsLivePaused(true);
    liveResumeTimeoutRef.current = setTimeout(() => {
      liveResumeTimeoutRef.current = null;
      setIsLiveTransitioning(true);
      setActiveLiveExamIndex(prev => (prev >= liveExamsList.length ? 1 : prev + 1));
      setIsLivePaused(false);
      setLiveAutoPlayKey(prev => prev + 1);
    }, 5000);
  }, [clearLiveResumeTimer, liveExamsList.length]);

  useEffect(() => {
    return () => {
      clearLiveResumeTimer();
    };
  }, [clearLiveResumeTimer]);

  const handleNextLiveCard = useCallback((delayResume = false) => {
    if (liveExamsList.length <= 1) return;
    setIsLiveTransitioning(true);
    setActiveLiveExamIndex(prev => (prev >= liveExamsList.length ? 1 : prev + 1));
    if (delayResume) {
      scheduleLiveAutoResume();
    } else {
      resetLiveAutoPlay();
    }
  }, [liveExamsList.length, resetLiveAutoPlay, scheduleLiveAutoResume]);

  const handlePrevLiveCard = useCallback((delayResume = false) => {
    if (liveExamsList.length <= 1) return;
    setIsLiveTransitioning(true);
    setActiveLiveExamIndex(prev => {
      if (prev <= 0) {
        return liveExamsList.length - 1;
      }
      if (prev >= liveExamsList.length) {
        return liveExamsList.length - 1;
      }
      return prev - 1;
    });
    if (delayResume) {
      scheduleLiveAutoResume();
    } else {
      resetLiveAutoPlay();
    }
  }, [liveExamsList.length, resetLiveAutoPlay, scheduleLiveAutoResume]);

  const handleLiveTouchStart = (e: React.TouchEvent) => {
    clearLiveResumeTimer();
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    isHorizontalLiveSwipeRef.current = null;
    didLiveSwipeRef.current = false;
    setLiveDragOffsetPx(0);
    setIsLivePaused(true);
  };

  const handleLiveTouchMove = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = e.touches[0].clientX - touchStartXRef.current;
    const dy = e.touches[0].clientY - touchStartYRef.current;

    if (isHorizontalLiveSwipeRef.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      isHorizontalLiveSwipeRef.current = Math.abs(dx) > Math.abs(dy);
    }

    if (isHorizontalLiveSwipeRef.current) {
      clearLiveResumeTimer();
      setIsLivePaused(true);
      didLiveSwipeRef.current = Math.abs(dx) > 12;
      setLiveDragOffsetPx(dx);
    }
  };

  const handleLiveTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const wasHorizontal = isHorizontalLiveSwipeRef.current !== false;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    isHorizontalLiveSwipeRef.current = null;
    setLiveDragOffsetPx(0);

    if (startX === null) {
      scheduleLiveAutoResume();
      return;
    }

    const touchEndX = e.changedTouches[0]?.clientX ?? startX;
    const diff = startX - touchEndX;

    if (wasHorizontal && Math.abs(diff) > 30) {
      didLiveSwipeRef.current = true;
      if (diff > 0) {
        handleNextLiveCard(true);
      } else {
        handlePrevLiveCard(true);
      }
    } else {
      scheduleLiveAutoResume();
    }
  };

  const handleLiveTouchCancel = () => {
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    isHorizontalLiveSwipeRef.current = null;
    setLiveDragOffsetPx(0);
    scheduleLiveAutoResume();
  };

  const handleLiveMouseDown = (e: React.MouseEvent) => {
    clearLiveResumeTimer();
    mouseStartXRef.current = e.clientX;
    didLiveSwipeRef.current = false;
    setLiveDragOffsetPx(0);
    setIsLivePaused(true);
  };

  const handleLiveMouseMove = (e: React.MouseEvent) => {
    if (mouseStartXRef.current === null) return;
    const dx = e.clientX - mouseStartXRef.current;
    if (Math.abs(dx) > 6) {
      clearLiveResumeTimer();
      setIsLivePaused(true);
      didLiveSwipeRef.current = Math.abs(dx) > 12;
      setLiveDragOffsetPx(dx);
    }
  };

  const handleLiveMouseUp = (e: React.MouseEvent) => {
    const startX = mouseStartXRef.current;
    mouseStartXRef.current = null;
    setLiveDragOffsetPx(0);

    if (startX === null) {
      scheduleLiveAutoResume();
      return;
    }

    const diff = startX - e.clientX;

    if (Math.abs(diff) > 30) {
      didLiveSwipeRef.current = true;
      if (diff > 0) {
        handleNextLiveCard(true);
      } else {
        handlePrevLiveCard(true);
      }
    } else {
      scheduleLiveAutoResume();
    }
  };

  // Seamless reset when reaching the clone item at the end of the carousel
  useEffect(() => {
    if (liveExamsList.length <= 1) return;
    if (activeLiveExamIndex === liveExamsList.length) {
      const timer = setTimeout(() => {
        setIsLiveTransitioning(false);
        setActiveLiveExamIndex(0);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeLiveExamIndex, liveExamsList.length]);

  // Bidirectional Infinite Scroll refs & handlers for Job Circulars ("চাকরির বিজ্ঞপ্তি") strip
  const circularStripRef = useRef<HTMLDivElement | null>(null);
  const circularBlockRef = useRef<HTMLDivElement | null>(null);
  const isCircularAdjustingRef = useRef<boolean>(false);
  const circularIsDraggingRef = useRef<boolean>(false);
  const circularHasDraggedRef = useRef<boolean>(false);
  const circularDragStartXRef = useRef<number>(0);
  const circularDragStartScrollRef = useRef<number>(0);

  const handleCircularInfiniteScroll = useCallback(() => {
    const scroller = circularStripRef.current;
    const block = circularBlockRef.current;
    if (!scroller || !block || isCircularAdjustingRef.current) return;
    const blockWidth = block.offsetWidth;
    if (blockWidth <= 0) return;

    if (scroller.scrollLeft <= blockWidth * 0.25) {
      isCircularAdjustingRef.current = true;
      scroller.scrollLeft += blockWidth;
      requestAnimationFrame(() => {
        isCircularAdjustingRef.current = false;
      });
    } else if (scroller.scrollLeft >= blockWidth * 1.75) {
      isCircularAdjustingRef.current = true;
      scroller.scrollLeft -= blockWidth;
      requestAnimationFrame(() => {
        isCircularAdjustingRef.current = false;
      });
    }
  }, []);

  useEffect(() => {
    if (currentScreen !== "home") return;
    const rafId = requestAnimationFrame(() => {
      const scroller = circularStripRef.current;
      const block = circularBlockRef.current;
      if (!scroller || !block) return;
      const blockWidth = block.offsetWidth;
      if (blockWidth > 0 && (scroller.scrollLeft < blockWidth * 0.25 || scroller.scrollLeft > blockWidth * 1.75)) {
        isCircularAdjustingRef.current = true;
        scroller.scrollLeft = blockWidth;
        requestAnimationFrame(() => {
          isCircularAdjustingRef.current = false;
        });
      }
    });
    return () => cancelAnimationFrame(rafId);
  }, [currentScreen, jobCircularCategories.length]);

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

  // Reveal quiz and start countdown only after the initial Android ad closes and quiz questions are ready
  useEffect(() => {
    if (
      currentScreen === "quiz" &&
      waitingForQuizAd &&
      !isAndroidAdPlaying &&
      !isAndroidAdPlayingNow() &&
      quizDataReadyRef.current
    ) {
      setWaitingForQuizAd(false);
      setQuizStarted(true);
      setTimeLeft(30);
      setLoading(false);
      requestAnimationFrame(() => {
        if (mainScrollContainerRef.current) {
          mainScrollContainerRef.current.scrollTop = 0;
        }
        window.scrollTo(0, 0);
      });
    }
  }, [currentScreen, waitingForQuizAd, isAndroidAdPlaying]);

  // Timer effect for Taking Exam Modal
  useEffect(() => {
    let timerId: any = null;
    if (takingExamModal && !examSubmitted && examTimer > 0 && !isAndroidAdPlaying && !isPageHidden) {
      timerId = setInterval(() => {
        if (isAndroidAdPlayingNow() || (typeof document !== "undefined" && document.hidden)) return;
        setExamTimer(prev => {
          if (prev <= 1) {
            clearInterval(timerId);
            handleFinishExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [takingExamModal, examSubmitted, examTimer, isAndroidAdPlaying, isPageHidden]);

  // Save routine tasks
  const saveRoutine = (updated: RoutineItem[]) => {
    setRoutineTasks(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_routine", JSON.stringify(updated));
    }
  };

  // Save taken tests
  const saveTakenTests = (updated: TakenTest[]) => {
    setTakenTests(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_tests_history", JSON.stringify(updated));
    }
  };

  // Auth Protection Gatekeeper for Exams & Quizzes (Lazy Auth)
  const handleAuthSuccess = async (user: UserProfile) => {
    const persistentSid = user.student_id || currentUser?.student_id || profileId || (user.id ? `JM-${user.id.substring(0, 6)}` : generateStudentId());
    user.student_id = persistentSid;
    setCurrentUser(user);
    setIsLoggedIn(true);
    setProfileName(user.full_name || "শিক্ষার্থী");
    setProfileEmail(user.email || "");
    setProfilePhone(user.phone_number || "");
    setProfileId(persistentSid);
    setShowAuthModal(false);
    setAuthModalCustomTitle("");
    setAuthModalCustomSubtitle("");

    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_current_user", JSON.stringify(user));
    }

    // If there is a pending exam action, trigger it immediately
    if (pendingExamAction) {
      const action = pendingExamAction;
      setPendingExamAction(null);
      action();
      return;
    }

    // Check pending paper ID in storage
    const pendingPaperId = typeof window !== "undefined" ? localStorage.getItem("job_master_pending_paper_id") : null;
    if (pendingPaperId) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("job_master_pending_paper_id");
        localStorage.removeItem("job_master_pending_intent");
      }
      let paper = examPapers.find(p => p.id === pendingPaperId);
      if (!paper) {
        try {
          const allPapers = await fetchExamPapersFromDb();
          if (allPapers && allPapers.length > 0) {
            setExamPapers(allPapers);
            paper = allPapers.find(p => p.id === pendingPaperId);
          }
        } catch (e) {}
      }
      if (paper) {
        handleOpenTakeExamDirectly(paper);
        return;
      }
    }

    const pendingPkgId = typeof window !== "undefined" ? localStorage.getItem("job_master_pending_package_id") : null;
    if (pendingPkgId) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("job_master_pending_package_id");
        localStorage.removeItem("job_master_pending_intent");
      }
      let matchedPkg =
        packagesList.find((p) => p.id === pendingPkgId) ||
        DEFAULT_PACKAGES.find((p) => p.id === pendingPkgId);
      if (!matchedPkg) {
        try {
          const freshPkgs = await fetchPackagesFromDb();
          if (freshPkgs && freshPkgs.length > 0) {
            setPackagesList(freshPkgs);
            matchedPkg = freshPkgs.find((p) => p.id === pendingPkgId);
          }
        } catch (e) {}
      }
      setCurrentScreen("packages");
      if (matchedPkg) {
        setSelectedManualMethod(null);
        setManualSenderNumber("");
        setManualTrxId("");
        setManualPaymentError("");
        setManualPaymentSuccessMsg("");
        setCopiedManualNumber(false);
        setSelectedPurchasePkg(matchedPkg);
      }
      return;
    }

    const pendingIntent = typeof window !== "undefined" ? localStorage.getItem("job_master_pending_intent") : null;
    if (pendingIntent) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("job_master_pending_intent");
      }
      if (pendingIntent === "exams" || pendingIntent === "all-live-exams" || pendingIntent === "model_test") {
        setCurrentScreen("all-live-exams");
      } else if (pendingIntent === "live_quiz" || pendingIntent === "quiz") {
        startQuizFlow("Live Quiz Game", "লাইভ কুইজ", undefined, true);
      } else if (pendingIntent === "packages") {
        setCurrentScreen("packages");
      }
    } else if (currentScreen === "auth") {
      const dest = previousScreen && previousScreen !== "auth" ? previousScreen : "home";
      setCurrentScreen(dest);
    }
  };

  // Sync active paid package subscription & suppress all Android ads for paid subscribers
  useEffect(() => {
    const userId = currentUser?.id || "";
    const userEmail = currentUser?.email || "";

    if (!isLoggedIn || (!userId && !userEmail)) {
      setActiveSubscription(null);
      setUserPaymentTransactions([]);
      setAndroidAdsSuppressed(false);
      return;
    }

    const cached = userId ? getCachedUserSubscription(userId) : null;
    if (cached && isSubscriptionActive(cached)) {
      setActiveSubscription(cached);
      setAndroidAdsSuppressed(true);
    }

    let cancelled = false;
    fetchActiveUserSubscription(userId, userEmail).then(({ activeSubscription: sub, transactions }) => {
      if (cancelled) return;
      const isActive = isSubscriptionActive(sub);
      setActiveSubscription(isActive ? sub : null);
      setUserPaymentTransactions(transactions || []);
      setAndroidAdsSuppressed(isActive);
    });

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, currentUser?.id, currentUser?.email]);

  const openPackagePurchaseModal = (pkg: any) => {
    if (!isLoggedIn || !currentUser || !isValidRegisteredEmail(currentUser.email)) {
      handleRequireEmailAuthForPackage(pkg, "signin");
      return;
    }
    setSelectedManualMethod(null);
    setManualSenderNumber("");
    setManualTrxId("");
    setManualPaymentError("");
    setManualPaymentSuccessMsg("");
    setCopiedManualNumber(false);
    setSelectedPurchasePkg(pkg);
  };

  const closePackagePurchaseModal = () => {
    setSelectedPurchasePkg(null);
    setSelectedManualMethod(null);
    setManualSenderNumber("");
    setManualTrxId("");
    setManualPaymentError("");
    setManualPaymentSuccessMsg("");
    setCopiedManualNumber(false);
  };

  const handleRequireEmailAuthForPackage = (pkg: any, mode: "signin" | "signup" = "signin") => {
    if (typeof window !== "undefined" && pkg?.id) {
      localStorage.removeItem("job_master_pending_paper_id");
      localStorage.setItem("job_master_pending_package_id", pkg.id);
      localStorage.setItem("job_master_pending_intent", "packages");
    }
    closePackagePurchaseModal();
    setAuthModalMode(mode);
    setAuthModalCustomTitle("প্যাকেজ কিনতে সাইন ইন করুন");
    setAuthModalCustomSubtitle("আপনার নির্বাচিত প্যাকেজটি কিনতে অনুগ্রহ করে সাইন ইন করুন।");
    setShowAuthModal(true);
  };

  const handleCopyManualTargetNumber = async () => {
    try {
      await navigator.clipboard?.writeText(MANUAL_PAYMENT_TARGET_NUMBER_RAW);
      setCopiedManualNumber(true);
      setTimeout(() => setCopiedManualNumber(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSubmitManualPayment = async (e: React.FormEvent, pkg: any) => {
    e.preventDefault();
    setManualPaymentError("");

    if (!isLoggedIn || !currentUser || !isValidRegisteredEmail(currentUser.email)) {
      handleRequireEmailAuthForPackage(pkg, "signup");
      return;
    }

    if (!selectedManualMethod) {
      setManualPaymentError("দয়া করে একটি পেমেন্ট মাধ্যম (বিকাশ, নগদ বা রকেট) নির্বাচন করুন।");
      return;
    }

    const cleanSender = manualSenderNumber.trim();

    if (!isValidBdPhoneNumber(cleanSender)) {
      setManualPaymentError("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।");
      return;
    }

    setIsSubmittingManualPayment(true);
    try {
      const res = await fetch("/api/packages/manual-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          userEmail: currentUser.email,
          packageId: pkg.id,
          paymentMethod: selectedManualMethod,
          senderNumber: cleanSender,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        if (data?.code === "EMAIL_REGISTRATION_REQUIRED") {
          handleRequireEmailAuthForPackage(pkg, "signup");
          return;
        }
        setManualPaymentError(data?.error || "পেমেন্ট তথ্য জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
        return;
      }

      setManualPaymentSuccessMsg(
        data?.message ||
          "আপনার পেমেন্ট তথ্য সফলভাবে জমা হয়েছে! অ্যাডমিন যাচাই করে অনুমোদন দিলে আপনার প্যাকেজ অ্যাক্টিভ হবে।"
      );
      setManualSenderNumber("");
      setManualTrxId("");

      const refreshed = await fetchActiveUserSubscription(currentUser.id, currentUser.email);
      const isActive = isSubscriptionActive(refreshed.activeSubscription);
      setActiveSubscription(isActive ? refreshed.activeSubscription : null);
      setUserPaymentTransactions(refreshed.transactions || []);
      setAndroidAdsSuppressed(isActive);
    } catch (err: any) {
      setManualPaymentError(err?.message || "সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।");
    } finally {
      setIsSubmittingManualPayment(false);
    }
  };

  const openAuthScreen = (mode: "signin" | "signup" = "signin") => {
    setPreviousScreen(currentScreen === "auth" ? "home" : currentScreen);
    setAuthModalMode(mode);
    setCurrentScreen("auth");
    setShowAuthModal(false);
  };

  const handleCloseAuthScreen = () => {
    if (authModalMode === "signup") {
      setAuthModalMode("signin");
      return;
    }
    setAuthModalCustomTitle("");
    setAuthModalCustomSubtitle("");
    if (typeof window !== "undefined") {
      const pendingIntent = localStorage.getItem("job_master_pending_intent");
      if (pendingIntent === "quiz" || pendingIntent === "live_quiz") {
        localStorage.removeItem("job_master_pending_intent");
      }
    }
    shouldRestoreNextScrollRef.current = true;
    const dest = previousScreen && previousScreen !== "auth" ? previousScreen : "home";
    setCurrentScreen(dest);
    setPendingExamAction(null);
  };

  const handleCloseAuthModal = () => {
    setShowAuthModal(false);
    setAuthModalCustomTitle("");
    setAuthModalCustomSubtitle("");
    setPendingExamAction(null);

    let hadQuizIntent = false;
    if (typeof window !== "undefined") {
      const pendingIntent = localStorage.getItem("job_master_pending_intent");
      if (pendingIntent === "quiz" || pendingIntent === "live_quiz") {
        hadQuizIntent = true;
      }
      localStorage.removeItem("job_master_pending_intent");
      localStorage.removeItem("job_master_pending_paper_id");
      localStorage.removeItem("job_master_pending_package_id");
    }

    // If user cancelled login while attempting to take exam modal, safely return to home
    if (!isLoggedIn && takingExamModal !== null) {
      setQuizStarted(false);
      setLoading(false);
      setTakingExamModal(null);
      setCurrentScreen("home");
      try {
        window.history.replaceState({ appRoot: true }, "", "/");
      } catch (e) {}
    }
  };

  const executeWithAuth = async (action: () => void, intentType: string = "exams", paperId?: string) => {
    if (isLoggedIn && currentUser && currentUser.status !== "Banned") {
      action();
      return;
    }
    if (currentUser && currentUser.status === "Banned") {
      alert("আপনার অ্যাকাউন্টটি অ্যাডমিন কর্তৃক সাময়িকভাবে নিষিদ্ধ করা হয়েছে। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।");
      return;
    }

    // Fast check: check localStorage for saved valid logged-in user profile
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("job_master_current_user");
      if (cached) {
        try {
          const u = JSON.parse(cached);
          if (u && u.id && u.status !== "Banned") {
            const finalSid = u.student_id || profileId || (u.id ? `JM-${u.id.substring(0, 6)}` : generateStudentId());
            setCurrentUser({ ...u, student_id: finalSid });
            setIsLoggedIn(true);
            setProfileName(u.full_name || "শিক্ষার্থী");
            setProfileEmail(u.email || "");
            setProfilePhone(u.phone_number || "");
            setProfileId(finalSid);
            action();
            return;
          }
        } catch (e) {}
      }
    }

    // Perform on-demand check for existing Supabase auth session
    try {
      const supabase = getSupabase();
      if (supabase) {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const profile = await fetchUserProfile(session.user.id);
          if (profile && profile.status !== "Banned") {
            setCurrentUser(profile);
            setIsLoggedIn(true);
            setProfileName(profile.full_name || session.user.email?.split("@")[0] || "শিক্ষার্থী");
            setProfileEmail(profile.email || session.user.email || "");
            action();
            return;
          }
        }
      }
    } catch (e) {
      console.warn("Lazy auth check error:", e);
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_pending_intent", intentType);
      if (paperId) {
        localStorage.setItem("job_master_pending_paper_id", paperId);
      }
    }

    setPendingExamAction(() => action);
    openAuthScreen("signin");
  };

  const ensurePaperQuestionsLoaded = async (paper: ExamPaper): Promise<ExamPaper | null> => {
    // 1. Strict offline check FIRST: if user is offline, NEVER proceed and NEVER load demo questions!
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast("⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।", "offline");
      return null;
    }

    // 2. If paper already has valid loaded questions from database, use them
    const isMockDefault = DEFAULT_EXAM_PAPERS.some(d => d.id === paper.id);
    if (!isMockDefault && paper.questions && Array.isArray(paper.questions) && paper.questions.length > 0) {
      return paper;
    }

    setIsPaperLoading(true);
    try {
      const fullPaper = await fetchExamPaperById(paper.id, true);
      setIsPaperLoading(false);
      if (fullPaper && fullPaper.questions && fullPaper.questions.length > 0) {
        setExamPapers(prev => prev.map(p => p.id === fullPaper.id ? fullPaper : p));
        return fullPaper;
      }
    } catch (e) {
      setIsPaperLoading(false);
      console.error("Failed to lazy load questions for paper:", e);
    }
    setIsPaperLoading(false);

    // If server could not be reached or questions are empty, warn user instead of showing demo questions
    showShareToast("⚠️ ইন্টারনেট সংযোগ নেই বা প্রশ্ন লোড করা যায়নি! ইন্টারনেট চেক করে আবার চেষ্টা করুন।", "offline");
    return null;
  };

  const handleOpenTakeExamDirectly = async (paper: ExamPaper) => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("job_master_pending_paper_id");
      localStorage.removeItem("job_master_pending_intent");
    }

    // Strict offline check
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast("⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।", "offline");
      return;
    }

    const currentStatus = getExamStatus(paper);
    if (currentStatus === "Upcoming") {
      const startTimeFormatted = paper.startDateTime 
        ? new Date(paper.startDateTime).toLocaleString("bn-BD", { timeZone: "Asia/Dhaka", month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })
        : paper.examDate;
      alert(`⏳ পরীক্ষাটি এখনো শুরু হয়নি!\n\nপরীক্ষা শুরুর সময়:\n${startTimeFormatted}\n\nনির্ধারিত সময় শুরু হলেই আপনি লাইভ পরীক্ষায় অংশ নিতে পারবেন।`);
      return;
    }

    // Lazy load full questions on demand if not loaded yet
    const fullPaper = await ensurePaperQuestionsLoaded(paper);
    if (!fullPaper || !fullPaper.questions || fullPaper.questions.length === 0) {
      // Questions failed to load - do NOT inject demo questions!
      return;
    }

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("jobmaster_active_exam_paper", JSON.stringify(fullPaper));
        localStorage.setItem("jobmaster_active_exam_answers", JSON.stringify({}));
      } catch (e) {}
    }

    const duration = fullPaper.totalDurationSeconds || (fullPaper.questions?.length || fullPaper.questionCount || 10) * 36;
    triggerAndroidInterstitialAd("start_exam");
    setTakingExamModal(fullPaper);
    setExamUserAnswers({});
    setExamSubmitted(false);
    setExamResultSummary(null);
    setExamInitialTime(duration);
    setExamTimer(duration);
    setShowExamNoticeAlert(true);
    setExamQuestionsDrawerOpen(false);
    setShowExamSubmitConfirmModal(false);
    if (soundEnabled) quizAudio.playClick();
  };

  // Exam Paper Handlers - Accessible directly by all students (no registration or login required)
  const handleOpenTakeExam = (paper: ExamPaper) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast("⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।", "offline");
      return;
    }
    handleOpenTakeExamDirectly(paper);
  };

  const handleOpenViewPaper = async (paper: ExamPaper) => {
    // Lazy load full questions on demand if not loaded yet
    const fullPaper = await ensurePaperQuestionsLoaded(paper);
    if (!fullPaper) return;
    setViewingPaperModal(fullPaper);
    setPaperFilterSubject("All");
    setRevealedAnswers({});
    setRevealedExplanations({});
    if (soundEnabled) quizAudio.playClick();
  };

  const handleOptionSelectExam = (qIndex: number, optionIdx: number) => {
    if (examSubmitted) return;
    setExamUserAnswers(prev => {
      const next = { ...prev, [qIndex]: optionIdx };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("jobmaster_active_exam_answers", JSON.stringify(next));
        } catch (e) {}
      }
      return next;
    });
    if (soundEnabled) quizAudio.playClick();
  };

  const handleFinishExam = () => {
    if (!takingExamModal || examSubmitted) return;

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("jobmaster_active_exam_paper");
        localStorage.removeItem("jobmaster_active_exam_answers");
      } catch (e) {}
    }

    const paper = takingExamModal;
    const questionsList = paper.questions || [];
    const totalQuestions = questionsList.length;

    let correctCount = 0;
    let wrongCount = 0;
    let answeredCount = 0;

    questionsList.forEach((q, idx) => {
      if (examUserAnswers[idx] !== undefined) {
        answeredCount++;
        if (examUserAnswers[idx] === q.correctIndex) {
          correctCount++;
        } else {
          wrongCount++;
        }
      }
    });

    const skippedCount = totalQuestions - answeredCount;
    const penalty = wrongCount * 0.50; // -0.50 per wrong answer
    const netMarks = Math.max(0, correctCount - penalty);
    const percentage = totalQuestions > 0 ? Math.round((netMarks / totalQuestions) * 100) : 0;

    const timeTakenSecs = Math.max(1, examInitialTime - examTimer);
    const mins = Math.floor(timeTakenSecs / 60);
    const secs = timeTakenSecs % 60;
    const timeTakenFormatted = `${mins > 0 ? `${mins} মি: ` : ""}${secs} সে:`;

    triggerAndroidInterstitialAd("submit_exam");
    setExamSubmitted(true);
    setExamResultSummary({
      totalQuestions,
      answeredCount,
      correctCount,
      wrongCount,
      skippedCount,
      penalty: penalty.toFixed(2),
      netMarks: netMarks.toFixed(2),
      percentage,
      timeTakenFormatted,
      timeTakenSecs
    });

    // Contextually prompt for push notifications upon completing an exam (Store compliant)
    triggerContextualSoftPrompt();

    // Save to test history log
    const newLog: TakenTest = {
      id: "exam_" + Date.now(),
      name: paper.title,
      score: Math.round(netMarks),
      total: totalQuestions,
      time: "Just now",
      percentage
    };
    saveTakenTests([newLog, ...takenTests]);

    // Increment real participant count for standard exams (skip ephemeral custom exams)
    if (!paper.id.startsWith("custom_exam_")) {
      incrementExamParticipantCount(paper.id).then((updatedCounts) => {
        if (updatedCounts) {
          setExamParticipantCounts(updatedCounts);
        }
      });
    }

    // Submit exam score to Supabase & Leaderboard for registered users
    if (correctCount > 0 && currentUser?.id) {
      submitLiveQuizScore({
        userId: currentUser.id,
        email: normalizeEmail(currentUser.email || profileEmail) || undefined,
        userName: profileName || currentUser.full_name || "শিক্ষার্থী",
        studentId: profileId || currentUser.student_id || undefined,
        avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
        score: correctCount
      });
    }

    // Track cumulative profile dashboard question stats
    if (totalQuestions > 0) {
      recordQuestionStats({
        seen: totalQuestions,
        correct: correctCount,
        wrong: wrongCount,
        skipped: skippedCount,
      });
    }

    if (soundEnabled) {
      if (percentage >= 50) quizAudio.playSuccess();
      else quizAudio.playError();
    }
  };

  // Smart Custom Exam Handlers (24h localStorage cache to keep egress near-zero)
  const loadCustomExamSubjects = useCallback(async (forceRefresh: boolean = false) => {
    if (!forceRefresh && customExamSubjects.length > 0) return;
    if (!forceRefresh && typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("jobmaster_custom_exam_subjects_v2");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed?.subjects) && parsed.subjects.length > 0 && Date.now() - (parsed.ts || 0) < 24 * 60 * 60 * 1000) {
            setCustomExamSubjects(parsed.subjects);
            setCustomSubjectsError(null);
            return;
          }
        }
      } catch {}
    }

    setIsLoadingCustomSubjects(true);
    setCustomSubjectsError(null);
    try {
      const res = await fetch(`/api/quiz/subjects${forceRefresh ? "?refresh=1" : ""}`, { cache: forceRefresh ? "no-store" : "default" });
      if (!res.ok) throw new Error("Failed to load subjects");
      const data = await res.json();
      const list = Array.isArray(data?.subjects) ? data.subjects : [];
      setCustomExamSubjects(list);
      if (list.length > 0 && typeof window !== "undefined") {
        try {
          localStorage.setItem("jobmaster_custom_exam_subjects_v2", JSON.stringify({ subjects: list, ts: Date.now() }));
        } catch {}
      }
      if (list.length === 0) {
        setCustomSubjectsError("এই মুহূর্তে সার্ভারে কোনো সাবজেক্ট পাওয়া যায়নি।");
      }
    } catch {
      setCustomSubjectsError("সার্ভার থেকে সাবজেক্ট লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।");
    } finally {
      setIsLoadingCustomSubjects(false);
    }
  }, [customExamSubjects.length]);

  const resetCustomExamSelection = useCallback(() => {
    setSelectedCustomSubject(null);
    setSelectedCustomCount(null);
    setActiveCustomSheet(null);
    setIsCustomSheetVisible(false);
    setIsCustomExamSlowLoading(false);
    if (customSheetTimerRef.current) {
      clearTimeout(customSheetTimerRef.current);
      customSheetTimerRef.current = null;
    }
    if (customExamSlowTimerRef.current) {
      clearTimeout(customExamSlowTimerRef.current);
      customExamSlowTimerRef.current = null;
    }
  }, []);

  // Automatically reset Smart Custom Exam selections whenever leaving the screen
  useEffect(() => {
    if (currentScreen !== "smart-custom-exam") {
      resetCustomExamSelection();
    }
  }, [currentScreen, resetCustomExamSelection]);

  const openCustomSheet = (type: "subject" | "count") => {
    if (type === "count" && !selectedCustomSubject) {
      return;
    }
    if (soundEnabled) quizAudio.playClick();
    if (customSheetTimerRef.current) {
      clearTimeout(customSheetTimerRef.current);
      customSheetTimerRef.current = null;
    }
    if (type === "subject") {
      loadCustomExamSubjects(false);
    }
    setActiveCustomSheet(type);
    setIsCustomSheetVisible(false);
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsCustomSheetVisible(true);
        });
      });
    } else {
      setIsCustomSheetVisible(true);
    }
  };

  const closeCustomSheet = () => {
    if (soundEnabled) quizAudio.playClick();
    setIsCustomSheetVisible(false);
    if (customSheetTimerRef.current) {
      clearTimeout(customSheetTimerRef.current);
    }
    customSheetTimerRef.current = setTimeout(() => {
      setActiveCustomSheet(null);
      customSheetTimerRef.current = null;
    }, 300);
  };

  const handleOpenSmartCustomExam = () => {
    if (soundEnabled) quizAudio.playClick();
    resetCustomExamSelection();
    setPreviousScreen("home");
    setCurrentScreen("smart-custom-exam");
    loadCustomExamSubjects(false);
  };

  const handleStartCustomLiveExam = async () => {
    if (!selectedCustomSubject || !selectedCustomCount || isStartingCustomExam) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast("⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।", "offline");
      return;
    }

    setIsStartingCustomExam(true);
    setIsCustomExamSlowLoading(false);

    // Show "প্রশ্ন লোড হচ্ছে..." ONLY if server response actually feels slow (>=450ms), zero artificial delay!
    if (customExamSlowTimerRef.current) {
      clearTimeout(customExamSlowTimerRef.current);
    }
    customExamSlowTimerRef.current = setTimeout(() => {
      setIsCustomExamSlowLoading(true);
    }, 450);

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const abortTimeout = controller ? setTimeout(() => controller.abort(), 15000) : null;

    try {
      const res = await fetch(
        `/api/quiz/random?mode=custom_exam&subject=${encodeURIComponent(selectedCustomSubject.name)}&limit=${selectedCustomCount}`,
        { cache: "no-store", ...(controller ? { signal: controller.signal } : {}) }
      );
      if (!res.ok) throw new Error("Failed to fetch random questions");
      const data = await res.json();
      const fetchedQs: Question[] = Array.isArray(data?.questions) ? data.questions : [];
      if (fetchedQs.length === 0) {
        showShareToast("⚠️ নির্বাচিত বিষয়ে পর্যাপ্ত প্রশ্ন পাওয়া যায়নি!", "offline");
        return;
      }

      const customPaper: ExamPaper = {
        id: `custom_exam_${Date.now()}`,
        title: `কাস্টম লাইভ এক্সাম - ${selectedCustomSubject.bnName}`,
        course: selectedCustomSubject.name,
        categoryType: "custom_exam",
        examType: "subject",
        subject: selectedCustomSubject.name,
        questionCount: fetchedQs.length,
        timePerQuestionSeconds: 36,
        totalDurationSeconds: fetchedQs.length * 36,
        totalMarks: fetchedQs.length,
        topic: `${selectedCustomSubject.bnName} (${toBanglaDigits(fetchedQs.length)}টি রেন্ডম প্রশ্ন)`,
        examDate: "",
        status: "Live",
        questions: fetchedQs,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (customExamSlowTimerRef.current) {
        clearTimeout(customExamSlowTimerRef.current);
        customExamSlowTimerRef.current = null;
      }
      setIsCustomExamSlowLoading(false);
      await handleOpenTakeExamDirectly(customPaper);
    } catch (err: any) {
      if (err?.name === "AbortError") {
        showShareToast("⚠️ সার্ভার সাড়া দিতে দেরি হচ্ছে। ইন্টারনেট চেক করে আবার চেষ্টা করুন।", "offline");
      } else {
        showShareToast("⚠️ প্রশ্ন লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।", "offline");
      }
    } finally {
      if (abortTimeout) clearTimeout(abortTimeout);
      if (customExamSlowTimerRef.current) {
        clearTimeout(customExamSlowTimerRef.current);
        customExamSlowTimerRef.current = null;
      }
      setIsCustomExamSlowLoading(false);
      setIsStartingCustomExam(false);
    }
  };

  // In-memory cache for questions by subject/key to avoid duplicate fetches
  const questionsCacheRef = useRef<Record<string, Question[]>>({});
  const questionsInFlightRef = useRef<Record<string, Promise<Question[]>>>({});

  // Lightweight Live Quiz prefetch buffer (for instant start & Play Again with zero extra egress on idle Home visits)
  const liveQuizPrefetchRef = useRef<{ questions: Question[]; cycleReset: boolean; fetchedAt: number } | null>(null);
  const liveQuizPrefetchInFlightRef = useRef<Promise<{ questions: Question[]; cycleReset: boolean } | null> | null>(null);

  const readSeenLiveQuizIds = useCallback((): string[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("jobmaster_seen_live_quiz_ids");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String);
      }
    } catch (e) {}
    return [];
  }, []);

  const fetchLiveQuizBatchRaw = useCallback(async (extraExcludeIds: string[] = []): Promise<{ questions: Question[]; cycleReset: boolean } | null> => {
    if (typeof navigator !== "undefined" && !navigator.onLine) return null;
    try {
      const seenIds = readSeenLiveQuizIds();
      const mergedExclude = extraExcludeIds.length > 0
        ? Array.from(new Set([...seenIds, ...extraExcludeIds])).slice(-300)
        : seenIds;
      const excludeParam = mergedExclude.length > 0
        ? `&excludeIds=${encodeURIComponent(mergedExclude.join(","))}`
        : "";
      const res = await fetch(`/api/quiz/random?mode=live_quiz${excludeParam}`, { cache: "no-store" });
      if (!res.ok) return null;
      const data = await res.json();
      if (Array.isArray(data.questions) && data.questions.length > 0) {
        return { questions: data.questions, cycleReset: Boolean(data.cycleReset) };
      }
      return null;
    } catch {
      return null;
    }
  }, [readSeenLiveQuizIds]);

  const prefetchLiveQuizBatch = useCallback((extraExcludeIds: string[] = []) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    const cached = liveQuizPrefetchRef.current;
    if (cached && Date.now() - cached.fetchedAt < 2 * 60 * 1000 && cached.questions.length > 0) return;
    if (liveQuizPrefetchInFlightRef.current) return;

    const p = fetchLiveQuizBatchRaw(extraExcludeIds)
      .then((batch) => {
        if (batch && batch.questions.length > 0) {
          liveQuizPrefetchRef.current = { ...batch, fetchedAt: Date.now() };
        }
        return batch;
      })
      .finally(() => {
        liveQuizPrefetchInFlightRef.current = null;
      });
    liveQuizPrefetchInFlightRef.current = p;
  }, [fetchLiveQuizBatchRaw]);

  const consumeOrFetchLiveQuiz = useCallback(async (): Promise<Question[]> => {
    let batch: { questions: Question[]; cycleReset: boolean } | null = null;
    const cached = liveQuizPrefetchRef.current;
    if (cached && Date.now() - cached.fetchedAt < 2 * 60 * 1000 && cached.questions.length > 0) {
      batch = { questions: cached.questions, cycleReset: cached.cycleReset };
      liveQuizPrefetchRef.current = null;
    } else if (liveQuizPrefetchInFlightRef.current) {
      batch = await liveQuizPrefetchInFlightRef.current;
      liveQuizPrefetchRef.current = null;
    }

    if (!batch || batch.questions.length === 0) {
      batch = await fetchLiveQuizBatchRaw();
    }
    if (!batch || batch.questions.length === 0) {
      throw new Error("Empty response");
    }

    const selected = batch.questions.map((q) => shuffleQuestionOptions(q));
    const newIds = selected.map((q) => String(q.id));
    if (typeof window !== "undefined") {
      try {
        const seenIds = readSeenLiveQuizIds();
        const combined = batch.cycleReset
          ? newIds
          : Array.from(new Set([...seenIds, ...newIds])).slice(-300);
        localStorage.setItem("jobmaster_seen_live_quiz_ids", JSON.stringify(combined));
      } catch (e) {}
    }

    // Silently prefetch the next round in background so "Play Again" is instant (0ms)
    setTimeout(() => {
      prefetchLiveQuizBatch(newIds);
    }, 300);

    return selected;
  }, [fetchLiveQuizBatchRaw, prefetchLiveQuizBatch, readSeenLiveQuizIds]);

  // On-demand questions fetcher with local caching and explicit column selection
  const fetchQuestionsOnDemand = useCallback(async (subjectKey: string = "all"): Promise<Question[]> => {
    if (isQuestionBankSubject(subjectKey)) {
      return [];
    }

    // 1. Check in-memory cache
    if (questionsCacheRef.current[subjectKey] && questionsCacheRef.current[subjectKey].length > 0) {
      return questionsCacheRef.current[subjectKey].filter((q) => !isQuestionBankSubject(q.subject));
    }

    // 2. Check in-flight promise
    if (questionsInFlightRef.current[subjectKey]) {
      return questionsInFlightRef.current[subjectKey];
    }

    // 3. Check Session Storage cache
    if (typeof window !== "undefined") {
      try {
        const stored = sessionStorage.getItem(`jobmaster_questions_${subjectKey}`);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const safeParsed = parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
            if (safeParsed.length > 0) {
              questionsCacheRef.current[subjectKey] = safeParsed;
              return safeParsed;
            }
          }
        }
      } catch (e) {}
    }

    // 4. Check LocalStorage backup (Offline Support)
    if (typeof window !== "undefined") {
      try {
        const localStored = localStorage.getItem(`jobmaster_questions_local_${subjectKey}`);
        if (localStored) {
          const parsed = JSON.parse(localStored);
          if (Array.isArray(parsed) && parsed.length > 0 && !navigator.onLine) {
            const safeParsed = parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
            if (safeParsed.length > 0) {
              questionsCacheRef.current[subjectKey] = safeParsed;
              return safeParsed;
            }
          }
        }
      } catch (e) {}
    }

    const promise = (async () => {
      try {
        const supabase = getSupabase();
        if (!supabase) return QUIZ_QUESTIONS;

        const buildQuestionsQuery = (cols: string) => {
          let q = supabase
            .from("questions")
            .select(cols)
            .not("subjectName", "ilike", "%আউটডেটেড%")
            .not("subjectName", "ilike", "%outdated%")
            .not("subjectName", "ilike", "%question bank%")
            .not("subjectName", "ilike", "%question_bank%")
            .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
            .not("subjectName", "ilike", "%প্রশ্নব্যাংক%")
            .limit(30);

          if (subjectKey !== "all" && subjectKey.trim() !== "") {
            q = q.ilike("subjectName", `%${subjectKey}%`);
          }
          return q;
        };

        let { data, error: sbError } = await buildQuestionsQuery(QUESTIONS_SELECT_FULL);
        if (sbError && isMissingMediaColumnError(sbError)) {
          const fallbackRes = await buildQuestionsQuery(QUESTIONS_SELECT_BASE);
          data = fallbackRes.data as any;
          sbError = fallbackRes.error;
        }
        if (sbError || !data || data.length === 0) {
          if (typeof window !== "undefined") {
            const localStored = localStorage.getItem(`jobmaster_questions_local_${subjectKey}`);
            if (localStored) {
              const parsed = JSON.parse(localStored);
              if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
              }
            }
          }
          return QUIZ_QUESTIONS;
        }

        const mappedQuestions: Question[] = data
          .map((q: any) => {
            let questionText = "Untitled Question";
            const possibleQuestionKeys = ["questionText", "question_text", "question", "title", "text"];
            for (const key of possibleQuestionKeys) {
              if (q[key] !== undefined && q[key] !== null) {
                questionText = String(q[key]);
                break;
              }
            }

            let rawOptions: any = q.options || q.choices || q.answers || q.option_list;
            let options: string[] = [];
            if (Array.isArray(rawOptions)) {
              options = rawOptions.map(String);
            } else if (typeof rawOptions === "string") {
              try {
                const parsed = JSON.parse(rawOptions);
                if (Array.isArray(parsed)) options = parsed.map(String);
              } catch {
                options = rawOptions.split(",").map((s: string) => s.trim());
              }
            } else {
              options = ["Option 1", "Option 2", "Option 3", "Option 4"];
            }

            let correctIndex = Number(q.correctIndex ?? q.correct_index ?? q.correctOptionIndex ?? q.correct_option_index ?? 0);
            if (isNaN(correctIndex) || correctIndex < 0 || correctIndex >= options.length) correctIndex = 0;

            const media = extractQuestionMediaFields(q, options.length);

            return {
              id: Number(q.id) || Date.now(),
              question: questionText,
              options,
              correctIndex,
              subject: q.subject || q.subjectName || q.subject_name,
              explanation: q.explanation || "",
              ...(media.questionImage ? { questionImage: media.questionImage } : {}),
              ...(hasAnyOptionImages(media.optionImages) ? { optionImages: media.optionImages } : {}),
              ...(media.explanationImage ? { explanationImage: media.explanationImage } : {}),
            };
          })
          .filter((q) => !isQuestionBankSubject(q.subject));

        // Cache result for fast load & offline resilience
        questionsCacheRef.current[subjectKey] = mappedQuestions;
        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem(`jobmaster_questions_${subjectKey}`, JSON.stringify(mappedQuestions));
            localStorage.setItem(`jobmaster_questions_local_${subjectKey}`, JSON.stringify(mappedQuestions));
          } catch (e) {}
        }

        return mappedQuestions;
      } catch (err) {
        if (typeof window !== "undefined") {
          try {
            const localStored = localStorage.getItem(`jobmaster_questions_local_${subjectKey}`);
            if (localStored) {
              const parsed = JSON.parse(localStored);
              if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
              }
            }
          } catch (e) {}
        }
        return QUIZ_QUESTIONS;
      } finally {
        delete questionsInFlightRef.current[subjectKey];
      }
    })();

    questionsInFlightRef.current[subjectKey] = promise;
    return promise;
  }, []);

  // No question fetching on mount! Use default initial state to save Egress
  useEffect(() => {
    setLoading(false);
    setError(null);
    setAllRawQuestions(QUIZ_QUESTIONS);
    setQuestions(QUIZ_QUESTIONS);
    setIsUsingFallback(false);
  }, []);

  // Countdown timer logic (Pauses completely during Android AdMob ads or background visibility)
  useEffect(() => {
    if (
      currentScreen !== "quiz" ||
      !quizStarted ||
      loading ||
      waitingForQuizAd ||
      !currentQuestion ||
      isSubmitted ||
      isTimedOut ||
      isCompleted ||
      showQuitConfirmModal ||
      showQuizGiftRulesModal ||
      isAndroidAdPlaying ||
      isPageHidden
    ) return;

    const interval = setInterval(() => {
      if (isAndroidAdPlayingNow() || (typeof document !== "undefined" && document.hidden)) return;
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsTimedOut(true);
          if (soundEnabled) quizAudio.playError();
          return 0;
        }
        const next = prev - 1;
        // Countdown sound alert for the full 30 seconds (30 to 1)
        if (next <= 30 && next >= 1 && soundEnabled) {
          quizAudio.playCountdownTick(next <= 5);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentScreen, quizStarted, loading, waitingForQuizAd, isSubmitted, isTimedOut, currentQuestionIndex, isCompleted, showQuitConfirmModal, showQuizGiftRulesModal, soundEnabled, isAndroidAdPlaying, isPageHidden]);

  // Count timed-out quiz question once as skipped in user stats
  useEffect(() => {
    if (!isTimedOut || isSubmitted || isCompleted || !quizStarted || !currentQuestion) return;
    const qKey = `${quizSessionCounterRef.current}:${currentQuestionIndex}:${(currentQuestion as any).id ?? ""}`;
    if (recordedQuizQuestionsRef.current.has(qKey)) return;
    recordedQuizQuestionsRef.current.add(qKey);
    recordQuestionStats({ seen: 1, correct: 0, wrong: 0, skipped: 1 });
  }, [isTimedOut, isSubmitted, isCompleted, quizStarted, currentQuestionIndex, currentQuestion, recordQuestionStats]);

  const handleOpenQuizGiftRules = () => {
    if (soundEnabled) quizAudio.playClick();
    if (typeof window !== "undefined") {
      try {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      } catch {}
    }
    setShowQuizGiftRulesModal(true);
  };

  const handleCloseQuizGiftRules = () => {
    if (soundEnabled) quizAudio.playClick();
    setShowQuizGiftRulesModal(false);
    if (typeof window !== "undefined" && currentScreen === "quiz") {
      const alignQuizToPerfectPosition = () => {
        if (mainScrollContainerRef.current) {
          mainScrollContainerRef.current.scrollTo({ top: 0, behavior: "auto" });
        }
        window.scrollTo({ top: 0, behavior: "auto" });
      };
      requestAnimationFrame(() => {
        alignQuizToPerfectPosition();
        setTimeout(alignQuizToPerfectPosition, 45);
      });
    }
  };

  // Prevent background quiz screen scroll drift while rules popup is open
  useEffect(() => {
    if (!showQuizGiftRulesModal || typeof document === "undefined") return;
    const scroller = mainScrollContainerRef.current;
    const prevBodyOverflow = document.body.style.overflow;
    const prevScrollerOverflow = scroller ? scroller.style.overflow : "";
    document.body.style.overflow = "hidden";
    if (scroller) scroller.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      if (scroller) scroller.style.overflow = prevScrollerOverflow;
    };
  }, [showQuizGiftRulesModal]);

  // Helper function to shuffle options (preserving optionImages correspondence)
  const shuffleQuestionOptions = (q: Question): Question => {
    if (!q.options || q.options.length === 0) return q;
    const hasOptImgs = hasAnyOptionImages(q.optionImages);
    const items = q.options.map((text, origIdx) => ({
      text,
      img: hasOptImgs ? (q.optionImages?.[origIdx] ?? null) : null,
      origIdx,
    }));

    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }

    const newCorrectIndex = items.findIndex((item) => item.origIdx === q.correctIndex);

    return {
      ...q,
      options: items.map((item) => item.text),
      ...(hasOptImgs ? { optionImages: items.map((item) => item.img) } : {}),
      correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0
    };
  };

  // Handle start quiz action (Live Quiz Game triggers app ad immediately on click & requires sign-in)
  const startQuizFlow = (title: string, subtitle: string, customQuestionSet?: Question[], skipAuthCheck: boolean = false) => {
    if (soundEnabled) quizAudio.playClick();

    // Check offline beforehand for live quiz
    if (title === "Live Quiz Game" && typeof navigator !== "undefined" && !navigator.onLine) {
      triggerOfflineWarning();
      return;
    }

    // Enforce mandatory registration/login for Live Quiz Game BEFORE triggering any ad
    if (title === "Live Quiz Game" && !skipAuthCheck) {
      let hasAuthedSession = Boolean(isLoggedIn && currentUser?.id);
      if (!hasAuthedSession && typeof window !== "undefined") {
        try {
          const cachedRaw = localStorage.getItem("job_master_current_user");
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw);
            if (parsed && parsed.id && parsed.status !== "Banned") {
              hasAuthedSession = true;
            }
          }
        } catch {}
      }

      if (!hasAuthedSession) {
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("job_master_pending_intent", "live_quiz");
            sessionStorage.setItem("jobmaster_welcome_login_popup_dismissed", "true");
            sessionStorage.removeItem("jobmaster_live_quiz_ad_just_shown_at");
          } catch {}
        }
        setShowWelcomeLoginPopup(false);
        setAuthModalCustomSubtitle("লাইভ কুইজ গেম খেলতে অনুগ্রহ করে প্রথমে সাইন ইন করুন");
        setPendingExamAction(() => () => startQuizFlow(title, subtitle, customQuestionSet, true));
        openAuthScreen("signin");
        showShareToast("লাইভ কুইজ গেম খেলতে রেজিস্ট্রেশন বা সাইন ইন করুন।", "info");
        return;
      }
    }

    // Fire Android ad trigger only for signed-in users (or non-live quizzes)
    const adTriggered = triggerAndroidInterstitialAd("start_quiz");

    quizDataReadyRef.current = false;
    quizScoreSubmittedRef.current = false;
    recordedQuizQuestionsRef.current.clear();
    quizSessionCounterRef.current += 1;
    setActiveQuizTitle(title);
    setActiveQuizSubtitle(subtitle);
    setLoading(true);
    setWaitingForQuizAd(adTriggered);
    setQuizStarted(!adTriggered);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSubmittedCount(0);
    setQuizSkipCount(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);
    setCurrentScreen("quiz");
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        if (mainScrollContainerRef.current) {
          mainScrollContainerRef.current.scrollTop = 0;
        }
        window.scrollTo(0, 0);
      });
    }

    (async () => {
      try {
        let selectedQuestions: Question[] = [];

        if (title === "Live Quiz Game") {
          try {
            selectedQuestions = await consumeOrFetchLiveQuiz();
          } catch (err) {
            triggerOfflineWarning();
            quizDataReadyRef.current = false;
            setWaitingForQuizAd(false);
            setQuizStarted(false);
            setLoading(false);
            setCurrentScreen("home");
            return;
          }
        } else {
          let pool: Question[] = [];
          if (customQuestionSet && customQuestionSet.length > 0) {
            pool = customQuestionSet;
          } else {
            const fetched = await fetchQuestionsOnDemand(title);
            pool = fetched.length > 0 ? fetched : QUIZ_QUESTIONS;
          }
          const randomized = shuffleArray(pool).map(q => shuffleQuestionOptions(q));
          selectedQuestions = randomized.slice(0, 10);
        }

        setQuestions(selectedQuestions);
        quizDataReadyRef.current = true;

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("jobmaster_active_quiz_questions", JSON.stringify(selectedQuestions));
            localStorage.setItem("jobmaster_active_quiz_title", title);
          } catch (e) {}
        }

        if (!isAndroidAdPlayingNow()) {
          setWaitingForQuizAd(false);
          setQuizStarted(true);
          setLoading(false);
          setTimeLeft(30);
          requestAnimationFrame(() => {
            if (mainScrollContainerRef.current) {
              mainScrollContainerRef.current.scrollTop = 0;
            }
            window.scrollTo(0, 0);
          });
        }
      } catch (err) {
        if (!isAndroidAdPlayingNow()) {
          setWaitingForQuizAd(false);
          setLoading(false);
        }
      } finally {
        setIsStartingQuiz(false);
      }
    })();
  };

  // Trigger Live Quiz Game cleanly after OAuth full-page redirect inside Android WebView / browser
  useEffect(() => {
    if (!pendingAutoStartLiveQuiz) return;
    setPendingAutoStartLiveQuiz(false);
    startQuizFlow("Live Quiz Game", "লাইভ কুইজ", undefined, true);
  }, [pendingAutoStartLiveQuiz]);

  // Global Notification Toast Engine State
  const [shareToastMessage, setShareToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "offline" | "info">("success");
  const shareToastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showShareToast = (msg: string, type: "success" | "error" | "offline" | "info" = "success") => {
    if (shareToastTimerRef.current) clearTimeout(shareToastTimerRef.current);
    setToastType(type);
    setShareToastMessage(msg);
    shareToastTimerRef.current = setTimeout(() => {
      setShareToastMessage(null);
    }, 3500);
  };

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
      url: url,
    };

    if (typeof navigator !== "undefined" && navigator.share && typeof navigator.canShare === "function") {
      try {
        if (navigator.canShare(shareData)) {
          await navigator.share(shareData);
          return;
        }
      } catch (e: any) {
        if (e?.name === "AbortError") return;
      }
    }

    // Fallback: Clipboard copy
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

  const ICON_MAP: Record<string, any> = useMemo(() => ({
    BookOpen,
    Calculator,
    Globe,
    GraduationCap,
    FileText,
    Briefcase,
    Users,
    Award,
    ShieldCheck,
    Zap,
    HelpCircle,
    Sparkles,
    Newspaper,
    TrendingUp,
    LayoutGrid,
    Laptop,
    Monitor,
    FlaskConical,
    Atom,
    Book,
    Video,
    Database,
    PlayCircle,
    Tv,
    Film
  }), []);

  const isQuestionBankTarget = useCallback((val?: string | null): boolean => {
    if (!val) return false;
    const norm = val.trim().toLowerCase();
    return (
      norm === "question_bank" ||
      norm === "question-bank" ||
      norm === "pro-question-bank" ||
      norm === "প্রশ্ন ব্যাংক" ||
      norm === "প্রশ্নব্যাংক" ||
      norm.includes("প্রশ্ন ব্যাংক") ||
      norm.includes("প্রশ্নব্যাংক")
    );
  }, []);

  const allProSectionData = useMemo(() => [
    {
      id: "feature-age-checker",
      name: "বয়স যাচাই",
      sub: "চাকরির বয়স ক্যালকুলেটর",
      icon: Calendar,
      bg: "bg-[#E6F0FA]",
      text: "text-blue-600",
      active: true,
    },
    {
      id: "feature-lecture-sheet",
      name: "লেকচার শিট",
      sub: "বিষয়ভিত্তিক PDF নোট",
      icon: BookOpen,
      bg: "bg-[#FFF1E6]",
      text: "text-[#FF6A00]",
      active: true,
    },
    {
      id: "feature-pdf-section",
      name: "PDF সেকশন",
      sub: "পিডিএফ ও লেকচার শিট",
      icon: FileText,
      bg: "bg-[#FFF1E6]",
      text: "text-orange-600",
      active: true,
    },
    {
      id: "feature-video-class",
      name: "ভিডিয়ো ক্লাস",
      sub: "রেকর্ডেড ক্লাস সমূহ",
      icon: PlayCircle,
      bg: "bg-[#EBF7EE]",
      text: "text-green-600",
      active: true,
    },
    {
      id: "feature-live-class",
      name: "লাইভ ক্লাস",
      sub: "অভিজ্ঞ শিক্ষকদের লাইভ",
      icon: Video,
      bg: "bg-[#F3E8FF]",
      text: "text-purple-600",
      active: true,
    },
  ], []);

  const isCurrentSubjectProFeature = useMemo(() => {
    if (isQuestionBankActive) return false;
    if (!isProSectionActive && isQuestionBankTarget(selectedPrepSubject)) return false;
    if (isProSectionActive) return true;
    if (!selectedPrepSubject) return false;
    const target = selectedPrepSubject.trim().toLowerCase();
    if (isQuestionBankTarget(target)) return false;
    return (
      (allProSectionData || []).some((p: any) => 
        p.name?.toLowerCase() === target || 
        p.id?.toLowerCase() === target ||
        (p.bnName && p.bnName.toLowerCase() === target)
      ) ||
      (proSectionList || []).some((p: any) => 
        p.id !== "pro-question-bank" &&
        p.name?.trim() !== "প্রশ্ন ব্যাংক" &&
        (p.name?.toLowerCase() === target || p.id?.toLowerCase() === target)
      ) ||
      (DEFAULT_PRO_SECTION || []).some((p: any) => 
        p.id !== "pro-question-bank" &&
        p.name?.trim() !== "প্রশ্ন ব্যাংক" &&
        (p.name?.toLowerCase() === target || p.id?.toLowerCase() === target)
      )
    );
  }, [isQuestionBankActive, isProSectionActive, selectedPrepSubject, allProSectionData, proSectionList, isQuestionBankTarget]);

  const allCoursesData = useMemo(() => {
    if (coursesList && coursesList.length > 0) {
      return coursesList.map(c => ({
        ...c,
        icon: ICON_MAP[c.icon || "BookOpen"] || BookOpen
      }));
    }
    return ALL_COURSES_DATA;
  }, [coursesList, ICON_MAP]);

  const DEFAULT_PREP_SUBJECTS = useMemo(() => [
    { id: "prep-bangla", name: "বাংলা", enName: "Bangla", bnName: "বাংলা", icon: BookOpen, bg: "bg-[#FFF1E6]", text: "text-orange-600", sub: "সাহিত্য ও ব্যাকরণ" },
    { id: "prep-english", name: "English", enName: "English", bnName: "English", icon: Globe, bg: "bg-[#F3E8FF]", text: "text-purple-600", sub: "Literature & Grammar" },
    { id: "prep-math", name: "গণিত", enName: "Mathematics", bnName: "গণিত", icon: Calculator, bg: "bg-[#E6F0FA]", text: "text-blue-600", sub: "পাটিগণিত ও বীজগণিত" },
    { id: "prep-gk", name: "সাধারণ জ্ঞান", enName: "General Knowledge", bnName: "সাধারণ জ্ঞান", icon: Award, bg: "bg-[#FCE7F3]", text: "text-rose-600", sub: "বাংলাদেশ ও আন্তর্জাতিক" },
    { id: "prep-ict", name: "প্রযুক্তি", enName: "Technology", bnName: "প্রযুক্তি", icon: Zap, bg: "bg-[#E0E7FF]", text: "text-indigo-600", sub: "কম্পিউটার ও আইসিটি" },
    { id: "prep-science", name: "সাধারণ বিজ্ঞান", enName: "General Science", bnName: "সাধারণ বিজ্ঞান", icon: Sparkles, bg: "bg-[#FEF3C7]", text: "text-amber-600", sub: "দৈনন্দিন বিজ্ঞান" },
    { id: "prep-geography", name: "ভূগোল", enName: "Geography", bnName: "ভূগোল", icon: Globe, bg: "bg-[#E0F2FE]", text: "text-sky-600", sub: "পরিবেশ ও দুর্যোগ" },
    { id: "prep-mental", name: "মানসিক দক্ষতা", enName: "Mental Ability", bnName: "মানসিক দক্ষতা", icon: HelpCircle, bg: "bg-[#FEE2E2]", text: "text-red-600", sub: "গাণিতিক ও মানসিক যুক্তি" },
    { id: "prep-ethics", name: "নৈতিকতা ও সুশাসন", enName: "Ethics & Governance", bnName: "নৈতিকতা ও সুশাসন", icon: ShieldCheck, bg: "bg-[#DCFCE7]", text: "text-emerald-600", sub: "মূল্যবোধ, সুশাসন ও নীতি" }
  ], []);

  const allPrepSubjectsData = useMemo(() => {
    if (prepSubjectsList && prepSubjectsList.length > 0) {
      return prepSubjectsList.map(s => ({
        ...s,
        icon: ICON_MAP[s.icon || "BookOpen"] || BookOpen,
        text: s.text || (s as any).iconColor || "text-orange-600"
      }));
    }
    return DEFAULT_PREP_SUBJECTS;
  }, [prepSubjectsList, ICON_MAP, DEFAULT_PREP_SUBJECTS]);

  // Helper to format Bengali date (e.g. ১৬ নভেম্বর ২০২৬, সোমবার)
  const formatBengaliExamDate = useCallback((dateStr?: string): string => {
    if (!dateStr) return "তারিখ নির্ধারিত হয়নি";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const months = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
      const days = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
      const toBn = (num: number) => num.toString().replace(/\d/g, digit => "০১২৩৪৫৬৭৮৯"[+digit]);
      return `${toBn(d.getDate())} ${months[d.getMonth()]} ${toBn(d.getFullYear())}, ${days[d.getDay()]}`;
    } catch {
      return dateStr;
    }
  }, []);

  // Helper to get course or subject display name (sub-subject name ONLY if sub-subject exists, otherwise parent subject/course name)
  const getPaperSubjectDisplayName = useCallback((paper: ExamPaper | null | undefined): string => {
    if (!paper) return "জব প্রিপারেশন";
    const pCourse = (paper.course || "").trim().toLowerCase();
    const pCat = (paper.categoryType || "").trim().toLowerCase();

    const matchedCourse = allCoursesData.find(
      c =>
        (c.id && c.id.toLowerCase() === pCourse) ||
        (c.name && c.name.toLowerCase() === pCourse) ||
        (c.title && c.title.toLowerCase() === pCourse)
    );
    const matchedPrep = allPrepSubjectsData.find(
      (p: any) =>
        (p.id && p.id.toLowerCase() === pCourse) ||
        (p.name && p.name.toLowerCase() === pCourse) ||
        (p.bnName && p.bnName.toLowerCase() === pCourse)
    );
    const matchedPro =
      (allProSectionData || []).find(
        (p: any) =>
          (p.id && p.id.toLowerCase() === pCourse) ||
          (p.name && p.name.toLowerCase() === pCourse) ||
          (pCourse === "question_bank" && p.id === "pro-question-bank") ||
          (pCourse === "job_solution" && p.id === "pro-job-solution")
      ) ||
      (DEFAULT_PRO_SECTION || []).find(
        (p: any) =>
          (p.id && p.id.toLowerCase() === pCourse) ||
          (p.name && p.name.toLowerCase() === pCourse) ||
          (pCourse === "question_bank" && p.id === "pro-question-bank") ||
          (pCourse === "job_solution" && p.id === "pro-job-solution")
      );

    let parentName = "";
    if (pCat === "weekly_model_test") {
      return "সাপ্তাহিক মডেল টেস্ট";
    } else if (isQuestionBankPaper(paper) || pCat === "question_bank") {
      parentName = "প্রশ্ন ব্যাংক";
    } else if (pCat === "pro_feature") {
      parentName =
        matchedPro?.name ||
        (pCourse === "question_bank" ? "প্রশ্ন ব্যাংক" : pCourse === "job_solution" ? "জব সল্যুশন" : "");
    } else if (pCat === "prep_hub") {
      parentName = (matchedPrep as any)?.bnName || matchedPrep?.name || "";
    } else {
      parentName =
        matchedCourse?.name ||
        matchedCourse?.title ||
        (matchedPrep as any)?.bnName ||
        matchedPrep?.name ||
        matchedPro?.name ||
        "";
    }

    const rawSub = (paper.subSubject || "").trim();
    const rawSubLow = rawSub.toLowerCase();
    const isGenericSub =
      !rawSub ||
      rawSubLow === "none" ||
      rawSubLow === "all" ||
      rawSubLow === "all subjects" ||
      rawSubLow === "all_courses" ||
      (parentName && rawSubLow === parentName.toLowerCase()) ||
      (pCourse && rawSubLow === pCourse);

    if (!isGenericSub) {
      if (isQuestionBankPaper(paper) || pCat === "question_bank") {
        const matchedQbSub = qbSubjectsList.find(
          (sub) =>
            (sub.id && sub.id.toLowerCase() === rawSubLow) ||
            (sub.name && sub.name.toLowerCase() === rawSubLow)
        );
        if (matchedQbSub) return matchedQbSub.name;
      }
      const candidateParents = [matchedCourse, matchedPrep, matchedPro].filter(Boolean);
      for (const parent of candidateParents as any[]) {
        const subs = parent?.subSubjects || [];
        for (const sub of subs) {
          if (
            (sub.id && sub.id.toLowerCase() === rawSubLow) ||
            (sub.name && sub.name.toLowerCase() === rawSubLow)
          ) {
            return sub.name;
          }
          for (const sub2 of sub.subCategories2 || []) {
            if (
              (sub2.id && sub2.id.toLowerCase() === rawSubLow) ||
              (sub2.name && sub2.name.toLowerCase() === rawSubLow)
            ) {
              return sub2.name;
            }
          }
        }
      }
      return rawSub;
    }

    if (parentName) {
      return parentName;
    }
    if (
      paper.subject &&
      paper.subject.toLowerCase() !== "all" &&
      paper.subject.toLowerCase() !== "all subjects" &&
      paper.subject.toLowerCase() !== "none"
    ) {
      return paper.subject;
    }
    if (paper.course && paper.course !== "all_courses" && paper.course !== "all") {
      return paper.course;
    }
    return "জব প্রিপারেশন";
  }, [allCoursesData, allPrepSubjectsData, allProSectionData]);

  // Universal Deep Link & Dynamic Routing Engine (JobMaster Routing Core)
  const initialDeepLinkHandledRef = useRef<boolean>(false);
  const initialUrlSearchRef = useRef<string>(typeof window !== "undefined" ? window.location.search : "");
  const pendingDeepLinkRef = useRef<{ view: string; id?: string | null; subId?: string | null; q?: string | null } | null>(null);

  const processDeepLinkQuery = useCallback((searchStr: string): boolean => {
    if (!searchStr || searchStr.length < 2) return false;

    try {
      const searchParams = new URLSearchParams(searchStr);
      const view = searchParams.get("view");
      const id = searchParams.get("id");
      const subId = searchParams.get("subId");
      const q = searchParams.get("q");
      const modal = searchParams.get("modal");

      if (!view && !id && !modal) return false;

      // 0. Privacy Policy deep linking (?view=privacy or ?view=privacy-policy)
      if (view === "privacy" || view === "privacy-policy" || view === "privacy_policy" || modal === "privacy") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("privacy-policy");
        return true;
      }

      // 1. Live Quiz or Quiz Game deep linking (?view=live-quiz or ?view=quiz&id=...)
      if (view === "live-quiz" || view === "live_quiz" || (view === "quiz" && (!id || id === "Live Quiz Game" || id === "live" || id === "live-quiz"))) {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        startQuizFlow("Live Quiz Game", "কুইজ খেলে Gift জিতুন");
        return true;
      }

      if (view === "quiz") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        if (id === "Daily Challenge" || id?.toLowerCase().includes("daily")) {
          startQuizFlow("General Quiz Game", "Daily Challenge", QUIZ_QUESTIONS);
        } else if (id?.toLowerCase().includes("math") || id === "mathematics") {
          startQuizFlow("Mathematics practice #12", "Equations & Geometry", MATH_QUESTIONS);
        } else if (id?.toLowerCase().includes("bangla") || id?.toLowerCase().includes("english")) {
          startQuizFlow("Bangla & English Mastery", "Grammar & Authors", [...BANGLA_QUESTIONS, ...ENGLISH_QUESTIONS]);
        } else if (id?.toLowerCase().includes("science")) {
          startQuizFlow("General Science Mock", "Anatomy & Climate", SCIENCE_QUESTIONS);
        } else {
          startQuizFlow("General Quiz Game", id || "45th BCS International Affairs", QUIZ_QUESTIONS);
        }
        return true;
      }

      // 2. Exam Deep Linking (?view=exam&id=EXAM_ID or ?view=all-live-exams or ?view=tests)
      if (view === "exam" || view === "live-exam" || view === "live_exam" || view === "liveexam") {
        if (id) {
          const normId = id.trim().toLowerCase();
          // First check in current loaded examPapers
          let matchedExam = examPapers.find((p) => 
            String(p.id).toLowerCase() === normId || 
            p.title.toLowerCase() === normId ||
            p.title.toLowerCase().includes(normId) ||
            (p.subject && p.subject.toLowerCase().includes(normId)) ||
            (p.topic && p.topic.toLowerCase().includes(normId))
          );

          // If not yet found, check in DEFAULT_EXAM_PAPERS
          if (!matchedExam) {
            matchedExam = DEFAULT_EXAM_PAPERS.find((p) => 
              String(p.id).toLowerCase() === normId || 
              p.title.toLowerCase() === normId ||
              p.title.toLowerCase().includes(normId) ||
              (p.subject && p.subject.toLowerCase().includes(normId)) ||
              (p.topic && p.topic.toLowerCase().includes(normId))
            );
          }

          if (matchedExam) {
            initialDeepLinkHandledRef.current = true;
            pendingDeepLinkRef.current = null;
            setSelectedLiveExamModal(matchedExam);
            return true;
          }

          // If exam papers is non-empty and still not matched, fallback to all-live-exams
          if (examPapers && examPapers.length > 0) {
            initialDeepLinkHandledRef.current = true;
            pendingDeepLinkRef.current = null;
            setCurrentScreen("all-live-exams");
            return true;
          }

          // Otherwise mark pending until DB exams are loaded
          pendingDeepLinkRef.current = { view, id, subId, q };
          return false;
        } else {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("all-live-exams");
          return true;
        }
      }

      if (view === "all-live-exams" || view === "live-exams" || view === "all_live_exams") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("all-live-exams");
        return true;
      }

      if (view === "daily-quick-test" || view === "daily_quick_test" || view === "daily-test" || view === "daily" || view === "weekly-model-test" || view === "weekly_model_test") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("daily-quick-test");
        return true;
      }

      if (view === "tests" || view === "all-tests" || view === "archive") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("tests");
        return true;
      }

      // 3. Package Deep Linking (?view=package&id=PACKAGE_ID or ?view=packages)
      if (view === "package" || view === "packages") {
        if (id && view !== "packages") {
          const normPkgId = id.trim().toLowerCase();
          const matchedPkg = packagesList.find((p) => 
            String(p.id).toLowerCase() === normPkgId || 
            p.title.toLowerCase() === normPkgId ||
            p.title.toLowerCase().includes(normPkgId)
          ) || DEFAULT_PACKAGES.find((p) => 
            String(p.id).toLowerCase() === normPkgId || 
            p.title.toLowerCase() === normPkgId ||
            p.title.toLowerCase().includes(normPkgId)
          );

          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("packages");
          if (matchedPkg) {
            setSelectedPurchasePkg(matchedPkg);
          }
          return true;
        } else {
          initialDeepLinkHandledRef.current = true;
          pendingDeepLinkRef.current = null;
          setCurrentScreen("packages");
          return true;
        }
      }

      // 4. Course Deep Linking (?view=course&id=COURSE_ID or ?view=courses)
      if (view === "course" || view === "courses") {
        if (id && view !== "courses") {
          const normCourseId = id.trim().toLowerCase();
          const matchedCourse = allCoursesData.find((c) => 
            c.id.toLowerCase() === normCourseId || 
            c.name.toLowerCase() === normCourseId || 
            c.title.toLowerCase().includes(normCourseId)
          ) || ALL_COURSES_DATA.find((c) => 
            c.id.toLowerCase() === normCourseId || 
            c.name.toLowerCase() === normCourseId || 
            c.title.toLowerCase().includes(normCourseId)
          );

          if (matchedCourse) {
            initialDeepLinkHandledRef.current = true;
            pendingDeepLinkRef.current = null;
            setSelectedCourseId(matchedCourse.id);
            setSelectedCourseDetail(matchedCourse);
            setCurrentScreen("course-detail");
            return true;
          }
        }
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("courses");
        return true;
      }

      // 4.5. Standalone Question Bank Deep Linking (?view=question-bank&subId=...)
      if (view === "question-bank" || view === "question_bank") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setSelectedCourseDetail(null);
        setIsProSectionActive(false);
        setIsQuestionBankActive(true);
        setSelectedPrepSubject("প্রশ্ন ব্যাংক");

        const targetQbSub = subId || (id && !isQuestionBankTarget(id) ? id : null);
        if (targetQbSub) {
          const normChild = targetQbSub.trim().toLowerCase();
          const childSub = qbSubjectsList.find(
            (sc) =>
              sc.name.toLowerCase() === normChild ||
              sc.name.includes(targetQbSub) ||
              (sc.id && sc.id.toLowerCase() === normChild)
          );
          if (childSub) {
            setSelectedPrepSubSubject({
              id: childSub.id,
              name: childSub.name,
              sub: childSub.sub || "বিগত সালের প্রশ্নপত্র ও অনুশীলন",
              questions: QUIZ_QUESTIONS,
              subCategories2: childSub.subCategories2 || []
            });
            setCurrentScreen("prep-sub-detail");
            return true;
          }
        }
        setCurrentScreen("prep-sub");
        return true;
      }

      // 5. Preparation Hub & Question Bank Subject Deep Linking (?view=prep-sub&id=... or ?view=prep-sub-detail&id=...&subId=...)
      if (view === "prep-sub" || view === "prep_sub") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        if (id) {
          const normSubId = id.trim().toLowerCase();
          if (isQuestionBankTarget(normSubId)) {
            setSelectedCourseDetail(null);
            setIsProSectionActive(false);
            setIsQuestionBankActive(true);
            setSelectedPrepSubject("প্রশ্ন ব্যাংক");
            setCurrentScreen("prep-sub");
            return true;
          }

          const matchedPro = allProSectionData.find((p) =>
            p.name.toLowerCase() === normSubId ||
            p.id.toLowerCase() === normSubId ||
            p.name.includes(id)
          ) || DEFAULT_PRO_SECTION.filter((p) => p.id !== "pro-question-bank").find((p) =>
            p.name.toLowerCase() === normSubId ||
            p.id.toLowerCase() === normSubId ||
            p.name.includes(id)
          );

          if (matchedPro) {
            setSelectedCourseDetail(null);
            setIsQuestionBankActive(false);
            setIsProSectionActive(true);
            setSelectedPrepSubject(matchedPro.name);
            setCurrentScreen("prep-sub");
          } else {
            const matchedSub = allPrepSubjectsData.find((s: any) => 
              s.id?.toLowerCase() === normSubId ||
              s.name.toLowerCase() === normSubId || 
              (s.bnName && s.bnName.toLowerCase() === normSubId) ||
              (s.enName && s.enName.toLowerCase() === normSubId) ||
              s.name.includes(id)
            ) || DEFAULT_PREP_SUBJECTS.find((s: any) => 
              s.id?.toLowerCase() === normSubId ||
              s.name.toLowerCase() === normSubId || 
              (s.bnName && s.bnName.toLowerCase() === normSubId) ||
              (s.enName && s.enName.toLowerCase() === normSubId) ||
              s.name.includes(id)
            );

            setSelectedCourseDetail(null);
            setIsQuestionBankActive(false);
            setIsProSectionActive(false);
            setSelectedPrepSubject(matchedSub?.name || id);
            setCurrentScreen("prep-sub");
          }
        } else {
          setSelectedCourseDetail(null);
          setIsQuestionBankActive(false);
          setCurrentScreen("prep-all-subjects");
        }
        return true;
      }

      if (view === "prep-sub-detail" || view === "prep_sub_detail") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        if (id) {
          const normSubId = id.trim().toLowerCase();
          if (isQuestionBankTarget(normSubId)) {
            setSelectedCourseDetail(null);
            setIsProSectionActive(false);
            setIsQuestionBankActive(true);
            setSelectedPrepSubject("প্রশ্ন ব্যাংক");
            if (subId) {
              const normChild = subId.trim().toLowerCase();
              const childSub = qbSubjectsList.find(
                (sc) =>
                  sc.name.toLowerCase() === normChild ||
                  sc.name.includes(subId) ||
                  (sc.id && sc.id.toLowerCase() === normChild)
              );
              if (childSub) {
                setSelectedPrepSubSubject({
                  id: childSub.id,
                  name: childSub.name,
                  sub: childSub.sub || "বিগত সালের প্রশ্নপত্র ও অনুশীলন",
                  questions: QUIZ_QUESTIONS,
                  subCategories2: childSub.subCategories2 || []
                });
              }
            }
            setCurrentScreen("prep-sub-detail");
            return true;
          }

          const matchedSub = allPrepSubjectsData.find((s: any) => 
            s.id?.toLowerCase() === normSubId ||
            s.name.toLowerCase() === normSubId || 
            (s.bnName && s.bnName.toLowerCase() === normSubId) ||
            (s.enName && s.enName.toLowerCase() === normSubId) ||
            s.name.includes(id)
          ) || DEFAULT_PREP_SUBJECTS.find((s: any) => 
            s.id?.toLowerCase() === normSubId ||
            s.name.toLowerCase() === normSubId || 
            (s.bnName && s.bnName.toLowerCase() === normSubId) ||
            (s.enName && s.enName.toLowerCase() === normSubId) ||
            s.name.includes(id)
          );

          const mainSubName = matchedSub?.name || id;
          setSelectedCourseDetail(null);
          setIsQuestionBankActive(false);
          setIsProSectionActive(false);
          setSelectedPrepSubject(mainSubName);

          if (subId) {
            const normChild = subId.trim().toLowerCase();
            const childSub = ((matchedSub as any)?.subSubjects || (matchedSub as any)?.subCategories)?.find((sc: any) => 
              sc.name.toLowerCase() === normChild || 
              sc.name.includes(subId) || 
              (sc.id && sc.id.toLowerCase() === normChild)
            );
            if (childSub) setSelectedPrepSubSubject(childSub);
          }
          setCurrentScreen("prep-sub-detail");
        } else {
          setSelectedCourseDetail(null);
          setIsQuestionBankActive(false);
          setCurrentScreen("prep-all-subjects");
        }
        return true;
      }

      if (view === "prep-all-subjects" || view === "prep_all_subjects") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("prep-all-subjects");
        return true;
      }

      // 6. Other Screens & Modals
      if (view === "routine") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("routine");
        return true;
      }

      if (view === "rankings" || view === "leaderboard") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("rankings");
        return true;
      }

      if (view === "profile") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("profile");
        return true;
      }

      if (view === "notice") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("notice");
        return true;
      }

      if (view === "job-circulars" || view === "job_circulars" || view === "circulars") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        if (id) setSelectedCircularCategoryId(id);
        setSelectedCircularPost(null);
        setCurrentScreen("job-circulars");
        return true;
      }

      if (view === "cv-maker" || view === "cv_maker" || view === "cv") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("cv-maker");
        return true;
      }

      if (view === "age-checker" || view === "age_checker") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("age-checker");
        return true;
      }

      if (view === "lecture-sheets" || view === "lecture_sheets") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("lecture-sheets");
        return true;
      }

      if (view === "pdf-section" || view === "pdf_section") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("pdf-section");
        return true;
      }

      if (view === "search") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("search");
        if (q) setDesktopSearchQuery(q);
        return true;
      }

      if (view === "settings" || modal === "settings") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setActiveDrawerModal("settings");
        setDrawerOpen(true);
        return true;
      }

      if (view === "contact" || modal === "contact") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setCurrentScreen("contact");
        setDrawerOpen(false);
        return true;
      }

      if (view === "ourapps" || modal === "ourapps") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setActiveDrawerModal("ourapps");
        setDrawerOpen(true);
        return true;
      }

      if (view === "bookstore" || modal === "bookstore") {
        initialDeepLinkHandledRef.current = true;
        pendingDeepLinkRef.current = null;
        setActiveDrawerModal("bookstore");
        setDrawerOpen(true);
        return true;
      }
    } catch (e) {
      console.warn("Deep linking processing error:", e);
    }
    return false;
  }, [examPapers, packagesList, allCoursesData, allPrepSubjectsData, allProSectionData, qbSubjectsList, startQuizFlow, isQuestionBankTarget]);

  // Execute deep link processing on mount & when dependent datasets update
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!initialDeepLinkHandledRef.current) {
      const searchToProcess = window.location.search || initialUrlSearchRef.current;
      if (searchToProcess && searchToProcess.length > 1) {
        processDeepLinkQuery(searchToProcess);
      }
    } else if (pendingDeepLinkRef.current) {
      const searchToProcess = window.location.search || initialUrlSearchRef.current;
      if (searchToProcess) {
        processDeepLinkQuery(searchToProcess);
      }
    }
  }, [processDeepLinkQuery, examPapers, packagesList, allCoursesData, allPrepSubjectsData]);

  // Handle option select - Instant feedback & score update
  const handleSelectOption = (index: number) => {
    if (isSubmitted || isTimedOut || !currentQuestion) return;

    setSelectedOptionIndex(index);
    const correct = index === currentQuestion.correctIndex;
    
    if (correct) {
      setScore((prev) => prev + 1);
      if (soundEnabled) quizAudio.playSuccess();
    } else {
      if (soundEnabled) quizAudio.playError();
    }

    const qKey = `${quizSessionCounterRef.current}:${currentQuestionIndex}:${(currentQuestion as any).id ?? ""}`;
    if (!recordedQuizQuestionsRef.current.has(qKey)) {
      recordedQuizQuestionsRef.current.add(qKey);
      recordQuestionStats({
        seen: 1,
        correct: correct ? 1 : 0,
        wrong: correct ? 0 : 1,
        skipped: 0,
      });
    }

    setSubmittedCount((prev) => prev + 1);
    setIsSubmitted(true);
  };

  // Handle loading next question
  const handleNext = () => {
    const nextClickCount = currentQuestionIndex + 1;
    if (nextClickCount === 3) {
      triggerAndroidInterstitialAd("quiz_next_3");
    } else if (nextClickCount === 6) {
      triggerAndroidInterstitialAd("quiz_next_6");
    }

    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);
    
    if (currentQuestionIndex + 1 >= questions.length) {
      // Completed! Add to Taken Tests history log
      const scoreObtained = score;
      const totalQuestions = questions.length;
      const pct = Math.round((scoreObtained / totalQuestions) * 100);
      
      const newTestLog: TakenTest = {
        id: "log_" + Date.now(),
        name: activeQuizTitle + " (" + activeQuizSubtitle + ")",
        score: scoreObtained,
        total: totalQuestions,
        time: "Just now",
        percentage: pct
      };

      const updatedHistory = [newTestLog, ...takenTests];
      saveTakenTests(updatedHistory);

      if (scoreObtained > 0 && currentUser?.id && !quizScoreSubmittedRef.current) {
        quizScoreSubmittedRef.current = true;
        submitLiveQuizScore({
          userId: currentUser.id,
          email: normalizeEmail(currentUser.email || profileEmail) || undefined,
          userName: profileName || currentUser.full_name || "শিক্ষার্থী",
          studentId: profileId || currentUser.student_id || undefined,
          avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
          score: scoreObtained
        });
      }
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  // Handle skipping the current quiz question (trigger interstitial ad every 2 skips)
  const handleSkipQuestion = () => {
    if (!quizStarted || isCompleted || isTimedOut || isSubmitted || !currentQuestion) return;
    if (soundEnabled) quizAudio.playClick();

    const nextSkipCount = quizSkipCount + 1;
    setQuizSkipCount(nextSkipCount);

    const qKey = `${quizSessionCounterRef.current}:${currentQuestionIndex}:${(currentQuestion as any).id ?? ""}`;
    if (!recordedQuizQuestionsRef.current.has(qKey)) {
      recordedQuizQuestionsRef.current.add(qKey);
      recordQuestionStats({
        seen: 1,
        correct: 0,
        wrong: 0,
        skipped: 1,
      });
    }

    if (nextSkipCount % 2 === 0) {
      triggerAndroidInterstitialAd("quiz_skip_2");
    }

    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);

    if (currentQuestionIndex + 1 >= questions.length) {
      const scoreObtained = score;
      const totalQuestions = questions.length;
      const pct = totalQuestions > 0 ? Math.round((scoreObtained / totalQuestions) * 100) : 0;

      const newTestLog: TakenTest = {
        id: "log_" + Date.now(),
        name: activeQuizTitle + " (" + activeQuizSubtitle + ")",
        score: scoreObtained,
        total: totalQuestions,
        time: "Just now",
        percentage: pct,
      };

      const updatedHistory = [newTestLog, ...takenTests];
      saveTakenTests(updatedHistory);

      if (scoreObtained > 0 && currentUser?.id && !quizScoreSubmittedRef.current) {
        quizScoreSubmittedRef.current = true;
        submitLiveQuizScore({
          userId: currentUser.id,
          email: normalizeEmail(currentUser.email || profileEmail) || undefined,
          userName: profileName || currentUser.full_name || "শিক্ষার্থী",
          studentId: profileId || currentUser.student_id || undefined,
          avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
          score: scoreObtained,
        });
      }
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  // Handle restart quiz with fresh random questions from allowed subjects
  const handleRestart = async () => {
    if (activeQuizTitle === "Live Quiz Game" && (!isLoggedIn || !currentUser?.id)) {
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("job_master_pending_intent", "live_quiz");
        } catch {}
      }
      setAuthModalCustomSubtitle("লাইভ কুইজ গেম খেলতে অনুগ্রহ করে প্রথমে সাইন ইন করুন");
      setPendingExamAction(() => () => startQuizFlow("Live Quiz Game", "লাইভ কুইজ", undefined, true));
      openAuthScreen("signin");
      showShareToast("লাইভ কুইজ গেম খেলতে রেজিস্ট্রেশন বা সাইন ইন করুন।", "info");
      return;
    }

    if (score > 0 && currentUser?.id && !quizScoreSubmittedRef.current) {
      quizScoreSubmittedRef.current = true;
      submitLiveQuizScore({
        userId: currentUser.id,
        email: normalizeEmail(currentUser.email || profileEmail) || undefined,
        userName: profileName || currentUser.full_name || "শিক্ষার্থী",
        studentId: profileId || currentUser.student_id || undefined,
        avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
        score: score
      });
    }

    if (soundEnabled) quizAudio.playClick();
    const adTriggered = triggerAndroidRewardedAd("quiz_replay_reward");

    // Immediately show quiz screen with skeleton loader (and wait for ad if active)
    quizDataReadyRef.current = false;
    quizScoreSubmittedRef.current = false;
    recordedQuizQuestionsRef.current.clear();
    quizSessionCounterRef.current += 1;
    setLoading(true);
    setWaitingForQuizAd(adTriggered);
    setQuizStarted(!adTriggered);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSubmittedCount(0);
    setQuizSkipCount(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);
    setCurrentScreen("quiz");

    if (activeQuizTitle === "Live Quiz Game") {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        triggerOfflineWarning();
        setWaitingForQuizAd(false);
        setQuizStarted(false);
        setLoading(false);
        return;
      }

      try {
        const nextQuestions = await consumeOrFetchLiveQuiz();
        setQuestions(nextQuestions);
      } catch (err) {
        triggerOfflineWarning();
        setWaitingForQuizAd(false);
        setQuizStarted(false);
        setLoading(false);
        return;
      }
    } else {
      let pool = allRawQuestions.length > 0 ? allRawQuestions : QUIZ_QUESTIONS;
      const randomized = shuffleArray(pool).map(q => shuffleQuestionOptions(q));
      setQuestions(randomized.slice(0, 10));
    }

    quizDataReadyRef.current = true;
    if (!isAndroidAdPlayingNow()) {
      setWaitingForQuizAd(false);
      setQuizStarted(true);
      setLoading(false);
      setTimeLeft(30);
    }
  };

  // Handle Routine progress checking
  const handleToggleRoutine = (id: string) => {
    const updated = routineTasks.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    saveRoutine(updated);
    if (soundEnabled) quizAudio.playClick();
  };

  // Handle adding new routine item
  const handleAddRoutine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoutineText.trim()) return;

    const newItem: RoutineItem = {
      id: "routine_" + Date.now(),
      title: newRoutineText.trim(),
      completed: false,
      category: newRoutineCategory
    };

    const updated = [...routineTasks, newItem];
    saveRoutine(updated);
    setNewRoutineText("");
    if (soundEnabled) quizAudio.playSuccess();
  };

  // Delete routine task
  const handleDeleteRoutine = (id: string) => {
    const updated = routineTasks.filter(item => item.id !== id);
    saveRoutine(updated);
  };

  // Clear all taken tests history
  const handleClearTestHistory = () => {
    saveTakenTests([]);
  };

  // Prompt Sign Out (Opens confirmation popup first)
  const promptSignOut = () => {
    setDrawerOpen(false);
    setShowLogoutConfirmModal(true);
    if (soundEnabled) quizAudio.playClick();
  };

  // Sign Out Handler
  const handleSignOut = async () => {
    try {
      await handleOneSignalLogout();
      const supabase = getSupabase();
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {}

    localStorage.removeItem("job_master_current_user");
    localStorage.removeItem("job_master_user_avatar");
    setCurrentUser(null);
    setIsLoggedIn(false);
    setProfileName("Guest User");
    setProfileEmail("guest@jobmaster.com");
    setProfilePhone("");
    setProfileId("");
    setProfileAvatarUrl("");
    setShowLogoutConfirmModal(false);
    if (soundEnabled) quizAudio.playClick();
  };

  // Calculate routine progress percentage
  const completedRoutineCount = routineTasks.filter(r => r.completed).length;
  const routinePercentage = routineTasks.length > 0 ? Math.round((completedRoutineCount / routineTasks.length) * 100) : 0;

  // Search filter for courses
  const filteredCoursesList = useMemo(() => {
    return allCoursesData.filter(course => {
      const query = coursesSearchQuery.toLowerCase();
      const matchesSearch = !query || 
                            (course.name && course.name.toLowerCase().includes(query)) ||
                            (course.title && course.title.toLowerCase().includes(query)) || 
                            (course.desc && course.desc.toLowerCase().includes(query));
      return matchesSearch;
    });
  }, [allCoursesData, coursesSearchQuery]);

  return (
    <PwaProvider>
      <div className="h-full min-h-full h-[100dvh] max-h-[100dvh] w-full bg-slate-50 flex flex-col items-center justify-start p-0 selection:bg-orange-500 selection:text-white relative overflow-hidden">
        
        {/* Global PWA Toast & Guide Modals */}
        <InstallPwaPopup />

        {/* Floating Bottom Sheet Banner directly above Bottom Navigation */}
        <BottomInstallBanner />

        {/* Dynamic Background Blur Balls */}
        <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-300/25 rounded-full blur-[120px] pointer-events-none z-0 hidden sm:block" />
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
                    setCurrentScreen(previousScreen === "prep-all-subjects" ? "prep-all-subjects" : "home");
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
                } else if (currentScreen === "smart-custom-exam" || currentScreen === "search" || currentScreen === "routine" || currentScreen === "tests" || currentScreen === "rankings" || currentScreen === "notice" || currentScreen === "job-circulars" || currentScreen === "cv-maker" || currentScreen === "privacy-policy" || currentScreen === "contact") {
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
                <X className="w-6 h-6 stroke-[2.2px] text-orange-600 animate-spin-once" />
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
              <div className="bg-[#FF6A00] p-1.5 sm:p-2 rounded-xl shadow-md shadow-orange-500/20 shrink-0">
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
                          ১১-২০ গ্রেডের <span className="text-[#FF6A00]">সকল চাকরি</span>
                        </>
                      );
                    }
                    return (
                      <>
                        {selectedCourseDetail.title.split(" ")[0]}{" "}
                        <span className="text-[#FF6A00]">
                          {selectedCourseDetail.title.split(" ").slice(1).join(" ")}
                        </span>
                      </>
                    );
                  })() : currentScreen === "prep-all-subjects" ? (
                    <>
                      {isProSectionActive ? "Pro" : "Preparation"} <span className="text-[#FF6A00]">{isProSectionActive ? "Features" : "Hub"}</span>
                    </>
                  ) : currentScreen === "prep-sub" ? (
                    isQuestionBankActive || (!isProSectionActive && isQuestionBankTarget(selectedPrepSubject)) ? (
                      <>
                        প্রশ্ন <span className="text-[#FF6A00]">ব্যাংক</span>
                      </>
                    ) : (
                      <>
                        {selectedPrepSubject}{" "}
                        <span className="text-[#FF6A00]">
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
                        {parts[0]} <span className="text-[#FF6A00]">{parts.slice(1).join(" ")}</span>
                      </>
                    );
                  })() : currentScreen === "quiz" ? (
                    <>
                      Quiz <span className="text-[#FF6A00]">Master</span>
                    </>
                  ) : currentScreen === "all-live-exams" ? (
                    <>
                      Live <span className="text-[#FF6A00]">Exams</span>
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
                      Notice <span className="text-[#FF6A00]">Board</span>
                    </>
                  ) : currentScreen === "job-circulars" ? (
                    <>
                      চাকরির <span className="text-[#FF6A00]">বিজ্ঞপ্তি</span>
                    </>
                  ) : currentScreen === "cv-maker" ? (
                    <>
                      CV <span className="text-[#FF6A00]">Maker</span>
                    </>
                  ) : currentScreen === "age-checker" ? (
                    <>
                      বয়স <span className="text-[#FF6A00]">যাচাই</span>
                    </>
                  ) : currentScreen === "lecture-sheets" ? (
                    lectureSheetHeaderTitle ? (
                      <>{lectureSheetHeaderTitle}</>
                    ) : (
                      <>
                        লেকচার <span className="text-[#FF6A00]">শিট</span>
                      </>
                    )
                  ) : currentScreen === "pdf-section" ? (
                    <>
                      PDF <span className="text-[#FF6A00]">সেকশন</span>
                    </>
                  ) : currentScreen === "privacy-policy" ? (
                    <>
                      Privacy <span className="text-[#FF6A00]">Policy</span>
                    </>
                  ) : currentScreen === "contact" ? (
                    <>
                      Contact & <span className="text-[#FF6A00]">Support</span>
                    </>
                  ) : currentScreen === "auth" ? (
                    <>
                      {authModalMode === "signup" ? (
                        <>Sign <span className="text-[#FF6A00]">Up</span></>
                      ) : (
                        <>Sign <span className="text-[#FF6A00]">In</span></>
                      )}
                    </>
                  ) : currentScreen === "daily-quick-test" ? (
                    <>
                      সাপ্তাহিক <span className="text-[#FF6A00]">মডেল টেস্ট</span>
                    </>
                  ) : currentScreen === "smart-custom-exam" ? (
                    <>
                      কাস্টম লাইভ <span className="text-[#FF6A00]">এক্সাম</span>
                    </>
                  ) : (
                    <span className="text-[20px] sm:text-[23px] md:text-[26px] leading-none tracking-tight">
                      Job <span className="text-[#FF6A00]">Master</span>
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
                  ? "bg-white text-[#FF6A00] shadow-2xs"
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
                  ? "bg-white text-[#FF6A00] shadow-2xs"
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
                  ? "bg-white text-[#FF6A00] shadow-2xs"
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
                  ? "bg-white text-[#FF6A00] shadow-2xs"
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
                className="p-1.5 sm:p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-orange-50 text-slate-700 hover:text-[#FF6A00] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-2xs"
                title="সাইন ইন পেজ রিফ্রেশ করুন"
                aria-label="Refresh Sign In Page"
              >
                <RefreshCw className={`w-4 h-4 stroke-[2.3px] ${isRefreshingAuthView ? "animate-spin text-[#FF6A00]" : ""}`} />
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
              className="px-2.5 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-orange-50 text-slate-700 hover:text-[#FF6A00] active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-black shadow-2xs"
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
                className="p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-orange-50 text-slate-700 hover:text-[#FF6A00] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-2xs disabled:opacity-70"
                title="স্কোর রিফ্রেশ করুন"
                aria-label="স্কোর রিফ্রেশ করুন"
              >
                <RefreshCw className={`w-4 h-4 stroke-[2.3px] ${isRefreshingLeaderboard ? "animate-spin text-[#FF6A00]" : ""}`} />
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
                  currentScreen === "notice" ? "bg-orange-50 text-[#FF6A00]" : "text-slate-600 hover:bg-slate-100"
                }`}
                title="নোটিশ ও বিজ্ঞপ্তি"
              >
                <Bell className="w-5 h-5 stroke-[2.2px]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF6A00] rounded-full animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#FF6A00] rounded-full" />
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
                className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 bg-orange-50 hover:bg-orange-100 border border-orange-200/80 rounded-xl transition-all cursor-pointer active:scale-95"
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
                className="px-2.5 py-1.5 bg-[#FF6A00] hover:bg-orange-600 text-white rounded-xl font-extrabold text-xs shadow-md shadow-orange-500/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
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
            <>
              <SmartAppBanner />
              <div className="px-1.5 sm:px-2.5 pt-2 sm:pt-3 pb-5 space-y-3.5 sm:space-y-5 animate-fade-in">
              
              {/* ========================================================= */}
              {/* LIVE EXAM SECTION (লাইভ পরীক্ষা)                         */}
              {/* ========================================================= */}
              <div className="space-y-2.5 sm:space-y-3">
                {/* Header Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                    </span>
                    <h3 className="font-black text-base sm:text-lg text-[#FF6A00] tracking-tight">
                      Live Exam (
                      <button
                        type="button"
                        onClick={() => {
                          setPreviousScreen("home");
                          setCurrentScreen("all-live-exams");
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className="text-black hover:text-[#FF6A00] hover:underline active:scale-95 transition-all cursor-pointer font-black inline"
                      >
                        {toBanglaDigits(liveExamsList.length)} টি
                      </button>
                      )
                    </h3>
                  </div>
                  <button 
                    onClick={() => {
                      setPreviousScreen("home");
                      setCurrentScreen("all-live-exams");
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="text-xs font-bold text-[#FF6A00] hover:underline active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>সকল পরীক্ষা দেখুন</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>

                {/* Live Exam Card / Carousel / Skeleton Loader */}
                {isExamsLoading ? (
                  /* Skeleton Screen animation while checking server */
                  <div className="bg-white border border-slate-100/90 rounded-3xl p-5 shadow-2xs space-y-3.5 animate-pulse">
                    {/* Top badge skeleton */}
                    <div className="h-3.5 bg-slate-200/80 rounded-full w-36" />
                    
                    {/* Title & subtitle skeleton */}
                    <div className="space-y-2 pt-1">
                      <div className="h-4.5 bg-slate-200/80 rounded-lg w-3/4" />
                      <div className="h-3.5 bg-slate-200/80 rounded-md w-1/3" />
                    </div>
                    
                    {/* Bottom info bar skeleton */}
                    <div className="flex items-center gap-2 pt-1.5">
                      <div className="w-4 h-4 bg-slate-200/80 rounded-sm" />
                      <div className="h-3.5 bg-slate-200/80 rounded-md w-28" />
                    </div>
                  </div>
                ) : liveExamsList.length === 0 ? null : (
                  (() => {
                    const displayList = liveExamsList.length > 1 ? [...liveExamsList, liveExamsList[0]] : liveExamsList;

                    return (
                      <div>
                        {/* Smooth Sliding Carousel Container with Tap & Hold & Swipe Gesture */}
                        <div 
                          className="overflow-hidden rounded-3xl w-full select-none touch-pan-y"
                          onMouseDown={handleLiveMouseDown}
                          onMouseMove={handleLiveMouseMove}
                          onMouseUp={handleLiveMouseUp}
                          onTouchStart={handleLiveTouchStart}
                          onTouchMove={handleLiveTouchMove}
                          onTouchEnd={handleLiveTouchEnd}
                          onTouchCancel={handleLiveTouchCancel}
                          onMouseEnter={() => {
                            clearLiveResumeTimer();
                            setIsLivePaused(true);
                          }}
                          onMouseLeave={() => {
                            if (mouseStartXRef.current !== null) {
                              mouseStartXRef.current = null;
                              setLiveDragOffsetPx(0);
                            }
                            scheduleLiveAutoResume();
                          }}
                        >
                          <div 
                            className="flex w-full"
                            style={{ 
                              transform: `translateX(calc(-${activeLiveExamIndex * 100}% + ${liveDragOffsetPx}px))`,
                              transition: liveDragOffsetPx !== 0 ? 'none' : (isLiveTransitioning ? 'transform 500ms cubic-bezier(0.4, 0, 0.2, 1)' : 'none')
                            }}
                          >
                            {displayList.map((currentLive, idx) => {
                              const qCount = currentLive.questions?.length || currentLive.questionCount || 10;
                              const mins = Math.ceil((qCount * 36) / 60);
                              const participantCount = ((currentLive.id.length * 17 + qCount * 3) % 150 + 45);

                              return (
                                <div key={(currentLive.id || 'live') + '-' + idx} className="w-full shrink-0">
                                  {/* Live Exam Apple UI Card */}
                                  <div 
                                    onClick={() => {
                                      if (didLiveSwipeRef.current) {
                                        didLiveSwipeRef.current = false;
                                        return;
                                      }
                                      setSelectedLiveExamModal(currentLive);
                                      if (soundEnabled) quizAudio.playClick();
                                    }}
                                    className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] relative"
                                  >
                                    {/* Top Banner Strip */}
                                    <div className="bg-gradient-to-r from-[#FF6A00] via-[#FF5500] to-[#E54800] px-3.5 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between text-white shadow-2xs">
                                      <span className="text-xs font-black tracking-wide flex items-center gap-1.5 truncate max-w-[65%]">
                                        <Briefcase className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                                        <span className="truncate">{getPaperSubjectDisplayName(currentLive)}</span>
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <span className="bg-emerald-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs flex items-center gap-1 shrink-0">
                                          <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0 animate-live-text"></span>
                                          <span className="animate-live-text font-black">Live Now</span>
                                        </span>
                                      </div>
                                    </div>

                                    {/* Card Content */}
                                    <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-1.5 sm:space-y-2">
                                      <div>
                                        <h4 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-[#FF6A00] transition-colors leading-snug">
                                          {currentLive.title}
                                        </h4>
                                        <p className="text-xs font-bold text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                                          <span>প্রশ্ন {qCount} টি</span>
                                          <span className="text-slate-300">•</span>
                                          <span>{mins} মিনিট</span>
                                          {currentLive.topic && currentLive.topic.trim() !== "" && (
                                            <>
                                              <span className="text-slate-300">•</span>
                                              <span className="text-slate-600 font-semibold">
                                                <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {currentLive.topic}
                                              </span>
                                            </>
                                          )}
                                        </p>
                                      </div>

                                      {/* Footer Row: Live Timer & Participant Count */}
                                      <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
                                        {/* Live Timer */}
                                        <div className="flex items-center gap-1.5 text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-100/80">
                                          <span className="relative flex h-2 w-2 shrink-0">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                                          </span>
                                          <span>{formatLiveElapsed(currentLive.startDateTime, currentLive.createdAt, currentLive.endDateTime)}</span>
                                        </div>

                                        {/* Participant Count */}
                                        <div className="text-slate-500 text-[11px] font-bold tracking-tight">
                                          {getExamParticipantDisplay(currentLive.startDateTime, currentLive.createdAt, examParticipantCounts[currentLive.id] || 0)}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>

              {/* Guest Login CTA Banner (visible only when user is NOT logged in) */}
              {!isLoggedIn && (
                <div
                  onClick={() => {
                    if (soundEnabled) quizAudio.playClick();
                    openAuthScreen("signin");
                  }}
                  className="w-full bg-gradient-to-r from-[#FF6A00] via-[#FF5A00] to-[#E54800] rounded-xl sm:rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2.5 shadow-sm shadow-orange-500/20 cursor-pointer active:scale-[0.99] transition-all"
                >
                  <p className="text-white font-normal text-[12px] min-[380px]:text-[13px] sm:text-sm leading-snug text-left min-w-0">
                    অ্যাপের সকল ফিচার উপভোগ করতে লগইন করুন
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (soundEnabled) quizAudio.playClick();
                      openAuthScreen("signin");
                    }}
                    className="animate-login-ghost animate-shimmer-dark bg-[#1A93FF] hover:bg-[#0D82EB] text-white font-normal text-xs sm:text-[13px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl shrink-0 transition-colors active:scale-95 cursor-pointer whitespace-nowrap"
                  >
                    লগইন করুন
                  </button>
                </div>
              )}

              {/* Our Courses Section */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base sm:text-lg text-[#FF6A00] tracking-tight flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00] stroke-[2.3] shrink-0" />
                    <span>আমাদের কোর্স সমূহ</span>
                  </h3>
                  <button 
                    onClick={() => {
                      setCoursesViewMode("subjects");
                      setPreviousScreen("home");
                      setCurrentScreen("courses");
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="text-xs font-extrabold text-[#FF6A00] bg-orange-100/90 border border-orange-200/60 px-3 py-1 rounded-full hover:bg-orange-200/80 active:scale-95 transition-all cursor-pointer"
                  >
                    সকল কোর্স দেখুন
                  </button>
                </div>

                {/* Dynamic Course Grid on Home Screen */}
                {(() => {
                  const displayedHomeCourses = allCoursesData.slice(0, appSettings.ourCoursesHomeLimit || 5);
                  const showAllCoursesCard = appSettings.showAllCoursesCard !== false;
                  const isEvenCoursesCount = displayedHomeCourses.length % 2 === 0;
                  return (
                    <div className="grid grid-cols-2 gap-2 sm:gap-2.5 items-stretch">
                      {displayedHomeCourses.map((course) => {
                        const CourseIcon = course.icon || BookOpen;
                        return (
                          <div 
                            key={course.id}
                            onClick={() => {
                              setIsQuestionBankActive(false);
                              setIsProSectionActive(false);
                              setSelectedCourseDetail(course);
                              setActiveExamSection(null);
                              setCourseOriginScreen("home");
                              setPreviousScreen("home");
                              setCurrentScreen("course-detail");
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="bg-white border border-slate-100 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-2 sm:gap-2.5 shadow-xs hover:shadow-md hover:border-slate-200 transition-all cursor-pointer active:scale-95 min-w-0 h-full"
                          >
                            <div className={`w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 ${course.bg || "bg-orange-50"} rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${course.iconColor || "text-orange-600"} shrink-0 self-center`}>
                              <CourseIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                            </div>
                            <span className="text-[12px] min-[360px]:text-[12.5px] min-[480px]:text-[13px] sm:text-[13.5px] lg:text-[14px] font-semibold text-[#334155] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0 flex-1 text-left">
                              {course.name || course.title}
                            </span>
                          </div>
                        );
                      })}

                      {/* Grid Item: All Job / সকল কোর্স দেখুন (Centered when even courses count, right column when odd) */}
                      {showAllCoursesCard && (
                        <div 
                          onClick={() => {
                            setCoursesViewMode("sub-courses");
                            setPreviousScreen("home");
                            setCurrentScreen("courses");
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className={`bg-orange-100/90 hover:bg-orange-200/80 border border-orange-200/90 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center justify-center gap-2 sm:gap-2.5 shadow-2xs transition-all cursor-pointer active:scale-95 text-[#FF6A00] min-w-0 h-full text-center ${
                            isEvenCoursesCount ? "col-span-2 justify-self-center w-[calc(50%-0.25rem)] sm:w-[calc(50%-0.3125rem)]" : ""
                          }`}
                        >
                          <div className="w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 bg-[#FF6A00]/10 rounded-lg min-[360px]:rounded-xl flex items-center justify-center text-[#FF6A00] shrink-0 self-center">
                            <Briefcase className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.5px]" />
                          </div>
                          <span className="text-[12px] min-[360px]:text-[12.5px] min-[480px]:text-[13px] sm:text-[13.5px] lg:text-[14px] font-semibold text-[#FF6A00] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0">সকল কোর্স দেখুন</span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Live Quiz Game + CV Maker Two-Column Action Cards Row */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 items-stretch my-1.5 sm:my-2">
                {/* LEFT CARD: Live Quiz Game */}
                <div
                  onMouseEnter={() => prefetchLiveQuizBatch()}
                  onTouchStart={() => prefetchLiveQuizBatch()}
                  onClick={() => startQuizFlow("Live Quiz Game", "লাইভ কুইজ")}
                  className="bg-[#FF6A00] rounded-2xl px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-white relative overflow-hidden shadow-md shadow-orange-500/15 border border-orange-500/20 flex items-center justify-between gap-1.5 sm:gap-2 cursor-pointer active:scale-[0.98] transition-all"
                >
                  <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center gap-1.5">
                    <h3 className="text-[12.5px] min-[360px]:text-[13px] sm:text-base font-black tracking-tight leading-tight text-white truncate w-full text-center">
                      Live Quiz Game
                    </h3>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startQuizFlow("Live Quiz Game", "লাইভ কুইজ");
                      }}
                      className="animate-quiz-cta w-fit max-w-full self-center mx-auto bg-white hover:bg-orange-50 text-[#FF4E00] font-black text-[11px] min-[360px]:text-xs sm:text-sm px-2.5 py-1 min-h-[28px] sm:min-h-[32px] leading-[1.2] rounded-xl shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1 border border-white/80"
                    >
                      <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#FF4E00] fill-[#FF4E00] animate-zap-icon shrink-0" />
                      <span className="font-black leading-[1.2] truncate">Start Quiz</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShareLink({
                        view: "live-quiz",
                        title: "JobMaster Live Quiz Game",
                        text: "JobMaster Live Quiz খেলুন!"
                      });
                    }}
                    title="কুইজ লিংক শেয়ার করুন"
                    className="bg-white/20 hover:bg-white/30 text-white p-1.5 rounded-xl active:scale-95 transition-all cursor-pointer border border-white/30 shrink-0 flex items-center justify-center self-center"
                  >
                    <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

                {/* RIGHT CARD: CV Maker (Theme Color Background) */}
                <div
                  onClick={() => {
                    triggerAndroidRewardedAd("open_cv_maker_reward");
                    setPreviousScreen("home");
                    setCurrentScreen("cv-maker");
                    if (soundEnabled) quizAudio.playClick();
                  }}
                  className="bg-[#FF6A00] rounded-2xl px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-white relative overflow-hidden shadow-md shadow-orange-500/15 border border-orange-500/20 flex items-center justify-between gap-1.5 sm:gap-2 cursor-pointer active:scale-[0.98] transition-all"
                >
                  <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center gap-1.5">
                    <h3 className="text-[12.5px] min-[360px]:text-[13px] sm:text-base font-black tracking-tight leading-tight text-white truncate w-full text-center">
                      CV Maker
                    </h3>
                    <div className="w-fit max-w-full self-center mx-auto bg-white hover:bg-orange-50 text-[#FF4E00] font-black text-[11px] min-[360px]:text-xs sm:text-sm px-2 py-1 min-h-[28px] sm:min-h-[32px] leading-[1.2] rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-0.5 border border-white/80">
                      <span className="font-black leading-[1.2] translate-y-[1px] truncate">সিভি তৈরি করুন</span>
                      <ChevronRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2.5px] shrink-0" />
                    </div>
                  </div>

                  <div className="bg-white/20 text-white p-1.5 rounded-xl border border-white/30 flex items-center justify-center shrink-0 self-center">
                    <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.2px]" />
                  </div>
                </div>
              </div>

              {/* Quiz Gift Contest SVG Banner */}
              <div className="pt-1 sm:pt-1.5">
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
                  className="rounded-[22px] overflow-hidden shadow-md shadow-orange-500/15 border border-orange-200/60 cursor-pointer active:scale-[0.99] transition-transform"
                  aria-label="কুইজ খেলে জিতুন মোবাইল, ওয়াচ এবং এয়ারপড উপহার — নিয়মাবলী দেখুন"
                >
                  <QuizGiftBanner />
                </div>
              </div>

              {/* Weekly Model Test + Question Bank Two-Column Row */}
              <div className="pt-1 sm:pt-1.5">
                {(() => {
                  const weeklyLiveCount = examPapers.filter(p => {
                    const status = getExamStatus(p);
                    if (status !== "Live") return false;
                    const pCat = (p.categoryType || "").trim().toLowerCase();
                    return pCat === "weekly_model_test";
                  }).length;

                  const openHomeQuestionBank = () => {
                    if (!requireWelcomeLogin()) return;
                    if (soundEnabled) quizAudio.playClick();
                    setSelectedCourseDetail(null);
                    setIsProSectionActive(false);
                    setIsQuestionBankActive(true);
                    setSelectedPrepSubject("প্রশ্ন ব্যাংক");
                    setPrepSubjectOrigin("home");
                    setPreviousScreen("home");
                    setCurrentScreen("prep-sub");
                  };

                  return (
                    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 items-stretch">
                      {/* LEFT SECTION: সাপ্তাহিক মডেল টেস্ট */}
                      <div className="relative p-[2.5px] rounded-2xl sm:rounded-3xl overflow-hidden group shadow-2xs hover:shadow-md transition-shadow h-full">
                        {/* Clockwise rotating animated glowing border */}
                        <div className="absolute -inset-[150%] bg-[conic-gradient(from_0deg_at_50%_50%,#f59e0b_0deg,#ea580c_90deg,#e11d48_180deg,#facc15_270deg,#f59e0b_360deg)] animate-border-clockwise opacity-90 group-hover:opacity-100 pointer-events-none" />

                        <div
                          onClick={() => {
                            if (soundEnabled) quizAudio.playClick();
                            setPreviousScreen("home");
                            setCurrentScreen("daily-quick-test");
                          }}
                          className="relative w-full h-full bg-white rounded-[calc(1rem-1px)] sm:rounded-[calc(1.5rem-1px)] px-2 py-2.5 sm:px-3.5 sm:py-3.5 flex items-center justify-between gap-1 sm:gap-2 active:scale-[0.99] cursor-pointer text-center"
                        >
                          {/* Center Content: Title + Bottom Centered CTA */}
                          <div className="flex-1 min-w-0 flex flex-col items-center justify-center gap-2 h-full">
                            <div className="min-w-0 w-full flex flex-col items-center">
                              <div className="flex items-center justify-center gap-1 min-w-0 max-w-full">
                                <h4 className="font-black text-[12px] min-[380px]:text-[13px] sm:text-base text-slate-900 group-hover:text-[#FF6A00] transition-colors truncate">
                                  সাপ্তাহিক মডেল টেস্ট
                                </h4>
                                {weeklyLiveCount > 0 && (
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" title="Live Now" />
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (soundEnabled) quizAudio.playClick();
                                setPreviousScreen("home");
                                setCurrentScreen("daily-quick-test");
                              }}
                              className="px-2.5 sm:px-4 py-1.5 bg-[#FF6A00] hover:bg-[#e55f00] text-white rounded-xl sm:rounded-2xl transition-all cursor-pointer active:scale-95 inline-flex items-center justify-center gap-1 text-[11px] sm:text-xs font-normal shadow-sm shadow-orange-500/20 self-center mx-auto"
                            >
                              <span>পরীক্ষা দিন</span>
                              <ChevronRight className="w-3.5 h-3.5 stroke-[2.6px]" />
                            </button>
                          </div>

                          {/* Right Share Button (Vertically Centered) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareLink({
                                view: "weekly-model-test",
                                title: "JobMaster সাপ্তাহিক মডেল টেস্ট",
                                text: "JobMaster সাপ্তাহিক মডেল টেস্ট এ অংশগ্রহণ করে আপনার প্রস্তুতি যাচাই করুন! এখনই যুক্ত হোন।"
                              });
                            }}
                            title="সাপ্তাহিক মডেল টেস্ট লিংক কপি / শেয়ার করুন"
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-900 border border-amber-200/80 rounded-xl transition-all cursor-pointer active:scale-90 flex items-center justify-center shrink-0 self-center shadow-2xs"
                          >
                            <Share2 className="w-3.5 h-3.5 stroke-[2.2px]" />
                          </button>
                        </div>
                      </div>

                      {/* RIGHT SECTION: প্রশ্ন ব্যাংক (Standalone Question Bank Section) */}
                      <div className="relative p-[2.5px] rounded-2xl sm:rounded-3xl overflow-hidden group shadow-2xs hover:shadow-md transition-shadow h-full">
                        {/* Same clockwise rotating animated glowing border */}
                        <div className="absolute -inset-[150%] bg-[conic-gradient(from_0deg_at_50%_50%,#f59e0b_0deg,#ea580c_90deg,#e11d48_180deg,#facc15_270deg,#f59e0b_360deg)] animate-border-clockwise opacity-90 group-hover:opacity-100 pointer-events-none" />

                        <div
                          onClick={openHomeQuestionBank}
                          className="relative w-full h-full bg-white rounded-[calc(1rem-1px)] sm:rounded-[calc(1.5rem-1px)] px-2 py-2.5 sm:px-3.5 sm:py-3.5 flex items-center justify-between gap-1 sm:gap-2 active:scale-[0.99] cursor-pointer text-center"
                        >
                          {/* Center Content: Larger theme-colored button for প্রশ্ন ব্যাংক */}
                          <div className="flex-1 min-w-0 flex flex-col items-center justify-center h-full">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openHomeQuestionBank();
                              }}
                              className="w-full px-3 sm:px-5 py-3.5 sm:py-4 bg-[#FF6A00] hover:bg-[#e55f00] text-white rounded-xl sm:rounded-2xl transition-all cursor-pointer active:scale-95 inline-flex items-center justify-center gap-1.5 sm:gap-2 text-[13px] min-[380px]:text-[14px] sm:text-[15px] font-bold shadow-sm shadow-orange-500/25"
                            >
                              <span
                                aria-hidden="true"
                                className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-white text-[#FF6A00] inline-flex items-center justify-center shrink-0 shadow-xs ring-2 ring-white/30 font-black text-[12px] sm:text-[13px] leading-none"
                              >
                                ?
                              </span>
                              <span className="truncate">প্রশ্ন ব্যাংক</span>
                              <ChevronRight className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[2.8px] shrink-0" />
                            </button>
                          </div>

                          {/* Right Share Button (Vertically Centered) */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareLink({
                                view: "question-bank",
                                title: "JobMaster - প্রশ্ন ব্যাংক",
                                text: "প্রশ্ন ব্যাংক এর সকল বিগত সালের প্রশ্নপত্র ও অনুশীলন দেখুন!"
                              });
                            }}
                            title="প্রশ্ন ব্যাংক লিংক কপি / শেয়ার করুন"
                            className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 hover:text-amber-900 border border-amber-200/80 rounded-xl transition-all cursor-pointer active:scale-90 flex items-center justify-center shrink-0 self-center shadow-2xs"
                          >
                            <Share2 className="w-3.5 h-3.5 stroke-[2.2px]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* চাকরির বিজ্ঞপ্তি (Job Circulars Horizontal Scroll Section - Above Preparation Hub) */}
              {(() => {
                const activeCircularCats = [...jobCircularCategories]
                  .filter((c) => c.active !== false)
                  .sort((a, b) => (a.serial || 99) - (b.serial || 99));

                if (activeCircularCats.length === 0) return null;

                const circularFallbackIcons: Record<string, any> = {
                  Landmark,
                  Building2,
                  Briefcase,
                  HeartHandshake,
                  ShieldCheck,
                  Shield,
                  GraduationCap,
                  FlaskConical,
                  FileText,
                  Newspaper,
                };

                const repeatCount = Math.max(1, Math.ceil(12 / activeCircularCats.length));
                const circularUnitCats = Array.from({ length: repeatCount }, () => activeCircularCats).flat();

                const renderCircularCardsBlock = (blockIndex: number, isMeasuredBlock: boolean) => (
                  <div
                    key={`circular-block-${blockIndex}`}
                    ref={isMeasuredBlock ? circularBlockRef : undefined}
                    className="flex items-stretch gap-2 shrink-0 pr-2"
                  >
                    {circularUnitCats.map((cat, idx) => {
                      const FallbackIcon = (cat.icon && circularFallbackIcons[cat.icon]) || Briefcase;
                      return (
                        <button
                          key={`${cat.id}-${blockIndex}-${idx}`}
                          type="button"
                          onClick={() => {
                            if (circularHasDraggedRef.current) {
                              circularHasDraggedRef.current = false;
                              return;
                            }
                            if (!requireWelcomeLogin()) return;
                            setSelectedCircularCategoryId(cat.id);
                            setSelectedCircularPost(null);
                            setCircularSearchQuery("");
                            setPreviousScreen("home");
                            setCurrentScreen("job-circulars");
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className="w-[80px] h-[90px] sm:w-[92px] sm:h-[100px] shrink-0 rounded-xl bg-white border border-orange-200 shadow-xs cursor-pointer overflow-hidden flex flex-col text-center select-none [-webkit-tap-highlight-color:transparent]"
                        >
                          <div className="w-full h-[62px] sm:h-[68px] bg-orange-50 relative overflow-hidden flex items-center justify-center shrink-0">
                            {cat.imageUrl ? (
                              <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                width={80}
                                height={62}
                                loading="eager"
                                decoding="async"
                                draggable={false}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover block pointer-events-none select-none"
                              />
                            ) : (
                              <div className="relative w-10 h-10 flex items-center justify-center">
                                <div className="w-8 h-8 bg-orange-200 rounded-full opacity-60" />
                                <FallbackIcon className="w-4 h-4 text-[#FF6A00] relative z-10 stroke-[2px]" />
                              </div>
                            )}
                          </div>
                          <div className="w-full flex-1 bg-white px-1 flex items-center justify-center">
                            <span className="text-[11px] sm:text-xs font-semibold text-slate-900 leading-tight line-clamp-1">
                              {cat.name}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                );

                return (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between">
                      <h3 className="font-black text-base sm:text-lg text-[#FF6A00] tracking-tight flex items-center gap-2">
                        <Briefcase className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00] stroke-[2.3] shrink-0" />
                        <span>চাকরির বিজ্ঞপ্তি</span>
                      </h3>
                    </div>

                    <div
                      ref={circularStripRef}
                      onScroll={handleCircularInfiniteScroll}
                      onMouseDown={(e) => {
                        const scroller = circularStripRef.current;
                        if (!scroller) return;
                        circularIsDraggingRef.current = true;
                        circularHasDraggedRef.current = false;
                        circularDragStartXRef.current = e.clientX;
                        circularDragStartScrollRef.current = scroller.scrollLeft;
                      }}
                      onMouseMove={(e) => {
                        if (!circularIsDraggingRef.current) return;
                        const scroller = circularStripRef.current;
                        if (!scroller) return;
                        const dx = e.clientX - circularDragStartXRef.current;
                        if (Math.abs(dx) > 5) {
                          circularHasDraggedRef.current = true;
                          scroller.scrollLeft = circularDragStartScrollRef.current - dx;
                          handleCircularInfiniteScroll();
                        }
                      }}
                      onMouseUp={() => {
                        circularIsDraggingRef.current = false;
                      }}
                      onMouseLeave={() => {
                        circularIsDraggingRef.current = false;
                      }}
                      className="flex items-stretch overflow-x-auto pb-1.5 pt-0.5 cursor-grab active:cursor-grabbing [touch-action:pan-x_pan-y] [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {renderCircularCardsBlock(0, true)}
                      {renderCircularCardsBlock(1, false)}
                      {renderCircularCardsBlock(2, false)}
                    </div>
                  </div>
                );
              })()}

              {/* Preparation Hub Section */}
              <div className="space-y-2 pt-2 sm:pt-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base sm:text-lg text-[#FF6A00] tracking-tight flex items-center gap-2">
                    <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00] stroke-[2.3] shrink-0" />
                    <span>প্রিপারেশন হাব</span>
                  </h3>
                  <button 
                    onClick={() => {
                      setSelectedCourseDetail(null);
                      setIsQuestionBankActive(false);
                      setIsProSectionActive(false);
                      setPreviousScreen("home");
                      setCurrentScreen("prep-all-subjects");
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="text-xs font-extrabold text-[#FF6A00] bg-orange-100/90 border border-orange-200/60 px-3 py-1 rounded-full hover:bg-orange-200/80 active:scale-95 transition-all cursor-pointer"
                  >
                    সকল বিষয় দেখুন
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3 items-stretch">
                  {allPrepSubjectsData.slice(0, appSettings.prepHubHomeLimit || 4).map((subject, idx) => {
                    const SubIcon = subject.icon || BookOpen;
                    return (
                      <div 
                        key={subject.id || idx}
                        onClick={() => {
                          if (!requireWelcomeLogin()) return;
                          setSelectedCourseDetail(null);
                          setIsQuestionBankActive(false);
                          setIsProSectionActive(false);
                          setSelectedPrepSubject(subject.name);
                          setPrepSubjectOrigin("home");
                          setPreviousScreen("home");
                          setCurrentScreen("prep-sub");
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className="bg-white border border-slate-100 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-2 sm:gap-2.5 shadow-xs hover:shadow-md hover:border-slate-200 transition-all cursor-pointer active:scale-95 min-w-0 h-full"
                      >
                        <div className={`w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 ${subject.bg || "bg-orange-50"} rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${subject.text || "text-orange-600"} shrink-0 self-center`}>
                          <SubIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                        </div>
                        <span className="text-[12.5px] min-[360px]:text-[13px] min-[380px]:text-[13.5px] sm:text-base font-semibold text-[#334155] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0 flex-1 text-left">
                          {subject.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Smart Custom Exam Full-Width Card (Above Pro Feature, styled like Live Quiz Game) */}
              <div className="pt-1.5 sm:pt-2">
                <div
                  onClick={handleOpenSmartCustomExam}
                  className="w-full bg-[#FF6A00] rounded-2xl px-3.5 py-3 sm:px-4 sm:py-3.5 text-white relative overflow-hidden shadow-md shadow-orange-500/15 border border-orange-500/20 flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer active:scale-[0.99] transition-all"
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 text-left">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white/20 rounded-2xl border border-white/30 flex items-center justify-center shrink-0">
                      <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[2.2]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[19px] sm:text-[22px] font-bold tracking-tight leading-[1.3] text-white truncate">
                        কাস্টম লাইভ এক্সাম
                      </h3>
                      <p className="text-[13px] sm:text-[14px] font-medium text-orange-50/95 leading-snug truncate mt-0.5">
                        বিষয় ও প্রশ্ন বেছে পরীক্ষা দিন
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenSmartCustomExam();
                    }}
                    className="shrink-0 bg-white hover:bg-orange-50 text-[#FF4E00] font-normal text-[11px] sm:text-xs px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl shadow-md hover:shadow-lg active:scale-95 transition-all cursor-pointer flex items-center gap-1 border border-white/80"
                  >
                    <span>শুরু করুন</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.8]" />
                  </button>
                </div>
              </div>

              {/* Other Features Section (অন্যান্য ফিচার — static Coming Soon design) */}
              <div className="space-y-2 pt-2 sm:pt-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base sm:text-lg text-[#FF6A00] tracking-tight flex items-center gap-2">
                    <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00] stroke-[2.3] shrink-0" />
                    <span>অন্যান্য ফিচার</span>
                  </h3>
                  <button 
                    onClick={() => {
                      setSelectedCourseDetail(null);
                      setIsQuestionBankActive(false);
                      setIsProSectionActive(true);
                      setPreviousScreen("home");
                      setCurrentScreen("prep-all-subjects");
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="text-xs font-extrabold text-[#FF6A00] bg-orange-100/90 border border-orange-200/60 px-3 py-1 rounded-full hover:bg-orange-200/80 active:scale-95 transition-all cursor-pointer"
                  >
                    সকল ফিচার দেখুন
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3 items-stretch">
                  {allProSectionData.map((subject, idx) => {
                    const SubIcon = subject.icon || Briefcase;
                    return (
                      <div 
                        key={subject.id || idx}
                        onClick={() => {
                          if (soundEnabled) quizAudio.playClick();
                          if (subject.id === "feature-age-checker") {
                            setPreviousScreen("home");
                            setCurrentScreen("age-checker");
                            return;
                          }
                          if (subject.id === "feature-lecture-sheet") {
                            if (!(isLoggedIn && isSubscriptionActive(activeSubscription))) {
                              setShowLectureSheetProModal(true);
                              return;
                            }
                            setLectureSheetHeaderTitle(null);
                            setPreviousScreen("home");
                            setCurrentScreen("lecture-sheets");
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
                        className="bg-white border border-purple-100/80 rounded-2xl pl-2 pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-2 sm:gap-2.5 shadow-xs hover:shadow-md hover:border-purple-300 transition-all cursor-pointer active:scale-95 min-w-0 h-full"
                      >
                        <div className={`w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-8.5 sm:h-8.5 ${subject.bg || "bg-purple-50"} rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${subject.text || "text-purple-600"} shrink-0 shadow-2xs self-center`}>
                          <SubIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                        </div>
                        <div className="flex flex-col min-w-0 text-left flex-1 justify-center">
                          <span className="text-[12.5px] min-[360px]:text-[13px] min-[380px]:text-[13.5px] sm:text-base font-semibold text-slate-800 tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0">
                            {subject.name}
                          </span>
                          {subject.sub && (
                            <span className="text-[10px] min-[360px]:text-[10.5px] sm:text-xs font-medium text-slate-400 line-clamp-1 break-words mt-0.5 tracking-[0.01em]">
                              {subject.sub}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Community Section (কমিউনিটি) */}
              <div className="space-y-2 pt-2 sm:pt-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base sm:text-lg text-[#FF6A00] tracking-tight flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00] stroke-[2.3] shrink-0" />
                    <span>কমিউনিটি</span>
                  </h3>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl px-1.5 py-3 sm:px-4 sm:py-4 shadow-2xs">
                  <div className="grid grid-cols-5 gap-1 sm:gap-2 items-start">
                    {/* 1. অ্যাপ রিভিউ (Google Play Store) */}
                    <a
                      href="https://play.google.com/store/apps/details?id=com.bd.jobmaster.app"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                      }}
                      className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
                    >
                      <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                          <path d="M24 6l1.8 3.6 4 .6-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.6L24 6z" fill="#F59E0B" />
                          <path d="M13 11l1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4L13 11z" fill="#FBBF24" />
                          <path d="M35 11l1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4L35 11z" fill="#FBBF24" />
                          <path d="M14 27h5v14h-5a2 2 0 01-2-2V29a2 2 0 012-2z" fill="#60A5FA" />
                          <path d="M19 28l5.3-7.6a2.3 2.3 0 014.1 1.4V27h5.2a3.4 3.4 0 013.3 4.2l-1.9 7.8a3.2 3.2 0 01-3.1 2.5H19V28z" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.2" strokeLinejoin="round" />
                        </svg>
                      </div>
                      <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#FF6A00] leading-tight text-center">
                        অ্যাপ রিভিউ
                      </span>
                    </a>

                    {/* 2. ফেসবুক পেজ */}
                    <a
                      href="https://www.facebook.com/jobmasterApp/"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                      }}
                      className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
                    >
                      <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                          <circle cx="24" cy="24" r="20" fill="#1877F2" />
                          <path
                            d="M27.3 43.7V27.6h5.4l.8-6.3h-6.2v-4c0-1.8.5-3.1 3.1-3.1h3.3V8.6c-.6-.1-2.5-.2-4.8-.2-4.8 0-8 2.9-8 8.3v4.6h-5.4v6.3h5.4v16.1a20.1 20.1 0 006.4 0z"
                            fill="#FFFFFF"
                          />
                        </svg>
                      </div>
                      <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#FF6A00] leading-tight text-center">
                        ফেসবুক পেজ
                      </span>
                    </a>

                    {/* 3. মেসেঞ্জার */}
                    <a
                      href="https://m.me/jobmasterApp"
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                      }}
                      className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
                    >
                      <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                          <defs>
                            <linearGradient id="jmMessengerGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                              <stop offset="0%" stopColor="#0099FF" />
                              <stop offset="55%" stopColor="#A033FF" />
                              <stop offset="100%" stopColor="#FF5280" />
                            </linearGradient>
                          </defs>
                          <circle cx="24" cy="24" r="20" fill="url(#jmMessengerGrad)" />
                          <path
                            d="M24 12.5c-6.8 0-12 4.9-12 11.4 0 3.4 1.4 6.4 3.8 8.5.2.2.3.4.3.7l.1 2.2c0 .7.7 1.1 1.3.9l2.4-1.1c.2-.1.4-.1.6-.1 1.1.3 2.3.5 3.5.5 6.8 0 12-4.9 12-11.6S30.8 12.5 24 12.5zm7.2 8.7l-3.5 5.6c-.6.9-1.8 1.1-2.6.5l-2.8-2.1c-.3-.2-.6-.2-.9 0l-3.8 2.9c-.5.4-1.2-.2-.8-.8l3.5-5.6c.6-.9 1.8-1.1 2.6-.5l2.8 2.1c.3.2.6.2.9 0l3.8-2.9c.5-.4 1.2.2.8.8z"
                            fill="#FFFFFF"
                          />
                        </svg>
                      </div>
                      <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#FF6A00] leading-tight text-center">
                        মেসেঞ্জার
                      </span>
                    </a>

                    {/* 4. ফেসবুক গ্রুপ (Coming Soon) */}
                    <button
                      type="button"
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                        showShareToast("ফেসবুক গ্রুপ — Coming Soon!", "info");
                      }}
                      className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
                    >
                      <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                          <circle cx="24" cy="24" r="20" fill="#0EA5E9" />
                          <circle cx="24" cy="18.5" r="4.2" fill="#FFFFFF" />
                          <path d="M16.2 31.5c0-3.8 3.5-6.6 7.8-6.6s7.8 2.8 7.8 6.6v1.2H16.2v-1.2z" fill="#FFFFFF" />
                          <circle cx="14.2" cy="21" r="2.9" fill="#E0F2FE" />
                          <path d="M9.8 31.5c0-2.6 2-4.6 4.7-4.8-.4 1-.6 2.1-.6 3.3v1.5H9.8z" fill="#E0F2FE" />
                          <circle cx="33.8" cy="21" r="2.9" fill="#E0F2FE" />
                          <path d="M38.2 31.5h-4.1V30c0-1.2-.2-2.3-.6-3.3 2.7.2 4.7 2.2 4.7 4.8z" fill="#E0F2FE" />
                        </svg>
                      </div>
                      <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#FF6A00] leading-tight text-center">
                        ফেসবুক গ্রুপ
                      </span>
                    </button>

                    {/* 5. টেলিগ্রাম (Coming Soon) */}
                    <button
                      type="button"
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                        showShareToast("টেলিগ্রাম — Coming Soon!", "info");
                      }}
                      className="flex flex-col items-center justify-start gap-1.5 py-1 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
                    >
                      <div className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center shrink-0">
                        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-10 sm:h-10" aria-hidden="true">
                          <circle cx="24" cy="24" r="20" fill="#229ED9" />
                          <path
                            d="M33.6 15.6l-3.7 17.5c-.3 1.2-1 1.5-2 .9l-5.6-4.1-2.7 2.6c-.3.3-.5.5-1.1.5l.4-5.7 10.4-9.4c.5-.4-.1-.6-.7-.2l-12.9 8.1-5.5-1.7c-1.2-.4-1.2-1.2.3-1.8l21.5-8.3c1-.4 1.9.2 1.6 1.6z"
                            fill="#FFFFFF"
                          />
                        </svg>
                      </div>
                      <span className="text-[10px] min-[380px]:text-[11px] sm:text-xs font-medium text-slate-700 group-hover:text-[#FF6A00] leading-tight text-center">
                        টেলিগ্রাম
                      </span>
                    </button>
                  </div>
                </div>
              </div>

            </div>
            </>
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
                          stroke={timeLeft <= 10 ? "#EF4444" : "#FF6A00"}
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
                      <div className="h-7 w-28 rounded-xl bg-orange-100/70 animate-shimmer" />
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
                            <div className="w-7 h-7 rounded-xl bg-orange-200/70 shrink-0 animate-shimmer" />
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
                      <div className="w-full h-13 rounded-2xl bg-gradient-to-r from-orange-200 via-amber-100 to-orange-200 animate-shimmer" />
                    </div>

                    {/* Bottom Question Count Indicator Skeleton */}
                    <div className="pt-2.5 border-t border-slate-100 flex items-center justify-center">
                      <div className="h-4 w-48 rounded-md bg-slate-100 animate-shimmer" />
                    </div>
                  </div>

                  {/* Informative loading banner underneath skeleton */}
                  <div className="bg-white/95 border border-orange-200/80 rounded-2xl py-3 px-4 shadow-xs flex flex-col items-center justify-center text-center gap-1.5 animate-pulse">
                    <div className="flex items-center gap-2 text-[#FF6A00] font-black text-xs sm:text-sm">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#FF6A00]" />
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
                      className="py-3.5 px-4 bg-[#FF6A00] hover:bg-[#E54800] text-white font-extrabold text-xs rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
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
                  <div className="w-16 h-16 bg-orange-50 text-[#FF6A00] rounded-3xl flex items-center justify-center border border-orange-200 shadow-2xs">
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

                  <div className="w-full bg-orange-50/80 border border-orange-200/80 rounded-2xl p-3.5 flex justify-between items-center text-xs font-extrabold text-slate-700">
                    <span>সঠিক উত্তর হার (Accuracy)</span>
                    <span className="text-[#FF6A00] font-mono font-black text-lg">
                      {submittedCount > 0 ? Math.round((score / submittedCount) * 100) : 0}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 w-full">
                    <button
                      onClick={handleRestart}
                      className="py-3.5 bg-[#FF6A00] hover:bg-[#E54800] text-white font-extrabold rounded-2xl active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer text-xs"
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
                    <span className="bg-orange-50 text-[#FF6A00] border border-orange-200/90 font-black text-xs px-3 py-1 rounded-xl">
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
                      
                      let containerStyle = "border-2 border-slate-200/90 bg-white text-black hover:border-[#FF6A00]/70 hover:bg-orange-50/20";
                      let prefixStyle = "bg-[#FF6A00] text-white shadow-xs";
                      let rightIndicator = null;

                      if (isSubmitted) {
                        if (isSelected && isCorrectOption) {
                          // Correctly selected option (Theme orange border, orange bg tint, orange checkmark)
                          containerStyle = "bg-orange-50/90 border-2 border-[#FF6A00] text-black font-black shadow-xs";
                          prefixStyle = "bg-[#FF6A00] text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-[#FF6A00] text-white flex items-center justify-center shrink-0 shadow-2xs">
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
                          containerStyle = "bg-orange-50/70 border-2 border-[#FF6A00] text-black font-black";
                          prefixStyle = "bg-[#FF6A00] text-white shadow-xs";
                          rightIndicator = (
                            <div className="w-6 h-6 rounded-full bg-[#FF6A00] text-white flex items-center justify-center shrink-0 shadow-2xs">
                              <Check className="w-3.5 h-3.5 stroke-[3.5px]" />
                            </div>
                          );
                        } else {
                          containerStyle = "bg-slate-50/80 border-2 border-slate-200/70 text-black";
                          prefixStyle = "bg-[#FF6A00]/80 text-white";
                        }
                      } else if (isSelected) {
                        containerStyle = "border-2 border-[#FF6A00] bg-orange-50/90 text-black font-black shadow-xs";
                        prefixStyle = "bg-[#FF6A00] text-white shadow-xs";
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
                          ? "bg-gradient-to-r from-[#FF6A00] to-[#E54800] hover:from-[#FF5500] hover:to-[#CC4000] text-white shadow-md shadow-orange-500/25 active:scale-[0.98] cursor-pointer"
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
                          : "bg-orange-50 hover:bg-orange-100/90 border-orange-200 text-[#FF6A00] shadow-xs active:scale-[0.98] cursor-pointer"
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
                      {questions.length} টির মধ্যে <span className="text-[#FF6A00] font-black">{submittedCount}</span> টি উত্তর দেওয়া হয়েছে
                    </span>
                  </div>

                </div>
              )}

              {/* Safety Fallback: Never leave the quiz screen blank */}
              {!loading && !waitingForQuizAd && !isTimedOut && !isCompleted && (!quizStarted || !currentQuestion) && (
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 text-center shadow-sm space-y-3.5 animate-fade-in">
                  <div className="w-12 h-12 rounded-2xl bg-orange-50 border border-orange-200/70 text-[#FF6A00] flex items-center justify-center mx-auto">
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
                      className="px-4 py-2 rounded-xl bg-[#FF6A00] hover:bg-[#E05E00] text-white text-xs font-black shadow-sm transition-all active:scale-95 cursor-pointer"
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
                      <Volume2 className="w-3.5 h-3.5 text-[#FF6A00]" />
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
                  className="rounded-[22px] overflow-hidden shadow-md shadow-orange-500/15 border border-orange-200/60 cursor-pointer active:scale-[0.99] transition-transform"
                  aria-label="কুইজ খেলে জিতুন মোবাইল, ওয়াচ এবং এয়ারপড উপহার — নিয়মাবলী দেখুন"
                >
                  <QuizGiftBanner />
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={handleOpenQuizGiftRules}
                    className="text-[11.5px] sm:text-xs font-bold text-[#C2410C] hover:text-[#FF6A00] underline underline-offset-4 decoration-orange-300 cursor-pointer transition-colors py-0.5 px-2 active:scale-95"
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
                  <div className="w-14 h-14 bg-orange-50 text-[#FF6A00] rounded-2xl flex items-center justify-center mx-auto text-2xl font-black">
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
                    className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#FF6A00] hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl shadow-xs active:scale-95 transition-all cursor-pointer"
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
                        className="bg-white border border-slate-200/90 rounded-3xl overflow-hidden shadow-2xs hover:shadow-md transition-all cursor-pointer group active:scale-[0.99] relative"
                      >
                        {/* Top Banner Strip */}
                        <div className="bg-gradient-to-r from-[#FF6A00] via-[#FF5500] to-[#E54800] px-3.5 py-1.5 sm:px-4 sm:py-2 flex items-center justify-between text-white shadow-2xs">
                          <span className="text-xs font-black tracking-wide flex items-center gap-1.5 truncate max-w-[65%]">
                            <Briefcase className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                            <span className="truncate">{getPaperSubjectDisplayName(currentLive)}</span>
                          </span>
                          <div className="flex items-center gap-2">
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
                              className="px-2 py-0.5 bg-white/20 hover:bg-white/30 border border-white/40 text-white rounded-lg transition-all active:scale-90 cursor-pointer flex items-center gap-1 text-[10px] font-black"
                              title="পরীক্ষা লিংক শেয়ার করুন"
                            >
                              <Share2 className="w-3 h-3" />
                              <span>Share</span>
                            </button>
                            <span className="bg-emerald-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-2xs flex items-center gap-1 shrink-0">
                              <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0 animate-live-text"></span>
                              <span className="animate-live-text font-black">Live Now</span>
                            </span>
                          </div>
                        </div>

                        {/* Card Content */}
                        <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 space-y-1.5 sm:space-y-2">
                          <div>
                            <h4 className="font-black text-base sm:text-lg text-slate-900 group-hover:text-[#FF6A00] transition-colors leading-snug">
                              {currentLive.title}
                            </h4>
                            <p className="text-xs font-bold text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                              <span>প্রশ্ন {qCount} টি</span>
                              <span className="text-slate-300">•</span>
                              <span>{mins} মিনিট</span>
                              {currentLive.topic && currentLive.topic.trim() !== "" && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-slate-600 font-semibold">
                                    <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {currentLive.topic}
                                  </span>
                                </>
                              )}
                            </p>
                          </div>

                          {/* Footer Row: Live Timer & Participant Count */}
                          <div className="pt-1.5 sm:pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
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
                                      <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {upcomingExam.topic}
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
                            ? "bg-orange-50 hover:bg-orange-100 text-[#FF6A00] border-orange-200/80"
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
                      className={`w-full px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-2xl border-[1.5px] border-[#FF6A00] flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer text-left ${
                        selectedCustomSubject
                          ? "bg-orange-50/85 ring-2 ring-[#FF6A00]/15 shadow-[0_6px_18px_-6px_rgba(255,106,0,0.28)]"
                          : "bg-white hover:bg-orange-50/40 shadow-[0_6px_16px_-6px_rgba(255,106,0,0.18)]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            selectedCustomSubject
                              ? "bg-[#FF6A00] text-white shadow-sm shadow-orange-500/25"
                              : "bg-orange-50 text-[#FF6A00] border border-orange-200/70"
                          }`}
                        >
                          <BookOpen className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span
                            className={`block text-sm sm:text-base font-black leading-snug truncate transition-colors ${
                              selectedCustomSubject ? "text-[#FF6A00]" : "text-slate-950"
                            }`}
                          >
                            {selectedCustomSubject ? selectedCustomSubject.bnName : "সাবজেক্ট সিলেক্ট করুন"}
                          </span>
                        </div>
                      </div>

                      <div className="w-8 h-8 rounded-xl bg-[#FF6A00] text-white shadow-sm shadow-orange-500/20 flex items-center justify-center shrink-0">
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
                    className={`w-full px-3.5 py-3 sm:px-4 sm:py-3.5 rounded-2xl border-[1.5px] border-[#FF6A00] flex items-center justify-between gap-3 transition-all text-left ${
                      !selectedCustomSubject
                        ? "bg-white/75 opacity-55 cursor-not-allowed shadow-none"
                        : selectedCustomCount
                        ? "bg-orange-50/85 ring-2 ring-[#FF6A00]/15 shadow-[0_6px_18px_-6px_rgba(255,106,0,0.28)] active:scale-[0.99] cursor-pointer"
                        : "bg-white hover:bg-orange-50/40 shadow-[0_6px_16px_-6px_rgba(255,106,0,0.18)] active:scale-[0.99] cursor-pointer"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                          selectedCustomCount
                            ? "bg-[#FF6A00] text-white shadow-sm shadow-orange-500/25"
                            : "bg-orange-50 text-[#FF6A00] border border-orange-200/70"
                        }`}
                      >
                        <HelpCircle className="w-4.5 h-4.5 sm:w-5 sm:h-5 stroke-[2.2]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`block text-sm sm:text-base font-black leading-snug truncate transition-colors ${
                            selectedCustomCount ? "text-[#FF6A00]" : "text-slate-950"
                          }`}
                        >
                          {selectedCustomCount ? `${toBanglaDigits(selectedCustomCount)} টি প্রশ্ন` : "প্রশ্ন সিলেক্ট করুন"}
                        </span>
                      </div>
                    </div>

                    <div className="w-8 h-8 rounded-xl bg-[#FF6A00] text-white shadow-sm shadow-orange-500/20 flex items-center justify-center shrink-0">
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
                  <div className="w-24 h-24 rounded-[2rem] bg-orange-50 border border-orange-100/90 flex items-center justify-center mx-auto shadow-inner">
                    <div className="w-14 h-14 rounded-2xl bg-[#FF6A00] text-white flex items-center justify-center shadow-lg shadow-orange-500/25">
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
                  <div className="bg-white border border-orange-200/80 rounded-[1.75rem] p-4 sm:p-5 shadow-2xs space-y-3.5 animate-fade-in">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <span className="text-[10.5px] font-extrabold text-[#FF6A00] uppercase tracking-wider block">
                          নির্বাচিত সাবজেক্ট
                        </span>
                        <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug truncate">
                          {selectedCustomSubject.bnName}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => openCustomSheet("subject")}
                        className="text-[11px] font-extrabold text-[#FF6A00] bg-orange-50 hover:bg-orange-100 border border-orange-200/70 px-2.5 py-1 rounded-full shrink-0 cursor-pointer transition-all"
                      >
                        পরিবর্তন
                      </button>
                    </div>

                    {selectedCustomCount && effectiveCount !== null && durationMins !== null ? (
                      <>
                        <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-extrabold text-slate-700">
                          <div className="flex items-center gap-2">
                            <HelpCircle className="w-4 h-4 text-orange-500 shrink-0" />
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
                      <div className="p-3 bg-orange-50/70 border border-orange-100 rounded-2xl text-xs font-bold text-slate-600 flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-[#FF6A00] shrink-0" />
                        <span>এবার উপরের বক্স থেকে প্রশ্ন সংখ্যা সিলেক্ট করুন।</span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Shown ONLY if server takes >=450ms (zero artificial delay) */}
              {isCustomExamSlowLoading && (
                <div className="flex items-center justify-center gap-2 text-xs font-extrabold text-[#FF6A00] bg-orange-50/90 border border-orange-200/80 rounded-2xl px-3.5 py-2.5 animate-fade-in">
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
                      ? "bg-gradient-to-r from-[#FF6A00] to-[#FF5500] hover:from-[#FF5500] hover:to-[#E54800] text-white shadow-lg shadow-orange-500/25 active:scale-[0.99] cursor-pointer disabled:opacity-80"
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
          {currentScreen === "courses" && (() => {
            if (coursesViewMode === "subjects") {
              return (
                <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12">
                  <div className="pt-1 pb-1 text-center">
                    <h3 className="font-extrabold text-base sm:text-lg text-[#FF6A00] tracking-tight">
                      আমাদের কোর্স সমূহ
                    </h3>
                  </div>

                  {/* Original Parent Course Subjects Grid */}
                  {filteredCoursesList.length === 0 ? (
                    <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center text-slate-400 text-xs">
                      কোনো কোর্স পাওয়া যায়নি।
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 sm:gap-3 pt-1 items-stretch">
                      {filteredCoursesList.map((course: any) => {
                        const CourseIcon = course.icon || BookOpen;
                        return (
                          <div
                            key={course.id}
                            onClick={() => {
                              setIsQuestionBankActive(false);
                              setIsProSectionActive(false);
                              setSelectedCourseDetail(course);
                              setActiveExamSection(null);
                              setCourseOriginScreen("courses");
                              setPreviousScreen("courses");
                              setCurrentScreen("course-detail");
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="h-full bg-white border border-slate-100 rounded-2xl pl-1.5 pr-2 min-[360px]:pl-2 min-[360px]:pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-1.5 min-[360px]:gap-1.5 sm:gap-2 shadow-xs hover:shadow-md hover:border-orange-200 transition-all cursor-pointer active:scale-95 min-w-0"
                          >
                            <div className={`w-7 h-7 min-[360px]:w-7.5 min-[360px]:h-7.5 sm:w-8.5 sm:h-8.5 ${course.bg} rounded-lg min-[360px]:rounded-xl flex items-center justify-center ${course.iconColor} shrink-0 self-center`}>
                              <CourseIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                            </div>
                            <span className="text-[12px] min-[360px]:text-[12.5px] min-[480px]:text-[13px] sm:text-[13.5px] lg:text-[14px] font-semibold text-[#334155] tracking-[0.01em] line-clamp-2 break-words leading-tight sm:leading-snug min-w-0 flex-1">
                              {course.name || course.title}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            const allSubCourses = filteredCoursesList.flatMap((course: any) =>
              (Array.isArray(course.subSubjects) ? course.subSubjects : []).map((subItem: any) => ({
                course,
                subItem,
              }))
            );

            return (
              <div className="px-4 sm:px-6 pt-3.5 sm:pt-5 pb-12 space-y-3.5 sm:space-y-4 animate-fade-in">
                <div className="pt-0.5 pb-1 text-center">
                  <h3 className="font-extrabold text-[15px] sm:text-lg text-[#FF6A00] tracking-tight">
                    আমাদের কোর্স সমূহ
                  </h3>
                </div>

                {/* All Sub-Subject Course Cards + 1 Weekly Model Test Card */}
                {allSubCourses.length === 0 ? (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 max-w-sm mx-auto gap-3">
                      <CourseSubSubjectCard
                        subItem={{
                          id: "all-courses-weekly-model-test",
                          name: "সাপ্তাহিক মডেল টেস্ট",
                          sub: "সকল পরীক্ষার্থীর জন্য উন্মুক্ত",
                          bannerTitle: "সাপ্তাহিক",
                          bannerSubtitle: "মডেল টেস্ট",
                          icon: "Calendar",
                          badgeText: "Free",
                          badgeColor: "green",
                          bgColor: "orange",
                        }}
                        index={0}
                        onClick={() => {
                          if (soundEnabled) quizAudio.playClick();
                          setPreviousScreen("courses");
                          setCurrentScreen("daily-quick-test");
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 items-stretch">
                    {allSubCourses.map(({ course, subItem }, idx) => (
                      <CourseSubSubjectCard
                        key={`${course.id}-${subItem.id || idx}`}
                        subItem={subItem}
                        index={idx}
                        onClick={() => {
                          setIsQuestionBankActive(false);
                          setIsProSectionActive(false);
                          setSelectedCourseDetail(course);
                          setSelectedPrepSubject(course.title || course.name || "Course");
                          setSelectedPrepSubSubject(subItem);
                          setSelectedLevel3Topic(null);
                          setPreviousScreen("courses");
                          setCurrentScreen("prep-sub-detail");
                          if (soundEnabled) quizAudio.playClick();
                        }}
                      />
                    ))}

                    <CourseSubSubjectCard
                      subItem={{
                        id: "all-courses-weekly-model-test",
                        name: "সাপ্তাহিক মডেল টেস্ট",
                        sub: "সকল পরীক্ষার্থীর জন্য উন্মুক্ত",
                        bannerTitle: "সাপ্তাহিক",
                        bannerSubtitle: "মডেল টেস্ট",
                        icon: "Calendar",
                        badgeText: "Free",
                        badgeColor: "green",
                        bgColor: "orange",
                      }}
                      index={allSubCourses.length}
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                        setPreviousScreen("courses");
                        setCurrentScreen("daily-quick-test");
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })()}

          {/* ========================================================= */}
          {/* PREPARATION HUB ALL SUBJECTS SCREEN                        */}
          {/* ========================================================= */}
          {currentScreen === "prep-all-subjects" && (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-10 text-left">
              
              <div className="pt-1 pb-1">
                <h3 className="font-black text-base sm:text-lg text-slate-900 tracking-tight">
                  {isProSectionActive ? "অন্যান্য ফিচার" : "বিষয়সমূহ সিলেক্ট করুন (Select Subject)"}
                </h3>
                <p className="text-xs font-extrabold text-slate-400">
                  {isProSectionActive ? "আপনার প্রস্তুতির সহায়ক ফিচারসমূহ" : "নিচের যেকোনো বিষয় সিলেক্ট করে কুইজ ও প্রশ্নপত্র প্র্যাকটিস করুন"}
                </p>
              </div>

              {/* Subjects / Pro Features Grid - Apple UI Cards */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3 items-stretch">
                {(isProSectionActive ? allProSectionData : allPrepSubjectsData)
                .filter((s: any) => s.name.toLowerCase().includes(prepSubjectSearchQuery.toLowerCase()) || (s.bnName && s.bnName.includes(prepSubjectSearchQuery)))
                .map((subject, idx) => {
                  const SubIcon = subject.icon || BookOpen;
                  return (
                    <div 
                      key={idx}
                      onClick={() => {
                        if (soundEnabled) quizAudio.playClick();
                        if (isProSectionActive) {
                          if (subject.id === "feature-age-checker") {
                            setPreviousScreen("prep-all-subjects");
                            setCurrentScreen("age-checker");
                            return;
                          }
                          if (subject.id === "feature-lecture-sheet") {
                            if (!(isLoggedIn && isSubscriptionActive(activeSubscription))) {
                              setShowLectureSheetProModal(true);
                              return;
                            }
                            setLectureSheetHeaderTitle(null);
                            setPreviousScreen("prep-all-subjects");
                            setCurrentScreen("lecture-sheets");
                            return;
                          }
                          if (subject.id === "feature-pdf-section") {
                            if (!(isLoggedIn && isSubscriptionActive(activeSubscription))) {
                              setShowLectureSheetProModal(true);
                              return;
                            }
                            setLectureSheetHeaderTitle(null);
                            setPreviousScreen("prep-all-subjects");
                            setCurrentScreen("pdf-section");
                            return;
                          }
                          showShareToast(`${subject.name} — Coming Soon!`, "info");
                          return;
                        }
                        if (!requireWelcomeLogin()) return;
                        setSelectedCourseDetail(null);
                        setIsQuestionBankActive(false);
                        setSelectedPrepSubject(subject.name);
                        setPreviousScreen("prep-all-subjects");
                        setCurrentScreen("prep-sub");
                      }}
                      className="h-full bg-white border border-slate-100 hover:border-[#FF6A00]/40 rounded-2xl pl-1.5 pr-2 min-[360px]:pl-2 min-[360px]:pr-2.5 sm:pl-2.5 sm:pr-3.5 py-2.5 min-[360px]:py-3 sm:py-3.5 flex flex-row items-center gap-1.5 min-[360px]:gap-1.5 sm:gap-2 shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-95 group text-left min-w-0"
                    >
                      <div className={`w-7 h-7 min-[360px]:w-7.5 min-[360px]:h-7.5 sm:w-8.5 sm:h-8.5 ${subject.bg} ${subject.text} rounded-lg min-[360px]:rounded-xl flex items-center justify-center shrink-0 self-center`}>
                        <SubIcon className="w-4 h-4 min-[360px]:w-4.5 min-[360px]:h-4.5 sm:w-5 sm:h-5 stroke-[2.2px]" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[13px] min-[360px]:text-[13.5px] min-[380px]:text-sm sm:text-base font-semibold text-[#334155] tracking-[0.01em] block line-clamp-2 break-words leading-tight sm:leading-snug group-hover:text-[#FF6A00] transition-colors min-w-0">
                          {subject.name}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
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
            isLoggedIn && isSubscriptionActive(activeSubscription) ? (
              <LectureSheetsView
                mode={currentScreen === "pdf-section" ? "pdf-section" : "lecture-sheets"}
                onClickSound={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
                onTitleChange={setLectureSheetHeaderTitle}
                backHandlerRef={lectureSheetBackRef}
              />
            ) : (
              <div className="px-4 py-10 sm:py-14 flex items-center justify-center">
                <div className="max-w-sm w-full bg-white border border-orange-200/80 rounded-2xl p-6 text-center shadow-sm space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF1E6] text-[#FF6A00] flex items-center justify-center">
                    <Crown className="w-7 h-7 stroke-[2.2]" />
                  </div>
                  <p className="text-[15px] sm:text-base font-bold text-slate-800 leading-relaxed">
                    লেকচার শিট ও PDF দেখতে যে কোনো একটি প্যাকেজ কিনুন।
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      if (soundEnabled) quizAudio.playClick();
                      setPreviousScreen("home");
                      setCurrentScreen("packages");
                    }}
                    className="w-full h-11 rounded-xl bg-[#FF6A00] hover:bg-[#EA580C] active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
                  >
                    <Crown className="w-4 h-4 stroke-[2.3]" />
                    <span>প্যাকেজ কিনুন</span>
                  </button>
                </div>
              </div>
            )
          )}

          {/* ========================================================= */}
          {/* DEDICATED CV MAKER SCREEN (Moved from Pro Feature)         */}
          {/* ========================================================= */}
          {currentScreen === "cv-maker" && (
            <div className="px-1.5 sm:px-2.5 pt-1 sm:pt-1.5 pb-10 animate-fade-in text-left space-y-2.5 sm:space-y-3">
              <CvMakerView
                initialName={
                  profileName && profileName !== "Guest User"
                    ? profileName
                    : currentUser?.full_name || ""
                }
                initialEmail={
                  currentUser?.email ||
                  (profileEmail && profileEmail !== "guest@jobmaster.com" ? profileEmail : "")
                }
                soundEnabled={soundEnabled}
                quizAudio={quizAudio}
              />
            </div>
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
                    let subSubjectsList: { id?: string; name: string; sub: string; questions: Question[]; subCategories2?: any[] }[] = [];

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
                            <div className="bg-white border border-orange-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                              <div className="w-12 h-12 bg-orange-50 text-[#FF6A00] rounded-2xl flex items-center justify-center mx-auto">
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
                                    className="bg-white border-[1.5px] border-orange-300/85 hover:border-[#FF6A00] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(255,106,0,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(255,106,0,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                                  >
                                    <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#FF6A00] transition-colors">
                                      <MathRenderer content={paper.title} />
                                    </h4>

                                    <div className="flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap">
                                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                        <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-orange-300/90 bg-orange-50/70 text-[#FF6A00] text-[11px] sm:text-xs font-black whitespace-nowrap">
                                          <Clock className="w-3 h-3 shrink-0" />
                                          <span>{toBanglaDigits(durationMins)} মিনিট</span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                          <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                                        </span>
                                      </div>

                                      {displayDate && (
                                        <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-500 min-w-0">
                                          <Calendar className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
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
                                            <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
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
                          <div className="bg-white border border-orange-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                            <div className="w-12 h-12 bg-orange-50 text-[#FF6A00] rounded-2xl flex items-center justify-center mx-auto">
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
                                className="bg-white border-[1.5px] border-orange-300/85 hover:border-[#FF6A00] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(255,106,0,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(255,106,0,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                              >
                                <div className="space-y-1">
                                  <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#FF6A00] transition-colors">
                                    <MathRenderer content={paper.title} />
                                  </h4>
                                  {paper.topic && paper.topic.trim() !== "" && (
                                    <p className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-snug">
                                      <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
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
                                      className="px-3 py-1.5 bg-[#FF6A00] hover:bg-orange-600 text-white rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer shadow-xs"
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
                      const validSubKeys = new Set<string>(
                        [
                          (sub.id || "").trim().toLowerCase(),
                          (sub.name || "").trim().toLowerCase(),
                          ...((sub.subCategories2 || []).flatMap((s2: any) => [
                            (s2.id || "").trim().toLowerCase(),
                            (s2.name || "").trim().toLowerCase()
                          ]))
                        ].filter(Boolean)
                      );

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
                          className="bg-white border border-slate-100 hover:border-[#FF6A00]/40 rounded-[2rem] p-4.5 shadow-xs cursor-pointer hover:shadow-md transition-all active:scale-[0.98] group space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center shrink-0 shadow-2xs group-hover:bg-[#FF6A00] group-hover:text-white transition-colors">
                                <BookOpen className="w-5.5 h-5.5 stroke-[2.2px]" />
                              </div>
                              <div className="text-left space-y-0.5 truncate">
                                <h5 className="text-base sm:text-lg font-black text-slate-800 leading-snug group-hover:text-[#FF6A00] transition-colors truncate">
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
                              <div className="w-8 h-8 rounded-full bg-slate-50 group-hover:bg-orange-50 group-hover:text-[#FF6A00] flex items-center justify-center text-slate-400 transition-colors">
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
              <div className="w-full bg-gradient-to-r from-[#FF6A00] via-[#FF5A00] to-[#E54800] rounded-xl sm:rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-center text-center shadow-sm shadow-orange-500/20">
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
                          ? "bg-[#FF6A00] text-white shadow-xs"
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

                const targetSub = (selectedPrepSubSubject.name || "").trim().toLowerCase();
                const targetSubId = (selectedPrepSubSubject.id || "").trim().toLowerCase();
                const validSubKeys = new Set<string>(
                  [
                    targetSub,
                    targetSubId,
                    ...((selectedPrepSubSubject.subCategories2 || []).flatMap((s2: any) => [
                      (s2.id || "").trim().toLowerCase(),
                      (s2.name || "").trim().toLowerCase()
                    ]))
                  ].filter(Boolean)
                );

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
                    const pTopic = (paper.topic || "").toLowerCase();
                    const pTitle = (paper.title || "").toLowerCase();
                    return (
                      effectiveSub === normTopic ||
                      pTopic.includes(normTopic) ||
                      pTitle.includes(normTopic)
                    );
                  }

                  return true;
                });

                if (isQbSubView) {
                  const qbSubSorted = sortQuestionBankPapers(subPapers);
                  if (qbSubSorted.length === 0) {
                    return (
                      <div className="bg-white border border-orange-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-orange-50 text-[#FF6A00] rounded-2xl flex items-center justify-center mx-auto">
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
                            className="bg-white border-[1.5px] border-orange-300/85 hover:border-[#FF6A00] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(255,106,0,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(255,106,0,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                          >
                            {/* Top Row: Title */}
                            <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#FF6A00] transition-colors">
                              <MathRenderer content={paper.title} />
                            </h4>

                            {/* Middle Row: Duration, Question Count, and Month Year on one single line */}
                            <div className="flex items-center justify-between gap-1.5 sm:gap-2 flex-nowrap">
                              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-orange-300/90 bg-orange-50/70 text-[#FF6A00] text-[11px] sm:text-xs font-black whitespace-nowrap">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span>{toBanglaDigits(durationMins)} মিনিট</span>
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-emerald-300/90 bg-emerald-50/70 text-emerald-700 text-[11px] sm:text-xs font-black whitespace-nowrap">
                                  <span>{toBanglaDigits(qCount)}টি প্রশ্ন</span>
                                </span>
                              </div>

                              {displayDate && (
                                <div className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-slate-500 min-w-0">
                                  <Calendar className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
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
                                      <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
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
                      <div className="bg-white border border-orange-100 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                        <div className="w-12 h-12 bg-orange-50 text-[#FF6A00] rounded-2xl flex items-center justify-center mx-auto">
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
                            className="bg-white border-[1.5px] border-orange-300/85 hover:border-[#FF6A00] rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-5 shadow-[0_6px_18px_-4px_rgba(15,23,42,0.1),0_2px_6px_-1px_rgba(255,106,0,0.08)] hover:shadow-[0_10px_24px_-4px_rgba(255,106,0,0.18)] transition-all cursor-pointer group space-y-3 text-left"
                          >
                            <div className="space-y-1">
                              <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug group-hover:text-[#FF6A00] transition-colors">
                                <MathRenderer content={paper.title} />
                              </h4>
                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] sm:text-xs font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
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
                                  className="px-3 py-1.5 bg-[#FF6A00] hover:bg-orange-600 text-white rounded-xl text-[11px] sm:text-xs font-black transition-all active:scale-95 cursor-pointer shadow-xs"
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
            const totalCardCount = subSubjectsList.length + (showWeeklyModelTestCard ? 1 : 0);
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
                <h3 className="font-extrabold text-[15px] sm:text-lg text-[#FF6A00] tracking-tight">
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
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in">
              <div className="space-y-1">
                <h3 className="font-extrabold text-lg text-slate-900 tracking-tight">Daily routine</h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Plan your exam success checklist</p>
              </div>

              {/* Progress HUD Ring */}
              <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-[2rem] p-5 shadow-sm flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[9px] font-bold tracking-widest text-orange-400 uppercase">TODAY'S PROGRESS</span>
                  <h4 className="text-xl font-black">{routinePercentage}% Completed</h4>
                  <p className="text-[10px] text-slate-300 font-medium">
                    {completedRoutineCount} of {routineTasks.length} tasks finished
                  </p>
                </div>

                <div className="w-14 h-14 rounded-full border-4 border-slate-700 border-t-orange-500 flex items-center justify-center font-mono font-black text-sm text-orange-400">
                  {completedRoutineCount}/{routineTasks.length}
                </div>
              </div>

              {/* Add Custom Routine Task form */}
              <form onSubmit={handleAddRoutine} className="bg-white border border-slate-100 rounded-[1.5rem] p-4 shadow-sm space-y-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Add custom preparation task</span>
                
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="যেমন: ১০টি গণিত সমাধান করব..."
                    value={newRoutineText}
                    onChange={(e) => setNewRoutineText(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs focus:outline-none focus:border-orange-500/40"
                  />
                  <select 
                    value={newRoutineCategory} 
                    onChange={(e) => setNewRoutineCategory(e.target.value)}
                    className="px-2.5 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-[10px] font-bold text-slate-600 focus:outline-none"
                  >
                    <option value="GK">GK</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Bangla">Bangla</option>
                    <option value="English">English</option>
                    <option value="Primary">Primary</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2.5 bg-[#FF6A00] text-white font-extrabold text-[10px] rounded-xl tracking-wider uppercase hover:bg-orange-600 transition-colors flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add to study routine
                </button>
              </form>

              {/* Routine Checklist List */}
              <div className="space-y-2.5">
                {routineTasks.map((task) => (
                  <div 
                    key={task.id}
                    className={`bg-white border rounded-[1.5rem] p-4 flex items-center justify-between transition-all shadow-sm ${
                      task.completed ? "border-green-100 bg-green-50/10 opacity-75" : "border-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-3 flex-1 pr-4">
                      <button 
                        type="button"
                        onClick={() => handleToggleRoutine(task.id)}
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                          task.completed 
                            ? "bg-green-500 border-green-500 text-white" 
                            : "border-slate-300 hover:border-orange-500 bg-white"
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5 stroke-[3.5px]" />}
                      </button>

                      <div className="space-y-0.5">
                        <span className="text-[8px] font-extrabold text-[#FF6A00] bg-orange-50 px-2 py-0.5 rounded uppercase">
                          {task.category}
                        </span>
                        <p className={`text-xs font-semibold leading-relaxed ${task.completed ? "line-through text-slate-400" : "text-slate-700"}`}>
                          {task.title}
                        </p>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleDeleteRoutine(task.id)}
                      className="p-1 text-slate-300 hover:text-red-500 active:scale-90 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

            </div>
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
                    <ClipboardList className="w-4 h-4 text-orange-500" />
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
                          <div className="w-10 h-10 bg-[#FFF1E6] rounded-xl flex items-center justify-center text-orange-600 shrink-0">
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
                      <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600 shrink-0">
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
                        className="px-2.5 py-1 bg-slate-50 hover:bg-orange-50 border border-slate-200 text-slate-600 hover:text-orange-600 rounded-lg active:scale-90 transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                        title="শেয়ার করুন"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </button>
                      <button 
                        onClick={() => startQuizFlow("General Quiz Game", "Daily Challenge", QUIZ_QUESTIONS)}
                        className="p-2 hover:bg-orange-50 text-orange-600 rounded-lg active:scale-90 transition-all cursor-pointer"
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-orange-200 text-[#FF6A00] hover:bg-orange-50 text-xs font-extrabold cursor-pointer shadow-2xs transition-colors"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>তালিকায় ফিরে যান</span>
                        </button>
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {(detailCatNames.length > 0 ? detailCatNames : ["নিয়োগ বিজ্ঞপ্তি"]).map((cName) => (
                            <span
                              key={cName}
                              className="text-[11px] font-black text-[#FF6A00] bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200"
                            >
                              {cName}
                            </span>
                          ))}
                          <span
                            className={`text-[11px] font-black text-white px-2.5 py-1 rounded-lg ${
                              fileType === "image" ? "bg-indigo-600" : "bg-[#FF6A00]"
                            }`}
                          >
                            {fileType === "image" ? "IMAGE" : "PDF"}
                          </span>
                        </div>
                      </div>

                      <div className="bg-white border border-orange-100 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3.5">
                        <div className="space-y-1.5">
                          <h3 className="font-black text-base sm:text-lg text-slate-900 leading-snug">
                            {activeDetailPost.title}
                          </h3>
                          {activeDetailPost.organization && (
                            <p className="text-xs sm:text-sm font-bold text-[#FF6A00] flex items-center gap-1.5">
                              <Building2 className="w-4 h-4 shrink-0" />
                              <span>{activeDetailPost.organization}</span>
                            </p>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-orange-50/60 border border-orange-100 rounded-xl p-3 text-xs font-bold">
                          {(() => {
                            const detailDeadlineStatus = getCircularDeadlineStatus(activeDetailPost.deadline);
                            return (
                              <div className="text-slate-700 flex items-center gap-1.5">
                                <Clock
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    detailDeadlineStatus.status === "expired_grace"
                                      ? "text-rose-600"
                                      : "text-[#FF6A00]"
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
                              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF6A00] hover:bg-[#E05E00] text-white text-xs sm:text-sm font-black shadow-md shadow-orange-500/20 active:scale-[0.98] transition-all"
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
                                  ? "bg-[#FF6A00] hover:bg-[#E05E00] text-white"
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
                          <div className="bg-slate-50 border border-orange-200 rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2.5 animate-fade-in">
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <span className="text-[10px] font-black text-[#FF6A00] block">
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
                                  : "bg-white hover:bg-orange-50 text-[#FF6A00] border-orange-200 shadow-2xs"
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
                        <div className="bg-white border border-orange-100 rounded-2xl p-3 sm:p-4 shadow-xs space-y-2.5">
                          <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100">
                            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-800">
                              {fileType === "image" ? (
                                <ImageIcon className="w-4 h-4 text-[#FF6A00]" />
                              ) : (
                                <FileText className="w-4 h-4 text-[#FF6A00]" />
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
                                className="text-[11px] font-extrabold text-[#FF6A00] hover:underline flex items-center gap-1"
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
                        <div className="bg-white border border-orange-100 rounded-2xl p-4 sm:p-5 shadow-xs">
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
                        className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none shadow-2xs"
                      />
                    </div>

                    {/* Circular Posts List matching reference card format & JobMaster #FF6A00 theme */}
                    {isCircularPostsLoading && visiblePosts.length === 0 ? (
                      <div className="space-y-2.5">
                        {[1, 2, 3].map((sk) => (
                          <div
                            key={sk}
                            className="bg-white border border-orange-100 rounded-2xl p-3.5 shadow-xs flex items-center gap-3 animate-pulse"
                          >
                            <div className="w-[54px] h-[62px] rounded-xl bg-slate-100 shrink-0" />
                            <div className="flex-1 space-y-2">
                              <div className="h-3.5 bg-orange-100/70 rounded w-28" />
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
                        <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF6A00] flex items-center justify-center mx-auto">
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
                                triggerCircularPostInterstitialWithCooldown();
                                setSelectedCircularPost(post);
                                setJobCircularPosts((prev) =>
                                  prev.map((p) => (p.id === post.id ? { ...p, views: (p.views || 0) + 1 } : p))
                                );
                                incrementJobCircularViewCount(post.id);
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className="w-full text-left bg-white border border-orange-100 hover:border-[#FF6A00]/60 rounded-2xl p-3 sm:p-3.5 shadow-xs flex items-center gap-3 transition-colors cursor-pointer"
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
                                    isImage ? "bg-indigo-600" : "bg-[#FF6A00]"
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
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50 border border-orange-200/80 text-[#FF6A00] text-[10.5px] sm:text-[11px] font-black leading-tight shrink-0">
                                    <span>পদ সংখ্যাঃ</span>
                                    <span className="text-black font-black">{post.vacancies || "বিজ্ঞপ্তি অনুযায়ী"}</span>
                                  </span>
                                  {post.organization && (
                                    <p className="text-[12px] sm:text-[13px] font-bold text-[#FF6A00] leading-snug truncate min-w-0">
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
                                    <p className="text-[11px] sm:text-xs font-bold text-[#9A3412] leading-snug truncate">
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
          {currentScreen === "notice" && (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12 text-left">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 bg-orange-50 border border-orange-100 rounded-2xl flex items-center justify-center text-[#FF6A00] shrink-0">
                    <Bell className="w-5 h-5 stroke-[2.2px]" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-800">
                      Notice & Notifications
                    </h3>
                    <p className="text-xs font-semibold text-slate-400">
                      সকল নোটিশ, নোটিফিকেশন ও গুরুত্বপূর্ণ আপডেট
                    </p>
                  </div>
                </div>
              </div>

              {/* List of Notices */}
              <div className="space-y-3 pt-1">
                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-orange-200 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-[#FF6A00] bg-orange-50 px-2.5 py-0.5 rounded-full uppercase border border-orange-200">
                      {"\uD83D\uDD14"} স্পেশাল আপডেট
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">আজ, ১০:৩০ AM</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                    বিসিএস প্রিলিমিনারি ৪৫তম ও ৪৬তম স্পেশাল মডেল টেস্ট যুক্ত করা হয়েছে!
                  </h4>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    সকল চাকরি প্রত্যাশীদের সুবিধার্থে বিসিএস ক্যাডার পরীক্ষার সিলেবাস ভিত্তিক সম্পূর্ণ নতুন বিষয়ভিত্তিক মক টেস্ট এবং ব্যাখ্যাসহ উত্তরপত্র যুক্ত করা হয়েছে। এখনই প্রস্তুতি নিন।
                  </p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-blue-200 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase border border-blue-200">
                      {"\uD83C\uDFC6"} ফল প্রকাশ
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">গতকাল, ৮:০০ PM</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                    সাপ্তাহিক লাইভ কুইজ প্রতিযোগিতার মেধা তালিকা ও ফল প্রকাশ
                  </h4>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    গতকালের লাইভ কুইজ প্রতিযোগিতায় অংশগ্রহণকারী সকল পরীক্ষার্থীর মেধা তালিকা এবং সঠিক উত্তরপত্র ‘Result’ ট্যাবে আপডেট করা হয়েছে।
                  </p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-purple-200 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-purple-600 bg-purple-50 px-2.5 py-0.5 rounded-full uppercase border border-purple-200">
                      {"\uD83D\uDCC5"} রুটিন আপডেট
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">২৫ জুলাই, ২০২৬</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                    ব্যাংক নিয়োগ ও শিক্ষক নিবন্ধন মক টেস্ট সময়সূচী
                  </h4>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    প্রতিদিনের লাইভ কুইজ সকাল ৯:০০ টা থেকে শুরু হয়ে রাত ১১:০০ টা পর্যন্ত চালু থাকে। আপনার পছন্দের বিষয় নির্বাচন করে অংশ নিন।
                  </p>
                </div>

                <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-2.5 hover:border-green-200 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black text-green-600 bg-green-50 px-2.5 py-0.5 rounded-full uppercase border border-green-200">
                      ✨ নতুন ফিচার
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">২০ জুলাই, ২০২৬</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                    ডেইলি রুটিন ট্র্যাকার ও বিষয়ভিত্তিক পরীক্ষা মডিউল
                  </h4>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    পড়ার অভ্যাস বজায় রাখতে এবং নিয়মিত মূল্যায়ন করতে হোম স্ক্রিনের 'Routine' এবং 'Preparation Hub' অপশন ব্যবহার করুন।
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 6. SCREEN: PROFILE / STUDENT DATA (Apple UI Style)         */}
          {/* ========================================================= */}
          {currentScreen === "profile" && (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12 text-left">
              
              {/* Avatar identity card (Horizontal Left-to-Right layout, clean white card) */}
              <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs flex items-center gap-4">
                {/* Avatar image container (Left side) — custom uploads disabled */}
                <div className="relative shrink-0">
                  <div
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-full ring-2 ring-orange-100/80 p-0.5 shadow-2xs overflow-hidden bg-slate-100 flex items-center justify-center"
                  >
                    {profileAvatarUrl ? (
                      <img
                        src={profileAvatarUrl}
                        alt={profileName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                        <svg className="w-9 h-9 sm:w-11 sm:h-11 fill-current" viewBox="0 0 24 24">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* User details (Right side) */}
                <div className="space-y-1 min-w-0 flex-1 text-left">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight truncate">
                      {profileName}
                    </h3>
                    {isLoggedIn && isSubscriptionActive(activeSubscription) && (
                      <ProVerifiedBadge size="md" />
                    )}
                  </div>

                  <p className="text-xs font-semibold text-slate-500 truncate leading-tight">
                    {profileEmail}
                  </p>

                  <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                    {!isLoggedIn ? (
                      <span className="bg-slate-100 text-slate-600 font-black text-[9px] sm:text-[10px] tracking-wide px-2.5 py-0.5 rounded-full border border-slate-200/80 shadow-2xs shrink-0">
                        Guest User
                      </span>
                    ) : isSubscriptionActive(activeSubscription) ? (
                      <span className="bg-emerald-100 text-emerald-700 font-black text-[9px] sm:text-[10px] tracking-wide px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-2xs shrink-0 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Pro Member
                      </span>
                    ) : (
                      <span className="bg-slate-100 text-slate-600 font-black text-[9px] sm:text-[10px] tracking-wide px-2.5 py-0.5 rounded-full border border-slate-200/80 shadow-2xs shrink-0">
                        Free Member
                      </span>
                    )}
                    {isLoggedIn && (profileId || currentUser?.student_id) && (
                      <span className="text-[11px] font-extrabold text-slate-400 truncate">
                        Student Id: {profileId || currentUser?.student_id}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* My Package Banner Card (replaces previous 3 stat cards) */}
              {(() => {
                const hasActivePkg = isSubscriptionActive(activeSubscription) && Boolean(activeSubscription);
                const openPackagesFromProfile = () => {
                  if (soundEnabled) quizAudio.playClick();
                  setPreviousScreen("profile");
                  setCurrentScreen("packages");
                };
                return (
                  <div className="pt-1 space-y-1.5">
                    <h3 className="font-black text-sm sm:text-[15px] text-slate-800 tracking-tight px-1 flex items-center gap-1.5">
                      <Crown className="w-4 h-4 text-[#FF6A00] stroke-[2.3]" />
                      <span>আমার প্যাকেজ</span>
                    </h3>
                    <div
                      onClick={openPackagesFromProfile}
                      className="w-full bg-gradient-to-r from-[#FF6A00] via-[#FF5A00] to-[#E54800] rounded-xl sm:rounded-2xl px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center justify-between gap-2.5 shadow-sm shadow-orange-500/20 cursor-pointer active:scale-[0.99] transition-all"
                    >
                      <div className="min-w-0 text-left space-y-0.5">
                        <p className="text-white font-semibold text-[12px] min-[380px]:text-[13px] sm:text-sm leading-snug">
                          {hasActivePkg
                            ? `আপনি ${activeSubscription!.packageTitle} প্যাকেজে আছেন`
                            : "আপনার কোন প্যাকেজ কেনা নেই"}
                        </p>
                        {hasActivePkg && activeSubscription?.expiresAt && (
                          <p className="text-white/85 font-medium text-[10px] sm:text-[11px] leading-tight">
                            মেয়াদ: {formatSubscriptionDateBn(activeSubscription.expiresAt)}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPackagesFromProfile();
                        }}
                        className="bg-[#1A93FF] hover:bg-[#0D82EB] text-white font-semibold text-xs sm:text-[13px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl shrink-0 transition-colors active:scale-95 cursor-pointer whitespace-nowrap shadow-xs"
                      >
                        প্যাকেজ দেখুন
                      </button>
                    </div>
                  </div>
                );
              })()}

              {/* Dashboard Stats & Performance Card */}
              <ProfileDashboardStats stats={userQuestionStats} />

              {/* PERSONAL INFORMATION Section (Ref Pic 1) */}
              <div className="space-y-2 pt-1">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider pl-1">
                  PERSONAL INFORMATION
                </h4>
                <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl shadow-2xs divide-y divide-slate-100 overflow-hidden">
                  {/* Edit Profile */}
                  <button
                    onClick={() => {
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
                    className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF6A00] flex items-center justify-center shrink-0">
                        <User className="w-4.5 h-4.5 stroke-[2.2]" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#FF6A00] transition-colors truncate">
                        Edit Profile
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#FF6A00] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  {/* Change Password */}
                  <button
                    onClick={() => {
                      setIsChangePasswordOpen(true);
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                        <Lock className="w-4.5 h-4.5 stroke-[2.2]" />
                      </div>
                      <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#FF6A00] transition-colors truncate">
                        Change Password
                      </span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#FF6A00] group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>

                  {/* Log Out / Log In */}
                  {isLoggedIn ? (
                    <button
                      onClick={() => {
                        promptSignOut();
                      }}
                      className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-rose-50 transition-colors group cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                          <LogOut className="w-4.5 h-4.5 stroke-[2.2]" />
                        </div>
                        <span className="text-xs sm:text-sm font-extrabold text-rose-600 group-hover:text-rose-700 transition-colors truncate">
                          লগ আউট (Sign Out)
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-rose-300 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  ) : (
                    <button
                      onClick={() => openAuthScreen("signin")}
                      className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-orange-50 transition-colors group cursor-pointer text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#FF6A00] flex items-center justify-center shrink-0">
                          <LogIn className="w-4.5 h-4.5 stroke-[2.2]" />
                        </div>
                        <span className="text-xs sm:text-sm font-extrabold text-[#FF6A00] group-hover:text-orange-700 transition-colors truncate">
                          Sign In / Sign Up
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-orange-300 group-hover:text-[#FF6A00] group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* ========================================================= */}
          {/* 7. SCREEN: PACKAGES (Manual Mobile Banking Payment Flow)  */}
          {/* ========================================================= */}
          {currentScreen === "packages" && (
            <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12">
              {/* Header Banner (Theme Color Gradient Card) */}
              <div className="bg-gradient-to-r from-[#FF7A1A] via-[#FF6A00] to-[#E5460B] text-white rounded-2xl px-4 sm:px-5 py-3.5 sm:py-4 shadow-md shadow-orange-500/20 flex items-center justify-center gap-2">
                <Tag className="w-5 h-5 sm:w-6 sm:h-6 text-white shrink-0" />
                <h2 className="text-[15.5px] min-[390px]:text-[17px] sm:text-xl font-extrabold tracking-tight leading-snug text-center">
                  মাসিক ও বাৎসরিক প্যাকেজ প্রাইস
                </h2>
              </div>

              {/* My Package Status Text (No heading or background color, centered) */}
              {(() => {
                const hasActivePkg = isSubscriptionActive(activeSubscription) && Boolean(activeSubscription);
                return (
                  <div className="w-full px-3 py-1 flex flex-col items-center justify-center text-center space-y-0.5">
                    <p className="text-slate-900 font-bold text-[13px] min-[380px]:text-sm sm:text-[15px] leading-snug text-center">
                      {hasActivePkg
                        ? `আপনি ${activeSubscription!.packageTitle} প্যাকেজে আছেন`
                        : "আপনার কোন প্যাকেজ কেনা নেই"}
                    </p>
                    {hasActivePkg && activeSubscription?.expiresAt && (
                      <p className="text-slate-600 font-semibold text-[11px] sm:text-xs leading-tight text-center">
                        মেয়াদ: {formatSubscriptionDateBn(activeSubscription.expiresAt)}
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* Email Registration Reminder if guest or missing valid email */}
              {(!isLoggedIn || !isValidRegisteredEmail(currentUser?.email)) && (
                <div className="bg-orange-50/80 border border-orange-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <Mail className="w-4 h-4 text-[#FF6A00] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-extrabold text-slate-800">
                        প্যাকেজ কিনতে ইমেইল রেজিস্ট্রেশন আবশ্যক
                      </p>
                      <p className="text-[11px] font-medium text-slate-600">
                        অ্যাড-ফ্রি সাবস্ক্রিপশন সংরক্ষণ করতে ইমেইল দিয়ে অ্যাকাউন্ট তৈরি বা লগইন করুন।
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAuthScreen("signup")}
                    className="shrink-0 px-3 py-1.5 bg-[#FF6A00] hover:bg-[#E55B00] text-white text-[11px] font-black rounded-xl transition-all active:scale-95 cursor-pointer"
                  >
                    রেজিস্টার / লগইন
                  </button>
                </div>
              )}

              {/* Section 1: All Access Packages */}
              <div className="space-y-3.5">
                {packagesList
                  .filter((p) => (p.category || "all") !== "course" && p.active !== false)
                  .sort((a, b) => (a.order || 0) - (b.order || 0))
                  .map((pkg) => {
                    const isCurrentActivePkg =
                      isSubscriptionActive(activeSubscription) && activeSubscription?.packageId === pkg.id;
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => {
                          openPackagePurchaseModal(pkg);
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className={`bg-white ${
                          isCurrentActivePkg ? "border-emerald-400 ring-2 ring-emerald-500/20" : "border-slate-200/80"
                        } border rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_16px_rgba(15,23,42,0.09)] transition-all active:scale-[0.99] cursor-pointer space-y-2 relative group`}
                      >
                        {/* Row 1: Title + Optional Badges + Share Icon */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap min-w-0">
                            <h4 className="font-extrabold text-[17px] sm:text-[18px] text-slate-900 leading-snug">
                              {pkg.title}
                            </h4>
                            {pkg.badge && (
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0 ${
                                pkg.badge === "NEW"
                                  ? "bg-[#FF6A00] text-white"
                                  : "bg-amber-100 text-amber-800 border border-amber-200/80"
                              }`}>
                                {pkg.badge}
                              </span>
                            )}
                            {isCurrentActivePkg && (
                              <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShareLink({
                                view: "package",
                                id: pkg.id,
                                title: `JobMaster - ${pkg.title}`,
                                text: `JobMaster এর ${pkg.title} প্যাকেজ সাবস্ক্রাইব করে সকল পরীক্ষার আনলিমিটেড ও অ্যাড-ফ্রি এক্সেস পান!`
                              });
                            }}
                            className="p-1.5 bg-slate-50 hover:bg-orange-50 border border-slate-200/80 text-slate-500 hover:text-[#FF6A00] rounded-lg transition-all active:scale-90 cursor-pointer shrink-0"
                            title="প্যাকেজ লিংক শেয়ার করুন"
                            aria-label="প্যাকেজ লিংক শেয়ার করুন"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Row 2: Description */}
                        <p className="text-[13px] sm:text-sm font-normal text-slate-600 leading-relaxed">
                          {pkg.desc}
                        </p>

                        {/* Row 3: Prices (Left) + CTA Button (Right) */}
                        <div className="flex items-center justify-between gap-3 pt-2">
                          <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                            {pkg.oldPrice && (
                              <span className="text-[14px] sm:text-[15px] font-medium text-slate-500 line-through">
                                {pkg.oldPrice}
                              </span>
                            )}
                            <span className="text-[19px] sm:text-[21px] font-bold text-[#0284C7] tracking-tight">
                              {pkg.price}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openPackagePurchaseModal(pkg);
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="shrink-0 bg-[#FF6A00] hover:bg-[#E55B00] text-white font-bold text-[13px] sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl shadow-[0_3px_10px_rgba(255,106,0,0.28)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                          >
                            প্যাকেজ কিনুন
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>

              {/* Section 2: Course Based (কোর্সভিত্তিক) */}
              {packagesList.some((p) => p.category === "course" && p.active !== false) && (
                <div className="space-y-3.5 pt-2">
                  <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pl-1">
                    কোর্সভিত্তিক
                  </h4>

                  {packagesList
                    .filter((p) => p.category === "course" && p.active !== false)
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((pkg) => {
                      const isCurrentActivePkg =
                        isSubscriptionActive(activeSubscription) && activeSubscription?.packageId === pkg.id;
                      return (
                        <div
                          key={pkg.id}
                          onClick={() => {
                            openPackagePurchaseModal(pkg);
                            if (soundEnabled) quizAudio.playClick();
                          }}
                          className={`bg-white ${
                            isCurrentActivePkg ? "border-emerald-400 ring-2 ring-emerald-500/20" : "border-slate-200/80"
                          } border rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_16px_rgba(15,23,42,0.09)] transition-all active:scale-[0.99] cursor-pointer space-y-2 relative group`}
                        >
                          {/* Row 1: Title + Optional Badges + Share Icon */}
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <h4 className="font-extrabold text-[17px] sm:text-[18px] text-slate-900 leading-snug">
                                {pkg.title}
                              </h4>
                              {pkg.badge && (
                                <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200/80 shrink-0">
                                  {pkg.badge}
                                </span>
                              )}
                              {isCurrentActivePkg && (
                                <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                                  ACTIVE
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleShareLink({
                                  view: "package",
                                  id: pkg.id,
                                  title: `JobMaster - ${pkg.title}`,
                                  text: `JobMaster এর ${pkg.title} প্যাকেজ সাবস্ক্রাইব করে সকল পরীক্ষার আনলিমিটেড ও অ্যাড-ফ্রি এক্সেস পান!`
                                });
                              }}
                              className="p-1.5 bg-slate-50 hover:bg-orange-50 border border-slate-200/80 text-slate-500 hover:text-[#FF6A00] rounded-lg transition-all active:scale-90 cursor-pointer shrink-0"
                              title="প্যাকেজ লিংক শেয়ার করুন"
                              aria-label="প্যাকেজ লিংক শেয়ার করুন"
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Row 2: Description */}
                          <p className="text-[13px] sm:text-sm font-normal text-slate-600 leading-relaxed">
                            {pkg.desc}
                          </p>

                          {/* Row 3: Prices (Left) + CTA Button (Right) */}
                          <div className="flex items-center justify-between gap-3 pt-2">
                            <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                              {pkg.oldPrice && (
                                <span className="text-[14px] sm:text-[15px] font-medium text-slate-500 line-through">
                                  {pkg.oldPrice}
                                </span>
                              )}
                              <span className="text-[19px] sm:text-[21px] font-bold text-[#0284C7] tracking-tight">
                                {pkg.price}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openPackagePurchaseModal(pkg);
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className="shrink-0 bg-[#FF6A00] hover:bg-[#E55B00] text-white font-bold text-[13px] sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl shadow-[0_3px_10px_rgba(255,106,0,0.28)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                            >
                              প্যাকেজ কিনুন
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}

              {/* Manual Payment Methods Info Card */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 sm:p-4 text-center space-y-2.5 sm:space-y-3">
                <div className="grid grid-cols-3 items-center gap-2 sm:gap-4 w-full max-w-md mx-auto">
                  <div className="h-8 min-[380px]:h-9 sm:h-10 w-full flex items-center justify-center overflow-hidden">
                    <img
                      src="/assets/aistudio/bkash-logo_c340bcfb.webp"
                      alt="bKash"
                      className="h-full w-auto object-contain scale-[2.05]"
                    />
                  </div>
                  <div className="h-8 min-[380px]:h-9 sm:h-10 w-full flex items-center justify-center overflow-hidden">
                    <img
                      src="/assets/aistudio/nagad-logo_4aa87540.webp"
                      alt="Nagad"
                      className="h-full w-auto object-contain scale-[2.15]"
                    />
                  </div>
                  <div className="h-8 min-[380px]:h-9 sm:h-10 w-full flex items-center justify-center overflow-hidden">
                    <img
                      src="/assets/aistudio/rocket-logo_43fb5b48.webp"
                      alt="Rocket"
                      className="h-full w-auto object-contain scale-[1.55]"
                    />
                  </div>
                </div>
                <p className="text-[11px] font-medium text-slate-600 leading-relaxed max-w-sm mx-auto">
                  বিকাশ, নগদ অথবা রকেটের মাধ্যমে পেমেন্ট করে আপনার নাম্বার জমা দিলে অ্যাডমিন যাচাই করে আপনার প্যাকেজ ও অ্যাড-ফ্রি মেম্বারশিপ সক্রিয় করে দেবেন।
                </p>
              </div>
            </div>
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
              { name: "বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলি", key: "gk", icon: "\uD83D\uDDFA️", color: "text-orange-500 bg-orange-50" },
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
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 rounded-2xl pl-10 pr-10 py-3 text-xs sm:text-sm font-bold text-slate-800 transition-all outline-none"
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
                            ? "bg-[#FF6A00] text-white shadow-md shadow-orange-500/20"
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
                  <div className="bg-orange-50/60 border border-orange-100 rounded-3xl p-4 space-y-2.5">
                    <span className="text-[10px] font-black text-[#FF6A00] uppercase tracking-wider block">{"\uD83D\uDD25"} জনপ্রিয় বিষয়গুলো খুঁজুন</span>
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
                          className="bg-white hover:bg-orange-100 border border-orange-200/60 text-slate-700 hover:text-[#FF6A00] px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer"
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
                            className="bg-white border border-slate-200 hover:border-orange-300 rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-3 group"
                          >
                            <div className="space-y-1">
                              <span className="text-[9px] font-black uppercase text-[#FF6A00] bg-orange-50 px-2 py-0.5 rounded">
                                {paper.course.toUpperCase()} • {paper.examType}
                              </span>
                              <h5 className="font-extrabold text-xs sm:text-sm text-slate-800 group-hover:text-[#FF6A00] transition-colors leading-snug">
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
                                      <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
                                    </span>
                                  </>
                                )}
                              </div>
                              <span className="text-[11px] text-[#FF6A00] font-black flex items-center gap-1 group-hover:translate-x-1 transition-transform shrink-0">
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
                                  <span className="font-black text-[#FF6A00] mr-1.5">{idx + 1}.</span>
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
          <div className="bg-gradient-to-r from-[#FF6A00] to-[#FF4E00] p-5 pt-8 text-white flex flex-col gap-3 relative shrink-0">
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
                    <span className="inline-block text-[8px] font-black w-max px-1.5 py-0.5 rounded bg-white text-[#FF4E00] shadow-xs">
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
                  ? "bg-orange-50 text-[#FF6A00] font-black" 
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-home"
            >
              <HomeIcon className={`w-6 h-6 ${currentScreen === "home" ? "text-[#FF6A00]" : "text-slate-500"}`} />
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
                  ? "bg-orange-50 text-[#FF6A00] font-black" 
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-profile"
            >
              <CircleUser className={`w-6 h-6 ${currentScreen === "profile" ? "text-[#FF6A00]" : "text-slate-500"}`} />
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
                  ? "bg-orange-50 text-[#FF6A00] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-leaderboard"
            >
              <Trophy className={`w-6 h-6 ${currentScreen === "rankings" ? "text-[#FF6A00]" : "text-slate-500"}`} />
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
                  ? "bg-orange-50 text-[#FF6A00] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg`}
              id="drawer-item-package"
            >
              <Tag className={`w-6 h-6 ${currentScreen === "packages" ? "text-[#FF6A00]" : "text-slate-500"}`} />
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
                  ? "bg-orange-50 text-[#FF6A00] font-black"
                  : "text-slate-800 hover:bg-slate-100 font-extrabold"
              } text-base sm:text-lg cursor-pointer`}
              id="drawer-item-contact"
            >
              <HelpCircle className={`w-6 h-6 ${currentScreen === "contact" ? "text-[#FF6A00]" : "text-slate-500"}`} />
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
                isLoggedIn ? "text-red-600 hover:bg-red-50" : "text-[#FF6A00] hover:bg-orange-50"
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
                  <LogIn className="w-6 h-6 text-[#FF6A00]" />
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
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 hover:text-[#FF6A00] transition-colors py-1.5 px-2.5 rounded-xl hover:bg-orange-50 border border-slate-200/90 bg-white shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                id="drawer-footer-privacy-link"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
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
                className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-slate-700 hover:text-[#FF6A00] transition-colors py-1.5 px-2.5 rounded-xl hover:bg-orange-50 border border-slate-200/90 bg-white shadow-xs cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
                id="drawer-footer-terms-link"
              >
                <FileText className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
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
                    <div className="border-2 border-orange-500 bg-orange-50/10 rounded-xl p-2.5 flex items-center justify-between relative overflow-hidden">
                      <div className="absolute top-0 right-0 bg-orange-500 text-white text-[7px] font-extrabold px-1.5 py-0.5 rounded-bl-lg uppercase tracking-wider">Pop</div>
                      <div>
                        <h4 className="text-[11px] font-black text-slate-800">BCS Premium Pro</h4>
                        <p className="text-[9px] text-orange-600 font-bold mt-0.5">৳৫০০ / Year • Full Exam Sync</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          alert("Thank you for choosing BCS Premium Pro! Subscriptions are simulated in the preview environment.");
                          setActiveDrawerModal("none");
                        }}
                        className="text-[9px] font-black text-white bg-orange-500 hover:bg-orange-600 px-2.5 py-1 rounded-lg shadow-sm transition-all active:scale-95"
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
                      <div className="w-10 h-13 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center text-white shrink-0 shadow">
                        <BookOpen className="w-4 h-4 text-white/90" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-[11px] font-black text-slate-800 truncate">BCS MCQ Booster 2026</h4>
                        <p className="text-[8px] text-slate-400 font-bold mt-0.5">Author: Job Master Panel</p>
                        <p className="text-[11px] font-black text-orange-500 mt-0.5">৳২৫০</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Book order placed successfully!")}
                        className="text-[8px] font-black text-white bg-orange-500 px-2 py-1 rounded-md active:scale-95"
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
                        <p className="text-[11px] font-black text-orange-500 mt-0.5">৳১৮০</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => alert("Book order placed successfully!")}
                        className="text-[8px] font-black text-white bg-orange-500 px-2 py-1 rounded-md active:scale-95"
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
                          ? "border-[#FF6A00] bg-orange-50/10 text-[#FF6A00]" 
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
                          ? "border-[#FF6A00] bg-orange-50/10 text-[#FF6A00]" 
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
                        {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-orange-500" /> : <VolumeX className="w-3.5 h-3.5 text-slate-400" />}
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
                        className={`w-9 h-5 rounded-full p-0.5 transition-colors ${soundEnabled ? "bg-[#FF6A00]" : "bg-slate-300"}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${soundEnabled ? "translate-x-4" : "translate-x-0"}`} />
                      </button>
                    </div>

                    {/* Daily Reminders Toggle */}
                    <div className="flex items-center justify-between p-2 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-2">
                        <Bell className="w-3.5 h-3.5 text-orange-500" />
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
                      <span className="text-[8px] font-black text-[#FF6A00] bg-orange-50 px-1.5 py-0.5 rounded-full">Installed</span>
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
                        className="text-[8px] font-black text-white bg-orange-500 px-2 py-1 rounded-md active:scale-95"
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
          className="md:hidden fixed bottom-0 left-0 right-0 w-full bg-[#FFF5ED] border-t-2 border-[#FF6A00]/30 flex justify-around items-center pt-1.5 pb-[clamp(0.35rem,env(safe-area-inset-bottom),0.85rem)] shadow-[0_-6px_20px_rgba(255,106,0,0.08)] z-50 transition-all duration-300 select-none"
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
                currentScreen === "home" ? "text-[#FF6A00]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "home" ? "text-[#FF6A00]" : "text-slate-500"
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
                currentScreen === "rankings" ? "text-[#FF6A00]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "rankings" ? "text-[#FF6A00]" : "text-slate-500"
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
                currentScreen === "packages" ? "text-[#FF6A00]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "packages" ? "text-[#FF6A00]" : "text-slate-500"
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
                currentScreen === "profile" ? "text-[#FF6A00]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                currentScreen === "profile" ? "text-[#FF6A00]" : "text-slate-500"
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
                drawerOpen ? "text-[#FF6A00]" : "text-slate-400"
              }`} 
            />
            <span 
              className={`text-[9px] mt-1 font-bold transition-colors ${
                drawerOpen ? "text-[#FF6A00]" : "text-slate-500"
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

        {/* Exit Confirmation Modal Popup */}
        {showQuitConfirmModal && (
          <div className="fixed inset-0 z-[200] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center shadow-2xl space-y-4 border border-slate-100">
              <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6 stroke-[2.5px]" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-extrabold text-base text-slate-800">
                  {takingExamModal ? "পরীক্ষা থেকে বের হতে চান?" : "কুইজ থেকে বের হতে চান?"}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  {takingExamModal
                    ? "আপনি কি নিশ্চিত যে পরীক্ষাটি বাতিল করতে চান? আপনার অগ্রগতি сохранিত নাও হতে পারে।"
                    : `আপনি এখন বের হয়ে গেলে এ পর্যন্ত দেওয়া আপনার উত্তরগুলোর (${submittedCount}/${questions.length}) ওপর ভিত্তি করে ফলাফল দেখানো হবে।`}
                </p>
              </div>
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={() => {
                    setShowQuitConfirmModal(false);
                    setPendingNavigation(null);
                  }}
                  className="flex-1 py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer active:scale-95"
                >
                  {takingExamModal ? "পরীক্ষায় থাকুন" : "থাকুন (Continue)"}
                </button>
                <button
                  onClick={() => {
                    setShowQuitConfirmModal(false);
                    setPendingNavigation(null);
                    setDrawerOpen(false);
                    if (takingExamModal) {
                      setTakingExamModal(null);
                      setExamSubmitted(false);
                      try { window.history.back(); } catch (e) {}
                    } else {
                      finishQuizEarly();
                    }
                  }}
                  className="flex-1 py-3 px-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-red-500/20 cursor-pointer active:scale-95"
                >
                  {takingExamModal ? "পরীক্ষা বাতিল" : "বের হন (Exit)"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Generic Quick Tool Placeholder Modal */}
        {quickToolModal && (
          <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white border border-slate-200 rounded-[2rem] max-w-sm w-full p-6 shadow-2xl space-y-4 relative">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{quickToolModal.icon}</span>
                  <h3 className="font-extrabold text-slate-900 text-base">{quickToolModal.name}</h3>
                </div>
                <button 
                  onClick={() => setQuickToolModal(null)}
                  className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {quickToolModal.name.toLowerCase().includes("syllabus") || quickToolModal.name.toLowerCase().includes("সিলেবাস") ? (
                <div className="max-h-[60vh] overflow-y-auto space-y-3 py-2 pr-1">
                  {(() => {
                    let subList: any[] = [];
                    if (selectedCourseDetail?.subSubjects?.length > 0) {
                      subList = selectedCourseDetail.subSubjects;
                    } else if (selectedPrepSubject) {
                      const matchObj: any = allPrepSubjectsData.find((s: any) => 
                        s.name.toLowerCase() === selectedPrepSubject.toLowerCase() || 
                        (s.bnName && s.bnName.toLowerCase() === selectedPrepSubject.toLowerCase())
                      );
                      if (matchObj && matchObj.subSubjects) {
                        subList = matchObj.subSubjects;
                      }
                    }

                    if (subList.length === 0) {
                      return (
                        <div className="py-6 text-center text-slate-400 text-xs font-bold">
                          এই বিষয়ের কোনো নির্দিষ্ট সিলেবাস সেট করা নেই।
                        </div>
                      );
                    }

                    return subList.map((sub: any, sIdx: number) => (
                      <div key={sIdx} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2 text-left">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-orange-100 text-[#FF6A00] font-extrabold text-[11px] flex items-center justify-center shrink-0">
                            #{sIdx + 1}
                          </span>
                          <div>
                            <h5 className="text-xs sm:text-sm font-black text-slate-800">{sub.name}</h5>
                            {sub.sub && <p className="text-[10px] font-bold text-slate-400">{sub.sub}</p>}
                          </div>
                        </div>

                        {sub.subCategories2 && sub.subCategories2.length > 0 && (
                          <div className="pt-2 border-t border-slate-200/60 flex flex-wrap gap-1">
                            {sub.subCategories2.map((s2: any, s2Idx: number) => (
                              <span key={s2Idx} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200/70">
                                {"\uD83D\uDD39"} {s2.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ));
                  })()}
                </div>
              ) : (
                <div className="py-8 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 mx-auto flex items-center justify-center text-xl text-slate-400">
                    {quickToolModal.icon}
                  </div>
                  <p className="text-xs font-bold text-slate-500">
                    কোন তথ্য পাওয়া যায়নি। শীঘ্রই আপডেট করা হবে।
                  </p>
                </div>
              )}

              <button
                onClick={() => setQuickToolModal(null)}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* QUICK TOOLS ARCHIVE MODAL (আর্কাইভকৃত প্রশ্নপত্র)          */}
        {/* ========================================================= */}
        {archiveModalOpen && (
          <div className="fixed inset-0 z-[110] bg-slate-50 overflow-y-auto animate-fade-in text-left">
            {/* Top Header */}
            <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-2.5">
                <button 
                  onClick={() => setArchiveModalOpen(false)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer active:scale-95"
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
                </button>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight flex items-center gap-1.5">
                    <span className="text-lg">{"\uD83D\uDCC2"}</span>
                    <span>আর্কাইভড মডেল টেস্ট (Archive)</span>
                  </h2>
                  <p className="text-[10px] font-bold text-slate-400">পূর্বের অনুষ্ঠিত সকল প্রশ্নপত্র</p>
                </div>
              </div>

              <button 
                onClick={() => setArchiveModalOpen(false)}
                className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-full transition-all cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[2.5px]" />
              </button>
            </header>

            {/* Body Content */}
            <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5 pb-24">
              {/* Informational Banner */}
              <div className="bg-purple-50 border border-purple-200/80 rounded-2xl p-4 text-xs font-semibold text-purple-900 flex items-start gap-3 shadow-2xs">
                <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center text-purple-700 shrink-0 font-black">
                  {"\uD83D\uDCC2"}
                </div>
                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-sm text-purple-950">মডেল টেস্ট আর্কাইভ সেন্টার</h4>
                  <p className="text-purple-800 text-xs">
                    এখানে পূর্বের অনুষ্ঠিত সাপ্তাহিক, ডেইলি ও বিষয়ভিত্তিক সকল মডেল টেস্ট সংরক্ষিত আছে। যেকোনো সময় সিলেক্ট করে অনুশীলন করতে পারবেন।
                  </p>
                </div>
              </div>

              {/* Filter Controls: Course & Exam Category */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3.5 shadow-2xs">
                {/* Course Filter Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                    <Filter className="w-4 h-4 text-[#FF6A00]" />
                    <span>কোর্স ফিল্টার করুন:</span>
                  </label>
                  <select
                    value={archiveFilterCourse}
                    onChange={(e) => setArchiveFilterCourse(e.target.value)}
                    className="bg-slate-50 border border-slate-200 text-slate-800 text-xs font-extrabold rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-[#FF6A00] cursor-pointer"
                  >
                    <option value="all">{"\uD83C\uDF10"} সকল কোর্স (All Courses)</option>
                    {allCoursesData.map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.name || c.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Category Filter Tabs */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-extrabold text-slate-500 block">পরীক্ষার ধরন (Exam Section):</span>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                    {[
                      { id: "all", label: "সকল" },
                      { id: "daily", label: "⚡ ডেইলি" },
                      { id: "weekly", label: "\uD83D\uDCC5 সাপ্তাহিক" },
                      { id: "subject", label: "\uD83D\uDCDA বিষয়ভিত্তিক" },
                    ].map((tab) => {
                      const isActive = archiveFilterCategory === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setArchiveFilterCategory(tab.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold shrink-0 transition-all cursor-pointer ${
                            isActive
                              ? "bg-purple-600 text-white shadow-sm"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Archived Exam Cards List */}
              {(() => {
                const archivedPapers = examPapers.filter(p => {
                  // 0. Exclude Question Bank & Preparation Hub papers strictly
                  if (isQuestionBankPaper(p) || isPrepHubPaper(p)) return false;

                  // 1. Must be calculated as Archive status (or manually marked Archive)
                  const currentStatus = getExamStatus(p);
                  if (currentStatus !== "Archive") return false;

                  // 2. Strict Course / Subject filter
                  if (archiveFilterCourse !== "all") {
                    const targetLow = archiveFilterCourse.trim().toLowerCase();
                    const pCourse = (p.course || "").trim().toLowerCase();
                    if (!pCourse || pCourse === "all_courses" || pCourse === "all") return false;
                    const matchedCourse = allCoursesData.find(
                      (c: any) =>
                        c.id?.toLowerCase() === targetLow ||
                        c.name?.toLowerCase() === targetLow ||
                        c.title?.toLowerCase() === targetLow
                    );
                    const matchedPrep = allPrepSubjectsData.find(
                      (s: any) =>
                        s.id?.toLowerCase() === targetLow ||
                        s.name?.toLowerCase() === targetLow ||
                        (s.bnName && s.bnName.toLowerCase() === targetLow)
                    );
                    const validFilterKeys = new Set<string>(
                      [
                        targetLow,
                        matchedCourse?.id?.toLowerCase(),
                        matchedCourse?.name?.toLowerCase(),
                        matchedCourse?.title?.toLowerCase(),
                        (matchedPrep as any)?.id?.toLowerCase(),
                        matchedPrep?.name?.toLowerCase(),
                        (matchedPrep as any)?.bnName?.toLowerCase()
                      ].filter(Boolean) as string[]
                    );
                    if (!validFilterKeys.has(pCourse)) return false;
                  }

                  // 3. Category filter
                  if (archiveFilterCategory !== "all") {
                    if (p.examType !== archiveFilterCategory) return false;
                  }

                  return true;
                });

                if (archivedPapers.length === 0) {
                  return (
                    <div className="bg-white border border-slate-200/80 rounded-[2rem] p-8 text-center space-y-3 shadow-2xs">
                      <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto text-xl font-black">
                        {"\uD83D\uDCC2"}
                      </div>
                      <h3 className="text-sm font-black text-slate-800">কোনো আর্কাইভড মডেল টেস্ট পাওয়া যায়নি</h3>
                      <p className="text-xs font-bold text-slate-400 max-w-sm mx-auto">
                        এই ফিল্টারে বর্তমানে কোনো প্রশ্নপত্র আর্কাইভ করা নেই। পরীক্ষার সময় শেষ হলে তা স্বয়ংক্রিয়ভাবে এখানে চলে আসবে এবং যেকোনো সময় এক্সাম/রি-এক্সাম দেওয়া যাবে।
                      </p>
                    </div>
                  );
                }

                const typeBadgeMap: Record<string, string> = {
                  daily: "⚡ ডেইলি কুইক টেস্ট",
                  weekly: "\uD83D\uDCC5 সাপ্তাহিক মডেল টেস্ট",
                  subject: "\uD83D\uDCDA বিষয়ভিত্তিক",
                  special: "\uD83E\uDE7A BCS Health Quiz"
                };

                return (
                  <div className="space-y-4">
                    <div className="text-xs font-extrabold text-slate-500 pl-1 flex items-center justify-between">
                      <span>মোট আর্কাইভড প্রশ্নপত্র ({archivedPapers.length} টি)</span>
                    </div>

                    {archivedPapers.map((paper) => {
                      const totalSec = paper.totalDurationSeconds || (paper.questions?.length || 10) * 36;
                      const durationMins = Math.floor(totalSec / 60);

                      return (
                        <div key={paper.id} className="bg-white border border-slate-200/80 rounded-[2rem] p-5 shadow-2xs space-y-3.5 hover:border-purple-300 transition-all">
                          {/* Card Top Row */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-[11px] font-extrabold text-slate-500">
                              {"\uD83D\uDCC5"} {paper.examDate || "Archive"}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className="bg-purple-100 text-purple-700 font-extrabold text-[10px] px-2.5 py-0.5 rounded-full uppercase">
                                {typeBadgeMap[paper.examType] || paper.examType}
                              </span>
                              <span className="bg-slate-100 text-slate-600 font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase">
                                {"\uD83D\uDCC2"} ARCHIVED
                              </span>
                            </div>
                          </div>

                          {/* Title, Specs & Topic */}
                          <div className="space-y-1">
                            <h4 className="text-sm font-black text-slate-800 leading-snug">
                              {paper.title}
                            </h4>
                            <div className="text-xs font-bold text-slate-500 flex items-center gap-2 flex-wrap">
                              <span>কোর্স: <strong className="text-slate-800 uppercase">{paper.course}</strong></span>
                              <span>•</span>
                              <span>প্রশ্ন: {paper.questionCount || paper.questions?.length || 10} টি</span>
                              <span>•</span>
                              <span>সময়: {durationMins} মিনিট</span>
                              {paper.topic && paper.topic.trim() !== "" && (
                                <>
                                  <span>•</span>
                                  <span className="text-slate-600 font-semibold">
                                    <span className="font-extrabold text-[#FF6A00]">টপিক:</span> {paper.topic}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Action Buttons */}
                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <button
                              onClick={() => {
                                setArchiveModalOpen(false);
                                handleOpenTakeExam(paper);
                              }}
                              className="bg-purple-600 hover:bg-purple-700 text-white font-black text-xs py-3 rounded-2xl active:scale-95 transition-all shadow-md shadow-purple-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <span>{"\uD83D\uDCDD"} অনুশীলন করুন</span>
                            </button>

                            <button
                              onClick={() => {
                                setArchiveModalOpen(false);
                                handleOpenViewPaper(paper);
                              }}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-3 rounded-2xl active:scale-95 transition-all shadow-md shadow-emerald-500/10 cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <span>{"\uD83D\uDCC4"} প্রশ্নপত্র দেখুন</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </main>
          </div>
        )}

        {/* ========================================================= */}
        {/* VIEW QUESTION PAPER MODAL ("প্রশ্নপত্র")                      */}
        {/* ========================================================= */}
        {viewingPaperModal && (
          <div className="fixed inset-0 z-[110] bg-slate-50 overflow-y-auto animate-fade-in text-left">
            {/* Top Header */}
            <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shadow-2xs">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setViewingPaperModal(null)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                  title="ফিরে যান"
                >
                  <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
                </button>
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 bg-[#FF6A00] text-white font-black text-xs rounded-lg flex items-center justify-center">
                    LM
                  </span>
                  <h2 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                    Live <span className="text-[#FF6A00]">MCQ</span> • প্রশ্নপত্র
                  </h2>
                </div>
              </div>

              {/* Subject filter dropdown */}
              <div className="flex items-center gap-2">
                <select
                  value={paperFilterSubject}
                  onChange={(e) => setPaperFilterSubject(e.target.value)}
                  className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-extrabold rounded-xl px-3 py-2 focus:outline-none focus:border-[#FF6A00] cursor-pointer"
                >
                  <option value="All">সকল বিষয়</option>
                  {Array.from(new Set(viewingPaperModal.questions.map(q => q.subject).filter(Boolean))).map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </header>

            {/* Paper Content */}
            <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6 pb-20">
              {/* Title Banner */}
              <div className="bg-white border border-orange-100/90 rounded-[2rem] p-5 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-black uppercase text-[#FF6A00] bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200/70">
                    {isQuestionBankPaper(viewingPaperModal)
                      ? `প্রশ্ন ব্যাংক${viewingPaperModal.subSubject ? ` • ${viewingPaperModal.subSubject}` : ""}`
                      : isPrepHubPaper(viewingPaperModal)
                      ? `প্রিপারেশন হাব${viewingPaperModal.subSubject ? ` • ${viewingPaperModal.subSubject}` : ""}`
                      : `${viewingPaperModal.course.toUpperCase()} • ${viewingPaperModal.examType}`}
                  </span>
                  {!isPrepHubPaper(viewingPaperModal) && viewingPaperModal.examDate && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-[#FF6A00]" />
                      <span>{viewingPaperModal.examDate}</span>
                    </span>
                  )}
                </div>
                <h1 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  {viewingPaperModal.title}
                </h1>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs font-extrabold text-slate-500">
                    মোট প্রশ্ন: {toBanglaDigits(viewingPaperModal.questions.length)} টি | সময়: {toBanglaDigits(Math.max(1, Math.round((viewingPaperModal.totalDurationSeconds || viewingPaperModal.questions.length * 36) / 60)))} মিনিট
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const paperToTake = viewingPaperModal;
                      setViewingPaperModal(null);
                      handleOpenTakeExam(paperToTake);
                    }}
                    className="px-4 py-2 bg-[#FF6A00] hover:bg-orange-600 text-white rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 shadow-sm shadow-orange-500/20"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>এই প্রশ্নপত্রে পরীক্ষা দিন</span>
                  </button>
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {viewingPaperModal.questions
                  .filter(q => {
                    const qSub = q.subject || (q as any).subjectName;
                    return paperFilterSubject === "All" || qSub === paperFilterSubject;
                  })
                  .map((q, idx) => {
                    const isAnswerRevealed = revealedAnswers[idx];
                    const isExpRevealed = revealedExplanations[idx];
                    const isFav = bookmarkedQuestions[idx];
                    const qSubject = q.subject || (q as any).subjectName;
                    const qText = q.question || (q as any).questionText || (q as any).question_text || "";
                    const rawCorrectIdx =
                      q.correctIndex !== undefined && q.correctIndex !== null
                        ? Number(q.correctIndex)
                        : (q as any).correctOptionIndex !== undefined && (q as any).correctOptionIndex !== null
                        ? Number((q as any).correctOptionIndex)
                        : 0;
                    const correctIdx = isNaN(rawCorrectIdx) ? 0 : rawCorrectIdx;
                    const optionLetters = ["ক", "খ", "গ", "ঘ"];

                    return (
                      <div key={idx} className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5">
                        {/* Question header */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm sm:text-base font-black text-slate-800 leading-relaxed flex items-start gap-1.5">
                              <span className="text-[#FF6A00] shrink-0">{idx + 1})</span>
                              <span className="min-w-0 flex-1"><MathRenderer content={qText} /></span>
                            </h3>
                            <QuestionMedia media={(q as any).questionImage || (q as any).question_image} variant="question" />
                          </div>
                          {qSubject && (
                            <span className="text-[9px] font-extrabold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md shrink-0">
                              {qSubject}
                            </span>
                          )}
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(q.options || []).map((opt, optIdx) => {
                            const isCorrect = optIdx === correctIdx;
                            const showAsCorrect = isAnswerRevealed && isCorrect;
                            const optImg = (q as any).optionImages?.[optIdx] || (q as any).option_images?.[optIdx];

                            return (
                              <div 
                                key={optIdx} 
                                className={`p-2.5 rounded-xl border text-sm font-bold transition-all flex items-start gap-2.5 ${
                                  showAsCorrect 
                                    ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-extrabold" 
                                    : "bg-slate-50 border-slate-200/80 text-slate-700"
                                }`}
                              >
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                                  showAsCorrect ? "bg-emerald-600 text-white" : "bg-white border border-slate-300 text-slate-600"
                                }`}>
                                  {optionLetters[optIdx] || optIdx + 1}
                                </span>
                                <span className="leading-tight flex-1 min-w-0">
                                  {opt && opt.trim() !== "" && <MathRenderer content={opt} />}
                                  <QuestionMedia media={optImg} variant="option" alt={`অপশন ${optionLetters[optIdx] || optIdx + 1}`} />
                                </span>
                                {showAsCorrect && <Check className="w-4 h-4 text-emerald-600 ml-auto shrink-0 mt-0.5" />}
                              </div>
                            );
                          })}
                        </div>

                        {/* Bottom Control Bar for each question */}
                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setRevealedAnswers(prev => ({ ...prev, [idx]: !prev[idx] }))}
                              className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                                isAnswerRevealed 
                                  ? "bg-emerald-100 text-emerald-700" 
                                  : "bg-purple-50 text-purple-700 hover:bg-purple-100"
                              }`}
                            >
                              {isAnswerRevealed ? "উত্তর লুকান" : "উত্তর দেখুন"}
                            </button>

                            <button
                              onClick={() => setRevealedExplanations(prev => ({ ...prev, [idx]: !prev[idx] }))}
                              className={`px-3 py-1.5 rounded-xl font-extrabold text-xs transition-all cursor-pointer ${
                                isExpRevealed 
                                  ? "bg-amber-100 text-amber-800" 
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {isExpRevealed ? "ব্যাখ্যা লুকান" : "ব্যাখ্যা দেখুন"}
                            </button>
                          </div>

                          <div className="flex items-center gap-2 text-slate-400">
                            <button
                              onClick={() => {
                                setBookmarkedQuestions(prev => ({ ...prev, [idx]: !prev[idx] }));
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                                isFav ? "text-rose-500 bg-rose-50" : "hover:text-slate-600"
                              }`}
                            >
                              <Bookmark className="w-4 h-4 fill-current" />
                            </button>

                            <button
                              onClick={() => {
                                if ('speechSynthesis' in window) {
                                  const utterance = new SpeechSynthesisUtterance(qText);
                                  utterance.lang = 'bn-BD';
                                  window.speechSynthesis.speak(utterance);
                                }
                              }}
                              className="p-1.5 rounded-lg hover:text-slate-600 transition-all cursor-pointer"
                              title="শুনুন"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Correct Answer Box (Only when "উত্তর দেখুন" is active) */}
                        {isAnswerRevealed && (
                          <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl text-xs text-emerald-950 font-bold space-y-1 animate-fade-in">
                            <div className="font-extrabold text-emerald-800 flex items-start gap-1.5">
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <div className="flex-1 min-w-0">
                                সঠিক উত্তর: {optionLetters[correctIdx] || correctIdx + 1}.{" "}
                                {q.options?.[correctIdx] && <MathRenderer content={q.options[correctIdx] || ""} />}
                                <QuestionMedia media={(q as any).optionImages?.[correctIdx] || (q as any).option_images?.[correctIdx]} variant="option" />
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Explanation Box (Only when "ব্যাখ্যা দেখুন" is active) */}
                        {isExpRevealed && (
                          <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-950 font-semibold space-y-1 animate-fade-in">
                            <div className="font-extrabold text-amber-800">{"\uD83D\uDCCC"} ব্যাখ্যা ও রেফারেন্স:</div>
                            {q.explanation || (q as any).explanationImage || (q as any).explanation_image ? (
                              <div>
                                {q.explanation && <MathRenderer content={q.explanation} />}
                                <QuestionMedia media={(q as any).explanationImage || (q as any).explanation_image} variant="explanation" alt="ব্যাখ্যার চিত্র" />
                              </div>
                            ) : (
                              <p className="text-slate-500 italic text-[11px]">
                                এই প্রশ্নের জন্য কোনো অতিরিক্ত ব্যাখ্যা সংরক্ষিত নেই।
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </main>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAKE EXAM MODAL ("পরীক্ষা দিন")                            */}
        {/* ========================================================= */}
        {takingExamModal && (
          <div className="fixed inset-0 z-[110] bg-slate-50 overflow-y-auto animate-fade-in text-left">
            {/* Sticky Top Bar (Matching Image 3) */}
            <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExamQuestionsDrawerOpen(!examQuestionsDrawerOpen)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
                >
                  <Menu className="w-4 h-4" />
                  <span className="hidden sm:inline">All Questions</span>
                </button>

                <button 
                  onClick={() => {
                    setShowQuitConfirmModal(true);
                  }}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Timer Countdown Display */}
              <div className="flex items-center gap-2 bg-orange-50 border border-orange-200/80 px-3 py-1.5 rounded-xl">
                <Timer className="w-4 h-4 text-[#FF6A00] animate-pulse" />
                <span className="font-black text-xs sm:text-sm text-slate-800 tracking-wider">
                  {Math.floor(examTimer / 60).toString().padStart(2, '0')}:{(examTimer % 60).toString().padStart(2, '0')}
                </span>
              </div>

              {/* Submit Button */}
              <button
                onClick={() => setShowExamSubmitConfirmModal(true)}
                className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs px-4 py-2 rounded-xl transition-all shadow-md shadow-orange-500/20 cursor-pointer active:scale-95"
              >
                Submit
              </button>
            </header>

            {/* Yellow Alert Notice (Image 3) */}
            {showExamNoticeAlert && (
              <div className="bg-amber-100 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs font-bold flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>{"\uD83D\uDD14"} প্রতি প্রশ্নের মান ১ ও ভুল উত্তরের জন্য ০.৫০ কাটা যাবে।</span>
                </div>
                <button onClick={() => setShowExamNoticeAlert(false)} className="text-amber-800 hover:text-amber-950 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Questions List */}
            <main className="max-w-3xl mx-auto p-4 sm:p-6 space-y-4 pb-28">
              {takingExamModal.questions.map((q, qIdx) => {
                const optionLetters = ["ক", "খ", "গ", "ঘ"];
                const selectedOpt = examUserAnswers[qIdx];

                return (
                  <div key={qIdx} className="bg-white border border-slate-200/80 rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3 text-left">
                    {/* Real Question Text with Answered / Not Answered status on top-right */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm sm:text-base font-black text-slate-800 leading-relaxed flex items-start gap-1.5">
                          <span className="text-[#FF6A00] shrink-0 font-extrabold">{qIdx + 1}.</span>
                          <span className="min-w-0 flex-1 break-words"><MathRenderer content={q.question} /></span>
                        </h3>
                        <QuestionMedia media={(q as any).questionImage || (q as any).question_image} variant="question" />
                      </div>

                      <div className="shrink-0 pt-0.5">
                        {selectedOpt !== undefined ? (
                          <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/90 px-2.5 py-1 rounded-full text-[10px] font-black tracking-tight shadow-2xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            Answered
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-full text-[10px] font-black tracking-tight">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                            Not Answered
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Choices */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => {
                        const isChoiceSelected = selectedOpt === oIdx;
                        const optImg = (q as any).optionImages?.[oIdx] || (q as any).option_images?.[oIdx];

                        return (
                          <div
                            key={oIdx}
                            onClick={() => handleOptionSelectExam(qIdx, oIdx)}
                            className={`p-3 rounded-xl border text-sm font-bold transition-all cursor-pointer flex items-start gap-2.5 ${
                              isChoiceSelected
                                ? "bg-sky-100 border-2 border-sky-400 text-sky-950 font-black shadow-2xs"
                                : "bg-slate-50 border-slate-200/80 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                              isChoiceSelected ? "bg-sky-500 text-white" : "bg-white border border-slate-300 text-slate-600"
                            }`}>
                              {optionLetters[oIdx] || oIdx + 1}
                            </span>
                            <span className="leading-tight flex-1 min-w-0">
                              {opt && opt.trim() !== "" && <MathRenderer content={opt} />}
                              <QuestionMedia media={optImg} variant="option" alt={`অপশন ${optionLetters[oIdx] || oIdx + 1}`} />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </main>

            {/* Bottom Floating Bar */}
            <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 p-3 flex items-center justify-between px-6 shadow-lg">
              <span className="text-xs font-black text-slate-600">
                Answered: <strong className="text-[#FF6A00]">{Object.keys(examUserAnswers).length}</strong> / {takingExamModal.questions.length}
              </span>

              <button
                onClick={() => setShowExamSubmitConfirmModal(true)}
                className="bg-[#FF6A00] hover:bg-orange-600 text-white font-black text-xs px-6 py-2.5 rounded-xl transition-all active:scale-95 shadow-md shadow-orange-500/20 cursor-pointer"
              >
                পরীক্ষা জমা দিন (Submit Exam)
              </button>
            </div>

            {/* Exam Submit Confirmation Popup Modal */}
            {showExamSubmitConfirmModal && (
              <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-white rounded-3xl p-6 max-w-xs w-full text-center shadow-2xl space-y-4 border border-slate-100 relative">
                  <div className="w-12 h-12 bg-orange-100 text-[#FF6A00] rounded-full flex items-center justify-center mx-auto shadow-2xs">
                    <HelpCircle className="w-6 h-6 stroke-[2.5px]" />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-extrabold text-base text-slate-800">
                      পরীক্ষার খাতা জমা দিবেন?
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed font-medium">
                      আপনি কি নিশ্চিত যে আপনার পরীক্ষার খাতা জমা দিবেন? নাকি এখনো পরীক্ষা চালিয়ে যেতে চান?
                    </p>
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 text-xs text-slate-600 font-bold flex justify-around mt-2">
                      <span>উত্তর দিয়েছেন: <strong className="text-[#FF6A00]">{Object.keys(examUserAnswers).length}</strong></span>
                      <span>বাকি: <strong className="text-slate-800">{takingExamModal.questions.length - Object.keys(examUserAnswers).length}</strong></span>
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      onClick={() => setShowExamSubmitConfirmModal(false)}
                      className="flex-1 py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer active:scale-95"
                    >
                      Continue
                    </button>
                    <button
                      onClick={() => {
                        setShowExamSubmitConfirmModal(false);
                        handleFinishExam();
                      }}
                      className="flex-1 py-3 px-3 bg-[#FF6A00] hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl transition-all shadow-md shadow-orange-500/20 cursor-pointer active:scale-95"
                    >
                      Yes
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Result Summary Modal */}
            {examSubmitted && examResultSummary && (
              <div className="fixed inset-0 z-[120] bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
                <div className="bg-white rounded-[2rem] p-6 max-w-sm w-full text-center shadow-2xl space-y-4 border border-slate-100">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto">
                    <Award className="w-7 h-7 stroke-[2.5px]" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-extrabold text-base text-slate-800">
                      পরীক্ষা সফলভাবে সম্পন্ন হয়েছে!
                    </h3>
                    <p className="text-xs font-bold text-slate-400">
                      {takingExamModal.title}
                    </p>
                  </div>

                  {/* Results Grid */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 gap-2 text-xs font-bold text-slate-700">
                    <div>মোট প্রশ্ন: <strong className="text-slate-900">{examResultSummary.totalQuestions}</strong></div>
                    <div>উত্তর প্রদান: <strong className="text-purple-600">{examResultSummary.answeredCount}</strong></div>
                    <div>সঠিক: <strong className="text-emerald-600">{examResultSummary.correctCount}</strong></div>
                    <div>ভুল: <strong className="text-rose-600">{examResultSummary.wrongCount}</strong></div>
                    <div className="col-span-2 pt-2 border-t border-slate-200 flex justify-between text-sm">
                      <span>প্রাপ্ত নম্বর:</span>
                      <span className="font-black text-[#FF6A00]">{examResultSummary.netMarks}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        triggerAndroidInterstitialAd("view_exam_result");
                        const paper = takingExamModal;
                        setViewingAnswerSheetData({
                          paper,
                          summary: examResultSummary,
                          userAnswers: { ...examUserAnswers }
                        });
                        setTakingExamModal(null);
                      }}
                      className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-md shadow-emerald-500/20"
                    >
                      {"\uD83D\uDCC4"} উত্তরপত্র দেখুন
                    </button>
                    <button
                      onClick={() => setTakingExamModal(null)}
                      className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer"
                    >
                      বন্ধ করুন
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Apple UI Package Purchase Modal (Email Required + bKash / Nagad / Rocket Manual Payment) */}
        {selectedPurchasePkg && (
          <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fade-in">
            <div className="bg-white rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 max-w-[96vw] sm:max-w-md w-full text-center shadow-2xl space-y-3.5 border border-slate-100 relative max-h-[92vh] overflow-y-auto my-auto">
              <div className="absolute top-4 right-4 flex items-center gap-1.5">
                <button 
                  onClick={() => {
                    handleShareLink({
                      view: "package",
                      id: selectedPurchasePkg.id,
                      title: `JobMaster - ${selectedPurchasePkg.title}`,
                      text: `JobMaster এর ${selectedPurchasePkg.title} প্যাকেজ সাবস্ক্রাইব করে সকল পরীক্ষার আনলিমিটেড ও অ্যাড-ফ্রি এক্সেস পান!`
                    });
                  }}
                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-orange-50 border border-slate-200 hover:text-[#007AFF] text-slate-600 transition-all active:scale-95 cursor-pointer flex items-center gap-1 text-[11px] font-black"
                  title="শেয়ার করুন"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
                <button 
                  onClick={closePackagePurchaseModal}
                  className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all active:scale-95 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="w-12 h-12 bg-blue-50 text-[#007AFF] rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
                <Tag className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="font-extrabold text-base text-[#1D1D1F] leading-snug">
                  {selectedPurchasePkg.title}
                </h3>
                <div className="flex items-center justify-center gap-2 pt-0.5">
                  <span className="text-xl font-black text-[#007AFF]">
                    {selectedPurchasePkg.price}
                  </span>
                  {selectedPurchasePkg.oldPrice && (
                    <span className="text-xs text-slate-400 font-bold line-through">
                      {selectedPurchasePkg.oldPrice}
                    </span>
                  )}
                </div>
                {!selectedManualMethod && (
                  <p className="text-xs text-slate-500 font-light leading-relaxed pt-0.5">
                    {selectedPurchasePkg.desc}
                  </p>
                )}
              </div>

              {/* Ad-Free Subscription Guarantee */}
              {!selectedManualMethod && (
                <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-2.5 text-left flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <p className="text-[11px] font-bold text-emerald-900 leading-snug">
                    এই প্যাকেজটি কিনলে মেয়াদকালীন সময়ে অ্যাপে কোনো অ্যাড দেখানো হবে না (১০০% Ad-Free)।
                  </p>
                </div>
              )}

              {/* Mandatory Email Registration Gate */}
              {!isLoggedIn || !isValidRegisteredEmail(currentUser?.email) ? (
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-left space-y-2.5">
                  <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs">
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>ইমেইল রেজিস্ট্রেশন প্রয়োজন</span>
                  </div>
                  <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
                    প্যাকেজ কিনতে অবশ্যই ইউজারকে ইমেইল দিয়ে রেজিস্ট্রেশন ও লগইন করতে হবে, যাতে আপনার সাবস্ক্রিপশন ও অ্যাড-ফ্রি সুবিধা স্থায়ীভাবে সংরক্ষিত থাকে।
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleRequireEmailAuthForPackage(selectedPurchasePkg, "signup")}
                      className="flex-1 py-2.5 px-3 bg-[#007AFF] hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
                    >
                      ইমেইল দিয়ে রেজিস্টার করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRequireEmailAuthForPackage(selectedPurchasePkg, "signin")}
                      className="flex-1 py-2.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-extrabold text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
                    >
                      লগইন করুন
                    </button>
                  </div>
                </div>
              ) : manualPaymentSuccessMsg ? (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-2.5 animate-fade-in">
                  <div className="w-11 h-11 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-black text-emerald-900">
                    পেমেন্ট রিকোয়েস্ট জমা হয়েছে!
                  </h4>
                  <p className="text-xs font-semibold text-emerald-800 leading-relaxed">
                    {manualPaymentSuccessMsg}
                  </p>
                  <button
                    type="button"
                    onClick={closePackagePurchaseModal}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
                  >
                    ঠিক আছে
                  </button>
                </div>
              ) : !selectedManualMethod ? (
                <div className="space-y-3">
                  <div className="text-left space-y-2">
                    <p className="text-xs font-black text-slate-800 text-center">
                      পেমেন্ট করার জন্য যেকোনো একটি মাধ্যম বেছে নিন:
                    </p>
                    <div className="space-y-2.5">
                      {/* Row 1: bKash (Full Width) */}
                      {(() => {
                        const info = getManualPaymentMethodInfo("bkash");
                        return (
                          <button
                            type="button"
                            aria-label={info.bn}
                            onClick={() => {
                              setManualPaymentError("");
                              setSelectedManualMethod("bkash");
                              if (soundEnabled) quizAudio.playClick();
                            }}
                            className="w-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#007AFF] rounded-2xl py-3.5 px-4 flex items-center justify-center shadow-2xs hover:shadow-sm active:scale-[0.99] transition-all cursor-pointer"
                          >
                            <div className="h-12 sm:h-14 w-full flex items-center justify-center overflow-hidden">
                              <img
                                src={info.logoPath}
                                alt={info.en}
                                className="h-12 sm:h-14 w-auto object-contain scale-[2.1]"
                              />
                            </div>
                          </button>
                        );
                      })()}

                      {/* Row 2: Nagad & Rocket Side by Side */}
                      <div className="grid grid-cols-2 gap-2.5">
                        {(["nagad", "rocket"] as ManualPaymentMethod[]).map((methodKey) => {
                          const info = getManualPaymentMethodInfo(methodKey);
                          const scaleClass = methodKey === "nagad" ? "scale-[2.2]" : "scale-[1.55]";
                          return (
                            <button
                              key={methodKey}
                              type="button"
                              aria-label={info.bn}
                              onClick={() => {
                                setManualPaymentError("");
                                setSelectedManualMethod(methodKey);
                                if (soundEnabled) quizAudio.playClick();
                              }}
                              className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#007AFF] rounded-2xl py-3.5 px-3 flex items-center justify-center shadow-2xs hover:shadow-sm active:scale-95 transition-all cursor-pointer overflow-hidden"
                            >
                              <div className="h-11 sm:h-12 w-full flex items-center justify-center overflow-hidden">
                                <img
                                  src={info.logoPath}
                                  alt={info.en}
                                  className={`h-11 sm:h-12 w-auto object-contain ${scaleClass}`}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (() => {
                const methodInfo = getManualPaymentMethodInfo(selectedManualMethod);
                const chipScaleClass =
                  selectedManualMethod === "bkash"
                    ? "scale-[2.0]"
                    : selectedManualMethod === "nagad"
                    ? "scale-[2.1]"
                    : "scale-[1.5]";
                return (
                  <form onSubmit={(e) => handleSubmitManualPayment(e, selectedPurchasePkg)} className="space-y-3 text-left animate-fade-in">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setManualPaymentError("");
                          setSelectedManualMethod(null);
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-xl transition-all cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>অন্য মাধ্যম</span>
                      </button>
                      <div className={`inline-flex items-center justify-center min-w-[86px] px-3 py-1 rounded-xl border overflow-hidden h-8 ${methodInfo.badgeClass}`}>
                        <img src={methodInfo.logoPath} alt={methodInfo.en} className={`h-6 w-auto object-contain ${chipScaleClass}`} />
                      </div>
                    </div>

                    {/* Dynamic Send Money / Cash In Notice */}
                    <div className="bg-blue-50/90 border border-blue-200 rounded-2xl p-3 space-y-2">
                      <p className="text-xs font-bold text-slate-800 leading-relaxed">
                        এই প্যাকেজটি কিনতে{" "}
                        <span className="font-black text-[#007AFF]">{selectedPurchasePkg.price}</span>{" "}
                        টাকা{" "}
                        <span className="font-black text-slate-900">{MANUAL_PAYMENT_TARGET_NUMBER_DISPLAY}</span>{" "}
                        নাম্বারে{" "}
                        <span className={`font-black ${methodInfo.accentClass}`}>{methodInfo.bn}</span>{" "}
                        এ Send Money অথবা Cash In করুন।
                      </p>
                      <div className="flex items-center justify-between gap-2 bg-white border border-blue-200/80 rounded-xl px-3 py-2">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 block">পেমেন্ট নাম্বার</span>
                          <span className="text-sm font-black tracking-wide text-slate-900 select-all">
                            {MANUAL_PAYMENT_TARGET_NUMBER_DISPLAY}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyManualTargetNumber}
                          className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] font-extrabold text-[11px] rounded-lg flex items-center gap-1 transition-all active:scale-95 cursor-pointer shrink-0"
                        >
                          {copiedManualNumber ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              <span className="text-emerald-700">কপি হয়েছে</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>কপি</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-black text-slate-700 block leading-snug">
                        যে নাম্বার থেকে টাকা সেন্ড করেছেন সে নাম্বার-টি দিয়ে সাবমিট করুন।
                      </label>
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        value={manualSenderNumber}
                        onChange={(e) => setManualSenderNumber(e.target.value)}
                        placeholder={`যে ${methodInfo.bn} নাম্বার থেকে টাকা পাঠিয়েছেন (01XXXXXXXXX)`}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] focus:bg-white rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 outline-none transition-all"
                      />
                    </div>

                    {manualPaymentError && (
                      <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-2.5 text-[11px] font-bold">
                        {manualPaymentError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmittingManualPayment}
                      className="w-full py-3 px-4 bg-[#007AFF] hover:bg-blue-600 disabled:opacity-60 text-white font-black text-xs sm:text-sm rounded-2xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                    >
                      {isSubmittingManualPayment ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>জমা দেওয়া হচ্ছে...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>সাবমিট করুন ({selectedPurchasePkg.price})</span>
                        </>
                      )}
                    </button>
                  </form>
                );
              })()}

              {!manualPaymentSuccessMsg && (
                <div className="flex gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={closePackagePurchaseModal}
                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl active:scale-95 transition-all cursor-pointer"
                  >
                    বাতিল করুন
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* ANSWER SHEET / DETAILED RESULT CARD MODAL                  */}
        {/* ========================================================= */}
        {viewingAnswerSheetData && (
          <div 
            ref={answerSheetScrollRef}
            onScroll={(e) => setShowAnswerSheetScrollTop(e.currentTarget.scrollTop > 200)}
            className="fixed inset-0 z-[130] bg-slate-900/80 backdrop-blur-md overflow-y-auto animate-fade-in p-4 sm:p-6 text-left"
          >
            <div className="max-w-3xl mx-auto bg-slate-50 border border-slate-200/80 rounded-[2.5rem] shadow-2xl overflow-hidden my-4 sm:my-8 space-y-6 pb-12 relative">
              {/* Top Header */}
              <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setViewingAnswerSheetData(null)}
                    className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                    title="বন্ধ করুন"
                  >
                    <ArrowLeft className="w-5 h-5 stroke-[2.5px]" />
                  </button>
                  <div>
                    <h2 className="font-black text-base text-slate-900 leading-snug">
                      উত্তরপত্র ও রেজাল্ট কার্ড
                    </h2>
                    <p className="text-xs text-slate-500 font-bold">
                      {viewingAnswerSheetData.paper.title}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setViewingAnswerSheetData(null)}
                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </header>

              <main className="px-5 sm:px-8 space-y-6">
                {/* RESULT CARD SUMMARY */}
                <div className="bg-white border border-slate-200/80 rounded-[2rem] p-6 shadow-2xs space-y-5">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-orange-100 text-[#FF6A00] rounded-2xl flex items-center justify-center font-black">
                        <Award className="w-6 h-6 stroke-[2.5px]" />
                      </div>
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#FF6A00] bg-orange-50 px-2.5 py-1 rounded-full">
                          Result Card
                        </span>
                        <h3 className="text-lg font-black text-slate-900 mt-1">
                          আপনার পরীক্ষার ফলাফল
                        </h3>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-400 font-bold block">প্রাপ্ত নম্বর</span>
                      <span className="text-2xl font-black text-[#FF6A00]">
                        {viewingAnswerSheetData.summary.netMarks} <span className="text-xs font-extrabold text-slate-400">/ {viewingAnswerSheetData.summary.totalQuestions}</span>
                      </span>
                    </div>
                  </div>

                  {/* Detailed Metric Badges Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-bold">
                    {/* Score */}
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-1">
                      <span className="text-slate-400 text-[11px]">Score (স্কোর)</span>
                      <p className="text-base font-black text-slate-900">
                        {viewingAnswerSheetData.summary.netMarks}
                      </p>
                    </div>

                    {/* Percentage */}
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-1">
                      <span className="text-slate-400 text-[11px]">Percentage</span>
                      <p className="text-base font-black text-purple-600">
                        {viewingAnswerSheetData.summary.percentage}%
                      </p>
                    </div>

                    {/* Time Taken */}
                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-1">
                      <span className="text-slate-400 text-[11px]">Time Taken</span>
                      <p className="text-base font-black text-sky-600">
                        {viewingAnswerSheetData.summary.timeTakenFormatted}
                      </p>
                    </div>

                    {/* Right Answers */}
                    <div className="bg-emerald-50/90 border border-emerald-200/90 rounded-2xl p-3.5 space-y-1">
                      <div className="flex items-center justify-between text-emerald-800">
                        <span className="text-[11px]">সঠিক উত্তর</span>
                        <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                      </div>
                      <p className="text-lg font-black text-emerald-800">
                        {viewingAnswerSheetData.summary.correctCount} টি
                      </p>
                    </div>

                    {/* Wrong Answers */}
                    <div className="bg-rose-50/90 border border-rose-200/90 rounded-2xl p-3.5 space-y-1">
                      <div className="flex items-center justify-between text-rose-800">
                        <span className="text-[11px]">ভুল উত্তর</span>
                        <X className="w-4 h-4 text-rose-600 stroke-[3]" />
                      </div>
                      <p className="text-lg font-black text-rose-800">
                        {viewingAnswerSheetData.summary.wrongCount} টি
                      </p>
                    </div>

                    {/* Skipped Answers */}
                    <div className="bg-slate-100 border border-slate-200 rounded-2xl p-3.5 space-y-1">
                      <div className="flex items-center justify-between text-slate-700">
                        <span className="text-[11px]">এড়িয়ে গেছেন</span>
                        <ChevronRight className="w-4 h-4 text-slate-500 stroke-[3]" />
                      </div>
                      <p className="text-lg font-black text-slate-700">
                        {viewingAnswerSheetData.summary.skippedCount} টি
                      </p>
                    </div>
                  </div>

                  {/* Negative Marking Explanation Banner */}
                  <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-3 text-xs text-amber-900 font-extrabold flex items-center justify-between">
                    <span>⚠️ ভুল উত্তরের জন্য কাটা মার্ক (Negative Marks):</span>
                    <span className="text-rose-600 font-black text-sm">
                      -{viewingAnswerSheetData.summary.penalty}
                    </span>
                  </div>
                </div>

                {/* QUESTION & ANSWER LIST SECTION */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-2">
                    <span>{"\uD83D\uDCCB"} প্রশ্ন ও বিস্তারিত উত্তর সমাধান</span>
                    <span className="text-xs text-slate-400 font-bold">({viewingAnswerSheetData.paper.questions.length} টি)</span>
                  </h3>

                  {viewingAnswerSheetData.paper.questions.map((q, qIdx) => {
                    const userChoice = viewingAnswerSheetData.userAnswers[qIdx];
                    const correctChoice = q.correctIndex;
                    const isCorrect = userChoice === correctChoice;
                    const isSkipped = userChoice === undefined;
                    const isWrong = !isSkipped && !isCorrect;

                    const optionLetters = ["ক", "খ", "গ", "ঘ"];

                    return (
                      <div 
                        key={qIdx} 
                        className={`bg-white border rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3.5 ${
                          isCorrect 
                            ? "border-emerald-200/80" 
                            : isWrong 
                            ? "border-rose-200/80" 
                            : "border-slate-200/80"
                        }`}
                      >
                        {/* Header with question & status pill */}
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm sm:text-base font-black text-slate-800 leading-relaxed flex items-start gap-1.5">
                              <span className="text-[#FF6A00] shrink-0">{qIdx + 1})</span>
                              <span className="min-w-0 flex-1"><MathRenderer content={q.question} /></span>
                            </h4>
                            <QuestionMedia media={(q as any).questionImage || (q as any).question_image} variant="question" />
                          </div>

                          {/* Status Badge */}
                          {isCorrect && (
                            <span className="bg-emerald-50 border border-emerald-300 text-emerald-700 font-black text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                              <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />
                              <span>সঠিক উত্তর</span>
                            </span>
                          )}
                          {isWrong && (
                            <span className="bg-rose-50 border border-rose-300 text-rose-700 font-black text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                              <X className="w-3.5 h-3.5 text-rose-600 stroke-[3]" />
                              <span>ভুল উত্তর</span>
                            </span>
                          )}
                          {isSkipped && (
                            <span className="bg-slate-100 border border-slate-300 text-slate-700 font-black text-[10px] px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                              <ChevronRight className="w-3.5 h-3.5 text-slate-500 stroke-[3]" />
                              <span>এড়িয়ে গেছেন</span>
                            </span>
                          )}
                        </div>

                        {/* Options Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {(q.options || []).map((opt, optIdx) => {
                            const isThisCorrectOpt = optIdx === correctChoice;
                            const isThisUserSelected = userChoice === optIdx;
                            const optImg = (q as any).optionImages?.[optIdx] || (q as any).option_images?.[optIdx];

                            let optBg = "bg-slate-50 border-slate-200/80 text-slate-700";
                            let badgeBg = "bg-white border border-slate-300 text-slate-600";

                            if (isThisCorrectOpt) {
                              // Correct option is ALWAYS GREEN (whether chosen, wrong or skipped)
                              optBg = "bg-emerald-50/90 border-2 border-emerald-500 text-emerald-950 font-black shadow-2xs";
                              badgeBg = "bg-emerald-600 text-white";
                            } else if (isThisUserSelected && !isThisCorrectOpt) {
                              // User selected wrong option is RED
                              optBg = "bg-rose-50/90 border-2 border-rose-500 text-rose-950 font-black shadow-2xs";
                              badgeBg = "bg-rose-600 text-white";
                            }

                            return (
                              <div 
                                key={optIdx} 
                                className={`p-2.5 rounded-xl border text-sm font-bold transition-all flex items-start gap-2.5 ${optBg}`}
                              >
                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${badgeBg}`}>
                                  {optionLetters[optIdx] || optIdx + 1}
                                </span>
                                <span className="leading-tight flex-1 min-w-0">
                                  {opt && opt.trim() !== "" && <MathRenderer content={opt} />}
                                  <QuestionMedia media={optImg} variant="option" alt={`অপশন ${optionLetters[optIdx] || optIdx + 1}`} />
                                </span>
                                {isThisCorrectOpt && <Check className="w-4 h-4 text-emerald-600 ml-auto shrink-0 stroke-[3] mt-0.5" />}
                                {isThisUserSelected && !isThisCorrectOpt && <X className="w-4 h-4 text-rose-600 ml-auto shrink-0 stroke-[3] mt-0.5" />}
                              </div>
                            );
                          })}
                        </div>

                        {/* Explanation Toggle Button & Collapsible Body */}
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedExplanations(prev => ({
                                ...prev,
                                [qIdx]: !prev[qIdx]
                              }));
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 text-[#FF6A00] border border-orange-200/80 rounded-xl text-xs font-black transition-all cursor-pointer active:scale-95"
                          >
                            <HelpCircle className="w-3.5 h-3.5 stroke-[2.5]" />
                            <span>{expandedExplanations[qIdx] ? "ব্যাখ্যা লুকান" : "ব্যাখ্যা দেখুন"}</span>
                            <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${expandedExplanations[qIdx] ? "rotate-180" : ""}`} />
                          </button>

                          {expandedExplanations[qIdx] && (
                            <div className="mt-2.5 p-3.5 bg-slate-50 border border-orange-100 rounded-xl text-xs text-slate-800 space-y-1.5 animate-fade-in">
                              <div className="font-extrabold text-[#FF6A00] flex items-center gap-1">
                                {"\uD83D\uDCCC"} <span>ব্যাখ্যা ও সমাধান:</span>
                              </div>
                              <div className="text-slate-700 font-medium leading-relaxed">
                                <MathRenderer content={q.explanation || `সঠিক উত্তর: ${q.options[q.correctIndex] || optionLetters[q.correctIndex]}। বিসিএস ও পিএসসি স্ট্যান্ডার্ড বিষয়ভিত্তিক পর্যালোচনার ভিত্তিতে সমাধান প্রদান করা হয়েছে।`} />
                                <QuestionMedia media={(q as any).explanationImage || (q as any).explanation_image} variant="explanation" alt="ব্যাখ্যার চিত্র" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Exit Button */}
                <div className="pt-8 pb-4 flex justify-center border-t border-slate-200/80">
                  <button
                    onClick={() => setViewingAnswerSheetData(null)}
                    className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-lg shadow-slate-900/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
                    <span>উত্তরপত্র বন্ধ করুন (Exit Answer Sheet)</span>
                  </button>
                </div>
              </main>
            </div>
          </div>
        )}

        {/* DESKTOP MODALS */}
        {/* Contact Us Modal */}
        {showContactModal && (
          <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
              <button 
                onClick={() => setShowContactModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 text-[#FF6A00] rounded-xl flex items-center justify-center font-black">
                  {"\uD83D\uDCDE"}
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Contact Us (যোগাযোগ)</h3>
                  <p className="text-xs text-slate-500 font-semibold">Job Master সাপোর্ট সেন্টার</p>
                </div>
              </div>
              <div className="space-y-3 pt-2 text-xs font-bold text-slate-700">
                <a
                  href="mailto:mobileseba247@gmail.com"
                  className="p-3 bg-slate-50 hover:bg-orange-50/50 rounded-xl border border-slate-100 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#FF6A00]" />
                    <span>ইমেইল সাপোর্ট:</span>
                  </span>
                  <span className="font-mono text-[#FF6A00] text-xs">mobileseba247@gmail.com</span>
                </a>
                <a
                  href="https://wa.me/8801830235681"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-emerald-50/60 hover:bg-emerald-100/60 rounded-xl border border-emerald-200 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-[#25D366] fill-[#25D366]" />
                    <span className="text-emerald-900 font-extrabold">WhatsApp হেল্পলাইন:</span>
                  </span>
                  <span className="font-mono text-emerald-700 font-black text-xs">01830235681</span>
                </a>
              </div>
              <button
                onClick={() => setShowContactModal(false)}
                className="w-full py-3 bg-[#FF6A00] hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl cursor-pointer"
              >
                ঠিক আছে
              </button>
            </div>
          </div>
        )}

        {/* About Us Modal */}
        {showAboutModal && (
          <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
              <button 
                onClick={() => setShowAboutModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 text-[#FF6A00] rounded-xl flex items-center justify-center font-black">
                  LM
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">About Us (আমাদের সম্পর্কে)</h3>
                  <p className="text-xs text-slate-500 font-semibold">Job Master Version 2.5.0</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                Job Master হলো বাংলাদেশের চাকরি প্রার্থীদের জন্য সবচেয়ে সমৃদ্ধ ও বিশ্বস্ত ডিজিটাল লার্নিং প্ল্যাটফর্ম। বিসিএস, ব্যাংক জব, প্রাইমারি শিক্ষক নিয়োগ ও অন্যান্য সরকারি চাকরির জন্য রিয়েল-টাইম মডেল টেস্ট ও বিষয়ভিত্তিক প্রস্তুতি নিশ্চিত করাই আমাদের মূল লক্ষ্য।
              </p>
              <button
                onClick={() => setShowAboutModal(false)}
                className="w-full py-3 bg-[#FF6A00] hover:bg-orange-600 text-white font-extrabold text-xs rounded-xl cursor-pointer"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        )}

        {/* Edit Profile Modal */}
        {isEditProfileOpen && (
          <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
              <button 
                onClick={() => {
                  setIsEditProfileOpen(false);
                  setEditProfileError("");
                  setEditProfileSuccess("");
                }}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-50 text-[#FF6A00] rounded-xl">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Edit Profile</h3>
                  <p className="text-[10px] font-extrabold text-slate-400">আপডেট করুন আপনার তথ্য</p>
                </div>
              </div>

              {editProfileError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold animate-fade-in">
                  {editProfileError}
                </div>
              )}

              {editProfileSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-bold animate-fade-in">
                  {editProfileSuccess}
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="space-y-3 pt-1 text-xs">
                {/* Profile Photo Preview (Custom photo uploads temporarily disabled) */}
                <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
                  <ProfileImage
                    src={profileAvatarUrl}
                    fallbackName={profileName}
                    size={48}
                    className="rounded-full border border-slate-200"
                  />
                  <div className="flex flex-col gap-0.5 text-left">
                    <span className="text-[11px] font-extrabold text-slate-700">প্রোফাইল ছবি</span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      নতুন ছবি আপলোড আপাতত বন্ধ আছে। Google সাইন-ইন করলে Google-এর ছবি স্বয়ংক্রিয়ভাবে দেখাবে।
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                    User Name / Full Name (পূর্ণ নাম) <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="text" 
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="আপনার নাম লিখুন"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF6A00] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                    Mobile Number (মোবাইল নম্বর)
                  </label>
                  <input 
                    type="tel" 
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF6A00] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                    Email Address (ইমেইল এড্রেস)
                  </label>
                  <input 
                    type="email" 
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF6A00] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                    Student ID (আইডি)
                  </label>
                  <input 
                    type="text" 
                    readOnly
                    value={profileId}
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 cursor-not-allowed font-mono"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="w-full py-3 bg-[#FF6A00] hover:bg-[#e05d00] disabled:bg-slate-300 text-white font-extrabold rounded-xl text-xs shadow-md shadow-orange-500/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSavingProfile ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>সার্ভারে সেভ হচ্ছে...</span>
                      </>
                    ) : (
                      <span>Save Changes (সংরক্ষণ করুন)</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Change Password Modal */}
        {isChangePasswordOpen && (
          <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
              <button 
                onClick={() => {
                  setIsChangePasswordOpen(false);
                  setChangePasswordError("");
                  setChangePasswordSuccess("");
                }}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Change Password</h3>
                  <p className="text-[10px] font-extrabold text-slate-400">নতুন পাসওয়ার্ড সেটিং</p>
                </div>
              </div>

              {changePasswordError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold animate-fade-in">
                  {changePasswordError}
                </div>
              )}

              {changePasswordSuccess && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-bold animate-fade-in">
                  {changePasswordSuccess}
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="space-y-3 pt-1 text-xs">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                    Current Password (বর্তমান পাসওয়ার্ড - ঐচ্ছিক)
                  </label>
                  <input 
                    type="password" 
                    value={currentPasswordInput}
                    onChange={(e) => setCurrentPasswordInput(e.target.value)}
                    placeholder="বর্তমান পাসওয়ার্ড দিন"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF6A00] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                    New Password (নতুন পাসওয়ার্ড) <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="password" 
                    required
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="অন্তত ৬ অক্ষর..."
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF6A00] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                    Confirm New Password (নতুন পাসওয়ার্ড নিশ্চিত করুন) <span className="text-red-500">*</span>
                  </label>
                  <input 
                    type="password" 
                    required
                    value={confirmNewPasswordInput}
                    onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                    placeholder="আবার নতুন পাসওয়ার্ড লিখুন"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#FF6A00] focus:bg-white"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isChangingPassword}
                    className="w-full py-3 bg-[#FF6A00] hover:bg-[#e05d00] disabled:bg-slate-300 text-white font-extrabold rounded-xl text-xs shadow-md shadow-orange-500/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isChangingPassword ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>সার্ভারে পাসওয়ার্ড আপডেট হচ্ছে...</span>
                      </>
                    ) : (
                      <span>Update Password (পাসওয়ার্ড পরিবর্তন করুন)</span>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Notification Modal */}
        {showNotificationModal && (
          <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
              <button 
                onClick={() => setShowNotificationModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#FF6A00]" />
                <h3 className="font-black text-base text-slate-900">বিজ্ঞপ্তি (Notifications)</h3>
              </div>
              <div className="space-y-2 text-xs font-bold text-slate-700">
                <div className="p-3 bg-orange-50 border border-orange-200/80 rounded-xl space-y-1">
                  <span className="text-[10px] text-[#FF6A00] font-black uppercase">নতুন আপডেট</span>
                  <p className="text-slate-800">বিসিএস প্রিলিমিনারি ৪৫তম ও ৪৬তম স্পেশাল মডেল টেস্ট যুক্ত করা হয়েছে!</p>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                  <span className="text-[10px] text-slate-400 font-black uppercase">গতকাল</span>
                  <p className="text-slate-700">সাপ্তাহিক লাইভ কুইজ প্রতিযোগিতার ফল প্রকাশিত হয়েছে।</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Settings Modal */}
        {showSettingsModal && (
          <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
              <button 
                onClick={() => setShowSettingsModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-[#FF6A00]" />
                <h3 className="font-black text-base text-slate-900">সেটিংস (Settings)</h3>
              </div>
              <div className="space-y-3 pt-2 text-xs font-bold">
                <div className="p-3.5 bg-slate-50 rounded-xl flex items-center justify-between">
                  <span>{"\uD83D\uDD0A"} সাউন্ড ইফেক্ট:</span>
                  <button 
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className={`px-3 py-1.5 rounded-lg font-black ${soundEnabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
                  >
                    {soundEnabled ? "চালু" : "বন্ধ"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Exam Details Apple UI Modal */}
        {selectedLiveExamModal && (
          <div className="fixed inset-0 z-[140] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-100 relative animate-scale-up">
              
              {/* Top Badge & Close button */}
              <div className="flex items-center justify-between">
                <span className="bg-orange-100 text-[#FF6A00] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-ping"></span>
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
                    className="px-2.5 py-1 text-slate-600 hover:text-[#FF6A00] bg-slate-100 hover:bg-orange-50 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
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
                <p className="text-xs font-extrabold text-[#FF6A00]">
                  {getPaperSubjectDisplayName(selectedLiveExamModal)}
                </p>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-extrabold text-slate-700">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-orange-500 shrink-0" />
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
                <div className="p-3 bg-orange-50/70 border border-orange-100 rounded-2xl text-xs font-semibold text-slate-700 space-y-0.5">
                  <span className="font-black text-[#FF6A00] block text-[11px]">টপিক / বিষয়বস্তু:</span>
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
                  className="w-full py-3 bg-gradient-to-r from-[#FF6A00] to-[#FF5500] hover:from-[#FF5500] hover:to-[#E54800] text-white font-extrabold rounded-2xl text-xs shadow-md shadow-orange-500/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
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
                      className="p-2 text-slate-500 hover:text-[#FF6A00] hover:bg-orange-50 rounded-full transition-all cursor-pointer disabled:opacity-50"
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
                        className="px-4 py-2 bg-[#FF6A00] hover:bg-orange-600 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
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
                                ? "bg-orange-50/90 border-[#FF6A00] shadow-xs shadow-orange-500/10"
                                : "bg-white border-slate-200/90 hover:border-orange-300"
                            }`}
                          >
                            {/* Radio Circle */}
                            <span
                              className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected ? "border-[#FF6A00]" : "border-slate-400"
                              }`}
                            >
                              {isSelected && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#FF6A00]" />
                              )}
                            </span>

                            <span
                              className={`text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 min-w-0 flex-1 ${
                                isSelected ? "text-[#E54800]" : "text-slate-800"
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
                              ? "bg-orange-50/90 border-[#FF6A00] shadow-xs shadow-orange-500/10"
                              : "bg-white border-slate-200/90 hover:border-orange-300"
                          }`}
                        >
                          {/* Radio Circle */}
                          <span
                            className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isSelected ? "border-[#FF6A00]" : "border-slate-400"
                            }`}
                          >
                            {isSelected && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#FF6A00]" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span
                              className={`text-xs sm:text-sm font-black block leading-tight ${
                                isSelected ? "text-[#E54800]" : "text-slate-800"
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

        {/* Logout Confirmation Modal */}
        {showLogoutConfirmModal && (
          <div className="fixed inset-0 z-[1200] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-100 flex flex-col items-center animate-in zoom-in-95 duration-150">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mb-4 shadow-inner">
                <LogOut className="w-7 h-7 stroke-[2.2]" />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2">লগআউট নিশ্চিতকরণ</h3>
              <p className="text-sm font-semibold text-slate-600 mb-6 leading-relaxed">
                আপনি কি নিশ্চিত যে আপনি আপনার অ্যাকাউন্ট থেকে লগআউট করতে চান?
              </p>
              <div className="flex items-center justify-center gap-3 w-full">
                <button
                  onClick={() => {
                    setShowLogoutConfirmModal(false);
                    if (soundEnabled) quizAudio.playClick();
                  }}
                  className="flex-1 py-3 px-4 bg-[#FF6A00] hover:bg-[#e05d00] text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-orange-500/25 active:scale-95 transition-all cursor-pointer"
                  id="logout-cancel-no-button"
                >
                  না (No)
                </button>
                <button
                  onClick={async () => {
                    await handleSignOut();
                  }}
                  className="flex-1 py-3 px-4 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 font-bold text-sm rounded-2xl border border-slate-200 active:scale-95 transition-all cursor-pointer"
                  id="logout-confirm-yes-button"
                >
                  হ্যাঁ (Yes)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lazy Loading Question Paper Overlay */}
        {isPaperLoading && (
          <div className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-2xl p-5 shadow-2xl flex items-center gap-3.5 border border-slate-100">
              <div className="w-6 h-6 border-3 border-[#FF6A00] border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs font-black text-slate-800">প্রশ্নপত্র প্রস্তুত করা হচ্ছে...</span>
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

        {/* Guest Welcome Login Popup (Shown once per app session for unregistered users) */}
        {showWelcomeLoginPopup && !isLoggedIn && (
          <div
            className="fixed inset-0 z-[1500] bg-black/45 flex items-center justify-center px-3 sm:px-4 py-6 animate-welcome-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="welcome-login-popup-title"
          >
            <div className="bg-white rounded-[8px] sm:rounded-[10px] w-full max-w-[440px] sm:max-w-[460px] px-5 sm:px-8 pt-8 pb-7 shadow-[0_12px_40px_rgba(0,0,0,0.22)] text-center animate-welcome-card">
              {/* Animated Info Icon (SweetAlert style) */}
              <div className="relative mx-auto mb-5 w-[84px] h-[84px] flex items-center justify-center">
                <svg
                  viewBox="0 0 84 84"
                  className="w-[84px] h-[84px] overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="42"
                    cy="42"
                    r="36"
                    stroke="#9DE0F6"
                    strokeWidth="3.5"
                    className="animate-welcome-info-pulse"
                  />
                  <circle
                    cx="42"
                    cy="42"
                    r="36"
                    stroke="#9DE0F6"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="animate-welcome-info-ring"
                  />
                  <circle
                    cx="42"
                    cy="25.5"
                    r="2.6"
                    fill="#3FC3EE"
                    className="animate-welcome-info-dot"
                  />
                  <line
                    x1="42"
                    y1="34.5"
                    x2="42"
                    y2="57.5"
                    stroke="#3FC3EE"
                    strokeWidth="3.8"
                    strokeLinecap="round"
                    className="animate-welcome-info-stem"
                  />
                </svg>
              </div>

              <h2
                id="welcome-login-popup-title"
                className="text-[28px] sm:text-[31px] font-bold text-[#545454] leading-tight mb-3 tracking-tight"
              >
                স্বাগতম!
              </h2>

              <p className="text-[15.5px] sm:text-[17px] font-normal text-[#545454] leading-[1.6] mb-7 px-1 sm:px-2">
                অ্যাপের প্রিমিয়াম সব ফিচার উপভোগ করতে অনুগ্রহ করে এক ক্লিকে লগইন করুন।
              </p>

              <div className="flex items-center justify-center gap-3 sm:gap-3.5 relative z-10">
                <button
                  type="button"
                  onClick={handleDismissWelcomeLoginPopup}
                  className="bg-[#6E7881]/35 hover:bg-[#6E7881]/50 text-[#3F474E] font-medium text-[15px] sm:text-[15.5px] min-w-[122px] sm:min-w-[136px] px-6 py-2.5 sm:py-3 rounded-[5px] transition-colors active:scale-95 cursor-pointer whitespace-nowrap shadow-xs pointer-events-auto"
                >
                  বাতিল
                </button>
                <button
                  type="button"
                  onClick={handleConfirmWelcomeLoginPopup}
                  className="bg-[#7066E0] hover:bg-[#5F55D4] text-white font-medium text-[15px] sm:text-[15.5px] min-w-[122px] sm:min-w-[136px] px-6 py-2.5 sm:py-3 rounded-[5px] transition-colors active:scale-95 cursor-pointer whitespace-nowrap shadow-xs pointer-events-auto"
                >
                  লগইন করুন
                </button>
              </div>
            </div>
          </div>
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

        {/* Lecture Sheet Pro-Only Access Popup Modal */}
        {showLectureSheetProModal && (
          <div
            className="fixed inset-0 z-[150] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4 animate-fade-in"
            role="dialog"
            aria-modal="true"
            aria-label="প্যাকেজ প্রয়োজন"
            onClick={() => setShowLectureSheetProModal(false)}
          >
            <div
              className="relative w-full max-w-xs sm:max-w-sm bg-white rounded-2xl p-6 pt-8 text-center shadow-2xl border border-orange-100 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  setShowLectureSheetProModal(false);
                }}
                aria-label="বন্ধ করুন"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center active:scale-95 transition-all cursor-pointer"
              >
                <X className="w-4.5 h-4.5 stroke-[2.4]" />
              </button>

              <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF1E6] text-[#FF6A00] flex items-center justify-center shadow-2xs">
                <Crown className="w-7 h-7 stroke-[2.2]" />
              </div>

              <p className="text-[15px] sm:text-base font-bold text-slate-800 leading-relaxed px-1">
                লেকচার শিট ও PDF দেখতে যে কোনো একটি প্যাকেজ কিনুন।
              </p>

              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  setShowLectureSheetProModal(false);
                  setPreviousScreen(currentScreen);
                  setCurrentScreen("packages");
                }}
                className="w-full h-11 rounded-xl bg-[#FF6A00] hover:bg-[#EA580C] active:scale-[0.98] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Crown className="w-4 h-4 stroke-[2.3]" />
                <span>প্যাকেজ কিনুন</span>
              </button>
            </div>
          </div>
        )}

        {/* Universal In-App Toast Notification (Offline / Success / Error) */}
        {shareToastMessage && (
          <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-[2000] backdrop-blur-md text-xs sm:text-sm font-black px-4.5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 border animate-fade-in pointer-events-none max-w-[90vw] text-center ${
            toastType === "offline"
              ? "bg-slate-900/95 text-amber-300 border-amber-500/40 shadow-amber-950/40"
              : toastType === "error"
              ? "bg-rose-950/95 text-rose-200 border-rose-500/40 shadow-rose-950/40"
              : "bg-slate-900/95 text-white border-white/20 shadow-slate-950/50"
          }`}>
            {toastType === "offline" ? (
              <WifiOff className="w-4.5 h-4.5 text-amber-400 shrink-0 animate-pulse" />
            ) : toastType === "error" ? (
              <AlertCircle className="w-4.5 h-4.5 text-rose-400 shrink-0" />
            ) : toastType === "info" ? (
              <Clock className="w-4.5 h-4.5 text-sky-400 shrink-0" />
            ) : (
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="leading-snug">{shareToastMessage}</span>
          </div>
        )}

      </div>

    </div>
    </PwaProvider>
  );
}
