"""Plays the game page in a headless browser against the real Hero.java (tools/lab) and checks it.

Run:  tools/lab/run.sh && python3 tools/smoke.py      (CI does this on every push, see .github/workflows/build.yml)
Needs: pip install playwright && playwright install chromium
Screenshots go to test-shots/. Exit code 1 if anything fails. Look at the screenshots yourself: the checks miss ugly.
"""
import json, os, re, sys, time
from playwright.sync_api import sync_playwright

BASE = os.environ.get("LAB_URL", "http://127.0.0.1:5810/")
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)
ASSETS = os.path.join(REPO, "source/app/src/main/assets")
SHOTS = os.path.join(REPO, "test-shots"); os.makedirs(SHOTS, exist_ok=True)
SIZES = [(360, 740), (412, 892), (892, 412), (740, 360)]
TABS = ["hero", "party", "cards", "skills", "bag", "craft", "guild"]
APPSTATE = {"here": {"lat": 13.1391, "lon": 123.7438}, "acc": 8, "sound": "Rooster", "volume": 80, "vibrate": True, "voice": False,
            "game": True, "light": False, "name": "Maki", "line": "", "lang": "en",
            "ok": {"location": True, "gps": True, "notes": True, "battery": True, "screen": True, "overlay": True},
            "arSaver": False, "mini": False, "autoUpdate": True, "simple": False, "hints": True,
            "wallet": {"coins": 3663, "level": 9, "trips": 14, "km": 212}, "version": "0.73", "update": {}, "map": {}}
FAILS = []

def ok(name, cond, info=""):
    print(("PASS " if cond else "FAIL ") + name + ("  " + str(info) if info not in ("", None) else ""))
    if not cond: FAILS.append(name)

# Files that exist only after `tools/art.sh unpack` (private art) or a build step: a 404 for one of these is expected
# when it is missing from the folder, and a real bug when it is there.
def expected_missing(url):
    path = url.split("?")[0][len(BASE):]
    return not os.path.exists(os.path.join(ASSETS, path))

class Page:
    def __init__(self, browser, w, h):
        self.pg = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=1)
        self.errors, self.w, self.h = [], w, h
        pg = self.pg
        pg.on("pageerror", lambda e: self.errors.append("uncaught: " + str(e)[:300]))
        pg.on("console", lambda m: m.type == "error" and self.note(m))
        pg.on("response", lambda r: r.status >= 400 and r.url.startswith(BASE) and not expected_missing(r.url)
              and self.errors.append("%d %s" % (r.status, r.url[len(BASE):])))
        # nothing leaves the machine: map tiles from the internet, weather and fonts are refused
        pg.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) or r.request.url.startswith("data:") else r.abort())
        pg.add_init_script(path=os.path.join(HERE, "lab", "lab-init.js"))
    def note(self, m):
        t = m.text
        if "Failed to load resource" in t: return  # counted from the responses above, with their address
        self.errors.append("console: " + t[:300])
    def js(self, code, arg=None):
        return self.pg.evaluate(code, arg) if arg is not None else self.pg.evaluate(code)
    def wait(self, ms): self.pg.wait_for_timeout(ms)
    def shot(self, name): self.pg.screenshot(path=os.path.join(SHOTS, name + ".png"))
    def boot(self, seed=True):
        self.pg.goto(BASE + "api/reset"); self.pg.goto(BASE); self.wait(900)
        self.js("st => App.state(st)", APPSTATE); self.wait(300)
        if seed:
            self.js('''() => { var c = gcat(); if (!G.st || G.st["new"]) Phone.game("create", JSON.stringify({job: "warrior", name: "Maki", look: {}}));
              var shop = c.shop, items = {}, owned = [], n = 0;
              Object.keys(shop).forEach(function (k) { var it = shop[k];
                if (it.kind === "weapon" || it.kind === "armor" || it.kind === "accessory") { if (owned.length < 18 && (it.rar || 0) <= 5) owned.push(k); }
                else if (n < 22) { items[k] = 1 + (n * 7) % 13; n++; } });
              var mons = Object.keys(c.monsters).slice(0, 14).map(function (m, i) { return {id: m, v: i % 5 === 0 ? 1 : 0, s: i === 3 ? 1 : 0, lv: 5 + i * 2}; });
              labSeed({xp: Math.round(40 * Math.pow(41, 1.6)) + 500, items: items, owned: owned, cards: mons, weapon: owned[0],
                armor: owned.filter(function (k) { return shop[k].kind === "armor"; })[0] || ""});
              gstate(); }''')
        self.calm()
    def calm(self):
        """Closes the welcome, gift and holiday popups that would sit over every test."""
        for _ in range(4):
            self.js('''() => { try { if (window.XMAS) XMAS.later = true; localStorage.setItem("wmt.giftseen", "1"); } catch (e) {}
              [].forEach.call(document.querySelectorAll(".dexcard button, .xmas button"), function (b) {
                if (/^(Later|Close|Not now|OK|Got it|Thanks!)$/i.test(b.textContent.trim()) && b.offsetParent) b.click(); }); }''')
            self.wait(150)
        self.js('() => document.querySelectorAll(".dexcard, .xmas").forEach(function (x) { x.remove(); })')
    def overlaps(self, scope):
        """Buttons the player can see (their middle is not covered) whose boxes overlap another such button by more than 6 px each way."""
        return self.js('''sel => { var root = document.querySelector(sel); if (!root) return ["no " + sel];
          var all = [].filter.call(root.querySelectorAll("button"), function (b) { var r = b.getBoundingClientRect(), s = getComputedStyle(b);
            return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && +s.opacity > 0.05 && b.offsetParent &&
              !(r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth); });
          // what sits on the middle of each button: itself (visible), another button (a clash), or something else (hidden)
          var bs = [], under = [];
          all.forEach(function (b) { var r = b.getBoundingClientRect();
            var hit = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
            if (!hit) return; if (b === hit || b.contains(hit) || hit.contains(b)) { bs.push(b); return; }
            var top = hit.closest("button"); if (top && all.indexOf(top) >= 0) under.push([b, top]); });
          // content that scrolls under a bar (the tab bar, a sticky header) is layering, not a clash: skip pairs where one
          // button scrolls inside a box the other is not in. Fixed controls over the map are still checked against each other.
          var pinned = function (e) { for (e = e.parentElement; e && e !== document.body; e = e.parentElement) { var s = getComputedStyle(e);
            if (/(auto|scroll)/.test(s.overflowY + s.overflowX) && (e.scrollHeight > e.clientHeight + 2 || e.scrollWidth > e.clientWidth + 2)) return e; } return null; };
          var fixedIn = function (e, box) { for (; e && e !== box; e = e.parentElement) { var p = getComputedStyle(e).position; if (p === "fixed" || p === "sticky") return e; } return null; };
          var out = [];
          for (var i = 0; i < bs.length; i++) for (var j = i + 1; j < bs.length; j++) {
            if (bs[i].contains(bs[j]) || bs[j].contains(bs[i])) continue;
            var sa = pinned(bs[i]), sb = pinned(bs[j]);
            if (sa !== sb) continue;
            if (sa && !!fixedIn(bs[i], sa) !== !!fixedIn(bs[j], sa)) continue; // a bar pinned inside the scrolling box, over its content
            var a = bs[i].getBoundingClientRect(), b = bs[j].getBoundingClientRect();
            var ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 6 && oy > 6) out.push((bs[i].id || bs[i].textContent.trim().slice(0, 16)) + " / " + (bs[j].id || bs[j].textContent.trim().slice(0, 16)));
          }
          under.forEach(function (p) { var sa = pinned(p[0]), sb = pinned(p[1]);
            if (sa !== sb || (sa && !!fixedIn(p[0], sa) !== !!fixedIn(p[1], sa))) return;
            out.push((p[0].id || p[0].textContent.trim().slice(0, 16)) + " under " + (p[1].id || p[1].textContent.trim().slice(0, 16))); });
          return out.slice(0, 8); }''', scope)
    def tiny(self, scope):
        """Text under 10.5 px on screen inside scope (the owner's rule)."""
        return self.js('''sel => { var root = document.querySelector(sel); if (!root) return [];
          var out = [];
          [].forEach.call(root.querySelectorAll("*"), function (e) {
            if (!e.offsetParent || !e.childNodes.length) return;
            var own = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
            if (!own) return; var s = getComputedStyle(e), r = e.getBoundingClientRect();
            if (r.width < 2 || s.visibility === "hidden" || +s.opacity === 0) return;
            if (parseFloat(s.fontSize) < 10.5) out.push(e.tagName.toLowerCase() + "." + (e.className || "").toString().split(" ")[0] + " " + s.fontSize + " '" + e.textContent.trim().slice(0, 20) + "'");
          });
          return out.slice(0, 8); }''', scope)

