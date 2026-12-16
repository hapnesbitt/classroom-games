// Number Gator: compare numbers to 10 (dots, then > < =), doubles, and doubles stories. 5 per round; wrong choices fade, no score.
// The gator is our own simple SVG drawing. Its mouth opens toward the bigger number, like the > and < signs.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const NAMES = ["Ava", "Leo", "Mia", "Sam", "Zoe", "Max", "Ella", "Ben", "Lily", "Noah", "Ruby", "Jack"];
  const ITEMS = [
    { one: "apple", many: "apples", icon: "apple" }, { one: "star", many: "stars", icon: "star" },
    { one: "fish", many: "fish", icon: "fish" }, { one: "mitten", many: "mittens", icon: "mitten" },
    { one: "ball", many: "balls", icon: "ball" }, { one: "flower", many: "flowers", icon: "flower" },
  ];
  let step = 1, round = [], at = 0;

  const rnd = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const word = (it, n) => (n === 1 ? it.one : it.many);
  const sym = { ">": "is more than", "<": "is less than", "=": "is equal to" };

  function doubleChoices(n) {
    const ans = 2 * n;
    const pool = shuffle([ans - 1, ans + 1, ans - 2, ans + 2, n, n + 1].filter((x, i, a) => x >= 0 && x <= 10 && x !== ans && a.indexOf(x) === i));
    return shuffle([ans, pool[0], pool[1]]);
  }

  // One question for a step. i = index in round (Step 1 alternates more / less).
  function make(s, i) {
    if (s === 1) {
      let a = rnd(11), b = rnd(11); while (b === a) b = rnd(11);
      const want = i % 2 === 0 ? "more" : "less";
      const answer = (want === "more") === (a > b) ? "L" : "R";
      return { step: 1, a, b, want, answer };
    }
    if (s === 2) {
      const a = rnd(11), b = rnd(5) === 0 ? a : rnd(11);
      return { step: 2, a, b, answer: a > b ? ">" : a < b ? "<" : "=", choices: [">", "<", "="] };
    }
    const n = 1 + rnd(5);
    if (s === 3) return { step: 3, n, answer: 2 * n, choices: doubleChoices(n) };
    const [p, q] = shuffle(NAMES.slice()), it = ITEMS[rnd(ITEMS.length)];
    const text = rnd(2) === 0
      ? `${p} has ${n} ${word(it, n)}. ${q} has ${n} ${word(it, n)} too. How many ${it.many} in all?`
      : `${p} finds ${n} ${word(it, n)}. ${q} finds ${n} more. How many ${it.many} now?`;
    return { step: 4, n, p, q, item: it, text, answer: 2 * n, choices: doubleChoices(n) };
  }

  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function svgEl(vb, cls, label, body) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", vb); s.setAttribute("class", cls); s.setAttribute("role", "img"); s.setAttribute("aria-label", label);
    s.innerHTML = body; return s;
  }
  // Ten-frame: 2 rows of 5, n filled dots.
  function frame(n, label) {
    let b = `<rect x="2" y="2" width="216" height="90" rx="8" fill="#fff" stroke="#4a5468" stroke-width="3"/>` +
      `<path d="M2 47 H218 M45 2 V92 M88 2 V92 M131 2 V92 M174 2 V92" stroke="#c9cfc4" stroke-width="2"/>`;
    for (let k = 0; k < 10; k++) {
      const x = 23.5 + (k % 5) * 43, y = 24.5 + Math.floor(k / 5) * 45;
      b += k < n ? `<circle cx="${x}" cy="${y}" r="15" fill="#e07a2a" stroke="#9c4c10" stroke-width="2"/>` : "";
    }
    return svgEl("0 0 220 94", "frame", label || `${n} ${n === 1 ? "dot" : "dots"}`, b);
  }
  // Gator: "right" = mouth opens to the right, "left" = to the left, "flat" = closed like =.
  function gator(dir) {
    const open = dir !== "flat";
    const up = open ? "28,24 114,6 116,18 44,40" : "28,26 114,32 114,40 28,40";
    const lo = open ? "44,40 116,62 114,74 28,56" : "28,40 114,40 114,48 28,54";
    let teeth = "";
    for (let k = 0; k < 4; k++) {
      const t = 0.22 + k * 0.2;
      if (open) {
        const ux = 44 + (116 - 44) * t, uy = 40 + (18 - 40) * t, lx = 44 + (116 - 44) * t, ly = 40 + (62 - 40) * t;
        teeth += `<polygon points="${ux - 4},${uy - 1} ${ux + 4},${uy - 3} ${ux + 1},${uy + 7}" fill="#fff"/>`;
        teeth += `<polygon points="${lx - 4},${ly + 1} ${lx + 4},${ly + 3} ${lx + 1},${ly - 7}" fill="#fff"/>`;
      } else {
        const x = 44 + 66 * t; teeth += `<polygon points="${x - 4},40 ${x + 4},40 ${x},34" fill="#fff"/>`;
      }
    }
    const body = `<circle cx="30" cy="40" r="24" fill="#4f9d4a" stroke="#2c6128" stroke-width="3"/>` +
      `<polygon points="${lo}" fill="#5fb35a" stroke="#2c6128" stroke-width="3" stroke-linejoin="round"/>` +
      `<polygon points="${up}" fill="#5fb35a" stroke="#2c6128" stroke-width="3" stroke-linejoin="round"/>${teeth}` +
      `<circle cx="28" cy="22" r="9" fill="#fff" stroke="#2c6128" stroke-width="3"/><circle cx="${open ? 31 : 29}" cy="22" r="4" fill="#1d2433"/>` +
      `<circle cx="${open ? 104 : 106}" cy="${open ? 14 : 34}" r="2" fill="#2c6128"/>`;
    const g = dir === "left" ? `<g transform="translate(120 0) scale(-1 1)">${body}</g>` : body;
    const label = dir === "flat" ? "the gator's mouth is closed flat: the same" : `the gator's mouth opens to the ${dir}`;
    return svgEl("0 0 120 80", "gator pop", label, g);
  }
  const ICON = {
    apple: (x, y) => `<circle cx="${x}" cy="${y + 3}" r="15" fill="#d8342c"/><path d="M${x} ${y - 11} q2 -7 7 -9" stroke="#6b4a1e" stroke-width="3" fill="none"/><ellipse cx="${x - 7}" cy="${y - 12}" rx="6" ry="3" fill="#4f9d4a"/>`,
    star: (x, y) => { let p = ""; for (let k = 0; k < 10; k++) { const r = k % 2 ? 7 : 17, a = -Math.PI / 2 + k * Math.PI / 5; p += `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)} `; } return `<polygon points="${p}" fill="#f2b71f" stroke="#a87a06" stroke-width="2"/>`; },
    fish: (x, y) => `<ellipse cx="${x - 3}" cy="${y}" rx="14" ry="9" fill="#3a8fd6"/><polygon points="${x + 9},${y} ${x + 18},${y - 9} ${x + 18},${y + 9}" fill="#3a8fd6"/><circle cx="${x - 10}" cy="${y - 2}" r="2" fill="#fff"/>`,
    mitten: (x, y) => `<path d="M${x - 9} ${y + 16} v-20 a9 9 0 0 1 18 0 v20 z" fill="#c2408c"/><ellipse cx="${x - 12}" cy="${y}" rx="5" ry="8" fill="#c2408c"/><rect x="${x - 10}" y="${y + 12}" width="20" height="6" fill="#f3c6df"/>`,
    ball: (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#2e8b6f"/><path d="M${x - 15} ${y} H${x + 15} M${x} ${y - 15} q8 15 0 30" stroke="#fff" stroke-width="2" fill="none"/>`,
    flower: (x, y) => `<g fill="#e07aa8"><circle cx="${x}" cy="${y - 9}" r="7"/><circle cx="${x}" cy="${y + 9}" r="7"/><circle cx="${x - 9}" cy="${y}" r="7"/><circle cx="${x + 9}" cy="${y}" r="7"/></g><circle cx="${x}" cy="${y}" r="6" fill="#f2b71f"/>`,
  };
  function picture(q) {
    let b = "";
    [q.p, q.q].forEach((name, r) => {
      const y = 32 + r * 58;
      b += `<rect x="2" y="${y - 26}" width="316" height="52" rx="10" fill="#fff" stroke="#d1dacb" stroke-width="2"/>`;
      b += `<text x="14" y="${y + 7}" font-family="Atkinson Hyperlegible, system-ui, sans-serif" font-weight="700" font-size="20" fill="#1d2433">${name}</text>`;
      for (let k = 0; k < q.n; k++) b += ICON[q.item.icon](110 + k * 44, y);
    });
    return svgEl("0 0 320 120", "pic", `${q.p}: ${q.n} ${word(q.item, q.n)}. ${q.q}: ${q.n} ${word(q.item, q.n)}.`, b);
  }

  function speak(t) {
    if (!$("speak").checked || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.85; speechSynthesis.speak(u);
  }
  const say = (t) => t.replace(/>/g, " is more than ").replace(/</g, " is less than ").replace(/=/g, " equals ").replace(/\+/g, " plus ");
  function show(which) { for (const id of ["home", "play", "done"]) $(id).hidden = id !== which; $("tohome").hidden = which === "home"; }

  function start(s) { step = s; round = []; for (let i = 0; i < 5; i++) round.push(make(s, i)); at = 0; show("play"); ask(); }

  function fadeWrong(b) { b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; }
  function finish(b, text) {
    for (const x of document.querySelectorAll("#play .choices button, #play .groups button")) if (x !== b) x.classList.add("faded");
    b.classList.add("right"); $("say").textContent = text; speak(say(text));
    at++; $("next").hidden = false; $("next").focus();
  }

  function ask() {
    if (at >= round.length) { show("done"); $("again").focus(); return; }
    const q = round[at];
    $("progress").innerHTML = round.map((_, i) => `<span class="${i < at ? "on" : ""}"></span>`).join("");
    const p = $("prompt"), box = $("choices"); p.textContent = ""; box.textContent = ""; $("next").hidden = true;
    if (q.step === 1) {
      const row = el("div", "cmp groups"), slot = el("div", "slot");
      slot.append(el("span", "q", "?"));
      const side = (n, key) => {
        const b = el("button", "side"); b.type = "button"; b.append(frame(n)); b.setAttribute("aria-label", `${n} ${n === 1 ? "dot" : "dots"}`);
        b.addEventListener("click", () => {
          if (key !== q.answer) { fadeWrong(b); speak(`${n}`); return; }
          slot.replaceChildren(gator(q.a > q.b ? "left" : "right"));
          const big = Math.max(q.a, q.b), small = Math.min(q.a, q.b);
          finish(b, q.want === "more" ? `Yes: ${big} is more than ${small}.` : `Yes: ${small} is less than ${big}.`);
        });
        return b;
      };
      row.append(side(q.a, "L"), slot, side(q.b, "R"));
      p.append(row);
      $("say").textContent = `Tap the group with ${q.want.toUpperCase()}.`; speak(`Tap the group with ${q.want}.`);
      return;
    }
    if (q.step === 2) {
      const row = el("div", "cmp"), slot = el("div", "slot");
      slot.append(el("span", "q", "?"));
      const side = (n) => { const d = el("div", "side"); d.append(el("div", "num", String(n)), frame(n)); return d; };
      row.append(side(q.a), slot, side(q.b)); p.append(row);
      $("say").textContent = "Which sign goes in the middle?"; speak(`${q.a} and ${q.b}. Which sign goes in the middle?`);
      for (const c of q.choices) {
        const b = el("button", "", c); b.type = "button"; b.setAttribute("aria-label", c === ">" ? "greater than" : c === "<" ? "less than" : "equals");
        b.addEventListener("click", () => {
          if (c !== q.answer) { fadeWrong(b); return; }
          const g = gator(c === ">" ? "left" : c === "<" ? "right" : "flat");
          const wrap = el("div", "side"); wrap.append(el("div", "num", c), g); slot.replaceChildren(wrap);
          finish(b, `Yes: ${q.a} ${c} ${q.b}. ${q.a} ${sym[c]} ${q.b}.`);
        });
        box.append(b);
      }
      return;
    }
    if (q.step === 3) {
      p.append(el("p", "sum", `${q.n} + ${q.n} = ?`));
      const pair = el("div", "pair"); pair.append(frame(q.n), frame(q.n)); p.append(pair);
      $("say").textContent = "Doubles! How many in all?"; speak(`${q.n} plus ${q.n}. How many in all?`);
    } else {
      p.append(el("p", "story", q.text), picture(q));
      $("say").textContent = "How many in all?"; speak(q.text);
    }
    for (const c of q.choices) {
      const b = el("button", "", String(c)); b.type = "button";
      b.addEventListener("click", () => {
        if (c !== q.answer) { fadeWrong(b); speak(String(c)); return; }
        finish(b, q.step === 3 ? `Yes: ${q.n} + ${q.n} = ${q.answer}.` : `Yes: ${q.n} + ${q.n} = ${q.answer} ${q.item.many}.`);
      });
      box.append(b);
    }
  }

  window.NumberGator = { make };
  for (const t of document.querySelectorAll(".tile")) t.addEventListener("click", () => start(Number(t.dataset.step)));
  $("next").addEventListener("click", ask);
  $("again").addEventListener("click", () => start(step));
  $("home2").addEventListener("click", () => show("home"));
  $("tohome").addEventListener("click", () => show("home"));
})();
