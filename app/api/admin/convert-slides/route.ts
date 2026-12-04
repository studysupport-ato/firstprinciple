import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminSession";
import { createSupabaseAdminClient } from "@/lib/supabase/client";

// Untyped handle, as elsewhere: the generated types lag behind the newer course_materials columns.
type Db = { from: (table: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
const db = () => createSupabaseAdminClient() as unknown as Db;
import { swapEntryToPdf, type PdfSwapResult } from "@/lib/courseReps/pdfCopies";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Admin only, run once: swaps existing PowerPoint/Word materials for PDF copies.
 * Open /api/admin/convert-slides while signed in to the admin panel. It works for about four
 * minutes per visit; if "remaining" is above 0, open it again to carry on. PDFs are skipped quickly,
 * and files the site didn't upload itself (which drive.file can't reach) are counted as "failed".
 */
export async function GET(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Sign in to the admin panel first." }, { status: 401 });
  }
  // ?after=<id> resumes where the last visit stopped.
  const resumeAfter = new URL(request.url).searchParams.get("after") ?? "";
  const { data, error } = await db()
    .from("course_materials")
    .select("id, url")
    .eq("entry_type", "material")
    .eq("status", "published")
    .like("url", "%drive.google.com/file/d/%")
    .gt("id", resumeAfter)
    .order("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const stopAt = Date.now() + 240_000;
  const counts: Record<PdfSwapResult, number> = { converted: 0, "already-pdf": 0, changed: 0, failed: 0 };
  let last = resumeAfter;
  let done = 0;
  for (const entry of (data ?? []) as Array<{ id: string; url: string | null }>) {
    if (Date.now() > stopAt) break;
    counts[await swapEntryToPdf(entry)] += 1;
    last = entry.id;
    done += 1;
  }
  const remaining = (data?.length ?? 0) - done;
  return NextResponse.json({
    ...counts,
    remaining,
    next: remaining > 0 ? `/api/admin/convert-slides?after=${encodeURIComponent(last)}` : null,
  });
}