def run():
    # v0.81: the terrain rules everywhere on Earth (mountains, hills and volcanoes keep off roads; snow by height and latitude)
    import subprocess, shutil
    if shutil.which("node"):
        t = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "terrain_test.js")], capture_output=True, text=True)
        ok("terrain worldwide: " + (t.stdout.strip().splitlines() or ["no output"])[-1], t.returncode == 0, t.stdout[-600:] + t.stderr[-300:])
    else:
        ok("terrain worldwide: node is here to run tools/terrain_test.js", False)
    with sync_playwright() as p:
        # software WebGL for the sharp map (CI runners have no GPU; newer Chrome wants it asked for)
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])

        # ---------- 1. every game tab at every size ----------
        for w, h in SIZES:
            P = Page(b, w, h); P.boot()
            P.js('() => gameOpen("hero")'); P.wait(500); P.calm()
            for t in TABS:
                P.js('t => { G.tab = t; gameDraw(); $("game").scrollTop = 0; }', t); P.wait(250); P.calm()
                P.shot("tab-%s-%dx%d" % (t, w, h))
                ov = P.overlaps("#game")
                ok("tab %s at %dx%d: no overlapping buttons" % (t, w, h), not ov, ov)
                tn = P.tiny("#game")
                ok("tab %s at %dx%d: no text under 10.5 px" % (t, w, h), not tn, tn)
            ok("tabs at %dx%d: no page errors" % (w, h), not P.errors, P.errors[:6])
            P.pg.close()

        # ---------- 2. a turn-based battle ----------
        for w, h in [(360, 740), (892, 412)]:
            P = Page(b, w, h); P.boot()
            # newer adventurers in the party (v0.71: a recruit with no Duo stopped the battle menu)
            P.js('() => { var rs = Object.keys(G.st.recruits || {}); var pick = ["jax", "lumi", "kit"].filter(function (k) { return rs.indexOf(k) >= 0; }); if (pick.length) labSeed({party: pick, team: pick}); gstate(); }')
            r = P.js('''() => { var e = gcall("encounter", {how: "explore"}); if (e.error) return e.error; $("game").hidden = true; battleStart(G.st.fight); return "ok"; }''')
            ok("battle at %dx%d: starts" % (w, h), r == "ok", r)
            menu = None
            for _ in range(40):
                P.calm()
                menu = P.js('''() => { var c = document.querySelector("#cmds"); if (!c || !/Attack/.test(c.textContent)) return null;
                  return [].filter.call(c.querySelectorAll("button"), function (b) { return b.offsetParent; }).map(function (b) { var r = b.getBoundingClientRect(); return [b.textContent.trim().slice(0, 14), Math.round(r.width), Math.round(r.height)]; }); }''')
                if menu: break
                P.pg.mouse.click(w // 2, h // 3); P.wait(400)
            ok("battle at %dx%d: the command menu shows" % (w, h), bool(menu))
            if menu:
                thin = [m for m in menu if m[2] < 28 and not m[0].startswith("Allies")]  # the Allies toggle is a small pill by design
                ok("battle at %dx%d: command buttons are not squashed" % (w, h), not thin, thin)
                P.wait(900)  # monster pictures load when a battle first needs them
                P.shot("battle-menu-%dx%d" % (w, h))
                ov = P.overlaps("#battle")
                ok("battle at %dx%d: no overlapping buttons" % (w, h), not ov, ov)
            # play a few turns: attack the first foe
            for _ in range(6):
                P.js('''() => { var a = [].filter.call(document.querySelectorAll("#cmds button"), function (b) { return /^Attack/.test(b.textContent.trim()) && b.offsetParent; })[0]; if (a) a.click(); }''')
                P.wait(300)
                P.js('''() => { var f = document.querySelector("#battle .foe:not(.dead), #battle .bfoe:not(.dead)"); if (f) f.click(); }''')
                P.wait(900); P.calm()
            P.shot("battle-play-%dx%d" % (w, h))
            ok("battle at %dx%d: no page errors" % (w, h), not P.errors, P.errors[:6])
            P.pg.close()

        # ---------- 2b. tired skills (v0.74): short of SP, a skill still works at half power ----------
        P = Page(b, 412, 892); P.boot()
        r = P.js('''() => { var e = gcall("encounter", {how: "explore"}); if (e.error) return {err: e.error}; $("game").hidden = true; battleStart(G.st.fight);
          var u = B.party.filter(function (p) { return p.side === "hero" || !p.rid; })[0] || B.party[0], f = B.foes[0];
          var id = (u.skills || []).filter(function (k) { var x = skillOf(k); return x && x.sp > 0 && (x.kind === "hit" || x.kind === "magic") && !x.cd; })[0];
          if (!id) return {err: "no skill"}; var x = skillOf(id), run = function (sp) { var tot = 0;
            for (var i = 0; i < 12; i++) { f.hp = f.mhp = 999999; f.sh = 0; f.broken = 0; f.st = {}; u.sp = sp; u.cds = {}; doAction(u, x, [f], 0); tot += 999999 - f.hp; } return tot / 12; };
          var full = run(999), half = run(0), spAfter = u.sp;
          u.sp = 0; B.menu = "skills"; B.now = u; try { bdraw(); } catch (e) {}
          var lbl = [].map.call(document.querySelectorAll("#cmds button small.spc"), function (s) { return s.textContent; }).join(" | ");
          return {id: id, full: Math.round(full), half: Math.round(half), sp: spAfter, label: lbl}; }''')
        print("     tired skill:", r)
        ok("tired skill: works with no SP, at about half the damage", not r.get("err") and r["full"] > 0 and .38 < r["half"] / r["full"] < .62, r)
        ok("tired skill: takes what SP is left (none goes below 0)", r.get("sp") == 0, r.get("sp"))
        ok("tired skill: its button shows ½", "½" in (r.get("label") or ""), r.get("label"))
        ok("tired skill: no page errors", not P.errors, P.errors[:6])
        P.pg.close()

        # ---------- 3. a dungeon run with its real-time battle ----------
        P = Page(b, 892, 412); P.boot()
        r = P.js('''() => { labSeed({items: Object.assign({}, G.st.hero.items, {i_dkey: 3})}); gstate();
          var r = gcall("dungeon", {op: "start", key: true}); if (r.error) return "start: " + r.error;
          G.st = r; DG.run = r.dungeon; DG.floor = 1; DG.on = true; DG.fighting = null; DG.seenTrap = {}; $("game").hidden = true; dgOpen();
          try { dgFloor(1); } catch (e) { return "floor: " + e; } return "ok"; }''')
        ok("dungeon: starts and builds floor 1", r == "ok", r)
        P.wait(800); P.calm()
        painted = P.js('''() => { var c = document.querySelector("#dungeon canvas"); if (!c || !c.width) return 0;
          var d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, seen = {}, n = 0;
          for (var i = 0; i < d.length; i += 4 * 97) { var k = d[i] + "," + d[i + 1] + "," + d[i + 2]; if (!seen[k]) { seen[k] = 1; n++; } }
          return n; }''')
        ok("dungeon: the floor is drawn (not blank)", painted > 12, "%s colours" % painted)
        P.shot("dungeon-floor")
        r = P.js('''() => { var f = gcall("encounter", {how: "dungeon", rt: true}); if (f.error) return "enc: " + f.error;
          DG.fighting = {t: "mon"}; battleStart(G.st.fight || f.fight); return window.RT && RT.on ? "ok" : "rt off"; }''')
        ok("dungeon: a real-time battle starts", r == "ok", r)
        P.wait(2500); P.calm()
        units = P.js('() => window.RT && RT.units ? RT.units.length : 0')
        ok("dungeon: the battle has units", units >= 2, units)
        r = P.js('''() => { var m = RT.ctl, S = gcat().skills; if (!m) return "no hero";
          var id = Object.keys(S).filter(function (k) { return S[k].sp > 0 && S[k].kind === "hit"; })[0]; m.cds = {}; m.u.sp = 0;
          var ok = rtUse(m, id, S[id]); return ok ? "used, sp " + m.u.sp : "refused"; }''')
        ok("dungeon: a skill with no SP still goes off, tired", r == "used, sp 0", r)
        # v0.78: a battle must not make the browser lay the page out again and again (it stuttered more the longer it ran)
        r = P.js('''() => new Promise(function (done) {
  var n = {}, undo = [];
  [[HTMLElement.prototype, ["offsetWidth", "offsetHeight", "offsetLeft", "offsetTop", "offsetParent"]], [Element.prototype, ["clientWidth", "clientHeight"]]].forEach(function (pr) {
    pr[1].forEach(function (k) { var d = Object.getOwnPropertyDescriptor(pr[0], k); undo.push([pr[0], k, d]);
      Object.defineProperty(pr[0], k, {configurable: true, get: function () { n[k] = (n[k] || 0) + 1; return d.get.call(this); }}); }); });
  var gb = Element.prototype.getBoundingClientRect; Element.prototype.getBoundingClientRect = function () { n.rect = (n.rect || 0) + 1; return gb.call(this); };
  setTimeout(function () { undo.forEach(function (u) { Object.defineProperty(u[0], u[1], u[2]); }); Element.prototype.getBoundingClientRect = gb;
    var t = 0; Object.keys(n).forEach(function (k) { t += n[k]; }); done({perSec: Math.round(t / 5), by: n}); }, 5000); })''')
        ok("dungeon: the battle reads the page layout at most 40 times a second (v0.76: 575)", r["perSec"] <= 40, r)
        P.shot("dungeon-battle")
        ok("dungeon: no page errors", not P.errors, P.errors[:6])
        P.pg.close()

        # ---------- 4. the adventure map ----------
        for w, h in [(360, 740), (892, 412)]:
            P = Page(b, w, h); P.boot()
            P.js('() => { $("game").hidden = true; if (!WD.on) worldToggle(); }'); P.wait(2500); P.calm()
            on = P.js('() => [WD.on, !!document.querySelector("#ghud") && !$("ghud").hidden]')
            ok("adventure at %dx%d: turns on with its HUD" % (w, h), on == [True, True], on)
            ov = P.overlaps("body")
            ok("adventure at %dx%d: no overlapping buttons" % (w, h), not ov, ov)
            P.shot("adventure-%dx%d" % (w, h))
            dw = P.js('() => !document.querySelector("#map canvas.maplibregl-canvas") ? "simple map" : window.DW && DW.ids.length >= 8 ? "on" : "off"')
            ok("adventure at %dx%d: the Driftward look is on (sharp map)" % (w, h), dw in ("on", "simple map"), dw)
            ok("adventure at %dx%d: no page errors" % (w, h), not P.errors, P.errors[:6])
            P.pg.close()

        # ---------- 4a. the town: houses and trees on real streets (sharp map, the lab's Legazpi test map) ----------
        # Depth rule: a prop that stands higher on the screen is behind one that stands lower, so one layer holds every
        # house and tree, sorted by screen y, and textures draw their trees back row first.
        for w, h in [(360, 740), (892, 412)]:
            P = Page(b, w, h); P.boot()
            P.js('() => { $("game").hidden = true; if (!WD.on) worldToggle(); }'); P.wait(2500); P.calm()
            if not P.js('() => !!document.querySelector("#map canvas.maplibregl-canvas") && !!window.DWP'):
                ok("town at %dx%d: sharp map is up (needs LAB_MAP or the test map)" % (w, h), False, "simple map"); P.pg.close(); continue
            for name, la, lo, z in [("Legazpi", 13.1391, 123.7438, 17), ("Daraga", 13.1490, 123.7120, 18)]:
                P.js('a => { map.go(a[0], a[1], a[2]); }', [la, lo, z]); P.wait(3000); P.calm()
                last, still = -1, 0
                for _ in range(20):  # houses are placed once the tiles are in: wait until the count holds for a second
                    n = P.js('() => DWP.placed.length'); still = still + 1 if n == last and n > 0 else 0; last = n
                    if still >= 2: break
                    P.wait(500)
                r = P.js('''() => { var m = DW.map, out = {props: DWP.placed.length, overlap: [], onroad: [], sorted: [], bad: []};
                  var shrink = function (b) { return [b[0] + 1, b[1] + 1, b[2] - 1, b[3] - 1]; };
                  var lines = m.getStyle().layers.filter(function (l) { return l.type === "line" && /transportation|waterway|water/.test(l["source-layer"] || "") && !/^dw-fade/.test(l.id); }).map(function (l) { return l.id; });
                  var block = ["water", "park", "dw-wood"].concat(lines).filter(function (id) { return m.getLayer(id); });
                  var c = m.getCanvas();
                  DWP.placed.forEach(function (o, i) { var a = shrink(o.b);
                    DWP.placed.forEach(function (q, k) { if (k <= i) return; var b2 = shrink(q.b); if (a[0] < b2[2] && a[2] > b2[0] && a[1] < b2[3] && a[3] > b2[1]) out.overlap.push(o.k + "/" + q.k); });
                    if (a[0] < 0 || a[1] < 0 || a[2] > c.clientWidth || a[3] > c.clientHeight) return; // off screen now: nothing drawn there to test
                    var hit = m.queryRenderedFeatures([[a[0], a[1]], [a[2], a[3]]], {layers: block}); if (hit.length) out.onroad.push(o.k + " on " + hit[0].layer.id); });
                  m.getStyle().layers.forEach(function (l) { if (l.type === "symbol" && /^dw-/.test(l.id)) { var z = m.getLayoutProperty(l.id, "symbol-z-order"), ov = m.getLayoutProperty(l.id, "icon-allow-overlap");
                    if (ov && z !== "viewport-y") out.sorted.push(l.id + " draws overlapping sprites unsorted"); } });
                  DW.order.forEach(function (feet, t) { for (var i = 1; i < feet.length; i++) if (feet[i] < feet[i - 1]) { out.bad.push("texture " + t); break; } });
                  return out; }''')
                tag = "town %s at %dx%d" % (name, w, h)
                ok(tag + ": houses and trees stand in town", r["props"] >= 4, r["props"])
                ok(tag + ": no house or tree overlaps another", not r["overlap"], r["overlap"][:5])
                ok(tag + ": no house or tree stands on a road, river or water", not r["onroad"], r["onroad"][:5])
                ok(tag + ": what stands lower is drawn in front", not r["sorted"] and not r["bad"], r["sorted"] + r["bad"])
                P.shot("town-%s-%dx%d" % (name.lower(), w, h))
            # the map rests while the hero stands still: no look rebuilt by the 5 s safety loop, no paint updates on a timer
            r = P.js('''() => new Promise(function (done) { var m = DW.map, img = 0, paint = {}, oi = m.addImage, op = m.setPaintProperty, ol = m.setLayoutProperty;
              m.addImage = function () { img++; return oi.apply(this, arguments); };
              m.setPaintProperty = function (l, k) { if (!/^poi/.test(l)) paint[l + "." + k] = 1; return op.apply(this, arguments); };
              setTimeout(function () { m.addImage = oi; m.setPaintProperty = op; done({images: img, paint: Object.keys(paint)}); }, 6500); })''')
            ok("town at %dx%d: the map rests while standing still (nothing rebuilt in 6 s)" % (w, h), r["images"] == 0 and not r["paint"], r)
            # real ground: a volcano is drawn as a volcano, not grass; Antarctica (the Monster Realm) is snow
            P.js('a => { map.go(a[0], a[1], a[2]); }', [13.2548, 123.6861, 15]); P.wait(4500); P.calm()
            r = P.js('''() => { var m = DW.map, c = m.getCanvas(), mid = [c.clientWidth / 2, c.clientHeight / 2], at = function (id) { return m.getLayer(id) ? m.queryRenderedFeatures(mid, {layers: [id]}).length : -1; };
              var all = function (id) { return m.getLayer(id) ? m.queryRenderedFeatures({layers: [id]}).length : -1; };
              return {ash: at("ow-volc"), tiers: at("ow-mtn"), pool: at("ow-volc-pool"), flows: all("ow-volc-flow"), sprite: all("dw-peaks")}; }''')
            # v0.81: drawn as ground, as in Driftward: ash, terraces up to the crater, a lava pool and lava streams; no picture laid on top
            ok("Mayon at %dx%d: ash, terraces, a lava crater and lava streams, no volcano picture" % (w, h), r["ash"] >= 1 and r["tiers"] >= 4 and r["pool"] >= 1 and r["flows"] >= 1 and r["sprite"] <= 0, r)
            P.shot("volcano-%dx%d" % (w, h))
            # v0.80: OpenStreetMap tags old cinder cones as volcanoes too: Ligñon Hill (156 m, by Legazpi Airport) is a hill
            P.js('a => { map.go(a[0], a[1], a[2]); }', [13.1609, 123.7294, 15]); P.wait(4500); P.calm()
            r = P.js('''() => { var m = DW.map, c = m.getCanvas(), mid = [c.clientWidth / 2, c.clientHeight / 2];
              var kinds = {}; owPeaksFromTiles(m).forEach(function (p) { if (p.name) kinds[p.name] = p.kind; });
              return {kinds: kinds, ash: m.getLayer("ow-volc") ? m.queryRenderedFeatures(mid, {layers: ["ow-volc"]}).length : -1,
                sprites: m.queryRenderedFeatures({layers: ["dw-peaks"]}).map(function (f) { return f.properties.k; })}; }''')
            ok("Ligñon Hill at %dx%d: a hill, with no volcano ash or picture under the city" % (w, h), r["kinds"].get("Ligñon Hill") == "hill" and r["ash"] == 0 and "dw-pk-volcano" not in r["sprites"], r)
            # v0.81: no road runs over a hill, mountain or volcano: every road point on screen is clear of the terrain
            for nm, at in (("Legazpi", [13.1609, 123.7294, 13.5]), ("Mayon", [13.2558, 123.6858, 12])):
                P.js('a => { map.go(a[0], a[1], a[2]); }', at); P.wait(4500); P.calm()
                r = P.js('''() => { var m = DW.map, c = m.getCanvas(), W = c.clientWidth, H = c.clientHeight, hit = 0, n = 0;
                  m.querySourceFeatures("m", {sourceLayer: "transportation"}).forEach(function (f) { var q = f.properties || {}; if (q["class"] === "path" || q["class"] === "ferry" || q.brunnel === "tunnel") return;
                    var g = f.geometry, ls = g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : [];
                    ls.forEach(function (l) { for (var i = 0; i < l.length; i++) { var p = m.project(l[i]); if (p.x < 0 || p.y < 0 || p.x > W || p.y > H) continue; n++;
                      if (n % 2 === 0 && m.queryRenderedFeatures(p, {layers: ["ow-mtn", "ow-volc"]}).length) hit++; } }); });
                  return {roadPoints: n, onTerrain: hit, terrain: m.queryRenderedFeatures({layers: ["ow-mtn", "ow-volc"]}).length}; }''')
                # (Ligñon Hill has a road to its top, so in Legazpi the hill may give way to its roads altogether)
                ok("%s at %dx%d: no road runs over the terrain" % (nm, w, h), r["roadPoints"] > 100 and r["onTerrain"] == 0 and (r["terrain"] >= 1 or nm == "Legazpi"), r)
            P.shot("hill-%dx%d" % (w, h))
            r = P.js('''() => [["volcano", 2460, "Mount Mayon"], ["volcano", 311, "Taal Volcano"], ["volcano", 1102, "Mount Pocdol"], ["volcano", 700, ""], ["volcano", 156, "Ligñon Hill"],
              ["peak", 1548, "Mount Malinao"], ["peak", 370, "Mount Manaet"], ["peak", 0, "Mount Bariw"]].map(function (a) { return owmKind(a[0], a[1], a[2]); }).join(",")''')
            ok("peak rules: volcano from 1000 m or a known low active one, mountain from 600 m, else hill", r == "volcano,volcano,volcano,mountain,hill,mountain,hill,hill", r)
            P.js('a => { map.go(a[0], a[1], a[2]); }', [-77.85, 166.67, 17]); P.wait(3000); P.calm()
            r = P.js('''() => { var m = DW.map, c = m.getCanvas(); return m.getLayer("dw-polar") ? m.queryRenderedFeatures([c.clientWidth / 2, c.clientHeight / 2], {layers: ["dw-polar"]}).length : -1; }''')
            ok("Antarctica at %dx%d: the ground is snow" % (w, h), r >= 1, r)
            ok("town at %dx%d: no page errors" % (w, h), not P.errors, P.errors[:6])
            P.pg.close()

        # ---------- 4c. speed: no layout reads every frame, a light world tick (v0.76) ----------
        P = Page(b, 412, 892); P.boot()
        P.js('() => { $("game").hidden = true; if (!WD.on) worldToggle(); }'); P.wait(2500); P.calm()
        P.js('a => { map.go(a[0], a[1], a[2]); }', [13.1391, 123.7438, 17]); P.wait(4500); P.calm()
        r = P.js('''() => new Promise(function (done) {
          var n = 0, d = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetParent");
          Object.defineProperty(HTMLElement.prototype, "offsetParent", {configurable: true, get: function () { n++; return d.get.call(this); }});
          var ticks = [], ow = window.worldTick2, wt = function () { var a = performance.now(); try { return ow.apply(this, arguments); } finally { ticks.push(performance.now() - a); } };
          window.worldTick2 = wt;
          setTimeout(function () { Object.defineProperty(HTMLElement.prototype, "offsetParent", d); window.worldTick2 = ow;
            ticks.sort(function (a, b) { return a - b; });
            done({perSec: n / 4, ticks: ticks.length, median: ticks.length ? +ticks[ticks.length >> 1].toFixed(1) : -1}); }, 4000); })''')
        ok("speed: the adventure map reads the page layout at most 10 times a second (was 60)", r["perSec"] <= 10, r)
        ok("speed: a world tick takes under 15 ms (median, lab)", r["ticks"] >= 8 and r["median"] < 15, r)
        # the error log: an error is kept, and Options shows it
        P.js('() => { setTimeout(function () { null.smokeTest(); }, 0); }'); P.wait(400)
        r = P.js('''() => { var t = erlText(); return {kept: /smokeTest|null/.test(t), button: !!document.getElementById("erlopen")}; }''')
        ok("errors: an uncaught error is kept in the error log", r["kept"], r)
        ok("errors: Options has an Error log button", r["button"], r)
        P.js('() => { erlShow(); }'); P.wait(300)
        r = P.js('''() => { var c = document.getElementById("erlcard"), t = c && c.querySelector("textarea"), bs = c ? [].map.call(c.querySelectorAll("button"), function (b) { return b.textContent; }) : [];
          var cb = c && [].filter.call(c.querySelectorAll("button"), function (b) { return b.textContent === "Close"; })[0]; if (cb) cb.click();
          return {shown: !!t && /smokeTest|null/.test(t.value), buttons: bs, closed: !document.getElementById("erlcard")}; }''')
        ok("errors: the error log opens with Copy, Clear and Close, and closes", r["shown"] and "Copy" in r["buttons"] and r["closed"], r)
        # offline (v0.77): the weather never makes the page wait; Offline mode from Options; the adventure goes on
        r = P.js('''() => { var t = []; for (var i = 0; i < 3; i++) { var a = performance.now(); Phone.game("weather", JSON.stringify({lat: 13.14, lon: 123.74})); t.push(performance.now() - a); } return Math.round(Math.max.apply(null, t)); }''')
        ok("offline: asking for the weather answers at once (the phone fetches it in the background)", r < 400, "%d ms" % r)
        r = P.js('''() => { var g = m3Groups(), row = (g.system || g.display).rows.filter(function (x) { return x.id === "offline"; })[0]; if (!row) return {row: false};
          row.set(1); return {row: true, on: row.get()}; }'''); P.wait(700)
        st = P.js('''() => ({mode: JSON.parse(Phone.net()).mode, body: document.body.classList.contains("offline"), tag: ($("wxtag") || {}).textContent || "",
          things: document.querySelectorAll(".thing").length, map: !!document.querySelector("#map canvas")})''')
        ok("offline: Options > System has Offline mode, and it turns on", r.get("row") and r.get("on") == 1 and st["mode"], {"row": r, "state": st})
        ok("offline: the adventure says Offline, and the map and its monsters stay", st["body"] and "Offline" in st["tag"] and st["map"] and st["things"] > 3, st)
        P.js('''() => { var g = m3Groups(); (g.system || g.display).rows.filter(function (x) { return x.id === "offline"; })[0].set(0); }'''); P.wait(700)
        ok("offline: turning it off brings the game back online", not P.js("() => JSON.parse(Phone.net()).mode || document.body.classList.contains('offline')"))
        P.errors = [e for e in P.errors if "smokeTest" not in e]  # the error thrown on purpose above
        ok("speed and error log: no other page errors", not P.errors, P.errors[:6])
        P.pg.close()

        # ---------- 4b. adventure during a trip, with the trip card open (the v0.72 pile-up) ----------
        for w, h in [(360, 740), (892, 412)]:
            P = Page(b, w, h); P.boot()
            P.js('() => { $("game").hidden = true; App.state(Object.assign({}, st, {trip: {name: "1, Daraga", dist: 80000, first: 102000, radius: 500, lat: 13.15, lon: 123.71}})); if (!WD.on) worldToggle(); }')
            P.wait(2000); P.calm()
            P.js('() => { small = false; render(); }'); P.wait(600)
            ov = P.overlaps("body")
            ok("adventure on a trip at %dx%d: no overlapping buttons" % (w, h), not ov, ov)
            P.shot("adventure-trip-%dx%d" % (w, h))
            ok("adventure on a trip at %dx%d: no page errors" % (w, h), not P.errors, P.errors[:6])
            P.pg.close()

        # ---------- 5. every page action answers with a full state or an error ----------
        P = Page(b, 412, 892); P.boot()
        hero_java = open(os.path.join(REPO, "source/app/src/main/java/app/wakemethere/Hero.java"), encoding="utf-8").read()
        acts = sorted(set(re.findall(r'action\.equals\("([a-zA-Z]+)"\)', hero_java)) - {"create", "reset", "delete", "wipe"})
        bad = P.js('''acts => { var out = [];
          acts.forEach(function (a) { var raw = Phone.game(a, "{}"), r; try { r = JSON.parse(raw); } catch (e) { out.push(a + ": not JSON"); return; }
            if (!r || typeof r !== "object" || (!r.error && !r.hero && !Object.keys(r).length)) out.push(a + ": empty"); });
          return out; }''', acts)
        ok("actions: found the actions to try", len(acts) > 40, len(acts))
        ok("actions: each answers with a state or an error", not bad, bad)
        ok("actions: no page errors", not P.errors, P.errors[:6])
        P.pg.close()

        # ---------- 6. an old save still loads ----------
        P = Page(b, 412, 892); P.boot(seed=False)
        old = {"job": "warrior", "name": "Old Save", "xp": 1200, "items": {"i_potion": 3}, "owned": ["w_bsword", "a_cloth"],
               "weapon": "w_bsword", "armor": "a_cloth", "look": {}, "cards": [{"id": "wolf", "lv": 3}]}
        P.js('h => { var x = new XMLHttpRequest(); x.open("GET", "/api/raw?hero=" + encodeURIComponent(JSON.stringify(h)), false); x.send(); }', old)
        st = P.js('() => { gstate(); return G.st && G.st.hero ? G.st.hero.name : (G.st && G.st.error) || "none"; }')
        ok("old save: loads", st == "Old Save", st)
        P.js('() => gameOpen("hero")'); P.wait(500); P.calm()
        for t in TABS:
            P.js('t => { G.tab = t; gameDraw(); }', t); P.wait(200)
        P.shot("old-save")
        ok("old save: every tab opens with no page errors", not P.errors, P.errors[:6])
        P.pg.close()

        # ---------- 7. two phones: a friend duel and a card duel (the lab's stand-in friend server, tools/lab LabFriends) ----------
        two_phones(b)
        b.close()

def two_phones(b):
    def phone(u, reset=False, w=412, h=892):
        P = Page(b, w, h)
        if reset: P.pg.goto(BASE + "api/friendsreset"); P.boot()
        P.pg.goto(BASE + "index.html?u=" + u); P.wait(2500); P.js("st => App.state(st)", APPSTATE); P.wait(300); P.calm()
        P.js('() => { $("game").hidden = true; if (!WD.on) worldToggle(); }'); P.wait(2000); P.calm(); P.js('() => map.go(13.1391, 123.7438, 17)')
        return P
    A = phone("A", reset=True); Bp = phone("B", w=892, h=412)
    A.wait(2500)
    for P in (A, Bp): P.js('() => { var o = worldOrigin(); friends("adv", {lat: o.lat, lon: o.lon}); }')
    A.wait(400)
    for P in (A, Bp): P.js('() => friends("look")')
    A.wait(800)
    ok("two phones: each sees the other exploring nearby", A.js("() => lvNearby().length") == 1 and Bp.js("() => lvNearby().length") == 1)
    # v0.78 bug: the invite was only read while the friend saw you nearby; now it is read whenever you have friends
    Bp.js("() => { window.lvNearby = function () { return []; }; }")
    A.js('() => lvInvite("pvp", lvNearby(), {bet: 10})'); A.wait(1500)
    Bp.wait(11000)
    pop = Bp.js('() => !$("gpop").hidden && $("gpopin").innerText')
    ok("two phones: the duel invite arrives on its own, though the friend does not see you nearby", bool(pop) and "duel" in pop, (pop or "")[:80])
    Bp.js('() => { var g = $("gpopin").querySelector("button.gbig"); if (g) g.click(); }'); Bp.wait(2500)
    A.shot("duo-lobby")
    lob = A.js("""() => { var c = $("cmds"), h = c.querySelector(".b45head"), s = [].filter.call(c.querySelectorAll("button"), function (x) { return /Start/.test(x.textContent); })[0], r = s && s.getBoundingClientRect();
      return {head: h && h.textContent, color: h && getComputedStyle(h).color, startH: r && Math.round(r.height)}; }""")
    ok("two phones: the lobby reads 'Ready when you are.' in light text, with a normal Start button", lob["head"] == "Ready when you are." and lob["color"] != "rgb(0, 0, 0)" and lob["startH"] and lob["startH"] < 60, lob)
    ok("two phones: no tiny text in the lobby", not A.tiny("#cmds"), A.tiny("#cmds"))
    A.js('() => { var s = [].filter.call(document.querySelectorAll("#cmds button"), function (x) { return /Start/.test(x.textContent); })[0]; if (s) s.click(); }'); A.wait(2500)
    sa, sb = A.js("() => ({on: LVR.on && RT.on, host: LVR.host, me: RT.ctl && RT.ctl.u.owner})"), Bp.js("() => ({on: LVR.on && RT.on, host: LVR.host, me: RT.ctl && RT.ctl.u.owner})")
    ok("two phones: the duel runs in real time on both, each steering their own hero", sa == {"on": True, "host": True, "me": "A"} and sb == {"on": True, "host": False, "me": "B"}, [sa, sb])
    Bp.js("() => { RT.atkHold = true; RT.stick = {x: 1, y: 0}; }"); Bp.wait(1200); Bp.js("() => { RT.stick = null; }")
    A.js("() => { RT.atkHold = true; }"); A.wait(5000)
    Bp.js('() => { var id = RT.ctl.u.skills.filter(function (k) { return rtSkill(k); })[0]; if (id) rtUse(RT.ctl, id, rtSkill(id)); rtDodge(); }'); A.wait(2000)
    A.shot("duo-a-fight"); Bp.shot("duo-b-fight")
    Bp.js("() => { RT.atkHold = false; }"); A.js("() => { RT.atkHold = false; }"); A.wait(2500) # both stop, so the two phones can be compared
    hurt = "() => RT.units.filter(function (m) { return !m.u.pet; }).map(function (m) { return [m.u.owner, m.u.hp, m.u.mhp]; }).sort()"
    ha, hb = A.js(hurt), Bp.js(hurt)
    ok("two phones: both heroes take damage, and both phones show the same health", ha == hb and all(x[1] < x[2] for x in ha), [ha, hb])
    ok("two phones: the friend's skill and dodge reach the host", A.js("() => LVR.did.sk >= 1 && LVR.did.d >= 1"), A.js("() => JSON.stringify(LVR.did)"))
    ok("two phones: the friend sees the duel mirrored (own hero on the left)", Bp.js("() => { var me = RT.units.filter(function (m) { return m.u.owner === 'B'; })[0], them = RT.units.filter(function (m) { return m.u.owner === 'A'; })[0]; return me.x < them.x; }"))
    A.js("() => { LVR.gm.u.hp = 0; }")
    end = '() => { var e = document.querySelector(".lvrend"); return e ? e.innerText.replace(/\\s+/g, " ") : ""; }'
    for _ in range(40):  # the end waits 1.6 s of battle time, which runs slowly on a busy CI machine
        A.wait(500); ea, eb = A.js(end), Bp.js(end)
        if ea and eb: break
    A.shot("duo-a-end"); Bp.shot("duo-b-end")
    ok("two phones: the winner and the loser each see their result and the bet", "You win the duel" in ea and "+10 Lumens" in ea and "You lost the duel" in eb and "10 Lumens" in eb, [ea[:60], eb[:60]])
    for P in (A, Bp): P.js('() => { var e = document.querySelector(".lvrend button"); if (e) e.click(); }')
    A.wait(1500)
    ok("two phones: Continue closes the duel on both", A.js('() => $("battle").hidden && $("rtb").hidden') and Bp.js('() => $("battle").hidden && $("rtb").hidden'))
    # the card duel, by the same invite
    A.js("() => pvpChallenge(lvNearby()[0])"); A.wait(1500); Bp.wait(11000)
    pop = Bp.js('() => !$("gpop").hidden && $("gpopin").innerText')
    ok("two phones: the card duel invite arrives", bool(pop) and "card duel" in pop, (pop or "")[:80])
    Bp.js('() => { var g = $("gpopin").querySelector("button.gbig"); if (g) g.click(); }'); Bp.wait(6000)
    fa = A.pg.frames[-1] if len(A.pg.frames) > 1 else None
    ok("two phones: the card duel opens on both phones", fa is not None and len(Bp.pg.frames) > 1)
    if fa and len(Bp.pg.frames) > 1:
        for k in range(5):
            fa.evaluate('() => { var b = [].filter.call(document.querySelectorAll("button"), function (x) { return /Roll/.test(x.textContent) && x.offsetParent; })[0]; if (b) b.click(); }')
            A.wait(3500)
        fb = Bp.pg.frames[-1]
        hand = fb.evaluate('() => { var h = [].filter.call(document.querySelectorAll("*"), function (e) { return /^Hand \\d+$/.test(e.textContent.trim()); })[0]; return h ? h.textContent.trim() : ""; }')
        Bp.shot("duo-b-cards")
        ok("two phones: the friend's card table fills from the host's game", hand not in ("", "Hand 0"), hand)
    ok("two phones: no page errors", not A.errors and not Bp.errors, (A.errors + Bp.errors)[:6])
    A.pg.close(); Bp.pg.close()

if __name__ == "__main__":  # importable, so other test scripts can use Page
    t0 = time.time()
    run()
    print("\n%d failed (%.0f s). Screenshots: %s" % (len(FAILS), time.time() - t0, SHOTS))
    sys.exit(1 if FAILS else 0)
