"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  AlertTriangle,
} from "lucide-react";
import { LECTURE_SUBJECTS, LectureSubjectId, getPdfDownloadUrl } from "@/src/lib/lecture_sheets";
import {
  PDF_SECTION_SUPABASE_SQL,
  PdfSectionItem,
  fetchPdfSectionItems,
  formatFileSizeBn,
} from "@/src/lib/pdf_section";
import LectureBookCover from "@/src/components/LectureBookCover";
import { toBanglaDigits } from "@/src/lib/exams";

interface AdminPdfSectionTabProps {
  adminEmail: string;
  bearerToken: string | null;
  onTokenRefreshed: (token: string) => void;
  onNotify: (type: "success" | "error" | "info", msg: string) => void;
}

export default function AdminPdfSectionTab({
  adminEmail,
  bearerToken,
  onTokenRefreshed,
  onNotify,
}: AdminPdfSectionTabProps) {
  const [items, setItems] = useState<PdfSectionItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [setupStatus, setSetupStatus] = useState<{
    tableReady: boolean;
    bucketReady: boolean;
  } | null>(null);
  const [showSqlBox, setShowSqlBox] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Upload / Add Form State
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");
  const [subjectId, setSubjectId] = useState<LectureSubjectId>("bangla-language");
  const [lectureNumber, setLectureNumber] = useState<string>("লেকচার - ০১");
  const [shortTitle, setShortTitle] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [pageCount, setPageCount] = useState<string>("");
  const [tag, setTag] = useState<string>("নতুন");
  const [pdfUrlInput, setPdfUrlInput] = useState<string>("");
  const [coverUrlInput, setCoverUrlInput] = useState<string>("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Item action state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);

  // Inline password verification modal if page was reloaded (token kept in memory only)
  const [authPromptOpen, setAuthPromptOpen] = useState<boolean>(false);
  const [verifyPassword, setVerifyPassword] = useState<string>("");
  const [isVerifyingAuth, setIsVerifyingAuth] = useState<boolean>(false);
  const [authPromptError, setAuthPromptError] = useState<string>("");

  const loadItems = useCallback(async (tokenOverride?: string | null) => {
    setIsLoading(true);
    try {
      const res = await fetchPdfSectionItems({
        includeInactive: Boolean(tokenOverride ?? bearerToken),
        bearerToken: (tokenOverride ?? bearerToken) || undefined,
      });
      setItems(Array.isArray(res.items) ? res.items : []);
      if (res.setupStatus) {
        setSetupStatus(res.setupStatus);
      }
    } catch {
      onNotify("error", "PDF তালিকা লোড করতে সমস্যা হয়েছে।");
    } finally {
      setIsLoading(false);
    }
  }, [bearerToken, onNotify]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const ensureBearerToken = (): string | null => {
    if (bearerToken) return bearerToken;
    setAuthPromptError("");
    setVerifyPassword("");
    setAuthPromptOpen(true);
    return null;
  };

  const handleVerifyAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyPassword.trim()) {
      setAuthPromptError("অ্যাডমিন পাসওয়ার্ড লিখুন।");
      return;
    }
    setIsVerifyingAuth(true);
    setAuthPromptError("");
    try {
      const res = await fetch("/api/admin/auth-token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: adminEmail,
          password: verifyPassword.trim(),
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.token) {
        setAuthPromptError(data?.error || "পাসওয়ার্ড মেলেনি। আবার চেষ্টা করুন।");
        return;
      }
      onTokenRefreshed(data.token);
      setAuthPromptOpen(false);
      setVerifyPassword("");
      onNotify("success", "অ্যাডমিন ভেরিফিকেশন সম্পন্ন হয়েছে! এখন আপলোড/ডিলিট করতে পারবেন।");
      loadItems(data.token);
    } catch {
      setAuthPromptError("সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।");
    } finally {
      setIsVerifyingAuth(false);
    }
  };

  const resetForm = () => {
    setShortTitle("");
    setTitle("");
    setDescription("");
    setPageCount("");
    setPdfUrlInput("");
    setCoverUrlInput("");
    setPdfFile(null);
    setCoverFile(null);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = ensureBearerToken();
    if (!token) return;

    const resolvedShort = shortTitle.trim() || title.trim();
    if (!resolvedShort) {
      onNotify("error", "দয়া করে PDF-এর সংক্ষিপ্ত শিরোনাম লিখুন।");
      return;
    }

    if (uploadMode === "file" && !pdfFile) {
      onNotify("error", "একটি PDF ফাইল নির্বাচন করুন।");
      return;
    }

    if (uploadMode === "url" && !pdfUrlInput.trim()) {
      onNotify("error", "PDF ফাইল বা Google Drive-এর লিংক দিন।");
      return;
    }

    setIsSubmitting(true);
    try {
      if (uploadMode === "file" && pdfFile) {
        const fd = new FormData();
        fd.append("file", pdfFile);
        if (coverFile) fd.append("coverFile", coverFile);
        if (coverUrlInput.trim()) fd.append("coverImageUrl", coverUrlInput.trim());
        fd.append("subjectId", subjectId);
        fd.append("lectureNumber", lectureNumber.trim() || "পিডিএফ");
        fd.append("shortTitle", resolvedShort);
        fd.append(
          "title",
          title.trim() || `${lectureNumber.trim() || "পিডিএফ"}: ${resolvedShort}`
        );
        fd.append("description", description.trim());
        if (pageCount.trim()) fd.append("pageCount", pageCount.trim());
        fd.append("tag", tag.trim() || "নতুন");
        fd.append("active", "true");

        const res = await fetch("/api/pdf-section/upload", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: fd,
        });
        const data = await res.json().catch(() => null);

        if (res.status === 401) {
          setAuthPromptOpen(true);
          onNotify("error", "নিরাপত্তার জন্য পাসওয়ার্ড পুনরায় ভেরিফাই করুন।");
          return;
        }

        if (!res.ok || !data?.success) {
          onNotify("error", data?.error || "Supabase-এ PDF আপলোড করা যায়নি।");
          if (res.status === 503) setShowSqlBox(true);
          return;
        }

        setItems(Array.isArray(data.items) ? data.items : [data.item, ...items]);
        resetForm();
        onNotify("success", "PDF ফাইলটি সরাসরি Supabase-এ সেভ ও পাবলিশ হয়েছে!");
      } else {
        const res = await fetch("/api/pdf-section", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            subjectId,
            lectureNumber: lectureNumber.trim() || "পিডিএফ",
            shortTitle: resolvedShort,
            title:
              title.trim() || `${lectureNumber.trim() || "পিডিএফ"}: ${resolvedShort}`,
            description: description.trim(),
            pdfUrl: pdfUrlInput.trim(),
            coverImageUrl: coverUrlInput.trim() || undefined,
            pageCount: Number(pageCount) || 0,
            tag: tag.trim() || "নতুন",
            active: true,
          }),
        });
        const data = await res.json().catch(() => null);

        if (res.status === 401) {
          setAuthPromptOpen(true);
          onNotify("error", "নিরাপত্তার জন্য পাসওয়ার্ড পুনরায় ভেরিফাই করুন।");
          return;
        }

        if (!res.ok || !data?.success) {
          onNotify("error", data?.error || "PDF লিংক সেভ করা যায়নি।");
          return;
        }

        setItems(Array.isArray(data.items) ? data.items : [data.item, ...items]);
        resetForm();
        onNotify("success", "PDF লিংক সফলভাবে PDF সেকশনে যুক্ত হয়েছে!");
      }
    } catch {
      onNotify("error", "আপলোডের সময় নেটওয়ার্ক সমস্যা হয়েছে।");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (item: PdfSectionItem) => {
    const token = ensureBearerToken();
    if (!token) return;
    setBusyItemId(item.id);
    try {
      const res = await fetch("/api/pdf-section", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id: item.id, active: !item.active }),
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        setAuthPromptOpen(true);
        return;
      }
      if (!res.ok || !data?.success) {
        onNotify("error", data?.error || "স্ট্যাটাস পরিবর্তন করা যায়নি।");
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : items);
      onNotify(
        "success",
        !item.active ? "PDF টি ইউজারদের জন্য চালু করা হয়েছে।" : "PDF টি সাময়িকভাবে লুকানো হয়েছে।"
      );
    } finally {
      setBusyItemId(null);
    }
  };

  const handleDeletePdf = async (item: PdfSectionItem) => {
    const token = ensureBearerToken();
    if (!token) return;
    setBusyItemId(item.id);
    try {
      const res = await fetch(`/api/pdf-section?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        setAuthPromptOpen(true);
        return;
      }
      if (!res.ok || !data?.success) {
        onNotify("error", data?.error || "PDF ডিলিট করা যায়নি।");
        return;
      }
      setItems(Array.isArray(data.items) ? data.items : items.filter((i) => i.id !== item.id));
      setConfirmDeleteId(null);
      onNotify("success", "PDF টি Supabase ও ডাটাবেস থেকে স্থায়ীভাবে ডিলিট করা হয়েছে!");
    } catch {
      onNotify("error", "PDF ডিলিট করতে সমস্যা হয়েছে।");
    } finally {
      setBusyItemId(null);
    }
  };

  const filteredItems = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const subjectName =
      LECTURE_SUBJECTS.find((s) => s.id === item.subjectId)?.name || "";
    return (
      item.title.toLowerCase().includes(q) ||
      item.shortTitle.toLowerCase().includes(q) ||
      item.lectureNumber.toLowerCase().includes(q) ||
      subjectName.toLowerCase().includes(q)
    );
  });

  const needsSetup =
    setupStatus !== null && (!setupStatus.tableReady || !setupStatus.bucketReady);

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Top Status & SQL Setup Card */}
      <div className="bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-[#129AE8] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base text-slate-800">
                Supabase PDF সেকশন ম্যানেজমেন্ট
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                এখানে আপলোড করা বা AI দিয়ে জেনারেট করা PDF সরাসরি Supabase-এ জমা থাকবে এবং ইউজার সাইটের &quot;PDF সেকশন&quot;-এ পড়া ও ডাউনলোড করা যাবে।
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {setupStatus && (
              <div className="flex items-center gap-1.5 text-[11px] font-bold">
                <span
                  className={`px-2.5 py-1 rounded-xl border ${
                    setupStatus.bucketReady
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  Storage: {setupStatus.bucketReady ? "প্রস্তুত" : "SQL রান প্রয়োজন"}
                </span>
                <span
                  className={`px-2.5 py-1 rounded-xl border ${
                    setupStatus.tableReady
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  Table: {setupStatus.tableReady ? "প্রস্তুত" : "SQL রান প্রয়োজন"}
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={() => loadItems()}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              <span>রিফ্রেশ</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSqlBox((prev) => !prev)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-amber-400" />
              <span>{showSqlBox ? "SQL বন্ধ করুন" : "Supabase SQL কোড"}</span>
            </button>
          </div>
        </div>

        {needsSetup && !showSqlBox && (
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5 text-xs font-bold text-amber-800">
              <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                প্রথমবার ব্যবহারের জন্য Supabase SQL Editor-এ একবার টেবিল ও Storage Bucket SQL কোডটি রান করুন।
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowSqlBox(true)}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-black cursor-pointer"
            >
              SQL কোড দেখুন
            </button>
          </div>
        )}

        {showSqlBox && (
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 space-y-2.5 border border-slate-800">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-amber-300">
                Supabase Dashboard → SQL Editor-এ পেস্ট করে একবার Run করুন (pdf_section_items + pdf-section-files bucket)
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(PDF_SECTION_SUPABASE_SQL);
                  onNotify("success", "Supabase SQL কোড কপি করা হয়েছে!");
                }}
                className="px-3 py-1.5 rounded-lg bg-[#129AE8] hover:bg-[#0E82C6] text-white text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>SQL কপি করুন</span>
              </button>
            </div>
            <pre className="text-[11px] font-mono text-emerald-300 overflow-x-auto max-h-64 p-3 bg-slate-950 rounded-xl border border-slate-800 leading-relaxed">
              {PDF_SECTION_SUPABASE_SQL}
            </pre>
          </div>
        )}
      </div>

      {/* Main Grid: Upload Form (Left) + PDF List (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload / Add PDF Form */}
        <div className="lg:col-span-5 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#129AE8]" />
              <span>নতুন PDF যুক্ত করুন</span>
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setUploadMode("file")}
              className={`py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                uploadMode === "file"
                  ? "bg-white text-[#129AE8] shadow-xs"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              ফাইল আপলোড (Supabase)
            </button>
            <button
              type="button"
              onClick={() => setUploadMode("url")}
              className={`py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                uploadMode === "url"
                  ? "bg-white text-[#129AE8] shadow-xs"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              সরাসরি PDF লিংক
            </button>
          </div>

          <form onSubmit={handleUploadSubmit} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                  সাবজেক্ট
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value as LectureSubjectId)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                >
                  {LECTURE_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                  লেকচার / ব্যাজ
                </label>
                <input
                  type="text"
                  value={lectureNumber}
                  onChange={(e) => setLectureNumber(e.target.value)}
                  placeholder="লেকচার - ০১"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                সংক্ষিপ্ত শিরোনাম (কভারের জন্য) *
              </label>
              <input
                type="text"
                value={shortTitle}
                onChange={(e) => setShortTitle(e.target.value)}
                placeholder="যেমন: বাংলা ব্যাকরণ স্পেশাল সাজেশন"
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                পূর্ণ শিরোনাম (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="ফাঁকা রাখলে স্বয়ংক্রিয়ভাবে তৈরি হবে"
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                বিবরণ (ঐচ্ছিক)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="বিসিএস, প্রাইমারি ও চাকরির পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                  মোট পৃষ্ঠা
                </label>
                <input
                  type="number"
                  min={0}
                  value={pageCount}
                  onChange={(e) => setPageCount(e.target.value)}
                  placeholder="যেমন: ৫০"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                  ট্যাগ
                </label>
                <input
                  type="text"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="নতুন"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            {uploadMode === "file" ? (
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                  PDF ফাইল নির্বাচন করুন (সর্বোচ্চ ৫০ MB) *
                </label>
                <label className="flex items-center justify-between gap-2 w-full bg-blue-50/70 hover:bg-blue-50 border border-dashed border-[#129AE8]/60 rounded-2xl px-3.5 py-3 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <Upload className="w-4 h-4 text-[#129AE8] shrink-0" />
                    <span className="text-xs font-bold text-slate-700 truncate">
                      {pdfFile ? pdfFile.name : "ফাইল বাছাই করতে ট্যাপ করুন (.pdf)"}
                    </span>
                  </div>
                  {pdfFile && (
                    <span className="text-[10px] font-black text-[#129AE8] shrink-0">
                      {formatFileSizeBn(pdfFile.size)}
                    </span>
                  )}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                  PDF বা Google Drive লিংক *
                </label>
                <input
                  type="url"
                  value={pdfUrlInput}
                  onChange={(e) => setPdfUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                  required
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[11px] font-extrabold text-slate-500 block pl-1">
                কভার ইমেজ (ঐচ্ছিক — না দিলে অটো ডায়নামিক কভার হবে)
              </label>
              {uploadMode === "file" ? (
                <label className="flex items-center justify-between gap-2 w-full bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl px-3.5 py-2.5 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2 min-w-0">
                    <ImageIcon className="w-4 h-4 text-slate-500 shrink-0" />
                    <span className="text-xs font-bold text-slate-600 truncate">
                      {coverFile ? coverFile.name : "কভার ছবি বাছাই করুন (JPG/PNG/WEBP)"}
                    </span>
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
              ) : (
                <input
                  type="url"
                  value={coverUrlInput}
                  onChange={(e) => setCoverUrlInput(e.target.value)}
                  placeholder="https://... (ঐচ্ছিক)"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-2xl bg-[#129AE8] hover:bg-[#0E82C6] active:scale-[0.99] text-white text-xs font-black flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Supabase-এ আপলোড হচ্ছে...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Supabase-এ আপলোড ও পাবলিশ করুন</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right: Uploaded PDFs List */}
        <div className="lg:col-span-7 bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#129AE8]" />
              <span>সংরক্ষিত PDF সমূহ ({toBanglaDigits(items.length)})</span>
            </h3>

            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="PDF খুঁজুন..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#129AE8]"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs font-bold text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-[#129AE8]" />
              <span>Supabase থেকে PDF লোড হচ্ছে...</span>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-600">
                {items.length === 0
                  ? "PDF সেকশনে এখনো কোনো PDF আপলোড করা হয়নি।"
                  : "খোঁজা অনুযায়ী কোনো PDF পাওয়া যায়নি।"}
              </p>
              <p className="text-[11px] text-slate-400">
                বামের ফর্ম ব্যবহার করে অথবা সরাসরি AI দিয়ে জেনারেট করে এখানে PDF রাখতে পারবেন।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredItems.map((item) => {
                const subjectName =
                  LECTURE_SUBJECTS.find((s) => s.id === item.subjectId)?.name || "PDF";
                const isSupabaseStored = Boolean(item.storagePath);
                const downloadUrl = getPdfDownloadUrl(item);

                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3.5 ${
                      item.active
                        ? "bg-white border-slate-200/80"
                        : "bg-slate-50 border-slate-200 opacity-75"
                    }`}
                  >
                    <div className="w-14 shrink-0">
                      <LectureBookCover sheet={item} subjectLabel={subjectName} compact />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#129AE8] text-[10px] font-black">
                              {subjectName}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                                isSupabaseStored
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {isSupabaseStored ? "Supabase Storage" : "External Link"}
                            </span>
                            {!item.active && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-[10px] font-black">
                                লুকানো
                              </span>
                            )}
                          </div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-slate-800 mt-1 leading-snug">
                            {item.title}
                          </h4>
                        </div>
                      </div>

                      {item.description && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400 flex-wrap">
                        {item.pageCount ? (
                          <span>{toBanglaDigits(item.pageCount)} পৃষ্ঠা</span>
                        ) : null}
                        {item.fileSizeBytes ? (
                          <span>সাইজ: {formatFileSizeBn(item.fileSizeBytes)}</span>
                        ) : null}
                      </div>

                      <div className="flex items-center gap-2 pt-1 flex-wrap">
                        <a
                          href={item.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-extrabold inline-flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>দেখুন</span>
                        </a>

                        {downloadUrl && (
                          <a
                            href={downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#129AE8] text-[11px] font-extrabold inline-flex items-center gap-1"
                          >
                            <span>ডাউনলোড</span>
                          </a>
                        )}

                        <button
                          type="button"
                          disabled={busyItemId === item.id}
                          onClick={() => handleToggleActive(item)}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                        >
                          {item.active ? (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>লুকান</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3 h-3" />
                              <span>চালু করুন</span>
                            </>
                          )}
                        </button>

                        {confirmDeleteId === item.id ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={busyItemId === item.id}
                              onClick={() => handleDeletePdf(item)}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                            >
                              {busyItemId === item.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Trash2 className="w-3 h-3" />
                              )}
                              <span>নিশ্চিত ডিলিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-bold cursor-pointer"
                            >
                              বাতিল
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>ডিলিট</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Inline Admin Password Verification Modal (Memory-Only Bearer Token) */}
      {authPromptOpen && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setAuthPromptOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#129AE8] flex items-center justify-center">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-800">
                  অ্যাডমিন সেশন ভেরিফিকেশন
                </h4>
                <p className="text-[11px] text-slate-500">
                  PDF আপলোড বা ডিলিট করতে পাসওয়ার্ড দিয়ে নিশ্চিত করুন
                </p>
              </div>
            </div>

            <form onSubmit={handleVerifyAdminPassword} className="space-y-3">
              <input
                type="text"
                value={adminEmail}
                readOnly
                className="w-full bg-slate-100 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-600"
              />
              <input
                type="password"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                placeholder="আপনার অ্যাডমিন পাসওয়ার্ড লিখুন"
                autoFocus
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#129AE8] rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:outline-none"
              />
              {authPromptError && (
                <p className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {authPromptError}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAuthPromptOpen(false)}
                  className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingAuth}
                  className="py-2.5 rounded-xl bg-[#129AE8] hover:bg-[#0E82C6] text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isVerifyingAuth ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>ভেরিফাই</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
