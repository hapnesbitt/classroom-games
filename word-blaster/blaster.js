// Word blaster (2026-12-16): Blaster racer's road, car and crates, for reading.
// Modes: heart words (hear it, blast it), spelling (blast the missing letters), rhymes (blast the rhyme).
// Gentle by design, like Blaster racer: no crashes, no game over, a wrong crate just wobbles,
// a missed row comes back. No network, no storage; sound effects only when the player turns them on.
"use strict";

const $ = (id) => document.getElementById(id);
const W = 360, H = 540, CAR_Y = H - 90, ROUND = 10;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[rnd(0, a.length - 1)];
function shuffle(a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = rnd(0, i); const t = b[i]; b[i] = b[j]; b[j] = t; } return b; }

// ---------- word data ----------
const HEART = (window.HEART_SETS || []).map((set) => set.map((w) => ({ word: w[0], heart: w[1] })));
const HEART_FLAT = [].concat.apply([], HEART);
const FAM = window.WB_FAMILIES;
const familyOf = {};
for (const group of ["short", "more"]) for (const f of Object.keys(FAM[group])) for (const w of FAM[group][f]) familyOf[w] = f;
const REAL = {};
for (const w of window.WB_REAL) if (w) REAL[w] = true;
for (const w of Object.keys(familyOf)) REAL[w] = true;
for (const h of HEART_FLAT) REAL[h.word] = true;
// Words that sound the same never share a row in heart-word mode.
const SOUNDS_SAME = [["there", "their"], ["to", "two"], ["four", "for"], ["one", "won"]];
const homophones = (a, b) => SOUNDS_SAME.some((p) => p.indexOf(a) >= 0 && p.indexOf(b) >= 0);

const VOWELS = "aeiou".split("");
const CONSONANTS = "bcdfghjklmnprstvwyz".split("");
const lanesFor = (lv) => lv + 1;   // level 1: 2 lanes, 2: 3, 3: 4

// Each maker returns { prompt, say, answer, choices } where choices has exactly one === answer.
function heartPool(lv) { return [].concat.apply([], HEART.slice(0, lv === 1 ? 4 : lv === 2 ? 8 : 12)); }

function makeHeart(lv, word) {
  const pool = heartPool(lv).map((h) => h.word);
  const others = shuffle(pool.filter((w) => w !== word && !homophones(w, word)));
  // prefer look-alikes: same first letter or same length
  others.sort((a, b) => score(b) - score(a));
  function score(w) { return (w[0] === word[0] ? 2 : 0) + (Math.abs(w.length - word.length) <= 1 ? 1 : 0) + Math.random(); }
  return { prompt: "", say: word, answer: word, choices: shuffle([word].concat(others.slice(0, lanesFor(lv) - 1))), hear: true };
}

function wrongFill(word, start, len, answer, n) {
  // letters to put in the gap that are not the answer and do not spell any known word
  const out = [], tried = {};
  const isV = VOWELS.indexOf(answer[0]) >= 0;
  let guard = 0;
  while (out.length < n && guard++ < 500) {
    let f;
    if (len === 1) f = pick(guard < 60 ? (isV ? VOWELS : CONSONANTS) : VOWELS.concat(CONSONANTS));
    else {
      const r = rnd(0, 3);
      f = r === 0 ? answer[1] + answer[0] : r === 1 ? answer[0] + pick(VOWELS) : r === 2 ? pick(VOWELS) + answer[1] : pick(VOWELS) + pick(VOWELS);
    }
    if (f === answer || tried[f]) continue;
    tried[f] = true;
    if (REAL[word.slice(0, start) + f + word.slice(start + len)]) continue;
    out.push(f);
  }
  return out;
}

function gapped(word, start, len) { return word.slice(0, start) + "_".repeat(len) + word.slice(start + len); }

function makeSpell(lv, word) {
  let start, len;
  if (lv === 1) { start = word.search(/[aeiou]/); len = 1; }
  else {
    const h = HEART_FLAT.filter((x) => x.word === word)[0];
    const idx = h.heart.filter((i) => i < word.length);
    if (lv === 2) { start = pick(idx.length ? idx : [0]); len = 1; }
    else {
      const pairs = idx.filter((i) => idx.indexOf(i + 1) >= 0);
      if (pairs.length) { start = pick(pairs); len = 2; }
      else { start = pick(idx.length ? idx : [0]); len = 1; }
    }
  }
  const answer = word.substr(start, len);
  const wrong = wrongFill(word, start, len, answer, lanesFor(lv) - 1);
  return { prompt: gapped(word, start, len), say: word, answer: answer, choices: shuffle([answer].concat(wrong)) };
}

