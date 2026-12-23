import type { Metadata } from "next";
import { notFound } from "next/navigation";
import WeekClient from "@/app/(platform)/courses/[courseId]/roadmap/week/[week]/WeekClient";
import { math251Course, math251Lessons, math251Weeks } from "@/lib/content/math251";

export const metadata: Metadata = { title: "MATH 251 preview", robots: { index: false, follow: false } };

/** The real topic page, filled from the code instead of Supabase. Never served in production. */
export default async function Math251TopicPreviewPage({ params }: { params: Promise<{ week: string }> }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  const { week: weekNumber } = await params;
  const week = math251Weeks.find((candidate) => String(candidate.weekNumber) === weekNumber);
  if (!week) notFound();
  return (
    <WeekClient
      course={math251Course}
      week={week}
      days={math251Lessons.filter((lesson) => lesson.weekId === week.id)}
      preview
      previewBase="/preview/math-251"
    />
  );
}
