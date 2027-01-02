"use client";

import React from "react";
import { FileText, Globe, Mail, MapPin, Phone, User } from "lucide-react";
import { type CvData, OBJECTIVE_PRESETS } from "@/src/lib/cvmaker_data";

interface CvBasicSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  fullName: string;
  headline: string;
  phone: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;
  website: string;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
}

export const CvBasicSection = React.memo(function CvBasicSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  fullName,
  headline,
  phone,
  email,
  presentAddress,
  permanentAddress,
  website,
  setCv,
}: CvBasicSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("basic")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-black text-slate-700 block mb-1">
              পূর্ণ নাম (Full Name)
            </label>
            <input
              type="text"
              value={fullName}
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
              value={headline}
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
              value={phone}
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
              value={email}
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
              value={presentAddress}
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
              value={permanentAddress}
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
              value={website}
              onChange={(e) => setCv((p) => ({ ...p, website: e.target.value }))}
              placeholder="linkedin.com/in/yourname"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
            />
          </div>
        </div>
      )}
    </div>
  );
});

interface CvObjectiveSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  careerObjective: string;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  applyLanguageChange: (prev: CvData, nextLang: "en" | "bn") => CvData;
  playClick?: () => void;
}

export const CvObjectiveSection = React.memo(function CvObjectiveSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  careerObjective,
  setCv,
  applyLanguageChange,
  playClick,
}: CvObjectiveSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("objective")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 space-y-2.5 border-t border-slate-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10.5px] font-black text-slate-500">দ্রুত ব্যবহার করুন:</span>
            {OBJECTIVE_PRESETS.map((preset, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  playClick?.();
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
            value={careerObjective}
            onChange={(e) => setCv((p) => ({ ...p, careerObjective: e.target.value }))}
            placeholder="আপনার ক্যারিয়ার লক্ষ্য লিখুন (না চাইলে খালি রাখুন)..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#129AE8]"
          />
        </div>
      )}
    </div>
  );
});
