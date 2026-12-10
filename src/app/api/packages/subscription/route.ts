import { NextRequest, NextResponse } from "next/server";
import {
  adminApproveManualPaymentServer,
  adminGrantProUserServer,
  adminRejectManualPaymentServer,
  adminRemoveProUserServer,
  adminUpdateProExpiryServer,
  getAllPaymentsAdminServer,
  getUserSubscriptionDataServer,
  verifyAdminStaffPermissionServer,
} from "@/src/lib/subscriptions_server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const mode = req.nextUrl.searchParams.get("mode");
    if (mode === "admin") {
      const adminEmail = req.nextUrl.searchParams.get("adminEmail");
      const adminId = req.nextUrl.searchParams.get("adminId");
      const isAuthorized = await verifyAdminStaffPermissionServer(adminEmail, adminId);
      if (!isAuthorized) {
        return NextResponse.json(
          { success: false, error: "Unauthorized: Admin permission required." },
          { status: 403 }
        );
      }
      const data = await getAllPaymentsAdminServer();
      return NextResponse.json(data);
    }

    const userId = req.nextUrl.searchParams.get("userId");
    const email = req.nextUrl.searchParams.get("email");
    if (!userId && !email) {
      return NextResponse.json({ activeSubscription: null, transactions: [] });
    }

    const data = await getUserSubscriptionDataServer(userId, email);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { activeSubscription: null, transactions: [], error: err?.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = typeof body?.action === "string" ? body.action.trim() : "";
    const adminEmail = typeof body?.adminEmail === "string" ? body.adminEmail : "";
    const adminId = typeof body?.adminId === "string" ? body.adminId : "";

    const isAuthorized = await verifyAdminStaffPermissionServer(adminEmail, adminId);
    if (!isAuthorized) {
      return NextResponse.json(
        { success: false, error: "Unauthorized: Admin permission required." },
        { status: 403 }
      );
    }

    if (action === "approve_payment") {
      const transactionId =
        typeof body?.transactionId === "string" ? body.transactionId.trim() : "";
      if (!transactionId) {
        return NextResponse.json(
          { success: false, error: "Transaction ID record is required." },
          { status: 400 }
        );
      }

      const { transaction, subscription } = await adminApproveManualPaymentServer(transactionId);
      const refreshed = await getAllPaymentsAdminServer();
      return NextResponse.json({
        success: true,
        transaction,
        subscription,
        ...refreshed,
      });
    }

    if (action === "reject_payment") {
      const transactionId =
        typeof body?.transactionId === "string" ? body.transactionId.trim() : "";
      const reason = typeof body?.reason === "string" ? body.reason : undefined;
      if (!transactionId) {
        return NextResponse.json(
          { success: false, error: "Transaction ID record is required." },
          { status: 400 }
        );
      }

      const transaction = await adminRejectManualPaymentServer(transactionId, reason);
      const refreshed = await getAllPaymentsAdminServer();
      return NextResponse.json({
        success: true,
        transaction,
        ...refreshed,
      });
    }

    if (action === "grant_pro") {
      const userId = typeof body?.userId === "string" ? body.userId.trim() : "";
      const userEmail = typeof body?.userEmail === "string" ? body.userEmail.trim() : "";
      const packageId = typeof body?.packageId === "string" ? body.packageId.trim() : "";
      if (!userId && !userEmail) {
        return NextResponse.json(
          { success: false, error: "User ID or Email is required." },
          { status: 400 }
        );
      }
      if (!packageId) {
        return NextResponse.json(
          { success: false, error: "Package selection is required." },
          { status: 400 }
        );
      }

      const subscription = await adminGrantProUserServer({
        userId: userId || userEmail,
        userEmail: userEmail || userId,
        packageId,
        packageTitle: typeof body?.packageTitle === "string" ? body.packageTitle : undefined,
        category: body?.category === "course" ? "course" : body?.category === "all" ? "all" : undefined,
        expiresAt: typeof body?.expiresAt === "string" ? body.expiresAt : undefined,
        durationDays: typeof body?.durationDays === "number" ? body.durationDays : undefined,
      });

      const refreshed = await getAllPaymentsAdminServer();
      return NextResponse.json({
        success: true,
        subscription,
        ...refreshed,
      });
    }

    if (action === "update_expiry") {
      const subscriptionId =
        typeof body?.subscriptionId === "string" ? body.subscriptionId.trim() : "";
      const newExpiresAt =
        typeof body?.newExpiresAt === "string" ? body.newExpiresAt.trim() : "";
      if (!subscriptionId || !newExpiresAt) {
        return NextResponse.json(
          { success: false, error: "subscriptionId and newExpiresAt are required." },
          { status: 400 }
        );
      }

      const subscription = await adminUpdateProExpiryServer({
        subscriptionId,
        userId: typeof body?.userId === "string" ? body.userId : undefined,
        userEmail: typeof body?.userEmail === "string" ? body.userEmail : undefined,
        newExpiresAt,
        packageId: typeof body?.packageId === "string" ? body.packageId : undefined,
        packageTitle: typeof body?.packageTitle === "string" ? body.packageTitle : undefined,
        category: body?.category === "course" ? "course" : body?.category === "all" ? "all" : undefined,
      });

      const refreshed = await getAllPaymentsAdminServer();
      return NextResponse.json({
        success: true,
        subscription,
        ...refreshed,
      });
    }

    if (action === "remove_pro") {
      const subscriptionId =
        typeof body?.subscriptionId === "string" ? body.subscriptionId.trim() : undefined;
      const userId = typeof body?.userId === "string" ? body.userId.trim() : undefined;
      const userEmail = typeof body?.userEmail === "string" ? body.userEmail.trim() : undefined;

      if (!subscriptionId && !userId && !userEmail) {
        return NextResponse.json(
          { success: false, error: "Subscription or user identifier is required." },
          { status: 400 }
        );
      }

      await adminRemoveProUserServer({ subscriptionId, userId, userEmail });
      const refreshed = await getAllPaymentsAdminServer();
      return NextResponse.json({
        success: true,
        ...refreshed,
      });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action specified." },
      { status: 400 }
    );
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update Pro user status." },
      { status: 500 }
    );
  }
}
