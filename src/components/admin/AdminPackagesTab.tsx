"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Database,
  Pencil,
  RefreshCw,
  Tag,
  Trash2,
} from "lucide-react";
import {
  PackageItem,
  deletePackageFromDb,
  savePackageToDb,
  syncAllPackagesToSupabase,
} from "@/src/lib/packages";
import {
  PaymentTransaction,
  SUBSCRIPTIONS_SUPABASE_SQL,
  UserSubscription,
  formatSubscriptionDateBn,
  getManualPaymentMethodInfo,
} from "@/src/lib/subscriptions";

interface AdminPackagesTabProps {
  packagesList: PackageItem[];
  onSetPackagesList: React.Dispatch<React.SetStateAction<PackageItem[]>>;
  adminTransactions: PaymentTransaction[];
  adminSubscriptions: UserSubscription[];
  pendingApprovalCount: number;
  activeProUsersCount: number;
  loadingPayments: boolean;
  onRefreshPayments: () => void;
  onOpenApprovalTab: () => void;
  onRequestDeleteConfirmation: (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => void;
  onNotify: (type: "success" | "error" | "info", msg: string) => void;
}

export default function AdminPackagesTab({
  packagesList,
  onSetPackagesList,
  adminTransactions,
  adminSubscriptions,
  pendingApprovalCount,
  activeProUsersCount,
  loadingPayments,
  onRefreshPayments,
  onOpenApprovalTab,
  onRequestDeleteConfirmation,
  onNotify,
}: AdminPackagesTabProps) {
  const [pkgFormTitle, setPkgFormTitle] = useState("");
  const [pkgFormDesc, setPkgFormDesc] = useState("");
  const [pkgFormPrice, setPkgFormPrice] = useState("");
  const [pkgFormOldPrice, setPkgFormOldPrice] = useState("");
  const [pkgFormBadgePreset, setPkgFormBadgePreset] = useState<
    "none" | "POPULAR" | "BEST VALUE" | "NEW" | "BASIC" | "custom"
  >("none");
  const [pkgFormBadgeCustom, setPkgFormBadgeCustom] = useState("");
  const [pkgFormCategory, setPkgFormCategory] = useState<"all" | "course">("all");
  const [pkgFormOrder, setPkgFormOrder] = useState<number>(() => packagesList.length + 1);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [showPaymentsSqlBox, setShowPaymentsSqlBox] = useState<boolean>(false);

  useEffect(() => {
    if (!editingPkgId) {
      setPkgFormOrder(packagesList.length + 1);
    }
  }, [packagesList.length, editingPkgId]);

  const handleCancelPkgEdit = () => {
    setEditingPkgId(null);
    setPkgFormTitle("");
    setPkgFormDesc("");
    setPkgFormPrice("");
    setPkgFormOldPrice("");
    setPkgFormBadgePreset("none");
    setPkgFormBadgeCustom("");
    setPkgFormCategory("all");
    setPkgFormOrder(packagesList.length + 1);
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgFormTitle.trim() || !pkgFormPrice.trim()) {
      onNotify("error", "প্যাকেজের শিরোনাম এবং মূল্য পূরণ করা বাধ্যতামূলক।");
      return;
    }

    let badgeVal: string | null = null;
    if (pkgFormBadgePreset === "custom") {
      badgeVal = pkgFormBadgeCustom.trim() || null;
    } else if (pkgFormBadgePreset !== "none") {
      badgeVal = pkgFormBadgePreset;
    }

    let bgVal = "bg-white";
    let borderVal = "border-slate-200/80";
    if (badgeVal === "POPULAR") {
      bgVal = "bg-gradient-to-b from-white to-amber-50/20";
      borderVal = "border-amber-200/80";
    } else if (badgeVal === "BEST VALUE") {
      bgVal = "bg-gradient-to-b from-white to-blue-50/20";
      borderVal = "border-blue-200/80";
    } else if (badgeVal === "NEW") {
      bgVal = "bg-gradient-to-b from-white to-indigo-50/20";
      borderVal = "border-indigo-200/80";
    }

    const pkgToSave: PackageItem = {
      id: editingPkgId || `pkg_${Date.now()}`,
      title: pkgFormTitle.trim(),
      desc: pkgFormDesc.trim(),
      price: pkgFormPrice.trim(),
      oldPrice: pkgFormOldPrice.trim() || null,
      badge: badgeVal,
      category: pkgFormCategory,
      bg: bgVal,
      border: borderVal,
      order: Number(pkgFormOrder) || packagesList.length + 1,
      active: true,
      createdAt: new Date().toISOString(),
    };

    const updated = await savePackageToDb(pkgToSave);
    onSetPackagesList(updated);
    onNotify(
      "success",
      editingPkgId
        ? "প্যাকেজ আপডেট ও সার্ভারে সিঙ্ক করা হয়েছে!"
        : "নতুন প্যাকেজ যুক্ত ও সার্ভারে সিঙ্ক করা হয়েছে!"
    );

    handleCancelPkgEdit();
  };

