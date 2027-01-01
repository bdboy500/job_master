"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Download, Edit3, Eye, Loader2, RotateCcw } from "lucide-react";
import { triggerAndroidInterstitialAd } from "@/src/lib/android_bridge";
import {
  type CvData,
  type CvBlock,
  type CvMakerViewProps,
  STORAGE_KEY,
  ACCENT_THEMES,
  DEFAULT_DECLARATION_EN,
  DEFAULT_DECLARATION_BN,
  EMPTY_CV_DATA,
  SAMPLE_CV_DATA,
  A4_WIDTH_PX,
  A4_HEIGHT_PX,
  getBlockMarginTop,
  hasText,
  processPassportPhoto,
} from "@/src/lib/cvmaker_data";
import CvEditorForm from "@/src/components/cvmaker/CvEditorForm";
import CvPreviewRenderer from "@/src/components/cvmaker/CvPreviewRenderer";

export default function CvMakerView({
  initialName = "",
  initialEmail = "",
  soundEnabled = false,
  quizAudio,
}: CvMakerViewProps) {
  const [cv, setCv] = useState<CvData>(() => EMPTY_CV_DATA(initialName, initialEmail));
  const [hydrated, setHydrated] = useState(false);
  const [activeMode, setActiveMode] = useState<"edit" | "preview">("edit");
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    photo: true,
    basic: true,
    objective: false,
    personal: false,
    education: true,
    experience: false,
    skills: false,
    training: false,
    extras: false,
    references: false,
    declaration: false,
  });
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [previewScale, setPreviewScale] = useState(1);
  const [pageAssignments, setPageAssignments] = useState<string[][]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewWrapperRef = useRef<HTMLDivElement | null>(null);
  const measureContainerRef = useRef<HTMLDivElement | null>(null);
  const printPageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const applyLanguageChange = (prev: CvData, nextLang: "en" | "bn"): CvData => {
    const currentDecl = (prev.declarationText || "").trim();
    let nextDecl = prev.declarationText;
    if (
      !currentDecl ||
      currentDecl === DEFAULT_DECLARATION_EN ||
      currentDecl === DEFAULT_DECLARATION_BN
    ) {
      nextDecl = nextLang === "bn" ? DEFAULT_DECLARATION_BN : DEFAULT_DECLARATION_EN;
    }
    return {
      ...prev,
      language: nextLang,
      declarationText: nextDecl,
    };
  };

  const playClick = () => {
    if (soundEnabled && quizAudio?.playClick) {
      quizAudio.playClick();
    }
  };

  const showToast = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage((prev) => (prev?.text === text ? null : prev));
    }, 4000);
  };

  // Load saved CV from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setCv((prev) => {
            const lang: "en" | "bn" = parsed.language === "bn" ? "bn" : "en";
            const rawDecl = typeof parsed.declarationText === "string" ? parsed.declarationText.trim() : "";
            const fixedDecl =
              lang === "bn" && rawDecl === DEFAULT_DECLARATION_EN
                ? DEFAULT_DECLARATION_BN
                : lang === "en" && rawDecl === DEFAULT_DECLARATION_BN
                ? DEFAULT_DECLARATION_EN
                : parsed.declarationText ?? (lang === "bn" ? DEFAULT_DECLARATION_BN : DEFAULT_DECLARATION_EN);
            return {
              ...prev,
              ...parsed,
              declarationText: fixedDecl,
              fullName: parsed.fullName || initialName || prev.fullName,
              email: parsed.email || initialEmail || prev.email,
            };
          });
        }
      }
    } catch (e) {}
    setHydrated(true);
  }, [initialName, initialEmail]);

  // Persist CV changes to localStorage
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cv));
    } catch (e) {
      // Ignore quota exceeded on huge images
    }
  }, [cv, hydrated]);

  // Responsive A4 preview scaling (account for container horizontal padding)
  useEffect(() => {
    const updateScale = () => {
      if (!previewWrapperRef.current) return;
      const horizontalPad = window.innerWidth < 640 ? 18 : 34;
      const availableWidth = Math.max(240, previewWrapperRef.current.clientWidth - horizontalPad);
      if (availableWidth < A4_WIDTH_PX) {
        setPreviewScale(availableWidth / A4_WIDTH_PX);
      } else {
        setPreviewScale(1);
      }
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, [activeMode]);

  const toggleSection = (key: string) => {
    playClick();
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("error", "অনুগ্রহ করে একটি সঠিক ইমেজ ফাইল (JPG/PNG) সিলেক্ট করুন।");
      return;
    }
    try {
      const cropped = await processPassportPhoto(file);
      setCv((prev) => ({ ...prev, photoDataUrl: cropped, showPhoto: true }));
      showToast("success", "পাসপোর্ট সাইজ ছবি সফলভাবে যুক্ত হয়েছে!");
    } catch (err) {
      showToast("error", "ছবি প্রসেস করতে সমস্যা হয়েছে। অন্য ছবি চেষ্টা করুন।");
    } finally {
      e.target.value = "";
    }
  };

  // Filtered non-empty arrays so empty rows NEVER appear in preview/PDF
  const validEducations = cv.educations.filter(
    (e) =>
      hasText(e.degree) ||
      hasText(e.subject) ||
      hasText(e.institution) ||
      hasText(e.board) ||
      hasText(e.result) ||
      hasText(e.passingYear)
  );

  const validExperiences = cv.experiences.filter(
    (e) =>
      hasText(e.role) ||
      hasText(e.company) ||
      hasText(e.location) ||
      hasText(e.duration) ||
      hasText(e.details)
  );

  const validTrainings = cv.trainings.filter(
    (t) => hasText(t.title) || hasText(t.institute) || hasText(t.duration)
  );

  const validReferences = cv.references.filter(
    (r) =>
      hasText(r.name) ||
      hasText(r.designation) ||
      hasText(r.organization) ||
      hasText(r.phone) ||
      hasText(r.email)
  );

  const personalDetailRows = [
    {
      label: cv.language === "bn" ? "পিতার নাম" : "Father's Name",
      value: cv.fatherName,
    },
    {
      label: cv.language === "bn" ? "মাতার নাম" : "Mother's Name",
      value: cv.motherName,
    },
    {
      label: cv.language === "bn" ? "জন্ম তারিখ" : "Date of Birth",
      value: cv.dateOfBirth,
    },
    {
      label: cv.language === "bn" ? "লিঙ্গ" : "Gender",
      value: cv.gender,
    },
    {
      label: cv.language === "bn" ? "জাতীয়তা" : "Nationality",
      value: cv.nationality,
    },
    {
      label: cv.language === "bn" ? "ধর্ম" : "Religion",
      value: cv.religion,
    },
    {
      label: cv.language === "bn" ? "বৈবাহিক অবস্থা" : "Marital Status",
      value: cv.maritalStatus,
    },
    {
      label: cv.language === "bn" ? "রক্তের গ্রুপ" : "Blood Group",
      value: cv.bloodGroup,
    },
    {
      label: cv.language === "bn" ? "জাতীয় পরিচয়পত্র নং" : "National ID (NID)",
      value: cv.nidNumber,
    },
    {
      label: cv.language === "bn" ? "বর্তমান ঠিকানা" : "Present Address",
      value: cv.presentAddress,
    },
    {
      label: cv.language === "bn" ? "স্থায়ী ঠিকানা" : "Permanent Address",
      value: cv.permanentAddress,
    },
  ].filter((row) => hasText(row.value));

  const hasAnySkillBlock =
    hasText(cv.skills) || hasText(cv.computerSkills) || hasText(cv.languages);

  const hasAnyContentForExport =
    hasText(cv.fullName) ||
    hasText(cv.headline) ||
    hasText(cv.phone) ||
    hasText(cv.email) ||
    hasText(cv.careerObjective) ||
    personalDetailRows.length > 0 ||
    validEducations.length > 0 ||
    validExperiences.length > 0 ||
    hasAnySkillBlock ||
    validTrainings.length > 0 ||
    hasText(cv.projectsOrAchievements) ||
    hasText(cv.hobbies) ||
    validReferences.length > 0 ||
    (cv.showPhoto && hasText(cv.photoDataUrl));

  // Labels helper (English vs Bengali CV headers)
  const L =
    cv.language === "bn"
      ? {
          objective: "ক্যারিয়ার অবজেক্টিভ",
          experience: "কর্মঅভিজ্ঞতা",
          education: "শিক্ষাগত যোগ্যতা",
          degree: "পরীক্ষা / ডিগ্রি",
          subject: "বিষয় / বিভাগ",
          institution: "প্রতিষ্ঠান",
          board: "বোর্ড",
          result: "ফলাফল",
          year: "সাল",
          skills: "দক্ষতা ও ভাষাগত যোগ্যতা",
          proSkills: "প্রফেশনাল দক্ষতা",
          compSkills: "কম্পিউটার দক্ষতা",
          langSkills: "ভাষাগত দক্ষতা",
          training: "প্রশিক্ষণ ও সার্টিফিকেট",
          projects: "প্রজেক্ট ও অর্জনসমূহ",
          hobbies: "সহশিক্ষা ও শখ",
          personalInfo: "ব্যক্তিগত তথ্যাবলী",
          references: "রেফারেন্স",
          declaration: "অঙ্গীকারনামা",
          signature: "স্বাক্ষর",
          date: "তারিখ",
        }
      : {
          objective: "CAREER OBJECTIVE",
          experience: "WORK EXPERIENCE",
          education: "EDUCATIONAL QUALIFICATION",
          degree: "Degree / Exam",
          subject: "Subject / Major",
          institution: "Institution",
          board: "Board",
          result: "Result",
          year: "Year",
          skills: "SKILLS & COMPETENCIES",
          proSkills: "Core Skills",
          compSkills: "Computer Literacy",
          langSkills: "Language Proficiency",
          training: "TRAINING & CERTIFICATIONS",
          projects: "PROJECTS & ACHIEVEMENTS",
          hobbies: "EXTRACURRICULAR & HOBBIES",
          personalInfo: "PERSONAL INFORMATION",
          references: "REFERENCES",
          declaration: "DECLARATION",
          signature: "Signature",
          date: "Date",
        };

  // Completion status for each of the 10 numbered sections (for blue collapsed indicator)
  const sectionFilledMap = {
    basic:
      hasText(cv.fullName) ||
      hasText(cv.headline) ||
      hasText(cv.phone) ||
      hasText(cv.email) ||
      hasText(cv.presentAddress) ||
      hasText(cv.permanentAddress) ||
      hasText(cv.website),
    objective: hasText(cv.careerObjective),
    education: validEducations.length > 0,
    experience: validExperiences.length > 0,
    skills: hasAnySkillBlock,
    training: validTrainings.length > 0,
    personal:
      hasText(cv.fatherName) ||
      hasText(cv.motherName) ||
      hasText(cv.dateOfBirth) ||
      hasText(cv.gender) ||
      hasText(cv.nationality) ||
      hasText(cv.religion) ||
      hasText(cv.maritalStatus) ||
      hasText(cv.bloodGroup) ||
      hasText(cv.nidNumber),
    extras: hasText(cv.projectsOrAchievements) || hasText(cv.hobbies),
    references: validReferences.length > 0,
    declaration:
      cv.showDeclaration &&
      (hasText(cv.signatureName) ||
        hasText(cv.signatureDate) ||
        (hasText(cv.declarationText) &&
          cv.declarationText.trim() !== DEFAULT_DECLARATION_EN &&
          cv.declarationText.trim() !== DEFAULT_DECLARATION_BN)),
  };

  const getSectionCardClass = (key: keyof typeof sectionFilledMap) => {
    const isFilled = sectionFilledMap[key];
    const isOpen = openSections[key];
    if (isFilled && !isOpen) {
      return "bg-blue-50/90 border border-blue-300/90 rounded-3xl overflow-hidden shadow-2xs transition-colors";
    }
    if (isFilled) {
      return "bg-white border border-blue-200/90 rounded-3xl overflow-hidden shadow-2xs transition-colors";
    }
    return "bg-white border border-slate-200/80 rounded-3xl overflow-hidden shadow-2xs transition-colors";
  };

  const getSectionBtnClass = (key: keyof typeof sectionFilledMap) => {
    const isFilled = sectionFilledMap[key];
    const isOpen = openSections[key];
    if (isFilled && !isOpen) {
      return "w-full px-4 py-3.5 flex items-center justify-between bg-blue-50/95 hover:bg-blue-100/80 transition-colors cursor-pointer";
    }
    return "w-full px-4 py-3.5 flex items-center justify-between bg-slate-50/70 hover:bg-slate-50 transition-colors cursor-pointer";
  };

  const renderSectionChevron = (key: keyof typeof sectionFilledMap) => {
    const isFilled = sectionFilledMap[key];
    const isOpen = openSections[key];
    return (
      <div className="flex items-center gap-2 shrink-0">
        {isFilled && !isOpen && (
          <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 border border-blue-200 text-[10px] font-black">
            ✓ পূরণকৃত
          </span>
        )}
        {isOpen ? (
          <ChevronUp className={`w-4 h-4 ${isFilled ? "text-blue-500" : "text-slate-400"}`} />
        ) : (
          <ChevronDown className={`w-4 h-4 ${isFilled ? "text-blue-600" : "text-slate-400"}`} />
        )}
      </div>
    );
  };

  // Deterministic Education table column visibility & widths so split pages align 100%
  const showDegreeCol = validEducations.some((e) => hasText(e.degree));
  const showSubjectCol = validEducations.some((e) => hasText(e.subject));
  const showInstCol = validEducations.some((e) => hasText(e.institution));
  const showBoardCol = validEducations.some((e) => hasText(e.board));
  const showResultCol = validEducations.some((e) => hasText(e.result));
  const showYearCol = validEducations.some((e) => hasText(e.passingYear));

  const activeEduCols = [
    { key: "degree", show: showDegreeCol, weight: 17 },
    { key: "subject", show: showSubjectCol, weight: 18 },
    { key: "institution", show: showInstCol, weight: 29 },
    { key: "board", show: showBoardCol, weight: 14 },
    { key: "result", show: showResultCol, weight: 14 },
    { key: "year", show: showYearCol, weight: 8 },
  ].filter((c) => c.show);
  const totalEduWeight = activeEduCols.reduce((acc, c) => acc + c.weight, 0) || 100;
  const getColWidth = (key: string) => {
    const col = activeEduCols.find((c) => c.key === key);
    return col ? `${((col.weight / totalEduWeight) * 100).toFixed(2)}%` : "auto";
  };

  // Build flat atomic CV blocks for exact row-by-row pagination (no big empty gaps!)
  const cvBlocks: CvBlock[] = (() => {
    const blocks: CvBlock[] = [{ id: "header", kind: "header" }];

    if (hasText(cv.careerObjective)) {
      blocks.push({
        id: "obj-head",
        kind: "sectionTitle",
        title: L.objective,
        keepWithNext: true,
      });
      blocks.push({
        id: "obj-body",
        kind: "paragraph",
        text: cv.careerObjective.trim(),
        justify: true,
      });
    }

    if (validExperiences.length > 0) {
      blocks.push({
        id: "exp-head",
        kind: "sectionTitle",
        title: L.experience,
        keepWithNext: true,
      });
      validExperiences.forEach((exp) => {
        blocks.push({ id: `exp-${exp.id}`, kind: "experienceItem", exp });
      });
    }

    if (validEducations.length > 0) {
      blocks.push({
        id: "edu-head",
        kind: "sectionTitle",
        title: L.education,
        keepWithNext: true,
      });
      blocks.push({ id: "edu-thead", kind: "eduThead", keepWithNext: true });
      validEducations.forEach((edu) => {
        blocks.push({ id: `edu-${edu.id}`, kind: "eduRow", edu });
      });
    }

    if (hasAnySkillBlock) {
      blocks.push({
        id: "skills-head",
        kind: "sectionTitle",
        title: L.skills,
        keepWithNext: true,
      });
      if (hasText(cv.skills)) {
        blocks.push({ id: "skill-pro", kind: "skillRow", label: L.proSkills, value: cv.skills.trim() });
      }
      if (hasText(cv.computerSkills)) {
        blocks.push({
          id: "skill-comp",
          kind: "skillRow",
          label: L.compSkills,
          value: cv.computerSkills.trim(),
        });
      }
      if (hasText(cv.languages)) {
        blocks.push({
          id: "skill-lang",
          kind: "skillRow",
          label: L.langSkills,
          value: cv.languages.trim(),
        });
      }
    }

    if (validTrainings.length > 0) {
      blocks.push({
        id: "trn-head",
        kind: "sectionTitle",
        title: L.training,
        keepWithNext: true,
      });
      validTrainings.forEach((trn) => {
        blocks.push({ id: `trn-${trn.id}`, kind: "trainingItem", trn });
      });
    }

    if (hasText(cv.projectsOrAchievements)) {
      blocks.push({
        id: "proj-head",
        kind: "sectionTitle",
        title: L.projects,
        keepWithNext: true,
      });
      const projLines = cv.projectsOrAchievements
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      projLines.forEach((line, idx) => {
        blocks.push({ id: `proj-line-${idx}`, kind: "paragraph", text: line });
      });
    }

    if (hasText(cv.hobbies)) {
      blocks.push({
        id: "hobby-head",
        kind: "sectionTitle",
        title: L.hobbies,
        keepWithNext: true,
      });
      blocks.push({
        id: "hobby-body",
        kind: "paragraph",
        text: cv.hobbies.trim(),
      });
    }

    if (personalDetailRows.length > 0) {
      blocks.push({
        id: "pers-head",
        kind: "sectionTitle",
        title: L.personalInfo,
        keepWithNext: true,
      });
      personalDetailRows.forEach((row, idx) => {
        blocks.push({
          id: `pers-row-${idx}`,
          kind: "personalRow",
          label: row.label,
          value: row.value.trim(),
        });
      });
    }

    if (validReferences.length > 0) {
      blocks.push({
        id: "ref-head",
        kind: "sectionTitle",
        title: L.references,
        keepWithNext: true,
      });
      const twoCols = validReferences.length > 1;
      for (let idx = 0; idx < validReferences.length; idx += 2) {
        blocks.push({
          id: `ref-pair-${idx}`,
          kind: "refPair",
          refs: validReferences.slice(idx, idx + 2),
          twoCols,
        });
      }
    }

    if (
      cv.showDeclaration &&
      (hasText(cv.declarationText) || hasText(cv.signatureName) || hasText(cv.signatureDate))
    ) {
      blocks.push({ id: "decl-footer", kind: "declarationFooter" });
    }

    return blocks;
  })();

  const blockMap = new Map<string, CvBlock>(cvBlocks.map((b) => [b.id, b]));

  // Measure atomic blocks & calculate clean multi-page A4 assignments automatically
  useEffect(() => {
    if (typeof window === "undefined") return;

    const computePagination = () => {
      const container = measureContainerRef.current;
      if (!container) return;

      const heightMap = new Map<string, number>();
      const measuredEls = container.querySelectorAll<HTMLElement>("[data-measure-id]");
      measuredEls.forEach((el) => {
        const id = el.getAttribute("data-measure-id");
        if (id) {
          heightMap.set(id, el.getBoundingClientRect().height);
        }
      });

      if (heightMap.size === 0) return;

      const pages: string[][] = [];
      let currentPage: string[] = [];
      let usedHeight = 0;

      const getMaxHeight = (pageIdx: number) =>
        pageIdx === 0 && cv.template === "modern"
          ? A4_HEIGHT_PX - 36
          : A4_HEIGHT_PX - 76;

      let i = 0;
      while (i < cvBlocks.length) {
        let groupEnd = i;
        while (
          groupEnd < cvBlocks.length - 1 &&
          "keepWithNext" in cvBlocks[groupEnd] &&
          Boolean((cvBlocks[groupEnd] as { keepWithNext?: boolean }).keepWithNext)
        ) {
          groupEnd++;
        }
        const group = cvBlocks.slice(i, groupEnd + 1);
        const maxH = getMaxHeight(pages.length);

        const prevBlockOnPage: CvBlock | null =
          currentPage.length > 0 ? blockMap.get(currentPage[currentPage.length - 1]) || null : null;

        let groupCost = 0;
        let simPrev = prevBlockOnPage;

        if (
          group[0].kind === "eduRow" &&
          simPrev?.kind !== "eduRow" &&
          simPrev?.kind !== "eduThead"
        ) {
          groupCost += heightMap.get("edu-thead") || 32;
        }

        for (const gb of group) {
          groupCost += getBlockMarginTop(simPrev?.kind || null, gb.kind) + (heightMap.get(gb.id) || 20);
          simPrev = gb;
        }

        if (currentPage.length > 0 && usedHeight + groupCost > maxH) {
          pages.push(currentPage);
          currentPage = [];
          usedHeight = 0;

          let freshCost = 0;
          let freshPrev: CvBlock | null = null;
          if (group[0].kind === "eduRow") {
            freshCost += heightMap.get("edu-thead") || 32;
          }
          for (const gb of group) {
            freshCost += getBlockMarginTop(freshPrev?.kind || null, gb.kind) + (heightMap.get(gb.id) || 20);
            freshPrev = gb;
          }
          group.forEach((gb) => currentPage.push(gb.id));
          usedHeight = freshCost;
        } else {
          group.forEach((gb) => currentPage.push(gb.id));
          usedHeight += groupCost;
        }

        i = groupEnd + 1;
      }

      if (currentPage.length > 0) {
        pages.push(currentPage);
      }

      setPageAssignments((prev) => {
        if (JSON.stringify(prev) === JSON.stringify(pages)) return prev;
        return pages;
      });
    };

    const rafId = requestAnimationFrame(computePagination);
    let cancelled = false;
    if ((document as any).fonts?.ready) {
      (document as any).fonts.ready.then(() => {
        if (!cancelled) requestAnimationFrame(computePagination);
      });
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  });

  const effectivePages: string[][] =
    pageAssignments.length > 0 &&
    pageAssignments.every((p) => p.every((id) => blockMap.has(id))) &&
    pageAssignments.reduce((acc, p) => acc + p.length, 0) === cvBlocks.length
      ? pageAssignments
      : [cvBlocks.map((b) => b.id)];

  // Real PDF Download Engine (captures each exact A4 page cleanly)
  const handleDownloadPdf = async () => {
    if (!hasAnyContentForExport) {
      showToast("error", "PDF ডাউনলোড করার আগে অন্তত আপনার নাম বা প্রয়োজনীয় তথ্য লিখুন।");
      return;
    }

    const pageNodes = effectivePages
      .map((_, idx) => printPageRefs.current[idx])
      .filter((el): el is HTMLDivElement => Boolean(el));

    if (pageNodes.length === 0) {
      showToast("error", "সিভি টেমপ্লেট প্রস্তুত নয়, অনুগ্রহ করে আবার চেষ্টা করুন।");
      return;
    }

    triggerAndroidInterstitialAd("download_cv_pdf");
    setIsGeneratingPdf(true);
    playClick();

    try {
      if (typeof document !== "undefined" && (document as any).fonts?.ready) {
        await (document as any).fonts.ready;
      }

      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas-pro"),
        import("jspdf"),
      ]);

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const pageWidthMm = 210;
      const pageHeightMm = 297;
      let pdfPageCount = 0;

      for (let idx = 0; idx < pageNodes.length; idx++) {
        const pageEl = pageNodes[idx];
        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          allowTaint: true,
          backgroundColor: "#ffffff",
          width: A4_WIDTH_PX,
          windowWidth: A4_WIDTH_PX,
          logging: false,
        });

        const pxPerMm = canvas.width / pageWidthMm;
        const singlePagePx = Math.floor(pageHeightMm * pxPerMm);

        if (canvas.height <= singlePagePx + 10) {
          const imgData = canvas.toDataURL("image/jpeg", 0.95);
          if (pdfPageCount > 0) pdf.addPage();
          pdf.addImage(imgData, "JPEG", 0, 0, pageWidthMm, pageHeightMm, undefined, "FAST");
          pdfPageCount++;
        } else {
          let yOffsetPx = 0;
          while (yOffsetPx < canvas.height - 8) {
            const sliceHeightPx = Math.min(singlePagePx, canvas.height - yOffsetPx);
            const sliceCanvas = document.createElement("canvas");
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = sliceHeightPx;
            const ctx = sliceCanvas.getContext("2d");
            if (ctx) {
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
              ctx.drawImage(
                canvas,
                0,
                yOffsetPx,
                canvas.width,
                sliceHeightPx,
                0,
                0,
                canvas.width,
                sliceHeightPx
              );
            }
            const imgData = sliceCanvas.toDataURL("image/jpeg", 0.95);
            const sliceHeightMm = sliceHeightPx / pxPerMm;
            if (pdfPageCount > 0) pdf.addPage();
            pdf.addImage(imgData, "JPEG", 0, 0, pageWidthMm, sliceHeightMm, undefined, "FAST");
            pdfPageCount++;
            yOffsetPx += sliceHeightPx;
          }
        }
      }

      const cleanBaseName = (cv.fullName || "JobMaster_CV")
        .trim()
        .replace(/[^\u0980-\u09FFa-zA-Z0-9\s_-]/g, "")
        .replace(/\s+/g, "_");
      const fileName = `${cleanBaseName || "Resume"}_CV.pdf`;

      const blob = pdf.output("blob");
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 3000);

      showToast("success", `✅ "${fileName}" (${pdfPageCount} পৃষ্ঠা) PDF আকারে ডাউনলোড হয়েছে!`);
    } catch (err) {
      console.error("PDF generation error:", err);
      showToast("error", "PDF তৈরি করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Pure-hex UI fragments shared by measurement container, live preview pages & PDF pages
  const accent = cv.accentColor || "#1E293B";
  const isModern = cv.template === "modern";



  return (
    <div className="space-y-3.5 text-left pb-8">
      {/* Status Toast */}
      {statusMessage && (
        <div
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-2xl shadow-xl text-xs font-black flex items-center gap-2 border animate-fade-in max-w-[92vw] ${
            statusMessage.type === "success"
              ? "bg-emerald-600 text-white border-emerald-500"
              : "bg-rose-600 text-white border-rose-500"
          }`}
        >
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[130] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-100 text-left">
            <h4 className="font-black text-base text-slate-900">
              সব তথ্য মুছে নতুন সিভি শুরু করবেন?
            </h4>
            <p className="text-xs font-medium text-slate-500 leading-relaxed">
              আপনার পূরণ করা সকল তথ্য ও আপলোড করা ছবি মুছে যাবে। আপনি চাইলে পরে আবার নতুন করে লিখতে পারবেন।
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setCv(EMPTY_CV_DATA(initialName, initialEmail));
                  if (typeof window !== "undefined") {
                    localStorage.removeItem(STORAGE_KEY);
                  }
                  setShowResetConfirm(false);
                  showToast("success", "নতুন সিভির জন্য ফর্ম রিসেট করা হয়েছে।");
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs cursor-pointer"
              >
                হ্যাঁ, রিসেট করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Action Header Bar */}
      <div className="bg-white border border-purple-100/90 rounded-3xl p-3 sm:p-4 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              playClick();
              setCv((prev) => ({
                ...SAMPLE_CV_DATA,
                photoDataUrl: prev.photoDataUrl,
                showPhoto: prev.showPhoto,
              }));
              showToast("success", "স্যাম্পল সিভি তথ্য লোড হয়েছে! এখন এডিট বা PDF ডাউনলোড করুন।");
            }}
            className="px-3 py-1.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/80 text-[11px] font-black transition-all active:scale-95 cursor-pointer"
          >
            ✨ স্যাম্পল দিয়ে দেখুন
          </button>

          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-rose-50 hover:text-rose-600 text-slate-600 text-[11px] font-black transition-all active:scale-95 cursor-pointer flex items-center gap-1"
            title="সব তথ্য রিসেট করুন"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>রিসেট</span>
          </button>
        </div>

        {/* Single-Row Mode Switcher (Edit / প্রিভিউ দেখুন) + Download Button */}
        <div className="flex items-center gap-1.5 pt-1.5 border-t border-slate-100 flex-nowrap">
          <div className="flex-1 min-w-0 flex items-center gap-1 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveMode("edit");
              }}
              className={`py-2 px-2.5 sm:px-3.5 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                activeMode === "edit"
                  ? "bg-white text-[#129AE8] shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5 shrink-0" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setActiveMode("preview");
              }}
              className={`flex-1 min-w-0 py-2 px-2 sm:px-3 rounded-xl text-[11px] sm:text-xs font-black flex items-center justify-center gap-1 transition-all cursor-pointer whitespace-nowrap ${
                activeMode === "preview"
                  ? "bg-white text-purple-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">প্রিভিউ দেখুন</span>
            </button>
          </div>

          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={handleDownloadPdf}
            className="py-2.5 px-3 sm:px-4 bg-[#129AE8] hover:bg-[#0E82C6] disabled:opacity-60 text-white rounded-2xl text-[11px] sm:text-xs font-black shadow-md shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
          >
            {isGeneratingPdf ? (
              <>
                <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin shrink-0" />
                <span>তৈরি হচ্ছে...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>Download</span>
              </>
            )}
          </button>
        </div>
      </div>


      <CvEditorForm
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        cv={cv}
        setCv={setCv}
        openSections={openSections}
        toggleSection={toggleSection}
        getSectionCardClass={getSectionCardClass}
        getSectionBtnClass={getSectionBtnClass}
        renderSectionChevron={renderSectionChevron}
        applyLanguageChange={applyLanguageChange}
        fileInputRef={fileInputRef}
        handlePhotoUpload={handlePhotoUpload}
        handleDownloadPdf={handleDownloadPdf}
        isGeneratingPdf={isGeneratingPdf}
        playClick={playClick}
      />

      <CvPreviewRenderer
        cv={cv}
        L={L}
        accent={accent}
        isModern={isModern}
        activeMode={activeMode}
        setActiveMode={setActiveMode}
        cvBlocks={cvBlocks}
        blockMap={blockMap}
        effectivePages={effectivePages}
        previewScale={previewScale}
        previewWrapperRef={previewWrapperRef}
        measureContainerRef={measureContainerRef}
        printPageRefs={printPageRefs}
        showDegreeCol={showDegreeCol}
        showSubjectCol={showSubjectCol}
        showInstCol={showInstCol}
        showBoardCol={showBoardCol}
        showResultCol={showResultCol}
        showYearCol={showYearCol}
        getColWidth={getColWidth}
      />
    </div>
  );
}
