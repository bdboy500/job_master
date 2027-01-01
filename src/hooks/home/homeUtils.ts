import {
  Atom,
  Award,
  Book,
  BookOpen,
  Briefcase,
  Calculator,
  Calendar,
  Database,
  FileText,
  Film,
  FlaskConical,
  Globe,
  GraduationCap,
  HelpCircle,
  Laptop,
  LayoutGrid,
  Monitor,
  Newspaper,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Tv,
  Users,
  Video,
  Zap,
} from "lucide-react";
import type { Question } from "@/src/data";
import type { ExamPaper } from "@/src/lib/exams";
import { isQuestionBankPaper } from "@/src/lib/exams";
import {
  DEFAULT_PRO_SECTION,
  collectSubSubjectMatchKeys,
  type SubCategoryItem,
} from "@/src/lib/courses_and_subjects";
import { hasAnyOptionImages } from "@/src/lib/question_media";

export type HomeScreenId =
  | "home"
  | "quiz"
  | "courses"
  | "routine"
  | "tests"
  | "profile"
  | "course-detail"
  | "prep-sub"
  | "prep-sub-detail"
  | "prep-all-subjects"
  | "packages"
  | "search"
  | "notice"
  | "job-circulars"
  | "cv-maker"
  | "age-checker"
  | "lecture-sheets"
  | "pdf-section"
  | "all-live-exams"
  | "rankings"
  | "privacy-policy"
  | "contact"
  | "auth"
  | "daily-quick-test"
  | "smart-custom-exam";

export type DrawerModalId =
  | "none"
  | "package"
  | "bookstore"
  | "language"
  | "settings"
  | "ourapps"
  | "contact";

export interface SelectedPrepSubSubject {
  id?: string;
  name: string;
  sub: string;
  aliases?: string[];
  questions: Question[];
  subCategories2?: any[];
}

export interface CustomExamSubjectOption {
  name: string;
  bnName: string;
  count: number;
}

export interface AnswerSheetModalData {
  paper: ExamPaper;
  summary: any;
  userAnswers: Record<number, number>;
}

export const HOME_ICON_MAP: Record<string, any> = {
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
  Film,
};

export const HOME_PRO_SECTION_DATA = [
  {
    id: "feature-lecture-sheet",
    name: "লেকচার শিট",
    sub: "বিষয়ভিত্তিক PDF নোট",
    icon: BookOpen,
    bg: "bg-[#EDF7FD]",
    text: "text-[#129AE8]",
    active: true,
  },
  {
    id: "feature-question-bank",
    name: "প্রশ্নব্যাংক",
    sub: "বিগত সালের প্রশ্নপত্র",
    icon: Database,
    bg: "bg-[#E6F0FA]",
    text: "text-blue-600",
    active: true,
  },
  {
    id: "feature-custom-exam",
    name: "কাস্টম পরীক্ষা",
    sub: "বিষয় ও প্রশ্ন বেছে পরীক্ষা",
    icon: Sparkles,
    bg: "bg-[#FEF3C7]",
    text: "text-amber-600",
    active: true,
  },
  {
    id: "feature-age-checker",
    name: "বয়স যাচাই",
    sub: "চাকরির বয়স ক্যালকুলেটর",
    icon: Calendar,
    bg: "bg-[#E0F2FE]",
    text: "text-sky-600",
    active: true,
  },
  {
    id: "feature-cv-maker",
    name: "সিভি মেকার",
    sub: "প্রফেশনাল সিভি তৈরি",
    icon: FileText,
    bg: "bg-[#F3E8FF]",
    text: "text-purple-600",
    active: true,
  },
  {
    id: "feature-pdf-section",
    name: "PDF সেকশন",
    sub: "পিডিএফ ও লেকচার শিট",
    icon: FileText,
    bg: "bg-[#EDF7FD]",
    text: "text-blue-700",
    active: true,
  },
];

