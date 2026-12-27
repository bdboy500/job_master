"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  Send,
  ShieldCheck,
} from "lucide-react";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const [step, setStep] = useState<"request" | "verify" | "done">("request");
  const [identifier, setIdentifier] = useState(initialEmail);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (initialEmail && !identifier) {
      setIdentifier(initialEmail);
    }
  }, [initialEmail, identifier]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanId = identifier.trim();
    if (!cleanId) {
      setErrorMsg("অনুগ্রহ করে আপনার নিবন্ধিত ইমেইল বা মোবাইল নম্বর দিন।");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/user/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send-reset-otp",
          identifier: cleanId,
        }),
      });
      const data = await res.json();

      if (!data.success) {
        setErrorMsg(data.error || "কোড পাঠানো সম্ভব হয়নি।");
        if (typeof data.cooldownSeconds === "number" && data.cooldownSeconds > 0) {
          setCooldown(data.cooldownSeconds);
        }
        return;
      }

      setMaskedEmail(data.emailMasked || cleanId);
      setCooldown(typeof data.cooldownSeconds === "number" ? data.cooldownSeconds : 60);
      setStep("verify");
      setSuccessMsg(
        data.message || "আপনার ইমেইলে ৬ ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে।"
      );
    } catch {
      setErrorMsg("সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanId = identifier.trim();
    const cleanCode = otpCode.trim();
    const cleanPass = newPassword.trim();
    const cleanConfirm = confirmPassword.trim();

    if (!/^\d{6}$/.test(cleanCode)) {
      setErrorMsg("অনুগ্রহ করে ইমেইলে পাঠানো ৬ ডিজিটের কোডটি দিন।");
      return;
    }
    if (cleanPass.length < 6) {
      setErrorMsg("নতুন পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (cleanPass !== cleanConfirm) {
      setErrorMsg("নতুন পাসওয়ার্ড ও নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/user/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset-password-otp",
          identifier: cleanId,
          code: cleanCode,
          newPassword: cleanPass,
        }),
      });
      const data = await res.json();

      if (!data.success) {
        setErrorMsg(data.error || "পাসওয়ার্ড পরিবর্তন করা যায়নি।");
        return;
      }

      setSuccessMsg(data.message || "আপনার নতুন পাসওয়ার্ড সফলভাবে সেট হয়েছে!");
      setStep("done");
    } catch {
      setErrorMsg("সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-[#FF7A18] to-[#EA580C] px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold leading-tight">
                পাসওয়ার্ড রিসেট
              </h1>
              <p className="text-xs text-orange-100 mt-0.5">
                ইমেইল কোডের মাধ্যমে সহজ ও নিরাপদ রিসেট
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-bold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs font-bold flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {step === "request" && (
            <form onSubmit={handleSendCode} className="space-y-4">
              <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                আপনার অ্যাকাউন্টের <strong>ইমেইল</strong> অথবা <strong>মোবাইল নম্বর</strong> লিখুন। আমরা আপনার নিবন্ধিত ইমেইলে ৬ ডিজিটের একটি কোড পাঠাব।
              </p>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 block pl-1">
                  ইমেইল বা মোবাইল নম্বর
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="example@gmail.com / 017XXXXXXXX"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:bg-white focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || cooldown > 0}
                className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#e05d00] disabled:bg-slate-300 text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>কোড পাঠানো হচ্ছে...</span>
                  </>
                ) : cooldown > 0 ? (
                  <span>{cooldown} সেকেন্ড পর আবার চেষ্টা করুন</span>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>ইমেইলে কোড পাঠান</span>
                  </>
                )}
              </button>
            </form>
          )}

          {step === "verify" && (
            <form onSubmit={handleResetPassword} className="space-y-3.5">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold truncate">
                    ইমেইল: <span className="font-mono">{maskedEmail}</span>
                  </span>
                  <button
                    type="button"
                    disabled={isLoading || cooldown > 0}
                    onClick={() => handleSendCode()}
                    className="text-[#FF6A00] disabled:text-slate-400 font-bold flex items-center gap-1 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{cooldown > 0 ? `${cooldown}s` : "আবার পাঠান"}</span>
                  </button>
                </div>
                <p className="text-[11px] text-amber-800/90">
                  ইনবক্সে না পেলে স্প্যাম (Spam) ফোল্ডার চেক করুন।
                </p>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block pl-1">
                  ৬ ডিজিটের কোড
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                  className="w-full px-4 py-3 bg-white border-2 border-orange-200 focus:border-[#FF6A00] rounded-2xl text-base font-mono font-black text-slate-900 tracking-[0.35em] text-center outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block pl-1">
                  নতুন পাসওয়ার্ড
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষর"
                    className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:bg-white focus:border-[#FF6A00] outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 block pl-1">
                  নতুন পাসওয়ার্ড নিশ্চিত করুন
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="পুনরায় পাসওয়ার্ড লিখুন"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:bg-white focus:border-[#FF6A00] outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#e05d00] disabled:bg-slate-300 text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>সেভ হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>পাসওয়ার্ড পরিবর্তন করুন</span>
                  </>
                )}
              </button>
            </form>
          )}

          {step === "done" && (
            <div className="text-center space-y-4 py-2">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                এখন আপনার নতুন পাসওয়ার্ড দিয়ে সহজেই লগইন করতে পারবেন।
              </p>
              <Link
                href="/"
                className="inline-flex w-full py-3.5 bg-[#FF6A00] hover:bg-[#e05d00] text-white font-bold text-sm rounded-2xl items-center justify-center gap-2 transition-all"
              >
                <span>হোম ও লগইনে যান</span>
              </Link>
            </div>
          )}

          {step !== "done" && (
            <div className="pt-2 border-t border-slate-100 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#FF6A00] transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>হোম পেজে ফিরে যান</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f8fafc]" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
