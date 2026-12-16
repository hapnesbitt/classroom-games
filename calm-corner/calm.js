// Calm corner (web version of the Calm Corner iOS app, 2026-12-12): breathing, 5-4-3-2-1, feelings, in my control.
// Same words and timings as calm-corner-ios CalmCorner/*.swift. No sound, no score, no storage, no network.
"use strict";
const SMALL = 0.55;
const ANIMALS = {
  lion: { name: "Lion breath", face: "🦁",
    howTo: ["Breathe in through your nose.", "Open your mouth wide. Stick out your tongue.", "Breathe out with a quiet roar."],
    cycle: [["Breathe in through your nose.", 4, 1], ["Open your mouth. Stick out your tongue. Breathe out with a quiet roar.", 5, SMALL]] },
  bunny: { name: "Bunny breath", face: "🐰",
    howTo: ["Take 3 quick sniffs in through your nose.", "Then let out one long breath."],
    cycle: [["Quick sniff in. One.", 1, 0.7], ["Quick sniff in. Two.", 1, 0.85], ["Quick sniff in. Three.", 1, 1], ["Now one long breath out.", 5, SMALL]] },
  bee: { name: "Bumblebee breath", face: "🐝",
    howTo: ["Breathe in through your nose.", "Close your lips. Hum while you breathe out.", "Feel the buzz."],
    cycle: [["Breathe in through your nose.", 4, 1], ["Hum while you breathe out. Mmmm.", 6, SMALL]] },
};
const $ = (id) => document.getElementById(id);
const sections = ["rainbow", "home", "pick", "howto", "breathe", "done", "ground", "feel", "control"];
let current = null, timer = null;

function show(id) { for (const s of sections) $(s).hidden = s !== id; $("tohome").hidden = id === "home"; const h = $(id).querySelector("h2, .words"); if (h) { h.tabIndex = -1; h.focus(); } }

function choose(key) {
  current = ANIMALS[key];
  $("howto-h").textContent = current.name;
  $("steps").replaceChildren(...current.howTo.map((t) => Object.assign(document.createElement("li"), { textContent: t })));
  show("howto");
}

function run() {
  const cycles = Math.min(5, Math.max(1, parseInt($("cycles").value, 10) || 3));
  const steps = Array.from({ length: cycles }, () => current.cycle).flat();
  const per = current.cycle.length;
  const shape = $("shape");
  $("face").textContent = current.face;
  shape.style.transitionDuration = "0s"; shape.style.transform = `scale(${SMALL})`;
  show("breathe");
  let i = 0;
  const next = () => {
    if (i >= steps.length) { timer = null; $("done-h").textContent = "Nice job!"; show("done"); return; }
    const [words, secs, size] = steps[i];
    $("words").textContent = words;
    $("count").textContent = `Breath ${Math.floor(i / per) + 1} of ${cycles}`;
    shape.style.transitionDuration = `${secs}s`; shape.style.transform = `scale(${size})`;
    i += 1; timer = setTimeout(next, secs * 1000);
  };
  requestAnimationFrame(() => requestAnimationFrame(next));   // let the reset to small apply before growing
}

function stop(to) { if (window.rainbowStop) window.rainbowStop(); if (timer) clearTimeout(timer); timer = null; show(to); }

document.querySelectorAll(".animal").forEach((b) => b.addEventListener("click", () => choose(b.dataset.animal)));
$("start").addEventListener("click", run);
$("again").addEventListener("click", () => ($("done-h").textContent === "You did it!" ? groundStart() : run()));
$("change").addEventListener("click", () => stop("pick"));
$("tohome").addEventListener("click", () => stop("home"));
$("other").addEventListener("click", () => stop("home"));
$("stop").addEventListener("click", () => stop("pick"));

// Home tiles
const starters = { rainbow: () => { show("rainbow"); window.rainbowStart(); }, pick: () => show("pick"), ground: () => groundStart(), feel: () => feelStart(), control: () => controlStart() };
document.querySelectorAll(".tile").forEach((b) => b.addEventListener("click", () => starters[b.dataset.go]()));

// 5-4-3-2-1
const GROUND = [["Find 5 things you can see.", 5, "👀"], ["Find 4 things you can touch.", 4, "✋"], ["Listen for 3 things you can hear.", 3, "👂"],
  ["Find 2 things you can smell.", 2, "👃"], ["Notice 1 thing you can taste.", 1, "👅"]];
