"use client";

import React from "react";
import { Tag, Mail, Share2 } from "lucide-react";
import type { PackageItem } from "@/src/lib/packages";
import {
  type UserSubscription,
  isSubscriptionActive,
  isValidRegisteredEmail,
  formatSubscriptionDateBn,
} from "@/src/lib/subscriptions";
import { quizAudio } from "@/src/lib/audio";

export interface HomePackagesScreenProps {
  activeSubscription: UserSubscription | null;
  isLoggedIn: boolean;
  userEmail?: string;
  packagesList: PackageItem[];
  soundEnabled: boolean;
  onOpenAuthSignUp: () => void;
  onOpenPackagePurchase: (pkg: PackageItem) => void;
  onSharePackage: (pkg: PackageItem) => void;
}

export default function HomePackagesScreen({
  activeSubscription,
  isLoggedIn,
  userEmail,
  packagesList,
  soundEnabled,
  onOpenAuthSignUp,
  onOpenPackagePurchase,
  onSharePackage,
}: HomePackagesScreenProps) {
  const hasActivePkg = isSubscriptionActive(activeSubscription) && Boolean(activeSubscription);

  return (
    <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12">
      {/* Header Banner (Theme Color Gradient Card) */}
      <div className="bg-gradient-to-r from-[#38ADF0] via-[#129AE8] to-[#0E82C6] text-white rounded-2xl px-4 sm:px-5 py-3.5 sm:py-4 shadow-md shadow-blue-600/20 flex items-center justify-center gap-2">
        <Tag className="w-5 h-5 sm:w-6 sm:h-6 text-white shrink-0" />
        <h2 className="text-[15.5px] min-[390px]:text-[17px] sm:text-xl font-extrabold tracking-tight leading-snug text-center">
          মাসিক ও বাৎসরিক প্যাকেজ প্রাইস
        </h2>
      </div>

      {/* My Package Status Text (No heading or background color, centered) */}
      <div className="w-full px-3 py-1 flex flex-col items-center justify-center text-center space-y-0.5">
        <p className="text-slate-900 font-bold text-[13px] min-[380px]:text-sm sm:text-[15px] leading-snug text-center">
          {hasActivePkg
            ? `আপনি ${activeSubscription!.packageTitle} প্যাকেজে আছেন`
            : "আপনার কোন প্যাকেজ কেনা নেই"}
        </p>
        {hasActivePkg && activeSubscription?.expiresAt && (
          <p className="text-slate-600 font-semibold text-[11px] sm:text-xs leading-tight text-center">
            মেয়াদ: {formatSubscriptionDateBn(activeSubscription.expiresAt)}
          </p>
        )}
      </div>

      {/* Email Registration Reminder if guest or missing valid email */}
      {(!isLoggedIn || !isValidRegisteredEmail(userEmail)) && (
        <div className="bg-blue-50/80 border border-blue-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Mail className="w-4 h-4 text-[#129AE8] shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-xs font-extrabold text-slate-800">
                প্যাকেজ কিনতে ইমেইল রেজিস্ট্রেশন আবশ্যক
              </p>
              <p className="text-[11px] font-medium text-slate-600">
                অ্যাড-ফ্রি সাবস্ক্রিপশন সংরক্ষণ করতে ইমেইল দিয়ে অ্যাকাউন্ট তৈরি বা লগইন করুন।
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenAuthSignUp}
            className="shrink-0 px-3 py-1.5 bg-[#129AE8] hover:bg-[#0E82C6] text-white text-[11px] font-black rounded-xl transition-all active:scale-95 cursor-pointer"
          >
            রেজিস্টার / লগইন
          </button>
        </div>
      )}

      {/* Section 1: All Access Packages */}
      <div className="space-y-3.5">
        {packagesList
          .filter((p) => (p.category || "all") !== "course" && p.active !== false)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
          .map((pkg) => {
            const isCurrentActivePkg =
              isSubscriptionActive(activeSubscription) && activeSubscription?.packageId === pkg.id;
            return (
              <div
                key={pkg.id}
                onClick={() => {
                  onOpenPackagePurchase(pkg);
                  if (soundEnabled) quizAudio.playClick();
                }}
                className={`bg-white ${
                  isCurrentActivePkg ? "border-emerald-400 ring-2 ring-emerald-500/20" : "border-slate-200/80"
                } border rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_16px_rgba(15,23,42,0.09)] transition-all active:scale-[0.99] cursor-pointer space-y-2 relative group`}
              >
                {/* Row 1: Title + Optional Badges + Share Icon */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <h4 className="font-extrabold text-[17px] sm:text-[18px] text-slate-900 leading-snug">
                      {pkg.title}
                    </h4>
                    {pkg.badge && (
                      <span
                        className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0 ${
                          pkg.badge === "NEW"
                            ? "bg-[#129AE8] text-white"
                            : "bg-amber-100 text-amber-800 border border-amber-200/80"
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    )}
                    {isCurrentActivePkg && (
                      <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                        ACTIVE
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSharePackage(pkg);
                    }}
                    className="p-1.5 bg-slate-50 hover:bg-blue-50 border border-slate-200/80 text-slate-500 hover:text-[#129AE8] rounded-lg transition-all active:scale-90 cursor-pointer shrink-0"
                    title="প্যাকেজ লিংক শেয়ার করুন"
                    aria-label="প্যাকেজ লিংক শেয়ার করুন"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Row 2: Description */}
                <p className="text-[13px] sm:text-sm font-normal text-slate-600 leading-relaxed">
                  {pkg.desc}
                </p>

                {/* Row 3: Prices (Left) + CTA Button (Right) */}
                <div className="flex items-center justify-between gap-3 pt-2">
                  <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                    {pkg.oldPrice && (
                      <span className="text-[14px] sm:text-[15px] font-medium text-slate-500 line-through">
                        {pkg.oldPrice}
                      </span>
                    )}
                    <span className="text-[19px] sm:text-[21px] font-bold text-[#0284C7] tracking-tight">
                      {pkg.price}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenPackagePurchase(pkg);
                      if (soundEnabled) quizAudio.playClick();
                    }}
                    className="shrink-0 bg-[#129AE8] hover:bg-[#0E82C6] text-white font-bold text-[13px] sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl shadow-[0_3px_10px_rgba(18, 154, 232,0.28)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                  >
                    প্যাকেজ কিনুন
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {/* Section 2: Course Based (কোর্সভিত্তিক) */}
      {packagesList.some((p) => p.category === "course" && p.active !== false) && (
        <div className="space-y-3.5 pt-2">
          <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider pl-1">
            কোর্সভিত্তিক
          </h4>

          {packagesList
            .filter((p) => p.category === "course" && p.active !== false)
            .sort((a, b) => (a.order || 0) - (b.order || 0))
            .map((pkg) => {
              const isCurrentActivePkg =
                isSubscriptionActive(activeSubscription) && activeSubscription?.packageId === pkg.id;
              return (
                <div
                  key={pkg.id}
                  onClick={() => {
                    onOpenPackagePurchase(pkg);
                    if (soundEnabled) quizAudio.playClick();
                  }}
                  className={`bg-white ${
                    isCurrentActivePkg ? "border-emerald-400 ring-2 ring-emerald-500/20" : "border-slate-200/80"
                  } border rounded-2xl p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.06)] hover:shadow-[0_4px_16px_rgba(15,23,42,0.09)] transition-all active:scale-[0.99] cursor-pointer space-y-2 relative group`}
                >
                  {/* Row 1: Title + Optional Badges + Share Icon */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap min-w-0">
                      <h4 className="font-extrabold text-[17px] sm:text-[18px] text-slate-900 leading-snug">
                        {pkg.title}
                      </h4>
                      {pkg.badge && (
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200/80 shrink-0">
                          {pkg.badge}
                        </span>
                      )}
                      {isCurrentActivePkg && (
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSharePackage(pkg);
                      }}
                      className="p-1.5 bg-slate-50 hover:bg-blue-50 border border-slate-200/80 text-slate-500 hover:text-[#129AE8] rounded-lg transition-all active:scale-90 cursor-pointer shrink-0"
                      title="প্যাকেজ লিংক শেয়ার করুন"
                      aria-label="প্যাকেজ লিংক শেয়ার করুন"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Row 2: Description */}
                  <p className="text-[13px] sm:text-sm font-normal text-slate-600 leading-relaxed">
                    {pkg.desc}
                  </p>

                  {/* Row 3: Prices (Left) + CTA Button (Right) */}
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <div className="flex items-baseline gap-2.5 flex-wrap min-w-0">
                      {pkg.oldPrice && (
                        <span className="text-[14px] sm:text-[15px] font-medium text-slate-500 line-through">
                          {pkg.oldPrice}
                        </span>
                      )}
                      <span className="text-[19px] sm:text-[21px] font-bold text-[#0284C7] tracking-tight">
                        {pkg.price}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenPackagePurchase(pkg);
                        if (soundEnabled) quizAudio.playClick();
                      }}
                      className="shrink-0 bg-[#129AE8] hover:bg-[#0E82C6] text-white font-bold text-[13px] sm:text-sm px-4 sm:px-5 py-2.5 rounded-xl shadow-[0_3px_10px_rgba(18, 154, 232,0.28)] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    >
                      প্যাকেজ কিনুন
                    </button>
                  </div>
                </div>
              );
            })}
        </div>
      )}

      {/* Manual Payment Methods Info Card */}
      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 sm:p-4 text-center space-y-2.5 sm:space-y-3">
        <div className="grid grid-cols-3 items-center gap-2 sm:gap-4 w-full max-w-md mx-auto">
          <div className="h-8 min-[380px]:h-9 sm:h-10 w-full flex items-center justify-center overflow-hidden">
            <img
              src="/assets/aistudio/bkash-logo_c340bcfb.webp"
              alt="bKash"
              className="h-full w-auto object-contain scale-[2.05]"
            />
          </div>
          <div className="h-8 min-[380px]:h-9 sm:h-10 w-full flex items-center justify-center overflow-hidden">
            <img
              src="/assets/aistudio/nagad-logo_4aa87540.webp"
              alt="Nagad"
              className="h-full w-auto object-contain scale-[2.15]"
            />
          </div>
          <div className="h-8 min-[380px]:h-9 sm:h-10 w-full flex items-center justify-center overflow-hidden">
            <img
              src="/assets/aistudio/rocket-logo_43fb5b48.webp"
              alt="Rocket"
              className="h-full w-auto object-contain scale-[1.55]"
            />
          </div>
        </div>
        <p className="text-[11px] font-medium text-slate-600 leading-relaxed max-w-sm mx-auto">
          বিকাশ, নগদ অথবা রকেটের মাধ্যমে পেমেন্ট করে আপনার নাম্বার জমা দিলে অ্যাডমিন যাচাই করে আপনার প্যাকেজ ও অ্যাড-ফ্রি মেম্বারশিপ সক্রিয় করে দেবেন।
        </p>
      </div>
    </div>
  );
}
