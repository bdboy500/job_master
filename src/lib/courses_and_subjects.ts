import { getSupabase } from "./supabase";

export interface SubCategory2Item {
  id: string;
  name: string;
  sub?: string;
  serial?: number;
  aliases?: string[];
}

export interface SubCategoryItem {
  id: string;
  name: string;
  sub: string;
  serial?: number;
  aliases?: string[];
  subCategories2?: SubCategory2Item[];
  // Optional two-part banner card styling (used in Our Courses sub-subjects)
  bannerTitle?: string;
  bannerSubtitle?: string;
  icon?: string;
  badgeText?: string;
  badgeColor?: SubSubjectBadgeColor;
  bgColor?: SubSubjectBgColor;
}

export function mergeSubSubjectAliases(
  existingAliases: string[] | undefined,
  oldName: string | undefined,
  newName: string | undefined
): string[] {
  const newLow = (newName || "").trim().toLowerCase();
  const seen = new Set<string>();
  const result: string[] = [];
  for (const candidate of [...(existingAliases || []), oldName || ""]) {
    const clean = String(candidate || "").trim();
    const low = clean.toLowerCase();
    if (!clean || low === newLow || seen.has(low)) continue;
    seen.add(low);
    result.push(clean);
  }
  return result;
}

export function collectSubSubjectMatchKeys(sub: {
  id?: string;
  name?: string;
  aliases?: string[];
  subCategories2?: Array<{ id?: string; name?: string; aliases?: string[] }>;
} | null | undefined): Set<string> {
  const keys = new Set<string>();
  if (!sub) return keys;
  const addKey = (val?: string) => {
    const clean = (val || "").trim().toLowerCase();
    if (clean) keys.add(clean);
  };
  addKey(sub.id);
  addKey(sub.name);
  for (const a of sub.aliases || []) addKey(a);
  for (const s2 of sub.subCategories2 || []) {
    addKey(s2?.id);
    addKey(s2?.name);
    for (const a2 of s2?.aliases || []) addKey(a2);
  }
  return keys;
}

export type SubSubjectBgColor = "blue" | "indigo" | "orange" | "emerald";
export type SubSubjectBadgeColor = "red" | "yellow" | "green" | "blue" | "purple" | "orange";

export const SUB_SUBJECT_BG_PRESETS: Array<{
  key: SubSubjectBgColor;
  label: string;
  gradient: string;
  swatch: string;
}> = [
  {
    key: "blue",
    label: "রয়্যাল ব্লু",
    gradient: "linear-gradient(135deg, #2B82F6 0%, #1D5CE0 100%)",
    swatch: "#2563EB",
  },
  {
    key: "indigo",
    label: "ইন্ডিগো ভায়োলেট",
    gradient: "linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)",
    swatch: "#4F46E5",
  },
  {
    key: "orange",
    label: "ফ্লেম অরেঞ্জ",
    gradient: "linear-gradient(135deg, #F97316 0%, #C2410C 100%)",
    swatch: "#EA580C",
  },
  {
    key: "emerald",
    label: "এমেরাল্ড গ্রিন",
    gradient: "linear-gradient(135deg, #10B981 0%, #047857 100%)",
    swatch: "#059669",
  },
];

export const SUB_SUBJECT_BADGE_PRESETS: Array<{
  key: SubSubjectBadgeColor;
  label: string;
  bg: string;
  text: string;
}> = [
  { key: "red", label: "লাল", bg: "#E52421", text: "#FFFFFF" },
  { key: "yellow", label: "হলুদ", bg: "#FACC15", text: "#111827" },
  { key: "green", label: "সবুজ", bg: "#16803C", text: "#FFFFFF" },
  { key: "blue", label: "নীল", bg: "#2563EB", text: "#FFFFFF" },
  { key: "purple", label: "বেগুনি", bg: "#7C3AED", text: "#FFFFFF" },
  { key: "orange", label: "কমলা", bg: "#FF6A00", text: "#FFFFFF" },
];

export const SUB_SUBJECT_BADGE_QUICK_TEXTS = [
  "New Cycle",
  "ফ্রি",
  "HOT Topics",
  "স্পেশাল",
  "প্রিমিয়াম",
  "নতুন",
];

export const SUB_SUBJECT_ICON_OPTIONS: Array<{
  key: string;
  label: string;
}> = [
  { key: "GraduationCap", label: "গ্র্যাজুয়েশন" },
  { key: "Calendar", label: "ক্যালেন্ডার" },
  { key: "Flame", label: "ফ্লেম" },
  { key: "BookOpen", label: "বই" },
  { key: "Award", label: "অ্যাওয়ার্ড" },
  { key: "Trophy", label: "ট্রফি" },
  { key: "Sparkles", label: "স্পার্কল" },
  { key: "Zap", label: "দ্রুত" },
  { key: "Briefcase", label: "চাকরি" },
  { key: "Clock", label: "সময়" },
  { key: "FileText", label: "নোট" },
  { key: "ShieldCheck", label: "সুরক্ষা" },
  { key: "Calculator", label: "গণিত" },
  { key: "Globe", label: "বিশ্ব" },
  { key: "Users", label: "গ্রুপ" },
  { key: "TrendingUp", label: "গ্রোথ" },
  { key: "Compass", label: "কম্পাস" },
  { key: "Atom", label: "বিজ্ঞান" },
  { key: "FlaskConical", label: "রসায়ন" },
  { key: "Layers", label: "লেয়ার" },
  { key: "Newspaper", label: "সংবাদ" },
  { key: "Laptop", label: "কম্পিউটার" },
  { key: "Video", label: "ভিডিও" },
];

export function resolveSubSubjectBgPreset(key?: string, fallbackIdx = 0) {
  const found = SUB_SUBJECT_BG_PRESETS.find((p) => p.key === key);
  if (found) return found;
  return SUB_SUBJECT_BG_PRESETS[Math.abs(fallbackIdx) % SUB_SUBJECT_BG_PRESETS.length];
}

export function resolveSubSubjectBadgePreset(key?: string) {
  return SUB_SUBJECT_BADGE_PRESETS.find((p) => p.key === key) || SUB_SUBJECT_BADGE_PRESETS[0];
}

