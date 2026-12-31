"use client";

import React from "react";
import { ShieldCheck, Crown, User, ChevronRight, Lock, LogOut, LogIn } from "lucide-react";
import ProVerifiedBadge from "@/src/components/ProVerifiedBadge";
import ProfileDashboardStats from "@/src/components/ProfileDashboardStats";
import type { UserQuestionStats } from "@/src/lib/user_stats";
import {
  type UserSubscription,
  isSubscriptionActive,
  formatSubscriptionDateBn,
} from "@/src/lib/subscriptions";
import { quizAudio } from "@/src/lib/audio";

export interface HomeProfileScreenProps {
  profileAvatarUrl: string;
  profileName: string;
  profileEmail: string;
  profileId: string;
  studentId?: string;
  isLoggedIn: boolean;
  activeSubscription: UserSubscription | null;
  userQuestionStats: UserQuestionStats;
  soundEnabled: boolean;
  onOpenPackages: () => void;
  onOpenEditProfile: () => void;
  onOpenChangePassword: () => void;
  onPromptSignOut: () => void;
  onOpenAuthScreen: () => void;
}

export default function HomeProfileScreen({
  profileAvatarUrl,
  profileName,
  profileEmail,
  profileId,
  studentId,
  isLoggedIn,
  activeSubscription,
  userQuestionStats,
  soundEnabled,
  onOpenPackages,
  onOpenEditProfile,
  onOpenChangePassword,
  onPromptSignOut,
  onOpenAuthScreen,
}: HomeProfileScreenProps) {
  const hasActivePkg = isSubscriptionActive(activeSubscription) && Boolean(activeSubscription);
  const displayStudentId = profileId || studentId;

  return (
    <div className="px-1.5 sm:px-2.5 py-3 sm:py-4 space-y-3.5 sm:space-y-4 animate-fade-in pb-12 text-left">
      {/* Avatar identity card (Horizontal Left-to-Right layout, clean white card) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 shadow-2xs flex items-center gap-4">
        {/* Avatar image container (Left side) — custom uploads disabled */}
        <div className="relative shrink-0">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full ring-2 ring-blue-100/80 p-0.5 shadow-2xs overflow-hidden bg-slate-100 flex items-center justify-center">
            {profileAvatarUrl ? (
              <img
                src={profileAvatarUrl}
                alt={profileName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full"
              />
            ) : (
              <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
                <svg className="w-9 h-9 sm:w-11 sm:h-11 fill-current" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              </div>
            )}
          </div>
        </div>

        {/* User details (Right side) */}
        <div className="space-y-1 min-w-0 flex-1 text-left">
          <div className="flex items-center gap-1.5 min-w-0">
            <h3 className="text-base sm:text-lg font-black text-slate-900 leading-tight truncate">
              {profileName}
            </h3>
            {isLoggedIn && isSubscriptionActive(activeSubscription) && (
              <ProVerifiedBadge size="md" />
            )}
          </div>

          <p className="text-xs font-semibold text-slate-500 truncate leading-tight">
            {profileEmail}
          </p>

          <div className="flex items-center gap-2 pt-0.5 flex-wrap">
            {!isLoggedIn ? (
              <span className="bg-slate-100 text-slate-600 font-black text-[9px] sm:text-[10px] tracking-wide px-2.5 py-0.5 rounded-full border border-slate-200/80 shadow-2xs shrink-0">
                Guest User
              </span>
            ) : isSubscriptionActive(activeSubscription) ? (
              <span className="bg-emerald-100 text-emerald-700 font-black text-[9px] sm:text-[10px] tracking-wide px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-2xs shrink-0 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Pro Member
              </span>
            ) : (
              <span className="bg-slate-100 text-slate-600 font-black text-[9px] sm:text-[10px] tracking-wide px-2.5 py-0.5 rounded-full border border-slate-200/80 shadow-2xs shrink-0">
                Free Member
              </span>
            )}
            {isLoggedIn && displayStudentId && (
              <span className="text-[11px] font-extrabold text-slate-400 truncate">
                Student Id: {displayStudentId}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* My Package Banner Card (replaces previous 3 stat cards) */}
      <div className="pt-1 space-y-1.5">
        <h3 className="font-black text-sm sm:text-[15px] text-slate-800 tracking-tight px-1 flex items-center gap-1.5">
          <Crown className="w-4 h-4 text-[#129AE8] stroke-[2.3]" />
          <span>আমার প্যাকেজ</span>
        </h3>
        <div
          onClick={onOpenPackages}
          className="w-full bg-gradient-to-r from-[#129AE8] via-[#0E82C6] to-[#0B6AA3] rounded-xl sm:rounded-2xl px-3.5 py-3 sm:px-4 sm:py-3.5 flex items-center justify-between gap-2.5 shadow-sm shadow-blue-600/20 cursor-pointer active:scale-[0.99] transition-all"
        >
          <div className="min-w-0 text-left space-y-0.5">
            <p className="text-white font-semibold text-[12px] min-[380px]:text-[13px] sm:text-sm leading-snug">
              {hasActivePkg
                ? `আপনি ${activeSubscription!.packageTitle} প্যাকেজে আছেন`
                : "আপনার কোন প্যাকেজ কেনা নেই"}
            </p>
            {hasActivePkg && activeSubscription?.expiresAt && (
              <p className="text-white/85 font-medium text-[10px] sm:text-[11px] leading-tight">
                মেয়াদ: {formatSubscriptionDateBn(activeSubscription.expiresAt)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPackages();
            }}
            className="bg-white hover:bg-blue-50 text-[#129AE8] font-bold text-xs sm:text-[13px] px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl shrink-0 transition-colors active:scale-95 cursor-pointer whitespace-nowrap shadow-xs"
          >
            প্যাকেজ দেখুন
          </button>
        </div>
      </div>

      {/* Dashboard Stats & Performance Card */}
      <ProfileDashboardStats stats={userQuestionStats} />

      {/* PERSONAL INFORMATION Section (Ref Pic 1) */}
      <div className="space-y-2 pt-1">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-wider pl-1">
          PERSONAL INFORMATION
        </h4>
        <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl shadow-2xs divide-y divide-slate-100 overflow-hidden">
          {/* Edit Profile */}
          <button
            onClick={onOpenEditProfile}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#129AE8] flex items-center justify-center shrink-0">
                <User className="w-4.5 h-4.5 stroke-[2.2]" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#129AE8] transition-colors truncate">
                Edit Profile
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#129AE8] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          {/* Change Password */}
          <button
            onClick={() => {
              onOpenChangePassword();
              if (soundEnabled) quizAudio.playClick();
            }}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors group cursor-pointer text-left"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Lock className="w-4.5 h-4.5 stroke-[2.2]" />
              </div>
              <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-[#129AE8] transition-colors truncate">
                Change Password
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-[#129AE8] group-hover:translate-x-0.5 transition-all shrink-0" />
          </button>

          {/* Log Out / Log In */}
          {isLoggedIn ? (
            <button
              onClick={onPromptSignOut}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-rose-50 transition-colors group cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <LogOut className="w-4.5 h-4.5 stroke-[2.2]" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-rose-600 group-hover:text-rose-700 transition-colors truncate">
                  লগ আউট (Sign Out)
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-rose-300 group-hover:text-rose-600 group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          ) : (
            <button
              onClick={onOpenAuthScreen}
              className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-blue-50 transition-colors group cursor-pointer text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#129AE8] flex items-center justify-center shrink-0">
                  <LogIn className="w-4.5 h-4.5 stroke-[2.2]" />
                </div>
                <span className="text-xs sm:text-sm font-extrabold text-[#129AE8] group-hover:text-blue-800 transition-colors truncate">
                  Sign In / Sign Up
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-300 group-hover:text-[#129AE8] group-hover:translate-x-0.5 transition-all shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