export const DEFAULT_PREP_SUBJECTS_DATA = [
  { id: "prep-bangla", name: "বাংলা", enName: "Bangla", bnName: "বাংলা", icon: BookOpen, bg: "bg-[#EDF7FD]", text: "text-blue-700", sub: "সাহিত্য ও ব্যাকরণ" },
  { id: "prep-english", name: "English", enName: "English", bnName: "English", icon: Globe, bg: "bg-[#F3E8FF]", text: "text-purple-600", sub: "Literature & Grammar" },
  { id: "prep-math", name: "গণিত", enName: "Mathematics", bnName: "গণিত", icon: Calculator, bg: "bg-[#E6F0FA]", text: "text-blue-600", sub: "পাটিগণিত ও বীজগণিত" },
  { id: "prep-gk", name: "সাধারণ জ্ঞান", enName: "General Knowledge", bnName: "সাধারণ জ্ঞান", icon: Award, bg: "bg-[#FCE7F3]", text: "text-rose-600", sub: "বাংলাদেশ ও আন্তর্জাতিক" },
  { id: "prep-ict", name: "প্রযুক্তি", enName: "Technology", bnName: "প্রযুক্তি", icon: Zap, bg: "bg-[#E0E7FF]", text: "text-indigo-600", sub: "কম্পিউটার ও আইসিটি" },
  { id: "prep-science", name: "সাধারণ বিজ্ঞান", enName: "General Science", bnName: "সাধারণ বিজ্ঞান", icon: Sparkles, bg: "bg-[#FEF3C7]", text: "text-amber-600", sub: "দৈনন্দিন বিজ্ঞান" },
  { id: "prep-geography", name: "ভূগোল", enName: "Geography", bnName: "ভূগোল", icon: Globe, bg: "bg-[#E0F2FE]", text: "text-sky-600", sub: "পরিবেশ ও দুর্যোগ" },
  { id: "prep-mental", name: "মানসিক দক্ষতা", enName: "Mental Ability", bnName: "মানসিক দক্ষতা", icon: HelpCircle, bg: "bg-[#FEE2E2]", text: "text-red-600", sub: "গাণিতিক ও মানসিক যুক্তি" },
  { id: "prep-ethics", name: "নৈতিকতা ও সুশাসন", enName: "Ethics & Governance", bnName: "নৈতিকতা ও সুশাসন", icon: ShieldCheck, bg: "bg-[#DCFCE7]", text: "text-emerald-600", sub: "মূল্যবোধ, সুশাসন ও নীতি" },
];

export function getSafeHttpAvatarUrl(url?: string | null): string {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "";
}

export function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function shuffleQuestionOptions(q: Question): Question {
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
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
  };
}

export function formatBengaliExamDateHelper(dateStr?: string): string {
  if (!dateStr) return "তারিখ নির্ধারিত হয়নি";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
    const days = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
    const toBn = (num: number) => num.toString().replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[+digit]);
    return `${toBn(d.getDate())} ${months[d.getMonth()]} ${toBn(d.getFullYear())}, ${days[d.getDay()]}`;
  } catch {
    return dateStr;
  }
}

export function isQuestionBankTargetHelper(val?: string | null): boolean {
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
}

export function resolvePaperSubjectDisplayName(
  paper: ExamPaper | null | undefined,
  allCoursesData: any[],
  allPrepSubjectsData: any[],
  allProSectionData: any[],
  qbSubjectsList: SubCategoryItem[]
): string {
  if (!paper) return "জব প্রিপারেশন";
  const pCourse = (paper.course || "").trim().toLowerCase();
  const pCat = (paper.categoryType || "").trim().toLowerCase();

  const matchedCourse = allCoursesData.find(
    (c) =>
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
      const matchedQbSub = qbSubjectsList.find((sub) => collectSubSubjectMatchKeys(sub).has(rawSubLow));
      if (matchedQbSub) return matchedQbSub.name;
    }
    const candidateParents = [matchedCourse, matchedPrep, matchedPro].filter(Boolean);
    for (const parent of candidateParents as any[]) {
      const subs = parent?.subSubjects || [];
      for (const sub of subs) {
        const subAliases = Array.isArray(sub.aliases) ? sub.aliases : [];
        if (
          (sub.id && sub.id.toLowerCase() === rawSubLow) ||
          (sub.name && sub.name.toLowerCase() === rawSubLow) ||
          subAliases.some((a: string) => (a || "").trim().toLowerCase() === rawSubLow)
        ) {
          return sub.name;
        }
        for (const sub2 of sub.subCategories2 || []) {
          const sub2Aliases = Array.isArray(sub2.aliases) ? sub2.aliases : [];
          if (
            (sub2.id && sub2.id.toLowerCase() === rawSubLow) ||
            (sub2.name && sub2.name.toLowerCase() === rawSubLow) ||
            sub2Aliases.some((a: string) => (a || "").trim().toLowerCase() === rawSubLow)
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
}
