import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";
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
  appendScoreEvent,
  mergeScoreEvents,
  computeRollingWindowScores,
  seedScoreEventsFromLegacyUser,
  computeRolling7DayScore,
  pruneDailyScoresToLast7Days,
  isToday as isBDToday,
  isThisWeek as isBDThisWeek,
  isThisMonth as isBDThisMonth
} from "@/src/lib/leaderboard";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const CLOUD_KV_URL = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_leaderboard_v2";
const FALLBACK_SUBS_KEY = "user_subscriptions_fallback_v1";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEED_USER_ID_REGEX = /^user_top_\d+$/i;

// Cached active Pro identities (5m TTL) with stale-while-revalidate so reads never block on Supabase.
const PRO_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedProIdentities: { emails: Set<string>; userIds: Set<string> } | null = null;
let lastProSyncTime = 0;
let activeProPromise: Promise<{ emails: Set<string>; userIds: Set<string> }> | null = null;

function buildProIdentitiesFromRows(subRows: any[] | null | undefined, fallbackRows: any[] | null | undefined): { emails: Set<string>; userIds: Set<string> } {
  const emails = new Set<string>();
  const userIds = new Set<string>();
  const now = Date.now();

  const registerIfActive = (row: any) => {
    if (!row || typeof row !== "object") return;
    const status = String(row.status || "").trim().toLowerCase();
    if (status !== "active") return;
    const rawExpiry = row.expires_at ?? row.expiresAt;
    const expiryTs = rawExpiry ? Date.parse(String(rawExpiry)) : NaN;
    if (!Number.isFinite(expiryTs) || expiryTs <= now) return;

    const email = normalizeEmail(row.user_email ?? row.userEmail);
    const uid = String(row.user_id ?? row.userId ?? "").trim();
    if (email) emails.add(email);
    if (uid) userIds.add(uid);
  };

  if (Array.isArray(subRows)) {
    for (const row of subRows) registerIfActive(row);
  }
  if (Array.isArray(fallbackRows)) {
    for (const row of fallbackRows) registerIfActive(row);
  }

  return { emails, userIds };
}

function updateCachedProIdentities(subRows: any[] | null | undefined, fallbackRows: any[] | null | undefined) {
  cachedProIdentities = buildProIdentitiesFromRows(subRows, fallbackRows);
  lastProSyncTime = Date.now();
}

// Dynamically fetch active, unexpired Pro subscriptions so expired/cancelled users lose badge promptly.
async function fetchActiveProIdentities(force = false): Promise<{ emails: Set<string>; userIds: Set<string> }> {
  const now = Date.now();
  const isFresh = Boolean(cachedProIdentities && now - lastProSyncTime < PRO_CACHE_TTL_MS);
  if (!force && isFresh) {
    return cachedProIdentities!;
  }

  const startRefresh = () => {
    if (activeProPromise) return activeProPromise;
    activeProPromise = (async () => {
      try {
        const supabase = getSupabase();
        if (supabase) {
          const [subRes, fbRes] = await Promise.all([
            supabase
              .from("user_subscriptions")
              .select("user_id, user_email, status, expires_at")
              .eq("status", "active"),
            supabase
              .from("app_config")
              .select("value")
              .eq("key", FALLBACK_SUBS_KEY)
              .maybeSingle(),
          ]);
          const result = buildProIdentitiesFromRows(
            subRes.data as any[] | null,
            Array.isArray(fbRes.data?.value) ? fbRes.data.value : null
          );
          cachedProIdentities = result;
          lastProSyncTime = Date.now();
          return result;
        }
      } catch (e) {
        console.warn("Could not fetch active Pro subscriptions for leaderboard:", e);
      }
      return cachedProIdentities || { emails: new Set<string>(), userIds: new Set<string>() };
    })().finally(() => {
      activeProPromise = null;
    });
    return activeProPromise;
  };

  // Serve stale cache immediately while refreshing Pro statuses in the background.
  if (!force && cachedProIdentities) {
    void startRefresh().catch(() => {});
    return cachedProIdentities;
  }

  return startRefresh();
}

async function attachProStatus(users: LeaderboardUser[], forceProRefresh = false): Promise<LeaderboardUser[]> {
  if (!Array.isArray(users) || users.length === 0) return users;
  const { emails, userIds } = await fetchActiveProIdentities(forceProRefresh);
  if (emails.size === 0 && userIds.size === 0) {
    return users.map((u) => ({ ...u, is_pro: false }));
  }
  return users.map((u) => {
    const uEmail = normalizeEmail(u.email);
    const uId = String(u.id || "").trim();
    const isPro = Boolean((uEmail && emails.has(uEmail)) || (uId && userIds.has(uId)));
    return { ...u, is_pro: isPro };
  });
}

