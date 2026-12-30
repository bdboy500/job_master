import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { createRequire } from "module";
import { ETHICS_L1_DOC } from "./ethics_l1_data.mjs";
import { SCIENCE_L1_DOC } from "./science_l1_data.mjs";
import { SCIENCE_L2_DOC } from "./science_l2_data.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("/usr/local/share/bun-global/node_modules/playwright-core");

const CHROME_PATH =
  "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";
const OUT_DIR = "public/generated-pdfs";
const TMP_PDF_DIR = "/tmp/jm_es_raw";
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_PDF_DIR, { recursive: true });

const ICON_SVG_B64 = fs.readFileSync("public/icon.svg").toString("base64");

// Font unicode ranges matching scripts/generate_math_pdfs.mjs
const LATIN_RANGE =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const BN_RANGE =
  "U+0951-0952, U+0964-0965, U+0980-09FE, U+1CD0, U+1CD2, U+1CD5-1CD6, U+1CD8, U+1CE1, U+1CEA, U+1CED, U+1CF2, U+1CF5-1CF7, U+200C-200D, U+20B9, U+25CC, U+A8F1";

const FONT_CSS =
  [400, 500, 600, 700]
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

// Royal Blue (#2563EB) Dominant Theme for Ethics & Everyday Science
const THEME = {
  primary: "#2563EB",
  primaryDark: "#1E3A8A",
  primaryMid: "#1D4ED8",
  primaryLight: "#3B82F6",
  accent: "#1D4ED8",
  accentBright: "#60A5FA",
  accentSoft: "#93C5FD",
  coverBg: "linear-gradient(155deg, #172554 0%, #1E40AF 42%, #2563EB 76%, #1E3A8A 100%)",
  tintBg: "#EFF6FF",
  tintAlt: "#F8FAFF",
  tintStrong: "#DBEAFE",
  borderSoft: "#93C5FD",
  borderLine: "#BFDBFE",
  textDark: "#1E3A8A",
  textAccent: "#1D4ED8",
  shadow: "rgba(37, 99, 235, 0.24)",
};

const DOCS = {
  E1: ETHICS_L1_DOC,
  S1: SCIENCE_L1_DOC,
  S2: SCIENCE_L2_DOC,
};

function wrapBnDigits(html) {
  return html.replace(/(<[^>]+>)|([০-৯]+)/g, (m, tag, digits) => {
    if (tag) return tag;
    return `<span class="bn-num">${digits}</span>`;
  });
}

function parseInline(input) {
  const s = String(input || "");
  let out = "";
  let i = 0;

  while (i < s.length) {
    if (s[i] === "[" && s[i + 1] === "[") {
      let depth = 1;
      let j = i + 2;
      while (j < s.length - 1 && depth > 0) {
        if (s[j] === "[" && s[j + 1] === "[") {
          depth++;
          j += 2;
        } else if (s[j] === "]" && s[j + 1] === "]") {
          depth--;
          if (depth === 0) break;
          j += 2;
        } else {
          j++;
        }
      }
      if (depth === 0) {
        const inner = s.slice(i + 2, j);
        const colonIdx = inner.indexOf(":");
        if (colonIdx !== -1) {
          const cmd = inner.slice(0, colonIdx);
          const arg = inner.slice(colonIdx + 1);
          if (cmd === "FRAC") {
            let pDepth = 0;
            let barIdx = -1;
            for (let k = 0; k < arg.length; k++) {
              if (arg[k] === "[" && arg[k + 1] === "[") {
                pDepth++;
                k++;
              } else if (arg[k] === "]" && arg[k + 1] === "]") {
                pDepth--;
                k++;
              } else if (arg[k] === "|" && pDepth === 0) {
                barIdx = k;
                break;
              }
            }
            const num = barIdx !== -1 ? arg.slice(0, barIdx) : arg;
            const den = barIdx !== -1 ? arg.slice(barIdx + 1) : "";
            out += `<span class="math-frac"><span class="mf-row"><span class="mf-cell mf-num">${parseInline(num)}</span></span><span class="mf-row"><span class="mf-cell mf-den">${parseInline(den)}</span></span></span>`;
            i = j + 2;
            continue;
          }
          if (cmd === "SQRT") {
            out += `<span class="math-rad"><span class="mr-sign">√</span><span class="mr-body">${parseInline(arg)}</span></span>`;
            i = j + 2;
            continue;
          }
          if (cmd === "SUP") {
            out += `<sup class="jm-sup">${parseInline(arg)}</sup>`;
            i = j + 2;
            continue;
          }
          if (cmd === "SUB") {
            out += `<sub class="jm-sub">${parseInline(arg)}</sub>`;
            i = j + 2;
            continue;
          }
        }
      }
    }

    if (s[i] === "*" && s[i + 1] === "*") {
      const end = s.indexOf("**", i + 2);
      if (end !== -1) {
        out += `<strong>${parseInline(s.slice(i + 2, end))}</strong>`;
        i = end + 2;
        continue;
      }
    }

    if (s[i] === "_" && s[i + 1] === "_") {
      const end = s.indexOf("__", i + 2);
      if (end !== -1) {
        out += `<u class="jm-ul">${parseInline(s.slice(i + 2, end))}</u>`;
        i = end + 2;
        continue;
      }
    }

    if (s[i] === "\n") {
      out += "<br>";
      i++;
      continue;
    }

    const ch = s[i];
    if (ch === "⇒") out += '<span class="math-arr">→</span>';
    else if (ch === "&") out += "&amp;";
    else if (ch === "<") out += "&lt;";
    else if (ch === ">") out += "&gt;";
    else if (ch === '"') out += "&quot;";
    else out += ch;
    i++;
  }

  return out;
}

