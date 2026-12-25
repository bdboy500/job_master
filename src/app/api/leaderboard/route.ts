import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";
import {
  LeaderboardUser,
  INITIAL_LEADERBOARD_USERS,
  getBangladeshDate,
  getBDDailyCycleStart,
  getBDWeeklyCycleStart,
  getBDMonthlyCycleStart,
  getBDDateKey,
  computeRolling7DayScore,
  pruneDailyScoresToLast7Days,
  isToday as isBDToday,
  isThisWeek as isBDThisWeek,
  isThisMonth as isBDThisMonth
} from "@/src/lib/leaderboard";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const CLOUD_KV_URL = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_leaderboard_v2";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isValidUuid(value?: string | null): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

function sanitizeAvatarUrl(value?: string | null): string {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return "";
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
  const hasMap = Boolean(u.daily_scores && typeof u.daily_scores === "object" && Object.keys(u.daily_scores).length > 0);
  if (hasMap) {
    return {
      dailyScores: pruneDailyScoresToLast7Days(u.daily_scores),
      hadDailyMap: true,
    };
  }
  const seeded: Record<string, number> = {};
  if (isBDThisWeek(u.updated_at)) {
    const rawWeek = Number(u.week_score ?? (u as any).score ?? 0);
    if (!Number.isNaN(rawWeek) && rawWeek > 0) {
      seeded[getBDDateKey(u.updated_at)] = rawWeek;
    }
  }
  if (isBDToday(u.updated_at)) {
    const rawToday = Number(u.today_score ?? 0);
    const todayKey = getBDDateKey();
    if (!Number.isNaN(rawToday) && rawToday > 0) {
      seeded[todayKey] = Math.max(seeded[todayKey] || 0, rawToday);
    }
  }
  return {
    dailyScores: pruneDailyScoresToLast7Days(seeded),
    hadDailyMap: false,
  };
}

// In-memory cache for server persistence & lightning-fast SWR caching (Strategy 4)
let globalLeaderboardStore: LeaderboardUser[] = [...INITIAL_LEADERBOARD_USERS];
let isStoreInitialized = false;
let lastDbSyncTime = 0;
const DB_SYNC_INTERVAL_MS = 10000; // 10s passive cache TTL; force/mutations always read fresh from DB

