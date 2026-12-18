// Primer: a little picture encyclopedia. Pages come from topics.js, pictures from art.js.
// Everything is a real <button> or link, so it works by touch, mouse, keyboard (Tab, Enter, Space, arrow keys),
// switch access, VoiceOver and TalkBack. Nothing is stored or sent. The voice speaks only after a tap.
(function () {
  "use strict";
  // The page language comes from lang.js. A language shows its own pages when topics.<lang>.js loaded
  // (window.PRIMER_I18N[lang]); otherwise everything stays English. See I18N.md.
  const LANG = window.CG_LANG || "en";
  const TR = LANG !== "en" && window.PRIMER_I18N ? window.PRIMER_I18N[LANG] || null : null;
  const ES = LANG === "es" && !!TR;
  const L = (en, es) => (ES ? es : en);   // UI words: English and Spanish for now (I18N.md, phase 1: one message table per language)
  const T = TR || window.PRIMER, ART0 = window.ART;
  // words drawn inside a picture
  const ART_ES = { trex: [">about 40 feet<", ">unos 12 metros<"] };
  const ART = Object.assign({}, ART0);
  if (ES) Object.keys(ART_ES).forEach((k) => { if (ART[k]) ART[k] = ART[k].replace(ART_ES[k][0], ART_ES[k][1]); });
  const $ = (id) => document.getElementById(id);
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let voiceOn = false, topic = null, pageNo = 0;

  function h(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function btn(cls, label, onClick) {
    const b = h("button", cls); b.type = "button";
    if (label != null) b.textContent = label;
    if (onClick) b.addEventListener("click", onClick);
    return b;
  }
  function pic(name) { const s = h("span", "pic"); s.innerHTML = ART[name] || ""; return s; }

  // ---------- voice ----------
  // Every line Primer says was recorded ahead of time (voice/, Kokoro af_heart; voice/es/, Kokoro ef_dora;
  // tools/record_primer_voice.py [es]).
  // A line with no clip, or a clip that won't play, is read by the device's own voice instead. Nothing leaves the device.
  const V = window.PVOICE, CLIPS = {};
  const DIR = TR ? "voice/" + LANG + "/" : "voice/";
  String((TR ? (window.PCLIPS_I18N || {})[LANG] : window.PCLIPS) || "").split(" ").forEach((k) => { if (k) CLIPS[k] = true; });
  const au = new Audio();
  au.preload = "auto";
  let queue = [], token = 0;
  function nextClip(my) {
    if (my !== token) return;
    const k = queue.shift();
    if (!k) return;
    au.src = DIR + k + ".m4a";
    const p = au.play();
    if (p && p.catch) p.catch(() => failOver(my));
  }
  au.addEventListener("ended", () => { const my = token; setTimeout(() => nextClip(my), 120); });
  au.addEventListener("error", () => failOver(token));
  let lastText = "";
  // a clip would not play (not downloaded yet and no signal, or the browser refused): read the whole line instead, once
  function failOver(my) {
    if (my !== token) return;
    const t = ++token; queue = [];
    fallback(lastText, t);
  }

  let voice = null;
  function pickVoice() {
    if (!window.speechSynthesis) return;
    const lang = TR ? LANG : "en", want = TR && window.CG_LANG_INFO ? window.CG_LANG_INFO.device || LANG : "en-US";
    const vs = (speechSynthesis.getVoices() || []).filter((v) => String(v.lang).toLowerCase().replace("_", "-").indexOf(lang) === 0);
    // best first: a downloaded Premium or Enhanced voice, then the language's own region (languages.js "device";
    // Spanish also takes US Spanish), then any voice for the language on the device
    const score = (v) => (/premium/i.test(v.name + v.voiceURI) ? 4 : /enhanced/i.test(v.name + v.voiceURI) ? 3 : 0) +
      (String(v.lang).replace("_", "-").toLowerCase() === want.toLowerCase() || (ES && /^es[-_]US/i.test(v.lang)) ? 2 : 0) + (v.localService ? 1 : 0);
    voice = vs.sort((a, b) => score(b) - score(a))[0] || null;
  }
  if (window.speechSynthesis) { pickVoice(); try { speechSynthesis.onvoiceschanged = pickVoice; } catch (e) { /* old browsers */ } }
  function fallback(text, my) {
    if (my !== token || !text || !window.speechSynthesis) return;
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 0.9; u.pitch = 1.05; u.lang = TR && window.CG_LANG_INFO ? window.CG_LANG_INFO.device || LANG : "en-US";
      if (voice) u.voice = voice;
      speechSynthesis.speak(u);
    } catch (e) { /* no voice on this device: the words are on screen */ }
  }
  function hush() {
    token++; queue = [];
    try { au.pause(); } catch (e) { /* nothing playing */ }
    if (window.speechSynthesis) speechSynthesis.cancel();
  }
  // force: the person tapped something that asks to be read (Read to me, a fact, the talk strip, an animal sound)
  function speak(text, force) {
    if (!text || (!force && !voiceOn)) return;
    hush();
    lastText = V.norm(text);
    const keys = V.split(text).map(V.key);
    if (keys.length && keys.every((k) => CLIPS[k])) { queue = keys; nextClip(token); }
    else fallback(lastText, token);
  }
  // keep every clip for use with no signal: the offline helper fetches them in the background, one at a time
  if (navigator.serviceWorker && navigator.serviceWorker.ready) {
    navigator.serviceWorker.ready.then((reg) => {
      if (reg.active) reg.active.postMessage({ voiceClips: Object.keys(CLIPS).map((k) => DIR + k + ".m4a") });
    }).catch(() => { /* offline mode is a bonus */ });
  }
  function tell(text, force) { $("say").textContent = text; speak(text, force); }

  $("voice").insertBefore(pic("t_speak"), $("voice").firstChild);
  $("voice").addEventListener("click", () => {
    voiceOn = !voiceOn;
    $("voice").setAttribute("aria-pressed", String(voiceOn));
    $("voice").lastChild.textContent = voiceOn ? L("Voice: on", "Voz: encendida") : L("Voice: off", "Voz: apagada");
    if (voiceOn) speak(L("Voice on. I will read to you.", "Voz encendida. Yo te leo."), true); else hush();
  });

  // ---------- talk strip: a few words a student can tap to say something about the page ----------
  const TALK = ES ? [["like", "Me gusta", "¡Me gusta!"], ["more", "Más", "Más, por favor."], ["stop", "Alto", "Alto, por favor."],
    ["help", "Ayuda", "Necesito ayuda."], ["yes", "Sí", "Sí."], ["no", "No", "No."]]
    : [["like", "I like it", "I like it!"], ["more", "More", "More, please."], ["stop", "Stop", "Stop, please."],
      ["help", "Help", "I need help."], ["yes", "Yes", "Yes."], ["no", "No", "No."]];
  const talk = $("talk");
  TALK.forEach((t) => {
    const b = btn("word w-" + t[0]);
    b.appendChild(pic("t_" + t[0])); b.appendChild(h("span", "wl", t[1]));
    b.addEventListener("click", () => { $("said").textContent = t[2]; speak(t[2], true); });
    talk.appendChild(b);
  });

  // ---------- home ----------
  const grid = $("topics");
  T.forEach((t) => {
    const a = h("a", "topic"); a.href = "#" + t.id;
    a.style.borderColor = t.color;
    a.appendChild(pic(t.cover));
    const n = h("span", "tname", t.name); n.style.background = t.color; a.appendChild(n);
    grid.appendChild(a);
  });

  // ---------- routing: #space, #space/3, #space/done ----------
  function route() {
    const m = (location.hash || "").replace(/^#/, "").split("/");
    const t = T.filter((x) => x.id === m[0])[0];
    hush();
    if (!t) { show("home"); document.title = "Primer"; return; }
    topic = t;
    if (m[1] === "done") { finish(); return; }
    const n = Math.max(1, Math.min(t.pages.length, parseInt(m[1], 10) || 1));
    page(n - 1);
  }
  function show(which) {
    ["home", "page", "done"].forEach((id) => { $(id).hidden = id !== which; });
    $("talkbar").hidden = which === "home";
    $("said").textContent = "";
    window.scrollTo(0, 0);
  }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }

  // ---------- one page ----------
  function page(i) {
    pageNo = i;
    const p = topic.pages[i];
    show("page");
    document.title = p.title + " · " + topic.name + " · Primer";
    document.body.style.setProperty("--topic", topic.color);
    $("crumb").textContent = topic.name;
    $("crumb").href = "#" + topic.id;
    const dots = $("dots"); dots.textContent = "";
    topic.pages.forEach((q, k) => {
      const d = h("a", "dot" + (k === i ? " now" : ""));
      d.href = "#" + topic.id + "/" + (k + 1);
      d.setAttribute("aria-label", L("Page ", "Página ") + (k + 1) + ": " + q.title);
      if (k === i) d.setAttribute("aria-current", "page");
      dots.appendChild(d);
    });
    $("ptitle").textContent = p.title;
    const facts = $("facts"); facts.textContent = "";
    p.facts.forEach((f) => {
      const b = btn("fact", null, () => speak(f, true));
      b.appendChild(pic("t_speak")); b.appendChild(h("span", null, f));
      b.setAttribute("aria-label", f + L(" (tap to hear it)", " (toca para oírlo)"));
      facts.appendChild(b);
    });
    $("prompt").textContent = p.do.prompt;
    $("say").textContent = "";
    const link = $("golink");
    link.hidden = !p.link;
    if (p.link) { link.href = p.link.href; link.textContent = p.link.label + " →"; }
    $("prev").hidden = i === 0;
    $("next").textContent = i === topic.pages.length - 1 ? L("Finish", "Terminar") : L("Next page", "Página siguiente");
    const stage = $("stage"), ctl = $("ctl");
    stage.textContent = ""; ctl.textContent = "";
    stage.className = "stage do-" + p.do.type; stage.removeAttribute("data-step"); stage.removeAttribute("data-w");
    (DO[p.do.type])(p, stage, ctl);
    $("ptitle").focus();
    if (voiceOn) speak(p.title + ". " + p.facts.join(" ") + " " + p.do.prompt);
  }
  $("readall").addEventListener("click", () => {
    const p = topic.pages[pageNo];
    speak(p.title + ". " + p.facts.join(" ") + " " + p.do.prompt, true);
  });
  $("prev").addEventListener("click", () => go("#" + topic.id + "/" + pageNo));
  $("next").addEventListener("click", () => go(pageNo === topic.pages.length - 1 ? "#" + topic.id + "/done" : "#" + topic.id + "/" + (pageNo + 2)));
  document.addEventListener("keydown", (e) => {
    if ($("page").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" && pageNo < topic.pages.length - 1) go("#" + topic.id + "/" + (pageNo + 2));
    if (e.key === "ArrowLeft" && pageNo > 0) go("#" + topic.id + "/" + pageNo);
  });

  function finish() {
    show("done");
    document.title = topic.name + " · Primer";
    document.body.style.setProperty("--topic", topic.color);
    $("donetitle").textContent = topic.done || "You read all about " + topic.name.replace(/^My /, "your ") + "!";
    $("donepic").innerHTML = ART[topic.cover];
    $("again").href = "#" + topic.id + "/1";
    const more = $("more"); more.textContent = "";
    topic.more.forEach((m) => { const a = h("a", "golink", m.label + " →"); a.href = m.href; more.appendChild(a); });
    const nxt = T[(T.indexOf(topic) + 1) % T.length];
    $("nexttopic").href = "#" + nxt.id;
    $("nexttopic").textContent = L("Next: ", "Sigue: ") + nxt.name;
    $("donetitle").focus();
    speak($("donetitle").textContent);
  }

  // ---------- small helpers for the interactions ----------
  function wobble(el) {
    if (reduce) return;
    el.classList.remove("wobble"); void el.offsetWidth; el.classList.add("wobble");
  }
  function shuffle(a, avoidSame) {
    const b = a.slice();
    for (let tries = 0; tries < 8; tries++) {
      for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = b[i]; b[i] = b[j]; b[j] = t; }
      if (!avoidSame || b.some((x, k) => x !== a[k])) break;
    }
    return b;
  }
  function picBtn(cls, art, label, swatch) {
    const b = btn("pick " + (cls || ""));
    if (swatch) { const s = h("span", "swatch"); s.style.background = swatch; b.appendChild(s); } else b.appendChild(pic(art));
    b.appendChild(h("span", "wl", label));
    return b;
  }
  function svgOf(stage) { return stage.querySelector("svg"); }

  // ---------- the interactions ----------
  const DO = {};

  // tap the picture to go through its steps
  DO.tap = (p, stage, ctl) => {
    const d = p.do, n = d.steps.length;
    const b = btn("stagebtn"); b.innerHTML = ART[p.art]; b.setAttribute("aria-label", d.prompt);
    stage.appendChild(b);
    stage.setAttribute("data-step", "0");
    let k = 0;
    b.addEventListener("click", () => {
      k = k >= n ? (d.loop ? 1 : 0) : k + 1;
      stage.removeAttribute("data-step"); void stage.offsetWidth;   // so the same step's animation plays again
      stage.setAttribute("data-step", String(k));
      const num = stage.querySelector(".countnum");
      if (num) num.textContent = k >= 1 && k <= 3 ? d.steps[k - 1] : "";
      if (d.hook && HOOK[d.hook]) HOOK[d.hook](stage, k);
      if (p.art === "brain") HOOK.brain(stage, k);
      if (k === 0) { $("say").textContent = ""; speak(d.prompt); } else tell(d.steps[k - 1]);
    });
  };

  // tap each part to count it
  DO.count = (p, stage, ctl) => {
    const d = p.do;
    stage.innerHTML = ART[p.art];
    const s = svgOf(stage), all = Array.prototype.slice.call(s.querySelectorAll(".ct"));
    let c = 0;
    const one = (el) => {
      if (!el || el.classList.contains("on")) return;
      el.classList.add("on"); c++;
      if (!d.plain) {
        let x, y;
        if (el.getTotalLength) { const q = el.getPointAtLength(el.getTotalLength()); x = q.x; y = q.y; }
        else { const bb = el.getBBox(); x = bb.x + bb.width / 2; y = bb.y + bb.height / 2; }
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("class", "badge"); g.setAttribute("transform", "translate(" + x + " " + y + ")");
        g.innerHTML = '<circle r="16"/><text y="7" text-anchor="middle">' + c + "</text>";
        el.parentNode.appendChild(g);
      }
      if (c === all.length) { tell(d.done); more.hidden = true; }
      else if (d.plain) $("say").textContent = "";
      else tell(String(c));
    };
    s.addEventListener("click", (e) => { const t = e.target.closest ? e.target.closest(".ct") : null; one(t); });
    const more = btn("quiet", d.plain ? L("Turn over a square", "Voltea un cuadro") : L("Count one", "Cuenta uno"), () => one(all.filter((x) => !x.classList.contains("on"))[0]));
    ctl.appendChild(more);
  };

  // pick the right picture (wrong ones just fade)
  DO.choose = (p, stage, ctl) => {
    if (p.art) stage.innerHTML = ART[p.art];
    const row = h("div", "picks");
    shuffle(p.do.options, true).forEach((o) => {
      const b = picBtn("", o.art, o.label);
      b.addEventListener("click", () => {
        if (b.getAttribute("aria-disabled") === "true") return;
        speak(o.label, false);
        if (o.right) {
          b.classList.add("right");
          Array.prototype.forEach.call(row.children, (x) => { if (x !== b) { x.classList.add("faded"); x.setAttribute("aria-disabled", "true"); } });
        } else { b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); }
        tell(o.say);
      });
      row.appendChild(b);
    });
    ctl.appendChild(row);
  };

  // tap in order (smallest to biggest, or top to bottom)
  DO.order = (p, stage, ctl) => {
    const d = p.do;
    if (d.keep) stage.innerHTML = ART[p.art];
    else { stage.classList.add("line"); stage.appendChild(h("p", "linehint", d.first + "  →  " + d.last)); }
    const line = h("div", "slots"); if (!d.keep) stage.appendChild(line);
    const tray = h("div", "picks");
    let placed = 0;
    shuffle(d.items, true).forEach((it) => {
      const b = picBtn("", it.art, it.label, it.swatch);
      b.addEventListener("click", () => {
        if (b.parentNode !== tray) return;
        if (it === d.items[placed]) {
          placed++;
          if (d.keep) { stage.classList.add("p" + placed); b.classList.add("faded"); b.setAttribute("aria-disabled", "true"); }
          else { line.appendChild(b); b.setAttribute("aria-disabled", "true"); }
          stage.classList.add("p" + placed);
          if (placed === d.items.length) tell(d.done); else tell(it.label);
          if (d.keep) b.parentNode.removeChild(b);
        } else { wobble(b); tell(d.notyet || "Not yet. Find the " + d.first + " one that is left."); }
      });
      tray.appendChild(b);
    });
    ctl.appendChild(tray);
  };

  // tap a picture, then tap where it goes
  DO.sort = (p, stage, ctl) => {
    const d = p.do;
    const bins = h("div", "bins n" + d.bins.length), tray = h("div", "picks");
    let sel = null, left = d.items.length;
    const binEls = {};
    d.bins.forEach((bn) => {
      const box = h("div", "bin");
      const b = picBtn("binbtn", bn.art, bn.label);
      b.addEventListener("click", () => {
        if (!sel) { tell(L("First tap a picture below.", "Primero toca un dibujo de abajo.")); return; }
        const it = sel.it;
        if (it.bin === bn.id) {
          sel.b.classList.remove("sel"); sel.b.setAttribute("aria-pressed", "false"); sel.b.setAttribute("aria-disabled", "true");
          sel.b.classList.add("small"); box.querySelector(".got").appendChild(sel.b);
          sel = null; left--;
          tell(left ? it.say : it.say + L(" All done!", " ¡Listo!"));
        } else { wobble(sel.b); tell(L("Hmm, not there. Try another one.", "Mmm, ahí no. Prueba otro.")); }
      });
      box.appendChild(b); box.appendChild(h("div", "got"));
      binEls[bn.id] = box; bins.appendChild(box);
    });
    shuffle(d.items, false).forEach((it) => {
      const b = picBtn("", it.art, it.label);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        if (b.parentNode !== tray) return;
        if (sel) { sel.b.classList.remove("sel"); sel.b.setAttribute("aria-pressed", "false"); }
        sel = { b: b, it: it };
        b.classList.add("sel"); b.setAttribute("aria-pressed", "true");
        tell(it.label + L(". Now tap where it goes.", ". Ahora toca dónde va."));
      });
      tray.appendChild(b);
    });
    stage.classList.add("sortstage");
    stage.appendChild(bins);
    ctl.appendChild(tray);
  };

  // tap a part of the picture, or its name, to learn about it
  DO.explore = (p, stage, ctl) => {
    stage.innerHTML = ART[p.art];
    const s = svgOf(stage), row = h("div", "picks words");
    const lightUp = (part) => {
      stage.classList.add("lit-on");
      Array.prototype.forEach.call(s.querySelectorAll("[data-part]"), (g) => g.classList.toggle("lit", g.getAttribute("data-part") === part.id));
      Array.prototype.forEach.call(row.children, (b) => b.setAttribute("aria-pressed", String(b.dataset.part === part.id)));
      tell(part.say);
    };
    p.do.parts.forEach((part) => {
      const b = btn("pick wordbtn", part.label, () => lightUp(part));
      b.dataset.part = part.id; b.setAttribute("aria-pressed", "false");
      row.appendChild(b);
    });
    s.addEventListener("click", (e) => {
      const g = e.target.closest ? e.target.closest("[data-part]") : null;
      if (g) lightUp(p.do.parts.filter((x) => x.id === g.getAttribute("data-part"))[0]);
    });
    ctl.appendChild(row);
  };

  // a slider moves the picture
  DO.slider = (p, stage, ctl) => {
    const d = p.do;
    stage.innerHTML = ART[p.art];
    const wrap = h("label", "slide");
    wrap.appendChild(h("span", "wl", d.label));
    const r = h("input"); r.type = "range"; r.min = d.min; r.max = d.max; r.value = d.value; r.step = 1;
    wrap.appendChild(r); ctl.appendChild(wrap);
    let last = null;
    const upd = () => {
      const msg = HOOK[d.hook](stage, Number(r.value), r);
      if (msg !== last) { last === null ? ($("say").textContent = msg) : tell(msg); last = msg; }
    };
    r.addEventListener("input", upd); r.addEventListener("change", upd);
    upd();
  };

  // tap an animal to hear what it says (it always speaks: the tap asks for it)
  DO.sound = (p, stage, ctl) => {
    const g = h("div", "picks sounds");
    p.do.animals.forEach((a) => {
      const b = picBtn("", a.art, a.label);
      const bub = h("span", "bubble", a.sound); bub.setAttribute("aria-hidden", "true"); b.appendChild(bub);
      b.addEventListener("click", () => {
        Array.prototype.forEach.call(g.children, (x) => x.classList.toggle("talking", x === b));
        $("say").textContent = a.say; speak(a.say, true);
      });
      g.appendChild(b);
    });
    stage.classList.add("soundstage");
    stage.appendChild(g);
  };

  // find hidden things (or dig away sand)
  DO.find = (p, stage, ctl) => {
    const d = p.do;
    stage.innerHTML = ART[p.art];
    const s = svgOf(stage), all = Array.prototype.slice.call(s.querySelectorAll(".tg"));
    let c = 0;
    const got = (el) => {
      if (!el || el.classList.contains("got")) return;
      el.classList.add("got"); c++;
      const msg = d.found[Number(el.getAttribute("data-n"))] || "";
      if (c === all.length) { tell((msg ? msg + " " : "") + d.done); b.hidden = true; } else if (msg) tell(msg); else $("say").textContent = "";
    };
    s.addEventListener("click", (e) => { got(e.target.closest ? e.target.closest(".tg") : null); });
    const b = btn("quiet", d.button, () => got(all.filter((x) => !x.classList.contains("got"))[0]));
    ctl.appendChild(b);
  };

  // ---------- picture hooks ----------
  const HOOK = {};
  HOOK.spin = (stage, v) => {
    const g = stage.querySelector(".spin");
    g.setAttribute("transform", "rotate(" + v + ")");
    const day = Math.cos((v * Math.PI) / 180) > 0;   // the house starts on the side facing the Sun
    return day ? L("Day! Your side of Earth faces the Sun.", "¡De día! Tu lado de la Tierra mira hacia el Sol.")
      : L("Night. Your side of Earth faces away from the Sun.", "De noche. Tu lado de la Tierra le da la espalda al Sol.");
  };
  HOOK.water = (stage, v, r) => {
    const F = Math.round(v * 2.4);                   // slider 0..100 → 0..240 °F
    const top = Math.max(10, 156 - ((F - 32) * 120) / 180);
    const m = stage.querySelector(".merc");
    m.setAttribute("y", top.toFixed(1)); m.setAttribute("height", (206 - top).toFixed(1));
    const w = F <= 32 ? "ice" : F >= 212 ? "steam" : "liquid";
    stage.setAttribute("data-w", w);
    if (r) r.setAttribute("aria-valuetext", ES ? F + " grados Fahrenheit: " + ({ ice: "hielo", steam: "vapor", liquid: "agua" })[w]
      : F + " degrees Fahrenheit: " + (w === "liquid" ? "water" : w));
    return w === "ice" ? L("Brr! Water freezes into ice.", "¡Brr! El agua se congela y se hace hielo.")
      : w === "steam" ? L("Hot! Water boils and turns into steam.", "¡Qué calor! El agua hierve y se hace vapor.")
      : L("Water. Not too cold, not too hot.", "Agua. Ni muy fría ni muy caliente.");
  };
  HOOK.snow = (stage) => {
    const box = stage.querySelector(".flakes");
    const NS = "http://www.w3.org/2000/svg";
    const g = document.createElementNS(NS, "g"), x = 40 + Math.random() * 320, y = 50 + Math.random() * 130, s = 0.7 + Math.random() * 0.7;
    g.setAttribute("transform", "translate(" + x.toFixed(0) + " " + y.toFixed(0) + ") scale(" + s.toFixed(2) + ") rotate(" + Math.floor(Math.random() * 60) + ")");
    // six arms, each with its own little branches: one random shape, copied six times around
    const b1 = 8 + Math.random() * 10, b2 = 16 + Math.random() * 8, l1 = 5 + Math.random() * 8, l2 = 3 + Math.random() * 6;
    const arm = "M0 0 V-30 M0 -" + b1.toFixed(0) + " l-" + l1.toFixed(0) + " -" + l1.toFixed(0) + " M0 -" + b1.toFixed(0) + " l" + l1.toFixed(0) + " -" + l1.toFixed(0) +
      " M0 -" + b2.toFixed(0) + " l-" + l2.toFixed(0) + " -" + l2.toFixed(0) + " M0 -" + b2.toFixed(0) + " l" + l2.toFixed(0) + " -" + l2.toFixed(0);
    let inner = "";
    for (let i = 0; i < 6; i++) inner += '<path d="' + arm + '" transform="rotate(' + i * 60 + ')"/>';
    g.innerHTML = '<g class="flake">' + inner + "</g>";
    box.appendChild(g);
    while (box.childNodes.length > 14) box.removeChild(box.firstChild);
  };
  HOOK.brain = (stage, k) => {
    const s = svgOf(stage), nerves = s.querySelectorAll(".nerve"), zaps = s.querySelectorAll(".zap");
    stage.classList.remove("waved", "wiggled");
    Array.prototype.forEach.call(zaps, (z) => z.classList.remove("go"));
    if (!k) return;
    const path = nerves[k - 1], z = zaps[k - 1], len = path.getTotalLength();
    const done = () => { z.classList.remove("go"); stage.classList.add(k === 1 ? "waved" : "wiggled"); };
    if (reduce) { done(); return; }
    z.classList.add("go");
    let t0 = null;
    const step = (t) => {
      if (t0 === null) t0 = t;
      const f = Math.min(1, (t - t0) / 900), q = path.getPointAtLength(len * f);
      z.setAttribute("cx", q.x); z.setAttribute("cy", q.y);
      if (f < 1 && z.isConnected !== false) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  };

  window.addEventListener("hashchange", route);
  route();
})();
