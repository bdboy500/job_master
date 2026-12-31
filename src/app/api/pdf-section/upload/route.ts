import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase, verifyAdminRequest } from "@/src/lib/admin_server_auth";
import {
  PDF_STORAGE_BUCKET,
  PdfSectionItem,
  normalizeSubjectId,
  sanitizeStorageFileName,
} from "@/src/lib/pdf_section";
import { loadAllPdfItemsServer, savePdfItemsEverywhere } from "../route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB
const MAX_COVER_BYTES = 5 * 1024 * 1024; // 5 MB

function isPdfMagicBytes(buf: Buffer): boolean {
  if (buf.length < 5) return false;
  // Allow optional UTF-8 BOM or leading whitespace before %PDF-
  const header = buf.subarray(0, 64).toString("latin1");
  return header.includes("%PDF-");
}

function detectImageExtension(buf: Buffer): { ext: string; mime: string } | null {
  if (buf.length < 12) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { ext: ".png", mime: "image/png" };
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { ext: ".jpg", mime: "image/jpeg" };
  }
  // WEBP (RIFF....WEBP)
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: ".webp", mime: "image/webp" };
  }
  return null;
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req, ["admin", "supervisor"]);
  if (!auth.authorized) {
    return NextResponse.json(
      { error: "অনুমোদিত নয়। অ্যাডমিন হিসেবে লগইন ও ভেরিফাই করুন।" },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const pdfFile = formData.get("file");
    const coverFile = formData.get("coverFile");

    if (!(pdfFile instanceof File) || pdfFile.size <= 0) {
      return NextResponse.json(
        { error: "একটি সঠিক PDF ফাইল নির্বাচন করুন।" },
        { status: 400 }
      );
    }

    if (pdfFile.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: "PDF ফাইল সর্বোচ্চ ৫০ মেগাবাইট (MB) হতে পারবে।" },
        { status: 400 }
      );
    }

    const pdfArrayBuf = await pdfFile.arrayBuffer();
    const pdfBuffer = Buffer.from(pdfArrayBuf);
    if (!isPdfMagicBytes(pdfBuffer)) {
      return NextResponse.json(
        { error: "নির্বাচিত ফাইলটি বৈধ PDF নয়।" },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const id =
      String(formData.get("id") || "").trim() ||
      `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const safePdfName = sanitizeStorageFileName(pdfFile.name || `${id}.pdf`, ".pdf");
    const storagePath = `pdfs/${id}-${safePdfName}`;

    const supabase = getServerSupabase();

    // Upload PDF binary to Supabase Storage
    const { error: uploadErr } = await supabase.storage
      .from(PDF_STORAGE_BUCKET)
      .upload(storagePath, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true,
        cacheControl: "3600",
      });

    if (uploadErr) {
      const msg = String(uploadErr.message || "");
      const needsSql =
        msg.toLowerCase().includes("bucket") ||
        msg.toLowerCase().includes("not found") ||
        msg.toLowerCase().includes("row-level security") ||
        msg.toLowerCase().includes("policy");

      return NextResponse.json(
        {
          error: needsSql
            ? `Supabase Storage ('${PDF_STORAGE_BUCKET}') এখনো প্রস্তুত নয়। Admin Panel থেকে Supabase SQL কোডটি কপি করে Supabase SQL Editor-এ একবার রান করুন। (${msg})`
            : `Supabase Storage আপলোড ব্যর্থ হয়েছে: ${msg}`,
        },
        { status: needsSql ? 503 : 500 }
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(PDF_STORAGE_BUCKET)
      .getPublicUrl(storagePath);
    const pdfUrl = publicUrlData?.publicUrl || "";

    if (!pdfUrl) {
      return NextResponse.json(
        { error: "Supabase Storage থেকে PDF URL তৈরি করা যায়নি।" },
        { status: 500 }
      );
    }

    // Optional Cover Image upload
    let coverImageUrl = String(formData.get("coverImageUrl") || "").trim() || undefined;
    let coverStoragePath: string | undefined;

    if (coverFile instanceof File && coverFile.size > 0) {
      if (coverFile.size > MAX_COVER_BYTES) {
        return NextResponse.json(
          { error: "কভার ইমেজ সর্বোচ্চ ৫ মেগাবাইট হতে পারবে।" },
          { status: 400 }
        );
      }
      const coverBuf = Buffer.from(await coverFile.arrayBuffer());
      const imgType = detectImageExtension(coverBuf);
      if (!imgType) {
        return NextResponse.json(
          { error: "কভার ইমেজ অবশ্যই JPG, PNG অথবা WEBP ফরম্যাটের হতে হবে।" },
          { status: 400 }
        );
      }
      const pathCover = `covers/${id}-cover${imgType.ext}`;
      const { error: coverUpErr } = await supabase.storage
        .from(PDF_STORAGE_BUCKET)
        .upload(pathCover, coverBuf, {
          contentType: imgType.mime,
          upsert: true,
          cacheControl: "3600",
        });

      if (!coverUpErr) {
        const { data: coverUrlData } = supabase.storage
          .from(PDF_STORAGE_BUCKET)
          .getPublicUrl(pathCover);
        if (coverUrlData?.publicUrl) {
          coverImageUrl = coverUrlData.publicUrl;
          coverStoragePath = pathCover;
        }
      }
    }

    const existing = (await loadAllPdfItemsServer()).items;
    const shortTitle =
      String(formData.get("shortTitle") || "").trim() ||
      safePdfName.replace(/\.pdf$/i, "");
    const lectureNumber =
      String(formData.get("lectureNumber") || "পিডিএফ").trim() || "পিডিএফ";
    const title =
      String(formData.get("title") || "").trim() || `${lectureNumber}: ${shortTitle}`;
    const pageCountRaw = Number(formData.get("pageCount") || 0);
    const serialRaw = Number(formData.get("serial") || existing.length + 1);

    const item: PdfSectionItem = {
      id,
      subjectId: normalizeSubjectId(String(formData.get("subjectId") || "bangla-language")),
      lectureNumber,
      shortTitle,
      title,
      description: String(formData.get("description") || "").trim(),
      pdfUrl,
      storagePath,
      ...(coverImageUrl ? { coverImageUrl } : {}),
      ...(coverStoragePath ? { coverStoragePath } : {}),
      fileName: String(formData.get("fileName") || safePdfName).trim(),
      fileSizeBytes: pdfBuffer.length,
      ...(Number.isFinite(pageCountRaw) && pageCountRaw > 0
        ? { pageCount: Math.floor(pageCountRaw) }
        : {}),
      tag: String(formData.get("tag") || "নতুন").trim() || "নতুন",
      active: formData.get("active") !== "false",
      serial: Number.isFinite(serialRaw) && serialRaw > 0 ? Math.floor(serialRaw) : existing.length + 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const merged = [item, ...existing.filter((i) => i.id !== item.id)];
    const saved = await savePdfItemsEverywhere(merged, item);

    return NextResponse.json({
      success: true,
      item,
      items: saved.items,
      savedToTable: saved.savedToTable,
    });
  } catch {
    return NextResponse.json(
      { error: "PDF ফাইল আপলোড করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
