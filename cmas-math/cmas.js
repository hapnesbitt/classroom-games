// Two-part math. Original practice in the style of CMAS math, grades 3-5.
// Everything stays in this page: no storage, no network, no sound, no timers.
'use strict';
const $ = (id) => document.getElementById(id);

// ---------- helpers ----------
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (xs) => xs[Math.floor(Math.random() * xs.length)];
function shuffled(xs) { return xs.map((x) => [Math.random(), x]).sort((m, n) => m[0] - n[0]).map((x) => x[1]); }
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
function fr(n, d) { const g = gcd(n, d); return { n: n / g, d: d / g }; }
function fs(f) { return f.d === 1 ? String(f.n) : `${f.n}/${f.d}`; }
const comma = (n) => n.toLocaleString('en-US');
const money = (c) => `$${(c / 100).toFixed(2)}`;
const NAMES = ['Ava', 'Leo', 'Mia', 'Sam', 'Nora', 'Eli', 'Zoe', 'Max', 'Lily', 'Omar', 'Rosa', 'Ben'];
const nm = () => pick(NAMES);
const HINT_UNITS = 'Check the units.';
const HINT_MULT = 'Try multiplying first.';

// Parts. num: typed answer (value v, shown as s). one: one right choice. multi: several right choices.
function num(prompt, v, why, hint, unit, s) { return { k: 'num', prompt, v, s: s != null ? s : String(v), why, hint, unit: unit || '' }; }
// Build a choice part. right: array of strings, wrong: array of strings. need: how many to pick (0 = select all that apply).
function choice(prompt, right, wrong, why, hint, need) {
  const r = [...new Set(right)];
  const w = [...new Set(wrong)].filter((x) => !r.includes(x));
  const all = shuffled([...r, ...w.slice(0, Math.max(2, 5 - r.length))]);
  const ok = all.map((x, i) => (r.includes(x) ? i : -1)).filter((i) => i >= 0);
  return { k: r.length > 1 || need === 0 ? 'multi' : 'one', prompt, choices: all, ok, need: need != null ? need : r.length, why, hint };
}
// a few wrong numbers near n, never equal to n, never below 0
function near(n, xs) { return [...new Set(xs.filter((x) => x !== n && x >= 0))]; }

// ---------- templates ----------
// Each returns { story, parts: [part] or [partA, partB] }. tag: two | multi | eq | type | one
const T = { 3: [], 4: [], 5: [] };
function add(g, tag, f) { T[g].push({ tag, f }); }

// ===== Grade 3 =====
add(3, 'type', () => { const t = R(3, 9), p = R(4, 9);
  return { story: `The after-school soccer club has ${t} teams. Each team has ${p} players.`,
    parts: [num('How many players are in the club?', t * p, `${t} teams × ${p} players = ${t * p} players.`, HINT_MULT, 'players')] }; });
add(3, 'type', () => { const k = R(3, 9), e = R(3, 9), n = k * e;
  return { story: `The library has ${n} new books. A helper puts the same number of books on each of ${k} shelves.`,
    parts: [num('How many books go on each shelf?', e, `${n} ÷ ${k} = ${e}, because ${k} × ${e} = ${n}.`, 'Share them equally. Try dividing.', 'books')] }; });
add(3, 'type', () => { const l = R(3, 9), w = R(2, 8);
  return { story: `A garden bed is a rectangle ${l} feet long and ${w} feet wide.`,
    parts: [num('What is the area of the garden bed, in square feet?', l * w, `Area = length × width = ${l} × ${w} = ${l * w} square feet.`, 'Area is the space inside. Try multiplying the sides.', 'square feet')] }; });
add(3, 'type', () => { const l = R(4, 12), w = R(2, 9);
  return { story: `A class puts a fence around a rectangle-shaped sandbox. It is ${l} feet long and ${w} feet wide.`,
    parts: [num('How many feet of fence go all the way around?', 2 * (l + w), `Perimeter: ${l} + ${w} + ${l} + ${w} = ${2 * (l + w)} feet.`, 'Check the units: fence goes around the outside. Add all four sides.', 'feet')] }; });
add(3, 'one', () => { const to = pick([10, 100]); const n = to === 10 ? R(11, 989) : R(110, 989);
  const r = Math.round(n / to) * to; const lo = Math.floor(n / to) * to; const hi = lo + to;
  if (n % to === 0) return T[3][4].f();
  return { story: `The school collected ${n} cans of food.`,
    parts: [choice(`Round ${n} to the nearest ${to}.`, [String(r)], near(r, [lo, hi, r + to, r - to, n]).map(String),
      `${n} is between ${lo} and ${hi}. It is closer to ${r}.`, `Look at the ${to === 10 ? 'ones' : 'tens'} digit. 5 or more rounds up.`)] }; });
