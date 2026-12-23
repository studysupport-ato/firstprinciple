import { math151Assessments, math151Chapters, math151Course, math151Lessons, math151Questions, math151Weeks } from "./math151";
import { math251Assessments, math251Chapters, math251Course, math251Lessons, math251Questions, math251Weeks } from "./math251";
import type { Assessment } from "./types/assessment";
import type { Chapter, Course, Week } from "./types/course";
import type { Lesson } from "./types/lesson";
import type { Question } from "./types/question";

/** Every course authored in code. Add a new course's exports here. */
export const baseCourses: Course[] = [math151Course, math251Course];
export const baseChapters: Chapter[] = [...math151Chapters, ...math251Chapters];
export const baseWeeks: Week[] = [...math151Weeks, ...math251Weeks];
export const baseLessons: Lesson[] = [...math151Lessons, ...math251Lessons];
export const baseQuestions: Question[] = [...math151Questions, ...math251Questions];
export const baseAssessments: Assessment[] = [...math151Assessments, ...math251Assessments];
