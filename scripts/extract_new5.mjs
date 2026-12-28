import fs from "fs";
import path from "path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { bijoyToUnicode } from "./bijoy_to_unicode.mjs";

const OUT_DIR = "/tmp/jm_new5_extracted";
fs.mkdirSync(OUT_DIR, { recursive: true });

export const NEW5_MANIFEST = [
  {
    num: 1,
    file: "____________________________________________________b0c0b4d4.pdf",
    subject: "বাংলা ভাষা",
    lectureNum: "০১",
    title: "ব্যাকরণের আলোচ্য বিষয়, ধ্বনি, বর্ণ ও ধ্বনি পরিবর্তন",
    slug: "bangla-language-lecture-01-byakoron-dhoni-borno",
    coverItems: ["ব্যাকরণের আলোচ্য বিষয়", "ধ্বনি ও বর্ণ", "ধ্বনির পরিবর্তন"],
  },
  {
    num: 2,
    file: "______412d5f1a.pdf",
    subject: "বাংলা ভাষা",
    lectureNum: "০২",
    title: "সন্ধি",
    slug: "bangla-language-lecture-02-sondhi",
    coverItems: ["স্বরসন্ধি", "ব্যঞ্জনসন্ধি", "বিসর্গ সন্ধি ও নিপাতনে সিদ্ধ সন্ধি"],
  },
  {
    num: 3,
    file: "_______________________7cbb4706.pdf",
    subject: "আন্তর্জাতিক বিষয়াবলী",
    lectureNum: "০১",
    title: "সাগর, মহাসাগর ও উপসাগর",
    slug: "international-affairs-lecture-01-sagor-mohasagor",
    coverItems: ["মহাসাগর, সাগর ও উপসাগর", "স্থলবেষ্টিত রাষ্ট্র ও দ্বীপসমূহ", "উপদ্বীপ, হ্রদ ও প্রণালি"],
  },
  {
    num: 4,
    file: "_______________________________3ad8fa8e.pdf",
    subject: "আন্তর্জাতিক বিষয়াবলী",
    lectureNum: "০২",
    title: "মহাদেশ পরিচিতি (এশিয়া মহাদেশ)",
    slug: "international-affairs-lecture-02-mohadesh-asia",
    coverItems: ["মহাদেশসমূহ ও এশিয়া পরিচিতি", "এশিয়ার আঞ্চলিক বিভাগ ও দেশসমূহ", "রাজনৈতিক ঘটনাপ্রবাহ ও বিগত প্রশ্নাবলি"],
  },
  {
    num: 5,
    file: "________________________________________________________________b2dee0cf.pdf",
    subject: "কম্পিউটার ও তথ্যপ্রযুক্তি",
    lectureNum: "০১",
    title: "কম্পিউটারের ইতিহাস, কম্পিউটারের প্রকারভেদ ও কম্পিউটারের প্রজন্ম",
    slug: "computer-ict-lecture-01-history-types-generation",
    coverItems: ["কম্পিউটারের ইতিহাস ও বৈশিষ্ট্য", "কম্পিউটারের প্রকারভেদ", "কম্পিউটারের প্রজন্ম"],
  },
];

// Detect SutonnyMJ / Bijoy ANSI font across both d=0.00 and d=0.20 PDF exports
function isBijoyStyle(style) {
  if (!style) return false;
  const a = style.ascent || 0;
  const d = style.descent || 0;
  return Math.abs(a - 0.8) < 0.025 && (Math.abs(d) < 0.015 || Math.abs(d - 0.2) < 0.025);
}

// Detect if string contains legacy Bijoy extended ANSI glyphs
function looksLikeBijoy(str) {
  if (/[\u0980-\u09FF]/.test(str)) return false;
  return /[†‡ˆ‰ŠŒŽš›œžŸ¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿμ]/.test(str);
}

