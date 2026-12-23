import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";
import { QUIZ_QUESTIONS, Question, LIVE_QUIZ_ALLOWED_SUBJECTS } from "@/src/data";
import { isQuestionBankSubject } from "@/src/lib/exams";
import {
  QUESTIONS_SELECT_QUIZ_FULL,
  QUESTIONS_SELECT_QUIZ_BASE,
  isMissingMediaColumnError,
  extractQuestionMediaFields,
  hasAnyOptionImages,
} from "@/src/lib/question_media";

export const dynamic = "force-dynamic";
export const revalidate = 0;

function isSubjectMatch(subjectName: string, targetSubject: string): boolean {
  if (!subjectName) return false;
  if (isQuestionBankSubject(subjectName)) {
    return isQuestionBankSubject(targetSubject);
  }
  if (isQuestionBankSubject(targetSubject)) return false;

  const s = subjectName.trim().toLowerCase();
  const t = targetSubject.trim().toLowerCase();

  if (s === t || s.includes(t) || t.includes(s)) return true;

  if (t === "general knowledge(gk)" || t === "general knowledge" || t === "gk") {
    return (
      s === "general knowledge(gk)" ||
      s === "general knowledge (gk)" ||
      s.includes("general knowledge") ||
      s.includes("gk") ||
      s.includes("সাধারণ জ্ঞান")
    );
  }

  if (t === "recent & updated" || t === "recent" || t === "updated") {
    return s.includes("recent") || s.includes("updated") || s.includes("সাম্প্রতিক") || s.includes("আপডেট");
  }

  if (t === "bangladesh affairs") return s.includes("bangladesh") || s.includes("বাংলাদেশ");
  if (t === "international affairs") return s.includes("international") || s.includes("আন্তর্জাতিক");
  if (t === "geography") return s.includes("geography") || s.includes("ভূগোল");
  if (t === "general science") return s.includes("science") || s.includes("বিজ্ঞান");
  if (t === "technology") return s.includes("tech") || s.includes("ict") || s.includes("প্রযুক্তি") || s.includes("কম্পিউটার");
  if (t === "mental ability") return s.includes("mental") || s.includes("iq") || s.includes("মানসিক");

  return false;
}

function normalizeRawQuestion(q: any): Question {
  const questionText = q.questionText || q.question || q.title || q.question_text || q.text || "Untitled Question";
  
  let options: string[] = [];
  const rawOptions = q.options || q.choices || q.answers || q.option_list;
  if (Array.isArray(rawOptions)) {
    options = rawOptions.map(String);
  } else if (typeof rawOptions === "string") {
    try {
      const parsed = JSON.parse(rawOptions);
      if (Array.isArray(parsed)) options = parsed.map(String);
    } catch {
      options = rawOptions.split(",").map((s: string) => s.trim());
    }
  } else {
    options = ["Option 1", "Option 2", "Option 3", "Option 4"];
  }

  let correctIndex = Number(
    q.correctOptionIndex !== undefined ? q.correctOptionIndex :
    q.correct_option_index !== undefined ? q.correct_option_index :
    q.correctIndex !== undefined ? q.correctIndex : 0
  );
  if (isNaN(correctIndex) || correctIndex < 0 || correctIndex >= options.length) {
    correctIndex = 0;
  }

  const media = extractQuestionMediaFields(q, options.length);

  return {
    id: q.id || Date.now(),
    question: questionText,
    options,
    correctIndex,
    subject: q.subjectName || q.subject_name || q.subject || "",
    explanation: q.explanation || "",
    ...(media.questionImage ? { questionImage: media.questionImage } : {}),
    ...(hasAnyOptionImages(media.optionImages) ? { optionImages: media.optionImages } : {}),
    ...(media.explanationImage ? { explanationImage: media.explanationImage } : {}),
  };
}

// Unbiased Fisher-Yates Shuffle
function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleQuestionOptions(q: Question): Question {
  const originalOptions = [...q.options];
  const hasOptImgs = hasAnyOptionImages(q.optionImages);
  const items = originalOptions.map((text, origIdx) => ({
    text,
    img: hasOptImgs ? (q.optionImages?.[origIdx] ?? null) : null,
    origIdx,
  }));

  const shuffled = fisherYatesShuffle(items);
  const newCorrectIndex = shuffled.findIndex((item) => item.origIdx === q.correctIndex);

  return {
    ...q,
    options: shuffled.map((item) => item.text),
    ...(hasOptImgs ? { optionImages: shuffled.map((item) => item.img) } : {}),
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
  };
}