export interface CourseItem {
  id: string;
  name: string; // e.g. "BCS", "Office Assistant / অফিস সহায়ক"
  title: string;
  desc: string;
  category: string; // e.g. "BCS", "Bank", "Teachers", "Government Job", "Other"
  icon: string; // e.g. "BookOpen", "Calculator", "Globe", "GraduationCap", "FileText", "Briefcase", "Shield", "Award"
  bg: string; // e.g. "bg-[#FFF1E6]"
  iconColor: string; // e.g. "text-orange-600"
  serial: number; // Order 1, 2, 3...
  subSubjects?: SubCategoryItem[];
  active?: boolean;
}

export interface PrepSubjectItem {
  id: string;
  name: string; // Subject Name (Bangla / English)
  bnName?: string; // Optional for backward compatibility
  icon: string;
  bg: string;
  text: string;
  sub: string;
  serial: number; // Order 1, 2, 3...
  subSubjects: SubCategoryItem[];
  active?: boolean;
  showQuickTools?: boolean;
}

export const DEFAULT_COURSES: CourseItem[] = [
  { 
    id: "bcs", 
    name: "BCS", 
    title: "BCS Preparation Masterclass", 
    desc: "পূর্ণাঙ্গ বিসিএস সিলেবাসের ওপর ভিত্তি করে অধ্যায়ভিত্তিক লাইভ এমসিকিউ ও বিশ্লেষণমূলক লেকচার শীট।", 
    category: "BCS", 
    icon: "BookOpen", 
    bg: "bg-[#FFF1E6]", 
    iconColor: "text-orange-600",
    serial: 1,
    subSubjects: []
  },
  { 
    id: "bank", 
    name: "Bank", 
    title: "Bank Job Officer Premium", 
    desc: "সরকারি ও বেসরকারি ব্যাংক সিনিয়র অফিসার নিয়োগ পরীক্ষার উপযোগী প্রিপারেশন গাইড এবং শর্টকাট ম্যাথ।", 
    category: "Bank", 
    icon: "Calculator", 
    bg: "bg-[#E6F0FA]", 
    iconColor: "text-blue-600",
    serial: 2,
    subSubjects: []
  },
  { 
    id: "primary", 
    name: "Primary", 
    title: "Primary School Teacher Prep", 
    desc: "প্রাথমিক সহকারী শিক্ষক নিয়োগের বিগত বছরের প্রশ্ন এবং বোর্ড বই ভিত্তিক বিশেষ স্পিড কুইজ মডিউল।", 
    category: "Teachers", 
    icon: "Globe", 
    bg: "bg-[#EBF7EE]", 
    iconColor: "text-green-600",
    serial: 3,
    subSubjects: []
  },
  { 
    id: "ntrca", 
    name: "NTRCA", 
    title: "NTRCA School & College Registration", 
    desc: "১৭তম ও ১৮তম শিক্ষক নিবন্ধন পরীক্ষার সর্বশেষ সিলেবাস ভিত্তিক সাধারণ জ্ঞান এবং সাবজেক্ট প্রস্তুতি।", 
    category: "Teachers", 
    icon: "GraduationCap", 
    bg: "bg-[#F3E8FF]", 
    iconColor: "text-purple-600",
    serial: 4,
    subSubjects: []
  },
  { 
    id: "psc", 
    name: "PSC", 
    title: "PSC Non-Cadre Mock Series", 
    desc: "বাংলাদেশ সরকারী কর্ম কমিশন (PSC) আয়োজিত বিভিন্ন গ্রেডের ও নন-ক্যাডার পদের জন্য সুপার মক টেস্ট।", 
    category: "Other", 
    icon: "FileText", 
    bg: "bg-[#FCE7F3]", 
    iconColor: "text-rose-600",
    serial: 5,
    subSubjects: []
  },
  { 
    id: "office_assistant", 
    name: "Office Assistant / অফিস সহায়ক", 
    title: "অফিস সহায়ক ও কম্পিউটার অপারেটর স্পেশাল কোর্স", 
    desc: "বিভিন্ন মন্ত্রণালয় ও অধিদপ্তরের অফিস সহায়ক, কম্পিউটার অপারেটর ও ডাটা এন্ট্রি পদের সম্পূর্ণ প্রস্তুতি।", 
    category: "Government Job", 
    icon: "Briefcase", 
    bg: "bg-[#E0F2FE]", 
    iconColor: "text-sky-600",
    serial: 6,
    subSubjects: []
  },
  { 
    id: "social_service", 
    name: "Social Welfare / সমাজ সেবা", 
    title: "সমাজসেবা অধিদপ্তর শিক্ষক ও ফিল্ড অফিসার কোর্স", 
    desc: "সমাজসেবা অধিদপ্তরের সমাজকর্মী, ফিল্ড অফিসার ও ইউনিয়ন সমাজকর্মী পরীক্ষার বিশেষ সমাধান।", 
    category: "Government Job", 
    icon: "Users", 
    bg: "bg-[#FEF3C7]", 
    iconColor: "text-amber-600",
    serial: 7,
    subSubjects: []
  }
];

