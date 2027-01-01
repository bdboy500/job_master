"use client";

import { AlertCircle, Award, Clock, HelpCircle, Play, RefreshCw, Share2, Timer, WifiOff, X } from "lucide-react";
import HomeQuickToolAndQuitModals from "@/src/components/home/HomeQuickToolAndQuitModals";
import HomeExamArenaModals from "@/src/components/home/HomeExamArenaModals";
import HomePurchaseModal from "@/src/components/home/HomePurchaseModal";
import HomeAnswerSheetModal from "@/src/components/home/HomeAnswerSheetModal";
import HomeDesktopModals from "@/src/components/home/HomeDesktopModals";
import { formatLiveElapsed, getExamParticipantDisplay } from "@/src/lib/home_helpers";
import { quizAudio } from "@/src/lib/audio";
import { incrementExamParticipantCount, toBanglaDigits } from "@/src/lib/exams";
import { QuizGiftRulesModal } from "@/src/components/QuizGiftBanner";
import HomeGlobalOverlays from "@/src/components/home/HomeGlobalOverlays";
import dynamic from "next/dynamic";
import { useHomeContext } from "./HomeContext";

const AuthModal = dynamic(() => import("@/src/components/AuthModal"), { ssr: false });
const ExamStartModal = dynamic(() => import("@/src/components/ExamStartModal"), { ssr: false });
const IntroOffer = dynamic(() => import("@/src/components/intro-offer"), { ssr: false });
const PushPermissionModal = dynamic(() => import("@/src/components/PushPermissionModal"), {
  ssr: false,
});