function fmt(raw) {
  return wrapBnDigits(parseInline(raw));
}

function renderLogoSvg(size = 112) {
  return `<img src="data:image/svg+xml;base64,${ICON_SVG_B64}" width="${size}" height="${size}" style="display:block;border-radius:50%;" alt="Job Master" />`;
}

function renderEthicsTree(t) {
  return `
  <div class="diagram-wrap" style="padding:16px 12px;">
    <svg viewBox="0 0 640 164" width="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
      <!-- Root: নৈতিকতা -->
      <rect x="235" y="10" width="170" height="48" rx="12" fill="${t.primary}" />
      <text x="320" y="42" text-anchor="middle" fill="#FFFFFF" font-family="Hind Siliguri, sans-serif" font-size="25" font-weight="700">নৈতিকতা</text>

      <!-- Connectors -->
      <path d="M320 58 L320 82 M165 82 L475 82 M165 82 L165 104 M475 82 L475 104" fill="none" stroke="${t.primaryDark}" stroke-width="2.8" />
      <polygon points="165,112 158,99 172,99" fill="${t.primaryDark}" />
      <polygon points="475,112 468,99 482,99" fill="${t.primaryDark}" />

      <!-- Left: সরকারি নৈতিকতা -->
      <rect x="55" y="112" width="220" height="44" rx="10" fill="${t.tintStrong}" stroke="${t.primary}" stroke-width="2.2" />
      <text x="165" y="142" text-anchor="middle" fill="${t.primaryDark}" font-family="Hind Siliguri, sans-serif" font-size="22" font-weight="700">সরকারি নৈতিকতা</text>

      <!-- Right: ব্যক্তিগত নৈতিকতা -->
      <rect x="365" y="112" width="220" height="44" rx="10" fill="${t.tintStrong}" stroke="${t.primary}" stroke-width="2.2" />
      <text x="475" y="142" text-anchor="middle" fill="${t.primaryDark}" font-family="Hind Siliguri, sans-serif" font-size="22" font-weight="700">ব্যক্তিগত নৈতিকতা</text>
    </svg>
  </div>`;
}

function renderBlock(b, t) {
  if (b.type === "banner") {
    return `<div class="section-banner">${fmt(b.text)}</div>`;
  }
  if (b.type === "subhead") {
    return `<div class="subhead-pill"><span class="subhead-check">✓</span><span>${fmt(b.text)}</span></div>`;
  }
  if (b.type === "label") {
    return `<div class="inline-label">${fmt(b.text)}</div>`;
  }
  if (b.type === "para") {
    return `<p class="body-para">${fmt(b.text)}</p>`;
  }
  if (b.type === "callout") {
    return `<div class="callout-box">${fmt(b.text)}</div>`;
  }
  if (b.type === "noteBox") {
    return `<div class="note-box">
      <div class="nb-title">${fmt(b.title)}</div>
      <ul class="check-list" style="margin:0;">${b.items
        .map((it) => `<li><span class="chk-icon">✓</span><span>${fmt(it)}</span></li>`)
        .join("")}</ul>
    </div>`;
  }
  if (b.type === "formulaBox") {
    const lines = b.lines.map((ln) => `<div class="fb-line">${fmt(ln)}</div>`).join("");
    const note = b.note ? `<div class="fb-note">${fmt(b.note)}</div>` : "";
    return `<div class="formula-box">${lines}${note}</div>`;
  }
  if (b.type === "ethicsTree") {
    return renderEthicsTree(t);
  }
  if (b.type === "bullets") {
    return `<ul class="bullet-list">${b.items
      .map((it) => `<li><span class="b-arrow">❖</span><span>${fmt(it)}</span></li>`)
      .join("")}</ul>`;
  }
  if (b.type === "checkList") {
    return `<ul class="check-list">${b.items
      .map((it) => `<li><span class="chk-icon">✓</span><span>${fmt(it)}</span></li>`)
      .join("")}</ul>`;
  }
  if (b.type === "table") {
    const colgroup = b.colWidths
      ? `<colgroup>${b.colWidths.map((w) => `<col style="width:${w}">`).join("")}</colgroup>`
      : "";
    const thead = `<thead><tr>${b.headers
      .map((h) => `<th${b.centerAll ? ' style="text-align:center;"' : ""}>${fmt(h)}</th>`)
      .join("")}</tr></thead>`;
    const body = b.rows
      .map(
        (r) =>
          `<tr>${r
            .map(
              (c, idx) =>
                `<td class="${idx === 0 && !b.centerAll ? "td-first" : ""}${b.centerAll ? " td-center" : ""}">${fmt(c)}</td>`
            )
            .join("")}</tr>`
      )
      .join("");
    const noSplitCls = b.rows.length <= 3 ? " tbl-nosplit" : "";
    return `<div class="tbl-wrap${noSplitCls}"><table class="data-tbl">${colgroup}${thead}<tbody>${body}</tbody></table></div>`;
  }
  if (b.type === "mcq") {
    const opts = (b.opts || []).slice(0, 4);
    const plainLen = (txt) =>
      String(txt || "")
        .replace(/\[\[[A-Z]+:|\||\]\]|\*\*|__/g, "")
        .length;
    const maxLen = Math.max(...opts.map((o) => plainLen(o.text)), 1);
    const singleCol = b.singleCol || maxLen > 24;
    const ansLabel = b.ansLabel || "উত্তর:";
    const optsHtml = opts
      .map(
        (o) =>
          `<div class="mcq-opt${b.mathOpts ? " math-opt" : ""}"><span class="opt-lbl">${fmt(o.label)})</span> <span>${fmt(o.text)}</span></div>`
      )
      .join("");
    const srcHtml = b.src ? ` <span class="mcq-src">[${fmt(b.src)}]</span>` : "";
    const ansHtml = b.ans ? `<div class="mcq-ans">${fmt(ansLabel)} ${fmt(b.ans)}</div>` : "";
    return `
      <div class="mcq-item">
        <div class="mcq-q"><span class="mcq-num">${fmt(b.n)}.</span> ${fmt(b.q)}${srcHtml}</div>
        <div class="mcq-body">
          <div class="mcq-opts ${singleCol ? "cols-1" : "cols-2"}">${optsHtml}</div>
          ${ansHtml}
        </div>
      </div>`;
  }
  return "";
}

