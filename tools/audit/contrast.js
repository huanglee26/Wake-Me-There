(function (root) {
  var out = {}, vw = innerWidth, vh = innerHeight;
  var parse = function (s) { var m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return null; var p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return {r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1}; };
  var lum = function (c) { var f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  var mix = function (top, bot) { var a = top.a; return {r: top.r * a + bot.r * (1 - a), g: top.g * a + bot.g * (1 - a), b: top.b * a + bot.b * (1 - a), a: 1}; };
  var bgOf = function (n) {
    var stack = [];
    for (var p = n; p; p = p.parentElement) {
      var cs = getComputedStyle(p);
      if (cs.backgroundImage && cs.backgroundImage !== "none") {
        if (/url\(/.test(cs.backgroundImage)) return null; // over a picture: cannot judge
        var g = /rgba?\([^)]+\)/.exec(cs.backgroundImage); if (g) { var gc = parse(g[0]); stack.push(gc); if (gc.a >= .95) break; continue; }
      }
      var c = parse(cs.backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= .95) break; }
      if (p.tagName === "CANVAS" || p.querySelector && p !== n && false) return null;
    }
    var base = {r: 255, g: 255, b: 255, a: 1};
    for (var i = stack.length - 1; i >= 0; i--) base = mix(stack[i], base);
    return base;
  };
  var hidden = function (n) { for (var p = n; p; p = p.parentElement) { var cs = getComputedStyle(p); if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < .05) return true; } var r = n.getBoundingClientRect(); return r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw; };
  var all = [].slice.call(document.querySelectorAll(root + " *"));
  // text drawn by the stylesheet (::before / ::after with words in it)
  all.forEach(function (n) {
    if (hidden(n)) return;
    ["::before", "::after"].forEach(function (ps) {
      var pc = getComputedStyle(n, ps), ct = pc.content; if (!ct || ct === "none" || ct === "normal") return;
      var txt = ct === 'attr(data-wait)' ? n.getAttribute('data-wait') : ct.replace(/^"|"$/g, ""); if (/^attr\(/.test(ct)) txt = n.getAttribute(ct.slice(5, -1)); if (!txt || !/[A-Za-z0-9]/.test(txt)) return;
      var fg = parse(pc.color), bg = bgOf(n); if (!fg || !bg) return;
      fg = mix({r: fg.r, g: fg.g, b: fg.b, a: fg.a * +pc.opacity}, bg);
      var L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05), size = parseFloat(pc.fontSize), large = size >= 24 || (+pc.fontWeight >= 700 && size >= 18.6);
      if (ratio < (large ? 3 : 4.5)) out[String(txt).slice(0, 30) + " (" + ratio.toFixed(1) + ":1, " + Math.round(size) + "px) " + ps + " of " + (n.id ? "#" + n.id : n.tagName.toLowerCase())] = 1;
    });
  });
  all.forEach(function (n) {
    var txt = [].filter.call(n.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); }).map(function (c) { return c.textContent.trim(); }).join(" ");
    if (!txt || hidden(n)) return;
    // text drawn over a canvas or picture (battle stage, map) cannot be judged here
    var r = n.getBoundingClientRect(), el2 = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (el2.some(function (e) { return e.tagName === "CANVAS" && !n.contains(e) && !e.contains(n) && el2.indexOf(e) > el2.indexOf(n); })) return;
    var cs = getComputedStyle(n), fg = parse(cs.color), bg = bgOf(n); if (!fg || !bg) return;
    var op = 1; for (var p = n; p; p = p.parentElement) op *= +getComputedStyle(p).opacity;
    fg = mix({r: fg.r, g: fg.g, b: fg.b, a: fg.a * op}, bg);
    var L1 = lum(fg), L2 = lum(bg), ratio = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    var size = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700, large = size >= 24 || (bold && size >= 18.6), need = large ? 3 : 4.5;
    if (ratio < need) { var k = txt.slice(0, 30) + " (" + ratio.toFixed(1) + ":1, " + Math.round(size) + "px) " + (n.id ? "#" + n.id : n.tagName.toLowerCase() + "." + String(n.className).split(" ")[0]); out[k] = 1; }
  });
  return Object.keys(out);
})
