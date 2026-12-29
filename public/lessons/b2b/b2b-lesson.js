// Lesson player in the agreed format. Turns each lesson's stored blocks into one-idea screens.
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const KT = (t, d) => {
    try {
      return katex.renderToString(t, { throwOnError: false, displayMode: !!d, strict: false, trust: (c) => c.command === "\\htmlClass" });
    } catch (e) {
      return t;
    }
  };
  // turn $...$ left in any text into maths
  const dollars = (root) => {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/\$[^$]+\$/.test(n.nodeValue) && !n.parentElement.closest(".katex,script,style") ? 1 : 2) });
    const ns = []; while (tw.nextNode()) ns.push(tw.currentNode);
    ns.forEach((n) => {
      const f = document.createDocumentFragment();
      n.nodeValue.split(/(\$[^$]+\$)/).forEach((p) => {
        if (/^\$[^$]+\$$/.test(p)) { const s = document.createElement("span"); s.dataset.tex = p.slice(1, -1); f.appendChild(s); }
        else if (p) f.appendChild(document.createTextNode(p));
      });
      n.replaceWith(f);
    });
  };
  const fill = (root) => (dollars(root), root).querySelectorAll("[data-tex]").forEach((el) => (el.innerHTML = KT(el.dataset.tex, el.classList.contains("math"))));
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const M = (t) => `<div class="math" data-tex="${esc(t)}"></div>`;
  const I = (t) => `<span data-tex="${esc(t)}"></span>`;
  // inline markdown: **bold**, $tex$
  const inl = (s) =>
    esc(s)
      .replace(/\$([^$]+)\$/g, (_, t) => `<span data-tex="${t}"></span>`)
      .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  function md(src) {
    const L = src.replace(/\r/g, "").split("\n");
    let out = "", i = 0;
    while (i < L.length) {
      const l = L[i];
      if (l.trim().startsWith("|") && L[i + 1] && /^\s*\|?\s*:?-{3,}/.test(L[i + 1])) {
        const row = (x) => x.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
        const head = row(l);
        i += 2;
        let body = "";
        while (i < L.length && L[i].trim().startsWith("|")) {
          const r = row(L[i]);
          if (/^\*\*[^*]+\*\*$/.test(r[0]) && r.slice(1).every((c) => !c)) body += `<tr class="g"><td colspan="${head.length}">${inl(r[0].replace(/\*\*/g, ""))}</td></tr>`;
          else body += `<tr>${head.map((_, k) => `<td>${inl(r[k] ?? "")}</td>`).join("")}</tr>`;
          i++;
        }
        out += `<div class="tblwrap"><table class="tbl"><tr>${head.map((h) => `<th>${inl(h.replace(/\$/g, "").replace(/f\(x\)/, "Function"))}</th>`).join("")}</tr>${body}</table></div>`;
        continue;
      }
      if (l.trim()) out += `<p class="note">${inl(l)}</p>`;
      i++;
    }
    return out;
  }

  let T = [];
  const later = (f, ms) => T.push(setTimeout(f, ms));
  const stopT = () => { T.forEach(clearTimeout); T = []; };
  const draw = (svg, d, col, ms = 800, dash) => {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    p.setAttribute("stroke", col);
    svg.appendChild(p);
    const L = p.getTotalLength();
    p.style.strokeDasharray = L;
    p.style.strokeDashoffset = L;
    p.getBoundingClientRect();
    p.style.transition = `stroke-dashoffset ${ms}ms ease`;
    p.style.strokeDashoffset = 0;
    if (dash) later(() => (p.style.strokeDasharray = "6 5"), ms + 20);
    return p;
  };

  // split "\frac{d}{dx} A = B" into A and B (first = at brace depth 0)
  function dsplit(t) {
    const m = t.match(/^\\frac\{d\}\{dx\}\\?,?\s*(.*)$/);
    if (!m) return null;
    const rest = m[1];
    let d = 0;
    for (let i = 0; i < rest.length; i++) {
      const c = rest[i];
      if (c === "{") d++;
      else if (c === "}") d--;
      else if (c === "=" && d === 0) return [rest.slice(0, i).trim(), rest.slice(i + 1).trim()];
    }
    return null;
  }
  const ARROW = (word, cls) => `<span class="arr w ${cls || ""}"><span>${word}</span><svg viewBox="0 0 80 14"><path d="M0 7H78M70 1L78 7L70 13"/></svg></span>`;
  // one maths line that writes itself in; derivatives become  A —differentiate→ B
  const W = (t) => {
    const ab = dsplit(t);
    if (ab) return `<div class="dline"><span class="w" data-tex="${esc(ab[0])}"></span>${ARROW("differentiate")}<span class="w" data-tex="${esc(ab[1])}"></span></div>`;
    return `<div class="math w" data-tex="${esc(t)}"></div>`;
  };

  // ---------- screen builders (each returns {html, mount?, say})
  const S = {};
  S.note = (txt, tex, say) => ({ say, html: `${txt ? `<p class="note">${txt}</p>` : ""}${tex ? M(tex) : ""}` });
  S.md = (src, say) => ({ solo: /\|/.test(src), say, html: md(src) });
  S.rows = (rows, ctx) => {
    // a step with plain words and lines: note on top, equation underneath
    let h = "";
    const says = [];
    rows.forEach((r) => {
      if (r.say) says.push(r.say);
      if (r.k === "tx") h += `<p class="note w">${r.txt}</p>`;
      else if (r.k === "ln") h += W(r.tex);
    });
    return { say: says.join(" "), html: h };
  };
  S.flip = (r, opt = {}) => {
    const after = (r.note2 || "").replace(/^Flipped:[^.]*\.\s*/, "");
    return {
      say: [r.say, r.say2].filter(Boolean).join(" "),
      html: `<div class="flipbox"><div class="flip"><span class="bl" data-tex="${esc(r.a)}"></span><span class="fc" data-tex="+\\,C"></span><span class="arr"><span class="aw">differentiate</span><svg viewBox="0 0 80 14"><path d="M0 7H78M70 1L78 7L70 13"/></svg></span><span data-tex="${esc(r.b)}"></span></div><div class="seg"><span data-f="0">Differentiate</span><span data-f="1">Integrate</span></div><div class="fres">${r.result ? `<div class="final">${M(r.result)}</div>` : ""}</div><p class="note fnote2">${after}</p></div>`,
      mount(root) {
        const box = root.querySelector(".flipbox");
        if (!box) return;
        const set = (f) => {
          box.querySelector(".arr").classList.toggle("i", f);
          box.querySelector(".aw").textContent = f ? "integrate" : "differentiate";
          box.querySelector(".fc").classList.toggle("on", f);
          box.querySelector(".fres").classList.toggle("on", f);
          box.querySelector(".fnote2").classList.toggle("on", f);
          box.querySelectorAll(".seg>span").forEach((s) => s.classList.toggle("on", +s.dataset.f === +f));
        };
        box.querySelectorAll(".seg>span").forEach((s) => (s.onclick = () => set(s.dataset.f === "1")));
        if (opt.settled) set(true);
        else { set(false); later(() => { if (box.isConnected) set(true); }, 1800); }
      },
    };
  };
  S.work = (rows, lead) => {
    const says = [];
    let h = lead || "";
    let n = 0;
    rows.forEach((r) => {
      if (r.say) says.push(r.say);
      if (r.k === "tx") h += `<p class="note">${r.txt}</p>`;
      else if (r.k === "ln") h += M(r.tex);
      else if (r.k === "pr") {
        h += `<div class="work">${r.lines
          .map((l, j) => `<div class="wstep" data-w="${j}"><span class="n">${++n}</span><div>${l.why ? `<p class="note wy">${inl(l.why)}</p>` : ""}${M(l.tex)}</div></div>`)
          .join("")}</div>`;
      }
    });
    return {
      say: says.join(" "),
      html: h,
      mount(root) {
        const ws = [...root.querySelectorAll(".wstep")];
        ws.forEach((w, j) => { w.classList.toggle("on", j === 0); });
        ws.forEach((w, j) => j && later(() => w.classList.add("on"), j * 1300));
      },
    };
  };
  S.di = (r, lead) => {
    const rows = Math.max(r.d.length, r.i.length), nArr = r.stop ? rows : rows - 1;
    const sign = (k) => (k % 2 ? "-" : "+");
    const terms = [];
    for (let k = 0; k < nArr; k++) {
      const straight = r.stop && k === rows - 1;
      terms.push(straight ? `${sign(k)}\\int\\left(${r.d[k]}\\right)\\left(${r.i[k]}\\right)dx` : `${sign(k)}\\,\\left(${r.d[k]}\\right)\\left(${r.i[k + 1]}\\right)`);
    }
    const zero = !r.stop && r.d[rows - 1] === "0";
    if (zero) terms.push(`${sign(rows - 1)}\\int 0\\cdot\\left(${r.i[rows - 1]}\\right)dx\\;(=0)`);
    const start = r.result ? r.result.split("=")[0] + "=" : "";
    return {
      solo: true,
      say: r.say,
      html: `${lead || ""}<div class="diwrap"><div class="di" id="di"><div class="h">Sign</div><div class="h">D</div><div class="h">I</div>${Array.from({ length: rows }, (_, k) => `<div class="s">${k < nArr || zero ? (k % 2 ? "−" : "+") : ""}</div><div class="bl" data-c="d${k}" data-tex="${esc(r.d[k])}"></div><div class="gr" data-c="i${k}" data-tex="${esc(r.i[k])}"></div>`).join("")}<svg></svg></div>
      <div class="form"><div class="oneline">${start ? `<span class="tm on" data-tex="${esc(start)}"></span>` : ""}${terms.map((t, k) => `<span class="tm${zero && k === terms.length - 1 ? " zero" : ""}" data-tex="${esc(t)}"></span>`).join("")}</div>${zero ? `<p class="tm stopnote">The ${I("D")} column reached ${I("0")}, so the last row adds nothing. Stop.</p>` : ""}${r.result ? `<div class="oneline fin"><span class="tm" data-tex="${esc("=" + r.result.split("=").slice(1).join("="))}"></span></div>` : ""}${r.note ? `<p class="tm dinote">${r.note}</p>` : ""}</div></div><button class="replay" id="rp">Replay</button>`,
      mount() {
        const run = () => {
          stopT();
          const box = $("#di");
          if (!box) return;
          const svg = box.querySelector("svg");
          svg.innerHTML = "";
          const tms = [...document.querySelectorAll(".form .tm")];
          tms.forEach((t, j) => t.classList.toggle("on", j === 0 && !!start));
          const rr = box.getBoundingClientRect();
          const c = (id) => { const el = box.querySelector(`[data-c="${id}"]`); return (el.querySelector(".katex") || el).getBoundingClientRect(); };
          const lit = (ids) => { box.querySelectorAll(".lit").forEach((x) => x.classList.remove("lit")); ids.forEach((id) => box.querySelector(`[data-c="${id}"]`).classList.add("lit")); };
          const off = start ? 1 : 0;
          const steps = terms.length;
          for (let k = 0; k < steps; k++)
            later(() => {
              const straight = (r.stop && k === rows - 1) || (zero && k === steps - 1);
              const A = c("d" + k), B = c("i" + (straight ? k : k + 1));
              lit(["d" + k, "i" + (straight ? k : k + 1)]);
              if (straight) {
                const y = A.top - rr.top + A.height / 2, x1 = A.right - rr.left + 8, x2 = B.left - rr.left - 8;
                draw(svg, `M${x1} ${y} L${x2} ${y} M${x2 - 11} ${y - 7} L${x2} ${y} L${x2 - 11} ${y + 7}`, "currentColor", 700, true);
              } else {
                const x1 = A.right - rr.left + 8, y1 = A.top - rr.top + A.height * 0.7, x2 = B.left - rr.left - 8, y2 = B.top - rr.top + B.height * 0.3;
                draw(svg, `M${x1} ${y1} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 - 10} ${x2} ${y2} M${x2 - 11} ${y2 - 9} L${x2} ${y2} L${x2 - 12} ${y2 + 5}`, "currentColor");
              }
              tms.forEach((t) => t.classList.remove("now"));
              tms[k + off].classList.add("on", "now");
              if (zero && k === steps - 1) tms[k + off + 1].classList.add("on");
            }, 700 + k * 1400);
          later(() => {
            box.querySelectorAll(".lit").forEach((x) => x.classList.remove("lit"));
            tms.forEach((t) => t.classList.remove("now"));
            tms.slice(steps + off).forEach((t) => t.classList.add("on"));
            const fin = document.querySelector(".form .fin .tm");
            if (fin) fin.classList.add("now");
          }, 700 + steps * 1400 + 300);
        };
        $("#rp").onclick = run;
        later(run, 250);
      },
    };
  };
  const RULES = (rules) =>
    `<div class="paper" id="note"><h4>${rules.title || "Rules"}</h4><ol>${rules.items.map((t, j) => `<li data-r="${j + 1}">${t}</li>`).join("")}</ol></div>`;
  S.tc = (lead, parts, verdict, verdictOk, rules) => ({
    solo: true,
    say: "",
    html: `${lead ? `<p class="note">${lead}</p>` : ""}<div class="tcwrap${rules ? "" : " solo"}"><div class="tc" id="tc"><div class="eqn" style="gap:min(${parts.filter((p) => p.why).length <= 2 ? 70 : 120}px,4vw)">${parts.map((p, j) => (p.why ? `<span data-t="${j}" data-tex="${esc(p.tex)}"></span>` : `<span data-tex="${esc(p.tex)}"></span>`)).join("")}</div><svg></svg>
     <div class="cms">${parts.map((p, j) => (p.why ? `<div class="cm ${p.ok ? "ok" : "no"}" data-m="${j}"><b>${p.ok ? "Correct." : "Wrong."}</b> ${p.why}</div>` : "")).join("")}</div>
     <div class="vd ${verdictOk ? "ok" : "no"}" id="vd">${verdict}</div><button class="replay" id="rp">Replay</button></div>${rules ? RULES(rules) : ""}</div>`,
    mount() {
      const run = () => {
        stopT();
        const box = $("#tc");
        if (!box) return;
        const svg = box.querySelector("svg"), note = $("#note");
        svg.innerHTML = "";
        box.querySelectorAll(".cm").forEach((m) => m.classList.remove("on"));
        parts.forEach((p, j) => { if (p.bad) { const el = box.querySelector(`[data-t="${j}"]`); el.innerHTML = KT(p.tex); el.classList.remove("badpart"); } });
        $("#vd").classList.remove("on");
        if (note) note.querySelectorAll("li").forEach((l) => l.classList.remove("lit"));
        const checks = parts.map((p, j) => [p, j]).filter(([p]) => p.why);
        const narrow = innerWidth <= 700;
        checks.forEach(([p, j], n) =>
          later(() => {
            const r = box.getBoundingClientRect(), t = box.querySelector(`[data-t="${j}"]`).getBoundingClientRect();
            const cx = t.left - r.left + t.width / 2, cy = t.top - r.top + t.height / 2, w = t.width / 2 + (narrow ? 4 : 12), h = t.height / 2 + (narrow ? 4 : 8), col = p.ok ? "#2E7D4F" : "#C8553D";
            draw(svg, `M${cx + w} ${cy} C${cx + w} ${cy - h * 1.1},${cx - w * 1.05} ${cy - h * 1.05},${cx - w} ${cy + 2} C${cx - w * 0.98} ${cy + h * 1.1},${cx + w * 1.02} ${cy + h * 1.05},${cx + w - 4} ${cy - 6}` + (narrow ? "" : ` M${cx} ${cy + h} L${cx} ${cy + h + 44}`), col, 900);
            const m = box.querySelector(`[data-m="${j}"]`);
            if (!narrow) { const cr = box.querySelector(".cms").getBoundingClientRect(); m.style.left = cx - 70 + "px"; m.style.top = cy + h + 50 - (cr.top - r.top) + "px"; }
            later(() => {
              m.classList.add("on");
              if (p.bad) { const el = box.querySelector(`[data-t="${j}"]`); el.innerHTML = KT(p.bad); el.classList.add("badpart"); }
              if (note) { note.querySelectorAll("li").forEach((l) => l.classList.remove("lit")); if (p.rule) note.querySelector(`[data-r="${p.rule}"]`)?.classList.add("lit"); }
            }, 600);
          }, 400 + n * 1700)
        );
        later(() => $("#vd").classList.add("on"), 400 + checks.length * 1700);
      };
      $("#rp").onclick = run;
      later(run, 250);
    },
  });
  S.warn = (title, body, say) => ({ say, html: `<div class="warn"><b>${title}</b>${body}</div>` });
  S.caveat = (cv, say) => ({
    say,
    html: `<div class="warn"><b>Careful</b>Only cover a single plain function.</div><div class="cvg"><div><h5 class="ok">You can cover</h5>${cv.yes.map((t) => `<span data-tex="${esc(t)}"></span>`).join("")}</div><div><h5 class="no">You cannot cover</h5>${cv.no.map((t) => `<span data-tex="${esc(t)}"></span>`).join("")}</div></div>`,
  });
  S.grid = (grid, step, rows) => {
    const r = S.rows(rows);
    const cov = step.cover, lit = step.lit || [];
    const g = `<div class="grid">${grid.rows.map((row, a) => `<div class="grow"><span class="glab">${row.label}</span>${row.cells.map((c, b) => `<span class="gc${cov && cov[0] === a && cov[1] === b ? " cov" : ""}${lit.includes(a + "-" + b) ? " lit" : ""}">${KT("\\" + (c === "cosec" ? "operatorname{cosec}" : c) + " x")}</span>`).join("")}</div>`).join("")}</div>`;
    return { say: r.say, html: g + r.html };
  };
  S.explore = (eq, lead) => {
    const keys = Object.keys(eq.picks || {});
    return {
      solo: true,
      say: "",
      html: `${lead}<div class="chips">${keys.map((k, j) => `<span data-p="${k}" class="${j ? "" : "on"}" data-tex="${esc(eq.picks[k].title)}"></span>`).join("")}</div><div id="pk"></div>`,
      mount() {
        const show = (k) => {
          const p = eq.picks[k];
          document.querySelectorAll(".chips>span").forEach((s) => s.classList.toggle("on", s.dataset.p === k));
          $("#pk").innerHTML = `${p.derivative ? M(p.derivative) : ""}${p.integral ? M(p.integral) : ""}${p.integralNote ? `<p class="note">${p.integralNote}</p>` : ""}`;
          fill($("#pk"));
        };
        document.querySelectorAll(".chips>span").forEach((s) => (s.onclick = () => show(s.dataset.p)));
        if (keys.length) show(keys[0]);
      },
    };
  };
  S.quiz = (q, n, total) => {
    const fix = (s) => inl(s);
    return {
      say: "",
      html: `<div class="qn">End-of-lesson test · Question ${n} of ${total}</div><p class="note qq">${fix(q.prompt)}</p>${q.options.map((o, k) => `<button class="opt" data-k="${k}"><i>${"ABCD"[k]}</i><span>${fix(o)}</span></button>`).join("")}<p class="fb" id="fb"></p>`,
      mount() {
        document.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
          document.querySelectorAll(".opt").forEach((x) => x.classList.remove("right", "wrong"));
          const k = +b.dataset.k;
          b.classList.add(k === q.answerIndex ? "right" : "wrong");
          if (k !== q.answerIndex) document.querySelectorAll(".opt")[q.answerIndex].classList.add("right");
          $("#fb").innerHTML = (k === q.answerIndex ? "<b>Correct.</b> " : "<b>Not quite.</b> ") + inl(q.explanation.replace(/^\*\*[^*]*\*\*\s*/, ""));
          fill($("#fb"));
        }));
      },
    };
  };
  S.quizSet = (qs) => ({
    solo: true,
    say: "",
    html: `<h2 class="qhead">Test yourself</h2><div class="qset">${qs.map((q, n) => `<div class="qcard" data-q="${n}"><div class="qno">${n + 1}</div><p class="qq">${inl(q.prompt)}</p><div class="qopts">${q.options.map((o, k) => `<button class="opt" data-k="${k}"><span>${inl(o)}</span></button>`).join("")}</div><p class="fb"></p></div>`).join("")}</div>`,
    mount(root) {
      root.querySelectorAll(".qcard").forEach((card) => {
        const q = qs[+card.dataset.q];
        card.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
          card.querySelectorAll(".opt").forEach((x) => x.classList.remove("right", "wrong"));
          const k = +b.dataset.k;
          b.classList.add(k === q.answerIndex ? "right" : "wrong");
          if (k !== q.answerIndex) card.querySelectorAll(".opt")[q.answerIndex].classList.add("right");
          const fb = card.querySelector(".fb");
          fb.innerHTML = (k === q.answerIndex ? "<b>Correct.</b> " : "<b>Not quite.</b> ") + inl(q.explanation.replace(/^\*\*[^*]*\*\*\s*/, ""));
          fill(fb);
        }));
      });
    },
  });
  S.frame = (src, title) => ({ solo: true, say: "", html: `<p class="note">${title || ""}</p><iframe class="vis" srcdoc="${esc(src)}" sandbox="allow-scripts"></iframe>` });
  S.page = (src, title) => ({ solo: true, say: "", html: `<iframe class="vis pg" src="${esc(src)}" style="height:560px"></iframe>` });
  S.link = (title, text) => ({ solo: true, say: "", html: `<p class="note"><b>${title}</b></p><p class="note">${text}</p>` });

  // ---------- convert a stored lesson into screens
  function convert(lesson) {
    const out = [];
    const blocks = lesson.content_blocks;
    for (const b of blocks) {
      if (b.type === "heading") continue;
      if (b.type === "markdown") { out.push(S.md(b.markdown)); continue; }
      if (b.type === "quiz") { out.push(S.quizSet(b.questions)); continue; }
      if (b.type === "visualizer") { out.push(S.frame(b.source, b.title)); continue; }
      if (b.type === "interactive" && window.B2B_EMBED && b.config?.page) { out.push(S.page(b.config.page, b.config.title)); continue; }
      if (b.type === "interactive") { out.push(S.link(b.config?.title || "Interactive", "This screen is a separate interactive page. It will sit here in the lesson.")); continue; }
      if (b.type !== "equations") continue;
      const eq = b;
      const rules = eq.rules ? { title: "Linearity test", items: eq.rules } : null;
      const A = eq.audio;
      const clipsOf = (si, js) => (A ? js.flatMap((j) => { const r = eq.steps[si].rows[j]; return [r.say ? `${A}/${si}-${j}.mp3` : null, r.say2 ? `${A}/${si}-${j}b.mp3` : null].filter(Boolean); }) : []);
      (eq.steps || []).forEach((st, si) => {
        const rows = st.rows;
        const start = out.length;
        const tag = (js) => { for (let k = start; k < out.length; k++) if (!out[k].clips) out[k].clips = clipsOf(si, js); };
        step(st, rows, si, tag);
        tag(rows.map((_, j) => j));
        for (let k = start; k < out.length; k++) out[k].grp = out[k].grp || eq.id;
      });
      function step(st, rows, si, tag) {
        const kinds = rows.map((r) => r.k);
        const lead = rows.filter((r) => r.k === "tx").map((r) => `<p class="note">${r.txt}</p>`).join("");
        if (st.explore || kinds.includes("ex")) { out.push(S.explore(eq, lead)); return; }
        if (kinds.includes("fl")) { rows.forEach((r, j) => { if (r.k === "fl") { out.push(S.flip(r)); tag([j]); } }); return; }
        if (kinds.includes("di")) {
          rows.forEach((r, j) => {
            if (r.k === "di") { out.push(S.di(r, j === 1 && rows[0].k === "tx" ? `<p class="note">${rows[0].txt}</p>` : "")); tag(j === 1 && rows[0].k === "tx" ? [0, 1] : [j]); }
            else if (r.k === "pr") { out.push(S.work([r])); tag([j]); }
          });
          return;
        }
        if (kinds.includes("tm")) {
          rows.forEach((r, j) => { if (r.k === "tm") { out.push(S.tc(lead, r.parts.map((p) => ({ tex: p.tex, ok: p.ok, why: p.why })), r.verdict, r.verdictOk, rules)); tag(rows.map((x, i) => (i <= j && (x.k === "tx" || i === j) ? i : -1)).filter((i) => i >= 0)); } });
          return;
        }
        if (kinds.includes("cv")) { out.push(S.caveat(eq.caveat, rows.map((r) => r.say).join(" "))); return; }
        if (st.cover && eq.grid) { out.push(S.grid(eq.grid, st, rows)); return; }
        if (kinds.includes("pr")) { out.push(S.work(rows)); return; }
        out.push(S.rows(rows));
      }
    }
    return out;
  }

  window.LessonPlayer = { S, convert, md, KT, fill, M, I, W, ARROW, stopT, later };
})();

