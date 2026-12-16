// Winter I Spy items: each is flat SVG drawn inside a 100x100 box (kept inside 6..94 so items never spill into a neighbour's cell).
(function () {
  window.SPY_ITEMS = [
    { id: "tree", one: "tree", many: "trees",
      svg: `<rect x="44" y="76" width="12" height="16" fill="#7a5230"/><path d="M50 8 L78 46 H64 L86 78 H14 L36 46 H22z" fill="#2e6b3f"/><path d="M50 8 L66 30 H34z M30 62 h12 M58 58 h14" stroke="#ffffff" stroke-width="4" fill="#ffffff"/>` },
    { id: "snowman", one: "snowman", many: "snowmen",
      svg: `<circle cx="50" cy="70" r="22" fill="#ffffff" stroke="#8fa8c2" stroke-width="3"/><circle cx="50" cy="34" r="15" fill="#ffffff" stroke="#8fa8c2" stroke-width="3"/>` +
        `<rect x="38" y="10" width="24" height="10" fill="#1d2433"/><rect x="34" y="19" width="32" height="4" fill="#1d2433"/>` +
        `<circle cx="45" cy="32" r="2.4" fill="#1d2433"/><circle cx="55" cy="32" r="2.4" fill="#1d2433"/><path d="M50 36 l10 3 l-10 2z" fill="#f08a24"/>` +
        `<circle cx="50" cy="62" r="2.4" fill="#1d2433"/><circle cx="50" cy="72" r="2.4" fill="#1d2433"/><path d="M38 47 h24 v5 h-24z" fill="#d7263d"/>` },
    { id: "mitten", one: "mitten", many: "mittens",
      svg: `<path d="M32 70 V34 a18 18 0 0 1 36 0 V70z" fill="#d7263d"/><path d="M32 52 a10 10 0 0 1 -14 -6 a8 8 0 0 1 12 -8z" fill="#d7263d"/>` +
        `<rect x="28" y="70" width="44" height="18" rx="4" fill="#ffffff" stroke="#c9d5e2" stroke-width="3"/><path d="M40 40 h20 M40 50 h20" stroke="#f6b3bd" stroke-width="4"/>` },
    { id: "hat", one: "hat", many: "hats",
      svg: `<path d="M18 74 C18 36 82 36 82 74z" fill="#2b5d9b"/><rect x="14" y="70" width="72" height="16" rx="6" fill="#e0a526"/>` +
        `<circle cx="50" cy="38" r="10" fill="#ffffff" stroke="#c9d5e2" stroke-width="3"/><path d="M30 58 h40" stroke="#7fb0e6" stroke-width="5"/>` },
    { id: "snowflake", one: "snowflake", many: "snowflakes",
      svg: `<g stroke="#3d7bb8" stroke-width="6" stroke-linecap="round" fill="none">` +
        [0, 60, 120].map((r) => `<g transform="rotate(${r} 50 50)"><path d="M50 10 V90"/><path d="M40 20 L50 30 L60 20 M40 80 L50 70 L60 80"/></g>`).join("") + `</g>` },
    { id: "sled", one: "sled", many: "sleds",
      svg: `<rect x="16" y="44" width="68" height="14" rx="4" fill="#c0392b"/><path d="M24 58 v14 M50 58 v14 M76 58 v14" stroke="#555f70" stroke-width="5"/>` +
        `<path d="M12 74 H82 q12 0 10 -12" stroke="#555f70" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 50 h56" stroke="#f0b27a" stroke-width="3"/>` },
    { id: "bird", one: "bird", many: "birds",
      svg: `<ellipse cx="48" cy="56" rx="26" ry="20" fill="#d7263d"/><circle cx="68" cy="40" r="13" fill="#d7263d"/><path d="M58 32 l6 -12 l6 10z" fill="#d7263d"/>` +
        `<path d="M80 40 l10 4 l-10 4z" fill="#f0a020"/><circle cx="71" cy="38" r="2.6" fill="#1d2433"/><path d="M60 42 a8 8 0 0 1 14 2 l-6 4z" fill="#1d2433"/>` +
        `<path d="M24 52 L8 46 L20 62z" fill="#a51d2d"/><path d="M36 54 q12 12 26 4" stroke="#a51d2d" stroke-width="4" fill="none"/><path d="M44 76 v10 M54 76 v10" stroke="#555f70" stroke-width="3"/>` },
    { id: "pinecone", one: "pinecone", many: "pinecones",
      svg: `<path d="M50 10 C76 30 76 72 50 92 C24 72 24 30 50 10z" fill="#8a5a2b"/>` +
        `<path d="M34 34 q16 10 32 0 M30 48 q20 12 40 0 M30 62 q20 12 40 0 M36 76 q14 8 28 0" stroke="#5a3a1a" stroke-width="4" fill="none"/>` +
        `<path d="M50 10 v-4" stroke="#5a3a1a" stroke-width="4"/>` }
  ];
})();
