import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { createRequire } from "module";
import { E1_DOC } from "./en4_data_e1.mjs";
import { E2_DOC } from "./en4_data_e2.mjs";
import { L1_DOC } from "./en4_data_l1.mjs";
import { L2_DOC } from "./en4_data_l2.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("/usr/local/share/bun-global/node_modules/playwright-core");

const CHROME_PATH =
  "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";
const OUT_DIR = "public/generated-pdfs";
const TMP_PDF_DIR = "/tmp/jm_en4_raw";
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_PDF_DIR, { recursive: true });

const ICON_SVG_B64 = fs.readFileSync("public/icon.svg").toString("base64");

// Font ranges matching scripts/generate_new5_pdfs.mjs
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

// Subject Themes: Maroon dominant for English Language, Green dominant for English Literature
const THEMES = {
  maroon: {
    primary: "#7F1D3A",
    primaryDark: "#5C1028",
    primaryLight: "#9F1239",
    coverBg: "linear-gradient(180deg, #6E0F2C 0%, #8C1538 52%, #590B22 100%)",
    tintBg: "#FDF2F5",
    tintAlt: "#FFF9FA",
    tintStrong: "#FBE5EB",
    borderSoft: "#E6A8BA",
    borderLine: "#F3CFD9",
    textDark: "#5C1028",
    textAccent: "#881337",
    groupBg: "#F7DDE5",
    shadow: "rgba(127, 29, 58, 0.28)",
    badgeBg: "#FFF1F4",
  },
  green: {
    primary: "#047857",
    primaryDark: "#065F46",
    primaryLight: "#059669",
    coverBg: "linear-gradient(180deg, #064E3B 0%, #047857 52%, #065F46 100%)",
    tintBg: "#ECFDF5",
    tintAlt: "#F7FEFA",
    tintStrong: "#D1FAE5",
    borderSoft: "#6EE7B7",
    borderLine: "#BBF7D0",
    textDark: "#065F46",
    textAccent: "#047857",
    groupBg: "#D1FAE5",
    shadow: "rgba(4, 120, 87, 0.28)",
    badgeBg: "#ECFDF5",
  },
};

const DOCS = { E1: E1_DOC, E2: E2_DOC, L1: L1_DOC, L2: L2_DOC };

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Rich inline formatter:
//  - Preserves English digits in Poppins
//  - Wraps Bengali digits [০-৯]+ in Anek Bangla (.bn-num)
//  - Supports **bold**, __underline__, [[SUP:...]], and \n -> <br>
//  - Preserves &nbsp; cleanly
function fmt(raw) {
  let s = String(raw || "");
  // Protect &nbsp;
  const NBSP = "\uE300";
  s = s.replace(/&nbsp;/g, NBSP);

  // Extract markers before escaping
  const saved = [];
  const stash = (html) => {
    const token = `\uE200${saved.length}\uE201`;
    saved.push(html);
    return token;
  };

  s = s.replace(/\[\[SUP:([^\]]+)\]\]/g, (_, inner) => {
    const safeInner = escapeHtml(inner).replace(/([০-৯]+)/g, '<span class="bn-num">$1</span>');
    return stash(`<sup class="jm-sup">${safeInner}</sup>`);
  });

  s = escapeHtml(s);

  // Bold & Underline
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/__([^_]+)__/g, '<u class="jm-ul">$1</u>');

  // Wrap Bengali digits ONLY in Anek Bangla (English digits stay in Poppins)
  s = s.replace(/([০-৯]+)/g, '<span class="bn-num">$1</span>');

  // Restore superscripts and &nbsp;
  s = s.replace(/\uE200(\d+)\uE201/g, (_, i) => saved[Number(i)] || "");
  s = s.replace(/\uE300/g, "&nbsp;");
  s = s.replace(/\n/g, "<br>");
  return s;
}

function renderLogoSvg(size = 112) {
  return `<img src="data:image/svg+xml;base64,${ICON_SVG_B64}" width="${size}" height="${size}" style="display:block;border-radius:50%;" alt="Job Master" />`;
}

