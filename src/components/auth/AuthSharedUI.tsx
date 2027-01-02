"use client";

import React from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
  ShieldCheck,
  Send,
  RefreshCw,
  LogIn,
  UserPlus,
} from "lucide-react";

type AuthVariant = "view" | "modal";

function getInputClass(variant: AuthVariant, hasRightIcon = false) {
  if (variant === "modal") {
    return `w-full pl-10 ${hasRightIcon ? "pr-10" : "pr-4"} py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:bg-white focus:border-[#129AE8] focus:ring-2 focus:ring-blue-600/20 outline-none transition-all`;
  }
  return `w-full pl-11 ${hasRightIcon ? "pr-11" : "pr-4"} py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#129AE8] focus:ring-2 focus:ring-blue-600/20 outline-none transition-all`;
}

function getLabelClass(variant: AuthVariant) {
  return variant === "modal"
    ? "text-[11px] font-extrabold text-slate-600 uppercase block pl-1"
    : "text-xs font-black text-slate-700 uppercase tracking-wider block pl-1";
}

function getLeftIconClass(variant: AuthVariant) {
  return variant === "modal"
    ? "w-4 h-4 text-slate-400 absolute left-3.5 top-3"
    : "w-4 h-4 text-slate-400 absolute left-4 top-3.5";
}

function getEyeBtnClass(variant: AuthVariant) {
  return variant === "modal"
    ? "absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer p-0.5"
    : "absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer p-1";
}

export function AuthAlerts({
  errorMsg,
  successMsg,
  variant = "view",
  compact = false,
}: {
  errorMsg: string;
  successMsg: string;
  variant?: AuthVariant;
  compact?: boolean;
}) {
  const isModal = variant === "modal";
  const boxPadding = compact
    ? "p-2.5 rounded-xl text-xs"
    : isModal
    ? "p-3 rounded-xl text-xs"
    : "mb-4 p-3.5 rounded-2xl text-xs sm:text-sm";
  const iconSize = compact ? "w-3.5 h-3.5" : "w-4 h-4";

  return (
    <>
      {errorMsg && (
        <div
          className={`${boxPadding} bg-rose-50 border border-rose-200 text-rose-700 font-bold flex items-start gap-2 animate-shake`}
        >
          <AlertCircle className={`${iconSize} shrink-0 text-rose-600 mt-0.5`} />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div
          className={`${boxPadding} bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold flex items-center gap-2 animate-fade-in`}
        >
          <CheckCircle2 className={`${iconSize} shrink-0 text-emerald-600`} />
          <span>{successMsg}</span>
        </div>
      )}
    </>
  );
}

export function GoogleSignInButton({
  onClick,
  disabled,
  isGoogleLoading,
  variant = "view",
}: {
  onClick: () => void;
  disabled: boolean;
  isGoogleLoading: boolean;
  variant?: AuthVariant;
}) {
  const isModal = variant === "modal";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={
        isModal
          ? "w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl border border-slate-200 shadow-2xs hover:shadow-xs active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2.5 disabled:opacity-60"
          : "w-full py-3.5 sm:py-4 px-5 bg-white hover:bg-slate-50 text-slate-800 font-bold text-[16px] sm:text-[17px] rounded-2xl border border-slate-200 shadow-xs hover:shadow-sm active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-3.5 disabled:opacity-60"
      }
    >
      {isGoogleLoading ? (
        <>
          <div
            className={`${
              isModal ? "w-4 h-4" : "w-5 h-5"
            } border-2 border-[#129AE8] border-t-transparent rounded-full animate-spin`}
          />
          <span className="text-[#129AE8] font-bold">Connecting with Google...</span>
        </>
      ) : (
        <>
          <svg
            className={isModal ? "w-4 h-4" : "w-7.5 h-7.5 sm:w-8 sm:h-8 shrink-0"}
            viewBox="0 0 24 24"
          >
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Sign in With Google</span>
        </>
      )}
    </button>
  );
}

