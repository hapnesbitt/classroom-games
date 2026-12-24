// The page language, for the pages that have translations (Primer, Primer Practice and Winter I Spy so far). Languages and their status
// come from languages.js (load it first). The choice stays on this device (browser storage "classroom-lang"); ?lang=xx in
// the address also sets it, which is how a reviewer opens a "preview" language that is not on the switch yet.
// Static text: an element with data-xx="..." shows that text in language xx, data-xx-html="..." for text with <b> or links
// (this site's own markup only), data-xx-label="..." for its aria-label. Scripts call L(english, spanish) or
// L({ en: "...", es: "...", te: "..." }); a missing language falls back to English. See I18N.md.
// Load it in <head> without defer, after languages.js and before the page's own scripts. ES5 only (Safari 12).
(function () {
  "use strict";
  var KEY = "classroom-lang";
  var REG = window.CG_LANGUAGES || { get: function (c) { return c === "en" || c === "es" ? { code: c, native: c === "es" ? "Español" : "English", dir: "ltr" } : null; },
    usable: function (c) { return c === "en" || c === "es"; }, offered: function () { return [REG.get("en"), REG.get("es")]; } };
  var asked = /[?&]lang=([a-z]{2,3}(?:-[A-Za-z]{2,4})?)(&|$)/.exec(location.search), lang = "en", stored = null;
  try { stored = window.localStorage.getItem(KEY); } catch (e) { /* private mode */ }
  if (asked && REG.usable(asked[1])) { lang = asked[1]; try { window.localStorage.setItem(KEY, lang); } catch (e) { /* this visit only */ } }
  else if (stored && REG.usable(stored)) lang = stored;
  // the device's choice, and the language this page actually shows: a page lists what it has in <html data-langs="en es">,
  // and shows English (and says so to browsers and screen readers) when the chosen language is not among them
  var chosen = lang, has = (document.documentElement.getAttribute("data-langs") || "en es").split(/\s+/);
  if (has.indexOf(lang) < 0) lang = "en";
  var me = REG.get(lang) || REG.get("en");
  window.CG_LANG = lang;
  window.CG_LANG_CHOSEN = chosen;
  window.CG_LANG_INFO = me;
  document.documentElement.lang = lang;
  document.documentElement.dir = me.dir || "ltr";
  window.L = function (en, es) {
    if (en && typeof en === "object") return en[lang] != null ? en[lang] : en.en;
    return lang === "es" && es != null ? es : en;
  };

  function each(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
  function go(code) {
    try { window.localStorage.setItem(KEY, code); } catch (e) { /* not stored: the address carries it */ }
    // keep the page's other choices, such as ?pictures=christmas
    var rest = location.search.replace(/^\?/, "").split("&").filter(function (q) { return q && !/^lang=/.test(q); });
    location.href = location.pathname + "?" + rest.concat("lang=" + code).join("&") + location.hash;
  }
  function apply() {
    if (lang !== "en") {
      each("[data-" + lang + "]", function (e) { e.textContent = e.getAttribute("data-" + lang); });
      each("[data-" + lang + "-html]", function (e) { e.innerHTML = e.getAttribute("data-" + lang + "-html"); });
      each("[data-" + lang + "-label]", function (e) { e.setAttribute("aria-label", e.getAttribute("data-" + lang + "-label")); });
    }
    // only the languages this page really has, so no page offers a language it would show in English
    var offer = REG.offered().filter(function (l) { return has.indexOf(l.code) >= 0; });
    if (offer.every(function (l) { return l.code !== lang; })) offer.push(me);   // a preview language shows while chosen
    each("[data-lang-switch]", function (b) {
      if (offer.length <= 2) {                                                       // two languages: one button, the other one
        var other = offer.filter(function (l) { return l.code !== lang; })[0];
        if (!other) { b.hidden = true; return; }
        b.textContent = other.native;
        b.setAttribute("lang", other.code);
        b.addEventListener("click", function () { go(other.code); });
        return;
      }
      var sel = document.createElement("select");                                    // more: a list, each name in its own language
      sel.className = b.className;
      sel.setAttribute("aria-label", "Language / Idioma");
      offer.forEach(function (l) {
        var o = document.createElement("option");
        o.value = l.code; o.textContent = l.native; o.lang = l.code; o.selected = l.code === lang;
        sel.appendChild(o);
      });
      sel.addEventListener("change", function () { go(sel.value); });
      b.parentNode.replaceChild(sel, b);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply); else apply();
})();
