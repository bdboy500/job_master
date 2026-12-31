"use client";

import React from "react";
import {
  BookOpen,
  Calculator,
  Globe,
  GraduationCap,
  FileText,
  Briefcase,
  Users,
  ShieldCheck,
  Zap,
  Award,
  Flame,
  Sparkles,
  Layers,
  Grid,
  Tag,
  Compass,
  HelpCircle,
  Newspaper,
  TrendingUp,
  Laptop,
  Monitor,
  FlaskConical,
  Atom,
  Book,
} from "lucide-react";
import type { Question } from "@/src/data";
import {
  isQuestionBankSubject,
  QUESTION_BANK_SUBJECT_VARIANTS,
  toBanglaDigits,
} from "@/src/lib/exams";
import { extractQuestionMediaFields } from "@/src/lib/question_media";

export function renderPrepIcon(iconName?: string, className = "w-5 h-5 stroke-[2.2px]") {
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

export const ADMIN_ACTIVE_TAB_KEY = "jobmaster_admin_active_tab_v1";
export const VALID_ADMIN_TABS = [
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
  "job_circulars",
  "pdf_section",
  "switches",
  "leaderboard",
  "notifications",
  "staff",
  "privacy_policies",
] as const;
export type AdminDashboardTab = (typeof VALID_ADMIN_TABS)[number];

export function isValidAdminTab(value: string | null | undefined): value is AdminDashboardTab {
  return Boolean(value && (VALID_ADMIN_TABS as readonly string[]).includes(value));
}

export function readPersistedAdminTab(): AdminDashboardTab | null {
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

export function formatDisplayDate(dateTimeStr: string): string {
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

export function formatAdminExamDateTime(raw?: string | null): string | null {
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

export function getNowLocalDateTimeStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function getTodayEndDateTimeStr(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T23:59`;
}

export const BN_MONTH_OPTIONS = [
  { value: 1, label: "জানুয়ারি (01)" },
  { value: 2, label: "ফেব্রুয়ারি (02)" },
  { value: 3, label: "মার্চ (03)" },
  { value: 4, label: "এপ্রিল (04)" },
  { value: 5, label: "মে (05)" },
  { value: 6, label: "জুন (06)" },
  { value: 7, label: "জুলাই (07)" },
  { value: 8, label: "আগস্ট (08)" },
  { value: 9, label: "সেপ্টেম্বর (09)" },
  { value: 10, label: "অক্টোবর (10)" },
  { value: 11, label: "নভেম্বর (11)" },
  { value: 12, label: "ডিসেম্বর (12)" },
];

export function getBanglaDayPeriodLabel(hour24: number): string {
  if (hour24 >= 0 && hour24 <= 3) return "রাত";
  if (hour24 >= 4 && hour24 <= 5) return "ভোর";
  if (hour24 >= 6 && hour24 <= 11) return "সকাল";
  if (hour24 >= 12 && hour24 <= 14) return "দুপুর";
  if (hour24 >= 15 && hour24 <= 17) return "বিকাল";
  if (hour24 >= 18 && hour24 <= 19) return "সন্ধ্যা";
  return "রাত";
}

export function parseSplitDateTime(value: string, fallbackHour = 0, fallbackMinute = 0) {
  const m = String(value || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (m) {
    return {
      year: Number(m[1]),
      month: Math.min(12, Math.max(1, Number(m[2]))),
      day: Math.min(31, Math.max(1, Number(m[3]))),
      hour: Math.min(23, Math.max(0, Number(m[4]))),
      minute: Math.min(59, Math.max(0, Number(m[5]))),
    };
  }
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    hour: fallbackHour,
    minute: fallbackMinute,
  };
}

export function formatBanglaDateTimePreview(year: number, month: number, day: number, hour24: number, minute: number): string {
  const monthName = BN_MONTH_OPTIONS.find((m) => m.value === month)?.label.split(" (")[0] || String(month);
  const ampm = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  const period = getBanglaDayPeriodLabel(hour24);
  const minStr = String(minute).padStart(2, "0");
  return `${toBanglaDigits(day)} ${monthName} ${toBanglaDigits(year)}, ${period} ${toBanglaDigits(hour12)}:${toBanglaDigits(minStr)} ${ampm}`;
}

export function AdminSplitDateTimePicker({
  value,
  onChange,
  defaultHour = 0,
  defaultMinute = 0,
}: {
  value: string;
  onChange: (nextVal: string) => void;
  defaultHour?: number;
  defaultMinute?: number;
}) {
  const parsed = parseSplitDateTime(value, defaultHour, defaultMinute);
  const currentYear = new Date().getFullYear();
  const baseYears: number[] = [];
  for (let y = currentYear - 5; y <= currentYear + 5; y++) {
    baseYears.push(y);
  }
  if (!baseYears.includes(parsed.year)) {
    baseYears.push(parsed.year);
    baseYears.sort((a, b) => a - b);
  }

  const maxDayInMonth = new Date(parsed.year, parsed.month, 0).getDate();
  const clampedDay = Math.min(parsed.day, maxDayInMonth);
  const days = Array.from({ length: maxDayInMonth }, (_, i) => i + 1);
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = Array.from({ length: 60 }, (_, i) => i);

  const emitChange = (y: number, m: number, d: number, h: number, min: number) => {
    const safeMaxDay = new Date(y, m, 0).getDate();
    const safeDay = Math.min(d, safeMaxDay);
    const out = `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}T${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
    onChange(out);
  };

  const selectClass =
    "w-full bg-white border border-slate-200 focus:border-purple-500 focus:outline-none rounded-xl px-2 py-2 text-xs font-bold text-slate-800 shadow-2xs cursor-pointer";

  return (
    <div className="space-y-2 bg-white/80 border border-slate-200/90 rounded-2xl p-2.5 shadow-2xs">
      {/* Row 1: Year / Month / Day */}
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-0.5">
          <span className="text-[10px] font-extrabold text-slate-500 block pl-0.5">সাল</span>
          <select
            value={parsed.year}
            onChange={(e) => emitChange(Number(e.target.value), parsed.month, clampedDay, parsed.hour, parsed.minute)}
            className={selectClass}
            aria-label="সাল"
          >
            {baseYears.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-extrabold text-slate-500 block pl-0.5">মাস</span>
          <select
            value={parsed.month}
            onChange={(e) => emitChange(parsed.year, Number(e.target.value), clampedDay, parsed.hour, parsed.minute)}
            className={selectClass}
            aria-label="মাস"
          >
            {BN_MONTH_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-extrabold text-slate-500 block pl-0.5">তারিখ</span>
          <select
            value={clampedDay}
            onChange={(e) => emitChange(parsed.year, parsed.month, Number(e.target.value), parsed.hour, parsed.minute)}
            className={selectClass}
            aria-label="তারিখ"
          >
            {days.map((d) => (
              <option key={d} value={d}>{String(d).padStart(2, "0")}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Row 2: Hour (24h) / Minute */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-0.5">
          <span className="text-[10px] font-extrabold text-slate-500 block pl-0.5">ঘণ্টা (২৪ ঘণ্টা: 0–23)</span>
          <select
            value={parsed.hour}
            onChange={(e) => emitChange(parsed.year, parsed.month, clampedDay, Number(e.target.value), parsed.minute)}
            className={selectClass}
            aria-label="ঘণ্টা"
          >
            {hours.map((h) => (
              <option key={h} value={h}>{String(h).padStart(2, "0")}</option>
            ))}
          </select>
        </div>

        <div className="space-y-0.5">
          <span className="text-[10px] font-extrabold text-slate-500 block pl-0.5">মিনিট (0–59)</span>
          <select
            value={parsed.minute}
            onChange={(e) => emitChange(parsed.year, parsed.month, clampedDay, parsed.hour, Number(e.target.value))}
            className={selectClass}
            aria-label="মিনিট"
          >
            {minutes.map((min) => (
              <option key={min} value={min}>{String(min).padStart(2, "0")}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Bangladesh Time AM/PM Preview */}
      <div className="flex items-center justify-between gap-2 bg-purple-50/90 border border-purple-200/80 rounded-xl px-2.5 py-1.5 text-[11px] font-extrabold text-purple-800">
        <span className="text-purple-600 shrink-0">বাংলাদেশ সময়:</span>
        <span className="truncate">
          {formatBanglaDateTimePreview(parsed.year, parsed.month, clampedDay, parsed.hour, parsed.minute)}
        </span>
      </div>
    </div>
  );
}

export function toDateTimeLocalInput(dateInput?: string | Date | null, fallback?: string): string {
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

export function formatQuestionShortDateDdMmYy(rawDate?: string | Date | null): string | null {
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

export function normalizeQuestion(q: any): Question {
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

export function matchesSubject(questionSubject: string, targetSubjects: string[]): boolean {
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

export function getSubjectVariants(subject: string): string[] {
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

export interface AdminUser {
  id: string;
  email: string;
  full_name?: string;
  phone_number?: string;
  student_id?: string;
  role: string;
  status: "Active" | "Banned";
  created_at?: string;
}

export interface AdminOffer {
  id: string;
  title: string;
  description: string;
  active: boolean;
}