function toCompactPublicUsers(users: LeaderboardUser[]): LeaderboardUser[] {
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

function isValidUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

function isFakeSeedUser(u?: Partial<LeaderboardUser> | null): boolean {
  if (!u) return true;
  const uid = String(u.id || "").trim();
  return SEED_USER_ID_REGEX.test(uid);
}

function sanitizeAvatarUrl(value?: string | null): string {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "";
}

function getCurrentMonthPrefix(): string {
  return getBDDateKey().slice(0, 7); // "YYYY-MM" in Bangladesh Time
}

function computeCurrentMonthFromDaily(dailyScores?: Record<string, number> | null): number {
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

function mergeDailyScores(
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
function resolveUserDailyScores(u: Partial<LeaderboardUser>): {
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
function resolveUserScoreEvents(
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
function enforcePeriodInvariants(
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
function applyAdminScoreOverrides(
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

// Looks up a user's canonical email from Supabase profiles by userId or studentId when missing in payload
async function lookupEmailFromProfiles(userId?: string | null, studentId?: string | null): Promise<string> {
  try {
    const supabase = getSupabase();
    if (!supabase) return "";
    if (isValidUuid(userId)) {
      const { data } = await supabase
        .from("profiles")
        .select("email")
        .eq("id", userId!.trim())
        .maybeSingle();
      const found = normalizeEmail((data as any)?.email);
      if (found) return found;
    }
    if (studentId && studentId.trim()) {
      const { data } = await supabase
        .from("profiles")
        .select("email")
        .eq("student_id", studentId.trim())
        .maybeSingle();
      const found = normalizeEmail((data as any)?.email);
      if (found) return found;
    }
  } catch {}
  return "";
}

// In-memory cache with 5-minute TTL + stale-while-revalidate and in-flight deduplication.
// Mutations (POST/PUT/PATCH) update the cache immediately; force=true reads fresh from Supabase.
let globalLeaderboardStore: LeaderboardUser[] = [];
let isStoreInitialized = false;
let lastDbSyncTime = 0;
let lastAutoSaveTime = 0;
let activeLoadPromise: Promise<LeaderboardUser[]> | null = null;
const DB_SYNC_INTERVAL_MS = 5 * 60 * 1000;
const AUTO_SAVE_THROTTLE_MS = 10 * 60 * 1000;

async function loadServerStore(forceDbSync = false): Promise<LeaderboardUser[]> {
  const now = Date.now();
  const hasWarmStore = isStoreInitialized && globalLeaderboardStore.length > 0;
  const isFresh = hasWarmStore && now - lastDbSyncTime < DB_SYNC_INTERVAL_MS;

  if (!forceDbSync && isFresh) {
    return globalLeaderboardStore.map((u) => enforcePeriodInvariants(u, now));
  }

  if (activeLoadPromise && !forceDbSync) {
    // Serve warm stale data immediately instead of blocking behind an in-flight background sync.
    if (hasWarmStore) {
      return globalLeaderboardStore.map((u) => enforcePeriodInvariants(u, now));
    }
    return activeLoadPromise;
  }

  const runLoad = async (): Promise<LeaderboardUser[]> => {
    const loadNow = Date.now();
    let baseUsers: LeaderboardUser[] = [];
    let didReadAppConfigFromDb = false;
    let rawAppConfigHadFakeSeeds = false;

    // Fetch all independent Supabase tables in ONE parallel batch (no duplicate app_config download).
    let profiles: any[] | null = null;
    let quizScores: any[] | null = null;
    const supabase = getSupabase();

    if (supabase) {
      try {
        const [appConfigRes, profilesRes, quizScoresRes, subRes] = await Promise.all([
          supabase
            .from("app_config")
            .select("key, value")
            .in("key", ["jobmaster_leaderboard_v2", FALLBACK_SUBS_KEY]),
          supabase
            .from("profiles")
            .select("id, email, full_name, student_id, avatar_url"),
          supabase
            .from("quiz_scores")
            .select("id, user_id, user_name, student_id, avatar_url, today_score, week_score, month_score, all_time_score, score, updated_at, created_at")
            .order("updated_at", { ascending: false }),
          supabase
            .from("user_subscriptions")
            .select("user_id, user_email, status, expires_at")
            .eq("status", "active"),
        ]);

        // Process app_config rows (both leaderboard store and fallback subscriptions in one round-trip)
        let fallbackSubsRows: any[] | null = null;
        if (!appConfigRes.error && Array.isArray(appConfigRes.data)) {
          for (const row of appConfigRes.data) {
            if (row.key === "jobmaster_leaderboard_v2" && Array.isArray(row.value) && row.value.length > 0) {
              rawAppConfigHadFakeSeeds = row.value.some((u: LeaderboardUser) => isFakeSeedUser(u));
              baseUsers = row.value
                .filter((u: LeaderboardUser) => !isFakeSeedUser(u))
                .map((u: LeaderboardUser) => ({ ...u }));
              isStoreInitialized = true;
              didReadAppConfigFromDb = true;
            } else if (row.key === FALLBACK_SUBS_KEY && Array.isArray(row.value)) {
              fallbackSubsRows = row.value;
            }
          }
        }

        // Warm the Pro identities cache immediately from the parallel batch (0 extra DB round-trips)
        if (!subRes.error) {
          updateCachedProIdentities(subRes.data as any[] | null, fallbackSubsRows);
        }

        // Handle profiles (with legacy schema fallbacks only if the full query errored)
        if (!profilesRes.error && Array.isArray(profilesRes.data)) {
          profiles = profilesRes.data;
        } else {
          const profilesFallbackRes = await supabase
            .from("profiles")
            .select("id, email, full_name, student_id");
          if (!profilesFallbackRes.error && Array.isArray(profilesFallbackRes.data)) {
            profiles = profilesFallbackRes.data;
          } else {
            const profilesLegacyRes = await supabase
              .from("profiles")
              .select("id, full_name, student_id");
            if (!profilesLegacyRes.error && Array.isArray(profilesLegacyRes.data)) {
              profiles = profilesLegacyRes.data;
            }
          }
        }

        // Handle quiz_scores (with legacy schema fallback only if the full query errored)
        if (!quizScoresRes.error && Array.isArray(quizScoresRes.data)) {
          quizScores = quizScoresRes.data;
        } else {
          const legacyRes = await supabase
            .from("quiz_scores")
            .select("id, user_id, score, created_at")
            .order("created_at", { ascending: false });
          if (!legacyRes.error && Array.isArray(legacyRes.data)) {
            quizScores = legacyRes.data;
          }
        }
      } catch (e) {
        console.warn("Could not fetch leaderboard data from Supabase:", e);
      }
    }

    if (baseUsers.length === 0) {
      if (isStoreInitialized && globalLeaderboardStore.length > 0) {
        baseUsers = globalLeaderboardStore.map((u) => ({ ...u }));
      } else {
        try {
          const res = await fetch(CLOUD_KV_URL, { cache: "no-store" });
          if (res.ok) {
            const kvData = await res.json();
            if (Array.isArray(kvData) && kvData.length > 0) {
              baseUsers = kvData
                .filter((u: LeaderboardUser) => !isFakeSeedUser(u))
                .map((u: LeaderboardUser) => ({ ...u }));
              isStoreInitialized = true;
            }
          }
        } catch (e) {
          console.warn("Could not fetch remote KV leaderboard store:", e);
        }
      }
    }

    // 2. Synchronize with Supabase profiles (including EMAIL as primary identity) & quiz_scores
    try {
      if (supabase) {
        const profileById = new Map<string, any>();
        const profileByStudentId = new Map<string, any>();
        const profileByEmail = new Map<string, any>();
        if (Array.isArray(profiles)) {
          for (const p of profiles) {
            const pid = String(p.id || "").trim();
            const pSid = String(p.student_id || "").trim();
            const pEmail = normalizeEmail(p.email);
            if (pid) profileById.set(pid, p);
            if (pSid) profileByStudentId.set(pSid, p);
            if (pEmail) profileByEmail.set(pEmail, p);
          }
        }

        // Backfill canonical email onto existing baseUsers from profiles
        for (const u of baseUsers) {
          if (!normalizeEmail(u.email)) {
            const matchedP =
              (u.id && profileById.get(String(u.id).trim())) ||
              (u.student_id && profileByStudentId.get(String(u.student_id).trim()));
            const foundEmail = normalizeEmail(matchedP?.email);
            if (foundEmail) {
              u.email = foundEmail;
            }
          } else {
            u.email = normalizeEmail(u.email);
          }
        }

      // Aggregate quiz_scores per canonical identity (EMAIL FIRST, fallback user_id)
      const userScoresAgg = new Map<
        string,
        {
          uid: string;
          email: string;
          today: number;
          week: number;
          month: number;
          allTime: number;
          userName?: string;
          studentId?: string;
          avatarUrl?: string;
          updatedAt?: string;
          primaryId: string;
          duplicateIds: string[];
        }
      >();

      if (Array.isArray(quizScores)) {
        for (const qs of quizScores) {
          const uid = String(qs.user_id || "").trim();
          if (!uid) continue;

          const matchedProfile =
            profileById.get(uid) ||
            (qs.student_id ? profileByStudentId.get(String(qs.student_id).trim()) : null);
          const resolvedEmail = normalizeEmail(matchedProfile?.email);
          const aggKey = resolvedEmail ? `email:${resolvedEmail}` : `uid:${uid}`;

          const rawScore = Number(qs.score) || 0;
          const rawAllTime = Number(qs.all_time_score ?? rawScore) || 0;
          const hasExplicit4Cols =
            qs.today_score !== undefined ||
            qs.week_score !== undefined ||
            qs.month_score !== undefined;
          const rawToday = hasExplicit4Cols ? Number(qs.today_score) || 0 : 0;
          const rawWeek = hasExplicit4Cols ? Number(qs.week_score) || 0 : 0;
          const rawMonth = hasExplicit4Cols ? Number(qs.month_score) || 0 : rawAllTime;
          const recordDate = qs.updated_at || qs.created_at || new Date().toISOString();

          const finalToday = isBDToday(recordDate) ? rawToday : 0;
          const finalWeek = isBDThisWeek(recordDate) ? rawWeek : 0;
          const finalMonth = isBDThisMonth(recordDate) ? rawMonth : 0;
          const finalAllTime = rawAllTime;

          if (!userScoresAgg.has(aggKey)) {
            userScoresAgg.set(aggKey, {
              uid: matchedProfile?.id ? String(matchedProfile.id) : uid,
              email: resolvedEmail,
              today: finalToday,
              week: finalWeek,
              month: finalMonth,
              allTime: finalAllTime,
              userName: matchedProfile?.full_name || qs.user_name || undefined,
              studentId: matchedProfile?.student_id || qs.student_id || undefined,
              avatarUrl: sanitizeAvatarUrl(matchedProfile?.avatar_url || qs.avatar_url) || undefined,
              updatedAt: recordDate,
              primaryId: qs.id,
              duplicateIds: [],
            });
          } else {
            const agg = userScoresAgg.get(aggKey)!;
            if (qs.id && qs.id !== agg.primaryId) {
              agg.duplicateIds.push(qs.id);
            }
            const aggTime = agg.updatedAt ? new Date(agg.updatedAt).getTime() : 0;
            const qsTime = new Date(recordDate).getTime();
            if (qsTime > aggTime) agg.updatedAt = recordDate;
            agg.allTime = Math.max(agg.allTime, finalAllTime);
            if (isBDToday(recordDate)) agg.today = Math.max(agg.today, finalToday);
            if (isBDThisWeek(recordDate)) agg.week = Math.max(agg.week, finalWeek);
            if (isBDThisMonth(recordDate)) agg.month = Math.max(agg.month, finalMonth);
            if (!agg.userName && (matchedProfile?.full_name || qs.user_name)) {
              agg.userName = matchedProfile?.full_name || qs.user_name;
            }
            if (!agg.studentId && (matchedProfile?.student_id || qs.student_id)) {
              agg.studentId = matchedProfile?.student_id || qs.student_id;
            }
            const safeAv = sanitizeAvatarUrl(matchedProfile?.avatar_url || qs.avatar_url);
            if (!agg.avatarUrl && safeAv) agg.avatarUrl = safeAv;
          }
        }

        // Background cleanup of duplicate rows inside quiz_scores
        const allDuplicateIds: string[] = [];
        userScoresAgg.forEach((agg) => {
          if (agg.duplicateIds.length > 0) allDuplicateIds.push(...agg.duplicateIds);
        });
        if (allDuplicateIds.length > 0) {
          void Promise.resolve(
            supabase.from("quiz_scores").delete().in("id", allDuplicateIds.slice(0, 100))
          ).catch(() => {});
        }
      }

      // Merge profiles + quiz_scores into baseUsers (EMAIL FIRST — never name matching!)
      if (Array.isArray(profiles) && profiles.length > 0) {
        for (const p of profiles) {
          const uid = String(p.id || "").trim();
          const pEmail = normalizeEmail(p.email);
          const pName = p.full_name || "শিক্ষার্থী";
          const pStudentId = p.student_id || `JM-${uid.substring(0, 6)}`;
          const pAvatar = sanitizeAvatarUrl((p as any).avatar_url);
          const aggKey = pEmail ? `email:${pEmail}` : `uid:${uid}`;
          const agg = userScoresAgg.get(aggKey) || userScoresAgg.get(`uid:${uid}`) || {
            uid,
            email: pEmail,
            today: 0,
            week: 0,
            month: 0,
            allTime: 0,
            avatarUrl: "",
            updatedAt: undefined,
            primaryId: "",
            duplicateIds: [],
          };
          const aggAvatar = sanitizeAvatarUrl(agg.avatarUrl);

          const existingIdx = baseUsers.findIndex((u) => {
            const uEmail = normalizeEmail(u.email);
            if (pEmail && uEmail) return uEmail === pEmail;
            if (uid && u.id && String(u.id).trim() === uid) return true;
            if (!pEmail && !uEmail && pStudentId && u.student_id === pStudentId) return true;
            return false;
          });

          if (existingIdx >= 0) {
            const ex = baseUsers[existingIdx];
            const exTime = ex.updated_at ? new Date(ex.updated_at).getTime() : 0;
            const aggTime = agg.updatedAt ? new Date(agg.updatedAt).getTime() : 0;
            const dbIsNewer = aggTime > exTime + 1000;

            ex.id = uid || ex.id;
            if (pEmail) ex.email = pEmail;
            ex.name = pName || ex.name;
            ex.student_id = pStudentId || ex.student_id;
            ex.avatar_url = pAvatar || aggAvatar || sanitizeAvatarUrl(ex.avatar_url) || "";

            const { events: exEvents, hadEventsArray } = resolveUserScoreEvents(ex, now);
            let nextEvents = exEvents;
            const { dailyScores: exDaily, hadDailyMap } = resolveUserDailyScores(ex);
            let nextDaily = { ...exDaily };
            const todayKey = getBDDateKey();

            if (!hadEventsArray) {
              // Legacy migration path: merge daily_scores once before freezing into score_events
              if (!hadDailyMap && agg.week > 0 && isBDThisWeek(agg.updatedAt || ex.updated_at, now)) {
                const dKey = getBDDateKey(agg.updatedAt || ex.updated_at);
                nextDaily = pruneDailyScoresToLast7Days({
                  ...nextDaily,
                  [dKey]: Math.max(nextDaily[dKey] || 0, agg.week),
                });
              } else if (dbIsNewer && agg.today > 0 && isBDToday(agg.updatedAt, now)) {
                nextDaily = pruneDailyScoresToLast7Days({
                  ...nextDaily,
                  [todayKey]: Math.max(nextDaily[todayKey] || 0, agg.today),
                });
              }
              nextEvents = seedScoreEventsFromLegacyUser(
                {
                  ...ex,
                  daily_scores: nextDaily,
                  today_score: Math.max(ex.today_score || 0, isBDToday(agg.updatedAt, now) ? agg.today : 0),
                  week_score: Math.max(ex.week_score || 0, isBDThisWeek(agg.updatedAt, now) ? agg.week : 0),
                  month_score: Math.max(ex.month_score || 0, isBDThisMonth(agg.updatedAt, now) ? agg.month : 0),
                  updated_at: dbIsNewer && agg.updatedAt ? agg.updatedAt : ex.updated_at,
                },
                now
              );
            } else if (dbIsNewer && agg.allTime > (ex.all_time_score || 0)) {
              // Only append strictly positive unseen score delta from newer quiz_scores row (prevents resurrecting expired scores)
              const unseenDelta = agg.allTime - (ex.all_time_score || 0);
              nextEvents = appendScoreEvent(nextEvents, unseenDelta, aggTime || now, now);
            }

            ex.daily_scores = nextDaily;
            ex.score_events = nextEvents;
            ex.all_time_score = Math.max(ex.all_time_score || 0, agg.allTime);
            if (dbIsNewer && agg.updatedAt) ex.updated_at = agg.updatedAt;
            baseUsers[existingIdx] = enforcePeriodInvariants(ex, now);
          } else {
            const aggDateKey = getBDDateKey(agg.updatedAt);
            const seededDaily =
              agg.week > 0 && isBDThisWeek(agg.updatedAt, now)
                ? pruneDailyScoresToLast7Days({ [aggDateKey]: agg.week })
                : {};
            const seededEvents = seedScoreEventsFromLegacyUser(
              {
                today_score: agg.today,
                week_score: agg.week,
                month_score: agg.month,
                daily_scores: seededDaily,
                updated_at: agg.updatedAt,
              },
              now
            );
            baseUsers.push(
              enforcePeriodInvariants(
                {
                  id: uid,
                  email: pEmail || undefined,
                  name: pName,
                  student_id: pStudentId,
                  avatar_url: pAvatar || aggAvatar || "",
                  today_score: agg.today,
                  week_score: agg.week,
                  month_score: agg.month,
                  all_time_score: agg.allTime,
                  daily_scores: seededDaily,
                  score_events: seededEvents,
                  updated_at: agg.updatedAt || new Date().toISOString(),
                },
                now
              )
            );
          }
        }
      }

      // Incorporate any quiz_scores users that were not in profiles table
      userScoresAgg.forEach((agg) => {
        const found = baseUsers.some((u) => {
          const uEmail = normalizeEmail(u.email);
          if (agg.email && uEmail) return uEmail === agg.email;
          if (agg.uid && u.id === agg.uid) return true;
          return false;
        });
        if (!found) {
          const aggDateKey = getBDDateKey(agg.updatedAt);
          const seededDaily =
            agg.week > 0 && isBDThisWeek(agg.updatedAt, now)
              ? pruneDailyScoresToLast7Days({ [aggDateKey]: agg.week })
              : {};
          const seededEvents = seedScoreEventsFromLegacyUser(
            {
              today_score: agg.today,
              week_score: agg.week,
              month_score: agg.month,
              daily_scores: seededDaily,
              updated_at: agg.updatedAt,
            },
            now
          );
          baseUsers.push(
            enforcePeriodInvariants(
              {
                id: agg.uid,
                email: agg.email || undefined,
                name: agg.userName || "শিক্ষার্থী",
                student_id: agg.studentId || `JM-${agg.uid.substring(0, 6)}`,
                avatar_url: sanitizeAvatarUrl(agg.avatarUrl),
                today_score: agg.today,
                week_score: agg.week,
                month_score: agg.month,
                all_time_score: agg.allTime,
                daily_scores: seededDaily,
                score_events: seededEvents,
                updated_at: agg.updatedAt || new Date().toISOString(),
              },
              now
            )
          );
        }
      });
    }
  } catch (err) {
    console.warn("Error augmenting store from Supabase DB:", err);
  }

  // 3. Deduplicate & consolidate strictly by EMAIL FIRST (never by name!)
  const dedupedMap = new Map<string, LeaderboardUser>();
  let hadRollingPruneOrFix = rawAppConfigHadFakeSeeds;

  for (const rawUser of baseUsers) {
    if (isFakeSeedUser(rawUser)) {
      hadRollingPruneOrFix = true;
      continue;
    }

    const rawHadEvents = Array.isArray(rawUser.score_events);
    const { events: uEvents } = resolveUserScoreEvents(rawUser, now);
    const { dailyScores: uDaily } = resolveUserDailyScores(rawUser);
    const normalized = enforcePeriodInvariants(
      {
        ...rawUser,
        email: normalizeEmail(rawUser.email) || undefined,
        avatar_url: sanitizeAvatarUrl(rawUser.avatar_url),
        daily_scores: uDaily,
        score_events: uEvents,
        updated_at: rawUser.updated_at || new Date().toISOString(),
      },
      now
    );

    if (
      !rawHadEvents ||
      normalized.week_score !== Number(rawUser.week_score || 0) ||
      normalized.month_score !== Number(rawUser.month_score || 0) ||
      normalized.all_time_score !== Number(rawUser.all_time_score || 0) ||
      normalized.today_score !== Number(rawUser.today_score || 0) ||
      (rawUser.score_events && normalized.score_events!.length !== rawUser.score_events.length)
    ) {
      hadRollingPruneOrFix = true;
    }

    const uEmail = normalizeEmail(normalized.email);
    const uUid = String(normalized.id || "").trim();
    const uSid = String(normalized.student_id || "").trim();
    const uAvatar = sanitizeAvatarUrl(normalized.avatar_url);

    // Match existing entry in dedupedMap strictly by EMAIL first, then exact UUID, then legacy student_id (only if both lack email).
    // NEVER merge two accounts by avatar URL or name because one person can have multiple distinct email accounts.
    let matchedKey: string | null = null;
    for (const [key, existing] of dedupedMap.entries()) {
      const exEmail = normalizeEmail(existing.email);
      if (uEmail && exEmail) {
        if (uEmail === exEmail) {
          matchedKey = key;
          break;
        }
        // Two different verified emails are NEVER the same user.
        continue;
      }
      if (uUid && existing.id && existing.id === uUid) {
        matchedKey = key;
        break;
      }
      if (!uEmail && !exEmail && uSid && existing.student_id && existing.student_id === uSid) {
        matchedKey = key;
        break;
      }
    }

    if (matchedKey) {
      const ex = dedupedMap.get(matchedKey)!;
      const mergedDaily = mergeDailyScores(ex.daily_scores, normalized.daily_scores);
      const mergedEvents = mergeScoreEvents(ex.score_events, normalized.score_events, now);
      const exTime = ex.updated_at ? new Date(ex.updated_at).getTime() : 0;
      const nTime = normalized.updated_at ? new Date(normalized.updated_at).getTime() : 0;
      const latestUpdatedAt = nTime > exTime ? normalized.updated_at : ex.updated_at;

      const consolidated = enforcePeriodInvariants(
        {
          ...ex,
          id: (ex.email ? ex.id : normalized.id) || ex.id || normalized.id,
          email: normalizeEmail(ex.email) || uEmail || undefined,
          name:
            normalized.name && normalized.name !== "শিক্ষার্থী" && (!ex.name || ex.name === "শিক্ষার্থী")
              ? normalized.name
              : ex.name,
          student_id: ex.student_id || uSid,
          avatar_url: ex.avatar_url || uAvatar,
          daily_scores: mergedDaily,
          score_events: mergedEvents,
          all_time_score: Math.max(ex.all_time_score || 0, normalized.all_time_score || 0),
          updated_at: latestUpdatedAt,
        },
        now
      );

      dedupedMap.set(matchedKey, consolidated);
      hadRollingPruneOrFix = true;
    } else {
      const canonicalKey = uEmail
        ? `email:${uEmail}`
        : uUid
        ? `uid:${uUid}`
        : `sid:${uSid}`;
      dedupedMap.set(canonicalKey, normalized);
    }
  }

  const sanitizedUsers = Array.from(dedupedMap.values());
  const hadDuplicates = sanitizedUsers.length < baseUsers.length;

    globalLeaderboardStore = sanitizedUsers;
    lastDbSyncTime = Date.now();

    const shouldAutoSaveNow =
      didReadAppConfigFromDb &&
      (rawAppConfigHadFakeSeeds ||
        hadDuplicates ||
        (hadRollingPruneOrFix && loadNow - lastAutoSaveTime >= AUTO_SAVE_THROTTLE_MS));

    if (shouldAutoSaveNow) {
      lastAutoSaveTime = loadNow;
      saveServerStore(sanitizedUsers).catch(() => {});
    }

    return globalLeaderboardStore;
  };

  const promise = runLoad().finally(() => {
    if (activeLoadPromise === promise) {
      activeLoadPromise = null;
    }
  });
  if (!forceDbSync) {
    activeLoadPromise = promise;
    // True stale-while-revalidate: return warm snapshot immediately while Supabase syncs in background.
    if (hasWarmStore) {
      void promise.catch(() => {});
      return globalLeaderboardStore.map((u) => enforcePeriodInvariants(u, now));
    }
  }
  return promise;
}

async function saveServerStore(users: LeaderboardUser[]) {
  const cleanUsers = users
    .filter((u) => !isFakeSeedUser(u))
    .map(({ is_pro: _omitPro, ...rest }) => rest);
  globalLeaderboardStore = cleanUsers;
  isStoreInitialized = true;
  lastDbSyncTime = Date.now();

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from("app_config").upsert(
        { key: "jobmaster_leaderboard_v2", value: cleanUsers, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
    }

    // Fire-and-forget external KV backup so slow/unresponsive kvdb.io never blocks API responses.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    void fetch(CLOUD_KV_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cleanUsers),
      signal: controller.signal,
    })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
  } catch (e) {
    console.warn("Could not persist leaderboard store remotely:", e);
  }
}

// GET /api/leaderboard
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const force = searchParams.get("force") === "true";
  const compact = searchParams.get("compact") === "1" || searchParams.get("view") === "public";
  const rawUsers = await loadServerStore(force);
  const usersWithPro = await attachProStatus(rawUsers, force);
  const users = compact ? toCompactPublicUsers(usersWithPro) : usersWithPro;
  const cacheHeader =
    compact && !force
      ? "public, max-age=60, s-maxage=120, stale-while-revalidate=600"
      : "no-store, no-cache, must-revalidate, proxy-revalidate";

  return NextResponse.json(
    { users },
    {
      headers: {
        "Cache-Control": cacheHeader,
        ...(force || !compact ? { Pragma: "no-cache", Expires: "0" } : {}),
      },
    }
  );
}

// PUT /api/leaderboard - Sync Profile changes & merge duplicates by EMAIL
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, email, userName, studentId, avatarUrl, oldStudentId } = body;
    let normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail) {
      normalizedEmail = await lookupEmailFromProfiles(userId, studentId || oldStudentId);
    }

    if (!normalizedEmail && !userId && !studentId) {
      return NextResponse.json({ error: "Missing email, userId or studentId" }, { status: 400 });
    }

    const currentUsers = await loadServerStore(true);
    const matchingIndices: number[] = [];

    for (let i = 0; i < currentUsers.length; i++) {
      const u = currentUsers[i];
      const uEmail = normalizeEmail(u.email);
      if (normalizedEmail && uEmail) {
        if (uEmail === normalizedEmail) matchingIndices.push(i);
        continue;
      }
      const idMatch = userId && u.id === userId;
      const sidMatch = studentId && u.student_id === studentId;
      const oldSidMatch = oldStudentId && u.student_id === oldStudentId;
      if (idMatch || sidMatch || oldSidMatch) {
        matchingIndices.push(i);
      }
    }

    const safeAvatarUrl = sanitizeAvatarUrl(avatarUrl);
    let matchedCount = 0;

    if (matchingIndices.length > 0) {
      const primaryIdx = matchingIndices[0];
      let primary = currentUsers[primaryIdx];
      if (userId) primary.id = userId;
      if (normalizedEmail) primary.email = normalizedEmail;
      if (userName) primary.name = userName;
      if (studentId) primary.student_id = studentId;
      if (safeAvatarUrl) primary.avatar_url = safeAvatarUrl;

      const nowMs = Date.now();
      for (let i = 1; i < matchingIndices.length; i++) {
        const other = currentUsers[matchingIndices[i]];
        const mergedDaily = mergeDailyScores(primary.daily_scores, other.daily_scores);
        const mergedEvents = mergeScoreEvents(primary.score_events, other.score_events, nowMs);
        primary.daily_scores = mergedDaily;
        primary.score_events = mergedEvents;
        primary.all_time_score = Math.max(primary.all_time_score || 0, other.all_time_score || 0);
      }
      primary.updated_at = new Date(nowMs).toISOString();
      primary = enforcePeriodInvariants(primary, nowMs);
      currentUsers[primaryIdx] = primary;

      const toRemove = new Set(matchingIndices.slice(1));
      const cleaned = currentUsers.filter((_, idx) => !toRemove.has(idx));
      await saveServerStore(cleaned);
      matchedCount = matchingIndices.length;
    }

    try {
      const supabase = getSupabase();
      if (supabase) {
        const scorePayload: any = { updated_at: new Date().toISOString() };
        if (userName) scorePayload.user_name = userName;
        if (studentId) scorePayload.student_id = studentId;
        if (safeAvatarUrl) scorePayload.avatar_url = safeAvatarUrl;

        const filters: string[] = [];
        if (isValidUuid(userId)) filters.push(`user_id.eq.${userId}`);
        if (studentId) filters.push(`student_id.eq.${studentId}`);
        if (oldStudentId) filters.push(`student_id.eq.${oldStudentId}`);
        if (filters.length > 0) {
          await supabase.from("quiz_scores").update(scorePayload).or(filters.join(","));
        }
      }
    } catch (dbErr) {
      console.warn("DB quiz_scores sync warning:", dbErr);
    }

    const refreshed = await attachProStatus(await loadServerStore(true));
    return NextResponse.json({ success: true, matchedCount, users: refreshed });
  } catch (err: any) {
    console.error("PUT /api/leaderboard error:", err);
    return NextResponse.json({ error: err?.message || "Leaderboard sync failed" }, { status: 500 });
  }
}