function renderNounTree(theme) {
  return `
  <div class="tree-wrap">
    <svg viewBox="0 0 640 315" width="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
      <!-- Top Noun box -->
      <rect x="245" y="10" width="150" height="46" rx="10" fill="${theme.primary}" />
      <text x="320" y="40" text-anchor="middle" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="700">Noun</text>

      <!-- Main split lines -->
      <line x1="320" y1="56" x2="320" y2="82" stroke="${theme.primary}" stroke-width="2.5" />
      <line x1="150" y1="82" x2="490" y2="82" stroke="${theme.primary}" stroke-width="2.5" />
      <line x1="150" y1="82" x2="150" y2="104" stroke="${theme.primary}" stroke-width="2.5" />
      <line x1="490" y1="82" x2="490" y2="104" stroke="${theme.primary}" stroke-width="2.5" />
      <polygon points="150,111 144,100 156,100" fill="${theme.primary}" />
      <polygon points="490,111 484,100 496,100" fill="${theme.primary}" />

      <!-- Concrete Noun -->
      <rect x="50" y="112" width="200" height="44" rx="9" fill="${theme.tintStrong}" stroke="${theme.primary}" stroke-width="2" />
      <text x="150" y="141" text-anchor="middle" fill="${theme.textDark}" font-family="Poppins, sans-serif" font-size="18.5" font-weight="700">Concrete Noun</text>

      <!-- Abstract Noun -->
      <rect x="390" y="112" width="200" height="44" rx="9" fill="${theme.tintStrong}" stroke="${theme.primary}" stroke-width="2" />
      <text x="490" y="141" text-anchor="middle" fill="${theme.textDark}" font-family="Poppins, sans-serif" font-size="18.5" font-weight="700">Abstract Noun</text>

      <!-- Vertical spine from Concrete Noun -->
      <line x1="92" y1="156" x2="92" y2="288" stroke="${theme.primaryLight}" stroke-width="2.2" />

      <!-- Branch 1: Proper Noun -->
      <line x1="92" y1="186" x2="128" y2="186" stroke="${theme.primaryLight}" stroke-width="2.2" />
      <polygon points="135,186 125,180.5 125,191.5" fill="${theme.primaryLight}" />
      <rect x="136" y="168" width="194" height="34" rx="8" fill="#FFFFFF" stroke="${theme.primary}" stroke-width="1.8" />
      <text x="233" y="191" text-anchor="middle" fill="#0F172A" font-family="Poppins, sans-serif" font-size="16.5" font-weight="600">1. Proper Noun</text>

      <!-- Branch 2: Common Noun -->
      <line x1="92" y1="224" x2="128" y2="224" stroke="${theme.primaryLight}" stroke-width="2.2" />
      <polygon points="135,224 125,218.5 125,229.5" fill="${theme.primaryLight}" />
      <rect x="136" y="206" width="194" height="34" rx="8" fill="#FFFFFF" stroke="${theme.primary}" stroke-width="1.8" />
      <text x="233" y="229" text-anchor="middle" fill="#0F172A" font-family="Poppins, sans-serif" font-size="16.5" font-weight="600">2. Common Noun</text>

      <!-- Branch 3: Collective Noun -->
      <line x1="92" y1="262" x2="128" y2="262" stroke="${theme.primaryLight}" stroke-width="2.2" />
      <polygon points="135,262 125,256.5 125,267.5" fill="${theme.primaryLight}" />
      <rect x="136" y="244" width="194" height="34" rx="8" fill="#FFFFFF" stroke="${theme.primary}" stroke-width="1.8" />
      <text x="233" y="267" text-anchor="middle" fill="#0F172A" font-family="Poppins, sans-serif" font-size="16.5" font-weight="600">3. Collective Noun</text>

      <!-- Branch 4: Material Noun -->
      <line x1="92" y1="288" x2="92" y2="300" stroke="${theme.primaryLight}" stroke-width="2.2" />
      <line x1="92" y1="298" x2="128" y2="298" stroke="${theme.primaryLight}" stroke-width="2.2" />
      <polygon points="135,298 125,292.5 125,303.5" fill="${theme.primaryLight}" />
      <rect x="136" y="280" width="194" height="34" rx="8" fill="#FFFFFF" stroke="${theme.primary}" stroke-width="1.8" />
      <text x="233" y="303" text-anchor="middle" fill="#0F172A" font-family="Poppins, sans-serif" font-size="16.5" font-weight="600">4. Material Noun</text>

      <!-- Note under Abstract Noun -->
      <rect x="380" y="182" width="220" height="72" rx="10" fill="${theme.tintBg}" stroke="${theme.borderSoft}" stroke-width="1.6" stroke-dasharray="5,4" />
      <text x="490" y="209" text-anchor="middle" fill="${theme.textDark}" font-family="Poppins, sans-serif" font-size="14" font-weight="700">Quality • Action • State</text>
      <text x="490" y="232" text-anchor="middle" fill="#334155" font-family="Hind Siliguri, sans-serif" font-size="14">পঞ্চইন্দ্রিয় দ্বারা স্পর্শ বা</text>
      <text x="490" y="248" text-anchor="middle" fill="#334155" font-family="Hind Siliguri, sans-serif" font-size="14">দেখা যায় না</text>
    </svg>
  </div>`;
}

