"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { listAllReviewNotesAction, updateReviewNoteAction } from "@/lib/reviewNotes/actions";
import { REVIEW_KINDS, REVIEW_KIND_LABEL, REVIEW_STATUS_LABEL, type ReviewNote, type ReviewStatus } from "@/lib/reviewNotes/shared";

function when(iso: string) {
  return new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

const STATUS_TONE: Record<ReviewStatus, string> = {
  open: "bg-[#FFF1D6] text-[#7A5A00]",
  accepted: "bg-[#E3EEF8] text-[#1F5F8F]",
  fixed: "bg-[#E2F2E7] text-[#246B3F]",
  declined: "bg-[#EEEAE2] text-[#5C564B]",
};
const TABS: Array<ReviewStatus | "all"> = ["open", "accepted", "fixed", "declined", "all"];

/** Admin: every review note left on lesson pages, as a log. */
export default function AdminReviewNotesPage() {
  const [notes, setNotes] = useState<ReviewNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<ReviewStatus | "all">("open");
  const [week, setWeek] = useState("all");
  const [lesson, setLesson] = useState("all");
  const [kind, setKind] = useState("all");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  async function refresh() {
    const result = await listAllReviewNotesAction();
    if (result.ok) {
      setNotes(result.data);
      setError(null);
    } else {
      setError(result.error);
    }
    setLoading(false);
  }

  useEffect(() => {
    void refresh();
  }, []);

  const top = useMemo(() => notes.filter((note) => !note.parentId), [notes]);
  const replies = useMemo(() => {
    const map = new Map<string, ReviewNote[]>();
    for (const note of [...notes].reverse()) if (note.parentId) map.set(note.parentId, [...(map.get(note.parentId) ?? []), note]);
    return map;
  }, [notes]);
  const weeks = useMemo(() => [...new Set(top.map((note) => note.weekLabel))].filter(Boolean).sort(), [top]);
  const lessons = useMemo(
    () => [...new Map(top.filter((note) => week === "all" || note.weekLabel === week).map((note) => [note.lessonId, note.lessonTitle])).entries()],
    [top, week],
  );
  const counts = useMemo(() => Object.fromEntries(TABS.map((item) => [item, item === "all" ? top.length : top.filter((note) => note.status === item).length])), [top]);
  const visible = top.filter(
    (note) =>
      (tab === "all" || note.status === tab) &&
      (week === "all" || note.weekLabel === week) &&
      (lesson === "all" || note.lessonId === lesson) &&
      (kind === "all" || note.kind === kind),
  );

  async function setStatus(note: ReviewNote, status: ReviewStatus) {
    setBusy(note.id);
    const result = await updateReviewNoteAction(note.id, { status, resolution: drafts[note.id] ?? note.resolution ?? "" });
    setBusy(null);
    if (!result.ok) return setError(result.error);
    setNotes((existing) => existing.map((item) => (item.id === note.id ? { ...item, status, resolution: (drafts[note.id] ?? item.resolution ?? "") || null } : item)));
  }

  const select = "h-10 rounded-xl border border-[#D6D3CE] bg-white px-3 text-sm font-semibold";

  return (
    <div>
      <AdminPageHeader
        title="Review notes"
        description="Notes your reviewers left on lesson pages: what was wrong and how to explain it better. Open a note to see the exact page."
        breadcrumbs={[{ label: "Review notes" }]}
      />

      {error ? <div role="alert" className="mb-4 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-semibold text-[#B91C1C]">{error}</div> : null}

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
            className={`h-10 rounded-full px-4 text-sm font-bold transition ${tab === item ? "bg-[#111111] text-white" : "border border-[#D6D3CE] bg-white text-[#111111]"}`}
          >
            {item === "all" ? "All" : REVIEW_STATUS_LABEL[item]} ({counts[item] ?? 0})
          </button>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <select aria-label="Week" value={week} onChange={(event) => { setWeek(event.target.value); setLesson("all"); }} className={select}>
          <option value="all">Every week</option>
          {weeks.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <select aria-label="Lesson" value={lesson} onChange={(event) => setLesson(event.target.value)} className={`${select} max-w-[320px]`}>
          <option value="all">Every lesson</option>
          {lessons.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select>
        <select aria-label="Kind of problem" value={kind} onChange={(event) => setKind(event.target.value)} className={select}>
          <option value="all">Every kind</option>
          {REVIEW_KINDS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </div>

      {loading ? <p className="text-sm text-[#666666]">Loading…</p> : null}
      {!loading && visible.length === 0 ? <p className="rounded-2xl border border-dashed border-[#D6D3CE] px-4 py-8 text-center text-sm text-[#666666]">No notes here.</p> : null}

      <ul className="flex flex-col gap-3">
        {visible.map((note) => (
          <li key={note.id} className="rounded-2xl border border-[#E5E5E5] bg-white p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-[#111111] px-2.5 py-1 text-white">{REVIEW_KIND_LABEL[note.kind]}</span>
              <span className={`rounded-full px-2.5 py-1 ${STATUS_TONE[note.status]}`}>{REVIEW_STATUS_LABEL[note.status]}</span>
              <span className="text-[#444444]">
                {note.courseId.replace(/-/g, " ").toUpperCase()} · {note.weekLabel} · {note.lessonTitle} · Page {note.page}
                {note.pageTitle ? `: ${note.pageTitle}` : ""}
              </span>
              <span className="ml-auto font-medium text-[#666666]">{note.authorName} · {when(note.createdAt)}</span>
            </div>
            {note.line ? <p className="mt-3 rounded-lg bg-[#F5F5F4] px-3 py-1.5 text-sm">Line: {note.line}</p> : null}
            <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed">{note.problem}</p>
            {note.suggestion ? (
              <div className="mt-3 rounded-lg border-l-4 border-[#2E7D4F] bg-[#EEF7F1] px-3 py-2">
                <p className="text-xs font-bold text-[#246B3F]">Better way to explain it</p>
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{note.suggestion}</p>
              </div>
            ) : null}
            {(replies.get(note.id) ?? []).map((item) => (
              <div key={item.id} className="mt-2 border-l-2 border-[#E5E5E5] pl-3">
                <p className="text-xs font-bold text-[#666666]">{item.authorName} · {when(item.createdAt)}</p>
                <p className="whitespace-pre-wrap text-sm">{item.problem}</p>
              </div>
            ))}
            <div className="mt-4 flex flex-col gap-2 md:flex-row md:items-center">
              <input
                value={drafts[note.id] ?? note.resolution ?? ""}
                onChange={(event) => setDrafts((existing) => ({ ...existing, [note.id]: event.target.value }))}
                maxLength={1000}
                placeholder="What changed (optional)"
                className="h-10 flex-1 rounded-xl border border-[#D6D3CE] px-3 text-sm"
              />
              <div className="flex flex-wrap gap-2">
                {note.link ? (
                  <Link href={note.link} target="_blank" className="inline-flex h-10 items-center rounded-full border border-[#D6D3CE] px-4 text-sm font-bold">
                    Open page
                  </Link>
                ) : null}
                {(["accepted", "fixed", "declined", "open"] as ReviewStatus[])
                  .filter((status) => status !== note.status)
                  .map((status) => (
                    <button
                      key={status}
                      type="button"
                      disabled={busy === note.id}
                      onClick={() => void setStatus(note, status)}
                      className={`h-10 rounded-full px-4 text-sm font-bold disabled:opacity-50 ${status === "fixed" ? "bg-[#246B3F] text-white" : status === "accepted" ? "bg-[#1F5F8F] text-white" : "border border-[#D6D3CE] bg-white"}`}
                    >
                      {status === "open" ? "Reopen" : status === "accepted" ? "Accept" : status === "fixed" ? "Mark fixed" : "Decline"}
                    </button>
                  ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
