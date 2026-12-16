// Trade a ten. Everything stays in this page: no storage, no network, no sound, no timers.
'use strict';
const $ = (id) => document.getElementById(id);
let step = 1, round = [], idx = 0, p = null;

function rnd(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
function makeProblem(regroup, maxA) {
  for (;;) {
    const a = rnd(11, maxA), o = a % 10, b = rnd(1, 9);
    if (regroup ? (b > o && a - b >= 1) : (o >= 1 && b <= o)) return { a, b };
  }
}
function newRound() {
  const maxA = step === 4 ? 49 : 29;
  const plan = step === 1 ? [0, 0, 0, 0, 0] : [0, 1, 1, 0, 1];
  round = plan.map((r) => makeProblem(r === 1, maxA));
  idx = 0;
}

function show(id) { for (const s of ['home', 'play', 'done']) $(s).hidden = s !== id; $('tohome').hidden = id === 'home'; }
function say(t) { $('say').textContent = t; }
function choices(list, right, onRight) {
  const box = $('choices'); box.innerHTML = '';
  for (const c of list) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = c;
    b.addEventListener('click', () => {
      if (c === right) { box.innerHTML = ''; onRight(); }
      else b.classList.add('faded'); // a wrong choice just fades away; nothing is marked wrong
    });
    box.appendChild(b);
  }
}
function shuffled(xs) { return xs.map((x) => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map((x) => x[1]); }
function answerChoices(right, a, b) {
  const wrong = Math.floor(a / 10) * 10 + Math.abs((a % 10) - (b % 10)); // the "smaller from bigger" mix-up
  const set = new Set([right]);
  for (const w of [wrong, right + 1, right - 1, right + 2]) if (set.size < 3 && w > 0 && w !== right) set.add(w);
  return shuffled([...set]);
}

function startProblem() {
  const { a, b } = round[idx];
  p = { a, b, tens: Math.floor(a / 10), cubes: [], taken: 0, phase: 'check', traded: false };
  for (let i = 0; i < a % 10; i++) p.cubes.push({ isNew: false, gone: false });
  $('problem').textContent = `${a} − ${b}`;
  $('progress').innerHTML = round.map((_, i) => `<span class="${i < idx ? 'on' : ''}"></span>`).join('');
  $('next').hidden = true; $('help').hidden = step !== 3; $('show').hidden = step !== 4;
  document.body.classList.toggle('flat', step >= 3);
  if (step === 4) { $('blocks').hidden = true; $('digits').hidden = false; $('show').textContent = 'Show the blocks'; digitsCheck(); }
  else { $('blocks').hidden = false; $('digits').hidden = true; drawBlocks(); blocksCheck(); }
}

// ---- Blocks and pictures (steps 1–3)
function drawBlocks(hint) {
  const tens = $('tens'); tens.innerHTML = '';
  for (let i = 0; i < p.tens; i++) {
    const r = document.createElement('button'); r.type = 'button'; r.className = 'rod'; r.setAttribute('aria-label', 'a ten');
    if (hint && i === p.tens - 1) r.classList.add('hint');
    r.addEventListener('click', tradeTen);
    tens.appendChild(r);
  }
  const ones = $('ones'); ones.innerHTML = '';
  p.cubes.forEach((c, i) => {
    const q = document.createElement('button'); q.type = 'button';
    q.className = 'cube' + (c.isNew ? ' new' : '') + (c.gone ? ' gone' : '');
    q.setAttribute('aria-label', c.gone ? 'taken away' : 'a one');
    q.addEventListener('click', () => takeOne(i));
    ones.appendChild(q);
  });
}
function onesLeft() { return p.cubes.filter((c) => !c.gone).length; }
function blocksCheck() {
  const enough = onesLeft() >= p.b;
  say(`Take away ${p.b} ones. Are there ${p.b} ones to take?`);
  choices(['Yes', 'No'], enough ? 'Yes' : 'No', () => {
    if (enough) { p.phase = 'take'; say(`Yes. Tap ${p.b} ones to take them away.`); }
    else { p.phase = 'trade'; say(`Not yet: only ${onesLeft()}. Trade a ten for ten ones. Tap a ten.`); drawBlocks(step === 2); }
  });
}
function tradeTen() {
  if (step === 4 || p.phase !== 'trade' || p.tens < 1) return;
  p.tens -= 1;
  for (let i = 0; i < 10; i++) p.cubes.push({ isNew: true, gone: false });
  p.phase = 'take'; drawBlocks();
  say(`1 ten became 10 ones. Now there are ${onesLeft()} ones. Tap ${p.b} ones to take them away.`);
}
function takeOne(i) {
  if (p.phase !== 'take' || p.cubes[i].gone) return;
  p.cubes[i].gone = true; p.taken += 1; drawBlocks();
  if (p.taken < p.b) { say(`Taken: ${p.taken} of ${p.b}.`); return; }
  p.phase = 'count';
  const left = p.tens * 10 + onesLeft(), ans = p.a - p.b;
  say(`${p.tens} ${p.tens === 1 ? 'ten' : 'tens'} and ${onesLeft()} ${onesLeft() === 1 ? 'one' : 'ones'} are left. How many is that?`);
  choices(answerChoices(ans, p.a, p.b), left, finish);
}
function helpPress() {
  if (step !== 3) return;
  if (p.phase === 'trade') drawBlocks(true);
  else if (p.phase === 'check') say(`Count the ones: there are ${onesLeft()}. We need ${p.b}. Are there ${p.b} ones to take?`);
  else if (p.phase === 'take') say(`Tap a one to take it away. Taken: ${p.taken} of ${p.b}.`);
  else if (p.phase === 'count') say(`Count by tens, then ones: ${p.tens ? Array.from({ length: p.tens }, (_, i) => (i + 1) * 10).join(', ') + ', then ' : ''}${onesLeft()} more ones.`);
}

// ---- Numbers (step 4)
function drawDigits() {
  const t = p.tens, o = p.ones, bt = Math.floor(p.b / 10), bo = p.b % 10;
  const tensCell = p.traded ? `<span class="crossed">${Math.floor(p.a / 10)}</span><span class="small">${t}</span>` : `${t}`;
  const onesCell = p.traded ? `<span class="crossed">${p.a % 10}</span><span class="small">${o}</span>` : `${o}`;
  $('digits').innerHTML = `<span class="h"></span><span class="h">tens</span><span class="h">ones</span>
    <span></span><button type="button" class="cell" id="tcell" aria-label="tens digit">${tensCell}</button><span class="cell">${onesCell}</span>
    <span>−</span><span>${bt || ''}</span><span>${bo}</span><span class="line"></span>
    <span></span><span class="ans">${p.at != null ? p.at : ''}</span><span class="ans">${p.ao != null ? p.ao : ''}</span>`;
  $('tcell').addEventListener('click', tradeDigit);
  if (p.phase === 'trade' && p.hintTens) $('tcell').classList.add('hint');
}
function digitsCheck() {
  p.ones = p.a % 10; p.at = undefined; p.ao = undefined; p.hintTens = false; drawDigits();
  const bo = p.b % 10, enough = p.ones >= bo;
  say(`Start with the ones. Can you take ${bo} from ${p.ones}?`);
  choices(['Yes', 'No'], enough ? 'Yes' : 'No', () => {
    if (enough) onesStep();
    else { p.phase = 'trade'; p.hintTens = true; drawDigits(); say('Not yet. Trade a ten for ten ones: tap the tens digit.'); }
  });
}
function tradeDigit() {
  if (p.phase !== 'trade') return;
  p.tens -= 1; p.ones += 10; p.traded = true; p.phase = 'ones'; drawDigits();
  say(`1 ten became 10 ones: now ${p.tens} ${p.tens === 1 ? 'ten' : 'tens'} and ${p.ones} ones.`);
  onesStep();
}
function onesStep() {
  p.phase = 'ones';
  const bo = p.b % 10, r = p.ones - bo;
  const prefix = p.traded ? $('say').textContent + ' ' : '';
  say(`${prefix}Ones: ${p.ones} − ${bo} = ?`);
  choices(shuffled([...new Set([r, Math.abs((p.a % 10) - bo), r + 1])].filter((x) => x >= 0)), r, () => {
    p.ao = r; drawDigits();
    if (p.tens === 0) { p.at = ''; drawDigits(); finish(); return; }
    p.phase = 'tens'; say(`Tens: ${p.tens} − ${Math.floor(p.b / 10)} = ?`);
    const tr = p.tens - Math.floor(p.b / 10);
    choices(shuffled([...new Set([tr, tr + 1, Math.max(0, tr - 1)])]), tr, () => { p.at = tr || ''; drawDigits(); finish(); });
  });
}
function showBlocks() {
  const open = $('blocks').hidden;
  $('blocks').hidden = !open; $('show').textContent = open ? 'Hide the blocks' : 'Show the blocks';
  if (open) {
    const saved = p.cubes; p.cubes = Array.from({ length: p.ones }, (_, i) => ({ isNew: p.traded && i >= p.ones - 10, gone: false }));
    drawBlocks(); p.cubes = saved;
  }
}

// ---- Shared
function finish() {
  p.phase = 'done';
  say(`${p.a} − ${p.b} = ${p.a - p.b}.`);
  $('next').hidden = false; $('next').focus();
}
function next() {
  idx += 1;
  if (idx >= round.length) { show('done'); return; }
  startProblem();
}
function begin(s) { step = s; newRound(); show('play'); startProblem(); }

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => begin(Number(b.dataset.step))));
  $('next').addEventListener('click', next);
  $('help').addEventListener('click', helpPress);
  $('show').addEventListener('click', showBlocks);
  $('again').addEventListener('click', () => begin(step));
  $('home2').addEventListener('click', () => show('home'));
  $('tohome').addEventListener('click', () => show('home'));
});
