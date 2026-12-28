import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { createRequire } from "module";
import { toBnDigits } from "./bijoy_to_unicode.mjs";
import { N1_THEORY_BLOCKS } from "./new5_n1_theory.mjs";
import { N1_MCQ_SECTIONS } from "./new5_n1_mcqs.mjs";
import { N2_BCS_SECTION, N2_NON_CADRE_SECTION, N2_NTRCA_SECTION } from "./new5_n2_mcqs.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("/usr/local/share/bun-global/node_modules/playwright-core");

const CHROME_PATH =
  "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";
const EXTRACTED_DIR = "/tmp/jm_new5_extracted";
const OUT_DIR = "public/generated-pdfs";
const TMP_PDF_DIR = "/tmp/jm_new5_raw";
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_PDF_DIR, { recursive: true });

// Load assets as base64 data URIs
const HOME_JPG_B64 = fs.readFileSync("/tmp/jm_promo/home.jpg").toString("base64");
const ICON_SVG_B64 = fs.readFileSync("public/icon.svg").toString("base64");

// Build explicit @font-face CSS from local woff2 files in /tmp/jm_fonts:
//  - Poppins (400-700) for English / Latin text
//  - Hind Siliguri (400-700) for Bengali text
//  - Anek Bangla (variable) ONLY for Bengali digits via .bn-num
const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const BN_RANGE = "U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0, U+1CD2, U+1CD5-1CD6, U+1CD8, U+1CE1, U+1CEA, U+1CED, U+1CF2, U+1CF5-1CF7, U+200C-200D, U+20B9, U+25CC, U+A8F1";

const FONT_CSS = [400, 500, 600, 700]
  .map(
    (w) => `@font-face {
  font-family: "Poppins";
  font-style: normal;
  font-weight: ${w};
  font-display: block;
  src: url("file:///tmp/jm_fonts/pop-${w}.woff2") format("woff2");
  unicode-range: ${LATIN_RANGE};
}
@font-face {
  font-family: "Hind Siliguri";
  font-style: normal;
  font-weight: ${w};
  font-display: block;
  src: url("file:///tmp/jm_fonts/hs-bn-${w}.woff2") format("woff2");
  unicode-range: ${BN_RANGE};
}`
  )
  .join("\n") +
  `
@font-face {
  font-family: "Anek Bangla";
  font-style: normal;
  font-weight: 100 800;
  font-display: block;
  src: url("file:///tmp/jm_fonts/anek-bangla-bengali.woff2") format("woff2");
  unicode-range: ${BN_RANGE};
}
`;

