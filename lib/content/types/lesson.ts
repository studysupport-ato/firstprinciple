import type { ContentStatus } from "../lifecycle";

export type ContentBlockType =
  | "text"
  | "math"
  | "heading"
  | "worked-example"
  | "callout"
  | "image"
  | "video"
  | "interactive"
  | "visualizer"
  | "question"
  | "markdown"
  | "quiz"
  | "equations"
  | "diagram"
  | "forum";

interface BaseContentBlock {
  id: string;
  type: ContentBlockType;
  step?: number;
  /** Which half of a split lesson step the block sits in. Blocks default to "main" (left). */
  pane?: "main" | "side";
  /** "b2b": drawn by the Back2Basics lesson library (boards that build up row by row, tests with worked answers). */
  render?: "b2b";
}

export interface TextBlock extends BaseContentBlock {
  type: "text";
  body: string;
}

export interface MathBlock extends BaseContentBlock {
  type: "math";
  expression: string;
  display?: boolean;
}

export interface HeadingBlock extends BaseContentBlock {
  type: "heading";
  text: string;
  level?: 2 | 3 | 4;
  /** "subtopic" shows the heading centred, bold and highlighted (e.g. "Base step"). */
  variant?: "subtopic";
}

export interface WorkedExampleBlock extends BaseContentBlock {
  type: "worked-example";
  title: string;
  prompt: string;
  solution: string;
  /** Optional Markdown-first content; prompt/solution remain the legacy fallback. */
  markdown?: string;
}

export interface CalloutBlock extends BaseContentBlock {
  type: "callout";
  tone: "info" | "tip" | "warning";
  text: string;
}

export interface ImageBlock extends BaseContentBlock {
  type: "image";
  assetId?: string;
  src: string;
  alt: string;
  caption?: string;
}

export interface VideoBlock extends BaseContentBlock {
  type: "video";
  assetId?: string;
  src: string;
  title: string;
}

export interface GeoGebraInteractiveConfig {
  visualizer?: "geogebra";
  appName?: "graphing" | "geometry" | "3d" | "classic" | "notes";
  materialId?: string;
  width?: number;
  height?: number;
  showToolbar?: boolean;
  showAlgebraInput?: boolean;
  showMenuBar?: boolean;
  showResetIcon?: boolean;
  showNotes?: boolean; // Added missing GeoGebra notes flag
  [key: string]: unknown;
}

export interface InteractiveBlock extends BaseContentBlock {
  type: "interactive";
  provider: "geogebra" | "custom";
  config: Record<string, unknown> | GeoGebraInteractiveConfig;
}

export interface VisualizerBlock extends BaseContentBlock {
  type: "visualizer";
  source: string;
  title?: string;
  height?: number;
  /** Fill the available screen height instead of a fixed card height. */
  fit?: boolean;
}

export interface QuestionBlock extends BaseContentBlock {
  type: "question";
  questionId: string;
}

export interface MarkdownBlock extends BaseContentBlock {
  type: "markdown";
  markdown: string;
  /** "sm" sets the text a little smaller, for long worked solutions. */
  size?: "sm";
}

export interface QuizQuestion {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

/**
 * An in-lesson test. "mid" lets the student check an answer and open the
 * explanation; "end" gives a second try on a wrong answer and then reveals it.
 */
export interface QuizBlock extends BaseContentBlock {
  type: "quiz";
  variant: "mid" | "end";
  questions: QuizQuestion[];
}

/** One line on an animated-equations board: words ("tx"), maths ("ln"), the caveat box ("cv") or the tap-to-explore panel ("ex"). */
export interface EquationRow {
  k: "tx" | "ln" | "cv" | "ex" | "fl" | "pr" | "tm" | "di";
  txt?: string;
  tex?: string;
  /** What the voice-over says while this line appears. */
  say?: string;
  /** Fade this line back once the next one arrives. */
  dim?: boolean;
  /** Draw a broken-dash partition above this line. */
  sep?: boolean;
  /** Flip rows ("fl"): a differentiates to b; flipped, b integrates back to a + C. */
  a?: string;
  b?: string;
  /** The integral written out, shown once flipped. */
  result?: string;
  /** Words under the row before and after the flip. */
  note?: string;
  note2?: string;
  /** Voice line for the flipped (integral) side. */
  say2?: string;
  /** Procedure rows ("pr"): the working, one line at a time, each with the reason for the move. */
  lines?: { tex: string; why?: string }[];
  /** Term-check rows ("tm"): the equation split into parts; checked parts get a ✓ or ✗ and a short reason under an arrow. */
  parts?: { tex: string; ok?: boolean; why?: string }[];
  verdict?: string;
  verdictOk?: boolean;
  /** D/I table rows ("di"): the column to differentiate and the column to integrate, top to bottom. */
  d?: string[];
  i?: string[];
  /** End with a straight arrow: the last product stays as an integral. */
  stop?: boolean;
}

export interface EquationStep {
  /** [row, column] of the grid cell the hand covers. */
  cover?: [number, number];
  /** Grid cells ("row-col") that light up as the two that multiply. */
  lit?: string[];
  /** Students tap grid cells to see results. */
  explore?: boolean;
  rows: EquationRow[];
}

export interface EquationPick {
  title: string;
  derivative?: string;
  derivativeNote?: string;
  integral?: string;
  integralNote?: string;
  ok?: string;
}

/** Maths animated straight onto the lesson page: lines appear one by one, with an optional grid, hand and voice-over. */
export interface EquationsBlock extends BaseContentBlock {
  type: "equations";
  title?: string;
  intro?: string;
  grid?: { rows: { label: string; co?: boolean; cells: string[] }[] };
  steps: EquationStep[];
  /** Keyed by the picked cell names, sorted and joined with commas, e.g. "sec,sec". */
  picks?: Record<string, EquationPick>;
  pickFallback?: EquationPick;
  caveat?: { yes: string[]; no: string[] };
  /** Folder of voice clips, named "<step>-<row>.mp3". */
  audio?: string;
  /** A rules card kept beside the lesson (above it on phones) for quick reference. Items may hold $maths$. */
  rules?: { title: string; items: string[] };
}

/** A drawn picture for a lesson step: HTML/SVG with $maths$ or data-tex spans. Shown beside the board when side is set. */
export interface DiagramBlock extends BaseContentBlock {
  type: "diagram";
  html: string;
  side?: boolean;
  anim?: "car";
}

/** "How others explained it": cards for forum threads or guides, summarised in our words with a link to the original. */
export interface ForumBlock extends BaseContentBlock {
  type: "forum";
  items: Array<Record<string, unknown>>;
}

export type ContentBlock =
  | TextBlock
  | MathBlock
  | HeadingBlock
  | WorkedExampleBlock
  | CalloutBlock
  | ImageBlock
  | VideoBlock
  | InteractiveBlock
  | VisualizerBlock
  | QuestionBlock
  | MarkdownBlock
  | QuizBlock
  | EquationsBlock
  | DiagramBlock
  | ForumBlock;

export interface Lesson {
  /** Internal content record representing a canonical Course -> Week -> Day. */
  id: string;
  courseId: string;
  chapterId: string;
  weekId: string;
  title: string;
  description: string;
  order: number;
  estimatedMinutes: number;
  objectives: string[];
  blocks: ContentBlock[];
  status?: ContentStatus;
  /** Shown greyed out and not openable while true. */
  comingSoon?: boolean;
}
