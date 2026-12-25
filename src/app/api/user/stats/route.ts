import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";
import {
  EMPTY_USER_STATS,
  UserQuestionStats,
  addUserStatsDelta,
  sanitizeUserStats,
} from "@/src/lib/user_stats";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const DEDICATED_TABLE = "user_question_stats";
const INCREMENT_RPC = "increment_user_question_stats";
const APP_CONFIG_STATS_KEY = "user_question_stats_v1";
const USER_KEY_REGEX = /^[a-z0-9@._:+/-]{3,160}$/i;
const MAX_DELTA_PER_REQUEST = 500;

let memoryStatsCache: Record<string, UserQuestionStats> | null = null;
let lastReadTs = 0;
const CACHE_TTL_MS = 10_000;

function normalizeKey(raw: unknown): string {
  const key = String(raw || "").trim().toLowerCase();
  if (!key || key === "guest") return "";
  if (!USER_KEY_REGEX.test(key)) return "";
  return key;
}

function clampDelta(val: unknown): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(n, MAX_DELTA_PER_REQUEST);
}

function isMissingSchemaObjectError(error: any): boolean {
  const code = String(error?.code || "").toUpperCase();
  const msg = String(error?.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "42883" ||
    code === "PGRST205" ||
    code === "PGRST202" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("could not find the function")
  );
}

function rowToStats(row: any): UserQuestionStats {
  return sanitizeUserStats({
    seen: row?.seen,
    correct: row?.correct,
    wrong: row?.wrong,
    skipped: row?.skipped,
    updatedAt: row?.updated_at ?? row?.updatedAt,
  });
}

async function readStatsMap(forceFresh = false): Promise<Record<string, UserQuestionStats>> {
  if (!forceFresh && memoryStatsCache && Date.now() - lastReadTs < CACHE_TTL_MS) {
    return memoryStatsCache;
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("app_config")
        .select("value")
        .eq("key", APP_CONFIG_STATS_KEY)
        .maybeSingle();

      if (!error && data && data.value && typeof data.value === "object" && !Array.isArray(data.value)) {
        const cleaned: Record<string, UserQuestionStats> = {};
        for (const [k, v] of Object.entries(data.value as Record<string, unknown>)) {
          const nk = normalizeKey(k);
          if (!nk) continue;
          cleaned[nk] = sanitizeUserStats(v);
        }
        memoryStatsCache = cleaned;
        lastReadTs = Date.now();
        return cleaned;
      }
    }
  } catch (err) {
    console.warn("Could not read user question stats from Supabase app_config:", err);
  }

  if (!memoryStatsCache) memoryStatsCache = {};
  lastReadTs = Date.now();
  return memoryStatsCache;
}

async function writeStatsMap(map: Record<string, UserQuestionStats>): Promise<void> {
  memoryStatsCache = map;
  lastReadTs = Date.now();

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from("app_config").upsert(
        {
          key: APP_CONFIG_STATS_KEY,
          value: map,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }
  } catch (err) {
    console.warn("Could not persist user question stats to Supabase app_config:", err);
  }
}

export async function GET(req: NextRequest) {
  const userKey = normalizeKey(req.nextUrl.searchParams.get("userKey"));
  if (!userKey) {
    return NextResponse.json({ stats: { ...EMPTY_USER_STATS } });
  }

  // 1. Prefer dedicated user_question_stats table if created in Supabase
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from(DEDICATED_TABLE)
        .select("seen, correct, wrong, skipped, updated_at")
        .eq("user_key", userKey)
        .maybeSingle();

      if (!error) {
        if (data) {
          return NextResponse.json({ stats: rowToStats(data) });
        }
        // Check legacy app_config row once if user row isn't migrated yet
        const fallbackMap = await readStatsMap(false);
        if (fallbackMap[userKey]) {
          return NextResponse.json({ stats: sanitizeUserStats(fallbackMap[userKey]) });
        }
        return NextResponse.json({ stats: { ...EMPTY_USER_STATS } });
      }
      if (!isMissingSchemaObjectError(error)) {
        console.warn("user_question_stats select error:", error.message);
      }
    }
  } catch (err) {
    console.warn("user_question_stats GET fallback:", err);
  }

  // 2. Fallback to existing app_config store
  const map = await readStatsMap(true);
  const stats = map[userKey] ? sanitizeUserStats(map[userKey]) : { ...EMPTY_USER_STATS };
  return NextResponse.json({ stats });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const userKey = normalizeKey(body?.userKey);
    if (!userKey) {
      return NextResponse.json({ error: "Invalid user key" }, { status: 400 });
    }

    const rawDelta = body?.delta || {};
    const dCorrect = clampDelta(rawDelta.correct);
    const dWrong = clampDelta(rawDelta.wrong);
    const dSkipped = clampDelta(rawDelta.skipped);
    const dSeen = Math.max(clampDelta(rawDelta.seen), dCorrect + dWrong + dSkipped);

    if (dSeen === 0 && dCorrect === 0 && dWrong === 0 && dSkipped === 0) {
      const map = await readStatsMap(false);
      return NextResponse.json({
        stats: map[userKey] ? sanitizeUserStats(map[userKey]) : { ...EMPTY_USER_STATS },
      });
    }

    // 1. Prefer atomic RPC on dedicated user_question_stats table if created
    try {
      const supabase = getSupabase();
      if (supabase) {
        const { data, error } = await supabase.rpc(INCREMENT_RPC, {
          p_user_key: userKey,
          p_seen: dSeen,
          p_correct: dCorrect,
          p_wrong: dWrong,
          p_skipped: dSkipped,
        });

        if (!error && data) {
          const row = Array.isArray(data) ? data[0] : data;
          if (row) {
            return NextResponse.json({ stats: rowToStats(row) });
          }
        }
        if (error && !isMissingSchemaObjectError(error)) {
          console.warn("increment_user_question_stats RPC error:", error.message);
        }
      }
    } catch (err) {
      console.warn("user_question_stats POST fallback:", err);
    }

    // 2. Fallback to existing app_config store
    const map = await readStatsMap(true);
    const existing = map[userKey] ? sanitizeUserStats(map[userKey]) : { ...EMPTY_USER_STATS };
    const updated = addUserStatsDelta(existing, {
      seen: dSeen,
      correct: dCorrect,
      wrong: dWrong,
      skipped: dSkipped,
    });

    const nextMap = { ...map, [userKey]: updated };
    await writeStatsMap(nextMap);

    return NextResponse.json({ stats: updated });
  } catch (err) {
    console.error("POST /api/user/stats error:", err);
    return NextResponse.json({ error: "Failed to update stats" }, { status: 500 });
  }
}
