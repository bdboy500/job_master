"use client";

import React, { useMemo } from "react";
import { BookOpen } from "lucide-react";
import {
  INITIAL_LECTURE_SHEETS,
  LECTURE_SUBJECTS,
  LectureSheet,
} from "@/src/lib/lecture_sheets";
import LectureBookCover from "./LectureBookCover";

/**
 * Picks the first `perSubject` lectures (1, 2, 3 in serial order) from each subject
 * so both subjects show 3 sequential covers each (6 total).
 */
function getFeaturedLectureNotes(perSubject = 3): {
  sheet: LectureSheet;
  subjectName: string;
}[] {
  const result: { sheet: LectureSheet; subjectName: string }[] = [];

  for (const subject of LECTURE_SUBJECTS) {
    const sheets = INITIAL_LECTURE_SHEETS.filter(
      (s) => s.subjectId === subject.id
    ).slice(0, perSubject);

    for (const sheet of sheets) {
      result.push({ sheet, subjectName: subject.name });
    }
  }

  return result;
}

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

interface HomeLectureNoteSectionProps {
  isLocked: boolean;
  onOpenAll: () => void;
  onOpenSheet: (sheet: LectureSheet) => void;
  onRequirePackage: () => void;
  onClickSound?: () => void;
}

export default function HomeLectureNoteSection({
  isLocked,
  onOpenAll,
  onOpenSheet,
  onRequirePackage,
  onClickSound,
}: HomeLectureNoteSectionProps) {
  const featured = useMemo(() => getFeaturedLectureNotes(3), []);

  if (featured.length === 0) return null;

  return (
    <div className="space-y-2 pt-2 sm:pt-3">
      <div className="flex items-center justify-between">
        <h3 className="font-black text-base sm:text-lg text-[#FF6A00] tracking-tight flex items-center gap-2">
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
        {featured.map(({ sheet, subjectName }) => {
          const canOpen = !isLocked || isFirstLectureSheet(sheet);
          return (
            <button
              key={sheet.id}
              type="button"
              onClick={() => {
                onClickSound?.();
                if (!canOpen) {
                  onRequirePackage();
                  return;
                }
                onOpenSheet(sheet);
              }}
              aria-label={sheet.title}
              className="w-[116px] sm:w-[130px] shrink-0 cursor-pointer active:scale-[0.97] transition-transform focus:outline-none text-left"
            >
              <LectureBookCover
                sheet={sheet}
                subjectLabel={subjectName}
                compact
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
