import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CourseOverviewClient from "@/app/(platform)/courses/[courseId]/CourseOverviewClient";
import { math251Course, math251Lessons, math251Weeks } from "@/lib/content/math251";

export const metadata: Metadata = { title: "MATH 251 preview", robots: { index: false, follow: false } };

// Checked on every request, so a preview build promoted to production stays hidden too.
export const dynamic = "force-dynamic";

/** The real course page, filled from the code instead of Supabase. Never served in production. */
export default function Math251CoursePreviewPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <CourseOverviewClient
      course={math251Course}
      weeks={math251Weeks}
      days={math251Lessons}
      previewBase="/preview/math-251"
    />
  );
}
