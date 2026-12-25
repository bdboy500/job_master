import { getSupabase } from "./supabase";
import { DEFAULT_PACKAGES, PackageItem } from "./packages";
import { MASTER_ADMIN_EMAIL } from "./admin_auth";
import {
  ManualPaymentMethod,
  PaymentTransaction,
  UserSubscription,
  getPackageDurationDays,
  isSubscriptionActive,
  isValidBdPhoneNumber,
  normalizeBdPhoneNumber,
  parsePackageAmountBDT,
} from "./subscriptions";

const FALLBACK_TX_KEY = "payment_transactions_fallback_v1";
const FALLBACK_SUBS_KEY = "user_subscriptions_fallback_v1";

function mapDbTransaction(row: any): PaymentTransaction {
  return {
    id: String(row.id),
    userId: String(row.user_id ?? row.userId ?? ""),
    userEmail: String(row.user_email ?? row.userEmail ?? ""),
    packageId: String(row.package_id ?? row.packageId ?? ""),
    packageTitle: String(row.package_title ?? row.packageTitle ?? ""),
    amount: Number(row.amount || 0),
    currency: String(row.currency || "BDT"),
    merchantInvoiceNumber: String(row.merchant_invoice_number ?? row.merchantInvoiceNumber ?? ""),
    paymentId: String(row.payment_id ?? row.paymentId ?? ""),
    trxId: row.trx_id ?? row.trxId ?? null,
    payerReference: String(row.payer_reference ?? row.payerReference ?? ""),
    customerMsisdn: row.customer_msisdn ?? row.customerMsisdn ?? null,
    status: (row.status || "pending") as PaymentTransaction["status"],
    statusCode: row.status_code ?? row.statusCode ?? null,
    statusMessage: row.status_message ?? row.statusMessage ?? null,
    refundTrxId: row.refund_trx_id ?? row.refundTrxId ?? null,
    refundAmount: row.refund_amount != null ? Number(row.refund_amount) : row.refundAmount ?? null,
    refundReason: row.refund_reason ?? row.refundReason ?? null,
    refundedAt: row.refunded_at ?? row.refundedAt ?? null,
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? row.updatedAt ?? new Date().toISOString()),
  };
}

function mapDbSubscription(row: any): UserSubscription {
  return {
    id: String(row.id),
    userId: String(row.user_id ?? row.userId ?? ""),
    userEmail: String(row.user_email ?? row.userEmail ?? ""),
    packageId: String(row.package_id ?? row.packageId ?? ""),
    packageTitle: String(row.package_title ?? row.packageTitle ?? ""),
    category: row.category === "course" ? "course" : "all",
    paymentId: String(row.payment_id ?? row.paymentId ?? ""),
    trxId: String(row.trx_id ?? row.trxId ?? ""),
    amount: Number(row.amount || 0),
    status: (row.status || "active") as UserSubscription["status"],
    startsAt: String(row.starts_at ?? row.startsAt ?? new Date().toISOString()),
    expiresAt: String(row.expires_at ?? row.expiresAt ?? new Date().toISOString()),
    createdAt: row.created_at ?? row.createdAt,
    updatedAt: row.updated_at ?? row.updatedAt,
  };
}

async function readAppConfigArray<T>(key: string): Promise<T[]> {
  try {
    const supabase = getSupabase();
    if (!supabase) return [];
    const { data, error } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", key)
      .maybeSingle();
    if (!error && data && Array.isArray(data.value)) {
      return data.value as T[];
    }
  } catch {
    // ignore
  }
  return [];
}

async function writeAppConfigArray<T>(key: string, items: T[]): Promise<void> {
  try {
    const supabase = getSupabase();
    if (!supabase) return;
    await supabase.from("app_config").upsert(
      {
        key,
        value: items,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "key" }
    );
  } catch {
    // ignore
  }
}

export async function findPackageByIdServer(packageId: string): Promise<PackageItem | null> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("packages")
        .select("*")
        .eq("id", packageId)
        .maybeSingle();
      if (!error && data) {
        return {
          id: String(data.id),
          title: String(data.title || ""),
          desc: String(data.desc || ""),
          price: String(data.price || ""),
          oldPrice: data.oldPrice ?? data.oldprice ?? null,
          badge: data.badge || null,
          category: data.category === "course" ? "course" : "all",
          bg: data.bg,
          border: data.border,
          order: Number(data.order) || 1,
          active: data.active !== false,
        };
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_PACKAGES.find((p) => p.id === packageId) || null;
}

