// English or Spanish, for the pages that have Spanish so far (Primer and Primer Practice). The choice stays on this device
// (browser storage "classroom-lang"); ?lang=es or ?lang=en in the address also sets it, so a teacher can share a Spanish link.
// Static text: an element with data-es="..." shows that text in Spanish, data-es-html="..." for text with <b> or links
// (this site's own markup only), data-es-label="..." for its aria-label. Scripts call L(english, spanish).
// Load it in <head> without defer, before the page's own scripts. ES5 only (Safari 12).
(function () {
  "use strict";
  var KEY = "classroom-lang", lang = "en";
  try {
    var m = /[?&]lang=(en|es)(&|$)/.exec(location.search);
    if (m) window.localStorage.setItem(KEY, m[1]);
    lang = window.localStorage.getItem(KEY) === "es" ? "es" : "en";
  } catch (e) { /* private mode: the address still decides for this visit */
    lang = /[?&]lang=es(&|$)/.test(location.search) ? "es" : "en";
  }
  window.CG_LANG = lang;
  document.documentElement.lang = lang;
  window.L = function (en, es) { return lang === "es" && es != null ? es : en; };

  function each(sel, f) { Array.prototype.forEach.call(document.querySelectorAll(sel), f); }
  function apply() {
    if (lang === "es") {
      each("[data-es]", function (e) { e.textContent = e.getAttribute("data-es"); });
      each("[data-es-html]", function (e) { e.innerHTML = e.getAttribute("data-es-html"); });
      each("[data-es-label]", function (e) { e.setAttribute("aria-label", e.getAttribute("data-es-label")); });
    }
    each("[data-lang-switch]", function (b) {
      var other = lang === "es" ? "en" : "es";
      b.textContent = other === "es" ? "Español" : "English";
      b.setAttribute("lang", other);
      b.addEventListener("click", function () {
        try { window.localStorage.setItem(KEY, other); } catch (e) { /* not stored: use the address */ }
        location.href = location.pathname + "?lang=" + other + location.hash;
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", apply); else apply();
})();
