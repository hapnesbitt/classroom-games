// Heart words: Learn it (tap each sound), Find it (hear and tap), Build it (tap tiles). 5 per round; no timer, no score.
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const SETS = window.HEART_SETS || [];
  let setIx = 0, act = "learn", round = [], at = 0;

  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const words = () => setIx < 0 ? SETS.flat() : SETS[setIx];
  const hasVoice = () => "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function" && speechSynthesis.getVoices().length > 0;
  function talk(t) {
    try {
      if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance !== "function") return false;
      speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = 0.8; speechSynthesis.speak(u); return true;
    } catch (e) { return false; }
  }
  const speak = (t) => { if ($("speak").checked) talk(t); };
  if ("speechSynthesis" in window && speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", () => {});
  function show(which) { for (const id of ["home", "menu", "play", "done"]) $(id).hidden = id !== which; $("tohome").hidden = which === "home"; }
  // Word with heart letters marked (for lists and models).
  function marked(w, hearts) {
    const f = document.createDocumentFragment();
    [...w].forEach((c, i) => f.append(hearts.includes(i) ? el("span", "hp", c) : document.createTextNode(c)));
    return f;
  }

  // Home: sets
  SETS.forEach((s, i) => {
    const b = el("button", "tile"); b.type = "button";
    b.append(el("b", "", "Set " + (i + 1)), s.map((x) => x[0]).join(", "));
    b.addEventListener("click", () => openSet(i)); $("sets").append(b);
  });
  const mix = el("button", "tile"); mix.type = "button"; mix.append(el("b", "", "Mix"), "5 from all sets");
  mix.addEventListener("click", () => openSet(-1)); $("sets").append(mix);

  function openSet(i) {
    setIx = i; $("menu-h").textContent = i < 0 ? "Mix" : "Set " + (i + 1);
    const l = $("list"); l.textContent = "";
    if (i < 0) l.textContent = "5 words from all the sets";
    else SETS[i].forEach(([w, h], k) => { if (k) l.append(" "); l.append(marked(w, h)); });
    show("menu"); document.querySelector(".acts .tile").focus();
  }

  function start(a) {
    act = a; at = 0; round = shuffle(words().slice()).slice(0, 5);
    show("play"); ask();
  }

  function ask() {
    if (at >= round.length) { show("done"); $("again").focus(); return; }
    $("progress").innerHTML = round.map((_, i) => `<span class="${i < at ? "on" : ""}"></span>`).join("");
    $("next").hidden = true; $("stage").textContent = "";
    ({ learn, find, build })[act](round[at][0], round[at][1]);
  }
  function finish(msg) { $("say").textContent = msg; at++; $("next").hidden = false; $("next").focus(); }

  // 1. Learn it
  function learn(w, hearts) {
    $("say").textContent = "Say it, tap each sound.";
    const big = el("div", "big"), btns = [];
    let n = 0;
    [...w].forEach((c, i) => {
      const b = el("button"); b.type = "button";
      const heart = hearts.includes(i);
      if (heart) { b.classList.add("heart"); const h = el("span", "h", "♥"); h.setAttribute("aria-hidden", "true"); b.append(h); }
      b.append(c); b.setAttribute("aria-label", c + (heart ? ", heart part" : ""));
      b.addEventListener("click", () => {
        if (i !== n) { btns[n].focus(); return; }
        b.classList.add("tapped"); n++;
        if (n < w.length) btns[n].focus(); else { $("say").textContent = "Now read it."; read.hidden = false; read.focus(); }
      });
      btns.push(b); big.append(b);
    });
    const p = el("p", "buttons"), read = el("button", "", "Read it"); read.type = "button"; read.hidden = true;
    read.addEventListener("click", () => { big.classList.add("read"); read.hidden = true; speak(w); finish(w + "."); });
    p.append(read); $("stage").append(big, p); btns[0].focus();
  }

  // 2. Find it
  function find(w) {
    $("say").textContent = "Listen. Tap the word.";
    const n = $("easy").checked ? 2 : 3;
    const others = shuffle(words().map((x) => x[0]).filter((x) => x !== w));
    if (others.length < n - 1) others.push(...shuffle(SETS.flat().map((x) => x[0]).filter((x) => x !== w && !others.includes(x))));
    const opts = shuffle([w, ...others.slice(0, n - 1)]);
    const top = el("p", "buttons");
    const hear = el("button", "hear", "🔊"); hear.type = "button"; hear.setAttribute("aria-label", "Hear the word");
    const showb = el("button", "quiet", "Show me the word"); showb.type = "button";
    const shown = el("p", "shown"); shown.setAttribute("aria-live", "polite");
    hear.addEventListener("click", () => { if (!talk(w) || !hasVoice()) showb.classList.remove("quiet"); });
    showb.addEventListener("click", () => { shown.textContent = w; });
    top.append(hear, showb);
    const box = el("div", "choices");
    for (const o of opts) {
      const b = el("button", "", o); b.type = "button";
      b.addEventListener("click", () => {
        if (o !== w) { b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); b.tabIndex = -1; return; }
        for (const x of box.children) if (x !== b) x.classList.add("faded");
        b.classList.add("right"); finish("Yes: " + w + ".");
      });
      box.append(b);
    }
    $("stage").append(top, shown, box);
    if (!hasVoice()) { showb.classList.remove("quiet"); $("say").textContent = "Tap “Show me the word” and read it to the student, or tap 🔊."; }
    if ($("findvoice").checked) talk(w);
    hear.focus();
  }

  // 3. Build it
  function build(w, hearts) {
    $("say").textContent = "Build the word.";
    const model = el("p", "model"); model.append(marked(w, hearts));
    const slots = el("div", "slots"), sl = [];
    [...w].forEach((c, i) => {
      const s = el("div", "slot" + (hearts.includes(i) ? " heart" : ""));
      if (hearts.includes(i)) { const h = el("span", "h", "♡"); h.setAttribute("aria-hidden", "true"); s.append(h); }
      sl.push(s); slots.append(s);
    });
    slots.setAttribute("aria-label", "Spelled so far: nothing"); slots.setAttribute("role", "status");
    let n = 0; sl[0].classList.add("next");
    const tiles = el("div", "tiles");
    for (const c of shuffle([...w])) {
      const t = el("button", "", c); t.type = "button";
      t.addEventListener("click", () => {
        if (c !== w[n]) { t.classList.add("nope"); setTimeout(() => t.classList.remove("nope"), 700); return; }
        sl[n].classList.remove("next"); sl[n].classList.add("full");
        const h = sl[n].querySelector(".h"); sl[n].textContent = c; if (h) { h.textContent = "♥"; sl[n].prepend(h); }
        t.classList.add("used"); t.disabled = true; n++;
        slots.setAttribute("aria-label", "Spelled so far: " + w.slice(0, n));
        if (n < w.length) { sl[n].classList.add("next"); const f = [...tiles.children].find((x) => !x.disabled); if (f) f.focus(); }
        else { speak(w); finish("You built " + w + "."); }
      });
      tiles.append(t);
    }
    $("stage").append(model, slots, tiles); tiles.firstChild.focus();
  }

  for (const t of document.querySelectorAll(".acts .tile")) t.addEventListener("click", () => start(t.dataset.act));
  $("next").addEventListener("click", ask);
  $("again").addEventListener("click", () => start(act));
  $("menu2").addEventListener("click", () => openSet(setIx));
  $("home2").addEventListener("click", () => show("home"));
  $("tohome").addEventListener("click", () => show("home"));
})();
