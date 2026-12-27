import { getSupabase } from "./supabase";

export interface ScoreEvent {
  t: number; // Unix timestamp in ms (minute-bucketed UTC)
  s: number; // Positive score points added
}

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
  score_events?: ScoreEvent[];
  updated_at?: string;
  is_pro?: boolean;
}

export const ROLLING_24H_MS = 24 * 60 * 60 * 1000;
export const ROLLING_7D_MS = 7 * 24 * 60 * 60 * 1000;
export const ROLLING_30D_MS = 30 * 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

export function bucketTimestampToMinute(tsMs: number): number {
  return Math.floor(tsMs / MINUTE_MS) * MINUTE_MS;
}

export function pruneScoreEvents(
  events?: ScoreEvent[] | null,
  nowMs: number = Date.now()
): ScoreEvent[] {
  if (!Array.isArray(events) || events.length === 0) return [];
  const cutoff = nowMs - ROLLING_30D_MS;
  const maxAllowed = nowMs + MINUTE_MS;
  const bucketMap = new Map<number, number>();

  for (const ev of events) {
    if (!ev || typeof ev !== "object") continue;
    const rawT = Number((ev as any).t);
    const rawS = Number((ev as any).s);
    if (!Number.isFinite(rawT) || !Number.isFinite(rawS) || rawS <= 0) continue;
    if (rawT < cutoff || rawT > maxAllowed) continue;
    const bucket = bucketTimestampToMinute(rawT);
    bucketMap.set(bucket, (bucketMap.get(bucket) || 0) + rawS);
  }

  return Array.from(bucketMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([t, s]) => ({ t, s }));
}

export function appendScoreEvent(
  events: ScoreEvent[] | undefined | null,
  score: number,
  tsMs: number = Date.now(),
  nowMs: number = Date.now()
): ScoreEvent[] {
  const base = Array.isArray(events) ? [...events] : [];
  if (Number.isFinite(score) && score > 0) {
    base.push({ t: bucketTimestampToMinute(tsMs), s: score });
  }
  return pruneScoreEvents(base, nowMs);
}

// Merges two score_events arrays per minute bucket using Math.max to prevent doubling on dedupe
export function mergeScoreEvents(
  a?: ScoreEvent[] | null,
  b?: ScoreEvent[] | null,
  nowMs: number = Date.now()
): ScoreEvent[] {
  const cutoff = nowMs - ROLLING_30D_MS;
  const maxAllowed = nowMs + MINUTE_MS;
  const mapA = new Map<number, number>();
  const mapB = new Map<number, number>();

  const loadInto = (src: ScoreEvent[] | undefined | null, target: Map<number, number>) => {
    if (!Array.isArray(src)) return;
    for (const ev of src) {
      if (!ev || typeof ev !== "object") continue;
      const rawT = Number((ev as any).t);
      const rawS = Number((ev as any).s);
      if (!Number.isFinite(rawT) || !Number.isFinite(rawS) || rawS <= 0) continue;
      if (rawT < cutoff || rawT > maxAllowed) continue;
      const bucket = bucketTimestampToMinute(rawT);
      target.set(bucket, (target.get(bucket) || 0) + rawS);
    }
  };

  loadInto(a, mapA);
  loadInto(b, mapB);

  const allBuckets = new Set<number>([...mapA.keys(), ...mapB.keys()]);
  return Array.from(allBuckets)
    .sort((x, y) => x - y)
    .map((t) => ({ t, s: Math.max(mapA.get(t) || 0, mapB.get(t) || 0) }))
    .filter((ev) => ev.s > 0);
}

