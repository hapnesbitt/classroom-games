// Team Forge avatars: twelve original flat SVG characters in a 100 x 100 box, built with DOM calls (no inline styles).
"use strict";
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function eyes(g, x1, x2, y, r) {
    r = r || 5;
    [x1, x2].forEach(function (x) {
      el("circle", { cx: x, cy: y, r: r, fill: "#1d2433" }, g);
      el("circle", { cx: x + r * 0.35, cy: y - r * 0.4, r: r * 0.35, fill: "#ffffff" }, g);
    });
  }
  function smile(g, cx, y, w, color) {
    el("path", { d: "M" + (cx - w) + " " + y + " Q" + cx + " " + (y + w * 0.9) + " " + (cx + w) + " " + y, fill: "none", stroke: color || "#1d2433", "stroke-width": 3, "stroke-linecap": "round" }, g);
  }
  function cheeks(g, x1, x2, y) {
    el("circle", { cx: x1, cy: y, r: 4.5, fill: "#ff8fa3", opacity: 0.7 }, g);
    el("circle", { cx: x2, cy: y, r: 4.5, fill: "#ff8fa3", opacity: 0.7 }, g);
  }
  var DRAW = {
    Fox: function (g) {
      el("polygon", { points: "22,42 28,10 46,32", fill: "#e8742a" }, g);
      el("polygon", { points: "78,42 72,10 54,32", fill: "#e8742a" }, g);
      el("polygon", { points: "27,34 30,18 40,30", fill: "#3a2a20" }, g);
      el("polygon", { points: "73,34 70,18 60,30", fill: "#3a2a20" }, g);
      el("ellipse", { cx: 50, cy: 56, rx: 32, ry: 28, fill: "#e8742a" }, g);
      el("path", { d: "M18 60 Q50 98 82 60 Q66 70 50 66 Q34 70 18 60Z", fill: "#fff4e6" }, g);
      eyes(g, 38, 62, 50);
      el("ellipse", { cx: 50, cy: 68, rx: 5, ry: 3.5, fill: "#1d2433" }, g);
      smile(g, 50, 74, 6);
    },
    Owl: function (g) {
      el("polygon", { points: "22,30 30,10 40,26", fill: "#7a4a1e" }, g);
      el("polygon", { points: "78,30 70,10 60,26", fill: "#7a4a1e" }, g);
      el("ellipse", { cx: 50, cy: 56, rx: 34, ry: 38, fill: "#9a6b3f" }, g);
      el("ellipse", { cx: 50, cy: 72, rx: 20, ry: 18, fill: "#e8d2b0" }, g);
      el("circle", { cx: 36, cy: 44, r: 13, fill: "#ffffff" }, g);
      el("circle", { cx: 64, cy: 44, r: 13, fill: "#ffffff" }, g);
      eyes(g, 36, 64, 44, 6);
      el("polygon", { points: "44,56 56,56 50,66", fill: "#f2a516" }, g);
    },
    Robot: function (g) {
      el("line", { x1: 50, y1: 8, x2: 50, y2: 24, stroke: "#5a6578", "stroke-width": 4 }, g);
      el("circle", { cx: 50, cy: 8, r: 5, fill: "#e0405a" }, g);
      el("rect", { x: 10, y: 42, width: 10, height: 20, rx: 3, fill: "#5a6578" }, g);
      el("rect", { x: 80, y: 42, width: 10, height: 20, rx: 3, fill: "#5a6578" }, g);
      el("rect", { x: 18, y: 22, width: 64, height: 62, rx: 12, fill: "#9fb4cc" }, g);
      el("rect", { x: 26, y: 34, width: 48, height: 26, rx: 8, fill: "#24304a" }, g);
      el("circle", { cx: 38, cy: 47, r: 6, fill: "#5be3ff" }, g);
      el("circle", { cx: 62, cy: 47, r: 6, fill: "#5be3ff" }, g);
      el("rect", { x: 34, y: 68, width: 32, height: 8, rx: 4, fill: "#24304a" }, g);
      [40, 48, 56].forEach(function (x) { el("rect", { x: x, y: 70, width: 4, height: 4, fill: "#5be3ff" }, g); });
    },
    Dragon: function (g) {
      el("polygon", { points: "30,28 26,8 40,24", fill: "#f2d16b" }, g);
      el("polygon", { points: "70,28 74,8 60,24", fill: "#f2d16b" }, g);
      el("polygon", { points: "44,22 50,10 56,22", fill: "#2a8a5a" }, g);
      el("ellipse", { cx: 50, cy: 50, rx: 32, ry: 28, fill: "#3fb37a" }, g);
      el("ellipse", { cx: 50, cy: 72, rx: 24, ry: 16, fill: "#3fb37a" }, g);
      el("ellipse", { cx: 50, cy: 74, rx: 18, ry: 11, fill: "#b9f0c9" }, g);
      eyes(g, 37, 63, 46, 6);
      el("circle", { cx: 44, cy: 68, r: 2, fill: "#1d6b45" }, g);
      el("circle", { cx: 56, cy: 68, r: 2, fill: "#1d6b45" }, g);
      smile(g, 50, 77, 8);
      cheeks(g, 26, 74, 58);
    },
    Bear: function (g) {
      el("circle", { cx: 24, cy: 26, r: 12, fill: "#8a5a32" }, g);
      el("circle", { cx: 76, cy: 26, r: 12, fill: "#8a5a32" }, g);
      el("circle", { cx: 24, cy: 26, r: 6, fill: "#d9a877" }, g);
      el("circle", { cx: 76, cy: 26, r: 6, fill: "#d9a877" }, g);
      el("circle", { cx: 50, cy: 54, r: 34, fill: "#8a5a32" }, g);
      el("ellipse", { cx: 50, cy: 68, rx: 16, ry: 12, fill: "#d9a877" }, g);
      eyes(g, 37, 63, 48);
      el("ellipse", { cx: 50, cy: 63, rx: 6, ry: 4, fill: "#1d2433" }, g);
      smile(g, 50, 71, 6);
    },
    Octopus: function (g) {
      [16, 30, 44, 56, 70, 84].forEach(function (x, i) {
        el("path", { d: "M" + x + " 60 Q" + (x + (i % 2 ? 8 : -8)) + " 80 " + x + " 92", fill: "none", stroke: "#8b5cc7", "stroke-width": 9, "stroke-linecap": "round" }, g);
      });
      el("ellipse", { cx: 50, cy: 46, rx: 36, ry: 34, fill: "#a274e0" }, g);
      el("circle", { cx: 36, cy: 28, r: 5, fill: "#c7a6f2" }, g);
      eyes(g, 38, 62, 48, 6);
      smile(g, 50, 60, 8);
      cheeks(g, 26, 74, 58);
    },
    Turtle: function (g) {
      el("ellipse", { cx: 50, cy: 74, rx: 42, ry: 22, fill: "#5a8a2e" }, g);
      el("path", { d: "M30 70 L40 62 L60 62 L70 70 L60 80 L40 80Z", fill: "#7fb34a", stroke: "#3f6b1f", "stroke-width": 2 }, g);
      el("path", { d: "M12 74 L30 70 M70 70 L88 74 M40 80 L36 92 M60 80 L64 92", stroke: "#3f6b1f", "stroke-width": 2 }, g);
      el("circle", { cx: 50, cy: 38, r: 26, fill: "#8fd06a" }, g);
      eyes(g, 40, 60, 36);
      smile(g, 50, 46, 7);
      cheeks(g, 32, 68, 46);
    },
    Rabbit: function (g) {
      el("ellipse", { cx: 36, cy: 22, rx: 9, ry: 22, fill: "#e9e4f0" }, g);
      el("ellipse", { cx: 64, cy: 22, rx: 9, ry: 22, fill: "#e9e4f0" }, g);
      el("ellipse", { cx: 36, cy: 22, rx: 4, ry: 15, fill: "#ffb3c6" }, g);
      el("ellipse", { cx: 64, cy: 22, rx: 4, ry: 15, fill: "#ffb3c6" }, g);
      el("circle", { cx: 50, cy: 62, r: 30, fill: "#e9e4f0", stroke: "#b9b1c8", "stroke-width": 2 }, g);
      eyes(g, 39, 61, 56);
      el("ellipse", { cx: 50, cy: 67, rx: 4, ry: 3, fill: "#ff8fa3" }, g);
      smile(g, 50, 72, 5);
      el("rect", { x: 46, y: 75, width: 8, height: 7, rx: 2, fill: "#ffffff", stroke: "#b9b1c8" }, g);
      cheeks(g, 30, 70, 68);
    },
    Cat: function (g) {
      el("polygon", { points: "20,46 24,12 46,30", fill: "#7d8798" }, g);
      el("polygon", { points: "80,46 76,12 54,30", fill: "#7d8798" }, g);
      el("polygon", { points: "26,36 27,20 38,30", fill: "#ffb3c6" }, g);
      el("polygon", { points: "74,36 73,20 62,30", fill: "#ffb3c6" }, g);
      el("ellipse", { cx: 50, cy: 56, rx: 33, ry: 29, fill: "#7d8798" }, g);
      el("ellipse", { cx: 38, cy: 52, rx: 6, ry: 7, fill: "#9be36a" }, g);
      el("ellipse", { cx: 62, cy: 52, rx: 6, ry: 7, fill: "#9be36a" }, g);
      el("ellipse", { cx: 38, cy: 52, rx: 2.5, ry: 6, fill: "#1d2433" }, g);
      el("ellipse", { cx: 62, cy: 52, rx: 2.5, ry: 6, fill: "#1d2433" }, g);
      el("polygon", { points: "46,63 54,63 50,68", fill: "#ff8fa3" }, g);
      smile(g, 45, 70, 4); smile(g, 55, 70, 4);
      [[20, 62, 6, 60], [20, 70, 6, 72], [80, 62, 94, 60], [80, 70, 94, 72]].forEach(function (l) {
        el("line", { x1: l[0], y1: l[1], x2: l[2], y2: l[3], stroke: "#3a4150", "stroke-width": 2, "stroke-linecap": "round" }, g);
      });
    },
    Dog: function (g) {
      el("circle", { cx: 50, cy: 52, r: 32, fill: "#e0b77a" }, g);
      el("ellipse", { cx: 20, cy: 48, rx: 10, ry: 22, fill: "#8a5a32", transform: "rotate(15 20 48)" }, g);
      el("ellipse", { cx: 80, cy: 48, rx: 10, ry: 22, fill: "#8a5a32", transform: "rotate(-15 80 48)" }, g);
      el("circle", { cx: 62, cy: 44, r: 10, fill: "#f5dcb0" }, g);
      el("ellipse", { cx: 50, cy: 66, rx: 15, ry: 11, fill: "#f5dcb0" }, g);
      eyes(g, 39, 61, 46);
      el("ellipse", { cx: 50, cy: 60, rx: 6, ry: 4.5, fill: "#1d2433" }, g);
      smile(g, 50, 68, 6);
      el("ellipse", { cx: 52, cy: 76, rx: 4, ry: 5, fill: "#ff8fa3" }, g);
    },
    "Space alien": function (g) {
      el("line", { x1: 34, y1: 24, x2: 26, y2: 8, stroke: "#4fae3a", "stroke-width": 3 }, g);
      el("line", { x1: 66, y1: 24, x2: 74, y2: 8, stroke: "#4fae3a", "stroke-width": 3 }, g);
      el("circle", { cx: 26, cy: 8, r: 5, fill: "#ffd166" }, g);
      el("circle", { cx: 74, cy: 8, r: 5, fill: "#ffd166" }, g);
      el("ellipse", { cx: 50, cy: 54, rx: 34, ry: 34, fill: "#7ed957" }, g);
      el("circle", { cx: 34, cy: 50, r: 8, fill: "#ffffff" }, g);
      el("circle", { cx: 50, cy: 40, r: 8, fill: "#ffffff" }, g);
      el("circle", { cx: 66, cy: 50, r: 8, fill: "#ffffff" }, g);
      eyes(g, 34, 66, 50, 4.5);
      el("circle", { cx: 50, cy: 40, r: 4.5, fill: "#1d2433" }, g);
      smile(g, 50, 68, 10);
      cheeks(g, 26, 74, 64);
    },
    Unicorn: function (g) {
      el("path", { d: "M70 22 Q92 40 84 78 Q76 60 72 46Z", fill: "#c77dff" }, g);
      el("path", { d: "M74 34 Q90 50 88 70 Q80 58 74 48Z", fill: "#ff8fc7" }, g);
      el("polygon", { points: "28,30 34,12 42,28", fill: "#ffffff", stroke: "#cfc8db", "stroke-width": 2 }, g);
      el("circle", { cx: 50, cy: 54, r: 30, fill: "#ffffff", stroke: "#cfc8db", "stroke-width": 2 }, g);
      el("polygon", { points: "44,28 50,2 56,28", fill: "#ffcf3f" }, g);
      el("line", { x1: 47, y1: 18, x2: 53, y2: 16, stroke: "#e0a526", "stroke-width": 2 }, g);
      el("line", { x1: 46, y1: 24, x2: 54, y2: 22, stroke: "#e0a526", "stroke-width": 2 }, g);
      eyes(g, 40, 60, 52);
      smile(g, 50, 66, 7);
      cheeks(g, 30, 70, 62);
    }
  };
  window.TF.avatar = function (look, label) {
    var svg = el("svg", { viewBox: "0 0 100 100", width: 100, height: 100, role: "img", "aria-label": label || look, "class": "avatar" });
    (DRAW[look] || DRAW.Fox)(el("g", {}, svg));
    return svg;
  };
  window.TF.dieSvg = function (sides, value, color, ink) {
    var svg = el("svg", { viewBox: "0 0 100 100", width: 72, height: 72, "aria-hidden": "true", "class": "die-svg" });
    var shapes = {
      4: ["polygon", { points: "50,6 96,90 4,90" }],
      6: ["rect", { x: 8, y: 8, width: 84, height: 84, rx: 16 }],
      8: ["polygon", { points: "50,3 97,50 50,97 3,50" }],
      10: ["polygon", { points: "50,3 95,40 50,97 5,40" }],
      12: ["polygon", { points: "50,4 95,37 78,93 22,93 5,37" }],
      20: ["polygon", { points: "50,3 92,26 92,74 50,97 8,74 8,26" }]
    };
    var s = shapes[sides], a = s[1];
    a.fill = color; a.stroke = "#1d2433"; a["stroke-width"] = 3; a["stroke-linejoin"] = "round";
    el(s[0], a, svg);
    var t = el("text", { x: 50, y: sides === 4 ? 74 : sides === 10 ? 52 : 64, "text-anchor": "middle", "font-size": sides === 4 ? 30 : 36, "font-weight": 700, fill: ink, "font-family": "Atkinson Hyperlegible, sans-serif" }, svg);
    t.textContent = value === null ? "?" : String(value);
    return svg;
  };
})();
