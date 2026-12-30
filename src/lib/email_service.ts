import nodemailer from "nodemailer";
import { getSupabase } from "./supabase";

export interface SmtpConfig {
  host: string;
  port: number;
  secure?: boolean;
  user: string;
  pass: string;
  fromEmail: string;
  fromName: string;
}

let cachedSmtpConfig: SmtpConfig | null = null;
let lastSmtpConfigFetch = 0;

function escapeHtml(value: string): string {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeResetUrl(rawUrl?: string): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Retrieve SMTP configuration from env vars or Supabase app_config (key: job_master_smtp_settings)
 */
export async function getSmtpConfig(): Promise<SmtpConfig | null> {
  const now = Date.now();
  if (cachedSmtpConfig && now - lastSmtpConfigFetch < 60000) {
    return cachedSmtpConfig;
  }

  // 1. Check server-side environment variables
  const envHost = (process.env.SMTP_HOST || "").trim();
  const envUser = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
  const envPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").trim();
  const envPortRaw = parseInt(process.env.SMTP_PORT || "465", 10);
  const envPort = Number.isFinite(envPortRaw) && envPortRaw > 0 ? envPortRaw : 465;
  const envFromEmail = (process.env.SMTP_FROM_EMAIL || envUser || "").trim();
  const envFromName = (process.env.SMTP_FROM_NAME || "Job Master").trim();

  if (envUser && envPass) {
    const host = envHost || (envUser.toLowerCase().includes("@gmail.com") ? "smtp.gmail.com" : "");
    if (host) {
      cachedSmtpConfig = {
        host,
        port: envPort,
        secure: envPort === 465,
        user: envUser,
        pass: envPass,
        fromEmail: envFromEmail || envUser,
        fromName: envFromName,
      };
      lastSmtpConfigFetch = now;
      return cachedSmtpConfig;
    }
  }

  // 2. Fallback: Check Supabase app_config for stored admin SMTP credentials
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data } = await supabase
        .from("app_config")
        .select("value")
        .eq("key", "job_master_smtp_settings")
        .maybeSingle();

      if (data?.value?.user && data?.value?.pass) {
        const port = Number(data.value.port) || 465;
        const user = String(data.value.user).trim();
        const host =
          String(data.value.host || "").trim() ||
          (user.toLowerCase().includes("@gmail.com") ? "smtp.gmail.com" : "");
        if (host) {
          cachedSmtpConfig = {
            host,
            port,
            secure: port === 465 || Boolean(data.value.secure),
            user,
            pass: String(data.value.pass).trim(),
            fromEmail: String(data.value.fromEmail || user).trim(),
            fromName: String(data.value.fromName || "Job Master").trim(),
          };
          lastSmtpConfigFetch = now;
          return cachedSmtpConfig;
        }
      }
    }
  } catch {
    console.warn("[EmailService] Could not read SMTP settings from Supabase.");
  }

  return null;
}

export async function isSmtpConfigured(): Promise<boolean> {
  const cfg = await getSmtpConfig();
  return Boolean(cfg);
}

/**
 * Save SMTP settings to Supabase app_config (server-only caller required)
 */
export async function saveSmtpConfig(config: SmtpConfig): Promise<boolean> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from("app_config").upsert(
        {
          key: "job_master_smtp_settings",
          value: config,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "key" }
      );
      if (!error) {
        cachedSmtpConfig = config;
        lastSmtpConfigFetch = Date.now();
        return true;
      }
    }
  } catch {
    console.error("[EmailService] Failed to save SMTP settings.");
  }
  return false;
}

/**
 * Send 6-digit OTP verification email for password reset.
 * Never logs the OTP code or credentials.
 */
