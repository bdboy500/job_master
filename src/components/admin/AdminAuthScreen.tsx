"use client";

import { AlertOctagon, ArrowLeft, Check, Eye, EyeOff, Lock, LogIn, ShieldCheck, Trophy, User, UserPlus, X } from "lucide-react";
import { adminUpdateLeaderboardUser } from "@/src/lib/leaderboard";
import { AdminRole } from "@/src/lib/admin_auth";
import Link from "next/link";
import { useAdminContext } from "./AdminContext";

export default function AdminAuthScreen() {
  const {
    adminAuthMode,
    authLoading,
    editAllTimeScore,
    editMonthScore,
    editTodayScore,
    editUserName,
    editWeekScore,
    editingLeaderboardUser,
    handleLogin,
    handleRegisterStaff,
    loginError,
    loginIdentifier,
    loginPassword,
    notification,
    regEmail,
    regName,
    regPassword,
    regPhone,
    regRequestedRole,
    setAdminAuthMode,
    setAdminLeaderboardUsers,
    setEditAllTimeScore,
    setEditMonthScore,
    setEditTodayScore,
    setEditUserName,
    setEditWeekScore,
    setEditingLeaderboardUser,
    setLoginError,
    setLoginIdentifier,
    setLoginPassword,
    setRegEmail,
    setRegName,
    setRegPassword,
    setRegPhone,
    setRegRequestedRole,
    setShowLoginPassword,
    setShowRegPassword,
    showLoginPassword,
    showRegPassword,
    triggerNotification,
  } = useAdminContext();

    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-[#1e293b] to-slate-950 flex flex-col items-center justify-center p-4 font-sans selection:bg-[#129AE8] selection:text-white">
        
        {/* Toast Notification */}
        {notification && (
          <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border text-xs font-bold transition-all animate-bounce ${
            notification.type === "success" 
              ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}>
            {notification.type === "success" ? <Check className="w-4 h-4 shrink-0 text-emerald-600" /> : <X className="w-4 h-4 shrink-0 text-rose-600" />}
            {notification.message}
          </div>
        )}

        {/* EDIT LEADERBOARD USER SCORE MODAL */}
        {editingLeaderboardUser && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-2xl max-w-md w-full space-y-5 relative animate-fade-in">
              <button
                onClick={() => setEditingLeaderboardUser(null)}
                className="absolute top-5 right-5 p-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 text-slate-500 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                    ইউজার কুইজ স্কোর মডিফাই করুন
                  </h3>
                  <p className="text-[11px] text-slate-400 font-bold">
                    ID: {editingLeaderboardUser.student_id || editingLeaderboardUser.id}
                  </p>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const updatedUsers = await adminUpdateLeaderboardUser({
                    userId: editingLeaderboardUser.id,
                    name: editUserName,
                    today_score: editTodayScore,
                    week_score: editWeekScore,
                    month_score: editMonthScore,
                    all_time_score: editAllTimeScore
                  });
                  setAdminLeaderboardUsers(updatedUsers);
                  setEditingLeaderboardUser(null);
                  triggerNotification("success", "ইউজারের কুইজ স্কোর সফলভাবে সার্ভারে আপডেট করা হয়েছে!");
                }}
                className="space-y-4"
              >
                <div>
                  <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                    ইউজার নাম (Name)
                  </label>
                  <input
                    type="text"
                    value={editUserName}
                    onChange={(e) => setEditUserName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Today Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editTodayScore}
                      onChange={(e) => setEditTodayScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Week Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editWeekScore}
                      onChange={(e) => setEditWeekScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      Month Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editMonthScore}
                      onChange={(e) => setEditMonthScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase block mb-1">
                      All Time Score
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={editAllTimeScore}
                      onChange={(e) => setEditAllTimeScore(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingLeaderboardUser(null)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold px-4 py-2.5 rounded-xl text-xs cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="bg-[#129AE8] hover:bg-blue-700 text-white font-black px-5 py-2.5 rounded-xl text-xs shadow-md shadow-blue-600/20 cursor-pointer transition-all"
                  >
                    স্কোর সেভ করুন (Save Changes)
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="w-full max-w-lg bg-white border border-slate-200 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
          {/* Accent decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#129AE8] opacity-5 rounded-full translate-x-12 -translate-y-12"></div>
          
          <div className="text-center space-y-2">
            <div className="inline-flex w-14 h-14 bg-blue-50 text-[#129AE8] rounded-2xl items-center justify-center shadow-inner">
              <ShieldCheck className="w-8 h-8 stroke-[2]" />
            </div>
            
            <h2 className="text-xl font-black text-slate-800 tracking-tight">
              Job Master <span className="text-[#129AE8]">Admin Hub</span>
            </h2>
            <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
              Role-Based Access Control (Admin • Supervisor • Editor)
            </p>
          </div>

          {/* Auth Tab Switcher */}
          <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
            <button
              type="button"
              onClick={() => { setAdminAuthMode("login"); setLoginError(""); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                adminAuthMode === "login"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>লগইন (Sign In)</span>
            </button>
            <button
              type="button"
              onClick={() => { setAdminAuthMode("register"); setLoginError(""); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                adminAuthMode === "register"
                  ? "bg-white text-slate-800 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>এক্সেস আবেদন (Request Access)</span>
            </button>
          </div>

          {adminAuthMode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 block pl-1">
                  ইমেইল বা মোবাইল নম্বর
                </label>
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="আপনার ইমেইল বা মোবাইল নম্বর দিন..."
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#129AE8] focus:border-transparent transition-all font-semibold"
                    required
                  />
                  <div className="absolute left-3.5 top-3.5 text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 block pl-1">
                  পাসওয়ার্ড (Password)
                </label>
                <div className="relative">
                  <input 
                    type={showLoginPassword ? "text" : "password"}
                    placeholder="আপনার পাসওয়ার্ড দিন..."
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-11 py-3 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#129AE8] focus:border-transparent transition-all font-semibold"
                    required
                  />
                  <div className="absolute left-3.5 top-3.5 text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    title={showLoginPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {loginError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold rounded-2xl p-3 flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#129AE8] hover:bg-blue-700 active:scale-95 text-white font-black py-3.5 rounded-2xl text-xs sm:text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {authLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>লগইন করুন (ADMIN ACCESS)</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterStaff} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                  আপনার পূর্ণ নাম (Full Name)
                </label>
                <input 
                  type="text"
                  placeholder="যেমন: তানভীর আহমেদ"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                    ইমেইল (Email Address)
                  </label>
                  <input 
                    type="email"
                    placeholder="name@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                    মোবাইল নম্বর (Phone)
                  </label>
                  <input 
                    type="tel"
                    placeholder="017xxxxxxxx"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                  পাসওয়ার্ড সেট করুন
                </label>
                <div className="relative">
                  <input 
                    type={showRegPassword ? "text" : "password"}
                    placeholder="কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড..."
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-10 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPassword(!showRegPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    title={showRegPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}
                  >
                    {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-slate-600 block mb-1">
                  কাঙ্ক্ষিত পদবী (Requested Role)
                </label>
                <select
                  value={regRequestedRole}
                  onChange={(e) => setRegRequestedRole(e.target.value as AdminRole)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#129AE8]"
                >
                  <option value="editor">এডিটর (Editor - শুধুমাত্র প্রশ্ন ব্যাংক তৈরি ও এডিট)</option>
                  <option value="supervisor">সুপারভাইজার (Supervisor - ইউজার, অফার ও প্রশ্ন ম্যানেজ)</option>
                  <option value="admin">অ্যাডমিন (Admin - সম্পূর্ণ ক্ষমতা)</option>
                </select>
              </div>

              {loginError && (
                <div className="bg-rose-50 border border-rose-100 text-rose-700 text-xs font-bold rounded-2xl p-3 flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{loginError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-[#129AE8] hover:bg-blue-700 active:scale-95 text-white font-black py-3 rounded-2xl text-xs tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {authLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>এক্সেস আবেদন জমা দিন (Submit Request)</span>
                  </>
                )}
              </button>
            </form>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-center items-center text-[11px] font-bold text-slate-400">
            <Link href="/" prefetch={false} className="flex items-center gap-1.5 hover:text-[#129AE8] transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> মেইন সাইটে ফিরুন
            </Link>
          </div>
        </div>
      </div>
    );
}
