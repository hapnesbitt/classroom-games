// Primer Practice: one door over the games' own questions (Ross 12-17, "Coup d'œil"). Every skill has its own ladder.
// Forward: a right answer is one step up. Faster: two steps up (a teacher turns it on). A miss is one step down, and the
// missed question comes back a few questions later. Progress stays on this device (localStorage); nothing is sent.
// Questions come from the games themselves: Climb (math), Climb Reading, Heart Words (words.js), Coin Count (window.__coins).
// Wrapped in a function: coins.js declares const $, COINS... at the top level of the page.
(function () {
  "use strict";
  var KEY = "primer-practice-v1", ROUND = 10, BACK_AFTER = 3;
  // Spanish (lang.js): Palabras frecuentes in place of Heart words, and Coins. Reading and Math stay English-only for now,
  // so they are left out in Spanish; their ladders are kept on the device for when English is chosen again.
  var ES = window.CG_LANG === "es" && !!window.PALABRAS_SETS;
  function L(en, es) { return ES ? es : en; }
  var $ = function (id) { return document.getElementById(id); };
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[r(0, a.length - 1)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = r(0, i); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(text, cls) { var b = el("button", cls, text); b.type = "button"; return b; }
  var canSpeak = typeof window.speechSynthesis !== "undefined" && typeof window.SpeechSynthesisUtterance !== "undefined";
  function talk(t) { if (!canSpeak) return; try { window.speechSynthesis.cancel(); var u = new window.SpeechSynthesisUtterance(t); u.rate = 0.85; u.lang = ES ? "es-MX" : "en-US"; window.speechSynthesis.speak(u); } catch (e) { /* no voice: the word is shown */ } }

  // ---------- Questions the practice door makes from the games' data ----------
  var HS = (ES ? window.PALABRAS_SETS : window.HEART_SETS) || [];
  function heartItem(level) {
    var set = HS[Math.min(level, HS.length) - 1], w = pick(set)[0];
    var near = [];
    [level - 1, level + 1, level - 2].forEach(function (k) { if (HS[k - 1]) HS[k - 1].forEach(function (x) { near.push(x[0]); }); });
    var others = shuffle(set.map(function (x) { return x[0]; }).concat(near).filter(function (x) { return x !== w; }));
    var opts = [w], seen = {}; seen[w] = 1;
    others.forEach(function (x) { if (opts.length < 4 && !seen[x]) { seen[x] = 1; opts.push(x); } });
    return { type: "mc", prompt: canSpeak ? L("Find the word you hear.", "Busca la palabra que oyes.") : L("Find the word: ", "Busca la palabra: ") + w, say: w, options: shuffle(opts), answer: w,
      why: L("This word is “" + w + "”. Say it, spell it, say it again.", "Esta palabra es “" + w + "”. Dila, deletréala y dila otra vez.") };
  }
  var C = window.__coins || null, EN_NAMES = { 25: "quarter", 10: "dime", 5: "nickel", 1: "penny" };
  // Spanish names as US bilingual math programs teach them: by value
  var NAMES = ES ? { 25: "moneda de 25 centavos", 10: "moneda de 10 centavos", 5: "moneda de 5 centavos", 1: "moneda de 1 centavo" } : EN_NAMES;
  var ITEM_ES = { "pencil": "Un lápiz", "eraser": "Un borrador", "sticker": "Una calcomanía", "crayon": "Un crayón", "ruler": "Una regla",
    "glue stick": "Una barra de pegamento", "notebook": "Un cuaderno", "bookmark": "Un separador de libros", "bouncy ball": "Una pelota saltarina" };
  function coinsHtml(vs, scale) { return vs.map(function (v) { return window.coinSVG ? window.coinSVG(v, scale || 3) : v + "¢"; }).join(" "); }
  function setText(vs) {
    var n = {}; vs.forEach(function (v) { n[v] = (n[v] || 0) + 1; });
    return [25, 10, 5, 1].filter(function (v) { return n[v]; }).map(function (v) { var k = n[v];
      return ES ? k + (k === 1 ? " moneda de " : " monedas de ") + v + "¢" : k + " " + (k === 1 ? NAMES[v] : (v === 1 ? "pennies" : NAMES[v] + "s")); }).join(", ");
  }
  function payItem(target, what) {
    var right = C.greedy(target), alts = [];
    var swaps = [function (s) { var i = s.indexOf(10); if (i < 0) return null; s = s.slice(); s.splice(i, 1, 5); return s; },
      function (s) { return s.concat([1]); }, function (s) { var i = s.indexOf(1); if (i < 0) return null; s = s.slice(); s.splice(i, 1); return s; },
      function (s) { var i = s.indexOf(25); if (i < 0) return null; s = s.slice(); s.splice(i, 1, 10, 10); return s; },
      function (s) { return s.concat([5]); }, function (s) { var i = s.indexOf(5); if (i < 0) return null; s = s.slice(); s.splice(i, 1, 10); return s; }];
    shuffle(swaps).forEach(function (f) { var s = f(right); if (s && s.length && C.total(s) !== target && alts.length < 3) { var t = setText(s); if (alts.indexOf(t) < 0 && t !== setText(right)) alts.push(t); } });
    return { type: "mc", prompt: (what + L(" Which coins make exactly " + target + "¢?", " ¿Qué monedas suman exactamente " + target + "¢?")).trim(), options: shuffle([setText(right)].concat(alts)), answer: setText(right),
      why: setText(right) + L(" make " + target + "¢. Count the biggest coins first.", " suman " + target + "¢. Cuenta primero las monedas más grandes.") };
  }
  function coinItem(level) {
    if (!C) return null;
    var vals = [25, 10, 5, 1], v = pick(vals);
    if (level === 1) {
      var svg = window.coinSVG ? window.coinSVG(v, 4.4).replace(">" + EN_NAMES[v] + "</text>", ">?</text>") : v + "¢";
      return { type: "mc", prompt: L("What is this coin called?", "¿Qué moneda es esta?"), html: svg, options: shuffle(vals.map(function (x) { return NAMES[x]; })), answer: NAMES[v],
        why: L("A " + NAMES[v] + " is worth " + v + "¢.", "Una " + NAMES[v] + " vale " + v + "¢.") };
    }
    // Spanish names say the value, so step 2 asks what a coin is worth in pennies instead
    if (level === 2 && ES) { var w = pick([5, 10, 25]); return { type: "mc", prompt: "Una moneda de " + w + " centavos vale lo mismo que ¿cuántas monedas de 1 centavo?", html: coinsHtml([w], 3),
      options: shuffle(["1", "5", "10", "25"]), answer: String(w), why: "Vale " + w + "¢, igual que " + w + " monedas de 1 centavo." }; }
    if (level === 2) return { type: "mc", prompt: "Which coin is worth " + v + "¢?", html: coinsHtml(shuffle(vals), 3), options: shuffle(vals.map(function (x) { return NAMES[x]; })), answer: NAMES[v], why: "A " + NAMES[v] + " is worth " + v + "¢." };
    if (level === 3 || level === 4) {
      var vs = C.makeCount(level === 3), t = C.total(vs);
      return { type: "mc", prompt: L("How much money is here?", "¿Cuánto dinero hay aquí?"), html: coinsHtml(vs, 3), options: C.countChoices(vs).map(function (x) { return x + "¢"; }), answer: t + "¢",
        why: (level === 3 ? L("Start with the biggest coins: ", "Empieza con las monedas más grandes: ") : L("Sort them biggest first: ", "Ordénalas de la más grande a la más chica: ")) + vs.slice().sort(function (a, b) { return b - a; }).join(" + ") + " = " + t + "¢." };
    }
    if (level === 5) return payItem(C.makeTarget(), "");
    var it = pick(C.ITEMS); return payItem(it.price, ES ? (ITEM_ES[it.name] || "Una cosa") + " cuesta " + it.price + "¢." : "A " + it.name + " costs " + it.price + "¢.");
  }
  function climbItem(G) { return function (level) { var it = G.gen(level); if (it && it.type === "num" && typeof it.answer === "number") it.numeric = true; return it; }; }

  // Youngest first. A skill whose game did not load is left out.
  var SKILLS = (ES ? [
    { id: "palabras", name: "Palabras frecuentes", who: "Kínder a 2.º grado", top: HS.length, gen: heartItem, ok: HS.length > 0 },
    { id: "coins", name: "Monedas", who: "Kínder a 2.º grado", top: 6, gen: coinItem, ok: !!C }
  ] : [
    { id: "hearts", name: "Heart words", who: "Kindergarten to grade 2", top: HS.length, gen: heartItem, ok: HS.length > 0 },
    { id: "coins", name: "Coins", who: "Kindergarten to grade 2", top: 6, gen: coinItem, ok: !!C },
    { id: "reading", name: "Reading", who: "Grades 2 to 5", top: window.ClimbReading ? window.ClimbReading.levels : 0, gen: window.ClimbReading ? climbItem(window.ClimbReading) : null, ok: !!window.ClimbReading },
    { id: "math", name: "Math", who: "Grades 3 to 5", top: window.Climb ? window.Climb.levels : 0, gen: window.Climb ? climbItem(window.Climb) : null, ok: !!window.Climb }
  ]).filter(function (s) { return s.ok; });
  var BY = {}; SKILLS.forEach(function (s) { BY[s.id] = s; });

  // ---------- Progress on this device ----------
  function blank() { var st = { rung: {}, best: {}, on: {}, speed: "forward", faster: false }; SKILLS.forEach(function (s) { st.rung[s.id] = 1; st.best[s.id] = 1; st.on[s.id] = s.id === "hearts" || s.id === "palabras" || s.id === "coins"; }); return st; }
  function load() {
    var st = blank();
    try { var raw = JSON.parse(window.localStorage.getItem(KEY) || "null"); if (raw && raw.rung) { ["rung", "best", "on"].forEach(function (k) { SKILLS.forEach(function (s) { if (raw[k] && raw[k][s.id] != null) st[k][s.id] = raw[k][s.id]; }); }); st.faster = !!raw.faster; st.speed = raw.speed === "faster" && st.faster ? "faster" : "forward"; } } catch (e) { /* private mode: progress lasts this visit */ }
    SKILLS.forEach(function (s) { st.rung[s.id] = Math.max(1, Math.min(s.top, Number(st.rung[s.id]) || 1)); st.best[s.id] = Math.max(st.rung[s.id], Math.min(s.top, Number(st.best[s.id]) || 1)); });
    return st;
  }
  var st = load();
  // keeps the ladders of skills this page is not showing (English-only skills while in Spanish, and the other way round)
  function save() {
    try {
      var raw = JSON.parse(window.localStorage.getItem(KEY) || "null") || {};
      ["rung", "best", "on"].forEach(function (k) { raw[k] = raw[k] || {}; SKILLS.forEach(function (s) { raw[k][s.id] = st[k][s.id]; }); });
      raw.faster = st.faster; raw.speed = st.speed;
      window.localStorage.setItem(KEY, JSON.stringify(raw));
    } catch (e) { /* not stored */ }
  }

  // ---------- The glance: every skill's ladder at once ----------
  var startRung = {};
  function glance(box, withToggles) {
    box.textContent = "";
    SKILLS.forEach(function (s) {
      var row = el("div", "skill" + (st.on[s.id] ? " on" : ""));
      var head = el("div", "skill-head");
      if (withToggles) {
        var t = btn(st.on[s.id] ? L("In the mix", "En la mezcla") : L("Add", "Agregar"), "mix"); t.setAttribute("aria-pressed", st.on[s.id] ? "true" : "false");
        t.setAttribute("aria-label", s.name + ": " + (st.on[s.id] ? L("in the mix, tap to leave out", "en la mezcla, toca para quitar") : L("left out, tap to add", "fuera, toca para agregar")));
        t.addEventListener("click", function () { st.on[s.id] = !st.on[s.id]; if (!SKILLS.some(function (x) { return st.on[x.id]; })) st.on[s.id] = true; save(); glance(box, true); box.querySelectorAll("button.mix")[SKILLS.indexOf(s)].focus(); });
        head.appendChild(t);
      }
      var name = el("div", "skill-name"); name.appendChild(el("b", "", s.name)); name.appendChild(el("small", "", s.who)); head.appendChild(name);
      head.appendChild(el("span", "skill-step", L("Step ", "Paso ") + st.rung[s.id] + L(" of ", " de ") + s.top));
      row.appendChild(head);
      var bar = el("div", "bar"); bar.setAttribute("role", "img");
      var grew = startRung[s.id] && st.rung[s.id] > startRung[s.id] ? L(", up from step ", ", antes en el paso ") + startRung[s.id] : "";
      bar.setAttribute("aria-label", s.name + L(": step ", ": paso ") + st.rung[s.id] + L(" of ", " de ") + s.top + grew);
      for (var i = 1; i <= s.top; i++) bar.appendChild(el("span", i <= st.rung[s.id] ? (startRung[s.id] && i > startRung[s.id] ? "new" : "lit") : ""));
      row.appendChild(bar); box.appendChild(row);
    });
    if (ES && withToggles) box.appendChild(el("p", "note", "Lectura y matemáticas: por ahora solo en inglés."));
  }

  // ---------- Playing ----------
  var queue = [], qn = 0, turn = 0, cur = null, skill = null, sel = [], placed = [], answered = false, retry = false;
  var KIND = ES ? { mc: "Escoge una respuesta." }
    : { mc: "Choose one answer.", multi: "Choose all that apply.", order: "Tap each one in order. Tap a placed one to take it back.", num: "Type your answer.", tap: "Tap a sentence in the passage." };
  function show(id) { ["home", "play", "done"].forEach(function (s) { $(s).hidden = s !== id; }); if (canSpeak) window.speechSynthesis.cancel(); }
  function mix() { return SKILLS.filter(function (s) { return st.on[s.id]; }); }
  function nextQuestion() {
    for (var i = 0; i < queue.length; i++) if (queue[i].due <= qn) { var q = queue.splice(i, 1)[0]; retry = true; skill = BY[q.skill]; return reshuffle(q.item); }
    retry = false; var m = mix(); skill = m[turn % m.length]; turn++;
    for (var tries = 0; tries < 5; tries++) { var it = skill.gen(st.rung[skill.id]); if (it) return it; }
    return heartItem(1);
  }
  function reshuffle(it) { if (it.type !== "num" && it.type !== "tap" && it.type !== "order") it.options = shuffle(it.options); if (it.type === "order") it.options = shuffle(it.answer); return it; }
  function textBlock(title, lines, poem) {
    var box = el("div", "text"); box.appendChild(el("h3", "", title));
    if (poem) lines.forEach(function (l) { box.appendChild(el("p", "line", l)); }); else box.appendChild(el("p", "", lines.join(" ")));
    return box;
  }
  function drawPassage() {
    var pa = $("passage"); pa.textContent = ""; pa.hidden = !cur.passage && !cur.sent && !cur.html;
    if (cur.html) { var pic = el("div", "pic"); pic.innerHTML = cur.html; pa.appendChild(pic); return; }   // our own SVG strings, never outside text
    if (cur.sent) { pa.appendChild(el("p", "sent", cur.sent)); return; }
    if (!cur.passage) return;
    var p = cur.passage;
    if (cur.type === "tap") {
      var box = el("div", "text tapbox"); box.appendChild(el("h3", "", p.ti));
      var g = el("div", "sents"); g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", "Sentences in the passage");
      p.p.forEach(function (s) { var b = btn(s, "sentence"); b.dataset.v = s; b.setAttribute("aria-pressed", "false");
        b.addEventListener("click", function () { if (answered) return; sel = [s]; Array.prototype.forEach.call(g.children, function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); }); });
        g.appendChild(b); });
      box.appendChild(g); pa.appendChild(box); return;
    }
    pa.appendChild(textBlock(p.ti, p.p, !!p.poem));
    if (p.p2) pa.appendChild(textBlock(p.ti2, p.p2, false));
  }
  function render() {
    cur = nextQuestion(); sel = []; placed = []; answered = false;
    $("where").textContent = L("Question ", "Pregunta ") + (qn + 1) + L(" of ", " de ") + ROUND + " · " + skill.name + L(" · Step ", " · Paso ") + st.rung[skill.id] + (retry ? L(" · Once more", " · Otra vez") : "");
    drawPassage();
    $("prompt").textContent = cur.prompt; $("kind").textContent = KIND[cur.type] || "";
    $("say").textContent = ""; $("say").className = "say"; $("submit").hidden = false; $("next").hidden = true;
    $("hear").hidden = !(canSpeak && cur.say);
    var area = $("area"); area.textContent = "";
    if (cur.type === "num") {
      var row = el("div", "num-row"), inp = el("input", "num"); inp.id = "ans"; inp.setAttribute("inputmode", "decimal"); inp.setAttribute("autocomplete", "off"); inp.setAttribute("aria-label", "Your answer");
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (!answered) check(); else $("next").click(); } });
      row.appendChild(inp); area.appendChild(row);
    } else if (cur.type === "order") {
      var slots = el("ol", "slots"); slots.id = "slots"; slots.setAttribute("aria-label", "Your order, " + cur.labels[0] + " first"); area.appendChild(slots);
      var pool = el("div", "opts wide"); pool.id = "pool"; area.appendChild(pool); drawOrder();
    } else if (cur.type !== "tap") {
      var g = el("div", "opts" + (cur.options.some(function (o) { return String(o).length > 22; }) ? " wide" : "")); g.setAttribute("role", cur.type === "mc" ? "radiogroup" : "group"); g.setAttribute("aria-label", "Answers");
      cur.options.forEach(function (o) {
        var b = btn(o, "opt"); b.dataset.v = o; b.setAttribute(cur.type === "mc" ? "aria-pressed" : "aria-checked", "false"); if (cur.type === "multi") b.setAttribute("role", "checkbox");
        b.addEventListener("click", function () { if (answered) return; var i = sel.indexOf(o);
          if (cur.type === "mc") sel = [o]; else if (i < 0) sel.push(o); else sel.splice(i, 1);
          Array.prototype.forEach.call(g.children, function (c) { c.setAttribute(cur.type === "mc" ? "aria-pressed" : "aria-checked", sel.indexOf(c.dataset.v) >= 0 ? "true" : "false"); }); });
        g.appendChild(b); });
      area.appendChild(g);
    }
    if (cur.say) talk(cur.say);
    $("prompt").focus();
  }
  function drawOrder() {
    var slots = $("slots"), pool = $("pool"); slots.textContent = ""; pool.textContent = "";
    slots.appendChild(el("li", "lab", cur.labels[0] + " →"));
    for (var i = 0; i < cur.options.length; i++) {
      var li = document.createElement("li");
      if (placed[i] !== undefined) { li.className = "filled"; var b = btn(placed[i], "opt"); b.setAttribute("aria-label", "Place " + (i + 1) + ": " + placed[i] + ". Tap to take back"); (function (k) { b.addEventListener("click", function () { if (answered) return; placed.splice(k, 1); drawOrder(); }); })(i); b.disabled = answered; li.appendChild(b); }
      else li.textContent = String(i + 1);
      slots.appendChild(li);
    }
    slots.appendChild(el("li", "lab", "→ " + cur.labels[1]));
    cur.options.forEach(function (o) { if (placed.indexOf(o) >= 0) return; var b = btn(o, "opt"); b.disabled = answered;
      b.addEventListener("click", function () { if (answered) return; placed.push(o); drawOrder(); var p = $("pool").querySelector("button"); (p || $("submit")).focus(); }); pool.appendChild(b); });
  }
  function grade() {
    if (cur.type === "num") { var v = $("ans").value.trim().replace(/,/g, "").replace(/^\$/, ""); if (v === "" || isNaN(Number(v))) return null; return Math.abs(Number(v) - cur.answer) < 1e-9; }
    if (cur.type === "order") { if (placed.length < cur.options.length) return null; return placed.join("|") === cur.answer.join("|"); }
    if (!sel.length) return null;
    if (cur.type === "mc" || cur.type === "tap") return sel[0] === cur.answer;
    return sel.length === cur.answer.length && sel.every(function (s) { return cur.answer.indexOf(s) >= 0; });
  }
  function answerText() { if (cur.type === "multi" || cur.type === "order") return cur.answer.join(", "); if (cur.type === "tap") return "“" + cur.answer + "”"; return typeof cur.answer === "number" ? cur.answer.toLocaleString("en-US") : String(cur.answer); }
  function check() {
    var ok = grade(), say = $("say");
    if (ok === null) { say.className = "say"; say.textContent = cur.type === "num" ? "Type a number first." : cur.type === "order" ? "Place all of them first." : cur.type === "tap" ? "Tap a sentence first." : L("Choose an answer first.", "Primero escoge una respuesta."); return; }
    answered = true;
    var id = skill.id, up = st.speed === "faster" ? 2 : 1;
    if (ok && retry) { say.className = "say yay"; say.textContent = L("Yes! You got it this time.", "¡Sí! Esta vez te salió."); }
    else if (ok) { st.rung[id] = Math.min(skill.top, st.rung[id] + up); say.className = "say yay"; say.textContent = up === 2 ? L("Yes! Up two steps.", "¡Sí! Subes dos escalones.") : L("Yes! Up one step.", "¡Sí! Subes un escalón."); }
    else {
      if (!retry) st.rung[id] = Math.max(1, st.rung[id] - 1);
      var a = answerText(); say.className = "say calm"; say.textContent = L("The answer is ", "La respuesta es ") + a + (/[.?!”]$/.test(a) ? " " : ". ") + cur.why;
      queue.push({ item: cur, skill: id, due: qn + 1 + BACK_AFTER });
    }
    st.best[id] = Math.max(st.best[id], st.rung[id]); save();
    document.querySelectorAll("#area button, #passage button").forEach(function (b) { b.disabled = true; if (cur.type !== "order" && (b.dataset.v === String(cur.answer) || (cur.type === "multi" && cur.answer.indexOf(b.dataset.v) >= 0))) b.classList.add("right"); });
    if ($("ans")) $("ans").readOnly = true;
    qn++;
    $("submit").hidden = true; $("next").hidden = false; $("next").textContent = qn >= ROUND ? L("See your ladders", "Ver tus escaleras") : L("Next", "Siguiente"); $("next").focus();
  }
  function finish() { show("done"); glance($("done-glance"), false); $("done-h").focus(); }
  function begin() { startRung = {}; SKILLS.forEach(function (s) { startRung[s.id] = st.rung[s.id]; }); queue = []; qn = 0; turn = 0; show("play"); render(); }

  // ---------- Speed and the grown-up check ----------
  var WORDS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  var gateN = 0;
  var UNO = ["", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve"], VEINTI = ["", "veintiuno", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve"];
  var DECENAS = ["", "", "veinte", "treinta", "cuarenta", "cincuenta", "sesenta", "setenta", "ochenta", "noventa"];
  function gateWords(n) { var t = Math.floor(n / 10), o = n % 10; return ES ? (t === 2 ? VEINTI[o] : DECENAS[t] + " y " + UNO[o]) : TENS[t] + "-" + WORDS[o]; }
  function speedButtons() {
    ["forward", "faster"].forEach(function (k) { var b = $("speed-" + k); b.setAttribute("aria-pressed", st.speed === k ? "true" : "false"); });
    $("speed-faster").disabled = !st.faster;
    $("faster-note").textContent = st.faster ? L("Faster: two steps up for each right answer. A miss is still one step down.", "Más rápido: dos escalones por cada respuesta correcta. Un error sigue bajando un escalón.")
      : L("Faster is off. A teacher can turn it on under “For teachers”.", "Más rápido está apagado. Un maestro puede encenderlo en “Para maestros”.");
    $("gate-open").hidden = st.faster; $("gate-close").hidden = !st.faster;
  }
  function home() { show("home"); glance($("glance"), true); speedButtons(); }

  document.addEventListener("DOMContentLoaded", function () {
    if (!SKILLS.length) { $("home").textContent = L("The practice questions did not load. Reload the page with a signal.", "Las preguntas no cargaron. Vuelve a cargar la página con señal."); return; }
    $("speed-forward").addEventListener("click", function () { st.speed = "forward"; save(); speedButtons(); });
    $("speed-faster").addEventListener("click", function () { if (!st.faster) return; st.speed = "faster"; save(); speedButtons(); });
    $("go").addEventListener("click", begin); $("again").addEventListener("click", begin);
    $("home2").addEventListener("click", home);
    $("submit").addEventListener("click", check);
    $("next").addEventListener("click", function () { if (qn >= ROUND) finish(); else render(); });
    $("hear").addEventListener("click", function () { if (cur && cur.say) talk(cur.say); });
    $("gate-open").addEventListener("click", function () { gateN = r(21, 99); while (gateN % 10 === 0) gateN = r(21, 99); $("gate-q").textContent = L("Type this number in digits: ", "Escribe este número con cifras: ") + gateWords(gateN) + "."; $("gate").hidden = false; $("gate-in").value = ""; $("gate-in").focus(); });
    $("gate-ok").addEventListener("click", function () { if (Number($("gate-in").value.trim()) === gateN) { st.faster = true; save(); $("gate").hidden = true; speedButtons(); $("gate-close").focus(); } else $("gate-q").textContent += L(" Not quite: try again.", " No es ese: inténtalo otra vez."); });
    $("gate-close").addEventListener("click", function () { st.faster = false; st.speed = "forward"; save(); speedButtons(); });
    $("reset").addEventListener("click", function () { st = blank(); save(); home(); });
    home();
  });
  window.PrimerPractice = { skills: SKILLS, state: function () { return st; }, item: function (id, level) { return BY[id].gen(level); },
    current: function () { return { item: cur, skill: skill && skill.id, qn: qn, retry: retry, queue: queue.length }; } };   // for tests
})();
