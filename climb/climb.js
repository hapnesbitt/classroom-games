(function () {
  "use strict";
  var TOP = 12, ROUND = 12;
  function r(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function pick(a) { return a[r(0, a.length - 1)]; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = r(0, i); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  function fmt(n) { return n.toLocaleString("en-US"); }
  function money(c) { return "$" + Math.floor(c / 100) + "." + String(c % 100).padStart(2, "0"); }
  function dec(h) { var s = (h / 100).toFixed(2); return s.replace(/\.?0+$/, ""); } // hundredths -> string
  // Multiple choice from a numeric answer plus plausible distractors
  function mc(prompt, ans, wrongs, why, show) {
    show = show || String;
    var seen = {}; seen[show(ans)] = 1; var opts = [show(ans)];
    wrongs.concat(typeof ans === "string" ? [] : [ans + 1, ans - 1, ans + 2, ans + 10, ans - 10, ans + 3]).forEach(function (w) {
      var s = show(w); if (opts.length < 4 && (typeof w === "string" || w >= 0) && !seen[s]) { seen[s] = 1; opts.push(s); }
    });
    return { type: "mc", prompt: prompt, options: shuffle(opts), answer: show(ans), why: why };
  }
  function num(prompt, ans, why) { return { type: "num", prompt: prompt, answer: ans, why: why }; }
  function multi(prompt, items, why) { // items: [{t, ok}]
    return { type: "multi", prompt: prompt, options: shuffle(items.map(function (i) { return i.t; })), answer: items.filter(function (i) { return i.ok; }).map(function (i) { return i.t; }), why: why };
  }
  function order(prompt, labels, sortedText, why) { // sortedText = correct order
    return { type: "order", prompt: prompt, labels: labels, options: shuffle(sortedText), answer: sortedText.slice(), why: why };
  }
  var PLACES = ["ones", "tens", "hundreds", "thousands"];

  var G = {
    1: [
      function () { var n = r(101, 999), p = r(0, 2), d = Math.floor(n / Math.pow(10, p)) % 10; if (!d) { n += Math.pow(10, p); d = Math.floor(n / Math.pow(10, p)) % 10; }
        var v = d * Math.pow(10, p); return mc("What is the value of the digit " + d + " in the " + PLACES[p] + " place of " + n + "?", v, [d, d * 10, d * 100, d * 1000].filter(function (x) { return x !== v; }), "The " + d + " is in the " + PLACES[p] + " place, so it means " + v + "."); },
      function () { var a = r(12, 68), b = r(11, 99 - a); return num(a + " + " + b + " = ?", a + b, a + " + " + b + " = " + (a + b) + "."); },
      function () { var a = r(40, 99), b = r(11, a - 5); return num(a + " − " + b + " = ?", a - b, a + " − " + b + " = " + (a - b) + ", because " + (a - b) + " + " + b + " = " + a + "."); }
    ],
    2: [
      function () { var a = r(2, 10), b = r(2, 10); return mc(a + " × " + b + " = ?", a * b, [a * (b + 1), (a + 1) * b, a + b], a + " groups of " + b + " make " + a * b + "."); },
      function () { var a = r(2, 10), b = r(2, 10); return num((a * b) + " ÷ " + a + " = ?", b, a + " × " + b + " = " + a * b + ", so " + a * b + " ÷ " + a + " = " + b + "."); },
      function () { var a = r(3, 9), b = r(3, 9), n = a * b; var all = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 18];
        var c = shuffle(all.filter(function (x) { return n % x === 0; })).slice(0, 2); var w = shuffle(all.filter(function (x) { return n % x !== 0; })).slice(0, 4 - c.length);
        return multi("Which numbers divide " + n + " evenly, with nothing left over? Choose all that apply.", c.map(function (x) { return { t: String(x), ok: true }; }).concat(w.map(function (x) { return { t: String(x), ok: false }; })), c.map(function (x) { return x + " × " + n / x + " = " + n; }).join("; ") + "."); }
    ],
    3: [
      function () { var n = r(11, 989); if (n % 10 === 5) n++; var a = Math.round(n / 10) * 10; return mc("Round " + n + " to the nearest ten.", a, [Math.floor(n / 10) * 10 === a ? a + 10 : a - 10, Math.round(n / 100) * 100, n], "The ones digit is " + n % 10 + (n % 10 >= 5 ? ", 5 or more, so round up" : ", less than 5, so round down") + " to " + a + "."); },
      function () { var n = r(110, 980); if (Math.floor(n / 10) % 10 === 5) n += 10; var a = Math.round(n / 100) * 100; var t = Math.floor(n / 10) % 10;
        return num("Round " + n + " to the nearest hundred.", a, "The tens digit is " + t + (t >= 5 ? ", so round up" : ", so round down") + " to " + a + "."); },
      function () { var h = r(1, 9), t = r(0, 9), o = r(0, 9), n = h * 100 + t * 10 + o; return mc("Which number is " + h + " hundreds, " + t + " tens, and " + o + " ones?", n, [o * 100 + t * 10 + h, h * 100 + o * 10 + t, h * 1000 + t * 10 + o], h * 100 + " + " + t * 10 + " + " + o + " = " + n + "."); }
    ],
    4: [
      function () { var a = r(125, 689), b = r(108, 999 - a); return num(a + " + " + b + " = ?", a + b, a + " + " + b + " = " + (a + b) + "."); },
      function () { var a = r(400, 999), b = r(105, a - 50); return mc(a + " − " + b + " = ?", a - b, [a - b + 100, a - b - 10, a - b + 10], (a - b) + " + " + b + " = " + a + ", so the difference is " + (a - b) + "."); },
      function () { var h = r(1, 10), m = pick([0, 15, 30, 45]), d = pick([20, 25, 30, 35, 40, 45, 50]); var t = h * 60 + m + d; var eh = Math.floor(t / 60), em = t % 60; if (eh > 12) eh -= 12;
        function tm(H, M) { return H + ":" + String(M).padStart(2, "0"); } var ans = tm(eh, em);
        var w = [tm(eh, (em + 10) % 60), tm(h, (m + d) % 60 === em ? (em + 5) % 60 : em), tm(eh === 12 ? 1 : eh + 1, em), tm(eh, (em + 50) % 60)];
        var opts = [ans]; w.forEach(function (x) { if (opts.length < 4 && opts.indexOf(x) < 0) opts.push(x); });
        return { type: "mc", prompt: "Recess starts at " + tm(h, m) + ". It lasts " + d + " minutes. What time does it end?", options: shuffle(opts), answer: ans, why: tm(h, m) + " plus " + d + " minutes is " + ans + "." }; }
    ],
    5: [
      function () { var d = pick([3, 4, 5, 6, 8, 10, 12]), a = r(1, d - 1), b = r(1, d - 1); while (b === a) b = r(1, d - 1);
        var big = Math.max(a, b); return mc("Which fraction is greater?", big, [Math.min(a, b)], "Both are cut into " + d + " equal parts. " + big + " parts is more than " + Math.min(a, b) + ".", function (x) { return x + "/" + d; }); },
      function () { var ns = shuffle([2, 3, 4, 6, 8]).slice(0, 4).sort(function (a, b) { return b - a; }); // 1/8 < 1/6 ...
        return order("Put these fractions in order from least to greatest.", ["least", "greatest"], ns.map(function (x) { return "1/" + x; }), "With 1 on top, more parts means smaller parts, so 1/" + ns[0] + " is the least."); },
      function () { var s = {}; while (Object.keys(s).length < 4) s[r(1000, 9999)] = 1; var a = Object.keys(s).map(Number).sort(function (x, y) { return x - y; });
        return order("Put these numbers in order from least to greatest.", ["least", "greatest"], a.map(fmt), "Compare thousands first, then hundreds, tens, and ones."); }
    ],
    6: [
      function () { var l = r(3, 12), w = r(2, 9); return num("A rectangle is " + l + " cm long and " + w + " cm wide. What is its area in square centimeters?", l * w, "Area = length × width = " + l + " × " + w + " = " + l * w + "."); },
      function () { var l = r(3, 15), w = r(2, 10); var p = 2 * (l + w); return mc("A rectangle is " + l + " m long and " + w + " m wide. What is its perimeter?", p, [l * w, l + w, p + 2], "Add all four sides: " + l + " + " + w + " + " + l + " + " + w + " = " + p + ".", function (x) { return x + " m"; }); },
      function () { var w = r(2, 9), l = r(2, 9), a = l * w; return num("A rectangle has an area of " + a + " square feet. One side is " + w + " feet. How long is the other side, in feet?", l, w + " × " + l + " = " + a + ", so the other side is " + l + " feet."); }
    ],
    7: [
      function () { var a = r(112, 989), b = r(3, 9); return num(a + " × " + b + " = ?", a * b, a + " × " + b + " = " + fmt(a * b) + "."); },
      function () { var p = r(2, 9) * 25 + r(0, 4), q = r(1, 4); var c = [500, 1000, 2000, 5000].filter(function (x) { return x > p * q; })[0]; var ch = c - p * q;
        return mc("A pencil costs " + money(p) + ". You buy " + q + " and pay with " + money(c) + ". How much change do you get?", ch, [c - p, ch + 10, ch + 100, ch - 5], q + " pencils cost " + money(p * q) + ". " + money(c) + " − " + money(p * q) + " = " + money(ch) + ".", money); },
      function () { var a = r(2, 9), b = r(2, 9), c = r(1, 3), n = a * b * c;
        var items = [[a * c, b], [a, b * c], [a * b, c], [b, a * c]]; var seen = {}, ok = [];
        items.forEach(function (x) { var k = Math.min(x[0], x[1]) + "×" + Math.max(x[0], x[1]); if (!seen[k]) { seen[k] = 1; ok.push(x[0] + " × " + x[1]); } });
        ok = ok.slice(0, 2); var bad = [(a + 1) + " × " + b * c, a * c + " × " + (b + 1), (n + 1) + " × 1", (a * b * c - 1) + " × 1"];
        var w = []; bad.forEach(function (x) { if (w.length < 4 - ok.length && ok.indexOf(x) < 0) w.push(x); });
        return multi("Which of these equal " + n + "? Choose all that apply.", ok.map(function (t) { return { t: t, ok: true }; }).concat(w.map(function (t) { return { t: t, ok: false }; })), ok.join(" and ") + " both make " + n + "."); }
    ],
    8: [
      function () { var d = pick([2, 3, 4, 5]), n = r(1, d - 1); if (gcd(n, d) > 1) n = 1; var ks = shuffle([2, 3, 4, 5]).slice(0, 2);
        var ok = ks.map(function (k) { return { t: n * k + "/" + d * k, ok: true }; }); var w = [{ t: (n + 1) + "/" + (d + 1), ok: false }, { t: n * 2 + "/" + (d * 2 + 1), ok: false }];
        if (w[0].t === n + "/" + d) w[0].t = (n + 2) + "/" + (d + 1);
        return multi("Which fractions are equal to " + n + "/" + d + "? Choose all that apply.", ok.concat(w), "Multiply top and bottom by the same number: " + ok.map(function (o) { return o.t; }).join(" and ") + "."); },
      function () { var b = r(3, 9), q = r(4, 12), rem = r(1, b - 1), n = b * q + rem; return mc("What is " + n + " ÷ " + b + "?", q + " R" + rem, [q + " R" + (rem === 1 ? 2 : rem - 1), (q + 1) + " R" + rem, (q - 1) + " R" + rem], b + " × " + q + " = " + b * q + ", and " + n + " − " + b * q + " = " + rem + " left over.", function (x) { return x; }); },
      function () { var w = r(2, 9), d = r(2, 7); return num("Each bag holds " + w + " apples. How many apples are in " + d + " bags and 3 more loose apples?", w * d + 3, w + " × " + d + " = " + w * d + ", then " + w * d + " + 3 = " + (w * d + 3) + "."); }
    ],
    9: [
      function () { var a = r(12, 49), b = r(11, 39); return num(a + " × " + b + " = ?", a * b, a + " × " + b + " = " + a * 10 * Math.floor(b / 10) + " + " + a * (b % 10) + " = " + fmt(a * b) + "."); },
      function () { var n = r(1100, 98900); if (Math.floor(n / 100) % 10 === 5) n += 100; var a = Math.round(n / 1000) * 1000; var h = Math.floor(n / 100) % 10;
        return mc("Round " + fmt(n) + " to the nearest thousand.", a, [h >= 5 ? a - 1000 : a + 1000, Math.round(n / 100) * 100, Math.round(n / 10000) * 10000], "The hundreds digit is " + h + (h >= 5 ? ", so round up" : ", so round down") + " to " + fmt(a) + ".", fmt); },
      function () { var f = pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [1, 5], [2, 5]]), k = r(2, 8), tot = f[1] * k;
        return num("What is " + f[0] + "/" + f[1] + " of " + tot + "?", f[0] * k, tot + " ÷ " + f[1] + " = " + k + ", and " + f[0] + " × " + k + " = " + f[0] * k + "."); }
    ],
    10: [
      function () { var d = pick([5, 6, 8, 10, 12]), a = r(1, d - 2), b = r(1, d - 1 - a);
        return mc(a + "/" + d + " + " + b + "/" + d + " = ?", a + b, [a + b + 1], "Same size parts: " + a + " + " + b + " = " + (a + b) + " parts, so " + (a + b) + "/" + d + ".", function (x) { return x + "/" + d; }); },
      function () { var s = {}; while (Object.keys(s).length < 4) s[r(1, 99)] = 1; var a = Object.keys(s).map(Number).sort(function (x, y) { return x - y; });
        return order("Put these decimals in order from least to greatest.", ["least", "greatest"], a.map(dec), "Think in hundredths: 0.5 is 50 hundredths, bigger than 0.45."); },
      function () { var t = r(1, 9), h = r(1, 9); var v = t * 10 + h; return mc("Which decimal means " + t + " tenths and " + h + " hundredths?", v, [h * 10 + t, t * 100 + h, v * 10], t + " tenths = 0." + t + "0, plus " + h + " hundredths = " + dec(v) + ".", function (x) { return x >= 100 ? (x / 100).toFixed(2) : "0." + String(x).padStart(2, "0"); }); }
    ],
    11: [
      function () { var a = r(110, 899), b = r(105, 899); return num(dec(a) + " + " + dec(b) + " = ?", Number(dec(a + b)), "Line up the decimal points: " + dec(a) + " + " + dec(b) + " = " + dec(a + b) + "."); },
      function () { var a = r(300, 999), b = r(105, a - 50); return mc(money(a) + " − " + money(b) + " = ?", a - b, [a - b + 10, a - b - 1, a - b + 100], money(b) + " + " + money(a - b) + " = " + money(a) + ".", money); },
      function () { var c = pick([["feet", "inches", 12], ["yards", "feet", 3], ["meters", "centimeters", 100], ["hours", "minutes", 60], ["kilograms", "grams", 1000], ["gallons", "quarts", 4]]), n = r(2, 9);
        return num("How many " + c[1] + " are in " + n + " " + c[0] + "?", n * c[2], "1 " + ({feet:"foot",yards:"yard",meters:"meter",hours:"hour",kilograms:"kilogram",gallons:"gallon"})[c[0]] + " = " + c[2] + " " + c[1] + ", so " + n + " × " + c[2] + " = " + n * c[2] + "."); }
    ],
    12: [
      function () { var b = r(3, 9), q = r(112, 999), n = b * q; return num(fmt(n) + " ÷ " + b + " = ?", q, b + " × " + q + " = " + fmt(n) + "."); },
      function () { var shapes = [["square", 1, 1], ["rectangle", 1, 0], ["rhombus", 0, 1], ["trapezoid", 0, 0], ["triangle", 0, 0], ["pentagon", 0, 0]];
        var prop = pick([["has 4 right angles", 1], ["has 4 sides that are all the same length", 2]]);
        var ok = shapes.filter(function (s) { return s[prop[1]]; }); var no = shuffle(shapes.filter(function (s) { return !s[prop[1]]; })).slice(0, 4 - ok.length);
        return multi("Which shapes always " + prop[0].replace(/^has/, "have") + "? Choose all that apply.", ok.map(function (s) { return { t: s[0], ok: true }; }).concat(no.map(function (s) { return { t: s[0], ok: false }; })), prop[1] === 1 ? "Squares and rectangles always have 4 right angles." : "Squares and rhombuses always have 4 equal sides."); },
      function () { var t = pick([[90, "right"], [r(10, 80), "acute"], [r(100, 170), "obtuse"]]); return { type: "mc", prompt: "An angle measures " + t[0] + "°. What kind of angle is it?", options: ["acute", "right", "obtuse", "straight"], answer: t[1], why: "Acute is less than 90°, right is exactly 90°, obtuse is between 90° and 180°." }; }
    ]
  };
  function gen(level) { return pick(G[level])(); }

  // ---------- UI ----------
  var $ = function (id) { return document.getElementById(id); };
  var start = 4, level, qn, best, cur, sel, placed, answered;
  var KIND = { mc: "Choose one answer.", multi: "Choose all that apply.", order: "Tap each one in order. Tap a placed one to take it back.", num: "Type your answer." };
  function show(id) { ["home", "play", "done"].forEach(function (s) { $(s).hidden = s !== id; }); }
  function ladder() { var ol = $("ladder"); ol.textContent = ""; for (var i = 1; i <= TOP; i++) { var li = document.createElement("li"); li.textContent = i; if (i === level) li.className = "here"; else if (i === best && best > level) li.className = "top"; ol.appendChild(li); } }
  function btn(text, cls) { var b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = text; return b; }
  function render() {
    cur = gen(level); sel = []; placed = []; answered = false; ladder();
    $("where").textContent = "Question " + (qn + 1) + " of " + ROUND + " · Step " + level;
    $("prompt").textContent = cur.prompt; $("kind").textContent = KIND[cur.type];
    $("say").textContent = ""; $("say").className = "say"; $("submit").hidden = false; $("next").hidden = true;
    var area = $("area"); area.textContent = "";
    if (cur.type === "num") {
      var row = document.createElement("div"); row.className = "num-row";
      var inp = document.createElement("input"); inp.className = "num"; inp.id = "ans"; inp.setAttribute("inputmode", "decimal"); inp.setAttribute("autocomplete", "off"); inp.setAttribute("aria-label", "Your answer");
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (!answered) check(); else $("next").click(); } });
      row.appendChild(inp); area.appendChild(row);
    } else if (cur.type === "order") {
      var slots = document.createElement("ol"); slots.className = "slots"; slots.id = "slots"; slots.setAttribute("aria-label", "Your order, " + cur.labels[0] + " first"); area.appendChild(slots);
      var pool = document.createElement("div"); pool.className = "opts"; pool.id = "pool"; area.appendChild(pool);
      drawOrder();
    } else {
      var g = document.createElement("div"); g.className = "opts"; g.setAttribute("role", cur.type === "mc" ? "radiogroup" : "group"); g.setAttribute("aria-label", "Answers");
      cur.options.forEach(function (o) {
        var b = btn(o, "opt"); b.dataset.v = o; b.setAttribute(cur.type === "mc" ? "aria-pressed" : "aria-checked", "false"); if (cur.type === "multi") b.setAttribute("role", "checkbox");
        b.addEventListener("click", function () { if (answered) return; var i = sel.indexOf(o);
          if (cur.type === "mc") sel = [o]; else if (i < 0) sel.push(o); else sel.splice(i, 1);
          Array.prototype.forEach.call(g.children, function (c) { c.setAttribute(cur.type === "mc" ? "aria-pressed" : "aria-checked", sel.indexOf(c.dataset.v) >= 0 ? "true" : "false"); }); });
        g.appendChild(b); });
      area.appendChild(g);
    }
    $("prompt").focus();
  }
  function drawOrder() {
    var slots = $("slots"), pool = $("pool"); slots.textContent = ""; pool.textContent = "";
    var lab = document.createElement("li"); lab.className = "lab"; lab.textContent = cur.labels[0] + " →"; slots.appendChild(lab);
    for (var i = 0; i < cur.options.length; i++) { var li = document.createElement("li");
      if (placed[i] !== undefined) { li.className = "filled"; var b = btn(placed[i], "opt"); b.setAttribute("aria-label", "Place " + (i + 1) + ": " + placed[i] + ". Tap to take back"); (function (k) { b.addEventListener("click", function () { if (answered) return; placed.splice(k, 1); drawOrder(); }); })(i); b.disabled = answered; li.textContent = ""; li.appendChild(b); }
      else li.textContent = String(i + 1);
      slots.appendChild(li); }
    var end = document.createElement("li"); end.className = "lab"; end.textContent = "→ " + cur.labels[1]; slots.appendChild(end);
    cur.options.forEach(function (o) { if (placed.indexOf(o) >= 0) return; var b = btn(o, "opt"); b.disabled = answered;
      b.addEventListener("click", function () { if (answered) return; placed.push(o); drawOrder(); var p = $("pool").querySelector("button"); (p || $("submit")).focus(); }); pool.appendChild(b); });
  }
  function grade() {
    if (cur.type === "num") { var v = $("ans").value.trim().replace(/,/g, "").replace(/^\$/, ""); if (v === "" || isNaN(Number(v))) return null; return Math.abs(Number(v) - cur.answer) < 1e-9; }
    if (cur.type === "order") { if (placed.length < cur.options.length) return null; return placed.join("|") === cur.answer.join("|"); }
    if (!sel.length) return null;
    if (cur.type === "mc") return sel[0] === cur.answer;
    return sel.length === cur.answer.length && sel.every(function (s) { return cur.answer.indexOf(s) >= 0; });
  }
  function answerText() { if (cur.type === "multi") return cur.answer.join(", "); if (cur.type === "order") return cur.answer.join(", "); return typeof cur.answer === "number" ? fmt(cur.answer) : cur.answer; }
  function check() {
    var ok = grade(), say = $("say");
    if (ok === null) { say.className = "say"; say.textContent = cur.type === "num" ? "Type a number first." : cur.type === "order" ? "Place all of them first." : "Choose an answer first."; return; }
    answered = true; best = Math.max(best, level);
    if (ok) { say.className = "say yay"; say.textContent = "Yes! Up one step."; level = Math.min(TOP, level + 1); }
    else { say.className = "say calm"; say.textContent = "The answer is " + answerText() + ". " + cur.why; level = Math.max(1, level - 1); }
    document.querySelectorAll("#area button").forEach(function (b) { b.disabled = true; if (cur.type !== "order" && (b.dataset.v === cur.answer || (cur.type === "multi" && cur.answer.indexOf(b.dataset.v) >= 0))) b.classList.add("right"); });
    if ($("ans")) $("ans").readOnly = true;
    best = Math.max(best, level); qn++; ladder();
    $("submit").hidden = true; $("next").hidden = false; $("next").textContent = qn >= ROUND ? "See how high you climbed" : "Next"; $("next").focus();
  }
  function finish() {
    show("done"); $("done-h").textContent = "You reached step " + best + "!";
    $("done-p").textContent = best >= TOP ? "That is the top of the ladder. Wonderful climbing." : best >= 8 ? "That is a big climb. Every question helped your brain grow." : "Nice climbing. Each try makes the next step easier.";
    $("done-h").focus();
  }
  function begin() { level = start; best = start; qn = 0; show("play"); render(); }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("ladder")) return;   // loaded by Primer Practice (primer/practice/) only for its questions
    document.querySelectorAll(".start").forEach(function (b) { b.addEventListener("click", function () { start = Number(b.dataset.l); document.querySelectorAll(".start").forEach(function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); }); }); });
    $("go").addEventListener("click", begin); $("again").addEventListener("click", begin);
    $("home2").addEventListener("click", function () { show("home"); });
    $("submit").addEventListener("click", check);
    $("next").addEventListener("click", function () { if (qn >= ROUND) finish(); else render(); });
  });
  window.Climb = { gen: gen, levels: TOP, state: function () { return { level: level, qn: qn, best: best, cur: cur }; } };
})();
