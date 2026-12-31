"use client";

import React from "react";
import { toBanglaDigits } from "@/src/lib/exams";
import type { LectureSheet } from "@/src/lib/lecture_sheets";
import { getCoverConfig } from "@/src/lib/lecture_cover_configs";

interface LectureBookCoverProps {
  sheet: LectureSheet;
  subjectLabel?: string;
  compact?: boolean;
}

export default function LectureBookCover({
  sheet,
  subjectLabel = "বাংলা সাহিত্য",
  compact = false,
}: LectureBookCoverProps) {
  const cfg = getCoverConfig(sheet);
  const p = `lc-${cfg.id}`;
  const font = "var(--font-hind-siliguri), 'Hind Siliguri', sans-serif";
  const isSpiral = cfg.binding === "spiral";
  const pageText = sheet.pageCount ? `${toBanglaDigits(sheet.pageCount)} পৃষ্ঠা` : "PDF";

  // Content offset slightly right for spiral binding coils or spine crease
  const cx = isSpiral ? 160 : 156;
  const contentLeft = isSpiral ? 38 : 30;
  const contentRight = 278;
  const contentWidth = contentRight - contentLeft;

  return (
    <div
      className={`relative w-full aspect-[3/4] select-none transition-transform duration-200 ${
        compact
          ? "rounded-r-xl rounded-l-sm shadow-[0_8px_18px_rgba(15,23,42,0.22)]"
          : "rounded-r-[10px] rounded-l-[3px] shadow-[3px_6px_14px_rgba(15,23,42,0.22),0_1px_3px_rgba(15,23,42,0.12)] group-hover:shadow-[5px_12px_22px_rgba(15,23,42,0.28)]"
      }`}
    >
      {/* Realistic subtle page stack edge on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] bottom-[3px] -right-[2.5px] w-[3px] rounded-r-[2px] bg-[repeating-linear-gradient(180deg,#f8f5ee_0px,#f8f5ee_1px,#dcd5c9_1px,#dcd5c9_2px)] opacity-90"
      />

      <svg
        viewBox="0 0 300 400"
        className="w-full h-full block overflow-hidden rounded-r-[10px] rounded-l-[3px]"
        role="img"
        aria-label={`${sheet.lectureNumber} ${sheet.shortTitle}`}
      >
        <defs>
          {/* Main Cover Gradient */}
          <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={cfg.bgTop} />
            <stop offset="100%" stopColor={cfg.bgBottom} />
          </linearGradient>

          {/* Realistic Cover Gloss Sheen */}
          <linearGradient id={`${p}-sheen`} x1="0" y1="0" x2="1" y2="0.85">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.03" />
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
          </linearGradient>

          {/* Spine Shadow Gradient */}
          <linearGradient id={`${p}-spine`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.42" />
            <stop offset="32%" stopColor="#000000" stopOpacity="0.12" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="72%" stopColor="#000000" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>

          {/* Subtle Paper/Linen Grain */}
          <filter id={`${p}-grain`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>

          {/* Photo Clip Paths */}
          {cfg.photo && cfg.photoShape === "rect" && cfg.motif === "ruins" && (
            <clipPath id={`${p}-clip`}>
              <rect x="48" y="160" width="222" height="150" rx="8" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "punthi" && (
            <clipPath id={`${p}-clip`}>
              <path d="M52,240 A104,88 0 0,1 260,240 L260,318 L52,318 Z" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "portrait-arch" && (
            <clipPath id={`${p}-clip`}>
              <path d="M98,214 A58,58 0 0,1 214,214 L214,322 L98,322 Z" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "portrait-laurel" && (
            <clipPath id={`${p}-clip`}>
              <rect x="97" y="176" width="118" height="148" rx="12" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "portrait-medallion" && (
            <clipPath id={`${p}-clip`}>
              <circle cx="156" cy="248" r="71" />
            </clipPath>
          )}
          {cfg.photo && (cfg.motif === "memorial" || cfg.motif === "bd-parliament") && (
            <clipPath id={`${p}-clip`}>
              <rect x="40" y="158" width="232" height="162" rx="10" />
            </clipPath>
          )}
          {cfg.motif === "bd-three-leaders" && (
            <>
              <clipPath id={`${p}-zia-clip`}>
                <rect x="26" y="159" width="110" height="148" rx="9" />
              </clipPath>
              <clipPath id={`${p}-osmani-clip`}>
                <rect x="176" y="159" width="110" height="148" rx="9" />
              </clipPath>
              <clipPath id={`${p}-mujib-clip`}>
                <circle cx="156" cy="264" r="32" />
              </clipPath>
            </>
          )}

          {/* Royal Photo Vignette Gradient */}
          {cfg.motif === "royal-photo" && (
            <>
              <linearGradient id={`${p}-royal-top`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#09183F" stopOpacity="0.98" />
                <stop offset="52%" stopColor="#0C2259" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#0C2259" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${p}-royal-bottom`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#07122D" stopOpacity="0" />
                <stop offset="72%" stopColor="#07122D" stopOpacity="0.86" />
                <stop offset="100%" stopColor="#07122D" stopOpacity="1" />
              </linearGradient>
            </>
          )}

          {/* Soft Spiral Metallic Ring Gradient */}
          <linearGradient id={`${p}-coil`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1F2937" />
            <stop offset="35%" stopColor="#64748B" />
            <stop offset="65%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>

        {/* Base Cover Fill */}
        <rect x="0" y="0" width="300" height="400" fill={`url(#${p}-bg)`} />

        {/* Subtle Paper Grain Overlay */}
        <rect
          x="0"
          y="0"
          width="300"
          height="400"
          filter={`url(#${p}-grain)`}
          opacity={cfg.textureOpacity ?? 0.09}
          style={{ mixBlendMode: "overlay" }}
        />

        {/* Decorative Unique Background Geometry Per Lecture */}
        {cfg.motif === "ruins" && (
          <g>
            <rect
              x="34"
              y="18"
              width="250"
              height="332"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1.2"
              opacity="0.32"
            />
            <rect
              x="39"
              y="23"
              width="240"
              height="322"
              rx="6"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="0.6"
              strokeDasharray="4 3"
              opacity="0.3"
            />
            {/* Top terracotta motif bar */}
            <g opacity="0.14" stroke={cfg.accent} fill="none" strokeWidth="1">
              <circle cx="84" cy="112" r="24" />
              <circle cx="236" cy="112" r="24" />
              <path d="M52,140 L268,140" />
            </g>
            {/* Bottom warm curve */}
            <path d="M0,334 Q155,310 300,342 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            {/* Real Photo Frame */}
            <rect x="44" y="156" width="230" height="158" rx="10" fill={cfg.accentDark} opacity="0.55" />
            <image
              href={cfg.photo}
              x="48"
              y="160"
              width="222"
              height="150"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect
              x="48"
              y="160"
              width="222"
              height="150"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="2.4"
            />
          </g>
        )}

        {cfg.motif === "rhythm" && (
          <g>
            {/* Flowing rhythmic arcs representing Bengali chhanda/meter */}
            <g opacity="0.16" stroke={cfg.accent} fill="none" strokeWidth="2">
              <path d="M25,112 Q95,70 165,112 T305,112" />
              <path d="M25,130 Q95,88 165,130 T305,130" />
              <path d="M25,255 Q95,215 165,255 T305,255" />
            </g>
            <path d="M0,295 Q110,235 300,262 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.55" />
            <path d="M0,310 Q145,252 300,292 L300,400 L0,400 Z" fill={cfg.waveColor} />
            {/* Editorial checklist card */}
            <rect
              x="46"
              y="156"
              width="226"
              height="118"
              rx="14"
              fill="#FFFDF2"
              stroke="#E5B943"
              strokeWidth="1.5"
              opacity="0.96"
            />
            {(cfg.bullets || []).map((b, i) => (
              <g key={b} transform={`translate(62, ${184 + i * 32})`}>
                <circle cx="9" cy="-4" r="9.5" fill={cfg.accent} />
                <path
                  d="M5,-4 L8,-1 L13.5,-7"
                  fill="none"
                  stroke="#FFF8D6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x="27"
                  y="1.5"
                  fill="#24116B"
                  fontSize="14.5"
                  fontWeight="700"
                  fontFamily={font}
                >
                  {b}
                </text>
              </g>
            ))}
            {/* Decorative fountain pen nib emblem */}
            <g transform="translate(226, 286) rotate(-18)" opacity="0.92">
              <path d="M18,0 L34,28 L18,46 L2,28 Z" fill="#FDE047" stroke="#FFFDF2" strokeWidth="1.4" />
              <line x1="18" y1="0" x2="18" y2="27" stroke="#24116B" strokeWidth="1.8" />
              <circle cx="18" cy="27" r="3.2" fill="#24116B" />
            </g>
          </g>
        )}

        {cfg.motif === "punthi" && (
          <g>
            {/* Ornamental manuscript corner border */}
            <rect
              x="26"
              y="18"
              width="256"
              height="332"
              rx="10"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1.4"
              opacity="0.45"
            />
            <rect
              x="32"
              y="24"
              width="244"
              height="320"
              rx="7"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="0.7"
              opacity="0.3"
            />
            {/* Arched real punthi manuscript & lamp photograph */}
            <path
              d="M48,238 A108,92 0 0,1 264,238 L264,322 L48,322 Z"
              fill="#2B070E"
              opacity="0.7"
            />
            <image
              href={cfg.photo}
              x="52"
              y="150"
              width="208"
              height="168"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <path
              d="M52,240 A104,88 0 0,1 260,240 L260,318 L52,318 Z"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="2.4"
            />
            {/* Gold lotus crown accent */}
            <g transform="translate(156, 144)" fill={cfg.accent} opacity="0.9">
              <path d="M0,-9 C5,-3 5,3 0,6 C-5,3 -5,-3 0,-9 Z" />
              <path d="M-11,-3 C-6,-4 -2,0 -1,5 C-7,4 -11,1 -11,-3 Z" />
              <path d="M11,-3 C6,-4 2,0 1,5 C7,4 11,1 11,-3 Z" />
            </g>
          </g>
        )}

        {cfg.motif === "lantern" && (
          <g>
            {/* Subtle geometric lattice pattern */}
            <g opacity="0.09" stroke={cfg.accent} fill="none" strokeWidth="1">
              <path d="M22,22 L286,22 M22,340 L286,340" />
              <path d="M156,142 L202,172 L156,202 L110,172 Z" />
              <rect x="28" y="20" width="252" height="328" rx="8" />
            </g>
            {/* Glowing golden lantern illustration */}
            <g transform="translate(156, 198)">
              <circle cx="0" cy="-12" r="56" fill="#FACC15" opacity="0.12" />
              <circle cx="0" cy="-12" r="36" fill="#FDE047" opacity="0.18" />
              <line x1="0" y1="-56" x2="0" y2="-36" stroke="#FACC15" strokeWidth="2.4" />
              <path d="M-16,-36 L16,-36 L22,-22 L-22,-22 Z" fill="#EAB308" />
              <rect x="-18" y="-22" width="36" height="34" rx="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
              <path d="M0,-16 C7,-7 7,2 0,8 C-7,2 -7,-7 0,-16 Z" fill="#EA580C" />
              <path d="M-24,12 L24,12 L18,22 L-18,22 Z" fill="#CA8A04" />
            </g>
            {/* Syllabus topics card */}
            <rect
              x="44"
              y="246"
              width="224"
              height="84"
              rx="10"
              fill={cfg.accentDark}
              fillOpacity="0.62"
              stroke={cfg.accent}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={271 + i * 23}
                textAnchor="middle"
                fill="#ECFDF5"
                fontSize="13.2"
                fontWeight="600"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "scroll" && (
          <g>
            {/* Layered sunset curve */}
            <path d="M0,256 Q155,212 300,264 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.45" />
            <path d="M0,288 Q160,245 300,295 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Dual parchment scroll illustration */}
            <g transform="translate(88, 150)">
              <rect x="0" y="8" width="136" height="72" rx="6" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
              <rect x="-8" y="2" width="14" height="84" rx="5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
              <rect x="130" y="2" width="14" height="84" rx="5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
              <g stroke="#B45309" strokeWidth="1.6" strokeLinecap="round" opacity="0.72">
                <line x1="20" y1="24" x2="112" y2="24" />
                <line x1="20" y1="36" x2="100" y2="36" />
                <line x1="20" y1="48" x2="116" y2="48" />
                <line x1="20" y1="60" x2="86" y2="60" />
              </g>
              {/* Wax seal */}
              <circle cx="106" cy="62" r="9" fill="#B91C1C" stroke="#FEF3C7" strokeWidth="1.2" />
            </g>
            {/* Clean bullets */}
            {(cfg.bullets || []).map((b, i) => (
              <g key={b} transform={`translate(${cx}, ${266 + i * 24})`}>
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill="#FFFBEB"
                  fontSize="13.5"
                  fontWeight="600"
                  fontFamily={font}
                >
                  {b}
                </text>
              </g>
            ))}
          </g>
        )}

        {cfg.motif === "boat" && (
          <g>
            {/* Nakshi-kantha subtle diamond pattern */}
            <g opacity="0.1" stroke={cfg.accent} fill="none" strokeWidth="1">
              <path d="M156,18 L272,134 L156,250 L40,134 Z" />
              <path d="M156,34 L256,134 L156,234 L56,134 Z" />
            </g>
            {/* Crescent moon */}
            <path d="M236,158 A16,16 0 1,1 222,181 A13,13 0 1,0 236,158 Z" fill="#FDE68A" opacity="0.92" />
            {/* River wave & traditional Bengal boat */}
            <path d="M0,236 Q75,222 150,236 T300,236 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.48" />
            <g transform="translate(88, 178)">
              <path d="M10,42 Q68,54 128,42 L114,56 Q68,64 24,56 Z" fill="#0F2E2D" stroke="#CCFBF1" strokeWidth="1.2" />
              <path d="M40,42 Q68,8 96,42 Z" fill="#CCFBF1" opacity="0.95" />
              <line x1="68" y1="6" x2="68" y2="44" stroke="#0F2E2D" strokeWidth="2.2" />
              <path d="M98,38 L120,26" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
            </g>
            <path d="M0,248 Q75,236 150,248 T300,248 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.94" />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={278 + i * 24}
                textAnchor="middle"
                fill="#ECFEFF"
                fontSize="13.5"
                fontWeight="600"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "colonnade" && (
          <g>
            {/* Dynamic warm arc base */}
            <path d="M0,266 Q160,185 300,266 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Classical Fort William College arch colonnade */}
            <g transform="translate(74, 152)" opacity="0.94">
              <rect x="0" y="66" width="170" height="10" rx="2" fill="#FFF7ED" />
              <path d="M8,16 L85,0 L162,16 Z" fill="#FFF7ED" />
              <rect x="14" y="18" width="142" height="6" fill="#FFEDD5" />
              {[22, 54, 86, 118, 146].map((xPos) => (
                <rect key={xPos} x={xPos} y="24" width="10" height="42" rx="1.5" fill="#FFF7ED" />
              ))}
              {/* Open book floating gracefully below */}
              <path d="M40,88 Q62,80 85,90 Q108,80 130,88 L126,104 Q108,97 85,106 Q62,97 44,104 Z" fill="#FEF3C7" stroke="#9A3412" strokeWidth="1.5" />
              <line x1="85" y1="90" x2="85" y2="106" stroke="#9A3412" strokeWidth="1.6" />
            </g>
            {/* Bullets cleanly positioned */}
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={282 + i * 22}
                textAnchor="middle"
                fill="#FFF7ED"
                fontSize="13.5"
                fontWeight="700"
                fontFamily={font}
              >
                {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "quill" && (
          <g>
            {/* Fine engraved newspaper column lines */}
            <rect
              x="28"
              y="18"
              width="252"
              height="332"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1"
              opacity="0.28"
            />
            <g opacity="0.11" stroke={cfg.accent} strokeWidth="1">
              <line x1="48" y1="154" x2="264" y2="154" />
              <line x1="48" y1="306" x2="264" y2="306" />
            </g>
            {/* Author Roster Card */}
            <rect
              x="40"
              y="162"
              width="232"
              height="148"
              rx="10"
              fill="#03212D"
              fillOpacity="0.6"
              stroke={cfg.accent}
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x="56"
                y={188 + i * 25.5}
                fill="#ECFEFF"
                fontSize="12.2"
                fontWeight="600"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
            {/* Decorative classical quill */}
            <g transform="translate(226, 304) rotate(22)" opacity="0.85">
              <path d="M0,0 C10,-22 24,-34 32,-42 C24,-24 18,-10 8,6 Z" fill="#67E8F9" />
              <line x1="0" y1="14" x2="28" y2="-36" stroke="#ECFEFF" strokeWidth="1.4" />
            </g>
          </g>
        )}

        {cfg.motif === "books" && (
          <g>
            {/* Antique corner frame */}
            <rect
              x="28"
              y="18"
              width="252"
              height="332"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1.2"
              opacity="0.34"
            />
            <path d="M0,256 Q140,210 300,262 L300,400 L0,400 Z" fill="#FFFFFF" fillOpacity="0.28" />
            {/* Clean 2-author bar */}
            <rect
              x="40"
              y="156"
              width="232"
              height="62"
              rx="9"
              fill={cfg.accent}
              fillOpacity="0.1"
              stroke={cfg.accent}
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={182 + i * 23}
                textAnchor="middle"
                fill={cfg.titleColor}
                fontSize="12.4"
                fontWeight="700"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
            {/* Realistic stacked hardcover classics */}
            <g transform="translate(76, 232)">
              {/* Bottom book */}
              <rect x="6" y="64" width="148" height="22" rx="4" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1.4" />
              <rect x="18" y="68" width="128" height="14" rx="2" fill="#FEF3C7" />
              <line x1="24" y1="75" x2="134" y2="75" stroke="#B45309" strokeWidth="1.2" opacity="0.6" />
              {/* Middle book */}
              <rect x="18" y="42" width="132" height="22" rx="4" fill="#3F4E1E" stroke="#1E270C" strokeWidth="1.4" />
              <rect x="28" y="46" width="114" height="14" rx="2" fill="#ECFDF5" />
              {/* Top tilted book */}
              <g transform="rotate(-7, 82, 26)">
                <rect x="14" y="16" width="130" height="22" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="1.4" />
                <rect x="26" y="20" width="110" height="14" rx="2" fill="#FFFBEB" />
                <path d="M52,38 L52,58 L58,52 L64,58 L64,38 Z" fill="#DC2626" />
              </g>
            </g>
          </g>
        )}

        {cfg.motif === "portrait-arch" && (
          <g>
            {/* Soft editorial arch backdrop */}
            <circle cx="242" cy="88" r="108" fill="#FFFFFF" fillOpacity="0.22" />
            {/* Dramatic crimson bottom wave */}
            <path d="M0,290 Q150,240 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} />
            <path d="M0,302 Q145,256 300,278" fill="none" stroke="#FBCFE8" strokeWidth="2.5" opacity="0.7" />
            {/* Gilded Arched Portrait Frame */}
            <path
              d="M94,212 A62,62 0 0,1 218,212 L218,326 L94,326 Z"
              fill="#4C0519"
              opacity="0.35"
            />
            <image
              href={cfg.photo}
              x="98"
              y="156"
              width="116"
              height="168"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <path
              d="M98,214 A58,58 0 0,1 214,214 L214,322 L98,322 Z"
              fill="none"
              stroke="#FFF1F2"
              strokeWidth="3.5"
            />
            <path
              d="M94,212 A62,62 0 0,1 218,212 L218,326 L94,326 Z"
              fill="none"
              stroke="#EAB308"
              strokeWidth="1.2"
              opacity="0.85"
            />
          </g>
        )}

        {cfg.motif === "portrait-laurel" && (
          <g>
            {/* Elegant archival border */}
            <rect
              x="28"
              y="18"
              width="252"
              height="332"
              rx="8"
              fill="none"
              stroke="#4C1139"
              strokeWidth="1"
              opacity="0.22"
            />
            {/* Royal plum curved base */}
            <path d="M0,278 Q155,228 300,256 L300,400 L0,400 Z" fill={cfg.waveColor} />
            <path d="M0,286 Q155,238 300,264" fill="none" stroke="#E5C06B" strokeWidth="2.2" opacity="0.85" />
            {/* Collector's portrait frame */}
            <rect x="92" y="171" width="128" height="158" rx="14" fill="#2A091F" opacity="0.35" />
            <image
              href={cfg.photo}
              x="97"
              y="176"
              width="118"
              height="148"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect
              x="97"
              y="176"
              width="118"
              height="148"
              rx="12"
              fill="none"
              stroke="#E8C778"
              strokeWidth="2.8"
            />
            {/* Subtle golden wreath leaves flanking frame */}
            <g fill="#E8C778" opacity="0.85">
              <ellipse cx="83" cy="240" rx="5" ry="9" transform="rotate(-25 83 240)" />
              <ellipse cx="80" cy="258" rx="4.5" ry="8" transform="rotate(-12 80 258)" />
              <ellipse cx="229" cy="240" rx="5" ry="9" transform="rotate(25 229 240)" />
              <ellipse cx="232" cy="258" rx="4.5" ry="8" transform="rotate(12 232 258)" />
            </g>
          </g>
        )}

        {cfg.motif === "portrait-medallion" && (
          <g>
            {/* Dynamic rebel diagonal stripes */}
            <path d="M0,264 L300,322 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            <path d="M0,248 L300,308 L300,322 L0,264 Z" fill={cfg.accent} />
            <path d="M0,282 L300,340 L300,348 L0,290 Z" fill={cfg.waveSecondary} opacity="0.72" />
            {/* Circular brass medallion frame */}
            <circle cx="156" cy="248" r="78" fill="#3F210B" opacity="0.32" />
            <circle cx="156" cy="248" r="74" fill="#FBF3E2" />
            <image
              href={cfg.photo}
              x="85"
              y="177"
              width="142"
              height="142"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <circle cx="156" cy="248" r="71" fill="none" stroke="#FDE68A" strokeWidth="3.2" />
            <circle cx="156" cy="248" r="75.5" fill="none" stroke="#3F210B" strokeWidth="1.2" opacity="0.5" />
          </g>
        )}

        {cfg.motif === "botanical" && (
          <g>
            {/* Sweeping botanical arcs */}
            <circle cx="268" cy="70" r="110" fill="#FFFFFF" fillOpacity="0.1" />
            <path d="M0,298 Q165,254 300,290 L300,400 L0,400 Z" fill={cfg.waveColor} />
            {/* Crisp author roster card */}
            <rect
              x="36"
              y="150"
              width="240"
              height="160"
              rx="12"
              fill="#ECFDF5"
              fillOpacity="0.88"
              stroke="#14532D"
              strokeOpacity="0.22"
              strokeWidth="1.2"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x="50"
                y={176 + i * 22.5}
                fill="#052E16"
                fontSize="12.2"
                fontWeight="700"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "modern-grid" && (
          <g>
            {/* Minimalist modernist editorial diagonal lines */}
            <g opacity="0.14" stroke="#9A3412" strokeWidth="1">
              <line x1="28" y1="138" x2="280" y2="138" />
              <line x1="28" y1="308" x2="280" y2="308" />
              <circle cx="250" cy="60" r="46" fill="none" />
              <circle cx="250" cy="60" r="30" fill="none" />
            </g>
            {/* Signature burnt-vermilion wave */}
            <path d="M0,308 Q160,268 300,304 L300,400 L0,400 Z" fill={cfg.accent} />
            <path d="M0,318 Q160,280 300,316" fill="none" stroke="#FDE68A" strokeWidth="1.6" opacity="0.7" />
            {/* Author index with refined vertical divider */}
            <rect
              x="36"
              y="148"
              width="240"
              height="162"
              rx="10"
              fill="#FFFBF4"
              fillOpacity="0.92"
              stroke="#D6C3A5"
              strokeWidth="1"
            />
            <line x1="50" y1="162" x2="50" y2="296" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x="60"
                y={173 + i * 20}
                fill="#1F2937"
                fontSize="11.6"
                fontWeight="700"
                fontFamily={font}
              >
                {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "memorial" && (
          <g>
            {/* Deep crimson commemorative bottom band */}
            <path d="M0,308 Q156,288 300,312 L300,400 L0,400 Z" fill={cfg.waveColor} />
            {/* Glowing red sunrise halo behind Shaheed Minar frame */}
            <circle cx="156" cy="238" r="88" fill="#DC2626" opacity="0.16" />
            {/* Real Shaheed Minar photo */}
            <rect x="36" y="154" width="240" height="170" rx="12" fill="#0B161B" opacity="0.65" />
            <image
              href={cfg.photo}
              x="40"
              y="158"
              width="232"
              height="162"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect
              x="40"
              y="158"
              width="232"
              height="162"
              rx="10"
              fill="none"
              stroke="#FDE68A"
              strokeWidth="2.2"
              opacity="0.9"
            />
            {/* Thin crimson top hairline accent */}
            <rect x="96" y="14" width="120" height="3" rx="1.5" fill="#EF4444" />
          </g>
        )}

        {/* ===== BANGLADESH AFFAIRS (GK) BESPOKE REALISTIC MOTIFS ===== */}
        {cfg.motif === "bd-mughal" && (
          <g>
            <rect x="26" y="18" width="256" height="332" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.3" opacity="0.42" />
            <rect x="32" y="24" width="244" height="320" rx="7" fill="none" stroke={cfg.accent} strokeWidth="0.6" strokeDasharray="4 3" opacity="0.28" />
            <path d="M0,256 Q155,212 300,256 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            {/* Sixty Dome / Lalbagh Mughal Mosque Silhouette */}
            <g transform="translate(56, 152)">
              <rect x="14" y="64" width="172" height="22" rx="2" fill={cfg.accent} fillOpacity="0.9" />
              {/* Side minarets */}
              <rect x="6" y="34" width="12" height="52" rx="2" fill={cfg.accent} opacity="0.88" />
              <path d="M6,34 L12,20 L18,34 Z" fill={cfg.accent} />
              <rect x="182" y="34" width="12" height="52" rx="2" fill={cfg.accent} opacity="0.88" />
              <path d="M182,34 L188,20 L194,34 Z" fill={cfg.accent} />
              {/* 3 Mughal Domes */}
              <path d="M36,64 C36,42 74,42 74,64 Z" fill={cfg.accent} opacity="0.92" />
              <path d="M74,64 C74,24 126,24 126,64 Z" fill={cfg.accent} />
              <path d="M126,64 C126,42 164,42 164,64 Z" fill={cfg.accent} opacity="0.92" />
              <line x1="100" y1="18" x2="100" y2="28" stroke={cfg.accent} strokeWidth="2.2" />
              <circle cx="100" cy="15" r="3" fill={cfg.accent} />
              {/* Arched doorways */}
              <path d="M46,86 L46,74 A9,9 0 0,1 64,74 L64,86 Z" fill="#410C17" />
              <path d="M88,86 L88,71 A12,12 0 0,1 112,71 L112,86 Z" fill="#410C17" />
              <path d="M136,86 L136,74 A9,9 0 0,1 154,74 L154,86 Z" fill="#410C17" />
            </g>
            {/* Syllabus list */}
            <rect x="42" y="248" width="228" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={272 + i * 22.5} textAnchor="middle" fill="#FFF6E6" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-colonial" && (
          <g>
            <path d="M0,256 Q160,218 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.9" />
            {/* Colonial Heritage Building & Archway */}
            <g transform="translate(66, 152)">
              <rect x="0" y="72" width="188" height="10" rx="2" fill="#FEF3C7" opacity="0.95" />
              <rect x="16" y="42" width="156" height="30" fill="#FFFBEB" opacity="0.92" />
              <path d="M68,42 L94,14 L120,42 Z" fill="#FEF3C7" />
              {/* Center tower */}
              <rect x="82" y="6" width="24" height="18" rx="2" fill="#FDE68A" />
              <circle cx="94" cy="15" r="5" fill="#6B360A" />
              <line x1="94" y1="15" x2="94" y2="12" stroke="#FEF08A" strokeWidth="1.2" />
              <line x1="94" y1="15" x2="97" y2="15" stroke="#FEF08A" strokeWidth="1.2" />
              {/* Arches */}
              {[28, 56, 84, 112, 140].map((ax) => (
                <path key={ax} d={`M${ax},72 L${ax},54 A9,9 0 0,1 ${ax + 18},54 L${ax + 18},72 Z`} fill="#6B360A" />
              ))}
            </g>
            <rect x="48" y="246" width="222" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.62" stroke={cfg.accent} strokeOpacity="0.35" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#FFFBEB" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-timeline" && (
          <g>
            <path d="M0,290 Q155,252 300,286 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Minimalist Shaheed Minar silhouette */}
            <g transform="translate(106, 146)" opacity="0.92">
              <circle cx="50" cy="40" r="24" fill="#DC2626" opacity="0.88" />
              <rect x="20" y="64" width="60" height="5" rx="2" fill="#F8FAFC" />
              <rect x="24" y="34" width="5" height="30" fill="#F8FAFC" />
              <rect x="33" y="24" width="5" height="40" fill="#F8FAFC" />
              <path d="M44,64 L44,12 L56,12 L56,64 L52,64 L52,18 L48,18 L48,64 Z" fill="#F8FAFC" />
              <rect x="62" y="24" width="5" height="40" fill="#F8FAFC" />
              <rect x="71" y="34" width="5" height="30" fill="#F8FAFC" />
            </g>
            {/* Milestone card */}
            <rect x="38" y="226" width="236" height="106" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke="#FDE68A" strokeOpacity="0.32" strokeWidth="1" />
            <line x1="60" y1="244" x2="60" y2="314" stroke="#EF4444" strokeWidth="2" opacity="0.85" />
            {(cfg.bullets || []).map((b, i) => (
              <g key={b} transform={`translate(60, ${248 + i * 22})`}>
                <circle cx="0" cy="-4" r="3.6" fill="#FDE68A" />
                <text x="12" y="0.5" fill="#F8FAFC" fontSize="12.2" fontWeight="700" fontFamily={font}>
                  {b}
                </text>
              </g>
            ))}
          </g>
        )}

        {cfg.motif === "bd-three-leaders" && (
          <g>
            {/* Ornamental double border */}
            <rect x="21" y="15" width="268" height="330" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.2" opacity="0.36" />
            {/* Deep crimson heritage bottom band */}
            <path d="M0,298 Q156,272 300,300 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            <path d="M0,298 Q156,272 300,300" fill="none" stroke={cfg.accent} strokeWidth="1.8" opacity="0.85" />

            {/* Soft golden halo behind center medallion */}
            <circle cx="156" cy="264" r="46" fill={cfg.accent} opacity="0.14" />

            {/* LEFT — LARGE Portrait: Shaheed President Ziaur Rahman */}
            <rect x="23" y="156" width="116" height="154" rx="11" fill="#041A0F" opacity="0.58" />
            <image
              href="/assets/lecture-covers/bd-l06-zia.jpg"
              x="26"
              y="159"
              width="110"
              height="148"
              preserveAspectRatio="xMidYMin slice"
              clipPath={`url(#${p}-zia-clip)`}
            />
            <rect x="26" y="159" width="110" height="148" rx="9" fill="none" stroke={cfg.accent} strokeWidth="2.3" />
            <rect x="28.5" y="161.5" width="105" height="143" rx="7" fill="none" stroke="#FFF7DC" strokeWidth="0.6" opacity="0.45" />
            {/* Zia caption ribbon */}
            <rect x="29" y="313" width="104" height="19" rx="9.5" fill="#04190E" fillOpacity="0.92" stroke={cfg.accent} strokeWidth="0.9" />
            <text x="81" y="326" textAnchor="middle" fill="#FFF7DC" fontSize="10.2" fontWeight="700" fontFamily={font}>
              জিয়াউর রহমান
            </text>

            {/* RIGHT — LARGE Portrait: General M. A. G. Osmani */}
            <rect x="173" y="156" width="116" height="154" rx="11" fill="#041A0F" opacity="0.58" />
            <image
              href="/assets/lecture-covers/bd-l06-osmani.jpg"
              x="176"
              y="159"
              width="110"
              height="148"
              preserveAspectRatio="xMidYMin slice"
              clipPath={`url(#${p}-osmani-clip)`}
            />
            <rect x="176" y="159" width="110" height="148" rx="9" fill="none" stroke={cfg.accent} strokeWidth="2.3" />
            <rect x="178.5" y="161.5" width="105" height="143" rx="7" fill="none" stroke="#FFF7DC" strokeWidth="0.6" opacity="0.45" />
            {/* Osmani caption ribbon */}
            <rect x="179" y="313" width="104" height="19" rx="9.5" fill="#04190E" fillOpacity="0.92" stroke={cfg.accent} strokeWidth="0.9" />
            <text x="231" y="326" textAnchor="middle" fill="#FFF7DC" fontSize="10" fontWeight="700" fontFamily={font}>
              এম. এ. জি. ওসমানী
            </text>

            {/* CENTER — SMALL Lower Medallion Portrait: Sheikh Mujibur Rahman */}
            <circle cx="156" cy="264" r="37" fill="#041A0F" opacity="0.72" />
            <circle cx="156" cy="264" r="34.5" fill="#1C140C" />
            <image
              href="/assets/lecture-covers/bd-l06-mujib.jpg"
              x="124"
              y="232"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMin slice"
              clipPath={`url(#${p}-mujib-clip)`}
            />
            <circle cx="156" cy="264" r="32" fill="none" stroke={cfg.accent} strokeWidth="2.5" />
            <circle cx="156" cy="264" r="35" fill="none" stroke="#04190E" strokeWidth="1" opacity="0.55" />
            {/* Mujib small caption pill */}
            <rect x="122" y="297" width="68" height="16.5" rx="8.25" fill="#7F1D1D" stroke={cfg.accent} strokeWidth="0.9" />
            <text x="156" y="308.8" textAnchor="middle" fill="#FFF7DC" fontSize="9.1" fontWeight="700" fontFamily={font}>
              শেখ মুজিব
            </text>
          </g>
        )}

        {cfg.motif === "bd-parliament" && (
          <g>
            <path d="M0,308 Q156,282 300,310 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.95" />
            <rect x="36" y="154" width="240" height="170" rx="12" fill="#061426" opacity="0.65" />
            <image
              href={cfg.photo}
              x="40"
              y="158"
              width="232"
              height="162"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect x="40" y="158" width="232" height="162" rx="10" fill="none" stroke={cfg.accent} strokeWidth="2.3" opacity="0.92" />
            <rect x="96" y="14" width="120" height="3" rx="1.5" fill={cfg.accent} opacity="0.88" />
          </g>
        )}

        {cfg.motif === "bd-constitution" && (
          <g>
            <rect x="26" y="18" width="256" height="332" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.4" opacity="0.45" />
            <rect x="32" y="24" width="244" height="320" rx="7" fill="none" stroke={cfg.accent} strokeWidth="0.7" opacity="0.3" />
            {/* Scales of justice & Constitution emblem */}
            <g transform="translate(156, 184)">
              <circle cx="0" cy="4" r="40" fill={cfg.accent} opacity="0.1" />
              <line x1="0" y1="-30" x2="0" y2="28" stroke={cfg.accent} strokeWidth="2.6" />
              <rect x="-18" y="26" width="36" height="6" rx="2" fill={cfg.accent} />
              <line x1="-30" y1="-16" x2="30" y2="-16" stroke={cfg.accent} strokeWidth="2.4" />
              <circle cx="0" cy="-30" r="4" fill={cfg.accent} />
              <path d="M-30,-16 L-40,6 L-20,6 Z" fill="none" stroke={cfg.accent} strokeWidth="1.8" />
              <path d="M-41,6 Q-30,14 -19,6 Z" fill={cfg.accent} />
              <path d="M30,-16 L20,6 L40,6 Z" fill="none" stroke={cfg.accent} strokeWidth="1.8" />
              <path d="M19,6 Q30,14 41,6 Z" fill={cfg.accent} />
            </g>
            <rect x="40" y="236" width="232" height="94" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={262 + i * 24} textAnchor="middle" fill="#FFFDF5" fontSize="12.6" fontWeight="700" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-agri" && (
          <g>
            {/* Rolling golden & green crop hills */}
            <path d="M0,256 Q90,224 180,252 T300,242 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.55" />
            <path d="M0,278 Q140,242 300,280 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Stylized golden rice sheaf emblem */}
            <g transform="translate(160, 192)">
              <circle cx="0" cy="-6" r="38" fill="#FACC15" opacity="0.14" />
              <path d="M0,34 Q-16,4 -30,-28" fill="none" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M0,34 Q0,-4 0,-34" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
              <path d="M0,34 Q16,4 30,-28" fill="none" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />
              {[-18, -10, -2, 6].map((y) => (
                <g key={y} fill="#FDE047">
                  <ellipse cx="-6" cy={y} rx="3.8" ry="6" transform={`rotate(-32 -6 ${y})`} />
                  <ellipse cx="6" cy={y} rx="3.8" ry="6" transform={`rotate(32 6 ${y})`} />
                </g>
              ))}
              <rect x="-10" y="14" width="20" height="5" rx="2" fill="#B45309" />
            </g>
            <rect x="46" y="244" width="226" height="86" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.36" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={270 + i * 23} textAnchor="middle" fill="#FEFCE8" fontSize="12.5" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-industry" && (
          <g>
            <path d="M0,256 Q160,224 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.28" />
            {/* Gas flame + industrial gear silhouette */}
            <g transform="translate(160, 194)">
              <circle cx="-26" cy="2" r="24" fill="none" stroke="#CBD5E1" strokeWidth="4" strokeDasharray="7 5" opacity="0.88" />
              <circle cx="-26" cy="2" r="10" fill="none" stroke="#CBD5E1" strokeWidth="2.5" opacity="0.88" />
              {/* Blue/amber natural gas flame */}
              <path d="M26,-32 C42,-10 46,16 26,28 C6,16 10,-10 26,-32 Z" fill="#F59E0B" />
              <path d="M26,-12 C34,0 35,14 26,21 C17,14 18,0 26,-12 Z" fill="#FEF08A" />
              <rect x="8" y="28" width="36" height="6" rx="2" fill="#94A3B8" />
            </g>
            <rect x="46" y="246" width="226" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#F8FAFC" fontSize="12.5" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-resources" && (
          <g>
            <path d="M0,238 Q80,218 160,238 T300,232 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.4" />
            <path d="M0,256 Q90,236 180,258 T300,250 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.9" />
            {/* 3 resource icons: mangrove leaf, fish, lightning bolt */}
            <g transform="translate(88, 198)">
              <circle cx="0" cy="0" r="21" fill="#042422" stroke="#5EEAD4" strokeWidth="1.5" />
              <path d="M-8,8 Q-8,-10 10,-10 Q10,8 -8,8 Z" fill="#5EEAD4" />
            </g>
            <g transform="translate(156, 198)">
              <circle cx="0" cy="0" r="24" fill="#042422" stroke="#99F6E4" strokeWidth="1.8" />
              <path d="M-12,0 Q0,-10 10,0 Q0,10 -12,0 Z M10,0 L16,-6 L16,6 Z" fill="#99F6E4" />
            </g>
            <g transform="translate(224, 198)">
              <circle cx="0" cy="0" r="21" fill="#042422" stroke="#FDE047" strokeWidth="1.5" />
              <path d="M2,-12 L-8,2 L0,2 L-2,12 L8,-2 L0,-2 Z" fill="#FDE047" />
            </g>
            <rect x="42" y="246" width="228" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.34" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#F0FDFA" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-people" && (
          <g>
            {/* Geometric woven tribal textile band */}
            <g transform="translate(0, 162)">
              <rect x="0" y="0" width="300" height="44" fill="#451A03" opacity="0.65" />
              <line x1="0" y1="4" x2="300" y2="4" stroke="#FCD34D" strokeWidth="2" />
              <line x1="0" y1="40" x2="300" y2="40" stroke="#FCD34D" strokeWidth="2" />
              {Array.from({ length: 10 }, (_, k) => (
                <path
                  key={k}
                  d={`M${k * 32 + 12},22 L${k * 32 + 24},10 L${k * 32 + 36},22 L${k * 32 + 24},34 Z`}
                  fill="none"
                  stroke={k % 2 === 0 ? "#FCD34D" : "#FDE68A"}
                  strokeWidth="1.8"
                  opacity="0.9"
                />
              ))}
            </g>
            <path d="M0,294 Q156,262 300,294 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            <rect x="40" y="232" width="232" height="94" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={259 + i * 24} textAnchor="middle" fill="#FFFBEB" fontSize="12.6" fontWeight="700" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-economy" && (
          <g>
            <path d="M0,256 Q155,222 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.45" />
            {/* Rising Growth Chart & Taka Coin */}
            <g transform="translate(86, 152)">
              <rect x="10" y="50" width="18" height="28" rx="3" fill="#34D399" opacity="0.72" />
              <rect x="36" y="38" width="18" height="40" rx="3" fill="#34D399" opacity="0.84" />
              <rect x="62" y="24" width="18" height="54" rx="3" fill="#34D399" />
              <path d="M12,42 L44,24 L74,8 L96,12" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {/* Gold Taka medallion */}
              <circle cx="118" cy="48" r="24" fill="#F5C26B" stroke="#FEF08A" strokeWidth="2.2" />
              <text x="118" y="57" textAnchor="middle" fill="#091A33" fontSize="26" fontWeight="700" fontFamily={font}>
                ৳
              </text>
            </g>
            <rect x="40" y="246" width="232" height="86" rx="10" fill={cfg.accentDark} fillOpacity="0.75" stroke={cfg.accent} strokeOpacity="0.35" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={272 + i * 23} textAnchor="middle" fill="#ECFDF5" fontSize="12.5" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-politics" && (
          <g>
            <path d="M0,256 Q160,224 300,260 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.86" />
            {/* Ballot box + check emblem */}
            <g transform="translate(124, 152)">
              <rect x="0" y="34" width="72" height="44" rx="6" fill="#F5C26B" stroke="#FFFBEB" strokeWidth="1.8" />
              <rect x="16" y="39" width="40" height="6" rx="3" fill="#320E28" />
              <rect x="20" y="8" width="32" height="32" rx="4" fill="#FFFDF5" transform="rotate(-10 36 24)" />
              <path d="M27,23 L33,29 L45,16" fill="none" stroke="#9D174D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <rect x="46" y="246" width="226" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.35" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#FDF4FF" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-rivers" && (
          <g>
            {/* Hills silhouette */}
            <path d="M0,224 Q55,168 118,216 Q178,162 240,210 Q272,188 300,206 L300,256 L0,256 Z" fill="#0F766E" opacity="0.65" />
            {/* Winding river delta curves */}
            <path d="M0,236 Q95,216 175,242 T300,234 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.48" />
            <path d="M0,252 Q115,232 205,256 T300,248 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            {/* Compass rose + boat */}
            <g transform="translate(230, 178)" opacity="0.9">
              <circle cx="0" cy="0" r="18" fill="none" stroke="#FEF08A" strokeWidth="1.2" opacity="0.75" />
              <path d="M0,-15 L3,0 L0,15 L-3,0 Z" fill="#FEF08A" />
              <path d="M-15,0 L0,-3 L15,0 L0,3 Z" fill="#CCFBF1" />
            </g>
            <g transform="translate(82, 184)">
              <path d="M8,36 Q52,46 98,36 L86,47 Q52,53 18,47 Z" fill="#042429" stroke="#CCFBF1" strokeWidth="1" />
              <path d="M32,36 Q52,10 74,36 Z" fill="#FEF08A" opacity="0.95" />
              <line x1="52" y1="8" x2="52" y2="37" stroke="#042429" strokeWidth="1.8" />
            </g>
            <rect x="40" y="246" width="232" height="86" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.34" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={272 + i * 23} textAnchor="middle" fill="#F0FDFA" fontSize="12.4" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "sci-mechanics" && (
          <g>
            {/* Subtle Royal Blue technical blueprint rings */}
            <rect x="26" y="18" width="256" height="332" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.2" opacity="0.34" />
            <path d="M0,256 Q155,216 300,258 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.24" />
            <path d="M0,280 Q150,242 300,282 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.58" />
            {/* Atomic orbit & gravity/force vector emblem */}
            <g transform="translate(156, 186)">
              <circle cx="0" cy="0" r="38" fill="#EDF7FD" opacity="0.1" />
              <ellipse cx="0" cy="0" rx="44" ry="17" fill="none" stroke="#DBEAFE" strokeWidth="2" transform="rotate(-24)" opacity="0.92" />
              <ellipse cx="0" cy="0" rx="44" ry="17" fill="none" stroke="#93C5FD" strokeWidth="2" transform="rotate(24)" opacity="0.9" />
              <ellipse cx="0" cy="0" rx="44" ry="17" fill="none" stroke="#FFFFFF" strokeWidth="1.4" transform="rotate(90)" opacity="0.55" />
              <circle cx="0" cy="0" r="7.5" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="3.5" fill="#129AE8" />
              <circle cx="34" cy="-19" r="4" fill="#93C5FD" />
              <circle cx="-33" cy="-16" r="3.8" fill="#DBEAFE" />
              <circle cx="0" cy="44" r="3.5" fill="#EDF7FD" />
            </g>
            <rect x="38" y="242" width="236" height="90" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.4" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={268 + i * 24} textAnchor="middle" fill="#EDF7FD" fontSize="12.2" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "sci-measure" && (
          <g>
            {/* Precision blueprint grid & border */}
            <rect x="30" y="18" width="250" height="332" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.2" opacity="0.34" />
            <g opacity="0.12" stroke="#FFFFFF" strokeWidth="0.8">
              <line x1="48" y1="158" x2="268" y2="158" />
              <line x1="48" y1="184" x2="268" y2="184" />
              <line x1="48" y1="210" x2="268" y2="210" />
              <line x1="90" y1="150" x2="90" y2="230" />
              <line x1="156" y1="150" x2="156" y2="230" />
              <line x1="222" y1="150" x2="222" y2="230" />
            </g>
            <path d="M0,262 Q156,226 300,268 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.52" />
            {/* Precision ruler / caliper emblem */}
            <g transform="translate(86, 166)">
              <rect x="0" y="18" width="144" height="32" rx="5" fill="#EDF7FD" fillOpacity="0.95" stroke="#93C5FD" strokeWidth="1.6" />
              {[12, 24, 36, 48, 60, 72, 84, 96, 108, 120, 132].map((tx, idx) => (
                <line
                  key={tx}
                  x1={tx}
                  y1="18"
                  x2={tx}
                  y2={idx % 2 === 0 ? 34 : 28}
                  stroke="#085483"
                  strokeWidth={idx % 2 === 0 ? 2 : 1.3}
                />
              ))}
              {/* Sliding vernier jaw indicator */}
              <rect x="46" y="4" width="26" height="52" rx="3" fill="#0E82C6" fillOpacity="0.88" stroke="#FFFFFF" strokeWidth="1.4" />
              <rect x="52" y="21" width="14" height="14" rx="2" fill="#DBEAFE" />
              <circle cx="59" cy="12" r="2.6" fill="#FFFFFF" />
            </g>
            <rect x="42" y="242" width="232" height="90" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.4" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={268 + i * 24} textAnchor="middle" fill="#EDF7FD" fontSize="12.2" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "royal-photo" && cfg.photo && (
          <g>
            {/* Dynamic photorealistic cover artwork framed to preserve full subject width */}
            <image
              href={cfg.photo}
              x="0"
              y="102"
              width="300"
              height="248"
              preserveAspectRatio="xMidYMid slice"
            />
            {/* Seamless deep Royal Blue top & bottom blends for crisp text legibility */}
            <rect x="0" y="0" width="300" height="196" fill={`url(#${p}-royal-top)`} />
            <rect x="0" y="294" width="300" height="58" fill={`url(#${p}-royal-bottom)`} />
            {/* Luxury gold inner frame matching generated PDF cover */}
            <rect
              x="22"
              y="14"
              width="266"
              height="322"
              rx="10"
              fill="none"
              stroke={cfg.accent}
              strokeOpacity="0.46"
              strokeWidth="1.2"
            />
            <rect
              x="26"
              y="18"
              width="258"
              height="314"
              rx="8"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.14"
              strokeWidth="0.7"
            />
          </g>
        )}

        {/* ===== TOP LECTURE NUMBER BADGE ===== */}
        <g transform={`translate(${cx}, 46)`}>
          <rect
            x="-66"
            y="-18"
            width="132"
            height="32"
            rx="16"
            fill={cfg.badgeBg}
            fillOpacity="0.96"
          />
          <rect
            x="-64"
            y="-16"
            width="128"
            height="28"
            rx="14"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="0.9"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill={cfg.badgeText}
            fontSize="16"
            fontWeight="700"
            fontFamily={font}
          >
            {sheet.lectureNumber}
          </text>
        </g>

        {/* ===== MAIN HEADING & SUBHEADING (supports crisp 2-line wrapping!) ===== */}
        {cfg.headingLines && cfg.headingLines.length >= 2 ? (
          <g style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.2))" }}>
            {cfg.headingLines.slice(0, 2).map((line, idx) => (
              <text
                key={line}
                x={cx}
                y={(cfg.subHeading ? 88 : 96) + idx * 28}
                textAnchor="middle"
                fill={cfg.titleColor}
                fontSize={line.length > 18 ? 20.5 : line.length > 14 ? 23 : 26}
                fontWeight="700"
                fontFamily={font}
              >
                {line}
              </text>
            ))}
          </g>
        ) : (
          <text
            x={cx}
            y={cfg.eraTag ? 100 : 102}
            textAnchor="middle"
            fill={cfg.titleColor}
            fontSize={cfg.heading.length > 13 ? 23.5 : cfg.heading.length >= 12 ? 25.5 : 30}
            fontWeight="700"
            fontFamily={font}
            style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.18))" }}
          >
            {cfg.heading}
          </text>
        )}

        {cfg.subHeading && (
          <text
            x={cx}
            y={cfg.headingLines ? 139 : cfg.eraTag ? 127 : 129}
            textAnchor="middle"
            fill={cfg.subtitleColor}
            fontSize={cfg.subHeading.length > 24 ? 13 : cfg.subHeading.length > 21 ? 14 : 15.8}
            fontWeight="700"
            fontFamily={font}
          >
            {cfg.subHeading}
          </text>
        )}

        {cfg.eraTag && (
          <text
            x={cx}
            y="148"
            textAnchor="middle"
            fill={cfg.subtitleColor}
            fontSize="13.5"
            fontWeight="600"
            fontFamily={font}
            opacity="0.92"
          >
            {cfg.eraTag}
          </text>
        )}

        {/* Decorative divider below heading */}
        {!cfg.eraTag && (
          <line
            x1={contentLeft + 52}
            y1={cfg.headingLines ? 147 : 142}
            x2={contentRight - 52}
            y2={cfg.headingLines ? 147 : 142}
            stroke={cfg.accent}
            strokeWidth="1.2"
            opacity="0.45"
          />
        )}

        {/* ===== BOTTOM PUBLISHER FOOTER BAR (JOB MASTER) ===== */}
        <rect x="0" y="346" width="300" height="54" fill={cfg.footerBg} />
        <line x1="0" y1="346" x2="300" y2="346" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
        <text
          x={contentLeft}
          y="372"
          fill={cfg.footerText}
          fontSize={(cfg.footerLabel || subjectLabel).length > 14 ? 12 : 13.5}
          fontWeight="700"
          fontFamily={font}
        >
          {cfg.footerLabel || subjectLabel}
        </text>
        <text
          x={contentLeft}
          y="387"
          fill={cfg.footerText}
          fontSize="9.5"
          fontWeight="600"
          opacity="0.82"
          fontFamily={font}
        >
          Job Master
        </text>
        <g transform="translate(212, 361)">
          <rect width="70" height="22" rx="11" fill="#FFFFFF" fillOpacity="0.95" />
          <text
            x="35"
            y="14.5"
            textAnchor="middle"
            fill={cfg.footerBg}
            fontSize="10.5"
            fontWeight="700"
            fontFamily={font}
          >
            {pageText}
          </text>
        </g>

        {/* ===== REALISTIC HARDCOVER SPINE OR SPIRAL BINDING ===== */}
        {isSpiral ? (
          <g>
            {/* Left edge shadow */}
            <rect x="0" y="0" width="22" height="400" fill="#000000" opacity="0.14" />
            {Array.from({ length: 12 }, (_, idx) => {
              const ry = 22 + idx * 32;
              return (
                <g key={ry}>
                  {/* Punched hole */}
                  <circle cx="17" cy={ry} r="6.2" fill="#0F172A" opacity="0.72" />
                  <circle cx="17" cy={ry} r="5" fill="#F8FAFC" opacity="0.9" />
                  {/* Metallic coil ring */}
                  <rect
                    x="-3"
                    y={ry - 3.6}
                    width="22"
                    height="7.2"
                    rx="3.6"
                    fill={`url(#${p}-coil)`}
                    stroke="#0F172A"
                    strokeWidth="0.6"
                  />
                </g>
              );
            })}
          </g>
        ) : (
          <g>
            {/* Realistic hardcover spine strip & crease hinge */}
            <rect x="0" y="0" width="16" height="400" fill={cfg.spineColor} opacity="0.55" />
            <rect x="0" y="0" width="22" height="400" fill={`url(#${p}-spine)`} />
            <line x1="16" y1="0" x2="16" y2="400" stroke="#000000" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="17.5" y1="0" x2="17.5" y2="400" stroke={cfg.spineEdge} strokeOpacity="0.32" strokeWidth="0.9" />
          </g>
        )}

        {/* Outer Gloss Sheen & Crisp Rim */}
        <rect x="0" y="0" width="300" height="400" fill={`url(#${p}-sheen)`} pointerEvents="none" />
        <rect
          x="0.5"
          y="0.5"
          width="299"
          height="399"
          rx="8"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="1"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
}