// Royal Blue Dominant Cover Page
function renderCoverPage(doc) {
  const topicHtml = doc.coverItems
    ? `<ul class="cover-topic-list">${doc.coverItems
        .map((it) => `<li><span class="ct-bullet">✓</span><span>${fmt(it)}</span></li>`)
        .join("")}</ul>`
    : "";
  const titleSizeCls = doc.title.length > 26 ? " cover-topic-main-sm" : "";
  return `
  <section class="page cover-page">
    <div class="frame cover-frame">
      <div class="cover-hero-band">
        <div class="hero-accent-strip"></div>
        <div class="hero-orb hero-orb-1"></div>
        <div class="hero-orb hero-orb-2"></div>
        <div class="cover-top-pill">${fmt(doc.coverTopPill)}</div>
        <div class="cover-logo-ring">${renderLogoSvg(156)}</div>
        <div class="cover-lec-pill">লেকচার – ${fmt(doc.lectureNum)}</div>
        <div class="cover-subject${doc.subject.length > 18 ? " cover-subject-sm" : ""}">${fmt(doc.subject)}</div>
        <div class="cover-sub-tag">BCS • Bank • PSC • Primary Job Preparation</div>
      </div>

      <div class="cover-lower">
        <div class="cover-topic-box">
          <div class="cover-topic-label">আলোচ্য বিষয়</div>
          <div class="cover-topic-main${titleSizeCls}">${fmt(doc.title)}</div>
          <div class="cover-topic-rule"></div>
          ${topicHtml}
        </div>

        <div class="cover-ed-wrap">
          <div class="cover-ed-label">Edited By</div>
          <div class="cover-ed-team">Team Job Master</div>
        </div>
      </div>

      <div class="footer-bar cover-footer">‘Job Master’ অ্যাপ ইনস্টল করতে ‘প্লে স্টোরে’ সার্চ করুন Job Master লিখে</div>
    </div>
  </section>`;
}

// Simplified BIG-TEXT Page 4 App Install Ad (Royal Blue dominant)
function renderSimplePromoPage(pageNum) {
  return `
  <section class="page promo-page">
    <div class="frame promo-frame">
      <div class="page-num-pill">পৃষ্ঠা নম্বর: <span class="bn-num">${pageNum}</span></div>
      <div class="simple-promo-body">
        <div class="sp-badge">চাকরির সেরা প্রস্তুতির অ্যাপ</div>
        <div class="sp-logo-ring">${renderLogoSvg(188)}</div>
        <div class="sp-app-name">Job Master</div>
        <div class="sp-headline">আজই ইনস্টল করুন</div>
        <div class="sp-sub">সম্পূর্ণ ফ্রি • প্লে স্টোর থেকে ডাউনলোড করুন</div>

        <div class="sp-gplay-btn">
          <svg width="46" height="46" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 0 1-.61-.92V2.734a1 1 0 0 1 .609-.92z" fill="#32BBFF"/>
            <path d="M17.207 8.585L13.792 12l3.415 3.415 3.854-2.188c.785-.446.785-1.608 0-2.054l-3.854-2.588z" fill="#FFCE00"/>
            <path d="M3.609 22.186L13.792 12l3.415 3.415-12.167 6.906c-.535.304-1.158.133-1.431-.135z" fill="#F04438"/>
            <path d="M17.207 8.585L5.04 1.679c-.535-.304-1.158-.133-1.431.135L13.792 12l3.415-3.415z" fill="#00D97E"/>
          </svg>
          <div class="sp-gplay-text">
            <div class="sp-gp-small">GET IT ON</div>
            <div class="sp-gp-big">Google Play</div>
          </div>
        </div>

        <div class="sp-search-box">
          <span class="sp-search-lbl">প্লে স্টোরে সার্চ করুন:</span>
          <span class="sp-search-term">Job Master</span>
        </div>
      </div>
      <div class="footer-bar">‘Job Master’ অ্যাপ ইনস্টল করতে ‘প্লে স্টোরে’ সার্চ করুন Job Master লিখে</div>
    </div>
  </section>`;
}

