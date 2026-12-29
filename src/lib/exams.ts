import { getSupabase } from "./supabase";
import { Question, QUIZ_QUESTIONS } from "../data";

export interface ExamPaper {
  id: string;
  title: string;
  course: string; // "all_courses", "bcs", "bank", "primary", "ntrca", "psc", "all_job", "bangla", "english", "mathematics", "science", etc.
  subSubject?: string; // "all", "Bangla 1st Paper", "Bangla 2nd Paper", "Physics", "Arithmetic (পাটিগণিত)", etc.
  categoryType?: "our_course" | "prep_hub" | "pro_feature" | "weekly_model_test" | "question_bank" | "custom_exam";
  examType: "model_test" | "daily" | "weekly" | "subject" | "special" | string;
  subject?: string;
  questionCount: number;
  timePerQuestionSeconds: number; // default 36s
  totalDurationSeconds: number; // questionCount * 36
  totalMarks: number;
  examNumber?: string;
  topic: string;
  examDate: string;
  startDateTime?: string; // YYYY-MM-DDTHH:mm
  endDateTime?: string;   // YYYY-MM-DDTHH:mm
  status: "Live" | "Upcoming" | "Completed" | "Archive";
  questions: Question[];
  filterSubjects?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export const QB_MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
] as const;

export const QB_MONTH_NAMES_BN = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর"
] as const;

const QB_MONTH_BN_ALIASES: ReadonlyArray<readonly string[]> = [
  ["জানুয়ারি", "জানুয়ারি", "জানুয়ারী", "জানু"],
  ["ফেব্রুয়ারি", "ফেব্রুয়ারি", "ফেব্রুয়ারী", "ফেব্রু"],
  ["মার্চ"],
  ["এপ্রিল"],
  ["মে"],
  ["জুন"],
  ["জুলাই"],
  ["আগস্ট", "আগষ্ট", "অগাস্ট", "অগষ্ট"],
  ["সেপ্টেম্বর", "সেপ্টেম্বার", "সেপ্টে"],
  ["অক্টোবর", "অক্টবর", "অক্টো"],
  ["নভেম্বর", "নবেম্বর", "নভেম্বার", "নবেম্বার"],
  ["ডিসেম্বর", "ডিসেম্বার"]
];

const BN_DIGITS_MAP = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(val: string | number): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS_MAP[Number(d)] ?? d);
}

export function toEnglishDigits(val: string): string {
  return String(val).replace(/[০-৯]/g, (d) => {
    const idx = BN_DIGITS_MAP.indexOf(d);
    return idx >= 0 ? String(idx) : d;
  });
}

export function isQuestionBankPaper(paper: Partial<ExamPaper> | null | undefined): boolean {
  if (!paper) return false;
  const cat = (paper.categoryType || "").trim().toLowerCase();
  if (cat === "question_bank") return true;
  if (cat === "pro_feature") {
    const course = (paper.course || "").trim().toLowerCase();
    if (course === "question_bank" || course === "pro-question-bank") return true;
  }
  return false;
}

export function isPrepHubPaper(paper: Partial<ExamPaper> | null | undefined): boolean {
  if (!paper) return false;
  const cat = (paper.categoryType || "").trim().toLowerCase();
  return cat === "prep_hub";
}

export const QUESTION_BANK_SUBJECT = "আউটডেটেড";

export const QUESTION_BANK_SUBJECT_VARIANTS = [
  "আউটডেটেড",
  "Outdated",
  "outdated",
  "Question Bank",
  "question bank",
  "Question bank",
  "question_bank",
  "Question_Bank",
  "প্রশ্ন ব্যাংক",
  "প্রশ্নব্যাংক"
];

export function isQuestionBankSubject(subjectName?: string | null): boolean {
  if (!subjectName) return false;
  const normalized = String(subjectName)
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ");
  return (
    normalized === "আউটডেটেড" ||
    normalized.includes("আউটডেটেড") ||
    normalized === "outdated" ||
    normalized.includes("outdated") ||
    normalized === "question bank" ||
    normalized.includes("question bank") ||
    normalized === "প্রশ্ন ব্যাংক" ||
    normalized === "প্রশ্নব্যাংক" ||
    normalized.includes("প্রশ্ন ব্যাংক") ||
    normalized.includes("প্রশ্নব্যাংক")
  );
}

export function formatQuestionBankDisplayDate(year: number | string, month?: number | string): string {
  const cleanYearEn = toEnglishDigits(String(year || "")).replace(/\D/g, "");
  const yearBn = cleanYearEn ? toBanglaDigits(cleanYearEn) : "";
  if (month !== undefined && month !== null && String(month).trim() !== "" && String(month) !== "0") {
    const mStr = String(month).trim();
    const num = Number(toEnglishDigits(mStr));
    let monthName = "";
    if (!isNaN(num) && num >= 1 && num <= 12) {
      monthName = QB_MONTH_NAMES_BN[num - 1];
    } else {
      const mLow = mStr.toLowerCase();
      const enIdx = QB_MONTH_NAMES.findIndex(
        (m) => m.toLowerCase() === mLow || m.toLowerCase().startsWith(mLow.slice(0, 3))
      );
      if (enIdx >= 0) {
        monthName = QB_MONTH_NAMES_BN[enIdx];
      } else {
        const bnIdx = QB_MONTH_BN_ALIASES.findIndex((aliases) =>
          aliases.some((a) => a === mStr || mStr.includes(a))
        );
        if (bnIdx >= 0) {
          monthName = QB_MONTH_NAMES_BN[bnIdx];
        }
      }
    }
    if (monthName && yearBn) return `${monthName} ${yearBn}`;
    if (monthName) return monthName;
  }
  return yearBn || String(year || "").trim();
}

