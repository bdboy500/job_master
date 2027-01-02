import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";
import {
  ScoreEvent,
  normalizeEmail,
  getBDDateKey,
  appendScoreEvent,
  mergeScoreEvents,
  pruneDailyScoresToLast7Days,
} from "@/src/lib/leaderboard";
import { attachProStatus } from "./_lib/proStatus";
import {
  toCompactPublicUsers,
  isValidUuid,
  sanitizeAvatarUrl,
  mergeDailyScores,
  resolveUserDailyScores,
  resolveUserScoreEvents,
  enforcePeriodInvariants,
  applyAdminScoreOverrides,
} from "./_lib/scoring";
import {
  lookupEmailFromProfiles,
  loadServerStore,
  saveServerStore,
} from "./_lib/store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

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