// Detect Wingdings / Symbol bullet chars
function mapBulletGlyph(ch) {
  if (!ch) return null;
  if (/^[\uf0fc\uf0d6\u2713\u2714]$/.test(ch)) return "✓";
  if (/^[\uf0fe\u2611]$/.test(ch)) return "✓";
  if (/^[\uf0b7\uf06e\u2022\u25cf]$/.test(ch)) return "•";
  if (/^[\uf0d8\u27a2\u25ba\u25b8]$/.test(ch)) return "▸";
  if (/^[\uf076\u2756]$/.test(ch)) return "▸";
  if (/^[\uf0a7\u25aa\u25a0]$/.test(ch)) return "▪";
  return null;
}

// Clean old branding / footer / QR / promo noise
function isBrandingNoise(text) {
  const t = text.trim();
  if (!t) return true;
  if (
    /priyo\s*shikkhaloy|priyoshikkhaloy|প্রিয়\s*শিক্ষালয়|প্র\s*িয়\s*প্র\s*িক্ষালয়|প্র\s*িক্ষালয়|02997782255|01971-?588988|০২৯৯৭৭৮২২৫৫|০১৯৭১-?৫৮৮৯৮৮|scan\s*me|follow\s*us|content\s*by|team\s*priyo|অ্যাপ\s*ডাউনলোড\s*করতে|অুাপ\s*ডাউনলোড|স্ক্যান\s*করুন|স্ক্ুান\s*করুন|ফ্রিতে\s*ইনস্টল\s*করতে|প্লে-?স্টোরে\s*সার্চ|প্ল\s*ে\s*-\s*প্লস্ট\s*াতর|প্রিতে\s*ইনস্টল/i.test(
      t
    )
  ) {
    return true;
  }
  if (/^Page\s*\|\s*[0-9০-৯]+$/i.test(t)) return true;
  if (/^সমাপ্ত$/.test(t)) return true;
  return false;
}

// Encode integer index using only letters so digit replacement never corrupts sentinels
function alphaId(n) {
  let s = "";
  let x = n + 1;
  while (x > 0) {
    x -= 1;
    s = String.fromCharCode(65 + (x % 26)) + s;
    x = Math.floor(x / 26);
  }
  return s;
}
function decodeAlphaId(str) {
  let n = 0;
  for (let i = 0; i < str.length; i++) {
    n = n * 26 + (str.charCodeAt(i) - 64);
  }
  return n - 1;
}

// Convert ASCII digits to Bengali ONLY in Bengali context (preserve IBM-1620, UNIVAC-1, Intel 4004, C919, Windows 7, Windows 2000, 3G, 3rd, 4th, 6th, Highway 10, etc.)
export function smartToBnDigits(str) {
  const map = { "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪", "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯" };
  const kept = [];
  const hold = (m) => {
    const id = alphaId(kept.length);
    kept.push(m);
    return `\uE100${id}\uE101`;
  };
  let s = String(str);
  // Protect ordinal / generation suffixes: 3G, 4G, 5G, 1st, 2nd, 3rd, 4th, 5th, 6th
  s = s.replace(/\b\d+(?:st|nd|rd|th|G)\b/g, hold);
  // Protect 3000 BC, 500 BC
  s = s.replace(/\b\d{3,4}\s*BC\b/gi, hold);
  // Protect alphanumeric model names & product versions (avoid touching sentinels)
  s = s.replace(/\b(?:Windows|Intel|IBM|UNIVAC|ENIAC|EDSAC|EDVAC|MARK|CDC|PDP|APPLE|NCRN|RCA|Honywell|Honeywell|Highway|DEV\s+VAX|Intel\s+iPSC|iPSC|TX|IMB|PC|S|C|Z)[-\s/]*\d+(?:[-\s/]*\d+)*(?:\s*[A-Z]{1,4})?\b/g, hold);
  s = s.replace(/\b[A-Za-z]+\d+[A-Za-z0-9]*\b/g, hold);
  // Protect English-parenthetical years like (1778) immediately following English text
  s = s.replace(/([A-Za-z])\s*\((\d{4})\)/g, (_, ch, yr) => `${ch} (${hold(yr)})`);
  // Convert remaining ASCII digits to Bengali digits
  s = s.replace(/[0-9]/g, (d) => map[d]);
  // Restore protected English tokens
  s = s.replace(/\uE100([A-Z]+)\uE101/g, (_, id) => kept[decodeAlphaId(id)]);
  return s;
}

