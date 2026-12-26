// The story at the top of the page: data cloud, pipeline, then the charts.
//
// Each stretch of scrolling belongs to one scene. Entering it starts the move to
// that scene, which then plays at its own pace on the graphics card, so it stays
// smooth whatever kind of mouse or touchpad is being used.

const calm = matchMedia("(prefers-reduced-motion: reduce)");

(() => {
  const story = document.querySelector(".story"), stage = story.querySelector(".stage");
  const canvas = document.getElementById("dots"), over = document.getElementById("over");
  const steps = [...story.querySelectorAll(".step")];
  const note = document.getElementById("scale"), tip = document.getElementById("tip");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) { story.classList.add("no-graphics"); return; }
  const pen = over.getContext("2d");

  const CLOUD = 1, FLOW = 2, CHART = 0;
  const KINDS = [CLOUD, FLOW, FLOW, FLOW, CHART, CHART, CHART, CHART, CHART];
  const LAST = KINDS.length - 1;
  const TRAVEL = 1.15;   // seconds to get from one scene to the next
  // Background for each scene: top, bottom, and two patches of light
  const ROOM = THEME.backdrop.map(c => hexToRgb(c).map(v => v / 255));
  const GREEN = THEME.good, RED = THEME.bad, PAID = THEME.paid, OPEN = THEME.open, SOFT = THEME.soft;
  const LAYERS = [
    ["Bronze", "an exact copy", 5, THEME.bronze],
    ["Silver", "cleaned and typed", 16, "#d9e0ff"],
    ["Gold", "ready to report on", 19, GREEN]
  ];
  const WORDS = ["36 months", "13.56%", "RENT", "$12,000", "n/a", "Dec-2015", "10+ years", "MORTGAGE", "FICO 690", "C4", "debt_consolidation", "Charged Off", "CA", "27.99%", "60 months", "Fully Paid", "null", "$35,000", "teacher", "B2", "OWN", "Current", "small_business", "18.24", "Nov-2013", "TX", "credit_card", "7.35%", "G1", "$4,800", "nurse", "Verified", "NY", "A1", "24.11", "2,260,701", "car", "Late", "D3", "$21,000"];

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);

  /* ---------- What runs on the graphics card ---------- */

  const dots = program(gl, CLOUD_SHADER + `
    attribute vec2 aFrom, aTo; attribute vec4 aFromC, aToC, aOwn, aSeed, aSpot;
    uniform vec2 uHi; uniform float uT, uDot, uKindA, uKindB, uReach, uHiOn, uDim, uGrain, uTankH, uSpeed;
    uniform vec3 uBig, uSmall;           // the cloud alone, and beside the pipeline
    uniform vec4 uPipe;                  // where rows fall in, pipe height on the page, pipe half-height, width of the funnel
    uniform vec4 uTanks;                 // three centres, half-width
    varying vec4 vC; varying float vGlow;

    float bulge(float x) {
      float w = uTanks.w, e = w * .45, b = 0.;
      b = max(b, smoothstep(w + e, w, abs(x - uTanks.x)));
      b = max(b, smoothstep(w + e, w, abs(x - uTanks.y)));
      return max(b, smoothstep(w + e, w, abs(x - uTanks.z)));
    }
    void cloud(vec3 box, out vec2 p, out vec4 c, out float s) {
      vec3 q = inCloud(aSpot.xyz, aSeed.xyz, box);
      p = q.xy; s = uGrain * aSpot.w * q.z * q.z;
      c = vec4(aOwn.rgb * mix(.7, 1.05, smoothstep(.75, 1.4, q.z)), mix(.4, .95, smoothstep(.75, 1.3, q.z)) * uOpen);
    }
    void flow(out vec2 p, out vec4 c, out float s, out float g) {
      g = 1.;
      if (aSeed.w < .36) { cloud(uSmall, p, c, s); s *= .72; return; }
      g = .35;
      float go = fract(aSeed.x + uTime * uSpeed), fall = .17, grade = floor(aOwn.a * 7. + .01);
      c = vec4(aOwn.rgb, .95);
      if (go < fall) {                   // swirls out of the cloud and down into the pipe
        float u = go / fall, turn = aSeed.y * 6.283 + u * 6. + uTime * .8, wide = mix(uPipe.w, uPipe.z * .7, smoothstep(0., .8, u));
        p = vec2(uPipe.x + cos(turn) * wide, mix(uSmall.y + uSmall.z * .3, uPipe.y, u) + sin(turn) * wide * .22 * (1. - u));
        s = uGrain * (.8 + .5 * sin(turn)); c.a *= smoothstep(0., .25, u) * (.72 + .28 * sin(turn));
        return;
      }
      float length_ = uRes.x * 1.04 - uPipe.x, x = uPipe.x + (go - fall) / (1. - fall) * length_, edge = uTanks.w * .9;
      float inS = smoothstep(uTanks.y - edge, uTanks.y, x), inG = smoothstep(uTanks.z - edge, uTanks.z, x);
      // Gold: rows settle into the cells of a table
      float cell = uRes.x * .0085, belt = uTime * uSpeed * length_ / (1. - fall), own = x - mod(belt, cell);
      x = mix(x, floor(own / cell + .5) * cell + mod(belt, cell), inG);
      float lane = aSeed.z * 2. - 1. + .16 * sin(uTime * 2. + aSeed.x * 40.) * (1. - inS), neat = grade / 3. - 1.;
      lane = mix(lane, neat + (aSeed.z - .5) * .16 * (1. - inG), inS);
      p = vec2(x, uPipe.y + lane * mix(uPipe.z, uTankH, bulge(x)) * .84);
      s = uGrain * mix(.75 + aSeed.y * .8, 1.7, inG);
      // A few rows turn out not to be loans and drop out before silver
      float out_ = uTanks.y - uTanks.w * 1.5;
      if (aSeed.y > .975 && x > out_) { float away = x - out_; p = vec2(out_ + away * .25, p.y + away * away * .012 + away * .4); c = vec4(1., .32, .36, max(0., 1. - away / (uTankH * 1.7))); s = uGrain * 1.8; }
      c.a *= smoothstep(uReach, uReach - 50., x);
    }
    void place(float kind, vec2 at, vec4 tint, out vec2 p, out vec4 c, out float s, out float g) {
      g = 1.;
      if (kind > 1.5) flow(p, c, s, g);
      else if (kind > .5) cloud(uBig, p, c, s);
      else {
        p = at; c = tint; s = uDot; g = 0.;
        c.a *= mix(1., mix(uDim, 1., step(uHi.x, p.x) * step(p.x, uHi.y)), uHiOn);
      }
    }
    void main() {
      vec2 a, b; vec4 ca, cb; float sa, sb, ga, gb;
      place(uKindA, aFrom, aFromC, a, ca, sa, ga); place(uKindB, aTo, aToC, b, cb, sb, gb);
      float t = clamp(uT * 1.4 - aSeed.x * .4, 0., 1.); t = t * t * t * (t * (t * 6. - 15.) + 10.);
      vec2 p = mix(a, b, t);
      p += vec2(sin(aSeed.y * 6.3), cos(aSeed.z * 6.3)) * sin(t * 3.1416) * uRes.y * .045;
      vC = mix(ca, cb, t); vGlow = mix(ga, gb, t);
      gl_Position = onScreen(p);
      gl_PointSize = max(1.5, mix(sa, sb, t) * mix(2., 3.1, vGlow) * uRatio);
    }`, POINT_SHADER);

  // Values from the file, floating among the points
  const labels3d = program(gl, CLOUD_SHADER + `
    attribute vec4 aSpot, aTint; uniform vec3 uBig; uniform float uShow, uSide; varying vec4 vC; varying float vCell;
    void main() {
      vec3 q = inCloud(aSpot.xyz, fract(aSpot.xyz * 7.3), uBig);
      vC = vec4(mix(aTint.rgb, vec3(1.), .5), uShow * mix(.06, 1., smoothstep(.92, 1.25, q.z)) * uOpen); vCell = aSpot.w;
      gl_Position = onScreen(q.xy); gl_PointSize = uSide * q.z * uRatio;
    }`, `
    precision highp float; uniform sampler2D uWords; uniform float uCount; varying vec4 vC; varying float vCell;
    void main() {
      float y = (gl_PointCoord.y - .5) * 8. + .5; if (y < 0. || y > 1.) discard;
      float a = texture2D(uWords, vec2(gl_PointCoord.x, (vCell + y) / uCount)).a * vC.a; if (a < .01) discard;
      gl_FragColor = vec4(vC.rgb * a, a);
    }`);

  const paintRoom = backdrop(gl);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  /* ---------- Laying out the scenes ---------- */

  let W, H, ratio, narrow, M, N, LAYER, plot, pipe, big, small, scenes = [], empty, bufs = {}, made = {}, dirty = true;
  let layers;                            // how many points per dot are drawn. Slower computers get fewer

  function share(parts, total) {
    const sum = parts.reduce((a, b) => a + b, 0), out = parts.map(p => Math.round(p / sum * total));
    out[out.indexOf(Math.max(...out))] += total - out.reduce((a, b) => a + b, 0);
    return out;
  }
  function spacing(counts, width, height) {
    let s = 16;
    while (s > 2 && counts.some(c => Math.ceil(c / Math.floor(width / s)) * s > height)) s -= 0.1;
    return s;
  }

  // Columns of dots. colour(k, i, count) gives each dot its colour, hide(k) drops a column off the screen
  function columns({ counts, fill = 0.82, colour, labels, tips, foot = 36, room = 40, hide = () => false }) {
    const pos = new Float32Array(N * 2), tint = new Uint8Array(N * 4), slot = plot.w / counts.length;
    const width = slot * fill, step = spacing(counts, width, plot.h - room), across = Math.max(1, Math.floor(width / step));
    const pad = (width - (across - 1) * step) / 2, scene = { labels: [], zones: [], size: step * 0.4 };
    let at = 0;
    counts.forEach((count, k) => {
      const left = plot.l + k * slot + slot * (1 - fill) / 2, high = Math.ceil(count / across) * step, bottom = plot.b - foot, gone = hide(k);
      for (let i = 0; i < count; i++, at++) {
        const c = hexToRgb(colour(k, i, count)), x = left + pad + (i % across) * step, y = bottom - Math.floor(i / across) * step - step / 2;
        for (let j = 0; j < LAYER; j++) {
          const n = j * M + made.order[at];
          pos[n * 2] = gone ? x + (made.seed[n * 4] - 0.5) * 120 : x;
          pos[n * 2 + 1] = gone ? H + 40 + made.seed[n * 4 + 1] * 300 : y;
          tint.set([c[0], c[1], c[2], 255], n * 4);
        }
      }
      const x = left + width / 2;
      if (labels) scene.labels.push(...labels(k, x, bottom, bottom - high));
      if (tips && !gone) scene.zones.push({ l: plot.l + k * slot, r: plot.l + (k + 1) * slot, x, y: bottom - high, tip: tips(k) });
    });
    scene.pos = buffer(gl, pos); scene.tint = buffer(gl, tint);
    return scene;
  }

  function makePoints() {
    M = narrow ? 2200 : 4800; LAYER = narrow ? 6 : 8; N = M * LAYER; layers = Math.min(layers || LAYER, LAYER);
    const rnd = makeRandom(11), counts = share(LOANS.grades.map(d => d[1]), M), grades = new Uint8Array(N), own = new Uint8Array(N * 4);
    made.seed = Float32Array.from({ length: N * 4 }, rnd);
    made.order = Uint32Array.from({ length: M }, (_, i) => i);
    for (let i = M - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [made.order[i], made.order[j]] = [made.order[j], made.order[i]]; }
    let at = 0;
    counts.forEach((count, g) => {
      const c = hexToRgb(GRADE_COLOURS[g]);
      for (let i = 0; i < count; i++, at++) for (let j = 0; j < LAYER; j++) { const n = j * M + made.order[at]; grades[n] = g; own.set([c[0], c[1], c[2], Math.round((g + 0.1) / 7 * 255)], n * 4); }
    });
    const { spots, lines } = makeCloud(grades, 41);
    bufs = { seed: buffer(gl, made.seed), own: buffer(gl, own), spot: buffer(gl, spots), lines: buffer(gl, lines, gl.ELEMENT_ARRAY_BUFFER), count: lines.length };
    empty = { pos: buffer(gl, new Float32Array(N * 2)), tint: buffer(gl, new Uint8Array(N * 4)) };

    const list = WORDS.slice(0, narrow ? 16 : 28), at3d = [], tint = [];
    list.forEach((w, i) => {              // spread evenly around the cloud
      const y = 1 - (i + 0.5) / list.length * 2, turn = i * 2.39996, flat = Math.sqrt(1 - y * y), far = 0.72 + (i % 3) * 0.16;
      at3d.push(Math.cos(turn) * flat * far * 1.12, y * far * 0.72, Math.sin(turn) * flat * far, i);
      tint.push(...hexToRgb(GRADE_COLOURS[i % 7]), 255);
    });
    bufs.words = buffer(gl, new Float32Array(at3d)); bufs.wordTint = buffer(gl, new Uint8Array(tint)); bufs.wordCount = list.length;
  }

  function paintWords() {
    const sheet = document.createElement("canvas"), ctx = sheet.getContext("2d");
    sheet.width = 512; sheet.height = bufs.wordCount * 64;
    ctx.font = '600 40px "Anek Latin", sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
    for (let i = 0; i < bufs.wordCount; i++) ctx.fillText(WORDS[i], 256, i * 64 + 34);
    bufs.sheet ??= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, bufs.sheet);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }

  let sharp = Math.min(devicePixelRatio || 1, 2);
  function resize() {
    ratio = sharp;
    canvas.width = Math.round(W * ratio); canvas.height = Math.round(H * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  function build() {
    W = stage.clientWidth; H = stage.clientHeight;
    const crisp = Math.min(devicePixelRatio || 1, 2);
    over.width = W * crisp; over.height = H * crisp; pen.setTransform(crisp, 0, 0, crisp, 0, 0);
    resize();
    const was = narrow;
    narrow = matchMedia("(max-width: 900px) and (max-aspect-ratio: 4/3)").matches;
    if (was !== narrow) makePoints();
    paintWords();

    const less = (1 + SCALE.big) / 2, side = Math.max(clamp(W * 0.05, 20, 72), (W - SCALE.wide) / 2), inner = W - side * 2;
    plot = narrow ? { l: side, r: W - side, t: 92, b: H - 330 } : { l: side + Math.max(inner * 0.4, Math.min(440 * SCALE.text, inner * 0.46)), r: W - side, t: H * (0.515 - 0.345 * less), b: H * (0.515 + 0.345 * less) };
    plot.w = plot.r - plot.l; plot.h = plot.b - plot.t;

    // The cloud sits right of the name, or above it on a phone
    if (narrow) { const top = steps[0].offsetTop, s = Math.min(W * 0.4, (top - 56) / 1.75); big = [W * 0.5, 56 + (top - 56) * 0.5, s]; }
    else { const s = Math.min(inner * 0.27, H * 0.47) * less; big = [side + inner * 0.755, H * 0.5, s]; }

    if (narrow) {
      const y = 56 + (H - 386) * 0.7;
      pipe = { x: W * 0.16, y, h: 7, tanks: [0.4, 0.645, 0.89].map(f => f * W), w: W * 0.078, high: Math.min(48, H * 0.065) };
      small = [W * 0.19, Math.max(118, y - H * 0.2), W * 0.15];
    } else {
      const y = H < 520 ? H - 158 : H * 0.67;
      pipe = { x: W * 0.14, y, h: 11, tanks: [0.35, 0.59, 0.83].map(f => f * W), w: W * 0.076, high: H * 0.105 * less };
      small = [W * 0.15, H < 520 ? H * 0.31 : H * 0.31, Math.min(W * 0.105, H * 0.2) * less];
    }
    pipe.mouth = small[2] * 0.62; pipe.top = small[1] + small[2] * 0.62;

    scenes.forEach(s => { if (s.pos !== empty.pos) { gl.deleteBuffer(s.pos); gl.deleteBuffer(s.tint); } });
    scenes = [0, 1, 2, 3].map(() => ({ labels: [], zones: [], size: 1, ...empty }));
    LAYERS.forEach(([name], k) => {
      const say = ["2,260,701 rows, all stored as text. 5 checks.", "2,260,668 loans left after 33 stray rows come out. 16 checks.", "One table of loans with dates, grades, states and purposes around it. 19 checks."][k];
      for (let s = k + 1; s <= 3; s++) scenes[s].zones.push({ l: pipe.tanks[k] - pipe.w * 1.3, r: pipe.tanks[k] + pipe.w * 1.3, x: pipe.tanks[k], y: pipe.y - pipe.high, tip: [name, say], tank: k });
    });

    const f = W < 600 ? [20, 15] : [26, 20], g = LOANS.grades, counts = share(g.map(d => d[1]), M);
    const about = d => (d[1] >= 1000 ? (d[1] / 1000).toFixed(1) + "M" : d[1] + "K") + " loans";
    scenes.push(columns({
      counts, colour: k => GRADE_COLOURS[k],
      labels: (k, x, b) => [[g[k][0], x, b + 30, f[0], 700]],
      tips: k => ["Grade " + g[k][0], about(g[k]) + ", " + Math.round(g[k][1] / g.reduce((a, d) => a + d[1], 0) * 100) + "% of everything lent."]
    }));
    scenes.push(columns({
      counts, colour: (k, i, n) => i < n * g[k][2] / 100 * g[k][3] / 100 ? RED : i < n * g[k][2] / 100 ? PAID : OPEN,
      labels: (k, x, b, t) => [[g[k][0], x, b + 30, f[0], 700], [Math.round(g[k][3]) + "%", x, t - 12, f[1], 700, THEME.badText]],
      tips: k => ["Grade " + g[k][0], g[k][2] + "% of these had finished by the end of 2018. Of those, " + g[k][3] + "% went bad."]
    }));

    const risk = LOANS.risk, n = risk.length, each = share(risk.map(() => 1), M);
    const band = k => "Loans " + (k * 5 + 1) + " to " + (k * 5 + 5) + " in every 100";
    const ranked = { counts: each, fill: 0.8, room: plot.h * 0.12 + 30, colour: (k, i, c) => i < c * risk[k] / 100 ? RED : PAID, tips: k => [k === 0 ? "The safest 5%" : k === n - 1 ? "The riskiest 5%" : band(k), risk[k] + "% of them defaulted."] };
    const ends = (k, x, b, right) => k === 0 ? [["Safest", plot.l, b + 28, 18, 550, SOFT, "left"]] : k === n - 1 ? [[right, plot.r, b + 28, 18, 550, SOFT, "right"]] : [];
    scenes.push(columns({ ...ranked, labels: (k, x, b, t) => [...ends(k, x, b, "Riskiest"), ...(k === 0 || k === n - 1 ? [[Math.round(risk[k]) + "%", x, t - 12, f[1], 700, THEME.badText]] : [])] }));
    scenes.push(columns({ ...ranked, hide: k => k >= n * 0.8, labels: (k, x, b) => k === 0 ? ends(k, x, b) : k === n - 1 ? [["Kept: 80%", plot.l + plot.w * 0.8, b + 28, 18, 700, "#ffffff", "right"]] : [] }));

    const m80 = LOANS.curves.model.find(d => d[0] === 80), g80 = LOANS.curves.grade.find(d => d[0] === 80);
    const bars = [["Every loan", LOANS.everything.ret, THEME.all, LOANS.everything.profit], ["By grade", g80[1], THEME.second, g80[2]], ["By model", m80[1], GREEN, m80[2]]];
    scenes.push(columns({
      counts: share(bars.map(b => b[1]), M), fill: 0.74, room: 96, foot: 42, colour: k => bars[k][2],
      labels: (k, x, b, t) => [[bars[k][1].toFixed(1) + "%", x, t - 16, narrow ? 28 : 48 * SCALE.big / SCALE.text, 750], [bars[k][0], x, b + 32, narrow ? 17 : 21, 550, SOFT]],
      tips: k => [bars[k][0], "$" + Math.round(bars[k][3]) + "M profit" + (k ? " from 80% of the loans." : " from all 282,787 loans.")]
    }));
    dirty = true;
    readScroll(true);
  }

  /* ---------- Scrolling and pointing ---------- */

  let progress = 0, target = 0, visible = true, hiOn = 0, zone = null, hi = [0, 0], shownStep = -1;
  const mouse = { x: -9999, y: -9999 }, lean = [0, 0];

  function readScroll(jump) {
    const box = story.getBoundingClientRect(), done = clamp(-box.top / (box.height - innerHeight)), seen = box.bottom > 0 && box.top < innerHeight;
    target = Math.min(LAST, Math.floor(done * (LAST + 1)));
    if (jump || calm.matches || !seen || !visible) progress = target;
    visible = seen;
    if (target !== shownStep) {
      shownStep = target;
      steps.forEach((s, i) => s.classList.toggle("on", i === target));
      const per = (target < 6 ? LOANS.total : LOANS.year2015) / M, hover = matchMedia("(hover: hover)").matches;
      note.textContent = target < 4 ? "" : target === LAST ? "Return over the life of a loan, after fees" : `One dot is about ${per > 150 ? Math.round(per / 10) * 10 : Math.round(per)} loans. ${hover ? "Point at" : "Tap"} a column for its numbers.`;
    }
  }

  function point(e) { const box = stage.getBoundingClientRect(); mouse.x = e.clientX - box.left; mouse.y = e.clientY - box.top; }
  stage.addEventListener("pointermove", e => { if (e.pointerType === "mouse") point(e); });
  stage.addEventListener("pointerdown", point);
  stage.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") mouse.x = mouse.y = -9999; });

  function findZone(ease) {
    const near = progress === target && scenes[target].zones.find(z => mouse.x >= z.l && mouse.x < z.r && mouse.y > z.y - 60 && mouse.y < (z.tank === undefined ? plot.b + 10 : pipe.y + pipe.high + 110));
    if (near && near !== zone) {
      hi = [near.l, near.r];
      tip.replaceChildren(Object.assign(document.createElement("b"), { textContent: near.tip[0] }), near.tip[1]);
      const w = tip.offsetWidth, h = tip.offsetHeight, above = near.y - h - (target === LAST ? 78 : target > 3 ? 44 : 18);
      const side = above < 62 ? (near.r + w + 10 < W ? near.r + 4 : near.l - w - 4) : near.x - w / 2;
      tip.style.left = clamp(side, 10, W - w - 10) + "px";
      tip.style.top = (above < 62 ? near.y + 6 : above) + "px";
    }
    if (!!near !== !!zone) tip.classList.toggle("on", !!near);
    zone = near || null;
    hiOn += ((zone && zone.tank === undefined ? 1 : 0) - hiOn) * ease;
    if (hiOn < 0.002) hiOn = 0;
  }

  /* ---------- Drawing ---------- */

  function outline(x) {   // half-height of the pipe at x, the same shape the dots follow
    let b = 0;
    for (const c of pipe.tanks) b = Math.max(b, smooth(clamp((pipe.w * 1.45 - Math.abs(x - c)) / (pipe.w * 0.45))));
    return mix(pipe.h, pipe.high, b) + 7;
  }
  function text(s, x, y, px, weight, colour = "#ffffff", align = "center") {
    pen.font = `${weight} ${px * SCALE.text}px "Anek Latin", sans-serif`; pen.textAlign = align; pen.fillStyle = colour; pen.fillText(s, x, y);
  }
  const litChecks = seconds => LAYERS.map(([, , checks], k) => calm.matches ? checks : Math.min(checks, Math.floor((seconds * 6 + 4 - k * 3) % (checks + 14))));

  function drawPipe(alpha, reach, lit) {
    const end = Math.min(W + 20, reach), { x, y, h, mouth, top } = pipe, gap = h + 7;
    pen.globalAlpha = alpha; pen.strokeStyle = "rgba(255,255,255,.6)"; pen.lineWidth = 2; pen.lineJoin = "round";
    pen.beginPath();                      // funnel under the cloud, then the pipe
    pen.moveTo(x - mouth, top); pen.bezierCurveTo(x - mouth * 0.5, top + (y - top) * 0.3, x - gap, top + (y - top) * 0.4, x - gap, y - gap * 1.5);
    pen.lineTo(x - gap, y + gap); for (let i = x; i <= end; i += 6) pen.lineTo(i, y + outline(i));
    pen.stroke(); pen.beginPath();
    pen.moveTo(x + mouth, top); pen.bezierCurveTo(x + mouth * 0.5, top + (y - top) * 0.3, x + gap, top + (y - top) * 0.4, x + gap, y - gap);
    for (let i = x + gap; i <= end; i += 6) pen.lineTo(i, y - outline(i));
    pen.stroke();

    LAYERS.forEach(([name, what, checks, colour], k) => {
      const c = pipe.tanks[k], shown = clamp((reach - c) / (pipe.w * 1.4));
      if (!shown) return;
      const at = y + pipe.high + (narrow ? 30 : 44), row = narrow ? 7 : 10, step = narrow ? 7 : 13;
      pen.globalAlpha = alpha * shown;
      text(name, c, at, W < 600 ? 16 : 27, 700, colour);
      if (!narrow) text(what, c, at + 27, 18, 450, THEME.soft);
      for (let i = 0; i < checks; i++) {  // one tick for each data check
        const inRow = Math.min(row, checks - Math.floor(i / row) * row);
        pen.globalAlpha = alpha * shown * (i < lit[k] ? 1 : 0.28);
        pen.fillStyle = colour; pen.beginPath(); pen.arc(c + (i % row - (inRow - 1) / 2) * step, at + (narrow ? 14 : 48) + Math.floor(i / row) * step, narrow ? 2.1 : 3.6, 0, 6.3); pen.fill();
      }
    });
    const out = clamp((reach - pipe.tanks[1]) / pipe.w);
    if (out && !narrow && H >= 520) { pen.globalAlpha = alpha * out; text("33 stray rows", pipe.tanks[1] - pipe.w * 1.45, y + pipe.high + 112, 17, 550, THEME.badText); }
  }

  function writeLabels(scene, alpha) {
    if (alpha <= 0) return;
    pen.globalAlpha = alpha;
    for (const [s, x, y, px, weight, colour, align] of scene.labels) text(s, x, y, px, weight, colour, align);
  }

  // If the computer can't keep up, draw a little less instead of dropping frames
  let slow = 0, warm = 0;
  function keepUp(gap) {
    if (gap > 0.25 || warm++ < 40) return;
    slow = clamp(slow + (gap > 0.022 ? 1 : -0.6), 0, 40);
    if (slow < 40) return;
    slow = 0; warm = 0;
    if (sharp > 1.25) { sharp = Math.max(1, sharp - 0.5); resize(); }
    else if (layers > 3) layers -= 2;
    else if (sharp > 0.75) { sharp = 0.75; resize(); }
  }

  let last = 0, begun = null, lastOver = "";
  function draw(now) {
    requestAnimationFrame(draw);
    const gap = (now - last) / 1000; last = now;
    if (!visible || document.documentElement.classList.contains("busy")) return;
    begun ??= now;
    keepUp(gap);
    const dt = Math.min(gap, 0.05), away = Math.abs(target - progress), ease = 1 - Math.exp(-dt * 12);
    if (away) progress += Math.sign(target - progress) * Math.min(away, dt * Math.max(1, away * 0.9) / TRAVEL);
    const k = Math.min(Math.floor(progress), LAST - 1), t = progress - k, seconds = calm.matches ? 12 : (now - begun) / 1000;
    findZone(ease);

    // Background
    paintRoom(...ROOM, [0.72 + Math.sin(seconds * 0.2) * 0.06, 0.62, 0.18, 0.12 + Math.cos(seconds * 0.17) * 0.06], W / H);

    // Points
    const goal = mouse.x < -999 ? [0, 0] : [(mouse.x / W - 0.5) * 0.7, (mouse.y / H - 0.5) * 0.35];
    lean[0] += (goal[0] - lean[0]) * ease * 0.4; lean[1] += (goal[1] - lean[1]) * ease * 0.4;
    const open = calm.matches ? 1 : 1 - Math.pow(1 - clamp(seconds / 1.8), 3);
    const reaches = [pipe.tanks[0] + pipe.w * 1.7, pipe.tanks[1] + pipe.w * 1.7, W * 1.15], r = clamp(progress - 1, 0, 2), ri = Math.min(Math.floor(r), 1);
    const reach = mix(reaches[ri], reaches[ri + 1], smooth(r - ri)), from = scenes[k], to = scenes[k + 1];
    const common = p => { p.set("uRes", W, H); p.set("uMouse", mouse.x, mouse.y); p.set("uLean", ...lean); p.set("uTime", seconds); p.set("uRatio", ratio); p.set("uOpen", open); p.set("uBig", ...big); };

    dots.use(); common(dots);
    dots.feed("aFrom", from.pos, 2); dots.feed("aFromC", from.tint, 4, gl.UNSIGNED_BYTE); dots.feed("aTo", to.pos, 2); dots.feed("aToC", to.tint, 4, gl.UNSIGNED_BYTE);
    dots.feed("aOwn", bufs.own, 4, gl.UNSIGNED_BYTE); dots.feed("aSeed", bufs.seed, 4); dots.feed("aSpot", bufs.spot, 4);
    dots.set("uHi", ...hi); dots.set("uHiOn", hiOn); dots.set("uDim", 1 - Math.pow(0.7, 1 / layers));
    dots.set("uT", t); dots.set("uDot", KINDS[k] === CHART ? mix(from.size, to.size, t) : to.size); dots.set("uGrain", narrow ? (W < 600 ? 0.85 : 1.25) : clamp(W / 1440, 0.85, 1.5) * 1.08);
    dots.set("uKindA", KINDS[k]); dots.set("uKindB", KINDS[k + 1]); dots.set("uReach", reach); dots.set("uSmall", ...small);
    dots.set("uPipe", pipe.x, pipe.y, pipe.h, pipe.mouth); dots.set("uTanks", ...pipe.tanks, pipe.w); dots.set("uTankH", pipe.high); dots.set("uSpeed", narrow ? 0.05 : 0.036);
    const inCloud = clamp(1 - progress * 2.5);
    if (inCloud) { dots.set("uLine", inCloud * 0.3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs.lines); gl.drawElements(gl.LINES, bufs.count, gl.UNSIGNED_SHORT, 0); }
    dots.set("uLine", 0); gl.drawArrays(gl.POINTS, 0, M * layers);

    if (inCloud) {
      labels3d.use(); common(labels3d);
      labels3d.feed("aSpot", bufs.words, 4); labels3d.feed("aTint", bufs.wordTint, 4, gl.UNSIGNED_BYTE);
      labels3d.set("uShow", inCloud); labels3d.set("uSide", narrow ? 140 : clamp(big[2] * 0.6, 150, 250)); labels3d.set("uCount", bufs.wordCount);
      gl.drawArrays(gl.POINTS, 0, bufs.wordCount);
    }

    // Lines and labels on top, only when something in them has changed
    const pipeOn = clamp((progress - 0.5) * 2.4) * clamp(1 - (progress - 3) * 4), lit = pipeOn ? litChecks(seconds) : "", key = progress + "/" + lit;
    if (dirty || key !== lastOver) {
      dirty = false; lastOver = key;
      pen.globalAlpha = 1; pen.clearRect(0, 0, W, H);
      if (pipeOn) drawPipe(pipeOn, reach, lit);
      writeLabels(from, clamp(1 - t * 5)); writeLabels(to, clamp(t * 5 - 4));
    }
  }

  let lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastW || !narrow) { lastW = innerWidth; build(); } });
  addEventListener("scroll", () => { readScroll(false); if (!matchMedia("(hover: hover)").matches) mouse.x = mouse.y = -9999; }, { passive: true });
  build();
  document.fonts.ready.then(build);
  requestAnimationFrame(draw);
})();
