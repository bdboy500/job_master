"use client";

import React from "react";
import {
  Sparkles,
  Plus,
  Trash2,
  Eye,
  ArrowRight,
  Check,
  Sliders,
  Compass,
  BookOpen,
  Smartphone,
  ShieldCheck,
  ExternalLink,
  Copy,
} from "lucide-react";
import { AppSettings, DEFAULT_POPUP_CONFIG } from "@/src/lib/app_settings";

interface AdminSwitchesTabProps {
  appSettings: AppSettings;
  setAppSettings: (settings: AppSettings) => void;
  saveAppSettingsToDb: (settings: AppSettings) => Promise<boolean>;
  triggerNotification: (type: "success" | "error", message: string) => void;
  requestDeleteConfirmation: (params: {
    title: string;
    itemName: string;
    message: string;
    onConfirm: () => void;
  }) => void;
  assetLinksPkgInput: string;
  setAssetLinksPkgInput: (val: string) => void;
  assetLinksShaInput: string;
  setAssetLinksShaInput: (val: string) => void;
  savingAssetLinks: boolean;
  setSavingAssetLinks: (val: boolean) => void;
  assetLinksSaveMsg: string;
  setAssetLinksSaveMsg: (val: string) => void;
}

export default function AdminSwitchesTab({
  appSettings,
  setAppSettings,
  saveAppSettingsToDb,
  triggerNotification,
  requestDeleteConfirmation,
  assetLinksPkgInput,
  setAssetLinksPkgInput,
  assetLinksShaInput,
  setAssetLinksShaInput,
  savingAssetLinks,
  setSavingAssetLinks,
  assetLinksSaveMsg,
  setAssetLinksSaveMsg,
}: AdminSwitchesTabProps) {
  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* POPUP NOTIFICATION CONTROLLER */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#129AE8] flex items-center justify-center font-black">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="font-black text-base sm:text-lg text-slate-800 tracking-tight">
                সহজ পপ-আপ নোটিফিকেশন ম্যানেজার ও অফার ব্যানার (Popup Notification Manager)
              </h3>
            </div>
            <p className="text-xs font-semibold text-slate-500">
              অ্যাপে ইউজার প্রবেশের সাথে সাথে আকর্ষণীয় পপ-আপ মেসেজ বা স্পেশাল অফার ডিসপ্লে করুন। যেকোনো সময় অন/অফ ও এডিট করা যাবে।
            </p>
          </div>

          {/* Master Toggle Switch */}
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/80 px-4 py-2 rounded-2xl shrink-0">
            <span className="text-xs font-black text-slate-700">
              {appSettings.popupNotification?.enabled !== false ? "পপ-আপ চালু আছে" : "পপ-আপ বন্ধ আছে"}
            </span>
            <button
              type="button"
              onClick={async () => {
                const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                const newEnabled = !(current.enabled !== false);
                const updated: AppSettings = {
                  ...appSettings,
                  popupNotification: {
                    ...current,
                    enabled: newEnabled,
                  },
                };
                setAppSettings(updated);
                const ok = await saveAppSettingsToDb(updated);
                if (ok) {
                  triggerNotification(
                    "success",
                    newEnabled
                      ? "পপ-আপ নোটিফিকেশন চালু করা হয়েছে!"
                      : "পপ-আপ নোটিফিকেশন সফলভাবে বন্ধ করা হয়েছে এবং মেইন সাইটে আর দেখাবে না।"
                  );
                } else {
                  triggerNotification("error", "সেটিংস আপডেট করতে সমস্যা হয়েছে।");
                }
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                appSettings.popupNotification?.enabled !== false ? "bg-[#129AE8]" : "bg-slate-300"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                  appSettings.popupNotification?.enabled !== false ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Main Config Form & Live Preview Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Input Controls (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Frequency Setting */}
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                প্রদর্শনের সময়সীমা ও ফ্রিকোয়েন্সি (Display Frequency)
              </label>
              <select
                value={appSettings.popupNotification?.showFrequency || "once_a_day"}
                onChange={(e) => {
                  const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                  setAppSettings({
                    ...appSettings,
                    popupNotification: {
                      ...current,
                      showFrequency: e.target.value as any,
                    },
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="once_a_day">প্রতিদিন ১ বার দেখাবে (Once a Day - Recommended)</option>
                <option value="once_per_session">প্রতি সেশনে ১ বার (Once per browser session)</option>
                <option value="every_visit">প্রত্যেকবার পেজ লোড হলে (Every Visit)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Badge Text */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  টপ ব্যাজ টেক্সট (Badge Text)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: বিশেষ শিক্ষার্থী অফার"
                  value={appSettings.popupNotification?.badgeText || ""}
                  onChange={(e) => {
                    const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                    setAppSettings({
                      ...appSettings,
                      popupNotification: { ...current, badgeText: e.target.value },
                    });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>

              {/* Highlighted Slogan Text */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  হাইলাইট করা টেক্সট (Orange Highlight)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: সম্পূর্ণ ফ্রিতে!"
                  value={appSettings.popupNotification?.highlightText || ""}
                  onChange={(e) => {
                    const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                    setAppSettings({
                      ...appSettings,
                      popupNotification: { ...current, highlightText: e.target.value },
                    });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Popup Title */}
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                প্রধান শিরোনাম (Popup Title)
              </label>
              <input
                type="text"
                placeholder="যেমন: প্রথমবার প্রস্তুতি শুরু করুন"
                value={appSettings.popupNotification?.title || ""}
                onChange={(e) => {
                  const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                  setAppSettings({
                    ...appSettings,
                    popupNotification: { ...current, title: e.target.value },
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
              />
            </div>

            {/* Optional Image Banner URL */}
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                ব্যানার ইমেজ লিংক (Optional Image URL)
              </label>
              <input
                type="url"
                placeholder="https://... (ইমেজের সরাসরি লিংক দিলে উপরে ছবি শো করবে)"
                value={appSettings.popupNotification?.bannerImageUrl || ""}
                onChange={(e) => {
                  const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                  setAppSettings({
                    ...appSettings,
                    popupNotification: { ...current, bannerImageUrl: e.target.value },
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none font-mono"
              />
            </div>

            {/* Message / Description */}
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                বিস্তারিত মেসেজ / বর্ণনা (Description)
              </label>
              <textarea
                rows={2}
                placeholder="পপ-আপের মূল বার্তা লিখুন..."
                value={appSettings.popupNotification?.message || ""}
                onChange={(e) => {
                  const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                  setAppSettings({
                    ...appSettings,
                    popupNotification: { ...current, message: e.target.value },
                  });
                }}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2 text-xs font-medium text-slate-800 focus:outline-none"
              />
            </div>

            {/* Feature Points Manager */}
            <div className="space-y-2 bg-slate-50/70 p-3.5 rounded-2xl border border-slate-200/80">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-extrabold text-slate-700 uppercase">
                  ফিচার পয়েন্ট / বুলেট লিস্ট (Bullet Points)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                    const pts = [...(current.points || [])];
                    pts.push("নতুন অফার সুবিধা");
                    setAppSettings({
                      ...appSettings,
                      popupNotification: { ...current, points: pts },
                    });
                  }}
                  className="text-[10px] font-black bg-blue-100 text-[#129AE8] hover:bg-blue-200 px-2.5 py-1 rounded-lg cursor-pointer transition-all flex items-center gap-1"
                >
                  <Plus className="w-3 h-3 stroke-[3]" />
                  <span>পয়েন্ট যোগ করুন</span>
                </button>
              </div>

              <div className="space-y-2 max-h-36 overflow-y-auto">
                {(appSettings.popupNotification?.points || []).map((pt, pIdx) => (
                  <div key={pIdx} className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] shrink-0 font-bold">
                      ✓
                    </span>
                    <input
                      type="text"
                      value={pt}
                      onChange={(e) => {
                        const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                        const pts = [...(current.points || [])];
                        pts[pIdx] = e.target.value;
                        setAppSettings({
                          ...appSettings,
                          popupNotification: { ...current, points: pts },
                        });
                      }}
                      className="flex-1 bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        requestDeleteConfirmation({
                          title: "পয়েন্ট ডিলেট সতর্কবার্তা",
                          itemName: pt || `পয়েন্ট #${pIdx + 1}`,
                          message: `আপনি কি নিশ্চিত যে "${pt || `পয়েন্ট #${pIdx + 1}`}" পয়েন্টটি মুছে ফেলতে চান?`,
                          onConfirm: () => {
                            const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                            const pts = (current.points || []).filter((_, i) => i !== pIdx);
                            setAppSettings({
                              ...appSettings,
                              popupNotification: { ...current, points: pts },
                            });
                          },
                        });
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="পয়েন্ট ডিলেট করুন"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons Configuration */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  মূল বাটন টেক্সট (Primary CTA)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: এখনই পরীক্ষা দিন"
                  value={appSettings.popupNotification?.buttonText || ""}
                  onChange={(e) => {
                    const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                    setAppSettings({
                      ...appSettings,
                      popupNotification: { ...current, buttonText: e.target.value },
                    });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  বাটন ক্লিক করলে কোথায় যাবে?
                </label>
                <select
                  value={appSettings.popupNotification?.buttonActionValue || "all-live-exams"}
                  onChange={(e) => {
                    const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                    setAppSettings({
                      ...appSettings,
                      popupNotification: {
                        ...current,
                        buttonActionType: "screen",
                        buttonActionValue: e.target.value,
                      },
                    });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="all-live-exams">লাইভ এক্সাম পেজ (Live Exams)</option>
                  <option value="all-courses">সকল কোর্স পেজ (All Courses)</option>
                  <option value="packages">প্যাকেজ সাবস্ক্রিপশন (Packages)</option>
                  <option value="leaderboard">লিডারবোর্ড পেজ (Leaderboard)</option>
                  <option value="question-bank">প্রশ্ন ব্যাংক (Question Bank)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                  বাতিল বাটন (Close/Cancel)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: পরে দেখব"
                  value={appSettings.popupNotification?.cancelButtonText || ""}
                  onChange={(e) => {
                    const current = appSettings.popupNotification || DEFAULT_POPUP_CONFIG;
                    setAppSettings({
                      ...appSettings,
                      popupNotification: { ...current, cancelButtonText: e.target.value },
                    });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Right: Live Visual Preview Card (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <span className="text-xs font-black text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-[#129AE8]" />
                <span>লাইভ প্রিভিউ (Real-Time Preview)</span>
              </span>
              <span className="text-[10px] font-bold text-slate-400">
                {appSettings.popupNotification?.enabled !== false ? "ইউজাররা এটি দেখতে পাবে" : "বর্তমানে বন্ধ আছে"}
              </span>
            </div>

            {/* Pop-up Simulation Box */}
            <div className="relative bg-gradient-to-b from-slate-900/90 to-slate-900/95 backdrop-blur-md p-4 rounded-3xl border border-slate-700 shadow-2xl text-left">
              <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xl space-y-3 relative overflow-hidden">
                {/* Top decorative gradient accent */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-blue-600 to-rose-500" />

                {/* Badge */}
                <div className="inline-flex items-center gap-1.5 bg-blue-100 text-[#129AE8] px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide">
                  <Sparkles className="w-3 h-3 text-amber-500 fill-amber-400" />
                  <span>{appSettings.popupNotification?.badgeText || "বিশেষ শিক্ষার্থী অফার"}</span>
                </div>

                {/* Title */}
                <h4 className="text-sm sm:text-base font-black text-slate-900 leading-snug">
                  {appSettings.popupNotification?.title || "প্রথমবার প্রস্তুতি শুরু করুন"}{" "}
                  <span className="text-[#129AE8]">
                    {appSettings.popupNotification?.highlightText || "সম্পূর্ণ ফ্রিতে!"}
                  </span>
                </h4>

                {/* Description */}
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                  {appSettings.popupNotification?.message ||
                    "বিসিএস, প্রাইমারি ও ব্যাংক পরীক্ষার লাইভ মডেল টেস্ট, ব্যাখ্যাসহ বিগত সালের প্রশ্ন ও ডেইলি রুটিন প্র্যাকটিস করুন যেকোনো সময়।"}
                </p>

                {/* Bullet Points */}
                <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {(appSettings.popupNotification?.points || []).map((pt, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[11px] font-bold text-slate-700">
                      <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] shrink-0">
                        ✓
                      </span>
                      <span className="truncate">{pt}</span>
                    </div>
                  ))}
                </div>

                {/* Simulated Buttons */}
                <div className="space-y-1.5 pt-1">
                  <button
                    type="button"
                    className="w-full py-2.5 bg-gradient-to-r from-[#0E82C6] to-[#129AE8] text-white text-xs font-black rounded-xl shadow-md flex items-center justify-center gap-1.5 cursor-default"
                  >
                    <span>{appSettings.popupNotification?.buttonText || "এখনই পরীক্ষা দিন"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    className="w-full py-1.5 text-slate-400 hover:text-slate-600 text-[11px] font-bold text-center cursor-default"
                  >
                    {appSettings.popupNotification?.cancelButtonText || "পরে দেখব"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save Popup Settings Button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={async () => {
              const success = await saveAppSettingsToDb(appSettings);
              if (success) {
                triggerNotification("success", "পপ-আপ নোটিফিকেশন কনফিগারেশন সফলভাবে সেভ ও সার্ভারে আপডেট হয়েছে!");
              } else {
                triggerNotification("error", "সেটিংস সেভ করতে সমস্যা হয়েছে।");
              }
            }}
            className="bg-[#129AE8] hover:bg-blue-700 text-white font-black px-6 py-3 rounded-2xl text-xs sm:text-sm shadow-md shadow-blue-600/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>পপ-আপ সেটিংস সেভ করুন (Save Popup Settings)</span>
          </button>
        </div>
      </div>

      {/* GRID DISPLAY LIMITS & SWITCHES */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6">
        <div>
          <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#129AE8]" />
            <span>হোম স্ক্রিন গ্রিড ডিসপ্লে কন্ট্রোল ও সেটিংস (Control Switches)</span>
          </h3>
          <p className="text-xs font-medium text-slate-500 mt-1">
            এখানে আপনি হোম স্ক্রিনে বিষয় ও কোর্স কয়টি প্রদর্শিত হবে তা ১ থেকে ১২ টি পর্যন্ত নিমিষেই পরিবর্তন করতে পারবেন।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Our Course Section Settings */}
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#129AE8]" />
                <span>১. আওয়ার কোর্স (Our Courses)</span>
              </h4>
              <span className="text-xs font-black bg-blue-100 text-[#129AE8] px-2.5 py-1 rounded-full">
                {appSettings.ourCoursesHomeLimit || 5} টি কোর্স
              </span>
            </div>

            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              ইউজার হোম স্ক্রিনের &quot;Our Courses&quot; গ্রিডে কয়টি সাবজেক্ট/কোর্স শো করবে সিলেক্ট করুন (১ - ১২ টি):
            </p>

            <div className="grid grid-cols-6 gap-2 pt-1">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    const newSettings = { ...appSettings, ourCoursesHomeLimit: num };
                    setAppSettings(newSettings);
                    saveAppSettingsToDb(newSettings);
                  }}
                  className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    appSettings.ourCoursesHomeLimit === num
                      ? "bg-[#129AE8] text-white shadow-sm shadow-blue-600/20 scale-105"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-blue-50 hover:border-blue-300"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            <p className="text-[11px] font-bold text-slate-400 bg-white p-2.5 rounded-xl border border-slate-100">
              {"\uD83D\uDCA1"} তথ্য: বর্তমানে হোমে {appSettings.ourCoursesHomeLimit || 5} টি কোর্স কার্ড
              {appSettings.showAllCoursesCard !== false ? " + ১ টি কমলা রঙের 'সকল কোর্স দেখুন' কার্ড" : ""} প্রদর্শিত হবে।
            </p>
          </div>

          {/* Preparation Hub Section Settings */}
          <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#129AE8]" />
                <span>২. প্রেপারেশন হাব (Preparation Hub)</span>
              </h4>
              <span className="text-xs font-black bg-blue-100 text-[#129AE8] px-2.5 py-1 rounded-full">
                {appSettings.prepHubHomeLimit || 4} টি বিষয়
              </span>
            </div>

            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              ইউজার হোম স্ক্রিনের &quot;Preparation Hub&quot; গ্রিডে কয়টি বিষয় শো করবে সিলেক্ট করুন (১ - ১২ টি):
            </p>

            <div className="grid grid-cols-6 gap-2 pt-1">
              {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => {
                    const newSettings = { ...appSettings, prepHubHomeLimit: num };
                    setAppSettings(newSettings);
                    saveAppSettingsToDb(newSettings);
                  }}
                  className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    appSettings.prepHubHomeLimit === num
                      ? "bg-[#129AE8] text-white shadow-sm shadow-blue-600/20 scale-105"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-blue-50 hover:border-blue-300"
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            <p className="text-[11px] font-bold text-slate-400 bg-white p-2.5 rounded-xl border border-slate-100">
              {"\uD83D\uDCA1"} তথ্য: বর্তমানে হোমে {appSettings.prepHubHomeLimit || 4} টি সাবজেক্ট কার্ড প্রদর্শিত হবে।
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={async () => {
              const success = await saveAppSettingsToDb(appSettings);
              if (success) {
                triggerNotification("success", "হোম স্ক্রিন গ্রিড ডিসপ্লে সেটিংস সফলভাবে সেভ করা হয়েছে!");
              } else {
                triggerNotification("error", "সেটিংস সেভ করতে সমস্যা হয়েছে।");
              }
            }}
            className="bg-[#129AE8] hover:bg-blue-700 text-white font-black px-6 py-3 rounded-2xl text-xs sm:text-sm shadow-md shadow-blue-600/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>সেটিংস সেভ করুন (Save Settings)</span>
          </button>
        </div>
      </div>

      {/* MOBILE APK & PWA SETTINGS */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-extrabold text-base text-slate-800 flex items-center gap-2">
              <Smartphone className="w-5 h-5 text-[#0056b3]" />
              <span>মোবাইল অ্যাপ ও ব্রাউজার ইনস্টল স্ট্যাটাস (Android Kotlin & PWA Status)</span>
            </h3>
            <p className="text-xs font-medium text-slate-500 mt-1">
              Job Master এখন Android Studio-তে Kotlin দিয়ে Native WebView App হিসেবে সরাসরি চালিত। সাধারণ মোবাইল ব্রাউজার ভিজিটরদের জন্য মিনিমাল PWA Install সক্রিয় রয়েছে।
            </p>
          </div>
          <span className="text-[10px] font-black px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-full shrink-0">
            Native Kotlin & PWA Active
          </span>
        </div>

        <div className="bg-slate-50/70 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1">
              <span className="text-[11px] font-extrabold text-slate-700 block">
                ১. Android Studio (Kotlin Native WebView App)
              </span>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                আপনার অ্যান্ড্রয়েড অ্যাপটি সরাসরি নেটিভ ওয়েবভিউতে নির্বিঘ্নে লাইভ চলছে। অপ্রয়োজনীয় TWA ও PWABuilder কোড সম্পূর্ণ ক্লিন করা হয়েছে।
              </p>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200/80 space-y-1">
              <span className="text-[11px] font-extrabold text-slate-700 block">
                ২. ব্রাউজার PWA Install Prompt
              </span>
              <p className="text-[11px] text-slate-500 leading-relaxed font-medium">
                Chrome, Edge বা Safari দিয়ে ভিজিট করলে স্বয়ংক্রিয়ভাবে &quot;Install Job Master App&quot; বোতাম শো করবে যাতে ব্যবহারকারীরা মোবাইলের হোম স্ক্রিনে যুক্ত করতে পারেন।
              </p>
            </div>
          </div>

          <div className="bg-blue-50/70 border border-blue-200/80 rounded-xl p-3 text-[11px] text-blue-900 font-medium leading-relaxed">
            💡 <strong>সুবিধা:</strong> অ্যাপের নাম (Job Master), থিম কালার (#0056b3), এবং ৫১২x৫১২ ও ১৯২x১৯২ সাইজের Maskable Icon সেট করা আছে। Kotlin WebView এপে ওয়েবসাইটটি কোনো প্রকার অতিরিক্ত স্ক্রিপ্ট বা বিলম্ব ছাড়াই ফাস্ট স্পিডে লোড হবে।
          </div>
        </div>

        {/* Android App Links & Smart Deep Link (Open App or Play Store) Settings */}
        <div className="bg-blue-50/50 border border-blue-200/80 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#129AE8]" />
                <span>Android App Links ও Smart Play Store Fallback</span>
              </h4>
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                শেয়ার করা লিংকে ক্লিক করলে অ্যাপ ইনস্টল থাকলে সরাসরি অ্যাপ খুলবে, আর অ্যাপ না থাকলে Play Store-এ নিয়ে যাবে।
              </p>
            </div>
            <a
              href="/.well-known/assetlinks.json"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#129AE8] bg-white border border-blue-200 px-3 py-1.5 rounded-xl hover:bg-blue-50 transition-colors shrink-0 self-start"
            >
              <span>assetlinks.json দেখুন</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-slate-700 block">
                Android Package Name
              </label>
              <input
                type="text"
                value={assetLinksPkgInput}
                onChange={(e) => setAssetLinksPkgInput(e.target.value)}
                placeholder="com.bd.jobmaster.app"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-extrabold text-slate-700 block">
                Smart App Link (শেয়ার/ক্যাম্পেইন লিংক)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value="https://jobmaster.com.bd/open"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText("https://jobmaster.com.bd/open");
                    setAssetLinksSaveMsg("স্মার্ট লিংক কপি হয়েছে!");
                    setTimeout(() => setAssetLinksSaveMsg(""), 2500);
                  }}
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#129AE8] text-xs font-extrabold text-slate-700 hover:text-[#129AE8] flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>কপি</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-extrabold text-slate-700 block">
              SHA-256 Certificate Fingerprints (Google Play Console → App Signing থেকে কপি করে দিন)
            </label>
            <textarea
              rows={3}
              value={assetLinksShaInput}
              onChange={(e) => setAssetLinksShaInput(e.target.value)}
              placeholder="AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:border-[#129AE8]"
            />
          </div>

          <div className="flex items-center justify-between gap-3 flex-wrap">
            <button
              type="button"
              disabled={savingAssetLinks}
              onClick={async () => {
                setSavingAssetLinks(true);
                setAssetLinksSaveMsg("");
                const fps = assetLinksShaInput
                  .split(/[\n,;]+/)
                  .map((s) => s.trim().toUpperCase())
                  .filter(Boolean);
                const nextSettings: AppSettings = {
                  ...appSettings,
                  pwaAssetLinks: {
                    packageName: assetLinksPkgInput.trim() || "com.bd.jobmaster.app",
                    sha256Fingerprints: fps,
                  },
                };
                setAppSettings(nextSettings);
                const ok = await saveAppSettingsToDb(nextSettings);
                setSavingAssetLinks(false);
                setAssetLinksSaveMsg(
                  ok ? "App Links সেটিংস সেভ হয়েছে!" : "সেভ করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।"
                );
                setTimeout(() => setAssetLinksSaveMsg(""), 3500);
              }}
              className="px-4 py-2 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs font-black shadow-sm active:scale-95 transition-all cursor-pointer disabled:opacity-60"
            >
              {savingAssetLinks ? "সেভ হচ্ছে..." : "App Links সেভ করুন"}
            </button>

            {assetLinksSaveMsg && (
              <span className="text-xs font-extrabold text-emerald-700 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>{assetLinksSaveMsg}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
