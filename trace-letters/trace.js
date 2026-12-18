// Trace a letter: drag along each stroke from the green dot, in the arrow's direction. Off-path or backwards just pauses.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const L = window.LETTERS;
  const STEP = 2;                       // sample spacing along each path, in guide units (letter height = 100)
  const LOOK = 14;                      // how many samples ahead the finger may be and still count
  const TOL = { easy: 26, medium: 16 }; // max distance from the path centre line, guide units
  const WIDTH = 13;                     // drawn stroke width
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let set = "upper", queue = [], qi = 0, ch = "", tol = "easy";
  let svg = null, strokes = [], si = 0, down = false, modelling = false;

  function el(name, attrs, parent) {
    const e = document.createElementNS(NS, name);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  }
  function setOf(c) { return L.upper[c] ? "upper" : L.lower[c] ? "lower" : L.digit[c] ? "digit" : null; }
  function nameOf(c) {
    const s = setOf(c);
    return s === "upper" ? "big " + c : s === "lower" ? "little " + c : c;
  }
  function say(t) {
    if (!$("speak").checked || !window.speechSynthesis) return;
    try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(t)); } catch (e) { /* no voice: stay silent */ }
  }
  function show(which) {
    for (const id of ["home", "play"]) $(id).hidden = id !== which;
    $("tohome").hidden = which === "home";
  }

  // ---------- home ----------
  function grid() {
    const g = $("grid"); g.textContent = "";
    for (const c of Object.keys(L[set])) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "letter"; b.textContent = c;
      b.setAttribute("aria-label", "Trace " + nameOf(c));
      b.addEventListener("click", () => begin([c]));
      g.append(b);
    }
  }
  // show the pad first: older iPad Safari (iPadOS 16) measures hidden SVG paths as length 0 at (0,0), which put the first
  // letter's dot and path in the corner so no drag ever lined up (Ross 12-18)
  function begin(list) { queue = list; qi = 0; show("play"); load(queue[0]); }

  // ---------- building a letter ----------
  function load(c) {
    ch = c; si = 0; modelling = false;
    const pad = $("pad"); pad.textContent = "";
    svg = el("svg", { role: "img", "aria-label": "Trace " + nameOf(c) }, pad);
    const defs = el("g", {}, svg);
    const paths = L[setOf(c)][c];
    // measure to fit the viewBox
    const tmp = paths.map((d) => el("path", { d: d, class: "track" }, defs));
    let x0 = Infinity, x1 = -Infinity;
    svg.setAttribute("viewBox", "-50 -22 260 186");
    for (const p of tmp) { const b = p.getBBox(); x0 = Math.min(x0, b.x); x1 = Math.max(x1, b.x + b.width); }
    defs.remove();
    const w = Math.max(x1 - x0 + 70, 150), left = (x0 + x1) / 2 - w / 2;
    svg.setAttribute("viewBox", left + " -22 " + w + " 186");
    el("line", { x1: left, x2: left + w, y1: 0, y2: 0, class: "guide" }, svg);
    el("line", { x1: left, x2: left + w, y1: 50, y2: 50, class: "guide mid" }, svg);
    el("line", { x1: left, x2: left + w, y1: 100, y2: 100, class: "guide" }, svg);
    el("line", { x1: left, x2: left + w, y1: 140, y2: 140, class: "guide desc" }, svg);
    const tracks = el("g", {}, svg), inks = el("g", {}, svg);
    strokes = paths.map((d) => {
      const t = el("path", { d: d, class: "track", "stroke-width": WIDTH + 6 }, tracks);
      const len = t.getTotalLength();
      const n = Math.max(2, Math.ceil(len / STEP) + 1), pts = [];
      for (let i = 0; i < n; i++) { const q = t.getPointAtLength((len * i) / (n - 1)); pts.push([q.x, q.y]); }
      const ink = el("path", { d: d, class: "ink", "stroke-width": WIDTH }, inks);
      ink.style.strokeDasharray = len + " " + (len + 10);
      ink.style.strokeDashoffset = String(len);
      return { d: d, track: t, ink: ink, len: len, pts: pts, p: 0, done: false };
    });
    svg.marks = el("g", {}, svg);
    svg.addEventListener("pointerdown", onDown);
    svg.addEventListener("pointermove", onMove);
    svg.addEventListener("pointerup", onUp);
    svg.addEventListener("pointercancel", onUp);
    $("next").hidden = true;
    $("showme").hidden = false;
    $("say").textContent = "Start at the green dot.";
    marks();
    say(nameOf(c));
  }

  function arrowAt(s, g, k) {
    const pts = s.pts, big = $("bigdots").checked ? 1.5 : 1;
    const i = Math.min(pts.length - 1, Math.round(14 / STEP) + 2), j = Math.min(pts.length - 1, i + 3);
    let [ax, ay] = pts[i], [bx, by] = pts[j];
    if (pts.length < 6) { [ax, ay] = pts[0]; [bx, by] = pts[pts.length - 1]; }
    const a = Math.atan2(by - ay, bx - ax);
    if (!isFinite(a) || (ax === bx && ay === by)) return;
    const sz = 7 * big, cx = bx, cy = by;
    const p = [[cx + Math.cos(a) * sz, cy + Math.sin(a) * sz],
               [cx + Math.cos(a + 2.4) * sz, cy + Math.sin(a + 2.4) * sz],
               [cx + Math.cos(a - 2.4) * sz, cy + Math.sin(a - 2.4) * sz]];
    el("polygon", { points: p.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" "), class: "arrow" }, g);
    if (k) {
      // put the number on the left of the dot, or on the right if an earlier stroke starts at the same place
      const clash = strokes.slice(0, k - 1).some((o) => Math.hypot(o.pts[0][0] - pts[0][0], o.pts[0][1] - pts[0][1]) < 14);
      const t = el("text", { x: (pts[0][0] + (clash ? 11 : -17) * big).toFixed(1), y: (pts[0][1] + (clash ? 12 : -8) * big).toFixed(1), class: "num" }, g);
      t.textContent = String(k);
    }
  }
  function dot(s, g) {
    const r = $("bigdots").checked ? 13 : 9;
    el("circle", { cx: s.pts[0][0], cy: s.pts[0][1], r: r, class: "startdot" }, g);
  }
  // start dot + arrow for the current stroke; with all=true (reduced-motion "Show me"), every stroke, numbered
  function marks(all) {
    const g = svg.marks; g.textContent = "";
    strokes.forEach((s, k) => {
      s.track.classList.toggle("now", k === si);
      if (all) { dot(s, g); arrowAt(s, g, strokes.length > 1 ? k + 1 : 0); }
    });
    if (!all && si < strokes.length) { dot(strokes[si], g); arrowAt(strokes[si], g, 0); }
  }

  // ---------- tracing ----------
  function toSvg(e) {
    const m = svg.getScreenCTM().inverse();
    return [m.a * e.clientX + m.c * e.clientY + m.e, m.b * e.clientX + m.d * e.clientY + m.f];
  }
  function onDown(e) {
    if (modelling || si >= strokes.length) return;
    down = true; engaged = false;
    try { svg.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    e.preventDefault();
    advance(toSvg(e));
  }
  function onMove(e) {
    if (!down) return;
    e.preventDefault();
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    if (list.length) for (const c of list) advance(toSvg(c)); else advance(toSvg(e));
  }
  function onUp() { down = false; engaged = false; }

  // Progress only moves forward from the ink tip. The finger must first come within tolerance of the tip
  // ("engaged"); then the tip moves to the nearest sampled point up to LOOK samples ahead. Wandering off pauses.
  let engaged = false;
  function advance(pt) {
    const s = strokes[si]; if (!s) return;
    const lim2 = TOL[tol] * TOL[tol], pts = s.pts;
    const d2 = (i) => { const dx = pts[i][0] - pt[0], dy = pts[i][1] - pt[1]; return dx * dx + dy * dy; };
    if (!engaged) { if (d2(s.p) > lim2) return; engaged = true; }
    let best = s.p, bd = d2(s.p);
    for (let i = s.p + 1; i < Math.min(pts.length, s.p + LOOK + 1); i++) { const v = d2(i); if (v < bd) { bd = v; best = i; } }
    if (bd > lim2) { engaged = false; return; }
    if (best > s.p) {
      s.p = best;
      s.ink.style.strokeDashoffset = String(s.len * (1 - s.p / (pts.length - 1)));
      svg.marks.textContent = ""; // hide the dot once moving; it reappears for the next stroke
    }
    if (s.p >= pts.length - 2 || (pts.length <= 3 && s.p === 0 && pts.length > 1 && d2(pts.length - 1) <= lim2)) finishStroke(s);
  }

  function finishStroke(s) {
    s.p = s.pts.length - 1; s.done = true;
    s.ink.style.strokeDashoffset = "0";
    s.ink.classList.add("full");
    si++;
    if (si < strokes.length) { $("say").textContent = "Now the next line. Start at the green dot."; marks(); }
    else finishLetter();
  }

  function finishLetter() {
    down = false;
    marks();
    const vb = svg.viewBox.baseVal, cx = vb.x + vb.width - 26, cy = -2, R = 16, r = 7, p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; p.push((cx + Math.cos(a) * q).toFixed(1) + "," + (cy + Math.sin(a) * q).toFixed(1)); }
    el("polygon", { points: p.join(" "), class: "star" }, svg.marks);
    $("say").textContent = "You traced " + ch + "!";
    say("You traced " + nameOf(ch));
    $("showme").hidden = true;
    $("next").hidden = false;
    $("next").textContent = qi < queue.length - 1 ? "Next" : "Pick another";
    $("next").focus();
  }

  // ---------- Show me ----------
  function showMe() {
    if (modelling) return;
    if (reduce) { marks(true); $("say").textContent = "Follow the numbers and arrows."; return; }
    modelling = true;
    const m = el("circle", { r: 11, class: "model" }, svg.marks);
    let k = 0, start = null;
    const speed = 0.09; // guide units per ms
    function frame(t) {
      if (!svg || !m.isConnected) { modelling = false; return; }
      if (start === null) start = t;
      const s = strokes[k], d = Math.min(s.len, (t - start) * speed);
      const q = s.track.getPointAtLength(d);
      m.setAttribute("cx", q.x); m.setAttribute("cy", q.y);
      if (d >= s.len) { k++; start = t + 350; }
      if (k < strokes.length) requestAnimationFrame((tt) => frame(Math.max(tt, start === null ? tt : tt)));
      else { setTimeout(() => { m.remove(); modelling = false; marks(); }, 400); }
    }
    requestAnimationFrame(frame);
  }

  // ---------- controls ----------
  $("next").addEventListener("click", () => {
    if (qi < queue.length - 1) { qi++; load(queue[qi]); } else { show("home"); }
  });
  $("again").addEventListener("click", () => load(ch));
  $("showme").addEventListener("click", showMe);
  $("tohome").addEventListener("click", () => show("home"));
  $("inorder").addEventListener("click", () => begin(Object.keys(L[set])));
  $("gofew").addEventListener("click", () => {
    const list = Array.from($("mine").value).filter((c) => setOf(c));
    if (list.length) begin(list);
  });
  $("mine").addEventListener("keydown", (e) => { if (e.key === "Enter") $("gofew").click(); });
  for (const b of document.querySelectorAll(".set")) {
    b.addEventListener("click", () => {
      set = b.dataset.set;
      for (const o of document.querySelectorAll(".set")) o.setAttribute("aria-pressed", String(o === b));
      grid();
    });
  }
  for (const b of document.querySelectorAll(".tol")) {
    b.addEventListener("click", () => {
      tol = b.dataset.tol;
      for (const o of document.querySelectorAll(".tol")) o.setAttribute("aria-pressed", String(o === b));
    });
  }
  // test/gallery hook: expose read-only geometry
  window.TRACE = { all: () => marks(true), load: (c) => { begin([c]); }, strokes: () => strokes.map((s) => ({ pts: s.pts, p: s.p, done: s.done })), svg: () => svg };
  grid();
  show("home");
})();
