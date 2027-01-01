"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type Dispatch,
  type MutableRefObject,
  type SetStateAction,
} from "react";
import { QUIZ_QUESTIONS, type Question } from "@/src/data";
import { getSupabase } from "@/src/lib/supabase";
import { isQuestionBankSubject } from "@/src/lib/exams";
import {
  QUESTIONS_SELECT_FULL,
  QUESTIONS_SELECT_BASE,
  isMissingMediaColumnError,
  extractQuestionMediaFields,
  hasAnyOptionImages,
} from "@/src/lib/question_media";
import { submitLiveQuizScore, normalizeEmail } from "@/src/lib/leaderboard";
import { quizAudio } from "@/src/lib/audio";
import type { UserProfile } from "@/src/lib/user_profiles";
import type { UserQuestionStatsDelta } from "@/src/lib/user_stats";
import {
  triggerAndroidInterstitialAd,
  triggerAndroidRewardedAd,
  isAndroidAdPlayingNow,
} from "@/src/lib/android_bridge";
import type { TakenTest } from "@/src/lib/home_helpers";
import {
  getSafeHttpAvatarUrl,
  shuffleArray,
  shuffleQuestionOptions,
  type HomeScreenId,
} from "./homeUtils";

interface UseHomeQuizEngineParams {
  currentScreen: HomeScreenId;
  setCurrentScreen: Dispatch<SetStateAction<HomeScreenId>>;
  soundEnabled: boolean;
  isAndroidAdPlaying: boolean;
  isPageHidden: boolean;
  isLoggedIn: boolean;
  currentUser: UserProfile | null;
  profileEmail: string;
  profileName: string;
  profileId: string;
  profileAvatarUrl: string;
  takenTests: TakenTest[];
  saveTakenTests: (updated: TakenTest[]) => void;
  recordQuestionStats: (delta: UserQuestionStatsDelta) => void;
  showShareToast: (msg: string, type?: "success" | "error" | "offline" | "info") => void;
  openAuthScreen: (mode?: "signin" | "signup") => void;
  setShowWelcomeLoginPopup: Dispatch<SetStateAction<boolean>>;
  setAuthModalCustomSubtitle: Dispatch<SetStateAction<string>>;
  setPendingExamAction: Dispatch<SetStateAction<(() => void) | null>>;
  mainScrollContainerRef: MutableRefObject<HTMLDivElement | null>;
  shouldRestoreNextScrollRef: MutableRefObject<boolean>;
}

