// A QR code from a link, made on this device (ISO/IEC 18004, model 2, versions 1 to 25). The link's address goes in as bytes and the practice
// after the # in the code's own tighter alphabet, which makes the squares bigger and easier to scan.
(function (root) {
  "use strict";
  var ALNUM = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:", MAX = 25;
  // For levels L (7% can be damaged) and M (15%), by version: correction bytes in a block, and number of blocks.
  var EXTRA = { L: [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26], M: [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28] };
  var BLOCKS = { L: [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12], M: [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21] };

  function rawBits(v) {
    var n = (16 * v + 128) * v + 64;
    if (v >= 2) { var a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; }
    return n;
  }
  function dataBytes(v, level) { return Math.floor(rawBits(v) / 8) - EXTRA[level][v] * BLOCKS[level][v]; }

  function bytesOf(s) { return unescape(encodeURIComponent(s)).split("").map(function (c) { return c.charCodeAt(0); }); }

  // The bits for version v: bytes up to and including the #, then the rest in the tight alphabet.
  function bits(head, tail, v) {
    var out = [], i;
    function add(n, len) { for (var k = len - 1; k >= 0; k--) out.push((n >>> k) & 1); }
    var b = bytesOf(head);
    add(4, 4); add(b.length, v < 10 ? 8 : 16); b.forEach(function (x) { add(x, 8); });
    if (tail) {
      add(2, 4); add(tail.length, v < 10 ? 9 : 11);
      for (i = 0; i + 1 < tail.length; i += 2) add(ALNUM.indexOf(tail[i]) * 45 + ALNUM.indexOf(tail[i + 1]), 11);
      if (i < tail.length) add(ALNUM.indexOf(tail[i]), 6);
    }
    return out;
  }

  function times(x, y) { for (var z = 0, i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; }
  function correction(data, n) {
    var gen = [], r = 1, i, j, rest = [];
    for (i = 0; i < n; i++) gen.push(i === n - 1 ? 1 : 0);
    for (i = 0; i < n; i++) { for (j = 0; j < n; j++) { gen[j] = times(gen[j], r); if (j + 1 < n) gen[j] ^= gen[j + 1]; } r = times(r, 2); }
    for (i = 0; i < n; i++) rest.push(0);
    data.forEach(function (b) { var f = b ^ rest.shift(); rest.push(0); for (var k = 0; k < n; k++) rest[k] ^= times(gen[k], f); });
    return rest;
  }

  function withCorrection(data, v, level) {
    var n = BLOCKS[level][v], ec = EXTRA[level][v], raw = Math.floor(rawBits(v) / 8), short = n - raw % n, len = Math.floor(raw / n), blocks = [], k = 0, out = [], i, j;
    for (i = 0; i < n; i++) { var d = data.slice(k, k + len - ec + (i < short ? 0 : 1)); k += d.length; blocks.push({ d: d, e: correction(d, ec) }); }
    for (i = 0; i <= len - ec; i++) for (j = 0; j < n; j++) if (i < blocks[j].d.length) out.push(blocks[j].d[i]);
    for (i = 0; i < ec; i++) for (j = 0; j < n; j++) out.push(blocks[j].e[i]);
    return out;
  }

  function masked(m, x, y) {
    switch (m) {
      case 0: return (x + y) % 2 === 0; case 1: return y % 2 === 0; case 2: return x % 3 === 0; case 3: return (x + y) % 3 === 0;
      case 4: return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; case 5: return x * y % 2 + x * y % 3 === 0;
      case 6: return (x * y % 2 + x * y % 3) % 2 === 0; default: return ((x + y) % 2 + x * y % 3) % 2 === 0;
    }
  }

  function draw(bytes, v, level) {
    var size = v * 4 + 17, on = [], fixed = [], x, y, i, j;
    for (y = 0; y < size; y++) { on.push([]); fixed.push([]); for (x = 0; x < size; x++) { on[y].push(false); fixed[y].push(false); } }
    function set(x, y, dark) { on[y][x] = !!dark; fixed[y][x] = true; }
    function format(mask) {
      var d = (level === "L" ? 1 : 0) << 3 | mask, r = d, b, i;
      for (i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      b = (d << 10 | r) ^ 0x5412;
      function at(i) { return (b >>> i) & 1; }
      for (i = 0; i <= 5; i++) set(8, i, at(i));
      set(8, 7, at(6)); set(8, 8, at(7)); set(7, 8, at(8));
      for (i = 9; i < 15; i++) set(14 - i, 8, at(i));
      for (i = 0; i < 8; i++) set(size - 1 - i, 8, at(i));
      for (i = 8; i < 15; i++) set(8, size - 15 + i, at(i));
      set(8, size - 8, 1);
    }
    for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var q = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
        if (xx >= 0 && yy >= 0 && xx < size && yy < size) set(xx, yy, q !== 2 && q !== 4);
      }
    });
    var spots = [];
    if (v > 1) {
      var n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2;
      for (i = 0, x = size - 7; i < n - 1; i++, x -= step) spots.unshift(x);
      spots.unshift(6);
    }
    spots.forEach(function (sx, a) { spots.forEach(function (sy, b) {
      if ((a === 0 && b === 0) || (a === 0 && b === spots.length - 1) || (a === spots.length - 1 && b === 0)) return;
      for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(sx + dx, sy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }); });
    format(0);
    if (v >= 7) {
      var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      var vb = v << 12 | r;
      for (i = 0; i < 18; i++) { var bit = (vb >>> i) & 1, a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, bit); set(b, a, bit); }
    }
    i = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
        x = right - j; y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!fixed[y][x] && i < bytes.length * 8) { on[y][x] = ((bytes[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; }
      }
    }
    function flip(m) { for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) if (!fixed[y][x] && masked(m, x, y)) on[y][x] = !on[y][x]; }
    var best = 0, low = Infinity;
    for (var m = 0; m < 8; m++) { flip(m); format(m); var p = penalty(on, size); if (p < low) { low = p; best = m; } flip(m); }
    flip(best); format(best);
    return on;
  }

  function penalty(on, size) {
    var p = 0, dark = 0, x, y, n;
    function line(at) {
      var run = 0, last = null, s = "", i;
      for (i = 0; i < size; i++) { var c = at(i); s += c ? "1" : "0"; if (c === last) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else { last = c; run = 1; } }
      for (i = s.indexOf("1011101"); i >= 0; i = s.indexOf("1011101", i + 1)) if (("0000" + s.slice(0, i)).slice(-4) === "0000" || (s.slice(i + 7) + "0000").slice(0, 4) === "0000") p += 40;
    }
    for (n = 0; n < size; n++) { line(function (i) { return on[n][i]; }); line(function (i) { return on[i][n]; }); }
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
      if (on[y][x]) dark++;
      if (x + 1 < size && y + 1 < size && on[y][x] === on[y][x + 1] && on[y][x] === on[y + 1][x] && on[y][x] === on[y + 1][x + 1]) p += 3;
    }
    return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
  }

  // { version, size, level, on } (on[row][column] is dark), the smallest code that holds the link, or null when none up to `most` does.
  function make(link, most) {
    var cut = link.indexOf("#") + 1, head = link.slice(0, cut), tail = link.slice(cut);
    if (!cut || !/^[0-9A-Z $%*+\-.\/:]*$/.test(tail)) { head = link; tail = ""; }
    for (var v = 1; v <= Math.min(most || MAX, MAX); v++) {
      var b = bits(head, tail, v), level = b.length <= dataBytes(v, "M") * 8 ? "M" : "L", room = dataBytes(v, level) * 8;
      if (b.length > room) continue;
      for (var i = 0; i < 4 && b.length < room; i++) b.push(0);
      while (b.length % 8) b.push(0);
      for (var pad = 0xec; b.length < room; pad ^= 0xec ^ 0x11) for (i = 7; i >= 0; i--) b.push((pad >>> i) & 1);
      var bytes = [];
      for (i = 0; i < b.length; i += 8) bytes.push(parseInt(b.slice(i, i + 8).join(""), 2));
      return { version: v, size: v * 4 + 17, level: level, on: draw(withCorrection(bytes, v, level), v, level) };
    }
    return null;
  }

  // One SVG path, with the quiet border of 4 squares a scanner needs: { size, d }.
  function path(code) {
    var d = "";
    code.on.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) { if (!row[x]) continue; var n = 1; while (row[x + n]) n++; d += "M" + (x + 4) + " " + (y + 4) + "h" + n + "v1h-" + n + "z"; x += n; }
    });
    return { size: code.size + 8, d: d };
  }

  var api = { make: make, path: path };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.HandoutQR = api;
})(typeof window !== "undefined" ? window : this);