export function parseQuestionBankDateInfo(paper: Partial<ExamPaper>): { year: number; month: number } {
  const rawDateClean = toEnglishDigits(
    String(paper.examDate || "").replace(/\[.*?\]/g, "").trim()
  );

  let year = 0;
  let month = 0;

  // Match English or Bangla month name in examDate
  const lowDate = rawDateClean.toLowerCase();
  for (let i = 0; i < QB_MONTH_NAMES.length; i++) {
    const full = QB_MONTH_NAMES[i].toLowerCase();
    const abbr = full.slice(0, 3);
    const bnAliases = QB_MONTH_BN_ALIASES[i];
    if (
      lowDate.includes(full) ||
      new RegExp(`\\b${abbr}\\b`, "i").test(lowDate) ||
      bnAliases.some((a) => rawDateClean.includes(a))
    ) {
      month = i + 1;
      break;
    }
  }

  // Match 4-digit year in examDate
  const yearMatch = rawDateClean.match(/\b(19\d{2}|20\d{2})\b/);
  if (yearMatch) {
    year = Number(yearMatch[1]);
  }

  // Check startDateTime (YYYY-MM-DD...)
  if (paper.startDateTime) {
    const dtMatch = String(paper.startDateTime).match(/^(\d{4})-(\d{2})/);
    if (dtMatch) {
      const dtYear = Number(dtMatch[1]);
      const dtMonth = Number(dtMatch[2]);
      if (!year && dtYear >= 1900 && dtYear <= 2099) year = dtYear;
      if (!month && dtMonth >= 1 && dtMonth <= 12) month = dtMonth;
    }
  }

  // Fallback to createdAt if no year parsed
  if (!year && paper.createdAt) {
    const d = new Date(paper.createdAt);
    if (!isNaN(d.getTime())) {
      year = d.getFullYear();
      if (!month) month = d.getMonth() + 1;
    }
  }

  return { year, month };
}

export function getQuestionBankSortTimestamp(paper: Partial<ExamPaper>): number {
  const { year, month } = parseQuestionBankDateInfo(paper);
  return year * 100 + (month || 0);
}

export function sortQuestionBankPapers(papers: ExamPaper[]): ExamPaper[] {
  return [...papers].sort((a, b) => {
    const scoreA = getQuestionBankSortTimestamp(a);
    const scoreB = getQuestionBankSortTimestamp(b);
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }
    const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return timeB - timeA;
  });
}

export function sortExamPapersForDisplay(papers: ExamPaper[]): ExamPaper[] {
  return [...papers].sort((a, b) => {
    const statusA = getExamStatus(a);
    const statusB = getExamStatus(b);

    const statusWeight = { Live: 1, Upcoming: 2, Archive: 3 };
    const wA = statusWeight[statusA] || 4;
    const wB = statusWeight[statusB] || 4;

    if (wA !== wB) {
      return wA - wB; // Live (1) before Upcoming (2) before Archive (3)
    }

    if (statusA === "Live") {
      // Live exams: newest live exam on top
      const timeA = new Date(a.updatedAt || a.createdAt || a.startDateTime || 0).getTime();
      const timeB = new Date(b.updatedAt || b.createdAt || b.startDateTime || 0).getTime();
      return timeB - timeA;
    }

    if (statusA === "Upcoming") {
      // Upcoming exams: sorted by addition order (oldest added first, remains on top even when edited)
      const timeA = new Date(a.createdAt || a.startDateTime || 0).getTime();
      const timeB = new Date(b.createdAt || b.startDateTime || 0).getTime();
      if (!isNaN(timeA) && !isNaN(timeB) && timeA !== timeB) {
        return timeA - timeB;
      }
      return a.id.localeCompare(b.id);
    }

    // Default or Archive sorting: newest updated/created first
    const updatedA = new Date(a.updatedAt || a.createdAt || 0).getTime();
    const updatedB = new Date(b.updatedAt || b.createdAt || 0).getTime();
    return updatedB - updatedA;
  });
}

export function getExamStatus(paper: ExamPaper): "Live" | "Upcoming" | "Archive" {
  // Question bank & Preparation Hub papers are always available for immediate practice/exam
  if (isQuestionBankPaper(paper) || isPrepHubPaper(paper)) {
    return "Live";
  }

  // Respect explicit Archive status regardless of dates
  const explicitStatus = (paper.status || "").trim().toLowerCase();
  if (explicitStatus === "archive" || explicitStatus === "archived") {
    return "Archive";
  }

  const now = new Date();

  // 1. If startDateTime and endDateTime exist, strictly compare with now
  if (paper.startDateTime && paper.endDateTime) {
    const start = new Date(paper.startDateTime);
    const end = new Date(paper.endDateTime);

    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      if (now < start) {
        return "Upcoming";
      } else if (now >= start && now <= end) {
        return "Live";
      } else {
        return "Archive";
      }
    }
  }

  // 2. If endDateTime alone exists
  if (paper.endDateTime) {
    const end = new Date(paper.endDateTime);
    if (!isNaN(end.getTime())) {
      if (now > end) {
        return "Archive";
      } else if (paper.startDateTime) {
        const start = new Date(paper.startDateTime);
        if (!isNaN(start.getTime()) && now < start) {
          return "Upcoming";
        }
      }
      return "Live";
    }
  }

  // 3. If startDateTime alone exists
  if (paper.startDateTime) {
    const start = new Date(paper.startDateTime);
    if (!isNaN(start.getTime())) {
      if (now < start) return "Upcoming";
      return "Live";
    }
  }

  // 4. Check examDate string if present (e.g. "Mon, Aug 3, 2026")
  if (paper.examDate && paper.examDate !== "Today") {
    // If date string contains a range or date tag, clean it first
    const cleanDateStr = paper.examDate.replace(/\[.*?\]/g, "").trim();
    const parsedDate = new Date(cleanDateStr);
    if (!isNaN(parsedDate.getTime())) {
      const startOfExamDate = new Date(parsedDate);
      startOfExamDate.setHours(0, 0, 0, 0);

      const endOfExamDate = new Date(parsedDate);
      endOfExamDate.setHours(23, 59, 59, 999);

      if (now > endOfExamDate) {
        return "Archive";
      } else if (now < startOfExamDate) {
        return "Upcoming";
      } else {
        return "Live";
      }
    }
  }

  // 5. Fallback on explicit status string
  const s = (paper.status || "").toLowerCase();
  if (s === "archive" || s === "archived" || s === "completed") return "Archive";
  if (s === "upcoming") return "Upcoming";
  if (s === "live") return "Live";

  return "Live";
}

