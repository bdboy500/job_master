"use client";

import React, { useRef, useState } from "react";
import { X, ExternalLink, Download, Check, Loader2, Star } from "lucide-react";

const BANNER_FONT =
  "'BanglaAnekDigits',var(--font-hind-siliguri),'Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif";

const EXPORT_FALLBACK_FONT =
  "'Hind Siliguri','Noto Sans Bengali','Nirmala UI','SolaimanLipi',system-ui,sans-serif";

export const JOB_MASTER_FACEBOOK_URL = "https://www.facebook.com/jobmasterApp/";
export const JOB_MASTER_PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.bd.jobmaster.app";

export function QuizGiftBanner({
  className = "",
  svgRef,
}: {
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
}) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 600 190"
      role="img"
      aria-label="কুইজ খেলে জিতুন মোবাইল, ওয়াচ এবং এয়ারপড উপহার — ফলাফল ৩১ জানুয়ারী ২০২৭"
      className={`w-full h-auto block select-none ${className}`}
    >
      <defs>
        <linearGradient id="qb0" x2="1" y2="1"><stop offset="0" stopColor="#FDF6EA"/><stop offset=".46" stopColor="#F4E2C5"/><stop offset=".78" stopColor="#F5D3B0"/><stop offset="1" stopColor="#F7C49D"/></linearGradient>
        <linearGradient id="qb1" y2="0"><stop offset="0" stopColor="#FFF" stopOpacity="0"/><stop offset=".5" stopColor="#FFF" stopOpacity=".48"/><stop offset="1" stopColor="#FFF" stopOpacity="0"/></linearGradient>
        <linearGradient id="qb2" x2="0" y2="1"><stop offset="0" stopColor="#EA580C" stopOpacity=".28"/><stop offset="1" stopColor="#EA580C" stopOpacity=".06"/></linearGradient>
        <linearGradient id="qb3" x2="1" y2="1"><stop offset="0" stopColor="#F25114"/><stop offset=".55" stopColor="#E64109"/><stop offset="1" stopColor="#C93300"/></linearGradient>
        <linearGradient id="qb4" x2="1" y2="1"><stop offset="0" stopColor="#475569"/><stop offset=".5" stopColor="#1E293B"/><stop offset="1" stopColor="#334155"/></linearGradient>
        <linearGradient id="qb5" x2="1" y2="1"><stop offset="0" stopColor="#0F172A"/><stop offset=".38" stopColor="#1D4ED8"/><stop offset=".75" stopColor="#38BDF8"/><stop offset="1" stopColor="#FB923C"/></linearGradient>
        <linearGradient id="qb6" x2="1" y2="1"><stop offset="0" stopColor="#FFF" stopOpacity=".34"/><stop offset=".45" stopColor="#FFF" stopOpacity=".04"/><stop offset="1" stopColor="#FFF" stopOpacity="0"/></linearGradient>
        <linearGradient id="qb7" x2="1" y2="1"><stop offset="0" stopColor="#FFF"/><stop offset=".65" stopColor="#F1F5F9"/><stop offset="1" stopColor="#CBD5E1"/></linearGradient>
        <linearGradient id="qb8" x2="0" y2="1"><stop offset="0" stopColor="#CBD5E1"/><stop offset="1" stopColor="#F1F5F9"/></linearGradient>
        <linearGradient id="qb9" y2="0"><stop offset="0" stopColor="#CBD5E1"/><stop offset=".45" stopColor="#F1F5F9"/><stop offset="1" stopColor="#94A3B8"/></linearGradient>
        <linearGradient id="qba" x2="1" y2="1"><stop offset="0" stopColor="#94A3B8"/><stop offset=".5" stopColor="#475569"/><stop offset="1" stopColor="#1E293B"/></linearGradient>
        <linearGradient id="qbb" x2="0" y2="1"><stop offset="0" stopColor="#FDEED6"/><stop offset="1" stopColor="#F5D7AC"/></linearGradient>
        <filter id="qs0" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#7C2D12" floodOpacity=".18"/></filter>
        <filter id="qs1" x="-15%" y="-15%" width="130%" height="135%"><feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#9A3412" floodOpacity=".28"/></filter>
        <clipPath id="qc0"><rect width="600" height="190" rx="22"/></clipPath>
        <clipPath id="qc1"><rect x="54" y="23" width="70" height="138" rx="10"/></clipPath>
      </defs>
      <g clipPath="url(#qc0)">
        <rect width="600" height="190" fill="url(#qb0)"/>
        <circle cx="18" cy="16" r="66" fill="none" stroke="#ECAD88" strokeWidth="12" strokeOpacity=".34"/>
        <path d="M150-10h85L110 200H25Z" fill="url(#qb1)" opacity=".7"/>
        <path d="M270-10h115L260 200H145Z" fill="url(#qb1)" opacity=".55"/>
        <path d="M190 190Q335 90 520-10h40Q380 105 260 190Z" fill="#FFF" opacity=".26"/>
        <rect x="444" width="90" height="190" fill="url(#qb2)"/>
        <path d="M0 130Q48 158 112 190H0Z" fill="#F4B788" opacity=".34"/>
        <g filter="url(#qs0)" fontFamily="system-ui,-apple-system,sans-serif" fontWeight="700" textAnchor="middle">
          <ellipse cx="102" cy="171" rx="84" ry="6.5" fill="#7C2D12" opacity=".16"/>
          <rect x="49" y="18" width="80" height="148" rx="14" fill="url(#qb4)" stroke="#64748B" strokeWidth=".9"/>
          <rect x="129" y="54" width="2" height="16" rx="1" fill="#475569"/>
          <rect x="129" y="76" width="2" height="11" rx="1" fill="#475569"/>
          <g clipPath="url(#qc1)">
            <rect x="54" y="23" width="70" height="138" fill="url(#qb5)"/>
            <path d="M48 106Q86 68 130 98v67H48Z" fill="#FFF" opacity=".22"/>
            <path d="M48 124Q90 92 130 116v49H48Z" fill="#0284C7" opacity=".4"/>
            <circle cx="110" cy="48" r="24" fill="#FDE68A" opacity=".25"/>
            <circle cx="89" cy="29.5" r="2.1" fill="#0B1120"/>
            <circle cx="89.5" cy="29" r=".6" fill="#38BDF8" opacity=".7"/>
            <text x="89" y="54" fill="#FFF" fontSize="14" opacity=".95">10:09</text>
            <rect x="75" y="60" width="28" height="2.4" rx="1.2" fill="#FFF" opacity=".45"/>
            <path d="M54 23h48L54 108Z" fill="url(#qb6)"/>
          </g>
          <rect x="76" y="156" width="26" height="2.2" rx="1.1" fill="#FFF" opacity=".6"/>
          <g transform="translate(15,79)">
            <ellipse cx="38" cy="89" rx="31" ry="4" fill="#334155" opacity=".2"/>
            <path d="M8 34C8 10 22 4 38 4s30 6 30 30Z" fill="url(#qb7)" stroke="#CBD5E1" strokeWidth=".9"/>
            <ellipse cx="26" cy="26" rx="11" ry="13" fill="url(#qb8)"/>
            <ellipse cx="50" cy="26" rx="11" ry="13" fill="url(#qb8)"/>
            <rect x="21.5" y="25" width="6.5" height="14" rx="3.2" fill="#FFF" stroke="#CBD5E1" strokeWidth=".6"/>
            <ellipse cx="25" cy="24" rx="6.8" ry="6" fill="#FFF" stroke="#CBD5E1" strokeWidth=".7"/>
            <ellipse cx="27.2" cy="23.5" rx="1.9" ry="2.4" fill="#1E293B"/>
            <ellipse cx="22.8" cy="21.6" rx="1.6" ry=".9" fill="#334155" opacity=".75"/>
            <rect x="48" y="25" width="6.5" height="14" rx="3.2" fill="#FFF" stroke="#CBD5E1" strokeWidth=".6"/>
            <ellipse cx="51" cy="24" rx="6.8" ry="6" fill="#FFF" stroke="#CBD5E1" strokeWidth=".7"/>
            <ellipse cx="48.8" cy="23.5" rx="1.9" ry="2.4" fill="#1E293B"/>
            <ellipse cx="53.2" cy="21.6" rx="1.6" ry=".9" fill="#334155" opacity=".75"/>
            <path d="M4 36q0-3 4-3h60q4 0 4 3v26c0 18-15 26-34 26S4 80 4 62Z" fill="url(#qb7)" stroke="#CBD5E1" strokeWidth=".9"/>
            <rect x="28" y="33" width="20" height="3.2" rx="1.6" fill="#CBD5E1" opacity=".75"/>
            <circle cx="38" cy="57" r="2.1" fill="#22C55E"/>
            <circle cx="38" cy="57" r="3.6" fill="#22C55E" opacity=".22"/>
            <path d="M10 40h12l-6 34q-6-6-6-16Z" fill="#FFF" opacity=".65"/>
          </g>
          <g transform="translate(107,75)">
            <path d="M40 16c28-2 42 12 42 36s-16 40-44 38V78c20 1 32-10 32-26S58 27 40 28Z" fill="url(#qb9)" stroke="#94A3B8" strokeWidth=".7"/>
            <circle cx="67" cy="64" r="3.3" fill="#CBD5E1" stroke="#64748B" strokeWidth=".7"/>
            <path d="M15 24Q19 8 36 8q13 0 17 16ZM14 81q6 12 22 12 14 0 18-12Z" fill="url(#qb9)"/>
            <rect x="7" y="20" width="54" height="62" rx="15" fill="url(#qba)" stroke="#CBD5E1" strokeWidth=".9"/>
            <rect x="60" y="42" width="4.5" height="13" rx="2.2" fill="#64748B" stroke="#CBD5E1" strokeWidth=".6"/>
            <rect x="12" y="25" width="44" height="52" rx="11" fill="#0B1220"/>
            <text x="34" y="42" fill="#FFF" fontSize="11.5">10:09</text>
            <path d="M21 67a13 13 0 1 1 26 0" fill="none" stroke="#EF4444" strokeWidth="3" strokeLinecap="round"/>
            <path d="M25 65.5a9.2 9.2 0 1 1 18 0" fill="none" stroke="#22C55E" strokeWidth="2.8" strokeLinecap="round"/>
            <path d="M29 63.8a5.4 5.4 0 1 1 10 0" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinecap="round"/>
            <text x="34" y="69" fill="#F8FAFC" fontSize="7" opacity=".92">72</text>
            <path d="M12 36q0-11 11-11h17L12 58Z" fill="#FFF" opacity=".14"/>
          </g>
        </g>
        <g fontFamily={BANNER_FONT} textAnchor="middle">
          <text x="332" y="64" fill="#E5460B" fontSize="24" fontWeight="800">কুইজ খেলে জিতুন</text>
          <text x="332" y="99" fill="#2B1E16" fontSize="20" fontWeight="800">মোবাইল, ওয়াচ এবং এয়ারপড</text>
          <g filter="url(#qs0)">
            <rect x="220" y="121" width="224" height="34" rx="17" fill="url(#qbb)" stroke="#E55415" strokeWidth="1.2" strokeOpacity=".45"/>
            <text x="320" y="143" fill="#312319" fontSize="13.5" fontWeight="700">ফলাফল - ৩১ জানুয়ারী ২০২৭</text>
            <circle cx="426" cy="138" r="11" fill="#E6480E"/>
            <path d="M424 133.5l5 4.5-5 4.5" fill="none" stroke="#FFF" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"/>
          </g>
          <g filter="url(#qs1)">
            <path d="M480 44q14-10 28-2 18-14 36 0 14-8 28 2 10 10 6 28v50q4 18-6 28-14 10-28 2-18 12-36 0-14 8-28-2-10-10-6-28V72q-4-18 6-28Z" fill="url(#qb3)" stroke="#FFF4E5" strokeWidth="1.6" strokeOpacity=".65"/>
            <path d="M526 57c-6-7-14-5-11 1 2 3 9 2 11-1Zm0 0c6-7 14-5 11 1-2 3-9 2-11-1Z" fill="#FDE68A"/>
            <circle cx="526" cy="57.5" r="2.1" fill="#FFFBEB"/>
            <text x="526" y="108" fill="#FFF" fontSize="30" fontWeight="800">উপহার</text>
            <path d="M496 122h60" stroke="#FDE68A" strokeWidth="1.2" strokeOpacity=".6"/>
            <circle cx="491" cy="70" r="2.2" fill="#FDE68A" opacity=".9"/>
            <circle cx="561" cy="134" r="1.9" fill="#FFFBEB" opacity=".85"/>
            <path d="M559 64l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" fill="#FDE68A"/>
          </g>
        </g>
        <rect x="1" y="1" width="598" height="188" rx="21" fill="none" stroke="#FFF" strokeWidth="1.5" strokeOpacity=".65"/>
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
  const bannerSvgRef = useRef<SVGSVGElement | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen) return null;

  const handleDownloadBannerPng = async () => {
    const svgEl = bannerSvgRef.current;
    if (!svgEl || isDownloading) return;
    setIsDownloading(true);
    setDownloaded(false);

    try {
      const exportWidth = 1800;
      const exportHeight = 570;

      const clone = svgEl.cloneNode(true) as SVGSVGElement;
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", String(exportWidth));
      clone.setAttribute("height", String(exportHeight));
      clone.removeAttribute("class");

      // Replace CSS var(...) font reference so standalone SVG blob resolves Bengali fonts cleanly
      clone.querySelectorAll("[font-family]").forEach((node) => {
        const fam = node.getAttribute("font-family") || "";
        if (fam.includes("var(")) {
          node.setAttribute("font-family", EXPORT_FALLBACK_FONT);
        }
      });

      const svgMarkup = new XMLSerializer().serializeToString(clone);
      const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);

      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error("Failed to load SVG image"));
          image.src = svgUrl;
        });

        const canvas = document.createElement("canvas");
        canvas.width = exportWidth;
        canvas.height = exportHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context unavailable");

        // Fill crisp white corners so Facebook/Messenger previews never show black edges
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, exportWidth, exportHeight);
        ctx.drawImage(img, 0, 0, exportWidth, exportHeight);

        const pngBlob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/png", 1.0)
        );
        if (!pngBlob) throw new Error("Failed to generate PNG");

        const pngUrl = URL.createObjectURL(pngBlob);
        const link = document.createElement("a");
        link.href = pngUrl;
        link.download = "jobmaster-quiz-banner.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(pngUrl), 1500);

        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 2600);
      } finally {
        URL.revokeObjectURL(svgUrl);
      }
    } catch (err) {
      console.error("Banner PNG download error:", err);
    } finally {
      setIsDownloading(false);
    }
  };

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
          {/* Same SVG Banner at top + Download PNG for Facebook */}
          <div className="space-y-1.5">
            <div className="rounded-2xl overflow-hidden shadow-md shadow-orange-500/10 border border-orange-200/50">
              <QuizGiftBanner svgRef={bannerSvgRef} />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleDownloadBannerPng}
                disabled={isDownloading}
                aria-label="ডাউনলোড"
                title="ডাউনলোড"
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all active:scale-95 cursor-pointer ${
                  downloaded
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-orange-50 hover:bg-orange-100 border-orange-200 text-[#E5460B]"
                }`}
              >
                {isDownloading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : downloaded ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}
                <span>{downloaded ? "হয়েছে" : "ডাউনলোড"}</span>
              </button>
            </div>
          </div>

          {/* Rules List */}
          <div className="space-y-2.5">
            <h4 className="text-sm sm:text-base font-black text-[#E5460B]">
              প্রতিযোগীতার নিয়মঃ
            </h4>

            <div className="space-y-2 text-[13px] sm:text-sm font-semibold text-slate-700 leading-relaxed">
              <div className="flex items-start gap-2.5 bg-orange-50/60 border border-orange-100 rounded-xl px-3 py-2.5">
                <span className="font-black text-[#FF6A00] shrink-0">১।</span>
                <span>প্লে স্টোরে Job Master অ্যাপকে ৫ স্টার রেটিং দিয়ে একটি সুন্দর পজিটিভ রিভিউ দিতে হবে।</span>
              </div>
              <div className="flex items-start gap-2.5 bg-orange-50/60 border border-orange-100 rounded-xl px-3 py-2.5">
                <span className="font-black text-[#FF6A00] shrink-0">২।</span>
                <span>প্রতিযোগীকে অবশ্যই Job Master ফেসবুক পেজে লাইক দিতে হবে।</span>
              </div>
              <div className="flex items-start gap-2.5 bg-orange-50/60 border border-orange-100 rounded-xl px-3 py-2.5">
                <span className="font-black text-[#FF6A00] shrink-0">৩।</span>
                <span>
                  প্রতিযোগীকে Job Master ফেসবুক পেজের যে কোনো একটি &quot;ভিডিও পোস্ট&quot; নিজের ওয়ালে পাবলিক/ফ্রেন্ড করে শেয়ার করতে হবে।
                </span>
              </div>
            </div>
          </div>

          {/* Encouraging Text */}
          <p className="text-[13px] sm:text-sm font-bold text-slate-800 bg-amber-50/80 border border-amber-200/80 rounded-2xl px-3.5 py-3 leading-relaxed text-center">
            তো আর দেরী কেন ? এখনি দেখাও তোমার প্রতিভা। আর জিতে নাও হাজার হাজার টাকার উপহার।
          </p>

          {/* App Review Link Row (above Facebook Page) */}
          <div className="flex items-center justify-center flex-wrap gap-2 pt-0.5">
            <span className="text-[13px] sm:text-sm font-bold text-slate-700">
              প্লে স্টোরে অ্যাপ রিভিউঃ
            </span>
            <a
              href={JOB_MASTER_PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300/80 text-amber-700 font-extrabold text-xs sm:text-sm transition-all active:scale-95"
            >
              <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" />
              <span>রিভিউ দিন</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>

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
