"use client";

import React from "react";
import { BookOpen, Plus, Trash2, Check, X, ArrowUp, ArrowDown, Layers } from "lucide-react";
import { SubCategoryItem } from "@/src/lib/courses_and_subjects";

export interface PrepSubjectFormCardProps {
  editingPrepId: string | null;
  handleCancelPrepEdit: () => void;
  handleSavePrep: (e: React.FormEvent) => void;
  prepFormSerial: number;
  setPrepFormSerial: (val: number) => void;
  prepFormId: string;
  setPrepFormId: (val: string) => void;
  prepFormName: string;
  setPrepFormName: (val: string) => void;
  setPrepFormBnName: (val: string) => void;
  prepFormSub: string;
  setPrepFormSub: (val: string) => void;
  prepFormIcon: string;
  setPrepFormIcon: (val: string) => void;
  prepFormBg: string;
  setPrepFormBg: (val: string) => void;
  prepFormText: string;
  setPrepFormText: (val: string) => void;
  prepFormSubSubjects: SubCategoryItem[];
  setPrepFormSubSubjects: (val: SubCategoryItem[]) => void;
  hasUnsavedPrepChanges: boolean;
  setHasUnsavedPrepChanges: (val: boolean) => void;
  requestDeleteConfirmation: (config: {
    title: string;
    itemName: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => void;
  }) => void;
}

