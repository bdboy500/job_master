"use client";

import React from "react";
import { Award, Briefcase, Camera, CheckCircle2, ChevronDown, ChevronUp, Download, Eye, FileText, FolderGit2, Globe, GraduationCap, ImageOff, Languages, Laptop, Loader2, Mail, MapPin, Phone, Plus, ShieldCheck, SlidersHorizontal, Trash2, User, Users } from "lucide-react";
import {
  type CvData,
  ACCENT_THEMES,
  DEFAULT_DECLARATION_BN,
  DEFAULT_DECLARATION_EN,
  OBJECTIVE_PRESETS,
  hasText,
} from "@/src/lib/cvmaker_data";

interface CvEditorFormProps {
  activeMode: "edit" | "preview";
  setActiveMode: React.Dispatch<React.SetStateAction<"edit" | "preview">>;
  cv: CvData;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  openSections: Record<string, boolean>;
  toggleSection: (key: string) => void;
  getSectionCardClass: (key: string) => string;
  getSectionBtnClass: (key: string) => string;
  renderSectionChevron: (key: string) => React.ReactNode;
  applyLanguageChange: (prev: CvData, nextLang: "en" | "bn") => CvData;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  handlePhotoUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  handleDownloadPdf: () => Promise<void>;
  isGeneratingPdf: boolean;
  playClick?: () => void;
}

