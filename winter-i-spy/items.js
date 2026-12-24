// Winter I Spy items: each is flat SVG drawn inside a 100x100 box (kept inside 6..94 so items never spill into a neighbour's cell).
// es, pt: the Spanish and Brazilian Portuguese words and their gender (g), which messages.js needs (los/las, um/uma, cuántos/quantas).
(function () {
  window.SPY_ITEMS = [
    { id: "tree", one: "tree", many: "trees", es: { one: "árbol", many: "árboles", g: "m" }, pt: { one: "árvore", many: "árvores", g: "f" },
      svg: `<rect x="44" y="76" width="12" height="16" fill="#7a5230"/><path d="M50 8 L78 46 H64 L86 78 H14 L36 46 H22z" fill="#2e6b3f"/><path d="M50 8 L66 30 H34z M30 62 h12 M58 58 h14" stroke="#ffffff" stroke-width="4" fill="#ffffff"/>` },
    { id: "snowman", one: "snowman", many: "snowmen", es: { one: "muñeco de nieve", many: "muñecos de nieve", g: "m" }, pt: { one: "boneco de neve", many: "bonecos de neve", g: "m" },
      svg: `<circle cx="50" cy="70" r="22" fill="#ffffff" stroke="#8fa8c2" stroke-width="3"/><circle cx="50" cy="34" r="15" fill="#ffffff" stroke="#8fa8c2" stroke-width="3"/>` +
        `<rect x="38" y="10" width="24" height="10" fill="#1d2433"/><rect x="34" y="19" width="32" height="4" fill="#1d2433"/>` +
        `<circle cx="45" cy="32" r="2.4" fill="#1d2433"/><circle cx="55" cy="32" r="2.4" fill="#1d2433"/><path d="M50 36 l10 3 l-10 2z" fill="#f08a24"/>` +
        `<circle cx="50" cy="62" r="2.4" fill="#1d2433"/><circle cx="50" cy="72" r="2.4" fill="#1d2433"/><path d="M38 47 h24 v5 h-24z" fill="#d7263d"/>` },
    { id: "mitten", one: "mitten", many: "mittens", es: { one: "mitón", many: "mitones", g: "m" }, pt: { one: "luva", many: "luvas", g: "f" },
      svg: `<path d="M32 70 V34 a18 18 0 0 1 36 0 V70z" fill="#d7263d"/><path d="M32 52 a10 10 0 0 1 -14 -6 a8 8 0 0 1 12 -8z" fill="#d7263d"/>` +
        `<rect x="28" y="70" width="44" height="18" rx="4" fill="#ffffff" stroke="#c9d5e2" stroke-width="3"/><path d="M40 40 h20 M40 50 h20" stroke="#f6b3bd" stroke-width="4"/>` },
    { id: "hat", one: "hat", many: "hats", es: { one: "gorro", many: "gorros", g: "m" }, pt: { one: "gorro", many: "gorros", g: "m" },
      svg: `<path d="M18 74 C18 36 82 36 82 74z" fill="#2b5d9b"/><rect x="14" y="70" width="72" height="16" rx="6" fill="#e0a526"/>` +
        `<circle cx="50" cy="38" r="10" fill="#ffffff" stroke="#c9d5e2" stroke-width="3"/><path d="M30 58 h40" stroke="#7fb0e6" stroke-width="5"/>` },
    { id: "snowflake", one: "snowflake", many: "snowflakes", es: { one: "copo de nieve", many: "copos de nieve", g: "m" }, pt: { one: "floco de neve", many: "flocos de neve", g: "m" },
      svg: `<g stroke="#3d7bb8" stroke-width="6" stroke-linecap="round" fill="none">` +
        [0, 60, 120].map((r) => `<g transform="rotate(${r} 50 50)"><path d="M50 10 V90"/><path d="M40 20 L50 30 L60 20 M40 80 L50 70 L60 80"/></g>`).join("") + `</g>` },
    { id: "sled", one: "sled", many: "sleds", es: { one: "trineo", many: "trineos", g: "m" }, pt: { one: "trenó", many: "trenós", g: "m" },
      svg: `<rect x="16" y="44" width="68" height="14" rx="4" fill="#c0392b"/><path d="M24 58 v14 M50 58 v14 M76 58 v14" stroke="#555f70" stroke-width="5"/>` +
        `<path d="M12 74 H82 q12 0 10 -12" stroke="#555f70" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M22 50 h56" stroke="#f0b27a" stroke-width="3"/>` },
    { id: "bird", one: "bird", many: "birds", es: { one: "pájaro", many: "pájaros", g: "m" }, pt: { one: "pássaro", many: "pássaros", g: "m" },
      svg: `<ellipse cx="48" cy="56" rx="26" ry="20" fill="#d7263d"/><circle cx="68" cy="40" r="13" fill="#d7263d"/><path d="M58 32 l6 -12 l6 10z" fill="#d7263d"/>` +
        `<path d="M80 40 l10 4 l-10 4z" fill="#f0a020"/><circle cx="71" cy="38" r="2.6" fill="#1d2433"/><path d="M60 42 a8 8 0 0 1 14 2 l-6 4z" fill="#1d2433"/>` +
        `<path d="M24 52 L8 46 L20 62z" fill="#a51d2d"/><path d="M36 54 q12 12 26 4" stroke="#a51d2d" stroke-width="4" fill="none"/><path d="M44 76 v10 M54 76 v10" stroke="#555f70" stroke-width="3"/>` },
    { id: "pinecone", one: "pinecone", many: "pinecones", es: { one: "piña de pino", many: "piñas de pino", g: "f" }, pt: { one: "pinha", many: "pinhas", g: "f" },
      svg: `<path d="M50 10 C76 30 76 72 50 92 C24 72 24 30 50 10z" fill="#8a5a2b"/>` +
        `<path d="M34 34 q16 10 32 0 M30 48 q20 12 40 0 M30 62 q20 12 40 0 M36 76 q14 8 28 0" stroke="#5a3a1a" stroke-width="4" fill="none"/>` +
        `<path d="M50 10 v-4" stroke="#5a3a1a" stroke-width="4"/>` }
  ];

  // Christmas pictures (2026-12-24): a second set, chosen on the first screen or with ?pictures=christmas. Winter stays the default,
  // because not every classroom keeps Christmas. Every name starts with a consonant sound: the game says "That is a ...".
  // No item may show another item (so no star on the tree): "How many stars?" must have one answer.
  const CHRISTMAS = [
    { id: "xtree", one: "Christmas tree", many: "Christmas trees", es: { one: "árbol de Navidad", many: "árboles de Navidad", g: "m" }, pt: { one: "árvore de Natal", many: "árvores de Natal", g: "f" },
      svg: `<rect x="44" y="78" width="12" height="15" fill="#7a5230"/><path d="M50 16 L74 48 H63 L86 80 H14 L37 48 H26z" fill="#2e6b3f"/>` +
        `<path d="M36 44 q14 10 28 0 M28 70 q22 12 44 0" stroke="#f3c64b" stroke-width="4" fill="none"/>` +
        `<circle cx="50" cy="36" r="4" fill="#ff8a8a"/><circle cx="42" cy="58" r="4" fill="#8fc7ff"/><circle cx="59" cy="60" r="4" fill="#ff8a8a"/>` +
        `<circle cx="50" cy="13" r="6.500" fill="#d7263d"/>` },
    { id: "present", one: "present", many: "presents", es: { one: "regalo", many: "regalos", g: "m" }, pt: { one: "presente", many: "presentes", g: "m" },
      svg: `<rect x="16" y="46" width="68" height="44" rx="3" fill="#2b5d9b"/><rect x="11" y="34" width="78" height="15" rx="3" fill="#3f78bd"/>` +
        `<rect x="43" y="34" width="14" height="56" fill="#f3c64b"/><path d="M50 34 C36 8 14 18 28 30 C34 34 44 34 50 34 C56 34 66 34 72 30 C86 18 64 8 50 34z" fill="none" stroke="#e0a526" stroke-width="6" stroke-linejoin="round"/>` },
    { id: "cane", one: "candy cane", many: "candy canes", es: { one: "bastón de caramelo", many: "bastones de caramelo", g: "m" }, pt: { one: "bengala doce", many: "bengalas doces", g: "f" },
      svg: `<path d="M36 88 V38 a17 17 0 0 1 34 0 v6" stroke="#8c1524" stroke-width="19" fill="none" stroke-linecap="round"/>` +
        `<path d="M36 88 V38 a17 17 0 0 1 34 0 v6" stroke="#ffffff" stroke-width="14" fill="none" stroke-linecap="round"/>` +
        `<path d="M36 88 V38 a17 17 0 0 1 34 0 v6" stroke="#d7263d" stroke-width="14" fill="none" stroke-dasharray="9 11"/>` },
    { id: "stocking", one: "stocking", many: "stockings", es: { one: "calcetín navideño", many: "calcetines navideños", g: "m" }, pt: { one: "meia de Natal", many: "meias de Natal", g: "f" },
      svg: `<path d="M34 26 H64 V58 C64 64 84 66 84 78 C84 90 72 92 58 90 C40 88 34 80 34 68z" fill="#d7263d"/>` +
        `<path d="M84 78 C84 90 72 92 62 90.500 C62 80 72 72 80 70 C83 72 84 75 84 78z" fill="#ffffff" stroke="#c9d5e2" stroke-width="2"/>` +
        `<rect x="28" y="10" width="42" height="18" rx="6" fill="#ffffff" stroke="#c9d5e2" stroke-width="3"/><path d="M40 42 h18 M40 54 h18" stroke="#f6b3bd" stroke-width="4"/>` },
    { id: "bell", one: "bell", many: "bells", es: { one: "campana", many: "campanas", g: "f" }, pt: { one: "sino", many: "sinos", g: "m" },
      svg: `<circle cx="50" cy="15" r="6" fill="none" stroke="#8a6410" stroke-width="4"/><path d="M50 20 C28 22 30 52 24 66 L14 76 H86 L76 66 C70 52 72 22 50 20z" fill="#e0a526" stroke="#8a6410" stroke-width="3" stroke-linejoin="round"/>` +
        `<circle cx="50" cy="83" r="8" fill="#8a6410"/><path d="M40 34 q-5 10 -5 22" stroke="#fdeebb" stroke-width="5" fill="none" stroke-linecap="round"/>` },
    { id: "star", one: "star", many: "stars", es: { one: "estrella", many: "estrellas", g: "f" }, pt: { one: "estrela", many: "estrelas", g: "f" },
      svg: `<path d="M50 8 L62 37 L93 39 L69 59 L77 90 L50 73 L23 90 L31 59 L7 39 L38 37z" fill="#f7cf4d" stroke="#8a6410" stroke-width="4" stroke-linejoin="round"/>` },
    { id: "cookie", one: "gingerbread cookie", many: "gingerbread cookies", es: { one: "galleta de jengibre", many: "galletas de jengibre", g: "f" }, pt: { one: "biscoito de gengibre", many: "biscoitos de gengibre", g: "m" },
      svg: `<g stroke="#9a5f2c" stroke-linecap="round" fill="none"><path d="M50 50 L20 44 M50 50 L80 44" stroke-width="17"/><path d="M50 62 L34 84 M50 62 L66 84" stroke-width="18"/></g>` +
        `<rect x="37" y="38" width="26" height="34" rx="10" fill="#9a5f2c"/><circle cx="50" cy="25" r="18" fill="#9a5f2c"/>` +
        `<circle cx="43" cy="22" r="2.6" fill="#ffffff"/><circle cx="57" cy="22" r="2.6" fill="#ffffff"/><path d="M42 30 q8 7 16 0" stroke="#ffffff" stroke-width="3" fill="none"/>` +
        `<circle cx="50" cy="50" r="3.400" fill="#ff8a8a"/><circle cx="50" cy="62" r="3.400" fill="#8fd19e"/><path d="M17 38 v11 M83 38 v11 M28 82 l9 6 M72 82 l-9 6" stroke="#ffffff" stroke-width="3"/>` },
    { id: "reindeer", one: "reindeer", many: "reindeer", es: { one: "reno", many: "renos", g: "m" }, pt: { one: "rena", many: "renas", g: "f" },
      svg: `<path d="M36 34 C30 26 28 18 30 8 M31 21 L18 14 M64 34 C70 26 72 18 70 8 M69 21 L82 14" stroke="#5a3a1a" stroke-width="5" fill="none" stroke-linecap="round"/>` +
        `<path d="M32 42 L12 36 L26 52z M68 42 L88 36 L74 52z" fill="#8a5a2b"/><path d="M50 28 C70 28 74 44 70 58 C67 76 62 90 50 90 C38 90 33 76 30 58 C26 44 30 28 50 28z" fill="#a8713a"/>` +
        `<ellipse cx="50" cy="75" rx="15" ry="13" fill="#e3c39a"/><circle cx="41" cy="50" r="3.600" fill="#1d2433"/><circle cx="59" cy="50" r="3.600" fill="#1d2433"/><circle cx="50" cy="69" r="7.500" fill="#d7263d"/>` }
  ];

  window.SPY_PICTURES = {
    winter: { items: window.SPY_ITEMS, scene: { en: "A winter picture.", es: "Una imagen de invierno.", pt: "Uma imagem de inverno." } },
    christmas: { items: CHRISTMAS, scene: { en: "A Christmas picture.", es: "Una imagen de Navidad.", pt: "Uma imagem de Natal." } }
  };
})();
