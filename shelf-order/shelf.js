// Shelf Order: put library books in call-number order. Tap the book that goes next on the shelf; it slides onto the shelf.
// Step 1 whole numbers, Step 2 decimals (compare digit by digit: 599.7 comes before 599.75), Step 3 same number, author letters.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const TOPICS = [   // [call number, what's there] (common Dewey numbers in school libraries)
    ["398.2", "Fairy tales"], ["523", "Space"], ["551.2", "Volcanoes"], ["567.9", "Dinosaurs"], ["581", "Plants"], ["597.9", "Snakes"],
    ["599.75", "Big cats"], ["636.7", "Dogs"], ["641.5", "Cooking"], ["741.5", "Comics"], ["796.33", "Soccer"], ["811", "Poems"],
    ["973", "U.S. history"], ["629.4", "Rockets"], ["580", "Plants"], ["510", "Math"], ["500", "Science"], ["912", "Maps"],
  ];
  const DECIMALS = [["599.7", "Meat eaters"], ["599.75", "Big cats"], ["599.757", "Tigers"], ["599.8", "Monkeys"], ["599.5", "Whales"],
    ["599.4", "Bats"], ["599.32", "Rabbits"], ["599.36", "Squirrels"], ["599.6", "Elephants"], ["599.9", "People"]];
  const AUTHORS = ["ADA", "BAK", "BRO", "CAR", "DAV", "GAR", "HIL", "JON", "KIM", "LEE", "MAR", "NGU", "PAT", "ROS", "SMI", "WIL"];
  const COLORS = ["#c0392b", "#2e86ab", "#3bb273", "#8e44ad", "#d35400", "#2c3e50", "#b7950b", "#16a085"];
  let step = 1, size = 4, left = [], shelf = [];

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // Library order: the whole number first, then the decimal digit by digit (so .7 < .75 < .8), then author letters.
  function before(a, b) {
    const [ai, ad = ""] = a.num.split("."), [bi, bd = ""] = b.num.split(".");
    if (Number(ai) !== Number(bi)) return Number(ai) - Number(bi);
    if (ad !== bd) return ad < bd ? -1 : 1;          // string compare of the decimal digits is exactly shelf order
    return a.who < b.who ? -1 : a.who > b.who ? 1 : 0;
  }
  function deal() {
    const unique = (xs) => xs.filter((x, i) => xs.findIndex((y) => y[0] === x[0]) === i);
    if (step === 1) return shuffle(unique(TOPICS).filter((t) => !t[0].includes("."))).slice(0, size).map(([num, what]) => ({ num, what, who: pick() }));
    if (step === 2) return shuffle(DECIMALS.slice()).slice(0, size).map(([num, what]) => ({ num, what, who: pick() }));
    const [num, what] = TOPICS[Math.floor(Math.random() * TOPICS.length)];
    return shuffle(AUTHORS.slice()).slice(0, size).map((who) => ({ num, what, who }));
  }
  const pick = () => AUTHORS[Math.floor(Math.random() * AUTHORS.length)];

  function spine(b, i) {
    const el = document.createElement("button"); el.type = "button"; el.className = "book";
    el.style.setProperty("--c", COLORS[i % COLORS.length]);
    el.innerHTML = `<span class="what"></span><span class="label"><span class="num"></span><span class="who"></span></span>`;
    el.querySelector(".what").textContent = b.what; el.querySelector(".num").textContent = b.num; el.querySelector(".who").textContent = b.who;
    el.setAttribute("aria-label", `${b.what}, call number ${b.num} ${b.who}`);
    return el;
  }
  function show(which) { for (const id of ["home", "play"]) $(id).hidden = id !== which; $("tohome").hidden = which === "home"; }

  function start() {
    left = deal(); left.forEach((b, i) => (b.c = i)); shelf = [];
    $("shelf").textContent = ""; $("done").hidden = true; show("play"); turn();
  }
  function turn() {
    const pile = $("pile"); pile.textContent = "";
    if (!left.length) { $("say").textContent = "The shelf is in order!"; $("hint").hidden = true; $("done").hidden = false; $("again").focus(); return; }
    $("hint").hidden = false;
    $("say").textContent = shelf.length ? "Which book goes next?" : "Which book goes first, on the left?";
    for (const b of shuffle(left.slice())) {
      const el = spine(b, b.c); el.addEventListener("click", () => choose(b, el)); pile.append(el);
    }
  }
  function first() { return left.slice().sort(before)[0]; }
  function choose(b, el) {
    const f = first();
    if (before(b, f) !== 0) { el.classList.add("faded"); el.disabled = true; $("say").textContent = why(b, f); return; }
    left = left.filter((x) => x !== b); shelf.push(b);
    const s = spine(b, b.c); s.disabled = true; s.classList.add("placed"); $("shelf").append(s);
    turn();
  }
  function why(b, f) {      // a gentle reason, in the words a librarian would use
    const [bi] = b.num.split("."), [fi] = f.num.split(".");
    if (bi !== fi) return `${b.num} comes later. Look at the whole number first.`;
    if (b.num !== f.num) return `${b.num} comes later. Compare the numbers after the dot, one digit at a time.`;
    return `Same number! Now look at the letters: ${f.who} comes before ${b.who}.`;
  }

  $("hint").addEventListener("click", () => { const f = first(); for (const el of $("pile").children) el.classList.toggle("hint", el.getAttribute("aria-label").endsWith(`${f.num} ${f.who}`)); });
  for (const t of document.querySelectorAll(".tile")) t.addEventListener("click", () => { step = Number(t.dataset.step); start(); });
  for (const b of document.querySelectorAll(".size")) b.addEventListener("click", () => {
    size = Number(b.dataset.n); for (const o of document.querySelectorAll(".size")) o.setAttribute("aria-pressed", String(o === b));
  });
  $("again").addEventListener("click", start);
  $("home2").addEventListener("click", () => show("home"));
  $("tohome").addEventListener("click", () => show("home"));
})();
