"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { MessageSquarePlus, Trash2, X } from "lucide-react";

import { addReviewNoteAction, canReviewAction, deleteOwnReviewNoteAction, listLessonNotesAction } from "@/lib/reviewNotes/actions";
import { REVIEW_KINDS, REVIEW_KIND_LABEL, REVIEW_STATUS_LABEL, type ReviewKind, type ReviewNote } from "@/lib/reviewNotes/shared";

function ago(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : days < 30 ? `${days} days ago` : new Date(iso).toLocaleDateString();
}

const STATUS_TONE: Record<string, string> = {
  open: "bg-[#FFF1D6] text-[#7A5A00]",
  accepted: "bg-[#E3EEF8] text-[#1F5F8F]",
  fixed: "bg-[#E2F2E7] text-[#246B3F]",
  declined: "bg-[#EEEAE2] text-[#5C564B]",
};

/** Link to one page of this lesson (the lesson opens on that page). */
function pageLink(page: number) {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  url.searchParams.set("page", String(page));
  return `${url.pathname}${url.search}`;
}

/**
 * "Review notes": a board on every lesson page for reviewers and admins only.
 * Each note says what kind of problem it is, what is wrong and, if they have one, a better explanation.
 */
export function ReviewNotesPanel({
  courseId,
  lessonId,
  lessonTitle,
  weekLabel,
  page,
  pageTitle,
  onGoToPage,
}: {
  courseId: string;
  lessonId: string;
  lessonTitle: string;
  weekLabel: string;
  page: number;
  pageTitle: string;
  onGoToPage?: (page: number) => void;
}) {
  const [allowed, setAllowed] = useState(false);
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<ReviewNote[]>([]);
  const [scope, setScope] = useState<"page" | "all">("page");
  const [kind, setKind] = useState<Exclude<ReviewKind, "reply"> | null>(null);
  const [line, setLine] = useState("");
  const [problem, setProblem] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const titleId = useId();

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    let live = true;
    void canReviewAction(courseId).then((ok) => live && setAllowed(ok)).catch(() => undefined);
    return () => {
      live = false;
    };
  }, [courseId]);

  const load = useCallback(async () => {
    const result = await listLessonNotesAction(courseId, lessonId);
    if (result.ok) setNotes(result.data);
  }, [courseId, lessonId]);

  useEffect(() => {
    if (allowed) void load();
  }, [allowed, load]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const topLevel = useMemo(() => notes.filter((note) => !note.parentId), [notes]);
  const repliesOf = useMemo(() => {
    const map = new Map<string, ReviewNote[]>();
    for (const note of notes) if (note.parentId) map.set(note.parentId, [...(map.get(note.parentId) ?? []), note]);
    return map;
  }, [notes]);
  const onThisPage = topLevel.filter((note) => note.page === page);
  const shown = scope === "page" ? onThisPage : [...topLevel].sort((a, b) => a.page - b.page || a.createdAt.localeCompare(b.createdAt));
  const openOnPage = onThisPage.filter((note) => note.status === "open").length;

  if (!allowed) return null;

  const base = { courseId, lessonId, lessonTitle, weekLabel, page, pageTitle, link: pageLink(page) };

  async function save() {
    if (!kind) return setError("Pick what kind of problem it is.");
    if (!problem.trim()) return setError("Say what the problem is.");
    setSending(true);
    setError(null);
    const result = await addReviewNoteAction({ ...base, kind, line, problem, suggestion });
    setSending(false);
    if (!result.ok) return setError(result.error);
    setNotes((existing) => [...existing, result.data]);
    setKind(null);
    setLine("");
    setProblem("");
    setSuggestion("");
  }

  async function sendReply(parent: ReviewNote) {
    if (!reply.trim()) return;
    setSending(true);
    setError(null);
    const result = await addReviewNoteAction({ ...base, page: parent.page, pageTitle: parent.pageTitle, link: parent.link ?? undefined, kind: "reply", problem: reply, parentId: parent.id });
    setSending(false);
    if (!result.ok) return setError(result.error);
    setNotes((existing) => [...existing, result.data]);
    setReply("");
    setReplyTo(null);
  }

  async function remove(note: ReviewNote) {
    const result = await deleteOwnReviewNoteAction(note.id, courseId);
    if (result.ok) setNotes((existing) => existing.filter((item) => item.id !== note.id && item.parentId !== note.id));
  }

  const field =
    "rounded-xl border border-[#CFC7B6] bg-white px-3 py-2.5 text-[14.5px] font-normal leading-relaxed text-[#1A1814] placeholder:text-[#8A8272] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9BC3A]";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          void load();
        }}
        aria-haspopup="dialog"
        aria-label={`Review notes for this page${onThisPage.length ? `, ${onThisPage.length} so far` : ""}`}
        className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[#1F5F8F] bg-[#E9F2FA] px-2.5 font-sans text-xs font-bold text-[#174A70] transition hover:bg-[#D9E9F6]"
      >
        <MessageSquarePlus size={13} strokeWidth={2.4} aria-hidden />
        <span className="hidden sm:inline">Review</span>
        {onThisPage.length ? <span className="rounded-full bg-[#1F5F8F] px-1.5 text-[11px] text-white">{openOnPage || onThisPage.length}</span> : null}
      </button>

      {mounted && open
        ? createPortal(
            <div className="fixed inset-0 z-[200] flex items-end justify-end bg-[rgba(10,14,22,0.35)] sm:items-stretch" onMouseDown={(event) => event.target === event.currentTarget && setOpen(false)}>
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                className="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[22px] bg-[#FBF8F0] font-sans text-[#1A1814] shadow-[0_-12px_40px_rgba(0,0,0,0.35)] sm:max-h-none sm:w-[460px] sm:rounded-none sm:rounded-l-[22px]"
              >
                <div className="flex items-start gap-3 border-b border-[#E4DDCE] px-[18px] pb-3 pt-4">
                  <div className="min-w-0 flex-1">
                    <h2 id={titleId} className="text-[21px] font-extrabold leading-tight">Review notes</h2>
                    <p className="mt-0.5 text-[13px] text-[#5C564B]">
                      {weekLabel} · {lessonTitle} · Page {page}
                      {pageTitle ? `: ${pageTitle}` : ""}
                    </p>
                  </div>
                  <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#5C564B] hover:bg-black/5">
                    <X size={18} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-[18px] py-3">
                  <div className="mb-3 flex gap-1 rounded-full bg-[#ECE7DA] p-1">
                    {(["page", "all"] as const).map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={scope === item}
                        onClick={() => setScope(item)}
                        className={`min-h-9 flex-1 rounded-full text-[13px] font-bold transition ${scope === item ? "bg-[#1A1814] text-[#F6EFDC]" : "text-[#1A1814]"}`}
                      >
                        {item === "page" ? `This page (${onThisPage.length})` : `Whole lesson (${topLevel.length})`}
                      </button>
                    ))}
                  </div>

                  {shown.length === 0 ? (
                    <p className="mb-4 rounded-xl border border-dashed border-[#CFC7B6] px-3 py-4 text-center text-[13.5px] text-[#6B6457]">
                      No notes {scope === "page" ? "on this page" : "on this lesson"} yet.
                    </p>
                  ) : (
                    <ul className="mb-4 flex flex-col gap-2.5">
                      {shown.map((note) => (
                        <li key={note.id} className="rounded-2xl border border-[#E1D9C8] bg-white px-3.5 py-3">
                          <div className="flex flex-wrap items-center gap-1.5 text-[12px] font-bold">
                            <span className="rounded-full bg-[#1A1814] px-2 py-0.5 text-[#F6EFDC]">{REVIEW_KIND_LABEL[note.kind]}</span>
                            <span className={`rounded-full px-2 py-0.5 ${STATUS_TONE[note.status]}`}>{REVIEW_STATUS_LABEL[note.status]}</span>
                            {scope === "all" ? (
                              <button type="button" onClick={() => { onGoToPage?.(note.page); setScope("page"); }} className="rounded-full bg-[#ECE7DA] px-2 py-0.5 underline-offset-2 hover:underline">
                                Page {note.page}
                              </button>
                            ) : null}
                            <span className="ml-auto font-medium text-[#6B6457]">{note.authorName} · {ago(note.createdAt)}</span>
                          </div>
                          {note.line ? <p className="mt-2 rounded-lg bg-[#F4EFE3] px-2.5 py-1.5 text-[13px] text-[#3D392F]">Line: {note.line}</p> : null}
                          <p className="mt-2 whitespace-pre-wrap text-[14.5px] leading-relaxed">{note.problem}</p>
                          {note.suggestion ? (
                            <div className="mt-2 rounded-lg border-l-4 border-[#2E7D4F] bg-[#EEF7F1] px-2.5 py-1.5">
                              <p className="text-[12px] font-bold text-[#246B3F]">Better way to explain it</p>
                              <p className="whitespace-pre-wrap text-[14px] leading-relaxed">{note.suggestion}</p>
                            </div>
                          ) : null}
                          {note.resolution ? <p className="mt-2 text-[13px] text-[#246B3F]">Changed: {note.resolution}</p> : null}
                          {(repliesOf.get(note.id) ?? []).map((item) => (
                            <div key={item.id} className="mt-2 border-l-2 border-[#D6D0C4] pl-2.5">
                              <p className="text-[12px] font-bold text-[#6B6457]">{item.authorName} · {ago(item.createdAt)}</p>
                              <p className="whitespace-pre-wrap text-[14px] leading-relaxed">{item.problem}</p>
                            </div>
                          ))}
                          <div className="mt-2 flex items-center gap-3 text-[13px] font-bold">
                            <button type="button" onClick={() => { setReplyTo(replyTo === note.id ? null : note.id); setReply(""); }} className="text-[#174A70] hover:underline">
                              Reply
                            </button>
                            {note.mine && note.status === "open" ? (
                              <button type="button" onClick={() => void remove(note)} className="inline-flex items-center gap-1 text-[#8F3414] hover:underline">
                                <Trash2 size={13} aria-hidden /> Delete
                              </button>
                            ) : null}
                          </div>
                          {replyTo === note.id ? (
                            <div className="mt-2 flex flex-col gap-2">
                              <textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={2} maxLength={2000} placeholder="Your reply" className={`${field} resize-none`} />
                              <button type="button" disabled={sending || !reply.trim()} onClick={() => void sendReply(note)} className="self-end rounded-full bg-[#1A1814] px-4 py-2 text-[13px] font-bold text-[#F6EFDC] disabled:opacity-50">
                                Send reply
                              </button>
                            </div>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="rounded-2xl border border-[#D6D0C4] bg-[#F6F1E5] p-3.5">
                    <h3 className="text-[15px] font-extrabold">New note on page {page}</h3>
                    <fieldset className="mt-2">
                      <legend className="mb-1.5 text-[13.5px] font-bold">What kind of problem?</legend>
                      <div className="flex flex-wrap gap-1.5">
                        {REVIEW_KINDS.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={kind === item.id}
                            onClick={() => setKind(item.id)}
                            className={`min-h-9 rounded-full border-[1.5px] px-3 text-[13px] font-semibold transition ${kind === item.id ? "border-[#1A1814] bg-[#1A1814] text-[#F6EFDC]" : "border-[#D6D0C4] bg-white hover:border-[#8A8272]"}`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <label className="mt-3 flex flex-col gap-1 text-[13.5px] font-bold">
                      <span>Which line? <span className="text-[12px] font-medium text-[#6B6457]">Optional, e.g. &quot;line 3&quot; or the step number</span></span>
                      <input value={line} onChange={(event) => setLine(event.target.value)} maxLength={300} className={field} />
                    </label>
                    <label className="mt-3 flex flex-col gap-1 text-[13.5px] font-bold">
                      <span>What is the problem?</span>
                      <textarea value={problem} onChange={(event) => setProblem(event.target.value)} rows={3} maxLength={2000} placeholder="e.g. It jumps from line 2 to line 3 without saying why." className={`${field} resize-none`} />
                    </label>
                    <label className="mt-3 flex flex-col gap-1 text-[13.5px] font-bold">
                      <span>A better way to explain it <span className="text-[12px] font-medium text-[#6B6457]">Optional</span></span>
                      <textarea value={suggestion} onChange={(event) => setSuggestion(event.target.value)} rows={3} maxLength={3000} placeholder="How would you explain it to a classmate?" className={`${field} resize-none`} />
                    </label>
                    {error ? <p role="alert" className="mt-2 text-[13px] font-semibold text-[#8F3414]">{error}</p> : null}
                    <button type="button" disabled={sending} onClick={() => void save()} className="mt-3 w-full rounded-full bg-[#E9BC3A] py-3 text-[14.5px] font-extrabold text-[#1A1814] disabled:opacity-60">
                      {sending ? "Saving…" : "Save note"}
                    </button>
                  </div>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
