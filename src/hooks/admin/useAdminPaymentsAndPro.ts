"use client";

import { useEffect, useMemo, useState } from "react";
import { PackageItem } from "@/src/lib/packages";
import { PaymentTransaction, UserSubscription, getPackageDurationDays, isSubscriptionActive } from "@/src/lib/subscriptions";
import { type AdminDashboardTab, type AdminUser } from "@/src/components/admin/admin_helpers";
import { type AdminStaffUser, canManagePackages, canManageUsers } from "@/src/lib/admin_auth";

export function useAdminPaymentsAndPro(params: {
  isAuthenticated: boolean | null;
  activeTab: AdminDashboardTab;
  currentStaffSession: AdminStaffUser | null;
  users: AdminUser[];
  lastPaymentsFetchRef: React.MutableRefObject<number>;
  setPaymentsLoaded: React.Dispatch<React.SetStateAction<boolean>>;
  triggerNotification: (type: "success" | "error", message: string) => void;
  requestDeleteConfirmation: (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => void;
}) {
  const {
    isAuthenticated,
    activeTab,
    currentStaffSession,
    users,
    lastPaymentsFetchRef,
    setPaymentsLoaded,
    triggerNotification,
    requestDeleteConfirmation,
  } = params;

  // Packages Management State
  const [packagesList, setPackagesList] = useState<PackageItem[]>([]);
  const [adminTransactions, setAdminTransactions] = useState<PaymentTransaction[]>([]);
  const [adminSubscriptions, setAdminSubscriptions] = useState<UserSubscription[]>([]);
  const [loadingPayments, setLoadingPayments] = useState<boolean>(false);
  const [approvalActionLoadingId, setApprovalActionLoadingId] = useState<string | null>(null);

  // Pro Users Management State
  const [proListSearchQuery, setProListSearchQuery] = useState<string>("");
  const [selectedUserForPro, setSelectedUserForPro] = useState<AdminUser | null>(null);
  const [grantProPkgId, setGrantProPkgId] = useState<string>("pkg-1m");
  const [grantProExpiryDate, setGrantProExpiryDate] = useState<string>("");
  const [proActionLoadingKey, setProActionLoadingKey] = useState<string | null>(null);



  const fetchAdminPaymentsData = async (
    sessionOverride?: { email?: string; id?: string } | null,
    force = false
  ) => {
    const email = (sessionOverride?.email ?? currentStaffSession?.email ?? "").trim();
    const id = (sessionOverride?.id ?? currentStaffSession?.id ?? "").trim();
    if (!email && !id) return;

    const now = Date.now();
    if (!force && lastPaymentsFetchRef.current > 0 && now - lastPaymentsFetchRef.current < 2 * 60 * 1000) {
      return;
    }
    lastPaymentsFetchRef.current = now;

    setLoadingPayments(true);
    try {
      const qs = new URLSearchParams({ mode: "admin" });
      if (email) qs.set("adminEmail", email);
      if (id) qs.set("adminId", id);

      const res = await fetch(`/api/packages/subscription?${qs.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setAdminTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        setAdminSubscriptions(Array.isArray(data.subscriptions) ? data.subscriptions : []);
        setPaymentsLoaded(true);
      }
    } catch {
      // Ignore network issues
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    const isPaymentTab =
      activeTab === "payment_approvals" ||
      activeTab === "pro_users" ||
      activeTab === "packages" ||
      activeTab === "users";
    if (
      isAuthenticated &&
      isPaymentTab &&
      currentStaffSession &&
      (canManageUsers(currentStaffSession) || canManagePackages(currentStaffSession))
    ) {
      fetchAdminPaymentsData(currentStaffSession, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, currentStaffSession?.id, currentStaffSession?.email, activeTab]);

  const pendingApprovalTransactions = useMemo(
    () =>
      adminTransactions.filter((tx) => tx.status === "pending"),
    [adminTransactions]
  );

  // Helper: format any date/ISO into YYYY-MM-DD in Asia/Dhaka timezone for <input type="date">
  const formatDateInputYMD = (input?: string | Date | number | null): string => {
    const ts =
      input instanceof Date
        ? input.getTime()
        : typeof input === "number"
        ? input
        : input
        ? Date.parse(input)
        : Date.now();
    const validTs = Number.isFinite(ts) ? ts : Date.now();
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Dhaka",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date(validTs));
    } catch {
      return new Date(validTs).toISOString().slice(0, 10);
    }
  };

  const addDaysToDateYMD = (days: number, baseIso?: string | null): string => {
    const baseTs = baseIso && Number.isFinite(Date.parse(baseIso)) ? Date.parse(baseIso) : Date.now();
    const startTs = Math.max(baseTs, Date.now());
    return formatDateInputYMD(startTs + days * 24 * 60 * 60 * 1000);
  };

  // Deduplicated Active Pro Users (matched with profiles for full name, student_id, phone)
  const activeProUsers = useMemo(() => {
    const dedupMap = new Map<string, UserSubscription>();
    for (const sub of adminSubscriptions) {
      if (!isSubscriptionActive(sub)) continue;
      const key = (sub.userId || sub.userEmail || sub.id).trim().toLowerCase();
      const existing = dedupMap.get(key);
      if (!existing || Date.parse(sub.expiresAt) > Date.parse(existing.expiresAt)) {
        dedupMap.set(key, sub);
      }
    }

    return Array.from(dedupMap.values())
      .map((sub) => {
        const subEmailLow = (sub.userEmail || "").trim().toLowerCase();
        const matchedProfile = users.find(
          (u) =>
            (sub.userId && u.id === sub.userId) ||
            (subEmailLow && u.email.trim().toLowerCase() === subEmailLow)
        );
        const remainingDays = Math.max(
          0,
          Math.ceil((Date.parse(sub.expiresAt) - Date.now()) / (24 * 60 * 60 * 1000))
        );
        return {
          sub,
          profile: matchedProfile || null,
          remainingDays,
        };
      })
      .sort(
        (a, b) =>
          Date.parse(b.sub.updatedAt || b.sub.startsAt) -
          Date.parse(a.sub.updatedAt || a.sub.startsAt)
      );
  }, [adminSubscriptions, users]);

  const activeProKeySet = useMemo(() => {
    const set = new Set<string>();
    for (const item of activeProUsers) {
      if (item.sub.userId) set.add(item.sub.userId.trim());
      if (item.sub.userEmail) set.add(item.sub.userEmail.trim().toLowerCase());
      if (item.profile?.id) set.add(item.profile.id.trim());
      if (item.profile?.email) set.add(item.profile.email.trim().toLowerCase());
    }
    return set;
  }, [activeProUsers]);

  const handleSelectUserForPro = (user: AdminUser) => {
    const activePkgs = packagesList.filter((p) => p.active !== false);
    const chosenPkg =
      activePkgs.find((p) => p.id === grantProPkgId) || activePkgs[0] || packagesList[0];
    const pkgId = chosenPkg?.id || "pkg-1m";
    const days = chosenPkg ? getPackageDurationDays(chosenPkg) : 30;
    setSelectedUserForPro(user);
    setGrantProPkgId(pkgId);
    setGrantProExpiryDate(addDaysToDateYMD(days));
  };

  const handleGrantProSubmit = async (e: React.FormEvent): Promise<boolean> => {
    e.preventDefault();
    if (!selectedUserForPro) {
      triggerNotification("error", "দয়া করে আগে একজন ইউজার নির্বাচন করুন।");
      return false;
    }
    const chosenPkg = packagesList.find((p) => p.id === grantProPkgId);
    const expiryDate =
      grantProExpiryDate.trim() ||
      addDaysToDateYMD(chosenPkg ? getPackageDurationDays(chosenPkg) : 30);

    setProActionLoadingKey(`grant_${selectedUserForPro.id}`);
    try {
      const res = await fetch("/api/packages/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "grant_pro",
          adminEmail: currentStaffSession?.email || "",
          adminId: currentStaffSession?.id || "",
          userId: selectedUserForPro.id,
          userEmail: selectedUserForPro.email,
          packageId: chosenPkg?.id || grantProPkgId || "pkg-1m",
          packageTitle: chosenPkg?.title || "Admin Granted Pro Access",
          category: chosenPkg?.category || "all",
          expiresAt: expiryDate,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        triggerNotification("error", data?.error || "প্রো ইউজার বানাতে সমস্যা হয়েছে।");
        return false;
      }
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      if (Array.isArray(data.transactions)) setAdminTransactions(data.transactions);
      triggerNotification(
        "success",
        `${selectedUserForPro.full_name || selectedUserForPro.email} কে সফলভাবে প্রো ইউজার বানানো হয়েছে!`
      );
      setSelectedUserForPro(null);
      return true;
    } catch (err: any) {
      triggerNotification("error", err?.message || "সার্ভার কানেকশনে সমস্যা হয়েছে।");
      return false;
    } finally {
      setProActionLoadingKey(null);
    }
  };

  const handleUpdateProExpiry = async (
    sub: UserSubscription,
    newExpiryDateYMD: string,
    newPackageId?: string
  ): Promise<boolean> => {
    if (!newExpiryDateYMD) {
      triggerNotification("error", "সঠিক মেয়াদ তারিখ নির্বাচন করুন।");
      return false;
    }
    const chosenPkg = newPackageId
      ? packagesList.find((p) => p.id === newPackageId)
      : undefined;

    setProActionLoadingKey(`edit_${sub.id}`);
    try {
      const res = await fetch("/api/packages/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_expiry",
          adminEmail: currentStaffSession?.email || "",
          adminId: currentStaffSession?.id || "",
          subscriptionId: sub.id,
          userId: sub.userId,
          userEmail: sub.userEmail,
          newExpiresAt: newExpiryDateYMD,
          ...(chosenPkg
            ? {
                packageId: chosenPkg.id,
                packageTitle: chosenPkg.title,
                category: chosenPkg.category,
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        triggerNotification("error", data?.error || "মেয়াদ আপডেট করতে সমস্যা হয়েছে।");
        return false;
      }
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      triggerNotification("success", "প্রো ইউজারের মেয়াদ ও প্যাকেজ সফলভাবে আপডেট করা হয়েছে!");
      return true;
    } catch (err: any) {
      triggerNotification("error", err?.message || "মেয়াদ আপডেট ব্যর্থ হয়েছে।");
      return false;
    } finally {
      setProActionLoadingKey(null);
    }
  };

  const handleShiftProExpiryDays = async (sub: UserSubscription, deltaDays: number) => {
    const currentExpMs = Date.parse(sub.expiresAt);
    const baseTs = Number.isFinite(currentExpMs) ? currentExpMs : Date.now();
    const nextTs = baseTs + deltaDays * 24 * 60 * 60 * 1000;

    if (nextTs <= Date.now()) {
      requestDeleteConfirmation({
        title: "প্রো মেয়াদ শেষ করার নিশ্চিতকরণ",
        itemName: sub.userEmail || sub.userId,
        message: `${Math.abs(deltaDays)} দিন কমালে এই ইউজারের মেয়াদ আজকের আগেই শেষ হয়ে যাবে এবং তিনি প্রো তালিকা থেকে সরে যাবেন। এগিয়ে যেতে চান?`,
        confirmLabel: "হ্যাঁ, মেয়াদ শেষ করুন",
        onConfirm: async () => {
          await handleUpdateProExpiry(sub, formatDateInputYMD(nextTs));
        },
      });
      return;
    }

    await handleUpdateProExpiry(sub, formatDateInputYMD(nextTs));
  };

  const handleRemoveProUser = (sub: UserSubscription, displayName?: string) => {
    requestDeleteConfirmation({
      title: "প্রো ইউজার থেকে সরানোর নিশ্চিতকরণ",
      itemName: displayName ? `${displayName} (${sub.userEmail})` : sub.userEmail || sub.userId,
      message: "আপনি কি নিশ্চিত যে এই ইউজারকে প্রো ইউজার তালিকা থেকে সরাতে চান? সরিয়ে দিলে তিনি ফ্রি মেম্বারে ফিরে যাবেন।",
      confirmLabel: "হ্যাঁ, প্রো থেকে সরান",
      onConfirm: async () => {
        setProActionLoadingKey(`remove_${sub.id}`);
        try {
          const res = await fetch("/api/packages/subscription", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "remove_pro",
              adminEmail: currentStaffSession?.email || "",
              adminId: currentStaffSession?.id || "",
              subscriptionId: sub.id,
              userId: sub.userId,
              userEmail: sub.userEmail,
            }),
          });
          const data = await res.json();
          if (!res.ok || !data?.success) {
            triggerNotification("error", data?.error || "প্রো ইউজার সরাতে সমস্যা হয়েছে।");
            return;
          }
          if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
          triggerNotification("success", "ইউজারকে সফলভাবে প্রো তালিকা থেকে সরানো হয়েছে।");
        } catch (err: any) {
          triggerNotification("error", err?.message || "সার্ভার সমস্যা হয়েছে।");
        } finally {
          setProActionLoadingKey(null);
        }
      },
    });
  };

  const handleApprovePaymentRequest = async (tx: PaymentTransaction) => {
    setApprovalActionLoadingId(tx.id);
    try {
      const res = await fetch("/api/packages/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "approve_payment",
          transactionId: tx.id,
          adminEmail: currentStaffSession?.email || "",
          adminId: currentStaffSession?.id || "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        triggerNotification("error", data?.error || "পেমেন্ট অনুমোদন করা যায়নি।");
        return;
      }
      if (Array.isArray(data.transactions)) setAdminTransactions(data.transactions);
      if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
      triggerNotification(
        "success",
        `${tx.userEmail} এর পেমেন্ট অনুমোদন করা হয়েছে এবং প্রো অ্যাক্সেস চালু হয়েছে!`
      );
    } catch (err: any) {
      triggerNotification("error", err?.message || "সার্ভার কানেকশনে সমস্যা হয়েছে।");
    } finally {
      setApprovalActionLoadingId(null);
    }
  };

  const handleRejectPaymentRequest = (tx: PaymentTransaction) => {
    requestDeleteConfirmation({
      title: "পেমেন্ট রিকোয়েস্ট বাতিলের নিশ্চিতকরণ",
      itemName: `${tx.userEmail} — ৳${tx.amount} (TrxID: ${tx.trxId || "—"})`,
      message: "আপনি কি নিশ্চিত যে এই পেমেন্ট রিকোয়েস্টটি বাতিল (Reject) করতে চান?",
      confirmLabel: "হ্যাঁ, বাতিল করুন",
      onConfirm: async () => {
        setApprovalActionLoadingId(tx.id);
        try {
          const res = await fetch("/api/packages/subscription", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "reject_payment",
              transactionId: tx.id,
              adminEmail: currentStaffSession?.email || "",
              adminId: currentStaffSession?.id || "",
            }),
          });
          const data = await res.json();
          if (!res.ok || !data?.success) {
            triggerNotification("error", data?.error || "রিকোয়েস্ট বাতিল করা যায়নি।");
            return;
          }
          if (Array.isArray(data.transactions)) setAdminTransactions(data.transactions);
          if (Array.isArray(data.subscriptions)) setAdminSubscriptions(data.subscriptions);
          triggerNotification("success", "পেমেন্ট রিকোয়েস্ট বাতিল করা হয়েছে।");
        } catch (err: any) {
          triggerNotification("error", err?.message || "সার্ভার কানেকশনে সমস্যা হয়েছে।");
        } finally {
          setApprovalActionLoadingId(null);
        }
      },
    });
  };


  return {
    packagesList,
    setPackagesList,
    adminTransactions,
    setAdminTransactions,
    adminSubscriptions,
    setAdminSubscriptions,
    loadingPayments,
    setLoadingPayments,
    approvalActionLoadingId,
    setApprovalActionLoadingId,
    proListSearchQuery,
    setProListSearchQuery,
    selectedUserForPro,
    setSelectedUserForPro,
    grantProPkgId,
    setGrantProPkgId,
    grantProExpiryDate,
    setGrantProExpiryDate,
    proActionLoadingKey,
    setProActionLoadingKey,
    fetchAdminPaymentsData,
    pendingApprovalTransactions,
    formatDateInputYMD,
    addDaysToDateYMD,
    activeProUsers,
    activeProKeySet,
    handleSelectUserForPro,
    handleGrantProSubmit,
    handleUpdateProExpiry,
    handleShiftProExpiryDays,
    handleRemoveProUser,
    handleApprovePaymentRequest,
    handleRejectPaymentRequest,
  };
}
