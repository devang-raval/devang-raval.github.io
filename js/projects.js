// Lays out the projects, runs their charts and opens the panel.

(() => {
  const tiles = document.getElementById("tiles"), panel = document.getElementById("panel"), head = panel.querySelector(".panel-head");
  const running = new Set();
  let current = null;

  function chart(canvas, project, area) {
    const ctx = canvas.getContext("2d"), [, fg, hi] = project.colours, run = CHARTS[project.chart] || CHARTS.plain;
    const at = { x: 0.5, y: 0.5, on: false }, mem = { jump: calm.matches };
    let w = 0, h = 0, begun = null;
    const item = {
      draw(now) {
        if (w < 60 || h < 120) return;   // no room to draw anything useful
        begun ??= now;
        ctx.clearRect(0, 0, w, h);
        run(ctx, w, h, calm.matches ? 0.5 : (now - begun) / 1000, { fg, hi }, at, mem);
      }
    };
    new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * ratio; canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      item.draw(performance.now());
    }).observe(canvas);
    const move = e => {
      const box = canvas.getBoundingClientRect();
      at.x = Math.max(0, Math.min(0.999, (e.clientX - box.left) / box.width)); at.y = (e.clientY - box.top) / box.height; at.on = true;
      if (calm.matches) item.draw(performance.now());
    };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerdown", move);
    area.addEventListener("pointerleave", () => { at.on = false; });
    return item;
  }

  const seen = new IntersectionObserver(entries => entries.forEach(e => e.isIntersecting ? running.add(e.target.item) : running.delete(e.target.item)));

  const el = (tag, name = "", text = "") => { const e = document.createElement(tag); e.className = name; e.textContent = text; return e; };
  const dress = (e, project) => { e.style.cssText = `--bg:${project.colours[0]};--fg:${project.colours[1]};--hi:${project.colours[2]}`; return e; };
  const open = project => { location.hash = project.id; };
  const picture = (project, area) => { const c = el("canvas"); c.setAttribute("aria-hidden", "true"); area.append(c); c.item = chart(c, project, area); seen.observe(c); };
  const button = project => { const b = el("button", "button", "Open project"); b.type = "button"; b.setAttribute("aria-label", "Open " + project.name); b.addEventListener("click", () => open(project)); return b; };
  // The point that goes best with the chart. The first one unless listed here
  const BEST = { "rossmann-sales": 1, "health-band": 1, "ab-test": 1 };
  const finding = project => project.points[BEST[project.id] || 0];

  for (const project of PROJECTS) {
    const sheet = dress(el("article", "sheet"), project), words = el("div", "sheet-words"), show = el("div", "sheet-chart");
    words.append(el("h3", "", project.name), el("p", "line", project.line), el("p", "found", finding(project)), button(project));
    sheet.append(words, show); tiles.append(sheet); picture(project, show);
  }

  (function loop(now) {
    if (!calm.matches) { if (current) current.draw(now); else running.forEach(item => item.draw(now)); }   // only the open one while the panel is up
    requestAnimationFrame(loop);
  })(performance.now());

  // The panel. Its address is yoursite/#project-id, so a project can be sent as a link.

  function show(project) {
    const $ = s => panel.querySelector(s);
    head.style.cssText = `--bg:${project.colours[0]};--fg:${project.colours[1]}`;
    $("h2").textContent = project.name;
    $(".hint").textContent = project.hint || "";
    $(".panel-story").textContent = project.story;
    $(".panel-points").replaceChildren(...project.points.map(p => Object.assign(document.createElement("li"), { textContent: p })));
    $(".pictures").replaceChildren(...project.pictures.map(([file, title]) => {
      const figure = document.createElement("figure"), img = new Image(1456, 818), caption = document.createElement("figcaption");
      img.src = `images/${project.id}/${file}`; img.alt = title; img.loading = "lazy"; img.decoding = "async"; caption.textContent = title;
      figure.append(img, caption);
      return figure;
    }));
    $(".pictures").hidden = !project.pictures.length;
    $(".panel-tools").textContent = "Tools: " + project.tools + ".";
    const code = $(".panel-code"); code.hidden = !project.code; code.href = project.code || "#";

    const box = head.querySelector(".panel-chart"), canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const fresh = box.cloneNode(false); fresh.append(canvas); box.replaceWith(fresh);
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0; $(".pictures").scrollLeft = 0;
    document.documentElement.classList.add("busy");
    current = chart(canvas, project, fresh);
  }

  function follow() {
    const project = PROJECTS.find(p => "#" + p.id === location.hash);
    if (project) show(project); else if (panel.open) panel.close();
  }
  panel.addEventListener("close", () => {
    current = null;
    document.documentElement.classList.remove("busy");
    if (PROJECTS.some(p => "#" + p.id === location.hash)) history.replaceState(null, "", location.pathname + location.search);
  });
  panel.querySelector(".close").addEventListener("click", () => panel.close());
  panel.addEventListener("click", e => { if (e.target === panel) panel.close(); });
  addEventListener("hashchange", follow);
  follow();
})();