export async function savePaymentTransactionServer(tx: PaymentTransaction): Promise<void> {
  const supabase = getSupabase();
  if (supabase) {
    const dbPayload = {
      id: tx.id,
      user_id: tx.userId,
      user_email: tx.userEmail,
      package_id: tx.packageId,
      package_title: tx.packageTitle,
      amount: tx.amount,
      currency: tx.currency,
      merchant_invoice_number: tx.merchantInvoiceNumber,
      payment_id: tx.paymentId,
      trx_id: tx.trxId,
      payer_reference: tx.payerReference,
      customer_msisdn: tx.customerMsisdn || null,
      status: tx.status,
      status_code: tx.statusCode || null,
      status_message: tx.statusMessage || null,
      refund_trx_id: tx.refundTrxId || null,
      refund_amount: tx.refundAmount ?? null,
      refund_reason: tx.refundReason || null,
      refunded_at: tx.refundedAt || null,
      created_at: tx.createdAt,
      updated_at: tx.updatedAt,
    };

    const { error } = await supabase
      .from("payment_transactions")
      .upsert(dbPayload, { onConflict: "id" });

    if (!error) return;
  }

  // Fallback storage in app_config
  const list = await readAppConfigArray<PaymentTransaction>(FALLBACK_TX_KEY);
  const idx = list.findIndex((item) => item.id === tx.id || item.paymentId === tx.paymentId);
  if (idx >= 0) {
    list[idx] = tx;
  } else {
    list.unshift(tx);
  }
  await writeAppConfigArray(FALLBACK_TX_KEY, list.slice(0, 500));
}

export async function findTransactionByPaymentIdServer(
  paymentId: string
): Promise<PaymentTransaction | null> {
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("payment_transactions")
        .select("*")
        .eq("payment_id", paymentId)
        .maybeSingle();
      if (!error && data) {
        return mapDbTransaction(data);
      }
    }
  } catch {
    // ignore
  }

  const fallback = await readAppConfigArray<PaymentTransaction>(FALLBACK_TX_KEY);
  return fallback.find((item) => item.paymentId === paymentId) || null;
}

export async function findTransactionByTrxIdServer(
  trxId: string
): Promise<PaymentTransaction | null> {
  const cleanTrx = trxId.trim();
  if (!cleanTrx) return null;

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("payment_transactions")
        .select("*")
        .eq("trx_id", cleanTrx)
        .maybeSingle();
      if (!error && data) {
        return mapDbTransaction(data);
      }
    }
  } catch {
    // ignore
  }

  const fallback = await readAppConfigArray<PaymentTransaction>(FALLBACK_TX_KEY);
  return fallback.find((item) => (item.trxId || "").toLowerCase() === cleanTrx.toLowerCase()) || null;
}

export async function findTransactionByIdServer(
  id: string
): Promise<PaymentTransaction | null> {
  const cleanId = id.trim();
  if (!cleanId) return null;

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("payment_transactions")
        .select("*")
        .eq("id", cleanId)
        .maybeSingle();
      if (!error && data) {
        return mapDbTransaction(data);
      }
    }
  } catch {
    // ignore
  }

  const fallback = await readAppConfigArray<PaymentTransaction>(FALLBACK_TX_KEY);
  return fallback.find((item) => item.id === cleanId) || null;
}

