// Lists every sentence Primer can say, one JSON object per line: {"key": "...", "text": "..."}.
// Used by tools/record_primer_voice.py. When primer.js gains a new spoken line, add it here too
// (a line with no clip is still read, by the device's own voice).
// Run: node tools/primer_voice_lines.js
"use strict";
const path = require("path");
global.window = global;
require(path.join(__dirname, "..", "primer", "voice.js"));
require(path.join(__dirname, "..", "primer", "topics.js"));
const T = window.PRIMER, V = window.PVOICE;

const lines = [];
const add = (t) => { if (t) lines.push(t); };

// fixed lines in primer.js
add("Voice on. I will read to you.");
["I like it!", "More, please.", "Stop, please.", "I need help.", "Yes.", "No."].forEach(add);   // talk strip
add("First tap a picture below.");
add("Hmm, not there. Try another one.");
add("All done!");
add("Day! Your side of Earth faces the Sun.");                    // HOOK.spin
add("Night. Your side of Earth faces away from the Sun.");
add("Brr! Water freezes into ice.");                               // HOOK.water
add("Hot! Water boils and turns into steam.");
add("Water. Not too cold, not too hot.");
for (let n = 1; n <= 20; n++) add(String(n));                      // DO.count says each number

T.forEach((t) => {
  add("You read all about " + t.name.replace(/^My /, "your ") + "!");   // finish()
  t.pages.forEach((p) => {
    const d = p.do;
    add(p.title + ". " + p.facts.join(" ") + " " + d.prompt);       // page read aloud
    p.facts.forEach(add);
    add(d.prompt);
    (d.steps || []).forEach(add);
    add(d.done);
    (d.options || []).forEach((o) => { add(o.label); add(o.say); });
    if (d.type === "order") {
      d.items.forEach((it) => add(it.label));
      add("Not yet. Find the " + d.first + " one that is left.");
    }
    if (d.type === "sort") d.items.forEach((it) => { add(it.label + ". Now tap where it goes."); add(it.say); add(it.say + " All done!"); });
    (d.parts || []).forEach((x) => add(x.say));
    (d.animals || []).forEach((a) => add(a.say));
    (d.found || []).forEach((m) => { add(m); add(m + " " + d.done); });
  });
});

const seen = new Set();
lines.forEach((l) => V.split(l).forEach((s) => {
  const k = V.key(s);
  if (!seen.has(k)) { seen.add(k); process.stdout.write(JSON.stringify({ key: k, text: V.norm(s) }) + "\n"); }
}));