export const DEFAULT_PREP_SUBJECTS: PrepSubjectItem[] = [
  {
    id: "prep-bangla",
    name: "Bangla",
    bnName: "বাংলা",
    icon: "BookOpen",
    bg: "bg-[#FFF1E6]",
    text: "text-orange-600",
    sub: "সাহিত্য ও ব্যাকরণ",
    serial: 1,
    subSubjects: []
  },
  {
    id: "prep-english",
    name: "English",
    bnName: "ইংরেজি",
    icon: "Globe",
    bg: "bg-[#F3E8FF]",
    text: "text-purple-600",
    sub: "Literature & Grammar",
    serial: 2,
    subSubjects: []
  },
  {
    id: "prep-math",
    name: "Mathematics",
    bnName: "গণিত",
    icon: "Calculator",
    bg: "bg-[#E6F0FA]",
    text: "text-blue-600",
    sub: "পাটিগণিত ও বীজগণিত",
    serial: 3,
    subSubjects: []
  },
  {
    id: "prep-science",
    name: "Science",
    bnName: "বিজ্ঞান",
    icon: "Sparkles",
    bg: "bg-[#EBF7EE]",
    text: "text-green-600",
    sub: "পদার্থ, রসায়ন ও জীব",
    serial: 4,
    subSubjects: []
  },
  {
    id: "prep-gk",
    name: "General Knowledge",
    bnName: "সাধারণ জ্ঞান",
    icon: "Award",
    bg: "bg-[#FCE7F3]",
    text: "text-rose-600",
    sub: "বাংলাদেশ ও আন্তর্জাতিক",
    serial: 5,
    subSubjects: []
  },
  {
    id: "prep-geography",
    name: "Geography",
    bnName: "ভূগোল",
    icon: "Globe",
    bg: "bg-[#E0F2FE]",
    text: "text-sky-600",
    sub: "পরিবেশ ও দুর্যোগ",
    serial: 6,
    subSubjects: []
  },
  {
    id: "prep-gen-science",
    name: "General Science",
    bnName: "সাধারণ বিজ্ঞান",
    icon: "Sparkles",
    bg: "bg-[#FEF3C7]",
    text: "text-amber-600",
    sub: "দৈনন্দিন বিজ্ঞান",
    serial: 7,
    subSubjects: []
  },
  {
    id: "prep-tech",
    name: "Technology",
    bnName: "কম্পিউটার ও তথ্যপ্রযুক্তি",
    icon: "Zap",
    bg: "bg-[#E0E7FF]",
    text: "text-indigo-600",
    sub: "কম্পিউটার ও আইসিটি",
    serial: 8,
    subSubjects: []
  },
  {
    id: "prep-mental",
    name: "Mental Ability",
    bnName: "মানসিক দক্ষতা",
    icon: "HelpCircle",
    bg: "bg-[#FEE2E2]",
    text: "text-red-600",
    sub: "গাণিতিক ও মানসিক যুক্তি",
    serial: 9,
    subSubjects: []
  },
  {
    id: "prep-governance",
    name: "Good Governance",
    bnName: "নৈতিকতা ও সুশাসন",
    icon: "ShieldCheck",
    bg: "bg-[#DCFCE7]",
    text: "text-emerald-600",
    sub: "মূল্যবোধ, সুশাসন ও নীতি",
    serial: 10,
    subSubjects: []
  },
  {
    id: "prep-physics",
    name: "Physics",
    bnName: "পদার্থবিজ্ঞান",
    icon: "Atom",
    bg: "bg-[#EFF6FF]",
    text: "text-blue-600",
    sub: "বলবিদ্যা, আলো, তাপ ও আধুনিক পদার্থবিজ্ঞান",
    serial: 11,
    subSubjects: []
  },
  {
    id: "prep-chemistry",
    name: "Chemistry",
    bnName: "রসায়ন",
    icon: "FlaskConical",
    bg: "bg-[#FDF2F8]",
    text: "text-pink-600",
    sub: "জৈব, অজৈব ও পরিবেশ রসায়ন",
    serial: 12,
    subSubjects: []
  },
  {
    id: "prep-biology",
    name: "Biology",
    bnName: "জীববিজ্ঞান",
    icon: "Sparkles",
    bg: "bg-[#ECFDF5]",
    text: "text-emerald-600",
    sub: "উদ্ভিদ ও প্রাণিবিজ্ঞান, মানবদেহ",
    serial: 13,
    subSubjects: []
  }
];

const COURSES_KEY = "jobmaster_custom_courses_v2";
const PREP_KEY = "jobmaster_custom_prep_subjects_v2";
const PRO_SECTION_KEY = "jobmaster_custom_pro_section_v2";
const QB_SUBJECTS_KEY = "jobmaster_qb_subjects_v1";

const CLOUD_COURSES_KV = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_courses_v2";
const CLOUD_PREP_KV = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_prep_subjects_v2";
const CLOUD_PRO_SECTION_KV = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_pro_section_v2";
const CLOUD_QB_SUBJECTS_KV = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_qb_subjects_v1";

export interface ProSectionItem {
  id: string;
  name: string;
  sub?: string;
  icon: string;
  bg: string;
  text: string;
  serial: number;
  active?: boolean;
  subSubjects?: SubCategoryItem[];
}

export const DEFAULT_PRO_SECTION: ProSectionItem[] = [
  {
    id: "pro-job-solution",
    name: "জব সল্যুশন",
    sub: "বিগত বছরের প্রশ্ন ও বিস্তারিত সমাধান",
    icon: "Briefcase",
    bg: "bg-[#FFF1E6]",
    text: "text-orange-600",
    serial: 1,
    active: true
  },
  {
    id: "pro-live-class",
    name: "লাইভ ক্লাস",
    sub: "অভিজ্ঞ শিক্ষকদের লাইভ ক্লাস",
    icon: "Video",
    bg: "bg-[#F3E8FF]",
    text: "text-purple-600",
    serial: 2,
    active: true
  },
  {
    id: "pro-question-bank",
    name: "প্রশ্ন ব্যাংক",
    sub: "",
    icon: "Database",
    bg: "bg-[#E6F0FA]",
    text: "text-blue-600",
    serial: 3,
    active: true
  },
  {
    id: "pro-video-class",
    name: "ভিডিও ক্লাস",
    sub: "সকল বিষয়ভিত্তিক রেকর্ডেড ক্লাস",
    icon: "PlayCircle",
    bg: "bg-[#EBF7EE]",
    text: "text-green-600",
    serial: 4,
    active: true
  }
];

export const DEFAULT_QB_SUBJECTS: SubCategoryItem[] = [
  {
    id: "qb_bcs",
    name: "বিসিএস প্রশ্নব্যাংক",
    sub: "",
    serial: 1,
    subCategories2: []
  },
  {
    id: "qb_primary",
    name: "প্রাইমারি প্রশ্নব্যাংক",
    sub: "",
    serial: 2,
    subCategories2: []
  },
  {
    id: "qb_bank",
    name: "ব্যাংক এক্সামের প্রশ্নব্যাংক",
    sub: "সংক্ষিপ্ত তথ্য",
    serial: 3,
    subCategories2: []
  },
  {
    id: "qb_ntrca",
    name: "শিক্ষক নিবন্ধন  প্রশ্নব্যাংক (NTRCA)",
    sub: "",
    serial: 4,
    subCategories2: []
  },
  {
    id: "qb_other",
    name: "অন্যান্য জবের প্রশ্নব্যাংক",
    sub: "সংক্ষিপ্ত তথ্য",
    serial: 5,
    subCategories2: []
  }
];

const HARDCODED_SUB_NAMES = [
  "full syllabus", "model test series", "model test", "bcs preliminary", "preliminary", "bcs",
  "1st paper", "2nd paper", "arithmetic", "algebra", "geometry",
  "physics", "chemistry", "biology", "bangladesh affairs", "international affairs",
  "environment & geography", "disaster management", "daily science", "general medical",
  "computer basics", "ict & technology", "mathematical logic", "mental skills",
  "ethics & values", "good governance", "সকল বিষয়ভিত্তিক", "নিয়মিত মডেল টেস্ট",
  "মডেল টেস্ট", "ফুল সিলেবাস", "সিলেবাস", "প্রিলিমিনারি", "স্পেশাল"
];

