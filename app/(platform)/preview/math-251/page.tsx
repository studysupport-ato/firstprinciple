import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { math251Assessments, math251Course, math251Lessons, math251Weeks } from "@/lib/content/math251";

export const metadata: Metadata = { title: "MATH 251 preview", robots: { index: false, follow: false } };

// Checked on every request, so a preview build promoted to production stays hidden too.
export const dynamic = "force-dynamic";

/**
 * Review page for the MATH 251 skeleton. It reads the content from the code, so it
 * works before anything is added to Supabase. It is never served in production.
 */
export default function Math251PreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 md:px-8">
      <p className="text-sm font-semibold text-[#111111]">Preview only. Students cannot see this.</p>
      <h1 className="mt-2 font-serif text-4xl text-[#111111]">{math251Course.code}: {math251Course.title}</h1>
      <p className="mt-3 text-[#26231D]">{math251Course.description}</p>
      <Link href="/preview/math-251/course" className="mt-4 inline-block font-semibold text-[#111111] underline">
        See the course page as students will see it
      </Link>
      {math251Weeks.map((week, index) => (
        <section key={week.id} className="mt-10">
          <h2 className="font-serif text-2xl text-[#111111]">Week {week.weekNumber}: {week.title}</h2>
          <p className="mt-1 text-sm text-[#26231D]">{week.description}</p>
          <ol className="mt-4 divide-y divide-[#E5E5E5] rounded-2xl border border-[#E5E5E5] bg-white">
            {week.sessionIds.map((dayId, dayIndex) => {
              const day = math251Lessons.find((lesson) => lesson.id === dayId)!;
              return (
                <li key={day.id}>
                  <Link href={`/preview/math-251/lesson/${day.id}`} className="block px-5 py-4 hover:bg-[#FFFBEB]">
                    <span className="font-semibold text-[#111111]">Day {dayIndex + 1}: {day.title}</span>
                    <span className="mt-1 block text-sm text-[#666666]">{day.description}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-sm text-[#26231D]">Then: {math251Assessments[index].title} ({math251Assessments[index].questionCount} questions)</p>
        </section>
      ))}
    </div>
  );
}