// POST /api/leaderboard - Submit quiz score keyed strictly by EMAIL across all 4 periods
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, email, userName, studentId, avatarUrl, score } = body;

    if ((!userId && !email) || typeof score !== "number" || score < 0) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    let userEmail = normalizeEmail(email);
    if (!userEmail) {
      userEmail = await lookupEmailFromProfiles(userId, studentId);
    }

    const currentUsers = await loadServerStore(true);
    const existingIndex = currentUsers.findIndex((u) => {
      const uEmail = normalizeEmail(u.email);
      if (userEmail && uEmail) return uEmail === userEmail;
      if (userId && u.id === userId) return true;
      return false;
    });

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const todayKey = getBDDateKey(nowMs);
    const safeAvatarUrl = sanitizeAvatarUrl(avatarUrl);
    let resolvedUserId = userId || "";
    let resolvedStudentId = studentId || "";
    let finalToday = score;
    let finalWeek = score;
    let finalMonth = score;
    let finalAllTime = score;

    if (existingIndex >= 0) {
      const u = currentUsers[existingIndex];
      const { events: prevEvents } = resolveUserScoreEvents(u, nowMs);
      const nextEvents = appendScoreEvent(prevEvents, score, nowMs, nowMs);

      const { dailyScores: prevDaily } = resolveUserDailyScores(u);
      const nextDaily = pruneDailyScoresToLast7Days({
        ...prevDaily,
        [todayKey]: (prevDaily[todayKey] || 0) + score,
      });

      const updated = enforcePeriodInvariants(
        {
          ...u,
          id: userId || u.id,
          email: userEmail || normalizeEmail(u.email) || undefined,
          name: userName || u.name,
          student_id: studentId || u.student_id,
          avatar_url: safeAvatarUrl || u.avatar_url || "",
          daily_scores: nextDaily,
          score_events: nextEvents,
          all_time_score: (u.all_time_score || 0) + score,
          updated_at: nowIso,
        },
        nowMs
      );

      finalToday = updated.today_score;
      finalWeek = updated.week_score;
      finalMonth = updated.month_score;
      finalAllTime = updated.all_time_score;
      resolvedUserId = updated.id;
      resolvedStudentId = updated.student_id;
      currentUsers[existingIndex] = updated;
    } else {
      resolvedStudentId = studentId || `JM-${Math.floor(100000 + Math.random() * 900000)}`;
      resolvedUserId = userId || (userEmail ? `email_${userEmail}` : `user_${Date.now()}`);
      const initialDaily: Record<string, number> = score > 0 ? { [todayKey]: score } : {};
      const initialEvents: ScoreEvent[] = appendScoreEvent([], score, nowMs, nowMs);
      const newUser = enforcePeriodInvariants(
        {
          id: resolvedUserId,
          email: userEmail || undefined,
          name: userName || "শিক্ষার্থী",
          student_id: resolvedStudentId,
          avatar_url: safeAvatarUrl,
          today_score: score,
          week_score: score,
          month_score: score,
          all_time_score: score,
          daily_scores: initialDaily,
          score_events: initialEvents,
          updated_at: nowIso,
        },
        nowMs
      );
      finalToday = newUser.today_score;
      finalWeek = newUser.week_score;
      finalMonth = newUser.month_score;
      finalAllTime = newUser.all_time_score;
      currentUsers.push(newUser);
    }

    await saveServerStore(currentUsers);

    // Mirror to Supabase quiz_scores table
    try {
      const supabase = getSupabase();
      if (supabase && isValidUuid(resolvedUserId)) {
        const { data: existingRows } = await supabase
          .from("quiz_scores")
          .select("id")
          .eq("user_id", resolvedUserId);

        if (existingRows && existingRows.length > 0) {
          const primary = existingRows[0];
          const updatePayload: any = {
            today_score: finalToday,
            week_score: finalWeek,
            month_score: finalMonth,
            all_time_score: finalAllTime,
            score: finalAllTime,
            user_name: userName || "শিক্ষার্থী",
            student_id: resolvedStudentId,
            updated_at: nowIso,
          };
          if (safeAvatarUrl) updatePayload.avatar_url = safeAvatarUrl;

          const { error: updateErr } = await supabase
            .from("quiz_scores")
            .update(updatePayload)
            .eq("id", primary.id);

          if (updateErr) {
            await supabase
              .from("quiz_scores")
              .update({ score: finalAllTime, created_at: nowIso })
              .eq("id", primary.id);
          }

          if (existingRows.length > 1) {
            const dups = existingRows.slice(1).map((r) => r.id);
            await supabase.from("quiz_scores").delete().in("id", dups);
          }
        } else {
          const insertPayload: any = {
            user_id: resolvedUserId,
            user_name: userName || "শিক্ষার্থী",
            student_id: resolvedStudentId,
            avatar_url: safeAvatarUrl,
            today_score: finalToday,
            week_score: finalWeek,
            month_score: finalMonth,
            all_time_score: finalAllTime,
            score: finalAllTime,
            updated_at: nowIso,
            created_at: nowIso,
          };
          const { error: insertErr } = await supabase.from("quiz_scores").insert([insertPayload]);
          if (insertErr) {
            await supabase
              .from("quiz_scores")
              .insert([{ user_id: resolvedUserId, score: finalAllTime, created_at: nowIso }]);
          }
        }
      }
    } catch (dbErr) {
      console.warn("DB quiz_scores 4-score write notice:", dbErr);
    }

    const usersWithPro = await attachProStatus(currentUsers);
    return NextResponse.json({ success: true, users: usersWithPro });
  } catch (e) {
    console.error("POST /api/leaderboard error:", e);
    return NextResponse.json({ error: "Failed to submit score" }, { status: 500 });
  }
}