add(3, 'type', () => { const d = pick([2, 3, 4, 6, 8]), a = R(1, d - 1);
  return { story: `A number line goes from 0 to 1. The space between 0 and 1 is cut into ${d} equal parts. A dot sits on the ${a === 1 ? '1st' : a === 2 ? '2nd' : a === 3 ? '3rd' : a + 'th'} mark after 0.`,
    parts: [num('What fraction is at the dot? Type it like 1/4.', a / d, `Each part is 1/${d}. The dot is ${a} parts from 0, so it is ${a}/${d}.`, `Count the equal parts between 0 and 1. That is the bottom number.`, '', `${a}/${d}`)] }; });
add(3, 'multi', () => { const [n, d] = pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]);
  const ms = shuffled([2, 3, 4]).slice(0, 2); const right = ms.map((m) => `${n * m}/${d * m}`);
  const wrong = [`${n + 1}/${d + 1}`, `${n}/${d + 1}`, `${n * 2}/${d + 2}`, `${d}/${n === d ? d + 1 : d + n}`].filter((s) => { const [a, b] = s.split('/').map(Number); return a * d !== b * n; });
  return { story: `${nm()} ate ${n}/${d} of a sandwich.`,
    parts: [choice(`Select TWO fractions that are equal to ${n}/${d}.`, right, wrong, `${right[0]} and ${right[1]} have the top and bottom of ${n}/${d} multiplied by the same number.`, 'Multiply the top and the bottom by the same number.', 2)] }; });
add(3, 'one', () => { const same = Math.random() < 0.5; let a, b, why;
  if (same) { const d = pick([4, 6, 8]); const x = R(1, d - 2), y = R(x + 1, d - 1); a = `${x}/${d}`; b = `${y}/${d}`; why = `Same size parts, so more parts is more: ${y}/${d} is greater.`; }
  else { const n = R(1, 3), d1 = pick([3, 4]), d2 = d1 * 2; a = `${n}/${d2}`; b = `${n}/${d1}`; why = `Same number of parts, but ${n}/${d1} has bigger parts (fewer cuts), so it is greater.`; }
  return { story: `Two friends each have the same size pizza. One ate ${a} of a pizza. The other ate ${b} of a pizza.`,
    parts: [choice('Which is true?', [`${b} > ${a}`], [`${a} > ${b}`, `${a} = ${b}`], why, 'Think about the size of each part.')] }; });
add(3, 'eq', () => { const k = R(3, 9), n = R(3, 9);
  return { story: `${nm()} has ${k} bags. Each bag has ${n} apples. Let a be the total number of apples.`,
    parts: [choice('Which equation shows this story?', [`${k} × ${n} = a`], [`${k} + ${n} = a`, `${k * n} × ${n} = a`, `${n} − ${k} = a`, `${k} ÷ ${n} = a`],
      `There are ${k} equal groups of ${n}, so multiply: ${k} × ${n} = a.`, 'Equal groups means multiply.')] }; });
add(3, 'eq', () => { const k = R(3, 8), e = R(3, 9), n = k * e;
  return { story: `A teacher has ${n} stickers. She gives the same number to each of ${k} students and has none left. Let s be the number each student gets.`,
    parts: [choice('Which equation shows this story?', [`${n} ÷ ${k} = s`], [`${n} × ${k} = s`, `${n} − ${k} = s`, `${n} + ${k} = s`, `${k} ÷ ${n} = s`],
      `Sharing ${n} equally into ${k} groups is division: ${n} ÷ ${k} = s.`, 'Sharing equally means divide.')] }; });
add(3, 'two', () => { const p = R(4, 10), k = R(3, 6), tot = p * k, g = R(3, tot - 5);
  return { story: `Markers come in packs of ${p}. ${nm()} buys ${k} packs for the art table.`,
    parts: [num('Part A. How many markers are there in all?', tot, `${k} packs × ${p} markers = ${tot}.`, HINT_MULT, 'markers'),
      num(`Part B. Then ${g} markers are given to another class. How many markers are left? Use your answer from Part A.`, tot - g, `${tot} − ${g} = ${tot - g}.`, 'Start with your Part A answer and take away.', 'markers')] }; });