export async function sendPasswordResetEmail(
  toEmail: string,
  userName: string,
  otpCode: string,
  resetPageUrl?: string
): Promise<{ success: boolean; sentViaSmtp: boolean; error?: string }> {
  const config = await getSmtpConfig();

  if (!config) {
    return {
      success: false,
      sentViaSmtp: false,
      error: "SMTP_NOT_CONFIGURED",
    };
  }

  const safeName = escapeHtml(userName || "শিক্ষার্থী");
  const safeOtp = escapeHtml(otpCode);
  const safeResetUrl = sanitizeResetUrl(resetPageUrl);

  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });

    const buttonBlock = safeResetUrl
      ? `
        <div style="text-align: center; margin-bottom: 24px;">
          <a href="${escapeHtml(safeResetUrl)}" style="display: inline-block; background: #129AE8; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 14px; padding: 12px 26px; border-radius: 10px;">
            নতুন পাসওয়ার্ড সেট করুন
          </a>
        </div>
      `
      : "";

    const htmlBody = `
      <!DOCTYPE html>
      <html lang="bn">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #1e293b;">
        <div style="max-width: 520px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #e2e8f0;">
          <div style="background: linear-gradient(135deg, #38ADF0, #0E82C6); color: #ffffff; padding: 22px 28px; text-align: center;">
            <h1 style="margin: 0; font-size: 22px; font-weight: 800;">Job Master</h1>
            <p style="margin: 4px 0 0; font-size: 13px; color: #DBEAFE;">পাসওয়ার্ড রিসেট ভেরিফিকেশন কোড</p>
          </div>
          <div style="padding: 28px;">
            <p style="font-size: 15px; font-weight: 700; margin: 0 0 10px;">প্রিয় ${safeName},</p>
            <p style="font-size: 14px; line-height: 1.65; color: #475569; margin: 0 0 22px;">
              আপনার Job Master অ্যাকাউন্টের পাসওয়ার্ড রিসেট করার জন্য অনুরোধ পাওয়া গেছে। নিচের ৬ ডিজিটের ভেরিফিকেশন কোডটি দিয়ে নতুন পাসওয়ার্ড সেট করুন:
            </p>

            <div style="background: #EDF7FD; border: 2px dashed #129AE8; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 22px;">
              <div style="font-size: 11px; font-weight: 700; color: #0B6AA3; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">ভেরিফিকেশন কোড</div>
              <div style="font-size: 34px; font-weight: 900; letter-spacing: 7px; color: #0E82C6; font-family: monospace;">${safeOtp}</div>
              <div style="font-size: 12px; color: #085483; margin-top: 8px; font-weight: 600;">এই কোডের মেয়াদ ১০ মিনিট</div>
            </div>

            ${buttonBlock}

            <div style="background: #f1f5f9; border-radius: 10px; padding: 12px 15px; font-size: 12px; color: #64748b; line-height: 1.55;">
              <strong>নিরাপত্তা বার্তা:</strong> এই কোডটি কারো সাথে শেয়ার করবেন না। আপনি যদি পাসওয়ার্ড রিসেটের অনুরোধ না করে থাকেন, তবে এই ইমেইলটি উপেক্ষা করুন—আপনার বর্তমান পাসওয়ার্ড নিরাপদ থাকবে।
            </div>
          </div>
          <div style="border-top: 1px solid #f1f5f9; padding: 16px 28px; text-align: center; font-size: 11px; color: #94a3b8; background: #f8fafc;">
            <p style="margin: 0;">© Job Master • চাকরি এখন হাতের মুঠোয়!</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const textLines = [
      `প্রিয় ${userName || "শিক্ষার্থী"},`,
      "",
      `আপনার Job Master পাসওয়ার্ড রিসেটের ৬ ডিজিটের কোড হলো: ${otpCode}`,
      "কোডটির মেয়াদ ১০ মিনিট।",
      ...(safeResetUrl ? ["", `পাসওয়ার্ড সেট করতে যান: ${safeResetUrl}`] : []),
      "",
      "আপনি এই অনুরোধ না করে থাকলে ইমেইলটি উপেক্ষা করুন।",
    ];

    await transporter.sendMail({
      from: `"${config.fromName}" <${config.fromEmail}>`,
      to: toEmail,
      subject: `[Job Master] পাসওয়ার্ড রিসেট কোড: ${otpCode}`,
      text: textLines.join("\n"),
      html: htmlBody,
    });

    return { success: true, sentViaSmtp: true };
  } catch (err: any) {
    console.error("[EmailService] Failed to deliver password reset email:", err?.code || err?.message);
    return { success: false, sentViaSmtp: false, error: "SMTP_SEND_FAILED" };
  }
}
