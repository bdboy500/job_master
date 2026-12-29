"use client";

import React from "react";
import { toBanglaDigits } from "@/src/lib/exams";
import type { LectureSheet } from "@/src/lib/lecture_sheets";

interface LectureBookCoverProps {
  sheet: LectureSheet;
  subjectLabel?: string;
  compact?: boolean;
}

interface CoverConfig {
  id: string;
  binding: "hardcover" | "spiral";
  bgTop: string;
  bgBottom: string;
  accent: string;
  accentDark: string;
  waveColor?: string;
  waveSecondary?: string;
  spineColor: string;
  spineEdge: string;
  badgeBg: string;
  badgeText: string;
  titleColor: string;
  subtitleColor: string;
  footerBg: string;
  footerText: string;
  heading: string;
  headingLines?: string[];
  subHeading?: string;
  subHeadingLines?: string[];
  footerLabel?: string;
  eraTag?: string;
  bullets?: string[];
  photo?: string;
  photoShape?: "rect" | "arch" | "circle";
  photoAlign?: string;
  motif:
    | "ruins"
    | "rhythm"
    | "punthi"
    | "lantern"
    | "scroll"
    | "boat"
    | "colonnade"
    | "quill"
    | "books"
    | "portrait-arch"
    | "portrait-laurel"
    | "portrait-medallion"
    | "botanical"
    | "modern-grid"
    | "memorial"
    | "bd-mughal"
    | "bd-colonial"
    | "bd-timeline"
    | "bd-three-leaders"
    | "bd-parliament"
    | "bd-constitution"
    | "bd-agri"
    | "bd-industry"
    | "bd-resources"
    | "bd-people"
    | "bd-economy"
    | "bd-politics"
    | "bd-rivers";
  textureOpacity?: number;
}

