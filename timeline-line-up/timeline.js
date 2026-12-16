// Timeline line-up: tap the event that happened first; it joins the line with its year. Wrong taps fade for one turn.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const decks = window.DECKS || [];
  let deck = decks[0], size = 3, left = [], placed = [];

  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const year = (e) => (e.about ? "about " : "") + (e.y < 0 ? -e.y + " BCE" : e.y);

  function show(which) {
    for (const id of ["home", "play", "done"]) $(id).hidden = id !== which;
    $("tohome").hidden = which === "home";
  }

  function home() {
    const box = $("decks"); box.textContent = "";
    for (const d of decks) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "tile";
      const n = document.createElement("b"); n.textContent = d.name;
      const s = document.createElement("small"); s.textContent = d.blurb;
      b.append(n, s);
      b.addEventListener("click", () => { deck = d; start(); });
      box.append(b);
    }
    show("home");
  }

  function start() {
    left = shuffle(deck.events.slice()).slice(0, size);
    placed = [];
    $("deckname").textContent = deck.name;
    $("line").textContent = "";
    turn();
    show("play");
  }

  function turn() {
    const pile = $("pile"); pile.textContent = "";
    if (!left.length) {                      // keep the finished line on screen, with the buttons under it
      $("say").textContent = ""; $("hint").hidden = true; $("done").hidden = false; $("again").focus(); return;
    }
    $("hint").hidden = false;
    $("say").textContent = placed.length ? "Which of these happened next?" : "Which of these happened first?";
    if (left.length === 1) $("say").textContent = "Last one: tap it to finish the line.";
    for (const e of shuffle(left.slice())) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "card"; b.textContent = e.t;
      b.addEventListener("click", () => pick(e, b));
      pile.append(b);
    }
  }

  function pick(e, b) {
    const first = left.reduce((m, x) => (x.y < m.y ? x : m));
    if (e !== first) {                       // errorless: fade it for this turn, no "wrong"
      b.classList.add("faded"); b.disabled = true;
      $("say").textContent = "That one came later. Try another.";
      return;
    }
    left = left.filter((x) => x !== e);
    placed.push(e);
    const li = document.createElement("li");
    const y = document.createElement("span"); y.className = "year"; y.textContent = year(e);
    const t = document.createElement("span"); t.textContent = e.t;
    li.append(y, t);
    $("line").append(li);
    turn();
  }

  $("hint").addEventListener("click", () => {
    if (!left.length) return;
    const first = left.reduce((m, x) => (x.y < m.y ? x : m));
    for (const b of $("pile").children) b.classList.toggle("hint", b.textContent === first.t);
  });
  for (const b of document.querySelectorAll(".size")) {
    b.addEventListener("click", () => {
      size = Number(b.dataset.n);
      for (const o of document.querySelectorAll(".size")) o.setAttribute("aria-pressed", String(o === b));
    });
  }
  $("again").addEventListener("click", start);
  $("home2").addEventListener("click", home);
  $("tohome").addEventListener("click", home);
  home();
})();
