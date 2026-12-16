// Blaster racer (2026-12-16, Ross: "cars with blasters"): math facts on a three-lane road.
// A row of three number crates rolls toward the car; steer into the right lane and blast the answer.
// Gentle by design: no crashes, no game over, a wrong crate just wobbles, a missed row comes back.
// No network, no storage; sound only when the player turns it on (Web Audio beeps, no files).
"use strict";

const $ = (id) => document.getElementById(id);
const W = 360, H = 540, LANES = 3, LANE_W = W / LANES, CAR_Y = H - 90, ROUND = 10;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// ---------- problems ----------
const LEVELS = {
  add10: () => { const a = rnd(0, 10), b = rnd(0, 10 - a); return [`${a} + ${b}`, a + b]; },
  add20: () => { const a = rnd(2, 12), b = rnd(2, 20 - a); return [`${a} + ${b}`, a + b]; },
  sub20: () => { const a = rnd(5, 20), b = rnd(1, a); return [`${a} − ${b}`, a - b]; },
  times2510: () => { const a = [2, 5, 10][rnd(0, 2)], b = rnd(1, 10); return Math.random() < 0.5 ? [`${a} × ${b}`, a * b] : [`${b} × ${a}`, a * b]; },
  times10: () => { const a = rnd(2, 10), b = rnd(2, 10); return [`${a} × ${b}`, a * b]; },
  add100: () => { const a = rnd(11, 79), b = rnd(5, 99 - a); return [`${a} + ${b}`, a + b]; },
};

function distractors(ans, level) {
  const near = level.startsWith("times") ? [ans + rnd(1, 3), ans - rnd(1, 3), ans + 10, ans - 10, ans + 2, ans - 2]
    : level === "add100" ? [ans + 10, ans - 10, ans + 1, ans - 1, ans + 2, ans - 2]
    : [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3];
  const out = [];
  for (const n of near.sort(() => Math.random() - 0.5)) if (n >= 0 && n !== ans && !out.includes(n)) out.push(n);
  while (out.length < 2) { const n = ans + rnd(3, 6); if (!out.includes(n)) out.push(n); }
  return out.slice(0, 2);
}

// ---------- state ----------
let level = "add10", speed = 0.6, sound = false;
let problem = "", answer = 0, row = null, done = 0, stars = 0, firstTry = true;
let lane = 1, carX = LANE_W * 1.5, shots = [], bursts = [], stripe = 0, paused = false, running = false, last = 0;

function newRow(sameProblem) {
  if (!sameProblem) { [problem, answer] = LEVELS[level](); firstTry = true; }
  const values = [answer, ...distractors(answer, level)].sort(() => Math.random() - 0.5);
  row = { y: -60, crates: values.map((v, i) => ({ v, lane: i, alive: true, wobble: 0 })) };
  $("problem").textContent = `${problem} = ?`;
}

// ---------- audio (off by default) ----------
let actx = null;
function beep(freq, ms, type = "square") {
  if (!sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = 0.06;
    o.connect(g); g.connect(actx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + ms / 1000); o.stop(actx.currentTime + ms / 1000);
  } catch { /* sound is optional */ }
}

// ---------- controls ----------
function steer(d) { lane = Math.max(0, Math.min(LANES - 1, lane + d)); }
function fire() {
  if (!running || paused) return;
  if (shots.length < 2) { shots.push({ lane, y: CAR_Y - 40 }); beep(880, 80); }
}
document.addEventListener("keydown", (e) => {
  if (!running) return;
  if (["ArrowLeft", "a", "A"].includes(e.key)) { steer(-1); e.preventDefault(); }
  else if (["ArrowRight", "d", "D"].includes(e.key)) { steer(1); e.preventDefault(); }
  else if ([" ", "ArrowUp", "Enter", "w", "W"].includes(e.key)) { fire(); e.preventDefault(); }
  else if (e.key === "p" || e.key === "P") togglePause();
});
$("left").addEventListener("click", () => steer(-1));
$("right").addEventListener("click", () => steer(1));
$("blast").addEventListener("click", fire);
// Tap a lane on the road: drive there; tap the car's own lane: blast.
$("road").addEventListener("pointerdown", (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  const l = Math.max(0, Math.min(LANES - 1, Math.floor(((e.clientX - r.left) / r.width) * LANES)));
  if (l === lane) fire(); else lane = l;
});

function togglePause() {
  paused = !paused; $("pause").textContent = paused ? "Go" : "Pause";
  $("msg").textContent = paused ? "Paused. Take your time." : "";
  if (!paused) { last = performance.now(); requestAnimationFrame(loop); }
}
$("pause").addEventListener("click", togglePause);

// ---------- game flow ----------
function show(id) { for (const s of ["pick", "race", "finish"]) $(s).hidden = s !== id; }

function start() {
  speed = parseFloat($("speed").value) || 0.6;
  if (reduceMotion) speed = Math.min(speed, 0.6);
  sound = $("sound").checked;
  done = 0; stars = 0; lane = 1; carX = LANE_W * 1.5; shots = []; bursts = []; paused = false;
  $("pause").textContent = "Pause"; $("msg").textContent = "Steer to the right answer and blast it!";
  updateStars(); newRow(false); show("race");
  running = true; last = performance.now(); requestAnimationFrame(loop);
}

function updateStars() { $("stars").textContent = `⭐ ${stars} · Problem ${Math.min(done + 1, ROUND)} of ${ROUND}`; }

