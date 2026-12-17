// Team Forge (2026-12-17, Ross: "roll different numbers of different-sided dice to generate characters for learning
// adventures"). Dice tray with an errorless "what's the total?" step, a character maker where every choice is a die roll
// shown against its table, a team of up to 6 saved only in this browser, and gentle adventure cards (no failing).
// No network. localStorage only, wrapped in try. Read aloud only when turned on.
"use strict";
(function () {
  var TF = window.TF;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "teamForge.v1", MAX = 6;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- fair dice ----------
  var cryptoObj = window.crypto || window.msCrypto;
  function randInt(n) { // uniform 0..n-1, rejection sampling so no face is favoured
    if (cryptoObj && cryptoObj.getRandomValues) {
      var buf = new Uint32Array(1), limit = Math.floor(4294967296 / n) * n;
      do { cryptoObj.getRandomValues(buf); } while (buf[0] >= limit);
      return buf[0] % n;
    }
    return Math.floor(Math.random() * n);
  }
  function roll(sides) { return 1 + randInt(sides); }
  TF.roll = roll; // exposed for testing
  function dieInfo(sides) { for (var i = 0; i < TF.DICE.length; i++) if (TF.DICE[i].sides === sides) return TF.DICE[i]; return TF.DICE[1]; }

  // ---------- helpers ----------
  function h(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function btn(text, cls, fn) { var b = h("button", cls, text); b.type = "button"; b.addEventListener("click", fn); return b; }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function sum(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function sumText(vals) { return vals.length === 1 ? String(vals[0]) : vals.join(" + ") + " = " + sum(vals); }
  function say(text) {
    if (!$("speak").checked || !window.speechSynthesis) return;
    try { window.speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text.replace(/[^\w\s.,!?'+=≥-]/g, " ").replace(/\+/g, " plus ").replace(/=/g, " equals ").replace(/≥/g, " is at least ")); u.rate = 0.9; window.speechSynthesis.speak(u); } catch (e) { /* no voice */ }
  }
  function dieEl(sides, value, tumble) {
    var d = dieInfo(sides), wrap = h("span", "die" + (tumble && !reduceMotion ? " tumble" : ""));
    wrap.appendChild(TF.dieSvg(sides, value, d.color, d.ink));
    wrap.appendChild(h("small", "die-label", "d" + sides));
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-label", "d" + sides + " rolled " + value);
    return wrap;
  }
  function dots(n) {
    var w = h("span", "dots"); w.setAttribute("aria-hidden", "true");
    for (var i = 0; i < Math.min(n, 24); i++) w.appendChild(h("span", "dot" + (i % 5 === 4 ? " five" : "")));
    return w;
  }

  // ---------- math step (errorless) ----------
  function mathStep(box, vals) {
    clear(box);
    var total = sum(vals);
    if (vals.length === 1) { box.appendChild(h("p", "worked", "You rolled " + total + ".")); return; }
    var worked = h("p", "worked", sumText(vals));
    if (!$("math-on").checked) { box.appendChild(worked); say(sumText(vals)); return; }
    box.appendChild(h("p", "ask", "What’s the total?"));
    var lo = vals.length, choices = [total], tries = 0;
    while (choices.length < 3 && tries++ < 50) {
      var c = total + [-2, -1, 1, 2, 3, -3][randInt(6)];
      if (c >= lo && choices.indexOf(c) < 0) choices.push(c);
    }
    while (choices.length < 3) choices.push(total + choices.length * 2);
    choices.sort(function (a, b) { return a - b; });
    var row = h("p", "choices"), out = h("p", "feedback"); out.setAttribute("aria-live", "polite");
    var done = false;
    function finish(text, right) {
      if (done) return; done = true;
      Array.prototype.forEach.call(row.querySelectorAll("button"), function (b) {
        b.disabled = true; if (Number(b.textContent) === total) b.classList.add("right");
      });
      out.textContent = text; say(text);
      if (right) out.classList.add("yay");
    }
    choices.forEach(function (c) {
      row.appendChild(btn(String(c), "choice", function () {
        if (c === total) finish("Yes! " + sumText(vals) + " 🎉", true);
        else finish("Let’s add them together: " + sumText(vals), false);
      }));
    });
    row.appendChild(btn("Show me", "quiet", function () { finish(sumText(vals), false); }));
    box.appendChild(row); box.appendChild(out);
  }

  // ---------- tabs ----------
  var TABS = ["tray", "make", "team", "adventure"];
  function show(tab) {
    TABS.forEach(function (t) { $(t).hidden = t !== tab; });
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-tab") === tab)); });
    if (tab === "team") renderTeam();
    if (tab === "make") renderMake();
    if (tab === "adventure") renderAdventure();
  }
  Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-tab")); }); });

  // ---------- dice tray ----------
  var counts = { 4: 0, 6: 2, 8: 0, 10: 0, 12: 0, 20: 0 };
  function renderPicker() {
    var p = $("picker"); clear(p);
    TF.DICE.forEach(function (d) {
      var row = h("div", "pick-row");
      row.appendChild(TF.dieSvg(d.sides, d.sides, d.color, d.ink));
      var name = h("span", "pick-name"); name.appendChild(h("b", "", "d" + d.sides)); name.appendChild(h("small", "", "rolls 1 to " + d.sides));
      row.appendChild(name);
      var minus = btn("−", "stepper", function () { if (counts[d.sides] > 0) { counts[d.sides]--; renderPicker(); focusAgain(d.sides, "minus"); } });
      minus.setAttribute("aria-label", "One less d" + d.sides); minus.setAttribute("data-k", d.sides + "minus");
      var n = h("span", "count", String(counts[d.sides])); n.setAttribute("aria-label", counts[d.sides] + " d" + d.sides);
      var plus = btn("+", "stepper", function () { if (counts[d.sides] < 4) { counts[d.sides]++; renderPicker(); focusAgain(d.sides, "plus"); } });
      plus.setAttribute("aria-label", "One more d" + d.sides); plus.setAttribute("data-k", d.sides + "plus");
      minus.disabled = counts[d.sides] === 0; plus.disabled = counts[d.sides] === 4;
      row.appendChild(minus); row.appendChild(n); row.appendChild(plus);
      p.appendChild(row);
    });
    var any = false; for (var k in counts) if (counts[k]) any = true;
    $("roll").disabled = !any;
  }
  function focusAgain(sides, which) {
    var b = document.querySelector('[data-k="' + sides + which + '"]');
    if (b && b.disabled) b = document.querySelector('[data-k="' + sides + (which === "plus" ? "minus" : "plus") + '"]');
    if (b) b.focus();
  }
  $("roll").addEventListener("click", function () {
    var tray = $("tray-dice"); clear(tray);
    var vals = [], parts = [];
    TF.DICE.forEach(function (d) {
      for (var i = 0; i < counts[d.sides]; i++) { var v = roll(d.sides); vals.push(v); tray.appendChild(dieEl(d.sides, v, true)); }
      if (counts[d.sides]) parts.push(counts[d.sides] + "d" + d.sides);
    });
    $("tray-say").textContent = "You rolled " + parts.join(" and ") + ": " + vals.join(", ") + ".";
    say($("tray-say").textContent);
    mathStep($("tray-math"), vals);
  });
  $("clear-dice").addEventListener("click", function () {
    counts = { 4: 0, 6: 0, 8: 0, 10: 0, 12: 0, 20: 0 }; clear($("tray-dice")); clear($("tray-math")); $("tray-say").textContent = ""; renderPicker();
  });

  // ---------- team storage ----------
  var team = [];
  function load() {
    try {
      var raw = window.localStorage.getItem(KEY), data = raw ? JSON.parse(raw) : [];
      team = (Array.isArray(data) ? data : []).filter(function (c) {
        return c && typeof c.name === "string" && TF.LOOKS.indexOf(c.look) >= 0 && c.strengths && typeof c.kind === "string";
      }).slice(0, MAX);
    } catch (e) { team = []; }
  }
  function save() { try { window.localStorage.setItem(KEY, JSON.stringify(team)); } catch (e) { /* private mode: team lasts this visit */ } updateCount(); }
  function updateCount() { $("team-count").textContent = "(" + team.length + "/" + MAX + ")"; }
  function kindOf(name) { for (var i = 0; i < TF.KINDS.length; i++) if (TF.KINDS[i].name === name) return TF.KINDS[i]; return TF.KINDS[0]; }

  // ---------- make a character ----------
  var draft = null, strengthHow = 0, justRolled = "";
  function newDraft() { draft = { kind: null, look: null, strengths: null, name: null }; }
  newDraft();
  function rolledDice(list) { var r = []; list.forEach(function (s) { r.push(roll(s)); }); return r; }
  function rollKind() { var v = roll(8); draft.kind = { roll: v, value: TF.KINDS[v - 1].name }; }
  function rollLook() { var v = roll(12); draft.look = { roll: v, value: TF.LOOKS[v - 1] }; }
  function rollStrengths() {
    var how = TF.STRENGTH_DICE[strengthHow], s = {};
    TF.STRENGTHS.forEach(function (k) { var r = rolledDice(how.dice); s[k] = { dice: how.dice.slice(), rolls: r, value: sum(r) }; });
    draft.strengths = { how: how.label, list: s };
  }
  function rollName() {
    var a = roll(12), b = roll(12), t = roll(8);
    draft.name = { rolls: [a, b, t], value: TF.NAME_A[a - 1] + TF.NAME_B[b - 1] + " " + TF.TITLES[t - 1] };
  }
  function step(box, num, title, rollLabel, done, fn, key) {
    var s = h("div", "step" + (done ? " done" : ""));
    var head = h("h3", "", num + ". " + title); s.appendChild(head);
    var b = btn(rollLabel, done ? "quiet" : "", function () { fn(); justRolled = key; renderMake(); var nb = document.querySelector('.step [data-next="1"]'); if (nb) nb.focus(); else { var f = document.querySelector('[data-focus="' + key + '"]'); if (f) f.focus(); } });
    b.setAttribute("data-focus", key);
    s.appendChild(b);
    box.appendChild(s);
    return s;
  }
  function tableList(items, picked, label) {
    var ol = h("ol", "table"); ol.setAttribute("aria-label", label);
    items.forEach(function (it, i) {
      var li = h("li", picked === i + 1 ? "picked" : "");
      li.appendChild(h("b", "num", String(i + 1)));
      li.appendChild(document.createTextNode(" " + it));
      if (picked === i + 1) li.setAttribute("aria-current", "true");
      ol.appendChild(li);
    });
    return ol;
  }
  function renderMake() {
    var box = $("make-steps"); clear(box);
    if (team.length >= MAX && !draft.kind) {
      box.appendChild(h("p", "hint", "Your team is full (6 teammates)! Release someone on the Our team page to make room."));
      box.appendChild(btn("Go to our team", "", function () { show("team"); }));
      return;
    }
    var top = h("p", "buttons");
    top.appendChild(btn("🎲 Roll it all", "big", function () { rollKind(); rollLook(); rollStrengths(); rollName(); justRolled = "all"; renderMake(); var a = document.querySelector('[data-focus="add"]'); if (a) a.focus(); }));
    box.appendChild(top);

    var s1 = step(box, 1, "Kind — roll a d8", draft.kind ? "Roll again" : "Roll a d8", !!draft.kind, rollKind, "kind");
    if (draft.kind) {
      var r1 = h("div", "result"); r1.appendChild(dieEl(8, draft.kind.roll, justRolled === "kind" || justRolled === "all"));
      var k = kindOf(draft.kind.value);
      r1.appendChild(h("p", "picked-text", "You rolled " + draft.kind.roll + ": " + k.emoji + " " + k.name + " — " + k.does + "."));
      s1.appendChild(r1);
      s1.appendChild(tableList(TF.KINDS.map(function (x) { return x.emoji + " " + x.name; }), draft.kind.roll, "d8 kind table"));
    } else s1.querySelector("button").setAttribute("data-next", "1");

    var s2 = step(box, 2, "Look — roll a d12", draft.look ? "Roll again" : "Roll a d12", !!draft.look, rollLook, "look");
    if (draft.look) {
      var r2 = h("div", "result"); r2.appendChild(dieEl(12, draft.look.roll, justRolled === "look" || justRolled === "all"));
      r2.appendChild(h("p", "picked-text", "You rolled " + draft.look.roll + ": " + draft.look.value + "!"));
      s2.appendChild(r2);
    } else if (draft.kind) s2.querySelector("button").setAttribute("data-next", "1");
    var gal = h("ol", "gallery"); gal.setAttribute("aria-label", "d12 look table");
    TF.LOOKS.forEach(function (look, i) {
      var li = h("li", draft.look && draft.look.roll === i + 1 ? "picked" : "");
      li.appendChild(TF.avatar(look)); li.appendChild(h("span", "", (i + 1) + " " + look));
      gal.appendChild(li);
    });
    s2.appendChild(gal);

    var s3 = step(box, 3, "Strengths — pick your dice", draft.strengths ? "Roll again" : "Roll strengths", !!draft.strengths, rollStrengths, "str");
    var hows = h("p", "how"); hows.appendChild(h("span", "", "Roll each strength with: "));
    TF.STRENGTH_DICE.forEach(function (o, i) {
      var lo = o.dice.length, hi = sum(o.dice);
      var b = btn(o.label, "chip", function () { strengthHow = i; renderMake(); var c = document.querySelectorAll(".chip")[i]; if (c) c.focus(); });
      b.setAttribute("aria-pressed", String(i === strengthHow)); b.title = lo + " to " + hi;
      hows.appendChild(b);
    });
    var o = TF.STRENGTH_DICE[strengthHow];
    hows.appendChild(h("small", "range", o.label + " can make " + o.dice.length + " to " + sum(o.dice) + "."));
    s3.insertBefore(hows, s3.querySelector("button"));
    if (draft.strengths) {
      var tbl = h("div", "strengths");
      TF.STRENGTHS.forEach(function (k) {
        var st = draft.strengths.list[k], row = h("div", "srow");
        row.appendChild(h("b", "sname", k));
        var dd = h("span", "mini"); st.dice.forEach(function (sd, j) { dd.appendChild(dieEl(sd, st.rolls[j], justRolled === "str" || justRolled === "all")); });
        row.appendChild(dd);
        row.appendChild(h("span", "ssum", sumText(st.rolls)));
        tbl.appendChild(row);
      });
      s3.appendChild(tbl);
    } else if (draft.kind && draft.look) s3.querySelector("button").setAttribute("data-next", "1");

    var s4 = step(box, 4, "Name — roll d12, d12 and d8", draft.name ? "Roll again" : "Roll a name", !!draft.name, rollName, "name");
    if (draft.name) {
      var r4 = h("div", "result");
      [12, 12, 8].forEach(function (sd, j) { r4.appendChild(dieEl(sd, draft.name.rolls[j], justRolled === "name" || justRolled === "all")); });
      r4.appendChild(h("p", "picked-text", TF.NAME_A[draft.name.rolls[0] - 1] + " (" + draft.name.rolls[0] + ") + " + TF.NAME_B[draft.name.rolls[1] - 1] + " (" + draft.name.rolls[1] + ") + " + TF.TITLES[draft.name.rolls[2] - 1] + " (" + draft.name.rolls[2] + ") = " + draft.name.value));
      s4.appendChild(r4);
    } else if (draft.kind && draft.look && draft.strengths) s4.querySelector("button").setAttribute("data-next", "1");

    if (draft.kind && draft.look && draft.strengths && draft.name) {
      var c = makeChar();
      var fin = h("div", "finish");
      fin.appendChild(h("h3", "", "Meet your new teammate!"));
      fin.appendChild(card(c, false));
      var bs = h("p", "buttons");
      var add = btn("➕ Add to our team", "big", function () {
        if (team.length >= MAX) return;
        team.push(c); save(); newDraft(); justRolled = "";
        say(c.name + " joined the team!");
        show("team");
        var t = $("team-cards").lastChild; if (t) { var f = t.querySelector("button"); if (f) f.focus(); }
      });
      add.setAttribute("data-focus", "add");
      if (team.length >= MAX) { add.disabled = true; fin.appendChild(h("p", "hint", "The team is full — release a teammate to make room.")); }
      bs.appendChild(add);
      bs.appendChild(btn("Start a new character", "quiet", function () { newDraft(); justRolled = ""; renderMake(); }));
      fin.appendChild(bs);
      box.appendChild(fin);
      if (justRolled === "all" || justRolled === "name") say("Meet " + c.name + ", the " + c.look + " " + c.kind + "!");
    }
  }
  function makeChar() {
    var s = {}; TF.STRENGTHS.forEach(function (k) { s[k] = draft.strengths.list[k].value; });
    return { id: String(Date.now()) + randInt(1000), name: draft.name.value, kind: draft.kind.value, look: draft.look.value, strengths: s, how: draft.strengths.how };
  }

  // ---------- team ----------
  function card(c, controls) {
    var k = kindOf(c.kind), d = h("article", "ccard");
    d.appendChild(TF.avatar(c.look, c.name + ", a " + c.look));
    var nm = h("h3", "cname", c.name); d.appendChild(nm);
    d.appendChild(h("p", "ckind", k.emoji + " " + c.look + " " + k.name));
    var ul = h("ul", "cstr");
    TF.STRENGTHS.forEach(function (s) {
      var li = h("li"); li.appendChild(h("span", "sl", s)); li.appendChild(dots(c.strengths[s] || 0)); li.appendChild(h("b", "sv", String(c.strengths[s] || 0)));
      ul.appendChild(li);
    });
    d.appendChild(ul);
    if (controls) {
      var row = h("p", "cbtns noprint");
      row.appendChild(btn("✏️ Rename", "quiet small", function () { renameUI(d, c); }));
      row.appendChild(btn("👋 Release", "quiet small", function () { releaseUI(d, c); }));
      d.appendChild(row);
    }
    return d;
  }
  function renameUI(d, c) {
    var f = h("div", "rename noprint"), id = "rn-" + c.id;
    var lab = h("label", "", "New name"); lab.setAttribute("for", id);
    var inp = h("input"); inp.id = id; inp.type = "text"; inp.maxLength = 30; inp.value = c.name; inp.autocomplete = "off";
    function ok() { var v = inp.value.replace(/\s+/g, " ").trim(); if (v) { c.name = v; save(); } renderTeam(); focusCard(c.id); }
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); if (e.key === "Escape") { renderTeam(); focusCard(c.id); } });
    f.appendChild(lab); f.appendChild(inp);
    f.appendChild(btn("Save", "small", ok)); f.appendChild(btn("Cancel", "quiet small", function () { renderTeam(); focusCard(c.id); }));
    var old = d.querySelector(".cbtns"); d.replaceChild(f, old); inp.focus(); inp.select();
  }
  function releaseUI(d, c) {
    var f = h("div", "rename noprint");
    f.appendChild(h("p", "", "Say goodbye to " + c.name + "?"));
    f.appendChild(btn("Yes, goodbye", "small", function () {
      team = team.filter(function (x) { return x !== c; }); save(); say("Goodbye, " + c.name + "!"); renderTeam();
      var b = document.querySelector("#team-cards .ccard button") || $("print"); b.focus();
    }));
    var keep = btn("Keep " + c.name, "quiet small", function () { renderTeam(); focusCard(c.id); });
    f.appendChild(keep);
    d.replaceChild(f, d.querySelector(".cbtns")); keep.focus();
  }
  function focusCard(id) {
    var i = -1; team.forEach(function (x, j) { if (x.id === id) i = j; });
    var cards = $("team-cards").children; if (i >= 0 && cards[i]) { var b = cards[i].querySelector("button"); if (b) b.focus(); }
  }
  function renderTeam() {
    var box = $("team-cards"); clear(box);
    team.forEach(function (c) { box.appendChild(card(c, true)); });
    $("team-empty").hidden = team.length > 0;
    $("print").disabled = team.length === 0; $("clear-team").disabled = team.length === 0;
    $("clear-confirm").hidden = true;
    updateCount();
  }
  $("print").addEventListener("click", function () { window.print(); });
  $("clear-team").addEventListener("click", function () { $("clear-confirm").hidden = false; $("clear-no").focus(); });
  $("clear-no").addEventListener("click", function () { $("clear-confirm").hidden = true; $("clear-team").focus(); });
  $("clear-yes").addEventListener("click", function () {
    team = []; try { window.localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
    renderTeam(); $("team-h").focus && $("team-h").setAttribute("tabindex", "-1"); $("team-h").focus();
  });

  // ---------- adventures ----------
  var advOrder = [], advPos = -1, adv = null, tried = {};
  function nextAdventure() {
    if (advPos < 0 || advPos >= advOrder.length - 1) {
      advOrder = TF.ADVENTURES.map(function (_, i) { return i; });
      for (var i = advOrder.length - 1; i > 0; i--) { var j = randInt(i + 1), t = advOrder[i]; advOrder[i] = advOrder[j]; advOrder[j] = t; }
      advPos = 0;
    } else advPos++;
    adv = TF.ADVENTURES[advOrder[advPos]]; tried = {};
  }
  function renderAdventure(result) {
    var box = $("adv-body"); clear(box);
    if (!team.length) {
      box.appendChild(h("p", "hint", "Adventures need a team! Make a character first."));
      box.appendChild(btn("✨ Make a character", "", function () { show("make"); }));
      return;
    }
    if (!adv) nextAdventure();
    var c = h("div", "advcard");
    c.appendChild(h("p", "advplace", adv.emoji + " " + adv.place));
    c.appendChild(h("p", "advtask", "The team needs to " + adv.task + "."));
    c.appendChild(h("p", "advneed", "Pick a teammate. Roll a d6 and add their " + adv.strength + ". You need " + adv.need + " or more. " + (/^[AEIOU]/.test(adv.kind) ? "An " : "A ") + adv.kind + " knows this job: +2!"));
    box.appendChild(c);
    if (result) {
      var r = h("div", "advresult"); r.setAttribute("aria-live", "polite");
      var row = h("div", "result"); row.appendChild(TF.avatar(result.who.look, result.who.name)); row.appendChild(dieEl(6, result.die, true)); r.appendChild(row);
      var parts = [result.who.name + "’s " + adv.strength + " " + result.str, "🎲 " + result.die];
      var nums = [result.str, result.die]; if (result.bonus) { parts.push(adv.kind + " bonus 2"); nums.push(2); }
      var total = sum(nums);
      r.appendChild(h("p", "worked", parts.join(" + ") + " = " + total));
      var ok = total >= adv.need;
      r.appendChild(h("p", "compare", "Is " + total + " ≥ " + adv.need + "? " + (ok ? "Yes!" : "Not yet.")));
      var end = h("p", "ending " + (ok ? "yay" : "soft"), (ok ? "🎉 " : "💛 ") + (ok ? adv.win : adv.miss));
      r.appendChild(end);
      box.appendChild(r);
      say(parts.join(" plus ") + " equals " + total + ". " + (ok ? adv.win : adv.miss));
      var bs = h("p", "buttons");
      var nx = btn("Next adventure ➜", "big", function () { nextAdventure(); renderAdventure(); var f = document.querySelector(".who"); if (f) f.focus(); });
      bs.appendChild(nx);
      if (!ok) bs.appendChild(btn("Try a different teammate", "quiet", function () { renderAdventure(); var f = document.querySelector(".who"); if (f) f.focus(); }));
      box.appendChild(bs);
      nx.focus();
      return;
    }
    box.appendChild(h("h3", "", "Who will try?"));
    var g = h("div", "whos");
    team.forEach(function (m) {
      var b = btn("", "who" + (tried[m.id] ? " tried" : ""), function () {
        var die = roll(6); tried[m.id] = true;
        renderAdventure({ who: m, die: die, str: m.strengths[adv.strength] || 0, bonus: m.kind === adv.kind });
      });
      b.appendChild(TF.avatar(m.look));
      var t = h("span", "wtext"); t.appendChild(h("b", "", m.name)); t.appendChild(h("small", "", adv.strength + " " + (m.strengths[adv.strength] || 0) + (m.kind === adv.kind ? " · " + m.kind + " +2 ⭐" : "")));
      b.appendChild(t);
      g.appendChild(b);
    });
    box.appendChild(g);
    box.appendChild(btn("Skip to another adventure", "quiet", function () { nextAdventure(); renderAdventure(); var f = document.querySelector(".who"); if (f) f.focus(); }));
    say("The team needs to " + adv.task + ". Need " + adv.strength + " plus a d6, " + adv.need + " or more.");
  }

  // ---------- start ----------
  load(); updateCount(); renderPicker(); renderTeam();
})();
