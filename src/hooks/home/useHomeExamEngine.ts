"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  type Dispatch,
  type SetStateAction,
} from "react";
import type { Question } from "@/src/data";
import {
  fetchExamPaperById,
  type ExamPaper,
  getExamStatus,
  DEFAULT_EXAM_PAPERS,
  toBanglaDigits,
  incrementExamParticipantCount,
} from "@/src/lib/exams";
import { quizAudio } from "@/src/lib/audio";
import { submitLiveQuizScore, normalizeEmail } from "@/src/lib/leaderboard";
import type { UserProfile } from "@/src/lib/user_profiles";
import type { UserQuestionStatsDelta } from "@/src/lib/user_stats";
import {
  triggerAndroidInterstitialAd,
  isAndroidAdPlayingNow,
  waitForAndroidAdClose,
} from "@/src/lib/android_bridge";
import type { TakenTest } from "@/src/lib/home_helpers";
import {
  getSafeHttpAvatarUrl,
  type AnswerSheetModalData,
  type CustomExamSubjectOption,
  type HomeScreenId,
} from "./homeUtils";

interface UseHomeExamEngineParams {
  currentScreen: HomeScreenId;
  soundEnabled: boolean;
  isAndroidAdPlaying: boolean;
  isPageHidden: boolean;
  takenTests: TakenTest[];
  saveTakenTests: (updated: TakenTest[]) => void;
  currentUser: UserProfile | null;
  profileEmail: string;
  profileName: string;
  profileId: string;
  profileAvatarUrl: string;
  setExamPapers: Dispatch<SetStateAction<ExamPaper[]>>;
  setExamParticipantCounts: Dispatch<SetStateAction<Record<string, number>>>;
  setCurrentScreen: Dispatch<SetStateAction<HomeScreenId>>;
  setPreviousScreen: Dispatch<SetStateAction<HomeScreenId>>;
  recordQuestionStats: (delta: UserQuestionStatsDelta) => void;
  showShareToast: (msg: string, type?: "success" | "error" | "offline" | "info") => void;
}

