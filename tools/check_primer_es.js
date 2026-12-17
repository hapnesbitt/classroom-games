// Checks that primer/topics.es.js matches primer/topics.js page for page: same topics, pictures, page types, answers,
// numbers and counts. Only the words may differ. Run: node tools/check_primer_es.js   (exit 1 and a list when not)
"use strict";
const path = require("path");
global.window = global;
require(path.join(__dirname, "..", "primer", "topics.js"));
require(path.join(__dirname, "..", "primer", "topics.es.js"));
const EN = window.PRIMER, ES = window.PRIMER_ES, bad = [];

// fields that must be identical (not words); "*" lists must have the same length, item by item
const SAME = ["id", "color", "cover", "art", "type", "min", "max", "value", "hook", "plain", "keep", "loop", "right", "bin", "swatch", "href"];
const WORDS = ["name", "title", "prompt", "label", "say", "sound", "done", "noun", "button", "first", "last", "notyet"];
function walk(a, b, where) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) { bad.push(where + ": " + (Array.isArray(b) ? b.length : typeof b) + " items, English has " + a.length); return; }
    a.forEach((x, i) => walk(x, b[i], where + "[" + i + "]"));
    return;
  }
  if (a && typeof a === "object") {
    if (!b || typeof b !== "object") { bad.push(where + ": missing"); return; }
    Object.keys(a).forEach((k) => {
      if (SAME.indexOf(k) >= 0) { if (a[k] !== b[k]) bad.push(where + "." + k + ": " + JSON.stringify(b[k]) + ", English has " + JSON.stringify(a[k])); }
      else if (WORDS.indexOf(k) >= 0) { if (typeof a[k] === "string" && !(typeof b[k] === "string" && b[k].trim())) bad.push(where + "." + k + ": no Spanish text"); }
      else walk(a[k], b[k], where + "." + k);
    });
    Object.keys(b).forEach((k) => { if (!(k in a) && ["done", "notyet"].indexOf(k) < 0) bad.push(where + "." + k + ": not in English"); });
    return;
  }
  if (typeof a === "string" && !(typeof b === "string" && b.trim())) bad.push(where + ": no Spanish text");
}
walk(EN, ES, "PRIMER_ES");
ES.forEach((t, i) => {
  if (!t.done) bad.push("PRIMER_ES[" + i + "].done: missing");
  t.pages.forEach((p, j) => { if (p.do.type === "order" && !p.do.notyet) bad.push("PRIMER_ES[" + i + "].pages[" + j + "].do.notyet: missing"); });
});
if (bad.length) { console.log(bad.length + " problem(s):\n  " + bad.join("\n  ")); process.exit(1); }
console.log("topics.es.js matches topics.js: " + ES.length + " topics, " + ES.reduce((n, t) => n + t.pages.length, 0) + " pages");
