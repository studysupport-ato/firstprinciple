import type { Assessment } from "../types/assessment";
import type { Chapter, Course, Week } from "../types/course";
import type { ContentBlock, Lesson } from "../types/lesson";
import type { Question } from "../types/question";
import { math251Outline, type DayOutline } from "./outline";

const COURSE_ID = "math-251";

/** Marks text the lecturer still has to write. */
export const TO_FILL = "TO FILL:";

const weekId = (index: number) => `math251-week-${index + 1}`;
const lessonId = (day: DayOutline) => `math251-${day.slug}`;
const questionId = (day: DayOutline) => `math251-${day.slug}-check`;

function lessonBlocks(day: DayOutline): ContentBlock[] {
  const id = (step: number, name: string) => `${day.slug}-step-${step}-${name}`;
  // The admin editor only edits a worked example's title and markdown, so the text goes in both places.
  const solution = `${TO_FILL} write out the working. Result to reach: ${day.example.answer}`;
  return [
    { id: id(1, "heading"), type: "heading", step: 1, text: "The Idea", level: 2 },
    { id: id(1, "markdown"), type: "markdown", step: 1, markdown: `${TO_FILL} introduce the idea in your own words. Points to cover:\n\n${day.cover.map((point) => `- ${point}`).join("\n")}` },
    { id: id(2, "heading"), type: "heading", step: 2, text: "General Form", level: 2 },
    { id: id(2, "math"), type: "math", step: 2, expression: `\\begin{gathered} ${day.form.join(" \\\\[8pt] ")} \\end{gathered}`, display: true },
    { id: id(2, "text"), type: "text", step: 2, body: `${TO_FILL} explain each symbol and when this form applies.` },
    { id: id(3, "heading"), type: "heading", step: 3, text: "The Method", level: 2 },
    { id: id(3, "markdown"), type: "markdown", step: 3, markdown: day.method.map((item, index) => `${index + 1}. ${item}`).join("\n") },
    { id: id(3, "text"), type: "text", step: 3, body: `${TO_FILL} explain why each step works and the mistakes to avoid.` },
    { id: id(4, "heading"), type: "heading", step: 4, text: "Worked Example", level: 2 },
    { id: id(4, "worked-example"), type: "worked-example", step: 4, title: day.example.title, prompt: day.example.prompt, solution, markdown: `${day.example.prompt}\n\n**Solution**\n\n${solution}` },
    { id: id(4, "callout"), type: "callout", step: 4, tone: "info", text: `**Where engineers meet this:** ${day.appliesTo}.` },
    { id: id(5, "heading"), type: "heading", step: 5, text: "Concept Check", level: 2 },
    { id: id(5, "question"), type: "question", step: 5, questionId: questionId(day) },
  ];
}

// Everything starts as a draft, so students see nothing until it is published in the admin.
export const math251Course: Course = {
  id: COURSE_ID,
  code: "MATH 251",
  title: "Differential Equations",
  shortTitle: "Differential Equations",
  description: "Differential equations for every engineering student, from classification to Laplace transforms.",
  department: "Mathematics",
  chapterIds: math251Outline.map((week) => week.chapterId),
  weekIds: math251Outline.map((_, index) => weekId(index)),
  status: "draft",
};

export const math251Chapters: Chapter[] = math251Outline.map((week, index) => ({
  id: week.chapterId,
  courseId: COURSE_ID,
  title: week.title,
  description: week.description,
  order: index + 1,
}));

export const math251Weeks: Week[] = math251Outline.map((week, index) => ({
  id: weekId(index),
  courseId: COURSE_ID,
  chapterIds: [week.chapterId],
  title: week.title,
  description: week.description,
  weekNumber: index + 1,
  sessionIds: week.days.map(lessonId),
  status: "draft",
}));

const days = math251Outline.flatMap((week, weekIndex) => week.days.map((day) => ({ week, weekIndex, day })));

export const math251Lessons: Lesson[] = days.map(({ week, weekIndex, day }, index) => ({
  id: lessonId(day),
  courseId: COURSE_ID,
  chapterId: week.chapterId,
  weekId: weekId(weekIndex),
  title: day.title,
  description: day.description,
  order: index + 1,
  estimatedMinutes: 20,
  objectives: day.objectives,
  blocks: lessonBlocks(day),
  status: "draft",
}));

export const math251Questions: Question[] = days.map(({ week, day }) => ({
  id: questionId(day),
  courseId: COURSE_ID,
  chapterId: week.chapterId,
  lessonId: lessonId(day),
  topic: week.chapterId,
  subtopic: day.slug,
  type: "multiple-choice",
  prompt: `${TO_FILL} question on ${day.check}.`,
  options: ["A", "B", "C", "D"].map((label) => ({ id: label.toLowerCase(), label, text: `${TO_FILL} option ${label}` })),
  correctAnswer: "a",
  explanation: `${TO_FILL} explain the correct answer, and set which option is correct.`,
  difficulty: "easy",
  marks: 1,
  tags: [week.chapterId, day.slug],
  metadata: { source: "authored", status: "draft", author: "Back2Basics with Kwamina" },
}));

export const math251Assessments: Assessment[] = math251Outline.map((week) => ({
  id: `math251-${week.chapterId}-checkpoint`,
  courseId: COURSE_ID,
  title: `${week.title} Checkpoint`,
  description: `A short checkpoint covering this week: ${week.description}`,
  durationMinutes: 20,
  questionCount: week.days.length,
  status: "draft",
  blueprint: { rules: [{ chapterId: week.chapterId, difficulty: "mixed", count: week.days.length }] },
}));
