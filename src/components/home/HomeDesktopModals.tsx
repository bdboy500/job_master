"use client";

import React from "react";
import { X, Mail, MessageCircle, User, Lock, Bell, Settings } from "lucide-react";
import ProfileImage from "@/src/components/ProfileImage";

export interface HomeDesktopModalsProps {
  showContactModal: boolean;
  onCloseContactModal: () => void;
  showAboutModal: boolean;
  onCloseAboutModal: () => void;
  isEditProfileOpen: boolean;
  onCloseEditProfile: () => void;
  editProfileError: string;
  editProfileSuccess: string;
  profileAvatarUrl: string;
  profileName: string;
  onChangeProfileName: (val: string) => void;
  profilePhone: string;
  onChangeProfilePhone: (val: string) => void;
  profileEmail: string;
  onChangeProfileEmail: (val: string) => void;
  profileId: string;
  isSavingProfile: boolean;
  onSubmitProfile: (e?: React.FormEvent) => void;
  isChangePasswordOpen: boolean;
  onCloseChangePassword: () => void;
  changePasswordError: string;
  changePasswordSuccess: string;
  currentPasswordInput: string;
  onChangeCurrentPasswordInput: (val: string) => void;
  newPasswordInput: string;
  onChangeNewPasswordInput: (val: string) => void;
  confirmNewPasswordInput: string;
  onChangeConfirmNewPasswordInput: (val: string) => void;
  isChangingPassword: boolean;
  onSubmitPassword: (e?: React.FormEvent) => void;
  showNotificationModal: boolean;
  onCloseNotificationModal: () => void;
  showSettingsModal: boolean;
  onCloseSettingsModal: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function HomeDesktopModals({
  showContactModal,
  onCloseContactModal,
  showAboutModal,
  onCloseAboutModal,
  isEditProfileOpen,
  onCloseEditProfile,
  editProfileError,
  editProfileSuccess,
  profileAvatarUrl,
  profileName,
  onChangeProfileName,
  profilePhone,
  onChangeProfilePhone,
  profileEmail,
  onChangeProfileEmail,
  profileId,
  isSavingProfile,
  onSubmitProfile,
  isChangePasswordOpen,
  onCloseChangePassword,
  changePasswordError,
  changePasswordSuccess,
  currentPasswordInput,
  onChangeCurrentPasswordInput,
  newPasswordInput,
  onChangeNewPasswordInput,
  confirmNewPasswordInput,
  onChangeConfirmNewPasswordInput,
  isChangingPassword,
  onSubmitPassword,
  showNotificationModal,
  onCloseNotificationModal,
  showSettingsModal,
  onCloseSettingsModal,
  soundEnabled,
  onToggleSound,
}: HomeDesktopModalsProps) {
  return (
    <>
      {/* Contact Us Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
            <button
              onClick={onCloseContactModal}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 text-[#129AE8] rounded-xl flex items-center justify-center font-black">
                {"\uD83D\uDCDE"}
              </div>
              <div>
                <h3 className="font-black text-base text-slate-900">Contact Us (যোগাযোগ)</h3>
                <p className="text-xs text-slate-500 font-semibold">Job Master সাপোর্ট সেন্টার</p>
              </div>
            </div>
            <div className="space-y-3 pt-2 text-xs font-bold text-slate-700">
              <a
                href="mailto:mobileseba247@gmail.com"
                className="p-3 bg-slate-50 hover:bg-blue-50/50 rounded-xl border border-slate-100 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#129AE8]" />
                  <span>ইমেইল সাপোর্ট:</span>
                </span>
                <span className="font-mono text-[#129AE8] text-xs">mobileseba247@gmail.com</span>
              </a>
              <a
                href="https://wa.me/8801830235681"
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-emerald-50/60 hover:bg-emerald-100/60 rounded-xl border border-emerald-200 flex items-center justify-between transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-[#25D366] fill-[#25D366]" />
                  <span className="text-emerald-900 font-extrabold">WhatsApp হেল্পলাইন:</span>
                </span>
                <span className="font-mono text-emerald-700 font-black text-xs">01830235681</span>
              </a>
            </div>
            <button
              onClick={onCloseContactModal}
              className="w-full py-3 bg-[#129AE8] hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl cursor-pointer"
            >
              ঠিক আছে
            </button>
          </div>
        </div>
      )}

      {/* About Us Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
            <button
              onClick={onCloseAboutModal}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 text-[#129AE8] rounded-xl flex items-center justify-center font-black">
                LM
              </div>
              <div>
                <h3 className="font-black text-base text-slate-900">About Us (আমাদের সম্পর্কে)</h3>
                <p className="text-xs text-slate-500 font-semibold">Job Master Version 2.5.0</p>
              </div>
            </div>
            <p className="text-xs text-slate-600 font-semibold leading-relaxed">
              Job Master হলো বাংলাদেশের চাকরি প্রার্থীদের জন্য সবচেয়ে সমৃদ্ধ ও বিশ্বস্ত ডিজিটাল লার্নিং প্ল্যাটফর্ম। বিসিএস, ব্যাংক জব, প্রাইমারি শিক্ষক নিয়োগ ও অন্যান্য সরকারি চাকরির জন্য রিয়েল-টাইম মডেল টেস্ট ও বিষয়ভিত্তিক প্রস্তুতি নিশ্চিত করাই আমাদের মূল লক্ষ্য।
            </p>
            <button
              onClick={onCloseAboutModal}
              className="w-full py-3 bg-[#129AE8] hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
            <button
              onClick={onCloseEditProfile}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-blue-50 text-[#129AE8] rounded-xl">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-slate-900">Edit Profile</h3>
                <p className="text-[10px] font-extrabold text-slate-400">আপডেট করুন আপনার তথ্য</p>
              </div>
            </div>

            {editProfileError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold animate-fade-in">
                {editProfileError}
              </div>
            )}

            {editProfileSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-bold animate-fade-in">
                {editProfileSuccess}
              </div>
            )}

            <form onSubmit={onSubmitProfile} className="space-y-3 pt-1 text-xs">
              {/* Profile Photo Preview (Custom photo uploads temporarily disabled) */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200/80 rounded-2xl">
                <ProfileImage
                  src={profileAvatarUrl}
                  fallbackName={profileName}
                  size={48}
                  className="rounded-full border border-slate-200"
                />
                <div className="flex flex-col gap-0.5 text-left">
                  <span className="text-[11px] font-extrabold text-slate-700">প্রোফাইল ছবি</span>
                  <span className="text-[10px] font-semibold text-slate-500">
                    নতুন ছবি আপলোড আপাতত বন্ধ আছে। Google সাইন-ইন করলে Google-এর ছবি স্বয়ংক্রিয়ভাবে দেখাবে।
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                  User Name / Full Name (পূর্ণ নাম) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => onChangeProfileName(e.target.value)}
                  placeholder="আপনার নাম লিখুন"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                  Mobile Number (মোবাইল নম্বর)
                </label>
                <input
                  type="tel"
                  value={profilePhone}
                  onChange={(e) => onChangeProfilePhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                  Email Address (ইমেইল এড্রেস)
                </label>
                <input
                  type="email"
                  value={profileEmail}
                  onChange={(e) => onChangeProfileEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                  Student ID (আইডি)
                </label>
                <input
                  type="text"
                  readOnly
                  value={profileId}
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 cursor-not-allowed font-mono"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="w-full py-3 bg-[#129AE8] hover:bg-[#0E82C6] disabled:bg-slate-300 text-white font-extrabold rounded-xl text-xs shadow-md shadow-blue-600/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSavingProfile ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>সার্ভারে সেভ হচ্ছে...</span>
                    </>
                  ) : (
                    <span>Save Changes (সংরক্ষণ করুন)</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {isChangePasswordOpen && (
        <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
            <button
              onClick={onCloseChangePassword}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-base text-slate-900">Change Password</h3>
                <p className="text-[10px] font-extrabold text-slate-400">নতুন পাসওয়ার্ড সেটিং</p>
              </div>
            </div>

            {changePasswordError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-bold animate-fade-in">
                {changePasswordError}
              </div>
            )}

            {changePasswordSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 text-xs font-bold animate-fade-in">
                {changePasswordSuccess}
              </div>
            )}

            <form onSubmit={onSubmitPassword} className="space-y-3 pt-1 text-xs">
              <div>
                <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                  Current Password (বর্তমান পাসওয়ার্ড - ঐচ্ছিক)
                </label>
                <input
                  type="password"
                  value={currentPasswordInput}
                  onChange={(e) => onChangeCurrentPasswordInput(e.target.value)}
                  placeholder="বর্তমান পাসওয়ার্ড দিন"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                  New Password (নতুন পাসওয়ার্ড) <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={newPasswordInput}
                  onChange={(e) => onChangeNewPasswordInput(e.target.value)}
                  placeholder="অন্তত ৬ অক্ষর..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-600 mb-1">
                  Confirm New Password (নতুন পাসওয়ার্ড নিশ্চিত করুন) <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={confirmNewPasswordInput}
                  onChange={(e) => onChangeConfirmNewPasswordInput(e.target.value)}
                  placeholder="আবার নতুন পাসওয়ার্ড লিখুন"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8] focus:bg-white"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isChangingPassword}
                  className="w-full py-3 bg-[#129AE8] hover:bg-[#0E82C6] disabled:bg-slate-300 text-white font-extrabold rounded-xl text-xs shadow-md shadow-blue-600/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  {isChangingPassword ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>সার্ভারে পাসওয়ার্ড আপডেট হচ্ছে...</span>
                    </>
                  ) : (
                    <span>Update Password (পাসওয়ার্ড পরিবর্তন করুন)</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notification Modal */}
      {showNotificationModal && (
        <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
            <button
              onClick={onCloseNotificationModal}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#129AE8]" />
              <h3 className="font-black text-base text-slate-900">বিজ্ঞপ্তি (Notifications)</h3>
            </div>
            <div className="space-y-2 text-xs font-bold text-slate-700">
              <div className="p-3 bg-blue-50 border border-blue-200/80 rounded-xl space-y-1">
                <span className="text-[10px] text-[#129AE8] font-black uppercase">নতুন আপডেট</span>
                <p className="text-slate-800">বিসিএস প্রিলিমিনারি ৪৫তম ও ৪৬তম স্পেশাল মডেল টেস্ট যুক্ত করা হয়েছে!</p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-400 font-black uppercase">গতকাল</span>
                <p className="text-slate-700">সাপ্তাহিক লাইভ কুইজ প্রতিযোগিতার ফল প্রকাশিত হয়েছে।</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 z-[130] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl relative">
            <button
              onClick={onCloseSettingsModal}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#129AE8]" />
              <h3 className="font-black text-base text-slate-900">সেটিংস (Settings)</h3>
            </div>
            <div className="space-y-3 pt-2 text-xs font-bold">
              <div className="p-3.5 bg-slate-50 rounded-xl flex items-center justify-between">
                <span>{"\uD83D\uDD0A"} সাউন্ড ইফেক্ট:</span>
                <button
                  onClick={onToggleSound}
                  className={`px-3 py-1.5 rounded-lg font-black ${soundEnabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}
                >
                  {soundEnabled ? "চালু" : "বন্ধ"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
