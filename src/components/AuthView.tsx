"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  IdCard,
  Send,
  RefreshCw,
} from "lucide-react";
import { getSupabase } from "../lib/supabase";
import {
  UserProfile,
  fetchUserProfile,
  upsertUserProfile,
  generateStudentId,
} from "../lib/user_profiles";
import {
  loginUserAccount,
  registerUserAccount,
} from "../lib/user_auth";

interface AuthViewProps {
  onBack: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialMode?: "signin" | "signup";
  onModeChange?: (mode: "signin" | "signup") => void;
  noticeMessage?: string;
}

export default function AuthView({
  onBack,
  onAuthSuccess,
  initialMode = "signin",
  onModeChange,
  noticeMessage,
}: AuthViewProps) {
  const [mode, setMode] = useState<"signin" | "signup">(initialMode);
  const [showEmailSignInForm, setShowEmailSignInForm] = useState<boolean>(false);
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
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const isLoading = isSubmitting || isGoogleLoading;
  const [oauthPopupUrl, setOauthPopupUrl] = useState<string | null>(null);
  const [activeHandoffId, setActiveHandoffId] = useState<string | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setShowEmailSignInForm(false);
    setIsResetPasswordView(false);
    setResetStep("request");
    setErrorMsg("");
    setSuccessMsg("");
    setIsSubmitting(false);
    setIsGoogleLoading(false);
    setOauthPopupUrl(null);
    setActiveHandoffId(null);
    setShowSignInPassword(false);
    setShowSignUpPassword(false);
    setShowSignUpConfirmPassword(false);
    if (!studentId) {
      setStudentId(generateStudentId());
    }
  }, [initialMode]);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const timer = setInterval(() => {
      setResetCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resetCooldown]);

  // Helper to process session and complete auth
  const handleCompleteSessionAuth = useCallback(async (code?: string | null, hash?: string | null) => {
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
            await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
          } catch (setErr) {
            console.warn("setSession error:", setErr);
          }
        }
      }

      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        let profile = await fetchUserProfile(session.user.id);
        if (!profile) {
          profile = {
            id: session.user.id,
            email: session.user.email || "",
            full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || session.user.email?.split("@")[0] || "User",
            phone_number: session.user.user_metadata?.phone_number || session.user.user_metadata?.phone || "",
            student_id: session.user.user_metadata?.student_id || generateStudentId(),
            role: "Student",
            status: "Active",
          };
          await upsertUserProfile(profile);
        }

        if (profile.status === "Banned") {
          setErrorMsg("Account suspended or restricted by administrator.");
          await supabase.auth.signOut();
          setIsGoogleLoading(false);
          setIsSubmitting(false);
          return;
        }

        localStorage.setItem("job_master_current_user", JSON.stringify(profile));
        onAuthSuccess(profile);
        setIsGoogleLoading(false);
        setIsSubmitting(false);
        return;
      } else {
        setIsGoogleLoading(false);
        setIsSubmitting(false);
      }
    } catch (sessionErr: any) {
      console.warn("Session exchange error in AuthView:", sessionErr);
      setErrorMsg("Authentication session error: " + (sessionErr?.message || ""));
      setIsGoogleLoading(false);
      setIsSubmitting(false);
    }
  }, [onAuthSuccess]);

  // Listen for cross-window messages and BroadcastChannel from OAuth popup
  useEffect(() => {
    const handleAuthMessage = async (e: MessageEvent) => {
      if (e.data?.type === "SUPABASE_AUTH_CALLBACK" || e.data?.type === "SUPABASE_AUTH_SUCCESS") {
        if (e.data?.error) {
          setErrorMsg(e.data.errorDescription || e.data.error || "Google authentication failed.");
          setIsGoogleLoading(false);
          return;
        }
        setIsGoogleLoading(true);
        await handleCompleteSessionAuth(e.data.code, e.data.hash);
      }
    };
    window.addEventListener("message", handleAuthMessage);

    let bc: BroadcastChannel | null = null;
    try {
      if (typeof BroadcastChannel !== "undefined") {
        bc = new BroadcastChannel("jobmaster_auth_channel");
        bc.onmessage = async (e) => {
          if (e.data?.type === "SUPABASE_AUTH_CALLBACK" || e.data?.type === "SUPABASE_AUTH_SUCCESS") {
            if (e.data?.error) {
              setErrorMsg(e.data.errorDescription || e.data.error || "Google authentication failed.");
              setIsGoogleLoading(false);
              return;
            }
            setIsGoogleLoading(true);
            await handleCompleteSessionAuth(e.data.code, e.data.hash);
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
          if (signal.error) {
            setErrorMsg(signal.errorDescription || signal.error || "Google authentication failed.");
            setIsGoogleLoading(false);
            return;
          }
          setIsGoogleLoading(true);
          await handleCompleteSessionAuth(signal.code, signal.hash);
        } catch (err) {}
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("message", handleAuthMessage);
      window.removeEventListener("storage", handleStorage);
      if (bc) {
        try { bc.close(); } catch (err) {}
      }
    };
  }, [handleCompleteSessionAuth]);

  // Polling for session & Chrome Custom Tab -> WebView handoff sync
  useEffect(() => {
    if (!isGoogleLoading && !activeHandoffId) return;

    let stopped = false;
    let attempts = 0;

    const checkSessionAndHandoff = async () => {
      if (stopped) return;

      if (activeHandoffId) {
        try {
          const hRes = await fetch(`/api/auth/handoff?id=${encodeURIComponent(activeHandoffId)}`, {
            cache: "no-store",
          });
          if (hRes.ok) {
            const hData = await hRes.json();
            if (hData?.ready) {
              stopped = true;
              setActiveHandoffId(null);
              if (hData.error) {
                setErrorMsg(hData.errorDescription || hData.error || "Google authentication failed.");
                setIsGoogleLoading(false);
                return;
              }
              setIsGoogleLoading(true);
              if (hData.access_token && hData.refresh_token) {
                const syntheticHash = `#access_token=${encodeURIComponent(hData.access_token)}&refresh_token=${encodeURIComponent(hData.refresh_token)}`;
                await handleCompleteSessionAuth(null, syntheticHash);
              } else if (hData.code) {
                await handleCompleteSessionAuth(hData.code, null);
              }
              return;
            }
          }
        } catch (e) {}
      }

      const supabase = getSupabase();
      if (!supabase) return;
      const { data: { session } } = await supabase.auth.getSession();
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
  }, [isGoogleLoading, activeHandoffId, handleCompleteSessionAuth]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const inputVal = email.trim();
    if (!inputVal || !password.trim()) {
      setErrorMsg("Please enter your email or phone number and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await loginUserAccount(inputVal, password.trim());
      if (!result.success || !result.user) {
        setErrorMsg(result.error || "Sign in failed. Please check your credentials.");
        setIsSubmitting(false);
        return;
      }

      setSuccessMsg("Signed in successfully!");
      setTimeout(() => {
        onAuthSuccess(result.user!);
        setIsSubmitting(false);
      }, 500);
    } catch (err: any) {
      setErrorMsg(err?.message || "Sign in error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  // Step 1: Send OTP to user email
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
      setResetCooldown(typeof result.cooldownSeconds === "number" ? result.cooldownSeconds : 60);
      setResetStep("verify");
      setResetSuccessMsg(result.message || "আপনার নিবন্ধিত ইমেইলে ৬ ডিজিটের ভেরিফিকেশন কোড পাঠানো হয়েছে।");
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
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!password.trim() || password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Password and Confirm Password do not match.");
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
        setErrorMsg(regResult.error || "Account creation failed. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // Persist & auto-login immediately upon successful signup
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("job_master_current_user", JSON.stringify(regResult.user));
        } catch {}
      }
      setSuccessMsg("অ্যাকাউন্ট তৈরি হয়েছে! অটো লগইন হচ্ছে...");
      onAuthSuccess(regResult.user);
      setIsSubmitting(false);
    } catch (err: any) {
      setErrorMsg(err?.message || "Account creation error occurred. Please try again.");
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
        const ua = typeof navigator !== "undefined" ? (navigator.userAgent || "") : "";
        const isAndroidApp = typeof window !== "undefined" && (
          ua.includes("JobMasterApp") ||
          ua.includes("wv") ||
          Boolean((window as any).isJobMasterApp) ||
          Boolean((window as any).AndroidInterface) ||
          Boolean((window as any).AndroidBridge) ||
          Boolean((window as any).Android) ||
          Boolean((window as any).isNativeApp) ||
          (typeof document !== "undefined" && document.referrer.startsWith("android-app://")) ||
          (/Android/i.test(ua) && /Version\/[0-9.]+/i.test(ua))
        );
        const isAndroidDevice = /Android/i.test(ua);
        const isIframe = typeof window !== "undefined" && window.self !== window.top;

        const handoffId = isAndroidApp
          ? null
          : `jm_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
        setActiveHandoffId(handoffId);

        const redirectUrl = isAndroidApp
          ? "jobmaster://auth/callback"
          : (typeof window !== "undefined"
              ? `${window.location.origin}/auth/callback${handoffId ? `?handoff=${encodeURIComponent(handoffId)}` : ""}`
              : undefined);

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
          setErrorMsg("Failed to initialize Google sign in: " + error.message);
          setIsGoogleLoading(false);
          setActiveHandoffId(null);
          return;
        }

        if (!data?.url) {
          setErrorMsg("Google authentication URL not available.");
          setIsGoogleLoading(false);
          setActiveHandoffId(null);
          return;
        }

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
          setErrorMsg("Browser blocked the popup window. Please click the button below to proceed:");
          setIsGoogleLoading(false);
          return;
        }

        const checkClosed = setInterval(() => {
          try {
            if (popup.closed) {
              clearInterval(checkClosed);
              setIsGoogleLoading(false);
            }
          } catch (e) {
            clearInterval(checkClosed);
          }
        }, 1000);

        setTimeout(() => {
          try { clearInterval(checkClosed); } catch (e) {}
          setIsGoogleLoading((prev) => {
            if (prev) {
              setErrorMsg("Google sign in timed out. Please try again.");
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
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Google sign in failed.");
      setIsGoogleLoading(false);
    }
  };

  const handleModeSwitch = (newMode: "signin" | "signup") => {
    setMode(newMode);
    if (newMode === "signin") {
      setShowEmailSignInForm(false);
    }
    setIsResetPasswordView(false);
    setResetStep("request");
    setResetOtpCode("");
    setResetErrorMsg("");
    setResetSuccessMsg("");
    setErrorMsg("");
    setSuccessMsg("");
    if (newMode === "signup" && !studentId) {
      setStudentId(generateStudentId());
    }
    onModeChange?.(newMode);
  };

  const renderGoogleButton = (className?: string) => (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={isLoading}
      className={
        className ||
        "w-full py-3.5 sm:py-4 px-5 bg-white hover:bg-slate-50 text-slate-800 font-bold text-[16px] sm:text-[17px] rounded-2xl border border-slate-200 shadow-xs hover:shadow-sm active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-3.5 disabled:opacity-60"
      }
    >
      {isGoogleLoading ? (
        <>
          <div className="w-5 h-5 border-2 border-[#FF6A00] border-t-transparent rounded-full animate-spin" />
          <span className="text-[#FF6A00] font-bold">Connecting with Google...</span>
        </>
      ) : (
        <>
          <svg className="w-7.5 h-7.5 sm:w-8 sm:h-8 shrink-0" viewBox="0 0 24 24">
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

  const isCenteredSignIn = mode === "signin" && !showEmailSignInForm;

  return (
    <div
      className={`w-full max-w-md mx-auto px-2 sm:px-3 selection:bg-orange-500 selection:text-white animate-fade-in text-left flex flex-col transition-all duration-300 ${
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
          <div className="mb-3 px-3 py-1.5 rounded-2xl bg-orange-50 border border-orange-200/80 text-orange-800 text-[11px] sm:text-xs font-extrabold leading-snug max-w-full whitespace-nowrap shadow-2xs flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#FF6A00] shrink-0" />
            <span>{noticeMessage}</span>
          </div>
        )}
        {mode === "signin" ? (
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
      {errorMsg && (
        <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs sm:text-sm font-bold flex items-start gap-2.5 animate-shake">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Primary Sign In Choice Buttons (Always shown first on Sign In screen) */}
      {mode === "signin" && (
        <div className="space-y-4 sm:space-y-4.5 mb-4">
          {renderGoogleButton()}

          {oauthPopupUrl && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-center animate-fade-in">
              <p className="text-xs text-amber-900 font-bold mb-2">
                Popup window blocked. Click below to continue:
              </p>
              <a
                href={oauthPopupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#FF6A00] hover:bg-[#e55f00] text-white text-xs font-black rounded-xl transition-all"
                onClick={() => setIsGoogleLoading(true)}
              >
                Open Google Sign In Window
              </a>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setShowEmailSignInForm((prev) => {
                const next = !prev;
                if (!next) {
                  setIsResetPasswordView(false);
                }
                return next;
              });
            }}
            disabled={isGoogleLoading}
            className={`w-full py-3.5 sm:py-4 px-5 rounded-2xl border font-bold text-[16px] sm:text-[17px] active:scale-[0.99] transition-all cursor-pointer flex items-center justify-center gap-3.5 shadow-xs disabled:opacity-60 ${
              showEmailSignInForm
                ? "bg-[#FF6A00] border-[#FF6A00] text-white shadow-orange-500/20"
                : "bg-white hover:bg-orange-50/60 border-orange-200 text-slate-800"
            }`}
          >
            <Mail className={`w-5.5 h-5.5 sm:w-6 sm:h-6 shrink-0 ${showEmailSignInForm ? "text-white" : "text-[#FF6A00]"}`} />
            <span>Sign in With Email</span>
          </button>

          {!isResetPasswordView && (
            <div className="text-center pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setResetIdentifier(email);
                  setShowEmailSignInForm(true);
                  setIsResetPasswordView(true);
                  setResetStep("request");
                  setResetErrorMsg("");
                  setResetSuccessMsg("");
                }}
                className="text-xs font-bold text-[#FF6A00] hover:underline cursor-pointer"
              >
                পাসওয়ার্ড ভুলে গেছেন? ইমেইল থেকে রিসেট করুন
              </button>
            </div>
          )}
        </div>
      )}

      {/* FORGOT / RESET PASSWORD VIEW (SECURE OTP VERIFICATION) */}
      {showEmailSignInForm && isResetPasswordView && mode === "signin" && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-orange-50 text-[#FF6A00] rounded-xl">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-sm text-slate-900">নিরাপদ পাসওয়ার্ড রিসেট (Email OTP)</h3>
                <p className="text-[11px] font-bold text-slate-400">
                  {resetStep === "request"
                    ? "নিবন্ধিত ইমেইলে ভেরিফিকেশন কোড পাঠানো হবে"
                    : "মেইলের ৬-ডিজিটের কোড সাবমিট করে নতুন পাসওয়ার্ড দিন"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsResetPasswordView(false);
                setResetStep("request");
                setResetOtpCode("");
                setResetErrorMsg("");
                setResetSuccessMsg("");
                setResetCooldown(0);
              }}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl flex items-center gap-1 cursor-pointer transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          </div>

          {resetErrorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-bold flex items-start gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <span>{resetErrorMsg}</span>
            </div>
          )}

          {resetSuccessMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{resetSuccessMsg}</span>
            </div>
          )}

          {/* STEP 1: REQUEST OTP */}
          {resetStep === "request" && (
            <form onSubmit={handleSendResetOtp} className="space-y-3.5">
              <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-2xl text-xs text-blue-800 space-y-1">
                <p className="font-black flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>ইমেইল ভেরিফিকেশন সুরক্ষা</span>
                </p>
                <p className="text-[11px] text-blue-700 leading-relaxed">
                  অন্য কেউ যাতে অনুমতি ছাড়া আপনার একাউন্টের পাসওয়ার্ড পরিবর্তন করতে না পারে, সেজন্য আপনার নিবন্ধিত মেইলে একটি ৬-ডিজিটের ওটিপি (OTP) পাঠানো হবে।
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
                  Registered Email or Phone (নিবন্ধিত ইমেইল বা মোবাইল) *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    required
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder="example@gmail.com / 017XXXXXXXX"
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isResetting}
                className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#e05d00] disabled:bg-slate-300 text-white font-black text-sm rounded-2xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {isResetting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>ভেরিফিকেশন কোড পাঠানো হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>মেইলে ভেরিফিকেশন কোড পাঠান (Send Code)</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: VERIFY OTP AND SET NEW PASSWORD */}
          {resetStep === "verify" && (
            <form onSubmit={handleConfirmResetPassword} className="space-y-3.5 animate-fade-in">
              <div className="p-3 bg-amber-50 border border-amber-200/90 rounded-2xl text-xs text-amber-900 space-y-1">
                <p className="font-extrabold flex items-center justify-between">
                  <span>কোড পাঠানো হয়েছে: <span className="font-mono font-bold text-slate-900">{resetMaskedEmail}</span></span>
                  <button
                    type="button"
                    disabled={isResetting || resetCooldown > 0}
                    onClick={() => handleSendResetOtp()}
                    className="text-[#FF6A00] disabled:text-slate-400 hover:underline flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed font-bold"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>{resetCooldown > 0 ? `${resetCooldown}s` : "আবার পাঠান"}</span>
                  </button>
                </p>
                <p className="text-[11px] text-slate-500 bg-slate-100/80 px-2.5 py-1.5 rounded-lg mt-1 font-medium">
                  📩 আপনার মেইলে পাঠানো ৬-ডিজিটের কোডটি নিচে দিন। যদি ইনবক্সে না পান, স্প্যাম (Spam) ফোল্ডার চেক করুন।
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
                  6-Digit Verification Code (৬-ডিজিটের ওটিপি কোড) *
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={resetOtpCode}
                    onChange={(e) => setResetOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full pl-11 pr-4 py-3 bg-white border-2 border-orange-200 focus:border-[#FF6A00] rounded-2xl text-base font-mono font-black text-slate-900 tracking-widest text-center outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
                  New Password (নতুন পাসওয়ার্ড) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                  <input
                    type={showResetPassword ? "text" : "password"}
                    required
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder="কমপক্ষে ৬ অক্ষর লিখুন"
                    className="w-full pl-11 pr-11 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword(!showResetPassword)}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer p-1"
                    tabIndex={-1}
                  >
                    {showResetPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
                  Confirm New Password (নিশ্চিতকরণ) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
                  <input
                    type={showResetPassword ? "text" : "password"}
                    required
                    value={resetConfirmPassword}
                    onChange={(e) => setResetConfirmPassword(e.target.value)}
                    placeholder="আবারও একই পাসওয়ার্ড লিখুন"
                    className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isResetting}
                className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#e05d00] disabled:bg-slate-300 text-white font-black text-sm rounded-2xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
              >
                {isResetting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>যাচাই ও পাসওয়ার্ড সেভ হচ্ছে...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>কোড সাবমিট ও পাসওয়ার্ড পরিবর্তন করুন</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      )}

      {/* SIGN IN FORM (Collapsed until "Sign in With Email" is clicked) */}
      {showEmailSignInForm && !isResetPasswordView && mode === "signin" && (
        <div className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs animate-fade-in">
          <form onSubmit={handleSignIn} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
              Email or Phone
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com / 017XXXXXXXX"
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between pl-1 pr-1">
              <label className="text-xs font-black text-slate-700 uppercase tracking-wider block">
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetIdentifier(email);
                  setResetStep("request");
                  setIsResetPasswordView(true);
                  setResetErrorMsg("");
                  setResetSuccessMsg("");
                }}
                className="text-[11px] font-black text-[#FF6A00] hover:underline cursor-pointer"
              >
                Forgot Password? (পাসওয়ার্ড ভুলে গেছেন?)
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type={showSignInPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-11 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowSignInPassword(!showSignInPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer p-1"
                tabIndex={-1}
                aria-label={showSignInPassword ? "Hide password" : "Show password"}
              >
                {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#e05d00] text-white font-black text-sm rounded-2xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
          </form>

          {/* Don't have an account? Sign Up (Shown inside expanded email section) */}
          <div className="mt-5 pt-4 border-t border-slate-200 text-center text-xs sm:text-sm font-semibold text-slate-600">
            <p>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => handleModeSwitch("signup")}
                className="text-[#FF6A00] font-black hover:underline cursor-pointer ml-1"
              >
                Sign Up
              </button>
            </p>
          </div>
        </div>
      )}

      {/* SIGN UP FORM */}
      {mode === "signup" && (
        <form onSubmit={handleSignUp} className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type={showSignUpPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-11 pr-11 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowSignUpPassword(!showSignUpPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer p-1"
                tabIndex={-1}
                aria-label={showSignUpPassword ? "Hide password" : "Show password"}
              >
                {showSignUpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-700 uppercase tracking-wider block pl-1">
              Confirm Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type={showSignUpConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                className="w-full pl-11 pr-11 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:border-[#FF6A00] focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowSignUpConfirmPassword(!showSignUpConfirmPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer p-1"
                tabIndex={-1}
                aria-label={showSignUpConfirmPassword ? "Hide password" : "Show password"}
              >
                {showSignUpConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 bg-[#FF6A00] hover:bg-[#e05d00] text-white font-black text-sm rounded-2xl active:scale-98 transition-all cursor-pointer flex items-center justify-center gap-2 mt-4 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <span>Sign Up</span>
            )}
          </button>
        </form>
      )}

      {/* Sign Up mode extras: Divider + Google button + Already have an account */}
      {mode === "signup" && (
        <>
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs uppercase font-extrabold">
              <span className="bg-slate-50 px-3 text-slate-400">OR</span>
            </div>
          </div>

          {renderGoogleButton()}

          {oauthPopupUrl && (
            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-2xl text-center animate-fade-in">
              <p className="text-xs text-amber-900 font-bold mb-2">
                Popup window blocked. Click below to continue:
              </p>
              <a
                href={oauthPopupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#FF6A00] hover:bg-[#e55f00] text-white text-xs font-black rounded-xl transition-all"
                onClick={() => setIsGoogleLoading(true)}
              >
                Open Google Sign In Window
              </a>
            </div>
          )}

          <div className="mt-6 pt-5 border-t border-slate-200 text-center text-xs sm:text-sm font-semibold text-slate-600">
            <p>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => handleModeSwitch("signin")}
                className="text-[#FF6A00] font-black hover:underline cursor-pointer ml-1"
              >
                Sign In
              </button>
            </p>
          </div>
        </>
      )}

      {/* Helpline Footer */}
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
          <svg
            viewBox="0 0 32 32"
            className="w-4 h-4 shrink-0"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="15" fill="#25D366" />
            <path
              fill="#FFFFFF"
              d="M23.5 18.9c-.4-.2-2.2-1.1-2.5-1.2-.3-.1-.6-.2-.8.2-.2.4-.9 1.2-1.1 1.4-.2.2-.4.3-.8.1-.4-.2-1.5-.6-2.9-1.8-1.1-.9-1.8-2.1-2-2.5-.2-.4 0-.6.2-.8.2-.2.4-.4.5-.6.2-.2.2-.4.3-.6.1-.2 0-.4-.1-.6-.1-.2-.8-2-1.1-2.7-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.4-1.2 1.2-1.2 2.9s1.2 3.3 1.4 3.6c.2.2 2.4 3.7 5.8 5.2.8.3 1.5.5 2 .7.8.2 1.6.2 2.2.1.7-.1 2.2-.9 2.5-1.7.3-.9.3-1.6.2-1.7-.1-.2-.3-.3-.7-.5z"
            />
          </svg>
          <span>হেল্পলাইনঃ 01830-235681 (10Am-11PM)</span>
        </a>
      </div>
    </div>
  );
}
