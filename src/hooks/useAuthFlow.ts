"use client";

import React, { useState, useEffect, useCallback } from "react";
import { getSupabase } from "../lib/supabase";
import {
  UserProfile,
  fetchUserProfile,
  upsertUserProfile,
  generateStudentId,
} from "../lib/user_profiles";
import { loginUserAccount, registerUserAccount } from "../lib/user_auth";

export type AuthMode = "signin" | "signup";

export interface UseAuthFlowOptions {
  initialMode?: AuthMode;
  isActive?: boolean;
  onAuthSuccess: (user: UserProfile) => void;
  onAfterAuthSuccess?: () => void;
  onModeChange?: (mode: AuthMode) => void;
  locale?: "en" | "bn";
  resetEmailFormOnSignInSwitch?: boolean;
  logContext?: string;
}

const MESSAGES = {
  en: {
    defaultUserName: "User",
    banned: "Account suspended or restricted by administrator.",
    sessionError: "Authentication session error: ",
    googleFailed: "Google authentication failed.",
    signInMissing: "Please enter your email or phone number and password.",
    signInFailed: "Sign in failed. Please check your credentials.",
    signInSuccess: "Signed in successfully!",
    signInError: "Sign in error occurred. Please try again.",
    fullNameRequired: "Please enter your full name.",
    emailRequired: "Please enter a valid email address.",
    passwordTooShort: "Password must be at least 6 characters.",
    passwordMismatch: "Password and Confirm Password do not match.",
    signUpFailed: "Account creation failed. Please try again.",
    signUpError: "Account creation error occurred. Please try again.",
    googleInitFailed: "Failed to initialize Google sign in: ",
    googleUrlMissing: "Google authentication URL not available.",
    popupBlocked: "Browser blocked the popup window. Please click the button below to proceed:",
    googleTimeout: "Google sign in timed out. Please try again.",
    googleCatchError: "Google sign in failed.",
  },
  bn: {
    defaultUserName: "শিক্ষার্থী",
    banned: "আপনার অ্যাকাউন্টটি অ্যাডমিন কর্তৃক স্থগিত/নিষিদ্ধ করা হয়েছে।",
    sessionError: "লগইন সেশন প্রক্রিয়াকরণে সমস্যা হয়েছে: ",
    googleFailed: "গুগল সাইন-ইন প্রক্রিয়া সম্পন্ন হতে পারেনি।",
    signInMissing: "অনুগ্রহ করে আপনার ইমেইল অথবা মোবাইল নম্বর এবং পাসওয়ার্ড দিন।",
    signInFailed: "লগইন করতে সমস্যা হয়েছে। অনুগ্রহ করে সঠিক পাসওয়ার্ড দিন।",
    signInSuccess: "🎉 সফলভাবে লগইন সম্পন্ন হয়েছে!",
    signInError: "লগইন করার সময় ত্রুটি ঘটেছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
    fullNameRequired: "অনুগ্রহ করে আপনার সম্পূর্ণ নাম লিখুন।",
    emailRequired: "অনুগ্রহ করে একটি সঠিক ইমেইল এড্রেস দিন।",
    passwordTooShort: "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।",
    passwordMismatch: "পাসওয়ার্ড এবং কনফার্ম পাসওয়ার্ড মিলছে না।",
    signUpFailed: "একাউন্ট তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    signUpError: "একাউন্ট তৈরি করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
    googleInitFailed: "গুগল সাইন-ইন শুরু করতে ব্যর্থ হয়েছে: ",
    googleUrlMissing: "গুগল অথেন্টিকেশন ইউআরএল পাওয়া যায়নি।",
    popupBlocked: "ব্রাউজারে পপ-আপ ব্লক করা আছে। অনুগ্রহ করে নিচের বাটনে ক্লিক করে গুগল লগইন সম্পন্ন করুন।",
    googleTimeout: "গুগল সাইন-ইনের সময়সীমা শেষ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
    googleCatchError: "গুগল সাইন-ইন প্রক্রিয়া ব্যর্থ হয়েছে।",
  },
} as const;