// Residual Bijoy / OCR cleanups applied consistently to N2, N3, N4, N5
function fixResidual(str) {
  return String(str || "")
    .replace(/চলি[“”"’]চ?ত্র/g, "চলচ্চিত্র")
    .replace(/([\u0985-\u09FF])[“”"]চ/g, "$1চ্চ")
    .replace(/‚/g, "ূ")
    .replace(/উ্তভাব/g, "উদ্ভাব")
    .replace(/উ্তভব/g, "উদ্ভব")
    .replace(/উ্তভূত/g, "উদ্ভূত")
    .replace(/উ্ত/g, "উদ্")
    .replace(/শৃ•খল/g, "শৃঙ্খল")
    .replace(/উচ্ছৃ•খল/g, "উচ্ছৃঙ্খল")
    .replace(/•খ/g, "ঙ্খ")
    .replace(/কাি•ক্ষত/g, "কাঙ্ক্ষিত")
    .replace(/ি•ক্ষ/g, "ঙ্ক্ষি")
    .replace(/•ম/g, "ঙ্ম")
    .replace(/•ক/g, "ঙ্ক")
    .replace(/পদষ্টলন/g, "পদস্খলন")
    .replace(/আয়তনের\s+দিখ\s+থেকে/g, "আয়তনের দিক থেকে")
    .replace(/জিব্রাল্কার/g, "জিব্রাল্টার")
    .replace(/গোল্গেন/g, "গোল্ডেন")
    .replace(/ইষ্কল/g, "ইম্ফল")
    .replace(/East Asain/g, "East Asian")
    .replace(/উক্তর\s*:/g, "উত্তর:")
    .replace(/রুপতত্ত্বে/g, "রূপতত্ত্বে")
    .replace(/\(Altair-৮৮০০\)/g, "(Altair-8800)")
    .replace(/Operating System\s+Gi\s+Support/g, "Operating System এর Support")
    .replace(/\bGi\s+Support\b/g, "এর Support")
    // Broken Bijoy em-dash 'Ñ' decoded as 'ন্ন'
    .replace(/৭টিন্ন/g, "৭টি—")
    .replace(/২টিন্ন/g, "২টি—")
    .replace(/অবস্থানন্ন/g, "অবস্থান—")
    .replace(/এরুপন্ন/g, "এরূপ—")
    .replace(/যদিন্ন/g, "যদি—")
    .replace(/করেছেন্ন/g, "করেছেন—")
    .replace(/নামন্ন/g, "নাম—")
    .replace(/ন্ন(?=\s*\[)/g, "— ")
    .replace(/([\u0980-\u09FF])রচিন\s+নয়/g, "$1রচিত নয়")
    .replace(/রচিন\s+নয়/g, "রচিত নয়")
    // Clean spaced vowel-sign hints in Sandhi notes
    .replace(/\(\s*ে\s*ৌ\s*\)/g, "(ৌ)")
    .replace(/\(\s*ে\s*া\s*\)/g, "(ো)")
    .replace(/\(\s*ী\s*\)/g, "(ী)")
    .replace(/\(\s*ে\s*\)/g, "(ে)")
    .replace(/\(\s*া\s*\)/g, "(া)");
}

// Keep English product / acronym model numbers in English digits (Poppins!)
const EN_DIGIT_PROTECT = [
  "Altair-8800",
  "ALTAIR 8800",
  "IBM-1620",
  "IBM-6120",
  "IBM-4143",
  "IBM-650",
  "IBM-702",
  "IBM-704",
  "IBM-705",
  "IBM-709",
  "IBM-140",
  "IBM-1401",
  "IBM 1650",
  "IBM 650",
  "IBM 360",
  "IBM 1130",
  "IBM 2700",
  "IMB 1130",
  "IMB-702",
  "IBM S/34",
  "IBM 5/36",
  "IBM System 360",
  "NCRN-8370",
  "CDC-6600",
  "CDC 6600",
  "CDC-1604",
  "RCA-301",
  "Honywell-200",
  "CRAY-1",
  "CYBER-205",
  "UNIVAC-1",
  "ENIAC-1",
  "MARK-1",
  "PDP-1",
  "PDP-8",
  "NOVA 3",
  "TX-0",
  "Z3",
  "APPLE 64",
  "Intel 4004",
  "Intel iPSC-1",
  "VAX-780",
  "6000 SP",
  "3G",
  "3rd",
  "4th",
  "5th",
  "6th",
  "Windows 7",
  "Windows 2000",
  "C919",
  "1778",
];

function alphaToken(i) {
  let n = i;
  let s = "";
  do {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return `\uE200${s}\uE201`;
}

function smartDigitsAndEsc(raw) {
  let s = fixResidual(raw);
  // Protect known English model tokens from Bengali digit conversion
  const saved = [];
  for (const tok of EN_DIGIT_PROTECT) {
    if (s.includes(tok)) {
      const marker = alphaToken(saved.length);
      saved.push(tok);
      s = s.split(tok).join(marker);
    }
  }
  // Protect standalone English numbers inside pure English expressions like "1778" or "4004"
  s = toBnDigits(s);
  // Restore English tokens
  s = s.replace(/\uE200([A-Z]+)\uE201/g, (_, code) => {
    let idx = 0;
    for (let i = 0; i < code.length; i++) {
      idx = idx * 26 + (code.charCodeAt(i) - 65 + 1);
    }
    return saved[idx - 1] ?? "";
  });

  // Escape HTML safely
  s = s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  // Wrap Bengali digits in Anek Bangla span, then restore inline superscripts cleanly (no double wrap)
  s = s.replace(/([০-৯]+)/g, '<span class="bn-num">$1</span>');
  s = s.replace(/\[\[SUP:([^\]]+)\]\]/g, (_, inner) => `<sup class="jm-sup">${inner}</sup>`);
  return s;
}

function wrapBnDigits(str) {
  return toBnDigits(String(str || "")).replace(/([০-৯]+)/g, '<span class="bn-num">$1</span>');
}

function esc(str) {
  return smartDigitsAndEsc(str);
}

// Convert N1/N2 structured MCQ arrays into block stream
function mcqSectionsToBlocks(sections) {
  const out = [];
  for (const sec of sections) {
    out.push({ type: "banner", text: sec.banner });
    for (const m of sec.mcqs) {
      out.push({
        type: "mcq",
        n: m.n,
        q: m.q,
        src: m.src || "",
        opts: (m.opts || []).map((t, i) => ({
          label: ["ক", "খ", "গ", "ঘ"][i],
          text: t,
        })),
        ans: m.ans || "",
      });
    }
  }
  return out;
}

// Normalize N5 p4 superscript lines (where "-৩", "-৬", etc. floated between/above lines)
function preprocessN5Pages(pages) {
  const SPEED_LINES = [
    "✓ ১ মিলি সেকেন্ড = ১ সেকেন্ডের এক হাজার ভাগের এক ভাগ (১০[[SUP:-৩]] সেকেন্ড)।",
    "✓ ১ মাইক্রো সেকেন্ড = ১ সেকেন্ডের দশ লক্ষ ভাগের এক ভাগ (১০[[SUP:-৬]] সেকেন্ড)।",
    "✓ ১ ন্যানো সেকেন্ড = ১ সেকেন্ডের একশত কোটি ভাগের এক ভাগ (১০[[SUP:-৯]] সেকেন্ড)।",
    "✓ ১ পিকো সেকেন্ড = ১ সেকেন্ডের এক লক্ষ কোটি ভাগের এক ভাগ (১০[[SUP:-১২]] সেকেন্ড)।",
    "✓ ১ ফেমটো সেকেন্ড = ১০[[SUP:-১৫]] সেকেন্ড।",
    "✓ ১ অ্যাটো সেকেন্ড = ১০[[SUP:-১৮]] সেকেন্ড।",
  ];
  return pages.map((p) => {
    if (p.srcPage !== 4) return p;
    const cutIdx = p.lines.findIndex((l) => l.text.trim() === "-৩");
    if (cutIdx < 0) return p;
    const head = p.lines.slice(0, cutIdx);
    const tpl = p.lines[cutIdx + 1] || p.lines[0];
    const tail = SPEED_LINES.map((text, idx) => ({
      ...tpl,
      y: tpl.y - idx * 14,
      text,
      segs: [{ ...(tpl.segs?.[0] || { x: 72, endX: 400, h: 16 }), text }],
    }));
    return { ...p, lines: [...head, ...tail] };
  });
}

// Known table header detection
function isLikelyTableHeader(line) {
  if (!line || line.segs.length < 2 || line.segs.length > 6) return false;
  const txt = line.text.trim();
  if (/উত্তর\s*[:ঃ]/.test(txt)) return false;
  if (/^[কখগঘ০-৯][\.\)]/.test(txt)) return false;
  if (/^[✓•▸▪★]/.test(txt)) return false;
  if (txt.includes("।") || txt.includes("?") || txt.includes("=")) return false;
  if (line.segs.length === 2 && (line.segs[0].text.endsWith(":") || line.segs[1].text.startsWith(":"))) return false;
  if (line.segs.some((s) => s.text.length > 44)) return false;
  return true;
}

function computeColRanges(headerSegs, lookaheadLines = []) {
  const n = headerSegs.length;
  const xs = headerSegs.map((s) => s.x);
  const ends = headerSegs.map((s) => s.endX || s.x + s.text.length * 6);
  const mids = headerSegs.map((s, i) => (s.x + ends[i]) / 2);
  const splits = [];
  if (n === 2) {
    const col1Candidates = [];
    for (const ln of lookaheadLines) {
      if (ln.segs.length >= 2) {
        const s0 = ln.segs[0];
        const s1 = ln.segs[1];
        if (s1.x > s0.x + 55 && s1.x <= xs[1] + 40) col1Candidates.push(s1.x);
      }
    }
    if (col1Candidates.length >= 1) {
      col1Candidates.sort((a, b) => a - b);
      splits.push(col1Candidates[Math.floor(col1Candidates.length * 0.25)] - 12);
    } else {
      splits.push(Math.min(xs[1] - 40, (ends[0] + xs[1]) / 2));
    }
  } else {
    for (let i = 0; i < n - 1; i++) splits.push((mids[i] + mids[i + 1]) / 2);
  }
  return { n, xs, splits };
}

function assignSegToCol(seg, tableMeta) {
  const center = (seg.x + (seg.endX || seg.x + 10)) / 2;
  if (tableMeta.n === 2) return seg.x < tableMeta.splits[0] ? 0 : 1;
  for (let i = 0; i < tableMeta.splits.length; i++) {
    if (center < tableMeta.splits[i]) return i;
  }
  return tableMeta.n - 1;
}

function isTableContinuationLine(line, curTable) {
  if (!curTable || !line.segs.length) return false;
  const txt = line.text.trim();
  if (!txt) return false;
  if (/উত্তর\s*[:ঃ]/.test(txt)) return false;
  if (/^[কখগঘ][\.\)]/.test(txt)) return false;
  if (/^[✓•▸▪★]/.test(txt)) return false;
  if (/^(বিগত\s*(সাল|সালের|পরীক্ষা|বিসিএস)|বিসিএস\s*পরীক্ষায়|বিসিএস\s*ও\s*অন্যান্য|পিএসসি\s*ও\s*অন্যান্য|অনুশীলনমূলক|উত্তরমালা)/.test(txt)) return false;
  if (/^([^।]{2,48})[-:]$/.test(txt)) return false;
  if (
    line.segs.length === 1 &&
    line.segs[0].x >= 115 &&
    line.segs[0].x <= 340 &&
    txt.length <= 42 &&
    !txt.includes(",") &&
    !txt.includes("(") &&
    !txt.includes(")") &&
    !txt.includes("।") &&
    line.y - curTable._lastY < -35
  ) {
    return false;
  }
  if (curTable._lastPage === line._page && Math.abs(curTable._lastY - line.y) > 72) return false;
  if (line.segs.length >= 2) return true;
  const s = line.segs[0];
  if (curTable.meta.n === 2 && s.x >= curTable.meta.splits[0] - 12) return true;
  if (curTable.meta.n === 2 && s.x < curTable.meta.splits[0] && txt.length <= 28 && !txt.includes("।")) return true;
  if (curTable.meta.n >= 3 && s.x >= curTable.meta.splits[0] - 20) return true;
  return false;
}

// Parse answer-key items like "১. গ ২. ক ৩. ক ৪. খ"
function parseAnswerKeyLine(text) {
  const items = [];
  const re = /([০-৯]{1,3})\s*[\.\)]\s*([কখগঘ])/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    items.push({ n: m[1], ans: m[2] });
  }
  return items;
}

// Detect 2-column Sandhi equation rows like "নবান্ন = নব + অন্ন   মহার্ঘ = মহা + অর্ঘ"
function parseSandhiPairLine(text) {
  const eqCount = (text.match(/=/g) || []).length;
  if (eqCount !== 2) return null;
  if (text.length > 105) return null;
  if (/[।;\[]|এখানে|যেমন|হয়েছে/.test(text)) return null;
  // Require a wide gap separating the two equations so prose sentences never become tables
  const m = text.match(/^([^=]+=\s*[^=]+?)\s{2,}([^=]+=\s*.+)$/);
  if (m) return [m[1].trim(), m[2].trim()];
  return null;
}

// Parse extracted source page lines into clean semantic blocks
function parseSourceLinesToBlocks(pages, opts = {}) {
  const blocks = [];
  const ANS_RE = /উত্তর\s*[:ঃ]\s*([কখগঘ](?:\s*,\s*[কখগঘ])?)/;
  const SECTION_BANNER_HINTS =
    /^(বিগত\s*(সাল|সালের|পরীক্ষা|বিসিএস)|বিসিএস\s*পরীক্ষায়|বিসিএস\s*ও\s*অন্যান্য|পিএসসি\s*ও\s*অন্যান্য|অনুশীলনমূলক\s*প্রশ্নাবলি|এক\s*নজরে|একনজরে|জেনে\s*রাখা\s*ভালো|জেনে\s*রাখুন|স্বরসন্ধি|ব্যঞ্জনসন্ধি|বিসর্গ\s*সন্ধি|নিপাতনে\s*সিদ্ধ\s*বিসর্গ\s*সন্ধি|বিশেষ\s*নিয়মে\s*সাধিত\s*ব্যঞ্জনসন্ধি|মহাসাগর,\s*সাগর\s*ও\s*উপসাগর|সাগর\s*\(Sea\)|মহাসাগরসমূহ|উপসাগর|বিভিন্ন\s*মহাসাগরের\s*গভীরতম\s*স্থান|মহাদেশসমূহ|এশিয়া\s*মহাদেশ|ভারত\s*সম্পর্কিত|চীন\s*সম্পর্কিত|পাকিস্তান\s*সম্পর্কিত|ফিলিস্তিন\s*সম্পর্কিত|ইসরাইল\s*সম্পর্কিত|মায়ানমার\s*সম্পর্কিত|ইরান\s*সম্পর্কিত|ফিলিপাইন\s*সম্পর্কিত|শ্রীলংকা\s*সম্পর্কিত|ভিয়েতনাম\s*সম্পর্কিত|সিরিয়া\s*সম্পর্কিত|তুরস্ক\s*সম্পর্কিত|ইরাক\s*সম্পর্কিত|সৌদি\s*আরব\s*সম্পর্কিত|মালয়েশিয়া\s*সম্পর্কিত|উত্তর\s*কোরিয়া\s*সম্পর্কিত|দক্ষিণ\s*কোরিয়া\s*সম্পর্কিত|মালদ্বীপ\s*সম্পর্কিত|থাইল্যান্ড\s*সম্পর্কিত|জাপান\s*সম্পর্কিত|আলোচিত\s*ব্যক্তিত্ব|গুরুত্বপূর্ণ\s*স্থাপনা|কম্পিউটারের\s*গতি|কম্পিউটারের\s*কাজ|কম্পিউটারের\s*সীমাবদ্ধতা|কম্পিউটারের\s*ইতিহাস|কম্পিউটারের\s*প্রকারভেদ|কম্পিউটারের\s*প্রজন্ম|অ্যানালগ\s*কম্পিউটার|ডিজিটাল\s*কম্পিউটার|বিশ্বের\s*প্রথম\s*কম্পিউটার|Characteristics of Computer)/;

  let curMcq = null;
  let inMcqMode = false;
  let inPracticeMode = false;
  let inAnswerKey = false;
  let curAnswerKey = [];
  let curTable = null;
  let pendingColBuf = null;
  let curEqGrid = null;

  const flushMcq = () => {
    if (curMcq) {
      if (curMcq.q && (curMcq.opts.length >= 2 || curMcq.ans)) {
        blocks.push({ type: "mcq", ...curMcq });
      } else {
        blocks.push({ type: "para", text: `${curMcq.n}. ${curMcq.q}` });
      }
      curMcq = null;
    }
  };

  const flushEqGrid = () => {
    if (curEqGrid && curEqGrid.length) {
      blocks.push({ type: "eqgrid", rows: curEqGrid });
      curEqGrid = null;
    }
  };

  const flushAnswerKey = () => {
    if (curAnswerKey.length) {
      blocks.push({ type: "answerkey", items: curAnswerKey });
      curAnswerKey = [];
    }
    inAnswerKey = false;
  };

  const flushTable = () => {
    if (!curTable) return;
    if (pendingColBuf && curTable.rows.length > 0) {
      const last = curTable.rows[curTable.rows.length - 1];
      for (let c = 0; c < pendingColBuf.length; c++) {
        if (pendingColBuf[c]) last[c] = (last[c] ? last[c] + " " : "") + pendingColBuf[c];
      }
    }
    pendingColBuf = null;
    const cleanRows = curTable.rows
      .map((r) => r.map((c) => String(c || "").replace(/\s*\*{2,3}\s*/g, " ★").trim()))
      .filter((r) => r.some(Boolean));
    if (cleanRows.length >= 1) {
      blocks.push({ type: "table", cols: curTable.cols, headers: curTable.headers, rows: cleanRows });
    } else {
      blocks.push({ type: "para", text: curTable.headers.join(" — ") });
    }
    curTable = null;
  };

  for (let pi = 0; pi < pages.length; pi++) {
    const pg = pages[pi];
    for (let li = 0; li < pg.lines.length; li++) {
      const origLine = pg.lines[li];
      const line = { ...origLine, _page: pi };
      const rawSpacing = fixResidual(line.text.trim()).replace(/\s*\(নোটঃ\s*ব্যাখ্যা:\s*$/, "");
      const rawText = rawSpacing.replace(/\s{2,}/g, " ").trim();
      if (!rawText) continue;

      // Skip N2 corrupted-CMap note sentence and replace with exact Unicode note
      if (opts.isN2 && /নতুন বোর্ড ব্যাকরণ অনুযায়ী/.test(rawText) && /িব্দেতে|পুরােন/.test(rawText)) {
        blocks.push({
          type: "callout",
          text: "নোটঃ ব্যাখ্যা: নতুন বোর্ড ব্যাকরণ অনুযায়ী সন্ধি শব্দতত্ত্বে আলোচিত হয়। তবে পুরাতন ব্যাকরণ অনুযায়ী সন্ধি ধ্বনিতত্ত্বের আলোচ্য বিষয়।",
        });
        continue;
      }
      if (opts.isN2 && /^ব্যাকরণ অনুযায়ী সন্ধি ধ্বনিতত্ত্বের আলোচ্য বিষয়/.test(rawText)) {
        continue;
      }

      // Skip N2 p2 raw fragmented "সন্ধির প্রকারভেদ" table lines & emit clean structured table instead
      if (opts.isN2 && pg.srcPage === 2) {
        if (/^১\.\s*স্বর সন্ধি$/.test(rawText) || /^১\.\s*বাংলা শব্দের সন্ধি/.test(rawText) || /^২\.\s*ব্যঞ্জন সন্ধি$/.test(rawText) || /^সন্ধির\s+১\.স্বর/.test(rawText) || /^প্রকারভেদ\s+২\./.test(rawText) || /^৩\.\s*বিসর্গ সন্ধি$/.test(rawText)) {
          if (/^১\.\s*স্বর সন্ধি$|^১\.\s*বাংলা শব্দের সন্ধি/.test(rawText) && !blocks.some((b) => b.type === "table" && b._tag === "sondhi-types")) {
            blocks.push({
              type: "table",
              _tag: "sondhi-types",
              headers: ["সন্ধির প্রকারভেদ", "প্রধান শ্রেণি", "উপবিভাগসমূহ"],
              rows: [
                ["বাংলা শব্দের সন্ধি", "১. বাংলা শব্দের সন্ধি", "১. স্বর সন্ধি, ২. ব্যঞ্জন সন্ধি"],
                ["তৎসম শব্দের সন্ধি", "২. তৎসম শব্দের সন্ধি", "১. স্বর সন্ধি, ২. ব্যঞ্জন সন্ধি, ৩. বিসর্গ সন্ধি"],
              ],
            });
          }
          continue;
        }
      }

      // Answer key header ("উত্তরমালা")
      if (/^উত্তরমালা\s*[:ঃ]?$/.test(rawText)) {
        flushTable();
        flushEqGrid();
        flushMcq();
        inMcqMode = false;
        inPracticeMode = false;
        inAnswerKey = true;
        curAnswerKey = [];
        continue;
      }
      if (inAnswerKey) {
        const ak = parseAnswerKeyLine(rawText);
        if (ak.length >= 1) {
          curAnswerKey.push(...ak);
          continue;
        } else {
          flushAnswerKey();
        }
      }

      // Practice MCQ header ("অনুশীলনমূলক প্রশ্নাবলি")
      if (/^অনুশীলনমূলক\s*প্রশ্নাবলি/.test(rawText)) {
        flushTable();
        flushEqGrid();
        flushMcq();
        flushAnswerKey();
        inMcqMode = true;
        inPracticeMode = true;
        blocks.push({ type: "banner", text: "অনুশীলনমূলক প্রশ্নাবলি" });
        continue;
      }

      // Major MCQ section headers
      if (/^(বিগত\s*(সাল|সালের|পরীক্ষা|বিসিএস)|বিসিএস\s*পরীক্ষায়\s*আসা|বিসিএস\s*ও\s*অন্যান্য\s*পরীক্ষায়\s*আসা|পিএসসি\s*ও\s*অন্যান্য\s*পরীক্ষায়\s*আসা)/.test(rawText)) {
        flushTable();
        flushEqGrid();
        flushMcq();
        flushAnswerKey();
        inMcqMode = true;
        inPracticeMode = false;
        blocks.push({ type: "banner", text: rawText.replace(/[:।]+$/, "") });
        continue;
      }

      // 2-column Sandhi equation rows (ONLY in N2 theory!)
      if (opts.isN2 && !inMcqMode) {
        const pair = parseSandhiPairLine(rawSpacing);
        if (pair) {
          flushTable();
          curEqGrid = curEqGrid || [];
          curEqGrid.push(pair);
          continue;
        } else {
          flushEqGrid();
        }
      }

      // Active table continuation
      if (curTable) {
        const samePage = curTable._lastPage === pi;
        const canContinueNextPage =
          !samePage &&
          li <= 2 &&
          curTable.cols >= 3 &&
          line.segs.length >= 1 &&
          !/[-:]$/.test(rawText) &&
          !/^(বিগত|পিএসসি|বিসিএস|অনুশীলন|উত্তরমালা|এক\s*নজরে)/.test(rawText) &&
          (line.segs[0].x >= curTable.meta.splits[0] - 25 || /^[০-৯]{1,3}(\s|$)/.test(rawText));
        if ((samePage && isTableContinuationLine(line, curTable)) || canContinueNextPage) {
          const buckets = Array(curTable.cols).fill("");
          for (const seg of line.segs) {
            const ci = assignSegToCol(seg, curTable.meta);
            buckets[ci] = (buckets[ci] ? buckets[ci] + " " : "") + fixResidual(seg.text.trim());
          }
          const hasCol0 = Boolean(buckets[0]);
          const hasOther = buckets.slice(1).some(Boolean);
          if (curTable.cols === 2 && !hasCol0 && hasOther) {
            const lastRowEnded = curTable.rows.length > 0 && /([।]|\*{2,3}|\*)\s*$/.test(curTable.rows[curTable.rows.length - 1][1]);
            const lookAheadHasCol0 = [1, 2, 3].some(
              (off) => li + off < pg.lines.length && pg.lines[li + off].segs.length >= 2 && assignSegToCol(pg.lines[li + off].segs[0], curTable.meta) === 0
            );
            if (!lastRowEnded && curTable.rows.length > 0 && /[,]$/.test(curTable.rows[curTable.rows.length - 1][1])) {
              curTable.rows[curTable.rows.length - 1][1] += " " + buckets[1];
            } else if (!lastRowEnded && curTable.rows.length > 0 && curTable.rows[curTable.rows.length - 1][1].length < 40 && /[\)]$/.test(buckets[1]) && !buckets[1].includes("।")) {
              curTable.rows[curTable.rows.length - 1][1] += " " + buckets[1];
            } else if (lookAheadHasCol0 && (lastRowEnded || !curTable._lastCol0Ended || buckets[1].endsWith(","))) {
              pendingColBuf = pendingColBuf || Array(curTable.cols).fill("");
              for (let c = 1; c < curTable.cols; c++) {
                if (buckets[c]) pendingColBuf[c] = (pendingColBuf[c] ? pendingColBuf[c] + " " : "") + buckets[c];
              }
            } else if (curTable.rows.length > 0) {
              curTable.rows[curTable.rows.length - 1][1] += " " + buckets[1];
            } else {
              pendingColBuf = buckets;
            }
          } else if (hasCol0 && !hasOther && curTable.cols === 2 && curTable.rows.length > 0 && !curTable.rows[curTable.rows.length - 1][0] && curTable.rows[curTable.rows.length - 1][1]) {
            curTable.rows[curTable.rows.length - 1][0] = buckets[0];
          } else if (hasCol0 && !hasOther && curTable.cols === 2 && pendingColBuf && pendingColBuf[1]) {
            buckets[1] = pendingColBuf[1] + (buckets[1] ? " " + buckets[1] : "");
            pendingColBuf = null;
            curTable.rows.push(buckets);
            curTable._lastCol0Ended = false;
          } else if (hasCol0 && !hasOther && curTable.cols === 2 && li + 1 < pg.lines.length && assignSegToCol(pg.lines[li + 1].segs[0], curTable.meta) === 1) {
            pendingColBuf = buckets;
          } else {
            if (pendingColBuf) {
              for (let c = 0; c < curTable.cols; c++) {
                if (pendingColBuf[c]) buckets[c] = pendingColBuf[c] + (buckets[c] ? " " + buckets[c] : "");
              }
              pendingColBuf = null;
            }
            curTable.rows.push(buckets);
            curTable._lastCol0Ended = buckets.slice(1).some((x) => /([।]|\*{2,3})\s*$/.test(x));
          }
          curTable._lastY = line.y;
          curTable._lastPage = pi;
          continue;
        } else {
          flushTable();
        }
      }

      const cleanedText = rawText
        .replace(/তথ্য\s*টীকা\s*[-:]/g, "তথ্যটীকা:")
        .replace(/^\*{2,3}\s*/, "★ ");

      // Centered / known section banner
      const seg0 = line.segs[0];
      const looksLikeSentence = /[।,?]/.test(cleanedText) || (/\([^)]*\)/.test(cleanedText) && cleanedText.length > 35);
      const isCentered =
        seg0 &&
        seg0.x >= 110 &&
        seg0.x <= 320 &&
        line.segs.length === 1 &&
        cleanedText.length <= 64 &&
        !looksLikeSentence &&
        !/^[কখগঘ০-৯][\.\)]/.test(cleanedText) &&
        !/^[✓•▸▪★]/.test(cleanedText) &&
        !cleanedText.startsWith("[") &&
        !cleanedText.includes("=");
      const isKnownBanner =
        SECTION_BANNER_HINTS.test(cleanedText) &&
        cleanedText.length <= 72 &&
        !cleanedText.includes("।") &&
        !cleanedText.includes("?") &&
        !/^[✓•▸▪]/.test(cleanedText);

      if (isCentered || isKnownBanner) {
        if (!inMcqMode || cleanedText.length <= 44) {
          flushMcq();
          if (!/প্রশ্ন/.test(cleanedText) && cleanedText.length > 6 && !/^\d|^\[/.test(cleanedText)) {
            inMcqMode = false;
            inPracticeMode = false;
          }
          blocks.push({ type: "banner", text: cleanedText.replace(/[-:]+$/, "").trim() });
          continue;
        }
      }

      // Detect start of multi-column table (ONLY when not in MCQ mode)
      if (!inMcqMode && isLikelyTableHeader(line)) {
        const lookahead = [];
        for (let k = li + 1; k < Math.min(pg.lines.length, li + 10); k++) {
          const ln = pg.lines[k];
          if (/^(বিগত|পিএসসি|বিসিএস|অনুশীলন|উত্তরমালা)/.test(ln.text.trim())) break;
          lookahead.push(ln);
        }
        const nextLine = lookahead[0] || null;
        const meta = computeColRanges(line.segs, lookahead);
        const nextMatchesTable =
          nextLine &&
          !/^(বিগত|পিএসসি|বিসিএস|অনুশীলন|উত্তরমালা)/.test(nextLine.text.trim()) &&
          !/^[✓•▸▪★কখগঘ]/.test(nextLine.text.trim()) &&
          !ANS_RE.test(nextLine.text) &&
          (nextLine.segs.length >= 2 || (nextLine.segs.length === 1 && nextLine.segs[0].x >= meta.splits[0] - 10));
        const twoColLookahead =
          meta.n >= 3 ||
          (li + 2 < pg.lines.length && pg.lines[li + 2].segs.length >= 2 && !ANS_RE.test(pg.lines[li + 2].text)) ||
          /নাম|দেশ|রাজধানী|মহাসাগর|সাগর|উপসাগর|গভীরতম|অবস্থান|আয়তন|প্রণালি|দ্বীপ|হ্রদ|শাসক|সাল|বিবরণ|জনক|Father|কম্পিউটার|প্রজন্ম/.test(rawText);

        if (nextMatchesTable && twoColLookahead) {
          flushMcq();
          curTable = {
            cols: meta.n,
            headers: line.segs.map((s) => fixResidual(s.text.trim())),
            rows: [],
            meta,
            _lastY: line.y,
            _lastPage: pi,
            _lastCol0Ended: false,
          };
          pendingColBuf = null;
          continue;
        }
      }

      // Split inline merged MCQ starts after answer
      const subLines = [];
      if (inMcqMode && /উত্তর\s*[:ঃ]?\s*[কখগঘ]\s+[০-৯]{1,3}\s*[\.\)]/.test(rawText)) {
        const parts = rawText.split(/(?<=উত্তর\s*[:ঃ]?\s*[কখগঘ])\s+(?=[০-৯]{1,3}\s*[\.\)])/g).map((s) => s.trim()).filter(Boolean);
        subLines.push(...parts);
      } else {
        subLines.push(rawText);
      }

      for (const sText of subLines) {
        const sClean = sText
          .replace(/তথ্য\s*টীকা\s*[-:]/g, "তথ্যটীকা:")
          .replace(/^\*{2,3}\s*/, "★ ");

        const mcqMatch = sText.match(/^([০-৯]{1,3})\s*[\.\)।]\s*(.+)/) || (inMcqMode ? sText.match(/^([০-৯]{1,3})\s+(.+)/) : null);
        const isOptionLine = /^[কখগঘ][\.\)]\s*/.test(sText) || /\s[খগঘ][\.\)]\s*/.test(sText);
        const nextFewHaveMcqCue = [1, 2, 3].some((off) => {
          const nl = pg.lines[li + off];
          if (!nl) return false;
          const nt = nl.text.trim();
          return /^[কখগঘ][\.\)]/.test(nt) || ANS_RE.test(nt) || /\s[খগঘ][\.\)]\s*/.test(nt);
        });
        const looksLikeMcqStart =
          mcqMatch &&
          !isOptionLine &&
          ((inMcqMode && (inPracticeMode || sText.includes("?") || sText.includes("[") || ANS_RE.test(sText) || nextFewHaveMcqCue)) ||
            sText.includes("?") ||
            sText.includes("[") ||
            (li + 1 < pg.lines.length && /^[কখ][\.\)]/.test(pg.lines[li + 1].text.trim())));

        const isNumberedTheory = !inMcqMode && mcqMatch && mcqMatch[2].length > 75 && !sText.includes("?");

        if (curMcq && !inPracticeMode && curMcq.ans && curMcq.opts.length >= 4 && !looksLikeMcqStart) {
          const isNewContentAfterMcq =
            /^[✓•▸▪★]/.test(sClean) ||
            (/^([^।]{2,52})[-:]$/.test(sClean) && !sClean.includes("উত্তর")) ||
            (!isOptionLine && !ANS_RE.test(sText) && !/^\[/.test(sText) && (/[।]/.test(sClean) || sClean.length > 28));
          if (isNewContentAfterMcq) {
            flushMcq();
            inMcqMode = false;
          }
        }

        if (looksLikeMcqStart && !isNumberedTheory) {
          flushMcq();
          inMcqMode = true;
          let qNum = mcqMatch[1].padStart(2, "০");
          let qBody = mcqMatch[2];
          let src = "";
          let ans = "";

          const ansM = qBody.match(ANS_RE);
          if (ansM) {
            ans = ansM[1];
            qBody = qBody.replace(ANS_RE, "").trim();
          }
          const srcM = qBody.match(/\[([^\]]+)\]/);
          if (srcM) {
            src = srcM[1].trim();
            qBody = qBody.replace(srcM[0], "").trim();
          }
          curMcq = { n: qNum, q: qBody, src, opts: [], ans };
          continue;
        }

        if (!curMcq && inMcqMode && (/^[✓•▸▪★]/.test(sClean) || (/^([^।]{2,52})[-:]$/.test(sClean) && !sClean.includes("উত্তর")))) {
          inMcqMode = false;
          inPracticeMode = false;
        }

        if (curMcq) {
          let rest = sText;
          const ansM = rest.match(ANS_RE);
          if (ansM) {
            curMcq.ans = ansM[1];
            rest = rest.replace(ANS_RE, "").trim();
          }
          const srcM = rest.match(/\[([^\]]+)\]/);
          if (srcM) {
            curMcq.src = (curMcq.src ? curMcq.src + ", " : "") + srcM[1].trim();
            rest = rest.replace(srcM[0], "").trim();
          }
          if (!rest) continue;

          const hasOpts = /(?:^|\s)[কখগঘ][\.\)]\s*/.test(rest);
          if (hasOpts) {
            const parts = rest.split(/(?=(?:^|\s)[কখগঘ][\.\)])/g).map((s) => s.trim()).filter(Boolean);
            for (const part of parts) {
              const om = part.match(/^([কখগঘ])[\.\)]\s*(.*)$/);
              if (om) {
                curMcq.opts.push({ label: om[1], text: om[2].trim() });
              } else if (curMcq.opts.length > 0) {
                curMcq.opts[curMcq.opts.length - 1].text += " " + part;
              } else {
                curMcq.q += " " + part;
              }
            }
            continue;
          }

          if (curMcq.opts.length === 0) {
            curMcq.q += " " + rest;
          } else {
            curMcq.opts[curMcq.opts.length - 1].text += " " + rest;
          }
          continue;
        }

        // Subhead
        if (/^([^।]{2,58})[-:]$/.test(sClean) && !/^[✓•▸▪★]/.test(sClean) && !sClean.includes("উত্তর") && !sClean.includes("=")) {
          blocks.push({ type: "subhead", text: sClean.replace(/[-:]+$/, "").trim() });
          continue;
        }

        // Bullet / checkmark / square / star
        if (/^[✓•▸▪★■☑]/.test(sClean)) {
          const text = sClean.replace(/^[✓•▸▪★■☑]\s*/, "").trim();
          const isStar = sClean.startsWith("★");
          const prev = blocks[blocks.length - 1];
          if (isStar) {
            blocks.push({ type: "callout", text });
          } else if (prev && prev.type === "bullets") {
            prev.items.push(text);
          } else {
            blocks.push({ type: "bullets", items: [text] });
          }
          continue;
        }

        // Continuation of previous bullet / para / callout
        const prev = blocks[blocks.length - 1];
        if (prev && prev.type === "bullets" && prev.items.length > 0) {
          const lastItem = prev.items[prev.items.length - 1];
          const isShortNewBullet = /^[^।]{2,28}:/.test(sClean) && !lastItem.endsWith(",");
          if (!isShortNewBullet && (!/[।!?]$/.test(lastItem) || (/^[ক-হ]/.test(sClean) && lastItem.length < 48 && sClean.length < 55 && !sClean.includes(":")))) {
            prev.items[prev.items.length - 1] += " " + sClean;
            continue;
          }
        }
        if (prev && prev.type === "para" && !/[।!?]$/.test(prev.text) && !/^([^।]{2,34}):/.test(sClean) && !/^টেকনিক/.test(sClean) && prev.text.length < 480) {
          prev.text += " " + sClean;
          continue;
        }
        if (prev && prev.type === "callout" && !/[।!?]$/.test(prev.text) && prev.text.length < 360) {
          prev.text += " " + sClean;
          continue;
        }

        blocks.push({ type: "para", text: sClean });
      }
    }
  }
  flushTable();
  flushEqGrid();
  flushMcq();
  flushAnswerKey();
  return blocks;
}

