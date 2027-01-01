"use client";

import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  type ExamPaper,
  getExamStatus,
  sortExamPapersForDisplay,
  isQuestionBankPaper,
  isPrepHubPaper,
} from "@/src/lib/exams";

export function useLiveExamCarousel(examPapers: ExamPaper[]) {
  const [activeLiveExamIndex, setActiveLiveExamIndex] = useState<number>(0);
  const [isLiveTransitioning, setIsLiveTransitioning] = useState<boolean>(true);
  const [selectedLiveExamModal, setSelectedLiveExamModal] = useState<ExamPaper | null>(null);
  const [liveTick, setLiveTick] = useState<number>(0);
  const [isLivePaused, setIsLivePaused] = useState<boolean>(false);
  const [liveAutoPlayKey, setLiveAutoPlayKey] = useState<number>(0);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const isHorizontalLiveSwipeRef = useRef<boolean | null>(null);
  const mouseStartXRef = useRef<number | null>(null);
  const didLiveSwipeRef = useRef<boolean>(false);
  const liveResumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [liveDragOffsetPx, setLiveDragOffsetPx] = useState<number>(0);

  const clearLiveResumeTimer = useCallback(() => {
    if (liveResumeTimeoutRef.current) {
      clearTimeout(liveResumeTimeoutRef.current);
      liveResumeTimeoutRef.current = null;
    }
  }, []);

  const resetLiveAutoPlay = useCallback(() => {
    clearLiveResumeTimer();
    setLiveAutoPlayKey((prev) => prev + 1);
  }, [clearLiveResumeTimer]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTick((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const liveExamsList = useMemo(() => {
    const lives = examPapers.filter(
      (p) => !isQuestionBankPaper(p) && !isPrepHubPaper(p) && getExamStatus(p) === "Live"
    );
    return sortExamPapersForDisplay(lives);
  }, [examPapers, liveTick]);

  const upcomingExamsList = useMemo(() => {
    const upcomings = examPapers.filter(
      (p) => !isQuestionBankPaper(p) && !isPrepHubPaper(p) && getExamStatus(p) === "Upcoming"
    );
    upcomings.sort((a, b) => {
      const rawA = a.startDateTime || a.examDate || "";
      const rawB = b.startDateTime || b.examDate || "";
      const timeA = rawA ? new Date(rawA).getTime() : NaN;
      const timeB = rawB ? new Date(rawB).getTime() : NaN;
      const safeA = Number.isNaN(timeA) ? Number.MAX_SAFE_INTEGER : timeA;
      const safeB = Number.isNaN(timeB) ? Number.MAX_SAFE_INTEGER : timeB;
      if (safeA !== safeB) return safeA - safeB;
      const createdA = new Date(a.createdAt || 0).getTime() || 0;
      const createdB = new Date(b.createdAt || 0).getTime() || 0;
      return createdA - createdB;
    });
    return upcomings.slice(0, 10);
  }, [examPapers, liveTick]);

  useEffect(() => {
    if (liveExamsList.length <= 1 || isLivePaused) return;
    const interval = setInterval(() => {
      setIsLiveTransitioning(true);
      setActiveLiveExamIndex((prev) => prev + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, [liveExamsList.length, isLivePaused, liveAutoPlayKey]);

  const scheduleLiveAutoResume = useCallback(() => {
    clearLiveResumeTimer();
    if (liveExamsList.length <= 1) {
      setIsLivePaused(false);
      return;
    }
    setIsLivePaused(true);
    liveResumeTimeoutRef.current = setTimeout(() => {
      liveResumeTimeoutRef.current = null;
      setIsLiveTransitioning(true);
      setActiveLiveExamIndex((prev) => (prev >= liveExamsList.length ? 1 : prev + 1));
      setIsLivePaused(false);
      setLiveAutoPlayKey((prev) => prev + 1);
    }, 5000);
  }, [clearLiveResumeTimer, liveExamsList.length]);

  useEffect(() => {
    return () => {
      clearLiveResumeTimer();
    };
  }, [clearLiveResumeTimer]);

  const handleNextLiveCard = useCallback(
    (delayResume = false) => {
      if (liveExamsList.length <= 1) return;
      setIsLiveTransitioning(true);
      setActiveLiveExamIndex((prev) => (prev >= liveExamsList.length ? 1 : prev + 1));
      if (delayResume) {
        scheduleLiveAutoResume();
      } else {
        resetLiveAutoPlay();
      }
    },
    [liveExamsList.length, resetLiveAutoPlay, scheduleLiveAutoResume]
  );

  const handlePrevLiveCard = useCallback(
    (delayResume = false) => {
      if (liveExamsList.length <= 1) return;
      setIsLiveTransitioning(true);
      setActiveLiveExamIndex((prev) => {
        if (prev <= 0) {
          return liveExamsList.length - 1;
        }
        if (prev >= liveExamsList.length) {
          return liveExamsList.length - 1;
        }
        return prev - 1;
      });
      if (delayResume) {
        scheduleLiveAutoResume();
      } else {
        resetLiveAutoPlay();
      }
    },
    [liveExamsList.length, resetLiveAutoPlay, scheduleLiveAutoResume]
  );

  const handleLiveTouchStart = (e: React.TouchEvent) => {
    clearLiveResumeTimer();
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
    isHorizontalLiveSwipeRef.current = null;
    didLiveSwipeRef.current = false;
    setLiveDragOffsetPx(0);
    setIsLivePaused(true);
  };

  const handleLiveTouchMove = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const dx = e.touches[0].clientX - touchStartXRef.current;
    const dy = e.touches[0].clientY - touchStartYRef.current;

    if (isHorizontalLiveSwipeRef.current === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      isHorizontalLiveSwipeRef.current = Math.abs(dx) > Math.abs(dy);
    }

    if (isHorizontalLiveSwipeRef.current) {
      clearLiveResumeTimer();
      setIsLivePaused(true);
      didLiveSwipeRef.current = Math.abs(dx) > 12;
      setLiveDragOffsetPx(dx);
    }
  };

  const handleLiveTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    const wasHorizontal = isHorizontalLiveSwipeRef.current !== false;
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    isHorizontalLiveSwipeRef.current = null;
    setLiveDragOffsetPx(0);

    if (startX === null) {
      scheduleLiveAutoResume();
      return;
    }

    const touchEndX = e.changedTouches[0]?.clientX ?? startX;
    const diff = startX - touchEndX;

    if (wasHorizontal && Math.abs(diff) > 30) {
      didLiveSwipeRef.current = true;
      if (diff > 0) {
        handleNextLiveCard(true);
      } else {
        handlePrevLiveCard(true);
      }
    } else {
      scheduleLiveAutoResume();
    }
  };

  const handleLiveTouchCancel = () => {
    touchStartXRef.current = null;
    touchStartYRef.current = null;
    isHorizontalLiveSwipeRef.current = null;
    setLiveDragOffsetPx(0);
    scheduleLiveAutoResume();
  };

  const handleLiveMouseDown = (e: React.MouseEvent) => {
    clearLiveResumeTimer();
    mouseStartXRef.current = e.clientX;
    didLiveSwipeRef.current = false;
    setLiveDragOffsetPx(0);
    setIsLivePaused(true);
  };

  const handleLiveMouseMove = (e: React.MouseEvent) => {
    if (mouseStartXRef.current === null) return;
    const dx = e.clientX - mouseStartXRef.current;
    if (Math.abs(dx) > 6) {
      clearLiveResumeTimer();
      setIsLivePaused(true);
      didLiveSwipeRef.current = Math.abs(dx) > 12;
      setLiveDragOffsetPx(dx);
    }
  };

  const handleLiveMouseUp = (e: React.MouseEvent) => {
    const startX = mouseStartXRef.current;
    mouseStartXRef.current = null;
    setLiveDragOffsetPx(0);

    if (startX === null) {
      scheduleLiveAutoResume();
      return;
    }

    const diff = startX - e.clientX;

    if (Math.abs(diff) > 30) {
      didLiveSwipeRef.current = true;
      if (diff > 0) {
        handleNextLiveCard(true);
      } else {
        handlePrevLiveCard(true);
      }
    } else {
      scheduleLiveAutoResume();
    }
  };

  useEffect(() => {
    if (liveExamsList.length <= 1) return;
    if (activeLiveExamIndex === liveExamsList.length) {
      const timer = setTimeout(() => {
        setIsLiveTransitioning(false);
        setActiveLiveExamIndex(0);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [activeLiveExamIndex, liveExamsList.length]);

  return {
    activeLiveExamIndex,
    isLiveTransitioning,
    selectedLiveExamModal,
    setSelectedLiveExamModal,
    liveTick,
    setIsLivePaused,
    liveDragOffsetPx,
    setLiveDragOffsetPx,
    mouseStartXRef,
    didLiveSwipeRef,
    clearLiveResumeTimer,
    scheduleLiveAutoResume,
    liveExamsList,
    upcomingExamsList,
    handleLiveTouchStart,
    handleLiveTouchMove,
    handleLiveTouchEnd,
    handleLiveTouchCancel,
    handleLiveMouseDown,
    handleLiveMouseMove,
    handleLiveMouseUp,
  };
}
