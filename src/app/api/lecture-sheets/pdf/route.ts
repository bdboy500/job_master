import { NextRequest, NextResponse } from "next/server";
import { extractGoogleDriveFileId } from "@/src/lib/lecture_sheets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_HOST_SUFFIXES = [
  "drive.google.com",
  "drive.usercontent.google.com",
  "docs.google.com",
  "googleusercontent.com",
  "supabase.co",
];

function isAllowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return ALLOWED_HOST_SUFFIXES.some(
    (suffix) => lower === suffix || lower.endsWith(`.${suffix}`)
  );
}

function resolveFetchUrl(rawUrl: string): string | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  if (!isAllowedHost(parsed.hostname)) return null;

  const driveId = extractGoogleDriveFileId(rawUrl);
  if (driveId) {
    return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}`;
  }
  return parsed.toString();
}

function sanitizeFileName(name: string): string {
  const cleaned = name.replace(/[\r\n"\\/:*?<>|]/g, "_").trim();
  if (!cleaned) return "lecture-sheet.pdf";
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export async function GET(req: NextRequest) {
  const rawUrl = req.nextUrl.searchParams.get("url") || "";
  const isDownload = req.nextUrl.searchParams.get("download") === "1";
  const requestedName = req.nextUrl.searchParams.get("filename") || "lecture-sheet.pdf";

  const targetUrl = resolveFetchUrl(rawUrl);
  if (!targetUrl) {
    return NextResponse.json(
      { error: "অনুমোদিত নয় এমন বা ভুল PDF লিংক।" },
      { status: 400 }
    );
  }

  try {
    const upstream = await fetch(targetUrl, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; JobMasterPdfProxy/1.0)",
        Accept: "application/pdf,application/octet-stream,*/*",
      },
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: "PDF ফাইলটি লোড করা যায়নি।" },
        { status: upstream.status === 404 ? 404 : 502 }
      );
    }

    // Verify final redirected host stays within allowed domains
    if (upstream.url) {
      try {
        const finalUrl = new URL(upstream.url);
        if (finalUrl.protocol !== "https:" || !isAllowedHost(finalUrl.hostname)) {
          return NextResponse.json(
            { error: "অনুমোদিত নয় এমন রিডাইরেক্ট লিংক।" },
            { status: 400 }
          );
        }
      } catch {
        return NextResponse.json({ error: "ভুল ফাইল লিংক।" }, { status: 400 });
      }
    }

    const contentType = upstream.headers.get("content-type") || "";
    if (contentType.includes("text/html")) {
      return NextResponse.json(
        { error: "লিংকটি সরাসরি PDF নয় বা শেয়ার পারমিশন Public নয়।" },
        { status: 502 }
      );
    }

    const arrayBuffer = await upstream.arrayBuffer();
    const safeFileName = sanitizeFileName(requestedName);
    const asciiFallback = safeFileName.replace(/[^\x20-\x7E]/g, "_") || "lecture-sheet.pdf";

    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Length", String(arrayBuffer.byteLength));
    headers.set("Cache-Control", "public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800");
    headers.set("X-Content-Type-Options", "nosniff");
    if (isDownload) {
      headers.set(
        "Content-Disposition",
        `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(safeFileName)}`
      );
    } else {
      headers.set("Content-Disposition", "inline");
    }

    return new NextResponse(arrayBuffer, { status: 200, headers });
  } catch {
    return NextResponse.json(
      { error: "PDF ফাইলটি আনতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" },
      { status: 502 }
    );
  }
}