function renderBlock(b) {
  if (b.type === "banner") {
    return `<div class="section-banner">${esc(b.text)}</div>`;
  }
  if (b.type === "subhead") {
    return `<div class="subhead-pill"><span class="subhead-check">✓</span><span>${esc(b.text)}</span></div>`;
  }
  if (b.type === "para") {
    const kv = b.text.match(/^([^:]{2,38}):\s*(.+)$/);
    if (kv && !kv[1].includes("।")) {
      const isTec = /^টেকনিক/.test(kv[1]);
      if (isTec) {
        return `<div class="callout-box"><strong class="kv-key">${esc(kv[1])}:</strong> ${esc(kv[2])}</div>`;
      }
      return `<p class="body-para"><strong class="kv-key">${esc(kv[1])}:</strong> ${esc(kv[2])}</p>`;
    }
    return `<p class="body-para">${esc(b.text)}</p>`;
  }
  if (b.type === "callout") {
    return `<div class="callout-box">${esc(b.text)}</div>`;
  }
  if (b.type === "bullets") {
    return `<ul class="bullet-list">${b.items.map((it) => `<li><span class="b-arrow">▸</span><span>${esc(it)}</span></li>`).join("")}</ul>`;
  }
  if (b.type === "eqgrid") {
    const rowsHtml = b.rows
      .map((pair) => {
        const renderEq = (eq) => {
          const [lhs, rhs] = eq.split("=").map((x) => x.trim());
          return `<td class="eq-lhs">${esc(lhs || "")}</td><td class="eq-sign">=</td><td class="eq-rhs">${esc(rhs || "")}</td>`;
        };
        return `<tr>${renderEq(pair[0])}${renderEq(pair[1])}</tr>`;
      })
      .join("");
    return `<div class="tbl-wrap eq-wrap"><table class="data-tbl eq-tbl"><tbody>${rowsHtml}</tbody></table></div>`;
  }
  if (b.type === "answerkey") {
    const cols = Math.min(5, Math.max(4, Math.ceil(b.items.length / Math.ceil(b.items.length / 5))));
    const cells = b.items
      .map((it) => `<div class="ak-cell"><span class="ak-num">${esc(it.n)}.</span> <span class="ak-ans">${esc(it.ans)}</span></div>`)
      .join("");
    return `<div class="ak-wrap"><div class="ak-title">উত্তরমালা</div><div class="ak-grid" style="grid-template-columns: repeat(${cols}, 1fr);">${cells}</div></div>`;
  }
  if (b.type === "table") {
    const hdr = b.headers.map((h) => `<th>${esc(h)}</th>`).join("");
    const body = b.rows
      .map((r) => `<tr>${r.map((c, idx) => `<td${idx === 0 ? ' class="td-first"' : ""}>${esc(c)}</td>`).join("")}</tr>`)
      .join("");
    const denseCls = b.headers.length >= 6 ? " data-tbl-dense" : "";
    return `<div class="tbl-wrap"><table class="data-tbl${denseCls}"><thead><tr>${hdr}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  if (b.type === "mcq") {
    const opts = (b.opts || []).slice(0, 4);
    const maxLen = Math.max(...opts.map((o) => String(o.text || "").length), 1);
    const singleCol = maxLen > 20;
    const optsHtml = opts
      .map((o) => `<div class="mcq-opt"><span class="opt-lbl">${esc(o.label)}.</span> <span>${esc(o.text)}</span></div>`)
      .join("");
    const srcHtml = b.src ? ` <span class="mcq-src">(${esc(b.src)})</span>` : "";
    const ansHtml = b.ans ? `<div class="mcq-ans">উত্তর: ${esc(b.ans)}</div>` : "";
    return `
      <div class="mcq-item">
        <div class="mcq-q"><span class="mcq-num">${esc(b.n)}.</span> ${esc(b.q)}${srcHtml}</div>
        <div class="mcq-body">
          <div class="mcq-opts ${singleCol ? "cols-1" : "cols-2"}">${optsHtml}</div>
          ${ansHtml}
        </div>
      </div>
    `;
  }
  return "";
}

function renderLogoSvg(size = 112) {
  return `<img src="data:image/svg+xml;base64,${ICON_SVG_B64}" width="${size}" height="${size}" style="display:block;border-radius:50%;" alt="Job Master" />`;
}

function renderCoverPage(meta) {
  const numBn = wrapBnDigits(meta.lectureNum);
  const topicHtml = meta.coverItems
    ? `<ul class="cover-topic-list">${meta.coverItems.map((it) => `<li>▸ ${esc(it)}</li>`).join("")}</ul>`
    : `<div class="cover-topic-title">${esc(meta.title)}</div>`;
  return `
  <section class="page cover-page">
    <div class="frame">
      <div class="cover-inner">
        <div class="cover-top-pill">বিসিএস • ব্যাংক • প্রাইমারি • নিবন্ধন ও সকল সরকারি চাকরি</div>
        <div class="cover-lec-pill">লেকচার - ${numBn}</div>
        <div class="cover-topic-box">
          <div class="cover-topic-label">আলোচ্য বিষয়:</div>
          ${topicHtml}
        </div>
        <div class="cover-subject">${esc(meta.subject)}</div>
        <div class="cover-divider"></div>
        <div class="cover-ed-label">সম্পাদনায়</div>
        <div class="cover-ed-team">জব মাস্টার টিম</div>
        <div class="cover-logo-ring">${renderLogoSvg(144)}</div>
      </div>
      <div class="footer-bar">'Job Master' অ্যাপ ইনস্টল করতে 'প্লে স্টোরে' সার্চ করুন Job Master লিখে</div>
    </div>
  </section>`;
}

function renderPromoPage(pageNumBn) {
  const pHtml = wrapBnDigits(pageNumBn);
  const features = [
    ["লাইভ কুইজ ও প্রতিযোগিতা", "প্রতিদিনের লাইভ কুইজে অংশ নিয়ে জিতে নিন আকর্ষণীয় পুরস্কার।", "🏆"],
    ["লেকচার শিট ও PDF নোট", "বিষয়ভিত্তিক সাজানো লেকচার শিট পড়ুন ও ডাউনলোড করুন।", "📄"],
    ["প্রশ্নব্যাংক ও মডেল টেস্ট", "মূল পরীক্ষার আদলে সময়, নেগেটিভ মার্কিং ও ব্যাখ্যাসহ সমাধান।", "✓"],
    ["রেজাল্ট বোর্ড ও বিশ্লেষণ", "সঠিক, ভুল, এড়িয়ে যাওয়া ও পারফরম্যান্স দেখুন এক নজরে।", "↗"],
    ["সর্বশেষ চাকরির বিজ্ঞপ্তি", "সরকারি ও বেসরকারি সকল নিয়োগ সার্কুলার সবার আগে পান।", "▣"],
    ["র‍্যাংকিং ও স্মার্ট প্রস্তুতি", "সারাদেশের প্রতিযোগীদের সাথে নিজেকে যাচাই করুন প্রতিদিন।", "★"],
  ];
  const featHtml = features
    .map(
      ([t, s, ic]) => `
      <div class="promo-feat">
        <div class="promo-feat-ico">${ic}</div>
        <div>
          <div class="promo-feat-t">${esc(t)}</div>
          <div class="promo-feat-s">${esc(s)}</div>
        </div>
      </div>`
    )
    .join("");

  return `
  <section class="page promo-page">
    <div class="frame">
      <div class="page-num-pill">পৃষ্ঠা নম্বর: ${pHtml}</div>
      <div class="promo-content">
        <div class="promo-hero">
          <div class="promo-hero-logo">${renderLogoSvg(86)}</div>
          <div class="promo-hero-text">
            <div class="promo-hero-badge">চাকরির সেরা প্রস্তুতি প্ল্যাটফর্ম</div>
            <div class="promo-hero-title">এক অ্যাপেই সম্পূর্ণ চাকরির প্রস্তুতি!</div>
            <div class="promo-hero-sub">বিসিএস, প্রাইমারি শিক্ষক নিয়োগ, শিক্ষক নিবন্ধন (NTRCA), ব্যাংক নিয়োগ ও বিভিন্ন মন্ত্রণালয়ের নিয়োগসহ যেকোনো সরকারি চাকরির প্রস্তুতি নিন স্মার্টভাবে।</div>
          </div>
        </div>

        <div class="promo-sec-head">কেন Job Master অ্যাপ ব্যবহার করবেন?</div>

        <div class="promo-grid">
          <div class="promo-left">
            ${featHtml}
            <div class="promo-store-row">
              <div class="gplay-btn">
                <span class="gplay-tri">▶</span>
                <div>
                  <div class="gplay-small">GET IT ON</div>
                  <div class="gplay-big">Google Play</div>
                </div>
              </div>
              <div class="search-pill">Search: Job Master</div>
            </div>
          </div>

          <div class="promo-right">
            <div class="phone-stage">
              <div class="phone-ambient"></div>
              <div class="real-phone">
                <div class="btn-vol-up"></div>
                <div class="btn-vol-dn"></div>
                <div class="btn-power"></div>
                <div class="phone-bezel">
                  <div class="phone-screen">
                    <div class="phone-status">
                      <span class="st-time"><span class="bn-num">৯:৪১</span></span>
                      <div class="phone-punch"><div class="lens-glint"></div></div>
                      <span class="st-icons">▲ 5G ▮</span>
                    </div>
                    <img class="phone-app-shot" src="data:image/jpeg;base64,${HOME_JPG_B64}" alt="Job Master App" />
                    <div class="phone-home-bar"></div>
                    <div class="screen-glass-sheen"></div>
                  </div>
                </div>
              </div>
              <div class="phone-caption">লাইভ এক্সাম, কোর্স, কুইজ ও স্মার্ট প্রস্তুতি</div>
            </div>
          </div>
        </div>

        <div class="promo-cta">
          <div class="promo-cta-title">আজই প্লে স্টোর থেকে ফ্রি ইনস্টল করুন Job Master অ্যাপ!</div>
          <div class="promo-cta-sub">নিয়মিত প্র্যাকটিস • র‍্যাংকিংয়ে এগিয়ে থাকুন • এগিয়ে যান স্বপ্নের সরকারি চাকরির দিকে</div>
        </div>
      </div>
      <div class="footer-bar">'Job Master' অ্যাপ ইনস্টল করতে 'প্লে স্টোরে' সার্চ করুন Job Master লিখে</div>
    </div>
  </section>`;
}

function buildBaseStyles() {
  return `
  ${FONT_CSS}
  @page { size: A4 portrait; margin: 0; }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    background: #ffffff;
    color: #111827;
  }
  .bn-num {
    font-family: "Anek Bangla", "Hind Siliguri", sans-serif;
    font-weight: inherit;
    font-style: inherit;
    letter-spacing: 0.01em;
  }
  .jm-sup {
    font-size: 0.65em;
    line-height: 0;
    vertical-align: super;
    font-weight: 700;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 5.5mm;
    background: #ffffff;
    page-break-after: always;
    break-after: page;
    position: relative;
    overflow: hidden;
  }
  .page:last-child { page-break-after: auto; break-after: auto; }
  .frame {
    width: 100%;
    height: 100%;
    border: 2px solid #FF6B00;
    border-radius: 10px;
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: visible;
    background: #ffffff;
  }
  .page-num-pill {
    position: absolute;
    top: -13px;
    left: 50%;
    transform: translateX(-50%);
    background: #ffffff;
    border: 1.5px solid #FF6B00;
    border-radius: 999px;
    padding: 2px 18px 2.5px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #C2410C;
    line-height: 1.28;
    z-index: 10;
    white-space: nowrap;
  }
  .footer-bar {
    margin-top: auto;
    background: #FF6B00;
    color: #ffffff;
    text-align: center;
    padding: 6.5px 10px 7.5px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 14.5px;
    font-weight: 700;
    letter-spacing: 0.1px;
    border-bottom-left-radius: 7.5px;
    border-bottom-right-radius: 7.5px;
    flex-shrink: 0;
  }

  /* Cover Page */
  .cover-inner {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 18mm 14mm 12mm;
    text-align: center;
  }
  .cover-top-pill {
    border: 1.2px solid #FDBA74;
    background: #FFF7ED;
    color: #9A3412;
    font-size: 15px;
    font-weight: 700;
    padding: 6px 24px;
    border-radius: 999px;
    margin-bottom: 24px;
  }
  .cover-lec-pill {
    background: #FF6B00;
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 32px;
    font-weight: 700;
    padding: 8px 48px 10px;
    border-radius: 16px;
    margin-bottom: 28px;
    box-shadow: 0 4px 12px rgba(255, 107, 0, 0.24);
  }
  .cover-topic-box {
    width: 100%;
    border: 1.8px solid #F97316;
    border-radius: 16px;
    padding: 20px 24px 24px;
    margin-bottom: 30px;
    background: #FFFCF9;
  }
  .cover-topic-label {
    font-size: 18px;
    font-weight: 700;
    color: #EA580C;
    margin-bottom: 8px;
  }
  .cover-topic-title {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 33px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.3;
  }
  .cover-topic-list {
    list-style: none;
    display: inline-block;
    text-align: left;
    margin-top: 6px;
  }
  .cover-topic-list li {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.5;
  }
  .cover-subject {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 42px;
    font-weight: 700;
    color: #0F172A;
    margin-bottom: 18px;
  }
  .cover-divider {
    width: 120px;
    height: 4.5px;
    border-radius: 99px;
    background: #FF6B00;
    margin-bottom: 24px;
  }
  .cover-ed-label {
    font-size: 19px;
    font-weight: 700;
    color: #EA580C;
    border-bottom: 2px solid #FF6B00;
    padding-bottom: 2px;
    margin-bottom: 8px;
  }
  .cover-ed-team {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 30px;
    font-weight: 700;
    color: #0F172A;
    margin-bottom: 26px;
  }
  .cover-logo-ring {
    width: 162px;
    height: 162px;
    border-radius: 50%;
    border: 5px solid #1E293B;
    outline: 3.5px solid #FF6B00;
    outline-offset: -8px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.14);
  }

  /* Content Page — exact match to বাংলাদেশ বিষয়াবলী */
  .page-body {
    flex: 1;
    min-height: 0;
    padding: 21px 15px 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .page-body > * { flex-shrink: 0; max-width: 100%; }
  .page-body.mcq-spread { justify-content: space-between; }
  .page-body.mcq-spread .mcq-item:last-of-type { border-bottom: none; }

  .section-banner {
    background: #FF6B00;
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 30px;
    font-weight: 700;
    text-align: center;
    padding: 9px 14px 10px;
    border-radius: 9px;
    margin: 10px 0 12px;
    line-height: 1.28;
    flex-shrink: 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .page-body > .section-banner:first-child { margin-top: 2px; }

  .subhead-pill {
    display: inline-flex;
    align-items: flex-start;
    align-self: flex-start;
    max-width: 100%;
    gap: 9px;
    background: #FF6B00;
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 24px;
    font-weight: 700;
    padding: 6px 15px 7px;
    border-radius: 8px;
    margin: 10px 0 8px;
    line-height: 1.28;
    flex-shrink: 0;
    white-space: normal;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .subhead-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 21px;
    height: 21px;
    border: 1.8px solid #ffffff;
    border-radius: 4px;
    font-size: 13.5px;
    line-height: 1;
    margin-top: 4px;
    flex-shrink: 0;
  }

  .body-para {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 25.5px;
    line-height: 1.44;
    color: #0F172A;
    margin-bottom: 9px;
    text-align: left;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .kv-key { color: #9A3412; font-weight: 700; }

  .callout-box {
    border-left: 4.5px solid #FF6B00;
    background: #FFF7ED;
    padding: 10px 14px;
    margin: 8px 0 10px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 24.5px;
    line-height: 1.44;
    color: #1F2937;
    border-radius: 0 8px 8px 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }

  .bullet-list { list-style: none; margin: 4px 0 8px; }
  .bullet-list li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 25.5px;
    line-height: 1.42;
    color: #0F172A;
    margin-bottom: 8.5px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .bullet-list li > *:last-child { min-width: 0; flex: 1; }
  .b-arrow {
    color: #FF6B00;
    font-weight: 700;
    flex-shrink: 0;
    font-size: 21px;
    line-height: 1.62;
  }

  /* Data Tables */
  .tbl-wrap {
    width: 100%;
    border: 1.5px solid #F97316;
    border-radius: 8px;
    overflow: hidden;
    margin: 8px 0 11px;
  }
  .data-tbl {
    width: 100%;
    table-layout: auto;
    border-collapse: collapse;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 21.5px;
  }
  .data-tbl-dense { font-size: 16.5px; }
  .data-tbl-dense th { font-size: 16.5px; padding: 6px 5px; text-align: center; }
  .data-tbl-dense td { padding: 6px 5px; text-align: center; }
  .data-tbl thead tr {
    background: #FFF1E6;
    border-bottom: 1.5px solid #FDBA74;
  }
  .data-tbl th {
    color: #C2410C;
    font-weight: 700;
    font-size: 22.5px;
    text-align: left;
    padding: 7.5px 8.5px;
    border-right: 1px solid #FED7AA;
    line-height: 1.28;
    overflow-wrap: normal;
    word-break: normal;
  }
  .data-tbl th:last-child, .data-tbl td:last-child { border-right: none; }
  .data-tbl td {
    padding: 7px 8.5px;
    color: #0F172A;
    border-top: 1px solid #FDE6D2;
    border-right: 1px solid #FDE6D2;
    line-height: 1.36;
    vertical-align: top;
    overflow-wrap: normal;
    word-break: normal;
  }
  .data-tbl tbody tr:nth-child(even) { background: #FFFAF5; }
  .data-tbl td.td-first { font-weight: 600; color: #0F172A; }

  /* 2-col Sandhi Equation Grid */
  .eq-wrap { margin: 7px 0 10px; }
  .eq-tbl { font-size: 21.5px; }
  .eq-tbl td { padding: 6.5px 7px; vertical-align: middle; border-top: 1px solid #FDE6D2; }
  .eq-tbl tr:first-child td { border-top: none; }
  .eq-lhs { font-weight: 700; color: #0F172A; border-right: none !important; width: 19%; white-space: nowrap; }
  .eq-sign { font-weight: 700; color: #EA580C; text-align: center; border-right: none !important; width: 4%; padding: 6px 2px !important; }
  .eq-rhs { color: #1F2937; width: 27%; border-right: 1.5px solid #FDBA74 !important; }
  .eq-tbl td:last-child { border-right: none !important; }

  /* Practice Answer Key Grid */
  .ak-wrap {
    margin: 10px 0 12px;
    border: 1.5px solid #F97316;
    border-radius: 9px;
    overflow: hidden;
    background: #FFFCF9;
  }
  .ak-title {
    background: #FFF1E6;
    color: #C2410C;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 22px;
    font-weight: 700;
    text-align: center;
    padding: 6px 12px;
    border-bottom: 1.5px solid #FDBA74;
  }
  .ak-grid {
    display: grid;
    gap: 0;
  }
  .ak-cell {
    padding: 7px 8px;
    text-align: center;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 21px;
    border-right: 1px solid #FDE6D2;
    border-bottom: 1px solid #FDE6D2;
  }
  .ak-num { font-weight: 700; color: #EA580C; }
  .ak-ans { font-weight: 700; color: #0F172A; }

  /* MCQs */
  .mcq-item {
    border-bottom: 1.3px solid #FDBA74;
    padding: 10px 0 11px;
    width: 100%;
  }
  .mcq-q {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 25.5px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.35;
    margin-bottom: 7px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .mcq-num { color: #EA580C; font-weight: 700; margin-right: 4px; }
  .mcq-src { font-size: 17.5px; font-weight: 500; color: #4B5563; }
  .mcq-body {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
  }
  .mcq-opts {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 5px 14px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    color: #1F2937;
    line-height: 1.33;
  }
  .mcq-opt { min-width: 0; overflow-wrap: break-word; word-break: break-word; }
  .mcq-opts.cols-2 { grid-template-columns: 1fr 1fr; }
  .mcq-opts.cols-1 { grid-template-columns: 1fr; }
  .opt-lbl { font-weight: 700; color: #0F172A; }
  .mcq-ans {
    background: #FF6B00;
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 19.5px;
    font-weight: 700;
    padding: 5px 13px 6px;
    border-radius: 7px;
    white-space: nowrap;
    flex-shrink: 0;
    align-self: center;
  }

  .end-pill-wrap {
    margin-top: 18px;
    display: flex;
    justify-content: center;
  }
  .end-pill {
    background: #FF6B00;
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 26px;
    font-weight: 700;
    padding: 8px 50px 9px;
    border-radius: 999px;
  }

  /* Page 4 Promo Page */
  .promo-content {
    flex: 1;
    padding: 16px 17px 12px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }
  .promo-hero {
    background: linear-gradient(135deg, #FF7A18 0%, #F95700 100%);
    border-radius: 13px;
    padding: 15px 18px;
    display: flex;
    align-items: center;
    gap: 15px;
    color: #ffffff;
    box-shadow: 0 6px 16px rgba(249, 87, 0, 0.22);
  }
  .promo-hero-logo {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16);
    border: 3px solid rgba(255, 255, 255, 0.85);
  }
  .promo-hero-badge {
    display: inline-block;
    background: rgba(255, 255, 255, 0.22);
    border: 1px solid rgba(255, 255, 255, 0.38);
    border-radius: 999px;
    padding: 2px 11px;
    font-size: 10.8px;
    font-weight: 600;
    margin-bottom: 5px;
  }
  .promo-hero-title {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.22;
    margin-bottom: 4px;
  }
  .promo-hero-sub { font-size: 11.5px; line-height: 1.48; opacity: 0.96; }
  .promo-sec-head {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 17px;
    font-weight: 700;
    color: #EA580C;
    margin: 10px 0 4px;
  }
  .promo-grid { display: flex; align-items: center; gap: 16px; flex: 1; }
  .promo-left { flex: 1.12; display: flex; flex-direction: column; gap: 8px; }
  .promo-feat {
    display: flex;
    align-items: center;
    gap: 10px;
    border: 1px solid #FED7AA;
    border-radius: 10px;
    padding: 8px 11px;
    background: #FFFDFB;
  }
  .promo-feat-ico {
    width: 30px;
    height: 30px;
    border-radius: 8px;
    background: #FFF1E6;
    color: #EA580C;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
    flex-shrink: 0;
    border: 1px solid #FED7AA;
  }
  .promo-feat-t { font-size: 12.6px; font-weight: 700; color: #0F172A; line-height: 1.3; }
  .promo-feat-s { font-size: 10.7px; color: #4B5563; line-height: 1.35; }
  .promo-store-row { display: flex; align-items: center; gap: 10px; margin-top: 6px; }
  .gplay-btn {
    background: #0F172A;
    color: #ffffff;
    border-radius: 8px;
    padding: 6px 13px;
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .gplay-tri { color: #38BDF8; font-size: 14px; }
  .gplay-small { font-size: 7.5px; letter-spacing: 0.5px; opacity: 0.85; line-height: 1; }
  .gplay-big { font-size: 12.5px; font-weight: 700; line-height: 1.15; }
  .search-pill {
    flex: 1;
    border: 1.4px solid #FDBA74;
    background: #FFF7ED;
    color: #C2410C;
    font-weight: 700;
    font-size: 12.5px;
    text-align: center;
    padding: 8px 10px;
    border-radius: 8px;
  }
  .promo-right {
    flex: 0.88;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .phone-stage { position: relative; display: flex; flex-direction: column; align-items: center; }
  .phone-ambient {
    position: absolute;
    width: 220px;
    height: 360px;
    top: 32px;
    left: 50%;
    transform: translateX(-50%);
    background: radial-gradient(ellipse at center, rgba(255, 107, 0, 0.22) 0%, rgba(15, 23, 42, 0.08) 50%, transparent 72%);
    z-index: 0;
  }
  .real-phone {
    position: relative;
    z-index: 2;
    width: 214px;
    height: 446px;
    border-radius: 36px;
    padding: 3.5px;
    background: linear-gradient(145deg, #64748B 0%, #334155 18%, #94A3B8 38%, #1E293B 62%, #475569 85%, #0F172A 100%);
    box-shadow: 0 22px 38px -10px rgba(15, 23, 42, 0.42), 0 10px 18px -6px rgba(15, 23, 42, 0.28), 0 0 0 0.8px rgba(15, 23, 42, 0.65), inset 0 1px 1.5px rgba(255, 255, 255, 0.55), inset 0 -1px 1.5px rgba(0, 0, 0, 0.45);
  }
  .btn-vol-up, .btn-vol-dn, .btn-power { position: absolute; background: linear-gradient(180deg, #94A3B8, #334155, #64748B); border-radius: 2px; }
  .btn-vol-up { left: -2.5px; top: 92px; width: 2.5px; height: 32px; }
  .btn-vol-dn { left: -2.5px; top: 132px; width: 2.5px; height: 32px; }
  .btn-power  { right: -2.5px; top: 112px; width: 2.5px; height: 48px; }
  .phone-bezel { width: 100%; height: 100%; background: #020617; border-radius: 32.5px; padding: 6.5px; box-shadow: inset 0 0 4px rgba(255,255,255,0.12); }
  .phone-screen { position: relative; width: 100%; height: 100%; border-radius: 26.5px; overflow: hidden; background: #ffffff; display: flex; flex-direction: column; }
  .phone-status { height: 20px; padding: 0 12px; background: #ffffff; display: flex; align-items: center; justify-content: space-between; font-size: 7.5px; font-weight: 700; color: #0F172A; flex-shrink: 0; }
  .phone-punch { width: 38px; height: 10px; background: #020617; border-radius: 999px; display: flex; align-items: center; justify-content: flex-end; padding-right: 3px; }
  .lens-glint { width: 5px; height: 5px; border-radius: 50%; background: radial-gradient(circle at 35% 35%, #60A5FA 0%, #1E3A8A 45%, #020617 100%); }
  .phone-app-shot { width: 100%; flex: 1; object-fit: cover; object-position: top center; display: block; }
  .phone-home-bar { position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%); width: 68px; height: 3.2px; border-radius: 99px; background: rgba(15, 23, 42, 0.35); z-index: 4; }
  .screen-glass-sheen { position: absolute; inset: 0; background: linear-gradient(128deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.05) 100%); pointer-events: none; z-index: 3; }
  .phone-caption { position: relative; z-index: 2; margin-top: 10px; font-size: 11px; font-weight: 700; color: #EA580C; text-align: center; }
  .promo-cta { background: #0F172A; color: #ffffff; border-radius: 12px; padding: 13px 18px; text-align: center; margin-top: 10px; }
  .promo-cta-title { font-family: "Poppins", "Hind Siliguri", sans-serif; font-size: 18px; font-weight: 700; margin-bottom: 3px; }
  .promo-cta-sub { font-size: 11.4px; font-weight: 600; color: #FDBA74; }
  `;
}

function buildBlocksForDoc(id) {
  const data = JSON.parse(fs.readFileSync(path.join(EXTRACTED_DIR, `${id}.json`), "utf8"));

  if (id === "N1") {
    return {
      meta: {
        slug: data.slug,
        subject: data.subject,
        lectureNum: data.lectureNum,
        title: data.title,
        coverItems: ["ব্যাকরণের আলোচ্য বিষয়", "ধ্বনি ও বর্ণ", "যুক্তবর্ণ ও ফলা", "ধ্বনির পরিবর্তন ও বিগত প্রশ্ন"],
      },
      blocks: [...N1_THEORY_BLOCKS, ...mcqSectionsToBlocks(N1_MCQ_SECTIONS)],
    };
  }

  if (id === "N2") {
    // Keep clean Bijoy theory p2-p14 (BEFORE corrupted BCS header)
    const theoryPages = data.pages
      .filter((p) => p.srcPage >= 2 && p.srcPage <= 14)
      .map((p) => {
        if (p.srcPage !== 14) return p;
        const cutIdx = p.lines.findIndex((l) => /প্র\s*গে|বিগত\s*সাল/.test(l.text));
        return { ...p, lines: cutIdx >= 0 ? p.lines.slice(0, cutIdx) : p.lines };
      });
    // Keep clean Bijoy Primary MCQs p27 (starting at "প্রাথমিক শিক্ষক") through p38
    const primaryPages = data.pages
      .filter((p) => p.srcPage >= 27 && p.srcPage <= 38)
      .map((p) => {
        if (p.srcPage !== 27) return p;
        const startIdx = p.lines.findIndex((l) => /প্রাথমিক\s*শিক্ষক/.test(l.text) || /িাথপ্রেক\s*প্রিক্ষক/.test(l.text));
        if (startIdx < 0) return p;
        const sliced = p.lines.slice(startIdx).map((l, i) =>
          i === 0 ? { ...l, text: "বিগত সালে আসা প্রাথমিক শিক্ষক নিয়োগ পরীক্ষার প্রশ্নসমূহ" } : l
        );
        return { ...p, lines: sliced };
      });

    return {
      meta: {
        slug: data.slug,
        subject: data.subject,
        lectureNum: data.lectureNum,
        title: data.title,
        coverItems: ["স্বরসন্ধি ও শর্টকাট টেকনিক", "ব্যঞ্জনসন্ধি ও বিশেষ নিয়ম", "বিসর্গ সন্ধি ও নিপাতনে সিদ্ধ", "বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন প্রশ্ন"],
      },
      blocks: [
        ...parseSourceLinesToBlocks(theoryPages, { isN2: true }),
        ...mcqSectionsToBlocks([N2_BCS_SECTION, N2_NON_CADRE_SECTION]),
        ...parseSourceLinesToBlocks(primaryPages, { isN2: true }),
        ...mcqSectionsToBlocks([N2_NTRCA_SECTION]),
      ],
    };
  }

  if (id === "N5") {
    const pages = preprocessN5Pages(data.pages);
    return {
      meta: {
        slug: data.slug,
        subject: data.subject,
        lectureNum: data.lectureNum,
        title: data.title,
        coverItems: ["কম্পিউটারের ইতিহাস ও জনক", "কম্পিউটারের প্রকারভেদ", "কম্পিউটারের প্রজন্ম", "বিগত ও অনুশীলনমূলক প্রশ্নাবলি"],
      },
      blocks: parseSourceLinesToBlocks(pages),
    };
  }

  if (id === "N4") {
    const blocks = fixN4RegionalTables(parseSourceLinesToBlocks(data.pages));
    return {
      meta: {
        slug: data.slug,
        subject: data.subject,
        lectureNum: data.lectureNum,
        title: data.title,
        coverItems: ["মহাদেশসমূহ ও এশিয়া পরিচিতি", "এশিয়ার আঞ্চলিক দেশ ও রাজধানী", "গুরুত্বপূর্ণ দেশ ও ঘটনাপ্রবাহ", "বিগত ও অনুশীলনমূলক প্রশ্নাবলি"],
      },
      blocks,
    };
  }

  if (id === "N3") {
    const blocks = fixN3CleanTables(parseSourceLinesToBlocks(data.pages));
    return {
      meta: {
        slug: data.slug,
        subject: data.subject,
        lectureNum: data.lectureNum,
        title: data.title,
        coverItems: ["মহাসাগর, সাগর ও উপসাগর", "স্থলবেষ্টিত রাষ্ট্র ও দ্বীপসমূহ", "উপদ্বীপ, হ্রদ ও প্রণালিসমূহ", "বিগত ও অনুশীলনমূলক প্রশ্নাবলি"],
      },
      blocks,
    };
  }

  return {
    meta: {
      slug: data.slug,
      subject: data.subject,
      lectureNum: data.lectureNum,
      title: data.title,
    },
    blocks: parseSourceLinesToBlocks(data.pages),
  };
}

// Replace N3's merged/multi-line geo tables (srcPage 6–12) with exact clean structured tables
function fixN3CleanTables(blocks) {
  const startIdx = blocks.findIndex((b) => (b.text || "").trim() === "স্থলবেষ্টিত রাষ্ট্র");
  const endIdx = blocks.findIndex((b) => /বিসিএস পরীক্ষায় আসা বিগত/.test(b.text || ""));
  if (startIdx < 0 || endIdx <= startIdx) return blocks;

  const cleanMiddle = [
    { type: "banner", text: "স্থলবেষ্টিত রাষ্ট্র" },
    {
      type: "bullets",
      items: ["বিশ্বের মোট স্থলবেষ্টিত দেশের সংখ্যা ৪৫টি। এই দেশগুলোর নিজস্ব সমুদ্র বন্দর নেই। ইউরোপের বৃহত্তম স্থলবেষ্টিত দেশ হাঙ্গেরি।"],
    },
    {
      type: "table",
      headers: ["মহাদেশ", "দেশের সংখ্যা", "দেশের নাম"],
      rows: [
        ["এশিয়া", "১০", "নেপাল, ভুটান, আফগানিস্তান, লাওস, মঙ্গোলিয়া, কাজাখস্তান, কিরগিজস্তান, উজবেকিস্তান, তাজাকিস্তান, তুর্কমেনিস্তান।"],
        ["আফ্রিকা", "১৬", "মালি, নাইজার, উগান্ডা, বতসোয়ানা, জিম্বাবুয়ে, রুয়ান্ডা, বুরুন্ডি, মালাবি, জাম্বিয়া, ইথিওপিয়া, চাদ, মধ্য আফ্রিকা প্রজাতন্ত্র, লেসেথো, বারকিনা ফাসো, সোয়াজিল্যান্ড, দক্ষিণ সুদান।"],
        ["ইউরোপ", "১৭", "হাঙ্গেরি, অস্ট্রিয়া, সুইজারল্যান্ড, মালদোভা, শ্লোভাকিয়া, চেক প্রজাতন্ত্র, কসোভো, বেলারুশ, সার্বিয়া, লক্সেমবার্গ, লিচেনস্টাইন, আর্মেনিয়া, ভ্যাটিকান সিটি, অ্যান্ডোরা, মেসিডোনিয়া, আজারবাইজান, স্যান মেরিনো।"],
        ["আমেরিকা", "২", "প্যারাগুয়ে, বলিভিয়া।"],
      ],
    },
    { type: "banner", text: "বিশ্বের প্রধান দ্বীপসমূহ" },
    {
      type: "table",
      headers: ["নাম", "দেশ/দেশসমূহ", "তথ্যসমূহ"],
      rows: [
        ["গ্রিনল্যান্ড", "ডেনমার্ক", "আর্কটিক ও আটলান্টিক মহাসাগরের মাঝে অবস্থিত।"],
        ["নিউগিনি", "ইন্দোনেশিয়া, পাপুয়া নিউগিনি", "—"],
        ["বোর্নিও", "ইন্দোনেশিয়া, মালয়েশিয়া, ব্রুনাই", "—"],
        ["মাদাগাস্কার", "মাদাগাস্কার", "ভারত মহাসাগরের বৃহত্তম দ্বীপ।"],
        ["বাফিন দ্বীপ", "কানাডা", "—"],
      ],
    },
    { type: "subhead", text: "বিশ্বের প্রধান দ্বীপগুলোর অবস্থান" },
    {
      type: "bullets",
      items: [
        "প্রশান্ত মহাসাগর: বোর্নিও, নিউজিল্যান্ড, ফিলিপাইন, জাপান, পূর্ব তিমুর, মাইক্রোনেশিয়া, মেলোনিশিয়া, পলিনেশিয়া দ্বীপপুঞ্জ, শাখালিন দ্বীপপুঞ্জ, কুড়িল দ্বীপপুঞ্জ (জাপান)।",
        "দক্ষিণ চীন সাগর: ম্যাকাও (চীন), স্প্রাটলি দ্বীপপুঞ্জ।",
        "ভারত মহাসাগর: মাদাগাস্কার, সুমাত্রা (ইন্দোনেশিয়া), জাভা (ইন্দোনেশিয়া), সেলিবিস দ্বীপ (ইন্দোনেশিয়া), শ্রীলঙ্কা, মান্নার দ্বীপ (শ্রীলঙ্কা), মরিশাস, লাক্কাদ্বীপ (ভারত)।",
        "বঙ্গোপসাগর: আন্দামান ও নিকোবর দ্বীপপুঞ্জ (ভারত)।",
        "আরব সাগর: মালদ্বীপ।",
        "পারস্য উপসাগর: আবু মুসা (ইরান), পাম দ্বীপ।",
        "আটলান্টিক মহাসাগর: ফকল্যান্ড, গ্রেট ব্রিটিন, সেন্ট হেলেনা (যুক্তরাজ্য), রোবেন দ্বীপ (দক্ষিণ আফ্রিকা)।",
        "ভূমধ্যসাগর: সিসিলি (ইতালি), সাইপ্রাস, কর্সিকা (ফ্রান্স), মাল্টা।",
        "ক্যারিবিয়ান সাগর: কিউবা।",
      ],
    },
    { type: "subhead", text: "দ্বীপরাষ্ট্র" },
    {
      type: "table",
      headers: ["অঞ্চল", "দ্বীপরাষ্ট্রসমূহ"],
      rows: [
        ["এশিয়া", "ইন্দোনেশিয়া, জাপান, ফিলিপাইন, ব্রুনাই, পূর্ব তিমুর, সাইপ্রাস, তাইওয়ান, বাহরাইন, শ্রীলঙ্কা, মালদ্বীপ।"],
        ["ইউরোপ", "যুক্তরাজ্য, আয়ারল্যান্ড, আইসল্যান্ড, মাল্টা।"],
        ["আফ্রিকা", "কেপভার্দে, মাদাগাস্কার, কমোরোস, সিচেলিস, সাওটোমে এন্ড প্রিন্সিপে।"],
        ["উত্তর আমেরিকা", "এন্টিগুয়া ও বারমুডা, বাহামা, কিউবা, বার্বাডোস, ডোমিনিকা প্রজাতন্ত্র, ডোমিনিকা, গ্রানাডা, হাইতি, জ্যামাইকা, সেন্ট লুসিয়া, সেন্ট ভিনসেন্ট এন্ড গ্রানাডাইন্স, ত্রিনিদাদ এন্ড টোব্যাগো, সেন্ট কিটস এন্ড নেভিস।"],
      ],
    },
    {
      type: "callout",
      text: "সামগ্রিকভাবে দক্ষিণ প্রশান্ত মহাসাগরের সব দ্বীপ ওশেনিয়া (Oceania) নামে পরিচিত। ওশেনিয়া = পলিনেশিয়া + মাইক্রোনেশিয়া + অস্ট্রেলেশিয়া + মেলানেশিয়া।",
    },
    {
      type: "table",
      headers: ["অঞ্চল", "দ্বীপ ও দেশসমূহ"],
      rows: [
        ["পলিনেশিয়া", "টোঙ্গা, সামোয়া, টুভ্যালু, হাওয়াই (যুক্তরাষ্ট্র), কুক দ্বীপপুঞ্জ (নিউজিল্যান্ড), ইস্টার দ্বীপপুঞ্জ (চিলি)।"],
        ["মাইক্রোনেশিয়া", "ওয়াক দ্বীপপুঞ্জ (যুক্তরাষ্ট্র), গুয়াম (যুক্তরাষ্ট্র), নাউরু, পালাউ, মার্শাল দ্বীপপুঞ্জ, কিরিবাতি, ফেডারেল স্টেট অব মাইক্রোনেশিয়া।"],
        ["অস্ট্রেলেশিয়া", "নিউজিল্যান্ড, অস্ট্রেলিয়া।"],
        ["মেলানেশিয়া", "ভানুয়াতু, পাপুয়া নিউগিনি, নিউক্যালডোনিয়া (ফ্রান্স), ফিজি, সলোমান দ্বীপপুঞ্জ।"],
      ],
    },
    { type: "banner", text: "উপদ্বীপ" },
    {
      type: "table",
      headers: ["উপদ্বীপ", "উপদ্বীপ সম্পর্কিত তথ্যাবলি"],
      rows: [
        ["জাজিরাতুল আরব", "আরবি ‘জাজিরাতুল আরব’ শব্দের অর্থ ‘আরবদের দ্বীপ’। প্রকৃতপক্ষে এটি দ্বীপ নয় বরং একটি উপদ্বীপ। এটি এশিয়ার পশ্চিমাংশে অবস্থিত পৃথিবীর বৃহত্তম উপদ্বীপ।"],
        ["ইতালিয়ান", "ভূমধ্যসাগর অঞ্চলে অবস্থিত। উপদ্বীপের দেশসমূহ— ইতালি, ভ্যাটিক্যান সিটি ও স্যানম্যারিনো।"],
        ["কোরীয়", "জাপান সাগর ও পীত সাগরের মধ্যে অবস্থিত।"],
        ["সিনাই", "মিশরের সবচেয়ে পূর্বে অবস্থিত ত্রিভুজাকৃতি একটি উপদ্বীপ। এটি মিশরের একমাত্র এলাকা যা আফ্রিকায় নয়, এশিয়ায় অবস্থিত এবং কার্যত আফ্রিকা এবং এশিয়ার মধ্যে ভূমি সেতুর কাজ করে।"],
        ["জাফনা", "শ্রীলঙ্কার উত্তরাঞ্চলীয় প্রদেশে অবস্থিত তামিল অধ্যুষিত উপদ্বীপ। ‘এলিফ্যান্ট পাস’-কে জাফনা উপদ্বীপের প্রবেশদ্বার বলা হয়।"],
        ["বলাকান", "—"],
        ["ইবেরিয়ান", "—"],
      ],
    },
    { type: "banner", text: "হ্রদ" },
    {
      type: "table",
      headers: ["নাম", "অবস্থান", "তথ্যসমূহ"],
      rows: [
        ["কাস্পিয়ান সাগর", "আজারবাইজান, রাশিয়া, কাজাখস্তান, তুর্কিমেনিস্তান, ইরান", "লবণাক্ত পানির হ্রদ। আয়তনে বিশ্বের বৃহত্তম হ্রদ।"],
        ["সুপিরিয়র", "যুক্তরাষ্ট্র-কানাডা", "বিশ্বের বৃহত্তম সুপেয় পানির হ্রদ।"],
        ["হুরন", "যুক্তরাষ্ট্র-কানাডা", "যুক্তরাষ্ট্র ও কানাডায় অবস্থিত ৫টি লেকসকে একত্রে গ্রেট লেকস বলে।"],
        ["মিসিগান", "যুক্তরাষ্ট্র", "গ্রেট লেকসগুলো হলো— সুপিরিয়র, হুরন, মিসিগান, অন্টারিও এবং ইরি।"],
        ["ভিক্টোরিয়া", "কেনিয়া-তাঞ্জানিয়া-উগান্ডা", "আফ্রিকা মহাদেশের বৃহত্তম হ্রদ। তাঞ্জানিয়া ও উগান্ডার আন্তর্জাতিক সীমানা হিসেবে বিবেচিত।"],
        ["বৈকাল", "সাইবেরিয়া, রাশিয়া", "বিশ্বের গভীরতম হ্রদ।"],
        ["গ্রেট বিয়ার", "কানাডা", "—"],
        ["আসাল হ্রদ", "জিবুতি", "পৃথিবীর সর্বাধিক লবণাক্ত পানির হ্রদ।"],
        ["মৃত সাগর (Dead Sea)", "জর্ডান-ইসরায়েল", "সমুদ্রপৃষ্ঠ থেকে ৪২০ মিটার নিচে এটি পৃথিবীর নিম্নতম স্থলভূমি। লবণাক্ততার মাত্রা অত্যধিক হওয়ায় একে ‘লবণ সাগর’ও বলা হয়। এই সমুদ্রে সব দ্রব্য ভেসে থাকে— মানুষ অনায়াসে গা ভাসিয়ে থাকতে পারে।"],
      ],
    },
    { type: "banner", text: "প্রণালি" },
    {
      type: "table",
      headers: ["প্রণালি", "সংযুক্ত করেছে", "পৃথক করেছে"],
      rows: [
        ["পক প্রণালি", "বঙ্গোপসাগর (ভারত মহাসাগরের অংশ) + মান্নার উপসাগর/লাক্ষাদ্বীপ সাগর/আরব সাগর", "ভারত-শ্রীলঙ্কা"],
        ["জিব্রাল্টার প্রণালি", "উত্তর আটলান্টিক + ভূমধ্যসাগর", "আফ্রিকা (মরক্কো) হতে ইউরোপ (স্পেন)"],
        ["দার্দানেলিস প্রণালি", "ইজিয়ান সাগর + মর্মর সাগর", "এশিয়া-ইউরোপ"],
        ["বসফরাস প্রণালি", "কৃষ্ণসাগর + মর্মর সাগর", "এশিয়া-ইউরোপ"],
        ["বাব-এল-মানদেব", "এডেন সাগর (আরব সাগর) + লোহিত সাগর", "এশিয়া-আফ্রিকা (ইয়েমেন-জিবুতি)"],
        ["বেরিং প্রণালি", "বেরিং সাগর + চুকচি সাগর", "রাশিয়া-আলাস্কা (এশিয়া-উত্তর আমেরিকা)"],
        ["ডেভিস প্রণালি", "ব্যাফিন সাগর + লাব্রাডার সাগর", "গ্রিনল্যান্ড-কানাডা"],
        ["ডোভার প্রণালি", "ইংলিশ চ্যানেল + উত্তর সাগর", "ফ্রান্স-ব্রিটেন"],
        ["ইংলিশ চ্যানেল", "আটলান্টিক মহাসাগর + উত্তর সাগর", "ফ্রান্স-ব্রিটেন"],
        ["নর্থ চ্যানেল", "আটলান্টিক মহাসাগর + আইরিশ সাগর", "উত্তর আয়ারল্যান্ড-স্কটল্যান্ড"],
        ["ফ্লোরিডা প্রণালি", "মেক্সিকো উপসাগর + আটলান্টিক মহাসাগর", "ফ্লোরিডা-কিউবা"],
        ["ফরমোজা প্রণালি", "পূর্ব চীন সাগর + টংকিং সাগর", "তাইওয়ান-চীন"],
        ["কোরিয়া প্রণালি", "পূর্ব চীন সাগর + জাপান সাগর", "কোরিয়া-জাপান"],
        ["মালাক্কা প্রণালি", "বঙ্গোপসাগর + জাভা সাগর", "সুমাত্রা-মালয়েশিয়া"],
        ["সুন্দা প্রণালি", "ভারত মহাসাগর + জাভা সাগর", "সুমাত্রা-জাভা"],
        ["হরমুজ প্রণালি", "পারস্য উপসাগর + ওমান উপসাগর", "আরব-ইরান"],
        ["মেসিনা প্রণালি", "টিরহেনিয়ান সাগর + আইওনিয়ান সাগর", "ইতালি-সিসিলি"],
        ["সিসিলি প্রণালি", "টিরহেনিয়ান সাগর + ভূমধ্যসাগর", "সিসিলি-আফ্রিকা"],
      ],
    },
  ];

  return [...blocks.slice(0, startIdx), ...cleanMiddle, ...blocks.slice(endIdx)];
}

// Replace N4's vertically-merged / wrapped regional tables with exact clean rows from the source PDF
function fixN4RegionalTables(blocks) {
  const N4_TABLE_OVERRIDES = [
    {
      match: /দক্ষিণ পূর্ব এশিয়া/,
      headers: ["দেশ", "রাজধানী", "দেশ", "রাজধানী"],
      rows: [
        ["ভিয়েতনাম", "হ্যানয়", "মিয়ানমার", "নাইপিদো"],
        ["থাইল্যান্ড", "ব্যাংকক", "সিঙ্গাপুর", "সিঙ্গাপুর সিটি"],
        ["ব্রুনেই", "বন্দর সেরি বেগওয়ান", "মালয়েশিয়া", "কুয়ালালামপুর (সাংবিধানিক), পুত্রজায়া (প্রশাসনিক, বিচারবিভাগীয়)"],
        ["লাওস", "ভিয়েনতিয়েন", "ফিলিপাইন", "ম্যানিলা"],
        ["পূর্ব তিমুর", "দিলি", "কম্বোডিয়া", "নমপেন"],
        ["ইন্দোনেশিয়া", "জাকার্তা", "", ""],
      ],
    },
    {
      match: /দক্ষিণ এশিয়া.*সার্কভুক্ত/,
      headers: ["দেশ", "রাজধানী", "দেশ", "রাজধানী"],
      rows: [
        ["বাংলাদেশ", "ঢাকা", "ভারত", "নয়াদিল্লি"],
        ["পাকিস্তান", "ইসলামাবাদ", "নেপাল", "কাঠমান্ডু"],
        ["ভুটান", "থিম্পু", "শ্রীলঙ্কা", "কলম্বো (বাণিজ্যিক), শ্রী জয়াবর্ধনেপুরা কোট্টে (প্রশাসনিক)"],
        ["আফগানিস্তান", "কাবুল", "মালদ্বীপ", "মালে"],
      ],
    },
    {
      match: /দক্ষিণ-পশ্চিম এশিয়া/,
      headers: ["দেশ", "রাজধানী", "দেশ", "রাজধানী"],
      rows: [
        ["ইরান", "তেহরান", "ইরাক", "বাগদাদ"],
        ["জর্ডান", "আম্মান", "সৌদি আরব", "রিয়াদ"],
        ["সংযুক্ত আরব আমিরাত", "আবুধাবি", "ইয়েমেন", "সানা"],
        ["তুরস্ক", "আঙ্কারা", "প্যালেস্টাইন", "জেরুজালেম"],
        ["কুয়েত", "কুয়েত সিটি", "বাহরাইন", "মানামা"],
        ["ওমান", "মাস্কাট", "কাতার", "দোহা"],
        ["ইসরায়েল", "জেরুজালেম", "সিরিয়া", "দামেস্ক"],
        ["লেবানন", "বৈরুত", "সাইপ্রাস", "নিকোশিয়া"],
      ],
    },
    {
      match: /মধ্য এশিয়া/,
      headers: ["দেশ", "রাজধানী"],
      rows: [
        ["কিরগিজস্তান", "বিশকেক"],
        ["তাজিকিস্তান", "দুশানবে"],
        ["তুর্কেমেনিস্তান", "আশখাবাদ"],
        ["উজবেকিস্তান", "তাসখন্দ"],
        ["কাজাকিস্তান", "আস্তানা"],
      ],
    },
    {
      match: /আলোচিত অঞ্চলসমূহ/,
      headers: ["নাম", "বিবরণ"],
      rows: [
        ["গোল্ডেন ট্রায়াঙ্গেল", "পপি উৎপাদনকারী ও ব্যবসায়ী ৩টি দেশ— ১. মায়ানমার, ২. লাওস ও ৩. থাইল্যান্ড।"],
        ["গোল্ডেন ক্রিসেন্ট", "আফিম উৎপাদনকারী ৩টি দেশ— ১. পাকিস্তান, ২. আফগানিস্তান ও ৩. ইরান।"],
        ["গোল্ডেন ভিলেজ", "গাজা উৎপাদনের জন্য বিখ্যাত। বাংলাদেশের কুষ্টিয়া জেলার ২৬টি গ্রামকে গোল্ডেন ভিলেজ বলে।"],
        ["থ্রি-টাইগারস", "নিচের ৩টি দেশকে থ্রি-টাইগারস বলা হয়— ১. জাপান, ২. জার্মানি ও ৩. ইতালি।"],
        ["ফোর-টাইগারস", "নিচের ৪টি দেশকে ফোর-টাইগারস বলা হয়— ১. দক্ষিণ কোরিয়া, ২. তাইওয়ান, ৩. সিঙ্গাপুর ও ৪. হংকং।"],
        ["Super Seven", "নিচের ৭টি দেশকে Super Seven বলা হয়— ১. মালয়েশিয়া, ২. ইন্দোনেশিয়া, ৩. থাইল্যান্ড + ফোর-টাইগারস।"],
        ["East Asian Miracle", "জাপান + সুপার সেভেন।"],
      ],
    },
  ];
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "bullets") {
      const cleaned = {
        ...b,
        items: b.items.map((it) => it.replace(/\s+দেশ\s+রাজধানী\s*$/, "").trim()),
      };
      out.push(cleaned);
    } else {
      out.push(b);
    }
    if (b.type === "bullets" || b.type === "subhead" || b.type === "para" || b.type === "banner") {
      const label = b.type === "bullets" ? b.items[b.items.length - 1] || "" : b.text || "";
      const hit = N4_TABLE_OVERRIDES.find((o) => o.match.test(label));
      if (hit) {
        if (/আলোচিত অঞ্চলসমূহ/.test(label)) {
          // Consume stray "নাম বিবরণ" paragraph + fragmented raw table / lines up to "সেভেন সিস্টার্স"
          let j = i + 1;
          while (j < blocks.length) {
            const nb = blocks[j];
            const ntxt = nb.type === "bullets" ? nb.items.join(" ") : nb.text || "";
            if (/সেভেন সিস্টার্স/.test(ntxt)) break;
            j++;
          }
          out.push({ type: "table", headers: hit.headers, rows: hit.rows });
          i = j - 1;
        } else if (i + 1 < blocks.length && blocks[i + 1].type === "table") {
          out.push({ type: "table", headers: hit.headers, rows: hit.rows });
          i++;
        }
      }
    }
  }
  return out;
}

async function generateOne(browser, id) {
  const { meta, blocks } = buildBlocksForDoc(id);
  const stagingHtml = blocks.map(renderBlock).join("\n");

  const stageHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<style>${buildBaseStyles()}</style>
</head>
<body>
<div id="jm-cover-tpl">${renderCoverPage(meta)}</div>
<div id="jm-promo-tpl">${renderPromoPage("4")}</div>
<div id="jm-pool" style="width:188mm;visibility:hidden;position:absolute;left:-9999px;">
${stagingHtml}
</div>
<div id="jm-pages"></div>
</body>
</html>`;

  const htmlPath = path.join(TMP_PDF_DIR, `${meta.slug}.html`);
  const rawPdf = path.join(TMP_PDF_DIR, `${meta.slug}.raw.pdf`);
  const finalPdf = path.join(OUT_DIR, `${meta.slug}.pdf`);

  fs.writeFileSync(htmlPath, stageHtml, "utf8");

  const page = await browser.newPage();
  await page.goto(`file://${htmlPath}`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  // Real DOM pagination packing every A4 frame tightly (90-98% fill, zero orphans, repeated table headers)
  const stats = await page.evaluate(() => {
    const toBn = (n) => String(n).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const makeNumPill = (n) => `পৃষ্ঠা নম্বর: <span class="bn-num">${toBn(n)}</span>`;

    const pagesRoot = document.getElementById("jm-pages");
    const pool = document.getElementById("jm-pool");
    const coverTpl = document.getElementById("jm-cover-tpl");
    const promoTpl = document.getElementById("jm-promo-tpl");

    const createContentPage = () => {
      const sec = document.createElement("section");
      sec.className = "page content-page";
      sec.innerHTML =
        `<div class="frame">` +
        `<div class="page-num-pill">পৃষ্ঠা নম্বর: <span class="bn-num">১</span></div>` +
        `<div class="page-body"></div>` +
        `<div class="footer-bar">'Job Master' অ্যাপ ইনস্টল করতে 'প্লে স্টোরে' সার্চ করুন Job Master লিখে</div>` +
        `</div>`;
      pagesRoot.appendChild(sec);
      return sec;
    };

    const getBody = (sec) => sec.querySelector(".page-body");
    const isOverflow = (body) => body.scrollHeight > body.clientHeight + 1;

    const nodes = Array.from(pool.children);
    const contentSecs = [];
    let curSec = createContentPage();
    contentSecs.push(curSec);
    let curBody = getBody(curSec);

    const nextPage = () => {
      curSec = createContentPage();
      contentSecs.push(curSec);
      curBody = getBody(curSec);
    };

    const isHeadingNode = (el) =>
      el && (el.classList.contains("section-banner") || el.classList.contains("subhead-pill"));

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i];
      curBody.appendChild(node);
      if (!isOverflow(curBody)) continue;
      curBody.removeChild(node);

      // Split bullet list item-by-item
      if (node.tagName === "UL" && node.classList.contains("bullet-list") && node.children.length > 1) {
        const items = Array.from(node.children);
        let ul = document.createElement("ul");
        ul.className = "bullet-list";
        curBody.appendChild(ul);
        for (const li of items) {
          ul.appendChild(li);
          if (isOverflow(curBody)) {
            ul.removeChild(li);
            if (ul.children.length === 0) curBody.removeChild(ul);
            const orphans = [];
            while (curBody.children.length > 1 && isHeadingNode(curBody.lastElementChild)) {
              const h = curBody.lastElementChild;
              curBody.removeChild(h);
              orphans.unshift(h);
            }
            nextPage();
            for (const h of orphans) curBody.appendChild(h);
            ul = document.createElement("ul");
            ul.className = "bullet-list";
            curBody.appendChild(ul);
            ul.appendChild(li);
          }
        }
        continue;
      }

      // Split table row-by-row (with repeated thead when present!)
      if (node.classList.contains("tbl-wrap")) {
        const tbl = node.querySelector("table");
        const thead = tbl?.querySelector("thead");
        const tbody = tbl?.querySelector("tbody");
        const rows = tbody ? Array.from(tbody.children) : [];
        if (tbody && rows.length > 1) {
          const tblCls = tbl.className;
          const wrapCls = node.className;
          const makeWrap = () => {
            const w = document.createElement("div");
            w.className = wrapCls;
            const t = document.createElement("table");
            t.className = tblCls;
            if (thead) t.appendChild(thead.cloneNode(true));
            const tb = document.createElement("tbody");
            t.appendChild(tb);
            w.appendChild(t);
            return { w, tb };
          };
          let { w, tb } = makeWrap();
          curBody.appendChild(w);
          for (const tr of rows) {
            tb.appendChild(tr);
            if (isOverflow(curBody)) {
              tb.removeChild(tr);
              if (tb.children.length === 0) curBody.removeChild(w);
              const orphans = [];
              while (curBody.children.length > 1 && isHeadingNode(curBody.lastElementChild)) {
                const h = curBody.lastElementChild;
                curBody.removeChild(h);
                orphans.unshift(h);
              }
              nextPage();
              for (const h of orphans) curBody.appendChild(h);
              ({ w, tb } = makeWrap());
              curBody.appendChild(w);
              tb.appendChild(tr);
            }
          }
          continue;
        }
      }

      if (curBody.children.length === 0) {
        curBody.appendChild(node);
        continue;
      }
      const orphans = [];
      while (curBody.children.length > 1 && isHeadingNode(curBody.lastElementChild)) {
        const h = curBody.lastElementChild;
        curBody.removeChild(h);
        orphans.unshift(h);
      }
      nextPage();
      for (const h of orphans) curBody.appendChild(h);
      curBody.appendChild(node);
    }

    while (contentSecs.length > 1 && getBody(contentSecs[contentSecs.length - 1]).children.length === 0) {
      contentSecs.pop().remove();
    }

    // Add সমাপ্ত pill at end
    const endWrap = document.createElement("div");
    endWrap.className = "end-pill-wrap";
    endWrap.innerHTML = `<div class="end-pill">সমাপ্ত</div>`;
    const lastBody = getBody(contentSecs[contentSecs.length - 1]);
    lastBody.appendChild(endWrap);
    if (isOverflow(lastBody)) {
      lastBody.removeChild(endWrap);
      nextPage();
      getBody(curSec).appendChild(endWrap);
    }

    // Spread pure-MCQ pages evenly & record fill %
    let totalFill = 0;
    let fillCount = 0;
    const overflows = [];
    for (const sec of contentSecs) {
      const body = getBody(sec);
      const kids = Array.from(body.children);
      const mcqCount = kids.filter((k) => k.classList.contains("mcq-item")).length;
      if (kids.length >= 3 && mcqCount === kids.length) {
        const contentH = kids.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
        if (contentH > body.clientHeight * 0.52 && contentH <= body.clientHeight) {
          body.classList.add("mcq-spread");
        }
      }
      const lastEl = body.lastElementChild;
      const bodyRect = body.getBoundingClientRect();
      const fillPct = lastEl
        ? Math.min(100, Math.round(((lastEl.getBoundingClientRect().bottom - bodyRect.top) / bodyRect.height) * 100))
        : 0;
      totalFill += fillPct;
      fillCount++;
      if (isOverflow(body)) overflows.push(Math.round(body.scrollHeight - body.clientHeight));
    }

    // Assemble final order: Cover -> Content 1..3 -> Promo (Page 4) -> Content 4..N
    const coverEl = coverTpl.firstElementChild.cloneNode(true);
    const promoEl = promoTpl.firstElementChild.cloneNode(true);
    pagesRoot.innerHTML = "";
    pagesRoot.appendChild(coverEl);

    let dispNum = 1;
    let cIdx = 0;
    const totalSlots = contentSecs.length + 1;
    for (let slot = 0; slot < totalSlots; slot++) {
      if (dispNum === 4) {
        promoEl.querySelector(".page-num-pill").innerHTML = makeNumPill(dispNum);
        pagesRoot.appendChild(promoEl);
      } else if (cIdx < contentSecs.length) {
        const s = contentSecs[cIdx++];
        s.querySelector(".page-num-pill").innerHTML = makeNumPill(dispNum);
        pagesRoot.appendChild(s);
      }
      dispNum++;
    }

    coverTpl.remove();
    promoTpl.remove();
    pool.remove();

    return {
      totalPages: pagesRoot.querySelectorAll(".page").length,
      avgFill: fillCount ? Math.round(totalFill / fillCount) : 0,
      overflows: overflows.length,
    };
  });

  const finalHtml = await page.content();
  fs.writeFileSync(htmlPath, finalHtml, "utf8");

  await page.pdf({
    path: rawPdf,
    format: "A4",
    printBackground: true,
    margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
    preferCSSPageSize: true,
  });
  await page.close();

  execSync(
    `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -dDetectDuplicateImages=true -dCompressStreams=true -dCompressFonts=true -dSubsetFonts=true -dEmbedAllFonts=true -dDownsampleColorImages=true -dColorImageDownsampleType=/Bicubic -dColorImageResolution=110 -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dJPEGQ=62 -sOutputFile="${finalPdf}" "${rawPdf}"`
  );

  const sizeKB = Math.round(fs.statSync(finalPdf).size / 1024);
  console.log(
    `Generated ${id} -> ${finalPdf} | ${stats.totalPages} pages | avgFill=${stats.avgFill}% | ${sizeKB} KB | overflows=${stats.overflows}`
  );
  return { id, slug: meta.slug, subject: meta.subject, lectureNum: meta.lectureNum, title: meta.title, totalPages: stats.totalPages, avgFill: stats.avgFill, sizeKB, overflows: stats.overflows };
}

(async () => {
  const args = process.argv.slice(2);
  const ids = args.length ? args : ["N1", "N2", "N3", "N4", "N5"];

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const results = [];
    for (const id of ids) {
      results.push(await generateOne(browser, id));
    }
    fs.writeFileSync(path.join(TMP_PDF_DIR, "summary.json"), JSON.stringify(results, null, 2), "utf8");
  } finally {
    await browser.close();
  }
})();
