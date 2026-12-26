"use client";

import katex from "katex";
import { inlineTex } from "./inlineTex";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

// The D/I table for integration by parts: one column is differentiated down, the other is
// integrated down, and each D entry is multiplied by the I entry one row below it (the
// diagonal arrows), with signs + − + − in turn. A "stop" row ends with a straight arrow:
// that last product is left as an integral instead.

function tex(t: string) {
  try {
    return katex.renderToString(t, { throwOnError: false, strict: false });
  } catch {
    return t;
  }
}
function display(t: string) {
  try {
    return katex.renderToString(t, { displayMode: true, throwOnError: false, strict: false });
  } catch {
    return t;
  }
}

type Line = { x1: number; y1: number; x2: number; y2: number; sign: string; straight: boolean };

export function DiTableRow({ d, i, stop, result, note, run }: { d: string[]; i: string[]; stop?: boolean; result?: string; note?: string; run: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [n, setN] = useState(99);
  const rows = Math.max(d.length, i.length);
  const arrows = stop ? rows : rows - 1;
  const sign = (k: number) => (k % 2 === 0 ? "+" : "−");

  const measure = () => {
    const b = box.current;
    if (!b) return;
    const r = b.getBoundingClientRect();
    const cell = (col: string, k: number) => b.querySelector(`[data-c="${col}${k}"]`)?.getBoundingClientRect();
    const out: Line[] = [];
    for (let k = 0; k < arrows; k++) {
      const straight = Boolean(stop) && k === rows - 1;
      const a = cell("d", k);
      const z = cell("i", straight ? k : k + 1);
      if (!a || !z) continue;
      const y1 = a.top - r.top + a.height * (straight ? 0.62 : 0.62);
      const y2 = z.top - r.top + z.height * (straight ? 0.62 : 0.32);
      out.push({ x1: a.right - r.left + 4, y1, x2: z.left - r.left - 6, y2, sign: sign(k), straight });
    }
    setLines(out);
  };

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d.join("|"), i.join("|"), stop]);

  const timers = useRef<number[]>([]);
  const play = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setN(0);
    for (let k = 1; k <= arrows + 1; k++) timers.current.push(window.setTimeout(() => setN(k), k * 1100));
  };
  useEffect(() => {
    play();
    const own = timers.current;
    return () => own.forEach((t) => window.clearTimeout(t));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  return (
    <div className="eqa-di">
      <div className="eqa-di-grid" ref={box}>
        <div className="eqa-di-h">
          <span>Sign</span>
          <span>
            <b>D</b> differentiate ↓
          </span>
          <span>
            <b>I</b> integrate ↓
          </span>
        </div>
        {Array.from({ length: rows }, (_, k) => (
          <div className="eqa-di-r" key={k}>
            <span className="eqa-di-s">{k < arrows ? sign(k) : ""}</span>
            <span data-c={`d${k}`} className={`eqa-di-c eqa-di-d${k < n ? " eqa-hot" : ""}`} dangerouslySetInnerHTML={{ __html: tex(d[k] ?? "") }} />
            <span data-c={`i${k}`} className="eqa-di-c eqa-di-i" dangerouslySetInnerHTML={{ __html: tex(i[k] ?? "") }} />
          </div>
        ))}
        <svg className="eqa-di-svg" aria-hidden="true">
          <defs>
            <marker id="di-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M0 0L10 5L0 10z" fill="currentColor" />
            </marker>
          </defs>
          {lines.map((l, k) => (
            <g key={k} className={`eqa-di-a${k < n ? " eqa-on" : ""}${l.straight ? " eqa-di-st" : ""}`}>
              <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} markerEnd="url(#di-head)" />
              <text x={l.straight ? l.x1 + 26 : (l.x1 + l.x2) / 2} y={l.straight ? l.y1 - 8 : (l.y1 + l.y2) / 2 - 8} textAnchor="middle">
                {l.straight ? `${l.sign} ∫` : l.sign}
              </text>
            </g>
          ))}
        </svg>
      </div>
      {note && <p className="eqa-di-note" dangerouslySetInnerHTML={{ __html: inlineTex(note) }} />}
      {result && <div className={`eqa-fres${n > arrows ? " eqa-on" : ""}`} dangerouslySetInnerHTML={{ __html: display(result) }} />}
      <button type="button" className="eqa-replay" onClick={play}>
        Replay the table
      </button>
    </div>
  );
}