interface CacheEntry {
  questions: Question[];
  timestamp: number;
}

// In-memory cache to eliminate repeated Supabase queries, maximize speed, and reduce egress to near-zero
const serverQuizCache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 4 * 60 * 1000; // 4 minutes

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode");
    const isLiveQuiz = mode === "live_quiz" || searchParams.get("subject") === "Live Quiz Game";
    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Math.max(1, parseInt(limitParam, 10)) : 10;

    // International quiz standard: support excludeIds to eliminate repeated questions across rounds
    const excludeIdsParam = searchParams.get("excludeIds") || searchParams.get("seenIds") || "";
    const excludeIds = new Set<string>(
      excludeIdsParam
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
    );

    let candidatePool: Question[] = [];

      if (isLiveQuiz) {
      const safeLimit = Math.min(50, Math.max(1, limit));
      const liveSubjects = [...LIVE_QUIZ_ALLOWED_SUBJECTS];
      const metaCacheKey = "v5_live_quiz_meta";
      const META_TTL_MS = 30 * 60 * 1000; // 30 minutes
      const g = globalThis as any;
      const metaCache: Map<string, { count: number; timestamp: number }> =
        g.__jmLiveQuizMetaCache || (g.__jmLiveQuizMetaCache = new Map());
      const metaInFlight: Map<string, Promise<number>> =
        g.__jmLiveQuizMetaInFlight || (g.__jmLiveQuizMetaInFlight = new Map());

      const supabase = getSupabase();
      let totalCount = 0;

      if (supabase) {
        try {
          const cachedMeta = metaCache.get(metaCacheKey);
          if (cachedMeta && Date.now() - cachedMeta.timestamp < META_TTL_MS) {
            totalCount = cachedMeta.count;
          } else {
            let countPromise = metaInFlight.get(metaCacheKey);
            if (!countPromise) {
              countPromise = (async () => {
                const { count, error } = await supabase
                  .from("questions")
                  .select("id", { count: "exact", head: true })
                  .in("subjectName", liveSubjects);
                const resolved = !error && typeof count === "number" ? count : 0;
                if (!error) {
                  metaCache.set(metaCacheKey, { count: resolved, timestamp: Date.now() });
                }
                return resolved;
              })().finally(() => {
                metaInFlight.delete(metaCacheKey);
              });
              metaInFlight.set(metaCacheKey, countPromise);
            }
            totalCount = await countPromise;
          }
        } catch (e) {
          console.warn("Error fetching Live Quiz count from Supabase:", e);
        }
      }

      const fetchLiveWindow = async (start: number, size: number): Promise<Question[]> => {
        if (!supabase || totalCount <= 0) return [];
        const end = Math.min(totalCount - 1, start + size - 1);
        if (end < start) return [];

        const runQuery = (cols: string) =>
          supabase
            .from("questions")
            .select(cols)
            .in("subjectName", liveSubjects)
            .order("id", { ascending: true })
            .range(start, end);

        let useBaseCols = Boolean(g.__jmQuestionsUseBaseCols);
        let { data, error } = await runQuery(useBaseCols ? QUESTIONS_SELECT_QUIZ_BASE : QUESTIONS_SELECT_QUIZ_FULL);
        if (error && !useBaseCols && isMissingMediaColumnError(error)) {
          g.__jmQuestionsUseBaseCols = true;
          const fallbackRes = await runQuery(QUESTIONS_SELECT_QUIZ_BASE);
          data = fallbackRes.data as any;
          error = fallbackRes.error;
        }
        if (error || !data || data.length === 0) return [];
        return data.map(normalizeRawQuestion).filter((q) => !isQuestionBankSubject(q.subject));
      };

      const uniqueLive: Question[] = [];
      const seenKeys = new Set<string>();
      const pushUniqueLive = (items: Question[]) => {
        for (const q of items) {
          if (isQuestionBankSubject(q.subject)) continue;
          const key = `${q.id}:::${q.question.trim().toLowerCase()}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueLive.push(q);
          }
        }
      };

      const getUnseenFromPool = (pool: Question[]) =>
        pool.filter((q) => {
          const idStr = String(q.id);
          const text = q.question.trim().toLowerCase();
          return !excludeIds.has(idStr) && !excludeIds.has(text);
        });

      const sampleParallelWindows = async (windowCount: number, windowSize: number) => {
        const bucketSize = Math.floor(totalCount / windowCount);
        const starts: number[] = [];
        for (let i = 0; i < windowCount; i++) {
          const bucketStart = i * bucketSize;
          const bucketEnd = i === windowCount - 1 ? totalCount : (i + 1) * bucketSize;
          const maxStart = Math.max(bucketStart, bucketEnd - windowSize);
          starts.push(bucketStart + Math.floor(Math.random() * (maxStart - bucketStart + 1)));
        }
        const batches = await Promise.all(starts.map((s) => fetchLiveWindow(s, windowSize)));
        batches.forEach(pushUniqueLive);
      };

      if (supabase && totalCount > 0) {
        try {
          if (totalCount <= Math.max(40, safeLimit * 3)) {
            const allSmall = await fetchLiveWindow(0, totalCount);
            pushUniqueLive(allSmall);
          } else {
            // Fast parallel scattered sampling (~32 rows total instead of full-table scan)
            const windowCount = 4;
            const windowSize = Math.max(8, Math.ceil((safeLimit * 2.4) / windowCount));
            await sampleParallelWindows(windowCount, windowSize);

            // If heavy repeat exclusions leave fewer unseen questions than needed, do 1 quick parallel top-up
            if (getUnseenFromPool(uniqueLive).length < safeLimit && uniqueLive.length < totalCount) {
              await sampleParallelWindows(4, Math.max(10, Math.ceil((safeLimit * 3) / 4)));
            }
          }
        } catch (e) {
          console.warn("Error sampling Live Quiz questions from Supabase:", e);
        }
      }

      if (uniqueLive.length === 0) {
        const fallbackLiveQuizQuestions = QUIZ_QUESTIONS.filter((q) => {
          const subj = q.subject || q.subjectName || "";
          if (isQuestionBankSubject(subj)) return false;
          return liveSubjects.some((allowed) => isSubjectMatch(subj, allowed));
        }).map(normalizeRawQuestion);
        pushUniqueLive(fallbackLiveQuizQuestions);
      }

      const unseenLive = getUnseenFromPool(uniqueLive);
      const seenLive = uniqueLive.filter((q) => {
        const idStr = String(q.id);
        const text = q.question.trim().toLowerCase();
        return excludeIds.has(idStr) || excludeIds.has(text);
      });

      const shuffledUnseen = fisherYatesShuffle(unseenLive);
      const shuffledSeen = fisherYatesShuffle(seenLive);

      let selectedLive: Question[] = [];
      let cycleReset = false;

      if (shuffledUnseen.length >= safeLimit) {
        selectedLive = shuffledUnseen.slice(0, safeLimit);
      } else {
        selectedLive = [
          ...shuffledUnseen,
          ...shuffledSeen.slice(0, Math.max(0, safeLimit - shuffledUnseen.length)),
        ];
        cycleReset = true;
      }

      if (selectedLive.length < safeLimit && uniqueLive.length > 0) {
        const pickedIds = new Set(selectedLive.map((q) => q.id));
        const extra = fisherYatesShuffle(uniqueLive.filter((q) => !pickedIds.has(q.id)));
        selectedLive = [...selectedLive, ...extra.slice(0, safeLimit - selectedLive.length)];
      }

      const finalLiveQuestions = selectedLive.map(shuffleQuestionOptions);
      const effectiveTotal = Math.max(totalCount, uniqueLive.length);

      return NextResponse.json(
        {
          questions: finalLiveQuestions,
          totalPoolCount: effectiveTotal,
          unseenCountRemaining: Math.max(0, effectiveTotal - excludeIds.size - finalLiveQuestions.length),
          cycleReset,
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    } else if (mode === "custom_exam") {
      const subject = (searchParams.get("subject") || "").trim();
      const safeLimit = Math.min(100, Math.max(1, limit));

      if (!subject || isQuestionBankSubject(subject)) {
        return NextResponse.json({
          questions: [],
          totalPoolCount: 0,
          unseenCountRemaining: 0,
          cycleReset: false
        });
      }

      const supabase = getSupabase();
      if (!supabase) {
        return NextResponse.json({
          questions: [],
          totalPoolCount: 0,
          unseenCountRemaining: 0,
          cycleReset: false
        });
      }

      const normTarget = subject.replace(/\s+/g, " ").replace(/\s+\)/g, ")").trim().toLowerCase();

      // Exact subjectName variants map (matches B-tree index cleanly with zero false cross-matches)
      const VARIANT_MAP: Record<string, string[]> = {
        "bangla grammer": ["Bangla Grammer", "Bangla Grammar"],
        "bangla grammar": ["Bangla Grammer", "Bangla Grammar"],
        "english grammer": ["English Grammer", "English Grammar"],
        "english grammar": ["English Grammer", "English Grammar"],
        "mathematics (algebra)": ["Mathematics (Algebra)", "Mathematics (Algebra )"],
        "recent & updated": ["Recent & Updated", "Recent & Update"],
        "recent & update": ["Recent & Updated", "Recent & Update"],
      };

      const exactVariants = VARIANT_MAP[normTarget] || Array.from(new Set([subject, subject.replace(/\s+\)/g, ")").trim()]));

      // Cache ONLY tiny { count, useExact } metadata per subject for 30 minutes (0 row bytes!)
      const metaCacheKey = `meta_custom_exam_${normTarget}`;
      const META_TTL_MS = 30 * 60 * 1000;
      const cachedMeta = (globalThis as any).__jmCustomExamMetaCache as Map<string, { count: number; useExact: boolean; timestamp: number }> | undefined;
      const metaCache: Map<string, { count: number; useExact: boolean; timestamp: number }> =
        cachedMeta || ((globalThis as any).__jmCustomExamMetaCache = new Map());
      const metaInFlight: Map<string, Promise<{ count: number; useExact: boolean; timestamp: number }>> =
        (globalThis as any).__jmCustomExamMetaInFlight || ((globalThis as any).__jmCustomExamMetaInFlight = new Map());

      let meta = metaCache.get(metaCacheKey);
      if (!meta || Date.now() - meta.timestamp > META_TTL_MS) {
        let p = metaInFlight.get(metaCacheKey);
        if (!p) {
          p = (async () => {
            const { count: exactCount, error: exactErr } = await supabase
              .from("questions")
              .select("id", { count: "exact", head: true })
              .in("subjectName", exactVariants);

            if (!exactErr && typeof exactCount === "number" && exactCount > 0) {
              const info = { count: exactCount, useExact: true, timestamp: Date.now() };
              metaCache.set(metaCacheKey, info);
              return info;
            }

            // Fallback ilike HEAD count only if exact variants returned 0 (handles custom/renamed subject strings)
            const ilikePattern = subject.replace(/\s*\)\s*$/, "").trim();
            const { count: fuzzyCount } = await supabase
              .from("questions")
              .select("id", { count: "exact", head: true })
              .ilike("subjectName", `%${ilikePattern}%`)
              .not("subjectName", "ilike", "%আউটডেটেড%")
              .not("subjectName", "ilike", "%outdated%")
              .not("subjectName", "ilike", "%question bank%")
              .not("subjectName", "ilike", "%question_bank%")
              .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
              .not("subjectName", "ilike", "%প্রশ্নব্যাংক%");

            const info = { count: typeof fuzzyCount === "number" ? fuzzyCount : 0, useExact: false, timestamp: Date.now() };
            metaCache.set(metaCacheKey, info);
            return info;
          })().finally(() => {
            metaInFlight.delete(metaCacheKey);
          });
          metaInFlight.set(metaCacheKey, p);
        }
        meta = await p;
      }

      const totalCount = meta.count;
      if (totalCount <= 0) {
        return NextResponse.json({
          questions: [],
          totalPoolCount: 0,
          unseenCountRemaining: 0,
          cycleReset: false
        });
      }

      const ilikePattern = subject.replace(/\s*\)\s*$/, "").trim();
      let useBaseCols = false;

      // Helper to fetch ONLY a tiny slice [start, start + size - 1] from Supabase
      const fetchWindow = async (start: number, size: number): Promise<Question[]> => {
        const end = Math.min(totalCount - 1, start + size - 1);
        if (end < start) return [];

        const runQuery = (cols: string) => {
          let q = supabase
            .from("questions")
            .select(cols)
            .order("id", { ascending: true })
            .range(start, end);

          if (meta!.useExact) {
            q = q.in("subjectName", exactVariants);
          } else {
            q = q
              .ilike("subjectName", `%${ilikePattern}%`)
              .not("subjectName", "ilike", "%আউটডেটেড%")
              .not("subjectName", "ilike", "%outdated%")
              .not("subjectName", "ilike", "%question bank%")
              .not("subjectName", "ilike", "%question_bank%")
              .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
              .not("subjectName", "ilike", "%প্রশ্নব্যাংক%");
          }
          return q;
        };

        let { data, error } = await runQuery(useBaseCols ? QUESTIONS_SELECT_QUIZ_BASE : QUESTIONS_SELECT_QUIZ_FULL);
        if (error && !useBaseCols && isMissingMediaColumnError(error)) {
          useBaseCols = true;
          const fallbackRes = await runQuery(QUESTIONS_SELECT_QUIZ_BASE);
          data = fallbackRes.data as any;
          error = fallbackRes.error;
        }
        if (error || !data || data.length === 0) return [];
        return data.map(normalizeRawQuestion).filter((q) => !isQuestionBankSubject(q.subject));
      };

      const uniqueCustom: Question[] = [];
      const seenKeys = new Set<string>();
      const pushUnique = (items: Question[]) => {
        for (const q of items) {
          if (isQuestionBankSubject(q.subject)) continue;
          const key = `${q.id}:::${q.question.trim().toLowerCase()}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            uniqueCustom.push(q);
          }
        }
      };

      // Ultra-low-egress scattered random offset window sampling:
      // Even with 30,000+ or 500,000+ rows, transfers only ~15-65 rows total instead of scanning thousands!
      if (totalCount <= safeLimit * 2) {
        const allSmall = await fetchWindow(0, totalCount);
        pushUnique(allSmall);
      } else {
        const windowCount = safeLimit <= 10 ? 3 : safeLimit <= 20 ? 4 : 6;
        const windowSize = Math.ceil((safeLimit * 1.25) / windowCount);
        const bucketSize = Math.floor(totalCount / windowCount);

        const starts: number[] = [];
        for (let i = 0; i < windowCount; i++) {
          const bucketStart = i * bucketSize;
          const bucketEnd = i === windowCount - 1 ? totalCount : (i + 1) * bucketSize;
          const maxStart = Math.max(bucketStart, bucketEnd - windowSize);
          const randomStart = bucketStart + Math.floor(Math.random() * (maxStart - bucketStart + 1));
          starts.push(randomStart);
        }

        const batches = await Promise.all(starts.map((s) => fetchWindow(s, windowSize)));
        batches.forEach(pushUnique);

        // Rare edge-case top-up (at most 1 tiny extra window if duplicates slightly trimmed count)
        if (uniqueCustom.length < safeLimit) {
          const extraNeeded = safeLimit - uniqueCustom.length + 5;
          const maxExtraStart = Math.max(0, totalCount - extraNeeded);
          const extraStart = Math.floor(Math.random() * (maxExtraStart + 1));
          const extraBatch = await fetchWindow(extraStart, extraNeeded);
          pushUnique(extraBatch);
        }
      }

      const finalCustomQuestions = fisherYatesShuffle(uniqueCustom)
        .slice(0, safeLimit)
        .map(shuffleQuestionOptions);

      return NextResponse.json(
        {
          questions: finalCustomQuestions,
          totalPoolCount: totalCount,
          unseenCountRemaining: Math.max(0, totalCount - finalCustomQuestions.length),
          cycleReset: false
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    } else {
      const subject = searchParams.get("subject") || "all";
      if (isQuestionBankSubject(subject)) {
        return NextResponse.json({
          questions: [],
          totalPoolCount: 0,
          unseenCountRemaining: 0,
          cycleReset: false
        });
      }

      const cacheKey = `v2_subject_${subject.toLowerCase()}`;
      const cached = serverQuizCache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS && cached.questions.length > 0) {
        candidatePool = [...cached.questions];
      } else {
        let fetched: Question[] = [];
        try {
          const supabase = getSupabase();
          if (supabase) {
            const runSubjectQuery = (cols: string) => {
              let q = supabase
                .from("questions")
                .select(cols)
                .not("subjectName", "ilike", "%আউটডেটেড%")
                .not("subjectName", "ilike", "%outdated%")
                .not("subjectName", "ilike", "%question bank%")
                .not("subjectName", "ilike", "%question_bank%")
                .not("subjectName", "ilike", "%প্রশ্ন ব্যাংক%")
                .not("subjectName", "ilike", "%প্রশ্নব্যাংক%")
                .limit(60);

              if (subject !== "all" && subject.trim() !== "") {
                q = q.ilike("subjectName", `%${subject}%`);
              }
              return q;
            };

            let { data, error } = await runSubjectQuery(QUESTIONS_SELECT_QUIZ_FULL);
            if (error && isMissingMediaColumnError(error)) {
              const fallbackRes = await runSubjectQuery(QUESTIONS_SELECT_QUIZ_BASE);
              data = fallbackRes.data as any;
              error = fallbackRes.error;
            }
            if (!error && data && data.length > 0) {
              fetched = data
                .map(normalizeRawQuestion)
                .filter(q => !isQuestionBankSubject(q.subject));
            }
          }
        } catch (e) {
          console.warn("Error querying questions from Supabase:", e);
        }

        const fallback = QUIZ_QUESTIONS.filter(q => {
          if (isQuestionBankSubject(q.subject || q.subjectName || "")) return false;
          if (subject === "all") return true;
          return isSubjectMatch(q.subject || "", subject);
        }).map(normalizeRawQuestion);

        const merged = (fetched.length > 0 ? fetched : fallback).filter(
          q => !isQuestionBankSubject(q.subject)
        );
        if (merged.length > 0) {
          serverQuizCache.set(cacheKey, { questions: merged, timestamp: Date.now() });
        }
        candidatePool = (merged.length > 0 ? merged : QUIZ_QUESTIONS.map(normalizeRawQuestion)).filter(
          q => !isQuestionBankSubject(q.subject)
        );
      }
    }

    // Step A: Deduplicate candidate pool (strictly excluding Question Bank questions)
    const uniqueCandidates: Question[] = [];
    const dedupKeys = new Set<string>();
    for (const q of candidatePool) {
      if (isQuestionBankSubject(q.subject)) continue;
      const key = `${q.id}:::${q.question.trim().toLowerCase()}`;
      if (!dedupKeys.has(key)) {
        dedupKeys.add(key);
        uniqueCandidates.push(q);
      }
    }

    // Step B: Partition into unseen (preferred) vs already seen (excluded)
    const unseenCandidates = uniqueCandidates.filter(q => {
      const idStr = String(q.id);
      const text = q.question.trim().toLowerCase();
      return !excludeIds.has(idStr) && !excludeIds.has(text);
    });

    const seenCandidates = uniqueCandidates.filter(q => {
      const idStr = String(q.id);
      const text = q.question.trim().toLowerCase();
      return excludeIds.has(idStr) || excludeIds.has(text);
    });

    const shuffledUnseen = fisherYatesShuffle(unseenCandidates);
    const shuffledSeen = fisherYatesShuffle(seenCandidates);

    let selectedQuestions: Question[] = [];
    let cycleReset = false;

    if (shuffledUnseen.length >= limit) {
      // Ideal case: Plenty of unseen questions! Pick exclusively from unseen
      selectedQuestions = shuffledUnseen.slice(0, limit);
    } else {
      // The unseen pool is nearly exhausted (or smaller than limit).
      // Take all remaining unseen questions, then fill remaining spots from shuffled seen questions.
      selectedQuestions = [
        ...shuffledUnseen,
        ...shuffledSeen.slice(0, Math.max(0, limit - shuffledUnseen.length))
      ];
      cycleReset = true; // Signal client that all questions have been seen and cycle can reset
    }

    // If still less than limit for any reason, re-shuffle candidate pool
    if (selectedQuestions.length < limit && uniqueCandidates.length > 0) {
      const remainingNeeded = limit - selectedQuestions.length;
      const alreadyPickedIds = new Set(selectedQuestions.map(q => q.id));
      const poolShuffled = fisherYatesShuffle(uniqueCandidates.filter(q => !alreadyPickedIds.has(q.id)));
      selectedQuestions = [...selectedQuestions, ...poolShuffled.slice(0, remainingNeeded)];
    }

    // Step C: Shuffle options for EVERY selected question
    const finalQuestions = selectedQuestions.map(shuffleQuestionOptions);

    return NextResponse.json({
      questions: finalQuestions,
      totalPoolCount: uniqueCandidates.length,
      unseenCountRemaining: Math.max(0, unseenCandidates.length - finalQuestions.length),
      cycleReset
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal Server Error" }, { status: 500 });
  }
}
