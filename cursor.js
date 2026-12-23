/* ==========================================================================
   Asif Ahmed — Portfolio · "Margin-note" cursor
   --------------------------------------------------------------------------
   Editorial pointer treatment for the Paper / Ink / Red language:
   • a small red ink dot that tracks the pointer exactly
   • a soft halo that lags behind it
   • a hairline ink trail that dissolves like pencil dust
   • a margin note that reads the section (or link) under the pointer,
     bilingual via data-cursor-note-en / data-cursor-note-de

   Behaviour rules
   • pointer-fine devices only (never on touch / coarse pointers)
   • the native cursor is hidden only while the ink dot is on screen,
     so the pointer is never lost on load, on blur, or when resting
   • trail + halo stay visible on both paper and dark ink sections
     (theme is sampled from the element under the pointer)
   • prefers-reduced-motion → dot + note only, no trail, no smoothing
   • self-contained: injects its own styles, no CSS edits needed
   ========================================================================== */
(() => {
  const root = document.documentElement;
  if (root.dataset.inkCursor === "on") return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  root.dataset.inkCursor = "on";

  const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  let isReduced = reduceMQ.matches;
  if (typeof reduceMQ.addEventListener === "function") {
    reduceMQ.addEventListener("change", (e) => {
      isReduced = e.matches;
      if (isReduced) trail.length = 0;
    });
  }

  /* ---------------------------------------------------------------- palette */
  const LIGHT = "227, 37, 27";     /* crimson on paper */
  const BRIGHT = "255, 86, 74";    /* bright crimson on dark ink */
  const CHARCOAL = "26, 25, 24";

  /* ------------------------------------------------------------------ styles */
  const css = document.createElement("style");
  css.textContent = `
    html.has-ink-cursor,
    html.has-ink-cursor * { cursor: none !important; }
    html.has-ink-cursor input,
    html.has-ink-cursor textarea,
    html.has-ink-cursor select,
    html.has-ink-cursor [contenteditable="true"] { cursor: auto !important; }

    #inkTrail {
      position: fixed; inset: 0; width: 100%; height: 100%;
      pointer-events: none; z-index: 9996; opacity: .92;
    }
    .ink-halo {
      position: fixed; top: 0; left: 0; width: 88px; height: 88px;
      margin: -44px 0 0 -44px; border-radius: 50%;
      background: radial-gradient(circle,
        rgba(${LIGHT}, .15) 0%,
        rgba(${LIGHT}, .065) 44%,
        rgba(${LIGHT}, 0) 72%);
      pointer-events: none; z-index: 9997;
      transform: translate3d(-100px, -100px, 0);
      transition: opacity .22s ease;
      opacity: 0;
    }
    html.ink-on-dark .ink-halo {
      background: radial-gradient(circle,
        rgba(${BRIGHT}, .24) 0%,
        rgba(${BRIGHT}, .10) 44%,
        rgba(${BRIGHT}, 0) 72%);
    }
    html.ink-pointer .ink-halo { opacity: 1; }

    .ink-dot {
      position: fixed; top: 0; left: 0; width: 8px; height: 8px;
      margin: -4px 0 0 -4px; border-radius: 50%;
      background: rgb(227, 37, 27);
      box-shadow:
        0 0 0 1.6px rgba(255, 255, 252, .96),
        0 1px 6px rgba(13, 12, 11, .32);
      pointer-events: none; z-index: 9999;
      transform: translate3d(-100px, -100px, 0);
      transition: opacity .18s ease, scale .22s cubic-bezier(.22, 1, .36, 1), background-color .2s ease;
      opacity: 0;
    }
    html.ink-pointer .ink-dot { opacity: 1; }
    html.ink-pointer .ink-dot.is-idle { opacity: .72; }
    html.ink-on-dark .ink-dot { background: rgb(255, 62, 50); }
    .ink-dot.is-link {
      scale: 1.7;
      box-shadow:
        0 0 0 1.6px rgba(255, 255, 252, .96),
        0 0 0 6px rgba(227, 37, 27, .14);
    }
    html.ink-on-dark .ink-dot.is-link {
      box-shadow:
        0 0 0 1.6px rgba(255, 255, 252, .96),
        0 0 0 6px rgba(255, 86, 74, .22);
    }
    .ink-dot.is-down { scale: .72; }
    .ink-dot.is-idle { scale: .84; }

    .ink-note {
      position: fixed; top: 0; left: 0; z-index: 9999;
      box-sizing: border-box; max-width: 292px;
      padding: 5px 10px 5px 11px;
      border: 1px solid rgba(${CHARCOAL}, .22);
      border-left: 2px solid rgb(227, 37, 27);
      background: rgb(255, 255, 253);
      box-shadow:
        0 1px 2px rgba(${CHARCOAL}, .07),
        0 12px 28px -18px rgba(${CHARCOAL}, .6);
      font-family: ui-monospace, "SFMono-Regular", "Menlo", "Consolas", monospace;
      font-size: 10.5px; line-height: 1.55; letter-spacing: .15em;
      text-transform: uppercase; color: rgb(${CHARCOAL});
      white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      pointer-events: none; user-select: none;
      opacity: 0; transform: translate3d(-100px, -100px, 0);
      transition: opacity .16s ease, background-color .2s ease, color .2s ease, border-color .2s ease;
    }
    html.ink-on-dark .ink-note {
      background: rgb(22, 21, 20);
      color: rgb(243, 238, 228);
      border-color: rgba(243, 238, 228, .24);
      border-left-color: rgb(255, 86, 74);
      box-shadow:
        0 1px 2px rgba(0, 0, 0, .45),
        0 12px 28px -16px rgba(0, 0, 0, .85);
    }
    .ink-note.is-visible { opacity: 1; }
    .ink-note.is-link {
      text-transform: none; letter-spacing: .04em;
      padding-right: 10px;
    }
    .ink-note em {
      font-style: normal; color: rgb(227, 37, 27); margin-right: .55em;
      letter-spacing: 0;
    }
    html.ink-on-dark .ink-note em { color: rgb(255, 86, 74); }
    @media (prefers-reduced-motion: reduce) {
      .ink-halo, .ink-dot, .ink-note { transition: none; }
    }
    @media print { #inkTrail, .ink-halo, .ink-dot, .ink-note { display: none !important; } }
  `;
  document.head.appendChild(css);

  /* ------------------------------------------------------------------ layer */
  const canvas = document.createElement("canvas");
  canvas.id = "inkTrail";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  const halo = document.createElement("div");
  halo.className = "ink-halo";
  halo.setAttribute("aria-hidden", "true");
  document.body.appendChild(halo);

  const dot = document.createElement("div");
  dot.className = "ink-dot";
  dot.setAttribute("aria-hidden", "true");
  document.body.appendChild(dot);

  const note = document.createElement("div");
  note.className = "ink-note";
  note.setAttribute("aria-hidden", "true");
  document.body.appendChild(note);

  /* ----------------------------------------------------------------- canvas */
  const ctx = canvas.getContext("2d");
  const trail = [];                 /* {x, y, t} */
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    trail.length = 0;
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas, { passive: true });

  /* ------------------------------------------------------------------ state */
  let px = -100, py = -100;         /* exact pointer */
  let hx = -100, hy = -100;         /* halo, eased */
  let visible = false;              /* pointer is inside the page */
  let overLink = false;
  let down = false;
  let noteVisible = false;
  let noteHTML = "";
  let onDark = false;
  const TRAIL_MAX = 22;
  const TRAIL_LIFE = 320;           /* ms */
  let lastMove = 0;
  let lastTheme = 0;

  /* ------------------------------------------------------------- note logic */
  const clean = (s) => (s || "").replace(/\s+/g, " ").trim();

  function lang() {
    return (document.documentElement.lang || "en").toLowerCase().startsWith("de") ? "de" : "en";
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function readNote(section, l) {
    if (!section || !section.dataset) return "";
    const en = section.dataset.cursorNoteEn;
    const de = section.dataset.cursorNoteDe;
    if (l === "de") return clean(de || en);
    return clean(en || de);
  }

  function sectionLabel(section) {
    if (!section) return "";
    const l = lang();
    let name = readNote(section, l);

    /* body sections that continue a chapter cover borrow its margin note */
    let prev = section.previousElementSibling;
    while (!name && prev) {
      if (prev.tagName === "SECTION") name = readNote(prev, l);
      prev = prev.previousElementSibling;
    }
    if (name) return name;

    const sections = Array.from(document.querySelectorAll("section"));
    const i = sections.indexOf(section);
    const num = i >= 0 ? String(i + 1).padStart(2, "0") + " — " : "";
    const head = section.querySelector("h2, h1, h3");
    let fallback = head ? clean(head.textContent) : "";
    if (!fallback) fallback = clean(section.id.replace(/[-_]/g, " "));
    if (fallback.length > 34) fallback = fallback.slice(0, 32).trimEnd() + "…";
    return fallback ? num + fallback : "";
  }

  function labelFor(el) {
    if (!el || el.nodeType !== 1) return null;
    const l = lang();
    const link = el.closest("a, button, [role='button'], [data-cursor-hover]");

    if (link) {
      const custom = link.dataset["cursorNote" + (l === "de" ? "De" : "En")] ||
                     link.dataset.cursorNoteEn || link.dataset.cursorNoteDe;
      let text = custom || clean(link.getAttribute("aria-label") || link.textContent);
      text = text.replace(/[\s↓↑→↗]+$/u, "").trim();
      const t = text.length > 28 ? text.slice(0, 26).trimEnd() + "…" : text;
      if (t) return { html: "<em>→</em>" + escapeHtml(t), link: true };
    }

    const name = sectionLabel(el.closest("section"));
    if (!name) return null;
    return { html: escapeHtml(name), link: false };
  }

  function refreshNote(el) {
    const next = visible ? labelFor(el) : null;
    if (!next) {
      noteVisible = false;
      note.classList.remove("is-visible");
      return;
    }
    if (next.html !== noteHTML) {
      note.innerHTML = next.html;
      noteHTML = next.html;
    }
    note.classList.toggle("is-link", next.link);
    noteVisible = true;
  }

  function updateHover(target) {
    const link = target && target.closest
      ? target.closest("a, button, [role='button'], [data-cursor-hover]")
      : null;
    overLink = !!link;
    dot.classList.toggle("is-link", overLink);
    refreshNote(target);
  }

  /* ------------------------------------------------------------ theme probe */
  function parseColor(str) {
    const m = /rgba?\(([^)]+)\)/.exec(str || "");
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).map(Number);
    if (p.length < 3) return null;
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  }

  function isDarkElement(el) {
    let node = el;
    while (node && node.nodeType === 1) {
      if (node.dataset && node.dataset.cursorTheme) return node.dataset.cursorTheme === "dark";
      const c = parseColor(getComputedStyle(node).backgroundColor);
      if (c && c.a > 0.5) {
        const lum = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
        return lum < 0.4;
      }
      node = node.parentElement;
    }
    return false;
  }

  function updateTheme(force) {
    if (!visible) return;
    const now = performance.now();
    if (!force && now - lastTheme < 90) return;
    lastTheme = now;
    const el = document.elementFromPoint(px, py);
    const next = el ? isDarkElement(el) : false;
    if (next !== onDark) {
      onDark = next;
      root.classList.toggle("ink-on-dark", onDark);
    }
  }

  /* ----------------------------------------------------------- show / hide */
  function show() {
    if (visible) return;
    visible = true;
    hx = px;
    hy = py;
    lastMove = performance.now();
    root.classList.add("ink-pointer", "has-ink-cursor");
    const el = document.elementFromPoint(px, py);
    updateHover(el || document.body);
    updateTheme(true);
  }

  function hide() {
    if (!visible) return;
    visible = false;
    down = false;
    noteVisible = false;
    trail.length = 0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    root.classList.remove("has-ink-cursor", "ink-pointer");
    note.classList.remove("is-visible");
    dot.classList.remove("is-down", "is-link", "is-idle");
  }

  /* --------------------------------------------------------------- pointer */
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") { hide(); return; }
    px = e.clientX;
    py = e.clientY;
    lastMove = performance.now();
    if (!visible) show();
    updateHover(e.target);
    updateTheme(false);

    if (isReduced) return;
    const now = performance.now();
    const last = trail[trail.length - 1];
    if (!last) {
      trail.push({ x: px, y: py, t: now });
      return;
    }
    const dx = px - last.x;
    const dy = py - last.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 160) {
      /* pointer teleported (entered from outside / jumped) — start clean */
      trail.length = 0;
      trail.push({ x: px, y: py, t: now });
    } else if (dist > 2) {
      /* sample along the path so fast sweeps draw a curve, not a chord */
      const segs = Math.min(10, Math.max(1, Math.round(dist / 9)));
      for (let i = 1; i <= segs; i++) {
        trail.push({
          x: last.x + (dx * i) / segs,
          y: last.y + (dy * i) / segs,
          t: now,
        });
      }
      while (trail.length > TRAIL_MAX) trail.shift();
    }
  }, { passive: true });

  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    if (!visible) {
      px = e.clientX;
      py = e.clientY;
      show();
    }
    updateHover(e.target);
  }, { passive: true });

  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") return;
    if (!visible) {
      px = e.clientX;
      py = e.clientY;
      show();
    }
    down = true;
    lastMove = performance.now();
    dot.classList.add("is-down");
  }, { passive: true });

  const release = () => {
    down = false;
    dot.classList.remove("is-down");
  };
  document.addEventListener("pointerup", release, { passive: true });
  document.addEventListener("pointercancel", (e) => {
    release();
    if (e.pointerType === "touch") hide();
  }, { passive: true });

  /* leaving the page / window: give the native cursor back */
  document.addEventListener("pointerleave", hide, { passive: true });
  document.addEventListener("mouseout", (e) => {
    if (!e.relatedTarget && !e.toElement) hide();
  }, { passive: true });
  window.addEventListener("blur", hide);
  document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });

  /* --------------------------------------------------------------- animation */
  function drawTrail(now) {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    while (trail.length && now - trail[0].t > TRAIL_LIFE) trail.shift();
    if (trail.length < 2) return;

    const col = onDark ? BRIGHT : LIGHT;
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      const age = 1 - (now - b.t) / TRAIL_LIFE;      /* 1 fresh → 0 old */
      const weight = Math.pow(i / trail.length, 1.5);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.lineWidth = 0.7 + weight * 1.1;
      ctx.strokeStyle = `rgba(${col}, ${(0.5 * weight * Math.max(age, 0)).toFixed(3)})`;
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }

  function frame(now) {
    if (visible) {
      /* dot: exact tracking (precision matters for links) */
      dot.style.transform = `translate3d(${px}px, ${py}px, 0)`;

      /* halo: eased follow */
      if (isReduced) {
        hx = px;
        hy = py;
      } else {
        hx += (px - hx) * 0.16;
        hy += (py - hy) * 0.16;
      }
      halo.style.transform = `translate3d(${hx}px, ${hy}px, 0)`;

      /* margin note sits just off the pointer, flipping near the viewport edges */
      if (noteVisible) {
        const w = note.offsetWidth;
        const h = note.offsetHeight;
        const pad = 12;
        let x = px + 20;
        if (x + w > window.innerWidth - pad) x = px - w - 20;
        if (x < pad) x = pad;
        let y = py + 18;
        if (y + h > window.innerHeight - pad) y = py - h - 18;
        if (y < pad) y = pad;
        note.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        note.classList.add("is-visible");
      } else {
        note.classList.remove("is-visible");
      }

      const idle = now - lastMove > 1200 && !down;
      dot.classList.toggle("is-idle", idle && !overLink);

      if (!isReduced) drawTrail(now);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  /* keep the note honest when the language switches or the page scrolls */
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("[data-lang-btn]")) {
      setTimeout(() => {
        if (visible) refreshNote(document.elementFromPoint(px, py) || document.body);
      }, 60);
    }
  }, { passive: true });

  let scrollQueued = false;
  window.addEventListener("scroll", () => {
    if (!visible || scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      if (!visible) return;
      const el = document.elementFromPoint(px, py);
      updateHover(el || document.body);
      updateTheme(true);
    });
  }, { passive: true });
})();
