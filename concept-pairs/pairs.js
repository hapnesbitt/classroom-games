// Concept pairs: "Which one shows FULL?" Two pictures that differ only in the concept; tap (or point, or say) the one.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const PAIRS = window.PAIRS || [];
  const NS = "http://www.w3.org/2000/svg";
  let group = "", round = [], at = 0;

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pic = (body, label) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 120 100"); s.setAttribute("role", "img"); s.setAttribute("aria-label", label); s.innerHTML = body; return s; };
  function speak(t) {
    if (!$("speak").checked || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.85; speechSynthesis.speak(u);
  }
  function show(which) { for (const id of ["home", "play", "done"]) $(id).hidden = id !== which; $("tohome").hidden = which === "home"; }

  function start(g) {
    group = g;
    const pool = PAIRS.filter((p) => !g || p.group === g);
    round = []; while (round.length < 5) round.push(...shuffle(pool.slice()));
    round = round.slice(0, 5).map((p) => ({ p, wantA: Math.random() < 0.5 }));
    at = 0; show("play"); ask();
  }

  function ask() {
    if (at >= round.length) { show("done"); $("again").focus(); return; }
    const { p, wantA } = round[at], word = wantA ? p.a : p.b;
    $("progress").innerHTML = round.map((_, i) => `<span class="${i < at ? "on" : ""}"></span>`).join("");
    $("word").textContent = word; $("say").textContent = "Which picture shows this?"; $("next").hidden = true;
    speak(`Which one shows ${word}?`);
    const box = $("choices"); box.textContent = "";
    for (const [body, isA] of shuffle([[p.A, true], [p.B, false]])) {
      const b = document.createElement("button"); b.type = "button"; b.append(pic(body, isA ? p.a : p.b));
      b.addEventListener("click", () => choose(b, isA === wantA, word));
      box.append(b);
    }
  }

  function choose(b, right, word) {
    if (!right) { b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; return; }
    for (const x of $("choices").children) if (x !== b) x.classList.add("faded");
    b.classList.add("right"); $("say").textContent = `Yes: ${word}.`; speak(word);
    at++; $("next").hidden = false; $("next").focus();
  }

  for (const t of document.querySelectorAll(".tile")) t.addEventListener("click", () => start(t.dataset.group));
  $("next").addEventListener("click", ask);
  $("again").addEventListener("click", () => start(group));
  $("home2").addEventListener("click", () => show("home"));
  $("tohome").addEventListener("click", () => show("home"));
})();
