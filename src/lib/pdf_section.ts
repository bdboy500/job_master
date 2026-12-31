import type { LectureSheet, LectureSubjectId } from "./lecture_sheets";

export const PDF_STORAGE_BUCKET = "pdf-section-files";
export const PDF_SECTION_CONFIG_KEY = "pdf_section_items";

export interface PdfSectionItem extends LectureSheet {
  storagePath?: string;
  coverStoragePath?: string;
  coverImageUrl?: string;
  fileSizeBytes?: number;
  active: boolean;
  serial: number;
  createdAt: string;
  updatedAt: string;
}

export const PDF_SECTION_SUPABASE_SQL = `-- 1. App Config Table (ব্যাকআপ ও দ্রুত সিঙ্ক)
CREATE TABLE IF NOT EXISTS public.app_config (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read app_config" ON public.app_config;
DROP POLICY IF EXISTS "Public write app_config" ON public.app_config;
CREATE POLICY "Public read app_config" ON public.app_config FOR SELECT USING (true);
CREATE POLICY "Public write app_config" ON public.app_config FOR ALL USING (true);

-- 2. Dedicated PDF Section Table (সুপাবেসে জেনারেট করা ও আপলোড করা PDF-এর তালিকা)
CREATE TABLE IF NOT EXISTS public.pdf_section_items (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL DEFAULT 'bangla-language',
  lecture_number TEXT NOT NULL DEFAULT 'লেকচার - ০১',
  short_title TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  pdf_url TEXT NOT NULL,
  storage_path TEXT DEFAULT '',
  cover_image_url TEXT DEFAULT '',
  cover_storage_path TEXT DEFAULT '',
  file_name TEXT NOT NULL,
  file_size_bytes BIGINT DEFAULT 0,
  page_count INTEGER DEFAULT 0,
  tag TEXT DEFAULT 'নতুন',
  active BOOLEAN DEFAULT true,
  serial INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pdf_section_active_serial ON public.pdf_section_items(active, serial ASC, created_at DESC);

ALTER TABLE public.pdf_section_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read pdf_section_items" ON public.pdf_section_items;
DROP POLICY IF EXISTS "Admin manage pdf_section_items" ON public.pdf_section_items;
CREATE POLICY "Public read pdf_section_items" ON public.pdf_section_items FOR SELECT USING (true);
CREATE POLICY "Admin manage pdf_section_items" ON public.pdf_section_items FOR ALL USING (true);

-- 3. Supabase Storage Bucket ('pdf-section-files') & Policies
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pdf-section-files',
  'pdf-section-files',
  true,
  52428800,
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public read pdf-section-files" ON storage.objects;
DROP POLICY IF EXISTS "Public insert pdf-section-files" ON storage.objects;
DROP POLICY IF EXISTS "Public update pdf-section-files" ON storage.objects;
DROP POLICY IF EXISTS "Public delete pdf-section-files" ON storage.objects;

CREATE POLICY "Public read pdf-section-files" ON storage.objects
  FOR SELECT USING (bucket_id = 'pdf-section-files');
CREATE POLICY "Public insert pdf-section-files" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'pdf-section-files');
CREATE POLICY "Public update pdf-section-files" ON storage.objects
  FOR UPDATE USING (bucket_id = 'pdf-section-files');
CREATE POLICY "Public delete pdf-section-files" ON storage.objects
  FOR DELETE USING (bucket_id = 'pdf-section-files');

-- 4. Enable Realtime Sync (Safe idempotent execution)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'pdf_section_items'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.pdf_section_items;
  END IF;
END $$;`;

const VALID_SUBJECT_IDS = new Set<LectureSubjectId>([
  "bangla-literature",
  "bangla-language",
  "general-knowledge",
  "international-affairs",
  "english-literature",
  "english-language",
  "general-science",
  "geography",
  "computer-ict",
  "mathematical-reasoning",
  "mental-ability",
  "ethics-values",
]);

export function normalizeSubjectId(raw?: string | null): LectureSubjectId {
  const clean = String(raw || "").trim() as LectureSubjectId;
  return VALID_SUBJECT_IDS.has(clean) ? clean : "bangla-language";
}

export function isSafeHttpOrAssetUrl(raw?: string | null): boolean {
  const val = String(raw || "").trim();
  if (!val) return false;
  if (val.startsWith("/assets/")) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizeStorageFileName(rawName: string, fallbackExt = ".pdf"): string {
  const base = String(rawName || "document")
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 80);
  const safeBase = base || `pdf-${Date.now()}`;
  if (fallbackExt && !safeBase.toLowerCase().endsWith(fallbackExt)) {
    return `${safeBase}${fallbackExt}`;
  }
  return safeBase;
}

