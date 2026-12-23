"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RotateCcw,
  Sparkles,
  Gift,
  Info,
} from "lucide-react";
import { toBanglaDigits } from "@/src/lib/exams";

interface AgeCheckerViewProps {
  soundEnabled?: boolean;
  onClickSound?: () => void;
}

interface ParsedDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

interface DateDiff {
  years: number;
  months: number;
  days: number;
  totalDays: number;
}

function getTodayBdInputValue(): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const d = parts.find((p) => p.type === "day")?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // fallback below
  }
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDateInput(value: string): ParsedDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

function daysInMonth(year: number, month1To12: number): number {
  return new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
}

function toUtcMs(d: ParsedDate): number {
  return Date.UTC(d.year, d.month - 1, d.day);
}

function addYearsClamped(d: ParsedDate, deltaYears: number): ParsedDate {
  const targetYear = d.year + deltaYears;
  const maxDay = daysInMonth(targetYear, d.month);
  return {
    year: targetYear,
    month: d.month,
    day: Math.min(d.day, maxDay),
  };
}

function diffCalendarDates(from: ParsedDate, to: ParsedDate): DateDiff | null {
  const fromMs = toUtcMs(from);
  const toMs = toUtcMs(to);
  if (toMs < fromMs) return null;

  let years = to.year - from.year;
  let months = to.month - from.month;
  let days = to.day - from.day;

  if (days < 0) {
    months -= 1;
    const prevMonthYear = to.month === 1 ? to.year - 1 : to.year;
    const prevMonth = to.month === 1 ? 12 : to.month - 1;
    days += daysInMonth(prevMonthYear, prevMonth);
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((toMs - fromMs) / 86_400_000);
  return { years, months, days, totalDays };
}

function formatDurationBn(diff: DateDiff): string {
  const parts: string[] = [];
  if (diff.years > 0) parts.push(`${toBanglaDigits(diff.years)} বছর`);
  if (diff.months > 0) parts.push(`${toBanglaDigits(diff.months)} মাস`);
  if (diff.days > 0 || parts.length === 0) parts.push(`${toBanglaDigits(diff.days)} দিন`);
  return parts.join(" ");
}

const BN_MONTHS = [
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
  "ডিসেম্বর",
];

function formatDateBn(d: ParsedDate): string {
  return `${toBanglaDigits(d.day)} ${BN_MONTHS[d.month - 1] || ""} ${toBanglaDigits(d.year)}`;
}

interface SplitDateParts {
  year: string;
  month: string;
  day: string;
}

interface SplitDateSelectorProps {
  idPrefix: string;
  value: SplitDateParts;
  onChange: (next: SplitDateParts) => void;
  minYear: number;
  maxYear: number;
  accent?: "orange" | "blue";
  order?: "ymd" | "dmy";
}

function SplitDateSelector({
  idPrefix,
  value,
  onChange,
  minYear,
  maxYear,
  accent = "orange",
  order = "ymd",
}: SplitDateSelectorProps) {
  const years = useMemo(() => {
    const arr: number[] = [];
    for (let y = maxYear; y >= minYear; y -= 1) {
      arr.push(y);
    }
    return arr;
  }, [minYear, maxYear]);

  const maxDays = useMemo(() => {
    const m = Number(value.month);
    if (!m || m < 1 || m > 12) return 31;
    const y = Number(value.year) || 2024; // default leap year if year not picked yet so Feb allows 29
    return daysInMonth(y, m);
  }, [value.year, value.month]);

  const days = useMemo(() => {
    const arr: number[] = [];
    for (let d = 1; d <= maxDays; d += 1) {
      arr.push(d);
    }
    return arr;
  }, [maxDays]);

  const focusClass =
    accent === "blue"
      ? "focus:border-blue-500 focus:ring-blue-50"
      : "focus:border-[#FF6A00] focus:ring-orange-100";

  const handleYearChange = (newYear: string) => {
    let nextDay = value.day;
    if (newYear && value.month && value.day) {
      const allowed = daysInMonth(Number(newYear), Number(value.month));
      if (Number(value.day) > allowed) nextDay = String(allowed);
    }
    onChange({ ...value, year: newYear, day: nextDay });
  };

  const handleMonthChange = (newMonth: string) => {
    let nextDay = value.day;
    if (newMonth && value.day) {
      const y = Number(value.year) || 2024;
      const allowed = daysInMonth(y, Number(newMonth));
      if (Number(value.day) > allowed) nextDay = String(allowed);
    }
    onChange({ ...value, month: newMonth, day: nextDay });
  };

  const handleDayChange = (newDay: string) => {
    onChange({ ...value, day: newDay });
  };

  const selectBaseClass = `w-full rounded-2xl border-2 border-slate-200 ${focusClass} focus:ring-4 bg-slate-50/70 px-2.5 sm:px-3 py-2.5 sm:py-3 text-xs sm:text-sm font-bold text-slate-900 outline-none transition-all cursor-pointer`;

  const yearField = (
    <div key="year" className="col-span-4 space-y-1">
      <label
        htmlFor={`${idPrefix}-year`}
        className="block text-[10.5px] font-extrabold text-slate-500 pl-1"
      >
        সাল
      </label>
      <select
        id={`${idPrefix}-year`}
        value={value.year}
        onChange={(e) => handleYearChange(e.target.value)}
        className={selectBaseClass}
      >
        <option value="">সাল</option>
        {years.map((y) => (
          <option key={y} value={String(y)}>
            {toBanglaDigits(y)}
          </option>
        ))}
      </select>
    </div>
  );

  const monthField = (
    <div key="month" className="col-span-5 space-y-1">
      <label
        htmlFor={`${idPrefix}-month`}
        className="block text-[10.5px] font-extrabold text-slate-500 pl-1"
      >
        মাস
      </label>
      <select
        id={`${idPrefix}-month`}
        value={value.month}
        onChange={(e) => handleMonthChange(e.target.value)}
        className={selectBaseClass}
      >
        <option value="">মাস</option>
        {BN_MONTHS.map((mName, idx) => (
          <option key={mName} value={String(idx + 1)}>
            {mName}
          </option>
        ))}
      </select>
    </div>
  );

  const dayField = (
    <div key="day" className="col-span-3 space-y-1">
      <label
        htmlFor={`${idPrefix}-day`}
        className="block text-[10.5px] font-extrabold text-slate-500 pl-1"
      >
        দিন
      </label>
      <select
        id={`${idPrefix}-day`}
        value={value.day}
        onChange={(e) => handleDayChange(e.target.value)}
        className={selectBaseClass}
      >
        <option value="">দিন</option>
        {days.map((d) => (
          <option key={d} value={String(d)}>
            {toBanglaDigits(d)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="grid grid-cols-12 gap-2">
      {order === "dmy" ? (
        <>
          {dayField}
          {monthField}
          {yearField}
        </>
      ) : (
        <>
          {yearField}
          {monthField}
          {dayField}
        </>
      )}
    </div>
  );
}

function partsToDateInput(parts: SplitDateParts): string {
  if (!parts.year || !parts.month || !parts.day) return "";
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function dateInputToParts(value: string): SplitDateParts {
  const parsed = parseDateInput(value);
  if (!parsed) return { year: "", month: "", day: "" };
  return {
    year: String(parsed.year),
    month: String(parsed.month),
    day: String(parsed.day),
  };
}

export default function AgeCheckerView({ onClickSound }: AgeCheckerViewProps) {
  const todayStr = useMemo(() => getTodayBdInputValue(), []);
  const todayParts = useMemo(() => dateInputToParts(todayStr), [todayStr]);
  const currentYear = Number(todayParts.year) || new Date().getFullYear();

  const [birthParts, setBirthParts] = useState<SplitDateParts>({
    year: "",
    month: "",
    day: "",
  });
  const [targetParts, setTargetParts] = useState<SplitDateParts>(() =>
    dateInputToParts(getTodayBdInputValue())
  );

  const birthDate = useMemo(() => partsToDateInput(birthParts), [birthParts]);
  const targetDate = useMemo(() => partsToDateInput(targetParts), [targetParts]);
  const hasAnyBirthSelection = Boolean(birthParts.year || birthParts.month || birthParts.day);

  const calculation = useMemo(() => {
    const dob = parseDateInput(birthDate);
    const ref = parseDateInput(targetDate);
    if (!dob || !ref) return { state: "empty" as const };

    const age = diffCalendarDates(dob, ref);
    if (!age) {
      return { state: "invalid_future" as const, dob, ref };
    }

    const totalMonths = age.years * 12 + age.months;
    const totalWeeks = Math.floor(age.totalDays / 7);

    // Next birthday countdown relative to targetDate
    let nextBirthday = addYearsClamped(dob, ref.year - dob.year);
    if (toUtcMs(nextBirthday) < toUtcMs(ref)) {
      nextBirthday = addYearsClamped(dob, ref.year - dob.year + 1);
    }
    const isBirthdayToday =
      nextBirthday.year === ref.year &&
      nextBirthday.month === ref.month &&
      nextBirthday.day === ref.day;
    const daysToNextBirthday = Math.round((toUtcMs(nextBirthday) - toUtcMs(ref)) / 86_400_000);

    // Government job eligibility (standard 18 - 32 years)
    const eighteenthDate = addYearsClamped(dob, 18);
    const thirtySecondDate = addYearsClamped(dob, 32);

    const isUnder18 = age.years < 18;
    const isOver32 =
      age.years > 32 || (age.years === 32 && (age.months > 0 || age.days > 0));

    let eligibilityStatus: "under_18" | "eligible" | "over_32" = "eligible";
    let detailDiff: DateDiff | null = null;
    if (isUnder18) {
      eligibilityStatus = "under_18";
      detailDiff = diffCalendarDates(ref, eighteenthDate);
    } else if (isOver32) {
      eligibilityStatus = "over_32";
      detailDiff = diffCalendarDates(thirtySecondDate, ref);
    } else {
      eligibilityStatus = "eligible";
      detailDiff = diffCalendarDates(ref, thirtySecondDate);
    }

    return {
      state: "ready" as const,
      dob,
      ref,
      age,
      totalMonths,
      totalWeeks,
      isBirthdayToday,
      daysToNextBirthday,
      eligibilityStatus,
      detailDiff,
      eighteenthDate,
      thirtySecondDate,
    };
  }, [birthDate, targetDate]);

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#FF6A00] via-[#FF5500] to-[#E54800] p-4 sm:p-5 text-white shadow-lg shadow-orange-500/20">
        <div className="absolute -top-10 -right-8 w-36 h-36 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute -bottom-8 -left-6 w-28 h-28 rounded-full bg-amber-300/15 pointer-events-none" />
        <div className="relative flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs border border-white/25 flex items-center justify-center shrink-0">
            <Calendar className="w-5.5 h-5.5 stroke-[2.3px]" />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="font-black text-base sm:text-lg leading-tight tracking-tight">
              সরকারি চাকরির বয়স যাচাই
            </h2>
            <p className="text-[11.5px] sm:text-xs font-medium text-white/90 leading-snug">
              জন্ম তারিখ ও হিসাবের তারিখ সিলেক্ট করলেই সাথে সাথে আপনার সঠিক বয়স (বছর, মাস, দিন) ও চাকরির যোগ্যতা দেখাবে।
            </p>
          </div>
        </div>
      </div>

      {/* Date Picker Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-4 sm:p-5 shadow-xs space-y-5">
        {/* Birth Date Selector (Year -> Month -> Day) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700 min-w-0">
              <Gift className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
              <span className="truncate">আপনার জন্ম তারিখ নির্বাচন করুন</span>
            </div>
            {(hasAnyBirthSelection || targetDate !== todayStr) && (
              <button
                type="button"
                onClick={() => {
                  onClickSound?.();
                  setBirthParts({ year: "", month: "", day: "" });
                  setTargetParts(todayParts);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200/80 px-2.5 py-1 rounded-xl transition-colors cursor-pointer active:scale-95 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>রিসেট করুন</span>
              </button>
            )}
          </div>
          <SplitDateSelector
            idPrefix="age-dob"
            value={birthParts}
            onChange={(next) => {
              onClickSound?.();
              setBirthParts(next);
            }}
            minYear={1945}
            maxYear={currentYear}
            accent="orange"
            order="ymd"
          />
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100" />

        {/* Target / Current Date Selector (Day -> Month -> Year) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <Clock className="w-3.5 h-3.5 text-blue-600" />
              <span>বর্তমান / হিসাবের তারিখ</span>
            </div>
            {targetDate !== todayStr && (
              <button
                type="button"
                onClick={() => {
                  onClickSound?.();
                  setTargetParts(todayParts);
                }}
                className="text-[11px] font-extrabold text-[#FF6A00] hover:text-[#E05E00] bg-orange-50 hover:bg-orange-100 border border-orange-200/80 px-2.5 py-0.5 rounded-full transition-colors cursor-pointer"
              >
                আজকের তারিখ
              </button>
            )}
          </div>
          <SplitDateSelector
            idPrefix="age-target"
            value={targetParts}
            onChange={(next) => {
              onClickSound?.();
              setTargetParts(next);
            }}
            minYear={1950}
            maxYear={currentYear + 25}
            accent="blue"
            order="dmy"
          />
          <p className="text-[11px] font-semibold text-slate-400">
            চাইলে সার্কুলারের শেষ তারিখ অনুযায়ী হিসাবের তারিখ পরিবর্তন করতে পারবেন।
          </p>
        </div>
      </div>

      {/* Empty Prompt State */}
      {calculation.state === "empty" && (
        <div className="bg-orange-50/60 border border-dashed border-orange-200 rounded-3xl p-5 sm:p-6 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-white border border-orange-100 text-[#FF6A00] flex items-center justify-center mx-auto shadow-xs">
            <Sparkles className="w-5.5 h-5.5" />
          </div>
          <p className="text-sm font-black text-slate-800">
            উপরে জন্ম তারিখ সিলেক্ট করুন
          </p>
          <p className="text-xs font-semibold text-slate-500 leading-relaxed max-w-xs mx-auto">
            সিলেক্ট করা মাত্রই নিচে আপনার বর্তমান বয়স (বছর, মাস, দিন) ও সরকারি চাকরির যোগ্যতা দেখা যাবে।
          </p>
        </div>
      )}

      {/* Future DOB Warning */}
      {calculation.state === "invalid_future" && (
        <div className="bg-rose-50 border border-rose-200 rounded-3xl p-4 sm:p-5 flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-black text-rose-800">
              সঠিক তারিখ নির্বাচন করুন
            </h3>
            <p className="text-xs font-semibold text-rose-700 leading-relaxed">
              জন্ম তারিখ ({formatDateBn(calculation.dob)}) হিসাবের তারিখের ({formatDateBn(calculation.ref)}) পরে হতে পারে না। অনুগ্রহ করে সঠিক তারিখ দিন।
            </p>
          </div>
        </div>
      )}

      {/* Result State */}
      {calculation.state === "ready" && (
        <div className="space-y-3.5 animate-fade-in">
          {/* Exact Age Card (Year / Month / Day) */}
          <div className="bg-white border border-orange-100 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-black text-slate-800">
                আপনার বর্তমান বয়স
              </h3>
              <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                {formatDateBn(calculation.ref)} পর্যন্ত
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-gradient-to-b from-orange-50 to-orange-100/70 border border-orange-200/80 py-3.5 px-2 text-center">
                <div className="text-2xl sm:text-3xl font-black text-[#FF6A00] leading-none">
                  {toBanglaDigits(calculation.age.years)}
                </div>
                <div className="text-[11px] sm:text-xs font-extrabold text-orange-800 mt-1.5">
                  বছর
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-b from-blue-50 to-blue-100/60 border border-blue-200/80 py-3.5 px-2 text-center">
                <div className="text-2xl sm:text-3xl font-black text-blue-600 leading-none">
                  {toBanglaDigits(calculation.age.months)}
                </div>
                <div className="text-[11px] sm:text-xs font-extrabold text-blue-800 mt-1.5">
                  মাস
                </div>
              </div>

              <div className="rounded-2xl bg-gradient-to-b from-emerald-50 to-emerald-100/60 border border-emerald-200/80 py-3.5 px-2 text-center">
                <div className="text-2xl sm:text-3xl font-black text-emerald-600 leading-none">
                  {toBanglaDigits(calculation.age.days)}
                </div>
                <div className="text-[11px] sm:text-xs font-extrabold text-emerald-800 mt-1.5">
                  দিন
                </div>
              </div>
            </div>
          </div>

          {/* Government Job Eligibility Card */}
          {calculation.eligibilityStatus === "eligible" && (
            <div className="rounded-3xl bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 p-4 sm:p-5 flex items-start gap-3 shadow-xs">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/25">
                <CheckCircle2 className="w-6 h-6 stroke-[2.3px]" />
              </div>
              <div className="min-w-0 space-y-1">
                <span className="inline-block text-[10px] font-black uppercase tracking-wide bg-emerald-200/80 text-emerald-900 px-2 py-0.5 rounded-full">
                  যোগ্য (Eligible)
                </span>
                <h4 className="text-sm sm:text-base font-black text-emerald-900 leading-snug">
                  আপনি সরকারি চাকরির জন্য যোগ্য!
                </h4>
                <p className="text-xs font-semibold text-emerald-800/90 leading-relaxed">
                  আপনার বয়স সাধারণ সরকারি চাকরির বয়সসীমা (১৮–৩২ বছর) এর মধ্যে রয়েছে।
                  {calculation.detailDiff && (
                    <>
                      {" "}৩২ বছর পূর্ণ হতে বাকি{" "}
                      <strong className="font-black text-emerald-950">
                        {formatDurationBn(calculation.detailDiff)}
                      </strong>{" "}
                      ({formatDateBn(calculation.thirtySecondDate)})।
                    </>
                  )}
                </p>
              </div>
            </div>
          )}

          {calculation.eligibilityStatus === "under_18" && (
            <div className="rounded-3xl bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 p-4 sm:p-5 flex items-start gap-3 shadow-xs">
              <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/25">
                <AlertTriangle className="w-6 h-6 stroke-[2.3px]" />
              </div>
              <div className="min-w-0 space-y-1">
                <span className="inline-block text-[10px] font-black uppercase tracking-wide bg-amber-200/80 text-amber-900 px-2 py-0.5 rounded-full">
                  বয়স হয়নি (১৮ বছরের কম)
                </span>
                <h4 className="text-sm sm:text-base font-black text-amber-900 leading-snug">
                  সরকারি চাকরির জন্য এখনো বয়স হয়নি
                </h4>
                <p className="text-xs font-semibold text-amber-900/85 leading-relaxed">
                  আপনার বয়স ১৮ বছরের কম হওয়ায় এখনো সরকারি চাকরির জন্য যোগ্য নন।
                  {calculation.detailDiff && (
                    <>
                      {" "}১৮ বছর পূর্ণ হতে বাকি{" "}
                      <strong className="font-black text-amber-950">
                        {formatDurationBn(calculation.detailDiff)}
                      </strong>{" "}
                      ({formatDateBn(calculation.eighteenthDate)})।
                    </>
                  )}
                </p>
              </div>
            </div>
          )}

          {calculation.eligibilityStatus === "over_32" && (
            <div className="rounded-3xl bg-gradient-to-r from-rose-50 to-red-50 border-2 border-rose-200 p-4 sm:p-5 flex items-start gap-3 shadow-xs">
              <div className="w-11 h-11 rounded-2xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-rose-500/25">
                <AlertTriangle className="w-6 h-6 stroke-[2.3px]" />
              </div>
              <div className="min-w-0 space-y-1">
                <span className="inline-block text-[10px] font-black uppercase tracking-wide bg-rose-200/80 text-rose-900 px-2 py-0.5 rounded-full">
                  বয়সসীমা অতিক্রম (৩২ বছরের বেশি)
                </span>
                <h4 className="text-sm sm:text-base font-black text-rose-900 leading-snug">
                  সরকারি চাকরির বয়সসীমা পার হয়ে গেছে
                </h4>
                <p className="text-xs font-semibold text-rose-800/90 leading-relaxed">
                  আপনার বয়স ৩২ বছরের বেশি হওয়ায় সাধারণ সরকারি চাকরির বয়সসীমা অতিক্রম করেছেন।
                  {calculation.detailDiff && (
                    <>
                      {" "}৩২ বছরের পর অতিক্রান্ত হয়েছে{" "}
                      <strong className="font-black text-rose-950">
                        {formatDurationBn(calculation.detailDiff)}
                      </strong>{" "}
                      ।
                    </>
                  )}
                </p>
              </div>
            </div>
          )}

          {/* Extra Stats Grid */}
          <div className="bg-white border border-slate-100 rounded-3xl p-4 shadow-xs grid grid-cols-2 gap-2.5 text-center">
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
              <div className="text-[11px] font-bold text-slate-500">মোট মাস</div>
              <div className="text-base sm:text-lg font-black text-slate-800 mt-0.5">
                {toBanglaDigits(calculation.totalMonths)}
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
              <div className="text-[11px] font-bold text-slate-500">মোট সপ্তাহ</div>
              <div className="text-base sm:text-lg font-black text-slate-800 mt-0.5">
                {toBanglaDigits(calculation.totalWeeks)}
              </div>
            </div>
            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
              <div className="text-[11px] font-bold text-slate-500">মোট দিন</div>
              <div className="text-base sm:text-lg font-black text-slate-800 mt-0.5">
                {toBanglaDigits(calculation.age.totalDays)}
              </div>
            </div>
            <div className="bg-orange-50/70 rounded-2xl p-3 border border-orange-100">
              <div className="text-[11px] font-bold text-orange-700">পরবর্তী জন্মদিন</div>
              <div className="text-sm sm:text-base font-black text-[#FF6A00] mt-0.5">
                {calculation.isBirthdayToday
                  ? "আজকে! 🎉"
                  : `${toBanglaDigits(calculation.daysToNextBirthday)} দিন পর`}
              </div>
            </div>
          </div>

          {/* Info Note */}
          <div className="bg-slate-50 border border-slate-200/70 rounded-2xl px-3.5 py-2.5 flex items-start gap-2 text-[11px] font-semibold text-slate-500 leading-relaxed">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <span>
              সাধারণ সরকারি চাকরির স্বাভাবিক বয়সসীমা ১৮–৩২ বছর অনুযায়ী এই হিসাব দেখানো হয়েছে। বিশেষ কোটা বা সার্কুলারভেদে বয়সসীমা ভিন্ন হতে পারে।
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
