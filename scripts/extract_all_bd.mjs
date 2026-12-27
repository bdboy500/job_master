import fs from "fs";
import path from "path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { bijoyToUnicode, toBnDigits } from "./bijoy_to_unicode.mjs";

const OUT_DIR = "/tmp/jm_extracted";
fs.mkdirSync(OUT_DIR, { recursive: true });

export const LECTURE_MANIFEST = [
  { num: 1, file: "____________6002aea1.pdf", title: "প্রাচীন যুগ", slug: "bd-lecture-01-prachin-yug" },
  { num: 2, file: "_______________c6415076.pdf", title: "মধ্যযুগে বাংলা", slug: "bd-lecture-02-madhyayuge-bangla" },
  { num: 3, file: "________________544188b0.pdf", title: "ব্রিটিশ শাসনামল", slug: "bd-lecture-03-british-shasonamol" },
  { num: 4, file: "______________7ad5e009.pdf", title: "পাকিস্তান আমল", slug: "bd-lecture-04-pakistan-amol" },
  { num: 5, file: "_________________________________________90a1bec4.pdf", title: "মুক্তিযুদ্ধ ও স্বাধীন বাংলাদেশের অভ্যুদয়", slug: "bd-lecture-05-muktijuddho" },
  {
    num: 6,
    file: "____________________________10c51a07.pdf",
    title: "বঙ্গবন্ধু শেখ মুজিবুর রহমান, শহিদ প্রেসিডেন্ট জিয়াউর রহমান ও জেনারেল এম. এ. জি. ওসমানী",
    slug: "bd-lecture-06-mujib-zia-osmani",
    coverItems: [
      "বঙ্গবন্ধু শেখ মুজিবুর রহমান",
      "শহিদ প্রেসিডেন্ট জিয়াউর রহমান",
      "জেনারেল এম. এ. জি. ওসমানী",
    ],
  },
  { num: 7, file: "__________________________1d571d36.pdf", title: "বাংলাদেশের সরকার ব্যবস্থা", slug: "bd-lecture-07-sorkar-byabostha" },
  { num: 8, file: "___________________5e4298a8.pdf", title: "বাংলাদেশের সংবিধান", slug: "bd-lecture-08-songbidhan" },
  { num: 9, file: "______________________________ea58031c.pdf", title: "বাংলাদেশের সম্পদ (কৃষিজ সম্পদ)", slug: "bd-lecture-09-krishij-sompod" },
  { num: 10, file: "____________________________________________12397a8e.pdf", title: "বাংলাদেশের সম্পদ (খনিজ সম্পদ ও শিল্প সম্পদ)", slug: "bd-lecture-10-khonij-shilpo-sompod" },
  { num: 11, file: "_________________________________________________________________________________5c926620.pdf", title: "বাংলাদেশের সম্পদ (মৎস্য, প্রাণিজ, পানি, শক্তি ও বনজ সম্পদ)", slug: "bd-lecture-11-motsho-bonoj-sompod" },
  { num: 12, file: "________________________________-_______a423c134.pdf", title: "বাংলাদেশের জনসংখ্যা ও ক্ষুদ্র নৃ-গোষ্ঠী", slug: "bd-lecture-12-jonoshongkha" },
  { num: 13, file: "____________________fa78c535.pdf", title: "বাংলাদেশের অর্থনীতি", slug: "bd-lecture-13-orthoniti" },
  { num: 14, file: "_____________________________2d9fb2d3.pdf", title: "বাংলাদেশের রাজনৈতিক ব্যবস্থা", slug: "bd-lecture-14-rajnoitik-byabostha" },
  { num: 15, file: "_____________-____________-____92800f9f.pdf", title: "বাংলাদেশের ভূ-প্রকৃতি ও নদ-নদী", slug: "bd-lecture-15-bhu-prokriti-nod-nodi" },
];

// Detect if a font style in pdfjs represents Bijoy/SutonnyMJ ANSI font
function isBijoyStyle(style) {
  if (!style) return false;
  return Math.abs((style.ascent || 0) - 0.8) < 0.02 && (style.descent === 0 || Math.abs(style.descent) < 0.01);
}

// Check if string has legacy Bijoy bytes even if font metadata differs
function looksLikeBijoy(str) {
  if (/[\u0980-\u09FF]/.test(str)) return false; // already Unicode Bengali
  return /[†‡ˆ‰ŠŒŽš›œžŸ¡¢£¤¥¦§¨©ª«¬®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿμ]/.test(str);
}