export const DEFAULT_EXAM_PAPERS: ExamPaper[] = [
  {
    id: "exam-bcs-weekly-01",
    title: "Live MCQ ফ্রি সাপ্তাহিক ফুল মডেল টেস্ট: বিসিএস প্রিলি",
    course: "bcs",
    examType: "weekly",
    subject: "All Subjects",
    questionCount: 20,
    timePerQuestionSeconds: 36,
    totalDurationSeconds: 20 * 36,
    totalMarks: 20,
    topic: '"Award Mania: Season - 20" এর জন্য প্রযোজ্য ও সাম্প্রতিক বিষয়াবলী',
    examDate: "Live Now",
    startDateTime: "2026-08-01T00:00",
    endDateTime: "2026-08-31T23:59",
    status: "Live",
    questions: QUIZ_QUESTIONS.slice(0, 20)
  },
  {
    id: "exam-bcs-daily-01",
    title: "ডেইলি কুইক টেস্ট: বাংলাদেশ ও আন্তর্জাতিক বিষয়াবলী",
    course: "bcs",
    examType: "daily",
    subject: "Bangladesh Affairs",
    questionCount: 10,
    timePerQuestionSeconds: 36,
    totalDurationSeconds: 10 * 36,
    totalMarks: 10,
    topic: "মুক্তিযুদ্ধ, মুজিবনগর সরকার ও সাম্প্রতিক আন্তর্জাতিক ঘটনাপ্রবাহ",
    examDate: "Live Now",
    startDateTime: "2026-08-15T00:00",
    endDateTime: "2026-08-25T23:59",
    status: "Live",
    questions: QUIZ_QUESTIONS.filter(q => q.subject === "Bangladesh Affairs" || q.subject === "International Affairs").slice(0, 10)
  },
  {
    id: "exam-upcoming-01",
    title: "আসন্ন স্পেশাল বিষয়ভিত্তিক মডেল টেস্ট: পদার্থ ও রসায়ন",
    course: "bcs",
    examType: "subject",
    subject: "Physics",
    questionCount: 15,
    timePerQuestionSeconds: 36,
    totalDurationSeconds: 15 * 36,
    totalMarks: 15,
    topic: "পদার্থবিজ্ঞান, রসায়ন ও জীববিজ্ঞানের গুরুত্বপূর্ণ প্রশ্নাবলী",
    examDate: "Tue, Sep 1, 2026",
    startDateTime: "2026-09-01T09:00",
    endDateTime: "2026-09-07T23:59",
    status: "Upcoming",
    questions: QUIZ_QUESTIONS.slice(10, 25)
  },
  {
    id: "exam-bank-weekly-01",
    title: "ব্যাংক নিয়োগ পরীক্ষার স্পেশাল ফুল মক টেস্ট",
    course: "bank",
    examType: "weekly",
    subject: "All Subjects",
    questionCount: 15,
    timePerQuestionSeconds: 36,
    totalDurationSeconds: 15 * 36,
    totalMarks: 15,
    topic: "English Grammar, Mathematics & Technology Special Focus",
    examDate: "Wed, Jul 29, 2026",
    startDateTime: "2026-07-01T00:00",
    endDateTime: "2026-07-20T23:59",
    status: "Archive",
    questions: QUIZ_QUESTIONS.filter(q => q.subject === "Technology" || q.subject === "General Science" || q.subject === "Geography").slice(0, 15)
  },
  {
    id: "exam-primary-01",
    title: "প্রাথমিক শিক্ষক নিয়োগ স্পেশাল মডেল টেস্ট - সেট ১",
    course: "primary",
    examType: "weekly",
    subject: "All Subjects",
    questionCount: 12,
    timePerQuestionSeconds: 36,
    totalDurationSeconds: 12 * 36,
    totalMarks: 12,
    topic: "বাংলা, ইংরেজি, গণিত ও সাধারণ জ্ঞান পূর্ণাঙ্গ সেট",
    examDate: "Tue, Jul 28, 2026",
    startDateTime: "2026-07-01T00:00",
    endDateTime: "2026-07-22T23:59",
    status: "Archive",
    questions: QUIZ_QUESTIONS.slice(5, 17)
  }
];

function isDefaultDemoExamList(papers: ExamPaper[]): boolean {
  if (!Array.isArray(papers) || papers.length !== DEFAULT_EXAM_PAPERS.length) return false;
  const defaultIds = new Set(DEFAULT_EXAM_PAPERS.map((p) => p.id));
  return papers.every((p) => defaultIds.has(p?.id));
}

export function getCachedExamPapers(): ExamPaper[] {
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem("job_master_exam_papers");
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (isDefaultDemoExamList(parsed)) {
            localStorage.removeItem("job_master_exam_papers");
          } else {
            return parsed;
          }
        }
      } catch (e) {
        console.error("Failed parsing cached exam papers:", e);
      }
    }
  }
  return DEFAULT_EXAM_PAPERS;
}

let examPapersInFlightPromise: Promise<ExamPaper[]> | null = null;
let examPapersMemoryCache: ExamPaper[] | null = null;
let hasRealExamPapersLoaded = false;

export function isExamPapersLoadedFromServer(): boolean {
  return hasRealExamPapersLoaded;
}

export function invalidateExamPapersCache() {
  examPapersMemoryCache = null;
  examPapersInFlightPromise = null;
  hasRealExamPapersLoaded = false;
}

async function fetchExamPapersViaOriginApi(timeoutMs = 8000): Promise<ExamPaper[] | null> {
  if (typeof window === "undefined") return null;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const res = await fetch("/api/exam-papers", {
      method: "GET",
      cache: "no-store",
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json?.papers) && json.papers.length > 0 && json.source !== "empty") {
        return json.papers.map((item: any) => parseRawExamPaper(item));
      }
    }
  } catch (e: any) {
    if (e?.name !== "AbortError") {
      console.warn("Origin /api/exam-papers fetch note:", e);
    }
  } finally {
    if (timer) clearTimeout(timer);
  }
  return null;
}

