"use client";

import React from "react";
import { X, ExternalLink } from "lucide-react";

const BANNER_FONT =
  "'BanglaAnekDigits', var(--font-hind-siliguri), 'Hind Siliguri', 'Noto Sans Bengali', system-ui, sans-serif";

export const JOB_MASTER_FACEBOOK_URL = "https://www.facebook.com/jobmasterApp/";

export function QuizGiftBanner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 190"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="কুইজ খেলে জিতুন মোবাইল, ওয়াচ এবং এয়ারপড উপহার — ফলাফল ৩১ জানুয়ারী ২০২৭"
      className={`w-full h-auto block select-none ${className}`}
    >
      <defs>
        {/* Warm cream to peach-orange base background matching reference banner style */}
        <linearGradient id="qgb-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDF6EA" />
          <stop offset="46%" stopColor="#F4E2C5" />
          <stop offset="78%" stopColor="#F5D3B0" />
          <stop offset="100%" stopColor="#F7C49D" />
        </linearGradient>

        {/* Soft silk light swoosh */}
        <linearGradient id="qgb-silk" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Subtle warm peach column behind right badge */}
        <linearGradient id="qgb-col" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#EA580C" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#EA580C" stopOpacity="0.06" />
        </linearGradient>

        {/* Right scalloped gift badge gradient */}
        <linearGradient id="qgb-badge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F25114" />
          <stop offset="55%" stopColor="#E64109" />
          <stop offset="100%" stopColor="#C93300" />
        </linearGradient>

        {/* Front-facing smartphone frame gradient */}
        <linearGradient id="qgb-phone-frame" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="50%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>

        {/* Vibrant modern smartphone screen wallpaper */}
        <linearGradient id="qgb-phone-screen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="38%" stopColor="#1D4ED8" />
          <stop offset="75%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#FB923C" />
        </linearGradient>

        {/* Glass sheen overlay */}
        <linearGradient id="qgb-glass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.34" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Earbuds case glossy white body */}
        <linearGradient id="qgb-case-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>

        {/* Earbuds case inner cavity */}
        <linearGradient id="qgb-case-in" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>

        {/* Smartwatch band silver-white */}
        <linearGradient id="qgb-strap" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#CBD5E1" />
          <stop offset="45%" stopColor="#F1F5F9" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>

        {/* Smartwatch aluminum case */}
        <linearGradient id="qgb-watch-case" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="50%" stopColor="#475569" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>

        {/* Bottom date pill gradient */}
        <linearGradient id="qgb-pill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FDEED6" />
          <stop offset="100%" stopColor="#F5D7AC" />
        </linearGradient>

        {/* Soft shadow for badges & devices */}
        <filter id="qgb-soft-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#7C2D12" floodOpacity="0.18" />
        </filter>

        <filter id="qgb-badge-shadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#9A3412" floodOpacity="0.28" />
        </filter>

        <clipPath id="qgb-clip">
          <rect x="0" y="0" width="600" height="190" rx="22" ry="22" />
        </clipPath>

        <clipPath id="qgb-screen-clip">
          <rect x="54" y="23" width="70" height="138" rx="10" ry="10" />
        </clipPath>
      </defs>

      <g clipPath="url(#qgb-clip)">
        {/* Base warm gradient */}
        <rect x="0" y="0" width="600" height="190" fill="url(#qgb-bg)" />

        {/* Subtle decorative curved arc at top-left (reference style) */}
        <circle
          cx="18"
          cy="16"
          r="66"
          fill="none"
          stroke="#ECAD88"
          strokeWidth="12"
          strokeOpacity="0.34"
        />

        {/* Diagonal cream/white silk light bands */}
        <polygon points="150,-10 235,-10 110,200 25,200" fill="url(#qgb-silk)" opacity="0.7" />
        <polygon points="270,-10 385,-10 260,200 145,200" fill="url(#qgb-silk)" opacity="0.55" />
        <path
          d="M 190 190 Q 335 90 520 -10 L 560 -10 Q 380 105 260 190 Z"
          fill="#FFFFFF"
          opacity="0.26"
        />

        {/* Subtle vertical warm band behind right badge */}
        <rect x="444" y="0" width="90" height="190" fill="url(#qgb-col)" />

        {/* Soft bottom-left peach corner sweep */}
        <path
          d="M 0 130 Q 48 158 112 190 L 0 190 Z"
          fill="#F4B788"
          opacity="0.34"
        />

        {/* ===================================================== */}
        {/* LEFT: MODERN FRONT-FACING GADGET CLUSTER              */}
        {/* (No iPhone & no phone back side / rear cameras!)      */}
        {/* ===================================================== */}
        <g filter="url(#qgb-soft-shadow)">
          {/* Ground contact shadow */}
          <ellipse cx="102" cy="171" rx="84" ry="6.5" fill="#7C2D12" opacity="0.16" />

          {/* 1. Modern Front-Facing Bezel-less Smartphone */}
          <g>
            {/* Slim metal body */}
            <rect
              x="49"
              y="18"
              width="80"
              height="148"
              rx="14"
              fill="url(#qgb-phone-frame)"
              stroke="#64748B"
              strokeWidth="0.9"
            />
            {/* Right side power/volume buttons */}
            <rect x="129" y="54" width="2" height="16" rx="1" fill="#475569" />
            <rect x="129" y="76" width="2" height="11" rx="1" fill="#475569" />

            {/* Vibrant front display */}
            <g clipPath="url(#qgb-screen-clip)">
              <rect x="54" y="23" width="70" height="138" fill="url(#qgb-phone-screen)" />
              {/* Abstract smooth curves on wallpaper */}
              <path
                d="M 48 106 Q 86 68 130 98 L 130 165 L 48 165 Z"
                fill="#FFFFFF"
                opacity="0.22"
              />
              <path
                d="M 48 124 Q 90 92 130 116 L 130 165 L 48 165 Z"
                fill="#0284C7"
                opacity="0.4"
              />
              <circle cx="110" cy="48" r="24" fill="#FDE68A" opacity="0.25" />

              {/* Tiny centered Android-style punch-hole front camera */}
              <circle cx="89" cy="29.5" r="2.1" fill="#0B1120" />
              <circle cx="89.5" cy="29" r="0.6" fill="#38BDF8" opacity="0.7" />

              {/* Minimal clock on lockscreen */}
              <text
                x="89"
                y="54"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="14"
                fontWeight="700"
                fontFamily="system-ui, -apple-system, sans-serif"
                opacity="0.95"
              >
                10:09
              </text>
              <rect x="75" y="60" width="28" height="2.4" rx="1.2" fill="#FFFFFF" opacity="0.45" />

              {/* Diagonal glass sheen */}
              <polygon points="54,23 102,23 54,108" fill="url(#qgb-glass)" />
            </g>

            {/* Bottom slim home gesture bar */}
            <rect x="76" y="156" width="26" height="2.2" rx="1.1" fill="#FFFFFF" opacity="0.6" />
          </g>

          {/* 2. Open Wireless Earbuds Charging Case (Front-Left) */}
          <g transform="translate(15, 79)">
            {/* Soft contact shadow beneath case */}
            <ellipse cx="38" cy="89" rx="31" ry="4" fill="#334155" opacity="0.2" />

            {/* Open rounded top lid */}
            <path
              d="M 8 34 C 8 10 22 4 38 4 C 54 4 68 10 68 34 Z"
              fill="url(#qgb-case-body)"
              stroke="#CBD5E1"
              strokeWidth="0.9"
            />
            {/* Inner recessed cavities of open lid */}
            <ellipse cx="26" cy="26" rx="11" ry="13" fill="url(#qgb-case-in)" />
            <ellipse cx="50" cy="26" rx="11" ry="13" fill="url(#qgb-case-in)" />

            {/* Left wireless earbud */}
            <g>
              <rect x="21.5" y="25" width="6.5" height="14" rx="3.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
              <ellipse cx="25" cy="24" rx="6.8" ry="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.7" />
              <ellipse cx="27.2" cy="23.5" rx="1.9" ry="2.4" fill="#1E293B" />
              <ellipse cx="22.8" cy="21.6" rx="1.6" ry="0.9" fill="#334155" opacity="0.75" />
            </g>

            {/* Right wireless earbud */}
            <g>
              <rect x="48" y="25" width="6.5" height="14" rx="3.2" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
              <ellipse cx="51" cy="24" rx="6.8" ry="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.7" />
              <ellipse cx="48.8" cy="23.5" rx="1.9" ry="2.4" fill="#1E293B" />
              <ellipse cx="53.2" cy="21.6" rx="1.6" ry="0.9" fill="#334155" opacity="0.75" />
            </g>

            {/* Bottom glossy white case body */}
            <path
              d="M 4 36 Q 4 33 8 33 L 68 33 Q 72 33 72 36 L 72 62 C 72 80 57 88 38 88 C 19 88 4 80 4 62 Z"
              fill="url(#qgb-case-body)"
              stroke="#CBD5E1"
              strokeWidth="0.9"
            />
            {/* Front lid lip groove */}
            <rect x="28" y="33" width="20" height="3.2" rx="1.6" fill="#CBD5E1" opacity="0.75" />
            {/* Tiny green charging LED dot */}
            <circle cx="38" cy="57" r="2.1" fill="#22C55E" />
            <circle cx="38" cy="57" r="3.6" fill="#22C55E" opacity="0.22" />
            {/* Subtle glossy highlight */}
            <path
              d="M 10 40 L 22 40 L 16 74 Q 10 68 10 58 Z"
              fill="#FFFFFF"
              opacity="0.65"
            />
          </g>

          {/* 3. Modern Smartwatch (Front-Right) */}
          <g transform="translate(107, 75)">
            {/* Side curved band loop (modern look inspired by reference) */}
            <path
              d="M 40 16 C 68 14 82 28 82 52 C 82 76 66 92 38 90 L 38 78 C 58 79 70 68 70 52 C 70 36 58 27 40 28 Z"
              fill="url(#qgb-strap)"
              stroke="#94A3B8"
              strokeWidth="0.7"
            />
            {/* Strap inner clasp detail */}
            <circle cx="67" cy="64" r="3.3" fill="#CBD5E1" stroke="#64748B" strokeWidth="0.7" />

            {/* Top & bottom strap connectors */}
            <path d="M 15 24 Q 19 8 36 8 Q 49 8 53 24 Z" fill="url(#qgb-strap)" />
            <path d="M 14 81 Q 20 93 36 93 Q 50 93 54 81 Z" fill="url(#qgb-strap)" />

            {/* Aluminum rounded watch body */}
            <rect
              x="7"
              y="20"
              width="54"
              height="62"
              rx="15"
              fill="url(#qgb-watch-case)"
              stroke="#CBD5E1"
              strokeWidth="0.9"
            />
            {/* Right side tactile crown dial */}
            <rect x="60" y="42" width="4.5" height="13" rx="2.2" fill="#64748B" stroke="#CBD5E1" strokeWidth="0.6" />

            {/* Dark OLED screen */}
            <rect x="12" y="25" width="44" height="52" rx="11" fill="#0B1220" />

            {/* Time */}
            <text
              x="34"
              y="42"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
            >
              10:09
            </text>

            {/* Colorful activity arcs */}
            <path
              d="M 21 67 A 13 13 0 1 1 47 67"
              fill="none"
              stroke="#EF4444"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M 25 65.5 A 9.2 9.2 0 1 1 43 65.5"
              fill="none"
              stroke="#22C55E"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <path
              d="M 29 63.8 A 5.4 5.4 0 1 1 39 63.8"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <text
              x="34"
              y="69"
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="7"
              fontWeight="700"
              fontFamily="system-ui, -apple-system, sans-serif"
              opacity="0.92"
            >
              72
            </text>

            {/* Glass reflection sheen */}
            <path
              d="M 12 36 Q 12 25 23 25 L 40 25 L 12 58 Z"
              fill="#FFFFFF"
              opacity="0.14"
            />
          </g>
        </g>

        {/* ===================================================== */}
        {/* CENTER: CRISP BENGALI TEXT CONTENT                    */}
        {/* ===================================================== */}
        <g>
          <text
            x="332"
            y="64"
            textAnchor="middle"
            fill="#E5460B"
            fontSize="24"
            fontWeight="800"
            fontFamily={BANNER_FONT}
          >
            কুইজ খেলে জিতুন
          </text>

          <text
            x="332"
            y="99"
            textAnchor="middle"
            fill="#2B1E16"
            fontSize="20"
            fontWeight="800"
            fontFamily={BANNER_FONT}
          >
            মোবাইল, ওয়াচ এবং এয়ারপড
          </text>

          {/* Bottom result date pill matching reference banner pill style */}
          <g filter="url(#qgb-soft-shadow)">
            <rect
              x="220"
              y="121"
              width="224"
              height="34"
              rx="17"
              fill="url(#qgb-pill)"
              stroke="#E55415"
              strokeWidth="1.2"
              strokeOpacity="0.45"
            />
            <text
              x="320"
              y="143"
              textAnchor="middle"
              fill="#312319"
              fontSize="13.5"
              fontWeight="700"
              fontFamily={BANNER_FONT}
            >
              ফলাফল - ৩১ জানুয়ারী ২০২৭
            </text>
            {/* Small orange accent circle with white chevron */}
            <circle cx="426" cy="138" r="11" fill="#E6480E" />
            <path
              d="M 424 133.5 L 429 138 L 424 142.5"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </g>

        {/* ===================================================== */}
        {/* RIGHT: SCALLOPED "উপহার" BADGE (REF "ফ্রি" STYLE)     */}
        {/* ===================================================== */}
        <g filter="url(#qgb-badge-shadow)">
          <path
            d="M 480 44
               Q 494 34 508 42
               Q 526 28 544 42
               Q 558 34 572 44
               Q 582 54 578 72
               L 578 122
               Q 582 140 572 150
               Q 558 160 544 152
               Q 526 164 508 152
               Q 494 160 480 150
               Q 470 140 474 122
               L 474 72
               Q 470 54 480 44 Z"
            fill="url(#qgb-badge)"
            stroke="#FFF4E5"
            strokeWidth="1.6"
            strokeOpacity="0.65"
          />

          {/* Tiny crisp bow / gift icon accent at top inside badge */}
          <path
            d="M 526 57 C 520 50 512 52 515 58 C 517 61 524 60 526 57 Z M 526 57 C 532 50 540 52 537 58 C 535 61 528 60 526 57 Z"
            fill="#FDE68A"
          />
          <circle cx="526" cy="57.5" r="2.1" fill="#FFFBEB" />

          {/* Main badge label */}
          <text
            x="526"
            y="108"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="30"
            fontWeight="800"
            fontFamily={BANNER_FONT}
          >
            উপহার
          </text>

          {/* Subtle bottom tagline inside badge */}
          <line x1="496" y1="122" x2="556" y2="122" stroke="#FDE68A" strokeWidth="1.2" strokeOpacity="0.6" />
          <circle cx="491" cy="70" r="2.2" fill="#FDE68A" opacity="0.9" />
          <circle cx="561" cy="134" r="1.9" fill="#FFFBEB" opacity="0.85" />
          <path
            d="M 559 64 L 560.6 68 L 564.6 69.6 L 560.6 71.2 L 559 75.2 L 557.4 71.2 L 553.4 69.6 L 557.4 68 Z"
            fill="#FDE68A"
          />
        </g>

        {/* Crisp subtle inner frame highlight */}
        <rect
          x="1"
          y="1"
          width="598"
          height="188"
          rx="21"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeOpacity="0.65"
        />
      </g>
    </svg>
  );
}

