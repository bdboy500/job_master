import {
  BookOpen,
  Calculator,
  Globe,
  GraduationCap,
  FileText,
  Award,
  Briefcase,
} from "lucide-react";
import type { Question } from "@/src/data";

export interface RoutineItem {
  id: string;
  title: string;
  completed: boolean;
  category: string;
}

// Type definition for Taken Test
export interface TakenTest {
  id: string;
  name: string;
  score: number;
  total: number;
  time: string;
  percentage: number;
}

// Bengali number converter helper
export function toBnDigits(num: number | string): string {
  return String(num).replace(/\d/g, digit => "০১২৩৪৫৬৭৮৯"[+digit]);
}

// Live Exam Remaining Time Formatter
// রুলস: দিন থাকলে সাথে ঘণ্টা শো করবে। ঘণ্টা থাকলে ০ দিন দেখাবে না, ঘণ্টা ও মিনিট দেখাবে।
// আর শুধু মিনিট থাকলে শুধু মিনিট দেখাবে, দিন এবং ঘণ্টা বা ০ দিন ০ ঘণ্টা দেখাবে না।
export function formatLiveRemaining(endDateTime?: string, startDateTime?: string, createdAt?: string): string {
  const nowMs = Date.now();
  let endMs: number = 0;

  if (endDateTime) {
    const parsed = new Date(endDateTime).getTime();
    if (!isNaN(parsed)) endMs = parsed;
  }
  if (!endMs && startDateTime) {
    const parsed = new Date(startDateTime).getTime();
    if (!isNaN(parsed)) endMs = parsed + 24 * 60 * 60 * 1000;
  }
  if (!endMs && createdAt) {
    const parsed = new Date(createdAt).getTime();
    if (!isNaN(parsed)) endMs = parsed + 24 * 60 * 60 * 1000;
  }
  if (!endMs) {
    endMs = nowMs + 12 * 60 * 60 * 1000;
  }

  const diffMs = Math.max(0, endMs - nowMs);
  const totalSecs = Math.floor(diffMs / 1000);

  if (totalSecs <= 0) {
    return "সময় শেষ";
  }

  const days = Math.floor(totalSecs / 86400);
  const remDaySecs = totalSecs % 86400;
  const hours = Math.floor(remDaySecs / 3600);
  const mins = Math.floor((remDaySecs % 3600) / 60);
  const secs = remDaySecs % 60;

  // ১. দিন থাকলে সাথে ঘণ্টা শো করবে
  if (days > 0) {
    return `সময় বাকী: ${toBnDigits(days)} দিন ${toBnDigits(hours)} ঘণ্টা`;
  }

  // ২. দিন না থাকলে কিন্তু ঘণ্টা থাকলে (০ দিন দেখাবে না), ঘণ্টা আর মিনিট দেখাবে
  if (hours > 0) {
    return `সময় বাকী: ${toBnDigits(hours)} ঘণ্টা ${toBnDigits(mins)} মিনিট`;
  }

  // ৩. দিন ও ঘণ্টা না থাকলে (শুধু মিনিট থাকলে শুধু মিনিট দেখাবে, দিন এবং ঘণ্টা বা ০ দিন ০ ঘণ্টা দেখাবে না)
  if (mins > 0) {
    return `সময় বাকী: ${toBnDigits(mins)} মিনিট`;
  }

  // ৪. শুধু সেকেন্ড অবশিষ্ট থাকলে
  return `সময় বাকী: ${toBnDigits(secs)} সেকেন্ড`;
}

export function formatLiveElapsed(startDateTime?: string, createdAt?: string, endDateTime?: string): string {
  return formatLiveRemaining(endDateTime, startDateTime, createdAt);
}

// Live Exam Participant Display Helper
// প্রথম ঘন্টায় ১০+ জন, প্রতি ঘন্টায় ১০ জন করে ২৪ ঘন্টা পর্যন্ত ১০ জন করে বাড়বে। এরপর প্রতি ১ দিনে ১০ জন করে বাড়বে।
// এর সাথে রিয়েল পরীক্ষার্থীর সংখ্যা যোগ করে ইউজারকে দেখানো হয়।
export function getExamParticipantDisplay(
  startDateTime?: string,
  createdAt?: string,
  realParticipants: number = 0
): string {
  let startMs = 0;
  if (startDateTime) {
    const parsed = new Date(startDateTime).getTime();
    if (!isNaN(parsed)) startMs = parsed;
  }
  if (!startMs && createdAt) {
    const parsed = new Date(createdAt).getTime();
    if (!isNaN(parsed)) startMs = parsed;
  }
  if (!startMs) {
    startMs = Date.now();
  }

  const nowMs = Date.now();
  const elapsedMs = Math.max(0, nowMs - startMs);
  const elapsedHours = Math.floor(elapsedMs / (1000 * 60 * 60));

  let demoCount = 10;
  if (elapsedHours < 24) {
    // ১ম ঘন্টায় (elapsedHours = 0) ১০+, এরপর প্রতি ঘন্টায় ১০ জন করে ২৪ ঘন্টা পর্যন্ত
    demoCount = (elapsedHours + 1) * 10;
  } else {
    // ২৪ ঘন্টা পর্যন্ত ২৪০+ জন, এরপর প্রতি ১ দিনে ১০ জন করে বাড়বে
    const additionalDays = Math.floor((elapsedHours - 24) / 24) + 1;
    demoCount = 240 + (additionalDays * 10);
  }

  const totalCount = demoCount + Math.max(0, Number(realParticipants) || 0);
  return `পরীক্ষা দিয়েছেঃ ${toBnDigits(totalCount)}+ জন`;
}

