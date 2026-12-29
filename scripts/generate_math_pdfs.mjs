import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { createRequire } from "module";
import { MATH_L1_DOC } from "./math_l1_data.mjs";
import { MATH_L2_DOC } from "./math_l2_data.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("/usr/local/share/bun-global/node_modules/playwright-core");

const CHROME_PATH =
  "/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell";
const OUT_DIR = "public/generated-pdfs";
const TMP_PDF_DIR = "/tmp/jm_math_raw";
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(TMP_PDF_DIR, { recursive: true });

const ICON_SVG_B64 = fs.readFileSync("public/icon.svg").toString("base64");

// Font unicode ranges matching scripts/generate_en4_pdfs.mjs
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

// গাণিতিক যুক্তি Theme: Red + Green with Red clearly dominant
const THEME = {
  primary: "#B91C1C",
  primaryDark: "#7F1D1D",
  primaryLight: "#DC2626",
  coverBg: "linear-gradient(155deg, #691010 0%, #B91C1C 48%, #991B1B 78%, #5C1111 100%)",
  green: "#047857",
  greenDark: "#065F46",
  greenLight: "#059669",
  greenBright: "#10B981",
  greenTint: "#ECFDF5",
  greenTintStrong: "#D1FAE5",
  greenBorder: "#6EE7B7",
  tintBg: "#FEF2F2",
  tintAlt: "#FFF9F9",
  tintStrong: "#FEE2E2",
  borderSoft: "#FCA5A5",
  borderLine: "#FECACA",
  textDark: "#7F1D1D",
  textAccent: "#991B1B",
  shadow: "rgba(185, 28, 28, 0.25)",
  greenShadow: "rgba(4, 120, 87, 0.20)",
};

const DOCS = {
  M1: MATH_L1_DOC,
  M2: MATH_L2_DOC,
};

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapBnDigits(html) {
  // Only wrap Bengali digits outside HTML tags
  return html.replace(/(<[^>]+>)|([০-৯]+)/g, (m, tag, digits) => {
    if (tag) return tag;
    return `<span class="bn-num">${digits}</span>`;
  });
}

