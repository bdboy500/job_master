import crypto from "crypto";
import { NextRequest } from "next/server";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";
import { AdminRole, AdminStaffUser, MASTER_ADMIN_EMAIL } from "./admin_auth";

const APP_CONFIG_STAFF_KEY = "job_master_admin_staff_accounts";

const globalForSecret = globalThis as unknown as {
  __jobMasterAdminSessionSecret?: string;
};

function getSigningSecret(): string {
  const envSecret = (process.env.ADMIN_SESSION_SECRET || "").trim();
  if (envSecret) return envSecret;
  if (!globalForSecret.__jobMasterAdminSessionSecret) {
    globalForSecret.__jobMasterAdminSessionSecret = crypto.randomBytes(32).toString("hex");
  }
  return globalForSecret.__jobMasterAdminSessionSecret;
}

export function getServerSupabase(): SupabaseClient {
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  let rawUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  if (!rawUrl || rawUrl.includes("your-project") || !rawUrl.startsWith("http")) {
    rawUrl = "https://cqwssqcpxrwkivrrmuou.supabase.co";
  }
  const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");

  if (serviceKey) {
    return createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return getSupabase();
}

function timingSafeTextEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function loadStaffAccountsServer(): Promise<AdminStaffUser[]> {
  try {
    const supabase = getServerSupabase();
    const { data, error } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", APP_CONFIG_STAFF_KEY)
      .maybeSingle();

    if (!error && data && Array.isArray(data.value)) {
      return data.value as AdminStaffUser[];
    }
  } catch {
    // Fallback below
  }
  return [];
}

export async function authenticateAdminCredentialsServer(
  identifier: string,
  passwordInput: string
): Promise<AdminStaffUser | null> {
  const cleanId = identifier.trim().toLowerCase();
  const cleanPass = passwordInput.trim();
  if (!cleanId || !cleanPass) return null;

  const staffList = await loadStaffAccountsServer();
  const normalizedPhoneSearch = cleanId.replace(/\D/g, "");

  const matched = staffList.find((u) => {
    const matchEmail = String(u.email || "").trim().toLowerCase() === cleanId;
    const userPhoneNorm = String(u.phone || "").replace(/\D/g, "");
    const matchPhone =
      normalizedPhoneSearch.length >= 10 && userPhoneNorm.includes(normalizedPhoneSearch);
    return matchEmail || matchPhone;
  });

  if (!matched || matched.status !== "active") {
    return null;
  }

  const storedPass = String((matched as any).password || matched.passwordHash || "").trim();
  if (!storedPass || !timingSafeTextEqual(storedPass, cleanPass)) {
    return null;
  }

  return matched;
}

export interface SignedAdminPayload {
  staffId: string;
  email: string;
  role: AdminRole;
  exp: number;
}

export function signAdminToken(user: Pick<AdminStaffUser, "id" | "email" | "role">): string {
  const payload: SignedAdminPayload = {
    staffId: user.id,
    email: user.email.toLowerCase(),
    role: user.role,
    exp: Date.now() + 12 * 60 * 60 * 1000, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySignedAdminToken(token: string): SignedAdminPayload | null {
  const parts = token.trim().split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");

  if (!timingSafeTextEqual(sig, expectedSig)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SignedAdminPayload;
    if (!decoded || !decoded.email || !decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function verifyAdminRequest(
  req: NextRequest,
  allowedRoles: AdminRole[] = ["admin", "supervisor"]
): Promise<{ authorized: boolean; email?: string; role?: AdminRole }> {
  // 1. Optional automation API secret via header (configured in process.env)
  const envApiSecret = (process.env.PDF_ADMIN_API_SECRET || "").trim();
  const headerSecret = (req.headers.get("x-admin-secret") || "").trim();
  if (envApiSecret && headerSecret && timingSafeTextEqual(headerSecret, envApiSecret)) {
    return { authorized: true, email: MASTER_ADMIN_EMAIL, role: "admin" };
  }

  // 2. Bearer HMAC token issued by /api/admin/auth-token
  const authHeader = (req.headers.get("authorization") || "").trim();
  if (!authHeader.toLowerCase().startsWith("bearer ")) {
    return { authorized: false };
  }
  const token = authHeader.slice(7).trim();
  const payload = verifySignedAdminToken(token);
  if (!payload) {
    return { authorized: false };
  }

  // 3. Re-verify live status & role against Supabase staff DB
  const staffList = await loadStaffAccountsServer();
  const liveUser = staffList.find(
    (u) =>
      u.id === payload.staffId ||
      String(u.email || "").toLowerCase() === payload.email.toLowerCase()
  );

  if (staffList.length > 0) {
    if (!liveUser || liveUser.status !== "active") {
      return { authorized: false };
    }
    if (!allowedRoles.includes(liveUser.role)) {
      return { authorized: false };
    }
    return { authorized: true, email: liveUser.email, role: liveUser.role };
  }

  if (!allowedRoles.includes(payload.role)) {
    return { authorized: false };
  }
  return { authorized: true, email: payload.email, role: payload.role };
}