async function loadServerStore(forceDbSync = false): Promise<LeaderboardUser[]> {
  const now = Date.now();

  // If already initialized and within passive cache TTL, return instantly without hitting DB
  if (!forceDbSync && isStoreInitialized && globalLeaderboardStore.length > 0 && (now - lastDbSyncTime < DB_SYNC_INTERVAL_MS)) {
    return globalLeaderboardStore;
  }

  let baseUsers: LeaderboardUser[] = [];
  let didReadAppConfigFromDb = false;

  // Always read fresh from Supabase app_config when uninitialized OR forceDbSync is requested
  // (prevents multi-instance / serverless memory drift like 10 -> 12 -> 13 -> 10).
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("app_config")
        .select("key, value")
        .eq("key", "jobmaster_leaderboard_v2")
        .maybeSingle();

      if (!error && data && Array.isArray(data.value) && data.value.length > 0) {
        baseUsers = data.value.map((u: LeaderboardUser) => ({ ...u }));
        isStoreInitialized = true;
        didReadAppConfigFromDb = true;
      }
    }
  } catch (e) {
    console.warn("Could not fetch app_config leaderboard store:", e);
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
            baseUsers = kvData;
            isStoreInitialized = true;
          }
        }
      } catch (e) {
        console.warn("Could not fetch remote KV leaderboard store:", e);
      }
    }
  }

  if (baseUsers.length === 0) {
    baseUsers = [...INITIAL_LEADERBOARD_USERS];
    isStoreInitialized = true;
  }

  // Strategy 1, 2 & 3: Synchronize with Supabase profiles and quiz_scores with Auto-Deduplication
  try {
    const supabase = getSupabase();
    if (supabase) {
      let profiles: any[] | null = null;
      const profilesFullRes = await supabase
        .from("profiles")
        .select("id, full_name, student_id, avatar_url");
      if (!profilesFullRes.error && Array.isArray(profilesFullRes.data)) {
        profiles = profilesFullRes.data;
      } else {
        const profilesFallbackRes = await supabase
          .from("profiles")
          .select("id, full_name, student_id");
        if (!profilesFallbackRes.error && Array.isArray(profilesFallbackRes.data)) {
          profiles = profilesFallbackRes.data;
        }
      }

      let quizScores: any[] | null = null;
      
      // Attempt to select full 4-score columns first
      const fullRes = await supabase
        .from("quiz_scores")
        .select("id, user_id, user_name, student_id, avatar_url, today_score, week_score, month_score, all_time_score, score, updated_at, created_at")
        .order("updated_at", { ascending: false });

      if (!fullRes.error && Array.isArray(fullRes.data)) {
        quizScores = fullRes.data;
      } else {
        // Fallback to legacy columns if table doesn't have 4 columns yet
        const legacyRes = await supabase
          .from("quiz_scores")
          .select("id, user_id, score, created_at")
          .order("created_at", { ascending: false });
        if (!legacyRes.error && Array.isArray(legacyRes.data)) {
          quizScores = legacyRes.data;
        }
      }

      // Aggregate quiz scores per user according to cycles and detect duplicates to clean
      const userScoresAgg = new Map<
        string,
        {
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
          const uid = String(qs.user_id || "");
          if (!uid) continue;
          
          const rawScore = Number(qs.score) || 0;
          const rawAllTime = Number(qs.all_time_score ?? rawScore) || 0;
          const hasExplicit4Cols =
            qs.today_score !== undefined || qs.week_score !== undefined || qs.month_score !== undefined;
          const rawToday = hasExplicit4Cols ? Number(qs.today_score) || 0 : 0;
          const rawWeek = hasExplicit4Cols ? Number(qs.week_score) || 0 : 0;
          const rawMonth = hasExplicit4Cols ? Number(qs.month_score) || 0 : rawAllTime;
          const recordDate = qs.updated_at || qs.created_at || new Date().toISOString();

          // Calculate cycle freshness based on Bangladesh Time (UTC+6)
          const validToday = isBDToday(recordDate);
          const validWeek = isBDThisWeek(recordDate);
          const validMonth = isBDThisMonth(recordDate);

          const finalToday = validToday ? rawToday : 0;
          const finalWeek = validWeek ? rawWeek : 0;
          const finalMonth = validMonth ? rawMonth : 0;
          const finalAllTime = rawAllTime;

          if (!userScoresAgg.has(uid)) {
            userScoresAgg.set(uid, { 
              today: finalToday, 
              week: finalWeek, 
              month: finalMonth, 
              allTime: finalAllTime,
              userName: qs.user_name || undefined,
              studentId: qs.student_id || undefined,
              avatarUrl: sanitizeAvatarUrl(qs.avatar_url) || undefined,
              updatedAt: recordDate,
              primaryId: qs.id,
              duplicateIds: []
            });
          } else {
            // Found a duplicate row for this user! (Strategy 3: auto cleanup)
            const agg = userScoresAgg.get(uid)!;
            if (qs.id && qs.id !== agg.primaryId) {
              agg.duplicateIds.push(qs.id);
            }
            agg.allTime = Math.max(agg.allTime, finalAllTime);
            if (validToday) agg.today = Math.max(agg.today, finalToday);
            if (validWeek) agg.week = Math.max(agg.week, finalWeek);
            if (validMonth) agg.month = Math.max(agg.month, finalMonth);
            if (!agg.userName && qs.user_name) agg.userName = qs.user_name;
            if (!agg.studentId && qs.student_id) agg.studentId = qs.student_id;
            const qsSafeAvatar = sanitizeAvatarUrl(qs.avatar_url);
            if (!agg.avatarUrl && qsSafeAvatar) agg.avatarUrl = qsSafeAvatar;
          }
        }

        // Background cleanup of duplicate IDs if found (keeps DB lean and compact)
        const allDuplicateIds: string[] = [];
        userScoresAgg.forEach((agg) => {
          if (agg.duplicateIds.length > 0) {
            allDuplicateIds.push(...agg.duplicateIds);
          }
        });

        if (allDuplicateIds.length > 0) {
          // Asynchronously prune redundant duplicates
          void Promise.resolve(
            supabase.from("quiz_scores").delete().in("id", allDuplicateIds.slice(0, 100))
          ).then(
            () => console.log(`[Auto-Clean] Pruned ${allDuplicateIds.length} duplicate quiz_scores rows`),
            (err) => console.warn("Prune error:", err)
          );
        }
      }

      // Merge profiles & aggregated scores into baseUsers
      if (Array.isArray(profiles) && profiles.length > 0) {
        for (const p of profiles) {
          const uid = String(p.id);
          const pName = p.full_name || "শিক্ষার্থী";
          const pStudentId = p.student_id || `JM-${uid.substring(0, 6)}`;
          const pAvatar = sanitizeAvatarUrl((p as any).avatar_url);
          const agg = userScoresAgg.get(uid) || { today: 0, week: 0, month: 0, allTime: 0, avatarUrl: "", primaryId: "", duplicateIds: [] };
          const aggAvatar = sanitizeAvatarUrl(agg.avatarUrl);

          const existingIdx = baseUsers.findIndex(
            (u) => u.id === uid || (pStudentId && u.student_id === pStudentId)
          );

          if (existingIdx >= 0) {
            const ex = baseUsers[existingIdx];
            const exTime = ex.updated_at ? new Date(ex.updated_at).getTime() : 0;
            const aggTime = agg.updatedAt ? new Date(agg.updatedAt).getTime() : 0;
            const dbIsNewer = aggTime > exTime + 1000;

            ex.id = uid; // ensure ID is matched
            ex.name = pName || ex.name;
            ex.student_id = pStudentId || ex.student_id;
            const resolvedAvatar = pAvatar || aggAvatar || sanitizeAvatarUrl(ex.avatar_url);
            ex.avatar_url = resolvedAvatar || "";

            const { dailyScores: exDaily, hadDailyMap } = resolveUserDailyScores(ex);
            let nextDaily = { ...exDaily };
            const todayKey = getBDDateKey();

            if (!hadDailyMap && agg.week > 0 && isBDThisWeek(agg.updatedAt || ex.updated_at)) {
              const dKey = getBDDateKey(agg.updatedAt || ex.updated_at);
              nextDaily = pruneDailyScoresToLast7Days({
                ...nextDaily,
                [dKey]: Math.max(nextDaily[dKey] || 0, agg.week),
              });
            } else if (dbIsNewer && agg.today > 0 && isBDToday(agg.updatedAt)) {
              nextDaily = pruneDailyScoresToLast7Days({
                ...nextDaily,
                [todayKey]: Math.max(nextDaily[todayKey] || 0, agg.today),
              });
            }

            ex.daily_scores = nextDaily;
            const rollingFromMap = computeRolling7DayScore(nextDaily);
            ex.today_score = isBDToday(ex.updated_at)
              ? Math.max(ex.today_score || 0, nextDaily[todayKey] || 0, dbIsNewer ? agg.today : 0)
              : Math.max(nextDaily[todayKey] || 0, isBDToday(agg.updatedAt) ? agg.today : 0);
            // When daily_scores map exists and is fresh, rolling 7-day sum is strictly authoritative
            ex.week_score = hadDailyMap
              ? rollingFromMap
              : (isBDThisWeek(ex.updated_at) ? Math.max(rollingFromMap, agg.week) : agg.week);
            ex.month_score = isBDThisMonth(ex.updated_at)
              ? Math.max(ex.month_score || 0, dbIsNewer ? agg.month : 0)
              : (isBDThisMonth(agg.updatedAt) ? agg.month : 0);
            ex.all_time_score = Math.max(ex.all_time_score || 0, agg.allTime);
            if (dbIsNewer && agg.updatedAt) {
              ex.updated_at = agg.updatedAt;
            }
            baseUsers[existingIdx] = ex;
          } else {
            const aggDateKey = getBDDateKey(agg.updatedAt);
            const seededDaily =
              agg.week > 0 && isBDThisWeek(agg.updatedAt)
                ? pruneDailyScoresToLast7Days({ [aggDateKey]: agg.week })
                : {};
            baseUsers.push({
              id: uid,
              name: pName,
              student_id: pStudentId,
              avatar_url: pAvatar || aggAvatar || "",
              today_score: agg.today,
              week_score: computeRolling7DayScore(seededDaily),
              month_score: agg.month,
              all_time_score: agg.allTime,
              daily_scores: seededDaily,
              updated_at: agg.updatedAt || new Date().toISOString()
            });
          }
        }
      }

      // Also incorporate any quiz_scores users that were not in profiles table
      userScoresAgg.forEach((agg, uid) => {
        const found = baseUsers.some(
          (u) => u.id === uid || (agg.studentId && u.student_id === agg.studentId)
        );
        if (!found) {
          const aggDateKey = getBDDateKey(agg.updatedAt);
          const seededDaily =
            agg.week > 0 && isBDThisWeek(agg.updatedAt)
              ? pruneDailyScoresToLast7Days({ [aggDateKey]: agg.week })
              : {};
          baseUsers.push({
            id: uid,
            name: agg.userName || "শিক্ষার্থী",
            student_id: agg.studentId || `JM-${uid.substring(0, 6)}`,
            avatar_url: sanitizeAvatarUrl(agg.avatarUrl),
            today_score: agg.today,
            week_score: computeRolling7DayScore(seededDaily),
            month_score: agg.month,
            all_time_score: agg.allTime,
            daily_scores: seededDaily,
            updated_at: agg.updatedAt || new Date().toISOString()
          });
        }
      });
    }
  } catch (err) {
    console.warn("Error augmenting store from Supabase DB:", err);
  }

  // Deduplicate and consolidate all users by canonical identity
  // (ID, Student ID, Unique Google Avatar, or known profile alias)
  const dedupedMap = new Map<string, LeaderboardUser>();

  let hadRollingPrune = false;
  for (const u of baseUsers) {
    const isTodayScoreValid = isBDToday(u.updated_at);
    const isMonthScoreValid = isBDThisMonth(u.updated_at);
    const { dailyScores: uDaily } = resolveUserDailyScores(u);
    const rollingWeek = computeRolling7DayScore(uDaily);
    const prevKeyCount = u.daily_scores && typeof u.daily_scores === "object" ? Object.keys(u.daily_scores).length : 0;
    const nextKeyCount = Object.keys(uDaily).length;
    if (prevKeyCount !== nextKeyCount || (Number(u.week_score || 0) !== rollingWeek)) {
      hadRollingPrune = true;
    }

    const todayKey = getBDDateKey();
    const rawToday = isTodayScoreValid
      ? Math.max(Number(u.today_score ?? (u as any).score ?? 0), uDaily[todayKey] || 0)
      : (uDaily[todayKey] || 0);
    const rawWeek = rollingWeek;
    const rawMonth = isMonthScoreValid ? Number(u.month_score ?? (u as any).score ?? rawWeek) : 0;
    const rawAllTime = Number(u.all_time_score ?? (u as any).score ?? rawMonth);

    const safeToday = isNaN(rawToday) ? 0 : rawToday;
    const safeWeek = isNaN(rawWeek) ? 0 : rawWeek;
    const safeMonth = isNaN(rawMonth) ? 0 : rawMonth;
    const safeAllTime = isNaN(rawAllTime) ? 0 : rawAllTime;

    const uUid = String(u.id || "").trim();
    const uSid = String(u.student_id || "").trim();
    const uAvatar = sanitizeAvatarUrl(u.avatar_url);
    const isGoogleAvatar = uAvatar.includes("lh3.googleusercontent.com");

    // Look for matching existing user in dedupedMap
    let matchedKey: string | null = null;
    for (const [key, existing] of dedupedMap.entries()) {
      // 1. Same user ID
      if (uUid && existing.id && existing.id === uUid) {
        matchedKey = key;
        break;
      }
      // 2. Same student ID
      if (uSid && existing.student_id && existing.student_id === uSid) {
        matchedKey = key;
        break;
      }
      // 3. Same Google avatar URL (identifies the same person across profile renames/student ID shifts)
      if (isGoogleAvatar && existing.avatar_url && existing.avatar_url === uAvatar) {
        matchedKey = key;
        break;
      }
      // 4. Known profile alias ("Eomsdv" with "JM-748193" <-> "আহসান হাবীব" with "JM-863962")
      const isAhsanHabibAlias =
        (uSid === "JM-748193" && existing.student_id === "JM-863962") ||
        (uSid === "JM-863962" && existing.student_id === "JM-748193") ||
        (u.name === "Eomsdv" && existing.name === "আহসান হাবীব") ||
        (u.name === "আহসান হাবীব" && existing.name === "Eomsdv");
      if (isAhsanHabibAlias) {
        matchedKey = key;
        break;
      }
    }

    if (matchedKey) {
      const ex = dedupedMap.get(matchedKey)!;
      // Consolidate scores (merge rolling 7-day buckets by date key so no day is double-counted)
      const mergedDaily = mergeDailyScores(ex.daily_scores, uDaily);
      ex.daily_scores = mergedDaily;
      ex.today_score = Math.max(ex.today_score || 0, safeToday);
      ex.week_score = computeRolling7DayScore(mergedDaily);
      ex.month_score = Math.max(ex.month_score || 0, safeMonth);
      ex.all_time_score = Math.max(ex.all_time_score || 0, safeAllTime);

      // Always choose the updated real name over placeholder or old name
      if (u.name && u.name !== "শিক্ষার্থী") {
        if (!ex.name || ex.name === "শিক্ষার্থী" || ex.name === "Eomsdv" || u.name === "আহসান হাবীব") {
          ex.name = u.name;
        }
      }

      // Preserve canonical modern student ID
      if (uSid && uSid.startsWith("JM-") && (!ex.student_id || ex.student_id === "JM-748193")) {
        ex.student_id = uSid;
      }

      // Preserve HTTP/HTTPS avatar (prefer Google profile URL if present)
      if (uAvatar && (!ex.avatar_url || (isGoogleAvatar && !ex.avatar_url.includes("lh3.googleusercontent.com")))) {
        ex.avatar_url = uAvatar;
      }

      // Keep latest timestamp
      if (u.updated_at && (!ex.updated_at || new Date(u.updated_at) > new Date(ex.updated_at))) {
        ex.updated_at = u.updated_at;
      }

      dedupedMap.set(matchedKey, ex);
    } else {
      const canonicalKey = uSid || uUid || `user_${Date.now()}_${Math.random()}`;
      dedupedMap.set(canonicalKey, {
        id: uUid || canonicalKey,
        name: u.name || "শিক্ষার্থী",
        student_id: uSid || `JM-${Math.floor(100000 + Math.random() * 900000)}`,
        avatar_url: uAvatar || "",
        today_score: safeToday,
        week_score: safeWeek,
        month_score: safeMonth,
        all_time_score: safeAllTime,
        daily_scores: uDaily,
        updated_at: u.updated_at || new Date().toISOString()
      });
    }
  }

  const sanitizedUsers = Array.from(dedupedMap.values());
  const prevAvatarCount = globalLeaderboardStore.filter((u) => sanitizeAvatarUrl(u.avatar_url)).length;
  const nextAvatarCount = sanitizedUsers.filter((u) => sanitizeAvatarUrl(u.avatar_url)).length;
  const hadDuplicates = sanitizedUsers.length < baseUsers.length;
  const hadAvatarUpdates = nextAvatarCount !== prevAvatarCount;

  globalLeaderboardStore = sanitizedUsers;
  lastDbSyncTime = Date.now();

  // Only persist cleaned store back to Supabase when we just read fresh app_config from DB
  // (never let a stale fallback snapshot overwrite newer DB scores).
  if (didReadAppConfigFromDb && (hadDuplicates || hadAvatarUpdates || hadRollingPrune)) {
    saveServerStore(sanitizedUsers).catch(() => {});
  }

  return globalLeaderboardStore;
}