add(3, 'two', () => { let l, w, divs; do { w = R(2, 6); l = R(w + 1, 9); divs = []; for (let x = 2; x <= 12; x++) if ((l * w) % x === 0 && x !== l && x !== w && (l * w) / x <= 20) divs.push(x); } while (!divs.length);
  const W = pick(divs), L = (l * w) / W;
  return { story: `A classroom rug is a rectangle ${l} feet long and ${w} feet wide.`,
    parts: [num('Part A. What is the area of the rug?', l * w, `${l} × ${w} = ${l * w} square feet.`, 'Area: multiply the length and width.', 'square feet'),
      choice(`Part B. Another rug has the same area, but it is ${W} feet wide. How long is it?`, [`${L} feet`], near(L, [l, w, L + 1, L - 1, 2 * (l + w), l * w]).map((x) => x + ' feet'),
        `Same area, ${l * w} square feet. ${l * w} ÷ ${W} = ${L} feet.`, 'Divide your Part A answer by the width.')] }; });

// ===== Grade 4 =====
add(4, 'type', () => { const p = R(125, 2400), k = R(3, 9);
  return { story: `A bakery makes ${comma(p)} rolls each day.`,
    parts: [num(`How many rolls does it make in ${k} days?`, p * k, `${comma(p)} × ${k} = ${comma(p * k)}.`, HINT_MULT, 'rolls')] }; });
add(4, 'two', () => { const k = pick([6, 7, 8, 9, 10]), q = R(4, 9), r = R(1, k - 1), n = k * q + r;
  return { story: `${n} students are going on a field trip. Each van holds ${k} students.`,
    parts: [choice(`Part A. What is ${n} ÷ ${k}?`, [`${q} R${r}`], [`${q + 1} R${r}`, `${q} R${k - r === r ? r + 1 : k - r}`, `${q - 1} R${r}`, `${q} R0`],
      `${k} × ${q} = ${k * q}, and ${n} − ${k * q} = ${r} left over.`, 'Multiply to check: how many groups of ' + k + ' fit?'),
      num('Part B. How many vans are needed so every student can go?', q + 1, `${q} vans are full and ${r} students are left, so they need 1 more van: ${q + 1}.`, 'Think about the students left over in Part A.', 'vans')] }; });
add(4, 'type', () => { const n = R(10, 98) * 1000 + R(1, 999); const r = Math.round(n / 1000) * 1000;
  return { story: `A stadium sold ${comma(n)} tickets for a game.`,
    parts: [num('Round the number of tickets to the nearest thousand.', r, `Look at the hundreds digit: ${n % 1000 >= 500 ? 'it is 5 or more, so round up' : 'it is less than 5, so round down'} to ${comma(r)}.`, 'Look at the hundreds digit.', 'tickets', comma(r))] }; });
add(4, 'one', () => { const places = ['ones', 'tens', 'hundreds', 'thousands', 'ten thousands']; let digits;
  do { digits = String(R(10000, 99999)).split('').map(Number); } while (new Set(digits).size < 5 || digits.includes(0));
  const i = R(1, 3); const d = digits[i]; const p = 4 - i; const v = d * 10 ** p;
  return { story: `A town has ${comma(Number(digits.join('')))} people.`,
    parts: [choice(`What is the value of the digit ${d} in this number?`, [comma(v)], [comma(d * 10 ** (p + 1)), comma(d * 10 ** (p - 1)), String(d), comma(d * 10 ** (p + 2))],
      `The ${d} is in the ${places[p]} place, so its value is ${comma(v)}.`, 'Find which place the digit is in.')] }; });
