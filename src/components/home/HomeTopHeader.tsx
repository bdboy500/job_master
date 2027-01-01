"use client";

import { quizAudio } from "@/src/lib/audio";
import { ArrowLeft, Bell, GraduationCap, Menu, RefreshCw, Share2, User, X } from "lucide-react";
import ProfileImage from "@/src/components/ProfileImage";
import { isSubscriptionActive } from "@/src/lib/subscriptions";
import ProVerifiedBadge from "@/src/components/ProVerifiedBadge";
import { useHomeContext } from "./HomeContext";

export default function HomeTopHeader() {
  const {
    activeExamSection,
    activeQuizTitle,
    activeSubscription,
    attemptExitQuiz,
    authModalMode,
    courseOriginScreen,
    currentScreen,
    drawerOpen,
    handleCloseAuthScreen,
    handleResetQuizToHome,
    handleShareLink,
    isCompleted,
    isCurrentSubjectProFeature,
    isLoggedIn,
    isProSectionActive,
    isQuestionBankActive,
    isQuestionBankTarget,
    isRefreshingAuthView,
    isRefreshingLeaderboard,
    isTimedOut,
    lectureSheetBackRef,
    lectureSheetHeaderTitle,
    mainScrollContainerRef,
    openAuthScreen,
    prepSubjectOrigin,
    previousScreen,
    profileAvatarUrl,
    profileName,
    quizStarted,
    scrollPositionsRef,
    selectedCircularPost,
    selectedCourseDetail,
    selectedCourseId,
    selectedLevel3Topic,
    selectedPrepExamTypeFilter,
    selectedPrepSubSubject,
    selectedPrepSubject,
    setActiveExamSection,
    setAuthViewRefreshKey,
    setCurrentScreen,
    setDrawerOpen,
    setIsProSectionActive,
    setIsQuestionBankActive,
    setIsRefreshingAuthView,
    setIsRefreshingLeaderboard,
    setLeaderboardRefreshKey,
    setLectureSheetHeaderTitle,
    setPreviousScreen,
    setSelectedCircularPost,
    setSelectedLevel3Topic,
    setSelectedPrepExamTypeFilter,
    shouldRestoreNextScrollRef,
    soundEnabled,
  } = useHomeContext();

  return (
    <>
        {/* Main Header of the App (Strictly Fixed on Top, Never Scrolls Out of View) */}
        <header className="bg-white/95 backdrop-blur-md border-b border-slate-100 px-3 sm:px-6 md:px-12 lg:px-[16.666%] xl:px-[16.666%] 2xl:px-[20%] py-2.5 sm:py-3 flex items-center justify-between shadow-xs z-40 shrink-0 sticky top-0 select-none">
          {/* Left side: Hamburger/Back (Hidden on desktop md:hidden) and brand name */}
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1 lg:flex-initial mr-2">
            <button 
              onClick={() => {
                setDrawerOpen(false);
                if (currentScreen !== "home") {
                  shouldRestoreNextScrollRef.current = true;
                }
                if (currentScreen === "quiz") {
                  if (quizStarted && !isCompleted && !isTimedOut) {
                    attemptExitQuiz(() => {
                      setDrawerOpen(false);
                      handleResetQuizToHome();
                    });
                  } else {
                    setDrawerOpen(false);
                    handleResetQuizToHome();
                  }
                } else if (currentScreen === "course-detail") {
                  if (activeExamSection) {
                    setActiveExamSection(null);
                  } else {
                    setDrawerOpen(false);
                    const dest = (previousScreen && previousScreen !== "course-detail") ? previousScreen : (courseOriginScreen || "home");
                    setCurrentScreen(dest);
                    if (dest === "courses") {
                      setPreviousScreen("home");
                    }
                  }
                } else if (currentScreen === "courses") {
                  setDrawerOpen(false);
                  setCurrentScreen("home");
                  setPreviousScreen("home");
                } else if (currentScreen === "prep-all-subjects") {
                  setDrawerOpen(false);
                  setCurrentScreen("home");
                } else if (currentScreen === "prep-sub") {
                  setDrawerOpen(false);
                  if (activeExamSection) {
                    setActiveExamSection(null);
                  } else {
                    setIsQuestionBankActive(false);
                    setIsProSectionActive(false);
                    setCurrentScreen(prepSubjectOrigin || "home");
                  }
                } else if (currentScreen === "prep-sub-detail") {
                  setDrawerOpen(false);
                  if (selectedPrepExamTypeFilter) {
                    setSelectedPrepExamTypeFilter(null);
                  } else if (selectedLevel3Topic) {
                    setSelectedLevel3Topic(null);
                  } else {
                    const dest = (previousScreen && previousScreen !== "prep-sub-detail") ? previousScreen : "prep-sub";
                    setCurrentScreen(dest);
                    if (dest === "course-detail") {
                      setPreviousScreen(courseOriginScreen || "home");
                    }
                  }
                } else if (currentScreen === "profile") {
                  setDrawerOpen(false);
                  setCurrentScreen("home");
                } else if (currentScreen === "all-live-exams") {
                  setDrawerOpen(false);
                  const dest = (previousScreen && previousScreen !== "all-live-exams") ? previousScreen : "home";
                  setCurrentScreen(dest);
                } else if (currentScreen === "packages") {
                  setDrawerOpen(false);
                  const dest = (previousScreen && previousScreen !== "packages") ? previousScreen : "home";
                  setCurrentScreen(dest);
                } else if (currentScreen === "auth") {
                  setDrawerOpen(false);
                  handleCloseAuthScreen();
                } else if (currentScreen === "job-circulars" && selectedCircularPost) {
                  setDrawerOpen(false);
                  setSelectedCircularPost(null);
                } else if (currentScreen === "age-checker") {
                  setDrawerOpen(false);
                  setCurrentScreen(previousScreen === "prep-all-subjects" ? "prep-all-subjects" : "home");
                } else if (currentScreen === "lecture-sheets" || currentScreen === "pdf-section") {
                  setDrawerOpen(false);
                  if (lectureSheetBackRef.current?.()) {
                    // Handled nested step (reader -> modal -> subject list)
                  } else {
                    setLectureSheetHeaderTitle(null);
                    if (previousScreen === "course-detail" && selectedCourseDetail) {
                      setCurrentScreen("course-detail");
                      setPreviousScreen(courseOriginScreen || "home");
                    } else if (previousScreen === "courses") {
                      setCurrentScreen("courses");
                      setPreviousScreen("home");
                    } else if (previousScreen === "prep-all-subjects") {
                      setCurrentScreen("prep-all-subjects");
                    } else {
                      setCurrentScreen("home");
                    }
                  }
                } else if (currentScreen === "daily-quick-test") {
                  setDrawerOpen(false);
                  if (previousScreen === "course-detail" && selectedCourseDetail) {
                    setCurrentScreen("course-detail");
                    setPreviousScreen(courseOriginScreen || "home");
                  } else if (previousScreen === "courses") {
                    setCurrentScreen("courses");
                    setPreviousScreen("home");
                  } else {
                    setCurrentScreen("home");
                  }
                } else if (currentScreen === "smart-custom-exam") {
                  setDrawerOpen(false);
                  setCurrentScreen(previousScreen === "prep-all-subjects" ? "prep-all-subjects" : "home");
                } else if (currentScreen === "search" || currentScreen === "routine" || currentScreen === "tests" || currentScreen === "rankings" || currentScreen === "notice" || currentScreen === "job-circulars" || currentScreen === "cv-maker" || currentScreen === "privacy-policy" || currentScreen === "contact") {
                  setDrawerOpen(false);
                  setSelectedCircularPost(null);
                  setCurrentScreen("home");
                } else {
                  setDrawerOpen(!drawerOpen);
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 active:scale-95 transition-all z-50 relative cursor-pointer"
              id="menu-toggle-button"
            >
              {currentScreen === "all-live-exams" || currentScreen === "course-detail" || currentScreen === "courses" || currentScreen === "prep-all-subjects" || currentScreen === "prep-sub" || currentScreen === "prep-sub-detail" || currentScreen === "quiz" || currentScreen === "search" || currentScreen === "profile" || currentScreen === "rankings" || currentScreen === "notice" || currentScreen === "job-circulars" || currentScreen === "cv-maker" || currentScreen === "age-checker" || currentScreen === "lecture-sheets" || currentScreen === "pdf-section" || currentScreen === "packages" || currentScreen === "privacy-policy" || currentScreen === "contact" || currentScreen === "auth" || currentScreen === "daily-quick-test" || currentScreen === "smart-custom-exam" ? (
                <ArrowLeft className="w-6 h-6 stroke-[2.2px]" />
              ) : drawerOpen ? (
                <X className="w-6 h-6 stroke-[2.2px] text-blue-700 animate-spin-once" />
              ) : (
                <Menu className="w-6 h-6 stroke-[2.2px]" />
              )}
            </button>
            
            <button 
              onClick={() => {
                if (currentScreen === "auth") {
                  handleCloseAuthScreen();
                } else if (currentScreen === "packages") {
                  shouldRestoreNextScrollRef.current = true;
                  const dest = (previousScreen && previousScreen !== "packages") ? previousScreen : "home";
                  setCurrentScreen(dest);
                } else if (currentScreen === "quiz") {
                  if (quizStarted && !isCompleted && !isTimedOut) {
                    attemptExitQuiz(() => {
                      handleResetQuizToHome();
                    });
                  } else {
                    handleResetQuizToHome();
                  }
                } else if (currentScreen === "home") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["home"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setIsQuestionBankActive(false);
                    setIsProSectionActive(false);
                    setCurrentScreen("home");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className="flex items-center gap-1.5 sm:gap-2 ml-0.5 sm:ml-1 text-left cursor-pointer active:scale-95 transition-all min-w-0 flex-1"
              id="header-brand-button"
            >
              {/* Custom icon combining orange graduation cap */}
              <div className="bg-[#129AE8] p-1.5 sm:p-2 rounded-xl shadow-md shadow-blue-600/20 shrink-0">
                <GraduationCap className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <div className="flex flex-col justify-center min-w-0 flex-1">
                <span
                  className={`font-black text-[#1E293B] tracking-tight ${
                    currentScreen === "prep-sub-detail"
                      ? "text-[14px] min-[390px]:text-[15px] sm:text-lg md:text-xl leading-snug truncate"
                      : "text-base sm:text-lg md:text-xl leading-snug truncate"
                  }`}
                >
                  {currentScreen === "course-detail" && selectedCourseDetail ? (() => {
                    const cIdLow = (selectedCourseDetail.id || "").trim().toLowerCase();
                    const cNameLow = (selectedCourseDetail.name || "").trim().toLowerCase();
                    const cTitleLow = (selectedCourseDetail.title || "").trim().toLowerCase();
                    const isGrade1120 =
                      cIdLow === "___" ||
                      cNameLow.includes("১১-২০") ||
                      cTitleLow.includes("১৩তম - ২০তম") ||
                      cTitleLow.includes("১১-২০");
                    if (isGrade1120) {
                      return (
                        <>
                          ১১-২০ গ্রেডের <span className="text-[#129AE8]">সকল চাকরি</span>
                        </>
                      );
                    }
                    return (
                      <>
                        {selectedCourseDetail.title.split(" ")[0]}{" "}
                        <span className="text-[#129AE8]">
                          {selectedCourseDetail.title.split(" ").slice(1).join(" ")}
                        </span>
                      </>
                    );
                  })() : currentScreen === "prep-all-subjects" ? (
                    <>
                      {isProSectionActive ? "Pro" : "Preparation"} <span className="text-[#129AE8]">{isProSectionActive ? "Features" : "Hub"}</span>
                    </>
                  ) : currentScreen === "prep-sub" ? (
                    isQuestionBankActive || (!isProSectionActive && isQuestionBankTarget(selectedPrepSubject)) ? (
                      <>
                        প্রশ্ন <span className="text-[#129AE8]">ব্যাংক</span>
                      </>
                    ) : (
                      <>
                        {selectedPrepSubject}{" "}
                        <span className="text-[#129AE8]">
                          {isCurrentSubjectProFeature ? "Pro" : "Hub"}
                        </span>
                      </>
                    )
                  ) : currentScreen === "prep-sub-detail" && selectedPrepSubSubject ? (() => {
                    const cleanName = (selectedPrepSubSubject.name || "").trim();
                    const parts = cleanName.split(/\s+/).filter(Boolean);
                    if (parts.length <= 1) return cleanName;
                    return (
                      <>
                        {parts[0]} <span className="text-[#129AE8]">{parts.slice(1).join(" ")}</span>
                      </>
                    );
                  })() : currentScreen === "quiz" ? (
                    <>
                      Quiz <span className="text-[#129AE8]">Master</span>
                    </>
                  ) : currentScreen === "all-live-exams" ? (
                    <>
                      Live <span className="text-[#129AE8]">Exams</span>
                    </>
                  ) : currentScreen === "packages" ? (
                    <>
                      Packages
                    </>
                  ) : currentScreen === "profile" ? (
                    <>
                      Profile
                    </>
                  ) : currentScreen === "rankings" ? (
                    <>
                      Rankings
                    </>
                  ) : currentScreen === "notice" ? (
                    <>
                      Notice <span className="text-[#129AE8]">Board</span>
                    </>
                  ) : currentScreen === "job-circulars" ? (
                    <>
                      চাকরির <span className="text-[#129AE8]">বিজ্ঞপ্তি</span>
                    </>
                  ) : currentScreen === "cv-maker" ? (
                    <>
                      CV <span className="text-[#129AE8]">Maker</span>
                    </>
                  ) : currentScreen === "age-checker" ? (
                    <>
                      বয়স <span className="text-[#129AE8]">যাচাই</span>
                    </>
                  ) : currentScreen === "lecture-sheets" ? (
                    lectureSheetHeaderTitle ? (
                      <>{lectureSheetHeaderTitle}</>
                    ) : (
                      <>
                        লেকচার <span className="text-[#129AE8]">শিট</span>
                      </>
                    )
                  ) : currentScreen === "pdf-section" ? (
                    <>
                      PDF <span className="text-[#129AE8]">সেকশন</span>
                    </>
                  ) : currentScreen === "privacy-policy" ? (
                    <>
                      Privacy <span className="text-[#129AE8]">Policy</span>
                    </>
                  ) : currentScreen === "contact" ? (
                    <>
                      Contact & <span className="text-[#129AE8]">Support</span>
                    </>
                  ) : currentScreen === "auth" ? (
                    <>
                      {authModalMode === "signup" ? (
                        <>Sign <span className="text-[#129AE8]">Up</span></>
                      ) : (
                        <>Sign <span className="text-[#129AE8]">In</span></>
                      )}
                    </>
                  ) : currentScreen === "daily-quick-test" ? (
                    <>
                      সাপ্তাহিক <span className="text-[#129AE8]">মডেল টেস্ট</span>
                    </>
                  ) : currentScreen === "smart-custom-exam" ? (
                    <>
                      কাস্টম <span className="text-[#129AE8]">পরীক্ষা</span>
                    </>
                  ) : (
                    <span className="text-[20px] sm:text-[23px] md:text-[26px] leading-none tracking-tight">
                      Job <span className="text-[#129AE8]">Master</span>
                    </span>
                  )}
                </span>
              </div>
            </button>
          </div>

          {/* Center: Apple UI Navigation Menu for Desktop */}
          <nav className="hidden lg:flex bg-slate-100/90 border border-slate-200/70 p-1 rounded-xl items-center gap-1 shadow-inner lg:mx-auto lg:mr-10 xl:mr-16 2xl:mr-24">
            <button
              onClick={() => {
                if (currentScreen === "home") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["home"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setIsQuestionBankActive(false);
                    setIsProSectionActive(false);
                    setCurrentScreen("home");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "home"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Home
            </button>

            <button
              onClick={() => {
                if (currentScreen === "profile") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["profile"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setCurrentScreen("profile");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "profile"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Profile
            </button>

            <button
              onClick={() => {
                if (currentScreen === "rankings") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["rankings"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setCurrentScreen("rankings");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "rankings"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Rankings
            </button>

            <button
              onClick={() => {
                if (currentScreen === "packages") {
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  scrollPositionsRef.current["packages"] = 0;
                } else {
                  attemptExitQuiz(() => {
                    shouldRestoreNextScrollRef.current = false;
                    setCurrentScreen("packages");
                  });
                }
                if (soundEnabled) quizAudio.playClick();
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                currentScreen === "packages"
                  ? "bg-white text-[#129AE8] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              Package
            </button>
          </nav>

          {/* Right side: Share, Search, Notification, and Settings icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0 lg:ml-6 xl:ml-10">
            {/* Sign In Page Only: Refresh Sign In View Button */}
            {currentScreen === "auth" && authModalMode === "signin" && (
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  setIsRefreshingAuthView(true);
                  setAuthViewRefreshKey((k) => k + 1);
                  mainScrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
                  setTimeout(() => setIsRefreshingAuthView(false), 600);
                }}
                className="p-1.5 sm:p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-blue-50 text-slate-700 hover:text-[#129AE8] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-2xs"
                title="সাইন ইন পেজ রিফ্রেশ করুন"
                aria-label="Refresh Sign In Page"
              >
                <RefreshCw className={`w-4 h-4 stroke-[2.3px] ${isRefreshingAuthView ? "animate-spin text-[#129AE8]" : ""}`} />
              </button>
            )}

            {/* Quick Share Link Button */}
            <button 
              onClick={() => {
                let shareTitle = "JobMaster - চাকরি প্রস্তুতি প্ল্যাটফর্ম";
                let shareText = "JobMaster এ পরীক্ষা ও কুইজ খেলে চাকরি প্রস্তুতি নিন!";
                let shareView: string = currentScreen;
                let shareId: string | null = null;
                let shareSubId: string | null = null;

                if (currentScreen === "quiz") {
                  shareView = activeQuizTitle === "Live Quiz Game" ? "live-quiz" : "quiz";
                  shareTitle = activeQuizTitle || "JobMaster Live Quiz";
                  shareText = `${activeQuizTitle} খেলে উপহার ও পুরস্কার জিতুন!`;
                  shareId = activeQuizTitle;
                } else if (currentScreen === "course-detail" && selectedCourseDetail) {
                  shareView = "course";
                  shareId = selectedCourseId || selectedCourseDetail.id;
                  shareTitle = `JobMaster - ${selectedCourseDetail.title || selectedCourseDetail.name}`;
                  shareText = `${selectedCourseDetail.title} এর পূর্ণাঙ্গ প্রস্তুতি নিতে এখনই যোগ দিন!`;
                } else if (currentScreen === "prep-sub" && (isQuestionBankActive || isQuestionBankTarget(selectedPrepSubject))) {
                  shareView = "question-bank";
                  shareTitle = "JobMaster - প্রশ্ন ব্যাংক";
                  shareText = "প্রশ্ন ব্যাংক এর সকল বিগত সালের প্রশ্নপত্র ও অনুশীলন দেখুন!";
                } else if (currentScreen === "prep-sub-detail" && (isQuestionBankActive || isQuestionBankTarget(selectedPrepSubject))) {
                  shareView = "question-bank";
                  shareSubId = selectedPrepSubSubject?.name || null;
                  shareTitle = `JobMaster - ${selectedPrepSubSubject?.name || "প্রশ্ন ব্যাংক"}`;
                  shareText = `${selectedPrepSubSubject?.name || "প্রশ্ন ব্যাংক"} এর সকল বিগত সালের প্রশ্নপত্র দেখুন!`;
                } else if (currentScreen === "prep-sub" && selectedPrepSubject) {
                  shareView = "prep-sub";
                  shareId = selectedPrepSubject;
                  shareTitle = `JobMaster - ${selectedPrepSubject}`;
                  shareText = `${selectedPrepSubject} এর বিষয়ভিত্তিক প্রস্তুতি ও অধ্যায় টেস্ট!`;
                } else if (currentScreen === "prep-sub-detail" && selectedPrepSubject) {
                  shareView = "prep-sub-detail";
                  shareId = selectedPrepSubject;
                  shareSubId = selectedPrepSubSubject?.name || null;
                  shareTitle = `JobMaster - ${selectedPrepSubSubject?.name || selectedPrepSubject}`;
                } else if (currentScreen === "packages") {
                  shareView = "packages";
                  shareTitle = "JobMaster Premium Packages";
                  shareText = "JobMaster এর প্রিমিয়াম প্যাকেজ দিয়ে সকল পরীক্ষার আনলিমিটেড এক্সেস পান!";
                } else if (currentScreen === "routine") {
                  shareView = "routine";
                  shareTitle = "JobMaster Exam Routine";
                  shareText = "চলতি সপ্তাহের লাইভ পরীক্ষার সময়সূচি ও রুটিন দেখুন!";
                } else if (currentScreen === "rankings") {
                  shareView = "rankings";
                  shareTitle = "JobMaster Live Leaderboard";
                  shareText = "লাইভ কুইজ ও মডেল টেস্টের শীর্ষ পরীক্ষার্থীদের তালিকা!";
                } else if (currentScreen === "all-live-exams") {
                  shareView = "all-live-exams";
                  shareTitle = "JobMaster Live Exams";
                  shareText = "চলতি সপ্তাহের সকল লাইভ পরীক্ষা সমূহ!";
                } else if (currentScreen === "daily-quick-test") {
                  shareView = "weekly-model-test";
                  shareTitle = "JobMaster সাপ্তাহিক মডেল টেস্ট";
                  shareText = "সকল চাকরি প্রার্থীদের জন্য সাপ্তাহিক মডেল টেস্টে অংশগ্রহণ করে আপনার প্রস্তুতি যাচাই করুন!";
                }

                handleShareLink({
                  view: shareView,
                  id: shareId,
                  subId: shareSubId,
                  title: shareTitle,
                  text: shareText
                });
              }}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200/80 bg-white hover:bg-blue-50 text-slate-700 hover:text-[#129AE8] active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-black shadow-2xs"
              title="লিংক শেয়ার করুন"
            >
              <Share2 className="w-4 h-4 stroke-[2.2px]" />
              <span className={currentScreen === "prep-sub-detail" ? "hidden sm:inline" : ""}>Share</span>
            </button>

            {currentScreen === "rankings" ? (
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) quizAudio.playClick();
                  setIsRefreshingLeaderboard(true);
                  setLeaderboardRefreshKey((prev) => prev + 1);
                }}
                disabled={isRefreshingLeaderboard}
                className="p-2 rounded-xl border border-slate-200/80 bg-white hover:bg-blue-50 text-slate-700 hover:text-[#129AE8] active:scale-95 transition-all cursor-pointer flex items-center justify-center shadow-2xs disabled:opacity-70"
                title="স্কোর রিফ্রেশ করুন"
                aria-label="স্কোর রিফ্রেশ করুন"
              >
                <RefreshCw className={`w-4 h-4 stroke-[2.3px] ${isRefreshingLeaderboard ? "animate-spin text-[#129AE8]" : ""}`} />
              </button>
            ) : (
              <button 
                onClick={() => {
                  setDrawerOpen(false);
                  if (currentScreen === "notice") {
                    setCurrentScreen(previousScreen || "home");
                  } else {
                    setPreviousScreen(currentScreen);
                    setCurrentScreen("notice");
                  }
                  if (soundEnabled) quizAudio.playClick();
                }}
                className={`p-2 rounded-xl relative active:scale-95 transition-all cursor-pointer ${
                  currentScreen === "notice" ? "bg-blue-50 text-[#129AE8]" : "text-slate-600 hover:bg-slate-100"
                }`}
                title="নোটিশ ও বিজ্ঞপ্তি"
              >
                <Bell className="w-5 h-5 stroke-[2.2px]" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#129AE8] rounded-full animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#129AE8] rounded-full" />
              </button>
            )}

            {isLoggedIn ? (
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  if (currentScreen === "profile") {
                    setCurrentScreen(previousScreen && previousScreen !== "profile" ? previousScreen : "home");
                  } else {
                    setPreviousScreen(currentScreen);
                    setCurrentScreen("profile");
                  }
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-xl transition-all cursor-pointer active:scale-95"
                title="প্রোফাইল"
              >
                <ProfileImage src={profileAvatarUrl} fallbackName={profileName} size={24} className="rounded-full" />
                <span className="hidden sm:inline-flex items-center gap-1 min-w-0">
                  <span className="text-xs font-black text-slate-800 truncate max-w-[80px]">
                    {profileName.split(" ")[0]}
                  </span>
                  {isLoggedIn && isSubscriptionActive(activeSubscription) && (
                    <ProVerifiedBadge size="xs" />
                  )}
                </span>
              </button>
            ) : currentScreen !== "auth" ? (
              <button
                onClick={() => {
                  openAuthScreen("signin");
                  if (soundEnabled) quizAudio.playClick();
                }}
                className="px-2.5 py-1.5 bg-[#129AE8] hover:bg-blue-700 text-white rounded-xl font-extrabold text-xs shadow-md shadow-blue-600/20 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
              >
                <User className="w-3.5 h-3.5 stroke-[2.5px]" />
                <span className="hidden sm:inline-block">Sign In</span>
              </button>
            ) : null}
          </div>
        </header>
    </>
  );
}
