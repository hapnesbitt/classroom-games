// A whole practice in the part of a link after the #. Browsers do not send that part to the server, and nothing is stored.
//
// The link: "1" (this version), 4 check letters, then the practice. Letters are 0-9 and A-Z without I, L, O and U, so a QR code can use its
// tighter alphabet and a mistyped letter is caught. The practice is the text, squeezed with an arithmetic coder that knows the word list
// (words.js, common words cost less, words already used cost least), then the gaps as places in that text. About 11 bits a word.
//
// FROZEN once links are in use: the word list, EXTRA, the starting counts (KIND0, CHAR0) and every number below. Change any of them only by
// adding a version "2" and keeping this one for reading old links. tools/handout-test/test.js holds links that must always open.
//
// A link can come from anyone. open() takes text of limited length, reads plain text and numbers only, checks every number, and gives null for
// anything damaged. The page puts the text on screen with textContent, never as HTML.
(function (root) {
  "use strict";
  var node = typeof module !== "undefined" && module.exports;
  var WORDS = node ? require("./words.js") : root.HANDOUT_WORDS, clean = (node ? require("./rules.js") : root.HandoutRules).clean;

  var VERSION = "1", ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  var MAX_LINK = 8000, MAX_TEXT = 12000, MAX_GAPS = 40, MAX_SENTENCE = 1000, MAX_WORD = 40, MAX_TITLE = 60;

  // ---- what the coder knows before it starts ----

  var EXTRA = { a: 9000, i: 1200, s: 2500, t: 500, d: 60, ll: 60, re: 60, ve: 60, m: 60 };   // not in the list: single letters and the ends of "it's", "don't"
  var SPELL = 9000, SEEN = 5000;                                                        // weight of a word not in the list, and of each earlier use
  var list = [], start = [], place = new Map(), sum = 0;
  function addWord(w, f) { place.set(w, list.length); list.push(w); start.push(sum); sum += f; }
  addWord("", SPELL);
  Object.keys(EXTRA).forEach(function (w) { addWord(w, EXTRA[w]); });
  WORDS.replace(/([a-z]+)[A-Z]/g, function (all, w) { if (!place.has(w)) addWord(w, Math.max(4, Math.floor(60000 / (list.length + 12)))); return ""; });
  start.push(sum);
  // Letter pairs in the list, for spelling out other words. 0 is the start or the end of a word, 1 to 26 a to z.
  var pairs = [];
  for (var i = 0; i < 27; i++) { pairs.push([]); for (var k = 0; k < 27; k++) pairs[i].push(3); }
  list.forEach(function (w, n) { if (n > 9) for (var p = 0, c = 0; c <= w.length; c++) { var q = c < w.length ? w.charCodeAt(c) - 96 : 0; pairs[p][q]++; p = q; } });

  // What comes before: 0 a new line, 1 a word, 2 . ! ?, 3 , ; :, 4 ' or -, 5 a digit, 6 a space, 7 anything else.
  var CLASS = { "\n": 0, ".": 2, "!": 2, "?": 2, ",": 3, ";": 3, ":": 3, "'": 4, "’": 4, "-": 4, " ": 6 };
  function classOf(ch) { var c = CLASS[ch]; return c !== undefined ? c : ch >= "0" && ch <= "9" ? 5 : 7; }
  // What comes next: a space and a word, a word, one other character, the end. Counted on our 20 test pages.
  var KIND0 = [[1, 60, 8, 1], [520, 6, 90, 1], [190, 1, 50, 30], [110, 1, 6, 1], [2, 70, 4, 1], [6, 4, 40, 1], [1, 10, 90, 1], [6, 40, 40, 2]];
  var CHARS = "\n .,!?:;'’\"“”()-–—/0123456789%$&+=*°©#@<>[]{}_|\\~^`½¼¾×éáíóúñüÉÁÍÓÚÑÜ¿¡èêëàâçôûîïöäßœæ•…‘";
  var CHAR0 = "4 6 50 26 2 2 3 2 9 5 3 3 3 2 2 8 1 2 1 7 7 5 3 3 3 2 2 2 4";   // the first ones; every other character starts at 1

  // ---- arithmetic coder: whole numbers only, so every device gets the same answer ----

  var TOP = 4294967296, HALF = 2147483648, QUARTER = 1073741824;
  function Writer() { this.low = 0; this.high = TOP - 1; this.wait = 0; this.n = 0; this.acc = 0; this.out = ""; }
  Writer.prototype.bit = function (b) { this.acc = this.acc * 2 + b; if (++this.n === 5) { this.out += ABC[this.acc]; this.n = this.acc = 0; } };
  Writer.prototype.put = function (b) { this.bit(b); for (; this.wait > 0; this.wait--) this.bit(1 - b); };
  Writer.prototype.code = function (from, to, total) {
    var r = this.high - this.low + 1;
    this.high = this.low + Math.floor(r * to / total) - 1; this.low += Math.floor(r * from / total);
    for (;;) {
      if (this.high < HALF) this.put(0);
      else if (this.low >= HALF) { this.put(1); this.low -= HALF; this.high -= HALF; }
      else if (this.low >= QUARTER && this.high < HALF + QUARTER) { this.wait++; this.low -= QUARTER; this.high -= QUARTER; }
      else break;
      this.low *= 2; this.high = this.high * 2 + 1;
    }
  };
  Writer.prototype.end = function () { this.wait++; this.put(this.low < QUARTER ? 0 : 1); while (this.n) this.bit(0); return this.out; };

  function Reader(s) { this.s = s; this.at = 0; this.low = 0; this.high = TOP - 1; this.v = 0; for (var i = 0; i < 32; i++) this.v = this.v * 2 + this.bit(); }
  Reader.prototype.bit = function () { var i = this.at++, c = Math.floor(i / 5); return c < this.s.length ? (ABC.indexOf(this.s[c]) >> (4 - i % 5)) & 1 : 0; };
  Reader.prototype.peek = function (total) { var r = this.high - this.low + 1; return Math.min(total - 1, Math.floor(((this.v - this.low + 1) * total - 1) / r)); };
  Reader.prototype.code = function (from, to, total) {
    var r = this.high - this.low + 1;
    this.high = this.low + Math.floor(r * to / total) - 1; this.low += Math.floor(r * from / total);
    for (;;) {
      if (this.low >= HALF) { this.low -= HALF; this.high -= HALF; this.v -= HALF; }
      else if (this.low >= QUARTER && this.high < HALF + QUARTER) { this.low -= QUARTER; this.high -= QUARTER; this.v -= QUARTER; }
      else if (this.high >= HALF) break;
      this.low *= 2; this.high = this.high * 2 + 1; this.v = this.v * 2 + this.bit();
    }
  };

  // ---- the same steps for writing and reading: each takes the value (or nothing, when reading) and gives the value ----

  function Coder(io) {
    this.io = io; this.write = io instanceof Writer; this.uses = []; this.used = new Map(); this.list = list.slice(); this.place = new Map(); this.total = sum;
    this.kinds = KIND0.map(function (r) { return r.slice(); });
    var first = CHAR0.split(" ").map(Number);
    this.chars = CHARS.split("").map(function (c, i) { return i < first.length ? first[i] * 2 : 1; }).concat(2);    // the last one: a character not listed
    this.cases = [[2, 40, 1], [60, 3, 1], [80, 1, 1], [2, 30, 1], [1, 1, 20]];
  }
  Coder.prototype.number = function (v, n) {             // 0 to n - 1, all as likely
    if (n <= 1) return 0;
    if (!this.write) v = this.io.peek(n);
    this.io.code(v, v + 1, n); return v;
  };
  Coder.prototype.pick = function (v, f, step) {         // by counts, which grow with use
    var total = 0, from = 0, i;
    for (i = 0; i < f.length; i++) total += f[i];
    if (this.write) for (i = 0; i < v; i++) from += f[i];
    else { var t = this.io.peek(total); for (v = 0; from + f[v] <= t; v++) from += f[v]; }
    this.io.code(from, from + f[v], total); if (step) f[v] += step;
    return v;
  };
  Coder.prototype.placeOf = function (w) { var p = place.get(w); return p !== undefined ? p : this.place.get(w); };
  // A lower case word of a to z. Its share of the whole is its place in the list plus its earlier uses.
  Coder.prototype.word = function (w) {
    var self = this, p = 0, u, i, from, size;
    function weight(n) { return n < list.length ? start[n + 1] - start[n] : 0; }
    function before(n) { var b = n < list.length ? start[n] : sum; for (i = 0; i < self.uses.length; i++) if (self.uses[i].p < n) b += self.uses[i].n * SEEN; return b; }
    if (this.write) { p = this.placeOf(w); if (p === undefined) p = 0; }
    else {
      var t = this.io.peek(this.total), a = 0, b = this.list.length - 1;
      while (a < b) { var mid = (a + b + 1) >> 1; if (before(mid) <= t) a = mid; else b = mid - 1; }
      p = a;
    }
    u = this.used.get(p); from = before(p); size = weight(p) + (u ? u.n * SEEN : 0);
    this.io.code(from, from + size, this.total);
    if (p === 0) {
      var prev = 0, s = "";
      for (i = 0; i <= MAX_WORD; i++) {
        var q = this.pick(this.write ? (i < w.length ? w.charCodeAt(i) - 96 : 0) : 0, pairs[prev], 0);
        if (!q) break;
        s += String.fromCharCode(96 + q); prev = q;
      }
      if (!s || s.length > MAX_WORD) throw new Error("word");
      w = s; p = this.placeOf(w);
      if (p === undefined) { p = this.list.length; this.list.push(w); this.place.set(w, p); }
    } else w = this.list[p];
    u = this.used.get(p);
    if (!u) { u = { p: p, n: 0, c: 0 }; this.used.set(p, u); this.uses.push(u); }
    u.n++; this.total += SEEN; this.last = u;
    return w;
  };
  Coder.prototype.text = function (s, max) {
    var out = "", cls = 0, fresh = true, tokens = this.write ? split(s, this) : null, n = 0, t, kind, w, c, ch, i;
    for (;;) {
      t = tokens && tokens[n++];
      kind = this.pick(t ? t.kind : 3, this.kinds[cls], 12);
      if (kind === 3) return out;
      if (kind < 2) {
        w = this.word(t && t.word.toLowerCase());
        c = this.pick(t ? caseOf(t.word) : 0, this.cases[fresh ? 0 : 1 + this.last.c], 6);
        if (!fresh) this.last.c = c + 1;
        out += (kind ? "" : " ") + (c === 2 ? w.toUpperCase() : c === 1 ? w[0].toUpperCase() + w.slice(1) : w);
        cls = 1; fresh = false;
      } else {
        i = this.pick(t ? (CHARS.indexOf(t.ch) + 1 || CHARS.length + 1) - 1 : 0, this.chars, 6);
        if (i < CHARS.length) ch = CHARS[i];
        else { i = this.number(t ? t.ch.codePointAt(0) : 0, 0x110000); if (i >= 0xd800 && i < 0xe000) throw new Error("character"); ch = String.fromCodePoint(i); }
        out += ch; cls = classOf(ch);
        if (cls === 0 || cls === 2) fresh = true; else if (cls === 3 || cls === 5) fresh = false;
      }
      if (out.length > max) throw new Error("long");
    }
  };

  function caseOf(w) { return w === w.toLowerCase() ? 0 : w.length > 1 && w === w.toUpperCase() ? 2 : 1; }
  // Text to words and single characters. A word not in the list is cut in two when both parts are (collect|s, top|soil): cheaper than spelling.
  function split(s, coder) {
    var out = [], re = /( ?)([A-Z]?[a-z]+|[A-Z]+(?![a-z]))|[^]/gu, m, seen = new Set();
    while ((m = re.exec(s))) {
      if (!m[2]) { out.push({ kind: 2, ch: m[0] }); continue; }
      for (var w = m[2], first = true; w; first = false) {
        var piece = w.slice(0, MAX_WORD), low = piece.toLowerCase();
        if (coder.placeOf(low) === undefined && !seen.has(low) && caseOf(piece) < 2) {
          var best = 1e9, cut = 0;
          for (var i = 3; i < low.length; i++) {
            var a = place.get(low.slice(0, i)), b = place.get(low.slice(i));
            if (a !== undefined && b !== undefined && a + b < best) { best = a + b; cut = i; }
          }
          if (cut) piece = piece.slice(0, cut); else seen.add(low);
        }
        out.push({ kind: first && m[1] ? 0 : 1, word: piece }); w = w.slice(piece.length);
      }
    }
    return out;
  }

  // ---- a practice: { title, part, text, gaps: [{ start, end, before, at, word, shown, others }] } ----
  // text holds paragraphs, one a line. part: true when it is only some sentences of the page. Every number is a place in text.

  function letters(s) { var re = /[\p{L}\p{M}]+/gu, out = [], m; while ((m = re.exec(s))) out.push({ at: m.index, text: m[0] }); return out; }

  function practice(c, p) {
    var r = { title: c.text(p && p.title, MAX_TITLE), part: !!c.number(p && p.part ? 1 : 0, 2) };
    r.text = c.text(p && p.text, MAX_TEXT);
    var count = c.number(p && p.gaps.length - 1, MAX_GAPS) + 1, last = 0, size = r.text.length;
    r.gaps = [];
    for (var n = 0; n < count; n++) {
      var g = p && p.gaps[n], o = {};
      o.start = last + c.number(g && g.start - last, size - last + 1); last = o.start;
      o.end = o.start + c.number(g && g.end - g.start, Math.min(MAX_SENTENCE, size - o.start) + 1);
      o.before = c.number(g && g.before >= 0 ? 1 : 0, 2) ? o.start - c.number(g && g.start - g.before, Math.min(MAX_SENTENCE, o.start) + 1) : -1;
      var ws = letters(r.text.slice(o.start, o.end));
      if (!ws.length) throw new Error("no words");
      var w = ws[c.number(g && ws.map(function (x) { return x.at; }).indexOf(g.at), ws.length)];
      o.at = w.at; o.word = w.text;
      o.shown = c.number(g && g.shown !== g.word ? 1 : 0, 2) ? o.word.toLowerCase() : o.word;
      o.others = [c.text(g && g.others[0], MAX_WORD), c.text(g && g.others[1], MAX_WORD)];
      r.gaps.push(o);
    }
    return r;
  }

  function good(p) {
    return p.text === clean(p.text) && p.title === clean(p.title) && p.title.indexOf("\n") < 0 && p.gaps.every(function (g) {
      var s = p.text.slice(g.start, g.end), b = g.before < 0 ? "" : p.text.slice(g.before, g.start), three = new Set([g.shown].concat(g.others).map(function (w) { return w.toLowerCase(); }));
      return s && s === s.trim() && (s + b).indexOf("\n") < 0 && three.size === 3 && g.others.every(function (w) { return /^[\p{L}\p{M}]+$/u.test(w); });
    });
  }

  function check(s) {                                    // 20 bits, as 4 letters
    var a = 7, b = 13;
    for (var i = 0; i < s.length; i++) { a = (a * 33 + s.charCodeAt(i)) % 1048573; b = (b + a) % 1048573; }
    for (var n = (a * 7 + b) % 1048573, out = ""; out.length < 4; n = Math.floor(n / 32)) out += ABC[n % 32];
    return out;
  }

  // The part of the link after the #, or null when it cannot be carried.
  function make(p) {
    try {
      if (!good(p) || p.gaps.length < 1 || p.gaps.length > MAX_GAPS) return null;
      var w = new Writer(); practice(new Coder(w), p);
      var body = w.end().replace(/0+$/, ""), s = VERSION + check(body) + body;
      return s.length <= MAX_LINK && JSON.stringify(open(s)) === JSON.stringify(open(s, p)) ? s : null;
    } catch (e) { return null; }
  }
  // The practice in a link, or null when the link is damaged, cut short, too long or not ours. With a second value: that practice, in the same shape.
  function open(s, p) {
    if (p) return { title: p.title, part: !!p.part, text: p.text, gaps: p.gaps.map(function (g) { return { start: g.start, end: g.end, before: g.before, at: g.at, word: g.word, shown: g.shown, others: g.others.slice() }; }) };
    if (typeof s !== "string" || s.length > MAX_LINK + 100) return null;
    s = s.replace(/^#/, "").toUpperCase().replace(/[IL]/g, "1").replace(/O/g, "0");
    if (s[0] !== VERSION || s.length < 10 || !/^[0-9A-HJKMNP-TV-Z]+$/.test(s) || check(s.slice(5)) !== s.slice(1, 5)) return null;
    try { var r = practice(new Coder(new Reader(s.slice(5))), null); return good(r) ? r : null; } catch (e) { return null; }
  }

  var api = { make: make, open: open, MAX_GAPS: MAX_GAPS, MAX_TEXT: MAX_TEXT, MAX_SENTENCE: MAX_SENTENCE, MAX_LINK: MAX_LINK };
  if (node) module.exports = api; else root.HandoutLink = api;
})(typeof window !== "undefined" ? window : this);
