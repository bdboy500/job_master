"use client";

import type React from "react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { HomeScreenId, SelectedPrepSubSubject } from "./homeUtils";
import type { JobCircularPost } from "@/src/lib/job_circulars";

interface UseHomeScrollAndDrawerLockParams {
  drawerOpen: boolean;
  currentScreen: HomeScreenId;
  selectedCourseDetailId?: string | null;
  selectedCourseId: string | null;
  activeExamSection: "daily" | "weekly" | "subject" | "special" | null;
  selectedPrepSubject: string;
  selectedPrepSubSubject: SelectedPrepSubSubject | null;
  selectedCircularPost: JobCircularPost | null;
}

export function useHomeScrollAndDrawerLock({
  drawerOpen,
  currentScreen,
  selectedCourseDetailId,
  selectedCourseId,
  activeExamSection,
  selectedPrepSubject,
  selectedPrepSubSubject,
  selectedCircularPost,
}: UseHomeScrollAndDrawerLockParams) {
  const mainScrollContainerRef = useRef<HTMLDivElement | null>(null);
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const activeViewKeyRef = useRef<string>("home");
  const shouldRestoreNextScrollRef = useRef<boolean>(false);
  const isProgrammaticScrollRef = useRef<boolean>(false);

  const markBackNavigation = useCallback(() => {
    shouldRestoreNextScrollRef.current = true;
  }, []);

  // Prevent browser refresh & mobile pull-to-refresh ONLY while the drawer is open
  useEffect(() => {
    if (!drawerOpen || typeof window === "undefined") return;

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverscroll = htmlEl.style.overscrollBehaviorY;
    const prevBodyOverscroll = bodyEl.style.overscrollBehaviorY;
    htmlEl.style.overscrollBehaviorY = "none";
    bodyEl.style.overscrollBehaviorY = "none";

    let touchStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      const scrollContainer = target?.closest("#drawer-menu-scroll") as HTMLElement | null;
      if (scrollContainer) {
        const currentY = e.touches[0]?.clientY ?? 0;
        const pullingDown = currentY > touchStartY;
        if (pullingDown && scrollContainer.scrollTop <= 0) {
          e.preventDefault();
        }
        return;
      }
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const isReloadKey =
        e.key === "F5" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "r");
      if (isReloadKey) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      htmlEl.style.overscrollBehaviorY = prevHtmlOverscroll;
      bodyEl.style.overscrollBehaviorY = prevBodyOverscroll;
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [drawerOpen]);

  // Scroll Position Preservation
  const viewScrollKey = useMemo(() => {
    if (currentScreen === "course-detail") {
      const cId = selectedCourseDetailId || selectedCourseId || "none";
      return activeExamSection
        ? `course-detail:${cId}:sec:${activeExamSection}`
        : `course-detail:${cId}`;
    }
    if (currentScreen === "prep-sub") {
      const sub = selectedPrepSubject || "none";
      return activeExamSection ? `prep-sub:${sub}:sec:${activeExamSection}` : `prep-sub:${sub}`;
    }
    if (currentScreen === "prep-sub-detail") {
      const sub = selectedPrepSubject || "none";
      const sub2 = selectedPrepSubSubject?.id || selectedPrepSubSubject?.name || "none";
      return `prep-sub-detail:${sub}:${sub2}`;
    }
    if (currentScreen === "job-circulars") {
      return selectedCircularPost
        ? `job-circulars:detail:${selectedCircularPost.id}`
        : "job-circulars:list";
    }
    return currentScreen;
  }, [
    currentScreen,
    selectedCourseDetailId,
    selectedCourseId,
    activeExamSection,
    selectedPrepSubject,
    selectedPrepSubSubject?.id,
    selectedPrepSubSubject?.name,
    selectedCircularPost?.id,
  ]);

  const handleMainContainerScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    if (isProgrammaticScrollRef.current) return;
    const key = activeViewKeyRef.current;
    if (key) {
      scrollPositionsRef.current[key] = e.currentTarget.scrollTop;
    }
  }, []);

  useLayoutEffect(() => {
    const el = mainScrollContainerRef.current;
    if (!el) return;

    const isRestoring = shouldRestoreNextScrollRef.current;
    shouldRestoreNextScrollRef.current = false;
    activeViewKeyRef.current = viewScrollKey;

    const targetY = isRestoring ? (scrollPositionsRef.current[viewScrollKey] ?? 0) : 0;
    if (!isRestoring) {
      scrollPositionsRef.current[viewScrollKey] = 0;
    }

    isProgrammaticScrollRef.current = true;
    el.scrollTop = targetY;

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      if (mainScrollContainerRef.current && activeViewKeyRef.current === viewScrollKey) {
        isProgrammaticScrollRef.current = true;
        mainScrollContainerRef.current.scrollTop = targetY;
      }
      raf2 = window.requestAnimationFrame(() => {
        isProgrammaticScrollRef.current = false;
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      isProgrammaticScrollRef.current = false;
    };
  }, [viewScrollKey]);

  useEffect(() => {
    shouldRestoreNextScrollRef.current = false;
  });

  return {
    mainScrollContainerRef,
    scrollPositionsRef,
    shouldRestoreNextScrollRef,
    markBackNavigation,
    handleMainContainerScroll,
  };
}
