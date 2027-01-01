"use client";

import { useEffect, type Dispatch, type MutableRefObject, type SetStateAction } from "react";
import { getSupabase } from "@/src/lib/supabase";
import {
  fetchExamPapersFromDb,
  subscribeToExamPapers,
  type ExamPaper,
  DEFAULT_EXAM_PAPERS,
  getCachedExamPapers,
  isExamPapersLoadedFromServer,
  getCachedExamParticipantCounts,
  fetchExamParticipantCountsFromDb,
  subscribeToExamParticipantCounts,
} from "@/src/lib/exams";
import {
  type PackageItem,
  fetchPackagesFromDb,
  subscribeToPackages,
  DEFAULT_PACKAGES,
  getCachedPackages,
  isPackagesLoadedFromServer,
} from "@/src/lib/packages";
import {
  type CourseItem,
  type PrepSubjectItem,
  type ProSectionItem,
  type SubCategoryItem,
  getCachedCourses,
  getCachedPrepSubjects,
  getCachedQbSubjects,
  fetchCoursesFromDb,
  fetchPrepSubjectsFromDb,
  fetchProSectionFromDb,
  fetchQbSubjectsFromDb,
  subscribeToCoursesAndPrep,
  subscribeToQbSubjects,
  isCoursesLoadedFromServer,
  isPrepSubjectsLoadedFromServer,
  isProSectionLoadedFromServer,
  isQbSubjectsLoadedFromServer,
} from "@/src/lib/courses_and_subjects";
import {
  type JobCircularCategory,
  type JobCircularPost,
  getCachedJobCircularCategories,
  getCachedJobCircularPosts,
  fetchJobCircularCategoriesOnlyFromDb,
  fetchJobCircularsFromDb,
  subscribeToJobCirculars,
} from "@/src/lib/job_circulars";
import {
  type AppSettings,
  fetchAppSettingsFromDb,
  subscribeToAppSettings,
  isAppSettingsLoadedFromServer,
} from "@/src/lib/app_settings";
import {
  type UserProfile,
  fetchUserProfile,
  upsertUserProfile,
  generateStudentId,
} from "@/src/lib/user_profiles";
import type { ManualPaymentMethod } from "@/src/lib/subscriptions";
import type { RoutineItem, TakenTest } from "@/src/lib/home_helpers";
import {
  getSafeHttpAvatarUrl,
  type HomeScreenId,
  type SelectedPrepSubSubject,
} from "./homeUtils";

