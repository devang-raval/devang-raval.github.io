// One small moving chart per project. Left alone, each plays by itself. Move
// the pointer across it and you're in control.
//
// A chart gets: ctx, width, height, time in seconds, the project's colours
// (fg = text, hi = highlight), the pointer (at.x and at.y from 0 to 1, at.on),
// and a memory object it can keep numbers in between frames.
// Add yours here and use its name in data/projects.js.

const CHARTS = (() => {
  const TAU = Math.PI * 2, F = FIGURES;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const noise = i => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s); };
  // Which of n things is selected: the one under the pointer, or the next in turn
  const pick = (at, t, n, every = 2.6) => at.on ? Math.min(n - 1, Math.floor(at.x * n)) : Math.floor(t / every) % n;
  // Moves a remembered number towards its new value
  const glide = (mem, key, goal, speed = 0.12) => mem[key] = mem[key] === undefined || mem.jump ? goal : mem[key] + (goal - mem[key]) * speed;

  const dot = (ctx, x, y, r, fill, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); ctx.globalAlpha = 1; };
  const bar = (ctx, x, y, w, h, fill, alpha = 1) => { ctx.globalAlpha = alpha; ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1; };
  const text = (ctx, s, x, y, px, fill, align = "left", weight = 650, alpha = 1) => { ctx.globalAlpha = alpha; ctx.font = `${weight} ${px * SCALE.text}px "Anek Latin", sans-serif`; ctx.textAlign = align; ctx.fillStyle = fill; ctx.fillText(s, x, y); ctx.globalAlpha = 1; };
  const line = (ctx, pts, colour, width, alpha = 1) => { ctx.globalAlpha = alpha; ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineJoin = ctx.lineCap = "round"; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.globalAlpha = 1; };
  const pad = 24;
  // The big figure and its label in the top left corner
  const headline = (ctx, big, small, fg, hi, w) => { const px = (w > 420 ? 46 : 38) * SCALE.big / SCALE.text; text(ctx, big, pad, 22 + px * 0.72, px, hi, "left", 750); ctx.font = `750 ${px * SCALE.text}px "Anek Latin", sans-serif`; text(ctx, small, pad + ctx.measureText(big).width + 12, 22 + px * 0.72, w > 420 ? 20 : 17, fg, "left", 500); };

  return {
    // Return by share of loans funded, model against grade
    lending(ctx, w, h, t, { fg, hi }, at, mem) {
      const l = 30, r = w - 30, top = h * 0.3, b = h - 22, { model, grade } = LOANS.curves;
      const X = s => l + (s - 5) / 95 * (r - l), Y = v => b - (v - 5.1) / 1.85 * (b - top);
      const run = glide(mem, "run", at.on ? 5 + 95 * clamp((at.x * w - l) / (r - l)) : 52 + 44 * Math.sin(t * 0.5), 0.2);
      const i = clamp(Math.floor(run / 5) - 1, 0, 18), f = (run - model[i][0]) / 5, v = (d, k) => d[i][k] + (d[i + 1][k] - d[i][k]) * f;
      const m = model.map(d => [X(d[0]), Y(d[1])]), g = grade.map(d => [X(d[0]), Y(d[1])]);
      const fill = ctx.createLinearGradient(0, top, 0, b); fill.addColorStop(0, hi); fill.addColorStop(1, hi + "00");
      ctx.globalAlpha = 0.42; ctx.fillStyle = fill; ctx.beginPath(); m.forEach(p => ctx.lineTo(...p)); ctx.lineTo(r, h); ctx.lineTo(l, h); ctx.fill(); ctx.globalAlpha = 1;
      line(ctx, g, fg, 3, 0.65); line(ctx, m, hi, 5);
      line(ctx, [[X(run), Y(v(model, 1))], [X(run), h]], fg, 1.5, 0.6);
      dot(ctx, X(run), Y(v(grade, 1)), 6, fg); dot(ctx, X(run), Y(v(model, 1)), 10, hi);
      headline(ctx, v(model, 1).toFixed(1) + "%", "return if you fund " + Math.round(run) + "%", fg, hi, w);
      text(ctx, "Lending Club's grade: " + v(grade, 1).toFixed(1) + "%", pad, (w > 420 ? 84 : 76) * (1 + SCALE.big) / 2, w > 420 ? 20 : 17, fg, "left", 450, 0.85);
    },

    // 200 customers. The share that leaves depends on the contract
    churn(ctx, w, h, t, { fg, hi }, at, mem) {
      const k = pick(at, t, 3, 3.2), [name, rate] = F.contracts[k], now = glide(mem, "rate", rate / 100, 0.07);
      const cols = 25, s = (w - pad * 2) / cols, y0 = 78, rows = Math.min(8, Math.floor((h - y0 - 66) / s)), n = cols * rows, under = y0 + rows * s + 12;
      for (let i = 0; i < n; i++) {
        const x = pad + (i % cols + 0.5) * s, y = y0 + (Math.floor(i / cols) + 0.5) * s, rank = (i * 0.6180339) % 1;
        const go = ease(clamp((now - rank) * 14));
        // Leavers drop out of the bottom
        dot(ctx, x + Math.sin(t * 1.4 + i) * go * 3, y + go * (under + noise(i) * (h - under - 34) - y), s * 0.33, go > 0.02 ? hi : fg, 0.95);
      }
      headline(ctx, Math.round(now * 100) + "%", "left", fg, hi, w);
      F.contracts.forEach(([label], i) => text(ctx, label, pad + (w - pad * 2) * (i / 2), h - 6, 16, fg, ["left", "center", "right"][i], i === k ? 750 : 450, i === k ? 1 : 0.7));
    },

    // A normal week and a promo week, by type of store
    promo(ctx, w, h, t, { fg, hi }, at, mem) {
      const k = pick(at, t, 2, 3.4), [name, lift] = F.promo[k], up = glide(mem, "up", lift / 100, 0.09);
      const n = 10, gap = (w - pad * 2) / n, base = h - 24, unit = (base - 84) / 1.45;
      for (let i = 0; i < n; i++) {
        const promo = i >= 5, wave = 1 + Math.sin(t * 1.6 + i * 0.7) * 0.012, hh = unit * wave * (promo ? 1 + up : 1);
        bar(ctx, pad + i * gap + gap * 0.09, base - hh, gap * 0.82, hh, promo ? hi : fg, promo ? 1 : 0.9);
        if (promo) line(ctx, [[pad + i * gap + gap * 0.09, base - unit], [pad + i * gap + gap * 0.91, base - unit]], fg, 2, 0.55);
      }
      headline(ctx, "+" + Math.round(up * 100) + "%", "on a promo day", fg, hi, w);
      text(ctx, F.promo[0][0], pad, h - 6, 16, fg, "left", k ? 450 : 750, k ? 0.7 : 1); text(ctx, F.promo[1][0], w - pad, h - 6, 16, fg, "right", k ? 750 : 450, k ? 1 : 0.7);
    },

    // Cities by share of bad air days, before and after the fix
    rank(ctx, w, h, t, { fg, hi }, at, mem) {
      const p = glide(mem, "p", at.on ? clamp((at.x - 0.15) / 0.7) : ((t % 8) < 4 ? 0 : 1), 0.08), n = F.cities.length;
      mem.before ??= F.cities.map((c, i) => i);
      mem.after ??= F.cities.map(c => F.cities.filter(d => d[2] > c[2]).length);
      const gap = (w - pad * 2) / n, base = h - 24, top = 80;
      F.cities.forEach(([city, was, is], i) => {
        const mine = city === "Ahmedabad", e = ease(p), place = mem.before[i] + (mem.after[i] - mem.before[i]) * e, v = was + (is - was) * e;
        const x = pad + place * gap, hh = Math.max(3, v / 85 * (base - top));
        bar(ctx, x, base - hh, gap * 0.76, hh, mine ? hi : fg, mine ? 1 : 0.3);
        if (mine) { mem.x = x; mem.y = base - hh; mem.v = v; mem.rank = Math.round(place) + 1; }
      });
      headline(ctx, mem.rank + (["", "st", "nd", "rd"][mem.rank] || "th"), "Ahmedabad, " + Math.round(mem.v) + "% bad days", fg, hi, w);
      text(ctx, "As published", pad, h - 6, 16, fg, "left", p < 0.5 ? 750 : 450, p < 0.5 ? 1 : 0.7); text(ctx, "After the fix", w - pad, h - 6, 16, fg, "right", p < 0.5 ? 450 : 750, p < 0.5 ? 0.7 : 1);
    },

    // New sellers fall in. Some make a sale within 90 days, the rest don't
    funnel(ctx, w, h, t, { fg, hi }, at, mem) {
      const k = pick(at, t, 4, 3), [name, rate] = F.sellers[k], now = glide(mem, "rate", rate / 100, 0.08);
      const top = 66, floor = h - 30, fork = top + (floor - top) * 0.42;
      for (let i = 0; i < 90; i++) {
        const p = (t * 0.17 + noise(i)) % 1, y = top + p * (floor - top), sells = (i * 0.6180339) % 1 < now;
        const start = w / 2 + (noise(i + 9) - 0.5) * w * 0.5, mid = w / 2 + (noise(i + 9) - 0.5) * 30, end = (sells ? w * 0.75 : w * 0.25) + (noise(i + 30) - 0.5) * w * 0.34;
        const x = y < fork ? start + (mid - start) * ease((y - top) / (fork - top)) : mid + (end - mid) * ease(clamp((y - fork) / (floor - fork)));
        dot(ctx, x, y, y > fork && sells ? 6 : 4.5, y > fork && sells ? hi : fg, (y > fork && !sells ? 0.45 : 0.9) * clamp((1 - p) * 8));
      }
      headline(ctx, Math.round(now * 100) + "%", "made a sale", fg, hi, w);
      text(ctx, name, w - pad, 22 + 27, 17, fg, "right", 650);
      text(ctx, "Nothing in 90 days", pad, h - 6, 16, fg, "left", 450, 0.8); text(ctx, "Sold something", w - pad, h - 6, 16, hi, "right", 700);
    },

    // Average stars by how late the parcel was
    stars(ctx, w, h, t, { fg, hi }, at, mem) {
      const k = pick(at, t, 6, 1.7), [name, score] = F.reviews[k], v = glide(mem, "v", score, 0.12);
      const s = (w - pad * 2) / 5, r = Math.min(s * 0.47, h * 0.17), cy = 74 + (h - 74 - 46) / 2 + 4, late = k > 2;
      for (let i = 0; i < 5; i++) {
        const cx = pad + s * (i + 0.5);
        ctx.save(); ctx.beginPath();
        for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5 + Math.sin(t * 1.5 + i) * 0.04, d = q % 2 ? r * 0.46 : r; ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
        ctx.closePath(); ctx.globalAlpha = 0.16; ctx.fillStyle = fg; ctx.fill(); ctx.globalAlpha = 1; ctx.clip();
        ctx.fillStyle = late ? hi : fg; ctx.fillRect(cx - r, cy - r, r * 2 * clamp(v - i), r * 2.2); ctx.restore();
      }
      headline(ctx, v.toFixed(1), "stars", fg, late ? hi : fg, w);
      const gap = (w - pad * 2 - 12) / 5, y = h - 30;
      line(ctx, [[pad + 6, y], [w - pad - 6, y]], fg, 2, 0.4);
      for (let i = 0; i < 6; i++) dot(ctx, pad + 6 + i * gap, y, i === k ? 9 : 4, i === k ? (late ? hi : fg) : fg);
      text(ctx, name, clamp(pad + 6 + k * gap, 80, w - 80), h - 6, 16, fg, "center", 650);
    },

    // Rows move through the layers. The pointer stirs them
    pipeline(ctx, w, h, t, { fg, hi }, at, mem) {
      const L = [["Raw", fg, "exactly what the API sent"], ["Bronze", THEME.bronze, "every version of every record"], ["Silver", "#cfdaf0", "cleaned, with dates for each version"], ["Gold", hi, "views for reporting"]];
      const k = pick(at, t, 4, 3), top = 96, b = h - 12, X = i => w * i / 4;
      bar(ctx, X(k), top - 12, w / 4, b - top + 24, fg, 0.09);
      for (let i = 0; i < 150; i++) {
        const p = (t * 0.05 + noise(i)) % 1; let x = p * (w + 30) - 15;
        const lane = Math.floor(noise(i + 40) * 7), neat = top + 8 + lane * (b - top - 16) / 6, messy = top + noise(i + 7) * (b - top) + Math.sin(t * 2 + i) * 7;
        let y = messy + (neat - messy) * ease(clamp((x - X(1)) / (w / 4)));
        const q = clamp(Math.floor(x / w * 4), 0, 3);
        if (q > 1 && noise(i + 13) > 0.55) { dot(ctx, x, y, 2.6, L[q][1], clamp(0.35 - (x - X(2)) / w)); continue; }
        if (at.on) { const dx = x - at.x * w, dy = y - at.y * h, d = Math.hypot(dx, dy); if (d < 60) { x += dx / (d + 1) * (60 - d) * 0.5; y += dy / (d + 1) * (60 - d) * 0.5; } }
        dot(ctx, x, y, q > 1 ? 5.4 : 4, L[q][1], 0.95);
      }
      for (let i = 1; i < 4; i++) line(ctx, [[X(i), top - 12], [X(i), h]], L[i][1], 2, 0.8);
      headline(ctx, L[k][0], "", fg, L[k][1], w); text(ctx, L[k][2], pad, (w > 420 ? 82 : 74) * (1 + SCALE.big) / 2, 17, fg, "left", 450);
    },

    // Customer groups above, the sales they bring in below
    share(ctx, w, h, t, { fg, hi }, at, mem) {
      const S = F.segments, W = w - pad * 2;
      let k = Math.floor(t / 2.6) % S.length;
      if (at.on) { const low = at.y > 0.62 ? 2 : 1; let sum = 0; const goal = clamp((at.x * w - pad) / W) * 100; k = S.findIndex(s => (sum += s[low]) >= goal - 0.01); if (k < 0) k = S.length - 1; }
      const y1 = 78, th = (h - y1) * 0.22, y2 = h - th - 26;
      let a = 0, c = 0;
      S.forEach(([, people, sales], i) => {
        const on = glide(mem, "on" + i, i === k ? 1 : 0, 0.15), x1 = pad + a / 100 * W, w1 = people / 100 * W - 3, x2 = pad + c / 100 * W, w2 = sales / 100 * W - 3;
        const colour = on > 0.5 ? hi : fg;
        ctx.globalAlpha = 0.1 + on * 0.4; ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(x1, y1 + th); ctx.bezierCurveTo(x1, (y1 + th + y2) / 2, x2, (y1 + th + y2) / 2, x2, y2); ctx.lineTo(x2 + w2, y2); ctx.bezierCurveTo(x2 + w2, (y1 + th + y2) / 2, x1 + w1, (y1 + th + y2) / 2, x1 + w1, y1 + th); ctx.fill(); ctx.globalAlpha = 1;
        bar(ctx, x1, y1, w1, th, colour, 0.35 + on * 0.65); bar(ctx, x2, y2, w2, th, colour, 0.35 + on * 0.65);
        a += people; c += sales;
      });
      headline(ctx, S[k][0], "", fg, hi, w * 0.8);
      text(ctx, S[k][1] + "% of customers, " + S[k][2] + "% of sales", w - pad, h - 6, 17, fg, "right", 550);
    },

    // One ticket, passed on 0 to 5 times
    handoff(ctx, w, h, t, { fg, hi }, at, mem) {
      const k = pick(at, t, 6, 2.4), v = glide(mem, "v", F.handoffs[k], 0.12), n = 6, cx = w / 2, cy = 70 + (h - 70 - 14) / 2, rx = Math.min(w / 2 - 50, 210), ry = (h - 70) / 2 - 30;
      const node = i => { const a = -Math.PI / 2 + i * TAU / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }, order = [0, 3, 1, 4, 2, 5];
      if (mem.k !== k) { mem.k = k; mem.since = t; }
      const s = Math.min((t - mem.since) * 3.2, k), j = Math.min(Math.floor(s), Math.max(0, k - 1)), f = k ? ease(clamp(s - j)) : 0;
      for (let i = 0; i < k && i <= j; i++) { const p = node(order[i]), q = node(order[i + 1]), g = i < j ? 1 : f; line(ctx, [p, [p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g]], hi, 3.5, 0.75); }
      for (let i = 0; i < n; i++) dot(ctx, ...node(i), 15, fg);
      const p = node(order[j]), q = node(order[Math.min(j + 1, 5)]);
      dot(ctx, p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, 10 + Math.sin(t * 5) * 1.2, hi);
      headline(ctx, Math.round(v) + "%", "on time", fg, hi, w);
      text(ctx, k === 0 ? "Never passed on" : k === 5 ? "Passed on 5 times or more" : "Passed on " + (k === 1 ? "once" : k === 2 ? "twice" : k + " times"), w - pad, h - 6, 16, fg, "right", 650);
    },

    // The more small shipments travel together, the lower the freight bill
    merge(ctx, w, h, t, { fg, hi }, at, mem) {
      const part = glide(mem, "s", at.on ? clamp((at.x * w - pad) / (w - pad * 2)) * 50 : 20 + 18 * Math.sin(t * 0.6), 0.12);
      const lanes = 4, top = 76, lh = (h - top - 6) / lanes, s = Math.min(lh * 0.62, 30);
      for (let i = 0; i < lanes; i++) {
        const y = top + i * lh + (lh - s) / 2;
        line(ctx, [[0, y + s + 4], [w, y + s + 4]], fg, 1.5, 0.35);
        for (let k = 0; k < 6; k++) {
          const p = (t * 0.045 + k / 6 + i * 0.13) % 1, x = p * (w + 160) - 80, joined = ((i * 6 + k) * 0.6180339) % 1 < part / 50 * 0.98;
          mem["j" + i + k] = (mem["j" + i + k] ?? 0) + ((joined ? 1 : 0) - (mem["j" + i + k] ?? 0)) * 0.1;
          const j = mem["j" + i + k], gap = (1 - j) * 14 + 2;
          bar(ctx, x - s - gap / 2, y, s, s, j > 0.5 ? hi : fg, 0.95); bar(ctx, x + gap / 2, y, s, s, j > 0.5 ? hi : fg, 0.95);
        }
      }
      headline(ctx, "$" + (part * F.merged).toFixed(1) + "M", "saved by merging " + Math.round(part) + "%", fg, hi, w);
    },

    // Extra sales by how often people saw the ad
    race(ctx, w, h, t, { fg, hi }, at, mem) {
      const n = F.views.length, k = pick(at, t, n, 2), gap = (w - pad * 2) / n, base = h - 26, top = 82;
      F.views.forEach(([name, lift], i) => {
        const on = glide(mem, "o" + i, i === k ? 1 : 0, 0.15), hh = Math.max(5, lift / 101 * (base - top)) * (1 + Math.sin(t * 1.4 + i) * 0.01);
        bar(ctx, pad + i * gap + 4, base - hh, gap - 8, hh, on > 0.5 ? hi : fg, 0.55 + on * 0.45);
        if (w > 330) text(ctx, name.replace(" to ", "–").replace("Over 200", "200+"), pad + (i + 0.5) * gap, h - 6, 15, fg, "center", i === k ? 750 : 450);
      });
      headline(ctx, F.views[k][1] ? "+" + F.views[k][1] + "%" : "No gain", F.views[k][1] ? "more sales" : "", fg, hi, w);
    },

    // Profit and loss by product line
    margins(ctx, w, h, t, { fg, hi }, at, mem) {
      const n = F.margins.length, k = pick(at, t, n, 1.8), gap = (w - pad * 2) / n, top = 82, b = h - 6, zero = top + (b - top) * 0.6, unit = (zero - top) / 1.56;
      F.margins.forEach(([name, v], i) => {
        const on = glide(mem, "o" + i, i === k ? 1 : 0, 0.15), hh = v * unit * (1 + Math.sin(t * 1.3 + i) * 0.012);
        bar(ctx, pad + i * gap + 3, Math.min(zero, zero - hh), gap - 6, Math.abs(hh), v < 0 ? hi : fg, 0.55 + on * 0.45);
      });
      line(ctx, [[pad, zero], [w - pad, zero]], fg, 2, 0.8);
      const [name, v] = F.margins[k];
      headline(ctx, (v < 0 ? "-$" : "$") + Math.abs(v).toFixed(2) + "M", name, fg, v < 0 ? hi : fg, w);
    },

    // The beat fades as fewer people wear the band
    // A heart monitor at normal paper speed, 25 mm a second. Each beat stands for a
    // volunteer and goes flat if they weren't wearing the band that day.
    pulse(ctx, w, h, t, { fg, hi }, at, mem) {
      const n = F.wear.length, inner = w - pad * 2;
      const day = glide(mem, "d", at.on ? clamp((at.x * w - pad) / inner) * (n - 1) : (t * 4) % (n + 8), at.on ? 0.25 : 1), d = Math.min(Math.round(day), n - 1), worn = F.wear[d] / 100;
      const days = h - 28, tall = Math.min(38, h * 0.12), top = 66, foot = days - tall - 14, mm = Math.max(1, Math.min((foot - top) / 38, Math.max(w / 145, 3.6))), zero = (top + foot) / 2 + mm * 8, speed = mm * 25;

      // Paper: small squares of 1 mm, large ones of 5
      for (const [step, alpha] of mm > 3 ? [[1, 0.05], [5, 0.13]] : [[5, 0.13]]) {
        ctx.beginPath(); ctx.strokeStyle = fg; ctx.lineWidth = 1; ctx.globalAlpha = alpha;
        for (let x = 0; x <= w; x += mm * step) { ctx.moveTo(x, top); ctx.lineTo(x, foot); }
        for (let y = zero - Math.floor((zero - top) / mm / step) * mm * step; y <= foot; y += mm * step) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
        ctx.stroke(); ctx.globalAlpha = 1;
      }

      // One beat in millivolts, s seconds from its peak: P, Q, R, S, then T, which falls faster than it rises
      const bump = (s, at, width, size) => size * Math.exp(-((s - at) ** 2) / (2 * width * width));
      const beat = s => bump(s, -0.165, 0.021, 0.13) + bump(s, -0.034, 0.008, -0.1) + bump(s, 0, 0.0105, 1.1) + bump(s, 0.034, 0.0095, -0.26) + bump(s, 0.27, s < 0.27 ? 0.056 : 0.034, 0.29);
      // About 66 beats a minute, a little quicker breathing in than breathing out
      const every = 60 / 66, when = k => k * every + 0.04 * Math.sin(k * every * 1.5) + 0.022 * noise(k);
      const on = k => { const key = "b" + k % 64; return glide(mem, key, (k * 0.6180339) % 1 < worn ? 1 : 0, 0.1); };
      const shiver = s => { const i = Math.floor(s), f = s - i; return noise(i) * (1 - f) + noise(i + 1) * f - 0.5; };

      const now = 40 + t, wide = w / speed, head = (now % wide) * speed, start = now - now % wide, gap = mm * 6;
      const first = Math.floor((now - wide) / every) - 1, last = Math.ceil(now / every) + 1, worth = {};
      for (let k = first; k <= last; k++) worth[k] = [when(k), on(k)];
      const level = s => {
        let v = 0, live = 0;
        const k = Math.round(s / every);
        for (let j = k - 1; j <= k + 1; j++) if (worth[j]) {
          const [peak, a] = worth[j], away = s - peak;
          v += beat(away) * a * (1 + 0.05 * Math.sin(peak * 1.5));
          live = Math.max(live, a * clamp((0.5 - Math.abs(away - 0.05)) * 12));
        }
        return v + live * (0.022 * Math.sin(s * 1.5) + 0.03 * shiver(s * 70)) + 0.006 * shiver(s * 45);
      };
      // The newest part is brightest; the last sweep fades until it's drawn over
      const trace = (from, to, since) => {
        for (let a = from; a < to; a += 36) {
          const pts = [], b = Math.min(to, a + 36);
          for (let x = a; x < b; x += 0.8) pts.push([x, zero - level(since + x / speed) * mm * 20]);
          pts.push([b, zero - level(since + b / speed) * mm * 20]);
          line(ctx, pts, hi, 2.2, 1 - 0.62 * clamp((now - since - a / speed) / wide));
        }
      };
      trace(0, head, start);
      if (head + gap < w) trace(head + gap, w, start - wide);
      const y = zero - level(now) * mm * 20;
      dot(ctx, head, y, 9, hi, 0.22); dot(ctx, head, y, 3.6, hi);

      // The eight weeks, a bar a day
      const dw = inner / n;
      F.wear.forEach((v, i) => bar(ctx, pad + i * dw, days - tall * v / 100, Math.max(1.5, dw - 2), tall * v / 100, i === d ? hi : fg, i === d ? 1 : 0.32));
      text(ctx, "Day 1", pad, h - 6, 16, fg, "left", 450, 0.8); text(ctx, "Day " + n, w - pad, h - 6, 16, fg, "right", 450, 0.8);
      headline(ctx, F.wear[d] + "%", "wore it on day " + (d + 1), fg, hi, w);
    },

    // For projects without a chart yet: a field of dots that follows the pointer
    plain(ctx, w, h, t, { fg, hi }, at) {
      const s = 26;
      for (let y = 20; y < h; y += s) for (let x = 24; x < w - 12; x += s) {
        const v = at.on ? clamp(1 - Math.hypot(x - at.x * w, y - at.y * h) / 130) * 2 : Math.sin(x * 0.02 + t) + Math.cos(y * 0.03 - t * 0.8);
        dot(ctx, x, y, 3 + v * 2.4, v > 1.2 ? hi : fg, 0.9);
      }
    }
  };
})();
