"use client";

import React, { useState } from "react";
import {
  Calendar,
  Check,
  Crown,
  RefreshCw,
  Search,
  ShieldCheck,
  Tag,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import ProVerifiedBadge from "@/src/components/ProVerifiedBadge";
import type { AdminUser } from "@/src/components/admin/admin_helpers";
import { toBanglaDigits } from "@/src/lib/exams";
import { PackageItem } from "@/src/lib/packages";
import {
  UserSubscription,
  formatSubscriptionDateBn,
  getPackageDurationDays,
} from "@/src/lib/subscriptions";

export interface ActiveProUserEntry {
  sub: UserSubscription;
  profile: AdminUser | null;
  remainingDays: number;
}

interface AdminProUsersTabProps {
  users: AdminUser[];
  packagesList: PackageItem[];
  activeProUsers: ActiveProUserEntry[];
  activeProKeySet: Set<string>;
  loadingPayments: boolean;
  proListSearchQuery: string;
  onChangeProListSearchQuery: (q: string) => void;
  selectedUserForPro: AdminUser | null;
  onSelectUserForPro: (user: AdminUser) => void;
  onClearSelectedUserForPro: () => void;
  grantProPkgId: string;
  onChangeGrantProPkgId: (pkgId: string) => void;
  grantProExpiryDate: string;
  onChangeGrantProExpiryDate: (ymd: string) => void;
  proActionLoadingKey: string | null;
  formatDateInputYMD: (input?: string | Date | number | null) => string;
  addDaysToDateYMD: (days: number, baseIso?: string | null) => string;
  onRefreshPayments: () => void;
  onGrantProSubmit: (e: React.FormEvent) => Promise<boolean>;
  onUpdateProExpiry: (
    sub: UserSubscription,
    newExpiryDateYMD: string,
    newPackageId?: string
  ) => Promise<boolean>;
  onShiftProExpiryDays: (sub: UserSubscription, deltaDays: number) => void;
  onRemoveProUser: (sub: UserSubscription, displayName?: string) => void;
}

export default function AdminProUsersTab({
  users,
  packagesList,
  activeProUsers,
  activeProKeySet,
  loadingPayments,
  proListSearchQuery,
  onChangeProListSearchQuery,
  selectedUserForPro,
  onSelectUserForPro,
  onClearSelectedUserForPro,
  grantProPkgId,
  onChangeGrantProPkgId,
  grantProExpiryDate,
  onChangeGrantProExpiryDate,
  proActionLoadingKey,
  formatDateInputYMD,
  addDaysToDateYMD,
  onRefreshPayments,
  onGrantProSubmit,
  onUpdateProExpiry,
  onShiftProExpiryDays,
  onRemoveProUser,
}: AdminProUsersTabProps) {
  const [grantProSearchQuery, setGrantProSearchQuery] = useState<string>("");
  const [editingProSubId, setEditingProSubId] = useState<string | null>(null);
  const [editProExpiryDate, setEditProExpiryDate] = useState<string>("");
  const [editProPkgId, setEditProPkgId] = useState<string>("");

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Top Card: Search Any User & Make Pro User */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0 border border-amber-200/70">
              <UserPlus className="w-4 h-4 stroke-[2.5px]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800">
                অন্যান্য ইউজার সার্চ করে প্রো ইউজার বানান
              </h3>
              <p className="text-[11px] font-semibold text-slate-400">
                নাম, ইমেইল, মোবাইল নম্বর বা স্টুডেন্ট ID দিয়ে যেকোনো ইউজার খুঁজে প্যাকেজ ও মেয়াদ সহ প্রো বানান
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefreshPayments}
            disabled={loadingPayments}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border border-emerald-200/70"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingPayments ? "animate-spin" : ""}`}
            />
            <span>ডাটা রিফ্রেশ</span>
          </button>
        </div>

        {/* User Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={grantProSearchQuery}
            onChange={(e) => setGrantProSearchQuery(e.target.value)}
            placeholder="ইউজারের নাম, ইমেইল, মোবাইল নম্বর বা স্টুডেন্ট ID লিখে সার্চ করুন..."
            className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all"
          />
          {grantProSearchQuery && (
            <button
              type="button"
              onClick={() => setGrantProSearchQuery("")}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Matching Search Results */}
        {grantProSearchQuery.trim() !== "" &&
          (() => {
            const q = grantProSearchQuery.toLowerCase().trim();
            const matches = users.filter(
              (u) =>
                u.email.toLowerCase().includes(q) ||
                (u.full_name && u.full_name.toLowerCase().includes(q)) ||
                (u.phone_number && u.phone_number.includes(q)) ||
                (u.student_id && u.student_id.toLowerCase().includes(q)) ||
                u.id.toLowerCase().includes(q)
            );

            if (matches.length === 0) {
              return (
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-5 text-center text-xs font-bold text-slate-400">
                  কোনো নিবন্ধিত ইউজার খুঁজে পাওয়া যায়নি।
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                {matches.slice(0, 12).map((u) => {
                  const alreadyPro =
                    activeProKeySet.has(u.id.trim()) ||
                    activeProKeySet.has(u.email.trim().toLowerCase());
                  const isSelected = selectedUserForPro?.id === u.id;

                  return (
                    <div
                      key={u.id}
                      className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                        isSelected
                          ? "bg-emerald-50/70 border-emerald-400 ring-2 ring-emerald-500/20"
                          : "bg-slate-50/80 border-slate-200/80 hover:bg-white"
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-black text-slate-800 truncate">
                            {u.full_name || "অজ্ঞাত শিক্ষার্থী"}
                          </span>
                          {alreadyPro && <ProVerifiedBadge size="xs" />}
                          <span className="text-[10px] font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-600">
                            {u.student_id || `JM-${u.id.substring(0, 6)}`}
                          </span>
                          {alreadyPro && (
                            <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded border border-emerald-200">
                              ইতিমধ্যে প্রো
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-semibold text-slate-500 truncate">
                          {u.email}
                        </p>
                        {u.phone_number && u.phone_number !== "—" && (
                          <p className="text-[10px] font-semibold text-slate-400">
                            মোবাইল: {u.phone_number}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectUserForPro(u)}
                        className={`shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer active:scale-95 flex items-center gap-1 ${
                          alreadyPro
                            ? "bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
                        }`}
                      >
                        <Crown className="w-3 h-3" />
                        <span>
                          {alreadyPro ? "প্যাকেজ পরিবর্তন" : "প্রো বানান"}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })()}

        {/* Grant Pro Configuration Form for Selected User */}
        {selectedUserForPro && (
          <form
            onSubmit={async (e) => {
              const ok = await onGrantProSubmit(e);
              if (ok) {
                setGrantProSearchQuery("");
              }
            }}
            className="bg-gradient-to-br from-emerald-50/90 to-teal-50/70 border border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4 animate-fade-in"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-0.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  <Crown className="w-3 h-3" /> নির্বাচিত ইউজার
                </span>
                <h4 className="text-sm font-black text-slate-900">
                  {selectedUserForPro.full_name || "শিক্ষার্থী"}{" "}
                  <span className="text-xs font-mono font-bold text-slate-500">
                    ({selectedUserForPro.student_id})
                  </span>
                </h4>
                <p className="text-[11px] font-semibold text-slate-600">
                  {selectedUserForPro.email}
                </p>
              </div>
              <button
                type="button"
                onClick={onClearSelectedUserForPro}
                className="p-1.5 rounded-lg bg-white/80 hover:bg-white text-slate-500 cursor-pointer border border-emerald-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-600 block">
                  প্যাকেজ নির্বাচন করুন
                </label>
                <select
                  value={grantProPkgId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    onChangeGrantProPkgId(nextId);
                    const matchedPkg = packagesList.find((p) => p.id === nextId);
                    if (matchedPkg) {
                      onChangeGrantProExpiryDate(
                        addDaysToDateYMD(getPackageDurationDays(matchedPkg))
                      );
                    }
                  }}
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  {packagesList.map((pkg) => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.title} ({pkg.price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-600 block">
                  লাস্ট মেয়াদ তারিখ (Expiry Date)
                </label>
                <input
                  type="date"
                  value={grantProExpiryDate}
                  onChange={(e) => onChangeGrantProExpiryDate(e.target.value)}
                  required
                  className="w-full bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Quick Duration Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-extrabold text-slate-500 mr-1">
                দ্রুত মেয়াদ সেট:
              </span>
              {[
                { label: "৭ দিন", days: 7 },
                { label: "১৫ দিন", days: 15 },
                { label: "১ মাস", days: 30 },
                { label: "৩ মাস", days: 90 },
                { label: "৬ মাস", days: 180 },
                { label: "১ বছর", days: 365 },
              ].map((preset) => (
                <button
                  key={preset.days}
                  type="button"
                  onClick={() =>
                    onChangeGrantProExpiryDate(addDaysToDateYMD(preset.days))
                  }
                  className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-[10px] font-black transition-all cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClearSelectedUserForPro}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs rounded-xl border border-slate-200 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={
                  proActionLoadingKey === `grant_${selectedUserForPro.id}`
                }
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-sm transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {proActionLoadingKey === `grant_${selectedUserForPro.id}`
                    ? "অ্যাক্টিভ হচ্ছে..."
                    : "প্রো ইউজার হিসেবে অ্যাক্টিভ করুন"}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Bottom Card: Active Pro Users List & Controls */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 border border-emerald-200/80">
              <Crown className="w-4 h-4 stroke-[2.5px]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800">
                বর্তমান প্রো ইউজার তালিকা ({activeProUsers.length} জন)
              </h3>
              <p className="text-[11px] font-semibold text-slate-400">
                কেনা প্যাকেজ, লাস্ট মেয়াদ দেখুন এবং এখান থেকেই মেয়াদ বাড়ান/কমান বা প্রো থেকে সরান
              </p>
            </div>
          </div>

          {/* Filter Active Pro Users */}
          <div className="relative sm:w-72">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={proListSearchQuery}
              onChange={(e) => onChangeProListSearchQuery(e.target.value)}
              placeholder="প্রো ইউজার খুঁজুন (নাম, ইমেইল, প্যাকেজ)..."
              className="w-full pl-8 pr-7 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 outline-none"
            />
            {proListSearchQuery && (
              <button
                type="button"
                onClick={() => onChangeProListSearchQuery("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {(() => {
          const q = proListSearchQuery.toLowerCase().trim();
          const filteredPro = activeProUsers.filter(({ sub, profile }) => {
            if (!q) return true;
            return (
              sub.userEmail.toLowerCase().includes(q) ||
              sub.packageTitle.toLowerCase().includes(q) ||
              sub.userId.toLowerCase().includes(q) ||
              (profile?.full_name &&
                profile.full_name.toLowerCase().includes(q)) ||
              (profile?.student_id &&
                profile.student_id.toLowerCase().includes(q)) ||
              (profile?.phone_number && profile.phone_number.includes(q))
            );
          });

          if (filteredPro.length === 0) {
            return (
              <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-2">
                <Crown className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs font-extrabold text-slate-500">
                  {activeProUsers.length === 0
                    ? "বর্তমানে কোনো অ্যাক্টিভ প্রো ইউজার নেই।"
                    : "আপনার সার্চের সাথে কোনো প্রো ইউজার মেলেনি।"}
                </p>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
              {filteredPro.map(({ sub, profile, remainingDays }) => {
                const isEditingThis = editingProSubId === sub.id;
                const isBusy =
                  proActionLoadingKey === `edit_${sub.id}` ||
                  proActionLoadingKey === `remove_${sub.id}`;

                return (
                  <div
                    key={sub.id}
                    className="bg-slate-50/70 border border-emerald-200/80 rounded-2xl p-4 space-y-3 hover:bg-white transition-all shadow-2xs"
                  >
                    {/* Top Row: User Info + Remaining Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-black text-slate-900 truncate">
                            {profile?.full_name ||
                              sub.userEmail ||
                              "প্রো শিক্ষার্থী"}
                          </span>
                          <ProVerifiedBadge size="sm" />
                          {profile?.student_id && (
                            <span className="text-[10px] font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-600">
                              {profile.student_id}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-semibold text-slate-500 truncate">
                          {sub.userEmail || sub.userId}
                          {profile?.phone_number && profile.phone_number !== "—"
                            ? ` • ${profile.phone_number}`
                            : ""}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 text-[10px] font-black px-2.5 py-1 rounded-full border ${
                          remainingDays <= 3
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-100 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        বাকি: {toBanglaDigits(remainingDays)} দিন
                      </span>
                    </div>

                    {/* Package & Expiry Summary Box */}
                    <div className="bg-white border border-slate-200/70 rounded-xl p-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                          <Tag className="w-3.5 h-3.5 text-[#129AE8]" />
                          প্যাকেজ:
                        </span>
                        <span className="font-black text-slate-800 text-right truncate">
                          {sub.packageTitle}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                          লাস্ট মেয়াদ:
                        </span>
                        <span className="font-black text-emerald-700 text-right">
                          {formatSubscriptionDateBn(sub.expiresAt)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 font-semibold pt-0.5 border-t border-slate-100">
                        <span>
                          শুরু: {formatSubscriptionDateBn(sub.startsAt)}
                        </span>
                        <span>
                          {sub.trxId === "ADMIN_GRANTED"
                            ? "Admin Granted"
                            : `৳${sub.amount} • ${sub.trxId || "Paid"}`}
                        </span>
                      </div>
                    </div>

                    {/* Inline Custom Date & Package Editor */}
                    {isEditingThis ? (
                      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 space-y-2.5 animate-fade-in">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-600 block">
                              নতুন মেয়াদ তারিখ
                            </label>
                            <input
                              type="date"
                              value={editProExpiryDate}
                              onChange={(e) =>
                                setEditProExpiryDate(e.target.value)
                              }
                              className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-black text-slate-600 block">
                              প্যাকেজ (ঐচ্ছিক)
                            </label>
                            <select
                              value={editProPkgId}
                              onChange={(e) => setEditProPkgId(e.target.value)}
                              className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                            >
                              {packagesList.map((pkg) => (
                                <option key={pkg.id} value={pkg.id}>
                                  {pkg.title}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProSubId(null)}
                            className="px-3 py-1.5 bg-white text-slate-600 font-bold text-[11px] rounded-lg border border-slate-200 cursor-pointer"
                          >
                            বাতিল
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={async () => {
                              const ok = await onUpdateProExpiry(
                                sub,
                                editProExpiryDate,
                                editProPkgId
                              );
                              if (ok) {
                                setEditingProSubId(null);
                              }
                            }}
                            className="px-3.5 py-1.5 bg-[#007AFF] hover:bg-blue-600 text-white font-black text-[11px] rounded-lg cursor-pointer flex items-center gap-1 disabled:opacity-60"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>সেভ করুন</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Quick Actions Bar: -7d / +7d / +30d / Edit Date / Remove Pro */
                      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onShiftProExpiryDays(sub, -7)}
                            className="px-2 py-1.5 bg-white hover:bg-amber-50 text-amber-700 border border-amber-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                            title="মেয়াদ ৭ দিন কমান"
                          >
                            -৭ দিন
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onShiftProExpiryDays(sub, 7)}
                            className="px-2 py-1.5 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                            title="মেয়াদ ৭ দিন বাড়ান"
                          >
                            +৭ দিন
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => onShiftProExpiryDays(sub, 30)}
                            className="px-2 py-1.5 bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                            title="মেয়াদ ৩০ দিন বাড়ান"
                          >
                            +৩০ দিন
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => {
                              setEditingProSubId(sub.id);
                              setEditProExpiryDate(
                                formatDateInputYMD(sub.expiresAt)
                              );
                              setEditProPkgId(
                                sub.packageId ||
                                  packagesList[0]?.id ||
                                  "pkg-1m"
                              );
                            }}
                            className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] border border-blue-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 disabled:opacity-50"
                          >
                            <Calendar className="w-3 h-3" />
                            <span>মেয়াদ এডিট</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            onRemoveProUser(sub, profile?.full_name)
                          }
                          className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 rounded-lg text-[10px] font-black transition-all cursor-pointer flex items-center gap-1 active:scale-95 disabled:opacity-50"
                        >
                          <UserX className="w-3 h-3" />
                          <span>প্রো থেকে সরান</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
