import { NextRequest, NextResponse } from "next/server";
import {
  registerUserAccount,
  loginUserAccount,
  updateUsernameOnServer,
  changeUserPasswordOnServer,
} from "@/src/lib/user_auth";
import {
  sendPasswordResetOtpServer,
  verifyPasswordResetOtpServer,
  resetPasswordWithOtpServer,
} from "@/src/lib/password_reset";

export const dynamic = "force-dynamic";

function resolveAppOrigin(req: NextRequest): string | undefined {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost.split(",")[0].trim()}`;
  }
  const host = req.headers.get("host");
  if (host) {
    const proto = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
    return `${proto}://${host}`;
  }
  return undefined;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = typeof body?.action === "string" ? body.action : "";

    if (action === "signup") {
      const { fullName, phoneNumber, email, password } = body;
      const res = await registerUserAccount({ fullName, phoneNumber, email, password });
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, user: res.user });
    }

    if (action === "signin") {
      const { identifier, password } = body;
      const res = await loginUserAccount(identifier, password);
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 401 });
      }
      return NextResponse.json({ success: true, user: res.user });
    }

    if (action === "update-profile") {
      const { userId, newFullName, phoneNumber, avatarUrl, newEmail, studentId } = body;
      const res = await updateUsernameOnServer(userId, newFullName, phoneNumber, avatarUrl, newEmail, studentId);
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, user: res.user });
    }

    if (action === "change-password") {
      const { userId, userEmail, currentPassword, newPassword } = body;
      const res = await changeUserPasswordOnServer(userId, userEmail, currentPassword, newPassword);
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, message: res.message });
    }

    // Server-authoritative OTP-based password reset
    if (action === "send-reset-otp") {
      const identifier = typeof body?.identifier === "string" ? body.identifier : "";
      const res = await sendPasswordResetOtpServer(identifier, resolveAppOrigin(req));
      if (!res.success) {
        return NextResponse.json(
          {
            success: false,
            error: res.error,
            cooldownSeconds: res.cooldownSeconds,
          },
          { status: res.status || 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: res.message,
        emailMasked: res.emailMasked,
        cooldownSeconds: res.cooldownSeconds,
      });
    }

    if (action === "verify-reset-otp") {
      const identifier = typeof body?.identifier === "string" ? body.identifier : "";
      const code = typeof body?.code === "string" ? body.code : "";
      const res = await verifyPasswordResetOtpServer(identifier, code);
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
      }
      return NextResponse.json({ success: true, message: res.message });
    }

    if (action === "reset-password-otp" || action === "reset-password") {
      const identifier = typeof body?.identifier === "string" ? body.identifier : "";
      const code = typeof body?.code === "string" ? body.code : "";
      const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
      const res = await resetPasswordWithOtpServer(identifier, code, newPassword);
      if (!res.success) {
        return NextResponse.json({ success: false, error: res.error }, { status: res.status || 400 });
      }
      return NextResponse.json({ success: true, message: res.message });
    }

    return NextResponse.json({ success: false, error: "Invalid action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || "Server error" }, { status: 500 });
  }
}