export function useHomeQuizEngine(params: UseHomeQuizEngineParams) {
  const {
    currentScreen,
    setCurrentScreen,
    soundEnabled,
    isAndroidAdPlaying,
    isPageHidden,
    isLoggedIn,
    currentUser,
    profileEmail,
    profileName,
    profileId,
    profileAvatarUrl,
    takenTests,
    saveTakenTests,
    recordQuestionStats,
    showShareToast,
    openAuthScreen,
    setShowWelcomeLoginPopup,
    setAuthModalCustomSubtitle,
    setPendingExamAction,
    mainScrollContainerRef,
    shouldRestoreNextScrollRef,
  } = params;

  const [questions, setQuestions] = useState<Question[]>([]);
  const [allRawQuestions, setAllRawQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [, setError] = useState<string | null>(null);
  const [isUsingFallback, setIsUsingFallback] = useState<boolean>(false);
  const [activeQuizTitle, setActiveQuizTitle] = useState<string>("General Quiz Game");
  const [activeQuizSubtitle, setActiveQuizSubtitle] = useState<string>(
    "45th BCS International Affairs"
  );

  const [quizStarted, setQuizStarted] = useState<boolean>(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [submittedCount, setSubmittedCount] = useState<number>(0);
  const [quizSkipCount, setQuizSkipCount] = useState<number>(0);
  const [showQuizGiftRulesModal, setShowQuizGiftRulesModal] = useState<boolean>(false);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [isTimedOut, setIsTimedOut] = useState<boolean>(false);
  const [waitingForQuizAd, setWaitingForQuizAd] = useState<boolean>(false);
  const [pendingAutoStartLiveQuiz, setPendingAutoStartLiveQuiz] = useState<boolean>(false);
  const [, setIsStartingQuiz] = useState<boolean>(false);

  const [showQuitConfirmModal, setShowQuitConfirmModal] = useState<boolean>(false);
  const [pendingNavigation, setPendingNavigation] = useState<(() => void) | null>(null);

  const [showOfflineWarning, setShowOfflineWarning] = useState<boolean>(false);
  const offlineTimerRef = useRef<NodeJS.Timeout | null>(null);

  const quizDataReadyRef = useRef<boolean>(false);
  const quizScoreSubmittedRef = useRef<boolean>(false);
  const recordedQuizQuestionsRef = useRef<Set<string>>(new Set());
  const quizSessionCounterRef = useRef<number>(0);

  const questionsCacheRef = useRef<Record<string, Question[]>>({});
  const questionsInFlightRef = useRef<Record<string, Promise<Question[]>>>({});
  const liveQuizPrefetchRef = useRef<{
    questions: Question[];
    cycleReset: boolean;
    fetchedAt: number;
  } | null>(null);
  const liveQuizPrefetchInFlightRef = useRef<Promise<{
    questions: Question[];
    cycleReset: boolean;
  } | null> | null>(null);

  const isCompleted =
    quizStarted && questions.length > 0 && currentQuestionIndex >= questions.length;
  const currentQuestion: Question | undefined = questions[currentQuestionIndex];

  const triggerOfflineWarning = () => {
    if (offlineTimerRef.current) clearTimeout(offlineTimerRef.current);
    setShowOfflineWarning(true);
    offlineTimerRef.current = setTimeout(() => {
      setShowOfflineWarning(false);
    }, 3000);
  };

  // Reveal quiz and start countdown only after the initial Android ad closes and quiz questions are ready
  useEffect(() => {
    if (
      currentScreen === "quiz" &&
      waitingForQuizAd &&
      !isAndroidAdPlaying &&
      !isAndroidAdPlayingNow() &&
      quizDataReadyRef.current
    ) {
      setWaitingForQuizAd(false);
      setQuizStarted(true);
      setTimeLeft(30);
      setLoading(false);
      requestAnimationFrame(() => {
        if (mainScrollContainerRef.current) {
          mainScrollContainerRef.current.scrollTop = 0;
        }
        window.scrollTo(0, 0);
      });
    }
  }, [currentScreen, waitingForQuizAd, isAndroidAdPlaying, mainScrollContainerRef]);

  // No question fetching on mount! Use default initial state to save Egress
  useEffect(() => {
    setLoading(false);
    setError(null);
    setAllRawQuestions(QUIZ_QUESTIONS);
    setQuestions(QUIZ_QUESTIONS);
    setIsUsingFallback(false);
  }, []);

  // Countdown timer logic (Pauses completely during Android AdMob ads or background visibility)
  useEffect(() => {
    if (
      currentScreen !== "quiz" ||
      !quizStarted ||
      loading ||
      waitingForQuizAd ||
      !currentQuestion ||
      isSubmitted ||
      isTimedOut ||
      isCompleted ||
      showQuitConfirmModal ||
      showQuizGiftRulesModal ||
      isAndroidAdPlaying ||
      isPageHidden
    ) {
      return;
    }

    const interval = setInterval(() => {
      if (isAndroidAdPlayingNow() || (typeof document !== "undefined" && document.hidden)) return;
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsTimedOut(true);
          if (soundEnabled) quizAudio.playError();
          return 0;
        }
        const next = prev - 1;
        if (next <= 30 && next >= 1 && soundEnabled) {
          quizAudio.playCountdownTick(next <= 5);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [
    currentScreen,
    quizStarted,
    loading,
    waitingForQuizAd,
    currentQuestion,
    isSubmitted,
    isTimedOut,
    currentQuestionIndex,
    isCompleted,
    showQuitConfirmModal,
    showQuizGiftRulesModal,
    soundEnabled,
    isAndroidAdPlaying,
    isPageHidden,
  ]);

  // Count timed-out quiz question once as skipped in user stats
  useEffect(() => {
    if (!isTimedOut || isSubmitted || isCompleted || !quizStarted || !currentQuestion) return;
    const qKey = `${quizSessionCounterRef.current}:${currentQuestionIndex}:${(currentQuestion as any).id ?? ""}`;
    if (recordedQuizQuestionsRef.current.has(qKey)) return;
    recordedQuizQuestionsRef.current.add(qKey);
    recordQuestionStats({ seen: 1, correct: 0, wrong: 0, skipped: 1 });
  }, [
    isTimedOut,
    isSubmitted,
    isCompleted,
    quizStarted,
    currentQuestionIndex,
    currentQuestion,
    recordQuestionStats,
  ]);

  const handleOpenQuizGiftRules = () => {
    if (soundEnabled) quizAudio.playClick();
    if (typeof window !== "undefined") {
      try {
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      } catch {}
    }
    setShowQuizGiftRulesModal(true);
  };

  const handleCloseQuizGiftRules = () => {
    if (soundEnabled) quizAudio.playClick();
    setShowQuizGiftRulesModal(false);
    if (typeof window !== "undefined" && currentScreen === "quiz") {
      const alignQuizToPerfectPosition = () => {
        if (mainScrollContainerRef.current) {
          mainScrollContainerRef.current.scrollTo({ top: 0, behavior: "auto" });
        }
        window.scrollTo({ top: 0, behavior: "auto" });
      };
      requestAnimationFrame(() => {
        alignQuizToPerfectPosition();
        setTimeout(alignQuizToPerfectPosition, 45);
      });
    }
  };

  // Prevent background quiz screen scroll drift while rules popup is open
  useEffect(() => {
    if (!showQuizGiftRulesModal || typeof document === "undefined") return;
    const scroller = mainScrollContainerRef.current;
    const prevBodyOverflow = document.body.style.overflow;
    const prevScrollerOverflow = scroller ? scroller.style.overflow : "";
    document.body.style.overflow = "hidden";
    if (scroller) scroller.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      if (scroller) scroller.style.overflow = prevScrollerOverflow;
    };
  }, [showQuizGiftRulesModal, mainScrollContainerRef]);

  const readSeenLiveQuizIds = useCallback((): string[] => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem("jobmaster_seen_live_quiz_ids");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String);
      }
    } catch (e) {}
    return [];
  }, []);

  const fetchLiveQuizBatchRaw = useCallback(
    async (
      extraExcludeIds: string[] = []
    ): Promise<{ questions: Question[]; cycleReset: boolean } | null> => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return null;
      try {
        const seenIds = readSeenLiveQuizIds();
        const mergedExclude =
          extraExcludeIds.length > 0
            ? Array.from(new Set([...seenIds, ...extraExcludeIds])).slice(-300)
            : seenIds;
        const excludeParam =
          mergedExclude.length > 0
            ? `&excludeIds=${encodeURIComponent(mergedExclude.join(","))}`
            : "";
        const res = await fetch(`/api/quiz/random?mode=live_quiz${excludeParam}`, {
          cache: "no-store",
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (Array.isArray(data.questions) && data.questions.length > 0) {
          return { questions: data.questions, cycleReset: Boolean(data.cycleReset) };
        }
        return null;
      } catch {
        return null;
      }
    },
    [readSeenLiveQuizIds]
  );

  const prefetchLiveQuizBatch = useCallback(
    (extraExcludeIds: string[] = []) => {
      if (typeof navigator !== "undefined" && !navigator.onLine) return;
      const cached = liveQuizPrefetchRef.current;
      if (cached && Date.now() - cached.fetchedAt < 2 * 60 * 1000 && cached.questions.length > 0) {
        return;
      }
      if (liveQuizPrefetchInFlightRef.current) return;

      const p = fetchLiveQuizBatchRaw(extraExcludeIds)
        .then((batch) => {
          if (batch && batch.questions.length > 0) {
            liveQuizPrefetchRef.current = { ...batch, fetchedAt: Date.now() };
          }
          return batch;
        })
        .finally(() => {
          liveQuizPrefetchInFlightRef.current = null;
        });
      liveQuizPrefetchInFlightRef.current = p;
    },
    [fetchLiveQuizBatchRaw]
  );

  const consumeOrFetchLiveQuiz = useCallback(async (): Promise<Question[]> => {
    let batch: { questions: Question[]; cycleReset: boolean } | null = null;
    const cached = liveQuizPrefetchRef.current;
    if (cached && Date.now() - cached.fetchedAt < 2 * 60 * 1000 && cached.questions.length > 0) {
      batch = { questions: cached.questions, cycleReset: cached.cycleReset };
      liveQuizPrefetchRef.current = null;
    } else if (liveQuizPrefetchInFlightRef.current) {
      batch = await liveQuizPrefetchInFlightRef.current;
      liveQuizPrefetchRef.current = null;
    }

    if (!batch || batch.questions.length === 0) {
      batch = await fetchLiveQuizBatchRaw();
    }
    if (!batch || batch.questions.length === 0) {
      throw new Error("Empty response");
    }

    const selected = batch.questions.map((q) => shuffleQuestionOptions(q));
    const newIds = selected.map((q) => String(q.id));
    if (typeof window !== "undefined") {
      try {
        const seenIds = readSeenLiveQuizIds();
        const combined = batch.cycleReset
          ? newIds
          : Array.from(new Set([...seenIds, ...newIds])).slice(-300);
        localStorage.setItem("jobmaster_seen_live_quiz_ids", JSON.stringify(combined));
      } catch (e) {}
    }

    setTimeout(() => {
      prefetchLiveQuizBatch(newIds);
    }, 300);

    return selected;
  }, [fetchLiveQuizBatchRaw, prefetchLiveQuizBatch, readSeenLiveQuizIds]);

  const fetchQuestionsOnDemand = useCallback(
    async (subjectKey: string = "all"): Promise<Question[]> => {
      if (isQuestionBankSubject(subjectKey)) {
        return [];
      }

      if (questionsCacheRef.current[subjectKey] && questionsCacheRef.current[subjectKey].length > 0) {
        return questionsCacheRef.current[subjectKey].filter(
          (q) => !isQuestionBankSubject(q.subject)
        );
      }

      if (questionsInFlightRef.current[subjectKey]) {
        return questionsInFlightRef.current[subjectKey];
      }

      if (typeof window !== "undefined") {
        try {
          const stored = sessionStorage.getItem(`jobmaster_questions_${subjectKey}`);
          if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const safeParsed = parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
              if (safeParsed.length > 0) {
                questionsCacheRef.current[subjectKey] = safeParsed;
                return safeParsed;
              }
            }
          }
        } catch (e) {}
      }

      if (typeof window !== "undefined") {
        try {
          const localStored = localStorage.getItem(`jobmaster_questions_local_${subjectKey}`);
          if (localStored) {
            const parsed = JSON.parse(localStored);
            if (Array.isArray(parsed) && parsed.length > 0 && !navigator.onLine) {
              const safeParsed = parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
              if (safeParsed.length > 0) {
                questionsCacheRef.current[subjectKey] = safeParsed;
                return safeParsed;
              }
            }
          }
        } catch (e) {}
      }

      const promise = (async () => {
        try {
          const supabase = getSupabase();
          if (!supabase) return QUIZ_QUESTIONS;

          const buildQuestionsQuery = (cols: string) => {
            let q = supabase
              .from("questions")
              .select(cols)
              .not("subjectName", "ilike", "%আউটডেটেড%")
              .not("subjectName", "ilike", "%outdated%")
              .not("subjectName", "ilike", "%question bank%")
              .not("subjectName", "ilike", "%question_bank%")
              .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
              .not("subjectName", "ilike", "%প্রশ্নব্যাংক%")
              .limit(30);

            if (subjectKey !== "all" && subjectKey.trim() !== "") {
              q = q.ilike("subjectName", `%${subjectKey}%`);
            }
            return q;
          };

          let { data, error: sbError } = await buildQuestionsQuery(QUESTIONS_SELECT_FULL);
          if (sbError && isMissingMediaColumnError(sbError)) {
            const fallbackRes = await buildQuestionsQuery(QUESTIONS_SELECT_BASE);
            data = fallbackRes.data as any;
            sbError = fallbackRes.error;
          }
          if (sbError || !data || data.length === 0) {
            if (typeof window !== "undefined") {
              const localStored = localStorage.getItem(`jobmaster_questions_local_${subjectKey}`);
              if (localStored) {
                const parsed = JSON.parse(localStored);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  return parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
                }
              }
            }
            return QUIZ_QUESTIONS;
          }

          const mappedQuestions: Question[] = data
            .map((q: any) => {
              let questionText = "Untitled Question";
              const possibleQuestionKeys = [
                "questionText",
                "question_text",
                "question",
                "title",
                "text",
              ];
              for (const key of possibleQuestionKeys) {
                if (q[key] !== undefined && q[key] !== null) {
                  questionText = String(q[key]);
                  break;
                }
              }

              const rawOptions: any = q.options || q.choices || q.answers || q.option_list;
              let options: string[] = [];
              if (Array.isArray(rawOptions)) {
                options = rawOptions.map(String);
              } else if (typeof rawOptions === "string") {
                try {
                  const parsed = JSON.parse(rawOptions);
                  if (Array.isArray(parsed)) options = parsed.map(String);
                } catch {
                  options = rawOptions.split(",").map((s: string) => s.trim());
                }
              } else {
                options = ["Option 1", "Option 2", "Option 3", "Option 4"];
              }

              let correctIndex = Number(
                q.correctIndex ?? q.correct_index ?? q.correctOptionIndex ?? q.correct_option_index ?? 0
              );
              if (isNaN(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
                correctIndex = 0;
              }

              const media = extractQuestionMediaFields(q, options.length);

              return {
                id: Number(q.id) || Date.now(),
                question: questionText,
                options,
                correctIndex,
                subject: q.subject || q.subjectName || q.subject_name,
                explanation: q.explanation || "",
                ...(media.questionImage ? { questionImage: media.questionImage } : {}),
                ...(hasAnyOptionImages(media.optionImages)
                  ? { optionImages: media.optionImages }
                  : {}),
                ...(media.explanationImage ? { explanationImage: media.explanationImage } : {}),
              };
            })
            .filter((q) => !isQuestionBankSubject(q.subject));

          questionsCacheRef.current[subjectKey] = mappedQuestions;
          if (typeof window !== "undefined") {
            try {
              sessionStorage.setItem(
                `jobmaster_questions_${subjectKey}`,
                JSON.stringify(mappedQuestions)
              );
              localStorage.setItem(
                `jobmaster_questions_local_${subjectKey}`,
                JSON.stringify(mappedQuestions)
              );
            } catch (e) {}
          }

          return mappedQuestions;
        } catch (err) {
          if (typeof window !== "undefined") {
            try {
              const localStored = localStorage.getItem(`jobmaster_questions_local_${subjectKey}`);
              if (localStored) {
                const parsed = JSON.parse(localStored);
                if (Array.isArray(parsed) && parsed.length > 0) {
                  return parsed.filter((q: Question) => !isQuestionBankSubject(q?.subject));
                }
              }
            } catch (e) {}
          }
          return QUIZ_QUESTIONS;
        } finally {
          delete questionsInFlightRef.current[subjectKey];
        }
      })();

      questionsInFlightRef.current[subjectKey] = promise;
      return promise;
    },
    []
  );

  const handleResetQuizToHome = useCallback(() => {
    shouldRestoreNextScrollRef.current = true;
    quizDataReadyRef.current = false;
    quizScoreSubmittedRef.current = false;
    recordedQuizQuestionsRef.current.clear();
    quizSessionCounterRef.current += 1;
    setWaitingForQuizAd(false);
    setQuizStarted(false);
    setLoading(false);
    setIsTimedOut(false);
    setIsSubmitted(false);
    setSelectedOptionIndex(null);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSubmittedCount(0);
    setQuizSkipCount(0);
    setShowQuizGiftRulesModal(false);
    setCurrentScreen("home");
    if (typeof window !== "undefined") {
      try {
        window.history.replaceState({ appRoot: true }, "", window.location.pathname);
      } catch (e) {}
    }
  }, [setCurrentScreen, shouldRestoreNextScrollRef]);

  const attemptExitQuiz = (targetAction?: () => void) => {
    if (currentScreen === "quiz" && quizStarted && !isCompleted && !isTimedOut) {
      setPendingNavigation(() => targetAction || null);
      setShowQuitConfirmModal(true);
    } else {
      if (targetAction) targetAction();
    }
  };

  const finishQuizEarly = () => {
    const totalAnswered = submittedCount;
    const scoreObtained = score;
    const pct = totalAnswered > 0 ? Math.round((scoreObtained / totalAnswered) * 100) : 0;

    if (totalAnswered > 0) {
      const newTestLog: TakenTest = {
        id: "log_" + Date.now(),
        name: activeQuizTitle + " (" + activeQuizSubtitle + ")",
        score: scoreObtained,
        total: totalAnswered,
        time: "Just now",
        percentage: pct,
      };
      saveTakenTests([newTestLog, ...takenTests]);
    }

    if (
      activeQuizTitle === "Live Quiz Game" &&
      scoreObtained > 0 &&
      currentUser?.id &&
      !quizScoreSubmittedRef.current
    ) {
      quizScoreSubmittedRef.current = true;
      submitLiveQuizScore({
        userId: currentUser.id,
        email: normalizeEmail(currentUser.email || profileEmail) || undefined,
        userName: profileName || currentUser.full_name || "শিক্ষার্থী",
        studentId: profileId || currentUser.student_id || undefined,
        avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
        score: scoreObtained,
      });
    }

    setCurrentQuestionIndex(questions.length);
  };

  const startQuizFlow = (
    title: string,
    subtitle: string,
    customQuestionSet?: Question[],
    skipAuthCheck: boolean = false
  ) => {
    if (soundEnabled) quizAudio.playClick();

    if (title === "Live Quiz Game" && typeof navigator !== "undefined" && !navigator.onLine) {
      triggerOfflineWarning();
      return;
    }

    if (title === "Live Quiz Game" && !skipAuthCheck) {
      let hasAuthedSession = Boolean(isLoggedIn && currentUser?.id);
      if (!hasAuthedSession && typeof window !== "undefined") {
        try {
          const cachedRaw = localStorage.getItem("job_master_current_user");
          if (cachedRaw) {
            const parsed = JSON.parse(cachedRaw);
            if (parsed && parsed.id && parsed.status !== "Banned") {
              hasAuthedSession = true;
            }
          }
        } catch {}
      }

      if (!hasAuthedSession) {
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem("job_master_pending_intent", "live_quiz");
            sessionStorage.setItem("jobmaster_welcome_login_popup_dismissed", "true");
            sessionStorage.removeItem("jobmaster_live_quiz_ad_just_shown_at");
          } catch {}
        }
        setShowWelcomeLoginPopup(false);
        setAuthModalCustomSubtitle("লাইভ কুইজ গেম খেলতে অনুগ্রহ করে প্রথমে সাইন ইন করুন");
        setPendingExamAction(() => () => startQuizFlow(title, subtitle, customQuestionSet, true));
        openAuthScreen("signin");
        showShareToast("লাইভ কুইজ গেম খেলতে রেজিস্ট্রেশন বা সাইন ইন করুন।", "info");
        return;
      }
    }

    const adTriggered = triggerAndroidInterstitialAd("start_quiz");

    quizDataReadyRef.current = false;
    quizScoreSubmittedRef.current = false;
    recordedQuizQuestionsRef.current.clear();
    quizSessionCounterRef.current += 1;
    setActiveQuizTitle(title);
    setActiveQuizSubtitle(subtitle);
    setLoading(true);
    setWaitingForQuizAd(adTriggered);
    setQuizStarted(!adTriggered);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSubmittedCount(0);
    setQuizSkipCount(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);
    setCurrentScreen("quiz");
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        if (mainScrollContainerRef.current) {
          mainScrollContainerRef.current.scrollTop = 0;
        }
        window.scrollTo(0, 0);
      });
    }

    (async () => {
      try {
        let selectedQuestions: Question[] = [];

        if (title === "Live Quiz Game") {
          try {
            selectedQuestions = await consumeOrFetchLiveQuiz();
          } catch (err) {
            triggerOfflineWarning();
            quizDataReadyRef.current = false;
            setWaitingForQuizAd(false);
            setQuizStarted(false);
            setLoading(false);
            setCurrentScreen("home");
            return;
          }
        } else {
          let pool: Question[] = [];
          if (customQuestionSet && customQuestionSet.length > 0) {
            pool = customQuestionSet;
          } else {
            const fetched = await fetchQuestionsOnDemand(title);
            pool = fetched.length > 0 ? fetched : QUIZ_QUESTIONS;
          }
          const randomized = shuffleArray(pool).map((q) => shuffleQuestionOptions(q));
          selectedQuestions = randomized.slice(0, 10);
        }

        setQuestions(selectedQuestions);
        quizDataReadyRef.current = true;

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(
              "jobmaster_active_quiz_questions",
              JSON.stringify(selectedQuestions)
            );
            localStorage.setItem("jobmaster_active_quiz_title", title);
          } catch (e) {}
        }

        if (!isAndroidAdPlayingNow()) {
          setWaitingForQuizAd(false);
          setQuizStarted(true);
          setLoading(false);
          setTimeLeft(30);
          requestAnimationFrame(() => {
            if (mainScrollContainerRef.current) {
              mainScrollContainerRef.current.scrollTop = 0;
            }
            window.scrollTo(0, 0);
          });
        }
      } catch (err) {
        if (!isAndroidAdPlayingNow()) {
          setWaitingForQuizAd(false);
          setLoading(false);
        }
      } finally {
        setIsStartingQuiz(false);
      }
    })();
  };

  useEffect(() => {
    if (!pendingAutoStartLiveQuiz) return;
    setPendingAutoStartLiveQuiz(false);
    startQuizFlow("Live Quiz Game", "লাইভ কুইজ", undefined, true);
  }, [pendingAutoStartLiveQuiz]);

  const handleSelectOption = (index: number) => {
    if (isSubmitted || isTimedOut || !currentQuestion) return;

    setSelectedOptionIndex(index);
    const correct = index === currentQuestion.correctIndex;

    if (correct) {
      setScore((prev) => prev + 1);
      if (soundEnabled) quizAudio.playSuccess();
    } else {
      if (soundEnabled) quizAudio.playError();
    }

    const qKey = `${quizSessionCounterRef.current}:${currentQuestionIndex}:${(currentQuestion as any).id ?? ""}`;
    if (!recordedQuizQuestionsRef.current.has(qKey)) {
      recordedQuizQuestionsRef.current.add(qKey);
      recordQuestionStats({
        seen: 1,
        correct: correct ? 1 : 0,
        wrong: correct ? 0 : 1,
        skipped: 0,
      });
    }

    setSubmittedCount((prev) => prev + 1);
    setIsSubmitted(true);
  };

  const handleNext = () => {
    const nextClickCount = currentQuestionIndex + 1;
    if (nextClickCount === 6) {
      triggerAndroidInterstitialAd("quiz_next_6");
    }

    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);

    if (currentQuestionIndex + 1 >= questions.length) {
      const scoreObtained = score;
      const totalQuestions = questions.length;
      const pct = Math.round((scoreObtained / totalQuestions) * 100);

      const newTestLog: TakenTest = {
        id: "log_" + Date.now(),
        name: activeQuizTitle + " (" + activeQuizSubtitle + ")",
        score: scoreObtained,
        total: totalQuestions,
        time: "Just now",
        percentage: pct,
      };

      const updatedHistory = [newTestLog, ...takenTests];
      saveTakenTests(updatedHistory);

      if (scoreObtained > 0 && currentUser?.id && !quizScoreSubmittedRef.current) {
        quizScoreSubmittedRef.current = true;
        submitLiveQuizScore({
          userId: currentUser.id,
          email: normalizeEmail(currentUser.email || profileEmail) || undefined,
          userName: profileName || currentUser.full_name || "শিক্ষার্থী",
          studentId: profileId || currentUser.student_id || undefined,
          avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
          score: scoreObtained,
        });
      }
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  const handleSkipQuestion = () => {
    if (!quizStarted || isCompleted || isTimedOut || isSubmitted || !currentQuestion) return;
    if (soundEnabled) quizAudio.playClick();

    const nextSkipCount = quizSkipCount + 1;
    setQuizSkipCount(nextSkipCount);

    const qKey = `${quizSessionCounterRef.current}:${currentQuestionIndex}:${(currentQuestion as any).id ?? ""}`;
    if (!recordedQuizQuestionsRef.current.has(qKey)) {
      recordedQuizQuestionsRef.current.add(qKey);
      recordQuestionStats({
        seen: 1,
        correct: 0,
        wrong: 0,
        skipped: 1,
      });
    }

    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);

    if (currentQuestionIndex + 1 >= questions.length) {
      const scoreObtained = score;
      const totalQuestions = questions.length;
      const pct = totalQuestions > 0 ? Math.round((scoreObtained / totalQuestions) * 100) : 0;

      const newTestLog: TakenTest = {
        id: "log_" + Date.now(),
        name: activeQuizTitle + " (" + activeQuizSubtitle + ")",
        score: scoreObtained,
        total: totalQuestions,
        time: "Just now",
        percentage: pct,
      };

      const updatedHistory = [newTestLog, ...takenTests];
      saveTakenTests(updatedHistory);

      if (scoreObtained > 0 && currentUser?.id && !quizScoreSubmittedRef.current) {
        quizScoreSubmittedRef.current = true;
        submitLiveQuizScore({
          userId: currentUser.id,
          email: normalizeEmail(currentUser.email || profileEmail) || undefined,
          userName: profileName || currentUser.full_name || "শিক্ষার্থী",
          studentId: profileId || currentUser.student_id || undefined,
          avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
          score: scoreObtained,
        });
      }
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  const handleRestart = async () => {
    if (activeQuizTitle === "Live Quiz Game" && (!isLoggedIn || !currentUser?.id)) {
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("job_master_pending_intent", "live_quiz");
        } catch {}
      }
      setAuthModalCustomSubtitle("লাইভ কুইজ গেম খেলতে অনুগ্রহ করে প্রথমে সাইন ইন করুন");
      setPendingExamAction(() => () => startQuizFlow("Live Quiz Game", "লাইভ কুইজ", undefined, true));
      openAuthScreen("signin");
      showShareToast("লাইভ কুইজ গেম খেলতে রেজিস্ট্রেশন বা সাইন ইন করুন।", "info");
      return;
    }

    if (score > 0 && currentUser?.id && !quizScoreSubmittedRef.current) {
      quizScoreSubmittedRef.current = true;
      submitLiveQuizScore({
        userId: currentUser.id,
        email: normalizeEmail(currentUser.email || profileEmail) || undefined,
        userName: profileName || currentUser.full_name || "শিক্ষার্থী",
        studentId: profileId || currentUser.student_id || undefined,
        avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
        score,
      });
    }

    if (soundEnabled) quizAudio.playClick();
    const adTriggered = triggerAndroidRewardedAd("quiz_replay_reward");

    quizDataReadyRef.current = false;
    quizScoreSubmittedRef.current = false;
    recordedQuizQuestionsRef.current.clear();
    quizSessionCounterRef.current += 1;
    setLoading(true);
    setWaitingForQuizAd(adTriggered);
    setQuizStarted(!adTriggered);
    setCurrentQuestionIndex(0);
    setScore(0);
    setSubmittedCount(0);
    setQuizSkipCount(0);
    setSelectedOptionIndex(null);
    setIsSubmitted(false);
    setTimeLeft(30);
    setIsTimedOut(false);
    setCurrentScreen("quiz");

    if (activeQuizTitle === "Live Quiz Game") {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        triggerOfflineWarning();
        setWaitingForQuizAd(false);
        setQuizStarted(false);
        setLoading(false);
        return;
      }

      try {
        const nextQuestions = await consumeOrFetchLiveQuiz();
        setQuestions(nextQuestions);
      } catch (err) {
        triggerOfflineWarning();
        setWaitingForQuizAd(false);
        setQuizStarted(false);
        setLoading(false);
        return;
      }
    } else {
      const pool = allRawQuestions.length > 0 ? allRawQuestions : QUIZ_QUESTIONS;
      const randomized = shuffleArray(pool).map((q) => shuffleQuestionOptions(q));
      setQuestions(randomized.slice(0, 10));
    }

    quizDataReadyRef.current = true;
    if (!isAndroidAdPlayingNow()) {
      setWaitingForQuizAd(false);
      setQuizStarted(true);
      setLoading(false);
      setTimeLeft(30);
    }
  };

  return {
    questions,
    loading,
    setLoading,
    isUsingFallback,
    activeQuizTitle,
    quizStarted,
    setQuizStarted,
    currentQuestionIndex,
    score,
    submittedCount,
    showQuizGiftRulesModal,
    selectedOptionIndex,
    isSubmitted,
    timeLeft,
    isTimedOut,
    waitingForQuizAd,
    isCompleted,
    currentQuestion,
    showQuitConfirmModal,
    setShowQuitConfirmModal,
    pendingNavigation,
    setPendingNavigation,
    showOfflineWarning,
    setShowOfflineWarning,
    setPendingAutoStartLiveQuiz,
    prefetchLiveQuizBatch,
    handleResetQuizToHome,
    attemptExitQuiz,
    finishQuizEarly,
    handleOpenQuizGiftRules,
    handleCloseQuizGiftRules,
    startQuizFlow,
    handleSelectOption,
    handleNext,
    handleSkipQuestion,
    handleRestart,
  };
}
