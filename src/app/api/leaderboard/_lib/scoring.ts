import {
  LeaderboardUser,
  ScoreEvent,
  ROLLING_24H_MS,
  ROLLING_7D_MS,
  ROLLING_30D_MS,
  normalizeEmail,
  getBDDateKey,
  bucketTimestampToMinute,
  pruneScoreEvents,
  computeRollingWindowScores,
  seedScoreEventsFromLegacyUser,
  pruneDailyScoresToLast7Days,
  isToday as isBDToday,
  isThisWeek as isBDThisWeek,
} from "@/src/lib/leaderboard";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEED_USER_ID_REGEX = /^user_top_\d+$/i;

export function toCompactPublicUsers(users: LeaderboardUser[]): LeaderboardUser[] {
  const out: LeaderboardUser[] = [];
  for (const u of users) {
    const hasScore =
      (Number(u.today_score) || 0) > 0 ||
      (Number(u.week_score) || 0) > 0 ||
      (Number(u.month_score) || 0) > 0 ||
      (Number(u.all_time_score) || 0) > 0;
    if (!hasScore) continue;
    const compact: LeaderboardUser = {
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
    };
    out.push(compact);
  }
  return out;
}

export function isValidUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

export function isFakeSeedUser(u?: Partial<LeaderboardUser> | null): boolean {
  if (!u) return true;
  const uid = String(u.id || "").trim();
  return SEED_USER_ID_REGEX.test(uid);
}

export function sanitizeAvatarUrl(value?: string | null): string {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "";
}

export function getCurrentMonthPrefix(): string {
  return getBDDateKey().slice(0, 7); // "YYYY-MM" in Bangladesh Time
}

export function computeCurrentMonthFromDaily(dailyScores?: Record<string, number> | null): number {
  if (!dailyScores || typeof dailyScores !== "object") return 0;
  const prefix = getCurrentMonthPrefix();
  let total = 0;
  for (const [k, raw] of Object.entries(dailyScores)) {
    if (!k.startsWith(prefix)) continue;
    const val = Number(raw || 0);
    if (!Number.isNaN(val) && val > 0) {
      total += val;
    }
  }
  return total;
}

export function mergeDailyScores(
  a?: Record<string, number> | null,
  b?: Record<string, number> | null
): Record<string, number> {
  const merged: Record<string, number> = {};
  const addFrom = (src?: Record<string, number> | null) => {
    if (!src || typeof src !== "object") return;
    for (const [k, raw] of Object.entries(src)) {
      const val = Number(raw || 0);
      if (Number.isNaN(val) || val <= 0) continue;
      merged[k] = Math.max(merged[k] || 0, val);
    }
  };
  addFrom(a);
  addFrom(b);
  return pruneDailyScoresToLast7Days(merged);
}

// Builds a normalized rolling-7-day daily_scores map for a user (backfills legacy users once from updated_at)
export function resolveUserDailyScores(u: Partial<LeaderboardUser>): {
  dailyScores: Record<string, number>;
  hadDailyMap: boolean;
} {
  const hasMap = Boolean(
    u.daily_scores &&
      typeof u.daily_scores === "object" &&
      Object.keys(u.daily_scores).length > 0
  );
  if (hasMap) {
    return {
      dailyScores: pruneDailyScoresToLast7Days(u.daily_scores),
      hadDailyMap: true,
    };
  }
  const seeded: Record<string, number> = {};
  const todayKey = getBDDateKey();
  if (isBDThisWeek(u.updated_at)) {
    const rawWeek = Number(u.week_score ?? (u as any).score ?? 0);
    if (!Number.isNaN(rawWeek) && rawWeek > 0) {
      seeded[getBDDateKey(u.updated_at)] = rawWeek;
    }
  }
  if (isBDToday(u.updated_at)) {
    const rawToday = Number(u.today_score ?? 0);
    if (!Number.isNaN(rawToday) && rawToday > 0) {
      seeded[todayKey] = Math.max(seeded[todayKey] || 0, rawToday);
    }
  }
  return {
    dailyScores: pruneDailyScoresToLast7Days(seeded),
    hadDailyMap: false,
  };
}

// Returns pruned 30-day minute-bucketed score_events for a user (backfills legacy users once)
export function resolveUserScoreEvents(
  u: Partial<LeaderboardUser>,
  nowMs: number = Date.now()
): { events: ScoreEvent[]; hadEventsArray: boolean } {
  if (Array.isArray(u.score_events)) {
    return {
      events: pruneScoreEvents(u.score_events, nowMs),
      hadEventsArray: true,
    };
  }
  return {
    events: seedScoreEventsFromLegacyUser(u, nowMs),
    hadEventsArray: false,
  };
}