const COVER_MAP: Record<string, CoverConfig> = {
  "bl-lecture-01-charyapad": {
    id: "l01",
    binding: "spiral",
    bgTop: "#8B5E3C",
    bgBottom: "#5C3820",
    accent: "#F5C26B",
    accentDark: "#3E2414",
    waveColor: "#4A2C19",
    spineColor: "#472917",
    spineEdge: "#C5956A",
    badgeBg: "#27170E",
    badgeText: "#FBD38D",
    titleColor: "#FFF8EC",
    subtitleColor: "#F3D9B1",
    footerBg: "#2A180E",
    footerText: "#F7DCAB",
    heading: "প্রাচীন যুগ",
    subHeading: "চর্যাপদ ও আদি নিদর্শন",
    photo: "/assets/lecture-covers/l01-charyapad.jpg",
    photoShape: "rect",
    photoAlign: "xMidYMid slice",
    motif: "ruins",
    textureOpacity: 0.12,
  },
  "bl-lecture-02-yugbibhag": {
    id: "l02",
    binding: "spiral",
    bgTop: "#F8D558",
    bgBottom: "#E5AF28",
    accent: "#3B1FA8",
    accentDark: "#24116B",
    waveColor: "#3D1FB5",
    waveSecondary: "#5A38DB",
    spineColor: "#C89217",
    spineEdge: "#FFE98F",
    badgeBg: "#351B96",
    badgeText: "#FFF8D6",
    titleColor: "#24116B",
    subtitleColor: "#3D2B78",
    footerBg: "#24116B",
    footerText: "#FFE88A",
    heading: "যুগবিভাগ ও ছন্দ",
    subHeading: "অক্ষরছন্দ ও অলংকার",
    bullets: ["যুগবিভাগ ও কালসীমা", "অক্ষর, মাত্রা ও ছন্দ", "শব্দ ও অর্থালংকার"],
    motif: "rhythm",
    textureOpacity: 0.08,
  },
  "bl-lecture-03-srikrishnakirtan": {
    id: "l03",
    binding: "hardcover",
    bgTop: "#7F1D2D",
    bgBottom: "#460D17",
    accent: "#E8C068",
    accentDark: "#2E070E",
    waveColor: "#350911",
    spineColor: "#350A12",
    spineEdge: "#B94859",
    badgeBg: "#E8C068",
    badgeText: "#3C0A12",
    titleColor: "#FFF5E4",
    subtitleColor: "#F5D99E",
    footerBg: "#2A060C",
    footerText: "#F3D38E",
    heading: "মধ্যযুগ",
    subHeading: "শ্রীকৃষ্ণকীর্তন কাব্য",
    photo: "/assets/lecture-covers/l03-punthi.jpg",
    photoShape: "arch",
    photoAlign: "xMidYMid slice",
    motif: "punthi",
    textureOpacity: 0.1,
  },
  "bl-lecture-04-andhakaryug": {
    id: "l04",
    binding: "hardcover",
    bgTop: "#14532D",
    bgBottom: "#092D18",
    accent: "#FACC15",
    accentDark: "#051F10",
    waveColor: "#0A361C",
    waveSecondary: "#1D6B3C",
    spineColor: "#062111",
    spineEdge: "#2E7D4E",
    badgeBg: "#FACC15",
    badgeText: "#0B2E19",
    titleColor: "#F0FDF4",
    subtitleColor: "#FDE68A",
    footerBg: "#052010",
    footerText: "#D1FAE5",
    heading: "মধ্যযুগ",
    subHeading: "অন্ধকারযুগ ও মঙ্গলকাব্য",
    bullets: ["মনসামঙ্গল ও চণ্ডীমঙ্গল", "অন্নদামঙ্গল ও ধর্মমঙ্গল", "সাহিত্যের পৃষ্ঠপোষক"],
    motif: "lantern",
    textureOpacity: 0.11,
  },
  "bl-lecture-05-anubad-sahitya": {
    id: "l05",
    binding: "hardcover",
    bgTop: "#B45309",
    bgBottom: "#7C2D12",
    accent: "#FEF3C7",
    accentDark: "#531C0A",
    waveColor: "#9A3412",
    waveSecondary: "#EA580C",
    spineColor: "#5E210C",
    spineEdge: "#D97706",
    badgeBg: "#451A03",
    badgeText: "#FDE68A",
    titleColor: "#FFFBEB",
    subtitleColor: "#FDE68A",
    footerBg: "#431407",
    footerText: "#FED7AA",
    heading: "মধ্যযুগ",
    subHeading: "অনুবাদ সাহিত্য",
    bullets: ["রামায়ণ ও মহাভারত", "প্রণয়োপাখ্যান ও আরাকান", "জীবনী ও পদাবলি সাহিত্য"],
    motif: "scroll",
    textureOpacity: 0.1,
  },
  "bl-lecture-06-loksahitya": {
    id: "l06",
    binding: "hardcover",
    bgTop: "#0F766E",
    bgBottom: "#0B3B3A",
    accent: "#99F6E4",
    accentDark: "#062A29",
    waveColor: "#115E59",
    waveSecondary: "#0D9488",
    spineColor: "#062A29",
    spineEdge: "#2DD4BF",
    badgeBg: "#CCFBF1",
    badgeText: "#0B3B3A",
    titleColor: "#F0FDFA",
    subtitleColor: "#99F6E4",
    footerBg: "#042423",
    footerText: "#99F6E4",
    heading: "মধ্যযুগ",
    subHeading: "লোকসাহিত্য ও গীতিকা",
    bullets: ["ছড়া, প্রবাদ ও ধাঁধা", "মৈমনসিংহ ও পূর্ববঙ্গ গীতিকা", "ভাটিয়ালি, বাউল ও লোককথা"],
    motif: "boat",
    textureOpacity: 0.1,
  },
  "bl-lecture-07-adhunik-yug-suchona": {
    id: "l07",
    binding: "spiral",
    bgTop: "#F97316",
    bgBottom: "#C2410C",
    accent: "#FFF7ED",
    accentDark: "#7C2D12",
    waveColor: "#9A3412",
    waveSecondary: "#EA580C",
    spineColor: "#9A3412",
    spineEdge: "#FDBA74",
    badgeBg: "#7C2D12",
    badgeText: "#FFEDD5",
    titleColor: "#FFFFFF",
    subtitleColor: "#FFEDD5",
    footerBg: "#7C2D12",
    footerText: "#FFEDD5",
    heading: "আধুনিক যুগ",
    subHeading: "সূচনা পর্ব ও সাহিত্যের ধারা",
    bullets: ["ফোর্ট উইলিয়াম কলেজ", "শ্রীরামপুর মিশন ও গদ্য", "উপন্যাস, নাটক ও ছোটগল্প"],
    motif: "colonnade",
    textureOpacity: 0.08,
  },
  "bl-lecture-08-ishwarchandra-vidyasagar": {
    id: "l08",
    binding: "hardcover",
    bgTop: "#0E5A7B",
    bgBottom: "#083344",
    accent: "#67E8F9",
    accentDark: "#04222E",
    waveColor: "#0B465F",
    waveSecondary: "#155E75",
    spineColor: "#04202C",
    spineEdge: "#22D3EE",
    badgeBg: "#04202C",
    badgeText: "#CFFAFE",
    titleColor: "#ECFEFF",
    subtitleColor: "#A5F3FC",
    footerBg: "#031B24",
    footerText: "#CFFAFE",
    heading: "আধুনিক যুগ",
    subHeading: "গদ্য ও নবজাগরণের পথিকৃৎ",
    bullets: [
      "ঈশ্বরচন্দ্র গুপ্ত (১৮১২–১৮৫৯)",
      "প্যারীচাঁদ মিত্র (১৮১৪–১৮৮৩)",
      "রাজা রামমোহন রায় (১৭৭২–১৮৩৩)",
      "দীনবন্ধু মিত্র (১৮৩০–১৮৭৩)",
      "ঈশ্বরচন্দ্র বিদ্যাসাগর (১৮২০–১৮৯১)",
    ],
    motif: "quill",
    textureOpacity: 0.1,
  },
  "bl-lecture-09-michael-bankim": {
    id: "l09",
    binding: "hardcover",
    bgTop: "#ECE2B8",
    bgBottom: "#D1C18A",
    accent: "#3F4E1E",
    accentDark: "#242E10",
    waveColor: "#3B4A1B",
    waveSecondary: "#5A6B2F",
    spineColor: "#8C7D4B",
    spineEdge: "#F8F1D2",
    badgeBg: "#354418",
    badgeText: "#F8F3DC",
    titleColor: "#263111",
    subtitleColor: "#485826",
    footerBg: "#2E3B15",
    footerText: "#F4ECC9",
    heading: "আধুনিক যুগ",
    subHeading: "মহাকাব্য ও প্রথম উপন্যাস",
    bullets: ["মাইকেল মধুসূদন দত্ত (১৮২৪–১৮৭৩)", "বঙ্কিমচন্দ্র চট্টোপাধ্যায় (১৮৩৮–১৮৯৪)"],
    motif: "books",
    textureOpacity: 0.12,
  },
  "bl-lecture-10-saratchandra": {
    id: "l10",
    binding: "hardcover",
    bgTop: "#F6DFE3",
    bgBottom: "#E7BCC5",
    accent: "#9F1239",
    accentDark: "#5A0A22",
    waveColor: "#9F1239",
    waveSecondary: "#BE123C",
    spineColor: "#881337",
    spineEdge: "#FBCFE8",
    badgeBg: "#881337",
    badgeText: "#FFF1F2",
    titleColor: "#7F0D2F",
    subtitleColor: "#4C0519",
    footerBg: "#6F0D2A",
    footerText: "#FFE4E6",
    heading: "আধুনিক যুগ",
    subHeading: "শরৎচন্দ্র চট্টোপাধ্যায়",
    eraTag: "(১৮৭৬–১৯৩৮)",
    photo: "/assets/lecture-covers/l10-sarat.jpg",
    photoShape: "arch",
    photoAlign: "xMidYMin slice",
    motif: "portrait-arch",
    textureOpacity: 0.08,
  },
  "bl-lecture-11-rabindranath": {
    id: "l11",
    binding: "hardcover",
    bgTop: "#E7F0EB",
    bgBottom: "#CBDCD3",
    accent: "#581C47",
    accentDark: "#320E28",
    waveColor: "#4C1139",
    waveSecondary: "#701A56",
    spineColor: "#3D0D2E",
    spineEdge: "#C4A35A",
    badgeBg: "#4C1139",
    badgeText: "#FDF4FF",
    titleColor: "#3D0D2E",
    subtitleColor: "#2D1A26",
    footerBg: "#330B27",
    footerText: "#F3D68A",
    heading: "আধুনিক যুগ",
    subHeading: "রবীন্দ্রনাথ ঠাকুর",
    eraTag: "(১৮৬১–১৯৪১)",
    photo: "/assets/lecture-covers/l11-rabindranath.jpg",
    photoShape: "rect",
    photoAlign: "xMidYMin slice",
    motif: "portrait-laurel",
    textureOpacity: 0.09,
  },
  "bl-lecture-12-nazrul": {
    id: "l12",
    binding: "hardcover",
    bgTop: "#C6935E",
    bgBottom: "#7E4B22",
    accent: "#F59E0B",
    accentDark: "#3F210B",
    waveColor: "#633513",
    waveSecondary: "#EA580C",
    spineColor: "#4A270C",
    spineEdge: "#E7BE8A",
    badgeBg: "#3F210B",
    badgeText: "#FDE68A",
    titleColor: "#FFF9EE",
    subtitleColor: "#2B1607",
    footerBg: "#3A1E0A",
    footerText: "#FDE68A",
    heading: "আধুনিক যুগ",
    subHeading: "কাজী নজরুল ইসলাম",
    eraTag: "(১৮৯৯–১৯৭৬)",
    photo: "/assets/lecture-covers/l12-nazrul.jpg",
    photoShape: "circle",
    photoAlign: "xMidYMin slice",
    motif: "portrait-medallion",
    textureOpacity: 0.1,
  },
  "bl-lecture-13-adhunik-yug-kobi-shahityik": {
    id: "l13",
    binding: "hardcover",
    bgTop: "#22A04A",
    bgBottom: "#0E6B2F",
    accent: "#DCFCE7",
    accentDark: "#064E23",
    waveColor: "#0B5B28",
    waveSecondary: "#16A34A",
    spineColor: "#063F1C",
    spineEdge: "#86EFAC",
    badgeBg: "#05471F",
    badgeText: "#DCFCE7",
    titleColor: "#052E16",
    subtitleColor: "#064E23",
    footerBg: "#064E23",
    footerText: "#DCFCE7",
    heading: "আধুনিক যুগ",
    subHeading: "কবি ও কথাসাহিত্যিক",
    bullets: [
      "ফররুখ আহমদ (১৯১৮–১৯৭৪)",
      "জসীমউদ্দীন (১৯০৩–১৯৭৬)",
      "কায়কোবাদ (১৮৫৭–১৯৫১)",
      "মীর মশাররফ হোসেন (১৮৪৭–১৯১১)",
      "বেগম রোকেয়া (১৮৮০–১৯৩২)",
      "জহির রায়হান (১৯৩৫–১৯৭২)",
    ],
    motif: "botanical",
    textureOpacity: 0.09,
  },
  "bl-lecture-14-adhunik-yug-panchapandab": {
    id: "l14",
    binding: "hardcover",
    bgTop: "#F6EFE2",
    bgBottom: "#E3D4BC",
    accent: "#EA580C",
    accentDark: "#7C2D12",
    waveColor: "#EA580C",
    waveSecondary: "#F97316",
    spineColor: "#9A8363",
    spineEdge: "#FFF8EC",
    badgeBg: "#C2410C",
    badgeText: "#FFF7ED",
    titleColor: "#1F2937",
    subtitleColor: "#7C2D12",
    footerBg: "#9A3412",
    footerText: "#FFEDD5",
    heading: "আধুনিক যুগ",
    subHeading: "পঞ্চপাণ্ডব ও আধুনিক কবি",
    bullets: [
      "সৈয়দ আলী আহসান (১৯২২–২০০২)",
      "সৈয়দ শামসুল হক (১৯৩৫–২০১৬)",
      "জীবনানন্দ দাশ (১৮৯৯–১৯৫৪)",
      "বুদ্ধদেব বসু (১৯০৮–১৯৭৪)",
      "বিষ্ণু দে (১৯০৯–১৯৮২)",
      "অমিয় চক্রবর্তী (১৯০১–১৯৮৬)",
      "সুধীন্দ্রনাথ দত্ত (১৯০১–১৯৬০)",
    ],
    motif: "modern-grid",
    textureOpacity: 0.1,
  },
  "bl-lecture-15-bhasha-muktijuddho": {
    id: "l15",
    binding: "hardcover",
    bgTop: "#1F3A44",
    bgBottom: "#11222A",
    accent: "#EF4444",
    accentDark: "#7F1D1D",
    waveColor: "#8B1E24",
    waveSecondary: "#D97706",
    spineColor: "#0A171C",
    spineEdge: "#64748B",
    badgeBg: "#B91C1C",
    badgeText: "#FEF2F2",
    titleColor: "#FFF7ED",
    subtitleColor: "#FDE68A",
    footerBg: "#7F1D1D",
    footerText: "#FEE2E2",
    heading: "আধুনিক যুগ",
    subHeading: "ভাষা আন্দোলন ও মুক্তিযুদ্ধ",
    photo: "/assets/lecture-covers/l15-shaheed.jpg",
    photoShape: "rect",
    photoAlign: "xMidYMid slice",
    motif: "memorial",
    textureOpacity: 0.08,
  },
  // ===== বাংলাদেশ বিষয়াবলী (সাধারণ জ্ঞান) — ১৫টি রিয়েলিস্টিক বুক/শিট কাভার =====
  "bd-lecture-01-prachin-yug": {
    id: "bd01",
    binding: "spiral",
    bgTop: "#8B4E2A",
    bgBottom: "#4E2712",
    accent: "#F5C26B",
    accentDark: "#33190B",
    waveColor: "#3D1E0E",
    spineColor: "#3E2010",
    spineEdge: "#D19A66",
    badgeBg: "#281308",
    badgeText: "#FBD38D",
    titleColor: "#FFF7EB",
    subtitleColor: "#F5D9AD",
    footerBg: "#281308",
    footerText: "#F7DCAB",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "প্রাচীন যুগ",
    subHeading: "পরিব্রাজক, জনপদ ও রাজবংশ",
    photo: "/assets/lecture-covers/bd-l01-prachin.jpg",
    photoShape: "rect",
    photoAlign: "xMidYMid slice",
    motif: "ruins",
    textureOpacity: 0.11,
  },
  "bd-lecture-02-madhyayuge-bangla": {
    id: "bd02",
    binding: "hardcover",
    bgTop: "#7B1E30",
    bgBottom: "#410C17",
    accent: "#E8C068",
    accentDark: "#2B070E",
    waveColor: "#310811",
    waveSecondary: "#9E2A40",
    spineColor: "#2E0810",
    spineEdge: "#C2596B",
    badgeBg: "#E8C068",
    badgeText: "#3C0A12",
    titleColor: "#FFF6E6",
    subtitleColor: "#F5D99E",
    footerBg: "#26060C",
    footerText: "#F3D38E",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "মধ্যযুগে বাংলা",
    subHeading: "সালতানাত, মুঘল ও নবাবী আমল",
    bullets: ["দিল্লী সালতানাত ও মুঘল শাসন", "স্বাধীন সুলতানী ও বারো ভূঁইয়া", "পলাশী ও বক্সারের যুদ্ধ"],
    motif: "bd-mughal",
    textureOpacity: 0.1,
  },
  "bd-lecture-03-british-shasonamol": {
    id: "bd03",
    binding: "spiral",
    bgTop: "#B56A1B",
    bgBottom: "#6B360A",
    accent: "#FDE68A",
    accentDark: "#452006",
    waveColor: "#572A08",
    waveSecondary: "#D97706",
    spineColor: "#4F2607",
    spineEdge: "#FBBF24",
    badgeBg: "#451F06",
    badgeText: "#FEF08A",
    titleColor: "#FFFBEB",
    subtitleColor: "#FDE68A",
    footerBg: "#3D1B05",
    footerText: "#FDE68A",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "ব্রিটিশ শাসনামল",
    headingLines: ["ব্রিটিশ", "শাসনামল"],
    subHeading: "সংস্কার ও প্রতিরোধ আন্দোলন",
    bullets: ["ইউরোপীয় আগমন ও দেওয়ানি", "বঙ্গভঙ্গ ও নবজাগরণ", "লাহোর প্রস্তাব ও ১৯৪৭"],
    motif: "bd-colonial",
    textureOpacity: 0.1,
  },
  "bd-lecture-04-pakistan-amol": {
    id: "bd04",
    binding: "hardcover",
    bgTop: "#1F3654",
    bgBottom: "#0E1D31",
    accent: "#EF4444",
    accentDark: "#0A1524",
    waveColor: "#7F1D1D",
    waveSecondary: "#2B4A73",
    spineColor: "#0A1524",
    spineEdge: "#93C5FD",
    badgeBg: "#B91C1C",
    badgeText: "#FEF2F2",
    titleColor: "#F8FAFC",
    subtitleColor: "#FDE68A",
    footerBg: "#091321",
    footerText: "#E2E8F0",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "পাকিস্তান আমল",
    subHeading: "ভাষা আন্দোলন থেকে ১৯৭০",
    bullets: ["১৯৫২ • ভাষা আন্দোলন", "১৯৫৪ • যুক্তফ্রন্ট নির্বাচন", "১৯৬৬ • ঐতিহাসিক ৬ দফা", "১৯৬৯ • গণঅভ্যুত্থান ও ১৯৭০"],
    motif: "bd-timeline",
    textureOpacity: 0.1,
  },
  "bd-lecture-05-muktijuddho": {
    id: "bd05",
    binding: "hardcover",
    bgTop: "#1B3F3D",
    bgBottom: "#0C2122",
    accent: "#F5C26B",
    accentDark: "#071616",
    waveColor: "#8B1E24",
    waveSecondary: "#DC2626",
    spineColor: "#071717",
    spineEdge: "#5EEAD4",
    badgeBg: "#B91C1C",
    badgeText: "#FEF2F2",
    titleColor: "#FFF8EC",
    subtitleColor: "#FDE68A",
    heading: "মুক্তিযুদ্ধ ও স্বাধীন বাংলাদেশ",
    headingLines: ["মুক্তিযুদ্ধ ও স্বাধীন", "বাংলাদেশের অভ্যুদয়"],
    photo: "/assets/lecture-covers/bd-l05-muktijuddho.jpg",
    photoShape: "rect",
    photoAlign: "xMidYMid slice",
    footerBg: "#6F161B",
    footerText: "#FEE2E2",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    motif: "memorial",
    textureOpacity: 0.08,
  },
  "bd-lecture-06-mujib-zia-osmani": {
    id: "bd06",
    binding: "hardcover",
    bgTop: "#0F462C",
    bgBottom: "#072416",
    accent: "#EBC369",
    accentDark: "#041A0F",
    waveColor: "#7F1D1D",
    waveSecondary: "#145D3A",
    spineColor: "#051B10",
    spineEdge: "#D9B25A",
    badgeBg: "#EBC369",
    badgeText: "#0B2E1A",
    titleColor: "#FFFBF0",
    subtitleColor: "#F5DE9B",
    footerBg: "#04190E",
    footerText: "#F5DE9B",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "জিয়া, শেখ মুজিব ও ওসমানী",
    headingLines: ["জিয়া, শেখ মুজিব", "ও ওসমানী"],
    subHeading: "মহান নেতৃত্ব ও মুক্তিযুদ্ধ",
    motif: "bd-three-leaders",
    textureOpacity: 0.09,
  },
  "bd-lecture-07-sorkar-byabostha": {
    id: "bd07",
    binding: "hardcover",
    bgTop: "#163961",
    bgBottom: "#0A1E36",
    accent: "#F5C26B",
    accentDark: "#061426",
    waveColor: "#0C2747",
    waveSecondary: "#2563EB",
    spineColor: "#071729",
    spineEdge: "#93C5FD",
    badgeBg: "#F5C26B",
    badgeText: "#0C2038",
    titleColor: "#F8FAFC",
    subtitleColor: "#FDE68A",
    footerBg: "#071628",
    footerText: "#DBEAFE",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "বাংলাদেশের সরকার ব্যবস্থা",
    headingLines: ["বাংলাদেশের", "সরকার ব্যবস্থা"],
    photo: "/assets/lecture-covers/bd-l07-parliament.jpg",
    photoShape: "rect",
    photoAlign: "xMidYMid slice",
    motif: "bd-parliament",
    textureOpacity: 0.08,
  },
  "bd-lecture-08-songbidhan": {
    id: "bd08",
    binding: "hardcover",
    bgTop: "#145338",
    bgBottom: "#072A1C",
    accent: "#F4CE6A",
    accentDark: "#041B12",
    waveColor: "#0A3A27",
    waveSecondary: "#1B6B49",
    spineColor: "#041B12",
    spineEdge: "#D4AF37",
    badgeBg: "#F4CE6A",
    badgeText: "#07291B",
    titleColor: "#FFFDF5",
    subtitleColor: "#FDE68A",
    footerBg: "#041A11",
    footerText: "#FDE68A",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "বাংলাদেশের সংবিধান",
    headingLines: ["বাংলাদেশের", "সংবিধান"],
    bullets: ["১১টি ভাগ ও ১৫৩টি অনুচ্ছেদ", "৭টি তফসিল ও সংশোধনীসমূহ", "মৌলিক অধিকার ও বিচারবিভাগ"],
    motif: "bd-constitution",
    textureOpacity: 0.1,
  },
  "bd-lecture-09-krishij-sompod": {
    id: "bd09",
    binding: "spiral",
    bgTop: "#3B7024",
    bgBottom: "#1E3F11",
    accent: "#FACC15",
    accentDark: "#142B0B",
    waveColor: "#A16207",
    waveSecondary: "#4D8B2F",
    spineColor: "#17300D",
    spineEdge: "#BEF264",
    badgeBg: "#FACC15",
    badgeText: "#1A330E",
    titleColor: "#FEFCE8",
    subtitleColor: "#ECFCCB",
    footerBg: "#13290A",
    footerText: "#FEF08A",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "কৃষিজ সম্পদ",
    subHeading: "বাংলাদেশের সম্পদ (পর্ব-১)",
    bullets: ["প্রধান খাদ্য ও অর্থকরী ফসল", "ধান, পাট, চা ও গম উৎপাদন", "কৃষি গবেষণা ও শুমারি"],
    motif: "bd-agri",
    textureOpacity: 0.09,
  },
  "bd-lecture-10-khonij-shilpo-sompod": {
    id: "bd10",
    binding: "spiral",
    bgTop: "#314459",
    bgBottom: "#182430",
    accent: "#F59E0B",
    accentDark: "#0F1821",
    waveColor: "#B45309",
    waveSecondary: "#475569",
    spineColor: "#121C26",
    spineEdge: "#FBBF24",
    badgeBg: "#F59E0B",
    badgeText: "#1E293B",
    titleColor: "#F8FAFC",
    subtitleColor: "#FDE68A",
    footerBg: "#0F1720",
    footerText: "#FDE68A",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "খনিজ ও শিল্প সম্পদ",
    headingLines: ["খনিজ ও", "শিল্প সম্পদ"],
    bullets: ["প্রাকৃতিক গ্যাস ও কয়লা খনি", "তৈরি পোশাক, পাট ও সার শিল্প", "ইপিজেড, বিসিক ও বিসিআইসি"],
    motif: "bd-industry",
    textureOpacity: 0.1,
  },
  "bd-lecture-11-motsho-bonoj-sompod": {
    id: "bd11",
    binding: "hardcover",
    bgTop: "#0F625B",
    bgBottom: "#063532",
    accent: "#99F6E4",
    accentDark: "#042422",
    waveColor: "#0B4642",
    waveSecondary: "#14877C",
    spineColor: "#042422",
    spineEdge: "#5EEAD4",
    badgeBg: "#CCFBF1",
    badgeText: "#063532",
    titleColor: "#F0FDFA",
    subtitleColor: "#99F6E4",
    footerBg: "#031E1C",
    footerText: "#CCFBF1",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "মৎস্য, প্রাণিজ, পানি, শক্তি ও বনজ সম্পদ",
    headingLines: ["মৎস্য, প্রাণিজ, পানি,", "শক্তি ও বনজ সম্পদ"],
    bullets: ["সুন্দরবন ও বনাঞ্চল", "মৎস্য ও প্রাণিসম্পদ", "পানি, বিদ্যুৎ ও জ্বালানি"],
    motif: "bd-resources",
    textureOpacity: 0.09,
  },
  "bd-lecture-12-jonoshongkha": {
    id: "bd12",
    binding: "hardcover",
    bgTop: "#A33F20",
    bgBottom: "#5E210F",
    accent: "#FCD34D",
    accentDark: "#3E1408",
    waveColor: "#782911",
    waveSecondary: "#D97706",
    spineColor: "#401508",
    spineEdge: "#FBBF24",
    badgeBg: "#FCD34D",
    badgeText: "#451A03",
    titleColor: "#FFFBEB",
    subtitleColor: "#FDE68A",
    footerBg: "#3A1307",
    footerText: "#FDE68A",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "জনসংখ্যা ও ক্ষুদ্র নৃ-গোষ্ঠী",
    headingLines: ["জনসংখ্যা ও", "ক্ষুদ্র নৃ-গোষ্ঠী"],
    bullets: ["আদমশুমারি ও জনশুমারি", "ঘনত্ব, লিঙ্গ ও সাক্ষরতা হার", "নৃ-গোষ্ঠীর সংস্কৃতি ও উৎসব"],
    motif: "bd-people",
    textureOpacity: 0.1,
  },
  "bd-lecture-13-orthoniti": {
    id: "bd13",
    binding: "hardcover",
    bgTop: "#143461",
    bgBottom: "#091A33",
    accent: "#34D399",
    accentDark: "#061124",
    waveColor: "#065F46",
    waveSecondary: "#1D4ED8",
    spineColor: "#061124",
    spineEdge: "#6EE7B7",
    badgeBg: "#34D399",
    badgeText: "#052E16",
    titleColor: "#F8FAFC",
    subtitleColor: "#A7F3D0",
    footerBg: "#051021",
    footerText: "#A7F3D0",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "বাংলাদেশের অর্থনীতি",
    headingLines: ["বাংলাদেশের", "অর্থনীতি"],
    bullets: ["জিডিপি, জাতীয় আয় ও বাজেট", "বাংলাদেশ ব্যাংক ও বীমা", "পঞ্চবার্ষিকী পরিকল্পনা ও বাণিজ্য"],
    motif: "bd-economy",
    textureOpacity: 0.09,
  },
  "bd-lecture-14-rajnoitik-byabostha": {
    id: "bd14",
    binding: "spiral",
    bgTop: "#61214F",
    bgBottom: "#320E28",
    accent: "#F5C26B",
    accentDark: "#21081A",
    waveColor: "#421436",
    waveSecondary: "#93336A",
    spineColor: "#24091D",
    spineEdge: "#F9A8D4",
    badgeBg: "#F5C26B",
    badgeText: "#310E27",
    titleColor: "#FDF4FF",
    subtitleColor: "#FDE68A",
    footerBg: "#1F0819",
    footerText: "#FDE68A",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "বাংলাদেশের রাজনৈতিক ব্যবস্থা",
    headingLines: ["বাংলাদেশের", "রাজনৈতিক ব্যবস্থা"],
    bullets: ["রাজনৈতিক দল ও বিবর্তন", "নির্বাচন কমিশন ও গণতন্ত্র", "সুশাসন ও নাগরিক অধিকার"],
    motif: "bd-politics",
    textureOpacity: 0.1,
  },
  "bd-lecture-15-bhu-prokriti-nod-nodi": {
    id: "bd15",
    binding: "hardcover",
    bgTop: "#0C6E76",
    bgBottom: "#063B42",
    accent: "#A7F3D0",
    accentDark: "#04282D",
    waveColor: "#044C52",
    waveSecondary: "#14B8A6",
    spineColor: "#04262B",
    spineEdge: "#5EEAD4",
    badgeBg: "#FEF08A",
    badgeText: "#063B42",
    titleColor: "#F0FDFA",
    subtitleColor: "#CCFBF1",
    footerBg: "#032429",
    footerText: "#CCFBF1",
    footerLabel: "বাংলাদেশ বিষয়াবলী",
    heading: "ভূ-প্রকৃতি ও নদ-নদী",
    headingLines: ["ভূ-প্রকৃতি ও", "নদ-নদী"],
    bullets: ["ভৌগোলিক অবস্থান ও পাহাড়", "পদ্মা, মেঘনা, যমুনা ও ব্রহ্মপুত্র", "দ্বীপ, বিল, হাওর ও সমুদ্রবন্দর"],
    motif: "bd-rivers",
    textureOpacity: 0.09,
  },
  "bn-lecture-01-byakoron-dhoni-borno": {
    id: "bn01",
    binding: "hardcover",
    bgTop: "#BE123C",
    bgBottom: "#6D0A25",
    accent: "#FDE68A",
    accentDark: "#4C0519",
    waveColor: "#881337",
    waveSecondary: "#E11D48",
    spineColor: "#4C0519",
    spineEdge: "#FDA4AF",
    badgeBg: "#FEF08A",
    badgeText: "#6D0A25",
    titleColor: "#FFF1F2",
    subtitleColor: "#FECDD3",
    footerBg: "#3F0415",
    footerText: "#FECDD3",
    footerLabel: "বাংলা ভাষা",
    heading: "ব্যাকরণ, ধ্বনি ও বর্ণ",
    headingLines: ["ব্যাকরণ, ধ্বনি", "ও বর্ণ পরিবর্তন"],
    bullets: ["ব্যাকরণের আলোচ্য বিষয়", "স্বর ও ব্যঞ্জনবর্ণ, মাত্রা", "যুক্তবর্ণ, ফলা ও ধ্বনি পরিবর্তন"],
    motif: "quill",
    textureOpacity: 0.09,
  },
  "bn-lecture-02-sondhi": {
    id: "bn02",
    binding: "hardcover",
    bgTop: "#9F1239",
    bgBottom: "#4A071E",
    accent: "#FED7AA",
    accentDark: "#3B0415",
    waveColor: "#7A0D2E",
    waveSecondary: "#FB7185",
    spineColor: "#3B0415",
    spineEdge: "#FDA4AF",
    badgeBg: "#FFEDD5",
    badgeText: "#7C2D12",
    titleColor: "#FFFFFF",
    subtitleColor: "#FFE4E6",
    footerBg: "#320312",
    footerText: "#FED7AA",
    footerLabel: "বাংলা ভাষা",
    heading: "সন্ধি",
    headingLines: ["সন্ধি"],
    subHeading: "শর্টকাট টেকনিক ও প্রশ্নোত্তর",
    bullets: ["স্বরসন্ধি ও ব্যঞ্জনসন্ধি", "বিসর্গ ও নিপাতনে সিদ্ধ সন্ধি", "বিসিএস, প্রাইমারি ও নিবন্ধন প্রশ্ন"],
    motif: "books",
    textureOpacity: 0.09,
  },
  "ict-lecture-01-history-types-generation": {
    id: "ict01",
    binding: "hardcover",
    bgTop: "#0369A1",
    bgBottom: "#0C2D57",
    accent: "#7DD3FC",
    accentDark: "#08203E",
    waveColor: "#075985",
    waveSecondary: "#38BDF8",
    spineColor: "#071B36",
    spineEdge: "#7DD3FC",
    badgeBg: "#FEF08A",
    badgeText: "#0C2D57",
    titleColor: "#F0F9FF",
    subtitleColor: "#BAE6FD",
    footerBg: "#051428",
    footerText: "#BAE6FD",
    footerLabel: "কম্পিউটার ও তথ্যপ্রযুক্তি",
    heading: "কম্পিউটারের ইতিহাস ও প্রজন্ম",
    headingLines: ["কম্পিউটারের ইতিহাস", "প্রকারভেদ ও প্রজন্ম"],
    bullets: ["ইতিহাস, জনক ও গতি", "অ্যানালগ, ডিজিটাল ও হাইব্রিড", "১ম থেকে ৫ম প্রজন্ম"],
    motif: "modern-grid",
    textureOpacity: 0.09,
  },
  "ia-lecture-01-sagor-mohasagor": {
    id: "ia01",
    binding: "hardcover",
    bgTop: "#0E7490",
    bgBottom: "#083344",
    accent: "#99F6E4",
    accentDark: "#04222D",
    waveColor: "#155E75",
    waveSecondary: "#22D3EE",
    spineColor: "#04222D",
    spineEdge: "#67E8F9",
    badgeBg: "#FEF08A",
    badgeText: "#083344",
    titleColor: "#ECFEFF",
    subtitleColor: "#CFFAFE",
    footerBg: "#031922",
    footerText: "#A5F3FC",
    footerLabel: "আন্তর্জাতিক বিষয়াবলী",
    heading: "সাগর, মহাসাগর ও উপসাগর",
    headingLines: ["সাগর, মহাসাগর", "ও উপসাগর"],
    bullets: ["স্থলবেষ্টিত রাষ্ট্র ও দ্বীপসমূহ", "উপদ্বীপ, হ্রদ ও প্রণালি", "বিগত ও অনুশীলনমূলক প্রশ্ন"],
    motif: "bd-rivers",
    textureOpacity: 0.09,
  },
  "ia-lecture-02-mohadesh-asia": {
    id: "ia02",
    binding: "hardcover",
    bgTop: "#047857",
    bgBottom: "#064E3B",
    accent: "#FDE68A",
    accentDark: "#022C22",
    waveColor: "#065F46",
    waveSecondary: "#34D399",
    spineColor: "#022C22",
    spineEdge: "#6EE7B7",
    badgeBg: "#FEF08A",
    badgeText: "#064E3B",
    titleColor: "#ECFDF5",
    subtitleColor: "#D1FAE5",
    footerBg: "#02231B",
    footerText: "#A7F3D0",
    footerLabel: "আন্তর্জাতিক বিষয়াবলী",
    heading: "মহাদেশ পরিচিতি (এশিয়া)",
    headingLines: ["মহাদেশ পরিচিতি", "(এশিয়া মহাদেশ)"],
    bullets: ["৭টি মহাদেশ ও বৃহত্তম/ক্ষুদ্রতম", "এশিয়ার আঞ্চলিক দেশ ও রাজধানী", "রাজনৈতিক ঘটনাপ্রবাহ ও প্রশ্ন"],
    motif: "bd-politics",
    textureOpacity: 0.09,
  },
  "en-lang-lecture-01-noun": {
    id: "enlang01",
    binding: "hardcover",
    bgTop: "#881337",
    bgBottom: "#4C0519",
    accent: "#FDE68A",
    accentDark: "#3B0415",
    waveColor: "#6B0F2B",
    waveSecondary: "#BE123C",
    spineColor: "#3B0415",
    spineEdge: "#FDA4AF",
    badgeBg: "#FEF08A",
    badgeText: "#4C0519",
    titleColor: "#FFF1F2",
    subtitleColor: "#FECDD3",
    footerBg: "#2E0310",
    footerText: "#FECDD3",
    footerLabel: "ইংরেজি ভাষা",
    heading: "Parts of Speech (Noun)",
    headingLines: ["Parts of Speech", "(Noun)"],
    bullets: ["Noun এর শ্রেণিবিভাগ ও উদাহরণ", "Countable ও Uncountable Noun", "বিগত পরীক্ষার প্রশ্নোত্তর"],
    motif: "quill",
    textureOpacity: 0.09,
  },
  "en-lang-lecture-02-pronoun": {
    id: "enlang02",
    binding: "hardcover",
    bgTop: "#7F1D1D",
    bgBottom: "#450A0A",
    accent: "#FED7AA",
    accentDark: "#2E0606",
    waveColor: "#631313",
    waveSecondary: "#B91C1C",
    spineColor: "#2E0606",
    spineEdge: "#FCA5A5",
    badgeBg: "#FEF08A",
    badgeText: "#450A0A",
    titleColor: "#FEF2F2",
    subtitleColor: "#FECACA",
    footerBg: "#240505",
    footerText: "#FED7AA",
    footerLabel: "ইংরেজি ভাষা",
    heading: "Parts of Speech (Pronoun)",
    headingLines: ["Parts of Speech", "(Pronoun)"],
    bullets: ["Pronoun এর প্রকারভেদ ও ছক", "ব্যবহারিক নিয়মাবলি ও কৌশল", "বিগত পরীক্ষার প্রশ্নোত্তর"],
    motif: "books",
    textureOpacity: 0.09,
  },
  "en-lit-lecture-01-periods": {
    id: "enlit01",
    binding: "hardcover",
    bgTop: "#15803D",
    bgBottom: "#064E3B",
    accent: "#FDE68A",
    accentDark: "#022C22",
    waveColor: "#166534",
    waveSecondary: "#22C55E",
    spineColor: "#022C22",
    spineEdge: "#86EFAC",
    badgeBg: "#FEF08A",
    badgeText: "#064E3B",
    titleColor: "#F0FDF4",
    subtitleColor: "#BBF7D0",
    footerBg: "#02231B",
    footerText: "#A7F3D0",
    footerLabel: "ইংরেজি সাহিত্য",
    heading: "Period of English Literature",
    headingLines: ["Period of English", "Literature"],
    bullets: ["সাহিত্যের যুগবিভাগ ও কৌশল", "প্রধান বৈশিষ্ট্য ও সাহিত্যিক তালিকা", "বিগত পরীক্ষার প্রশ্নোত্তর"],
    motif: "quill",
    textureOpacity: 0.09,
  },
  "en-lit-lecture-02-old-middle": {
    id: "enlit02",
    binding: "hardcover",
    bgTop: "#047857",
    bgBottom: "#052E16",
    accent: "#FEF08A",
    accentDark: "#022C22",
    waveColor: "#065F46",
    waveSecondary: "#10B981",
    spineColor: "#022C22",
    spineEdge: "#6EE7B7",
    badgeBg: "#FEF08A",
    badgeText: "#064E3B",
    titleColor: "#ECFDF5",
    subtitleColor: "#D1FAE5",
    footerBg: "#021E15",
    footerText: "#A7F3D0",
    footerLabel: "ইংরেজি সাহিত্য",
    heading: "Old & Middle English Period",
    headingLines: ["Old & Middle", "English Period"],
    bullets: ["Beowulf, Caedmon ও Bede", "Chaucer, Wycliffe ও Malory", "বিগত পরীক্ষার প্রশ্নোত্তর"],
    motif: "books",
    textureOpacity: 0.09,
  },
};