// Extra mock question databases for other test subjects
export const BANGLA_1ST_QUESTIONS: Question[] = [
  {
    id: 1001,
    question: "'কবর' কবিতাটি কার রচনা?",
    options: ["কাজী নজরুল ইসলাম", "রবীন্দ্রনাথ ঠাকুর", "জসীমউদ্দীন", "জীবনানন্দ দাশ"],
    correctIndex: 2
  },
  {
    id: 1002,
    question: "'গীতাঞ্জলি' কাব্যের জন্য রবীন্দ্রনাথ ঠাকুর কত সালে নোবেল পুরস্কার পান?",
    options: ["১৯১০", "১৯১৩", "১৯২১", "১৯৩০"],
    correctIndex: 1
  },
  {
    id: 1003,
    question: "'লালসালু' উপন্যাসের লেখক কে?",
    options: ["শওকত ওসমান", "সৈয়দ ওয়ালীউল্লাহ", "মানিক বন্দ্যোপাধ্যায়", "তারাশঙ্কর বন্দ্যোপাধ্যায়"],
    correctIndex: 1
  }
];

export const BANGLA_2ND_QUESTIONS: Question[] = [
  {
    id: 1004,
    question: "বাংলা ব্যাকরণের প্রধান আলোচ্য বিষয় কয়টি?",
    options: ["২টি", "৩টি", "৪টি", "৫টি"],
    correctIndex: 2
  },
  {
    id: 1005,
    question: "'সন্ধি' ব্যাকরণের কোন অংশে আলোচিত হয়?",
    options: ["ধ্বনি তত্ত্বে", "শব্দ তত্ত্বে", "বাক্য তত্ত্বে", "অর্থ তত্ত্বে"],
    correctIndex: 0
  },
  {
    id: 1006,
    question: "'নীল আকাশ' কোন সমাস?",
    options: ["দ্বন্দ্ব সমাস", "তৎপুরুষ সমাস", "বহুব্রীহি সমাস", "কর্মধারয় সমাস"],
    correctIndex: 3
  }
];

export const ENGLISH_1ST_QUESTIONS: Question[] = [
  {
    id: 1007,
    question: "Who wrote 'Paradise Lost'?",
    options: ["John Milton", "William Shakespeare", "William Wordsworth", "John Keats"],
    correctIndex: 0
  },
  {
    id: 1008,
    question: "'To be or not to be, that is the question' is from which play?",
    options: ["Macbeth", "Othello", "Hamlet", "King Lear"],
    correctIndex: 2
  },
  {
    id: 1009,
    question: "Who is known as the 'Poet of Nature' in English literature?",
    options: ["Lord Byron", "P. B. Shelley", "William Wordsworth", "John Keats"],
    correctIndex: 2
  }
];

export const ENGLISH_2ND_QUESTIONS: Question[] = [
  {
    id: 1010,
    question: "What is the plural form of 'Louse'?",
    options: ["Louses", "Lice", "Lices", "Louse"],
    correctIndex: 1
  },
  {
    id: 1011,
    question: "Choose the correct spelling:",
    options: ["Leiutenant", "Lieutenant", "Liautenant", "Lieutanant"],
    correctIndex: 1
  },
  {
    id: 1012,
    question: "What is the antonym of 'Gentle'?",
    options: ["Kind", "Rude/Harsh", "Soft", "Polite"],
    correctIndex: 1
  }
];

export const PHYSICS_QUESTIONS: Question[] = [
  {
    id: 1013,
    question: "শব্দের গতি কোন মাধ্যমে সবচেয়ে বেশি?",
    options: ["বায়বীয় মাধ্যম", "তরল মাধ্যম", "কঠিন মাধ্যম", "শূন্য মাধ্যম"],
    correctIndex: 2
  },
  {
    id: 1014,
    question: "ক্ষমতার একক কী?",
    options: ["জুল", "ওয়াট", "প্যাসকেল", "নিউটন"],
    correctIndex: 1
  },
  {
    id: 1015,
    question: "মহাকর্ষীয় ধ্রুবক (G) এর মান কত?",
    options: ["6.673 x 10^-11 N m^2/kg^2", "9.8 m/s^2", "3 x 10^8 m/s", "1.6 x 10^-19 C"],
    correctIndex: 0
  }
];