interface UseHomeDataBootstrapParams {
  currentScreen: HomeScreenId;
  examPapers: ExamPaper[];
  packagesList: PackageItem[];
  coursesList: CourseItem[];
  prepSubjectsList: PrepSubjectItem[];
  proSectionList: ProSectionItem[];
  qbSubjectsList: SubCategoryItem[];
  selectedCourseDetail: any | null;
  selectedPrepSubject: string;
  selectedPrepSubSubject: SelectedPrepSubSubject | null;
  selectedCircularPost: JobCircularPost | null;
  isProSectionActive: boolean;
  isQuestionBankActive: boolean;
  currentUser: UserProfile | null;
  profileId: string;
  handleOpenTakeExamDirectlyRef: MutableRefObject<
    (paper: ExamPaper, options?: { skipStartAd?: boolean }) => Promise<void>
  >;
  setRoutineTasks: Dispatch<SetStateAction<RoutineItem[]>>;
  setTakenTests: Dispatch<SetStateAction<TakenTest[]>>;
  setSoundEnabled: Dispatch<SetStateAction<boolean>>;
  setProfileAvatarUrl: Dispatch<SetStateAction<string>>;
  setCurrentUser: Dispatch<SetStateAction<UserProfile | null>>;
  setIsLoggedIn: Dispatch<SetStateAction<boolean>>;
  setAuthHydrated: Dispatch<SetStateAction<boolean>>;
  setShowAuthModal: Dispatch<SetStateAction<boolean>>;
  setProfileName: Dispatch<SetStateAction<string>>;
  setProfileEmail: Dispatch<SetStateAction<string>>;
  setProfilePhone: Dispatch<SetStateAction<string>>;
  setProfileId: Dispatch<SetStateAction<string>>;
  setExamPapers: Dispatch<SetStateAction<ExamPaper[]>>;
  setIsExamsLoading: Dispatch<SetStateAction<boolean>>;
  setExamParticipantCounts: Dispatch<SetStateAction<Record<string, number>>>;
  setPackagesList: Dispatch<SetStateAction<PackageItem[]>>;
  setCoursesList: Dispatch<SetStateAction<CourseItem[]>>;
  setPrepSubjectsList: Dispatch<SetStateAction<PrepSubjectItem[]>>;
  setProSectionList: Dispatch<SetStateAction<ProSectionItem[]>>;
  setQbSubjectsList: Dispatch<SetStateAction<SubCategoryItem[]>>;
  setJobCircularCategories: Dispatch<SetStateAction<JobCircularCategory[]>>;
  setJobCircularPosts: Dispatch<SetStateAction<JobCircularPost[]>>;
  setIsCircularPostsLoading: Dispatch<SetStateAction<boolean>>;
  setShowCircularApplyLinkBox: Dispatch<SetStateAction<boolean>>;
  setCircularApplyLinkCopied: Dispatch<SetStateAction<boolean>>;
  setAppSettings: Dispatch<SetStateAction<AppSettings>>;
  setCurrentScreen: Dispatch<SetStateAction<HomeScreenId>>;
  setSelectedManualMethod: Dispatch<SetStateAction<ManualPaymentMethod | null>>;
  setManualSenderNumber: Dispatch<SetStateAction<string>>;
  setManualTrxId: Dispatch<SetStateAction<string>>;
  setManualPaymentError: Dispatch<SetStateAction<string>>;
  setManualPaymentSuccessMsg: Dispatch<SetStateAction<string>>;
  setCopiedManualNumber: Dispatch<SetStateAction<boolean>>;
  setSelectedPurchasePkg: Dispatch<SetStateAction<any | null>>;
  setPendingAutoStartLiveQuiz: Dispatch<SetStateAction<boolean>>;
  setSelectedCourseDetail: Dispatch<SetStateAction<any | null>>;
  setSelectedPrepSubSubject: Dispatch<SetStateAction<SelectedPrepSubSubject | null>>;
}

