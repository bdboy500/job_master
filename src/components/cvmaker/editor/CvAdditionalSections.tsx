"use client";

import React from "react";
import { CheckCircle2, FolderGit2, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { type CvData, DEFAULT_DECLARATION_BN, DEFAULT_DECLARATION_EN } from "@/src/lib/cvmaker_data";

interface CvPersonalInfoSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  fatherName: string;
  motherName: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  religion: string;
  maritalStatus: string;
  bloodGroup: string;
  nidNumber: string;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
}

export const CvPersonalInfoSection = React.memo(function CvPersonalInfoSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  fatherName,
  motherName,
  dateOfBirth,
  gender,
  nationality,
  religion,
  maritalStatus,
  bloodGroup,
  nidNumber,
  setCv,
}: CvPersonalInfoSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("personal")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100">
          <input
            type="text"
            value={fatherName}
            onChange={(e) => setCv((p) => ({ ...p, fatherName: e.target.value }))}
            placeholder="পিতার নাম (Father's Name)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={motherName}
            onChange={(e) => setCv((p) => ({ ...p, motherName: e.target.value }))}
            placeholder="মাতার নাম (Mother's Name)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={dateOfBirth}
            onChange={(e) => setCv((p) => ({ ...p, dateOfBirth: e.target.value }))}
            placeholder="জন্ম তারিখ (যেমন: 15 March 1999)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={gender}
            onChange={(e) => setCv((p) => ({ ...p, gender: e.target.value }))}
            placeholder="লিঙ্গ (Male / Female)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={nationality}
            onChange={(e) => setCv((p) => ({ ...p, nationality: e.target.value }))}
            placeholder="জাতীয়তা (যেমন: Bangladeshi)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={religion}
            onChange={(e) => setCv((p) => ({ ...p, religion: e.target.value }))}
            placeholder="ধর্ম (Religion)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={maritalStatus}
            onChange={(e) => setCv((p) => ({ ...p, maritalStatus: e.target.value }))}
            placeholder="বৈবাহিক অবস্থা (Unmarried / Married)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={bloodGroup}
            onChange={(e) => setCv((p) => ({ ...p, bloodGroup: e.target.value }))}
            placeholder="রক্তের গ্রুপ (যেমন: O+)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
          <input
            type="text"
            value={nidNumber}
            onChange={(e) => setCv((p) => ({ ...p, nidNumber: e.target.value }))}
            placeholder="জাতীয় পরিচয়পত্র (NID) নম্বর"
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
          />
        </div>
      )}
    </div>
  );
});

interface CvExtrasSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  projectsOrAchievements: string;
  hobbies: string;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
}

export const CvExtrasSection = React.memo(function CvExtrasSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  projectsOrAchievements,
  hobbies,
  setCv,
}: CvExtrasSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("extras")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 space-y-3 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-black text-slate-700 block mb-1">
              প্রজেক্ট ও অর্জনসমূহ (Projects &amp; Achievements)
            </label>
            <textarea
              rows={3}
              value={projectsOrAchievements}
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
              value={hobbies}
              onChange={(e) => setCv((p) => ({ ...p, hobbies: e.target.value }))}
              placeholder="যেমন: Reading Books, Volunteering, Traveling"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
            />
          </div>
        </div>
      )}
    </div>
  );
});

interface CvReferencesSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  references: CvData["references"];
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  playClick?: () => void;
}

export const CvReferencesSection = React.memo(function CvReferencesSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  references,
  setCv,
  playClick,
}: CvReferencesSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("references")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 space-y-3 border-t border-slate-100">
          {references.map((ref, idx) => (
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
              playClick?.();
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
  );
});

interface CvDeclarationSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  language: "en" | "bn";
  showDeclaration: boolean;
  declarationText: string;
  signatureName: string;
  signatureDate: string;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
}

export const CvDeclarationSection = React.memo(function CvDeclarationSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  language,
  showDeclaration,
  declarationText,
  signatureName,
  signatureDate,
  setCv,
}: CvDeclarationSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("declaration")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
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
                  showDeclaration
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                {showDeclaration ? "হ্যাঁ (ON)" : "না (OFF)"}
              </button>
            </div>
          </div>

          {showDeclaration && (
            <>
              <textarea
                rows={2}
                value={declarationText}
                onChange={(e) => setCv((p) => ({ ...p, declarationText: e.target.value }))}
                placeholder={
                  language === "bn"
                    ? "অঙ্গীকারনামা লিখুন (খালি রাখলে দেখাবে না)"
                    : "Write declaration statement (leave empty to hide)"
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium focus:outline-none focus:border-[#129AE8]"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={signatureName}
                  onChange={(e) => setCv((p) => ({ ...p, signatureName: e.target.value }))}
                  placeholder="স্বাক্ষরের নিচে নাম (যেমন: মোঃ তারিকুল ইসলাম)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold focus:outline-none focus:border-[#129AE8]"
                />
                <input
                  type="text"
                  value={signatureDate}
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
  );
});
