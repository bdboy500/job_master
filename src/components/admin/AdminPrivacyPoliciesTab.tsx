"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe,
  GraduationCap,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface AdminPrivacyPoliciesTabProps {
  onNotify: (type: "success" | "error" | "info", msg: string) => void;
}

export default function AdminPrivacyPoliciesTab({
  onNotify,
}: AdminPrivacyPoliciesTabProps) {
  const [expandedPrivacyPolicyId, setExpandedPrivacyPolicyId] = useState<
    "jobmaster" | "brainbox" | null
  >(null);
  const [copiedPolicyUrl, setCopiedPolicyUrl] = useState<string | null>(null);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-7 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                প্রাইভেসি পলিসি ম্যানেজমেন্ট (Privacy Policy)
              </h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">
                আপনার ওয়েবসাইটে যুক্ত করা সকল অ্যাপের অফিশিয়াল প্রাইভেসি পলিসি এখান থেকে এক ক্লিকে দেখুন ও লিংক শেয়ার করুন।
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[11px] font-black self-start sm:self-center">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>মোট ২টি পলিসি যুক্ত আছে</span>
          </span>
        </div>

        {/* Policy Cards List (Job Master first, BrainBox Trivia below it) */}
        <div className="space-y-4">
          {/* 1. Job Master Privacy Policy */}
          <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-br from-blue-50/50 to-white p-5 space-y-4 shadow-2xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#129AE8] text-white flex items-center justify-center shadow-sm shadow-blue-600/25 shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      ১. Job Master — Privacy Policy
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-black">
                      <Eye className="w-3 h-3" />
                      ইউজার সাইটে দৃশ্যমান
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    Job Master ওয়েবসাইট এবং অ্যান্ড্রয়েড অ্যাপের মূল গোপনীয়তা নীতি (ইউজার সেকশন ও প্রোফাইল ড্রয়ারে সংযুক্ত)।
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 pt-0.5 break-all">
                    <Globe className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                    <span>https://jobmaster.com.bd/privacy-policy</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href="/privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs font-black shadow-sm shadow-blue-600/25 active:scale-95 transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>এক ক্লিকে দেখুন</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const url = "https://jobmaster.com.bd/privacy-policy";
                    navigator.clipboard?.writeText(url);
                    setCopiedPolicyUrl(url);
                    onNotify("success", "Job Master প্রাইভেসি পলিসি লিংক কপি হয়েছে!");
                    setTimeout(() => setCopiedPolicyUrl(null), 2500);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-black active:scale-95 transition-all cursor-pointer"
                >
                  {copiedPolicyUrl === "https://jobmaster.com.bd/privacy-policy" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>লিংক কপি</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 2. BrainBox Trivia Privacy Policy (Admin + Direct Link Only) */}
          <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/60 to-white p-5 space-y-4 shadow-2xs">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm shadow-indigo-500/25 shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">
                      ২. BrainBox Trivia — Privacy Policy
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-black">
                      <EyeOff className="w-3 h-3 text-indigo-600" />
                      শুধু ডাইরেক্ট লিংক (ইউজার সাইটে হাইড)
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-600">
                    BrainBox Trivia মোবাইল অ্যাপ ও Google Play Console এর জন্য স্বতন্ত্র প্রাইভেসি পলিসি। ইউজার সাইটে কোথাও এটি দেখানো হয় না।
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 pt-0.5 break-all">
                    <Globe className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span>https://jobmaster.com.bd/brainbox-trivia-privacy-policy</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href="/brainbox-trivia-privacy-policy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm shadow-indigo-500/25 active:scale-95 transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>এক ক্লিকে দেখুন</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const url = "https://jobmaster.com.bd/brainbox-trivia-privacy-policy";
                    navigator.clipboard?.writeText(url);
                    setCopiedPolicyUrl(url);
                    onNotify("success", "BrainBox Trivia প্রাইভেসি পলিসি লিংক কপি হয়েছে!");
                    setTimeout(() => setCopiedPolicyUrl(null), 2500);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-black active:scale-95 transition-all cursor-pointer"
                >
                  {copiedPolicyUrl ===
                  "https://jobmaster.com.bd/brainbox-trivia-privacy-policy" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">কপি হয়েছে</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>লিংক কপি</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setExpandedPrivacyPolicyId(
                      expandedPrivacyPolicyId === "brainbox" ? null : "brainbox"
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-black active:scale-95 transition-all cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>
                    {expandedPrivacyPolicyId === "brainbox"
                      ? "প্রিভিউ বন্ধ করুন"
                      : "এখানে পড়ুন"}
                  </span>
                </button>
              </div>
            </div>

            {expandedPrivacyPolicyId === "brainbox" && (
              <div className="mt-3 pt-4 border-t border-indigo-100">
                <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 text-xs text-slate-700 space-y-2.5 leading-relaxed">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="font-black text-sm text-slate-900">
                      Privacy Policy for BrainBox Trivia
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                      Contact: mobileseba247@gmail.com
                    </span>
                  </div>
                  <p>
                    <strong>1. Information We Collect:</strong> User Profile Data
                    (display name, email, custom bio, avatar via Google
                    Auth/email), Gameplay &amp; Performance Statistics (quiz
                    answers, scores, daily streaks, coin balances, power-up
                    inventory, rankings), Device Identifiers &amp; Technical Data
                    (device model, OS, unique IDs, IP address, Google Advertising
                    ID / AAID), and Usage &amp; Log Data.
                  </p>
                  <p>
                    <strong>2. Third-Party Services:</strong> Google AdMob (App
                    Open, Banner, Interstitial, Rewarded Video Ads), Google Play
                    Services, and Supabase (secure profile, leaderboard, and quiz
                    storage).
                  </p>
                  <p>
                    <strong>3. How We Use Information:</strong> Provide &amp;
                    maintain app features, personalize gameplay &amp; global
                    leaderboards, serve ads/rewards, and monitor security &amp;
                    crash analytics.
                  </p>
                  <p>
                    <strong>4. Children&apos;s Privacy:</strong> Not intended for
                    children under age 16. Any inadvertently collected data from
                    under-16 users is deleted immediately upon notice.
                  </p>
                  <p>
                    <strong>5–8. Retention, Deletion, Security &amp; Contact:</strong>{" "}
                    Account/data deletion requests can be sent anytime to{" "}
                    <strong>mobileseba247@gmail.com</strong>. Protected via
                    HTTPS/TLS and role-restricted storage.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
