// node tools/handout-test/test.js     The link (round trip, damage, size, accents, HTML), the rules, and the comparison with the app.
"use strict";
const assert = require("assert"), crypto = require("crypto"), fs = require("fs"), path = require("path"), { spawnSync } = require("child_process");
const R = require("../../handout/rules.js"), L = require("../../handout/link.js"), Q = require("../../handout/qr.js"), samples = require("./samples.js");
let n = 0; const test = (name, f) => { f(); n++; console.log("ok  " + name); };
const practice = (t, how = 0, all = false) => { const p = R.read(t); return R.carry(p, p.items.filter((i) => all || i.on), how); };
const trip = (p) => { const s = L.make(p); assert.ok(s, "made"); const o = L.open("#" + s); assert.deepStrictEqual(o, L.open(s, p)); return s; };
let seed = 11; const rnd = (k) => (seed = (seed * 48271) % 2147483647) % k;
const ABC = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

test("round trip: every test page, all three lengths, and every gap cuts at its own word", () => {
  for (const t of samples) for (const how of [0, 1, 2]) for (const all of [false, true]) {
    const p = practice(t, how, all); trip(p);
    const page = R.read(t), want = page.items.filter((i) => all || i.on);
    p.gaps.forEach((g, i) => {
      const s = p.text.slice(g.start, g.end);
      assert.strictEqual(s, want[i].sentence.text); assert.strictEqual(s.substr(g.at, g.word.length), g.word);
      assert.strictEqual(g.before >= 0, !!want[i].before); if (g.before >= 0) assert.ok(p.text.slice(g.before, g.start).startsWith(want[i].before.text));
    });
  }
});
test("accents, curly quotes, dashes, other alphabets, emoji and odd words survive", () => {
  const t = "Niño y Año\n\nThe café’s owner, José Muñoz, said “¡Olé!” on Monday. Scientists at the Zürich lab measured 3½ °C — not 4. " +
    "A naïve reader might think the word façade is French. The 日本 flag has one красный circle 🌞 on it. McDonald’s iPad uses DNA and a U.S. map. " +
    "Pneumonoultramicroscopicsilicovolcanoconiosis is a very long word for a lung disease.";
  const p = practice(t, 0, true); assert.ok(p.gaps.length >= 4); trip(p);
  for (const w of ["José Muñoz", "“¡Olé!”", "3½ °C —", "日本", "красный", "🌞", "iPad", "DNA", "Pneumonoultramicroscopicsilicovolcanoconiosis"]) assert.ok(p.text.includes(w), w);
});
test("HTML, scripts and hidden characters stay plain text, and the page never uses HTML from a link", () => {
  const bad = '<img src=x onerror=alert(1)> is a tag that loads pictures today. <script>alert("hi")</script> runs programs inside old pages. ' +
    "The javascript:alert(1) address opens windows without asking. A </textarea><svg onload=alert(2)> closes boxes early. Some &lt;b&gt; letters stay exactly the same. " +
    "Careful programs treat every stranger's message as plain writing. Browsers follow strict rules about where scripts live.";
  const p = practice(bad, 0, true); assert.ok(p.gaps.length >= 4); trip(p); assert.ok(p.text.includes("<script>alert(\"hi\")</script>"));
  assert.ok(!/[\u202e\u200b\u0000]/.test(R.clean("a\u202eb\u200bc\u0000d")));
  const evil = practice(samples[0]); evil.text = evil.text.replace("Plants", "Plant\u202e"); assert.strictEqual(L.make(evil), null);
  for (const f of ["play.js", "teach.js", "qr.js", "link.js", "rules.js"]) {
    const src = fs.readFileSync(path.join(__dirname, "../../handout", f), "utf8");
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|\beval\b|new Function|fetch\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie|sendBeacon/.test(src), f);
  }
});
test("damaged links: every cut, every one-letter change and 20,000 random links give null, never an error", () => {
  const s = L.make(practice(samples[0])); assert.ok(L.open(s)); let passed = 0, tried = 0;
  for (let i = 0; i < s.length; i++) if (L.open(s.slice(0, i)) || L.open(s.slice(i + 1))) passed++;
  for (let i = 0; i < s.length; i++) for (const c of ABC) if (c !== s[i]) { tried++; if (L.open(s.slice(0, i) + c + s.slice(i + 1))) passed++; }
  for (let i = 0; i + 1 < s.length; i++) if (s[i] !== s[i + 1]) { tried++; if (L.open(s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2))) passed++; }
  for (let i = 0; i < 20000; i++) { let t = "1"; for (let k = 5 + rnd(300); k > 0; k--) t += ABC[rnd(32)]; if (L.open(t)) passed++; }
  assert.strictEqual(passed, 0, passed + " of " + tried);
  for (const x of ["", "#", "#1", "about", "#" + "é".repeat(50), "%20%20", null, undefined, 5, {}, "2" + s.slice(1)]) assert.strictEqual(L.open(x), null);
});
test("made-up links with a right checksum still cannot break the page: bounded time and size, only checked values", () => {
  // the checksum is public, so copy its sum here and aim random bits at the reader itself
  const sum = (b) => { let a = 7, c = 13, o = ""; for (const x of b) { a = (a * 33 + x.charCodeAt(0)) % 1048573; c = (c + a) % 1048573; } for (let k = (a * 7 + c) % 1048573; o.length < 4; k = Math.floor(k / 32)) o += ABC[k % 32]; return o; };
  const real = L.make(practice(samples[0])); assert.strictEqual(sum(real.slice(5)), real.slice(1, 5));
  let opened = 0, slow = 0;
  const go = (b) => { const t = Date.now(), r = L.open("1" + sum(b) + b); slow = Math.max(slow, Date.now() - t);
    if (r) { opened++; assert.ok(r.text.length <= L.MAX_TEXT && r.gaps.length <= L.MAX_GAPS && r.text === R.clean(r.text)); r.gaps.forEach((g) => assert.ok(g.end <= r.text.length && r.text.slice(g.start, g.end).substr(g.at, g.word.length) === g.word)); } };
  for (let i = 0; i < 5000; i++) { let b = ""; for (let k = 6 + rnd(i % 50 ? 200 : 7900); k > 0; k--) b += ABC[rnd(32)]; go(b); }
  for (let i = 0; i < 3000; i++) { const k = 5 + rnd(real.length - 5); go(real.slice(5, k) + ABC[rnd(32)] + real.slice(k + 1)); }
  for (const c of ABC) go(c.repeat(7990));
  assert.ok(slow < 2000, slow + " ms"); console.log("      " + opened + " of 8,032 happened to open, all in bounds; slowest " + slow + " ms");
});
test("too long: refused, not cut", () => {
  const big = samples.join("\n").repeat(3), p = practice(big, 0); assert.ok(p.text.length > L.MAX_TEXT); assert.strictEqual(L.make(p), null);
  assert.strictEqual(L.open("1".repeat(200000)), null);
  const many = practice(samples.join("\n\n"), 2, true); assert.ok(many.gaps.length > L.MAX_GAPS); assert.strictEqual(L.make(many), null);
});
test("links survive lower case, O for 0, and I or L for 1", () => {
  const s = L.make(practice(samples[2])); assert.ok(L.open(s.toLowerCase())); assert.ok(L.open(s.replace(/0/g, "O").replace(/1/g, "l")));
});
test("name lines, directions, questions and credits never travel", () => {
  const p = practice("Name: Pat Example   Date: today\nDirections: Read the passage. Then answer the questions.\n\n" + samples[0].split("\n").join("\n\n") + "\n\n1. What do roots do?\nThey drink water.\n\n© 2026 Example Press. Teachers may copy this page.");
  assert.ok(p.gaps.length >= 6); for (const w of ["Pat", "Directions", "What do roots", "drink", "Example Press"]) assert.ok(!p.text.includes(w) && !p.title.includes(w), w);
});
test("frozen: the word list, and links made on 2026-12-31 still open", () => {
  const f = JSON.parse(fs.readFileSync(path.join(__dirname, "frozen.json"), "utf8"));
  assert.strictEqual(crypto.createHash("sha256").update(require("../../handout/words.js")).digest("hex"), f.words);
  for (const l of f.links) { const o = L.open(l.link); assert.ok(o); assert.strictEqual(o.text, l.text); assert.deepStrictEqual(o.gaps.map((g) => g.shown), l.words); }
});
test("codes: the whole link fits, and null when it cannot", () => {
  const s = "https://hapnesbitt.github.io/classroom-games/handout/#" + L.make(practice(samples[0])); const c = Q.make(s, 15); assert.ok(c && c.on.length === c.size);
  assert.strictEqual(Q.make(s + "A".repeat(4000)), null); assert.strictEqual(Q.make(s, 2), null);
});
test("Share to Google Classroom carries the whole link, # and all, and is a plain link", () => {
  const src = fs.readFileSync(path.join(__dirname, "../../handout/teach.js"), "utf8"), page = fs.readFileSync(path.join(__dirname, "../../handout/index.html"), "utf8");
  assert.ok(src.includes('"https://classroom.google.com/share?url=" + encodeURIComponent(url)'));
  assert.ok(!/apis\.google\.com|platform\.js/.test(page) && /connect-src 'none'/.test(page));
  for (const t of samples) { const url = "https://hapnesbitt.github.io/classroom-games/handout/#" + L.make(practice(t, 0)); assert.strictEqual(new URL("https://classroom.google.com/share?url=" + encodeURIComponent(url)).searchParams.get("url"), url); }
});
test("the app's picks: identical on all 22 pages", () => {
  const r = spawnSync("node", [path.join(__dirname, "compare.js")], { encoding: "utf8" }); console.log(r.stdout.trim().replace(/^/gm, "      ")); assert.strictEqual(r.status, 0);
});
console.log(n + " tests passed");