// Clean old branding / footer / header / scan QR lines
function isBrandingNoise(text) {
  const t = text.trim();
  if (!t) return true;
  if (/priyo\s*shikkhaloy|priyoshikkhaloy|প্রিয়\s*শিক্ষালয়|প্র\s*িয়\s*প্র\s*িক্ষালয়|02997782255|01971-?588988|০২৯৯৭৭৮২২৫৫|০১৯৭১-?৫৮৮৯৮৮|scan\s*me|follow\s*us|content\s*by|অ্যাপ\s*ডাউনলোড\s*করতে|অুাপ\s*ডাউনলোড|স্ক্যান\s*করুন|স্ক্ুান\s*করুন|স্ক্যাৈ\s*করুৈ|ফ্রিতে\s*ইনস্টল\s*করতে|প্লে-?স্টোরে\s*সার্চ|প্ল\s*ে\s*-\s*প্লস্ট\s*াতর/i.test(t)) {
    return true;
  }
  if (/^Page\s*\|\s*[0-9০-৯]+$/i.test(t)) return true;
  if (/^সমাপ্ত$/.test(t)) return true;
  return false;
}

// Convert PDF bullet glyph characters cleanly
function mapBulletGlyph(ch) {
  if (ch === "\uf0fc" || ch === "" || ch === "✓" || ch === "✔") return "✓";
  if (ch === "\uf0b7" || ch === "" || ch === "•" || ch === "●" || ch === "▪") return "•";
  if (ch === "\uf0d8" || ch === "" || ch === "►" || ch === "▸") return "▸";
  if (ch === "\uf076" || ch === "" || ch === "❖") return "▸";
  if (ch === "\uf0a7" || ch === "") return "▪";
  if (ch === "\uf06e" || ch === "") return "•";
  return null;
}

function normalizeUnicodeText(str) {
  return toBnDigits(
    str
      .replace(/প্র\s*িয়\s*প্র\s*িক্ষালয়/g, "")
      .replace(/\uf020/g, " ")
      .replace(/\u00a0/g, " ")
      .replace(/[ \t]+/g, " ")
      .replace(/ো/g, "ো")
      .replace(/েৌ/g, "ৌ")
      .replace(/ু্য/g, "্যু")
      .replace(/্র্র/g, "্র")
      .replace(/শুূ/g, "শুল্ক")
      .replace(/সম্্মুখীন/g, "সম্মুখীন")
      .replace(/মনি্্রপরিষদ/g, "মন্ত্রিপরিষদ")
      .replace(/বাংলাদেেশ/g, "বাংলাদেশ")
      .replace(/বাংলােশে/g, "বাংলাদেশে")
      .replace(/বিসিিএস/g, "বিসিএস")
      .replace(/দিেলে/g, "দিলে")
      .replace(/ডিেসম্বর/g, "ডিসেম্বর")
      .replace(/অনুুষ্ঠিত/g, "অনুষ্ঠিত")
      .replace(/সিেলট/g, "সিলেট")
      .replace(/তিিন/g, "তিনি")
      .replace(/র্পােকর/g, "পার্কের")
      .replace(/পুণ্ড্র্র/g, "পুণ্ড্র")
      .replace(/।\s*।/g, "।")
      .replace(/\s+([।,;:!?])/g, "$1")
      .trim()
  );
}

// Convert a single PDF item string based on font style
function convertItemText(str, style) {
  if (!str) return "";
  // Check pure Wingdings/Symbol bullet characters
  const trimmed = str.trim();
  if (trimmed.length <= 2) {
    const mapped = mapBulletGlyph(trimmed);
    if (mapped) return mapped;
    // Drop weird private-use glyphs
    if (/^[\uf000-\uf0ff]+$/.test(trimmed)) return "";
  }
  // Strip embedded PUA bullet chars inside longer strings
  let cleaned = str.replace(/[\uf0fc]/g, "✓").replace(/[\uf0b7\uf06e]/g, "•").replace(/[\uf0d8\uf076]/g, "▸").replace(/[\uf000-\uf0ff]/g, "");

  if (isBijoyStyle(style) || looksLikeBijoy(cleaned)) {
    // Wait: some strings in Bijoy font are pure English spaces/punct or rare English acronyms
    if (/^[A-Za-z0-9\s.,:;()\-/]+$/.test(cleaned) && isBijoyStyle(style)) {
      return bijoyToUnicode(cleaned);
    }
    if (!/[\u0980-\u09FF]/.test(cleaned)) {
      return bijoyToUnicode(cleaned);
    }
  }
  // If already Unicode Bengali (like Lecture 06 header or Lecture 05 cover), preserve & normalize
  return toBnDigits(cleaned);
}