export const CHEMISTRY_QUESTIONS: Question[] = [
  {
    id: 1016,
    question: "সাধারণ লবণের রাসায়নিক সংকেত কোনটি?",
    options: ["HCl", "NaOH", "NaCl", "CaCO3"],
    correctIndex: 2
  },
  {
    id: 1017,
    question: "পর্যায় সারণির প্রথম মৌল কোনটি?",
    options: ["হিলিয়াম", "হাইড্রোজেন", "লিথিয়াম", "অক্সিজেন"],
    correctIndex: 1
  },
  {
    id: 1018,
    question: "উড়োজাহাজের টায়ারে কোন নিষ্ক্রিয় গ্যাস ব্যবহার করা হয়?",
    options: ["আর্গন", "নিয়ন", "হিলিয়াম", "ক্রিপ্টন"],
    correctIndex: 2
  }
];

export const BIOLOGY_QUESTIONS: Question[] = [
  {
    id: 1019,
    question: "রক্তের গ্রুপ কে আবিষ্কার করেন?",
    options: ["আলেকজান্ডার ফ্লেমিং", "কার্ল ল্যান্ডস্টেইনার", "রবার্ট হুক", "লুই পাস্তুর"],
    correctIndex: 1
  },
  {
    id: 1020,
    question: "কোষের পাওয়ার হাউস (Power House) বলা হয় কাকে?",
    options: ["নিউক্লিয়াস", "ক্রোমোজোম", "সাইটোপ্লাজম", "মাইটোকন্ড্রিয়া"],
    correctIndex: 3
  },
  {
    id: 1021,
    question: "লোহিত রক্তকণিকার গড় আয়ু কত দিন?",
    options: ["৬০ দিন", "৯০ দিন", "১২০ দিন", "১৫০ দিন"],
    correctIndex: 2
  }
];

export const ARITHMETIC_QUESTIONS: Question[] = [
  {
    id: 1022,
    question: "১ থেকে ১০০ পর্যন্ত মৌলিক সংখ্যা কয়টি?",
    options: ["১৫টি", "২০টি", "২৫টি", "৩০টি"],
    correctIndex: 2
  },
  {
    id: 1023,
    question: "৩, ৯ ও ৪ এর চতুর্থ সমানুপাতী কত?",
    options: ["৮", "১০", "১২", "১৬"],
    correctIndex: 2
  },
  {
    id: 1024,
    question: "পিতা ও পুত্রের বয়সের সমষ্টি ৬০ বছর। পিতার বয়স পুত্রের বয়সের ৪ গুণ হলে, পুত্রের বয়স কত?",
    options: ["১০ বছর", "১২ বছর", "১৫ বছর", "২০ বছর"],
    correctIndex: 1
  }
];

export const ALGEBRA_QUESTIONS: Question[] = [
  {
    id: 1025,
    question: "(a + b)^2 এর সঠিক সূত্র কোনটি?",
    options: ["a^2 - 2ab + b^2", "a^2 + 2ab + b^2", "a^2 + b^2", "a^2 - b^2"],
    correctIndex: 1
  },
  {
    id: 1026,
    question: "x^2 - 5x + 6 = 0 সমীকরণের মূলদ্বয় কত?",
    options: ["1, 6", "2, 3", "-2, -3", "0, 5"],
    correctIndex: 1
  },
  {
    id: 1027,
    question: "log2 (8) এর মান কত?",
    options: ["১", "২", "৩", "৪"],
    correctIndex: 2
  }
];

export const GEOMETRY_QUESTIONS: Question[] = [
  {
    id: 1028,
    question: "ত্রিভুজের তিন কোণের সমষ্টি কত ডিগ্রি?",
    options: ["৯০°", "১৮০°", "৩৬০°", "২৭০°"],
    correctIndex: 1,
    explanation: "যেকোনো ত্রিভুজের তিন কোণের সমষ্টি সর্বদা ১৮০ ডিগ্রি (বা ২ সমকোণ)।"
  },
  {
    id: 1029,
    question: "বৃত্তের ব্যাস ব্যাসার্ধের কত গুণ?",
    options: ["সমান", "দ্বিগুণ", "তিনগুণ", "অর্ধেক"],
    correctIndex: 1,
    explanation: "বৃত্তের কেন্দ্রগামী জ্যা-কে ব্যাস বলে। ব্যাস ব্যাসার্ধের দ্বিগুণ (d = 2r)।"
  },
  {
    id: 1030,
    question: "সমকোণী ত্রিভুজের অতিভুজের ওপর অঙ্কিত বর্গক্ষেত্রের ক্ষেত্রফল অপর দুই বাহুর ওপর অঙ্কিত বর্গক্ষেত্রদ্বয়ের ক্ষেত্রফলের কীসের সমান?",
    options: ["সমষ্টির সমান", "অন্তরের সমান", "গুণফলের সমান", "অর্ধেকের সমান"],
    correctIndex: 0,
    explanation: "পিথাগোরাসের উপপাদ্য অনুযায়ী: অতিভুজ^২ = লম্ব^২ + ভূমি^২।"
  }
];

