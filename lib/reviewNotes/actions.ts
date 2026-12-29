"use server";

import { cookies } from "next/headers";

import { ADMIN_SESSION_COOKIE, AdminUnauthorizedError, requireAdmin, verifyAdminSessionToken } from "@/lib/adminSession";
import { isAllowlistedAdminUser } from "@/lib/lessonUnlock";
import { createSupabaseAdminClient } from "@/lib/supabase/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ReviewKind, ReviewNote, ReviewNoteInput, ReviewResult, ReviewStatus } from "./shared";

type Row = {
  id: string;
  course_id: string;
  lesson_id: string;
  lesson_title: string;
  week_label: string;
  page: number;
  page_title: string;
  link: string | null;
  line: string | null;
  kind: ReviewKind;
  problem: string;
  suggestion: string | null;
  parent_id: string | null;
  author_user_id: string | null;
  author_name: string;
  status: ReviewStatus;
  resolution: string | null;
  created_at: string;
  updated_at: string;
};

const COLUMNS =
  "id,course_id,lesson_id,lesson_title,week_label,page,page_title,link,line,kind,problem,suggestion,parent_id,author_user_id,author_name,status,resolution,created_at,updated_at";
const KINDS: ReviewKind[] = ["not_explained", "mistake", "confusing", "too_much", "other", "reply"];
const STATUSES: ReviewStatus[] = ["open", "accepted", "fixed", "declined"];