export async function submitManualPaymentServer(params: {
  userId: string;
  userEmail: string;
  packageId: string;
  paymentMethod: ManualPaymentMethod;
  senderNumber: string;
  trxId?: string;
}): Promise<PaymentTransaction> {
  const pkg = await findPackageByIdServer(params.packageId);
  if (!pkg || pkg.active === false) {
    const err: any = new Error("নির্বাচিত প্যাকেজটি পাওয়া যায়নি বা নিষ্ক্রিয় রয়েছে।");
    err.code = "INVALID_PACKAGE";
    throw err;
  }

  const amount = parsePackageAmountBDT(pkg.price);
  if (!Number.isFinite(amount) || amount <= 0) {
    const err: any = new Error("প্যাকেজের মূল্য সঠিকভাবে নির্ধারিত নয়।");
    err.code = "INVALID_AMOUNT";
    throw err;
  }

  const normalizedPhone = normalizeBdPhoneNumber(params.senderNumber);
  if (!isValidBdPhoneNumber(normalizedPhone)) {
    const err: any = new Error("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন।");
    err.code = "INVALID_PHONE";
    throw err;
  }

  const cleanTrx = (params.trxId || "").trim();
  if (cleanTrx) {
    const existingTx = await findTransactionByTrxIdServer(cleanTrx);
    if (
      existingTx &&
      (existingTx.status === "pending" || existingTx.status === "completed")
    ) {
      const err: any = new Error(
        "এই Transaction ID টি ইতিমধ্যে জমা দেওয়া হয়েছে বা ব্যবহৃত হয়েছে।"
      );
      err.code = "DUPLICATE_TRX_ID";
      throw err;
    }
  }

  const nowIso = new Date().toISOString();
  const tx: PaymentTransaction = {
    id: `tx_manual_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    userId: params.userId.trim(),
    userEmail: params.userEmail.trim().toLowerCase(),
    packageId: pkg.id,
    packageTitle: pkg.title,
    amount,
    currency: "BDT",
    merchantInvoiceNumber: `MANUAL-${params.paymentMethod.toUpperCase()}-${Date.now()}`,
    paymentId: `manual_${params.paymentMethod}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    trxId: cleanTrx || null,
    payerReference: params.paymentMethod,
    customerMsisdn: normalizedPhone,
    status: "pending",
    statusCode: "MANUAL_PENDING",
    statusMessage: "অ্যাডমিন অনুমোদনের অপেক্ষায়",
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  await savePaymentTransactionServer(tx);
  return tx;
}

export async function activateSubscriptionForTransaction(
  tx: PaymentTransaction
): Promise<UserSubscription> {
  const pkg = await findPackageByIdServer(tx.packageId);
  const days = getPackageDurationDays({
    id: tx.packageId,
    title: tx.packageTitle || pkg?.title,
    desc: pkg?.desc,
  });

  const now = Date.now();
  const expiresAt = new Date(now + days * 24 * 60 * 60 * 1000).toISOString();
  const startsAt = new Date(now).toISOString();

  const sub: UserSubscription = {
    id: `sub_${tx.paymentId || Date.now()}`,
    userId: tx.userId,
    userEmail: tx.userEmail,
    packageId: tx.packageId,
    packageTitle: tx.packageTitle,
    category: pkg?.category === "course" ? "course" : "all",
    paymentId: tx.paymentId,
    trxId: tx.trxId || "",
    amount: tx.amount,
    status: "active",
    startsAt,
    expiresAt,
    createdAt: startsAt,
    updatedAt: startsAt,
  };

  const supabase = getSupabase();
  if (supabase) {
    const { error } = await supabase.from("user_subscriptions").upsert(
      {
        id: sub.id,
        user_id: sub.userId,
        user_email: sub.userEmail,
        package_id: sub.packageId,
        package_title: sub.packageTitle,
        category: sub.category,
        payment_id: sub.paymentId,
        trx_id: sub.trxId,
        amount: sub.amount,
        status: sub.status,
        starts_at: sub.startsAt,
        expires_at: sub.expiresAt,
        created_at: sub.createdAt,
        updated_at: sub.updatedAt,
      },
      { onConflict: "id" }
    );
    if (!error) return sub;
  }

  const list = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
  const idx = list.findIndex((s) => s.id === sub.id || s.paymentId === sub.paymentId);
  if (idx >= 0) {
    list[idx] = sub;
  } else {
    list.unshift(sub);
  }
  await writeAppConfigArray(FALLBACK_SUBS_KEY, list.slice(0, 500));
  return sub;
}

export async function markSubscriptionRefundedByPaymentId(paymentId: string): Promise<void> {
  const nowIso = new Date().toISOString();
  const supabase = getSupabase();
  if (supabase) {
    await supabase
      .from("user_subscriptions")
      .update({ status: "refunded", updated_at: nowIso })
      .eq("payment_id", paymentId);
  }

  const list = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
  let changed = false;
  const updated = list.map((s) => {
    if (s.paymentId === paymentId) {
      changed = true;
      return { ...s, status: "refunded" as const, updatedAt: nowIso };
    }
    return s;
  });
  if (changed) {
    await writeAppConfigArray(FALLBACK_SUBS_KEY, updated);
  }
}

export async function getUserSubscriptionDataServer(
  userId?: string | null,
  email?: string | null
): Promise<{ activeSubscription: UserSubscription | null; transactions: PaymentTransaction[] }> {
  const normalizedEmail = email ? email.trim().toLowerCase() : "";
  const subs: UserSubscription[] = [];
  const txs: PaymentTransaction[] = [];

  try {
    const supabase = getSupabase();
    if (supabase) {
      if (userId) {
        const { data: subRows } = await supabase
          .from("user_subscriptions")
          .select("*")
          .eq("user_id", userId)
          .order("expires_at", { ascending: false });
        if (Array.isArray(subRows)) {
          subs.push(...subRows.map(mapDbSubscription));
        }

        const { data: txRows } = await supabase
          .from("payment_transactions")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
          .limit(30);
        if (Array.isArray(txRows)) {
          txs.push(...txRows.map(mapDbTransaction));
        }
      }

      if (subs.length === 0 && normalizedEmail) {
        const { data: subRowsByEmail } = await supabase
          .from("user_subscriptions")
          .select("*")
          .ilike("user_email", normalizedEmail)
          .order("expires_at", { ascending: false });
        if (Array.isArray(subRowsByEmail)) {
          subs.push(...subRowsByEmail.map(mapDbSubscription));
        }
      }

      if (txs.length === 0 && normalizedEmail) {
        const { data: txRowsByEmail } = await supabase
          .from("payment_transactions")
          .select("*")
          .ilike("user_email", normalizedEmail)
          .order("created_at", { ascending: false })
          .limit(30);
        if (Array.isArray(txRowsByEmail)) {
          txs.push(...txRowsByEmail.map(mapDbTransaction));
        }
      }
    }
  } catch {
    // fallback below
  }

  // Merge fallback store if needed
  const fbSubs = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
  for (const s of fbSubs) {
    if (
      (userId && s.userId === userId) ||
      (normalizedEmail && s.userEmail.toLowerCase() === normalizedEmail)
    ) {
      if (!subs.some((existing) => existing.id === s.id)) {
        subs.push(s);
      }
    }
  }

  const fbTxs = await readAppConfigArray<PaymentTransaction>(FALLBACK_TX_KEY);
  for (const t of fbTxs) {
    if (
      (userId && t.userId === userId) ||
      (normalizedEmail && t.userEmail.toLowerCase() === normalizedEmail)
    ) {
      if (!txs.some((existing) => existing.id === t.id)) {
        txs.push(t);
      }
    }
  }

  const activeSubscription =
    subs
      .filter((s) => isSubscriptionActive(s))
      .sort((a, b) => Date.parse(b.expiresAt) - Date.parse(a.expiresAt))[0] || null;

  txs.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

  return { activeSubscription, transactions: txs };
}

export async function getAllPaymentsAdminServer(): Promise<{
  transactions: PaymentTransaction[];
  subscriptions: UserSubscription[];
}> {
  const transactions: PaymentTransaction[] = [];
  const subscriptions: UserSubscription[] = [];

  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data: txRows } = await supabase
        .from("payment_transactions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500);
      if (Array.isArray(txRows)) {
        transactions.push(...txRows.map(mapDbTransaction));
      }

      const { data: subRows } = await supabase
        .from("user_subscriptions")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (Array.isArray(subRows)) {
        subscriptions.push(...subRows.map(mapDbSubscription));
      }
    }
  } catch {
    // ignore
  }

  const fbTxs = await readAppConfigArray<PaymentTransaction>(FALLBACK_TX_KEY);
  for (const t of fbTxs) {
    if (!transactions.some((x) => x.id === t.id)) {
      transactions.push(t);
    }
  }

  const fbSubs = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
  for (const s of fbSubs) {
    if (!subscriptions.some((x) => x.id === s.id)) {
      subscriptions.push(s);
    }
  }

  transactions.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  subscriptions.sort((a, b) => Date.parse(b.createdAt || b.startsAt) - Date.parse(a.createdAt || a.startsAt));

  return { transactions, subscriptions };
}

