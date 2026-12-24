// Winter I Spy: a new winter picture every time. Find every item of one kind (a ring marks each), then "How many?".
// Items sit in a jittered grid: one item per cell, drawn smaller than its cell, so they never overlap.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const PICTURES = window.SPY_PICTURES;
  const LANG = window.CG_LANG || "en", T = window.SPY_TEXT[LANG];   // lang.js picks the language, messages.js has the sentences
  let pictures = "winter", ITEMS = PICTURES.winter.items;
  const NS = "http://www.w3.org/2000/svg";
  let W = 400, H = 300;
  // cols x rows grid, item size (in scene units), how many to find, how many items in all
  const LEVELS = {
    1: { cols: 4, rows: 3, size: 84, min: 1, max: 3, total: 9 },
    2: { cols: 6, rows: 4, size: 60, min: 4, max: 6, total: 17 },
    3: { cols: 8, rows: 5, size: 47, min: 7, max: 9, total: 28 }
  };
  let level = 1, round = [], at = 0, want = null, count = 0, found = 0, layout = [];

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  function speak(t) {
    if (!$("speak").checked || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = window.CG_LANG_INFO ? window.CG_LANG_INFO.device : "en-US"; u.rate = 0.85; speechSynthesis.speak(u);
  }
  function show(which) { for (const id of ["home", "play", "done"]) $(id).hidden = id !== which; $("tohome").hidden = which === "home"; }

  // Pure layout: returns [{item, x, y, size}] with exactly n of `target`. Exposed for testing.
  // Portrait (narrow screens): the picture is 300x400 and the grid turns on its side, so items stay big.
  function generate(lv, target, n, portrait) {
    const L0 = LEVELS[lv], L = portrait ? { ...L0, cols: L0.rows, rows: L0.cols } : L0;
    const w = portrait ? 300 : 400, h = portrait ? 400 : 300;
    const cw = w / L.cols, ch = h / L.rows, s = L.size;
    const cells = shuffle(Array.from({ length: L.cols * L.rows }, (_, i) => i)).slice(0, L.total);
    const others = ITEMS.filter((it) => it !== target);
    const kinds = [];
    for (let i = 0; i < n; i++) kinds.push(target);
    while (kinds.length < L.total) kinds.push(others[kinds.length % others.length]);
    shuffle(kinds);
    return cells.sort((a, b) => a - b).map((c, i) => {
      const col = c % L.cols, row = Math.floor(c / L.cols);
      const x = col * cw + Math.random() * Math.max(0, cw - s), y = row * ch + Math.random() * Math.max(0, ch - s);
      return { item: kinds[i], x, y, size: s };
    });
  }
  window.SPY_TEST = { generate, LEVELS, pick };

  // Winter or Christmas pictures. A link can choose: winter-i-spy/?pictures=christmas. Nothing is stored.
  function pick(name) {
    pictures = PICTURES[name] ? name : "winter"; ITEMS = PICTURES[pictures].items;
    for (const b of document.querySelectorAll("[data-pictures]")) b.setAttribute("aria-pressed", String(b.dataset.pictures === pictures));
  }

  function start(lv) {
    level = lv;
    round = []; while (round.length < 5) round.push(...shuffle(ITEMS.slice()));
    round = round.slice(0, 5); at = 0; show("play"); ask();
  }

  function background() {
    const a = H * 0.4, b = H * 0.53, q = W / 4;
    return `<rect width="${W}" height="${H}" fill="#cfe6fb"/>` +
      `<path d="M0 ${a} q${q * .8} -50 ${q * 1.6} -10 t${q * 1.4} -20 t${q} 10 V${H} H0z" fill="#e9f2fb"/>` +
      `<path d="M0 ${b} q${q} -30 ${q * 2} 0 t${q * 2} -10 V${H} H0z" fill="#ffffff"/>` +
      `<path d="M${q * .3} ${H * .8} q${q * .6} -10 ${q * 1.2} 0 M${q * 2.3} ${H * .9} q${q * .6} -10 ${q * 1.2} 0" stroke="#d6e4f2" stroke-width="5" fill="none"/>` + (pictures === "christmas" ? lights() : "");
  }

  // Christmas pictures: a string of small lights along the top edge. Scenery only, too small to be mistaken for an item.
  function lights() {
    const colors = ["#d7263d", "#e0a526", "#2e6b3f", "#2b5d9b"], n = W / 20;
    let out = `<path d="M0 3 ${Array.from({ length: Math.ceil(n / 2) }, () => "q20 7 40 0").join(" ")}" stroke="#4a5468" stroke-width="1.2" fill="none"/>`;
    for (let i = 0; i < n; i++) out += `<circle cx="${10 + i * 20}" cy="7" r="2.6" fill="${colors[i % 4]}"/>`;
    return out;
  }

  function ask() {
    if (at >= round.length) { show("done"); $("again").focus(); return; }
    const L = LEVELS[level];
    want = round[at]; count = rnd(L.min, L.max); found = 0;
    const portrait = window.innerWidth < 600 && window.innerHeight > window.innerWidth;
    W = portrait ? 300 : 400; H = portrait ? 400 : 300;
    layout = generate(level, want, count, portrait);
    $("progress").innerHTML = round.map((_, i) => `<span class="${i < at ? "on" : ""}"></span>`).join("");
    $("word").textContent = T.find(want);
    $("say").textContent = count === 1 ? T.oneToFind() : T.foundOf(0, count);
    speak(T.find(want));
    $("choices").textContent = ""; $("next").hidden = true;

    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", `0 0 ${W} ${H}`); s.setAttribute("role", "group");
    s.setAttribute("aria-label", `${PICTURES[pictures].scene[LANG]} ${T.find(want)}`);
    s.innerHTML = background();
    for (const p of layout) {
      const g = document.createElementNS(NS, "g");
      g.setAttribute("class", "item"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
      g.setAttribute("aria-label", T.name(p.item));
      g.setAttribute("transform", `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(p.size / 100).toFixed(3)})`);
      g.innerHTML = `<rect class="hit" x="2" y="2" width="96" height="96" rx="14" fill="#ffffff" fill-opacity="0"/>` + p.item.svg;
      g.addEventListener("click", () => tap(g, p));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(g, p); } });
      s.append(g);
    }
    const box = $("scene"); box.textContent = ""; box.append(s);
  }

  function tap(g, p) {
    if (g.dataset.found) return;
    if (p.item !== want) { $("say").textContent = `${T.thatIs(p.item)} ${T.goOn(want)}`; speak(T.thatIs(p.item)); return; }
    g.dataset.found = "1"; found++;
    const r = document.createElementNS(NS, "circle");
    r.setAttribute("class", "ring"); r.setAttribute("cx", "50"); r.setAttribute("cy", "50"); r.setAttribute("r", "50");
    r.setAttribute("vector-effect", "non-scaling-stroke");
    g.append(r); g.setAttribute("aria-label", T.nameFound(p.item));
    $("say").textContent = T.foundOf(found, count); speak(String(found));
    if (found === count) setTimeout(howMany, 300);
  }

  function howMany() {
    for (const g of $("scene").querySelectorAll(".item")) { g.setAttribute("tabindex", "-1"); }
    $("say").textContent = T.howMany(want); speak(T.howMany(want));
    const opts = new Set([count]);
    const near = shuffle([count - 2, count - 1, count + 1, count + 2].filter((v) => v >= 1));
    for (const v of near.sort((a, b) => Math.abs(a - count) - Math.abs(b - count))) { if (opts.size < 3 && Math.random() < 0.8) opts.add(v); }
    for (const v of near) if (opts.size < 3) opts.add(v);
    const box = $("choices"); box.textContent = "";
    for (const v of [...opts].sort((a, b) => a - b)) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = String(v);
      b.addEventListener("click", () => {
        if (v !== count) { b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; return; }
        for (const x of box.children) if (x !== b) x.classList.add("faded");
        b.classList.add("right"); $("say").textContent = count === 1 ? T.yesOne(want) : T.yesMany(want, count); speak($("say").textContent);
        at++; $("next").hidden = false; $("next").focus();
      });
      box.append(b);
    }
    box.firstChild.focus();
  }

  for (const t of document.querySelectorAll(".tile")) t.addEventListener("click", () => start(Number(t.dataset.level)));
  for (const b of document.querySelectorAll("[data-pictures]")) b.addEventListener("click", () => pick(b.dataset.pictures));
  pick(new URLSearchParams(location.search).get("pictures"));
  $("next").addEventListener("click", ask);
  $("again").addEventListener("click", () => start(level));
  $("home2").addEventListener("click", () => show("home"));
  $("tohome").addEventListener("click", () => show("home"));
})();