export async function fetchExamPapersFromDb(forceRefresh = false): Promise<ExamPaper[]> {
  if (!forceRefresh && hasRealExamPapersLoaded && examPapersMemoryCache && examPapersMemoryCache.length > 0) {
    return examPapersMemoryCache;
  }

  if (!forceRefresh && examPapersInFlightPromise) {
    return examPapersInFlightPromise;
  }

  examPapersInFlightPromise = (async () => {
    let localPapers: ExamPaper[] = [];
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("job_master_exam_papers");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) {
            if (isDefaultDemoExamList(parsed)) {
              localStorage.removeItem("job_master_exam_papers");
            } else {
              localPapers = parsed;
            }
          }
        } catch (e) {
          console.error("Failed parsing cached exam papers:", e);
        }
      }
    }

    const sortAndCommitRealPapers = (papers: ExamPaper[]): ExamPaper[] => {
      papers.sort((a, b) => {
        const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return timeB - timeA;
      });
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("job_master_exam_papers", JSON.stringify(papers));
        } catch (e) {}
      }
      examPapersMemoryCache = papers;
      hasRealExamPapersLoaded = true;
      return papers;
    };

    try {
      // Try direct Supabase first; if it takes >2.5s or fails/empties (common in Android WebView slow networks),
      // also query same-origin /api/exam-papers which reuses WebView's already-open connection.
      const supabase = getSupabase();
      let apiPromise: Promise<ExamPaper[] | null> | null = null;
      let hedgeTimer: ReturnType<typeof setTimeout> | null = null;

      const triggerOriginFallback = () => {
        if (!apiPromise) {
          apiPromise = fetchExamPapersViaOriginApi(8000);
        }
        return apiPromise;
      };

      if (supabase) {
        hedgeTimer = setTimeout(() => {
          triggerOriginFallback();
        }, 2500);

        try {
          const supabasePromise = supabase
            .from("exam_papers")
            .select(
              "id, title, course, exam_type, subject, question_count, time_per_question, total_duration, total_marks, topic, exam_date, status, created_at, sub_subject, category_type"
            );

          const timeoutPromise = new Promise<{ data: null; error: Error }>((resolve) =>
            setTimeout(() => resolve({ data: null, error: new Error("Network Timeout") }), 8000)
          );

          const { data, error } = await Promise.race([supabasePromise, timeoutPromise]);
          if (hedgeTimer) {
            clearTimeout(hedgeTimer);
            hedgeTimer = null;
          }

          if (!error && data && Array.isArray(data) && data.length > 0) {
            const parsedSupabaseData: ExamPaper[] = data.map((item: any) => parseRawExamPaper(item));
            return sortAndCommitRealPapers(parsedSupabaseData);
          }
        } catch (sbErr) {
          if (hedgeTimer) {
            clearTimeout(hedgeTimer);
            hedgeTimer = null;
          }
          console.warn("Direct Supabase exam papers query note:", sbErr);
        }
      }

      // Secondary / Android WebView rescue via same-origin API
      const originPapers = await triggerOriginFallback();
      if (originPapers && originPapers.length > 0) {
        return sortAndCommitRealPapers(originPapers);
      }
    } catch (err) {
      console.warn("Falling back to local exam papers:", err);
    } finally {
      examPapersInFlightPromise = null;
    }

    if (localPapers && localPapers.length > 0) {
      localPapers.sort((a, b) => {
        const timeA = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const timeB = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return timeB - timeA;
      });
      examPapersMemoryCache = localPapers;
      return localPapers;
    }

    // Never poison localStorage or examPapersMemoryCache with DEFAULT_EXAM_PAPERS!
    return DEFAULT_EXAM_PAPERS;
  })();

  return examPapersInFlightPromise;
}