export function OAuthPopupFallback({
  url,
  onOpen,
  variant = "view",
  spacingClass = "",
}: {
  url: string | null;
  onOpen: () => void;
  variant?: AuthVariant;
  spacingClass?: string;
}) {
  if (!url) return null;
  const isModal = variant === "modal";

  return (
    <div
      className={`${spacingClass} p-3 bg-amber-50/90 border border-amber-200 ${
        isModal ? "rounded-xl" : "rounded-2xl"
      } text-center animate-fade-in`}
    >
      <p
        className={`${
          isModal ? "text-[11px] mb-1.5 leading-snug" : "text-xs mb-2"
        } text-amber-900 font-bold`}
      >
        Popup window blocked. Click below to continue:
      </p>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-1.5 ${
          isModal
            ? "px-3.5 py-1.5 text-[11px] rounded-lg shadow-xs"
            : "px-4 py-2 text-xs rounded-xl"
        } bg-[#129AE8] hover:bg-[#0E82C6] text-white font-black transition-all`}
        onClick={onOpen}
      >
        Open Google Sign In Window
      </a>
    </div>
  );
}

export function PasswordResetFlow({
  variant = "view",
  resetStep,
  resetIdentifier,
  setResetIdentifier,
  resetOtpCode,
  setResetOtpCode,
  resetMaskedEmail,
  resetNewPassword,
  setResetNewPassword,
  resetConfirmPassword,
  setResetConfirmPassword,
  showResetPassword,
  setShowResetPassword,
  isResetting,
  resetErrorMsg,
  resetSuccessMsg,
  resetCooldown,
  onSendOtp,
  onConfirmReset,
  onBack,
}: {
  variant?: AuthVariant;
  resetStep: "request" | "verify";
  resetIdentifier: string;
  setResetIdentifier: (v: string) => void;
  resetOtpCode: string;
  setResetOtpCode: (v: string) => void;
  resetMaskedEmail: string;
  resetNewPassword: string;
  setResetNewPassword: (v: string) => void;
  resetConfirmPassword: string;
  setResetConfirmPassword: (v: string) => void;
  showResetPassword: boolean;
  setShowResetPassword: (v: boolean) => void;
  isResetting: boolean;
  resetErrorMsg: string;
  resetSuccessMsg: string;
  resetCooldown: number;
  onSendOtp: (e?: React.FormEvent) => void;
  onConfirmReset: (e: React.FormEvent) => void;
  onBack: () => void;
}) {
  const isModal = variant === "modal";
  const inputCls = getInputClass(variant);
  const passwordInputCls = getInputClass(variant, true);
  const labelCls = getLabelClass(variant);
  const iconCls = getLeftIconClass(variant);

  return (
    <div className={`${isModal ? "space-y-3.5 text-left" : "space-y-4"} animate-fade-in`}>
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-2">
          <div className={`${isModal ? "p-1.5 rounded-lg" : "p-2 rounded-xl"} bg-blue-50 text-[#129AE8]`}>
            <KeyRound className={isModal ? "w-4 h-4" : "w-5 h-5"} />
          </div>
          <div>
            <h3 className={`font-black text-slate-900 ${isModal ? "text-xs sm:text-sm" : "text-sm"}`}>
              নিরাপদ পাসওয়ার্ড রিসেট (Email OTP)
            </h3>
            <p className={isModal ? "text-[10px] text-slate-400" : "text-[11px] font-bold text-slate-400"}>
              {resetStep === "request"
                ? "নিবন্ধিত ইমেইলে ভেরিফিকেশন কোড পাঠানো হবে"
                : isModal
                ? "মেইলের ৬-ডিজিটের কোড দিয়ে নতুন পাসওয়ার্ড দিন"
                : "মেইলের ৬-ডিজিটের কোড সাবমিট করে নতুন পাসওয়ার্ড দিন"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className={`${
            isModal ? "px-2.5 py-1 rounded-lg font-bold" : "px-3 py-1.5 rounded-xl font-extrabold"
          } bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs flex items-center gap-1 cursor-pointer transition-all`}
        >
          <ArrowLeft className={isModal ? "w-3 h-3" : "w-3.5 h-3.5"} />
          <span>Back</span>
        </button>
      </div>

      <AuthAlerts
        errorMsg={resetErrorMsg}
        successMsg={resetSuccessMsg}
        variant={variant}
        compact
      />

      {resetStep === "request" && (
        <form onSubmit={onSendOtp} className={isModal ? "space-y-3" : "space-y-3.5"}>
          <div
            className={`${
              isModal ? "p-2.5 rounded-xl text-[11px]" : "p-3 rounded-2xl text-xs space-y-1"
            } bg-blue-50/80 border border-blue-200 text-blue-800`}
          >
            <p className={`${isModal ? "font-bold gap-1" : "font-black gap-1.5"} flex items-center`}>
              <ShieldCheck className={`${isModal ? "w-3.5 h-3.5" : "w-4 h-4"} text-blue-600`} />
              <span>ইমেইল ভেরিফিকেশন সুরক্ষা</span>
            </p>
            <p className={`${isModal ? "text-[10px] mt-0.5" : "text-[11px] leading-relaxed"} text-blue-700`}>
              {isModal
                ? "অনুমোদনহীন পাসওয়ার্ড পরিবর্তন রোধ করতে আপনার নিবন্ধিত মেইলে ৬-ডিজিটের কোড পাঠানো হবে।"
                : "অন্য কেউ যাতে অনুমতি ছাড়া আপনার একাউন্টের পাসওয়ার্ড পরিবর্তন করতে না পারে, সেজন্য আপনার নিবন্ধিত মেইলে একটি ৬-ডিজিটের ওটিপি (OTP) পাঠানো হবে।"}
            </p>
          </div>

          <div className={isModal ? "space-y-1" : "space-y-1.5"}>
            <label className={labelCls}>
              {isModal
                ? "Registered Email or Phone *"
                : "Registered Email or Phone (নিবন্ধিত ইমেইল বা মোবাইল) *"}
            </label>
            <div className="relative">
              <User className={iconCls} />
              <input
                type="text"
                required
                value={resetIdentifier}
                onChange={(e) => setResetIdentifier(e.target.value)}
                placeholder="example@gmail.com / 017XXXXXXXX"
                className={inputCls}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isResetting}
            className={`w-full ${
              isModal
                ? "py-2.5 text-xs rounded-xl shadow-md gap-1.5"
                : "py-3.5 text-sm rounded-2xl gap-2"
            } bg-[#129AE8] hover:bg-[#0E82C6] disabled:bg-slate-300 text-white font-black active:scale-98 transition-all cursor-pointer flex items-center justify-center mt-2`}
          >
            {isResetting ? (
              <>
                <div
                  className={`${
                    isModal ? "w-3.5 h-3.5" : "w-4 h-4"
                  } border-2 border-white border-t-transparent rounded-full animate-spin`}
                />
                <span>{isModal ? "কোড পাঠানো হচ্ছে..." : "ভেরিফিকেশন কোড পাঠানো হচ্ছে..."}</span>
              </>
            ) : (
              <>
                <Send className={isModal ? "w-3.5 h-3.5" : "w-4 h-4"} />
                <span>
                  {isModal
                    ? "মেইলে কোড পাঠান (Send Code)"
                    : "মেইলে ভেরিফিকেশন কোড পাঠান (Send Code)"}
                </span>
              </>
            )}
          </button>
        </form>
      )}

      {resetStep === "verify" && (
        <form onSubmit={onConfirmReset} className={`${isModal ? "space-y-3" : "space-y-3.5"} animate-fade-in`}>
          <div
            className={`${
              isModal ? "p-2 rounded-xl text-[11px]" : "p-3 rounded-2xl text-xs"
            } bg-amber-50 border border-amber-200/90 text-amber-900 space-y-1`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={isModal ? "font-bold" : "font-extrabold"}>
                কোড পাঠানো হয়েছে:{" "}
                <span className="font-mono font-bold text-slate-900">{resetMaskedEmail}</span>
              </span>
              <button
                type="button"
                disabled={isResetting || resetCooldown > 0}
                onClick={() => onSendOtp()}
                className={`text-[#129AE8] disabled:text-slate-400 hover:underline flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed font-bold shrink-0 ${
                  isModal ? "text-[10px]" : ""
                }`}
              >
                <RefreshCw className={isModal ? "w-2.5 h-2.5" : "w-3 h-3"} />
                <span>{resetCooldown > 0 ? `${resetCooldown}s` : "আবার পাঠান"}</span>
              </button>
            </div>
            <p
              className={`${
                isModal
                  ? "text-[10px] px-2 py-1 rounded"
                  : "text-[11px] px-2.5 py-1.5 rounded-lg mt-1"
              } text-slate-500 bg-slate-100/80 font-medium`}
            >
              {isModal
                ? "📩 আপনার ইমেইলে পাঠানো ৬-ডিজিটের কোড দিন (ইনবক্স বা স্প্যাম ফোল্ডার দেখুন)।"
                : "📩 আপনার মেইলে পাঠানো ৬-ডিজিটের কোডটি নিচে দিন। যদি ইনবক্সে না পান, স্প্যাম (Spam) ফোল্ডার চেক করুন।"}
            </p>
          </div>

          <div className={isModal ? "space-y-1" : "space-y-1.5"}>
            <label className={labelCls}>
              {isModal
                ? "6-Digit Code (মেইলের ৬ ডিজিট কোড) *"
                : "6-Digit Verification Code (৬-ডিজিটের ওটিপি কোড) *"}
            </label>
            <div className="relative">
              <KeyRound className={iconCls} />
              <input
                type="text"
                required
                maxLength={6}
                value={resetOtpCode}
                onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className={`w-full ${
                  isModal ? "pl-10 pr-4 py-2.5 rounded-xl text-sm" : "pl-11 pr-4 py-3 rounded-2xl text-base"
                } bg-white border-2 border-blue-200 focus:border-[#129AE8] font-mono font-black text-slate-900 tracking-widest text-center outline-none transition-all`}
              />
            </div>
          </div>

          <div className={isModal ? "space-y-1" : "space-y-1.5"}>
            <label className={labelCls}>New Password (নতুন পাসওয়ার্ড) *</label>
            <div className="relative">
              <Lock className={iconCls} />
              <input
                type={showResetPassword ? "text" : "password"}
                required
                value={resetNewPassword}
                onChange={(e) => setResetNewPassword(e.target.value)}
                placeholder={isModal ? "কমপক্ষে ৬ অক্ষর" : "কমপক্ষে ৬ অক্ষর লিখুন"}
                className={passwordInputCls}
              />
              <button
                type="button"
                onClick={() => setShowResetPassword(!showResetPassword)}
                className={getEyeBtnClass(variant)}
                tabIndex={-1}
                aria-label={showResetPassword ? "Hide password" : "Show password"}
              >
                {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className={isModal ? "space-y-1" : "space-y-1.5"}>
            <label className={labelCls}>
              {isModal ? "Confirm New Password *" : "Confirm New Password (নিশ্চিতকরণ) *"}
            </label>
            <div className="relative">
              <Lock className={iconCls} />
              <input
                type={showResetPassword ? "text" : "password"}
                required
                value={resetConfirmPassword}
                onChange={(e) => setResetConfirmPassword(e.target.value)}
                placeholder={isModal ? "পুনরায় পাসওয়ার্ড লিখুন" : "আবারও একই পাসওয়ার্ড লিখুন"}
                className={inputCls}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isResetting}
            className={`w-full ${
              isModal
                ? "py-2.5 text-xs rounded-xl shadow-md gap-1"
                : "py-3.5 text-sm rounded-2xl gap-2"
            } bg-[#129AE8] hover:bg-[#0E82C6] disabled:bg-slate-300 text-white font-black active:scale-98 transition-all cursor-pointer flex items-center justify-center mt-2`}
          >
            {isResetting ? (
              <>
                <div
                  className={`${
                    isModal ? "w-3.5 h-3.5" : "w-4 h-4"
                  } border-2 border-white border-t-transparent rounded-full animate-spin`}
                />
                <span>{isModal ? "পাসওয়ার্ড সেভ হচ্ছে..." : "যাচাই ও পাসওয়ার্ড সেভ হচ্ছে..."}</span>
              </>
            ) : (
              <>
                <ShieldCheck className={isModal ? "w-3.5 h-3.5" : "w-4 h-4"} />
                <span>
                  {isModal
                    ? "কোড সাবমিট ও পাসওয়ার্ড সেভ করুন"
                    : "কোড সাবমিট ও পাসওয়ার্ড পরিবর্তন করুন"}
                </span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}

export function SignInForm({
  variant = "view",
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  isLoading,
  isSubmitting,
  onSubmit,
  onForgotPassword,
}: {
  variant?: AuthVariant;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  isLoading: boolean;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onForgotPassword: () => void;
}) {
  const isModal = variant === "modal";
  const inputCls = getInputClass(variant);
  const passwordInputCls = getInputClass(variant, true);
  const labelCls = getLabelClass(variant);
  const iconCls = getLeftIconClass(variant);

  return (
    <form onSubmit={onSubmit} className={isModal ? "space-y-3.5" : "space-y-4"}>
      <div className={isModal ? "space-y-1" : "space-y-1.5"}>
        <label className={labelCls}>Email or Phone</label>
        <div className="relative">
          <Mail className={iconCls} />
          <input
            type="text"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@gmail.com / 017XXXXXXXX"
            className={inputCls}
          />
        </div>
      </div>

      <div className={isModal ? "space-y-1" : "space-y-1.5"}>
        <div className="flex items-center justify-between pl-1 pr-1">
          <label className={labelCls.replace(" pl-1", "")}>Password</label>
          <button
            type="button"
            onClick={onForgotPassword}
            className={`${
              isModal ? "text-[10px]" : "text-[11px]"
            } font-black text-[#129AE8] hover:underline cursor-pointer`}
          >
            Forgot Password? (পাসওয়ার্ড ভুলে গেছেন?)
          </button>
        </div>
        <div className="relative">
          <Lock className={iconCls} />
          <input
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={passwordInputCls}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={getEyeBtnClass(variant)}
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full ${
          isModal
            ? "py-3 text-xs sm:text-sm rounded-xl shadow-md shadow-blue-600/20 mt-2"
            : "py-3.5 text-sm rounded-2xl mt-4"
        } bg-[#129AE8] hover:bg-[#0E82C6] text-white font-black active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50`}
      >
        {isSubmitting ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Signing in...</span>
          </>
        ) : (
          <>
            {isModal && <LogIn className="w-4 h-4" />}
            <span>Sign In</span>
          </>
        )}
      </button>
    </form>
  );
}

export function SignUpForm({
  variant = "view",
  fullName,
  setFullName,
  email,
  setEmail,
  password,
  setPassword,
  confirmPassword,
  setConfirmPassword,
  showPassword,
  setShowPassword,
  showConfirmPassword,
  setShowConfirmPassword,
  isLoading,
  isSubmitting,
  onSubmit,
}: {
  variant?: AuthVariant;
  fullName: string;
  setFullName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  showPassword: boolean;
  setShowPassword: (v: boolean) => void;
  showConfirmPassword: boolean;
  setShowConfirmPassword: (v: boolean) => void;
  isLoading: boolean;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const isModal = variant === "modal";
  const inputCls = getInputClass(variant);
  const passwordInputCls = getInputClass(variant, true);
  const labelCls = getLabelClass(variant);
  const iconCls = getLeftIconClass(variant);

  return (
    <form onSubmit={onSubmit} className={isModal ? "space-y-3" : "space-y-3.5"}>
      <div className={isModal ? "space-y-1" : "space-y-1.5"}>
        <label className={labelCls}>Full Name *</label>
        <div className="relative">
          <User className={iconCls} />
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            className={inputCls}
          />
        </div>
      </div>

      <div className={isModal ? "space-y-1" : "space-y-1.5"}>
        <label className={labelCls}>Email Address *</label>
        <div className="relative">
          <Mail className={iconCls} />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@gmail.com"
            className={inputCls}
          />
        </div>
      </div>

      <div className={isModal ? "space-y-1" : "space-y-1.5"}>
        <label className={labelCls}>Password *</label>
        <div className="relative">
          <Lock className={iconCls} />
          <input
            type={showPassword ? "text" : "password"}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className={passwordInputCls}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className={getEyeBtnClass(variant)}
            tabIndex={-1}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className={isModal ? "space-y-1" : "space-y-1.5"}>
        <label className={labelCls}>Confirm Password *</label>
        <div className="relative">
          <Lock className={iconCls} />
          <input
            type={showConfirmPassword ? "text" : "password"}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            className={passwordInputCls}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className={getEyeBtnClass(variant)}
            tabIndex={-1}
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
          >
            {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className={`w-full ${
          isModal
            ? "py-3 text-xs sm:text-sm rounded-xl shadow-md shadow-blue-600/20 mt-2"
            : "py-3.5 text-sm rounded-2xl mt-4"
        } bg-[#129AE8] hover:bg-[#0E82C6] text-white font-black active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50`}
      >
        {isSubmitting ? (
          <>
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            <span>Creating account...</span>
          </>
        ) : (
          <>
            {isModal && <UserPlus className="w-4 h-4" />}
            <span>Sign Up</span>
          </>
        )}
      </button>
    </form>
  );
}

export function HelplineFooter() {
  return (
    <div className="mt-7 pt-4 border-t border-slate-200/80 text-center">
      <p className="text-[11px] sm:text-xs font-normal text-slate-500 mb-1.5">
        সাইন ইন করতে সমস্যা হলে WhatsApp নাম্বারে মেসেজ দিন
      </p>
      <a
        href="https://wa.me/8801830235681"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-1.5 text-xs sm:text-[13px] font-semibold text-slate-700 hover:text-[#1DA851] transition-colors"
      >
        <svg viewBox="0 0 32 32" className="w-4 h-4 shrink-0" aria-hidden="true">
          <circle cx="16" cy="16" r="15" fill="#25D366" />
          <path
            fill="#FFFFFF"
            d="M23.5 18.9c-.4-.2-2.2-1.1-2.5-1.2-.3-.1-.6-.2-.8.2-.2.4-.9 1.2-1.1 1.4-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.9-1.8-1.1-.9-1.8-2.1-2-2.5-.2-.4 0-.6.2-.8.2-.2.4-.4.5-.6.2-.2.2-.4.3-.6.1-.2 0-.4-.1-.6-.1-.2-.8-2-1.1-2.7-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.6c.2.2 2.4 3.7 5.8 5.2.8.3 1.5.5 2 .7.8.2 1.6.2 2.2.1.7-.1 2.2-.9 2.5-1.7.3-.9.3-1.6.2-1.7-.1-.2-.3-.3-.7-.5z"
          />
        </svg>
        <span>হেল্পলাইনঃ 01830-235681 (10Am-11PM)</span>
      </a>
    </div>
  );
}