export function sanitizeSubSubjects<T extends { subSubjects?: SubCategoryItem[] }>(items: T[]): T[] {
  return items.map(item => {
    if (item.subSubjects && Array.isArray(item.subSubjects)) {
      const cleanSub = item.subSubjects.filter((s: any) => s && s.name && String(s.name).trim() !== "");
      return { ...item, subSubjects: cleanSub };
    }
    return item;
  });
}

export function sanitizeCourseSubSubjects(courses: CourseItem[]): CourseItem[] {
  return sanitizeSubSubjects(courses);
}

// Local cache retrievers for immediate 0ms rendering
export function getCachedCourses(): CourseItem[] {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(COURSES_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = sanitizeSubSubjects(parsed);
          localStorage.setItem(COURSES_KEY, JSON.stringify(sanitized));
          return sanitized.sort((a, b) => (a.serial || 99) - (b.serial || 99));
        }
      } catch (e) {}
    }
  }
  return DEFAULT_COURSES;
}

export function getCachedPrepSubjects(): PrepSubjectItem[] {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem(PREP_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = sanitizeSubSubjects(parsed);
          localStorage.setItem(PREP_KEY, JSON.stringify(sanitized));
          return sanitized.sort((a, b) => (a.serial || 99) - (b.serial || 99));
        }
      } catch (e) {}
    }
  }
  return DEFAULT_PREP_SUBJECTS;
}

let coursesInFlightPromise: Promise<CourseItem[]> | null = null;
let prepSubjectsInFlightPromise: Promise<PrepSubjectItem[]> | null = null;
let proSectionInFlightPromise: Promise<ProSectionItem[]> | null = null;

let coursesMemoryCache: CourseItem[] | null = null;
let prepMemoryCache: PrepSubjectItem[] | null = null;
let proMemoryCache: ProSectionItem[] | null = null;

let hasRealCoursesLoaded = false;
let hasRealPrepLoaded = false;
let hasRealProLoaded = false;

export function isCoursesLoadedFromServer(): boolean {
  return hasRealCoursesLoaded;
}
export function isPrepSubjectsLoadedFromServer(): boolean {
  return hasRealPrepLoaded;
}
export function isProSectionLoadedFromServer(): boolean {
  return hasRealProLoaded;
}

export function invalidateCoursesCache() {
  coursesMemoryCache = null;
  coursesInFlightPromise = null;
  hasRealCoursesLoaded = false;
}

export function invalidatePrepSubjectsCache() {
  prepMemoryCache = null;
  prepSubjectsInFlightPromise = null;
  hasRealPrepLoaded = false;
}

export function invalidateProSectionCache() {
  proMemoryCache = null;
  proSectionInFlightPromise = null;
  hasRealProLoaded = false;
}

async function fetchCoursesDirectSupabaseFallback(): Promise<CourseItem[] | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data: configData } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", "app_courses")
      .maybeSingle();

    if (configData?.value && Array.isArray(configData.value) && configData.value.length > 0) {
      return configData.value.map((item: any) => ({
        id: String(item.id),
        name: String(item.name || ""),
        title: String(item.title || ""),
        desc: String(item.desc || ""),
        category: String(item.category || "Other"),
        icon: String(item.icon || "BookOpen"),
        bg: String(item.bg || "bg-[#FFF1E6]"),
        iconColor: String(item.iconColor || item.icon_color || "text-orange-600"),
        serial: Number(item.serial) || 1,
        subSubjects: Array.isArray(item.subSubjects) ? item.subSubjects : (Array.isArray(item.sub_subjects) ? item.sub_subjects : []),
        active: item.active !== false
      }));
    }

    const { data, error } = await supabase
      .from("app_courses")
      .select("id, name, title, desc, category, icon, bg, iconColor, icon_color, serial, subSubjects, sub_subjects, active")
      .order("serial", { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map((item: any) => ({
        id: String(item.id),
        name: String(item.name || ""),
        title: String(item.title || ""),
        desc: String(item.desc || ""),
        category: String(item.category || "Other"),
        icon: String(item.icon || "BookOpen"),
        bg: String(item.bg || "bg-[#FFF1E6]"),
        iconColor: String(item.iconColor || item.icon_color || "text-orange-600"),
        serial: Number(item.serial) || 1,
        subSubjects: typeof item.subSubjects === "string" ? JSON.parse(item.subSubjects) : (item.sub_subjects ? (typeof item.sub_subjects === "string" ? JSON.parse(item.sub_subjects) : item.sub_subjects) : (item.subSubjects || [])),
        active: item.active !== false
      }));
    }
  } catch (e) {}
  return null;
}

// Global fetcher & sync methods for Courses
export async function fetchCoursesFromDb(forceRefresh = false): Promise<CourseItem[]> {
  if (!forceRefresh && hasRealCoursesLoaded && coursesMemoryCache && coursesMemoryCache.length > 0) {
    return coursesMemoryCache;
  }

  if (!forceRefresh && coursesInFlightPromise) return coursesInFlightPromise;

  const commitRealCourses = (list: CourseItem[]): CourseItem[] => {
    const cleanCourses = sanitizeCourseSubSubjects(list);
    cleanCourses.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(COURSES_KEY, JSON.stringify(cleanCourses));
      } catch (e) {}
    }
    coursesMemoryCache = cleanCourses;
    hasRealCoursesLoaded = true;
    return cleanCourses;
  };

  coursesInFlightPromise = (async () => {
    try {
      // 1. Try Server API Route (/api/courses) with 20s cold-start tolerance
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 20000) : null;
      try {
        const res = await fetch("/api/courses", {
          cache: "no-store",
          ...(controller ? { signal: controller.signal } : {})
        });
        if (res.ok) {
          const data = await res.json();
          const courses: CourseItem[] = data.courses || [];
          const source = data.source;

          // Fail-safe: If server returned default fallback, check direct Supabase first; then local custom edits
          if (source === "default") {
            const directSb = await fetchCoursesDirectSupabaseFallback();
            if (directSb && directSb.length > 0) {
              return commitRealCourses(directSb);
            }
            if (typeof window !== "undefined") {
              const localCached = getCachedCourses();
              if (localCached && localCached.length > 0 && JSON.stringify(localCached) !== JSON.stringify(DEFAULT_COURSES)) {
                fetch("/api/courses", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(localCached)
                }).catch(() => {});
                coursesMemoryCache = localCached;
                hasRealCoursesLoaded = true;
                return localCached;
              }
            }
            return courses.length > 0 ? courses : getCachedCourses();
          }

          if (Array.isArray(courses) && courses.length > 0) {
            return commitRealCourses(courses);
          }
        }
      } catch {
        // Fallback to direct Supabase below
      } finally {
        if (timer) clearTimeout(timer);
      }

      // 2. Direct Supabase fallback if /api/courses failed or timed out
      const directSb = await fetchCoursesDirectSupabaseFallback();
      if (directSb && directSb.length > 0) {
        return commitRealCourses(directSb);
      }

      // 3. Fallback to Local Storage / Default WITHOUT locking default into coursesMemoryCache
      const fallback = getCachedCourses();
      if (typeof window !== "undefined" && localStorage.getItem(COURSES_KEY)) {
        coursesMemoryCache = fallback;
      }
      return fallback;
    } finally {
      coursesInFlightPromise = null;
    }
  })();

  return coursesInFlightPromise;
}