// Recomputes rolling 24h (Today), 7d (Week), and 30d (Month) scores strictly from score_events.
// All Time never expires and is always >= Month >= Week >= Today.
export function enforcePeriodInvariants(
  u: LeaderboardUser,
  nowMs: number = Date.now()
): LeaderboardUser {
  const { events } = resolveUserScoreEvents(u, nowMs);
  const daily = pruneDailyScoresToLast7Days(u.daily_scores);
  const rolling = computeRollingWindowScores(events, nowMs);

  const safeToday = Math.max(0, rolling.today);
  const safeWeek = Math.max(0, rolling.week, safeToday);
  const safeMonth = Math.max(0, rolling.month, safeWeek);

  const rawAllTime = Math.max(
    Number(u.all_time_score || 0),
    safeMonth,
    safeWeek,
    safeToday
  );
  const safeAllTime = Number.isFinite(rawAllTime) && rawAllTime > 0 ? rawAllTime : 0;

  return {
    ...u,
    email: normalizeEmail(u.email) || undefined,
    today_score: safeToday,
    week_score: safeWeek,
    month_score: safeMonth,
    all_time_score: safeAllTime,
    daily_scores: daily,
    score_events: events,
  };
}

// Builds updated score_events when Admin manually sets Today (24h), Week (7d), or Month (30d) scores
export function applyAdminScoreOverrides(
  prevEvents: ScoreEvent[],
  overrides: { today?: number; week?: number; month?: number },
  nowMs: number = Date.now()
): ScoreEvent[] {
  const MINUTE_MS = 60 * 1000;
  const cutoff24h = nowMs - ROLLING_24H_MS;
  const cutoff7d = nowMs - ROLLING_7D_MS;
  const cutoff30d = nowMs - ROLLING_30D_MS;
  const nowBucket = bucketTimestampToMinute(nowMs);

  let events = pruneScoreEvents(prevEvents, nowMs);

  if (typeof overrides.today === "number" && Number.isFinite(overrides.today)) {
    const targetToday = Math.max(0, overrides.today);
    const olderThan24h = events.filter((e) => e.t < cutoff24h);
    events = targetToday > 0 ? [...olderThan24h, { t: nowBucket, s: targetToday }] : olderThan24h;
  }

  if (typeof overrides.week === "number" && Number.isFinite(overrides.week)) {
    const targetWeek = Math.max(0, overrides.week);
    const within24h = events.filter((e) => e.t >= cutoff24h);
    const olderThan7d = events.filter((e) => e.t < cutoff7d);
    const sum24h = within24h.reduce((acc, e) => acc + e.s, 0);
    if (targetWeek < sum24h) {
      // Scale/replace inside 24h so rolling 7d never exceeds admin-set week_score
      events = targetWeek > 0 ? [...olderThan7d, { t: nowBucket, s: targetWeek }] : olderThan7d;
    } else {
      const midDiff = targetWeek - sum24h;
      const midTs = bucketTimestampToMinute(Math.max(cutoff7d + MINUTE_MS, nowMs - 2 * ROLLING_24H_MS));
      events = midDiff > 0 ? [...olderThan7d, { t: midTs, s: midDiff }, ...within24h] : [...olderThan7d, ...within24h];
    }
  }

  if (typeof overrides.month === "number" && Number.isFinite(overrides.month)) {
    const targetMonth = Math.max(0, overrides.month);
    const within7d = events.filter((e) => e.t >= cutoff7d);
    const sum7d = within7d.reduce((acc, e) => acc + e.s, 0);
    if (targetMonth < sum7d) {
      // Replace 7d window so rolling 30d equals admin-set month_score
      events = targetMonth > 0 ? [{ t: nowBucket, s: targetMonth }] : [];
    } else {
      const monthDiff = targetMonth - sum7d;
      const monthOnlyTs = bucketTimestampToMinute(Math.max(cutoff30d + MINUTE_MS, nowMs - 8 * ROLLING_24H_MS));
      events = monthDiff > 0 ? [{ t: monthOnlyTs, s: monthDiff }, ...within7d] : [...within7d];
    }
  }

  return pruneScoreEvents(events, nowMs);
}