export function parseRawExamPaper(item: any): ExamPaper {
  let questionsArr: Question[] = [];
  let startDT: string | undefined = item.startDateTime || item.start_date_time || item.startDate;
  let endDT: string | undefined = item.endDateTime || item.end_date_time || item.endDate;
  let createdAt: string | undefined = item.createdAt || item.created_at;
  let updatedAt: string | undefined = item.updatedAt || item.updated_at;
  const cleanSubVal = (val?: string): string => {
    if (!val) return "";
    const low = val.trim().toLowerCase();
    if (low === "all subjects" || low === "all" || low === "none" || low === "all_courses") {
      return "";
    }
    return val.trim();
  };

  let rawSubSubject: string | undefined =
    item.subSubject !== undefined ? item.subSubject : item.sub_subject;
  let hasExplicitSubSubject = rawSubSubject !== undefined && rawSubSubject !== null;
  let categoryTypeVal: string | undefined = item.categoryType || item.category_type;
  let filterSubjectsVal: string[] | undefined = Array.isArray(item.filterSubjects)
    ? item.filterSubjects
    : Array.isArray(item.filter_subjects)
    ? item.filter_subjects
    : undefined;
  let rawExamDate = item.examDate || item.exam_date || "Today";
  let examNumberVal: string =
    typeof item.examNumber === "string"
      ? item.examNumber.trim()
      : typeof item.exam_number === "string"
      ? item.exam_number.trim()
      : "";
  
  // Extract encoded examNumber & start/end datetime from exam_date tags if present
  if (typeof rawExamDate === "string" && rawExamDate.includes("[") && rawExamDate.includes("]")) {
    const noMatch = rawExamDate.match(/\[NO:([^\]]+)\]/);
    if (noMatch) {
      if (!examNumberVal) {
        try {
          examNumberVal = decodeURIComponent(noMatch[1]).trim();
        } catch {
          examNumberVal = noMatch[1].trim();
        }
      }
      rawExamDate = rawExamDate.replace(/\s*\[NO:[^\]]+\]/g, "").trim();
    }
    const match = rawExamDate.match(/\[([0-9T:-]+)__([0-9T:-]+)\]/);
    if (match) {
      if (!startDT) startDT = match[1];
      if (!endDT) endDT = match[2];
      rawExamDate = rawExamDate.replace(/\s*\[[0-9T:-]+__[0-9T:-]+\]/, "").trim();
    }
  }

  if (typeof item.questions === "string") {
    try {
      const parsed = JSON.parse(item.questions);
      if (Array.isArray(parsed)) {
        questionsArr = parsed;
      } else if (parsed && typeof parsed === "object") {
        questionsArr = parsed.questions || [];
        if (parsed.subSubject !== undefined && parsed.subSubject !== null) {
          rawSubSubject = parsed.subSubject;
          hasExplicitSubSubject = true;
        }
        if (parsed.categoryType) categoryTypeVal = parsed.categoryType;
        if (Array.isArray(parsed.filterSubjects)) filterSubjectsVal = parsed.filterSubjects;
        if (typeof parsed.examNumber === "string" && parsed.examNumber.trim()) {
          examNumberVal = parsed.examNumber.trim();
        }
        startDT = parsed.startDateTime || startDT;
        endDT = parsed.endDateTime || endDT;
        createdAt = parsed.createdAt || createdAt;
        updatedAt = parsed.updatedAt || updatedAt;
      }
    } catch (e) {
      questionsArr = [];
    }
  } else if (Array.isArray(item.questions)) {
    questionsArr = item.questions;
  } else if (item.questions && typeof item.questions === "object") {
    questionsArr = item.questions.questions || [];
    if (item.questions.subSubject !== undefined && item.questions.subSubject !== null) {
      rawSubSubject = item.questions.subSubject;
      hasExplicitSubSubject = true;
    }
    if (item.questions.categoryType) categoryTypeVal = item.questions.categoryType;
    if (Array.isArray(item.questions.filterSubjects)) filterSubjectsVal = item.questions.filterSubjects;
    if (typeof item.questions.examNumber === "string" && item.questions.examNumber.trim()) {
      examNumberVal = item.questions.examNumber.trim();
    }
    startDT = item.questions.startDateTime || startDT;
    endDT = item.questions.endDateTime || endDT;
    createdAt = item.questions.createdAt || createdAt;
    updatedAt = item.questions.updatedAt || updatedAt;
  }

  const resolvedSubSubject = hasExplicitSubSubject
    ? cleanSubVal(String(rawSubSubject))
    : cleanSubVal(item.subject);
  const cleanedSubject = cleanSubVal(item.subject);

  const paperObj: ExamPaper = {
    id: item.id,
    title: item.title,
    course: item.course,
    subSubject: resolvedSubSubject,
    categoryType: (categoryTypeVal as any) || "our_course",
    examType: item.examType || item.exam_type || "weekly",
    subject: cleanedSubject || resolvedSubSubject || "",
    questionCount: item.questionCount || item.question_count || (Array.isArray(questionsArr) && questionsArr.length > 0 ? questionsArr.length : 10),
    timePerQuestionSeconds: item.timePerQuestionSeconds || item.time_per_question || 36,
    totalDurationSeconds: item.totalDurationSeconds || item.total_duration || 360,
    totalMarks: item.totalMarks || item.total_marks || 10,
    examNumber: examNumberVal,
    topic: typeof item.topic === "string" ? item.topic.trim() : "",
    examDate: rawExamDate || "Today",
    startDateTime: startDT,
    endDateTime: endDT,
    status: item.status || "",
    questions: questionsArr,
    ...(Array.isArray(filterSubjectsVal) ? { filterSubjects: filterSubjectsVal } : {}),
    createdAt: createdAt || new Date().toISOString(),
    updatedAt: updatedAt || createdAt || new Date().toISOString()
  };

  // Re-compute status dynamically if status is not explicitly "Archive"
  if (paperObj.status !== "Archive" && (paperObj.status as string).toLowerCase() !== "archived") {
    paperObj.status = getExamStatus(paperObj);
  }

  return paperObj;
}

export async function fetchExamPaperById(id: string, forceRefresh = false): Promise<ExamPaper | null> {
  // Check memory cache first unless forceRefresh is requested
  if (!forceRefresh && examPapersMemoryCache) {
    const cached = examPapersMemoryCache.find(p => p.id === id);
    if (cached && Array.isArray(cached.questions) && cached.questions.length > 0) {
      return cached;
    }
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("exam_papers")
        .select("*")
        .eq("id", id)
        .single();

      if (!error && data) {
        const fullPaper = parseRawExamPaper(data);

        // Update memory cache
        if (examPapersMemoryCache) {
          const idx = examPapersMemoryCache.findIndex(p => p.id === id);
          if (idx >= 0) {
            examPapersMemoryCache[idx] = fullPaper;
          } else {
            examPapersMemoryCache.push(fullPaper);
          }
        }
        return fullPaper;
      }
    }
  } catch (err) {
    console.error("Error fetching full exam paper by id:", err);
  }

  // Fallback to memory cache if available with questions
  if (examPapersMemoryCache) {
    const cached = examPapersMemoryCache.find(p => p.id === id);
    if (cached && Array.isArray(cached.questions) && cached.questions.length > 0) {
      return cached;
    }
  }

  // Fallback to localStorage cached paper if it already has questions
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem("job_master_exam_papers");
      if (raw) {
        const parsed: ExamPaper[] = JSON.parse(raw);
        const localMatch = Array.isArray(parsed) ? parsed.find(p => p.id === id) : undefined;
        if (localMatch && Array.isArray(localMatch.questions) && localMatch.questions.length > 0) {
          return localMatch;
        }
      }
    } catch (e) {}
  }

  // Fallback to DEFAULT_EXAM_PAPERS only if the paper id itself is one of the built-in defaults
  const defaultMatch = DEFAULT_EXAM_PAPERS.find(p => p.id === id);
  if (defaultMatch && Array.isArray(defaultMatch.questions) && defaultMatch.questions.length > 0) {
    return defaultMatch;
  }

  // Do NOT fallback to demo questions for server papers!
  return null;
}

const EXAM_PAPERS_CHANNEL = "jobmaster_exam_papers_bc";

