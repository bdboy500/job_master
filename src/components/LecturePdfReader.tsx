"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Download,
  Loader2,
  Minus,
  PanelLeft,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { PDFDocumentProxy, PDFPageProxy } from "pdfjs-dist";
import {
  LectureSheet,
  getGoogleDrivePreviewUrl,
  getPdfReaderUrl,
  triggerLecturePdfDownload,
} from "@/src/lib/lecture_sheets";

interface LecturePdfReaderProps {
  sheet: LectureSheet;
  onClose: () => void;
  onClickSound?: () => void;
}

interface PageCanvasProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  baseWidth: number;
  zoom: number;
  defaultAspectRatio: number;
  isHighlighted?: boolean;
  onVisible?: (pageNumber: number) => void;
  registerRef: (pageNumber: number, el: HTMLDivElement | null) => void;
}

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 3.0;
const ZOOM_STEP = 0.25;

function PageCanvas({
  pdfDoc,
  pageNumber,
  baseWidth,
  zoom,
  defaultAspectRatio,
  isHighlighted,
  registerRef,
}: PageCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [shouldRender, setShouldRender] = useState<boolean>(pageNumber <= 3);
  const [aspectRatio, setAspectRatio] = useState<number>(defaultAspectRatio);
  const [isRendered, setIsRendered] = useState<boolean>(false);
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || shouldRender) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px 600px 0px", threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRender]);

  const displayWidth = Math.max(220, Math.round(baseWidth * zoom));
  const displayHeight = Math.round(displayWidth * aspectRatio);

  useEffect(() => {
    if (!shouldRender) return;
    let cancelled = false;
    let bufferCanvas: HTMLCanvasElement | null = null;

    const releaseBuffer = () => {
      if (bufferCanvas) {
        bufferCanvas.width = 0;
        bufferCanvas.height = 0;
        bufferCanvas = null;
      }
    };

    const renderPage = async () => {
      try {
        const page: PDFPageProxy = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const nextAspect = baseViewport.height / baseViewport.width;
        if (Number.isFinite(nextAspect) && nextAspect > 0) {
          setAspectRatio((prev) =>
            Math.abs(prev - nextAspect) > 0.005 ? nextAspect : prev
          );
        }

        // Render at native phone DPR (up to 3.5x) for razor-sharp Bengali glyphs while staying within safe GPU canvas limits
        const nativeDpr =
          typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
        const targetDpr = Math.min(3.5, Math.max(nativeDpr, 2.5));
        const cssScale = displayWidth / baseViewport.width;
        let renderScale = cssScale * targetDpr;
        const estW = baseViewport.width * renderScale;
        const estH = baseViewport.height * renderScale;
        const maxSide = 4096;
        const maxArea = 14_000_000;
        const limitFactor = Math.min(
          1,
          maxSide / Math.max(1, estW, estH),
          Math.sqrt(maxArea / Math.max(1, estW * estH))
        );
        renderScale *= limitFactor;

        const viewport = page.getViewport({ scale: renderScale });
        const pixelWidth = Math.max(1, Math.floor(viewport.width));
        const pixelHeight = Math.max(1, Math.floor(viewport.height));
        const exactCssHeight = Math.round(displayWidth * nextAspect);

        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {
            // ignore cancel errors
          }
          renderTaskRef.current = null;
        }

        // Double-buffer render so pages never flash blurry/partial frames during initial load or zoom
        bufferCanvas = document.createElement("canvas");
        bufferCanvas.width = pixelWidth;
        bufferCanvas.height = pixelHeight;

        const task = page.render({
          canvas: bufferCanvas,
          viewport,
          intent: "display",
          background: "#FFFFFF",
        });
        renderTaskRef.current = task;

        await task.promise;
        if (cancelled || !bufferCanvas) {
          releaseBuffer();
          return;
        }

        const canvas = canvasRef.current;
        if (!canvas) {
          releaseBuffer();
          return;
        }
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          releaseBuffer();
          return;
        }

        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        canvas.style.width = `${displayWidth}px`;
        canvas.style.height = `${exactCssHeight}px`;
        // Exact 1:1 copy from offscreen buffer — keep smoothing off to prevent bilinear softness
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(bufferCanvas, 0, 0);

        releaseBuffer();
        setIsRendered(true);
      } catch (err: unknown) {
        releaseBuffer();
        const name = (err as { name?: string })?.name;
        if (name !== "RenderingCancelledException") {
          // Leave placeholder white sheet visible
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
        renderTaskRef.current = null;
      }
      releaseBuffer();
    };
  }, [pdfDoc, pageNumber, shouldRender, displayWidth]);

  return (
    <div
      ref={(el) => {
        containerRef.current = el;
        registerRef(pageNumber, el);
      }}
      data-page-number={pageNumber}
      style={{
        width: `${displayWidth}px`,
        minHeight: `${displayHeight}px`,
      }}
      className={`relative mx-auto bg-white shadow-[0_2px_10px_rgba(15,23,42,0.14)] overflow-hidden transition-shadow shrink-0 ${
        isHighlighted ? "ring-2 ring-[#FF6A00]" : ""
      }`}
    >
      {!isRendered && (
        <div className="absolute inset-0 flex items-center justify-center bg-white text-slate-400">
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-[#FF6A00]" />
            <span>পৃষ্ঠা {pageNumber}</span>
          </div>
        </div>
      )}
      <canvas ref={canvasRef} className="block max-w-none bg-white" />
    </div>
  );
}

