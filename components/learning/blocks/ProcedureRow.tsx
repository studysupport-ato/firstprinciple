"use client";

import katex from "katex";
import { inlineTex } from "./inlineTex";
import { useEffect, useRef, useState } from "react";

// The working behind an answer: each line appears under the last, with the reason for the move
// beside the arrow between them. It plays through once by itself; Replay runs it again.

function tex(t: string) {
  try {
    return katex.renderToString(t, { displayMode: true, throwOnError: false, strict: false, trust: (c: { command: string }) => c.command === "\\htmlClass" });
  } catch {
    return t;
  }
}

export function ProcedureRow({ lines, run }: { lines: { tex: string; why?: string }[]; run: number }) {
  const [n, setN] = useState(lines.length);
  const timers = useRef<number[]>([]);
  const play = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setN(1);
    for (let i = 2; i <= lines.length; i++) timers.current.push(window.setTimeout(() => setN(i), (i - 1) * 1300));
  };
  useEffect(() => {
    play();
    const own = timers.current;
    return () => own.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);
  return (
    <div className="eqa-proc">
      {lines.map((line, i) => (
        <div key={i} className={`eqa-pline${i < n ? " eqa-on" : ""}${i === n - 1 ? " eqa-pnew" : ""}`}>
          {i > 0 && (
            <div className="eqa-pwhy">
              <span aria-hidden="true">↓</span> <span dangerouslySetInnerHTML={{ __html: inlineTex(line.why ?? "") }} />
            </div>
          )}
          <div className="eqa-eq" dangerouslySetInnerHTML={{ __html: tex(line.tex) }} />
        </div>
      ))}
      <button type="button" className="eqa-replay" onClick={play}>
        Replay the working
      </button>
    </div>
  );
}