function getCoverConfig(sheet: LectureSheet): CoverConfig {
  if (COVER_MAP[sheet.id]) return COVER_MAP[sheet.id];
  if (sheet.id === "ref-pdf-lecture-01-charyapad") {
    return { ...COVER_MAP["bl-lecture-01-charyapad"], id: "ref01" };
  }
  return {
    id: sheet.id.replace(/[^a-z0-9]/gi, "").slice(0, 12) || "def",
    binding: "hardcover",
    bgTop: "#FF7A18",
    bgBottom: "#C2410C",
    accent: "#FFF7ED",
    accentDark: "#7C2D12",
    waveColor: "#9A3412",
    spineColor: "#7C2D12",
    spineEdge: "#FDBA74",
    badgeBg: "#431407",
    badgeText: "#FFEDD5",
    titleColor: "#FFFFFF",
    subtitleColor: "#FFEDD5",
    footerBg: "#431407",
    footerText: "#FED7AA",
    heading: sheet.shortTitle,
    subHeading: "লেকচার নোট",
    motif: "books",
    textureOpacity: 0.08,
  };
}

export default function LectureBookCover({
  sheet,
  subjectLabel = "বাংলা সাহিত্য",
  compact = false,
}: LectureBookCoverProps) {
  const cfg = getCoverConfig(sheet);
  const p = `lc-${cfg.id}`;
  const font = "var(--font-hind-siliguri), 'Hind Siliguri', sans-serif";
  const isSpiral = cfg.binding === "spiral";
  const pageText = sheet.pageCount ? `${toBanglaDigits(sheet.pageCount)} পৃষ্ঠা` : "PDF";

  // Content offset slightly right for spiral binding coils or spine crease
  const cx = isSpiral ? 160 : 156;
  const contentLeft = isSpiral ? 38 : 30;
  const contentRight = 278;
  const contentWidth = contentRight - contentLeft;

  return (
    <div
      className={`relative w-full aspect-[3/4] select-none transition-transform duration-200 ${
        compact
          ? "rounded-r-xl rounded-l-sm shadow-[0_8px_18px_rgba(15,23,42,0.22)]"
          : "rounded-r-[10px] rounded-l-[3px] shadow-[3px_6px_14px_rgba(15,23,42,0.22),0_1px_3px_rgba(15,23,42,0.12)] group-hover:shadow-[5px_12px_22px_rgba(15,23,42,0.28)]"
      }`}
    >
      {/* Realistic subtle page stack edge on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[3px] bottom-[3px] -right-[2.5px] w-[3px] rounded-r-[2px] bg-[repeating-linear-gradient(180deg,#f8f5ee_0px,#f8f5ee_1px,#dcd5c9_1px,#dcd5c9_2px)] opacity-90"
      />

      <svg
        viewBox="0 0 300 400"
        className="w-full h-full block overflow-hidden rounded-r-[10px] rounded-l-[3px]"
        role="img"
        aria-label={`${sheet.lectureNumber} ${sheet.shortTitle}`}
      >
        <defs>
          {/* Main Cover Gradient */}
          <linearGradient id={`${p}-bg`} x1="0" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={cfg.bgTop} />
            <stop offset="100%" stopColor={cfg.bgBottom} />
          </linearGradient>

          {/* Realistic Cover Gloss Sheen */}
          <linearGradient id={`${p}-sheen`} x1="0" y1="0" x2="1" y2="0.85">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0.03" />
            <stop offset="55%" stopColor="#000000" stopOpacity="0" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.18" />
          </linearGradient>

          {/* Spine Shadow Gradient */}
          <linearGradient id={`${p}-spine`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.42" />
            <stop offset="32%" stopColor="#000000" stopOpacity="0.12" />
            <stop offset="55%" stopColor="#FFFFFF" stopOpacity="0.18" />
            <stop offset="72%" stopColor="#000000" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>

          {/* Subtle Paper/Linen Grain */}
          <filter id={`${p}-grain`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.72"
              numOctaves="2"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>

          {/* Photo Clip Paths */}
          {cfg.photo && cfg.photoShape === "rect" && cfg.motif === "ruins" && (
            <clipPath id={`${p}-clip`}>
              <rect x="48" y="160" width="222" height="150" rx="8" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "punthi" && (
            <clipPath id={`${p}-clip`}>
              <path d="M52,240 A104,88 0 0,1 260,240 L260,318 L52,318 Z" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "portrait-arch" && (
            <clipPath id={`${p}-clip`}>
              <path d="M98,214 A58,58 0 0,1 214,214 L214,322 L98,322 Z" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "portrait-laurel" && (
            <clipPath id={`${p}-clip`}>
              <rect x="97" y="176" width="118" height="148" rx="12" />
            </clipPath>
          )}
          {cfg.photo && cfg.motif === "portrait-medallion" && (
            <clipPath id={`${p}-clip`}>
              <circle cx="156" cy="248" r="71" />
            </clipPath>
          )}
          {cfg.photo && (cfg.motif === "memorial" || cfg.motif === "bd-parliament") && (
            <clipPath id={`${p}-clip`}>
              <rect x="40" y="158" width="232" height="162" rx="10" />
            </clipPath>
          )}
          {cfg.motif === "bd-three-leaders" && (
            <>
              <clipPath id={`${p}-zia-clip`}>
                <rect x="26" y="159" width="110" height="148" rx="9" />
              </clipPath>
              <clipPath id={`${p}-osmani-clip`}>
                <rect x="176" y="159" width="110" height="148" rx="9" />
              </clipPath>
              <clipPath id={`${p}-mujib-clip`}>
                <circle cx="156" cy="264" r="32" />
              </clipPath>
            </>
          )}

          {/* Soft Spiral Metallic Ring Gradient */}
          <linearGradient id={`${p}-coil`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1F2937" />
            <stop offset="35%" stopColor="#64748B" />
            <stop offset="65%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>

        {/* Base Cover Fill */}
        <rect x="0" y="0" width="300" height="400" fill={`url(#${p}-bg)`} />

        {/* Subtle Paper Grain Overlay */}
        <rect
          x="0"
          y="0"
          width="300"
          height="400"
          filter={`url(#${p}-grain)`}
          opacity={cfg.textureOpacity ?? 0.09}
          style={{ mixBlendMode: "overlay" }}
        />

        {/* Decorative Unique Background Geometry Per Lecture */}
        {cfg.motif === "ruins" && (
          <g>
            <rect
              x="34"
              y="18"
              width="250"
              height="332"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1.2"
              opacity="0.32"
            />
            <rect
              x="39"
              y="23"
              width="240"
              height="322"
              rx="6"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="0.6"
              strokeDasharray="4 3"
              opacity="0.3"
            />
            {/* Top terracotta motif bar */}
            <g opacity="0.14" stroke={cfg.accent} fill="none" strokeWidth="1">
              <circle cx="84" cy="112" r="24" />
              <circle cx="236" cy="112" r="24" />
              <path d="M52,140 L268,140" />
            </g>
            {/* Bottom warm curve */}
            <path d="M0,334 Q155,310 300,342 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            {/* Real Photo Frame */}
            <rect x="44" y="156" width="230" height="158" rx="10" fill={cfg.accentDark} opacity="0.55" />
            <image
              href={cfg.photo}
              x="48"
              y="160"
              width="222"
              height="150"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect
              x="48"
              y="160"
              width="222"
              height="150"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="2.4"
            />
          </g>
        )}

        {cfg.motif === "rhythm" && (
          <g>
            {/* Flowing rhythmic arcs representing Bengali chhanda/meter */}
            <g opacity="0.16" stroke={cfg.accent} fill="none" strokeWidth="2">
              <path d="M25,112 Q95,70 165,112 T305,112" />
              <path d="M25,130 Q95,88 165,130 T305,130" />
              <path d="M25,255 Q95,215 165,255 T305,255" />
            </g>
            <path d="M0,295 Q110,235 300,262 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.55" />
            <path d="M0,310 Q145,252 300,292 L300,400 L0,400 Z" fill={cfg.waveColor} />
            {/* Editorial checklist card */}
            <rect
              x="46"
              y="156"
              width="226"
              height="118"
              rx="14"
              fill="#FFFDF2"
              stroke="#E5B943"
              strokeWidth="1.5"
              opacity="0.96"
            />
            {(cfg.bullets || []).map((b, i) => (
              <g key={b} transform={`translate(62, ${184 + i * 32})`}>
                <circle cx="9" cy="-4" r="9.5" fill={cfg.accent} />
                <path
                  d="M5,-4 L8,-1 L13.5,-7"
                  fill="none"
                  stroke="#FFF8D6"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x="27"
                  y="1.5"
                  fill="#24116B"
                  fontSize="14.5"
                  fontWeight="700"
                  fontFamily={font}
                >
                  {b}
                </text>
              </g>
            ))}
            {/* Decorative fountain pen nib emblem */}
            <g transform="translate(226, 286) rotate(-18)" opacity="0.92">
              <path d="M18,0 L34,28 L18,46 L2,28 Z" fill="#FDE047" stroke="#FFFDF2" strokeWidth="1.4" />
              <line x1="18" y1="0" x2="18" y2="27" stroke="#24116B" strokeWidth="1.8" />
              <circle cx="18" cy="27" r="3.2" fill="#24116B" />
            </g>
          </g>
        )}

        {cfg.motif === "punthi" && (
          <g>
            {/* Ornamental manuscript corner border */}
            <rect
              x="26"
              y="18"
              width="256"
              height="332"
              rx="10"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1.4"
              opacity="0.45"
            />
            <rect
              x="32"
              y="24"
              width="244"
              height="320"
              rx="7"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="0.7"
              opacity="0.3"
            />
            {/* Arched real punthi manuscript & lamp photograph */}
            <path
              d="M48,238 A108,92 0 0,1 264,238 L264,322 L48,322 Z"
              fill="#2B070E"
              opacity="0.7"
            />
            <image
              href={cfg.photo}
              x="52"
              y="150"
              width="208"
              height="168"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <path
              d="M52,240 A104,88 0 0,1 260,240 L260,318 L52,318 Z"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="2.4"
            />
            {/* Gold lotus crown accent */}
            <g transform="translate(156, 144)" fill={cfg.accent} opacity="0.9">
              <path d="M0,-9 C5,-3 5,3 0,6 C-5,3 -5,-3 0,-9 Z" />
              <path d="M-11,-3 C-6,-4 -2,0 -1,5 C-7,4 -11,1 -11,-3 Z" />
              <path d="M11,-3 C6,-4 2,0 1,5 C7,4 11,1 11,-3 Z" />
            </g>
          </g>
        )}

        {cfg.motif === "lantern" && (
          <g>
            {/* Subtle geometric lattice pattern */}
            <g opacity="0.09" stroke={cfg.accent} fill="none" strokeWidth="1">
              <path d="M22,22 L286,22 M22,340 L286,340" />
              <path d="M156,142 L202,172 L156,202 L110,172 Z" />
              <rect x="28" y="20" width="252" height="328" rx="8" />
            </g>
            {/* Glowing golden lantern illustration */}
            <g transform="translate(156, 198)">
              <circle cx="0" cy="-12" r="56" fill="#FACC15" opacity="0.12" />
              <circle cx="0" cy="-12" r="36" fill="#FDE047" opacity="0.18" />
              <line x1="0" y1="-56" x2="0" y2="-36" stroke="#FACC15" strokeWidth="2.4" />
              <path d="M-16,-36 L16,-36 L22,-22 L-22,-22 Z" fill="#EAB308" />
              <rect x="-18" y="-22" width="36" height="34" rx="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="2.5" />
              <path d="M0,-16 C7,-7 7,2 0,8 C-7,2 -7,-7 0,-16 Z" fill="#EA580C" />
              <path d="M-24,12 L24,12 L18,22 L-18,22 Z" fill="#CA8A04" />
            </g>
            {/* Syllabus topics card */}
            <rect
              x="44"
              y="246"
              width="224"
              height="84"
              rx="10"
              fill={cfg.accentDark}
              fillOpacity="0.62"
              stroke={cfg.accent}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={271 + i * 23}
                textAnchor="middle"
                fill="#ECFDF5"
                fontSize="13.2"
                fontWeight="600"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "scroll" && (
          <g>
            {/* Layered sunset curve */}
            <path d="M0,256 Q155,212 300,264 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.45" />
            <path d="M0,288 Q160,245 300,295 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Dual parchment scroll illustration */}
            <g transform="translate(88, 150)">
              <rect x="0" y="8" width="136" height="72" rx="6" fill="#FEF3C7" stroke="#92400E" strokeWidth="2" />
              <rect x="-8" y="2" width="14" height="84" rx="5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
              <rect x="130" y="2" width="14" height="84" rx="5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.8" />
              <g stroke="#B45309" strokeWidth="1.6" strokeLinecap="round" opacity="0.72">
                <line x1="20" y1="24" x2="112" y2="24" />
                <line x1="20" y1="36" x2="100" y2="36" />
                <line x1="20" y1="48" x2="116" y2="48" />
                <line x1="20" y1="60" x2="86" y2="60" />
              </g>
              {/* Wax seal */}
              <circle cx="106" cy="62" r="9" fill="#B91C1C" stroke="#FEF3C7" strokeWidth="1.2" />
            </g>
            {/* Clean bullets */}
            {(cfg.bullets || []).map((b, i) => (
              <g key={b} transform={`translate(${cx}, ${266 + i * 24})`}>
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  fill="#FFFBEB"
                  fontSize="13.5"
                  fontWeight="600"
                  fontFamily={font}
                >
                  {b}
                </text>
              </g>
            ))}
          </g>
        )}

        {cfg.motif === "boat" && (
          <g>
            {/* Nakshi-kantha subtle diamond pattern */}
            <g opacity="0.1" stroke={cfg.accent} fill="none" strokeWidth="1">
              <path d="M156,18 L272,134 L156,250 L40,134 Z" />
              <path d="M156,34 L256,134 L156,234 L56,134 Z" />
            </g>
            {/* Crescent moon */}
            <path d="M236,158 A16,16 0 1,1 222,181 A13,13 0 1,0 236,158 Z" fill="#FDE68A" opacity="0.92" />
            {/* River wave & traditional Bengal boat */}
            <path d="M0,236 Q75,222 150,236 T300,236 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.48" />
            <g transform="translate(88, 178)">
              <path d="M10,42 Q68,54 128,42 L114,56 Q68,64 24,56 Z" fill="#0F2E2D" stroke="#CCFBF1" strokeWidth="1.2" />
              <path d="M40,42 Q68,8 96,42 Z" fill="#CCFBF1" opacity="0.95" />
              <line x1="68" y1="6" x2="68" y2="44" stroke="#0F2E2D" strokeWidth="2.2" />
              <path d="M98,38 L120,26" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />
            </g>
            <path d="M0,248 Q75,236 150,248 T300,248 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.94" />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={278 + i * 24}
                textAnchor="middle"
                fill="#ECFEFF"
                fontSize="13.5"
                fontWeight="600"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "colonnade" && (
          <g>
            {/* Dynamic warm arc base */}
            <path d="M0,266 Q160,185 300,266 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Classical Fort William College arch colonnade */}
            <g transform="translate(74, 152)" opacity="0.94">
              <rect x="0" y="66" width="170" height="10" rx="2" fill="#FFF7ED" />
              <path d="M8,16 L85,0 L162,16 Z" fill="#FFF7ED" />
              <rect x="14" y="18" width="142" height="6" fill="#FFEDD5" />
              {[22, 54, 86, 118, 146].map((xPos) => (
                <rect key={xPos} x={xPos} y="24" width="10" height="42" rx="1.5" fill="#FFF7ED" />
              ))}
              {/* Open book floating gracefully below */}
              <path d="M40,88 Q62,80 85,90 Q108,80 130,88 L126,104 Q108,97 85,106 Q62,97 44,104 Z" fill="#FEF3C7" stroke="#9A3412" strokeWidth="1.5" />
              <line x1="85" y1="90" x2="85" y2="106" stroke="#9A3412" strokeWidth="1.6" />
            </g>
            {/* Bullets cleanly positioned */}
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={282 + i * 22}
                textAnchor="middle"
                fill="#FFF7ED"
                fontSize="13.5"
                fontWeight="700"
                fontFamily={font}
              >
                {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "quill" && (
          <g>
            {/* Fine engraved newspaper column lines */}
            <rect
              x="28"
              y="18"
              width="252"
              height="332"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1"
              opacity="0.28"
            />
            <g opacity="0.11" stroke={cfg.accent} strokeWidth="1">
              <line x1="48" y1="154" x2="264" y2="154" />
              <line x1="48" y1="306" x2="264" y2="306" />
            </g>
            {/* Author Roster Card */}
            <rect
              x="40"
              y="162"
              width="232"
              height="148"
              rx="10"
              fill="#03212D"
              fillOpacity="0.6"
              stroke={cfg.accent}
              strokeOpacity="0.32"
              strokeWidth="1"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x="56"
                y={188 + i * 25.5}
                fill="#ECFEFF"
                fontSize="12.2"
                fontWeight="600"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
            {/* Decorative classical quill */}
            <g transform="translate(226, 304) rotate(22)" opacity="0.85">
              <path d="M0,0 C10,-22 24,-34 32,-42 C24,-24 18,-10 8,6 Z" fill="#67E8F9" />
              <line x1="0" y1="14" x2="28" y2="-36" stroke="#ECFEFF" strokeWidth="1.4" />
            </g>
          </g>
        )}

        {cfg.motif === "books" && (
          <g>
            {/* Antique corner frame */}
            <rect
              x="28"
              y="18"
              width="252"
              height="332"
              rx="8"
              fill="none"
              stroke={cfg.accent}
              strokeWidth="1.2"
              opacity="0.34"
            />
            <path d="M0,256 Q140,210 300,262 L300,400 L0,400 Z" fill="#FFFFFF" fillOpacity="0.28" />
            {/* Clean 2-author bar */}
            <rect
              x="40"
              y="156"
              width="232"
              height="62"
              rx="9"
              fill={cfg.accent}
              fillOpacity="0.1"
              stroke={cfg.accent}
              strokeOpacity="0.3"
              strokeWidth="1"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x={cx}
                y={182 + i * 23}
                textAnchor="middle"
                fill={cfg.titleColor}
                fontSize="12.4"
                fontWeight="700"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
            {/* Realistic stacked hardcover classics */}
            <g transform="translate(76, 232)">
              {/* Bottom book */}
              <rect x="6" y="64" width="148" height="22" rx="4" fill="#7F1D1D" stroke="#450A0A" strokeWidth="1.4" />
              <rect x="18" y="68" width="128" height="14" rx="2" fill="#FEF3C7" />
              <line x1="24" y1="75" x2="134" y2="75" stroke="#B45309" strokeWidth="1.2" opacity="0.6" />
              {/* Middle book */}
              <rect x="18" y="42" width="132" height="22" rx="4" fill="#3F4E1E" stroke="#1E270C" strokeWidth="1.4" />
              <rect x="28" y="46" width="114" height="14" rx="2" fill="#ECFDF5" />
              {/* Top tilted book */}
              <g transform="rotate(-7, 82, 26)">
                <rect x="14" y="16" width="130" height="22" rx="4" fill="#B45309" stroke="#78350F" strokeWidth="1.4" />
                <rect x="26" y="20" width="110" height="14" rx="2" fill="#FFFBEB" />
                <path d="M52,38 L52,58 L58,52 L64,58 L64,38 Z" fill="#DC2626" />
              </g>
            </g>
          </g>
        )}

        {cfg.motif === "portrait-arch" && (
          <g>
            {/* Soft editorial arch backdrop */}
            <circle cx="242" cy="88" r="108" fill="#FFFFFF" fillOpacity="0.22" />
            {/* Dramatic crimson bottom wave */}
            <path d="M0,290 Q150,240 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} />
            <path d="M0,302 Q145,256 300,278" fill="none" stroke="#FBCFE8" strokeWidth="2.5" opacity="0.7" />
            {/* Gilded Arched Portrait Frame */}
            <path
              d="M94,212 A62,62 0 0,1 218,212 L218,326 L94,326 Z"
              fill="#4C0519"
              opacity="0.35"
            />
            <image
              href={cfg.photo}
              x="98"
              y="156"
              width="116"
              height="168"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <path
              d="M98,214 A58,58 0 0,1 214,214 L214,322 L98,322 Z"
              fill="none"
              stroke="#FFF1F2"
              strokeWidth="3.5"
            />
            <path
              d="M94,212 A62,62 0 0,1 218,212 L218,326 L94,326 Z"
              fill="none"
              stroke="#EAB308"
              strokeWidth="1.2"
              opacity="0.85"
            />
          </g>
        )}

        {cfg.motif === "portrait-laurel" && (
          <g>
            {/* Elegant archival border */}
            <rect
              x="28"
              y="18"
              width="252"
              height="332"
              rx="8"
              fill="none"
              stroke="#4C1139"
              strokeWidth="1"
              opacity="0.22"
            />
            {/* Royal plum curved base */}
            <path d="M0,278 Q155,228 300,256 L300,400 L0,400 Z" fill={cfg.waveColor} />
            <path d="M0,286 Q155,238 300,264" fill="none" stroke="#E5C06B" strokeWidth="2.2" opacity="0.85" />
            {/* Collector's portrait frame */}
            <rect x="92" y="171" width="128" height="158" rx="14" fill="#2A091F" opacity="0.35" />
            <image
              href={cfg.photo}
              x="97"
              y="176"
              width="118"
              height="148"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect
              x="97"
              y="176"
              width="118"
              height="148"
              rx="12"
              fill="none"
              stroke="#E8C778"
              strokeWidth="2.8"
            />
            {/* Subtle golden wreath leaves flanking frame */}
            <g fill="#E8C778" opacity="0.85">
              <ellipse cx="83" cy="240" rx="5" ry="9" transform="rotate(-25 83 240)" />
              <ellipse cx="80" cy="258" rx="4.5" ry="8" transform="rotate(-12 80 258)" />
              <ellipse cx="229" cy="240" rx="5" ry="9" transform="rotate(25 229 240)" />
              <ellipse cx="232" cy="258" rx="4.5" ry="8" transform="rotate(12 232 258)" />
            </g>
          </g>
        )}

        {cfg.motif === "portrait-medallion" && (
          <g>
            {/* Dynamic rebel diagonal stripes */}
            <path d="M0,264 L300,322 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            <path d="M0,248 L300,308 L300,322 L0,264 Z" fill={cfg.accent} />
            <path d="M0,282 L300,340 L300,348 L0,290 Z" fill={cfg.waveSecondary} opacity="0.72" />
            {/* Circular brass medallion frame */}
            <circle cx="156" cy="248" r="78" fill="#3F210B" opacity="0.32" />
            <circle cx="156" cy="248" r="74" fill="#FBF3E2" />
            <image
              href={cfg.photo}
              x="85"
              y="177"
              width="142"
              height="142"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <circle cx="156" cy="248" r="71" fill="none" stroke="#FDE68A" strokeWidth="3.2" />
            <circle cx="156" cy="248" r="75.5" fill="none" stroke="#3F210B" strokeWidth="1.2" opacity="0.5" />
          </g>
        )}

        {cfg.motif === "botanical" && (
          <g>
            {/* Sweeping botanical arcs */}
            <circle cx="268" cy="70" r="110" fill="#FFFFFF" fillOpacity="0.1" />
            <path d="M0,298 Q165,254 300,290 L300,400 L0,400 Z" fill={cfg.waveColor} />
            {/* Crisp author roster card */}
            <rect
              x="36"
              y="150"
              width="240"
              height="160"
              rx="12"
              fill="#ECFDF5"
              fillOpacity="0.88"
              stroke="#14532D"
              strokeOpacity="0.22"
              strokeWidth="1.2"
            />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x="50"
                y={176 + i * 22.5}
                fill="#052E16"
                fontSize="12.2"
                fontWeight="700"
                fontFamily={font}
              >
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "modern-grid" && (
          <g>
            {/* Minimalist modernist editorial diagonal lines */}
            <g opacity="0.14" stroke="#9A3412" strokeWidth="1">
              <line x1="28" y1="138" x2="280" y2="138" />
              <line x1="28" y1="308" x2="280" y2="308" />
              <circle cx="250" cy="60" r="46" fill="none" />
              <circle cx="250" cy="60" r="30" fill="none" />
            </g>
            {/* Signature burnt-vermilion wave */}
            <path d="M0,308 Q160,268 300,304 L300,400 L0,400 Z" fill={cfg.accent} />
            <path d="M0,318 Q160,280 300,316" fill="none" stroke="#FDE68A" strokeWidth="1.6" opacity="0.7" />
            {/* Author index with refined vertical divider */}
            <rect
              x="36"
              y="148"
              width="240"
              height="162"
              rx="10"
              fill="#FFFBF4"
              fillOpacity="0.92"
              stroke="#D6C3A5"
              strokeWidth="1"
            />
            <line x1="50" y1="162" x2="50" y2="296" stroke="#EA580C" strokeWidth="2.4" strokeLinecap="round" />
            {(cfg.bullets || []).map((b, i) => (
              <text
                key={b}
                x="60"
                y={173 + i * 20}
                fill="#1F2937"
                fontSize="11.6"
                fontWeight="700"
                fontFamily={font}
              >
                {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "memorial" && (
          <g>
            {/* Deep crimson commemorative bottom band */}
            <path d="M0,308 Q156,288 300,312 L300,400 L0,400 Z" fill={cfg.waveColor} />
            {/* Glowing red sunrise halo behind Shaheed Minar frame */}
            <circle cx="156" cy="238" r="88" fill="#DC2626" opacity="0.16" />
            {/* Real Shaheed Minar photo */}
            <rect x="36" y="154" width="240" height="170" rx="12" fill="#0B161B" opacity="0.65" />
            <image
              href={cfg.photo}
              x="40"
              y="158"
              width="232"
              height="162"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect
              x="40"
              y="158"
              width="232"
              height="162"
              rx="10"
              fill="none"
              stroke="#FDE68A"
              strokeWidth="2.2"
              opacity="0.9"
            />
            {/* Thin crimson top hairline accent */}
            <rect x="96" y="14" width="120" height="3" rx="1.5" fill="#EF4444" />
          </g>
        )}

        {/* ===== BANGLADESH AFFAIRS (GK) BESPOKE REALISTIC MOTIFS ===== */}
        {cfg.motif === "bd-mughal" && (
          <g>
            <rect x="26" y="18" width="256" height="332" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.3" opacity="0.42" />
            <rect x="32" y="24" width="244" height="320" rx="7" fill="none" stroke={cfg.accent} strokeWidth="0.6" strokeDasharray="4 3" opacity="0.28" />
            <path d="M0,256 Q155,212 300,256 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            {/* Sixty Dome / Lalbagh Mughal Mosque Silhouette */}
            <g transform="translate(56, 152)">
              <rect x="14" y="64" width="172" height="22" rx="2" fill={cfg.accent} fillOpacity="0.9" />
              {/* Side minarets */}
              <rect x="6" y="34" width="12" height="52" rx="2" fill={cfg.accent} opacity="0.88" />
              <path d="M6,34 L12,20 L18,34 Z" fill={cfg.accent} />
              <rect x="182" y="34" width="12" height="52" rx="2" fill={cfg.accent} opacity="0.88" />
              <path d="M182,34 L188,20 L194,34 Z" fill={cfg.accent} />
              {/* 3 Mughal Domes */}
              <path d="M36,64 C36,42 74,42 74,64 Z" fill={cfg.accent} opacity="0.92" />
              <path d="M74,64 C74,24 126,24 126,64 Z" fill={cfg.accent} />
              <path d="M126,64 C126,42 164,42 164,64 Z" fill={cfg.accent} opacity="0.92" />
              <line x1="100" y1="18" x2="100" y2="28" stroke={cfg.accent} strokeWidth="2.2" />
              <circle cx="100" cy="15" r="3" fill={cfg.accent} />
              {/* Arched doorways */}
              <path d="M46,86 L46,74 A9,9 0 0,1 64,74 L64,86 Z" fill="#410C17" />
              <path d="M88,86 L88,71 A12,12 0 0,1 112,71 L112,86 Z" fill="#410C17" />
              <path d="M136,86 L136,74 A9,9 0 0,1 154,74 L154,86 Z" fill="#410C17" />
            </g>
            {/* Syllabus list */}
            <rect x="42" y="248" width="228" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={272 + i * 22.5} textAnchor="middle" fill="#FFF6E6" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-colonial" && (
          <g>
            <path d="M0,256 Q160,218 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.9" />
            {/* Colonial Heritage Building & Archway */}
            <g transform="translate(66, 152)">
              <rect x="0" y="72" width="188" height="10" rx="2" fill="#FEF3C7" opacity="0.95" />
              <rect x="16" y="42" width="156" height="30" fill="#FFFBEB" opacity="0.92" />
              <path d="M68,42 L94,14 L120,42 Z" fill="#FEF3C7" />
              {/* Center tower */}
              <rect x="82" y="6" width="24" height="18" rx="2" fill="#FDE68A" />
              <circle cx="94" cy="15" r="5" fill="#6B360A" />
              <line x1="94" y1="15" x2="94" y2="12" stroke="#FEF08A" strokeWidth="1.2" />
              <line x1="94" y1="15" x2="97" y2="15" stroke="#FEF08A" strokeWidth="1.2" />
              {/* Arches */}
              {[28, 56, 84, 112, 140].map((ax) => (
                <path key={ax} d={`M${ax},72 L${ax},54 A9,9 0 0,1 ${ax + 18},54 L${ax + 18},72 Z`} fill="#6B360A" />
              ))}
            </g>
            <rect x="48" y="246" width="222" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.62" stroke={cfg.accent} strokeOpacity="0.35" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#FFFBEB" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-timeline" && (
          <g>
            <path d="M0,290 Q155,252 300,286 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Minimalist Shaheed Minar silhouette */}
            <g transform="translate(106, 146)" opacity="0.92">
              <circle cx="50" cy="40" r="24" fill="#DC2626" opacity="0.88" />
              <rect x="20" y="64" width="60" height="5" rx="2" fill="#F8FAFC" />
              <rect x="24" y="34" width="5" height="30" fill="#F8FAFC" />
              <rect x="33" y="24" width="5" height="40" fill="#F8FAFC" />
              <path d="M44,64 L44,12 L56,12 L56,64 L52,64 L52,18 L48,18 L48,64 Z" fill="#F8FAFC" />
              <rect x="62" y="24" width="5" height="40" fill="#F8FAFC" />
              <rect x="71" y="34" width="5" height="30" fill="#F8FAFC" />
            </g>
            {/* Milestone card */}
            <rect x="38" y="226" width="236" height="106" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke="#FDE68A" strokeOpacity="0.32" strokeWidth="1" />
            <line x1="60" y1="244" x2="60" y2="314" stroke="#EF4444" strokeWidth="2" opacity="0.85" />
            {(cfg.bullets || []).map((b, i) => (
              <g key={b} transform={`translate(60, ${248 + i * 22})`}>
                <circle cx="0" cy="-4" r="3.6" fill="#FDE68A" />
                <text x="12" y="0.5" fill="#F8FAFC" fontSize="12.2" fontWeight="700" fontFamily={font}>
                  {b}
                </text>
              </g>
            ))}
          </g>
        )}

        {cfg.motif === "bd-three-leaders" && (
          <g>
            {/* Ornamental double border */}
            <rect x="21" y="15" width="268" height="330" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.2" opacity="0.36" />
            {/* Deep crimson heritage bottom band */}
            <path d="M0,298 Q156,272 300,300 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            <path d="M0,298 Q156,272 300,300" fill="none" stroke={cfg.accent} strokeWidth="1.8" opacity="0.85" />

            {/* Soft golden halo behind center medallion */}
            <circle cx="156" cy="264" r="46" fill={cfg.accent} opacity="0.14" />

            {/* LEFT — LARGE Portrait: Shaheed President Ziaur Rahman */}
            <rect x="23" y="156" width="116" height="154" rx="11" fill="#041A0F" opacity="0.58" />
            <image
              href="/assets/lecture-covers/bd-l06-zia.jpg"
              x="26"
              y="159"
              width="110"
              height="148"
              preserveAspectRatio="xMidYMin slice"
              clipPath={`url(#${p}-zia-clip)`}
            />
            <rect x="26" y="159" width="110" height="148" rx="9" fill="none" stroke={cfg.accent} strokeWidth="2.3" />
            <rect x="28.5" y="161.5" width="105" height="143" rx="7" fill="none" stroke="#FFF7DC" strokeWidth="0.6" opacity="0.45" />
            {/* Zia caption ribbon */}
            <rect x="29" y="313" width="104" height="19" rx="9.5" fill="#04190E" fillOpacity="0.92" stroke={cfg.accent} strokeWidth="0.9" />
            <text x="81" y="326" textAnchor="middle" fill="#FFF7DC" fontSize="10.2" fontWeight="700" fontFamily={font}>
              জিয়াউর রহমান
            </text>

            {/* RIGHT — LARGE Portrait: General M. A. G. Osmani */}
            <rect x="173" y="156" width="116" height="154" rx="11" fill="#041A0F" opacity="0.58" />
            <image
              href="/assets/lecture-covers/bd-l06-osmani.jpg"
              x="176"
              y="159"
              width="110"
              height="148"
              preserveAspectRatio="xMidYMin slice"
              clipPath={`url(#${p}-osmani-clip)`}
            />
            <rect x="176" y="159" width="110" height="148" rx="9" fill="none" stroke={cfg.accent} strokeWidth="2.3" />
            <rect x="178.5" y="161.5" width="105" height="143" rx="7" fill="none" stroke="#FFF7DC" strokeWidth="0.6" opacity="0.45" />
            {/* Osmani caption ribbon */}
            <rect x="179" y="313" width="104" height="19" rx="9.5" fill="#04190E" fillOpacity="0.92" stroke={cfg.accent} strokeWidth="0.9" />
            <text x="231" y="326" textAnchor="middle" fill="#FFF7DC" fontSize="10" fontWeight="700" fontFamily={font}>
              এম. এ. জি. ওসমানী
            </text>

            {/* CENTER — SMALL Lower Medallion Portrait: Sheikh Mujibur Rahman */}
            <circle cx="156" cy="264" r="37" fill="#041A0F" opacity="0.72" />
            <circle cx="156" cy="264" r="34.5" fill="#1C140C" />
            <image
              href="/assets/lecture-covers/bd-l06-mujib.jpg"
              x="124"
              y="232"
              width="64"
              height="64"
              preserveAspectRatio="xMidYMin slice"
              clipPath={`url(#${p}-mujib-clip)`}
            />
            <circle cx="156" cy="264" r="32" fill="none" stroke={cfg.accent} strokeWidth="2.5" />
            <circle cx="156" cy="264" r="35" fill="none" stroke="#04190E" strokeWidth="1" opacity="0.55" />
            {/* Mujib small caption pill */}
            <rect x="122" y="297" width="68" height="16.5" rx="8.25" fill="#7F1D1D" stroke={cfg.accent} strokeWidth="0.9" />
            <text x="156" y="308.8" textAnchor="middle" fill="#FFF7DC" fontSize="9.1" fontWeight="700" fontFamily={font}>
              শেখ মুজিব
            </text>
          </g>
        )}

        {cfg.motif === "bd-parliament" && (
          <g>
            <path d="M0,308 Q156,282 300,310 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.95" />
            <rect x="36" y="154" width="240" height="170" rx="12" fill="#061426" opacity="0.65" />
            <image
              href={cfg.photo}
              x="40"
              y="158"
              width="232"
              height="162"
              preserveAspectRatio={cfg.photoAlign}
              clipPath={`url(#${p}-clip)`}
            />
            <rect x="40" y="158" width="232" height="162" rx="10" fill="none" stroke={cfg.accent} strokeWidth="2.3" opacity="0.92" />
            <rect x="96" y="14" width="120" height="3" rx="1.5" fill={cfg.accent} opacity="0.88" />
          </g>
        )}

        {cfg.motif === "bd-constitution" && (
          <g>
            <rect x="26" y="18" width="256" height="332" rx="10" fill="none" stroke={cfg.accent} strokeWidth="1.4" opacity="0.45" />
            <rect x="32" y="24" width="244" height="320" rx="7" fill="none" stroke={cfg.accent} strokeWidth="0.7" opacity="0.3" />
            {/* Scales of justice & Constitution emblem */}
            <g transform="translate(156, 184)">
              <circle cx="0" cy="4" r="40" fill={cfg.accent} opacity="0.1" />
              <line x1="0" y1="-30" x2="0" y2="28" stroke={cfg.accent} strokeWidth="2.6" />
              <rect x="-18" y="26" width="36" height="6" rx="2" fill={cfg.accent} />
              <line x1="-30" y1="-16" x2="30" y2="-16" stroke={cfg.accent} strokeWidth="2.4" />
              <circle cx="0" cy="-30" r="4" fill={cfg.accent} />
              <path d="M-30,-16 L-40,6 L-20,6 Z" fill="none" stroke={cfg.accent} strokeWidth="1.8" />
              <path d="M-41,6 Q-30,14 -19,6 Z" fill={cfg.accent} />
              <path d="M30,-16 L20,6 L40,6 Z" fill="none" stroke={cfg.accent} strokeWidth="1.8" />
              <path d="M19,6 Q30,14 41,6 Z" fill={cfg.accent} />
            </g>
            <rect x="40" y="236" width="232" height="94" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={262 + i * 24} textAnchor="middle" fill="#FFFDF5" fontSize="12.6" fontWeight="700" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-agri" && (
          <g>
            {/* Rolling golden & green crop hills */}
            <path d="M0,256 Q90,224 180,252 T300,242 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.55" />
            <path d="M0,278 Q140,242 300,280 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            {/* Stylized golden rice sheaf emblem */}
            <g transform="translate(160, 192)">
              <circle cx="0" cy="-6" r="38" fill="#FACC15" opacity="0.14" />
              <path d="M0,34 Q-16,4 -30,-28" fill="none" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M0,34 Q0,-4 0,-34" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" />
              <path d="M0,34 Q16,4 30,-28" fill="none" stroke="#FACC15" strokeWidth="2.8" strokeLinecap="round" />
              {[-18, -10, -2, 6].map((y) => (
                <g key={y} fill="#FDE047">
                  <ellipse cx="-6" cy={y} rx="3.8" ry="6" transform={`rotate(-32 -6 ${y})`} />
                  <ellipse cx="6" cy={y} rx="3.8" ry="6" transform={`rotate(32 6 ${y})`} />
                </g>
              ))}
              <rect x="-10" y="14" width="20" height="5" rx="2" fill="#B45309" />
            </g>
            <rect x="46" y="244" width="226" height="86" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.36" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={270 + i * 23} textAnchor="middle" fill="#FEFCE8" fontSize="12.5" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-industry" && (
          <g>
            <path d="M0,256 Q160,224 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.28" />
            {/* Gas flame + industrial gear silhouette */}
            <g transform="translate(160, 194)">
              <circle cx="-26" cy="2" r="24" fill="none" stroke="#CBD5E1" strokeWidth="4" strokeDasharray="7 5" opacity="0.88" />
              <circle cx="-26" cy="2" r="10" fill="none" stroke="#CBD5E1" strokeWidth="2.5" opacity="0.88" />
              {/* Blue/amber natural gas flame */}
              <path d="M26,-32 C42,-10 46,16 26,28 C6,16 10,-10 26,-32 Z" fill="#F59E0B" />
              <path d="M26,-12 C34,0 35,14 26,21 C17,14 18,0 26,-12 Z" fill="#FEF08A" />
              <rect x="8" y="28" width="36" height="6" rx="2" fill="#94A3B8" />
            </g>
            <rect x="46" y="246" width="226" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#F8FAFC" fontSize="12.5" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-resources" && (
          <g>
            <path d="M0,238 Q80,218 160,238 T300,232 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.4" />
            <path d="M0,256 Q90,236 180,258 T300,250 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.9" />
            {/* 3 resource icons: mangrove leaf, fish, lightning bolt */}
            <g transform="translate(88, 198)">
              <circle cx="0" cy="0" r="21" fill="#042422" stroke="#5EEAD4" strokeWidth="1.5" />
              <path d="M-8,8 Q-8,-10 10,-10 Q10,8 -8,8 Z" fill="#5EEAD4" />
            </g>
            <g transform="translate(156, 198)">
              <circle cx="0" cy="0" r="24" fill="#042422" stroke="#99F6E4" strokeWidth="1.8" />
              <path d="M-12,0 Q0,-10 10,0 Q0,10 -12,0 Z M10,0 L16,-6 L16,6 Z" fill="#99F6E4" />
            </g>
            <g transform="translate(224, 198)">
              <circle cx="0" cy="0" r="21" fill="#042422" stroke="#FDE047" strokeWidth="1.5" />
              <path d="M2,-12 L-8,2 L0,2 L-2,12 L8,-2 L0,-2 Z" fill="#FDE047" />
            </g>
            <rect x="42" y="246" width="228" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.34" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#F0FDFA" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-people" && (
          <g>
            {/* Geometric woven tribal textile band */}
            <g transform="translate(0, 162)">
              <rect x="0" y="0" width="300" height="44" fill="#451A03" opacity="0.65" />
              <line x1="0" y1="4" x2="300" y2="4" stroke="#FCD34D" strokeWidth="2" />
              <line x1="0" y1="40" x2="300" y2="40" stroke="#FCD34D" strokeWidth="2" />
              {Array.from({ length: 10 }, (_, k) => (
                <path
                  key={k}
                  d={`M${k * 32 + 12},22 L${k * 32 + 24},10 L${k * 32 + 36},22 L${k * 32 + 24},34 Z`}
                  fill="none"
                  stroke={k % 2 === 0 ? "#FCD34D" : "#FDE68A"}
                  strokeWidth="1.8"
                  opacity="0.9"
                />
              ))}
            </g>
            <path d="M0,294 Q156,262 300,294 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.88" />
            <rect x="40" y="232" width="232" height="94" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.38" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={259 + i * 24} textAnchor="middle" fill="#FFFBEB" fontSize="12.6" fontWeight="700" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-economy" && (
          <g>
            <path d="M0,256 Q155,222 300,262 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.45" />
            {/* Rising Growth Chart & Taka Coin */}
            <g transform="translate(86, 152)">
              <rect x="10" y="50" width="18" height="28" rx="3" fill="#34D399" opacity="0.72" />
              <rect x="36" y="38" width="18" height="40" rx="3" fill="#34D399" opacity="0.84" />
              <rect x="62" y="24" width="18" height="54" rx="3" fill="#34D399" />
              <path d="M12,42 L44,24 L74,8 L96,12" fill="none" stroke="#FDE047" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {/* Gold Taka medallion */}
              <circle cx="118" cy="48" r="24" fill="#F5C26B" stroke="#FEF08A" strokeWidth="2.2" />
              <text x="118" y="57" textAnchor="middle" fill="#091A33" fontSize="26" fontWeight="700" fontFamily={font}>
                ৳
              </text>
            </g>
            <rect x="40" y="246" width="232" height="86" rx="10" fill={cfg.accentDark} fillOpacity="0.75" stroke={cfg.accent} strokeOpacity="0.35" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={272 + i * 23} textAnchor="middle" fill="#ECFDF5" fontSize="12.5" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-politics" && (
          <g>
            <path d="M0,256 Q160,224 300,260 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.86" />
            {/* Ballot box + check emblem */}
            <g transform="translate(124, 152)">
              <rect x="0" y="34" width="72" height="44" rx="6" fill="#F5C26B" stroke="#FFFBEB" strokeWidth="1.8" />
              <rect x="16" y="39" width="40" height="6" rx="3" fill="#320E28" />
              <rect x="20" y="8" width="32" height="32" rx="4" fill="#FFFDF5" transform="rotate(-10 36 24)" />
              <path d="M27,23 L33,29 L45,16" fill="none" stroke="#9D174D" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <rect x="46" y="246" width="226" height="84" rx="10" fill={cfg.accentDark} fillOpacity="0.72" stroke={cfg.accent} strokeOpacity="0.35" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={271 + i * 22.5} textAnchor="middle" fill="#FDF4FF" fontSize="12.6" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {cfg.motif === "bd-rivers" && (
          <g>
            {/* Hills silhouette */}
            <path d="M0,224 Q55,168 118,216 Q178,162 240,210 Q272,188 300,206 L300,256 L0,256 Z" fill="#0F766E" opacity="0.65" />
            {/* Winding river delta curves */}
            <path d="M0,236 Q95,216 175,242 T300,234 L300,400 L0,400 Z" fill={cfg.waveSecondary} opacity="0.48" />
            <path d="M0,252 Q115,232 205,256 T300,248 L300,400 L0,400 Z" fill={cfg.waveColor} opacity="0.92" />
            {/* Compass rose + boat */}
            <g transform="translate(230, 178)" opacity="0.9">
              <circle cx="0" cy="0" r="18" fill="none" stroke="#FEF08A" strokeWidth="1.2" opacity="0.75" />
              <path d="M0,-15 L3,0 L0,15 L-3,0 Z" fill="#FEF08A" />
              <path d="M-15,0 L0,-3 L15,0 L0,3 Z" fill="#CCFBF1" />
            </g>
            <g transform="translate(82, 184)">
              <path d="M8,36 Q52,46 98,36 L86,47 Q52,53 18,47 Z" fill="#042429" stroke="#CCFBF1" strokeWidth="1" />
              <path d="M32,36 Q52,10 74,36 Z" fill="#FEF08A" opacity="0.95" />
              <line x1="52" y1="8" x2="52" y2="37" stroke="#042429" strokeWidth="1.8" />
            </g>
            <rect x="40" y="246" width="232" height="86" rx="10" fill={cfg.accentDark} fillOpacity="0.68" stroke={cfg.accent} strokeOpacity="0.34" strokeWidth="1" />
            {(cfg.bullets || []).map((b, i) => (
              <text key={b} x={cx} y={272 + i * 23} textAnchor="middle" fill="#F0FDFA" fontSize="12.4" fontWeight="600" fontFamily={font}>
                • {b}
              </text>
            ))}
          </g>
        )}

        {/* ===== TOP LECTURE NUMBER BADGE ===== */}
        <g transform={`translate(${cx}, 46)`}>
          <rect
            x="-66"
            y="-18"
            width="132"
            height="32"
            rx="16"
            fill={cfg.badgeBg}
            fillOpacity="0.96"
          />
          <rect
            x="-64"
            y="-16"
            width="128"
            height="28"
            rx="14"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.18"
            strokeWidth="0.9"
          />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill={cfg.badgeText}
            fontSize="16"
            fontWeight="700"
            fontFamily={font}
          >
            {sheet.lectureNumber}
          </text>
        </g>

        {/* ===== MAIN HEADING & SUBHEADING (supports crisp 2-line wrapping!) ===== */}
        {cfg.headingLines && cfg.headingLines.length >= 2 ? (
          <g style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.2))" }}>
            {cfg.headingLines.slice(0, 2).map((line, idx) => (
              <text
                key={line}
                x={cx}
                y={(cfg.subHeading ? 88 : 96) + idx * 28}
                textAnchor="middle"
                fill={cfg.titleColor}
                fontSize={line.length > 18 ? 20.5 : line.length > 14 ? 23 : 26}
                fontWeight="700"
                fontFamily={font}
              >
                {line}
              </text>
            ))}
          </g>
        ) : (
          <text
            x={cx}
            y={cfg.eraTag ? 100 : 102}
            textAnchor="middle"
            fill={cfg.titleColor}
            fontSize={cfg.heading.length > 13 ? 23.5 : cfg.heading.length >= 12 ? 25.5 : 30}
            fontWeight="700"
            fontFamily={font}
            style={{ filter: "drop-shadow(0 1.5px 1.5px rgba(0,0,0,0.18))" }}
          >
            {cfg.heading}
          </text>
        )}

        {cfg.subHeading && (
          <text
            x={cx}
            y={cfg.headingLines ? 139 : cfg.eraTag ? 127 : 129}
            textAnchor="middle"
            fill={cfg.subtitleColor}
            fontSize={cfg.subHeading.length > 24 ? 13 : cfg.subHeading.length > 21 ? 14 : 15.8}
            fontWeight="700"
            fontFamily={font}
          >
            {cfg.subHeading}
          </text>
        )}

        {cfg.eraTag && (
          <text
            x={cx}
            y="148"
            textAnchor="middle"
            fill={cfg.subtitleColor}
            fontSize="13.5"
            fontWeight="600"
            fontFamily={font}
            opacity="0.92"
          >
            {cfg.eraTag}
          </text>
        )}

        {/* Decorative divider below heading */}
        {!cfg.eraTag && (
          <line
            x1={contentLeft + 52}
            y1={cfg.headingLines ? 147 : 142}
            x2={contentRight - 52}
            y2={cfg.headingLines ? 147 : 142}
            stroke={cfg.accent}
            strokeWidth="1.2"
            opacity="0.45"
          />
        )}

        {/* ===== BOTTOM PUBLISHER FOOTER BAR (JOB MASTER) ===== */}
        <rect x="0" y="346" width="300" height="54" fill={cfg.footerBg} />
        <line x1="0" y1="346" x2="300" y2="346" stroke="#FFFFFF" strokeOpacity="0.18" strokeWidth="1" />
        <text
          x={contentLeft}
          y="372"
          fill={cfg.footerText}
          fontSize={(cfg.footerLabel || subjectLabel).length > 14 ? 12 : 13.5}
          fontWeight="700"
          fontFamily={font}
        >
          {cfg.footerLabel || subjectLabel}
        </text>
        <text
          x={contentLeft}
          y="387"
          fill={cfg.footerText}
          fontSize="9.5"
          fontWeight="600"
          opacity="0.82"
          fontFamily={font}
        >
          Job Master
        </text>
        <g transform="translate(212, 361)">
          <rect width="70" height="22" rx="11" fill="#FFFFFF" fillOpacity="0.95" />
          <text
            x="35"
            y="14.5"
            textAnchor="middle"
            fill={cfg.footerBg}
            fontSize="10.5"
            fontWeight="700"
            fontFamily={font}
          >
            {pageText}
          </text>
        </g>

        {/* ===== REALISTIC HARDCOVER SPINE OR SPIRAL BINDING ===== */}
        {isSpiral ? (
          <g>
            {/* Left edge shadow */}
            <rect x="0" y="0" width="22" height="400" fill="#000000" opacity="0.14" />
            {Array.from({ length: 12 }, (_, idx) => {
              const ry = 22 + idx * 32;
              return (
                <g key={ry}>
                  {/* Punched hole */}
                  <circle cx="17" cy={ry} r="6.2" fill="#0F172A" opacity="0.72" />
                  <circle cx="17" cy={ry} r="5" fill="#F8FAFC" opacity="0.9" />
                  {/* Metallic coil ring */}
                  <rect
                    x="-3"
                    y={ry - 3.6}
                    width="22"
                    height="7.2"
                    rx="3.6"
                    fill={`url(#${p}-coil)`}
                    stroke="#0F172A"
                    strokeWidth="0.6"
                  />
                </g>
              );
            })}
          </g>
        ) : (
          <g>
            {/* Realistic hardcover spine strip & crease hinge */}
            <rect x="0" y="0" width="16" height="400" fill={cfg.spineColor} opacity="0.55" />
            <rect x="0" y="0" width="22" height="400" fill={`url(#${p}-spine)`} />
            <line x1="16" y1="0" x2="16" y2="400" stroke="#000000" strokeOpacity="0.28" strokeWidth="1" />
            <line x1="17.5" y1="0" x2="17.5" y2="400" stroke={cfg.spineEdge} strokeOpacity="0.32" strokeWidth="0.9" />
          </g>
        )}

        {/* Outer Gloss Sheen & Crisp Rim */}
        <rect x="0" y="0" width="300" height="400" fill={`url(#${p}-sheen)`} pointerEvents="none" />
        <rect
          x="0.5"
          y="0.5"
          width="299"
          height="399"
          rx="8"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.16"
          strokeWidth="1"
          pointerEvents="none"
        />
      </svg>
    </div>
  );
}
