export type LectureSubjectId =
  | "bangla-literature"
  | "bangla-language"
  | "general-knowledge"
  | "international-affairs"
  | "english-literature"
  | "english-language"
  | "general-science"
  | "geography"
  | "computer-ict"
  | "mathematical-reasoning"
  | "mental-ability"
  | "ethics-values";

export interface LectureSubject {
  id: LectureSubjectId;
  name: string;
  subtitle: string;
  badgeText: string;
  accentBg: string;
  accentText: string;
  borderColor: string;
}

export interface LectureSheet {
  id: string;
  subjectId: LectureSubjectId;
  lectureNumber: string;
  shortTitle: string;
  title: string;
  description: string;
  /** Local `/assets/...` path, direct HTTPS PDF URL, or Google Drive sharing URL */
  pdfUrl: string;
  /** Optional explicit Google Drive link used if primary URL is absent */
  driveUrl?: string;
  /** Optional custom cover image URL (e.g., Supabase Storage public URL) */
  coverImageUrl?: string;
  /** Optional Supabase Storage object path for direct deletion */
  storagePath?: string;
  fileName: string;
  fileSizeBytes?: number;
  pageCount?: number;
  tag?: string;
}

export const LECTURE_SUBJECTS: LectureSubject[] = [
  {
    id: "bangla-literature",
    name: "বাংলা সাহিত্য",
    subtitle: "যুগবিভাগ, সাহিত্যিক ও গুরুত্বপূর্ণ নোট",
    badgeText: "সাহিত্য",
    accentBg: "bg-[#EDF7FD]",
    accentText: "text-[#129AE8]",
    borderColor: "border-blue-200/80",
  },
  {
    id: "bangla-language",
    name: "বাংলা ভাষা",
    subtitle: "ব্যাকরণ, ধ্বনি, বর্ণ, সন্ধি ও ভাষারীতি",
    badgeText: "ব্যাকরণ",
    accentBg: "bg-rose-50",
    accentText: "text-rose-600",
    borderColor: "border-rose-200/80",
  },
  {
    id: "general-knowledge",
    name: "বাংলাদেশ বিষয়াবলী",
    subtitle: "ইতিহাস, মুক্তিযুদ্ধ, সংবিধান, অর্থনীতি ও ভূ-প্রকৃতি",
    badgeText: "বাংলাদেশ",
    accentBg: "bg-amber-50",
    accentText: "text-amber-700",
    borderColor: "border-amber-200/80",
  },
  {
    id: "international-affairs",
    name: "আন্তর্জাতিক বিষয়াবলী",
    subtitle: "বিশ্ব ইতিহাস, সংস্থা, চুক্তি ও সাম্প্রতিক তথ্য",
    badgeText: "আন্তর্জাতিক",
    accentBg: "bg-emerald-50",
    accentText: "text-emerald-700",
    borderColor: "border-emerald-200/80",
  },
  {
    id: "english-literature",
    name: "ইংরেজি সাহিত্য",
    subtitle: "যুগবিভাগ, লেখক ও গুরুত্বপূর্ণ নোট",
    badgeText: "ইংরেজি",
    accentBg: "bg-purple-50",
    accentText: "text-purple-600",
    borderColor: "border-purple-200/80",
  },
  {
    id: "english-language",
    name: "ইংরেজি ভাষা",
    subtitle: "গ্রামার, ভোকাবুলারি ও ব্যবহারিক নোট",
    badgeText: "গ্রামার",
    accentBg: "bg-indigo-50",
    accentText: "text-indigo-600",
    borderColor: "border-indigo-200/80",
  },
  {
    id: "general-science",
    name: "সাধারণ বিজ্ঞান",
    subtitle: "পদার্থ, রসায়ন, জীববিজ্ঞান ও দৈনন্দিন বিজ্ঞান",
    badgeText: "বিজ্ঞান",
    accentBg: "bg-lime-50",
    accentText: "text-lime-700",
    borderColor: "border-lime-200/80",
  },
  {
    id: "geography",
    name: "ভূগোল",
    subtitle: "বাংলাদেশ ও বিশ্বের ভূগোল, পরিবেশ ও দুর্যোগ",
    badgeText: "ভূগোল",
    accentBg: "bg-stone-100",
    accentText: "text-stone-700",
    borderColor: "border-stone-200/90",
  },
  {
    id: "computer-ict",
    name: "কম্পিউটার ও তথ্য প্রযুক্তি",
    subtitle: "হার্ডওয়্যার, সফটওয়্যার, নেটওয়ার্কিং ও আইসিটি",
    badgeText: "আইসিটি",
    accentBg: "bg-sky-50",
    accentText: "text-sky-600",
    borderColor: "border-sky-200/80",
  },
  {
    id: "mathematical-reasoning",
    name: "গাণিতিক যুক্তি",
    subtitle: "পাটিগণিত, বীজগণিত, জ্যামিতি ও শর্টকাট নোট",
    badgeText: "গণিত",
    accentBg: "bg-teal-50",
    accentText: "text-teal-700",
    borderColor: "border-teal-200/80",
  },
  {
    id: "mental-ability",
    name: "মানসিক দক্ষতা",
    subtitle: "যুক্তি, ভাষাগত ও গাণিতিক ধাঁধা ও সমাধান",
    badgeText: "দক্ষতা",
    accentBg: "bg-cyan-50",
    accentText: "text-cyan-700",
    borderColor: "border-cyan-200/80",
  },
  {
    id: "ethics-values",
    name: "নৈতিকতা ও মূল্যবোধ",
    subtitle: "নৈতিকতা, মূল্যবোধ ও সুশাসন সম্পর্কিত নোট",
    badgeText: "নৈতিকতা",
    accentBg: "bg-fuchsia-50",
    accentText: "text-fuchsia-700",
    borderColor: "border-fuchsia-200/80",
  },
];

