import { NextRequest, NextResponse } from "next/server";
import {
  authenticateAdminCredentialsServer,
  signAdminToken,
} from "@/src/lib/admin_server_auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const identifier = typeof body?.identifier === "string" ? body.identifier : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!identifier.trim() || !password.trim()) {
      return NextResponse.json(
        { error: "ইমেইল/ফোন নম্বর এবং পাসওয়ার্ড উভয়ই দিন।" },
        { status: 400 }
      );
    }

    const user = await authenticateAdminCredentialsServer(identifier, password);
    if (!user) {
      return NextResponse.json(
        { error: "অ্যাডমিন তথ্য সঠিক নয় অথবা অ্যাকাউন্ট সক্রিয় নয়।" },
        { status: 401 }
      );
    }

    const token = signAdminToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "টোকেন তৈরি করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