export function computeRollingWindowScores(
  events?: ScoreEvent[] | null,
  nowMs: number = Date.now()
): { today: number; week: number; month: number } {
  if (!Array.isArray(events) || events.length === 0) {
    return { today: 0, week: 0, month: 0 };
  }
  const cutoff24h = nowMs - ROLLING_24H_MS;
  const cutoff7d = nowMs - ROLLING_7D_MS;
  const cutoff30d = nowMs - ROLLING_30D_MS;
  const maxAllowed = nowMs + MINUTE_MS;

  let today = 0;
  let week = 0;
  let month = 0;

  for (const ev of events) {
    if (!ev || typeof ev !== "object") continue;
    const t = Number(ev.t);
    const s = Number(ev.s);
    if (!Number.isFinite(t) || !Number.isFinite(s) || s <= 0) continue;
    if (t < cutoff30d || t > maxAllowed) continue;
    month += s;
    if (t >= cutoff7d) {
      week += s;
      if (t >= cutoff24h) {
        today += s;
      }
    }
  }

  return { today, week, month };
}

// One-time backfill for legacy users lacking score_events so current Today/Week/Month scores persist and roll out naturally
export function seedScoreEventsFromLegacyUser(
  u: Partial<LeaderboardUser>,
  nowMs: number = Date.now()
): ScoreEvent[] {
  const events: ScoreEvent[] = [];
  const updatedMs = u.updated_at ? Date.parse(String(u.updated_at)) : NaN;
  const validUpdatedMs = Number.isFinite(updatedMs) ? Math.min(updatedMs, nowMs) : NaN;
  const updatedBDDateKey = Number.isFinite(validUpdatedMs) ? getBDDateKey(validUpdatedMs) : "";
  const cutoff30d = nowMs - ROLLING_30D_MS;
  const cutoff7d = nowMs - ROLLING_7D_MS;
  const cutoff24h = nowMs - ROLLING_24H_MS;

  const daily = u.daily_scores && typeof u.daily_scores === "object" ? u.daily_scores : {};
  let seeded30d = 0;
  let seeded7d = 0;
  let seeded24h = 0;

  for (const [dateKey, rawVal] of Object.entries(daily)) {
    const val = Number(rawVal || 0);
    if (!Number.isFinite(val) || val <= 0) continue;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) continue;

    // Use exact updated_at timestamp for the matching BD day so 24h expiry is hour/minute accurate
    let tsMs: number;
    if (updatedBDDateKey && dateKey === updatedBDDateKey && Number.isFinite(validUpdatedMs)) {
      tsMs = validUpdatedMs;
    } else {
      const noonBd = Date.parse(`${dateKey}T12:00:00+06:00`);
      if (!Number.isFinite(noonBd)) continue;
      tsMs = Math.min(noonBd, nowMs);
    }

    if (tsMs < cutoff30d) continue;
    const bucket = bucketTimestampToMinute(tsMs);
    events.push({ t: bucket, s: val });
    seeded30d += val;
    if (bucket >= cutoff7d) seeded7d += val;
    if (bucket >= cutoff24h) seeded24h += val;
  }

  // Ensure legacy today_score is preserved if updated_at is within the last 24h
  const legacyToday = Number(u.today_score || 0);
  if (
    Number.isFinite(legacyToday) &&
    legacyToday > seeded24h &&
    Number.isFinite(validUpdatedMs) &&
    validUpdatedMs >= cutoff24h
  ) {
    const diff = legacyToday - seeded24h;
    events.push({ t: bucketTimestampToMinute(validUpdatedMs), s: diff });
    seeded24h += diff;
    seeded7d += diff;
    seeded30d += diff;
  }

  // Ensure legacy week_score is preserved if updated_at is within the last 7 days
  const legacyWeek = Number(u.week_score || 0);
  if (
    Number.isFinite(legacyWeek) &&
    legacyWeek > seeded7d &&
    Number.isFinite(validUpdatedMs) &&
    validUpdatedMs >= cutoff7d
  ) {
    const diff = legacyWeek - seeded7d;
    const targetTs =
      seeded24h > 0 && validUpdatedMs >= cutoff24h
        ? Math.max(cutoff7d + MINUTE_MS, nowMs - 2 * ROLLING_24H_MS)
        : validUpdatedMs;
    events.push({ t: bucketTimestampToMinute(targetTs), s: diff });
    seeded7d += diff;
    seeded30d += diff;
  }

  // Ensure legacy month_score remainder sits cleanly inside (7d..30d] so it does NOT inflate Today or Week
  const legacyMonth = Number(u.month_score || 0);
  if (
    Number.isFinite(legacyMonth) &&
    legacyMonth > seeded30d &&
    Number.isFinite(validUpdatedMs) &&
    validUpdatedMs >= cutoff30d
  ) {
    const diff = legacyMonth - seeded30d;
    const monthOnlyTs = Math.max(cutoff30d + MINUTE_MS, nowMs - 8 * ROLLING_24H_MS);
    events.push({ t: bucketTimestampToMinute(monthOnlyTs), s: diff });
  }

  return pruneScoreEvents(events, nowMs);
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

