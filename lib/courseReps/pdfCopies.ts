/**
 * PowerPoint and Word uploads are swapped for a PDF copy after upload, so students' phones open
 * them in the fast slide viewer (page by page) instead of Google's slower preview.
 *
 * Runs after the rep's upload has already been saved, so the rep never waits for it. If Google
 * can't convert a file, the material simply keeps pointing at the original.
 */
import { createSupabaseAdminClient } from "@/lib/supabase/client";

// Untyped handle, as elsewhere: the generated types lag behind the newer course_materials columns.
type Db = { from: (table: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
const db = () => createSupabaseAdminClient() as unknown as Db;
import { parseDriveFileId } from "@/lib/site/materialsHub";
import { makePdfCopy, trashUploadedFile } from "./googleDrive";

const fileUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;

export type PdfSwapResult = "converted" | "already-pdf" | "changed" | "failed";

export async function swapMaterialToPdf(materialId: string, fileId: string, currentUrl = fileUrl(fileId)): Promise<PdfSwapResult> {
  let pdf: Awaited<ReturnType<typeof makePdfCopy>>;
  try {
    pdf = await makePdfCopy(fileId);
  } catch (error) {
    console.error("[pdf-copy] could not convert", fileId, error instanceof Error ? error.message : error);
    return "failed";
  }
  if (!pdf) return "already-pdf";
  // Only if the material still points at this file (the rep may have replaced or removed it meanwhile).
  const { data, error } = await db()
    .from("course_materials")
    .update({ url: fileUrl(pdf.id), updated_at: new Date().toISOString() })
    .eq("id", materialId)
    .eq("url", currentUrl)
    .select("id");
  if (error || !data?.length) {
    await trashUploadedFile(pdf.id);
    return "changed";
  }
  // The original goes to the Drive bin (kept 30 days), so the folder holds one copy of each deck.
  await trashUploadedFile(fileId);
  return "converted";
}

/** For a material whose url is a single Drive file. */
export async function swapEntryToPdf(entry: { id: string; url: string | null }) {
  const fileId = entry.url ? parseDriveFileId(entry.url) : null;
  return fileId && entry.url ? swapMaterialToPdf(entry.id, fileId, entry.url) : ("already-pdf" as const);
}
