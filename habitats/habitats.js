// Who lives here? Step 1: tap every animal that lives in this habitat (wrong ones fade with a reason).
// Step 2: "Why can it live here?" pick the adaptation. 5 habitats per round, no timer, no score.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const HAB = window.HABITATS || [], ANI = window.ANIMALS || [];
  const NS = "http://www.w3.org/2000/svg";
  const byId = Object.fromEntries(HAB.map((h) => [h.id, h]));
  let set = "", round = [], at = 0, step = 1, cards = [], left = 0, found = [];

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function speak(t) {
    if (!$("speak").checked || !("speechSynthesis" in window)) return;
    speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.85; speechSynthesis.speak(u);
  }
  function show(which) { for (const id of ["home", "play", "done"]) $(id).hidden = id !== which; $("tohome").hidden = which === "home"; }

  function start(s) {
    set = s;
    const pool = HAB.filter((h) => !s || h.set === s);
    round = []; while (round.length < 5) round.push(...shuffle(pool.slice()));
    round = round.slice(0, 5);
    for (let i = 1; i < 5; i++) if (round[i] === round[i - 1] && pool.length > 1) { const j = (i + 1) % 5; [round[i], round[j]] = [round[j], round[i]]; }
    at = 0; show("play"); ask();
  }

  function scene(h) {
    const box = $("scene"); box.textContent = "";
    const s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 400 160");
    s.setAttribute("role", "img"); s.setAttribute("aria-label", "A picture of " + h.the); s.innerHTML = h.svg;
    const n = document.createElement("p"); n.className = "name"; n.textContent = h.name;
    box.append(s, n);
  }

  function ask() {
    if (at >= round.length) { show("done"); $("again").focus(); return; }
    const h = round[at]; step = 1; found = [];
    $("progress").innerHTML = round.map((_, i) => `<span class="${i < at ? "on" : ""}"></span>`).join("");
    scene(h);
    const yes = shuffle(ANI.filter((a) => a.habitat === h.id)).slice(0, 2 + (Math.random() < 0.5 ? 1 : 0));
    const others = shuffle(ANI.filter((a) => a.habitat !== h.id));
    const no = []; const used = new Set();
    for (const a of others) { if (no.length >= 6 - yes.length) break; if (!used.has(a.habitat) || others.length < 12) { no.push(a); used.add(a.habitat); } }
    cards = shuffle([...yes, ...no]); left = yes.length;
    $("say").textContent = `Tap every animal that lives in ${h.the}.`; $("next").hidden = true;
    speak(`Who lives in ${h.the}? Tap every animal that lives there.`);
    const box = $("choices"); box.textContent = ""; box.className = "choices";
    for (const a of cards) {
      const b = document.createElement("button"); b.type = "button";
      const e = document.createElement("span"); e.className = "emo"; e.setAttribute("aria-hidden", "true"); e.textContent = a.emoji;
      const t = document.createElement("span"); t.textContent = a.name;
      b.append(e, t); b.addEventListener("click", () => pick(b, a, h)); box.append(b);
    }
  }

  function pick(b, a, h) {
    if (a.habitat !== h.id) {
      const home = byId[a.habitat];
      const why = document.createElement("span"); why.className = "why";
      why.textContent = `${a.plural} live in ${home.the}: ${a.fact.charAt(0).toLowerCase() + a.fact.slice(1)}`;
      b.append(why); b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); b.tabIndex = -1;
      $("say").textContent = `Not here. ${a.plural} live in ${home.the}.`; speak(`${a.plural} live in ${home.the}.`);
      return;
    }
    if (b.classList.contains("right")) return;
    b.classList.add("right"); b.setAttribute("aria-pressed", "true"); b.tabIndex = -1;
    found.push(a); left--;
    if (left > 0) { $("say").textContent = `Yes: the ${a.name}. ${left} more to find.`; speak(`Yes, the ${a.name}.`); focusNext(); return; }
    for (const x of $("choices").children) if (!x.classList.contains("right") && !x.classList.contains("faded")) x.classList.add("gone");
    $("say").textContent = `You found them all: ${found.map((f) => f.name).join(", ")}.`; speak($("say").textContent);
    step = 2; $("next").textContent = "Why can it live here?"; $("next").hidden = false; $("next").focus();
  }
  function focusNext() {
    const live = [...$("choices").children].filter((x) => x.tabIndex !== -1);
    if (live.length) live[0].focus();
  }

  function why() {
    const h = round[at], a = found[Math.floor(Math.random() * found.length)];
    const wrong = shuffle(ANI.filter((x) => x.habitat !== h.id && x.fact !== a.fact));
    const picks = []; const hs = new Set();
    for (const x of wrong) { if (picks.length >= 2) break; if (!hs.has(x.habitat)) { picks.push(x); hs.add(x.habitat); } }
    $("say").textContent = `Why can the ${a.name} live in ${h.the}?`; speak($("say").textContent);
    $("next").hidden = true;
    const box = $("choices"); box.textContent = ""; box.className = "choices facts";
    for (const o of shuffle([a, ...picks])) {
      const b = document.createElement("button"); b.type = "button"; b.textContent = o.fact;
      b.addEventListener("click", () => {
        if (o !== a) {
          const w = document.createElement("span"); w.className = "why"; w.textContent = `That one is about ${o.plural.toLowerCase()} in ${byId[o.habitat].the}.`;
          b.append(w); b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; return;
        }
        for (const x of box.children) if (x !== b) x.classList.add("gone");
        b.classList.add("right"); $("say").textContent = `Yes. ${a.fact}`; speak(a.fact);
        at++; $("next").textContent = "Next"; $("next").hidden = false; $("next").focus();
      });
      box.append(b);
    }
    box.firstChild.focus();
  }

  for (const t of document.querySelectorAll(".tile")) t.addEventListener("click", () => start(t.dataset.set));
  $("next").addEventListener("click", () => (step === 2 && $("next").textContent !== "Next" ? why() : ask()));
  $("again").addEventListener("click", () => start(set));
  $("home2").addEventListener("click", () => show("home"));
  $("tohome").addEventListener("click", () => show("home"));
})();