export const BANGLA_QUESTIONS: Question[] = [...BANGLA_1ST_QUESTIONS, ...BANGLA_2ND_QUESTIONS];
export const ENGLISH_QUESTIONS: Question[] = [...ENGLISH_1ST_QUESTIONS, ...ENGLISH_2ND_QUESTIONS];
export const SCIENCE_QUESTIONS: Question[] = [...PHYSICS_QUESTIONS, ...CHEMISTRY_QUESTIONS, ...BIOLOGY_QUESTIONS];
export const MATH_QUESTIONS: Question[] = [...ARITHMETIC_QUESTIONS, ...ALGEBRA_QUESTIONS, ...GEOMETRY_QUESTIONS];

export const ALL_COURSES_DATA = [
  { id: "bcs", name: "BCS", title: "BCS Preparation Masterclass", desc: "পূর্ণাঙ্গ বিসিএস সিলেবাসের ওপর ভিত্তি করে অধ্যায়ভিত্তিক লাইভ এমসিকিউ ও বিশ্লেষণমূলক লেকচার শীট।", category: "BCS", icon: BookOpen, bg: "bg-[#FFF1E6]", iconColor: "text-orange-600" },
  { id: "bank", name: "Bank", title: "Bank Job Officer Premium", desc: "সরকারি ও বেসরকারি ব্যাংক সিনিয়র অফিসার নিয়োগ পরীক্ষার উপযোগী প্রিপারেশন গাইড এবং শর্টকাট ম্যাথ।", category: "Bank", icon: Calculator, bg: "bg-[#E6F0FA]", iconColor: "text-blue-600" },
  { id: "primary", name: "Primary", title: "Primary School Teacher Prep", desc: "প্রাথমিক সহকারী শিক্ষক নিয়োগের বিগত বছরের প্রশ্ন এবং বোর্ড বই ভিত্তিক বিশেষ স্পিড কুইজ মডিউল।", category: "Teachers", icon: Globe, bg: "bg-[#EBF7EE]", iconColor: "text-green-600" },
  { id: "ntrca", name: "NTRCA", title: "NTRCA School & College Registration", desc: "১৭তম ও ১৮তম শিক্ষক নিবন্ধন পরীক্ষার সর্বশেষ সিলেবাস ভিত্তিক সাধারণ জ্ঞান এবং সাবজেক্ট প্রস্তুতি।", category: "Teachers", icon: GraduationCap, bg: "bg-[#F3E8FF]", iconColor: "text-purple-600" },
  { id: "psc", name: "PSC", title: "PSC Non-Cadre Mock Series", desc: "বাংলাদেশ সরকারী কর্ম কমিশন (PSC) আয়োজিত বিভিন্ন গ্রেডের ও নন-ক্যাডার পদের জন্য সুপার মক টেস্ট।", category: "Other", icon: FileText, bg: "bg-[#FCE7F3]", iconColor: "text-rose-600" },
  { id: "yuba", name: "যুব উন্নয়ন", title: "Youth Development Officer Prep", desc: "যুব উন্নয়ন অধিদপ্তরের বিভিন্ন পদ ও পরীক্ষার বিষয়ভিত্তিক প্রস্তুতি ও স্পেশাল মক টেস্ট।", category: "Other", icon: Award, bg: "bg-[#E0F2FE]", iconColor: "text-sky-600" },
  { id: "somaj", name: "সমাজ সেবা", title: "Social Services Dept Prep", desc: "সমাজসেবা অধিদপ্তরের ফিল্ড অফিসার, সমাজকর্মী ও অন্যান্য পদের নিয়োগ পরীক্ষা প্রস্তুতি।", category: "Other", icon: Briefcase, bg: "bg-[#FEF3C7]", iconColor: "text-amber-600" },
  { id: "office", name: "অফিস সহায়ক", title: "Office Assistant Preparation", desc: "সরকারি দপ্তর ও পরিদপ্তরে অফিস সহকারী ও কম্পিউটার অপারেটর পদের জন্য বিশেষ সিলেবাস কুইজ।", category: "Other", icon: FileText, bg: "bg-[#DCFCE7]", iconColor: "text-emerald-600" }
];