// Convert PDF item string with exact Bijoy detection & glyph preservation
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
    .replace(/[\uf0d8\uf076]/g, "▸")
    .replace(/[\u27a2\u2756]/g, "▸")
    .replace(/[\uf000-\uf0ff]/g, "");

  if (forceBijoy || looksLikeBijoy(cleaned)) {
    if (!/[\u0980-\u09FF]/.test(cleaned)) {
      const preFixed = cleaned
        .replace(/‰/g, "‰")
        .replace(/\u2014/g, "—")
        .replace(/\u2013/g, "–");
      return bijoyToUnicode(preFixed);
    }
  }
  return cleaned;
}

// Targeted fixes for the ~20 single-word broken CMap occurrences in N1 (p9), N2 (p2), N3, N4, N5
const CMAP_WORD_FIXES = [
  [/প্লনাটঃ\s*ব্যাখ্যা/g, "নোটঃ ব্যাখ্যা"],
  [/নতুন\s+প্ল\s*ার্\s*চ\s+ব্যাকরণ\s+অ্নুযায়ী\s+িব্দেতে\s+আতলাপ্রর্ে\s+হয়।েত\s+পুরােন/g, "নতুন বোর্ড ব্যাকরণ অনুযায়ী শব্দতত্ত্বে আলোচিত হয়। তবে পুরাতন"],
  [/নতুন\s+প্ল\s*ার্\s*চ\s+ব্যাকরণ/g, "নতুন বোর্ড ব্যাকরণ"],
  [/অ্নুযায়ী\s+সপ্রি\s+ধ্বপ্রনেতের\s+আতলার্য\s+প্র\s*ষয়।/g, "অনুযায়ী সন্ধি ধ্বনিতত্ত্বের আলোচ্য বিষয়।"],
  [/প্রসপ্রসপ্রল/g, "সিসিলি"],
  [/ভাাঁপ্রসতয়/g, "ভাঁসিয়ে"],
  [/মাল্কা/g, "মাল্টা"],
  [/প্রসটি/g, "সিটি"],
  [/পৃপ্রিবীর/g, "পৃথিবীর"],
  [/অ্রুণার্ল/g, "অরুণাচল"],
  [/প্রনব\s*চার্ন/g, "নির্বাচন"],
  [/জানুয়াপ্রর/g, "জানুয়ারি"],
  [/গুলিেত/g, "গুলিতে"],
  [/কারাদতে/g, "কারাদণ্ডে"],
  [/দপ্রেে/g, "দণ্ডিত"],
  [/হতো/g, "হতো"],
  [/িণয়ন/g, "প্রণয়ন"],
  [/প্লকাতনা\s+প্লকাতনা/g, "কোনো কোনো"],
  [/দাপ্রব/g, "দাবি"],
  [/গভন\s*চর/g, "গভর্নর"],
  [/অ্ভুত্থান/g, "অভ্যুত্থান"],
  [/সাতল/g, "সালে"],
  [/প্রিপ্রলপাইন/g, "ফিলিপাইন"],
  [/মুযর/g, "মুর"],
  [/তুরতের/g, "তুরস্কের"],
  [/প্লভৌতগাপ্রলকভাতব/g, "ভৌগোলিকভাবে"],
  [/দাতেতোর/g, "দামেশকের"],
  [/গাপ্রি/g, "গাড়ি"],
  [/ব্যপ্রেে/g, "ব্যতীত"],
  [/অ্নুযায়ী/g, "অনুযায়ী"],
];

