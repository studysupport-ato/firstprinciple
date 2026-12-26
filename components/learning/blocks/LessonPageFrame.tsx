"use client";

import { useEffect, useRef, useState } from "react";

// A lesson page kept in public/lessons, shown inside the lesson at its own full height.
// Only same-site pages under /lessons/ are allowed.
export function LessonPageFrame({ page, title }: { page: string; title?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(560);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.source === "b2b-page-height" && typeof event.data.height === "number") setHeight(Math.max(240, event.data.height));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (!/^\/lessons\/[\w/-]+\.html(\?[\w=&-]+)?$/.test(page)) return null;
  return <iframe ref={frame} src={page} title={title ?? "Lesson visual"} className="block w-full rounded-2xl border-0" style={{ height }} />;
}
