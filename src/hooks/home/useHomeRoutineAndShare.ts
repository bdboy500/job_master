"use client";

import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { quizAudio } from "@/src/lib/audio";
import { generateShareUrl } from "@/src/hooks/useBackButton";
import type { RoutineItem, TakenTest } from "@/src/lib/home_helpers";

export function useHomeRoutineAndShare(soundEnabled: boolean) {
  const [routineTasks, setRoutineTasks] = useState<RoutineItem[]>([]);
  const [newRoutineText, setNewRoutineText] = useState<string>("");
  const [newRoutineCategory, setNewRoutineCategory] = useState<string>("GK");
  const [takenTests, setTakenTests] = useState<TakenTest[]>([]);

  // Global Notification Toast Engine State
  const [shareToastMessage, setShareToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "offline" | "info">("success");
  const shareToastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showShareToast = useCallback(
    (msg: string, type: "success" | "error" | "offline" | "info" = "success") => {
      if (shareToastTimerRef.current) clearTimeout(shareToastTimerRef.current);
      setToastType(type);
      setShareToastMessage(msg);
      shareToastTimerRef.current = setTimeout(() => {
        setShareToastMessage(null);
        shareToastTimerRef.current = null;
      }, 3500);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (shareToastTimerRef.current) {
        clearTimeout(shareToastTimerRef.current);
      }
    };
  }, []);

  const saveRoutine = useCallback((updated: RoutineItem[]) => {
    setRoutineTasks(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_routine", JSON.stringify(updated));
    }
  }, []);

  const saveTakenTests = useCallback((updated: TakenTest[]) => {
    setTakenTests(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("job_master_tests_history", JSON.stringify(updated));
    }
  }, []);

  const handleShareLink = useCallback(
    async (params: {
      view: string;
      id?: string | null;
      subId?: string | null;
      q?: string | null;
      title: string;
      text?: string;
    }) => {
      if (soundEnabled) quizAudio.playClick();
      const url = generateShareUrl({
        view: params.view,
        id: params.id,
        subId: params.subId,
        q: params.q,
      });

      const shareData = {
        title: params.title || "JobMaster - চাকরি প্রস্তুতি প্ল্যাটফর্ম",
        text: params.text || params.title || "JobMaster এ পরীক্ষা ও কুইজ খেলে প্রস্তুতি নিন!",
        url,
      };

      if (
        typeof navigator !== "undefined" &&
        navigator.share &&
        typeof navigator.canShare === "function"
      ) {
        try {
          if (navigator.canShare(shareData)) {
            await navigator.share(shareData);
            return;
          }
        } catch (e: any) {
          if (e?.name === "AbortError") return;
        }
      }

      try {
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          await navigator.clipboard.writeText(url);
          showShareToast("লিংক কপি হয়েছে! বন্ধুদের সাথে শেয়ার করুন।");
          return;
        }
      } catch {}

      try {
        const tempInput = document.createElement("textarea");
        tempInput.value = url;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
        showShareToast("লিংক কপি হয়েছে! বন্ধুদের সাথে শেয়ার করুন।");
      } catch {
        showShareToast("লিংক কপি করতে ব্যর্থ হয়েছে");
      }
    },
    [soundEnabled, showShareToast]
  );

  const handleToggleRoutine = useCallback(
    (id: string) => {
      setRoutineTasks((prev) => {
        const updated = prev.map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item
        );
        if (typeof window !== "undefined") {
          localStorage.setItem("job_master_routine", JSON.stringify(updated));
        }
        return updated;
      });
      if (soundEnabled) quizAudio.playClick();
    },
    [soundEnabled]
  );

  const handleAddRoutine = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!newRoutineText.trim()) return;

      const newItem: RoutineItem = {
        id: "routine_" + Date.now(),
        title: newRoutineText.trim(),
        completed: false,
        category: newRoutineCategory,
      };

      setRoutineTasks((prev) => {
        const updated = [...prev, newItem];
        if (typeof window !== "undefined") {
          localStorage.setItem("job_master_routine", JSON.stringify(updated));
        }
        return updated;
      });
      setNewRoutineText("");
      if (soundEnabled) quizAudio.playSuccess();
    },
    [newRoutineText, newRoutineCategory, soundEnabled]
  );

  const handleDeleteRoutine = useCallback((id: string) => {
    setRoutineTasks((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      if (typeof window !== "undefined") {
        localStorage.setItem("job_master_routine", JSON.stringify(updated));
      }
      return updated;
    });
  }, []);

  const handleClearTestHistory = useCallback(() => {
    saveTakenTests([]);
  }, [saveTakenTests]);

  const { completedRoutineCount, routinePercentage } = useMemo(() => {
    const completed = routineTasks.filter((r) => r.completed).length;
    const pct = routineTasks.length > 0 ? Math.round((completed / routineTasks.length) * 100) : 0;
    return {
      completedRoutineCount: completed,
      routinePercentage: pct,
    };
  }, [routineTasks]);

  return {
    routineTasks,
    setRoutineTasks,
    newRoutineText,
    setNewRoutineText,
    newRoutineCategory,
    setNewRoutineCategory,
    takenTests,
    setTakenTests,
    shareToastMessage,
    toastType,
    showShareToast,
    saveRoutine,
    saveTakenTests,
    handleShareLink,
    handleToggleRoutine,
    handleAddRoutine,
    handleDeleteRoutine,
    handleClearTestHistory,
    completedRoutineCount,
    routinePercentage,
  };
}
