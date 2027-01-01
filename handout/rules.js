// From a pasted passage to practice: the Handout app's rules (Page.swift and Picker.swift) in plain JavaScript. No AI, no network.
// Change a rule only with the tests at hand: node tools/handout-test/test.js compares every sentence and word with the app's.
(function (root) {
  "use strict";
  var WORDS = typeof module !== "undefined" && module.exports ? require("./words.js") : root.HANDOUT_WORDS;
  var TICKED = 8, LINE = 80;          // LINE: letters on a usual printed line, to count lines in a paragraph pasted as one long line

  var rank = new Map(), job = new Map();
  WORDS.replace(/([a-z]+)([A-Z])/g, function (all, w, j) { job.set(w, { N: "n", V: "v", A: "a", X: "-", Q: "?" }[j]); rank.set(w, rank.size); return ""; });
  function place(w) { var r = rank.get(w.toLowerCase()); return r === undefined ? 99999 : r; }

  // ---- text ----

  // Plain text only: no control, hidden or direction-changing characters, one space at a time.
  function clean(s) {
    s = String(s).replace(/\r\n?|[\u2028\u2029\u000b\u000c]/g, "\n").replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\ufff0-\uffff]/g, "")
      .replace(/[\u0000-\u0009\u000e-\u001f\u007f-\u009f\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, " ").replace(/[\ud800-\udbff](?![\udc00-\udfff])/g, "")
      .replace(/(^|[^\ud800-\udbff])[\udc00-\udfff]/g, "$1");
    if (s.normalize) s = s.normalize("NFC");
    return s.split("\n").map(function (l) { return l.replace(/ +/g, " ").trim(); }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  var MARKER = /^\s*(?:[•·●▪◦\-–*]|\(?\d{1,2}[.)]|[A-Ha-h][.)])\s+/;
  var CREDIT = /©|(?:@|\(c\))\s?(?:19|20)\d\d\b|\bcopyright\s*(?:\(c\)|by\b|\d{4})|all rights reserved|permission to (?:reproduce|photocopy|copy|reprint)|may be (?:reproduced|photocopied)/i;
  var ADDRESS = /https?:|\bwww\.|\b[a-z0-9\-]+\.(?:com|org|net|gov|edu)\b/i;
  // Words that start an instruction to the student. "Look" and "Place" are left out: they start plenty of ordinary sentences.
  var ORDERS = new Set(("directions instructions answer read write draw circle name list compare explain describe color label use show study put complete " +
    "fill match underline choose solve discuss support think define tell check").split(" "));
  function trimPunct(s) { return s.replace(/^\p{P}+|\p{P}+$/gu, ""); }

  // Pasted lines to blocks: { lines, text, count }. The app sees where lines are on the page. Here a blank line ends a block, and so does a
  // short line, a numbered item, or a line that is a whole paragraph by itself. Lines cut to the width of a page (a PDF) are joined again.
  function blocks(pasted) {
    var out = [];
    clean(pasted).split(/\n\n+/).forEach(function (run) {
      var lines = run.split("\n").filter(Boolean), wide = lines.reduce(function (n, l) { return Math.max(n, l.length); }, 0), now = null;
      var cut = lines.length > 1 && wide <= 130;
      lines.forEach(function (l, i) {
        var p = lines[i - 1], low = /^[a-z]/.test(l), ends = p && /[.!?:]["”’)]?$/.test(p);
        var same = p && !MARKER.test(l) && (cut ? (p.length > 25 && p.length >= wide * (ends || now.length < 2 ? 0.7 : 0.5)) || (low && !ends) : low && !ends);
        if (same) now.push(l); else out.push(now = [l]);
      });
    });
    return out.map(block);
  }

  // One string that still knows where each printed line began.
  function block(lines) {
    var text = "", starts = [];
    lines.forEach(function (l) {
      l = l.trim();
      if (!l) return;
      if (/-$/.test(text) && /^\p{Ll}/u.test(l)) text = text.slice(0, -1);
      else if (text) text += " ";
      starts.push(text.length); text += l;
    });
    if (lines.length === 1) for (var n = LINE; n < text.length; n += LINE) starts.push(n);
    return { lines: lines, text: text, count: starts.length, first: starts.length > 1 ? starts[1] : text.length + 1 };
  }

  // [start, end) of every sentence, spaces after it included.
  function sentenceRanges(t) {
    var out = [], from = 0, re = /[.!?]["”’]?\s+(?=[A-Z0-9"“¿¡])/g, m;
    while ((m = re.exec(t))) { out.push([from, m.index + m[0].length]); from = m.index + m[0].length; }
    out.push([from, t.length]);
    return out;
  }

  function isFair(s) {
    var words = s.split(" ").filter(Boolean), start = /[\p{L}\p{N}]/u.exec(s);
    if (words.length < 4 || !start || /\p{Ll}/u.test(start[0]) || !/[.!"”]$/.test(s) || s.indexOf("_") >= 0 || ADDRESS.test(s)) return false;
    return !ORDERS.has(trimPunct(words[words[0].toLowerCase() === "then" ? 1 : 0].toLowerCase()));
  }

  // Sentences fair to practice from, in reading order: { text, block, at }, at = where it starts in the block's text.
  function fair(bs) {
    var out = [], answering = false;
    bs.forEach(function (b, number) {
      if (b.foot) return;
      var mark = MARKER.exec(b.text), skip = mark ? mark[0].length : 0, text = b.text.slice(skip);
      var parts = sentenceRanges(text).map(function (r) {
        var raw = text.slice(r[0], r[1]);
        return { text: raw.trim(), block: number, at: skip + r[0] + (raw.length - raw.replace(/^\s+/, "").length) };
      }).filter(function (p) { return p.text && p.text.toLowerCase().indexOf("did you know") !== 0; });   // a fact box's heading, not a question
      // A numbered item with a question in it is work for the student, all of it. What sits under it may be a student's answer.
      if (parts.some(function (p) { return /\?$/.test(p.text); })) { answering = true; return; }
      if (answering && (mark || b.count < 2)) return;
      if (b.count > 1) answering = false;
      // A credit line: leave out a short block, or the rest of a long one it has been glued to.
      var credited = parts.length;
      parts.some(function (p, i) { if (CREDIT.test(p.text)) { credited = i; return true; } return false; });
      if (credited < parts.length && b.count <= 3) return;
      // Directions are short. In a long block they have been glued to the passage, so leave out only the first line.
      var told = /^(directions|instructions)/i.test(text);
      if (told && b.count <= 3) return;
      parts.slice(0, credited).forEach(function (p) { if (isFair(p.text) && !(told && p.at < b.first)) out.push(p); });
    });
    return out;
  }

  // The first short line that reads like a heading, or "".
  function title(bs) {
    for (var i = 0; i < bs.length && i < 8; i++) {
      var t = bs[i].text;
      if (bs[i].count === 1 && t.length >= 5 && t.length <= 60 && t.indexOf("_") < 0 && !/[.,:?]$/.test(t) && !MARKER.test(t) && !CREDIT.test(t) && !ADDRESS.test(t) &&
          !/\b(name|date|period|class|lesson)\b/i.test(t)) return t;
    }
    return "";
  }

  // ---- words ----

  var DULL = new Set(("be have do make makes get go say may can will other many more most some such own same thing things called call very only one two three four " +
    "is are was were has had did each every use used uses another others someone").split(" "));

  // Words missing from the list are mostly school subject words, so they count as nouns unless their ending says otherwise.
  function kind(w) {
    var j = job.get(w);
    if (j && j !== "?") return j;
    if (/ly$/.test(w)) return "-";
    if (/(ed|ing|ates|izes)$/.test(w)) return "v";
    return /(ous|ic|al|ful|less|able|ive)$/.test(w) ? "a" : "n";
  }
  function lower(s) { return s.toLowerCase().split(/[^\p{L}\p{M}]+/u); }

  // Nouns, verbs and adjectives that appear exactly once in the sentence.
  function candidates(s) {
    var all = lower(s), out = [], re = /[\p{L}\p{N}]+(?:[’'\-][\p{L}]+)*/gu, m, n = 0;
    while ((m = re.exec(s))) {
      // "Earth’s" gives Earth; joined words like "low-waste" are left alone.
      var w = m[0].replace(/[’']s$/, ""), k = w.toLowerCase(), j = kind(k), first = n++ === 0;
      if (j === "-" || k.length <= 2 || !/^\p{L}+$/u.test(k) || DULL.has(k) || all.filter(function (x) { return x === k; }).length !== 1) continue;
      var ending = /s$/.test(k) && !/ss$/.test(k) ? "s" : j === "v" && /ed$/.test(k) ? "ed" : j === "v" && /ing$/.test(k) ? "ing" : "";
      out.push({ text: w, at: m.index, part: j, kind: j + "|" + ending, isName: !first && /^\p{Lu}/u.test(w) });
    }
    return out;
  }
  function shared(a, b) { var n = 0; while (n < a.length && n < b.length && a[n] === b[n]) n++; return n; }

  // One gap for each sentence it can: { id, sentence, word, at, shown, others, before, on }. The word is the one least common in children's books.
  function items(sentences) {
    if (sentences.length < 4) return [];
    var used = new Set(), picked = [], names = new Set();
    sentences.forEach(function (s, i) {
      var best = null;
      candidates(s.text).forEach(function (w) {
        if (used.has(w.text.toLowerCase())) return;
        var d = best ? place(w.text) - place(best.text) : 1;
        if (d > 0 || (d === 0 && w.text.length > best.text.length)) best = w;
      });
      if (best) { used.add(best.text.toLowerCase()); picked.push({ i: i, w: best }); }
    });
    // A name at the start of a sentence looks like any first word, so look for it elsewhere on the page too.
    picked.forEach(function (p) { if (p.w.isName) names.add(p.w.text); });
    sentences.forEach(function (s) {
      s.text.split(" ").filter(Boolean).slice(1).map(trimPunct).forEach(function (w) { if (/^\p{Lu}/u.test(w)) names.add(w); });
    });
    function show(w) { return names.has(w.text) ? w.text : w.text.toLowerCase(); }
    var keep = new Set(picked.map(function (p, n) { return { i: p.i, n: n, r: place(p.w.text) }; })
      .sort(function (a, b) { return b.r - a.r || a.n - b.n; }).slice(0, TICKED).map(function (p) { return p.i; }));
    var out = [];
    picked.forEach(function (p) {
      var s = sentences[p.i], here = new Set(lower(s.text)), me = p.w.text.toLowerCase();
      // Not in this sentence, and not a cousin of the answer (scholar, scholars).
      var rest = picked.filter(function (o) { return o.i > p.i; }).concat(picked.filter(function (o) { return o.i < p.i; })).map(function (o) { return o.w; })
        .filter(function (o) { var k = o.text.toLowerCase(); return !here.has(k) && shared(k, me) < 5; });
      var others = [];
      rest.filter(function (o) { return o.kind === p.w.kind; }).concat(rest.filter(function (o) { return o.part === p.w.part; }), rest)
        .forEach(function (o) { if (others.length < 2 && others.indexOf(show(o)) < 0) others.push(show(o)); });
      if (others.length < 2) return;
      var b = p.i > 0 && sentences[p.i - 1].block === s.block ? sentences[p.i - 1] : null;
      out.push({ id: p.i, sentence: s, word: p.w.text, at: p.w.at, shown: show(p.w), others: others, before: b, on: keep.has(p.i) });
    });
    return out;
  }

  // Everything at once. Fewer than four gaps is not practice, as in the app. A link (link.js) holds sentences up to 1000 letters and words up to 40.
  function read(pasted) {
    var bs = blocks(pasted), all = items(fair(bs)).filter(function (i) {
      return i.sentence.text.length <= 1000 && [i.word].concat(i.others).every(function (w) { return w.length <= 40; });
    });
    return { blocks: bs, title: title(bs), items: all.length >= 4 ? all : [] };
  }

  // What a link carries: { title, part, text, gaps } for link.js. how: 0 every paragraph with a fair sentence in it, 1 only the paragraphs the chosen
  // words come from, 2 only their sentences and the ones just before. Questions, directions, name lines and credits never travel.
  function carry(page, chosen, how) {
    var lines = [], gaps = [], length = 0, blockOf = function (i) { return i.sentence.block; };
    page.blocks.forEach(function (b, n) {
      var mine = chosen.filter(function (i) { return blockOf(i) === n; });
      if (!(how ? mine : page.items.filter(function (i) { return blockOf(i) === n; })).length) return;
      var mark = MARKER.exec(b.text), spans = [[mark ? mark[0].length : 0, b.text.length]];
      if (how === 2) {
        spans = [];
        mine.forEach(function (i) {
          var from = (i.before || i.sentence).at, to = i.sentence.at + i.sentence.text.length, last = spans[spans.length - 1];
          if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to); else spans.push([from, to]);
        });
      }
      spans.forEach(function (s) {
        mine.forEach(function (i) {
          var at = i.sentence.at;
          if (at < s[0] || at >= s[1]) return;
          gaps.push({ start: length + at - s[0], end: length + at - s[0] + i.sentence.text.length, before: i.before ? length + i.before.at - s[0] : -1,
            at: i.at, word: i.word, shown: i.shown, others: i.others });
        });
        lines.push(b.text.slice(s[0], s[1])); length += s[1] - s[0] + 1;
      });
    });
    return { title: page.title, part: how > 0, text: lines.join("\n"), gaps: gaps };
  }

  var api = { TICKED: TICKED, clean: clean, blocks: blocks, block: block, fair: fair, title: title, items: items, read: read, carry: carry };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HandoutRules = api;
})(typeof window !== "undefined" ? window : this);
