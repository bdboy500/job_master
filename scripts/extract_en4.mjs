import fs from "fs";
import path from "path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { bijoyToUnicode } from "./bijoy_to_unicode.mjs";

const OUT_DIR = "/tmp/jm_en4_extracted";
fs.mkdirSync(OUT_DIR, { recursive: true });

export const EN4_MANIFEST = [
  {
    id: "E1",
    file: "Parts_of_Speech__Noun__1c0115f2.pdf",
    subject: "English Language",
    subjectBn: "ইংরেজি ভাষা",
    theme: "maroon",
    lectureNum: "01",
    lectureNumBn: "০১",
    title: "Parts of Speech (Noun)",
    slug: "english-language-lecture-01-parts-of-speech-noun",
    coverItems: [
      "Parts of Speech Overview",
      "Types of Noun & Differences",
      "Countable & Uncountable Noun",
      "Identification & Previous Questions",
    ],
  },
  {
    id: "E2",
    file: "Parts_of_Speech__Pronoun__c274cc60.pdf",
    subject: "English Language",
    subjectBn: "ইংরেজি ভাষা",
    theme: "maroon",
    lectureNum: "02",
    lectureNumBn: "০২",
    title: "Parts of Speech (Pronoun)",
    slug: "english-language-lecture-02-parts-of-speech-pronoun",
    coverItems: [
      "Kinds of Pronoun (8 Types)",
      "Personal Pronoun Case Chart",
      "Rules & Differences",
      "Previous Exam Questions (BCS, Primary, NTRCA)",
    ],
  },
  {
    id: "L1",
    file: "Period_of_English_Literature_6fdf539f.pdf",
    subject: "English Literature",
    subjectBn: "ইংরেজি সাহিত্য",
    theme: "green",
    lectureNum: "01",
    lectureNumBn: "০১",
    title: "Period of English Literature",
    slug: "english-literature-lecture-01-period-of-english-literature",
    coverItems: [
      "Periods of English Literature",
      "Brief Information & Mnemonics",
      "Important Authors by Period",
      "Previous Exam Questions",
    ],
  },
  {
    id: "L2",
    file: "The_Old_English_and_Middle_English_Period_92456da8.pdf",
    subject: "English Literature",
    subjectBn: "ইংরেজি সাহিত্য",
    theme: "green",
    lectureNum: "02",
    lectureNumBn: "০২",
    title: "The Old English & Middle English Period",
    slug: "english-literature-lecture-02-old-and-middle-english-period",
    coverItems: [
      "The Old English Period (450–1066)",
      "Beowulf, Caedmon, Bede & King Alfred",
      "The Middle English Period (1066–1500)",
      "Chaucer, Wycliffe, Malory, Dante & MCQs",
    ],
  },
];

function isBijoyStyle(style) {
  if (!style) return false;
  const a = style.ascent || 0;
  const d = style.descent || 0;
  return Math.abs(a - 0.8) < 0.025 && (Math.abs(d) < 0.015 || Math.abs(d - 0.2) < 0.025);
}

function looksLikeBijoy(str) {
  if (/[\u0980-\u09FF]/.test(str)) return false;
  return /[†‡ˆ‰ŠŒŽš›œžŸ¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿμ]/.test(str);
}

function mapBulletGlyph(ch) {
  if (!ch) return null;
  if (/^[\uf0fc\uf0d6\u2713\u2714\uf0fe\u2611]$/.test(ch)) return "✓";
  if (/^[\uf0b7\uf06e\u2022\u25cf]$/.test(ch)) return "•";
  if (/^[\uf0d8\u27a2\u25ba\u25b8\uf076\u2756\uf0e8\uf0f0]$/.test(ch)) return "▸";
  if (/^[\uf0a7\u25aa\u25a0\uf02a]$/.test(ch)) return "▪";
  if (/^[\uf04e\u272a\u272f\u2605]$/.test(ch)) return "★";
  return null;
}

