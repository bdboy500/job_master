import { getSupabase } from "./supabase";

export interface LeaderboardUser {
  id: string;
  email?: string;
  name: string;
  student_id: string;
  avatar_url?: string;
  today_score: number;
  week_score: number;
  month_score: number;
  all_time_score: number;
  daily_scores?: Record<string, number>;
  updated_at?: string;
  is_pro?: boolean;
}

const EMAIL_KEY_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Canonical lowercase email key used as the primary user identity across all ranking periods.
export function normalizeEmail(value?: string | null): string {
  const cleaned = String(value || "").trim().toLowerCase();
  if (!cleaned || !EMAIL_KEY_REGEX.test(cleaned)) return "";
  if (cleaned === "guest@jobmaster.com") return "";
  return cleaned;
}

export interface QuizScoreRecord {
  id: string;
  user_id: string;
  user_name: string;
  student_id: string;
  avatar_url?: string;
  score: number; // Correct answers count (+1 per correct answer)
  created_at: string; // ISO string timestamp
}

export const INITIAL_LEADERBOARD_USERS: LeaderboardUser[] = [
  {
    id: "user_top_1",
    name: "মেহেদী হাসান",
    student_id: "JM-882104",
    avatar_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    today_score: 18,
    week_score: 145,
    month_score: 450,
    all_time_score: 820,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_2",
    name: "তানজিলা ইসলাম",
    student_id: "JM-742910",
    avatar_url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    today_score: 16,
    week_score: 138,
    month_score: 420,
    all_time_score: 790,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_3",
    name: "সাব্বির হোসেন",
    student_id: "JM-630192",
    avatar_url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80",
    today_score: 15,
    week_score: 130,
    month_score: 395,
    all_time_score: 740,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_4",
    name: "মোরশেদ আলম",
    student_id: "JM-519283",
    avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    today_score: 12,
    week_score: 110,
    month_score: 320,
    all_time_score: 610,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_5",
    name: "এশা রহমান",
    student_id: "JM-482019",
    avatar_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    today_score: 10,
    week_score: 98,
    month_score: 280,
    all_time_score: 540,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_6",
    name: "কাউসার আহমেদ",
    student_id: "JM-391827",
    avatar_url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    today_score: 8,
    week_score: 85,
    month_score: 250,
    all_time_score: 490,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_7",
    name: "সামিউল ইসলাম",
    student_id: "JM-281930",
    avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80",
    today_score: 7,
    week_score: 74,
    month_score: 210,
    all_time_score: 410,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_8",
    name: "আফসানা মিমি",
    student_id: "JM-192837",
    avatar_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    today_score: 6,
    week_score: 65,
    month_score: 180,
    all_time_score: 360,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_9",
    name: "প্রিয়া রায়",
    student_id: "JM-102938",
    avatar_url: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80",
    today_score: 5,
    week_score: 55,
    month_score: 150,
    all_time_score: 310,
    updated_at: new Date().toISOString()
  },
  {
    id: "user_top_10",
    name: "রাশেদ খান",
    student_id: "JM-091827",
    avatar_url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    today_score: 4,
    week_score: 42,
    month_score: 120,
    all_time_score: 250,
    updated_at: new Date().toISOString()
  }
];

// Helper to get Date object forced to Bangladesh Time (Asia/Dhaka, UTC+6)
export function getBangladeshDate(dateInput?: string | number | Date): Date {
  const d = dateInput ? new Date(dateInput) : new Date();
  const bdStr = d.toLocaleString("en-US", { timeZone: "Asia/Dhaka" });
  return new Date(bdStr);
}

// 1. Daily Cycle: Starts at today 00:00:00.000 BD time (resets every midnight)
export function getBDDailyCycleStart(refDate?: Date): Date {
  const bd = getBangladeshDate(refDate);
  bd.setHours(0, 0, 0, 0);
  return bd;
}