async function extractLecture(entry) {
  const buf = new Uint8Array(fs.readFileSync(path.join("public/assets/aistudio", entry.file)));
  const doc = await pdfjsLib.getDocument({ data: buf, verbosity: 0 }).promise;
  const pages = [];

  for (let pno = 2; pno <= doc.numPages; pno++) {
    const page = await doc.getPage(pno);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const styles = tc.styles || {};

    // Filter out footer strip at bottom (y < 58 on standard A4 height ~842)
    const rawItems = [];
    for (const it of tc.items) {
      if (!it.str || !it.str.trim()) continue;
      const x = it.transform[4];
      const y = it.transform[5];
      const h = Math.abs(it.transform[3]) || Math.abs(it.transform[0]) || 12;
      if (y < 60 || y > vp.height - 20) continue; // skip bottom footer strip & top edge
      const text = convertItemText(it.str, styles[it.fontName]);
      if (!text) continue;
      rawItems.push({ x, y, w: it.width || 0, h, text, fontName: it.fontName, isBijoy: isBijoyStyle(styles[it.fontName]) });
    }

    // Group items into visual lines by Y proximity (tolerance 5.5pt)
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

    // Check if page is an old Priyo Shikkhaloy promo page (skip it!)
    const allTxt = lines
      .map((l) => l.items.sort((a, b) => a.x - b.x).map((i) => i.text).join(""))
      .join(" ")
      .trim();
    const strippedNoise = allTxt
      .replace(/priyo\s*shikkhaloy|প্রিয়\s*শিক্ষালয়|অ্যাপ|ফ্রিতে|ইনস্টল|প্লে|স্টোরে|সার্চ|করুন|লিখে|স্ক্যান|ডাউনলোড|সমাপ্ত|\s/gi, "");
    if (pno >= 4 && pno <= 7 && strippedNoise.length < 25) {
      continue;
    }

    // Build structured lines preserving horizontal segments (crucial for 2-col MCQ options & answer badges & tables!)
    const structuredLines = [];
    for (const l of lines) {
      l.items.sort((a, b) => a.x - b.x);
      // Merge consecutive items with small gap (< 18pt) into a segment
      const segs = [];
      for (const it of l.items) {
        if (!segs.length) {
          segs.push({ x: it.x, endX: it.x + it.w, h: it.h, text: it.text });
        } else {
          const prev = segs[segs.length - 1];
          const gap = it.x - prev.endX;
          if (gap < 12) {
            // Avoid losing spaces between runs
            const needsSpace = gap > 2 && !prev.text.endsWith(" ") && !it.text.startsWith(" ") && !/^[।,;:)!?]$/.test(it.text.trim());
            prev.text += (needsSpace ? " " : "") + it.text;
            prev.endX = Math.max(prev.endX, it.x + it.w);
            prev.h = Math.max(prev.h, it.h);
          } else {
            segs.push({ x: it.x, endX: it.x + it.w, h: it.h, text: it.text });
          }
        }
      }
      const cleanSegs = segs
        .map((s) => ({ x: Math.round(s.x), endX: Math.round(s.endX), h: Math.round(s.h * 10) / 10, text: normalizeUnicodeText(s.text) }))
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
      pages.push({ srcPage: pno, width: Math.round(vp.width), height: Math.round(vp.height), lines: structuredLines });
    }
  }

  const outPath = path.join(OUT_DIR, `L${String(entry.num).padStart(2, "0")}.json`);
  fs.writeFileSync(outPath, JSON.stringify({ ...entry, srcTotalPages: doc.numPages, pages }, null, 2));
  return { num: entry.num, title: entry.title, srcPages: doc.numPages, keptPages: pages.length };
}

(async () => {
  const results = [];
  for (const entry of LECTURE_MANIFEST) {
    const r = await extractLecture(entry);
    results.push(r);
    console.log(`L${String(r.num).padStart(2, "0")}: ${r.keptPages}/${r.srcPages} content pages | ${r.title}`);
  }
  fs.writeFileSync(path.join(OUT_DIR, "manifest.json"), JSON.stringify(results, null, 2));
  console.log("ALL 15 EXTRACTED TO", OUT_DIR);
})();
