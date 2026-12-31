import { NextRequest, NextResponse } from "next/server";
import { getServerSupabase, verifyAdminRequest } from "@/src/lib/admin_server_auth";
import {
  PDF_SECTION_CONFIG_KEY,
  PDF_STORAGE_BUCKET,
  PdfSectionItem,
  isSafeHttpOrAssetUrl,
  normalizePdfSectionItem,
  normalizePdfSectionItems,
  normalizeSubjectId,
} from "@/src/lib/pdf_section";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

let memoryPdfItems: PdfSectionItem[] = [];

function toDbRow(item: PdfSectionItem) {
  return {
    id: item.id,
    subject_id: item.subjectId,
    lecture_number: item.lectureNumber,
    short_title: item.shortTitle,
    title: item.title,
    description: item.description || "",
    pdf_url: item.pdfUrl,
    storage_path: item.storagePath || "",
    cover_image_url: item.coverImageUrl || "",
    cover_storage_path: item.coverStoragePath || "",
    file_name: item.fileName,
    file_size_bytes: item.fileSizeBytes || 0,
    page_count: item.pageCount || 0,
    tag: item.tag || "নতুন",
    active: item.active !== false,
    serial: item.serial || 1,
    created_at: item.createdAt || new Date().toISOString(),
    updated_at: item.updatedAt || new Date().toISOString(),
  };
}

export async function loadAllPdfItemsServer(): Promise<{
  items: PdfSectionItem[];
  tableReady: boolean;
  bucketReady: boolean;
  source: string;
}> {
  const supabase = getServerSupabase();
  let tableReady = false;
  let bucketReady = false;

  try {
    const { data: bucketData, error: bucketErr } = await supabase.storage.getBucket(PDF_STORAGE_BUCKET);
    if (!bucketErr && bucketData) {
      bucketReady = true;
    } else {
      // Anon keys cannot call getBucket; probe list() on the bucket instead
      const { error: listErr } = await supabase.storage.from(PDF_STORAGE_BUCKET).list("", { limit: 1 });
      if (!listErr) {
        bucketReady = true;
      }
    }
  } catch {
    // bucket not ready yet
  }

  try {
    const { data: tableRows, error: tableErr } = await supabase
      .from("pdf_section_items")
      .select("*")
      .order("serial", { ascending: true })
      .order("created_at", { ascending: false });

    if (!tableErr && Array.isArray(tableRows)) {
      tableReady = true;
      const normalized = normalizePdfSectionItems(tableRows);
      memoryPdfItems = normalized;
      return {
        items: normalized,
        tableReady,
        bucketReady,
        source: "supabase_table",
      };
    }
  } catch {
    // Fallback to app_config
  }

  try {
    const { data: cfgRow, error: cfgErr } = await supabase
      .from("app_config")
      .select("value")
      .eq("key", PDF_SECTION_CONFIG_KEY)
      .maybeSingle();

    if (!cfgErr && cfgRow && Array.isArray(cfgRow.value)) {
      const normalized = normalizePdfSectionItems(cfgRow.value);
      memoryPdfItems = normalized;
      return {
        items: normalized,
        tableReady,
        bucketReady,
        source: "supabase_app_config",
      };
    }
  } catch {
    // Fallback to memory
  }

  return {
    items: memoryPdfItems,
    tableReady,
    bucketReady,
    source: "memory",
  };
}

export async function savePdfItemsEverywhere(
  items: PdfSectionItem[],
  upsertedItem?: PdfSectionItem
): Promise<{ savedToTable: boolean; savedToConfig: boolean; items: PdfSectionItem[] }> {
  const sorted = normalizePdfSectionItems(items);
  memoryPdfItems = sorted;

  const supabase = getServerSupabase();
  let savedToTable = false;
  let savedToConfig = false;
  const nowIso = new Date().toISOString();

  if (upsertedItem) {
    try {
      const { error } = await supabase
        .from("pdf_section_items")
        .upsert(toDbRow(upsertedItem), { onConflict: "id" });
      if (!error) savedToTable = true;
    } catch {
      // table may not exist yet
    }
  }

  try {
    const { error } = await supabase.from("app_config").upsert(
      {
        key: PDF_SECTION_CONFIG_KEY,
        value: sorted,
        updated_at: nowIso,
      },
      { onConflict: "key" }
    );
    if (!error) savedToConfig = true;
  } catch {
    // ignore
  }

  return { savedToTable, savedToConfig, items: sorted };
}