// Returns Bangladesh calendar date key in "YYYY-MM-DD" format (Asia/Dhaka, UTC+6)
export function getBDDateKey(dateInput?: string | number | Date): string {
  const bd = getBangladeshDate(dateInput);
  const y = bd.getFullYear();
  const m = String(bd.getMonth() + 1).padStart(2, "0");
  const d = String(bd.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Returns the exact 7 rolling Bangladesh date keys: today + previous 6 days.
// The 8th day back (today - 7 days) and older are excluded.
export function getRolling7DayKeys(refDate?: Date): string[] {
  const keys: string[] = [];
  const base = getBangladeshDate(refDate);
  base.setHours(0, 0, 0, 0);
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    keys.push(`${y}-${m}-${day}`);
  }
  return keys;
}

// Sums only the scores falling inside the rolling last 7 Bangladesh days.
export function computeRolling7DayScore(
  dailyScores?: Record<string, number> | null,
  refDate?: Date
): number {
  if (!dailyScores || typeof dailyScores !== "object") return 0;
  const keys = getRolling7DayKeys(refDate);
  let total = 0;
  for (const key of keys) {
    const val = Number(dailyScores[key] || 0);
    if (!Number.isNaN(val) && val > 0) {
      total += val;
    }
  }
  return total;
}

// Keeps only date keys within the last 7 days so expired 8th-day+ buckets are dropped.
export function pruneDailyScoresToLast7Days(
  dailyScores?: Record<string, number> | null,
  refDate?: Date
): Record<string, number> {
  const allowed = new Set(getRolling7DayKeys(refDate));
  const cleaned: Record<string, number> = {};
  if (!dailyScores || typeof dailyScores !== "object") return cleaned;
  for (const [k, rawVal] of Object.entries(dailyScores)) {
    if (!allowed.has(k)) continue;
    const val = Number(rawVal || 0);
    if (!Number.isNaN(val) && val > 0) {
      cleaned[k] = val;
    }
  }
  return cleaned;
}

// 2. Rolling 7-Day Cycle (Friday reset removed): today + previous 6 days (BD time).
// Any score from the 8th day back (older than 6 days before today) is excluded.
export function getBDWeeklyCycleStart(refDate?: Date): Date {
  const bd = getBangladeshDate(refDate);
  bd.setHours(0, 0, 0, 0);
  bd.setDate(bd.getDate() - 6);
  return bd;
}

// 3. Monthly Cycle: Resets at the start of each month (1st of month at 00:00:00.000 BD time)
export function getBDMonthlyCycleStart(refDate?: Date): Date {
  const bd = getBangladeshDate(refDate);
  bd.setDate(1);
  bd.setHours(0, 0, 0, 0);
  return bd;
}

export function isToday(dateStr?: string): boolean {
  if (!dateStr) return false;
  const scoreDate = getBangladeshDate(dateStr);
  const cycleStart = getBDDailyCycleStart();
  return scoreDate.getTime() >= cycleStart.getTime();
}

export function isThisWeek(dateStr?: string): boolean {
  if (!dateStr) return false;
  const scoreDate = getBangladeshDate(dateStr);
  const cycleStart = getBDWeeklyCycleStart();
  return scoreDate.getTime() >= cycleStart.getTime();
}

export function isThisMonth(dateStr?: string): boolean {
  if (!dateStr) return false;
  const scoreDate = getBangladeshDate(dateStr);
  const cycleStart = getBDMonthlyCycleStart();
  return scoreDate.getTime() >= cycleStart.getTime();
}

// Client helper API calls with in-memory TTL caching
let clientLeaderboardCache: { users: LeaderboardUser[]; timestamp: number } | null = null;
const CLIENT_CACHE_TTL_MS = 30000; // 30 seconds client-side cache

export async function fetchLeaderboard(forceRefresh = false): Promise<LeaderboardUser[]> {
  const now = Date.now();
  if (!forceRefresh && clientLeaderboardCache && (now - clientLeaderboardCache.timestamp) < CLIENT_CACHE_TTL_MS) {
    return clientLeaderboardCache.users;
  }

  try {
    const url = forceRefresh ? `/api/leaderboard?force=true&t=${Date.now()}` : "/api/leaderboard";
    const res = await fetch(url, { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.users)) {
        clientLeaderboardCache = { users: data.users, timestamp: Date.now() };
        return data.users;
      }
    }
  } catch (e) {
    console.error("Failed to fetch leaderboard:", e);
  }
  return clientLeaderboardCache?.users || [];
}

export async function submitLiveQuizScore(payload: {
  userId: string;
  email?: string;
  userName: string;
  studentId?: string;
  avatarUrl?: string;
  score: number;
}): Promise<LeaderboardUser[]> {
  try {
    const res = await fetch("/api/leaderboard", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.users)) {
        clientLeaderboardCache = { users: data.users, timestamp: Date.now() };
        return data.users;
      }
    }
  } catch (e) {
    console.error("Failed to submit live quiz score:", e);
  }
  return clientLeaderboardCache?.users || [];
}

export async function adminUpdateLeaderboardUser(payload: {
  userId: string;
  email?: string;
  today_score?: number;
  week_score?: number;
  month_score?: number;
  all_time_score?: number;
  name?: string;
}): Promise<LeaderboardUser[]> {
  try {
    const res = await fetch("/api/leaderboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.users)) {
        return data.users;
      }
    }
  } catch (e) {
    console.error("Failed to update user score by admin:", e);
  }
  return clientLeaderboardCache?.users || [];
}
