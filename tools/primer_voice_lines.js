// Lists every sentence Primer can say, one JSON object per line: {"key": "...", "text": "..."}.
// Used by tools/record_primer_voice.py. When primer.js gains a new spoken line, add it here too
// (a line with no clip is still read, by the device's own voice).
// Run: node tools/primer_voice_lines.js        (another language: node tools/primer_voice_lines.js es)
"use strict";
const LANG = process.argv[2] || "en", ES = LANG === "es";
const path = require("path");
global.window = global;
require(path.join(__dirname, "..", "primer", "voice.js"));
if (LANG !== "en") require(path.join(__dirname, "..", "primer", "topics." + LANG + ".js"));
else require(path.join(__dirname, "..", "primer", "topics.js"));
const T = LANG !== "en" ? window.PRIMER_I18N[LANG] : window.PRIMER, V = window.PVOICE;
// the fixed lines below are English and Spanish for now (I18N.md phase 1 moves them to primer/messages.<lang>.js)
if (LANG !== "en" && !ES) { console.error("primer_voice_lines.js: fixed lines exist only in en and es so far"); process.exit(1); }
const L = (en, es) => (ES ? es : en);

const lines = [];
const add = (t) => { if (t) lines.push(t); };

// fixed lines in primer.js
add(L("Voice on. I will read to you.", "Voz encendida. Yo te leo."));
(ES ? ["¡Me gusta!", "Más, por favor.", "Alto, por favor.", "Necesito ayuda.", "Sí.", "No."]                // talk strip
  : ["I like it!", "More, please.", "Stop, please.", "I need help.", "Yes.", "No."]).forEach(add);
add(L("First tap a picture below.", "Primero toca un dibujo de abajo."));
add(L("Hmm, not there. Try another one.", "Mmm, ahí no. Prueba otro."));
add(L("All done!", "¡Listo!"));
add(L("Day! Your side of Earth faces the Sun.", "¡De día! Tu lado de la Tierra mira hacia el Sol."));              // HOOK.spin
add(L("Night. Your side of Earth faces away from the Sun.", "De noche. Tu lado de la Tierra le da la espalda al Sol."));
add(L("Brr! Water freezes into ice.", "¡Brr! El agua se congela y se hace hielo."));                                 // HOOK.water
add(L("Hot! Water boils and turns into steam.", "¡Qué calor! El agua hierve y se hace vapor."));
add(L("Water. Not too cold, not too hot.", "Agua. Ni muy fría ni muy caliente."));
for (let n = 1; n <= 20; n++) add(String(n));                      // DO.count says each number

T.forEach((t) => {
  add(t.done || "You read all about " + t.name.replace(/^My /, "your ") + "!");   // finish()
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
      add(d.notyet || "Not yet. Find the " + d.first + " one that is left.");
    }
    if (d.type === "sort") d.items.forEach((it) => { add(it.label + L(". Now tap where it goes.", ". Ahora toca dónde va.")); add(it.say); add(it.say + L(" All done!", " ¡Listo!")); });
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
