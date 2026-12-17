// Primer's recorded voice: how a line of text maps to its clip file.
// Shared by primer.js (in the browser) and tools/primer_voice_lines.js (which lists every line to record),
// so both always split and name sentences the same way. ES2018, no lookbehind (Safari 12).
(function (root) {
  "use strict";
  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  // A sentence ends at . ! or ? (plus any closing quote) when the next word starts with a capital or a digit
  // (in Spanish also ¡, ¿ or an accented capital).
  // So "T. rex ate meat." stays one sentence, and "Plants. T. rex ate meat." is two.
  function split(text) {
    const s = norm(text), out = [];
    let start = 0;
    for (let i = 0; i < s.length; i++) {
      if (".!?".indexOf(s[i]) < 0) continue;
      let j = i + 1;
      while (j < s.length && ".!?\"'’”)".indexOf(s[j]) >= 0) j++;
      if (j < s.length && s[j] === " " && /[A-Z0-9"“¡¿ÁÉÍÓÚÑ]/.test(s[j + 1] || "")) {
        out.push(s.slice(start, j)); start = j + 1; i = j;
      }
    }
    if (start < s.length) out.push(s.slice(start));
    return out.filter((x) => x);
  }
  // FNV-1a over UTF-16 code units, 8 hex digits: the clip's file name.
  function key(sentence) {
    const s = norm(sentence);
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ("0000000" + h.toString(16)).slice(-8);
  }
  root.PVOICE = { split: split, key: key, norm: norm };
})(typeof window !== "undefined" ? window : this);
