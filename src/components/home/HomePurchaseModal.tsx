"use client";

import React from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Share2,
  ShieldCheck,
  Tag,
  X,
} from "lucide-react";
import { quizAudio } from "@/src/lib/audio";
import {
  getManualPaymentMethodInfo,
  isValidRegisteredEmail,
  MANUAL_PAYMENT_TARGET_NUMBER_DISPLAY,
  type ManualPaymentMethod,
} from "@/src/lib/subscriptions";
import type { PackageItem } from "@/src/lib/packages";

interface HomePurchaseModalProps {
  selectedPurchasePkg: PackageItem | null;
  selectedManualMethod: ManualPaymentMethod | null;
  setSelectedManualMethod: (method: ManualPaymentMethod | null) => void;
  manualPaymentError: string;
  setManualPaymentError: (err: string) => void;
  manualPaymentSuccessMsg: string;
  manualSenderNumber: string;
  setManualSenderNumber: (num: string) => void;
  copiedManualNumber: boolean;
  isSubmittingManualPayment: boolean;
  isLoggedIn: boolean;
  currentUser: { email?: string | null } | null;
  soundEnabled: boolean;
  closePackagePurchaseModal: () => void;
  handleShareLink: (payload: { view: string; id?: string; title: string; text: string }) => void;
  handleRequireEmailAuthForPackage: (pkg: PackageItem, mode: "signin" | "signup") => void;
  handleSubmitManualPayment: (e: React.FormEvent, pkg: PackageItem) => void;
  handleCopyManualTargetNumber: () => void;
}

