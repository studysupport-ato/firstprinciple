"use client";

import katex from "katex";
import { useLayoutEffect, useRef, useState } from "react";

// A derivative that flips into its integral: "a →differentiate→ b" becomes "b →integrate→ a + C".
// The two ends swap places along arcs while the arrow turns over like a card.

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
    <span className={`eqa-far${integrate ? " eqa-fi" : ""}`}>
      <small>{integrate ? "integrate" : "differentiate"}</small>
      <svg viewBox="0 0 64 12" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 6 H62 M55 1 L62 6 L55 11" />
      </svg>
    </span>
  );
}

type Spot = { a: number; b: number; w: number; c: number };

export function FlipRow({ a, b, result, note, note2, flipped, onFlip }: { a: string; b: string; result?: string; note?: string; note2?: string; flipped: boolean; onFlip: (to: boolean) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const m1 = useRef<HTMLDivElement>(null);
  const m2 = useRef<HTMLDivElement>(null);
  const ia = useRef<HTMLSpanElement>(null);
  const ib = useRef<HTMLSpanElement>(null);
  const iw = useRef<HTMLSpanElement>(null);
  const shown = useRef(flipped);
  const [arrowInt, setArrowInt] = useState(flipped);
  const [settled, setSettled] = useState(flipped);
  const [spots, setSpots] = useState<{ f: Spot; t: Spot } | null>(null);

  const measure = () => {
    const s = stage.current?.getBoundingClientRect();
    if (!s || !m1.current || !m2.current) return null;
    const at = (m: HTMLDivElement, k: string) => {
      const el = m.querySelector(`[data-k="${k}"]`);
      return el ? el.getBoundingClientRect().left - s.left : 0;
    };
    const spot = (m: HTMLDivElement): Spot => ({ a: at(m, "a"), b: at(m, "b"), w: at(m, "w"), c: at(m, "c") });
    return { f: spot(m1.current), t: spot(m2.current) };
  };

  useLayoutEffect(() => {
    const place = () => setSpots(measure());
    place();
    window.addEventListener("resize", place);
    const fonts = (document as Document & { fonts?: { ready: Promise<unknown> } }).fonts;
    fonts?.ready.then(place);
    return () => window.removeEventListener("resize", place);
  }, [a, b]);

  useLayoutEffect(() => {
    if (!spots || shown.current === flipped) return;
    shown.current = flipped;
    const from = flipped ? spots.f : spots.t;
    const to = flipped ? spots.t : spots.f;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const d = reduce ? 1 : 1300;
    const T = (x: number, y: number, extra = "") => `translate(${x}px, calc(-50% + ${y}px))${extra}`;
    setSettled(false);
    ia.current?.animate([{ transform: T(from.a, 0) }, { transform: T((from.a + to.a) / 2, -28, " scale(1.08)"), offset: 0.5 }, { transform: T(to.a, 0) }], { duration: d, easing: "ease-in-out", fill: "forwards" });
    ib.current?.animate([{ transform: T(from.b, 0) }, { transform: T((from.b + to.b) / 2, 28, " scale(1.08)"), offset: 0.5 }, { transform: T(to.b, 0) }], { duration: d, easing: "ease-in-out", fill: "forwards" });
    const wa = iw.current?.animate([{ transform: T(from.w, 0, " rotateX(0deg)") }, { transform: T((from.w + to.w) / 2, 0, " rotateX(90deg)"), offset: 0.5 }, { transform: T(to.w, 0, " rotateX(0deg)") }], { duration: d, easing: "ease-in-out", fill: "forwards" });
    const half = window.setTimeout(() => setArrowInt(flipped), d / 2);
    if (wa) wa.onfinish = () => setSettled(flipped);
    else setSettled(flipped);
    return () => window.clearTimeout(half);
  }, [flipped, spots]);

  const A = <span className="bl" dangerouslySetInnerHTML={{ __html: tex(a) }} />;
  const B = <span className="hl" dangerouslySetInnerHTML={{ __html: tex(b) }} />;
  const C = <span dangerouslySetInnerHTML={{ __html: tex("+\\,C") }} />;
  const cur = shown.current ? spots?.t : spots?.f;
  const pos = (x?: number) => (x === undefined ? { opacity: 0 } : { transform: `translate(${x}px, -50%)` });

  return (
    <div className="eqa-flip">
      <div className="eqa-fstage" ref={stage}>
        <div className="eqa-meas" ref={m1}>
          <span data-k="a">{A}</span>
          <span data-k="w"><Arrow integrate={false} /></span>
          <span data-k="b">{B}</span>
        </div>
        <div className="eqa-meas" ref={m2}>
          <span data-k="b">{B}</span>
          <span data-k="w"><Arrow integrate /></span>
          <span data-k="a">{A}</span>
          <span data-k="c">{C}</span>
        </div>
        <span className="eqa-fit" ref={ia} style={pos(cur?.a)}>{A}</span>
        <span className="eqa-fit" ref={iw} style={pos(cur?.w)}><Arrow integrate={arrowInt} /></span>
        <span className="eqa-fit" ref={ib} style={pos(cur?.b)}>{B}</span>
        <span className="eqa-fit eqa-fc" style={{ ...pos(spots?.t.c), opacity: settled ? 1 : 0 }}>{C}</span>
      </div>
      {result && <div className={`eqa-fres${settled ? " eqa-on" : ""}`} dangerouslySetInnerHTML={{ __html: display(result) }} />}
      {(note || note2) && <p className="eqa-fnote" dangerouslySetInnerHTML={{ __html: (settled ? note2 : note) ?? "" }} />}
      <div className="eqa-seg" role="group" aria-label="Flip between differentiation and integration">
        <button type="button" aria-pressed={!flipped} onClick={() => onFlip(false)}>Differentiate</button>
        <span aria-hidden="true">⇄</span>
        <button type="button" aria-pressed={flipped} onClick={() => onFlip(true)}>Integrate</button>
      </div>
    </div>
  );
}
