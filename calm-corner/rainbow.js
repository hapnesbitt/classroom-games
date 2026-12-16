// Calm corner: Rainbow breathing. A dot travels the rainbow: left to right = breathe in, right to left = breathe out.
// It glides by itself; a finger (or mouse) on the rainbow takes over and sets the pace. 3 breaths, no sound, no score.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const svg = $("rb-svg"), dot = $("rb-dot"), words = $("rb-words"), count = $("rb-count");
  const CX = 200, CY = 210, R = 150, IN_MS = 4000, OUT_MS = 5000, BREATHS = 3;
  const COLORS = ["#d7263d", "#f46036", "#f2c14e", "#3bb273", "#2e86ab", "#4b3f9e", "#8e44ad"];
  let raf = null, t0 = 0, angle = Math.PI, dir = 1, done = 0, dragging = false, lastA = Math.PI;

  // arcs drawn once
  COLORS.forEach((c, i) => {
    const r = R + 36 - i * 12;
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", `M${CX - r} ${CY} A${r} ${r} 0 0 1 ${CX + r} ${CY}`);
    p.setAttribute("stroke", c); p.setAttribute("stroke-width", "11"); p.setAttribute("fill", "none"); p.setAttribute("stroke-linecap", "round");
    svg.insertBefore(p, dot);
  });

  function place(a) {      // a from PI (left end) to 0 (right end), along the middle of the rainbow
    dot.setAttribute("cx", String(CX + R * Math.cos(a))); dot.setAttribute("cy", String(CY - R * Math.sin(a)));
  }
  function say() {
    words.textContent = dir > 0 ? "Breathe in slowly through your nose…" : "Breathe out slowly through your mouth…";
    count.textContent = `Breath ${Math.min(done + 1, BREATHS)} of ${BREATHS}`;
  }
  function turnAround() {
    if (dir > 0) { dir = -1; } else { dir = 1; done += 1; if (done >= BREATHS) return finish(); }
    say(); return false;
  }
  function tick(now) {
    if (!dragging) {
      const ms = dir > 0 ? IN_MS : OUT_MS, f = Math.min(1, (now - t0) / ms);
      const ease = 0.5 - 0.5 * Math.cos(Math.PI * f);
      angle = dir > 0 ? Math.PI * (1 - ease) : Math.PI * ease;
      place(angle);
      if (f >= 1) { if (turnAround() === true) return; t0 = now; }
    }
    raf = requestAnimationFrame(tick);
  }
  function finish() {
    cancelAnimationFrame(raf); raf = null;
    words.textContent = "Three rainbow breaths. Nice job!"; count.textContent = "";
    $("rb-again").hidden = false; $("rb-again").focus();
    return true;
  }
  function start() {
    done = 0; dir = 1; angle = Math.PI; place(angle); say(); $("rb-again").hidden = true;
    cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(tick);
  }
  function stopIt() { cancelAnimationFrame(raf); raf = null; }

  // a finger on the rainbow sets the pace
  function pointerAngle(e) {
    const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * 400 / r.width - CX, y = CY - (e.clientY - r.top) * 260 / r.height;
    return Math.min(Math.PI, Math.max(0, Math.atan2(Math.max(y, 0), x)));
  }
  svg.addEventListener("pointerdown", (e) => { if (!raf) return; dragging = true; svg.setPointerCapture(e.pointerId); lastA = pointerAngle(e); });
  svg.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const a = pointerAngle(e); angle = a; place(a);
    const moving = a < lastA - 0.02 ? 1 : a > lastA + 0.02 ? -1 : 0;
    if (moving && moving !== dir && ((dir > 0 && a < 0.3) || (dir < 0 && a > Math.PI - 0.3))) { if (turnAround() === true) { dragging = false; return; } }
    lastA = a;
  });
  const release = () => {   // hand the dot back to the glide, from where the finger left it
    if (!dragging) return; dragging = false;
    const f = dir > 0 ? 1 - angle / Math.PI : angle / Math.PI;
    t0 = performance.now() - Math.acos(1 - 2 * Math.min(Math.max(f, 0), 1)) / Math.PI * (dir > 0 ? IN_MS : OUT_MS);
  };
  svg.addEventListener("pointerup", release); svg.addEventListener("pointercancel", release);

  window.rainbowStart = start; window.rainbowStop = stopIt;
  $("rb-again").addEventListener("click", start);
  $("rb-stop").addEventListener("click", () => { stopIt(); if (window.calmHome) window.calmHome(); });
  place(Math.PI);
})();
