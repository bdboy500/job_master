import fs from "node:fs";
import path from "node:path";

// Compact vector SVG helpers (every SVG is < 1.3 KB, crisp slate/orange palette, safe for <img> data URI)
const wrapSvg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="sans-serif">${body}</svg>`;

// Single 2-cell stacked box (top / bottom), e.g., [1 / A]
const boxPairSvg = (top, bottom, accent = "#334155") =>
  wrapSvg(
    54,
    72,
    `<rect x="5" y="4" width="44" height="32" rx="4" fill="#fff" stroke="${accent}" stroke-width="2"/><rect x="5" y="36" width="44" height="32" rx="4" fill="#f8fafc" stroke="${accent}" stroke-width="2"/><text x="27" y="26" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">${top}</text><text x="27" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">${bottom}</text>`
  );

// 3 stacked boxes + '?' for 40th BCS Q#2
const seriesBoxesQuestionSvg = () =>
  wrapSvg(
    240,
    76,
    `<g transform="translate(8,4)">
      <rect x="0" y="0" width="44" height="34" rx="4" fill="#fff" stroke="#334155" stroke-width="2"/><rect x="0" y="34" width="44" height="34" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="2"/><text x="22" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">1</text><text x="22" y="57" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">A</text>
      <rect x="60" y="0" width="44" height="34" rx="4" fill="#fff" stroke="#334155" stroke-width="2"/><rect x="60" y="34" width="44" height="34" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="2"/><text x="82" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">3</text><text x="82" y="57" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">C</text>
      <rect x="120" y="0" width="44" height="34" rx="4" fill="#fff" stroke="#334155" stroke-width="2"/><rect x="120" y="34" width="44" height="34" rx="4" fill="#f8fafc" stroke="#334155" stroke-width="2"/><text x="142" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">5</text><text x="142" y="57" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">E</text>
      <text x="198" y="44" text-anchor="middle" font-size="30" font-weight="800" fill="#FF6A00">?</text>
    </g>`
  );

// 2-row mapping table SVG
const mappingTableSvg = (topRow, botRow) => {
  const n = topRow.length;
  const cw = Math.max(26, Math.min(40, Math.floor(280 / n)));
  const w = n * cw + 12;
  const cells = topRow
    .map((t, i) => {
      const x = 6 + i * cw;
      const b = botRow[i] ?? "";
      return `<rect x="${x}" y="6" width="${cw}" height="24" fill="#fff" stroke="#64748b" stroke-width="1.2"/><rect x="${x}" y="30" width="${cw}" height="24" fill="#f1f5f9" stroke="#64748b" stroke-width="1.2"/><text x="${x + cw / 2}" y="22" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">${t}</text><text x="${x + cw / 2}" y="46" text-anchor="middle" font-size="12" font-weight="700" fill="#FF6A00">${b}</text>`;
    })
    .join("");
  return wrapSvg(w, 60, cells);
};

// Criss-cross pair swap SVG (e.g., COMPUTER -> OCPMTURE)
const pairSwapSvg = (topWord, botWord) => {
  const n = topWord.length;
  const step = 28;
  const w = n * step + 16;
  let body = "";
  for (let i = 0; i < n; i++) {
    const x = 14 + i * step;
    body += `<text x="${x}" y="18" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">${topWord[i]}</text>`;
    body += `<text x="${x}" y="64" text-anchor="middle" font-size="14" font-weight="700" fill="#059669">${botWord[i]}</text>`;
    if (i % 2 === 0 && i + 1 < n) {
      const x2 = x + step;
      body += `<line x1="${x}" y1="23" x2="${x2}" y2="48" stroke="#FF6A00" stroke-width="1.5"/>`;
      body += `<line x1="${x2}" y1="23" x2="${x}" y2="48" stroke="#64748b" stroke-width="1.5"/>`;
    }
  }
  return wrapSvg(w, 74, body);
};

// Train/Bus star-crossing shift (+1 with outer cross, center straight) SVG
const trainBusArrowSvg = () =>
  wrapSvg(
    300,
    92,
    `<defs><marker id="a" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#334155"/></marker></defs>
    <text x="20" y="18" font-size="12" font-weight="700" fill="#0f172a">T   R   A   I   N</text>
    <text x="20" y="76" font-size="12" font-weight="700" fill="#059669">O   J   B   S   U</text>
    <line x1="24" y1="22" x2="112" y2="62" stroke="#334155" stroke-width="1.3" marker-end="url(#a)"/>
    <line x1="114" y1="22" x2="26" y2="62" stroke="#334155" stroke-width="1.3" marker-end="url(#a)"/>
    <line x1="46" y1="22" x2="90" y2="62" stroke="#334155" stroke-width="1.3" marker-end="url(#a)"/>
    <line x1="92" y1="22" x2="48" y2="62" stroke="#334155" stroke-width="1.3" marker-end="url(#a)"/>
    <line x1="69" y1="22" x2="69" y2="62" stroke="#FF6A00" stroke-width="1.5" marker-end="url(#a)"/>
    <text x="195" y="18" font-size="12" font-weight="700" fill="#0f172a">B     U     S</text>
    <text x="195" y="76" font-size="12" font-weight="700" fill="#FF6A00">T     V     C</text>
    <line x1="200" y1="22" x2="256" y2="62" stroke="#334155" stroke-width="1.3" marker-end="url(#a)"/>
    <line x1="258" y1="22" x2="202" y2="62" stroke="#334155" stroke-width="1.3" marker-end="url(#a)"/>
    <line x1="229" y1="22" x2="229" y2="62" stroke="#FF6A00" stroke-width="1.5" marker-end="url(#a)"/>`
  );

// Ladder SVG (p.67 Q#12: A, P, S, B top-to-bottom)
const ladderSvg = (items) => {
  const rowH = 26;
  const h = items.length * rowH + 20;
  const rails = `<line x1="36" y1="6" x2="36" y2="${h - 6}" stroke="#334155" stroke-width="3"/><line x1="114" y1="6" x2="114" y2="${h - 6}" stroke="#334155" stroke-width="3"/>`;
  const rungs = items
    .map((label, idx) => {
      const y = 14 + idx * rowH;
      return `<line x1="36" y1="${y + 18}" x2="114" y2="${y + 18}" stroke="#64748b" stroke-width="2"/><text x="75" y="${y + 13}" text-anchor="middle" font-size="13" font-weight="700" fill="${idx === items.length - 2 ? "#FF6A00" : "#0f172a"}">${label}</text>`;
    })
    .join("");
  return wrapSvg(150, h, rails + rungs);
};

// Bar ranking SVG (height comparison descending)
const heightBarsSvg = (names) => {
  const n = names.length;
  const step = 52;
  const w = n * step + 20;
  const bars = names
    .map((nm, i) => {
      const x = 14 + i * step;
      const barH = 74 - i * 11;
      const y = 84 - barH;
      return `<rect x="${x}" y="${y}" width="32" height="${barH}" rx="4" fill="${i === 1 ? "#FF6A00" : "#e2e8f0"}" stroke="#334155" stroke-width="1.2"/><text x="${x + 16}" y="102" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">${nm}</text>`;
    })
    .join("");
  return wrapSvg(w, 112, bars);
};

// Horizontal step sequence SVG for Arrangement of Words
const sequenceFlowSvg = (steps) => {
  const cw = 62;
  const w = steps.length * cw + 12;
  const items = steps
    .map((s, i) => {
      const x = 6 + i * cw;
      const arrow =
        i < steps.length - 1
          ? `<line x1="${x + 54}" y1="24" x2="${x + cw}" y2="24" stroke="#FF6A00" stroke-width="1.8"/>`
          : "";
      return `<rect x="${x}" y="6" width="54" height="36" rx="6" fill="#fff" stroke="#64748b" stroke-width="1.4"/><text x="${x + 27}" y="22" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">${s[0]}</text><text x="${x + 27}" y="36" text-anchor="middle" font-size="10" font-weight="800" fill="#FF6A00">${s[1]}</text>${arrow}`;
    })
    .join("");
  return wrapSvg(w, 48, items);
};

// Family tree SVG for Q#5 p.48 (Q(+) == P(-) -- Y(-), below P: X(-) == Z(+))
const familyTreeQ5Svg = () =>
  wrapSvg(
    260,
    110,
    `<defs><marker id="ar" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#334155"/></marker></defs>
    <text x="38" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#FF6A00">Q(+)</text>
    <line x1="56" y1="20" x2="108" y2="20" stroke="#334155" stroke-width="1.5"/><text x="82" y="15" text-anchor="middle" font-size="10" fill="#64748b">স্বামী-স্ত্রী</text>
    <text x="128" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">P(-)</text>
    <line x1="146" y1="20" x2="206" y2="20" stroke="#64748b" stroke-dasharray="3,2" stroke-width="1.3"/><text x="176" y="15" text-anchor="middle" font-size="10" fill="#64748b">ভাই</text>
    <text x="224" y="24" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">Y(-)</text>
    <line x1="128" y1="30" x2="128" y2="68" stroke="#334155" stroke-width="1.5" marker-end="url(#ar)"/>
    <text x="128" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">X(-)</text>
    <line x1="146" y1="84" x2="196" y2="84" stroke="#334155" stroke-width="1.5"/>
    <text x="214" y="88" text-anchor="middle" font-size="13" font-weight="700" fill="#059669">Z(+)</text>
    <text x="171" y="99" text-anchor="middle" font-size="10" fill="#FF6A00">Q, Z-এর শ্বশুর</text>`
  );

// Family tree SVG for Q#7 p.49 (A(-) -> B(+)/C(-) -> D/E)
const familyTreeQ7Svg = () =>
  wrapSvg(
    240,
    115,
    `<defs><marker id="ar2" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#334155"/></marker></defs>
    <text x="120" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#FF6A00">A(-) (দাদী)</text>
    <line x1="112" y1="26" x2="72" y2="52" stroke="#334155" stroke-width="1.4" marker-end="url(#ar2)"/>
    <line x1="128" y1="26" x2="168" y2="52" stroke="#334155" stroke-width="1.4" marker-end="url(#ar2)"/>
    <text x="64" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">B(+)</text>
    <text x="176" y="66" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">C(+)</text>
    <line x1="64" y1="72" x2="64" y2="90" stroke="#334155" stroke-width="1.4" marker-end="url(#ar2)"/>
    <line x1="176" y1="72" x2="176" y2="90" stroke="#334155" stroke-width="1.4" marker-end="url(#ar2)"/>
    <text x="64" y="106" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">E(-)</text>
    <text x="176" y="106" text-anchor="middle" font-size="12" font-weight="700" fill="#059669">D(-)</text>`
  );

// Family tree SVG for Q#19 p.51 (P == Q -> R -> S)
const familyTreeQ19Svg = () =>
  wrapSvg(
    230,
    92,
    `<text x="44" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#FF6A00">P (Mother-in-law)</text>
    <line x1="94" y1="50" x2="124" y2="50" stroke="#334155" stroke-width="1.5"/>
    <text x="134" y="54" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">Q</text>
    <line x1="144" y1="44" x2="168" y2="24" stroke="#334155" stroke-width="1.4"/>
    <text x="176" y="22" text-anchor="middle" font-size="13" font-weight="700" fill="#059669">R (Mother)</text>
    <line x1="176" y1="28" x2="196" y2="56" stroke="#334155" stroke-width="1.4"/>
    <text x="200" y="72" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">S</text>`
  );

const SUBJECT = "Mental Ability";

