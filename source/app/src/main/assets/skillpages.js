/* v0.21: skills in battle come four to a page, in an order the player sets in the Skills tab. */

function skKey(u) { return "wmt.skorder." + (u && (u.ai ? "ally:" + u.name : "hero:" + (u.job || (G.st && G.st.hero && G.st.hero.job) || ""))); }
function skLoad(key) { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; } }
function skSave(key, list) { try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {} }
/** A unit's skills in the saved order; new skills go at the end. */
function skOrdered(u) {
  var have = (u.skills || []).slice(), saved = skLoad(skKey(u)).filter(function (k) { return have.indexOf(k) >= 0; });
  return saved.concat(have.filter(function (k) { return saved.indexOf(k) < 0; }));
}

/** Swipe left or right across the skill buttons to turn the page. */
function skSwipe(c, pages) {
  c._skPages = pages;
  if (c._skSwipe) return; c._skSwipe = true;
  var x0 = null, y0 = 0, swiped = 0;
  c.addEventListener("pointerdown", function (e) { if (c.dataset.menu !== "skills") return; x0 = e.clientX; y0 = e.clientY; }, true);
  c.addEventListener("pointerup", function (e) {
    if (x0 == null || c.dataset.menu !== "skills") return;
    var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && c._skPages > 1 && B) {
      swiped = Date.now();
      B.skPage = ((B.skPage || 0) + (dx < 0 ? 1 : -1) + c._skPages) % c._skPages; bdraw();
    }
  }, true);
  c.addEventListener("click", function (e) { if (Date.now() - swiped < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
}

// ---------- the Skills tab: arrange the battle menu ----------
var _skillsTabOrder = skillsTab;
skillsTab = function (b, st) {
  try { skArrange(b); } catch (e) {}
  return _skillsTabOrder(b, st);
};
function skArrange(b) {
  var me = typeof unitFromHero === "function" ? unitFromHero(G.st) : null;
  if (!me || !(me.skills || []).length) return;
  var box = el("details", "gearsec2 skarr"); box.open = !!window.SK_OPEN;
  box.addEventListener("toggle", function () { window.SK_OPEN = box.open; });
  var list = skOrdered(me), key = skKey(me);
  box.append(el("summary", "", "Battle menu order · " + list.length + " skills, " + Math.ceil(list.length / 4) + " page" + (list.length > 4 ? "s" : "")));
  box.append(el("p", "sub", "Battle shows 4 skills a page. Move your favorites to page 1."));
  var redraw = function () { skSave(key, list); window.SK_OPEN = true; gameDraw(); };
  list.forEach(function (id, i) {
    if (i % 4 === 0) box.append(el("h4", "skpage", "Page " + (i / 4 + 1)));
    var x = skillOf(id), row = el("div", "skrow");
    row.append(icoText(skillIco(x), x.name), el("small", "", x.sp + " SP"));
    var up = btn("▲", function () { list.splice(i - 1, 0, list.splice(i, 1)[0]); redraw(); });
    var dn = btn("▼", function () { list.splice(i + 1, 0, list.splice(i, 1)[0]); redraw(); });
    var top = btn("⤒", function () { list.unshift(list.splice(i, 1)[0]); redraw(); });
    up.disabled = top.disabled = i === 0; dn.disabled = i === list.length - 1; top.title = "Move to the top";
    [up, dn, top].forEach(function (z) { z.className = "plain skmv"; }); row.append(top, up, dn);
    box.append(row);
  });
  var rs = btn("Reset order", function () { list = (me.skills || []).slice(); redraw(); }); rs.className = "plain"; box.append(rs);
  b.append(box);
}
