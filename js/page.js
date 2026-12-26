// Links, the top bar and the cloud at the end of the page.

(() => {
  const each = (selector, fn) => document.querySelectorAll(selector).forEach(fn);
  each("[data-linkedin]", a => { a.href = SITE.linkedin; });
  each("[data-github]", a => { a.href = SITE.github; });
  each("[data-mail]", a => { a.href = "mailto:" + SITE.email; });
  each("[data-address]", e => { e.textContent = SITE.email; });
  each("[data-cv]", a => { if (SITE.cv) { a.href = SITE.cv; a.hidden = false; } });

  // Clear over the sky, white over the rest
  const top = document.querySelector(".top"), story = document.querySelector(".story");
  const bar = () => top.classList.toggle("solid", story.getBoundingClientRect().bottom < 60);
  addEventListener("scroll", bar, { passive: true }); bar();

  // Menu links jump straight there instead of racing through the whole story
  each('a[href^="#"]', a => a.addEventListener("click", e => {
    const goal = document.querySelector(a.hash);
    if (!goal) return;
    e.preventDefault(); goal.scrollIntoView({ behavior: "instant" }); history.pushState(null, "", a.hash);
  }));

  // The cloud again at the end
  const box = document.querySelector(".contact"), canvas = document.getElementById("end-dots");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return;
  const total = 13000, rnd = makeRandom(3), sum = LOANS.grades.reduce((a, d) => a + d[1], 0), grades = new Uint8Array(total), own = new Uint8Array(total * 4);
  for (let i = 0; i < total; i++) { let r = rnd() * sum, g = 0; while ((r -= LOANS.grades[g][1]) > 0 && g < 6) g++; grades[i] = g; own.set([...hexToRgb(GRADE_COLOURS[g]), 255], i * 4); }
  const { spots, lines } = makeCloud(grades, 41), room = backdrop(gl), rgb = c => hexToRgb(c).map(v => v / 255);
  const bufs = { spot: buffer(gl, spots), own: buffer(gl, own), seed: buffer(gl, Float32Array.from({ length: total * 3 }, rnd)), lines: buffer(gl, lines, gl.ELEMENT_ARRAY_BUFFER) };
  const dots = program(gl, CLOUD_SHADER + `
    attribute vec4 aSpot, aOwn; attribute vec3 aSeed; uniform vec3 uBig; varying vec4 vC; varying float vGlow;
    void main() {
      vec3 q = inCloud(aSpot.xyz, aSeed, uBig); vGlow = 1.;
      vC = vec4(aOwn.rgb, mix(.4, .95, smoothstep(.75, 1.3, q.z)));
      gl_Position = onScreen(q.xy); gl_PointSize = max(1.5, aSpot.w * q.z * q.z * 3.6 * uRatio);
    }`, POINT_SHADER);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let w, h, ratio, on = false, mx = -9999, my = -9999;
  function size() {
    ratio = Math.min(devicePixelRatio || 1, 1.5); w = box.clientWidth; h = box.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio; gl.viewport(0, 0, canvas.width, canvas.height);
    draw(9000);
  }
  function draw(time) {
    const wide = w > 900, s = wide ? Math.min(w * 0.22, h * 0.52, 320) : Math.min(w * 0.32, 230);
    room(...THEME.backdrop.map(rgb), [wide ? 0.74 : 0.6, 0.5, 0.1, 0.1], w / h);
    dots.use();
    dots.set("uRes", w, h); dots.set("uMouse", mx, my); dots.set("uLean", 0, 0); dots.set("uTime", time / 1000); dots.set("uRatio", ratio); dots.set("uOpen", 1);
    dots.set("uBig", wide ? w * 0.73 : w * 0.52, wide ? h * 0.5 : h - s * 1.05, s);
    dots.feed("aSpot", bufs.spot, 4); dots.feed("aOwn", bufs.own, 4, gl.UNSIGNED_BYTE); dots.feed("aSeed", bufs.seed, 3);
    dots.set("uLine", 0.3); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bufs.lines); gl.drawElements(gl.LINES, lines.length, gl.UNSIGNED_SHORT, 0);
    dots.set("uLine", 0); gl.drawArrays(gl.POINTS, 0, total);
  }
  (function loop(time) { if (on && !calm.matches) draw(time); requestAnimationFrame(loop); })(0);
  new ResizeObserver(size).observe(box);
  new IntersectionObserver(e => { on = e[0].isIntersecting; }).observe(box);
  box.addEventListener("pointermove", e => { const b = box.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  box.addEventListener("pointerleave", () => { mx = my = -9999; });
})();
