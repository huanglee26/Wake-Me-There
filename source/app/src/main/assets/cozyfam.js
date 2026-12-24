/* v0.54: the cozy family. By day (5:00 to 19:00) the friendly creatures roam; at night the older, darker monsters come out.
   A Twilight Lure calls three of any kind, a Twilight Bell lets both roam the map for 30 minutes (server: Hero.poolFam, cellFam). */
var COZY_LAND = {GH: "Ghana", BJ: "Benin", ZA: "South Africa", MG: "Madagascar", ZM: "Zambia", NG: "Nigeria", ZW: "Zimbabwe", CI: "Côte d'Ivoire",
  CG: "the Congo basin", IR: "Persia", TR: "Anatolia", KZ: "the Kazakh steppe", IQ: "Assyria", MN: "Mongolia", IN: "India", NP: "the Himalayas",
  BT: "Bhutan", LK: "Sri Lanka", TH: "Thailand", ID: "Sumatra", MY: "Malaysia", PH: "the Philippines", VN: "Vietnam", SG: "Singapore", MM: "Myanmar",
  JP: "Japan", CN: "China", KR: "Korea", SE: "Sweden", GB: "Britain", IT: "Italy", DE: "Germany", FR: "France", ES: "Catalonia", GR: "Greece",
  PL: "Silesia", CZ: "Bohemia", IS: "Iceland", FI: "Finland", RS: "the Balkans", HU: "Hungary", RU: "Russia", IE: "Ireland", DK: "Denmark",
  MX: "Mexico", US: "North America", CA: "British Columbia", HI: "Hawaii", CL: "Chiloé", AR: "the Andes", TT: "Trinidad and Tobago",
  CO: "Colombia", CU: "Cuba", BR: "the Amazon", AU: "the Outback", NZ: "Aotearoa", PG: "Papua New Guinea", FJ: "Fiji"};
