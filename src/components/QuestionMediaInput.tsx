"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Trash2, Code2 } from "lucide-react";
import QuestionMedia from "./QuestionMedia";
import { processAndUploadQuestionMedia } from "@/src/lib/question_media";

interface QuestionMediaInputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  folder?: "questions" | "options" | "explanations";
  compact?: boolean;
  placeholder?: string;
}

export const QuestionMediaInput: React.FC<QuestionMediaInputProps> = ({
  label,
  value,
  onChange,
  folder = "questions",
  compact = false,
  placeholder = '<svg viewBox="0 0 200 100">...</svg> অথবা ইমেজ URL দিন',
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showInput, setShowInput] = useState<boolean>(Boolean(value));
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploadError("");
    setUploading(true);
    try {
      const result = await processAndUploadQuestionMedia(file, folder);
      onChange(result.value);
      setShowInput(true);
    } catch (err: any) {
      setUploadError(err?.message || "চিত্র আপলোড করতে সমস্যা হয়েছে।");
    } finally {
      setUploading(false);
    }
  };

  const hasValue = Boolean(value && value.trim());

  if (!showInput && !hasValue) {
    return (
      <div className="flex items-center gap-2 pt-1 flex-wrap">
        <button
          type="button"
          onClick={() => setShowInput(true)}
          className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-500 hover:text-[#FF6A00] bg-slate-100 hover:bg-orange-50 border border-slate-200/80 px-2.5 py-1 rounded-xl transition-all cursor-pointer"
        >
          <Code2 className="w-3 h-3" />
          <span>{label} (SVG / চিত্র যোগ)</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-500 hover:text-[#FF6A00] bg-slate-100 hover:bg-orange-50 border border-slate-200/80 px-2.5 py-1 rounded-xl transition-all cursor-pointer"
        >
          <ImagePlus className="w-3 h-3" />
          <span>{uploading ? "আপলোড হচ্ছে..." : "ফাইল আপলোড"}</span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".svg,image/svg+xml,image/png,image/jpeg,image/webp"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    );
  }

  return (
    <div className={`bg-slate-50/90 border border-slate-200/80 rounded-2xl ${compact ? "p-2.5" : "p-3"} space-y-2`}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[10px] font-extrabold text-slate-600 uppercase flex items-center gap-1">
          <Code2 className="w-3 h-3 text-[#FF6A00]" />
          <span>{label}</span>
          {hasValue && (
            <span className="text-[9px] font-mono bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">
              {(value.length / 1024).toFixed(1)} KB
            </span>
          )}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="text-[10px] font-bold bg-white hover:bg-orange-50 text-slate-600 hover:text-[#FF6A00] border border-slate-200 px-2 py-0.5 rounded-lg cursor-pointer inline-flex items-center gap-1"
          >
            <ImagePlus className="w-3 h-3" />
            <span>{uploading ? "আপলোড..." : "SVG/ছবি"}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onChange("");
              setUploadError("");
              setShowInput(false);
            }}
            className="text-[10px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-2 py-0.5 rounded-lg cursor-pointer inline-flex items-center gap-1"
            title="চিত্র মুছে ফেলুন"
          >
            <Trash2 className="w-3 h-3" />
            <span>মুছুন</span>
          </button>
        </div>
      </div>

      <textarea
        rows={compact ? 2 : 3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-white border border-slate-200 focus:border-[#FF6A00] rounded-xl px-3 py-2 text-[11px] font-mono text-slate-700 focus:outline-none resize-y"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".svg,image/svg+xml,image/png,image/jpeg,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {uploadError && (
        <p className="text-[11px] font-bold text-rose-600">{uploadError}</p>
      )}

      {hasValue && (
        <div className="pt-1">
          <QuestionMedia media={value} variant="preview" alt={label} />
        </div>
      )}
    </div>
  );
};

export default QuestionMediaInput;