export async function saveExamPaperToDb(paper: ExamPaper): Promise<boolean> {
  invalidateExamPapersCache();
  
  // Respect explicit Archive status, otherwise dynamically resolve actual status based on dates
  const explicitStatus = (paper.status || "").trim().toLowerCase();
  const computedStatus =
    explicitStatus === "archive" || explicitStatus === "archived"
      ? "Archive"
      : getExamStatus(paper);

  const paperWithTimestamps: ExamPaper = {
    ...paper,
    status: computedStatus,
    createdAt: paper.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const cleanVal = (v?: string) => {
    const t = (v || "").trim();
    const low = t.toLowerCase();
    if (!t || low === "none" || low === "all" || low === "all subjects" || low === "all_courses") return "";
    return t;
  };
  const normalizedSub = cleanVal(paperWithTimestamps.subSubject);
  const normalizedSubject = normalizedSub || cleanVal(paperWithTimestamps.subject) || cleanVal(paperWithTimestamps.course);
  const normalizedPaper: ExamPaper = {
    ...paperWithTimestamps,
    subSubject: normalizedSub,
    subject: normalizedSubject,
  };

  let currentPapers: ExamPaper[] = [];
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem("job_master_exam_papers");
    if (cached) {
      try { currentPapers = JSON.parse(cached); } catch (e) {}
    }
  }
  
  // Remove existing paper with same ID if exists
  const filtered = currentPapers.filter(p => p.id !== normalizedPaper.id);
  // Put updated or newly created paper at the VERY TOP
  const updatedPapers = [normalizedPaper, ...filtered];

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem("job_master_exam_papers", JSON.stringify(updatedPapers));
    } catch (e) {}
    examPapersMemoryCache = updatedPapers;
    hasRealExamPapersLoaded = true;
    window.dispatchEvent(new CustomEvent("jobmaster_exam_papers_updated", { detail: updatedPapers }));
    try {
      if (typeof BroadcastChannel !== "undefined") {
        const bc = new BroadcastChannel(EXAM_PAPERS_CHANNEL);
        bc.postMessage(updatedPapers);
        bc.close();
      }
    } catch (e) {}
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      const trimmedExamNumber = (normalizedPaper.examNumber || "").trim();
      const questionsData = JSON.stringify({
        questions: normalizedPaper.questions || [],
        subSubject: normalizedSub,
        categoryType: normalizedPaper.categoryType,
        ...(trimmedExamNumber ? { examNumber: trimmedExamNumber } : {}),
        ...(Array.isArray(normalizedPaper.filterSubjects)
          ? { filterSubjects: normalizedPaper.filterSubjects }
          : {}),
        startDateTime: normalizedPaper.startDateTime,
        endDateTime: normalizedPaper.endDateTime,
        createdAt: normalizedPaper.createdAt,
        updatedAt: normalizedPaper.updatedAt
      });

      // Encode start/end date-time and examNumber tags in exam_date string for lightweight queries
      const cleanExamDate = (normalizedPaper.examDate || "Today").replace(/\[.*?\]/g, "").trim();
      const dateTags: string[] = [];
      if (normalizedPaper.startDateTime && normalizedPaper.endDateTime) {
        dateTags.push(`[${normalizedPaper.startDateTime}__${normalizedPaper.endDateTime}]`);
      }
      if (trimmedExamNumber) {
        dateTags.push(`[NO:${encodeURIComponent(trimmedExamNumber)}]`);
      }
      const taggedExamDate = dateTags.length > 0 ? `${cleanExamDate} ${dateTags.join(" ")}` : cleanExamDate;

      const payload: any = {
        id: normalizedPaper.id,
        title: normalizedPaper.title,
        course: normalizedPaper.course,
        exam_type: normalizedPaper.examType,
        subject: normalizedSubject,
        sub_subject: normalizedSub,
        category_type: normalizedPaper.categoryType,
        question_count: normalizedPaper.questionCount,
        time_per_question: normalizedPaper.timePerQuestionSeconds,
        total_duration: normalizedPaper.totalDurationSeconds,
        total_marks: normalizedPaper.totalMarks,
        topic: normalizedPaper.topic,
        exam_date: taggedExamDate,
        status: normalizedPaper.status,
        questions: questionsData
      };

      const { error } = await supabase.from("exam_papers").upsert(payload, { onConflict: "id" });
      if (error) {
        console.warn("Supabase upsert exam_paper error:", error);
        return false;
      }
    }
  } catch (e) {
    console.warn("Supabase save exam paper failed:", e);
    return false;
  }
  return true;
}

