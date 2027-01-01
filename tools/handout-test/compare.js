// Compares web Handout's picks with the app's, sentence by sentence, on the app's test pages (pages.json: text and answers from the app).
//   node tools/handout-test/compare.js [-v]
//   1. the same blocks of lines the app found -> must be identical
//   2. the clean text, pasted as paragraphs   3. the lines as they stand on the page, as if copied from a PDF: differences are listed
"use strict";
const R = require("../../handout/rules.js"), pages = require("./pages.json"), verbose = process.argv.includes("-v");
const flat = (s) => s.replace(/[’]/g, "'").replace(/[“”]/g, '"');
const key = (i) => [i.word, i.shown, i.others.join("/"), i.before ? flat(i.before.text || i.before) : "", i.on].join(" | ");
function compare(name, make) {
  let pagesSame = 0, same = 0, appTotal = 0, webTotal = 0; const notes = [];
  for (const p of pages) {
    const got = make(p), want = p.items, w = new Map(want.map((i) => [flat(i.sentence), i])), g = new Map(got.map((i) => [flat(i.sentence.text), i]));
    appTotal += want.length; webTotal += got.length; let ok = true;
    for (const [s, i] of w) {
      if (!g.has(s)) { ok = false; notes.push(`${p.n}: app only: ${i.word} <- ${s}`); }
      else if (key(i) !== key(g.get(s))) { ok = false; notes.push(`${p.n}: differs: ${s}\n      app ${key(i)}\n      web ${key(g.get(s))}`); } else same++;
    }
    for (const [s, i] of g) if (!w.has(s)) { ok = false; notes.push(`${p.n}: web only: ${i.word} <- ${s}`); }
    if (ok) pagesSame++;
  }
  console.log(`${name}: ${pagesSame} of ${pages.length} pages identical; ${same} of ${appTotal} app gaps identical; web made ${webTotal}`);
  if (verbose) notes.forEach((n) => console.log("   " + n));
  return { pagesSame, notes };
}
const all = (bs) => { const i = R.items(R.fair(bs)); return i.length >= 4 ? i : []; };
const one = compare("1. app's blocks    ", (p) => all(p.blocks.map((l, n) => Object.assign(R.block(l), { count: l.length, foot: p.left.includes(n) }))));
compare("2. clean paragraphs", (p) => R.read(p.text.join("\n")).items);
compare("3. page line by line", (p) => R.read(p.blocks.map((b) => b.join("\n")).join("\n")).items);
if (require.main === module) process.exit(one.pagesSame === pages.length ? 0 : 1);
