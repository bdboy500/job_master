"use client";

import {
  CheckCircle2,
  Eye,
  LayoutGrid,
  SkipForward,
  Target,
  XCircle,
} from "lucide-react";
import { toBanglaDigits } from "../lib/exams";
import { UserQuestionStats, calculateStatsMetrics } from "../lib/user_stats";

interface ProfileDashboardStatsProps {
  stats: UserQuestionStats;
}

export default function ProfileDashboardStats({ stats }: ProfileDashboardStatsProps) {
  const {
    totalSeen,
    correct,
    wrong,
    skipped,
    correctPct,
    wrongPct,
    skippedPct,
    attempted,
    accuracyPct,
  } = calculateStatsMetrics(stats);

  const accuracyTheme =
    attempted === 0
      ? {
          text: "text-slate-600",
          bar: "bg-slate-300",
          bg: "bg-slate-50 border-slate-200/80",
          badge: "bg-slate-100 text-slate-600",
        }
      : accuracyPct >= 71
      ? {
          text: "text-emerald-700",
          bar: "bg-emerald-500",
          bg: "bg-emerald-50/70 border-emerald-200/70",
          badge: "bg-emerald-100 text-emerald-700",
        }
      : accuracyPct >= 51
      ? {
          text: "text-blue-700",
          bar: "bg-blue-500",
          bg: "bg-blue-50/70 border-blue-200/70",
          badge: "bg-blue-100 text-blue-700",
        }
      : accuracyPct >= 40
      ? {
          text: "text-yellow-700",
          bar: "bg-yellow-400",
          bg: "bg-yellow-50/70 border-yellow-200/80",
          badge: "bg-yellow-100 text-yellow-700",
        }
      : {
          text: "text-rose-700",
          bar: "bg-rose-500",
          bg: "bg-rose-50/70 border-rose-200/70",
          badge: "bg-rose-100 text-rose-700",
        };

  const performanceMessage =
    attempted === 0
      ? "এখনও কোনো প্রশ্নের উত্তর দেওয়া হয়নি"
      : accuracyPct < 40
      ? "আপনার পারফরম্যান্স খুবই খারাপ"
      : accuracyPct < 60
      ? "আপনার পারফরম্যান্স সন্তোষজনক নয়"
      : accuracyPct < 70
      ? "আপনার পারফরম্যান্স সন্তোষজনক"
      : "আপনার পারফরম্যান্স অসাধারণ";

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl shadow-2xs overflow-hidden">
      {/* Header Row */}
      <div className="px-4 py-3.5 flex items-center gap-3 border-b border-slate-100 bg-orange-50/40">
        <div className="w-9 h-9 rounded-xl bg-orange-100/80 text-[#FF6A00] flex items-center justify-center shrink-0">
          <LayoutGrid className="w-4.5 h-4.5 stroke-[2.2]" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm sm:text-[15px] font-black text-slate-800 leading-tight">
            রেজাল্ট বোর্ড
          </h3>
          <p className="text-[10px] sm:text-[11px] font-semibold text-slate-500 leading-tight mt-0.5">
            আপনার মোট কুইজ ও পরীক্ষার ফলাফল
          </p>
        </div>
      </div>

      {/* Stats Body */}
      <div className="p-3.5 sm:p-4 space-y-3">
        {/* 2x2 Summary Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          {/* Total Seen */}
          <div className="bg-slate-50/90 border border-slate-200/70 rounded-xl px-3 py-2.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-slate-500 leading-tight">
                মোট প্রশ্ন
              </p>
              <p className="text-base sm:text-lg font-black text-slate-900 leading-tight mt-1 tabular-nums">
                {toBanglaDigits(totalSeen)}
              </p>
            </div>
            <div className="w-7 h-7 rounded-lg bg-white border border-slate-200/70 flex items-center justify-center text-slate-500 shrink-0">
              <Eye className="w-3.5 h-3.5 stroke-[2.3]" />
            </div>
          </div>

          {/* Correct */}
          <div className="bg-emerald-50/70 border border-emerald-200/70 rounded-xl px-3 py-2.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-emerald-700 leading-tight">
                সঠিক উত্তর
              </p>
              <div className="flex items-baseline gap-1.5 mt-1 flex-wrap">
                <span className="text-base sm:text-lg font-black text-emerald-800 leading-tight tabular-nums">
                  {toBanglaDigits(correct)}
                </span>
                <span className="text-[11px] font-extrabold text-emerald-600 tabular-nums">
                  ({toBanglaDigits(correctPct)}%)
                </span>
              </div>
            </div>
            <div className="w-7 h-7 rounded-lg bg-white border border-emerald-200/70 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[2.3]" />
            </div>
          </div>

          {/* Wrong */}
          <div className="bg-rose-50/70 border border-rose-200/70 rounded-xl px-3 py-2.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-rose-700 leading-tight">
                ভুল উত্তর
              </p>
              <div className="flex items-baseline gap-1.5 mt-1 flex-wrap">
                <span className="text-base sm:text-lg font-black text-rose-800 leading-tight tabular-nums">
                  {toBanglaDigits(wrong)}
                </span>
                <span className="text-[11px] font-extrabold text-rose-600 tabular-nums">
                  ({toBanglaDigits(wrongPct)}%)
                </span>
              </div>
            </div>
            <div className="w-7 h-7 rounded-lg bg-white border border-rose-200/70 flex items-center justify-center text-rose-600 shrink-0">
              <XCircle className="w-3.5 h-3.5 stroke-[2.3]" />
            </div>
          </div>

          {/* Skipped */}
          <div className="bg-amber-50/70 border border-amber-200/70 rounded-xl px-3 py-2.5 flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-amber-700 leading-tight">
                এড়িয়ে গেছেন
              </p>
              <div className="flex items-baseline gap-1.5 mt-1 flex-wrap">
                <span className="text-base sm:text-lg font-black text-amber-800 leading-tight tabular-nums">
                  {toBanglaDigits(skipped)}
                </span>
                <span className="text-[11px] font-extrabold text-amber-600 tabular-nums">
                  ({toBanglaDigits(skippedPct)}%)
                </span>
              </div>
            </div>
            <div className="w-7 h-7 rounded-lg bg-white border border-amber-200/70 flex items-center justify-center text-amber-600 shrink-0">
              <SkipForward className="w-3.5 h-3.5 stroke-[2.3]" />
            </div>
          </div>
        </div>

        {/* Performance / Accuracy section (Correct vs Wrong only) */}
        <div className={`rounded-xl border p-3 space-y-2 ${accuracyTheme.bg}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${accuracyTheme.badge}`}>
                <Target className="w-3.5 h-3.5 stroke-[2.3]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-[13px] font-black text-slate-800 leading-tight">
                  আপনার পারফরম্যান্স
                </p>
                <p className="text-[10px] font-semibold text-slate-500 leading-tight mt-0.5">
                  শুধু সঠিক ও ভুল উত্তরের ভিত্তিতে
                </p>
              </div>
            </div>
            <span className={`text-lg sm:text-xl font-black leading-none tabular-nums shrink-0 ${accuracyTheme.text}`}>
              {toBanglaDigits(accuracyPct)}%
            </span>
          </div>

          <div className="w-full h-2.5 rounded-full bg-white/90 border border-slate-200/60 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${accuracyTheme.bar}`}
              style={{ width: `${accuracyPct}%` }}
            />
          </div>

          <div className="space-y-1 pt-0.5 text-center">
            <p className={`text-xs sm:text-[13px] font-extrabold leading-snug ${accuracyTheme.text}`}>
              {performanceMessage}
            </p>
            <p className="text-[10.5px] sm:text-[11px] font-semibold text-slate-600 leading-snug">
              সরকারি চাকরির জন্য ৭০%-এর বেশি পারফরম্যান্স থাকা প্রয়োজন।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
