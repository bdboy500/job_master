export type LectureSubjectId = "bangla-literature" | "general-knowledge";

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
  fileName: string;
  pageCount?: number;
  tag?: string;
}

export const LECTURE_SUBJECTS: LectureSubject[] = [
  {
    id: "bangla-literature",
    name: "বাংলা সাহিত্য",
    subtitle: "যুগবিভাগ, সাহিত্যিক ও গুরুত্বপূর্ণ নোট",
    badgeText: "সাহিত্য",
    accentBg: "bg-[#FFF1E6]",
    accentText: "text-[#FF6A00]",
    borderColor: "border-orange-200/80",
  },
  {
    id: "general-knowledge",
    name: "সাধারণ জ্ঞান",
    subtitle: "বাংলাদেশ, আন্তর্জাতিক ও সাম্প্রতিক বিষয়াবলি",
    badgeText: "জিকে",
    accentBg: "bg-amber-50",
    accentText: "text-amber-700",
    borderColor: "border-amber-200/80",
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
];

/**
 * Local reference PDF kept exclusively inside the Pro-only PDF Section
 * so future Job Master PDFs can follow the exact same design and typography.
 */
export const REFERENCE_PDF_SHEETS: LectureSheet[] = [
  {
    id: "ref-pdf-lecture-01-charyapad",
    subjectId: "bangla-literature",
    lectureNumber: "লেকচার - ০১",
    shortTitle: "প্রাচীন যুগ (চর্যাপদ)",
    title: "লেকচার - ০১: প্রাচীন যুগ (চর্যাপদ)",
    description:
      "বাংলা সাহিত্যের প্রাচীন যুগ ও চর্যাপদের বিস্তারিত আলোচনা, কবি পরিচিতি, পদসংখ্যা এবং বিসিএস ও সরকারি চাকরির পরীক্ষার জন্য গুরুত্বপূর্ণ তথ্যসংগ্রহ।",
    pdfUrl: "/assets/lecture-sheets/bangla-lecture-01-charyapad.pdf?v=5",
    fileName: "লেকচার_০১_প্রাচীন_যুগ_(চর্যাপদ)_Job_Master.pdf",
    pageCount: 30,
    tag: "রেফারেন্স",
  },
];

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