function table() {
  // lesson_review_notes is not in the generated Database types yet.
  return createSupabaseAdminClient().from("lesson_review_notes" as never);
}

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function toNote(row: Row, viewerId: string | null): ReviewNote {
  return {
    id: row.id,
    courseId: row.course_id,
    lessonId: row.lesson_id,
    lessonTitle: row.lesson_title,
    weekLabel: row.week_label,
    page: row.page,
    pageTitle: row.page_title,
    link: row.link,
    line: row.line,
    kind: row.kind,
    problem: row.problem,
    suggestion: row.suggestion,
    parentId: row.parent_id,
    authorName: row.author_name,
    mine: Boolean(viewerId && row.author_user_id === viewerId),
    status: row.status,
    resolution: row.resolution,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

type Reviewer = { userId: string | null; name: string };

/** The viewer may review this course: an admin (panel session or allowlisted account) or a course reviewer. */
async function reviewerFor(courseId: string): Promise<Reviewer | null> {
  const id = clip(courseId, 80);
  if (!id) return null;
  try {
    const client = await createSupabaseServerClient();
    const { data } = await client.auth.getUser();
    if (data.user) {
      const { data: student } = await client.from("students").select("display_name").eq("auth_user_id", data.user.id).maybeSingle();
      const name = (student as { display_name?: string } | null)?.display_name?.trim() || data.user.email || "Reviewer";
      if (await isAllowlistedAdminUser(data.user.id)) return { userId: data.user.id, name };
      const { data: allowed } = await (client.rpc as unknown as (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown }>)(
        "viewer_is_course_reviewer",
        { p_course_id: id },
      );
      if (allowed === true) return { userId: data.user.id, name };
    }
  } catch {
    /* fall through to the admin panel session */
  }
  try {
    const cookieStore = await cookies();
    if (verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value) !== null) return { userId: null, name: "Admin" };
  } catch {
    /* not an admin */
  }
  return null;
}

/** Whether to show the Review notes button on a lesson. */
export async function canReviewAction(courseId: string): Promise<boolean> {
  return (await reviewerFor(courseId)) !== null;
}

/** Every note on one lesson, oldest first (the panel shows the current page). */
export async function listLessonNotesAction(courseId: string, lessonId: string): Promise<ReviewResult<ReviewNote[]>> {
  const reviewer = await reviewerFor(courseId);
  if (!reviewer) return { ok: false, error: "Only reviewers can see review notes." };
  try {
    const { data, error } = await table()
      .select(COLUMNS)
      .eq("course_id", clip(courseId, 80))
      .eq("lesson_id", clip(lessonId, 200))
      .order("created_at", { ascending: true })
      .limit(1000);
    if (error) throw error;
    return { ok: true, data: ((data ?? []) as Row[]).map((row) => toNote(row, reviewer.userId)) };
  } catch (error) {
    console.error("[review-notes] Could not list notes:", error);
    return { ok: false, error: "The notes could not be loaded." };
  }
}

/** A reviewer leaves a note (or a reply to one) on a lesson page. */
export async function addReviewNoteAction(input: ReviewNoteInput): Promise<ReviewResult<ReviewNote>> {
  const reviewer = await reviewerFor(input?.courseId);
  if (!reviewer) return { ok: false, error: "Only reviewers can leave review notes." };
  const kind = input.kind;
  if (!KINDS.includes(kind)) return { ok: false, error: "Pick what kind of problem it is." };
  const problem = clip(input.problem, 2000);
  if (!problem) return { ok: false, error: kind === "reply" ? "Write your reply." : "Say what the problem is." };
  const page = Math.trunc(Number(input.page));
  if (!Number.isFinite(page) || page < 1 || page > 500) return { ok: false, error: "Unknown page." };
  const link = clip(input.link, 400);
  try {
    const parentId = clip(input.parentId, 80) || null;
    if (parentId) {
      const { data: parent } = await table().select("id").eq("id", parentId).eq("lesson_id", clip(input.lessonId, 200)).maybeSingle();
      if (!parent) return { ok: false, error: "That note no longer exists." };
    }
    const { data, error } = await table()
      .insert({
        course_id: clip(input.courseId, 80),
        lesson_id: clip(input.lessonId, 200),
        lesson_title: clip(input.lessonTitle, 300),
        week_label: clip(input.weekLabel, 80),
        page,
        page_title: clip(input.pageTitle, 300),
        link: link.startsWith("/") ? link : null,
        line: clip(input.line, 300) || null,
        kind: parentId ? "reply" : kind,
        problem,
        suggestion: clip(input.suggestion, 3000) || null,
        parent_id: parentId,
        author_user_id: reviewer.userId,
        author_name: clip(reviewer.name, 120) || "Reviewer",
      } as never)
      .select(COLUMNS)
      .single();
    if (error) throw error;
    return { ok: true, data: toNote(data as Row, reviewer.userId) };
  } catch (error) {
    console.error("[review-notes] Could not save a note:", error);
    return { ok: false, error: "The note could not be saved. Please try again." };
  }
}

/** The author removes their own note (e.g. a mistake while typing). */
export async function deleteOwnReviewNoteAction(id: string, courseId: string): Promise<ReviewResult<null>> {
  const reviewer = await reviewerFor(courseId);
  if (!reviewer?.userId) return { ok: false, error: "Only the author can delete this note." };
  try {
    const { error } = await table().delete().eq("id", clip(id, 80)).eq("author_user_id", reviewer.userId).eq("status", "open");
    if (error) throw error;
    return { ok: true, data: null };
  } catch (error) {
    console.error("[review-notes] Could not delete a note:", error);
    return { ok: false, error: "The note could not be deleted." };
  }
}

async function guard(): Promise<string | null> {
  try {
    await requireAdmin();
    return null;
  } catch (error) {
    if (!(error instanceof AdminUnauthorizedError)) console.error("[review-notes] Admin guard failed:", error);
    return "Unauthorized. A valid admin session is required.";
  }
}

/** Admin: the whole log, newest first. */
export async function listAllReviewNotesAction(): Promise<ReviewResult<ReviewNote[]>> {
  const denied = await guard();
  if (denied) return { ok: false, error: denied };
  try {
    const { data, error } = await table().select(COLUMNS).order("created_at", { ascending: false }).limit(3000);
    if (error) throw error;
    return { ok: true, data: ((data ?? []) as Row[]).map((row) => toNote(row, null)) };
  } catch (error) {
    console.error("[review-notes] Could not list the log:", error);
    return { ok: false, error: "The review log could not be loaded." };
  }
}

/** Admin: open notes count for the menu badge. */
export async function countOpenReviewNotesAction(): Promise<ReviewResult<number>> {
  const denied = await guard();
  if (denied) return { ok: false, error: denied };
  try {
    const { count, error } = await table().select("id", { count: "exact", head: true }).eq("status", "open").is("parent_id", null);
    if (error) throw error;
    return { ok: true, data: count ?? 0 };
  } catch (error) {
    console.error("[review-notes] Could not count notes:", error);
    return { ok: false, error: "Notes could not be counted." };
  }
}

/** Admin: mark a note accepted, fixed, declined or open again, with an optional line on what changed. */
export async function updateReviewNoteAction(id: string, update: { status: ReviewStatus; resolution?: string }): Promise<ReviewResult<null>> {
  const denied = await guard();
  if (denied) return { ok: false, error: denied };
  if (!STATUSES.includes(update?.status)) return { ok: false, error: "Unknown status." };
  try {
    const patch: Record<string, unknown> = { status: update.status, updated_at: new Date().toISOString() };
    if (update.resolution !== undefined) patch.resolution = clip(update.resolution, 1000) || null;
    const { error } = await table().update(patch as never).eq("id", clip(id, 80));
    if (error) throw error;
    return { ok: true, data: null };
  } catch (error) {
    console.error("[review-notes] Could not update a note:", error);
    return { ok: false, error: "The note could not be updated." };
  }
}
