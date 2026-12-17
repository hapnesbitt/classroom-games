// Coin count. Everything stays in this page: no storage, no network, no timers. Read-aloud only if switched on.
'use strict';
const $ = (id) => document.getElementById(id);
// Simple original drawings: a circle of about the right relative size and color, with the name and value written on it.
const COINS = [
  { v: 25, name: 'quarter', d: 24.3, fill: '#d4d8de', rim: '#7d8592' },
  { v: 10, name: 'dime', d: 17.9, fill: '#dde0e5', rim: '#7d8592' },
  { v: 5, name: 'nickel', d: 21.2, fill: '#c9ccd2', rim: '#6f7682' },
  { v: 1, name: 'penny', d: 19.05, fill: '#c7814a', rim: '#7e4a22' },
];
const BY = Object.fromEntries(COINS.map((c) => [c.v, c]));
const ITEMS = [
  { name: 'pencil', price: 25 }, { name: 'eraser', price: 15 }, { name: 'sticker', price: 10 },
  { name: 'crayon', price: 20 }, { name: 'ruler', price: 35 }, { name: 'glue stick', price: 45 },
  { name: 'notebook', price: 50 }, { name: 'bookmark', price: 8 }, { name: 'bouncy ball', price: 62 },
];
let step = 1, round = [], idx = 0, p = null;

function rnd(lo, hi) { return lo + Math.floor(Math.random() * (hi - lo + 1)); }
function pick(xs) { return xs[rnd(0, xs.length - 1)]; }
function shuffled(xs) { return xs.map((x) => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map((x) => x[1]); }
function cents(n) { return `${n}¢`; }
function total(vs) { return vs.reduce((a, b) => a + b, 0); }

function coinSVG(v, scale) {
  const c = BY[v], px = Math.round(c.d * (scale || 4.4)), r = 50;
  const name = c.name, fs = 15;
  return `<svg viewBox="0 0 100 100" width="${px}" height="${px}" aria-hidden="true" focusable="false">
    <circle cx="50" cy="50" r="${r - 2}" fill="${c.fill}" stroke="${c.rim}" stroke-width="4"/>
    <circle cx="50" cy="50" r="${r - 10}" fill="none" stroke="${c.rim}" stroke-width="1.5" stroke-dasharray="3 3"/>
    <text x="50" y="50" text-anchor="middle" font-family="Atkinson Hyperlegible, sans-serif" font-weight="700" font-size="30" fill="#1d2433">${v}¢</text>
    <text x="50" y="70" text-anchor="middle" font-family="Atkinson Hyperlegible, sans-serif" font-size="${fs}" fill="#1d2433">${name}</text></svg>`;
}
function itemSVG(name) {
  const shapes = {
    pencil: '<rect x="10" y="40" width="64" height="20" fill="#f2c230" stroke="#1d2433" stroke-width="3"/><polygon points="74,40 92,50 74,60" fill="#e8c9a0" stroke="#1d2433" stroke-width="3"/><rect x="4" y="40" width="8" height="20" fill="#e57b9a" stroke="#1d2433" stroke-width="3"/>',
    eraser: '<rect x="18" y="32" width="64" height="36" rx="8" fill="#f19ab3" stroke="#1d2433" stroke-width="3"/>',
    sticker: '<polygon points="50,12 61,38 89,40 67,58 74,86 50,71 26,86 33,58 11,40 39,38" fill="#f2c230" stroke="#1d2433" stroke-width="3"/>',
    crayon: '<rect x="14" y="40" width="58" height="20" rx="3" fill="#3a6fd1" stroke="#1d2433" stroke-width="3"/><polygon points="72,42 90,50 72,58" fill="#3a6fd1" stroke="#1d2433" stroke-width="3"/>',
    ruler: '<rect x="6" y="38" width="88" height="24" fill="#f5dc8a" stroke="#1d2433" stroke-width="3"/><path d="M18 38v10M30 38v6M42 38v10M54 38v6M66 38v10M78 38v6" stroke="#1d2433" stroke-width="2"/>',
    'glue stick': '<rect x="34" y="30" width="32" height="58" rx="4" fill="#f4f4f4" stroke="#1d2433" stroke-width="3"/><rect x="34" y="14" width="32" height="18" rx="4" fill="#7a4fc4" stroke="#1d2433" stroke-width="3"/>',
    notebook: '<rect x="22" y="14" width="56" height="72" rx="4" fill="#4f9a6f" stroke="#1d2433" stroke-width="3"/><rect x="36" y="30" width="30" height="12" fill="#fff" stroke="#1d2433" stroke-width="2"/>',
    bookmark: '<polygon points="36,10 64,10 64,90 50,76 36,90" fill="#e05a4f" stroke="#1d2433" stroke-width="3"/>',
    'bouncy ball': '<circle cx="50" cy="50" r="34" fill="#ff8a3d" stroke="#1d2433" stroke-width="3"/><path d="M20 40q30 20 60 0" fill="none" stroke="#fff" stroke-width="5"/>',
  };
  return `<svg viewBox="0 0 100 100" width="120" height="120" aria-hidden="true" focusable="false">${shapes[name]}</svg>`;
}

// ---- Problem makers (pure; checked by the tests through window.__coins)
function makeCount(sorted) {
  for (;;) {
    const n = rnd(3, 6), vs = [];
    for (let i = 0; i < n; i++) vs.push(pick([25, 10, 10, 5, 5, 1, 1]));
    const t = total(vs);
    if (t > 99 || t < 5) continue;
    return sorted ? vs.sort((a, b) => b - a) : shuffled(vs);
  }
}
function countChoices(vs) {
  const t = total(vs), set = new Set([t]);
  for (const w of shuffled([t + 5, t - 5, t + 10, t - 10, t + 1, t - 1, vs.length])) if (set.size < 3 && w > 0 && w <= 100 && w !== t) set.add(w);
  return shuffled([...set]);
}
function makeTarget() { return rnd(6, 99); }
function greedy(n) { const out = []; for (const c of COINS) while (n >= c.v) { out.push(c.v); n -= c.v; } return out; }
// Next hint for the purse: a coin to add, or one to take out.
function hintFor(target, purse) {
  const s = total(purse);
  if (s < target) return { add: COINS.find((c) => c.v <= target - s).v };
  if (s > target) { const over = s - target, sorted = [...purse].sort((a, b) => a - b); return { remove: sorted.find((v) => v >= over) || sorted[sorted.length - 1] }; }
  return {};
}
window.__coins = { makeCount, countChoices, makeTarget, greedy, hintFor, total, ITEMS };

// ---- Shared screen helpers
function speak(t) {
  if (!$('speak').checked || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.85; speechSynthesis.speak(u);
}
function show(id) { for (const s of ['home', 'play', 'done']) $(s).hidden = s !== id; $('tohome').hidden = id === 'home'; }
function say(t) { $('say').textContent = t; speak(t.replace(/¢/g, ' cents')); }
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
  box.firstChild.focus();
}
function coinButton(v, label, scale) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'coin';
  b.innerHTML = coinSVG(v, scale); b.setAttribute('aria-label', label || `${BY[v].name}, ${v} cents`); b.dataset.v = v;
  return b;
}

