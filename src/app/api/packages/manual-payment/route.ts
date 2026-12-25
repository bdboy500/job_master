import { NextRequest, NextResponse } from "next/server";
import {
  ManualPaymentMethod,
  isValidBdPhoneNumber,
  isValidRegisteredEmail,
} from "@/src/lib/subscriptions";
import { submitManualPaymentServer } from "@/src/lib/subscriptions_server";

export const dynamic = "force-dynamic";

const ALLOWED_METHODS: ReadonlySet<ManualPaymentMethod> = new Set([
  "bkash",
  "nagad",
  "rocket",
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
    const userEmail = typeof body?.userEmail === "string" ? body.userEmail.trim().toLowerCase() : "";
    const packageId = typeof body?.packageId === "string" ? body.packageId.trim() : "";
    const rawMethod = typeof body?.paymentMethod === "string" ? body.paymentMethod.trim().toLowerCase() : "";
    const senderNumber = typeof body?.senderNumber === "string" ? body.senderNumber.trim() : "";
    const trxId = typeof body?.trxId === "string" ? body.trxId.trim() : "";

    if (!isValidRegisteredEmail(userEmail)) {
      return NextResponse.json(
        {
          success: false,
          code: "EMAIL_REGISTRATION_REQUIRED",
          error: "প্যাকেজ কিনতে অবশ্যই ইমেইল দিয়ে রেজিস্ট্রেশন ও লগইন থাকতে হবে।",
        },
        { status: 401 }
      );
    }

    if (!packageId) {
      return NextResponse.json(
        { success: false, error: "সঠিক প্যাকেজ নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    if (!ALLOWED_METHODS.has(rawMethod as ManualPaymentMethod)) {
      return NextResponse.json(
        { success: false, error: "সঠিক পেমেন্ট মাধ্যম (বিকাশ, নগদ বা রকেট) নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    if (!isValidBdPhoneNumber(senderNumber)) {
      return NextResponse.json(
        {
          success: false,
          error: "সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।",
        },
        { status: 400 }
      );
    }

    if (trxId && (trxId.length < 4 || trxId.length > 60 || !/^[A-Za-z0-9._-]+$/.test(trxId))) {
      return NextResponse.json(
        {
          success: false,
          error: "সঠিক Transaction ID প্রদান করুন (কমপক্ষে ৪ অক্ষর, স্পেস ছাড়া)।",
        },
        { status: 400 }
      );
    }

    const transaction = await submitManualPaymentServer({
      userId: userId || userEmail,
      userEmail,
      packageId,
      paymentMethod: rawMethod as ManualPaymentMethod,
      senderNumber,
      trxId: trxId || undefined,
    });

    return NextResponse.json({
      success: true,
      transaction,
      message: "আপনার পেমেন্ট তথ্য সফলভাবে জমা হয়েছে! অ্যাডমিন যাচাই করে অনুমোদন দিলে আপনার প্যাকেজ অ্যাক্টিভ হবে।",
    });
  } catch (err: any) {
    const statusCode =
      err?.code === "DUPLICATE_TRX_ID"
        ? 409
        : err?.code === "INVALID_PACKAGE"
        ? 404
        : 400;
    return NextResponse.json(
      {
        success: false,
        code: err?.code || "SUBMIT_FAILED",
        error: err?.message || "পেমেন্ট তথ্য জমা দেওয়া যায়নি। আবার চেষ্টা করুন।",
      },
      { status: statusCode }
    );
  }
}
