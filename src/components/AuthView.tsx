"use client";

import React from "react";
import { Mail, Sparkles } from "lucide-react";
import type { UserProfile } from "../lib/user_profiles";
import { useAuthFlow } from "../hooks/useAuthFlow";
import {
  AuthAlerts,
  GoogleSignInButton,
  OAuthPopupFallback,
  PasswordResetFlow,
  SignInForm,
  SignUpForm,
  HelplineFooter,
} from "./auth/AuthSharedUI";

interface AuthViewProps {
  onBack: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialMode?: "signin" | "signup";
  onModeChange?: (mode: "signin" | "signup") => void;
  noticeMessage?: string;
}

export default function AuthView({
  onAuthSuccess,
  initialMode = "signin",
  onModeChange,
  noticeMessage,
}: AuthViewProps) {
  const auth = useAuthFlow({
    initialMode,
    isActive: true,
    onAuthSuccess,
    onModeChange,
    locale: "en",
    resetEmailFormOnSignInSwitch: true,
    logContext: "AuthView",
  });

  const isCenteredSignIn = auth.mode === "signin" && !auth.showEmailSignInForm;

  return (
    <div
      className={`w-full max-w-md mx-auto px-2 sm:px-3 selection:bg-blue-600 selection:text-white animate-fade-in text-left flex flex-col transition-all duration-300 ${
        isCenteredSignIn
          ? "min-h-[calc(100dvh-195px)] sm:min-h-[calc(100dvh-210px)] md:min-h-[calc(100dvh-135px)] justify-center py-6"
          : "justify-start pt-4 sm:pt-6 pb-10"
      }`}
    >
      {/* Top Site Logo & Tagline */}
      <div className="flex flex-col items-center text-center mb-6 sm:mb-7">
        <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-white shadow-md border border-slate-100 p-1 flex items-center justify-center overflow-hidden mb-4">
          <img
            src="/api/icons/icon-192.png"
            alt="Job Master Logo"
            className="w-full h-full object-contain rounded-full"
            onError={(e) => {
              const target = e.currentTarget;
              if (!target.dataset.fallback) {
                target.dataset.fallback = "1";
                target.src = "/icon.svg";
              }
            }}
          />
        </div>
        {noticeMessage && (
          <div className="mb-3 px-3 py-1.5 rounded-2xl bg-blue-50 border border-blue-200/80 text-blue-900 text-[11px] sm:text-xs font-extrabold leading-snug max-w-full whitespace-nowrap shadow-2xs flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
            <span>{noticeMessage}</span>
          </div>
        )}
        {auth.mode === "signin" ? (
          <h2 className="text-[14.5px] sm:text-[15.5px] font-normal text-slate-600 leading-relaxed max-w-[340px] mx-auto px-2">
            <span className="block">সহজে সাইন ইন করতে</span>
            <span className="block">Sign in With Google ক্লিক করুন</span>
          </h2>
        ) : (
          <p className="text-xs sm:text-[13px] font-semibold text-slate-500 mt-1">
            নতুন অ্যাকাউন্ট তৈরি করুন — সাথে সাথেই অটো লগইন হবে
          </p>
        )}
      </div>

      {/* Alert messages */}
      <AuthAlerts errorMsg={auth.errorMsg} successMsg={auth.successMsg} variant="view" />

      {/* Primary Sign In Choice Buttons (Always shown first on Sign In screen) */}
      {auth.mode === "signin" && (
        <div className="space-y-4 sm:space-y-4.5 mb-4">
          <GoogleSignInButton
            onClick={auth.handleGoogleSignIn}
            disabled={auth.isLoading}
            isGoogleLoading={auth.isGoogleLoading}
            variant="view"
          />

          <OAuthPopupFallback
            url={auth.oauthPopupUrl}
            onOpen={() => auth.setIsGoogleLoading(true)}
            variant="view"
          />

          <button
            type="button"
            onClick={auth.toggleEmailSignInForm}
            disabled={auth.isGoogleLoading}
            className={`w-full py-3.5 sm:py-4 px-5 rounded-2xl border font-bold text-[16px] sm:text-[17px] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-3.5 shadow-xs disabled:opacity-60 ${
              auth.showEmailSignInForm
                ? "bg-[#129AE8] border-[#129AE8] text-white shadow-blue-600/20"
                : "bg-white hover:bg-blue-50/60 border-blue-200 text-slate-800"
            }`}
          >
            <Mail
              className={`w-5.5 h-5.5 sm:w-6 sm:h-6 shrink-0 ${
                auth.showEmailSignInForm ? "text-white" : "text-[#129AE8]"
              }`}
            />
            <span>Sign in With Email</span>
          </button>

          {!auth.isResetPasswordView && (
            <div className="text-center pt-0.5">
              <button
                type="button"
                onClick={() => auth.openResetPassword(true)}
                className="text-xs font-bold text-[#129AE8] hover:underline cursor-pointer"
              >
                পাসওয়ার্ড ভুলে গেছেন? ইমেইল থেকে রিসেট করুন
              </button>
            </div>
          )}
        </div>
      )}

      {/* FORGOT / RESET PASSWORD VIEW (SECURE OTP VERIFICATION) */}
      {auth.showEmailSignInForm && auth.isResetPasswordView && auth.mode === "signin" && (
        <PasswordResetFlow
          variant="view"
          resetStep={auth.resetStep}
          resetIdentifier={auth.resetIdentifier}
          setResetIdentifier={auth.setResetIdentifier}
          resetOtpCode={auth.resetOtpCode}
          setResetOtpCode={auth.setResetOtpCode}
          resetMaskedEmail={auth.resetMaskedEmail}
          resetNewPassword={auth.resetNewPassword}
          setResetNewPassword={auth.setResetNewPassword}
          resetConfirmPassword={auth.resetConfirmPassword}
          setResetConfirmPassword={auth.setResetConfirmPassword}
          showResetPassword={auth.showResetPassword}
          setShowResetPassword={auth.setShowResetPassword}
          isResetting={auth.isResetting}
          resetErrorMsg={auth.resetErrorMsg}
          resetSuccessMsg={auth.resetSuccessMsg}
          resetCooldown={auth.resetCooldown}
          onSendOtp={auth.handleSendResetOtp}
          onConfirmReset={auth.handleConfirmResetPassword}
          onBack={auth.closeResetPassword}
        />
      )}

      {/* SIGN IN FORM (Collapsed until "Sign in With Email" is clicked) */}
      {auth.showEmailSignInForm && !auth.isResetPasswordView && auth.mode === "signin" && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs animate-fade-in">
          <SignInForm
            variant="view"
            email={auth.email}
            setEmail={auth.setEmail}
            password={auth.password}
            setPassword={auth.setPassword}
            showPassword={auth.showSignInPassword}
            setShowPassword={auth.setShowSignInPassword}
            isLoading={auth.isLoading}
            isSubmitting={auth.isSubmitting}
            onSubmit={auth.handleSignIn}
            onForgotPassword={() => auth.openResetPassword(false)}
          />

          <div className="mt-5 pt-4 border-t border-slate-200 text-center text-xs sm:text-sm font-semibold text-slate-600">
            <p>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => auth.handleModeSwitch("signup")}
                className="text-[#129AE8] font-black hover:underline cursor-pointer ml-1"
              >
                Sign Up
              </button>
            </p>
          </div>
        </div>
      )}

      {/* SIGN UP FORM */}
      {auth.mode === "signup" && (
        <>
          <SignUpForm
            variant="view"
            fullName={auth.fullName}
            setFullName={auth.setFullName}
            email={auth.email}
            setEmail={auth.setEmail}
            password={auth.password}
            setPassword={auth.setPassword}
            confirmPassword={auth.confirmPassword}
            setConfirmPassword={auth.setConfirmPassword}
            showPassword={auth.showSignUpPassword}
            setShowPassword={auth.setShowSignUpPassword}
            showConfirmPassword={auth.showSignUpConfirmPassword}
            setShowConfirmPassword={auth.setShowSignUpConfirmPassword}
            isLoading={auth.isLoading}
            isSubmitting={auth.isSubmitting}
            onSubmit={auth.handleSignUp}
          />

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase font-extrabold">
              <span className="bg-slate-50 px-3 text-slate-400">OR</span>
            </div>
          </div>

          <GoogleSignInButton
            onClick={auth.handleGoogleSignIn}
            disabled={auth.isLoading}
            isGoogleLoading={auth.isGoogleLoading}
            variant="view"
          />

          <OAuthPopupFallback
            url={auth.oauthPopupUrl}
            onOpen={() => auth.setIsGoogleLoading(true)}
            variant="view"
            spacingClass="mt-4"
          />

          <div className="mt-6 pt-5 border-t border-slate-200 text-center text-xs sm:text-sm font-semibold text-slate-600">
            <p>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => auth.handleModeSwitch("signin")}
                className="text-[#129AE8] font-black hover:underline cursor-pointer ml-1"
              >
                Sign In
              </button>
            </p>
          </div>
        </>
      )}

      {/* Helpline Footer */}
      <HelplineFooter />
    </div>
  );
}