function renderBlock(b, theme) {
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
  if (b.type === "kv") {
    return `<div class="kv-box">${b.rows
      .map(([k, v]) => `<div class="kv-row"><span class="kv-k">${fmt(k)}:</span> <span class="kv-v">${fmt(v)}</span></div>`)
      .join("")}</div>`;
  }
  if (b.type === "nounTree") {
    return renderNounTree(theme);
  }
  if (b.type === "bullets") {
    return `<ul class="bullet-list">${b.items
      .map((it) => `<li><span class="b-arrow">▸</span><span>${fmt(it)}</span></li>`)
      .join("")}</ul>`;
  }
  if (b.type === "bulletGrid2") {
    return `<div class="bgrid-2">${b.items
      .map((it) => `<div class="bgrid-item"><span class="b-arrow">▸</span><span>${fmt(it)}</span></div>`)
      .join("")}</div>`;
  }
  if (b.type === "table") {
    const colgroup = b.colWidths
      ? `<colgroup>${b.colWidths.map((w) => `<col style="width:${w}">`).join("")}</colgroup>`
      : "";
    const hdr = b.headers.map((h) => `<th>${fmt(h)}</th>`).join("");
    const body = b.rows
      .map(
        (r) =>
          `<tr>${r
            .map((c, idx) => `<td${idx === 0 ? ' class="td-first"' : ""}>${fmt(c)}</td>`)
            .join("")}</tr>`
      )
      .join("");
    const denseCls = b.dense || b.headers.length >= 6 ? " data-tbl-dense" : "";
    return `<div class="tbl-wrap"><table class="data-tbl${denseCls}">${colgroup}<thead><tr>${hdr}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  if (b.type === "groupTable") {
    const colgroup = b.colWidths
      ? `<colgroup>${b.colWidths.map((w) => `<col style="width:${w}">`).join("")}</colgroup>`
      : "";
    const hdr = b.headers.map((h) => `<th>${fmt(h)}</th>`).join("");
    const body = b.rows
      .map((r) => {
        if (r.group) {
          return `<tr class="tbl-group-row"><td colspan="${b.headers.length}">${fmt(r.group)}</td></tr>`;
        }
        return `<tr>${r.cells
          .map((c, idx) => `<td${idx === 0 ? ' class="td-first"' : ""}>${fmt(c)}</td>`)
          .join("")}</tr>`;
      })
      .join("");
    return `<div class="tbl-wrap"><table class="data-tbl">${colgroup}<thead><tr>${hdr}</tr></thead><tbody>${body}</tbody></table></div>`;
  }
  if (b.type === "mcq") {
    const opts = (b.opts || []).slice(0, 4);
    const maxLen = Math.max(...opts.map((o) => String(o.text || "").replace(/__|\*\*|\[\[SUP:[^\]]+\]\]/g, "").length), 1);
    const singleCol = maxLen > 24;
    const ansLabel = b.ansLabel || "Ans:";
    const optsHtml = opts
      .map((o) => `<div class="mcq-opt"><span class="opt-lbl">${fmt(o.label)}.</span> <span>${fmt(o.text)}</span></div>`)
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

// Maroon-dominant Cover for English Language, Green-dominant Cover for English Literature
function renderCoverPage(doc) {
  const topicHtml = doc.coverItems
    ? `<ul class="cover-topic-list">${doc.coverItems.map((it) => `<li>▸ ${fmt(it)}</li>`).join("")}</ul>`
    : `<div class="cover-topic-title">${fmt(doc.title)}</div>`;
  return `
  <section class="page cover-page">
    <div class="frame cover-frame">
      <div class="cover-hero-band">
        <div class="cover-top-pill">${fmt(doc.coverTopPill)}</div>
        <div class="cover-logo-ring">${renderLogoSvg(156)}</div>
        <div class="cover-lec-pill">Lecture – ${fmt(doc.lectureNum)}</div>
        <div class="cover-subject">${fmt(doc.subject)}</div>
      </div>

      <div class="cover-lower">
        <div class="cover-topic-box">
          <div class="cover-topic-label">TOPIC</div>
          <div class="cover-topic-main">${fmt(doc.title)}</div>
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

// Simplified BIG-TEXT Page 4 App Install Ad (per explicit user request)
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
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    color: #0F172A;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .bn-num { font-family: "Anek Bangla", "Hind Siliguri", sans-serif; }
  .jm-sup { font-size: 0.65em; line-height: 0; vertical-align: super; font-weight: 700; }
  .jm-ul { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; font-weight: 700; }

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
    border: 2px solid ${t.primary};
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
    border: 1.5px solid ${t.primary};
    border-radius: 999px;
    padding: 2px 18px 2.5px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: ${t.textDark};
    line-height: 1.28;
    z-index: 10;
    white-space: nowrap;
  }
  .footer-bar {
    margin-top: auto;
    background: ${t.primary};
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

  /* Cover Page — Rich Maroon (Language) / Green (Literature) Dominant */
  .cover-frame {
    border: 3px solid ${t.primary};
    overflow: hidden;
    background: ${t.tintAlt};
  }
  .cover-hero-band {
    background: ${t.coverBg};
    padding: 15mm 14mm 12mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    color: #ffffff;
    border-bottom: 5px solid ${t.borderSoft};
    position: relative;
    flex-shrink: 0;
  }
  .cover-top-pill {
    border: 1.5px solid rgba(255,255,255,0.45);
    background: rgba(255,255,255,0.14);
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 15.5px;
    font-weight: 600;
    letter-spacing: 0.3px;
    padding: 6.5px 24px;
    border-radius: 999px;
    margin-bottom: 18px;
  }
  .cover-logo-ring {
    width: 168px;
    height: 168px;
    border-radius: 50%;
    border: 5px solid #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.28);
    margin-bottom: 20px;
  }
  .cover-lec-pill {
    background: #ffffff;
    color: ${t.primaryDark};
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 31px;
    font-weight: 700;
    padding: 7px 46px 8px;
    border-radius: 999px;
    margin-bottom: 16px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.2);
  }
  .cover-subject {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 44px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.18;
    letter-spacing: -0.3px;
  }
  .cover-lower {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 8mm 14mm 7mm;
    text-align: center;
    background: linear-gradient(180deg, ${t.tintBg} 0%, #ffffff 100%);
  }
  .cover-topic-box {
    width: 100%;
    border: 2.2px solid ${t.primary};
    border-radius: 16px;
    padding: 16px 22px 18px;
    margin-bottom: 20px;
    background: #ffffff;
    box-shadow: 0 8px 24px ${t.shadow};
  }
  .cover-topic-label {
    display: inline-block;
    background: ${t.primary};
    color: #ffffff;
    font-family: "Poppins", sans-serif;
    font-size: 14.5px;
    font-weight: 700;
    letter-spacing: 2px;
    padding: 4px 18px;
    border-radius: 999px;
    margin-bottom: 12px;
  }
  .cover-topic-main {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 28.5px;
    font-weight: 700;
    color: ${t.textDark};
    line-height: 1.24;
  }
  .cover-topic-rule {
    width: 84px;
    height: 3.5px;
    border-radius: 99px;
    background: ${t.primaryLight};
    margin: 14px auto 14px;
  }
  .cover-topic-list {
    list-style: none;
    display: inline-block;
    text-align: left;
  }
  .cover-topic-list li {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 19.5px;
    font-weight: 600;
    color: #1E293B;
    line-height: 1.55;
  }
  .cover-ed-wrap { display: flex; flex-direction: column; align-items: center; }
  .cover-ed-label {
    font-family: "Poppins", sans-serif;
    font-size: 17px;
    font-weight: 700;
    color: ${t.textAccent};
    border-bottom: 2.2px solid ${t.primary};
    padding-bottom: 2px;
    margin-bottom: 6px;
  }
  .cover-ed-team {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 30px;
    font-weight: 700;
    color: #0F172A;
  }
  .cover-footer { border-radius: 0; font-size: 15px; padding: 9px 12px 10px; background: ${t.primaryDark}; }

  /* Simple BIG-TEXT Page 4 Promo Page */
  .promo-frame {
    border: 3px solid ${t.primary};
    background: linear-gradient(180deg, ${t.tintBg} 0%, #FFFFFF 55%, ${t.tintBg} 100%);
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
    color: ${t.textDark};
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
    color: #334155;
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

  /* Content Pages — exact font sizes & frame rhythm matching বাংলাদেশ বিষয়াবলী */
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
    background: ${t.primary};
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 29px;
    font-weight: 700;
    text-align: center;
    padding: 8.5px 14px 9.5px;
    border-radius: 9px;
    margin: 10px 0 11px;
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
    background: ${t.primary};
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23px;
    font-weight: 700;
    padding: 6px 15px 7px;
    border-radius: 8px;
    margin: 9px 0 7px;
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
    margin-top: 3px;
    flex-shrink: 0;
  }

  .inline-label {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 24px;
    font-weight: 700;
    color: ${t.textDark};
    text-decoration: underline;
    text-underline-offset: 4px;
    margin: 6px 0 4px;
  }

  .body-para {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 24.5px;
    line-height: 1.44;
    color: #0F172A;
    margin-bottom: 8.5px;
    text-align: left;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .body-para strong { color: ${t.textDark}; font-weight: 700; }

  .callout-box {
    border-left: 4.5px solid ${t.primary};
    background: ${t.tintBg};
    padding: 10px 14px;
    margin: 7px 0 9px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    line-height: 1.42;
    color: #1F2937;
    border-radius: 0 8px 8px 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .callout-box strong { color: ${t.textDark}; }

  .kv-box {
    border: 1.5px solid ${t.borderSoft};
    background: ${t.tintAlt};
    border-radius: 9px;
    padding: 9px 14px;
    margin: 4px 0 8px;
  }
  .kv-row {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    line-height: 1.42;
    color: #0F172A;
    margin-bottom: 4px;
  }
  .kv-row:last-child { margin-bottom: 0; }
  .kv-k { font-weight: 700; color: ${t.textDark}; }

  .tree-wrap {
    margin: 10px 0 12px;
    padding: 12px 10px 8px;
    border: 1.6px solid ${t.borderSoft};
    border-radius: 12px;
    background: #FFFFFF;
  }

  .bullet-list { list-style: none; margin: 3px 0 7px; }
  .bullet-list li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 24.5px;
    line-height: 1.42;
    color: #0F172A;
    margin-bottom: 8px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .bullet-list li > *:last-child { min-width: 0; flex: 1; }
  .b-arrow {
    color: ${t.primary};
    font-weight: 700;
    flex-shrink: 0;
    font-size: 20px;
    line-height: 1.62;
  }

  .bgrid-2 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px 16px;
    margin: 3px 0 8px;
  }
  .bgrid-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 22.5px;
    line-height: 1.38;
    color: #0F172A;
  }
  .bgrid-item .b-arrow { font-size: 18px; line-height: 1.58; }

  /* Data Tables */
  .tbl-wrap {
    width: 100%;
    border: 1.6px solid ${t.primary};
    border-radius: 8px;
    overflow: hidden;
    margin: 7px 0 10px;
  }
  .data-tbl {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 21px;
  }
  .data-tbl thead tr {
    background: ${t.tintStrong};
    border-bottom: 1.5px solid ${t.borderSoft};
  }
  .data-tbl th {
    color: ${t.textDark};
    font-weight: 700;
    font-size: 21.5px;
    text-align: left;
    padding: 7px 9px;
    border-right: 1px solid ${t.borderSoft};
    line-height: 1.28;
  }
  .data-tbl th:last-child, .data-tbl td:last-child { border-right: none; }
  .data-tbl td {
    padding: 6.5px 9px;
    color: #0F172A;
    border-top: 1px solid ${t.borderLine};
    border-right: 1px solid ${t.borderLine};
    line-height: 1.36;
    vertical-align: top;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .data-tbl.data-tbl-dense { font-size: 16px; table-layout: fixed; }
  .data-tbl.data-tbl-dense th { font-size: 14.5px; padding: 6.5px 4px; text-align: center; line-height: 1.24; word-break: normal; overflow-wrap: normal; }
  .data-tbl.data-tbl-dense td { font-size: 16px; padding: 6.5px 4px; text-align: center; line-height: 1.3; vertical-align: middle; }
  .data-tbl tbody tr:nth-child(even) { background: ${t.tintAlt}; }
  .data-tbl td.td-first { font-weight: 600; color: #0F172A; }
  .data-tbl tr.tbl-group-row td {
    background: ${t.groupBg} !important;
    color: ${t.textDark};
    font-weight: 700;
    text-align: center;
    font-size: 21.5px;
    padding: 6.5px 9px;
  }

  /* MCQs */
  .mcq-item {
    border-bottom: 1.3px solid ${t.borderSoft};
    padding: 6.5px 0 7.5px;
    width: 100%;
  }
  .mcq-q {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.30;
    margin-bottom: 4px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .mcq-num { color: ${t.primary}; font-weight: 700; margin-right: 4px; }
  .mcq-src { font-size: 16px; font-weight: 500; color: #475569; }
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
    gap: 3px 14px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 22px;
    color: #1F2937;
    line-height: 1.28;
  }
  .mcq-opt { min-width: 0; overflow-wrap: break-word; word-break: break-word; }
  .mcq-opts.cols-2 { grid-template-columns: 1fr 1fr; }
  .mcq-opts.cols-1 { grid-template-columns: 1fr; }
  .opt-lbl { font-weight: 700; color: #0F172A; }
  .mcq-ans {
    background: ${t.primary};
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 19px;
    font-weight: 700;
    padding: 5px 13px 6px;
    border-radius: 7px;
    white-space: nowrap;
    flex-shrink: 0;
    align-self: center;
  }

  .end-pill-wrap {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }
  .end-pill {
    background: ${t.primary};
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 26px;
    font-weight: 700;
    padding: 9px 56px 10px;
    border-radius: 999px;
    letter-spacing: 1px;
  }
  `;
}

async function generateOne(browser, id) {
  const doc = DOCS[id];
  const theme = THEMES[doc.theme];
  const stagingHtml = doc.blocks.map((b) => renderBlock(b, theme)).join("\n");

  const stageHtml = `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8" />
<style>${buildStyles(theme)}</style>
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
              const orphans = pullOrphans();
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

        // Split 2-column bullet grid item-by-item (keeping rows tidy!)
        if (node.classList.contains("bgrid-2") && node.children.length > 2) {
          const items = Array.from(node.children);
          let grid = document.createElement("div");
          grid.className = "bgrid-2";
          curBody.appendChild(grid);
          for (let k = 0; k < items.length; k += 2) {
            const pair = [items[k], items[k + 1]].filter(Boolean);
            for (const el of pair) grid.appendChild(el);
            if (isOverflow(curBody)) {
              for (const el of pair) grid.removeChild(el);
              if (grid.children.length === 0) curBody.removeChild(grid);
              const orphans = pullOrphans();
              nextPage();
              for (const h of orphans) curBody.appendChild(h);
              grid = document.createElement("div");
              grid.className = "bgrid-2";
              curBody.appendChild(grid);
              for (const el of pair) grid.appendChild(el);
            }
          }
          continue;
        }

        // Split table row-by-row (repeating thead & colgroup)
        if (node.classList.contains("tbl-wrap")) {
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

      // Add THE END pill
      const endWrap = document.createElement("div");
      endWrap.className = "end-pill-wrap";
      endWrap.innerHTML = `<div class="end-pill">${endText}</div>`;
      const lastBody = getBody(contentSecs[contentSecs.length - 1]);
      lastBody.appendChild(endWrap);
      if (isOverflow(lastBody)) {
        lastBody.removeChild(endWrap);
        nextPage();
        getBody(curSec).appendChild(endWrap);
      }

      // Spread pure-MCQ pages evenly & compute fill stats
      let totalFill = 0;
      let fillCount = 0;
      const fills = [];
      const overflows = [];
      for (let idx = 0; idx < contentSecs.length; idx++) {
        const sec = contentSecs[idx];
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
        fills.push(fillPct);
        totalFill += fillPct;
        fillCount++;
        if (isOverflow(body)) overflows.push({ contentPage: idx + 1, px: Math.round(body.scrollHeight - body.clientHeight) });
      }

      // Final page order: Cover -> Content 1..3 -> Simple Big Promo (পৃষ্ঠা নম্বর: ৪) -> Content 4..N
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
        minFill: fills.length ? Math.min(...fills.slice(0, -1)) : 0,
        lastFill: fills.length ? fills[fills.length - 1] : 0,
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
  await page.close();

  execSync(
    `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -dDetectDuplicateImages=true -dCompressStreams=true -dCompressFonts=true -dSubsetFonts=true -dEmbedAllFonts=true -dDownsampleColorImages=true -dColorImageDownsampleType=/Bicubic -dColorImageResolution=110 -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dJPEGQ=62 -sOutputFile="${finalPdf}" "${rawPdf}"`
  );

  const sizeKB = Math.round(fs.statSync(finalPdf).size / 1024);
  console.log(
    `Generated ${id} -> ${finalPdf} | ${stats.totalPages} pages | avgFill=${stats.avgFill}% | minFill(non-last)=${stats.minFill}% | lastFill=${stats.lastFill}% | ${sizeKB} KB | overflows=${stats.overflows.length}`,
    stats.overflows.length ? stats.overflows : ""
  );
  return {
    id,
    slug: doc.slug,
    subject: doc.subject,
    lectureNum: doc.lectureNum,
    title: doc.title,
    totalPages: stats.totalPages,
    avgFill: stats.avgFill,
    minFill: stats.minFill,
    lastFill: stats.lastFill,
    sizeKB,
    overflows: stats.overflows.length,
  };
}

(async () => {
  const args = process.argv.slice(2);
  const ids = args.length ? args : ["E1", "E2", "L1", "L2"];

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
