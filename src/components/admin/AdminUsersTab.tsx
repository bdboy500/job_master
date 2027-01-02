"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import { Search, Trash2, Crown, X, ListFilter, Sparkles, ChevronDown, Database as DbIcon } from "lucide-react";
import { toBanglaDigits } from "@/src/lib/exams";
import ProVerifiedBadge from "@/src/components/ProVerifiedBadge";

function formatRegistrationDateTime(raw?: string): { date: string; time: string | null } {
  if (!raw) return { date: "—", time: null };
  if (/\d{4}-\d{2}-\d{2}/.test(raw)) {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) {
      const date = d.toLocaleDateString("bn-BD", { timeZone: "Asia/Dhaka" });
      const time = d.toLocaleTimeString("bn-BD", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      return { date, time };
    }
  }
  return { date: raw, time: null };
}

export default function AdminUsersTab() {
  const {
    activeProKeySet,
    handleCleanQuizScores,
    handleDeleteUser,
    handleSelectUserForPro,
    isCleaningScores,
    setActiveTab,
    setProListSearchQuery,
    setShowSearchSuggestions,
    setShowSqlModal,
    setUserSearchQuery,
    setUserVisibleLimit,
    showSearchSuggestions,
    showSqlModal,
    toggleUserStatus,
    userSearchQuery,
    userVisibleLimit,
    users,
  } = useAdminContext();

  return (
            <div className="space-y-6 animate-fade-in">
              
              {/* User Management Card */}
              <div className="bg-white border border-slate-100 rounded-[2rem] shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-800">
                      নিবন্ধিত শিক্ষার্থীদের তালিকা (User Directory)
                    </h3>
                    <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                      স্টুডেন্ট আইডি, নাম, ইমেইল ও মোবাইল নম্বর দিয়ে খুঁজুন এবং স্ট্যাটাস ম্যানেজ করুন
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-extrabold bg-slate-100 text-slate-600 px-3 py-1 rounded-full">
                      মোট: {users.length}
                    </span>
                    <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200/80 px-3 py-1 rounded-full">
                      সক্রিয়: {users.filter(u => u.status === "Active").length}
                    </span>
                    <span className="text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200/80 px-3 py-1 rounded-full">
                      নিষিদ্ধ: {users.filter(u => u.status === "Banned").length}
                    </span>
                    <button
                      onClick={handleCleanQuizScores}
                      disabled={isCleaningScores}
                      className="text-[10px] font-black bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200/80 px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 active:scale-95 disabled:opacity-50"
                      title="ডুপ্লিকেট স্কোর মুছে ফেলে ১ ইউজার = ১ রেকর্ড অপ্টিমাইজ করুন"
                    >
                      <Sparkles className="w-3 h-3 text-emerald-600" />
                      <span>{isCleaningScores ? "অপ্টিমাইজ হচ্ছে..." : "কুইজ স্কোর অপ্টিমাইজ"}</span>
                    </button>
                    <button
                      onClick={() => setShowSqlModal(!showSqlModal)}
                      className="text-[10px] font-black bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200/80 px-3 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1"
                    >
                      <DbIcon className="w-3 h-3" />
                      <span>Supabase SQL কোড</span>
                    </button>
                  </div>
                </div>

                {/* Real-time Search Input, Autocomplete Suggestions & Limit Selector (10/20/50/100) */}
                {(() => {
                  const q = userSearchQuery.toLowerCase().trim();
                  const filteredUsersList = users.filter((u) => {
                    if (!q) return true;
                    return (
                      u.email.toLowerCase().includes(q) ||
                      (u.full_name && u.full_name.toLowerCase().includes(q)) ||
                      (u.phone_number && u.phone_number.includes(q)) ||
                      (u.student_id && u.student_id.toLowerCase().includes(q)) ||
                      u.id.toLowerCase().includes(q)
                    );
                  });
                  const visibleUsersList = filteredUsersList.slice(0, userVisibleLimit);
                  const remainingUsersCount = Math.max(0, filteredUsersList.length - visibleUsersList.length);
                  const nextLoadCount = Math.min(10, remainingUsersCount);

                  return (
                    <>
                      <div className="p-4 bg-slate-50/70 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3 relative">
                        <div className="relative w-full lg:max-w-lg">
                          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                          <input
                            type="text"
                            value={userSearchQuery}
                            onChange={(e) => {
                              setUserSearchQuery(e.target.value);
                              setShowSearchSuggestions(true);
                            }}
                            onFocus={() => setShowSearchSuggestions(true)}
                            placeholder="ইমেইল, মোবাইল নম্বর, স্টুডেন্ট আইডি বা নাম লিখে সার্চ করুন..."
                            className="w-full pl-10 pr-9 py-2.5 bg-white border border-slate-200/90 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:border-[#129AE8] focus:ring-2 focus:ring-blue-600/20 outline-none transition-all"
                          />
                          {userSearchQuery && (
                            <button
                              onClick={() => {
                                setUserSearchQuery("");
                                setShowSearchSuggestions(false);
                              }}
                              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}

                          {/* Live Suggestion Popover Dropdown */}
                          {showSearchSuggestions && userSearchQuery.trim() !== "" && (
                            <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-30 overflow-hidden divide-y divide-slate-100 animate-fade-in">
                              <div className="p-2 text-[10px] font-black text-slate-400 uppercase tracking-wider bg-slate-50 flex items-center justify-between">
                                <span>সার্চ সাজেশন (Matching Users)</span>
                                <span className="text-[9px] text-[#129AE8] font-bold">
                                  {filteredUsersList.length} রেজাল্ট পাওয়া গেছে
                                </span>
                              </div>
                              {filteredUsersList
                                .slice(0, 5)
                                .map((sug) => (
                                  <div
                                    key={sug.id}
                                    onClick={() => {
                                      setUserSearchQuery(sug.student_id || sug.email || sug.full_name || "");
                                      setShowSearchSuggestions(false);
                                    }}
                                    className="p-3 hover:bg-blue-50/80 transition-colors cursor-pointer flex items-center justify-between group"
                                  >
                                    <div className="flex flex-col min-w-0 pr-2">
                                      <div className="flex items-center gap-2">
                                        <span className="text-xs font-black text-slate-800 group-hover:text-[#129AE8] truncate">
                                          {sug.full_name || "শিক্ষার্থী"}
                                        </span>
                                        <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded whitespace-nowrap">
                                          {sug.student_id || `JM-${sug.id.substring(0,6)}`}
                                        </span>
                                      </div>
                                      <span className="text-[10px] text-slate-500 font-semibold truncate mt-0.5">
                                        {(() => {
                                          const dt = sug.created_at ? formatRegistrationDateTime(sug.created_at) : null;
                                          const dtText = dt ? (dt.time ? `${dt.date}, ${dt.time}` : dt.date) : "";
                                          return `✉ ${sug.email}${sug.phone_number ? ` • 📱 ${sug.phone_number}` : ""}${dtText ? ` • 📅 ${dtText}` : ""}`;
                                        })()}
                                      </span>
                                    </div>
                                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
                                      sug.status === "Active" 
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200" 
                                        : "bg-rose-50 text-rose-700 border-rose-200"
                                    }`}>
                                      {sug.status}
                                    </span>
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>

                        {/* List Count Selector Buttons (10 / 20 / 50 / 100) */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[11px] font-black text-slate-500 flex items-center gap-1 whitespace-nowrap">
                            <ListFilter className="w-3.5 h-3.5 text-[#129AE8]" />
                            <span>তালিকা সংখ্যা:</span>
                          </span>
                          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200/80 gap-1 shadow-2xs">
                            {[10, 20, 50, 100].map((limit) => (
                              <button
                                key={limit}
                                type="button"
                                onClick={() => setUserVisibleLimit(limit)}
                                className={`px-3 py-1 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                                  userVisibleLimit === limit
                                    ? "bg-[#129AE8] text-white shadow-xs"
                                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                                }`}
                              >
                                {toBanglaDigits(limit)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Table Data */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50/60 border-b border-slate-100">
                              <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center w-36 whitespace-nowrap">স্টুডেন্ট ID</th>
                              <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider">ইউজারের নাম ও ইমেইল</th>
                              <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-32">মোবাইল নম্বর</th>
                              <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-36 text-center whitespace-nowrap">নিবন্ধনের তারিখ ও সময়</th>
                              <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-28 text-center">ভূমিকা</th>
                              <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider w-28 text-center">স্ট্যাটাস</th>
                              <th className="p-3.5 text-[10px] font-black text-slate-400 uppercase tracking-wider text-center w-44">অ্যাকশন</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredUsersList.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="p-8 text-center text-xs font-bold text-slate-400">
                                  🔍 কোনো ইউজার পাওয়া যায়নি। অন্য কিছু লিখে খুঁজুন।
                                </td>
                              </tr>
                            ) : (
                              visibleUsersList.map((user) => {
                                const isUserPro =
                                  activeProKeySet.has(user.id.trim()) ||
                                  activeProKeySet.has(user.email.trim().toLowerCase());
                                return (
                                <tr key={user.id} className="hover:bg-slate-50/40 transition-all">
                                  <td className="p-3.5 text-xs font-mono font-bold text-slate-700 text-center whitespace-nowrap">
                                    <span className="inline-block bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200/80 whitespace-nowrap shadow-2xs">
                                      {user.student_id || `JM-${user.id.substring(0, 6)}`}
                                    </span>
                                  </td>
                                  <td className="p-3.5">
                                    <div className="flex flex-col">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-xs sm:text-sm font-black text-slate-800">
                                          {user.full_name || "অজ্ঞাত শিক্ষার্থী"}
                                        </span>
                                        {isUserPro && (
                                          <>
                                            <ProVerifiedBadge size="sm" />
                                            <span className="inline-flex items-center gap-0.5 text-[9px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                                              <Crown className="w-2.5 h-2.5" />
                                              PRO
                                            </span>
                                          </>
                                        )}
                                      </div>
                                      <span className="text-[11px] font-semibold text-slate-500">
                                        {user.email}
                                      </span>
                                    </div>
                                  </td>
                                  <td className="p-3.5 text-xs font-semibold text-slate-700">
                                    {user.phone_number || "—"}
                                  </td>
                                  <td className="p-3.5 text-center whitespace-nowrap">
                                    {(() => {
                                      const { date, time } = formatRegistrationDateTime(user.created_at);
                                      return (
                                        <div className="inline-flex flex-col items-center bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-lg leading-tight">
                                          <span className="text-[11px] font-bold text-slate-700">{date}</span>
                                          {time && (
                                            <span className="text-[10px] font-semibold text-slate-500 mt-0.5">{time}</span>
                                          )}
                                        </div>
                                      );
                                    })()}
                                  </td>
                                  <td className="p-3.5 text-center">
                                    <span className="text-[10px] font-extrabold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200/60 inline-block">
                                      {user.role || "Student"}
                                    </span>
                                  </td>
                                  <td className="p-3.5 text-center">
                                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full inline-block border ${
                                      user.status === "Active"
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : "bg-rose-50 text-rose-700 border-rose-200"
                                    }`}>
                                      {user.status === "Active" ? "সক্রিয় (Active)" : "নিষিদ্ধ (Banned)"}
                                    </span>
                                  </td>
                                  <td className="p-3.5 text-center">
                                    <div className="flex items-center justify-center gap-1.5 flex-wrap">
                                      <button
                                        onClick={() => {
                                          if (isUserPro) {
                                            setProListSearchQuery(user.email || user.student_id || user.full_name || "");
                                          } else {
                                            handleSelectUserForPro(user);
                                          }
                                          setActiveTab("pro_users");
                                        }}
                                        className={`text-[10px] font-black px-2.5 py-1.5 rounded-xl transition-all active:scale-95 border cursor-pointer flex items-center gap-1 ${
                                          isUserPro
                                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                                            : "bg-amber-50 text-amber-800 hover:bg-amber-100 border-amber-200"
                                        }`}
                                        title={isUserPro ? "প্রো মেয়াদ ও প্যাকেজ ম্যানেজ করুন" : "এই ইউজারকে প্রো ইউজার বানান"}
                                      >
                                        <Crown className="w-3 h-3" />
                                        <span>{isUserPro ? "প্রো ম্যানেজ" : "প্রো বানান"}</span>
                                      </button>

                                      <button
                                        onClick={() => toggleUserStatus(user.id)}
                                        className={`text-[10px] font-black px-3 py-1.5 rounded-xl transition-all active:scale-95 border cursor-pointer ${
                                          user.status === "Active"
                                            ? "bg-rose-50 text-rose-600 hover:bg-rose-100 border-rose-200/80"
                                            : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-emerald-200/80"
                                        }`}
                                      >
                                        {user.status === "Active" ? "Ban Account" : "Activate"}
                                      </button>

                                      <button
                                        onClick={() => handleDeleteUser(user.id)}
                                        className="p-1.5 bg-slate-100 hover:bg-rose-100 text-slate-500 hover:text-rose-600 rounded-xl transition-all cursor-pointer border border-slate-200/60"
                                        title="ইউজার ডিলিট করুন"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                                );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination Footer & See More (+10) */}
                      {filteredUsersList.length > 0 && (
                        <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                          <p className="text-[11px] font-bold text-slate-500">
                            দেখানো হচ্ছে <span className="text-slate-800 font-black">{toBanglaDigits(visibleUsersList.length)}</span> / <span className="text-slate-800 font-black">{toBanglaDigits(filteredUsersList.length)}</span> জন
                          </p>
                          {remainingUsersCount > 0 && (
                            <button
                              type="button"
                              onClick={() => setUserVisibleLimit((prev) => prev + 10)}
                              className="inline-flex items-center gap-1.5 bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs font-black px-5 py-2 rounded-xl shadow-sm shadow-blue-600/20 transition-all active:scale-95 cursor-pointer"
                            >
                              <span>সি মোর (+{toBanglaDigits(nextLoadCount)})</span>
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>

              {/* Supabase SQL instructions Card / Drawer */}
              {showSqlModal && (
                <div className="bg-slate-900 text-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-xl space-y-4 border border-slate-800 animate-fade-in">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <DbIcon className="w-5 h-5 text-amber-400" />
                      <h4 className="font-extrabold text-sm text-white">
                        Supabase Database Setup Script (SQL Editor Code)
                      </h4>
                    </div>
                    <button
                      onClick={() => setShowSqlModal(false)}
                      className="p-1 text-slate-400 hover:text-white rounded-lg cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-300">
                    Supabase এর SQL Editor এ নিচের কোডটি হুবহু কপি করে Run চাপুন। এতে <code className="text-amber-300">profiles</code> টেবিল, অটো-ইউজার ট্রিগার ও ইনডেক্স তৈরি হয়ে যাবে:
                  </p>

                  <div className="bg-black/60 p-4 rounded-xl font-mono text-[11px] leading-relaxed text-emerald-400 overflow-x-auto border border-slate-800 selection:bg-amber-400 selection:text-black">
                    <pre>{`-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  phone_number TEXT,
  student_id TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'Student',
  status TEXT DEFAULT 'Active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable RLS or permissions
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles viewable by all" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin full access" ON public.profiles FOR ALL USING (true);

-- 3. Automatic Profile Creation Trigger on Sign Up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone_number, student_id, role, status)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'phone_number', ''),
    COALESCE(NEW.raw_user_meta_data->>'student_id', CONCAT('JM-', FLOOR(100000 + RANDOM() * 900000)::TEXT)),
    'Student',
    'Active'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Search Indexes for fast searching
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_phone ON public.profiles(phone_number);
CREATE INDEX IF NOT EXISTS idx_profiles_student_id ON public.profiles(student_id);
CREATE INDEX IF NOT EXISTS idx_profiles_full_name ON public.profiles(full_name);

-- 5. 4-Category Quiz Scores Table (Daily, Weekly, Monthly, All-Time Scores)
CREATE TABLE IF NOT EXISTS public.quiz_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  user_name TEXT DEFAULT 'শিক্ষার্থী',
  student_id TEXT,
  avatar_url TEXT,
  today_score NUMERIC DEFAULT 0,
  week_score NUMERIC DEFAULT 0,
  month_score NUMERIC DEFAULT 0,
  all_time_score NUMERIC DEFAULT 0,
  score NUMERIC DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT unique_user_quiz_score UNIQUE (user_id)
);

-- If you already had quiz_scores table, add the 4 score columns:
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS user_name TEXT DEFAULT 'শিক্ষার্থী';
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS student_id TEXT;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS today_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS week_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS month_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS all_time_score NUMERIC DEFAULT 0;
ALTER TABLE public.quiz_scores ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

ALTER TABLE public.quiz_scores ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public quiz scores viewable by all" ON public.quiz_scores;
DROP POLICY IF EXISTS "Users can upsert own quiz score" ON public.quiz_scores;
CREATE POLICY "Public quiz scores viewable by all" ON public.quiz_scores FOR SELECT USING (true);
CREATE POLICY "Users can upsert own quiz score" ON public.quiz_scores FOR ALL USING (true);
CREATE INDEX IF NOT EXISTS idx_quiz_scores_user_id ON public.quiz_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_scores_all_time ON public.quiz_scores(all_time_score DESC);

-- 6. Questions Table SVG / Diagram / Image Columns, Sequence Sync & Storage Bucket
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS "questionImage" TEXT,
  ADD COLUMN IF NOT EXISTS "optionImages" JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS "explanationImage" TEXT;

SELECT setval(
  pg_get_serial_sequence('public.questions', 'id'),
  COALESCE((SELECT MAX(id) FROM public.questions), 1),
  true
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('mcq-images', 'mcq-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read mcq-images" ON storage.objects;
DROP POLICY IF EXISTS "Public upload mcq-images" ON storage.objects;
DROP POLICY IF EXISTS "Public update mcq-images" ON storage.objects;
DROP POLICY IF EXISTS "Public delete mcq-images" ON storage.objects;

CREATE POLICY "Public read mcq-images" ON storage.objects FOR SELECT USING (bucket_id = 'mcq-images');
CREATE POLICY "Public upload mcq-images" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'mcq-images');
CREATE POLICY "Public update mcq-images" ON storage.objects FOR UPDATE USING (bucket_id = 'mcq-images');
CREATE POLICY "Public delete mcq-images" ON storage.objects FOR DELETE USING (bucket_id = 'mcq-images');`}</pre>
                  </div>
                </div>
              )}

            </div>
  );
}