// Rolling 24-hour check (replaces midnight calendar reset)
export function isToday(dateStr?: string, nowMs: number = Date.now()): boolean {
  if (!dateStr) return false;
  const ts = Date.parse(dateStr);
  if (!Number.isFinite(ts)) return false;
  return ts >= nowMs - ROLLING_24H_MS && ts <= nowMs + MINUTE_MS;
}

// Rolling 7-day (168h) check
export function isThisWeek(dateStr?: string, nowMs: number = Date.now()): boolean {
  if (!dateStr) return false;
  const ts = Date.parse(dateStr);
  if (!Number.isFinite(ts)) return false;
  return ts >= nowMs - ROLLING_7D_MS && ts <= nowMs + MINUTE_MS;
}

// Rolling 30-day check (replaces 1st-of-month calendar reset)
export function isThisMonth(dateStr?: string, nowMs: number = Date.now()): boolean {
  if (!dateStr) return false;
  const ts = Date.parse(dateStr);
  if (!Number.isFinite(ts)) return false;
  return ts >= nowMs - ROLLING_30D_MS && ts <= nowMs + MINUTE_MS;
}

// Client helper API calls with in-memory + localStorage stale-while-revalidate caching
const CLIENT_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes client-side cache
const COMPACT_STORAGE_KEY = "jm_leaderboard_compact_v1";

interface LeaderboardCacheEntry {
  users: LeaderboardUser[];
  timestamp: number;
}

let clientFullCache: LeaderboardCacheEntry | null = null;
let clientCompactCache: LeaderboardCacheEntry | null = null;
let inFlightFullRequest: Promise<LeaderboardUser[]> | null = null;
let inFlightCompactRequest: Promise<LeaderboardUser[]> | null = null;

function toCompactList(users: LeaderboardUser[]): LeaderboardUser[] {
  const compact: LeaderboardUser[] = [];
  for (const u of users) {
    const hasScore =
      (Number(u.today_score) || 0) > 0 ||
      (Number(u.week_score) || 0) > 0 ||
      (Number(u.month_score) || 0) > 0 ||
      (Number(u.all_time_score) || 0) > 0;
    if (!hasScore) continue;
    compact.push({
      id: u.id,
      ...(u.email ? { email: u.email } : {}),
      name: u.name,
      student_id: u.student_id,
      ...(u.avatar_url ? { avatar_url: u.avatar_url } : {}),
      today_score: Number(u.today_score) || 0,
      week_score: Number(u.week_score) || 0,
      month_score: Number(u.month_score) || 0,
      all_time_score: Number(u.all_time_score) || 0,
      ...(Array.isArray(u.score_events) && u.score_events.length > 0
        ? { score_events: u.score_events }
        : {}),
      ...(u.updated_at ? { updated_at: u.updated_at } : {}),
      ...(u.is_pro ? { is_pro: true } : {}),
    });
  }
  return compact;
}

function readCompactSnapshotFromStorage(): LeaderboardCacheEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COMPACT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.users) && typeof parsed.timestamp === "number") {
      return parsed;
    }
  } catch {}
  return null;
}

function writeCompactSnapshotToStorage(entry: LeaderboardCacheEntry) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COMPACT_STORAGE_KEY, JSON.stringify(entry));
  } catch {}
}

/**
 * Returns the fastest available leaderboard snapshot synchronously (0ms, 0 egress)
 * for instant rendering while refreshing quietly in the background if stale.
 */
