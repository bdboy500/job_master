"use client";

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import {
  AdminRole,
  AdminStaffUser,
  MASTER_ADMIN_EMAIL,
  approveStaffRequest,
  clearAdminSession,
  deleteStaffAccount,
  fetchAdminStaffFromDb,
  getCachedAdminStaff,
  getCurrentAdminSession,
  getRoleLabelBangla,
  loginAdminWithCredentials,
  registerAdminStaffRequest,
  saveAdminStaffToDb,
  toggleStaffStatus,
  updateStaffRole,
  validateAdminSessionAgainstDb,
} from "@/src/lib/admin_auth";
import {
  readPersistedAdminTab,
  type AdminDashboardTab,
} from "@/src/components/admin/admin_helpers";

interface UseAdminAuthAndStaffParams {
  setActiveTab: React.Dispatch<React.SetStateAction<AdminDashboardTab>>;
  hasRestoredAdminTabRef: React.MutableRefObject<boolean>;
  lastSessionCheckRef: React.MutableRefObject<number>;
  triggerNotification: (type: "success" | "error", message: string) => void;
  requestDeleteConfirmation: (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => void;
}

export function useAdminAuthAndStaff({
  setActiveTab,
  hasRestoredAdminTabRef,
  lastSessionCheckRef,
  triggerNotification,
  requestDeleteConfirmation,
}: UseAdminAuthAndStaffParams) {
  // Authentication & RBAC states
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentStaffSession, setCurrentStaffSession] = useState<AdminStaffUser | null>(null);
  const [adminBearerToken, setAdminBearerToken] = useState<string | null>(null);
  const [adminStaffList, setAdminStaffList] = useState<AdminStaffUser[]>(() =>
    getCachedAdminStaff()
  );
  const [adminAuthMode, setAdminAuthMode] = useState<"login" | "register">("login");
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regRequestedRole, setRegRequestedRole] = useState<AdminRole>("editor");
  const [authLoading, setAuthLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Staff Management State
  const [newStaffModalOpen, setNewStaffModalOpen] = useState(false);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffEmail, setNewStaffEmail] = useState("");
  const [newStaffPhone, setNewStaffPhone] = useState("");
  const [newStaffPassword, setNewStaffPassword] = useState("");
  const [showNewStaffPassword, setShowNewStaffPassword] = useState(false);
  const [newStaffRole, setNewStaffRole] = useState<AdminRole>("editor");

  // Check authentication session on mount (no heavy DB queries for unauthenticated visitors)
  useEffect(() => {
    const session = getCurrentAdminSession();
    if (session && session.status === "active") {
      setCurrentStaffSession(session);
      setIsAuthenticated(true);
      if (session.role === "editor") {
        setActiveTab("questions");
      } else {
        const persistedTab = readPersistedAdminTab();
        if (persistedTab) {
          setActiveTab(persistedTab);
        }
      }
      hasRestoredAdminTabRef.current = true;
      lastSessionCheckRef.current = Date.now();
      validateAdminSessionAgainstDb(session).then((validated) => {
        if (!validated) {
          setIsAuthenticated(false);
          setCurrentStaffSession(null);
          triggerNotification("error", "আপনার অ্যাডমিন অ্যাক্সেস বাতিল বা স্থগিত করা হয়েছে।");
        } else {
          setCurrentStaffSession(validated);
        }
      });
    } else {
      hasRestoredAdminTabRef.current = true;
      setIsAuthenticated(false);
      setCurrentStaffSession(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Throttled session validator (every 5 minutes when tab is visible; focus throttled to 2 min)
  useEffect(() => {
    if (!isAuthenticated) return;

    const checkLiveSession = async (force = false) => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      const now = Date.now();
      if (!force && now - lastSessionCheckRef.current < 2 * 60 * 1000) return;
      lastSessionCheckRef.current = now;

      const activeSession = getCurrentAdminSession();
      if (activeSession) {
        const validated = await validateAdminSessionAgainstDb(activeSession);
        if (!validated) {
          setIsAuthenticated(false);
          setCurrentStaffSession(null);
          triggerNotification("error", "আপনার অ্যাডমিন অ্যাকাউন্টটি বাতিল অথবা স্থগিত করা হয়েছে!");
        } else {
          setCurrentStaffSession(validated);
        }
      }
    };

    const sessionInterval = setInterval(() => checkLiveSession(true), 5 * 60 * 1000);
    const handleWindowFocus = () => {
      checkLiveSession(false);
    };
    window.addEventListener("focus", handleWindowFocus);
    document.addEventListener("visibilitychange", handleWindowFocus);

    return () => {
      clearInterval(sessionInterval);
      window.removeEventListener("focus", handleWindowFocus);
      document.removeEventListener("visibilitychange", handleWindowFocus);
    };
  }, [isAuthenticated, lastSessionCheckRef, triggerNotification]);

  // Handle Logout
  const handleLogout = useCallback(() => {
    clearAdminSession();
    setAdminBearerToken(null);
    setIsAuthenticated(false);
    setCurrentStaffSession(null);
    setLoginIdentifier("");
    setLoginPassword("");
    triggerNotification("success", "সফলভাবে লগআউট করা হয়েছে।");
  }, [triggerNotification]);

  // Handle Login authentication
  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError("");
      setAuthLoading(true);

      const identifier = loginIdentifier.trim();
      const pass = loginPassword.trim();

      const result = await loginAdminWithCredentials(identifier, pass);
      setAuthLoading(false);

      if (result.success && result.user) {
        setCurrentStaffSession(result.user);
        setIsAuthenticated(true);
        // Mint server-signed Bearer token in memory for protected API mutations
        fetch("/api/admin/auth-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, password: pass }),
        })
          .then((r) => r.json())
          .then((d) => {
            if (d?.token) setAdminBearerToken(d.token);
          })
          .catch(() => {});
        if (result.user.role === "editor") {
          setActiveTab("questions");
        } else {
          const persistedTab = readPersistedAdminTab();
          if (persistedTab) {
            setActiveTab(persistedTab);
          }
        }
        hasRestoredAdminTabRef.current = true;
        setLoginIdentifier("");
        setLoginPassword("");
        // Refresh staff list
        const staff = await fetchAdminStaffFromDb(true);
        setAdminStaffList(staff);
        triggerNotification(
          "success",
          `স্বাগতম ${result.user.name}! (${getRoleLabelBangla(result.user.role)})`
        );
      } else {
        setLoginError(result.error || "লগইন ব্যর্থ হয়েছে! ইমেইল/ফোন ও পাসওয়ার্ড চেক করুন।");
        triggerNotification("error", result.error || "লগইন ব্যর্থ হয়েছে!");
      }
    },
    [loginIdentifier, loginPassword, setActiveTab, hasRestoredAdminTabRef, triggerNotification]
  );

  // Handle Staff Access Request / Registration
  const handleRegisterStaff = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLoginError("");
      setAuthLoading(true);

      const res = await registerAdminStaffRequest(
        regName,
        regEmail,
        regPhone,
        regPassword,
        regRequestedRole
      );
      setAuthLoading(false);

      if (res.success) {
        setRegName("");
        setRegEmail("");
        setRegPhone("");
        setRegPassword("");
        setAdminAuthMode("login");
        const staff = await fetchAdminStaffFromDb();
        setAdminStaffList(staff);
        triggerNotification(
          "success",
          res.message || "আবেদন সফলভাবে গৃহীত হয়েছে! অ্যাডমিন অনুমোদনের পর লগইন করতে পারবেন।"
        );
      } else {
        setLoginError(res.error || "আবেদন জমা দিতে সমস্যা হয়েছে।");
        triggerNotification("error", res.error || "আবেদন জমা দিতে সমস্যা হয়েছে।");
      }
    },
    [regName, regEmail, regPhone, regPassword, regRequestedRole, triggerNotification]
  );

  // Handle Staff Direct Create (Admin modal)
  const handleAddNewStaffDirect = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newStaffName.trim() || !newStaffEmail.trim() || !newStaffPassword.trim()) {
        triggerNotification("error", "দয়া করে নাম, ইমেইল ও পাসওয়ার্ড প্রদান করুন।");
        return;
      }

      const newStaff: AdminStaffUser = {
        id: `staff_${Date.now()}`,
        name: newStaffName.trim(),
        email: newStaffEmail.trim().toLowerCase(),
        phone: newStaffPhone.trim() || undefined,
        passwordHash: newStaffPassword.trim(),
        password: newStaffPassword.trim(),
        role: newStaffRole,
        status: "active",
        createdAt: new Date().toISOString(),
        approvedAt: new Date().toISOString(),
        approvedBy: currentStaffSession?.email || "admin",
      };

      const updated = await saveAdminStaffToDb([
        ...adminStaffList.filter((s) => s.email !== newStaff.email),
        newStaff,
      ]);
      setAdminStaffList(updated);
      setNewStaffModalOpen(false);
      setNewStaffName("");
      setNewStaffEmail("");
      setNewStaffPhone("");
      setNewStaffPassword("");
      setNewStaffRole("editor");
      triggerNotification(
        "success",
        `নতুন ${getRoleLabelBangla(newStaff.role)} (${newStaff.name}) সফলভাবে যুক্ত করা হয়েছে!`
      );
    },
    [
      newStaffName,
      newStaffEmail,
      newStaffPhone,
      newStaffPassword,
      newStaffRole,
      currentStaffSession?.email,
      adminStaffList,
      triggerNotification,
    ]
  );

  // Handle Approve Staff Request
  const handleApproveStaff = useCallback(
    async (staffId: string, role?: AdminRole) => {
      const target = adminStaffList.find((s) => s.id === staffId);
      if (!target) return;
      const targetRole = role || target.role || "editor";
      const updated = await approveStaffRequest(
        staffId,
        targetRole,
        currentStaffSession?.email || "admin"
      );
      setAdminStaffList(updated);
      triggerNotification(
        "success",
        `${target.name}-এর আবেদন (${getRoleLabelBangla(targetRole)}) সফলভাবে অনুমোদিত হয়েছে!`
      );
    },
    [adminStaffList, currentStaffSession?.email, triggerNotification]
  );

  // Handle Update Staff Role
  const handleUpdateStaffRole = useCallback(
    async (staffId: string, newRole: AdminRole) => {
      const target = adminStaffList.find((s) => s.id === staffId);
      if (!target) return;
      if (target.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
        triggerNotification("error", "মূল মাস্টার অ্যাডমিনের রোল পরিবর্তনযোগ্য নয়!");
        return;
      }
      const updated = await updateStaffRole(staffId, newRole);
      setAdminStaffList(updated);
      triggerNotification(
        "success",
        `${target.name}-এর রোল সফলভাবে "${getRoleLabelBangla(newRole)}" হিসেবে আপডেট করা হয়েছে!`
      );
    },
    [adminStaffList, triggerNotification]
  );

  // Handle Toggle Staff Active/Suspended
  const handleToggleStaffStatus = useCallback(
    async (staffId: string) => {
      const target = adminStaffList.find((s) => s.id === staffId);
      if (!target) return;
      if (target.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
        triggerNotification("error", "মূল মাস্টার অ্যাডমিনকে সাসপেন্ড করা যাবে না!");
        return;
      }
      const updated = await toggleStaffStatus(staffId);
      setAdminStaffList(updated);
      const updatedTarget = updated.find((s) => s.id === staffId);
      const newStatus = updatedTarget?.status;

      // If active session was suspended, kick out
      if (currentStaffSession && currentStaffSession.id === staffId && newStatus !== "active") {
        handleLogout();
        triggerNotification("error", "আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে!");
        return;
      }

      triggerNotification(
        "success",
        `${target.name}-এর একাউন্ট স্ট্যাটাস: ${newStatus === "active" ? "সক্রিয়" : "স্থগিত"} করা হয়েছে।`
      );
    },
    [adminStaffList, currentStaffSession, handleLogout, triggerNotification]
  );

  // Handle Delete Staff
  const handleDeleteStaff = useCallback(
    (staffId: string) => {
      const target = adminStaffList.find((s) => s.id === staffId);
      if (!target) return;
      if (target.email.toLowerCase() === MASTER_ADMIN_EMAIL.toLowerCase()) {
        triggerNotification("error", "মূল মাস্টার অ্যাডমিন একাউন্ট মুছে ফেলা যাবে না!");
        return;
      }
      requestDeleteConfirmation({
        title: "স্টাফ অ্যাকাউন্ট ডিলেট সতর্কবার্তা",
        itemName: `${target.name} (${target.email})`,
        message: `আপনি কি নিশ্চিত যে "${target.name}" (${target.email}) এর অ্যাডমিন একাউন্টটি স্থায়ীভাবে মুছে ফেলতে চান?`,
        onConfirm: async () => {
          const updated = await deleteStaffAccount(staffId);
          setAdminStaffList(updated);

          // If active session was deleted, kick out
          if (currentStaffSession && currentStaffSession.id === staffId) {
            handleLogout();
            triggerNotification("error", "আপনার অ্যাডমিন অ্যাকাউন্টটি মুছে ফেলা হয়েছে!");
            return;
          }

          triggerNotification("success", `${target.name}-এর একাউন্ট সফলভাবে মুছে ফেলা হয়েছে।`);
        },
      });
    },
    [adminStaffList, currentStaffSession, handleLogout, requestDeleteConfirmation, triggerNotification]
  );

  return {
    isAuthenticated,
    setIsAuthenticated,
    currentStaffSession,
    setCurrentStaffSession,
    adminBearerToken,
    setAdminBearerToken,
    adminStaffList,
    setAdminStaffList,
    adminAuthMode,
    setAdminAuthMode,
    loginIdentifier,
    setLoginIdentifier,
    loginPassword,
    setLoginPassword,
    showLoginPassword,
    setShowLoginPassword,
    regName,
    setRegName,
    regEmail,
    setRegEmail,
    regPhone,
    setRegPhone,
    regPassword,
    setRegPassword,
    showRegPassword,
    setShowRegPassword,
    regRequestedRole,
    setRegRequestedRole,
    authLoading,
    setAuthLoading,
    loginError,
    setLoginError,
    newStaffModalOpen,
    setNewStaffModalOpen,
    newStaffName,
    setNewStaffName,
    newStaffEmail,
    setNewStaffEmail,
    newStaffPhone,
    setNewStaffPhone,
    newStaffPassword,
    setNewStaffPassword,
    showNewStaffPassword,
    setShowNewStaffPassword,
    newStaffRole,
    setNewStaffRole,
    handleLogin,
    handleRegisterStaff,
    handleAddNewStaffDirect,
    handleApproveStaff,
    handleUpdateStaffRole,
    handleToggleStaffStatus,
    handleDeleteStaff,
    handleLogout,
  };
}