export async function saveCoursesToDb(courses: CourseItem[]): Promise<CourseItem[]> {
  invalidateCoursesCache();
  const sorted = [...courses].sort((a, b) => (a.serial || 99) - (b.serial || 99));

  if (typeof window !== "undefined") {
    localStorage.setItem(COURSES_KEY, JSON.stringify(sorted));
    window.dispatchEvent(new CustomEvent("jobmaster_courses_updated", { detail: sorted }));
  }

  // 1. Send to Server API Route (/api/courses)
  try {
    await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {
    console.warn("API courses save note:", e);
  }

  // 2. Direct sync to Cloud KV store
  try {
    await fetch(CLOUD_COURSES_KV, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {}

  // 3. Try Supabase directly as well
  try {
    const supabase = getSupabase();
    if (supabase) {
      const payload = sorted.map(c => ({
        id: c.id,
        name: c.name,
        title: c.title || c.name,
        desc: c.desc || "",
        category: c.category || "Other",
        icon: c.icon || "BookOpen",
        bg: c.bg || "bg-[#FFF1E6]",
        iconColor: c.iconColor || "text-orange-600",
        icon_color: c.iconColor || "text-orange-600",
        serial: Number(c.serial) || 1,
        subSubjects: c.subSubjects || [],
        sub_subjects: c.subSubjects || [],
        active: c.active !== false
      }));

      try {
        const currentIds = sorted.map(c => c.id);
        if (currentIds.length > 0) {
          const formattedIds = currentIds.map(id => id).join(",");
          await supabase.from("app_courses").delete().not("id", "in", `(${formattedIds})`);
        }
      } catch (delErr) {}

      await supabase.from("app_courses").upsert(payload, { onConflict: "id" });
      await supabase.from("app_config").upsert({
        key: "app_courses",
        value: sorted,
        updated_at: new Date().toISOString()
      }, { onConflict: "key" });
    }
  } catch (e) {}

  return sorted;
}

async function fetchPrepDirectSupabaseFallback(): Promise<PrepSubjectItem[] | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data: configData } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", "prep_subjects")
      .maybeSingle();

    const mapRow = (item: any): PrepSubjectItem => ({
      id: String(item.id),
      name: String(item.name || ""),
      bnName: String(item.bnName || item.bn_name || item.name || ""),
      icon: String(item.icon || "BookOpen"),
      bg: String(item.bg || "bg-[#FFF1E6]"),
      text: String(item.text || "text-orange-600"),
      sub: String(item.sub || ""),
      serial: Number(item.serial) || 1,
      subSubjects: Array.isArray(item.subSubjects) ? item.subSubjects : (Array.isArray(item.sub_subjects) ? item.sub_subjects : []),
      active: item.active !== false,
      showQuickTools: item.showQuickTools !== undefined ? item.showQuickTools !== false : item.show_quick_tools !== undefined ? item.show_quick_tools !== false : true,
    });

    if (configData?.value && Array.isArray(configData.value) && configData.value.length > 0) {
      return configData.value.map(mapRow);
    }

    const { data, error } = await supabase
      .from("app_prep_subjects")
      .select("*")
      .order("serial", { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map(mapRow);
    }
  } catch (e) {}
  return null;
}

// Global fetcher & sync methods for Prep Subjects
export async function fetchPrepSubjectsFromDb(forceRefresh = false): Promise<PrepSubjectItem[]> {
  if (!forceRefresh && hasRealPrepLoaded && prepMemoryCache && prepMemoryCache.length > 0) {
    return prepMemoryCache;
  }

  if (!forceRefresh && prepSubjectsInFlightPromise) return prepSubjectsInFlightPromise;

  const commitRealPrep = (list: PrepSubjectItem[]): PrepSubjectItem[] => {
    const cleanPrep = sanitizeSubSubjects(list);
    cleanPrep.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(PREP_KEY, JSON.stringify(cleanPrep));
      } catch (e) {}
    }
    prepMemoryCache = cleanPrep;
    hasRealPrepLoaded = true;
    return cleanPrep;
  };

  prepSubjectsInFlightPromise = (async () => {
    try {
      // 1. Try Server API Route (/api/prep-subjects) with 20s cold-start tolerance
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 20000) : null;
      try {
        const res = await fetch("/api/prep-subjects", {
          cache: "no-store",
          ...(controller ? { signal: controller.signal } : {})
        });
        if (res.ok) {
          const data = await res.json();
          const prepSubjects: PrepSubjectItem[] = data.prepSubjects || [];
          const source = data.source;

          if (source === "default") {
            const directSb = await fetchPrepDirectSupabaseFallback();
            if (directSb && directSb.length > 0) {
              return commitRealPrep(directSb);
            }
            if (typeof window !== "undefined") {
              const localCached = getCachedPrepSubjects();
              if (localCached && localCached.length > 0 && JSON.stringify(localCached) !== JSON.stringify(DEFAULT_PREP_SUBJECTS)) {
                fetch("/api/prep-subjects", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(localCached)
                }).catch(() => {});
                prepMemoryCache = localCached;
                hasRealPrepLoaded = true;
                return localCached;
              }
            }
            return prepSubjects.length > 0 ? prepSubjects : getCachedPrepSubjects();
          }

          if (Array.isArray(prepSubjects) && prepSubjects.length > 0) {
            return commitRealPrep(prepSubjects);
          }
        }
      } catch {
        // Fallback to direct Supabase below
      } finally {
        if (timer) clearTimeout(timer);
      }

      const directSb = await fetchPrepDirectSupabaseFallback();
      if (directSb && directSb.length > 0) {
        return commitRealPrep(directSb);
      }

      const fallback = getCachedPrepSubjects();
      if (typeof window !== "undefined" && localStorage.getItem(PREP_KEY)) {
        prepMemoryCache = fallback;
      }
      return fallback;
    } finally {
      prepSubjectsInFlightPromise = null;
    }
  })();

  return prepSubjectsInFlightPromise;
}

