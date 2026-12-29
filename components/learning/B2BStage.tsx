"use client";

import { useEffect, useRef, useState } from "react";
import type { ContentBlock } from "@/lib/content/types";

/**
 * One lesson step drawn by the Back2Basics lesson library (public/lessons/b2b): boards that build up row by row
 * on the page, the two-rows table, flips, term checks, drawn pictures, and tests with worked answers.
 * The board's Back / Play / Next buttons go into the lesson's bottom bar (the element with id controlsId).
 */

type B2BMount = { destroy(): void };
type B2BLib = { mount(stage: HTMLElement, blocks: ContentBlock[], opts: { ctl: HTMLElement | null; scroller: HTMLElement | null; onQuizDone: (id: string) => void }): B2BMount };

const VERSION = "20261229a";
let loading: Promise<void> | null = null;

function addOnce(tag: "script" | "link", url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const attr = tag === "script" ? "src" : "href";
    if (document.querySelector(`${tag}[${attr}="${url}"]`)) return resolve();
    const el = document.createElement(tag);
    if (tag === "script") (el as HTMLScriptElement).src = url;
    else { (el as HTMLLinkElement).rel = "stylesheet"; (el as HTMLLinkElement).href = url; }
    el.onload = () => resolve();
    el.onerror = () => reject(new Error(`Could not load ${url}`));
    document.head.appendChild(el);
  });
}

function loadLibrary(): Promise<void> {
  if (!loading) {
    loading = (async () => {
      void addOnce("link", "https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap").catch(() => undefined);
      await Promise.all([addOnce("link", "/vendor/katex/katex.min.css"), addOnce("link", `/lessons/b2b/b2b-lesson.css?v=${VERSION}`)]);
      if (!(window as unknown as { katex?: unknown }).katex) await addOnce("script", "/vendor/katex/katex.min.js");
      await addOnce("script", `/lessons/b2b/b2b-lesson.js?v=${VERSION}`);
    })().catch((error) => { loading = null; throw error; });
  }
  return loading;
}

export function B2BStage({ blocks, controlsId, onQuizDone }: { blocks: ContentBlock[]; controlsId: string; onQuizDone: (blockId: string) => void }) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const quizRef = useRef(onQuizDone);
  const [failed, setFailed] = useState(false);
  useEffect(() => { quizRef.current = onQuizDone; }, [onQuizDone]);

  useEffect(() => {
    let mounted: B2BMount | null = null;
    let cancelled = false;
    loadLibrary()
      .then(() => {
        const lib = (window as unknown as { B2BLesson?: B2BLib }).B2BLesson;
        const stage = stageRef.current;
        if (cancelled || !lib || !stage) return;
        let scroller: HTMLElement | null = stage.parentElement;
        while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
        mounted = lib.mount(stage, blocks, { ctl: document.getElementById(controlsId), scroller, onQuizDone: (id) => quizRef.current(id) });
      })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; mounted?.destroy(); };
  }, [blocks, controlsId]);

  if (failed) {
    return <p role="alert" className="rounded-xl border border-[#B45309]/30 bg-white px-4 py-3 text-sm">This step could not load. Check your connection and reload the page.</p>;
  }
  return <div ref={stageRef} className="b2bv" />;
}
