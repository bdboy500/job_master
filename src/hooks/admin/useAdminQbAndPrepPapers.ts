"use client";

import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PrepSubjectItem, SubCategoryItem, getCachedQbSubjects, mergeSubSubjectAliases, saveQbSubjectsToDb } from "@/src/lib/courses_and_subjects";
import { QUIZ_QUESTIONS, Question } from "@/src/data";
import { ExamPaper, QB_MONTH_NAMES, QUESTION_BANK_SUBJECT, fetchExamPaperById, formatQuestionBankDisplayDate, isQuestionBankSubject, parseQuestionBankDateInfo, saveExamPaperToDb } from "@/src/lib/exams";
import { getSupabase } from "@/src/lib/supabase";
import { type AdminDashboardTab, getSubjectVariants, matchesSubject, normalizeQuestion } from "@/src/components/admin/admin_helpers";
import { QUESTIONS_SELECT_BASE, QUESTIONS_SELECT_FULL, isMissingMediaColumnError } from "@/src/lib/question_media";
import { filterAndRankQuestions } from "@/src/lib/search_normalizer";

export function useAdminQbAndPrepPapers(params: {
  SUB_SUBJECTS_MAP: Record<string, { id: string; name: string }[]>;
  examPapers: ExamPaper[];
  questionBankPapers: ExamPaper[];
  prepSubjectsList: PrepSubjectItem[];
  findAdminParentObject: (categoryType: "our_course" | "prep_hub", parentIdOrName: string) => any;
  getAdminSubOptions: (categoryType: "our_course" | "prep_hub", parentIdOrName: string) => { id: string; name: string }[];
  resolveAdminCourseId: (categoryType: "our_course" | "prep_hub", rawVal?: string) => string;
  resolveAdminSubOptionId: (categoryType: "our_course" | "prep_hub", parentIdOrName: string, rawSubVal?: string) => string;
  resolveFilterSubjectsForEdit: (targetPaper: ExamPaper, targetCategory: "our_course" | "prep_hub" | "weekly_model_test") => string[];
  scrollToAdminSection: (targetRef?: React.RefObject<HTMLDivElement | null>) => void;
  setActiveTab: React.Dispatch<React.SetStateAction<AdminDashboardTab>>;
  triggerNotification: (type: "success" | "error", message: string) => void;
  requestDeleteConfirmation: (config: {
    title: string;
    message: string;
    itemName?: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
  }) => void;
}) {
  const {
    SUB_SUBJECTS_MAP,
    examPapers,
    questionBankPapers,
    prepSubjectsList,
    findAdminParentObject,
    getAdminSubOptions,
    resolveAdminCourseId,
    resolveAdminSubOptionId,
    resolveFilterSubjectsForEdit,
    scrollToAdminSection,
    setActiveTab,
    triggerNotification,
    requestDeleteConfirmation,
  } = params;

  // Standalone Question Bank Subjects Management State
  const [qbSubjectsList, setQbSubjectsList] = useState<SubCategoryItem[]>(getCachedQbSubjects());
  const [qbEditingSubId, setQbEditingSubId] = useState<string | null>(null);


  const [paperPrepSubjectId, setPaperPrepSubjectId] = useState<string>(() => {
    return prepSubjectsList[0]?.id || prepSubjectsList[0]?.name || "prep-bangla";
  });
  const [paperPrepSubSubject, setPaperPrepSubSubject] = useState<string>(() => {
    const firstId = prepSubjectsList[0]?.id || prepSubjectsList[0]?.name || "prep-bangla";
    const list = SUB_SUBJECTS_MAP[firstId] || SUB_SUBJECTS_MAP["Bangla"] || SUB_SUBJECTS_MAP["bangla"] || [];
    return list.length > 0 ? list[0].id : "";
  });

  const qbBuilderRef = useRef<HTMLDivElement | null>(null);
  const prepBuilderRef = useRef<HTMLDivElement | null>(null);

  // ==========================================
  // DEDICATED QUESTION BANK (প্রশ্ন ব্যাংক) STATE
  // ==========================================
  const [qbEditingPaperId, setQbEditingPaperId] = useState<string | null>(null);
  const [qbTitle, setQbTitle] = useState<string>("");
  const [qbSubSubject, setQbSubSubject] = useState<string>("");
  const [qbYear, setQbYear] = useState<number>(() => new Date().getFullYear());
  const [qbMonth, setQbMonth] = useState<string>("January");
  const [qbDurationMinutes, setQbDurationMinutes] = useState<number>(60);
  const [qbTopic, setQbTopic] = useState<string>("");
  const [qbQuestions, setQbQuestions] = useState<Question[]>([]);
  const [qbTargetCount, setQbTargetCount] = useState<number>(100);
  const [qbSearchQuery, setQbSearchQuery] = useState<string>("");
  const [qbSearchSubjects, setQbSearchSubjects] = useState<string[]>(["All"]);
  const [qbAvailableQuestions, setQbAvailableQuestions] = useState<Question[]>([]);
  const [qbLoadingQuestions, setQbLoadingQuestions] = useState<boolean>(false);
  const [qbHasFetched, setQbHasFetched] = useState<boolean>(false);
  const [qbBulkJsonOpen, setQbBulkJsonOpen] = useState<boolean>(false);
  const [qbBulkJsonText, setQbBulkJsonText] = useState<string>("");
  const [qbNewSubName, setQbNewSubName] = useState<string>("");
  const [qbNewSubDesc, setQbNewSubDesc] = useState<string>("");
  const [qbFilterSub, setQbFilterSub] = useState<string>("all");
  const [qbSearchPaper, setQbSearchPaper] = useState<string>("");
  const [qbDisplayLimit, setQbDisplayLimit] = useState<number>(20);
  const [qbSavingPaper, setQbSavingPaper] = useState<boolean>(false);
  const [qbSyncing, setQbSyncing] = useState<boolean>(false);

  // ==========================================
  // DEDICATED PREPARATION HUB PAPERS STATE
  // ==========================================
  const [prepPaperEditingId, setPrepPaperEditingId] = useState<string | null>(null);
  const [prepPaperTitle, setPrepPaperTitle] = useState<string>("");
  const [prepPaperTopic, setPrepPaperTopic] = useState<string>("");
  const [prepPaperQuestions, setPrepPaperQuestions] = useState<Question[]>([]);
  const [prepPaperTargetCount, setPrepPaperTargetCount] = useState<number>(20);
  const [prepPaperSearchQuery, setPrepPaperSearchQuery] = useState<string>("");
  const [prepPaperSearchSubjects, setPrepPaperSearchSubjects] = useState<string[]>([]);
  const [prepPaperAvailableQuestions, setPrepPaperAvailableQuestions] = useState<Question[]>([]);
  const [prepPaperLoadingQuestions, setPrepPaperLoadingQuestions] = useState<boolean>(false);
  const [prepPaperHasFetched, setPrepPaperHasFetched] = useState<boolean>(false);
  const [prepPaperBulkJsonOpen, setPrepPaperBulkJsonOpen] = useState<boolean>(false);
  const [prepPaperBulkJsonText, setPrepPaperBulkJsonText] = useState<string>("");
  const [prepPaperSaving, setPrepPaperSaving] = useState<boolean>(false);
  const [prepPaperSyncing, setPrepPaperSyncing] = useState<boolean>(false);
  const [prepPaperFilterSubject, setPrepPaperFilterSubject] = useState<string>("all");
  const [prepPaperFilterSub, setPrepPaperFilterSub] = useState<string>("all");
  const [prepPaperSearchText, setPrepPaperSearchText] = useState<string>("");
  const [prepPaperDisplayLimit, setPrepPaperDisplayLimit] = useState<number>(20);


  const qbSubSubjectsList = useMemo(() => {
    return [...qbSubjectsList].sort((a, b) => (a.serial || 999) - (b.serial || 999));
  }, [qbSubjectsList]);

  useEffect(() => {
    if (!qbSubSubject && qbSubSubjectsList.length > 0) {
      setQbSubSubject(qbSubSubjectsList[0].name);
    }
  }, [qbSubSubjectsList, qbSubSubject]);

  const resetQbForm = () => {
    setQbEditingPaperId(null);
    setQbTitle("");
    setQbSubSubject(qbSubSubjectsList[0]?.name || "");
    setQbYear(new Date().getFullYear());
    setQbMonth("January");
    setQbDurationMinutes(60);
    setQbTopic("");
    setQbQuestions([]);
    setQbSearchSubjects(["All"]);
    setQbBulkJsonText("");
    setQbBulkJsonOpen(false);
  };

  const handleEditQbSubSubject = (sub: SubCategoryItem) => {
    setQbEditingSubId(sub.id);
    setQbNewSubName(sub.name);
    setQbNewSubDesc(sub.sub || "");
  };

  const handleCancelEditQbSubSubject = () => {
    setQbEditingSubId(null);
    setQbNewSubName("");
    setQbNewSubDesc("");
  };

  const handleAddQbSubSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = qbNewSubName.trim();
    const cleanDesc = qbNewSubDesc.trim();
    if (!cleanName) {
      triggerNotification("error", "সাবজেক্টের নাম লিখুন (যেমন: বিসিএস প্রশ্নব্যাংক / প্রাইমারি প্রশ্নব্যাংক)।");
      return;
    }

    const currentSubs = [...qbSubSubjectsList];

    if (qbEditingSubId) {
      const targetIdx = currentSubs.findIndex((s) => s.id === qbEditingSubId);
      if (targetIdx < 0) {
        setQbEditingSubId(null);
        return;
      }

      const duplicate = currentSubs.some(
        (s) => s.id !== qbEditingSubId && s.name?.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (duplicate) {
        triggerNotification("error", `"${cleanName}" সাবজেক্টটি ইতিমধ্যেই যুক্ত আছে।`);
        return;
      }

      const oldName = currentSubs[targetIdx].name;
      const mergedQbAliases = mergeSubSubjectAliases(
        currentSubs[targetIdx].aliases,
        oldName,
        cleanName
      );
      const updatedList = currentSubs.map((s, idx) =>
        idx === targetIdx
          ? {
              ...s,
              name: cleanName,
              sub: cleanDesc,
              ...(mergedQbAliases.length > 0 ? { aliases: mergedQbAliases } : {}),
            }
          : s
      );

      setQbSubjectsList(updatedList);
      await saveQbSubjectsToDb(updatedList);

      // Keep existing Question Bank papers linked if subject was renamed
      if (oldName && oldName.trim().toLowerCase() !== cleanName.toLowerCase()) {
        const affectedPapers = questionBankPapers.filter(
          (p) => (p.subSubject || "").trim().toLowerCase() === oldName.trim().toLowerCase()
        );
        for (const p of affectedPapers) {
          const full = (!p.questions || p.questions.length === 0) ? await fetchExamPaperById(p.id) : p;
          const sourcePaper = full || p;
          await saveExamPaperToDb({
            ...sourcePaper,
            subSubject: cleanName,
            subject: cleanName,
          });
        }
        if (qbSubSubject.trim().toLowerCase() === oldName.trim().toLowerCase()) {
          setQbSubSubject(cleanName);
        }
        if (qbFilterSub.trim().toLowerCase() === oldName.trim().toLowerCase()) {
          setQbFilterSub(cleanName);
        }
      }

      setQbEditingSubId(null);
      setQbNewSubName("");
      setQbNewSubDesc("");
      triggerNotification("success", `"${cleanName}" সাবজেক্টটি সফলভাবে আপডেট হয়েছে!`);
      return;
    }

    if (currentSubs.some((s) => s.name?.trim().toLowerCase() === cleanName.toLowerCase())) {
      triggerNotification("error", `"${cleanName}" সাবজেক্টটি ইতিমধ্যেই যুক্ত আছে।`);
      return;
    }

    const newSub: SubCategoryItem = {
      id: `qb_sub_${Date.now()}`,
      name: cleanName,
      sub: cleanDesc,
      serial: currentSubs.length + 1,
      subCategories2: []
    };

    const updatedList = [...currentSubs, newSub].map((s, idx) => ({ ...s, serial: idx + 1 }));
    setQbSubjectsList(updatedList);
    await saveQbSubjectsToDb(updatedList);
    setQbSubSubject(cleanName);
    setQbNewSubName("");
    setQbNewSubDesc("");
    triggerNotification("success", `"${cleanName}" প্রশ্ন ব্যাংকের সাবজেক্ট হিসেবে যুক্ত হয়েছে!`);
  };

  const handleMoveQbSubjectSerial = async (index: number, direction: "up" | "down") => {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= qbSubSubjectsList.length) return;

    const newList = [...qbSubSubjectsList];
    const temp = newList[index];
    newList[index] = newList[targetIdx];
    newList[targetIdx] = temp;

    const reindexed = newList.map((s, i) => ({ ...s, serial: i + 1 }));
    setQbSubjectsList(reindexed);
    await saveQbSubjectsToDb(reindexed);
    triggerNotification("success", "প্রশ্ন ব্যাংকের সাবজেক্ট সিরিয়াল আপডেট হয়েছে!");
  };

  const handleDeleteQbSubSubject = (subIdOrName: string, displayName?: string) => {
    const label = displayName || subIdOrName;
    requestDeleteConfirmation({
      title: "প্রশ্ন ব্যাংকের সাবজেক্ট ডিলেট",
      itemName: label,
      message: `আপনি কি নিশ্চিত যে "${label}" সাবজেক্টটি প্রশ্ন ব্যাংক থেকে স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        const updatedSubs = qbSubSubjectsList
          .filter((s) => s.id !== subIdOrName && s.name !== subIdOrName)
          .map((s, idx) => ({ ...s, serial: idx + 1 }));

        setQbSubjectsList(updatedSubs);
        await saveQbSubjectsToDb(updatedSubs);
        if (qbEditingSubId === subIdOrName) {
          handleCancelEditQbSubSubject();
        }
        if (qbSubSubject === subIdOrName || qbSubSubject === displayName) {
          setQbSubSubject(updatedSubs[0]?.name || "");
        }
        if (qbFilterSub === displayName || qbFilterSub === subIdOrName) {
          setQbFilterSub("all");
        }
        triggerNotification("success", "সাবজেক্ট ডিলিট করা হয়েছে।");
      },
    });
  };

  // Load MCQs across ALL subjects (including আউটডেটেড) for Question Bank papers
  const loadQbQuestionsFromDb = async (
    overrideQuery?: string,
    _overrideForceRefresh: boolean = false,
    overrideCount?: number,
    overrideSubjects?: string[]
  ): Promise<Question[]> => {
    const targetQuery = overrideQuery !== undefined ? overrideQuery : qbSearchQuery;
    const targetCount = overrideCount !== undefined ? overrideCount : qbTargetCount;
    const targetSubjects = overrideSubjects !== undefined ? overrideSubjects : qbSearchSubjects;
    const cleanQuery = targetQuery.trim();
    const isAllSubjects = !targetSubjects || targetSubjects.length === 0 || targetSubjects.includes("All");

    setQbLoadingQuestions(true);
    let fetchedList: Question[] = [];

    try {
      const supabase = getSupabase();
      if (supabase) {
        const buildQbQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(2000);

          if (!isAllSubjects) {
            const allVariants: string[] = [];
            targetSubjects.forEach((s) => {
              allVariants.push(...getSubjectVariants(s));
            });
            if (allVariants.length > 0) {
              query = query.in("subjectName", Array.from(new Set(allVariants)));
            }
          }
          return query;
        };

        let { data, error } = await buildQbQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildQbQuery(QUESTIONS_SELECT_BASE));
        }

        if (!error && Array.isArray(data) && data.length > 0) {
          fetchedList = data.map((q) => normalizeQuestion(q));
        }
      }
    } catch (err) {
      console.warn("Could not load Question Bank MCQs from Supabase:", err);
    }

    const combinedMap = new Map<string, Question>();
    fetchedList.forEach((q) => {
      const key = (q.question || q.questionText || "").trim();
      if (key && !combinedMap.has(key)) {
        combinedMap.set(key, q);
      }
    });

    if (typeof window !== "undefined") {
      try {
        const cachedMock = localStorage.getItem("job_master_admin_questions");
        if (cachedMock) {
          const parsed = JSON.parse(cachedMock);
          if (Array.isArray(parsed)) {
            parsed.forEach((raw: unknown) => {
              const q = normalizeQuestion(raw);
              const key = (q.question || q.questionText || "").trim();
              if (key && !combinedMap.has(key)) {
                combinedMap.set(key, q);
              }
            });
          }
        }
      } catch {}
    }

    QUIZ_QUESTIONS.forEach((raw) => {
      const q = normalizeQuestion(raw);
      const key = (q.question || q.questionText || "").trim();
      if (key && !combinedMap.has(key)) {
        combinedMap.set(key, q);
      }
    });

    let pool = Array.from(combinedMap.values());
    if (!isAllSubjects) {
      pool = pool.filter((q) => matchesSubject(q.subject || q.subjectName || "", targetSubjects));
    }
    if (cleanQuery.length > 0) {
      pool = filterAndRankQuestions(pool, cleanQuery);
    }

    const displaySlice = pool.slice(0, targetCount);

    setQbAvailableQuestions(displaySlice);
    setQbHasFetched(true);
    setQbLoadingQuestions(false);
    return pool;
  };

  const toggleQbSearchSubject = (sub: string) => {
    let next: string[] = [];
    if (sub === "All") {
      next = ["All"];
    } else {
      const prev = qbSearchSubjects.filter((s) => s !== "All");
      if (prev.includes(sub)) {
        next = prev.filter((s) => s !== sub);
      } else {
        next = [...prev, sub];
      }
      if (next.length === 0) {
        next = ["All"];
      }
    }
    setQbSearchSubjects(next);
    loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, next);
  };

  useEffect(() => {
    if (!qbHasFetched && !qbSearchQuery.trim()) return;
    const timer = setTimeout(() => {
      loadQbQuestionsFromDb(qbSearchQuery, true, qbTargetCount, qbSearchSubjects);
    }, 350);
    return () => clearTimeout(timer);
  }, [qbSearchQuery]);

  const handleAddQuestionToQbPaper = (q: Question) => {
    const normQ = normalizeQuestion(q);
    if (qbQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question)) {
      triggerNotification("error", "এই প্রশ্নটি ইতিমধ্যেই সিলেক্ট করা হয়েছে।");
      return;
    }
    setQbQuestions((prev) => [...prev, normQ]);
  };

  const handleQbSelectAllAvailable = () => {
    if (qbAvailableQuestions.length === 0) {
      triggerNotification("error", "যোগ করার জন্য কোনো প্রশ্ন লোড করা নেই! প্রথমে '🔍 প্রশ্ন লোড করুন' ক্লিক করুন।");
      return;
    }
    const unadded = qbAvailableQuestions.filter((q) => {
      const normQ = normalizeQuestion(q);
      return !qbQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question);
    });
    if (unadded.length === 0) {
      triggerNotification("error", "প্রদর্শিত সবকয়টি প্রশ্ন ইতিমধ্যেই যুক্ত আছে।");
      return;
    }
    setQbQuestions((prev) => [...prev, ...unadded.map(normalizeQuestion)]);
    triggerNotification("success", `${unadded.length} টি প্রশ্ন এক ক্লিকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
  };

  const handleQbAutoFillQuestions = async () => {
    const needed = qbTargetCount - qbQuestions.length;
    if (needed <= 0) {
      triggerNotification("error", `প্রশ্নপত্র ইতিমধ্যেই ${qbQuestions.length} টি প্রশ্নে পূর্ণ!`);
      return;
    }
    const pool = await loadQbQuestionsFromDb(qbSearchQuery, true, Math.max(qbTargetCount, 500), qbSearchSubjects);
    const candidates = pool.filter(
      (q) => !qbQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText))
    );
    if (candidates.length === 0) {
      triggerNotification("error", "সিলেক্টেড সাবজেক্টে নতুন কোনো প্রশ্ন পাওয়া যায়নি।");
      return;
    }
    const shuffled = [...candidates].sort(() => 0.5 - Math.random()).slice(0, needed);
    setQbQuestions((prev) => [...prev, ...shuffled]);
    triggerNotification("success", `${shuffled.length} টি প্রশ্ন স্বয়ংক্রিয়ভাবে প্রশ্নপত্রে যোগ করা হয়েছে!`);
  };

  const handleQbBulkJsonImport = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      triggerNotification("error", "দয়া করে প্রশ্নগুলোর JSON ডাটা পেস্ট করুন অথবা JSON ফাইল আপলোড করুন।");
      return;
    }
    try {
      const parsed = JSON.parse(trimmed);
      const rawArray = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.questions)
        ? parsed.questions
        : null;
      if (!rawArray || rawArray.length === 0) {
        triggerNotification("error", "সঠিক JSON অ্যারে পাওয়া যায়নি। কমপক্ষে ১টি প্রশ্ন থাকতে হবে।");
        return;
      }
      const imported: Question[] = [];
      for (const item of rawArray) {
        if (!item || typeof item !== "object") continue;
        const norm = normalizeQuestion(item);
        if (!norm.subject || norm.subject === "General") {
          norm.subject = QUESTION_BANK_SUBJECT;
          norm.subjectName = QUESTION_BANK_SUBJECT;
        }
        if (!norm.question && !norm.questionText) continue;
        if (!Array.isArray(norm.options) || norm.options.length < 2) continue;
        const alreadyInPaper = qbQuestions.some(
          (pq) => (pq.question || pq.questionText) === norm.question
        );
        const alreadyInImport = imported.some(
          (iq) => (iq.question || iq.questionText) === norm.question
        );
        if (!alreadyInPaper && !alreadyInImport) {
          imported.push(norm);
        }
      }
      if (imported.length === 0) {
        triggerNotification("error", "কোনো নতুন বৈধ প্রশ্ন পাওয়া যায়নি (সবগুলো হয়তো ডুপ্লিকেট বা ফরম্যাট ভুল)।");
        return;
      }
      setQbQuestions((prev) => [...prev, ...imported]);
      setQbBulkJsonText("");
      setQbBulkJsonOpen(false);
      triggerNotification("success", `✅ ${imported.length} টি প্রশ্ন JSON থেকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
    } catch {
      triggerNotification("error", "JSON ফরম্যাট সঠিক নয়! কমা, ব্র্যাকেট ও কোটেশন চেক করুন।");
    }
  };

  const handleSaveQbPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qbTitle.trim()) {
      triggerNotification("error", "দয়া করে প্রশ্নপত্রের শিরোনাম লিখুন (যেমন: ৫০ তম বিসিএস প্রিলিমিনারি টেস্ট)।");
      return;
    }
    if (qbSubSubjectsList.length > 0 && !qbSubSubject.trim()) {
      triggerNotification("error", "দয়া করে একটি সাব-সাবজেক্ট সিলেক্ট করুন।");
      return;
    }
    if (qbQuestions.length === 0) {
      triggerNotification("error", "দয়া করে অন্তত ১টি প্রশ্ন প্রশ্নপত্রে যোগ করুন।");
      return;
    }
    const cleanYear = Number(qbYear) || new Date().getFullYear();
    const cleanDurationMins = Math.max(1, Number(qbDurationMinutes) || 60);
    const normalizedQs = qbQuestions.map((q) => normalizeQuestion(q));
    const totalSeconds = cleanDurationMins * 60;
    const perQuestionSecs = Math.max(1, Math.round(totalSeconds / normalizedQs.length));

    const monthIndex = qbMonth ? QB_MONTH_NAMES.findIndex((m) => m === qbMonth) + 1 : 0;
    const monthStr = String(monthIndex > 0 ? monthIndex : 1).padStart(2, "0");
    const displayDate = formatQuestionBankDisplayDate(cleanYear, qbMonth || undefined);
    const existingOriginal = qbEditingPaperId
      ? examPapers.find((p) => p.id === qbEditingPaperId)
      : undefined;

    const qbPaper: ExamPaper = {
      id: qbEditingPaperId || `qb-${Date.now()}`,
      title: qbTitle.trim(),
      course: "question_bank",
      subSubject: qbSubSubject.trim(),
      categoryType: "question_bank",
      examType: "model_test",
      subject: qbSubSubject.trim() || "প্রশ্ন ব্যাংক",
      questionCount: normalizedQs.length,
      timePerQuestionSeconds: perQuestionSecs,
      totalDurationSeconds: totalSeconds,
      totalMarks: normalizedQs.length,
      topic: qbTopic.trim(),
      examDate: displayDate,
      startDateTime: `${cleanYear}-${monthStr}-01T00:00`,
      endDateTime: "2099-12-31T23:59",
      status: "Live",
      questions: normalizedQs,
      createdAt: existingOriginal?.createdAt || new Date().toISOString()
    };

    setQbSavingPaper(true);
    const ok = await saveExamPaperToDb(qbPaper);
    setQbSavingPaper(false);

    if (ok) {
      triggerNotification(
        "success",
        qbEditingPaperId
          ? "প্রশ্ন ব্যাংকের প্রশ্নপত্র সফলভাবে আপডেট করা হয়েছে!"
          : "প্রশ্ন ব্যাংকে নতুন প্রশ্নপত্র সফলভাবে যুক্ত করা হয়েছে!"
      );
      resetQbForm();
    } else {
      triggerNotification("error", "লোকাল সেভ হয়েছে, কিন্তু সার্ভারে সেভ করতে সমস্যা হয়েছে।");
    }
  };

  const handleEditQbPaper = async (paper: ExamPaper) => {
    setQbEditingPaperId(paper.id);
    setQbTitle(paper.title);
    setQbSubSubject(paper.subSubject || qbSubSubjectsList[0]?.name || "");
    const dateInfo = parseQuestionBankDateInfo(paper);
    setQbYear(dateInfo.year || new Date().getFullYear());
    setQbMonth(dateInfo.month >= 1 && dateInfo.month <= 12 ? QB_MONTH_NAMES[dateInfo.month - 1] : "");
    const mins = Math.max(1, Math.round((paper.totalDurationSeconds || (paper.questionCount || 10) * 36) / 60));
    setQbDurationMinutes(mins);
    setQbTopic(paper.topic || "");
    setActiveTab("question_bank");

    scrollToAdminSection(qbBuilderRef);

    if (Array.isArray(paper.questions) && paper.questions.length > 0) {
      setQbQuestions(paper.questions.map((q) => normalizeQuestion(q)));
      setQbTargetCount(Math.max(paper.questions.length, 50));
    } else {
      setQbLoadingQuestions(true);
      setQbQuestions([]);
      try {
        const fullPaper = await fetchExamPaperById(paper.id, true);
        if (fullPaper && Array.isArray(fullPaper.questions)) {
          setQbQuestions(fullPaper.questions.map((q) => normalizeQuestion(q)));
          setQbTargetCount(Math.max(fullPaper.questions.length, 50));
        }
      } catch (err) {
        console.error("Failed loading QB paper questions for edit:", err);
      } finally {
        setQbLoadingQuestions(false);
      }
    }
  };

  // ==========================================
  // DEDICATED PREPARATION HUB PAPER HANDLERS
  // ==========================================
  useEffect(() => {
    const resolvedPrep = resolveAdminCourseId("prep_hub", paperPrepSubjectId);
    if (resolvedPrep !== paperPrepSubjectId) {
      setPaperPrepSubjectId(resolvedPrep);
    }
    const opts = getAdminSubOptions("prep_hub", resolvedPrep);
    if (opts.length > 0 && !opts.some((o) => o.id === paperPrepSubSubject)) {
      setPaperPrepSubSubject(resolveAdminSubOptionId("prep_hub", resolvedPrep, paperPrepSubSubject));
    } else if (opts.length === 0 && paperPrepSubSubject !== "") {
      setPaperPrepSubSubject("");
    }
  }, [prepSubjectsList]);

  const resetPrepPaperForm = () => {
    setPrepPaperEditingId(null);
    setPrepPaperTitle("");
    setPrepPaperTopic("");
    const defaultPrepId = resolveAdminCourseId("prep_hub", paperPrepSubjectId || prepSubjectsList[0]?.id || "");
    setPaperPrepSubjectId(defaultPrepId);
    setPaperPrepSubSubject(resolveAdminSubOptionId("prep_hub", defaultPrepId, ""));
    setPrepPaperQuestions([]);
    setPrepPaperTargetCount(20);
    setPrepPaperSearchQuery("");
    setPrepPaperSearchSubjects([]);
    setPrepPaperAvailableQuestions([]);
    setPrepPaperHasFetched(false);
    setPrepPaperBulkJsonText("");
    setPrepPaperBulkJsonOpen(false);
  };

  const loadPrepPaperQuestionsFromDb = async (
    overrideSubjects?: string[],
    overrideQuery?: string,
    overrideCount?: number
  ): Promise<Question[]> => {
    const targetSubjects = overrideSubjects !== undefined ? overrideSubjects : prepPaperSearchSubjects;
    const targetQuery = overrideQuery !== undefined ? overrideQuery : prepPaperSearchQuery;
    const targetCount = overrideCount !== undefined ? overrideCount : prepPaperTargetCount;
    const cleanQuery = targetQuery.trim();
    const isAllSubjects = !targetSubjects || targetSubjects.length === 0 || targetSubjects.includes("All");

    setPrepPaperLoadingQuestions(true);
    let fetchedList: Question[] = [];

    try {
      const supabase = getSupabase();
      if (supabase) {
        const buildQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(1500);

          if (!isAllSubjects) {
            const allVariants: string[] = [];
            targetSubjects.forEach((s) => {
              if (!isQuestionBankSubject(s)) {
                allVariants.push(...getSubjectVariants(s));
              }
            });
            if (allVariants.length > 0) {
              query = query.in("subjectName", Array.from(new Set(allVariants)));
            }
          } else {
            query = query
              .not("subjectName", "ilike", "%আউটডেটেড%")
              .not("subjectName", "ilike", "%outdated%")
              .not("subjectName", "ilike", "%question bank%")
              .not("subjectName", "ilike", "%question_bank%")
              .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
              .not("subjectName", "ilike", "%প্রশ্নব্যাংক%");
          }
          return query;
        };

        let { data, error } = await buildQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildQuery(QUESTIONS_SELECT_BASE));
        }
        if (!error && Array.isArray(data) && data.length > 0) {
          fetchedList = data.map((q) => normalizeQuestion(q));
        }
      }
    } catch (err) {
      console.warn("Could not load Prep Hub MCQs from Supabase:", err);
    }

    const combinedMap = new Map<string, Question>();
    fetchedList.forEach((q) => {
      const norm = normalizeQuestion(q);
      const key = String(norm.id || norm.question);
      if (key) combinedMap.set(key, norm);
    });
    QUIZ_QUESTIONS.forEach((raw) => {
      const norm = normalizeQuestion(raw);
      const key = String(norm.id || norm.question);
      if (key && !combinedMap.has(key)) combinedMap.set(key, norm);
    });

    let merged = Array.from(combinedMap.values()).filter(
      (q) => !isQuestionBankSubject(q.subject || q.subjectName) && (q.subject || q.subjectName) !== "BCS Health Question"
    );

    if (!isAllSubjects) {
      merged = merged.filter((q) => matchesSubject(q.subject || q.subjectName || "", targetSubjects));
    }
    if (cleanQuery.length > 0) {
      merged = filterAndRankQuestions(merged, cleanQuery);
    }

    const displayList =
      cleanQuery.length > 0
        ? merged.slice(0, targetCount)
        : [...merged].sort(() => 0.5 - Math.random()).slice(0, targetCount);

    setPrepPaperAvailableQuestions(displayList);
    setPrepPaperHasFetched(true);
    setPrepPaperLoadingQuestions(false);
    return merged;
  };

  const togglePrepPaperSearchSubject = (sub: string) => {
    let next: string[] = [];
    if (sub === "All") {
      next = ["All"];
    } else {
      const prev = prepPaperSearchSubjects.filter((s) => s !== "All");
      next = prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub];
    }
    setPrepPaperSearchSubjects(next);
    loadPrepPaperQuestionsFromDb(next, prepPaperSearchQuery, prepPaperTargetCount);
  };

  useEffect(() => {
    if (!prepPaperHasFetched && !prepPaperSearchQuery.trim()) return;
    const timer = setTimeout(() => {
      loadPrepPaperQuestionsFromDb(prepPaperSearchSubjects, prepPaperSearchQuery, prepPaperTargetCount);
    }, 350);
    return () => clearTimeout(timer);
  }, [prepPaperSearchQuery]);

  const handleAddQuestionToPrepPaper = (q: Question) => {
    const normQ = normalizeQuestion(q);
    if (prepPaperQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question)) {
      triggerNotification("error", "এই প্রশ্নটি ইতিমধ্যেই সিলেক্ট করা হয়েছে।");
      return;
    }
    setPrepPaperQuestions((prev) => [...prev, normQ]);
  };

  const handlePrepPaperSelectAllAvailable = () => {
    if (prepPaperAvailableQuestions.length === 0) {
      triggerNotification("error", "যোগ করার জন্য কোনো প্রশ্ন লোড করা নেই! প্রথমে '🔍 প্রশ্ন লোড করুন' ক্লিক করুন।");
      return;
    }
    const unadded = prepPaperAvailableQuestions.filter((q) => {
      const normQ = normalizeQuestion(q);
      return !prepPaperQuestions.some((item) => item.id === normQ.id || (item.question || item.questionText) === normQ.question);
    });
    if (unadded.length === 0) {
      triggerNotification("error", "প্রদর্শিত সবকয়টি প্রশ্ন ইতিমধ্যেই যুক্ত আছে।");
      return;
    }
    setPrepPaperQuestions((prev) => [...prev, ...unadded.map(normalizeQuestion)]);
    triggerNotification("success", `${unadded.length} টি প্রশ্ন এক ক্লিকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
  };

  const handlePrepPaperAutoFill = async () => {
    const needed = prepPaperTargetCount - prepPaperQuestions.length;
    if (needed <= 0) {
      triggerNotification("error", `প্রশ্নপত্র ইতিমধ্যেই ${prepPaperQuestions.length} টি প্রশ্নে পূর্ণ!`);
      return;
    }
    const pool = await loadPrepPaperQuestionsFromDb(
      prepPaperSearchSubjects,
      prepPaperSearchQuery,
      Math.max(prepPaperTargetCount, 300)
    );
    const candidates = pool.filter(
      (q) => !prepPaperQuestions.some((pq) => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText))
    );
    if (candidates.length === 0) {
      triggerNotification("error", "সিলেক্টেড সাবজেক্টে নতুন কোনো প্রশ্ন পাওয়া যায়নি।");
      return;
    }
    const shuffled = [...candidates].sort(() => 0.5 - Math.random()).slice(0, needed);
    setPrepPaperQuestions((prev) => [...prev, ...shuffled]);
    triggerNotification("success", `${shuffled.length} টি প্রশ্ন স্বয়ংক্রিয়ভাবে প্রশ্নপত্রে যোগ করা হয়েছে!`);
  };

  const handlePrepPaperBulkJsonImport = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      triggerNotification("error", "দয়া করে প্রশ্নগুলোর JSON ডাটা পেস্ট করুন অথবা JSON ফাইল আপলোড করুন।");
      return;
    }
    try {
      const parsed = JSON.parse(trimmed);
      const rawArray = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.questions)
        ? parsed.questions
        : null;
      if (!rawArray || rawArray.length === 0) {
        triggerNotification("error", "সঠিক JSON অ্যারে পাওয়া যায়নি। কমপক্ষে ১টি প্রশ্ন থাকতে হবে।");
        return;
      }
      const imported: Question[] = [];
      for (const item of rawArray) {
        if (!item || typeof item !== "object") continue;
        const norm = normalizeQuestion(item);
        if (!norm.question && !norm.questionText) continue;
        if (!Array.isArray(norm.options) || norm.options.length < 2) continue;
        const alreadyInPaper = prepPaperQuestions.some(
          (pq) => (pq.question || pq.questionText) === norm.question
        );
        const alreadyInImport = imported.some(
          (iq) => (iq.question || iq.questionText) === norm.question
        );
        if (!alreadyInPaper && !alreadyInImport) {
          imported.push(norm);
        }
      }
      if (imported.length === 0) {
        triggerNotification("error", "কোনো নতুন বৈধ প্রশ্ন পাওয়া যায়নি (সবগুলো হয়তো ডুপ্লিকেট বা ফরম্যাট ভুল)।");
        return;
      }
      setPrepPaperQuestions((prev) => [...prev, ...imported]);
      setPrepPaperBulkJsonText("");
      setPrepPaperBulkJsonOpen(false);
      triggerNotification("success", `✅ ${imported.length} টি প্রশ্ন JSON থেকে প্রশ্নপত্রে যুক্ত হয়েছে!`);
    } catch {
      triggerNotification("error", "JSON ফরম্যাট সঠিক নয়! কমা, ব্র্যাকেট ও কোটেশন চেক করুন।");
    }
  };

  const handleSavePrepPaper = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prepPaperTitle.trim()) {
      triggerNotification("error", "দয়া করে প্রশ্নপত্রের শিরোনাম লিখুন।");
      return;
    }
    if (prepPaperQuestions.length === 0) {
      triggerNotification("error", "দয়া করে অন্তত ১টি প্রশ্ন প্রশ্নপত্রে যোগ করুন।");
      return;
    }

    const targetCourse = resolveAdminCourseId("prep_hub", paperPrepSubjectId);
    const availableSubs = getAdminSubOptions("prep_hub", targetCourse);
    let targetSubSubject = paperPrepSubSubject;

    if (availableSubs.length > 0) {
      if (!targetSubSubject || targetSubSubject === "none" || targetSubSubject === "all" || targetSubSubject === "All Subjects" || targetSubSubject.trim() === "") {
        triggerNotification("error", "এই বিষয়ের সাব-সাবজেক্ট রয়েছে। দয়া করে সাব-ক্যাটাগরি সিলেক্ট করুন।");
        return;
      }
    } else {
      targetSubSubject = "";
    }

    const cleanSubSubject =
      targetSubSubject && targetSubSubject !== "all" && targetSubSubject !== "none" && targetSubSubject !== "All Subjects"
        ? targetSubSubject.trim()
        : "";
    const matchedParent = findAdminParentObject("prep_hub", targetCourse);
    const resolvedParentName = matchedParent ? (matchedParent.bnName || matchedParent.name) : targetCourse;

    const normalizedQs = prepPaperQuestions.map((q) => normalizeQuestion(q));
    const totalSeconds = normalizedQs.length * 36;
    const existingOriginal = prepPaperEditingId
      ? examPapers.find((p) => p.id === prepPaperEditingId)
      : undefined;
    const nowIso = new Date().toISOString();

    const prepPaper: ExamPaper = {
      id: prepPaperEditingId || `prep-paper-${Date.now()}`,
      title: prepPaperTitle.trim(),
      course: targetCourse,
      subSubject: cleanSubSubject,
      categoryType: "prep_hub",
      examType: "subject",
      subject: cleanSubSubject || resolvedParentName || "",
      questionCount: normalizedQs.length,
      timePerQuestionSeconds: 36,
      totalDurationSeconds: totalSeconds,
      totalMarks: normalizedQs.length,
      topic: prepPaperTopic.trim(),
      examDate: "",
      startDateTime: undefined,
      endDateTime: undefined,
      status: "Live",
      questions: normalizedQs,
      filterSubjects: prepPaperSearchSubjects.filter((s) => s && s !== "All"),
      createdAt: existingOriginal?.createdAt || nowIso,
      updatedAt: nowIso
    };

    setPrepPaperSaving(true);
    const ok = await saveExamPaperToDb(prepPaper);
    setPrepPaperSaving(false);

    if (ok) {
      triggerNotification(
        "success",
        prepPaperEditingId
          ? "প্রিপারেশন হাবের প্রশ্নপত্র সফলভাবে আপডেট করা হয়েছে!"
          : "প্রিপারেশন হাবে নতুন প্রশ্নপত্র সফলভাবে যুক্ত করা হয়েছে!"
      );
      resetPrepPaperForm();
    } else {
      triggerNotification("error", "লোকাল সেভ হয়েছে, কিন্তু সার্ভারে সেভ করতে সমস্যা হয়েছে।");
    }
  };

  const handleEditPrepPaper = async (paper: ExamPaper) => {
    setPrepPaperEditingId(paper.id);
    setPrepPaperTitle(paper.title);
    setPrepPaperTopic(paper.topic || "");
    const cleanedEditSub =
      paper.subSubject && paper.subSubject !== "none" && paper.subSubject !== "all" && paper.subSubject !== "All Subjects"
        ? paper.subSubject.trim()
        : "";
    const resolvedPrep = resolveAdminCourseId("prep_hub", paper.course);
    setPaperPrepSubjectId(resolvedPrep);
    setPaperPrepSubSubject(resolveAdminSubOptionId("prep_hub", resolvedPrep, cleanedEditSub));
    setPrepPaperHasFetched(false);
    setPrepPaperAvailableQuestions([]);
    setActiveTab("prep_hub");
    scrollToAdminSection(prepBuilderRef);

    if (Array.isArray(paper.questions) && paper.questions.length > 0) {
      setPrepPaperQuestions(paper.questions.map((q) => normalizeQuestion(q)));
      setPrepPaperTargetCount(Math.max(paper.questions.length, 20));
      setPrepPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, "prep_hub"));
    } else {
      setPrepPaperLoadingQuestions(true);
      setPrepPaperQuestions([]);
      try {
        const fullPaper = await fetchExamPaperById(paper.id, true);
        if (fullPaper && Array.isArray(fullPaper.questions)) {
          setPrepPaperQuestions(fullPaper.questions.map((q) => normalizeQuestion(q)));
          setPrepPaperTargetCount(Math.max(fullPaper.questions.length, 20));
          setPrepPaperSearchSubjects(resolveFilterSubjectsForEdit(fullPaper, "prep_hub"));
        }
      } catch (err) {
        console.error("Failed loading Prep Hub paper questions for edit:", err);
      } finally {
        setPrepPaperLoadingQuestions(false);
      }
    }
  };

  return {
    qbSubjectsList,
    setQbSubjectsList,
    qbEditingSubId,
    setQbEditingSubId,
    paperPrepSubjectId,
    setPaperPrepSubjectId,
    paperPrepSubSubject,
    setPaperPrepSubSubject,
    qbBuilderRef,
    prepBuilderRef,
    qbEditingPaperId,
    setQbEditingPaperId,
    qbTitle,
    setQbTitle,
    qbSubSubject,
    setQbSubSubject,
    qbYear,
    setQbYear,
    qbMonth,
    setQbMonth,
    qbDurationMinutes,
    setQbDurationMinutes,
    qbTopic,
    setQbTopic,
    qbQuestions,
    setQbQuestions,
    qbTargetCount,
    setQbTargetCount,
    qbSearchQuery,
    setQbSearchQuery,
    qbSearchSubjects,
    setQbSearchSubjects,
    qbAvailableQuestions,
    setQbAvailableQuestions,
    qbLoadingQuestions,
    setQbLoadingQuestions,
    qbHasFetched,
    setQbHasFetched,
    qbBulkJsonOpen,
    setQbBulkJsonOpen,
    qbBulkJsonText,
    setQbBulkJsonText,
    qbNewSubName,
    setQbNewSubName,
    qbNewSubDesc,
    setQbNewSubDesc,
    qbFilterSub,
    setQbFilterSub,
    qbSearchPaper,
    setQbSearchPaper,
    qbDisplayLimit,
    setQbDisplayLimit,
    qbSavingPaper,
    setQbSavingPaper,
    qbSyncing,
    setQbSyncing,
    prepPaperEditingId,
    setPrepPaperEditingId,
    prepPaperTitle,
    setPrepPaperTitle,
    prepPaperTopic,
    setPrepPaperTopic,
    prepPaperQuestions,
    setPrepPaperQuestions,
    prepPaperTargetCount,
    setPrepPaperTargetCount,
    prepPaperSearchQuery,
    setPrepPaperSearchQuery,
    prepPaperSearchSubjects,
    setPrepPaperSearchSubjects,
    prepPaperAvailableQuestions,
    setPrepPaperAvailableQuestions,
    prepPaperLoadingQuestions,
    setPrepPaperLoadingQuestions,
    prepPaperHasFetched,
    setPrepPaperHasFetched,
    prepPaperBulkJsonOpen,
    setPrepPaperBulkJsonOpen,
    prepPaperBulkJsonText,
    setPrepPaperBulkJsonText,
    prepPaperSaving,
    setPrepPaperSaving,
    prepPaperSyncing,
    setPrepPaperSyncing,
    prepPaperFilterSubject,
    setPrepPaperFilterSubject,
    prepPaperFilterSub,
    setPrepPaperFilterSub,
    prepPaperSearchText,
    setPrepPaperSearchText,
    prepPaperDisplayLimit,
    setPrepPaperDisplayLimit,
    qbSubSubjectsList,
    resetQbForm,
    handleEditQbSubSubject,
    handleCancelEditQbSubSubject,
    handleAddQbSubSubject,
    handleMoveQbSubjectSerial,
    handleDeleteQbSubSubject,
    loadQbQuestionsFromDb,
    toggleQbSearchSubject,
    handleAddQuestionToQbPaper,
    handleQbSelectAllAvailable,
    handleQbAutoFillQuestions,
    handleQbBulkJsonImport,
    handleSaveQbPaper,
    handleEditQbPaper,
    resetPrepPaperForm,
    loadPrepPaperQuestionsFromDb,
    togglePrepPaperSearchSubject,
    handleAddQuestionToPrepPaper,
    handlePrepPaperSelectAllAvailable,
    handlePrepPaperAutoFill,
    handlePrepPaperBulkJsonImport,
    handleSavePrepPaper,
    handleEditPrepPaper,
  };
}