export async function savePrepSubjectsToDb(prepSubjects: PrepSubjectItem[]): Promise<PrepSubjectItem[]> {
  invalidatePrepSubjectsCache();
  const sorted = [...prepSubjects].sort((a, b) => (a.serial || 99) - (b.serial || 99));

  if (typeof window !== "undefined") {
    localStorage.setItem(PREP_KEY, JSON.stringify(sorted));
    window.dispatchEvent(new CustomEvent("jobmaster_prep_subjects_updated", { detail: sorted }));
  }

  // 1. Send to Server API Route (/api/prep-subjects)
  try {
    await fetch("/api/prep-subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {
    console.warn("API prep-subjects save note:", e);
  }

  // 2. Direct sync to Cloud KV store
  try {
    await fetch(CLOUD_PREP_KV, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {}

  // 3. Try Supabase directly as well (app_config first + schema-safe table fallback)
  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from("app_config").upsert({
        key: "prep_subjects",
        value: sorted,
        updated_at: new Date().toISOString()
      }, { onConflict: "key" });

      try {
        const currentIds = sorted.map(s => s.id).filter(Boolean);
        if (currentIds.length > 0) {
          const quotedIds = currentIds.map(id => `"${String(id).replace(/"/g, '\\"')}"`).join(",");
          await supabase.from("app_prep_subjects").delete().not("id", "in", `(${quotedIds})`);
        }
      } catch (delErr) {}

      const fullPayload = sorted.map(s => ({
        id: s.id,
        name: s.name,
        bnName: s.bnName || s.name,
        bn_name: s.bnName || s.name,
        icon: s.icon || "BookOpen",
        bg: s.bg || "bg-[#FFF1E6]",
        text: s.text || "text-orange-600",
        sub: s.sub || "",
        serial: Number(s.serial) || 1,
        subSubjects: s.subSubjects || [],
        sub_subjects: s.subSubjects || [],
        active: s.active !== false
      }));

      const { error: errFull } = await supabase.from("app_prep_subjects").upsert(fullPayload, { onConflict: "id" });
      if (errFull) {
        const snakePayload = sorted.map(s => ({
          id: s.id,
          name: s.name,
          bn_name: s.bnName || s.name,
          icon: s.icon || "BookOpen",
          bg: s.bg || "bg-[#FFF1E6]",
          text: s.text || "text-orange-600",
          sub: s.sub || "",
          serial: Number(s.serial) || 1,
          sub_subjects: s.subSubjects || [],
          active: s.active !== false
        }));
        const { error: errSnake } = await supabase.from("app_prep_subjects").upsert(snakePayload, { onConflict: "id" });
        if (errSnake) {
          const camelPayload = sorted.map(s => ({
            id: s.id,
            name: s.name,
            bnName: s.bnName || s.name,
            icon: s.icon || "BookOpen",
            bg: s.bg || "bg-[#FFF1E6]",
            text: s.text || "text-orange-600",
            sub: s.sub || "",
            serial: Number(s.serial) || 1,
            subSubjects: s.subSubjects || [],
            active: s.active !== false
          }));
          await supabase.from("app_prep_subjects").upsert(camelPayload, { onConflict: "id" });
        }
      }
    }
  } catch (e) {}

  return sorted;
}

export function getCachedProSection(): ProSectionItem[] {
  if (typeof window === "undefined") return DEFAULT_PRO_SECTION;
  try {
    const raw = localStorage.getItem(PRO_SECTION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}
  return DEFAULT_PRO_SECTION;
}

async function fetchProDirectSupabaseFallback(): Promise<ProSectionItem[] | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data: configData } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", "pro_section")
      .maybeSingle();

    const mapPro = (item: any): ProSectionItem => ({
      id: String(item.id),
      name: String(item.name || ""),
      sub: String(item.sub || ""),
      icon: String(item.icon || "Briefcase"),
      bg: String(item.bg || "bg-[#FFF1E6]"),
      text: String(item.text || "text-orange-600"),
      serial: Number(item.serial) || 1,
      active: item.active !== false,
      subSubjects: Array.isArray(item.subSubjects) ? item.subSubjects : (Array.isArray(item.sub_subjects) ? item.sub_subjects : [])
    });

    if (configData?.value && Array.isArray(configData.value) && configData.value.length > 0) {
      return configData.value.map(mapPro);
    }

    const { data, error } = await supabase
      .from("app_pro_section")
      .select("id, name, sub, icon, bg, text, serial, active, subSubjects, sub_subjects")
      .order("serial", { ascending: true });
    if (!error && data && data.length > 0) {
      return data.map(mapPro);
    }
  } catch (e) {}
  return null;
}

export async function fetchProSectionFromDb(forceRefresh = false): Promise<ProSectionItem[]> {
  if (!forceRefresh && hasRealProLoaded && proMemoryCache && proMemoryCache.length > 0) {
    return proMemoryCache;
  }

  if (!forceRefresh && proSectionInFlightPromise) return proSectionInFlightPromise;

  const commitRealPro = (items: ProSectionItem[]): ProSectionItem[] => {
    items.sort((a, b) => (a.serial || 99) - (b.serial || 99));
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(PRO_SECTION_KEY, JSON.stringify(items));
      } catch (e) {}
    }
    proMemoryCache = items;
    hasRealProLoaded = true;
    return items;
  };

  proSectionInFlightPromise = (async () => {
    try {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
      const res = await fetch("/api/pro-section", {
        cache: "no-store",
        ...(controller ? { signal: controller.signal } : {})
      });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const items: ProSectionItem[] = data.proSection || [];
        const source = data.source;
        if (source === "default") {
          const directSb = await fetchProDirectSupabaseFallback();
          if (directSb && directSb.length > 0) {
            return commitRealPro(directSb);
          }
          return items.length > 0 ? items : getCachedProSection();
        }
        if (Array.isArray(items) && items.length > 0) {
          return commitRealPro(items);
        }
      }
    } catch (e) {} finally {
      proSectionInFlightPromise = null;
    }

    const directSb = await fetchProDirectSupabaseFallback();
    if (directSb && directSb.length > 0) {
      return commitRealPro(directSb);
    }

    const fallback = getCachedProSection();
    if (typeof window !== "undefined" && localStorage.getItem(PRO_SECTION_KEY)) {
      proMemoryCache = fallback;
    }
    return fallback;
  })();

  return proSectionInFlightPromise;
}