  const handleSyncPackagesToSupabase = async () => {
    onNotify("success", "সার্ভারে সিঙ্ক করা হচ্ছে...");
    const res = await syncAllPackagesToSupabase(packagesList);
    if (res.success) {
      onNotify("success", "✅ " + res.message);
    } else {
      onNotify("error", "⚠️ সিঙ্ক এরর: " + res.message);
    }
  };

  const handleStartEditPackage = (pkg: PackageItem) => {
    setEditingPkgId(pkg.id);
    setPkgFormTitle(pkg.title);
    setPkgFormDesc(pkg.desc);
    setPkgFormPrice(pkg.price);
    setPkgFormOldPrice(pkg.oldPrice || "");
    if (!pkg.badge) {
      setPkgFormBadgePreset("none");
      setPkgFormBadgeCustom("");
    } else if (["POPULAR", "BEST VALUE", "NEW", "BASIC"].includes(pkg.badge)) {
      setPkgFormBadgePreset(pkg.badge as any);
      setPkgFormBadgeCustom("");
    } else {
      setPkgFormBadgePreset("custom");
      setPkgFormBadgeCustom(pkg.badge);
    }
    setPkgFormCategory(pkg.category || "all");
    setPkgFormOrder(pkg.order || 1);
  };

  const handleDeletePackage = (id: string, title: string) => {
    onRequestDeleteConfirmation({
      title: "প্যাকেজ ডিলেট সতর্কবার্তা",
      itemName: title,
      message: `আপনি কি নিশ্চিত যে "${title}" প্যাকেজটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updated = await deletePackageFromDb(id);
        onSetPackagesList(updated);
        onNotify("success", "প্যাকেজ সফলভাবে ডিলিট করা হয়েছে।");
        if (editingPkgId === id) {
          handleCancelPkgEdit();
        }
      },
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-left">
      {/* Left Column: Add/Edit Package Form */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-50 text-[#007AFF] rounded-xl flex items-center justify-center shrink-0">
                <Tag className="w-4 h-4 stroke-[2.5px]" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                  {editingPkgId ? "প্যাকেজ এডিট করুন" : "নতুন প্যাকেজ যোগ করুন"}
                </h3>
                <p className="text-[10px] text-slate-400 font-bold">
                  {editingPkgId
                    ? "প্যাকেজের তথ্য সংশোধন করুন"
                    : "অ্যাপে প্রদর্শনের জন্য প্যাকেজ এড করুন"}
                </p>
              </div>
            </div>
            {editingPkgId && (
              <button
                onClick={handleCancelPkgEdit}
                className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                বাতিল
              </button>
            )}
          </div>

          <form onSubmit={handleSavePackage} className="space-y-3.5">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                প্যাকেজ শিরোনাম (Title) *
              </label>
              <input
                type="text"
                placeholder="যেমন: ৬ মাসের ফুল অ্যাপ এক্সেস 🌟"
                value={pkgFormTitle}
                onChange={(e) => setPkgFormTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                বিস্তারিত বিবরণ (Description)
              </label>
              <textarea
                rows={2}
                placeholder="যেমন: ১৮০ দিনের জন্য সকল ফিচারের ফুল এক্সেস..."
                value={pkgFormDesc}
                onChange={(e) => setPkgFormDesc(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] focus:ring-2 focus:ring-[#007AFF]/20 rounded-2xl px-4 py-2.5 text-xs font-medium focus:outline-none transition-all text-slate-800 resize-none"
              />
            </div>

            {/* Category & Order */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  ক্যাটাগরি
                </label>
                <select
                  value={pkgFormCategory}
                  onChange={(e) =>
                    setPkgFormCategory(e.target.value as "all" | "course")
                  }
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3 py-2.5 text-xs font-bold focus:outline-none text-slate-800 cursor-pointer"
                >
                  <option value="all">ফুল অ্যাপ এক্সেস</option>
                  <option value="course">কোর্সভিত্তিক</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  ক্রম (Order)
                </label>
                <input
                  type="number"
                  value={pkgFormOrder}
                  onChange={(e) =>
                    setPkgFormOrder(parseInt(e.target.value) || 1)
                  }
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2.5 text-xs font-bold focus:outline-none text-slate-800"
                  min={1}
                />
              </div>
            </div>

            {/* Price & Old Price */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  মূল্য (Price) *
                </label>
                <input
                  type="text"
                  placeholder="যেমন: ৳৪৯৯"
                  value={pkgFormPrice}
                  onChange={(e) => setPkgFormPrice(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2.5 text-xs font-bold focus:outline-none text-slate-800"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  পূর্বের মূল্য (Old Price)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: ৳৬৯৯ (ঐচ্ছিক)"
                  value={pkgFormOldPrice}
                  onChange={(e) => setPkgFormOldPrice(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2.5 text-xs font-bold focus:outline-none text-slate-800"
                />
              </div>
            </div>

            {/* Badge Selection */}
            <div className="space-y-2 pt-1 border-t border-slate-100">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                ব্যাজ লেবেল (Badge Option)
              </label>
              <select
                value={pkgFormBadgePreset}
                onChange={(e) => setPkgFormBadgePreset(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#007AFF] rounded-2xl px-3 py-2.5 text-xs font-bold focus:outline-none text-slate-800 cursor-pointer"
              >
                <option value="none">কোনো ব্যাজ নেই (None)</option>
                <option value="POPULAR">POPULAR (পপুলার)</option>
                <option value="BEST VALUE">BEST VALUE (সেরা মান)</option>
                <option value="NEW">NEW (নতুন)</option>
                <option value="BASIC">BASIC (বেসিক)</option>
                <option value="custom">
                  ✍️ নিজ থেকে কাস্টম ব্যাজ নাম লিখুন
                </option>
              </select>

              {pkgFormBadgePreset === "custom" && (
                <input
                  type="text"
                  placeholder="কাস্টম ব্যাজ টেক্সট (যেমন: SPECIAL OFFER)"
                  value={pkgFormBadgeCustom}
                  onChange={(e) => setPkgFormBadgeCustom(e.target.value)}
                  className="w-full bg-amber-50/50 border border-amber-200 focus:border-[#007AFF] rounded-2xl px-3.5 py-2 text-xs font-extrabold text-amber-900 placeholder:text-amber-400"
                />
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-3 flex items-center gap-2">
              {editingPkgId && (
                <button
                  type="button"
                  onClick={handleCancelPkgEdit}
                  className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl transition-all cursor-pointer"
                >
                  বাতিল
                </button>
              )}
              <button
                type="submit"
                className="flex-1 py-3 bg-[#007AFF] hover:bg-blue-600 text-white font-extrabold text-xs sm:text-sm rounded-2xl transition-all shadow-md shadow-blue-500/20 active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.5px]" />
                <span>
                  {editingPkgId ? "প্যাকেজ আপডেট করুন" : "প্যাকেজ সেভ করুন"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right Column: Packages List */}
      <div className="lg:col-span-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-100 rounded-2xl p-4 shadow-xs">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#007AFF]" />
            <h3 className="font-extrabold text-sm text-slate-800">
              বিদ্যমান প্যাকেজসমূহ ({packagesList.length} টি)
            </h3>
          </div>
          <button
            type="button"
            onClick={handleSyncPackagesToSupabase}
            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            title="সকল প্যাকেজ Supabase লাইভ ডেটাবেসে আপলোড করুন"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Supabase এ সিঙ্ক করুন</span>
          </button>
        </div>

        <div className="space-y-3">
          {packagesList.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 font-semibold text-xs">
              কোনো প্যাকেজ পাওয়া যায়নি। বামপাশের ফর্ম থেকে নতুন প্যাকেজ যোগ করুন।
            </div>
          ) : (
            packagesList.map((pkg) => (
              <div
                key={pkg.id}
                className={`bg-white border ${
                  editingPkgId === pkg.id
                    ? "border-[#007AFF] ring-2 ring-[#007AFF]/10"
                    : "border-slate-100"
                } rounded-2xl p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                        #{pkg.order || 0}
                      </span>
                      <span
                        className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                          pkg.category === "course"
                            ? "bg-purple-100 text-purple-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {pkg.category === "course"
                          ? "কোর্সভিত্তিক"
                          : "ফুল অ্যাপ এক্সেস"}
                      </span>
                      {pkg.badge && (
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200/80">
                          {pkg.badge}
                        </span>
                      )}
                    </div>
                    <h4 className="font-extrabold text-sm text-slate-900 leading-snug">
                      {pkg.title}
                    </h4>
                    <p className="text-xs font-medium text-slate-500 leading-relaxed">
                      {pkg.desc}
                    </p>
                  </div>

                  <div className="shrink-0 text-right space-y-1">
                    <div className="text-base font-black text-[#007AFF]">
                      {pkg.price}
                    </div>
                    {pkg.oldPrice && (
                      <div className="text-xs font-bold text-slate-400 line-through">
                        {pkg.oldPrice}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-400">
                    ID: {pkg.id}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleStartEditPackage(pkg)}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>এডিট</span>
                    </button>
                    <button
                      onClick={() => handleDeletePackage(pkg.id, pkg.title)}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ডিলেট</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Full-width Bottom Panel: Manual Payments & Subscriptions Log + Supabase SQL */}
      <div className="lg:col-span-12 space-y-4">
        <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4 stroke-[2.5px]" />
              </div>
              <div>
                <h3 className="font-extrabold text-sm text-slate-800">
                  পেমেন্ট রিকোয়েস্ট (bKash • Nagad • Rocket) ও সাবস্ক্রিপশন লগ
                </h3>
                <p className="text-[11px] font-bold text-slate-500">
                  অপেক্ষমাণ Approval: {pendingApprovalCount} টি{" • "}মোট অ্যাক্টিভ সাবস্ক্রিপশন: {activeProUsersCount} জন
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {pendingApprovalCount > 0 && (
                <button
                  type="button"
                  onClick={onOpenApprovalTab}
                  className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Approval প্যানেল ({pendingApprovalCount})</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowPaymentsSqlBox((v) => !v)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Database className="w-3.5 h-3.5" />
                <span>
                  {showPaymentsSqlBox ? "SQL লুকান" : "Supabase SQL দেখুন"}
                </span>
              </button>
              <button
                type="button"
                onClick={onRefreshPayments}
                disabled={loadingPayments}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    loadingPayments ? "animate-spin" : ""
                  }`}
                />
                <span>রিফ্রেশ</span>
              </button>
            </div>
          </div>

          {showPaymentsSqlBox && (
            <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-emerald-400">
                  নিরাপদ Non-Destructive SQL (আগের কোনো ডাটা ডিলিট হবে না)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(SUBSCRIPTIONS_SUPABASE_SQL);
                    onNotify("success", "SQL কপি করা হয়েছে!");
                  }}
                  className="px-2.5 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>কপি SQL</span>
                </button>
              </div>
              <pre className="text-[10px] font-mono overflow-x-auto max-h-56 text-slate-300 leading-relaxed">
                {SUBSCRIPTIONS_SUPABASE_SQL}
              </pre>
            </div>
          )}

          {/* Transactions Table / List */}
          <div className="space-y-2">
            <h4 className="text-xs font-black text-slate-700">
              সাম্প্রতিক পেমেন্ট ট্রানজেকশন ({adminTransactions.length} টি)
            </h4>
            {adminTransactions.length === 0 ? (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-center text-xs font-semibold text-slate-400">
                এখনো কোনো পেমেন্ট ট্রানজেকশন রেকর্ড পাওয়া যায়নি।
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {adminTransactions.map((tx) => {
                  const methodInfo = getManualPaymentMethodInfo(
                    tx.payerReference
                  );
                  return (
                    <div
                      key={tx.id}
                      className="bg-slate-50/70 border border-slate-200/70 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-slate-800">
                            {tx.packageTitle}
                          </span>
                          <span
                            className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${methodInfo.badgeClass}`}
                          >
                            {methodInfo.bn}
                          </span>
                          <span
                            className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                              tx.status === "completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : tx.status === "pending"
                                ? "bg-amber-100 text-amber-800"
                                : tx.status === "refunded"
                                ? "bg-slate-200 text-slate-700"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>
                        <p className="text-[11px] font-semibold text-slate-600 truncate">
                          ইমেইল: {tx.userEmail} • পরিমাণ: ৳{tx.amount}
                          {tx.customerMsisdn ? ` • নম্বর: ${tx.customerMsisdn}` : ""}
                        </p>
                        <p className="text-[10px] font-mono text-slate-500 truncate">
                          {tx.trxId
                            ? `TrxID: ${tx.trxId}`
                            : `PayID: ${tx.paymentId}`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Subscribers Summary */}
          {adminSubscriptions.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <h4 className="text-xs font-black text-slate-700">
                ইউজার সাবস্ক্রিপশন ও অ্যাড-ফ্রি স্ট্যাটাস (
                {adminSubscriptions.length} টি)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                {adminSubscriptions.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-emerald-50/50 border border-emerald-200/70 rounded-xl p-3 text-[11px] space-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-slate-800 truncate">
                        {sub.userEmail}
                      </span>
                      <span
                        className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                          sub.status === "active"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>
                    <p className="font-bold text-slate-600 truncate">
                      {sub.packageTitle}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      মেয়াদ শেষ: {formatSubscriptionDateBn(sub.expiresAt)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
