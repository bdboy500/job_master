"use client";

import type React from "react";
import { useEffect, useRef, useState } from "react";
import { QUESTION_BANK_SUBJECT, isQuestionBankSubject } from "@/src/lib/exams";
import { getSupabase } from "@/src/lib/supabase";
import { QUIZ_QUESTIONS, Question } from "@/src/data";
import { Layers, RefreshCw } from "lucide-react";
import { filterAndRankQuestions, normalizeSearchText } from "@/src/lib/search_normalizer";
import { getSubjectVariants, matchesSubject, normalizeQuestion } from "@/src/components/admin/admin_helpers";
import { QUESTIONS_SELECT_BASE, QUESTIONS_SELECT_FULL, extractQuestionMediaFields, hasAnyOptionImages, isMissingMediaColumnError, normalizeMediaValue, normalizeOptionImages } from "@/src/lib/question_media";

export function useAdminQuestions(params: {
  isAuthenticated: boolean | null;
  ALL_ADMIN_MCQ_SUBJECTS: string[];
  SUBJECTS: string[];
  SUBJECT_BN_MAP: Record<string, { bn: string }>;
  questionsCacheRef: React.MutableRefObject<Map<string, { questions: Question[]; totalCount: number }>>;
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
    isAuthenticated,
    ALL_ADMIN_MCQ_SUBJECTS,
    SUBJECTS,
    SUBJECT_BN_MAP,
    questionsCacheRef,
    triggerNotification,
    requestDeleteConfirmation,
  } = params;

  // ==========================================
  // 1. QUESTIONS STATE & COMPONENT
  // ==========================================
  const [questions, setQuestions] = useState<any[]>([]);
  const [totalQuestionsCount, setTotalQuestionsCount] = useState<number>(0);
  
  // Smart SWR Cache for Subject-wise Question Counts (Zero unnecessary egress)
  const SUBJECT_COUNTS_CACHE_KEY = "job_master_subject_counts_v2";
  const SUBJECT_COUNTS_TTL = 60 * 60 * 1000; // 60 minutes cache TTL (saves egress on question counts)

  const [subjectWiseCounts, setSubjectWiseCounts] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    ALL_ADMIN_MCQ_SUBJECTS.forEach((s) => {
      init[s] = 0;
    });
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(SUBJECT_COUNTS_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.counts) {
            Object.entries(parsed.counts).forEach(([k, v]) => {
              const targetKey = isQuestionBankSubject(k) ? QUESTION_BANK_SUBJECT : k;
              init[targetKey] = (init[targetKey] || 0) + (Number(v) || 0);
            });
            return init;
          }
        }
      } catch {}
    }
    return init;
  });

  const [subjectCountsLastUpdated, setSubjectCountsLastUpdated] = useState<number | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(SUBJECT_COUNTS_CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.timestamp) return parsed.timestamp;
        }
      } catch {}
    }
    return null;
  });

  const subjectCountsCacheRef = useRef<{ counts: Record<string, number>; total: number; timestamp: number } | null>(null);
  const subjectCountsPromiseRef = useRef<Promise<Record<string, number>> | null>(null);

  const [loadingSubjectCounts, setLoadingSubjectCounts] = useState<boolean>(false);
  const [dbLoading, setDbLoading] = useState<boolean>(false);
  const [dbError, setDbError] = useState<string | null>(null);

  // Search, Subject Filter & Display Limit states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("All");
  const [displayLimit, setDisplayLimit] = useState<number>(10);

  // Add Question form states
  const [newSubjectName, setNewSubjectName] = useState<string>("General Science");
  const [newQuestionText, setNewQuestionText] = useState("");
  const [newQuestionImage, setNewQuestionImage] = useState("");
  const [newOptions, setNewOptions] = useState<string[]>(["", "", "", ""]);
  const [newOptionImages, setNewOptionImages] = useState<string[]>(["", "", "", ""]);
  const [correctOptionIdx, setCorrectOptionIdx] = useState<number>(0);
  const [newExplanation, setNewExplanation] = useState("");
  const [newExplanationImage, setNewExplanationImage] = useState("");

  // Edit Question modal state
  const [editingQuestion, setEditingQuestion] = useState<any | null>(null);
  const [editSubjectName, setEditSubjectName] = useState<string>("Bangla Literature");
  const [editQuestionText, setEditQuestionText] = useState("");
  const [editQuestionImage, setEditQuestionImage] = useState("");
  const [editOptions, setEditOptions] = useState<string[]>(["", "", "", ""]);
  const [editOptionImages, setEditOptionImages] = useState<string[]>(["", "", "", ""]);
  const [editCorrectOptionIdx, setEditCorrectOptionIdx] = useState<number>(0);
  const [editExplanation, setEditExplanation] = useState("");
  const [editExplanationImage, setEditExplanationImage] = useState("");



  // Optimistic In-Memory & LocalStorage Counts Updater (0ms latency, 0 Bytes server egress)
  const updateOptimisticSubjectCounts = (
    action: "add" | "delete" | "update",
    payload: { subject?: string; oldSubject?: string; newSubject?: string }
  ) => {
    setSubjectWiseCounts((prev) => {
      const updated: Record<string, number> = { ...prev };
      ALL_ADMIN_MCQ_SUBJECTS.forEach((sub) => {
        if (updated[sub] === undefined) updated[sub] = 0;
      });

      if (action === "add" && payload.subject) {
        const sub = isQuestionBankSubject(payload.subject) ? QUESTION_BANK_SUBJECT : payload.subject;
        updated[sub] = (updated[sub] || 0) + 1;
        setTotalQuestionsCount((t) => t + 1);
      } else if (action === "delete" && payload.subject) {
        const sub = isQuestionBankSubject(payload.subject) ? QUESTION_BANK_SUBJECT : payload.subject;
        updated[sub] = Math.max(0, (updated[sub] || 0) - 1);
        setTotalQuestionsCount((t) => Math.max(0, t - 1));
      } else if (action === "update" && payload.oldSubject && payload.newSubject) {
        const oldSub = isQuestionBankSubject(payload.oldSubject) ? QUESTION_BANK_SUBJECT : payload.oldSubject;
        const newSub = isQuestionBankSubject(payload.newSubject) ? QUESTION_BANK_SUBJECT : payload.newSubject;
        if (oldSub !== newSub) {
          updated[oldSub] = Math.max(0, (updated[oldSub] || 0) - 1);
          updated[newSub] = (updated[newSub] || 0) + 1;
        }
      }

      const total = Object.values(updated).reduce((a, b) => a + b, 0);
      const cacheData = { counts: updated, total, timestamp: Date.now() };
      subjectCountsCacheRef.current = cacheData;
      setSubjectCountsLastUpdated(Date.now());

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(SUBJECT_COUNTS_CACHE_KEY, JSON.stringify(cacheData));
        } catch {}
      }

      return updated;
    });
  };

  // Fetch Subject-wise Question Counts with SWR & Deduping
  const fetchSubjectWiseCounts = async (forceRefresh: boolean = false) => {
    const now = Date.now();

    // 1. Check in-memory cache if not forcing refresh
    if (!forceRefresh && subjectCountsCacheRef.current) {
      if (now - subjectCountsCacheRef.current.timestamp < SUBJECT_COUNTS_TTL) {
        setSubjectWiseCounts(subjectCountsCacheRef.current.counts);
        setSubjectCountsLastUpdated(subjectCountsCacheRef.current.timestamp);
        return subjectCountsCacheRef.current.counts;
      }
    }

    // 2. Check localStorage cache if memory ref is empty
    if (!forceRefresh && typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(SUBJECT_COUNTS_CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.counts && (now - (parsed.timestamp || 0) < SUBJECT_COUNTS_TTL)) {
            subjectCountsCacheRef.current = parsed;
            setSubjectWiseCounts(parsed.counts);
            setSubjectCountsLastUpdated(parsed.timestamp);
            return parsed.counts;
          }
        }
      } catch {}
    }

    // 3. Request Deduplication: if a request is already running, return its promise
    if (subjectCountsPromiseRef.current) {
      return subjectCountsPromiseRef.current;
    }

    // 4. Dispatch lightweight network request
    const promise = (async () => {
      setLoadingSubjectCounts(true);
      try {
        const supabase = getSupabase();
        if (supabase) {
          // Paginate in 1,000-row chunks because PostgREST caps unpaginated selects at 1,000 rows
          const pageSize = 1000;
          const maxPages = 100;
          const allRows: { subjectName?: string | null; subject_name?: string | null }[] = [];
          let fetchError: any = null;

          for (let page = 0; page < maxPages; page++) {
            const from = page * pageSize;
            const to = from + pageSize - 1;
            const { data: batch, error } = await supabase
              .from("questions")
              .select("subjectName")
              .order("id", { ascending: true })
              .range(from, to);

            if (error) {
              fetchError = error;
              break;
            }
            if (!batch || batch.length === 0) break;

            allRows.push(...batch);
            if (batch.length < pageSize) break;
          }

          if (!fetchError) {
            const counts: Record<string, number> = {};
            ALL_ADMIN_MCQ_SUBJECTS.forEach((sub) => {
              counts[sub] = 0;
            });

            const normalizeSubject = (val: string) =>
              val.replace(/\s+/g, " ").replace(/\s+\)/g, ")").trim().toLowerCase();

            allRows.forEach((row: any) => {
              const rawSub = (row.subjectName || row.subject_name || "Other").trim();
              const normalizedRaw = normalizeSubject(rawSub);
              const matched = isQuestionBankSubject(rawSub)
                ? QUESTION_BANK_SUBJECT
                : ALL_ADMIN_MCQ_SUBJECTS.find(
                    (s) =>
                      s.trim().toLowerCase() === rawSub.toLowerCase() ||
                      normalizeSubject(s) === normalizedRaw
                  );
              const key = matched || rawSub;
              counts[key] = (counts[key] || 0) + 1;
            });

            const total = allRows.length;
            const updatedAt = Date.now();
            const cacheData = { counts, total, timestamp: updatedAt };

            subjectCountsCacheRef.current = cacheData;
            setSubjectWiseCounts(counts);
            setSubjectCountsLastUpdated(updatedAt);
            if (totalQuestionsCount === 0 && total > 0) {
              setTotalQuestionsCount(total);
            }

            if (typeof window !== "undefined") {
              try {
                localStorage.setItem(SUBJECT_COUNTS_CACHE_KEY, JSON.stringify(cacheData));
              } catch {}
            }

            return counts;
          }
        }
      } catch (e) {
        console.warn("Could not fetch subject counts from Supabase:", e);
      } finally {
        setLoadingSubjectCounts(false);
        subjectCountsPromiseRef.current = null;
      }

      // Fallback: calculate from cached local questions or QUIZ_QUESTIONS
      const counts: Record<string, number> = {};
      ALL_ADMIN_MCQ_SUBJECTS.forEach((sub) => {
        counts[sub] = 0;
      });

      let pool: any[] = [];
      const cachedMock = typeof window !== "undefined" ? localStorage.getItem("job_master_admin_questions") : null;
      if (cachedMock) {
        try {
          pool = JSON.parse(cachedMock);
        } catch {}
      }
      if (!pool || pool.length === 0) {
        pool = questions && questions.length > 0 ? questions : QUIZ_QUESTIONS;
      }

      pool.forEach((q: any) => {
        const rawSub = (q.subjectName || q.subject || "Other").trim();
        const matched = isQuestionBankSubject(rawSub)
          ? QUESTION_BANK_SUBJECT
          : ALL_ADMIN_MCQ_SUBJECTS.find(s => s.trim().toLowerCase() === rawSub.toLowerCase());
        const key = matched || rawSub;
        counts[key] = (counts[key] || 0) + 1;
      });

      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      const cacheData = { counts, total, timestamp: Date.now() };
      subjectCountsCacheRef.current = cacheData;
      setSubjectWiseCounts(counts);
      setSubjectCountsLastUpdated(Date.now());

      return counts;
    })();

    subjectCountsPromiseRef.current = promise;
    return promise;
  };

  // Reusable Subject-wise Question Count Widget for Desktop and Mobile
  const renderSubjectWiseCounts = (isMobileView: boolean = false) => {
    const totalInMap = Object.values(subjectWiseCounts).reduce((a, b) => a + b, 0);
    const displayTotal =
      totalInMap > 0
        ? totalInMap
        : selectedSubjectFilter === "All" && !searchQuery.trim()
        ? totalQuestionsCount
        : 0;
    const allSubjects = Array.from(
      new Set([
        ...ALL_ADMIN_MCQ_SUBJECTS,
        ...Object.keys(subjectWiseCounts).filter((k) => !isQuestionBankSubject(k) || k === QUESTION_BANK_SUBJECT)
      ])
    ).sort((a, b) => (subjectWiseCounts[b] || 0) - (subjectWiseCounts[a] || 0));

    // Calculate time elapsed since last cache
    const formattedLastUpdated = subjectCountsLastUpdated
      ? (() => {
          const diffSec = Math.floor((Date.now() - subjectCountsLastUpdated) / 1000);
          if (diffSec < 60) return "এইমাত্র সিঙ্কড";
          const diffMin = Math.floor(diffSec / 60);
          if (diffMin < 60) return `${diffMin} মিনিট আগে`;
          return `${Math.floor(diffMin / 60)} ঘণ্টা আগে`;
        })()
      : "ক্যাশড";

    return (
      <div className={`bg-white border border-slate-100 rounded-[2rem] p-5 sm:p-6 shadow-sm space-y-4 ${
        isMobileView ? "bg-white/95 border-slate-200/90 shadow-sm mt-3" : ""
      }`}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-50 text-[#129AE8] rounded-xl flex items-center justify-center shrink-0 border border-blue-100/80">
              <Layers className="w-4 h-4 stroke-[2.5px]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-slate-800 tracking-tight">
                  সার্ভারে বিষয়ভিত্তিক প্রশ্ন সংখ্যা
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-[9px] font-extrabold border border-emerald-200/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  ০ egress ক্যাশ
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold">
                প্রতিটি বিষয়ে মোট সংরক্ষিত প্রশ্নের লাইভ পরিসংখ্যান • {formattedLastUpdated}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-gradient-to-r from-blue-600/10 to-amber-500/10 text-[#129AE8] font-black text-xs rounded-xl border border-[#129AE8]/20 whitespace-nowrap">
              মোট: {displayTotal} টি
            </span>
            <button
              type="button"
              onClick={() => fetchSubjectWiseCounts(true)}
              disabled={loadingSubjectCounts}
              className="p-1.5 hover:bg-blue-50 text-slate-400 hover:text-[#129AE8] rounded-xl transition-all cursor-pointer border border-slate-100 hover:border-blue-200 active:scale-95"
              title="তাজা ডাটার জন্য রিফ্রেশ করুন (সাধারণত স্মার্ট ক্যাশে সংরক্ষিত থাকে যাতে সার্ভার ব্যান্ডউইথ সাশ্রয় হয়)"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingSubjectCounts ? "animate-spin text-[#129AE8]" : ""}`} />
            </button>
          </div>
        </div>

        {/* Grid of Subject Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
          {allSubjects.map((sub) => {
            const count = subjectWiseCounts[sub] || 0;
            const meta = SUBJECT_BN_MAP[sub] || { bn: sub };
            const percentage = displayTotal > 0 ? Math.round((count / displayTotal) * 100) : 0;
            const isSelected = selectedSubjectFilter === sub;

            return (
              <div
                key={sub}
                onClick={() => {
                  const nextFilter = selectedSubjectFilter === sub ? "All" : sub;
                  setSelectedSubjectFilter(nextFilter);
                  loadQuestionsFromDb(displayLimit, nextFilter, searchQuery);
                }}
                className={`p-3 rounded-2xl border transition-all cursor-pointer select-none group relative ${
                  isSelected
                    ? "bg-blue-50/80 border-[#129AE8] ring-2 ring-[#129AE8]/25 shadow-xs"
                    : "bg-slate-50/70 hover:bg-white hover:border-blue-200/80 border-slate-100 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs text-slate-800 group-hover:text-[#129AE8] transition-colors truncate">
                        {meta.bn}
                      </span>
                      {isSelected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#129AE8] shrink-0" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-semibold block truncate">
                      {sub}
                    </span>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className={`inline-block px-2.5 py-1 text-xs font-black rounded-xl border ${
                      count > 0
                        ? "bg-white text-[#129AE8] border-blue-200 shadow-xs"
                        : "bg-slate-100/90 text-slate-400 border-slate-200"
                    }`}>
                      {count} টি
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-200/70 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-400 to-[#129AE8] rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, Math.max(count > 0 ? 6 : 0, percentage))}%` }}
                    />
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 shrink-0">
                    {percentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Info / Filter Reset */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-bold">
          <span>💡 বিষয়ে ক্লিক করে ফিল্টার করুন</span>
          {selectedSubjectFilter !== "All" && (
            <button
              type="button"
              onClick={() => {
                setSelectedSubjectFilter("All");
                loadQuestionsFromDb(displayLimit, "All", searchQuery);
              }}
              className="text-[#129AE8] hover:underline font-extrabold cursor-pointer"
            >
              ফিল্টার মুছুন (সব দেখুন)
            </button>
          )}
        </div>
      </div>
    );
  };

  const loadQuestionsFromDb = async (
    overrideLimit?: number,
    overrideSubject?: string,
    overrideSearch?: string,
    overrideForceRefresh: boolean = false
  ) => {
    const limitVal = overrideLimit !== undefined ? overrideLimit : displayLimit;
    const subjectVal = overrideSubject !== undefined ? overrideSubject : selectedSubjectFilter;
    const searchVal = overrideSearch !== undefined ? overrideSearch : searchQuery;
    const cleanSearch = searchVal.trim();
    const isSearching = cleanSearch.length > 0;

    const cacheKey = `${limitVal}_${subjectVal}_${normalizeSearchText(cleanSearch)}`;

    if (!overrideForceRefresh && questionsCacheRef.current.has(cacheKey)) {
      const cached = questionsCacheRef.current.get(cacheKey)!;
      setQuestions(cached.questions);
      setTotalQuestionsCount(cached.totalCount);
      return;
    }

    try {
      setDbLoading(true);
      setDbError(null);
      const supabase = getSupabase();
      
      if (supabase) {
        // 1. Exact count query for dashboard and stats without downloading table body
        let countQuery = supabase
          .from("questions")
          .select("id", { count: "exact", head: true });

        if (subjectVal && subjectVal !== "All") {
          const variants = getSubjectVariants(subjectVal);
          if (variants.length === 1) {
            countQuery = countQuery.eq("subjectName", variants[0]);
          } else if (variants.length > 1) {
            countQuery = countQuery.in("subjectName", variants);
          }
        }

        const { count, error: countErr } = await countQuery;

        let currentTotal = count || 0;
        if (!countErr && count !== null && count !== undefined) {
          setTotalQuestionsCount(count);
        }

        // 2. Server query: if searching, fetch a generous candidate batch (up to 500) to allow full math KaTeX normalization
        const fetchLimit = isSearching ? 500 : limitVal;
        const buildAdminListQuery = (selectCols: string) => {
          let query = supabase
            .from("questions")
            .select(selectCols)
            .order("created_at", { ascending: false })
            .limit(fetchLimit);

          if (subjectVal && subjectVal !== "All") {
            const variants = getSubjectVariants(subjectVal);
            if (variants.length === 1) {
              query = query.eq("subjectName", variants[0]);
            } else if (variants.length > 1) {
              query = query.in("subjectName", variants);
            }
          }
          return query;
        };

        let { data, error } = await buildAdminListQuery(QUESTIONS_SELECT_FULL);
        if (error && isMissingMediaColumnError(error)) {
          ({ data, error } = await buildAdminListQuery(QUESTIONS_SELECT_BASE));
        }

        if (error) {
          console.warn("Could not load from 'questions' table. Fallback to mock state.", error);
          setDbError("Supabase 'questions' table not found or query failed.");
          
          const cachedMock = localStorage.getItem("job_master_admin_questions");
          let pool: any[] = [];
          if (cachedMock) {
            try {
              pool = JSON.parse(cachedMock).map((item: any) => normalizeQuestion(item));
            } catch {
              pool = QUIZ_QUESTIONS.map(item => normalizeQuestion(item));
            }
          } else {
            pool = QUIZ_QUESTIONS.map(item => normalizeQuestion(item));
          }

          if (subjectVal && subjectVal !== "All") {
            pool = pool.filter((q: any) => matchesSubject(q.subjectName || q.subject || "", [subjectVal]));
          }
          if (isSearching) {
            pool = filterAndRankQuestions(pool, cleanSearch);
          }
          const sliced = pool.slice(0, limitVal);
          setQuestions(sliced);
          setTotalQuestionsCount(pool.length);
          questionsCacheRef.current.set(cacheKey, { questions: sliced, totalCount: pool.length });
        } else if (data) {
          let normalized = data.map(item => normalizeQuestion(item));
          if (subjectVal && subjectVal !== "All") {
            normalized = normalized.filter((q: any) => matchesSubject(q.subjectName || q.subject || "", [subjectVal]));
          }
          if (isSearching) {
            normalized = filterAndRankQuestions(normalized, cleanSearch);
          }
          const sliced = isSearching ? normalized.slice(0, limitVal) : normalized;
          setQuestions(sliced);
          const finalCount = isSearching ? normalized.length : (currentTotal || normalized.length);
          setTotalQuestionsCount(finalCount);
          questionsCacheRef.current.set(cacheKey, { questions: sliced, totalCount: finalCount });
          if (subjectVal === "All" && !isSearching && normalized.length > 0) {
            localStorage.setItem("job_master_admin_questions", JSON.stringify(normalized));
          }
        }
      }
    } catch (err: any) {
      console.error("Error connecting to Supabase:", err);
      setDbError(err.message || "Unknown error connecting to Supabase");
    } finally {
      setDbLoading(false);
    }
  };

  // Debounced Effect to handle initial load (only when authenticated), limit changes, subject filter changes, and search query typing
  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = setTimeout(() => {
      loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [displayLimit, selectedSubjectFilter, searchQuery, isAuthenticated]);

  // Handle Add Question to Supabase
  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanQImg = normalizeMediaValue(newQuestionImage);
    const cleanOptImgs = normalizeOptionImages(newOptionImages, newOptions.length);
    const cleanExpImg = normalizeMediaValue(newExplanationImage);

    if (!newQuestionText.trim() && !cleanQImg) {
      triggerNotification("error", "দয়া করে প্রশ্নের মূল টেক্সট অথবা চিত্র/SVG প্রদান করুন।");
      return;
    }

    // Check options (each option needs either text OR image/SVG)
    if (newOptions.some((opt, idx) => !opt.trim() && !cleanOptImgs[idx])) {
      triggerNotification("error", "দয়া করে সবকয়টি অপশনের টেক্সট অথবা চিত্র/SVG প্রদান করুন।");
      return;
    }

    const hasAnyMedia = Boolean(cleanQImg || cleanExpImg || hasAnyOptionImages(cleanOptImgs));

    try {
      setDbLoading(true);
      const supabase = getSupabase();

      const payload: any = {
        subjectName: newSubjectName,
        questionText: newQuestionText.trim(),
        options: newOptions.map((o) => o.trim()),
        correctOptionIndex: correctOptionIdx,
        explanation: newExplanation.trim() || null
      };

      if (hasAnyMedia) {
        if (cleanQImg) payload.questionImage = cleanQImg;
        if (hasAnyOptionImages(cleanOptImgs)) payload.optionImages = cleanOptImgs;
        if (cleanExpImg) payload.explanationImage = cleanExpImg;
      }

      const { error } = await supabase
        .from("questions")
        .insert([payload])
        .select();

      if (error) {
        if (hasAnyMedia && isMissingMediaColumnError(error)) {
          triggerNotification(
            "error",
            "ইমেজ/SVG সংরক্ষণের জন্য Supabase এ নতুন কলাম যোগ করতে হবে। অনুগ্রহ করে SQL কোডটি রান করুন।"
          );
          return;
        }
        throw error;
      }

      triggerNotification("success", "নতুন প্রশ্ন সফলভাবে Supabase ডেটাবেজে যুক্ত করা হয়েছে!");
      
      // Reset form fields
      setNewQuestionText("");
      setNewQuestionImage("");
      setNewOptions(["", "", "", ""]);
      setNewOptionImages(["", "", "", ""]);
      setCorrectOptionIdx(0);
      setNewExplanation("");
      setNewExplanationImage("");

      // Optimistic instant subject count update (0ms, 0 bytes egress)
      updateOptimisticSubjectCounts("add", { subject: newSubjectName });

      // Clear cache and reload database list
      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
    } catch (err: any) {
      console.error("Error creating question in Supabase:", err);
      // Fallback local operation if database not synced yet
      const nextId = questions.length > 0 ? Math.max(...questions.map(q => Number(q.id) || 0)) + 1 : 1;
      const fallbackQuestion = {
        id: nextId,
        subjectName: newSubjectName,
        questionText: newQuestionText.trim(),
        options: newOptions.map((o) => o.trim()),
        correctOptionIndex: correctOptionIdx,
        explanation: newExplanation.trim() || null,
        questionImage: cleanQImg,
        optionImages: hasAnyOptionImages(cleanOptImgs) ? cleanOptImgs : null,
        explanationImage: cleanExpImg,
        created_at: new Date().toISOString()
      };
      const updated = [fallbackQuestion, ...questions];
      setQuestions(updated);
      localStorage.setItem("job_master_admin_questions", JSON.stringify(updated));
      updateOptimisticSubjectCounts("add", { subject: newSubjectName });
      triggerNotification("success", `প্রশ্ন #${nextId} সফলভাবে লোকাল মেমোরিতে সেভ হয়েছে (লোকাল ফলব্যাক)!`);

      // Reset form fields
      setNewQuestionText("");
      setNewQuestionImage("");
      setNewOptions(["", "", "", ""]);
      setNewOptionImages(["", "", "", ""]);
      setCorrectOptionIdx(0);
      setNewExplanation("");
      setNewExplanationImage("");
    } finally {
      setDbLoading(false);
    }
  };

  // Handle Edit click: populates modal state
  const handleEditClick = (q: any) => {
    setEditingQuestion(q);
    const rawEditSub = q.subjectName || q.subject_name || "Bangla Literature";
    setEditSubjectName(isQuestionBankSubject(rawEditSub) ? QUESTION_BANK_SUBJECT : rawEditSub);
    setEditQuestionText(q.questionText || q.question_text || q.question || "");
    
    let opts = ["", "", "", ""];
    const rawOpts = q.options || q.choices || q.answers || q.option_list;
    if (Array.isArray(rawOpts)) {
      opts = rawOpts.map(String);
    }
    setEditOptions(opts);

    const media = extractQuestionMediaFields(q, opts.length);
    setEditQuestionImage(media.questionImage || "");
    setEditOptionImages([0, 1, 2, 3].map((i) => media.optionImages[i] || ""));
    setEditExplanationImage(media.explanationImage || "");

    const correctIdxVal = q.correctOptionIndex !== undefined ? q.correctOptionIndex : (q.correct_option_index !== undefined ? q.correct_option_index : (q.correctIndex !== undefined ? q.correctIndex : 0));
    setEditCorrectOptionIdx(Number(correctIdxVal));
    setEditExplanation(q.explanation || "");
  };

  // Handle Update Question on Supabase
  const handleUpdateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuestion) return;

    const cleanQImg = normalizeMediaValue(editQuestionImage);
    const cleanOptImgs = normalizeOptionImages(editOptionImages, editOptions.length);
    const cleanExpImg = normalizeMediaValue(editExplanationImage);

    if (!editQuestionText.trim() && !cleanQImg) {
      triggerNotification("error", "দয়া করে প্রশ্নের মূল টেক্সট অথবা চিত্র/SVG লিখুন।");
      return;
    }
    if (editOptions.some((opt, idx) => !opt.trim() && !cleanOptImgs[idx])) {
      triggerNotification("error", "দয়া করে সবকয়টি অপশনের টেক্সট অথবা চিত্র/SVG প্রদান করুন।");
      return;
    }

    const previousSubject = editingQuestion.subjectName || editingQuestion.subject_name || "Bangla Literature";
    const hasAnyMedia = Boolean(cleanQImg || cleanExpImg || hasAnyOptionImages(cleanOptImgs));
    const hadMediaCols =
      editingQuestion &&
      ("questionImage" in editingQuestion ||
        "optionImages" in editingQuestion ||
        "explanationImage" in editingQuestion);

    try {
      setDbLoading(true);
      const supabase = getSupabase();

      // Dynamically map payload properties to prevent sending non-existent columns to Supabase
      const payload: any = {};
      
      const setFieldIfInModel = (standardKey: string, fallbacks: string[], val: any) => {
        let matchedKey = standardKey;
        for (const key of [standardKey, ...fallbacks]) {
          if (editingQuestion && key in editingQuestion) {
            matchedKey = key;
          }
        }
        payload[matchedKey] = val;
      };

      setFieldIfInModel("subjectName", ["subject_name"], editSubjectName);
      setFieldIfInModel("questionText", ["question_text", "question", "text"], editQuestionText.trim());
      setFieldIfInModel("options", ["choices", "answers", "option_list"], editOptions.map((o) => o.trim()));
      setFieldIfInModel("correctOptionIndex", ["correct_option_index", "correctIndex", "correct_index"], editCorrectOptionIdx);
      
      // Explanation field
      let explanationKey = "explanation";
      if (editingQuestion) {
        if ("explanation" in editingQuestion) explanationKey = "explanation";
        else if ("explanation_text" in editingQuestion) explanationKey = "explanation_text";
      }
      payload[explanationKey] = editExplanation.trim() || null;

      if (hasAnyMedia || hadMediaCols) {
        payload.questionImage = cleanQImg;
        payload.optionImages = hasAnyOptionImages(cleanOptImgs) ? cleanOptImgs : [];
        payload.explanationImage = cleanExpImg;
      }

      const { error } = await supabase
        .from("questions")
        .update(payload)
        .eq("id", editingQuestion.id);

      if (error) {
        if (hasAnyMedia && isMissingMediaColumnError(error)) {
          triggerNotification(
            "error",
            "ইমেজ/SVG আপডেট করার জন্য Supabase এ নতুন কলাম যোগ করতে হবে। অনুগ্রহ করে SQL কোডটি রান করুন।"
          );
          return;
        }
        throw error;
      }

      triggerNotification("success", "প্রশ্নটি সফলভাবে Supabase ডেটাবেজে আপডেট করা হয়েছে!");
      
      // Optimistic subject counts update (0ms, 0 bytes egress)
      updateOptimisticSubjectCounts("update", { oldSubject: previousSubject, newSubject: editSubjectName });

      setEditingQuestion(null);
      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
    } catch (err: any) {
      console.error("Error updating question in Supabase:", err);
      // Fallback local update
      const updated = questions.map(q => {
        if (q.id === editingQuestion.id) {
          return {
            ...q,
            subjectName: editSubjectName,
            questionText: editQuestionText.trim(),
            options: editOptions.map((o) => o.trim()),
            correctOptionIndex: editCorrectOptionIdx,
            explanation: editExplanation.trim() || null,
            questionImage: cleanQImg,
            optionImages: hasAnyOptionImages(cleanOptImgs) ? cleanOptImgs : null,
            explanationImage: cleanExpImg,
          };
        }
        return q;
      });
      setQuestions(updated);
      localStorage.setItem("job_master_admin_questions", JSON.stringify(updated));
      updateOptimisticSubjectCounts("update", { oldSubject: previousSubject, newSubject: editSubjectName });
      triggerNotification("success", "প্রশ্নটি লোকাল মেমোরিতে সফলভাবে আপডেট হয়েছে!");
      setEditingQuestion(null);
    } finally {
      setDbLoading(false);
    }
  };

  // Handle Delete Question from Supabase
  const handleDeleteQuestion = async (id: string | number) => {
    const targetQ = questions.find(q => String(q.id) === String(id));
    const targetSubject = targetQ?.subjectName || targetQ?.subject_name || targetQ?.subject;

    try {
      setDbLoading(true);
      const supabase = getSupabase();

      const { error } = await supabase
        .from("questions")
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      triggerNotification("success", "প্রশ্নটি সফলভাবে Supabase থেকে ডিলিট করা হয়েছে!");
      
      // Optimistic subject count decrement (0ms, 0 bytes egress)
      if (targetSubject) {
        updateOptimisticSubjectCounts("delete", { subject: targetSubject });
      }

      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
    } catch (err: any) {
      console.error("Error deleting question from Supabase:", err);
      // Fallback local delete
      const updated = questions.filter(q => q.id !== id);
      setQuestions(updated);
      localStorage.setItem("job_master_admin_questions", JSON.stringify(updated));
      if (targetSubject) {
        updateOptimisticSubjectCounts("delete", { subject: targetSubject });
      }
      triggerNotification("success", "প্রশ্নটি লোকাল মেমোরি থেকে মুছে ফেলা হয়েছে।");
    } finally {
      setDbLoading(false);
    }
  };

  // Seeding Database Helper
  const handleSeedDatabase = () => {
    requestDeleteConfirmation({
      title: "ডেমো প্রশ্ন সিড সতর্কবার্তা",
      itemName: "৩১টি প্রাক-সংজ্ঞায়িত ডেমো প্রশ্ন",
      message: "আপনি কি নিশ্চিত যে আপনি ৩১টি প্রাক-সংজ্ঞায়িত ডেমো প্রশ্ন Supabase ডেটাবেজে সিড করতে চান?",
      confirmLabel: "হ্যাঁ, সিড করুন",
      onConfirm: async () => {
        try {
          setDbLoading(true);
          const supabase = getSupabase();

      const payloads = QUIZ_QUESTIONS.map((q, idx) => {
        const subIndex = idx % SUBJECTS.length;
        return {
          subjectName: SUBJECTS[subIndex],
          questionText: q.question,
          options: q.options,
          correctOptionIndex: q.correctIndex,
          explanation: `এটি ${SUBJECTS[subIndex]} বিষয়ের একটি অত্যন্ত গুরুত্বপূর্ণ প্রশ্ন যা বিগত বছরগুলোতে প্রতিযোগিতামূলক পরীক্ষায় এসেছে।`
        };
      });

      const { error } = await supabase
        .from("questions")
        .insert(payloads);

      if (error) {
        throw error;
      }

      triggerNotification("success", "৩১টি ডেমো প্রশ্ন সফলভাবে Supabase-এ সিড করা হয়েছে!");
      questionsCacheRef.current.clear();
      await loadQuestionsFromDb(displayLimit, selectedSubjectFilter, searchQuery, true);
      fetchSubjectWiseCounts(true);
        } catch (err: any) {
          console.error("Error seeding database:", err);
          triggerNotification("error", `সিড করতে ব্যর্থ: ${err.message}`);
        } finally {
          setDbLoading(false);
        }
      },
    });
  };

  // Handle Option Value Change
  const handleOptionChange = (index: number, val: string) => {
    const updated = [...newOptions];
    updated[index] = val;
    setNewOptions(updated);
  };

  const handleOptionImageChange = (index: number, val: string) => {
    const updated = [...newOptionImages];
    updated[index] = val;
    setNewOptionImages(updated);
  };

  // Handle Edit Option Value Change
  const handleEditOptionChange = (index: number, val: string) => {
    const updated = [...editOptions];
    updated[index] = val;
    setEditOptions(updated);
  };

  const handleEditOptionImageChange = (index: number, val: string) => {
    const updated = [...editOptionImages];
    updated[index] = val;
    setEditOptionImages(updated);
  };


  return {
    questions,
    setQuestions,
    totalQuestionsCount,
    setTotalQuestionsCount,
    SUBJECT_COUNTS_CACHE_KEY,
    SUBJECT_COUNTS_TTL,
    subjectWiseCounts,
    setSubjectWiseCounts,
    subjectCountsLastUpdated,
    setSubjectCountsLastUpdated,
    subjectCountsCacheRef,
    subjectCountsPromiseRef,
    loadingSubjectCounts,
    setLoadingSubjectCounts,
    dbLoading,
    setDbLoading,
    dbError,
    setDbError,
    searchQuery,
    setSearchQuery,
    selectedSubjectFilter,
    setSelectedSubjectFilter,
    displayLimit,
    setDisplayLimit,
    newSubjectName,
    setNewSubjectName,
    newQuestionText,
    setNewQuestionText,
    newQuestionImage,
    setNewQuestionImage,
    newOptions,
    setNewOptions,
    newOptionImages,
    setNewOptionImages,
    correctOptionIdx,
    setCorrectOptionIdx,
    newExplanation,
    setNewExplanation,
    newExplanationImage,
    setNewExplanationImage,
    editingQuestion,
    setEditingQuestion,
    editSubjectName,
    setEditSubjectName,
    editQuestionText,
    setEditQuestionText,
    editQuestionImage,
    setEditQuestionImage,
    editOptions,
    setEditOptions,
    editOptionImages,
    setEditOptionImages,
    editCorrectOptionIdx,
    setEditCorrectOptionIdx,
    editExplanation,
    setEditExplanation,
    editExplanationImage,
    setEditExplanationImage,
    updateOptimisticSubjectCounts,
    fetchSubjectWiseCounts,
    renderSubjectWiseCounts,
    loadQuestionsFromDb,
    handleAddQuestion,
    handleEditClick,
    handleUpdateQuestion,
    handleDeleteQuestion,
    handleSeedDatabase,
    handleOptionChange,
    handleOptionImageChange,
    handleEditOptionChange,
    handleEditOptionImageChange,
  };
}
