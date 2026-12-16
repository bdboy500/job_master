import crypto from "node:crypto";

const BN_DIGITS = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };
const toAsciiDigits = (s) => String(s || "").replace(/[০-৯]/g, (d) => BN_DIGITS[d] || d);

export function cleanQuestionText(raw) {
  let s = String(raw || "").trim().replace(/\s+/g, " ");
  // Strip leading question numbering like "১. ", "12. ", "৪) " while keeping decimals/fractions intact
  s = s.replace(/^[০-৯0-9]{1,3}[\.\)]\s+/, "");
  return s.trim();
}

export function normStem(raw) {
  let s = cleanQuestionText(raw);
  // Repeatedly strip trailing source/exam/model-test tags for duplicate comparison
  const tailTag = /\s*[\(\[](?:[^)\]]*(?:বিসিএস|BCS|Bank|ব্যাংক|BB|BKB|DBBL|PO|SO|AD|MTO|Practice|Model Test|প্রাথমিক|শিক্ষক|অফিসার|নিয়োগ|ঢাকা|অনার্স|KU|JU|RU|CU|DU|Unit|সিনিয়র|কম্পিউটার|পরিসংখ্যান|খাদ্য|টেলিফোন|অধিদপ্তর|সুষম|Web|Hard|Part|লিখিত|প্রিলি|বিশেষ|উদা|মানসিক|[০-৯0-9]{2,4})[^)\]]*)[\)\]]\s*$/i;
  for (let i = 0; i < 3; i++) {
    const next = s.replace(tailTag, "").trim();
    if (next === s) break;
    s = next;
  }
  s = toAsciiDigits(s).toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
  return s;
}

export function normOptions(opts) {
  if (!Array.isArray(opts)) return [];
  return opts.map((o) =>
    toAsciiDigits(String(o || ""))
      .replace(/^\s*[\(\[]?(?:[কখগঘabcd]|[০-৯0-9])[\.\)\]]\s*/i, "")
      .toLowerCase()
      .replace(/[\s\p{P}\p{S}]+/gu, "")
  );
}

export function mediaHashOf(item) {
  const qImg = typeof item.questionImage === "string" ? item.questionImage.trim() : "";
  const optImgs = Array.isArray(item.optionImages)
    ? item.optionImages.map((x) => (typeof x === "string" ? x.trim() : ""))
    : [];
  const joined = `${qImg}||${optImgs.join("|")}`;
  if (joined === "||" || !joined.replace(/\|/g, "")) return "";
  return crypto.createHash("sha1").update(joined).digest("hex").slice(0, 16);
}

export function exactDedupKey(item) {
  const s = normStem(item.questionText);
  const o = normOptions(item.options).join("|");
  const m = mediaHashOf(item);
  return `${s}::${o}::${m}`;
}

export function stemOptionsKey(item) {
  return `${normStem(item.questionText)}::${normOptions(item.options).join("|")}`;
}

export function scoreRecord(item) {
  let score = 0;
  if (item.questionImage) score += 100;
  if (Array.isArray(item.optionImages) && item.optionImages.some(Boolean)) score += 100;
  if (item.explanationImage) score += 20;
  if (item.explanation) score += Math.min(30, Math.floor(String(item.explanation).length / 15));
  return score;
}

export function validateSvg(svg, label) {
  const s = String(svg || "").trim();
  if (!s.startsWith("<svg") || !s.endsWith("</svg>")) {
    return `${label}: invalid SVG wrapper`;
  }
  if (/\bNaN\b|\bundefined\b/.test(s)) {
    return `${label}: contains NaN or undefined`;
  }
  const bytes = Buffer.byteLength(s, "utf8");
  if (bytes >= 4096) {
    return `${label}: SVG too large (${bytes} bytes >= 4096)`;
  }
  return null;
}