function newRound() {
  idx = 0;
  if (step <= 2) { const four = shuffled(COINS.map((c) => c.v)); round = [...four, pick(four)]; }
  else if (step === 3) round = [true, true, true, false, false].map(makeCount);
  else if (step === 4) round = Array.from({ length: 5 }, makeTarget);
  else round = shuffled(ITEMS).slice(0, 5);
}

function startItem() {
  p = { purse: [] };
  $('progress').innerHTML = round.map((_, i) => `<span class="${i < idx ? 'on' : ''}"></span>`).join('');
  $('stage').innerHTML = ''; $('choices').innerHTML = ''; $('make').hidden = true; $('tray').hidden = false; $('trayh').hidden = false;
  $('next').hidden = true; $('check').hidden = true; $('clear').hidden = true;
  const it = round[idx];
  if (step === 1 || step === 2) {
    const c = BY[it], big = coinButton(it, step === 1 ? 'a coin' : `a ${c.name}`); big.classList.add('big'); big.tabIndex = -1;
    $('stage').appendChild(big);
    const others = shuffled(COINS.filter((x) => x.v !== it)).slice(0, 2);
    if (step === 1) {
      // Hide the written name so the name is the question; keep the value.
      big.querySelectorAll('text')[1].textContent = '?';
      $('problem').textContent = 'What is this coin called?'; say('What is this coin called?');
      choices(shuffled([c, ...others].map((x) => x.name)), c.name, () => { big.innerHTML = coinSVG(it); finish(`This is a ${c.name}. It is worth ${it}¢.`); });
    } else {
      big.querySelectorAll('text')[0].textContent = '?';
      $('problem').textContent = `How much is a ${c.name} worth?`; say(`How much is a ${c.name} worth?`);
      choices(shuffled([c, ...others].map((x) => cents(x.v))), cents(it), () => { big.innerHTML = coinSVG(it); finish(`A ${c.name} is worth ${it}¢.`); });
    }
  } else if (step === 3) {
    $('problem').textContent = 'How much money is here?';
    p.counted = 0; p.run = [];
    it.forEach((v) => {
      const b = coinButton(v, null, 3.4);
      b.addEventListener('click', () => {
        if (b.classList.contains('counted')) return;
        b.classList.add('counted'); p.counted += v; p.run.push(p.counted);
        $('say').textContent = `Count on: ${p.run.join(', ')}`;
      });
      $('stage').appendChild(b);
    });
    say('Tap each coin to count on. Start with the biggest. Then pick the total.');
    choices(countChoices(it).map(cents), cents(total(it)), () => finish(`${it.map(cents).join(' + ')} = ${cents(total(it))}.`));
  } else {
    const target = step === 4 ? it : it.price;
    p.target = target;
    if (step === 5) {
      $('stage').innerHTML = `<div class="item">${itemSVG(it.name)}${it.name}: ${cents(it.price)}</div>`;
      $('problem').textContent = `Buy the ${it.name}. Pay ${cents(target)}.`;
    } else $('problem').textContent = `Show ${cents(target)}`;
    $('make').hidden = false; $('check').hidden = false; $('clear').hidden = false;
    drawPurse();
    say(`Put ${cents(target)} in the purse, then tap Done.`);
  }
}