interface ThumbnailItemProps {
  pdfDoc: PDFDocumentProxy;
  pageNumber: number;
  isActive: boolean;
  onSelect: (pageNumber: number) => void;
}

function ThumbnailItem({
  pdfDoc,
  pageNumber,
  isActive,
  onSelect,
}: ThumbnailItemProps) {
  const itemRef = useRef<HTMLButtonElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visible, setVisible] = useState(pageNumber <= 6);
  const renderedRef = useRef(false);

  useEffect(() => {
    const el = itemRef.current;
    if (!el || visible) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible || renderedRef.current) return;
    let cancelled = false;
    (async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const targetWidth = 88;
        const viewport = page.getViewport({
          scale: (targetWidth * 2) / base.width,
        });
        const canvas = canvasRef.current;
        if (!canvas) return;
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        await page.render({
          canvas,
          viewport,
          intent: "display",
          background: "#FFFFFF",
        }).promise;
        if (!cancelled) renderedRef.current = true;
      } catch {
        // ignore thumbnail errors
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNumber, visible]);

  return (
    <button
      ref={itemRef}
      type="button"
      onClick={() => onSelect(pageNumber)}
      className={`w-full flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-all cursor-pointer ${
        isActive
          ? "border-[#FF6A00] bg-orange-50 shadow-xs"
          : "border-transparent hover:bg-slate-100"
      }`}
    >
      <div className="w-[88px] min-h-[114px] bg-white shadow-xs border border-slate-200 overflow-hidden flex items-center justify-center">
        <canvas ref={canvasRef} className="block w-full h-auto" />
      </div>
      <span
        className={`text-[11px] font-semibold ${
          isActive ? "text-[#FF6A00]" : "text-slate-600"
        }`}
      >
        {pageNumber}
      </span>
    </button>
  );
}