export default function CvEditorForm({
  activeMode,
  setActiveMode,
  cv,
  setCv,
  openSections,
  toggleSection,
  getSectionCardClass,
  getSectionBtnClass,
  renderSectionChevron,
  applyLanguageChange,
  fileInputRef,
  handlePhotoUpload,
  handleDownloadPdf,
  isGeneratingPdf,
  playClick,
}: CvEditorFormProps) {
  return (
    <>
      {activeMode === "edit" && (
        <div className="space-y-3">
          {/* Style, Language & Photo Section */}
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
              {openSections.photo ? (
                <ChevronUp className="w-4 h-4 text-slate-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {openSections.photo && (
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
                        playClick();
                        setCv((prev) => ({ ...prev, showPhoto: !prev.showPhoto }));
                      }}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer shrink-0 border ${
                        cv.showPhoto
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "bg-slate-200 text-slate-700 border-slate-300"
                      }`}
                    >
                      {cv.showPhoto ? "ছবি: চালু (ON)" : "ছবি: বন্ধ (OFF)"}
                    </button>
                  </div>

                  {cv.showPhoto ? (
                    <div className="flex items-center gap-3.5 flex-wrap sm:flex-nowrap">
                      {/* Passport Preview Box */}
                      <div className="w-[76px] h-[98px] rounded-xl border-2 border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center shrink-0">
                        {hasText(cv.photoDataUrl) ? (
                          <img
                            src={cv.photoDataUrl}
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
                              {hasText(cv.photoDataUrl) ? "ছবি পরিবর্তন করুন" : "ছবি আপলোড করুন"}
                            </span>
                          </button>

                          {hasText(cv.photoDataUrl) && (
                            <button
                              type="button"
                              onClick={() => {
                                playClick();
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
                          cv.language === "en"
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
                          cv.language === "bn"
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
                          cv.template === "classic"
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
                          cv.template === "modern"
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
                            cv.accentColor === t.color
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

          {/* 1. Basic & Contact Info */}
          <div className={getSectionCardClass("basic")}>
            <button
              type="button"
              onClick={() => toggleSection("basic")}
              className={getSectionBtnClass("basic")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ১. প্রাথমিক ও যোগাযোগের তথ্য
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    নাম, পদবি, মোবাইল, ইমেইল, ঠিকানা ও লিংক
                  </p>
                </div>
              </div>
              {renderSectionChevron("basic")}
            </button>

            {openSections.basic && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100">
                <div>
                  <label className="text-[11px] font-black text-slate-700 block mb-1">
                    পূর্ণ নাম (Full Name)
                  </label>
                  <input
                    type="text"
                    value={cv.fullName}
                    onChange={(e) => setCv((p) => ({ ...p, fullName: e.target.value }))}
                    placeholder="যেমন: মোঃ তারিকুল ইসলাম"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-700 block mb-1">
                    পেশাগত পরিচয় / লক্ষ্য পদ (Headline)
                  </label>
                  <input
                    type="text"
                    value={cv.headline}
                    onChange={(e) => setCv((p) => ({ ...p, headline: e.target.value }))}
                    placeholder="যেমন: Officer / BCS Candidate"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-700 flex items-center gap-1 mb-1">
                    <Phone className="w-3 h-3 text-slate-400" />
                    <span>মোবাইল নম্বর (Phone)</span>
                  </label>
                  <input
                    type="text"
                    value={cv.phone}
                    onChange={(e) => setCv((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="যেমন: +880 17XX-XXXXXX"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-700 flex items-center gap-1 mb-1">
                    <Mail className="w-3 h-3 text-slate-400" />
                    <span>ইমেইল (Email)</span>
                  </label>
                  <input
                    type="email"
                    value={cv.email}
                    onChange={(e) => setCv((p) => ({ ...p, email: e.target.value }))}
                    placeholder="example@gmail.com"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[11px] font-black text-slate-700 flex items-center gap-1 mb-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>বর্তমান ঠিকানা (Present Address)</span>
                  </label>
                  <input
                    type="text"
                    value={cv.presentAddress}
                    onChange={(e) => setCv((p) => ({ ...p, presentAddress: e.target.value }))}
                    placeholder="যেমন: মিরপুর-১০, ঢাকা-১২১৬"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-700 block mb-1">
                    স্থায়ী ঠিকানা (Permanent Address)
                  </label>
                  <input
                    type="text"
                    value={cv.permanentAddress}
                    onChange={(e) => setCv((p) => ({ ...p, permanentAddress: e.target.value }))}
                    placeholder="গ্রাম, ডাকঘর, উপজেলা, জেলা"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-700 flex items-center gap-1 mb-1">
                    <Globe className="w-3 h-3 text-slate-400" />
                    <span>লিঙ্কডইন / পোর্টফোলিও / ওয়েবসাইট</span>
                  </label>
                  <input
                    type="text"
                    value={cv.website}
                    onChange={(e) => setCv((p) => ({ ...p, website: e.target.value }))}
                    placeholder="linkedin.com/in/yourname"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 2. Career Objective */}
          <div className={getSectionCardClass("objective")}>
            <button
              type="button"
              onClick={() => toggleSection("objective")}
              className={getSectionBtnClass("objective")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ২. ক্যারিয়ার অবজেক্টিভ (Career Objective)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    রেডি টেমপ্লেট থেকে বেছে নিতে পারেন বা নিজে লিখুন
                  </p>
                </div>
              </div>
              {renderSectionChevron("objective")}
            </button>

            {openSections.objective && (
              <div className="p-4 space-y-2.5 border-t border-slate-100">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10.5px] font-black text-slate-500">দ্রুত ব্যবহার করুন:</span>
                  {OBJECTIVE_PRESETS.map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        playClick();
                        setCv((p) =>
                          applyLanguageChange(
                            { ...p, careerObjective: preset.text },
                            preset.lang
                          )
                        );
                      }}
                      className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 text-[10.5px] font-black cursor-pointer"
                    >
                      + {preset.label}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  value={cv.careerObjective}
                  onChange={(e) => setCv((p) => ({ ...p, careerObjective: e.target.value }))}
                  placeholder="আপনার ক্যারিয়ার লক্ষ্য লিখুন (না চাইলে খালি রাখুন)..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#129AE8]"
                />
              </div>
            )}
          </div>

          {/* 3. Education */}
          <div className={getSectionCardClass("education")}>
            <button
              type="button"
              onClick={() => toggleSection("education")}
              className={getSectionBtnClass("education")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ৩. শিক্ষাগত যোগ্যতা (Education)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    SSC, HSC, Honours, Masters বা অন্যান্য ডিগ্রি যোগ করুন
                  </p>
                </div>
              </div>
              {renderSectionChevron("education")}
            </button>

            {openSections.education && (
              <div className="p-4 space-y-3 border-t border-slate-100">
                {cv.educations.map((edu, idx) => (
                  <div
                    key={edu.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">
                        ডিগ্রি / পরীক্ষা #{idx + 1}
                      </span>
                      {cv.educations.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setCv((p) => ({
                              ...p,
                              educations: p.educations.filter((item) => item.id !== edu.id),
                            }))
                          }
                          className="text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>মুছুন</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            educations: p.educations.map((it) =>
                              it.id === edu.id ? { ...it, degree: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="ডিগ্রির নাম (যেমন: BBA / B.Sc / HSC / SSC)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={edu.subject}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            educations: p.educations.map((it) =>
                              it.id === edu.id ? { ...it, subject: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="বিষয় / বিভাগ (যেমন: Science / Bangla / CSE)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            educations: p.educations.map((it) =>
                              it.id === edu.id ? { ...it, institution: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="শিক্ষাপ্রতিষ্ঠান / বিশ্ববিদ্যালয়"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={edu.board}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            educations: p.educations.map((it) =>
                              it.id === edu.id ? { ...it, board: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="বোর্ড (যেমন: Dhaka / National University)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={edu.result}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            educations: p.educations.map((it) =>
                              it.id === edu.id ? { ...it, result: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="ফলাফল (যেমন: GPA 5.00 / CGPA 3.70)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={edu.passingYear}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            educations: p.educations.map((it) =>
                              it.id === edu.id ? { ...it, passingYear: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="পাশের সাল (যেমন: 2023)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setCv((p) => ({
                      ...p,
                      educations: [
                        ...p.educations,
                        {
                          id: `edu-${Date.now()}`,
                          degree: "",
                          subject: "",
                          institution: "",
                          board: "",
                          result: "",
                          passingYear: "",
                        },
                      ],
                    }));
                  }}
                  className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>আরও শিক্ষাগত যোগ্যতা যোগ করুন</span>
                </button>
              </div>
            )}
          </div>

          {/* 4. Work Experience */}
          <div className={getSectionCardClass("experience")}>
            <button
              type="button"
              onClick={() => toggleSection("experience")}
              className={getSectionBtnClass("experience")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ৪. কর্মঅভিজ্ঞতা (Work Experience - ঐচ্ছিক)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    ফ্রেশার হলে বা যোগ না করলে এই সেকশন সিভিতে দেখাবে না
                  </p>
                </div>
              </div>
              {renderSectionChevron("experience")}
            </button>

            {openSections.experience && (
              <div className="p-4 space-y-3 border-t border-slate-100">
                {cv.experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">অভিজ্ঞতা #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCv((p) => ({
                            ...p,
                            experiences: p.experiences.filter((it) => it.id !== exp.id),
                          }))
                        }
                        className="text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>মুছুন</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            experiences: p.experiences.map((it) =>
                              it.id === exp.id ? { ...it, role: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="পদবি (Designation)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            experiences: p.experiences.map((it) =>
                              it.id === exp.id ? { ...it, company: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="প্রতিষ্ঠানের নাম (Company/Organization)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={exp.location}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            experiences: p.experiences.map((it) =>
                              it.id === exp.id ? { ...it, location: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="অবস্থান (যেমন: Dhaka)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={exp.duration}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            experiences: p.experiences.map((it) =>
                              it.id === exp.id ? { ...it, duration: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="সময়কাল (যেমন: Jan 2023 – Present)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={exp.details}
                      onChange={(e) =>
                        setCv((p) => ({
                          ...p,
                          experiences: p.experiences.map((it) =>
                            it.id === exp.id ? { ...it, details: e.target.value } : it
                          ),
                        }))
                      }
                      placeholder="দায়িত্ব ও কাজের সংক্ষিপ্ত বিবরণ..."
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#129AE8]"
                    />
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setCv((p) => ({
                      ...p,
                      experiences: [
                        ...p.experiences,
                        {
                          id: `exp-${Date.now()}`,
                          role: "",
                          company: "",
                          location: "",
                          duration: "",
                          details: "",
                        },
                      ],
                    }));
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>অভিজ্ঞতা যোগ করুন</span>
                </button>
              </div>
            )}
          </div>

          {/* 5. Skills, Computer & Language */}
          <div className={getSectionCardClass("skills")}>
            <button
              type="button"
              onClick={() => toggleSection("skills")}
              className={getSectionBtnClass("skills")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                  <Laptop className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ৫. দক্ষতা, কম্পিউটার ও ভাষা (Skills &amp; Languages)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    প্রফেশনাল স্কিল, MS Office ও ভাষাগত দক্ষতা
                  </p>
                </div>
              </div>
              {renderSectionChevron("skills")}
            </button>

            {openSections.skills && (
              <div className="p-4 space-y-3 border-t border-slate-100">
                <div>
                  <label className="text-[11px] font-black text-slate-700 block mb-1">
                    প্রফেশনাল ও সফট স্কিল (Core Skills)
                  </label>
                  <input
                    type="text"
                    value={cv.skills}
                    onChange={(e) => setCv((p) => ({ ...p, skills: e.target.value }))}
                    placeholder="যেমন: Communication, Leadership, Problem Solving, Report Writing"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-700 block mb-1">
                    কম্পিউটার দক্ষতা (Computer Literacy)
                  </label>
                  <input
                    type="text"
                    value={cv.computerSkills}
                    onChange={(e) => setCv((p) => ({ ...p, computerSkills: e.target.value }))}
                    placeholder="যেমন: MS Word, MS Excel, PowerPoint, Bangla & English Typing"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-black text-slate-700 flex items-center gap-1 mb-1">
                    <Languages className="w-3.5 h-3.5 text-slate-400" />
                    <span>ভাষাগত দক্ষতা (Language Proficiency)</span>
                  </label>
                  <input
                    type="text"
                    value={cv.languages}
                    onChange={(e) => setCv((p) => ({ ...p, languages: e.target.value }))}
                    placeholder="যেমন: Bengali (Native), English (Fluent in Reading, Writing & Speaking)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 6. Training & Certifications */}
          <div className={getSectionCardClass("training")}>
            <button
              type="button"
              onClick={() => toggleSection("training")}
              className={getSectionBtnClass("training")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ৬. প্রশিক্ষণ ও সার্টিফিকেট (Training - ঐচ্ছিক)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    কম্পিউটার বা প্রফেশনাল কোর্সের তথ্য যোগ করুন
                  </p>
                </div>
              </div>
              {renderSectionChevron("training")}
            </button>

            {openSections.training && (
              <div className="p-4 space-y-3 border-t border-slate-100">
                {cv.trainings.map((trn, idx) => (
                  <div
                    key={trn.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">প্রশিক্ষণ #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCv((p) => ({
                            ...p,
                            trainings: p.trainings.filter((it) => it.id !== trn.id),
                          }))
                        }
                        className="text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>মুছুন</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={trn.title}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            trainings: p.trainings.map((it) =>
                              it.id === trn.id ? { ...it, title: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="কোর্স / প্রশিক্ষণের নাম"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={trn.institute}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            trainings: p.trainings.map((it) =>
                              it.id === trn.id ? { ...it, institute: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="প্রতিষ্ঠানের নাম"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={trn.duration}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            trainings: p.trainings.map((it) =>
                              it.id === trn.id ? { ...it, duration: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="সময়কাল / বছর (যেমন: 3 Months, 2024)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setCv((p) => ({
                      ...p,
                      trainings: [
                        ...p.trainings,
                        { id: `trn-${Date.now()}`, title: "", institute: "", duration: "" },
                      ],
                    }));
                  }}
                  className="w-full py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>প্রশিক্ষণ যোগ করুন</span>
                </button>
              </div>
            )}
          </div>

          {/* 7. Personal Information (BD Standard) */}
          <div className={getSectionCardClass("personal")}>
            <button
              type="button"
              onClick={() => toggleSection("personal")}
              className={getSectionBtnClass("personal")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ৭. ব্যক্তিগত তথ্যাবলী (Personal Info - ঐচ্ছিক)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    পিতা/মাতা, জন্ম তারিখ, NID, রক্তের গ্রুপ (খালি রাখলে বাদ যাবে)
                  </p>
                </div>
              </div>
              {renderSectionChevron("personal")}
            </button>

            {openSections.personal && (
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100">
                <input
                  type="text"
                  value={cv.fatherName}
                  onChange={(e) => setCv((p) => ({ ...p, fatherName: e.target.value }))}
                  placeholder="পিতার নাম (Father's Name)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.motherName}
                  onChange={(e) => setCv((p) => ({ ...p, motherName: e.target.value }))}
                  placeholder="মাতার নাম (Mother's Name)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.dateOfBirth}
                  onChange={(e) => setCv((p) => ({ ...p, dateOfBirth: e.target.value }))}
                  placeholder="জন্ম তারিখ (যেমন: 15 March 1999)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.gender}
                  onChange={(e) => setCv((p) => ({ ...p, gender: e.target.value }))}
                  placeholder="লিঙ্গ (Male / Female)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.nationality}
                  onChange={(e) => setCv((p) => ({ ...p, nationality: e.target.value }))}
                  placeholder="জাতীয়তা (যেমন: Bangladeshi)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.religion}
                  onChange={(e) => setCv((p) => ({ ...p, religion: e.target.value }))}
                  placeholder="ধর্ম (Religion)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.maritalStatus}
                  onChange={(e) => setCv((p) => ({ ...p, maritalStatus: e.target.value }))}
                  placeholder="বৈবাহিক অবস্থা (Unmarried / Married)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.bloodGroup}
                  onChange={(e) => setCv((p) => ({ ...p, bloodGroup: e.target.value }))}
                  placeholder="রক্তের গ্রুপ (যেমন: O+)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={cv.nidNumber}
                  onChange={(e) => setCv((p) => ({ ...p, nidNumber: e.target.value }))}
                  placeholder="জাতীয় পরিচয়পত্র (NID) নম্বর"
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
              </div>
            )}
          </div>

          {/* 8. Projects, Achievements & Hobbies */}
          <div className={getSectionCardClass("extras")}>
            <button
              type="button"
              onClick={() => toggleSection("extras")}
              className={getSectionBtnClass("extras")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shrink-0">
                  <FolderGit2 className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ৮. প্রজেক্ট, অর্জন ও শখ (Projects &amp; Hobbies - ঐচ্ছিক)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    বিশেষ অর্জন, প্রজেক্ট বা সহশিক্ষা কার্যক্রম
                  </p>
                </div>
              </div>
              {renderSectionChevron("extras")}
            </button>

            {openSections.extras && (
              <div className="p-4 space-y-3 border-t border-slate-100">
                <div>
                  <label className="text-[11px] font-black text-slate-700 block mb-1">
                    প্রজেক্ট ও অর্জনসমূহ (Projects &amp; Achievements)
                  </label>
                  <textarea
                    rows={3}
                    value={cv.projectsOrAchievements}
                    onChange={(e) =>
                      setCv((p) => ({ ...p, projectsOrAchievements: e.target.value }))
                    }
                    placeholder="যেমন: • Champion in Debate Competition 2023"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-black text-slate-700 block mb-1">
                    সহশিক্ষা কার্যক্রম ও শখ (Hobbies / Extracurricular)
                  </label>
                  <input
                    type="text"
                    value={cv.hobbies}
                    onChange={(e) => setCv((p) => ({ ...p, hobbies: e.target.value }))}
                    placeholder="যেমন: Reading Books, Volunteering, Traveling"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* 9. References */}
          <div className={getSectionCardClass("references")}>
            <button
              type="button"
              onClick={() => toggleSection("references")}
              className={getSectionBtnClass("references")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ৯. রেফারেন্স (References - ঐচ্ছিক)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    শিক্ষক বা পূর্ববর্তী কর্মকর্তার রেফারেন্স যুক্ত করুন
                  </p>
                </div>
              </div>
              {renderSectionChevron("references")}
            </button>

            {openSections.references && (
              <div className="p-4 space-y-3 border-t border-slate-100">
                {cv.references.map((ref, idx) => (
                  <div
                    key={ref.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800">রেফারেন্স #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.filter((it) => it.id !== ref.id),
                          }))
                        }
                        className="text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>মুছুন</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={ref.name}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((it) =>
                              it.id === ref.id ? { ...it, name: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="নাম (Name)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={ref.designation}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((it) =>
                              it.id === ref.id ? { ...it, designation: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="পদবি (Designation)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={ref.organization}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((it) =>
                              it.id === ref.id ? { ...it, organization: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="প্রতিষ্ঠান (Organization)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={ref.phone}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((it) =>
                              it.id === ref.id ? { ...it, phone: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="মোবাইল নম্বর (Phone)"
                        className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="email"
                        value={ref.email}
                        onChange={(e) =>
                          setCv((p) => ({
                            ...p,
                            references: p.references.map((it) =>
                              it.id === ref.id ? { ...it, email: e.target.value } : it
                            ),
                          }))
                        }
                        placeholder="ইমেইল (Email)"
                        className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setCv((p) => ({
                      ...p,
                      references: [
                        ...p.references,
                        {
                          id: `ref-${Date.now()}`,
                          name: "",
                          designation: "",
                          organization: "",
                          phone: "",
                          email: "",
                        },
                      ],
                    }));
                  }}
                  className="w-full py-2.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>রেফারেন্স যোগ করুন</span>
                </button>
              </div>
            )}
          </div>

          {/* 10. Declaration & Signature */}
          <div className={getSectionCardClass("declaration")}>
            <button
              type="button"
              onClick={() => toggleSection("declaration")}
              className={getSectionBtnClass("declaration")}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <h3 className="text-xs sm:text-sm font-black text-slate-900">
                    ১০. অঙ্গীকারনামা ও স্বাক্ষর (Declaration &amp; Signature)
                  </h3>
                  <p className="text-[10.5px] font-bold text-slate-400">
                    চাইলে অঙ্গীকারনামা অন বা অফ করতে পারেন
                  </p>
                </div>
              </div>
              {renderSectionChevron("declaration")}
            </button>

            {openSections.declaration && (
              <div className="p-4 space-y-3 border-t border-slate-100">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-black text-slate-700">
                    সিভির নিচে অঙ্গীকারনামা ও স্বাক্ষর রাখবেন?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCv((p) => ({
                          ...p,
                          declarationText:
                            p.language === "bn" ? DEFAULT_DECLARATION_BN : DEFAULT_DECLARATION_EN,
                        }))
                      }
                      className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10.5px] font-black cursor-pointer"
                    >
                      ডিফল্ট টেক্সট
                    </button>
                    <button
                      type="button"
                      onClick={() => setCv((p) => ({ ...p, showDeclaration: !p.showDeclaration }))}
                      className={`px-3 py-1 rounded-xl text-[11px] font-black cursor-pointer ${
                        cv.showDeclaration
                          ? "bg-emerald-600 text-white"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {cv.showDeclaration ? "হ্যাঁ (ON)" : "না (OFF)"}
                    </button>
                  </div>
                </div>

                {cv.showDeclaration && (
                  <>
                    <textarea
                      rows={2}
                      value={cv.declarationText}
                      onChange={(e) => setCv((p) => ({ ...p, declarationText: e.target.value }))}
                      placeholder={
                        cv.language === "bn"
                          ? "অঙ্গীকারনামা লিখুন (খালি রাখলে দেখাবে না)"
                          : "Write declaration statement (leave empty to hide)"
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#129AE8]"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={cv.signatureName}
                        onChange={(e) => setCv((p) => ({ ...p, signatureName: e.target.value }))}
                        placeholder="স্বাক্ষরের নিচে নাম (যেমন: মোঃ তারিকুল ইসলাম)"
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                      <input
                        type="text"
                        value={cv.signatureDate}
                        onChange={(e) => setCv((p) => ({ ...p, signatureDate: e.target.value }))}
                        placeholder="তারিখ (ঐচ্ছিক, যেমন: 14 Nov 2026)"
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Bottom Preview & Download Call-to-Action */}
          <div className="grid grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveMode("preview");
              }}
              className="py-3 px-4 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-purple-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>সিভি প্রিভিউ দেখুন</span>
            </button>

            <button
              type="button"
              disabled={isGeneratingPdf}
              onClick={handleDownloadPdf}
              className="py-3 px-4 rounded-2xl bg-[#129AE8] hover:bg-[#0E82C6] disabled:opacity-60 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-600/20 active:scale-95 transition-all cursor-pointer"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>তৈরি হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>PDF ডাউনলোড</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
