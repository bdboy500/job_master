import { NextRequest, NextResponse } from "next/server";
import { getSupabase } from "@/src/lib/supabase";
import {
  DEFAULT_JOB_CIRCULAR_CATEGORIES,
  DEFAULT_JOB_CIRCULAR_POSTS,
  JobCircularPost,
  normalizeCircularCategories,
  normalizeCircularPosts,
  pruneExpiredCircularPosts,
} from "@/src/lib/job_circulars";
import {
  CIRCULAR_PROJECT_DATA_FILE,
  CIRCULAR_TMP_CACHE_FILE,
  JobCircularsBundle,
  getMemoryCircularsCache,
  loadCircularsFromDiskFile,
  loadCircularsFromKvStore,
  saveCircularsToDiskFile,
  saveCircularsToKvStore,
  setMemoryCircularsCache,
} from "@/src/lib/job_circulars_store";

export const dynamic = "force-dynamic";

async function syncPostsToDedicatedSupabaseTable(posts: JobCircularPost[]) {
  try {
    const supabase = getSupabase();
    if (!supabase) return;

    const { data: existingRows, error: checkErr } = await supabase
      .from("job_circulars")
      .select("id");

    // Silently skip if user hasn't created the dedicated job_circulars table yet (app_config still holds everything!)
    if (checkErr) return;

    const keepIds = new Set(posts.map((p) => p.id));
    const toDeleteIds = (existingRows || [])
      .map((r: any) => String(r.id))
      .filter((id) => !keepIds.has(id));

    if (toDeleteIds.length > 0) {
      await supabase.from("job_circulars").delete().in("id", toDeleteIds);
    }

    if (posts.length > 0) {
      const rows = posts.map((p) => ({
        id: p.id,
        category_id:
          p.categoryIds && p.categoryIds.length > 0 ? p.categoryIds.join(",") : p.categoryId,
        title: p.title,
        organization: p.organization || "",
        vacancies: p.vacancies || "",
        deadline: p.deadline || "",
        file_type: p.fileType || "pdf",
        file_url: p.fileUrl || "",
        apply_url: p.applyUrl || "",
        description: p.description || "",
        views: p.views ?? 0,
        active: p.active !== false,
        published_at: p.publishedAt || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }));
      await supabase.from("job_circulars").upsert(rows, { onConflict: "id" });
    }
  } catch (e) {
    // Fallback gracefully to app_config
  }
}

async function persistCleanedBundleAcrossServer(
  bundle: JobCircularsBundle,
  options: { syncSupabase?: boolean; expiredIds?: string[] } = {}
) {
  setMemoryCircularsCache(bundle);
  saveCircularsToDiskFile(CIRCULAR_TMP_CACHE_FILE, bundle);
  saveCircularsToDiskFile(CIRCULAR_PROJECT_DATA_FILE, bundle);
  await saveCircularsToKvStore(bundle);

  if (options.syncSupabase) {
    try {
      const supabase = getSupabase();
      if (supabase) {
        await supabase.from("app_config").upsert(
          {
            key: "job_circular_posts",
            value: bundle.posts,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "key" }
        );

        if (options.expiredIds && options.expiredIds.length > 0) {
          await supabase.from("job_circulars").delete().in("id", options.expiredIds);
        }
        await syncPostsToDedicatedSupabaseTable(bundle.posts);
      }
    } catch (sbErr) {
      console.warn("Supabase auto-delete expired circulars note:", sbErr);
    }
  }
}

