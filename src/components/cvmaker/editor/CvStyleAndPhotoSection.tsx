"use client";

import React from "react";
import { Camera, ChevronDown, ChevronUp, ImageOff, SlidersHorizontal, Trash2, User } from "lucide-react";
import { type CvData, ACCENT_THEMES, hasText } from "@/src/lib/cvmaker_data";

interface CvStyleAndPhotoSectionProps {
  isOpen: boolean;
  showPhoto: boolean;
  photoDataUrl: string;
  language: "en" | "bn";
  template: CvData["template"];
  accentColor: string;
  toggleSection: (key: string) => void;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  applyLanguageChange: (prev: CvData, nextLang: "en" | "bn") => CvData;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  playClick?: () => void;
}

const CvStyleAndPhotoSection = React.memo(function CvStyleAndPhotoSection({
  isOpen,
  showPhoto,
  photoDataUrl,
  language,
  template,
  accentColor,
  toggleSection,
  setCv,
  applyLanguageChange,
  fileInputRef,
  handlePhotoUpload,
  playClick,
}: CvStyleAndPhotoSectionProps) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-2xs">
      <button
        type="button"
        onClick={() => toggleSection("photo")}
        className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50/70 hover:bg-slate-50 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#129AE8] flex items-center justify-center">
            <Camera className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h3 className="text-xs sm:text-sm font-black text-slate-900">
              পাসপোর্ট ছবি, ভাষা ও সিভি ডিজাইন
            </h3>
            <p className="text-[10.5px] font-bold text-slate-400">
              ছবি আপলোড / অন-অফ এবং টেমপ্লেট সেটিংস
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="p-4 space-y-4 border-t border-slate-100">
          {/* Passport Photo Controls */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="text-xs font-black text-slate-800">
                  সিভিতে পাসপোর্ট সাইজের ছবি (৩৫×৪৫ মিমি)
                </h4>
                <p className="text-[10.5px] font-bold text-slate-500">
                  ছবি না দিলে ছবির জায়গা খালি থাকবে; চাইলে অফও রাখতে পারেন
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick?.();
                  setCv((prev) => ({ ...prev, showPhoto: !prev.showPhoto }));
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer shrink-0 border ${
                  showPhoto
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-slate-200 text-slate-700 border-slate-300"
                }`}
              >
                {showPhoto ? "ছবি: চালু (ON)" : "ছবি: বন্ধ (OFF)"}
              </button>
            </div>

            {showPhoto ? (
              <div className="flex items-center gap-3.5 flex-wrap sm:flex-nowrap">
                {/* Passport Preview Box */}
                <div className="w-[76px] h-[98px] rounded-xl border-2 border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center shrink-0">
                  {hasText(photoDataUrl) ? (
                    <img
                      src={photoDataUrl}
                      alt="Uploaded Passport"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-center px-1">
                      <User className="w-5 h-5 text-slate-300 mx-auto" />
                      <span className="text-[9px] font-bold text-slate-400 block leading-tight mt-0.5">
                        খালি বক্স
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-2 min-w-[180px]">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3.5 py-2 bg-[#129AE8] hover:bg-[#0E82C6] text-white rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>
                        {hasText(photoDataUrl) ? "ছবি পরিবর্তন করুন" : "ছবি আপলোড করুন"}
                      </span>
                    </button>

                    {hasText(photoDataUrl) && (
                      <button
                        type="button"
                        onClick={() => {
                          playClick?.();
                          setCv((prev) => ({ ...prev, photoDataUrl: "" }));
                        }}
                        className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-black flex items-center gap-1 cursor-pointer active:scale-95 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ছবি সরান</span>
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] font-bold text-slate-400">
                    স্বয়ংক্রিয়ভাবে পাসপোর্ট সাইজে (3.5×4.5) ক্রপ হয়ে সেভ হবে।
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 bg-white px-3 py-2 rounded-xl border border-slate-200/80">
                <ImageOff className="w-4 h-4 text-slate-400 shrink-0" />
                <span>ছবি অফ করা আছে — PDF ও প্রিভিউতে কোনো ছবির বক্স থাকবে না।</span>
              </div>
            )}
          </div>

          {/* Language, Template & Accent Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-700 flex items-center gap-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#129AE8]" />
                <span>হেডিং ভাষা ও টেমপ্লেট</span>
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setCv((prev) => applyLanguageChange(prev, "en"))}
                  className={`py-2 px-2.5 rounded-xl text-xs font-black border cursor-pointer ${
                    language === "en"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  English CV
                </button>
                <button
                  type="button"
                  onClick={() => setCv((prev) => applyLanguageChange(prev, "bn"))}
                  className={`py-2 px-2.5 rounded-xl text-xs font-black border cursor-pointer ${
                    language === "bn"
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  বাংলা সিভি
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setCv((prev) => ({ ...prev, template: "classic" }))}
                  className={`py-1.5 px-2.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                    template === "classic"
                      ? "bg-blue-50 text-[#129AE8] border-blue-300"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  Classic (Govt/Bank)
                </button>
                <button
                  type="button"
                  onClick={() => setCv((prev) => ({ ...prev, template: "modern" }))}
                  className={`py-1.5 px-2.5 rounded-xl text-[11px] font-black border cursor-pointer ${
                    template === "modern"
                      ? "bg-blue-50 text-[#129AE8] border-blue-300"
                      : "bg-white text-slate-600 border-slate-200"
                  }`}
                >
                  Modern Header
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-black text-slate-700 block">
                সিভির থিম কালার
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {ACCENT_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setCv((prev) => ({ ...prev, accentColor: t.color }))}
                    className={`py-2 px-2.5 rounded-xl text-[11px] font-black border flex items-center gap-1.5 cursor-pointer ${
                      accentColor === t.color
                        ? "border-slate-900 bg-slate-50 text-slate-900"
                        : "border-slate-200 bg-white text-slate-600"
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0"
                      style={{ backgroundColor: t.color }}
                    />
                    <span className="truncate">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default CvStyleAndPhotoSection;