export function useHomeExamEngine(params: UseHomeExamEngineParams) {
  const {
    currentScreen,
    soundEnabled,
    isAndroidAdPlaying,
    isPageHidden,
    takenTests,
    saveTakenTests,
    currentUser,
    profileEmail,
    profileName,
    profileId,
    profileAvatarUrl,
    setExamPapers,
    setExamParticipantCounts,
    setCurrentScreen,
    setPreviousScreen,
    recordQuestionStats,
    showShareToast,
  } = params;

  // View Question Paper Modal ("প্রশ্নপত্র") State
  const [viewingPaperModal, setViewingPaperModal] = useState<ExamPaper | null>(null);
  const [paperFilterSubject, setPaperFilterSubject] = useState<string>("All");
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [revealedExplanations, setRevealedExplanations] = useState<Record<number, boolean>>({});

  // Take Exam Modal ("পরীক্ষা দিন") State
  const [takingExamModal, setTakingExamModal] = useState<ExamPaper | null>(null);
  const [isPaperLoading, setIsPaperLoading] = useState<boolean>(false);
  const [examUserAnswers, setExamUserAnswers] = useState<Record<number, number>>({});
  const [examInitialTime, setExamInitialTime] = useState<number>(0);
  const [examTimer, setExamTimer] = useState<number>(0);
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [examResultSummary, setExamResultSummary] = useState<any | null>(null);
  const [showExamSubmitConfirmModal, setShowExamSubmitConfirmModal] = useState<boolean>(false);

  // Detailed Answer Sheet State
  const [viewingAnswerSheetData, setViewingAnswerSheetData] =
    useState<AnswerSheetModalData | null>(null);

  // Smart Custom Exam ("স্মার্ট কাস্টম এক্সাম") State
  const [customExamSubjects, setCustomExamSubjects] = useState<CustomExamSubjectOption[]>([]);
  const [isLoadingCustomSubjects, setIsLoadingCustomSubjects] = useState<boolean>(false);
  const [customSubjectsError, setCustomSubjectsError] = useState<string | null>(null);
  const [selectedCustomSubject, setSelectedCustomSubject] =
    useState<CustomExamSubjectOption | null>(null);
  const [selectedCustomCount, setSelectedCustomCount] = useState<10 | 20 | 50 | null>(null);
  const [activeCustomSheet, setActiveCustomSheet] = useState<"subject" | "count" | null>(null);
  const [isCustomSheetVisible, setIsCustomSheetVisible] = useState<boolean>(false);
  const customSheetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isStartingCustomExam, setIsStartingCustomExam] = useState<boolean>(false);
  const [isCustomExamSlowLoading, setIsCustomExamSlowLoading] = useState<boolean>(false);
  const customExamSlowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ensurePaperQuestionsLoaded = async (paper: ExamPaper): Promise<ExamPaper | null> => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast(
        "⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।",
        "offline"
      );
      return null;
    }

    const isMockDefault = DEFAULT_EXAM_PAPERS.some((d) => d.id === paper.id);
    if (
      !isMockDefault &&
      paper.questions &&
      Array.isArray(paper.questions) &&
      paper.questions.length > 0
    ) {
      return paper;
    }

    setIsPaperLoading(true);
    try {
      const fullPaper = await fetchExamPaperById(paper.id, true);
      setIsPaperLoading(false);
      if (fullPaper && fullPaper.questions && fullPaper.questions.length > 0) {
        setExamPapers((prev) => prev.map((p) => (p.id === fullPaper.id ? fullPaper : p)));
        return fullPaper;
      }
    } catch (e) {
      setIsPaperLoading(false);
      console.error("Failed to lazy load questions for paper:", e);
    }
    setIsPaperLoading(false);

    showShareToast(
      "⚠️ ইন্টারনেট সংযোগ নেই বা প্রশ্ন লোড করা যায়নি! ইন্টারনেট চেক করে আবার চেষ্টা করুন।",
      "offline"
    );
    return null;
  };

  const handleOpenTakeExamDirectly = async (
    paper: ExamPaper,
    options?: { skipStartAd?: boolean }
  ) => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("job_master_pending_paper_id");
      localStorage.removeItem("job_master_pending_intent");
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast(
        "⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।",
        "offline"
      );
      return;
    }

    const currentStatus = getExamStatus(paper);
    if (currentStatus === "Upcoming") {
      const startTimeFormatted = paper.startDateTime
        ? new Date(paper.startDateTime).toLocaleString("bn-BD", {
            timeZone: "Asia/Dhaka",
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          })
        : paper.examDate;
      alert(
        `⏳ পরীক্ষাটি এখনো শুরু হয়নি!\n\nপরীক্ষা শুরুর সময়:\n${startTimeFormatted}\n\nনির্ধারিত সময় শুরু হলেই আপনি লাইভ পরীক্ষায় অংশ নিতে পারবেন।`
      );
      return;
    }

    const fullPaper = await ensurePaperQuestionsLoaded(paper);
    if (!fullPaper || !fullPaper.questions || fullPaper.questions.length === 0) {
      return;
    }

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("jobmaster_active_exam_paper", JSON.stringify(fullPaper));
        localStorage.setItem("jobmaster_active_exam_answers", JSON.stringify({}));
      } catch (e) {}
    }

    const duration =
      fullPaper.totalDurationSeconds ||
      (fullPaper.questions?.length || fullPaper.questionCount || 10) * 36;
    if (!options?.skipStartAd) {
      triggerAndroidInterstitialAd("start_exam");
    }
    setTakingExamModal(fullPaper);
    setExamUserAnswers({});
    setExamSubmitted(false);
    setExamResultSummary(null);
    setExamInitialTime(duration);
    setExamTimer(duration);
    setShowExamSubmitConfirmModal(false);
    if (soundEnabled) quizAudio.playClick();
  };

  const handleOpenTakeExam = (paper: ExamPaper) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast(
        "⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।",
        "offline"
      );
      return;
    }
    handleOpenTakeExamDirectly(paper);
  };

  const handleOpenViewPaper = async (paper: ExamPaper) => {
    const fullPaper = await ensurePaperQuestionsLoaded(paper);
    if (!fullPaper) return;
    setViewingPaperModal(fullPaper);
    setPaperFilterSubject("All");
    setRevealedAnswers({});
    setRevealedExplanations({});
    if (soundEnabled) quizAudio.playClick();
  };

  const handleOptionSelectExam = (qIndex: number, optionIdx: number) => {
    if (examSubmitted) return;
    setExamUserAnswers((prev) => {
      const next = { ...prev, [qIndex]: optionIdx };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("jobmaster_active_exam_answers", JSON.stringify(next));
        } catch (e) {}
      }
      return next;
    });
    if (soundEnabled) quizAudio.playClick();
  };

  const handleFinishExam = () => {
    if (!takingExamModal || examSubmitted) return;

    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("jobmaster_active_exam_paper");
        localStorage.removeItem("jobmaster_active_exam_answers");
      } catch (e) {}
    }

    const paper = takingExamModal;
    const questionsList = paper.questions || [];
    const totalQuestions = questionsList.length;

    let correctCount = 0;
    let wrongCount = 0;
    let answeredCount = 0;

    questionsList.forEach((q, idx) => {
      if (examUserAnswers[idx] !== undefined) {
        answeredCount++;
        if (examUserAnswers[idx] === q.correctIndex) {
          correctCount++;
        } else {
          wrongCount++;
        }
      }
    });

    const skippedCount = totalQuestions - answeredCount;
    const penalty = wrongCount * 0.5;
    const netMarks = Math.max(0, correctCount - penalty);
    const percentage = totalQuestions > 0 ? Math.round((netMarks / totalQuestions) * 100) : 0;

    const timeTakenSecs = Math.max(1, examInitialTime - examTimer);
    const mins = Math.floor(timeTakenSecs / 60);
    const secs = timeTakenSecs % 60;
    const timeTakenFormatted = `${mins > 0 ? `${mins} মি: ` : ""}${secs} সে:`;

    triggerAndroidInterstitialAd("submit_exam");
    setExamSubmitted(true);
    setExamResultSummary({
      totalQuestions,
      answeredCount,
      correctCount,
      wrongCount,
      skippedCount,
      penalty: penalty.toFixed(2),
      netMarks: netMarks.toFixed(2),
      percentage,
      timeTakenFormatted,
      timeTakenSecs,
    });

    const newLog: TakenTest = {
      id: "exam_" + Date.now(),
      name: paper.title,
      score: Math.round(netMarks),
      total: totalQuestions,
      time: "Just now",
      percentage,
    };
    saveTakenTests([newLog, ...takenTests]);

    if (!paper.id.startsWith("custom_exam_")) {
      incrementExamParticipantCount(paper.id).then((updatedCounts) => {
        if (updatedCounts) {
          setExamParticipantCounts(updatedCounts);
        }
      });
    }

    if (correctCount > 0 && currentUser?.id) {
      submitLiveQuizScore({
        userId: currentUser.id,
        email: normalizeEmail(currentUser.email || profileEmail) || undefined,
        userName: profileName || currentUser.full_name || "শিক্ষার্থী",
        studentId: profileId || currentUser.student_id || undefined,
        avatarUrl: getSafeHttpAvatarUrl(profileAvatarUrl || currentUser.avatar_url),
        score: correctCount,
      });
    }

    if (totalQuestions > 0) {
      recordQuestionStats({
        seen: totalQuestions,
        correct: correctCount,
        wrong: wrongCount,
        skipped: skippedCount,
      });
    }

    if (soundEnabled) {
      if (percentage >= 50) quizAudio.playSuccess();
      else quizAudio.playError();
    }
  };

  // Timer effect for Taking Exam Modal
  useEffect(() => {
    let timerId: any = null;
    if (
      takingExamModal &&
      !examSubmitted &&
      examTimer > 0 &&
      !isAndroidAdPlaying &&
      !isPageHidden
    ) {
      timerId = setInterval(() => {
        if (isAndroidAdPlayingNow() || (typeof document !== "undefined" && document.hidden)) return;
        setExamTimer((prev) => {
          if (prev <= 1) {
            clearInterval(timerId);
            handleFinishExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timerId) clearInterval(timerId);
    };
  }, [takingExamModal, examSubmitted, examTimer, isAndroidAdPlaying, isPageHidden]);

  // Smart Custom Exam Handlers (24h localStorage cache)
  const loadCustomExamSubjects = useCallback(
    async (forceRefresh: boolean = false) => {
      if (!forceRefresh && customExamSubjects.length > 0) return;
      if (!forceRefresh && typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("jobmaster_custom_exam_subjects_v2");
          if (raw) {
            const parsed = JSON.parse(raw);
            if (
              Array.isArray(parsed?.subjects) &&
              parsed.subjects.length > 0 &&
              Date.now() - (parsed.ts || 0) < 24 * 60 * 60 * 1000
            ) {
              setCustomExamSubjects(parsed.subjects);
              setCustomSubjectsError(null);
              return;
            }
          }
        } catch {}
      }

      setIsLoadingCustomSubjects(true);
      setCustomSubjectsError(null);
      try {
        const res = await fetch(`/api/quiz/subjects${forceRefresh ? "?refresh=1" : ""}`, {
          cache: forceRefresh ? "no-store" : "default",
        });
        if (!res.ok) throw new Error("Failed to load subjects");
        const data = await res.json();
        const list = Array.isArray(data?.subjects) ? data.subjects : [];
        setCustomExamSubjects(list);
        if (list.length > 0 && typeof window !== "undefined") {
          try {
            localStorage.setItem(
              "jobmaster_custom_exam_subjects_v2",
              JSON.stringify({ subjects: list, ts: Date.now() })
            );
          } catch {}
        }
        if (list.length === 0) {
          setCustomSubjectsError("এই মুহূর্তে সার্ভারে কোনো সাবজেক্ট পাওয়া যায়নি।");
        }
      } catch {
        setCustomSubjectsError(
          "সার্ভার থেকে সাবজেক্ট লোড করা যায়নি। ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।"
        );
      } finally {
        setIsLoadingCustomSubjects(false);
      }
    },
    [customExamSubjects.length]
  );

  const resetCustomExamSelection = useCallback(() => {
    setSelectedCustomSubject(null);
    setSelectedCustomCount(null);
    setActiveCustomSheet(null);
    setIsCustomSheetVisible(false);
    setIsCustomExamSlowLoading(false);
    if (customSheetTimerRef.current) {
      clearTimeout(customSheetTimerRef.current);
      customSheetTimerRef.current = null;
    }
    if (customExamSlowTimerRef.current) {
      clearTimeout(customExamSlowTimerRef.current);
      customExamSlowTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (currentScreen !== "smart-custom-exam") {
      resetCustomExamSelection();
    }
  }, [currentScreen, resetCustomExamSelection]);

  const openCustomSheet = (type: "subject" | "count") => {
    if (type === "count" && !selectedCustomSubject) {
      return;
    }
    if (soundEnabled) quizAudio.playClick();
    if (customSheetTimerRef.current) {
      clearTimeout(customSheetTimerRef.current);
      customSheetTimerRef.current = null;
    }
    if (type === "subject") {
      loadCustomExamSubjects(false);
    }
    setActiveCustomSheet(type);
    setIsCustomSheetVisible(false);
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsCustomSheetVisible(true);
        });
      });
    } else {
      setIsCustomSheetVisible(true);
    }
  };

  const closeCustomSheet = () => {
    if (soundEnabled) quizAudio.playClick();
    setIsCustomSheetVisible(false);
    if (customSheetTimerRef.current) {
      clearTimeout(customSheetTimerRef.current);
    }
    customSheetTimerRef.current = setTimeout(() => {
      setActiveCustomSheet(null);
      customSheetTimerRef.current = null;
    }, 300);
  };

  const closeCustomSheetImmediate = useCallback(() => {
    if (customSheetTimerRef.current) {
      clearTimeout(customSheetTimerRef.current);
      customSheetTimerRef.current = null;
    }
    setIsCustomSheetVisible(false);
    setActiveCustomSheet(null);
  }, []);

  const handleOpenSmartCustomExam = (origin: "home" | "prep-all-subjects" = "home") => {
    if (soundEnabled) quizAudio.playClick();
    resetCustomExamSelection();
    setPreviousScreen(origin);
    setCurrentScreen("smart-custom-exam");
    loadCustomExamSubjects(false);
  };

  const handleStartCustomLiveExam = async () => {
    if (!selectedCustomSubject || !selectedCustomCount || isStartingCustomExam) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showShareToast(
        "⚠️ ইন্টারনেট কানেকশন নেই! পরীক্ষা দিতে ইন্টারনেট সংযোগ নিশ্চিত করুন।",
        "offline"
      );
      return;
    }

    setIsStartingCustomExam(true);
    setIsCustomExamSlowLoading(false);

    const adTriggered = triggerAndroidInterstitialAd("custom_exam_start");

    if (customExamSlowTimerRef.current) {
      clearTimeout(customExamSlowTimerRef.current);
    }
    customExamSlowTimerRef.current = setTimeout(() => {
      setIsCustomExamSlowLoading(true);
    }, 450);

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const abortTimeout = controller ? setTimeout(() => controller.abort(), 15000) : null;

    try {
      const res = await fetch(
        `/api/quiz/random?mode=custom_exam&subject=${encodeURIComponent(selectedCustomSubject.name)}&limit=${selectedCustomCount}`,
        { cache: "no-store", ...(controller ? { signal: controller.signal } : {}) }
      );
      if (!res.ok) throw new Error("Failed to fetch random questions");
      const data = await res.json();
      const fetchedQs: Question[] = Array.isArray(data?.questions) ? data.questions : [];
      if (fetchedQs.length === 0) {
        showShareToast("⚠️ নির্বাচিত বিষয়ে পর্যাপ্ত প্রশ্ন পাওয়া যায়নি!", "offline");
        return;
      }

      const customPaper: ExamPaper = {
        id: `custom_exam_${Date.now()}`,
        title: `কাস্টম পরীক্ষা - ${selectedCustomSubject.bnName}`,
        course: selectedCustomSubject.name,
        categoryType: "custom_exam",
        examType: "subject",
        subject: selectedCustomSubject.name,
        questionCount: fetchedQs.length,
        timePerQuestionSeconds: 36,
        totalDurationSeconds: fetchedQs.length * 36,
        totalMarks: fetchedQs.length,
        topic: `${selectedCustomSubject.bnName} (${toBanglaDigits(fetchedQs.length)}টি রেন্ডম প্রশ্ন)`,
        examDate: "",
        status: "Live",
        questions: fetchedQs,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (customExamSlowTimerRef.current) {
        clearTimeout(customExamSlowTimerRef.current);
        customExamSlowTimerRef.current = null;
      }
      setIsCustomExamSlowLoading(false);
      if (adTriggered) {
        await waitForAndroidAdClose(15000);
      }
      await handleOpenTakeExamDirectly(customPaper, { skipStartAd: true });
    } catch (err: any) {
      if (err?.name === "AbortError") {
        showShareToast(
          "⚠️ সার্ভার সাড়া দিতে দেরি হচ্ছে। ইন্টারনেট চেক করে আবার চেষ্টা করুন।",
          "offline"
        );
      } else {
        showShareToast("⚠️ প্রশ্ন লোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।", "offline");
      }
    } finally {
      if (abortTimeout) clearTimeout(abortTimeout);
      if (customExamSlowTimerRef.current) {
        clearTimeout(customExamSlowTimerRef.current);
        customExamSlowTimerRef.current = null;
      }
      setIsCustomExamSlowLoading(false);
      setIsStartingCustomExam(false);
    }
  };

  return {
    viewingPaperModal,
    setViewingPaperModal,
    paperFilterSubject,
    setPaperFilterSubject,
    revealedAnswers,
    setRevealedAnswers,
    revealedExplanations,
    setRevealedExplanations,
    takingExamModal,
    setTakingExamModal,
    isPaperLoading,
    examUserAnswers,
    setExamUserAnswers,
    examTimer,
    examSubmitted,
    setExamSubmitted,
    examResultSummary,
    setExamResultSummary,
    showExamSubmitConfirmModal,
    setShowExamSubmitConfirmModal,
    viewingAnswerSheetData,
    setViewingAnswerSheetData,
    customExamSubjects,
    isLoadingCustomSubjects,
    customSubjectsError,
    selectedCustomSubject,
    setSelectedCustomSubject,
    selectedCustomCount,
    setSelectedCustomCount,
    activeCustomSheet,
    isCustomSheetVisible,
    isStartingCustomExam,
    isCustomExamSlowLoading,
    handleOpenTakeExamDirectly,
    handleOpenTakeExam,
    handleOpenViewPaper,
    handleOptionSelectExam,
    handleFinishExam,
    loadCustomExamSubjects,
    resetCustomExamSelection,
    openCustomSheet,
    closeCustomSheet,
    closeCustomSheetImmediate,
    handleOpenSmartCustomExam,
    handleStartCustomLiveExam,
  };
}
