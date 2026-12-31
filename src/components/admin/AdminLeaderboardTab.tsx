"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowDown,
  Award,
  Calendar,
  Check,
  Flame,
  ListFilter,
  Pencil,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { LeaderboardUser } from "@/src/lib/leaderboard";
import ProVerifiedBadge from "@/src/components/ProVerifiedBadge";

interface AdminLeaderboardTabProps {
  users: LeaderboardUser[];
  activeProKeySet: Set<string>;
  lastSync: string;
  isLoading: boolean;
  isCleaningScores: boolean;
  onRefresh: (silent?: boolean) => void;
  onCleanScores: () => void;
  onEditUser: (user: LeaderboardUser) => void;
}

export default function AdminLeaderboardTab({
  users,
  activeProKeySet,
  lastSync,
  isLoading,
  isCleaningScores,
  onRefresh,
  onCleanScores,
  onEditUser,
}: AdminLeaderboardTabProps) {
  const [leaderboardSearchQuery, setLeaderboardSearchQuery] = useState("");
  const [adminLeaderboardSortPeriod, setAdminLeaderboardSortPeriod] = useState<
    "today" | "week" | "month" | "all_time"
  >("today");
  const [adminLeaderboardVisibleLimit, setAdminLeaderboardVisibleLimit] =
    useState<number>(10);

  const sortedLeaderboardUsers = useMemo(() => {
    const list = [...users];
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
  }, [users, adminLeaderboardSortPeriod]);

  const filteredLeaderboardUsers = useMemo(() => {
    if (!leaderboardSearchQuery.trim()) return sortedLeaderboardUsers;
    const q = leaderboardSearchQuery.toLowerCase().trim();
    return sortedLeaderboardUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.student_id && u.student_id.toLowerCase().includes(q))
    );
  }, [sortedLeaderboardUsers, leaderboardSearchQuery]);

  const visibleLeaderboardUsers = useMemo(() => {
    return filteredLeaderboardUsers.slice(0, adminLeaderboardVisibleLimit);
  }, [filteredLeaderboardUsers, adminLeaderboardVisibleLimit]);

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6">
        {/* Header & Server Sync Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#129AE8] shadow-xs shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base sm:text-lg text-slate-800 flex items-center gap-2">
                  <span>কুইজ লিডারবোর্ড ও ইউজার র‍্যাঙ্কিং</span>
                  <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-blue-100 text-[#129AE8]">
                    {users.length} জন প্রতিযোগী
                  </span>
                </h3>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  লাইভ কুইজ প্রতিযোগীদের সার্ভার স্কোর মনিটরিং ও র‍্যাঙ্ক ফিল্টারিং
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {lastSync && (
              <span className="text-[11px] font-bold text-slate-400 bg-slate-50 border border-slate-200/60 px-3 py-2 rounded-xl">
                সিঙ্ক: {lastSync}
              </span>
            )}

            <button
              onClick={onCleanScores}
              disabled={isCleaningScores}
              className="inline-flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              title="ডুপ্লিকেট স্কোর মুছে ফেলে ১ ইউজার = ১ রেকর্ড বজায় রাখুন"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isCleaningScores ? "অপ্টিমাইজ হচ্ছে..." : "স্কোর অপ্টিমাইজ"}</span>
            </button>

            <button
              onClick={() => onRefresh(false)}
              disabled={isLoading}
              className="inline-flex items-center gap-2 bg-[#129AE8] hover:bg-blue-700 text-white border border-blue-600 px-4 py-2 rounded-xl text-xs font-black cursor-pointer transition-all shadow-sm shadow-blue-600/20 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>{isLoading ? "লোড হচ্ছে..." : "সার্ভার রিফ্রেশ"}</span>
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
                <Flame
                  className={`w-4 h-4 ${
                    adminLeaderboardSortPeriod === "today"
                      ? "text-emerald-200"
                      : "text-emerald-600"
                  }`}
                />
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
                <Award
                  className={`w-4 h-4 ${
                    adminLeaderboardSortPeriod === "week"
                      ? "text-blue-200"
                      : "text-blue-600"
                  }`}
                />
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
                <Calendar
                  className={`w-4 h-4 ${
                    adminLeaderboardSortPeriod === "month"
                      ? "text-purple-200"
                      : "text-purple-600"
                  }`}
                />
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
                  ? "bg-[#129AE8] text-white border-[#129AE8] shadow-md shadow-blue-600/20 scale-[1.01]"
                  : "bg-blue-50/50 hover:bg-blue-50 text-blue-900 border-blue-200/70"
              }`}
            >
              <div className="flex items-center gap-2">
                <Trophy
                  className={`w-4 h-4 ${
                    adminLeaderboardSortPeriod === "all_time"
                      ? "text-blue-200"
                      : "text-[#129AE8]"
                  }`}
                />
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
              <ListFilter className="w-3.5 h-3.5 text-[#129AE8]" />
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
                      ? "bg-[#129AE8] text-white shadow-xs"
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
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl pl-10 pr-9 py-2 text-xs font-bold text-slate-800 focus:outline-none transition-all"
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
              সাজানো হয়েছে:{" "}
              <strong className="text-slate-800">
                {adminLeaderboardSortPeriod === "today"
                  ? "Today Score (আজকের স্কোর)"
                  : adminLeaderboardSortPeriod === "week"
                  ? "Week Score (সাপ্তাহিক স্কোর)"
                  : adminLeaderboardSortPeriod === "month"
                  ? "Month Score (মাসিক স্কোর)"
                  : "All Time Score (সর্বকালীন স্কোর)"}
              </strong>
            </span>
          </div>
          <div>
            প্রদর্শন:{" "}
            <span className="text-[#129AE8] font-black">
              {visibleLeaderboardUsers.length}
            </span>{" "}
            / {filteredLeaderboardUsers.length} জন
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-2xl shadow-2xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-black text-slate-500 uppercase border-b border-slate-200/80">
                <th className="p-3.5">র‍্যাঙ্ক ও ইউজার</th>
                <th className="p-3.5">স্টুডেন্ট আইডি</th>
                <th
                  className={`p-3.5 transition-colors ${
                    adminLeaderboardSortPeriod === "today"
                      ? "bg-emerald-50/70 text-emerald-900 font-extrabold"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span>Today Score</span>
                    {adminLeaderboardSortPeriod === "today" && (
                      <ArrowDown className="w-3 h-3 text-emerald-600" />
                    )}
                  </div>
                </th>
                <th
                  className={`p-3.5 transition-colors ${
                    adminLeaderboardSortPeriod === "week"
                      ? "bg-blue-50/70 text-blue-900 font-extrabold"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span>Week Score</span>
                    {adminLeaderboardSortPeriod === "week" && (
                      <ArrowDown className="w-3 h-3 text-blue-600" />
                    )}
                  </div>
                </th>
                <th
                  className={`p-3.5 transition-colors ${
                    adminLeaderboardSortPeriod === "month"
                      ? "bg-purple-50/70 text-purple-900 font-extrabold"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span>Month Score</span>
                    {adminLeaderboardSortPeriod === "month" && (
                      <ArrowDown className="w-3 h-3 text-purple-600" />
                    )}
                  </div>
                </th>
                <th
                  className={`p-3.5 transition-colors ${
                    adminLeaderboardSortPeriod === "all_time"
                      ? "bg-blue-50/70 text-blue-950 font-extrabold"
                      : ""
                  }`}
                >
                  <div className="flex items-center gap-1">
                    <span>All Time Score</span>
                    {adminLeaderboardSortPeriod === "all_time" && (
                      <ArrowDown className="w-3 h-3 text-[#129AE8]" />
                    )}
                  </div>
                </th>
                <th className="p-3.5 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-bold text-slate-700">
              {visibleLeaderboardUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="text-center py-12 text-slate-400 font-medium"
                  >
                    <Trophy className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    কোনো লিডারবোর্ড তথ্য পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                visibleLeaderboardUsers.map((user, idx) => {
                  const rank = idx + 1;
                  return (
                    <tr
                      key={user.id || idx}
                      className="hover:bg-slate-50/80 transition-colors"
                    >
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
                            <span className="font-black text-slate-400 text-xs">
                              {rank}
                            </span>
                          )}
                        </div>
                        <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <img
                            src={
                              user.avatar_url ||
                              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                                user.name
                              )}&background=f1f5f9&color=475569`
                            }
                            alt={user.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-extrabold text-slate-900 flex items-center gap-1">
                            <span className="truncate">{user.name}</span>
                            {(user.is_pro ||
                              (user.id &&
                                activeProKeySet.has(String(user.id).trim())) ||
                              (user.email &&
                                activeProKeySet.has(
                                  String(user.email).trim().toLowerCase()
                                ))) && <ProVerifiedBadge size="sm" />}
                          </div>
                          {user.updated_at && (
                            <div className="text-[10px] text-slate-400 font-normal">
                              আপডেট:{" "}
                              {new Date(user.updated_at).toLocaleDateString(
                                "bn-BD"
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 font-mono text-slate-500 font-bold">
                        {user.student_id || "—"}
                      </td>
                      <td
                        className={`p-3.5 font-black text-emerald-600 transition-colors ${
                          adminLeaderboardSortPeriod === "today"
                            ? "bg-emerald-50/40"
                            : ""
                        }`}
                      >
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-100">
                          {user.today_score || 0} pt
                        </span>
                      </td>
                      <td
                        className={`p-3.5 font-black text-blue-600 transition-colors ${
                          adminLeaderboardSortPeriod === "week"
                            ? "bg-blue-50/40"
                            : ""
                        }`}
                      >
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 border border-blue-100">
                          {user.week_score || 0} pt
                        </span>
                      </td>
                      <td
                        className={`p-3.5 font-black text-purple-600 transition-colors ${
                          adminLeaderboardSortPeriod === "month"
                            ? "bg-purple-50/40"
                            : ""
                        }`}
                      >
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-purple-50 border border-purple-100">
                          {user.month_score || 0} pt
                        </span>
                      </td>
                      <td
                        className={`p-3.5 font-black text-[#129AE8] transition-colors ${
                          adminLeaderboardSortPeriod === "all_time"
                            ? "bg-blue-50/40"
                            : ""
                        }`}
                      >
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-blue-50 border border-blue-100">
                          {user.all_time_score || 0} pt
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => onEditUser(user)}
                          className="bg-blue-50 hover:bg-blue-100 text-[#129AE8] font-black px-3.5 py-1.5 rounded-xl border border-blue-200/60 cursor-pointer transition-all inline-flex items-center gap-1.5 active:scale-95"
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
  );
}