function buildStyles(t) {
  return `
  ${FONT_CSS}
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", "Liberation Sans", sans-serif;
    color: #0F172A;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .bn-num { font-family: "Anek Bangla", "Hind Siliguri", sans-serif; }
  .jm-sup { font-size: 0.65em; line-height: 0; vertical-align: super; font-weight: 700; }
  .jm-sub { font-size: 0.65em; line-height: 0; vertical-align: sub; font-weight: 700; }
  .jm-ul { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; font-weight: 700; }

  .math-frac {
    display: inline-table;
    border-collapse: collapse;
    vertical-align: middle;
    text-align: center;
    margin: 0 3px;
    line-height: 1.12;
    font-size: 0.84em;
  }
  .mf-row { display: table-row; }
  .mf-cell { display: table-cell; text-align: center; white-space: nowrap; }
  .mf-num { border-bottom: 1.7px solid currentColor; padding: 0 5px 2px; }
  .mf-den { padding: 2px 5px 0; }
  .math-rad { display: inline-block; white-space: nowrap; vertical-align: middle; margin: 0 1px; }
  .mr-sign { font-family: "DejaVu Sans", "Poppins", sans-serif; font-size: 1.05em; line-height: 1; font-weight: 600; }
  .mr-body { display: inline; border-top: 1.7px solid currentColor; padding: 1px 3px 0 2px; line-height: 1.15; }
  .math-arr { font-family: "DejaVu Sans", "Poppins", sans-serif; font-weight: 700; color: ${t.primaryMid}; padding: 0 4px; font-size: 1.05em; }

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
    border: 2.2px solid ${t.primary};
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
    border: 1.8px solid ${t.primary};
    border-radius: 999px;
    padding: 2px 18px 2.5px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: ${t.primaryDark};
    line-height: 1.28;
    z-index: 10;
    white-space: nowrap;
  }
  .footer-bar {
    margin-top: auto;
    background: linear-gradient(90deg, ${t.primaryDark} 0%, ${t.primary} 65%, ${t.primaryLight} 100%);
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

  /* Cover Page — Royal Blue Dominant */
  .cover-frame {
    border: 3.5px solid ${t.primary};
    overflow: hidden;
    background: ${t.tintAlt};
  }
  .cover-hero-band {
    background: ${t.coverBg};
    padding: 13mm 14mm 11mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    color: #ffffff;
    border-bottom: 6px solid ${t.accentBright};
    position: relative;
    overflow: hidden;
    flex-shrink: 0;
  }
  .hero-accent-strip {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 7px;
    background: linear-gradient(90deg, #1E40AF 0%, #60A5FA 50%, #1E40AF 100%);
  }
  .hero-orb {
    position: absolute;
    border-radius: 50%;
    background: rgba(96, 165, 250, 0.18);
    pointer-events: none;
  }
  .hero-orb-1 { width: 220px; height: 220px; top: -70px; right: -60px; }
  .hero-orb-2 { width: 170px; height: 170px; bottom: -55px; left: -55px; background: rgba(147, 197, 253, 0.14); }
  .cover-top-pill {
    position: relative;
    z-index: 2;
    border: 1.8px solid ${t.accentSoft};
    background: rgba(255, 255, 255, 0.14);
    color: #FFFFFF;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: 0.3px;
    padding: 6.5px 26px;
    border-radius: 999px;
    margin-bottom: 18px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.18);
  }
  .cover-logo-ring {
    position: relative;
    z-index: 2;
    width: 170px;
    height: 170px;
    border-radius: 50%;
    border: 5px solid #ffffff;
    outline: 3.5px solid ${t.accentBright};
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.28);
    margin-bottom: 20px;
  }
  .cover-lec-pill {
    position: relative;
    z-index: 2;
    background: #FFFFFF;
    color: ${t.primaryDark};
    border: 2.5px solid ${t.accentBright};
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 32px;
    font-weight: 700;
    padding: 7px 48px 8px;
    border-radius: 999px;
    margin-bottom: 16px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.20);
  }
  .cover-subject {
    position: relative;
    z-index: 2;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 48px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.18;
    letter-spacing: -0.2px;
    text-shadow: 0 3px 12px rgba(0,0,0,0.22);
  }
  .cover-subject-sm { font-size: 38px; line-height: 1.24; }
  .cover-sub-tag {
    position: relative;
    z-index: 2;
    margin-top: 8px;
    font-family: "Poppins", sans-serif;
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: 1.4px;
    color: #DBEAFE;
  }
  .cover-lower {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 7mm 13mm 6mm;
    text-align: center;
    background: linear-gradient(180deg, ${t.tintBg} 0%, #FFFFFF 55%, ${t.tintStrong} 100%);
  }
  .cover-topic-box {
    width: 100%;
    border: 2.4px solid ${t.primary};
    border-top: 6px solid ${t.primaryDark};
    border-radius: 16px;
    padding: 15px 22px 17px;
    margin-bottom: 18px;
    background: #ffffff;
    box-shadow: 0 8px 24px ${t.shadow};
  }
  .cover-topic-label {
    display: inline-block;
    background: ${t.primary};
    color: #ffffff;
    font-family: "Hind Siliguri", "Poppins", sans-serif;
    font-size: 16.5px;
    font-weight: 700;
    padding: 4px 22px;
    border-radius: 999px;
    margin-bottom: 10px;
  }
  .cover-topic-main {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 36px;
    font-weight: 700;
    color: ${t.primaryDark};
    line-height: 1.24;
  }
  .cover-topic-main-sm { font-size: 27px; line-height: 1.3; }
  .cover-topic-rule {
    width: 104px;
    height: 4px;
    border-radius: 99px;
    background: linear-gradient(90deg, ${t.primaryDark} 0%, ${t.primaryLight} 100%);
    margin: 12px auto 12px;
  }
  .cover-topic-list { list-style: none; display: inline-block; text-align: left; }
  .cover-topic-list li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 18.5px;
    font-weight: 600;
    color: #1E293B;
    line-height: 1.56;
  }
  .ct-bullet {
    color: #FFFFFF;
    background: ${t.primary};
    width: 22px;
    height: 22px;
    border-radius: 5px;
    font-size: 13px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .cover-ed-wrap { display: flex; flex-direction: column; align-items: center; }
  .cover-ed-label {
    font-family: "Poppins", sans-serif;
    font-size: 17px;
    font-weight: 700;
    color: ${t.primaryMid};
    border-bottom: 2.5px solid ${t.primary};
    padding-bottom: 2px;
    margin-bottom: 5px;
  }
  .cover-ed-team { font-family: "Poppins", "Hind Siliguri", sans-serif; font-size: 30px; font-weight: 700; color: #0F172A; }
  .cover-footer { border-radius: 0; font-size: 15px; padding: 9px 12px 10px; }

  /* Simple BIG-TEXT Page 4 Promo Page */
  .promo-frame {
    border: 3px solid ${t.primary};
    background: linear-gradient(180deg, ${t.tintBg} 0%, #FFFFFF 52%, ${t.tintStrong} 100%);
  }
  .simple-promo-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 16mm 14mm;
    text-align: center;
    gap: 24px;
  }
  .sp-badge {
    background: ${t.tintStrong};
    color: ${t.primaryDark};
    border: 2px solid ${t.primary};
    border-radius: 999px;
    padding: 9px 32px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 24px;
    font-weight: 700;
  }
  .sp-logo-ring {
    width: 210px;
    height: 210px;
    border-radius: 50%;
    border: 6px solid ${t.primary};
    outline: 4px solid ${t.accentBright};
    display: flex;
    align-items: center;
    justify-content: center;
    background: #FFFFFF;
    box-shadow: 0 14px 36px ${t.shadow};
    margin: 6px 0;
  }
  .sp-app-name {
    font-family: "Poppins", sans-serif;
    font-size: 62px;
    font-weight: 700;
    color: ${t.primaryDark};
    line-height: 1.05;
    letter-spacing: -0.8px;
  }
  .sp-headline {
    font-family: "Hind Siliguri", "Poppins", sans-serif;
    font-size: 58px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.18;
    margin-top: -6px;
  }
  .sp-sub {
    font-family: "Hind Siliguri", "Poppins", sans-serif;
    font-size: 28px;
    font-weight: 600;
    color: ${t.primaryMid};
    margin-top: -8px;
  }
  .sp-gplay-btn {
    margin-top: 12px;
    background: #0F172A;
    color: #FFFFFF;
    border-radius: 18px;
    padding: 18px 42px;
    display: inline-flex;
    align-items: center;
    gap: 18px;
    box-shadow: 0 12px 28px rgba(15, 23, 42, 0.28);
  }
  .sp-gplay-text { text-align: left; }
  .sp-gp-small { font-family: "Poppins", sans-serif; font-size: 15px; font-weight: 600; letter-spacing: 1.2px; opacity: 0.9; line-height: 1.1; }
  .sp-gp-big { font-family: "Poppins", sans-serif; font-size: 38px; font-weight: 700; line-height: 1.1; }
  .sp-search-box {
    margin-top: 14px;
    background: ${t.primary};
    color: #FFFFFF;
    border-radius: 16px;
    padding: 18px 36px;
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 12px;
    box-shadow: 0 8px 22px ${t.shadow};
  }
  .sp-search-lbl { font-family: "Hind Siliguri", sans-serif; font-size: 29px; font-weight: 600; }
  .sp-search-term {
    background: #FFFFFF;
    color: ${t.primaryDark};
    font-family: "Poppins", sans-serif;
    font-size: 32px;
    font-weight: 700;
    padding: 4px 22px;
    border-radius: 10px;
  }

  /* Content Pages — matching বাংলাদেশ বিষয়াবলী / গণিত sizing & density */
  .page-body {
    flex: 1;
    min-height: 0;
    padding: 20px 15px 10px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .page-body > * { flex-shrink: 0; max-width: 100%; }
  .page-body.mcq-spread { justify-content: space-between; }
  .page-body.mcq-spread .mcq-item:last-of-type { border-bottom: none; }

  .section-banner {
    background: linear-gradient(90deg, ${t.primaryDark} 0%, ${t.primary} 70%, ${t.primaryLight} 100%);
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 26px;
    font-weight: 700;
    text-align: center;
    padding: 7.5px 14px 8.5px;
    border-radius: 9px;
    margin: 8px 0 8px;
    line-height: 1.26;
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
    background: ${t.primary};
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 21.5px;
    font-weight: 700;
    padding: 5px 14px 6px;
    border-radius: 8px;
    border-left: 5px solid ${t.primaryDark};
    margin: 7px 0 5px;
    line-height: 1.28;
    flex-shrink: 0;
  }
  .subhead-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    background: #FFFFFF;
    color: ${t.primaryDark};
    border-radius: 4px;
    font-size: 13px;
    font-weight: 700;
    line-height: 1;
    margin-top: 3px;
    flex-shrink: 0;
  }

  .inline-label {
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 21.5px;
    font-weight: 700;
    color: ${t.textDark};
    text-decoration: underline;
    text-decoration-color: ${t.primaryLight};
    text-decoration-thickness: 2.2px;
    text-underline-offset: 4px;
    margin: 6px 0 4px;
  }

  .body-para {
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 21px;
    line-height: 1.46;
    color: #0F172A;
    margin-bottom: 6px;
    text-align: left;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .body-para strong { color: ${t.textDark}; font-weight: 700; }

  .callout-box {
    border-left: 4.5px solid ${t.primary};
    background: ${t.tintBg};
    padding: 8px 13px;
    margin: 5px 0 7px;
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 19.5px;
    line-height: 1.46;
    color: #0F172A;
    border-radius: 0 8px 8px 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .callout-box strong { color: ${t.textDark}; }

  .note-box {
    border: 1.8px solid ${t.borderSoft};
    border-left: 6px solid ${t.primary};
    background: ${t.tintAlt};
    border-radius: 8px;
    padding: 8px 13px;
    margin: 6px 0 8px;
  }
  .nb-title {
    display: inline-block;
    background: ${t.primaryDark};
    color: #FFFFFF;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 17px;
    font-weight: 700;
    padding: 1.5px 12px 2.5px;
    border-radius: 5px;
    margin-bottom: 5px;
  }

  .formula-box {
    border: 1.8px solid ${t.primary};
    border-left: 5.5px solid ${t.primaryDark};
    background: linear-gradient(90deg, ${t.tintBg} 0%, #FFFFFF 100%);
    border-radius: 9px;
    padding: 8px 14px;
    margin: 5px 0 8px;
    text-align: center;
  }
  .fb-line {
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 21px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.65;
    padding: 1px 0;
  }
  .fb-note {
    margin-top: 3px;
    font-size: 17px;
    font-weight: 600;
    color: ${t.primaryMid};
    line-height: 1.38;
  }

  .diagram-wrap {
    margin: 6px 0 8px;
    padding: 8px 10px;
    border: 1.6px solid ${t.borderSoft};
    border-radius: 11px;
    background: #FFFFFF;
  }

  .bullet-list, .check-list { list-style: none; margin: 2px 0 5px; }
  .bullet-list li, .check-list li {
    display: flex;
    align-items: flex-start;
    gap: 9px;
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 20.5px;
    line-height: 1.44;
    color: #0F172A;
    margin-bottom: 5px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .bullet-list li > *:last-child, .check-list li > *:last-child { min-width: 0; flex: 1; }
  .bullet-list strong, .check-list strong { color: ${t.textDark}; }
  .b-arrow { color: ${t.primary}; font-weight: 700; flex-shrink: 0; font-size: 18px; line-height: 1.62; }
  .chk-icon {
    color: #FFFFFF;
    background: ${t.primary};
    font-weight: 700;
    flex-shrink: 0;
    width: 19px;
    height: 19px;
    border-radius: 5px;
    font-size: 12px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 5.5px;
  }

  /* Data Tables */
  .tbl-wrap {
    width: 100%;
    border: 1.8px solid ${t.primary};
    border-radius: 8px;
    overflow: hidden;
    margin: 4px 0 7px;
  }
  .data-tbl {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 18px;
  }
  .data-tbl thead tr {
    background: ${t.tintStrong};
    border-bottom: 1.8px solid ${t.primary};
  }
  .data-tbl th {
    color: ${t.primaryDark};
    font-weight: 700;
    font-size: 18.5px;
    text-align: left;
    padding: 5.5px 8px;
    border-right: 1px solid ${t.borderSoft};
    line-height: 1.25;
  }
  .data-tbl th:last-child, .data-tbl td:last-child { border-right: none; }
  .data-tbl td {
    padding: 5px 8px;
    color: #0F172A;
    border-top: 1px solid ${t.borderLine};
    border-right: 1px solid ${t.borderLine};
    line-height: 1.34;
    vertical-align: top;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .data-tbl tbody tr:nth-child(even) { background: ${t.tintAlt}; }
  .data-tbl td.td-first { font-weight: 700; color: ${t.primaryDark}; }
  .data-tbl td.td-center { text-align: center; vertical-align: middle; font-weight: 600; }

  /* MCQs */
  .mcq-item {
    border-bottom: 1.2px solid ${t.borderSoft};
    padding: 4px 0 5px;
    width: 100%;
  }
  .mcq-q {
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 20.5px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.34;
    margin-bottom: 2.5px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .mcq-num { color: ${t.primary}; font-weight: 700; margin-right: 4px; }
  .mcq-src { font-size: 14.5px; font-weight: 600; color: ${t.primaryMid}; }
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
    gap: 2.5px 14px;
    font-family: "Poppins", "Hind Siliguri", "DejaVu Sans", sans-serif;
    font-size: 19.5px;
    color: #1F2937;
    line-height: 1.32;
  }
  .mcq-opt { min-width: 0; overflow-wrap: break-word; word-break: break-word; }
  .mcq-opt.math-opt { line-height: 1.5; }
  .mcq-opts.cols-2 { grid-template-columns: 1fr 1fr; }
  .mcq-opts.cols-1 { grid-template-columns: 1fr; }
  .opt-lbl { font-weight: 700; color: #0F172A; }
  .mcq-ans {
    background: ${t.primary};
    color: #ffffff;
    border-left: 3.5px solid ${t.primaryDark};
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 17px;
    font-weight: 700;
    padding: 3.5px 10px 4.5px;
    border-radius: 6px;
    white-space: nowrap;
    flex-shrink: 0;
    align-self: center;
  }

  .end-pill-wrap {
    margin-top: 12px;
    display: flex;
    justify-content: center;
  }
  .end-pill {
    background: linear-gradient(90deg, ${t.primaryDark} 0%, ${t.primary} 65%, ${t.primaryLight} 100%);
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 25px;
    font-weight: 700;
    padding: 8px 54px 10px;
    border-radius: 999px;
    letter-spacing: 0.5px;
  }
  `;
}