export const INITIAL_LECTURE_SHEETS: LectureSheet[] = [
  {
    id: "bl-lecture-01-charyapad",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "প্রাচীন যুগ (চর্যাপদ)",
    title: "লেকচার - ০১: প্রাচীন যুগ (চর্যাপদ)",
    description:
      "বাংলা সাহিত্যের প্রাচীন যুগ ও চর্যাপদের বিস্তারিত আলোচনা, কবি পরিচিতি, পদসংখ্যা এবং বিসিএস ও সরকারি চাকরির পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্যসংগ্রহ।",
    pdfUrl: "https://drive.google.com/file/d/1hWWlrBAzIvoaMcF59dxagmB4LtrNkO0A/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1hWWlrBAzIvoaMcF59dxagmB4LtrNkO0A/view?usp=drive_link",
    fileName: "লেকচার_০১_প্রাচীন_যুগ_(চর্যাপদ)_Job_Master.pdf",
    pageCount: 30,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-02-yugbibhag",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "যুগবিভাগ, অক্ষরছন্দ ও অলংকার",
    title: "লেকচার - ০২: যুগবিভাগ, অক্ষরছন্দ ও অলংকার",
    description:
      "বাংলা সাহিত্যের যুগবিভাগ, ইতিহাস বিষয়ক গ্রন্থ, অক্ষর, ছন্দ ও অলংকারের বিস্তারিত আলোচনা এবং বিসিএস ও সরকারি চাকরির পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1F0tkBHRCRyFfOfa4YRypd6PlpjHBX7EA/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1F0tkBHRCRyFfOfa4YRypd6PlpjHBX7EA/view?usp=drive_link",
    fileName: "লেকচার_০২_যুগবিভাগ_অক্ষরছন্দ_ও_অলংকার_Job_Master.pdf",
    pageCount: 17,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-03-srikrishnakirtan",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০৩",
    shortTitle: "মধ্যযুগ (শ্রীকৃষ্ণকীর্তন কাব্য)",
    title: "লেকচার - ০৩: মধ্যযুগ (শ্রীকৃষ্ণকীর্তন কাব্য)",
    description:
      "বড়ু চণ্ডীদাসের শ্রীকৃষ্ণকীর্তন কাব্যের আবিষ্কার, খণ্ডসংখ্যা, চরিত্র পরিচিতি, গুরুত্বপূর্ণ তথ্য এবং বিসিএস ও নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1ukJ7wtSDxL9uvi5CsZmv77hANAflQHEx/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1ukJ7wtSDxL9uvi5CsZmv77hANAflQHEx/view?usp=drive_link",
    fileName: "লেকচার_০৩_মধ্যযুগ_(শ্রীকৃষ্ণকীর্তন_কাব্য)_Job_Master.pdf",
    pageCount: 6,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-04-andhakaryug",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০৪",
    shortTitle: "মধ্যযুগ (অন্ধকারযুগ)",
    title: "লেকচার - ০৪: মধ্যযুগ (অন্ধকারযুগ)",
    description:
      "বাংলা সাহিত্যের অন্ধকারযুগ, মঙ্গলকাব্য (মনসামঙ্গল, চণ্ডীমঙ্গল, অন্নদামঙ্গল, কালিকামঙ্গল, শিবায়ন, ধর্মমঙ্গল), পৃষ্ঠপোষকসমূহ ও গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1fa7wHuscPcR-X0S3PHLCzo30o0zidiU7/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1fa7wHuscPcR-X0S3PHLCzo30o0zidiU7/view?usp=drive_link",
    fileName: "লেকচার_০৪_মধ্যযুগ_(অন্ধকারযুগ)_Job_Master.pdf",
    pageCount: 15,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-05-anubad-sahitya",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০৫",
    shortTitle: "মধ্যযুগ (অনুবাদ সাহিত্য)",
    title: "লেকচার - ০৫: মধ্যযুগ (অনুবাদ সাহিত্য)",
    description:
      "সংস্কৃত, ফারসি, আরবি ও হিন্দি অনুবাদ সাহিত্য, রামায়ণ, মহাভারত, ভাগবত, রোমান্টিক প্রণয়োপাখ্যান, রোসাঙ্গ রাজসভা, কবিওয়ালা-শায়ের ও জীবনী সাহিত্য।",
    pdfUrl: "https://drive.google.com/file/d/1XP81Be_PQyJR_vJWZ6oanK_feLG9S4L1/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1XP81Be_PQyJR_vJWZ6oanK_feLG9S4L1/view?usp=drive_link",
    fileName: "লেকচার_০৫_মধ্যযুগ_(অনুবাদ_সাহিত্য)_Job_Master.pdf",
    pageCount: 18,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-06-loksahitya",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০৬",
    shortTitle: "মধ্যযুগ (লোকসাহিত্য)",
    title: "লেকচার - ০৬: মধ্যযুগ (লোকসাহিত্য)",
    description:
      "লোকসাহিত্যের শাখা, ছড়া, প্রবাদ, ধাঁধা, গীতিকা (নাথ, মৈমনসিংহ, পূর্ববঙ্গ), লোককথা, বিভিন্ন লোকসংগীত ও বিসিএস-নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1NfSVhMzQGyoiTS3RoTc5jfzvvJ3iP7dG/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1NfSVhMzQGyoiTS3RoTc5jfzvvJ3iP7dG/view?usp=drive_link",
    fileName: "লেকচার_০৬_মধ্যযুগ_(লোকসাহিত্য)_Job_Master.pdf",
    pageCount: 10,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-07-adhunik-yug-suchona",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০৭",
    shortTitle: "আধুনিক যুগের সূচনা ও সাহিত্যের ধারা",
    title: "লেকচার - ০৭: আধুনিক যুগের সূচনা, ফোর্ট উইলিয়াম কলেজ ও সাহিত্যের ধারা",
    description:
      "আধুনিক যুগের সূচনা পর্ব, শ্রীরামপুর মিশন, ফোর্ট উইলিয়াম কলেজ এবং সাহিত্যের ধারা (কাব্য, নাটক, প্রবন্ধ, উপন্যাস ও ছোটগল্প) ও গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1GDYXcuFM4UVxltv-o9y9lIzxbH-CnPtM/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1GDYXcuFM4UVxltv-o9y9lIzxbH-CnPtM/view?usp=drive_link",
    fileName: "লেকচার_০৭_আধুনিক_যুগের_সূচনা_ও_সাহিত্যের_ধারা_Job_Master.pdf",
    pageCount: 16,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-08-ishwarchandra-vidyasagar",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০৮",
    shortTitle: "আধুনিক যুগ (গুপ্ত, রামমোহন, বিদ্যাসাগর)",
    title: "লেকচার - ০৮: ঈশ্বরচন্দ্র গুপ্ত, প্যারীচাঁদ, রামমোহন, দীনবন্ধু ও বিদ্যাসাগর",
    description:
      "ঈশ্বরচন্দ্র গুপ্ত (১৮১২–১৮৫৯), প্যারীচাঁদ মিত্র (১৮১৪–১৮৮৩), রাজা রামমোহন রায় (১৭৭২–১৮৩৩), দীনবন্ধু মিত্র (১৮৩০–১৮৭৩) ও ঈশ্বরচন্দ্র বিদ্যাসাগর (১৮২০–১৮৯১) এবং গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1nsqUDn77jjTpP7URHB3aXp6QrjnEZrkC/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1nsqUDn77jjTpP7URHB3aXp6QrjnEZrkC/view?usp=drive_link",
    fileName: "লেকচার_০৮_আধুনিক_যুগ_বিদ্যাসাগর_ও_সমসাময়িক_Job_Master.pdf",
    pageCount: 12,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-09-michael-bankim",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০৯",
    shortTitle: "মাইকেল মধুসূদন ও বঙ্কিমচন্দ্র",
    title: "লেকচার - ০৯: মাইকেল মধুসূদন দত্ত ও বঙ্কিমচন্দ্র চট্টোপাধ্যায়",
    description:
      "মাইকেল মধুসূদন দত্ত (১৮২৪–১৮৭৩) ও বঙ্কিমচন্দ্র চট্টোপাধ্যায় (১৮৩৮–১৮৯৪)-এর জীবন, মহাকাব্য, উপন্যাস, নাটক, প্রহসন, বিখ্যাত উক্তি ও বিসিএস-নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/18-4QEVg4oSqpon6LpfyM0l7brGAQp_6n/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/18-4QEVg4oSqpon6LpfyM0l7brGAQp_6n/view?usp=drive_link",
    fileName: "লেকচার_০৯_মাইকেল_মধুসূদন_ও_বঙ্কিমচন্দ্র_Job_Master.pdf",
    pageCount: 11,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-10-saratchandra",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ১০",
    shortTitle: "শরৎচন্দ্র চট্টোপাধ্যায়",
    title: "লেকচার - ১০: আধুনিক যুগ — শরৎচন্দ্র চট্টোপাধ্যায় (১৮৭৬–১৯৩৮)",
    description:
      "অপরাজেয় কথাশিল্পী শরৎচন্দ্র চট্টোপাধ্যায়ের জীবন, উপন্যাস, নাটক, গল্প, প্রবন্ধ, গুরুত্বপূর্ণ চরিত্র ও বিসিএস-নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/11_HiVjtOruwW6gVupvBK74REYavlpPq4/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/11_HiVjtOruwW6gVupvBK74REYavlpPq4/view?usp=drive_link",
    fileName: "লেকচার_১০_শরৎচন্দ্র_চট্টোপাধ্যায়_Job_Master.pdf",
    pageCount: 7,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-11-rabindranath",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ১১",
    shortTitle: "রবীন্দ্রনাথ ঠাকুর",
    title: "লেকচার - ১১: আধুনিক যুগ — রবীন্দ্রনাথ ঠাকুর (১৮৬১–১৯৪১)",
    description:
      "বিশ্বকবি রবীন্দ্রনাথ ঠাকুরের জীবন, ছদ্মনাম, নোবেল পুরস্কার, উপন্যাস, কাব্যগ্রন্থ, নাটক, ছোটগল্প, প্রবন্ধ, বিখ্যাত পঙ্ক্তি ও বিসিএস-নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1rfLguJWNXY6Z31S54KRgfVLimFWgvIQo/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1rfLguJWNXY6Z31S54KRgfVLimFWgvIQo/view?usp=drive_link",
    fileName: "লেকচার_১১_রবীন্দ্রনাথ_ঠাকুর_Job_Master.pdf",
    pageCount: 12,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-12-nazrul",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ১২",
    shortTitle: "কাজী নজরুল ইসলাম",
    title: "লেকচার - ১২: আধুনিক যুগ — কাজী নজরুল ইসলাম (১৮৯৯–১৯৭৬)",
    description:
      "বিদ্রোহী ও জাতীয় কবি কাজী নজরুল ইসলামের জীবন, সাংবাদিকতা, কারাবরণ, কাব্যগ্রন্থ, ছোটগল্প, উপন্যাস, নাটক, বিখ্যাত পঙ্ক্তি ও বিসিএস-নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/162RmHSeM_h20B_6UmEV5tj3BDtKhWYr9/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/162RmHSeM_h20B_6UmEV5tj3BDtKhWYr9/view?usp=drive_link",
    fileName: "লেকচার_১২_কাজী_নজরুল_ইসলাম_Job_Master.pdf",
    pageCount: 11,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-13-adhunik-yug-kobi-shahityik",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ১৩",
    shortTitle: "আধুনিক যুগের কবি ও সাহিত্যিক",
    title: "লেকচার - ১৩: আধুনিক যুগ (ফররুখ, জসীমউদ্দীন, রোকেয়া, শামসুর রাহমান ও অন্যান্য)",
    description:
      "ফররুখ আহমদ, জসীমউদ্দীন, কায়কোবাদ, মীর মশাররফ হোসেন, বেগম রোকেয়া, জহির রায়হান, সুকান্ত ভট্টাচার্য, সৈয়দ ওয়ালীউল্লাহ ও শামসুর রাহমান সম্পর্কে আলোচনা ও প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1QGdFSRysM3OZEC0v74yXhyIlKv3-ptrP/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1QGdFSRysM3OZEC0v74yXhyIlKv3-ptrP/view?usp=drive_link",
    fileName: "লেকচার_১৩_আধুনিক_যুগের_কবি_ও_সাহিত্যিক_Job_Master.pdf",
    pageCount: 13,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-14-adhunik-yug-panchapandab",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ১৪",
    shortTitle: "পঞ্চপাণ্ডব ও আধুনিক কবি",
    title: "লেকচার - ১৪: আধুনিক যুগ (পঞ্চপাণ্ডব, সৈয়দ আলী আহসান ও সৈয়দ শামসুল হক)",
    description:
      "সৈয়দ আলী আহসান, সৈয়দ শামসুল হক এবং তিরিশের দশকের পঞ্চপাণ্ডব—জীবনানন্দ দাশ, বুদ্ধদেব বসু, বিষ্ণু দে, অমিয় চক্রবর্তী ও সুধীন্দ্রনাথ দত্তের সাহিত্যকর্ম ও প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1eAFIALHVeEZcgkn0eYbzXrBbomebXuwC/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1eAFIALHVeEZcgkn0eYbzXrBbomebXuwC/view?usp=drive_link",
    fileName: "লেকচার_১৪_পঞ্চপাণ্ডব_ও_আধুনিক_কবি_Job_Master.pdf",
    pageCount: 11,
    tag: "নতুন",
  },
  {
    id: "bl-lecture-15-bhasha-muktijuddho",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ১৫",
    shortTitle: "ভাষা আন্দোলন ও মুক্তিযুদ্ধের সাহিত্য",
    title: "লেকচার - ১৫: ভাষা আন্দোলন ও মুক্তিযুদ্ধবিষয়ক সাহিত্য ও অন্যান্য",
    description:
      "ভাষা আন্দোলন ও মুক্তিযুদ্ধভিত্তিক নাটক, উপন্যাস, কবিতা, গল্প, প্রবন্ধ, স্মৃতিকথা, চলচ্চিত্র, প্রামাণ্যচিত্র, সংগীত ও বিসিএস-নিয়োগ পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1AFzuft12GBbD1OFbdOCPXks4bi1RD0aX/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1AFzuft12GBbD1OFbdOCPXks4bi1RD0aX/view?usp=drive_link",
    fileName: "লেকচার_১৫_ভাষা_আন্দোলন_ও_মুক্তিযুদ্ধের_সাহিত্য_Job_Master.pdf",
    pageCount: 16,
    tag: "নতুন",
  },
  // === বাংলাদেশ বিষয়াবলী — ১৫টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "bd-lecture-01-prachin-yug",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "প্রাচীন যুগ",
    title: "লেকচার - ০১: প্রাচীন যুগ",
    description:
      "বাংলার প্রাচীন ইতিহাস, পরিব্রাজক, প্রাচীন জনপদ, মৌর্য-গুপ্ত-পাল-সেন বংশ ও বিভিন্ন শাসনামলে বাংলার রাজধানী এবং গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/17cTtvkLx7h-I3ghGCEAkh2XWA4ySE_tr/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/17cTtvkLx7h-I3ghGCEAkh2XWA4ySE_tr/view?usp=drive_link",
    fileName: "লেকচার_০১_প্রাচীন_যুগ_বাংলাদেশ_বিষয়াবলী_Job_Master.pdf",
    pageCount: 34,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-02-madhyayuge-bangla",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "মধ্যযুগে বাংলা",
    title: "লেকচার - ০২: মধ্যযুগে বাংলা",
    description:
      "উপমহাদেশে মুসলিম আগমন, দিল্লী সালতানাত, মুঘল শাসনামল, স্বাধীন সুলতানী ও বারো ভূঁইয়া, নবাবী শাসন এবং পলাশী ও বক্সারের যুদ্ধ সংক্রান্ত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1pM_iIoevkjH-lfLSMLG18oCQAe-uEbPU/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1pM_iIoevkjH-lfLSMLG18oCQAe-uEbPU/view?usp=drive_link",
    fileName: "লেকচার_০২_মধ্যযুগে_বাংলা_বাংলাদেশ_বিষয়াবলী_Job_Master.pdf",
    pageCount: 40,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-03-british-shasonamol",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০৩",
    shortTitle: "ব্রিটিশ শাসনামল",
    title: "লেকচার - ০৩: ব্রিটিশ শাসনামল",
    description:
      "ইউরোপীয়দের আগমন, গভর্নর ও ভাইসরয়, বঙ্গভঙ্গ, ব্রিটিশবিরোধী আন্দোলন, নবজাগরণ ও সংস্কার এবং ভারত স্বাধীনতা আইন সংক্রান্ত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/16KDaAtegv7wQ2hpsCBSgvALAxTAOes6R/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/16KDaAtegv7wQ2hpsCBSgvALAxTAOes6R/view?usp=drive_link",
    fileName: "লেকচার_০৩_ব্রিটিশ_শাসনামল_বাংলাদেশ_বিষয়াবলী_Job_Master.pdf",
    pageCount: 50,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-04-pakistan-amol",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০৪",
    shortTitle: "পাকিস্তান আমল",
    title: "লেকচার - ০৪: পাকিস্তান আমল",
    description:
      "ভাষা আন্দোলন, যুক্তফ্রন্ট নির্বাচন, ছয় দফা, আগরতলা ষড়যন্ত্র মামলা, ১৯৬৯-এর গণঅভ্যুত্থান ও ১৯৭০-এর নির্বাচন এবং গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1q_VlsxS75cM-ngmJ_6jmoHWsgcf8ivVJ/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1q_VlsxS75cM-ngmJ_6jmoHWsgcf8ivVJ/view?usp=drive_link",
    fileName: "লেকচার_০৪_পাকিস্তান_আমল_বাংলাদেশ_বিষয়াবলী_Job_Master.pdf",
    pageCount: 38,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-05-muktijuddho",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০৫",
    shortTitle: "মুক্তিযুদ্ধ ও স্বাধীন বাংলাদেশ",
    title: "লেকচার - ০৫: মুক্তিযুদ্ধ ও স্বাধীন বাংলাদেশের অভ্যুদয়",
    description:
      "অপারেশন সার্চলাইট, মুজিবনগর সরকার, ১১টি সেক্টর, বীরশ্রেষ্ঠ ও খেতাবপ্রাপ্ত মুক্তিযোদ্ধা, বিদেশি বন্ধু ও মুক্তিযুদ্ধের গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1IcIroT5dBcHIrkO30GfqFLoTB8v1G4ra/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1IcIroT5dBcHIrkO30GfqFLoTB8v1G4ra/view?usp=drive_link",
    fileName: "লেকচার_০৫_মুক্তিযুদ্ধ_ও_স্বাধীন_বাংলাদেশ_Job_Master.pdf",
    pageCount: 52,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-06-mujib-zia-osmani",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০৬",
    shortTitle: "শেখ মুজিব, জিয়া ও ওসমানী",
    title: "লেকচার - ০৬: বঙ্গবন্ধু শেখ মুজিবুর রহমান, শহিদ প্রেসিডেন্ট জিয়াউর রহমান ও জেনারেল এম. এ. জি. ওসমানী",
    description:
      "শেখ মুজিবুর রহমানের পাশাপাশি শহিদ প্রেসিডেন্ট জিয়াউর রহমান (১৭ পৃষ্ঠা ও ৩৬টি MCQ) এবং জেনারেল এম. এ. জি. ওসমানী (১১ পৃষ্ঠা ও ২৫টি MCQ) সংক্রান্ত পূর্ণাঙ্গ আলোচনা ও প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1Hy3UQUeuqI_2W7RXucT6B5Fi9UOqELGU/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1Hy3UQUeuqI_2W7RXucT6B5Fi9UOqELGU/view?usp=drive_link",
    fileName: "লেকচার_০৬_শেখ_মুজিব_জিয়া_ও_ওসমানী_Job_Master.pdf",
    pageCount: 53,
    tag: "আপডেটেড",
  },
  {
    id: "bd-lecture-07-sorkar-byabostha",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০৭",
    shortTitle: "বাংলাদেশের সরকার ব্যবস্থা",
    title: "লেকচার - ০৭: বাংলাদেশের সরকার ব্যবস্থা",
    description:
      "আইন, শাসন ও বিচার বিভাগ, জাতীয় সংসদ, মন্ত্রণালয় ও অধিদপ্তর, স্থানীয় সরকার ও প্রশাসনিক কাঠামো এবং বিগত পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1gpkzeRngwiOJO3PR-orpJgbniEagtsPD/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1gpkzeRngwiOJO3PR-orpJgbniEagtsPD/view?usp=drive_link",
    fileName: "লেকচার_০৭_বাংলাদেশের_সরকার_ব্যবস্থা_Job_Master.pdf",
    pageCount: 54,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-08-songbidhan",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০৮",
    shortTitle: "বাংলাদেশের সংবিধান",
    title: "লেকচার - ০৮: বাংলাদেশের সংবিধান",
    description:
      "সংবিধান প্রণয়নের ইতিহাস, ১১টি ভাগ, ১৫৩টি অনুচ্ছেদ, ৭টি তফসিল, ১৭টি সংশোধনী ও বিসিএস-নিয়োগ পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1UXgBi92-U8OVwVKW7s0U6p54d1YLGOXq/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1UXgBi92-U8OVwVKW7s0U6p54d1YLGOXq/view?usp=drive_link",
    fileName: "লেকচার_০৮_বাংলাদেশের_সংবিধান_Job_Master.pdf",
    pageCount: 43,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-09-krishij-sompod",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ০৯",
    shortTitle: "কৃষিজ সম্পদ",
    title: "লেকচার - ০৯: বাংলাদেশের সম্পদ (কৃষি সম্পদ)",
    description:
      "প্রধান খাদ্য ও অর্থকরী ফসল, ধান-পাট-চা-গম, কৃষি গবেষণা প্রতিষ্ঠান, কৃষি শুমারি এবং সরকারি চাকরির পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/11iyXl-OiAZP9gE_Av8FYYUST0AgTW1Cg/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/11iyXl-OiAZP9gE_Av8FYYUST0AgTW1Cg/view?usp=drive_link",
    fileName: "লেকচার_০৯_কৃষিজ_সম্পদ_বাংলাদেশ_বিষয়াবলী_Job_Master.pdf",
    pageCount: 29,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-10-khonij-shilpo-sompod",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ১০",
    shortTitle: "খনিজ ও শিল্প সম্পদ",
    title: "লেকচার - ১০: বাংলাদেশের সম্পদ (খনিজ সম্পদ ও শিল্প সম্পদ)",
    description:
      "প্রাকৃতিক গ্যাস, কয়লা, চুনাপাথর, তৈরি পোশাক ও পাটশিল্প, ইপিজেড, বিসিক ও বিগত সালের গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1tCp5mvRAuoFJKCklXercE8w8XpICk9je/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1tCp5mvRAuoFJKCklXercE8w8XpICk9je/view?usp=drive_link",
    fileName: "লেকচার_১০_খনিজ_ও_শিল্প_সম্পদ_Job_Master.pdf",
    pageCount: 35,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-11-motsho-bonoj-sompod",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ১১",
    shortTitle: "মৎস্য, প্রাণিজ, পানি, শক্তি ও বনজ",
    title: "লেকচার - ১১: বাংলাদেশের সম্পদ (মৎস্য, প্রাণিজ, পানি, শক্তি ও বনজ সম্পদ)",
    description:
      "সুন্দরবন ও বনাঞ্চল, বিদ্যুৎ ও জ্বালানি, মৎস্য ও প্রাণিসম্পদ, পানি সম্পদ ও পরিবেশ সংক্রান্ত বিস্তারিত তথ্য ও প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1mGb2uZFB8k0lEhbtO3sbYse8pq9WmcVs/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1mGb2uZFB8k0lEhbtO3sbYse8pq9WmcVs/view?usp=drive_link",
    fileName: "লেকচার_১১_মৎস্য_প্রাণিজ_পানি_শক্তি_ও_বনজ_সম্পদ_Job_Master.pdf",
    pageCount: 34,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-12-jonoshongkha",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ১২",
    shortTitle: "জনসংখ্যা ও ক্ষুদ্র নৃ-গোষ্ঠী",
    title: "লেকচার - ১২: বাংলাদেশের জনসংখ্যা ও ক্ষুদ্র নৃ-গোষ্ঠী",
    description:
      "আদমশুমারি ও জনশুমারি, জনসংখ্যার ঘনত্ব, সাক্ষরতার হার, ক্ষুদ্র নৃ-গোষ্ঠীর পরিচিতি, উৎসব ও গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1JjbCgU0QIV1YyjCeF11xvyP7kHWrOoPp/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1JjbCgU0QIV1YyjCeF11xvyP7kHWrOoPp/view?usp=drive_link",
    fileName: "লেকচার_১২_জনসংখ্যা_ও_ক্ষুদ্র_নৃ-গোষ্ঠী_Job_Master.pdf",
    pageCount: 23,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-13-orthoniti",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ১৩",
    shortTitle: "বাংলাদেশের অর্থনীতি",
    title: "লেকচার - ১৩: বাংলাদেশের অর্থনীতি",
    description:
      "জাতীয় আয়, জিডিপি, ব্যাংক ও বীমা ব্যবস্থা, বাংলাদেশ ব্যাংক, বাজেট, পঞ্চবার্ষিকী পরিকল্পনা ও বাণিজ্য সংক্রান্ত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/116Rzf6kEKAynKYCrjvl-WF1Fu8DPklqI/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/116Rzf6kEKAynKYCrjvl-WF1Fu8DPklqI/view?usp=drive_link",
    fileName: "লেকচার_১৩_বাংলাদেশের_অর্থনীতি_Job_Master.pdf",
    pageCount: 36,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-14-rajnoitik-byabostha",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ১৪",
    shortTitle: "রাজনৈতিক ব্যবস্থা",
    title: "লেকচার - ১৪: বাংলাদেশের রাজনৈতিক ব্যবস্থা",
    description:
      "রাজনৈতিক দল, নির্বাচন কমিশন, গণতন্ত্র, সুশাসন ও বাংলাদেশের রাজনৈতিক বিবর্তন এবং বিসিএস-নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1jYKdFIvidNoXC7tRxK84crKqVdD5HlEf/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1jYKdFIvidNoXC7tRxK84crKqVdD5HlEf/view?usp=drive_link",
    fileName: "লেকচার_১৪_বাংলাদেশের_রাজনৈতিক_ব্যবস্থা_Job_Master.pdf",
    pageCount: 24,
    tag: "নতুন",
  },
  {
    id: "bd-lecture-15-bhu-prokriti-nod-nodi",
    subjectId: "general-knowledge",
    lectureNumber: "লেকচার - ১৫",
    shortTitle: "ভূ-প্রকৃতি ও নদ-নদী",
    title: "লেকচার - ১৫: বাংলাদেশের ভূ-প্রকৃতি ও নদ-নদী",
    description:
      "ভৌগোলিক অবস্থান, পাহাড় ও পর্বতশৃঙ্গ, সমভূমি, দ্বীপ, প্রধান নদ-নদী, শাখা-উপনদী ও সমুদ্রবন্দর সংক্রান্ত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1OO1epT2lODI3dm9jmXZ3d1U4AHBSIhIB/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1OO1epT2lODI3dm9jmXZ3d1U4AHBSIhIB/view?usp=drive_link",
    fileName: "লেকচার_১৫_ভূ-প্রকৃতি_ও_নদ-নদী_Job_Master.pdf",
    pageCount: 28,
    tag: "নতুন",
  },
  // === বাংলা ভাষা — ১৫টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "bn-lecture-01-byakoron-dhoni-borno",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "ব্যাকরণের আলোচ্য বিষয়, ধ্বনি ও বর্ণ",
    title: "লেকচার - ০১: ব্যাকরণের আলোচ্য বিষয়, ধ্বনি, বর্ণ ও ধ্বনি পরিবর্তন",
    description:
      "বাংলা ব্যাকরণের আলোচ্য বিষয়, ধ্বনি ও বর্ণের শ্রেণিবিভাগ, মাত্রা, ফলা, যুক্তবর্ণ, ধ্বনি পরিবর্তন এবং বিসিএস ও সরকারি চাকরির পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1XuYGGAvY7sHF3demoiu7_SnRWY5pKUj6/view?usp=sharing",
    driveUrl: "https://drive.google.com/file/d/1XuYGGAvY7sHF3demoiu7_SnRWY5pKUj6/view?usp=sharing",
    fileName: "bangla-language-lecture-01-byakoron-dhoni-borno.pdf",
    pageCount: 51,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-02-sondhi",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "সন্ধি",
    title: "লেকচার - ০২: সন্ধি",
    description:
      "স্বরসন্ধি, ব্যঞ্জনসন্ধি, বিসর্গ সন্ধি, নিপাতনে সিদ্ধ সন্ধি ও শর্টকাট টেকনিকসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1ZtnULWuhMH0qAv9LBtQvcLq4pXDigqlU/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1ZtnULWuhMH0qAv9LBtQvcLq4pXDigqlU/view?usp=drive_link",
    fileName: "bangla-language-lecture-02-sondhi.pdf",
    pageCount: 51,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-03-shobder-orthogoto-utpottigoto",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০৩",
    shortTitle: "শব্দের অর্থগত ও উৎপত্তিগত শ্রেণিবিভাগ",
    title: "লেকচার - ০৩: শব্দের অর্থগত ও উৎপত্তিগত শ্রেণিবিভাগ",
    description:
      "যৌগিক, রূঢ়ি ও যোগরূঢ় শব্দ, তৎসম, অর্ধ-তৎসম, তদ্ভব, দেশি ও বিদেশি শব্দের শ্রেণিবিভাগ এবং বিসিএস ও সরকারি চাকরির পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1reuYulgE0eJzep5Uxx5gLKaaCWzatyGj/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1reuYulgE0eJzep5Uxx5gLKaaCWzatyGj/view?usp=drive_link",
    coverImageUrl: "/assets/lecture-covers/bn-l03-shobdo.svg",
    fileName: "bangla-language-lecture-03-shobder-orthogoto-utpottigoto.pdf",
    fileSizeBytes: 1804151,
    pageCount: 56,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-04-shomas-o-biporit-shobdo",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০৪",
    shortTitle: "সমাস ও বিপরীত শব্দ",
    title: "লেকচার - ০৪: সমাস ও বিপরীত শব্দ",
    description:
      "দ্বন্দ্ব, কর্মধারয়, তৎপুরুষ, বহুব্রীহি, দ্বিগু ও অব্যয়ীভাব সমাস চেনার সহজ কৌশল, ব্যাসবাক্য এবং বাছাইকৃত গুরুত্বপূর্ণ বিপরীত শব্দের প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1BcKqtkwJqKsfMpYR0ucnTnmBuCYOUjKV/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1BcKqtkwJqKsfMpYR0ucnTnmBuCYOUjKV/view?usp=drive_link",
    coverImageUrl: "/assets/lecture-covers/bn-l04-shomas.svg",
    fileName: "bangla-language-lecture-04-shomas-o-biporit-shobdo.pdf",
    fileSizeBytes: 3420171,
    pageCount: 95,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-05-dhatu-prokriti-prottyoy-somarthok",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০৫",
    shortTitle: "ধাতু, প্রকৃতি-প্রত্যয় ও সমার্থক শব্দ",
    title: "লেকচার - ০৫: ধাতু, প্রকৃতি-প্রত্যয় ও সমার্থক শব্দ",
    description:
      "মৌলিক, সাধিত ও যৌগিক ধাতু, কৃৎ ও তদ্ধিত প্রত্যয় নির্ণয়ের শর্টকাট নিয়ম এবং পরীক্ষার জন্য সর্বাধিক কমন সমার্থক শব্দের সমৃদ্ধ নোট ও প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1O3Y3gxIaGg6KgV3fUFQNlUyaA61h93n8/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1O3Y3gxIaGg6KgV3fUFQNlUyaA61h93n8/view?usp=drive_link",
    coverImageUrl: "/assets/lecture-covers/bn-l05-dhatu-prottyoy.svg",
    fileName: "bangla-language-lecture-05-dhatu-prokriti-prottyoy-somarthok.pdf",
    fileSizeBytes: 2748711,
    pageCount: 75,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-06-pod-o-paribhashik-shobdo",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০৬",
    shortTitle: "পদ ও পারিভাষিক শব্দ",
    title: "লেকচার - ০৬: পদ ও পারিভাষিক শব্দ",
    description:
      "বিশেষ্য, বিশেষণ, সর্বনাম, অব্যয় ও ক্রিয়া পদের বিস্তারিত প্রকারভেদ এবং বিসিএস, ব্যাংক ও সরকারি নিয়োগ পরীক্ষার গুরুত্বপূর্ণ পারিভাষিক শব্দসমূহ।",
    pdfUrl: "https://drive.google.com/file/d/1a2Frk2tT0Ww6bbfxf3E_TUoVV2YelqR-/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1a2Frk2tT0Ww6bbfxf3E_TUoVV2YelqR-/view?usp=drive_link",
    coverImageUrl: "/assets/lecture-covers/bn-l06-pod-paribhashik.svg",
    fileName: "bangla-language-lecture-06-pod-o-paribhashik-shobdo.pdf",
    fileSizeBytes: 1979285,
    pageCount: 50,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-07-bakko-o-ek-kothay-prokash",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০৭",
    shortTitle: "বাক্য ও এক কথায় প্রকাশ",
    title: "লেকচার - ০৭: বাক্য ও এক কথায় প্রকাশ",
    description:
      "বাক্যের গঠনগত ও অর্থগত শ্রেণিবিভাগ, সরল-জটিল-যৌগিক বাক্য, গুরুত্বপূর্ণ বাক্য সংকোচন ও এক কথায় প্রকাশসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার বিগত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1bHkf2xYApI9jR4zzBbLHOFlNDlIKkEo1/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1bHkf2xYApI9jR4zzBbLHOFlNDlIKkEo1/view?usp=drive_link",
    fileName: "bangla-language-lecture-07-bakko-o-ek-kothay-prokash.pdf",
    pageCount: 63,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-08-bakkoshuddhi-o-proyog-opoproyog",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০৮",
    shortTitle: "বাক্যশুদ্ধি ও প্রয়োগ-অপপ্রয়োগ",
    title: "লেকচার - ০৮: বাক্যশুদ্ধি ও প্রয়োগ-অপপ্রয়োগ",
    description:
      "বাক্যের আকাঙ্ক্ষা, আসত্তি ও যোগ্যতা, বাহুল্য ও গুরুচণ্ডালী দোষ, শব্দের শুদ্ধ প্রয়োগ-অপপ্রয়োগ ও ব্যাখ্যাসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1eJYsivxu0KrGhpUyO8PX91hbCI6OMc8_/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1eJYsivxu0KrGhpUyO8PX91hbCI6OMc8_/view?usp=drive_link",
    fileName: "bangla-language-lecture-08-bakkoshuddhi-o-proyog-opoproyog.pdf",
    pageCount: 31,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-09-banan-notto-sotto-bidhan",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ০৯",
    shortTitle: "বানান, ণ-ত্ব বিধান ও ষত্ব-বিধান",
    title: "লেকচার - ০৯: বানান, ণ-ত্ব বিধান ও ষত্ব-বিধান",
    description:
      "বাংলা একাডেমি প্রণীত প্রমিত বাংলা বানানের নিয়ম, তৎসম ও অতৎসম শব্দের বানান, ণ-ত্ব ও ষত্ব-বিধান এবং ছন্দের টেকনিকসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1P_6_FWljFpu05zR6ddKA1vBVdCKzIXtl/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1P_6_FWljFpu05zR6ddKA1vBVdCKzIXtl/view?usp=drive_link",
    fileName: "bangla-language-lecture-09-banan-notto-sotto-bidhan.pdf",
    pageCount: 65,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-10-uposorgo-o-bagdhara",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ১০",
    shortTitle: "উপসর্গ ও বাগধারা",
    title: "লেকচার - ১০: উপসর্গ ও বাগধারা",
    description:
      "খাঁটি বাংলা, তৎসম ও বিদেশি উপসর্গের অর্থদ্যোতকতা, বাছাইকৃত গুরুত্বপূর্ণ বাগধারা ও অর্থসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার বিগত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1TRyp4QCrCjQCQNu3AMMTAa28YAHgXhNS/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1TRyp4QCrCjQCQNu3AMMTAa28YAHgXhNS/view?usp=drive_link",
    fileName: "bangla-language-lecture-10-uposorgo-o-bagdhara.pdf",
    pageCount: 70,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-11-karok-bibhokti",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ১১",
    shortTitle: "কারক-বিভক্তি",
    title: "লেকচার - ১১: কারক-বিভক্তি",
    description:
      "কর্তৃ, কর্ম, করণ, সম্প্রদান, অপাদান, অধিকরণ ও সম্বন্ধ কারক, সাত প্রকার বিভক্তি ও শর্টকাট নির্ণয় কৌশলসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1GygoXKUlDH7kxcXUoBC96w3hEVJDElSZ/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1GygoXKUlDH7kxcXUoBC96w3hEVJDElSZ/view?usp=drive_link",
    fileName: "bangla-language-lecture-11-karok-bibhokti.pdf",
    pageCount: 46,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-12-bhashariti-biram-bachyo-ukti",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ১২",
    shortTitle: "ভাষারীতি, বিরাম চিহ্ন, বাচ্য ও উক্তি",
    title: "লেকচার - ১২: ভাষারীতি, বিরাম চিহ্ন, বাচ্য ও উক্তি",
    description:
      "সাধু ও চলিত ভাষারীতির পার্থক্য, বাংলা বিরামচিহ্নের সঠিক প্রয়োগ, বাচ্য ও উক্তি পরিবর্তনের নিয়মসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1xCjfTVHNWDQ3rfZQbskBNbG5JPsklor7/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1xCjfTVHNWDQ3rfZQbskBNbG5JPsklor7/view?usp=drive_link",
    fileName: "bangla-language-lecture-12-bhashariti-biram-bachyo-ukti.pdf",
    pageCount: 30,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-13-purush-stri-lingo-poriborton",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ১৩",
    shortTitle: "পুরুষ-স্ত্রী বাচক শব্দ ও লিঙ্গ পরিবর্তন",
    title: "লেকচার - ১৩: পুরুষ-স্ত্রী বাচক শব্দ ও লিঙ্গ পরিবর্তন",
    description:
      "পুরুষ ও স্ত্রীবাচক শব্দ, নিত্য পুরুষবাচক ও নিত্য স্ত্রীবাচক শব্দ, উভয় লিঙ্গ ও বিশেষ নিয়মে লিঙ্গান্তরসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1jf99_RJXvi2aEoMxoehURIz5Qf9lDl4g/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1jf99_RJXvi2aEoMxoehURIz5Qf9lDl4g/view?usp=drive_link",
    fileName: "bangla-language-lecture-13-purush-stri-lingo-poriborton.pdf",
    pageCount: 14,
    tag: "নতুন",
  },
  {
    id: "bn-lecture-14-dirukto-o-sonkhabachok-shobdo",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ১৪",
    shortTitle: "দ্বিরুক্ত শব্দ ও সংখ্যাবাচক শব্দ",
    title: "লেকচার - ১৪: দ্বিরুক্ত শব্দ ও সংখ্যাবাচক শব্দ",
    description:
      "শব্দের ও পদের দ্বিরুক্তি, ধ্বন্যাত্মক দ্বিরুক্ত শব্দ, অঙ্কবাচক, পরিমাণবাচক, ক্রমবাচক ও তারিখবাচক শব্দসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1LdJPHhOLbccWyOxbTaG6fpCeQqMhg-lj/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1LdJPHhOLbccWyOxbTaG6fpCeQqMhg-lj/view?usp=drive_link",
    fileName: "bangla-language-lecture-14-dirukto-o-sonkhabachok-shobdo.pdf",
    tag: "নতুন",
  },
  {
    id: "bn-lecture-15-bochon-o-onusorgo",
    subjectId: "bangla-language",
    lectureNumber: "লেকচার - ১৫",
    shortTitle: "বচন ও অনুসর্গ",
    title: "লেকচার - ১৫: বচন ও অনুসর্গ",
    description:
      "একবচন ও বহুবচনের গঠন নিয়ম, প্রাণিবাচক ও অপ্রাণিবাচক বহুবচন, অনুসর্গের শ্রেণিবিভাগ ও প্রয়োগসহ বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1B1tTOUHmCAzo0RLAwQ_xYOwjcEwsyD6f/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1B1tTOUHmCAzo0RLAwQ_xYOwjcEwsyD6f/view?usp=drive_link",
    fileName: "bangla-language-lecture-15-bochon-o-onusorgo.pdf",
    tag: "নতুন",
  },
  // === কম্পিউটার ও তথ্যপ্রযুক্তি — ১টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "ict-lecture-01-history-types-generation",
    subjectId: "computer-ict",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "কম্পিউটারের ইতিহাস, প্রকারভেদ ও প্রজন্ম",
    title: "লেকচার - ০১: কম্পিউটারের ইতিহাস, কম্পিউটারের প্রকারভেদ ও কম্পিউটারের প্রজন্ম",
    description:
      "কম্পিউটারের ইতিহাস ও জনক, গতি, প্রকারভেদ (অ্যানালগ, ডিজিটাল, হাইব্রিড), প্রজন্মসমূহ এবং বিগত ও অনুশীলনমূলক প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1i41Gl7TSBVdmZhScfArCFQ5Zx2g3QjuO/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1i41Gl7TSBVdmZhScfArCFQ5Zx2g3QjuO/view?usp=drive_link",
    fileName: "computer-ict-lecture-01-history-types-generation.pdf",
    pageCount: 45,
    tag: "নতুন",
  },
  // === আন্তর্জাতিক বিষয়াবলী — ১৩টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "ia-lecture-01-sagor-mohasagor",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "সাগর, মহাসাগর ও উপসাগর",
    title: "লেকচার - ০১: সাগর, মহাসাগর ও উপসাগর",
    description:
      "বিশ্বের মহাসাগর, সাগর, উপসাগর, স্থলবেষ্টিত রাষ্ট্র, দ্বীপ, উপদ্বীপ, হ্রদ, প্রণালিসমূহ এবং বিসিএস ও নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1oVpJriyM00yseHghzgnjd8FurtV1LR2h/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1oVpJriyM00yseHghzgnjd8FurtV1LR2h/view?usp=drive_link",
    fileName: "international-affairs-lecture-01-sagor-mohasagor.pdf",
    pageCount: 21,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-02-mohadesh-asia",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "মহাদেশ পরিচিতি (এশিয়া মহাদেশ)",
    title: "লেকচার - ০২: মহাদেশ পরিচিতি (এশিয়া মহাদেশ)",
    description:
      "বিশ্বের মহাদেশসমূহ, এশিয়া মহাদেশের আঞ্চলিক দেশ ও রাজধানী, গুরুত্বপূর্ণ দেশ ও রাজনৈতিক ঘটনাপ্রবাহ এবং বিগত পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1tSSv3L5q-i72Erfnd0_2-7l85liqlozI/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1tSSv3L5q-i72Erfnd0_2-7l85liqlozI/view?usp=drive_link",
    fileName: "international-affairs-lecture-02-mohadesh-asia.pdf",
    pageCount: 53,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-03-mohadesh-europe-africa-america-oceania",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০৩",
    shortTitle: "মহাদেশ পরিচিতি (ইউরোপ, আফ্রিকা, আমেরিকা ও ওশেনিয়া মহাদেশ)",
    title: "লেকচার - ০৩: মহাদেশ পরিচিতি (ইউরোপ, আফ্রিকা, আমেরিকা ও ওশেনিয়া মহাদেশ)",
    description:
      "ইউরোপ, আফ্রিকা, উত্তর ও দক্ষিণ আমেরিকা এবং ওশেনিয়া মহাদেশের দেশ, রাজধানী, গুরুত্বপূর্ণ তথ্য ও বিগত পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1tu0DYDCT-Xfzci_-9tJaJL6IA_iUFr7n/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1tu0DYDCT-Xfzci_-9tJaJL6IA_iUFr7n/view?usp=drive_link",
    fileName: "international-affairs-lecture-03-mohadesh-europe-africa-america-oceania.pdf",
    fileSizeBytes: 722428,
    pageCount: 24,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-04-bibhinno-mohadesh-tukitaki",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০৪",
    shortTitle: "বিভিন্ন মহাদেশ (টুকিটাকি তথ্যটীকা)",
    title: "লেকচার - ০৪: বিভিন্ন মহাদেশ (টুকিটাকি তথ্যটীকা)",
    description:
      "আন্তঃমহাদেশীয় রাষ্ট্র, স্থলবেষ্টিত ও নদীহীন দেশ, বিভিন্ন দেশের আইনসভা, রাজধানী ও গুরুত্বপূর্ণ টুকিটাকি তথ্যটীকা।",
    pdfUrl: "https://drive.google.com/file/d/1xK6j-kQp6-wp3n7P5DStbTj56kZ7sboL/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1xK6j-kQp6-wp3n7P5DStbTj56kZ7sboL/view?usp=drive_link",
    fileName: "international-affairs-lecture-04-bibhinno-mohadesh-tukitaki.pdf",
    fileSizeBytes: 462285,
    pageCount: 12,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-05-boishwik-itihash",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০৫",
    shortTitle: "বৈশ্বিক ইতিহাস (যুদ্ধ, বিপ্লব ও বিখ্যাত চুক্তিসমূহ)",
    title: "লেকচার - ০৫: বৈশ্বিক ইতিহাস (যুদ্ধ, বিপ্লব ও বিখ্যাত চুক্তিসমূহ)",
    description:
      "প্রথম ও দ্বিতীয় বিশ্বযুদ্ধ, বিশ্বের প্রধান বিপ্লব, ঐতিহাসিক যুদ্ধ, আন্তর্জাতিক চুক্তিসমূহ এবং বিগত পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1_RwGODMzQK3AietUe20nXsiRPDJVclFr/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1_RwGODMzQK3AietUe20nXsiRPDJVclFr/view?usp=drive_link",
    fileName: "international-affairs-lecture-05-boishwik-itihash.pdf",
    fileSizeBytes: 651557,
    pageCount: 18,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-06-jatisongho-jatipunjo",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০৬",
    shortTitle: "জাতিসংঘ ও জাতিপুঞ্জ",
    title: "লেকচার - ০৬: জাতিসংঘ ও জাতিপুঞ্জ",
    description:
      "লিগ অব নেশনস, জাতিসংঘ প্রতিষ্ঠার পটভূমি, মূল অঙ্গসংস্থা, নিরাপত্তা পরিষদ, এসডিজি, আন্তর্জাতিক দিবস ও প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1DWKP8nlOQJ5bqAGNzsQhOQZiLXb5an6a/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1DWKP8nlOQJ5bqAGNzsQhOQZiLXb5an6a/view?usp=drive_link",
    fileName: "international-affairs-lecture-06-jatisongho-jatipunjo.pdf",
    fileSizeBytes: 626097,
    pageCount: 17,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-07-un-agencies",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০৭",
    shortTitle: "জাতিসংঘের বিশেষায়িত ও সংশ্লিষ্ট সংস্থাসমূহ",
    title: "লেকচার - ০৭: জাতিসংঘের বিশেষায়িত ও সংশ্লিষ্ট সংস্থাসমূহ",
    description:
      "ILO, WHO, UNESCO, FAO, UNICEF, UNHCR, UNDP সহ জাতিসংঘের বিশেষায়িত সংস্থা, কনভেনশন ও বিগত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/17G9ErUkugsY4KWgpXn6D25gCuZcaJomL/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/17G9ErUkugsY4KWgpXn6D25gCuZcaJomL/view?usp=drive_link",
    fileName: "international-affairs-lecture-07-un-agencies.pdf",
    fileSizeBytes: 546694,
    pageCount: 15,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-08-regional-alliances",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০৮",
    shortTitle: "বৈশ্বিক আঞ্চলিক জোটসমূহ",
    title: "লেকচার - ০৮: বৈশ্বিক আঞ্চলিক জোটসমূহ",
    description:
      "বিশ্বের প্রধান আঞ্চলিক ও ভূ-রাজনৈতিক জোটসমূহের গঠন, সদর দপ্তর, সদস্য দেশ, লক্ষ্য ও বিগত পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1RCsPWuWuQc2vdWoMqk70ErpU6mKTSE2U/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1RCsPWuWuQc2vdWoMqk70ErpU6mKTSE2U/view?usp=drive_link",
    fileName: "international-affairs-lecture-08-regional-alliances.pdf",
    fileSizeBytes: 542206,
    pageCount: 12,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-09-economic-organizations",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ০৯",
    shortTitle: "বৈশ্বিক অর্থনৈতিক, বাণিজ্যিক ও অন্যান্য সংগঠনসমূহ",
    title: "লেকচার - ০৯: বৈশ্বিক অর্থনৈতিক, বাণিজ্যিক ও অন্যান্য সংগঠনসমূহ",
    description:
      "বিশ্বব্যাংক, আইএমএফ, ডব্লিউটিও, এডিবি সহ আন্তর্জাতিক অর্থনৈতিক ও বাণিজ্যিক সংগঠন এবং গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1rP-1IahfHOEHQbgZE8ik3NbJ1MJHwldD/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1rP-1IahfHOEHQbgZE8ik3NbJ1MJHwldD/view?usp=drive_link",
    fileName: "international-affairs-lecture-09-economic-organizations.pdf",
    fileSizeBytes: 524687,
    pageCount: 12,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-10-environment-diplomacy",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ১০",
    shortTitle: "আন্তর্জাতিক পরিবেশগত ইস্যু ও কূটনীতি",
    title: "লেকচার - ১০: আন্তর্জাতিক পরিবেশগত ইস্যু ও কূটনীতি",
    description:
      "জলবায়ু পরিবর্তন, পরিবেশগত সম্মেলন ও চুক্তি, আন্তর্জাতিক কূটনীতি এবং বিসিএস ও নিয়োগ পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1BsD6ZIW7W0WzWqtA9YXJXd1Ff1vsXpjm/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1BsD6ZIW7W0WzWqtA9YXJXd1Ff1vsXpjm/view?usp=drive_link",
    fileName: "international-affairs-lecture-10-environment-diplomacy.pdf",
    fileSizeBytes: 574122,
    pageCount: 13,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-11-ancient-civilizations",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ১১",
    shortTitle: "বিশ্বের প্রাচীন সভ্যতাসমূহ",
    title: "লেকচার - ১১: বিশ্বের প্রাচীন সভ্যতাসমূহ",
    description:
      "মেসোপটেমিয়া, মিশরীয়, সিন্ধু, গ্রিক ও রোমানসহ বিশ্বের প্রাচীন সভ্যতাসমূহের অবদান ও বিগত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1E1cvPpkQ-SqvmJTyi5wHULOioqnwbZZc/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1E1cvPpkQ-SqvmJTyi5wHULOioqnwbZZc/view?usp=drive_link",
    fileName: "international-affairs-lecture-11-ancient-civilizations.pdf",
    fileSizeBytes: 573315,
    pageCount: 13,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-12-awards-honors",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ১২",
    shortTitle: "পুরস্কার ও সম্মাননা",
    title: "লেকচার - ১২: পুরস্কার ও সম্মাননা",
    description:
      "নোবেল, বুকার, পুলিৎজার, অস্কার, ম্যাগসেসেসহ আন্তর্জাতিক ও গুরুত্বপূর্ণ পুরস্কার এবং সম্মাননা সম্পর্কিত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1Y1NBb1bA1t8-ZOyQfR_by3005EcImc6B/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1Y1NBb1bA1t8-ZOyQfR_by3005EcImc6B/view?usp=drive_link",
    fileName: "international-affairs-lecture-12-awards-honors.pdf",
    fileSizeBytes: 576004,
    pageCount: 14,
    tag: "নতুন",
  },
  {
    id: "ia-lecture-13-mohabishwo",
    subjectId: "international-affairs",
    lectureNumber: "লেকচার - ১৩",
    shortTitle: "মহাবিশ্ব",
    title: "লেকচার - ১৩: মহাবিশ্ব",
    description:
      "সৌরজগৎ, গ্রহ-নক্ষত্র, ছায়াপথ, মহাকাশ অভিযান ও মহাবিশ্ব সম্পর্কিত গুরুত্বপূর্ণ তথ্য এবং বিগত প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1q0SOFQ_wOZCDf1Drx94AoFvx0ub_d7Tz/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1q0SOFQ_wOZCDf1Drx94AoFvx0ub_d7Tz/view?usp=drive_link",
    fileName: "international-affairs-lecture-13-mohabishwo.pdf",
    fileSizeBytes: 546926,
    pageCount: 11,
    tag: "নতুন",
  },
  // === ইংরেজি ভাষা — ২টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "en-lang-lecture-01-noun",
    subjectId: "english-language",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "Parts of Speech (Noun)",
    title: "লেকচার - ০১: Parts of Speech (Noun)",
    description:
      "Parts of Speech, Noun এর শ্রেণিবিভাগ, Countable ও Uncountable Noun, Transformation ও Identification of Noun এবং বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1q13W3p0GSwv-JkeRb2vk7V3wJCtQxbP6/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1q13W3p0GSwv-JkeRb2vk7V3wJCtQxbP6/view?usp=drive_link",
    fileName: "english-language-lecture-01-parts-of-speech-noun.pdf",
    pageCount: 38,
    tag: "নতুন",
  },
  {
    id: "en-lang-lecture-02-pronoun",
    subjectId: "english-language",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "Parts of Speech (Pronoun)",
    title: "লেকচার - ০২: Parts of Speech (Pronoun)",
    description:
      "Pronoun এর শ্রেণিবিভাগ, Personal Pronoun এর Person ও Case ছক, ব্যবহারিক নিয়মাবলি এবং বিসিএস, নন-ক্যাডার, প্রাইমারি ও নিবন্ধন পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1jAu5u4tvHF1FwP2oXcDSF1UPi7jkHKPD/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1jAu5u4tvHF1FwP2oXcDSF1UPi7jkHKPD/view?usp=drive_link",
    fileName: "english-language-lecture-02-parts-of-speech-pronoun.pdf",
    pageCount: 14,
    tag: "নতুন",
  },
  // === ইংরেজি সাহিত্য — ২টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "en-lit-lecture-01-periods",
    subjectId: "english-literature",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "Period of English Literature",
    title: "লেকচার - ০১: Period of English Literature",
    description:
      "ইংরেজি সাহিত্যের যুগবিভাগ, মনে রাখার শর্টকাট কৌশল, প্রতিটি যুগের প্রধান বৈশিষ্ট্য ও গুরুত্বপূর্ণ সাহিত্যিকদের তালিকা এবং বিগত পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1nrcjYNGnSf6hVeiRLP9FlZL23Qn9XYSe/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1nrcjYNGnSf6hVeiRLP9FlZL23Qn9XYSe/view?usp=drive_link",
    fileName: "english-literature-lecture-01-period-of-english-literature.pdf",
    pageCount: 14,
    tag: "নতুন",
  },
  {
    id: "en-lit-lecture-02-old-middle",
    subjectId: "english-literature",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "The Old English & Middle English Period",
    title: "লেকচার - ০২: The Old English & Middle English Period",
    description:
      "Old English Period (450–1066) ও Middle English Period (1066–1500), Beowulf, Caedmon, Bede, King Alfred, Geoffrey Chaucer, Wycliffe, Malory, Dante এবং বিগত পরীক্ষার প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1Lg4Zh7x8NSGYkbUyAUiKSWxnP7FByHHR/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1Lg4Zh7x8NSGYkbUyAUiKSWxnP7FByHHR/view?usp=drive_link",
    fileName: "english-literature-lecture-02-old-and-middle-english-period.pdf",
    pageCount: 9,
    tag: "নতুন",
  },
  // === গাণিতিক যুক্তি — ২টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "math-lecture-01-bastob-songkha",
    subjectId: "mathematical-reasoning",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "বাস্তব সংখ্যা",
    title: "লেকচার - ০১: বাস্তব সংখ্যা",
    description:
      "অঙ্ক, সংখ্যা, স্বকীয় ও স্থানীয় মান, সংখ্যার শ্রেণিবিন্যাস, মূলদ ও অমূলদ সংখ্যা, মৌলিক ও সহমৌলিক সংখ্যা, বিভাজ্যতা, ভাজক সংখ্যা নির্ণয়, বর্গ, পূর্ণবর্গ, রোমান ও অবাস্তব সংখ্যাসহ বিসিএস ও পিএসসি বিগত সালের প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1De1zmtUgt5i_WyhuoP6q1u0Ada9PROKO/view?usp=sharing",
    driveUrl: "https://drive.google.com/file/d/1De1zmtUgt5i_WyhuoP6q1u0Ada9PROKO/view?usp=sharing",
    fileName: "math-lecture-01-bastob-songkha.pdf",
    pageCount: 28,
    tag: "নতুন",
  },
  {
    id: "math-lecture-02-lav-o-khoti",
    subjectId: "mathematical-reasoning",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "লাভ ও ক্ষতি",
    title: "লেকচার - ০২: লাভ ও ক্ষতি",
    description:
      "ক্রয়মূল্য, বিক্রয়মূল্য, লাভ-ক্ষতি ও শতকরা হার, যত-তত ও কয়েক গুণ শর্টকাট, ১০০% সুপার শর্টকাট টেকনিক, একাধিক ধাপে ও কমিশনের উপর লাভ-ক্ষতি এবং বিসিএস ও পিএসসি বিগত সালের প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1YzzJ8T4HdsiX8xFocgCRtBz7_NL5tyAs/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1YzzJ8T4HdsiX8xFocgCRtBz7_NL5tyAs/view?usp=drive_link",
    fileName: "math-lecture-02-lav-o-khoti.pdf",
    pageCount: 24,
    tag: "নতুন",
  },
  // === নৈতিকতা ও মূল্যবোধ — ১টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "ethics-lecture-01-noitikota",
    subjectId: "ethics-values",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "নৈতিকতা",
    title: "লেকচার - ০১: নৈতিকতা",
    description:
      "নৈতিকতার ধারণা, প্রামাণ্য সংজ্ঞা, সরকারি ও ব্যক্তিগত নৈতিকতা, গুরুত্বপূর্ণ তথ্যাবলি এবং বিসিএস ও অন্যান্য নিয়োগ পরীক্ষার ৪০টি গুরুত্বপূর্ণ প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1Mo0Fa6h3YufriANZegNEviZKAboVsChE/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1Mo0Fa6h3YufriANZegNEviZKAboVsChE/view?usp=drive_link",
    fileName: "ethics-lecture-01-noitikota.pdf",
    pageCount: 9,
    tag: "নতুন",
  },
  // === সাধারণ বিজ্ঞান (দৈনন্দিন বিজ্ঞান) — ২টি গুগল ড্রাইভ Job Master PDF ===
  {
    id: "science-lecture-01-bolbidya-mohakorsho-kaj",
    subjectId: "general-science",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "বলবিদ্যা, মহাকর্ষ ও কাজ-ক্ষমতা-শক্তি",
    title: "লেকচার - ০১: বলবিদ্যা, মহাকর্ষ ও অভিকর্ষ, কাজ, ক্ষমতা ও শক্তি",
    description:
      "স্কেলার ও ভেক্টর রাশি, গতি ও ত্বরণ, বল ও নিউটনের গতিসূত্র, মহাকর্ষ ও অভিকর্ষ, পড়ন্ত বস্তুর সূত্র, কাজ, ক্ষমতা, শক্তি, কর্মদক্ষতা এবং বিসিএস ও পিএসসি বিগত সালের প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1xRpQxtV87S8z-zlV3tbBLGdGDphUnn7o/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1xRpQxtV87S8z-zlV3tbBLGdGDphUnn7o/view?usp=drive_link",
    fileName: "science-lecture-01-bolbidya-mohakorsho-kaj.pdf",
    pageCount: 27,
    tag: "নতুন",
  },
  {
    id: "science-lecture-02-bhouto-biggan-porimap",
    subjectId: "general-science",
    lectureNumber: "লেকচার - ০২",
    shortTitle: "ভৌত বিজ্ঞানের উন্নয়ন, ভৌত রাশি ও পরিমাপ",
    title: "লেকচার - ০২: ভৌত বিজ্ঞানের উন্নয়ন, ভৌত রাশি ও পরিমাপ",
    description:
      "ভৌত বিজ্ঞানের ইতিহাস ও বিজ্ঞানীদের অবদান, আবিষ্কার ও আবিষ্কারক, পরিমাপক যন্ত্রপাতি, মৌলিক ও লব্ধ রাশি, SI উপসর্গ, ভেক্টর-স্কেলার পার্থক্য, ভার্নিয়ার ও স্ক্রু-গজ এবং বিসিএস ও পিএসসি প্রশ্নোত্তর।",
    pdfUrl: "https://drive.google.com/file/d/1hT7w02BmJSWLO5yxVn1uFs1e-TAPbYSK/view?usp=drive_link",
    driveUrl: "https://drive.google.com/file/d/1hT7w02BmJSWLO5yxVn1uFs1e-TAPbYSK/view?usp=drive_link",
    fileName: "science-lecture-02-bhouto-biggan-porimap.pdf",
    pageCount: 18,
    tag: "নতুন",
  },
];