function spellPool(lv) {
  if (lv === 1) return Object.keys(familyOf).filter((w) => /^[^aeiou][aeiou][^aeiou]$/.test(w) && FAM.short[familyOf[w]]);
  if (lv === 2) return heartPool(3).map((h) => h.word).filter((w) => w.length > 1);
  return HEART_FLAT.filter((h) => h.heart.some((i) => h.heart.indexOf(i + 1) >= 0)).map((h) => h.word);
}

function rhymeFamilies(lv) {
  const fams = {};
  for (const k of Object.keys(FAM.short)) if (lv > 1 || ["at", "an", "ig", "op", "un", "ug"].indexOf(k) >= 0) fams[k] = FAM.short[k];
  if (lv === 3) Object.assign(fams, FAM.more);
  return fams;
}
function rhymePool(lv) { const f = rhymeFamilies(lv); return [].concat.apply([], Object.keys(f).map((k) => f[k])); }

function makeRhyme(lv, word) {
  const fams = rhymeFamilies(lv), fam = familyOf[word];
  const answer = pick(fams[fam].filter((w) => w !== word));
  const others = shuffle(rhymePool(lv).filter((w) => familyOf[w] !== fam));
  // look-alikes first: same first letter, or same vowel
  const vowel = (w) => (w.match(/[aeiou]/) || [""])[0];
  others.sort((a, b) => s(b) - s(a));
  function s(w) { return (w[0] === word[0] ? 2 : 0) + (vowel(w) === vowel(word) ? 1 : 0) + Math.random() * 1.5; }
  const wrong = [];
  for (const w of others) if (wrong.length < lanesFor(lv) - 1 && !wrong.some((x) => familyOf[x] === familyOf[w])) wrong.push(w);
  return { prompt: "rhymes with " + word, say: word, answer: answer, choices: shuffle([answer].concat(wrong)) };
}

const MODES = {
  heart: { pool: (lv) => heartPool(lv).map((h) => h.word), make: makeHeart, name: "heart" },
  spell: { pool: spellPool, make: makeSpell, name: "spelling" },
  rhyme: { pool: rhymePool, make: makeRhyme, name: "rhyming" },
};
// Exposed for the test page only (no effect on play).
window.WordBlaster = { MODES: MODES, familyOf: familyOf, REAL: REAL, lanesFor: lanesFor, state: () => ({ item: item, row: row, lane: lane, lanes: lanes, running: running, done: done, stars: stars }) };

// ---------- speech ----------
const hasSynth = () => !!window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function";
const hasVoice = () => { try { return hasSynth() && (speechSynthesis.getVoices() || []).length > 0; } catch (e) { return false; } };
let flashTimer = null;
function speak(text) {
  if (!hasVoice()) return false;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = 0.8; u.lang = "en-US"; speechSynthesis.speak(u); return true; }
  catch (e) { return false; }
}
function sayItem() {
  if (!item) return;
  const spoke = speak(item.say);
  if (!spoke && item.hear) {   // no voice on this device: show the word for a moment instead
    clearTimeout(flashTimer);
    $("problem").textContent = item.say;
    flashTimer = setTimeout(() => { if (item && item.hear) $("problem").textContent = "Which word?"; }, 1800);
  }
}
$("say").addEventListener("click", sayItem);

// ---------- state ----------
let mode = "heart", lv = 1, lanes = 2, laneW = W / 2, speed = 0.6, sound = false;
let item = null, queue = [], row = null, done = 0, stars = 0, firstTry = true;
let lane = 0, carX = 0, shots = [], bursts = [], stripe = 0, paused = false, running = false, last = 0;

function newRow(same) {
  if (!same) { item = MODES[mode].make(lv, queue[done % queue.length]); firstTry = true; }
  row = { y: -60, crates: item.choices.map((v, i) => ({ v: v, lane: i, alive: true, wobble: 0 })) };
  showPrompt();
  if (!same) sayItem();
}
function showPrompt() {
  clearTimeout(flashTimer);
  const text = item.hear ? "Which word?" : item.prompt.split("__").join("_ _");   // two gaps show as two
  $("problem").textContent = text;
  $("problem").classList.toggle("long", text.length > 11);
}

