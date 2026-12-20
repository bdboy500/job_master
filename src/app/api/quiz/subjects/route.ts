import { NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface CanonicalSubjectConfig {
  name: string;
  bnName: string;
  variants: string[];
}

const CANONICAL_SUBJECTS: CanonicalSubjectConfig[] = [
  { name: "Bangla Literature", bnName: "বাংলা সাহিত্য", variants: ["Bangla Literature"] },
  { name: "Bangla Grammer", bnName: "বাংলা ব্যাকরণ", variants: ["Bangla Grammer", "Bangla Grammar"] },
  { name: "English Literature", bnName: "ইংরেজি সাহিত্য", variants: ["English Literature"] },
  { name: "English Grammer", bnName: "ইংরেজি ব্যাকরণ", variants: ["English Grammer", "English Grammar"] },
  { name: "Bangladesh Affairs", bnName: "বাংলাদেশ বিষয়াবলী", variants: ["Bangladesh Affairs"] },
  { name: "International Affairs", bnName: "আন্তর্জাতিক বিষয়াবলী", variants: ["International Affairs"] },
  { name: "Geography", bnName: "ভূগোল ও পরিবেশ", variants: ["Geography"] },
  { name: "General Science", bnName: "সাধারণ বিজ্ঞান", variants: ["General Science"] },
  { name: "Technology", bnName: "তথ্যপ্রযুক্তি", variants: ["Technology"] },
  { name: "Mathematics (Arithmetic)", bnName: "গণিত (পাটিগণিত)", variants: ["Mathematics (Arithmetic)"] },
  { name: "Mathematics (Algebra)", bnName: "গণিত (বীজগণিত)", variants: ["Mathematics (Algebra)", "Mathematics (Algebra )"] },
  { name: "Mathematics (Geometry)", bnName: "গণিত (জ্যামিতি)", variants: ["Mathematics (Geometry)"] },
  { name: "Trigonometry", bnName: "গণিত (ত্রিকোণমিতি)", variants: ["Trigonometry"] },
  { name: "Mental Ability", bnName: "মানসিক দক্ষতা", variants: ["Mental Ability"] },
  { name: "Good Governance", bnName: "নৈতিকতা ও সুশাসন", variants: ["Good Governance"] },
  { name: "Physics", bnName: "পদার্থবিজ্ঞান", variants: ["Physics"] },
  { name: "Chemistry", bnName: "রসায়ন", variants: ["Chemistry"] },
  { name: "Biology", bnName: "জীববিজ্ঞান", variants: ["Biology"] },
  { name: "Recent & Updated", bnName: "সাম্প্রতিক ও আপডেটেড", variants: ["Recent & Updated", "Recent & Update"] },
];

export interface ServerSubjectSummary {
  name: string;
  bnName: string;
  count: number;
}

// Long-lived server cache + in-flight dedupe so thousands of concurrent users trigger 1 zero-egress HEAD check per 6 hours
let cachedSubjects: { data: ServerSubjectSummary[]; timestamp: number } | null = null;
let inFlightSubjectsPromise: Promise<ServerSubjectSummary[]> | null = null;
const SUBJECTS_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const REFRESH_COOLDOWN_MS = 60 * 1000; // Prevent refresh spam under high traffic

async function fetchSubjectCountsHeadOnly(): Promise<ServerSubjectSummary[]> {
  const supabase = getSupabase();
  if (!supabase) {
    throw new Error("Database not configured");
  }

  // HEAD-only exact counts return 0 row bytes (near-zero egress even with 30,000+ or 500,000+ rows)
  const results = await Promise.all(
    CANONICAL_SUBJECTS.map(async (subj) => {
      try {
        const { count, error } = await supabase
          .from("questions")
          .select("id", { count: "exact", head: true })
          .in("subjectName", subj.variants);

        if (error) return null;
        const safeCount = typeof count === "number" ? count : 0;
        if (safeCount <= 0) return null;
        return {
          name: subj.name,
          bnName: subj.bnName,
          count: safeCount,
        } as ServerSubjectSummary;
      } catch {
        return null;
      }
    })
  );

  return results.filter((item): item is ServerSubjectSummary => item !== null && item.count > 0);
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const forceRefresh = searchParams.get("refresh") === "1";
    const now = Date.now();

    // Serve cached subjects immediately if within TTL (or within refresh cooldown to protect DB from spikes)
    if (cachedSubjects && cachedSubjects.data.length > 0) {
      const age = now - cachedSubjects.timestamp;
      if ((!forceRefresh && age < SUBJECTS_CACHE_TTL_MS) || (forceRefresh && age < REFRESH_COOLDOWN_MS)) {
        return NextResponse.json(
          { subjects: cachedSubjects.data, cached: true },
          {
            headers: {
              "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
            },
          }
        );
      }
    }

    // Deduplicate concurrent cold-start requests across simultaneous users
    if (!inFlightSubjectsPromise) {
      inFlightSubjectsPromise = fetchSubjectCountsHeadOnly()
        .then((subjects) => {
          if (subjects.length > 0) {
            cachedSubjects = { data: subjects, timestamp: Date.now() };
          }
          return subjects;
        })
        .finally(() => {
          inFlightSubjectsPromise = null;
        });
    }

    const subjects = await inFlightSubjectsPromise;
    return NextResponse.json(
      { subjects, cached: false },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch (err: any) {
    if (cachedSubjects && cachedSubjects.data.length > 0) {
      return NextResponse.json(
        { subjects: cachedSubjects.data, cached: true },
        {
          headers: {
            "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
          },
        }
      );
    }
    return NextResponse.json(
      { subjects: [], error: err?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
