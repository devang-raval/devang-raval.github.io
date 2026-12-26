// "Pick your own cut-off". Drag on the chart or use the slider under it.

(() => {
  const $ = id => document.getElementById(id);
  const svg = $("curve"), input = $("share"), hundred = $("hundred"), { model, grade } = LOANS.curves;
  const VIEWS = {
    ret: { col: 1, low: 4.9, high: 7.2, lines: [5, 6, 7], say: v => v + "%" },
    profit: { col: 2, low: 0, high: 215, lines: [50, 100, 150, 200], say: v => "$" + v + "M" }
  };
  let view = "ret", blend = 0, shown = 80, goal = 80, frame;

  hundred.innerHTML = "<i></i>".repeat(100);
  const order = [...hundred.children].map((el, i) => [el, Math.sin(i * 91.7) * 1e4 % 1]).sort((a, b) => a[1] - b[1]).map(d => d[0]);

  const pad = 14;
  const X = s => pad + (s - 5) / 95 * (svg.clientWidth - pad * 2);
  const high = (v, k) => { const o = VIEWS[k], h = svg.clientHeight; return 16 + (o.high - v) / (o.high - o.low) * (h - 26); };
  const Y = d => high(d[1], "ret") + (high(d[2], "profit") - high(d[1], "ret")) * blend;
  const path = rows => rows.map((d, i) => (i ? "L" : "M") + X(d[0]).toFixed(1) + " " + Y(d).toFixed(1)).join("");
  function between(rows, s) { const i = Math.min(Math.floor(s / 5) - 1, rows.length - 2), t = (s - rows[i][0]) / 5; return rows[i].map((v, k) => v + (rows[i + 1][k] - v) * t); }

  svg.innerHTML = `<defs><linearGradient id="under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${THEME.good}" stop-opacity=".45"/><stop offset="1" stop-color="${THEME.good}" stop-opacity="0"/></linearGradient></defs>
    <g id="grid"></g><path id="area" fill="url(#under)"/><path id="p-g" fill="none" stroke="${THEME.second}" stroke-width="3.5"/><path id="p-m" fill="none" stroke="${THEME.good}" stroke-width="6" stroke-linejoin="round"/>
    <text id="t-m" fill="${THEME.good}" font-size="${18 * SCALE.text}" font-weight="700" text-anchor="middle">Model</text><text id="t-g" fill="${THEME.second}" font-size="${18 * SCALE.text}" font-weight="600" text-anchor="middle">Lending Club's grade</text>
    <line id="mark" y1="0" stroke="#fff" stroke-width="2"/><circle id="dot-g" r="7" fill="${THEME.second}" stroke="#000" stroke-width="2"/><circle id="dot-m" r="12" fill="${THEME.good}" stroke="#000" stroke-width="3"/>`;

  function paint() {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w) return;
    const set = (id, o) => { for (const k in o) $(id).setAttribute(k, o[k]); };
    const o = VIEWS[view];
    $("grid").innerHTML = o.lines.map(v => `<line x1="0" x2="${w}" y1="${high(v, view)}" y2="${high(v, view)}" stroke="${THEME.line}"/><text x="0" y="${high(v, view) - 6}" fill="${THEME.grey}" font-size="${15 * SCALE.text}">${o.say(v)}</text>`).join("");
    set("p-m", { d: path(model) }); set("p-g", { d: path(grade) });
    set("area", { d: path(model) + `L${X(100)} ${h}L${X(5)} ${h}Z` });
    const m = between(model, shown), g = between(grade, shown), a = model.find(d => d[0] === 35), b = grade.find(d => d[0] === 55);
    set("t-m", { x: X(35), y: Y(a) - 18 }); set("t-g", { x: X(55) + 60 * blend, y: Y(b) + 36 + 14 * blend });
    set("mark", { x1: X(shown), x2: X(shown), y2: h }); set("dot-m", { cx: X(shown), cy: Y(m) }); set("dot-g", { cx: X(shown), cy: Y(g) });
    $("f-ret").textContent = m[1].toFixed(1) + "%"; $("f-profit").textContent = "$" + Math.round(m[2]) + "M"; $("f-bad").textContent = Math.round(m[3]);
  }

  function sentence(s) {
    const m = model.find(d => d[0] === s), g = grade.find(d => d[0] === s), lost = LOANS.everything.profit - m[2];
    if (s === 100) return "At 100% you've bought every loan, so the model and the grade give the same result.";
    let out = `Using the grade for the same number of loans would make $${(m[2] - g[2]).toFixed(1)}M less.`;
    if (lost > 0) out += ` Buying every loan makes $${Math.round(lost)}M more overall, but each dollar earns less.`;
    else out += " This is also the most profit you can make here, slightly more than buying every loan.";
    return out;
  }

  function choose(s) {
    goal = Math.max(5, Math.min(100, Math.round(s / 5) * 5));
    input.value = goal; input.setAttribute("aria-valuetext", goal + "% of loans");
    $("share-out").textContent = goal + "%"; $("try-answer").textContent = sentence(goal);
    const bad = Math.round(model.find(d => d[0] === goal)[3]);
    order.forEach((el, i) => el.classList.toggle("bad", i < bad));
    run();
  }
  function run() {
    cancelAnimationFrame(frame);
    const end = view === "profit" ? 1 : 0;
    (function move() {
      shown += (goal - shown) * 0.24; blend += (end - blend) * 0.14;
      if (Math.abs(goal - shown) < 0.05 || calm.matches) shown = goal;
      if (Math.abs(end - blend) < 0.003 || calm.matches) blend = end;
      paint();
      if (shown !== goal || blend !== end) frame = requestAnimationFrame(move);
    })();
  }

  input.addEventListener("input", () => choose(+input.value));
  const drag = e => { const box = svg.getBoundingClientRect(); choose(5 + (e.clientX - box.left - pad) / (box.width - pad * 2) * 95); };
  svg.addEventListener("pointerdown", e => { svg.setPointerCapture(e.pointerId); drag(e); });
  svg.addEventListener("pointermove", e => { if (e.pointerType === "mouse" || e.buttons) drag(e); });
  document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
    view = b.dataset.view;
    document.querySelectorAll("[data-view]").forEach(x => x.setAttribute("aria-pressed", x === b));
    run();
  }));
  choose(80);
  new ResizeObserver(paint).observe(svg);
})();