export async function saveProSectionToDb(items: ProSectionItem[]): Promise<ProSectionItem[]> {
  invalidateProSectionCache();
  const sorted = [...items].sort((a, b) => (a.serial || 99) - (b.serial || 99));

  if (typeof window !== "undefined") {
    localStorage.setItem(PRO_SECTION_KEY, JSON.stringify(sorted));
    window.dispatchEvent(new CustomEvent("jobmaster_pro_section_updated", { detail: sorted }));
  }

  try {
    await fetch("/api/pro-section", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {}

  try {
    await fetch(CLOUD_PRO_SECTION_KV, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {}

  try {
    const supabase = getSupabase();
    if (supabase) {
      // 1. app_config holds complete JSON including subSubjects intact
      await supabase.from("app_config").upsert({
        key: "pro_section",
        value: sorted,
        updated_at: new Date().toISOString()
      }, { onConflict: "key" });

      // 2. app_pro_section table
      try {
        const payload = sorted.map(item => ({
          id: item.id,
          name: item.name,
          sub: item.sub || "",
          icon: item.icon || "Briefcase",
          bg: item.bg || "bg-[#FFF1E6]",
          text: item.text || "text-orange-600",
          serial: Number(item.serial) || 1,
          active: item.active !== false,
          sub_subjects: item.subSubjects || [],
          subSubjects: item.subSubjects || []
        }));

        try {
          const currentIds = sorted.map(i => i.id);
          if (currentIds.length > 0) {
            const formattedIds = currentIds.map(id => id).join(",");
            await supabase.from("app_pro_section").delete().not("id", "in", `(${formattedIds})`);
          }
        } catch (delErr) {}

        await supabase.from("app_pro_section").upsert(payload, { onConflict: "id" });
      } catch (eTable) {
        const fallback = sorted.map(item => ({
          id: item.id,
          name: item.name,
          sub: item.sub || "",
          icon: item.icon || "Briefcase",
          bg: item.bg || "bg-[#FFF1E6]",
          text: item.text || "text-orange-600",
          serial: Number(item.serial) || 1,
          active: item.active !== false
        }));
        await supabase.from("app_pro_section").upsert(fallback, { onConflict: "id" });
      }
    }
  } catch (e) {}

  return sorted;
}

// ==========================================
// STANDALONE QUESTION BANK SUBJECTS (প্রশ্ন ব্যাংক)
// ==========================================
let qbSubjectsInFlightPromise: Promise<SubCategoryItem[]> | null = null;
let qbSubjectsMemoryCache: SubCategoryItem[] | null = null;
let hasRealQbSubjectsLoaded = false;

export function isQbSubjectsLoadedFromServer(): boolean {
  return hasRealQbSubjectsLoaded;
}

export function invalidateQbSubjectsCache() {
  qbSubjectsMemoryCache = null;
  qbSubjectsInFlightPromise = null;
  hasRealQbSubjectsLoaded = false;
}

function sanitizeQbSubjects(items: SubCategoryItem[]): SubCategoryItem[] {
  return items
    .filter((s: any) => s && s.name && String(s.name).trim() !== "")
    .map((s: any, idx: number) => ({
      id: String(s.id || `qb_sub_${idx + 1}`),
      name: String(s.name).trim(),
      sub: String(s.sub || ""),
      serial: Number(s.serial) || idx + 1,
      subCategories2: Array.isArray(s.subCategories2) ? s.subCategories2 : []
    }))
    .sort((a, b) => (a.serial || 999) - (b.serial || 999));
}

export function getCachedQbSubjects(): SubCategoryItem[] {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(QB_SUBJECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return sanitizeQbSubjects(parsed);
        }
      }
      // Fallback one-time seed from cached pro_section if user hasn't loaded qb_subjects yet
      const proRaw = localStorage.getItem(PRO_SECTION_KEY);
      if (proRaw) {
        const proParsed = JSON.parse(proRaw);
        if (Array.isArray(proParsed)) {
          const qbItem = proParsed.find(
            (p: any) => p.id === "pro-question-bank" || p.name?.trim() === "প্রশ্ন ব্যাংক"
          );
          if (qbItem && Array.isArray(qbItem.subSubjects) && qbItem.subSubjects.length > 0) {
            return sanitizeQbSubjects(qbItem.subSubjects);
          }
        }
      }
    } catch (e) {}
  }
  return DEFAULT_QB_SUBJECTS;
}

async function fetchQbSubjectsDirectSupabaseFallback(): Promise<SubCategoryItem[] | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data: configData } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", "qb_subjects")
      .maybeSingle();

    if (configData && Array.isArray(configData.value)) {
      return sanitizeQbSubjects(configData.value);
    }
  } catch (e) {}
  return null;
}

