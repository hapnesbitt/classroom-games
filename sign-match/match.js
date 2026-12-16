// Sign Match: errorless matching of community signs and words. 5 per round; wrong choices fade, no score.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const SIGNS = window.SIGNS || [];
  const NS = "http://www.w3.org/2000/svg";
  let step = 1, round = [], at = 0;

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function svg(sign, label) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", "0 0 100 100"); s.setAttribute("role", "img"); s.setAttribute("aria-label", label || "a sign");
    s.innerHTML = sign.svg;
    return s;
  }
  function speak(t) {
    if (!$("speak").checked || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.85; speechSynthesis.speak(u);
  }
  function show(which) { for (const id of ["home", "play", "done"]) $(id).hidden = id !== which; $("tohome").hidden = which === "home"; }

  function start(s) { step = s; round = shuffle(SIGNS.slice()).slice(0, 5); at = 0; show("play"); ask(); }

  function ask() {
    if (at >= round.length) { show("done"); $("again").focus(); return; }
    const sign = round[at], n = step === 1 ? 2 : 3;
    const opts = shuffle([sign, ...shuffle(SIGNS.filter((x) => x !== sign)).slice(0, n - 1)]);
    $("progress").innerHTML = round.map((_, i) => `<span class="${i < at ? "on" : ""}"></span>`).join("");
    const p = $("prompt"); p.textContent = ""; $("next").hidden = true;
    const box = $("choices"); box.textContent = ""; box.className = "choices" + (step === 3 ? " pics" : "");
    if (step === 3) {
      const w = document.createElement("p"); w.className = "word"; w.textContent = sign.word; p.append(w);
      $("say").textContent = "Which sign says this?"; speak(sign.word);
    } else {
      p.append(svg(sign, "the sign to read")); $("say").textContent = "What does this sign say?";
    }
    for (const o of opts) {
      const b = document.createElement("button"); b.type = "button";
      if (step === 3) b.append(svg(o, o.word)); else b.textContent = o.word;
      b.addEventListener("click", () => choose(o, sign, b));
      box.append(b);
    }
  }

  function choose(o, sign, b) {
    if (o !== sign) { b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; if (step !== 3) speak(o.word); return; }
    for (const x of $("choices").children) if (x !== b) x.classList.add("faded");
    b.classList.add("right"); $("say").textContent = `Yes: ${sign.word}.`; speak(sign.word);
    at++; $("next").hidden = false; $("next").focus();
  }

  for (const t of document.querySelectorAll(".tile")) t.addEventListener("click", () => start(Number(t.dataset.step)));
  $("next").addEventListener("click", ask);
  $("again").addEventListener("click", () => start(step));
  $("home2").addEventListener("click", () => show("home"));
  $("tohome").addEventListener("click", () => show("home"));
})();
