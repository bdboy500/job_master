"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { ArrowLeft, Crown, Trophy, Sparkles, RefreshCw, Award, CheckCircle2, ChevronDown, GraduationCap, Users } from "lucide-react";
import { LeaderboardUser, fetchLeaderboard, getCachedLeaderboardSnapshot, normalizeEmail, computeRollingWindowScores, mergeScoreEvents } from "@/src/lib/leaderboard";
import LeaderboardSkeleton from "./LeaderboardSkeleton";
import { QuizGiftBanner, QuizGiftRulesModal } from "./QuizGiftBanner";
import ProVerifiedBadge from "./ProVerifiedBadge";

interface LeaderboardViewProps {
  onBack: () => void;
  currentUserProfile?: {
    id: string;
    email?: string;
    full_name: string;
    avatar_url?: string;
    student_id?: string;
  } | null;
  userEmail?: string;
  profileAvatarUrl?: string;
  isCurrentUserPro?: boolean;
  refreshSignal?: number;
  onLoadingChange?: (loading: boolean) => void;
}

export default function LeaderboardView({
  onBack,
  currentUserProfile,
  userEmail,
  profileAvatarUrl,
  isCurrentUserPro = false,
  refreshSignal = 0,
  onLoadingChange,
}: LeaderboardViewProps) {
  const [activeTab, setActiveTab] = useState<"Today" | "Week" | "Month" | "All Time">("Week");
  const [leaderboardUsers, setLeaderboardUsers] = useState<LeaderboardUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [userScore, setUserScore] = useState<number | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(10);
  const [showGiftRulesModal, setShowGiftRulesModal] = useState<boolean>(false);
  const [nowTickMs, setNowTickMs] = useState<number>(() => Date.now());
  const requestSeqRef = useRef<number>(0);
  const hasLoadedUsersRef = useRef<boolean>(false);
  const prevRefreshSignalRef = useRef<number>(refreshSignal);

  // Tick every 60s so scores older than 24h/7d/30d roll off live minute-by-minute while Rankings is open
  useEffect(() => {
    const id = setInterval(() => setNowTickMs(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const loadData = async (force = false) => {
    const reqId = ++requestSeqRef.current;
    // Only show full skeleton / blocking spinner when there are no cached users yet or user explicitly forced refresh
    if (!hasLoadedUsersRef.current) {
      setIsLoading(true);
      setUserRank(null);
      setUserScore(null);
    }
    if (force || !hasLoadedUsersRef.current) {
      onLoadingChange?.(true);
    }
    try {
      // Compact public payload (active competitors only, cached on client & server)
      const users = await fetchLeaderboard(force, { compact: true });
      if (reqId !== requestSeqRef.current) return;
      if (users.length > 0 || !hasLoadedUsersRef.current) {
        setLeaderboardUsers(users);
        hasLoadedUsersRef.current = users.length > 0;
      }
      setIsLoading(false);
    } catch (err) {
      console.warn("Error loading leaderboard data:", err);
      const fallbackUsers = await fetchLeaderboard(false, { compact: true });
      if (reqId !== requestSeqRef.current) return;
      if (fallbackUsers.length > 0 || !hasLoadedUsersRef.current) {
        setLeaderboardUsers(fallbackUsers);
        hasLoadedUsersRef.current = fallbackUsers.length > 0;
      }
      setIsLoading(false);
    } finally {
      if (reqId === requestSeqRef.current) {
        onLoadingChange?.(false);
      }
    }
  };

  const currentEmail = normalizeEmail(currentUserProfile?.email || userEmail);

  // Hydrate instantly from cache/localStorage on mount, then refresh quietly only if stale (0ms, 0 wasted egress)
  useEffect(() => {
    const snapshot = getCachedLeaderboardSnapshot();
    if (snapshot.users.length > 0) {
      setLeaderboardUsers(snapshot.users);
      hasLoadedUsersRef.current = true;
      setIsLoading(false);
    }
    if (!snapshot.isFresh || snapshot.users.length === 0) {
      loadData(false);
    }

    let timeoutId: NodeJS.Timeout | null = null;
    let intervalId: NodeJS.Timeout | null = null;

    // Automatically trigger update at every 30-minute boundary in Bangladesh Time (e.g. 9:00, 9:30, 10:00, 10:30)
    const schedule30MinClockUpdate = () => {
      const bdNowStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" });
      const bdNow = new Date(bdNowStr);
      const minutes = bdNow.getMinutes();
      const seconds = bdNow.getSeconds();
      const ms = bdNow.getMilliseconds();

      const minutesToBoundary = 30 - (minutes % 30);
      const msToNextBoundary = minutesToBoundary * 60 * 1000 - (seconds * 1000 + ms);

      timeoutId = setTimeout(() => {
        loadData(false);
        intervalId = setInterval(() => {
          loadData(false);
        }, 30 * 60 * 1000);
      }, msToNextBoundary);
    };

    schedule30MinClockUpdate();

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [currentEmail, currentUserProfile?.id]);

  // Explicit manual refresh button trigger only
  useEffect(() => {
    if (refreshSignal !== prevRefreshSignalRef.current) {
      prevRefreshSignalRef.current = refreshSignal;
      loadData(true);
    }
  }, [refreshSignal]);

  const getFallbackScore = (user: any, tab: "Today" | "Week" | "Month" | "All Time") => {
    let val = 0;
    switch (tab) {
      case "Today":
        val = user.today_score ?? user.score ?? user.points ?? user.total_score ?? 0;
        break;
      case "Week":
        val = user.week_score ?? user.score ?? user.points ?? user.total_score ?? 0;
        break;
      case "Month":
        val = user.month_score ?? user.score ?? user.points ?? user.total_score ?? 0;
        break;
      case "All Time":
        val = user.all_time_score ?? user.score ?? user.points ?? user.total_score ?? 0;
        break;
      default:
        val = user.score ?? user.today_score ?? user.week_score ?? 0;
    }
    return typeof val === "number" && !isNaN(val) ? val : Number(val) || 0;
  };

  // Deduplicate strictly by EMAIL once when raw users change (avoids repeating mergeScoreEvents on tab switches)
  const dedupedUsers = useMemo(() => {
    const userMap = new Map<string, LeaderboardUser>();

    for (const u of leaderboardUsers) {
      const uUid = String(u.id || "").trim();
      // Exclude legacy fake seed rows so only real users appear across Today, Week, Month, and All Time
      if (/^user_top_\d+$/i.test(uUid)) continue;

      const uEmail = normalizeEmail(u.email);
      const uSid = String(u.student_id || "").trim();
      const canonicalKey = uEmail ? `email:${uEmail}` : uUid ? `uid:${uUid}` : `sid:${uSid}`;

      if (!userMap.has(canonicalKey)) {
        userMap.set(canonicalKey, { ...u, email: uEmail || undefined });
      } else {
        const existing = userMap.get(canonicalKey)!;
        const exTime = existing.updated_at ? new Date(existing.updated_at).getTime() : 0;
        const uTime = u.updated_at ? new Date(u.updated_at).getTime() : 0;
        if (uTime > exTime) {
          existing.today_score = Math.max(existing.today_score || 0, u.today_score || 0);
          existing.week_score = Math.max(existing.week_score || 0, u.week_score || 0);
          existing.month_score = Math.max(existing.month_score || 0, u.month_score || 0);
          existing.all_time_score = Math.max(existing.all_time_score || 0, u.all_time_score || 0);
          existing.updated_at = u.updated_at;
        }
        if (Array.isArray(existing.score_events) || Array.isArray(u.score_events)) {
          existing.score_events = mergeScoreEvents(existing.score_events, u.score_events, nowTickMs);
        }
        if (uEmail && !existing.email) existing.email = uEmail;

        // Prefer non-default / updated Bengali name
        if (u.name && u.name !== "শিক্ষার্থী" && (!existing.name || existing.name === "শিক্ষার্থী")) {
          existing.name = u.name;
        }
        if (uSid && !existing.student_id) {
          existing.student_id = uSid;
        }
        if (u.avatar_url && !existing.avatar_url) {
          existing.avatar_url = u.avatar_url;
        }
        if (u.is_pro) {
          existing.is_pro = true;
        }
      }
    }

    return Array.from(userMap.values());
  }, [leaderboardUsers, nowTickMs]);

  // Compute each user's score ONCE per tab/tick instead of inside the sort comparator (makes tab switches instant)
  const { sortedUsers, activeCompetitors, scoreByUser } = useMemo(() => {
    const scores = new WeakMap<LeaderboardUser, number>();
    for (const u of dedupedUsers) {
      let val: number;
      if (activeTab !== "All Time" && Array.isArray(u.score_events)) {
        const rolling = computeRollingWindowScores(u.score_events, nowTickMs);
        val = activeTab === "Today" ? rolling.today : activeTab === "Week" ? rolling.week : rolling.month;
      } else {
        val = getFallbackScore(u, activeTab);
      }
      scores.set(u, val);
    }

    const sorted = [...dedupedUsers].sort((a, b) => {
      const diff = (scores.get(b) || 0) - (scores.get(a) || 0);
      if (diff !== 0) return diff;
      return String(a.email || a.student_id || a.id || "").localeCompare(String(b.email || b.student_id || b.id || ""));
    });

    const active = sorted.filter((u) => (scores.get(u) || 0) > 0);
    return { sortedUsers: sorted, activeCompetitors: active, scoreByUser: scores };
  }, [dedupedUsers, activeTab, nowTickMs]);

  const getScoreForTab = (user?: LeaderboardUser) => {
    if (!user) return 0;
    return scoreByUser.get(user) ?? getFallbackScore(user, activeTab);
  };

  const top1 = activeCompetitors[0];
  const top2 = activeCompetitors[1];
  const top3 = activeCompetitors[2];
  const restUsers = activeCompetitors.slice(3, visibleCount);

  const safeHttpUrl = (val?: string | null) => {
    const trimmed = String(val || "").trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : "";
  };

  const userAvatar = safeHttpUrl(profileAvatarUrl) || safeHttpUrl(currentUserProfile?.avatar_url);

  // Match the logged-in user strictly by EMAIL first (fallback to ID only when email is missing)
  const isSameAsCurrentUser = (user?: LeaderboardUser) => {
    if (!user || !currentUserProfile) return false;
    const rowEmail = normalizeEmail(user.email);
    if (currentEmail && rowEmail) {
      return rowEmail === currentEmail;
    }
    if (currentUserProfile.id && user.id === currentUserProfile.id) return true;
    if (!currentEmail && !rowEmail && currentUserProfile.student_id && user.student_id && user.student_id === currentUserProfile.student_id) {
      return true;
    }
    return false;
  };

  // Helper to get avatar URL for any user in the leaderboard (preferring Google/profile avatar if available)
  const getUserAvatarUrl = (user?: LeaderboardUser) => {
    if (!user) return "";
    if (isSameAsCurrentUser(user) && userAvatar) {
      return userAvatar;
    }
    const listAvatar = safeHttpUrl(user.avatar_url);
    if (listAvatar) {
      return listAvatar;
    }
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || "U")}&background=ffedd5&color=c2410c`;
  };

  // Calculate user rank and score directly from the exact same sorted dataset as the podium & list
  const userInActiveListIndex = activeCompetitors.findIndex((u) => isSameAsCurrentUser(u));
  const userInAllListIndex = sortedUsers.findIndex((u) => isSameAsCurrentUser(u));

  const matchedCurrentUserRow =
    userInAllListIndex !== -1 ? sortedUsers[userInAllListIndex] : undefined;

  const displayScore = matchedCurrentUserRow ? getScoreForTab(matchedCurrentUserRow) : 0;

  const displayRank =
    displayScore > 0 && userInActiveListIndex !== -1
      ? userInActiveListIndex + 1
      : null;

  const isUserProRow = (user?: LeaderboardUser) =>
    Boolean(user && (user.is_pro || (isCurrentUserPro && isSameAsCurrentUser(user))));

  const showCurrentUserProBadge = Boolean(isCurrentUserPro || matchedCurrentUserRow?.is_pro);

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-slate-900 pb-20 flex flex-col font-sans select-none animate-fade-in">
      
      {/* 1. TOP HERO SECTION WITH BACK & REFRESH ACTION BAR (STATIC UI) */}
      <div className="bg-gradient-to-b from-[#FF5500] via-[#FF6A00] to-[#E55B00] text-white pt-4 pb-8 px-2 sm:px-3 rounded-b-[2.5rem] shadow-xl relative overflow-hidden shrink-0">
        
        {/* Background Subtle Accent Pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_60%)] pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        {/* TIME PERIOD TABS (STATIC UI) */}
        <div className="relative z-10 max-w-md mx-auto mb-4">
          <div className="bg-black/25 backdrop-blur-md p-1.5 rounded-2xl flex items-center justify-between border border-white/20 shadow-inner gap-1">
            {[
              { id: "Today", label: "Today" },
              { id: "Week", label: "Week" },
              { id: "Month", label: "Month" },
              { id: "All Time", label: "All Time" }
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-2 px-1 text-xs sm:text-sm font-extrabold tracking-wide rounded-xl transition-all duration-200 cursor-pointer text-center relative flex items-center justify-center ${
                    isActive
                      ? "bg-white text-[#FF6A00] shadow-md shadow-black/10 scale-[1.02]"
                      : "text-white/90 hover:text-white hover:bg-white/15"
                  }`}
                >
                  <span className="leading-none whitespace-nowrap">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* TOP 3 PODIUM SECTION (DYNAMIC SKELETON WHEN LOADING, DATA WHEN LOADED) */}
        {isLoading ? (
          /* Granular Shimmer Skeleton for Top 3 Podium */
          <div className="relative z-10 max-w-sm mx-auto flex items-end justify-center gap-3 sm:gap-4 pt-2">
            {/* 2nd Place Podium Skeleton */}
            <div className="flex flex-col items-center flex-1 z-10">
              <div className="flex flex-col items-center mb-2">
                <div className="w-5 h-5 rounded-full bg-white/20 mb-1 animate-shimmer" />
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/25 border-2 border-slate-200/50 shadow-md animate-shimmer" />
                <div className="h-3 w-14 bg-white/30 rounded-md mt-2 animate-shimmer" />
              </div>
              <div className="w-full bg-gradient-to-b from-white/25 to-white/10 border border-white/30 rounded-t-2xl pt-3 pb-4 flex flex-col items-center shadow-lg h-28 sm:h-32 justify-between animate-shimmer">
                <span className="text-4xl sm:text-5xl font-black text-white/30">2</span>
                <div className="w-14 h-5 rounded-full bg-white/35 animate-shimmer" />
              </div>
            </div>

            {/* 1st Place Podium Skeleton */}
            <div className="flex flex-col items-center flex-1 z-20 -mt-4">
              <div className="flex flex-col items-center mb-2">
                <div className="w-7 h-7 rounded-full bg-amber-300/40 mb-1 animate-shimmer" />
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/30 border-3 border-amber-300/60 shadow-xl animate-shimmer" />
                <div className="h-3.5 w-18 bg-white/40 rounded-md mt-2 animate-shimmer" />
              </div>
              <div className="w-full bg-gradient-to-b from-white/35 to-white/15 border-2 border-white/50 rounded-t-2xl pt-3 pb-4 flex flex-col items-center shadow-2xl h-36 sm:h-40 justify-between animate-shimmer">
                <span className="text-5xl sm:text-6xl font-black text-amber-200/40">1</span>
                <div className="w-16 h-6 rounded-full bg-amber-300/50 animate-shimmer" />
              </div>
            </div>

            {/* 3rd Place Podium Skeleton */}
            <div className="flex flex-col items-center flex-1 z-10">
              <div className="flex flex-col items-center mb-2">
                <div className="w-5 h-5 rounded-full bg-white/20 mb-1 animate-shimmer" />
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/25 border-2 border-amber-600/40 shadow-md animate-shimmer" />
                <div className="h-3 w-14 bg-white/30 rounded-md mt-2 animate-shimmer" />
              </div>
              <div className="w-full bg-gradient-to-b from-white/20 to-white/10 border border-white/25 rounded-t-2xl pt-3 pb-4 flex flex-col items-center shadow-lg h-24 sm:h-28 justify-between animate-shimmer">
                <span className="text-4xl sm:text-5xl font-black text-white/30">3</span>
                <div className="w-14 h-5 rounded-full bg-white/35 animate-shimmer" />
              </div>
            </div>
          </div>
        ) : activeCompetitors.length === 0 ? (
          <div className="relative z-10 max-w-sm mx-auto my-6 text-center bg-black/20 backdrop-blur-md rounded-2xl p-6 border border-white/20">
            <Trophy className="w-10 h-10 text-amber-200/80 mx-auto mb-2 animate-bounce" />
            <p className="text-sm font-black text-white">এখনও কোনো স্কোর রেকর্ড হয়নি</p>
            <p className="text-xs text-white/80 mt-1">
              কুইজে অংশ নিয়ে প্রথম স্থান অধিকার করুন!
            </p>
          </div>
        ) : (
          <div className="relative z-10 max-w-sm mx-auto flex items-end justify-center gap-3 sm:gap-4 pt-2">
            
            {/* 2nd Place Podium Block */}
            <div className="flex flex-col items-center flex-1 min-w-0 z-10">
              {top2 ? (
                <div className="flex flex-col items-center w-full min-w-0 mb-2 animate-fade-in">
                  {/* Crown Icon */}
                  <div className="mb-0.5 relative">
                    <Crown className="w-6 h-6 text-slate-200 fill-slate-300 drop-shadow-md animate-bounce" />
                  </div>
                  {/* Profile Image */}
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-1 bg-white/30 backdrop-blur-md border-2 border-slate-200 shadow-lg overflow-hidden">
                    <img
                      src={getUserAvatarUrl(top2)}
                      alt={top2.name}
                      className="w-full h-full object-cover rounded-full"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(top2.name)}&background=f1f5f9&color=334155`;
                      }}
                    />
                  </div>
                  {/* Name */}
                  <div className="mt-1.5 flex items-center justify-center gap-1 w-full max-w-[104px] min-w-0 px-0.5">
                    <span className="text-xs font-bold text-white truncate text-center drop-shadow-sm min-w-0">
                      {top2.name}
                    </span>
                    {isUserProRow(top2) && <ProVerifiedBadge size="sm" onDark />}
                  </div>
                </div>
              ) : (
                <div className="h-20 flex items-center justify-center">
                  <span className="text-[10px] text-white/60 font-bold">খালি</span>
                </div>
              )}
              
              {/* Podium Bar 2 */}
              <div className="w-full bg-gradient-to-b from-white/30 to-white/10 backdrop-blur-md border border-white/40 rounded-t-2xl pt-3 pb-4 flex flex-col items-center shadow-lg h-28 sm:h-32 justify-between">
                <span className="text-5xl sm:text-6xl font-black text-white drop-shadow-lg tracking-tight">2</span>
                <div className="bg-white/90 text-[#FF6A00] px-2.5 py-1 rounded-full text-[11px] font-black shadow-sm border border-white">
                  {top2 ? `${getScoreForTab(top2)} pt` : "-"}
                </div>
              </div>
            </div>

            {/* 1st Place Podium Block (Taller Center) */}
            <div className="flex flex-col items-center flex-1 min-w-0 z-20 -mt-4">
              {top1 ? (
                <div className="flex flex-col items-center w-full min-w-0 mb-2 animate-fade-in">
                  {/* Crown Icon */}
                  <div className="mb-0.5 relative">
                    <Crown className="w-8 h-8 text-amber-300 fill-amber-400 drop-shadow-lg animate-bounce" />
                    <Sparkles className="w-3.5 h-3.5 text-amber-200 absolute -top-1 -right-1 animate-ping" />
                  </div>
                  {/* Profile Image */}
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full p-1 bg-gradient-to-tr from-amber-300 to-amber-500 border-3 border-amber-300 shadow-2xl overflow-hidden">
                    <img
                      src={getUserAvatarUrl(top1)}
                      alt={top1.name}
                      className="w-full h-full object-cover rounded-full"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(top1.name)}&background=fef3c7&color=d97706`;
                      }}
                    />
                  </div>
                  {/* Name */}
                  <div className="mt-2 flex items-center justify-center gap-1 w-full max-w-[120px] min-w-0 px-0.5">
                    <span className="text-xs sm:text-sm font-black text-white truncate text-center drop-shadow-md min-w-0">
                      {top1.name}
                    </span>
                    {isUserProRow(top1) && <ProVerifiedBadge size="sm" onDark />}
                  </div>
                </div>
              ) : (
                <div className="h-24 flex items-center justify-center">
                  <span className="text-[10px] text-white/60 font-bold">খালি</span>
                </div>
              )}
              
              {/* Podium Bar 1 */}
              <div className="w-full bg-gradient-to-b from-white/45 to-white/20 backdrop-blur-md border-2 border-white/60 rounded-t-2xl pt-3 pb-4 flex flex-col items-center shadow-2xl h-36 sm:h-40 justify-between">
                <span className="text-6xl sm:text-7xl font-black text-amber-200 drop-shadow-xl tracking-tight">1</span>
                <div className="bg-amber-400 text-slate-950 px-3 py-1 rounded-full text-xs font-black shadow-md border border-amber-200">
                  {top1 ? `${getScoreForTab(top1)} pt` : "-"}
                </div>
              </div>
            </div>

            {/* 3rd Place Podium Block */}
            <div className="flex flex-col items-center flex-1 min-w-0 z-10">
              {top3 ? (
                <div className="flex flex-col items-center w-full min-w-0 mb-2 animate-fade-in">
                  {/* Crown Icon */}
                  <div className="mb-0.5 relative">
                    <Crown className="w-6 h-6 text-amber-600 fill-amber-700 drop-shadow-md animate-bounce" />
                  </div>
                  {/* Profile Image */}
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full p-1 bg-white/30 backdrop-blur-md border-2 border-amber-600/60 shadow-lg overflow-hidden">
                    <img
                      src={getUserAvatarUrl(top3)}
                      alt={top3.name}
                      className="w-full h-full object-cover rounded-full"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(top3.name)}&background=ffedd5&color=c2410c`;
                      }}
                    />
                  </div>
                  {/* Name */}
                  <div className="mt-1.5 flex items-center justify-center gap-1 w-full max-w-[104px] min-w-0 px-0.5">
                    <span className="text-xs font-bold text-white truncate text-center drop-shadow-sm min-w-0">
                      {top3.name}
                    </span>
                    {isUserProRow(top3) && <ProVerifiedBadge size="sm" onDark />}
                  </div>
                </div>
              ) : (
                <div className="h-20 flex items-center justify-center">
                  <span className="text-[10px] text-white/60 font-bold">খালি</span>
                </div>
              )}
              
              {/* Podium Bar 3 */}
              <div className="w-full bg-gradient-to-b from-white/25 to-white/10 backdrop-blur-md border border-white/30 rounded-t-2xl pt-3 pb-4 flex flex-col items-center shadow-lg h-24 sm:h-28 justify-between">
                <span className="text-5xl sm:text-6xl font-black text-white drop-shadow-lg tracking-tight">3</span>
                <div className="bg-white/90 text-[#FF6A00] px-2.5 py-1 rounded-full text-[11px] font-black shadow-sm border border-white">
                  {top3 ? `${getScoreForTab(top3)} pt` : "-"}
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* REST OF LEADERBOARD LIST (Ranks 4-10+) */}
      <div className="max-w-2xl mx-auto w-full px-1.5 sm:px-2.5 -mt-3 z-30 space-y-3">
        
        {/* "YOUR POSITION" HIGHLIGHTED HORIZONTAL CARD COMPONENT */}
        {isLoading ? (
          /* Your Position Skeleton */
          <div className="relative pt-3 mb-1">
            <div className="bg-white border-2 border-orange-200/60 rounded-3xl p-3.5 sm:p-4 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                <div className="w-8 h-6 bg-slate-200 rounded-md animate-shimmer" />
                <div className="w-12 h-12 rounded-full bg-slate-200 border-2 border-orange-200 shrink-0 animate-shimmer" />
                <div className="space-y-1.5">
                  <div className="h-4 w-32 bg-slate-200 rounded-md animate-shimmer" />
                  <div className="h-3 w-20 bg-slate-100 rounded-md animate-shimmer" />
                </div>
              </div>
              <div className="h-8 w-16 bg-orange-100/80 rounded-2xl animate-shimmer shrink-0" />
            </div>
          </div>
        ) : currentUserProfile ? (
          <div className="relative pt-3 mb-1 animate-fade-in">
            {/* Floating badge sitting directly on the top border line */}
            <div className="absolute -top-0.5 left-6 sm:left-8 z-10 flex items-center gap-1.5 bg-gradient-to-r from-[#FF5500] to-[#FF6A00] text-white text-[10px] font-black px-3 py-0.5 rounded-full shadow-md border border-white uppercase tracking-wider">
              <Sparkles className="w-3 h-3 text-amber-200 fill-amber-200" />
              <span>Your Position</span>
            </div>

            <div className="bg-gradient-to-r from-orange-50/90 via-amber-50/60 to-orange-50/90 backdrop-blur-md bg-white border-2 border-[#FF6A00]/50 rounded-3xl p-3.5 sm:p-4 shadow-lg shadow-orange-500/10 flex items-center justify-between transition-all hover:border-[#FF6A00]">
              {/* Left: Rank & Profile Avatar & Name */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                {/* 1. Rank Number */}
                <div className="flex flex-col items-center justify-center shrink-0 w-8">
                  <span className="text-base sm:text-lg font-black text-[#FF6A00] tracking-tight">
                    {displayRank ? `#${displayRank}` : "#"}
                  </span>
                </div>

                {/* 2. User Avatar */}
                <div className="relative shrink-0">
                  <div className="w-12 h-12 rounded-full border-2 border-[#FF6A00] p-0.5 bg-gradient-to-br from-amber-200 to-orange-400 shadow-md overflow-hidden">
                    {userAvatar ? (
                      <img 
                        src={userAvatar} 
                        alt="Your Avatar" 
                        className="w-full h-full object-cover rounded-full"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUserProfile.full_name || "U")}&background=ffedd5&color=c2410c`;
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-amber-100 text-[#FF6A00] font-black text-base flex items-center justify-center rounded-full">
                        {currentUserProfile.full_name?.charAt(0) || "U"}
                      </div>
                    )}
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 bg-emerald-500 text-white rounded-full p-0.5 border border-white">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                  </span>
                </div>

                {/* Name & ID */}
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1 min-w-0">
                    <span className="text-sm sm:text-base font-black text-slate-900 truncate max-w-[130px] sm:max-w-[200px]">
                      {currentUserProfile.full_name || "ইউজার"}
                    </span>
                    {showCurrentUserProBadge && <ProVerifiedBadge size="sm" />}
                  </div>
                  <span className="text-[11px] font-bold text-slate-500 truncate">
                    {currentUserProfile.student_id || "Your Account"}
                  </span>
                </div>
              </div>

              {/* 3. Total Points (Right Aligned) */}
              <div className="flex flex-col items-end shrink-0 pl-2">
                <div className="bg-[#FF6A00] text-white px-3.5 py-1.5 rounded-2xl text-xs sm:text-sm font-black shadow-md shadow-orange-500/20 border border-orange-400">
                  {displayScore} pt
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Quiz Gift Contest SVG Banner placed directly above Rank #4 */}
        <div className="space-y-1.5 pt-0.5">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setShowGiftRulesModal(true)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setShowGiftRulesModal(true);
              }
            }}
            className="rounded-[22px] overflow-hidden shadow-md shadow-orange-500/15 border border-orange-200/60 cursor-pointer active:scale-[0.99] transition-transform bg-white"
            aria-label="কুইজ খেলে জিতুন মোবাইল, ওয়াচ এবং এয়ারপড উপহার — নিয়মাবলী দেখুন"
          >
            <QuizGiftBanner />
          </div>
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowGiftRulesModal(true)}
              className="text-[11.5px] sm:text-xs font-bold text-[#C2410C] hover:text-[#FF6A00] underline underline-offset-4 decoration-orange-300 cursor-pointer transition-colors py-0.5 px-2 active:scale-95"
            >
              প্রতিযোগীতার নিয়ম জানতে ক্লিক করুন
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-3.5 sm:p-5 shadow-xl border border-slate-100/80 space-y-3">

          <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-100 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
            <span>র‍্যাঙ্ক ও প্রতিযোগী</span>
            <span>সর্বশেষ স্কোর</span>
          </div>

          {isLoading ? (
            /* Table Rows Granular Shimmer Skeleton */
            <div className="space-y-2.5 pt-1">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 bg-slate-50/40"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="w-5 h-4 bg-slate-200 rounded-md shrink-0 animate-shimmer" />
                    <div className="w-11 h-11 rounded-2xl bg-slate-200 border border-slate-200 shrink-0 animate-shimmer" />
                    <div className="space-y-1.5 flex-1 max-w-[180px]">
                      <div className="h-3.5 w-3/4 bg-slate-200 rounded-md animate-shimmer" />
                      <div className="h-2.5 w-1/2 bg-slate-100 rounded-md animate-shimmer" />
                    </div>
                  </div>
                  <div className="w-14 h-7 rounded-xl bg-orange-100/70 shrink-0 animate-shimmer" />
                </div>
              ))}
            </div>
          ) : restUsers.length === 0 ? (
            <div className="text-center py-8 text-slate-400 font-bold text-xs">
              আর কোনো কুইজ স্কোর রেকর্ড নেই।
            </div>
          ) : (
            restUsers.map((user, idx) => {
              const rankNumber = idx + 4;
              const formattedRank = rankNumber < 10 ? `0${rankNumber}` : `${rankNumber}`;
              const score = getScoreForTab(user);

              return (
                <div
                  key={user.id || idx}
                  className="flex items-center justify-between p-3 rounded-2xl hover:bg-orange-50/50 transition-colors border border-transparent hover:border-orange-100/80 group"
                >
                  {/* Left: Rank & Avatar & Name */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Serial Number */}
                    <span className="text-sm font-black text-slate-400 w-6 text-center shrink-0 group-hover:text-[#FF6A00] transition-colors">
                      {formattedRank}
                    </span>

                    {/* Avatar Image */}
                    <div className="w-11 h-11 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shrink-0 shadow-2xs">
                      <img
                        src={getUserAvatarUrl(user)}
                        alt={user.name}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=f1f5f9&color=475569`;
                        }}
                      />
                    </div>

                    {/* Name & ID */}
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-sm font-black text-slate-800 truncate group-hover:text-[#FF6A00] transition-colors">
                          {user.name}
                        </span>
                        {isUserProRow(user) && <ProVerifiedBadge size="sm" />}
                      </div>
                      {user.student_id && (
                        <span className="text-[10px] font-bold text-slate-400 truncate">
                          {user.student_id}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Points */}
                  <div className="bg-orange-50 text-[#FF6A00] px-3 py-1.5 rounded-xl text-xs font-black shrink-0 border border-orange-200/60 shadow-2xs">
                    {score} pt
                  </div>
                </div>
              );
            })
          )}

          {/* Load More Button (up to max 50 items) */}
          {visibleCount < 50 && visibleCount < activeCompetitors.length && (
            <div className="pt-3 pb-1 text-center border-t border-slate-100 mt-2">
              <button
                onClick={() => setVisibleCount((prev) => Math.min(50, prev + 10))}
                className="w-full py-3 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 text-[#FF6A00] border border-orange-200/80 rounded-2xl text-xs sm:text-sm font-black transition-all active:scale-98 cursor-pointer shadow-xs flex items-center justify-center gap-2"
              >
                <span>আরও দেখুন (Load More)</span>
                <ChevronDown className="w-4 h-4 text-[#FF6A00]" />
              </button>
              <p className="text-[10px] font-bold text-slate-400 mt-1.5">
                সর্বোচ্চ ৫০ জন পর্যন্ত প্রদর্শন করা হবে ({Math.min(visibleCount, activeCompetitors.length)}/50)
              </p>
            </div>
          )}

        </div>
      </div>

      <QuizGiftRulesModal
        isOpen={showGiftRulesModal}
        onClose={() => setShowGiftRulesModal(false)}
      />
    </div>
  );
}