function hit(crate) {
  if (crate.v === answer) {
    crate.alive = false;
    if (firstTry) stars += 1;
    bursts.push({ x: crate.lane * LANE_W + LANE_W / 2, y: row.y, t: 0 });
    $("msg").textContent = ["Boom! Nice!", "Direct hit!", "Yes! " + problem + " = " + answer, "Great blast!"][rnd(0, 3)];
    beep(523, 90); setTimeout(() => beep(784, 140), 90);
    done += 1; updateStars();
    if (done >= ROUND) { running = false; setTimeout(finish, 700); return; }
    setTimeout(() => { if (running) newRow(false); }, 500);
    row.crates.forEach((c) => { c.alive = false; });
  } else {
    crate.wobble = 1; firstTry = false;
    $("msg").textContent = `That one says ${crate.v}. Try another crate!`;
    beep(200, 120, "sine");
  }
}

function finish() {
  show("finish");
  $("finish-text").textContent = `You blasted all ${ROUND} problems and earned ${stars} ⭐ for first-try hits.`;
  $("finish-h").focus?.();
}

$("again").addEventListener("click", start);
$("other").addEventListener("click", () => { running = false; show("pick"); });
$("quit").addEventListener("click", () => { running = false; show("pick"); });
document.querySelectorAll(".tile").forEach((b) => b.addEventListener("click", () => { level = b.dataset.level; start(); }));

// ---------- loop ----------
function loop(now) {
  if (!running || paused) return;
  const dt = Math.min(50, now - last) / 16.67; last = now;
  // car glides toward its lane
  carX += (lane * LANE_W + LANE_W / 2 - carX) * Math.min(1, 0.25 * dt);
  stripe = (stripe + (reduceMotion ? 0 : 4 * speed * dt)) % 60;
  if (row) {
    row.y += 1.1 * speed * dt;
    for (const c of row.crates) c.wobble = Math.max(0, c.wobble - 0.05 * dt);
    if (row.y > CAR_Y - 10 && row.crates.some((c) => c.alive)) {   // rolled past: same problem comes back
      $("msg").textContent = "It rolled past. Here it comes again!";
      firstTry = false; newRow(true);
    }
  }
  for (const s of shots) {
    s.y -= 9 * dt;
    if (row) for (const c of row.crates) if (c.alive && c.lane === s.lane && s.y <= row.y + 28 && s.y >= row.y - 28) { s.dead = true; hit(c); break; }
  }
  shots = shots.filter((s) => !s.dead && s.y > -20);
  for (const b of bursts) b.t += dt;
  bursts = bursts.filter((b) => b.t < 30);
  draw();
  requestAnimationFrame(loop);
}

// ---------- drawing ----------
const ctx = $("road").getContext("2d");
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }

function draw() {
  ctx.fillStyle = "#2b2f3a"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#3d8b4f"; ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H);   // grass edges
  ctx.fillStyle = "#e8e8e8";
  for (let i = 1; i < LANES; i++) for (let y = -60 + stripe; y < H; y += 60) ctx.fillRect(i * LANE_W - 3, y, 6, 30);
  if (row) for (const c of row.crates) if (c.alive) drawCrate(c);
  for (const s of shots) {
    const x = s.lane * LANE_W + LANE_W / 2;
    ctx.fillStyle = "#7ff9ff"; roundRect(x - 4, s.y - 18, 8, 26, 4); ctx.fill();
    ctx.fillStyle = "rgba(127,249,255,0.3)"; roundRect(x - 9, s.y - 22, 18, 34, 9); ctx.fill();
  }
  for (const b of bursts) drawBurst(b);
  drawCar(carX, CAR_Y);
}

function drawCrate(c) {
  const x = c.lane * LANE_W + LANE_W / 2 + Math.sin(c.wobble * 20) * 8 * c.wobble, y = row.y;
  ctx.fillStyle = "#c98a3d"; roundRect(x - 44, y - 30, 88, 60, 10); ctx.fill();
  ctx.strokeStyle = "#7a4f1d"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#fff6e5"; roundRect(x - 34, y - 21, 68, 42, 8); ctx.fill();
  ctx.fillStyle = "#1d2433"; ctx.font = "bold 30px 'Atkinson Hyperlegible', system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(c.v), x, y + 1);
}

function drawBurst(b) {
  const r = 10 + b.t * 2.4, a = 1 - b.t / 30;
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    ctx.fillStyle = `rgba(255, ${190 + (i % 3) * 25}, 60, ${a})`;
    ctx.beginPath(); ctx.arc(b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * r, 6 * a + 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.font = "bold 22px system-ui"; ctx.textAlign = "center"; ctx.fillText("⭐", b.x, b.y - r);
}

function drawCar(x, y) {
  ctx.fillStyle = "#111"; for (const [dx, dy] of [[-30, -22], [22, -22], [-30, 14], [22, 14]]) { roundRect(x + dx, y + dy, 8, 22, 3); ctx.fill(); }  // wheels
  ctx.fillStyle = "#ff7a1a"; roundRect(x - 26, y - 34, 52, 78, 16); ctx.fill();                      // body
  ctx.fillStyle = "#ffd166"; roundRect(x - 18, y + 30, 36, 8, 4); ctx.fill();                       // stripe
  ctx.fillStyle = "#9fd3ff"; roundRect(x - 18, y - 22, 36, 18, 6); ctx.fill();                      // windshield
  ctx.fillStyle = "#3a3f55"; roundRect(x - 7, y - 58, 14, 30, 4); ctx.fill();                       // blaster barrel
  ctx.fillStyle = "#7ff9ff"; ctx.beginPath(); ctx.arc(x, y - 58, 5, 0, Math.PI * 2); ctx.fill();     // muzzle glow
}

draw();