export async function fetchQbSubjectsFromDb(forceRefresh = false): Promise<SubCategoryItem[]> {
  if (!forceRefresh && hasRealQbSubjectsLoaded && qbSubjectsMemoryCache) {
    return qbSubjectsMemoryCache;
  }

  if (!forceRefresh && qbSubjectsInFlightPromise) return qbSubjectsInFlightPromise;

  const commitRealQb = (items: SubCategoryItem[]): SubCategoryItem[] => {
    const clean = sanitizeQbSubjects(items);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(QB_SUBJECTS_KEY, JSON.stringify(clean));
      } catch (e) {}
    }
    qbSubjectsMemoryCache = clean;
    hasRealQbSubjectsLoaded = true;
    return clean;
  };

  qbSubjectsInFlightPromise = (async () => {
    try {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 10000) : null;
      const res = await fetch("/api/qb-subjects", {
        cache: "no-store",
        ...(controller ? { signal: controller.signal } : {})
      });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        const subjects: SubCategoryItem[] = Array.isArray(data.subjects) ? data.subjects : [];
        if (data.source === "supabase_app_config" || data.source === "kv") {
          return commitRealQb(subjects);
        }
        const directSb = await fetchQbSubjectsDirectSupabaseFallback();
        if (directSb) {
          return commitRealQb(directSb);
        }
        return subjects.length > 0 ? sanitizeQbSubjects(subjects) : getCachedQbSubjects();
      }
    } catch (e) {} finally {
      qbSubjectsInFlightPromise = null;
    }

    const directSb = await fetchQbSubjectsDirectSupabaseFallback();
    if (directSb) {
      return commitRealQb(directSb);
    }

    const fallback = getCachedQbSubjects();
    if (typeof window !== "undefined" && localStorage.getItem(QB_SUBJECTS_KEY)) {
      qbSubjectsMemoryCache = fallback;
    }
    return fallback;
  })();

  return qbSubjectsInFlightPromise;
}

export async function saveQbSubjectsToDb(items: SubCategoryItem[]): Promise<SubCategoryItem[]> {
  invalidateQbSubjectsCache();
  const sorted = sanitizeQbSubjects(items).map((item, idx) => ({
    ...item,
    serial: idx + 1
  }));

  if (typeof window !== "undefined") {
    localStorage.setItem(QB_SUBJECTS_KEY, JSON.stringify(sorted));
    window.dispatchEvent(new CustomEvent("jobmaster_qb_subjects_updated", { detail: sorted }));
  }

  try {
    await fetch("/api/qb-subjects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {}

  try {
    await fetch(CLOUD_QB_SUBJECTS_KV, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sorted)
    });
  } catch (e) {}

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from("app_config").upsert(
        {
          key: "qb_subjects",
          value: sorted,
          updated_at: new Date().toISOString()
        },
        { onConflict: "key" }
      );
    }
  } catch (e) {}

  return sorted;
}

export function subscribeToQbSubjects(onQbSubjects: (subjects: SubCategoryItem[]) => void) {
  if (typeof window === "undefined") return () => {};

  const handleUpdate = (e: any) => {
    if (e?.type === "storage" && e.key && e.key !== QB_SUBJECTS_KEY) return;
    if (e?.detail && Array.isArray(e.detail)) {
      onQbSubjects(e.detail);
    } else {
      fetchQbSubjectsFromDb().then(onQbSubjects).catch(() => {});
    }
  };

  const handleVisibility = () => {
    if (document.visibilityState === "visible") {
      fetchQbSubjectsFromDb(!hasRealQbSubjectsLoaded).then(onQbSubjects).catch(() => {});
    }
  };

  const handleRecoverOnline = () => {
    if (!hasRealQbSubjectsLoaded) {
      fetchQbSubjectsFromDb(true).then(onQbSubjects).catch(() => {});
    }
  };

  window.addEventListener("jobmaster_qb_subjects_updated", handleUpdate);
  window.addEventListener("storage", handleUpdate);
  window.addEventListener("visibilitychange", handleVisibility);
  window.addEventListener("online", handleRecoverOnline);
  window.addEventListener("focus", handleRecoverOnline);

  return () => {
    window.removeEventListener("jobmaster_qb_subjects_updated", handleUpdate);
    window.removeEventListener("storage", handleUpdate);
    window.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("online", handleRecoverOnline);
    window.removeEventListener("focus", handleRecoverOnline);
  };
}

// Subscription helper for real-time updates across users
export function subscribeToCoursesAndPrep(
  onCourses: (courses: CourseItem[]) => void,
  onPrep: (prep: PrepSubjectItem[]) => void,
  onPro?: (pro: ProSectionItem[]) => void
) {
  if (typeof window === "undefined") return () => {};

  const handleCourses = (e: any) => {
    if (e.detail) onCourses(e.detail);
    else fetchCoursesFromDb().then(onCourses);
  };

  const handlePrep = (e: any) => {
    if (e.detail) onPrep(e.detail);
    else fetchPrepSubjectsFromDb().then(onPrep);
  };

  const handlePro = (e: any) => {
    if (onPro) {
      if (e.detail) onPro(e.detail);
      else fetchProSectionFromDb().then(onPro);
    }
  };

  window.addEventListener("jobmaster_courses_updated", handleCourses);
  window.addEventListener("jobmaster_prep_subjects_updated", handlePrep);
  window.addEventListener("jobmaster_pro_section_updated", handlePro);
  window.addEventListener("storage", handleCourses);
  window.addEventListener("storage", handlePrep);
  window.addEventListener("storage", handlePro);

  // Re-fetch when tab becomes visible, focused, or back online — force refresh if server data hasn't loaded yet
  const handleVisibility = () => {
    if (document.visibilityState === "visible") {
      fetchCoursesFromDb(!hasRealCoursesLoaded).then(onCourses).catch(() => {});
      fetchPrepSubjectsFromDb(!hasRealPrepLoaded).then(onPrep).catch(() => {});
      if (onPro) fetchProSectionFromDb(!hasRealProLoaded).then(onPro).catch(() => {});
    }
  };
  const handleRecoverOnline = () => {
    if (!hasRealCoursesLoaded) fetchCoursesFromDb(true).then(onCourses).catch(() => {});
    if (!hasRealPrepLoaded) fetchPrepSubjectsFromDb(true).then(onPrep).catch(() => {});
    if (onPro && !hasRealProLoaded) fetchProSectionFromDb(true).then(onPro).catch(() => {});
  };
  window.addEventListener("visibilitychange", handleVisibility);
  window.addEventListener("online", handleRecoverOnline);
  window.addEventListener("focus", handleRecoverOnline);

  // Supabase Realtime channel removed for rarely changing catalog tables (app_courses, app_prep_subjects,
  // app_pro_section) to avoid persistent WebSocket connections & egress across every visitor.

  return () => {
    window.removeEventListener("jobmaster_courses_updated", handleCourses);
    window.removeEventListener("jobmaster_prep_subjects_updated", handlePrep);
    window.removeEventListener("jobmaster_pro_section_updated", handlePro);
    window.removeEventListener("storage", handleCourses);
    window.removeEventListener("storage", handlePrep);
    window.removeEventListener("storage", handlePro);
    window.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("online", handleRecoverOnline);
    window.removeEventListener("focus", handleRecoverOnline);
  };
}