// ---------- audio (off by default) ----------
let actx = null;
function beep(freq, ms, type) {
  if (!sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || "square"; o.frequency.value = freq; g.gain.value = 0.06;
    o.connect(g); g.connect(actx.destination); o.start();
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + ms / 1000); o.stop(actx.currentTime + ms / 1000);
  } catch (e) { /* sound is optional */ }
}

// ---------- controls ----------
function steer(d) { lane = Math.max(0, Math.min(lanes - 1, lane + d)); }
function fire() {
  if (!running || paused) return;
  if (shots.length < 2) { shots.push({ lane: lane, y: CAR_Y - 40 }); beep(880, 80); }
}
document.addEventListener("keydown", (e) => {
  if (!running) return;
  if (["ArrowLeft", "a", "A"].indexOf(e.key) >= 0) { steer(-1); e.preventDefault(); }
  else if (["ArrowRight", "d", "D"].indexOf(e.key) >= 0) { steer(1); e.preventDefault(); }
  else if ([" ", "ArrowUp", "Enter", "w", "W"].indexOf(e.key) >= 0) { fire(); e.preventDefault(); }
  else if (e.key === "p" || e.key === "P") togglePause();
  else if (e.key === "r" || e.key === "R") sayItem();
});
$("left").addEventListener("click", () => steer(-1));
$("right").addEventListener("click", () => steer(1));
$("blast").addEventListener("click", fire);
// Tap a lane on the road: drive there; tap the car's own lane: blast.
$("road").addEventListener("pointerdown", (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  const l = Math.max(0, Math.min(lanes - 1, Math.floor(((e.clientX - r.left) / r.width) * lanes)));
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
  lv = parseInt($("level").value, 10) || 1;
  lanes = lanesFor(lv); laneW = W / lanes;
  speed = (parseFloat($("speed").value) || 0.6) * [0.85, 1, 1.15][lv - 1];
  if (reduceMotion) speed = Math.min(speed, 0.6);
  sound = $("sound").checked;
  queue = shuffle(MODES[mode].pool(lv)).slice(0, ROUND);
  done = 0; stars = 0; lane = Math.floor((lanes - 1) / 2); carX = lane * laneW + laneW / 2; shots = []; bursts = []; paused = false;
  $("pause").textContent = "Pause";
  $("msg").textContent = mode === "heart" ? "Listen, then blast the word you hear!" : mode === "spell" ? "Blast the missing letters!" : "Blast the word that rhymes!";
  if (mode === "heart" && !hasVoice()) $("msg").textContent = "No voice here, so the word shows for a moment. Tap 🔊 to see it again.";
  $("up").hidden = lv >= 3;
  show("race"); updateStars(); newRow(false);
  running = true; last = performance.now(); requestAnimationFrame(loop);
}

function updateStars() { $("stars").textContent = "⭐ " + stars + " · Word " + Math.min(done + 1, ROUND) + " of " + ROUND; }

function hit(crate) {
  if (crate.v === item.answer) {
    crate.alive = false;
    if (firstTry) stars += 1;
    bursts.push({ x: crate.lane * laneW + laneW / 2, y: row.y, t: 0 });
    const full = mode === "spell" ? item.say : mode === "rhyme" ? item.say + " · " + item.answer : item.say;
    $("problem").textContent = full; $("problem").classList.toggle("long", full.length > 11);
    $("msg").textContent = pick(["Boom! Nice!", "Direct hit!", "Yes! " + full, "Great blast!"]);
    beep(523, 90); setTimeout(() => beep(784, 140), 90);
    done += 1; updateStars();
    row.crates.forEach((c) => { c.alive = false; });
    if (done >= ROUND) { running = false; setTimeout(finish, 900); return; }
    setTimeout(() => { if (running) newRow(false); }, 900);
  } else {
    crate.wobble = 1; firstTry = false;
    $("msg").textContent = "That one says " + crate.v + ". Try another crate!";
    beep(200, 120, "sine");
  }
}

function finish() {
  show("finish");
  $("finish-text").textContent = "You blasted all " + ROUND + " " + MODES[mode].name + " words on level " + lv + " and earned " + stars + " ⭐ for first-try hits.";
  $("finish-h").focus();
}

$("again").addEventListener("click", start);
$("up").addEventListener("click", () => { $("level").value = String(Math.min(3, lv + 1)); start(); });
$("other").addEventListener("click", () => { running = false; show("pick"); });
$("quit").addEventListener("click", () => { running = false; if (hasSynth()) speechSynthesis.cancel(); show("pick"); });
document.querySelectorAll(".tile").forEach((b) => b.addEventListener("click", () => { mode = b.dataset.mode; start(); }));

// ---------- loop ----------
function loop(now) {
  if (!running || paused) return;
  const dt = Math.min(50, now - last) / 16.67; last = now;
  carX += (lane * laneW + laneW / 2 - carX) * Math.min(1, 0.25 * dt);
  stripe = (stripe + (reduceMotion ? 0 : 4 * speed * dt)) % 60;
  if (row) {
    row.y += 1.1 * speed * dt;
    for (const c of row.crates) c.wobble = Math.max(0, c.wobble - 0.05 * dt);
    if (row.y > CAR_Y - 10 && row.crates.some((c) => c.alive)) {   // rolled past: same word comes back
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
function roundRect(x, y, w, h, r) { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); }

function draw() {
  ctx.fillStyle = "#2b2f3a"; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#3d8b4f"; ctx.fillRect(0, 0, 8, H); ctx.fillRect(W - 8, 0, 8, H);
  ctx.fillStyle = "#e8e8e8";
  for (let i = 1; i < lanes; i++) for (let y = -60 + stripe; y < H; y += 60) ctx.fillRect(i * laneW - 3, y, 6, 30);
  if (row) for (const c of row.crates) if (c.alive) drawCrate(c);
  for (const s of shots) {
    const x = s.lane * laneW + laneW / 2;
    ctx.fillStyle = "#7ff9ff"; roundRect(x - 4, s.y - 18, 8, 26, 4); ctx.fill();
    ctx.fillStyle = "rgba(127,249,255,0.3)"; roundRect(x - 9, s.y - 22, 18, 34, 9); ctx.fill();
  }
  for (const b of bursts) drawBurst(b);
  drawCar(carX, CAR_Y);
}

function drawCrate(c) {
  const cw = Math.min(150, laneW - 10), x = c.lane * laneW + laneW / 2 + Math.sin(c.wobble * 20) * 8 * c.wobble, y = row.y;
  ctx.fillStyle = "#c98a3d"; roundRect(x - cw / 2, y - 30, cw, 60, 10); ctx.fill();
  ctx.strokeStyle = "#7a4f1d"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#fff6e5"; roundRect(x - cw / 2 + 8, y - 21, cw - 16, 42, 8); ctx.fill();
  ctx.fillStyle = "#1d2433"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  let size = 30;
  do { ctx.font = "bold " + size + "px 'Atkinson Hyperlegible', system-ui, sans-serif"; size -= 1; }
  while (size > 12 && ctx.measureText(String(c.v)).width > cw - 24);
  ctx.fillText(String(c.v), x, y + 1);
}

function drawBurst(b) {
  const r = 10 + b.t * 2.4, a = 1 - b.t / 30;
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    ctx.fillStyle = "rgba(255, " + (190 + (i % 3) * 25) + ", 60, " + a + ")";
    ctx.beginPath(); ctx.arc(b.x + Math.cos(ang) * r, b.y + Math.sin(ang) * r, 6 * a + 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255," + a + ")"; ctx.font = "bold 22px system-ui"; ctx.textAlign = "center"; ctx.fillText("⭐", b.x, b.y - r);
}

function drawCar(x, y) {
  ctx.fillStyle = "#111"; for (const d of [[-30, -22], [22, -22], [-30, 14], [22, 14]]) { roundRect(x + d[0], y + d[1], 8, 22, 3); ctx.fill(); }
  ctx.fillStyle = "#ff7a1a"; roundRect(x - 26, y - 34, 52, 78, 16); ctx.fill();
  ctx.fillStyle = "#ffd166"; roundRect(x - 18, y + 30, 36, 8, 4); ctx.fill();
  ctx.fillStyle = "#9fd3ff"; roundRect(x - 18, y - 22, 36, 18, 6); ctx.fill();
  ctx.fillStyle = "#3a3f55"; roundRect(x - 7, y - 58, 14, 30, 4); ctx.fill();
  ctx.fillStyle = "#7ff9ff"; ctx.beginPath(); ctx.arc(x, y - 58, 5, 0, Math.PI * 2); ctx.fill();
}

draw();