async function generateOne(browser, id) {
  const doc = DOCS[id];
  const stagingHtml = doc.blocks.map((b) => renderBlock(b, THEME)).join("\n");

  const stageHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<style>${buildStyles(THEME)}</style>
</head>
<body>
<div id="jm-cover-tpl">${renderCoverPage(doc)}</div>
<div id="jm-promo-tpl">${renderSimplePromoPage("৪")}</div>
<div id="jm-pool" style="width:188mm;visibility:hidden;position:absolute;left:-9999px;">
${stagingHtml}
</div>
<div id="jm-pages"></div>
</body>
</html>`;

  const htmlPath = path.join(TMP_PDF_DIR, `${doc.slug}.html`);
  const rawPdf = path.join(TMP_PDF_DIR, `${doc.slug}.raw.pdf`);
  const finalPdf = path.join(OUT_DIR, `${doc.slug}.pdf`);

  fs.writeFileSync(htmlPath, stageHtml, "utf8");

  const page = await browser.newPage();
  await page.goto(`file://${htmlPath}`, { waitUntil: "load" });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  const stats = await page.evaluate(
    ({ endText }) => {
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
          `<div class="footer-bar">‘Job Master’ অ্যাপ ইনস্টল করতে ‘প্লে স্টোরে’ সার্চ করুন Job Master লিখে</div>` +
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
        el &&
        (el.classList.contains("section-banner") ||
          el.classList.contains("subhead-pill") ||
          el.classList.contains("inline-label"));

      const pullOrphans = () => {
        const orphans = [];
        while (curBody.children.length > 1 && isHeadingNode(curBody.lastElementChild)) {
          const h = curBody.lastElementChild;
          curBody.removeChild(h);
          orphans.unshift(h);
        }
        return orphans;
      };

      for (let i = 0; i < nodes.length; i++) {
        const node = nodes[i];
        curBody.appendChild(node);
        if (!isOverflow(curBody)) continue;
        curBody.removeChild(node);

        // Split bullet / check list item-by-item
        if (
          node.tagName === "UL" &&
          (node.classList.contains("bullet-list") || node.classList.contains("check-list")) &&
          node.children.length > 1
        ) {
          const cls = node.className;
          const items = Array.from(node.children);
          let ul = document.createElement("ul");
          ul.className = cls;
          curBody.appendChild(ul);
          for (const li of items) {
            ul.appendChild(li);
            if (isOverflow(curBody)) {
              ul.removeChild(li);
              if (ul.children.length === 0) curBody.removeChild(ul);
              const orphans = pullOrphans();
              nextPage();
              for (const h of orphans) curBody.appendChild(h);
              ul = document.createElement("ul");
              ul.className = cls;
              curBody.appendChild(ul);
              ul.appendChild(li);
            }
          }
          continue;
        }

        // Split table row-by-row (keep compact tables with <=3 rows intact)
        if (node.classList.contains("tbl-wrap") && !node.classList.contains("tbl-nosplit")) {
          const tbl = node.querySelector("table");
          const colgroup = tbl?.querySelector("colgroup");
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
              if (colgroup) t.appendChild(colgroup.cloneNode(true));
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
                const orphans = pullOrphans();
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
        const orphans = pullOrphans();
        nextPage();
        for (const h of orphans) curBody.appendChild(h);
        curBody.appendChild(node);
      }

      while (contentSecs.length > 1 && getBody(contentSecs[contentSecs.length - 1]).children.length === 0) {
        contentSecs.pop().remove();
      }

      // Add সমাপ্ত pill (try compacting last page slightly before spawning an orphan trailing page)
      const endWrap = document.createElement("div");
      endWrap.className = "end-pill-wrap";
      endWrap.innerHTML = `<div class="end-pill">${endText}</div>`;
      const lastBody = getBody(contentSecs[contentSecs.length - 1]);
      lastBody.appendChild(endWrap);
      if (isOverflow(lastBody)) {
        endWrap.style.marginTop = "6px";
        const ep = endWrap.querySelector(".end-pill");
        if (ep) {
          ep.style.fontSize = "21px";
          ep.style.padding = "4px 44px 5px";
        }
        lastBody.querySelectorAll(".mcq-item").forEach((el) => {
          el.style.padding = "2px 0 3px";
          const q = el.querySelector(".mcq-q");
          if (q) q.style.marginBottom = "1.5px";
        });
        if (isOverflow(lastBody)) {
          lastBody.removeChild(endWrap);
          nextPage();
          getBody(curSec).appendChild(endWrap);
        }
      }

      // Compute fill stats & gently spread pure-MCQ pages for balanced full-page look
      let totalFill = 0;
      const fills = [];
      const overflows = [];
      for (let idx = 0; idx < contentSecs.length; idx++) {
        const sec = contentSecs[idx];
        const body = getBody(sec);
        const kids = Array.from(body.children);
        const mcqCount = kids.filter((k) => k.classList.contains("mcq-item")).length;
        if (kids.length >= 4 && mcqCount === kids.length) {
          const contentH = kids.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
          if (contentH > body.clientHeight * 0.62 && contentH <= body.clientHeight) {
            body.classList.add("mcq-spread");
          }
        } else if (kids.length >= 3) {
          const contentH = kids.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
          if (contentH > body.clientHeight * 0.78 && contentH <= body.clientHeight) {
            body.style.justifyContent = "space-between";
          }
        }
        const lastEl = body.lastElementChild;
        const bodyRect = body.getBoundingClientRect();
        const fillPct = lastEl
          ? Math.min(100, Math.round(((lastEl.getBoundingClientRect().bottom - bodyRect.top) / bodyRect.height) * 100))
          : 0;
        fills.push({ page: idx + 1, fill: fillPct });
        totalFill += fillPct;
        if (isOverflow(body)) overflows.push({ contentPage: idx + 1, px: Math.round(body.scrollHeight - body.clientHeight) });
      }

      // Assemble final order: Cover -> Content 1..3 -> Promo (পৃষ্ঠা নম্বর: ৪) -> Content 4..N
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

      const nonLast = fills.slice(0, -1).map((x) => x.fill);
      return {
        totalPages: pagesRoot.querySelectorAll(".page").length,
        avgFill: fills.length ? Math.round(totalFill / fills.length) : 0,
        minFill: nonLast.length ? Math.min(...nonLast) : 0,
        lastFill: fills.length ? fills[fills.length - 1].fill : 0,
        lowPages: fills.slice(0, -1).filter((x) => x.fill < 72),
        overflows,
      };
    },
    { endText: doc.endText }
  );

  const finalHtml = await page.content();
  fs.writeFileSync(htmlPath, finalHtml, "utf8");

  await page.pdf({
    path: rawPdf,
    format: "A4",
    printBackground: true,
    margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" },
    preferCSSPageSize: true,
  });

  // Capture preview PNGs for visual inspection
  const shotDir = path.join("/tmp/jm_es_shots", id);
  fs.mkdirSync(shotDir, { recursive: true });
  await page.setViewportSize({ width: 794, height: 1123 });
  const pageEls = page.locator(".page");
  const total = await pageEls.count();
  const pick = Array.from(new Set([0, 1, 2, 4, 5, Math.floor(total / 2), total - 1])).filter((i) => i >= 0 && i < total);
  for (const idx of pick) {
    await pageEls.nth(idx).scrollIntoViewIfNeeded();
    await pageEls.nth(idx).screenshot({ path: path.join(shotDir, `p${String(idx + 1).padStart(2, "0")}.png`) });
  }

  await page.close();

  execSync(
    `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -dDetectDuplicateImages=true -dCompressStreams=true -dCompressFonts=true -dSubsetFonts=true -dEmbedAllFonts=true -dDownsampleColorImages=true -dColorImageDownsampleType=/Bicubic -dColorImageResolution=110 -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dJPEGQ=65 -sOutputFile="${finalPdf}" "${rawPdf}"`
  );

  const sizeKB = Math.round(fs.statSync(finalPdf).size / 1024);
  console.log(
    `Generated ${id} -> ${finalPdf} | ${stats.totalPages} pages | avgFill=${stats.avgFill}% | minFill(non-last)=${stats.minFill}% | lastFill=${stats.lastFill}% | ${sizeKB} KB | overflows=${stats.overflows.length}`
  );
  if (stats.lowPages.length) console.log("  lowPages(<72%):", stats.lowPages);
  if (stats.overflows.length) console.log("  overflows:", stats.overflows);
  return { id, slug: doc.slug, totalPages: stats.totalPages, avgFill: stats.avgFill, minFill: stats.minFill, lastFill: stats.lastFill, sizeKB, overflows: stats.overflows.length };
}

(async () => {
  const args = process.argv.slice(2);
  const ids = args.length ? args : ["E1", "S1", "S2"];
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