export async function syncRenamedSubSubjectInExamPapers(params: {
  oldNames: string[];
  newName: string;
  parentKeys: string[];
  categoryTypes?: string[];
}): Promise<number> {
  const cleanNew = (params.newName || "").trim();
  const oldSet = new Set(
    (params.oldNames || [])
      .map((n) => (n || "").trim().toLowerCase())
      .filter((n) => n && n !== cleanNew.toLowerCase())
  );
  if (!cleanNew || oldSet.size === 0) return 0;

  const parentSet = new Set(
    (params.parentKeys || [])
      .map((k) => (k || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const catSet = new Set(
    (params.categoryTypes || [])
      .map((c) => (c || "").trim().toLowerCase())
      .filter(Boolean)
  );

  let updatedCount = 0;

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data: rows, error } = await supabase
        .from("exam_papers")
        .select("id, course, subject, sub_subject, category_type, questions");

      if (!error && Array.isArray(rows)) {
        for (const row of rows) {
          const rowCourse = (row.course || "").trim().toLowerCase();
          if (parentSet.size > 0 && !parentSet.has(rowCourse)) continue;

          const rowCat = (row.category_type || "").trim().toLowerCase();
          if (catSet.size > 0 && !catSet.has(rowCat)) continue;

          let parsedJson: Record<string, any> | null = null;
          let jsonSub = "";
          if (typeof row.questions === "string") {
            try {
              const p = JSON.parse(row.questions);
              if (p && typeof p === "object" && !Array.isArray(p)) {
                parsedJson = p;
                jsonSub = (p.subSubject || "").trim().toLowerCase();
              }
            } catch {}
          } else if (row.questions && typeof row.questions === "object" && !Array.isArray(row.questions)) {
            parsedJson = { ...row.questions };
            jsonSub = (row.questions.subSubject || "").trim().toLowerCase();
          }

          const colSub = (row.sub_subject || "").trim().toLowerCase();
          const colSubject = (row.subject || "").trim().toLowerCase();
          const isMatch = oldSet.has(colSub) || oldSet.has(jsonSub) || (!colSub && oldSet.has(colSubject));
          if (!isMatch) continue;

          const updatePayload: Record<string, any> = {
            sub_subject: cleanNew,
          };
          if (!colSubject || oldSet.has(colSubject) || colSubject === colSub) {
            updatePayload.subject = cleanNew;
          }
          if (parsedJson) {
            updatePayload.questions = JSON.stringify({
              ...parsedJson,
              subSubject: cleanNew,
              updatedAt: new Date().toISOString(),
            });
          }

          const { error: updErr } = await supabase
            .from("exam_papers")
            .update(updatePayload)
            .eq("id", row.id);
          if (!updErr) {
            updatedCount++;
          }
        }
      }
    }
  } catch (e) {
    console.warn("syncRenamedSubSubjectInExamPapers failed:", e);
  }

  // Update local cache & notify open tabs/components
  if (typeof window !== "undefined") {
    try {
      const cachedRaw = localStorage.getItem("job_master_exam_papers");
      const baseList: ExamPaper[] = cachedRaw
        ? JSON.parse(cachedRaw)
        : examPapersMemoryCache || [];
      if (Array.isArray(baseList) && baseList.length > 0) {
        let localChanged = false;
        const nextList = baseList.map((p) => {
          const pCourse = (p.course || "").trim().toLowerCase();
          if (parentSet.size > 0 && !parentSet.has(pCourse)) return p;
          const pCat = (p.categoryType || "").trim().toLowerCase();
          if (catSet.size > 0 && !catSet.has(pCat)) return p;
          const pSub = (p.subSubject || "").trim().toLowerCase();
          const pSubject = (p.subject || "").trim().toLowerCase();
          if (oldSet.has(pSub) || (!pSub && oldSet.has(pSubject))) {
            localChanged = true;
            return {
              ...p,
              subSubject: cleanNew,
              subject: !pSubject || oldSet.has(pSubject) || pSubject === pSub ? cleanNew : p.subject,
              updatedAt: new Date().toISOString(),
            };
          }
          return p;
        });

        if (localChanged || updatedCount > 0) {
          invalidateExamPapersCache();
          localStorage.setItem("job_master_exam_papers", JSON.stringify(nextList));
          examPapersMemoryCache = nextList;
          hasRealExamPapersLoaded = true;
          window.dispatchEvent(new CustomEvent("jobmaster_exam_papers_updated", { detail: nextList }));
          try {
            if (typeof BroadcastChannel !== "undefined") {
              const bc = new BroadcastChannel(EXAM_PAPERS_CHANNEL);
              bc.postMessage(nextList);
              bc.close();
            }
          } catch {}
        }
      }
    } catch {}
  } else if (updatedCount > 0) {
    invalidateExamPapersCache();
  }

  return updatedCount;
}

export async function deleteExamPaperFromDb(id: string): Promise<boolean> {
  invalidateExamPapersCache();
  let filtered: ExamPaper[] = [];
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem("job_master_exam_papers");
    if (cached) {
      try {
        const parsed: ExamPaper[] = JSON.parse(cached);
        filtered = parsed.filter(p => p.id !== id);
        localStorage.setItem("job_master_exam_papers", JSON.stringify(filtered));
        examPapersMemoryCache = filtered;
        hasRealExamPapersLoaded = true;
        window.dispatchEvent(new CustomEvent("jobmaster_exam_papers_updated", { detail: filtered }));
        try {
          if (typeof BroadcastChannel !== "undefined") {
            const bc = new BroadcastChannel(EXAM_PAPERS_CHANNEL);
            bc.postMessage(filtered);
            bc.close();
          }
        } catch (e) {}
      } catch (e) {}
    }
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from("exam_papers").delete().eq("id", id);
    }
  } catch (e) {
    console.warn("Supabase delete exam paper failed:", e);
  }
  return true;
}

export function subscribeToExamPapers(onUpdate: (papers: ExamPaper[]) => void) {
  if (typeof window === "undefined") return () => {};

  let lastRecoverAt = 0;

  const handleUpdate = (e: any) => {
    if (e instanceof StorageEvent) {
      if (e.key && e.key !== "job_master_exam_papers") return;
      invalidateExamPapersCache();
      if (e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed) && parsed.length > 0 && !isDefaultDemoExamList(parsed)) {
            examPapersMemoryCache = parsed;
            hasRealExamPapersLoaded = true;
            onUpdate(parsed);
            return;
          }
        } catch {}
      }
      fetchExamPapersFromDb(true).then(onUpdate).catch(() => {});
      return;
    }

    if (e?.detail && Array.isArray(e.detail)) {
      examPapersMemoryCache = e.detail;
      hasRealExamPapersLoaded = true;
      onUpdate(e.detail);
    } else {
      invalidateExamPapersCache();
      fetchExamPapersFromDb(true).then(onUpdate).catch(() => {});
    }
  };

  const handleRecover = () => {
    if (document.visibilityState === "hidden") return;
    const now = Date.now();
    if (!hasRealExamPapersLoaded || now - lastRecoverAt > 5 * 60 * 1000) {
      lastRecoverAt = now;
      fetchExamPapersFromDb(true).then(onUpdate).catch(() => {});
    }
  };

  window.addEventListener("jobmaster_exam_papers_updated", handleUpdate);
  window.addEventListener("storage", handleUpdate);
  window.addEventListener("online", handleRecover);
  window.addEventListener("focus", handleRecover);
  document.addEventListener("visibilitychange", handleRecover);

  let bc: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      bc = new BroadcastChannel(EXAM_PAPERS_CHANNEL);
      bc.onmessage = (ev) => {
        if (Array.isArray(ev?.data)) {
          try {
            localStorage.setItem("job_master_exam_papers", JSON.stringify(ev.data));
          } catch {}
          examPapersMemoryCache = ev.data;
          hasRealExamPapersLoaded = true;
          onUpdate(ev.data);
        }
      };
    }
  } catch (e) {}

  // Supabase Realtime channel removed to eliminate high WebSocket egress on full exam_papers payloads.
  // Updates propagate via REST fetch on mount/focus (5m throttle), BroadcastChannel, storage & custom events.

  return () => {
    if (bc) {
      try {
        bc.close();
      } catch (e) {}
    }
    window.removeEventListener("jobmaster_exam_papers_updated", handleUpdate);
    window.removeEventListener("storage", handleUpdate);
    window.removeEventListener("online", handleRecover);
    window.removeEventListener("focus", handleRecover);
    document.removeEventListener("visibilitychange", handleRecover);
  };
}

