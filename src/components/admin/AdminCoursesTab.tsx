"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import { Plus, Trash2, X, Compass, Pencil, ArrowUp, ArrowDown, Layers, Briefcase } from "lucide-react";
import { saveAppSettingsToDb } from "@/src/lib/app_settings";
import { SubCategoryItem, SUB_SUBJECT_BG_PRESETS, SUB_SUBJECT_BADGE_PRESETS, SUB_SUBJECT_BADGE_QUICK_TEXTS, SUB_SUBJECT_ICON_OPTIONS, resolveSubSubjectBgPreset, resolveSubSubjectBadgePreset } from "@/src/lib/courses_and_subjects";
import CourseSubSubjectCard, { renderCourseSubIcon } from "@/src/components/CourseSubSubjectCard";
import { renderPrepIcon } from "@/src/components/admin/admin_helpers";

export default function AdminCoursesTab() {
  const {
    appSettings,
    courseFormBg,
    courseFormDesc,
    courseFormIcon,
    courseFormIconColor,
    courseFormId,
    courseFormName,
    courseFormSerial,
    courseFormSubSubjects,
    courseFormTitle,
    coursesList,
    editingCourseId,
    handleCancelCourseEdit,
    handleDeleteCourse,
    handleEditCourse,
    handleMoveCourseSerial,
    handleMoveCourseSubSubjectInList,
    handleSaveCourse,
    requestDeleteConfirmation,
    setAppSettings,
    setCourseFormBg,
    setCourseFormDesc,
    setCourseFormIcon,
    setCourseFormIconColor,
    setCourseFormId,
    setCourseFormName,
    setCourseFormSerial,
    setCourseFormSubSubjects,
    setCourseFormTitle,
    triggerNotification,
  } = useAdminContext();

  return (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-left">
              
              {/* Left Column: Add/Edit Course Form */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0">
                        <Compass className="w-4 h-4 stroke-[2.5px]" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                          {editingCourseId ? "কোর্স এডিট করুন" : "নতুন কোর্স যোগ করুন"}
                        </h3>
                        <p className="text-[10px] text-slate-400 font-bold">
                          {editingCourseId ? "কোর্সের তথ্য সংশোধন করুন" : "হোম পেজে 'Our Courses' এ প্রদর্শনের জন্য"}
                        </p>
                      </div>
                    </div>
                    {editingCourseId && (
                      <button
                        onClick={handleCancelCourseEdit}
                        className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveCourse} className="space-y-3.5">
                    {/* Serial Order & ID */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          সিরিয়াল (Serial) *
                        </label>
                        <input 
                          type="number"
                          min={1}
                          value={courseFormSerial}
                          onChange={(e) => setCourseFormSerial(parseInt(e.target.value) || 1)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                          required
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          কোর্স আইডি (ID)
                        </label>
                        <input 
                          type="text"
                          placeholder="যেমন: office_assistant"
                          value={courseFormId}
                          onChange={(e) => setCourseFormId(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3.5 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                        />
                      </div>
                    </div>

                    {/* Name */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        কোর্সের নাম (Course Short Name) *
                      </label>
                      <input 
                        type="text"
                        placeholder="যেমন: অফিস সহায়ক (Office Assistant)"
                        value={courseFormName}
                        onChange={(e) => setCourseFormName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    {/* Title */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        কোর্স ফুল টাইটেল (Title) *
                      </label>
                      <input 
                        type="text"
                        placeholder="যেমন: অফিস সহকারী ও কম্পিউটার অপারেটর প্রস্তুতি"
                        value={courseFormTitle}
                        onChange={(e) => setCourseFormTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-semibold focus:outline-none transition-all text-slate-800"
                        required
                      />
                    </div>

                    {/* Description */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        বিবরণ (Description)
                      </label>
                      <textarea 
                        rows={2}
                        placeholder="কোর্স সম্পর্কে সংক্ষিপ্ত বিবরণ লিখুন..."
                        value={courseFormDesc}
                        onChange={(e) => setCourseFormDesc(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-4 py-2 text-xs font-semibold focus:outline-none transition-all text-slate-800"
                      />
                    </div>

                    {/* Icon */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        আইকন (Icon) *
                      </label>
                      <select
                        value={courseFormIcon}
                        onChange={(e) => setCourseFormIcon(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                      >
                        <option value="BookOpen">📖 BookOpen</option>
                        <option value="Compass">🧭 Compass</option>
                        <option value="Briefcase">💼 Briefcase</option>
                        <option value="GraduationCap">🎓 GraduationCap</option>
                        <option value="Award">🏆 Award</option>
                        <option value="Building2">🏢 Building</option>
                        <option value="Users">👥 Users</option>
                        <option value="CheckCircle">✅ CheckCircle</option>
                      </select>
                    </div>

                    {/* Color Presets */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          ব্যাকগ্রাউন্ড কালার
                        </label>
                        <select
                          value={courseFormBg}
                          onChange={(e) => setCourseFormBg(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <option value="bg-blue-50">Orange Light (bg-blue-50)</option>
                          <option value="bg-[#EDF7FD]">Warm Peach (bg-[#EDF7FD])</option>
                          <option value="bg-purple-50">Purple Light (bg-purple-50)</option>
                          <option value="bg-blue-50">Blue Light (bg-blue-50)</option>
                          <option value="bg-emerald-50">Emerald Light (bg-emerald-50)</option>
                          <option value="bg-rose-50">Rose Light (bg-rose-50)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          আইকন কালার
                        </label>
                        <select
                          value={courseFormIconColor}
                          onChange={(e) => setCourseFormIconColor(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 cursor-pointer"
                        >
                          <option value="text-blue-700">Orange (text-blue-700)</option>
                          <option value="text-purple-600">Purple (text-purple-600)</option>
                          <option value="text-blue-600">Blue (text-blue-600)</option>
                          <option value="text-emerald-600">Emerald (text-emerald-600)</option>
                          <option value="text-rose-600">Rose (text-rose-600)</option>
                        </select>
                      </div>
                    </div>

                    {/* SUB-SUBJECTS EDITOR (Level 2 & Level 3) FOR OUR COURSES */}
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                            <Layers className="w-4 h-4 text-[#129AE8]" />
                            <span>সাব-সাবজেক্ট ও অধ্যায়সমূহ (Sub-Subjects)</span>
                          </h4>
                          <p className="text-[10px] text-slate-400 font-bold">
                            এখান থেকে সাব-সাবজেক্ট যোগ, এডিট, ডিলিট ও উপরে-নিচে সাজাতে পারবেন
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const defaultBgPreset = SUB_SUBJECT_BG_PRESETS[courseFormSubSubjects.length % SUB_SUBJECT_BG_PRESETS.length];
                            const newSub: SubCategoryItem = {
                              id: `course_sub_${Date.now()}`,
                              name: "",
                              sub: "",
                              bannerTitle: "",
                              bannerSubtitle: "",
                              icon: "GraduationCap",
                              badgeText: "",
                              badgeColor: "red",
                              bgColor: defaultBgPreset.key,
                              serial: courseFormSubSubjects.length + 1,
                              subCategories2: []
                            };
                            setCourseFormSubSubjects([...courseFormSubSubjects, newSub]);
                          }}
                          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#129AE8] font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1 cursor-pointer active:scale-95 shrink-0 border border-blue-200/80"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                          <span>সাব-সাবজেক্ট</span>
                        </button>
                      </div>

                      <div className="space-y-3.5 max-h-[680px] overflow-y-auto pr-1">
                        {courseFormSubSubjects.length === 0 ? (
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-4 text-center text-slate-400 text-xs font-semibold">
                            কোনো সাব-সাবজেক্ট যুক্ত করা হয়নি। প্রয়োজন হলে উপরের &apos;+ সাব-সাবজেক্ট&apos; বাটনে ক্লিক করুন।
                          </div>
                        ) : (
                          courseFormSubSubjects.map((subItem, sIdx) => (
                            <div key={subItem.id || sIdx} className="bg-slate-50 border border-slate-200/90 rounded-2xl p-3 space-y-3">
                              {/* Header: Up/Down Serial Move + Index + Main Title + Delete */}
                              <div className="flex items-center gap-1.5">
                                <div className="flex flex-col gap-0.5 bg-white border border-slate-200 rounded-lg p-0.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={sIdx === 0}
                                    onClick={() => {
                                      if (sIdx === 0) return;
                                      const updated = [...courseFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx - 1];
                                      updated[sIdx - 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-blue-50 text-slate-600 hover:text-[#129AE8] disabled:opacity-25 rounded cursor-pointer"
                                    title="উপরে তুলুন"
                                  >
                                    <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={sIdx === courseFormSubSubjects.length - 1}
                                    onClick={() => {
                                      if (sIdx === courseFormSubSubjects.length - 1) return;
                                      const updated = [...courseFormSubSubjects];
                                      const temp = updated[sIdx];
                                      updated[sIdx] = updated[sIdx + 1];
                                      updated[sIdx + 1] = temp;
                                      updated.forEach((s, i) => { s.serial = i + 1; });
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="p-0.5 hover:bg-blue-50 text-slate-600 hover:text-[#129AE8] disabled:opacity-25 rounded cursor-pointer"
                                    title="নিচে নামান"
                                  >
                                    <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                  </button>
                                </div>

                                <span className="text-[10px] font-mono font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded-md border border-slate-200 shrink-0">
                                  #{sIdx + 1}
                                </span>

                                <input
                                  type="text"
                                  placeholder="মেইন টাইটেল (যেমন: ৫২ তম বিসিএস প্রস্তুতি)"
                                  value={subItem.name}
                                  onChange={(e) => {
                                    const updated = [...courseFormSubSubjects];
                                    updated[sIdx] = { ...updated[sIdx], name: e.target.value };
                                    setCourseFormSubSubjects(updated);
                                  }}
                                  className="flex-1 min-w-0 bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                                />

                                <button
                                  type="button"
                                  onClick={() => {
                                    requestDeleteConfirmation({
                                      title: "কোর্স সাব-সাবজেক্ট ডিলেট সতর্কবার্তা",
                                      itemName: subItem.name || `সাব-সাবজেক্ট #${sIdx + 1}`,
                                      message: `আপনি কি নিশ্চিত যে "${subItem.name || `সাব-সাবজেক্ট #${sIdx + 1}`}" ডিলেট করতে চান?`,
                                      onConfirm: () => {
                                        const updated = courseFormSubSubjects
                                          .filter((_, i) => i !== sIdx)
                                          .map((s, i) => ({ ...s, serial: i + 1 }));
                                        setCourseFormSubSubjects(updated);
                                      },
                                    });
                                  }}
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-all shrink-0 cursor-pointer"
                                  title="সাব-সাবজেক্ট ডিলিট করুন"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Live Card Preview */}
                              <div className="bg-white/80 border border-slate-200/70 rounded-2xl p-2.5 flex flex-col gap-1.5">
                                <span className="text-[10px] font-extrabold text-slate-500 pl-0.5">
                                  লাইভ কার্ড প্রিভিউ:
                                </span>
                                <div className="max-w-[230px]">
                                  <CourseSubSubjectCard subItem={subItem} index={sIdx} preview />
                                </div>
                              </div>

                              {/* Banner Title & Banner Subtitle */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                    ব্যানার টাইটেল (উপরের সাদা লেখা)
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="যেমন: ৫২ তম"
                                    value={subItem.bannerTitle || ""}
                                    onChange={(e) => {
                                      const updated = [...courseFormSubSubjects];
                                      updated[sIdx] = { ...updated[sIdx], bannerTitle: e.target.value };
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                    ব্যানার সাব-টাইটেল (ছোট সাদা লেখা)
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="যেমন: বিসিএস প্রস্তুতি"
                                    value={subItem.bannerSubtitle ?? subItem.sub ?? ""}
                                    onChange={(e) => {
                                      const updated = [...courseFormSubSubjects];
                                      updated[sIdx] = {
                                        ...updated[sIdx],
                                        bannerSubtitle: e.target.value,
                                        sub: e.target.value,
                                      };
                                      setCourseFormSubSubjects(updated);
                                    }}
                                    className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none"
                                  />
                                </div>
                              </div>

                              {/* Badge Text + Quick Presets */}
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  <label className="text-[10px] font-extrabold text-slate-500 pl-0.5">
                                    ব্যাজ টেক্সট (উপরের কোণায়)
                                  </label>
                                  {subItem.badgeText && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = [...courseFormSubSubjects];
                                        updated[sIdx] = { ...updated[sIdx], badgeText: "" };
                                        setCourseFormSubSubjects(updated);
                                      }}
                                      className="text-[10px] font-bold text-rose-500 hover:text-rose-600 cursor-pointer"
                                    >
                                      ব্যাজ মুছুন
                                    </button>
                                  )}
                                </div>
                                <input
                                  type="text"
                                  placeholder="যেমন: New Cycle, ফ্রি, HOT Topics"
                                  value={subItem.badgeText || ""}
                                  onChange={(e) => {
                                    const updated = [...courseFormSubSubjects];
                                    updated[sIdx] = { ...updated[sIdx], badgeText: e.target.value };
                                    setCourseFormSubSubjects(updated);
                                  }}
                                  className="w-full bg-white border border-slate-200 focus:border-[#129AE8] rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                                />
                                <div className="flex flex-wrap gap-1">
                                  {SUB_SUBJECT_BADGE_QUICK_TEXTS.map((quickText) => (
                                    <button
                                      key={quickText}
                                      type="button"
                                      onClick={() => {
                                        const updated = [...courseFormSubSubjects];
                                        updated[sIdx] = { ...updated[sIdx], badgeText: quickText };
                                        setCourseFormSubSubjects(updated);
                                      }}
                                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                                        subItem.badgeText === quickText
                                          ? "bg-slate-900 text-white border-slate-900"
                                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                                      }`}
                                    >
                                      {quickText}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Badge Color Picker (6 distinct colors) */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                  ব্যাজ কালার (৬টি অপশন)
                                </label>
                                <div className="grid grid-cols-6 gap-1.5">
                                  {SUB_SUBJECT_BADGE_PRESETS.map((badge) => {
                                    const isSelected = (subItem.badgeColor || "red") === badge.key;
                                    return (
                                      <button
                                        key={badge.key}
                                        type="button"
                                        onClick={() => {
                                          const updated = [...courseFormSubSubjects];
                                          updated[sIdx] = { ...updated[sIdx], badgeColor: badge.key };
                                          setCourseFormSubSubjects(updated);
                                        }}
                                        style={{ backgroundColor: badge.bg, color: badge.text }}
                                        className={`h-8 rounded-xl text-[9px] font-black transition-all cursor-pointer flex items-center justify-center shadow-2xs ${
                                          isSelected
                                            ? "ring-2 ring-offset-2 ring-slate-900 scale-[1.03]"
                                            : "opacity-80 hover:opacity-100"
                                        }`}
                                        title={badge.label}
                                      >
                                        {badge.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Banner Background Color Picker (4 distinct gradient colors) */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                  ব্যানার ব্যাকগ্রাউন্ড কালার (৪টি অপশন)
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                  {SUB_SUBJECT_BG_PRESETS.map((bg) => {
                                    const currentKey = resolveSubSubjectBgPreset(subItem.bgColor, sIdx).key;
                                    const isSelected = currentKey === bg.key;
                                    return (
                                      <button
                                        key={bg.key}
                                        type="button"
                                        onClick={() => {
                                          const updated = [...courseFormSubSubjects];
                                          updated[sIdx] = { ...updated[sIdx], bgColor: bg.key };
                                          setCourseFormSubSubjects(updated);
                                        }}
                                        style={{ background: bg.gradient }}
                                        className={`h-9 rounded-xl text-[10px] font-black text-white px-2 transition-all cursor-pointer flex items-center justify-center shadow-2xs ${
                                          isSelected
                                            ? "ring-2 ring-offset-2 ring-slate-900 scale-[1.02]"
                                            : "opacity-85 hover:opacity-100"
                                        }`}
                                      >
                                        {bg.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Icon Picker (used on left box & background watermark) */}
                              <div className="space-y-1.5">
                                <label className="text-[10px] font-extrabold text-slate-500 block pl-0.5">
                                  আইকন সিলেক্ট (ব্যানারের বামে ও পেছনে হালকা দেখাবে)
                                </label>
                                <div className="grid grid-cols-6 sm:grid-cols-8 gap-1.5 bg-white border border-slate-200/80 rounded-xl p-2 max-h-[120px] overflow-y-auto">
                                  {SUB_SUBJECT_ICON_OPTIONS.map((opt) => {
                                    const isSelected = (subItem.icon || "GraduationCap") === opt.key;
                                    return (
                                      <button
                                        key={opt.key}
                                        type="button"
                                        onClick={() => {
                                          const updated = [...courseFormSubSubjects];
                                          updated[sIdx] = { ...updated[sIdx], icon: opt.key };
                                          setCourseFormSubSubjects(updated);
                                        }}
                                        title={opt.label}
                                        className={`h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer border ${
                                          isSelected
                                            ? "bg-[#129AE8] text-white border-[#129AE8] shadow-xs"
                                            : "bg-slate-50 text-slate-600 border-slate-200/70 hover:bg-blue-50 hover:text-[#129AE8]"
                                        }`}
                                      >
                                        {renderCourseSubIcon(opt.key, "w-4 h-4 stroke-[2.2px]")}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Level 3 Topics inside Course Sub-Subject */}
                              <div className="bg-white border border-slate-200/60 rounded-xl p-2 space-y-2">
                                <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                                  <span>🏷️ লেভেল ৩ টপিকসমূহ (ঐচ্ছিক):</span>
                                  <span className="text-[#129AE8] font-bold">
                                    {(subItem.subCategories2 || []).length}টি টপিক
                                  </span>
                                </div>

                                {(subItem.subCategories2 || []).length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {(subItem.subCategories2 || []).map((sub2, sub2Idx) => (
                                      <span
                                        key={sub2.id || sub2Idx}
                                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 border border-blue-200 text-blue-950 rounded-lg text-[11px] font-bold"
                                      >
                                        <span>{sub2.name}</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            requestDeleteConfirmation({
                                              title: "টপিক ডিলেট সতর্কবার্তা",
                                              itemName: sub2.name,
                                              message: `আপনি কি নিশ্চিত যে "${sub2.name}" টপিকটি ডিলেট করতে চান?`,
                                              onConfirm: () => {
                                                const updated = JSON.parse(JSON.stringify(courseFormSubSubjects));
                                                if (updated[sIdx]?.subCategories2) {
                                                  updated[sIdx].subCategories2 = updated[sIdx].subCategories2.filter((_: any, i: number) => i !== sub2Idx);
                                                  setCourseFormSubSubjects(updated);
                                                }
                                              },
                                            });
                                          }}
                                          className="hover:text-rose-600 text-blue-400 p-0.5 cursor-pointer"
                                        >
                                          <X className="w-3 h-3 stroke-[3px]" />
                                        </button>
                                      </span>
                                    ))}
                                  </div>
                                )}

                                <div className="flex items-center gap-1.5">
                                  <input
                                    type="text"
                                    id={`input_course_sub2_${sIdx}`}
                                    placeholder="নতুন টপিক লিখুন..."
                                    className="flex-1 min-w-0 bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-lg px-2.5 py-1 text-xs text-slate-800 focus:outline-none"
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        const input = e.currentTarget;
                                        if (input.value.trim()) {
                                          const updated = JSON.parse(JSON.stringify(courseFormSubSubjects));
                                          if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                          updated[sIdx].subCategories2!.push({
                                            id: `sub2_${Date.now()}_${Math.random()}`,
                                            name: input.value.trim(),
                                            serial: updated[sIdx].subCategories2!.length + 1
                                          });
                                          setCourseFormSubSubjects(updated);
                                          input.value = "";
                                        }
                                      }
                                    }}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const input = document.getElementById(`input_course_sub2_${sIdx}`) as HTMLInputElement;
                                      if (input && input.value.trim()) {
                                        const updated = JSON.parse(JSON.stringify(courseFormSubSubjects));
                                        if (!updated[sIdx].subCategories2) updated[sIdx].subCategories2 = [];
                                        updated[sIdx].subCategories2!.push({
                                          id: `sub2_${Date.now()}_${Math.random()}`,
                                          name: input.value.trim(),
                                          serial: updated[sIdx].subCategories2!.length + 1
                                        });
                                        setCourseFormSubSubjects(updated);
                                        input.value = "";
                                      }
                                    }}
                                    className="px-2.5 py-1 bg-[#129AE8] hover:bg-blue-700 text-white font-bold text-[11px] rounded-lg transition-all cursor-pointer shrink-0"
                                  >
                                    + যোগ
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#129AE8] hover:bg-blue-700 text-white font-extrabold py-3 rounded-2xl text-xs sm:text-sm shadow-md shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
                    >
                      <Plus className="w-4 h-4 stroke-[3]" />
                      <span>{editingCourseId ? "কোর্স আপডেট করুন" : "কোর্স সেভ করুন"}</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: List of All Courses */}
              <div className="lg:col-span-7 space-y-4">
                {/* Toggle Card for "সকল কোর্স দেখুন" Card on Home Screen */}
                <div className="bg-white border border-slate-100 rounded-[2rem] p-4 sm:p-5 shadow-sm flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Briefcase className="w-4 h-4 text-[#129AE8] shrink-0" />
                      <h3 className="font-extrabold text-xs sm:text-sm text-slate-800">
                        হোমে &ldquo;সকল কোর্স দেখুন&rdquo; কার্ড দেখান
                      </h3>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          appSettings.showAllCoursesCard !== false
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-500 border border-slate-200"
                        }`}
                      >
                        {appSettings.showAllCoursesCard !== false ? "চালু" : "বন্ধ"}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500 leading-snug">
                      {appSettings.showAllCoursesCard !== false
                        ? "হোম স্ক্রিনে কোর্স গ্রিডের নিচে 'সকল কোর্স দেখুন' কার্ড শো করছে (জোড় কোর্সে সেন্টারে, বিজোড় কোর্সে ডান পাশে)।"
                        : "হোম স্ক্রিন থেকে 'সকল কোর্স দেখুন' কার্ড হাইড করা আছে, তাই জোড় কোর্সে নিচে কোনো ফাঁকা জায়গা থাকবে না।"}
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={appSettings.showAllCoursesCard !== false}
                    onClick={() => {
                      const nextValue = !(appSettings.showAllCoursesCard !== false);
                      const newSettings = { ...appSettings, showAllCoursesCard: nextValue };
                      setAppSettings(newSettings);
                      saveAppSettingsToDb(newSettings);
                      triggerNotification(
                        "success",
                        nextValue
                          ? "'সকল কোর্স দেখুন' কার্ড হোম স্ক্রিনে চালু করা হয়েছে।"
                          : "'সকল কোর্স দেখুন' কার্ড হোম স্ক্রিন থেকে হাইড করা হয়েছে।"
                      );
                    }}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer focus:outline-none ${
                      appSettings.showAllCoursesCard !== false ? "bg-emerald-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                        appSettings.showAllCoursesCard !== false ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#129AE8]" />
                      <h3 className="font-extrabold text-sm text-slate-800">
                        বিদ্যমান কোর্সসমূহ ({coursesList.length}টি)
                      </h3>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">
                      হোমে প্রদর্শনের সিরিয়াল অনুযায়ী সাজানো
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {coursesList.length === 0 ? (
                      <div className="text-center py-12 text-slate-400 text-xs font-semibold">
                        কোনো কোর্স যোগ করা হয়নি।
                      </div>
                    ) : (
                      coursesList.map((course, idx) => (
                        <div
                          key={course.id || idx}
                          className={`bg-slate-50/70 border ${
                            editingCourseId === course.id ? "border-[#129AE8] ring-2 ring-[#129AE8]/10" : "border-slate-100"
                          } hover:border-blue-200 rounded-2xl p-3.5 space-y-2.5 transition-all`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                              {/* Serial Move Controls */}
                              <div className="flex flex-col gap-0.5 shrink-0">
                                <button
                                  disabled={idx === 0}
                                  onClick={() => handleMoveCourseSerial(idx, "up")}
                                  className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                  title="উপরে সরান"
                                >
                                  <ArrowUp className="w-3.5 h-3.5 stroke-[2.5px]" />
                                </button>
                                <button
                                  disabled={idx === coursesList.length - 1}
                                  onClick={() => handleMoveCourseSerial(idx, "down")}
                                  className="p-1 hover:bg-white text-slate-600 disabled:opacity-30 rounded-lg transition-all cursor-pointer"
                                  title="নিচে সরান"
                                >
                                  <ArrowDown className="w-3.5 h-3.5 stroke-[2.5px]" />
                                </button>
                              </div>

                              {/* Course Icon & Details */}
                              <div className={`w-10 h-10 ${course.bg || "bg-blue-50"} rounded-xl flex items-center justify-center ${course.iconColor || "text-blue-700"} shrink-0`}>
                                {renderPrepIcon(course.icon, "w-5 h-5 stroke-[2.2px]")}
                              </div>

                              <div className="space-y-0.5 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-black text-xs text-slate-900 truncate">
                                    {course.name}
                                  </span>
                                  {(course.subSubjects || []).length > 0 && (
                                    <span className="text-[10px] font-black text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200/80">
                                      {(course.subSubjects || []).length} টি সাব-সাবজেক্ট
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] font-medium text-slate-500 truncate">
                                  {course.title}
                                </p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                onClick={() => handleEditCourse(course)}
                                className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#129AE8] font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>এডিট</span>
                              </button>
                              <button
                                onClick={() => handleDeleteCourse(course.id, course.name)}
                                className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs rounded-xl transition-all flex items-center gap-1 active:scale-95 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Sub-subjects reorderable pills directly inside Course Card */}
                          {(course.subSubjects || []).length > 0 && (
                            <div className="pt-2 border-t border-slate-200/60 space-y-1.5 pl-1">
                              <span className="text-[10px] font-extrabold text-slate-400 block">
                                সাব-সাবজেক্ট অর্ডার (উপরে/নিচে সাজান):
                              </span>
                              <div className="flex flex-col gap-1.5">
                                {course.subSubjects!.map((subItem, sIdx) => (
                                  <div
                                    key={subItem.id || sIdx}
                                    className="flex items-center justify-between gap-2 bg-white border border-slate-200/80 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-slate-700"
                                  >
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="text-[10px] font-mono text-slate-400 shrink-0">#{sIdx + 1}</span>
                                      <span
                                        style={{ background: resolveSubSubjectBgPreset(subItem.bgColor, sIdx).gradient }}
                                        className="w-5 h-5 rounded-md flex items-center justify-center text-white shrink-0"
                                      >
                                        {renderCourseSubIcon(subItem.icon || "GraduationCap", "w-3 h-3 stroke-[2.2px]")}
                                      </span>
                                      <span className="truncate">{subItem.name}</span>
                                      {subItem.badgeText && (
                                        <span
                                          style={{
                                            backgroundColor: resolveSubSubjectBadgePreset(subItem.badgeColor).bg,
                                            color: resolveSubSubjectBadgePreset(subItem.badgeColor).text,
                                          }}
                                          className="text-[9px] font-black px-1.5 py-0.5 rounded-md shrink-0"
                                        >
                                          {subItem.badgeText}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-0.5 shrink-0">
                                      <button
                                        type="button"
                                        disabled={sIdx === 0}
                                        onClick={() => handleMoveCourseSubSubjectInList(idx, sIdx, "up")}
                                        className="p-1 hover:bg-blue-50 text-slate-600 hover:text-[#129AE8] disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="উপরে তুলুন"
                                      >
                                        <ArrowUp className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={sIdx === course.subSubjects!.length - 1}
                                        onClick={() => handleMoveCourseSubSubjectInList(idx, sIdx, "down")}
                                        className="p-1 hover:bg-blue-50 text-slate-600 hover:text-[#129AE8] disabled:opacity-25 rounded-lg cursor-pointer"
                                        title="নিচে নামান"
                                      >
                                        <ArrowDown className="w-3 h-3 stroke-[2.5px]" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

            </div>
  );
}