/**
 * Reference PDFs shown inside the Pro-only PDF Section.
 */
export const REFERENCE_PDF_SHEETS: LectureSheet[] = [];

/**
 * Extracts a Google Drive file ID from common sharing/view/download URL formats.
 */
export function extractGoogleDriveFileId(rawUrl: string): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  const patterns = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/open\?.*?id=([a-zA-Z0-9_-]+)/i,
    /drive\.google\.com\/uc\?.*?id=([a-zA-Z0-9_-]+)/i,
    /drive\.usercontent\.google\.com\/download\?.*?id=([a-zA-Z0-9_-]+)/i,
    /docs\.google\.com\/(?:document|file)\/d\/([a-zA-Z0-9_-]+)/i,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

function getPreferredSourceUrl(sheet: LectureSheet): string {
  return (sheet.pdfUrl || sheet.driveUrl || "").trim();
}

export function isRemoteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

/**
 * Direct Google Drive preview URL for zero-egress iframe embedding.
 */
export function getGoogleDrivePreviewUrl(rawUrl: string): string | null {
  const fileId = extractGoogleDriveFileId(rawUrl);
  if (!fileId) return null;
  return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
}

/**
 * Direct Google Drive download URL so downloads bypass our server & Supabase completely.
 */
export function getGoogleDriveDirectDownloadUrl(rawUrl: string): string | null {
  const fileId = extractGoogleDriveFileId(rawUrl);
  if (!fileId) return null;
  return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
}