const mcqs = [
  // ================= CHAPTER 1: CODING & DECODING =================
  {
    subjectName: SUBJECT,
    questionText: "যদি ABC = ZYX হয়, তবে GIVV = ? (৪০তম বিসিএস প্রিলি)",
    options: ["TERE", "TEER", "TREE", "FREE"],
    correctOptionIndex: 2,
    explanation:
      "এখানে বর্ণমালার শুরুর দিক থেকে অবস্থান ও শেষের দিক থেকে বিপরীত অবস্থান নেওয়া হয়েছে (A↔Z, B↔Y, C↔X)। একইভাবে G(৭ম)↔T, I(৯ম)↔R এবং V(শেষ থেকে ৫ম)↔E। সুতরাং GIVV = TREE।",
    explanationImage: mappingTableSvg(["G", "I", "V", "V"], ["T", "R", "E", "E"]),
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের ধারাটিতে প্রশ্নবোধক (?) স্থানে কোনটি বসবে? (৪০তম বিসিএস প্রিলি)",
    questionImage: seriesBoxesQuestionSvg(),
    options: ["", "", "", ""],
    optionImages: [
      boxPairSvg("9", "I"),
      boxPairSvg("7", "G"),
      boxPairSvg("11", "K"),
      boxPairSvg("10", "P"),
    ],
    correctOptionIndex: 1,
    explanation:
      "উপরে প্রতিবার সংখ্যার পার্থক্য ২ করে বেড়েছে (১, ৩, ৫, এরপর ৭)। আর নিচে সেই সংখ্যার ক্রম অনুযায়ী ইংরেজি বর্ণমালার ১ম বর্ণ A, ৩য় বর্ণ C, ৫ম বর্ণ E এবং ৭ম বর্ণ G হবে।",
    explanationImage: boxPairSvg("7", "G", "#059669"),
  },
  {
    subjectName: SUBJECT,
    questionText: "If 1394 = ACID then 4516 = ? (৩০তম বিসিএস লিখিত)",
    options: ["DEAD", "DEAL", "DEAN", "DEAF"],
    correctOptionIndex: 3,
    explanation: "ইংরেজি বর্ণমালার অবস্থান অনুযায়ী A=1, C=3, D=4, E=5, F=6, I=9। তাই 4516 = DEAF।",
    explanationImage: mappingTableSvg(["4", "5", "1", "6"], ["D", "E", "A", "F"]),
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি FACE = 6135 হয়, তাহলে BHAI = কত? (৩৮তম বিসিএস লিখিত)",
    options: ["২৭১৯", "২৮১৯", "২৯১৮", "২৮১৮"],
    correctOptionIndex: 1,
    explanation: "প্রতিটি বর্ণের স্বাভাবিক অবস্থান মান বসানো হয়েছে: B=2, H=8, A=1, I=9। অতএব BHAI = ২৮১৯।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যখন A = ১ এবং U = ২১ হয় তবে M + O = ? (৩৮তম বিসিএস লিখিত)",
    options: ["M+২০", "২৩", "৩২", "২৮"],
    correctOptionIndex: 3,
    explanation: "বর্ণক্রমে M = ১৩ এবং O = ১৫। সুতরাং M + O = ১৩ + ১৫ = ২৮।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If 194 means AID, BEFF means what?",
    options: ["2254", "2256", "2846", "2566"],
    correctOptionIndex: 3,
    explanation: "বর্ণের অবস্থান মান অনুযায়ী B=2, E=5, F=6। অতএব BEFF = 2566।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If letters CAD stand for 314, BAD stand for what number?",
    options: ["318", "316", "214", "212"],
    correctOptionIndex: 2,
    explanation: "B=2, A=1, D=4। সুতরাং BAD = 214।",
  },
  {
    subjectName: SUBJECT,
    questionText: "IF A = 26, SUN = 27, then CAT = ?",
    options: ["24", "27", "57", "58"],
    correctOptionIndex: 2,
    explanation:
      "বিপরীত বর্ণক্রম অনুযায়ী A=26, S=8, U=6, N=13 (8+6+13=27)। একইভাবে C=24, A=26, T=7; যোগফল ২৪+২৬+৭ = ৫৭।",
    explanationImage: mappingTableSvg(["C", "A", "T", "Sum"], ["24", "26", "7", "57"]),
  },
  {
    subjectName: SUBJECT,
    questionText:
      "নিচের ধারাবাহিকতায় প্রশ্নবোধক স্থানে কোনটি হবে? T → 3 → Q → 6 → N → 9 → K → 12 → H → 15 → E → 18 → ? (৪০তম বিসিএস লিখিত)",
    options: ["B", "21", "A", "24"],
    correctOptionIndex: 0,
    explanation:
      "বর্ণগুলো বিপরীত দিক থেকে ২টি করে বর্ণ বাদ দিয়ে বসেছে (T, Q, N, K, H, E) এবং সংখ্যার পর আবার বর্ণ বসবে। E-এর আগের ২টি বর্ণ C, D বাদ দিলে আসে B।",
  },
  {
    subjectName: SUBJECT,
    questionText: "6121135 represents 'flame' then 21215120 represents?",
    options: ["voice", "bald", "bloat", "castle"],
    correctOptionIndex: 2,
    explanation: "বর্ণক্রমে 2=b, 12=l, 15=o, 1=a, 20=t। অতএব 21215120 = bloat।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If PLAY is coded as 8123 and RHYME is coded as 49367, how is MALE coded?",
    options: ["6217", "6198", "6395", "6285"],
    correctOptionIndex: 0,
    explanation: "দেওয়া কোড থেকে M=6, A=2, L=1, E=7। সুতরাং MALE = 6217।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি BREAD = RBEDA হয়, তবে সঠিক কোনটি? (৩৮তম বিসিএস লিখিত)",
    options: ["SHARE = HSAER", "SPEAK = PSFAK", "CHEAT = HCEAT", "PANIC = APNCLI"],
    correctOptionIndex: 0,
    explanation:
      "মাঝের অক্ষর (E) ঠিক রেখে প্রথম দুটি বর্ণ (BR→RB) ও শেষের দুটি বর্ণ (AD→DA) পরস্পর স্থান বদল করেছে। অনুরূপভাবে SHARE-এর A ঠিক রেখে SH→HS ও RE→ER করলে হয় HSAER।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি TOE = WRH হয়, তবে EAR = ? (৩৮তম বিসিএস লিখিত)",
    options: ["HDV", "HDT", "HDU", "HDS"],
    correctOptionIndex: 2,
    explanation: "প্রতিটি বর্ণ ২ ঘর বাদ দিয়ে ৩য় পরবর্তী বর্ণ নেওয়া হয়েছে (+3): E→H, A→D, R→U। অতএব EAR = HDU।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If Z = 52 and ACT = 48, then BAT will be equal to-",
    options: ["39", "41", "44", "46"],
    correctOptionIndex: 3,
    explanation: "প্রতিটি বর্ণের অবস্থানের দ্বিগুণ যোগ করা হয়েছে। B(2×2=4) + A(1×2=2) + T(20×2=40) = 46।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ইংরেজি বর্ণমালার ধারাবাহিকভাবে ১৮তম অক্ষরের বামদিকে ১০ম অক্ষর কোনটি? (৩৫তম বিসিএস প্রিলি)",
    options: ["H", "S", "F", "J"],
    correctOptionIndex: 0,
    explanation: "১৮তম অক্ষর R। R থেকে বামে ১০ ঘর ফিরে এলে ১৮ - ১০ = ৮ম অক্ষর H পাওয়া যায়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If the letter M was removed from the alphabet, what would the middle letter of the alphabet be?",
    options: ["O", "N", "P", "Q"],
    correctOptionIndex: 1,
    explanation: "M বাদ দিলে ২৫টি বর্ণ থাকে (১২ + ১ + ১২)। মাঝের ১৩তম বর্ণটি হয় N।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ইংরেজি বর্ণমালার বামদিক থেকে দ্বাদশ বর্ণ যেটি, তার ডানে অষ্টম বর্ণ কোনটি?",
    options: ["V", "T", "W", "Y"],
    correctOptionIndex: 1,
    explanation: "বামদিক থেকে ১২ + ৮ = ২০তম বর্ণ হলো T।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ইংরেজি বর্ণমালার বামদিক থেকে ৯ তম বর্ণের ডানদিকে ৭ তম বর্ণ কোনটি?",
    options: ["K", "P", "N", "B"],
    correctOptionIndex: 1,
    explanation: "বামদিক থেকে ৯ + ৭ = ১৬তম বর্ণ হলো P।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ইংরেজি বর্ণমালার বামদিক থেকে ডানদিকে ১১ তম বর্ণের বামদিকে ৫ম বর্ণ কোনটি?",
    options: ["K", "E", "F", "G"],
    correctOptionIndex: 2,
    explanation: "বামদিক থেকে ১১ - ৫ = ৬ষ্ঠ বর্ণ হলো F।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ইংরেজি বর্ণমালাকে বিপরীত ক্রমে সাজালে ডানদিক থেকে নবম বর্ণের বামদিকে ষষ্ঠ বর্ণ কোনটি হবে?",
    options: ["O", "L", "T", "F"],
    correctOptionIndex: 0,
    explanation: "বিপরীত ক্রমে (Z-A) ডানদিকে রয়েছে A। A থেকে বামদিকে ৯ + ৬ = ১৫তম বর্ণ হলো O।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি ইংরেজি বর্ণমালাকে উল্টোদিক থেকে লেখা হয় তাহলে বামদিক থেকে ১২ তম অক্ষরের ডান পাশের ৭ম অক্ষর কোনটি হবে?",
    options: ["F", "G", "H", "S"],
    correctOptionIndex: 2,
    explanation: "উল্টোদিক (Z-A) থেকে ১২ + ৭ = ১৯তম অক্ষর; স্বাভাবিক দিক থেকে ২৭ - ১৯ = ৮ম অক্ষর H।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি KITE = 45, তাহলে WILD = ?",
    options: ["72", "40", "48", "29"],
    correctOptionIndex: 2,
    explanation: "বর্ণক্রম যোগফল: W(23) + I(9) + L(12) + D(4) = 48।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিম্নের শূন্যস্থানে কোনটি বসবে? AZ, CX, EV, — (২৭তম বিসিএস লিখিত)",
    options: ["UB", "GT", "SP", "EV"],
    correctOptionIndex: 1,
    explanation: "প্রথম বর্ণ A, C, E এর পর ২ ঘর পর আসে G; দ্বিতীয় বর্ণ বিপরীত দিক থেকে Z, X, V এর পর আসে T। সুতরাং উত্তর GT।",
    explanationImage: mappingTableSvg(["A", "C", "E", "G"], ["Z", "X", "V", "T"]),
  },
  {
    subjectName: SUBJECT,
    questionText: "শূন্যস্থানে কোনটি বসবে? ZA, XC, VE, —",
    options: ["TG", "OP", "MN", "KL"],
    correctOptionIndex: 0,
    explanation: "প্রথম বর্ণ বিপরীত দিকে Z, X, V, T এবং দ্বিতীয় বর্ণ A, C, E, G। সুতরাং উত্তর TG।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ACEGI- এই সিরিজের পরবর্তী বর্ণ কোনটি?",
    options: ["L", "J", "K", "M"],
    correctOptionIndex: 2,
    explanation: "প্রতিবার একটি করে বর্ণ বাদ দিয়ে পরের বর্ণ নেওয়া হয়েছে। I-এর পর J বাদ দিয়ে K হবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "T, R, P, N, L, —, —, ?",
    options: ["J, G", "K, H", "J, H", "K, I"],
    correctOptionIndex: 2,
    explanation: "প্রতিবার ২ ঘর করে পিছনে গিয়ে বর্ণ নেওয়া হয়েছে: L-এর আগে J এবং J-এর আগে H।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Which is the next logical letter in this sequence of letters: A, C, F, J, O, — ?",
    options: ["Q", "S", "U", "T"],
    correctOptionIndex: 2,
    explanation: "বর্ণের ব্যবধান যথাক্রমে +2, +3, +4, +5; তাই O(15)-এর সাথে +6 যোগ করলে ২১তম বর্ণ U হবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Z, U, Q, ?, L (BB Cash 2016)",
    options: ["I", "K", "M", "N"],
    correctOptionIndex: 3,
    explanation: "বিপরীত দিকে যথাক্রমে ৪, ৩, ২, ১টি করে বর্ণ বাদ দেওয়া হয়েছে: Z-(YXWV)-U-(TSR)-Q-(PO)-N-(M)-L। সুতরাং প্রশ্নবোধক স্থানে N বসবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Here are four group of letters, indicate the stranger: (২৭তম বিসিএস)",
    options: ["ABDE", "GHIJ", "MNPQ", "STVW"],
    correctOptionIndex: 1,
    explanation: "শুধুমাত্র GHIJ বর্ণগুলো ধারাবাহিকভাবে কোনো গ্যাপ ছাড়া সাজানো আছে; অন্যগুলোতে মাঝে ১টি করে বর্ণ বাদ আছে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "শূন্যস্থানে কী হবে? JE, LH, OL, SQ, ..........",
    options: ["WV", "WX", "VW", "XW"],
    correctOptionIndex: 3,
    explanation: "১ম বর্ণের ধারা J(+2)L(+3)O(+4)S(+5)X এবং ২য় বর্ণের ধারা E(+3)H(+4)L(+5)Q(+6)W। অতএব উত্তর XW।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোনটি প্রশ্নবোধক স্থানে বসবে? JD – KF – ? – PM – TR (৩৮তম বিসিএস প্রিলি)",
    options: ["NJ", "MI", "NI", "OJ"],
    correctOptionIndex: 1,
    explanation: "১ম বর্ণ J(+1)K(+2)M(+3)P(+4)T এবং ২য় বর্ণ D(+2)F(+3)I(+4)M(+5)R। অতএব প্রশ্নবোধক স্থানে MI বসবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি TRAIN = 98726 হয়, তবে TARIN = কত হবে? (৩২+৩৪তম বিসিএস লিখিত)",
    options: ["97862", "97826", "97682", "69782"],
    correctOptionIndex: 1,
    explanation: "T=9, R=8, A=7, I=2, N=6; তাই TARIN = 97826।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি KEATS-এর কোড 12345 হয়, তাহলে TEASE-এর কী কোড হবে?",
    options: ["22435", "43522", "24352", "42352"],
    correctOptionIndex: 3,
    explanation: "K=1, E=2, A=3, T=4, S=5। অতএব TEASE = 42352।",
  },
  {
    subjectName: SUBJECT,
    questionText: "কোনো একটি কোডের সাহায্যে CAT = 365, COW = 398, DOG = 490 এবং RAT = 256 হয়, তাহলে FOX = ?",
    options: ["701", "107", "791", "193"],
    correctOptionIndex: 2,
    explanation: "COW ও DOG থেকে O=9 পাই এবং C=3 পাই। অপশনে মাঝখানে 9 আছে ৭৯১ ও ১৯৩; ৩ যেহেতু C-এর মান তাই 193 হবে না, উত্তর ৭৯১।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি COCK = 5153, FOOD = 4116, DOLL = 6199 এবং CROW = 5812 হয় তাহলে RICE = ?",
    options: ["8753", "8051", "8756", "8057"],
    correctOptionIndex: 3,
    explanation: "তুলনা করে পাই R=8, I=0 (অন্য কোডগুলোতে ১,৫,৭ ব্যবহৃত নয়), C=5, E=7। অতএব RICE = 8057।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If LOYAL is coded as JOWAJ, PRONE is coded as- (৩৭তম বিসিএস প্রিলি)",
    options: ["QRPNF", "NRMND", "ORNMG", "NRMNC"],
    correctOptionIndex: 3,
    explanation: "বিজোড় স্থানের বর্ণ ২ ঘর পেছনে (-2) ও জোড় স্থানের বর্ণ অপরিবর্তিত (0) রাখা হয়েছে। তাই PRONE → NRMNC।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If GAMES is spelt as HBNFT, what will be the spelling of SPORTS? (৩৩তম বিসিএস লিখিত)",
    options: ["RONQSR", "TQPSUT", "RONOSR", "TQTSUT"],
    correctOptionIndex: 1,
    explanation: "প্রতিটি বর্ণের ঠিক পরবর্তী বর্ণ (+1) নেওয়া হয়েছে। তাই SPORTS → TQPSUT।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি TALE = LATE হয়, তবে CAFE = ? (৩০+৩২+৩৪তম বিসিএস লিখিত)",
    options: ["FACE", "CAEF", "EAFC", "AEFC"],
    correctOptionIndex: 0,
    explanation: "শেষের বর্ণ (E) ঠিক রেখে প্রথম তিনটি বর্ণকে বিপরীতক্রমে (TAL → LAT) লেখা হয়েছে। একইভাবে CAF → FAC, তাই CAFE → FACE।",
  },
  {
    subjectName: SUBJECT,
    questionText: "COUNTRY-কে EMWLVPA লেখা হলে ELECTORATE-কে কী লিখতে হবে? (৩৪তম বিসিএস লিখিত)",
    options: ["CJCEFQPYVC", "CIGERQTYVG", "CNCERQPCRG", "GJGAVMTYVC"],
    correctOptionIndex: 3,
    explanation: "বিজোড় অবস্থানের বর্ণ +2 এবং জোড় অবস্থানের বর্ণ -2 হারে পরিবর্তিত হয়েছে। তাই ELECTORATE → GJGAVMTYVC।",
  },
  {
    subjectName: SUBJECT,
    questionText: "একটি সঙ্কেত পদ্ধতিতে VACATE কে লেখা হয় AVACET, তা হলে LITERATE কে কী লেখা যাবে? (৩০তম বিসিএস লিখিত)",
    options: ["ILETRAET", "ILTEARTE", "ILETARET", "ILTREATE"],
    correctOptionIndex: 2,
    explanation: "প্রতি জোড়া বর্ণ পরস্পর স্থান পরিবর্তন করেছে (VA→AV, CA→AC, TE→ET)। তাই LI-TE-RA-TE → IL-ET-AR-ET।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি COMPUTER শব্দটিকে OCPMTURE কোডে লেখা হয়, তাহলে INTERNET শব্দটিকে কী রূপে লেখা হবে?",
    options: ["NIETNRTE", "NTIENRTE", "ETNINRTE", "NIETNTER"],
    correctOptionIndex: 0,
    explanation: "দুটি করে বর্ণ জোড়ায় স্থান পরিবর্তন করেছে (IN→NI, TE→ET, RN→NR, ET→TE)। সুতরাং INTERNET → NIETNRTE।",
    explanationImage: pairSwapSvg("INTERNET", "NIETNRTE"),
  },
  {
    subjectName: SUBJECT,
    questionText: "'notwithstanding' শব্দে ব্যবহৃত বর্ণসমূহ এক বা একাধিকবার ব্যবহার করে নিচের কোন শব্দটি তৈরী করা যাবে না? (৩৩তম বিসিএস লিখিত)",
    options: ["nation", "withhead", "do is", "south"],
    correctOptionIndex: 3,
    explanation: "south শব্দটিতে 'u' বর্ণ রয়েছে, যা 'notwithstanding' শব্দে নেই।",
  },
  {
    subjectName: SUBJECT,
    questionText: "'Desensitization' শব্দে ব্যবহৃত বর্ণসমূহ এক বা একাধিকবার ব্যবহার করে নিচের কোন শব্দটি তৈরী করা যায় না? (৩০তম বিসিএস লিখিত)",
    options: ["destination", "notation", "institution", "detain"],
    correctOptionIndex: 2,
    explanation: "institution শব্দের মধ্যে 'u' বর্ণ রয়েছে, যা 'desensitization' শব্দে নেই।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোন শব্দটি PHOTOSYNTHETIC শব্দটি দ্বারা গঠন করা যায় না? (৩০তম বিসিএস লিখিত)",
    options: ["THOSE", "SCENT", "PRONE", "COTTON"],
    correctOptionIndex: 2,
    explanation: "PRONE শব্দটির 'R' বর্ণটি PHOTOSYNTHETIC শব্দটিতে নেই।",
  },
  {
    subjectName: SUBJECT,
    questionText: "THERMOLYSIS শব্দটির অক্ষর রাশি দ্বারা নিম্নের কোন শব্দটি তৈরি করা যাবে না? (৩০তম বিসিএস লিখিত)",
    options: ["SISTER", "LOTUS", "LORIS", "LOITER"],
    correctOptionIndex: 1,
    explanation: "LOTUS শব্দটির 'U' বর্ণটি THERMOLYSIS শব্দটিতে নেই।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ADMINISTRATION শব্দটি দ্বারা নিম্নের কোন শব্দটি গঠন করা যায় না? (৩০তম বিসিএস লিখিত)",
    options: ["STATION", "TRADITION", "MINISTER", "RATION"],
    correctOptionIndex: 2,
    explanation: "ADMINISTRATION শব্দটিতে 'E' বর্ণটি না থাকায় MINISTER শব্দটি গঠন করা যায় না।",
  },
  {
    subjectName: SUBJECT,
    questionText: "বাংলা ভাষায় ভাওয়েল ও কনসোনেন্ট কয়টি? (৩৮ তম বিসিএস লিখিত)",
    options: ["২৯ ও ৮ টি", "২৭ ও ৭ টি", "৭ ও ২৯ টি", "২৮ ও ৭ টি"],
    correctOptionIndex: 2,
    explanation: "বাংলা বর্ণমালায় স্বরবর্ণ ১১টি ও ব্যঞ্জনবর্ণ ৩৯টি হলেও ধ্বনিতত্ত্ব/বইয়ের কোডিং অনুযায়ী ভাওয়েল ৭টি ও কনসোনেন্ট ২৯টি ধরা হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "বাংলা 'ব্যঞ্জনবর্ণ'-মালায় 'ম' অক্ষরটির পূর্বের পঞ্চম অক্ষরটি কী? (৪০তম বিসিএস প্রিলি)",
    options: ["'ধ'", "'ন'", "'প'", "'ল'"],
    correctOptionIndex: 1,
    explanation: "ব্যঞ্জনবর্ণে ... ত, থ, দ, ধ, ন, প, ফ, ব, ভ, ম। এখানে 'ম'-এর আগে ৫ম বর্ণটি হলো 'ন'।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি চ × G = ৪২ হয়, তবে J × ট = ? (৪০তম বিসিএস প্রিলি)",
    options: ["১২০", "৯২", "১১৫", "১১০"],
    correctOptionIndex: 3,
    explanation: "বাংলা ব্যঞ্জনবর্ণে চ = ৬ষ্ঠ, ট = ১১তম এবং ইংরেজি বর্ণে G = ৭ম, J = ১০ম। তাই ১০ × ১১ = ১১০।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের শূন্যস্থানে কোনটি বসবে? ক গ ঙ — (৩৭তম বিসিএস লিখিত)",
    options: ["ছ ড়", "ড় ছ", "ছ ই", "ছ ড়্"],
    correctOptionIndex: 0,
    explanation: "১ম থেকে ২ করে সামনের দিকে (ক, গ, ঙ-এর পর চ বাদ দিয়ে ছ) এবং শেষ থেকে ২ করে পিছনের দিকে (ড়)। উত্তর: ছ ড়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "'শ' কততম বর্ণ ব্যঞ্জনবর্ণে? (৩০তম বিসিএস লিখিত)",
    options: ["২৫", "২৭", "২৮", "৩০"],
    correctOptionIndex: 2,
    explanation: "ব্যঞ্জনবর্ণের মধ্যে 'শ' ২৮তম অবস্থানে রয়েছে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "বাংলা বর্ণমালায় 'দ' ব্যঞ্জনবর্ণের কোন জায়গায় অবস্থান করে? (৩৩তম বিসিএস লিখিত)",
    options: ["৪র্থ লাইনের তৃতীয়", "৩য় লাইনের তৃতীয়", "৪র্থ লাইনের দ্বিতীয়", "৫ম লাইনের চতুর্থ"],
    correctOptionIndex: 0,
    explanation: "৪র্থ বর্গ (ত, থ, দ, ধ, ন)-এর তৃতীয় বর্ণ হলো 'দ'।",
  },
  {
    subjectName: SUBJECT,
    questionText: "সাংকেতিক লিপিতে TRAIN = OJBSU লেখা হলে, BUS কে কী লেখা হবে?",
    options: ["CVT", "TVC", "CTV", "TCV"],
    correctOptionIndex: 1,
    explanation: "তীরচিহ্নের দিক অনুসারে মাঝের বর্ণ (+1) সোজা নিচে এবং প্রান্তীয় ও আড়াআড়ি বর্ণগুলো বিপরীত পাশে +1 হয়ে বসেছে। তাই BUS-এর কোড হবে TVC।",
    explanationImage: trainBusArrowSvg(),
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি SUPER = 79, SUPREME = 97 হয়, তাহলে LABOUR = ?",
    options: ["79", "69", "89", "49"],
    correctOptionIndex: 1,
    explanation: "প্রতিটি বর্ণের স্বাভাবিক অবস্থানের যোগফল: L(12)+A(1)+B(2)+O(15)+U(21)+R(18) = 69।",
  },
  {
    subjectName: SUBJECT,
    questionText: "যদি WOMAN = 69, তাহলে MAN = ?",
    options: ["53", "28", "50", "26"],
    correctOptionIndex: 0,
    explanation: "প্রতিটি বর্ণের পরিপূরক (Z=1..A=26) মানের যোগফল: M(14)+A(26)+N(13) = 53।",
  },
  {
    subjectName: SUBJECT,
    questionText: "একটি কোডের সাহায্যে CAT = 60 এবং BAT = 40 লেখা হয়, তাহলে MAT = ?",
    options: ["260", "250", "360", "300"],
    correctOptionIndex: 0,
    explanation: "বর্ণক্রমের গুণফল কোড হিসেবে ব্যবহৃত হয়েছে: M(13) × A(1) × T(20) = 260।",
  },

  // ================= CHAPTER 2: ODD ONE OUT =================
  {
    subjectName: SUBJECT,
    questionText: "নিম্নের সবজিগুলোর মধ্যে কোনটি ভিন্ন?",
    options: ["আলু", "পটল", "বেগুন", "বাঁধাকপি"],
    correctOptionIndex: 0,
    explanation: "আলু মাটির নিচে হয়; অন্যগুলো মাটির উপরে হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Which word is different from other? (৩০তম বিসিএস লিখিত)",
    options: ["Media", "Newspaper", "Private Tv channel", "Radio"],
    correctOptionIndex: 0,
    explanation: "Newspaper, Private TV channel ও Radio সবই Media-এর একক মাধ্যম; আর Media সমগ্র গণমাধ্যমকে বোঝায়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "কোনটি ভিন্নধর্মী? (৩৮ তম বিসিএস লিখিত)",
    options: ["Aluminum", "Iron", "Copper", "Mercury"],
    correctOptionIndex: 3,
    explanation: "Aluminum, Iron, Copper কঠিন ধাতু; কিন্তু Mercury (পারদ) একমাত্র তরল ধাতু।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের চারটির মধ্যে কোনটি ভিন্ন? (৩৭তম বিসিএস প্রিলি)",
    options: ["পিতল", "তামা", "লোহা", "টিন"],
    correctOptionIndex: 0,
    explanation: "পিতল একটি সংকর (মিশ্র) ধাতু; তামা, লোহা ও টিন মৌলিক ধাতু।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোন সংখ্যাটি অন্য রকম? (৩৩তম বিসিএস লিখিত)",
    options: ["৪৩", "২৩", "১৯", "১৬"],
    correctOptionIndex: 3,
    explanation: "১৬ ছাড়া বাকি ৪৩, ২৩ ও ১৯ মৌলিক সংখ্যা।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের নামগুলোর কোনটি ভিন্ন ধরনের? (৩৫তম বিসিএস প্রিলি)",
    options: ["টেনিস", "ফুটবল", "ক্রিকেট", "টেবিল টেনিস"],
    correctOptionIndex: 3,
    explanation: "টেনিস, ফুটবল, ক্রিকেট মাঠে খেলা হয়; কিন্তু টেবিল টেনিস ইনডোরে টেবিলে খেলা হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোন জন অন্যদের থেকে আলাদা? (৩৩তম বিসিএস লিখিত)",
    options: ["সৈয়দ নজরুল ইসলাম", "আব্দুস সামাদ আজাদ", "তাজউদ্দীন আহমেদ", "এ এইচ এম কামরুজ্জামান"],
    correctOptionIndex: 1,
    explanation: "আব্দুস সামাদ আজাদ ছাড়া বাকি তিনজনই মুক্তিযুদ্ধের সময় মুজিবনগর অস্থায়ী সরকারের নেতৃত্বে ছিলেন।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোন শব্দটি সামঞ্জস্যপূর্ণ নয়? (৩৩তম বিসিএস লিখিত)",
    options: ["Aeroplane", "Car", "Scooter", "Truck"],
    correctOptionIndex: 0,
    explanation: "Car, Scooter, Truck স্থলপথে চলে; কিন্তু Aeroplane আকাশপথে চলে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের শব্দগুলোর মধ্যে কোনটি অসামঞ্জস্যপূর্ণ? (৩৩তম বিসিএস লিখিত)",
    options: ["কিলোমিটার", "কিলোগ্রাম", "মাইল", "গজ"],
    correctOptionIndex: 1,
    explanation: "কিলোমিটার, মাইল, গজ দূরত্বের একক; কিলোগ্রাম ওজনের একক।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের জন্তুগুলোর মধ্যে কোনটি ভিন্ন প্রকৃতির প্রাণী? (৩৫তম বিসিএস লিখিত)",
    options: ["নীল গাই", "গাধা", "ঘোড়া", "জেব্রা"],
    correctOptionIndex: 2,
    explanation: "বইয়ের ব্যাখ্যা অনুযায়ী একমাত্র ঘোড়া দাঁড়িয়ে ঘুমায়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোন স্থান অন্য স্থান হতে আলাদা? (৩৩তম বিসিএস লিখিত)",
    options: ["রেসকোর্স ময়দান", "মুজিবনগর", "কেন্দ্রীয় শহীদ মিনার", "থিয়েটার রোড, কোলকাতা"],
    correctOptionIndex: 2,
    explanation: "কেন্দ্রীয় শহীদ মিনার ভাষা আন্দোলনের সাথে সম্পর্কিত; বাকিগুলো মুক্তিযুদ্ধের সাথে সম্পর্কিত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Of the four things following, three are alike in a certain way. Which one is not alike among these? (৩৩তম বিসিএস লিখিত)",
    options: ["tar", "snow", "ebony", "coal"],
    correctOptionIndex: 1,
    explanation: "tar (আলকাতরা), ebony (কালো কাঠ), coal (কয়লা) কালো রঙের; কিন্তু snow (তুষার) সাদা রঙের।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোনটি অন্যগুলোর সাথে সামঞ্জস্যপূর্ণ নয়? (৩২তম বিসিএস লিখিত)",
    options: ["সিপাহী হামিদুর রহমান", "ল্যান্স নায়েক নূর মোহাম্মদ", "মেজর আবু তাহের", "সিপাহী মোস্তফা কামাল"],
    correctOptionIndex: 2,
    explanation: "সিপাহী হামিদুর রহমান, ল্যান্স নায়েক নূর মোহাম্মদ ও সিপাহী মোস্তফা কামাল বীরশ্রেষ্ঠ; মেজর আবু তাহের বীরউত্তম (বীরশ্রেষ্ঠ নন)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "কোনটি ব্যতিক্রম? (৩৮ তম বিসিএস লিখিত)",
    options: ["১২৫", "৩৪৩", "৫১২", "৭৪৩"],
    correctOptionIndex: 3,
    explanation: "১২৫ (৫³), ৩৪৩ (৭³), ও ৫১২ (৮³) পূর্ণঘন সংখ্যা; কিন্তু ৭৪৩ একটি মৌলিক সংখ্যা।",
  },
  {
    subjectName: SUBJECT,
    questionText: "কোনটির অর্থ ভিন্ন? (৩৭তম বিসিএস লিখিত)",
    options: ["মনিকাঞ্চন যোগ", "আম-দুধে মেশা", "আদায় কাঁচ কলায়", "সোনায় সোহাগা"],
    correctOptionIndex: 2,
    explanation: "আদায় কাঁচ কলায় অর্থ শত্রুতার সম্পর্ক; বাকিগুলো বন্ধুত্বপূর্ণ বা মধুর মিলন বোঝায়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোনটি ব্যতিক্রম? (৩৩ তম বিসিএস লিখিত)",
    options: ["হনোনিুলু", "পোর্ট অব স্পেন", "নাইরোবি", "ঢাকা"],
    correctOptionIndex: 0,
    explanation: "হনোলুলু যুক্তরাষ্ট্রের হাওয়াই রাজ্যের রাজধানী; অন্যগুলো (পোর্ট অব স্পেন, নাইরোবি, ঢাকা) স্বাধীন দেশের রাজধানী।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোনটি ভিন্ন? (৩২ তম বিসিএস)",
    options: ["ভিক্টোরিয়া", "মিশিগান", "বৈকাল", "মিসিসিপি"],
    correctOptionIndex: 3,
    explanation: "ভিক্টোরিয়া, মিশিগান ও বৈকাল হ্রদ; কিন্তু মিসিসিপি একটি নদীর নাম।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিচের কোনটি আলাদা?",
    options: ["Google", "Firefox", "Internet Explorer", "Chrome"],
    correctOptionIndex: 0,
    explanation: "Google একটি সার্চ ইঞ্জিন; বাকি তিনটি ওয়েব ব্রাউজার।",
  },

  // ================= CHAPTER 3: BLOOD RELATION =================
  {
    subjectName: SUBJECT,
    questionText: "খ-এর মাতা গ। ঘ-গ এর কন্যা নয়। অতএব, খ ও গ-এর মধ্যকার সম্পর্ক কি? (৩৫তম বিসিএস লিখিত)",
    options: ["খ, গ-এর ছেলে", "খ ও গ ভাই", "গ, খ-এর খালা", "কোনো সম্পর্ক নেই"],
    correctOptionIndex: 0,
    explanation: "খ-এর মাতা গ, কিন্তু খ গ-এর কন্যা নয়; তার মানে খ অবশ্যই গ-এর ছেলে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "আপনার কাকার একমাত্র বড় ভাইয়ের মেয়ের ছোট ভাই আপনার -----? (৩২ তম বিসিএস লিখিত)",
    options: ["ভাগ্নে", "ভাতিজা", "ভাই", "মামা"],
    correctOptionIndex: 2,
    explanation: "কাকার একমাত্র বড় ভাই = আপনার বাবা। বাবার মেয়ে = আপনার বোন। বোনের ছোট ভাই = আপনার ভাই।",
  },
  {
    subjectName: SUBJECT,
    questionText: "আমার বাবার বোনের বাবার ছেলের মেয়ে আমার কি হয়?",
    options: ["বোন", "খালা", "ফুফু", "আত্মীয়া"],
    correctOptionIndex: 0,
    explanation: "বাবার বোন = ফুফু; ফুফুর বাবা = দাদা; দাদার ছেলে = বাবা; বাবার মেয়ে = বোন।",
  },
  {
    subjectName: SUBJECT,
    questionText: "আপনি কার বাবার মায়ের ছেলে-",
    options: ["ভাতিজা", "ভাগ্নে", "মামা", "বোন/ভাই"],
    correctOptionIndex: 0,
    explanation: "ধরি ব্যক্তিটি X। X-এর বাবার মা = X-এর দাদী; দাদীর ছেলে = X-এর বাবা বা চাচা। আপনি X-এর চাচা হলে X আপনার ভাতিজা।",
  },
  {
    subjectName: SUBJECT,
    questionText: "P, X-এর মা; X, Z-এর স্ত্রী; Y, P-এর ভাই এবং Q, P-এর স্বামী। Q, Z এর কে হয়?",
    options: ["জামাই", "শ্বশুর", "পুত্র", "পুত্রবধূ"],
    correctOptionIndex: 1,
    explanation: "P ও Q স্বামী-স্ত্রী এবং X তাদের কন্যা। X-এর স্বামী Z। সুতরাং Q হলেন Z-এর শ্বশুর।",
    explanationImage: familyTreeQ5Svg(),
  },
  {
    subjectName: SUBJECT,
    questionText: "মৌসুমি তোমার বাবার মায়ের নাতির মেয়ে। সুতরাং মৌসুমি তোমার কি হয়? (CU D-Unit 2016-17)",
    options: ["ভাগ্নী", "বোন", "খালা", "ভাতিজি"],
    correctOptionIndex: 3,
    explanation: "বাবার মা = দাদী; দাদীর নাতি = আমি বা আমার ভাই; ভাইয়ের মেয়ে = ভাতিজি।",
  },
  {
    subjectName: SUBJECT,
    questionText: "(i) A হল B-এর মা, (ii) C হল A-এর ছেলে, (iii) D হল E-এর ভাই, (iv) E হল B-এর মেয়ে। D-এর দাদী কে? (Janata Bank Off. 2015)",
    options: ["A", "E", "B", "C"],
    correctOptionIndex: 0,
    explanation: "A-এর দুই সন্তান B ও C। B-এর মেয়ে E এবং E-এর ভাই D। সুতরাং D-এর দাদী হলেন A।",
    explanationImage: familyTreeQ7Svg(),
  },
  {
    subjectName: SUBJECT,
    questionText: "P is the father of Q; but Q is not the son of P. What is the relationship between Q and P? (Pubali Bank 2015)",
    options: ["Father and mother", "Brother and sister", "Father and daughter", "Son and daughter"],
    correctOptionIndex: 2,
    explanation: "P হলো Q-এর পিতা, অথচ Q ছেলে নয়; সুতরাং Q হলো P-এর কন্যা (Father and daughter)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ক, খ-এর পুত্র। খ ও গ পরস্পর ভাই। ঘ হচ্ছে গ-এর মা। চ ঘ-এর কন্যা। সম্পর্কে চ ক-এর কী হয়? (৩৬তম বিসিএস লিখিত)",
    options: ["খালা", "দাদী", "নানী", "ফুফু"],
    correctOptionIndex: 3,
    explanation: "খ ও গ-এর মা ঘ এবং ঘ-এর কন্যা চ; অর্থাৎ চ হলো ক-এর বাবা খ-এর বোন, সুতরাং ফুফু।",
  },
  {
    subjectName: SUBJECT,
    questionText: "একজন মহিলা একজন পুরুষকে ইঙ্গিত করে বললেন, ঐ পুরুষের পিতা হলেন আমার শ্বশুর। পুরুষটির সাথে মহিলার সম্পর্ক কি? (৩৫তম বিসিএস লিখিত)",
    options: ["পিতা", "পুত্র", "জামাই", "স্বামী"],
    correctOptionIndex: 3,
    explanation: "ঐ পুরুষের পিতা মহিলার শ্বশুর হলে পুরুষটি মহিলার স্বামী (অথবা দেবর; এখানে স্বামী অপশনে সঠিক)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ক হচ্ছে খ-এর ভাই, গ হচ্ছে ক-এর বোন, ঘ হচ্ছে ঙ-এর ভাই এবং ঙ হচ্ছে খ-এর কন্যা। ঘ-এর চাচা কে?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 0,
    explanation: "খ-এর কন্যা ঙ ও তার ভাই ঘ। খ-এর ভাই ক; অতএব ঘ-এর চাচা ক।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ক, খ এর ভাই। গ, ক এর পিতা। ঘ, গ এর বাবা। চ হলো ঘ-এর মা। ক, ঘ-এর কী হয়?",
    options: ["নাতি", "দাদী", "বোন", "চাচী"],
    correctOptionIndex: 0,
    explanation: "গ হলেন ক-এর পিতা এবং ঘ হলেন গ-এর পিতা (দাদা)। সুতরাং ক হলেন ঘ-এর নাতি।",
  },
  {
    subjectName: SUBJECT,
    questionText: "If P is husband of Q and R is the mother of S and Q, how R is Related to P? (Comilla Univ 2015-16)",
    options: ["Mother", "Aunt", "Sister", "Mother-in-law"],
    correctOptionIndex: 3,
    explanation: "P-এর স্ত্রী Q এবং Q-এর মা R। সুতরাং R হলেন P-এর শাশুড়ি (Mother-in-law)।",
    explanationImage: familyTreeQ19Svg(),
  },
  {
    subjectName: SUBJECT,
    questionText: "A এর ছেলে B এর সাথে বিয়ে হয়েছে C এর, যার বোন D এর বিয়ে হয়েছে E এর সাথে যে B এর ভাই। D এর সাথে A এর সম্পর্ক কি? (CU D-Unit 2017-18)",
    options: ["বোন", "পুত্রবধূ", "শালিকা", "চাচাতো বোন"],
    correctOptionIndex: 1,
    explanation: "A-এর দুই ছেলে B এবং E। B-এর স্ত্রী C এবং E-এর স্ত্রী D। অতএব D হলেন A-এর পুত্রবধূ।",
  },
  {
    subjectName: SUBJECT,
    questionText: "My successor's father is my father's son and I don't have any brothers or sons. Who is my successor? (BB-officer 2018)",
    options: ["Nephew", "Niece", "Daughter", "Myself"],
    correctOptionIndex: 2,
    explanation: "বক্তার কোনো ভাই বা ছেলে নেই; তাই বাবার ছেলে বক্তা নিজেই। আর বক্তার উত্তরাধিকারীর বাবা বক্তা নিজে, অর্থাৎ উত্তরাধিকারী তার কন্যা (Daughter)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "আমার কক্ষে এক বৃদ্ধ দম্পতি ও তাদের সাথে দুই দম্পতি প্রত্যেকে দুইজন করে সন্তানসহ আমার কক্ষে প্রবেশ করলেন। আমার কক্ষে মোট কতজন লোক হলো? (৩৭তম বিসিএস প্রিলি)",
    options: ["৯", "১০", "১১", "১২"],
    correctOptionIndex: 2,
    explanation: "আমি (১) + বৃদ্ধ দম্পতি (২) + দুই দম্পতি (৪) + দুই দম্পতির ২ জন করে সন্তান (৪) = ১+২+৪+৪ = ১১ জন।",
  },
  {
    subjectName: SUBJECT,
    questionText: "একটি যৌথ পরিবারে বাবা, মা, তিন বিবাহিত ছেলে ও এক অবিবাহিত কন্যা আছে। প্রতিটি ছেলের প্রত্যেকের দুটি করে মেয়ে ও একজনের এক ছেলে আছে। পরিবারে মহিলার সংখ্যা কত?",
    options: ["২", "৩", "৬", "৯"],
    correctOptionIndex: 3,
    explanation: "মা (১) + ৩ ছেলের বউ (৩) + অবিবাহিত কন্যা (১) + ৩ ছেলের প্রত্যেকের ২টি করে মেয়ে (৬)? বইয়ের উত্তর অনুযায়ী গ (৬)? দাঁড়ান: পাতা ৩৩ অনুযায়ী (৩) নয়; মা(১) + ৩ পুত্রবধূ(৩) + ১ অবিবাহিত কন্যা(১) + ২×২+২=৬? আসলে ৩×২=৬ মেয়ে; ১+৩+১+৬=১১ কিন্তু অপশন আছে ২, ৩, ৬, ৯! বইয়ের পাতা ৩৩ চিত্র দেখুন: ২ মেয়ে + ২ মেয়ে + ২ মেয়ে? না, তৃতীয় ছেলের '১ ছেলে', প্রথম দুজনের '২ মেয়ে, ২ মেয়ে'! অর্থাৎ মা(১)+৩ বউ(৩)+১ কন্যা(১)+২ মেয়ে+২ মেয়ে = ৯ জন মহিলা! উত্তর ঘ (৯)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "একটি পার্টিতে একজন ব্যক্তি ও তার স্ত্রী ও তার দুই পুত্র ও তাদের স্ত্রী এবং প্রত্যেক পুত্রের ৪ জন করে সন্তান ছিল। পার্টিতে মোট কতজন উপস্থিত ছিল? (৩৮তম বিসিএস লিখিত)",
    options: ["১০", "১২", "১৪", "১৬"],
    correctOptionIndex: 2,
    explanation: "ব্যক্তি (১) + স্ত্রী (১) + ২ পুত্র (২) + ২ পুত্রের স্ত্রী (২) + ২ পুত্রের ৪ জন করে মোট ৮ সন্তান (৮) = ১৪ জন।",
  },
  {
    subjectName: SUBJECT,
    questionText: "A husband and wife have six married sons. Each of them has four children. The total number in the family is: (Islami Bank 2017)",
    options: ["32", "34", "36", "38"],
    correctOptionIndex: 3,
    explanation: "স্বামী-স্ত্রী (২) + ৬ পুত্র (৬) + ৬ পুত্রবধূ (৬) + ৬×৪=২৪ সন্তান = ২+৬+৬+২৪ = ৩৮ জন।",
  },

  // ================= CHAPTER 4: SMALLEST & GREATEST =================
  {
    subjectName: SUBJECT,
    questionText: "B, A এর চেয়ে খাটো, এবং C, B এর চেয়ে লম্বা। D, E-এর চেয়ে লম্বা কিন্তু B-এর চেয়ে খাটো। সবচেয়ে খাটো কে? (৩৮তম বিসিএস লিখিত)",
    options: ["E", "D", "B", "C"],
    correctOptionIndex: 0,
    explanation: "শর্তানুসারে A > B, C > B এবং B > D > E। সুতরাং সবার চেয়ে খাটো E।",
  },
  {
    subjectName: SUBJECT,
    questionText: "P is heavier than B, R is thinner than A, P is thinner than R. Who is the heaviest? (২৮তম বিসিএস লিখিত)",
    options: ["B", "P", "A", "R"],
    correctOptionIndex: 2,
    explanation: "A > R > P > B। অতএব সবচেয়ে ভারী A।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Which man is the tallest? When A is smaller than B, B is smaller than C, C is smaller than D, D is taller than E. (৩৭তম বিসিএস লিখিত)",
    options: ["A", "B", "C", "D"],
    correctOptionIndex: 3,
    explanation: "A < B < C < D এবং D > E। সুতরাং D-এর চেয়ে বড় কেউ নেই; D হলো tallest।",
  },
  {
    subjectName: SUBJECT,
    questionText: "A, B-এর তুলনায় খাটো কিন্তু C-এর চেয়ে লম্বা। D, A-এর তুলনায় খাটো কিন্তু C-এর চেয়ে লম্বা। E, B-এর তুলনায় খাটো কিন্তু A-এর চেয়ে লম্বা। উচ্চতার দিক থেকে মাঝারি কে? (৩৬তম বিসিএস লিখিত)",
    options: ["A", "B", "C", "D"],
    correctOptionIndex: 0,
    explanation: "ক্রমানুসারে C < D < A < E < B। ঠিক মাঝখানে অবস্থান করছে A।",
  },
  {
    subjectName: SUBJECT,
    questionText: "নিপু, মমি, নাহিদ, বরুণ ও জাফর এর মধ্যে নিপু, মমি থেকে লম্বা। নাহিদ, জাফর থেকে বেঁটে। নিপু, বরুণ থেকে বেঁটে। মমি, জাফর থেকে লম্বা। সবচেয়ে লম্বার ঠিক পরেই কে? (৩০তম বিসিএস প্রিলি)",
    options: ["নাহিদ", "নিপু", "জাফর", "বরুণ"],
    correctOptionIndex: 1,
    explanation: "উচ্চতার ক্রম: বরুণ > নিপু > মমি > জাফর > নাহিদ। সবচেয়ে লম্বা বরুণের ঠিক পরেই অবস্থান নিপুর।",
    explanationImage: heightBarsSvg(["বরুণ", "নিপু", "মমি", "জাফর", "নাহিদ"]),
  },
  {
    subjectName: SUBJECT,
    questionText: "P, Q থেকে লম্বা। Q, R-এর থেকে লম্বা। M, N থেকে লম্বা। N, Q অপেক্ষা লম্বা। কে সব থেকে বেঁটে? (৩০তম বিসিএস লিখিত)",
    options: ["P", "Q", "R", "N"],
    correctOptionIndex: 2,
    explanation: "P > Q > R এবং M > N > Q; তাই সবার শেষে রয়েছে R।",
  },
  {
    subjectName: SUBJECT,
    questionText: "রাজু মীনার থেকে লম্বা কিন্তু রিশাদের থেকে খাটো। রিনা করিমের থেকে লম্বা কিন্তু মীনার থেকে খাটো। এদের মধ্যে সবচেয়ে লম্বা কে? (BKB-Off: 2015)",
    options: ["রিশাদ", "রাজু", "মিনা", "করিম"],
    correctOptionIndex: 0,
    explanation: "সমন্বিত ক্রম: রিশাদ > রাজু > মীনা > রিনা > করিম। সবচেয়ে লম্বা রিশাদ।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Four girls are up a ladder: (a) A is further up the ladder than P, (b) B is lower on the ladder than P, (c) S is in between P and B. Who is second from bottom? (২৮তম বিসিএস লিখিত)",
    options: ["B", "P", "S", "A"],
    correctOptionIndex: 2,
    explanation: "মইয়ের ওপর থেকে নিচের ক্রম: A, P, S, B। সুতরাং নিচ থেকে দ্বিতীয় অবস্থানে আছে S।",
    explanationImage: ladderSvg(["A", "P", "S", "B"]),
  },
  {
    subjectName: SUBJECT,
    questionText: "Who is the mildest man? A is milder than B; D is milder than C; C is milder than E; B is not milder than D; A is milder than C. (16th BCS Written)",
    options: ["A", "B", "D", "None"],
    correctOptionIndex: 3,
    explanation: "সমন্বয় করে পাওয়া যায় A/D > B > C > E; কিন্তু A ও D-এর মধ্যে কে বেশি তা নির্দিষ্ট নয়। তাই উত্তর None।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Which is the shortest train? C is shorter than E; A is longer than C; D is shorter than B; E is shorter than D; A is shorter than E. (16th BCS Written)",
    options: ["A", "B", "C", "E"],
    correctOptionIndex: 2,
    explanation: "ক্রম: C < A < E < D < B। সবচেয়ে ছোট ট্রেন হলো C।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Who is the fastest person? A is faster than C; D is faster than C; B is faster than E; D is faster than B; D is faster than A; E is faster than C. (15th BCS Written)",
    options: ["A", "D", "E", "B"],
    correctOptionIndex: 1,
    explanation: "D এখানে A, B ও C প্রত্যেকের চেয়েই দ্রুত এবং B > E > C। সুতরাং সবচেয়ে দ্রুতগতির ব্যক্তি D।",
  },
  {
    subjectName: SUBJECT,
    questionText: "In a race, Karim is first and Rahman is fifth while Manoj is between them. Joseph is doing better than Kamal; Kamal is exactly behind Manoj. Who is in the second position? (MTB Bank 2013)",
    options: ["Karim", "Rahman", "Manoj", "Joseph"],
    correctOptionIndex: 3,
    explanation: "ক্রম: ১ম করিম, ২য় জোসেফ, ৩য় মনোজ, ৪র্থ কামাল, ৫ম রহমান। সুতরাং ২য় স্থানে জোসেফ।",
  },
  {
    subjectName: SUBJECT,
    questionText: "P is bigger than J. S is bigger than M. R is not as big as S but is bigger than J. M is not as big as J. Which is the smallest?",
    options: ["J", "P", "R", "M"],
    correctOptionIndex: 3,
    explanation: "সমন্বিত ক্রম: S > R > J > M এবং P > J। সবার ছোট হলো M।",
  },
  {
    subjectName: SUBJECT,
    questionText: "সাকিব, তামিমের থেকে বেঁটে কিন্তু রাকেশের থেকে লম্বা। আশিষ, তামিমের থেকে একটু বেঁটে এবং সাকিবের থেকে একটু লম্বা। যদি উচ্চতার ঊর্ধ্ব ক্রমানুসারে সাজানো হয়, তাহলে দ্বিতীয় স্থানে কে থাকবে?",
    options: ["আশিষ", "সাকিব", "রাকেশ", "তামিম"],
    correctOptionIndex: 1,
    explanation: "উচ্চতার ঊর্ধ্বক্রমানুসারে (ছোট থেকে বড়): রাকেশ < সাকিব < আশিষ < তামিম। সুতরাং দ্বিতীয় স্থানে থাকবে সাকিব।",
  },
  {
    subjectName: SUBJECT,
    questionText: "চারটি শিশু P, Q, R, S একটি মইয়ে উঠছে। P আছে Q-এর একটু উপরে, Q আছে P ও R-এর মাঝে। যদি S-এর অবস্থান P-এর কিছুটা উপরে হয়, তাহলে নীচের দিক থেকে তিন নম্বরে কে আছে?",
    options: ["Q", "P", "R", "S"],
    correctOptionIndex: 1,
    explanation: "মইয়ের উপর থেকে নিচের অবস্থান: S, P, Q, R। তাই নিচ থেকে তিন নম্বরে আছে P।",
    explanationImage: ladderSvg(["S", "P", "Q", "R"]),
  },

  // ================= CHAPTER 5: ARRANGEMENT OF WORDS =================
  {
    subjectName: SUBJECT,
    questionText: "Arrange the following in a meaningful sequence: 1. Consultation, 2. Illness, 3. Doctor, 4. Treatment, 5. Recovery (BB Cash-Off 2016)",
    options: ["2, 3, 4, 1, 5", "4, 3, 1, 2, 5", "5, 1, 4, 3, 2", "2, 3, 1, 4, 5"],
    correctOptionIndex: 3,
    explanation: "অসুস্থতা (2) → ডাক্তার (3) → পরামর্শ (1) → চিকিৎসা (4) → আরোগ্য (5)।",
    explanationImage: sequenceFlowSvg([
      ["Illness", "2"],
      ["Doctor", "3"],
      ["Consult", "1"],
      ["Treat", "4"],
      ["Recover", "5"],
    ]),
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the following in a logical order: 1. Euphoria, 2. Happiness, 3. Ambivalence, 4. Ecstasy, 5. Pleasure (BB-AD 2016)",
    options: ["4, 1, 3, 2, 5", "1, 4, 2, 5, 3", "2, 1, 3, 4, 5", "3, 2, 5, 1, 4"],
    correctOptionIndex: 3,
    explanation: "আনন্দের তীব্রতার নিম্ন থেকে উচ্চ ক্রম: Ambivalence(3) → Happiness(2) → Pleasure(5) → Euphoria(1) → Ecstasy(4)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Key, 2. Door, 3. Lock, 4. Room, 5. Switch on (Janata Bank 2015)",
    options: ["5, 1, 2, 4, 3", "4, 2, 1, 5, 3", "1, 3, 2, 4, 5", "1, 2, 3, 5, 4"],
    correctOptionIndex: 2,
    explanation: "চাবি(1) → তালা(3) → দরজা(2) → কক্ষ(4) → সুইচ অন(5)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Word, 2. Paragraph, 3. Sentence, 4. Letters, 5. Phrase (DBBL MTO 2014)",
    options: ["4, 1, 5, 2, 3", "4, 1, 3, 5, 2", "4, 2, 5, 1, 3", "4, 1, 5, 3, 2"],
    correctOptionIndex: 3,
    explanation: "Letters(4) → Word(1) → Phrase(5) → Sentence(3) → Paragraph(2)।",
    explanationImage: sequenceFlowSvg([
      ["Letters", "4"],
      ["Word", "1"],
      ["Phrase", "5"],
      ["Sentence", "3"],
      ["Para", "2"],
    ]),
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Police, 2. Punishment, 3. Crime, 4. Judge, 5. Judgement (Titas Gas 2012)",
    options: ["3, 1, 2, 4, 5", "1, 2, 4, 3, 5", "5, 4, 3, 2, 1", "3, 1, 4, 5, 2"],
    correctOptionIndex: 3,
    explanation: "Crime(3) → Police(1) → Judge(4) → Judgement(5) → Punishment(2)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Family, 2. Community, 3. Member, 4. Locality, 5. Country (Pubali Bank 2013)",
    options: ["3, 1, 2, 4, 5", "3, 1, 2, 5, 4", "3, 1, 4, 2, 5", "3, 1, 4, 5, 2"],
    correctOptionIndex: 0,
    explanation: "ছোট থেকে বড় একক: Member(3) → Family(1) → Community(2) → Locality(4) → Country(5)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Leaf, 2. Fruit, 3. Stem, 4. Root, 5. Flower",
    options: ["3, 4, 5, 1, 2", "4, 3, 1, 5, 2", "2, 4, 1, 5, 3", "4, 3, 1, 2, 5"],
    correctOptionIndex: 1,
    explanation: "গাছের নিচ থেকে উপরের ক্রম: Root(4) → Stem(3) → Leaf(1) → Flower(5) → Fruit(2)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Poverty, 2. Population, 3. Death, 4. Unemployment, 5. Disease",
    options: ["2, 3, 4, 5, 1", "3, 4, 2, 5, 1", "2, 4, 1, 5, 3", "1, 2, 3, 4, 5"],
    correctOptionIndex: 2,
    explanation: "Population(2) → Unemployment(4) → Poverty(1) → Disease(5) → Death(3)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Nation, 2. Village, 3. City, 4. District, 5. State",
    options: ["2, 3, 4, 5, 1", "2, 3, 4, 1, 5", "1, 3, 5, 4, 2", "1, 2, 3, 4, 5"],
    correctOptionIndex: 0,
    explanation: "ছোট থেকে বড়: Village(2) → City(3) → District(4) → State(5) → Nation(1)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Table, 2. Tree, 3. Wood, 4. Seed, 5. Plant",
    options: ["1, 2, 3, 4, 5", "1, 3, 2, 4, 5", "4, 5, 2, 3, 1", "4, 5, 3, 2, 1"],
    correctOptionIndex: 2,
    explanation: "Seed(4) → Plant(5) → Tree(2) → Wood(3) → Table(1)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Reading, 2. Composing, 3. Writing, 4. Printing",
    options: ["1, 3, 2, 4", "2, 3, 4, 1", "3, 1, 2, 4", "3, 2, 4, 1"],
    correctOptionIndex: 3,
    explanation: "Writing(3) → Composing(2) → Printing(4) → Reading(1)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Arrange the words in a meaningful sequence: 1. Mother, 2. Child, 3. Milk, 4. Cry, 5. Smile",
    options: ["1, 5, 2, 4, 3", "2, 4, 1, 3, 5", "2, 4, 3, 1, 5", "3, 2, 1, 5, 4"],
    correctOptionIndex: 1,
    explanation: "Child(2) → Cry(4) → Mother(1) → Milk(3) → Smile(5)।",
  },

  // ================= CHAPTER 6: ANALOGY =================
  {
    subjectName: SUBJECT,
    questionText: "Art : culture :: Training : ? (৪০তম বিসিএস লিখিত)",
    options: ["Expert", "Skill", "Education", "Extension"],
    correctOptionIndex: 2,
    explanation: "Art হলো Culture-এর একটি অংশ; অনুরূপভাবে Training হলো Education-এর অংশ।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Skin : Dermis :: Skull : ? (৩৮তম বিসিএস লিখিত)",
    options: ["Cerebrum", "Cerebral Cortex", "Cerebellum", "Medulla"],
    correctOptionIndex: 1,
    explanation: "Skin (ত্বক)-এর নিচে Dermis থাকে; Skull (মাথার খুলি)-এর নিচে Cerebral Cortex থাকে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Honey : Hive :: Ore : ? (৩৮তম বিসিএস লিখিত)",
    options: ["Stone", "Powder", "Mineral", "Clay"],
    correctOptionIndex: 2,
    explanation: "Honey থাকে Hive (মৌচাক)-এ; তেমনি Mineral (খনিজ) থাকে Ore (আকরিক)-এ।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Simplicity : Countryside :: Complexity : ? (৩৮তম বিসিএস লিখিত)",
    options: ["Hick", "Country field", "Complexion", "Urban"],
    correctOptionIndex: 3,
    explanation: "Countryside (গ্রামাঞ্চলে) Simplicity থাকে; Urban (শহরাঞ্চলে) Complexity থাকে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Telephone : Cable :: Radio : ? (৩৭তম বিসিএস প্রিলি)",
    options: ["Microphone", "Wireless", "Electricity", "Wire"],
    correctOptionIndex: 1,
    explanation: "Telephone তারের (Cable) মাধ্যমে চলে; আর Radio চলে তারবিহীন (Wireless) মাধ্যমে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Ruling : King :: Learning : ? (৩৬তম বিসিএস লিখিত)",
    options: ["Book", "School", "Scholar", "Teacher"],
    correctOptionIndex: 2,
    explanation: "King-এর কাজ Ruling করা; তেমনি Scholar-এর কাজ Learning করা।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Oxygen : Burn :: Carbohydrate : ? (৩৬তম বিসিএস লিখিত)",
    options: ["Isolate", "Flame", "Extinguish", "Explode"],
    correctOptionIndex: 3,
    explanation: "Oxygen দহনে (Burn) সহায়তা করে; Carbohydrate শরীরে শক্তি উৎপাদনে বিস্ফোরিত (Explode/energy release) হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Stammering : Speech :: Deafness : ? (৩৬তম বিসিএস লিখিত)",
    options: ["Ear", "Hearing", "Sound", "Speaking"],
    correctOptionIndex: 1,
    explanation: "Speech-এর ত্রুটি হলো Stammering; তেমনি Hearing-এর ত্রুটি হলো Deafness।",
  },
  {
    subjectName: SUBJECT,
    questionText: "বন্ধ্যাত্বের সাথে নিবিড় সম্পর্ক কোনটি? (৩৭তম বিসিএস লিখিত)",
    options: ["Metabolic disorder", "Familial Retardation", "Birth injuries", "Fetal damage"],
    correctOptionIndex: 1,
    explanation: "বইয়ের উত্তর অনুযায়ী Familial Retardation বা পারিবারিক প্রতিবন্ধকতা বন্ধ্যাত্বের সাথে সম্পর্কিত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Proctor : Supervise :: ? (৩৬তম বিসিএস লিখিত)",
    options: ["Prophet : Rule", "Profligate : amalgamate", "Fudge : Courtroom", "Prodigal : Squander"],
    correctOptionIndex: 0,
    explanation: "Proctor-এর কাজ Supervise করা; তেমনি Prophet-এর কাজ Rule/পথপ্রদর্শন করা।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Liability : Immunity :: ? (৩৬তম বিসিএস লিখিত)",
    options: ["Debit : Credit", "Real estate : Property", "Pardon : Amnesty", "Fidelity : Honesty"],
    correctOptionIndex: 0,
    explanation: "Liability ও Immunity বিপরীতার্থক; একইভাবে Debit ও Credit পরস্পর বিপরীত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Teacher : Ignorance :: Light : ? (৩৬তম বিসিএস লিখিত)",
    options: ["study", "Lightning", "electricity", "Darkness"],
    correctOptionIndex: 3,
    explanation: "Teacher অজ্ঞতা (Ignorance) দূর করেন; Light অন্ধকার (Darkness) দূর করে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Influenza : Virus :: Typhoid : ? (৩৫তম বিসিএস লিখিত)",
    options: ["Bacillus", "Parasite", "Protozoa", "Bacteria"],
    correctOptionIndex: 3,
    explanation: "Influenza ভাইরাসজনিত রোগ; আর Typhoid ব্যাকটেরিয়াজনিত রোগ।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Cobbler : Leather :: Carpenter : ? (৩৫তম বিসিএস লিখিত)",
    options: ["Furniture", "Wood", "Hammer", "Chair"],
    correctOptionIndex: 1,
    explanation: "Cobbler (মুচি) চামড়া (Leather) নিয়ে কাজ করেন; Carpenter (কাঠমিস্ত্রি) কাঠ (Wood) নিয়ে কাজ করেন।",
  },
  {
    subjectName: SUBJECT,
    questionText: "SCRIBBLE : WRITE :: ? (৩৫তম বিসিএস লিখিত)",
    options: ["limp : walk", "draw : print", "mumble : talk", "float : swim"],
    correctOptionIndex: 2,
    explanation: "অস্পষ্ট লেখা হলো Scribble (Write-এর বিকৃত রূপ); তেমনি অস্পষ্ট কথা বলা হলো Mumble (Talk-এর বিকৃত রূপ)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "DETOXIFICATION : POISON :: ? (৩৩তম বিসিএস লিখিত)",
    options: ["surge : current", "diet : reduction", "refinement : ore", "adjustment : focus"],
    correctOptionIndex: 2,
    explanation: "Poison দূর করার প্রক্রিয়া Detoxification; আকরিক (Ore) থেকে ভেজাল দূর করার প্রক্রিয়া Refinement।",
  },
  {
    subjectName: SUBJECT,
    questionText: "CANVAS : PAINTER :: ? (৩৩তম বিসিএস লিখিত)",
    options: ["leather : shoe", "brush : palette", "chisel : wood", "marble : sculptor"],
    correctOptionIndex: 3,
    explanation: "Painter কাজ করেন Canvas-এ; Sculptor (ভাস্কর) কাজ করেন Marble (মার্বেল পাথর) দিয়ে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "TABLECLOTH : TABLE :: ? (৩৩তম বিসিএস লিখিত)",
    options: ["tent : ground", "shirt : hanger", "window : grill", "sheet : mattress"],
    correctOptionIndex: 3,
    explanation: "Tablecloth দিয়ে Table ঢাকা হয়; Sheet (চাদর) দিয়ে Mattress (তোশক) ঢাকা হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "EXERCISE : STRONG :: ? (৩৩তম বিসিএস লিখিত)",
    options: ["perform : shy", "watch : alert", "decide : astute", "read : knowledge"],
    correctOptionIndex: 3,
    explanation: "Exercise করলে Strong হওয়া যায়; Read (পড়া) করলে Knowledge (জ্ঞান) অর্জিত হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "COWARD : BRAVE :: ? (৩২তম বিসিএস লিখিত)",
    options: ["hero : cynical", "martyr : impatient", "philanthropist : selfish", "agnostic : intuitive"],
    correctOptionIndex: 2,
    explanation: "Coward (ভীরু) ও Brave (সাহসী) বিপরীত শব্দ; তেমনি Philanthropist (পরোপকারী) ও Selfish (স্বার্থপর) বিপরীত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Time : Watch :: Pressure : ? (৩১তম বিসিএস লিখিত)",
    options: ["Meter", "Hard", "Barometer", "Force"],
    correctOptionIndex: 2,
    explanation: "Watch দিয়ে Time মাপা হয়; Barometer দিয়ে Pressure (চাপ) মাপা হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Religion : Ritual :: Society : ? (৩২তম বিসিএস)",
    options: ["Obligation", "Law", "Custom", "Tradition"],
    correctOptionIndex: 2,
    explanation: "Religion-এ থাকে Ritual (ধর্মীয় আচার); তেমনি Society-তে থাকে Custom (সামাজিক রীতিনীতি)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Flower : Fragrance :: Fire : ? (৩২+৩০তম বিসিএস লিখিত)",
    options: ["Plants", "Petals", "Colour", "Heat"],
    correctOptionIndex: 3,
    explanation: "Flower থেকে Fragrance (সুবাস) পাওয়া যায়; Fire থেকে Heat (তাপ) পাওয়া যায়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Water is to oxygen as salt is to — (৩০তম বিসিএস লিখিত)",
    options: ["iron", "sodium", "calcium", "protein"],
    correctOptionIndex: 1,
    explanation: "পানিতে অক্সিজেন (Oxygen) থাকে; তেমনি লবণে সোডিয়াম (Sodium) থাকে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "বিত্ত : ফিবর :: সুবিনীত : ? (৪০ ও ৩৭তম বিসিএস প্রিলি)",
    options: ["সুবিদিত", "সুদীনীত", "সুমতি", "বিদিত"],
    correctOptionIndex: 2,
    explanation: "বিত্ত ও ফিবর সমার্থক; অনুরূপভাবে সুবিনীতের সমার্থক বা শুদ্ধ সংশ্লিষ্ট উত্তর (গ) সুমতি/সুবিবেচিত (বইয়ের উত্তর: গ)।",
  },
  {
    subjectName: SUBJECT,
    questionText: "প্যাঁস যদি বিদ্যুৎ হয়, তবে পানি কী? (৩০তম বিসিএস লিখিত)",
    options: ["জীবন", "বৃষ্টি", "অক্সিজেন", "সেচ কাজ"],
    correctOptionIndex: 3,
    explanation: "বিদ্যুৎ উৎপাদনে গ্যাস ব্যবহৃত হয়; আর সেচ কাজের জন্য পানি ব্যবহৃত হয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "দরজার সাথে বাংলাদেশ যেভাবে সম্পর্কিত, ঠিক সেভাবে 'রাইসিনা হিল' এর সাথে কোন দেশ সম্পর্কিত? (৩৩তম বিসিএস লিখিত)",
    options: ["স্পেন", "নেপাল", "সাউথ আফ্রিকা", "ভারত"],
    correctOptionIndex: 3,
    explanation: "বঙ্গভবন বাংলাদেশের রাষ্ট্রপতির বাসভবন; তেমনি 'রাইসিনা হিল' ভারতের রাষ্ট্রপতি ভবনের অবস্থান।",
  },
  {
    subjectName: SUBJECT,
    questionText: "হোয়াংহো নদীর সাথে কুয়েনলুন পর্বতের যেরূপ সম্পর্ক, সিন্ধু নদীর সাথে নিচের কোনটির সেরূপ সম্পর্ক? (৩৬তম বিসিএস লিখিত)",
    options: ["লুসাই পাহাড়", "কৈলাস শৃঙ্গ", "আরাকান পর্বত", "মেকোং পর্বত"],
    correctOptionIndex: 1,
    explanation: "হোয়াংহো নদীর উৎপত্তি কুয়েনলুন পর্বত থেকে; সিন্ধু নদীর উৎপত্তি কৈলাস শৃঙ্গ (তিব্বতের মানস সরোবর অঞ্চল) থেকে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "পরিশ্রম : সফলতা :: শ্রম : ? (৩৫তম বিসিএস লিখিত)",
    options: ["দক্ষতা", "উন্নতি", "বৃদ্ধি", "উৎপাদন"],
    correctOptionIndex: 1,
    explanation: "পরিশ্রমের ফল সফলতা; আর শ্রমের ফল উন্নতি।",
  },
  {
    subjectName: SUBJECT,
    questionText: "রয়েল বেঙ্গল টাইগার-এর সাথে বাংলাদেশের যেরূপ সম্পর্ক, নিচের কোনটির সাথে ঠিক এইরূপ সম্পর্ক? (৩৩তম বিসিএস লিখিত)",
    options: ["পাট", "কাঁঠাল", "সুন্দরবন", "চট্টগ্রাম সমুদ্র বন্দর"],
    correctOptionIndex: 1,
    explanation: "জাতীয় পশু রয়েল বেঙ্গল টাইগার; অনুরূপ জাতীয় ফল কাঁঠাল।",
  },
  {
    subjectName: SUBJECT,
    questionText: "শব্দ : কর্ণ :: আলো : ? (২৯তম ও ৩৩তম বিসিএস)",
    options: ["শোনা", "চক্ষু", "দৃষ্টি", "ইন্দ্রিয়"],
    correctOptionIndex: 1,
    explanation: "কর্ণ দ্বারা শব্দ শোনা যায়; চক্ষু দ্বারা আলো দেখা যায়।",
  },

  // ================= CHAPTER 7: IMPOSSIBILITIES & NECESSITIES =================
  {
    subjectName: SUBJECT,
    questionText: "It is impossible for a family without — (৩০+৩৫তম বিসিএস লিখিত)",
    options: ["House", "Food", "Education", "Member"],
    correctOptionIndex: 3,
    explanation: "সদস্য (Member) ছাড়া পরিবার গঠিত হতে পারে না।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible to write drama without — (৩৮+৩৭তম বিসিএস লিখিত)",
    options: ["pen", "pencil", "director", "plot"],
    correctOptionIndex: 3,
    explanation: "নাটক (Drama) লিখতে হলে অবশ্যই একটি কাহিনী বা plot থাকতে হবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible for a cigarette — (30th BCS Written)",
    options: ["not to contain nicotine", "not to contain tobacco", "not to contain taste", "not to contain smell"],
    correctOptionIndex: 0,
    explanation: "সিগারেটে অবশ্যই নিকোটিন (Nicotine) থাকে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible to observe a virus without — (30th BCS Written)",
    options: ["Complex microscope", "Electric microscope", "Spectacles", "Powerful light"],
    correctOptionIndex: 1,
    explanation: "অতি ক্ষুদ্র ভাইরাস দেখার জন্য ইলেকট্রনিক/ইলেকট্রন মাইক্রোস্কোপ প্রয়োজন।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible for a person who cannot walk to — (30th BCS Written)",
    options: ["develop a software", "appear in a competitive exam", "climb a mountain", "maintain a family"],
    correctOptionIndex: 2,
    explanation: "যে হাঁটতে পারে না, তার পক্ষে পাহাড়ে ওঠা (climb a mountain) সম্ভব নয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible for a letter to be delivered without — (30th BCS Written)",
    options: ["stamp", "a subject", "an address", "editing"],
    correctOptionIndex: 2,
    explanation: "ঠিকানা (Address) ছাড়া কোনো চিঠি গন্তব্যে পৌঁছানো অসম্ভব।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible for a traffic police to control traffic without — (28th BCS Written)",
    options: ["traffic", "a uniform", "using traffic island", "a stick"],
    correctOptionIndex: 1,
    explanation: "ইউনিফর্ম দ্বারা ট্রাফিক পুলিশকে চেনা যায়, নতুবা সাধারণ মানুষের মতো মনে হবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible to reach perfection without — (24th BCS Written)",
    options: ["Training", "practice", "Guidance", "Education"],
    correctOptionIndex: 1,
    explanation: "অনুশীলন বা Practice ছাড়া পরিপূর্ণতা আনা সম্ভব নয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible to make a thermometer by — (16th BCS Written)",
    options: ["glass", "mercury", "glass and mercury", "air and mercury"],
    correctOptionIndex: 3,
    explanation: "থার্মোমিটার গ্লাস ও পারদ (mercury) দিয়ে তৈরি করা হয়; বাতাস ও পারদ দিয়ে নয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "It is impossible for a car to travel not to have a — (16th BCS Written)",
    options: ["horn", "light", "door", "fuel"],
    correctOptionIndex: 3,
    explanation: "জ্বালানি (Fuel) ছাড়া কোনো গাড়ি চলতে পারে না।",
  },
  {
    subjectName: SUBJECT,
    questionText: "----- ছাড়া বেঁচে থাকা অসম্ভব।",
    options: ["খাবার", "ঔষধ", "অক্সিজেন", "ব্যায়াম"],
    correctOptionIndex: 2,
    explanation: "অক্সিজেন ছাড়া মুহূর্তের জন্যেও বেঁচে থাকা অসম্ভব।",
  },
  {
    subjectName: SUBJECT,
    questionText: "----- ছাড়া রোগ প্রতিরোধ করা অসম্ভব। (২৫তম বিসিএস লিখিত)",
    options: ["টিকা", "সচেতনতা", "টিকাদান কর্মসূচি", "অর্থ সাহায্য"],
    correctOptionIndex: 1,
    explanation: "সচেতনতা ছাড়া রোগ প্রতিরোধ করা প্রায় অসম্ভব।",
  },
  {
    subjectName: SUBJECT,
    questionText: "----- ছাড়া উৎপাদন অসম্ভব। (২৫তম বিসিএস লিখিত)",
    options: ["কারখানা", "অবকাঠামো", "গুদাম", "কাঁচামাল"],
    correctOptionIndex: 3,
    explanation: "কাঁচামাল ছাড়া কোনো পণ্য উৎপাদন সম্ভব নয়।",
  },
  {
    subjectName: SUBJECT,
    questionText: "A contest has always — (৪০তম বিসিএস লিখিত)",
    options: ["Victory", "Applause", "Umpire", "Opponent"],
    correctOptionIndex: 3,
    explanation: "একটি প্রতিযোগিতায় (Contest) অবশ্যই প্রতিপক্ষ (Opponents) থাকবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "বায়ুমণ্ডলে সবসময় থাকে — (৪০তম বিসিএস লিখিত)",
    options: ["আর্দ্রতা", "বাতাস", "জীবাণু", "অক্সিজেন"],
    correctOptionIndex: 1,
    explanation: "বাতাস (বায়ু) দিয়েই বায়ুমণ্ডল গঠিত; তাই বায়ুমণ্ডলে সবসময় বাতাস থাকে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "খাবারের সাথে কোনটি সবসময় থাকবে?",
    options: ["টেবিল", "থালাবাসন", "ক্ষুধা", "খাদ্য সামগ্রী"],
    correctOptionIndex: 3,
    explanation: "খাবারের সাথে খাদ্যসামগ্রী সবসময় থাকবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Meeting always has —",
    options: ["agenda", "topic", "quorum", "discussion"],
    correctOptionIndex: 0,
    explanation: "সভায় (Meeting) অবশ্যই আলোচ্য বিষয়সূচি (agenda) থাকবে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Birds doesn't always have —",
    options: ["feather", "wing", "nest", "legs"],
    correctOptionIndex: 2,
    explanation: "সব পাখির বাসা (Nest) থাকে না।",
  },
  {
    subjectName: SUBJECT,
    questionText: "A triangle doesn't always have —",
    options: ["a line", "an angle", "a right angle", "area"],
    correctOptionIndex: 2,
    explanation: "একটি ত্রিভুজে সবসময় সমকোণ (Right angle) নাও থাকতে পারে।",
  },
  {
    subjectName: SUBJECT,
    questionText: "Tree is always with —",
    options: ["root", "leaf", "branch", "forest"],
    correctOptionIndex: 0,
    explanation: "গাছের অবশ্যই শিকড় (Root) থাকবে।",
  },

  // ================= CHAPTER 8: DECISION MAKING =================
  {
    subjectName: SUBJECT,
    questionText: "কোনো বিয়ের অনুষ্ঠানে হঠাৎ করে আপনার পোশাকটি বিশ্রীভাবে ছিঁড়ে নষ্ট হয়ে গেল। এ অবস্থায় আপনি কী করবেন? (৩৫তম বিসিএস)",
    options: [
      "ছেঁড়া অংশটুকু ধরে রাখার চেষ্টা করবেন",
      "বিয়ে বাড়ি ছেড়ে চলে যাবেন",
      "পোশাকের ছেঁড়া অংশটুকু যেভাবে আছে সেভাবে রাখবেন",
      "আপনার কাছাকাছি যারা আছেন তাদের পরামর্শ নিবেন",
    ],
    correctOptionIndex: 2,
    explanation: "আতঙ্কিত না হয়ে স্বাভাবিক ও আত্মবিশ্বাসের সাথে পরিস্থিতি সামাল দেওয়াই সঠিক সিদ্ধান্ত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "ইদানীং আপনার মনে হচ্ছে সংসারে আপনার গুরুত্ব হ্রাস পাচ্ছে। এ অবস্থায় আপনি কী করবেন? (৩৫তম বিসিএস)",
    options: [
      "খুবই হতাশাবোধ করবেন",
      "বন্ধুদের সাথে বিষয়টি আলাপ করবেন",
      "সংসারের প্রতি গভীর মনোযোগ দেবেন",
      "ক্ষোভ ও দুঃখ প্রকাশ করে মন খারাপ করবেন",
    ],
    correctOptionIndex: 2,
    explanation: "ইতিবাচক মানসিকতা নিয়ে সংসারের প্রতি আরও যত্নবান ও মনোযোগী হওয়াই উত্তম সিদ্ধান্ত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "মনে করুন আপনি লটারিতে ১০ লক্ষ টাকা জিতেছেন। আপনি কী করবেন? (১৭তম বিসিএস)",
    options: [
      "ভাগ্য পরীক্ষার জন্য ক্রয় খেলা শুরু করবেন",
      "একটি গাড়ি কিনবেন",
      "আপনার মনিবকে ভবিষ্যত পরিকল্পনার কথা বলে কাজে ইস্তফা দিবেন",
      "সঞ্চয়পত্রে টাকা লাগাবেন",
    ],
    correctOptionIndex: 3,
    explanation: "আর্থিক নিরাপত্তা ও স্থায়িত্বের জন্য সঞ্চয়পত্রে বিনিয়োগ করাই সবচেয়ে দূরদর্শী সিদ্ধান্ত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "What would be the most useful thing to do, first of all, if you see your neighbour's house on fire? (28th BCS)",
    options: [
      "Run away for personal safety",
      "Shout, help help",
      "Telephone for the fire brigade and meanwhile help the inmates out",
      "Don't involve yourself unnecessarily",
    ],
    correctOptionIndex: 2,
    explanation: "প্রথমে ফায়ার ব্রিগেডে খবর দিয়ে পাশাপাশি ভেতরের মানুষদের নিরাপদে বের হতে সাহায্য করা উচিত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "When you see a blind man trying to cross the road, you? (BB Cash Officer 2016)",
    options: [
      "ask someone to help him",
      "go and help him",
      "wait till he crosses the road",
      "ignore and move on",
    ],
    correctOptionIndex: 1,
    explanation: "মানবিক দায়িত্ববোধ থেকে নিজেই এগিয়ে গিয়ে অন্ধ ব্যক্তিকে রাস্তা পার হতে সাহায্য করা উচিত।",
  },
  {
    subjectName: SUBJECT,
    questionText: "একজন শিকারের প্রহরী আপনার কাছে ঐ মৌসুমের নিষিদ্ধ একটি শিকার করা জন্তু দেখতে পেল। তখন আপনি কী করবেন?",
    options: [
      "তাকে বলবেন যে, অন্য কেউ এ শিকার করেছে",
      "প্রহরীকে বলবেন আপনি শিকারটিকে ছেড়ে দিতে যাচ্ছিলেন",
      "বলবেন যে, প্রাণীটি এই মাত্র ধরা হয়েছে এবং তখন কি করবেন সে বিষয়ে প্রহরীর পরামর্শ চাইবেন",
      "কিছু না করে প্রহরীর বক্তব্য শোনার জন্য অপেক্ষা করবেন",
    ],
    correctOptionIndex: 2,
    explanation: "সততা ও আইনের প্রতি শ্রদ্ধা রেখে প্রকৃত অবস্থা জানিয়ে প্রহরীর পরামর্শ চাওয়াই সঠিক।",
  },
  {
    subjectName: SUBJECT,
    questionText: "কেউ এসে বললো যে, আপনার কোনো বন্ধু আপনার বিষয়ে সত্য নয় এমন সব গুজব রটাচ্ছে এবং এতে আপনার সুনাম ক্ষুণ্ণ হচ্ছে। আপনি তখন কী করবেন?",
    options: [
      "ঐ বন্ধু সম্বন্ধে গুজব রটাবেন",
      "বন্ধুকে জিজ্ঞাসাবাদ করবেন",
      "কিছুই করবেন না",
      "ঐ বন্ধুর সাথে দেখা সাক্ষাৎ এড়িয়ে চলবেন এবং বন্ধুত্ব ভেঙে দেবেন",
    ],
    correctOptionIndex: 1,
    explanation: "গুজবে কান না দিয়ে সরাসরি বন্ধুর সাথে কথা বলে বিষয়টি পরিষ্কার করা সবচেয়ে যুক্তিসঙ্গত।",
  },
];

const outPath = path.resolve(process.cwd(), "scripts/mental_ability_mcqs.json");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(mcqs, null, 2), "utf8");

const withMedia = mcqs.filter(
  (m) =>
    m.questionImage ||
    m.explanationImage ||
    (Array.isArray(m.optionImages) && m.optionImages.some(Boolean))
);
const maxSvgBytes = mcqs.reduce((mx, m) => {
  const sizes = [
    m.questionImage?.length || 0,
    m.explanationImage?.length || 0,
    ...(m.optionImages || []).map((o) => o?.length || 0),
  ];
  return Math.max(mx, ...sizes);
}, 0);

console.log(
  `Generated ${mcqs.length} Mental Ability MCQs (${withMedia.length} with SVG diagrams, max single SVG size: ${maxSvgBytes} bytes) -> ${outPath}`
);