function cozyIsDay() { var h = new Date().getHours(); return h >= 5 && h < 19; }
function cozyBellLeft() { var u = G.st && G.st.bellUntil; return u && u > Date.now() ? Math.ceil((u - Date.now()) / 60000) : 0; }
/** When and where a monster roams, in a few words. */
function cozyWhen(id) {
  var m = (gcat().monsters || {})[id] || {}, t = [];
  if (m.cozy) t.push(m.nightok ? "By day and some nights" : "By day");
  else t.push(m.night ? "At night" : "At night (by day with a Twilight Bell)");
  if (m.only) t.push("only in its season");
  if (m.winter) t.push("only in winter");
  if (m.origin && COZY_LAND[m.origin]) t.push("most often in " + COZY_LAND[m.origin]);
  if (m.rumor) t.push("a rumour");
  return t.join(" · ");
}
// the map preview: when it roams
var _monsterPreviewCz = monsterPreview;
monsterPreview = function (box, s, m, d) {
  _monsterPreviewCz.apply(this, arguments);
  try { var w = cozyWhen(s.id); if (w) { var l = el("p", "mline"); l.append(el("b", "", "Roams: "), document.createTextNode(w)); box.append(l); } } catch (e) {}
};
// Friendly foes are easier to seal
var _sealChanceCz = sealChance;
sealChance = function (f, pow) {
  var c = _sealChanceCz.apply(this, arguments);
  if (c < 1 && f && f.side === "foe" && window.hasPas && hasPas(f, "friendly")) { c = Math.min(.97, c + .15); try { pasShow(f, "friendly"); } catch (e) {} }
  return c;
};
// the lure button counts both lures and the bell; the bell shows its minutes left
var _hudDrawCz = hudDraw;
hudDraw = function () {
  _hudDrawCz.apply(this, arguments);
  var h = $("ghud"); if (!h || h.hidden || !G.st || !G.st.hero) return;
  var it = G.st.hero.items || {}, n = (it.i_lure || 0) + (it.i_twilure || 0) + (it.i_bell || 0), b = h.querySelector('[aria-label="Monster Lure"]');
  if (b) { b.setAttribute("aria-label", "Lures and bells"); var i = b.querySelector("i.n"); if (n > 0) { if (!i) { i = el("i", "n"); b.append(i); } i.textContent = String(n); b.classList.remove("none"); } else if (i) i.remove(); }
};
// while the bell rings, a tag under the ground line says how long is left
setInterval(function () {
  var left = typeof G !== "undefined" && G.st ? cozyBellLeft() : 0, tag = $("belltag"), h = $("ghud"), g = $("hudstrip");
  var show = left && window.WD && WD.on && h && h.getClientRects().length > 0 && !($("game") && !$("game").hidden);
  if (!show) { if (tag) tag.hidden = true; return; }
  if (!tag) { tag = el("div"); tag.id = "belltag"; document.body.append(tag); }
  var r = (g && g.getClientRects().length ? g : h).getBoundingClientRect(); tag.style.top = Math.round(r.bottom + 6) + "px"; tag.style.left = Math.round(r.left) + "px";
  tag.textContent = "Twilight Bell · " + left + " min · day and night roam"; tag.hidden = false;
}, 1000);
function cozyLureGo(area, twi) {
  var o = worldOrigin(); if (!o) return toast("Finding where you are…");
  var r; try { r = JSON.parse(Phone.game("world", JSON.stringify({lat: o.lat, lon: o.lon, lure: true, twi: !!twi, area: area})) || "{}"); } catch (e) { r = {error: "?"}; }
  if (r.error) return toast(r.error);
  G.st = r; WD.data = r.world; WD.last = Date.now(); $("gpop").hidden = true; toast(twi ? "Creatures of day and night are coming!" : "Monsters are coming!"); hudDraw();
}
lureCard = function () {
  var box = $("gpopin"), it = G.st.hero.items || {}, ml = it.i_lure || 0, tl = it.i_twilure || 0, bl = it.i_bell || 0, day = cozyIsDay();
  box.replaceChildren(el("b", "", "Lures and bells"),
    el("small", "", (day ? "By day the cozy creatures roam; " : "By night the darker monsters roam; ") + "a Twilight Lure or Bell calls both."));
  var areas = [["wild", "Beasts"], ["town", "Townsfolk"], ["spirit", "Spirits"], ["sea", "Sea creatures"], ["water", "Water creatures"], ["dry", "Desert and volcano"]];
  var sec = function (title, note, twi, have) {
    box.append(el("p", "lurehead", title + " · " + have), el("small", "lurenote", note));
    var row = el("div", "lurerow");
    areas.forEach(function (a) { var x = btn(a[1], function () { cozyLureGo(a[0], twi); }, true); x.className = "gbig lurebtn"; x.disabled = !have; row.append(x); });
    box.append(row);
  };
  sec("Monster Lure", "Calls 3 " + (day ? "cozy creatures" : "monsters of the night") + " to you for 10 minutes.", false, ml);
  sec("Twilight Lure", "Calls 3 of any kind, day or night, for 10 minutes.", true, tl);
  box.append(el("p", "lurehead", "Twilight Bell · " + bl), el("small", "lurenote", cozyBellLeft() ? "Ringing: " + cozyBellLeft() + " min left. Ring again for 30 more." : "For 30 minutes, creatures of day and night both roam the map around you."));
  var bb = btn("Ring the Twilight Bell", function () {
    var r = gcall("bell", {}); if (!r || r.error) return toast((r && r.error) || "?");
    $("gpop").hidden = true; toast("The Twilight Bell rings: day and night meet."); WD.last = 0; try { worldLoad(true); } catch (e) {} hudDraw();
  }, true);
  bb.className = "gbig"; bb.disabled = !bl; box.append(bb);
  box.append(el("small", "lurenote", "Apothecaries and the Traveling Merchant sell all three."));
  var c = btn("Close", function () { $("gpop").hidden = true; }); c.className = "plain"; box.append(c);
  $("gpop").hidden = false;
};
// card backdrops: the cozy bosses would otherwise all sit in the dark lair
var COZY_BG = {snow: ["fatherxmas", "jackfrost", "dedmoroz", "befana", "julbock", "yulelad", "tomte"], sea: ["chipfalamfula", "kimquy", "melusine"],
  desert: ["shahmaran"], spirit_journey: ["sandman", "toothfairy", "jaderabbit", "cupid"], autumn: ["paulbunyan", "papabois", "jackolantern"]};
var _cardBiomeCz = cardBiome;
cardBiome = function (id) {
  var m = (gcat().monsters || {})[id] || {};
  if (m.cozy && m.fresh) { for (var k in COZY_BG) if (COZY_BG[k].indexOf(id) >= 0) return k; if (m.area === "boss") return "grass"; }
  return _cardBiomeCz.apply(this, arguments);
};