// Back2Basics lesson boards and tests, drawn into the lesson page itself.
// B2BLesson.mount(stage, blocks, { ctl, scroller, onQuizDone }) draws one lesson step.
(function () {
  const P = window.LessonPlayer, S = P.S;
  const { M, md, fill, KT, later, stopT } = P;
  const q$ = (s, r) => r.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const tx = (s) => String(s ?? "").replace(/\$([^$]+)\$/g, (_, t) => KT(t, false));
  const bold = (s) => s.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");

  // a note; lines starting with "- " become bullet points
  const note = (t, cls) => {
    if (String(t ?? "").startsWith("[tip]")) { t = t.slice(5); cls = (cls ? cls + " " : "") + "tip"; }
    const parts = String(t ?? "").split(/\n/);
    if (!parts.some((l) => /^\s*- /.test(l))) return `<p class="note${cls ? " " + cls : ""}">${bold(tx(t))}</p>`;
    let h = "", ul = [];
    const flush = () => { if (ul.length) { h += `<ul class="nl">${ul.map((x) => `<li>${bold(tx(x))}</li>`).join("")}</ul>`; ul = []; } };
    parts.forEach((l) => { if (/^\s*- /.test(l)) ul.push(l.replace(/^\s*- /, "")); else if (l.trim()) { flush(); h += `<p>${bold(tx(l))}</p>`; } });
    flush();
    return `<div class="note nb${cls ? " " + cls : ""}">${h}</div>`;
  };
  // a long table with section rows: put the sections side by side in columns
  function table(src) {
    const lines = src.split("\n");
    const ti = lines.findIndex((l, j) => l.trim().startsWith("|") && /^\s*\|?\s*:?-{3,}/.test(lines[j + 1] || ""));
    if (ti < 0) return md(src);
    let te = ti + 2; while (te < lines.length && lines[te].trim().startsWith("|")) te++;
    const head = lines[ti], sep = lines[ti + 1], body = lines.slice(ti + 2, te);
    const isGroup = (l) => { const c = l.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim()); return /^\*\*[^*]+\*\*$/.test(c[0]) && c.slice(1).every((x) => !x); };
    const groups = [];
    body.forEach((l) => { if (isGroup(l) || !groups.length) groups.push([]); groups[groups.length - 1].push(l); });
    const before = md(lines.slice(0, ti).join("\n")), after = md(lines.slice(te).join("\n"));
    if (body.length < 12 || groups.length < 3) return before + `<div class="tfull">${md([head, sep, ...body].join("\n"))}</div>` + after;
    const n = innerWidth >= 1300 ? 3 : innerWidth >= 860 ? 2 : 1;
    const cols = Array.from({ length: n }, () => []), h = Array(n).fill(0);
    groups.forEach((g) => { const k = h.indexOf(Math.min(...h)); cols[k].push(...g); h[k] += g.length + 1.5; });
    return before + `<div class="tcols" style="--n:${n}">${cols.map((c) => `<div>${md([head, sep, ...c].join("\n"))}</div>`).join("")}</div>` + after;
  }

  // the two-rows table, with the hand moving onto the covered cell
  let lastHand = null;
  function gridView(g, st) {
    const n = g.rows[0]?.cells.length ?? 3, cov = st.cover, lit = st.lit || [];
    const cells = g.rows.map((gr, r) => [`<div class="eqa-lab${r ? " eqa-rsep" : ""}">${gr.label}</div>`, ...gr.cells.map((cell, c) => `<div class="eqa-cell${r ? " eqa-rsep" : ""}${gr.co ? " eqa-co" : ""}${cov && cov[0] !== r ? " eqa-fade" : ""}" data-k="${r}-${c}" data-lit="${lit.includes(r + "-" + c) ? 1 : 0}">${cell}</div>`)].join("")).join("");
    const hand = `<svg class="eqa-hand" viewBox="-40 -70 100 110" aria-hidden="true" style="opacity:0"><g fill="#E9C9A5" stroke="#B98A62" stroke-width="2"><rect x="-30" y="-58" width="14" height="48" rx="7"/><rect x="-14" y="-66" width="14" height="56" rx="7"/><rect x="2" y="-63" width="14" height="53" rx="7"/><rect x="18" y="-54" width="13" height="44" rx="7"/><rect x="-34" y="-22" width="68" height="56" rx="18"/><rect x="24" y="-14" width="30" height="14" rx="7" transform="rotate(-28 24 -7)"/></g></svg>`;
    return {
      html: `<div class="eqa gridv"><div class="eqa-wrap"><div class="eqa-grid" style="grid-template-columns:72px repeat(${n},minmax(0,1fr))">${cells}</div>${hand}</div></div>`,
      mount(root) {
        const wrap = root.querySelector(".gridv .eqa-wrap"), h = wrap.querySelector(".eqa-hand");
        const cell = cov && wrap.querySelector(`[data-k="${cov[0]}-${cov[1]}"]`);
        if (!cell) return;
        const w = wrap.getBoundingClientRect(), b = cell.getBoundingClientRect();
        const to = { x: b.left - w.left + b.width / 2 - 32, y: b.top - w.top + b.height / 2 - 30 };
        const from = lastHand || to;
        h.style.transition = "none"; h.style.opacity = 1; h.style.transform = `translate(${from.x}px,${from.y}px)`;
        requestAnimationFrame(() => requestAnimationFrame(() => { h.style.transition = ""; h.style.transform = `translate(${to.x}px,${to.y}px)`; }));
        lastHand = to;
        setTimeout(() => wrap.querySelectorAll('[data-lit="1"]').forEach((x) => x.classList.add("eqa-lit")), 800);
      },
    };
  }

  // "your turn": tap cells of the two-rows table, see the derivative and the integral
  function exploreView(eq, st) {
    const g = eq.grid, n = g.rows[0]?.cells.length ?? 3;
    const lead = st.rows.filter((r) => r.k === "tx").map((r) => note(r.txt)).join("");
    const cells = g.rows.map((gr, r) => [`<div class="eqa-lab${r ? " eqa-rsep" : ""}">${gr.label}</div>`, ...gr.cells.map((cell, c) => `<div class="eqa-cell eqa-tap${r ? " eqa-rsep" : ""}${gr.co ? " eqa-co" : ""}" data-k="${r}-${c}" role="button" tabindex="0">${cell}</div>`)].join("")).join("");
    return {
      html: `${lead}<div class="exgrid"><div class="eqa gridv"><div class="eqa-wrap"><div class="eqa-grid" style="grid-template-columns:72px repeat(${n},minmax(0,1fr))">${cells}</div></div></div><div class="eqa gridv expanel"><p class="eqa-hint">Nothing picked yet.</p></div></div>`,
      mount(root) {
        let picked = [];
        const name = (k) => { const [r, c] = k.split("-").map(Number); return g.rows[r].cells[c]; };
        const panel = root.querySelector(".expanel");
        const show = () => {
          root.querySelectorAll(".eqa-tap").forEach((el) => el.classList.toggle("eqa-pick", picked.includes(el.dataset.k)));
          if (!picked.length) { panel.innerHTML = `<p class="eqa-hint">Nothing picked yet.</p>`; return; }
          const names = picked.map(name);
          const p = (eq.picks || {})[[...names].sort().join(",")] || eq.pickFallback;
          if (!p) { panel.innerHTML = ""; return; }
          const T = (t) => KT(t, true);
          panel.innerHTML = `<div class="eqa-pop"><div class="eqa-pk">${names.length === 1 ? "You picked" : "You multiplied"}</div><div class="eqa-eq eqa-big">${T(p.title)}</div><div class="eqa-part"><h4>Derivative</h4>${p.derivative ? `<div class="eqa-eq">${T(p.derivative)}</div>` : ""}${p.derivativeNote ? `<p class="eqa-no">${tx(p.derivativeNote)}</p>` : ""}</div><div class="eqa-part"><h4>Integral</h4>${p.integral ? `<div class="eqa-eq">${T(p.integral)}</div>` : ""}${p.integralNote ? `<p class="eqa-no">${tx(p.integralNote)}</p>` : ""}${p.ok ? `<p class="eqa-ok">${p.ok}</p>` : ""}</div></div>`;
        };
        root.querySelectorAll(".eqa-tap").forEach((el) => (el.onclick = el.onkeydown = (e) => {
          if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
          const k = el.dataset.k;
          if (picked.includes(k)) picked = picked.filter((x) => x !== k);
          else { picked = [...picked, k]; if (picked.length > 2) picked = picked.slice(1); }
          show();
        }));
      },
    };
  }

  // ---------- recorded voice clips, with the browser voice when a step has none
  let audioEl = null;
  function stopVoice() { if (audioEl) { audioEl.pause(); audioEl.onended = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
  function speak(text) { if (!window.speechSynthesis || !text) return; const u = new SpeechSynthesisUtterance(text); u.lang = "en-GB"; u.rate = 0.92; speechSynthesis.speak(u); }
  function playStep(st) {
    stopVoice();
    const clips = st.clips || [];
    const text = (st.rows || []).map((r) => [r.say, r.say2]).flat().filter(Boolean).join(" ");
    if (!clips.length) return speak(text);
    audioEl = audioEl || new Audio();
    let i = 0;
    const next = () => { if (i >= clips.length) return; audioEl.src = clips[i++]; audioEl.onended = next; audioEl.play().catch(() => { audioEl.onended = null; speak(text); }); };
    next();
  }


  // ---------- worked lines that move: tagged pieces (\htmlClass{mv-a}{...}) are coloured, circled, then slide to where they go
  const inlW = (s) => bold(tx(esc(s).replace(/&lt;b&gt;/g, "<b>").replace(/&lt;\/b&gt;/g, "</b>")));
  const TAGS = ["mv-a", "mv-b", "mv-c", "mv-d"];
  function tagRects(el) {
    const base = el.getBoundingClientRect(), out = {};
    TAGS.forEach((t) => { const n = el.querySelector("." + t); if (n) { const r = n.getBoundingClientRect(); out[t] = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, n }; } });
    return out;
  }
  function circle(el) {
    el.querySelectorAll(".mcirc").forEach((c) => c.remove());
    const R = tagRects(el), W = el.clientWidth, H = el.clientHeight;
    const keys = Object.keys(R);
    if (!keys.length) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "mcirc"); svg.setAttribute("width", W); svg.setAttribute("height", H);
    keys.forEach((t, i) => {
      const r = R[t], p = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      p.setAttribute("x", r.x - 5); p.setAttribute("y", r.y - 4); p.setAttribute("width", r.w + 10); p.setAttribute("height", r.h + 8);
      p.setAttribute("rx", Math.min(18, (r.h + 8) / 2)); p.setAttribute("class", "c-" + t);
      const len = 2 * (r.w + r.h + 36);
      p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.style.animationDelay = i * 260 + "ms";
      svg.appendChild(p);
    });
    el.appendChild(svg);
  }
  function morphTo(el, tex) {
    const old = tagRects(el);
    el.querySelectorAll(".mcirc").forEach((c) => c.remove());
    el.innerHTML = KT(tex, true);
    const now = tagRects(el);
    el.classList.remove("mfade"); void el.offsetWidth; el.classList.add("mfade");
    Object.keys(now).forEach((t) => {
      const o = old[t]; if (!o) { now[t].n.classList.add("mnew"); return; }
      const n = now[t].n, dx = o.x - now[t].x, dy = o.y - now[t].y;
      n.style.transition = "none"; n.style.transform = `translate(${dx}px,${dy}px)`;
      requestAnimationFrame(() => requestAnimationFrame(() => { n.style.transition = "transform 1s cubic-bezier(.45,.05,.25,1)"; n.style.transform = ""; }));
    });
  }
  // worked lines that come out as steps: each in-between form ({ from:[{tex, why}] }) becomes its own numbered step,
  // and stays on the page. The coloured pieces are circled in the step above, then slide down into the new step.
  function stripTags(t) {
    let out = "", i = 0, depth = 0; const marks = [];
    while (i < t.length) {
      if (t.startsWith("\\htmlClass{mv-", i)) { i = t.indexOf("}{", i) + 2; marks.push(depth); depth++; continue; }
      const c = t[i];
      if (c === "{") { depth++; out += c; }
      else if (c === "}") { depth--; if (marks.length && marks[marks.length - 1] === depth) marks.pop(); else out += c; }
      else out += c;
      i++;
    }
    return out.replace(/\\[,;!:]|\\quad|\\qquad/g, "").replace(/\s+/g, "");
  }
  function expand(ls) {
    const out = [];
    ls.forEach((l) => {
      const seq = [...(l.from || []), { tex: l.tex, why: l.why }];
      seq.forEach((f, i) => {
        const prev = out[out.length - 1];
        if (prev && stripTags(prev.tex) === stripTags(f.tex)) { if (f.why && !prev.why) prev.why = f.why; if (f.tex.includes("mv-")) prev.tex = f.tex; return; }
        out.push({ tex: f.tex, why: f.why || "", link: i > 0 });
      });
    });
    return out;
  }
  // A line of working wider than its column is shrunk to fit (phones), never below 60% of its size.
  function fitWm(root) {
    root.querySelectorAll(".wm, .mline").forEach((m) => { const f0 = parseFloat(getComputedStyle(m).fontSize); let f = f0; while (m.scrollWidth > m.clientWidth + 2 && f > f0 * 0.6) { f -= 1; m.style.fontSize = f + "px"; } });
  }
  function stackHtml(steps, opt) {
    opt = opt || {};
    let n = opt.start || 0;
    return `<div class="work${opt.nonum ? " nonum" : ""}">${steps.map((st, j) => `<div class="wstep${opt.settled ? " on" : ""}" data-w="${j}"${st.link ? ' data-link="1"' : ""}>${opt.nonum ? "" : `<span class="n">${++n}</span>`}<div>${st.why ? `<p class="note wy">${inlW(st.why)}</p>` : ""}<div class="wm">${KT(st.tex, true)}</div></div></div>`).join("")}</div>`;
  }
  function slideFrom(a, b) {
    const R = (el) => { const o = {}; TAGS.forEach((t) => { const n = el.querySelector("." + t); if (n) o[t] = { r: n.getBoundingClientRect(), n }; }); return o; };
    const A0 = R(a), B0 = R(b);
    Object.keys(B0).forEach((t) => {
      const n = B0[t].n;
      if (!A0[t]) { n.classList.add("mnew"); return; }
      const dx = A0[t].r.left - B0[t].r.left, dy = A0[t].r.top - B0[t].r.top;
      n.style.transition = "none"; n.style.transform = `translate(${dx}px,${dy}px)`;
      requestAnimationFrame(() => requestAnimationFrame(() => { n.style.transition = "transform 1.1s cubic-bezier(.45,.05,.25,1)"; n.style.transform = ""; }));
    });
  }
  // ---------- the working timeline: every line of working on the live step is one beat.
  // Next / Back move one beat at a time, Play carries on (or replays), tapping a line replays from it.
  let TL = { items: [], i: 0, box: null };
  let syncHook = null;
  const prevWmOf = (w) => { const p = w.previousElementSibling; return p && p.classList.contains("wstep") ? p.querySelector(".wm") : null; };
  function revealAnim(it) {
    const w = it.w, prev = it.linked ? prevWmOf(w) : null;
    if (!prev) { w.classList.add("on"); return 0; }
    circle(prev);
    later(() => {
      if (!w.isConnected) return;
      w.classList.add("on"); slideFrom(prev, w.querySelector(".wm"));
      later(() => prev.querySelectorAll(".mcirc").forEach((c) => c.remove()), 1300);
    }, 800);
    return 800;
  }
  function playTL(from, t0) {
    let t = t0 || 0;
    for (let j = from; j < TL.items.length; j++) {
      const it = TL.items[j];
      later(() => { revealAnim(it); TL.i = j + 1; syncHook && syncHook(); }, t);
      t += it.linked ? 2300 : 1300;
    }
  }
  function startTL(box, t0) {
    TL = { items: [...box.querySelectorAll(".wstep")].map((w) => ({ w, linked: w.dataset.link === "1" })), i: 0, box };
    TL.items.forEach((it) => it.w.classList.remove("on"));
    playTL(0, t0);
  }
  const tlHere = (host) => TL.box && host && host.contains(TL.box) && TL.items.length && TL.items[0].w.isConnected;
  function tlNext() { stopT(); const it = TL.items[TL.i]; if (!it) return; revealAnim(it); TL.i++; syncHook && syncHook(); }
  function tlBack() {
    stopT();
    if (TL.i <= 1) return;
    const gone = TL.items[TL.i - 1]; gone.w.classList.remove("on"); TL.i--;
    const last = TL.items[TL.i - 1]; last.w.classList.remove("on");
    last.w.querySelectorAll(".mcirc").forEach((c) => c.remove());
    requestAnimationFrame(() => revealAnim(last));
    syncHook && syncHook();
  }
  function tlReplayFrom(w) {
    const box = w.closest(".flcard") || w.closest(".arow") || w.closest(".blk-equations");
    if (!box) return;
    stopT();
    TL = { items: [...box.querySelectorAll(".wstep")].map((x) => ({ w: x, linked: x.dataset.link === "1" })), i: 0, box };
    const j = TL.items.findIndex((it) => it.w === w);
    TL.items.forEach((it, n) => { if (n >= j) it.w.classList.remove("on"); else it.w.classList.add("on"); });
    TL.i = j;
    playTL(j, 80);
    syncHook && syncHook();
  }
  function work(rows, opt) {
    opt = opt || {};
    const steps = [];
    let h = "";
    rows.forEach((r) => {
      if (r.k === "tx") h += note(r.txt);
      else if (r.k === "ln") h += M(r.tex);
      else if (r.k === "pr") { const e = expand(r.lines); h += stackHtml(e, { start: steps.length, settled: opt.settled }); steps.push(...e); }
    });
    return {
      html: h,
      mount(root) {
        const ws = [...root.querySelectorAll(".work:not(.nonum) .wstep")];
        if (opt.settled) ws.forEach((w) => w.classList.add("on"));
      },
    };
  }
  // a plain board line with in-between forms: its steps stack under each other (no numbers)
  function lnHtml(r, settled) {
    if (!r.from) return `<div class="mline">${M(r.tex)}</div>`;
    return `<div class="mline mstack">${stackHtml(expand([r]), { nonum: true, settled })}</div>`;
  }


  // a flip whose Differentiate / Integrate buttons each show their own working as steps, played each time the button is tapped
  function flipW(r, opt) {
    const f = S.flip(r, opt);
    if (!r.dwork && !r.iwork) return f;
    return {
      html: f.html,
      mount(root) {
        f.mount && f.mount(root);
        const box = root.querySelector(".flipbox"), seg = box && box.querySelector(".seg");
        if (!seg) return;
        const out = document.createElement("div"); out.className = "flwork";
        seg.insertAdjacentElement("afterend", out);
        out.innerHTML = `<p class="flhint">Tap Differentiate or Integrate to see the working.</p>`;
        box.querySelectorAll(".seg>span").forEach((b) => b.addEventListener("click", () => {
          stopT();
          const l = b.dataset.f === "1" ? r.iwork : r.dwork;
          if (!l) { out.innerHTML = ""; return; }
          const e = expand([l]);
          out.innerHTML = `<div class="flcard">${stackHtml(e)}</div>`;
          fill(out);
          startTL(out.querySelector(".flcard"), 150);
        }));
      },
    };
  }

  // ---------- the equations board, step by step
  function Board(eq, host, ctx) {
    let k = 0;
    const steps = eq.steps || [];
    function visualOf(st) {
      const rows = st.rows, kinds = rows.map((r) => r.k);
      if (st.explore || kinds.includes("ex")) return eq.grid ? { full: exploreView(eq, st) } : { full: S.explore(eq, "") };
      if (kinds.includes("tm")) {
        const lead = rows.filter((r) => r.k === "tx").map((r) => r.txt).join(" ");
        const r = rows.find((x) => x.k === "tm");
        return { full: S.tc(tx(lead), r.parts.map((p) => ({ tex: p.tex, ok: p.ok, why: tx(p.why) })), tx(r.verdict), r.verdictOk, eq.rules ? { title: eq.rules.title || "Rules", items: (eq.rules.items || []).map(tx) } : null) };
      }
      if (kinds.includes("di")) return { left: S.di(rows.find((r) => r.k === "di"), "") };
      if (kinds.includes("fl")) { const f = flipW(rows.find((r) => r.k === "fl")); const pr = rows.filter((r) => r.k === "pr"); if (!pr.length) return { left: f }; const w = work(pr); return { left: { html: f.html + w.html, mount: (root) => { f.mount && f.mount(root); w.mount(root); } } }; }
      if (kinds.includes("cv")) return { left: S.caveat(eq.caveat, "") };
      if (st.cover && eq.grid) return { left: gridView(eq.grid, st) };
      if (kinds.includes("pr")) return { left: work(rows.filter((r) => r.k === "pr")) };
      return null;
    }
    const textRows = (rows) => rows.filter((r) => r.k === "tx" || r.k === "ln").map((r) => (r.k === "tx" ? note(r.txt, "rv") : `<div class="rv">${lnHtml(r, false)}</div>`));
    // boards made of notes, lines, flips and working keep every step on the page, the new one under the last
    const plain = (s) => !s.explore && s.rows.every((r) => ["tx", "ln", "fl", "pr", "cv"].includes(r.k));
    const ACC = steps.length > 1 && (eq.grid ? true : steps.every(plain));
    const head = ACC && steps[0].rows[0]?.k === "tx" ? steps[0].rows[0] : null;
    function rowOf(s, sj, live) {
      const notes = s.rows.filter((r, j) => r.k === "tx" && !(sj === 0 && j === 0 && head)).map((r) => note(r.txt)).join("");
      const lnRows = s.rows.filter((r) => r.k === "ln");
      const lines = lnRows.map((r) => lnHtml(r, !live)).join("");
      const fl = s.rows.find((r) => r.k === "fl"), pr = s.rows.filter((r) => r.k === "pr"), cv = s.rows.find((r) => r.k === "cv");
      let left = "", right = "", vis = null;
      if (lines && pr.length) { left = lines; vis = work(pr, { settled: !live }); right = notes + vis.html; }
      else if (lines) { left = lines; right = notes; }
      else if (fl) { left = notes || (fl.note ? note(fl.note) : ""); const f = flipW(fl, { settled: !live }); if (pr.length) { const w = work(pr, { settled: !live }); left += w.html; vis = { html: f.html, mount: (root) => { f.mount && f.mount(root); w.mount(root); } }; } else vis = f; right = vis.html; }
      else if (pr.length) { left = notes; vis = work(pr, { settled: !live }); right = vis.html; }
      else if (cv) { left = notes; vis = S.caveat(eq.caveat, ""); right = vis.html; }
      else left = notes;
      if (!left) return { html: `<div class="arow one${live ? " live" : ""}" data-s="${sj}"><div class="aR">${right}</div></div>`, vis };
      return { html: `<div class="arow${live ? " live" : ""}" data-s="${sj}"><div class="aL">${left}</div><div class="aR">${right}</div></div>`, vis };
    }
    function shrink() {
      host.querySelectorAll(".aL .math, .aR .math").forEach((m) => { let f = parseFloat(getComputedStyle(m).fontSize); while (m.scrollWidth > m.clientWidth + 2 && f > 13) { f -= 1; m.style.fontSize = f + "px"; } });
      fitWm(host);
    }
    function renderAcc() {
      const st = steps[k];
      if (!plain(st) && !(st.cover && eq.grid)) return render();
      const rows = [];
      for (let j = 0; j <= k; j++) if (plain(steps[j]) || (steps[j].cover && eq.grid)) rows.push(rowOf(steps[j], j, j === k));
      const tbl = eq.grid ? gridView(eq.grid, st) : null;
      host.innerHTML = `${head ? note(head.txt, "bhead") : ""}${tbl ? tbl.html : ""}<div class="arows">${rows.map((r) => r.html).join("")}</div>`;
      fill(host);
      shrink();
      if (tbl) tbl.mount(host);
      host.querySelectorAll(".arow").forEach((el, n) => { const r = rows[n]; if (r && r.vis && r.vis.mount) r.vis.mount(el); if (!el.classList.contains("live")) el.querySelectorAll(".wstep").forEach((w) => w.classList.add("on")); });
      const live = host.querySelector(".arow.live");
      if (live && live.querySelector(".wstep")) startTL(live, 400); else TL = { items: [], i: 0, box: null };
      if (live) { live.style.animationDelay = "80ms"; live.classList.add("rv", "in"); }
      const sc = ctx.scroller;
      if (live && sc && sc.scrollHeight > sc.clientHeight + 4 && k > 0) setTimeout(() => live.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
      ctx.sync();
    }
    function render() {
      const st = steps[k], v = visualOf(st);
      let html;
      if (v && v.full) html = `<div class="bfull">${v.full.html}</div>`;
      else {
        const t = textRows(st.rows);
        let left, right;
        if (v) { left = v.left.html; right = t.join(""); }
        else if (t.length >= 4) {
          let cut = Math.ceil(t.length / 2);
          for (let j = cut; j < t.length; j++) if (t[j].startsWith("<p")) { cut = j; break; }
          left = t.slice(0, cut).join(""); right = t.slice(cut).join("");
        } else { left = null; right = t.join(""); }
        html = left ? `<div class="bcols"><div class="cL">${left}</div><div class="cR">${right}</div></div>` : `<div class="bone">${right}</div>`;
      }
      host.innerHTML = html;
      fill(host);
      fitWm(host);
      if (v) { const m = (v.full || v.left).mount; if (m) m(host); }
      host.querySelectorAll(".rv").forEach((el, j) => { el.style.animationDelay = 150 + j * 650 + "ms"; el.classList.add("in"); });
      if (host.querySelector(".bcols .wstep, .bone .wstep, .bfull .wstep")) startTL(host, 600); else TL = { items: [], i: 0, box: null };
      ctx.sync();
    }
    const draw = () => { stopT(); stopVoice(); ACC ? renderAcc() : render(); };
    draw();
    return {
      host,
      label: () => `Step ${k + 1} of ${steps.length}` + (tlHere(host) && !TL.box.closest(".flcard") ? ` · line ${TL.i} of ${TL.items.length}` : ""),
      atStart: () => k === 0,
      atEnd: () => k === steps.length - 1,
      next: () => { if (k < steps.length - 1) { k++; draw(); } },
      back: () => { if (k > 0) { k--; draw(); } },
      play: () => playStep(steps[k]),
    };
  }

  // ---------- the test: one question, Check answer, two tries on the end test, answer card at the side
  function Quiz(q, host, side, ctx) {
    const qs = q.questions, isEnd = q.variant === "end";
    let index = 0, pick = -1, checked = false, endState = "idle", tries = 0, wrong = [], correct = 0, firstTry = 0, finished = false;
    const LET = "ABCDEF";
    function kindFor(j) {
      const Q = qs[index];
      if (!isEnd) { if (!checked) return j === pick ? "picked" : "plain"; if (j === Q.answerIndex) return "right"; return j === pick ? "wrong" : "plain"; }
      if (endState === "right" || endState === "revealed") { if (j === Q.answerIndex) return "right"; if (wrong.includes(j)) return "wrong"; return "plain"; }
      if (wrong.includes(j)) return "wrong";
      return j === pick ? "picked" : "plain";
    }
    const setSide = (card) => { side.innerHTML = card; side.classList.toggle("empty", !card); };
    function render() {
      const lab = isEnd ? "End-of-lesson test" : "Mid-lesson test";
      if (finished) {
        host.innerHTML = `<div class="sq"><p class="sq-lab">${lab}: Results</p><p class="sq-res">You got ${correct} of ${qs.length}</p><p class="sq-sub">${isEnd ? `${firstTry} on the first try. Questions you missed twice showed you the answer so you can review them.` : "You can continue to the next part of the lesson."}</p><button class="sq-ghost">Retake the test</button></div>`;
        q$(".sq-ghost", host).onclick = () => { index = 0; pick = -1; checked = false; endState = "idle"; tries = 0; wrong = []; correct = 0; firstTry = 0; finished = false; render(); };
        setSide("");
        ctx.onQuizDone && ctx.onQuizDone(q.id);
        return;
      }
      const Q = qs[index], locked = (!isEnd && checked) || (isEnd && (endState === "right" || endState === "revealed")), last = index >= qs.length - 1;
      host.innerHTML = `<div class="sq"><p class="sq-lab">${lab}: Question ${index + 1} of ${qs.length}</p><p class="sq-q">${tx(Q.prompt)}</p><div class="sq-opts">${Q.options.map((o, j) => { const kk = kindFor(j); const dis = locked || (isEnd && wrong.includes(j)); return `<button type="button" class="sq-opt ${kk}" data-j="${j}" ${dis ? "disabled" : ""}><span class="sq-b ${kk}">${LET[j]}</span><span class="sq-t">${tx(o)}</span></button>`; }).join("")}</div><div class="sq-row">${!locked ? `<button type="button" class="sq-go sq-check" ${pick < 0 ? "disabled" : ""}>${isEnd && endState === "wrong1" ? "Try again" : "Check answer"}</button>` : `<button type="button" class="sq-go sq-next">${last ? "See results" : "Next question"}</button>`}</div></div>`;
      host.querySelectorAll(".sq-opt").forEach((b) => (b.onclick = () => { pick = +b.dataset.j; if (isEnd && endState === "wrong1") endState = "idle2"; render(); }));
      const ck = q$(".sq-check", host);
      if (ck) ck.onclick = () => {
        if (!isEnd) { checked = true; if (pick === Q.answerIndex) correct++; }
        else if (pick === Q.answerIndex) { endState = "right"; correct++; if (tries === 0) firstTry++; }
        else if (tries === 0) { tries = 1; wrong.push(pick); pick = -1; endState = "wrong1"; }
        else { wrong.push(pick); endState = "revealed"; }
        render();
        if (innerWidth <= 860 && side.innerHTML) setTimeout(() => side.scrollIntoView({ behavior: "smooth", block: "nearest" }), 100);
      };
      const nx = q$(".sq-next", host);
      if (nx) nx.onclick = () => { if (last) finished = true; else { index++; pick = -1; checked = false; endState = "idle"; tries = 0; wrong = []; } render(); };
      const stepsOf = (Q) => (Q.steps && Q.steps.length ? `<p class="qsh">Step by step</p><ol class="qst">${Q.steps.map((s, n) => `<li class="rv in" style="animation-delay:${300 + n * 900}ms"><span class="qn">${n + 1}</span><div>${s.why ? `<p>${bold(tx(s.why))}</p>` : ""}${KT(s.tex, true)}</div></li>`).join("")}</ol>` : "");
      let card = "";
      if (!isEnd && checked) card = `<div class="sq-card ${pick === Q.answerIndex ? "good" : "bad"}"><b>${pick === Q.answerIndex ? "Correct." : "Not quite."}</b><div>${bold(tx(Q.explanation))}</div>${stepsOf(Q)}</div>`;
      if (isEnd && endState !== "idle" && endState !== "idle2") {
        const t = endState === "wrong1" ? "Not quite." : endState === "right" ? (tries === 0 ? "Correct on the first try." : "Correct on the second try.") : `The answer is ${LET[Q.answerIndex]}: ${tx(Q.options[Q.answerIndex])}`;
        card = `<div class="sq-card ${endState === "right" ? "good" : "bad"}"><b>${t}</b>${endState === "wrong1" ? "<p>You have one more try. Pick another option.</p>" : `<div>${bold(tx(Q.explanation))}</div>${stepsOf(Q)}`}</div>`;
      }
      setSide(card);
    }
    render();
  }

  // ---------- drawn pictures
  function animate(el, kind, alive) {
    if (kind !== "car") return;
    const g = el.querySelector(".dc-move"), line = el.querySelector(".dc-s"), lab = el.querySelector(".dc-slab"), hand = el.querySelector(".dc-hand");
    if (!g) return;
    const t0 = performance.now();
    const tick = (now) => {
      if (!alive() || !el.isConnected) return;
      const T = ((now - t0) / 6000) % 1, p = 115 + T * 355;
      g.setAttribute("transform", `translate(${p},0)`);
      line.setAttribute("x1", String(30 - p)); line.setAttribute("x2", "-84");
      lab.setAttribute("x", String((30 + p - 84) / 2));
      hand.setAttribute("transform", `rotate(${T * 360})`);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // ---------- one lesson step
  function mount(stage, blocks, opts) {
    opts = opts || {};
    let alive = true, boards = [], ab = 0;
    const ctlBox = opts.ctl || null;
    stopT(); stopVoice();
    const sync = () => {
      if (!ctlBox) return;
      const B = boards[ab];
      ctlBox.hidden = !B;
      if (!B) return;
      q$(".bc", ctlBox).textContent = boards.length > 1 ? `Board ${ab + 1} · ${B.label()}` : B.label();
      q$('[data-a="back"]', ctlBox).disabled = ab === 0 && B.atStart();
      q$('[data-a="next"]', ctlBox).disabled = ab === boards.length - 1 && B.atEnd();
    };
    const ctx = { scroller: opts.scroller, onQuizDone: opts.onQuizDone, sync };
    syncHook = sync;
    stage.onclick = (e) => { const w = e.target.closest && e.target.closest(".wstep"); if (w && stage.contains(w)) { tlReplayFrom(w); } };
    if (ctlBox) {
      ctlBox.innerHTML = `<button type="button" data-a="back">‹ Back</button><button type="button" data-a="play">▶ Play</button><button type="button" data-a="next" class="go">Next ›</button><span class="bc"></span>`;
      q$('[data-a="next"]', ctlBox).onclick = () => { const B = boards[ab]; if (!B) return; if (tlHere(B.host) && TL.i < TL.items.length) { tlNext(); sync(); return; } if (!B.atEnd()) B.next(); else if (ab < boards.length - 1) { ab++; boards[ab].host.scrollIntoView({ behavior: "smooth", block: "start" }); } sync(); };
      q$('[data-a="back"]', ctlBox).onclick = () => { const B = boards[ab]; if (!B) return; if (tlHere(B.host) && TL.i > 1) { tlBack(); sync(); return; } if (!B.atStart()) B.back(); else if (ab > 0) { ab--; boards[ab].host.scrollIntoView({ behavior: "smooth", block: "start" }); } sync(); };
      q$('[data-a="play"]', ctlBox).onclick = () => { const B = boards[ab]; if (!B) return; if (tlHere(B.host)) { stopT(); if (TL.i >= TL.items.length) { TL.items.forEach((it) => it.w.classList.remove("on")); TL.i = 0; } playTL(TL.i, 50); } B.play(); };
    }
    const draw = () => {
      stopT(); boards = []; ab = 0; lastHand = null;
      stage.innerHTML = "";
      stage.classList.add("b2bv");
      const sideBlocks = blocks.filter((b) => (b.type === "visualizer" || (b.type === "diagram" && b.side) || b.pane === "side"));
      const split = sideBlocks.length && blocks.some((b) => b.type === "equations" || b.type === "video");
      stage.classList.toggle("wine", blocks.some((b) => b.type === "video"));
      let leftCol = stage, rightCol = stage;
      blocks.forEach((b) => {
        if (split && b.type !== "heading" && leftCol === stage) {
          const g = document.createElement("div"); g.className = "split"; stage.appendChild(g);
          leftCol = document.createElement("div"); rightCol = document.createElement("div"); rightCol.className = "sidecol"; g.append(leftCol, rightCol);
        }
        const d = document.createElement("div");
        d.className = "blk blk-" + b.type;
        (split && sideBlocks.includes(b) ? rightCol : leftCol).appendChild(d);
        if (b.type === "heading") d.innerHTML = `<h1>${tx(b.text)}</h1>`;
        else if (b.type === "markdown") { d.innerHTML = table(b.markdown); fill(d); }
        else if (b.type === "equations") boards.push(Board(b, d, ctx));
        else if (b.type === "quiz") { d.classList.add("qlay"); d.innerHTML = `<div class="qmain"></div><aside class="sidecard empty"></aside>`; Quiz(b, d.querySelector(".qmain"), d.querySelector(".sidecard"), ctx); }
        else if (b.type === "diagram") { d.innerHTML = b.html; fill(d); animate(d, b.anim, () => alive); }
        else if (b.type === "visualizer") d.innerHTML = S.frame(b.source, b.title).html;
        else if (b.type === "forum") {
          const card = (it) => it.kind === "reddit"
            ? `<article class="fp fp-red"><p class="fp-why">${bold(tx(it.why))}</p><div class="fp-post"><div class="fp-src"><span class="fp-dot"></span>${esc(it.where)} · Reddit post</div><h3>${esc(it.title)}</h3><p>${tx(it.question)}</p><p class="fp-note">On the site the real post is embedded here, with its replies.</p></div><a class="fp-link" href="${esc(it.url)}" target="_blank" rel="noopener">Open the thread</a></article>`
            : `<article class="fp fp-sum"><p class="fp-why">${bold(tx(it.why))}</p><div class="fp-post"><div class="fp-src">${esc(it.label || "Summary of a thread on " + it.where + ", in our words")}</div><h3>${tx(it.question)}</h3><ul class="nl">${(it.idea || []).map((x) => `<li>${bold(tx(x))}</li>`).join("")}</ul>${it.steps ? stackHtml(it.steps, { settled: true }) : ""}</div><a class="fp-link" href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.linkText || "Read the full thread")}</a></article>`;
          d.innerHTML = `<section class="fsec"><p class="vid-lab">Other explanations</p><h2>How others explained it</h2><div class="fgrid">${(b.items || []).map(card).join("")}</div></section>`;
          fill(d);
        }
        else if (b.type === "video") {
          const vids = String(b.src || "").split(/\n/).map((l) => { const [u, ...t] = l.split("|"); const m = (u || "").match(/v=([A-Za-z0-9_-]{11})/); return m ? { id: m[1], title: t.join("|").trim() } : null; }).filter(Boolean);
          const embed = !/claude|anthropic|^$|localhost/.test(location.hostname) && location.protocol === "https:";
          d.innerHTML = `<section class="vg"><h3 class="vg-t">Video — “${esc(b.title || "")}”</h3><div class="vg-rail">${vids.map((v, n) => `<article class="vg-card"><a class="vg-frame" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" data-id="${v.id}"><span class="vg-play" aria-hidden="true"></span>${embed ? "" : `<span class="vg-open">Opens on YouTube from this preview; on the site it plays here</span>`}</a><div class="vg-body"><p class="vg-n">Video ${n + 1} of ${vids.length}</p><h4>${esc(v.title)}</h4></div></article>`).join("")}</div>${vids.length > 1 ? `<div class="vg-dots">${vids.map((_, n) => `<i class="${n === 0 ? "on" : ""}"></i>`).join("")}</div>` : ""}</section>`;
          if (embed) d.querySelectorAll(".vg-frame").forEach((a) => (a.onclick = (e) => { e.preventDefault(); a.outerHTML = `<div class="vg-frame"><iframe src="https://www.youtube-nocookie.com/embed/${a.dataset.id}?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`; }));
          const rail = d.querySelector(".vg-rail"), dots = d.querySelectorAll(".vg-dots i");
          if (rail && dots.length) rail.addEventListener("scroll", () => { const k = Math.round(rail.scrollLeft / (rail.firstElementChild.offsetWidth + 16)); dots.forEach((x, n) => x.classList.toggle("on", n === Math.min(k, dots.length - 1))); });
        }
        else if (b.type === "text" || b.type === "callout") { d.innerHTML = md(b.text || b.body || ""); fill(d); }
      });
      sync();
    };
    draw();
    const bucket = () => (innerWidth > 1300 ? 4 : innerWidth > 860 ? 3 : innerWidth > 700 ? 2 : innerWidth > 600 ? 1 : 0);
    let lastB = bucket(), rz;
    const onResize = () => { clearTimeout(rz); rz = setTimeout(() => { const b = bucket(); if (b !== lastB) { lastB = b; draw(); } }, 250); };
    addEventListener("resize", onResize);
    return {
      destroy() { alive = false; stopT(); stopVoice(); removeEventListener("resize", onResize); if (ctlBox) { ctlBox.innerHTML = ""; ctlBox.hidden = true; } stage.innerHTML = ""; },
    };
  }

  window.B2BLesson = { mount };
})();