function parseAdminExpiryIso(input?: string | null, fallbackDays = 30): string {
  const raw = (input || "").trim();
  if (raw) {
    // If YYYY-MM-DD date string, anchor at end of day in Dhaka (+06:00)
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      const ts = Date.parse(`${raw}T23:59:59+06:00`);
      if (Number.isFinite(ts)) return new Date(ts).toISOString();
    }
    const ts = Date.parse(raw);
    if (Number.isFinite(ts)) return new Date(ts).toISOString();
  }
  return new Date(Date.now() + fallbackDays * 24 * 60 * 60 * 1000).toISOString();
}

let adminStaffServerCache: { list: any[]; ts: number } | null = null;
const ADMIN_STAFF_SERVER_CACHE_TTL_MS = 60 * 1000;

export async function verifyAdminStaffPermissionServer(
  adminEmail?: string | null,
  adminId?: string | null
): Promise<boolean> {
  const cleanEmail = (adminEmail || "").trim().toLowerCase();
  const cleanId = (adminId || "").trim();

  if (cleanEmail && cleanEmail === MASTER_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }

  try {
    const now = Date.now();
    let staffList: any[] | null =
      adminStaffServerCache && now - adminStaffServerCache.ts < ADMIN_STAFF_SERVER_CACHE_TTL_MS
        ? adminStaffServerCache.list
        : null;

    if (!staffList) {
      const supabase = getSupabase();
      if (!supabase) return false;
      const { data, error } = await supabase
        .from("app_config")
        .select("value")
        .eq("key", "job_master_admin_staff_accounts")
        .maybeSingle();

      if (!error && data && Array.isArray(data.value)) {
        staffList = data.value;
        adminStaffServerCache = { list: staffList, ts: now };
      }
    }

    if (staffList) {
      return staffList.some((staff: any) => {
        if (!staff || staff.status !== "active") return false;
        if (staff.role !== "admin" && staff.role !== "supervisor") return false;
        const emailMatches = cleanEmail && String(staff.email || "").trim().toLowerCase() === cleanEmail;
        const idMatches = cleanId && String(staff.id || "").trim() === cleanId;
        return Boolean(emailMatches || idMatches);
      });
    }
  } catch {
    // ignore
  }

  return false;
}