export function normalizePdfSectionItem(raw: any, index = 0): PdfSectionItem | null {
  if (!raw || typeof raw !== "object") return null;
  const pdfUrl = String(raw.pdfUrl ?? raw.pdf_url ?? "").trim();
  const driveUrl = String(raw.driveUrl ?? raw.drive_url ?? "").trim();
  const resolvedUrl = pdfUrl || driveUrl;
  if (!resolvedUrl || !isSafeHttpOrAssetUrl(resolvedUrl)) return null;

  const id = String(raw.id || "").trim() || `pdf-${Date.now()}-${index}`;
  const shortTitle = String(raw.shortTitle ?? raw.short_title ?? raw.title ?? "").trim() || "PDF ডকুমেন্ট";
  const lectureNumber = String(raw.lectureNumber ?? raw.lecture_number ?? "পিডিএফ").trim() || "পিডিএফ";
  const title = String(raw.title || "").trim() || `${lectureNumber}: ${shortTitle}`;
  const fileName = String(raw.fileName ?? raw.file_name ?? "").trim() || `${id}.pdf`;
  const rawCover = String(raw.coverImageUrl ?? raw.cover_image_url ?? "").trim();
  const coverImageUrl = rawCover && isSafeHttpOrAssetUrl(rawCover) ? rawCover : undefined;
  const storagePath = String(raw.storagePath ?? raw.storage_path ?? "").trim() || undefined;
  const coverStoragePath = String(raw.coverStoragePath ?? raw.cover_storage_path ?? "").trim() || undefined;
  const pageCountRaw = Number(raw.pageCount ?? raw.page_count ?? 0);
  const fileSizeRaw = Number(raw.fileSizeBytes ?? raw.file_size_bytes ?? 0);
  const serialRaw = Number(raw.serial ?? index + 1);
  const nowIso = new Date().toISOString();

  return {
    id,
    subjectId: normalizeSubjectId(raw.subjectId ?? raw.subject_id),
    lectureNumber,
    shortTitle,
    title,
    description: String(raw.description || "").trim(),
    pdfUrl: resolvedUrl,
    ...(driveUrl && isSafeHttpOrAssetUrl(driveUrl) ? { driveUrl } : {}),
    ...(coverImageUrl ? { coverImageUrl } : {}),
    ...(storagePath ? { storagePath } : {}),
    ...(coverStoragePath ? { coverStoragePath } : {}),
    fileName,
    ...(Number.isFinite(fileSizeRaw) && fileSizeRaw > 0 ? { fileSizeBytes: Math.floor(fileSizeRaw) } : {}),
    ...(Number.isFinite(pageCountRaw) && pageCountRaw > 0 ? { pageCount: Math.floor(pageCountRaw) } : {}),
    tag: String(raw.tag || "নতুন").trim() || "নতুন",
    active: raw.active !== false,
    serial: Number.isFinite(serialRaw) && serialRaw > 0 ? Math.floor(serialRaw) : index + 1,
    createdAt: String(raw.createdAt ?? raw.created_at ?? nowIso),
    updatedAt: String(raw.updatedAt ?? raw.updated_at ?? nowIso),
  };
}

export function normalizePdfSectionItems(rawList: unknown): PdfSectionItem[] {
  if (!Array.isArray(rawList)) return [];
  const list: PdfSectionItem[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < rawList.length; i++) {
    const item = normalizePdfSectionItem(rawList[i], i);
    if (item && !seen.has(item.id)) {
      seen.add(item.id);
      list.push(item);
    }
  }
  return list.sort((a, b) => {
    if (a.serial !== b.serial) return a.serial - b.serial;
    return (b.createdAt || "").localeCompare(a.createdAt || "");
  });
}

export function formatFileSizeBn(bytes?: number): string {
  if (!bytes || bytes <= 0) return "";
  const bnNums = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const toBn = (s: string) => s.replace(/\d/g, (d) => bnNums[Number(d)] ?? d);
  if (bytes < 1024 * 1024) {
    const kb = Math.max(1, Math.round(bytes / 1024));
    return `${toBn(String(kb))} KB`;
  }
  const mb = (bytes / (1024 * 1024)).toFixed(2);
  return `${toBn(mb)} MB`;
}

export async function fetchPdfSectionItems(options?: {
  includeInactive?: boolean;
  bearerToken?: string;
}): Promise<{
  items: PdfSectionItem[];
  setupStatus?: { tableReady: boolean; bucketReady: boolean };
  source?: string;
}> {
  const qs = options?.includeInactive ? "?includeInactive=1" : "";
  const headers: HeadersInit = {};
  if (options?.bearerToken) {
    headers["Authorization"] = `Bearer ${options.bearerToken}`;
  }
  const res = await fetch(`/api/pdf-section${qs}`, {
    method: "GET",
    headers,
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("PDF তালিকা লোড করা যায়নি");
  }
  return res.json();
}
