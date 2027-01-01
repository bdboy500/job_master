"use client";

import dynamic from "next/dynamic";
import { Bell, BookOpen, Check, CheckCircle2, Compass, Crown, Database, FileText, HelpCircle, Loader2, Lock, LogOut, Megaphone, Newspaper, ShieldCheck, Sliders, Tag, Trophy, Users, X } from "lucide-react";
import { MASTER_ADMIN_EMAIL, canManageCourses, canManageExams, canManageLeaderboard, canManageNotifications, canManageOffers, canManagePackages, canManageQuestions, canManageSettings, canManageStaff, canManageUsers, getRoleLabelBangla } from "@/src/lib/admin_auth";
import { saveAppSettingsToDb } from "@/src/lib/app_settings";
import { AdminProvider } from "@/src/components/admin/AdminContext";
import { useAdminController } from "@/src/hooks/admin/useAdminController";

const AdminTabLoader = () => (
  <div className="bg-white border border-slate-100 rounded-[2rem] p-10 flex items-center justify-center gap-2.5 text-xs font-extrabold text-slate-500 shadow-sm">
    <Loader2 className="w-5 h-5 animate-spin text-[#129AE8]" />
    <span>অ্যাডমিন সেকশন লোড হচ্ছে...</span>
  </div>
);

const AdminPushNotificationTab = dynamic(() => import("@/src/components/AdminPushNotificationTab"), { ssr: false, loading: AdminTabLoader });
const AdminPdfSectionTab = dynamic(() => import("@/src/components/admin/AdminPdfSectionTab"), { ssr: false, loading: AdminTabLoader });
const AdminPrivacyPoliciesTab = dynamic(() => import("@/src/components/admin/AdminPrivacyPoliciesTab"), { ssr: false, loading: AdminTabLoader });
const AdminLeaderboardTab = dynamic(() => import("@/src/components/admin/AdminLeaderboardTab"), { ssr: false, loading: AdminTabLoader });
const AdminPaymentApprovalsTab = dynamic(() => import("@/src/components/admin/AdminPaymentApprovalsTab"), { ssr: false, loading: AdminTabLoader });
const AdminStaffTab = dynamic(() => import("@/src/components/admin/AdminStaffTab"), { ssr: false, loading: AdminTabLoader });
const AdminPackagesTab = dynamic(() => import("@/src/components/admin/AdminPackagesTab"), { ssr: false, loading: AdminTabLoader });
const AdminProUsersTab = dynamic(() => import("@/src/components/admin/AdminProUsersTab"), { ssr: false, loading: AdminTabLoader });
const AdminOffersTab = dynamic(() => import("@/src/components/admin/AdminOffersTab"), { ssr: false, loading: AdminTabLoader });
const AdminSwitchesTab = dynamic(() => import("@/src/components/admin/AdminSwitchesTab"), { ssr: false, loading: AdminTabLoader });
const AdminQuestionsTab = dynamic(() => import("@/src/components/admin/AdminQuestionsTab"), { ssr: false, loading: AdminTabLoader });
const AdminExamPapersTab = dynamic(() => import("@/src/components/admin/AdminExamPapersTab"), { ssr: false, loading: AdminTabLoader });
const AdminQuestionBankTab = dynamic(() => import("@/src/components/admin/AdminQuestionBankTab"), { ssr: false, loading: AdminTabLoader });
const AdminUsersTab = dynamic(() => import("@/src/components/admin/AdminUsersTab"), { ssr: false, loading: AdminTabLoader });
const AdminCoursesTab = dynamic(() => import("@/src/components/admin/AdminCoursesTab"), { ssr: false, loading: AdminTabLoader });
const AdminPrepHubTab = dynamic(() => import("@/src/components/admin/AdminPrepHubTab"), { ssr: false, loading: AdminTabLoader });
const AdminJobCircularsTab = dynamic(() => import("@/src/components/admin/AdminJobCircularsTab"), { ssr: false, loading: AdminTabLoader });
const AdminModals = dynamic(() => import("@/src/components/admin/AdminModals"), { ssr: false });
const AdminAuthScreen = dynamic(() => import("@/src/components/admin/AdminAuthScreen"), { ssr: false, loading: AdminTabLoader });