let g = 0, gFound = 0;
function groundStart() { g = 0; groundDraw(); show("ground"); }
function groundDraw() {
  const [words, n, icon] = GROUND[g]; gFound = 0;
  $("g-step").textContent = `Step ${g + 1} of ${GROUND.length}`;
  $("g-words").textContent = `${icon} ${words} Tap a dot for each one you find.`;
  $("g-dots").replaceChildren(...Array.from({ length: n }, (_, i) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "dot", textContent: String(i + 1) });
    b.setAttribute("aria-pressed", "false"); b.setAttribute("aria-label", `Thing ${i + 1}`);
    b.addEventListener("click", () => { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); gFound += on ? 1 : -1; groundCount(); });
    return b; }));
  $("g-back").hidden = g === 0; $("g-next").textContent = g === GROUND.length - 1 ? "Finish" : "Next"; groundCount();
}
function groundCount() { const n = GROUND[g][1]; $("g-found").textContent = gFound === n ? `All ${n} found. Great job!` : `${gFound} of ${n} found`; }
$("g-back").addEventListener("click", () => { if (g > 0) { g -= 1; groundDraw(); } });
$("g-next").addEventListener("click", () => {
  if (g < GROUND.length - 1) { g += 1; groundDraw(); return; }
  $("done-h").textContent = "You did it!"; show("done");
});

// How am I feeling?
const FEELINGS = [["😊", "Happy", "Happy feels good! Notice how your body feels right now.", "ground"],
  ["😌", "Calm", "Calm is a good place to be. Bumblebee breathing can help you stay calm.", "bee"],
  ["😢", "Sad", "It is okay to feel sad. Try slow bumblebee breathing. You can tell your teacher.", "bee"],
  ["😠", "Angry", "Angry is a big feeling. Try lion breathing to let it out.", "lion"],
  ["😟", "Worried", "Worry can make you breathe fast. Try bunny breathing.", "bunny"],
  ["😴", "Tired", "Feeling tired? Lion breathing can help you wake up.", "lion"],
  ["🤩", "Excited", "Big energy! Try bunny breathing to slow down a little.", "bunny"],
  ["😤", "Frustrated", "Frustrated? Think about what you can control.", "control"],
  ["😨", "Scared", "You can tell a grown-up how you feel. Try 5-4-3-2-1 to notice what is around you.", "ground"],
  ["😕", "Confused", "It is okay to not know. You can ask your teacher. Then think about what you can control.", "control"]];
const TRY = { ground: "Try 5-4-3-2-1", control: "Try In my control", bee: "Try bumblebee breathing", lion: "Try lion breathing", bunny: "Try bunny breathing" };
let feelTo = null;
function feelStart() { $("f-idea").hidden = true; show("feel"); }
$("faces").replaceChildren(...FEELINGS.map(([e, name, idea, to]) => {
  const b = Object.assign(document.createElement("button"), { type: "button", className: "face" });
  b.innerHTML = `<span class="emoji" aria-hidden="true">${e}</span>`; b.append(name);
  b.addEventListener("click", () => { feelTo = to; $("f-text").textContent = `I feel ${name.toLowerCase()}. ${idea}`; $("f-try").textContent = TRY[to]; $("f-idea").hidden = false; $("f-text").tabIndex = -1; $("f-text").focus(); });
  return b; }));
$("f-try").addEventListener("click", () => { if (feelTo === "ground") groundStart(); else if (feelTo === "control") controlStart(); else choose(feelTo); });
$("f-other").addEventListener("click", feelStart);

// In my control
const CARDS = [["My words", true, "You choose your words."], ["The weather", false, "No one can change the weather. That is okay."],
  ["My breathing", true, "You can slow down your breathing."], ["Other people's choices", false, "Other people make their own choices."],
  ["My choices", true, "You make your own choices."], ["The bell schedule", false, "The school sets the bell schedule."],
  ["Asking for help", true, "You can always ask for help."], ["What others say", false, "Other people choose what they say."],
  ["How I treat others", true, "You choose how you treat people."], ["The lunch menu", false, "The school picks the lunch menu."]];
let deck = [];
function controlStart() { deck = [...CARDS].sort(() => Math.random() - 0.5); $("c-in").replaceChildren(); $("c-out").replaceChildren(); $("c-msg").textContent = ""; controlDraw(); show("control"); }
function controlDraw() {
  const done = deck.length === 0;
  $("c-yes").hidden = $("c-no").hidden = done;
  $("c-card").textContent = done ? "All done! You sorted every card." : deck[0][0];
  $("c-left").textContent = done ? "" : `${deck.length} ${deck.length === 1 ? "card" : "cards"} left`;
}
function sort(inMine) {
  const [text, mine, why] = deck[0];
  if (inMine !== mine) { $("c-msg").textContent = `Try the other circle. ${why}`; return; }
  deck.shift(); $(mine ? "c-in" : "c-out").append(Object.assign(document.createElement("li"), { textContent: text }));
  $("c-msg").textContent = `Yes! ${why}`; controlDraw();
}
$("c-yes").addEventListener("click", () => sort(true));
$("c-no").addEventListener("click", () => sort(false));

window.calmHome = () => stop("home");
