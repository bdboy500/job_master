"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BookOpen } from "lucide-react";
import {
  INITIAL_LECTURE_SHEETS,
  LECTURE_SUBJECTS,
  LectureSheet,
} from "@/src/lib/lecture_sheets";
import LectureBookCover from "./LectureBookCover";

function isFirstLectureSheet(sheet: LectureSheet): boolean {
  const num = (sheet.lectureNumber || "").replace(/\s+/g, "");
  return (
    num.endsWith("-০১") ||
    num.endsWith("-01") ||
    num.endsWith("-১") ||
    num.endsWith("-1") ||
    sheet.id.includes("-lecture-01-")
  );
}

/**
 * Picks 1 first/free lecture sheet from each subject.
 */
function getFeaturedLectureNotes(): {
  sheet: LectureSheet;
  subjectName: string;
}[] {
  const result: { sheet: LectureSheet; subjectName: string }[] = [];

  for (const subject of LECTURE_SUBJECTS) {
    const sheets = INITIAL_LECTURE_SHEETS.filter(
      (s) => s.subjectId === subject.id
    );
    if (sheets.length === 0) continue;

    const firstSheet = sheets.find(isFirstLectureSheet) || sheets[0];
    result.push({ sheet: firstSheet, subjectName: subject.name });
  }

  return result;
}

function shuffleItems<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface HomeLectureNoteSectionProps {
  isLocked: boolean;
  onOpenAll: () => void;
  onOpenSheet: (sheet: LectureSheet) => void;
  onRequirePackage: () => void;
  onClickSound?: () => void;
}

export default function HomeLectureNoteSection({
  onOpenAll,
  onOpenSheet,
  onClickSound,
}: HomeLectureNoteSectionProps) {
  const baseFeatured = useMemo(() => getFeaturedLectureNotes(), []);
  const [featured, setFeatured] = useState(baseFeatured);

  useEffect(() => {
    setFeatured(shuffleItems(baseFeatured));
  }, [baseFeatured]);

  if (featured.length === 0) return null;

  return (
    <div className="space-y-2 pt-2 sm:pt-3">
      <div className="flex items-center justify-between">
        <h3 className="font-black text-[15px] sm:text-lg text-[#FF6A00] tracking-tight flex items-center gap-2">
          <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-[#FF6A00] stroke-[2.3] shrink-0" />
          <span>লেকচার নোট</span>
        </h3>
        <button
          type="button"
          onClick={() => {
            onClickSound?.();
            onOpenAll();
          }}
          className="text-xs font-extrabold text-[#FF6A00] bg-orange-100/90 border border-orange-200/60 px-3 py-1 rounded-full hover:bg-orange-200/80 active:scale-95 transition-all cursor-pointer"
        >
          সব দেখুন
        </button>
      </div>

      {/* Pure cover-photo shelf (no captions or extra text underneath) */}
      <div className="flex items-stretch gap-3 sm:gap-3.5 overflow-x-auto pb-1.5 pt-0.5 [touch-action:pan-x_pan-y] [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        {featured.map(({ sheet, subjectName }) => (
          <button
            key={sheet.id}
            type="button"
            onClick={() => {
              onClickSound?.();
              onOpenSheet(sheet);
            }}
            aria-label={`${subjectName} - সব লেকচার নোট দেখুন`}
            className="w-[116px] sm:w-[130px] shrink-0 cursor-pointer active:scale-[0.97] transition-transform focus:outline-none text-left"
          >
            <LectureBookCover
              sheet={sheet}
              subjectLabel={subjectName}
              compact
            />
          </button>
        ))}
      </div>
    </div>
  );
}
