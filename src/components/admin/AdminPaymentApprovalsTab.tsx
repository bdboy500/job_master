"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, CreditCard, RefreshCw, Search, X } from "lucide-react";
import {
  PaymentTransaction,
  formatSubscriptionDateBn,
  getManualPaymentMethodInfo,
} from "@/src/lib/subscriptions";
import type { AdminUser } from "@/src/components/admin/admin_helpers";

interface AdminPaymentApprovalsTabProps {
  transactions: PaymentTransaction[];
  users: AdminUser[];
  loadingPayments: boolean;
  approvalActionLoadingId: string | null;
  onRefresh: () => void;
  onApprove: (tx: PaymentTransaction) => void;
  onReject: (tx: PaymentTransaction) => void;
}

export default function AdminPaymentApprovalsTab({
  transactions,
  users,
  loadingPayments,
  approvalActionLoadingId,
  onRefresh,
  onApprove,
  onReject,
}: AdminPaymentApprovalsTabProps) {
  const [approvalFilterStatus, setApprovalFilterStatus] = useState<
    "pending" | "completed" | "rejected" | "all"
  >("pending");
  const [approvalSearchQuery, setApprovalSearchQuery] = useState<string>("");

  const filteredTxs = useMemo(() => {
    const q = approvalSearchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (approvalFilterStatus === "pending" && tx.status !== "pending")
        return false;
      if (approvalFilterStatus === "completed" && tx.status !== "completed")
        return false;
      if (
        approvalFilterStatus === "rejected" &&
        tx.status !== "rejected" &&
        tx.status !== "cancelled"
      ) {
        return false;
      }
      if (!q) return true;
      const matchedProfile = users.find(
        (u) =>
          (tx.userId && u.id === tx.userId) ||
          (tx.userEmail &&
            u.email.trim().toLowerCase() === tx.userEmail.trim().toLowerCase())
      );
      return (
        tx.userEmail.toLowerCase().includes(q) ||
        (tx.customerMsisdn || "").toLowerCase().includes(q) ||
        (tx.trxId || "").toLowerCase().includes(q) ||
        tx.packageTitle.toLowerCase().includes(q) ||
        tx.payerReference.toLowerCase().includes(q) ||
        (matchedProfile?.full_name || "").toLowerCase().includes(q)
      );
    });
  }, [transactions, users, approvalFilterStatus, approvalSearchQuery]);

  return (
    <div className="space-y-6 animate-fade-in text-left">
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 border border-blue-200/70">
              <CheckCircle2 className="w-4 h-4 stroke-[2.5px]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800">
                Approval • ম্যানুয়াল পেমেন্ট যাচাইকরণ
              </h3>
              <p className="text-[11px] font-semibold text-slate-500">
                বিকাশ, নগদ ও রকেট নাম্বার এবং ট্রানজেকশন আইডি মিলিয়ে Approve করলে ইউজার সাথে সাথে প্রো এক্সেস পাবেন
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loadingPayments}
            className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-extrabold text-[11px] rounded-xl flex items-center gap-1.5 transition-all cursor-pointer border border-blue-200/70"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingPayments ? "animate-spin" : ""}`}
            />
            <span>রিফ্রেশ</span>
          </button>
        </div>

        {/* Status Filter Pills + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              {
                id: "pending" as const,
                label: `অপেক্ষমাণ (${
                  transactions.filter((t) => t.status === "pending").length
                })`,
              },
              {
                id: "completed" as const,
                label: `অনুমোদিত (${
                  transactions.filter((t) => t.status === "completed").length
                })`,
              },
              {
                id: "rejected" as const,
                label: `বাতিল (${
                  transactions.filter(
                    (t) => t.status === "rejected" || t.status === "cancelled"
                  ).length
                })`,
              },
              { id: "all" as const, label: `সকল (${transactions.length})` },
            ].map((tabItem) => (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => setApprovalFilterStatus(tabItem.id)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer border ${
                  approvalFilterStatus === tabItem.id
                    ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tabItem.label}
              </button>
            ))}
          </div>

          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={approvalSearchQuery}
              onChange={(e) => setApprovalSearchQuery(e.target.value)}
              placeholder="নাম্বার, TrxID, ইমেইল বা প্যাকেজ..."
              className="w-full pl-8 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 outline-none"
            />
            {approvalSearchQuery && (
              <button
                type="button"
                onClick={() => setApprovalSearchQuery("")}
                className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Approval Cards */}
        {filteredTxs.length === 0 ? (
          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-2">
            <CreditCard className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-xs font-extrabold text-slate-500">
              এই তালিকায় কোনো পেমেন্ট রিকোয়েস্ট নেই।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {filteredTxs.map((tx) => {
              const methodInfo = getManualPaymentMethodInfo(tx.payerReference);
              const matchedProfile = users.find(
                (u) =>
                  (tx.userId && u.id === tx.userId) ||
                  (tx.userEmail &&
                    u.email.trim().toLowerCase() ===
                      tx.userEmail.trim().toLowerCase())
              );
              const isBusy = approvalActionLoadingId === tx.id;

              return (
                <div
                  key={tx.id}
                  className={`rounded-2xl border p-4 space-y-3 transition-all shadow-2xs ${
                    tx.status === "pending"
                      ? "bg-amber-50/40 border-amber-200/90"
                      : tx.status === "completed"
                      ? "bg-emerald-50/30 border-emerald-200/80"
                      : "bg-slate-50/80 border-slate-200/80"
                  }`}
                >
                  {/* Header: User & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-black text-slate-900 truncate">
                          {matchedProfile?.full_name ||
                            tx.userEmail ||
                            "শিক্ষার্থী"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-lg border ${methodInfo.badgeClass}`}
                        >
                          <img
                            src={methodInfo.logoPath}
                            alt={methodInfo.en}
                            className="h-3.5 w-auto object-contain"
                          />
                          <span>{methodInfo.bn}</span>
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-slate-500 truncate">
                        {tx.userEmail || tx.userId}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                        tx.status === "pending"
                          ? "bg-amber-100 text-amber-800 border-amber-200"
                          : tx.status === "completed"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                          : "bg-rose-100 text-rose-800 border-rose-200"
                      }`}
                    >
                      {tx.status === "pending"
                        ? "Pending"
                        : tx.status === "completed"
                        ? "Approved"
                        : "Rejected"}
                    </span>
                  </div>

                  {/* Key Details: Package, Amount, Sender Number, TrxID */}
                  <div className="bg-white border border-slate-200/80 rounded-xl p-3 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        প্যাকেজ:
                      </span>
                      <span className="font-black text-slate-900 text-right truncate">
                        {tx.packageTitle}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        টাকার পরিমাণ:
                      </span>
                      <span className="text-sm font-black text-[#007AFF] text-right">
                        ৳{tx.amount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                      <span className="text-[11px] font-bold text-slate-500">
                        {methodInfo.bn} নাম্বার:
                      </span>
                      <span className="font-mono font-black text-slate-900 select-all">
                        {tx.customerMsisdn || "—"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-500">
                        Transaction ID:
                      </span>
                      <span className="font-mono font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded select-all">
                        {tx.trxId || "—"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100">
                      <span>সময়:</span>
                      <span>{formatSubscriptionDateBn(tx.createdAt)}</span>
                    </div>
                  </div>

                  {/* Approve / Reject Controls */}
                  {tx.status === "pending" && (
                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onApprove(tx)}
                        className="flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-xs rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-500/20"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isBusy ? "প্রসেস হচ্ছে..." : "Approve করুন"}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => onReject(tx)}
                        className="py-2.5 px-3 bg-rose-50 hover:bg-rose-100 disabled:opacity-60 text-rose-700 border border-rose-200 font-black text-xs rounded-xl transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