export function getCachedLeaderboardSnapshot(): { users: LeaderboardUser[]; isFresh: boolean } {
  const now = Date.now();
  if (clientCompactCache && clientCompactCache.users.length > 0) {
    return {
      users: clientCompactCache.users,
      isFresh: now - clientCompactCache.timestamp < CLIENT_CACHE_TTL_MS,
    };
  }
  if (clientFullCache && clientFullCache.users.length > 0) {
    const compact = toCompactList(clientFullCache.users);
    clientCompactCache = { users: compact, timestamp: clientFullCache.timestamp };
    return {
      users: compact,
      isFresh: now - clientFullCache.timestamp < CLIENT_CACHE_TTL_MS,
    };
  }
  const stored = readCompactSnapshotFromStorage();
  if (stored && stored.users.length > 0) {
    clientCompactCache = stored;
    return {
      users: stored.users,
      isFresh: now - stored.timestamp < CLIENT_CACHE_TTL_MS,
    };
  }
  return { users: [], isFresh: false };
}

function syncCachesFromFullList(users: LeaderboardUser[]) {
  const ts = Date.now();
  clientFullCache = { users, timestamp: ts };
  const compactEntry = { users: toCompactList(users), timestamp: ts };
  clientCompactCache = compactEntry;
  writeCompactSnapshotToStorage(compactEntry);
}

export async function fetchLeaderboard(
  forceRefresh = false,
  options?: { compact?: boolean }
): Promise<LeaderboardUser[]> {
  const compact = Boolean(options?.compact);
  const now = Date.now();

  if (compact) {
    if (!forceRefresh) {
      const mem = clientCompactCache || readCompactSnapshotFromStorage();
      if (mem && mem.users.length > 0) {
        clientCompactCache = mem;
        if (now - mem.timestamp < CLIENT_CACHE_TTL_MS) {
          return mem.users;
        }
      }
      if (inFlightCompactRequest) {
        return inFlightCompactRequest;
      }
    }

    const req = (async () => {
      try {
        const url = forceRefresh
          ? `/api/leaderboard?compact=1&force=true&t=${Date.now()}`
          : "/api/leaderboard?compact=1";
        const res = await fetch(url, forceRefresh ? { cache: "no-store" } : undefined);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.users)) {
            const entry = { users: data.users, timestamp: Date.now() };
            clientCompactCache = entry;
            writeCompactSnapshotToStorage(entry);
            return data.users;
          }
        }
      } catch (e) {
        console.error("Failed to fetch compact leaderboard:", e);
      }
      return clientCompactCache?.users || readCompactSnapshotFromStorage()?.users || [];
    })().finally(() => {
      if (inFlightCompactRequest === req) {
        inFlightCompactRequest = null;
      }
    });

    if (!forceRefresh) {
      inFlightCompactRequest = req;
    }
    return req;
  }

  if (!forceRefresh && clientFullCache && now - clientFullCache.timestamp < CLIENT_CACHE_TTL_MS) {
    return clientFullCache.users;
  }
  if (!forceRefresh && inFlightFullRequest) {
    return inFlightFullRequest;
  }

  const req = (async () => {
    try {
      const url = forceRefresh ? `/api/leaderboard?force=true&t=${Date.now()}` : "/api/leaderboard";
      const res = await fetch(url, forceRefresh ? { cache: "no-store" } : undefined);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.users)) {
          syncCachesFromFullList(data.users);
          return data.users;
        }
      }
    } catch (e) {
      console.error("Failed to fetch leaderboard:", e);
    }
    return clientFullCache?.users || [];
  })().finally(() => {
    if (inFlightFullRequest === req) {
      inFlightFullRequest = null;
    }
  });

  if (!forceRefresh) {
    inFlightFullRequest = req;
  }
  return req;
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
        syncCachesFromFullList(data.users);
        return data.users;
      }
    }
  } catch (e) {
    console.error("Failed to submit live quiz score:", e);
  }
  return clientFullCache?.users || [];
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
        syncCachesFromFullList(data.users);
        return data.users;
      }
    }
  } catch (e) {
    console.error("Failed to update user score by admin:", e);
  }
  return clientFullCache?.users || [];
}
