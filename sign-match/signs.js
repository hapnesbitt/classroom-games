// Sign Match: community signs drawn here as simple SVG (standard public signs, our own drawings). Each: word + svg body.
// viewBox is always 0 0 100 100. To add a sign: one entry, a unique word, and an svg drawn in that box.
(function () {
  const person = (x, fill) => `<circle cx="${x}" cy="22" r="7" fill="${fill}"/><rect x="${x - 8}" y="32" width="16" height="26" rx="4" fill="${fill}"/>` +
    `<rect x="${x - 7}" y="56" width="6" height="22" fill="${fill}"/><rect x="${x + 1}" y="56" width="6" height="22" fill="${fill}"/>`;
  const dress = (x, fill) => `<circle cx="${x}" cy="22" r="7" fill="${fill}"/><path d="M${x - 6} 32 h12 l8 30 h-28 z" fill="${fill}"/>` +
    `<rect x="${x - 6}" y="60" width="5" height="18" fill="${fill}"/><rect x="${x + 1}" y="60" width="5" height="18" fill="${fill}"/>`;
  const label = (t, y, size, fill) => `<text x="50" y="${y}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="${size}" fill="${fill}">${t}</text>`;
  window.SIGNS = [
    { word: "stop", svg: `<polygon points="30,4 70,4 96,30 96,70 70,96 30,96 4,70 4,30" fill="#c8102e" stroke="#fff" stroke-width="3"/>${label("STOP", 60, 28, "#fff")}` },
    { word: "exit", svg: `<rect x="4" y="22" width="92" height="56" rx="6" fill="#fff" stroke="#c8102e" stroke-width="5"/>${label("EXIT", 63, 30, "#c8102e")}` },
    { word: "men", svg: `<rect x="8" y="4" width="84" height="92" rx="6" fill="#1d2433"/>${person(50, "#fff")}${label("MEN", 93, 14, "#fff")}` },
    { word: "women", svg: `<rect x="8" y="4" width="84" height="92" rx="6" fill="#1d2433"/>${dress(50, "#fff")}${label("WOMEN", 93, 14, "#fff")}` },
    { word: "restroom", svg: `<rect x="4" y="4" width="92" height="92" rx="6" fill="#1f5fa8"/>${person(30, "#fff")}${dress(70, "#fff")}${label("RESTROOM", 93, 12, "#fff")}` },
    { word: "walk", svg: `<rect x="8" y="8" width="84" height="84" rx="8" fill="#111"/><circle cx="52" cy="24" r="7" fill="#fff"/>` +
      `<path d="M50 33 l-8 22 l-10 20 M50 33 l4 22 l12 18 M48 40 l-12 8 M50 40 l14 6" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none"/>` },
    { word: "don't walk", svg: `<rect x="8" y="8" width="84" height="84" rx="8" fill="#111"/><g fill="#f28c28">` +
      `<rect x="30" y="26" width="9" height="34" rx="4.5"/><rect x="41" y="20" width="9" height="38" rx="4.5"/>` +
      `<rect x="52" y="22" width="9" height="36" rx="4.5"/><rect x="63" y="28" width="9" height="32" rx="4.5"/>` +
      `<rect x="30" y="46" width="42" height="34" rx="10"/><rect x="14" y="50" width="22" height="10" rx="5" transform="rotate(35 30 55)"/></g>` },
    { word: "danger", svg: `<rect x="4" y="12" width="92" height="76" rx="4" fill="#fff" stroke="#111" stroke-width="3"/><rect x="8" y="16" width="84" height="32" fill="#111"/>` +
      `<ellipse cx="50" cy="32" rx="36" ry="12" fill="#c8102e" stroke="#fff" stroke-width="2"/>${label("DANGER", 37, 14, "#fff")}${label("KEEP OUT", 74, 17, "#111")}` },
    { word: "do not enter", svg: `<circle cx="50" cy="50" r="46" fill="#c8102e"/><rect x="18" y="42" width="64" height="16" fill="#fff"/>` },
    { word: "hospital", svg: `<rect x="4" y="4" width="92" height="92" rx="6" fill="#1f5fa8"/>${label("H", 72, 64, "#fff")}` },
    { word: "caution", svg: `<polygon points="50,6 96,90 4,90" fill="#ffd200" stroke="#111" stroke-width="5" stroke-linejoin="round"/>${label("!", 80, 52, "#111")}` },
    { word: "railroad crossing", svg: `<circle cx="50" cy="50" r="46" fill="#ffd200" stroke="#111" stroke-width="4"/>` +
      `<path d="M22 22 L78 78 M78 22 L22 78" stroke="#111" stroke-width="8"/><text x="24" y="57" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="18" fill="#111">R</text><text x="76" y="57" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="18" fill="#111">R</text>` },
    { word: "elevator", svg: `<rect x="14" y="4" width="72" height="92" rx="6" fill="#d9dde4" stroke="#4a5468" stroke-width="4"/>` +
      `<polygon points="50,18 66,40 34,40" fill="#1d2433"/><polygon points="50,82 66,60 34,60" fill="#1d2433"/>` },
    { word: "closed", svg: `<path d="M50 4 L22 30 M50 4 L78 30" stroke="#4a5468" stroke-width="3" fill="none"/><circle cx="50" cy="5" r="3" fill="#4a5468"/>` +
      `<rect x="6" y="30" width="88" height="44" rx="6" fill="#c8102e"/>${label("CLOSED", 59, 18, "#fff")}` },
    { word: "open", svg: `<path d="M50 4 L22 30 M50 4 L78 30" stroke="#4a5468" stroke-width="3" fill="none"/><circle cx="50" cy="5" r="3" fill="#4a5468"/>` +
      `<rect x="6" y="30" width="88" height="44" rx="6" fill="#2e8b6f"/>${label("OPEN", 61, 26, "#fff")}` },
    { word: "no smoking", svg: `<circle cx="50" cy="50" r="42" fill="#fff" stroke="#c8102e" stroke-width="8"/><rect x="18" y="46" width="52" height="10" fill="#111"/>` +
      `<rect x="70" y="46" width="10" height="10" fill="#f28c28"/><path d="M22 22 L78 78" stroke="#c8102e" stroke-width="8"/>` },
  ];
})();
