import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { createRequire } from "module";
import { toBnDigits } from "./bijoy_to_unicode.mjs";
import { ZIA_PAGES, OSMANI_PAGES } from "./lecture06_expansion.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("/usr/local/share/bun-global/node_modules/playwright-core");

const CHROME_PATH = "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";
const EXTRACTED_DIR = "/tmp/jm_extracted";
const OUT_DIR = "public/assets/lecture-sheets";
const TMP_PDF_DIR = "/tmp/jm_pdfs_raw";
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_PDF_DIR, { recursive: true });

// Load real Job Master app screenshot & icon as base64 data URIs
const HOME_JPG_B64 = fs.readFileSync("/tmp/jm_promo/home.jpg").toString("base64");
const ICON_SVG_B64 = fs.readFileSync("public/icon.svg").toString("base64");
const LOCAL_FONT_CSS = fs.readFileSync("/tmp/jm_fonts/local.css", "utf8");

// Use Anek Bangla directly everywhere (proven zero broken conjuncts & 100% Anek Bangla numerals!)
const FONT_CSS = `
${LOCAL_FONT_CSS}
`;

function fixBijoyResidual(str) {
  return String(str || "")
    .replace(/চলি[“”"’]চ?ত্র/g, "চলচ্চিত্র")
    .replace(/([\u0985-\u09FF])[“”"]চ/g, "$1চ্চ")
    .replace(/‚/g, "ূ")
    .replace(/ন্ন(?=\s*\[)/g, "— ")
    .replace(/([\u0980-\u09FF])রচিন\s+নয়/g, "$1রচিত নয়")
    .replace(/রচিন\s+নয়/g, "রচিত নয়");
}

function wrapBnDigits(str) {
  return toBnDigits(String(str || "")).replace(/([০-৯]+)/g, '<span class="bn-num">$1</span>');
}

function esc(str) {
  return toBnDigits(fixBijoyResidual(str))
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/([০-৯]+)/g, '<span class="bn-num">$1</span>');
}

// Known table header detection across all 15 Bangladesh Affairs lectures
function isLikelyTableHeader(line) {
  if (!line || line.segs.length < 2 || line.segs.length > 6) return false;
  const txt = line.text.trim();
  if (/উত্তর\s*[:ঃ]/.test(txt)) return false;
  if (/^[কখগঘ০-৯][\.\)]/.test(txt)) return false;
  if (/^[✓•▸▪★]/.test(txt)) return false;
  if (txt.includes("।") || txt.includes("?")) return false;
  // Ignore "Label : Value" lines
  if (line.segs.length === 2 && (line.segs[0].text.endsWith(":") || line.segs[1].text.startsWith(":"))) return false;
  // Header cells are usually concise
  if (line.segs.some((s) => s.text.length > 42)) return false;
  return true;
}

// Compute column boundaries from table header segments + lookahead data rows
function computeColRanges(headerSegs, lookaheadLines = []) {
  const n = headerSegs.length;
  const xs = headerSegs.map((s) => s.x);
  const ends = headerSegs.map((s) => s.endX || s.x + s.text.length * 6);
  const mids = headerSegs.map((s, i) => (s.x + ends[i]) / 2);
  const splits = [];

  if (n === 2) {
    // Dynamically find the real vertical gutter separating col 0 and col 1 using lookahead rows!
    const col1Candidates = [];
    for (const ln of lookaheadLines) {
      if (ln.segs.length >= 2) {
        // Take the leftmost segment that starts well to the right of col 0
        const s0 = ln.segs[0];
        const s1 = ln.segs[1];
        if (s1.x > s0.x + 55 && s1.x <= xs[1] + 40) {
          col1Candidates.push(s1.x);
        }
      }
    }
    if (col1Candidates.length >= 1) {
      // Cluster col1 starting X positions (pick the most common / median-low start)
      col1Candidates.sort((a, b) => a - b);
      const col1Start = col1Candidates[Math.floor(col1Candidates.length * 0.25)];
      splits.push(col1Start - 12);
    } else {
      splits.push(Math.min(xs[1] - 40, (ends[0] + xs[1]) / 2));
    }
  } else {
    for (let i = 0; i < n - 1; i++) {
      splits.push((mids[i] + mids[i + 1]) / 2);
    }
  }
  return { n, xs, splits };
}

function assignSegToCol(seg, tableMeta) {
  const center = (seg.x + (seg.endX || seg.x + 10)) / 2;
  if (tableMeta.n === 2) {
    return seg.x < tableMeta.splits[0] ? 0 : 1;
  }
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
  if (/^(বিগত\s*(সাল|সালের|পরীক্ষা|বিসিএস)|পিএসসি\s*ও\s*অন্যান্য)/.test(txt)) return false;
  if (/^([^।]{2,48})[-:]$/.test(txt)) return false;
  // A centered large title ends the table
  if (line.segs.length === 1 && line.segs[0].x >= 115 && line.segs[0].x <= 340 && txt.length <= 42 && !txt.includes(",") && !txt.includes("(") && !txt.includes(")") && !txt.includes("।") && line.y - curTable._lastY < -35) {
    return false;
  }
  // If Y gap is huge (new paragraph far below), end table
  if (curTable._lastPage === line._page && Math.abs(curTable._lastY - line.y) > 72) return false;
  if (line.segs.length >= 2) return true;
  // Single segment: keep inside table if aligned with column 1+ OR short wrapped text
  const s = line.segs[0];
  if (curTable.meta.n === 2 && s.x >= curTable.meta.splits[0] - 12) return true;
  if (curTable.meta.n === 2 && s.x < curTable.meta.splits[0] && txt.length <= 26 && !txt.includes("।")) return true;
  if (curTable.meta.n >= 3 && s.x >= curTable.meta.splits[0] - 20) return true;
  return false;
}

// Parse extracted source page lines into clean semantic blocks (banner, subhead, bullet, para, table, mcq)
function parseSourceLinesToBlocks(pages) {
  const blocks = [];
  const ANS_RE = /উত্তর\s*[:ঃ]\s*([কখগঘ])/;
  const SECTION_BANNER_HINTS = /^(বিগত\s*(সাল|সালের|পরীক্ষা|বিসিএস)|এক\s*নজরে|পিএসসি\s*ও\s*অন্যান্য|মৌর্য\s*সাম্রাজ্য|গুপ্ত\s*শাসন|পাল\s*বংশ|সেন\s*বংশ|দিল্লী\s*সালতানাত|পানিপথের\s*যুদ্ধ|তরাইনের\s*যুদ্ধ|মুঘল\s*শাসনামল|শূর\s*শাসন|বারো\s*ভূঁইয়া|বাংলায়\s*নবাবী\s*শাসন|বাংলায়\s*তুর্কি\s*শাসন|বাংলায়\s*স্বাধীন\s*সুলতানী|বাংলায়\s*সুবেদারী|উপমহাদেশে\s*ইংরেজ|গভর্নরের\s*শাসন|গভর্নর\s*জেনারেলের|ভারতের\s*গভর্নর|ব্রিটিশ\s*বিরোধী|নবজাগরণ\s*ও\s*সংস্কার|উপমহাদেশে\s*রাজনৈতিক|বাংলায়\s*সশস্ত্র|১৯৫৪\s*সালের\s*প্রাদেশিক|পাকিস্তানের\s*প্রথম\s*শাসনতন্ত্র|সামরিক\s*শাসন\s*জারি|১৯৫৯|ছয়-দফা|আগরতলা\s*ষড়যন্ত্র|সর্বদলীয়\s*ছাত্র|গণ-অভ্যুত্থান|১৯৭০\s*এর\s*সাধারণ|পূর্ব\s*পাকিস্তানের\s*প্রাদেশিক|ভাষা\s*আন্দোলনের\s*শহিদ|শহিদ\s*মিনার|ভাষা\s*আন্দোলনভিত্তিক|ভাষা\s*আন্দোলন\s*ভিত্তিক|বিভিন্ন\s*শাসনামলে|বাংলার\s*প্রাচীন\s*জনপদ|বাংলায়\s*ব্রিটিশ\s*শাসকদের|সংবিধান\s*সংশোধনীসমূহ|বাংলাদেশের\s*সংবিধানের\s*সংশোধনীসমূহ|শিল্প\s*সম্পদ|সাংবিধানিক\s*প্রতিষ্ঠান|বিচার\s*বিভাগ)/;

  let curMcq = null;
  let inMcqMode = false;
  let curTable = null;
  let pendingColBuf = null; // holds wrapped col-1 lines before vertically-centered col-0 label appears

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

  const flushTable = () => {
    if (!curTable) return;
    if (pendingColBuf && curTable.rows.length > 0) {
      const last = curTable.rows[curTable.rows.length - 1];
      for (let c = 0; c < pendingColBuf.length; c++) {
        if (pendingColBuf[c]) last[c] = (last[c] ? last[c] + " " : "") + pendingColBuf[c];
      }
    }
    pendingColBuf = null;
    // Strip trailing *** from cells cleanly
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
    // End active table on page break only if next line doesn't continue it
    for (let li = 0; li < pg.lines.length; li++) {
      const origLine = pg.lines[li];
      const line = { ...origLine, _page: pi };
      const rawText = line.text.replace(/\s{2,}/g, " ").trim();
      if (!rawText) continue;

      const cleanedText = rawText
        .replace(/রচিন\s+নয়/g, "রচিত নয়")
        .replace(/মুর\s+পরিকল্পনা/g, "মূল পরিকল্পনা")
        .replace(/লোবেন\s+জেঙ্কিন্স/g, "লোরেন জেঙ্কিন্স")
        .replace(/চলি[“”"’]ত্র/g, "চলচ্চিত্র")
        .replace(/তথ্য\s*টীকা\s*[-:]/g, "তথ্যটীকা:")
        .replace(/^\*{2,3}\s*/, "★ ");

      // 1. Detect major MCQ section header
      if (/^(বিগত\s*(সাল|সালের|পরীক্ষা|বিসিএস)|পিএসসি\s*ও\s*অন্যান্য)/.test(cleanedText)) {
        flushTable();
        flushMcq();
        inMcqMode = true;
        blocks.push({ type: "banner", text: cleanedText.replace(/[:।]+$/, "") + " :" });
        continue;
      }

      // 2. If inside a table, check if this line belongs to the table
      if (curTable) {
        const samePage = curTable._lastPage === pi;
        const canContinueNextPage =
          !samePage &&
          li <= 2 &&
          curTable.cols >= 3 &&
          line.segs.length >= 1 &&
          !/[-:]$/.test(cleanedText) &&
          !/^(বিগত|পিএসসি|এক\s*নজরে)/.test(cleanedText) &&
          (line.segs[0].x >= curTable.meta.splits[0] - 25 || /^[০-৯]{1,3}(\s|$)/.test(cleanedText));
        if ((samePage && isTableContinuationLine(line, curTable)) || canContinueNextPage) {
          const buckets = Array(curTable.cols).fill("");
          for (const seg of line.segs) {
            const ci = assignSegToCol(seg, curTable.meta);
            buckets[ci] = (buckets[ci] ? buckets[ci] + " " : "") + seg.text.trim();
          }
          const hasCol0 = Boolean(buckets[0]);
          const hasOther = buckets.slice(1).some(Boolean);

          // Special case: 2-col table where col0 label is vertically centered (e.g., গৌড়, বঙ্গ in L01!)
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
            // Centered col0 label arriving right after its first wrapped col1 line!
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

      // 3. Detect single-segment centered/large banner heading (tightened so wrapped cells never turn into banners!)
      const seg0 = line.segs[0];
      const looksLikeSentence = /[।,?]/.test(cleanedText) || (/\([^)]*\)/.test(cleanedText) && cleanedText.length > 35);
      const looksLikeTableCellFrag =
        /^[০-৯]+\s*(ম|য়|র্থ|ষ্ঠ|তম)?\s*পরিচ্ছেদ/.test(cleanedText) ||
        /^(শাসন|কর্মবিভাগ|জেনারেল|নির্বাহী\s*বিভাগ|আইনসভা|বিচার\s*বিভাগ|মন্ত্রণালয়)$/.test(cleanedText) ||
        (seg0 && seg0.x >= 230 && cleanedText.length <= 28);
      const isCentered =
        seg0 &&
        seg0.x >= 110 &&
        seg0.x <= 320 &&
        line.segs.length === 1 &&
        cleanedText.length <= 62 &&
        !looksLikeSentence &&
        !looksLikeTableCellFrag;
      const isKnownBanner = SECTION_BANNER_HINTS.test(cleanedText) && cleanedText.length <= 68 && !cleanedText.includes("।");
      if ((isCentered && !/^[কখগঘ০-৯][\.\)]/.test(cleanedText) && !/^[✓•▸▪★]/.test(cleanedText) && !cleanedText.startsWith("[")) ||
          isKnownBanner) {
        if (!inMcqMode || cleanedText.length <= 42) {
          flushMcq();
          if (!/প্রশ্ন/.test(cleanedText) && cleanedText.length > 8 && !/^\d|^\[/.test(cleanedText)) {
            inMcqMode = false;
          }
          blocks.push({ type: "banner", text: cleanedText.replace(/[-]+$/, "").trim() });
          continue;
        }
      }

      // 4. Detect start of a new multi-column table (ONLY when not in MCQ mode)
      if (!inMcqMode && isLikelyTableHeader(line)) {
        const lookahead = [];
        for (let k = li + 1; k < Math.min(pg.lines.length, li + 10); k++) {
          const ln = pg.lines[k];
          if (/^(বিগত|পিএসসি)/.test(ln.text.trim())) break;
          lookahead.push(ln);
        }
        const nextLine = lookahead[0] || null;
        const meta = computeColRanges(line.segs, lookahead);
        const nextMatchesTable =
          nextLine &&
          !/^(বিগত|পিএসসি)/.test(nextLine.text.trim()) &&
          !/^[✓•▸▪★কখগঘ]/.test(nextLine.text.trim()) &&
          !ANS_RE.test(nextLine.text) &&
          (nextLine.segs.length >= 2 || (nextLine.segs.length === 1 && nextLine.segs[0].x >= meta.splits[0] - 10));
        // Avoid turning short 2-word key-value lines into tables unless 3+ cols or known header/3+ rows
        const twoColLookahead =
          meta.n >= 3 ||
          (li + 2 < pg.lines.length && pg.lines[li + 2].segs.length >= 2 && !ANS_RE.test(pg.lines[li + 2].text)) ||
          /নাম|অঞ্চল|শাসনামল|রাজধানী|শাসক|পদক্ষেপ|সাল|প্রতিপক্ষ|বিবরণ|বিভাগ|জেলা|ধর্ম|উৎস|প্রকার|ফসল|শিল্প|খনিজ|মন্ত্রণালয়|ধারা|বিষয়|সংশোধনী|নদী|জনগোষ্ঠী/.test(rawText);

        if (nextMatchesTable && twoColLookahead) {
          flushMcq();
          curTable = {
            cols: meta.n,
            headers: line.segs.map((s) => s.text.trim()),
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

      // 5. Split line ONLY if it has a true inline merged MCQ start after an answer or closing option (never inside [...]!)
      const subLines = [];
      if (inMcqMode && /উত্তর\s*[:ঃ]?\s*[কখগঘ]\s+[০-৯]{1,3}\s*[\.\)]/.test(rawText)) {
        const parts = rawText.split(/(?<=উত্তর\s*[:ঃ]?\s*[কখগঘ])\s+(?=[০-৯]{1,3}\s*[\.\)])/g).map((s) => s.trim()).filter(Boolean);
        subLines.push(...parts);
      } else {
        subLines.push(rawText);
      }

      for (const sText of subLines) {
        const sClean = sText
          .replace(/রচিন\s+নয়/g, "রচিত নয়")
          .replace(/মুর\s+পরিকল্পনা/g, "মূল পরিকল্পনা")
          .replace(/লোবেন\s+জেঙ্কিন্স/g, "লোরেন জেঙ্কিন্স")
          .replace(/চলি[“”"’]ত্র/g, "চলচ্চিত্র")
          .replace(/তথ্য\s*টীকা\s*[-:]/g, "তথ্যটীকা:")
          .replace(/^\*{2,3}\s*/, "★ ");

        // Detect MCQ start (now allows zero spaces after dot like "০৭.হিউয়েন"!)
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
          ((inMcqMode && (sText.includes("?") || sText.includes("[") || ANS_RE.test(sText) || nextFewHaveMcqCue)) ||
            sText.includes("?") ||
            sText.includes("[") ||
            (li + 1 < pg.lines.length && /^[কখ][\.\)]/.test(pg.lines[li + 1].text.trim())));

        const isNumberedTheory = !inMcqMode && mcqMatch && mcqMatch[2].length > 75 && !sText.includes("?");

        if (curMcq && curMcq.ans && curMcq.opts.length >= 4 && !looksLikeMcqStart) {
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

        // Exit MCQ mode if a previous MCQ was already flushed/closed and now theory content starts
        if (!curMcq && inMcqMode && (/^[✓•▸▪★]/.test(sClean) || (/^([^।]{2,52})[-:]$/.test(sClean) && !sClean.includes("উত্তর")))) {
          inMcqMode = false;
        }

        // If currently parsing an MCQ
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

        // Subhead (short line ending with - or : and no ।)
        if (/^([^।]{2,52})[-:]$/.test(sClean) && !/^[✓•▸▪★]/.test(sClean) && !sClean.includes("উত্তর")) {
          blocks.push({ type: "subhead", text: sClean.replace(/[-]+$/, "").trim() });
          continue;
        }

        // Bullet / checkmark / star line
        if (/^[✓•▸▪★]/.test(sClean)) {
          const text = sClean.replace(/^[✓•▸▪★]\s*/, "").trim();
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

        // Continuation of previous bullet / paragraph / callout
        const prev = blocks[blocks.length - 1];
        if (prev && prev.type === "bullets" && prev.items.length > 0) {
          const lastItem = prev.items[prev.items.length - 1];
          const isShortNewBullet = /^[^।]{2,28}:/.test(sClean) && !lastItem.endsWith(",");
          if (!isShortNewBullet && (!/[।!?]$/.test(lastItem) || (/^[ক-হ]/.test(sClean) && lastItem.length < 48 && sClean.length < 55 && !sClean.includes(":")))) {
            prev.items[prev.items.length - 1] += " " + sClean;
            continue;
          }
        }
        if (prev && prev.type === "para" && !/[।!?]$/.test(prev.text) && !/^([^।]{2,30}):/.test(sClean) && prev.text.length < 480) {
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
  flushMcq();
  return blocks;
}

// Estimate height in mm of a block inside the A4 printable content area (total available ~262mm)
const PAGE_HEIGHT_BUDGET = 246;

function estimateHeight(block) {
  if (block.type === "banner") return 13.0;
  if (block.type === "subhead") return 10.0;
  if (block.type === "stats") return 21;
  if (block.type === "callout") {
    const lines = Math.ceil(block.text.length / 76);
    return Math.max(11.5, lines * 5.6 + 6.5);
  }
  if (block.type === "para") {
    const lines = Math.ceil(block.text.length / 80);
    return Math.max(7.0, lines * 5.4 + 2.6);
  }
  if (block.type === "bullets") {
    return block.items.reduce((acc, it) => acc + Math.max(6.4, Math.ceil(it.length / 76) * 5.4 + 2.0), 2);
  }
  if (block.type === "table") {
    const rowH = (r) => {
      const maxLen = Math.max(...r.map((c) => String(c || "").length), 1);
      const colW = block.headers.length === 2 ? 52 : Math.floor(86 / block.headers.length);
      return Math.max(7.8, Math.ceil(maxLen / colW) * 5.1 + 3.4);
    };
    return 9.5 + block.rows.reduce((a, r) => a + rowH(r), 0) + 3.5;
  }
  if (block.type === "mcq") {
    const qLines = Math.ceil((block.q.length + (block.src ? block.src.length + 3 : 0)) / 78);
    const maxOpt = Math.max(...(block.opts || []).map((o) => String(o.text || o).length), 1);
    const optRows = maxOpt > 36 ? 4 : 2;
    return 3.8 + qLines * 5.3 + optRows * 5.1 + 2.8;
  }
  return 10;
}

// Pack blocks neatly onto logical A4 pages with smart splitting of long bullet lists & tables
function paginateBlocks(blocks) {
  const pages = [];
  let cur = [];
  let used = 0;

  const pushPage = () => {
    if (cur.length) {
      pages.push(cur);
      cur = [];
      used = 0;
    }
  };

  for (const b of blocks) {
    // Split oversized bullet lists across pages gracefully
    if (b.type === "bullets" && used + estimateHeight(b) > PAGE_HEIGHT_BUDGET && b.items.length > 1) {
      let chunk = [];
      let chunkH = 2;
      for (const it of b.items) {
        const itH = Math.max(6.8, Math.ceil(it.length / 72) * 5.8 + 2.3);
        if (used + chunkH + itH > PAGE_HEIGHT_BUDGET && (chunk.length || cur.length)) {
          if (chunk.length) cur.push({ type: "bullets", items: chunk });
          pushPage();
          chunk = [it];
          chunkH = 2 + itH;
        } else {
          chunk.push(it);
          chunkH += itH;
        }
      }
      if (chunk.length) {
        cur.push({ type: "bullets", items: chunk });
        used += chunkH;
      }
      continue;
    }

    // Split oversized tables across pages with repeated header row!
    if (b.type === "table" && used + estimateHeight(b) > PAGE_HEIGHT_BUDGET && b.rows.length > 1) {
      let rowChunk = [];
      let chunkH = 12;
      const calcRowH = (r) => {
        const maxLen = Math.max(...r.map((c) => String(c || "").length), 1);
        const colW = b.headers.length === 2 ? 48 : Math.floor(82 / b.headers.length);
        return Math.max(8.2, Math.ceil(maxLen / colW) * 5.4 + 3.8);
      };
      for (const r of b.rows) {
        const rh = calcRowH(r);
        if (used + chunkH + rh > PAGE_HEIGHT_BUDGET && (rowChunk.length || cur.length)) {
          if (rowChunk.length) cur.push({ type: "table", headers: b.headers, rows: rowChunk });
          pushPage();
          rowChunk = [r];
          chunkH = 12 + rh;
        } else {
          rowChunk.push(r);
          chunkH += rh;
        }
      }
      if (rowChunk.length) {
        cur.push({ type: "table", headers: b.headers, rows: rowChunk });
        used += chunkH;
      }
      continue;
    }

    const h = estimateHeight(b);
    // Avoid orphaned banners or subheads at the bottom of a page
    const minExtra = b.type === "banner" || b.type === "subhead" ? 26 : 0;
    if (cur.length && used + h + minExtra > PAGE_HEIGHT_BUDGET) {
      pushPage();
    }
    cur.push(b);
    used += h;
  }
  pushPage();
  return pages;
}

// Convert explicit structured expansion page object (used for Lecture 06 Zia & Osmani)
function structuredPagesToBlockPages(list) {
  return list.map((p) => {
    const blocks = [];
    if (p.banner) blocks.push({ type: "banner", text: p.banner });
    if (p.blocks) blocks.push(...p.blocks);
    if (p.mcqs) {
      for (const m of p.mcqs) {
        blocks.push({
          type: "mcq",
          n: m.n,
          q: m.q,
          src: m.src,
          opts: m.opts.map((t, idx) => ({ label: ["ক", "খ", "গ", "ঘ"][idx], text: t })),
          ans: m.ans,
        });
      }
    }
    return blocks;
  });
}

function renderBlock(b) {
  if (b.type === "banner") {
    return `<div class="section-banner">${esc(b.text)}</div>`;
  }
  if (b.type === "subhead") {
    return `<div class="subhead-pill"><span class="subhead-check">✓</span><span>${esc(b.text)}</span></div>`;
  }
  if (b.type === "para") {
    // Highlight leading "Label:" in bold orange/dark if short key-value line
    const kv = b.text.match(/^([^:]{2,34}):\s*(.+)$/);
    if (kv && !kv[1].includes("।")) {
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
  if (b.type === "stats") {
    return `<div class="stats-row">${b.items.map((s) => `<div class="stat-card"><div class="stat-val">${esc(s.value)}</div><div class="stat-lbl">${esc(s.label)}</div></div>`).join("")}</div>`;
  }
  if (b.type === "table") {
    const hdr = b.headers.map((h) => `<th>${esc(h)}</th>`).join("");
    const body = b.rows.map((r) => `<tr>${r.map((c, idx) => `<td${idx === 0 ? ' class="td-first"' : ""}>${esc(c)}</td>`).join("")}</tr>`).join("");
    return `<div class="tbl-wrap"><table class="data-tbl"><thead><tr>${hdr}</tr></thead><tbody>${body}</tbody></table></div>`;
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

function renderCoverPage(entry) {
  const numBn = wrapBnDigits(String(entry.num).padStart(2, "0"));
  const topicHtml = entry.coverItems
    ? `<ul class="cover-topic-list">${entry.coverItems.map((it) => `<li>▸ ${esc(it)}</li>`).join("")}</ul>`
    : `<div class="cover-topic-title">${esc(entry.title)}</div>`;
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
        <div class="cover-subject">বাংলাদেশ বিষয়াবলী</div>
        <div class="cover-divider"></div>
        <div class="cover-ed-label">সম্পাদনায়</div>
        <div class="cover-ed-team">জব মাস্টার টিম</div>
        <div class="cover-logo-ring">${renderLogoSvg(144)}</div>
      </div>
      <div class="footer-bar">'Job Master' অ্যাপ ইনস্টল করতে 'প্লে স্টোরে' সার্চ করুন Job Master লিখে</div>
    </div>
  </section>`;
}

// Page 4: Job Master Mobile App Promo with PHOTOREALISTIC 3D Smartphone Mockup holding REAL live app screenshot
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
  @page {
    size: A4 portrait;
    margin: 0;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  body {
    font-family: "Hind Siliguri", sans-serif;
    background: #ffffff;
    color: #111827;
  }
  /* Bengali digits ONLY in Anek Bangla — zero conjunct shaping interference! */
  .bn-num {
    font-family: "Anek Bangla", "Hind Siliguri", sans-serif;
    font-weight: inherit;
    font-style: inherit;
    letter-spacing: 0.01em;
  }
  .page {
    width: 210mm;
    height: 297mm;
    padding: 5.5mm 5.5mm 5.5mm 5.5mm;
    background: #ffffff;
    page-break-after: always;
    break-after: page;
    position: relative;
    overflow: hidden;
  }
  .page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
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
    font-family: "Hind Siliguri", sans-serif;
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
    font-family: "Hind Siliguri", sans-serif;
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
    font-family: "Hind Siliguri", sans-serif;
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
    font-family: "Hind Siliguri", sans-serif;
    font-size: 36px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.28;
  }
  .cover-topic-list {
    list-style: none;
    display: inline-block;
    text-align: left;
    margin-top: 6px;
  }
  .cover-topic-list li {
    font-family: "Hind Siliguri", sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.5;
  }
  .cover-subject {
    font-family: "Hind Siliguri", sans-serif;
    font-size: 44px;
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
    font-family: "Hind Siliguri", sans-serif;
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

  /* Content Page — 150% Mobile-Zoom Large Readable Typography! */
  .page-body {
    flex: 1;
    min-height: 0;
    padding: 21px 15px 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .page-body > * {
    flex-shrink: 0;
    max-width: 100%;
  }
  .page-body.mcq-spread {
    justify-content: space-between;
  }
  .page-body.mcq-spread .mcq-item:last-of-type {
    border-bottom: none;
  }
  .section-banner {
    background: #FF6B00;
    color: #ffffff;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 31px;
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
  .page-body > .section-banner:first-child {
    margin-top: 2px;
  }
  .subhead-pill {
    display: inline-flex;
    align-items: flex-start;
    align-self: flex-start;
    max-width: 100%;
    gap: 9px;
    background: #FF6B00;
    color: #ffffff;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 25px;
    font-weight: 700;
    padding: 6px 15px 7px;
    border-radius: 8px;
    margin: 11px 0 9px;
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
    margin-top: 5px;
    flex-shrink: 0;
  }
  .body-para {
    font-family: "Hind Siliguri", sans-serif;
    font-size: 27px;
    line-height: 1.44;
    color: #0F172A;
    margin-bottom: 10px;
    text-align: left;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .kv-key {
    color: #9A3412;
    font-weight: 700;
  }
  .callout-box {
    border-left: 4.5px solid #FF6B00;
    background: #FFF7ED;
    padding: 11px 14px;
    margin: 9px 0 11px;
    font-size: 26px;
    line-height: 1.44;
    color: #1F2937;
    border-radius: 0 8px 8px 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .bullet-list {
    list-style: none;
    margin: 5px 0 9px;
  }
  .bullet-list li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 27px;
    line-height: 1.42;
    color: #0F172A;
    margin-bottom: 9.5px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .bullet-list li > *:last-child {
    min-width: 0;
    flex: 1;
  }
  .b-arrow {
    color: #FF6B00;
    font-weight: 700;
    flex-shrink: 0;
    font-size: 22px;
    line-height: 1.62;
  }
  .stats-row {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    margin: 12px 0 10px;
  }
  .stat-card {
    border: 1.5px solid #FDBA74;
    background: #FFFCF9;
    border-radius: 9px;
    padding: 11px 8px;
    text-align: center;
  }
  .stat-val {
    font-family: "Hind Siliguri", sans-serif;
    font-size: 31px;
    font-weight: 700;
    color: #EA580C;
    line-height: 1.24;
  }
  .stat-lbl {
    font-size: 17.5px;
    font-weight: 600;
    color: #374151;
    margin-top: 3px;
    line-height: 1.25;
  }
  .tbl-wrap {
    width: 100%;
    border: 1.5px solid #F97316;
    border-radius: 8px;
    overflow: hidden;
    margin: 9px 0 12px;
  }
  .data-tbl {
    width: 100%;
    table-layout: auto;
    border-collapse: collapse;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 22px;
  }
  .data-tbl thead tr {
    background: #FFF1E6;
    border-bottom: 1.5px solid #FDBA74;
  }
  .data-tbl th {
    color: #C2410C;
    font-weight: 700;
    font-size: 23.5px;
    text-align: left;
    padding: 8px 9px;
    border-right: 1px solid #FED7AA;
    line-height: 1.28;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .data-tbl th:last-child, .data-tbl td:last-child {
    border-right: none;
  }
  .data-tbl td {
    padding: 7.5px 9px;
    color: #0F172A;
    border-top: 1px solid #FDE6D2;
    border-right: 1px solid #FDE6D2;
    line-height: 1.36;
    vertical-align: top;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .data-tbl tbody tr:nth-child(even) {
    background: #FFFAF5;
  }
  .data-tbl td.td-first {
    font-weight: 600;
    color: #0F172A;
  }

  /* MCQs — 150% Mobile-Zoom Large Readable Layout! */
  .mcq-item {
    border-bottom: 1.3px solid #FDBA74;
    padding: 11px 0 12px;
    width: 100%;
  }
  .mcq-q {
    font-family: "Hind Siliguri", sans-serif;
    font-size: 26.5px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.36;
    margin-bottom: 8px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .mcq-num {
    color: #EA580C;
    font-weight: 700;
    margin-right: 4px;
  }
  .mcq-src {
    font-size: 18px;
    font-weight: 500;
    color: #4B5563;
  }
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
    gap: 6px 14px;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 24.5px;
    color: #1F2937;
    line-height: 1.34;
  }
  .mcq-opt {
    min-width: 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .mcq-opts.cols-2 {
    grid-template-columns: 1fr 1fr;
  }
  .mcq-opts.cols-1 {
    grid-template-columns: 1fr;
  }
  .opt-lbl {
    font-weight: 700;
    color: #0F172A;
  }
  .mcq-ans {
    background: #FF6B00;
    color: #ffffff;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 20px;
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
    font-family: "Hind Siliguri", sans-serif;
    font-size: 26px;
    font-weight: 700;
    padding: 8px 50px 9px;
    border-radius: 999px;
  }

  /* Page 4 Promo Page + Photorealistic Smartphone */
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
    border: 3px solid rgba(255,255,255,0.85);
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
    font-family: "Hind Siliguri", sans-serif;
    font-size: 24px;
    font-weight: 700;
    line-height: 1.22;
    margin-bottom: 4px;
  }
  .promo-hero-sub {
    font-size: 11.5px;
    line-height: 1.48;
    opacity: 0.96;
  }
  .promo-sec-head {
    font-family: "Hind Siliguri", sans-serif;
    font-size: 17px;
    font-weight: 700;
    color: #EA580C;
    margin: 10px 0 4px;
  }
  .promo-grid {
    display: flex;
    align-items: center;
    gap: 16px;
    flex: 1;
  }
  .promo-left {
    flex: 1.12;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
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
  .promo-feat-t {
    font-size: 12.6px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.3;
  }
  .promo-feat-s {
    font-size: 10.7px;
    color: #4B5563;
    line-height: 1.35;
  }
  .promo-store-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-top: 6px;
  }
  .gplay-btn {
    background: #0F172A;
    color: #ffffff;
    border-radius: 8px;
    padding: 6px 13px;
    display: flex;
    align-items: center;
    gap: 7px;
  }
  .gplay-tri {
    color: #38BDF8;
    font-size: 14px;
  }
  .gplay-small {
    font-size: 7.5px;
    letter-spacing: 0.5px;
    opacity: 0.85;
    line-height: 1;
  }
  .gplay-big {
    font-size: 12.5px;
    font-weight: 700;
    line-height: 1.15;
  }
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

  /* Realistic 3D Smartphone Mockup */
  .promo-right {
    flex: 0.88;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .phone-stage {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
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
    box-shadow:
      0 22px 38px -10px rgba(15, 23, 42, 0.42),
      0 10px 18px -6px rgba(15, 23, 42, 0.28),
      0 0 0 0.8px rgba(15, 23, 42, 0.65),
      inset 0 1px 1.5px rgba(255, 255, 255, 0.55),
      inset 0 -1px 1.5px rgba(0, 0, 0, 0.45);
  }
  .btn-vol-up, .btn-vol-dn, .btn-power {
    position: absolute;
    background: linear-gradient(180deg, #94A3B8, #334155, #64748B);
    border-radius: 2px;
  }
  .btn-vol-up { left: -2.5px; top: 92px; width: 2.5px; height: 32px; }
  .btn-vol-dn { left: -2.5px; top: 132px; width: 2.5px; height: 32px; }
  .btn-power  { right: -2.5px; top: 112px; width: 2.5px; height: 48px; }
  .phone-bezel {
    width: 100%;
    height: 100%;
    background: #020617;
    border-radius: 32.5px;
    padding: 6.5px;
    box-shadow: inset 0 0 4px rgba(255,255,255,0.12);
  }
  .phone-screen {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 26.5px;
    overflow: hidden;
    background: #ffffff;
    display: flex;
    flex-direction: column;
  }
  .phone-status {
    height: 20px;
    padding: 0 12px;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 7.5px;
    font-weight: 700;
    color: #0F172A;
    flex-shrink: 0;
  }
  .phone-punch {
    width: 38px;
    height: 10px;
    background: #020617;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 3px;
  }
  .lens-glint {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #60A5FA 0%, #1E3A8A 45%, #020617 100%);
  }
  .phone-app-shot {
    width: 100%;
    flex: 1;
    object-fit: cover;
    object-position: top center;
    display: block;
  }
  .phone-home-bar {
    position: absolute;
    bottom: 4px;
    left: 50%;
    transform: translateX(-50%);
    width: 68px;
    height: 3.2px;
    border-radius: 99px;
    background: rgba(15, 23, 42, 0.35);
    z-index: 4;
  }
  .screen-glass-sheen {
    position: absolute;
    inset: 0;
    background: linear-gradient(128deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.03) 34%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.05) 100%);
    pointer-events: none;
    z-index: 3;
  }
  .phone-caption {
    position: relative;
    z-index: 2;
    margin-top: 10px;
    font-size: 11px;
    font-weight: 700;
    color: #EA580C;
    text-align: center;
  }

  .promo-cta {
    background: #0F172A;
    color: #ffffff;
    border-radius: 12px;
    padding: 13px 18px;
    text-align: center;
    margin-top: 10px;
  }
  .promo-cta-title {
    font-family: "Hind Siliguri", sans-serif;
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 3px;
  }
  .promo-cta-sub {
    font-size: 11.4px;
    font-weight: 600;
    color: #FDBA74;
  }
  `;
}

async function generateLecture(browser, num) {
  const entry = JSON.parse(fs.readFileSync(path.join(EXTRACTED_DIR, `L${String(num).padStart(2, "0")}.json`), "utf8"));
  const blocks = parseSourceLinesToBlocks(entry.pages);

  // Flatten blocks; for Lecture 06 insert explicit page-break markers before Ziaur Rahman & Gen. M. A. G. Osmani
  const stream = [...blocks];
  if (num === 6) {
    stream.push({ breakBefore: true });
    for (const pg of structuredPagesToBlockPages(ZIA_PAGES)) {
      stream.push(...pg);
    }
    stream.push({ breakBefore: true });
    for (const pg of structuredPagesToBlockPages(OSMANI_PAGES)) {
      stream.push(...pg);
    }
  }

  const stagingBlocksHtml = stream
    .map((it) => (it.breakBefore ? `<div class="jm-break"></div>` : renderBlock(it)))
    .join("\n");

  const stageHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<style>
${buildBaseStyles()}
</style>
</head>
<body>
<div id="jm-cover-tpl">${renderCoverPage(entry)}</div>
<div id="jm-promo-tpl">${renderPromoPage("4")}</div>
<div id="jm-pool" style="width:188mm;visibility:hidden;position:absolute;left:-9999px;">
${stagingBlocksHtml}
</div>
<div id="jm-pages"></div>
</body>
</html>`;

  const htmlPath = path.join(TMP_PDF_DIR, `${entry.slug}.html`);
  const rawPdf = path.join(TMP_PDF_DIR, `${entry.slug}.raw.pdf`);
  const finalPdf = path.join(OUT_DIR, `${entry.slug}.pdf`);

  fs.writeFileSync(htmlPath, stageHtml, "utf8");

  const page = await browser.newPage();
  await page.goto(`file://${htmlPath}`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  // EXACT Playwright DOM pagination:
  // Packs real measured nodes into A4 frames to 90–98% fill — zero half-empty pages, zero overflows!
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
      if (node.classList.contains("jm-break")) {
        if (curBody.children.length > 0) nextPage();
        continue;
      }

      // Try appending whole node first
      curBody.appendChild(node);
      if (!isOverflow(curBody)) continue;

      curBody.removeChild(node);

      // 1. Split bullet list item-by-item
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

      // 2. Split table row-by-row with repeated thead!
      if (node.classList.contains("tbl-wrap")) {
        const tbl = node.querySelector("table");
        const thead = tbl?.querySelector("thead");
        const tbody = tbl?.querySelector("tbody");
        const rows = tbody ? Array.from(tbody.children) : [];
        if (thead && tbody && rows.length > 1) {
          const makeWrap = () => {
            const w = document.createElement("div");
            w.className = "tbl-wrap";
            const t = document.createElement("table");
            t.className = "data-tbl";
            t.appendChild(thead.cloneNode(true));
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

      // 3. Regular non-splittable node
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

    // Spread pure-MCQ pages evenly (just like Reference PDF p5–p25!)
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
      const fillPct = lastEl ? Math.min(100, Math.round(((lastEl.getBoundingClientRect().bottom - bodyRect.top) / bodyRect.height) * 100)) : 0;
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
  console.log(`Generated L${String(num).padStart(2, "0")} -> ${finalPdf} | ${stats.totalPages} pages | fill=${stats.avgFill}% | ${sizeKB} KB | overflows=${stats.overflows}`);
  return { num, slug: entry.slug, title: entry.title, pdfUrl: `/assets/lecture-sheets/${entry.slug}.pdf`, totalPages: stats.totalPages, sizeKB };
}

(async () => {
  const args = process.argv.slice(2);
  const nums = args.length ? args.map(Number) : Array.from({ length: 15 }, (_, i) => i + 1);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    for (const n of nums) {
      await generateLecture(browser, n);
    }
  } finally {
    await browser.close();
  }
})();
