import { getSupabase } from "./supabase";

export const QUESTIONS_SELECT_FULL =
  "id, subjectName, questionText, options, correctOptionIndex, explanation, questionImage, optionImages, explanationImage, created_at";

export const QUESTIONS_SELECT_BASE =
  "id, subjectName, questionText, options, correctOptionIndex, explanation, created_at";

export const QUESTIONS_SELECT_QUIZ_FULL =
  "id, subjectName, questionText, options, correctOptionIndex, explanation, questionImage, optionImages, explanationImage";

export const QUESTIONS_SELECT_QUIZ_BASE =
  "id, subjectName, questionText, options, correctOptionIndex, explanation";

export function isMissingMediaColumnError(error: any): boolean {
  if (!error) return false;
  const code = String(error.code || "");
  const msg = String(error.message || error.details || error.hint || "").toLowerCase();
  if (code === "42703" || code === "PGRST204") return true;
  return (
    msg.includes("questionimage") ||
    msg.includes("optionimages") ||
    msg.includes("explanationimage") ||
    msg.includes("question_image") ||
    msg.includes("option_images") ||
    msg.includes("explanation_image") ||
    (msg.includes("column") && msg.includes("does not exist")) ||
    msg.includes("schema cache")
  );
}

/**
 * Sanitizes inline SVG markup and compacts whitespace to keep database payload minimal.
 * Removes scriptable tags, event handlers, foreignObject, and unsafe URI schemes.
 */
