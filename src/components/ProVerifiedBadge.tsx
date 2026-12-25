"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import { BadgeCheck } from "lucide-react";

interface ProVerifiedBadgeProps {
  size?: "xs" | "sm" | "md";
  onDark?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ProVerifiedBadgeProps["size"]>, string> = {
  xs: "w-3.5 h-3.5",
  sm: "w-4 h-4",
  md: "w-[18px] h-[18px]",
};

export default function ProVerifiedBadge({
  size = "sm",
  onDark = false,
  className = "",
}: ProVerifiedBadgeProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; placeBelow: boolean } | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeTooltip = useCallback(() => {
    setOpen(false);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const updatePosition = useCallback(() => {
    const el = btnRef.current;
    if (!el || typeof window === "undefined") return;
    const rect = el.getBoundingClientRect();
    const halfWidth = 52;
    const rawCenter = rect.left + rect.width / 2;
    const clampedLeft = Math.max(
      halfWidth + 8,
      Math.min(window.innerWidth - halfWidth - 8, rawCenter)
    );
    const placeBelow = rect.top < 54;
    const top = placeBelow ? rect.bottom + 8 : rect.top - 8;
    setPos({ top, left: clampedLeft, placeBelow });
  }, []);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      if (btnRef.current && btnRef.current.contains(e.target as Node)) return;
      closeTooltip();
    };
    const handleDismiss = () => closeTooltip();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeTooltip();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown, { passive: true });
    window.addEventListener("scroll", handleDismiss, true);
    window.addEventListener("resize", handleDismiss);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("scroll", handleDismiss, true);
      window.removeEventListener("resize", handleDismiss);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeTooltip]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (open) {
      closeTooltip();
      return;
    }
    updatePosition();
    setOpen(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setOpen(false);
    }, 2400);
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={handleToggle}
        aria-label="প্রো ইউজার"
        title="প্রো ইউজার"
        className={`inline-flex items-center justify-center shrink-0 cursor-pointer active:scale-90 transition-transform focus:outline-none align-middle ${className}`}
      >
        <BadgeCheck
          className={`${SIZE_CLASSES[size]} text-white stroke-[2.5] [&_path:first-of-type]:fill-[#1877F2] [&_path:first-of-type]:stroke-[#1877F2] ${
            onDark ? "drop-shadow-[0_0_1px_rgba(255,255,255,0.85)]" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              role="tooltip"
              style={{
                top: `${pos.top}px`,
                left: `${pos.left}px`,
              }}
              className={`fixed z-[9999] -translate-x-1/2 pointer-events-none select-none ${
                pos.placeBelow ? "" : "-translate-y-full"
              }`}
            >
              <div className="relative bg-slate-900 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-lg border border-white/15 whitespace-nowrap flex items-center gap-1">
                <BadgeCheck className="w-3.5 h-3.5 text-white stroke-[2.5] [&_path:first-of-type]:fill-[#1877F2] [&_path:first-of-type]:stroke-[#1877F2] shrink-0" />
                <span>প্রো ইউজার</span>
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45 ${
                    pos.placeBelow
                      ? "-top-1 border-l border-t border-white/15"
                      : "-bottom-1 border-r border-b border-white/15"
                  }`}
                />
              </div>
            </div>,
            document.body
          )
        : null}
    </>
  );
}
