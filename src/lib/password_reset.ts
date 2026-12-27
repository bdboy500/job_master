import crypto from "crypto";
import { getSupabase } from "./supabase";
import {
  UserAccount,
  fetchUserAccountsFromDb,
  saveUserAccountsToDb,
  hashUserPassword,
  isPhoneMatch,
  normalizePhoneDigits,
} from "./user_auth";
import { generateStudentId, invalidateProfileCache } from "./user_profiles";
import { isSmtpConfigured, sendPasswordResetEmail } from "./email_service";

const APP_CONFIG_OTP_KEY = "job_master_password_reset_otps";
const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_VERIFY_ATTEMPTS = 5;

interface ResetOtpRecord {
  identifier: string;
  email: string;
  phone: string;
  codeSalt: string;
  codeHash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

let otpMemoryMap = new Map<string, ResetOtpRecord>();

function hashOtpCode(code: string, email: string, salt: string): string {
  return crypto
    .createHash("sha256")
    .update(`${salt}:${email.trim().toLowerCase()}:${code.trim()}`)
    .digest("hex");
}

function safeCompareHash(a: string, b: string): boolean {
  try {
    const bufA = Buffer.from(a, "hex");
    const bufB = Buffer.from(b, "hex");
    if (bufA.length !== bufB.length || bufA.length === 0) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

function maskEmail(email: string): string {
  const [username, domain = ""] = email.split("@");
  if (!username) return email;
  const maskedUser =
    username.length > 3
      ? username.slice(0, 2) + "*".repeat(Math.max(2, username.length - 4)) + username.slice(-2)
      : username.slice(0, 1) + "***";
  return `${maskedUser}@${domain}`;
}

async function getStoredOtps(): Promise<ResetOtpRecord[]> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data } = await supabase
        .from("app_config")
        .select("value")
        .eq("key", APP_CONFIG_OTP_KEY)
        .maybeSingle();
      if (data && Array.isArray(data.value)) {
        return data.value as ResetOtpRecord[];
      }
    }
  } catch {
    // Fall back to in-memory map if DB temporarily unreachable
  }
  return Array.from(otpMemoryMap.values());
}

