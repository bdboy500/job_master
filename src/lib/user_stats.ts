import { normalizeEmail } from "./leaderboard";

export interface UserQuestionStats {
  seen: number;
  correct: number;
  wrong: number;
  skipped: number;
  updatedAt?: string;
}

export interface UserQuestionStatsDelta {
  seen?: number;
  correct?: number;
  wrong?: number;
  skipped?: number;
}

export interface UserStatsMetrics {
  totalSeen: number;
  correct: number;
  wrong: number;
  skipped: number;
  correctPct: number;
  wrongPct: number;
  skippedPct: number;
  attempted: number;
  accuracyPct: number;
}

export const EMPTY_USER_STATS: UserQuestionStats = {
  seen: 0,
  correct: 0,
  wrong: 0,
  skipped: 0,
};

const STORAGE_PREFIX = "job_master_question_stats_v1:";

function toNonNegInt(val: unknown): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return n;
}

export function sanitizeUserStats(raw: unknown): UserQuestionStats {
  if (!raw || typeof raw !== "object") {
    return { ...EMPTY_USER_STATS };
  }
  const obj = raw as Record<string, unknown>;
  const correct = toNonNegInt(obj.correct);
  const wrong = toNonNegInt(obj.wrong);
  const skipped = toNonNegInt(obj.skipped);
  const seenRaw = toNonNegInt(obj.seen);
  const seen = Math.max(seenRaw, correct + wrong + skipped);
  const updatedAt = typeof obj.updatedAt === "string" ? obj.updatedAt : undefined;
  return { seen, correct, wrong, skipped, ...(updatedAt ? { updatedAt } : {}) };
}

export function buildUserStatsKey(identity: {
  email?: string | null;
  userId?: string | null;
}): string {
  const email = normalizeEmail(identity.email);
  if (email) return email;
  const uid = String(identity.userId || "").trim().toLowerCase();
  if (uid && uid !== "guest") return `id:${uid}`;
  return "guest";
}

export function mergeUserStatsMax(
  a: UserQuestionStats,
  b: UserQuestionStats
): UserQuestionStats {
  const correct = Math.max(toNonNegInt(a.correct), toNonNegInt(b.correct));
  const wrong = Math.max(toNonNegInt(a.wrong), toNonNegInt(b.wrong));
  const skipped = Math.max(toNonNegInt(a.skipped), toNonNegInt(b.skipped));
  const seen = Math.max(toNonNegInt(a.seen), toNonNegInt(b.seen), correct + wrong + skipped);
  const updatedAt =
    a.updatedAt && b.updatedAt
      ? a.updatedAt >= b.updatedAt
        ? a.updatedAt
        : b.updatedAt
      : a.updatedAt || b.updatedAt;
  return { seen, correct, wrong, skipped, ...(updatedAt ? { updatedAt } : {}) };
}

export function addUserStatsDelta(
  current: UserQuestionStats,
  delta: UserQuestionStatsDelta
): UserQuestionStats {
  const dCorrect = toNonNegInt(delta.correct);
  const dWrong = toNonNegInt(delta.wrong);
  const dSkipped = toNonNegInt(delta.skipped);
  const dSeen = Math.max(toNonNegInt(delta.seen), dCorrect + dWrong + dSkipped);

  const correct = toNonNegInt(current.correct) + dCorrect;
  const wrong = toNonNegInt(current.wrong) + dWrong;
  const skipped = toNonNegInt(current.skipped) + dSkipped;
  const seen = Math.max(toNonNegInt(current.seen) + dSeen, correct + wrong + skipped);
  return {
    seen,
    correct,
    wrong,
    skipped,
    updatedAt: new Date().toISOString(),
  };
}

export function getLocalUserStats(userKey: string): UserQuestionStats {
  if (typeof window === "undefined") return { ...EMPTY_USER_STATS };
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${userKey}`);
    if (!raw) return { ...EMPTY_USER_STATS };
    return sanitizeUserStats(JSON.parse(raw));
  } catch {
    return { ...EMPTY_USER_STATS };
  }
}

export function saveLocalUserStats(userKey: string, stats: UserQuestionStats): void {
  if (typeof window === "undefined") return;
  try {
    const clean = sanitizeUserStats(stats);
    window.localStorage.setItem(`${STORAGE_PREFIX}${userKey}`, JSON.stringify(clean));
  } catch {
    // Ignore storage quota errors
  }
}

export function calculateStatsMetrics(stats: UserQuestionStats): UserStatsMetrics {
  const clean = sanitizeUserStats(stats);
  const totalSeen = clean.seen;
  const correctPct = totalSeen > 0 ? Math.round((clean.correct / totalSeen) * 100) : 0;
  const wrongPct = totalSeen > 0 ? Math.round((clean.wrong / totalSeen) * 100) : 0;
  const skippedPct = totalSeen > 0 ? Math.round((clean.skipped / totalSeen) * 100) : 0;
  const attempted = clean.correct + clean.wrong;
  const accuracyPct = attempted > 0 ? Math.round((clean.correct / attempted) * 100) : 0;

  return {
    totalSeen,
    correct: clean.correct,
    wrong: clean.wrong,
    skipped: clean.skipped,
    correctPct,
    wrongPct,
    skippedPct,
    attempted,
    accuracyPct,
  };
}

export async function fetchServerUserStats(userKey: string): Promise<UserQuestionStats | null> {
  if (!userKey || userKey === "guest") return null;
  try {
    const res = await fetch(
      `/api/user/stats?userKey=${encodeURIComponent(userKey)}&t=${Date.now()}`,
      { cache: "no-store" }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.stats) return null;
    return sanitizeUserStats(data.stats);
  } catch {
    return null;
  }
}

export async function incrementServerUserStats(
  userKey: string,
  delta: UserQuestionStatsDelta
): Promise<UserQuestionStats | null> {
  if (!userKey || userKey === "guest") return null;
  try {
    const res = await fetch("/api/user/stats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userKey, delta }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.stats) return null;
    return sanitizeUserStats(data.stats);
  } catch {
    return null;
  }
}