export default function AdminPage() {
  const admin = useAdminController();
  const adminContextValue = admin;
  const {
    activeProKeySet,
    activeProUsers,
    activeTab,
    addDaysToDateYMD,
    adminBearerToken,
    adminLeaderboardLastSync,
    adminLeaderboardUsers,
    adminMainRef,
    adminStaffList,
    adminSubscriptions,
    adminTransactions,
    appSettings,
    approvalActionLoadingId,
    assetLinksPkgInput,
    assetLinksSaveMsg,
    assetLinksShaInput,
    circularCategories,
    currentStaffSession,
    displayLeaderboardCount,
    displayPendingApprovalsCount,
    displayProUsersCount,
    displayQuestionBankCount,
    displayRegularExamCount,
    displayTotalQuestionsCount,
    displayUsersCount,
    examPapers,
    fetchAdminPaymentsData,
    formatDateInputYMD,
    grantProExpiryDate,
    grantProPkgId,
    handleApprovePaymentRequest,
    handleApproveStaff,
    handleCleanQuizScores,
    handleDeleteStaff,
    handleGrantProSubmit,
    handleLogout,
    handleRejectPaymentRequest,
    handleRemoveProUser,
    handleSelectUserForPro,
    handleShiftProExpiryDays,
    handleToggleStaffStatus,
    handleUpdateProExpiry,
    handleUpdateStaffRole,
    isAdminLeaderboardLoading,
    isAuthenticated,
    isCleaningScores,
    loadingPayments,
    notification,
    offers,
    packagesList,
    pendingApprovalTransactions,
    proActionLoadingKey,
    proListSearchQuery,
    refreshAdminLeaderboard,
    regularExamPapers,
    requestDeleteConfirmation,
    saveOffers,
    savingAssetLinks,
    selectedUserForPro,
    setActiveTab,
    setAdminBearerToken,
    setAdminStaffList,
    setAppSettings,
    setAssetLinksPkgInput,
    setAssetLinksSaveMsg,
    setAssetLinksShaInput,
    setEditAllTimeScore,
    setEditMonthScore,
    setEditTodayScore,
    setEditUserName,
    setEditWeekScore,
    setEditingLeaderboardUser,
    setGrantProExpiryDate,
    setGrantProPkgId,
    setNewStaffModalOpen,
    setPackagesList,
    setProListSearchQuery,
    setSavingAssetLinks,
    setSelectedUserForPro,
    triggerNotification,
    users,
  } = admin;

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <div className="w-10 h-10 border-4 border-[#129AE8] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-semibold text-slate-500">লোডিং হচ্ছে, অনুগ্রহ করে অপেক্ষা করুন...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <AdminProvider value={adminContextValue}>
        <AdminAuthScreen />
      </AdminProvider>
    );
  }

  return (
    <AdminProvider value={adminContextValue}>
    <div className="admin-panel admin-root h-screen h-dvh w-full bg-slate-50/50 flex flex-col font-sans selection:bg-[#129AE8] selection:text-white overflow-hidden">
      


      {/* Toast Notification */}
      {notification && (
        <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border text-xs font-bold transition-all animate-bounce ${
          notification.type === "success" 
            ? "bg-emerald-50 border-emerald-200 text-emerald-800" 
            : "bg-rose-50 border-rose-200 text-rose-800"
        }`}>
          {notification.type === "success" ? <Check className="w-4 h-4 shrink-0 text-emerald-600" /> : <X className="w-4 h-4 shrink-0 text-rose-600" />}
          {notification.message}
        </div>
      )}

      {/* Header Container */}
      <header className="bg-white border-b border-slate-100 px-4 sm:px-6 py-4 flex flex-row justify-between items-center shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black tracking-[0.1em] text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded uppercase">
                ADMIN HUB
              </span>
              <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                ONLINE
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-black text-slate-800 tracking-tight flex items-center gap-1.5">
              Job <span className="text-[#129AE8]">Master Panel</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* User profile identifier */}
          <div className="hidden md:flex flex-col text-right">
            <div className="flex items-center justify-end gap-1.5">
              <span className="text-xs font-black text-slate-800">
                {currentStaffSession?.name || "Super Admin"}
              </span>
              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase ${
                (currentStaffSession?.role || "admin") === "admin"
                  ? "bg-purple-100 text-purple-800 border border-purple-200"
                  : (currentStaffSession?.role || "admin") === "supervisor"
                  ? "bg-blue-100 text-blue-800 border border-blue-200"
                  : "bg-emerald-100 text-emerald-800 border border-emerald-200"
              }`}>
                {getRoleLabelBangla(currentStaffSession?.role || "admin")}
              </span>
            </div>
            <span className="text-[10px] font-bold text-slate-400">
              {currentStaffSession?.email || "mobileseba247@gmail.com"}
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="bg-rose-50 hover:bg-rose-100 text-rose-600 p-2 sm:px-4.5 sm:py-2.5 rounded-xl text-xs font-black flex items-center gap-1.5 active:scale-95 transition-all border border-rose-100/50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">লগআউট (Logout)</span>
          </button>
        </div>
      </header>

      {/* Main Body with Sidebar & Content */}
      <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
        
        {/* Navigation Tabs - Mobile Lazy Row UI */}
        <div className="block md:hidden w-full bg-white border-b border-slate-100 p-2.5 overflow-x-auto shrink-0 shadow-2xs">
          <div className="flex items-center gap-2 min-w-max px-1">
            {canManageQuestions(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("questions")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "questions"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <HelpCircle className={`w-4 h-4 ${activeTab === "questions" ? "text-white" : "text-[#129AE8]"}`} />
                <span>এমসিকিউ ভান্ডার ({displayTotalQuestionsCount})</span>
              </button>
            )}

            {canManageExams(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("exam_papers")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "exam_papers"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <FileText className={`w-4 h-4 ${activeTab === "exam_papers" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্রশ্ন পত্র তৈরি ({displayRegularExamCount})</span>
              </button>
            )}

            {(canManageExams(currentStaffSession) || canManageQuestions(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("question_bank")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "question_bank"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Database className={`w-4 h-4 ${activeTab === "question_bank" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্রশ্ন ব্যাংক ({displayQuestionBankCount})</span>
              </button>
            )}

            {canManageUsers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("users")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "users"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Users className={`w-4 h-4 ${activeTab === "users" ? "text-white" : "text-[#129AE8]"}`} />
                <span>ইউজার লিস্ট ({displayUsersCount})</span>
              </button>
            )}

            {(canManageUsers(currentStaffSession) || canManagePackages(currentStaffSession)) && (
              <>
                <button
                  onClick={() => setActiveTab("payment_approvals")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "payment_approvals"
                      ? "bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/30 scale-[1.02]"
                      : "bg-blue-50 text-blue-800 border-blue-200/80 hover:bg-blue-100"
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 ${activeTab === "payment_approvals" ? "text-white" : "text-blue-600"}`} />
                  <span>Approval ({displayPendingApprovalsCount})</span>
                </button>

                <button
                  onClick={() => setActiveTab("pro_users")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "pro_users"
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/30 scale-[1.02]"
                      : "bg-emerald-50 text-emerald-800 border-emerald-200/80 hover:bg-emerald-100"
                  }`}
                >
                  <Crown className={`w-4 h-4 ${activeTab === "pro_users" ? "text-white" : "text-emerald-600"}`} />
                  <span>প্রো ইউজার ({displayProUsersCount})</span>
                </button>
              </>
            )}

            {canManageOffers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("offers")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "offers"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Megaphone className={`w-4 h-4 ${activeTab === "offers" ? "text-white" : "text-[#129AE8]"}`} />
                <span>ব্যানার ও অফার</span>
              </button>
            )}

            {canManagePackages(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("packages")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "packages"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Tag className={`w-4 h-4 ${activeTab === "packages" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্যাকেজ কন্ট্রোল</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("courses")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "courses"
                      ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                      : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                  }`}
                >
                  <Compass className={`w-4 h-4 ${activeTab === "courses" ? "text-white" : "text-[#129AE8]"}`} />
                  <span>কোর্সসমূহ</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("prep_hub")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "prep_hub"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <BookOpen className={`w-4 h-4 ${activeTab === "prep_hub" ? "text-white" : "text-[#129AE8]"}`} />
                <span>প্রিপারেশন হাব</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("job_circulars")}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                    activeTab === "job_circulars"
                      ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                      : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                  }`}
                >
                  <Newspaper className={`w-4 h-4 ${activeTab === "job_circulars" ? "text-white" : "text-[#129AE8]"}`} />
                  <span>চাকরির বিজ্ঞপ্তি ({circularCategories.length})</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("pdf_section")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "pdf_section"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <FileText className={`w-4 h-4 ${activeTab === "pdf_section" ? "text-white" : "text-[#129AE8]"}`} />
                <span>PDF সেকশন</span>
              </button>
            )}

            {canManageSettings(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("switches")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "switches"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Sliders className={`w-4 h-4 ${activeTab === "switches" ? "text-white" : "text-[#129AE8]"}`} />
                <span>কন্ট্রোল সুইচ</span>
              </button>
            )}

            {canManageLeaderboard(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "leaderboard"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Trophy className={`w-4 h-4 ${activeTab === "leaderboard" ? "text-white" : "text-[#129AE8]"}`} />
                <span>কুইজ লিডারবোর্ড ({displayLeaderboardCount})</span>
              </button>
            )}

            {canManageNotifications(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("notifications")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "notifications"
                    ? "bg-[#129AE8] text-white border-[#129AE8] shadow-sm shadow-blue-600/30 scale-[1.02]"
                    : "bg-slate-50 text-slate-700 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                }`}
              >
                <Bell className={`w-4 h-4 ${activeTab === "notifications" ? "text-white" : "text-[#129AE8]"}`} />
                <span>পুশ নোটিফিকেশন</span>
              </button>
            )}

            {canManageStaff(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("staff")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "staff"
                    ? "bg-purple-600 text-white border-purple-600 shadow-sm shadow-purple-500/30 scale-[1.02]"
                    : "bg-purple-50 text-purple-700 border-purple-200/70 hover:bg-purple-100"
                }`}
              >
                <ShieldCheck className={`w-4 h-4 ${activeTab === "staff" ? "text-white" : "text-purple-600"}`} />
                <span>স্টাফ ও রোল ({adminStaffList.length})</span>
              </button>
            )}

            {canManageStaff(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("privacy_policies")}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap border shrink-0 ${
                  activeTab === "privacy_policies"
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/30 scale-[1.02]"
                    : "bg-indigo-50 text-indigo-700 border-indigo-200/70 hover:bg-indigo-100"
                }`}
              >
                <Lock className={`w-4 h-4 ${activeTab === "privacy_policies" ? "text-white" : "text-indigo-600"}`} />
                <span>প্রাইভেসি পলিসি (2)</span>
              </button>
            )}
          </div>
        </div>

        {/* Sidebar Left on Desktop */}
        <aside className="hidden md:flex md:w-64 bg-white border-r border-slate-100 p-4 shrink-0 flex-col justify-between overflow-y-auto">
          
          <div className="w-full flex flex-col gap-1.5">
            {/* Nav Title Desktop */}
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-2.5 py-2">
              ম্যানেজমেন্ট ড্যাশবোর্ড
            </h3>

            {/* Tab Button 1: Questions */}
            {canManageQuestions(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("questions")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "questions"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>এমসিকিউ ভান্ডার ({displayTotalQuestionsCount})</span>
              </button>
            )}

            {/* Tab Button 2: Exam Papers / Question Sets */}
            {canManageExams(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("exam_papers")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "exam_papers"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>প্রশ্ন পত্র তৈরি ({displayRegularExamCount})</span>
              </button>
            )}

            {/* Tab Button 2B: Dedicated Question Bank Section */}
            {(canManageExams(currentStaffSession) || canManageQuestions(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("question_bank")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "question_bank"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Database className="w-4 h-4" />
                <span>প্রশ্ন ব্যাংক ({displayQuestionBankCount})</span>
              </button>
            )}

            {/* Tab Button 3: Users */}
            {canManageUsers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("users")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "users"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>ইউজার লিস্ট ({displayUsersCount})</span>
              </button>
            )}

            {/* Tab Button 3A & 3B: Payment Approval & Pro Users Management */}
            {(canManageUsers(currentStaffSession) || canManagePackages(currentStaffSession)) && (
              <>
                <button
                  onClick={() => setActiveTab("payment_approvals")}
                  className={`flex flex-none items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "payment_approvals"
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-blue-50/60 hover:text-blue-700"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600" />
                    <span>Approval</span>
                  </span>
                  {displayPendingApprovalsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-200">
                      {displayPendingApprovalsCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("pro_users")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "pro_users"
                      ? "bg-emerald-50 text-emerald-700"
                      : "text-slate-600 hover:bg-emerald-50/60 hover:text-emerald-700"
                  }`}
                >
                  <Crown className="w-4 h-4 text-emerald-600" />
                  <span>প্রো ইউজার ({displayProUsersCount})</span>
                </button>
              </>
            )}

            {/* Tab Button 4: Offers */}
            {canManageOffers(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("offers")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "offers"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Megaphone className="w-4 h-4" />
                <span>ব্যানার ও অফার</span>
              </button>
            )}

            {/* Tab Button 5: Packages Management */}
            {canManagePackages(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("packages")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "packages"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>প্যাকেজ কন্ট্রোল</span>
              </button>
            )}

            {/* Tab Button 6: Our Courses Management */}
            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("courses")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "courses"
                      ? "bg-blue-50 text-[#129AE8]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Compass className="w-4 h-4" />
                  <span>কোর্সসমূহ</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("prep_hub")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "prep_hub"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span>প্রিপারেশন হাব</span>
              </button>
            )}

            {canManageCourses(currentStaffSession) && (
              <>
                <button
                  onClick={() => setActiveTab("job_circulars")}
                  className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "job_circulars"
                      ? "bg-blue-50 text-[#129AE8]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Newspaper className="w-4 h-4" />
                  <span>চাকরির বিজ্ঞপ্তি ({circularCategories.length})</span>
                </button>
              </>
            )}

            {(canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <button
                onClick={() => setActiveTab("pdf_section")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "pdf_section"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>PDF সেকশন (Supabase)</span>
              </button>
            )}

            {/* Tab Button 8: Control Switches */}
            {canManageSettings(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("switches")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "switches"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>কন্ট্রোল সুইচ (Settings)</span>
              </button>
            )}

            {/* Tab Button 9: Quiz Leaderboard */}
            {canManageLeaderboard(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "leaderboard"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Trophy className="w-4 h-4 text-[#129AE8]" />
                <span>কুইজ লিডারবোর্ড ({displayLeaderboardCount})</span>
              </button>
            )}

            {/* Tab Button 10: Push Notifications Dispatcher */}
            {canManageNotifications(currentStaffSession) && (
              <button
                onClick={() => setActiveTab("notifications")}
                className={`flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                  activeTab === "notifications"
                    ? "bg-blue-50 text-[#129AE8]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Bell className="w-4 h-4 text-[#129AE8]" />
                <span>পুশ নোটিফিকেশন হাব</span>
              </button>
            )}

            {/* Tab Button 11: Staff & RBAC Management */}
            {canManageStaff(currentStaffSession) && (
              <div className="pt-2 mt-2 border-t border-slate-100 space-y-1.5">
                <button
                  onClick={() => setActiveTab("staff")}
                  className={`w-full flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "staff"
                      ? "bg-purple-100 text-purple-900 shadow-sm"
                      : "text-purple-700 bg-purple-50/70 hover:bg-purple-100"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-purple-600" />
                  <span>স্টাফ ও এডমিন এক্সেস ({adminStaffList.length})</span>
                </button>

                <button
                  onClick={() => setActiveTab("privacy_policies")}
                  className={`w-full flex flex-none items-center justify-start gap-2.5 px-3 py-2.5 rounded-xl text-xs font-black transition-all text-left ${
                    activeTab === "privacy_policies"
                      ? "bg-indigo-100 text-indigo-900 shadow-sm"
                      : "text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100"
                  }`}
                >
                  <Lock className="w-4 h-4 text-indigo-600" />
                  <span>প্রাইভেসি পলিসি (2)</span>
                </button>
              </div>
            )}
          </div>

          {/* Infrastructure status - desktop footer */}
          <div className="hidden md:block mt-auto p-3.5 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
            <div className="flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-[10px] font-black text-slate-600 uppercase">Supabase Status</span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold leading-normal">
              Schema triggers are optimized. All mutation events log in standard JSON arrays.
            </p>
          </div>
        </aside>

        {/* Content Panel Right */}
        <main ref={adminMainRef} className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-6 touch-pan-y">
          
          {/* 1. Summary Cards Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            
            {/* Stat Box 1: Questions */}
            <div className="bg-white border border-slate-100 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#129AE8] opacity-5 rounded-full translate-x-4 -translate-y-4"></div>
              <div className="w-10 h-10 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center shrink-0">
                <HelpCircle className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">মোট প্রশ্ন সংখ্যা</span>
                <span className="text-base sm:text-lg font-black text-slate-800 leading-none">{displayTotalQuestionsCount} টি</span>
              </div>
            </div>

            {/* Stat Box 2: Total Registered Users (Clickable -> switches to Users Tab) */}
            <div 
              onClick={() => setActiveTab("users")}
              className="bg-white border border-slate-100 hover:border-blue-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all hover:shadow-md group"
              title="ইউজার লিস্ট দেখতে ক্লিক করুন"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-blue-600 opacity-5 group-hover:opacity-10 rounded-full translate-x-4 -translate-y-4 transition-opacity"></div>
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Users className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">মোট নিবন্ধিত ইউজার</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-slate-800 leading-none">{displayUsersCount} জন</span>
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">লিস্ট দেখুন &rarr;</span>
                </div>
              </div>
            </div>

            {/* Stat Box 3: Pro Users Count (Clickable -> switches to Pro Users Management) */}
            <div 
              onClick={() => setActiveTab("pro_users")}
              className="bg-white border border-slate-100 hover:border-emerald-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all hover:shadow-md group"
              title="প্রো ইউজার তালিকা ও মেয়াদ ম্যানেজ করতে ক্লিক করুন"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-600 opacity-5 group-hover:opacity-10 rounded-full translate-x-4 -translate-y-4 transition-opacity"></div>
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Crown className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">প্রো ইউজার</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-emerald-700 leading-none">
                    {displayProUsersCount} জন
                  </span>
                  <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">ম্যানেজ &rarr;</span>
                </div>
              </div>
            </div>

            {/* Stat Box 4: Quiz Contestants / Leaderboard */}
            <div 
              onClick={() => setActiveTab("leaderboard")}
              className="bg-white border border-slate-100 hover:border-blue-200 rounded-3xl p-4 sm:p-5 shadow-sm flex items-center gap-3.5 relative overflow-hidden cursor-pointer transition-all hover:shadow-md group"
              title="কুইজ লিডারবোর্ড ও প্রতিযোগী তালিকা দেখতে ক্লিক করুন"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#129AE8] opacity-5 group-hover:opacity-10 rounded-full translate-x-4 -translate-y-4 transition-opacity"></div>
              <div className="w-10 h-10 bg-blue-50 text-[#129AE8] rounded-2xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <Trophy className="w-5 h-5 stroke-[2.2px]" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">কুইজ প্রতিযোগী</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black text-[#129AE8] leading-none">
                    {displayLeaderboardCount} জন
                  </span>
                  <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md hidden sm:inline-block">লিডারবোর্ড &rarr;</span>
                </div>
              </div>
            </div>

          </div>

          {/* 2. Dynamic Panel Views */}
          
          {/* ========================================================= */}
          {/* VIEW A: QUESTIONS MANAGEMENT                               */}
          {/* ========================================================= */}
          {activeTab === "questions" && <AdminQuestionsTab />}

          {/* ========================================================= */}
          {/* VIEW EXAM PAPERS: CREATOR & MANAGEMENT                     */}
          {/* ========================================================= */}
          {activeTab === "exam_papers" && <AdminExamPapersTab />}

          {/* ========================================================= */}
          {/* VIEW QUESTION BANK: SUB-SUBJECTS & PAST QUESTION PAPERS   */}
          {/* ========================================================= */}
          {activeTab === "question_bank" && <AdminQuestionBankTab />}

          {/* ========================================================= */}
          {/* VIEW B: USER MANAGEMENT                                    */}
          {/* ========================================================= */}
          {activeTab === "users" && <AdminUsersTab />}

          {/* ========================================================= */}
          {/* VIEW B1: MANUAL PAYMENT APPROVAL QUEUE                    */}
          {/* ========================================================= */}
          {activeTab === "payment_approvals" && (
            <AdminPaymentApprovalsTab
              transactions={adminTransactions}
              users={users}
              loadingPayments={loadingPayments}
              approvalActionLoadingId={approvalActionLoadingId}
              onRefresh={() => fetchAdminPaymentsData(undefined, true)}
              onApprove={handleApprovePaymentRequest}
              onReject={handleRejectPaymentRequest}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW B2: PRO USERS MANAGEMENT                             */}
          {/* ========================================================= */}
          {activeTab === "pro_users" && (
            <AdminProUsersTab
              users={users}
              packagesList={packagesList}
              activeProUsers={activeProUsers}
              activeProKeySet={activeProKeySet}
              loadingPayments={loadingPayments}
              proListSearchQuery={proListSearchQuery}
              onChangeProListSearchQuery={setProListSearchQuery}
              selectedUserForPro={selectedUserForPro}
              onSelectUserForPro={handleSelectUserForPro}
              onClearSelectedUserForPro={() => setSelectedUserForPro(null)}
              grantProPkgId={grantProPkgId}
              onChangeGrantProPkgId={setGrantProPkgId}
              grantProExpiryDate={grantProExpiryDate}
              onChangeGrantProExpiryDate={setGrantProExpiryDate}
              proActionLoadingKey={proActionLoadingKey}
              formatDateInputYMD={formatDateInputYMD}
              addDaysToDateYMD={addDaysToDateYMD}
              onRefreshPayments={() => fetchAdminPaymentsData(undefined, true)}
              onGrantProSubmit={handleGrantProSubmit}
              onUpdateProExpiry={handleUpdateProExpiry}
              onShiftProExpiryDays={handleShiftProExpiryDays}
              onRemoveProUser={handleRemoveProUser}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW C: OFFERS & ANNOUNCEMENTS                             */}
          {/* ========================================================= */}
          {activeTab === "offers" && (
            <AdminOffersTab
              offers={offers}
              onSaveOffers={saveOffers}
              onNotify={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW E: PACKAGES MANAGEMENT                                */}
          {/* ========================================================= */}
          {activeTab === "packages" && (
            <AdminPackagesTab
              packagesList={packagesList}
              onSetPackagesList={setPackagesList}
              adminTransactions={adminTransactions}
              adminSubscriptions={adminSubscriptions}
              pendingApprovalCount={pendingApprovalTransactions.length}
              activeProUsersCount={activeProUsers.length}
              loadingPayments={loadingPayments}
              onRefreshPayments={() => fetchAdminPaymentsData(undefined, true)}
              onOpenApprovalTab={() => setActiveTab("payment_approvals")}
              onRequestDeleteConfirmation={requestDeleteConfirmation}
              onNotify={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW F: OUR COURSES MANAGEMENT                             */}
          {/* ========================================================= */}
          {activeTab === "courses" && <AdminCoursesTab />}

          {/* ========================================================= */}
          {/* VIEW G: PREPARATION HUB & SUB-CATEGORIES MANAGEMENT       */}
          {/* ========================================================= */}
          {activeTab === "prep_hub" && <AdminPrepHubTab />}

          {/* ========================================================= */}
          {/* VIEW: JOB CIRCULARS ("চাকরির বিজ্ঞপ্তি") MANAGEMENT          */}
          {/* ========================================================= */}
          {activeTab === "job_circulars" && <AdminJobCircularsTab />}

          {/* ========================================================= */}
          {/* VIEW: CONTROL SWITCHES & HOME LIMITS                       */}
          {/* ========================================================= */}
          {activeTab === "switches" && (
            <AdminSwitchesTab
              appSettings={appSettings}
              setAppSettings={setAppSettings}
              saveAppSettingsToDb={saveAppSettingsToDb}
              triggerNotification={triggerNotification}
              requestDeleteConfirmation={requestDeleteConfirmation}
              assetLinksPkgInput={assetLinksPkgInput}
              setAssetLinksPkgInput={setAssetLinksPkgInput}
              assetLinksShaInput={assetLinksShaInput}
              setAssetLinksShaInput={setAssetLinksShaInput}
              savingAssetLinks={savingAssetLinks}
              setSavingAssetLinks={setSavingAssetLinks}
              assetLinksSaveMsg={assetLinksSaveMsg}
              setAssetLinksSaveMsg={setAssetLinksSaveMsg}
            />
          )}

          {/* TAB 9: LEADERBOARD MANAGEMENT */}
          {activeTab === "leaderboard" && (
            <AdminLeaderboardTab
              users={adminLeaderboardUsers}
              activeProKeySet={activeProKeySet}
              lastSync={adminLeaderboardLastSync}
              isLoading={isAdminLeaderboardLoading}
              isCleaningScores={isCleaningScores}
              onRefresh={refreshAdminLeaderboard}
              onCleanScores={handleCleanQuizScores}
              onEditUser={(user) => {
                setEditingLeaderboardUser(user);
                setEditUserName(user.name);
                setEditTodayScore(user.today_score || 0);
                setEditWeekScore(user.week_score || 0);
                setEditMonthScore(user.month_score || 0);
                setEditAllTimeScore(user.all_time_score || 0);
              }}
            />
          )}

          {/* TAB 10: STAFF & RBAC MANAGEMENT */}
          {activeTab === "staff" && (
            <AdminStaffTab
              staffList={adminStaffList}
              onSetStaffList={setAdminStaffList}
              onOpenNewStaffModal={() => setNewStaffModalOpen(true)}
              onApproveStaff={handleApproveStaff}
              onUpdateStaffRole={handleUpdateStaffRole}
              onToggleStaffStatus={handleToggleStaffStatus}
              onDeleteStaff={handleDeleteStaff}
              onNotify={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW K: PUSH NOTIFICATIONS BROADCAST HUB                  */}
          {/* ========================================================= */}
          {activeTab === "notifications" && canManageNotifications(currentStaffSession) && (
            <AdminPushNotificationTab
              examPapers={regularExamPapers}
              triggerNotification={triggerNotification}
            />
          )}

          {/* ========================================================= */}
          {/* VIEW K2: PDF SECTION (SUPABASE STORAGE + DELETE/READ)     */}
          {/* ========================================================= */}
          {activeTab === "pdf_section" &&
            (canManageCourses(currentStaffSession) || canManageExams(currentStaffSession)) && (
              <AdminPdfSectionTab
                adminEmail={currentStaffSession?.email || MASTER_ADMIN_EMAIL}
                bearerToken={adminBearerToken}
                onTokenRefreshed={(token) => setAdminBearerToken(token)}
                onNotify={triggerNotification}
              />
            )}

          {/* ========================================================= */}
          {/* VIEW L: PRIVACY POLICIES HUB (ADMIN ONLY)                 */}
          {/* ========================================================= */}
          {activeTab === "privacy_policies" && canManageStaff(currentStaffSession) && (
            <AdminPrivacyPoliciesTab onNotify={triggerNotification} />
          )}

        </main>

        <AdminModals />

      </div>
    </div>
    </AdminProvider>
  );
}
