"use client";

import { quizAudio } from "@/src/lib/audio";
import { HomeCoursesScreen, HomePrepAllSubjectsScreen } from "@/src/components/home/HomeCoursesAndSubjectsScreens";
import { isSubscriptionActive } from "@/src/lib/subscriptions";
import { Loader2, Lock } from "lucide-react";
import HomeRoutineScreen from "@/src/components/home/HomeRoutineScreen";
import HomeNoticeScreen from "@/src/components/home/HomeNoticeScreen";
import HomeProfileScreen from "@/src/components/home/HomeProfileScreen";
import HomePackagesScreen from "@/src/components/home/HomePackagesScreen";
import dynamic from "next/dynamic";
import LeaderboardSkeleton from "@/src/components/LeaderboardSkeleton";
import { useHomeContext } from "./HomeContext";

const AgeCheckerView = dynamic(() => import("@/src/components/AgeCheckerView"), { ssr: false });
const AuthView = dynamic(() => import("@/src/components/AuthView"), { ssr: false });
const ContactUsView = dynamic(() => import("@/src/components/ContactUsView"), {
  ssr: false,
});
const CourseExamRoutineView = dynamic(() => import("@/src/components/CourseExamRoutineView"), {
  loading: () => (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-8 flex flex-col items-center justify-center gap-3 shadow-2xs">
      <Loader2 className="w-7 h-7 animate-spin text-[#129AE8]" />
      <p className="text-xs font-black text-slate-500">কোর্স ও রুটিন লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});
const HomeCourseDetailScreen = dynamic(() => import("@/src/components/home/HomeCourseDetailScreen"), { ssr: false });
const HomeJobCircularsScreen = dynamic(() => import("@/src/components/home/HomeJobCircularsScreen"), { ssr: false });
const HomeLiveExamsScreen = dynamic(() => import("@/src/components/home/HomeLiveExamsScreen"), { ssr: false });
const HomePrepSubDetailScreen = dynamic(() => import("@/src/components/home/HomePrepSubDetailScreen"), { ssr: false });
const HomePrepSubScreen = dynamic(() => import("@/src/components/home/HomePrepSubScreen"), { ssr: false });
const HomeQuizScreen = dynamic(() => import("@/src/components/home/HomeQuizScreen"), { ssr: false });
const HomeSearchScreen = dynamic(() => import("@/src/components/home/HomeSearchScreen"), { ssr: false });
const HomeSmartCustomExamScreen = dynamic(() => import("@/src/components/home/HomeSmartCustomExamScreen"), { ssr: false });
const HomeTestsScreen = dynamic(() => import("@/src/components/home/HomeTestsScreen"), { ssr: false });
const LeaderboardView = dynamic(() => import("@/src/components/LeaderboardView"), {
  loading: () => <LeaderboardSkeleton />,
  ssr: false,
});
const LectureSheetsView = dynamic(() => import("@/src/components/LectureSheetsView"), {
  loading: () => (
    <div className="px-4 py-12 flex flex-col items-center justify-center gap-2.5">
      <Loader2 className="w-7 h-7 animate-spin text-[#129AE8]" />
      <p className="text-xs font-bold text-slate-500">লেকচার শিট লোড হচ্ছে...</p>
    </div>
  ),
  ssr: false,
});
const PrivacyPolicyView = dynamic(() => import("@/src/components/PrivacyPolicyView"), {
  ssr: false,
});

export default function HomeSecondaryScreens() {
  const {
    activeSubscription,
    allPrepSubjectsData,
    allProSectionData,
    authModalCustomSubtitle,
    authModalMode,
    authViewRefreshKey,
    completedRoutineCount,
    coursesViewMode,
    currentScreen,
    currentUser,
    examPapers,
    filteredCoursesList,
    formatBengaliExamDate,
    handleAddRoutine,
    handleAuthSuccess,
    handleCloseAuthScreen,
    handleDeleteRoutine,
    handleLectureNavStateChange,
    handleOpenSmartCustomExam,
    handleShareLink,
    handleToggleRoutine,
    initialLectureSheetId,
    initialLectureSubjectId,
    isLoggedIn,
    isProSectionActive,
    leaderboardRefreshKey,
    lectureSheetBackRef,
    newRoutineCategory,
    newRoutineText,
    openAuthScreen,
    openPackagePurchaseModal,
    packagesList,
    prepSubjectSearchQuery,
    profileAvatarUrl,
    profileEmail,
    profileId,
    profileName,
    profilePhone,
    promptSignOut,
    requireWelcomeLogin,
    routinePercentage,
    routineTasks,
    selectedCourseDetail,
    selectedPrepSubSubject,
    setActiveExamSection,
    setAuthModalMode,
    setCourseOriginScreen,
    setCurrentScreen,
    setEditProfileError,
    setEditProfileSuccess,
    setIsChangePasswordOpen,
    setIsEditProfileOpen,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setIsRefreshingLeaderboard,
    setLectureSheetHeaderTitle,
    setNewRoutineCategory,
    setNewRoutineText,
    setPrepSubjectOrigin,
    setPreviousScreen,
    setProfileEmail,
    setProfileId,
    setProfileName,
    setProfilePhone,
    setSelectedCourseDetail,
    setSelectedLevel3Topic,
    setSelectedLiveExamModal,
    setSelectedPrepSubSubject,
    setSelectedPrepSubject,
    setShowLectureSheetProModal,
    shouldRestoreNextScrollRef,
    showShareToast,
    soundEnabled,
    userQuestionStats,
  } = useHomeContext();

  return (
    <>
          {/* ========================================================= */}
          {/* 2. SCREEN: ACTIVE PLAYABLE QUIZ CONTAINER                 */}
          {/* ========================================================= */}
          {currentScreen === "quiz" && <HomeQuizScreen />}

          {/* ========================================================= */}
          {/* SCREEN: ALL LIVE EXAMS SCREEN                             */}
          {/* ========================================================= */}
          {currentScreen === "all-live-exams" && <HomeLiveExamsScreen />}

          {/* ========================================================= */}
          {/* SCREEN: SMART CUSTOM EXAM (স্মার্ট কাস্টম এক্সাম)        */}
          {/* ========================================================= */}
          {currentScreen === "smart-custom-exam" && <HomeSmartCustomExamScreen />}

          {/* ========================================================= */}
          {/* SCREEN: WEEKLY MODEL TEST SCREEN (সাপ্তাহিক মডেল টেস্ট)  */}
          {/* ========================================================= */}
          {currentScreen === "daily-quick-test" && (
            <div className="px-1.5 sm:px-2.5 pt-1 sm:pt-1.5 pb-10 animate-fade-in text-left space-y-2.5 sm:space-y-3">
              <CourseExamRoutineView
                courseName="সাপ্তাহিক মডেল টেস্ট"
                courseTitle="সাপ্তাহিক মডেল টেস্ট"
                papers={examPapers.filter(p => {
                  const pCat = (p.categoryType || "").trim().toLowerCase();
                  return pCat === "weekly_model_test";
                })}
                onStartExam={(paper) => {
                  setSelectedLiveExamModal(paper);
                }}
                onSharePaper={(paper) => {
                  handleShareLink({
                    view: "live-exam",
                    id: paper.id,
                    title: paper.title,
                    text: `${paper.title} - JobMaster সাপ্তাহিক মডেল টেস্ট`
                  });
                }}
                onViewLeaderboard={() => {
                  setCurrentScreen("rankings");
                }}
                soundEnabled={soundEnabled}
                quizAudio={quizAudio}
                formatBengaliExamDate={formatBengaliExamDate}
                showRecentArchiveOnEmpty={true}
                showRecentArchiveWhenNoUpcoming={true}
              />
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. SCREEN: COURSES SCREEN                                 */}
          {/* ========================================================= */}
          {currentScreen === "courses" && (
            <HomeCoursesScreen
              coursesViewMode={coursesViewMode}
              filteredCoursesList={filteredCoursesList}
              soundEnabled={soundEnabled}
              setIsQuestionBankActive={setIsQuestionBankActive}
              setIsProSectionActive={setIsProSectionActive}
              setSelectedCourseDetail={setSelectedCourseDetail}
              setActiveExamSection={setActiveExamSection}
              setCourseOriginScreen={setCourseOriginScreen}
              setPreviousScreen={setPreviousScreen}
              setCurrentScreen={setCurrentScreen}
              setLectureSheetHeaderTitle={setLectureSheetHeaderTitle}
              setSelectedPrepSubject={setSelectedPrepSubject}
              setSelectedPrepSubSubject={setSelectedPrepSubSubject}
              setSelectedLevel3Topic={setSelectedLevel3Topic}
            />
          )}

          {/* ========================================================= */}
          {/* PREPARATION HUB ALL SUBJECTS SCREEN                        */}
          {/* ========================================================= */}
          {currentScreen === "prep-all-subjects" && (
            <HomePrepAllSubjectsScreen
              isProSectionActive={isProSectionActive}
              allProSectionData={allProSectionData}
              allPrepSubjectsData={allPrepSubjectsData}
              prepSubjectSearchQuery={prepSubjectSearchQuery}
              soundEnabled={soundEnabled}
              isLoggedIn={isLoggedIn}
              activeSubscription={activeSubscription}
              requireWelcomeLogin={requireWelcomeLogin}
              setLectureSheetHeaderTitle={setLectureSheetHeaderTitle}
              setPreviousScreen={setPreviousScreen}
              setCurrentScreen={setCurrentScreen}
              setSelectedCourseDetail={setSelectedCourseDetail}
              setIsProSectionActive={setIsProSectionActive}
              setIsQuestionBankActive={setIsQuestionBankActive}
              setSelectedPrepSubject={setSelectedPrepSubject}
              setPrepSubjectOrigin={setPrepSubjectOrigin}
              handleOpenSmartCustomExam={handleOpenSmartCustomExam}
              setShowLectureSheetProModal={setShowLectureSheetProModal}
              showShareToast={showShareToast}
            />
          )}

          {/* ========================================================= */}
          {/* DEDICATED AGE CHECKER SCREEN (বয়স যাচাই)                  */}
          {/* ========================================================= */}
          {currentScreen === "age-checker" && (
            <div className="px-1.5 sm:px-2.5 pt-2 sm:pt-3 pb-10 animate-fade-in text-left">
              <AgeCheckerView
                soundEnabled={soundEnabled}
                onClickSound={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
              />
            </div>
          )}

          {/* ========================================================= */}
          {/* DEDICATED LECTURE SHEETS & PDF SECTION SCREENS             */}
          {/* ========================================================= */}
          {(currentScreen === "lecture-sheets" || currentScreen === "pdf-section") && (
            currentScreen === "pdf-section" && !(isLoggedIn && isSubscriptionActive(activeSubscription)) ? (
              <div className="px-4 py-12 flex flex-col items-center justify-center text-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200/80 text-[#129AE8] flex items-center justify-center shadow-2xs">
                  <Lock className="w-7 h-7 stroke-[2.2]" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  PDF সেকশনটি শুধুমাত্র প্রো ইউজারদের জন্য
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xs leading-relaxed">
                  PDF সেকশন দেখতে অনুগ্রহ করে যেকোনো একটি প্যাকেজ কিনুন।
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (soundEnabled) quizAudio.playClick();
                    setShowLectureSheetProModal(true);
                  }}
                  className="mt-1 px-5 py-2.5 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-sm font-bold shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  প্যাকেজ কিনুন
                </button>
              </div>
            ) : (
              <LectureSheetsView
                key={`${currentScreen}-${initialLectureSubjectId || "all"}-${initialLectureSheetId || "none"}`}
                mode={currentScreen === "pdf-section" ? "pdf-section" : "lecture-sheets"}
                isLocked={!(isLoggedIn && isSubscriptionActive(activeSubscription))}
                initialSubjectId={currentScreen === "pdf-section" ? null : initialLectureSubjectId}
                initialSheetId={currentScreen === "pdf-section" ? null : initialLectureSheetId}
                onRequirePackage={() => setShowLectureSheetProModal(true)}
                onClickSound={() => {
                  if (soundEnabled) quizAudio.playClick();
                }}
                onTitleChange={setLectureSheetHeaderTitle}
                backHandlerRef={lectureSheetBackRef}
                onNavStateChange={handleLectureNavStateChange}
              />
            )
          )}

          {/* ========================================================= */}
          {/* PREPARATION HUB SUB-SUBJECTS SCREEN                        */}
          {/* ========================================================= */}
          {currentScreen === "prep-sub" && <HomePrepSubScreen />}

          {/* ========================================================= */}
          {/* PREPARATION HUB SUB-SUBJECT DETAIL SCREEN (Requirement 2, 3, 4) */}
          {/* ========================================================= */}
          {currentScreen === "prep-sub-detail" && selectedPrepSubSubject && <HomePrepSubDetailScreen />}

          {/* ========================================================= */}
          {/* COURSE DETAIL SCREEN                                      */}
          {/* ========================================================= */}
          {currentScreen === "course-detail" && selectedCourseDetail && <HomeCourseDetailScreen />}

          {/* ========================================================= */}
          {/* 4. SCREEN: ROUTINE & STUDY PLANNER                        */}
          {/* ========================================================= */}
          {currentScreen === "routine" && (
            <HomeRoutineScreen
              routineTasks={routineTasks}
              completedRoutineCount={completedRoutineCount}
              routinePercentage={routinePercentage}
              newRoutineText={newRoutineText}
              setNewRoutineText={setNewRoutineText}
              newRoutineCategory={newRoutineCategory}
              setNewRoutineCategory={setNewRoutineCategory}
              handleAddRoutine={handleAddRoutine}
              handleToggleRoutine={handleToggleRoutine}
              handleDeleteRoutine={handleDeleteRoutine}
            />
          )}

          {/* ========================================================= */}
          {/* 5. SCREEN: TEST CENTER / CHOOSE MOCK                      */}
          {/* ========================================================= */}
          {currentScreen === "tests" && <HomeTestsScreen />}

          {/* ========================================================= */}
          {/* JOB CIRCULARS ("চাকরির বিজ্ঞপ্তি") SCREEN                   */}
          {/* ========================================================= */}
          {currentScreen === "job-circulars" && <HomeJobCircularsScreen />}

          {/* ========================================================= */}
          {/* NOTICE BOARD / NOTIFICATIONS SCREEN                       */}
          {/* ========================================================= */}
          {currentScreen === "notice" && <HomeNoticeScreen />}

          {/* ========================================================= */}
          {/* 6. SCREEN: PROFILE / STUDENT DATA (Apple UI Style)         */}
          {/* ========================================================= */}
          {currentScreen === "profile" && (
            <HomeProfileScreen
              profileAvatarUrl={profileAvatarUrl}
              profileName={profileName}
              profileEmail={profileEmail}
              profileId={profileId}
              studentId={currentUser?.student_id}
              isLoggedIn={isLoggedIn}
              activeSubscription={activeSubscription}
              userQuestionStats={userQuestionStats}
              soundEnabled={soundEnabled}
              onOpenPackages={() => {
                if (soundEnabled) quizAudio.playClick();
                setPreviousScreen("profile");
                setCurrentScreen("packages");
              }}
              onOpenEditProfile={() => {
                if (currentUser) {
                  setProfileName(currentUser.full_name || profileName);
                  setProfilePhone(currentUser.phone_number || profilePhone);
                  setProfileEmail(currentUser.email || profileEmail);
                  setProfileId(currentUser.student_id || profileId);
                }
                setEditProfileError("");
                setEditProfileSuccess("");
                setIsEditProfileOpen(true);
                if (soundEnabled) quizAudio.playClick();
              }}
              onOpenChangePassword={() => setIsChangePasswordOpen(true)}
              onPromptSignOut={() => promptSignOut()}
              onOpenAuthScreen={() => openAuthScreen("signin")}
            />
          )}

          {/* ========================================================= */}
          {/* 7. SCREEN: PACKAGES (Manual Mobile Banking Payment Flow)  */}
          {/* ========================================================= */}
          {currentScreen === "packages" && (
            <HomePackagesScreen
              activeSubscription={activeSubscription}
              isLoggedIn={isLoggedIn}
              userEmail={currentUser?.email}
              packagesList={packagesList}
              soundEnabled={soundEnabled}
              onOpenAuthSignUp={() => openAuthScreen("signup")}
              onOpenPackagePurchase={(pkg) => openPackagePurchaseModal(pkg)}
              onSharePackage={(pkg) =>
                handleShareLink({
                  view: "package",
                  id: pkg.id,
                  title: `JobMaster - ${pkg.title}`,
                  text: `JobMaster এর ${pkg.title} প্যাকেজ সাবস্ক্রাইব করে সকল পরীক্ষার আনলিমিটেড ও অ্যাড-ফ্রি এক্সেস পান!`,
                })
              }
            />
          )}

          {/* ========================================================= */}
          {/* 8. SCREEN: FULL SEARCH VIEW                                */}
          {/* ========================================================= */}
          {currentScreen === "search" && <HomeSearchScreen />}

          {/* ========================================================= */}
          {/* 9. SCREEN: LEADERBOARD / RANKINGS VIEW                    */}
          {/* ========================================================= */}
          {currentScreen === "rankings" && (
            <LeaderboardView
              onBack={() => {
                shouldRestoreNextScrollRef.current = true;
                setCurrentScreen("home");
              }}
              currentUserProfile={currentUser}
              userEmail={currentUser?.email || profileEmail || ""}
              profileAvatarUrl={profileAvatarUrl}
              isCurrentUserPro={isLoggedIn && isSubscriptionActive(activeSubscription)}
              refreshSignal={leaderboardRefreshKey}
              onLoadingChange={setIsRefreshingLeaderboard}
            />
          )}

          {/* ========================================================= */}
          {/* 10. SCREEN: PRIVACY POLICY VIEW                           */}
          {/* ========================================================= */}
          {currentScreen === "privacy-policy" && (
            <PrivacyPolicyView onBack={() => {
              shouldRestoreNextScrollRef.current = true;
              setCurrentScreen("home");
            }} />
          )}

          {/* ========================================================= */}
          {/* 11. SCREEN: CONTACT US VIEW                               */}
          {/* ========================================================= */}
          {currentScreen === "contact" && (
            <ContactUsView onBack={() => {
              shouldRestoreNextScrollRef.current = true;
              setCurrentScreen("home");
            }} />
          )}

          {/* ========================================================= */}
          {/* 12. SCREEN: AUTHENTICATION (SIGN IN / SIGN UP) VIEW      */}
          {/* ========================================================= */}
          {currentScreen === "auth" && (
            <AuthView
              key={authViewRefreshKey}
              onBack={handleCloseAuthScreen}
              onAuthSuccess={handleAuthSuccess}
              initialMode={authModalMode}
              onModeChange={(newMode) => setAuthModalMode(newMode)}
              noticeMessage={authModalCustomSubtitle || undefined}
            />
          )}
    </>
  );
}
