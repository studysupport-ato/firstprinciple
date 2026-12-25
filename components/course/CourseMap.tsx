"use client";

import { useEffect, useRef, useState } from "react";

// The course map sits at the top of a course page. Wide screens get the full family tree,
// phones get the same tree as a fold-out list. Each is a static page in public/maps that
// reports its height so the frame never scrolls on its own.
export function CourseMap({ slug }: { slug: string }) {
  const [wide, setWide] = useState<boolean | null>(null);
  const [height, setHeight] = useState(420);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 900px)");
    const update = () => setWide(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.source === "b2b-map-height" && typeof event.data.height === "number") setHeight(Math.max(200, event.data.height));
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  if (wide === null) return <div style={{ height: 420 }} />;
  const src = `/maps/${slug}-${wide ? "tree" : "list"}.html`;
  return (
    <section className="mb-8">
      {wide ? (
        <h2 className="mb-3 font-sans text-[24px] font-black tracking-[-0.02em] text-[#1A1814]">The course map</h2>
      ) : null}
      <iframe
        key={src}
        ref={frame}
        src={src}
        title="Course map"
        className="block w-full rounded-[18px] border-0"
        style={{ height, background: wide ? "#FAF6EC" : "transparent" }}
      />
    </section>
  );
}
