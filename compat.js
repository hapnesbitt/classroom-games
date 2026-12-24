// Old-iPad support (Safari 12 / iOS 12). Every part below checks for the feature first and does nothing in a browser that
// already has it, so newer browsers run the games exactly as written. Load this before a page's own scripts.
(function () {
  "use strict";
  var EP = Element.prototype, DP = Document.prototype;

  // el.replaceChildren(...nodes): Safari 14+
  function replaceChildren() { while (this.lastChild) this.removeChild(this.lastChild); this.append.apply(this, arguments); }
  if (!EP.replaceChildren) EP.replaceChildren = replaceChildren;
  if (!DP.replaceChildren) DP.replaceChildren = replaceChildren;
  if (window.DocumentFragment && !DocumentFragment.prototype.replaceChildren) DocumentFragment.prototype.replaceChildren = replaceChildren;

  // Object.fromEntries: Safari 12.1+
  if (!Object.fromEntries) {
    Object.fromEntries = function (entries) {
      var o = {};
      Array.from(entries, function (kv) { o[kv[0]] = kv[1]; });
      return o;
    };
  }

  // <dialog> showModal / close: Safari 15.4+. A plain fixed box in the middle of the screen; Escape closes it.
  if (typeof HTMLDialogElement === "undefined") {
    var HP = HTMLElement.prototype;
    var isDialog = function (el) { return el.tagName === "DIALOG"; };
    var openDialog = function (el) {
      if (!isDialog(el)) return;
      el.setAttribute("open", "");
      var s = el.style;
      s.display = "block"; s.position = "fixed"; s.left = "50%"; s.top = "50%"; s.zIndex = "1000";
      s.transform = "translate(-50%, -50%)"; s.webkitTransform = "translate(-50%, -50%)"; s.margin = "0"; s.overflow = "auto";
      s.boxShadow = "0 0 0 100vmax rgba(0, 0, 0, 0.45)";
    };
    HP.showModal = function () { openDialog(this); };
    HP.show = function () { openDialog(this); };
    HP.close = function () {
      if (!isDialog(this) || !this.hasAttribute("open")) return;
      this.removeAttribute("open"); this.style.display = "none";
      var ev = document.createEvent("Event"); ev.initEvent("close", false, false); this.dispatchEvent(ev);
    };
    Object.defineProperty(HP, "open", {
      configurable: true,
      get: function () { return isDialog(this) ? this.hasAttribute("open") : undefined; },
      set: function (v) { if (isDialog(this)) { if (v) openDialog(this); else this.close(); } }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" && e.key !== "Esc") return;
      var open = document.querySelectorAll("dialog[open]");
      if (open.length) open[open.length - 1].close();
    });
  }

  // Pointer events (pointerdown/move/up/cancel): Safari 13+. Older iPads get them made from touch and mouse events.
  // The finger is held to the element it started on (as touch always is), and the page does not scroll under it.
  if (!window.PointerEvent) {
    var MAP = {
      pointerdown: ["touchstart", "mousedown"], pointermove: ["touchmove", "mousemove"],
      pointerup: ["touchend", "mouseup"], pointercancel: ["touchcancel"]
    };
    var lastTouch = 0, wrapped = typeof WeakMap === "function" ? new WeakMap() : null;
    var add = EventTarget.prototype.addEventListener, remove = EventTarget.prototype.removeEventListener;
    var makeEvent = function (type, e, el) {
      var isTouch = e.type.indexOf("touch") === 0;
      var t = isTouch ? (e.changedTouches && e.changedTouches[0]) : e;
      if (!t) return null;
      return {
        type: type, target: e.target, currentTarget: el, timeStamp: e.timeStamp,
        clientX: t.clientX, clientY: t.clientY, pageX: t.pageX, pageY: t.pageY, screenX: t.screenX, screenY: t.screenY,
        pointerId: isTouch ? t.identifier + 2 : 1, pointerType: isTouch ? "touch" : "mouse", isPrimary: true,
        button: 0, buttons: type === "pointerup" ? 0 : 1, pressure: 0.5,
        altKey: e.altKey, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey,
        preventDefault: function () { e.preventDefault(); }, stopPropagation: function () { e.stopPropagation(); },
        originalEvent: e
      };
    };
    var handlerFor = function (type, fn, el) {
      return function (e) {
        var isTouch = e.type.indexOf("touch") === 0;
        if (isTouch) { lastTouch = Date.now(); if (e.cancelable && type !== "pointerup") e.preventDefault(); }
        else if (Date.now() - lastTouch < 1000) return;   // the mouse events a tap makes afterwards
        var pe = makeEvent(type, e, el);
        if (pe) return typeof fn === "function" ? fn.call(el, pe) : fn.handleEvent(pe);
      };
    };
    EventTarget.prototype.addEventListener = function (type, fn, opts) {
      var native = MAP[type];
      if (!native || !fn) return add.call(this, type, fn, opts);
      var h = handlerFor(type, fn, this);
      if (wrapped) { var m = wrapped.get(fn) || {}; m[type] = h; wrapped.set(fn, m); }
      for (var i = 0; i < native.length; i++) add.call(this, native[i], h, { passive: false, capture: !!(opts && (opts === true || opts.capture)) });
    };
    EventTarget.prototype.removeEventListener = function (type, fn, opts) {
      var native = MAP[type];
      if (!native || !fn || !wrapped) return remove.call(this, type, fn, opts);
      var m = wrapped.get(fn), h = m && m[type];
      if (!h) return;
      for (var i = 0; i < native.length; i++) remove.call(this, native[i], h, !!(opts && (opts === true || opts.capture)));
    };
    EP.setPointerCapture = function () {}; EP.releasePointerCapture = function () {};   // touch already stays with its element
  }

  // Flexbox "gap": Safari 14.1+. Without it, flex rows lose their spacing, so give each child a margin instead.
  // (Grid gap already works on Safari 12; only flex containers are touched.)
  var flexGap = (function () {
    var d = document.createElement("div");
    d.style.display = "flex"; d.style.flexDirection = "column"; d.style.rowGap = "1px"; d.style.position = "absolute";
    d.appendChild(document.createElement("div")); d.appendChild(document.createElement("div"));
    document.documentElement.appendChild(d);
    var ok = d.scrollHeight === 1;
    d.parentNode.removeChild(d);
    return ok;
  })();
  if (!flexGap) {
    var px = function (v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; };
    var pending = false;
    var applyGaps = function () {
      pending = false;
      var all = document.body ? document.body.getElementsByTagName("*") : [];
      for (var i = 0; i < all.length; i++) {
        var el = all[i], cs = getComputedStyle(el);
        if (cs.display !== "flex" && cs.display !== "inline-flex") continue;
        var cg = px(cs.columnGap), rg = px(cs.rowGap);
        if (!cg && !rg) continue;
        var col = cs.flexDirection.indexOf("column") === 0, wrap = cs.flexWrap !== "nowrap";
        var kids = [];
        for (var c = el.firstElementChild; c; c = c.nextElementSibling) {
          var kcs = getComputedStyle(c);
          if (kcs.display === "none" || kcs.position === "absolute" || kcs.position === "fixed") continue;
          if (!c._gapMargin && (px(kcs.marginRight) || px(kcs.marginBottom) || px(kcs.marginLeft) || px(kcs.marginTop))) continue;   // keep the page's own margins
          kids.push(c);
        }
        for (var k = 0; k < kids.length; k++) {
          var s = kids[k].style, last = k === kids.length - 1;
          kids[k]._gapMargin = true;
          if (col) {
            s.marginBottom = last ? "" : rg + "px";
            if (wrap) s.marginRight = cg + "px";
          } else {
            s.marginRight = last ? "" : cg + "px";
            if (wrap) s.marginBottom = rg + "px";
          }
        }
      }
    };
    var schedule = function () { if (!pending) { pending = true; requestAnimationFrame(applyGaps); } };
    document.addEventListener("DOMContentLoaded", function () {
      applyGaps();
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
      window.addEventListener("resize", schedule);
    });
  }

  // The Next button on an iPhone or iPad. The games show it and give it the focus; a computer's browser then scrolls it into view, but
  // Safari on iPhone and iPad does not, so the child had to swipe up to find it. Scrolls only as far as needed, and not at all when the
  // whole button is already on the screen.
  var focusOnly = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function (options) {
    var el = this;
    focusOnly.apply(el, arguments);
    if (el.tagName !== "BUTTON" || (options && options.preventScroll)) return;
    setTimeout(function () {          // after the game has finished drawing the answer above the button
      var r = el.getBoundingClientRect(), below = r.bottom + 16 - window.innerHeight;
      if (r.height && below > 0) window.scrollBy(0, Math.min(below, r.top));
    }, 0);
  };
})();
