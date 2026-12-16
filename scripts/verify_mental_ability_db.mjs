import { createClient } from "@supabase/supabase-js";
import {
  exactDedupKey,
  stemOptionsKey,
  mediaHashOf,
  scoreRecord,
  validateSvg,
} from "./mental_ability_utils.mjs";

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "https://cqwssqcpxrwkivrrmuou.supabase.co").trim();
const SUPABASE_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_LmhA6lMdI1LwZ4SnCaiPMg_0Fu5Saze").trim();

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function fetchAllMentalRows() {
  const all = [];
  let from = 0;
  const pageSize = 1000;
  while (true) {
    const { data, error } = await supabase
      .from("questions")
      .select("id, subjectName, questionText, options, correctOptionIndex, explanation, questionImage, optionImages, explanationImage")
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

async function main() {
  const autoClean = process.argv.includes("--clean");
  let rows = await fetchAllMentalRows();

  console.log(`Fetched ${rows.length} Mental Ability rows from Supabase.`);

  // Check for duplicates
  const seenExact = new Map();
  const duplicateIds = [];

  for (const row of rows) {
    const k = exactDedupKey(row);
    const prev = seenExact.get(k);
    if (!prev) {
      seenExact.set(k, row);
    } else {
      // Keep the higher-scored (or lower-id) row
      if (scoreRecord(row) > scoreRecord(prev)) {
        duplicateIds.push(prev.id);
        seenExact.set(k, row);
      } else {
        duplicateIds.push(row.id);
      }
    }
  }

  // Also check stem+options collisions where one lacks diagram media
  const seenStemOpts = new Map();
  const uniqueAfterPass2 = [];
  for (const row of seenExact.values()) {
    const soKey = stemOptionsKey(row);
    const m = mediaHashOf(row);
    const prev = seenStemOpts.get(soKey);
    if (!prev) {
      seenStemOpts.set(soKey, row);
      uniqueAfterPass2.push(row);
    } else {
      const prevM = mediaHashOf(prev);
      if (!m || !prevM || m === prevM) {
        if (scoreRecord(row) > scoreRecord(prev)) {
          duplicateIds.push(prev.id);
          seenStemOpts.set(soKey, row);
          const idx = uniqueAfterPass2.indexOf(prev);
          if (idx !== -1) uniqueAfterPass2[idx] = row;
        } else {
          duplicateIds.push(row.id);
        }
      } else {
        uniqueAfterPass2.push(row);
      }
    }
  }

  // Pass 3: long stem + identical media + >=2 overlapping options
  const seenStemMedia = new Map();
  for (const row of uniqueAfterPass2) {
    const [ns, normOptStr, m] = exactDedupKey(row).split("::");
    if (ns.length < 25) continue;
    const smKey = `${ns}::${m}`;
    const list = seenStemMedia.get(smKey) || [];
    const optsA = new Set(normOptStr.split("|").filter(Boolean));
    const matchIdx = list.findIndex((other) => {
      const optsB = exactDedupKey(other).split("::")[1].split("|").filter(Boolean);
      let overlap = 0;
      for (const o of optsB) if (optsA.has(o)) overlap++;
      return overlap >= 2;
    });
    if (matchIdx === -1) {
      list.push(row);
      seenStemMedia.set(smKey, list);
    } else {
      const prev = list[matchIdx];
      if (scoreRecord(row) > scoreRecord(prev)) {
        duplicateIds.push(prev.id);
        list[matchIdx] = row;
      } else {
        duplicateIds.push(row.id);
      }
    }
  }

  console.log(`Duplicate groups detected: ${duplicateIds.length}`);

  if (autoClean && duplicateIds.length > 0) {
    console.log(`Cleaning ${duplicateIds.length} duplicate row(s): ${duplicateIds.join(", ")}`);
    for (let i = 0; i < duplicateIds.length; i += 50) {
      const chunk = duplicateIds.slice(i, i + 50);
      const { error } = await supabase.from("questions").delete().in("id", chunk);
      if (error) {
        console.error("Failed deleting duplicate IDs:", error.message);
        process.exit(1);
      }
    }
    rows = await fetchAllMentalRows();
  }

  // Structural & SVG integrity audit on live rows
  let invalidRows = 0;
  let withQImg = 0;
  let withOptImg = 0;
  let withExpImg = 0;

  for (const r of rows) {
    let bad = false;
    if (!r.questionText || !String(r.questionText).trim()) bad = true;
    const hasOptImgs = Array.isArray(r.optionImages) && r.optionImages.length === 4;
    if (
      !Array.isArray(r.options) ||
      r.options.length !== 4 ||
      r.options.some((o, i) => !String(o || "").trim() && !(hasOptImgs && r.optionImages[i]))
    ) {
      bad = true;
    }
    if (!Number.isInteger(r.correctOptionIndex) || r.correctOptionIndex < 0 || r.correctOptionIndex > 3) bad = true;

    if (r.questionImage) {
      withQImg++;
      if (validateSvg(r.questionImage, `id=${r.id}.questionImage`)) bad = true;
    }
    if (Array.isArray(r.optionImages) && r.optionImages.some(Boolean)) {
      withOptImg++;
      r.optionImages.forEach((img, i) => {
        if (img && validateSvg(img, `id=${r.id}.optionImages[${i}]`)) bad = true;
      });
    }
    if (r.explanationImage) {
      withExpImg++;
      if (validateSvg(r.explanationImage, `id=${r.id}.explanationImage`)) bad = true;
    }
    if (bad) {
      invalidRows++;
      console.warn(`Invalid row detected: id=${r.id}`);
    }
  }

  // Re-verify exact duplicates after any cleanup
  const finalSeen = new Set();
  let remainingDupes = 0;
  for (const r of rows) {
    const k = exactDedupKey(r);
    if (finalSeen.has(k)) remainingDupes++;
    else finalSeen.add(k);
  }

  console.log("---- Supabase Live Verification Report ----");
  console.log(`Total Mental Ability rows in DB: ${rows.length}`);
  console.log(`Rows with questionImage SVG: ${withQImg}`);
  console.log(`Rows with optionImages SVG: ${withOptImg}`);
  console.log(`Rows with explanationImage SVG: ${withExpImg}`);
  console.log(`Remaining duplicates: ${remainingDupes}`);
  console.log(`Invalid rows: ${invalidRows}`);

  if (remainingDupes > 0 || invalidRows > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
