// The student's page: one sentence at a time. No score, no timer. A word that is not the page's word fades, and the student tries again.
// Everything shown comes from the link, which anyone could have written: it goes on the page as text, never as HTML.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var practice, at = 0, solved, said, marked;

  window.addEventListener("hashchange", function () { location.reload(); });     // another link opened in the same tab
  if (location.hash.length < 2) return;
  practice = window.HandoutLink.open(location.hash);
  if (!practice) { document.title = "Handout"; $("bad").hidden = false; return; }

  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function gap() { return practice.gaps[at]; }
  function parts() { var g = gap(), s = practice.text.slice(g.start, g.end); return [s.slice(0, g.at), s.slice(g.at + g.word.length)]; }

  function sentence() {
    var p = parts(), b = el("b", solved ? gap().word : "", solved ? "found" : "");
    if (!solved) { var line = el("span", "________"); line.setAttribute("aria-hidden", "true"); b.append(line, el("span", "blank", "sr")); }
    $("sentence").replaceChildren(document.createTextNode(p[0]), b, document.createTextNode(p[1]));
  }

  // The passage, with the sentence marked once the student asks for it or has found the word.
  function page() {
    var g = gap(), from = 0, box = $("text");
    box.replaceChildren();
    marked = null;
    practice.text.split("\n").forEach(function (line) {
      var p = el("p"), a = g.start - from, b = g.end - from;
      if (said && a >= 0 && b <= line.length) {
        marked = el("mark", line.slice(a, b)); marked.tabIndex = -1;
        p.append(line.slice(0, a), marked, line.slice(b)); box.append(p);
        var back = el("button", "Back to my sentence", "quiet"); back.type = "button"; back.id = "backup";     // phones only: there the page is below
        back.addEventListener("click", function () { $("sentence").focus({ preventScroll: true }); $("card").scrollIntoView(); });
        box.append(back);
      } else { p.textContent = line; box.append(p); }
      from += line.length + 1;
    });
  }

  function draw() {
    var g = gap();
    solved = said = false;
    hush();
    $("where").textContent = (at + 1) + " of " + practice.gaps.length;
    var before = g.before >= 0 ? practice.text.slice(g.before, g.start).trim() : "";
    $("before").textContent = before; $("before").hidden = !before;
    sentence(); page();
    $("say").textContent = "Which word does your page use?";
    $("next").hidden = true; $("show").hidden = false;
    var words = g.others.concat(g.shown).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
    $("choices").replaceChildren.apply($("choices"), words.map(function (w) {
      var b = el("button", w); b.type = "button";
      b.addEventListener("click", function (e) { tap(b, w, e.detail === 0); });
      return b;
    }));
    row();
  }

  // Three choices in a row when they fit, else one under another.
  function row() {
    var box = $("choices"), all = box.children;
    box.className = "choices";
    if (all.length && all[0].offsetTop !== all[all.length - 1].offsetTop) box.className = "choices stack";
  }
  window.addEventListener("resize", row);

  function fade(b) { b.className = "gone"; b.disabled = true; b.setAttribute("aria-hidden", "true"); }
  function tap(b, w, keys) {
    if (solved) return;
    var all = Array.prototype.slice.call($("choices").children);
    if (w !== gap().shown) {
      fade(b);
      $("say").textContent = "That might fit, but your page uses another word. Try again.";
      if (keys) all.filter(function (x) { return !x.disabled; })[0].focus({ preventScroll: true });     // a faded button can't keep the keyboard; after a tap a ring would look like a hint
      return;
    }
    solved = said = true;
    all.forEach(function (x) { if (x === b) { x.className = "yes"; x.disabled = true; } else fade(x); });
    sentence(); page();
    $("say").textContent = "Yes. That is your page’s word.";
    $("show").hidden = true; $("next").hidden = false; $("next").focus();
  }

  $("show").addEventListener("click", function () {
    said = true; page();
    var r = marked.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) marked.scrollIntoView({ block: "center" });
    marked.focus({ preventScroll: true });
  });
  $("next").addEventListener("click", function () {
    if (++at < practice.gaps.length) { draw(); window.scrollTo(0, 0); $("sentence").focus({ preventScroll: true }); return; }
    hush();
    var w = practice.gaps.map(function (g) { return g.shown; });
    $("done-words").textContent = w.length > 1 ? "Words you practiced: " + w.slice(0, -1).join(", ") + " and " + w[w.length - 1] + "." : "You practiced the word " + w[0] + ".";
    $("play").hidden = true; $("done").hidden = false; window.scrollTo(0, 0); $("done-h").focus();
  });
  $("again").addEventListener("click", function () { at = 0; $("done").hidden = true; $("play").hidden = false; draw(); $("sentence").focus(); });

  // ---- read aloud, only with a voice on this device: some browsers' voices send the words to a server ----
  var synth = window.speechSynthesis;
  function voice() {
    if (!synth || typeof window.SpeechSynthesisUtterance !== "function") return null;
    function score(v) { return (/premium/i.test(v.name + v.voiceURI) ? 8 : /enhanced/i.test(v.name + v.voiceURI) ? 6 : 0) + (v.default ? 2 : 0) + (/samantha/i.test(v.name) ? 1 : 0) + (/^en[-_]US/i.test(v.lang) ? 3 : 0); }
    return synth.getVoices().filter(function (v) { return v.localService && /^en([-_]|$)/i.test(v.lang); }).sort(function (a, b) { return score(b) - score(a); })[0] || null;
  }
  function hush() { if (synth) synth.cancel(); }
  function offer() { $("voice").hidden = !voice(); }
  $("voice").addEventListener("click", function () {
    var v = voice(), p = parts(); if (!v) return;
    var u = new window.SpeechSynthesisUtterance(p[0] + (solved ? gap().word : ", blank, ") + p[1]);
    u.voice = v; u.lang = v.lang; u.rate = 0.9; hush(); synth.speak(u);
  });
  if (synth) { if (synth.addEventListener) synth.addEventListener("voiceschanged", offer); else synth.onvoiceschanged = offer; }
  window.addEventListener("pagehide", hush);

  document.title = practice.title || "Practice";
  $("title").textContent = practice.title;
  $("page-h").textContent = practice.part ? "From your page" : "Your page";
  $("play").hidden = false; draw();
  [0, 300, 1000, 3000].forEach(function (t) { setTimeout(offer, t); });     // Safari has its voices late, and may not say so
})();
