"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import MathRenderer from "@/src/components/MathRenderer";
import { Users, Search, BookOpen, Plus, Trash2, Check, CheckSquare, X, Eye, Database, FileText, Pencil, Sparkles, RefreshCw, ArrowUp, ArrowDown, Layers, Upload } from "lucide-react";
import { fetchExamPapersFromDb, toBanglaDigits, fetchExamParticipantCountsFromDb } from "@/src/lib/exams";
import { SubCategoryItem } from "@/src/lib/courses_and_subjects";
import QuestionMedia from "@/src/components/QuestionMedia";
import { renderPrepIcon } from "@/src/components/admin/admin_helpers";

export default function AdminPrepHubTab() {
  const {
    SUBJECTS,
    editingPrepId,
    examParticipantCounts,
    getAdminSubOptions,
    handleAddQuestionToPrepPaper,
    handleCancelPrepEdit,
    handleDeleteExamPaper,
    handleDeletePrep,
    handleDeletePrepSubSubjectInList,
    handleEditPrep,
    handleEditPrepPaper,
    handleMovePrepSerial,
    handleMovePrepSubSubjectInList,
    handlePrepPaperAutoFill,
    handlePrepPaperBulkJsonImport,
    handlePrepPaperSelectAllAvailable,
    handleSavePrep,
    handleSavePrepPaper,
    handleViewExamPaperDetails,
    hasUnsavedPrepChanges,
    loadPrepPaperQuestionsFromDb,
    paperPrepSubSubject,
    paperPrepSubjectId,
    prepBuilderRef,
    prepFormBg,
    prepFormIcon,
    prepFormId,
    prepFormName,
    prepFormSerial,
    prepFormSub,
    prepFormSubSubjects,
    prepFormText,
    prepHubPapers,
    prepPaperAvailableQuestions,
    prepPaperBulkJsonOpen,
    prepPaperBulkJsonText,
    prepPaperDisplayLimit,
    prepPaperEditingId,
    prepPaperFilterSub,
    prepPaperFilterSubject,
    prepPaperHasFetched,
    prepPaperLoadingQuestions,
    prepPaperQuestions,
    prepPaperSaving,
    prepPaperSearchQuery,
    prepPaperSearchSubjects,
    prepPaperSearchText,
    prepPaperSyncing,
    prepPaperTargetCount,
    prepPaperTitle,
    prepPaperTopic,
    prepSubjectsList,
    requestDeleteConfirmation,
    resetPrepPaperForm,
    resolveAdminCourseId,
    setExamPapers,
    setExamPapersLoaded,
    setExamParticipantCounts,
    setHasUnsavedPrepChanges,
    setPaperPrepSubSubject,
    setPaperPrepSubjectId,
    setPrepFormBg,
    setPrepFormBnName,
    setPrepFormIcon,
    setPrepFormId,
    setPrepFormName,
    setPrepFormSerial,
    setPrepFormSub,
    setPrepFormSubSubjects,
    setPrepFormText,
    setPrepPaperBulkJsonOpen,
    setPrepPaperBulkJsonText,
    setPrepPaperDisplayLimit,
    setPrepPaperFilterSub,
    setPrepPaperFilterSubject,
    setPrepPaperQuestions,
    setPrepPaperSearchQuery,
    setPrepPaperSearchText,
    setPrepPaperSyncing,
    setPrepPaperTargetCount,
    setPrepPaperTitle,
    setPrepPaperTopic,
    togglePrepPaperSearchSubject,
    triggerNotification,
  } = useAdminContext();

  return (
            <div className="space-y-6 animate-fade-in text-left">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Add/Edit Prep Subject & Multi-Level Sub-Categories Form */}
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
                              subCategories2: []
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
                            কোনো সাব-ক্যাটাগরি যুক্ত হয়নি। '+ সাব-ক্যাটাগরি' বাটনে ক্লিক করে যোগ করুন।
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
                                      updated.forEach((s, i) => { s.serial = i + 1; });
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
                                      updated.forEach((s, i) => { s.serial = i + 1; });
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
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        const input = e.currentTarget;
                                        if (input.value.trim()) {
                                          const updated = JSON.parse(JSON.stringify(prepFormSubSubjects));
                                          if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                          updated[sIdx].subCategories2!.push({
                                            id: `sub2_${Date.now()}_${Math.random()}`,
                                            name: input.value.trim(),
                                            serial: updated[sIdx].subCategories2!.length + 1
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
                                          serial: updated[sIdx].subCategories2!.length + 1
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

              {/* Right Column: Prep Subjects List & Re-ordering */}
              <div className="lg:col-span-6 space-y-4">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      প্রিপারেশন সাবজেক্টস ({prepSubjectsList.length})
                    </h3>
                    <span className="text-[10px] font-bold text-slate-400">
                      সিরিয়াল অর্ডার কন্ট্রোল
                    </span>
                  </div>

                  <div className="space-y-3">
                    {prepSubjectsList.length === 0 ? (
                      <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs">
                        কোনো প্রিপারেশন সাবজেক্ট নেই। বামপাশের ফর্ম থেকে যুক্ত করুন।
                      </div>
                    ) : (
                      prepSubjectsList.map((prep, idx) => {
                        const totalSub2Count = (prep.subSubjects || []).reduce((acc, sub) => acc + (sub.subCategories2?.length || 0), 0);
                        return (
                          <div 
                            key={prep.id}
                            className={`bg-white border ${
                              editingPrepId === prep.id ? "border-purple-600 ring-2 ring-purple-600/10" : "border-slate-100"
                            } rounded-2xl p-3.5 shadow-xs hover:shadow-md transition-all space-y-2.5`}
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                {/* Serial re-ordering controls */}
                                <div className="flex flex-col items-center justify-center gap-0.5 bg-slate-50 border border-slate-100 rounded-xl p-1 shrink-0">
                                  <button
                                    onClick={() => handleMovePrepSerial(idx, "up")}
                                    disabled={idx === 0}
                                    className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                    title="উপরে সরান"
                                  >
                                    <ArrowUp className="w-3.5 h-3.5 stroke-[2.5px]" />
                                  </button>
                                  <span className="text-[10px] font-mono font-black text-slate-700">
                                    #{prep.serial || idx + 1}
                                  </span>
                                  <button
                                    onClick={() => handleMovePrepSerial(idx, "down")}
                                    disabled={idx === prepSubjectsList.length - 1}
                                    className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                    title="নিচে সরান"
                                  >
                                    <ArrowDown className="w-3.5 h-3.5 stroke-[2.5px]" />
                                  </button>
                                </div>

                                {/* Subject Icon & Title */}
                                <div className={`w-10 h-10 ${prep.bg || "bg-purple-50"} rounded-xl flex items-center justify-center ${prep.text || "text-purple-600"} shrink-0 font-extrabold`}>
                                  {renderPrepIcon(prep.icon, "w-5 h-5 stroke-[2.2px]")}
                                </div>

                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-extrabold text-xs text-slate-900">
                                      {prep.bnName && prep.bnName !== prep.name ? `${prep.bnName} (${prep.name})` : (prep.name || prep.bnName)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
                                    <span>Level 2: {(prep.subSubjects || []).length}টি</span>
                                    <span>•</span>
                                    <span>Level 3: {totalSub2Count}টি টপিক</span>
                                  </div>
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => handleEditPrep(prep)}
                                  className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>এডিট</span>
                                </button>
                                <button
                                  onClick={() => handleDeletePrep(prep.id, prep.bnName)}
                                  className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Sub-subjects reorder list */}
                            {(prep.subSubjects || []).length > 0 && (
                              <div className="pt-2 border-t border-slate-100 space-y-1.5">
                                {prep.subSubjects!.map((subItem, sIdx) => (
                                  <div
                                    key={subItem.id || sIdx}
                                    className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/70 px-2.5 py-1 rounded-xl text-[11px] font-bold text-slate-700"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="text-[10px] font-mono text-slate-400 shrink-0">#{sIdx + 1}</span>
                                      <span className="truncate">{subItem.name}</span>
                                    </div>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      <button
                                        type="button"
                                        disabled={sIdx === 0}
                                        onClick={() => handleMovePrepSubSubjectInList(idx, sIdx, "up")}
                                        className="p-1 hover:bg-white text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="উপরে তুলুন"
                                      >
                                        <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={sIdx === prep.subSubjects!.length - 1}
                                        onClick={() => handleMovePrepSubSubjectInList(idx, sIdx, "down")}
                                        className="p-1 hover:bg-white text-slate-600 hover:text-purple-700 disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="নিচে নামান"
                                      >
                                        <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeletePrepSubSubjectInList(idx, sIdx)}
                                        className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg cursor-pointer ml-0.5"
                                        title="সাব-সাবজেক্ট ডিলিট করুন"
                                      >
                                        <Trash2 className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
              </div>

              {/* ========================================================= */}
              {/* 2. ADD / EDIT PREPARATION HUB QUESTION PAPER              */}
              {/* ========================================================= */}
              <div ref={prepBuilderRef} className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-5 scroll-mt-4">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 stroke-[2.2px]" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800 tracking-tight">
                        {prepPaperEditingId ? "প্রিপারেশন হাবের প্রশ্নপত্র এডিট করুন" : "প্রিপারেশন হাবে নতুন প্রশ্নপত্র তৈরি করুন"}
                      </h3>
                      <p className="text-[11px] font-bold text-slate-400">
                        এখানে তৈরি প্রশ্নপত্র লাইভ/আসন্ন/আর্কাইভ এক্সাম লিস্টে দেখাবে না — শুধুমাত্র প্রিপারেশন হাবের ভেতরে থাকবে (কোনো তারিখ বা সময়সূচির প্রয়োজন নেই)।
                      </p>
                    </div>
                  </div>

                  {prepPaperEditingId && (
                    <button
                      type="button"
                      onClick={resetPrepPaperForm}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                      বাতিল করুন
                    </button>
                  )}
                </div>

                <form onSubmit={handleSavePrepPaper} className="space-y-5">
                  {/* Title & Topic */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ১. প্রশ্নপত্রের শিরোনাম (Title) *
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: বাংলা ব্যাকরণ — ধ্বনি ও বর্ণ টেস্ট ০১"
                        value={prepPaperTitle}
                        onChange={(e) => setPrepPaperTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ২. টপিক / বিবরণ (ঐচ্ছিক)
                      </label>
                      <input
                        type="text"
                        placeholder="যেমন: ধ্বনি ও বর্ণ, সন্ধি, সমাস ইত্যাদি"
                        value={prepPaperTopic}
                        onChange={(e) => setPrepPaperTopic(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Prep Subject & Sub-Subject */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ৩. প্রিপারেশন সাবজেক্ট (Prep Subject) *
                      </label>
                      <select
                        value={paperPrepSubjectId}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPaperPrepSubjectId(val);
                          const list = getAdminSubOptions("prep_hub", val);
                          setPaperPrepSubSubject(list.length > 0 ? list[0].id : "");
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800 cursor-pointer"
                        required
                      >
                        {prepSubjectsList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.bnName || s.name} {s.sub ? `(${s.sub})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    {(() => {
                      const list = getAdminSubOptions("prep_hub", paperPrepSubjectId);
                      const hasSubs = list.length > 0;
                      return (
                        <div className="space-y-1.5">
                          <label className={`text-[11px] font-extrabold uppercase block pl-1 ${hasSubs ? "text-[#129AE8]" : "text-slate-400"}`}>
                            ৩.১ সাব-সাবজেক্ট / পেপার (Sub-Subject) {hasSubs ? "*" : "(প্রযোজ্য নয়)"}
                          </label>
                          <select
                            value={hasSubs ? paperPrepSubSubject : ""}
                            disabled={!hasSubs}
                            onChange={(e) => setPaperPrepSubSubject(e.target.value)}
                            className={`w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold focus:outline-none transition-all ${
                              hasSubs
                                ? "bg-blue-50/50 border border-blue-200/90 focus:border-[#129AE8] focus:ring-2 focus:ring-[#129AE8]/20 text-slate-800 cursor-pointer"
                                : "bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed opacity-60"
                            }`}
                            required={hasSubs}
                          >
                            {hasSubs ? (
                              list.map((s) => (
                                <option key={s.id} value={s.id}>{s.name}</option>
                              ))
                            ) : (
                              <option value="">কোনো সাব-সাবজেক্ট নেই (সরাসরি যুক্ত হবে)</option>
                            )}
                          </select>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Bulk JSON Import Drawer */}
                  <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Upload className="w-4 h-4 text-[#129AE8]" />
                        <span className="text-xs font-black text-slate-800">
                          ৪. প্রশ্ন যুক্ত করার দ্রুত মাধ্যম (JSON ফাইল / পেস্ট অথবা সার্ভার ব্যাংক)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPrepPaperBulkJsonOpen(!prepPaperBulkJsonOpen)}
                        className="px-3 py-1.5 bg-white hover:bg-blue-50 border border-blue-200 text-[#129AE8] rounded-xl text-xs font-black transition-all cursor-pointer"
                      >
                        {prepPaperBulkJsonOpen ? "JSON বক্স বন্ধ করুন" : "📥 JSON দিয়ে একসাথে প্রশ্ন যোগ করুন"}
                      </button>
                    </div>

                    {prepPaperBulkJsonOpen && (
                      <div className="space-y-3 pt-2 border-t border-slate-200">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-500">
                            ফরম্যাট: <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200">[{"{ question, options: [...], correctIndex: 0, explanation, subject }"}]</code>
                          </span>
                          <label className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-black cursor-pointer inline-flex items-center gap-1.5">
                            <Upload className="w-3.5 h-3.5" />
                            <span>.JSON ফাইল আপলোড</span>
                            <input
                              type="file"
                              accept=".json,application/json"
                              className="hidden"
                              onChange={(ev) => {
                                const file = ev.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  const content = String(reader.result || "");
                                  setPrepPaperBulkJsonText(content);
                                  handlePrepPaperBulkJsonImport(content);
                                };
                                reader.readAsText(file);
                                ev.target.value = "";
                              }}
                            />
                          </label>
                        </div>

                        <textarea
                          rows={5}
                          value={prepPaperBulkJsonText}
                          onChange={(e) => setPrepPaperBulkJsonText(e.target.value)}
                          placeholder='[{"question":"বাংলাদেশের রাজধানী কোনটি?","options":["ঢাকা","খুলনা","সিলেট","রাজশাহী"],"correctIndex":0,"explanation":"ঢাকা বাংলাদেশের রাজধানী।"}]'
                          className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl p-3 text-xs font-mono text-slate-800 focus:outline-none"
                        />

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handlePrepPaperBulkJsonImport(prepPaperBulkJsonText)}
                            className="px-4 py-2 bg-[#129AE8] hover:bg-blue-700 text-white font-black text-xs rounded-xl cursor-pointer"
                          >
                            JSON প্রশ্নগুলো যুক্ত করুন
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Question Picker */}
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-[#129AE8]" />
                        <span>৫. এমসিকিউ ভান্ডার থেকে প্রশ্ন সার্চ ও যোগ করুন:</span>
                      </h4>

                      <div className="flex items-center gap-2 shrink-0 flex-wrap">
                        {[10, 20, 50, 100, 200].map((cnt) => (
                          <button
                            key={cnt}
                            type="button"
                            onClick={() => setPrepPaperTargetCount(cnt)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer ${
                              prepPaperTargetCount === cnt
                                ? "bg-slate-800 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                          >
                            {cnt} টি
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount)}
                          disabled={prepPaperLoadingQuestions}
                          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${prepPaperLoadingQuestions ? "animate-spin" : ""}`} />
                          <span>{prepPaperLoadingQuestions ? "লোড হচ্ছে..." : "🔍 প্রশ্ন লোড করুন"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handlePrepPaperAutoFill}
                          disabled={prepPaperLoadingQuestions}
                          className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] font-extrabold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Auto Fill</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pl-0.5">
                        <span>সাবজেক্ট ফিল্টার (একাধিক সাবজেক্ট সিলেক্ট করা যাবে):</span>
                        <span className="text-[#129AE8] font-extrabold">
                          {prepPaperSearchSubjects.length === 0 || prepPaperSearchSubjects.includes("All")
                            ? "সকল বিষয় (All)"
                            : `সিলেক্টেড: ${prepPaperSearchSubjects.length} টি বিষয়`}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200/80 rounded-2xl max-h-32 overflow-y-auto">
                        <button
                          type="button"
                          onClick={() => togglePrepPaperSearchSubject("All")}
                          className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer ${
                            prepPaperSearchSubjects.length === 0 || prepPaperSearchSubjects.includes("All")
                              ? "bg-purple-600 text-white shadow-2xs"
                              : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          🌐 সকল বিষয় (All)
                        </button>

                        {SUBJECTS.filter((s) => s !== "BCS Health Question").map((s) => {
                          const isSelected = !prepPaperSearchSubjects.includes("All") && prepPaperSearchSubjects.includes(s);
                          return (
                            <button
                              type="button"
                              key={s}
                              onClick={() => togglePrepPaperSearchSubject(s)}
                              className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 ${
                                isSelected
                                  ? "bg-[#129AE8] text-white shadow-2xs"
                                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                              <span>{s}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="প্রশ্ন, গণিত সমীকরণ বা কীওয়ার্ড দিয়ে সার্চ করুন..."
                      value={prepPaperSearchQuery}
                      onChange={(e) => setPrepPaperSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none focus:border-[#129AE8]"
                    />

                    {prepPaperHasFetched && (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-blue-50/70 border border-blue-200/80 rounded-xl">
                          <span className="text-xs font-extrabold text-slate-800">
                            লোডকৃত প্রশ্ন: <strong className="text-[#129AE8]">{prepPaperAvailableQuestions.length}</strong> টি
                          </span>
                          <button
                            type="button"
                            onClick={handlePrepPaperSelectAllAvailable}
                            disabled={prepPaperAvailableQuestions.length === 0}
                            className="px-3 py-1.5 bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-200 text-white font-black text-xs rounded-xl cursor-pointer flex items-center gap-1.5"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>সিলেক্ট অল (সব যোগ করুন)</span>
                          </button>
                        </div>

                        <div className="max-h-64 overflow-y-auto border border-slate-100 rounded-2xl bg-slate-50/50 p-2 space-y-1.5">
                          {prepPaperAvailableQuestions.length === 0 ? (
                            <div className="p-4 text-center text-xs font-bold text-slate-400">
                              কোনো প্রশ্ন পাওয়া যায়নি।
                            </div>
                          ) : (
                            prepPaperAvailableQuestions.map((q, idx) => {
                              const isAdded = prepPaperQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === q.question);
                              const rawQSub = q.subject || q.subjectName || "General";
                              return (
                                <div key={q.id || idx} className="bg-white p-2.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-2xs">
                                  <div className="text-xs text-slate-800 font-semibold flex-1 flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[10px] font-extrabold text-[#129AE8] bg-blue-50 px-1.5 py-0.5 rounded shrink-0">
                                      {rawQSub}
                                    </span>
                                    <div className="space-y-1">
                                      <MathRenderer content={q.question || q.questionText} />
                                      <QuestionMedia media={q.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleAddQuestionToPrepPaper(q)}
                                    disabled={isAdded}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-black shrink-0 cursor-pointer ${
                                      isAdded
                                        ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    }`}
                                  >
                                    {isAdded ? "যুক্ত আছে ✓" : "+ যোগ করুন"}
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Selected Questions Preview */}
                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <Check className="w-4 h-4 text-emerald-600" />
                        <span>৬. প্রশ্নপত্রে যুক্ত প্রশ্নসমূহ ({toBanglaDigits(prepPaperQuestions.length)} টি):</span>
                      </h4>
                      {prepPaperQuestions.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            requestDeleteConfirmation({
                              title: "সব প্রশ্ন পরিষ্কার করার সতর্কবার্তা",
                              itemName: `${toBanglaDigits(prepPaperQuestions.length)} টি যুক্ত প্রশ্ন`,
                              message: "আপনি কি নিশ্চিত যে প্রশ্নপত্র থেকে যুক্ত করা সবগুলো প্রশ্ন একসাথে মুছে ফেলতে চান?",
                              confirmLabel: "হ্যাঁ, সব মুছুন",
                              onConfirm: () => setPrepPaperQuestions([]),
                            });
                          }}
                          className="text-[11px] font-extrabold text-rose-600 hover:underline cursor-pointer"
                        >
                          সব প্রশ্ন পরিষ্কার করুন
                        </button>
                      )}
                    </div>

                    {prepPaperLoadingQuestions && prepPaperQuestions.length === 0 ? (
                      <div className="p-6 border-2 border-dashed border-blue-200 bg-blue-50/40 rounded-2xl text-center text-xs font-bold text-[#129AE8] flex items-center justify-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>প্রশ্নসমূহ লোড হচ্ছে...</span>
                      </div>
                    ) : prepPaperQuestions.length === 0 ? (
                      <div className="p-5 border-2 border-dashed border-slate-200 rounded-2xl text-center text-xs font-bold text-slate-400">
                        এখনো কোনো প্রশ্ন যুক্ত হয়নি। উপরের JSON ইমপোর্ট অথবা এমসিকিউ ভান্ডার থেকে প্রশ্ন যোগ করুন।
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                        {prepPaperQuestions.map((pq, idx) => (
                          <div key={idx} className="bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between gap-3">
                            <div className="text-xs text-slate-800 font-bold flex items-center gap-2 min-w-0">
                              <span className="w-6 h-6 bg-blue-100 text-[#129AE8] rounded-full flex items-center justify-center text-[10px] font-black shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0 truncate space-y-1">
                                <MathRenderer content={pq.question || pq.questionText} />
                                <QuestionMedia media={pq.questionImage} variant="option" alt="প্রশ্নের চিত্র" />
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                const preview = String(pq.question || pq.questionText || "").replace(/<[^>]+>/g, "").slice(0, 70);
                                requestDeleteConfirmation({
                                  title: "প্রশ্ন সরানোর সতর্কবার্তা",
                                  itemName: preview ? `#${idx + 1}: ${preview}` : `প্রশ্ন #${idx + 1}`,
                                  message: "আপনি কি নিশ্চিত যে এই প্রশ্নটি প্রশ্নপত্রের তালিকা থেকে সরিয়ে ফেলতে চান?",
                                  confirmLabel: "হ্যাঁ, সরান",
                                  onConfirm: () => setPrepPaperQuestions((prev) => prev.filter((_, i) => i !== idx)),
                                });
                              }}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg shrink-0 cursor-pointer"
                              title="সরান"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Submit */}
                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={prepPaperSaving}
                      className="bg-[#129AE8] hover:bg-blue-700 disabled:bg-slate-400 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl active:scale-95 transition-all shadow-md shadow-blue-600/20 cursor-pointer flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>
                        {prepPaperSaving
                          ? "সংরক্ষণ হচ্ছে..."
                          : prepPaperEditingId
                          ? "প্রশ্নপত্র আপডেট করুন"
                          : "প্রিপারেশন হাবে যুক্ত করুন"}
                      </span>
                    </button>
                  </div>
                </form>
              </div>

              {/* ========================================================= */}
              {/* 3. SAVED PREPARATION HUB PAPERS LIST                      */}
              {/* ========================================================= */}
              <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#129AE8]" />
                    <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                      প্রিপারেশন হাবের সংরক্ষিত প্রশ্নপত্র ({toBanglaDigits(prepHubPapers.length)} টি)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={async () => {
                        setPrepPaperSyncing(true);
                        try {
                          const [refreshed, counts] = await Promise.all([
                            fetchExamPapersFromDb(true),
                            fetchExamParticipantCountsFromDb(true),
                          ]);
                          setExamPapers(refreshed);
                          setExamPapersLoaded(true);
                          if (counts) setExamParticipantCounts(counts);
                          triggerNotification("success", "✅ সার্ভার থেকে প্রিপারেশন হাব প্রশ্নপত্র সিঙ্ক সম্পন্ন হয়েছে!");
                        } catch {
                          triggerNotification("error", "⚠️ সিঙ্ক করতে সমস্যা হয়েছে।");
                        } finally {
                          setPrepPaperSyncing(false);
                        }
                      }}
                      disabled={prepPaperSyncing}
                      className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] text-xs font-black rounded-xl cursor-pointer flex items-center gap-1.5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${prepPaperSyncing ? "animate-spin" : ""}`} />
                      <span>{prepPaperSyncing ? "সিঙ্ক হচ্ছে..." : "সিঙ্ক্রোনাইজ"}</span>
                    </button>

                    <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                      {[20, 50, 100].map((lim) => (
                        <button
                          key={lim}
                          type="button"
                          onClick={() => setPrepPaperDisplayLimit(lim)}
                          className={`px-2 py-1 text-xs font-black rounded-lg cursor-pointer ${
                            prepPaperDisplayLimit === lim ? "bg-[#129AE8] text-white" : "text-slate-600 hover:bg-slate-200/60"
                          }`}
                        >
                          {lim}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Filter Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
                  <select
                    value={prepPaperFilterSubject}
                    onChange={(e) => {
                      setPrepPaperFilterSubject(e.target.value);
                      setPrepPaperFilterSub("all");
                    }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8] cursor-pointer"
                  >
                    <option value="all">সকল সাবজেক্ট ({prepHubPapers.length} টি)</option>
                    {prepSubjectsList.map((s) => (
                      <option key={s.id} value={s.id}>{s.bnName || s.name}</option>
                    ))}
                  </select>

                  <select
                    value={prepPaperFilterSub}
                    onChange={(e) => setPrepPaperFilterSub(e.target.value)}
                    disabled={prepPaperFilterSubject === "all"}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8] cursor-pointer disabled:opacity-50"
                  >
                    <option value="all">সকল সাব-সাবজেক্ট</option>
                    {prepPaperFilterSubject !== "all" &&
                      getAdminSubOptions("prep_hub", prepPaperFilterSubject).map((sub) => (
                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                      ))}
                  </select>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={prepPaperSearchText}
                      onChange={(e) => setPrepPaperSearchText(e.target.value)}
                      placeholder="শিরোনাম বা টপিক দিয়ে খুঁজুন..."
                      className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8]"
                    />
                    {prepPaperSearchText && (
                      <button
                        type="button"
                        onClick={() => setPrepPaperSearchText("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Sorted List (Question Bank style — no Live/Upcoming/Archive, no date) */}
                {(() => {
                  const filteredPrep = prepHubPapers.filter((p) => {
                    if (prepPaperFilterSubject !== "all") {
                      const matchedSubject = prepSubjectsList.find((s) => s.id === prepPaperFilterSubject);
                      const validKeys = new Set(
                        [
                          prepPaperFilterSubject.toLowerCase(),
                          matchedSubject?.name?.toLowerCase(),
                          matchedSubject?.bnName?.toLowerCase()
                        ].filter(Boolean) as string[]
                      );
                      if (!validKeys.has((p.course || "").trim().toLowerCase())) return false;
                    }
                    if (prepPaperFilterSub !== "all") {
                      const subLow = prepPaperFilterSub.trim().toLowerCase();
                      const pSub = (p.subSubject || p.subject || "").trim().toLowerCase();
                      if (!pSub.includes(subLow) && pSub !== subLow) return false;
                    }
                    if (prepPaperSearchText.trim()) {
                      const q = prepPaperSearchText.trim().toLowerCase();
                      const matchTitle = (p.title || "").toLowerCase().includes(q);
                      const matchTopic = (p.topic || "").toLowerCase().includes(q);
                      const matchSub = (p.subSubject || "").toLowerCase().includes(q);
                      if (!matchTitle && !matchTopic && !matchSub) return false;
                    }
                    return true;
                  });

                  const visiblePrep = filteredPrep.slice(0, prepPaperDisplayLimit);

                  if (visiblePrep.length === 0) {
                    return (
                      <div className="p-8 text-center text-xs font-bold text-slate-400 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                        প্রিপারেশন হাবে এখনো কোনো প্রশ্নপত্র যুক্ত হয়নি। উপরের ফর্ম থেকে যুক্ত করুন।
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3">
                      {visiblePrep.map((paper) => {
                        const qCount = paper.questionCount || paper.questions?.length || 0;
                        const resolvedParentLabel =
                          prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.bnName ||
                          prepSubjectsList.find((p) => p.id === paper.course || p.name === paper.course)?.name ||
                          paper.course;
                        const rawSub = (paper.subSubject || "").trim();
                        const resolvedSubObj = rawSub
                          ? getAdminSubOptions("prep_hub", resolveAdminCourseId("prep_hub", paper.course)).find(
                              (o) => o.id.toLowerCase() === rawSub.toLowerCase() || o.name.toLowerCase() === rawSub.toLowerCase()
                            )
                          : undefined;
                        const subLabel = resolvedSubObj?.name || rawSub;

                        return (
                          <div
                            key={paper.id}
                            onClick={() => handleViewExamPaperDetails(paper)}
                            className="p-4 bg-slate-50/80 border border-slate-200/80 hover:border-blue-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all cursor-pointer group"
                          >
                            <div className="space-y-1.5 text-left">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[10px] font-black text-[#129AE8] bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">
                                  প্রিপারেশন হাব
                                </span>
                                {resolvedParentLabel && (
                                  <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 border border-purple-200 px-2.5 py-0.5 rounded-full">
                                    {resolvedParentLabel}
                                  </span>
                                )}
                                {subLabel && subLabel !== "all" && subLabel !== "none" && subLabel.toLowerCase() !== (resolvedParentLabel || "").toLowerCase() && (
                                  <span className="text-[10px] font-extrabold text-slate-700 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full">
                                    {subLabel}
                                  </span>
                                )}
                                {paper.examNumber && paper.examNumber.trim() !== "" && (
                                  <span className="text-[10px] font-black text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                                    পরীক্ষা নং- {paper.examNumber.trim()}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#129AE8] transition-colors">
                                {paper.title}
                              </h4>

                              {paper.topic && paper.topic.trim() !== "" && (
                                <p className="text-[11px] font-semibold text-slate-600 leading-snug">
                                  <span className="font-extrabold text-[#129AE8]">টপিক:</span> {paper.topic}
                                </p>
                              )}

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
                                  {toBanglaDigits(qCount)}টি প্রশ্ন
                                </span>
                                <span className="text-[11px] font-black px-2.5 py-0.5 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 inline-flex items-center gap-1">
                                  <Users className="w-3 h-3 shrink-0" />
                                  <span>রিয়েল দিয়েছে: {toBanglaDigits(examParticipantCounts[paper.id] || 0)} জন</span>
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleViewExamPaperDetails(paper)}
                                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#129AE8] text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>দেখুন</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEditPrepPaper(paper)}
                                className="px-3 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-extrabold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteExamPaper(paper.id, paper.title)}
                                className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                                title="ডিলেট করুন"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

            </div>
  );
}
