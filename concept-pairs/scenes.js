// Concept pairs: each pair is two simple SVG scenes (viewBox 0 0 120 100) that differ only in the concept.
// To add a pair: a group, two words, and a scene for each. Keep everything else in the two scenes identical.
(function () {
  const ball = (x, y, r = 10, c = "#e0563b") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#7a2a1a" stroke-width="2"/>`;
  const box = `<path d="M30 45 v40 h60 v-40" fill="#d9a864" stroke="#7a5a2a" stroke-width="3"/>`;   // open top: you can see in
  const table = `<rect x="25" y="55" width="70" height="7" fill="#8a5a33"/><rect x="30" y="62" width="6" height="28" fill="#8a5a33"/><rect x="84" y="62" width="6" height="28" fill="#8a5a33"/>`;
  const floor = `<rect x="0" y="90" width="120" height="10" fill="#cfd6df"/>`;
  const cup = (fill) => `<path d="M38 30 h44 l-6 60 h-32 z" fill="#fff" stroke="#3a4a66" stroke-width="3"/>` +
    (fill ? `<path d="M40.5 40 h39 l-4.6 47 h-29.8 z" fill="#5aa9e6"/>` : "");
  const dots = (n) => Array.from({ length: n }, (_, i) => ball(22 + (i % 4) * 25, 30 + Math.floor(i / 4) * 30, 9, "#3b82c4")).join("");
  const apples = (on) => Array.from({ length: 4 }, (_, i) => `<circle cx="${21 + i * 26}" cy="55" r="11" fill="${on(i) ? "#d7263d" : "#fff"}" stroke="#7a1a1a" stroke-width="2.5"/>`).join("");
  const sky = (night) => `<rect width="120" height="100" fill="${night ? "#1d2a4d" : "#bfe3ff"}"/>` +
    (night ? `<circle cx="80" cy="35" r="16" fill="#f5f0c8"/><circle cx="88" cy="30" r="14" fill="#1d2a4d"/><circle cx="25" cy="25" r="2" fill="#fff"/><circle cx="45" cy="15" r="2" fill="#fff"/><circle cx="60" cy="40" r="2" fill="#fff"/>`
           : `<circle cx="80" cy="35" r="16" fill="#ffd200"/>`) + `<rect y="78" width="120" height="22" fill="${night ? "#22402a" : "#5cb85c"}"/>`;
  const fish = (x, s) => `<g transform="translate(${x} 55) scale(${s})"><ellipse cx="0" cy="0" rx="18" ry="11" fill="#f28c28"/><path d="M16 0 l12 -9 v18 z" fill="#f28c28"/><circle cx="-9" cy="-3" r="2" fill="#111"/></g>`;
  const pencil = (len) => `<rect x="${60 - len / 2}" y="46" width="${len}" height="10" fill="#f2c14e" stroke="#7a5a1a" stroke-width="2"/><path d="M${60 + len / 2} 46 l12 5 l-12 5 z" fill="#f4d8b0" stroke="#7a5a1a" stroke-width="2"/>`;
  const balloon = (y) => `<path d="M60 ${y + 22} q-3 20 0 ${82 - y}" stroke="#555" stroke-width="1.5" fill="none"/><ellipse cx="60" cy="${y}" rx="14" ry="18" fill="#d7263d"/>`;
  const pie = (half) => `<circle cx="60" cy="52" r="32" fill="${half ? "#fff" : "#f2c14e"}" stroke="#7a5a1a" stroke-width="3"/>` +
    (half ? `<path d="M60 20 a32 32 0 0 1 0 64 z" fill="#f2c14e" stroke="#7a5a1a" stroke-width="3"/>` : "");
  const shelf = (top) => `<rect x="25" y="20" width="70" height="70" fill="none" stroke="#8a5a33" stroke-width="4"/><path d="M25 55 h70" stroke="#8a5a33" stroke-width="4"/>` + ball(60, top ? 43 : 78);
  const mug = (hot) => `<path d="M38 45 h40 v35 q0 8 -8 8 h-24 q-8 0 -8 -8 z" fill="#fff" stroke="#3a4a66" stroke-width="3"/><path d="M78 52 q12 0 12 10 q0 10 -12 10" fill="none" stroke="#3a4a66" stroke-width="3"/>` +
    (hot ? `<path d="M48 38 q-5 -8 0 -16 q5 -8 0 -16 M60 38 q-5 -8 0 -16 q5 -8 0 -16 M72 38 q-5 -8 0 -16 q5 -8 0 -16" stroke="#e0563b" stroke-width="3" fill="none"/>`
         : `<rect x="44" y="30" width="12" height="12" fill="#cfefff" stroke="#5aa9e6" stroke-width="2" transform="rotate(-10 50 36)"/><rect x="60" y="28" width="12" height="12" fill="#cfefff" stroke="#5aa9e6" stroke-width="2" transform="rotate(12 66 34)"/>`);

  window.PAIRS = [
    { group: "Amount", a: "more", b: "less", A: dots(7), B: dots(2) },
    { group: "Amount", a: "all", b: "one", A: apples(() => true), B: apples((i) => i === 2) },
    { group: "Amount", a: "some", b: "none", A: apples((i) => i < 2), B: apples(() => false) },
    { group: "Amount", a: "whole", b: "half", A: pie(false), B: pie(true) },
    { group: "Where", a: "in", b: "out", A: box + ball(60, 70), B: box + ball(105, 80) },
    { group: "Where", a: "on", b: "off", A: floor + table + ball(60, 44), B: floor + table + ball(105, 80) },
    { group: "Where", a: "over", b: "under", A: floor + table + ball(60, 25), B: floor + table + ball(60, 80) },
    { group: "Where", a: "top", b: "bottom", A: shelf(true), B: shelf(false) },
    { group: "Where", a: "up", b: "down", A: floor + balloon(25), B: floor + balloon(70) },
    { group: "What it's like", a: "big", b: "little", A: fish(55, 1.6), B: fish(55, 0.6) },
    { group: "What it's like", a: "long", b: "short", A: pencil(80), B: pencil(26) },
    { group: "What it's like", a: "full", b: "empty", A: cup(true), B: cup(false) },
    { group: "What it's like", a: "hot", b: "cold", A: mug(true), B: mug(false) },
    { group: "When", a: "day", b: "night", A: sky(false), B: sky(true) },
  ];
})();