// Balanced-token math & inline formatter supporting nested [[FRAC:...]], [[SQRT:...]], [[CBRT:...]], [[SUP:...]], [[SUB:...]], [[DOT:...]], [[OVER:...]], [[ACC:...]]
function parseInline(input) {
  const s = String(input || "");
  let out = "";
  let i = 0;

  while (i < s.length) {
    if (s[i] === "[" && s[i + 1] === "[") {
      // Find matching closing ]]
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
            // Split on top-level |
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
          if (cmd === "CBRT") {
            out += `<span class="math-rad"><span class="mr-idx">৩</span><span class="mr-sign">√</span><span class="mr-body">${parseInline(arg)}</span></span>`;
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
          if (cmd === "DOT") {
            out += `<span class="math-dot">${parseInline(arg)}</span>`;
            i = j + 2;
            continue;
          }
          if (cmd === "OVER") {
            out += `<span class="math-over">${parseInline(arg)}</span>`;
            i = j + 2;
            continue;
          }
          if (cmd === "ACC") {
            out += `<span class="math-acc">${parseInline(arg)}</span>`;
            i = j + 2;
            continue;
          }
        }
      }
    }

    // Bold **...**
    if (s[i] === "*" && s[i + 1] === "*") {
      const end = s.indexOf("**", i + 2);
      if (end !== -1) {
        out += `<strong>${parseInline(s.slice(i + 2, end))}</strong>`;
        i = end + 2;
        continue;
      }
    }

    // Underline __...__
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

    // Escape plain character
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

// === Custom Math SVG Diagrams ===
function renderPlaceValue555(t) {
  return `
  <div class="diagram-wrap">
    <svg viewBox="0 0 650 185" width="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
      <!-- Number 555 box -->
      <rect x="20" y="14" width="108" height="44" rx="10" fill="${t.tintBg}" stroke="${t.primary}" stroke-width="2" />
      <text x="46" y="45" text-anchor="middle" fill="${t.primaryDark}" font-family="Anek Bangla, Hind Siliguri, sans-serif" font-size="30" font-weight="700">৫</text>
      <text x="74" y="45" text-anchor="middle" fill="${t.primaryDark}" font-family="Anek Bangla, Hind Siliguri, sans-serif" font-size="30" font-weight="700">৫</text>
      <text x="102" y="45" text-anchor="middle" fill="${t.primaryDark}" font-family="Anek Bangla, Hind Siliguri, sans-serif" font-size="30" font-weight="700">৫</text>

      <!-- Top explanation -->
      <text x="148" y="43" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="22" font-weight="600">এখানে প্রতিটি অঙ্কের স্বকীয় মান = <tspan font-family="Anek Bangla, sans-serif" font-weight="700" fill="${t.primary}">৫</tspan></text>

      <!-- Arrow 1 (rightmost 5) -->
      <path d="M102 58 L102 82 L205 82" fill="none" stroke="${t.green}" stroke-width="2.4" />
      <polygon points="212,82 201,76.5 201,87.5" fill="${t.green}" />
      <text x="220" y="89" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="21" font-weight="600">এই ক্ষেত্রে <tspan font-family="Anek Bangla, sans-serif" font-weight="700" fill="${t.primary}">৫</tspan> এর স্থানীয় মান <tspan font-family="Anek Bangla, sans-serif" font-weight="700" fill="${t.greenDark}">৫ × ১ = ৫</tspan> (একক)</text>

      <!-- Arrow 2 (middle 5) -->
      <path d="M74 58 L74 122 L175 122" fill="none" stroke="${t.primary}" stroke-width="2.4" />
      <polygon points="182,122 171,116.5 171,127.5" fill="${t.primary}" />
      <text x="190" y="129" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="21" font-weight="600">এই ক্ষেত্রে <tspan font-family="Anek Bangla, sans-serif" font-weight="700" fill="${t.primary}">৫</tspan> এর স্থানীয় মান <tspan font-family="Anek Bangla, sans-serif" font-weight="700" fill="${t.greenDark}">৫ × ১০ = ৫০</tspan> (দশক)</text>

      <!-- Arrow 3 (leftmost 5) -->
      <path d="M46 58 L46 162 L145 162" fill="none" stroke="${t.green}" stroke-width="2.4" />
      <polygon points="152,162 141,156.5 141,167.5" fill="${t.green}" />
      <text x="160" y="169" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="21" font-weight="600">এই ক্ষেত্রে <tspan font-family="Anek Bangla, sans-serif" font-weight="700" fill="${t.primary}">৫</tspan> এর স্থানীয় মান <tspan font-family="Anek Bangla, sans-serif" font-weight="700" fill="${t.greenDark}">৫ × ১০০ = ৫০০</tspan> (শতক)</text>
    </svg>
  </div>`;
}

function renderNumberTree(t) {
  return `
  <div class="diagram-wrap" style="padding:10px 6px 6px;">
    <svg viewBox="0 0 680 390" width="100%" style="display:block;" xmlns="http://www.w3.org/2000/svg">
      <!-- Level 0: সংখ্যা -->
      <rect x="275" y="8" width="130" height="44" rx="10" fill="${t.primary}" />
      <text x="340" y="38" text-anchor="middle" fill="#FFFFFF" font-family="Hind Siliguri, sans-serif" font-size="23" font-weight="700">সংখ্যা</text>

      <!-- Connectors L0 -> L1 -->
      <path d="M340 52 L340 70 M195 70 L565 70 M195 70 L195 88 M565 70 L565 88" fill="none" stroke="${t.primary}" stroke-width="2.3" />
      <polygon points="195,94 189,84 201,84" fill="${t.primary}" />
      <polygon points="565,94 559,84 571,84" fill="${t.primary}" />

      <!-- Level 1: বাস্তব / অবাস্তব -->
      <rect x="115" y="95" width="160" height="40" rx="9" fill="${t.tintStrong}" stroke="${t.primary}" stroke-width="2" />
      <text x="195" y="122" text-anchor="middle" fill="${t.primaryDark}" font-family="Hind Siliguri, sans-serif" font-size="19.5" font-weight="700">বাস্তব সংখ্যা</text>

      <rect x="485" y="95" width="160" height="40" rx="9" fill="${t.tintBg}" stroke="${t.primary}" stroke-width="1.8" stroke-dasharray="5,3" />
      <text x="565" y="122" text-anchor="middle" fill="${t.primaryDark}" font-family="Hind Siliguri, sans-serif" font-size="19" font-weight="700">অবাস্তব সংখ্যা</text>

      <!-- Connectors L1 -> L2 -->
      <path d="M195 135 L195 153 M120 153 L470 153 M120 153 L120 171 M470 153 L470 171" fill="none" stroke="${t.green}" stroke-width="2.2" />
      <polygon points="120,177 114,167 126,167" fill="${t.green}" />
      <polygon points="470,177 464,167 476,167" fill="${t.green}" />

      <!-- Level 2: মূলদ / অমূলদ -->
      <rect x="42" y="178" width="156" height="38" rx="8" fill="${t.greenTintStrong}" stroke="${t.green}" stroke-width="2" />
      <text x="120" y="204" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="19" font-weight="700">মূলদ সংখ্যা</text>

      <rect x="392" y="178" width="156" height="38" rx="8" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.8" />
      <text x="470" y="204" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="19" font-weight="700">অমূলদ সংখ্যা</text>

      <!-- অমূলদ -> অসীম অনাবৃত্ত -->
      <line x1="470" y1="216" x2="470" y2="236" stroke="${t.green}" stroke-width="2" />
      <polygon points="470,242 464,232 476,232" fill="${t.green}" />
      <rect x="405" y="243" width="130" height="34" rx="7" fill="#FFFFFF" stroke="${t.green}" stroke-width="1.5" />
      <text x="470" y="266" text-anchor="middle" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="15.5" font-weight="600">অসীম অনাবৃত্ত</text>

      <!-- Connectors মূলদ -> পূর্ণ / ভগ্নাংশ -->
      <path d="M120 216 L120 232 M78 232 L322 232 M78 232 L78 247 M322 232 L322 247" fill="none" stroke="${t.primary}" stroke-width="2" />
      <polygon points="78,253 72,243 84,243" fill="${t.primary}" />
      <polygon points="322,253 316,243 328,243" fill="${t.primary}" />

      <!-- পূর্ণ -->
      <rect x="36" y="254" width="84" height="34" rx="7" fill="${t.tintStrong}" stroke="${t.primary}" stroke-width="1.8" />
      <text x="78" y="277" text-anchor="middle" fill="${t.primaryDark}" font-family="Hind Siliguri, sans-serif" font-size="17.5" font-weight="700">পূর্ণ</text>

      <!-- ভগ্নাংশ -->
      <rect x="272" y="254" width="100" height="34" rx="7" fill="${t.tintStrong}" stroke="${t.primary}" stroke-width="1.8" />
      <text x="322" y="277" text-anchor="middle" fill="${t.primaryDark}" font-family="Hind Siliguri, sans-serif" font-size="17.5" font-weight="700">ভগ্নাংশ</text>

      <!-- পূর্ণ -> ধনাত্মক / শূন্য / ঋণাত্মক -->
      <path d="M78 288 L78 300 M38 300 L175 300 M38 300 L38 310 M108 300 L108 310 M175 300 L175 310" fill="none" stroke="${t.primary}" stroke-width="1.6" />
      <rect x="8" y="311" width="60" height="28" rx="6" fill="#FFFFFF" stroke="${t.primary}" stroke-width="1.4" />
      <text x="38" y="330" text-anchor="middle" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="13.5" font-weight="600">ধনাত্মক</text>
      <rect x="76" y="311" width="62" height="28" rx="6" fill="#FFFFFF" stroke="${t.primary}" stroke-width="1.4" />
      <text x="107" y="330" text-anchor="middle" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="13.5" font-weight="600">শূন্য</text>
      <rect x="145" y="311" width="62" height="28" rx="6" fill="#FFFFFF" stroke="${t.primary}" stroke-width="1.4" />
      <text x="176" y="330" text-anchor="middle" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="13.5" font-weight="600">ঋণাত্মক</text>

      <!-- ধনাত্মক -> মৌলিক / এক / যৌগিক -->
      <path d="M38 339 L38 349 M18 349 L146 349 M18 349 L18 358 M78 349 L78 358 M146 349 L146 358" fill="none" stroke="${t.green}" stroke-width="1.5" />
      <rect x="2" y="359" width="52" height="26" rx="5" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.3" />
      <text x="28" y="376" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="12.5" font-weight="700">মৌলিক</text>
      <rect x="60" y="359" width="38" height="26" rx="5" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.3" />
      <text x="79" y="376" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="12.5" font-weight="700">এক</text>
      <rect x="104" y="359" width="58" height="26" rx="5" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.3" />
      <text x="133" y="376" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="12.5" font-weight="700">যৌগিক</text>

      <!-- ভগ্নাংশ -> সাধারণ / দশমিক -->
      <path d="M322 288 L322 300 M265 300 L565 300 M265 300 L265 310 M565 300 L565 310" fill="none" stroke="${t.primary}" stroke-width="1.6" />
      <rect x="225" y="311" width="80" height="28" rx="6" fill="#FFFFFF" stroke="${t.primary}" stroke-width="1.4" />
      <text x="265" y="330" text-anchor="middle" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="14" font-weight="600">সাধারণ</text>
      <rect x="520" y="311" width="90" height="28" rx="6" fill="#FFFFFF" stroke="${t.primary}" stroke-width="1.4" />
      <text x="565" y="330" text-anchor="middle" fill="#0F172A" font-family="Hind Siliguri, sans-serif" font-size="14" font-weight="600">দশমিক</text>

      <!-- সাধারণ -> প্রকৃত / অপ্রকৃত ⇄ মিশ্র -->
      <path d="M265 339 L265 349 M225 349 L325 349 M225 349 L225 358 M325 349 L325 358" fill="none" stroke="${t.green}" stroke-width="1.5" />
      <rect x="193" y="359" width="64" height="26" rx="5" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.3" />
      <text x="225" y="376" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="13" font-weight="700">প্রকৃত</text>
      <rect x="275" y="359" width="76" height="26" rx="5" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.3" />
      <text x="313" y="376" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="13" font-weight="700">অপ্রকৃত</text>
      <text x="366" y="377" text-anchor="middle" fill="${t.primary}" font-family="Poppins, sans-serif" font-size="17" font-weight="700">⇄</text>
      <rect x="381" y="359" width="60" height="26" rx="5" fill="${t.tintBg}" stroke="${t.primary}" stroke-width="1.3" />
      <text x="411" y="376" text-anchor="middle" fill="${t.primaryDark}" font-family="Hind Siliguri, sans-serif" font-size="13" font-weight="700">মিশ্র</text>

      <!-- দশমিক -> সসীম / অসীম আবৃত্ত -->
      <path d="M565 339 L565 349 M510 349 L620 349 M510 349 L510 358 M620 349 L620 358" fill="none" stroke="${t.green}" stroke-width="1.5" />
      <rect x="476" y="359" width="68" height="26" rx="5" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.3" />
      <text x="510" y="376" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="13" font-weight="700">সসীম</text>
      <rect x="556" y="359" width="118" height="26" rx="5" fill="${t.greenTint}" stroke="${t.green}" stroke-width="1.3" />
      <text x="615" y="376" text-anchor="middle" fill="${t.greenDark}" font-family="Hind Siliguri, sans-serif" font-size="13" font-weight="700">অসীম আবৃত্ত</text>
    </svg>
  </div>`;
}

function renderFactorLadder(t, numLabel, steps, finalLine1, finalLine2) {
  const rowH = 30;
  const startX = 28;
  const startY = 12;
  let svgInner = "";
  steps.forEach(([div, val], idx) => {
    const x = startX + idx * 24;
    const y = startY + idx * rowH;
    svgInner += `<text x="${x}" y="${y + 21}" text-anchor="middle" fill="${t.primary}" font-family="Anek Bangla, sans-serif" font-size="22" font-weight="700">${div}</text>`;
    svgInner += `<path d="M${x + 14} ${y + 2} L${x + 14} ${y + 27} L${x + 68} ${y + 27}" fill="none" stroke="${t.green}" stroke-width="2.1" />`;
    svgInner += `<text x="${x + 41}" y="${y + 21}" text-anchor="middle" fill="#0F172A" font-family="Anek Bangla, sans-serif" font-size="21" font-weight="700">${val}</text>`;
  });
  const lastX = startX + (steps.length - 1) * 24 + 41;
  const lastY = startY + steps.length * rowH + 18;
  svgInner += `<text x="${lastX}" y="${lastY}" text-anchor="middle" fill="${t.primary}" font-family="Anek Bangla, sans-serif" font-size="22" font-weight="700">${numLabel}</text>`;
  const svgH = lastY + 12;

  return `
  <div class="ladder-card">
    <svg viewBox="0 0 210 ${svgH}" width="210" style="display:block;flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">${svgInner}</svg>
    <div class="ladder-info">
      <div class="ladder-eq">${fmt(finalLine1)}</div>
      <div class="ladder-res">${fmt(finalLine2)}</div>
    </div>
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
  if (b.type === "kv") {
    return `<div class="kv-box">${b.rows
      .map(([k, v]) => `<div class="kv-row"><span class="kv-k">${fmt(k)}</span> = <span class="kv-v">${fmt(v)}</span></div>`)
      .join("")}</div>`;
  }
  if (b.type === "formulaBox") {
    const lines = b.lines.map((ln) => `<div class="fb-line">${fmt(ln)}</div>`).join("");
    const note = b.note ? `<div class="fb-note">${fmt(b.note)}</div>` : "";
    return `<div class="formula-box">${lines}${note}</div>`;
  }
  if (b.type === "example") {
    const badge = b.num === "উদাহরণ" ? "উদাহরণ:" : `উদাহরণ ${fmt(b.num)}:`;
    const solLines = b.lines.map((ln) => `<div class="ex-line">${fmt(ln)}</div>`).join("");
    return `<div class="example-box">
      <div class="ex-q"><span class="ex-badge">${badge}</span> ${fmt(b.q)}</div>
      <div class="ex-sol">
        <div class="ex-sol-lbl">সমাধান:</div>
        ${solLines}
      </div>
    </div>`;
  }
  if (b.type === "placeValue555") {
    return renderPlaceValue555(t);
  }
  if (b.type === "numberTree") {
    return renderNumberTree(t);
  }
  if (b.type === "factorLadder72") {
    return renderFactorLadder(
      t,
      "৩",
      [
        ["২", "৭২"],
        ["২", "৩৬"],
        ["২", "১৮"],
        ["৩", "৯"],
      ],
      "৭২ = ২[[SUP:৩]] × ৩[[SUP:২]]",
      "∴ ৭২ এর ভাজক সংখ্যা = (৩ + ১) × (২ + ১) = **১২টি**।"
    );
  }
  if (b.type === "factorLadder81") {
    return renderFactorLadder(
      t,
      "৩",
      [
        ["৩", "৮১"],
        ["৩", "২৭"],
        ["৩", "৯"],
      ],
      "৮১ = ৩[[SUP:৪]]",
      "সুতরাং ৮১ এর ভাজক সংখ্যা = (৪ + ১) = **৫টি**।"
    );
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
    const thead = b.hideHead
      ? ""
      : `<thead><tr>${b.headers.map((h) => `<th${b.centerAll ? ' style="text-align:center;"' : ""}>${fmt(h)}</th>`).join("")}</tr></thead>`;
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
    const noSplitCls = b.rows.length <= 4 ? " tbl-nosplit" : "";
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

// Red-dominant + Green-accent Cover Page for গাণিতিক যুক্তি
function renderCoverPage(doc) {
  const topicHtml = doc.coverItems
    ? `<ul class="cover-topic-list">${doc.coverItems
        .map((it) => `<li><span class="ct-bullet">✓</span><span>${fmt(it)}</span></li>`)
        .join("")}</ul>`
    : `<div class="cover-topic-title">${fmt(doc.title)}</div>`;
  return `
  <section class="page cover-page">
    <div class="frame cover-frame">
      <div class="cover-hero-band">
        <!-- Subtle decorative red/green geometric math accents -->
        <div class="hero-accent-strip"></div>
        <div class="cover-top-pill">${fmt(doc.coverTopPill)}</div>
        <div class="cover-logo-ring">${renderLogoSvg(156)}</div>
        <div class="cover-lec-pill">লেকচার – ${fmt(doc.lectureNum)}</div>
        <div class="cover-subject">${fmt(doc.subject)}</div>
        <div class="cover-sub-tag">BCS • Bank • PSC • Primary Job Preparation</div>
      </div>

      <div class="cover-lower">
        <div class="cover-topic-box">
          <div class="cover-topic-label">আলোচ্য বিষয়</div>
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

// Simplified BIG-TEXT Page 4 App Install Ad (Red dominant + Green accent)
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
  .jm-sub { font-size: 0.65em; line-height: 0; vertical-align: sub; font-weight: 700; }
  .jm-ul { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 3px; font-weight: 700; }

  /* Math Typography — inline-table fractions & crisp radicals for reliable PDF printing */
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
  .mf-num {
    border-bottom: 1.7px solid currentColor;
    padding: 0 5px 2px;
  }
  .mf-den {
    padding: 2px 5px 0;
  }
  .math-rad {
    display: inline-block;
    white-space: nowrap;
    vertical-align: middle;
    margin: 0 1px;
  }
  .mr-idx {
    display: inline-block;
    font-family: "Anek Bangla", sans-serif;
    font-size: 0.56em;
    line-height: 1;
    position: relative;
    top: -0.62em;
    margin-right: -3px;
    font-weight: 700;
  }
  .mr-sign {
    font-family: "Poppins", sans-serif;
    font-size: 1.05em;
    line-height: 1;
    font-weight: 600;
  }
  .mr-body {
    display: inline;
    border-top: 1.7px solid currentColor;
    padding: 1px 3px 0 2px;
    line-height: 1.15;
  }
  .math-arr {
    font-family: "Poppins", sans-serif;
    font-weight: 700;
    color: ${t.greenDark};
    padding: 0 4px;
    font-size: 1.05em;
  }
  .math-dot {
    position: relative;
    display: inline-block;
  }
  .math-dot::before {
    content: "•";
    position: absolute;
    top: -0.52em;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.68em;
    line-height: 1;
    font-weight: 700;
  }
  .math-over {
    border-top: 2px solid currentColor;
    padding: 1px 3px 0;
    display: inline-block;
    line-height: 1.05;
  }
  .math-acc {
    color: ${t.greenDark};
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
    border: 1.8px solid ${t.green};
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
    background: linear-gradient(90deg, ${t.primaryDark} 0%, ${t.primary} 76%, ${t.green} 100%);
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

  /* Cover Page — Red Dominant + Emerald Green Accent */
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
    border-bottom: 6px solid ${t.greenLight};
    position: relative;
    flex-shrink: 0;
  }
  .hero-accent-strip {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 7px;
    background: linear-gradient(90deg, ${t.green} 0%, ${t.greenBright} 50%, ${t.green} 100%);
  }
  .cover-top-pill {
    border: 1.8px solid ${t.greenBorder};
    background: ${t.green};
    color: #FFFFFF;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: 0.2px;
    padding: 6.5px 26px;
    border-radius: 999px;
    margin-bottom: 18px;
    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.20);
  }
  .cover-logo-ring {
    width: 170px;
    height: 170px;
    border-radius: 50%;
    border: 5px solid #ffffff;
    outline: 3.5px solid ${t.greenBright};
    display: flex;
    align-items: center;
    justify-content: center;
    background: #ffffff;
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.30);
    margin-bottom: 20px;
  }
  .cover-lec-pill {
    background: #FFFFFF;
    color: ${t.primaryDark};
    border: 2.5px solid ${t.greenBright};
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 32px;
    font-weight: 700;
    padding: 7px 48px 8px;
    border-radius: 999px;
    margin-bottom: 16px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.22);
  }
  .cover-subject {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 48px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.16;
    letter-spacing: -0.2px;
    text-shadow: 0 3px 12px rgba(0,0,0,0.22);
  }
  .cover-sub-tag {
    margin-top: 8px;
    font-family: "Poppins", sans-serif;
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: 1.4px;
    color: #D1FAE5;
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
    background: linear-gradient(180deg, ${t.tintBg} 0%, #FFFFFF 60%, ${t.greenTint} 100%);
  }
  .cover-topic-box {
    width: 100%;
    border: 2.4px solid ${t.primary};
    border-top: 6px solid ${t.green};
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
    line-height: 1.2;
  }
  .cover-topic-rule {
    width: 100px;
    height: 4px;
    border-radius: 99px;
    background: linear-gradient(90deg, ${t.primary} 0%, ${t.greenLight} 100%);
    margin: 12px auto 12px;
  }
  .cover-topic-list {
    list-style: none;
    display: inline-block;
    text-align: left;
  }
  .cover-topic-list li {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 19.5px;
    font-weight: 600;
    color: #1E293B;
    line-height: 1.56;
  }
  .ct-bullet {
    color: #FFFFFF;
    background: ${t.green};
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
    color: ${t.greenDark};
    border-bottom: 2.5px solid ${t.primary};
    padding-bottom: 2px;
    margin-bottom: 5px;
  }
  .cover-ed-team {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 30px;
    font-weight: 700;
    color: #0F172A;
  }
  .cover-footer { border-radius: 0; font-size: 15px; padding: 9px 12px 10px; }

  /* Simple BIG-TEXT Page 4 Promo Page */
  .promo-frame {
    border: 3px solid ${t.primary};
    background: linear-gradient(180deg, ${t.tintBg} 0%, #FFFFFF 52%, ${t.greenTint} 100%);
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
    background: ${t.greenTintStrong};
    color: ${t.greenDark};
    border: 2px solid ${t.green};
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
    outline: 4px solid ${t.greenLight};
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
    color: ${t.greenDark};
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
    color: ${t.greenDark};
    font-family: "Poppins", sans-serif;
    font-size: 32px;
    font-weight: 700;
    padding: 4px 22px;
    border-radius: 10px;
  }

  /* Content Pages — matching বাংলাদেশ বিষয়াবলী sizing & density */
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
    background: linear-gradient(90deg, ${t.primaryDark} 0%, ${t.primary} 78%, ${t.green} 100%);
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 27px;
    font-weight: 700;
    text-align: center;
    padding: 7.5px 14px 8.5px;
    border-radius: 9px;
    margin: 9px 0 9px;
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
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 22px;
    font-weight: 700;
    padding: 5.5px 14px 6.5px;
    border-radius: 8px;
    border-left: 5px solid ${t.greenBright};
    margin: 8px 0 6px;
    line-height: 1.28;
    flex-shrink: 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .subhead-check {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    background: ${t.green};
    border-radius: 4px;
    font-size: 13px;
    line-height: 1;
    margin-top: 3px;
    flex-shrink: 0;
  }

  .inline-label {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    font-weight: 700;
    color: ${t.textDark};
    text-decoration: underline;
    text-decoration-color: ${t.green};
    text-decoration-thickness: 2.2px;
    text-underline-offset: 4px;
    margin: 6px 0 4px;
  }

  .body-para {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    line-height: 1.46;
    color: #0F172A;
    margin-bottom: 7px;
    text-align: left;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .body-para strong { color: ${t.textDark}; font-weight: 700; }

  .callout-box {
    border-left: 4.5px solid ${t.green};
    background: ${t.greenTint};
    padding: 9px 14px;
    margin: 6px 0 8px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 22px;
    line-height: 1.46;
    color: #0F172A;
    border-radius: 0 8px 8px 0;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .callout-box strong { color: ${t.textDark}; }

  .note-box {
    border: 1.8px solid ${t.green};
    border-left: 6px solid ${t.primary};
    background: ${t.tintAlt};
    border-radius: 8px;
    padding: 9px 14px;
    margin: 7px 0 9px;
  }
  .nb-title {
    display: inline-block;
    background: ${t.green};
    color: #FFFFFF;
    font-family: "Hind Siliguri", sans-serif;
    font-size: 18px;
    font-weight: 700;
    padding: 1px 12px 2px;
    border-radius: 5px;
    margin-bottom: 6px;
  }

  .kv-box {
    border: 1.6px solid ${t.borderSoft};
    border-left: 5px solid ${t.primary};
    background: ${t.tintAlt};
    border-radius: 8px;
    padding: 9px 15px;
    margin: 4px 0 8px;
  }
  .kv-row {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23px;
    line-height: 1.46;
    color: #0F172A;
    margin-bottom: 4px;
  }
  .kv-row:last-child { margin-bottom: 0; }
  .kv-k { font-weight: 700; color: ${t.textDark}; }

  .formula-box {
    border: 1.8px solid ${t.primary};
    border-left: 5.5px solid ${t.green};
    background: linear-gradient(90deg, ${t.tintBg} 0%, #FFFFFF 100%);
    border-radius: 9px;
    padding: 9px 15px;
    margin: 5px 0 8px;
    text-align: center;
  }
  .fb-line {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.72;
    padding: 2px 0;
  }
  .fb-note {
    margin-top: 4px;
    font-size: 19px;
    font-weight: 600;
    color: ${t.greenDark};
    line-height: 1.38;
  }

  .example-box {
    border: 1.6px solid ${t.borderSoft};
    border-top: 4px solid ${t.primary};
    background: #FFFFFF;
    border-radius: 9px;
    padding: 7px 13px 8px;
    margin: 4.5px 0 6.5px;
    box-shadow: 0 2px 8px rgba(185, 28, 28, 0.06);
  }
  .ex-q {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 21.5px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.38;
    margin-bottom: 4.5px;
  }
  .ex-badge {
    display: inline-block;
    background: ${t.primary};
    color: #FFFFFF;
    font-size: 17.5px;
    font-weight: 700;
    padding: 1px 10px 2px;
    border-radius: 6px;
    margin-right: 5px;
    vertical-align: middle;
  }
  .ex-sol {
    background: ${t.tintAlt};
    border-left: 3.5px solid ${t.green};
    border-radius: 0 7px 7px 0;
    padding: 5px 11px 5.5px;
  }
  .ex-sol-lbl {
    font-size: 18px;
    font-weight: 700;
    color: ${t.greenDark};
    text-decoration: underline;
    text-underline-offset: 3px;
    margin-bottom: 2px;
  }
  .ex-line {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 21px;
    line-height: 1.54;
    color: #0F172A;
    padding: 1px 0;
  }
  .ex-line strong { color: ${t.primaryDark}; }

  .diagram-wrap {
    margin: 6px 0 8px;
    padding: 8px 10px;
    border: 1.6px solid ${t.borderSoft};
    border-radius: 11px;
    background: #FFFFFF;
  }
  .ladder-card {
    display: flex;
    align-items: center;
    gap: 16px;
    border: 1.6px solid ${t.borderSoft};
    border-left: 5px solid ${t.green};
    border-radius: 10px;
    background: ${t.tintAlt};
    padding: 8px 16px;
    margin: 5px 0 8px;
  }
  .ladder-info { flex: 1; }
  .ladder-eq {
    font-size: 25px;
    font-weight: 700;
    color: ${t.primaryDark};
    margin-bottom: 6px;
  }
  .ladder-res {
    font-size: 22.5px;
    font-weight: 600;
    color: #0F172A;
    line-height: 1.45;
  }
  .ladder-res strong { color: ${t.greenDark}; }

  .bullet-list, .check-list { list-style: none; margin: 3px 0 6px; }
  .bullet-list li, .check-list li {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 23.5px;
    line-height: 1.48;
    color: #0F172A;
    margin-bottom: 6.5px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .bullet-list li > *:last-child, .check-list li > *:last-child { min-width: 0; flex: 1; }
  .bullet-list strong, .check-list strong { color: ${t.textDark}; }
  .b-arrow {
    color: ${t.primary};
    font-weight: 700;
    flex-shrink: 0;
    font-size: 20px;
    line-height: 1.66;
  }
  .chk-icon {
    color: #FFFFFF;
    background: ${t.green};
    font-weight: 700;
    flex-shrink: 0;
    width: 21px;
    height: 21px;
    border-radius: 5px;
    font-size: 13px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    margin-top: 7px;
  }

  /* Data Tables */
  .tbl-wrap {
    width: 100%;
    border: 1.8px solid ${t.primary};
    border-radius: 8px;
    overflow: hidden;
    margin: 5px 0 8px;
  }
  .data-tbl {
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 20.5px;
  }
  .data-tbl thead tr {
    background: ${t.tintStrong};
    border-bottom: 1.8px solid ${t.primary};
  }
  .data-tbl th {
    color: ${t.primaryDark};
    font-weight: 700;
    font-size: 21px;
    text-align: left;
    padding: 6.5px 9px;
    border-right: 1px solid ${t.borderSoft};
    line-height: 1.28;
  }
  .data-tbl th:last-child, .data-tbl td:last-child { border-right: none; }
  .data-tbl td {
    padding: 6px 9px;
    color: #0F172A;
    border-top: 1px solid ${t.borderLine};
    border-right: 1px solid ${t.borderLine};
    line-height: 1.38;
    vertical-align: top;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .data-tbl tbody tr:nth-child(even) { background: ${t.tintAlt}; }
  .data-tbl td.td-first { font-weight: 700; color: ${t.primaryDark}; text-align: center; vertical-align: middle; }
  .data-tbl td.td-center { text-align: center; vertical-align: middle; font-weight: 600; }

  /* MCQs */
  .mcq-item {
    border-bottom: 1.3px solid ${t.borderSoft};
    padding: 4.5px 0 5.5px;
    width: 100%;
  }
  .mcq-q {
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 22px;
    font-weight: 700;
    color: #0F172A;
    line-height: 1.34;
    margin-bottom: 3px;
    overflow-wrap: break-word;
    word-break: break-word;
  }
  .mcq-num { color: ${t.primary}; font-weight: 700; margin-right: 4px; }
  .mcq-src { font-size: 16px; font-weight: 600; color: ${t.greenDark}; }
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
    font-size: 21px;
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
    border-left: 3.5px solid ${t.greenBright};
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 18px;
    font-weight: 700;
    padding: 4px 11px 5px;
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
    background: linear-gradient(90deg, ${t.primaryDark} 0%, ${t.primary} 70%, ${t.green} 100%);
    color: #ffffff;
    font-family: "Poppins", "Hind Siliguri", sans-serif;
    font-size: 26px;
    font-weight: 700;
    padding: 8px 56px 10px;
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

        // Split table row-by-row (keep compact tables with <=4 rows intact)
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
          el.style.padding = "2.5px 0 3.5px";
          const q = el.querySelector(".mcq-q");
          if (q) q.style.marginBottom = "1.5px";
        });
        if (isOverflow(lastBody)) {
          lastBody.removeChild(endWrap);
          nextPage();
          getBody(curSec).appendChild(endWrap);
        }
      }

      // Compute fill stats & gently spread pure-MCQ pages or well-filled example pages
      let totalFill = 0;
      const fills = [];
      const overflows = [];
      for (let idx = 0; idx < contentSecs.length; idx++) {
        const sec = contentSecs[idx];
        const body = getBody(sec);
        const kids = Array.from(body.children);
        const mcqCount = kids.filter((k) => k.classList.contains("mcq-item")).length;
        const exCount = kids.filter((k) => k.classList.contains("example-box")).length;
        if (kids.length >= 4 && mcqCount === kids.length) {
          const contentH = kids.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
          if (contentH > body.clientHeight * 0.62 && contentH <= body.clientHeight) {
            body.classList.add("mcq-spread");
          }
        } else if (kids.length >= 3 && exCount + mcqCount === kids.length) {
          const contentH = kids.reduce((sum, el) => sum + el.getBoundingClientRect().height, 0);
          if (contentH > body.clientHeight * 0.72 && contentH <= body.clientHeight) {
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

      // Assemble final page order: Cover -> Content 1..3 -> Simple Big Promo (পৃষ্ঠা নম্বর: ৪) -> Content 4..N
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

  // Also capture key preview PNGs for visual verification
  const shotDir = path.join("/tmp/jm_math_shots", id);
  fs.mkdirSync(shotDir, { recursive: true });
  await page.setViewportSize({ width: 794, height: 1123 });
  const pageEls = page.locator(".page");
  const total = await pageEls.count();
  const pick = Array.from(new Set([0, 1, 2, 4, 5, 6, Math.floor(total / 2), total - 1])).filter((i) => i >= 0 && i < total);
  for (const idx of pick) {
    await pageEls.nth(idx).scrollIntoViewIfNeeded();
    await pageEls.nth(idx).screenshot({ path: path.join(shotDir, `p${String(idx + 1).padStart(2, "0")}.png`) });
  }

  await page.close();

  execSync(
    `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook -dNOPAUSE -dQUIET -dBATCH -dDetectDuplicateImages=true -dCompressStreams=true -dCompressFonts=true -dSubsetFonts=true -dEmbedAllFonts=true -dDownsampleColorImages=true -dColorImageDownsampleType=/Bicubic -dColorImageResolution=110 -dAutoFilterColorImages=false -dColorImageFilter=/DCTEncode -dJPEGQ=62 -sOutputFile="${finalPdf}" "${rawPdf}"`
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
  const ids = args.length ? args : ["M1", "M2"];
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
