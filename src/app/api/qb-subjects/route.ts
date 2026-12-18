import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";
import { DEFAULT_QB_SUBJECTS, SubCategoryItem } from "@/src/lib/courses_and_subjects";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const PRO_SECTION_DATA_FILE = path.join(process.cwd(), "src", "data", "pro_section_data.json");
const TMP_CACHE_FILE = path.join("/tmp", "jobmaster_qb_subjects_cache.json");
const CLOUD_KV_URL = "https://kvdb.io/A84N9zB1K2m0P3L4x5Q6/jobmaster_qb_subjects_v1";

let memoryQbSubjectsCache: SubCategoryItem[] | null = null;
const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

function sanitizeList(raw: any[]): SubCategoryItem[] {
  return raw
    .filter((s: any) => s && s.name && String(s.name).trim() !== "")
    .map((s: any, idx: number) => ({
      id: String(s.id || `qb_sub_${idx + 1}`),
      name: String(s.name).trim(),
      sub: String(s.sub || ""),
      serial: Number(s.serial) || idx + 1,
      subCategories2: Array.isArray(s.subCategories2) ? s.subCategories2 : [],
    }))
    .sort((a, b) => (a.serial || 999) - (b.serial || 999));
}

function loadFromDiskFile(filePath: string): SubCategoryItem[] | null {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return sanitizeList(parsed);
      }
    }
  } catch (e) {
    console.warn(`Note reading disk file ${filePath}:`, e);
  }
  return null;
}

function saveToDiskFile(filePath: string, items: SubCategoryItem[]) {
  try {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(items, null, 2), "utf-8");
  } catch (e) {
    // Expected on read-only environments
  }
}

async function loadFromKvStore(): Promise<SubCategoryItem[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const res = await fetch(CLOUD_KV_URL, { cache: "no-store", signal: controller.signal });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) {
        return sanitizeList(data);
      }
    }
  } catch (e: any) {
    if (e?.name !== "AbortError") {
      // Optional KV fallback unavailable; fall back silently to disk/memory/default
    }
  } finally {
    clearTimeout(timer);
  }
  return null;
}

async function saveToKvStore(items: SubCategoryItem[]) {
  try {
    await fetch(CLOUD_KV_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(items),
    });
  } catch (e) {
    console.warn("Error writing qb_subjects to KV store:", e);
  }
}

function loadSeedFromProSectionFile(): SubCategoryItem[] | null {
  try {
    if (fs.existsSync(PRO_SECTION_DATA_FILE)) {
      const raw = fs.readFileSync(PRO_SECTION_DATA_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const qbItem = parsed.find(
          (p: any) => p.id === "pro-question-bank" || p.name?.trim() === "প্রশ্ন ব্যাংক"
        );
        if (qbItem && Array.isArray(qbItem.subSubjects) && qbItem.subSubjects.length > 0) {
          return sanitizeList(qbItem.subSubjects);
        }
      }
    }
  } catch {}
  return null;
}

export async function GET() {
  try {
    const supabase = getSupabase();
    if (supabase) {
      try {
        const { data: configData } = await supabase
          .from("app_config")
          .select("value")
          .eq("key", "qb_subjects")
          .maybeSingle();

        if (configData && Array.isArray(configData.value)) {
          const list = sanitizeList(configData.value);
          memoryQbSubjectsCache = list;
          saveToDiskFile(TMP_CACHE_FILE, list);
          return NextResponse.json(
            { subjects: list, source: "supabase_app_config" },
            { headers: NO_STORE_HEADERS }
          );
        }

        // First-time seed from legacy pro_section if qb_subjects doesn't exist yet in app_config
        const { data: legacyPro } = await supabase
          .from("app_config")
          .select("value")
          .eq("key", "pro_section")
          .maybeSingle();

        if (legacyPro && Array.isArray(legacyPro.value)) {
          const qbLegacy = legacyPro.value.find(
            (p: any) => p.id === "pro-question-bank" || p.name?.trim() === "প্রশ্ন ব্যাংক"
          );
          if (qbLegacy && Array.isArray(qbLegacy.subSubjects) && qbLegacy.subSubjects.length > 0) {
            const seeded = sanitizeList(qbLegacy.subSubjects);
            memoryQbSubjectsCache = seeded;
            saveToDiskFile(TMP_CACHE_FILE, seeded);
            return NextResponse.json(
              { subjects: seeded, source: "legacy_pro_seed" },
              { headers: NO_STORE_HEADERS }
            );
          }
        }
      } catch (sbErr) {
        console.warn("Supabase qb_subjects query note:", sbErr);
      }
    }

    const kvCached = await loadFromKvStore();
    if (kvCached) {
      memoryQbSubjectsCache = kvCached;
      saveToDiskFile(TMP_CACHE_FILE, kvCached);
      return NextResponse.json({ subjects: kvCached, source: "kv" }, { headers: NO_STORE_HEADERS });
    }

    const diskCached = loadFromDiskFile(TMP_CACHE_FILE);
    if (diskCached) {
      memoryQbSubjectsCache = diskCached;
      return NextResponse.json({ subjects: diskCached, source: "disk" }, { headers: NO_STORE_HEADERS });
    }

    if (memoryQbSubjectsCache) {
      return NextResponse.json(
        { subjects: memoryQbSubjectsCache, source: "memory" },
        { headers: NO_STORE_HEADERS }
      );
    }

    const fileSeed = loadSeedFromProSectionFile();
    if (fileSeed && fileSeed.length > 0) {
      return NextResponse.json({ subjects: fileSeed, source: "default" }, { headers: NO_STORE_HEADERS });
    }

    return NextResponse.json(
      { subjects: DEFAULT_QB_SUBJECTS, source: "default" },
      { headers: NO_STORE_HEADERS }
    );
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch question bank subjects" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawItems = Array.isArray(body) ? body : Array.isArray(body?.subjects) ? body.subjects : null;

    if (!rawItems) {
      return NextResponse.json({ error: "Invalid question bank subjects data" }, { status: 400 });
    }

    const sorted = sanitizeList(rawItems).map((item, idx) => ({
      ...item,
      serial: idx + 1,
    }));

    memoryQbSubjectsCache = sorted;
    saveToDiskFile(TMP_CACHE_FILE, sorted);
    await saveToKvStore(sorted);

    try {
      const supabase = getSupabase();
      if (supabase) {
        await supabase.from("app_config").upsert(
          {
            key: "qb_subjects",
            value: sorted,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        );
      }
    } catch (sbErr) {
      console.warn("Supabase qb_subjects POST note:", sbErr);
    }

    return NextResponse.json({ success: true, subjects: sorted });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update question bank subjects" },
      { status: 500 }
    );
  }
}