function normalizeText(str) {
  let s = str
    .replace(/\u00a0/g, " ")
    .replace(/\uf020/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/ো/g, "ো")
    .replace(/েৌ/g, "ৌ")
    .replace(/অা/g, "আ")
    .replace(/ু্য/g, "্যু")
    .replace(/্র্র/g, "্র")
    .replace(/চলি[“”"’]চ?ত্র/g, "চলচ্চিত্র")
    .replace(/([\u0985-\u09FF])[“”"]চ/g, "$1চ্চ")
    .replace(/বাগ\s*্ধারা/g, "বাগ্ধারা")
    .replace(/উদ্\s*যম/g, "উদ্যম")
    .replace(/তৎ\s*সম/g, "তৎসম")
    // ONLY convert ত্ -> ৎ when NOT followed by ত, য, ব, র, ধ, থ, ন, ম (prevents উত্তর -> উৎতর, সত্য -> সৎয, মহত্ত্ব -> মহৎত্ব!)
    .replace(/জগত্(?=\s|$|[।,;:!?)\]])/g, "জগৎ")
    .replace(/উত্(?=[পসকখগঘভলচছটঠ]|\s|$|[।,;:!?)\]])/g, "উৎ")
    .replace(/মহত্(?=\s|$|[।,;:!?)\]])/g, "মহৎ")
    .replace(/সত্(?=[পসকখগঘভলচছটঠ]|\s|$|[।,;:!?)\]])/g, "সৎ")
    .replace(/উৎতর/g, "উত্তর")
    .replace(/সৎতা/g, "সত্তা")
    .replace(/সৎয/g, "সত্য")
    .replace(/মহৎত্ব/g, "মহত্ত্ব")
    .replace(/মহৎতম/g, "মহত্তম")
    .replace(/সন্ধিন্/g, "সন্ধির")
    .replace(/বি[\s]*\+\s*আ\s*\+\s*([√✓]?)\s*কৃ/g, "বি + আ + √কৃ")
    // Fix common Bijoy residuals seen in N1-N5
    .replace(/সূক্ততা/g, "সূক্ষ্মতা")
    .replace(/একটি\s+সূক্ত\s+/g, "একটি সূক্ষ্ম ")
    .replace(/সূক্ত\s+সার্কিট/g, "সূক্ষ্ম সার্কিট")
    .replace(/সাকির্ট/g, "সার্কিট")
    .replace(/নিভর্রশীল/g, "নির্ভরশীল")
    .replace(/নিভর্র/g, "নির্ভর")
    .replace(/নিদের্শ/g, "নির্দেশ")
    .replace(/পূবর্/g, "পূর্ব")
    .replace(/বিেবচনা/g, "বিবেচনা")
    .replace(/অ্যবাকাস/g, "অ্যাবাকাস")
    .replace(/(\bOperating\s+System\s+)Gi(\s+Support\b)/g, "$1এর$2")
    .replace(/।\s*।/g, "।")
    .replace(/\s+([।,;:!?])/g, "$1")
    .replace(/^\s*([✓•▸▪])\s*/, "$1 ")
    .trim();

  for (const [re, rep] of CMAP_WORD_FIXES) {
    s = s.replace(re, rep);
  }

  // Fix SutonnyMJ 'Ñ' decoded as 'ন্ন' when used as a dash!
  s = s.replace(/(ব্যাকরণ|যেমন|যথা|অর্থাৎ|উদাহরণ|বিঃ\s*দ্রঃ|শব্দটি|অর্থ|প্রকার|নোট|ব্যাখ্যা|বিশেষণ|প্রশ্ন|উত্তর|বিসিএস|স্বরবর্ণ|ব্যঞ্জনবর্ণ|উদ্দেশ্য)ন্ন(?=\s|$|[-–—])/g, "$1—");
  s = s.replace(/ন্ন(?=\s+[A-Z‘“'0-9০-৯])/g, "—");

  s = s
    .replace(/মুর\s+পরিকল্পনা/g, "মূল পরিকল্পনা")
    .replace(/মুল\s+উপাদান/g, "মূল উপাদান")
    .replace(/বর্ন/g, "বর্ণ")
    .replace(/প্‌/g, "প্")
    .replace(/প্র\s*িয়\s*প্র\s*িক্ষালয়/g, "");
  return smartToBnDigits(s).replace(/[ \t]{2,}/g, " ").trim();
}

// Detect whether a raw pdf item comes from the corrupted Unicode CMap font (g_d*_f4 etc. on N1 p17-47 & N2 p14-27,39-44)
function isCorruptCMapItem(str) {
  return /[\u0980-\u09FF]/.test(str);
}

async function extractOne(entry) {
  const buf = new Uint8Array(fs.readFileSync(path.join("public/assets/aistudio", entry.file)));
  const doc = await pdfjsLib.getDocument({ data: buf, verbosity: 0 }).promise;
  const pages = [];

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
      if (y < 60 || y > vp.height - 20) continue;
      const style = styles[it.fontName];
      const bijoy = isBijoyStyle(style);
      const rawStr = it.str
        .replace(/[\uf0fc\uf0d6\uf0fe]/g, "✓")
        .replace(/[\uf0b7\uf06e]/g, "•")
        .replace(/[\uf0d8\uf076]/g, "▸")
        .replace(/[\u27a2\u2756]/g, "▸");
      if (!rawStr.trim()) continue;
      rawItems.push({
        x,
        y,
        endX: x + (it.width || 0),
        w: it.width || 0,
        h,
        raw: rawStr,
        isBijoy: bijoy,
        hasUnicodeBn: isCorruptCMapItem(rawStr),
      });
    }

    // Group items into visual lines by Y proximity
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

    // Skip Priyo Shikkhaloy promo page (typically PDF page 5, labeled "Page | 4")
    const rawPreview = lines
      .map((l) =>
        l.items
          .sort((a, b) => a.x - b.x)
          .map((i) => convertItemText(i.raw, i.isBijoy))
          .join(" ")
      )
      .join(" ")
      .trim();
    const strippedNoise = rawPreview.replace(
      /priyo\s*shikkhaloy|প্রিয়\s*শিক্ষালয়|অ্যাপ|ফ্রিতে|ইনস্টল|প্লে|স্টোরে|সার্চ|করুন|লিখে|স্ক্যান|ডাউনলোড|সমাপ্ত|বিসিএস|প্রাইমারি|শিক্ষক|নিবন্ধন|ব্যাংক|নিয়োগ|ভর্তি|প্রস্তুতি|মান|সেবা|সাজানো|কোর্স|প্ল্যান|সিলেবাস|টাইমিং|মার্কিং|মডেল|টেস্ট|লাইভ|কুইজ|02997782255|01971-588988|google\s*play|www\.priyoshikkhaloy\.com|\s/gi,
      ""
    );
    if (pno >= 4 && pno <= 7 && (strippedNoise.length < 35 || /priyoshikkhaloy\.com/i.test(rawPreview))) {
      continue;
    }

    if (pno === doc.numPages) {
      const noQr = rawPreview.replace(/scan\s*me|অ্যাপ|ডাউনলোড|করতে|স্ক্যান|করুন|সমাপ্ত|\s/gi, "");
      if (noQr.length < 15) continue;
    }

    // MERGE consecutive raw Bijoy items on the same line FIRST before calling bijoyToUnicode!
    // That fixes split words like "wbf" + "©i" -> "নির্ভর" and "we‡" + "ePbv" -> "বিবেচনা"!
    const structuredLines = [];
    for (const l of lines) {
      l.items.sort((a, b) => a.x - b.x);
      const mergedRuns = [];
      for (const it of l.items) {
        if (!mergedRuns.length) {
          mergedRuns.push({ ...it });
        } else {
          const prev = mergedRuns[mergedRuns.length - 1];
          const gap = it.x - prev.endX;
          const sameKind = prev.isBijoy === it.isBijoy && prev.hasUnicodeBn === it.hasUnicodeBn;
          if (sameKind && prev.isBijoy && gap < 3.0) {
            prev.raw += (gap > 1.8 && !prev.raw.endsWith(" ") && !it.raw.startsWith(" ") ? " " : "") + it.raw;
            prev.endX = Math.max(prev.endX, it.endX);
            prev.h = Math.max(prev.h, it.h);
          } else {
            mergedRuns.push({ ...it });
          }
        }
      }

      // Now decode each merged run!
      const decodedRuns = mergedRuns
        .map((r) => ({
          x: r.x,
          endX: r.endX,
          h: r.h,
          text: convertItemText(r.raw, r.isBijoy),
        }))
        .filter((r) => r.text && r.text.trim());

      // Group decoded runs into horizontal segments (columns / table cells)
      const segs = [];
      for (const it of decodedRuns) {
        if (!segs.length) {
          segs.push({ ...it });
        } else {
          const prev = segs[segs.length - 1];
          const gap = it.x - prev.endX;
          if (gap < 14) {
            const needsSpace =
              gap > 1.6 &&
              !prev.text.endsWith(" ") &&
              !it.text.startsWith(" ") &&
              !/^[।,;:)!?\]’”]$/.test(it.text.trim()) &&
              !/^[‘“(\[]$/.test(prev.text.trim());
            prev.text += (needsSpace ? " " : "") + it.text;
            prev.endX = Math.max(prev.endX, it.endX);
            prev.h = Math.max(prev.h, it.h);
          } else {
            segs.push({ ...it });
          }
        }
      }

      const cleanSegs = segs
        .map((s) => ({
          x: Math.round(s.x),
          endX: Math.round(s.endX),
          h: Math.round(s.h * 10) / 10,
          text: normalizeText(s.text),
        }))
        .filter((s) => s.text && !isBrandingNoise(s.text));

      if (!cleanSegs.length) continue;
      const fullText = cleanSegs.map((s) => s.text).join("  ").trim();
      if (isBrandingNoise(fullText)) continue;
      structuredLines.push({
        y: Math.round(l.y),
        segs: cleanSegs,
        text: fullText,
        maxH: Math.max(...cleanSegs.map((s) => s.h)),
      });
    }

    if (structuredLines.length) {
      pages.push({
        srcPage: pno,
        width: Math.round(vp.width),
        height: Math.round(vp.height),
        lines: structuredLines,
      });
    }
  }

  const outPath = path.join(OUT_DIR, `N${entry.num}.json`);
  fs.writeFileSync(outPath, JSON.stringify({ ...entry, srcTotalPages: doc.numPages, pages }, null, 2));

  // Diagnostic: check for any suspicious leftover Bijoy/extended-ASCII characters!
  let badMatches = 0;
  const badSamples = [];
  for (const p of pages) {
    for (const ln of p.lines) {
      const m = ln.text.match(/[†‡ˆ‰ŠŒŽš›œžŸ¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿμ\uf000-\uf0ff]/g);
      if (m) {
        badMatches += m.length;
        if (badSamples.length < 5) badSamples.push(`p${p.srcPage}: ${ln.text.slice(0, 70)}`);
      }
    }
  }

  return {
    num: entry.num,
    slug: entry.slug,
    srcPages: doc.numPages,
    keptPages: pages.length,
    badMatches,
    badSamples,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    for (const entry of NEW5_MANIFEST) {
      const r = await extractOne(entry);
      console.log(`N${r.num}: ${r.keptPages}/${r.srcPages} pages | badChars=${r.badMatches} | ${r.slug}`);
      for (const s of r.badSamples) console.log("   BAD:", s);
    }
  })();
}