export default function HomePurchaseModal({
  selectedPurchasePkg,
  selectedManualMethod,
  setSelectedManualMethod,
  manualPaymentError,
  setManualPaymentError,
  manualPaymentSuccessMsg,
  manualSenderNumber,
  setManualSenderNumber,
  copiedManualNumber,
  isSubmittingManualPayment,
  isLoggedIn,
  currentUser,
  soundEnabled,
  closePackagePurchaseModal,
  handleShareLink,
  handleRequireEmailAuthForPackage,
  handleSubmitManualPayment,
  handleCopyManualTargetNumber,
}: HomePurchaseModalProps) {
  if (!selectedPurchasePkg) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-[1.75rem] sm:rounded-[2rem] p-4 sm:p-6 max-w-[96vw] sm:max-w-md w-full text-center shadow-2xl space-y-3.5 border border-slate-100 relative max-h-[92vh] overflow-y-auto my-auto">
        <div className="absolute top-4 right-4 flex items-center gap-1.5">
          <button
            onClick={() => {
              handleShareLink({
                view: "package",
                id: selectedPurchasePkg.id,
                title: `JobMaster - ${selectedPurchasePkg.title}`,
                text: `JobMaster এর ${selectedPurchasePkg.title} প্যাকেজ সাবস্ক্রাইব করে সকল পরীক্ষার আনলিমিটেড ও অ্যাড-ফ্রি এক্সেস পান!`,
              });
            }}
            className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-blue-50 border border-slate-200 hover:text-[#007AFF] text-slate-600 transition-all active:scale-95 cursor-pointer flex items-center gap-1 text-[11px] font-black"
            title="শেয়ার করুন"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>
          <button
            onClick={closePackagePurchaseModal}
            className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all active:scale-95 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-12 h-12 bg-blue-50 text-[#007AFF] rounded-2xl flex items-center justify-center mx-auto shadow-2xs">
          <Tag className="w-6 h-6" />
        </div>

        <div className="space-y-1">
          <h3 className="font-extrabold text-base text-[#1D1D1F] leading-snug">
            {selectedPurchasePkg.title}
          </h3>
          <div className="flex items-center justify-center gap-2 pt-0.5">
            <span className="text-xl font-black text-[#007AFF]">{selectedPurchasePkg.price}</span>
            {selectedPurchasePkg.oldPrice && (
              <span className="text-xs text-slate-400 font-bold line-through">
                {selectedPurchasePkg.oldPrice}
              </span>
            )}
          </div>
          {!selectedManualMethod && (
            <p className="text-xs text-slate-500 font-light leading-relaxed pt-0.5">
              {selectedPurchasePkg.desc}
            </p>
          )}
        </div>

        {/* Ad-Free Subscription Guarantee */}
        {!selectedManualMethod && (
          <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-2.5 text-left flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <p className="text-[11px] font-bold text-emerald-900 leading-snug">
              এই প্যাকেজটি কিনলে মেয়াদকালীন সময়ে অ্যাপে কোনো অ্যাড দেখানো হবে না (১০০% Ad-Free)।
            </p>
          </div>
        )}

        {/* Mandatory Email Registration Gate */}
        {!isLoggedIn || !isValidRegisteredEmail(currentUser?.email) ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-left space-y-2.5">
            <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs">
              <Mail className="w-4 h-4 shrink-0" />
              <span>ইমেইল রেজিস্ট্রেশন প্রয়োজন</span>
            </div>
            <p className="text-[11px] text-slate-700 leading-relaxed font-medium">
              প্যাকেজ কিনতে অবশ্যই ইউজারকে ইমেইল দিয়ে রেজিস্ট্রেশন ও লগইন করতে হবে, যাতে আপনার সাবস্ক্রিপশন ও অ্যাড-ফ্রি সুবিধা স্থায়ীভাবে সংরক্ষিত থাকে।
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleRequireEmailAuthForPackage(selectedPurchasePkg, "signup")}
                className="flex-1 py-2.5 px-3 bg-[#007AFF] hover:bg-blue-600 text-white font-extrabold text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
              >
                ইমেইল দিয়ে রেজিস্টার করুন
              </button>
              <button
                type="button"
                onClick={() => handleRequireEmailAuthForPackage(selectedPurchasePkg, "signin")}
                className="flex-1 py-2.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-extrabold text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
              >
                লগইন করুন
              </button>
            </div>
          </div>
        ) : manualPaymentSuccessMsg ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-center space-y-2.5 animate-fade-in">
            <div className="w-11 h-11 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-black text-emerald-900">পেমেন্ট রিকোয়েস্ট জমা হয়েছে!</h4>
            <p className="text-xs font-semibold text-emerald-800 leading-relaxed">
              {manualPaymentSuccessMsg}
            </p>
            <button
              type="button"
              onClick={closePackagePurchaseModal}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl transition-all active:scale-95 cursor-pointer"
            >
              ঠিক আছে
            </button>
          </div>
        ) : !selectedManualMethod ? (
          <div className="space-y-3">
            <div className="text-left space-y-2">
              <p className="text-xs font-black text-slate-800 text-center">
                পেমেন্ট করার জন্য যেকোনো একটি মাধ্যম বেছে নিন:
              </p>
              <div className="space-y-2.5">
                {/* Row 1: bKash (Full Width) */}
                {(() => {
                  const info = getManualPaymentMethodInfo("bkash");
                  return (
                    <button
                      type="button"
                      aria-label={info.bn}
                      onClick={() => {
                        setManualPaymentError("");
                        setSelectedManualMethod("bkash");
                        if (soundEnabled) quizAudio.playClick();
                      }}
                      className="w-full bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#007AFF] rounded-2xl py-3.5 px-4 flex items-center justify-center shadow-2xs hover:shadow-sm active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <div className="h-12 sm:h-14 w-full flex items-center justify-center overflow-hidden">
                        <img
                          src={info.logoPath}
                          alt={info.en}
                          className="h-12 sm:h-14 w-auto object-contain scale-[2.1]"
                        />
                      </div>
                    </button>
                  );
                })()}

                {/* Row 2: Nagad & Rocket Side by Side */}
                <div className="grid grid-cols-2 gap-2.5">
                  {(["nagad", "rocket"] as ManualPaymentMethod[]).map((methodKey) => {
                    const info = getManualPaymentMethodInfo(methodKey);
                    const scaleClass = methodKey === "nagad" ? "scale-[2.2]" : "scale-[1.55]";
                    return (
                      <button
                        key={methodKey}
                        type="button"
                        aria-label={info.bn}
                        onClick={() => {
                          setManualPaymentError("");
                          setSelectedManualMethod(methodKey);
                          if (soundEnabled) quizAudio.playClick();
                        }}
                        className="bg-white hover:bg-slate-50 border border-slate-200 hover:border-[#007AFF] rounded-2xl py-3.5 px-3 flex items-center justify-center shadow-2xs hover:shadow-sm active:scale-95 transition-all cursor-pointer overflow-hidden"
                      >
                        <div className="h-11 sm:h-12 w-full flex items-center justify-center overflow-hidden">
                          <img
                            src={info.logoPath}
                            alt={info.en}
                            className={`h-11 sm:h-12 w-auto object-contain ${scaleClass}`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        ) : (
          (() => {
            const methodInfo = getManualPaymentMethodInfo(selectedManualMethod);
            const chipScaleClass =
              selectedManualMethod === "bkash"
                ? "scale-[2.0]"
                : selectedManualMethod === "nagad"
                ? "scale-[2.1]"
                : "scale-[1.5]";
            return (
              <form
                onSubmit={(e) => handleSubmitManualPayment(e, selectedPurchasePkg)}
                className="space-y-3 text-left animate-fade-in"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setManualPaymentError("");
                      setSelectedManualMethod(null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-xl transition-all cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>অন্য মাধ্যম</span>
                  </button>
                  <div
                    className={`inline-flex items-center justify-center min-w-[86px] px-3 py-1 rounded-xl border overflow-hidden h-8 ${methodInfo.badgeClass}`}
                  >
                    <img
                      src={methodInfo.logoPath}
                      alt={methodInfo.en}
                      className={`h-6 w-auto object-contain ${chipScaleClass}`}
                    />
                  </div>
                </div>

                {/* Dynamic Send Money / Cash In Notice */}
                <div className="bg-blue-50/90 border border-blue-200 rounded-2xl p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-800 leading-relaxed">
                    এই প্যাকেজটি কিনতে{" "}
                    <span className="font-black text-[#007AFF]">{selectedPurchasePkg.price}</span> টাকা{" "}
                    <span className="font-black text-slate-900">
                      {MANUAL_PAYMENT_TARGET_NUMBER_DISPLAY}
                    </span>{" "}
                    নাম্বারে <span className={`font-black ${methodInfo.accentClass}`}>{methodInfo.bn}</span> এ
                    Send Money অথবা Cash In করুন।
                  </p>
                  <div className="flex items-center justify-between gap-2 bg-white border border-blue-200/80 rounded-xl px-3 py-2">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 block">পেমেন্ট নাম্বার</span>
                      <span className="text-sm font-black tracking-wide text-slate-900 select-all">
                        {MANUAL_PAYMENT_TARGET_NUMBER_DISPLAY}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyManualTargetNumber}
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#007AFF] font-extrabold text-[11px] rounded-lg flex items-center gap-1 transition-all active:scale-95 cursor-pointer shrink-0"
                    >
                      {copiedManualNumber ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700">কপি হয়েছে</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>কপি</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-black text-slate-700 block leading-snug">
                    যে নাম্বার থেকে টাকা সেন্ড করেছেন সে নাম্বার-টি দিয়ে সাবমিট করুন।
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    value={manualSenderNumber}
                    onChange={(e) => setManualSenderNumber(e.target.value)}
                    placeholder="01XXXXXXXXX"
                    className="w-full bg-white border border-slate-300 focus:border-[#007AFF] focus:ring-2 focus:ring-blue-500/15 rounded-xl px-4 py-3.5 text-sm sm:text-base font-bold tracking-wide text-slate-800 placeholder:text-slate-300 placeholder:font-medium outline-none transition-all"
                  />
                </div>

                {manualPaymentError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-2.5 text-[11px] font-bold">
                    {manualPaymentError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingManualPayment}
                  className="w-full py-3 px-4 bg-[#007AFF] hover:bg-blue-600 disabled:opacity-60 text-white font-black text-xs sm:text-sm rounded-2xl shadow-lg shadow-blue-500/20 active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmittingManualPayment ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>জমা দেওয়া হচ্ছে...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>সাবমিট করুন ({selectedPurchasePkg.price})</span>
                    </>
                  )}
                </button>
              </form>
            );
          })()
        )}

        {!manualPaymentSuccessMsg && (
          <div className="flex gap-2 pt-0.5">
            <button
              type="button"
              onClick={closePackagePurchaseModal}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl active:scale-95 transition-all cursor-pointer"
            >
              বাতিল করুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
