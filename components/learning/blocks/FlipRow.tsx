"use client";

import katex from "katex";
import { inlineTex } from "./inlineTex";
import { useEffect, useState } from "react";

// A derivative and its integral on one line: the arrow turns round to switch between them.

function tex(t: string) {
  try {
    return katex.renderToString(t, { throwOnError: false, strict: false, trust: (c: { command: string }) => c.command === "\\htmlClass" });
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

function Arrow({ integrate }: { integrate: boolean }) {
  return (
    <span className={`eqa-far eqa-fturn${integrate ? " eqa-fi eqa-fleft" : ""}`}>
      <small key={integrate ? "i" : "d"} className="eqa-flabel">{integrate ? "integrate" : "differentiate"}</small>
      <svg viewBox="0 0 64 12" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6 H62 M55 1 L62 6 L55 11" />
      </svg>
    </span>
  );
}

// The two ends stay where they are. Only the arrow turns round and its word changes:
// "a  —differentiate→  b"  becomes  "a + C  ←integrate—  b".
export function FlipRow({ a, b, result, note, note2, flipped, onFlip }: { a: string; b: string; result?: string; note?: string; note2?: string; flipped: boolean; onFlip: (to: boolean) => void }) {
  const [settled, setSettled] = useState(flipped);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(() => setSettled(flipped), reduce ? 0 : 700);
    return () => window.clearTimeout(t);
  }, [flipped]);

  return (
    <div className="eqa-flip">
      <div className="eqa-fline">
        <span className="bl" dangerouslySetInnerHTML={{ __html: tex(a) }} />
        <span className={`eqa-fc2${flipped ? " eqa-on" : ""}`} dangerouslySetInnerHTML={{ __html: tex("+\\,C") }} />
        <Arrow integrate={flipped} />
        <span className="hl" dangerouslySetInnerHTML={{ __html: tex(b) }} />
      </div>
      {result && <div className={`eqa-fres${settled ? " eqa-on" : ""}`} dangerouslySetInnerHTML={{ __html: display(result) }} />}
      {(note || note2) && <p className="eqa-fnote" dangerouslySetInnerHTML={{ __html: inlineTex((settled ? note2 : note) ?? "") }} />}
      <div className="eqa-seg" role="group" aria-label="Flip between differentiation and integration">
        <button type="button" aria-pressed={!flipped} onClick={() => onFlip(false)}>Differentiate</button>
        <span aria-hidden="true">⇄</span>
        <button type="button" aria-pressed={flipped} onClick={() => onFlip(true)}>Integrate</button>
      </div>
    </div>
  );
}