export function normalizeAndValidateItem(raw, idxLabel = "item") {
  const errors = [];
  const questionText = cleanQuestionText(raw.questionText);
  if (!questionText) errors.push(`${idxLabel}: empty questionText`);

  const hasOptImgs = Array.isArray(raw.optionImages) && raw.optionImages.length === 4;
  const options = Array.isArray(raw.options) ? raw.options.map((o) => String(o ?? "").trim()) : [];
  const hasEmptyOptWithoutImg = options.some((o, i) => !o && !(hasOptImgs && raw.optionImages[i]));
  if (options.length !== 4 || hasEmptyOptWithoutImg) {
    errors.push(`${idxLabel}: invalid options (${JSON.stringify(raw.options)})`);
  }

  const idx = Number(raw.correctOptionIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx > 3) {
    errors.push(`${idxLabel}: invalid correctOptionIndex (${raw.correctOptionIndex})`);
  }

  const item = {
    subjectName: "Mental Ability",
    questionText,
    options,
    correctOptionIndex: idx,
    explanation: raw.explanation ? String(raw.explanation).trim() : null,
  };

  if (raw.questionImage && String(raw.questionImage).trim()) {
    const qImg = String(raw.questionImage).trim();
    const err = validateSvg(qImg, `${idxLabel}.questionImage`);
    if (err) errors.push(err);
    else item.questionImage = qImg;
  }

  if (Array.isArray(raw.optionImages) && raw.optionImages.some(Boolean)) {
    if (raw.optionImages.length !== 4) {
      errors.push(`${idxLabel}: optionImages must have length 4`);
    } else {
      const cleanedOptImgs = raw.optionImages.map((img, i) => {
        if (!img || !String(img).trim()) return null;
        const s = String(img).trim();
        const err = validateSvg(s, `${idxLabel}.optionImages[${i}]`);
        if (err) errors.push(err);
        return s;
      });
      item.optionImages = cleanedOptImgs;
    }
  }

  if (raw.explanationImage && String(raw.explanationImage).trim()) {
    const eImg = String(raw.explanationImage).trim();
    const err = validateSvg(eImg, `${idxLabel}.explanationImage`);
    if (err) errors.push(err);
    else item.explanationImage = eImg;
  }

  return { item, errors };
}

export function deduplicateDataset(items) {
  // Pass 1: exact (stem + options + mediaHash)
  const byExact = new Map();
  let exactDupes = 0;
  for (const item of items) {
    const k = exactDedupKey(item);
    const prev = byExact.get(k);
    if (!prev) {
      byExact.set(k, item);
    } else {
      exactDupes++;
      if (scoreRecord(item) > scoreRecord(prev)) {
        byExact.set(k, item);
      }
    }
  }

  // Pass 2: if same stem + same options exists both WITH and WITHOUT diagram media, keep the richer one
  const byStemOpts = new Map();
  let mediaUpgradeDupes = 0;
  for (const item of byExact.values()) {
    const m = mediaHashOf(item);
    const soKey = stemOptionsKey(item);
    const existing = byStemOpts.get(soKey);
    if (!existing) {
      byStemOpts.set(soKey, item);
    } else {
      const existingMedia = mediaHashOf(existing);
      // Only collapse if one has no media or both have identical media
      if (!m || !existingMedia || m === existingMedia) {
        mediaUpgradeDupes++;
        if (scoreRecord(item) > scoreRecord(existing)) {
          byStemOpts.set(soKey, item);
        }
      } else {
        // Different diagrams with identical generic stem+options -> preserve separately!
        byStemOpts.set(`${soKey}::${m}`, item);
      }
    }
  }

  // Pass 3: if long stem (len>=25) + identical mediaHash + at least 2 overlapping normalized options -> near-duplicate
  const byStemMedia = new Map();
  let nearDupes = 0;
  for (const item of byStemOpts.values()) {
    const ns = normStem(item.questionText);
    const m = mediaHashOf(item);
    if (ns.length < 25) {
      byStemMedia.set(`${ns}::${normOptions(item.options).join("|")}::${m}`, item);
      continue;
    }
    const smKey = `${ns}::${m}`;
    const list = byStemMedia.get(smKey) || [];
    const optsA = new Set(normOptions(item.options).filter(Boolean));
    const dupIdx = list.findIndex((other) => {
      const optsB = normOptions(other.options).filter(Boolean);
      let overlap = 0;
      for (const o of optsB) if (optsA.has(o)) overlap++;
      return overlap >= 2;
    });
    if (dupIdx === -1) {
      list.push(item);
      byStemMedia.set(smKey, list);
    } else {
      nearDupes++;
      if (scoreRecord(item) > scoreRecord(list[dupIdx])) {
        list[dupIdx] = item;
      }
    }
  }

  const unique = [];
  for (const val of byStemMedia.values()) {
    if (Array.isArray(val)) unique.push(...val);
    else unique.push(val);
  }

  return {
    unique,
    exactDupes,
    mediaUpgradeDupes: mediaUpgradeDupes + nearDupes,
  };
}
