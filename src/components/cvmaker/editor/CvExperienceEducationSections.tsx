"use client";

import React from "react";
import { Award, Briefcase, GraduationCap, Languages, Laptop, Plus, Trash2 } from "lucide-react";
import { type CvData } from "@/src/lib/cvmaker_data";

interface CvEducationSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  educations: CvData["educations"];
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  playClick?: () => void;
}

export const CvEducationSection = React.memo(function CvEducationSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  educations,
  setCv,
  playClick,
}: CvEducationSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("education")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 space-y-3 border-t border-slate-100">
          {educations.map((edu, idx) => (
            <div
              key={edu.id}
              className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-black text-slate-800">
                  ডিগ্রি / পরীক্ষা #{idx + 1}
                </span>
                {educations.length > 1 && (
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
              playClick?.();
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
  );
});

interface CvExperienceSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  experiences: CvData["experiences"];
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  playClick?: () => void;
}

export const CvExperienceSection = React.memo(function CvExperienceSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  experiences,
  setCv,
  playClick,
}: CvExperienceSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("experience")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 space-y-3 border-t border-slate-100">
          {experiences.map((exp, idx) => (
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
              playClick?.();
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
  );
});

interface CvSkillsSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  skills: string;
  computerSkills: string;
  languages: string;
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
}

export const CvSkillsSection = React.memo(function CvSkillsSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  skills,
  computerSkills,
  languages,
  setCv,
}: CvSkillsSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("skills")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 space-y-3 border-t border-slate-100">
          <div>
            <label className="text-[11px] font-black text-slate-700 block mb-1">
              প্রফেশনাল ও সফট স্কিল (Core Skills)
            </label>
            <input
              type="text"
              value={skills}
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
              value={computerSkills}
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
              value={languages}
              onChange={(e) => setCv((p) => ({ ...p, languages: e.target.value }))}
              placeholder="যেমন: Bengali (Native), English (Fluent in Reading, Writing & Speaking)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#129AE8]"
            />
          </div>
        </div>
      )}
    </div>
  );
});

interface CvTrainingSectionProps {
  isOpen: boolean;
  cardClass: string;
  btnClass: string;
  chevron: React.ReactNode;
  toggleSection: (key: string) => void;
  trainings: CvData["trainings"];
  setCv: React.Dispatch<React.SetStateAction<CvData>>;
  playClick?: () => void;
}

export const CvTrainingSection = React.memo(function CvTrainingSection({
  isOpen,
  cardClass,
  btnClass,
  chevron,
  toggleSection,
  trainings,
  setCv,
  playClick,
}: CvTrainingSectionProps) {
  return (
    <div className={cardClass}>
      <button type="button" onClick={() => toggleSection("training")} className={btnClass}>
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
        {chevron}
      </button>

      {isOpen && (
        <div className="p-4 space-y-3 border-t border-slate-100">
          {trainings.map((trn, idx) => (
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
              playClick?.();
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
  );
});