async function cancelExistingActiveSubsForUser(
  userId?: string | null,
  userEmail?: string | null,
  excludeSubId?: string | null
): Promise<void> {
  const nowIso = new Date().toISOString();
  const cleanUserId = (userId || "").trim();
  const cleanEmail = (userEmail || "").trim().toLowerCase();

  try {
    const supabase = getSupabase();
    if (supabase) {
      if (cleanUserId) {
        let q = supabase
          .from("user_subscriptions")
          .update({ status: "cancelled", updated_at: nowIso })
          .eq("user_id", cleanUserId)
          .eq("status", "active");
        if (excludeSubId) q = q.neq("id", excludeSubId);
        await q;
      }
      if (cleanEmail) {
        let q = supabase
          .from("user_subscriptions")
          .update({ status: "cancelled", updated_at: nowIso })
          .ilike("user_email", cleanEmail)
          .eq("status", "active");
        if (excludeSubId) q = q.neq("id", excludeSubId);
        await q;
      }
    }
  } catch {
    // ignore
  }

  const fbSubs = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
  let changed = false;
  const updated = fbSubs.map((s) => {
    if (excludeSubId && s.id === excludeSubId) return s;
    const matchesUser =
      (cleanUserId && s.userId === cleanUserId) ||
      (cleanEmail && s.userEmail.toLowerCase() === cleanEmail);
    if (matchesUser && s.status === "active") {
      changed = true;
      return { ...s, status: "cancelled" as const, updatedAt: nowIso };
    }
    return s;
  });
  if (changed) {
    await writeAppConfigArray(FALLBACK_SUBS_KEY, updated);
  }
}

