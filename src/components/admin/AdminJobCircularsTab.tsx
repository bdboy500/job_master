"use client";

import React from "react";
import { useAdminContext } from "./AdminContext";
import { Plus, Trash2, Check, X, Megaphone, Eye, Database, FileText, Pencil, Loader2, ArrowUp, ArrowDown, Layers, ChevronDown, Briefcase, Calendar, Newspaper, Upload, Image as ImageIcon, Copy } from "lucide-react";
import { CIRCULAR_ARTWORK_PRESETS, JOB_CIRCULARS_SUPABASE_SQL, extractGoogleDriveFileId, detectCircularFileType, getCircularPostCategoryIds, postMatchesCircularCategory, formatBanglaDateFromISO, formatCircularDeadlineDisplay, getCircularDeadlineStatus, parseBanglaDateToISO } from "@/src/lib/job_circulars";

export default function AdminJobCircularsTab() {
  const {
    circularCatActive,
    circularCatIcon,
    circularCatImageUrl,
    circularCatName,
    circularCatSerial,
    circularCategories,
    circularCategoryCounts,
    circularDeadlineInputRef,
    circularHasMore,
    circularPostActive,
    circularPostApplyUrl,
    circularPostCategoryIds,
    circularPostDeadline,
    circularPostDescription,
    circularPostFileType,
    circularPostFileUrl,
    circularPostOrganization,
    circularPostTitle,
    circularPostVacancies,
    circularPosts,
    circularTotalCount,
    circularVisibleLimit,
    editingCircularCatId,
    editingCircularPostId,
    handleCancelCircularCatEdit,
    handleCancelCircularPostEdit,
    handleCircularImageUpload,
    handleDeleteCircularCat,
    handleDeleteCircularPost,
    handleEditCircularCat,
    handleEditCircularPost,
    handleLoadMoreCirculars,
    handleMoveCircularCatSerial,
    handleSaveCircularCat,
    handleSaveCircularPost,
    handleSelectCircularLimit,
    handleToggleCircularCatActive,
    handleToggleCircularPostActive,
    isLoadingCirculars,
    isLoadingMoreCirculars,
    setCircularCatActive,
    setCircularCatIcon,
    setCircularCatImageUrl,
    setCircularCatName,
    setCircularCatSerial,
    setCircularPostActive,
    setCircularPostApplyUrl,
    setCircularPostCategoryIds,
    setCircularPostDeadline,
    setCircularPostDescription,
    setCircularPostFileType,
    setCircularPostFileUrl,
    setCircularPostOrganization,
    setCircularPostTitle,
    setCircularPostVacancies,
    setShowCircularSqlBox,
    showCircularSqlBox,
    triggerNotification,
  } = useAdminContext();

  return (
            <div className="space-y-8 animate-fade-in text-left">
              {/* Part 1: Category / Subject Horizontal Cards CRUD + Reordering */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Add / Edit Category Form */}
                <div className="lg:col-span-5 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-[#129AE8]" />
                      <span>{editingCircularCatId ? "বিজ্ঞপ্তি সাবজেক্ট এডিট করুন" : "নতুন বিজ্ঞপ্তি সাবজেক্ট যোগ করুন"}</span>
                    </h3>
                    {editingCircularCatId && (
                      <button
                        type="button"
                        onClick={() => handleCancelCircularCatEdit()}
                        className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg hover:bg-rose-100 cursor-pointer"
                      >
                        বাতিল করুন
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveCircularCat} className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="space-y-1 col-span-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">সিরিয়াল</label>
                        <input
                          type="number"
                          min={1}
                          value={circularCatSerial}
                          onChange={(e) => setCircularCatSerial(parseInt(e.target.value) || 1)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                          required
                        />
                      </div>
                      <div className="space-y-1 col-span-2">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">সাবজেক্ট / ক্যাটাগরির নাম</label>
                        <input
                          type="text"
                          placeholder="যেমন: সরকারি, ব্যাংক, রেলওয়ে"
                          value={circularCatName}
                          onChange={(e) => setCircularCatName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                          required
                        />
                      </div>
                    </div>

                    {/* Visual Card Preview (Exact 80px × 90px Home Ratio) */}
                    <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-3 flex items-center gap-4">
                      <div className="w-[80px] h-[90px] shrink-0 rounded-xl bg-white border border-blue-200 shadow-xs overflow-hidden flex flex-col text-center">
                        <div className="w-full h-[62px] bg-blue-50 flex items-center justify-center overflow-hidden shrink-0">
                          {circularCatImageUrl ? (
                            <img
                              src={circularCatImageUrl}
                              alt="Preview"
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover block"
                            />
                          ) : (
                            <Briefcase className="w-5 h-5 text-[#129AE8]" />
                          )}
                        </div>
                        <div className="w-full flex-1 bg-white px-1 flex items-center justify-center">
                          <span className="text-[11px] font-semibold text-slate-900 leading-tight line-clamp-1">
                            {circularCatName.trim() || "সাবজেক্ট"}
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs text-slate-600 flex-1 min-w-0">
                        <p className="font-extrabold text-slate-800">হোম কার্ড প্রিভিউ</p>
                        <p className="text-[11px] leading-snug text-slate-500">
                          নিচের রেডিমেড অরেঞ্জ-থিম ছবি থেকে বেছে নিন অথবা নিজস্ব ছবি আপলোড / লিংক দিন।
                        </p>
                      </div>
                    </div>

                    {/* Preset Artwork Picker */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        রেডিমেড ইলাস্ট্রেশন বাছাই করুন
                      </label>
                      <div className="grid grid-cols-4 gap-2">
                        {CIRCULAR_ARTWORK_PRESETS.map((preset) => (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => {
                              setCircularCatImageUrl(preset.imageUrl);
                              setCircularCatIcon(preset.icon);
                            }}
                            className={`rounded-xl border p-1 transition-all cursor-pointer flex flex-col items-center gap-1 ${
                              circularCatImageUrl === preset.imageUrl
                                ? "border-[#129AE8] bg-blue-50 ring-2 ring-[#129AE8]/20"
                                : "border-slate-200 bg-white hover:border-blue-200"
                            }`}
                          >
                            <img
                              src={preset.imageUrl}
                              alt={preset.label}
                              referrerPolicy="no-referrer"
                              className="w-full h-11 object-cover rounded-lg bg-[#FFF5EE]"
                            />
                            <span className="text-[9px] font-extrabold text-slate-700 line-clamp-1">
                              {preset.label.split(" ")[0]}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Image URL or Upload */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        অথবা নিজস্ব ইমেজ লিংক / আপলোড
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="/assets/circulars/govt.svg বা https://..."
                          value={circularCatImageUrl}
                          onChange={(e) => setCircularCatImageUrl(e.target.value)}
                          className="flex-1 bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none min-w-0"
                        />
                        <label className="px-3 py-2 bg-blue-50 hover:bg-blue-100 text-[#129AE8] border border-blue-200 rounded-2xl text-xs font-extrabold cursor-pointer flex items-center gap-1 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>আপলোড</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCircularImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 items-center">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">ফলব্যাক আইকন</label>
                        <select
                          value={circularCatIcon}
                          onChange={(e) => setCircularCatIcon(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        >
                          {["Landmark", "Building2", "Briefcase", "HeartHandshake", "ShieldCheck", "Shield", "GraduationCap", "FlaskConical", "Newspaper", "FileText"].map((ic) => (
                            <option key={ic} value={ic}>{ic}</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">স্ট্যাটাস</label>
                        <button
                          type="button"
                          onClick={() => setCircularCatActive(!circularCatActive)}
                          className={`w-full py-2.5 rounded-2xl text-xs font-extrabold transition-all cursor-pointer border ${
                            circularCatActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {circularCatActive ? "সক্রিয় (দেখাবে)" : "নিষ্ক্রিয় (লুকানো)"}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#129AE8] hover:bg-[#0E82C6] text-white font-extrabold text-xs py-3 rounded-2xl transition-all cursor-pointer shadow-md shadow-blue-600/20 flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>{editingCircularCatId ? "সাবজেক্ট আপডেট করুন" : "নতুন সাবজেক্ট যোগ করুন"}</span>
                    </button>
                  </form>
                </div>

                {/* Right Column: Existing Categories List + Serial Reordering */}
                <div className="lg:col-span-7 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#129AE8]" />
                        <span>বিজ্ঞপ্তি সাবজেক্ট তালিকা ও ক্রমবিন্যাস ({circularCategories.length} টি)</span>
                      </h3>
                      <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                        উপরে/নিচে তীর বাটন দিয়ে ডানে-বামে দেখানোর সিরিয়াল পরিবর্তন করুন
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {circularCategories.map((cat, idx) => (
                      <div
                        key={cat.id}
                        className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                          cat.active === false
                            ? "bg-slate-50/70 border-slate-200 opacity-65"
                            : "bg-slate-50 border-slate-200/80 hover:border-blue-200"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200/80 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleMoveCircularCatSerial(idx, "up")}
                              disabled={idx === 0}
                              className="p-1 hover:bg-blue-50 hover:text-[#129AE8] text-slate-600 disabled:opacity-25 rounded-lg cursor-pointer"
                              title="আগে নিন"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-[11px] font-black text-slate-700 min-w-[22px] text-center">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleMoveCircularCatSerial(idx, "down")}
                              disabled={idx === circularCategories.length - 1}
                              className="p-1 hover:bg-blue-50 hover:text-[#129AE8] text-slate-600 disabled:opacity-25 rounded-lg cursor-pointer"
                              title="পরে নিন"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="w-12 h-10 rounded-xl overflow-hidden bg-[#FFF5EE] border border-blue-100 shrink-0 flex items-center justify-center">
                            {cat.imageUrl ? (
                              <img
                                src={cat.imageUrl}
                                alt={cat.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Briefcase className="w-4 h-4 text-[#129AE8]" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-extrabold text-sm text-slate-900 truncate">{cat.name}</span>
                              {cat.active === false && (
                                <span className="text-[10px] font-bold bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full">
                                  লুকানো
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {circularCategoryCounts[cat.id] ?? circularPosts.filter((p) => postMatchesCircularCategory(p, cat.id)).length} টি বিজ্ঞপ্তি
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                          <button
                            type="button"
                            onClick={() => handleToggleCircularCatActive(cat.id)}
                            className={`px-2 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
                              cat.active === false
                                ? "bg-slate-200 text-slate-700 hover:bg-emerald-100 hover:text-emerald-700"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            }`}
                          >
                            {cat.active === false ? "চালু করুন" : "সক্রিয়"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleEditCircularCat(cat)}
                            className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#129AE8] font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>এডিট</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteCircularCat(cat.id, cat.name)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition-all cursor-pointer"
                            title="ডিলিট করুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Part 2: Circular Notices / Posts Management under Categories */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-5 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#129AE8]" />
                      <span>{editingCircularPostId ? "বিজ্ঞপ্তি এডিট করুন" : "নতুন চাকরির বিজ্ঞপ্তি পোস্ট করুন"}</span>
                    </h3>
                    {editingCircularPostId && (
                      <button
                        type="button"
                        onClick={handleCancelCircularPostEdit}
                        className="text-[10px] font-extrabold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-lg hover:bg-rose-100 cursor-pointer"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>

                  <form onSubmit={handleSaveCircularPost} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between pl-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase">
                          সাবজেক্ট / ক্যাটাগরি (একাধিক নির্বাচন করা যাবে)
                        </label>
                        <span className="text-[10px] font-black text-[#129AE8]">
                          {circularPostCategoryIds.length} টি নির্বাচিত
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {circularCategories.map((c) => {
                          const isSelected = circularPostCategoryIds.includes(c.id);
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setCircularPostCategoryIds((prev) =>
                                  prev.includes(c.id)
                                    ? prev.filter((id) => id !== c.id)
                                    : [...prev, c.id]
                                );
                              }}
                              className={`px-2.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 text-left transition-all cursor-pointer ${
                                isSelected
                                  ? "bg-blue-50 border-[#129AE8] text-[#129AE8] shadow-2xs"
                                  : "bg-slate-50 border-slate-200 text-slate-700 hover:border-blue-200"
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? "bg-[#129AE8] border-[#129AE8] text-white"
                                    : "bg-white border-slate-300"
                                }`}
                              >
                                {isSelected && <Check className="w-3 h-3 stroke-[3px]" />}
                              </span>
                              <span className="truncate">{c.name}</span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-[10px] font-semibold text-slate-400 pl-1">
                        উদাহরণ: &ldquo;ডিফেন্স&rdquo; ও &ldquo;সরকারি&rdquo; দুটোই সিলেক্ট করলে দুটি ক্যাটাগরিতেই বিজ্ঞপ্তিটি শো করবে।
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">বিজ্ঞপ্তির শিরোনাম</label>
                      <input
                        type="text"
                        placeholder="যেমন: বাংলাদেশ ব্যাংক অফিসার (জেনারেল) নিয়োগ ২০২৬"
                        value={circularPostTitle}
                        onChange={(e) => setCircularPostTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">প্রতিষ্ঠানের নাম</label>
                      <input
                        type="text"
                        placeholder="যেমন: বাংলাদেশ ব্যাংক / গণপ্রজাতন্ত্রী বাংলাদেশ সরকার"
                        value={circularPostOrganization}
                        onChange={(e) => setCircularPostOrganization(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">পদসংখ্যা</label>
                        <input
                          type="text"
                          placeholder="যেমন: ৩২০ জন"
                          value={circularPostVacancies}
                          onChange={(e) => setCircularPostVacancies(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                          আবেদনের শেষ তারিখ (ক্যালেন্ডার থেকে সিলেক্ট করুন)
                        </label>
                        <div className="flex items-center gap-2">
                          <div
                            onClick={() => {
                              try {
                                circularDeadlineInputRef.current?.showPicker?.();
                              } catch (e) {}
                              circularDeadlineInputRef.current?.focus();
                            }}
                            className="flex-1 flex items-center gap-2 bg-slate-50 border border-slate-200 hover:border-[#129AE8] focus-within:border-[#129AE8] rounded-2xl px-3 py-2 cursor-pointer transition-colors"
                          >
                            <Calendar className="w-4 h-4 text-[#129AE8] shrink-0" />
                            <input
                              ref={circularDeadlineInputRef}
                              type="date"
                              value={parseBanglaDateToISO(circularPostDeadline)}
                              onChange={(e) => {
                                const val = e.target.value;
                                setCircularPostDeadline(val ? formatBanglaDateFromISO(val) : "");
                              }}
                              className="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                            />
                          </div>
                          {circularPostDeadline && (
                            <button
                              type="button"
                              onClick={() => setCircularPostDeadline("")}
                              title="তারিখ মুছুন"
                              className="p-2.5 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 cursor-pointer transition-colors"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {circularPostDeadline && (
                          <div className="bg-blue-50 border border-blue-200/80 rounded-xl px-3 py-2 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-extrabold text-[#085483] flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-[#129AE8] shrink-0" />
                              <span>বাংলা প্রিভিউ: {formatCircularDeadlineDisplay(circularPostDeadline)}</span>
                            </span>
                            <span className="text-[10px] font-bold text-[#129AE8] bg-white px-2 py-0.5 rounded-md border border-blue-200">
                              সঠিক ফরম্যাট
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">
                        ফাইলের ধরন ও Google Drive লিংক (PDF / Image)
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setCircularPostFileType("pdf")}
                          className={`py-2 px-3 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            circularPostFileType === "pdf"
                              ? "bg-[#129AE8] text-white border-[#129AE8] shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>PDF ফাইল</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCircularPostFileType("image")}
                          className={`py-2 px-3 rounded-xl text-xs font-extrabold border flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                            circularPostFileType === "image"
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          <span>Image (PNG/JPG)</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        placeholder="https://drive.google.com/file/d/.../view বা সরাসরি ফাইল লিংক"
                        value={circularPostFileUrl}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCircularPostFileUrl(val);
                          if (/\.(png|jpe?g|webp|gif)(\?|$)/i.test(val)) {
                            setCircularPostFileType("image");
                          } else if (/\.pdf(\?|$)/i.test(val)) {
                            setCircularPostFileType("pdf");
                          }
                        }}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                      {extractGoogleDriveFileId(circularPostFileUrl) ? (
                        <p className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1.5">
                          Google Drive ফাইল শনাক্ত হয়েছে — ওয়েবসাইটে প্রিভিউ এবং ১-ক্লিক ডাউনলোড কাজ করবে (শেয়ার সেটিংস &ldquo;Anyone with the link&rdquo; রাখুন)।
                        </p>
                      ) : (
                        <p className="text-[10px] font-semibold text-slate-400 pl-1">
                          গুগল ড্রাইভ শেয়ার লিংক দিলে ইউজার সার্কুলারের ভেতর থেকেই প্রিভিউ ও ১ ক্লিকে ডাউনলোড করতে পারবে।
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">অনলাইন আবেদন লিংক (ঐচ্ছিক)</label>
                      <input
                        type="text"
                        placeholder="https://..."
                        value={circularPostApplyUrl}
                        onChange={(e) => setCircularPostApplyUrl(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-extrabold text-slate-500 uppercase block pl-1">বিস্তারিত তথ্য (ঐচ্ছিক)</label>
                      <textarea
                        rows={3}
                        placeholder="যোগ্যতা, বয়সসীমা ও আবেদন প্রক্রিয়া..."
                        value={circularPostDescription}
                        onChange={(e) => setCircularPostDescription(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl px-3 py-2">
                      <span className="text-xs font-extrabold text-slate-700">ওয়েবসাইটে প্রকাশের অবস্থা</span>
                      <button
                        type="button"
                        onClick={() => setCircularPostActive(!circularPostActive)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold cursor-pointer transition-all border ${
                          circularPostActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-200 text-slate-600 border-slate-300"
                        }`}
                      >
                        {circularPostActive ? "সক্রিয় (দেখাবে)" : "লুকানো"}
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-[#129AE8] hover:bg-[#0E82C6] text-white font-extrabold text-xs py-3 rounded-2xl transition-all cursor-pointer shadow-md shadow-blue-600/20 flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5px]" />
                      <span>{editingCircularPostId ? "বিজ্ঞপ্তি আপডেট করুন" : "বিজ্ঞপ্তি প্রকাশ করুন"}</span>
                    </button>
                  </form>
                </div>

                <div className="lg:col-span-7 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
                  {(() => {
                    const sortedCircularPosts = [...circularPosts].sort(
                      (a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)
                    );
                    const totalCircularDisplayCount = Math.max(circularTotalCount, sortedCircularPosts.length);
                    const visibleCircularPosts = sortedCircularPosts.slice(0, circularVisibleLimit);
                    const canLoadMoreCirculars =
                      sortedCircularPosts.length > circularVisibleLimit ||
                      circularHasMore ||
                      circularVisibleLimit < totalCircularDisplayCount;

                    return (
                      <>
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-2">
                          <div>
                            <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
                              <Megaphone className="w-4 h-4 text-[#129AE8]" />
                              <span>প্রকাশিত চাকরির বিজ্ঞপ্তি ({totalCircularDisplayCount} টি)</span>
                            </h3>
                            <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                              {totalCircularDisplayCount > 0
                                ? `দেখানো হচ্ছে ${visibleCircularPosts.length} / ${totalCircularDisplayCount} টি • সর্বশেষ বিজ্ঞপ্তি সবার উপরে`
                                : "সর্বশেষ যোগ করা বিজ্ঞপ্তি সবার উপরে দেখাবে"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200/60">
                              {[10, 20, 30, 50].map((lim) => (
                                <button
                                  key={lim}
                                  type="button"
                                  onClick={() => handleSelectCircularLimit(lim)}
                                  className={`px-2 py-1 text-xs font-black rounded-lg cursor-pointer transition-all ${
                                    circularVisibleLimit === lim
                                      ? "bg-[#129AE8] text-white"
                                      : "text-slate-600 hover:bg-slate-200/60"
                                  }`}
                                >
                                  {lim}
                                </button>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={() => setShowCircularSqlBox(!showCircularSqlBox)}
                              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer transition-all"
                            >
                              <Database className="w-3.5 h-3.5 text-amber-400" />
                              <span>{showCircularSqlBox ? "SQL বন্ধ করুন" : "Supabase SQL কোড"}</span>
                            </button>
                          </div>
                        </div>

                        {showCircularSqlBox && (
                          <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-2.5 border border-slate-800">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-xs font-extrabold text-amber-300">
                                Supabase SQL Editor-এ একবার রান করুন (job_circulars + app_config)
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard?.writeText(JOB_CIRCULARS_SUPABASE_SQL);
                                  triggerNotification("success", "Supabase SQL কোড কপি করা হয়েছে!");
                                }}
                                className="px-3 py-1 rounded-lg bg-[#129AE8] hover:bg-[#0E82C6] text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                                <span>SQL কপি করুন</span>
                              </button>
                            </div>
                            <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-56 p-2 bg-slate-950 rounded-xl border border-slate-800 leading-relaxed">
                              {JOB_CIRCULARS_SUPABASE_SQL}
                            </pre>
                          </div>
                        )}

                        {isLoadingCirculars && visibleCircularPosts.length === 0 ? (
                          <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-6 text-center text-xs text-slate-500 font-bold flex items-center justify-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin text-[#129AE8]" />
                            <span>বিজ্ঞপ্তি লোড হচ্ছে...</span>
                          </div>
                        ) : visibleCircularPosts.length === 0 ? (
                          <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500 font-semibold">
                            এখনো কোনো চাকরির বিজ্ঞপ্তি পোস্ট করা হয়নি। বামের ফর্ম থেকে বিজ্ঞপ্তি যোগ করুন।
                          </div>
                        ) : (
                          <>
                            <div className="space-y-2.5">
                              {visibleCircularPosts.map((post) => {
                                const catNames = getCircularPostCategoryIds(post)
                                  .map((cid) => circularCategories.find((c) => c.id === cid)?.name)
                                  .filter((name): name is string => Boolean(name));
                                const postFileType = detectCircularFileType(post.fileUrl || post.applyUrl, post.fileType);
                                const isDriveLink = Boolean(extractGoogleDriveFileId(post.fileUrl || post.applyUrl));
                                return (
                                  <div
                                    key={post.id}
                                    className={`p-3.5 border rounded-2xl flex items-start justify-between gap-3 flex-wrap sm:flex-nowrap ${
                                      post.active === false
                                        ? "bg-slate-50/60 border-slate-200 opacity-70"
                                        : "bg-slate-50 border-slate-200/80"
                                    }`}
                                  >
                                    <div className="space-y-1 min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span
                                          className={`text-[10px] font-black text-white px-2 py-0.5 rounded-md ${
                                            postFileType === "image" ? "bg-indigo-600" : "bg-[#129AE8]"
                                          }`}
                                        >
                                          {postFileType === "image" ? "PNG/IMG" : "PDF"}
                                        </span>
                                        {(catNames.length > 0 ? catNames : ["অজানা"]).map((cName) => (
                                          <span
                                            key={cName}
                                            className="text-[10px] font-black text-[#129AE8] bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200"
                                          >
                                            {cName}
                                          </span>
                                        ))}
                                        {post.deadline && (() => {
                                          const dStatus = getCircularDeadlineStatus(post.deadline);
                                          return dStatus.status === "expired_grace" ? (
                                            <span className="text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded-md">
                                              আবেদনের সময় শেষ (শেষ তারিখ: {formatCircularDeadlineDisplay(post.deadline)})
                                            </span>
                                          ) : (
                                            <span className="text-[10px] font-bold text-rose-600">
                                              শেষ তারিখ: {formatCircularDeadlineDisplay(post.deadline)}
                                            </span>
                                          );
                                        })()}
                                        <span className="text-[10px] font-extrabold text-slate-700 bg-white border border-slate-200 px-1.5 py-0.5 rounded-md flex items-center gap-1">
                                          <Eye className="w-3 h-3 text-[#129AE8]" />
                                          <span>রিয়েল ভিউ: {post.views ?? 0}</span>
                                        </span>
                                        {isDriveLink && (
                                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                                            Drive যুক্ত
                                          </span>
                                        )}
                                      </div>
                                      <p className="font-extrabold text-xs sm:text-sm text-slate-900 leading-snug">
                                        {post.title}
                                      </p>
                                      {post.organization && (
                                        <p className="text-[11px] font-bold text-[#129AE8]">{post.organization}</p>
                                      )}
                                    </div>

                                    <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                                      <button
                                        type="button"
                                        onClick={() => handleToggleCircularPostActive(post.id)}
                                        className={`px-2 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer ${
                                          post.active === false
                                            ? "bg-slate-200 text-slate-700"
                                            : "bg-emerald-50 text-emerald-700"
                                        }`}
                                      >
                                        {post.active === false ? "চালু করুন" : "সক্রিয়"}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleEditCircularPost(post)}
                                        className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#129AE8] font-bold text-xs rounded-xl cursor-pointer flex items-center gap-1"
                                      >
                                        <Pencil className="w-3.5 h-3.5" />
                                        <span>এডিট</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCircularPost(post.id, post.title)}
                                        className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl cursor-pointer"
                                        title="বিজ্ঞপ্তি ডিলিট করুন"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {canLoadMoreCirculars && (
                              <div className="flex justify-center pt-2">
                                <button
                                  type="button"
                                  onClick={handleLoadMoreCirculars}
                                  disabled={isLoadingMoreCirculars}
                                  className="px-6 py-2.5 rounded-2xl bg-blue-50 hover:bg-blue-100 disabled:opacity-60 border border-blue-200 text-[#129AE8] text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-all"
                                >
                                  {isLoadingMoreCirculars ? (
                                    <>
                                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                      <span>লোড হচ্ছে...</span>
                                    </>
                                  ) : (
                                    <>
                                      <span>আরো দেখুন</span>
                                      <ChevronDown className="w-3.5 h-3.5" />
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            </div>
  );
}