export function QuizGiftRulesModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[1400] bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-gift-rules-title"
    >
      <div
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-orange-100 overflow-hidden max-h-[90vh] flex flex-col text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Row */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-orange-50/40 shrink-0">
          <h3
            id="quiz-gift-rules-title"
            className="text-sm sm:text-base font-black text-slate-800"
          >
            প্রতিযোগীতার নিয়মাবলী
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 cursor-pointer transition-all active:scale-95"
          >
            <X className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Same SVG Banner at top */}
          <div className="rounded-2xl overflow-hidden shadow-md shadow-orange-500/10 border border-orange-200/50">
            <QuizGiftBanner />
          </div>

          {/* Rules List */}
          <div className="space-y-2.5">
            <h4 className="text-sm sm:text-base font-black text-[#E5460B]">
              প্রতিযোগীতার নিয়মঃ
            </h4>

            <div className="space-y-2 text-[13px] sm:text-sm font-semibold text-slate-700 leading-relaxed">
              <div className="flex items-start gap-2.5 bg-orange-50/60 border border-orange-100 rounded-xl px-3 py-2.5">
                <span className="font-black text-[#FF6A00] shrink-0">১।</span>
                <span>প্রতিযোগীকে অবশ্যই Job Master ফেসবুক পেজে লাইক দিতে হবে।</span>
              </div>
              <div className="flex items-start gap-2.5 bg-orange-50/60 border border-orange-100 rounded-xl px-3 py-2.5">
                <span className="font-black text-[#FF6A00] shrink-0">২।</span>
                <span>
                  প্রতিযোগীকে Job Master ফেসবুক পেজের যে কোন একটি &quot;ভিডিও পোস্ট&quot; নিজের ওয়ালে পাবলিক/ফ্রেন্ড করে শেয়ার করতে হবে।
                </span>
              </div>
              <div className="flex items-start gap-2.5 bg-orange-50/60 border border-orange-100 rounded-xl px-3 py-2.5">
                <span className="font-black text-[#FF6A00] shrink-0">৩।</span>
                <span>যে কোন একজন ফ্রেন্ড কে জব মাস্টার অ্যাপে ইনভাইট বা যুক্ত করতে হবে।</span>
              </div>
            </div>
          </div>

          {/* Encouraging Text */}
          <p className="text-[13px] sm:text-sm font-bold text-slate-800 bg-amber-50/80 border border-amber-200/80 rounded-2xl px-3.5 py-3 leading-relaxed text-center">
            তো আর দেরী কেন ? এখনি দেখাও তোমার প্রতিভা। আর জিতে নাও হাজার হাজার টাকার উপহার।
          </p>

          {/* Facebook Page Row */}
          <div className="flex items-center justify-center flex-wrap gap-2 pt-0.5">
            <span className="text-[13px] sm:text-sm font-bold text-slate-700">
              জব মাস্টার ফেসবুক পেজঃ
            </span>
            <a
              href={JOB_MASTER_FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1877F2]/10 hover:bg-[#1877F2]/15 border border-[#1877F2]/25 text-[#1877F2] font-extrabold text-xs sm:text-sm transition-all active:scale-95"
            >
              <svg viewBox="0 0 48 48" className="w-4.5 h-4.5 shrink-0" aria-hidden="true">
                <circle cx="24" cy="24" r="20" fill="#1877F2" />
                <path
                  d="M27.3 43.7V27.6h5.4l.8-6.3h-6.2v-4c0-1.8.5-3.1 3.1-3.1h3.3V8.6c-.6-.1-2.5-.2-4.8-.2-4.8 0-8 2.9-8 8.3v4.6h-5.4v6.3h5.4v16.1a20.1 20.1 0 006.4 0z"
                  fill="#FFFFFF"
                />
              </svg>
              <span>Job Master</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>
        </div>

        {/* Bottom Close Action */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#FF6A00] hover:bg-[#E05E00] text-white font-extrabold text-xs sm:text-sm transition-all active:scale-[0.98] cursor-pointer shadow-sm shadow-orange-500/20"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}