// =========================================================================
// REAL EXAM PARTICIPANT COUNTS (Tracked in app_config & synced realtime)
// =========================================================================
const EXAM_PARTICIPANTS_CACHE_KEY = "job_master_exam_participant_counts_v1";
const EXAM_PARTICIPANTS_CHANNEL = "jobmaster_exam_participants_bc";

function normalizeParticipantCountsMap(raw: any): Record<string, number> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const res: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const cleanKey = String(k || "").trim();
    if (!cleanKey) continue;
    const num = Math.max(0, Math.floor(Number(v) || 0));
    if (num > 0) res[cleanKey] = num;
  }
  return res;
}

export function getCachedExamParticipantCounts(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(EXAM_PARTICIPANTS_CACHE_KEY);
    if (raw) {
      return normalizeParticipantCountsMap(JSON.parse(raw));
    }
  } catch (e) {}
  return {};
}

function writeLocalExamParticipantCountsCache(counts: Record<string, number>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(EXAM_PARTICIPANTS_CACHE_KEY, JSON.stringify(counts));
    window.dispatchEvent(
      new CustomEvent("jobmaster_exam_participants_updated", { detail: counts })
    );
    if (typeof BroadcastChannel !== "undefined") {
      try {
        const bc = new BroadcastChannel(EXAM_PARTICIPANTS_CHANNEL);
        bc.postMessage({ type: "updated", counts });
        bc.close();
      } catch (e) {}
    }
  } catch (e) {}
}

let participantCountsInFlightPromise: Promise<Record<string, number>> | null = null;

async function fetchExamParticipantCountsDirectSupabase(): Promise<Record<string, number> | null> {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data, error } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", "exam_real_participants_v1")
      .maybeSingle();
    if (!error && data?.value && typeof data.value === "object") {
      return normalizeParticipantCountsMap(data.value);
    }
  } catch {}
  return null;
}

export async function fetchExamParticipantCountsFromDb(
  forceRefresh = false
): Promise<Record<string, number>> {
  if (!forceRefresh && participantCountsInFlightPromise) {
    return participantCountsInFlightPromise;
  }

  const run = async (): Promise<Record<string, number>> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(
        forceRefresh ? "/api/exam-participants?force=1" : "/api/exam-participants",
        {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        }
      );
      if (res.ok) {
        const data = await res.json();
        const counts = normalizeParticipantCountsMap(data?.counts);
        writeLocalExamParticipantCountsCache(counts);
        return counts;
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        console.warn("fetchExamParticipantCountsFromDb note:", err);
      }
    } finally {
      clearTimeout(timer);
    }

    const directCounts = await fetchExamParticipantCountsDirectSupabase();
    if (directCounts) {
      writeLocalExamParticipantCountsCache(directCounts);
      return directCounts;
    }

    return getCachedExamParticipantCounts();
  };

  participantCountsInFlightPromise = run().finally(() => {
    participantCountsInFlightPromise = null;
  });
  return participantCountsInFlightPromise;
}

export async function incrementExamParticipantCount(
  examId: string
): Promise<Record<string, number> | null> {
  const cleanId = String(examId || "").trim();
  if (!cleanId) return null;

  try {
    const current = getCachedExamParticipantCounts();
    const optimistic: Record<string, number> = {
      ...current,
      [cleanId]: (current[cleanId] || 0) + 1,
    };
    writeLocalExamParticipantCountsCache(optimistic);

    const res = await fetch("/api/exam-participants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examId: cleanId }),
    });
    if (res.ok) {
      const data = await res.json();
      const counts = normalizeParticipantCountsMap(data?.counts);
      writeLocalExamParticipantCountsCache(counts);
      return counts;
    }
    return optimistic;
  } catch (err) {
    console.warn("incrementExamParticipantCount note:", err);
  }
  return null;
}

export function subscribeToExamParticipantCounts(
  onUpdate: (counts: Record<string, number>) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  const handleCustom = (e: Event) => {
    const detail = (e as CustomEvent)?.detail;
    if (detail && typeof detail === "object") {
      onUpdate(normalizeParticipantCountsMap(detail));
    }
  };

  const handleStorage = (e: StorageEvent) => {
    if (e.key === EXAM_PARTICIPANTS_CACHE_KEY && e.newValue) {
      try {
        onUpdate(normalizeParticipantCountsMap(JSON.parse(e.newValue)));
      } catch (err) {}
    }
  };

  window.addEventListener("jobmaster_exam_participants_updated", handleCustom);
  window.addEventListener("storage", handleStorage);

  let bc: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      bc = new BroadcastChannel(EXAM_PARTICIPANTS_CHANNEL);
      bc.onmessage = (msg) => {
        if (msg?.data?.counts && typeof msg.data.counts === "object") {
          onUpdate(normalizeParticipantCountsMap(msg.data.counts));
        }
      };
    } catch (e) {}
  }

  // Unfiltered Supabase Realtime subscription on app_config removed to stop broadcasting
  // large unrelated app_config JSON rows (accounts, leaderboard, circulars) to every user.

  return () => {
    window.removeEventListener("jobmaster_exam_participants_updated", handleCustom);
    window.removeEventListener("storage", handleStorage);
    if (bc) {
      try {
        bc.close();
      } catch (e) {}
    }
  };
}

