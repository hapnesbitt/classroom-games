// The teacher's page: paste, untick, share. Everything happens on this device; the link holds the practice and nothing is stored.
(function () {
  "use strict";
  if (location.hash.length > 1) return;                  // a practice: play.js has it
  var R = window.HandoutRules, L = window.HandoutLink, Q = window.HandoutQR;
  var $ = function (id) { return document.getElementById(id); };
  var MOST = 15;      // the biggest code that scans easily: 77 squares across, read from about 6 times its width away (tools/handout-test)
  var MAX_PASTE = 30000;
  var SAMPLE = "What Plants Need\n\nPlants are living things that make their own food. They use sunlight, water and air to do it. This process is called photosynthesis. Leaves are green because they hold chlorophyll, which traps light from the Sun.\n\n" +
    "Roots hold a plant in the ground and take in water. The stem carries that water up to the leaves. Tiny holes in the leaves let air in and out. As plants make food, they give off oxygen, the gas we need to breathe.";
  var page = null, whole = false;

  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function svg(code) {
    var p = Q.path(code), ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), d = document.createElementNS(ns, "path");
    s.setAttribute("viewBox", "0 0 " + p.size + " " + p.size); s.setAttribute("shape-rendering", "crispEdges"); s.setAttribute("role", "img"); s.setAttribute("aria-label", "Code to scan");
    d.setAttribute("d", p.d); d.setAttribute("fill", "#000"); s.appendChild(d);
    return s;
  }
  function button(text, act) { var b = el("button", text, "quiet"); b.type = "button"; b.addEventListener("click", act); return b; }

  function make() {
    var text = $("passage").value, long = text.length > MAX_PASTE;
    whole = false;
    page = R.read(long ? text.slice(0, MAX_PASTE).replace(/\S*$/, "") : text);
    var ok = page.items.length >= 4;
    $("made").hidden = !ok;
    $("passage").rows = ok ? 4 : 9;
    $("tell").textContent = !text.trim() ? "Paste a passage first." : !ok ? "Handout needs at least four full sentences. Questions, blanks, lists of words and math are left out." :
      long ? "That is a long passage, so Handout used the first part of it." : "";
    if (!ok) { page = null; return; }
    $("words").replaceChildren.apply($("words"), page.items.map(function (i) {
      var li = el("li"), label = el("label"), box = el("input"), t = el("span");
      box.type = "checkbox"; box.checked = i.on;
      box.addEventListener("change", function () { i.on = box.checked; whole = false; share(); });
      i.box = box;
      t.append(el("b", i.shown), el("span", i.sentence.text)); label.append(box, t); li.append(label); li.hidden = !i.on;
      return li;
    }));
    var rest = page.items.filter(function (i) { return !i.on; }).length;
    $("more").hidden = !rest; $("more").textContent = "Show " + rest + " more";
    share();
    $("words-h").focus({ preventScroll: true });
    $("words-h").scrollIntoView();
  }

  var base = location.href.replace(/[?#].*$/, "") + "#";
  function link(chosen, how) { var s = L.make(R.carry(page, chosen, how)); return s && base + s; }
  // The fullest version that fits an easy code: the whole passage, the paragraphs the words come from, or only their sentences.
  function fit(chosen) {
    for (var how = 0; how < 3; how++) { var u = link(chosen, how), c = u && Q.make(u, MOST); if (c) return { how: how, url: u, code: c }; }
    return null;
  }

  function share() {
    var chosen = page.items.filter(function (i) { return i.on; }), note = "", url = null, code = null, n;
    $("choose").replaceChildren(); $("copied").textContent = "";
    if (!chosen.length) note = "Tick a word to share this.";
    else if (chosen.length > L.MAX_GAPS) note = "A link holds up to " + L.MAX_GAPS + " words. Untick some.";
    else {
      var f = fit(chosen);
      if (f && !(whole && f.how)) {
        url = f.url; code = f.code;
        if (f.how) {
          note = "The whole passage is too long for a code that scans easily. This code and link carry only the " + (f.how === 1 ? "paragraphs" : "sentences") + " your words come from.";
          if (link(chosen, 0)) $("choose").append(button("Send the whole passage by link", function () { whole = true; share(); }));
        }
      } else {
        url = link(chosen, 0) || link(chosen, 1) || link(chosen, 2);
        note = url ? "This is too long for a code that scans easily. Share the link instead." : "This is too long for a link. Untick some words.";
        if (f) $("choose").append(button("Go back to the code", function () { whole = false; share(); }));
        else {
          for (n = chosen.length - 1; n > 0 && !fit(chosen.slice(0, n)); n--);
          if (n) $("choose").append(button("Use the first " + (n === 1 ? "word" : n + " words"), function () {
            chosen.slice(n).forEach(function (i) { i.on = i.box.checked = false; }); whole = false; share();
          }));
        }
      }
    }
    $("note").textContent = note; $("note").hidden = !note;
    $("links").hidden = !url; $("big").hidden = !code;
    $("code").replaceChildren(); $("board-code").replaceChildren();
    if (code) { $("code").append(svg(code)); $("board-code").append(svg(code)); }
    $("paper").textContent = $("board-title").textContent = page.title || "Scan to start";
    $("url").value = url || "";
    if (url) {
      $("try").href = url;
      $("classroom").href = "https://classroom.google.com/share?url=" + encodeURIComponent(url);   // a plain link: nothing loads from Google until it is pressed
    }
  }

  $("more").addEventListener("click", function () {
    var hid = Array.prototype.filter.call($("words").children, function (li) { return li.hidden; });
    hid.forEach(function (li) { li.hidden = false; });
    $("more").hidden = true; hid[0].querySelector("input").focus({ preventScroll: true });
  });
  $("make").addEventListener("click", make);
  $("passage").addEventListener("paste", function () { setTimeout(make, 0); });
  $("sample").addEventListener("click", function () { $("passage").value = SAMPLE; make(); });
  $("big").addEventListener("click", function () { $("board").showModal(); });
  $("board-close").addEventListener("click", function () { $("board").close(); });
  $("url").addEventListener("focus", function () { this.select(); });
  function byHand() {                                    // without https, or on an old iPad
    var ok = false;
    $("url").focus({ preventScroll: true }); $("url").setSelectionRange(0, $("url").value.length);
    try { ok = document.execCommand("copy"); } catch (e) { /* say so below */ }
    $("copied").textContent = ok ? "Copied. Paste it into Google Classroom or an email." : "Press and hold the link below to copy it.";
    if (ok) $("copy").focus({ preventScroll: true });
  }
  $("copy").addEventListener("click", function () {
    if (!navigator.clipboard) return byHand();           // old-ipad-ok
    navigator.clipboard.writeText($("url").value).then(function () { $("copied").textContent = "Copied. Paste it into Google Classroom or an email."; }, byHand);   // old-ipad-ok
  });
  if (navigator.share) {
    $("send").hidden = false;
    $("send").addEventListener("click", function () { navigator.share({ title: page.title || "Practice", url: $("url").value }).catch(function () { /* closed */ }); });
  }
  $("teach").hidden = false;
})();
