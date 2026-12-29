/** Review notes: reviewers and admins leave notes on lesson pages; the admin reads them as a log. */

export type ReviewKind = "not_explained" | "mistake" | "confusing" | "too_much" | "other" | "reply";
export type ReviewStatus = "open" | "accepted" | "fixed" | "declined";

export const REVIEW_KINDS: Array<{ id: Exclude<ReviewKind, "reply">; label: string }> = [
  { id: "not_explained", label: "Not explained" },
  { id: "mistake", label: "Mistake in the maths" },
  { id: "confusing", label: "Confusing" },
  { id: "too_much", label: "Too much on one page" },
  { id: "other", label: "Something else" },
];

export const REVIEW_KIND_LABEL: Record<ReviewKind, string> = {
  not_explained: "Not explained",
  mistake: "Mistake in the maths",
  confusing: "Confusing",
  too_much: "Too much on one page",
  other: "Something else",
  reply: "Reply",
};

export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = {
  open: "Open",
  accepted: "Accepted",
  fixed: "Fixed",
  declined: "Declined",
};

export interface ReviewNote {
  id: string;
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  weekLabel: string;
  page: number;
  pageTitle: string;
  link: string | null;
  line: string | null;
  kind: ReviewKind;
  problem: string;
  suggestion: string | null;
  parentId: string | null;
  authorName: string;
  mine: boolean;
  status: ReviewStatus;
  resolution: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewNoteInput {
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  weekLabel: string;
  page: number;
  pageTitle: string;
  link?: string;
  line?: string;
  kind: ReviewKind;
  problem: string;
  suggestion?: string;
  parentId?: string;
}

export type ReviewResult<T> = { ok: true; data: T } | { ok: false; error: string };