export async function GET(req: NextRequest) {
  try {
    const wantsInactive = req.nextUrl.searchParams.get("includeInactive") === "1";
    let includeInactive = false;
    if (wantsInactive) {
      const auth = await verifyAdminRequest(req, ["admin", "supervisor", "editor"]);
      includeInactive = auth.authorized;
    }

    const { items, tableReady, bucketReady, source } = await loadAllPdfItemsServer();
    const filtered = includeInactive ? items : items.filter((item) => item.active !== false);

    return NextResponse.json(
      {
        items: filtered,
        total: filtered.length,
        setupStatus: {
          tableReady,
          bucketReady,
        },
        source,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "PDF তালিকা লোড করতে সমস্যা হয়েছে।", items: [] },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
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
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "ভুল ডেটা পাঠানো হয়েছে।" }, { status: 400 });
    }

    const pdfUrl = String(body.pdfUrl || "").trim();
    if (!pdfUrl || !isSafeHttpOrAssetUrl(pdfUrl)) {
      return NextResponse.json(
        { error: "সঠিক HTTPS PDF লিংক প্রদান করুন।" },
        { status: 400 }
      );
    }

    const rawCover = String(body.coverImageUrl || "").trim();
    if (rawCover && !isSafeHttpOrAssetUrl(rawCover)) {
      return NextResponse.json(
        { error: "কভার ইমেজ লিংকটি সঠিক নয়।" },
        { status: 400 }
      );
    }

    const existing = (await loadAllPdfItemsServer()).items;
    const nowIso = new Date().toISOString();
    const id =
      String(body.id || "").trim() ||
      `pdf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const normalized = normalizePdfSectionItem({
      id,
      subjectId: normalizeSubjectId(body.subjectId),
      lectureNumber: String(body.lectureNumber || "পিডিএফ").trim(),
      shortTitle: String(body.shortTitle || body.title || "নতুন PDF").trim(),
      title: String(body.title || body.shortTitle || "নতুন PDF").trim(),
      description: String(body.description || "").trim(),
      pdfUrl,
      driveUrl: body.driveUrl && isSafeHttpOrAssetUrl(body.driveUrl) ? String(body.driveUrl).trim() : undefined,
      coverImageUrl: rawCover || undefined,
      storagePath: body.storagePath ? String(body.storagePath).trim() : undefined,
      coverStoragePath: body.coverStoragePath ? String(body.coverStoragePath).trim() : undefined,
      fileName: String(body.fileName || `${id}.pdf`).trim(),
      fileSizeBytes: Number(body.fileSizeBytes) || 0,
      pageCount: Number(body.pageCount) || 0,
      tag: String(body.tag || "নতুন").trim(),
      active: body.active !== false,
      serial: Number(body.serial) || existing.length + 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    if (!normalized) {
      return NextResponse.json({ error: "PDF তথ্য সংরক্ষণ করা যায়নি।" }, { status: 400 });
    }

    const existsIdx = existing.findIndex((i) => i.id === normalized.id);
    const merged =
      existsIdx >= 0
        ? existing.map((i) =>
            i.id === normalized.id ? { ...normalized, createdAt: i.createdAt || nowIso } : i
          )
        : [normalized, ...existing];

    const saved = await savePdfItemsEverywhere(merged, normalized);
    return NextResponse.json({
      success: true,
      item: normalized,
      items: saved.items,
    });
  } catch {
    return NextResponse.json(
      { error: "PDF সংরক্ষণ করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminRequest(req, ["admin", "supervisor"]);
  if (!auth.authorized) {
    return NextResponse.json(
      { error: "অনুমোদিত নয়। অ্যাডমিন হিসেবে লগইন ও ভেরিফাই করুন।" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const id = String(body?.id || "").trim();
    if (!id) {
      return NextResponse.json({ error: "PDF ID প্রয়োজন।" }, { status: 400 });
    }

    const existing = (await loadAllPdfItemsServer()).items;
    const target = existing.find((item) => item.id === id);
    if (!target) {
      return NextResponse.json({ error: "PDF আইটেমটি পাওয়া যায়নি।" }, { status: 404 });
    }

    const updated: PdfSectionItem = {
      ...target,
      ...(typeof body.active === "boolean" ? { active: body.active } : {}),
      ...(typeof body.shortTitle === "string" && body.shortTitle.trim()
        ? { shortTitle: body.shortTitle.trim() }
        : {}),
      ...(typeof body.title === "string" && body.title.trim()
        ? { title: body.title.trim() }
        : {}),
      ...(typeof body.lectureNumber === "string" && body.lectureNumber.trim()
        ? { lectureNumber: body.lectureNumber.trim() }
        : {}),
      ...(typeof body.description === "string"
        ? { description: body.description.trim() }
        : {}),
      ...(typeof body.tag === "string" ? { tag: body.tag.trim() || "নতুন" } : {}),
      ...(body.subjectId ? { subjectId: normalizeSubjectId(body.subjectId) } : {}),
      ...(body.pageCount !== undefined ? { pageCount: Math.max(0, Number(body.pageCount) || 0) } : {}),
      ...(body.serial !== undefined ? { serial: Math.max(1, Number(body.serial) || 1) } : {}),
      updatedAt: new Date().toISOString(),
    };

    const merged = existing.map((item) => (item.id === id ? updated : item));
    const saved = await savePdfItemsEverywhere(merged, updated);

    return NextResponse.json({
      success: true,
      item: updated,
      items: saved.items,
    });
  } catch {
    return NextResponse.json(
      { error: "PDF আপডেট করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminRequest(req, ["admin", "supervisor"]);
  if (!auth.authorized) {
    return NextResponse.json(
      { error: "অনুমোদিত নয়। অ্যাডমিন হিসেবে লগইন ও ভেরিফাই করুন।" },
      { status: 401 }
    );
  }

  try {
    let id = String(req.nextUrl.searchParams.get("id") || "").trim();
    if (!id) {
      const body = await req.json().catch(() => null);
      id = String(body?.id || "").trim();
    }

    if (!id) {
      return NextResponse.json({ error: "PDF ID প্রয়োজন।" }, { status: 400 });
    }

    const { items: existing } = await loadAllPdfItemsServer();
    const target = existing.find((item) => item.id === id);
    const supabase = getServerSupabase();

    // 1. Delete physical files from Supabase Storage bucket if present
    const pathsToDelete: string[] = [];
    if (target?.storagePath) pathsToDelete.push(target.storagePath);
    if (target?.coverStoragePath) pathsToDelete.push(target.coverStoragePath);

    // Also try extracting path from Supabase Storage public URL if storagePath wasn't explicitly saved
    if (pathsToDelete.length === 0 && target?.pdfUrl) {
      const marker = `/storage/v1/object/public/${PDF_STORAGE_BUCKET}/`;
      const idx = target.pdfUrl.indexOf(marker);
      if (idx !== -1) {
        pathsToDelete.push(decodeURIComponent(target.pdfUrl.slice(idx + marker.length)));
      }
    }

    let storageDeleted = true;
    if (pathsToDelete.length > 0) {
      try {
        const { error: rmErr } = await supabase.storage
          .from(PDF_STORAGE_BUCKET)
          .remove(pathsToDelete);
        if (rmErr) {
          storageDeleted = false;
        }
      } catch {
        storageDeleted = false;
      }
    }

    // 2. Delete from dedicated table
    try {
      await supabase.from("pdf_section_items").delete().eq("id", id);
    } catch {
      // table may not exist yet
    }

    // 3. Update app_config & cache
    const remaining = existing.filter((item) => item.id !== id);
    await savePdfItemsEverywhere(remaining);

    return NextResponse.json({
      success: true,
      deletedId: id,
      storageDeleted,
      items: remaining,
    });
  } catch {
    return NextResponse.json(
      { error: "PDF ডিলিট করতে সমস্যা হয়েছে।" },
      { status: 500 }
    );
  }
}
