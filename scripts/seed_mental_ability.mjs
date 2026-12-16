import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import {
  exactDedupKey,
  stemOptionsKey,
  mediaHashOf,
  scoreRecord,
} from "./mental_ability_utils.mjs";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cqwssqcpxrwkivrrmuou.supabase.co").trim();
const SUPABASE_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_LmhA6lMdI1LwZ4SnCaiPMg_0Fu5Saze").trim();

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function fetchAllMentalRows(selectCols) {
  const all = [];
  let from = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await supabase
      .from("questions")
      .select(selectCols)
      .ilike("subjectName", "%Mental%")
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) throw new Error(`Supabase fetch error: ${error.message}`);
    if (!data || data.length === 0) break;
    all.push(...data);
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return all;
}

async function run() {
  const allPath = path.resolve(process.cwd(), "scripts/mental_ability_all.json");
  const fallbackPath = path.resolve(process.cwd(), "scripts/mental_ability_mcqs.json");
  const jsonPath = fs.existsSync(allPath) ? allPath : fallbackPath;
  const mcqs = JSON.parse(fs.readFileSync(jsonPath, "utf8"));

  console.log(`Loaded ${mcqs.length} Mental Ability MCQs from ${path.basename(jsonPath)}.`);

  // 1. Check SVG/media columns in Supabase
  const { error: colErr } = await supabase
    .from("questions")
    .select("questionImage, optionImages, explanationImage")
    .limit(1);

  if (colErr) {
    console.error("Supabase media columns missing:", colErr.message);
    process.exit(1);
  }

  // 2. Find current MAX(id)
  const { data: maxRows, error: maxErr } = await supabase
    .from("questions")
    .select("id")
    .order("id", { ascending: false })
    .limit(1);

  if (maxErr) {
    console.error("Failed to fetch max id:", maxErr.message);
    process.exit(1);
  }
  let nextId = (Number(maxRows?.[0]?.id) || 0) + 1;

  // 3. Paginate ALL existing Mental Ability rows
  const existingRows = await fetchAllMentalRows(
    "id, subjectName, questionText, options, correctOptionIndex, explanation, questionImage, optionImages, explanationImage"
  );

  const existingByExact = new Map();
  const existingByStemOpts = new Map();
  const existingByStemMedia = new Map();

  for (const row of existingRows) {
    const eKey = exactDedupKey(row);
    if (!existingByExact.has(eKey)) existingByExact.set(eKey, row);

    const soKey = stemOptionsKey(row);
    const m = mediaHashOf(row);
    if (!existingByStemOpts.has(soKey)) {
      existingByStemOpts.set(soKey, row);
    } else if (m) {
      existingByStemOpts.set(`${soKey}::${m}`, row);
    }

    const ns = (row.questionText ? eKey.split("::")[0] : "");
    if (ns.length >= 25) {
      const smKey = `${ns}::${m}`;
      const list = existingByStemMedia.get(smKey) || [];
      list.push(row);
      existingByStemMedia.set(smKey, list);
    }
  }

  console.log(`Existing Mental Ability rows in DB: ${existingRows.length} (nextId=${nextId})`);

  const toInsert = [];
  const toPatchMedia = [];

  for (const item of mcqs) {
    const eKey = exactDedupKey(item);
    const soKey = stemOptionsKey(item);
    const m = mediaHashOf(item);
    const [ns, normOptStr] = eKey.split("::");

    let existing = existingByExact.get(eKey);
    if (!existing) {
      const candidate = existingByStemOpts.get(soKey);
      if (candidate) {
        const candMedia = mediaHashOf(candidate);
        if (!m || !candMedia || m === candMedia) {
          existing = candidate;
        }
      }
    }
    if (!existing && ns.length >= 25) {
      const list = existingByStemMedia.get(`${ns}::${m}`) || [];
      const optsA = new Set(normOptStr.split("|").filter(Boolean));
      existing = list.find((other) => {
        const otherOpts = exactDedupKey(other).split("::")[1].split("|").filter(Boolean);
        let overlap = 0;
        for (const o of otherOpts) if (optsA.has(o)) overlap++;
        return overlap >= 2;
      });
    }

    if (existing) {
      const needsPatch =
        (item.questionImage && !existing.questionImage) ||
        (item.explanationImage && !existing.explanationImage) ||
        (Array.isArray(item.optionImages) &&
          item.optionImages.some(Boolean) &&
          (!Array.isArray(existing.optionImages) || !existing.optionImages.some(Boolean)));

      if (needsPatch && scoreRecord(item) > scoreRecord(existing)) {
        toPatchMedia.push({ id: existing.id, item });
      }
      continue;
    }

    const row = {
      id: nextId++,
      subjectName: item.subjectName || "Mental Ability",
      questionText: item.questionText.trim(),
      options: item.options,
      correctOptionIndex: item.correctOptionIndex,
      explanation: item.explanation || null,
    };

    if (item.questionImage) row.questionImage = item.questionImage;
    if (Array.isArray(item.optionImages) && item.optionImages.some(Boolean)) {
      row.optionImages = item.optionImages;
    }
    if (item.explanationImage) row.explanationImage = item.explanationImage;

    // Register in maps to avoid intra-run duplicates
    existingByExact.set(eKey, row);
    if (!existingByStemOpts.has(soKey)) existingByStemOpts.set(soKey, row);
    else if (m) existingByStemOpts.set(`${soKey}::${m}`, row);

    toInsert.push(row);
  }

  console.log(`Prepared ${toInsert.length} new rows to insert, ${toPatchMedia.length} existing rows to patch SVG media.`);

  // 4. Insert in batches of 50
  let insertedCount = 0;
  for (let i = 0; i < toInsert.length; i += 50) {
    const batch = toInsert.slice(i, i + 50);
    const { data, error } = await supabase.from("questions").insert(batch).select("id");
    if (error) {
      console.error(`Insert batch error (${i}..${i + batch.length}):`, error.message);
      process.exit(1);
    }
    insertedCount += data?.length || batch.length;
  }

  // 5. Patch missing SVG media onto existing rows
  let patchedCount = 0;
  for (const { id, item } of toPatchMedia) {
    const patch = {};
    if (item.questionImage) patch.questionImage = item.questionImage;
    if (Array.isArray(item.optionImages) && item.optionImages.some(Boolean)) {
      patch.optionImages = item.optionImages;
    }
    if (item.explanationImage) patch.explanationImage = item.explanationImage;

    const { error } = await supabase.from("questions").update(patch).eq("id", id);
    if (error) {
      console.error(`Patch error for id=${id}:`, error.message);
    } else {
      patchedCount++;
    }
  }

  const { count: finalCount } = await supabase
    .from("questions")
    .select("*", { count: "exact", head: true })
    .ilike("subjectName", "%Mental%");

  console.log("---- Seed Summary ----");
  console.log(`Inserted new rows: ${insertedCount}`);
  console.log(`Patched SVG media on existing rows: ${patchedCount}`);
  console.log(`Total Mental Ability rows now in Supabase: ${finalCount}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