async function saveStoredOtps(records: ResetOtpRecord[]): Promise<void> {
  const now = Date.now();
  const activeRecords = records.filter((r) => r && r.expiresAt > now);
  otpMemoryMap.clear();
  for (const r of activeRecords) {
    otpMemoryMap.set(r.email.toLowerCase(), r);
  }

  try {
    const supabase = getSupabase();
    if (supabase) {
      await supabase.from("app_config").upsert(
        {
          key: APP_CONFIG_OTP_KEY,
          value: activeRecords,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
    }
  } catch {
    console.warn("[PasswordReset] Could not persist OTP state to Supabase.");
  }
}

function findMatchingOtpIndex(records: ResetOtpRecord[], cleanId: string, now: number): number {
  return records.findIndex(
    (r) =>
      r.expiresAt > now &&
      (r.identifier.toLowerCase() === cleanId ||
        r.email.toLowerCase() === cleanId ||
        (r.phone && isPhoneMatch(r.phone, cleanId)))
  );
}

async function findUserAccount(cleanId: string): Promise<UserAccount | null> {
  const isEmail = cleanId.includes("@");
  const accounts = await fetchUserAccountsFromDb(true);

  const existing = accounts.find((a) =>
    isEmail
      ? Boolean(a.email && a.email.toLowerCase() === cleanId.toLowerCase())
      : isPhoneMatch(a.phone_number, cleanId)
  );
  if (existing) return existing;

  // Also check Supabase profiles table
  try {
    const supabase = getSupabase();
    if (supabase) {
      const normalized = normalizePhoneDigits(cleanId);
      const query = isEmail
        ? supabase.from("profiles").select("*").ilike("email", cleanId)
        : normalized
        ? supabase.from("profiles").select("*").ilike("phone_number", `%${normalized}%`)
        : null;

      if (query) {
        const { data } = await query.maybeSingle();
        if (data) {
          return {
            id: data.id,
            email: (data.email || "").trim().toLowerCase(),
            phone_number: data.phone_number || "",
            student_id: data.student_id || generateStudentId(),
            full_name: data.full_name || "শিক্ষার্থী",
            passwordHash: "",
            role: (data.role as UserAccount["role"]) || "Student",
            status: data.status === "Banned" ? "Banned" : "Active",
            avatar_url: data.avatar_url || "",
            created_at: data.created_at || new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
        }
      }
    }
  } catch {
    // Ignore transient profile lookup errors
  }

  return null;
}

export async function sendPasswordResetOtpServer(
  identifier: string,
  appOrigin?: string
): Promise<{
  success: boolean;
  status: number;
  message?: string;
  error?: string;
  emailMasked?: string;
  cooldownSeconds?: number;
}> {
  const cleanId = String(identifier || "").trim();
  if (!cleanId) {
    return {
      success: false,
      status: 400,
      error: "অনুগ্রহ করে আপনার নিবন্ধিত ইমেইল বা মোবাইল নম্বর দিন।",
    };
  }

  const smtpReady = await isSmtpConfigured();
  if (!smtpReady) {
    return {
      success: false,
      status: 503,
      error:
        "ইমেইল পাঠানোর সিস্টেম (SMTP) এখনো সেটআপ করা হয়নি। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন অথবা পরে আবার চেষ্টা করুন।",
    };
  }

  const account = await findUserAccount(cleanId);
  if (!account) {
    return {
      success: false,
      status: 400,
      error: `এই ${cleanId.includes("@") ? "ইমেইল" : "মোবাইল নম্বর"} দিয়ে কোনো অ্যাকাউন্ট পাওয়া যায়নি।`,
    };
  }

  const targetEmail = (account.email || (cleanId.includes("@") ? cleanId : "")).trim().toLowerCase();
  if (!targetEmail || !targetEmail.includes("@")) {
    return {
      success: false,
      status: 400,
      error: "এই অ্যাকাউন্টের সাথে কোনো ইমেইল যুক্ত নেই। অনুগ্রহ করে অ্যাডমিনের সাথে যোগাযোগ করুন।",
    };
  }

  const now = Date.now();
  const records = await getStoredOtps();
  const existingIdx = records.findIndex(
    (r) =>
      r.email.toLowerCase() === targetEmail ||
      r.identifier.toLowerCase() === cleanId.toLowerCase()
  );

  if (existingIdx !== -1 && now - (records[existingIdx].lastSentAt || 0) < RESEND_COOLDOWN_MS) {
    const waitSeconds = Math.ceil(
      (RESEND_COOLDOWN_MS - (now - records[existingIdx].lastSentAt)) / 1000
    );
    return {
      success: false,
      status: 429,
      cooldownSeconds: waitSeconds,
      error: `নতুন কোড পাঠাতে অনুগ্রহ করে ${waitSeconds} সেকেন্ড অপেক্ষা করুন।`,
    };
  }

  const code = crypto.randomInt(100000, 1000000).toString();
  const codeSalt = crypto.randomBytes(16).toString("hex");
  const codeHash = hashOtpCode(code, targetEmail, codeSalt);

  let resetPageUrl: string | undefined;
  const baseOrigin = (process.env.NEXT_PUBLIC_APP_URL || appOrigin || "").trim().replace(/\/$/, "");
  if (baseOrigin && /^https?:\/\//i.test(baseOrigin)) {
    resetPageUrl = `${baseOrigin}/reset-password?email=${encodeURIComponent(targetEmail)}`;
  }

  const mailResult = await sendPasswordResetEmail(
    targetEmail,
    account.full_name,
    code,
    resetPageUrl
  );

  if (!mailResult.success || !mailResult.sentViaSmtp) {
    return {
      success: false,
      status: mailResult.error === "SMTP_NOT_CONFIGURED" ? 503 : 500,
      error:
        mailResult.error === "SMTP_NOT_CONFIGURED"
          ? "ইমেইল পাঠানোর সিস্টেম (SMTP) এখনো সেটআপ করা হয়নি।"
          : "ইমেইল পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
    };
  }

  const otpRecord: ResetOtpRecord = {
    identifier: cleanId.toLowerCase(),
    email: targetEmail,
    phone: account.phone_number || "",
    codeSalt,
    codeHash,
    expiresAt: now + OTP_TTL_MS,
    lastSentAt: now,
    attempts: 0,
  };

  if (existingIdx !== -1) {
    records[existingIdx] = otpRecord;
  } else {
    records.push(otpRecord);
  }
  await saveStoredOtps(records);

  const emailMasked = maskEmail(targetEmail);
  return {
    success: true,
    status: 200,
    emailMasked,
    cooldownSeconds: Math.ceil(RESEND_COOLDOWN_MS / 1000),
    message: `আপনার ইমেইল (${emailMasked})-এ ৬ ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে। ইনবক্স বা স্প্যাম ফোল্ডার চেক করুন।`,
  };
}

export async function verifyPasswordResetOtpServer(
  identifier: string,
  code: string
): Promise<{ success: boolean; status: number; message?: string; error?: string }> {
  const cleanId = String(identifier || "").trim().toLowerCase();
  const cleanCode = String(code || "").trim();

  if (!cleanId || !/^\d{6}$/.test(cleanCode)) {
    return {
      success: false,
      status: 400,
      error: "অনুগ্রহ করে ৬ ডিজিটের সঠিক ভেরিফিকেশন কোড দিন।",
    };
  }

  const now = Date.now();
  const records = await getStoredOtps();
  const idx = findMatchingOtpIndex(records, cleanId, now);

  if (idx === -1) {
    return {
      success: false,
      status: 400,
      error: "ভেরিফিকেশন কোডের মেয়াদ শেষ হয়ে গেছে বা কোনো কোড পাঠানো হয়নি। নতুন কোড নিন।",
    };
  }

  const record = records[idx];
  const expectedHash = record.codeSalt
    ? hashOtpCode(cleanCode, record.email, record.codeSalt)
    : "";

  if (!record.codeSalt || !record.codeHash || !safeCompareHash(record.codeHash, expectedHash)) {
    record.attempts = (record.attempts || 0) + 1;
    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      records.splice(idx, 1);
      await saveStoredOtps(records);
      return {
        success: false,
        status: 429,
        error: "অনেকবার ভুল কোড দেওয়া হয়েছে। নিরাপত্তার জন্য নতুন কোডের অনুরোধ করুন।",
      };
    }
    await saveStoredOtps(records);
    return {
      success: false,
      status: 400,
      error: "ভুল ভেরিফিকেশন কোড! ইমেইল দেখে সঠিক ৬ ডিজিটের কোড দিন।",
    };
  }

  return {
    success: true,
    status: 200,
    message: "কোডটি সঠিক! এখন আপনার নতুন পাসওয়ার্ড সেট করুন।",
  };
}

export async function resetPasswordWithOtpServer(
  identifier: string,
  code: string,
  newPassword: string
): Promise<{ success: boolean; status: number; message?: string; error?: string }> {
  const cleanId = String(identifier || "").trim().toLowerCase();
  const cleanCode = String(code || "").trim();
  const cleanPass = String(newPassword || "").trim();

  if (!cleanId || !/^\d{6}$/.test(cleanCode)) {
    return {
      success: false,
      status: 400,
      error: "অনুগ্রহ করে ৬ ডিজিটের সঠিক ভেরিফিকেশন কোড দিন।",
    };
  }

  if (cleanPass.length < 6) {
    return {
      success: false,
      status: 400,
      error: "নতুন পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।",
    };
  }

  const now = Date.now();
  const records = await getStoredOtps();
  const idx = findMatchingOtpIndex(records, cleanId, now);

  if (idx === -1) {
    return {
      success: false,
      status: 400,
      error: "ভেরিফিকেশন কোডের মেয়াদ শেষ হয়ে গেছে। অনুগ্রহ করে আবার নতুন কোড নিন।",
    };
  }

  const record = records[idx];
  const expectedHash = record.codeSalt
    ? hashOtpCode(cleanCode, record.email, record.codeSalt)
    : "";

  if (!record.codeSalt || !record.codeHash || !safeCompareHash(record.codeHash, expectedHash)) {
    record.attempts = (record.attempts || 0) + 1;
    if (record.attempts >= MAX_VERIFY_ATTEMPTS) {
      records.splice(idx, 1);
      await saveStoredOtps(records);
      return {
        success: false,
        status: 429,
        error: "অনেকবার ভুল কোড দেওয়া হয়েছে। নতুন কোডের অনুরোধ করুন।",
      };
    }
    await saveStoredOtps(records);
    return {
      success: false,
      status: 400,
      error: "ভেরিফিকেশন কোড মেলেনি। ইমেইল দেখে সঠিক কোড দিন।",
    };
  }

  const accounts = await fetchUserAccountsFromDb(true);
  const newHash = await hashUserPassword(cleanPass);
  const accountIdx = accounts.findIndex(
    (a) =>
      (record.email && a.email && a.email.toLowerCase() === record.email.toLowerCase()) ||
      (record.phone && isPhoneMatch(a.phone_number, record.phone)) ||
      isPhoneMatch(a.phone_number, cleanId)
  );

  let targetUserId = "";
  if (accountIdx !== -1) {
    accounts[accountIdx].passwordHash = newHash;
    accounts[accountIdx].updated_at = new Date().toISOString();
    targetUserId = accounts[accountIdx].id;
  } else {
    // Handle users who existed in profiles table without an app_config account record
    const profileAccount = await findUserAccount(record.email || cleanId);
    if (!profileAccount) {
      return {
        success: false,
        status: 404,
        error: "অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।",
      };
    }
    profileAccount.passwordHash = newHash;
    profileAccount.updated_at = new Date().toISOString();
    accounts.push(profileAccount);
    targetUserId = profileAccount.id;
  }

  await saveUserAccountsToDb(accounts);

  // Single-use OTP consumption
  records.splice(idx, 1);
  await saveStoredOtps(records);

  if (targetUserId) {
    invalidateProfileCache(targetUserId);
  }

  return {
    success: true,
    status: 200,
    message: "আপনার নতুন পাসওয়ার্ড সফলভাবে সেট হয়েছে! এখন লগইন করুন।",
  };
}