function drawPurse(hintAdd, hintRemove) {
  const purse = $('purse'); purse.innerHTML = '';
  let marked = false;
  p.purse.forEach((v, i) => {
    const b = coinButton(v, `${BY[v].name} in the purse. Tap to take it out.`, 3);
    if (!marked && v === hintRemove) { b.classList.add('hint'); marked = true; }
    b.addEventListener('click', () => { p.purse.splice(i, 1); drawPurse(); $('tray').querySelector(`[data-v="${v}"]`).focus(); });
    purse.appendChild(b);
  });
  $('sum').textContent = cents(total(p.purse));
  const tray = $('tray'); tray.innerHTML = '';
  for (const c of COINS) {
    const b = coinButton(c.v, `Add a ${c.name}, ${c.v} cents`, 3.2);
    if (c.v === hintAdd) b.classList.add('hint');
    b.addEventListener('click', () => { if (total(p.purse) + c.v > 199) return; p.purse.push(c.v); drawPurse(); $('tray').querySelector(`[data-v="${c.v}"]`).focus(); });
    tray.appendChild(b);
  }
}
function checkPurse() {
  const s = total(p.purse), h = hintFor(p.target, p.purse);
  if (s === p.target) {
    $('check').hidden = true; $('clear').hidden = true;
    const groups = COINS.map((c) => [c, p.purse.filter((v) => v === c.v).length]).filter((g) => g[1]);
    finish(`Yes! ${groups.map(([c, n]) => `${n} ${n === 1 ? c.name : (c.name === 'penny' ? 'pennies' : c.name + 's')}`).join(', ')} make ${cents(p.target)}.`);
    $('tray').hidden = true; $('trayh').hidden = true;
    return;
  }
  if (h.add) { drawPurse(h.add); say(`${cents(s)} so far. We need ${cents(p.target - s)} more. Try a ${BY[h.add].name}.`); }
  else { drawPurse(null, h.remove); say(`${cents(s)} is a little too much. Try taking out a ${BY[h.remove].name}.`); }
}

function finish(t) { say(t); $('next').hidden = false; $('next').focus(); }
function next() { idx += 1; if (idx >= round.length) { show('done'); $('again').focus(); return; } startItem(); }
function begin(s) { step = s; newRound(); show('play'); startItem(); }

document.addEventListener('DOMContentLoaded', () => {
  if (!$('check')) return;   // loaded by Primer Practice (primer/practice/) only for its questions
  document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => begin(Number(b.dataset.step))));
  $('next').addEventListener('click', next);
  $('check').addEventListener('click', checkPurse);
  $('clear').addEventListener('click', () => { p.purse = []; drawPurse(); say(`Put ${cents(p.target)} in the purse, then tap Done.`); });
  $('again').addEventListener('click', () => begin(step));
  $('home2').addEventListener('click', () => show('home'));
  $('tohome').addEventListener('click', () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); show('home'); });
});
