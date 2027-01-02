"use client";

import React from "react";
import { X, LogIn, UserPlus } from "lucide-react";
import type { UserProfile } from "../lib/user_profiles";
import { useAuthFlow } from "../hooks/useAuthFlow";
import {
  AuthAlerts,
  GoogleSignInButton,
  OAuthPopupFallback,
  PasswordResetFlow,
  SignInForm,
  SignUpForm,
} from "./auth/AuthSharedUI";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialMode?: "signin" | "signup";
  customTitle?: string;
  customSubtitle?: string;
}

export default function AuthModal({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = "signin",
  customTitle,
}: AuthModalProps) {
  const auth = useAuthFlow({
    initialMode,
    isActive: isOpen,
    onAuthSuccess,
    onAfterAuthSuccess: onClose,
    locale: "bn",
    logContext: "AuthModal",
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div
        className="bg-white border border-slate-100 rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden relative flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#129AE8] to-[#0B6AA3] p-5 text-white relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white transition-all active:scale-90 cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>

          <h2 className="text-xl font-black tracking-tight leading-tight mt-1">
            {customTitle || (auth.mode === "signin" ? "Sign In" : "Sign Up")}
          </h2>

          {/* Toggle Tabs */}
          <div className="flex bg-black/20 p-1 rounded-xl mt-4 border border-white/10">
            <button
              onClick={() => auth.handleModeSwitch("signin")}
              className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                auth.mode === "signin"
                  ? "bg-white text-[#0B6AA3] shadow-sm"
                  : "text-white/80 hover:text-white"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>

            <button
              onClick={() => auth.handleModeSwitch("signup")}
              className={`flex-1 py-2 text-xs font-black rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                auth.mode === "signup"
                  ? "bg-white text-[#0B6AA3] shadow-sm"
                  : "text-white/80 hover:text-white"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          </div>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          <AuthAlerts errorMsg={auth.errorMsg} successMsg={auth.successMsg} variant="modal" />

          {/* FORGOT / RESET PASSWORD VIEW WITH EMAIL OTP */}
          {auth.isResetPasswordView && auth.mode === "signin" && (
            <PasswordResetFlow
              variant="modal"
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

          {/* MODE: SIGN IN FORM */}
          {!auth.isResetPasswordView && auth.mode === "signin" && (
            <SignInForm
              variant="modal"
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
          )}

          {/* MODE: SIGN UP FORM */}
          {auth.mode === "signup" && (
            <SignUpForm
              variant="modal"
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
          )}

          {/* Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-bold">
              <span className="bg-white px-3 text-slate-400">OR</span>
            </div>
          </div>

          <GoogleSignInButton
            onClick={auth.handleGoogleSignIn}
            disabled={auth.isLoading}
            isGoogleLoading={auth.isGoogleLoading}
            variant="modal"
          />

          <OAuthPopupFallback
            url={auth.oauthPopupUrl}
            onOpen={() => auth.setIsGoogleLoading(true)}
            variant="modal"
            spacingClass="mt-3"
          />
        </div>

        {/* Footer switch */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 text-center text-xs font-semibold text-slate-600 shrink-0">
          {auth.mode === "signin" ? (
            <p>
              Don&apos;t have an account?{" "}
              <button
                onClick={() => auth.handleModeSwitch("signup")}
                className="text-[#129AE8] font-black hover:underline cursor-pointer ml-1"
              >
                Sign Up
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <button
                onClick={() => auth.handleModeSwitch("signin")}
                className="text-[#129AE8] font-black hover:underline cursor-pointer ml-1"
              >
                Sign In
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
