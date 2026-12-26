"use client";

import katex from "katex";
import { inlineTex } from "./inlineTex";
import { useEffect, useRef, useState } from "react";

// An equation tested term by term: each checked term gets an arrow, a ✓ or ✗, and a short reason,
// one at a time, then the verdict. Replay runs it again.

function tex(t: string) {
  try {
    return katex.renderToString(t, { throwOnError: false, strict: false, trust: (c: { command: string }) => c.command === "\\htmlClass" });
  } catch {
    return t;
  }
}

export function TermRow({ parts, verdict, verdictOk, run }: { parts: { tex: string; ok?: boolean; why?: string }[]; verdict?: string; verdictOk?: boolean; run: number }) {
  const checked = parts.map((p, i) => (p.ok === undefined ? -1 : i)).filter((i) => i >= 0);
  const [n, setN] = useState(checked.length + 1);
  const timers = useRef<number[]>([]);
  const play = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setN(0);
    for (let i = 1; i <= checked.length + 1; i++) timers.current.push(window.setTimeout(() => setN(i), i * 1100));
  };
  useEffect(() => {
    play();
    const own = timers.current;
    return () => own.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);
  return (
    <div className="eqa-terms">
      <div className="eqa-tline">
        {parts.map((p, i) => {
          const k = checked.indexOf(i);
          const shown = k >= 0 && k < n;
          return (
            <div key={i} className={`eqa-term${p.ok === undefined ? " eqa-op" : ""}${shown ? (p.ok ? " eqa-tok" : " eqa-tbad") : ""}${k === n - 1 ? " eqa-tnew" : ""}`}>
              <span className="eqa-tex" dangerouslySetInnerHTML={{ __html: tex(p.tex) }} />
              {p.ok !== undefined && (
                <span className={`eqa-tag${shown ? " eqa-on" : ""}`}>
                  <span className="eqa-arrow" aria-hidden="true">↑</span>
                  <b>{p.ok ? "✓" : "✗"}</b> <span dangerouslySetInnerHTML={{ __html: inlineTex(p.why ?? "") }} />
                </span>
              )}
            </div>
          );
        })}
      </div>
      {verdict && <p className={`eqa-verdict${n > checked.length ? " eqa-on" : ""}${verdictOk ? " eqa-vok" : " eqa-vbad"}`}>{verdict}</p>}
      <button type="button" className="eqa-replay" onClick={play}>
        Test it again
      </button>
    </div>
  );
}
