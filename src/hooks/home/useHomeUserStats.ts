"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  EMPTY_USER_STATS,
  type UserQuestionStats,
  type UserQuestionStatsDelta,
  addUserStatsDelta,
  buildUserStatsKey,
  fetchServerUserStats,
  getLocalUserStats,
  incrementServerUserStats,
  mergeUserStatsMax,
  saveLocalUserStats,
} from "@/src/lib/user_stats";
import type { HomeScreenId } from "./homeUtils";

interface UseHomeUserStatsParams {
  activeStatsEmail: string;
  activeStatsUserId: string;
  currentScreen: HomeScreenId;
}

export function useHomeUserStats({
  activeStatsEmail,
  activeStatsUserId,
  currentScreen,
}: UseHomeUserStatsParams) {
  const [userQuestionStats, setUserQuestionStats] = useState<UserQuestionStats>(EMPTY_USER_STATS);
  const userStatsKeyRef = useRef<string>("guest");

  const recordQuestionStats = useCallback((delta: UserQuestionStatsDelta) => {
    const key = userStatsKeyRef.current || "guest";
    setUserQuestionStats((prev) => {
      const next = addUserStatsDelta(prev, delta);
      saveLocalUserStats(key, next);
      return next;
    });
    if (key !== "guest") {
      incrementServerUserStats(key, delta).then((serverStats) => {
        if (!serverStats || userStatsKeyRef.current !== key) return;
        setUserQuestionStats((prev) => {
          const merged = mergeUserStatsMax(prev, serverStats);
          saveLocalUserStats(key, merged);
          return merged;
        });
      });
    }
  }, []);

  useEffect(() => {
    const key = buildUserStatsKey({
      email: activeStatsEmail,
      userId: activeStatsUserId,
    });
    userStatsKeyRef.current = key;
    const local = getLocalUserStats(key);
    setUserQuestionStats(local);

    if (key === "guest") return;
    let cancelled = false;
    fetchServerUserStats(key).then((serverStats) => {
      if (cancelled || !serverStats || userStatsKeyRef.current !== key) return;
      setUserQuestionStats((prev) => {
        const merged = mergeUserStatsMax(prev, serverStats);
        saveLocalUserStats(key, merged);
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [activeStatsEmail, activeStatsUserId]);

  useEffect(() => {
    if (currentScreen !== "profile") return;
    const key = userStatsKeyRef.current;
    if (!key || key === "guest") return;
    let cancelled = false;
    fetchServerUserStats(key).then((serverStats) => {
      if (cancelled || !serverStats || userStatsKeyRef.current !== key) return;
      setUserQuestionStats((prev) => {
        const merged = mergeUserStatsMax(prev, serverStats);
        saveLocalUserStats(key, merged);
        return merged;
      });
    });
    return () => {
      cancelled = true;
    };
  }, [currentScreen]);

  return {
    userQuestionStats,
    recordQuestionStats,
  };
}
