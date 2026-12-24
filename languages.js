// Every language the classroom games know about: one list, read by lang.js in the browser and by the tools in node.
// To add a language, add it here first with status "planned", then follow I18N.md. ES5 only (Safari 12).
//
// status  live     on the language switch; reviewed by a native speaker
//         review   on the switch; in use while a native speaker reviews it (pages say so in "For adults")
//         preview  reachable only through a ?lang=xx link, for the reviewer; not on the switch
//         planned  not selectable at all yet: nothing is written
// dir     "rtl" for Arabic, Hebrew, Urdu...: lang.js sets <html dir>, and pages must use CSS that flips (see I18N.md)
// clips   the Kokoro voice that records Primer's clips in this language (tools/record_primer_voice.py), or null:
//         Kokoro speaks only en, es, fr, hi, it, ja, pt-br and zh
// device  the speech-synthesis language to ask the device for when a line has no clip (or no clips exist)
// font    a note for the plan only: the devices' built-in fonts cover every script listed here
(function (root) {
  "use strict";
  var LANGUAGES = [
    { code: "en", english: "English", native: "English", status: "live", dir: "ltr", clips: "af_heart", device: "en-US" },
    { code: "es", english: "Spanish", native: "Español", status: "review", dir: "ltr", clips: "ef_dora", device: "es-MX" },
    // Brazilian Portuguese. The code is "pt" so it can be an HTML attribute name (data-pt); the voice asks for pt-BR.
    { code: "pt", english: "Portuguese (Brazil)", native: "Português (Brasil)", status: "preview", dir: "ltr", clips: "pf_dora", device: "pt-BR" },
    { code: "te", english: "Telugu", native: "తెలుగు", status: "planned", dir: "ltr", clips: null, device: "te-IN",
      font: "Kohinoor Telugu / Telugu Sangam MN on Apple devices" }
  ];
  var BY = {};
  LANGUAGES.forEach(function (l) { BY[l.code] = l; });
  var api = {
    list: LANGUAGES,
    get: function (code) { return BY[code] || null; },
    // can a page show this language at all (switch or link)?
    usable: function (code) { var l = BY[code]; return !!l && (l.status === "live" || l.status === "review" || l.status === "preview"); },
    // the languages offered on the switch
    offered: function () { return LANGUAGES.filter(function (l) { return l.status === "live" || l.status === "review"; }); }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CG_LANGUAGES = api;
})(typeof window !== "undefined" ? window : this);