export function useHomeDataBootstrap(params: UseHomeDataBootstrapParams) {
  const {
    currentScreen,
    examPapers,
    packagesList,
    coursesList,
    prepSubjectsList,
    proSectionList,
    qbSubjectsList,
    selectedCourseDetail,
    selectedPrepSubject,
    selectedPrepSubSubject,
    selectedCircularPost,
    isProSectionActive,
    isQuestionBankActive,
    currentUser,
    profileId,
    handleOpenTakeExamDirectlyRef,
    setRoutineTasks,
    setTakenTests,
    setSoundEnabled,
    setProfileAvatarUrl,
    setCurrentUser,
    setIsLoggedIn,
    setAuthHydrated,
    setShowAuthModal,
    setProfileName,
    setProfileEmail,
    setProfilePhone,
    setProfileId,
    setExamPapers,
    setIsExamsLoading,
    setExamParticipantCounts,
    setPackagesList,
    setCoursesList,
    setPrepSubjectsList,
    setProSectionList,
    setQbSubjectsList,
    setJobCircularCategories,
    setJobCircularPosts,
    setIsCircularPostsLoading,
    setShowCircularApplyLinkBox,
    setCircularApplyLinkCopied,
    setAppSettings,
    setCurrentScreen,
    setSelectedManualMethod,
    setManualSenderNumber,
    setManualTrxId,
    setManualPaymentError,
    setManualPaymentSuccessMsg,
    setCopiedManualNumber,
    setSelectedPurchasePkg,
    setPendingAutoStartLiveQuiz,
    setSelectedCourseDetail,
    setSelectedPrepSubSubject,
  } = params;

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedRoutine = localStorage.getItem("job_master_routine");
      if (savedRoutine) {
        try {
          setRoutineTasks(JSON.parse(savedRoutine));
        } catch (e) {
          console.warn("Failed to parse saved routine:", e);
        }
      }

      const savedTests = localStorage.getItem("job_master_tests_history");
      if (savedTests) {
        try {
          setTakenTests(JSON.parse(savedTests));
        } catch (e) {
          console.warn("Failed to parse saved tests history:", e);
        }
      }

      const savedSound = localStorage.getItem("job_master_sound");
      if (savedSound !== null) {
        setSoundEnabled(savedSound === "true");
      }

      const savedAvatar = localStorage.getItem("job_master_user_avatar");
      const safeSavedAvatar = getSafeHttpAvatarUrl(savedAvatar);
      if (safeSavedAvatar) {
        setProfileAvatarUrl(safeSavedAvatar);
      } else if (savedAvatar) {
        localStorage.removeItem("job_master_user_avatar");
      }

      const cachedUserRaw = localStorage.getItem("job_master_current_user");
      if (cachedUserRaw) {
        try {
          const u: UserProfile = JSON.parse(cachedUserRaw);
          if (u && u.status !== "Banned") {
            setCurrentUser(u);
            setIsLoggedIn(true);
            setProfileName(u.full_name || "শিক্ষার্থী");
            setProfileEmail(u.email || "");
            setProfilePhone(u.phone_number || "");
            setProfileId(u.student_id || `JM-${u.id.substring(0, 6)}`);
          }
        } catch (e) {}
      }

      const syncUserFromSession = async (session: any) => {
        if (!session?.user) return;
        const user = session.user;

        let profile = await fetchUserProfile(user.id);
        if (!profile) {
          profile = {
            id: user.id,
            email: user.email || "",
            full_name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split("@")[0] || "শিক্ষার্থী",
            phone_number: user.user_metadata?.phone_number || "",
            student_id: user.user_metadata?.student_id || generateStudentId(),
            role: "Student",
            status: "Active",
          };
          await upsertUserProfile(profile);
        }

        if (profile.status === "Banned") {
          alert("আপনার অ্যাকাউন্টটি স্থগিত/নিষিদ্ধ করা হয়েছে।");
          localStorage.removeItem("job_master_current_user");
          const supabase = getSupabase();
          if (supabase) await supabase.auth.signOut();
          setCurrentUser(null);
          setIsLoggedIn(false);
          return;
        }

        const persistentSid =
          profile.student_id ||
          currentUser?.student_id ||
          profileId ||
          (profile.id ? `JM-${profile.id.substring(0, 6)}` : generateStudentId());
        profile.student_id = persistentSid;
        const googleAvatar = getSafeHttpAvatarUrl(
          user.user_metadata?.avatar_url || user.user_metadata?.picture || user.user_metadata?.avatar || profile.avatar_url || ""
        );
        if (googleAvatar) {
          profile.avatar_url = googleAvatar;
          if (typeof window !== "undefined") {
            localStorage.setItem("job_master_cached_avatar", googleAvatar);
            localStorage.setItem("job_master_user_avatar", googleAvatar);
          }
          upsertUserProfile(profile).catch(() => {});
        }
        setCurrentUser(profile);
        setIsLoggedIn(true);
        setShowAuthModal(false);
        setProfileName(profile.full_name || user.email?.split("@")[0] || "শিক্ষার্থী");
        setProfileEmail(profile.email || user.email || "");
        setProfilePhone(profile.phone_number || "");
        setProfileId(persistentSid);
        localStorage.setItem("job_master_current_user", JSON.stringify(profile));
        setProfileAvatarUrl(googleAvatar);

        const pendingPaperId = localStorage.getItem("job_master_pending_paper_id");
        if (pendingPaperId) {
          localStorage.removeItem("job_master_pending_paper_id");
          localStorage.removeItem("job_master_pending_intent");

          let paper = examPapers.find((p) => p.id === pendingPaperId);
          if (!paper) {
            try {
              const allPapers = await fetchExamPapersFromDb();
              if (allPapers && allPapers.length > 0) {
                setExamPapers(allPapers);
                paper = allPapers.find((p) => p.id === pendingPaperId);
              }
            } catch (e) {
              console.error("Failed to fetch papers for pending exam redirect", e);
            }
          }
          if (paper) {
            handleOpenTakeExamDirectlyRef.current(paper);
            return;
          }
        }

        const pendingPkgId = localStorage.getItem("job_master_pending_package_id");
        if (pendingPkgId) {
          localStorage.removeItem("job_master_pending_package_id");
          localStorage.removeItem("job_master_pending_intent");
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

        const pendingIntent = localStorage.getItem("job_master_pending_intent");
        if (pendingIntent) {
          localStorage.removeItem("job_master_pending_intent");
          if (pendingIntent === "exams" || pendingIntent === "all-live-exams" || pendingIntent === "model_test") {
            setCurrentScreen("all-live-exams");
          } else if (pendingIntent === "live_quiz" || pendingIntent === "quiz") {
            setPendingAutoStartLiveQuiz(true);
          } else if (pendingIntent === "packages") {
            setCurrentScreen("packages");
          }
        }
      };

      const supabase = getSupabase();
      if (supabase) {
        if (typeof window !== "undefined") {
          const urlParams = new URLSearchParams(window.location.search);
          const code = urlParams.get("code");
          if (code) {
            supabase.auth
              .exchangeCodeForSession(code)
              .then(({ data, error }) => {
                if (error) {
                  console.warn("OAuth exchangeCodeForSession error:", error.message);
                } else if (data?.session) {
                  syncUserFromSession(data.session);
                }
                const cleanUrl = new URL(window.location.href);
                cleanUrl.searchParams.delete("code");
                cleanUrl.searchParams.delete("state");
                cleanUrl.searchParams.delete("error");
                cleanUrl.searchParams.delete("error_description");
                window.history.replaceState({}, document.title, cleanUrl.toString());
              })
              .catch((err) => {
                console.warn("OAuth exchange error:", err);
              });
          }

          if (window.location.hash && window.location.hash.includes("access_token=")) {
            try {
              const hashString = window.location.hash.startsWith("#") ? window.location.hash.substring(1) : window.location.hash;
              const hashParams = new URLSearchParams(hashString);
              const accessToken = hashParams.get("access_token");
              const refreshToken = hashParams.get("refresh_token");
              if (accessToken && refreshToken) {
                supabase.auth
                  .setSession({
                    access_token: accessToken,
                    refresh_token: refreshToken,
                  })
                  .then(({ data }) => {
                    if (data?.session) {
                      syncUserFromSession(data.session);
                    }
                    window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
                  })
                  .catch((err) => {
                    console.warn("OAuth setSession error:", err);
                  });
              }
            } catch (hashErr) {
              console.warn("Hash session parse error:", hashErr);
            }
          }

          if (window.opener && window.opener !== window) {
            try {
              window.opener.postMessage({ type: "SUPABASE_AUTH_SUCCESS" }, "*");
            } catch (e) {}
            setTimeout(() => {
              try {
                window.close();
              } catch (e) {}
            }, 600);
          }

          const handlePopupMessage = async (e: MessageEvent) => {
            if (e.data?.type === "SUPABASE_AUTH_SUCCESS" || e.data?.type === "SUPABASE_AUTH_CALLBACK") {
              if (e.data?.code) {
                try {
                  await supabase.auth.exchangeCodeForSession(e.data.code);
                } catch (err) {}
              }
              const {
                data: { session },
              } = await supabase.auth.getSession();
              if (session?.user) {
                syncUserFromSession(session);
              }
            }
          };
          window.addEventListener("message", handlePopupMessage);

          if (typeof BroadcastChannel !== "undefined") {
            try {
              const bc = new BroadcastChannel("jobmaster_auth_channel");
              bc.onmessage = async (e) => {
                if (e.data?.type === "SUPABASE_AUTH_CALLBACK" || e.data?.type === "SUPABASE_AUTH_SUCCESS") {
                  if (e.data?.code) {
                    try {
                      await supabase.auth.exchangeCodeForSession(e.data.code);
                    } catch (err) {}
                  }
                  const {
                    data: { session },
                  } = await supabase.auth.getSession();
                  if (session?.user) {
                    syncUserFromSession(session);
                  }
                }
              };
            } catch (bcErr) {}
          }
        }

        supabase.auth
          .getSession()
          .then(({ data: { session } }) => {
            if (session?.user) {
              syncUserFromSession(session).finally(() => setAuthHydrated(true));
            } else {
              setAuthHydrated(true);
            }
          })
          .catch(() => {
            setAuthHydrated(true);
          });

        supabase.auth.onAuthStateChange(async (event, session) => {
          if (session?.user) {
            await syncUserFromSession(session);
          } else if (event === "SIGNED_OUT") {
            setCurrentUser(null);
            setIsLoggedIn(false);
            setProfileName("Guest User");
            setProfileEmail("guest@jobmaster.com");
            setProfilePhone("");
            setProfileId("");
            localStorage.removeItem("job_master_current_user");
          }
        });
      }

      const cachedExams = getCachedExamPapers();
      const hasRealCachedExams =
        cachedExams &&
        cachedExams.length > 0 &&
        cachedExams !== DEFAULT_EXAM_PAPERS;
      if (hasRealCachedExams) {
        setExamPapers(cachedExams);
        setIsExamsLoading(false);
      } else {
        setIsExamsLoading(true);
      }

      const cachedPkgs = getCachedPackages();
      if (cachedPkgs && cachedPkgs.length > 0) {
        setPackagesList(cachedPkgs);
      }

      const cachedCourses = getCachedCourses();
      if (cachedCourses && cachedCourses.length > 0) {
        setCoursesList(cachedCourses);
      }

      const cachedPrep = getCachedPrepSubjects();
      if (cachedPrep && cachedPrep.length > 0) {
        setPrepSubjectsList(cachedPrep);
      }

      const cachedQbSubs = getCachedQbSubjects();
      if (cachedQbSubs) {
        setQbSubjectsList(cachedQbSubs);
      }

      const cachedCircCats = getCachedJobCircularCategories();
      if (cachedCircCats && cachedCircCats.length > 0) {
        setJobCircularCategories(cachedCircCats);
      }

      fetchAppSettingsFromDb().then((settings) => {
        if (settings) setAppSettings(settings);
      });

      const unsubAppSettings = subscribeToAppSettings((newSettings) => {
        if (newSettings) setAppSettings(newSettings);
      });

      fetchExamPapersFromDb()
        .then((papers) => {
          if (papers && papers.length > 0) {
            setExamPapers(papers);
          }
          setIsExamsLoading(false);
        })
        .catch(() => {
          setIsExamsLoading(false);
        });

      const unsubscribe = subscribeToExamPapers((updatedPapers) => {
        if (updatedPapers && updatedPapers.length > 0) {
          setExamPapers(updatedPapers);
        }
        setIsExamsLoading(false);
      });

      fetchPackagesFromDb().then((pkgs) => {
        if (pkgs && pkgs.length > 0) {
          setPackagesList(pkgs);
        }
      });

      const unsubPkgs = subscribeToPackages((updatedPkgs) => {
        if (updatedPkgs && updatedPkgs.length > 0) {
          setPackagesList(updatedPkgs);
        }
      });

      fetchCoursesFromDb().then((courses) => {
        if (courses) {
          setCoursesList(courses);
        }
      });
      fetchPrepSubjectsFromDb().then((prep) => {
        if (prep) {
          setPrepSubjectsList(prep);
        }
      });
      fetchProSectionFromDb().then((pro) => {
        if (pro && pro.length > 0) {
          setProSectionList(pro);
        }
      });
      fetchQbSubjectsFromDb().then((qbSubs) => {
        if (qbSubs) {
          setQbSubjectsList(qbSubs);
        }
      });

      const unsubCoursesPrep = subscribeToCoursesAndPrep(
        (updatedCourses) => setCoursesList(updatedCourses),
        (updatedPrep) => setPrepSubjectsList(updatedPrep),
        (updatedPro) => setProSectionList(updatedPro)
      );
      const unsubQbSubjects = subscribeToQbSubjects((updatedQb) => {
        if (updatedQb) setQbSubjectsList(updatedQb);
      });

      const cachedParticipantCounts = getCachedExamParticipantCounts();
      if (Object.keys(cachedParticipantCounts).length > 0) {
        setExamParticipantCounts(cachedParticipantCounts);
      }

      fetchExamParticipantCountsFromDb().then((counts) => {
        if (counts) setExamParticipantCounts(counts);
      });

      const unsubExamParticipants = subscribeToExamParticipantCounts((counts) => {
        setExamParticipantCounts(counts);
      });

      fetchJobCircularCategoriesOnlyFromDb().then((categories) => {
        if (categories && categories.length > 0) setJobCircularCategories(categories);
      });

      const unsubCirculars = subscribeToJobCirculars((updatedCats) => {
        if (updatedCats && updatedCats.length > 0) setJobCircularCategories(updatedCats);
      });

      let isMounted = true;
      const syncPendingDatasets = () => {
        if (!isMounted) return;
        if (!isExamPapersLoadedFromServer()) {
          fetchExamPapersFromDb(true)
            .then((papers) => {
              if (isMounted) {
                if (papers && papers.length > 0) setExamPapers(papers);
                setIsExamsLoading(false);
              }
            })
            .catch(() => {
              if (isMounted) setIsExamsLoading(false);
            });
        }
        if (!isCoursesLoadedFromServer()) {
          fetchCoursesFromDb(true)
            .then((courses) => {
              if (isMounted && courses && courses.length > 0) setCoursesList(courses);
            })
            .catch(() => {});
        }
        if (!isPrepSubjectsLoadedFromServer()) {
          fetchPrepSubjectsFromDb(true)
            .then((prep) => {
              if (isMounted && prep && prep.length > 0) setPrepSubjectsList(prep);
            })
            .catch(() => {});
        }
        if (!isProSectionLoadedFromServer()) {
          fetchProSectionFromDb(true)
            .then((pro) => {
              if (isMounted && pro && pro.length > 0) setProSectionList(pro);
            })
            .catch(() => {});
        }
        if (!isQbSubjectsLoadedFromServer()) {
          fetchQbSubjectsFromDb(true)
            .then((qbSubs) => {
              if (isMounted && qbSubs) setQbSubjectsList(qbSubs);
            })
            .catch(() => {});
        }
        if (!isPackagesLoadedFromServer()) {
          fetchPackagesFromDb(true)
            .then((pkgs) => {
              if (isMounted && pkgs && pkgs.length > 0) setPackagesList(pkgs);
            })
            .catch(() => {});
        }
        if (!isAppSettingsLoadedFromServer()) {
          fetchAppSettingsFromDb(true)
            .then((settings) => {
              if (isMounted && settings) setAppSettings(settings);
            })
            .catch(() => {});
        }
      };

      const retryTimers = [3500, 9000, 20000].map((delayMs) =>
        setTimeout(() => {
          syncPendingDatasets();
        }, delayMs)
      );

      const handlePageShow = (e: PageTransitionEvent) => {
        if (e.persisted) {
          syncPendingDatasets();
        }
      };
      window.addEventListener("pageshow", handlePageShow);

      return () => {
        isMounted = false;
        retryTimers.forEach((t) => clearTimeout(t));
        window.removeEventListener("pageshow", handlePageShow);
        if (unsubscribe) unsubscribe();
        if (unsubExamParticipants) unsubExamParticipants();
        if (unsubPkgs) unsubPkgs();
        if (unsubCoursesPrep) unsubCoursesPrep();
        if (unsubQbSubjects) unsubQbSubjects();
        if (unsubCirculars) unsubCirculars();
        if (unsubAppSettings) unsubAppSettings();
      };
    }
  }, []);

  const selectedCircularPostId = selectedCircularPost?.id || "";
  useEffect(() => {
    setShowCircularApplyLinkBox(false);
    setCircularApplyLinkCopied(false);
  }, [selectedCircularPostId, setShowCircularApplyLinkBox, setCircularApplyLinkCopied]);

  useEffect(() => {
    if (typeof window === "undefined" || currentScreen !== "job-circulars") return;

    let cancelled = false;
    const cachedPosts = getCachedJobCircularPosts();
    if (cachedPosts && cachedPosts.length > 0) {
      setJobCircularPosts(cachedPosts);
      setIsCircularPostsLoading(false);
    } else {
      setIsCircularPostsLoading(true);
    }

    fetchJobCircularsFromDb()
      .then(({ categories, posts }) => {
        if (cancelled) return;
        if (categories && categories.length > 0) setJobCircularCategories(categories);
        if (posts) setJobCircularPosts(posts);
        setIsCircularPostsLoading(false);
      })
      .catch(() => {
        if (!cancelled) setIsCircularPostsLoading(false);
      });

    const unsubPosts = subscribeToJobCirculars(
      (updatedCats) => {
        if (!cancelled && updatedCats && updatedCats.length > 0) {
          setJobCircularCategories(updatedCats);
        }
      },
      (updatedPosts) => {
        if (!cancelled && updatedPosts) {
          setJobCircularPosts(updatedPosts);
          setIsCircularPostsLoading(false);
        }
      }
    );

    return () => {
      cancelled = true;
      if (unsubPosts) unsubPosts();
    };
  }, [currentScreen, setJobCircularCategories, setJobCircularPosts, setIsCircularPostsLoading]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      (currentScreen !== "prep-sub-detail" &&
        currentScreen !== "course-detail" &&
        currentScreen !== "prep-sub")
    ) {
      return;
    }
    if (isExamPapersLoadedFromServer()) return;

    let cancelled = false;
    setIsExamsLoading(true);
    fetchExamPapersFromDb(false)
      .then((papers) => {
        if (cancelled) return;
        if (papers && papers.length > 0 && papers !== DEFAULT_EXAM_PAPERS) {
          setExamPapers(papers);
        }
        setIsExamsLoading(false);
      })
      .catch(() => {
        if (!cancelled) setIsExamsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentScreen, setExamPapers, setIsExamsLoading]);

  useEffect(() => {
    if (selectedCourseDetail && coursesList && coursesList.length > 0) {
      const freshCourse = coursesList.find((c) => c.id === selectedCourseDetail.id);
      if (freshCourse) {
        if (JSON.stringify(freshCourse) !== JSON.stringify(selectedCourseDetail)) {
          setSelectedCourseDetail(freshCourse);
        }
      }
    }
  }, [coursesList, selectedCourseDetail, setSelectedCourseDetail]);

  useEffect(() => {
    if (!selectedPrepSubSubject) return;

    const subMatches = (s: any) =>
      (s?.id && selectedPrepSubSubject.id && s.id.trim().toLowerCase() === selectedPrepSubSubject.id.trim().toLowerCase()) ||
      (s?.name && selectedPrepSubSubject.name && s.name.trim().toLowerCase() === selectedPrepSubSubject.name.trim().toLowerCase()) ||
      (Array.isArray(s?.aliases) &&
        selectedPrepSubSubject.name &&
        s.aliases.some((a: string) => (a || "").trim().toLowerCase() === selectedPrepSubSubject.name.trim().toLowerCase()));

    let foundInSub: any = null;

    if (selectedCourseDetail && coursesList) {
      const parentCourse = coursesList.find(
        (c) =>
          (c.id && selectedCourseDetail.id && c.id === selectedCourseDetail.id) ||
          (c.name && selectedCourseDetail.name && c.name.toLowerCase() === selectedCourseDetail.name.toLowerCase())
      );
      if (parentCourse?.subSubjects) {
        foundInSub = parentCourse.subSubjects.find(subMatches) || null;
      }
    } else if (isQuestionBankActive || (!isProSectionActive && (selectedPrepSubject || "").trim().toLowerCase().includes("প্রশ্ন ব্যাংক"))) {
      foundInSub = qbSubjectsList.find(subMatches) || null;
    } else if (isProSectionActive && proSectionList) {
      const normParent = (selectedPrepSubject || "").trim().toLowerCase();
      const parentPro = proSectionList.find(
        (p: any) =>
          (p.id && p.id.toLowerCase() === normParent) ||
          (p.name && p.name.toLowerCase() === normParent)
      );
      if (parentPro?.subSubjects) {
        foundInSub = parentPro.subSubjects.find(subMatches) || null;
      }
    } else if (prepSubjectsList) {
      const normParent = (selectedPrepSubject || "").trim().toLowerCase();
      const parentPrep = prepSubjectsList.find(
        (p: any) =>
          (p.id && p.id.toLowerCase() === normParent) ||
          (p.name && p.name.toLowerCase() === normParent) ||
          (p.bnName && p.bnName.toLowerCase() === normParent)
      );
      if (parentPrep?.subSubjects) {
        foundInSub = parentPrep.subSubjects.find(subMatches) || null;
      }
    }

    if (foundInSub && JSON.stringify(foundInSub) !== JSON.stringify(selectedPrepSubSubject)) {
      setSelectedPrepSubSubject(foundInSub);
    }
  }, [
    coursesList,
    prepSubjectsList,
    proSectionList,
    qbSubjectsList,
    selectedCourseDetail,
    selectedPrepSubject,
    isProSectionActive,
    isQuestionBankActive,
    selectedPrepSubSubject,
    setSelectedPrepSubSubject,
  ]);
}