// DELETE /api/leaderboard - Admin cleanup of duplicate quiz_scores rows
export async function DELETE() {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 400 });
    }

    const { data: allScores, error } = await supabase
      .from("quiz_scores")
      .select("id, user_id, score, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    let deletedCount = 0;
    const userMap = new Map<string, string>();
    const duplicateIdsToDelete: string[] = [];

    if (Array.isArray(allScores)) {
      for (const row of allScores) {
        if (!row.user_id) {
          duplicateIdsToDelete.push(row.id);
          continue;
        }
        if (!userMap.has(row.user_id)) {
          userMap.set(row.user_id, row.id);
        } else {
          duplicateIdsToDelete.push(row.id);
        }
      }
    }

    if (duplicateIdsToDelete.length > 0) {
      const batchSize = 100;
      for (let i = 0; i < duplicateIdsToDelete.length; i += batchSize) {
        const batch = duplicateIdsToDelete.slice(i, i + batchSize);
        await supabase.from("quiz_scores").delete().in("id", batch);
        deletedCount += batch.length;
      }
    }

    await loadServerStore(true);

    return NextResponse.json({
      success: true,
      message: `ক্লিনআপ সম্পন্ন হয়েছে! ${deletedCount} টি অপ্রয়োজনীয় ডুপ্লিকেট রেকর্ড মুছে ফেলা হয়েছে এবং ১ ইউজার = ১ রেকর্ড বজায় রাখা হয়েছে।`,
      deletedCount,
      uniqueUsersCount: userMap.size,
    });
  } catch (e: any) {
    console.error("DELETE /api/leaderboard error:", e);
    return NextResponse.json({ error: e.message || "Cleanup failed" }, { status: 500 });
  }
}

