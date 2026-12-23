import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LessonExperience } from "@/app/(platform)/courses/[courseId]/chapter/[chapterId]/lesson/[id]/LessonExperience";
import { math251Lessons, math251Questions, math251Weeks } from "@/lib/content/math251";

export const metadata: Metadata = { title: "MATH 251 preview", robots: { index: false, follow: false } };

const PREVIEW_HOME = "/preview/math-251";

export default async function Math251LessonPreviewPage({ params }: { params: Promise<{ day: string }> }) {
  if (process.env.VERCEL_ENV === "production") notFound();
  const { day } = await params;
  const index = math251Lessons.findIndex((lesson) => lesson.id === day);
  if (index < 0) notFound();
  const lesson = math251Lessons[index];
  const next = math251Lessons[index + 1];
  const week = math251Weeks.find((candidate) => candidate.id === lesson.weekId);

  return (
    <>
      <div className="flex h-12 items-center justify-between gap-4 bg-[#FFFBEB] px-4 text-sm font-semibold text-[#111111]">
        <Link href={PREVIEW_HOME} className="whitespace-nowrap underline">All days</Link>
        <span className="truncate">{lesson.title}</span>
        {next ? <Link href={`${PREVIEW_HOME}/lesson/${next.id}`} className="whitespace-nowrap underline">Next day</Link> : <span />}
      </div>
      <LessonExperience
        key={lesson.id}
        lesson={lesson}
        courseId={lesson.courseId}
        preview
        week={week ? String(week.weekNumber) : undefined}
        supplementaryResources={[]}
        assetsById={{}}
        questionsById={Object.fromEntries(math251Questions.map((question) => [question.id, question]))}
      />
    </>
  );
}
