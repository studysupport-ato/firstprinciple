"use client";

import katex from "katex";
import { inlineTex } from "./inlineTex";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { FlipRow } from "./FlipRow";
import { ProcedureRow } from "./ProcedureRow";
import { DiTableRow } from "./DiTableRow";
import { TermRow } from "./TermRow";
import type { EquationPick, EquationRow, EquationsBlock as EquationsBlockData } from "@/lib/content/types/lesson";

// Maths animated straight onto the lesson page. Lines appear one at a time; with the voice on,
// each line waits for its clip to finish. An optional grid shows a hand covering one cell while
// two others light up, and an "explore" step lets students tap cells to see results.

const katexOptions = {
  displayMode: true,
  throwOnError: false,
  strict: false as const,
  trust: (context: { command: string }) => context.command === "\\htmlClass",
};

function renderTex(tex: string, display = true) {
  try {
    return katex.renderToString(tex, { ...katexOptions, displayMode: display });
  } catch {
    return tex;
  }
}

const GAP_MS = 900;
const VOICE_GAP_MS = 350;

function PickPanel({ names, picks, fallback }: { names: string[]; picks?: Record<string, EquationPick>; fallback?: EquationPick }) {
  if (names.length === 0) return <p className="eqa-hint">Nothing picked yet.</p>;
  const pick = picks?.[[...names].sort().join(",")] ?? fallback;
  if (!pick) return null;
  return (
    <div className="eqa-pop">
      <div className="eqa-pk">{names.length === 1 ? "You picked" : "You multiplied"}</div>
      <div className="eqa-eq eqa-big" dangerouslySetInnerHTML={{ __html: renderTex(pick.title) }} />
      <div className="eqa-part">
        <h4>Derivative</h4>
        {pick.derivative && <div className="eqa-eq" dangerouslySetInnerHTML={{ __html: renderTex(pick.derivative) }} />}
        {pick.derivativeNote && <p className="eqa-no" dangerouslySetInnerHTML={{ __html: inlineTex(pick.derivativeNote) }} />}
      </div>
      <div className="eqa-part">
        <h4>Integral</h4>
        {pick.integral && <div className="eqa-eq" dangerouslySetInnerHTML={{ __html: renderTex(pick.integral) }} />}
        {pick.integralNote && <p className="eqa-no" dangerouslySetInnerHTML={{ __html: inlineTex(pick.integralNote) }} />}
        {pick.ok && <p className="eqa-ok">{pick.ok}</p>}
      </div>
    </div>
  );
}

