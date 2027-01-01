"use client";

import {
  useState,
  useEffect,
  useRef,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";
import type { Question } from "@/src/data";
import { getSupabase } from "@/src/lib/supabase";
import { fetchExamPapersFromDb, type ExamPaper } from "@/src/lib/exams";
import { type PackageItem, fetchPackagesFromDb, DEFAULT_PACKAGES } from "@/src/lib/packages";
import { quizAudio } from "@/src/lib/audio";
import { normalizeEmail } from "@/src/lib/leaderboard";
import { type UserProfile, generateStudentId } from "@/src/lib/user_profiles";
import { updateUsernameOnServer, changeUserPasswordOnServer } from "@/src/lib/user_auth";
import { setAndroidAdsSuppressed } from "@/src/lib/android_bridge";
import {
  type UserSubscription,
  type PaymentTransaction,
  type ManualPaymentMethod,
  MANUAL_PAYMENT_TARGET_NUMBER_RAW,
  isSubscriptionActive,
  isValidBdPhoneNumber,
  isValidRegisteredEmail,
  fetchActiveUserSubscription,
  getCachedUserSubscription,
} from "@/src/lib/subscriptions";
import { getSafeHttpAvatarUrl, type HomeScreenId } from "./homeUtils";

interface UseHomeAuthAndBillingParams {
  currentScreen: HomeScreenId;
  setCurrentScreen: Dispatch<SetStateAction<HomeScreenId>>;
  previousScreen: HomeScreenId;
  setPreviousScreen: Dispatch<SetStateAction<HomeScreenId>>;
  soundEnabled: boolean;
  isLoggedIn: boolean;
  setIsLoggedIn: Dispatch<SetStateAction<boolean>>;
  authHydrated: boolean;
  setAuthHydrated: Dispatch<SetStateAction<boolean>>;
  currentUser: UserProfile | null;
  setCurrentUser: Dispatch<SetStateAction<UserProfile | null>>;
  showAuthModal: boolean;
  setShowAuthModal: Dispatch<SetStateAction<boolean>>;
  authModalMode: "signin" | "signup";
  setAuthModalMode: Dispatch<SetStateAction<"signin" | "signup">>;
  authModalCustomTitle: string;
  setAuthModalCustomTitle: Dispatch<SetStateAction<string>>;
  authModalCustomSubtitle: string;
  setAuthModalCustomSubtitle: Dispatch<SetStateAction<string>>;
  pendingExamAction: (() => void) | null;
  setPendingExamAction: Dispatch<SetStateAction<(() => void) | null>>;
  showWelcomeLoginPopup: boolean;
  setShowWelcomeLoginPopup: Dispatch<SetStateAction<boolean>>;
  profileName: string;
  setProfileName: Dispatch<SetStateAction<string>>;
  profileEmail: string;
  setProfileEmail: Dispatch<SetStateAction<string>>;
  profilePhone: string;
  setProfilePhone: Dispatch<SetStateAction<string>>;
  profileId: string;
  setProfileId: Dispatch<SetStateAction<string>>;
  profileAvatarUrl: string;
  setProfileAvatarUrl: Dispatch<SetStateAction<string>>;
  examPapers: ExamPaper[];
  setExamPapers: Dispatch<SetStateAction<ExamPaper[]>>;
  packagesList: PackageItem[];
  setPackagesList: Dispatch<SetStateAction<PackageItem[]>>;
  takingExamModal: ExamPaper | null;
  setTakingExamModal: Dispatch<SetStateAction<ExamPaper | null>>;
  setQuizStarted: Dispatch<SetStateAction<boolean>>;
  setLoading: Dispatch<SetStateAction<boolean>>;
  setDrawerOpen: Dispatch<SetStateAction<boolean>>;
  shouldRestoreNextScrollRef: MutableRefObject<boolean>;
  handleOpenTakeExamDirectlyRef: MutableRefObject<
    (paper: ExamPaper, options?: { skipStartAd?: boolean }) => Promise<void>
  >;
  startQuizFlowRef: MutableRefObject<
    (
      title: string,
      subtitle: string,
      customQuestionSet?: Question[],
      skipAuthCheck?: boolean
    ) => void
  >;
  handleOneSignalLogoutRef: MutableRefObject<() => Promise<void>>;
}

export function useHomeAuthAndBilling(params: UseHomeAuthAndBillingParams) {
  const {
    currentScreen,
    setCurrentScreen,
    previousScreen,
    setPreviousScreen,
    soundEnabled,
    isLoggedIn,
    setIsLoggedIn,
    authHydrated,
    setAuthHydrated,
    currentUser,
    setCurrentUser,
    showAuthModal,
    setShowAuthModal,
    authModalMode,
    setAuthModalMode,
    setAuthModalCustomTitle,
    setAuthModalCustomSubtitle,
    pendingExamAction,
    setPendingExamAction,
    showWelcomeLoginPopup,
    setShowWelcomeLoginPopup,
    profileName,
    setProfileName,
    profileEmail,
    setProfileEmail,
    profilePhone,
    setProfilePhone,
    profileId,
    setProfileId,
    profileAvatarUrl,
    setProfileAvatarUrl,
    examPapers,
    setExamPapers,
    packagesList,
    setPackagesList,
    takingExamModal,
    setTakingExamModal,
    setQuizStarted,
    setLoading,
    setDrawerOpen,
    shouldRestoreNextScrollRef,
    handleOpenTakeExamDirectlyRef,
    startQuizFlowRef,
    handleOneSignalLogoutRef,
  } = params;

  const welcomePopupCheckedRef = useRef<boolean>(false);

  // Auth view refresh & logout modal state
  const [authViewRefreshKey, setAuthViewRefreshKey] = useState<number>(0);
  const [isRefreshingAuthView, setIsRefreshingAuthView] = useState<boolean>(false);
  const [showLogoutConfirmModal, setShowLogoutConfirmModal] = useState<boolean>(false);

  // Profile Edit & Password Modal state
  const [isEditProfileOpen, setIsEditProfileOpen] = useState<boolean>(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState<boolean>(false);
  const [isSavingProfile, setIsSavingProfile] = useState<boolean>(false);
  const [editProfileError, setEditProfileError] = useState<string>("");
  const [editProfileSuccess, setEditProfileSuccess] = useState<string>("");
  const [currentPasswordInput, setCurrentPasswordInput] = useState<string>("");
  const [newPasswordInput, setNewPasswordInput] = useState<string>("");
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState<string>("");
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);
  const [changePasswordError, setChangePasswordError] = useState<string>("");
  const [changePasswordSuccess, setChangePasswordSuccess] = useState<string>("");

  // Package purchase & subscription state
  const [selectedPurchasePkg, setSelectedPurchasePkg] = useState<any | null>(null);
  const [activeSubscription, setActiveSubscription] = useState<UserSubscription | null>(null);
  const [, setUserPaymentTransactions] = useState<PaymentTransaction[]>([]);
  const [selectedManualMethod, setSelectedManualMethod] = useState<ManualPaymentMethod | null>(null);
  const [manualSenderNumber, setManualSenderNumber] = useState<string>("");
  const [, setManualTrxId] = useState<string>("");
  const [isSubmittingManualPayment, setIsSubmittingManualPayment] = useState<boolean>(false);
  const [manualPaymentError, setManualPaymentError] = useState<string>("");
  const [manualPaymentSuccessMsg, setManualPaymentSuccessMsg] = useState<string>("");
  const [copiedManualNumber, setCopiedManualNumber] = useState<boolean>(false);

  // Automatically route any legacy auth modal trigger to the dedicated full Auth screen
  useEffect(() => {
    if (showAuthModal) {
      setShowAuthModal(false);
      setPreviousScreen(currentScreen === "auth" ? "home" : currentScreen);
      setCurrentScreen("auth");
    }
  }, [showAuthModal, currentScreen, setShowAuthModal, setPreviousScreen, setCurrentScreen]);

  // Show Welcome Login Popup once per app session for unregistered users
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (authHydrated) return;
    const fallbackTimer = setTimeout(() => {
      setAuthHydrated(true);
    }, 650);
    return () => clearTimeout(fallbackTimer);
  }, [authHydrated, setAuthHydrated]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!authHydrated || welcomePopupCheckedRef.current) return;
    try {
      if (sessionStorage.getItem("jobmaster_welcome_login_popup_dismissed") === "true") {
        welcomePopupCheckedRef.current = true;
        return;
      }
    } catch {}

    if (isLoggedIn || currentUser) {
      welcomePopupCheckedRef.current = true;
      return;
    }
    try {
      const cachedRaw = localStorage.getItem("job_master_current_user");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && parsed.status !== "Banned") {
          welcomePopupCheckedRef.current = true;
          return;
        }
      }
    } catch {}

    const search = window.location.search || "";
    const hash = window.location.hash || "";
    if (
      currentScreen === "auth" ||
      currentScreen === "quiz" ||
      showAuthModal ||
      takingExamModal !== null ||
      search.includes("code=") ||
      hash.includes("access_token=") ||
      search.includes("view=live-quiz") ||
      search.includes("view=quiz") ||
      search.includes("view=live_quiz") ||
      search.includes("view=exam") ||
      search.includes("view=auth")
    ) {
      welcomePopupCheckedRef.current = true;
      return;
    }

    const showTimer = setTimeout(() => {
      welcomePopupCheckedRef.current = true;
      try {
        if (sessionStorage.getItem("jobmaster_welcome_login_popup_dismissed") === "true") {
          return;
        }
      } catch {}
      setShowWelcomeLoginPopup(true);
    }, 250);

    return () => clearTimeout(showTimer);
  }, [
    authHydrated,
    isLoggedIn,
    currentUser,
    currentScreen,
    showAuthModal,
    takingExamModal,
    setShowWelcomeLoginPopup,
  ]);

  useEffect(() => {
    if (showWelcomeLoginPopup && (isLoggedIn || currentUser || currentScreen === "auth")) {
      setShowWelcomeLoginPopup(false);
    }
  }, [showWelcomeLoginPopup, isLoggedIn, currentUser, currentScreen, setShowWelcomeLoginPopup]);

  const openAuthScreen = (mode: "signin" | "signup" = "signin") => {
    setPreviousScreen(currentScreen === "auth" ? "home" : currentScreen);
    setAuthModalMode(mode);
    setCurrentScreen("auth");
    setShowAuthModal(false);
  };

  const handleDismissWelcomeLoginPopup = () => {
    if (soundEnabled) quizAudio.playClick();
    try {
      sessionStorage.setItem("jobmaster_welcome_login_popup_dismissed", "true");
    } catch {}
    setShowWelcomeLoginPopup(false);
  };

  const handleConfirmWelcomeLoginPopup = () => {
    if (soundEnabled) quizAudio.playClick();
    try {
      sessionStorage.setItem("jobmaster_welcome_login_popup_dismissed", "true");
    } catch {}
    setShowWelcomeLoginPopup(false);
    openAuthScreen("signin");
  };

  const requireWelcomeLogin = (): boolean => {
    if (isLoggedIn && currentUser) return true;
    if (soundEnabled) quizAudio.playClick();
    setShowWelcomeLoginPopup(true);
    return false;
  };

  const handleSaveProfile = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setEditProfileError("");
    setEditProfileSuccess("");

    const newName = profileName.trim();
    const newPhone = profilePhone.trim();
    const newEmail = profileEmail.trim();

    if (!newName) {
      setEditProfileError("অনুগ্রহ করে আপনার নাম লিখুন।");
      return;
    }

    if (newEmail && !newEmail.includes("@")) {
      setEditProfileError("অনুগ্রহ করে একটি সঠিক ইমেইল এড্রেস লিখুন।");
      return;
    }

    setIsSavingProfile(true);

    try {
      const userId = currentUser?.id || `usr-${Date.now()}`;
      const activeStudentId = currentUser?.student_id || profileId || undefined;
      const safeAvatarToSave = getSafeHttpAvatarUrl(profileAvatarUrl || currentUser?.avatar_url);
      let res: any;
      try {
        const apiRes = await fetch("/api/user/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "update-profile",
            userId,
            newFullName: newName,
            phoneNumber: newPhone,
            avatarUrl: safeAvatarToSave || undefined,
            newEmail,
            studentId: activeStudentId,
          }),
        });
        const apiData = await apiRes.json();
        if (apiData.success && apiData.user) {
          res = apiData;
        } else {
          res = await updateUsernameOnServer(
            userId,
            newName,
            newPhone,
            safeAvatarToSave || undefined,
            newEmail,
            activeStudentId
          );
          if (!res.success && apiData.error) {
            res.error = apiData.error;
          }
        }
      } catch (e) {
        res = await updateUsernameOnServer(
          userId,
          newName,
          newPhone,
          safeAvatarToSave || undefined,
          newEmail,
          activeStudentId
        );
      }

      if (!res.success || !res.user) {
        setEditProfileError(res.error || "প্রোফাইল আপডেট করতে সমস্যা হয়েছে।");
        setIsSavingProfile(false);
        return;
      }

      const confirmedStudentId = res.user.student_id || activeStudentId || profileId;

      setCurrentUser(res.user);
      setProfileName(res.user.full_name);
      if (res.user.phone_number) setProfilePhone(res.user.phone_number);
      if (res.user.email) setProfileEmail(res.user.email);
      if (confirmedStudentId) setProfileId(confirmedStudentId);
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "job_master_current_user",
          JSON.stringify({ ...res.user, student_id: confirmedStudentId })
        );
      }

      try {
        await fetch("/api/leaderboard", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            email: normalizeEmail(newEmail || res.user.email || profileEmail) || undefined,
            userName: newName,
            studentId: confirmedStudentId,
            avatarUrl: safeAvatarToSave || undefined,
            oldStudentId: profileId && profileId !== confirmedStudentId ? profileId : undefined,
          }),
        });
      } catch (lbErr) {
        console.warn("Leaderboard sync warning:", lbErr);
      }

      const localUsersRaw = localStorage.getItem("job_master_registered_users");
      if (localUsersRaw) {
        try {
          const localUsers: UserProfile[] = JSON.parse(localUsersRaw);
          const idx = localUsers.findIndex(
            (u) =>
              u.id === userId || (u.email && u.email.toLowerCase() === newEmail.toLowerCase())
          );
          if (idx !== -1) {
            localUsers[idx] = {
              ...localUsers[idx],
              full_name: newName,
              phone_number: newPhone,
              email: newEmail || localUsers[idx].email,
              avatar_url: safeAvatarToSave || localUsers[idx].avatar_url || "",
            };
            localStorage.setItem("job_master_registered_users", JSON.stringify(localUsers));
          }
        } catch (err) {}
      }

      setEditProfileSuccess("🎉 আপনার নাম, মোবাইল নম্বর ও ইমেইল সার্ভারে সফলভাবে আপডেট হয়েছে!");
      if (soundEnabled) quizAudio.playSuccess();

      setTimeout(() => {
        setIsEditProfileOpen(false);
        setEditProfileSuccess("");
        setIsSavingProfile(false);
      }, 1000);
    } catch (err: any) {
      setEditProfileError(err?.message || "প্রোফাইল আপডেট করতে সমস্যা হয়েছে।");
      setIsSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setChangePasswordError("");
    setChangePasswordSuccess("");

    if (!newPasswordInput.trim() || newPasswordInput.trim().length < 6) {
      setChangePasswordError("নতুন পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে।");
      return;
    }

    if (newPasswordInput.trim() !== confirmNewPasswordInput.trim()) {
      setChangePasswordError("নতুন পাসওয়ার্ড এবং নিশ্চিতকরণ পাসওয়ার্ড মিলছে না।");
      return;
    }

    setIsChangingPassword(true);

    try {
      const userId = currentUser?.id || "";
      const userEmail = currentUser?.email || profileEmail || "";

      const res = await changeUserPasswordOnServer(
        userId,
        userEmail,
        currentPasswordInput.trim(),
        newPasswordInput.trim()
      );

      if (!res.success) {
        setChangePasswordError(res.error || "পাসওয়ার্ড পরিবর্তন করতে সমস্যা হয়েছে।");
        setIsChangingPassword(false);
        return;
      }

      setChangePasswordSuccess(
        res.message || "🎉 আপনার নতুন পাসওয়ার্ড সার্ভারে সফলভাবে সংরক্ষিত হয়েছে!"
      );
      if (soundEnabled) quizAudio.playSuccess();
      setCurrentPasswordInput("");
      setNewPasswordInput("");
      setConfirmNewPasswordInput("");

      setTimeout(() => {
        setIsChangePasswordOpen(false);
        setChangePasswordSuccess("");
        setIsChangingPassword(false);
      }, 1200);
    } catch (err: any) {
      setChangePasswordError(err?.message || "পাসওয়ার্ড আপডেট করতে সমস্যা হয়েছে।");
      setIsChangingPassword(false);
    }
  };

  const handleAuthSuccess = async (user: UserProfile) => {
    const persistentSid =
      user.student_id ||
      currentUser?.student_id ||
      profileId ||
      (user.id ? `JM-${user.id.substring(0, 6)}` : generateStudentId());
    user.student_id = persistentSid;
    setCurrentUser(user);
    setIsLoggedIn(true);
    setProfileName(user.full_name || "শিক্ষার্থী");
    setProfileEmail(user.email || "");
    setProfilePhone(user.phone_number || "");
    setProfileId(persistentSid);
    setShowAuthModal(false);
    setAuthModalCustomTitle("");
    setAuthModalCustomSubtitle("");

    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_current_user", JSON.stringify(user));
    }

    if (pendingExamAction) {
      const action = pendingExamAction;
      setPendingExamAction(null);
      action();
      return;
    }

    const pendingPaperId =
      typeof window !== "undefined" ? localStorage.getItem("job_master_pending_paper_id") : null;
    if (pendingPaperId) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("job_master_pending_paper_id");
        localStorage.removeItem("job_master_pending_intent");
      }
      let paper = examPapers.find((p) => p.id === pendingPaperId);
      if (!paper) {
        try {
          const allPapers = await fetchExamPapersFromDb();
          if (allPapers && allPapers.length > 0) {
            setExamPapers(allPapers);
            paper = allPapers.find((p) => p.id === pendingPaperId);
          }
        } catch (e) {}
      }
      if (paper) {
        handleOpenTakeExamDirectlyRef.current(paper);
        return;
      }
    }

    const pendingPkgId =
      typeof window !== "undefined" ? localStorage.getItem("job_master_pending_package_id") : null;
    if (pendingPkgId) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("job_master_pending_package_id");
        localStorage.removeItem("job_master_pending_intent");
      }
      let matchedPkg =
        packagesList.find((p) => p.id === pendingPkgId) ||
        DEFAULT_PACKAGES.find((p) => p.id === pendingPkgId);
      if (!matchedPkg) {
        try {
          const freshPkgs = await fetchPackagesFromDb();
          if (freshPkgs && freshPkgs.length > 0) {
            setPackagesList(freshPkgs);
            matchedPkg = freshPkgs.find((p) => p.id === pendingPkgId);
          }
        } catch (e) {}
      }
      setCurrentScreen("packages");
      if (matchedPkg) {
        setSelectedManualMethod(null);
        setManualSenderNumber("");
        setManualTrxId("");
        setManualPaymentError("");
        setManualPaymentSuccessMsg("");
        setCopiedManualNumber(false);
        setSelectedPurchasePkg(matchedPkg);
      }
      return;
    }

    const pendingIntent =
      typeof window !== "undefined" ? localStorage.getItem("job_master_pending_intent") : null;
    if (pendingIntent) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("job_master_pending_intent");
      }
      if (
        pendingIntent === "exams" ||
        pendingIntent === "all-live-exams" ||
        pendingIntent === "model_test"
      ) {
        setCurrentScreen("all-live-exams");
      } else if (pendingIntent === "live_quiz" || pendingIntent === "quiz") {
        startQuizFlowRef.current("Live Quiz Game", "লাইভ কুইজ", undefined, true);
      } else if (pendingIntent === "packages") {
        setCurrentScreen("packages");
      }
    } else if (currentScreen === "auth") {
      const dest = previousScreen && previousScreen !== "auth" ? previousScreen : "home";
      setCurrentScreen(dest);
    }
  };

  // Sync active paid package subscription & suppress all Android ads for paid subscribers
  useEffect(() => {
    const userId = currentUser?.id || "";
    const userEmail = currentUser?.email || "";

    if (!isLoggedIn || (!userId && !userEmail)) {
      setActiveSubscription(null);
      setUserPaymentTransactions([]);
      setAndroidAdsSuppressed(false);
      return;
    }

    const cached = userId ? getCachedUserSubscription(userId) : null;
    if (cached && isSubscriptionActive(cached)) {
      setActiveSubscription(cached);
      setAndroidAdsSuppressed(true);
    }

    let cancelled = false;
    fetchActiveUserSubscription(userId, userEmail).then(
      ({ activeSubscription: sub, transactions }) => {
        if (cancelled) return;
        const isActive = isSubscriptionActive(sub);
        setActiveSubscription(isActive ? sub : null);
        setUserPaymentTransactions(transactions || []);
        setAndroidAdsSuppressed(isActive);
      }
    );

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, currentUser?.id, currentUser?.email]);

  const closePackagePurchaseModal = () => {
    setSelectedPurchasePkg(null);
    setSelectedManualMethod(null);
    setManualSenderNumber("");
    setManualTrxId("");
    setManualPaymentError("");
    setManualPaymentSuccessMsg("");
    setCopiedManualNumber(false);
  };

  const handleRequireEmailAuthForPackage = (pkg: any, mode: "signin" | "signup" = "signin") => {
    if (typeof window !== "undefined" && pkg?.id) {
      localStorage.removeItem("job_master_pending_paper_id");
      localStorage.setItem("job_master_pending_package_id", pkg.id);
      localStorage.setItem("job_master_pending_intent", "packages");
    }
    closePackagePurchaseModal();
    setAuthModalMode(mode);
    setAuthModalCustomTitle("প্যাকেজ কিনতে সাইন ইন করুন");
    setAuthModalCustomSubtitle("আপনার নির্বাচিত প্যাকেজটি কিনতে অনুগ্রহ করে সাইন ইন করুন।");
    setShowAuthModal(true);
  };

  const openPackagePurchaseModal = (pkg: any) => {
    if (!isLoggedIn || !currentUser || !isValidRegisteredEmail(currentUser.email)) {
      handleRequireEmailAuthForPackage(pkg, "signin");
      return;
    }
    setSelectedManualMethod(null);
    setManualSenderNumber("");
    setManualTrxId("");
    setManualPaymentError("");
    setManualPaymentSuccessMsg("");
    setCopiedManualNumber(false);
    setSelectedPurchasePkg(pkg);
  };

  const handleCopyManualTargetNumber = async () => {
    try {
      await navigator.clipboard?.writeText(MANUAL_PAYMENT_TARGET_NUMBER_RAW);
      setCopiedManualNumber(true);
      setTimeout(() => setCopiedManualNumber(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSubmitManualPayment = async (e: React.FormEvent, pkg: any) => {
    e.preventDefault();
    setManualPaymentError("");

    if (!isLoggedIn || !currentUser || !isValidRegisteredEmail(currentUser.email)) {
      handleRequireEmailAuthForPackage(pkg, "signup");
      return;
    }

    if (!selectedManualMethod) {
      setManualPaymentError("দয়া করে একটি পেমেন্ট মাধ্যম (বিকাশ, নগদ বা রকেট) নির্বাচন করুন।");
      return;
    }

    const cleanSender = manualSenderNumber.trim();

    if (!isValidBdPhoneNumber(cleanSender)) {
      setManualPaymentError("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।");
      return;
    }

    setIsSubmittingManualPayment(true);
    try {
      const res = await fetch("/api/packages/manual-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          userEmail: currentUser.email,
          packageId: pkg.id,
          paymentMethod: selectedManualMethod,
          senderNumber: cleanSender,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        if (data?.code === "EMAIL_REGISTRATION_REQUIRED") {
          handleRequireEmailAuthForPackage(pkg, "signup");
          return;
        }
        setManualPaymentError(data?.error || "পেমেন্ট তথ্য জমা দেওয়া যায়নি। আবার চেষ্টা করুন।");
        return;
      }

      setManualPaymentSuccessMsg(
        data?.message ||
          "আপনার পেমেন্ট তথ্য সফলভাবে জমা হয়েছে! অ্যাডমিন যাচাই করে অনুমোদন দিলে আপনার প্যাকেজ অ্যাক্টিভ হবে।"
      );
      setManualSenderNumber("");
      setManualTrxId("");

      const refreshed = await fetchActiveUserSubscription(currentUser.id, currentUser.email);
      const isActive = isSubscriptionActive(refreshed.activeSubscription);
      setActiveSubscription(isActive ? refreshed.activeSubscription : null);
      setUserPaymentTransactions(refreshed.transactions || []);
      setAndroidAdsSuppressed(isActive);
    } catch (err: any) {
      setManualPaymentError(err?.message || "সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।");
    } finally {
      setIsSubmittingManualPayment(false);
    }
  };

  const handleCloseAuthScreen = () => {
    if (authModalMode === "signup") {
      setAuthModalMode("signin");
      return;
    }
    setAuthModalCustomTitle("");
    setAuthModalCustomSubtitle("");
    if (typeof window !== "undefined") {
      const pendingIntent = localStorage.getItem("job_master_pending_intent");
      if (pendingIntent === "quiz" || pendingIntent === "live_quiz") {
        localStorage.removeItem("job_master_pending_intent");
      }
    }
    shouldRestoreNextScrollRef.current = true;
    const dest = previousScreen && previousScreen !== "auth" ? previousScreen : "home";
    setCurrentScreen(dest);
    setPendingExamAction(null);
  };

  const handleCloseAuthModal = () => {
    setShowAuthModal(false);
    setAuthModalCustomTitle("");
    setAuthModalCustomSubtitle("");
    setPendingExamAction(null);

    if (typeof window !== "undefined") {
      localStorage.removeItem("job_master_pending_intent");
      localStorage.removeItem("job_master_pending_paper_id");
      localStorage.removeItem("job_master_pending_package_id");
    }

    if (!isLoggedIn && takingExamModal !== null) {
      setQuizStarted(false);
      setLoading(false);
      setTakingExamModal(null);
      setCurrentScreen("home");
      try {
        window.history.replaceState({ appRoot: true }, "", "/");
      } catch (e) {}
    }
  };

  const promptSignOut = () => {
    setDrawerOpen(false);
    setShowLogoutConfirmModal(true);
    if (soundEnabled) quizAudio.playClick();
  };

  const handleSignOut = async () => {
    try {
      await handleOneSignalLogoutRef.current();
      const supabase = getSupabase();
      if (supabase) {
        await supabase.auth.signOut();
      }
    } catch (err) {}

    localStorage.removeItem("job_master_current_user");
    localStorage.removeItem("job_master_user_avatar");
    setCurrentUser(null);
    setIsLoggedIn(false);
    setProfileName("Guest User");
    setProfileEmail("guest@jobmaster.com");
    setProfilePhone("");
    setProfileId("");
    setProfileAvatarUrl("");
    setShowLogoutConfirmModal(false);
    if (soundEnabled) quizAudio.playClick();
  };

  return {
    authViewRefreshKey,
    setAuthViewRefreshKey,
    isRefreshingAuthView,
    setIsRefreshingAuthView,
    showLogoutConfirmModal,
    setShowLogoutConfirmModal,
    isEditProfileOpen,
    setIsEditProfileOpen,
    isChangePasswordOpen,
    setIsChangePasswordOpen,
    isSavingProfile,
    editProfileError,
    setEditProfileError,
    editProfileSuccess,
    setEditProfileSuccess,
    currentPasswordInput,
    setCurrentPasswordInput,
    newPasswordInput,
    setNewPasswordInput,
    confirmNewPasswordInput,
    setConfirmNewPasswordInput,
    isChangingPassword,
    changePasswordError,
    setChangePasswordError,
    changePasswordSuccess,
    setChangePasswordSuccess,
    selectedPurchasePkg,
    setSelectedPurchasePkg,
    activeSubscription,
    selectedManualMethod,
    setSelectedManualMethod,
    manualSenderNumber,
    setManualSenderNumber,
    setManualTrxId,
    isSubmittingManualPayment,
    manualPaymentError,
    setManualPaymentError,
    manualPaymentSuccessMsg,
    setManualPaymentSuccessMsg,
    copiedManualNumber,
    setCopiedManualNumber,
    openAuthScreen,
    handleDismissWelcomeLoginPopup,
    handleConfirmWelcomeLoginPopup,
    requireWelcomeLogin,
    handleSaveProfile,
    handleUpdatePassword,
    handleAuthSuccess,
    openPackagePurchaseModal,
    closePackagePurchaseModal,
    handleRequireEmailAuthForPackage,
    handleCopyManualTargetNumber,
    handleSubmitManualPayment,
    handleCloseAuthScreen,
    handleCloseAuthModal,
    promptSignOut,
    handleSignOut,
  };
}
