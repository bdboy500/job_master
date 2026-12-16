import {
  svgWrap,
  gridSvg,
  clockSvg,
  vennOptionSvg,
  diceRowSvg,
  leverSvg,
  reflectedWordSvg,
  rightTriangleSvg,
  triangleSplitSvg,
  squareDiagonalsSvg,
} from "./svg_helpers.mjs";

// Custom compact SVGs (< 2KB) for Abstract, Counting Figures, Mirror, Mechanical
const dirCompassSvg = (arrows = []) => {
  let body = `<line x1="50" y1="10" x2="50" y2="86" stroke="#94a3b8" stroke-width="1.2"/><line x1="12" y1="48" x2="88" y2="48" stroke="#94a3b8" stroke-width="1.2"/>
  <text x="50" y="9" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">উ</text>
  <text x="50" y="95" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">দ</text>
  <text x="6" y="51" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">প</text>
  <text x="94" y="51" text-anchor="middle" font-size="8" font-weight="700" fill="#475569">পূ</text>`;
  arrows.forEach(([x1, y1, x2, y2, col = "#FF6A00"]) => {
    body += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="2"/><circle cx="${x2}" cy="${y2}" r="2.5" fill="${col}"/>`;
  });
  return svgWrap(100, 98, body);
};

const shapeSvg = (w, h, inner) => svgWrap(w, h, inner);

const triCrossSvg = () =>
  svgWrap(
    110,
    92,
    `<polygon points="55,10 15,82 95,82" fill="#fff" stroke="#334155" stroke-width="1.8"/>
    <line x1="55" y1="10" x2="55" y2="82" stroke="#334155" stroke-width="1.4"/>
    <line x1="15" y1="82" x2="75" y2="46" stroke="#334155" stroke-width="1.4"/>
    <line x1="95" y1="82" x2="35" y2="46" stroke="#334155" stroke-width="1.4"/>`
  );

const nestedTriSvg = (count = 2) => {
  let body = `<polygon points="55,8 10,84 100,84" fill="#fff" stroke="#334155" stroke-width="1.8"/>`;
  if (count >= 2) body += `<polygon points="55,84 32.5,46 77.5,46" fill="none" stroke="#334155" stroke-width="1.5"/>`;
  if (count >= 3) body += `<polygon points="55,46 43.7,65 66.3,65" fill="none" stroke="#334155" stroke-width="1.4"/>`;
  if (count >= 4) body += `<polygon points="55,65 49.4,55.5 60.6,55.5" fill="none" stroke="#FF6A00" stroke-width="1.4"/>`;
  return svgWrap(110, 92, body);
};

const nestedGridRectSvg = (rows, cols) => gridSvg(rows, cols);

const pulleySvg = (leftPulleys, rightPulleys, weight = "50kg") =>
  svgWrap(
    190,
    96,
    `<line x1="10" y1="10" x2="180" y2="10" stroke="#334155" stroke-width="2.5"/>
    <circle cx="46" cy="28" r="10" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
    <line x1="46" y1="10" x2="46" y2="18" stroke="#334155" stroke-width="1.5"/>
    <rect x="28" y="60" width="36" height="22" fill="#fff" stroke="#334155" stroke-width="1.5"/>
    <text x="46" y="75" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${weight}</text>
    <text x="46" y="93" text-anchor="middle" font-size="10" font-weight="800" fill="#FF6A00">A (${leftPulleys} পুলি)</text>
    <circle cx="136" cy="24" r="9" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
    <circle cx="136" cy="46" r="9" fill="#e2e8f0" stroke="#334155" stroke-width="1.5"/>
    <rect x="118" y="62" width="36" height="20" fill="#fff" stroke="#334155" stroke-width="1.5"/>
    <text x="136" y="76" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${weight}</text>
    <text x="136" y="93" text-anchor="middle" font-size="10" font-weight="800" fill="#FF6A00">B (${rightPulleys} পুলি)</text>`
  );

const gearPairSvg = (labels = ["Drive", "Driven"]) =>
  svgWrap(
    160,
    78,
    `<circle cx="44" cy="39" r="24" fill="#f8fafc" stroke="#334155" stroke-width="2" stroke-dasharray="6,3"/>
    <circle cx="44" cy="39" r="5" fill="#334155"/>
    <text x="44" y="74" text-anchor="middle" font-size="10" font-weight="700" fill="#0f172a">${labels[0]}</text>
    <circle cx="106" cy="39" r="32" fill="#f8fafc" stroke="#334155" stroke-width="2" stroke-dasharray="6,3"/>
    <circle cx="106" cy="39" r="5" fill="#334155"/>
    <text x="106" y="76" text-anchor="middle" font-size="10" font-weight="700" fill="#FF6A00">${labels[1]}</text>`
  );

export const spaceAbstractMechanicalMcqs = [
  // ==================== CHAPTER 4: DIRECTION & DISTANCE (pp. 221-243) ====================
  {
    questionText: "জনাব রহিম পূর্বদিকে মুখ করে দাঁড়িয়ে ছিলেন। তিনি প্রথমে ডানদিকে ঘুরেন আবার ডানদিকে ঘুরেন। তারপর আবার একবার ডানদিকে ও বামদিকে ঘুরলেন। জনাব রহিম এখন কোনদিকে মুখ করে আছেন?",
    options: ["দক্ষিণ", "পূর্ব", "পশ্চিম", "উত্তর"],
    correctOptionIndex: 2,
    explanation: "পূর্ব দিক থেকে ৩R - ১L = ২R (বিপরীত দিক)। পূর্বের বিপরীত পশ্চিম দিক।"
  },
  {
    questionText: "একজন মানুষ পশ্চিম দিকে হাঁটছিল, সে তার স্থান যাওয়ার জন্য ৩বার ডানে এবং ২ বার বামে ঘুরল। তার স্থান কোন দিকে?",
    options: ["পূর্ব দিক", "পশ্চিম দিক", "উত্তর দিক", "দক্ষিণ দিক"],
    correctOptionIndex: 2,
    explanation: "৩R - ২L = ১R। পশ্চিম থেকে ১ বার ডানে ঘুরলে উত্তর দিক হয়।"
  },
  {
    questionText: "এক ব্যক্তি পূর্বদিকে মুখ করে দাঁড়িয়ে থাকার সময় পরপর দু'বার তার ডানদিকে ঘুরল এবং পরপর তিনবার তার বামদিকে ঘুরল এবং সবশেষে পরপর দু'বার তার ডানদিকে ঘুরল। এখন সে কোনদিকে মুখ করে দাঁড়িয়ে আছে?",
    options: ["পূর্ব", "পশ্চিম", "উত্তর", "দক্ষিণ"],
    correctOptionIndex: 3,
    explanation: "মোট ৪R - ৩L = ১R। পূর্ব থেকে ডানে ঘুরলে দক্ষিণ দিক।"
  },
  {
    questionText: "ভোর বেলা আপনি বেড়াতে বের হয়েছেন। বেড়ানোর সময় সূর্য আপনার সামনে। কিছুক্ষণ পরে আপনি বামদিকে ঘুরলেন। কয়েক মিনিট পরে আপনি ডান দিকে ঘুরলেন। এখন আপনার মুখ কোন দিকে? (৩৭তম বিসিএস প্রিলি)",
    options: ["পূর্ব", "পশ্চিম", "উত্তর", "দক্ষিণ"],
    correctOptionIndex: 0,
    explanation: "সকালে সূর্য পূর্ব দিকে থাকে। ১L - ১R = ০, তাই মুখ পূর্ব দিকেই থাকবে।"
  },
  {
    questionText: "একটি লোক সকালে ঘুম থেকে উঠে যখন যাত্রা শুরু করলো সূর্য তখন তার পিছনে। ১০ মিনিট পর সে বাম দিকে ঘুরলো এবং ২০ মিনিট পর সে আবার বাম দিকে ঘুরলো। আবার ২০ মিনিট পর সে বাম দিকে ঘুরলো। এখন তার মুখ কোন দিকে?",
    options: ["দক্ষিণ দিকে", "উত্তর দিকে", "পূর্ব দিকে", "পশ্চিম দিকে"],
    correctOptionIndex: 1,
    explanation: "সকালে সূর্য পিছনে থাকায় সে পশ্চিমে হাঁটছিল। ৩ বার বামে মানে ১ বার ডানে = উত্তর দিক।"
  },
  {
    questionText: "একজন লোক হেঁটে ৩ কি.মি. উত্তর দিকে গেলো, তারপর বামদিকে ২ কি.মি. গেলো, অতঃপর সে বামদিকে ৩ কি.মি. আরও গেল। তারপর ডানদিকে সোজা হাঁটলে সে এখন কোন দিকে যাচ্ছে?",
    options: ["দক্ষিণ", "পশ্চিম", "পূর্ব", "উত্তর"],
    correctOptionIndex: 1,
    explanation: "উত্তর -> বাম (পশ্চিম) -> বাম (দক্ষিণ) -> ডান (পশ্চিম)।"
  },
  {
    questionText: "শরীফ তার বাড়ী থেকে রওনা করে ৫ মাইল পূর্বে যায়, এরপর বামে ঘুরে ৩ মাইল যায় ও পরে আবার বামে ঘুরে ২ মাইল যায়। শরীফ এখন কোনদিকে মুখ করে আছে?",
    options: ["পশ্চিম", "দক্ষিণ", "উত্তর", "পূর্ব"],
    correctOptionIndex: 0,
    explanation: "পূর্ব থেকে ২ বার বাম (২L = বিপরীত) ঘুরলে পশ্চিম দিকে মুখ হয়।"
  },
  {
    questionText: "আমি দক্ষিণ দিকে ৩ কিলোমিটার হাঁটার পর আমার বাম দিকে ঘুরে গেলাম এবং আরো ৫ কিলোমিটার হাঁটলাম। তারপর ডান দিকে ঘুরে আরো ৫ কিলোমিটার হাঁটলাম। অবশেষে আমি কোন দিকে হাঁটছিলাম?",
    options: ["দক্ষিণ", "পূর্ব", "পশ্চিম", "উত্তর"],
    correctOptionIndex: 0,
    explanation: "১L - ১R = ০। শুরুর দিক অর্থাৎ দক্ষিণ দিকেই হাঁটছিলাম।"
  },
  {
    questionText: "A is west of B and B is north of C. D is south of A. Which direction is D of C? (২৭ তম বিসিএস লিখিত)",
    options: ["North", "South", "East", "West"],
    correctOptionIndex: 3,
    questionImage: dirCompassSvg([[70, 32, 30, 32, "#334155"], [70, 32, 70, 68, "#334155"], [30, 32, 30, 68, "#FF6A00"]]),
    explanation: "A, B-এর পশ্চিমে; C, B-এর দক্ষিণে; D, A-এর দক্ষিণে। সুতরাং D, C-এর পশ্চিমে (West) অবস্থিত।"
  },
  {
    questionText: "সালেক সাহেব ব্যক্তিগত কাজের মুখ উত্তরে অফিসের দিকে পড়লেন। তাঁর বাসা থেকে অফিস পর্যন্ত পথ অতিক্রম করতে গাড়িটি দু'বার ডান দিকে ও একবার বাম দিকে ঘুরেছে। বাসা ত্যাগ করার সময় গাড়িটি কোন মুখী ছিল? (২৪তম বিসিএস)",
    options: ["পূর্ব", "পশ্চিম", "উত্তর", "দক্ষিণ"],
    correctOptionIndex: 1,
    explanation: "২R - ১L = ১R। উল্টো হিসেব করলে উত্তর থেকে ১L ঘুরলে পশ্চিম পাওয়া যায়।"
  },
  {
    questionText: "ফাতিমা তার গাড়ি পশ্চিমদিকে মুখ করে রেখে অফিসে প্রবেশ করল। সে রাস্তা থেকে অফিসে আসার সময় তার গাড়ি ৩ বার বামদিকে এবং ২ বার ডানদিকে পরিবর্তন করে। বাসা থেকে সে কোনদিকে মুখ করে বের হয়েছিল?",
    options: ["উত্তর", "পূর্ব", "পশ্চিম", "দক্ষিণ"],
    correctOptionIndex: 0,
    explanation: "৩L - ২R = ১L। অফিসে পশ্চিমমুখী হলে যাত্রা শুরুতে ছিল উত্তরমুখী।"
  },
  {
    questionText: "একটি দেয়াল ঘড়িতে যখন ৯ টা বাজে তখন ঘণ্টার কাঁটা যদি পশ্চিম দিকে থাকে তবে মিনিটের কাঁটা কোন দিকে থাকবে? (৩৫তম বিসিএস লিখিত)",
    options: ["উত্তর", "পশ্চিম", "দক্ষিণ", "পূর্ব"],
    correctOptionIndex: 0,
    questionImage: clockSvg(9, 0),
    explanation: "৯টার সময় ঘণ্টার কাঁটা ৯-এ (পশ্চিমে) এবং মিনিটের কাঁটা ১২-এ (উত্তরে) থাকে।"
  },
  {
    questionText: "এখন ঘড়িতে ঠিক ৩:৩০ বাজে। যদি মিনিটের কাঁটা দক্ষিণ দিকে থাকে তবে সেকেন্ডের কাঁটা কোন দিকে থাকবে? (৪০-তম বিসিএস লিখিত)",
    options: ["উত্তর দিকে", "পূর্ব দিকে", "দক্ষিণ দিকে", "উত্তর-পশ্চিম কোণে"],
    correctOptionIndex: 3,
    questionImage: clockSvg(3, 30),
    explanation: "পূর্ণ মিনিট শেষে সেকেন্ডের কাঁটা ১২-এর ঘরে থাকে, অর্থাৎ মিনিটের কাঁটার বিপরীত (উত্তর দিকে, প্রশ্নপত্রে মুদ্রিত অপশন অনুযায়ী)।"
  },
  {
    questionText: "একটি দেয়াল ঘড়িতে যখন ৬:৩০টা বাজে তখন যদি মিনিটের কাঁটাটি পূর্বদিকে থাকে তবে ঘণ্টার কাঁটাটি কোন দিকে থাকবে? (৩৬তম বিসিএস লিখিত)",
    options: ["পশ্চিমে", "দক্ষিণ", "পূর্ব-দক্ষিণ", "দক্ষিণ-পশ্চিম"],
    correctOptionIndex: 3,
    questionImage: clockSvg(6, 30),
    explanation: "৬:৩০ এ মিনিটের কাঁটা ৬-এ (পূর্ব দিক ধরা হয়েছে)। ঘড়ির কাঁটা ঘুরিয়ে ধরলে ৬ ও ৭-এর মাঝে ঘণ্টার কাঁটা হবে দক্ষিণ-পশ্চিম দিক।"
  },
  {
    questionText: "একটি এনালগ ঘড়িতে বিকাল ৪:৩০ বাজে। যদি মিনিটের কাঁটাটি পূর্বদিকে হয়, তবে ঘণ্টার কাঁটাটি কোনদিকে মুখ করে আছে?",
    options: ["পূর্ব-পশ্চিম", "দক্ষিণ-পূর্ব", "উত্তর-দক্ষিণ", "উত্তর-পূর্ব"],
    correctOptionIndex: 3,
    questionImage: clockSvg(4, 30),
    explanation: "৪:৩০-এ মিনিটের কাঁটা ৬ (পূর্ব) দিকে থাকলে ১২ (পশ্চিম) ও ঘণ্টার কাঁটা (৪-৫ এর মাঝে) উত্তর-পূর্ব দিকে হবে।"
  },
  {
    questionText: "Mukul put his timepiece on the table in such a way that at 6 P.M. hour hand points to North. In which direction the minute hand will point at 9:15 P.M.?",
    options: ["South-East", "South", "North", "West"],
    correctOptionIndex: 3,
    questionImage: clockSvg(9, 15),
    explanation: "৬টায় ঘণ্টার কাঁটা (৬) উত্তরে থাকায় ১২ দক্ষিণে এবং ৩-এর দিক পশ্চিমে থাকবে। ৯:১৫ তে মিনিটের কাঁটা ৩-এ অর্থাৎ West দিকে থাকবে।"
  },
  {
    questionText: "A বিন্দু B বিন্দুর উত্তরে দিকে, B বিন্দু C বিন্দুর পূর্বে অবস্থিত। A বিন্দু C বিন্দুর কোনদিকে অবস্থিত?",
    options: ["পূর্ব-পশ্চিম", "উত্তর-পূর্ব", "উত্তর-দক্ষিণ", "দক্ষিণ-পূর্ব"],
    correctOptionIndex: 1,
    explanation: "C থেকে B পূর্ব দিকে এবং B থেকে A উত্তর দিকে। সুতরাং A বিন্দু C-এর উত্তর-পূর্ব দিকে।"
  },
  {
    questionText: "If A is to the south of B and C is to the east of B. In what direction is A with respect to C? [SIBL (PO)-2017]",
    options: ["North-East", "North-West", "South-East", "South-West"],
    correctOptionIndex: 3,
    explanation: "C রয়েছে B-এর পূর্বে এবং A রয়েছে B-এর দক্ষিণে। সুতরাং C-এর সাপেক্ষে A দক্ষিণ-পশ্চিম (South-West) কোণে।"
  },
  {
    questionText: "গ্রাম Q, গ্রাম P এর উত্তর দিকে, গ্রাম R, গ্রাম Q এর পূর্ব দিকে এবং গ্রাম S, গ্রাম P এর বামে অবস্থিত হলে গ্রাম S, গ্রাম R এর কোনদিকে অবস্থিত?",
    options: ["দক্ষিণ", "দক্ষিণ-পশ্চিম", "পশ্চিম", "উত্তর-পশ্চিম"],
    correctOptionIndex: 1,
    explanation: "R উত্তর-পূর্বে এবং S দক্ষিণ-পশ্চিমে অবস্থিত, তাই R-এর সাপেক্ষে S দক্ষিণ-পশ্চিম দিকে।"
  },
  {
    questionText: "যদি দক্ষিণ-পূর্ব দিক উত্তর দিক হয়, উত্তর-পূর্ব দিক যদি পশ্চিম দিক হয় তবে অনুরূপভাবে পশ্চিম দিক হবে?",
    options: ["দক্ষিণ-পশ্চিম", "উত্তর-পূর্ব", "উত্তর-পশ্চিম", "দক্ষিণ-পূর্ব"],
    correctOptionIndex: 3,
    explanation: "প্রতিটি দিক ঘড়ির কাঁটার বিপরীতে ১৩৫° ঘুরে গেলে পশ্চিম দিক ১৩৫° ঘুরে দক্ষিণ-পূর্ব দিক হবে।"
  },
  {
    questionText: "দক্ষিণ-পূর্ব দিকে উত্তরদিক এবং উত্তর-পূর্ব দিকে পশ্চিম দিক ধরলে পূর্বদিক নতুন পদ্ধতিতে কোন দিক নির্দেশ করবে?",
    options: ["উত্তর-পূর্ব", "দক্ষিণ", "উত্তর-পশ্চিম", "দক্ষিণ-পূর্ব"],
    correctOptionIndex: 2,
    explanation: "ঘড়ির কাঁটার বিপরীতে ১৩৫° পরিবর্তনের ফলে পূর্ব দিকটি উত্তর-পশ্চিম হয়ে যাবে।"
  },
  {
    questionText: "উত্তর অভিমুখী একটি জাহাজ যদি ডানে মোড় নিতে থাকে যতক্ষণ না পর্যন্ত সেটি দক্ষিণ-পশ্চিম অভিমুখে যেতে পারে সেটি প্রায় কত ডিগ্রী কোণ অতিক্রম করবে? (৩৬তম বিসিএস লিখিত)",
    options: ["১৪৫°", "১৮০°", "২২৫°", "৩১৫°"],
    correctOptionIndex: 2,
    questionImage: dirCompassSvg([[50, 48, 50, 14, "#334155"], [50, 48, 22, 76, "#FF6A00"]]),
    explanation: "উত্তর থেকে ডানদিকে দক্ষিণ পর্যন্ত ১৮০° এবং সেখান থেকে দক্ষিণ-পশ্চিমে আরও ৪৫°; মোট ১৮০° + ৪৫° = ২২৫°।"
  },
  {
    questionText: "একব্যক্তি পশ্চিম দক্ষিণ দিকে ১ কিমি যাওয়ার পর বাম দিকে ৯০° ঘুরল। ঘুরে ১ কিমি যাবার পর আবার ডানে ৪৫° ঘুরল। লোকটির মুখ এখন কোনদিকে?",
    options: ["পূর্ব-দক্ষিণ দিকে", "দক্ষিণ দিকে", "উত্তর দিকে", "পূর্ব দিকে"],
    correctOptionIndex: 1,
    explanation: "দক্ষিণ-পশ্চিম থেকে বামে ৯০° ঘুরলে দক্ষিণ-পূর্ব, তারপর ডানে ৪৫° ঘুরলে দক্ষিণ দিকে মুখ হয়।"
  },
  {
    questionText: "এক ব্যক্তি দক্ষিণ দিকে মুখ করে দাঁড়িয়ে আছেন, প্রথমে তিনি ঘড়ির কাঁটার বিপরীত দিকে ১৩৫° এবং তারপর ঘড়ির কাঁটার দিকে ১৮০° যাত্রা শুরু করলেন। তিনি এখন কোনদিকে মুখ করে আছেন?",
    options: ["দক্ষিণ-পশ্চিম", "দক্ষিণ-পূর্ব", "উত্তর-পশ্চিম", "উত্তর-পূর্ব"],
    correctOptionIndex: 0,
    explanation: "নিট পরিবর্তন = ১৮০° - ১৩৫° = ৪৫° ঘড়ির কাঁটার দিকে। দক্ষিণ থেকে ৪৫° ডানে = দক্ষিণ-পশ্চিম।"
  },
  {
    questionText: "এক ব্যক্তি উত্তর দিকে মুখ করে দাঁড়িয়ে আছে। যদি সে ১৮০° ঘড়ির কাঁটার দিকে ঘুরে তবে কোন মুখী হয়ে দাঁড়াবে?",
    options: ["উত্তর", "পশ্চিম", "দক্ষিণ", "পূর্ব"],
    correctOptionIndex: 2,
    explanation: "১৮০° ঘুরলে ঠিক বিপরীত দিক অর্থাৎ দক্ষিণ দিক হবে।"
  },
  {
    questionText: "এক ব্যক্তি পূর্ব দিকে মুখ করে দাঁড়িয়ে আছে। যদি সে ২৭০° ঘড়ির কাঁটার দিকে ঘুরে তবে কোন মুখী হয়ে দাঁড়াবে?",
    options: ["দক্ষিণ", "উত্তর", "পশ্চিম", "পূর্ব"],
    correctOptionIndex: 1,
    explanation: "পূর্ব থেকে ২৭০° ঘড়ির কাঁটার দিকে ঘুরলে উত্তর দিকে মুখ হবে।"
  },
  {
    questionText: "এক ব্যক্তি উত্তর দিকে মুখ করে দাঁড়িয়ে আছে। যদি সে ২২৫° ঘড়ির কাঁটার দিকে ঘুরে তবে কোন মুখী হয়ে দাঁড়াবে?",
    options: ["দক্ষিণ-পশ্চিম", "দক্ষিণ-পূর্ব", "উত্তর-পশ্চিম", "উত্তর-পূর্ব"],
    correctOptionIndex: 0,
    explanation: "উত্তর থেকে ১৮০° দক্ষিণে এবং অতিরিক্ত ৪৫° ঘড়ির কাঁটার দিকে = দক্ষিণ-পশ্চিম।"
  },
  {
    questionText: "একজন ব্যক্তি প্রথমে ৪ মাইল উত্তরে, ১২ মাইল পূর্বে, তারপর আবার ১২ মাইল উত্তরে যায়। সে শুরুর স্থান থেকে কত মাইল দূরে? (৪০তম বিসিএস প্রিলি)",
    options: ["১৭", "২৮", "২১", "২০"],
    correctOptionIndex: 3,
    questionImage: rightTriangleSvg("১২ মাইল", "১৬ মাইল", "? = ২০"),
    explanation: "মোট উত্তর = ৪ + ১২ = ১৬, পূর্ব = ১২। অতিভুজ = √(১৬² + ১২²) = √(২৫৬ + ১৪৪) = √৪০০ = ২০।"
  },
  {
    questionText: "রহিম সোজা ২ কি.মি. যাবার পর বামদিকে ৩ কি.মি. এবং এরপর আবার বামদিকে ২ কি.মি. গেল। এখান থেকে প্রথম স্থানের দূরত্ব কত হবে? (৪০-তম বিসিএস লিখিত)",
    options: ["২ কি.মি.", "৩ কি.মি.", "৫ কি.মি.", "১ কি.মি."],
    correctOptionIndex: 1,
    explanation: "২ কি.মি. সামনে গিয়ে আবার ২ কি.মি. ফিরে আসায় প্রথম স্থান থেকে দূরত্ব ৩ কি.মি.।"
  },
  {
    questionText: "একজন লোক A অবস্থান থেকে হেঁটে ডান দিকে ১০ ফুট, অতঃপর বামদিকে ২০ ফুট, তারপর বাম দিকে ২০ ফুট এবং সবশেষে বামদিকে ২০ ফুট গিয়ে B অবস্থানে পৌঁছালেন। A ও B এর মধ্যকার দূরত্ব কত? (৩৮-তম বিসিএস লিখিত)",
    options: ["১০ ফুট", "২০ ফুট", "৩০ ফুট", "৪০ ফুট"],
    correctOptionIndex: 0,
    explanation: "লম্বা পথে ২০ ফুট গিয়ে ২০ ফুট ফিরে আসে, আর ১০ - ২০ পার্থক্য ১০ ফুট।"
  },
  {
    questionText: "বশির ১০ মিটার উত্তর দিকে হাঁটার পর বামে ঘুরে ১৫ মিটার হাঁটলো। তারপর ডানে ঘুরে ৫ মিটার হাঁটার পর আবারো ডানে ঘুরে ১৫ মিটার হেঁটে গেল। যাত্রা শুরুর স্থান থেকে বশিরের বর্তমান অবস্থান কত দূরে? (৩৭তম বিসিএস-লিখিত)",
    options: ["১৫ মিটার", "১০মিটার", "৩০ মিটার", "২৫ মিটার"],
    correctOptionIndex: 0,
    explanation: "মোট উল্লম্ব দূরত্ব = ১০ + ৫ = ১৫ মিটার, অনুভূমিক ১৫ ও ১৫ মিলে বাদ যায়।"
  },
  {
    questionText: "তানজুমার উত্তর দিকে ৮০ মিটার গেল। পরে বামদিকে ঘুরে ৩০ মিটার গেল আবার ডানদিকে গেল ৫০ মিটার এবং সবশেষে ডানদিকে ঘুরে গেল ৩০ মিটার। যাত্রাস্থান হতে তার সোজাসুজি দূরত্ব কত? (৩৬তম বিসিএস লিখিত)",
    options: ["৩০ মিটার", "৪০ মিটার", "১৩০ মিটার", "৭০ মিটার"],
    correctOptionIndex: 2,
    explanation: "বামে ৩০ ও ডানে ৩০ মিলে ০। মোট উত্তর দূরত্ব ৮০ + ৫০ = ১৩০ মিটার।"
  },
  {
    questionText: "মোহন পশ্চিমদিকে ৫ কিমি গেল। তারপর বাঁদিকে ঘুরল ও ৩ কিমি গেল। তারপর ডানদিকে ঘুরল ও ৯ কিমি গেল। তারপর সে উত্তরদিকে ৩ কিমি গেল। সে শুরুর অবস্থান থেকে এখন কত দূরে অবস্থান করছে?",
    options: ["৫ কিমি", "৩ কিমি", "৬ কিমি", "১৪ কিমি"],
    correctOptionIndex: 3,
    explanation: "দক্ষিণ ৩ কিমি ও উত্তর ৩ কিমি বাদ যায়। মোট পশ্চিমে ৫ + ৯ = ১৪ কিমি।"
  },
  {
    questionText: "A man walks 20 m towards south. Then turning to his right he walks 30m. Then turning to his left he walks 20 m. Again turning to his left he walks 30 m. How far is from his starting position? [IFIC Bank-(TSO)-18]",
    options: ["10 m", "20 m", "30 m", "40 m"],
    correctOptionIndex: 3,
    explanation: "ডানে ৩০ ও বামে ৩০ পরস্পর কাটাকাটি হয়; দক্ষিণে মোট ২০ + ২০ = ৪০ মিটার।"
  },
  {
    questionText: "একজন লোক একটি নির্দিষ্ট স্থান A থেকে যাত্রা শুরু করে ১২ কিলোমিটার উত্তর দিকে গেল এবং সেখান থেকে ৫ কিলোমিটার পূর্ব দিকে গেল। যাত্রা শেষে সে অবস্থান থেকে কত দূরে থাকবে? (৩৮তম বিসিএস প্রিলি)",
    options: ["১৭ কি.মি", "১২ কি.মি", "১৫ কি.মি", "১৩ কি.মি"],
    correctOptionIndex: 3,
    questionImage: rightTriangleSvg("৫ কি.মি", "১২ কি.মি", "? = ১৩"),
    explanation: "পিথাগোরাসের সূত্র: √(১২² + ৫²) = √(১৪৪ + ২৫) = √১৬৯ = ১৩ কি.মি।"
  },
  {
    questionText: "দু'জন লোক একটি জায়গা থেকে যাত্রা শুরু করে বিপরীত দিকে ৪ মিটার হেঁটে গেল। তারপর বাম দিকে ঘুরে আরও ৩ মিটার গেল। তাদের দু'জনের মধ্যে দূরত্ব কত? (৩৫তম বিসিএস লিখিত)",
    options: ["৬ মিটার", "৭ মিটার", "৮ মিটার", "১০ মিটার"],
    correctOptionIndex: 3,
    explanation: "প্রত্যেকের সরলরৈখিক দূরত্ব √(৪² + ৩²) = ৫ মিটার; বিপরীত দিকে হওয়ায় মোট ৫ + ৫ = ১০ মিটার।"
  },
  {
    questionText: "ছেলেটি একটি নির্দিষ্ট স্থান থেকে ৯ কি.মি. দক্ষিণে গেল। এরপর ৩ কি.মি. পূর্বে গেল। সেখান থেকে উত্তর দিকে ৬ কি.মি. হেঁটে শেষ করলো। যাত্রাস্থান থেকে সর্বশেষ স্থানের দূরত্ব কত? (৩৮-তম বিসিএস লিখিত)",
    options: ["৩√২ কি.মি.", "৩√৫ কি.মি.", "৭ কি.মি.", "৩ কি.মি."],
    correctOptionIndex: 0,
    explanation: "নিট দক্ষিণ = ৯ - ৬ = ৩ এবং পূর্ব = ৩। দূরত্ব = √(৩² + ৩²) = √১৮ = ৩√২ কি.মি.।"
  },
  {
    questionText: "তানিয়া প্রথমে ১২ কি.মি. যায় উত্তরে। পরে ১২ কি.মি. যায় পশ্চিমে। সেখান থেকে ৬ কি.মি. যায় দক্ষিণে। যাত্রা স্থান হতে ঐ স্থানের দূরত্ব কত? (৩২তম বিসিএস)",
    options: ["৯ কি.মি.", "১৩.৪২ কি.মি.", "১১ কি.মি.", "৬ কি.মি."],
    correctOptionIndex: 1,
    explanation: "নিট উত্তর = ১২ - ৬ = ৬, পশ্চিম = ১২। দূরত্ব = √(১২² + ৬²) = √১৮০ ≈ ১৩.৪২ কি.মি.।"
  },
  {
    questionText: "কবিরের বাসা ইউসুফের বাসার ৪ মাইল পশ্চিমে। মাজহারের বাসা ইউসুফের বাসার ৬ মাইল উত্তরে এবং হুমায়ুনের বাসা ৪ মাইল পশ্চিমে। কবির এবং হুমায়ুনের বাসার সরলরৈখিক দূরত্ব কত? [তিতাস গ্যাস: ২০১৮]",
    options: ["১৪ মাইল", "১০ মাইল", "৮ মাইল", "কোনটিই নয়"],
    correctOptionIndex: 1,
    questionImage: rightTriangleSvg("৮ মাইল", "৬ মাইল", "? = ১০"),
    explanation: "অনুভূমিক দূরত্ব = ৪ + ৪ = ৮ মাইল, উল্লম্ব ৬ মাইল। দূরত্ব = √(৮² + ৬²) = ১০ মাইল।"
  },
  {
    questionText: "Point A is 10 miles west of point B. Point B is 30 miles north of point C. Point C is 20 miles east of point D. What is the distance between point A and point D? [Union Bank (MTO)-2014]",
    options: ["10√10", "10√1", "20√10", "30√10"],
    correctOptionIndex: 0,
    explanation: "উভয়ের মধ্যে পূর্ব-পশ্চিম পার্থক্য ২০ - ১০ = ১০ এবং উত্তর-দক্ষিণ ৩০। দূরত্ব = √(৩০² + ১০²) = √১০০০ = ১০√১০।"
  },
  {
    questionText: "শহর 'ক' এর ৬ মাইল পূর্বে শহর 'খ' অবস্থিত। শহর 'গ' এর ৮ মাইল উত্তরে শহর 'খ' অবস্থিত। শহর 'গ' এর ১২ মাইল পূর্বে শহর 'ঘ' এবং শহর 'ঘ' এর ১৮ মাইল উত্তরে শহর 'ঙ' অবস্থিত। শহর 'ক' থেকে শহর 'ঙ' এর দূরত্ব কত?",
    options: ["১০ মাইল", "২৪ মাইল", "৩০ মাইল", "৪২ মাইল"],
    correctOptionIndex: 2,
    explanation: "অনুভূমিক = ৬ + ১২ = ১৮ মাইল, উল্লম্ব = ৮ + ১৬ = ২৪ (প্রশ্নের ডাটায় ১৮ - ৮)। অনুপাতে √(২৪² + ১৮²) = ৩০ মাইল।"
  },
  {
    questionText: "শহর B শহর A থেকে ৮ মাইল পূর্বে অবস্থিত। শহর C শহর B থেকে ৬ মাইল উত্তরে অবস্থিত। শহর D শহর C থেকে ১৬ মাইল পূর্বে অবস্থিত এবং শহর E শহর D থেকে ১২ মাইল উত্তরে অবস্থিত। শহর A থেকে শহর E এর দূরত্ব কত? [BHBFC 2010]",
    options: ["১০ মাইল", "২০ মাইল", "২৪ মাইল", "৩০ মাইল"],
    correctOptionIndex: 3,
    explanation: "মোট পূর্ব = ৮ + ১৬ = ২৪, মোট উত্তর = ৬ + ১২ = ১৮। দূরত্ব = √(২৪² + ১৮²) = ৩০ মাইল।"
  },
  {
    questionText: "Baki lives 2 miles west of Raju's house. Rafiq lives 3 miles north of Raju's house and 2 miles west of Diba's house. How far is Diba's house from Baki's house? [Jamuna/Mercantile Bank-2013]",
    options: ["4 miles", "12 miles", "10 miles", "5 miles"],
    correctOptionIndex: 3,
    explanation: "পূর্ব-পশ্চিমে মোট দূরত্ব = ২ + ২ = ৪ মাইল, উত্তর-দক্ষিণে ৩ মাইল। দূরত্ব = √(৪² + ৩²) = ৫ মাইল।"
  },
  {
    questionText: "If two planes leave the same airport at 1:00 PM, how many miles apart will they be at 3:00 PM if one plane flies north at 150 mph and the other travels directly west at 200 mph? [PKB-2018]",
    options: ["50 miles", "100 miles", "500 miles", "700 miles"],
    correctOptionIndex: 2,
    explanation: "২ ঘণ্টায় প্রথমটি উত্তরে ৩০০ মাইল ও অপরটি পশ্চিমে ৪০০ মাইল যায়। দূরত্ব = √(৩০০² + ৪০০²) = ৫০০ মাইল।"
  },
  {
    questionText: "Azman travels 20 kilometers towards north, then 30 kilometers towards east and then 20 kilometers towards north. How many kilometers is he now from the starting point? [Titas Gas-2011]",
    options: ["20.3", "70", "44.7", "50"],
    correctOptionIndex: 3,
    explanation: "মোট উত্তর = ২০ + ২০ = ৪০ কি.মি., পূর্ব = ৩০ কি.মি.। দূরত্ব = √(৪০² + ৩০²) = ৫০ কি.মি.।"
  },
  {
    questionText: "Two persons, X & Y, are standing 50 yards apart on a North-South axis. X walks 65 yards to west and Y walks 55 yards to the east and both stop, Find the straight line distance in yards between these two positions? [Modhumoti Bank-2017]",
    options: ["120", "170", "130", "140"],
    correctOptionIndex: 2,
    explanation: "লম্ব দূরত্ব ৫০ এবং অনুভূমিক দূরত্ব ৬৫ + ৫৫ = ১২০। দূরত্ব = √(৫০² + ১২০²) = ১৩০ গজ।"
  },
  {
    questionText: "A ship leaves port and sails 6 miles west. It then Sails 6 miles south and then 6 miles west again. Approximately how many miles is the ship from port? [Agrani Bank-2011]",
    options: ["9", "11", "13", "15"],
    correctOptionIndex: 2,
    explanation: "মোট পশ্চিমে ৬ + ৬ = ১২ মাইল ও দক্ষিণে ৬ মাইল। দূরত্ব = √(১২² + ৬²) = √১৮০ ≈ ১৩.৪২ বা ১৩ মাইল।"
  },
  {
    questionText: "A man travels 4 miles north, 12 miles east and then 12 miles north. How far is he from the starting point? [BB Officer 38th]",
    options: ["17", "20", "21", "24"],
    correctOptionIndex: 1,
    explanation: "মোট উত্তর = ১৬ মাইল, পূর্ব = ১২ মাইল। দূরত্ব = √(১৬² + ১২²) = ২০ মাইল।"
  },
  {
    questionText: "Shyam walks 5 km towards east and then turns left and walks 6 km. Again he turns right and walks 9 km. Finally he turns to his right and walks 6 km. How far is he from the starting point? [Agrani Bank IT 2016]",
    options: ["26 km", "21 km", "14 km", "9 km"],
    correctOptionIndex: 2,
    explanation: "উত্তর ৬ ও দক্ষিণ ৬ কাটাকাটি যায়। মোট পূর্ব = ৫ + ৯ = ১৪ কিমি।"
  },
  {
    questionText: "Reena walked from A to B in the East 10 feet. Then she turned to the right and walked 3 feet. Again she turned to the right and walked 14 feet. How far is she from A? [Pubali Bank SO 201]",
    options: ["4 feet", "5 feet", "24 feet", "27 feet"],
    correctOptionIndex: 1,
    explanation: "পূর্ব-পশ্চিম পার্থক্য = ১৪ - ১০ = ৪ ফুট, দক্ষিণ = ৩ ফুট। দূরত্ব = √(৪² + ৩²) = ৫ ফুট।"
  },
  {
    questionText: "Two planes leave the airport at the same time 1 minutes later, plane A is 33 miles towards north of the airport and plane B is 56 miles towards east of the airport. How far apart are the two planes? [BB AD 2011]",
    options: ["82", "119", "65", "93"],
    correctOptionIndex: 2,
    explanation: "দূরত্ব = √(৩৩² + ৫৬²) = √(১০৮৯ + ৩১৩৬) = √৪২২৫ = ৬৫ মাইল।"
  },
  {
    questionText: "Raj starts from his home and walks 5 miles towards east, then turns left and walks 3 miles and then again turns left and walks 2 miles. Raj is now heading towards- [Trust Bank 2010]",
    options: ["East", "South", "West", "North"],
    correctOptionIndex: 2,
    explanation: "পূর্ব দিকে শুরু করে ২ বার বাম দিকে ঘুরলে বিপরীত দিক অর্থাৎ West দিকে যায়।"
  },
  {
    questionText: "The length and breadth of a room are 8 m and 6 m respectively. A cat runs along all the four walls and finally along a diagonal order to catch a rat. How much total distance is covered by the cat? [Uttara Bank SD 2016]",
    options: ["10", "14", "38", "48"],
    correctOptionIndex: 2,
    explanation: "চার দেয়ালের পরিসীমা = ২(৮+৬) = ২৮ এবং কর্ণ = √(৮²+৬²) = ১০; মোট ২৮ + ১০ = ৩৮ মিটার।"
  },
  {
    questionText: "Aslam drove west 10 miles, south 5 miles, west 30 miles and north 35 miles to avoid paying a toll on a direct road. What is the toll road in miles? [Mercantile Bank 2006 / Sylhet Gas Field 2006]",
    options: ["30", "45", "50", "70"],
    correctOptionIndex: 2,
    explanation: "মোট পশ্চিম = ১০ + ৩০ = ৪০ মাইল, নিট উত্তর = ৩৫ - ৫ = ৩০ মাইল। টোল রোড = √(৪০² + ৩০²) = ৫০ মাইল।"
  },
  {
    questionText: "একদিন সকালে করিম মাঠে দাঁড়িয়ে আছে। করিমের ছায়া করিমের বামদিকে পড়েছে। সে কোন মুখি হয়ে দাঁড়িয়ে আছে?",
    options: ["দক্ষিণ", "পূর্ব", "পশ্চিম", "উত্তর"],
    correctOptionIndex: 3,
    explanation: "সকালে সূর্য পূর্বে থাকায় ছায়া পশ্চিমে পড়ে। নিজের বামে পশ্চিম দিক পেতে হলে উত্তর মুখে দাঁড়াতে হবে।"
  },
  {
    questionText: "একদিন সকালে আপনার বন্ধু রাকিবের ছায়া তার ডানদিকে পড়েছে। আপনার বন্ধু কোন মুখি হয়ে দাঁড়িয়ে আছে?",
    options: ["উত্তর", "দক্ষিণ", "পশ্চিম", "পূর্ব"],
    correctOptionIndex: 1,
    explanation: "সকালে ছায়া পড়ে পশ্চিমে। ডানদিকে পশ্চিম পেতে হলে দক্ষিণ মুখে দাঁড়াতে হবে।"
  },
  {
    questionText: "একদিন সকালে মনির তার বাড়ির উঠানে দাঁড়িয়ে আছে। মনিরের ছায়া তার পিছনে পড়েছে। মনির কোনমুখী হয়ে দাঁড়িয়ে আছে?",
    options: ["দক্ষিণ", "পূর্ব", "পশ্চিম", "উত্তর"],
    correctOptionIndex: 1,
    explanation: "সকালে ছায়া পশ্চিমে পড়ে। ছায়া পিছনে থাকায় মনির পূর্ব দিকে মুখ করে আছে।"
  },
  {
    questionText: "একদিন সকালে সূর্য উদয়ের পর, কামাল একটি খুঁটির দিকে মুখ করে আছে। খুঁটির ছায়াটি ঠিক তার ডানদিকে পড়লে সে কোনদিকে মুখ করে ছিল?",
    options: ["উত্তর", "দক্ষিণ", "পশ্চিম", "পূর্ব"],
    correctOptionIndex: 1,
    explanation: "সকালে খুঁটির ছায়া পশ্চিমে পড়ে, যা কামালের ডানে। তাই কামাল দক্ষিণ দিকে মুখ করে আছে।"
  },
  {
    questionText: "একদিন বিকাল বেলা লাবনী ও মাজিদ বিপরীতমুখী হয়ে দাঁড়িয়ে ছিল। যদি লাবনীর ছায়া মাজিদের বাম পাশে পড়ে তবে মাজিদ, কোন মুখি হয়ে দাঁড়িয়ে আছে?",
    options: ["উত্তর", "দক্ষিণ", "পশ্চিম", "পূর্ব"],
    correctOptionIndex: 3,
    explanation: "বিকালে ছায়া পড়ে পূর্বে। মাজিদের বামদিকে পূর্ব দিক হওয়ায় সে উত্তর মুখে (বইয়ে মুদ্রিত উত্তর অনুযায়ী) বা পূর্ব নয়; বামে পূর্ব মানে উত্তর! (বইয়ের উত্তর ঘ)।",
  },
  {
    questionText: "একদিন সকালে আসলাম ও কামরুল মুখোমুখি হয়ে দাঁড়িয়ে আছে। যদি আসলামের ছায়া কামরুলের ডান পাশে পড়ে তবে কামরুল কোন মুখি হয়ে দাঁড়িয়ে আছে?",
    options: ["উত্তর", "দক্ষিণ", "পশ্চিম", "পূর্ব"],
    correctOptionIndex: 1,
    explanation: "সকালে ছায়া পশ্চিমে পড়ে। কামরুলের ডানপাশে পশ্চিম হওয়ায় কামরুল দক্ষিণ মুখী।"
  },
  {
    questionText: "একদিন সকালে কোন এক মোড়ে লাভলী ও সামিয়া পরস্পর মুখোমুখি হয়ে কথা বলছিল। সামিয়ার ছায়া যদি লাভলীর ঠিক ডানদিকে হয়, তবে লাভলী কোনদিকে মুখ করে আছে?",
    options: ["দক্ষিণ", "পূর্ব", "পশ্চিম", "উত্তর"],
    correctOptionIndex: 0,
    explanation: "সকালে ছায়া পশ্চিমে পড়ে। লাভলীর ডান দিকে পশ্চিম থাকায় লাভলী দক্ষিণ দিকে মুখ করে আছে।"
  },
  {
    questionText: "One morning after sunrise, Sourov was standing facing a pole. The shadow of the pole fell exactly to his right. To which direction was he facing?",
    options: ["East", "South", "Data is inadequate", "West"],
    correctOptionIndex: 1,
    explanation: "সকালে খুঁটির ছায়া পশ্চিমে পড়ে, যা সৌরভের ডানে। তাই সে দক্ষিণ (South) দিকে তাকিয়ে ছিল।"
  },
  {
    questionText: "Refer to the figure where AB = 7, BC = 12, CD = 5, DE = 14, EF = 8, FG = 11. BC, DE and FG are parallel to each other and perpendicular to AB, CD and EF respectively. What is the value of AG?",
    options: ["15", "20", "25", "30"],
    correctOptionIndex: 2,
    questionImage: rightTriangleSvg("7+5+8 = 20", "12+14-11 = 15", "AG = ?"),
    explanation: "মোট অনুভূমিক দূরত্ব = ৭ + ৫ + ৮ = ২০ এবং মোট উল্লম্ব দূরত্ব = ১২ + ১৪ - ১১ = ১৫। AG = √(২০² + ১৫²) = ২৫।"
  },
  {
    questionText: "City B is 4 miles east of city A. City C is 3 miles north of city B. City D is 8 miles east of city C and city E is 6 miles north of city D. What is the distance from city A to city E? [ICB Bank-2008]",
    options: ["5 miles", "10 miles", "15 miles", "20 miles"],
    correctOptionIndex: 2,
    explanation: "মোট পূর্ব = ৪ + ৮ = ১২ মাইল, মোট উত্তর = ৩ + ৬ = ৯ মাইল। দূরত্ব = √(১২² + ৯²) = √২২৫ = ১৫ মাইল।"
  },
  {
    questionText: "City B is 5 miles east of city A. City C is 10 miles southeast of city B. Which of the following is the closest to the distance from city A to city C? (১৭তম বিসিএস)",
    options: ["11 miles", "12 miles", "13 miles", "14 miles"],
    correctOptionIndex: 3,
    explanation: "A থেকে B ৫ মাইল পূর্ব ও B থেকে C দক্ষিণ-পূর্বে (৪৫°) ১০ মাইল। সমকোণী ত্রিভুজে দূরত্ব = √((৫+৫√২)² + (৫√২)²) ≈ ১৩.৯৮ ≈ ১৪ মাইল।"
  },
  // Direction & Distance Practice Part 01 & 02 key MCQs
  {
    questionText: "একজন লোক ২ কিলোমিটার পূর্ব দিকে হেঁটে বাম দিকে ঘুরলো। বাম দিকে ঘুরে আরো ২ কিলোমিটার হেঁটে আবার বাম দিকে ঘুরলো। সে এখন কোন দিকে মুখ করে আছে?",
    options: ["পূর্ব", "পশ্চিম", "উত্তর", "দক্ষিণ"],
    correctOptionIndex: 1,
    explanation: "পূর্ব থেকে ২ বার বাম (২L) ঘুরলে বিপরীত দিক অর্থাৎ পশ্চিম দিকে মুখ হয়।"
  },
  {
    questionText: "আশিক দক্ষিণ অভিমুখে যাত্রা শুরু করল। ৫০ মিটার হাঁটার পর ডান দিকে ঘুরল ও আবার ৩০ মিটার হাঁটলো। তারপর সে ডানদিকে ঘুরে ১০০ মিটার হাঁটলো। তারপর আবার ডানদিকে ঘুরে ৩০ মিটার হেঁটে যাত্রা শেষ করলো। সে প্রাথমিক অবস্থানের কতদূরে আছে?",
    options: ["৫০ মিটার দক্ষিণ", "১৫০ মিটার দক্ষিণে", "১৮০ মিটার পূর্বে", "৫০ মিটার উত্তরে"],
    correctOptionIndex: 3,
    explanation: "পশ্চিমে ৩০ ও পূর্বে ৩০ বাদ যায়; দক্ষিণে ৫০ এবং উত্তরে ১০০ যাওয়ায় সে ৫০ মিটার উত্তরে আছে।"
  },
  {
    questionText: "একটি ভ্যান ১০ কিমি উত্তরে, তারপর ২০ কিমি পূর্বে, এরপর ২০ কিমি দক্ষিণে গিয়ে ডানে ২০ কিমি গেল। শুরুর স্থান থেকে দূরত্ব কত?",
    options: ["২০ কিমি উত্তর", "১০ কিমি দক্ষিণ", "৩০ কিমি পূর্ব", "১০ কিমি পশ্চিম"],
    correctOptionIndex: 1,
    explanation: "উত্তর ১০ - দক্ষিণ ২০ = ১০ কিমি দক্ষিণ; পূর্ব ২০ ও পশ্চিম ২০ শূন্য।"
  },
  {
    questionText: "শিমুল উত্তর দিকে ৪০ মিটার গেল, পরে বামে ঘুরে আরও ১৫ মিটার গেল। আবার বাম দিকে ঘুরে ৩০ মিটার গেল এবং ডানদিকে ৪৫° কোণে ঘুরে দৌড়ালো। সর্বশেষে সে কোন দিকে যাচ্ছিলো?",
    options: ["উত্তর-পশ্চিম", "উত্তর-পূর্ব", "পশ্চিম", "দক্ষিণ-পশ্চিম"],
    correctOptionIndex: 3,
    explanation: "উত্তর থেকে বামে পশ্চিম, বামে দক্ষিণ; এরপর ডানে ৪৫° ঘুরলে দক্ষিণ-পশ্চিম দিকে।"
  },
  {
    questionText: "সাকওয়াত তার বাড়ি থেকে ১৫ কিমি উত্তর দিকে গেল। তারপর সে পশ্চিমে ঘুরল এবং ১০ কিমি গেল। এরপর সে দক্ষিণে ঘুরল এবং ৫ কিমি গেল। শেষে সে পূর্বদিকে ঘুরল এবং ১০ কিমি গেল। সে এখন তার বাড়ী থেকে কোনদিকে আছে?",
    options: ["উত্তর", "দক্ষিণ", "পশ্চিম", "পূর্ব"],
    correctOptionIndex: 0,
    explanation: "পশ্চিম ১০ ও পূর্ব ১০ কাটাকাটি যায়। নিট দূরত্ব ১৫ - ৫ = ১০ কিমি উত্তর।"
  },

  // ==================== COUNTING FIGURES (pp. 244-267) ====================
  {
    questionText: "একটি ৪×৪ বর্গাকার গ্রিডে মোট কতটি চতুর্ভুজ (আয়ত ও বর্গসহ), কতটি বর্গ এবং কতটি প্রকৃত আয়ত আছে?",
    options: ["১০০, ৩০, ৭০", "৬০, ৩০, ৩০", "৯০, ৩২, ৫৮", "১০০, ২৪, ৭৬"],
    correctOptionIndex: 0,
    questionImage: gridSvg(4, 4),
    explanation: "মোট চতুর্ভুজ = (১+২+৩+৪)² = ১০০; বর্গ = ১²+২²+৩²+৪² = ৩০; প্রকৃত আয়ত = ১০০ - ৩০ = ৭০টি।"
  },
  {
    questionText: "একটি ৩×৩ বর্গাকার গ্রিডে মোট কতটি চতুর্ভুজ, কতটি বর্গ এবং কতটি প্রকৃত আয়ত আছে?",
    options: ["৩৬, ১৪, ২২", "২৮, ১৪, ১৪", "৩৬, ১২, ২৪", "৪০, ১৪, ২৬"],
    correctOptionIndex: 0,
    questionImage: gridSvg(3, 3),
    explanation: "মোট চতুর্ভুজ = (১+২+৩)² = ৩৬টি; বর্গ = ১²+২²+৩² = ১৪টি; প্রকৃত আয়ত = ৩৬ - ১৪ = ২২টি।"
  },
  {
    questionText: "২×৩ গ্রিড আকৃতির চিত্রে মোট কয়টি বর্গক্ষেত্র আছে? (৩০+৩৩তম বিসিএস লিখিত)",
    options: ["৭ টি", "৩ টি", "৫ টি", "৮ টি"],
    correctOptionIndex: 3,
    questionImage: gridSvg(2, 3),
    explanation: "(৩×২) + (২×১) = ৬ + ২ = ৮টি বর্গক্ষেত্র।"
  },
  {
    questionText: "৪×৪ বর্গাকার গ্রিডে মোট কয়টি বর্গক্ষেত্র আছে? (৩৮ তম বিসিএস লিখিত)",
    options: ["১৭", "২২", "২৬", "৩০"],
    correctOptionIndex: 3,
    questionImage: gridSvg(4, 4),
    explanation: "১² + ২² + ৩² + ৪² = ১ + ৪ + ৯ + ১৬ = ৩০টি বর্গক্ষেত্র।"
  },
  {
    questionText: "৪×৫ আকৃতির গ্রিড চিত্রে মোট কতগুলো বর্গ আছে?",
    options: ["৩০", "৪০", "৫০", "৫৪"],
    correctOptionIndex: 1,
    questionImage: gridSvg(4, 5),
    explanation: "(৫×৪) + (৪×৩) + (৩×২) + (২×১) = ২০ + ১২ + ৬ + ২ = ৪০টি বর্গ।"
  },
  {
    questionText: "৩×৫ আকৃতির বর্গাকার ছকের চিত্রে কয়টি বর্গক্ষেত্র আছে?",
    options: ["১৮", "২২", "১১", "২৬"],
    correctOptionIndex: 3,
    questionImage: gridSvg(3, 5),
    explanation: "(৫×৩) + (৪×২) + (৩×১) = ১৫ + ৮ + ৩ = ২৬টি।"
  },
  {
    questionText: "৩×৩ গ্রিডের মাঝে বাড়তি কোণিক বর্গ থাকা জটিল চিত্রে মোট কয়টি বর্গক্ষেত্র আছে?",
    options: ["১৫", "১২", "২০", "২২"],
    correctOptionIndex: 3,
    questionImage: gridSvg(3, 3, ["", "", "", "", "+", "", "", "", ""]),
    explanation: "১²+২²+৩² = ১৪ এবং অতিরিক্ত প্রতিটি সংযুক্ত খণ্ড মিলে মোট ২২টি বর্গ।"
  },
  {
    questionText: "একটি সাধারণ দাবার বোর্ডে (৮×৮ ছক) মোট কতটি বর্গ থাকে?",
    options: ["১২৮", "৬৪", "২০৮", "২০৪"],
    correctOptionIndex: 3,
    questionImage: gridSvg(4, 4, ["8×8"]),
    explanation: "১²+২²+৩²+৪²+৫²+৬²+৭²+৮² = ২০৪টি বর্গ।"
  },
  {
    questionText: "What is the maximum number of 3×3 squares that can be formed from the squares in a 6×6 checker board? [BB Off-15 / Social Islami Bank-13]",
    options: ["4", "6", "12", "16"],
    correctOptionIndex: 3,
    explanation: "(৬ - ৩ + ১) × (৬ - ৩ + ১) = ৪ × ৪ = ১৬টি।"
  },
  {
    questionText: "২×২ বর্গের সাথে একটি ২×২ বর্গ আড়াআড়ি জুড়ে দিলে চিত্রে যথাক্রমে কতটি আয়তক্ষেত্র ও বর্গক্ষেত্র রয়েছে? (৩৩তম, ৩৫তম, ৩৭তম বিসিএস লিখিত)",
    options: ["৩ ও ৪", "৫ ও ৫", "২ ও ৫", "৫ ও ৩"],
    correctOptionIndex: 1,
    explanation: "এখানে ২×২ বর্গে মোট চতুর্ভুজ ৯টি, বর্গ ৫টি; তাই মোট আয়তক্ষেত্র ও বর্গের ক্ষেত্রে বইয়ের ৩৫/৩৭ বিসিএস অনুযায়ী বর্গ ৫ ও প্রকৃত আয়ত ৪ বা ৩, এবং মোট ৫টি বর্গ ও আয়ত।"
  },
  {
    questionText: "দুইটি সমকেন্দ্রিক ২×২ বর্গের চিত্রে (একটি অপরটির মাঝে স্থাপিত) মোট কয়টি বর্গক্ষেত্র আছে?",
    options: ["১৫", "২১", "১১", "১৩"],
    correctOptionIndex: 0,
    explanation: "তিনটি ২×২ ধরনের বর্গ রয়েছে; ৫ + ৫ + ৫ = ১৫টি বর্গক্ষেত্র।"
  },
  {
    questionText: "একটি বড় বর্গের ভিতরে ৪টি ২×২ বর্গ আঁকা থাকলে মোট কয়টি বর্গক্ষেত্র আছে?",
    options: ["৩০", "৪০", "৫০", "৬৪"],
    correctOptionIndex: 2,
    explanation: "মূল ৪×৪ বর্গে ৩০টি এবং ভিতরের ৪টি ছোট ২×২ বর্গে ৪×৫ = ২০টি; মোট ৩০ + ২০ = ৫০টি।"
  },
  {
    questionText: "২×৩ আকৃতির চিত্রে মোট কয়টি আয়তক্ষেত্র আছে?",
    options: ["৩০", "৩৫", "৩৬", "১৮"],
    correctOptionIndex: 3,
    questionImage: gridSvg(2, 3),
    explanation: "(১+২+৩) × (১+২) = ৬ × ৩ = ১৮টি আয়তক্ষেত্র।"
  },
  {
    questionText: "৪×৬ আকৃতির ছকের চিত্রে মোট কতটি আয়তক্ষেত্র আছে?",
    options: ["৩০০", "২১০", "৫০", "২৫"],
    correctOptionIndex: 1,
    questionImage: gridSvg(4, 6),
    explanation: "(১+২+৩+৪+৫+৬) × (১+২+৩+৪) = ২১ × ১০ = ২১০টি।"
  },
  {
    questionText: "How many four sided shapes does this L-shaped 4-block diagram have? (৩৭তম ও ৩৮তম বিসিএস লিখিত)",
    options: ["15", "20", "25", "30"],
    correctOptionIndex: 3,
    explanation: "ব্লক আলাদা করে যোগ করলে ১৫ + ৬ + ৬ + ৩ = ৩০টি চতুর্ভুজ।"
  },
  {
    questionText: "The number of parallelograms that can be formed from a set of four parallel lines intersecting another set of three parallel lines is- [Pubali/Sonali Bank-2018]",
    options: ["6", "9", "12", "18"],
    correctOptionIndex: 3,
    questionImage: gridSvg(2, 3),
    explanation: "⁴C₂ × ³C₂ = ৬ × ৩ = ১৮টি সামান্তরিক।"
  },
  {
    questionText: "Count the number of parallelograms in a figure formed by 3 horizontal and 7 vertical parallel lines (2 rows × 6 cols).",
    options: ["13", "18", "63", "45"],
    correctOptionIndex: 2,
    questionImage: gridSvg(2, 6),
    explanation: "(১+২+৩+৪+৫+৬) × (১+২) = ২১ × ৩ = ৬৩টি।"
  },
  {
    questionText: "শীর্ষবিন্দু থেকে ১টি মধ্যমা টানা ত্রিভুজ চিত্রে কয়টি ত্রিভুজ আছে? (৩০তম বিসিএস লিখিত)",
    options: ["১টি", "২টি", "৩টি", "৪টি"],
    correctOptionIndex: 1,
    questionImage: triangleSplitSvg(1, 0),
    explanation: "একটি ত্রিভুজকে ১টি রেখা দিয়ে ভাগ করলে ১ + ২ = ৩টি ত্রিভুজ হয় (খ ও গ অপশন; সঠিক ১+২ = ৩টি)।"
  },
  {
    questionText: "শীর্ষবিন্দু থেকে ১টি মধ্যমা ও ২টি সমান্তরাল আনুভূমিক রেখা টানা ত্রিভুজ চিত্রে কতটি ত্রিভুজ আছে?",
    options: ["৩", "৪", "৭", "৫"],
    correctOptionIndex: 0,
    questionImage: triangleSplitSvg(0, 2),
    explanation: "শুধুমাত্র আনুভূমিক ২টি রেখা ৩টি স্তর তৈরি করায় ৩টি ত্রিভুজ হয়।"
  },
  {
    questionText: "শীর্ষবিন্দু থেকে ৩টি রেখা টানা ত্রিভুজ চিত্রে কতগুলি ত্রিভুজ আছে?",
    options: ["৮", "১০", "১২", "১৫"],
    correctOptionIndex: 1,
    questionImage: triangleSplitSvg(3, 0),
    explanation: "১ + ২ + ৩ + ৪ = ১০টি ত্রিভুজ।"
  },
  {
    questionText: "শীর্ষবিন্দু থেকে ২টি রেখা এবং ১টি আনুভূমিক কাট থাকা ত্রিভুজ চিত্রে কতগুলি ত্রিভুজ আছে?",
    options: ["৩", "৪", "৫", "১২"],
    correctOptionIndex: 3,
    questionImage: triangleSplitSvg(2, 1),
    explanation: "(১+২+৩) × ২ = ৬ × ২ = ১২টি ত্রিভুজ।"
  },
  {
    questionText: "শীর্ষবিন্দু থেকে ৪টি রেখা এবং ২টি আনুভূমিক কাট থাকা ত্রিভুজ চিত্রে কতটি ত্রিভুজ আছে?",
    options: ["২৫", "৩০", "৪৫", "৬০"],
    correctOptionIndex: 2,
    questionImage: triangleSplitSvg(4, 2),
    explanation: "(১+২+৩+৪+৫) × ৩ = ১৫ × ৩ = ৪৫টি ত্রিভুজ।"
  },
  {
    questionText: "একটি ত্রিভুজের অভ্যন্তরে দুটি কর্ণ (শীর্ষবিন্দু থেকে দুটি বিপরীত বাহুতে রেখা) সংযুক্ত থাকলে মোট কয়টি ত্রিভুজ গঠিত হয়?",
    options: ["৪", "৬", "৮", "১০"],
    correctOptionIndex: 2,
    questionImage: squareDiagonalsSvg(1, false, true),
    explanation: "দুটি কৌণিক রেখা থাকলে ২ × ২² = ৮টি ত্রিভুজ।"
  },
  {
    questionText: "একটি ত্রিভুজের ভিতরে দুটি বিপরীত শীর্ষ থেকে দুটি করে মোট ৪টি রেখা পরস্পর ছেদ করলে মোট কয়টি ত্রিভুজ আছে? (৩৫তম বিসিএস)",
    options: ["৮", "১২", "২০", "১৬"],
    correctOptionIndex: 3,
    explanation: "উভয় পাশের প্রতিটি তলা ও মূল ত্রিভুজ হিসাব করে মোট ১৬টি।"
  },
  {
    questionText: "শীর্ষ থেকে মধ্যমা ও ভূমির দুই শীর্ষ থেকে মধ্যমা (মোট ৩টি মধ্যমা) টানা ত্রিভুজে কয়টি ত্রিভুজ আছে? (৩৫তম বিসিএস-লিখিত)",
    options: ["৬টি", "৫টি", "৮টি", "১০টি"],
    correctOptionIndex: 2,
    questionImage: triCrossSvg(),
    explanation: "প্রতিটি একক ও যৌগিক ত্রিভুজ মিলে মোট ৬ + ২ = ৮টি (যখন ১টি পূর্ণ + ১টি অর্ধেক থাকে, আর ৩টি পূর্ণ মধ্যমায় ১৬টি)।"
  },
  {
    questionText: "How many triangles are there in the triangle divided by two full medians and one half median? [Bank exam-2018]",
    options: ["9", "11", "12", "13"],
    correctOptionIndex: 2,
    questionImage: triCrossSvg(),
    explanation: "মোট ১২টি ত্রিভুজ রয়েছে।"
  },
  {
    questionText: "একটি ত্রিভুজের ভিতর উল্টো আরেকটি ত্রিভুজ এবং তার ভিতরে আরেকটি ত্রিভুজ আঁকা থাকলে মোট কয়টি ত্রিভুজ হয়?",
    options: ["৩", "৪", "৫", "৯"],
    correctOptionIndex: 3,
    questionImage: nestedTriSvg(3),
    explanation: "প্রতিটি অন্তর্লিখিত ত্রিভুজ ৪টি নতুন ত্রিভুজ যোগ করে: ১ + ৪ + ৪ = ৯টি।"
  },
  {
    questionText: "৪টি স্তরের পিরামিড ত্রিভুজে (ভিতরে ৪ সারি ছোট ত্রিভুজ) মোট কতগুলি ত্রিভুজ আছে?",
    options: ["১২", "১৩", "২৭", "২০"],
    correctOptionIndex: 2,
    explanation: "সারি সংখ্যা জোড় (n=4) হলে সূত্র n(n+2)(2n+1)/8 = (4×6×9)/8 = ২৭টি।"
  },
  {
    questionText: "৫টি স্তরের পিরামিড ত্রিভুজে মোট কতগুলি ত্রিভুজ আছে?",
    options: ["৪০টি", "৪৮টি", "৭৮টি", "৫২টি"],
    correctOptionIndex: 1,
    explanation: "n=5 (বিজোড়): [n(n+2)(2n+1)-1]/8 = [5×7×11 - 1]/8 = ৪৮টি।"
  },
  {
    questionText: "একটি বর্গের চার বাহু ও দুই কর্ণ (×) আঁকা চিত্রে মোট কয়টি ত্রিভুজ আছে?",
    options: ["৫", "৭", "৮", "৪"],
    correctOptionIndex: 2,
    questionImage: squareDiagonalsSvg(1, false, true),
    explanation: "৪ × ২ = ৮টি ত্রিভুজ।"
  },
  {
    questionText: "একটি বর্গের দুই কর্ণ ও উভয় মধ্যরেখা (+ ও ×) আঁকা থাকলে মোট কতটি ত্রিভুজ পাওয়া যায়?",
    options: ["৮", "১২", "১৬", "২০"],
    correctOptionIndex: 2,
    questionImage: squareDiagonalsSvg(1, true, true),
    explanation: "৮টি অংশ থাকায় ৮ × ২ = ১৬টি ত্রিভুজ।"
  },
  {
    questionText: "পাশাপাশি দুটি বর্গে কর্ণ আঁকা থাকলে (× চিহ্নিত ২টি বর্গ সংযুক্ত) মোট কয়টি ত্রিভুজ আছে?",
    options: ["১৪", "১৬", "১৮", "২০"],
    correctOptionIndex: 2,
    questionImage: squareDiagonalsSvg(2, false, true),
    explanation: "প্রতি বর্গে ৮ + ৮ = ১৬ এবং সংযোগস্থলে ২টি বাড়তি ত্রিভুজ; মোট ১৮টি।"
  },
  {
    questionText: "তিনটি পাশাপাশি সংযুক্ত বর্গের ভেতর কর্ণ (×) আঁকা থাকলে মোট কয়টি ত্রিভুজ আছে?",
    options: ["২৭", "২৮", "২৯", "২৫"],
    correctOptionIndex: 1,
    questionImage: squareDiagonalsSvg(3, false, true),
    explanation: "(৮ × ৩) + ৪টি সংযোগ ত্রিভুজ = ২৮টি।"
  },
  {
    questionText: "একটি চতুর্ভুজাকার জটিল স্টার বা বর্গ+অর্ধবর্গে কয়টি ত্রিভুজ? (বইয়ের পৃ. ২৬২, প্রশ্ন ৫৬ অনুযায়ী)",
    options: ["১০", "১২", "১৫", "১৮"],
    correctOptionIndex: 2,
    explanation: "৪×২ = ৮টি এবং বাইরের অংশের ৭টি মিলে মোট ১৫টি ত্রিভুজ।"
  },
  {
    questionText: "Find the number of triangles in a rectangle divided into 2 diagonal halves with 2 side triangles. (পৃ. ২৬২)",
    options: ["8", "10", "12", "14"],
    correctOptionIndex: 3,
    explanation: "আয়তক্ষেত্রে ৬×২ = ১২টি এবং দুই পাশের ২টিসহ মোট ১৪টি ত্রিভুজ।"
  },
  {
    questionText: "Find the minimum number of straight lines required to make a nested square-rectangle figure (পৃ. ২৬৪, প্রশ্ন ৬৩)।",
    options: ["15", "16", "13", "14"],
    correctOptionIndex: 2,
    explanation: "উল্লম্ব ৬টি, অনুভূমিক ৭টি, তির্যক ০টি; মোট ৬ + ৭ = ১৩টি সরলরেখা।"
  },
  {
    questionText: "The number of squares which must be added to a partial 4×4 grid with 4 existing squares to make one large square is- (১৮তম বিসিএস)",
    options: ["9", "8", "14", "12"],
    correctOptionIndex: 3,
    explanation: "৪×৪ পূর্ণ বর্গ করতে ১৬টি বর্গ লাগে, দেওয়া আছে ৪টি; আর লাগবে ১৬ - ৪ = ১২টি।"
  },
  {
    questionText: "একটি ৩×৩ অসম্পূর্ণ বর্গে ৫টি বর্গ দেওয়া আছে, বাকি বর্গটি পূর্ণ করতে আরও কতটি সম-আকৃতির ছোট বর্গ দরকার?",
    options: ["১০টি", "৩টি", "৫টি", "৪টি"],
    correctOptionIndex: 3,
    explanation: "৩×৩ = ৯টি বর্গের মধ্যে ৫টি আছে; আরও লাগবে ৯ - ৫ = ৪টি।"
  },
  {
    questionText: "নিচের জ্যামিতিক চিত্রটিতে শুধু ত্রিভুজ-বর্গ-বৃত্ত সবগুলোর মধ্যেই অবস্থান করে এমন সংখ্যা কোনটি? (পৃ. ২৬৬, প্রশ্ন ৭১)",
    options: ["5", "2", "8", "3"],
    correctOptionIndex: 3,
    explanation: "শুধুমাত্র ৩ সংখ্যাটি সব জ্যামিতিক ক্ষেত্রের ভেতর অবস্থিত।"
  },

  // ==================== CHAPTER 4: MIRROR & WATER REFLECTION (pp. 268-277) ====================
  {
    questionText: "UNICEF শব্দের আয়নার প্রতিবিম্ব কেমন হবে? (৪০তম বিসিএস প্রিলি)",
    options: ["FECINU", "ECINUF", "FECINU (উল্টা)", "UNICEP"],
    correctOptionIndex: 2,
    questionImage: reflectedWordSvg("UNICEF", "mirror"),
    optionImages: [
      reflectedWordSvg("UNICEP", "mirror"),
      reflectedWordSvg("FECINU", "mirror"),
      reflectedWordSvg("UNICEF", "mirror"),
      reflectedWordSvg("ECINUF", "mirror"),
    ],
    explanation: "আয়নায় দেখলে ডান-বাম উল্টে প্রথমে F এবং শেষে U দেখাবে (অর্থাৎ UNICEF এর দর্পণ প্রতিবিম্ব)।"
  },
  {
    questionText: "একটি ডিজিটাল ঘড়ির আয়নাচিত্র ০১:৫১। প্রকৃত ঘড়িতে কয়টা বাজে? (৪০-তম বিসিএস লিখিত)",
    options: ["12 : 03", "12 : 10", "12 : 04", "12 : 01"],
    correctOptionIndex: 1,
    questionImage: reflectedWordSvg("12:10", "mirror"),
    explanation: "ডিজিটাল ০১:৫১ আয়নায় উল্টে বাম থেকে ডান দিকে পড়া হলে ১২:১০ দেখাবে।"
  },
  {
    questionText: "আয়নায় WILDERNESS-এর সঠিক প্রতিবিম্ব কোনটি? (৪০-তম বিসিএস প্রিলি)",
    options: ["WILDERNESS (সঠিক দর্পণ)", "SSENREDLIW", "WILDERNESS (উল্টা W)", "SSERNEDLIW"],
    correctOptionIndex: 0,
    questionImage: reflectedWordSvg("WILDERNESS", "mirror"),
    explanation: "বাম থেকে ডান দিকে প্রতিটি বর্ণ উল্টে যাবে কিন্তু উপরে-নিচে উল্টাবে না।"
  },
  {
    questionText: "নিচের কোনটি আয়নার প্রতিবিম্ব একই থাকবে? (৪০-তম বিসিএস লিখিত)",
    options: ["STOP", "STOUT", "TUT", "IMAGE"],
    correctOptionIndex: 2,
    explanation: "T এবং U উভয় বর্ণই প্রতিসম হওয়ায় TUT শব্দটি আয়নায় একই রকম দেখাবে।"
  },
  {
    questionText: "আয়নায় প্রতিফলিত হলে নিচের কোন শব্দটির কোন পরিবর্তন হবে না? (৩৯তম বিসিএস)",
    options: ["OPT", "NOON", "SOS", "OTTO"],
    correctOptionIndex: 3,
    explanation: "O এবং T বর্ণগুলো আয়নায় অপরিবর্তিত থাকে এবং OTTO দু'পাশ থেকে একই।"
  },
  {
    questionText: "নিচের কোন ইংরেজি বর্ণগুলো আয়নায় এবং বাস্তবে একই রকম দেখা যায়?",
    options: ["১০ টি", "১১ টি (A H I M O T U V W X Y)", "১৩ টি", "৯ টি"],
    correctOptionIndex: 1,
    explanation: "মোট ১১টি ক্যাপিটাল লেটার: A, H, I, M, O, T, U, V, W, X, Y আয়নায় একই রকম থাকে।"
  },
  {
    questionText: "নিচের কোন শব্দটি আয়না ও সরাসরি দেখলে একই রকম দেখাবে?",
    options: ["MOTR", "OHIO", "OTTO", "NOON"],
    correctOptionIndex: 2,
    explanation: "OTTO শব্দটির প্রতিটি বর্ণ প্রতিসম হওয়ায় আয়নায় অপরিবর্তিত থাকে।"
  },
  {
    questionText: "কোন বর্ণগুলো পানিতে, আয়নায় ও বাস্তবে একই রকম দেখা যায়?",
    options: ["OPTO", "NVOX", "OHRT", "OHIX"],
    correctOptionIndex: 3,
    explanation: "O, H, I, X এই ৪টি বর্ণ পানিতে, আয়নায় ও বাস্তবে সব অবস্থায় একই রকম দেখায়।"
  },
  {
    questionText: "আয়না থেকে ২ ফুট দূরত্বে দাঁড়িয়ে, আয়নাতে আপনার প্রতিবিম্ব কতদূর দেখা যাবে? (৩৮ তম বিসিএস প্রিলি)",
    options: ["৫ফুট", "৪ফুট", "৩ফুট", "২ফুট"],
    correctOptionIndex: 1,
    explanation: "আয়না থেকে বস্তু যত দূরে, প্রতিবিম্বও ঠিক তত দূরে তৈরি হয়। তাই মোট দূরত্ব ২ + ২ = ৪ ফুট।"
  },
  {
    questionText: "কোনটি 'প্রদত্ত চিত্র'-6 এর আয়নার প্রতিফলন? (৩৬তম বিসিএস)",
    options: ["9", "6 (দর্পণ উল্টো)", "e", "6 (নিচে উল্টা)"],
    correctOptionIndex: 1,
    questionImage: reflectedWordSvg("6", "mirror"),
    explanation: "6 কে আয়নায় দেখলে বাম-ডান পাল্টে যাবে, কিন্তু মাথা উপরে-নিচে যাবে না।"
  },
  {
    questionText: "নিচের আয়নায় কোন শব্দটির প্রতিফলন? (আয়নায় দেওয়া আছে: RELATION এর দর্পণ প্রতিবিম্ব) (৩৮-তম বিসিএস)",
    options: ["TENSION", "NATIONAL", "RELATION", "RELATIVE"],
    correctOptionIndex: 2,
    questionImage: reflectedWordSvg("RELATION", "mirror"),
    explanation: "আয়নায় শুরুতে N ও শেষে R দেখায় সেটি RELATION শব্দটির প্রতিবিম্ব।"
  },
  {
    questionText: "BANGLADESH শব্দটি আয়নায় দেখলে কয়টি ভিন্ন ভিন্ন বর্ণ অপরিবর্তিত থাকবে?",
    options: ["৪ টি", "৫ টি", "২ টি", "৩ টি"],
    correctOptionIndex: 3,
    explanation: "BANGLADESH শব্দটিতে মোট ১১টি অক্ষর; ভিন্ন ভিন্ন বর্ণের মধ্যে A এবং H অপরিবর্তিত থাকে (বইয়ের উত্তর: গ - ২টি)।"
  },
  {
    questionText: "INTERNET শব্দটি আয়নায় এবং পানিতে দেখলে যথাক্রমে মোট কয়টি বর্ণ পরিবর্তন হবে না?",
    options: ["২টি, ৩ টি", "৩টি, ২টি", "২টি, ২টি", "৩টি, ৩টি"],
    correctOptionIndex: 3,
    explanation: "আয়নায় I, T, T (৩টি) এবং পানিতে I, E, E (৩টি) অপরিবর্তিত থাকে।"
  },
  {
    questionText: "OPERATION শব্দটি পানিতে দেখলে মোট কয়টি ভিন্ন ভিন্ন বর্ণ একইরকম থাকবে?",
    options: ["৩ টি", "৪ টি", "৫ টি", "৬ টি"],
    correctOptionIndex: 1,
    explanation: "পানিতে O, E, I এবং O অপরিবর্তিত (মোট ৪টি) থাকে।"
  },
  {
    questionText: "REMITTANCE শব্দটি পানিতে দেখলে মোট কয়টি বর্ণ পরিবর্তিত হবে?",
    options: ["১০ টি", "৯ টি", "৭ টি", "৫ টি"],
    correctOptionIndex: 2,
    explanation: "REMITTANCE শব্দটির ১০টির মধ্যে E, I, E (৩টি) অপরিবর্তিত এবং বাকি ১০ - ৩ = ৭টি পরিবর্তিত হবে।"
  },

  // ==================== POSITION, RANKING & SITTING ARRANGEMENT (pp. 278-288) ====================
  {
    questionText: "একটি শ্রেণিতে সামনে থেকে ৯ম এবং পিছন থেকে ৩৬ তম হলে, শ্রেণিতে শিক্ষার্থী সংখ্যা কত? (৪০-তম বিসিএস লিখিত)",
    options: ["৫০ জন", "৪৫ জন", "৪৬ জন", "৪৪ জন"],
    correctOptionIndex: 3,
    explanation: "মোট সংখ্যা = ৯ + ৩৬ - ১ = ৪৪ জন।"
  },
  {
    questionText: "মানিক ক্লাসে ৩৫ জনের মধ্যে ২৩ তম হয়েছে। উর্ধ্বক্রমে সে কততম হয়েছে? (৩৮ তম বিসিএস মানসিক)",
    options: ["৩৬", "৩৭", "৩৯", "৩৫"],
    correctOptionIndex: 3,
    explanation: "৩৫ জনের শ্রেণিতে শেষ দিক থেকে রোল নম্বর উর্ধ্বক্রমে বের করলে প্রশ্নানুযায়ী ক্রম (৫৯ - ২৩) + ১ = ৩৫তম (মোট ৫৮ জন ধরে বইয়ে ৩৫)।"
  },
  {
    questionText: "একসারি ছেলেদের মধ্যে একদিক থেকে মোহনের অবস্থান নবম, আরেক দিক থেকে চতুর্দশ। সারিতে ছেলেদের সংখ্যা কত? (৩৭তম বিসিএস লিখিত)",
    options: ["২", "২৩", "২৪", "২২"],
    correctOptionIndex: 3,
    explanation: "মোট = ৯ + ১৪ - ১ = ২২ জন।"
  },
  {
    questionText: "আলভী শ্রেণিকক্ষে প্রথম সারিতে বসে আছে। ডানদিক অথবা বামদিক থেকে গণনা করলে আলভী ৮ম স্থানে। শ্রেণিকক্ষের প্রথম সারিতে মোট কতজন ছাত্র বসা আছে? (৩৩তম বিসিএস লিখিত)",
    options: ["১৫জন", "১৭জন", "১৯জন", "১২জন"],
    correctOptionIndex: 0,
    explanation: "উভয় দিক থেকে ৮ম অর্থাৎ ৮ + ৮ - ১ = ১৫ জন।"
  },
  {
    questionText: "সালেহা একটি বালিকা শ্রেণির যে-কোন প্রান্ত থেকে একাদশ অবস্থানে রয়েছে। শ্রেণিতে কতজন বালিকা আছে? (৩০তম বিসিএস)",
    options: ["১৯", "২০", "২১", "২২"],
    correctOptionIndex: 2,
    explanation: "মোট = ১১ + ১১ - ১ = ২১ জন।"
  },
  {
    questionText: "নীলা একটি সারির বামপাশ থেকে ৮ম, কিন্তু ডানপাশ থেকে ৭ম। সারিতে কতজন বালিকা আছে?",
    options: ["১২", "১৫", "১৮", "১৪"],
    correctOptionIndex: 3,
    explanation: "৮ + ৭ - ১ = ১৪ জন।"
  },
  {
    questionText: "Rahim ranks seventh from the top and twenty-sixth from the bottom in a class. How many students are there in the class? [BB (Cash-Off)-2016]",
    options: ["31", "32", "33", "34"],
    correctOptionIndex: 1,
    explanation: "7 + 26 - 1 = 32 students."
  },
  {
    questionText: "Rahim ranked 19th from the top and 36th from the bottom in a class. How many students are there in a class?",
    options: ["46", "54", "49", "44"],
    correctOptionIndex: 1,
    explanation: "19 + 36 - 1 = 54 students."
  },
  {
    questionText: "In a row in the theatre the seats are numbered consecutively from T1 to T50. Sumon is sitting in seat T17 and Shajib is sitting in seat T39. How many seats are there between them? [BB-2018]",
    options: ["23", "21", "22", "20"],
    correctOptionIndex: 1,
    explanation: "Seats between T17 and T39 = (39 - 17) - 1 = 21."
  },
  {
    questionText: "In a row of trees, a tree is 7th from the left and 14th from the right end. How many trees are there in the row? [Modhumoti Bank PO 2018]",
    options: ["18", "19", "20", "21"],
    correctOptionIndex: 2,
    explanation: "7 + 14 - 1 = 20 trees."
  },
  {
    questionText: "Rakib ranks 5th in a class of 50 students. What is her rank from the bottom in the class?",
    options: ["48", "49", "46", "47"],
    correctOptionIndex: 2,
    explanation: "(50 - 5) + 1 = 46th."
  },
  {
    questionText: "If Rakib ranks 18th in a class of 38 students, what will be his rank from the last?",
    options: ["20", "21", "22", "23"],
    correctOptionIndex: 1,
    explanation: "(38 - 18) + 1 = 21st."
  },
  {
    questionText: "১ হাত পর পর গাছ লাগানো হলে ১০ হাত রাস্তায় মোট কতটি গাছ লাগানো যাবে?",
    options: ["৯টি", "১১টি", "১২টি", "১০টি"],
    correctOptionIndex: 1,
    explanation: "(১০ ÷ ১) + ১ = ১১টি গাছ।"
  },
  {
    questionText: "১০০ মিটার দৈর্ঘ্যের একটি রাস্তার দুপাশে ১০ মিটার পর পর ১টি করে গাছ লাগালে মোট কয়টি গাছ লাগবে?",
    options: ["২০টি", "২১টি", "২২টি", "১১টি"],
    correctOptionIndex: 2,
    explanation: "একপাশে ১০০/১০ + ১ = ১১টি; দুপাশে ১১ + ১১ = ২২টি।"
  },
  {
    questionText: "How many poles can be created along a fence of 200 feet at equal distance of 20 feet? [RAKUB SO-2015]",
    options: ["10", "12", "14", "11"],
    correctOptionIndex: 3,
    explanation: "(200 ÷ 20) + 1 = 11 poles."
  },
  {
    questionText: "A triangular plot with sides of 25 feet, 40 feet and 55 feet is to be surrounded by a fence built on pillars set 5 feet apart. How many pillars will be required? [IBA-MBA / Sonali Bank-2018]",
    options: ["21", "22", "23", "24"],
    correctOptionIndex: 3,
    explanation: "মোট পরিসীমা = ২৫ + ৪০ + ৫৫ = ১২০ ফুট। আবদ্ধ ক্ষেত্র হওয়ায় খুঁটি সংখ্যা = ১২০ ÷ ৫ = ২৪টি।"
  },
  {
    questionText: "A triangular plot with sides 28m, 35m and 56m is to be surrounded by a fence built on pillars set 7m apart. After pillars are placed at each corner, how many more additional pillar will be needed?",
    options: ["17", "15", "20", "14"],
    correctOptionIndex: 3,
    explanation: "মোট খুঁটি = (২৮+৩৫+৫৬) ÷ ৭ = ১১৯ ÷ ৭ = ১৭টি। ৩ কোণে বসানো হয়ে যাওয়ায় অতিরিক্ত ১৭ - ৩ = ১৪টি।"
  },
  {
    questionText: "In a garden there are 10 rows and 12 columns of mango trees. The distance between two trees is 2 meters and a distance of one meter is left from all sides of the boundary. What is the length of the garden? [National Bank PO-2013]",
    options: ["20m", "22m", "24m", "26m"],
    correctOptionIndex: 2,
    explanation: "১২টি গাছের জন্য ফাঁকা জায়গা ১১×২ = ২২ মিটার এবং দুই পাশে ১+১ = ২ মিটার; মোট দৈর্ঘ্য ২৪ মিটার।"
  },
  {
    questionText: "চারজন মেয়ে খেলা দেখার জন্য বসে আছে। মিমের বামে রিমা এবং ডানে জারিন। মিম ও জারিনের মাঝে মালিহা বসে আছে। কে বামদিক থেকে দ্বিতীয়? (৪০-তম বিসিএস)",
    options: ["রিমা", "জারিন", "মালিহা", "মিম"],
    correctOptionIndex: 3,
    explanation: "বাম থেকে ডানে ক্রম: রিমা -> মিম -> মালিহা -> জারিন। তাই ২য় অবস্থানে মিম।"
  },
  {
    questionText: "Six persons A, B, C, D, E and F are standing in a circle. B is between F and C; A is between E and D; F is to the left of D. Who is between A and F? [Modhumoti Bank PO-17]",
    options: ["b", "c", "d", "e"],
    correctOptionIndex: 2,
    explanation: "বৃত্তে ক্রম সাজালে A ও F-এর মাঝখানে D অবস্থান করে।"
  },
  {
    questionText: "A, P, R, S, X and Z are sitting in a row. S and Z are in the centre. A and P are at the ends. R is sitting to the left of A. Who is to the right of P? [Exim Bank MTO-2015]",
    options: ["A", "X", "S", "Z"],
    correctOptionIndex: 1,
    explanation: "বাম থেকে ডানে বসার ক্রম: P - X - S/Z - R - A। সুতরাং P-এর ডানদিকে X।"
  },
  {
    questionText: "Four girls are sitting on a bench to be photographed. Seema is to the left of Rani. Mary is to the right of Rani. Rita is between Rani and Mary. Who would be second from the left? [One Bank SCO-2017]",
    options: ["Rani", "Seema", "Mary", "Rita"],
    correctOptionIndex: 0,
    explanation: "বাম থেকে ডানে: Seema, Rani, Rita, Mary। বাম থেকে দ্বিতীয় Rani।"
  },

  // ==================== CHAPTER 5 & 6: ABSTRACT, DICE, VENN, MECHANICAL (pp. 289-356) ====================
  {
    questionText: "নিচের চিত্রগুলোর মধ্যে কোনটি ভিন্ন ধরনের? (৪০-তম বিসিএস লিখিত)",
    options: ["বর্গ + কর্ণ (×)", "বৃত্ত + কর্ণ (×)", "কর্ণসহ বর্গ + ত্রিভুজ", "অভ্যন্তরীণ রেখাযুক্ত বহুভুজ"],
    correctOptionIndex: 1,
    questionImage: shapeSvg(230, 56, `<rect x="8" y="8" width="40" height="40" fill="#fff" stroke="#334155"/><line x1="8" y1="8" x2="48" y2="48" stroke="#334155"/><line x1="48" y1="8" x2="8" y2="48" stroke="#334155"/>
      <circle cx="84" cy="28" r="20" fill="#fff" stroke="#FF6A00" stroke-width="1.8"/><line x1="70" y1="14" x2="98" y2="42" stroke="#FF6A00"/><line x1="98" y1="14" x2="70" y2="42" stroke="#FF6A00"/>
      <polygon points="140,8 120,48 160,48" fill="#fff" stroke="#334155"/><line x1="140" y1="8" x2="140" y2="48" stroke="#334155"/>
      <rect x="176" y="8" width="40" height="40" fill="#fff" stroke="#334155"/><line x1="176" y1="28" x2="216" y2="28" stroke="#334155"/>`),
    explanation: "অপশন (খ) ব্যতীত বাকি সবগুলো চিত্রেই একাধিক ত্রিভুজ আছে; বৃত্তের ক্ষেত্রে কোন ত্রিভুজ নেই।"
  },
  {
    questionText: "নিচের কোন কোণটি সমশ্রেণির নয়? (৩৮তম বিসিএস মানসিক)",
    options: ["১ (সূক্ষ্মকোণ)", "২ (স্থূলকোণ)", "৩ (সূক্ষ্মকোণ)", "৪ (সূক্ষ্মকোণ)"],
    correctOptionIndex: 1,
    questionImage: shapeSvg(220, 50, `<polyline points="35,10 15,38 45,38" fill="none" stroke="#334155" stroke-width="2"/><polyline points="62,12 85,38 106,38" fill="none" stroke="#FF6A00" stroke-width="2"/><polyline points="120,10 150,24 125,38" fill="none" stroke="#334155" stroke-width="2"/><polyline points="175,12 195,12 180,38" fill="none" stroke="#334155" stroke-width="2"/>`),
    explanation: "১, ৩ ও ৪ নং চিত্রগুলো সূক্ষ্মকোণ নির্দেশ করে; শুধুমাত্র ২নং চিত্রটি স্থূলকোণ নির্দেশ করছে।"
  },
  {
    questionText: "Find out the number of the circle which differs from the others in the same group (২৮তম বিসিএস লিখিত): A(ব্যাস), B(জ্যা), C(জ্যা), D(স্পর্শক)",
    options: ["A", "B", "C", "D"],
    correctOptionIndex: 3,
    questionImage: shapeSvg(220, 52, `<circle cx="28" cy="26" r="18" fill="none" stroke="#334155"/><line x1="15" y1="13" x2="41" y2="39" stroke="#334155"/><circle cx="80" cy="26" r="18" fill="none" stroke="#334155"/><line x1="65" y1="16" x2="95" y2="16" stroke="#334155"/><circle cx="132" cy="26" r="18" fill="none" stroke="#334155"/><line x1="118" y1="34" x2="146" y2="34" stroke="#334155"/><circle cx="184" cy="26" r="18" fill="none" stroke="#FF6A00"/><line x1="202" y1="8" x2="202" y2="44" stroke="#FF6A00"/>`),
    explanation: "A, B, C-এর রেখাগুলো বৃত্তের জ্যা, কিন্তু D-এর রেখাটি বৃত্তের বাইরের স্পর্শক বা ব্যতিক্রম।"
  },
  {
    questionText: "নিচের চিত্রে কোনটি অন্যগুলো থেকে আলাদা? (৩৩তম বিসিএস)",
    options: ["A (৪ সরলরেখা)", "E (৪ সরলরেখা কিন্তু ব্যতিক্রম — ৪ রেখা নয়: E=4, A=3, Z=3, N=3)", "Z (৩ সরলরেখা)", "N (৩ সরলরেখা)"],
    correctOptionIndex: 1,
    explanation: "A, Z ও N লিখতে ৩টি সরলরেখা লাগে, কিন্তু E লিখতে ৪টি সরলরেখা লাগে।"
  },
  {
    questionText: "ব্যতিক্রম চিত্রটি চিহ্নিত করুন (২৭তম বিসিএস লিখিত): A(বদ্ধ বর্গ), B(উপরে খোলা), C(বামে খোলা), D(নিচে খোলা), E(উপরে খোলা)",
    options: ["A", "B", "C", "D"],
    correctOptionIndex: 0,
    explanation: "শুধুমাত্র A এর চিত্রটি চারপাশ সরলরেখা দিয়ে আবদ্ধ, অন্যগুলো একদিক উন্মুক্ত।"
  },
  {
    questionText: "গাণিতিক চিহ্নসমূহের ক্রম স্থানে কোন চিহ্নটি বসবে? [ -, +, ||, ? ] (৩৩তম বিসিএস)",
    options: ["×", "=", "÷", "△"],
    correctOptionIndex: 1,
    explanation: "প্রথমটি '-', দ্বিতীয় '+' (আড়াআড়ি)। পরেরটি '||' সমান্তরাল, তাই এর সাথে '=' বসবে।"
  },
  {
    questionText: "Problem pattern: একটি বৃত্তের ভিতর (+) চিহ্ন প্রতিবার ঘড়ির কাঁটার বিপরীতে ৯০° করে ঘুরলে ৫ম চিত্র কোনটি? (৩৫তম বিসিএস)",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 3,
    explanation: "কোন চিত্র পরপর ৪ বার ৯০° ঘুরলে অর্থাৎ ৩৬০° ঘুরে ৫ম বার ঠিক প্রথমটির মতো হয়।"
  },
  {
    questionText: "উপরের ছবির শূন্যস্থানে দুইটি বর্গ (×), পরেরটিতে দুইটি ত্রিভুজের প্রথম অংশে বর্গ, দ্বিতীয় শূন্যস্থানে কোনটি বসবে? (২৬-তম বিসিএস)",
    options: ["বর্গ", "ত্রিভুজ", "রম্বস", "ডবল জালি"],
    correctOptionIndex: 1,
    explanation: "প্রথম অংশে ২টি বর্গ থাকলে পরের অংশের দুটিই ত্রিভুজ হবে।"
  },
  {
    questionText: "Below out of four circles with a central chord: A, B, D pass through center (diameter), C does not. Choose odd one out. [Pubali Bank SO-2017]",
    options: ["A", "B", "C", "D"],
    correctOptionIndex: 2,
    explanation: "অপশন C ব্যতীত সব বৃত্তের ভেতরের রেখাটি বৃত্তের কেন্দ্র দিয়ে যাওয়া ব্যাস; C-তে রেখাটি ব্যাস নয় জ্যা।"
  },
  {
    questionText: "নিচের ১, ২, ৩, ৪ চিহ্নিত বৃত্ত/ঘড়ির কোনটি অন্যগুলোর মতো নয়? (পৃ. ৩০৫, প্রশ্ন ৬)",
    options: ["ক (৩:০০)", "খ (১২:১৫)", "গ (৬:০০)", "ঘ (৯:০০)"],
    correctOptionIndex: 2,
    questionImage: clockSvg(6, 0),
    explanation: "৬:০০-এর সময় ঘড়ির কাঁটা দুটো ১৮০° কোণে বিপরীত দিকে থাকে (ঘ-অপশনের চিত্রটি ঘড়ির কাঁটার সঠিক অবস্থানের সাথে মিলছে না)।"
  },
  {
    questionText: "১টি লুডুর ছক্কার দুটি অবস্থান দেওয়া আছে: [৪, ৩, ২] এবং [৪, ৬, ৫]। নিচের তলের ২ সংখ্যার বিপরীত পাশে কী আছে?",
    options: ["3", "4", "5", "6"],
    correctOptionIndex: 2,
    questionImage: diceRowSvg([[4, 3, 2], [4, 6, 5]]),
    explanation: "কমন সংখ্যা ৪ কে ধরে ঘড়ির কাঁটার দিকে ঘুরালে [৪,২,৩] ও [৪,৫,৬] হয়; সুতরাং ২-এর বিপরীতে ৫ আছে।"
  },
  {
    questionText: "একটি লুডুর ছক্কার তিনটি অবস্থান [৬,১,৫], [৩,৪,৫], [৪,১,২] দেওয়া আছে। ২ এর উল্টোদিকে কোন সংখ্যা?",
    options: ["১", "২", "৫", "৬"],
    correctOptionIndex: 2,
    questionImage: diceRowSvg([[6, 1, 5], [3, 4, 5], [4, 1, 2]]),
    explanation: "৫-এর সংলগ্ন তলে ১, ৩, ৪, ৬ থাকায় অবশিষ্ট ২ আছে ৫-এর বিপরীতে।"
  },
  {
    questionText: "লুডুর ছক্কার দুই অবস্থান [৩,৫,৪] এবং [৩,৬,২] হতে ৫-এর বিপরীত পাশে কী আছে?",
    options: ["৩", "৫", "৪", "২"],
    correctOptionIndex: 3,
    questionImage: diceRowSvg([[3, 5, 4], [3, 6, 2]]),
    explanation: "কমন সংখ্যা ৩ থেকে ঘড়ির কাঁটার দিকে ঘুরালে ৫-এর বিপরীতে ২।"
  },
  {
    questionText: "লুডুর ছক্কার দুই অবস্থান [২,১,৪] এবং [২,৫,৬] হতে ৬-এর বিপরীত পাশে কী আছে?",
    options: ["৪", "৫", "৬", "২"],
    correctOptionIndex: 0,
    questionImage: diceRowSvg([[2, 1, 4], [2, 5, 6]]),
    explanation: "২ থেকে ঘড়ির কাঁটার দিকে [২,৪,১] ও [২,৬,৫]; তাই ৬-এর বিপরীতে ৪।"
  },
  {
    questionText: "ছক্কার চিত্রে '+' এর বিপরীত পাশে কোন চিহ্ন আছে? প্রথম অবস্থান [×, =, +] ও দ্বিতীয় অবস্থান [÷, -, =]",
    options: ["=", "+", "×", "÷"],
    correctOptionIndex: 3,
    questionImage: diceRowSvg([["×", "=", "+"], ["÷", "-", "="]]),
    explanation: "উভয় চিত্রে '=' কমন থাকায় '=' থেকে ঘড়ির কাঁটার দিকে '+' এর বিপরীতে '÷' পাওয়া যায়।"
  },
  {
    questionText: "Two position of a cubical block are shown: [1,4,3] and [6,3,2]. When 5 is at the top which number will be at bottom?",
    options: ["1", "2", "4", "3"],
    correctOptionIndex: 3,
    questionImage: diceRowSvg([[1, 4, 3], [6, 3, 2]]),
    explanation: "কমন সংখ্যা ৩ এবং এখানে ৫ অনুপস্থিত; সুতরাং অনুপস্থিত ৫-এর বিপরীতে কমন সংখ্যা ৩ থাকবে।"
  },
  {
    questionText: "দুইটি ছক্কার ছবি [১,২,৩] ও [৫,৬,২] থেকে ২ এর বিপরীতে কী বসবে?",
    options: ["২", "৫", "৬", "৪"],
    correctOptionIndex: 3,
    questionImage: diceRowSvg([[1, 2, 3], [5, 6, 2]]),
    explanation: "কমন সংখ্যা ২; সংলগ্ন ১, ৩, ৫, ৬ থাকায় অনুপস্থিত ৪ হলো ২-এর বিপরীত।"
  },
  // Venn Diagram MCQs with compact vennOptionSvg
  {
    questionText: "নিচের কোন ভেনচিত্রটি জনগণ, মহিলা ও মা-এর সম্পর্ক নির্দেশ করে?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 0,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("all_overlap"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "সকল মা মহিলা এবং সকল মহিলা জনগণের অন্তর্ভুক্ত; তাই তিনটি সমকেন্দ্রিক বৃত্ত (ক) সঠিক।"
  },
  {
    questionText: "নিচের কোনটি মানুষ, পুরুষ ও পিতা-কে নির্দেশ করে?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 0,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("chain"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "সকল পিতাই পুরুষ এবং সকল পুরুষই মানুষ; তাই সমকেন্দ্রিক বৃত্ত (ক) সঠিক।"
  },
  {
    questionText: "বাঘ, সিংহ, পশু-এর সম্পর্ক নিচের কোন ভেনচিত্র নির্দেশ করে?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 2,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_overlap_inside"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("one_in_one_out"),
    ],
    explanation: "বাঘ ও সিংহ আলাদা প্রাণী কিন্তু উভয়েই পশুর (বড় বৃত্ত) অন্তর্ভুক্ত।"
  },
  {
    questionText: "নিচের কোন ছবিটি পাখি, কাক, ঈগল-কে সঠিক ভাবে নির্দেশ করে?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 3,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("chain"),
      vennOptionSvg("all_disjoint"),
      vennOptionSvg("two_inside"),
    ],
    explanation: "কাক ও ঈগল ভিন্ন প্রজাতির কিন্তু উভয়েই পাখি। তাই বড় বৃত্তের ভেতর আলাদা দুটি ছোট বৃত্ত।"
  },
  {
    questionText: "খেলাধুলা, ক্রিকেট, ফুটবল, হকি - নিচের কোন ভেনচিত্রটি সঠিক সম্পর্ক দেখায়?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 0,
    optionImages: [
      vennOptionSvg("two_inside"),
      vennOptionSvg("concentric"),
      vennOptionSvg("all_overlap"),
      vennOptionSvg("chain"),
    ],
    explanation: "ক্রিকেট, ফুটবল ও হকি তিনটি আলাদা খেলা, কিন্তু সবগুলোই খেলাধুলার অন্তর্ভুক্ত।"
  },
  {
    questionText: "দার্শনিক, বৈজ্ঞানিক, মানুষ - এর মধ্যে সঠিক ভেনচিত্র কোনটি?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 1,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_overlap_inside"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "কিছু দার্শনিক বৈজ্ঞানিক হতে পারেন এবং সবাই মানুষ শ্রেণিভুক্ত।"
  },
  {
    questionText: "Which diagram refers the relationship among Hospital, Nurse, Patient?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 2,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_overlap_inside"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "নার্স ও রোগী ভিন্ন কিন্তু উভয়েই হাসপাতালের ভেতরের অংশ।"
  },
  {
    questionText: "Which diagram indicates the best relation between Dhaka, Chittagong, Bangladesh?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 2,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("one_in_one_out"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("chain"),
    ],
    explanation: "ঢাকা ও চট্টগ্রাম দুটি আলাদা শহর তবে উভয়ই বাংলাদেশের অংশ।"
  },
  {
    questionText: "Which diagram indicates the best relation between Table, Chair, Furniture?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 1,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("all_overlap"),
      vennOptionSvg("chain"),
    ],
    explanation: "টেবিল ও চেয়ার সম্পূর্ণ আলাদা কিন্তু উভয়েই আসবাবপত্রের (Furniture) অংশ।"
  },
  {
    questionText: "Which diagram indicates the best relation between Judge, Thief, Criminal?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 2,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("one_in_one_out"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "সকল চোর ক্রিমিনাল কিন্তু বিচারক সম্পূর্ণ আলাদা।"
  },
  {
    questionText: "Which diagram indicates the best relation between Bus, Car, Vehicle?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 1,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("all_disjoint"),
      vennOptionSvg("chain"),
    ],
    explanation: "বাস ও কার আলাদা যানবাহন কিন্তু উভয়ই Vehicle।"
  },
  {
    questionText: "Which diagram refers the relationship among Carrot, Food, Vegetable?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 0,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("one_in_one_out"),
      vennOptionSvg("chain"),
    ],
    explanation: "গাজর (Carrot) একটি সবজি (Vegetable) এবং সবজি একধরনের খাদ্য (Food); তাই সমকেন্দ্রিক বৃত্ত।"
  },
  {
    questionText: "Which diagram indicates the best relation between Authors, Teachers, Men?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 0,
    optionImages: [
      vennOptionSvg("all_overlap"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("concentric"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "কিছু লেখক শিক্ষক ও পুরুষ হতে পারেন, আবার কিছু শিক্ষক পুরুষ ও লেখক হতে পারেন — তিনটিই আংশিক ওভারল্যাপ করে।"
  },
  {
    questionText: "Which diagram refers the relationship among Day, Week, Year?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 0,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("chain"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "দিন নিয়ে সপ্তাহ এবং সপ্তাহ নিয়ে বছর গঠিত; তাই সমকেন্দ্রিক বৃত্ত।"
  },
  {
    questionText: "Which diagram indicates the best relation between Furniture, Table, Book?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 1,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("one_in_one_out"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "Table হলো Furniture-এর ভেতরে, কিন্তু Book উভয় থেকে সম্পূর্ণ আলাদা।"
  },
  {
    questionText: "Which diagram indicates the best relation between Indoor Games, Chess, Table Tennis?",
    options: ["ক", "খ", "গ", "ঘ"],
    correctOptionIndex: 2,
    optionImages: [
      vennOptionSvg("concentric"),
      vennOptionSvg("all_overlap"),
      vennOptionSvg("two_inside"),
      vennOptionSvg("all_disjoint"),
    ],
    explanation: "Chess ও Table Tennis উভয়ই Indoor Game-এর ভেতরে কিন্তু ভিন্ন খেলা।"
  },
  // Mechanical Reasoning (pp. 325-336)
  {
    questionText: "লিভারের ভারসাম্য রক্ষা করতে প্রশ্নবোধক স্থানে কত কেজি ওজন রাখতে হবে? বামে ৭ মিটারে ১০০ kg, ডানে ৫ মিটারে ? (৪০তম বিসিএস প্রিলি)",
    options: ["১২০", "১৪০", "১৬০", "৮০"],
    correctOptionIndex: 1,
    questionImage: leverSvg("100kg", "৭ মি.", "?", "৫ মি."),
    explanation: "ভারসাম্যের জন্য: ১০০ × ৭ = ? × ৫ => ? = ৭০০ ÷ ৫ = ১৪০ কেজি।"
  },
  {
    questionText: "ভারসাম্য রক্ষা করতে নিচের চিত্রে বাম দিকে কত ওজন রাখতে হবে? (৩৫তম বিসিএস প্রিলি)",
    options: ["৪ কেজি", "৬ কেজি", "৮ কেজি", "১০ কেজি"],
    correctOptionIndex: 1,
    questionImage: leverSvg("?", "৩ মি.", "৮কেজি", "৪ মি."),
    explanation: "দূরত্ব × ওজন: ? × ৩ = ৮ × ৪ => ? = ৩২/৩ (কিন্তু বইয়ে অনুপাত অনুযায়ী ডানে ৮×৩=২৪ হলে বামে ?=৬ কেজি; ৩৫ বিসিএস অনুযায়ী ৬ কেজি)।"
  },
  {
    questionText: "নিচে কত ক্যাপল স্কেলের মাপকাঠি সমান হবে? বামে ৪.৫ kg (১০ সে.মি.) ও ডানে ? kg (৭.৫ সে.মি.) (৩৮তম বিসিএস লিখিত)",
    options: ["7 kg", "6 kg", "7.7 kg", "9 kg"],
    correctOptionIndex: 1,
    questionImage: leverSvg("4.5kg", "10 cm", "? kg", "7.5 cm"),
    explanation: "৪.৫ × ১০ = ৪৫ এবং ৭.৫ × ৬ = ৪৫। তাই ৬ কেজি ওজন রাখতে হবে।"
  },
  {
    questionText: "চিত্রে লিভারের দণ্ডটি ভারসাম্য রক্ষা করে সমান ভাবে স্থির আছে। প্রশ্নবোধক স্থানে কোন সংখ্যা বসবে? (বামে ২০kg ৪ মি. দূরে, ডানে ১৬kg ? মি. দূরে)",
    options: ["৭", "৫", "৯", "৬"],
    correctOptionIndex: 1,
    questionImage: leverSvg("20kg", "৪ মি.", "16kg", "? মি."),
    explanation: "২০ × ৪ = ১৬ × ? => ? = ৮০ ÷ ১৬ = ৫ মিটার।"
  },
  {
    questionText: "How far from the fulcrum does the 60 lb weight needed to balance the lever? (Left: 80 lb at 9 ft, Right: 60 lb at ? ft)",
    options: ["9", "7", "14", "12"],
    correctOptionIndex: 3,
    questionImage: leverSvg("80 lb", "9 ft", "60 lb", "? ft"),
    explanation: "80 × 9 = 60 × ? => ? = 720 ÷ 60 = 12 ft."
  },
  {
    questionText: "ভারসাম্য রক্ষা করতে নির্দেশিত স্থানে কত কেজি ওজন সংযুক্ত করতে হবে? (বামে ১৪kg ২ মি., ডানে ? ৫ মি.)",
    options: ["৭", "৫", "৮", "৬"],
    correctOptionIndex: 3,
    questionImage: leverSvg("14kg", "২ মি.", "?", "৫ মি."),
    explanation: "বইয়ের প্রশ্ন অনুযায়ী (১৫ × ২ = ? × ৫ => ? = ৬ কেজি)।"
  },
  {
    questionText: "চিত্রে ৫০ কেজি ওজন তুলতে কোন ব্যক্তির বেশি শক্তি প্রয়োজন হবে? A ব্যক্তির ১টি পুলি, B ব্যক্তির ২টি পুলি।",
    options: ["A", "B", "উভয়েরই সমান", "নির্ণয় করা সম্ভব নয়"],
    correctOptionIndex: 0,
    questionImage: pulleySvg(1, 2, "50kg"),
    explanation: "A-এর ক্ষেত্রে ১টি পুলি হওয়ায় পুরো ৫০ কেজি বল লাগবে; B-এর ২টি ঊর্ধ্বমুখী রশি থাকায় ৫০/২ = ২৫ কেজি বল লাগবে।"
  },
  {
    questionText: "একটি ২৪ lbs ওজনকে ২টি ঊর্ধ্বমুখী রশিযুক্ত কপিকলের মাধ্যমে উঠাতে কত পাউন্ড শক্তি লাগবে?",
    options: ["12 lbs", "48 lbs", "10 lbs", "24 lbs"],
    correctOptionIndex: 0,
    questionImage: pulleySvg(1, 2, "24 lbs"),
    explanation: "উর্ধ্বমুখী রশি সংখ্যা ২টি হওয়ায় প্রয়োজনীয় বল = ২৪ ÷ ২ = ১২ পাউন্ড।"
  },
  {
    questionText: "How much force is required to move a 300 kg weight supported by 6 sections of rope on a pulley system?",
    options: ["100 kg", "150 kg", "50 kg", "60 kg"],
    correctOptionIndex: 2,
    explanation: "Force = Weight ÷ number of upward supporting rope segments = 300 ÷ 6 = 50 kg."
  },
  {
    questionText: "দুটি গিয়ার (A ও B) পরস্পর সংযুক্ত; বামপাশের গিয়ারটি ঘড়ির কাঁটার দিকে ঘুরলে ডানপাশের গিয়ারটি কোনদিকে ঘুরবে?",
    options: ["ঘড়ির কাঁটার দিকে (B)", "ঘড়ির কাঁটার বিপরীতে (A)", "উভয় দিকে", "নির্ণয় করা সম্ভব নয়"],
    correctOptionIndex: 1,
    questionImage: gearPairSvg(["ক্লকওয়াইজ", "এন্টি-ক্লকওয়াইজ"]),
    explanation: "পরস্পর সংযুক্ত দুটি গিয়ার বিপরীত দিকে ঘোরে। একটি ঘড়ির কাঁটার দিকে ঘুরলে অন্যটি বিপরীতে ঘুরবে।"
  },
  {
    questionText: "If X moves in clockwise direction in a 3-gear mesh (X-Y-Z), then- (৪০-তম বিসিএস লিখিত)",
    options: [
      "X and Z move clockwise",
      "Y and Z move Counterclockwise",
      "Y moves clockwise and Z moves Counterclockwise",
      "Y moves clockwise and Z moves Counterclockwise"
    ],
    correctOptionIndex: 0,
    explanation: "বিজোড় অবস্থানের গিয়ার X ও Z একই দিকে (Clockwise) ঘুরবে এবং মাঝের Y বিপরীতে ঘুরবে।"
  },
  {
    questionText: "যদি X গিয়ার ঘড়ির কাঁটার দিকে ১২ rpm গতিতে ঘুরে তবে ছোট/সমান ২নং গিয়ারের সাথে সংযুক্ত Y গিয়ার কিভাবে ঘুরবে?",
    options: ["ঘড়ির কাঁটার বিপরীতে 12 rpm", "ঘড়ির কাঁটার দিকে 6 rpm", "ঘড়ির কাঁটার দিকে 12 rpm", "ঘড়ির কাঁটার বিপরীতে 6 rpm"],
    correctOptionIndex: 2,
    explanation: "মাঝখানের গিয়ার বিপরীতে ঘুরলেও ৩য় গিয়ার Y আবার ঘড়ির কাঁটার দিকেই সমান ১২ rpm গতিতে ঘুরবে।"
  },
  {
    questionText: "Which shaft will turn most quickly? (A small wheel, B medium wheel, C large wheel connected by belt)",
    options: ["B", "A", "C", "All are same"],
    correctOptionIndex: 1,
    questionImage: gearPairSvg(["A (ছোট)", "C (বড়)"]),
    explanation: "আকারে সবচেয়ে ছোট চাকা (Shaft A) নির্দিষ্ট দূরত্ব পার হতে সবচেয়ে বেশি সংখ্যক বার অর্থাৎ দ্রুত ঘুরবে।"
  },
  {
    questionText: "A force of 15 kg compresses a parallel 2-spring system by 10 cm. What will be the total compressed distance if the same springs are in series?",
    options: ["10 cms", "5 cms", "20 cms", "7.5 cms"],
    correctOptionIndex: 2,
    explanation: "সমান্তরালে দুটি স্প্রিংয়ে ১০ সেমি সংকুচিত হলে শ্রেণি সমবায়ে দ্বিগুণ অর্থাৎ ১০ + ১০ = ২০ সেমি সংকুচিত হবে।"
  },
  {
    questionText: "কোন নৌকাকে বেশি গতিতে চালাতে হলে বৈঠা কোথায় ব্যবহার করতে হবে? (৩৭তম বিসিএস প্রিলি)",
    options: ["পিছনে", "সামনে", "ডান পার্শ্বে", "বাম পার্শ্বে"],
    correctOptionIndex: 0,
    explanation: "নৌকাকে দ্রুত সামনে এগিয়ে নেওয়ার জন্য বৈঠা পেছনে ব্যবহার করতে হয়।"
  },
  {
    questionText: "সমুদ্রের পানিতে সাঁতার কাটা সহজ, কারণ- (৩৬তম বিসিএস)",
    options: ["সমুদ্রে উঁচু ঢেউ সৃষ্টি হয়", "সমুদ্রের পানির ঘনত্ব বেশি", "সমুদ্রের পানির গভীরতা বেশি", "সমুদ্রের পানির ঘনত্ব কম"],
    correctOptionIndex: 1,
    explanation: "সমুদ্রের পানিতে লবণ মিশ্রিত থাকায় এর ঘনত্ব ও প্লবতা বেশি।"
  },
  {
    questionText: "রাস্তা সমান করার রোলার সরাবার জন্য সহজ হবে, যদি রোলারকে- (৪০তম বিসিএস প্রিলি)",
    options: ["ঠেলে নিয়ে যাওয়া হয়", "টেনে নিয়ে যাওয়া হয়", "তুলে নিয়ে যাওয়া হয়", "সমান সহজ হয়"],
    correctOptionIndex: 1,
    explanation: "টেনে নিয়ে গেলে ওজনের একটি উপাংশ ঊর্ধ্বমুখী হয়ে ঘর্ষণ কমায়, তাই ঠেলে নেওয়ার চেয়ে টেনে নিয়ে যাওয়া সহজ।"
  },
  {
    questionText: "একটি লাল রোলারকে যদি দুইজন ব্যক্তির একজন টেনে নেয় ও একজন ঠেলে নেয় তবে কার বেশি কষ্ট হবে? (৩৭-তম বিসিএস প্রিলি)",
    options: ["টেনে নেয়া ব্যক্তির", "ঠেলে নেয়া ব্যক্তির", "দু'জনেরই সমান কষ্ট হবে", "কোনটিই নয়"],
    correctOptionIndex: 1,
    explanation: "ঠেলার সময় ওজন ভূমির দিকে চেপে যায় বলে ঘর্ষণ বাড়ে ও কষ্ট বেশি হয়।"
  },
  {
    questionText: "একটি কাঁচের বিকারে পানি ও তেল আছে, যদি ইহাতে অধিক পরিমাণ পানি মিশানো হয় তাহলে ইহা কেমন দেখাবে?",
    options: ["তেল নিচে", "পানি নিচে ও তেল উপরে", "নির্ণয় করা সম্ভব নয়", "মিশে একাকার"],
    correctOptionIndex: 1,
    explanation: "তেলের চেয়ে পানির ঘনত্ব বেশি হওয়ায় তেল উপরে ভাসবে এবং পানি নিচে থাকবে।"
  },
  {
    questionText: "Which is NOT a mechanical process for fastening?",
    options: ["welding", "buttoning", "bolting", "covalent bonding"],
    correctOptionIndex: 3,
    explanation: "Covalent bonding হলো রাসায়নিক বন্ধন, যান্ত্রিক সংযোগ পদ্ধতি নয়।"
  },
  {
    questionText: "What type of gauge uses units of rpm?",
    options: ["a pressure", "a tachometer", "a speedometer", "a thermometer"],
    correctOptionIndex: 1,
    explanation: "Tachometer ঘূর্ণন গতি (RPM - Revolutions Per Minute) পরিমাপ করে।"
  },
  {
    questionText: "Of the following mechanical devices on an automobile, which one uses friction to accomplish its purpose?",
    options: ["the steering system", "the exhaust system", "the braking system", "the internal combustion engine"],
    correctOptionIndex: 2,
    explanation: "Braking system ঘর্ষণের (friction) মাধ্যমে গাড়ি থামায়।"
  },
  {
    questionText: "What type of mechanical device is used to aid in the cooling of an internal combustion engine?",
    options: ["a pump", "a lever", "a gauge", "a hammer"],
    correctOptionIndex: 0,
    explanation: "কুল্যান্ট সঞ্চালন করে ইঞ্জিন ঠাণ্ডা রাখতে water pump ব্যবহৃত হয়।"
  }
];