export default function HomeOverlaysAndModals() {
  const {
    activeCustomSheet,
    allCoursesData,
    allPrepSubjectsData,
    appSettings,
    archiveModalOpen,
    authModalCustomSubtitle,
    authModalCustomTitle,
    authModalMode,
    changePasswordError,
    changePasswordSuccess,
    closeCustomSheet,
    closePackagePurchaseModal,
    confirmNewPasswordInput,
    copiedManualNumber,
    currentPasswordInput,
    currentScreen,
    currentUser,
    customExamSubjects,
    customSubjectsError,
    editProfileError,
    editProfileSuccess,
    examPapers,
    examParticipantCounts,
    examResultSummary,
    examSubmitted,
    examTimer,
    examUserAnswers,
    finishQuizEarly,
    getPaperSubjectDisplayName,
    handleAcceptSoftPrompt,
    handleAuthSuccess,
    handleCloseAuthModal,
    handleCloseQuizGiftRules,
    handleConfirmWelcomeLoginPopup,
    handleCopyManualTargetNumber,
    handleDismissSoftPrompt,
    handleDismissWelcomeLoginPopup,
    handleFinishExam,
    handleOpenTakeExam,
    handleOpenViewPaper,
    handleOptionSelectExam,
    handleRequireEmailAuthForPackage,
    handleSaveProfile,
    handleShareLink,
    handleSignOut,
    handleSubmitManualPayment,
    handleUpdatePassword,
    isChangePasswordOpen,
    isChangingPassword,
    isCustomSheetVisible,
    isEditProfileOpen,
    isLoadingCustomSubjects,
    isLoggedIn,
    isPaperLoading,
    isSavingProfile,
    isSubmittingManualPayment,
    loadCustomExamSubjects,
    manualPaymentError,
    manualPaymentSuccessMsg,
    manualSenderNumber,
    newPasswordInput,
    paperFilterSubject,
    profileAvatarUrl,
    profileEmail,
    profileId,
    profileName,
    profilePhone,
    questions,
    quickToolModal,
    recordQuestionStats,
    revealedAnswers,
    revealedExplanations,
    selectedCourseDetail,
    selectedCustomCount,
    selectedCustomSubject,
    selectedLiveExamModal,
    selectedManualMethod,
    selectedPrepSubject,
    selectedPurchasePkg,
    setArchiveModalOpen,
    setChangePasswordError,
    setChangePasswordSuccess,
    setConfirmNewPasswordInput,
    setCurrentPasswordInput,
    setCurrentScreen,
    setDrawerOpen,
    setEditProfileError,
    setEditProfileSuccess,
    setExamParticipantCounts,
    setExamResultSummary,
    setExamSubmitted,
    setExamUserAnswers,
    setIsChangePasswordOpen,
    setIsEditProfileOpen,
    setManualPaymentError,
    setManualSenderNumber,
    setNewPasswordInput,
    setPaperFilterSubject,
    setPendingNavigation,
    setPreviousScreen,
    setProfileEmail,
    setProfileName,
    setProfilePhone,
    setQuickToolModal,
    setRevealedAnswers,
    setRevealedExplanations,
    setSelectedCustomCount,
    setSelectedCustomSubject,
    setSelectedLiveExamModal,
    setSelectedManualMethod,
    setShowAboutModal,
    setShowContactModal,
    setShowExamSubmitConfirmModal,
    setShowLectureSheetProModal,
    setShowLogoutConfirmModal,
    setShowNotificationModal,
    setShowOfflineWarning,
    setShowQuitConfirmModal,
    setShowSettingsModal,
    setSoundEnabled,
    setTakingExamModal,
    setViewingAnswerSheetData,
    setViewingPaperModal,
    shareToastMessage,
    showAboutModal,
    showAuthModal,
    showContactModal,
    showExamSubmitConfirmModal,
    showLectureSheetProModal,
    showLogoutConfirmModal,
    showNotificationModal,
    showOfflineWarning,
    showQuitConfirmModal,
    showQuizGiftRulesModal,
    showSettingsModal,
    showSoftPrompt,
    showWelcomeLoginPopup,
    soundEnabled,
    submittedCount,
    takingExamModal,
    toastType,
    viewingAnswerSheetData,
    viewingPaperModal,
  } = useHomeContext();

  return (
    <>
        {/* Offline Connection Warning Modal Popup */}
        {showOfflineWarning && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] max-w-sm w-[92%] bg-slate-900/95 text-white p-4 rounded-2xl shadow-2xl border border-red-500/50 backdrop-blur-md flex items-center gap-3 animate-fade-in">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 border border-red-500/30">
              <WifiOff className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-black text-red-400 tracking-wide">ইন্টারনেট কানেকশন নেই!</h4>
              <p className="text-[11px] font-bold text-slate-200 leading-snug">
                লাইভ কুইজে অংশ নিতে দয়া করে ইন্টারনেট কানেক্ট করুন।
              </p>
            </div>
            <button 
              onClick={() => setShowOfflineWarning(false)}
              className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <HomeQuickToolAndQuitModals
          showQuitConfirmModal={showQuitConfirmModal}
          setShowQuitConfirmModal={setShowQuitConfirmModal}
          takingExamModal={takingExamModal}
          setTakingExamModal={setTakingExamModal}
          setExamSubmitted={setExamSubmitted}
          submittedCount={submittedCount}
          questionsLength={questions.length}
          setPendingNavigation={setPendingNavigation}
          setDrawerOpen={setDrawerOpen}
          finishQuizEarly={finishQuizEarly}
          quickToolModal={quickToolModal}
          setQuickToolModal={setQuickToolModal}
          selectedCourseDetail={selectedCourseDetail}
          selectedPrepSubject={selectedPrepSubject}
          allPrepSubjectsData={allPrepSubjectsData}
        />

        <HomeExamArenaModals
          archiveModalOpen={archiveModalOpen}
          setArchiveModalOpen={setArchiveModalOpen}
          allCoursesData={allCoursesData}
          allPrepSubjectsData={allPrepSubjectsData}
          examPapers={examPapers}
          viewingPaperModal={viewingPaperModal}
          setViewingPaperModal={setViewingPaperModal}
          paperFilterSubject={paperFilterSubject}
          setPaperFilterSubject={setPaperFilterSubject}
          revealedAnswers={revealedAnswers}
          setRevealedAnswers={setRevealedAnswers}
          revealedExplanations={revealedExplanations}
          setRevealedExplanations={setRevealedExplanations}
          takingExamModal={takingExamModal}
          setTakingExamModal={setTakingExamModal}
          examTimer={examTimer}
          examUserAnswers={examUserAnswers}
          examSubmitted={examSubmitted}
          examResultSummary={examResultSummary}
          showExamSubmitConfirmModal={showExamSubmitConfirmModal}
          setShowExamSubmitConfirmModal={setShowExamSubmitConfirmModal}
          setShowQuitConfirmModal={setShowQuitConfirmModal}
          setViewingAnswerSheetData={setViewingAnswerSheetData}
          soundEnabled={soundEnabled}
          handleOpenTakeExam={handleOpenTakeExam}
          handleOpenViewPaper={handleOpenViewPaper}
          handleOptionSelectExam={handleOptionSelectExam}
          handleFinishExam={handleFinishExam}
        />

        {/* Apple UI Package Purchase Modal (Email Required + bKash / Nagad / Rocket Manual Payment) */}
        <HomePurchaseModal
          selectedPurchasePkg={selectedPurchasePkg}
          selectedManualMethod={selectedManualMethod}
          setSelectedManualMethod={setSelectedManualMethod}
          manualPaymentError={manualPaymentError}
          setManualPaymentError={setManualPaymentError}
          manualPaymentSuccessMsg={manualPaymentSuccessMsg}
          manualSenderNumber={manualSenderNumber}
          setManualSenderNumber={setManualSenderNumber}
          copiedManualNumber={copiedManualNumber}
          isSubmittingManualPayment={isSubmittingManualPayment}
          isLoggedIn={isLoggedIn}
          currentUser={currentUser}
          soundEnabled={soundEnabled}
          closePackagePurchaseModal={closePackagePurchaseModal}
          handleShareLink={handleShareLink}
          handleRequireEmailAuthForPackage={handleRequireEmailAuthForPackage}
          handleSubmitManualPayment={handleSubmitManualPayment}
          handleCopyManualTargetNumber={handleCopyManualTargetNumber}
        />

        {/* ========================================================= */}
        {/* ANSWER SHEET / DETAILED RESULT CARD MODAL                  */}
        {/* ========================================================= */}
        <HomeAnswerSheetModal
          viewingAnswerSheetData={viewingAnswerSheetData}
          onClose={() => setViewingAnswerSheetData(null)}
        />

        {/* DESKTOP MODALS */}
        <HomeDesktopModals
          showContactModal={showContactModal}
          onCloseContactModal={() => setShowContactModal(false)}
          showAboutModal={showAboutModal}
          onCloseAboutModal={() => setShowAboutModal(false)}
          isEditProfileOpen={isEditProfileOpen}
          onCloseEditProfile={() => {
            setIsEditProfileOpen(false);
            setEditProfileError("");
            setEditProfileSuccess("");
          }}
          editProfileError={editProfileError}
          editProfileSuccess={editProfileSuccess}
          profileAvatarUrl={profileAvatarUrl}
          profileName={profileName}
          onChangeProfileName={setProfileName}
          profilePhone={profilePhone}
          onChangeProfilePhone={setProfilePhone}
          profileEmail={profileEmail}
          onChangeProfileEmail={setProfileEmail}
          profileId={profileId}
          isSavingProfile={isSavingProfile}
          onSubmitProfile={handleSaveProfile}
          isChangePasswordOpen={isChangePasswordOpen}
          onCloseChangePassword={() => {
            setIsChangePasswordOpen(false);
            setChangePasswordError("");
            setChangePasswordSuccess("");
          }}
          changePasswordError={changePasswordError}
          changePasswordSuccess={changePasswordSuccess}
          currentPasswordInput={currentPasswordInput}
          onChangeCurrentPasswordInput={setCurrentPasswordInput}
          newPasswordInput={newPasswordInput}
          onChangeNewPasswordInput={setNewPasswordInput}
          confirmNewPasswordInput={confirmNewPasswordInput}
          onChangeConfirmNewPasswordInput={setConfirmNewPasswordInput}
          isChangingPassword={isChangingPassword}
          onSubmitPassword={handleUpdatePassword}
          showNotificationModal={showNotificationModal}
          onCloseNotificationModal={() => setShowNotificationModal(false)}
          showSettingsModal={showSettingsModal}
          onCloseSettingsModal={() => setShowSettingsModal(false)}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled(!soundEnabled)}
        />

        {/* Live Exam Details Apple UI Modal */}
        {selectedLiveExamModal && (
          <div className="fixed inset-0 z-[140] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in text-left">
            <div className="bg-white rounded-[2rem] max-w-md w-full p-5 sm:p-6 space-y-4 shadow-2xl border border-slate-100 relative animate-scale-up">
              
              {/* Top Badge & Close button */}
              <div className="flex items-center justify-between">
                <span className="bg-blue-100 text-[#129AE8] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#129AE8] animate-ping"></span>
                  🔴 লাইভ পরীক্ষা বিবরণ
                </span>
                <div className="flex items-center gap-1.5">
                  <button 
                    type="button"
                    onClick={() => {
                      handleShareLink({
                        view: "exam",
                        id: selectedLiveExamModal.id,
                        title: selectedLiveExamModal.title,
                        text: `${selectedLiveExamModal.title} - JobMaster লাইভ পরীক্ষায় অংশ নিন!`
                      });
                    }}
                    className="px-2.5 py-1 text-slate-600 hover:text-[#129AE8] bg-slate-100 hover:bg-blue-50 border border-slate-200 rounded-xl transition-all cursor-pointer flex items-center gap-1 text-[11px] font-black"
                    title="পরীক্ষা লিংক শেয়ার করুন"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                  <button 
                    onClick={() => setSelectedLiveExamModal(null)}
                    className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Exam Title & Course */}
              <div className="space-y-1">
                <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  {selectedLiveExamModal.title}
                </h3>
                <p className="text-xs font-extrabold text-[#129AE8]">
                  {getPaperSubjectDisplayName(selectedLiveExamModal)}
                </p>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-2.5 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-extrabold text-slate-700">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>প্রশ্ন: {selectedLiveExamModal.questions?.length || selectedLiveExamModal.questionCount || 10} টি</span>
                </div>
                <div className="flex items-center gap-2">
                  <Timer className="w-4 h-4 text-purple-500 shrink-0" />
                  <span>সময়: {Math.ceil(((selectedLiveExamModal.questions?.length || selectedLiveExamModal.questionCount || 10) * 36) / 60)} মিনিট</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>মোট নম্বর: {selectedLiveExamModal.totalMarks || selectedLiveExamModal.questions?.length || 10}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>নেগেটিভ মার্কস: ০.৫০</span>
                </div>
              </div>

              {selectedLiveExamModal.topic && selectedLiveExamModal.topic.trim() !== "" && (
                <div className="p-3 bg-blue-50/70 border border-blue-100 rounded-2xl text-xs font-semibold text-slate-700 space-y-0.5">
                  <span className="font-black text-[#129AE8] block text-[11px]">টপিক / বিষয়বস্তু:</span>
                  <p>{selectedLiveExamModal.topic}</p>
                </div>
              )}

              {/* Live Running Timer Box & Participants */}
              <div className="p-3 bg-rose-50/80 border border-rose-100 rounded-2xl flex items-center justify-between text-xs font-bold text-rose-700">
                <span className="flex items-center gap-1.5 font-extrabold text-slate-700">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                  <span>{getExamParticipantDisplay(selectedLiveExamModal.startDateTime, selectedLiveExamModal.createdAt, examParticipantCounts[selectedLiveExamModal.id] || 0)}</span>
                </span>
                <span className="font-black text-rose-600 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatLiveElapsed(selectedLiveExamModal.startDateTime, selectedLiveExamModal.createdAt, selectedLiveExamModal.endDateTime)}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setSelectedLiveExamModal(null)}
                  className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-2xl text-xs transition-all active:scale-95 cursor-pointer"
                >
                  বাতিল করুন
                </button>
                <button
                  onClick={() => {
                    const paperToTake = selectedLiveExamModal;
                    setSelectedLiveExamModal(null);
                    handleOpenTakeExam(paperToTake);
                  }}
                  className="w-full py-3 bg-gradient-to-r from-[#129AE8] to-[#0E82C6] hover:from-[#0E82C6] hover:to-[#0B6AA3] text-white font-extrabold rounded-2xl text-xs shadow-md shadow-blue-600/20 transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  পরীক্ষা শুরু করুন
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Smart Custom Exam Half-Screen Bottom Sheet (Subject / Question Count) */}
        {activeCustomSheet && (
          <div
            className={`fixed inset-0 z-[115] flex items-end justify-center transition-opacity duration-300 ${
              isCustomSheetVisible ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {/* Dim Backdrop */}
            <div
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]"
              onClick={closeCustomSheet}
            />

            {/* Sliding Sheet Container */}
            <div
              className={`relative w-full max-w-lg bg-white rounded-t-[2rem] shadow-2xl border-t border-slate-100 max-h-[76vh] flex flex-col transform transition-transform duration-300 ease-out ${
                isCustomSheetVisible ? "translate-y-0" : "translate-y-full"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag Handle */}
              <div className="pt-2.5 pb-1 flex justify-center shrink-0">
                <div className="w-11 h-1.5 rounded-full bg-slate-300/90" />
              </div>

              {/* Sheet Header with Top-Right Close (Cross) Button */}
              <div className="px-4 sm:px-5 pb-3 pt-1 flex items-center justify-between gap-2 border-b border-slate-100 shrink-0">
                <div className="min-w-0 text-left">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                    {activeCustomSheet === "subject" ? "সাবজেক্ট সিলেক্ট করুন" : "প্রশ্ন সংখ্যা সিলেক্ট করুন"}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-400 mt-0.5">
                    {activeCustomSheet === "subject"
                      ? "যেকোনো একটি বিষয় বেছে ক্রস (×) বাটনে ক্লিক করুন"
                      : "কতটি প্রশ্নে পরীক্ষা দিতে চান বেছে নিন"}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {activeCustomSheet === "subject" && (
                    <button
                      type="button"
                      onClick={() => loadCustomExamSubjects(true)}
                      disabled={isLoadingCustomSubjects}
                      title="রিফ্রেশ"
                      className="p-2 text-slate-500 hover:text-[#129AE8] hover:bg-blue-50 rounded-full transition-all cursor-pointer disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingCustomSubjects ? "animate-spin" : ""}`} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={closeCustomSheet}
                    aria-label="বন্ধ করুন"
                    className="p-2 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full transition-all active:scale-95 cursor-pointer"
                  >
                    <X className="w-4.5 h-4.5 stroke-[2.4]" />
                  </button>
                </div>
              </div>

              {/* Sheet Body */}
              <div className="p-4 sm:p-5 overflow-y-auto pb-8">
                {activeCustomSheet === "subject" ? (
                  isLoadingCustomSubjects ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      {Array.from({ length: 8 }).map((_, i) => (
                        <div
                          key={i}
                          className="h-12 rounded-xl border border-slate-200/80 bg-slate-50 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : customSubjectsError ? (
                    <div className="py-6 text-center space-y-3">
                      <p className="text-xs sm:text-sm font-bold text-slate-600">{customSubjectsError}</p>
                      <button
                        type="button"
                        onClick={() => loadCustomExamSubjects(true)}
                        className="px-4 py-2 bg-[#129AE8] hover:bg-blue-700 text-white text-xs font-black rounded-xl shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>আবার চেষ্টা করুন</span>
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      {customExamSubjects.map((subj) => {
                        const isSelected = selectedCustomSubject?.name === subj.name;
                        return (
                          <button
                            key={subj.name}
                            type="button"
                            onClick={() => {
                              if (soundEnabled) quizAudio.playClick();
                              setSelectedCustomSubject(subj);
                            }}
                            className={`px-3 py-3 rounded-xl border text-left transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2.5 min-w-0 ${
                              isSelected
                                ? "bg-blue-50/90 border-[#129AE8] shadow-xs shadow-blue-600/10"
                                : "bg-white border-slate-200/90 hover:border-blue-300"
                            }`}
                          >
                            {/* Radio Circle */}
                            <span
                              className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected ? "border-[#129AE8]" : "border-slate-400"
                              }`}
                            >
                              {isSelected && (
                                <span className="w-2.5 h-2.5 rounded-full bg-[#129AE8]" />
                              )}
                            </span>

                            <span
                              className={`text-xs sm:text-[13px] font-bold leading-snug line-clamp-2 min-w-0 flex-1 ${
                                isSelected ? "text-[#0B6AA3]" : "text-slate-800"
                              }`}
                            >
                              {subj.bnName}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {([10, 20, 50] as const).map((cnt) => {
                      const isSelected = selectedCustomCount === cnt;
                      const effectiveCnt = selectedCustomSubject ? Math.min(cnt, selectedCustomSubject.count) : cnt;
                      const mins = Math.ceil((effectiveCnt * 36) / 60);
                      return (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => {
                            if (soundEnabled) quizAudio.playClick();
                            setSelectedCustomCount(cnt);
                          }}
                          className={`px-3.5 py-3.5 rounded-xl border text-left transition-all active:scale-[0.98] cursor-pointer flex items-center gap-2.5 min-w-0 ${
                            isSelected
                              ? "bg-blue-50/90 border-[#129AE8] shadow-xs shadow-blue-600/10"
                              : "bg-white border-slate-200/90 hover:border-blue-300"
                          }`}
                        >
                          {/* Radio Circle */}
                          <span
                            className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                              isSelected ? "border-[#129AE8]" : "border-slate-400"
                            }`}
                          >
                            {isSelected && (
                              <span className="w-2.5 h-2.5 rounded-full bg-[#129AE8]" />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <span
                              className={`text-xs sm:text-sm font-black block leading-tight ${
                                isSelected ? "text-[#0B6AA3]" : "text-slate-800"
                              }`}
                            >
                              {toBanglaDigits(cnt)} টি প্রশ্ন
                            </span>
                            <span className="text-[10.5px] font-bold text-slate-400 block mt-0.5">
                              সময়: {toBanglaDigits(mins)} মিনিট
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Auth Protection Modal */}
        <AuthModal
          isOpen={showAuthModal}
          initialMode={authModalMode}
          customTitle={authModalCustomTitle}
          customSubtitle={authModalCustomSubtitle}
          onClose={handleCloseAuthModal}
          onAuthSuccess={handleAuthSuccess}
        />

        {/* Offline Exam Start & Execution Component */}
        <ExamStartModal
          paper={takingExamModal}
          isOpen={false}
          onClose={() => setTakingExamModal(null)}
          onSubmitExam={(paper, answers, timeSpent) => {
            setTakingExamModal(null);
            setExamUserAnswers(answers);
            setExamSubmitted(true);
            incrementExamParticipantCount(paper.id).then((updatedCounts) => {
              if (updatedCounts) {
                setExamParticipantCounts(updatedCounts);
              }
            });
            // Calculate exam score and result summary
            const questions = paper.questions || [];
            let correct = 0;
            let wrong = 0;
            let skipped = 0;
            questions.forEach((q, idx) => {
              const userAns = answers[idx];
              const correctIdx = (q as any).correctAnswer ?? (q as any).correctIndex ?? q.correctOptionIndex ?? 0;
              if (userAns === undefined) {
                skipped++;
              } else if (userAns === correctIdx) {
                correct++;
              } else {
                wrong++;
              }
            });
            const marks = correct * 1 - wrong * 0.25;
            setExamResultSummary({
              totalQuestions: questions.length,
              correct,
              wrong,
              skipped,
              marks: Math.max(0, marks),
              timeSpentSeconds: timeSpent,
            });
            if (questions.length > 0) {
              recordQuestionStats({
                seen: questions.length,
                correct,
                wrong,
                skipped,
              });
            }
            if (soundEnabled) quizAudio.playSuccess();
          }}
        />

        {/* Intro Special Offer Popup Modal */}
        {appSettings?.popupNotification?.enabled !== false && (
          <IntroOffer 
            config={appSettings?.popupNotification}
            disabled={showWelcomeLoginPopup || currentScreen === "auth" || currentScreen === "quiz" || takingExamModal !== null || (typeof window !== "undefined" && (window.location.search.includes("quiz") || window.location.search.includes("live-quiz")))} 
            onAction={(targetScreen) => setCurrentScreen((targetScreen as any) || "all-live-exams")} 
          />
        )}

        {/* Soft-Prompt Push Notification Modal */}
        <PushPermissionModal
          isOpen={showSoftPrompt && currentScreen !== "auth" && currentScreen !== "quiz" && !showAuthModal && !showWelcomeLoginPopup}
          onAccept={handleAcceptSoftPrompt}
          onDismiss={handleDismissSoftPrompt}
        />

        {/* Quiz Gift Contest Rules Modal */}
        <QuizGiftRulesModal
          isOpen={showQuizGiftRulesModal}
          onClose={handleCloseQuizGiftRules}
        />

        <HomeGlobalOverlays
          showLogoutConfirmModal={showLogoutConfirmModal}
          setShowLogoutConfirmModal={setShowLogoutConfirmModal}
          handleSignOut={handleSignOut}
          isPaperLoading={isPaperLoading}
          showWelcomeLoginPopup={showWelcomeLoginPopup}
          isLoggedIn={isLoggedIn}
          handleDismissWelcomeLoginPopup={handleDismissWelcomeLoginPopup}
          handleConfirmWelcomeLoginPopup={handleConfirmWelcomeLoginPopup}
          showLectureSheetProModal={showLectureSheetProModal}
          setShowLectureSheetProModal={setShowLectureSheetProModal}
          onGoToPackages={() => {
            setPreviousScreen(currentScreen);
            setCurrentScreen("packages");
          }}
          shareToastMessage={shareToastMessage}
          toastType={toastType}
          soundEnabled={soundEnabled}
        />
    </>
  );
}