const PrepSubjectFormCard = React.memo(function PrepSubjectFormCard({
  editingPrepId,
  handleCancelPrepEdit,
  handleSavePrep,
  prepFormSerial,
  setPrepFormSerial,
  prepFormId,
  setPrepFormId,
  prepFormName,
  setPrepFormName,
  setPrepFormBnName,
  prepFormSub,
  setPrepFormSub,
  prepFormIcon,
  setPrepFormIcon,
  prepFormBg,
  setPrepFormBg,
  prepFormText,
  setPrepFormText,
  prepFormSubSubjects,
  setPrepFormSubSubjects,
  hasUnsavedPrepChanges,
  setHasUnsavedPrepChanges,
  requestDeleteConfirmation,
}: PrepSubjectFormCardProps) {
  return (
    <div className="lg:col-span-6 space-y-6">
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 stroke-[2.5px]" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                {editingPrepId ? "প্রিপারেশন সাবজেক্ট এডিট করুন" : "নতুন প্রিপারেশন সাবজেক্ট যোগ করুন"}
              </h3>
              <p className="text-[10px] text-slate-400 font-bold">
                {editingPrepId ? "সাবজেক্ট ও সাব-ক্যাটাগরি আপডেট করুন" : "হোম পেজে Preparation Hub এ দেখাবে"}
              </p>
            </div>
          </div>
          {editingPrepId && (
            <button
              onClick={handleCancelPrepEdit}
              className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg cursor-pointer"
            >
              বাতিল
            </button>
          )}
        </div>

        <form onSubmit={handleSavePrep} className="space-y-4">
          {/* Serial Order & ID */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                সিরিয়াল (Serial) *
              </label>
              <input
                type="number"
                min={1}
                value={prepFormSerial}
                onChange={(e) => setPrepFormSerial(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                সাবজেক্ট আইডি (ID)
              </label>
              <input
                type="text"
                placeholder="যেমন: prep_bangla"
                value={prepFormId}
                onChange={(e) => setPrepFormId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
              />
            </div>
          </div>

          {/* Single Subject Name Field */}
          <div className="space-y-1">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              সাবজেক্টের নাম (Subject Name) *
            </label>
            <input
              type="text"
              placeholder="যেমন: বাংলা, English, সাধারণ জ্ঞান ইত্যাদি"
              value={prepFormName}
              onChange={(e) => {
                setPrepFormName(e.target.value);
                setPrepFormBnName(e.target.value);
              }}
              className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-800"
              required
            />
          </div>

          {/* Sub-title */}
          <div className="space-y-1">
            <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
              ছোট বিবরণ / সাব-টাইটেল (Sub-title)
            </label>
            <input
              type="text"
              placeholder="যেমন: সাহিত্য ও ব্যাকরণ"
              value={prepFormSub}
              onChange={(e) => setPrepFormSub(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-4 py-2.5 text-xs font-semibold text-slate-800"
            />
          </div>

          {/* Icon & Theme Color Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                আইকন (Icon) *
              </label>
              <select
                value={prepFormIcon}
                onChange={(e) => setPrepFormIcon(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="BookOpen">📖 BookOpen (Open Book)</option>
                <option value="Book">📘 Book (Closed Book)</option>
                <option value="Laptop">💻 Laptop (Computer)</option>
                <option value="Monitor">🖥️ Monitor (Computer)</option>
                <option value="FlaskConical">🧪 Flask (Science)</option>
                <option value="Atom">⚛️ Atom (Science)</option>
                <option value="Calculator">🧮 Calculator</option>
                <option value="Globe">🌐 Globe</option>
                <option value="GraduationCap">🎓 GraduationCap</option>
                <option value="FileText">📄 FileText</option>
                <option value="Briefcase">💼 Briefcase</option>
                <option value="Users">👥 Users</option>
                <option value="ShieldCheck">🛡️ Shield</option>
                <option value="Zap">⚡ Zap</option>
                <option value="Award">🏆 Award</option>
                <option value="Flame">🔥 Flame</option>
                <option value="Sparkles">✨ Sparkles</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                ব্যাকগ্রাউন্ড কালার
              </label>
              <select
                value={prepFormBg}
                onChange={(e) => setPrepFormBg(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="bg-[#EDF7FD]">Orange Tint</option>
                <option value="bg-[#E6F0FA]">Blue Tint</option>
                <option value="bg-[#EBF7EE]">Green Tint</option>
                <option value="bg-[#F3E8FF]">Purple Tint</option>
                <option value="bg-[#FCE7F3]">Rose Tint</option>
                <option value="bg-[#FEF3C7]">Amber Tint</option>
                <option value="bg-[#DCFCE7]">Emerald Tint</option>
                <option value="bg-[#E0F2FE]">Sky Tint</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                আইকন কালার
              </label>
              <select
                value={prepFormText}
                onChange={(e) => setPrepFormText(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
              >
                <option value="text-blue-700">Orange</option>
                <option value="text-blue-600">Blue</option>
                <option value="text-green-600">Green</option>
                <option value="text-purple-600">Purple</option>
                <option value="text-rose-600">Rose</option>
                <option value="text-amber-600">Amber</option>
                <option value="text-emerald-600">Emerald</option>
                <option value="text-sky-600">Sky</option>
              </select>
            </div>
          </div>

          {/* MULTI-LEVEL SUB-CATEGORY EDITOR (Level 2 & Level 3) */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-purple-600" />
                  <span>সাব-ক্যাটাগরি ও সাব-টপিকসমূহ (Level 2 & Level 3)</span>
                </h4>
                <p className="text-[10px] text-slate-400 font-bold">
                  লেভেল ২: সাব-ক্যাটাগরি, লেভেল ৩: সাব-ক্যাটাগরি ২ (যেমন: ধ্বনি ও বর্ণ)
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const newSub: SubCategoryItem = {
                    id: `sub_${Date.now()}`,
                    name: "নতুন সাব-ক্যাটাগরি",
                    sub: "সংক্ষিপ্ত তথ্য",
                    serial: prepFormSubSubjects.length + 1,
                    subCategories2: [],
                  };
                  setPrepFormSubSubjects([...prepFormSubSubjects, newSub]);
                }}
                className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer active:scale-95 shrink-0"
              >
                <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                <span>+ সাব-ক্যাটাগরি</span>
              </button>
            </div>

            {/* List of Level 2 Sub-Categories */}
            <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
              {prepFormSubSubjects.length === 0 ? (
                <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 text-center text-slate-400 text-xs">
                  কোনো সাব-ক্যাটাগরি যুক্ত হয়নি। &apos;+ সাব-ক্যাটাগরি&apos; বাটনে ক্লিক করে যোগ করুন।
                </div>
              ) : (
                prepFormSubSubjects.map((subItem, sIdx) => (
                  <div key={subItem.id || sIdx} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-3">
                    {/* Level 2 Sub-Category Header & Controls */}
                    <div className="flex items-center gap-1.5">
                      <div className="flex flex-col gap-0.5 bg-white border border-slate-200 rounded-lg p-0.5 shrink-0">
                        <button
                          type="button"
                          disabled={sIdx === 0}
                          onClick={() => {
                            if (sIdx === 0) return;
                            const updated = [...prepFormSubSubjects];
                            const temp = updated[sIdx];
                            updated[sIdx] = updated[sIdx - 1];
                            updated[sIdx - 1] = temp;
                            updated.forEach((s, i) => {
                              s.serial = i + 1;
                            });
                            setPrepFormSubSubjects(updated);
                          }}
                          className="p-0.5 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded cursor-pointer"
                          title="উপরে তুলুন"
                        >
                          <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                        </button>
                        <button
                          type="button"
                          disabled={sIdx === prepFormSubSubjects.length - 1}
                          onClick={() => {
                            if (sIdx === prepFormSubSubjects.length - 1) return;
                            const updated = [...prepFormSubSubjects];
                            const temp = updated[sIdx];
                            updated[sIdx] = updated[sIdx + 1];
                            updated[sIdx + 1] = temp;
                            updated.forEach((s, i) => {
                              s.serial = i + 1;
                            });
                            setPrepFormSubSubjects(updated);
                          }}
                          className="p-0.5 hover:bg-purple-50 text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded cursor-pointer"
                          title="নিচে নামান"
                        >
                          <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                        </button>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-slate-400 bg-white px-2 py-0.5 rounded-md border border-slate-200 shrink-0">
                        Level 2 #{sIdx + 1}
                      </span>
                      <input
                        type="text"
                        placeholder="সাব-ক্যাটাগরির নাম (e.g. Bangla 1st Paper)"
                        value={subItem.name}
                        onChange={(e) => {
                          const updated = [...prepFormSubSubjects];
                          updated[sIdx].name = e.target.value;
                          setPrepFormSubSubjects(updated);
                        }}
                        className="flex-1 min-w-0 bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          requestDeleteConfirmation({
                            title: "সাব-ক্যাটাগরি ডিলেট সতর্কবার্তা",
                            itemName: subItem.name || `Level 2 #${sIdx + 1}`,
                            message: `আপনি কি নিশ্চিত যে "${subItem.name || `Level 2 #${sIdx + 1}`}" সাব-ক্যাটাগরিটি ডিলেট করতে চান?`,
                            onConfirm: () => {
                              const updated = prepFormSubSubjects
                                .filter((_, i) => i !== sIdx)
                                .map((s, i) => ({ ...s, serial: i + 1 }));
                              setPrepFormSubSubjects(updated);
                              if (editingPrepId) setHasUnsavedPrepChanges(true);
                            },
                          });
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all shrink-0 cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Level 2 Sub-text */}
                    <input
                      type="text"
                      placeholder="বিবরণ / সাব-টাইটেল (e.g. বাংলা সাহিত্য)"
                      value={subItem.sub || ""}
                      onChange={(e) => {
                        const updated = [...prepFormSubSubjects];
                        updated[sIdx].sub = e.target.value;
                        setPrepFormSubSubjects(updated);
                      }}
                      className="w-full bg-white border border-slate-200 focus:border-purple-500 rounded-xl px-3 py-1.5 text-xs text-slate-600"
                    />

                    {/* Level 3 Sub-Categories 2 (Sub-sub-categories) Manager */}
                    <div className="bg-white border border-slate-200/60 rounded-xl p-2.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                        <span>🏷️ সাব-ক্যাটাগরি ২ / টপিকসমূহ (Level 3 Topics):</span>
                        <span className="text-[10px] text-purple-600 font-bold">
                          {(subItem.subCategories2 || []).length}টি টপিক
                        </span>
                      </div>

                      {/* Tags list for Level 3 */}
                      <div className="flex flex-wrap gap-1.5">
                        {(subItem.subCategories2 || []).map((sub2, sub2Idx) => (
                          <span
                            key={sub2.id || sub2Idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 border border-purple-200 text-purple-800 rounded-lg text-xs font-bold"
                          >
                            <span>{sub2.name}</span>
                            <button
                              type="button"
                              onClick={() => {
                                requestDeleteConfirmation({
                                  title: "সাব-টপিক ডিলেট সতর্কবার্তা",
                                  itemName: sub2.name,
                                  message: `আপনি কি নিশ্চিত যে "${sub2.name}" টপিকটি ডিলেট করতে চান?`,
                                  onConfirm: () => {
                                    const updated = JSON.parse(JSON.stringify(prepFormSubSubjects));
                                    if (updated[sIdx]?.subCategories2) {
                                      updated[sIdx].subCategories2 = updated[sIdx].subCategories2.filter((_: any, i: number) => i !== sub2Idx);
                                      setPrepFormSubSubjects(updated);
                                      if (editingPrepId) setHasUnsavedPrepChanges(true);
                                    }
                                  },
                                });
                              }}
                              className="hover:text-rose-600 text-purple-400 p-0.5 cursor-pointer"
                            >
                              <X className="w-3 h-3 stroke-[3px]" />
                            </button>
                          </span>
                        ))}
                      </div>

                      {/* Add Level 3 item form */}
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="text"
                          id={`input_sub2_${sIdx}`}
                          placeholder="নতুন টপিক যোগ করুন (যেমন: ধ্বনি ও বর্ণ)"
                          className="flex-1 bg-slate-50 border border-slate-200 focus:border-purple-500 rounded-lg px-2.5 py-1 text-xs text-slate-800"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const input = e.currentTarget;
                              if (input.value.trim()) {
                                const updated = JSON.parse(JSON.stringify(prepFormSubSubjects));
                                if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                updated[sIdx].subCategories2!.push({
                                  id: `sub2_${Date.now()}_${Math.random()}`,
                                  name: input.value.trim(),
                                  serial: updated[sIdx].subCategories2!.length + 1,
                                });
                                setPrepFormSubSubjects(updated);
                                input.value = "";
                              }
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const input = document.getElementById(`input_sub2_${sIdx}`) as HTMLInputElement;
                            if (input && input.value.trim()) {
                              const updated = JSON.parse(JSON.stringify(prepFormSubSubjects));
                              if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                              updated[sIdx].subCategories2!.push({
                                id: `sub2_${Date.now()}_${Math.random()}`,
                                name: input.value.trim(),
                                serial: updated[sIdx].subCategories2!.length + 1,
                              });
                              setPrepFormSubSubjects(updated);
                              input.value = "";
                            }
                          }}
                          className="px-2.5 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-lg transition-all cursor-pointer"
                        >
                          + যোগ করুন
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {editingPrepId && hasUnsavedPrepChanges && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3 py-2 text-[11px] font-bold">
              সাব-সাবজেক্ট পরিবর্তন করা হয়েছে — স্থায়ীভাবে সেভ করতে নিচের &quot;প্রিপারেশন সাবজেক্ট আপডেট করুন&quot; বাটনে ক্লিক করুন।
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs sm:text-sm rounded-2xl active:scale-95 transition-all shadow-md shadow-purple-500/20 cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            <Check className="w-4 h-4 stroke-[3px]" />
            <span>{editingPrepId ? "প্রিপারেশন সাবজেক্ট আপডেট করুন" : "সাবজেক্ট সার্ভারে সেভ করুন"}</span>
          </button>
        </form>
      </div>
    </div>
  );
});

export default PrepSubjectFormCard;
