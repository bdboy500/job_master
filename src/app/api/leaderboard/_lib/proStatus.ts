import { getSupabase } from "@/src/lib/supabase";
import { LeaderboardUser, normalizeEmail } from "@/src/lib/leaderboard";

export const FALLBACK_SUBS_KEY = "user_subscriptions_fallback_v1";

// Cached active Pro identities (5m TTL) with stale-while-revalidate so reads never block on Supabase.
const PRO_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedProIdentities: { emails: Set<string>; userIds: Set<string> } | null = null;
let lastProSyncTime = 0;
let activeProPromise: Promise<{ emails: Set<string>; userIds: Set<string> }> | null = null;

export function buildProIdentitiesFromRows(
  subRows: any[] | null | undefined,
  fallbackRows: any[] | null | undefined
): { emails: Set<string>; userIds: Set<string> } {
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

export function updateCachedProIdentities(
  subRows: any[] | null | undefined,
  fallbackRows: any[] | null | undefined
) {
  cachedProIdentities = buildProIdentitiesFromRows(subRows, fallbackRows);
  lastProSyncTime = Date.now();
}

// Dynamically fetch active, unexpired Pro subscriptions so expired/cancelled users lose badge promptly.
export async function fetchActiveProIdentities(
  force = false
): Promise<{ emails: Set<string>; userIds: Set<string> }> {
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

export async function attachProStatus(
  users: LeaderboardUser[],
  forceProRefresh = false
): Promise<LeaderboardUser[]> {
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
