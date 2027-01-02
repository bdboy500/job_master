"use client";

import { useCallback, useState } from "react";
import type { AdminOffer, AdminUser } from "@/src/components/admin/admin_helpers";
import {
  AppSettings,
  DEFAULT_APP_SETTINGS,
  getCachedAppSettings,
} from "@/src/lib/app_settings";
import { deleteUserProfileFromDb, updateUserStatusInDb } from "@/src/lib/user_profiles";

interface UseAdminUsersAndSettingsParams {
  triggerNotification: (type: "success" | "error", message: string) => void;
  requestDeleteConfirmation: (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => void;
}

const INITIAL_DEMO_USERS: AdminUser[] = [
  {
    id: "u-101",
    email: "hassan.bcs@gmail.com",
    full_name: "হসান মাহমুদ",
    phone_number: "01711223344",
    student_id: "JM-884201",
    role: "Student",
    status: "Active",
  },
  {
    id: "u-102",
    email: "tasnim_sheikh@yahoo.com",
    full_name: "তাসনিম শেখ",
    phone_number: "01822334455",
    student_id: "JM-884202",
    role: "Student",
    status: "Active",
  },
  {
    id: "u-103",
    email: "kamrul.dev@outlook.com",
    full_name: "কামরুল ইসলাম",
    phone_number: "01933445566",
    student_id: "JM-884203",
    role: "Moderator",
    status: "Active",
  },
  {
    id: "u-104",
    email: "spambot99@gmail.com",
    full_name: "স্প্যাম ব্যবহারকারী",
    phone_number: "01544556677",
    student_id: "JM-884204",
    role: "Student",
    status: "Banned",
  },
  {
    id: "u-105",
    email: "rahima_begum@gmail.com",
    full_name: "রাহিমা বেগম",
    phone_number: "01655667788",
    student_id: "JM-884205",
    role: "Student",
    status: "Active",
  },
];

const INITIAL_OFFERS: AdminOffer[] = [
  {
    id: "o-1",
    title: "🔥 বিসিএস স্পেশাল মাস্টারক্লাস - ৫০% ছাড়!",
    description:
      "কুপন কোড BCS50 ব্যবহার করে আজই এনরোল করুন অর্ধেকেরও কম মূল্যে। অফারটি সীমিত সময়ের জন্য প্রযোজ্য।",
    active: true,
  },
  {
    id: "o-2",
    title: "🚀 ফ্রি মেগা মক টেস্ট সপ্তাহ",
    description:
      "সকল শিক্ষার্থীদের জন্য এই সপ্তাহের সবকয়টি স্পেশাল মডেল টেস্ট সম্পূর্ণ ফ্রি! এখনই প্র্যাকটিস শুরু করুন।",
    active: true,
  },
  {
    id: "o-3",
    title: "📚 রেলওয়ে স্পেশাল স্পিড প্যাক বোনাস",
    description:
      "রেলওয়ে রিক্রুটমেন্ট ইউনিভার্সাল প্যাকে অতিরিক্ত ২০টি স্পিড টেস্ট সেট একদম ফ্রিতে যোগ করা হয়েছে।",
    active: false,
  },
];

export function useAdminUsersAndSettings({
  triggerNotification,
  requestDeleteConfirmation,
}: UseAdminUsersAndSettingsParams) {
  // Users state
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_DEMO_USERS);
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userVisibleLimit, setUserVisibleLimit] = useState<number>(10);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [usersLoaded, setUsersLoaded] = useState<boolean>(false);

  // Offers state
  const [offers, setOffers] = useState<AdminOffer[]>(INITIAL_OFFERS);

  // App Settings State (Grid Display Limits & PWA Asset Links)
  const [appSettings, setAppSettings] = useState<AppSettings>(() => getCachedAppSettings());
  const [assetLinksPkgInput, setAssetLinksPkgInput] = useState<string>(
    () =>
      getCachedAppSettings().pwaAssetLinks?.packageName ||
      DEFAULT_APP_SETTINGS.pwaAssetLinks?.packageName ||
      "com.bd.jobmaster.app"
  );
  const [assetLinksShaInput, setAssetLinksShaInput] = useState<string>(() =>
    (
      (getCachedAppSettings().pwaAssetLinks?.sha256Fingerprints?.length
        ? getCachedAppSettings().pwaAssetLinks?.sha256Fingerprints
        : DEFAULT_APP_SETTINGS.pwaAssetLinks?.sha256Fingerprints) || []
    ).join("\n")
  );
  const [savingAssetLinks, setSavingAssetLinks] = useState<boolean>(false);
  const [assetLinksSaveMsg, setAssetLinksSaveMsg] = useState<string>("");

  const syncAppSettings = useCallback((s: AppSettings | null | undefined) => {
    if (!s) return;
    setAppSettings(s);
    setAssetLinksPkgInput(
      s.pwaAssetLinks?.packageName ||
        DEFAULT_APP_SETTINGS.pwaAssetLinks?.packageName ||
        "com.bd.jobmaster.app"
    );
    const fps = s.pwaAssetLinks?.sha256Fingerprints?.length
      ? s.pwaAssetLinks.sha256Fingerprints
      : DEFAULT_APP_SETTINGS.pwaAssetLinks?.sha256Fingerprints || [];
    setAssetLinksShaInput(fps.join("\n"));
  }, []);

  // Sync users and offers updates
  const saveUsers = useCallback((updatedUsers: AdminUser[]) => {
    setUsers(updatedUsers);
    localStorage.setItem("job_master_admin_users", JSON.stringify(updatedUsers));
  }, []);

  const saveOffers = useCallback((updatedOffers: AdminOffer[]) => {
    setOffers(updatedOffers);
    localStorage.setItem("job_master_admin_offers", JSON.stringify(updatedOffers));
  }, []);

  // Handle User Status Change (Ban/Unban toggle) with Supabase DB sync
  const toggleUserStatus = useCallback(
    async (userId: string) => {
      const target = users.find((u) => u.id === userId);
      if (!target) return;
      const nextStatus = target.status === "Active" ? "Banned" : "Active";

      const updated = users.map((user) => {
        if (user.id === userId) {
          return { ...user, status: nextStatus as "Active" | "Banned" };
        }
        return user;
      });

      saveUsers(updated);
      await updateUserStatusInDb(userId, nextStatus);

      triggerNotification(
        "success",
        `ইউজার ${target.email} কে ${nextStatus === "Active" ? "সক্রিয়" : "নিষিদ্ধ"} করা হয়েছে।`
      );
    },
    [users, saveUsers, triggerNotification]
  );

  // Handle Delete User Account
  const handleDeleteUser = useCallback(
    (userId: string) => {
      const target = users.find((u) => u.id === userId);
      if (!target) return;

      requestDeleteConfirmation({
        title: "ইউজার অ্যাকাউন্ট ডিলেট সতর্কবার্তা",
        itemName: `${target.full_name || "ইউজার"} (${target.email})`,
        message: `আপনি কি নিশ্চিত যে ইউজার (${target.email}) কে স্থায়ীভাবে মুছে ফেলতে চান?`,
        onConfirm: async () => {
          const updated = users.filter((u) => u.id !== userId);
          saveUsers(updated);
          await deleteUserProfileFromDb(userId);
          triggerNotification("success", `ইউজার ${target.email} সফলভাবে মুছে ফেলা হয়েছে।`);
        },
      });
    },
    [users, saveUsers, requestDeleteConfirmation, triggerNotification]
  );

  return {
    users,
    setUsers,
    userSearchQuery,
    setUserSearchQuery,
    userVisibleLimit,
    setUserVisibleLimit,
    showSearchSuggestions,
    setShowSearchSuggestions,
    showSqlModal,
    setShowSqlModal,
    usersLoaded,
    setUsersLoaded,
    offers,
    setOffers,
    appSettings,
    setAppSettings,
    assetLinksPkgInput,
    setAssetLinksPkgInput,
    assetLinksShaInput,
    setAssetLinksShaInput,
    savingAssetLinks,
    setSavingAssetLinks,
    assetLinksSaveMsg,
    setAssetLinksSaveMsg,
    syncAppSettings,
    saveUsers,
    saveOffers,
    toggleUserStatus,
    handleDeleteUser,
  };
}