async function saveServerStore(users: LeaderboardUser[]) {
  globalLeaderboardStore = users;
  isStoreInitialized = true;
  lastDbSyncTime = Date.now();

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from("app_config").upsert(
        { key: "jobmaster_leaderboard_v2", value: users, updated_at: new Date().toISOString() },
        { onConflict: "key" }
      );
    }

    await fetch(CLOUD_KV_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(users)
    });
  } catch (e) {
    console.warn("Could not persist leaderboard store remotely:", e);
  }
}

// GET /api/leaderboard - always non-cached at HTTP layer; fresh DB read on ?force=true
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const force = searchParams.get("force") === "true";
  const users = await loadServerStore(force);
  return NextResponse.json(
    { users },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    }
  );
}

// PUT /api/leaderboard - Sync Profile changes (Name, Student ID, Avatar) and Deduplicate Leaderboard
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, userName, studentId, avatarUrl, oldStudentId } = body;

    if (!userId && !studentId) {
      return NextResponse.json({ error: "Missing userId or studentId" }, { status: 400 });
    }

    const currentUsers = await loadServerStore(true);
    let matchedCount = 0;

    // Search and update all matching entries
    const matchingIndices: number[] = [];
    for (let i = 0; i < currentUsers.length; i++) {
      const u = currentUsers[i];
      const idMatch = userId && u.id === userId;
      const sidMatch = studentId && u.student_id === studentId;
      const oldSidMatch = oldStudentId && u.student_id === oldStudentId;
      const avatarMatch = avatarUrl && u.avatar_url && u.avatar_url === avatarUrl && avatarUrl.includes("lh3.googleusercontent.com");
      const aliasMatch =
        (u.name === "Eomsdv" && (userName === "আহসান হাবীব" || studentId === "JM-863962")) ||
        (u.student_id === "JM-748193" && (studentId === "JM-863962" || userName === "আহসান হাবীব"));

      if (idMatch || sidMatch || oldSidMatch || avatarMatch || aliasMatch) {
        matchingIndices.push(i);
      }
    }

    const safeAvatarUrl = sanitizeAvatarUrl(avatarUrl);
    if (matchingIndices.length > 0) {
      const primaryIdx = matchingIndices[0];
      const primary = currentUsers[primaryIdx];
      if (userId) primary.id = userId;
      if (userName) primary.name = userName;
      if (studentId) primary.student_id = studentId;
      if (safeAvatarUrl) primary.avatar_url = safeAvatarUrl;

      // Merge scores from any duplicate records
      for (let i = 1; i < matchingIndices.length; i++) {
        const other = currentUsers[matchingIndices[i]];
        const mergedDaily = mergeDailyScores(primary.daily_scores, other.daily_scores);
        primary.daily_scores = mergedDaily;
        primary.today_score = Math.max(primary.today_score || 0, other.today_score || 0);
        primary.week_score = computeRolling7DayScore(mergedDaily);
        primary.month_score = Math.max(primary.month_score || 0, other.month_score || 0);
        primary.all_time_score = Math.max(primary.all_time_score || 0, other.all_time_score || 0);
      }
      primary.updated_at = new Date().toISOString();
      currentUsers[primaryIdx] = primary;

      const toRemove = new Set(matchingIndices.slice(1));
      const cleaned = currentUsers.filter((_, idx) => !toRemove.has(idx));
      await saveServerStore(cleaned);
      matchedCount = matchingIndices.length;
    }

    // Also update Supabase quiz_scores table so DB is completely synced
    try {
      const supabase = getSupabase();
      if (supabase) {
        const scorePayload: any = {
          updated_at: new Date().toISOString()
        };
        if (userName) scorePayload.user_name = userName;
        if (studentId) scorePayload.student_id = studentId;
        if (safeAvatarUrl) scorePayload.avatar_url = safeAvatarUrl;

        const filters: string[] = [];
        if (isValidUuid(userId)) filters.push(`user_id.eq.${userId}`);
        if (studentId) filters.push(`student_id.eq.${studentId}`);
        if (oldStudentId) filters.push(`student_id.eq.${oldStudentId}`);
        if (filters.length > 0) {
          await supabase
            .from("quiz_scores")
            .update(scorePayload)
            .or(filters.join(","));
        }
      }
    } catch (dbErr) {
      console.warn("DB quiz_scores sync warning:", dbErr);
    }

    const refreshed = await loadServerStore(true);
    return NextResponse.json({ success: true, matchedCount, users: refreshed });
  } catch (err: any) {
    console.error("PUT /api/leaderboard error:", err);
    return NextResponse.json({ error: err?.message || "Leaderboard sync failed" }, { status: 500 });
  }
}