export default function LecturePdfReader({
  sheet,
  onClose,
  onClickSound,
}: LecturePdfReaderProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pageRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const pageTextsCache = useRef<Map<number, string>>(new Map());

  const [pdfDoc, setPdfDoc] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState<number>(sheet.pageCount || 0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageInput, setPageInput] = useState<string>("1");
  const [zoom, setZoom] = useState<number>(1);
  const [baseWidth, setBaseWidth] = useState<number>(680);
  const [widthReady, setWidthReady] = useState<boolean>(false);
  const [defaultAspectRatio, setDefaultAspectRatio] = useState<number>(1.414);

  const [loading, setLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  const [showDrawer, setShowDrawer] = useState<boolean>(false);
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchMatches, setSearchMatches] = useState<number[]>([]);
  const [activeMatchIndex, setActiveMatchIndex] = useState<number>(0);

  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadNote, setDownloadNote] = useState<string | null>(null);
  const [driveLoaded, setDriveLoaded] = useState<boolean>(false);

  const drivePreviewUrl = getGoogleDrivePreviewUrl(
    (sheet.pdfUrl || sheet.driveUrl || "").trim()
  );

  const registerPageRef = useCallback(
    (pageNumber: number, el: HTMLDivElement | null) => {
      if (el) {
        pageRefs.current.set(pageNumber, el);
      } else {
        pageRefs.current.delete(pageNumber);
      }
    },
    []
  );

  const lastTapRef = useRef<number>(0);

  // Measure actual container width via ResizeObserver so initial pages render once at exact crisp width
  useEffect(() => {
    const container = scrollContainerRef.current;
    const updateWidth = () => {
      const el = scrollContainerRef.current;
      const isMobile = window.innerWidth < 640;
      const sidePad = isMobile ? 2 : 16;
      const available = el ? el.clientWidth - sidePad : window.innerWidth - sidePad;
      const clamped = Math.max(280, Math.min(820, available));
      setBaseWidth((prev) => (Math.abs(prev - clamped) > 1 ? clamped : prev));
      setWidthReady(true);
    };
    updateWidth();

    let ro: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(updateWidth);
      ro.observe(container);
    }
    window.addEventListener("resize", updateWidth);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateWidth);
    };
  }, [showDrawer]);

  // Lock body scroll while reader is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Load PDF document via pdfjs-dist for local PDFs only (Google Drive uses direct /preview iframe for zero egress)
  useEffect(() => {
    if (drivePreviewUrl) {
      setDriveLoaded(false);
      setLoading(false);
      setErrorMsg(null);
      setPdfDoc(null);
      return;
    }

    let destroyed = false;
    let activeTask: { destroy: () => Promise<void> } | null = null;
    pageTextsCache.current.clear();
    setSearchMatches([]);
    setActiveMatchIndex(0);

    const loadPdf = async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const readerUrl = getPdfReaderUrl(sheet);
        if (!readerUrl) {
          throw new Error("PDF লিংকটি পাওয়া যায়নি।");
        }

        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";

        const loadingTask = pdfjs.getDocument({
          url: readerUrl,
          cMapUrl: "/pdfjs/cmaps/",
          cMapPacked: true,
          standardFontDataUrl: "/pdfjs/standard_fonts/",
        });
        activeTask = loadingTask;

        const doc = await loadingTask.promise;
        if (destroyed) {
          await loadingTask.destroy().catch(() => {});
          return;
        }

        const firstPage = await doc.getPage(1);
        const vp = firstPage.getViewport({ scale: 1 });
        if (!destroyed && vp.width > 0) {
          setDefaultAspectRatio(vp.height / vp.width);
        }

        if (!destroyed) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setCurrentPage(1);
          setPageInput("1");
          setLoading(false);
        }
      } catch {
        if (!destroyed) {
          setPdfDoc(null);
          setErrorMsg(
            "PDF ফাইলটি লোড করা যায়নি। ফাইলটি পাওয়া যাচ্ছে না অথবা ইন্টারনেট সংযোগে সমস্যা রয়েছে।"
          );
          setLoading(false);
        }
      }
    };

    loadPdf();

    return () => {
      destroyed = true;
      if (activeTask) {
        activeTask.destroy().catch(() => {});
      }
    };
  }, [sheet, reloadTick, drivePreviewUrl]);

  // Track current visible page on scroll
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || !pdfDoc || numPages <= 0) return;

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const containerRect = container.getBoundingClientRect();
        const centerY = containerRect.top + containerRect.height * 0.35;
        let closestPage = 1;
        let closestDist = Infinity;

        pageRefs.current.forEach((el, pNum) => {
          const rect = el.getBoundingClientRect();
          const elCenter = rect.top + rect.height / 2;
          const dist = Math.abs(elCenter - centerY);
          if (dist < closestDist) {
            closestDist = dist;
            closestPage = pNum;
          }
        });

        setCurrentPage((prev) => {
          if (prev !== closestPage) {
            setPageInput(String(closestPage));
          }
          return closestPage;
        });
      });
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      container.removeEventListener("scroll", handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [pdfDoc, numPages]);

  const scrollToPage = useCallback(
    (target: number) => {
      const clamped = Math.max(1, Math.min(numPages || 1, target));
      setCurrentPage(clamped);
      setPageInput(String(clamped));
      const el = pageRefs.current.get(clamped);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [numPages]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (showSearch) {
          setShowSearch(false);
        } else if (showDrawer) {
          setShowDrawer(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showSearch, showDrawer, onClose]);

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(pageInput.trim(), 10);
    if (Number.isFinite(parsed)) {
      scrollToPage(parsed);
    } else {
      setPageInput(String(currentPage));
    }
  };

  const handleZoomOut = () => {
    onClickSound?.();
    setZoom((z) => Math.max(MIN_ZOOM, Math.round((z - ZOOM_STEP) * 100) / 100));
  };

  const handleZoomIn = () => {
    onClickSound?.();
    setZoom((z) => Math.min(MAX_ZOOM, Math.round((z + ZOOM_STEP) * 100) / 100));
  };

  const handleZoomReset = () => {
    onClickSound?.();
    setZoom(1);
  };

  const handleSurfaceDoubleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement)?.closest("button,input,a")) return;
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      lastTapRef.current = 0;
      const container = scrollContainerRef.current;
      const nextZoom = zoom > 1.2 ? 1 : 1.75;
      if (container && nextZoom > 1) {
        const rect = container.getBoundingClientRect();
        const tapXRatio = (e.clientX - rect.left + container.scrollLeft) / Math.max(1, container.scrollWidth);
        const tapYRatio = (e.clientY - rect.top + container.scrollTop) / Math.max(1, container.scrollHeight);
        setZoom(nextZoom);
        requestAnimationFrame(() => {
          container.scrollTo({
            left: Math.max(0, tapXRatio * container.scrollWidth - container.clientWidth / 2),
            top: Math.max(0, tapYRatio * container.scrollHeight - container.clientHeight / 2),
            behavior: "smooth",
          });
        });
      } else {
        setZoom(nextZoom);
      }
      return;
    }
    lastTapRef.current = now;
  };

  const runSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!pdfDoc) return;
    const term = searchQuery.trim().toLowerCase();
    if (!term) {
      setSearchMatches([]);
      setActiveMatchIndex(0);
      return;
    }

    setIsSearching(true);
    try {
      const found: number[] = [];
      for (let p = 1; p <= pdfDoc.numPages; p++) {
        let text = pageTextsCache.current.get(p);
        if (text === undefined) {
          const page = await pdfDoc.getPage(p);
          const content = await page.getTextContent();
          text = content.items
            .map((item) => ("str" in item ? item.str : ""))
            .join(" ")
            .toLowerCase();
          pageTextsCache.current.set(p, text);
        }
        if (text.includes(term)) {
          found.push(p);
        }
      }
      setSearchMatches(found);
      setActiveMatchIndex(0);
      if (found.length > 0) {
        scrollToPage(found[0]);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const goSearchMatch = (direction: 1 | -1) => {
    if (searchMatches.length === 0) return;
    const nextIdx =
      (activeMatchIndex + direction + searchMatches.length) %
      searchMatches.length;
    setActiveMatchIndex(nextIdx);
    scrollToPage(searchMatches[nextIdx]);
  };

  const handleDownload = async () => {
    if (isDownloading) return;
    onClickSound?.();
    setIsDownloading(true);
    setDownloadNote(null);
    const ok = await triggerLecturePdfDownload(sheet);
    setIsDownloading(false);
    if (!ok) {
      setDownloadNote("ফাইলটি ডাউনলোড করা যায়নি।");
      setTimeout(() => setDownloadNote(null), 2600);
    }
  };

  const activeSearchPage = searchMatches[activeMatchIndex];

  return (
    <div
      className="fixed inset-0 z-[120] flex flex-col bg-[#E2E4E8] select-none"
      role="dialog"
      aria-modal="true"
      aria-label={sheet.title}
    >
      {/* Top Bar — Job Master Orange theme matching reference layout */}
      <header className="shrink-0 h-14 px-2.5 sm:px-4 bg-gradient-to-r from-[#FF6A00] to-[#EA580C] text-white flex items-center justify-between gap-2 shadow-md z-30">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              onClose();
            }}
            aria-label="ফিরে যান"
            className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white/15 active:scale-95 transition-all shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.3]" />
          </button>
          <h1 className="text-[15px] sm:text-base font-bold truncate tracking-[0.01em]">
            {sheet.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={isDownloading}
          aria-label="PDF ডাউনলোড করুন"
          className="w-9 h-9 rounded-full border-2 border-white/90 bg-white/10 hover:bg-white/25 active:scale-95 flex items-center justify-center transition-all shrink-0 cursor-pointer disabled:opacity-70"
        >
          {isDownloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4 stroke-[2.4]" />
          )}
        </button>
      </header>

      {/* Sub-toolbar — White strip for local pdf.js reader */}
      {!drivePreviewUrl && (
      <div className="shrink-0 h-11 px-2 sm:px-4 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shadow-xs z-20">
        <div className="flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              setShowDrawer((v) => !v);
            }}
            aria-label="পৃষ্ঠা তালিকা"
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
              showDrawer
                ? "bg-orange-50 text-[#FF6A00]"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <PanelLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              setShowSearch((v) => !v);
            }}
            aria-label="খুঁজুন"
            className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
              showSearch
                ? "bg-orange-50 text-[#FF6A00]"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Page Jump Input: [ 1 ] of N */}
        <form onSubmit={handlePageSubmit} className="flex items-center gap-1.5">
          <input
            type="text"
            inputMode="numeric"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value.replace(/[^0-9]/g, ""))}
            onBlur={() => {
              const parsed = parseInt(pageInput.trim(), 10);
              if (Number.isFinite(parsed)) {
                scrollToPage(parsed);
              } else {
                setPageInput(String(currentPage));
              }
            }}
            aria-label="পৃষ্ঠা নম্বর"
            className="w-11 h-7 text-center text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-300 rounded focus:outline-none focus:border-[#FF6A00] focus:ring-1 focus:ring-[#FF6A00]/30"
          />
          <span className="text-xs sm:text-sm font-medium text-slate-500">
            of {numPages || "—"}
          </span>
        </form>

        {/* Zoom Controls: - | 100% | + */}
        <div className="flex items-center rounded-md border border-slate-200 bg-slate-50 overflow-hidden">
          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoom <= MIN_ZOOM}
            aria-label="জুম কমান"
            className="w-7 sm:w-8 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="w-px h-4 bg-slate-200" />
          <button
            type="button"
            onClick={handleZoomReset}
            aria-label="জুম রিসেট"
            title="১০০% করতে চাপুন"
            className="min-w-[42px] h-7 px-1 text-[11px] font-bold text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer tabular-nums"
          >
            {Math.round(zoom * 100)}%
          </button>
          <span className="w-px h-4 bg-slate-200" />
          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoom >= MAX_ZOOM}
            aria-label="জুম বাড়ান"
            className="w-7 sm:w-8 h-7 flex items-center justify-center text-slate-700 hover:bg-slate-200/70 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      )}

      {/* Collapsible Search Bar */}
      {!drivePreviewUrl && showSearch && (
        <div className="shrink-0 px-3 py-2 bg-orange-50/80 border-b border-orange-200/70 flex items-center gap-2 z-20">
          <form onSubmit={runSearch} className="flex-1 flex items-center gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="PDF-এর ভেতর খুঁজুন..."
              autoFocus
              className="flex-1 h-8 px-2.5 text-sm bg-white border border-orange-200 rounded-md focus:outline-none focus:border-[#FF6A00]"
            />
            <button
              type="submit"
              disabled={isSearching || !pdfDoc}
              className="h-8 px-3 rounded-md bg-[#FF6A00] hover:bg-[#EA580C] text-white text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-60"
            >
              {isSearching ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                "খুঁজুন"
              )}
            </button>
          </form>

          {searchMatches.length > 0 && (
            <div className="flex items-center gap-1 text-xs font-semibold text-slate-700 shrink-0">
              <span>
                {activeMatchIndex + 1}/{searchMatches.length}
              </span>
              <button
                type="button"
                onClick={() => goSearchMatch(-1)}
                aria-label="আগের ফলাফল"
                className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => goSearchMatch(1)}
                aria-label="পরের ফলাফল"
                className="w-7 h-7 rounded bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setShowSearch(false);
              setSearchQuery("");
              setSearchMatches([]);
            }}
            aria-label="বন্ধ করুন"
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-500 hover:bg-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {downloadNote && (
        <div className="shrink-0 bg-rose-600 text-white text-xs font-medium text-center py-1.5 px-3">
          {downloadNote}
        </div>
      )}

      {/* Main Content Area */}
      {drivePreviewUrl ? (
        <div className="relative flex-1 min-h-0 bg-[#E2E4E8]">
          {!driveLoaded && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[#E2E4E8] text-slate-600 pointer-events-none">
              <Loader2 className="w-9 h-9 animate-spin text-[#FF6A00]" />
              <p className="text-sm font-semibold">Google Drive থেকে PDF লোড হচ্ছে...</p>
            </div>
          )}
          <iframe
            key={drivePreviewUrl}
            src={drivePreviewUrl}
            title={sheet.title}
            allow="autoplay"
            onLoad={() => setDriveLoaded(true)}
            className="w-full h-full border-0 bg-white block"
          />
        </div>
      ) : (
      <div className="relative flex-1 flex min-h-0 overflow-hidden">
        {/* Left Thumbnail Drawer */}
        {showDrawer && pdfDoc && (
          <aside className="shrink-0 w-28 sm:w-32 bg-white border-r border-slate-200 overflow-y-auto p-2 space-y-2 shadow-sm z-10">
            {Array.from({ length: numPages }, (_, idx) => {
              const pNum = idx + 1;
              return (
                <ThumbnailItem
                  key={pNum}
                  pdfDoc={pdfDoc}
                  pageNumber={pNum}
                  isActive={currentPage === pNum}
                  onSelect={(page) => {
                    onClickSound?.();
                    scrollToPage(page);
                  }}
                />
              );
            })}
          </aside>
        )}

        {/* Scrollable PDF Pages */}
        <div
          ref={scrollContainerRef}
          onClick={handleSurfaceDoubleTap}
          className="flex-1 overflow-auto bg-[#E2E4E8] px-0.5 sm:px-2.5 py-2 sm:py-4 touch-pan-x touch-pan-y"
        >
          {loading ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center gap-3 text-slate-600">
              <Loader2 className="w-9 h-9 animate-spin text-[#FF6A00]" />
              <p className="text-sm font-semibold">PDF লোড হচ্ছে...</p>
            </div>
          ) : errorMsg ? (
            <div className="h-full min-h-[320px] flex items-center justify-center p-4">
              <div className="max-w-sm w-full bg-white rounded-2xl border border-slate-200 p-6 text-center shadow-sm space-y-4">
                <div className="w-12 h-12 mx-auto rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
                  <AlertCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-base font-bold text-slate-800">
                    ফাইলটি খোলা যায়নি
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                    {errorMsg}
                  </p>
                </div>
                <div className="flex items-center justify-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setReloadTick((n) => n + 1)}
                    className="h-9 px-4 rounded-xl bg-[#FF6A00] hover:bg-[#EA580C] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    আবার চেষ্টা
                  </button>
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="h-9 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    ডাউনলোড
                  </button>
                </div>
              </div>
            </div>
          ) : pdfDoc && widthReady ? (
            <div className="flex flex-col items-center gap-3 pb-8">
              {Array.from({ length: numPages }, (_, idx) => {
                const pNum = idx + 1;
                return (
                  <PageCanvas
                    key={pNum}
                    pdfDoc={pdfDoc}
                    pageNumber={pNum}
                    baseWidth={baseWidth}
                    zoom={zoom}
                    defaultAspectRatio={defaultAspectRatio}
                    isHighlighted={activeSearchPage === pNum && showSearch}
                    registerRef={registerPageRef}
                  />
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
      )}
    </div>
  );
}
