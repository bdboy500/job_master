import { getSupabase } from "@/src/lib/supabase";
import {
  LeaderboardUser,
  normalizeEmail,
  getBDDateKey,
  appendScoreEvent,
  mergeScoreEvents,
  seedScoreEventsFromLegacyUser,
  pruneDailyScoresToLast7Days,
  isToday as isBDToday,
  isThisWeek as isBDThisWeek,
  isThisMonth as isBDThisMonth,
} from "@/src/lib/leaderboard";
import { FALLBACK_SUBS_KEY, updateCachedProIdentities } from "./proStatus";
import {
  isValidUuid,
  isFakeSeedUser,
  sanitizeAvatarUrl,
  mergeDailyScores,
  resolveUserDailyScores,
  resolveUserScoreEvents,
  enforcePeriodInvariants,
} from "./scoring";

export const CLOUD_KV_URL = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_leaderboard_v2";

// Looks up a user's canonical email from Supabase profiles by userId or studentId when missing in payload
export async function lookupEmailFromProfiles(
  userId?: string | null,
  studentId?: string | null
): Promise<string> {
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

export async function loadServerStore(forceDbSync = false): Promise<LeaderboardUser[]> {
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

export async function saveServerStore(users: LeaderboardUser[]) {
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