function convertItemText(str, forceBijoy) {
  if (!str) return "";
  const trimmed = str.trim();
  if (trimmed.length <= 2) {
    const mapped = mapBulletGlyph(trimmed);
    if (mapped) return mapped;
    if (/^[\uf000-\uf0ff]+$/.test(trimmed)) return "";
  }
  let cleaned = str
    .replace(/[\uf0fc\uf0d6\uf0fe]/g, "✓")
    .replace(/[\uf0b7\uf06e]/g, "•")
    .replace(/[\uf0d8\uf076\uf0e8\uf0f0]/g, "▸")
    .replace(/[\u27a2\u2756]/g, "▸")
    .replace(/[\uf04e]/g, "★")
    .replace(/[\uf000-\uf0ff]/g, "");

  if (forceBijoy || looksLikeBijoy(cleaned)) {
    if (!/[\u0980-\u09FF]/.test(cleaned)) {
      return bijoyToUnicode(cleaned.replace(/\u2014/g, "—").replace(/\u2013/g, "–"));
    }
  }
  return cleaned;
}

async function extractOne(entry) {
  const buf = new Uint8Array(fs.readFileSync(path.join("public/assets/aistudio", entry.file)));
  const doc = await pdfjsLib.getDocument({ data: buf, verbosity: 0 }).promise;
  const pages = [];
  let badMatches = 0;
  let bnCmapCount = 0;

  for (let pno = 2; pno <= doc.numPages; pno++) {
    const page = await doc.getPage(pno);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const styles = tc.styles || {};

    const rawItems = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue;
      const x = it.transform[4];
      const y = it.transform[5];
      const h = Math.abs(it.transform[3]) || Math.abs(it.transform[0]) || 12;
      if (y < 55 || y > vp.height - 20) continue;
      const style = styles[it.fontName];
      const bijoy = isBijoyStyle(style);
      const rawStr = it.str
        .replace(/[\uf0fc\uf0d6\uf0fe]/g, "✓")
        .replace(/[\uf0b7\uf06e]/g, "•")
        .replace(/[\uf0d8\uf076\uf0e8\uf0f0]/g, "▸")
        .replace(/[\u27a2\u2756]/g, "▸")
        .replace(/[\uf04e]/g, "★");
      if (!rawStr.trim()) continue;
      if (/[\u0980-\u09FF]/.test(rawStr)) bnCmapCount++;
      rawItems.push({ x, y, endX: x + (it.width || 0), h, raw: rawStr, isBijoy: bijoy });
    }

    rawItems.sort((a, b) => b.y - a.y || a.x - b.x);
    const lines = [];
    for (const it of rawItems) {
      let line = lines.find((l) => Math.abs(l.y - it.y) <= 6);
      if (!line) {
        line = { y: it.y, items: [] };
        lines.push(line);
      }
      line.items.push(it);
    }

    const outLines = [];
    for (const l of lines) {
      l.items.sort((a, b) => a.x - b.x);
      const merged = [];
      for (const it of l.items) {
        if (!merged.length) merged.push({ ...it });
        else {
          const prev = merged[merged.length - 1];
          const gap = it.x - prev.endX;
          if (prev.isBijoy === it.isBijoy && prev.isBijoy && gap < 3.0) {
            prev.raw += (gap > 1.8 && !prev.raw.endsWith(" ") && !it.raw.startsWith(" ") ? " " : "") + it.raw;
            prev.endX = Math.max(prev.endX, it.endX);
          } else merged.push({ ...it });
        }
      }
      const text = merged
        .map((r) => convertItemText(r.raw, r.isBijoy))
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
      if (!text) continue;
      if (/priyo\s*shikkhaloy|প্রিয়\s*শিক্ষালয়|02997782255|01971-?588988|scan\s*me|page\s*\|/i.test(text)) continue;
      if (text.match(/[†‡ˆ‰ŠŒŽš›œžŸ¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿμ]/)) {
        badMatches++;
      }
      outLines.push({ y: Math.round(l.y), text });
    }
    pages.push({ srcPage: pno, lines: outLines });
  }

  fs.writeFileSync(path.join(OUT_DIR, `${entry.id}.json`), JSON.stringify({ ...entry, srcTotalPages: doc.numPages, pages }, null, 2));
  console.log(`${entry.id}: ${pages.length} pages | badChars=${badMatches} | unicodeBnRuns=${bnCmapCount} | ${entry.slug}`);
}

(async () => {
  for (const e of EN4_MANIFEST) await extractOne(e);
})();