add(4, 'multi', () => { const [n, d] = pick([[1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [3, 5]]);
  const cnt = R(2, 3); const ms = shuffled([2, 3, 4, 5]).slice(0, cnt); const right = ms.map((m) => `${n * m}/${d * m}`);
  const wrong = [`${n + 1}/${d + 1}`, `${n + 2}/${d + 2}`, `${n * 2}/${d * 3}`, `${d}/${n * 2 + d}`].filter((s) => { const [a, b] = s.split('/').map(Number); return a * d !== b * n; });
  const p = choice(`Select ALL the fractions equal to ${n}/${d}.`, right, wrong, `${right.join(', ')} are ${n}/${d} with the top and bottom multiplied by the same number.`, 'Multiply the top and the bottom by the same number.', 0);
  return { story: `A recipe uses ${n}/${d} cup of oats.`, parts: [p] }; });
add(4, 'multi', () => { // compare with benchmarks, select TWO true statements
  const pool = [[1, 3, 2, 5], [3, 4, 5, 8], [2, 3, 3, 4], [5, 6, 7, 12], [1, 4, 2, 6], [3, 5, 1, 2], [2, 5, 1, 2], [7, 10, 3, 4]];
  const st = []; for (const [a, b, c, e] of shuffled(pool)) { const L = a * e, Rr = c * b; const t = `${a}/${b} ${L > Rr ? '>' : '<'} ${c}/${e}`; const f = `${a}/${b} ${L > Rr ? '<' : '>'} ${c}/${e}`; st.push([t, f]); }
  const right = [st[0][0], st[1][0]], wrong = [st[2][1], st[3][1], st[4][1]];
  return { story: 'Fractions can be compared by making the bottom numbers the same, or by comparing each to 1/2.',
    parts: [choice('Select TWO statements that are true.', right, wrong, `True: ${right[0]} and ${right[1]}. Rewrite each pair with the same bottom number to check.`, 'Rewrite both fractions with the same bottom number.', 2)] }; });
add(4, 'type', () => { const d = pick([5, 6, 8, 10, 12]), a = R(1, d - 2), b = R(1, d - 1 - a);
  return { story: `${nm()} used ${a}/${d} of a meter of ribbon for one card and ${b}/${d} of a meter for another card.`,
    parts: [num('How much ribbon was used in all? Type a fraction.', (a + b) / d, `${a}/${d} + ${b}/${d} = ${a + b}/${d}. Add the tops; the bottom stays the same.`, 'Same size parts: add the top numbers only.', 'meter', `${a + b}/${d}`)] }; });
add(4, 'type', () => { const d = pick([3, 4, 5, 6, 8]), a = R(1, d - 1), k = R(2, 6);
  return { story: `Each runner on a team runs ${a}/${d} of a mile. There are ${k} runners.`,
    parts: [num('How many miles do they run in all? Type a fraction like 7/4.', k * a / d, `${k} × ${a}/${d} = ${k * a}/${d} miles.`, 'Multiply the whole number by the top number.', 'miles', `${k * a}/${d}`)] }; });
add(4, 'type', () => { const t = R(1, 7); let h; do { h = R(1, 99 - t * 10); } while (h % 10 === 0); const tot = t * 10 + h;
  return { story: `In a jar, ${t}/10 of the marbles are blue and ${h}/100 of the marbles are green.`,
    parts: [num('What part of the marbles are blue or green? Write it as a decimal.', tot / 100, `${t}/10 = ${t * 10}/100, and ${t * 10}/100 + ${h}/100 = ${tot}/100 = ${(tot / 100).toFixed(2).replace(/0$/, '')}.`, 'Change tenths to hundredths first.', '', (tot / 100).toFixed(2))] }; });
add(4, 'two', () => { const w = R(2, 9), l = R(w + 1, 14), P = 2 * (l + w);
  return { story: `A garden bed is a rectangle. Its perimeter is ${P} feet. It is ${l} feet long.`,
    parts: [num('Part A. How wide is the garden bed?', w, `${l} + ${l} = ${2 * l}. ${P} − ${2 * l} = ${2 * w}, and half of that is ${w}.`, 'The perimeter uses each side two times.', 'feet'),
      num('Part B. What is the area of the garden bed?', l * w, `${l} × ${w} = ${l * w} square feet.`, 'Check the units: area is square feet. Multiply length and width.', 'square feet')] }; });
add(4, 'eq', () => { const k = R(3, 8), s = R(4, 12), n = k * s, x = R(2, 9), who = nm();
  return { story: `${who} had some stickers. After getting ${x} more, ${who} had ${n + x} in all. Let s be the number at the start.`,
    parts: [choice('Which equation shows this story?', [`s + ${x} = ${n + x}`], [`s − ${x} = ${n + x}`, `${x} × s = ${n + x}`, `s = ${n + x} + ${x}`, `s ÷ ${x} = ${n + x}`],
      `Start with s, add ${x}, and get ${n + x}: s + ${x} = ${n + x}.`, 'Some were added. Which equation adds?')] }; });
add(4, 'multi', () => { const n = pick([12, 16, 18, 20, 24, 28, 30, 36]); const fac = []; for (let i = 2; i < n; i++) if (n % i === 0) fac.push(i);
  const right = shuffled(fac).slice(0, R(2, 3)); const wrong = shuffled([5, 7, 8, 9, 11, 14, 15].filter((x) => n % x !== 0)).slice(0, 3);
  return { story: `A teacher wants to put ${n} desks into equal rows, with no desks left over.`,
    parts: [choice('Select ALL the numbers of rows that work.', right.map(String), wrong.map(String), `These divide ${n} evenly: ${right.join(', ')}.`, `Does ${n} divide evenly with no remainder?`, 0)] }; });

// ===== Grade 5 =====
add(5, 'type', () => { const c = R(115, 899), k = R(2, 6);
  return { story: `A notebook costs ${money(c)}. ${nm()} buys ${k} notebooks.`,
    parts: [num('How much do the notebooks cost in all, in dollars?', c * k / 100, `${money(c)} × ${k} = ${money(c * k)}.`, HINT_MULT, 'dollars', (c * k / 100).toFixed(2))] }; });
add(5, 'type', () => { const [a, b, c, d] = pick([[1, 2, 1, 3], [1, 4, 1, 3], [2, 3, 1, 6], [1, 2, 1, 5], [3, 4, 1, 8], [2, 5, 1, 3], [1, 3, 1, 6], [1, 2, 2, 5], [3, 8, 1, 4]]);
  const s = fr(a * d + c * b, b * d);
  return { story: `${nm()} walked ${a}/${b} of a mile to the park, then ${c}/${d} of a mile to the library.`,
    parts: [num('How far did they walk in all? Type a fraction.', s.n / s.d, `Use the same bottom number: ${a * d}/${b * d} + ${c * b}/${b * d} = ${a * d + c * b}/${b * d}${s.d !== b * d ? ' = ' + fs(s) : ''}.`, 'Make the bottom numbers the same first.', 'mile', fs(s))] }; });
add(5, 'type', () => { const d = pick([3, 4, 5, 6, 8]), a = R(1, d - 1), m = R(2, 6), n = d * m;
  return { story: `A class has ${n} library books. ${a}/${d} of them are about animals.`,
    parts: [num('How many books are about animals?', a * m, `${n} ÷ ${d} = ${m}, and ${a} × ${m} = ${a * m}.`, 'Find 1 part first: divide by the bottom number.', 'books')] }; });
add(5, 'type', () => { const w = R(2, 9), d = pick([2, 3, 4, 5]);
  return { story: `${nm()} has ${w} cups of trail mix. Each snack bag gets 1/${d} cup.`,
    parts: [num('How many snack bags can be filled?', w * d, `Each cup makes ${d} bags, so ${w} × ${d} = ${w * d} bags. That is ${w} ÷ 1/${d}.`, `How many 1/${d}s are in 1 cup? Try multiplying.`, 'bags')] }; });
add(5, 'type', () => { const d = pick([2, 3, 4]), k = R(2, 5);
  return { story: `${k} friends share 1/${d} of a pan of cornbread equally.`,
    parts: [num('What fraction of the whole pan does each friend get?', 1 / (d * k), `1/${d} ÷ ${k} = 1/${d * k}. The pan is cut into ${d * k} same parts.`, 'Each share is smaller than 1/' + d + '. Multiply the bottom numbers.', 'pan', `1/${d * k}`)] }; });
add(5, 'type', () => { const l = R(3, 10), w = R(2, 6), h = R(2, 5);
  return { story: `A toy box is a rectangular prism ${l} inches long, ${w} inches wide, and ${h} inches tall.`,
    parts: [num('What is the volume of the box?', l * w * h, `${l} × ${w} × ${h} = ${l * w * h} cubic inches.`, 'Check the units: volume is cubic inches. Multiply all three.', 'cubic inches')] }; });
add(5, 'multi', () => { const t = R(11, 99), p = pick([10, 100, 1000]); const x = t / 10; const v = x * p;
  const vs = (z) => String(+z.toFixed(4));
  const right = [`${x} × ${comma(p)}`, `${vs(x * 10)} × ${comma(p / 10)}`]; if (p === 10) right[1] = `${t} × 1`;
  const wrong = [`${x} × ${comma(p * 10)}`, `${x} + ${comma(p)}`, `${vs(x / 10)} × ${comma(p)}`];
  return { story: `A box holds ${vs(x)} kilograms of rice. A store has ${comma(p)} boxes, for ${vs(v)} kilograms in all.`,
    parts: [choice(`Select TWO expressions equal to ${vs(v)}.`, right, wrong, `${right[0]} and ${right[1]} both make ${vs(v)}. Each time you multiply by 10, digits move one place left.`, 'Multiplying by 10 moves each digit one place to the left.', 2)] }; });
add(5, 'one', () => { let h; do { h = R(101, 999); } while (h % 10 === 0 || h % 10 === 5); const x = h / 100; const r = Math.round(h / 10) / 10;
  const lo = Math.floor(h / 10) / 10, hi = (Math.floor(h / 10) + 1) / 10;
  return { story: `A puppy weighs ${x.toFixed(2)} kilograms.`,
    parts: [choice(`Round ${x.toFixed(2)} to the nearest tenth.`, [r.toFixed(1)], near(r, [lo, hi, Math.round(x), r + 1]).map((z) => z.toFixed(1)).filter((s) => s !== r.toFixed(1)).concat([x.toFixed(2)]),
      `Look at the hundredths digit, ${h % 10}. ${h % 10 >= 5 ? 'Round up' : 'Round down'} to ${r.toFixed(1)}.`, 'Look at the hundredths digit.')] }; });
add(5, 'eq', () => { const k = R(2, 6), n = R(4, 12), x = R(2, 9);
  return { story: `${nm()} buys ${k} packs of ${n} pencils and finds ${x} more pencils in a drawer. Let p be the total.`,
    parts: [choice('Which expression gives p?', [`(${k} × ${n}) + ${x}`], [`${k} × (${n} + ${x})`, `(${k} + ${n}) × ${x}`, `${k} + ${n} + ${x}`, `(${k} × ${x}) + ${n}`],
      `First ${k} packs of ${n} is ${k} × ${n}, then add the ${x} extra: (${k} × ${n}) + ${x} = ${k * n + x}.`, HINT_MULT)] }; });
add(5, 'eq', () => { const n = R(3, 8), c = R(4, 9) * 25;
  return { story: `${n} friends share a bill of ${money(c * n)} equally. Let b be what each one pays, in dollars.`,
    parts: [choice('Which equation shows this story?', [`${(c * n / 100).toFixed(2)} ÷ ${n} = b`], [`${(c * n / 100).toFixed(2)} × ${n} = b`, `${n} ÷ ${(c * n / 100).toFixed(2)} = b`, `${(c * n / 100).toFixed(2)} − ${n} = b`],
      `Sharing equally is division: ${(c * n / 100).toFixed(2)} ÷ ${n} = ${(c / 100).toFixed(2)}.`, 'Sharing equally means divide.')] }; });
add(5, 'type', () => { const a = R(2, 9), b = R(2, 9);
  return { story: `A path is ${a / 10} kilometer long. ${nm()} has walked ${b / 10} of the path, meaning ${b} tenths of it.`,
    parts: [num(`How many kilometers is that? (${a / 10} × ${b / 10})`, a * b / 100, `${a} × ${b} = ${a * b}, and tenths × tenths make hundredths: ${(a * b / 100).toFixed(2)}.`, 'Multiply like whole numbers, then count decimal places.', 'kilometer', (a * b / 100).toFixed(2))] }; });
add(5, 'two', () => { const [a, b, c, d] = pick([[1, 4, 1, 3], [1, 3, 1, 6], [1, 2, 1, 3], [1, 5, 1, 2], [1, 4, 3, 8], [2, 5, 1, 4], [1, 6, 1, 4]]);
  const s = fr(a * d + c * b, b * d), left = fr(s.d - s.n, s.d);
  return { story: `In a garden, ${a}/${b} of the bed is planted with beans and ${c}/${d} of the bed is planted with peas. The rest is empty.`,
    parts: [num('Part A. What fraction of the bed is planted?', s.n / s.d, `${a}/${b} + ${c}/${d} = ${a * d}/${b * d} + ${c * b}/${b * d} = ${fs(s)}.`, 'Make the bottom numbers the same first.', '', fs(s)),
      num('Part B. What fraction of the bed is empty? Use your answer from Part A.', left.n / left.d, `The whole bed is 1 = ${s.d}/${s.d}. ${s.d}/${s.d} − ${s.n}/${s.d} = ${fs(left)}.`, 'The whole bed is 1. Subtract Part A from 1.', '', fs(left))] }; });
add(5, 'two', () => { const l = R(4, 10), w = R(2, 6), h = R(2, 5), k = R(2, 5);
  return { story: `A storage bin is ${l} feet long, ${w} feet wide, and ${h} feet tall.`,
    parts: [num('Part A. What is the volume of one bin?', l * w * h, `${l} × ${w} × ${h} = ${l * w * h} cubic feet.`, 'Multiply length, width, and height.', 'cubic feet'),
      num(`Part B. The school has ${k} bins like this. What is their total volume?`, k * l * w * h, `${k} × ${l * w * h} = ${k * l * w * h} cubic feet.`, 'Use Part A, then multiply by the number of bins.', 'cubic feet')] }; });
add(5, 'multi', () => { const base = R(21, 79) / 100; const cands = shuffled([...new Set(Array.from({ length: 12 }, () => R(10, 99) / 100))].filter((z) => Math.abs(z - base) > 0.001));
  const big = cands.filter((z) => z > base).slice(0, 2), small = cands.filter((z) => z < base).slice(0, 3);
  if (big.length < 1 || small.length < 2) return T[5][T[5].length - 1].f();
  const f = (z) => String(+z.toFixed(2)).replace(/^0/, '0');
  return { story: `A plant grew ${f(base)} meter this month. Other plants grew these amounts.`,
    parts: [choice(`Select ALL the amounts greater than ${f(base)}.`, big.map(f), small.map(f), `Compare tenths first, then hundredths. Greater: ${big.map(f).join(', ')}.`, 'Compare the tenths digit first.', 0)] }; });

// ---------- checking typed answers ----------
function parseAnswer(raw) {
  let s = raw.trim().replace(/[,$]/g, '').replace(/\s*[a-zA-Z²³][a-zA-Z²³ .]*$/, '').trim();
  let m;
  if ((m = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/))) return +m[3] ? +m[1] + m[2] / m[3] : NaN;
  if ((m = s.match(/^(\d*\.?\d+)\s*\/\s*(\d*\.?\d+)$/))) return +m[2] ? m[1] / m[2] : NaN;
  if (/^(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
  return NaN;
}
function same(a, b) { return Math.abs(a - b) < 1e-6; }

// ---------- round ----------
let grade = 3, round = [], idx = 0, q = null;
function show(id) { for (const s of ['home', 'play', 'done']) $(s).hidden = s !== id; $('tohome').hidden = id === 'home'; }
function newRound() {
  const ts = T[grade]; const used = new Set(); const out = [];
  for (const tag of shuffled(['two', 'multi', 'eq'])) { const i = pick(ts.map((t, j) => (t.tag === tag ? j : -1)).filter((j) => j >= 0)); used.add(i); }
  for (const i of shuffled(ts.map((_, j) => j).filter((j) => !used.has(j))).slice(0, 5 - used.size)) used.add(i);
  for (const i of shuffled([...used])) out.push(ts[i].f());
  round = out; idx = 0;
}
function startQ() {
  $('progress').replaceChildren(...round.map((_, i) => { const s = document.createElement('span'); if (i < idx) s.className = 'on'; return s; }));
  $('story').textContent = q.story;
  $('next').hidden = true;
  const box = $('parts'); box.replaceChildren();
  q.parts.forEach((p, i) => { p.miss = 0; p.el = drawPart(p, i); box.appendChild(p.el); });
  unlock(0);
}
function drawPart(p, i) {
  const two = q.parts.length > 1;
  const sec = document.createElement('div'); sec.className = 'part';
  if (two) { const l = document.createElement('p'); l.className = 'plabel'; l.textContent = i === 0 ? 'Part A' : 'Part B'; sec.appendChild(l); }
  const pr = document.createElement('p'); pr.className = 'prompt'; pr.textContent = two ? p.prompt.replace(/^Part [AB]\. /, '') : p.prompt; pr.id = `pr${i}`; sec.appendChild(pr);
  const body = document.createElement('div'); sec.appendChild(body);
  const say = document.createElement('p'); say.className = 'say'; say.setAttribute('aria-live', 'polite'); sec.appendChild(say);
  p.say = say; p.body = body; p.i = i;
  if (i > 0) { sec.classList.add('locked'); say.textContent = 'Part B opens after Part A.'; }
  return sec;
}
function unlock(i) {
  const p = q.parts[i]; q.at = i; p.el.classList.remove('locked'); p.say.textContent = '';
  const body = p.body; body.replaceChildren();
  if (p.k === 'num') {
    const row = document.createElement('div'); row.className = 'row';
    const inp = document.createElement('input'); inp.type = 'text'; inp.inputMode = 'decimal'; inp.autocomplete = 'off'; inp.setAttribute('aria-labelledby', `pr${i}`); inp.spellcheck = false;
    const go = document.createElement('button'); go.type = 'button'; go.textContent = 'Check';
    row.append(inp);
    if (p.unit) { const u = document.createElement('span'); u.className = 'unit'; u.textContent = p.unit; row.append(u); }
    row.append(go); body.appendChild(row);
    go.addEventListener('click', () => checkNum(p, inp));
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); checkNum(p, inp); } });
    p.inp = inp; p.go = go; inp.focus();
  } else {
    const box = document.createElement('div'); box.className = 'choices';
    if (p.k === 'multi') box.setAttribute('role', 'group');
    p.btns = p.choices.map((c, j) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = c;
      if (p.k === 'multi') { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true')); }
      else b.addEventListener('click', () => checkOne(p, j));
      box.appendChild(b); return b;
    });
    body.appendChild(box);
    if (p.k === 'multi') {
      const go = document.createElement('button'); go.type = 'button'; go.textContent = 'Check'; go.className = 'checkbtn';
      const pb = document.createElement('p'); pb.className = 'buttons'; pb.appendChild(go); body.appendChild(pb);
      go.addEventListener('click', () => checkMulti(p)); p.go = go;
    }
    p.btns[0].focus();
  }
}
function finish(p, text, calm) {
  p.say.textContent = text; p.say.classList.toggle('calm', !!calm);
  if (p.inp) { p.inp.disabled = true; p.go.disabled = true; }
  if (p.btns) p.btns.forEach((b, j) => { b.disabled = true; if (p.ok.includes(j)) b.classList.add('right'); });
  if (p.k === 'multi') p.go.disabled = true;
  p.done = true;
  if (p.i + 1 < q.parts.length) unlock(p.i + 1);
  else { $('next').hidden = false; $('next').focus(); }
}
function reveal(p) { finish(p, `The answer is ${p.k === 'num' ? p.s : p.ok.map((j) => p.choices[j]).join(' and ')}. ${p.why}`, false); }
function checkNum(p, inp) {
  if (p.done) return;
  const v = parseAnswer(inp.value);
  if (Number.isNaN(v)) { p.say.textContent = 'Type a number, like 12, 0.5 or 3/4.'; return; }
  if (same(v, p.v)) { finish(p, `Yes, ${p.s}${p.unit ? ' ' + p.unit : ''}. ${p.why}`, true); return; }
  p.miss += 1;
  if (p.miss >= 2) reveal(p); else { p.say.textContent = p.hint; inp.select(); }
}
function checkOne(p, j) {
  if (p.done) return;
  if (p.ok.includes(j)) { finish(p, `Yes. ${p.why}`, true); return; }
  p.btns[j].classList.add('faded'); p.btns[j].disabled = true; p.miss += 1;
  if (p.miss >= 2) reveal(p); else { p.say.textContent = p.hint; const nxt = p.btns.find((b) => !b.disabled); if (nxt) nxt.focus(); }
}
function checkMulti(p) {
  if (p.done) return;
  const sel = p.btns.map((b, j) => (b.getAttribute('aria-pressed') === 'true' ? j : -1)).filter((j) => j >= 0);
  if (sel.length === 0) { p.say.textContent = p.need ? `Pick ${p.need === 2 ? 'two' : p.need}.` : 'Pick every one that fits.'; return; }
  if (p.need && sel.length !== p.need) { p.say.textContent = `Pick exactly ${p.need === 2 ? 'two' : p.need}.`; return; }
  const bad = sel.filter((j) => !p.ok.includes(j));
  if (bad.length === 0 && sel.length === p.ok.length) { finish(p, `Yes. ${p.why}`, true); return; }
  bad.forEach((j) => { p.btns[j].classList.add('faded'); p.btns[j].disabled = true; p.btns[j].setAttribute('aria-pressed', 'false'); });
  p.miss += 1;
  if (p.miss >= 2) { reveal(p); return; }
  p.say.textContent = bad.length ? `Some do not fit, so they faded. ${p.hint}` : `Those fit, but there are more. ${p.hint}`;
  const nxt = p.btns.find((b) => !b.disabled); if (nxt) nxt.focus();
}
function next() { idx += 1; if (idx >= round.length) { show('done'); $('again').focus(); } else { startQ(); window.scrollTo(0, 0); } }
function begin(g) { grade = g; newRound(); show('play'); startQ(); }

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => begin(Number(b.dataset.step))));
  $('next').addEventListener('click', next);
  $('again').addEventListener('click', () => begin(grade));
  $('home2').addEventListener('click', () => show('home'));
  $('tohome').addEventListener('click', () => show('home'));
});
// exposed for testing only
window.__cmas = { T, parseAnswer, same };
