"use client";

import React from "react";
import {
  GraduationCap,
  Calendar,
  Flame,
  BookOpen,
  Award,
  Trophy,
  Sparkles,
  Zap,
  Briefcase,
  Clock,
  FileText,
  ShieldCheck,
  Calculator,
  Globe,
  Users,
  TrendingUp,
  Compass,
  Atom,
  FlaskConical,
  Layers,
  Newspaper,
  Laptop,
  Video,
} from "lucide-react";
import {
  SubCategoryItem,
  resolveSubSubjectBadgePreset,
  resolveSubSubjectBgPreset,
} from "@/src/lib/courses_and_subjects";

export const COURSE_SUB_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  GraduationCap,
  Calendar,
  Flame,
  BookOpen,
  Award,
  Trophy,
  Sparkles,
  Zap,
  Briefcase,
  Clock,
  FileText,
  ShieldCheck,
  Calculator,
  Globe,
  Users,
  TrendingUp,
  Compass,
  Atom,
  FlaskConical,
  Layers,
  Newspaper,
  Laptop,
  Video,
};

export function renderCourseSubIcon(iconKey?: string, className = "w-5 h-5") {
  const IconComp = (iconKey && COURSE_SUB_ICON_MAP[iconKey]) || GraduationCap;
  return <IconComp className={className} />;
}

interface CourseSubSubjectCardProps {
  subItem: SubCategoryItem;
  index?: number;
  onClick?: () => void;
  preview?: boolean;
  className?: string;
}

export default function CourseSubSubjectCard({
  subItem,
  index = 0,
  onClick,
  preview = false,
  className = "",
}: CourseSubSubjectCardProps) {
  const bgPreset = resolveSubSubjectBgPreset(subItem.bgColor, index);
  const badgePreset = resolveSubSubjectBadgePreset(subItem.badgeColor);
  const iconKey = subItem.icon || "GraduationCap";
  const badgeText = (subItem.badgeText || "").trim();
  const mainTitle = (subItem.name || "").trim() || "সাব-সাবজেক্টের নাম";
  const bannerTitle = (subItem.bannerTitle || "").trim() || mainTitle;
  const bannerSubtitle =
    subItem.bannerSubtitle !== undefined
      ? subItem.bannerSubtitle.trim()
      : (subItem.sub || "").trim();
  const sub2List = Array.isArray(subItem.subCategories2) ? subItem.subCategories2 : [];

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
          ? "cursor-pointer hover:shadow-md hover:border-slate-300 active:scale-[0.98]"
          : ""
      } ${className}`}
    >
      {/* Top Colored Banner Section */}
      <div
        style={{ background: bgPreset.gradient }}
        className={`relative w-full ${
          preview ? "h-[88px] px-3 pb-3 pt-6" : "h-[92px] sm:h-[102px] px-3 pb-3 pt-6 sm:px-3.5 sm:pt-7"
        } flex items-center gap-2.5 overflow-hidden`}
      >
        {/* Top-left Corner Badge */}
        {badgeText && (
          <span
            style={{
              backgroundColor: badgePreset.bg,
              color: badgePreset.text,
            }}
            className="absolute top-0 left-0 z-20 px-2.5 py-0.5 rounded-br-xl text-[10px] sm:text-[11px] font-black tracking-tight shadow-xs max-w-[85%] truncate"
          >
            {badgeText}
          </span>
        )}

        {/* Faint Background Watermark Icon (same icon as selected) */}
        <div className="pointer-events-none select-none absolute -right-3 -bottom-4 opacity-15 text-white transform -rotate-12">
          {renderCourseSubIcon(iconKey, "w-24 h-24 sm:w-28 sm:h-28 stroke-[1.6px]")}
        </div>

        {/* Left Translucent Icon Box */}
        <div className="relative z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/20 backdrop-blur-xs border border-white/25 flex items-center justify-center text-white shrink-0 shadow-xs">
          {renderCourseSubIcon(iconKey, "w-5 h-5 sm:w-5.5 sm:h-5.5 stroke-[2.2px]")}
        </div>

        {/* Banner Title & Subtitle */}
        <div className="relative z-10 min-w-0 flex-1 text-left">
          <div className="text-white font-black text-[14px] sm:text-[16px] leading-tight truncate drop-shadow-2xs">
            {bannerTitle}
          </div>
          {bannerSubtitle && (
            <div className="text-white/90 font-bold text-[10px] sm:text-[11px] leading-tight truncate mt-0.5">
              {bannerSubtitle}
            </div>
          )}
        </div>
      </div>

      {/* Bottom White Section with Bold Black Title */}
      <div className={`bg-white flex-1 flex flex-col justify-center ${preview ? "px-3 py-2.5 min-h-[56px]" : "px-3 py-2.5 sm:px-3.5 sm:py-3 min-h-[60px] sm:min-h-[68px]"}`}>
        <h4 className="text-slate-900 font-black text-[13px] sm:text-[14.5px] leading-snug line-clamp-2">
          {mainTitle}
        </h4>

        {!preview && sub2List.length > 0 && (
          <div className="flex flex-wrap items-center gap-1 mt-1.5">
            {sub2List.slice(0, 2).map((sub2: any, idx: number) => (
              <span
                key={sub2.id || idx}
                className="text-[9px] font-bold text-slate-600 bg-slate-100 border border-slate-200/70 px-1.5 py-0.5 rounded-md truncate max-w-full"
              >
                {sub2.name}
              </span>
            ))}
            {sub2List.length > 2 && (
              <span className="text-[9px] font-extrabold text-slate-400">
                +{sub2List.length - 2}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