export async function GET(req: NextRequest) {
  try {
    const categoriesOnly = req.nextUrl.searchParams.get("categoriesOnly") === "1";

    // Lightweight categories-only mode for initial Home render (never queries or transfers circular posts)
    if (categoriesOnly) {
      const memCats = getMemoryCircularsCache();
      if (memCats && memCats.categories.length > 0) {
        return NextResponse.json({ categories: memCats.categories, source: "memory_categories_only" });
      }

      try {
        const supabase = getSupabase();
        if (supabase) {
          const { data: catRow } = await supabase
            .from("app_config")
            .select("value")
            .eq("key", "job_circular_categories")
            .maybeSingle();
          if (catRow && Array.isArray(catRow.value) && catRow.value.length > 0) {
            return NextResponse.json({
              categories: normalizeCircularCategories(catRow.value),
              source: "supabase_categories_only",
            });
          }
        }
      } catch (sbErr) {
        console.warn("Supabase categories-only query note:", sbErr);
      }

      const diskCats =
        loadCircularsFromDiskFile(CIRCULAR_TMP_CACHE_FILE) ||
        loadCircularsFromDiskFile(CIRCULAR_PROJECT_DATA_FILE);
      if (diskCats && diskCats.categories.length > 0) {
        return NextResponse.json({ categories: diskCats.categories, source: "disk_categories_only" });
      }

      const kvCats = await loadCircularsFromKvStore();
      if (kvCats && kvCats.categories.length > 0) {
        return NextResponse.json({ categories: kvCats.categories, source: "kv_categories_only" });
      }

      return NextResponse.json({
        categories: DEFAULT_JOB_CIRCULAR_CATEGORIES,
        source: "default_categories_only",
      });
    }

    const limitParam = req.nextUrl.searchParams.get("limit");
    const offsetParam = req.nextUrl.searchParams.get("offset");
    const postsOnly = req.nextUrl.searchParams.get("postsOnly") === "1";

    // Paginated mode for minimal Supabase egress (e.g., Admin Panel 10/20/30/50 + load more 5)
    if (limitParam !== null) {
      const parsedLimit = Number(limitParam);
      const parsedOffset = Number(offsetParam ?? "0");
      const limit = Number.isFinite(parsedLimit)
        ? Math.min(100, Math.max(1, Math.floor(parsedLimit)))
        : 10;
      const offset = Number.isFinite(parsedOffset)
        ? Math.max(0, Math.floor(parsedOffset))
        : 0;

      const buildCategoryCounts = (rows: Array<{ category_id?: string; categoryId?: string; categoryIds?: string[] }>) => {
        const counts: Record<string, number> = {};
        for (const r of rows) {
          const ids = new Set<string>();
          if (Array.isArray(r.categoryIds)) {
            r.categoryIds.forEach((id) => {
              const clean = String(id || "").trim();
              if (clean) ids.add(clean);
            });
          }
          const rawCat = String(r.category_id ?? r.categoryId ?? "");
          rawCat
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
            .forEach((id) => ids.add(id));
          ids.forEach((id) => {
            counts[id] = (counts[id] || 0) + 1;
          });
        }
        return counts;
      };

      // 1. Primary: Dedicated job_circulars table with PostgreSQL range()
      try {
        const supabase = getSupabase();
        if (supabase) {
          const pagePromise = supabase
            .from("job_circulars")
            .select("*", { count: "exact" })
            .order("published_at", { ascending: false })
            .range(offset, offset + limit - 1);

          const catsPromise = postsOnly
            ? Promise.resolve({ data: null as any })
            : supabase
                .from("app_config")
                .select("value")
                .eq("key", "job_circular_categories")
                .maybeSingle();

          const catIdsPromise = postsOnly
            ? Promise.resolve({ data: null as any, error: null })
            : supabase.from("job_circulars").select("category_id");

          const [{ data: pageRows, error: pageErr, count }, { data: catRow }, { data: catIdRows, error: catIdErr }] =
            await Promise.all([pagePromise, catsPromise, catIdsPromise]);

          if (!pageErr && Array.isArray(pageRows)) {
            const safeRows = pageRows as any[];
            const total = typeof count === "number" ? count : offset + safeRows.length;
            const posts = pruneExpiredCircularPosts(normalizeCircularPosts(safeRows)).keptPosts;
            const categories =
              !postsOnly && catRow && Array.isArray(catRow.value) && catRow.value.length > 0
                ? normalizeCircularCategories(catRow.value)
                : !postsOnly
                ? getMemoryCircularsCache()?.categories || DEFAULT_JOB_CIRCULAR_CATEGORIES
                : undefined;
            const categoryCounts =
              !postsOnly && !catIdErr && Array.isArray(catIdRows)
                ? buildCategoryCounts(catIdRows)
                : undefined;

            return NextResponse.json({
              ...(categories ? { categories } : {}),
              ...(categoryCounts ? { categoryCounts } : {}),
              posts,
              total,
              offset,
              limit,
              hasMore: offset + safeRows.length < total,
              source: "supabase_job_circulars_paginated",
            });
          }
        }
      } catch (sbErr) {
        console.warn("Supabase paginated job circulars query note:", sbErr);
      }

      // 2. Fallback: app_config / KV / disk / memory (slice before returning to reduce transfer)
      try {
        const supabase = getSupabase();
        if (supabase) {
          const [{ data: catRow }, { data: postRow }] = await Promise.all([
            postsOnly
              ? Promise.resolve({ data: null as any })
              : supabase
                  .from("app_config")
                  .select("value")
                  .eq("key", "job_circular_categories")
                  .maybeSingle(),
            supabase
              .from("app_config")
              .select("value")
              .eq("key", "job_circular_posts")
              .maybeSingle(),
          ]);

          if (postRow && Array.isArray(postRow.value)) {
            const allPosts = pruneExpiredCircularPosts(normalizeCircularPosts(postRow.value)).keptPosts;
            const total = allPosts.length;
            const sliced = allPosts.slice(offset, offset + limit);
            const categories =
              !postsOnly && catRow && Array.isArray(catRow.value) && catRow.value.length > 0
                ? normalizeCircularCategories(catRow.value)
                : !postsOnly
                ? DEFAULT_JOB_CIRCULAR_CATEGORIES
                : undefined;
            return NextResponse.json({
              ...(categories ? { categories } : {}),
              ...(!postsOnly ? { categoryCounts: buildCategoryCounts(allPosts) } : {}),
              posts: sliced,
              total,
              offset,
              limit,
              hasMore: offset + sliced.length < total,
              source: "supabase_app_config_paginated",
            });
          }
        }
      } catch {}

      const fallbackBundle =
        getMemoryCircularsCache() ||
        loadCircularsFromDiskFile(CIRCULAR_TMP_CACHE_FILE) ||
        loadCircularsFromDiskFile(CIRCULAR_PROJECT_DATA_FILE) ||
        (await loadCircularsFromKvStore()) || {
          categories: DEFAULT_JOB_CIRCULAR_CATEGORIES,
          posts: DEFAULT_JOB_CIRCULAR_POSTS,
        };
      const allPosts = pruneExpiredCircularPosts(normalizeCircularPosts(fallbackBundle.posts || [])).keptPosts;
      const total = allPosts.length;
      const sliced = allPosts.slice(offset, offset + limit);
      return NextResponse.json({
        ...(!postsOnly
          ? {
              categories:
                fallbackBundle.categories.length > 0
                  ? fallbackBundle.categories
                  : DEFAULT_JOB_CIRCULAR_CATEGORIES,
              categoryCounts: buildCategoryCounts(allPosts),
            }
          : {}),
        posts: sliced,
        total,
        offset,
        limit,
        hasMore: offset + sliced.length < total,
        source: "fallback_paginated",
      });
    }

    // 1. Primary: Supabase (dedicated job_circulars table + app_config)
    try {
      const supabase = getSupabase();
      if (supabase) {
        const [{ data: catRow }, { data: postRow }, { data: tableRows, error: tableErr }] =
          await Promise.all([
            supabase.from("app_config").select("value").eq("key", "job_circular_categories").maybeSingle(),
            supabase.from("app_config").select("value").eq("key", "job_circular_posts").maybeSingle(),
            supabase.from("job_circulars").select("*").order("published_at", { ascending: false }),
          ]);

        const hasCats = catRow && Array.isArray(catRow.value) && catRow.value.length > 0;
        const hasTablePosts = !tableErr && Array.isArray(tableRows) && tableRows.length > 0;
        const hasConfigPosts = postRow && Array.isArray(postRow.value);

        if (hasCats || hasTablePosts || hasConfigPosts) {
          const resolvedPosts = hasTablePosts
            ? normalizeCircularPosts(tableRows)
            : hasConfigPosts
            ? normalizeCircularPosts(postRow.value)
            : DEFAULT_JOB_CIRCULAR_POSTS;

          const { keptPosts, expiredPosts } = pruneExpiredCircularPosts(resolvedPosts);

          const bundle: JobCircularsBundle = {
            categories: hasCats
              ? normalizeCircularCategories(catRow.value)
              : DEFAULT_JOB_CIRCULAR_CATEGORIES,
            posts: keptPosts,
          };

          if (expiredPosts.length > 0) {
            await persistCleanedBundleAcrossServer(bundle, {
              syncSupabase: true,
              expiredIds: expiredPosts.map((p) => p.id),
            });
          } else {
            setMemoryCircularsCache(bundle);
            saveCircularsToDiskFile(CIRCULAR_TMP_CACHE_FILE, bundle);
            saveCircularsToDiskFile(CIRCULAR_PROJECT_DATA_FILE, bundle);
          }

          return NextResponse.json({
            ...bundle,
            source: hasTablePosts ? "supabase_job_circulars" : "supabase_app_config",
          });
        }
      }
    } catch (sbErr) {
      console.warn("Supabase job circulars query note:", sbErr);
    }

    // 2. Cloud KV Store
    const kvCached = await loadCircularsFromKvStore();
    if (kvCached && kvCached.categories.length > 0) {
      const { keptPosts, expiredPosts } = pruneExpiredCircularPosts(kvCached.posts || []);
      const cleanKv: JobCircularsBundle = { ...kvCached, posts: keptPosts };
      if (expiredPosts.length > 0) {
        await persistCleanedBundleAcrossServer(cleanKv);
      } else {
        setMemoryCircularsCache(cleanKv);
        saveCircularsToDiskFile(CIRCULAR_TMP_CACHE_FILE, cleanKv);
      }
      return NextResponse.json({ ...cleanKv, source: "kv" });
    }

    // 3. Local Disk Cache
    const diskCached =
      loadCircularsFromDiskFile(CIRCULAR_TMP_CACHE_FILE) ||
      loadCircularsFromDiskFile(CIRCULAR_PROJECT_DATA_FILE);
    if (diskCached && diskCached.categories.length > 0) {
      const { keptPosts, expiredPosts } = pruneExpiredCircularPosts(diskCached.posts || []);
      const cleanDisk: JobCircularsBundle = { ...diskCached, posts: keptPosts };
      if (expiredPosts.length > 0) {
        setMemoryCircularsCache(cleanDisk);
        saveCircularsToDiskFile(CIRCULAR_TMP_CACHE_FILE, cleanDisk);
        saveCircularsToDiskFile(CIRCULAR_PROJECT_DATA_FILE, cleanDisk);
      } else {
        setMemoryCircularsCache(cleanDisk);
      }
      return NextResponse.json({ ...cleanDisk, source: "disk" });
    }

    // 4. Memory Cache
    const memCached = getMemoryCircularsCache();
    if (memCached && memCached.categories.length > 0) {
      const { keptPosts, expiredPosts } = pruneExpiredCircularPosts(memCached.posts || []);
      const cleanMem: JobCircularsBundle = { ...memCached, posts: keptPosts };
      if (expiredPosts.length > 0) {
        setMemoryCircularsCache(cleanMem);
      }
      return NextResponse.json({ ...cleanMem, source: "memory" });
    }

    // 5. Default Fallback
    return NextResponse.json({
      categories: DEFAULT_JOB_CIRCULAR_CATEGORIES,
      posts: DEFAULT_JOB_CIRCULAR_POSTS,
      source: "default",
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to fetch job circulars" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = typeof body?.action === "string" ? body.action : "";

    // Safe single-item mutations for paginated Admin Panel (prevents overwriting un-loaded rows)
    if (action === "upsert_post" || action === "toggle_post" || action === "delete_post") {
      const supabase = getSupabase();
      const nowIso = new Date().toISOString();

      const loadExistingFullPosts = async (): Promise<JobCircularPost[]> => {
        if (supabase) {
          try {
            const { data: postRow } = await supabase
              .from("app_config")
              .select("value")
              .eq("key", "job_circular_posts")
              .maybeSingle();
            if (postRow && Array.isArray(postRow.value)) {
              return normalizeCircularPosts(postRow.value);
            }
          } catch {}
          try {
            const { data: tableRows, error: tableErr } = await supabase
              .from("job_circulars")
              .select("*")
              .order("published_at", { ascending: false });
            if (!tableErr && Array.isArray(tableRows)) {
              return normalizeCircularPosts(tableRows);
            }
          } catch {}
        }
        const cached =
          getMemoryCircularsCache() ||
          loadCircularsFromDiskFile(CIRCULAR_TMP_CACHE_FILE) ||
          loadCircularsFromDiskFile(CIRCULAR_PROJECT_DATA_FILE) ||
          (await loadCircularsFromKvStore());
        return normalizeCircularPosts(cached?.posts || []);
      };

      const loadExistingCategories = () => {
        return (
          getMemoryCircularsCache()?.categories ||
          loadCircularsFromDiskFile(CIRCULAR_TMP_CACHE_FILE)?.categories ||
          loadCircularsFromDiskFile(CIRCULAR_PROJECT_DATA_FILE)?.categories ||
          DEFAULT_JOB_CIRCULAR_CATEGORIES
        );
      };

      const persistFullPostsMeta = async (nextPosts: JobCircularPost[]) => {
        const cleanPosts = pruneExpiredCircularPosts(normalizeCircularPosts(nextPosts)).keptPosts;
        const bundle: JobCircularsBundle = {
          categories: loadExistingCategories(),
          posts: cleanPosts,
        };
        setMemoryCircularsCache(bundle);
        saveCircularsToDiskFile(CIRCULAR_TMP_CACHE_FILE, bundle);
        saveCircularsToDiskFile(CIRCULAR_PROJECT_DATA_FILE, bundle);
        await saveCircularsToKvStore(bundle);
        if (supabase) {
          try {
            await supabase.from("app_config").upsert(
              {
                key: "job_circular_posts",
                value: cleanPosts,
                updated_at: nowIso,
              },
              { onConflict: "key" }
            );
          } catch {}
        }
        return cleanPosts;
      };

      if (action === "upsert_post") {
        const rawPost = body?.post;
        if (!rawPost || typeof rawPost !== "object" || !String(rawPost.title || "").trim()) {
          return NextResponse.json({ error: "Invalid post payload" }, { status: 400 });
        }
        const normalizedPost = normalizeCircularPosts([rawPost])[0];
        if (!normalizedPost) {
          return NextResponse.json({ error: "Failed to normalize post" }, { status: 400 });
        }

        if (supabase) {
          try {
            await supabase.from("job_circulars").upsert(
              {
                id: normalizedPost.id,
                category_id:
                  normalizedPost.categoryIds && normalizedPost.categoryIds.length > 0
                    ? normalizedPost.categoryIds.join(",")
                    : normalizedPost.categoryId,
                title: normalizedPost.title,
                organization: normalizedPost.organization || "",
                vacancies: normalizedPost.vacancies || "",
                deadline: normalizedPost.deadline || "",
                file_type: normalizedPost.fileType || "pdf",
                file_url: normalizedPost.fileUrl || "",
                apply_url: normalizedPost.applyUrl || "",
                description: normalizedPost.description || "",
                views: normalizedPost.views ?? 0,
                active: normalizedPost.active !== false,
                published_at: normalizedPost.publishedAt || nowIso,
                updated_at: nowIso,
              },
              { onConflict: "id" }
            );
          } catch {}
        }

        const existing = await loadExistingFullPosts();
        const existsIdx = existing.findIndex((p) => p.id === normalizedPost.id);
        const merged =
          existsIdx >= 0
            ? existing.map((p) => (p.id === normalizedPost.id ? normalizedPost : p))
            : [normalizedPost, ...existing];
        const cleanPosts = await persistFullPostsMeta(merged);

        return NextResponse.json({
          success: true,
          post: normalizedPost,
          total: cleanPosts.length,
        });
      }

      if (action === "toggle_post") {
        const id = String(body?.id || "").trim();
        const active = Boolean(body?.active);
        if (!id) {
          return NextResponse.json({ error: "Post id required" }, { status: 400 });
        }

        if (supabase) {
          try {
            await supabase
              .from("job_circulars")
              .update({ active, updated_at: nowIso })
              .eq("id", id);
          } catch {}
        }

        const existing = await loadExistingFullPosts();
        const merged = existing.map((p) => (p.id === id ? { ...p, active } : p));
        const cleanPosts = await persistFullPostsMeta(merged);

        return NextResponse.json({
          success: true,
          id,
          active,
          total: cleanPosts.length,
        });
      }

      if (action === "delete_post") {
        const id = String(body?.id || "").trim();
        if (!id) {
          return NextResponse.json({ error: "Post id required" }, { status: 400 });
        }

        if (supabase) {
          try {
            await supabase.from("job_circulars").delete().eq("id", id);
          } catch {}
        }

        const existing = await loadExistingFullPosts();
        const merged = existing.filter((p) => p.id !== id);
        const cleanPosts = await persistFullPostsMeta(merged);

        return NextResponse.json({
          success: true,
          id,
          total: cleanPosts.length,
        });
      }
    }

    // Load current bundle so partial updates (categories-only or posts-only) keep the other intact
    const currentFallback =
      getMemoryCircularsCache() ||
      loadCircularsFromDiskFile(CIRCULAR_TMP_CACHE_FILE) ||
      loadCircularsFromDiskFile(CIRCULAR_PROJECT_DATA_FILE) || {
        categories: DEFAULT_JOB_CIRCULAR_CATEGORIES,
        posts: DEFAULT_JOB_CIRCULAR_POSTS,
      };

    const nextCategories = Array.isArray(body?.categories)
      ? normalizeCircularCategories(body.categories)
      : currentFallback.categories;

    const rawPosts = Array.isArray(body?.posts)
      ? normalizeCircularPosts(body.posts)
      : currentFallback.posts;
    const nextPosts = pruneExpiredCircularPosts(rawPosts).keptPosts;

    const bundle: JobCircularsBundle = {
      categories: nextCategories,
      posts: nextPosts,
    };

    setMemoryCircularsCache(bundle);
    saveCircularsToDiskFile(CIRCULAR_TMP_CACHE_FILE, bundle);
    saveCircularsToDiskFile(CIRCULAR_PROJECT_DATA_FILE, bundle);
    await saveCircularsToKvStore(bundle);

    try {
      const supabase = getSupabase();
      if (supabase) {
        const upserts: any[] = [];
        if (Array.isArray(body?.categories)) {
          upserts.push({
            key: "job_circular_categories",
            value: nextCategories,
            updated_at: new Date().toISOString(),
          });
        }
        if (Array.isArray(body?.posts)) {
          upserts.push({
            key: "job_circular_posts",
            value: nextPosts,
            updated_at: new Date().toISOString(),
          });
        }
        if (upserts.length > 0) {
          await supabase.from("app_config").upsert(upserts, { onConflict: "key" });
        }

        if (Array.isArray(body?.posts)) {
          await syncPostsToDedicatedSupabaseTable(nextPosts);
        }
      }
    } catch (sbErr) {
      console.warn("Supabase job circulars POST note:", sbErr);
    }

    return NextResponse.json({
      success: true,
      categories: nextCategories,
      posts: nextPosts,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to update job circulars" },
      { status: 500 }
    );
  }
}