// POST /api/leaderboard - Submit Live Quiz score with 4-score Supabase update & Cycle resets
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, userName, studentId, avatarUrl, score } = body;

    if (!userId || typeof score !== "number" || score < 0) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    // Always read fresh from Supabase before incrementing score to avoid lost/stale updates
    const currentUsers = await loadServerStore(true);
    const existingIndex = currentUsers.findIndex(
      (u) => u.id === userId || (studentId && u.student_id === studentId)
    );

    const nowIso = new Date().toISOString();
    const todayKey = getBDDateKey();
    let finalToday = score;
    let finalWeek = score;
    let finalMonth = score;
    let finalAllTime = score;
    let resolvedStudentId = studentId;

    const safeAvatarUrl = sanitizeAvatarUrl(avatarUrl);
    if (existingIndex >= 0) {
      const u = currentUsers[existingIndex];
      const validMonth = isBDThisMonth(u.updated_at);

      // Update per-day rolling 7-day score ledger (drops 8th day & older automatically)
      const { dailyScores: prevDaily } = resolveUserDailyScores(u);
      const baseToday = Math.max(prevDaily[todayKey] || 0, isBDToday(u.updated_at) ? u.today_score || 0 : 0);
      const nextDaily = pruneDailyScoresToLast7Days({
        ...prevDaily,
        [todayKey]: baseToday + score,
      });

      finalToday = nextDaily[todayKey] || 0;
      finalWeek = computeRolling7DayScore(nextDaily);
      finalMonth = (validMonth ? u.month_score || 0 : 0) + score;
      finalAllTime = (u.all_time_score || 0) + score;

      u.daily_scores = nextDaily;
      u.today_score = finalToday;
      u.week_score = finalWeek;
      u.month_score = finalMonth;
      u.all_time_score = finalAllTime;
      if (userName) u.name = userName;
      if (safeAvatarUrl) u.avatar_url = safeAvatarUrl;
      if (studentId) u.student_id = studentId;
      resolvedStudentId = u.student_id;
      u.updated_at = nowIso;
      currentUsers[existingIndex] = u;
    } else {
      resolvedStudentId = studentId || `JM-${Math.floor(100000 + Math.random() * 900000)}`;
      const initialDaily: Record<string, number> = score > 0 ? { [todayKey]: score } : {};
      const newUser: LeaderboardUser = {
        id: userId,
        name: userName || "শিক্ষার্থী",
        student_id: resolvedStudentId,
        avatar_url: safeAvatarUrl,
        today_score: finalToday,
        week_score: finalWeek,
        month_score: finalMonth,
        all_time_score: finalAllTime,
        daily_scores: initialDaily,
        updated_at: nowIso
      };
      currentUsers.push(newUser);
    }

    // Save in server store / app_config
    await saveServerStore(currentUsers);

    // Save & update in Supabase quiz_scores table directly with 4 scores
    try {
      const supabase = getSupabase();
      if (supabase && isValidUuid(userId)) {
        const { data: existingRows } = await supabase
          .from("quiz_scores")
          .select("id, user_id, today_score, week_score, month_score, all_time_score, score, updated_at, created_at")
          .eq("user_id", userId);

        if (existingRows && existingRows.length > 0) {
          const primary = existingRows[0];
          
          // Try updating all 4 score columns
          const updatePayload: any = {
            today_score: finalToday,
            week_score: finalWeek,
            month_score: finalMonth,
            all_time_score: finalAllTime,
            score: finalAllTime,
            user_name: userName,
            student_id: resolvedStudentId,
            updated_at: nowIso
          };
          if (safeAvatarUrl) updatePayload.avatar_url = safeAvatarUrl;

          const { error: updateErr } = await supabase
            .from("quiz_scores")
            .update(updatePayload)
            .eq("id", primary.id);

          if (updateErr) {
            // Fallback for legacy schema (only score column)
            await supabase
              .from("quiz_scores")
              .update({ score: finalAllTime, created_at: nowIso })
              .eq("id", primary.id);
          }

          // Prune duplicates if multiple rows existed
          if (existingRows.length > 1) {
            const dups = existingRows.slice(1).map((r) => r.id);
            await supabase.from("quiz_scores").delete().in("id", dups);
          }
        } else {
          // Insert new record into quiz_scores
          const insertPayload: any = {
            user_id: userId,
            user_name: userName || "শিক্ষার্থী",
            student_id: resolvedStudentId,
            avatar_url: safeAvatarUrl,
            today_score: finalToday,
            week_score: finalWeek,
            month_score: finalMonth,
            all_time_score: finalAllTime,
            score: finalAllTime,
            updated_at: nowIso,
            created_at: nowIso
          };

          const { error: insertErr } = await supabase.from("quiz_scores").insert([insertPayload]);
          if (insertErr) {
            // Fallback for legacy schema
            await supabase.from("quiz_scores").insert([
              { user_id: userId, score: finalAllTime, created_at: nowIso }
            ]);
          }
        }
      }
    } catch (dbErr) {
      console.warn("DB quiz_scores 4-score write notice:", dbErr);
    }

    return NextResponse.json({ success: true, users: currentUsers });
  } catch (e) {
    console.error("POST /api/leaderboard error:", e);
    return NextResponse.json({ error: "Failed to submit score" }, { status: 500 });
  }
}