export async function adminGrantProUserServer(params: {
  userId: string;
  userEmail: string;
  packageId: string;
  packageTitle?: string;
  category?: "all" | "course";
  expiresAt?: string;
  durationDays?: number;
  amount?: number;
  paymentId?: string;
  trxId?: string;
}): Promise<UserSubscription> {
  const cleanUserId = params.userId.trim();
  const cleanEmail = params.userEmail.trim().toLowerCase();
  const pkg = await findPackageByIdServer(params.packageId);
  const resolvedTitle = (params.packageTitle || pkg?.title || "Admin Granted Pro Package").trim();
  const resolvedCategory: "all" | "course" =
    params.category === "course" || pkg?.category === "course" ? "course" : "all";
  const defaultDays =
    typeof params.durationDays === "number" && params.durationDays > 0
      ? params.durationDays
      : getPackageDurationDays({
          id: params.packageId,
          title: resolvedTitle,
          desc: pkg?.desc,
        });

  const nowIso = new Date().toISOString();
  const expiresAtIso = parseAdminExpiryIso(params.expiresAt, defaultDays);
  const amountVal =
    typeof params.amount === "number" && Number.isFinite(params.amount)
      ? params.amount
      : parsePackageAmountBDT(pkg?.price || "0");

  // Supersede any existing active subscriptions so the user cleanly holds this package & expiry
  await cancelExistingActiveSubsForUser(cleanUserId, cleanEmail);

  const sub: UserSubscription = {
    id: `sub_admin_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    userId: cleanUserId,
    userEmail: cleanEmail,
    packageId: params.packageId || "admin-pro",
    packageTitle: resolvedTitle,
    category: resolvedCategory,
    paymentId: params.paymentId || `admin_grant_${Date.now()}`,
    trxId: params.trxId || "ADMIN_GRANTED",
    amount: amountVal,
    status: Date.parse(expiresAtIso) > Date.now() ? "active" : "expired",
    startsAt: nowIso,
    expiresAt: expiresAtIso,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  let savedToSupabase = false;
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { error } = await supabase.from("user_subscriptions").upsert(
        {
          id: sub.id,
          user_id: sub.userId,
          user_email: sub.userEmail,
          package_id: sub.packageId,
          package_title: sub.packageTitle,
          category: sub.category,
          payment_id: sub.paymentId,
          trx_id: sub.trxId,
          amount: sub.amount,
          status: sub.status,
          starts_at: sub.startsAt,
          expires_at: sub.expiresAt,
          created_at: sub.createdAt,
          updated_at: sub.updatedAt,
        },
        { onConflict: "id" }
      );
      if (!error) savedToSupabase = true;
    }
  } catch {
    // fallback below
  }

  if (!savedToSupabase) {
    const list = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
    list.unshift(sub);
    await writeAppConfigArray(FALLBACK_SUBS_KEY, list.slice(0, 1000));
  }

  return sub;
}

export async function adminUpdateProExpiryServer(params: {
  subscriptionId: string;
  userId?: string;
  userEmail?: string;
  newExpiresAt: string;
  packageId?: string;
  packageTitle?: string;
  category?: "all" | "course";
}): Promise<UserSubscription | null> {
  const nowIso = new Date().toISOString();
  const newExpiresAtIso = parseAdminExpiryIso(params.newExpiresAt, 30);
  const nextStatus: UserSubscription["status"] =
    Date.parse(newExpiresAtIso) > Date.now() ? "active" : "expired";

  // Ensure any other active subscriptions for this user don't override the new expiry date
  await cancelExistingActiveSubsForUser(params.userId, params.userEmail, params.subscriptionId);

  const patchDb: Record<string, unknown> = {
    expires_at: newExpiresAtIso,
    status: nextStatus,
    updated_at: nowIso,
  };
  if (params.packageId) patchDb.package_id = params.packageId;
  if (params.packageTitle) patchDb.package_title = params.packageTitle;
  if (params.category) patchDb.category = params.category;

  let updatedSub: UserSubscription | null = null;
  try {
    const supabase = getSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("user_subscriptions")
        .update(patchDb)
        .eq("id", params.subscriptionId)
        .select("*")
        .maybeSingle();
      if (!error && data) {
        updatedSub = mapDbSubscription(data);
      }
    }
  } catch {
    // fallback below
  }

  const fbSubs = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
  let fbChanged = false;
  const nextFb = fbSubs.map((s) => {
    if (s.id === params.subscriptionId) {
      fbChanged = true;
      const merged: UserSubscription = {
        ...s,
        expiresAt: newExpiresAtIso,
        status: nextStatus,
        packageId: params.packageId || s.packageId,
        packageTitle: params.packageTitle || s.packageTitle,
        category: params.category || s.category,
        updatedAt: nowIso,
      };
      if (!updatedSub) updatedSub = merged;
      return merged;
    }
    return s;
  });
  if (fbChanged) {
    await writeAppConfigArray(FALLBACK_SUBS_KEY, nextFb);
  }

  return updatedSub;
}

export async function adminRemoveProUserServer(params: {
  subscriptionId?: string;
  userId?: string;
  userEmail?: string;
}): Promise<void> {
  const nowIso = new Date().toISOString();
  const cleanSubId = (params.subscriptionId || "").trim();
  const cleanUserId = (params.userId || "").trim();
  const cleanEmail = (params.userEmail || "").trim().toLowerCase();

  try {
    const supabase = getSupabase();
    if (supabase) {
      if (cleanSubId) {
        await supabase
          .from("user_subscriptions")
          .update({ status: "cancelled", updated_at: nowIso })
          .eq("id", cleanSubId);
      }
      if (cleanUserId) {
        await supabase
          .from("user_subscriptions")
          .update({ status: "cancelled", updated_at: nowIso })
          .eq("user_id", cleanUserId)
          .eq("status", "active");
      }
      if (cleanEmail) {
        await supabase
          .from("user_subscriptions")
          .update({ status: "cancelled", updated_at: nowIso })
          .ilike("user_email", cleanEmail)
          .eq("status", "active");
      }
    }
  } catch {
    // fallback below
  }

  const fbSubs = await readAppConfigArray<UserSubscription>(FALLBACK_SUBS_KEY);
  let changed = false;
  const updated = fbSubs.map((s) => {
    const match =
      (cleanSubId && s.id === cleanSubId) ||
      (cleanUserId && s.userId === cleanUserId && s.status === "active") ||
      (cleanEmail && s.userEmail.toLowerCase() === cleanEmail && s.status === "active");
    if (match) {
      changed = true;
      return { ...s, status: "cancelled" as const, updatedAt: nowIso };
    }
    return s;
  });
  if (changed) {
    await writeAppConfigArray(FALLBACK_SUBS_KEY, updated);
  }
}

export async function adminApproveManualPaymentServer(transactionId: string): Promise<{
  transaction: PaymentTransaction;
  subscription: UserSubscription;
}> {
  const tx = await findTransactionByIdServer(transactionId);
  if (!tx) {
    throw new Error("পেমেন্ট রিকোয়েস্টটি খুঁজে পাওয়া যায়নি।");
  }

  const nowIso = new Date().toISOString();
  const updatedTx: PaymentTransaction = {
    ...tx,
    status: "completed",
    statusCode: "MANUAL_APPROVED",
    statusMessage: "অ্যাডমিন কর্তৃক অনুমোদিত",
    updatedAt: nowIso,
  };

  await savePaymentTransactionServer(updatedTx);

  const subscription = await adminGrantProUserServer({
    userId: tx.userId || tx.userEmail,
    userEmail: tx.userEmail || tx.userId,
    packageId: tx.packageId,
    packageTitle: tx.packageTitle,
    amount: tx.amount,
    paymentId: tx.paymentId,
    trxId: tx.trxId || "MANUAL_APPROVED",
  });

  return { transaction: updatedTx, subscription };
}

export async function adminRejectManualPaymentServer(
  transactionId: string,
  reason?: string
): Promise<PaymentTransaction> {
  const tx = await findTransactionByIdServer(transactionId);
  if (!tx) {
    throw new Error("পেমেন্ট রিকোয়েস্টটি খুঁজে পাওয়া যায়নি।");
  }

  const nowIso = new Date().toISOString();
  const updatedTx: PaymentTransaction = {
    ...tx,
    status: "rejected",
    statusCode: "MANUAL_REJECTED",
    statusMessage: (reason || "").trim() || "অ্যাডমিন কর্তৃক বাতিলকৃত",
    updatedAt: nowIso,
  };

  await savePaymentTransactionServer(updatedTx);
  return updatedTx;
}
