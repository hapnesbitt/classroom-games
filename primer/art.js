// Primer: every picture, drawn here as SVG (no photos, no clip art, no outside files).
// Scenes use viewBox 0 0 400 300; small pictures (i...) use 0 0 100 100. Classes (st1, st2 ...) are shown or moved by
// primer.css for each step of a page; targets for counting, finding and exploring carry class "ct", "tg" or data-part.
// Moving parts are drawn around their own 0,0 inside a translate() group, so CSS transforms turn them in place.
(function () {
  "use strict";
  const INK = "#1d2433";
  const svg = (vb, body, cls) => '<svg viewBox="' + vb + '" class="' + (cls || "") + '" aria-hidden="true" focusable="false">' + body + "</svg>";
  const scene = (body, cls) => svg("0 0 400 300", body, "scene " + (cls || ""));
  const icon = (body) => svg("0 0 100 100", body, "icon");
  const eye = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + INK + '"/><circle cx="' + (x + r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + (r * 0.35) + '" fill="#fff"/>';
  const cheek = (x, y, r) => '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 4) + '" fill="#f29b9b" opacity=".6"/>';
  const star = (cx, cy, R, r, fill) => {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; p.push((cx + Math.cos(a) * q).toFixed(1) + "," + (cy + Math.sin(a) * q).toFixed(1)); }
    return '<polygon points="' + p.join(" ") + '" fill="' + fill + '"/>';
  };
  const stars = (n, seed, w, h, col) => {   // a fixed scatter of little stars (same every time)
    let s = seed, out = "";
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < n; i++) out += '<circle cx="' + (rnd() * w).toFixed(0) + '" cy="' + (rnd() * h).toFixed(0) + '" r="' + (0.8 + rnd() * 1.4).toFixed(1) + '" fill="' + (col || "#fff") + '" opacity="' + (0.4 + rnd() * 0.5).toFixed(2) + '"/>';
    return out;
  };
  const leaf = (x, y, a, s, c) => '<path transform="translate(' + x + " " + y + ") rotate(" + a + ") scale(" + s + ')" d="M0 0 C10 -14 30 -14 40 0 C30 14 10 14 0 0Z" fill="' + c + '"/>';
  const cloud = (x, y, s, c) => '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><circle cx="-24" cy="6" r="18" fill="' + c + '"/><circle cx="0" cy="-6" r="24" fill="' + c + '"/><circle cx="26" cy="4" r="19" fill="' + c + '"/><rect x="-40" y="4" width="84" height="20" rx="10" fill="' + c + '"/></g>';

  const A = {};

  // ---------------- small pictures (icons) ----------------
  const planet = (r, c1, c2, extra) => icon('<circle cx="50" cy="50" r="' + r + '" fill="' + c1 + '"/>' + (extra || "") + '<path d="M' + (50 - r) + ' 50 A' + r + " " + r + " 0 0 0 " + (50 + r) + ' 50 A' + r + " " + r * 0.75 + " 0 0 1 " + (50 - r) + ' 50Z" fill="' + c2 + '" opacity=".35"/>');
  A.iMars = planet(16, "#d0603a", "#7a2a14", '<circle cx="44" cy="44" r="4" fill="#a8431f"/><circle cx="56" cy="54" r="3" fill="#a8431f"/>');
  A.iEarth = planet(22, "#3b8fd9", "#0d3e78", '<path d="M36 36 C44 30 52 34 50 42 C47 48 40 46 38 52 C34 48 32 40 36 36Z M56 54 C62 50 70 54 68 62 C63 68 56 66 56 54Z" fill="#4caf50"/>');
  A.iJupiter = planet(44, "#e8c9a0", "#7a4f2a", '<path d="M8 36 H92 M6 50 H94 M10 64 H90" stroke="#c4935f" stroke-width="7" opacity=".8"/><path d="M14 43 H86" stroke="#f6e4cc" stroke-width="4"/><ellipse cx="64" cy="64" rx="9" ry="5" fill="#c0603a"/>');

  A.iCow = icon('<ellipse cx="46" cy="60" rx="30" ry="18" fill="#fff" stroke="' + INK + '" stroke-width="2"/><path d="M30 54 C34 48 42 50 40 58 C36 62 30 60 30 54Z M52 64 C58 58 64 62 60 70 C55 72 50 70 52 64Z" fill="' + INK + '"/>' +
    '<rect x="24" y="72" width="7" height="16" rx="3" fill="#fff" stroke="' + INK + '" stroke-width="2"/><rect x="58" y="72" width="7" height="16" rx="3" fill="#fff" stroke="' + INK + '" stroke-width="2"/>' +
    '<ellipse cx="78" cy="44" rx="14" ry="16" fill="#fff" stroke="' + INK + '" stroke-width="2"/><ellipse cx="82" cy="56" rx="11" ry="7" fill="#f4b6b6"/><circle cx="79" cy="56" r="1.6" fill="' + INK + '"/><circle cx="86" cy="56" r="1.6" fill="' + INK + '"/>' +
    '<path d="M68 30 L64 22 M88 30 L92 22" stroke="#c9a46a" stroke-width="4" stroke-linecap="round"/>' + eye(74, 42, 2.4) + eye(85, 42, 2.4) + '<path d="M16 56 C10 60 10 68 13 72" stroke="' + INK + '" stroke-width="2" fill="none"/>');
  A.iDuck = icon('<ellipse cx="46" cy="64" rx="30" ry="18" fill="#f8d64e"/><path d="M28 62 C36 54 52 56 56 66 C46 70 36 70 28 62Z" fill="#e9bd2a"/><circle cx="72" cy="38" r="15" fill="#f8d64e"/>' +
    '<path d="M84 38 L98 42 L84 46Z" fill="#f08a24"/>' + eye(75, 34, 2.6) + cheek(70, 43, 3) + '<path d="M38 82 V90 M54 82 V90" stroke="#f08a24" stroke-width="4" stroke-linecap="round"/>');
  A.iSheep = icon('<g fill="#f4f1ea" stroke="#c9c2b2" stroke-width="2"><circle cx="30" cy="56" r="13"/><circle cx="46" cy="50" r="14"/><circle cx="62" cy="56" r="13"/><circle cx="38" cy="66" r="13"/><circle cx="56" cy="67" r="13"/></g>' +
    '<rect x="32" y="74" width="6" height="16" rx="3" fill="' + INK + '"/><rect x="54" y="74" width="6" height="16" rx="3" fill="' + INK + '"/><ellipse cx="76" cy="50" rx="12" ry="14" fill="#3a3f4c"/>' +
    '<ellipse cx="66" cy="44" rx="6" ry="3" fill="#3a3f4c"/>' + '<circle cx="73" cy="47" r="2.4" fill="#fff"/><circle cx="73.5" cy="47" r="1.3" fill="' + INK + '"/><circle cx="81" cy="47" r="2.4" fill="#fff"/><circle cx="81.5" cy="47" r="1.3" fill="' + INK + '"/>');
  const dog = (body, ear) => icon('<ellipse cx="44" cy="62" rx="26" ry="15" fill="' + body + '"/><rect x="24" y="68" width="8" height="20" rx="4" fill="' + body + '"/><rect x="54" y="68" width="8" height="20" rx="4" fill="' + body + '"/>' +
    '<path d="M18 56 C10 50 10 42 14 38" stroke="' + body + '" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="72" cy="44" r="16" fill="' + body + '"/><ellipse cx="84" cy="50" rx="9" ry="7" fill="' + body + '"/>' +
    '<circle cx="91" cy="48" r="3" fill="' + INK + '"/><path d="M62 32 C56 38 56 52 62 56 C66 50 66 38 62 32Z" fill="' + ear + '"/>' + eye(76, 40, 2.6) + '<path d="M84 56 C86 58 89 58 90 56" stroke="' + INK + '" stroke-width="1.6" fill="none"/>');
  A.iDog = dog("#c98b4e", "#8a5a2b");
  const cat = (body, stripe) => icon('<path d="M20 86 C16 64 26 52 44 52 C60 52 66 66 64 86Z" fill="' + body + '"/><path d="M62 82 C76 84 84 76 82 64" stroke="' + body + '" stroke-width="6" stroke-linecap="round" fill="none"/>' +
    '<circle cx="42" cy="40" r="18" fill="' + body + '"/><path d="M27 30 L26 14 L38 24Z M57 30 L58 14 L46 24Z" fill="' + body + '"/><path d="M29 27 L29 19 L35 24Z M55 27 L55 19 L49 24Z" fill="#f4b6b6"/>' +
    '<path d="M36 22 L38 30 M42 21 V29 M48 22 L46 30" stroke="' + stripe + '" stroke-width="2.5" stroke-linecap="round"/>' + eye(35, 40, 2.8) + eye(49, 40, 2.8) +
    '<path d="M40 46 L44 46 L42 48Z" fill="#e58a8a"/><path d="M22 46 H34 M22 50 L34 48 M50 48 L62 50 M50 46 H62" stroke="' + INK + '" stroke-width="1" opacity=".5"/>');
  A.iCat = cat("#9aa3b5", "#6e7790");
  A.iOwl = icon('<ellipse cx="50" cy="56" rx="26" ry="32" fill="#9a6b43"/><ellipse cx="50" cy="66" rx="16" ry="18" fill="#e9d3b0"/><path d="M28 30 L34 18 L40 28Z M72 30 L66 18 L60 28Z" fill="#9a6b43"/>' +
    '<circle cx="40" cy="40" r="10" fill="#f4e7cf"/><circle cx="60" cy="40" r="10" fill="#f4e7cf"/>' + eye(40, 40, 5) + eye(60, 40, 5) + '<path d="M46 48 L54 48 L50 56Z" fill="#f08a24"/>' +
    '<path d="M42 64 l4 3 l4 -3 l4 3 l4 -3 M42 72 l4 3 l4 -3 l4 3 l4 -3" stroke="#b98a5c" stroke-width="2" fill="none"/><path d="M40 88 v6 M46 88 v6 M54 88 v6 M60 88 v6" stroke="#f08a24" stroke-width="3" stroke-linecap="round"/>');
  A.iHen = icon('<path d="M18 50 C20 30 34 20 40 22 C44 34 50 40 70 40 C86 40 90 56 82 70 C74 84 50 88 34 82 C22 76 16 64 18 50Z" fill="#fff" stroke="#d9d2c4" stroke-width="2"/>' +
    '<path d="M44 58 C52 52 66 54 70 62 C62 70 50 70 44 58Z" fill="#ece5d6"/><path d="M30 22 C30 14 36 12 38 18 C40 12 46 14 44 22Z" fill="#e0403a"/><path d="M22 34 L12 38 L22 41Z" fill="#f08a24"/>' +
    '<path d="M24 44 C22 48 26 52 28 48Z" fill="#e0403a"/>' + eye(30, 32, 2.6) + '<path d="M44 84 V94 M56 84 V94" stroke="#f08a24" stroke-width="3" stroke-linecap="round"/>');
  A.iChick = icon('<circle cx="50" cy="62" r="24" fill="#f8d64e"/><circle cx="50" cy="36" r="16" fill="#f8d64e"/><path d="M28 60 C22 56 22 66 30 70Z" fill="#e9bd2a"/>' +
    '<path d="M47 41 L53 41 L50 46Z" fill="#f08a24"/>' + eye(44, 34, 2.4) + eye(56, 34, 2.4) + cheek(40, 41, 2.5) + cheek(60, 41, 2.5) + '<path d="M44 85 V92 M56 85 V92" stroke="#f08a24" stroke-width="3" stroke-linecap="round"/><path d="M48 20 C46 14 52 14 50 20" stroke="#e9bd2a" stroke-width="2" fill="none"/>');
  // babies: the grown-up picture, smaller, with a bigger head look given by scaling about the feet
  const baby = (pic) => pic.replace('class="icon"', 'class="icon"').replace(/^(<svg[^>]*>)/, '$1<g transform="translate(18 26) scale(.68)">').replace(/<\/svg>$/, "</g></svg>");
  A.iPuppy = baby(dog("#d9a066", "#a0703f"));
  A.iKitten = baby(cat("#f0b46a", "#cf8a3c"));
  A.iCalf = baby(A.iCow.replace(/#fff"/g, '#f6efe6"').replace(/fill="#1d2433"\/><rect/, 'fill="#8a5a2b"/><rect'));
  A.iMouse = icon('<ellipse cx="48" cy="72" rx="22" ry="13" fill="#b7b0a6"/><circle cx="68" cy="64" r="10" fill="#b7b0a6"/><circle cx="64" cy="54" r="7" fill="#d9d2c8"/><circle cx="64" cy="54" r="4" fill="#f4b6b6"/>' +
    '<circle cx="78" cy="66" r="2" fill="#e58a8a"/>' + eye(71, 62, 1.8) + '<path d="M26 74 C14 76 10 66 16 60" stroke="#b7b0a6" stroke-width="2.5" fill="none"/>');
  A.iHorse = icon('<ellipse cx="44" cy="54" rx="26" ry="14" fill="#8a5a2b"/><path d="M62 50 L74 22 L86 26 L76 54Z" fill="#8a5a2b"/><ellipse cx="82" cy="28" rx="11" ry="8" transform="rotate(25 82 28)" fill="#8a5a2b"/>' +
    '<path d="M70 22 C66 30 62 40 62 48" stroke="#3a2412" stroke-width="5" fill="none"/><path d="M72 18 L74 10 L78 18Z" fill="#8a5a2b"/>' + eye(80, 25, 2) +
    '<rect x="22" y="62" width="6" height="30" rx="3" fill="#7a4e24"/><rect x="34" y="62" width="6" height="30" rx="3" fill="#8a5a2b"/><rect x="52" y="62" width="6" height="30" rx="3" fill="#7a4e24"/><rect x="62" y="60" width="6" height="32" rx="3" fill="#8a5a2b"/>' +
    '<path d="M18 50 C10 56 10 70 14 76" stroke="#3a2412" stroke-width="5" stroke-linecap="round" fill="none"/>');
  A.iGiraffe = icon('<path d="M22 66 C22 56 30 52 46 52 C58 52 64 56 64 66 C64 72 58 74 46 74 C32 74 22 72 22 66Z" fill="#f2c14e"/><path d="M54 56 L66 10 L74 12 L64 58Z" fill="#f2c14e"/>' +
    '<ellipse cx="74" cy="10" rx="10" ry="6" fill="#f2c14e"/><path d="M68 4 V-2 M74 4 V-2" stroke="#a8742a" stroke-width="2.5" stroke-linecap="round"/>' + eye(74, 8, 1.6) +
    '<g fill="#b9772f"><circle cx="34" cy="60" r="4"/><circle cx="46" cy="64" r="3.5"/><circle cx="56" cy="60" r="3"/><circle cx="63" cy="40" r="2.6"/><circle cx="66" cy="26" r="2.4"/><circle cx="30" cy="68" r="2.5"/></g>' +
    '<rect x="26" y="70" width="5" height="26" rx="2.5" fill="#e0ac3a"/><rect x="36" y="70" width="5" height="26" rx="2.5" fill="#f2c14e"/><rect x="50" y="70" width="5" height="26" rx="2.5" fill="#e0ac3a"/><rect x="58" y="70" width="5" height="26" rx="2.5" fill="#f2c14e"/>');

  // dinosaurs
  A.iTrex = icon('<path d="M8 52 C24 44 40 40 54 42 L60 30 C62 22 72 18 84 20 C94 22 96 30 92 36 L72 38 L68 50 C66 62 58 70 50 70 L54 88 H46 L42 72 L34 72 L36 88 H28 L26 70 C18 66 12 60 8 52Z" fill="#6f8f3a"/>' +
    '<path d="M72 38 L90 37 L88 42 L72 43Z" fill="#fff"/><path d="M74 38 l2 3 l2 -3 l2 3 l2 -3 l2 3 l2 -3" stroke="#6f8f3a" stroke-width="1" fill="none"/><path d="M62 50 l6 4 M64 54 l5 4" stroke="#55702a" stroke-width="2.5" stroke-linecap="round"/>' + eye(78, 27, 2.6));
  A.iTrike = icon('<path d="M10 60 C20 46 40 40 58 44 C68 46 72 56 68 64 C64 72 50 74 36 72 C24 70 14 68 10 60Z" fill="#7aa6c9"/><path d="M58 40 C62 22 80 20 90 34 C84 50 70 56 60 52Z" fill="#5d8db5"/>' +
    '<path d="M66 50 C70 58 82 58 88 52 C86 46 80 42 72 44Z" fill="#7aa6c9"/><path d="M78 40 L96 30 L82 44Z M70 38 L80 22 L76 40Z" fill="#f4ecd8"/><path d="M86 52 L94 54 L88 58Z" fill="#f4ecd8"/>' + eye(78, 48, 2.4) +
    '<rect x="22" y="66" width="8" height="22" rx="4" fill="#5d8db5"/><rect x="48" y="66" width="8" height="22" rx="4" fill="#5d8db5"/>');
  A.iStego = icon('<g fill="#e0884a"><path d="M24 52 L30 32 L38 50Z"/><path d="M36 46 L44 22 L52 44Z"/><path d="M50 44 L58 24 L64 46Z"/><path d="M62 48 L70 34 L74 52Z"/></g>' +
    '<path d="M6 66 C20 50 40 44 60 48 C74 50 84 56 90 62 C94 66 90 72 84 70 C76 68 70 70 66 72 C50 76 30 76 6 66Z" fill="#9bb35a"/>' + eye(84, 62, 2) + '<path d="M6 66 L0 60 M8 64 L2 70" stroke="#e0884a" stroke-width="3" stroke-linecap="round"/>' +
    '<rect x="26" y="70" width="8" height="20" rx="4" fill="#87a04a"/><rect x="56" y="70" width="8" height="20" rx="4" fill="#87a04a"/>');
  A.iRaptor = icon('<path d="M6 46 C20 46 36 44 48 46 L58 34 C60 28 68 26 76 28 C84 30 86 36 82 40 L66 42 L62 54 C60 62 54 66 48 66 L52 84 L46 86 L42 68 L38 84 L32 86 L34 66 C24 60 14 54 6 46Z" fill="#a07850"/>' +
    '<path d="M50 50 L46 58 M54 52 L52 60" stroke="#7a5a3a" stroke-width="2.5" stroke-linecap="round"/><path d="M30 50 l4 -6 l4 6 M40 50 l4 -6 l4 6" stroke="#7a5a3a" stroke-width="2" fill="none"/>' + eye(72, 33, 2.2));
  A.iBrachio = icon('<path d="M14 72 C16 58 30 52 46 52 C56 52 62 56 64 50 L70 14 C71 8 80 6 84 10 C88 14 84 18 78 18 L76 54 C78 66 70 76 56 78 C40 80 22 80 14 72Z" fill="#8a9fb8"/>' + eye(80, 12, 1.8) +
    '<path d="M14 72 C8 74 4 70 2 66" stroke="#8a9fb8" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="24" y="74" width="9" height="20" rx="4" fill="#71879f"/><rect x="54" y="74" width="9" height="20" rx="4" fill="#71879f"/>');
  A.iLeaf = icon(leaf(20, 70, -45, 1.6, "#4caf50") + '<path d="M20 70 L62 28" stroke="#2e7d32" stroke-width="2.5"/>' + leaf(52, 78, -10, 1.1, "#7cc46a"));
  A.iMeat = icon('<path d="M30 30 C50 14 80 24 78 46 C76 66 52 76 36 66 C22 58 20 40 30 30Z" fill="#c2564a"/><path d="M38 36 C50 28 66 34 64 46 C62 56 48 60 40 54" stroke="#e8857a" stroke-width="5" fill="none"/>' +
    '<path d="M36 66 L18 84" stroke="#f4ecd8" stroke-width="8" stroke-linecap="round"/><circle cx="14" cy="84" r="5" fill="#f4ecd8"/><circle cx="18" cy="90" r="5" fill="#f4ecd8"/>');

  // ocean
  A.iClownfish = icon('<path d="M14 50 C24 30 56 28 72 42 L90 30 L88 50 L90 70 L72 58 C56 72 24 70 14 50Z" fill="#f08a24"/><path d="M34 33 C30 42 30 58 34 67 L42 68 C38 58 38 42 42 32Z M58 36 C55 44 55 56 58 64 L64 61 C62 54 62 46 64 39Z" fill="#fff" stroke="' + INK + '" stroke-width="1.2"/>' +
    eye(24, 46, 3) + '<path d="M80 34 L88 44 M80 66 L88 56" stroke="' + INK + '" stroke-width="1.2"/>');
  A.iTurtle = icon('<ellipse cx="48" cy="54" rx="30" ry="20" fill="#5d8f4a"/><path d="M30 46 L40 40 L56 40 L66 46 L62 58 L48 64 L34 58Z" fill="#7ab060" stroke="#4a7a3a" stroke-width="2"/>' +
    '<ellipse cx="84" cy="50" rx="10" ry="8" fill="#9ccb83"/>' + eye(87, 48, 1.8) + '<path d="M66 66 C76 74 84 76 88 72 C82 66 74 64 66 66Z M66 40 C76 30 84 28 88 32 C82 38 74 42 66 40Z M24 66 C18 74 12 74 10 70 C14 66 20 64 24 66Z" fill="#9ccb83"/>');
  A.iDolphin = icon('<path d="M6 56 C20 38 50 32 74 40 C80 36 86 36 92 40 C86 42 82 44 80 48 C84 56 80 64 70 64 C52 66 30 64 16 60 L4 70 L6 56Z" fill="#7d97b5"/><path d="M40 38 L48 24 L54 37Z" fill="#7d97b5"/>' +
    '<path d="M16 60 C34 66 56 66 70 64 C60 58 40 56 16 60Z" fill="#dfe7f0"/>' + eye(70, 46, 2) + '<path d="M44 60 L40 72 L50 62Z" fill="#6a84a2"/>');
  A.iWhale = icon('<path d="M4 50 C4 34 30 28 56 32 C78 34 94 44 94 56 C94 68 76 72 54 72 C30 72 18 66 14 60 L2 66 L4 50Z" fill="#4f78b8"/><path d="M28 64 C44 72 74 72 90 62 C74 66 46 66 28 64Z" fill="#c9d8ef"/>' +
    '<path d="M60 62 l0 8 M66 62 l0 8 M72 62 l0 7 M78 61 l0 6" stroke="#9fb6d9" stroke-width="1.5"/>' + eye(78, 52, 2.2) + '<path d="M44 66 L40 80 L52 68Z" fill="#3e64a0"/>');
  A.iShark = icon('<path d="M4 52 C20 38 50 32 76 40 C84 42 92 48 96 54 C88 58 80 62 70 62 C50 66 26 62 14 58 L2 68 L6 54 L2 40 Z" fill="#8a99ab"/><path d="M42 38 L52 18 L58 37Z" fill="#8a99ab"/>' +
    '<path d="M14 58 C34 64 60 66 80 60 C60 56 36 56 14 58Z" fill="#e6ebf0"/>' + eye(78, 46, 2) + '<path d="M66 46 v8 M62 46 v8 M58 47 v7" stroke="#6b7a8c" stroke-width="1.5"/><path d="M46 60 L40 74 L54 62Z" fill="#7a899b"/>');
  A.iSeahorse = icon('<path d="M50 14 C64 12 72 22 66 32 L80 30 L80 36 L64 38 C68 46 66 56 58 62 C52 66 52 74 58 80 C64 86 58 94 50 90 C42 86 42 76 44 68 C46 58 52 52 50 44 C48 38 40 36 40 28 C40 20 44 15 50 14Z" fill="#f2a541"/>' +
    '<path d="M38 50 C30 50 30 60 38 62" fill="#f7c47a"/>' + eye(54, 24, 2.4) + '<path d="M46 16 l-2 -6 M52 14 l1 -6 M58 16 l3 -5" stroke="#d98a2a" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M52 40 h6 M52 48 h7 M50 56 h6" stroke="#d98a2a" stroke-width="2" stroke-linecap="round"/>');
  A.iOctopus = icon('<ellipse cx="50" cy="38" rx="24" ry="24" fill="#e56b5d"/><g fill="none" stroke="#e56b5d" stroke-width="7" stroke-linecap="round">' +
    '<path d="M32 54 C24 66 16 66 12 78"/><path d="M38 58 C34 72 26 78 28 90"/><path d="M46 60 C44 74 44 82 40 92"/><path d="M54 60 C56 74 56 82 60 92"/><path d="M62 58 C66 72 74 78 72 90"/><path d="M68 54 C76 66 84 66 88 78"/></g>' +
    eye(42, 40, 3) + eye(58, 40, 3) + cheek(36, 48, 3) + cheek(64, 48, 3));
  A.iNot = icon('<circle cx="50" cy="50" r="34" fill="none" stroke="#7a8599" stroke-width="7"/><path d="M26 26 L74 74" stroke="#7a8599" stroke-width="7" stroke-linecap="round"/><path d="M34 52 C40 42 56 42 62 50 L70 44 L70 58 L62 54 C56 62 40 62 34 52Z" fill="#9aa6b8"/>');

  // weather
  A.iSunny = icon('<g stroke="#f2b632" stroke-width="5" stroke-linecap="round"><path d="M50 8 V20 M50 80 V92 M8 50 H20 M80 50 H92 M20 20 L28 28 M72 72 L80 80 M80 20 L72 28 M28 72 L20 80"/></g><circle cx="50" cy="50" r="22" fill="#f8cf3e"/>' + eye(43, 47, 2.4) + eye(57, 47, 2.4) + '<path d="M43 56 C47 60 53 60 57 56" stroke="' + INK + '" stroke-width="2" fill="none" stroke-linecap="round"/>');
  A.iRainy = icon(cloud(50, 40, 0.8, "#9fb2c8") + '<g stroke="#3b7fd9" stroke-width="4" stroke-linecap="round"><path d="M32 66 L28 78 M50 66 L46 78 M68 66 L64 78 M40 82 L37 92 M58 82 L55 92"/></g>');
  A.iSnowy = icon(cloud(50, 36, 0.8, "#c3cfdd") + '<g stroke="#5c8fd1" stroke-width="2.5" stroke-linecap="round"><path d="M30 64 v14 M23 71 h14 M25 66 l10 10 M35 66 l-10 10 M66 70 v14 M59 77 h14 M61 72 l10 10 M71 72 l-10 10 M48 80 v12 M42 86 h12"/></g>');
  A.iSunhat = icon('<ellipse cx="50" cy="62" rx="44" ry="14" fill="#e8c98a"/><path d="M26 60 C26 36 36 26 50 26 C64 26 74 36 74 60Z" fill="#f1d9a4"/><path d="M27 54 C40 60 60 60 73 54 L74 60 C60 66 40 66 26 60Z" fill="#e0403a"/>');
  A.iUmbrella = icon('<path d="M8 50 C10 24 30 12 50 12 C70 12 90 24 92 50 C86 44 78 44 72 50 C66 44 56 44 50 50 C44 44 34 44 28 50 C22 44 14 44 8 50Z" fill="#3b7fd9"/><path d="M30 48 C34 30 42 18 50 12 C58 18 66 30 70 48" fill="#5b9be6"/>' +
    '<path d="M50 50 V82 C50 90 38 90 38 82" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/>');
  A.iMittens = icon('<path d="M18 80 V44 C18 30 40 28 42 44 L42 34 C42 26 52 26 52 36 L52 58 C52 68 46 80 46 80Z" fill="#e0403a"/><rect x="16" y="78" width="32" height="12" rx="4" fill="#f4ecd8"/>' +
    '<path d="M54 80 V44 C54 30 76 28 78 44 L78 34 C78 26 88 26 88 36 L88 58 C88 68 82 80 82 80Z" fill="#e0403a"/><rect x="52" y="78" width="32" height="12" rx="4" fill="#f4ecd8"/>' +
    '<path d="M22 52 h16 M58 52 h16" stroke="#f4ecd8" stroke-width="3" stroke-dasharray="3 3"/>');
  A.iSunglasses = icon('<path d="M10 40 H90" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M12 40 H44 C44 56 40 64 28 64 C16 64 12 54 12 40Z M56 40 H88 C88 54 84 64 72 64 C60 64 56 56 56 40Z" fill="#2b3a55"/>' +
    '<path d="M18 46 L26 54 M62 46 L70 54" stroke="#8fb2e6" stroke-width="3" stroke-linecap="round"/>');
  A.iBoots = icon('<path d="M16 20 H40 V66 L58 70 C64 72 64 86 58 86 H16Z" fill="#f2c14e"/><path d="M50 26 H74 V70 L90 72 C96 74 96 88 90 88 H50Z" fill="#e9b331"/><rect x="14" y="84" width="46" height="6" rx="3" fill="' + INK + '"/><rect x="48" y="86" width="44" height="6" rx="3" fill="' + INK + '"/>');
  A.iCoat = icon('<path d="M34 14 L50 22 L66 14 L84 24 L92 70 L80 72 L76 46 L76 90 L24 90 L24 46 L20 72 L8 70 L16 24Z" fill="#3a6fa8"/><path d="M50 22 V90" stroke="#2a5280" stroke-width="3"/>' +
    '<circle cx="56" cy="40" r="3" fill="#f4ecd8"/><circle cx="56" cy="56" r="3" fill="#f4ecd8"/><circle cx="56" cy="72" r="3" fill="#f4ecd8"/><path d="M34 14 C38 24 44 26 50 22 C56 26 62 24 66 14" fill="#f4ecd8"/>');

  // ---------------- topic covers ----------------
  A.coverSpace = scene('<rect width="400" height="300" fill="#16205a"/>' + stars(40, 7, 400, 300) + '<circle cx="300" cy="90" r="46" fill="#e8c9a0"/><path d="M254 80 H346 M256 98 H344" stroke="#c4935f" stroke-width="9" opacity=".8"/><ellipse cx="300" cy="90" rx="80" ry="14" fill="none" stroke="#f1dcb4" stroke-width="6" transform="rotate(-16 300 90)"/>' +
    '<circle cx="110" cy="200" r="38" fill="#3b8fd9"/><path d="M92 180 C108 172 120 180 116 192 C112 202 100 198 96 208 C88 200 86 188 92 180Z M126 210 C134 204 146 210 142 222 C136 230 126 226 126 210Z" fill="#4caf50"/><circle cx="170" cy="150" r="10" fill="#d9d4cc"/>');
  A.coverAnimals = scene('<rect width="400" height="300" fill="#d9efc9"/><rect y="210" width="400" height="90" fill="#9ccb83"/>' + cloud(90, 60, 0.8, "#fff") +
    '<g transform="translate(60 120) scale(1.5)">' + A.iCow.replace(/<\/?svg[^>]*>/g, "") + '</g><g transform="translate(200 150) scale(1.1)">' + A.iDuck.replace(/<\/?svg[^>]*>/g, "") + '</g><g transform="translate(270 40) scale(1.8)">' + A.iGiraffe.replace(/<\/?svg[^>]*>/g, "") + "</g>");
  A.coverDinos = scene('<rect width="400" height="300" fill="#fbe2bd"/><path d="M0 220 C80 200 160 230 240 214 C300 202 360 214 400 206 V300 H0Z" fill="#d9a35c"/><path d="M240 214 L290 120 L340 210Z" fill="#b97a3c"/><path d="M280 138 L290 120 L300 138 C294 144 286 144 280 138Z" fill="#e0403a"/>' +
    '<g transform="translate(30 70) scale(2)">' + A.iBrachio.replace(/<\/?svg[^>]*>/g, "") + '</g><g transform="translate(200 150) scale(1.1)">' + A.iTrike.replace(/<\/?svg[^>]*>/g, "") + "</g>");
  A.coverOcean = scene('<rect width="400" height="300" fill="#bfe6f5"/><rect y="70" width="400" height="230" fill="#2f8fc4"/><path d="M0 70 C40 60 80 80 120 70 C160 60 200 80 240 70 C280 60 320 80 360 70 C380 66 390 68 400 70 V90 H0Z" fill="#5fb0dc"/>' +
    '<path d="M0 260 C60 240 120 270 200 252 C280 236 340 262 400 248 V300 H0Z" fill="#e8d3a3"/><g transform="translate(40 90) scale(2.4)">' + A.iWhale.replace(/<\/?svg[^>]*>/g, "") + '</g><g transform="translate(280 180) scale(.9)">' + A.iClownfish.replace(/<\/?svg[^>]*>/g, "") + "</g>" +
    '<path d="M330 252 C326 230 336 220 332 200 M344 252 C348 236 340 226 346 210" stroke="#3d8a4c" stroke-width="6" fill="none" stroke-linecap="round"/>');
  A.coverWeather = scene('<rect width="400" height="300" fill="#cfe8fa"/><g transform="translate(40 30) scale(1.6)">' + A.iSunny.replace(/<\/?svg[^>]*>/g, "") + "</g>" + cloud(270, 110, 1.6, "#fff") +
    '<g fill="none" stroke-width="12" stroke-linecap="round"><path d="M60 300 A150 150 0 0 1 360 300" stroke="#e0403a"/><path d="M72 300 A138 138 0 0 1 348 300" stroke="#f08a24"/><path d="M84 300 A126 126 0 0 1 336 300" stroke="#f5cf2e"/><path d="M96 300 A114 114 0 0 1 324 300" stroke="#4caf50"/><path d="M108 300 A102 102 0 0 1 312 300" stroke="#3b7fd9"/><path d="M120 300 A90 90 0 0 1 300 300" stroke="#7b4bc4"/></g>');
  A.coverBody = scene('<rect width="400" height="300" fill="#fde3e3"/>' + kid(140, 292, 2.6, "#f2c9a0", "#5b8bd6") + '<path transform="translate(240 70) scale(2.4)" d="M0 10 C0 -6 22 -8 24 8 C26 -8 48 -6 48 10 C48 28 24 40 24 46 C24 40 0 28 0 10Z" fill="#e0405a"/>');

  // a simple child figure standing on (x, y), height ~100*s
  function kid(x, y, s, skin, shirt) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + s + ')"><rect x="-12" y="-46" width="24" height="30" rx="8" fill="' + shirt + '"/><rect x="-11" y="-18" width="9" height="18" rx="4" fill="#3a4a6a"/><rect x="2" y="-18" width="9" height="18" rx="4" fill="#3a4a6a"/>' +
      '<rect x="-20" y="-44" width="8" height="22" rx="4" fill="' + shirt + '"/><rect x="12" y="-44" width="8" height="22" rx="4" fill="' + shirt + '"/><circle cx="0" cy="-58" r="12" fill="' + skin + '"/><path d="M-12 -60 C-12 -74 12 -74 12 -60 C6 -66 -6 -66 -12 -60Z" fill="#5a3a22"/>' +
      '<circle cx="-4" cy="-58" r="1.5" fill="' + INK + '"/><circle cx="4" cy="-58" r="1.5" fill="' + INK + '"/><path d="M-4 -53 C-2 -51 2 -51 4 -53" stroke="' + INK + '" stroke-width="1.2" fill="none"/></g>';
  }

  // ---------------- space scenes ----------------
  let rays = "";
  for (let i = 0; i < 12; i++) rays += '<path d="M-9 -80 L0 -102 L9 -80Z" fill="#ffb627" transform="rotate(' + i * 30 + ')"/>';
  A.sun = scene('<rect width="400" height="300" fill="#16205a"/>' + stars(36, 3, 400, 300) + '<g transform="translate(200 150)"><circle r="110" fill="#ffc857" opacity=".12" class="glow"/><g class="rays">' + rays + "</g>" +
    '<circle r="70" fill="#ffc857"/><circle r="70" fill="#ff9f43" opacity=".35" class="sunface"/><circle cx="-18" cy="-20" r="10" fill="#ffe08a" opacity=".7"/>' + eye(-22, -6, 5) + eye(22, -6, 5) + cheek(-34, 12, 7) + cheek(34, 12, 7) +
    '<path d="M-16 18 C-8 28 8 28 16 18" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/></g>' +
    '<g class="st2"><g transform="translate(360 240)"><circle r="12" fill="#3b8fd9"/><path d="M-6 -6 C0 -10 6 -6 4 0 C2 4 -4 2 -6 6Z" fill="#4caf50"/></g><path d="M275 190 L340 228" stroke="#ffe08a" stroke-width="3" stroke-dasharray="6 8" class="beam"/></g>');
  A.earthSpin = scene('<rect width="400" height="300" fill="#16205a"/>' + stars(30, 11, 400, 300) + '<circle cx="-30" cy="150" r="90" fill="#ffc857"/><circle cx="-30" cy="150" r="110" fill="#ffc857" opacity=".15"/>' +
    '<path d="M70 110 L150 120 M70 150 H150 M70 190 L150 180" stroke="#ffe08a" stroke-width="3" stroke-dasharray="8 8" opacity=".7"/>' +
    '<g transform="translate(265 150)"><g class="spin"><circle r="82" fill="#3b8fd9"/><path d="M-50 -40 C-20 -60 10 -50 6 -26 C2 -6 -28 -12 -34 8 C-54 -4 -62 -24 -50 -40Z M20 20 C40 6 66 16 60 40 C52 60 26 56 20 20Z M-30 40 C-20 34 -8 40 -12 52 C-18 60 -30 56 -30 40Z" fill="#4caf50"/>' +
    '<g transform="translate(-82 0) rotate(-90)"><rect x="-9" y="-16" width="18" height="16" fill="#f4ecd8"/><path d="M-12 -16 L0 -27 L12 -16Z" fill="#e0403a"/><rect x="-3" y="-8" width="6" height="8" fill="#8a5a2b"/></g></g>' +
    '<path d="M0 -82 A82 82 0 0 1 0 82 A82 82 0 0 1 0 -82Z" fill="#0b1236" opacity=".55"/></g>');
  const moonPhase = (cls, d) => '<g class="' + cls + '"><circle r="80" fill="#3a4170"/>' + (d ? '<path d="' + d + '" fill="#f1eedf"/>' : "") + "</g>";
  // lit part on the right (waxing, as seen from the northern half of Earth)
  A.moon = scene('<rect width="400" height="300" fill="#121a4a"/>' + stars(44, 5, 400, 300) + '<g transform="translate(200 150)">' +
    moonPhase("ph ph0 ph5", "M0 -80 A80 80 0 0 1 0 80 A80 80 0 0 1 0 -80Z") + moonPhase("ph ph1", "") +
    moonPhase("ph ph2", "M0 -80 A80 80 0 0 1 0 80 A62 80 0 0 0 0 -80Z") + moonPhase("ph ph3", "M0 -80 A80 80 0 0 1 0 80Z") +
    moonPhase("ph ph4", "M0 -80 A80 80 0 0 1 0 80 A50 80 0 0 1 0 -80Z") +
    '<g opacity=".18" fill="#1d2433"><circle cx="20" cy="-30" r="12"/><circle cx="38" cy="18" r="8"/><circle cx="-24" cy="26" r="14"/><circle cx="-30" cy="-24" r="7"/></g></g>');
  A.planets = scene('<rect width="400" height="300" fill="#16205a"/>' + stars(40, 13, 400, 300) + '<circle cx="-60" cy="150" r="100" fill="#ffc857"/>' +
    '<g fill="none" stroke="#3a4a8a" stroke-width="1.5"><circle cx="-60" cy="150" r="120"/><circle cx="-60" cy="150" r="150"/><circle cx="-60" cy="150" r="182"/><circle cx="-60" cy="150" r="215"/><circle cx="-60" cy="150" r="282"/><circle cx="-60" cy="150" r="350"/><circle cx="-60" cy="150" r="410"/><circle cx="-60" cy="150" r="460"/></g>' +
    '<circle cx="58" cy="128" r="4" fill="#bdb6ad"/><circle cx="86" cy="170" r="7" fill="#e8c38a"/><circle cx="121" cy="130" r="8" fill="#3b8fd9"/><circle cx="154" cy="160" r="5" fill="#d0603a"/>' +
    '<circle cx="220" cy="120" r="24" fill="#e8c9a0"/><path d="M198 114 H242 M197 126 H243" stroke="#c4935f" stroke-width="4"/><circle cx="288" cy="176" r="19" fill="#ecd3a0"/><ellipse cx="288" cy="176" rx="34" ry="7" fill="none" stroke="#d9c08a" stroke-width="3"/>' +
    '<circle cx="348" cy="118" r="13" fill="#9fdedc"/><circle cx="392" cy="176" r="12" fill="#4d74d9"/>');
  A.rocket = scene('<rect width="400" height="300" fill="#1b2a6b"/><rect width="400" height="300" fill="#5a7fd1" class="sky"/>' + stars(30, 17, 400, 200) +
    '<rect y="262" width="400" height="38" fill="#6f8f3a" class="ground"/><g transform="translate(200 250)"><g class="ship">' +
    '<g class="flame"><path d="M-14 6 C-14 30 0 44 0 44 C0 44 14 30 14 6Z" fill="#ff9f43"/><path d="M-7 6 C-7 22 0 32 0 32 C0 32 7 22 7 6Z" fill="#ffe08a"/></g>' +
    '<path d="M-22 -40 L-40 4 L-22 0Z M22 -40 L40 4 L22 0Z" fill="#e0403a"/><path d="M0 -130 C30 -100 26 -40 22 6 H-22 C-26 -40 -30 -100 0 -130Z" fill="#f4f1ea"/><path d="M0 -130 C14 -116 20 -102 22 -90 H-22 C-20 -102 -14 -116 0 -130Z" fill="#e0403a"/>' +
    '<circle cy="-56" r="14" fill="#3b7fd9" stroke="#9aa3b5" stroke-width="4"/><circle cx="-4" cy="-60" r="4" fill="#bfe0ff"/></g></g>' +
    '<g class="astro"><g transform="translate(300 90)"><g class="float"><circle r="18" fill="#f4f1ea"/><circle r="12" fill="#2b3a55"/><circle cx="-4" cy="-4" r="3" fill="#8fb2e6"/><rect x="-16" y="16" width="32" height="34" rx="10" fill="#f4f1ea"/><rect x="-28" y="18" width="12" height="26" rx="6" fill="#f4f1ea" transform="rotate(30 -22 18)"/><rect x="16" y="18" width="12" height="26" rx="6" fill="#f4f1ea" transform="rotate(-30 22 18)"/><rect x="-14" y="48" width="12" height="22" rx="6" fill="#f4f1ea"/><rect x="2" y="48" width="12" height="22" rx="6" fill="#f4f1ea"/><rect x="-6" y="24" width="12" height="8" rx="2" fill="#e0403a"/></g></g></g>' +
    '<text x="200" y="120" text-anchor="middle" class="countnum" font-size="90" font-weight="700" fill="#fff"></text>');

  // ---------------- animals ----------------
  let legs = "";
  const legPaths = [
    "M-20 -14 C-50 -50 -80 -40 -96 -6", "M-24 -4 C-60 -26 -90 -10 -104 26", "M-24 6 C-60 10 -86 40 -96 70", "M-20 14 C-46 40 -60 76 -60 104",
    "M20 -14 C50 -50 80 -40 96 -6", "M24 -4 C60 -26 90 -10 104 26", "M24 6 C60 10 86 40 96 70", "M20 14 C46 40 60 76 60 104"];
  legPaths.forEach((d, i) => { legs += '<path class="ct" data-n="' + i + '" d="' + d + '" fill="none" stroke="#3a2f4a" stroke-width="9" stroke-linecap="round"/>'; });
  A.spider = scene('<rect width="400" height="300" fill="#eef3e6"/><g stroke="#c9d1bd" stroke-width="1.2" fill="none"><path d="M0 0 L400 300 M400 0 L0 300 M200 0 V300 M0 150 H400"/><circle cx="200" cy="150" r="60"/><circle cx="200" cy="150" r="110"/><circle cx="200" cy="150" r="170"/></g>' +
    '<g transform="translate(200 140)">' + legs + '<ellipse cx="0" cy="26" rx="34" ry="30" fill="#4a3d5c"/><circle r="26" fill="#5a4b6e"/>' + eye(-10, -4, 5) + eye(10, -4, 5) + cheek(-16, 8, 4) + cheek(16, 8, 4) +
    '<path d="M-6 12 C-2 16 2 16 6 12" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>');
  // camouflage: three animals in matching colors; each target group starts hidden in plain sight
  A.hide = scene('<rect width="400" height="300" fill="#bfe0a8"/><rect x="250" y="0" width="80" height="300" fill="#8a6a4a"/><path d="M262 40 C270 80 258 120 268 160 M300 20 C306 70 296 130 310 200 M284 210 C290 240 280 270 288 300" stroke="#76583a" stroke-width="4" fill="none"/>' +
    leaf(10, 200, -30, 3.2, "#5fa04a") + leaf(60, 260, -60, 2.6, "#4f9440") + leaf(110, 120, 20, 2.8, "#6aad55") + leaf(0, 70, -10, 2.4, "#5fa04a") + leaf(160, 240, -80, 2.2, "#6aad55") + leaf(340, 90, 30, 2, "#5fa04a") + leaf(330, 250, -20, 2.4, "#4f9440") +
    '<g class="tg" data-n="0" transform="translate(118 168)"><ellipse rx="26" ry="16" fill="#62a64c"/><circle cx="-12" cy="-14" r="8" fill="#62a64c"/><circle cx="12" cy="-14" r="8" fill="#62a64c"/>' + eye(-12, -15, 3.2) + eye(12, -15, 3.2) +
    '<path d="M-24 8 C-34 14 -36 20 -30 22 M24 8 C34 14 36 20 30 22" stroke="#56993f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-8 0 C-3 4 3 4 8 0" stroke="#3f7a2e" stroke-width="2" fill="none"/><ellipse rx="40" ry="34" class="ring"/></g>' +
    '<g class="tg" data-n="1" transform="translate(288 92)"><path d="M0 0 C-10 -20 -34 -22 -36 -4 C-38 12 -16 14 0 4 C16 14 38 12 36 -4 C34 -22 10 -20 0 0Z" fill="#86684a"/><path d="M-20 -6 C-14 -10 -8 -8 -6 -2 M20 -6 C14 -10 8 -8 6 -2" stroke="#76583a" stroke-width="2" fill="none"/>' +
    '<rect x="-3" y="-14" width="6" height="26" rx="3" fill="#6e5236"/><path d="M-2 -14 L-8 -24 M2 -14 L8 -24" stroke="#6e5236" stroke-width="1.5"/><ellipse rx="46" ry="34" class="ring"/></g>' +
    '<g class="tg" data-n="2" transform="translate(292 228)"><ellipse rx="18" ry="24" fill="#8c6c4c"/><circle cx="-7" cy="-8" r="6" fill="#9c7c5c"/><circle cx="7" cy="-8" r="6" fill="#9c7c5c"/>' + eye(-7, -8, 2.6) + eye(7, -8, 2.6) +
    '<path d="M-3 -2 L3 -2 L0 3Z" fill="#a8742a"/><path d="M-8 8 l4 3 l4 -3 l4 3 l4 -3" stroke="#7c5c3c" stroke-width="1.5" fill="none"/><ellipse rx="34" ry="38" class="ring"/></g>');

  // ---------------- dinosaurs ----------------
  A.egg = scene('<rect width="400" height="300" fill="#fbe2bd"/><path d="M0 230 C100 214 300 214 400 230 V300 H0Z" fill="#d9a35c"/><ellipse cx="200" cy="238" rx="110" ry="22" fill="#c48a44"/>' +
    '<path d="M110 238 C130 220 150 230 160 216 M240 216 C252 230 272 222 290 238" stroke="#a8742a" stroke-width="5" fill="none" stroke-linecap="round"/>' +
    '<g transform="translate(200 236)"><g class="baby"><path d="M-30 -10 C-34 -50 -10 -70 10 -62 C30 -56 34 -36 26 -22 L40 -26 C48 -24 48 -14 40 -12 L22 -8 C18 0 0 4 -12 2Z" fill="#7cbf6a"/>' + eye(10, -48, 4) + cheek(18, -36, 4) +
    '<path d="M-2 -64 l4 -8 l4 7 M8 -64 l5 -6 l2 7" fill="#5ea04e"/></g>' +
    '<g class="shell"><path d="M-46 -40 C-46 -100 -24 -130 0 -130 C24 -130 46 -100 46 -40 C46 -6 26 4 0 4 C-26 4 -46 -6 -46 -40Z" fill="#f4ecd8"/><g fill="#d9c8a4"><circle cx="-18" cy="-80" r="7"/><circle cx="16" cy="-96" r="5"/><circle cx="20" cy="-50" r="8"/><circle cx="-24" cy="-36" r="5"/></g>' +
    '<path class="crack1" d="M-40 -60 L-26 -70 L-16 -58 L-4 -72" stroke="#7a5a3a" stroke-width="3" fill="none" stroke-linejoin="round"/><path class="crack2" d="M-4 -72 L8 -60 L20 -72 L32 -62 L42 -70" stroke="#7a5a3a" stroke-width="3" fill="none" stroke-linejoin="round"/></g>' +
    '<g class="halves"><path d="M-46 -40 C-46 -14 -26 4 0 4 C26 4 46 -14 46 -40 L32 -32 L20 -42 L8 -30 L-4 -42 L-16 -30 L-28 -42Z" fill="#f4ecd8"/><path d="M-30 -96 C-24 -122 -10 -132 0 -132 C14 -132 28 -120 32 -98 L20 -104 L8 -94 L-4 -106 L-18 -96Z" fill="#f4ecd8" transform="translate(-40 -24) rotate(-24)"/></g></g>');
  // T. rex and a child drawn to the same scale: about 27 px per metre (T. rex ~12 m long, ~4 m tall at the hips; child ~1.2 m)
  A.trex = scene('<rect width="400" height="300" fill="#fbe9cc"/><rect y="250" width="400" height="50" fill="#c9a46a"/>' + cloud(320, 50, 0.7, "#fff") +
    '<g transform="translate(36 250)"><path d="M0 -92 C40 -110 90 -122 140 -124 L190 -134 C200 -150 230 -156 268 -150 C300 -146 312 -132 300 -118 L262 -114 L250 -96 C246 -84 240 -78 232 -76 L222 -80 C210 -84 196 -84 186 -80 L180 -64 L188 0 H170 L158 -60 L130 -62 L140 0 H122 L110 -66 C70 -70 30 -80 0 -92Z" fill="#6f8f3a"/>' +
    '<path d="M262 -114 L300 -118 L298 -110 L262 -106Z" fill="#fff"/><path d="M230 -92 l10 6 M236 -98 l9 7" stroke="#55702a" stroke-width="4" stroke-linecap="round"/>' + eye(250, -138, 5) + '<path d="M120 -112 C150 -116 170 -110 186 -100" stroke="#86a64e" stroke-width="5" fill="none" opacity=".7"/></g>' +
    '<g class="st1 st2">' + kid(270, 250, 0.33, "#f2c9a0", "#e0403a") + '<path d="M270 212 V196" stroke="#1d2433" stroke-width="2"/><path d="M264 202 L270 194 L276 202" fill="none" stroke="#1d2433" stroke-width="2"/></g>' +
    '<g class="st2"><path d="M36 270 H361" stroke="#1d2433" stroke-width="2"/><path d="M36 264 V276 M361 264 V276" stroke="#1d2433" stroke-width="2"/><text x="198" y="292" text-anchor="middle" font-size="16" font-weight="700" fill="#1d2433">about 40 feet</text></g>');
  A.brachio = scene('<rect width="400" height="300" fill="#dff0f7"/><rect y="250" width="400" height="50" fill="#9ccb83"/><rect x="316" y="60" width="16" height="190" fill="#8a5a2b"/>' +
    '<g fill="#4f9440"><circle cx="324" cy="50" r="40"/><circle cx="292" cy="72" r="28"/><circle cx="356" cy="74" r="28"/></g><g class="munch" fill="#6aad55"><circle cx="300" cy="40" r="14"/><circle cx="342" cy="34" r="12"/></g>' +
    '<g transform="translate(60 250)"><path d="M0 -60 C10 -96 60 -110 110 -104 C140 -100 160 -90 170 -80 C176 -70 172 -50 160 -44 C120 -30 50 -30 20 -40 C6 -44 -4 -50 0 -60Z" fill="#8a9fb8"/>' +
    '<path d="M0 -60 C-20 -58 -40 -48 -56 -40" stroke="#8a9fb8" stroke-width="14" stroke-linecap="round" fill="none"/><rect x="20" y="-50" width="20" height="50" rx="8" fill="#71879f"/><rect x="124" y="-52" width="20" height="52" rx="8" fill="#71879f"/><rect x="40" y="-46" width="18" height="46" rx="8" fill="#8a9fb8"/><rect x="144" y="-46" width="18" height="46" rx="8" fill="#8a9fb8"/>' +
    '<g transform="translate(150 -92)"><g class="neck"><path d="M-12 0 C-6 -40 20 -84 60 -110" stroke="#8a9fb8" stroke-width="26" stroke-linecap="round" fill="none"/><ellipse cx="68" cy="-114" rx="20" ry="12" fill="#8a9fb8"/>' + eye(70, -118, 3) + cheek(78, -110, 3) + "</g></g></g>");
  // a dig site: sand patches (targets) cover a skeleton
  let sand = "";
  [[96, 140], [160, 120], [224, 116], [290, 130], [130, 200], [210, 200], [286, 196]].forEach((p, i) => {
    sand += '<g class="tg sand" data-n="' + i + '" transform="translate(' + p[0] + " " + p[1] + ')"><ellipse rx="48" ry="40" fill="#d9a35c"/><ellipse cx="-12" cy="-10" rx="16" ry="8" fill="#e6b877"/><circle cx="18" cy="12" r="3" fill="#b9823e"/><circle cx="-20" cy="16" r="2" fill="#b9823e"/></g>';
  });
  A.dig = scene('<rect width="400" height="300" fill="#e6b877"/><rect width="400" height="40" fill="#fbe2bd"/>' +
    '<g stroke="#f4ecd8" stroke-width="7" stroke-linecap="round" fill="none"><path d="M60 170 C110 150 160 140 220 140 C260 140 290 130 310 118"/><path d="M110 152 V100 M140 146 V96 M170 142 V94 M200 140 V96 M230 140 V100 M260 136 V102"/>' +
    '<path d="M160 146 C150 180 160 210 150 240 M250 140 C260 180 250 210 262 240"/><path d="M150 240 h-14 M262 240 h14"/></g><path d="M300 104 C320 92 350 96 352 114 C352 130 330 134 314 126 Z" fill="#f4ecd8"/><circle cx="330" cy="110" r="5" fill="#e6b877"/>' +
    '<path d="M336 124 l3 6 l3 -6 l3 6" stroke="#e6b877" stroke-width="2" fill="none"/>' + sand +
    '<g transform="translate(360 268) rotate(-30)"><rect x="-4" y="-40" width="8" height="40" rx="3" fill="#8a5a2b"/><rect x="-12" y="-56" width="24" height="18" rx="4" fill="#e0b84a"/></g>');

  // ---------------- ocean ----------------
  let tiles = "";
  const land = [2, 5, 8]; // 3 of the 10 squares are land
  for (let i = 0; i < 10; i++) {
    const x = 30 + (i % 5) * 70, y = 70 + Math.floor(i / 5) * 90;
    tiles += '<g class="ct tile ' + (land.indexOf(i) >= 0 ? "land" : "sea") + '" data-n="' + i + '" transform="translate(' + x + " " + y + ')"><rect width="60" height="80" rx="12" class="face"/>' +
      (land.indexOf(i) >= 0 ? '<path d="M12 56 L26 30 L36 44 L42 36 L52 56Z" fill="#3d8a4c" class="mark"/>' : '<path d="M8 40 C16 34 22 46 30 40 C38 34 44 46 52 40 M8 54 C16 48 22 60 30 54 C38 48 44 60 52 54" stroke="#bfe6f5" stroke-width="3" fill="none" class="mark"/>') + "</g>";
  }
  A.ocean10 = scene('<rect width="400" height="300" fill="#eaf6fb"/>' + tiles);
  A.whale = scene('<rect width="400" height="300" fill="#bfe6f5"/><rect y="120" width="400" height="180" fill="#2f8fc4"/><path d="M0 120 C40 110 80 130 120 120 C160 110 200 130 240 120 C280 110 320 130 360 120 C380 116 390 118 400 120 V140 H0Z" fill="#5fb0dc"/>' +
    cloud(80, 50, 0.6, "#fff") + '<g transform="translate(200 190)"><g class="body"><g class="spout"><path d="M50 -60 C40 -90 20 -100 10 -96 M50 -60 C50 -96 50 -110 50 -116 M50 -60 C60 -90 80 -100 90 -96" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/></g>' +
    '<path d="M-150 10 C-150 -40 -60 -60 20 -56 C80 -52 120 -30 120 4 C120 36 70 50 0 50 C-70 50 -110 36 -126 22 L-170 40 L-160 4 L-178 -24 L-140 -6Z" fill="#4f78b8"/><path d="M-80 34 C-20 52 60 52 110 22 C60 36 -10 38 -80 34Z" fill="#c9d8ef"/>' +
    '<ellipse cx="50" cy="-56" rx="8" ry="3" fill="#2d4f86"/>' + eye(72, -6, 5) + cheek(84, 10, 5) + '<path d="M-10 40 L-30 76 L10 46Z" fill="#3e64a0"/></g></g>' +
    '<path d="M0 120 C40 110 80 130 120 120 C160 110 200 130 240 120 C280 110 320 130 360 120 C380 116 390 118 400 120 V126 C390 124 380 122 360 126 C320 136 280 116 240 126 C200 136 160 116 120 126 C80 136 40 116 0 126Z" fill="#8ccbe8" opacity=".7"/>');
  let arms = "";
  ["M-30 20 C-60 50 -90 40 -110 70", "M-20 30 C-40 70 -70 80 -70 110", "M-8 34 C-12 76 -30 96 -20 120", "M8 34 C12 76 30 96 20 120",
   "M20 30 C40 70 70 80 70 110", "M30 20 C60 50 90 40 110 70", "M-36 8 C-70 20 -96 0 -120 20", "M36 8 C70 20 96 0 120 20"].forEach((d) => {
    arms += '<path d="' + d + '" class="arm" fill="none" stroke-width="16" stroke-linecap="round"/>';
  });
  A.octopus = scene('<rect width="400" height="300" fill="#2f8fc4"/><path d="M0 150 C80 130 160 160 240 144 C300 134 360 150 400 140 V300 H0Z" fill="#e2c890"/>' +
    '<g fill="#d4b47a"><circle cx="60" cy="250" r="4"/><circle cx="140" cy="262" r="3"/><circle cx="300" cy="256" r="5"/><circle cx="350" cy="270" r="3"/><circle cx="220" cy="276" r="4"/></g>' +
    '<path d="M24 220 C20 190 34 170 28 140 M44 220 C50 196 40 180 48 160" stroke="#3d8a4c" stroke-width="7" fill="none" stroke-linecap="round"/>' +
    '<g transform="translate(200 170)"><g class="octo">' + arms + '<ellipse cy="-20" rx="56" ry="60" class="skin"/>' + eye(-20, -14, 7) + eye(20, -14, 7) + cheek(-32, 4, 6) + cheek(32, 4, 6) +
    '<path d="M-8 6 C-3 12 3 12 8 6" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/><g class="spots"><circle cx="-24" cy="-50" r="6"/><circle cx="16" cy="-58" r="5"/><circle cx="30" cy="-36" r="4"/></g></g></g>');

  // ---------------- weather ----------------
  A.rain = scene('<rect width="400" height="300" fill="#cfe8fa"/><path d="M0 230 C60 220 120 240 200 230 C280 220 340 240 400 230 V300 H0Z" fill="#3b8fd9"/><path d="M0 230 L0 200 L60 180 L120 214 L120 232Z" fill="#9ccb83"/>' +
    '<g transform="translate(70 66)"><g class="sunb"><g class="rays2">' + rays.replace(/M-9 -80 L0 -102 L9 -80Z/g, "M-5 -40 L0 -54 L5 -40Z") + '</g><circle r="34" fill="#ffc857"/>' + eye(-10, -4, 3) + eye(10, -4, 3) + '<path d="M-8 8 C-4 12 4 12 8 8" stroke="' + INK + '" stroke-width="2.5" fill="none" stroke-linecap="round"/></g></g>' +
    '<g class="vapor" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"><path d="M180 220 C170 200 190 190 180 170"/><path d="M230 220 C220 200 240 190 230 170"/><path d="M280 220 C270 200 290 190 280 170"/></g>' +
    '<g transform="translate(250 80)"><g class="raincloud">' + cloud(0, 0, 1.3, "#fff").replace(/fill="#fff"/g, 'class="cl"') + "</g></g>" +
    '<g class="drops" fill="#3b7fd9"><path d="M200 130 C196 140 196 146 200 146 C204 146 204 140 200 130Z"/><path d="M240 140 C236 150 236 156 240 156 C244 156 244 150 240 140Z"/><path d="M280 128 C276 138 276 144 280 144 C284 144 284 138 280 128Z"/><path d="M220 160 C216 170 216 176 220 176 C224 176 224 170 220 160Z"/><path d="M262 166 C258 176 258 182 262 182 C266 182 266 176 262 166Z"/><path d="M300 150 C296 160 296 166 300 166 C304 166 304 160 300 150Z"/></g>');
  const arcs = ["#e0403a", "#f08a24", "#f5cf2e", "#4caf50", "#3b7fd9", "#7b4bc4"].map((c, i) => {
    const r = 170 - i * 18;
    return '<path class="arc arc' + (i + 1) + '" d="M' + (200 - r) + " 270 A" + r + " " + r + " 0 0 1 " + (200 + r) + ' 270" stroke="' + c + '" stroke-width="18" fill="none"/><path d="M' + (200 - r) + " 270 A" + r + " " + r + " 0 0 1 " + (200 + r) + ' 270" stroke="#c9d6e3" stroke-width="16" fill="none" stroke-dasharray="4 8" class="ghost ghost' + (i + 1) + '"/>';
  }).join("");
  A.rainbow = scene('<rect width="400" height="300" fill="#e3f1fb"/>' + arcs + cloud(40, 262, 1, "#fff") + cloud(360, 262, 1, "#fff"));
  // thermometer + a pot: ice cube, water, steam (primer.js "water" hook moves the red bar and picks the state)
  A.thermo = scene('<rect width="400" height="300" fill="#eef5fa"/><g transform="translate(60 40)"><rect x="-14" y="0" width="28" height="200" rx="14" fill="#fff" stroke="#9aa6b8" stroke-width="3"/><circle cy="214" r="22" fill="#e0403a"/>' +
    '<rect class="merc" x="-7" y="10" width="14" height="196" rx="7" fill="#e0403a"/><g font-size="13" fill="#4a5468" font-weight="700"><text x="24" y="28">212°F</text><text x="24" y="44">100°C</text><text x="24" y="150">32°F</text><text x="24" y="166">0°C</text></g>' +
    '<path d="M14 36 H20 M14 156 H20" stroke="#4a5468" stroke-width="2"/></g>' +
    '<g transform="translate(250 190)"><g class="state ice"><path d="M-50 -30 L0 -56 L50 -30 L50 30 L0 56 L-50 30Z" fill="#cfeaf7" stroke="#8cc6e3" stroke-width="3"/><path d="M-50 -30 L0 -4 L50 -30 M0 -4 V56" stroke="#8cc6e3" stroke-width="3" fill="none"/><path d="M-30 -24 L-10 -34" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' + eye(-22, 10, 4) + eye(20, 10, 4) + '<path d="M-8 28 C-3 22 3 22 8 28" stroke="' + INK + '" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>' +
    '<g class="state liquid"><path d="M-70 -10 H70 L60 60 H-60Z" fill="#9aa6b8"/><path d="M-64 0 H64 L58 50 H-58Z" fill="#3b8fd9"/><path d="M-58 4 C-40 -4 -20 12 0 4 C20 -4 40 12 58 4" stroke="#8fc4f0" stroke-width="4" fill="none"/>' + eye(-18, 26, 4) + eye(18, 26, 4) + '<path d="M-8 36 C-3 42 3 42 8 36" stroke="' + INK + '" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>' +
    '<g class="state steam"><path d="M-70 -10 H70 L60 60 H-60Z" fill="#9aa6b8"/><path d="M-64 16 H64 L58 50 H-58Z" fill="#3b8fd9"/><g fill="#3b8fd9"><circle cx="-30" cy="24" r="5" fill="#8fc4f0"/><circle cx="10" cy="30" r="6" fill="#8fc4f0"/><circle cx="36" cy="22" r="4" fill="#8fc4f0"/></g>' +
    '<g class="puffs" stroke="#b9c6d6" stroke-width="7" fill="none" stroke-linecap="round"><path d="M-36 -20 C-50 -50 -20 -60 -36 -100"/><path d="M0 -20 C-14 -50 16 -64 0 -110"/><path d="M36 -20 C22 -50 52 -60 36 -100"/></g>' +
    '<path d="M-80 60 H80 L70 72 H-70Z" fill="#e0403a" opacity=".85"/><path d="M-50 72 C-40 90 -30 80 -20 92 M0 72 C10 92 20 80 30 94" stroke="#f08a24" stroke-width="6" fill="none" stroke-linecap="round"/></g></g>');
  A.snow = scene('<rect width="400" height="300" fill="#2c4a7a"/><rect width="400" height="300" fill="#5a7fb5" opacity=".35"/>' + stars(30, 23, 400, 160) +
    '<path d="M0 250 C80 236 160 256 240 244 C300 236 360 250 400 242 V300 H0Z" fill="#f4f8fc"/><g class="flakes"></g>');

  // ---------------- my body ----------------
  A.heart = scene('<rect width="400" height="300" fill="#fde3e3"/><g transform="translate(200 160)"><g class="beat"><path d="M0 -40 C-10 -86 -96 -86 -96 -24 C-96 26 -30 60 0 96 C30 60 96 26 96 -24 C96 -86 10 -86 0 -40Z" fill="#e0405a"/>' +
    '<path d="M-60 -52 C-74 -44 -78 -30 -74 -16" stroke="#f59aa8" stroke-width="10" fill="none" stroke-linecap="round"/>' + eye(-28, -8, 6) + eye(28, -8, 6) + cheek(-44, 12, 7) + cheek(44, 12, 7) +
    '<path d="M-12 14 C-6 22 6 22 12 14" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>' +
    '<g class="pulse" stroke="#e0405a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M10 250 H110 L126 220 L142 280 L158 236 L170 250 H230 L246 220 L262 280 L278 236 L290 250 H390"/></g>');
  A.lungs = scene('<rect width="400" height="300" fill="#e6f2f5"/>' + '<g transform="translate(200 200)"><path d="M-110 100 C-110 40 -70 10 0 10 C70 10 110 40 110 100Z" fill="#7cc4b2"/><circle cy="-120" r="46" fill="#f2c9a0"/>' + eye(-16, -124, 4) + eye(16, -124, 4) +
    '<path d="M-10 -104 C-4 -100 4 -100 10 -104" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-46 -132 C-46 -176 46 -176 46 -132 C30 -150 -30 -150 -46 -132Z" fill="#5a3a22"/>' +
    '<path d="M0 -74 V-10 M0 -10 L-20 10 M0 -10 L20 10" stroke="#b5d8e0" stroke-width="8" stroke-linecap="round" fill="none"/>' +
    '<g transform="translate(-40 30)"><g class="lung"><path d="M18 -36 C-10 -40 -34 -10 -36 30 C-38 60 -10 66 14 54 C24 48 26 20 26 -10 C26 -26 24 -34 18 -36Z" fill="#f08aa0"/><path d="M14 -20 C0 0 -10 20 -14 40" stroke="#e06a84" stroke-width="3" fill="none"/></g></g>' +
    '<g transform="translate(40 30)"><g class="lung"><path d="M-18 -36 C10 -40 34 -10 36 30 C38 60 10 66 -14 54 C-24 48 -26 20 -26 -10 C-26 -26 -24 -34 -18 -36Z" fill="#f08aa0"/><path d="M-14 -20 C0 0 10 20 14 40" stroke="#e06a84" stroke-width="3" fill="none"/></g></g>' +
    '<g class="air" stroke="#8fc4f0" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-70 -110 C-60 -100 -50 -106 -40 -110"/><path d="M-80 -96 C-66 -84 -54 -90 -42 -96"/></g></g>');
  A.skeleton = scene('<rect width="400" height="300" fill="#2b3a55"/><g stroke="#f4f1ea" stroke-linecap="round" fill="none" transform="translate(200 0)">' +
    '<g data-part="skull" class="part"><ellipse cx="0" cy="44" rx="28" ry="30" fill="#f4f1ea" stroke="none"/><rect x="-14" y="66" width="28" height="14" rx="5" fill="#f4f1ea" stroke="none"/><circle cx="-10" cy="44" r="7" fill="#2b3a55" stroke="none"/><circle cx="10" cy="44" r="7" fill="#2b3a55" stroke="none"/><path d="M-3 58 L0 52 L3 58Z" fill="#2b3a55" stroke="none"/></g>' +
    '<path d="M0 80 V176" stroke-width="7"/><path d="M-44 96 H44" stroke-width="7"/>' +
    '<g data-part="ribs" class="part" stroke-width="6"><path d="M-6 108 C-34 108 -40 120 -36 128 M6 108 C34 108 40 120 36 128 M-6 124 C-36 124 -42 136 -38 144 M6 124 C36 124 42 136 38 144 M-6 140 C-34 140 -40 150 -36 158 M6 140 C34 140 40 150 36 158"/></g>' +
    '<path d="M-44 96 L-58 150 L-66 196 M44 96 L58 150 L66 196" stroke-width="7"/>' +
    '<g data-part="hand" class="part" stroke-width="4"><path d="M66 196 l-4 18 M66 196 l2 20 M66 196 l7 18 M66 196 l11 12 M66 196 l-9 10"/></g><path d="M-66 196 l4 18 M-66 196 l-2 20 M-66 196 l-7 18 M-66 196 l-11 12 M-66 196 l9 10" stroke-width="4"/>' +
    '<path d="M-26 176 C-26 190 26 190 26 176 Z" fill="#f4f1ea" stroke-width="4"/><g data-part="thigh" class="part" stroke-width="9"><path d="M-16 190 L-20 244 M16 190 L20 244"/></g>' +
    '<path d="M-20 244 L-22 286 M20 244 L22 286 M-22 286 h-14 M22 286 h14" stroke-width="7"/></g>');
  A.senses = scene('<rect width="400" height="300" fill="#fff1e0"/><g transform="translate(170 150)"><circle r="96" fill="#f2c9a0"/><path d="M-96 -10 C-100 -90 -40 -118 10 -110 C70 -100 104 -60 96 -10 C80 -50 40 -70 0 -66 C-40 -64 -80 -50 -96 -10Z" fill="#5a3a22"/>' +
    '<g data-part="ears" class="part"><ellipse cx="-98" cy="6" rx="14" ry="24" fill="#eab48a"/><ellipse cx="98" cy="6" rx="14" ry="24" fill="#eab48a"/></g>' +
    '<g data-part="eyes" class="part"><ellipse cx="-34" cy="-4" rx="16" ry="18" fill="#fff"/><ellipse cx="34" cy="-4" rx="16" ry="18" fill="#fff"/>' + eye(-32, -2, 9) + eye(36, -2, 9) + "</g>" +
    '<g data-part="nose" class="part"><path d="M0 4 C-8 24 -14 34 -4 38 H8 C14 34 8 24 0 4Z" fill="#e0a27a"/></g>' +
    '<g data-part="tongue" class="part"><path d="M-34 52 C-20 76 20 76 34 52Z" fill="#8a2a3a"/><path d="M-16 62 C-14 82 14 82 16 62 C8 58 -8 58 -16 62Z" fill="#f07a8a"/></g>' + cheek(-58, 34, 9) + cheek(58, 34, 9) + "</g>" +
    '<g data-part="skin" class="part" transform="translate(330 190)"><path d="M-30 60 V-4 C-30 -14 -18 -14 -18 -4 V-40 C-18 -52 -4 -52 -4 -40 V-50 C-4 -62 10 -62 10 -50 V-40 C10 -52 24 -52 24 -40 V-16 C24 -26 36 -26 36 -14 V20 C36 46 20 60 6 60Z" fill="#f2c9a0" stroke="#e0a27a" stroke-width="2"/></g>');
  A.brain = scene('<rect width="400" height="300" fill="#efe9fb"/>' + '<g transform="translate(120 150)"><path d="M-10 160 V40" stroke="#c9b8ec" stroke-width="40" stroke-linecap="round"/><circle cy="-6" r="70" fill="#f2c9a0"/>' +
    '<path d="M-58 -26 C-62 -62 -30 -80 0 -74 C30 -80 62 -62 58 -26 C70 -10 58 10 40 6 C30 20 10 18 0 10 C-10 18 -30 20 -40 6 C-58 10 -70 -10 -58 -26Z" fill="#f4a6c0"/>' +
    '<path d="M0 -72 V8 M-40 -50 C-30 -40 -40 -26 -28 -18 M40 -50 C30 -40 40 -26 28 -18 M-20 -66 C-10 -56 -22 -46 -12 -36 M20 -66 C10 -56 22 -46 12 -36" stroke="#e07a9e" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    eye(-22, 26, 5) + eye(22, 26, 5) + '<path d="M-8 44 C-3 48 3 48 8 44" stroke="' + INK + '" stroke-width="3" fill="none" stroke-linecap="round"/></g>' +
    '<path class="nerve" d="M150 190 C200 190 230 140 290 120" stroke="#b39ddb" stroke-width="5" fill="none" stroke-dasharray="2 8" stroke-linecap="round"/><path class="nerve" d="M130 230 C200 250 240 250 300 262" stroke="#b39ddb" stroke-width="5" fill="none" stroke-dasharray="2 8" stroke-linecap="round"/>' +
    '<circle class="zap zap1" r="9" fill="#ffc857"/><circle class="zap zap2" r="9" fill="#ffc857"/>' +
    '<g transform="translate(310 110)"><g class="wave"><path d="M-20 40 V-4 C-20 -14 -8 -14 -8 -4 V-30 C-8 -42 6 -42 6 -30 V-36 C6 -48 20 -48 20 -36 V-26 C20 -38 34 -38 34 -26 V-6 C34 -16 46 -16 46 -4 V16 C46 32 30 40 16 40Z" fill="#f2c9a0" stroke="#e0a27a" stroke-width="2"/></g></g>' +
    '<g transform="translate(330 262)"><path d="M-40 0 C-40 -26 30 -30 40 -8 C46 6 20 14 -20 14 C-34 14 -40 8 -40 0Z" fill="#f2c9a0" stroke="#e0a27a" stroke-width="2"/><g class="toes" fill="#f2c9a0" stroke="#e0a27a" stroke-width="2"><circle cx="34" cy="-16" r="7"/><circle cx="20" cy="-22" r="6"/><circle cx="6" cy="-24" r="5.5"/><circle cx="-6" cy="-24" r="5"/><circle cx="-17" cy="-22" r="4.5"/></g></g>');

  // ---------------- talk strip symbols (our own drawings, not any AAC product's symbol set) ----------------
  A.t_like = icon('<circle cx="50" cy="50" r="40" fill="#f8cf3e"/>' + eye(36, 42, 5) + eye(64, 42, 5) + '<path d="M30 58 C38 74 62 74 70 58" stroke="' + INK + '" stroke-width="6" fill="none" stroke-linecap="round"/>' + cheek(26, 58, 6) + cheek(74, 58, 6));
  A.t_more = icon('<path d="M16 62 C16 46 30 40 42 46 L50 52 L58 46 C70 40 84 46 84 62 C84 76 70 84 50 84 C30 84 16 76 16 62Z" fill="#f2c9a0" stroke="#d99a6c" stroke-width="3"/><circle cx="50" cy="26" r="16" fill="#3d8a4c"/><path d="M50 16 V36 M40 26 H60" stroke="#fff" stroke-width="6" stroke-linecap="round"/>');
  A.t_stop = icon('<polygon points="34,10 66,10 90,34 90,66 66,90 34,90 10,66 10,34" fill="#d23c3c" stroke="#fff" stroke-width="4"/><path d="M38 72 V40 C38 34 46 34 46 40 V32 C46 26 54 26 54 32 V36 C54 30 62 30 62 36 V44 C62 40 68 40 68 46 V60 C68 70 62 76 52 76 H44 C40 76 38 74 38 72Z" fill="#fff"/>');
  A.t_help = icon('<circle cx="50" cy="66" r="22" fill="#5b8bd6"/><circle cx="50" cy="34" r="14" fill="#f2c9a0"/><path d="M70 58 L82 22" stroke="#f2c9a0" stroke-width="10" stroke-linecap="round"/><circle cx="83" cy="18" r="8" fill="#f2c9a0"/>' + eye(45, 33, 2.2) + eye(55, 33, 2.2));
  A.t_yes = icon('<circle cx="50" cy="50" r="40" fill="#2e8b57"/><path d="M28 52 L44 68 L74 34" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>');
  A.t_no = icon('<circle cx="50" cy="50" r="40" fill="#6b7489"/><path d="M32 32 L68 68 M68 32 L32 68" stroke="#fff" stroke-width="10" stroke-linecap="round"/>');
  A.t_speak = icon('<path d="M14 38 H32 L54 18 V82 L32 62 H14Z" fill="currentColor"/><path d="M66 34 C74 42 74 58 66 66 M76 24 C90 38 90 62 76 76" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/>');

  window.ART = A;
})();
