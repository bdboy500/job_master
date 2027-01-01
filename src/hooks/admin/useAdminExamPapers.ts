"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { type AdminDashboardTab, formatDisplayDate, getNowLocalDateTimeStr, getSubjectVariants, getTodayEndDateTimeStr, matchesSubject, normalizeQuestion, toDateTimeLocalInput } from "@/src/components/admin/admin_helpers";
import { CourseItem, SubCategoryItem } from "@/src/lib/courses_and_subjects";
import { QUIZ_QUESTIONS, Question } from "@/src/data";
import { filterAndRankQuestions, normalizeSearchText } from "@/src/lib/search_normalizer";
import { getSupabase } from "@/src/lib/supabase";
import { ExamPaper, deleteExamPaperFromDb, fetchExamPaperById, getExamStatus, isPrepHubPaper, isQuestionBankPaper, isQuestionBankSubject, saveExamPaperToDb } from "@/src/lib/exams";
import { QUESTIONS_SELECT_BASE, QUESTIONS_SELECT_FULL, isMissingMediaColumnError } from "@/src/lib/question_media";

export function useAdminExamPapers(params: {
  SUBJECTS: string[];
  SUB_SUBJECTS_MAP: Record<string, { id: string; name: string }[]>;
  coursesList: CourseItem[];
  examPapers: ExamPaper[];
  questions: any[];
  qbSubSubject: string;
  setQbSubSubject: React.Dispatch<React.SetStateAction<string>>;
  qbSubjectsList: SubCategoryItem[];
  findAdminParentObject: (categoryType: "our_course" | "prep_hub" | "weekly_model_test", parentIdOrName: string) => any;
  getAdminSubOptions: (categoryType: "our_course" | "prep_hub" | "weekly_model_test", parentIdOrName: string) => { id: string; name: string }[];
  resolveAdminCourseId: (categoryType: "our_course" | "prep_hub" | "weekly_model_test", rawVal?: string) => string;
  resolveAdminSubOptionId: (categoryType: "our_course" | "prep_hub" | "weekly_model_test", parentIdOrName: string, rawSubVal?: string) => string;
  resolveFilterSubjectsForEdit: (targetPaper: ExamPaper, targetCategory: "our_course" | "prep_hub" | "weekly_model_test") => string[];
  handleEditQbPaper: (paper: ExamPaper) => Promise<void>;
  handleEditPrepPaper: (paper: ExamPaper) => Promise<void>;
  scrollToAdminSection: (targetRef?: React.RefObject<HTMLDivElement | null>) => void;
  setActiveTab: React.Dispatch<React.SetStateAction<AdminDashboardTab>>;
  setViewingExamPaper: React.Dispatch<React.SetStateAction<ExamPaper | null>>;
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
    SUBJECTS,
    SUB_SUBJECTS_MAP,
    coursesList,
    examPapers,
    questions,
    qbSubSubject,
    setQbSubSubject,
    qbSubjectsList,
    findAdminParentObject,
    getAdminSubOptions,
    resolveAdminCourseId,
    resolveAdminSubOptionId,
    resolveFilterSubjectsForEdit,
    handleEditQbPaper,
    handleEditPrepPaper,
    scrollToAdminSection,
    setActiveTab,
    setViewingExamPaper,
    triggerNotification,
    requestDeleteConfirmation,
  } = params;

  const [editingPaperId, setEditingPaperId] = useState<string | null>(null);
  const [examPaperDisplayLimit, setExamPaperDisplayLimit] = useState<number>(10);

  // Dynamic Filtering for Published Exam Papers
  const [filterPaperCategory, setFilterPaperCategory] = useState<"all" | "our_course" | "prep_hub" | "weekly_model_test">("all");
  const [filterPaperCourse, setFilterPaperCourse] = useState<string>("all");
  const [filterPaperSubSubject, setFilterPaperSubSubject] = useState<string>("all");
  const [filterPaperExamType, setFilterPaperExamType] = useState<string>("all");
  const [filterPaperStatus, setFilterPaperStatus] = useState<string>("all");
  const [filterPaperSearch, setFilterPaperSearch] = useState<string>("");
  const [isSyncingPapers, setIsSyncingPapers] = useState<boolean>(false);


  const resetExamPaperForm = (overrideCategoryType?: "our_course" | "weekly_model_test") => {
    const activeCat = overrideCategoryType ?? paperCategoryType;
    setEditingPaperId(null);
    setPaperTitle("");
    setPaperExamNumber("");
    setPaperTopic("");
    setPaperSubject("");
    const defaultCourseId = coursesList[0]?.id || "bcs";
    setPaperCourse(defaultCourseId);
    setPaperSubSubject(resolveAdminSubOptionId("our_course", defaultCourseId, ""));
    setPaperQuestions([]);
    setPaperResetUndo(null);
    setPaperResetUndoSeconds(0);
    setPaperSearchQuery("");
    setPaperAvailableQuestions([]);
    setPaperHasFetched(false);
    setPaperSearchSubjects(["All"]);
    setPaperStartDateTime(getNowLocalDateTimeStr());
    setPaperEndDateTime(getTodayEndDateTimeStr());
    setPaperDate(formatDisplayDate(getNowLocalDateTimeStr()));
    setPaperStatus("Upcoming");
    if (activeCat === "weekly_model_test") {
      setPaperExamType("weekly");
    }
  };

  // Form states for creating/editing paper (Our Courses & Weekly Model Test only; Prep Hub lives in its own tab)
  const [paperCategoryType, setPaperCategoryType] = useState<"our_course" | "weekly_model_test">("our_course");
  const [paperTitle, setPaperTitle] = useState("");
  const [paperCourse, setPaperCourse] = useState<string>(() => coursesList[0]?.id || "bcs");
  const [paperSubSubject, setPaperSubSubject] = useState<string>(() => {
    const firstCourse = coursesList[0]?.id || "bcs";
    const list = SUB_SUBJECTS_MAP[firstCourse] || SUB_SUBJECTS_MAP["bcs"] || [];
    return list.length > 0 ? list[0].id : "";
  });

  const [paperExamType, setPaperExamType] = useState<string>("model_test");
  const [paperSubject, setPaperSubject] = useState("");
  const [paperExamNumber, setPaperExamNumber] = useState("");
  const [paperTopic, setPaperTopic] = useState("");
  const [paperStartDateTime, setPaperStartDateTime] = useState<string>(() => getNowLocalDateTimeStr());
  const [paperEndDateTime, setPaperEndDateTime] = useState<string>(() => getTodayEndDateTimeStr());
  const [paperDate, setPaperDate] = useState(() => formatDisplayDate(getNowLocalDateTimeStr()));
  const [paperStatus, setPaperStatus] = useState<"Live" | "Upcoming" | "Completed" | "Archive">("Upcoming");
  const [paperTargetCount, setPaperTargetCount] = useState<number>(20);
  const [paperQuestions, setPaperQuestions] = useState<Question[]>([]);
  const [paperResetUndo, setPaperResetUndo] = useState<{ questions: Question[]; expiresAt: number } | null>(null);
  const [paperResetUndoSeconds, setPaperResetUndoSeconds] = useState<number>(0);

  const clearPaperResetUndo = () => {
    setPaperResetUndo(null);
    setPaperResetUndoSeconds(0);
  };

  useEffect(() => {
    if (!paperResetUndo) {
      setPaperResetUndoSeconds(0);
      return;
    }

    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((paperResetUndo.expiresAt - Date.now()) / 1000));
      if (remaining <= 0) {
        setPaperResetUndo(null);
        setPaperResetUndoSeconds(0);
      } else {
        setPaperResetUndoSeconds(remaining);
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 250);
    return () => clearInterval(timer);
  }, [paperResetUndo]);

  // Keep parent course and sub-subject select values valid whenever lists load or section switches
  useEffect(() => {
    if (paperCategoryType === "our_course") {
      const resolvedCourse = resolveAdminCourseId("our_course", paperCourse);
      if (resolvedCourse !== paperCourse) {
        setPaperCourse(resolvedCourse);
      }
      const opts = getAdminSubOptions("our_course", resolvedCourse);
      if (opts.length > 0 && !opts.some(o => o.id === paperSubSubject)) {
        setPaperSubSubject(resolveAdminSubOptionId("our_course", resolvedCourse, paperSubSubject));
      } else if (opts.length === 0 && paperSubSubject !== "") {
        setPaperSubSubject("");
      }
    }
  }, [paperCategoryType, coursesList]);
  
  // Search & filter within question bank for adding to paper
  const [paperSearchQuery, setPaperSearchQuery] = useState("");
  const [paperSearchSubjects, setPaperSearchSubjects] = useState<string[]>(["All"]);
  const [paperAvailableQuestions, setPaperAvailableQuestions] = useState<Question[]>([]);
  const [paperLoadingQuestions, setPaperLoadingQuestions] = useState<boolean>(false);
  const [paperHasFetched, setPaperHasFetched] = useState<boolean>(false);
  const paperQuestionsCacheRef = useRef<Map<string, Question[]>>(new Map());

  const examPaperBuilderRef = useRef<HTMLDivElement | null>(null);

  const loadPaperQuestionsFromDb = async (
    overrideSubjects?: string[],
    overrideQuery?: string,
    overrideForceRefresh: boolean = false,
    overrideCount?: number
  ): Promise<Question[]> => {
    const targetSubjects = overrideSubjects !== undefined ? overrideSubjects : paperSearchSubjects;
    const targetQuery = overrideQuery !== undefined ? overrideQuery : paperSearchQuery;
    const targetCount = overrideCount !== undefined ? overrideCount : paperTargetCount;
    const cleanQuery = targetQuery.trim();

    // Text search query
    const effectiveQuery = cleanQuery.length >= 2 ? cleanQuery.toLowerCase() : "";

    const cacheKey = `${paperCategoryType}_${paperCourse}_${[...targetSubjects].sort().join(",")}_${normalizeSearchText(effectiveQuery)}_${targetCount}`;

    if (!overrideForceRefresh && paperQuestionsCacheRef.current.has(cacheKey)) {
      const cached = paperQuestionsCacheRef.current.get(cacheKey)!;
      // Shuffle & pick top targetCount questions for display
      const sliced = [...cached].sort(() => 0.5 - Math.random()).slice(0, targetCount);
      setPaperAvailableQuestions(sliced);
      setPaperHasFetched(true);
      return cached;
    }

    setPaperLoadingQuestions(true);
    let fetchedList: Question[] = [];

    try {
      const supabase = getSupabase();
      if (supabase) {
        const buildPaperQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(1000);

          if (targetSubjects.length > 0 && !targetSubjects.includes("All")) {
            const allVariants: string[] = [];
            targetSubjects.forEach(s => {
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

        let { data, error } = await buildPaperQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildPaperQuery(QUESTIONS_SELECT_BASE));
        }
        if (!error && Array.isArray(data) && data.length > 0) {
          fetchedList = data.map(q => normalizeQuestion(q));
        }
      }
    } catch (err) {
      console.warn("Could not load paper questions from Supabase, using local pool fallback:", err);
    }

    // Always merge with local QUIZ_QUESTIONS fallback
    const localPool = QUIZ_QUESTIONS.map(q => normalizeQuestion(q));
    const combinedMap = new Map<string, Question>();

    fetchedList.forEach(q => {
      const norm = normalizeQuestion(q);
      const key = String(norm.id || norm.question);
      if (key) combinedMap.set(key, norm);
    });

    localPool.forEach(q => {
      const norm = normalizeQuestion(q);
      const key = String(norm.id || norm.question);
      if (key && !combinedMap.has(key)) {
        combinedMap.set(key, norm);
      }
    });

    let merged = Array.from(combinedMap.values());

    // Strictly exclude Question Bank MCQs from regular exam papers (Our Course, Prep Hub, Pro, Weekly Model Test)
    merged = merged.filter(q => !isQuestionBankSubject(q.subject || q.subjectName));

    // Exclude BCS Health Question if not special exam
    if (paperExamType !== "special") {
      merged = merged.filter(q => (q.subject || q.subjectName) !== "BCS Health Question");
    }

    // Filter STRICTLY by subject using matchesSubject
    if (!targetSubjects.includes("All") && targetSubjects.length > 0) {
      merged = merged.filter(q => matchesSubject(q.subject || q.subjectName || "", targetSubjects));
    }

    // Filter and Rank by math & text normalized search query
    // Matches in Question Text are prioritized at the TOP; Option matches are placed BELOW
    if (cleanQuery.length > 0) {
      merged = filterAndRankQuestions(merged, cleanQuery);
    }

    paperQuestionsCacheRef.current.set(cacheKey, merged);

    // Show up to targetCount questions (10, 20, 50, 100, 200) based on selected capacity
    const displayList = cleanQuery.length > 0
      ? merged.slice(0, targetCount)
      : [...merged].sort(() => 0.5 - Math.random()).slice(0, targetCount);

    setPaperAvailableQuestions(displayList);
    setPaperHasFetched(true);
    setPaperLoadingQuestions(false);
    return merged;
  };

  const togglePaperSearchSubject = (sub: string) => {
    let next: string[] = [];
    if (sub === "All") {
      next = ["All"];
    } else {
      const prev = paperSearchSubjects.filter(s => s !== "All");
      if (prev.includes(sub)) {
        next = prev.filter(s => s !== sub);
      } else {
        next = [...prev, sub];
      }
      if (next.length === 0) {
        next = ["All"];
      }
    }
    setPaperSearchSubjects(next);
    loadPaperQuestionsFromDb(next, paperSearchQuery);
  };

  useEffect(() => {
    if (!paperHasFetched) return;
    const timer = setTimeout(() => {
      loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery);
    }, 400);
    return () => clearTimeout(timer);
  }, [paperSearchQuery]);

  useEffect(() => {
    if (paperExamType !== "special" && paperSearchSubjects.includes("BCS Health Question")) {
      setPaperSearchSubjects(prev => {
        const filtered = prev.filter(s => s !== "BCS Health Question");
        return filtered.length === 0 ? ["All"] : filtered;
      });
    }
  }, [paperExamType, paperSearchSubjects]);



  // Exam Paper Builder handlers
  const handleAddQuestionToPaper = (q: any) => {
    const normQ = normalizeQuestion(q);
    if (paperQuestions.some(item => item.id === normQ.id || (item.question || item.questionText) === normQ.question)) {
      triggerNotification("error", "এই প্রশ্নটি ইতিমধ্যেই সিলেক্ট করা হয়েছে।");
      return;
    }
    setPaperQuestions(prev => [...prev, normQ]);
    triggerNotification("success", "প্রশ্নটি প্রশ্নপত্রে যোগ করা হয়েছে।");
  };

  const handleSelectAllAvailableQuestions = () => {
    if (paperAvailableQuestions.length === 0) {
      triggerNotification("error", "যোগ করার জন্য কোনো প্রশ্ন লোড করা নেই! প্রথমে '🔍 প্রশ্ন লোড করুন' বাটনে ক্লিক করুন।");
      return;
    }
    const unadded = paperAvailableQuestions.filter(q => {
      const normQ = normalizeQuestion(q);
      return !paperQuestions.some(item => item.id === normQ.id || (item.question || item.questionText) === normQ.question);
    });
    if (unadded.length === 0) {
      triggerNotification("error", "প্রদর্শিত সবকয়টি প্রশ্ন ইতিমধ্যেই প্রশ্নপত্রে যুক্ত আছে।");
      return;
    }
    setPaperQuestions(prev => [...prev, ...unadded.map(normalizeQuestion)]);
    triggerNotification("success", `সবগুলো (${unadded.length} টি) প্রশ্ন এক ক্লিকে সফলভাবে যুক্ত করা হয়েছে!`);
  };

  const handleRemoveQuestionFromPaper = (index: number) => {
    const q = paperQuestions[index];
    const preview = String(q?.question || q?.questionText || "").replace(/<[^>]+>/g, "").slice(0, 70);
    requestDeleteConfirmation({
      title: "প্রশ্নপত্র থেকে প্রশ্ন সরান",
      itemName: preview ? `#${index + 1}: ${preview}` : `প্রশ্ন #${index + 1}`,
      message: "আপনি কি নিশ্চিত যে এই প্রশ্নটি প্রশ্নপত্রের তালিকা থেকে মুছে ফেলতে চান?",
      confirmLabel: "হ্যাঁ, সরান",
      onConfirm: () => {
        setPaperQuestions(prev => prev.filter((_, i) => i !== index));
      },
    });
  };

  const handleResetAllPaperQuestions = () => {
    if (paperQuestions.length === 0) return;
    const totalCount = paperQuestions.length;
    requestDeleteConfirmation({
      title: "সকল যুক্ত প্রশ্ন রিসেট সতর্কবার্তা",
      itemName: `মোট ${totalCount} টি যুক্ত প্রশ্ন`,
      message: "আপনি কি নিশ্চিত যে প্রশ্নপত্রে যুক্ত সকল প্রশ্ন একসাথে মুছে ফেলতে চান? ভুলে মুছে ফেললে পরবর্তী ৩০ সেকেন্ডের মধ্যে নিচ থেকে আনডু (Undo) করতে পারবেন।",
      confirmLabel: "হ্যাঁ, সব রিসেট করুন",
      onConfirm: () => {
        const snapshot = [...paperQuestions];
        setPaperQuestions([]);
        setPaperResetUndo({
          questions: snapshot,
          expiresAt: Date.now() + 30000,
        });
        setPaperResetUndoSeconds(30);
        triggerNotification("success", `${snapshot.length} টি প্রশ্ন রিসেট করা হয়েছে। ৩০ সেকেন্ডের মধ্যে নিচ থেকে আনডু করতে পারবেন।`);
      },
    });
  };

  const handleUndoResetPaperQuestions = () => {
    if (!paperResetUndo) return;
    const snapshot = paperResetUndo.questions;
    setPaperQuestions((prev) => {
      if (prev.length === 0) return snapshot;
      const snapshotKeys = new Set(
        snapshot.map((q) => String(q.id || q.question || q.questionText || ""))
      );
      const newlyAdded = prev.filter(
        (q) => !snapshotKeys.has(String(q.id || q.question || q.questionText || ""))
      );
      return [...snapshot, ...newlyAdded];
    });
    clearPaperResetUndo();
    triggerNotification("success", "রিসেট করা প্রশ্নগুলো সফলভাবে ফিরিয়ে আনা হয়েছে!");
  };

  const handleAutoFillQuestions = async () => {
    const needed = paperTargetCount - paperQuestions.length;
    if (needed <= 0) {
      triggerNotification("error", `প্রশ্নপত্র ইতিমধ্যেই ${paperQuestions.length} টি প্রশ্নে পূর্ণ!`);
      return;
    }

    setPaperLoadingQuestions(true);

    // Fetch candidate pool matching selected subjects
    const fullCandidates = await loadPaperQuestionsFromDb(paperSearchSubjects, paperSearchQuery, true);

    let candidates = fullCandidates.filter(q => 
      !paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText))
    );

    if (candidates.length < needed) {
      const extraLocal = QUIZ_QUESTIONS
        .map(q => normalizeQuestion(q))
        .filter(q => {
          if (isQuestionBankSubject(q.subject || q.subjectName)) return false;
          if (paperExamType !== "special" && (q.subject || q.subjectName) === "BCS Health Question") return false;
          if (!paperSearchSubjects.includes("All") && paperSearchSubjects.length > 0) {
            if (!matchesSubject(q.subject || q.subjectName || "", paperSearchSubjects)) return false;
          }
          const alreadyInPaper = paperQuestions.some(pq => pq.id === q.id || (pq.question || pq.questionText) === (q.question || q.questionText));
          const alreadyInCandidates = candidates.some(cq => cq.id === q.id || (cq.question || cq.questionText) === (q.question || q.questionText));
          return !alreadyInPaper && !alreadyInCandidates;
        });
      candidates = [...candidates, ...extraLocal];
    }

    if (candidates.length === 0) {
      setPaperLoadingQuestions(false);
      triggerNotification("error", "সিলেক্টেড বিষয় বা ফিল্টারে নতুন কোনো প্রশ্ন পাওয়া যায়নি। অন্য বিষয় সিলেক্ট করুন বা সার্চ পরিবর্তন করুন।");
      return;
    }

    const shuffled = [...candidates].sort(() => 0.5 - Math.random());
    const toAdd = shuffled.slice(0, needed);

    setPaperQuestions(prev => [...prev, ...toAdd]);
    setPaperLoadingQuestions(false);
    triggerNotification("success", `${toAdd.length} টি প্রশ্ন স্বয়ংক্রিয়ভাবে যোগ করা হয়েছে! (মোট: ${paperQuestions.length + toAdd.length}/${paperTargetCount})`);
  };

  const handlePublishExamPaper = async (e: React.FormEvent) => {
    e.preventDefault();

    if (paperCategoryType !== "weekly_model_test" && !paperTitle.trim()) {
      triggerNotification("error", "দয়া করে পরীক্ষার নাম প্রদান করুন।");
      return;
    }

    if (paperQuestions.length === 0) {
      triggerNotification("error", "দয়া করে অন্তত ১ টি প্রশ্ন প্রশ্নপত্রে যোগ করুন।");
      return;
    }

    const normalizedPaperQuestions = paperQuestions.map(q => normalizeQuestion(q));
    const totalSeconds = normalizedPaperQuestions.length * 36; // 36 seconds per question

    let finalStartDT: string | undefined = paperStartDateTime || undefined;
    let finalEndDT: string | undefined = paperEndDateTime || undefined;
    let finalStatus: "Live" | "Upcoming" | "Archive" = paperStatus === "Completed" ? "Archive" : paperStatus;

    if (finalStatus === "Archive") {
      // Respect explicit Archive selection even if dates are still current or future
      finalStatus = "Archive";
    } else if (finalStartDT && finalEndDT) {
      const now = new Date();
      const start = new Date(finalStartDT);
      const end = new Date(finalEndDT);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        if (now < start) {
          finalStatus = "Upcoming";
        } else if (now >= start && now <= end) {
          finalStatus = "Live";
        } else {
          finalStatus = "Archive";
        }
      }
    } else if (paperStatus === "Live" && !finalStartDT) {
      finalStartDT = getNowLocalDateTimeStr();
      finalEndDT = getTodayEndDateTimeStr();
      finalStatus = "Live";
    }

    let rawTargetCourse = paperCourse;
    let targetSubSubject = paperSubSubject;

    if (paperCategoryType === "weekly_model_test") {
      rawTargetCourse = "weekly_model_test";
      targetSubSubject = "";
    }

    const targetCourse = resolveAdminCourseId(paperCategoryType, rawTargetCourse);

    // Validation: সাবজেক্ট এর ভেতর যদি সাব সাবজেক্ট থাকে তাহলে ৩.১ বিষয় পেপার / সাব-ক্যাটাগরি সিলেক্ট করা বাধ্যতামূলক
    const availableSubs = getAdminSubOptions(paperCategoryType, targetCourse);

    if (availableSubs.length > 0) {
      if (!targetSubSubject || targetSubSubject === "none" || targetSubSubject === "all" || targetSubSubject === "All Subjects" || targetSubSubject.trim() === "") {
        triggerNotification("error", "এই বিষয়ের সাব-সাবজেক্ট রয়েছে। দয়া করে ৩.১ বিষয় পেপার / সাব-ক্যাটাগরি সিলেক্ট করুন (বাধ্যতামূলক)।");
        return;
      }
    } else {
      targetSubSubject = "";
    }

    const cleanSubSubject =
      targetSubSubject && targetSubSubject !== "all" && targetSubSubject !== "none" && targetSubSubject !== "All Subjects"
        ? targetSubSubject.trim()
        : "";

    const resolvedParentName = (() => {
      if (paperCategoryType === "weekly_model_test") {
        return "সাপ্তাহিক মডেল টেস্ট";
      }
      const matched = findAdminParentObject("our_course", targetCourse);
      return matched ? (matched.name || matched.title) : targetCourse;
    })();

    const toBnDigit = (n: number) => n.toString().replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[+d]);
    const existingWeeklyCount = examPapers.filter(p => p.categoryType === "weekly_model_test").length;
    const autoWeeklyTitle = `সাপ্তাহিক মডেল টেস্ট - ${toBnDigit(existingWeeklyCount + 1)}`;
    const finalTitle = paperCategoryType === "weekly_model_test"
      ? (paperTitle.trim() || autoWeeklyTitle)
      : paperTitle.trim();
    const finalExamType = paperCategoryType === "weekly_model_test" ? "weekly" : paperExamType;

    const existingPaper = editingPaperId ? examPapers.find(p => p.id === editingPaperId) : null;
    const nowIso = new Date().toISOString();
    const savedFilterSubjects = paperSearchSubjects.includes("All")
      ? ["All"]
      : paperSearchSubjects.filter((s) => s && s !== "All");

    const newPaper: ExamPaper = {
      id: editingPaperId || `exam-${Date.now()}`,
      title: finalTitle,
      course: targetCourse,
      subSubject: cleanSubSubject,
      categoryType: paperCategoryType,
      examType: finalExamType,
      subject: paperCategoryType === "weekly_model_test"
        ? "সাপ্তাহিক মডেল টেস্ট"
        : (cleanSubSubject || resolvedParentName || ""),
      questionCount: normalizedPaperQuestions.length,
      timePerQuestionSeconds: 36,
      totalDurationSeconds: totalSeconds,
      totalMarks: normalizedPaperQuestions.length,
      examNumber: paperExamNumber.trim(),
      topic: paperTopic.trim(),
      examDate: paperDate.trim() || (finalStartDT ? formatDisplayDate(finalStartDT) : "Fri, Jul 31, 2026"),
      startDateTime: finalStartDT,
      endDateTime: finalEndDT,
      status: finalStatus,
      questions: normalizedPaperQuestions,
      filterSubjects: savedFilterSubjects,
      createdAt: existingPaper?.createdAt || nowIso,
      updatedAt: nowIso
    };

    clearPaperResetUndo();
    const success = await saveExamPaperToDb(newPaper);

    if (success) {
      triggerNotification("success", editingPaperId ? "প্রশ্ন পত্র সফলভাবে আপডেট করা হয়েছে!" : "প্রশ্ন পত্র সফলভাবে পাবলিশ করা হয়েছে!");
      resetExamPaperForm();
    } else {
      triggerNotification("error", "প্রশ্ন পত্র লোকাল সেভ হয়েছে কিন্তু সার্ভারে সেভ করতে সমস্যা হয়েছে।");
    }
  };

  const handleEditExamPaper = async (paper: ExamPaper) => {
    if (isPrepHubPaper(paper)) {
      handleEditPrepPaper(paper);
      return;
    }
    if (isQuestionBankPaper(paper)) {
      handleEditQbPaper(paper);
      return;
    }

    clearPaperResetUndo();
    setPaperHasFetched(false);
    setPaperAvailableQuestions([]);
    setEditingPaperId(paper.id);
    setPaperTitle(paper.title);
    const cleanedEditSub =
      paper.subSubject && paper.subSubject !== "none" && paper.subSubject !== "all" && paper.subSubject !== "All Subjects"
        ? paper.subSubject.trim()
        : "";

    let targetCategory: "our_course" | "weekly_model_test" = "our_course";
    if (paper.categoryType === "weekly_model_test") {
      targetCategory = "weekly_model_test";
      setPaperCategoryType("weekly_model_test");
    } else {
      targetCategory = "our_course";
      setPaperCategoryType("our_course");
      const resolvedCourse = resolveAdminCourseId("our_course", paper.course);
      setPaperCourse(resolvedCourse);
      setPaperSubSubject(resolveAdminSubOptionId("our_course", resolvedCourse, cleanedEditSub));
    }

    setPaperExamType(paper.examType);
    setPaperSubject(paper.subject && paper.subject !== "All Subjects" ? paper.subject : "");
    setPaperExamNumber(paper.examNumber || "");
    setPaperTopic(paper.topic || "");
    
    // Parse preserved exam paper dates properly
    const resolvedStartDT = toDateTimeLocalInput(paper.startDateTime || paper.examDate || paper.createdAt, getNowLocalDateTimeStr());
    const resolvedEndDT = toDateTimeLocalInput(paper.endDateTime, getTodayEndDateTimeStr());
    const resolvedDateStr = paper.examDate || formatDisplayDate(resolvedStartDT);
    
    // Resolve computed actual status based on dates
    const resolvedStatus = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived"
      ? "Archive"
      : getExamStatus({
          ...paper,
          startDateTime: resolvedStartDT,
          endDateTime: resolvedEndDT
        });

    setPaperDate(resolvedDateStr);
    setPaperStartDateTime(resolvedStartDT);
    setPaperEndDateTime(resolvedEndDT);
    setPaperStatus(resolvedStatus);
    setActiveTab("exam_papers");

    scrollToAdminSection(examPaperBuilderRef);

    if (Array.isArray(paper.questions) && paper.questions.length > 0) {
      setPaperTargetCount(paper.questionCount || paper.questions.length || 10);
      setPaperQuestions(paper.questions);
      setPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, targetCategory));
    } else {
      if (Array.isArray(paper.filterSubjects)) {
        setPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, targetCategory));
      }
      setPaperLoadingQuestions(true);
      setPaperQuestions([]);
      try {
        const fullPaper = await fetchExamPaperById(paper.id);
        if (fullPaper && Array.isArray(fullPaper.questions) && fullPaper.questions.length > 0) {
          setPaperQuestions(fullPaper.questions);
          setPaperTargetCount(fullPaper.questionCount || fullPaper.questions.length || 10);
          setPaperSearchSubjects(resolveFilterSubjectsForEdit(fullPaper, targetCategory));
          paper.questions = fullPaper.questions;
          if (Array.isArray(fullPaper.filterSubjects)) {
            paper.filterSubjects = fullPaper.filterSubjects;
          }
        } else {
          setPaperTargetCount(paper.questionCount || 10);
          setPaperSearchSubjects(resolveFilterSubjectsForEdit(fullPaper || paper, targetCategory));
        }
      } catch (err) {
        console.error("Error loading exam paper questions for edit:", err);
        setPaperSearchSubjects(resolveFilterSubjectsForEdit(paper, targetCategory));
      } finally {
        setPaperLoadingQuestions(false);
      }
    }
  };

  const handleViewExamPaperDetails = async (paper: ExamPaper) => {
    setViewingExamPaper(paper);

    if (!paper.questions || paper.questions.length === 0) {
      try {
        const fullPaper = await fetchExamPaperById(paper.id);
        if (fullPaper) {
          setViewingExamPaper(fullPaper);
          paper.questions = fullPaper.questions;
        }
      } catch (err) {
        console.error("Error fetching full exam paper for view:", err);
      }
    }
  };

  const handleDeleteExamPaper = (id: string, title?: string) => {
    requestDeleteConfirmation({
      title: "প্রশ্নপত্র ডিলেট সতর্কবার্তা",
      itemName: title || "প্রশ্নপত্র",
      message: `আপনি কি নিশ্চিত যে ${title ? `"${title}" ` : "এই "}প্রশ্ন পত্রটি স্থায়ীভাবে ডিলেট করতে চান?`,
      onConfirm: async () => {
        await deleteExamPaperFromDb(id);
        triggerNotification("success", "প্রশ্ন পত্র ডিলেট করা হয়েছে।");
      },
    });
  };

  const handleToggleArchiveExamPaper = async (paper: ExamPaper) => {
    const isArchived = paper.status === "Archive" || (paper.status as string).toLowerCase() === "archived";
    const now = new Date();
    const endDt = paper.endDateTime ? new Date(paper.endDateTime) : null;
    const isEndExpired = !endDt || isNaN(endDt.getTime()) || endDt <= now;

    const nowLocal = getNowLocalDateTimeStr();
    const todayEnd = getTodayEndDateTimeStr();

    const updatedPaper: ExamPaper = {
      ...paper,
      status: isArchived ? "Live" : "Archive",
      ...(isArchived && isEndExpired
        ? {
            startDateTime: nowLocal,
            endDateTime: todayEnd,
            examDate: formatDisplayDate(nowLocal),
          }
        : {}),
    };
    await saveExamPaperToDb(updatedPaper);
    triggerNotification("success", isArchived ? "প্রশ্নপত্রটি পুনরায় লাইভ করা হয়েছে!" : "প্রশ্নপত্রটি আর্কাইভে পাঠানো হয়েছে!");
  };


  return {
    editingPaperId,
    setEditingPaperId,
    examPaperDisplayLimit,
    setExamPaperDisplayLimit,
    filterPaperCategory,
    setFilterPaperCategory,
    filterPaperCourse,
    setFilterPaperCourse,
    filterPaperSubSubject,
    setFilterPaperSubSubject,
    filterPaperExamType,
    setFilterPaperExamType,
    filterPaperStatus,
    setFilterPaperStatus,
    filterPaperSearch,
    setFilterPaperSearch,
    isSyncingPapers,
    setIsSyncingPapers,
    resetExamPaperForm,
    paperCategoryType,
    setPaperCategoryType,
    paperTitle,
    setPaperTitle,
    paperCourse,
    setPaperCourse,
    paperSubSubject,
    setPaperSubSubject,
    paperExamType,
    setPaperExamType,
    paperSubject,
    setPaperSubject,
    paperExamNumber,
    setPaperExamNumber,
    paperTopic,
    setPaperTopic,
    paperStartDateTime,
    setPaperStartDateTime,
    paperEndDateTime,
    setPaperEndDateTime,
    paperDate,
    setPaperDate,
    paperStatus,
    setPaperStatus,
    paperTargetCount,
    setPaperTargetCount,
    paperQuestions,
    setPaperQuestions,
    paperResetUndo,
    setPaperResetUndo,
    paperResetUndoSeconds,
    setPaperResetUndoSeconds,
    clearPaperResetUndo,
    paperSearchQuery,
    setPaperSearchQuery,
    paperSearchSubjects,
    setPaperSearchSubjects,
    paperAvailableQuestions,
    setPaperAvailableQuestions,
    paperLoadingQuestions,
    setPaperLoadingQuestions,
    paperHasFetched,
    setPaperHasFetched,
    paperQuestionsCacheRef,
    examPaperBuilderRef,
    loadPaperQuestionsFromDb,
    togglePaperSearchSubject,
    handleAddQuestionToPaper,
    handleSelectAllAvailableQuestions,
    handleRemoveQuestionFromPaper,
    handleResetAllPaperQuestions,
    handleUndoResetPaperQuestions,
    handleAutoFillQuestions,
    handlePublishExamPaper,
    handleEditExamPaper,
    handleViewExamPaperDetails,
    handleDeleteExamPaper,
    handleToggleArchiveExamPaper,
  };
}