/**
 * Returns a readable URL for pdf.js (used for local PDFs; remote non-Drive HTTPS URLs fall back to proxy).
 */
export function getPdfReaderUrl(sheet: LectureSheet): string {
  const source = getPreferredSourceUrl(sheet);
  if (!source) return "";
  if (isRemoteUrl(source)) {
    return `/api/lecture-sheets/pdf?url=${encodeURIComponent(source)}`;
  }
  return source;
}

/**
 * Returns a direct download URL. Google Drive links go straight to Google Drive (zero server egress).
 */
export function getPdfDownloadUrl(sheet: LectureSheet): string {
  const source = getPreferredSourceUrl(sheet);
  if (!source) return "";
  const directDriveUrl = getGoogleDriveDirectDownloadUrl(source);
  if (directDriveUrl) return directDriveUrl;
  if (isRemoteUrl(source)) {
    const safeName = encodeURIComponent(sheet.fileName || "lecture-sheet.pdf");
    return `/api/lecture-sheets/pdf?url=${encodeURIComponent(source)}&download=1&filename=${safeName}`;
  }
  return source;
}

/**
 * Triggers a clean browser file download for a lecture sheet PDF.
 * Google Drive PDFs download directly from Google Drive (zero server/Supabase egress).
 */
export async function triggerLecturePdfDownload(sheet: LectureSheet): Promise<boolean> {
  const source = getPreferredSourceUrl(sheet);
  const url = getPdfDownloadUrl(sheet);
  if (!url || typeof document === "undefined") return false;

  const fileName = sheet.fileName || `${sheet.shortTitle || "lecture-sheet"}.pdf`;
  const directDriveUrl = getGoogleDriveDirectDownloadUrl(source);

  if (directDriveUrl) {
    try {
      const link = document.createElement("a");
      link.href = directDriveUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch {
      return false;
    }
  }

  try {
    const res = await fetch(url);
    if (!res.ok) return false;
    const blob = await res.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return true;
  } catch {
    return false;
  }
}