// PATCH /api/leaderboard - Admin modify user score (matched by EMAIL or userId)
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, email, today_score, week_score, month_score, all_time_score, name } = body;
    const normalizedEmail = normalizeEmail(email);

    if (!userId && !normalizedEmail) {
      return NextResponse.json({ error: "Missing userId or email" }, { status: 400 });
    }

    const currentUsers = await loadServerStore(true);
    const existingIndex = currentUsers.findIndex((u) => {
      const uEmail = normalizeEmail(u.email);
      if (normalizedEmail && uEmail) return uEmail === normalizedEmail;
      return Boolean(userId && u.id === userId);
    });

    const nowMs = Date.now();
    const todayKey = getBDDateKey(nowMs);
    let updatedUserId = userId || "";
    const overrides = {
      ...(typeof today_score === "number" ? { today: today_score } : {}),
      ...(typeof week_score === "number" ? { week: week_score } : {}),
      ...(typeof month_score === "number" ? { month: month_score } : {}),
    };

    if (existingIndex >= 0) {
      const u = { ...currentUsers[existingIndex] };
      if (normalizedEmail) u.email = normalizedEmail;
      const { events: prevEvents } = resolveUserScoreEvents(u, nowMs);
      u.score_events = applyAdminScoreOverrides(prevEvents, overrides, nowMs);
      if (typeof week_score === "number") {
        u.daily_scores = week_score > 0 ? { [todayKey]: week_score } : {};
      }
      if (typeof all_time_score === "number") u.all_time_score = all_time_score;
      if (name) u.name = name;
      u.updated_at = new Date(nowMs).toISOString();
      const enforced = enforcePeriodInvariants(u, nowMs);
      updatedUserId = enforced.id;
      currentUsers[existingIndex] = enforced;
    } else {
      const safeWeekVal = week_score || 0;
      const initialEvents = applyAdminScoreOverrides([], overrides, nowMs);
      const newUser = enforcePeriodInvariants(
        {
          id: userId || `email_${normalizedEmail}`,
          email: normalizedEmail || undefined,
          name: name || "শিক্ষার্থী",
          student_id: `JM-${Math.floor(100000 + Math.random() * 900000)}`,
          avatar_url: "",
          today_score: today_score || 0,
          week_score: safeWeekVal,
          month_score: month_score || 0,
          all_time_score: all_time_score || 0,
          daily_scores: safeWeekVal > 0 ? { [todayKey]: safeWeekVal } : {},
          score_events: initialEvents,
          updated_at: new Date(nowMs).toISOString(),
        },
        nowMs
      );
      updatedUserId = newUser.id;
      currentUsers.push(newUser);
    }

    await saveServerStore(currentUsers);

    try {
      const supabase = getSupabase();
      if (supabase && isValidUuid(updatedUserId)) {
        const u = currentUsers.find((user) => user.id === updatedUserId);
        if (u) {
          const updatePayload: any = {
            today_score: u.today_score || 0,
            week_score: u.week_score || 0,
            month_score: u.month_score || 0,
            all_time_score: u.all_time_score || 0,
            score: u.all_time_score || 0,
            user_name: u.name,
            updated_at: new Date().toISOString(),
          };
          const { error } = await supabase
            .from("quiz_scores")
            .update(updatePayload)
            .eq("user_id", updatedUserId);
          if (error) {
            await supabase
              .from("quiz_scores")
              .update({ score: u.all_time_score || 0, created_at: new Date().toISOString() })
              .eq("user_id", updatedUserId);
          }
        }
      }
    } catch (err) {
      console.warn("PATCH supabase quiz_scores sync notice:", err);
    }

    const usersWithPro = await attachProStatus(currentUsers);
    return NextResponse.json({ success: true, users: usersWithPro });
  } catch (e) {
    console.error("PATCH /api/leaderboard error:", e);
    return NextResponse.json({ error: "Failed to update score" }, { status: 500 });
  }
}
