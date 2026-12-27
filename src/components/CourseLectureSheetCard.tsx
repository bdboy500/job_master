"use client";

import React, { useId } from "react";

interface CourseLectureSheetCardProps {
  onClick?: () => void;
  className?: string;
}

/**
 * Lightweight, zero-asset realistic SVG "লেকচার শিট" card styled after
 * the Bangla Literature book covers. Loads nothing until clicked.
 */
export default function CourseLectureSheetCard({
  onClick,
  className = "",
}: CourseLectureSheetCardProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `ls-bg-${uid}`;
  const spineId = `ls-sp-${uid}`;
  const goldId = `ls-gd-${uid}`;
  const pageId = `ls-pg-${uid}`;
  const clipId = `ls-cl-${uid}`;

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`group flex flex-col w-full rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition-all text-left ${
        onClick
          ? "cursor-pointer hover:shadow-md hover:border-amber-300 active:scale-[0.98]"
          : ""
      } ${className}`}
    >
      {/* Top Banner: Lightweight Realistic Hardcover Book-Style SVG Thumbnail */}
      <div className="relative w-full h-[92px] sm:h-[102px] overflow-hidden bg-[#2E0A16]">
        <svg
          viewBox="0 0 320 156"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6D1530" />
              <stop offset="52%" stopColor="#4A0E24" />
              <stop offset="100%" stopColor="#1E0817" />
            </linearGradient>
            <linearGradient id={spineId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1D0611" />
              <stop offset="55%" stopColor="#5C132A" />
              <stop offset="100%" stopColor="#F5D07A" stopOpacity="0.65" />
            </linearGradient>
            <linearGradient id={goldId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FCE7A1" />
              <stop offset="50%" stopColor="#E5B44C" />
              <stop offset="100%" stopColor="#B88220" />
            </linearGradient>
            <linearGradient id={pageId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFDF7" />
              <stop offset="100%" stopColor="#EFE3C8" />
            </linearGradient>
            <clipPath id={clipId}>
              <rect x="0" y="0" width="320" height="156" />
            </clipPath>
          </defs>

          <g clipPath={`url(#${clipId})`}>
            {/* Rich royal burgundy-plum base */}
            <rect width="320" height="156" fill={`url(#${bgId})`} />

            {/* Subtle heritage curved wave layers (Bangla 1st paper motif) */}
            <path
              d="M0,108 Q82,66 176,104 T320,84 L320,156 L0,156 Z"
              fill="#7C1C3A"
              opacity="0.45"
            />
            <path
              d="M0,126 Q104,90 212,124 T320,106 L320,156 L0,156 Z"
              fill="#270813"
              opacity="0.65"
            />

            {/* Soft golden ambient halo behind miniature books */}
            <circle cx="242" cy="84" r="56" fill="#F5C76B" opacity="0.14" />
            <circle cx="242" cy="84" r="38" fill="#FCE49C" opacity="0.12" />

            {/* Gold hairline corner frame */}
            <rect
              x="12"
              y="10"
              width="296"
              height="136"
              rx="8"
              fill="none"
              stroke={`url(#${goldId})`}
              strokeWidth="1.1"
              opacity="0.42"
            />

            {/* Realistic back hardcover book (tilted slightly) */}
            <g transform="translate(206, 26) rotate(-9)">
              <rect x="2" y="4" width="66" height="92" rx="4" fill="#0F0308" opacity="0.45" />
              <rect x="0" y="0" width="66" height="92" rx="4" fill="#0F514E" stroke="#6EE7B7" strokeOpacity="0.4" strokeWidth="1" />
              <rect x="0" y="0" width="9" height="92" rx="3" fill="#082F2E" />
              <rect x="16" y="16" width="40" height="4" rx="2" fill="#A7F3D0" opacity="0.7" />
              <rect x="16" y="25" width="30" height="2.8" rx="1.4" fill="#D1FAE5" opacity="0.45" />
              <circle cx="37" cy="57" r="14" fill="none" stroke="#FDE68A" strokeWidth="1.2" opacity="0.65" />
              <path d="M31 61 L37 51 L43 61 Z" fill="#FDE68A" opacity="0.5" />
            </g>

            {/* Realistic front hardcover book with cream page edge & gold bookmark ribbon */}
            <g transform="translate(226, 36) rotate(6)">
              <rect x="2" y="5" width="70" height="96" rx="4" fill="#0C0207" opacity="0.5" />
              {/* Cream paper block edge */}
              <rect x="4" y="3" width="66" height="92" rx="3" fill={`url(#${pageId})`} />
              {/* Front burgundy-gold jacket */}
              <rect x="0" y="0" width="64" height="92" rx="4" fill="#8C1E38" stroke={`url(#${goldId})`} strokeWidth="1.15" />
              {/* Embossed spine */}
              <rect x="0" y="0" width="10" height="92" rx="3" fill={`url(#${spineId})`} />
              <line x1="10" y1="0" x2="10" y2="92" stroke="#FCE7A1" strokeOpacity="0.4" strokeWidth="0.8" />
              {/* Spiral/binding rings hint */}
              <g fill="#F8E4A8" opacity="0.8">
                <circle cx="5" cy="14" r="1.4" />
                <circle cx="5" cy="30" r="1.4" />
                <circle cx="5" cy="46" r="1.4" />
                <circle cx="5" cy="62" r="1.4" />
                <circle cx="5" cy="78" r="1.4" />
              </g>
              {/* Gold decorative cover emblem */}
              <rect x="17" y="13" width="38" height="10" rx="5" fill="#2A0713" stroke="#E5B44C" strokeWidth="0.8" />
              <rect x="23" y="16.8" width="26" height="2.4" rx="1.2" fill="#FCE7A1" />
              {/* Ornamental gold open-book emblem */}
              <rect
                x="18"
                y="31"
                width="36"
                height="32"
                rx="6"
                fill="#4D0F24"
                stroke={`url(#${goldId})`}
                strokeWidth="1.05"
              />
              {/* Open book pages */}
              <path
                d="M25,52 Q30.5,48.5 36,52 Q41.5,48.5 47,52 L47,42 Q41.5,39 36,42.5 Q30.5,39 25,42 Z"
                fill="#FFF8EC"
                opacity="0.92"
              />
              <line x1="36" y1="42.5" x2="36" y2="52" stroke="#8C1E38" strokeWidth="1" />
              <circle cx="36" cy="36.5" r="2.2" fill="#F5C76B" />
              <rect x="18" y="70" width="36" height="3" rx="1.5" fill="#FCE7A1" opacity="0.88" />
              <rect x="24" y="77" width="24" height="2.2" rx="1.1" fill="#FDE68A" opacity="0.58" />
              {/* Crimson-gold bookmark ribbon */}
              <path d="M51,90 L51,106 L55.5,101 L60,106 L60,90 Z" fill={`url(#${goldId})`} />
            </g>

            {/* Left editorial Bangla book-cover typography */}
            <g transform="translate(22, 62)">
              <rect x="0" y="-12" width="30" height="2.6" rx="1.3" fill={`url(#${goldId})`} />
              <text
                x="0"
                y="17"
                fill="#FFF8EC"
                fontSize="26"
                fontWeight="800"
                fontFamily="'Hind Siliguri', sans-serif"
                letterSpacing="0.2"
              >
                লেকচার
              </text>
              <text
                x="0"
                y="45"
                fill={`url(#${goldId})`}
                fontSize="23"
                fontWeight="800"
                fontFamily="'Hind Siliguri', sans-serif"
              >
                শিট নোট
              </text>
              <text
                x="0"
                y="65"
                fill="#F5D9CE"
                fontSize="12"
                fontWeight="600"
                fontFamily="'Hind Siliguri', sans-serif"
                opacity="0.95"
              >
                বাংলা সাহিত্য • সাধারণ জ্ঞান
              </text>
            </g>
          </g>
        </svg>

        {/* Top-left Corner Badge (matches CourseSubSubjectCard badge language) */}
        <span className="absolute top-0 left-0 z-20 px-2.5 py-0.5 rounded-br-xl text-[10px] sm:text-[11px] font-black tracking-tight shadow-xs bg-[#F5C76B] text-[#3B0A19]">
          PDF নোট
        </span>
      </div>

      {/* Bottom White Section (matches CourseSubSubjectCard exact vertical rhythm) */}
      <div className="bg-white flex-1 flex flex-col justify-center px-3 py-2.5 sm:px-3.5 sm:py-3 min-h-[60px] sm:min-h-[68px]">
        <h4 className="text-slate-900 font-black text-[13px] sm:text-[14.5px] leading-snug line-clamp-2 group-hover:text-[#7C1D3A] transition-colors">
          লেকচার শিট
        </h4>
        <div className="flex flex-wrap items-center gap-1 mt-1.5">
          <span className="text-[9px] font-bold text-slate-600 bg-slate-100 border border-slate-200/70 px-1.5 py-0.5 rounded-md truncate max-w-full">
            বাংলা সাহিত্য
          </span>
          <span className="text-[9px] font-bold text-slate-600 bg-slate-100 border border-slate-200/70 px-1.5 py-0.5 rounded-md truncate max-w-full">
            সাধারণ জ্ঞান
          </span>
        </div>
      </div>
    </div>
  );
}
