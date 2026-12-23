import { config } from "dotenv";
import { validateQuestionBank } from "../lib/content/access";
import {
  math251Assessments,
  math251Course,
  math251Lessons,
  math251Questions,
  math251Weeks,
  TO_FILL,
} from "../lib/content/math251";
import { validateBlock } from "../lib/content/overrides";
import { createSupabaseAdminClient } from "../lib/supabase/client";

config({ path: ".env.local" });

// Rows that already exist are never overwritten, so content written in the admin
// is safe if this script is run again.
const INSERT_ONLY = { onConflict: "id", ignoreDuplicates: true } as const;

function validate() {
  const errors = [...validateQuestionBank(math251Questions).errors];
  const dayIds = new Set(math251Lessons.map((day) => day.id));
  const questionIds = new Set(math251Questions.map((question) => question.id));
  if (dayIds.size !== math251Lessons.length) errors.push("Duplicate Day IDs.");

  for (const week of math251Weeks) {
    for (const dayId of week.sessionIds) {
      if (!dayIds.has(dayId)) errors.push(`${week.id} references missing Day ${dayId}.`);
    }
  }
  for (const day of math251Lessons) {
    if (!day.title.trim() || !day.description.trim()) errors.push(`${day.id} is missing a title or description.`);
    if (new Set(day.blocks.map((block) => block.id)).size !== day.blocks.length) errors.push(`${day.id} has duplicate block IDs.`);
    for (const block of day.blocks) {
      errors.push(...validateBlock(block).map((error) => `${day.id}, ${block.id}: ${error}`));
      if (block.type === "question" && !questionIds.has(block.questionId)) errors.push(`${day.id} references missing question ${block.questionId}.`);
    }
  }
  if (errors.length) throw new Error(`MATH 251 validation failed:\n${errors.map((error) => `- ${error}`).join("\n")}`);
}

async function main() {
  validate();
  const blocksToFill = math251Lessons.flatMap((day) => day.blocks).filter((block) => JSON.stringify(block).includes(TO_FILL)).length;
  console.log(`Validated MATH 251: weeks=${math251Weeks.length} days=${math251Lessons.length} questions=${math251Questions.length} assessments=${math251Assessments.length} blocksToFill=${blocksToFill}`);
  if (process.argv.includes("--check")) {
    console.log("Validation-only mode; no Supabase writes performed.");
    return;
  }

  const client = createSupabaseAdminClient();
  const tables = {
    courses: [{
      id: math251Course.id, code: math251Course.code, title: math251Course.title, short_title: math251Course.shortTitle,
      description: math251Course.description, department: math251Course.department, status: math251Course.status,
    }],
    weeks: math251Weeks.map((week) => ({
      id: week.id, course_id: week.courseId, title: week.title, description: week.description, week_number: week.weekNumber, status: week.status,
    })),
    days: math251Weeks.flatMap((week) => week.sessionIds.map((dayId, index) => {
      const day = math251Lessons.find((candidate) => candidate.id === dayId)!;
      return {
        id: day.id, course_id: day.courseId, week_id: week.id, chapter_id: day.chapterId, title: day.title, description: day.description,
        order_index: index + 1, estimated_minutes: day.estimatedMinutes, objectives: day.objectives, content_blocks: day.blocks, status: day.status,
      };
    })),
    questions: math251Questions.map((question) => ({
      id: question.id, course_id: question.courseId, chapter_id: question.chapterId, lesson_id: question.lessonId, topic: question.topic,
      subtopic: question.subtopic, type: question.type, difficulty: question.difficulty, prompt: question.prompt, options: question.options,
      correct_answer: question.correctAnswer, explanation: question.explanation, marks: question.marks, tags: question.tags,
      status: question.metadata?.status, source: question.metadata?.source, author: question.metadata?.author,
    })),
    assessments: math251Assessments.map((assessment) => ({
      id: assessment.id, course_id: assessment.courseId, title: assessment.title, description: assessment.description,
      duration_minutes: assessment.durationMinutes, question_count: assessment.questionCount, blueprint: assessment.blueprint, status: assessment.status,
    })),
  };

  for (const [table, rows] of Object.entries(tables)) {
    const { error } = await client.from(table as keyof typeof tables).upsert(rows as never, INSERT_ONLY);
    if (error) throw new Error(`${table}: ${error.message}`);
    console.log(`${table}: ${rows.length} rows checked, missing ones added as drafts.`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
