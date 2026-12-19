"use client";

import React from "react";
import { toSafeMediaSource } from "@/src/lib/question_media";

interface QuestionMediaProps {
  media?: string | null;
  alt?: string;
  variant?: "question" | "option" | "explanation" | "preview";
  className?: string;
}

export const QuestionMedia: React.FC<QuestionMediaProps> = ({
  media,
  alt = "প্রশ্ন সংশ্লিষ্ট চিত্র",
  variant = "question",
  className = "",
}) => {
  const safe = toSafeMediaSource(media);
  if (!safe) return null;

  const sizeClass =
    variant === "option"
      ? "max-h-28 sm:max-h-32 max-w-full"
      : variant === "preview"
      ? "max-h-44 max-w-full"
      : variant === "explanation"
      ? "max-h-72 sm:max-h-80 max-w-full"
      : "max-h-72 sm:max-h-80 max-w-full";

  const frameClass =
    variant === "option"
      ? "mt-1.5 inline-flex items-center justify-center rounded-xl bg-white border border-slate-200/80 p-2 shadow-2xs overflow-hidden max-w-full"
      : "mt-2.5 inline-flex items-center justify-center rounded-2xl bg-white border border-slate-200/90 p-3 shadow-2xs overflow-hidden max-w-full";

  return (
    <div className={`${frameClass} ${className}`}>
      <img
        src={safe.src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`${sizeClass} w-auto h-auto object-contain select-none`}
      />
    </div>
  );
};

export default QuestionMedia;