export function EquationsBlock({ title, intro, grid, steps, picks, pickFallback, caveat, audio, rules }: EquationsBlockData) {
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voice, setVoice] = useState(Boolean(audio));
  const [picked, setPicked] = useState<string[]>([]);
  const [handPos, setHandPos] = useState<{ x: number; y: number } | null>(null);
  const [litOn, setLitOn] = useState(false);
  const [speaking, setSpeaking] = useState(-1);
  const [flips, setFlips] = useState<Record<number, boolean>>({});
  const run = useRef(0);
  const timers = useRef<number[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const gestured = useRef(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const current = steps[step];

  const clear = useCallback(() => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
    run.current += 1;
    try {
      audioRef.current?.pause();
    } catch {
      /* ignore */
    }
  }, []);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const playClip = useCallback(
    (src: string, done: () => void, cap = 8000) => {
      let finished = false;
      const end = () => {
        if (!finished) {
          finished = true;
          done();
        }
      };
      try {
        const el = audioRef.current ?? new Audio();
        audioRef.current = el;
        el.pause();
        el.src = src;
        el.onended = end;
        el.onerror = end;
        el.onloadedmetadata = () => {
          if (Number.isFinite(el.duration)) later(end, el.duration * 1000 + 1200);
        };
        const p = el.play();
        if (p && typeof p.catch === "function") p.catch(end);
        later(end, cap);
      } catch {
        end();
      }
    },
    [],
  );

  // Reveal the current step's rows one by one.
  useEffect(() => {
    clear();
    const my = run.current;
    if (current.explore) setPicked([]);
    setSpeaking(-1);
    setFlips({});
    const flipRows = current.rows.map((r, j) => (r.k === "fl" ? j : -1)).filter((j) => j >= 0);
    // Not playing: show the whole step at once, so everything can be read without the voice.
    if (!playing) {
      setShown(current.rows.length);
      flipRows.forEach((j, n) => later(() => setFlips((f) => ({ ...f, [j]: true })), 1300 + n * 1800));
      if (current.cover) later(() => setLitOn(true), 500);
      else setLitOn(false);
      return clear;
    }
    setShown(0);
    setLitOn(false);
    const start = current.cover ? 1100 : 150;
    if (current.cover) later(() => setLitOn(true), 800);
    const total = current.rows.length;
    const reveal = (j: number) => {
      if (my !== run.current) return;
      if (j >= total) {
        if (playing) later(() => (step < steps.length - 1 ? setStep(step + 1) : setPlaying(false)), 1400);
        return;
      }
      setShown(j + 1);
      const row = current.rows[j];
      const speak = voice && audio && gestured.current;
      const afterFlip = () => {
        if (row.k !== "fl") return later(() => reveal(j + 1), speak ? VOICE_GAP_MS : GAP_MS);
        later(() => {
          if (my !== run.current) return;
          setFlips((f) => ({ ...f, [j]: true }));
          later(() => {
            if (speak && row.say2) {
              setSpeaking(j);
              playClip(`${audio}/${step}-${j}b.mp3`, () => {
                setSpeaking(-1);
                later(() => reveal(j + 1), VOICE_GAP_MS);
              }, 2500 + row.say2.split(" ").length * 520);
            } else later(() => reveal(j + 1), GAP_MS);
          }, 1500);
        }, 600);
      };
      if (speak && row.say) {
        setSpeaking(j);
        playClip(`${audio}/${step}-${j}.mp3`, () => {
          setSpeaking(-1);
          afterFlip();
        }, 2500 + row.say.split(" ").length * 520);
      } else if (row.k === "fl") afterFlip();
      else later(() => reveal(j + 1), GAP_MS);
    };
    later(() => reveal(0), start);
    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, playing, voice]);

  // Move the hand over the covered cell.
  useLayoutEffect(() => {
    const place = () => {
      if (!current.cover || !wrapRef.current) return setHandPos(null);
      const cell = cellRefs.current[`${current.cover[0]}-${current.cover[1]}`];
      if (!cell) return setHandPos(null);
      const w = wrapRef.current.getBoundingClientRect();
      const b = cell.getBoundingClientRect();
      setHandPos({ x: b.left - w.left + b.width / 2 - 32, y: b.top - w.top + b.height / 2 - 30 });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [current]);

  const go = (to: number) => {
    gestured.current = true;
    setPlaying(false);
    setStep(Math.max(0, Math.min(steps.length - 1, to)));
  };

  const onPlay = () => {
    gestured.current = true;
    if (playing) {
      setPlaying(false);
      clear();
      return;
    }
    if (step === steps.length - 1 && shown >= current.rows.length && !current.explore) setStep(0);
    setPlaying(true);
  };

  const tapCell = (key: string) => {
    if (!current.explore) return;
    setPicked((prev) => {
      if (prev.includes(key)) return prev.filter((k) => k !== key);
      const next = [...prev, key];
      return next.length > 2 ? next.slice(1) : next;
    });
  };

  const cellName = (key: string) => {
    const [r, c] = key.split("-").map(Number);
    return grid?.rows[r]?.cells[c] ?? "";
  };

  const rowsHtml = useMemo(() => current.rows.map((row) => (row.k === "ln" && row.tex ? renderTex(row.tex) : "")), [current]);

  const renderRow = (row: EquationRow, j: number) => {
    const on = j < shown;
    const dim = row.dim && j < shown - 1;
    const cls = `eqa-row eqa-${row.k}${on ? " eqa-on" : ""}${dim && playing ? " eqa-dim" : ""}${row.sep ? " eqa-sep" : ""}${speaking === j ? " eqa-speak" : ""}`;
    if (row.k === "ln") return <div key={j} className={cls} dangerouslySetInnerHTML={{ __html: rowsHtml[j] }} />;
    if (row.k === "fl" && row.a && row.b)
      return (
        <div key={`${step}-${j}`} className={cls}>
          <FlipRow a={row.a} b={row.b} result={row.result} note={row.note} note2={row.note2} flipped={Boolean(flips[j])} onFlip={(to) => setFlips((f) => ({ ...f, [j]: to }))} />
        </div>
      );
    if (row.k === "tm" && row.parts)
      return (
        <div key={`${step}-${j}`} className={cls}>
          <TermRow parts={row.parts} verdict={row.verdict} verdictOk={row.verdictOk} run={playing ? (j < shown ? 1 : 0) : 0} />
        </div>
      );
    if (row.k === "di" && row.d && row.i)
      return (
        <div key={`${step}-${j}`} className={cls}>
          <DiTableRow d={row.d} i={row.i} stop={row.stop} result={row.result} note={row.note} run={playing ? (j < shown ? 1 : 0) : 0} />
        </div>
      );
    if (row.k === "pr" && row.lines)
      return (
        <div key={`${step}-${j}`} className={cls}>
          <ProcedureRow lines={row.lines} run={playing ? (j < shown ? 1 : 0) : 0} />
        </div>
      );
    if (row.k === "tx") return <div key={j} className={cls} dangerouslySetInnerHTML={{ __html: inlineTex(row.txt ?? "") }} />;
    if (row.k === "cv" && caveat)
      return (
        <div key={j} className={cls}>
          <div className="eqa-yes">
            <h3>cover these ✓</h3>
            {caveat.yes.map((t) => (
              <p key={t} dangerouslySetInnerHTML={{ __html: renderTex(t, false) }} />
            ))}
          </div>
          <div className="eqa-not">
            <h3>not these ✗</h3>
            {caveat.no.map((t) => (
              <p key={t} dangerouslySetInnerHTML={{ __html: renderTex(t, false) }} />
            ))}
          </div>
        </div>
      );
    if (row.k === "ex")
      return (
        <div key={`${j}-${picked.join("|")}`} className={cls}>
          <PickPanel names={picked.map(cellName)} picks={picks} fallback={pickFallback} />
        </div>
      );
    return null;
  };

  const rulesCard = rules ? (
    <details className="eqa-rules" open>
      <summary>{rules.title}</summary>
      <ol>
        {rules.items.map((item, i) => (
          <li key={i} dangerouslySetInnerHTML={{ __html: item.replace(/\$([^$]+)\$/g, (_, t: string) => renderTex(t, false)) }} />
        ))}
      </ol>
    </details>
  ) : null;

  return (
    <div className={`eqa${rules ? " eqa-hasrules" : ""}`}>
      {rulesCard}
      <div className="eqa-main">
      {title && <h3 className="eqa-title">{title}</h3>}
      {intro && <p className="eqa-intro" dangerouslySetInnerHTML={{ __html: inlineTex(intro) }} />}
      {grid && (
        <div className="eqa-wrap" ref={wrapRef}>
          <div className="eqa-grid" style={{ gridTemplateColumns: `72px repeat(${grid.rows[0]?.cells.length ?? 3}, minmax(0,1fr))` }}>
            {grid.rows.map((gr, r) => [
              <div key={`l${r}`} className={`eqa-lab${r ? " eqa-rsep" : ""}`}>
                {gr.label}
              </div>,
              ...gr.cells.map((cell, c) => {
                const key = `${r}-${c}`;
                const covering = current.cover && current.cover[0] === r;
                const lit = litOn && current.lit?.includes(key);
                const fade = current.cover && !covering;
                const pick = picked.includes(key);
                return (
                  <div
                    key={key}
                    ref={(el) => {
                      cellRefs.current[key] = el;
                    }}
                    role={current.explore ? "button" : undefined}
                    tabIndex={current.explore ? 0 : undefined}
                    onClick={() => tapCell(key)}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && tapCell(key)}
                    className={`eqa-cell${r ? " eqa-rsep" : ""}${gr.co ? " eqa-co" : ""}${lit ? " eqa-lit" : ""}${fade ? " eqa-fade" : ""}${current.explore ? " eqa-tap" : ""}${pick ? " eqa-pick" : ""}`}
                  >
                    {cell}
                  </div>
                );
              }),
            ])}
          </div>
          <svg className="eqa-hand" viewBox="-40 -70 100 110" aria-hidden="true" style={handPos ? { opacity: 1, transform: `translate(${handPos.x}px,${handPos.y}px)` } : { opacity: 0 }}>
            <g fill="#E9C9A5" stroke="#B98A62" strokeWidth="2">
              <rect x="-30" y="-58" width="14" height="48" rx="7" />
              <rect x="-14" y="-66" width="14" height="56" rx="7" />
              <rect x="2" y="-63" width="14" height="53" rx="7" />
              <rect x="18" y="-54" width="13" height="44" rx="7" />
              <rect x="-34" y="-22" width="68" height="56" rx="18" />
              <rect x="24" y="-14" width="30" height="14" rx="7" transform="rotate(-28 24 -7)" />
            </g>
          </svg>
        </div>
      )}
      <div className="eqa-stage" aria-live="polite">
        {current.rows.map(renderRow)}
      </div>
      <div className="eqa-ctl">
        <button type="button" onClick={() => go(step - 1)} disabled={step === 0}>
          ‹ Back
        </button>
        <button type="button" onClick={onPlay}>
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className="eqa-next" onClick={() => go(step + 1)} disabled={step === steps.length - 1}>
          Next ›
        </button>
        {audio && (
          <button type="button" aria-pressed={voice} onClick={() => setVoice((v) => !v)}>
            Voice: {voice ? "on" : "off"}
          </button>
        )}
      </div>
      <p className="eqa-help">{playing ? "Playing with voice. Pause shows the whole step." : "Everything for this step is shown. Press Play to hear it explained line by line."}</p>
      <p className="eqa-count">
        STEP {step + 1} OF {steps.length}
      </p>
      </div>
    </div>
  );
}