// DELETE /api/leaderboard - Admin Trigger to Clean & Consolidate Database Scores (Strategy 3)
export async function DELETE(req: NextRequest) {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 400 });
    }

    // Fetch all quiz_scores
    const { data: allScores, error } = await supabase
      .from("quiz_scores")
      .select("id, user_id, score, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;

    let deletedCount = 0;
    const userMap = new Map<string, string>(); // user_id -> primary row id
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

    // Reload and clean store
    await loadServerStore(true);

    return NextResponse.json({
      success: true,
      message: `ক্লিনআপ সম্পন্ন হয়েছে! ${deletedCount} টি অপ্রয়োজনীয় ডুপ্লিকেট রেকর্ড মুছে ফেলা হয়েছে এবং ১ ইউজার = ১ রেকর্ড বজায় রাখা হয়েছে।`,
      deletedCount,
      uniqueUsersCount: userMap.size
    });
  } catch (e: any) {
    console.error("DELETE /api/leaderboard error:", e);
    return NextResponse.json({ error: e.message || "Cleanup failed" }, { status: 500 });
  }
}

// PATCH /api/leaderboard - Admin modify user score
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, today_score, week_score, month_score, all_time_score, name } = body;

    if (!userId) {
      return NextResponse.json({ error: "Missing userId" }, { status: 400 });
    }

    const currentUsers = await loadServerStore(true);
    const existingIndex = currentUsers.findIndex((u) => u.id === userId);

    const todayKey = getBDDateKey();
    if (existingIndex >= 0) {
      const u = currentUsers[existingIndex];
      if (typeof today_score === "number") u.today_score = today_score;
      if (typeof week_score === "number") {
        u.week_score = week_score;
        u.daily_scores = week_score > 0 ? { [todayKey]: week_score } : {};
      }
      if (typeof month_score === "number") u.month_score = month_score;
      if (typeof all_time_score === "number") u.all_time_score = all_time_score;
      if (name) u.name = name;
      u.updated_at = new Date().toISOString();
      currentUsers[existingIndex] = u;
    } else {
      // Create new custom entry if admin modifies non-existent
      const safeWeekVal = week_score || 0;
      const newUser: LeaderboardUser = {
        id: userId,
        name: name || "শিক্ষার্থী",
        student_id: `JM-${Math.floor(100000 + Math.random() * 900000)}`,
        avatar_url: "",
        today_score: today_score || 0,
        week_score: safeWeekVal,
        month_score: month_score || 0,
        all_time_score: all_time_score || 0,
        daily_scores: safeWeekVal > 0 ? { [todayKey]: safeWeekVal } : {},
        updated_at: new Date().toISOString()
      };
      currentUsers.push(newUser);
    }

    await saveServerStore(currentUsers);

    // Also update Supabase quiz_scores table if configured
    try {
      const supabase = getSupabase();
      if (supabase && isValidUuid(userId)) {
        const u = currentUsers.find((user) => user.id === userId);
        if (u) {
          const updatePayload: any = {
            today_score: u.today_score || 0,
            week_score: u.week_score || 0,
            month_score: u.month_score || 0,
            all_time_score: u.all_time_score || 0,
            score: u.all_time_score || 0,
            user_name: u.name,
            updated_at: new Date().toISOString()
          };
          const { error } = await supabase
            .from("quiz_scores")
            .update(updatePayload)
            .eq("user_id", userId);

          if (error) {
            await supabase
              .from("quiz_scores")
              .update({ score: u.all_time_score || 0, created_at: new Date().toISOString() })
              .eq("user_id", userId);
          }
        }
      }
    } catch (err) {
      console.warn("PATCH supabase quiz_scores sync notice:", err);
    }

    return NextResponse.json({ success: true, users: currentUsers });
  } catch (e) {
    console.error("PATCH /api/leaderboard error:", e);
    return NextResponse.json({ error: "Failed to update score" }, { status: 500 });
  }
}
