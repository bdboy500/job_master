"use client";

import { useCallback, useEffect, useState } from "react";
import { LeaderboardUser, fetchLeaderboard } from "@/src/lib/leaderboard";
import type { AdminDashboardTab } from "@/src/components/admin/admin_helpers";

interface UseAdminLeaderboardParams {
  isAuthenticated: boolean | null;
  activeTab: AdminDashboardTab;
  triggerNotification: (type: "success" | "error", message: string) => void;
  requestDeleteConfirmation: (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => void;
}

export function useAdminLeaderboard({
  isAuthenticated,
  activeTab,
  triggerNotification,
  requestDeleteConfirmation,
}: UseAdminLeaderboardParams) {
  const [adminLeaderboardUsers, setAdminLeaderboardUsers] = useState<LeaderboardUser[]>([]);
  const [isAdminLeaderboardLoading, setIsAdminLeaderboardLoading] = useState<boolean>(false);
  const [adminLeaderboardLastSync, setAdminLeaderboardLastSync] = useState<string>("");
  const [editingLeaderboardUser, setEditingLeaderboardUser] = useState<LeaderboardUser | null>(
    null
  );
  const [editTodayScore, setEditTodayScore] = useState<number>(0);
  const [editWeekScore, setEditWeekScore] = useState<number>(0);
  const [editMonthScore, setEditMonthScore] = useState<number>(0);
  const [editAllTimeScore, setEditAllTimeScore] = useState<number>(0);
  const [editUserName, setEditUserName] = useState<string>("");
  const [leaderboardLoaded, setLeaderboardLoaded] = useState<boolean>(false);
  const [isCleaningScores, setIsCleaningScores] = useState(false);

  // Refresh Leaderboard from server (respects cache when force=false)
  const refreshAdminLeaderboard = useCallback(
    async (silent = false, force = true) => {
      setIsAdminLeaderboardLoading(true);
      try {
        const users = await fetchLeaderboard(force);
        if (users) {
          setAdminLeaderboardUsers(users);
          setLeaderboardLoaded(true);
          const nowBd = new Date().toLocaleTimeString("en-US", {
            timeZone: "Asia/Dhaka",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          });
          setAdminLeaderboardLastSync(nowBd);
          if (!silent) {
            triggerNotification(
              "success",
              "লাইভ সার্ভার থেকে কুইজ লিডারবোর্ড তথ্য সফলভাবে আপডেট করা হয়েছে।"
            );
          }
        }
      } catch (err: any) {
        console.error("Leaderboard refresh error:", err);
        if (!silent) triggerNotification("error", "লিডারবোর্ড তথ্য লোড করতে ব্যর্থ হয়েছে।");
      } finally {
        setIsAdminLeaderboardLoading(false);
      }
    },
    [triggerNotification]
  );

  // Lazy-fetch leaderboard only when opening the leaderboard tab (respecting 30s/45s cache)
  useEffect(() => {
    if (isAuthenticated && activeTab === "leaderboard") {
      refreshAdminLeaderboard(true, false);
    }
  }, [activeTab, isAuthenticated, refreshAdminLeaderboard]);

  // Handle Clean & Optimize Quiz Scores in Database (Strategies 1-4)
  const handleCleanQuizScores = useCallback(() => {
    requestDeleteConfirmation({
      title: "কুইজ স্কোর ডুপ্লিকেট ক্লিনআপ সতর্কবার্তা",
      itemName: "ডুপ্লিকেট কুইজ স্কোর রেকর্ডসমূহ",
      message:
        "আপনি কি Supabase এর কুইজ স্কোর টেবিল অপ্টিমাইজ ও অপ্রয়োজনীয় ডুপ্লিকেট রেকর্ড ক্লিন করতে চান? এতে ১ ইউজার = ১ রেকর্ড বজায় থাকবে এবং ডাটাবেজ হালকা ও দ্রুত থাকবে।",
      confirmLabel: "হ্যাঁ, ক্লিন করুন",
      onConfirm: async () => {
        setIsCleaningScores(true);
        try {
          const res = await fetch("/api/leaderboard", { method: "DELETE" });
          const data = await res.json();
          if (res.ok && data.success) {
            triggerNotification(
              "success",
              data.message || "কুইজ স্কোর ডাটাবেজ সফলভাবে ক্লিন ও অপ্টিমাইজ করা হয়েছে!"
            );
            const freshUsers = await fetchLeaderboard(true);
            setAdminLeaderboardUsers(freshUsers);
          } else {
            triggerNotification("error", data.error || "ক্লিনআপ সম্পন্ন হয়নি");
          }
        } catch (err: any) {
          triggerNotification("error", "ক্লিনআপ রিকোয়েস্ট ব্যর্থ হয়েছে: " + err.message);
        } finally {
          setIsCleaningScores(false);
        }
      },
    });
  }, [requestDeleteConfirmation, triggerNotification]);

  return {
    adminLeaderboardUsers,
    setAdminLeaderboardUsers,
    isAdminLeaderboardLoading,
    setIsAdminLeaderboardLoading,
    adminLeaderboardLastSync,
    setAdminLeaderboardLastSync,
    editingLeaderboardUser,
    setEditingLeaderboardUser,
    editTodayScore,
    setEditTodayScore,
    editWeekScore,
    setEditWeekScore,
    editMonthScore,
    setEditMonthScore,
    editAllTimeScore,
    setEditAllTimeScore,
    editUserName,
    setEditUserName,
    leaderboardLoaded,
    setLeaderboardLoaded,
    isCleaningScores,
    setIsCleaningScores,
    refreshAdminLeaderboard,
    handleCleanQuizScores,
  };
}