export function useAuthFlow({
  initialMode = "signin",
  isActive = true,
  onAuthSuccess,
  onAfterAuthSuccess,
  onModeChange,
  locale = "en",
  resetEmailFormOnSignInSwitch = false,
  logContext = "Auth",
}: UseAuthFlowOptions) {
  const msg = MESSAGES[locale];

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showEmailSignInForm, setShowEmailSignInForm] = useState<boolean>(false);

  // Form fields
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [studentId, setStudentId] = useState("");

  // Show/hide password states
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [showSignUpConfirmPassword, setShowSignUpConfirmPassword] = useState(false);

  // Feedback states
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot / Reset Password state with Secure OTP Flow
  const [isResetPasswordView, setIsResetPasswordView] = useState(false);
  const [resetStep, setResetStep] = useState<"request" | "verify">("request");
  const [resetIdentifier, setResetIdentifier] = useState("");
  const [resetOtpCode, setResetOtpCode] = useState("");
  const [resetMaskedEmail, setResetMaskedEmail] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [resetSuccessMsg, setResetSuccessMsg] = useState("");
  const [resetErrorMsg, setResetErrorMsg] = useState("");
  const [resetCooldown, setResetCooldown] = useState(0);

  // Google OAuth state
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [oauthPopupUrl, setOauthPopupUrl] = useState<string | null>(null);
  const [activeHandoffId, setActiveHandoffId] = useState<string | null>(null);
  const isLoading = isSubmitting || isGoogleLoading;

  useEffect(() => {
    if (isActive) {
      setMode(initialMode);
      setShowEmailSignInForm(false);
      setIsResetPasswordView(false);
      setResetStep("request");
      setResetOtpCode("");
      setResetErrorMsg("");
      setResetSuccessMsg("");
      setResetCooldown(0);
      setErrorMsg("");
      setSuccessMsg("");
      setIsSubmitting(false);
      setIsGoogleLoading(false);
      setOauthPopupUrl(null);
      setActiveHandoffId(null);
      setShowSignInPassword(false);
      setShowSignUpPassword(false);
      setShowSignUpConfirmPassword(false);
      setStudentId((prev) => prev || generateStudentId());
    } else {
      setActiveHandoffId(null);
    }
  }, [isActive, initialMode]);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const timer = setInterval(() => {
      setResetCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resetCooldown]);

  const handleCompleteSessionAuth = useCallback(
    async (code?: string | null, hash?: string | null) => {
      const supabase = getSupabase();
      if (!supabase) {
        setIsGoogleLoading(false);
        setIsSubmitting(false);
        return;
      }

      try {
        if (code) {
          try {
            const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
            if (exErr) {
              console.warn("exchangeCodeForSession error:", exErr.message);
            }
          } catch (exException) {
            console.warn("Exception during exchangeCodeForSession:", exException);
          }
        } else if (hash && hash.includes("access_token=")) {
          const hashString = hash.startsWith("#") ? hash.substring(1) : hash;
          const params = new URLSearchParams(hashString);
          const accessToken = params.get("access_token");
          const refreshToken = params.get("refresh_token");
          if (accessToken && refreshToken) {
            try {
              await supabase.auth.setSession({
                access_token: accessToken,
                refresh_token: refreshToken,
              });
            } catch (setErr) {
              console.warn("setSession error:", setErr);
            }
          }
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          let profile = await fetchUserProfile(session.user.id);
          if (!profile) {
            profile = {
              id: session.user.id,
              email: session.user.email || "",
              full_name:
                session.user.user_metadata?.full_name ||
                session.user.user_metadata?.name ||
                session.user.email?.split("@")[0] ||
                msg.defaultUserName,
              phone_number:
                session.user.user_metadata?.phone_number ||
                session.user.user_metadata?.phone ||
                "",
              student_id: session.user.user_metadata?.student_id || generateStudentId(),
              role: "Student",
              status: "Active",
            };
            await upsertUserProfile(profile);
          }

          if (profile.status === "Banned") {
            setErrorMsg(msg.banned);
            await supabase.auth.signOut();
            setIsGoogleLoading(false);
            setIsSubmitting(false);
            return;
          }

          localStorage.setItem("job_master_current_user", JSON.stringify(profile));
          onAuthSuccess(profile);
          setIsGoogleLoading(false);
          setIsSubmitting(false);
          onAfterAuthSuccess?.();
          return;
        }

        setIsGoogleLoading(false);
        setIsSubmitting(false);
      } catch (sessionErr: any) {
        console.warn(`Session exchange error in ${logContext}:`, sessionErr);
        setErrorMsg(msg.sessionError + (sessionErr?.message || ""));
        setIsGoogleLoading(false);
        setIsSubmitting(false);
      }
    },
    [logContext, msg.banned, msg.defaultUserName, msg.sessionError, onAfterAuthSuccess, onAuthSuccess]
  );

  // Listen for cross-window messages, BroadcastChannel, and storage events from OAuth popup
  useEffect(() => {
    if (!isActive) return;

    const processOAuthEventData = async (data: any) => {
      if (!data) return;
      if (data.error) {
        setErrorMsg(data.errorDescription || data.error || msg.googleFailed);
        setIsGoogleLoading(false);
        return;
      }
      setIsGoogleLoading(true);
      await handleCompleteSessionAuth(data.code, data.hash);
    };

    const handleAuthMessage = async (e: MessageEvent) => {
      if (
        e.data?.type === "SUPABASE_AUTH_CALLBACK" ||
        e.data?.type === "SUPABASE_AUTH_SUCCESS"
      ) {
        await processOAuthEventData(e.data);
      }
    };
    window.addEventListener("message", handleAuthMessage);

    let bc: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        bc = new BroadcastChannel("jobmaster_auth_channel");
        bc.onmessage = async (e) => {
          if (
            e.data?.type === "SUPABASE_AUTH_CALLBACK" ||
            e.data?.type === "SUPABASE_AUTH_SUCCESS"
          ) {
            await processOAuthEventData(e.data);
          }
        };
      }
    } catch (bcErr) {
      console.warn("BroadcastChannel init warning:", bcErr);
    }

    const handleStorage = async (e: StorageEvent) => {
      if (e.key === "jobmaster_oauth_signal" && e.newValue) {
        try {
          const signal = JSON.parse(e.newValue);
          await processOAuthEventData(signal);
        } catch {}
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("message", handleAuthMessage);
      window.removeEventListener("storage", handleStorage);
      if (bc) {
        try {
          bc.close();
        } catch {}
      }
    };
  }, [isActive, handleCompleteSessionAuth, msg.googleFailed]);

  // Active polling for session & Chrome Custom Tab -> WebView handoff sync
  useEffect(() => {
    if ((!isGoogleLoading && !activeHandoffId) || !isActive) return;

    let stopped = false;
    let attempts = 0;

    const checkSessionAndHandoff = async () => {
      if (stopped) return;

      if (activeHandoffId) {
        try {
          const hRes = await fetch(
            `/api/auth/handoff?id=${encodeURIComponent(activeHandoffId)}`,
            { cache: "no-store" }
          );
          if (hRes.ok) {
            const hData = await hRes.json();
            if (hData?.ready) {
              stopped = true;
              setActiveHandoffId(null);
              if (hData.error) {
                setErrorMsg(hData.errorDescription || hData.error || msg.googleFailed);
                setIsGoogleLoading(false);
                return;
              }
              setIsGoogleLoading(true);
              if (hData.access_token && hData.refresh_token) {
                const syntheticHash = `#access_token=${encodeURIComponent(
                  hData.access_token
                )}&refresh_token=${encodeURIComponent(hData.refresh_token)}`;
                await handleCompleteSessionAuth(null, syntheticHash);
              } else if (hData.code) {
                await handleCompleteSessionAuth(hData.code, null);
              }
              return;
            }
          }
        } catch {}
      }

      const supabase = getSupabase();
      if (!supabase) return;
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user && !stopped) {
        stopped = true;
        setActiveHandoffId(null);
        await handleCompleteSessionAuth();
      }
    };

    const interval = setInterval(async () => {
      attempts++;
      if (attempts > 90) {
        stopped = true;
        clearInterval(interval);
        setIsGoogleLoading(false);
        setActiveHandoffId(null);
        return;
      }
      await checkSessionAndHandoff();
    }, 1100);

    const handleFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void checkSessionAndHandoff();
      }
    };
    window.addEventListener("focus", handleFocusOrVisible);
    document.addEventListener("visibilitychange", handleFocusOrVisible);

    return () => {
      stopped = true;
      clearInterval(interval);
      window.removeEventListener("focus", handleFocusOrVisible);
      document.removeEventListener("visibilitychange", handleFocusOrVisible);
    };
  }, [isGoogleLoading, activeHandoffId, isActive, handleCompleteSessionAuth, msg.googleFailed]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const inputVal = email.trim();
    if (!inputVal || !password.trim()) {
      setErrorMsg(msg.signInMissing);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await loginUserAccount(inputVal, password.trim());
      if (!result.success || !result.user) {
        setErrorMsg(result.error || msg.signInFailed);
        setIsSubmitting(false);
        return;
      }

      setSuccessMsg(msg.signInSuccess);
      setTimeout(() => {
        onAuthSuccess(result.user!);
        setIsSubmitting(false);
        onAfterAuthSuccess?.();
      }, 500);
    } catch (err: any) {
      setErrorMsg(err?.message || msg.signInError);
      setIsSubmitting(false);
    }
  };

  // Step 1: Send OTP to user email (server-only)
  const handleSendResetOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setResetErrorMsg("");
    setResetSuccessMsg("");

    const idVal = resetIdentifier.trim();
    if (!idVal) {
      setResetErrorMsg("অনুগ্রহ করে আপনার নিবন্ধিত ইমেইল বা মোবাইল নম্বর দিন।");
      return;
    }

    setIsResetting(true);

    try {
      const res = await fetch("/api/user/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send-reset-otp",
          identifier: idVal,
        }),
      });
      const result = await res.json();

      if (!result.success) {
        setResetErrorMsg(result.error || "ভেরিফিকেশন কোড পাঠানো সম্ভব হয়নি।");
        if (typeof result.cooldownSeconds === "number" && result.cooldownSeconds > 0) {
          setResetCooldown(result.cooldownSeconds);
        }
        return;
      }

      setResetMaskedEmail(result.emailMasked || idVal);
      setResetCooldown(
        typeof result.cooldownSeconds === "number" ? result.cooldownSeconds : 60
      );
      setResetStep("verify");
      setResetSuccessMsg(
        result.message || "আপনার নিবন্ধিত ইমেইলে ৬ ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে।"
      );
    } catch {
      setResetErrorMsg("সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsResetting(false);
    }
  };

  // Step 2: Verify OTP and set New Password
  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetErrorMsg("");
    setResetSuccessMsg("");

    const idVal = resetIdentifier.trim();
    const code = resetOtpCode.trim();
    const newPass = resetNewPassword.trim();
    const confirmPass = resetConfirmPassword.trim();

    if (!code || code.length < 6) {
      setResetErrorMsg("অনুগ্রহ করে মেইলে পাঠানো ৬ ডিজিটের ভেরিফিকেশন কোডটি দিন।");
      return;
    }
    if (!newPass || newPass.length < 6) {
      setResetErrorMsg("নতুন পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।");
      return;
    }
    if (newPass !== confirmPass) {
      setResetErrorMsg("নতুন পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।");
      return;
    }

    setIsResetting(true);

    try {
      const res = await fetch("/api/user/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset-password-otp",
          identifier: idVal,
          code,
          newPassword: newPass,
        }),
      });
      const result = await res.json();

      if (!result.success) {
        setResetErrorMsg(result.error || "পাসওয়ার্ড রিসেট করতে সমস্যা হয়েছে।");
        return;
      }

      setResetSuccessMsg(result.message || "নতুন পাসওয়ার্ড সফলভাবে সংরক্ষিত হয়েছে!");
      setPassword(newPass);
      setEmail(idVal);

      setTimeout(() => {
        setIsResetPasswordView(false);
        setResetStep("request");
        setResetOtpCode("");
        setResetSuccessMsg("");
        setResetCooldown(0);
        setSuccessMsg("পাসওয়ার্ড সফলভাবে রিসেট হয়েছে! এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।");
      }, 1500);
    } catch {
      setResetErrorMsg("সার্ভারের সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsResetting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!fullName.trim()) {
      setErrorMsg(msg.fullNameRequired);
      return;
    }
    if (!email.trim()) {
      setErrorMsg(msg.emailRequired);
      return;
    }
    if (!password.trim() || password.length < 6) {
      setErrorMsg(msg.passwordTooShort);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(msg.passwordMismatch);
      return;
    }

    setIsSubmitting(true);

    try {
      const regResult = await registerUserAccount({
        fullName: fullName.trim(),
        phoneNumber: phoneNumber.trim(),
        email: email.trim(),
        password: password.trim(),
      });

      if (!regResult.success || !regResult.user) {
        setErrorMsg(regResult.error || msg.signUpFailed);
        setIsSubmitting(false);
        return;
      }

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("job_master_current_user", JSON.stringify(regResult.user));
        } catch {}
      }
      setSuccessMsg("অ্যাকাউন্ট তৈরি হয়েছে! অটো লগইন হচ্ছে...");
      onAuthSuccess(regResult.user);
      setIsSubmitting(false);
      onAfterAuthSuccess?.();
    } catch (err: any) {
      setErrorMsg(err?.message || msg.signUpError);
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setErrorMsg("");
      setOauthPopupUrl(null);
      setIsGoogleLoading(true);

      const supabase = getSupabase();
      if (supabase) {
        const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
        const isAndroidApp =
          typeof window !== "undefined" &&
          (ua.includes("JobMasterApp") ||
            ua.includes("wv") ||
            Boolean((window as any).isJobMasterApp) ||
            Boolean((window as any).AndroidInterface) ||
            Boolean((window as any).AndroidBridge) ||
            Boolean((window as any).Android) ||
            Boolean((window as any).isNativeApp) ||
            (typeof document !== "undefined" &&
              document.referrer.startsWith("android-app://")) ||
            (/Android/i.test(ua) && /Version\/[0-9.]+/i.test(ua)));
        const isAndroidDevice = /Android/i.test(ua);
        const isIframe = typeof window !== "undefined" && window.self !== window.top;

        const handoffId = isAndroidApp
          ? null
          : `jm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        setActiveHandoffId(handoffId);

        const redirectUrl = isAndroidApp
          ? "jobmaster://auth/callback"
          : typeof window !== "undefined"
          ? `${window.location.origin}/auth/callback${
              handoffId ? `?handoff=${encodeURIComponent(handoffId)}` : ""
            }`
          : undefined;

        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: redirectUrl,
            skipBrowserRedirect: true,
            queryParams: {
              access_type: "offline",
              prompt: "select_account",
            },
          },
        });

        if (error) {
          setErrorMsg(msg.googleInitFailed + error.message);
          setIsGoogleLoading(false);
          setActiveHandoffId(null);
          return;
        }

        if (!data?.url) {
          setErrorMsg(msg.googleUrlMissing);
          setIsGoogleLoading(false);
          setActiveHandoffId(null);
          return;
        }

        // In Android WebView or standalone Android Chrome, navigate directly in the current window
        if (isAndroidApp || (isAndroidDevice && !isIframe)) {
          window.location.href = data.url;
          return;
        }

        const popup = window.open(
          data.url,
          "jobmaster_google_login",
          "width=520,height=650,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes"
        );

        if (!popup || popup.closed || typeof popup.closed === "undefined") {
          setOauthPopupUrl(data.url);
          setErrorMsg(msg.popupBlocked);
          setIsGoogleLoading(false);
          return;
        }

        const checkClosed = setInterval(() => {
          try {
            if (popup.closed) {
              clearInterval(checkClosed);
              setIsGoogleLoading(false);
            }
          } catch {
            clearInterval(checkClosed);
          }
        }, 1000);

        setTimeout(() => {
          try {
            clearInterval(checkClosed);
          } catch {}
          setIsGoogleLoading((prev) => {
            if (prev) {
              setErrorMsg(msg.googleTimeout);
            }
            return false;
          });
        }, 95000);
      } else {
        const googleUser: UserProfile = {
          id: `goog-${Date.now()}`,
          email: "student.google@gmail.com",
          full_name: "Google Student User",
          phone_number: "01812345678",
          student_id: generateStudentId(),
          role: "Student",
          status: "Active",
        };
        localStorage.setItem("job_master_current_user", JSON.stringify(googleUser));
        onAuthSuccess(googleUser);
        setIsGoogleLoading(false);
        onAfterAuthSuccess?.();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || msg.googleCatchError);
      setIsGoogleLoading(false);
    }
  };

  const handleModeSwitch = (newMode: AuthMode) => {
    setMode(newMode);
    if (resetEmailFormOnSignInSwitch && newMode === "signin") {
      setShowEmailSignInForm(false);
    }
    setIsResetPasswordView(false);
    setResetStep("request");
    setResetOtpCode("");
    setResetErrorMsg("");
    setResetSuccessMsg("");
    setResetCooldown(0);
    setErrorMsg("");
    setSuccessMsg("");
    if (newMode === "signup" && !studentId) {
      setStudentId(generateStudentId());
    }
    onModeChange?.(newMode);
  };

  const openResetPassword = (expandEmailForm = false) => {
    setErrorMsg("");
    setSuccessMsg("");
    setResetIdentifier(email);
    if (expandEmailForm) {
      setShowEmailSignInForm(true);
    }
    setIsResetPasswordView(true);
    setResetStep("request");
    setResetErrorMsg("");
    setResetSuccessMsg("");
    setResetCooldown(0);
  };

  const closeResetPassword = () => {
    setIsResetPasswordView(false);
    setResetStep("request");
    setResetOtpCode("");
    setResetErrorMsg("");
    setResetSuccessMsg("");
    setResetCooldown(0);
  };

  const toggleEmailSignInForm = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setShowEmailSignInForm((prev) => {
      const next = !prev;
      if (!next) {
        setIsResetPasswordView(false);
      }
      return next;
    });
  };

  return {
    mode,
    showEmailSignInForm,
    email,
    setEmail,
    password,
    setPassword,
    confirmPassword,
    setConfirmPassword,
    fullName,
    setFullName,
    phoneNumber,
    setPhoneNumber,
    studentId,
    showSignInPassword,
    setShowSignInPassword,
    showSignUpPassword,
    setShowSignUpPassword,
    showSignUpConfirmPassword,
    setShowSignUpConfirmPassword,
    errorMsg,
    successMsg,
    isSubmitting,
    isGoogleLoading,
    isLoading,
    oauthPopupUrl,
    setIsGoogleLoading,
    isResetPasswordView,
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
    resetSuccessMsg,
    resetErrorMsg,
    resetCooldown,
    handleSignIn,
    handleSignUp,
    handleGoogleSignIn,
    handleSendResetOtp,
    handleConfirmResetPassword,
    handleModeSwitch,
    openResetPassword,
    closeResetPassword,
    toggleEmailSignInForm,
  };
}