export function sanitizeSvgMarkup(raw: string): string {
  if (!raw || typeof raw !== "string") return "";
  const trimmed = raw.trim();
  const match = trimmed.match(/<svg[\s\S]*<\/svg>/i);
  if (!match) return "";

  let svg = match[0];

  // Strip dangerous elements
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<script[^>]*\/>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[^>]*\/?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  // Strip inline event handlers (onload=, onclick=, etc.) and javascript:/vbscript:/data:text/html URIs
  svg = svg
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s+(?:xlink:)?href\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi, "")
    .replace(/url\(\s*['"]?\s*(?:javascript|data:text\/html)[^)]*\)/gi, "none");

  // Block external href/xlink:href inside SVG (only allow internal #id references)
  svg = svg.replace(
    /\s+(?:xlink:)?href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
    (full, dVal, sVal) => {
      const val = (dVal ?? sVal ?? "").trim();
      if (val.startsWith("#")) return full;
      return "";
    }
  );

  // Ensure xmlns is present so data:image/svg+xml renders reliably in <img> tags across all browsers
  if (!/xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/i.test(svg)) {
    svg = svg.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }

  // Ensure explicit width/height attributes exist on <svg> when viewBox is present so <img> doesn't collapse tiny
  svg = svg.replace(/<svg\b([^>]*)>/i, (full, attrs: string) => {
    const hasW = /(?:^|\s)width\s*=/i.test(attrs);
    const hasH = /(?:^|\s)height\s*=/i.test(attrs);
    const hasPAR = /(?:^|\s)preserveAspectRatio\s*=/i.test(attrs);
    let nextAttrs = attrs;
    const vbMatch = attrs.match(/viewBox\s*=\s*["']([^"']+)["']/i);
    if (vbMatch && (!hasW || !hasH)) {
      const parts = vbMatch[1].trim().split(/[\s,]+/).map(Number);
      if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
        const vw = parts[2];
        const vh = parts[3];
        const scale = Math.max(1.45, Math.min(2.2, 420 / vw, 280 / vh));
        const targetW = Math.round(vw * Math.min(scale, 480 / vw));
        const targetH = Math.round(vh * Math.min(scale, 480 / vw));
        if (!hasW) nextAttrs += ` width="${Math.max(targetW, 180)}"`;
        if (!hasH) nextAttrs += ` height="${Math.max(targetH, 80)}"`;
      }
    }
    if (!hasPAR) {
      nextAttrs += ' preserveAspectRatio="xMidYMid meet"';
    }
    return `<svg${nextAttrs}>`;
  });

  // Compact whitespace between tags to minimize DB egress
  svg = svg
    .replace(/>\s+</g, "><")
    .replace(/\s{2,}/g, " ")
    .trim();

  return svg;
}

export function isSvgString(val?: string | null): boolean {
  if (!val || typeof val !== "string") return false;
  return /<svg[\s>][\s\S]*<\/svg>/i.test(val.trim());
}

export function isSafeMediaUrl(val?: string | null): boolean {
  if (!val || typeof val !== "string") return false;
  const s = val.trim();
  if (!s) return false;
  if (s.startsWith("/") && !s.startsWith("//")) return true;
  if (/^https?:\/\//i.test(s)) return true;
  if (/^data:image\/(?:svg\+xml|png|jpeg|jpg|webp|gif)(?:;charset=[^;,]+)?(?:;base64)?,/i.test(s)) {
    return true;
  }
  return false;
}

export function normalizeMediaValue(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (isSvgString(trimmed)) {
    const clean = sanitizeSvgMarkup(trimmed);
    return clean || null;
  }
  if (isSafeMediaUrl(trimmed)) {
    return trimmed;
  }
  return null;
}

export function normalizeOptionImages(raw: unknown, optionCount = 4): (string | null)[] {
  let arr: unknown[] = [];
  if (Array.isArray(raw)) {
    arr = raw;
  } else if (typeof raw === "string") {
    const t = raw.trim();
    if (t.startsWith("[")) {
      try {
        const parsed = JSON.parse(t);
        if (Array.isArray(parsed)) arr = parsed;
      } catch {
        arr = [];
      }
    }
  }

  const len = Math.max(optionCount, arr.length);
  const out: (string | null)[] = [];
  for (let i = 0; i < len; i++) {
    out.push(normalizeMediaValue(arr[i]));
  }
  return out;
}

export function hasAnyOptionImages(optionImages?: (string | null)[] | null): boolean {
  return Array.isArray(optionImages) && optionImages.some((img) => Boolean(normalizeMediaValue(img)));
}

export function extractQuestionMediaFields(q: any, optionCount = 4): {
  questionImage: string | null;
  optionImages: (string | null)[];
  explanationImage: string | null;
} {
  if (!q || typeof q !== "object") {
    return {
      questionImage: null,
      optionImages: Array.from({ length: optionCount }, () => null),
      explanationImage: null,
    };
  }
  const qImg = normalizeMediaValue(
    q.questionImage ?? q.question_image ?? q.questionSvg ?? q.question_svg ?? null
  );
  const optImgs = normalizeOptionImages(
    q.optionImages ?? q.option_images ?? q.optionSvgs ?? q.option_svgs ?? null,
    optionCount
  );
  const expImg = normalizeMediaValue(
    q.explanationImage ?? q.explanation_image ?? q.explanationSvg ?? q.explanation_svg ?? null
  );
  return {
    questionImage: qImg,
    optionImages: optImgs,
    explanationImage: expImg,
  };
}

export interface SafeMediaSource {
  kind: "svg" | "image";
  src: string;
  byteSize: number;
}

/**
 * Converts either an inline <svg> string or a safe URL into an <img>-compatible src.
 * Loading SVG inside <img> guarantees complete script/XSS isolation and zero DOM ID collisions.
 */
export function toSafeMediaSource(raw?: string | null): SafeMediaSource | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (isSvgString(trimmed)) {
    const clean = sanitizeSvgMarkup(trimmed);
    if (!clean) return null;
    return {
      kind: "svg",
      src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clean)}`,
      byteSize: clean.length,
    };
  }

  if (isSafeMediaUrl(trimmed)) {
    return {
      kind: trimmed.startsWith("data:image/svg+xml") ? "svg" : "image",
      src: trimmed,
      byteSize: trimmed.length,
    };
  }

  return null;
}

/**
 * Compresses raster images on the client via canvas so uploaded files stay lightweight.
 */
async function compressRasterImage(file: File, maxDim = 900): Promise<{ blob: Blob; ext: string; mime: string }> {
  if (typeof document === "undefined" || typeof createImageBitmap === "undefined") {
    return { blob: file, ext: file.name.split(".").pop() || "png", mime: file.type || "image/png" };
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const targetW = Math.max(1, Math.round(bitmap.width * scale));
  const targetH = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return { blob: file, ext: "png", mime: file.type || "image/png" };
  }
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(bitmap, 0, 0, targetW, targetH);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/webp", 0.78)
  );
  if (blob && blob.size > 0) {
    return { blob, ext: "webp", mime: "image/webp" };
  }
  return { blob: file, ext: "png", mime: file.type || "image/png" };
}

/**
 * Processes an uploaded SVG or raster image:
 * - Compact SVGs (<= 32KB) are sanitized and stored inline as ultra-lightweight vector markup.
 * - Larger SVGs or compressed raster images are uploaded to Supabase Storage bucket `mcq-images`.
 */
export async function processAndUploadQuestionMedia(
  file: File,
  folder: "questions" | "options" | "explanations" = "questions"
): Promise<{ value: string; mode: "inline-svg" | "storage-url"; bytes: number }> {
  const isSvg =
    file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");

  if (isSvg) {
    const rawText = await file.text();
    const cleanSvg = sanitizeSvgMarkup(rawText);
    if (!cleanSvg) {
      throw new Error("ভ্যালিড SVG ভেক্টর ফাইল পাওয়া যায়নি।");
    }
    if (cleanSvg.length <= 32768) {
      return { value: cleanSvg, mode: "inline-svg", bytes: cleanSvg.length };
    }
    const supabase = getSupabase();
    const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.svg`;
    const svgBlob = new Blob([cleanSvg], { type: "image/svg+xml" });
    const { error } = await supabase.storage
      .from("mcq-images")
      .upload(filePath, svgBlob, { contentType: "image/svg+xml", upsert: false });
    if (error) {
      if (cleanSvg.length <= 65536) {
        return { value: cleanSvg, mode: "inline-svg", bytes: cleanSvg.length };
      }
      throw new Error(
        `SVG ফাইলটি 32KB এর বড় এবং 'mcq-images' বাকেট পাওয়া যায়নি: ${error.message}`
      );
    }
    const { data: pub } = supabase.storage.from("mcq-images").getPublicUrl(filePath);
    return { value: pub.publicUrl, mode: "storage-url", bytes: cleanSvg.length };
  }

  const { blob, ext, mime } = await compressRasterImage(file);
  if (blob.size > 400 * 1024) {
    throw new Error("ইমেজ সাইজ অনেক বেশি (৪০০KB এর মধ্যে বা SVG ভেক্টর ব্যবহার করুন)।");
  }

  const supabase = getSupabase();
  const filePath = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage
    .from("mcq-images")
    .upload(filePath, blob, { contentType: mime, upsert: false });

  if (error) {
    throw new Error(
      `Supabase Storage ('mcq-images') আপলোড ব্যর্থ: ${error.message}। অনুগ্রহ করে Supabase SQL রান করুন অথবা ছোট SVG ভেক্টর ব্যবহার করুন।`
    );
  }

  const { data: pub } = supabase.storage.from("mcq-images").getPublicUrl(filePath);
  return { value: pub.publicUrl, mode: "storage-url", bytes: blob.size };
}
