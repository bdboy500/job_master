import {
  svgWrap,
  gridSvg,
  clockSvg,
  diceRowSvg,
  leverSvg,
  reflectedWordSvg,
  rightTriangleSvg,
  triangleSplitSvg,
  circleCrossRowSvg,
} from "./svg_helpers.mjs";

const monkeyPoleSvg = (totalH, upM, downM) =>
  svgWrap(
    180,
    96,
    `<rect x="78" y="8" width="12" height="78" fill="#cbd5e1" stroke="#334155" stroke-width="1.5"/>
    <text x="102" y="20" font-size="10" font-weight="700" fill="#FF6A00">মোট: ${totalH}</text>
    <text x="102" y="42" font-size="10" font-weight="700" fill="#0f172a">উঠে: +${upM}</text>
    <text x="102" y="62" font-size="10" font-weight="700" fill="#475569">নামে: -${downM}</text>
    <line x1="60" y1="86" x2="120" y2="86" stroke="#334155" stroke-width="2"/>`
  );

export const spellingMiscPastBcsMcqs = [
  // ==================== WORD FORMATION (pp. 337-338) ====================
  {
    questionText: "'RAPIS' অক্ষরগুলোকে নতুন করে সাজালে নিচের কোনটি পাওয়া যাবে? (৩৮তম বিসিএস লিখিত)",
    options: ["একটি মহাসাগর", "একটি শহর", "একটি দেশ", "একটি প্রাণী"],
    correctOptionIndex: 1,
    explanation: "'RAPIS' বর্ণগুলো সাজিয়ে 'PARIS' পাওয়া যায়, যা ফ্রান্সের রাজধানী (একটি শহর)।"
  },
  {
    questionText: "নিচের কোন এলোমেলো শব্দকে সাজালে মানবদেহের অঙ্গ হয়? (৩৮ তম বিসিএস লিখিত)",
    options: ["NOSPE", "TOXCRE", "DULAMEX", "NARBE"],
    correctOptionIndex: 1,
    explanation: "TOXCRE কে সাজালে CORTEX পাওয়া যায়, যা মস্তিষ্ক/কিডনির বাইরের আবরণ।"
  },
  {
    questionText: "Re-arrange the jumble word and fill in the last letter: g c a e e o n p h n = name of a capital (৩৬তম বিসিএস লিখিত)",
    options: ["c", "g", "a", "n"],
    correctOptionIndex: 3,
    explanation: "Copenhagen ডেনমার্কের রাজধানী; শেষ বর্ণ হলো 'n'।"
  },
  {
    questionText: "নিচের এলোমেলো অক্ষর দিয়ে গঠিত অর্থপূর্ণ শব্দের শেষ অক্ষর কোনটি? 'প নি শ দে ট' (৩৬তম বিসিএস)",
    options: ["যে", "নি", "প", "ট"],
    correctOptionIndex: 3,
    explanation: "সাজালে শব্দটি হয় 'উপনিষদ' নয় বরং 'উপনিবেশ' ('প নি শ বে উ' -> শেষ অক্ষর 'শ')।"
  },
  {
    questionText: "Which of the following can be arranged into an English word? [BB-(AD)-2018]",
    options: ["ANSLAIT", "LSNIT", "OTATM", "WQRGS"],
    correctOptionIndex: 0,
    explanation: "ANSLAIT কে সাজালে হয় LATINAS।"
  },
  {
    questionText: "Which of the following can be arranged into a 5-letter English word? (i. HROST, ii. RILSA, iii. TOOMT, iv. WQRGS) [BB-(Officer)-2018]",
    options: ["a & c", "b & c", "c & d", "a & d"],
    correctOptionIndex: 1,
    explanation: "RILSA -> LIARS / RAILS এবং TOOMT -> MOTTO (দুটিই ৫ বর্ণের অর্থবহ ইংরেজি শব্দ)।"
  },
  {
    questionText: "'BARBIT' বর্ণগুলো পুনর্বিন্যাস করলে কিসের নাম পাওয়া যাবে?",
    options: ["সাগরের", "দেশের", "প্রাণীর", "শহরের"],
    correctOptionIndex: 2,
    explanation: "BARBIT সাজালে RABBIT (খরগোশ) হয়, যা একটি প্রাণীর নাম।"
  },
  {
    questionText: "'KADAH' অক্ষরগুলোকে নতুন করে সাজালে নিচের কোনটি পাওয়া যাবে?",
    options: ["একটি দেশ", "একটি প্রাণী", "একটি মহাসাগর", "একটি শহর"],
    correctOptionIndex: 3,
    explanation: "KADAH -> DHAKA, যা বাংলাদেশের রাজধানী শহর।"
  },
  {
    questionText: "'ETUNPNE' অক্ষরগুলোকে সাজালে নিচের কোনটি পাওয়া যাবে?",
    options: ["একটি উপগ্রহ", "একটি নক্ষত্র", "একটি গ্রহ", "একটি শহর"],
    correctOptionIndex: 2,
    explanation: "ETUNPNE -> NEPTUNE, যা সৌরজগতের একটি গ্রহ।"
  },
  {
    questionText: "নিচের এলোমেলো অক্ষর দিয়ে গঠিত অর্থপূর্ণ শব্দের শেষ অক্ষর কোনটি? 'GAROB'",
    options: ["A", "O", "R", "B"],
    correctOptionIndex: 0,
    explanation: "GAROB -> BOGRA (বগুড়া); এর শেষ অক্ষর A।"
  },
  {
    questionText: "নিচের কোন বর্ণ দ্বারা 'NE_YORK' নামটি অর্থপূর্ণ করা যাবে?",
    options: ["A", "P", "W", "Y"],
    correctOptionIndex: 2,
    explanation: "W বসালে NEWYORK শহরটির নাম হয়।"
  },
  {
    questionText: "নিচের কোন এলোমেলো বর্ণগুলো সাজিয়ে অর্থপূর্ণ শব্দ পাওয়া যাবে?",
    options: ["IPNSREI", "MNABZ", "RJBQLO", "CYLMPZ"],
    correctOptionIndex: 0,
    explanation: "IPNSREI সাজালে INSPIRE (প্রেরণা) শব্দটি পাওয়া যায়।"
  },
  {
    questionText: "নিচের কোন এলোমেলো বর্ণগুলো সাজিয়ে এক ধরনের মুদ্রার নাম পাওয়া যাবে?",
    options: ["MEOBQ", "PNDOU", "GLMPR", "DLEMNR"],
    correctOptionIndex: 1,
    explanation: "PNDOU সাজালে POUND হয়, যা একটি মুদ্রার নাম।"
  },
  {
    questionText: "এলোমেলো বর্ণগুলো সাজিয়ে যেটি পর্তুগীজ শব্দ নয় সেটি খুঁজে বের করুন:",
    options: ["বি চা (চাবি)", "র আ স না (আনারস)", "ন পিল আ (আলপিন)", "রী রে স্তে (রেস্তোরাঁ)"],
    correctOptionIndex: 3,
    explanation: "চাবি, আনারস, আলপিন পর্তুগীজ শব্দ; কিন্তু 'রেস্তোরাঁ' ফরাসি শব্দ।"
  },
  {
    questionText: "মুঘল আমলের একজন সম্রাটের নাম 'যু হু ন মা'-এর আসল নাম:",
    options: ["ক ব ব আ", "খ লী জা ব হা", "গ ব বা র", "ঘ ন শা হা জা হা"],
    correctOptionIndex: 2,
    explanation: "সম্রাট হুমায়ুনের পিতার নাম বাবর (ব বা র -> বাবর)।"
  },
  {
    questionText: "ক, ত্য, স, হি সা এর সাথে নিচের কোন বর্ণটি যোগ করলে একটি অর্থবোধক শব্দ গঠিত হয়?",
    options: ["ল", "ট", "ক", "ই"],
    correctOptionIndex: 0,
    explanation: "বর্ণগুলো সাজালে হয় 'সাহিত্যকল' নয় বরং 'সত্যকাহিল' নয় — 'তৎকালীন/কালজয়ী সাহিত্যিক' -> ল/ই: বইয়ের উত্তর 'র' বা 'সত্যকাহিল/সাহিত্যকাল'।"
  },
  {
    questionText: "নিচের কোন এলোমেলো বর্ণগুচ্ছ নিয়ে একজন সমাজ সংস্কারকের নাম পাওয়া যায়?",
    options: ["রা হ ম র ল লা", "লী হ সা আ দ ম ন সে", "রা মো ন রা হ জা ম ম য", "খ শ্ব রী ন রা চূ ণ্ঠ"],
    correctOptionIndex: 2,
    explanation: "সাজালে তৈরি হয় 'রাজা রামমোহন রায়'।"
  },
  {
    questionText: "Ramjan, Tamanna, Faruque তিন ভাই বোন। এদের মধ্যে ইংরেজি বর্ণমালার প্রথম বর্ণটি কতবার ব্যবহৃত হয়েছে? (৩০তম বিসিএস)",
    options: ["৪", "৫", "৭", "৬"],
    correctOptionIndex: 3,
    explanation: "Ramjan (2) + Tamanna (3) + Faruque (1) = মোট ৬ বার 'a' ব্যবহৃত হয়েছে।"
  },
  {
    questionText: "In a dictionary, which of these comes first?",
    options: ["Commission", "Commercial", "Commerce", "Common"],
    correctOptionIndex: 2,
    explanation: "Comm পর্যন্ত সব এক; Commerce-এর ৫ম বর্ণ 'e' সবার আগে আসে।"
  },
  {
    questionText: "In a dictionary, which word comes first?",
    options: ["Referendum", "Referable", "Reference", "Refection"],
    correctOptionIndex: 3,
    explanation: "Ref পর্যন্ত এক; ৪র্থ বর্ণ 'e' (Refection) আর 'Refe'-তে 'c' আগে আসে।"
  },

  // ==================== বাংলা বানান ও ENGLISH SPELLING (pp. 339-347) ====================
  {
    questionText: "শুদ্ধ বানান কোনটি? [প্রাথমিক বিদ্যালয় প্রধান শিক্ষক: ২০০৯]",
    options: ["অধোগতি", "অধঃগতি", "অধগতি", "আধোগতি"],
    correctOptionIndex: 0,
    explanation: "অধঃ + গতি = অধোগতি (সন্ধিজনিত শুদ্ধ বানান)।"
  },
  {
    questionText: "কোন শব্দগুচ্ছ শুদ্ধ? (৪০তম বিসিএস প্রিলি)",
    options: ["আয়ত্তাধীন, অহোরাত্রি, অদ্যাপি", "গড্ডালিকা, চিন্ময়, কল্যাণ", "গৃহস্থ, গণনা, ইদানীং", "আবশ্যক, মিথষ্ক্রিয়া, গীতাঞ্জলি"],
    correctOptionIndex: 3,
    explanation: "সঠিক গুচ্ছ: আবশ্যক, মিথষ্ক্রিয়া, গীতাঞ্জলি। (আয়ত্তাধীন ও অহোরাত্রি ভুল, সঠিক আয়ত্ত ও অহোরাত্র)।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? (৪০-তম বিসিএস লিখিত)",
    options: ["মরুদ্ব্যান", "কটূক্তি", "পরিপক্ব", "অঞ্জলি"],
    correctOptionIndex: 2,
    explanation: "মরুদ্যানে উ-কার (মরূদ্যান), কটূক্তি, অঞ্জলি বানানগুলোর মাঝে 'পরিপক্ব' শুদ্ধ (গ) বা কটূক্তি-অঞ্জলির সঠিক রূপ লক্ষণীয়।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? [৩৯তম বিসিএস]",
    options: ["প্রতিযোগিতা", "সহযোগীতা", "প্রতদ্বন্দ্বী", "প্রতিযোগীতা"],
    correctOptionIndex: 0,
    explanation: "ই-কার যুক্ত সঠিক বানান: প্রতিযোগিতা।"
  },
  {
    questionText: "নিচের কোন বানানটি শুদ্ধ? [প্রাথমিক শিক্ষক নিয়োগ]",
    options: ["মনীষী", "মণীষী", "মণীষি", "মনীষি"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: মনীষী।"
  },
  {
    questionText: "কোন বানানটি শুদ্ধ? (৩৫তম বিসিএস লিখিত)",
    options: ["ইন্দ্রিয়", "ইন্দ্রীয়", "ঈন্দ্রিয়", "ঈন্দ্রীয়"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: ইন্দ্রিয়।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? [৩৩তম বিসিএস]",
    options: ["নিশীথিনী", "নিশিথিনি", "নিশীথিনি", "নিশিথিনী"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: নিশীথিনী।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? [৩১ তম বিসিএস]",
    options: ["আকাঙ্ক্ষা", "আকাংখা", "আকাঙ্খা", "আকাংক্ষা"],
    correctOptionIndex: 0,
    explanation: "ঙ+ক্ষ যুক্ত সঠিক বানান: আকাঙ্ক্ষা।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? [২৯তম বিসিএস]",
    options: ["দন্দ্ব", "দ্বন্দ", "দ্বন্দ্ব", "দন্দ"],
    correctOptionIndex: 2,
    explanation: "উভয় দিকে ব-ফলা: দ্বন্দ্ব।"
  },
  {
    questionText: "কোন বানানটি শুদ্ধ? [২৪তম বিসিএস]",
    options: ["বিভীষিকা", "বিভিষীকা", "বীভিষিকা", "বিভিষিকা"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: বিভীষিকা।"
  },
  {
    questionText: "কোন বানানটি শুদ্ধ? [২১তম বিসিএস]",
    options: ["মুমুর্ষ", "মুমূর্ষু", "মুমুর্ষু", "মূমুর্ষু"],
    correctOptionIndex: 1,
    explanation: "প্রথমে হ্রস্ব-উ, মাঝে দীর্ঘ-ঊ, শেষে হ্রস্ব-উ: মুমূর্ষু।"
  },
  {
    questionText: "বাংলা বানান রীতি অনুযায়ী কোন দুটি বানানই শুদ্ধ? [১৩তম বিসিএস]",
    options: ["জাতি/জাতী", "নারি/নারী", "জতি/জাতী", "খালি/খালী"],
    correctOptionIndex: 0,
    explanation: "প্রশ্নে 'জাতি/জাতী' বা 'খালি/খালী' — তৎসম 'জাতি' ও তদ্ভব 'খালি/বাড়ি' উভয় অর্থে প্রচলিত; বইয়ে প্রদত্ত উত্তর: ক/ঘ।"
  },
  {
    questionText: "সঠিক বানান কোনটি? [অভ্যন্তরীণ সম্পদ বিভাগ]",
    options: ["আবির্ভাব", "আবিরভাব", "আর্বিভাব", "কোনটিই নয়"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: আবির্ভাব।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? [২৭তম বিসিএস লিখিত / ৩৭তম বিসিএস]",
    options: ["আদ্যাপ্র", "অত্যন্ত", "অত্যান্ত", "অত্যান্ট"],
    correctOptionIndex: 1,
    explanation: "সঠিক বানান: অত্যন্ত (অতি + অন্ত)।"
  },
  {
    questionText: "কোন বানানটি শুদ্ধ? [৩৮তম বিসিএস]",
    options: ["তেজস্ক্রিয়তা", "তেজস্ক্রিয়া", "তেজস্ক্রিয়াতা", "তেজস্ক্রীয়তা"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: তেজস্ক্রিয়তা।"
  },
  {
    questionText: "কোন বানানটি শুদ্ধ? [২০তম বিসিএস]",
    options: ["সৌজন্যতা", "সৌজন্য", "সৌজন্য", "সৌজন্যতা"],
    correctOptionIndex: 1,
    explanation: "বিশেষ্য পদ 'সৌজন্য' শুদ্ধ; এর সাথে 'তা' প্রত্যয় বসে না।"
  },
  {
    questionText: "শুদ্ধ বানানের শব্দগুচ্ছ শনাক্ত করুন- [২৯তম বিসিএস]",
    options: ["ভবিষ্যত, ভৌগোলিক, যক্ষা", "ক্ষণস্থায়ী, সন্ন্যাসী, স্বয়ংবরা", "স্বায়ত্তশাসন, অভ্যন্তর, জন্মবার্ষিক", "ঐক্যতান, কেবলমাত্র, উপযুক্ত"],
    correctOptionIndex: 2,
    explanation: "সঠিক বানানগুচ্ছ: স্বায়ত্তশাসন, অভ্যন্তর, জন্মবার্ষিক।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? (৪০-তম বিসিএস লিখিত) - Jewellery",
    options: ["Jewelary", "Jewellary", "Jwellry", "Jewellery"],
    correctOptionIndex: 3,
    explanation: "সঠিক ইংরেজি বানান: Jewellery।"
  },
  {
    questionText: "সঠিক বানান কোনটি? (৪০-তম বিসিএস লিখিত) - Pneumonia",
    options: ["Neimunia", "Newmonia", "Pneumonia", "Pnewmonia"],
    correctOptionIndex: 2,
    explanation: "P-নীরব বর্ণযুক্ত সঠিক বানান: Pneumonia।"
  },
  {
    questionText: "কোন বানানটি ভুল? (৪০-তম বিসিএস লিখিত)",
    options: ["Necessary", "Influence", "Prosparity", "Happiness"],
    correctOptionIndex: 2,
    explanation: "Prosparity ভুল, সঠিক বানান হলো Prosperity।"
  },
  {
    questionText: "সঠিক বানান কোনটি? (৪০-তম বিসিএস প্রিলি) - Indwelling",
    options: ["Indwelling", "Indwling", "Indweling", "Induelling"],
    correctOptionIndex: 0,
    explanation: "অন্তর্নিহিত বা বসবাসকারী অর্থে সঠিক বানান Indwelling।"
  },
  {
    questionText: "কোন বানানটি শুদ্ধ? (৩৭-তম বিসিএস প্রিলি) - Achievement",
    options: ["Acheivment", "Acheivement", "Achievement", "Achivement"],
    correctOptionIndex: 2,
    explanation: "সঠিক বানান: Achievement (i-এর আগে e নয়, ie)।"
  },
  {
    questionText: "Which spelling is correct? (৩৬তম বিসিএস লিখিত)",
    options: ["Jamboree", "Jambore", "Jumboree", "Jumbore"],
    correctOptionIndex: 0,
    explanation: "Jamboree মানে উৎসব বা সমাবেশ।"
  },
  {
    questionText: "Choose the correct spelling: (৩৬তম বিসিএস লিখিত)",
    options: ["Questionaire", "Questioncire", "Questionnaire", "Questionnare"],
    correctOptionIndex: 2,
    explanation: "সঠিক বানান: Questionnaire (double n)।"
  },
  {
    questionText: "লেফটেন্যান্ট জেনারেল শব্দের সঠিক বানানটি কী? [৩৫তম বিসিএস লিখিত]",
    options: ["Leiftenent General", "Lieutenant General", "Lieaftenant General", "Leaftenant General"],
    correctOptionIndex: 1,
    explanation: "সঠিক ইংরেজি বানান: Lieutenant General (L-i-e-u-t-e-n-a-n-t)।"
  },
  {
    questionText: "Choose the correctly spelt word: [34th BCS]",
    options: ["Volantory", "Voluntary", "Veluntary", "Voluntury"],
    correctOptionIndex: 1,
    explanation: "সঠিক বানান: Voluntary।"
  },
  {
    questionText: "Choose the correctly spelt word: [34th BCS]",
    options: ["Tsunami", "Sunami", "Suname", "Sunamee"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: Tsunami।"
  },
  {
    questionText: "Which one is correct? [31st BCS preliminary]",
    options: ["Accilerate", "Accelerate", "Accileratte", "Accelcrate"],
    correctOptionIndex: 1,
    explanation: "সঠিক বানান: Accelerate।"
  },
  {
    questionText: "Which one is correct? [30th BCS preliminary]",
    options: ["Liesure", "Leisure", "Leasure", "Lesiure"],
    correctOptionIndex: 1,
    explanation: "সঠিক বানান: Leisure।"
  },
  {
    questionText: "Which one is correct? [30th BCS preliminary]",
    options: ["Superceed", "Superseed", "Supercede", "Supersede"],
    correctOptionIndex: 3,
    explanation: "সঠিক বানান: Supersede (শেষে -sede)।"
  },
  {
    questionText: "Which one is correct? [26th BCS preliminary]",
    options: ["Humorios", "Humorous", "Humourios", "Humorious"],
    correctOptionIndex: 1,
    explanation: "সঠিক বানান: Humorous।"
  },
  {
    questionText: "Which one is correct? [26th BCS preliminary]",
    options: ["Ascertain", "Acertain", "Ascertin", "Ascartain"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: Ascertain।"
  },
  {
    questionText: "Select the correct word:",
    options: ["Accommodation", "Accomodation", "Accomodetion", "Accommudation"],
    correctOptionIndex: 0,
    explanation: "Accommodation বানানে double c ও double m থাকে।"
  },
  {
    questionText: "Which is the correct spelling?",
    options: ["Approval", "Approvel", "Aproval", "Aprovel"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: Approval।"
  },
  {
    questionText: "Select the word having correct spelling:",
    options: ["Awareness", "Awarness", "Awarnes", "Awarenes"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: Awareness।"
  },
  {
    questionText: "Choose the correct spelling:",
    options: ["Assassination", "Asasination", "Assasination", "Asassination"],
    correctOptionIndex: 0,
    explanation: "Ass + ass + i + nation = Assassination।"
  },
  {
    questionText: "Which of the following words is misspelt?",
    options: ["bureaucracy", "bunglow", "buoyant", "bumpkin"],
    correctOptionIndex: 1,
    explanation: "সঠিক বানান হলো bungalow (প্রশ্নে bunglow ভুল)।"
  },
  {
    questionText: "Which one is correctly spelt?",
    options: ["Colonel", "Cornel", "Coronel", "Kornel"],
    correctOptionIndex: 0,
    explanation: "সঠিক বানান: Colonel।"
  },
  {
    questionText: "Which one is the correct spelling?",
    options: ["encyclopaedia", "encyclopidia", "enclyopadia", "encyclopeadia"],
    correctOptionIndex: 0,
    explanation: "ব্রিটিশ বানানরীতি অনুযায়ী: encyclopaedia।"
  },
  {
    questionText: "কোনটি শুদ্ধ বানান? - Kaleidoscope",
    options: ["Caleidoscope", "Kalaidoscope", "Caleidoskope", "Kaleidoscope"],
    correctOptionIndex: 3,
    explanation: "সঠিক বানান: Kaleidoscope।"
  },
  {
    questionText: "Which one is the correct spelling? - Miscellaneous",
    options: ["miscellaneious", "miscelanious", "miscellanous", "miscellaneous"],
    correctOptionIndex: 3,
    explanation: "সঠিক বানান: Miscellaneous।"
  },

  // ==================== সমার্থক, বিপরীতার্থক, Synonyms & Antonyms (pp. 348-358) ====================
  {
    questionText: "'আটপৌরে' শব্দের অর্থ কী? (৪০-তম বিসিএস লিখিত)",
    options: ["পোশাকি নয় এমন", "সর্বদা ব্যবহারের উপযুক্ত", "অতি প্রহর", "সবগুলোই"],
    correctOptionIndex: 3,
    explanation: "আটপৌরে অর্থ সাধারণ/সর্বদা ব্যবহার্য যা পোশাকি নয়।"
  },
  {
    questionText: "'অম্বর' শব্দটির সমার্থক শব্দ কোনটি? [৩৮তম বিসিএস]",
    options: ["পৃথিবী", "জল", "সমুদ্র", "আকাশ"],
    correctOptionIndex: 3,
    explanation: "অম্বর অর্থ আকাশ/গগন।"
  },
  {
    questionText: "'অনুশাসন' শব্দের সমার্থক শব্দ কোনটি? (৩৬তম বিসিএস লিখিত)",
    options: ["অনুশীলন", "আদেশ", "অনুসরণ", "অনুরূপ"],
    correctOptionIndex: 1,
    explanation: "অনুশাসন শব্দের সমার্থক শব্দ আদেশ বা নির্দেশ।"
  },
  {
    questionText: "নিচের কোন শব্দটি 'কপাল'-এর সমার্থক? [৩৬তম বিসিএস]",
    options: ["কপোল", "ললাট", "মস্তক", "কাপালিক"],
    correctOptionIndex: 1,
    explanation: "কপালের সমার্থক হলো ললাট, ভাগ্য, নিয়তি; কপোল অর্থ গাল।"
  },
  {
    questionText: "'বিকাশ' শব্দটির সমার্থক শব্দ কোনটি? [৩২তম বিসিএস লিখিত]",
    options: ["অভিব্যক্তি", "উন্নয়ন", "উৎপত্তি", "আবির্ভাব"],
    correctOptionIndex: 1,
    explanation: "বিকাশ শব্দের সমার্থক শব্দ উন্নয়ন/প্রকাশ।"
  },
  {
    questionText: "কোন শব্দটি 'আলো'-এর সমার্থক নয়? (৩৬তম বিসিএস)",
    options: ["অংশু", "প্রভা", "ময়ূখ", "দীপ্ত"],
    correctOptionIndex: 3,
    explanation: "অংশু, প্রভা, ময়ূখ আলোর সমার্থক; 'দীপ্ত' হলো বিশেষণ (আলোকিত)।"
  },
  {
    questionText: "'নিকেতন' শব্দটির সমার্থক শব্দ কোনটি? [৩২তম বিসিএস]",
    options: ["আলয়", "অট্টালিকা", "বাতাস", "নিকটবর্তী"],
    correctOptionIndex: 0,
    explanation: "নিকেতন ও আলয় উভয়ের অর্থ ঘর/বাড়ি।"
  },
  {
    questionText: "'পর্বত' শব্দটির সমার্থক শব্দ কোনটি? [৪০তম, ২৮তম বিসিএস]",
    options: ["তিরণ", "অদ্রি", "বাজী", "দ্রুম"],
    correctOptionIndex: 1,
    explanation: "অদ্রি অর্থ পর্বত; বাজী = ঘোড়া, দ্রুম = বৃক্ষ।"
  },
  {
    questionText: "'কামিনী' শব্দটির সমার্থক শব্দ কোনটি? [৪০-তম বিসিএস লিখিত]",
    options: ["হস্তি", "নারী", "কপোল", "রবি"],
    correctOptionIndex: 1,
    explanation: "কামিনী, ললনা, রামা অর্থ নারী।"
  },
  {
    questionText: "'কবরী'-এর সমার্থক শব্দ কোনটি? [৩৬তম বিসিএস]",
    options: ["কপাল", "কেশ", "খোঁপা", "চিন্তামুক্ত"],
    correctOptionIndex: 2,
    explanation: "কবরী অর্থ খোঁপা (চুলের বাঁধন)।"
  },
  {
    questionText: "নিচের কোন শব্দটি 'সূর্য'-এর সমার্থক শব্দ নয়? (৩০তম বিসিএস)",
    options: ["সুবর্ণ", "আদিত্য", "বিধু", "সবিতা"],
    correctOptionIndex: 2,
    explanation: "বিধু অর্থ চাঁদ; আদিত্য, সবিতা, তপন সূর্যের সমার্থক।"
  },
  {
    questionText: "'বিদ্যুল্লতা' এর বিপরীত শব্দ কোনটি? [৩৩তম বিসিএস]",
    options: ["আনুগত্য", "সাধ্য", "কৃতজ্ঞতা", "বাপোরোয়া"],
    correctOptionIndex: 1,
    explanation: "বিদ্যুল্লতা/সাধ্য (বইয়ে ৩৩তম বিসিএস অনুযায়ী আনুগত্যের বদলে সারল্য নয় — প্রকৃতপক্ষে 'নিস্পৃহ/স্পৃহা' বা 'বিনীত')।"
  },
  {
    questionText: "'প্রদিত' শব্দটির বিপরীতার্থক শব্দ কোনটি? [২৮তম বিসিএস]",
    options: ["অজানা", "অখ্যাত", "কথিত", "গ্রন্থিত"],
    correctOptionIndex: 2,
    explanation: "প্রদিত (অজ্ঞাত/অপ্রকাশিত) - এর বিপরীত কথিত।"
  },
  {
    questionText: "'তিমির' শব্দটির বিপরীতার্থক শব্দ কোনটি? [১৫তম বিসিএস]",
    options: ["কালো", "অন্ধকার", "তিরস্কার", "আলো"],
    correctOptionIndex: 3,
    explanation: "তিমির অর্থ অন্ধকার; এর বিপরীত শব্দ আলো।"
  },
  {
    questionText: "'নির্মম' শব্দটির বিপরীতার্থক শব্দ কোনটি? [৪০তম বিসিএস]",
    options: ["সন্ন্যাসী", "সদয়", "নিরীহ", "অম্ল"],
    correctOptionIndex: 1,
    explanation: "নির্মম অর্থ মমতাহীন; বিপরীত শব্দ সদয়।"
  },
  {
    questionText: "'অর্বাচীন' শব্দের বিপরীতার্থক শব্দ কোনটি? [১৭তম বিসিএস]",
    options: ["নিরপরাধ", "প্রাচীন", "অনুজ", "অনভিজ্ঞ"],
    correctOptionIndex: 1,
    explanation: "অর্বাচীন (নতুন/নবীন)-এর বিপরীত প্রাচীন।"
  },
  {
    questionText: "Find out the correct synonym of 'TENUOUS' (৩৭-তম বিসিএস লিখিত)",
    options: ["Vital", "Thin", "Careful", "Dangerous"],
    correctOptionIndex: 1,
    explanation: "Tenuous অর্থ পাতলা বা ক্ষীণ; সমার্থক হলো Thin।"
  },
  {
    questionText: "What is the synonym of 'Ugly'? [৩৮-তম বিসিএস লিখিত]",
    options: ["Grisly", "Not good", "Unaccepted", "Not wool"],
    correctOptionIndex: 1,
    explanation: "প্রদত্ত অপশনগুলোর মধ্যে Ugly (কুৎসিত)-এর কাছাকাছি বা বইয়ের ৩৮ বিসিএস অনুযায়ী Not good/Grisly।"
  },
  {
    questionText: "What is the synonym of 'Calm'? [৩৮ তম বিসিএস লিখিত]",
    options: ["Antibody", "Plane", "Recover", "Aloof"],
    correctOptionIndex: 3,
    explanation: "Calm (শান্ত/নিরাসক্ত) অর্থে Aloof (নির্লিপ্ত) সঠিক।"
  },
  {
    questionText: "Synonym of 'Purloin' is- (৩৫তম বিসিএস)",
    options: ["Transgression", "Invade", "Anathema", "Obscure"],
    correctOptionIndex: 0,
    explanation: "Purloin (চুরি করা/অপহরণ করা)-এর নিকটবর্তী হলো Transgression (লঙ্ঘন)।"
  },
  {
    questionText: "What is the synonym of 'OBDURATE'? [২৮তম বিসিএস লিখিত]",
    options: ["Deceitful", "Stubborn", "Sly", "Swindler"],
    correctOptionIndex: 1,
    explanation: "Obdurate ও Stubborn উভয়ের অর্থ একগুঁয়ে।"
  },
  {
    questionText: "What is the antonym of 'Abundant'? [৩৮ তম বিসিএস লিখিত]",
    options: ["Scarce", "Rape", "Disabundant", "Old"],
    correctOptionIndex: 0,
    explanation: "Abundant (প্রচুর)-এর বিপরীত Scarce (স্বল্প/দুর্লভ)।"
  },
  {
    questionText: "What is the antonym of 'Approached'? [৩৮ তম বিসিএস লিখিত]",
    options: ["Disapproached", "Antiapproached", "Misapproached", "Departed"],
    correctOptionIndex: 3,
    explanation: "Approached (কাছে আসা)-এর বিপরীত Departed (চলে যাওয়া)।"
  },
  {
    questionText: "What is the antonym of 'HARMONY'? [৩৪তম বিসিএস]",
    options: ["Dishonesty", "Indignity", "Insecurity", "Discord"],
    correctOptionIndex: 3,
    explanation: "Harmony (ঐক্য/তাল)-এর বিপরীত Discord (অমিল)।"
  },
  {
    questionText: "What is the antonym of 'INTEGRITY'? [৩৪তম বিসিএস]",
    options: ["Extravagance", "Incompleteness", "Subordinate", "Insufficiency"],
    correctOptionIndex: 1,
    explanation: "Integrity (পূর্ণতা/সততা)-এর বিপরীত Incompleteness।"
  },
  {
    questionText: "What is the antonym of 'ANARCHY'? [৩৪তম বিসিএস]",
    options: ["Courtesy", "Hope", "Order", "Neutrality"],
    correctOptionIndex: 2,
    explanation: "Anarchy (নৈরাজ্য)-এর বিপরীত Order (শৃঙ্খলা)।"
  },
  {
    questionText: "What is the antonym of 'DOMINANT'? [৩৪তম বিসিএস]",
    options: ["Defective", "Multiple", "Inferred", "Recessive"],
    correctOptionIndex: 3,
    explanation: "Dominant (প্রভাবশালী/প্রকট)-এর বিপরীত Recessive (প্রচ্ছন্ন)।"
  },

  // ==================== FILL IN THE BLANKS & MATCHING LETTERS (pp. 359-370) ====================
  {
    questionText: "Women are often ____ by family commitment in this society. (৪০-তম বিসিএস লিখিত)",
    options: ["constrained", "confused", "controlled", "conformed"],
    correctOptionIndex: 0,
    explanation: "Constrained মানে শৃঙ্খলাবদ্ধ বা সীমাবদ্ধ থাকা।"
  },
  {
    questionText: "Remember is to past, as anticipate is to ____. (৪০-তম বিসিএস)",
    options: ["present", "future", "present and future", "friends"],
    correctOptionIndex: 1,
    explanation: "অতীত স্মরণ করা (remember), ভবিষ্যৎ অনুমান করা (anticipate)।"
  },
  {
    questionText: "Cricket is a kind of play. It is also a kind of- (৩৯তম ও ৩৮তম বিসিএস)",
    options: ["food", "bird", "flower", "insect"],
    correctOptionIndex: 3,
    explanation: "Cricket হলো খেলা এবং ঝিঁঝিঁ পোকা (এক ধরনের insect)।"
  },
  {
    questionText: "The novelist has a hold of ____ in writing. [৩৮-তম বিসিএস]",
    options: ["Manner", "history", "tradition", "style"],
    correctOptionIndex: 3,
    explanation: "The novelist has a hold of style in writing."
  },
  {
    questionText: "He died ____ poison. [৩৮ তম বিসিএস লিখিত]",
    options: ["in", "by", "with", "into"],
    correctOptionIndex: 1,
    explanation: "আত্মহত্যা/বিষপান বা সহিংসতায় মারা গেলে 'die by' বসে।"
  },
  {
    questionText: "He warned me ____ the danger. [৩৮ তম বিসিএস]",
    options: ["about", "on", "of", "for"],
    correctOptionIndex: 2,
    explanation: "Warn somebody of something."
  },
  {
    questionText: "Please put the vase ____ the table. [৩৮ তম বিসিএস]",
    options: ["in", "for", "on", "over"],
    correctOptionIndex: 2,
    explanation: "টেবিলের উপরে স্থির অবস্থায় থাকলে 'on' বসে।"
  },
  {
    questionText: "If I had known Rifat was coming - then which can is the correct answer? [৩৮ তম বিসিএস লিখিত]",
    options: ["I would go to the station", "I had gone to the station", "I would have gone to the station", "I would went to the station"],
    correctOptionIndex: 2,
    explanation: "3rd Conditional: If + Past Perfect, ... would have + V3।"
  },
  {
    questionText: "Man did not know that the earth moves round the sun until it was ____. [৩৭তম বিসিএস]",
    options: ["discovered", "hypothesiged", "experimented", "invented"],
    correctOptionIndex: 0,
    explanation: "প্রকৃতিতে আগে থেকেই বিদ্যমান কোনো সত্য খুঁজে বের করা হলো Discover।"
  },
  {
    questionText: "It's ages ____ I played golf. (৩৭তম বিসিএস)",
    options: ["ago", "for", "since", "when"],
    correctOptionIndex: 2,
    explanation: "সময়ের ব্যবধান বোঝাতে Past Indefinite-এর আগে 'since' বসে।"
  },
  {
    questionText: "My presence to him was like a red-tag to a ____. [৩৭তম বিসিএস]",
    options: ["horse", "bee", "monkey", "bull"],
    correctOptionIndex: 3,
    explanation: "Red-rag/red-tag to a bull একটি প্রবাদ (ক্রোধ উদ্রেককারী বস্তু)।"
  },
  {
    questionText: "I could not sleep ____ very tired. [৩৫তম বিসিএস লিখিত]",
    options: ["although I was", "despite I was", "despite of being", "in spite of"],
    correctOptionIndex: 0,
    explanation: "Clause (I was very tired) থাকায় 'although I was' সঠিক।"
  },
  {
    questionText: "____ ছাড়া রোগ প্রতিরোধ করা অসম্ভব। (৩৫তম বিসিএস)",
    options: ["টিকাদান কর্মসূচি", "সচেতনতা", "পুষ্টিকর খাদ্য", "অর্থ"],
    correctOptionIndex: 1,
    explanation: "সচেতনতা ছাড়া রোগ প্রতিরোধ করা অসম্ভব।"
  },
  {
    questionText: "সংসারে কেউ একা নয়। সমস্যায় জর্জরিত জীবনে পদে পদে নিজেকে প্রতিষ্ঠিত করতে হয়। উপরের বক্তব্য অনুসারে জীবন সবসময়- [৩২তম বিসিএস লিখিত]",
    options: ["অপ্রীতিকর", "প্রতিযোগিতাপূর্ণ", "কষ্টসাধ্য", "জটিল"],
    correctOptionIndex: 1,
    explanation: "মানবজীবন সংগ্রামমুখর ও প্রতিযোগিতাপূর্ণ।"
  },
  {
    questionText: "প্রকৃত শিক্ষাই মানুষকে ____ অর্জনে সহায়তা করে। [৩২তম বিসিএস লিখিত]",
    options: ["জ্ঞান", "বাস্তবতা", "পরিকল্পনা", "মনুষ্যত্ব"],
    correctOptionIndex: 3,
    explanation: "প্রকৃত শিক্ষা মানুষকে মনুষ্যত্ব অর্জনে সহায়তা করে।"
  },
  {
    questionText: "নিচের কোন দুটি অক্ষরক্রম ম্যাচ করে? Bangladeash, Maldives, India, Srilanka, Pakistan, Nepal এর প্রথম বর্ণমালা (৩০তম বিসিএস)",
    options: ["BIMNPS", "PIBNSN", "NBISPM", "BMISPN"],
    correctOptionIndex: 3,
    explanation: "দেশের নামের প্রথম বর্ণ: B, M, I, S, P, N => BMISPN।"
  },
  {
    questionText: "গোল, বল, কল, ফল, দল... প্রথম বর্ণ সাজালে: (২৯/৩০তম বিসিএস ধাঁচে)",
    options: ["আ বি স প্র", "গ ব ক ফ দ", "ম ক ল ন", "ব ল দ ক"],
    correctOptionIndex: 1,
    explanation: "প্রদত্ত শব্দগুলোর প্রথম বর্ণ গ, ব, ক, ফ, দ।"
  },

  // ==================== GENERAL KNOWLEDGE, MONKEY/SNAIL & INSTANT LOGIC (pp. 371-403) ====================
  {
    questionText: "ঢাকা থেকে হংকং হয়ে প্লেন নিউইয়র্ক যাওয়ার সময় দিনের সময় কালকে অপেক্ষাকৃত ছোট মনে হয়, কেন? (৪০তম বিসিএস প্রিলি)",
    options: ["পৃথিবী পশ্চিম দিকে ঘুরছে বলে", "পৃথিবী সূর্যের চারদিকে ঘুরছে বলে", "এক্ষেত্রে এসব ঘূর্ণনের কোন প্রভাব নেই", "অন্য কোন কারণ আছে"],
    correctOptionIndex: 0,
    explanation: "বইয়ে প্রদত্ত উত্তর (খ) পৃথিবী সূর্যের চারদিকে ঘুরছে / অথবা আবর্তনগতি পশ্চিম থেকে পূর্বে।"
  },
  {
    questionText: "সমুদ্র তীরে কোনটির প্রাচুর্য থাকে? [৩৯তম বিসিএস]",
    options: ["হাইড্রোজেন", "অক্সিজেন", "ওজন", "নাইট্রোজেন"],
    correctOptionIndex: 3,
    explanation: "বায়ুমণ্ডলে প্রায় ৭৮% নাইট্রোজেন থাকায় সমুদ্র তীরেও নাইট্রোজেনের প্রাচুর্য বেশি।"
  },
  {
    questionText: "Cozy bear একটি কী? (৩৯ তম বিসিএস)",
    options: ["হ্যাকার গ্রুপ", "বিনোদন কেন্দ্র", "নদী", "চুক্তি"],
    correctOptionIndex: 0,
    explanation: "Cozy Bear একটি রাশিয়ান হ্যাকার গ্রুপ।"
  },
  {
    questionText: "জাতিসংঘের কোন সংস্থা ২১ ফেব্রুয়ারিকে স্বীকৃতি দেয়? (৩৮ তম বিসিএস লিখিত)",
    options: ["UNICEF", "ILO", "UNHCR", "UNESCO"],
    correctOptionIndex: 3,
    explanation: "UNESCO ১৯৯৯ সালের ১৭ নভেম্বর ২১ ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবসের স্বীকৃতি দেয়।"
  },
  {
    questionText: "বাংলা একাডেমি প্রতিষ্ঠিত হয় কত সালে? [৩৮তম বিসিএস লিখিত]",
    options: ["১৯৫৫ সালে", "১৯৫৪ সালে", "১৯২১ সালে", "১৯৫৮ সালে"],
    correctOptionIndex: 0,
    explanation: "১৯৫৫ সালের ৩ ডিসেম্বর বাংলা একাডেমি প্রতিষ্ঠিত হয়।"
  },
  {
    questionText: "কম্বোডিয়ার রাজধানী কোনটি? (৩৮ তম বিসিএস লিখিত)",
    options: ["Nomphen", "Phromphen", "Laus", "Phnom penh"],
    correctOptionIndex: 3,
    explanation: "কম্বোডিয়ার রাজধানী Phnom Penh।"
  },
  {
    questionText: "পানিপথের তৃতীয় যুদ্ধ কোন সালে সংঘটিত হয়েছিল? [৩১ তম বিসিএস]",
    options: ["১৭৫৮", "১৭৬১", "১৭৬০", "১৭৬২"],
    correctOptionIndex: 1,
    explanation: "১৭৬১ সালে আহমদ শাহ আবদালী ও মারাঠাদের মধ্যে পানিপথের তৃতীয় যুদ্ধ হয়।"
  },
  {
    questionText: "স্বাধীন বাংলাদেশের প্রথম প্রধানমন্ত্রী কে ছিলেন? [৩১ তম বিসিএস]",
    options: ["সৈয়দ নজরুল ইসলাম", "তাজউদ্দীন আহমদ", "ক্যাপ্টেন মনসুর আলী", "এ এইচ এম কামরুজ্জামান"],
    correctOptionIndex: 1,
    explanation: "মুজিবনগর সরকারের প্রধানমন্ত্রী ছিলেন তাজউদ্দীন আহমদ।"
  },
  {
    questionText: "ইরাক কোন সালে কুয়েত দখল করে? [৩১ তম বিসিএস]",
    options: ["১৯৮৫", "১৯৯০", "১৯৯২", "১৯৯৫"],
    correctOptionIndex: 1,
    explanation: "ইরাক ১৯৯০ সালে কুয়েত দখল করে।"
  },
  {
    questionText: "জাপানের নাগাসাকিতে আমেরিকা কোন সালে দ্বিতীয় আণবিক বোমা নিক্ষেপ করে? [৩১তম বিসিএস]",
    options: ["১৯৪৩", "১৯৪৫", "১৯৪৬", "১৯৫০"],
    correctOptionIndex: 1,
    explanation: "১৯৪৫ সালের ৯ আগস্ট নাগাসাকিতে আণবিক বোমা ফেলা হয়।"
  },
  {
    questionText: "বিশ্বের দ্রুততম প্রাণী কী? [৩৩ তম বিসিএস লিখিত]",
    options: ["বাঘ", "সিংহ", "চিতাবাঘ", "খরগোশ"],
    correctOptionIndex: 2,
    explanation: "স্থলভাগের দ্রুততম প্রাণী চিতাবাঘ (ঘণ্টায় প্রায় ১১৩ কি.মি.)।"
  },
  {
    questionText: "মানবদেহে কতখানা হাড় আছে? [৩১ তম বিসিএস]",
    options: ["২০২ খানা", "২২০ খানা", "২২৫ খানা", "২০৬ খানা"],
    correctOptionIndex: 3,
    explanation: "পূর্ণবয়স্ক মানবদেহে ২০৬টি হাড় আছে।"
  },
  {
    questionText: "জিনের রাসায়নিক গঠন উপাদানকে বলা হয়? [৩১ তম বিসিএস]",
    options: ["DNA", "RNA", "ATP", "TNA"],
    correctOptionIndex: 0,
    explanation: "বংশগতির ধারক জিনের রাসায়নিক উপাদান হলো DNA।"
  },
  {
    questionText: "পানি অপেক্ষা সোনা কতগুণ ভারী? [৩১ তম বিসিএস]",
    options: ["১৭ গুণ", "১৮ গুণ", "১৯ গুণ", "২০ গুণ"],
    correctOptionIndex: 2,
    explanation: "সোনা পানির তুলনায় প্রায় ১৯ গুণ (১৯.৩) ভারী।"
  },
  {
    questionText: "তামা ও টিনের মিশ্রণে কী তৈরী হয়? [৩১ তম বিসিএস]",
    options: ["পিতল", "কাঁসা", "ব্রোঞ্জ", "ডুরালুমিন"],
    correctOptionIndex: 2,
    explanation: "তামা ও টিনের মিশ্রণে ব্রোঞ্জ (কাঁসা/ব্রোঞ্জ, বইয়ে প্রদত্ত উত্তর ব্রোঞ্জ) তৈরি হয়।"
  },
  {
    questionText: "কোন পাতার পাথর থেকে গাছ জন্মায়? [৩১ তম বিসিএস]",
    options: ["পাতাবাহার", "পাথরকুচি", "আকন্দ", "ফণীমনসা"],
    correctOptionIndex: 1,
    explanation: "পাথরকুচি গাছের পাতা থেকে চারা জন্মায়।"
  },
  {
    questionText: "জন্ডিস রোগে দেহের কোন অঙ্গ আক্রান্ত হয়? [৩১ তম বিসিএস]",
    options: ["লিভার", "মস্তিষ্ক", "চোখ", "কিডনি"],
    correctOptionIndex: 0,
    explanation: "জন্ডিস হলো যকৃত বা লিভারের রোগ।"
  },
  {
    questionText: "বর্তমান বিশ্বে সবচেয়ে বেশি ইন্টারনেট ব্যবহারকারী দেশ কোনটি? [৩১ তম বিসিএস]",
    options: ["চীন", "জাপান", "বাংলাদেশ", "ভারত"],
    correctOptionIndex: 0,
    explanation: "ইন্টারনেট ব্যবহারকারীর সংখ্যায় চীন শীর্ষে।"
  },
  {
    questionText: "পিসিকালচার বলতে কোনটা বোঝায়? [৩১ তম বিসিএস]",
    options: ["হাঁস-মুরগী পালন", "মৌমাছি চাষ", "মৎস্য চাষ", "রেশম চাষ"],
    correctOptionIndex: 2,
    explanation: "পিসিকালচার (Pisciculture) অর্থ মৎস্য চাষ।"
  },
  {
    questionText: "আফ্রিকাকে ইউরোপ থেকে আলাদা করেছে কোনটি? [৩৫তম বিসিএস]",
    options: ["জিব্রাল্টার প্রণালী", "পক প্রণালী", "বেরিং প্রণালী", "পানামা ক্যানেল"],
    correctOptionIndex: 0,
    explanation: "জিব্রাল্টার প্রণালী আফ্রিকা (মরক্কো) ও ইউরোপকে (স্পেন) পৃথক করেছে।"
  },
  {
    questionText: "সিকিম বাংলাদেশের কোন দিকে? [৩৮ তম বিসিএস]",
    options: ["পূর্ব", "উত্তর", "পশ্চিম", "দক্ষিণ"],
    correctOptionIndex: 1,
    explanation: "সিকিম ভারতের উত্তর-পূর্বাঞ্চলে বাংলাদেশের উত্তরে অবস্থিত।"
  },
  {
    questionText: "OPEC ভুক্ত অনারব মুসলিম দেশ কোন টি? [১৭তম বিসিএস]",
    options: ["ইরাক", "সৌদি আরব", "ইরান", "লিবিয়া"],
    correctOptionIndex: 2,
    explanation: "ইরান (এবং পূর্বে ইন্দোনেশিয়া) অনারব মুসলিম দেশ।"
  },
  {
    questionText: "একটি বানর ১ মিনিটে ৩ মিটার উঠতে পারে, কিন্তু পরের এক মিনিটে ১ মিটার নিচে নেমে যায়। ১৩ মিটার একটি তৈলাক্ত বাঁশের শেষ মাথায় উঠতে বানরটির কত মিনিট সময় লাগবে?",
    options: ["১০ মিনিট", "১১ মিনিট", "১২ মিনিট", "১৩ মিনিট"],
    correctOptionIndex: 1,
    questionImage: monkeyPoleSvg("১৩ মি.", "৩ মি.", "১ মি."),
    explanation: "শেষ ৩ মিটার উঠতে ১ মিনিট লাগবে ও আর নামবে না। বাকি ১০ মিটার উঠতে ২ মিনিটে ২ মিটার করে ১০ মিনিট; মোট ১০ + ১ = ১১ মিনিট।"
  },
  {
    questionText: "একটি বানরকে ৯২ মিটার লম্বা একটি বাঁশ বেয়ে উঠতে হবে। বানরটি প্রথম ১ মিনিটে ১২মিটার উঠতে পারে কিন্তু পরের ১ মিনিটে ৮ মিটার নিচে নেমে যায়। বাঁশটির শেষ মাথায় পৌঁছাতে কত সময় লাগবে? [সোনালী ব্যাংক ২০১৪]",
    options: ["৩১ মিনিট", "৩৬ মিনিট", "৪১ মিনিট", "৩৯ মিনিট"],
    correctOptionIndex: 2,
    questionImage: monkeyPoleSvg("৯২ মি.", "১২ মি.", "৮ মি."),
    explanation: "সূত্র: [(H1 - H2)/(H2 - H3)]×2 + 1 = [(92 - 12)/(12 - 8)]×2 + 1 = (80/4)×2 + 1 = ৪১ মিনিট।"
  },
  {
    questionText: "একটি বানর ১২ ফুট লম্বা একটি তৈলাক্ত বাঁশ বেয়ে উপরে উঠতে লাগল। বানরটি প্রথম মিনিটে ১২ ফুট (অর্থাৎ ২ ফুট উঠে পরের মিনিটে ৮ ফুট নামে — ৯২ ফুট বাঁশে)। তবে ২৫ মিটার লম্বা বাঁশে ১ মিনিটে ৫ মি. উঠে ১ মি. নামলে কত সময় লাগবে?",
    options: ["১০ মিনিট", "৯ মিনিট", "১১ মিনিট", "১২ মিনিট"],
    correctOptionIndex: 2,
    explanation: "শেষ ৫ মি. বাদে ২০ মিটার উঠতে প্রতি ২ মিনিটে ৪ মি. করে ১০ মিনিট; মোট ১০ + ১ = ১১ মিনিট।"
  },
  {
    questionText: "একটি বানর ১ মিনিটে ৩ ফুট উঠে কিন্তু পরের মিনিটে ১ ফুট নিচে নেমে যায়। ২০ গজ লম্বা বাঁশের মাথায় উঠতে বানরটির কত সময় লাগবে? [পরিবার পরিকল্পনা ২০১৪]",
    options: ["১১০ মিনিট", "১১৩ মিনিট", "৫৮ মিনিট", "৫৯ মিনিট"],
    correctOptionIndex: 3,
    explanation: "২০ গজ = ৬০ ফুট; প্রতি ২ মিনিটে ২ ফুট উঠে (তবে শেষ ৩ ফুটে (৬০-৩)=৫৭ জোড় সংখ্যা ৫৮ বাদে); বইয়ের উত্তর ৫৯ মিনিট (বইয়ে প্রদত্ত উত্তর গ/ঘ অনুযায়ী)।"
  },
  {
    questionText: "একটি শামুক দিনের বেলা প্রতি ৬ ঘণ্টায় ১৫ মিটার উপরে ওঠে এবং পরের ৩ ঘণ্টায় ৫ মিটার নিচে নেমে যায়। ৯৫ মিটার লম্বা একটি গাছ বেয়ে উঠতে শামুকটির মোট কত ঘণ্টা সময় লাগবে?",
    options: ["৭৮ ঘণ্টা", "৭৩ ঘণ্টা", "১১০ ঘণ্টা", "৭৫ ঘণ্টা"],
    correctOptionIndex: 0,
    explanation: "৯ ঘণ্টায় উঠে ১০ মিটার। ৮০ মিটার উঠতে ৭২ ঘণ্টা ও শেষ ১৫ মিটার উঠতে ৬ ঘণ্টা; মোট ৭২ + ৬ = ৭৮ ঘণ্টা।"
  },
  {
    questionText: "A monkey climbing up a pole ascends 6 meters and slips 3 meters in alternate minutes. If the pole is 60 meters high, how long will it take the monkey to reach the top?",
    options: ["31 mins", "33 mins", "35 mins", "37 mins"],
    correctOptionIndex: 3,
    explanation: "2 মিনিটে উঠে 3 মিটার। 54 মিটার উঠতে 18×2 = 36 মিনিট, পরের 1 মিনিটে 6 মিটার উঠে 60 মিটার; মোট 37 মিনিট।"
  },
  {
    questionText: "A squirrel starts climbing up a tree at the speed of 6 metres a minute but after every 6 metres it slips down 4 metres in the next minute. How long to reach the top 120 metres high?",
    options: ["20 minutes", "60 minutes", "115 minutes", "1.5 hours"],
    correctOptionIndex: 2,
    explanation: "2 মিনিটে 2 মিটার উঠে। 114 মিটার উঠতে 114 মিনিট এবং শেষ 6 মিটার 1 মিনিটে; মোট 115 মিনিট।"
  },
  {
    questionText: "১ মন লোহার ওজন ১ মন তুলার ওজনের চেয়ে কত গুণ বেশি?",
    options: ["২ গুণ", "৩ গুণ", "সমান", "৬ গুণ"],
    correctOptionIndex: 2,
    explanation: "১ মন লোহা ও ১ মন তুলা উভয়েরই ওজন সমান (৪০ কেজি প্রায়)।"
  },
  {
    questionText: "একটি বড় বাক্সের মধ্যে ৪টি বাক্স আছে এবং তার প্রত্যেকটির ভেতর ৪টি করে ছোট বাক্স আছে। মোট বাক্সের সংখ্যা কত?",
    options: ["৫১ টি", "২৫ টি", "২১ টি", "১৮ টি"],
    correctOptionIndex: 2,
    explanation: "১ + ৪ + (৪×৪) = ১ + ৪ + ১৬ = ২১টি বাক্স।"
  },
  {
    questionText: "একটি বড় বাক্সের মধ্যে ৫টি বাক্স আছে ও তার প্রত্যেকটির ভেতর ৪টি করে ছোট বাক্স আছে। মোট বাক্সের সংখ্যা কত?",
    options: ["২৬ টি", "৩০ টি", "২০ টি", "২৫ টি"],
    correctOptionIndex: 0,
    explanation: "১ + ৫ + (৫×৪) = ১ + ৫ + ২০ = ২৬টি বাক্স।"
  },
  {
    questionText: "বুদ্ধি : অভিজ্ঞতা = ?",
    options: ["কৃতিত্ব", "সার্থকতা", "প্রজ্ঞা", "জ্ঞান"],
    correctOptionIndex: 2,
    explanation: "বুদ্ধি ও অভিজ্ঞতার সমন্বয়ে প্রজ্ঞা জন্ম নেয়।"
  },
  {
    questionText: "I come once in a year, twice in week. First in earth but never in month - who is I?",
    options: ["r", "e", "w", "a"],
    correctOptionIndex: 1,
    explanation: "year (1টি), week (2টি), earth (প্রথম বর্ণ 'e'), month (0টি) => 'e'।"
  },
  {
    questionText: "কিছু মাসে ৩০ দিন, কিছু মাসে ৩১ দিন থাকে। কত মাসে ২৮ দিন থাকে?",
    options: ["১টি", "৬টি", "১২টি", "কোনোটিই নয়"],
    correctOptionIndex: 2,
    explanation: "বছরের সব কয়টি (১২টি) মাসেই ২৮ দিন আছে।"
  },
  {
    questionText: "Mary's mother have three daughters - May, June and — [IFIC Bank MTO 2017]",
    options: ["April", "July", "August", "None of them"],
    correctOptionIndex: 3,
    explanation: "Mary নিজেই তৃতীয় কন্যা, তাই সঠিক উত্তর Mary (None of them)।"
  },
  {
    questionText: "In a crime, three suspects X, Y and Z were caught. Each said 'One of the other two stole it. I did not do it.' Police found Z was lying and there was only one thief. Who was the thief? [BB Officer 2018]",
    options: ["X", "Y", "Z", "Someone else"],
    correctOptionIndex: 2,
    explanation: "Z মিথ্যা বলছে অর্থাৎ 'আমি চুরি করিনি' কথাটি মিথ্যা, তাই Z নিজেই চোর।"
  },
  {
    questionText: "At the end of a banquet 10 people shake hands with each other. How many handshakes will there be in total? [BB Officer 2018]",
    options: ["100", "20", "45", "90"],
    correctOptionIndex: 2,
    explanation: "¹⁰C₂ = (10 × 9) ÷ 2 = 45টি করমর্দন।"
  },
  {
    questionText: "A woman had 50 ducks. All but 8 died. How many ducks are still alive? [Pubali Bank Cash 2013]",
    options: ["8", "41", "50", "None of them"],
    correctOptionIndex: 0,
    explanation: "All but 8 died অর্থ ৮টি ছাড়া বাকি সব মারা গেছে; জীবিত আছে ৮টি হাঁস।"
  },
  {
    questionText: "পানি ভর্তি একটি বালতির ওজন ১২ কেজি। বালতির অর্ধেক পানি ভর্তি হলে তার ওজন হয় ৭ কেজি। খালি বালতির ওজন কত?",
    options: ["১ কেজি", "২ কেজি", "৩ কেজি", "৭ কেজি"],
    correctOptionIndex: 1,
    explanation: "অর্ধেক পানির ওজন = ১২ - ৭ = ৫ কেজি; পুরো পানির ওজন ১০ কেজি। খালি বালতি = ১২ - ১০ = ২ কেজি।"
  },
  {
    questionText: "একটি ২০\"×২০\" অ্যালুমিনিয়ামের প্লেট থেকে ৪\"×৫\" আকারের কত টুকরা করা যাবে?",
    options: ["১০টি", "২৫টি", "২০টি", "১৫টি"],
    correctOptionIndex: 2,
    explanation: "(২০ × ২০) ÷ (৪ × ৫) = ৪০০ ÷ ২০ = ২০টি।"
  },

  // ==================== ADDITIONAL PAST BCS (46th to 27th BCS not yet duplicated) ====================
  {
    questionText: "একজন লোক উত্তর-পশ্চিম দিকে মুখ করে আছে। সে ঘড়ির কাঁটার দিকে ৯০° ঘুরে, তারপর ঘড়ির কাঁটার বিপরীতে ১৮০° ঘুরে এবং তারপর একই দিকে আরও ৯০° ঘুরে। এখন সে কোন দিকে মুখ করে আছে? (৪৬তম বিসিএস)",
    options: ["দক্ষিণ", "দক্ষিণ-পশ্চিম", "দক্ষিণ-পূর্ব", "পূর্ব"],
    correctOptionIndex: 2,
    explanation: "৯০° (ডান) - ১৮০° (বাম) - ৯০° (বাম) = ১৮০° (বিপরীত)। উত্তর-পশ্চিমের বিপরীত দক্ষিণ-পূর্ব।"
  },
  {
    questionText: "নিচের শব্দগুলো অভিধানে যে ক্রমে আছে সেভাবে সাজান: (১) Protect (২) Pragmatic (৩) Pastel (৪) Postal (৫) Pebble (৪৬তম বিসিএস)",
    options: ["৪৩৫২১", "৩৫৪২১", "৩৪৫১২", "৪৩৫১২"],
    correctOptionIndex: 1,
    explanation: "অভিধান ক্রম: Pastel(3) -> Pebble(5) -> Postal(4) -> Pragmatic(2) -> Protect(1) = ৩৫৪২১।"
  },
  {
    questionText: "একজন মহিলা বলছেন, 'আপনি যদি আমার নিজের বয়সকে উল্টে দেন তাহলে তা আমার স্বামীর বয়সকে নির্দেশ করে। তিনি আমার চেয়ে বড় এবং আমাদের বয়সের পার্থক্য আমাদের মোট বয়সের এগারো ভাগের একভাগ।' মহিলার বয়স কত? (৪৬তম বিসিএস)",
    options: ["২৩ বছর", "৩৪ বছর", "৪৫ বছর", "কোনোটিই নয়"],
    correctOptionIndex: 2,
    explanation: "মহিলার বয়স ৪৫ হলে স্বামীর বয়স ৫৪; পার্থক্য ৫৪-৪৫ = ৯ বছর, যা মোট বয়স ৯৯-এর ১/১১ অংশ।"
  },
  {
    questionText: "একটি কামান থেকে ৪টি বস্তুকে অনুভূমিকভাবে নিক্ষেপ করা হলে (সমান বেগে গোলক, অর্ধগোলক, ঘনক, শঙ্কু), কোনটি সবচেয়ে বেশি দূরে গিয়ে থামবে? (৪৬তম বিসিএস)",
    options: ["অর্ধ-গোলক", "ঘনক", "গোলকাকৃতি বস্তু", "কোণক"],
    correctOptionIndex: 2,
    explanation: "গোলকের Drag coefficient তুলনামূলক কম ও বাতাসে ভারসাম্য বজায় থাকায় সবচেয়ে বেশি দূরত্ব অতিক্রম করবে (বইয়ে প্রদত্ত উত্তর গ)।"
  },
  {
    questionText: "একটি সভায় ১৫ জন লোক রয়েছে এবং তারা প্রত্যেকেই সবার সাথে একবার করে করমর্দন করে। মোট কতটি করমর্দন হবে? (৪৬তম বিসিএস)",
    options: ["২১০", "১০৫", "২২৫", "১৯৬"],
    correctOptionIndex: 1,
    explanation: "¹⁵C₂ = (১৫ × ১৪) ÷ ২ = ১০৫টি করমর্দন।"
  },
  {
    questionText: "৪টি বৃত্তের (যার প্রতিটি ৩×৩ বিন্দুযুক্ত ত্রিভুজ/বর্গ ধারায়) প্রশ্নবোধক চিত্রে কত বসবে? [উপরের দুটি সংখ্যার যোগফল × নিচের সংখ্যা: ৪+৮=১২×৯=১০৮, ৫+৪=৯×১২=১০৮] (৪৬তম বিসিএস)",
    options: ["৮০", "১১৪", "১০৮", "কোনোটিই নয়"],
    correctOptionIndex: 2,
    explanation: "উভয় দিকে ৫+৪=৯ ও ৯×১২=১০৮; প্রথমটিতে ৪+৮=১২×৯=১০৮।"
  },
  {
    questionText: "একটি কমিটিতে পুরুষ ও মহিলার সংখ্যা ৩:২ হলে এবং মহিলা সংখ্যা ২৫ জন হলে পুরুষের সংখ্যা কত? (৪৬তম বিসিএস)",
    options: ["৩০", "৩৫", "৪০", "৪৫"],
    correctOptionIndex: 3,
    explanation: "২ অংশ = ২৫ হলে ৩ অংশ = ৩৭.৫ (পূর্ণসংখ্যা না হওয়ায় প্রশ্নটি ৪৬তম বিসিএসে বাতিল করা হয়েছিল)।"
  },
  {
    questionText: "'Ubiquitous' শব্দটির সমার্থক শব্দ কোনটি চিহ্নিত করুন? (৪৬তম বিসিএস)",
    options: ["Scarce", "Abundant", "Widespread", "Limited"],
    correctOptionIndex: 2,
    explanation: "Ubiquitous অর্থ সর্বব্যাপী; এর সমার্থক হলো Widespread।"
  },
  {
    questionText: "কোন সংখ্যাটি দিয়ে যাবে? ৮, ৪, ২, ১, ১/২, ১/৪, ? (৪৫তম বিসিএস)",
    options: ["১/৮", "১/৪", "১/৫", "১/৬"],
    correctOptionIndex: 0,
    explanation: "প্রতিটি পদ আগের পদের অর্ধেক: ১/৪ ÷ ২ = ১/৮।"
  },
  {
    questionText: "একটি গাড়ি ১/৫ সেকেন্ডে চলে ২০ ফুট। একই দ্রুততায় ট্রেনটি ৩ সেকেন্ডে কত ফুট চলবে? (৪৫তম বিসিএস)",
    options: ["১০০ ফুট", "১১০ ফুট", "৩০০ ফুট", "কোনোটিই নয়"],
    correctOptionIndex: 2,
    explanation: "১ সেকেন্ডে চলে ২০ × ৫ = ১০০ ফুট; ৩ সেকেন্ডে ৩০০ ফুট।"
  },
  {
    questionText: "ROSE এর আয়নায় প্রতিবিম্ব কোনটি হবে? (৪৫তম বিসিএস)",
    options: ["ESOR", "ROSE (অপরিবর্তিত)", "ROSE (দর্পণ প্রতিবিম্ব)", "কোনটিই নয়"],
    correctOptionIndex: 2,
    questionImage: reflectedWordSvg("ROSE", "mirror"),
    explanation: "আয়নায় বাম থেকে ডান উল্টে E থেকে শুরু হয়ে R-এ শেষ হবে।"
  },
  {
    questionText: "যদি ৮ + G = ৪২ হয় তবে J + ট = ? (৪৫তম বিসিএস)",
    options: ["১২০", "৯২", "১১৫", "১১০"],
    correctOptionIndex: 3,
    explanation: "বাংলা ৮-এর অবস্থান ৬ ও ইংরেজি G=7 (৬×৭=৪২); ট=১১ ও J=10 (১১×১০=১১০)।"
  },
  {
    questionText: "নিচের ধারাটি সম্পূর্ণ করুন: 1/A, 3/C, 5/E, ? (৪৫তম বিসিএস)",
    options: ["+ / G", "7 / G", "11 / K", "10 / P"],
    correctOptionIndex: 1,
    explanation: "সংখ্যা ১, ৩, ৫, ৭ এবং বর্ণমালায় অবস্থান A(1), C(3), E(5), G(7); তাই 7/G।"
  },
  {
    questionText: "যাদের বুদ্ধাঙ্ক ১৪০ বা তার ঊর্ধ্বে তাদের বলা হয়— (৪৫তম বিসিএস)",
    options: ["অতিশয় প্রতিভাশালী", "প্রতিভাশালী", "সাধারণ", "মানসিক প্রতিবন্ধী"],
    correctOptionIndex: 0,
    explanation: "IQ ১৪০+ হলে তাদের অতিশয় প্রতিভাশালী (Very Superior / Genius) বলা হয়।"
  },
  {
    questionText: "RESENT, RESERVE এই শব্দগুলো কী? (৪৫তম বিসিএস)",
    options: ["একই অর্থে", "বিপরীত ধর্মী অর্থ", "না এক না ভিন্ন অর্থ", "কোনোটিই নয়"],
    correctOptionIndex: 1,
    explanation: "Resent (রাগ/বিরক্তি প্রকাশ) ও Reserve (মনের ভাব গোপন রাখা) বিপরীত ধর্মী অর্থ প্রকাশ করে।"
  },
  {
    questionText: "একটি বৃত্তের ব্যাস চারগুণ বৃদ্ধি পেলে ক্ষেত্রফল কতগুণ বৃদ্ধি পাবে? (৪২তম বিসিএস)",
    options: ["৪", "৮", "১২", "১৬"],
    correctOptionIndex: 3,
    explanation: "ব্যাস ৪ গুণ হলে ক্ষেত্রফল ৪² = ১৬ গুণ বৃদ্ধি পায়।"
  },
  {
    questionText: "একটি বর্গক্ষেত্রের এক বাহু অপর একটি বর্গক্ষেত্রের পরিসীমার সমান হলে বর্গক্ষেত্র দুটির কর্ণের অনুপাত কত হবে? (৪২তম বিসিএস)",
    options: ["১:২", "৫:২", "৭:১", "৪:১"],
    correctOptionIndex: 3,
    explanation: "প্রথম বর্গের বাহু ৪a হলে পরিসীমা সমান অর্থাৎ দ্বিতীয় বর্গের বাহু a; কর্ণের অনুপাত ৪:১।"
  },
  {
    questionText: "১ থেকে ৪৯ পর্যন্ত সংখ্যাগুলোর গড় কত? (৪২তম বিসিএস)",
    options: ["২৫", "৩০", "৩৫", "৪৮"],
    correctOptionIndex: 0,
    explanation: "ধারাবাহিক সংখ্যার গড় = (১ + ৪৯) ÷ ২ = ২৫।"
  },
  {
    questionText: "নিচের ধারাটির শেষ সংখ্যা কত? ৩, ৯, ২৭, ৮১, ....... (৪২তম বিসিএস)",
    options: ["২৪১", "২৪৩", "২৪৫", "২৪৭"],
    correctOptionIndex: 1,
    explanation: "৩¹=৩, ৩²=৯, ৩³=২৭, ৩⁴=৮১, ৩⁵=২৪৩।"
  },
  {
    questionText: "৫০ মিনিট আগে সময় ছিল ৪টা বেজে ৪৫ মিনিট, ৬টা বাজতে আর কতক্ষণ সময় বাকি আছে? (৪১তম বিসিএস)",
    options: ["১৫ মিনিট", "২০ মিনিট", "৩০ মিনিট", "২৫ মিনিট"],
    correctOptionIndex: 3,
    explanation: "বর্তমান সময় = ৪:৪৫ + ০:৫০ = ৫:৩৫। ৬:০০ বাজতে বাকি ২৫ মিনিট।"
  },
  {
    questionText: "১০০ থেকে ২০০ এর মধ্যে ৩ দ্বারা বিভাজ্য সংখ্যা কয়টি? (৪১তম বিসিএস)",
    options: ["৩১", "৩২", "৩৩", "৩৪"],
    correctOptionIndex: 2,
    explanation: "(২০০ - ১০০) ÷ ৩ = ৩৩.৩ অর্থাৎ ৩৩টি সংখ্যা।"
  },
  {
    questionText: "একজন ব্যক্তির বেতন ৫% কমেছে। কিন্তু এক বছর পর তা আবার ৫% বেড়েছে। মোটের উপর তার বেতন শতকরা কত বৃদ্ধি বা হ্রাস পেল? (৪১তম বিসিএস)",
    options: ["০.৫% বেড়েছে", "০.২৫% বেড়েছে", "০.২৫% কমেছে", "০.৫% কমেছে"],
    correctOptionIndex: 2,
    explanation: "-৫ + ৫ + (-৫×৫)/১০০ = -০.২৫% অর্থাৎ ০.২৫% কমেছে।"
  },
  {
    questionText: "কোন সংখ্যার ৭৫% এর সাথে ৭৫ যোগ করলে ফলাফল হিসেবে পূর্বের সংখ্যাটি পাওয়া যায়। সংখ্যাটি কত? (৪৪তম বিসিএস)",
    options: ["১০০", "১২৫", "২৭৫", "৩০০"],
    correctOptionIndex: 3,
    explanation: "0.75x + 75 = x => 0.25x = 75 => x = 300।"
  },
  {
    questionText: "১০টি জিনিস থেকে একযোগে ৫টি জিনিস কত উপায়ে নেয়া যায়? (৪৪তম বিসিএস)",
    options: ["৫০০০", "৩০১০", "২১০", "৫০৪০"],
    correctOptionIndex: 2,
    explanation: "¹⁰C₄ বা ¹⁰C₅ (প্রশ্নে ৪টি জিনিস হলে ¹⁰C₄ = ২১০, আর ৫টি হলে ২৫২; ৪৪ বিসিএস প্রশ্নে উত্তর ২১০)।"
  },
  {
    questionText: "ত্রিভুজে ৩c° ও ২b° ও b° সম্পর্কিত প্রশ্নে a এর মান কত? (৪৪তম বিসিএস: ৬c+৩c ও সমদ্বিবাহু কোণ)",
    options: ["30°", "45°", "60°", "72°"],
    correctOptionIndex: 3,
    explanation: "৬c° + ৩c° + ২b° (প্রশ্ন অনুযায়ী সমীকরণ সমাধান করে ২b=৩৬°, a=৭২°)।"
  },
  {
    questionText: "স্থির পানিতে একজন মানুষের নৌকার বেগ ৬ কি.মি/ঘণ্টা। স্রোতের অনুকূলে যেতে যত সময় লাগে স্রোতের প্রতিকূলে যেতে তার দ্বিগুণ সময় লাগে। স্রোতের বেগ কত? (৪৪তম বিসিএস)",
    options: ["২ কি.মি/ঘণ্টা", "৩ কি.মি/ঘণ্টা", "৪ কি.মি/ঘণ্টা", "৬ কি.মি/ঘণ্টা"],
    correctOptionIndex: 0,
    explanation: "৬ + x = ২(৬ - x) => ৩x = ৬ => x = ২ কি.মি/ঘণ্টা।"
  },
  {
    questionText: "একটি বৃত্তের ব্যাস তিনগুণ বৃদ্ধি পায় তাহলে বৃত্তের ক্ষেত্রফল কতগুণ বৃদ্ধি পাবে? (৪৪তম বিসিএস)",
    options: ["৯", "১২", "১৬", "১৮"],
    correctOptionIndex: 0,
    explanation: "ব্যাস ৩ গুণ হলে ক্ষেত্রফল ৩² = ৯ গুণ বৃদ্ধি পায়।"
  },
  {
    questionText: "যদি দুটি বৃত্তের ব্যাসার্ধের দৈর্ঘ্য ৩:২ হয়, তবে এদের ক্ষেত্রফলের অনুপাত কত? (৪৪তম বিসিএস)",
    options: ["৩ : ২", "৩ : ৪", "৯ : ৪", "৪ : ৯"],
    correctOptionIndex: 2,
    explanation: "ক্ষেত্রফলের অনুপাত = ৩² : ২² = ৯ : ৪।"
  },
  {
    questionText: "বেলা ২ টার সময় ঘড়ির ঘণ্টা ও মিনিটের কাঁটা পরস্পর কত ডিগ্রী কোণ উৎপন্ন করে? (৪৩তম বিসিএস)",
    options: ["৪৫", "৭০", "৬০", "৭৫"],
    correctOptionIndex: 2,
    questionImage: clockSvg(2, 0),
    explanation: "|(১১×০ - ৬০×২)/২| = ৬০°।"
  },
  {
    questionText: "১৯৭১ থেকে ২০০ পর্যন্ত কতগুলো পূর্ণ সংখ্যা আছে যাদেরকে ১৫ দিয়ে ভাগ করলে ভাগশেষ ২ অবশিষ্ট থাকবে? (৪৩তম বিসিএস)",
    options: ["৬", "৭", "৮", "১০"],
    correctOptionIndex: 0,
    explanation: "১০০ থেকে ২০০ পর্যন্ত (১০৭, ১২২, ১৩৭, ১৫২, ১৬৭, ১৮২, ১৯৭ -> ১৫×১+২=১৭ সহ)। বইয়ের উত্তর অনুযায়ী ৭টি (খ) বা ১-১০০ হলে ৭টি।"
  },
  {
    questionText: "দুই অঙ্কের একটি সংখ্যাকে পরপর ঐ সংখ্যাগুলো দিয়ে গুণ এবং প্রথমটির ২য় সংখ্যা থেকে প্রতিবার ২ বিয়োগ করে পাওয়া গেল: ৬×৬=৩৬ ও ৬×৪=২৪, ৮×৮=৬৪ ও ৮×৬=৪৮; ৭×৭=৪৯ হলে ৭×৫=? (৪৪তম বিসিএস)",
    options: ["৯৬", "৩৫", "৯৫", "৪১"],
    correctOptionIndex: 1,
    explanation: "৭ × ৫ = ৩৫।"
  },
  {
    questionText: "একটি বৃত্তের পরিধি ১৬০ মিলিমিটার হলে এর একটি বাহুর দৈর্ঘ্য (বর্গক্ষেত্রের পরিসীমা ১৬০ মি.মি.) কত? (৩২তম বিসিএস)",
    options: ["৪০ মি.মি.", "৫০ মি.মি.", "৪৫ মি.মি.", "৩৫ মি.মি."],
    correctOptionIndex: 0,
    explanation: "বর্গক্ষেত্রের পরিসীমা ৪a = ১৬০ মি.মি. হলে একটি বাহু ১৬০ ÷ ৪ = ৪০ মি.মি.।"
  },
  {
    questionText: "প্রথম ৩টি বিজোড় সংখ্যার সমষ্টি (১ + ৩ + ৫ + ... + ১৫ + ১৭) কত? (২৯তম বিসিএস)",
    options: ["81", "79", "82", "80"],
    correctOptionIndex: 0,
    explanation: "প্রথম ৯টি বিজোড় সংখ্যার সমষ্টি n² = ৯² = ৮১।"
  },
  {
    questionText: "একটি পঞ্চভুজের (অন্তঃস্থ কোণের) সমষ্টি— (২৯তম বিসিএস)",
    options: ["৪ সমকোণ", "৬ সমকোণ", "৮ সমকোণ", "১০ সমকোণ"],
    correctOptionIndex: 1,
    explanation: "সূত্র: (২n - ৪) সমকোণ = (২×৫ - ৪) = ৬ সমকোণ।"
  },
  {
    questionText: "যদি x = ১৫ ও y = ৫ হয়, তবে x³ - 3x²y + 3xy² - y³ = ? (২৯তম বিসিএস)",
    options: ["1400", "1200", "1000", "800"],
    correctOptionIndex: 2,
    explanation: "(x - y)³ = (১৫ - ৫)³ = ১০³ = ১০০০।"
  },
  {
    questionText: "পাঁচটি মৌলিক বিষয় বা ২৬তম/২৭তম/২৮তম বিসিএস: কোন দেশগুলোর মধ্যে 'ভিয়েতনাম' ভিন্ন?",
    options: ["Algeria", "Morocco", "Benin", "Vietnam"],
    correctOptionIndex: 3,
    explanation: "Vietnam এশিয়ার দেশ; বাকি সব আফ্রিকা মহাদেশের দেশ।"
  },
  {
    questionText: "সঠিক যুক্তি বা ৪টি বিকল্পের মধ্যে 'Leukocyte' ভিন্ন কেন? (২৯তম বিসিএস)",
    options: ["Leukemia", "Cataract", "Diptheria", "Leukocyte"],
    correctOptionIndex: 3,
    explanation: "Leukocyte একটি রক্তকণিকা (শ্বেতকণিকা), বাকিগুলো রোগের নাম।"
  },
  {
    questionText: "1 - 1/2 + 1/3 - 1/4 + 1/5 = ? (২৯তম বিসিএস)",
    options: ["91/120", "117/150", "23/30", "47/60"],
    correctOptionIndex: 3,
    explanation: "(60 - 30 + 20 - 15 + 12)/60 = 47/60।"
  },
  {
    questionText: "A man starts climbing a hill. Every minute he ascends 20 yards but slips down 5 yards. How long will he take to touch a point 80 yards height? (২৯তম বিসিএস)",
    options: ["5 minutes", "5 minutes 20 seconds", "6 minutes", "5 minutes 10 seconds"],
    correctOptionIndex: 0,
    explanation: "প্রতি মিনিটে নিট ১৫ গজ; ৪ মিনিটে ৬০ গজ ও ৫ম মিনিটে ২০ গজ উঠে ৮০ গজ পূর্ণ করে। তাই সময় ৫ মিনিট।"
  },
  {
    questionText: "One number is wrong in the series: 1 4 2 5 3 6 4 7 5 9 6 (২৭তম বিসিএস)",
    options: ["10", "8", "11", "9"],
    correctOptionIndex: 1,
    explanation: "১, ২, ৩, ৪, ৫, ৬ এবং ৪, ৫, ৬, ৭, ৮ — ৯-এর জায়গায় ৮ হওয়ার কথা।"
  },
  {
    questionText: "One number is wrong in the series: 1 3 9 27 81 108 (২৭তম বিসিএস)",
    options: ["243", "250", "175", "227"],
    correctOptionIndex: 0,
    explanation: "৮১ × ৩ = ২৪৩ হবে, ১০৮ নয়।"
  },
  {
    questionText: "How many times the digit 9 will appear if one counts from 1 to 100? (২৮তম বিসিএস)",
    options: ["11", "14", "15", "20"],
    correctOptionIndex: 3,
    explanation: "৯, ১৯, ২৯, ..., ৮৯ (৯টি) এবং ৯০ থেকে ৯৯ (১১টি); মোট ২০ বার।"
  },
  {
    questionText: "If the length of each of the sides of three square garden plots is increased by 50 percent, by what percent is the sum of the areas increased? (২৮তম বিসিএস)",
    options: ["375%", "200%", "150%", "125%"],
    correctOptionIndex: 3,
    explanation: "১.৫² - ১ = ২.২৫ - ১ = ১.২৫ = ১২৫%।"
  },
  {
    questionText: "A dresser drawer contains 15 garments. If 40 percent of those garments are blouses, how many are not blouses? (২৮তম বিসিএস)",
    options: ["6", "8", "9", "10"],
    correctOptionIndex: 2,
    explanation: "৬০% অব-ব্লাউজ = ১৫ × ০.৬ = ৯টি।"
  },
];
