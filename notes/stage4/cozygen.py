#!/usr/bin/env python3
"""v0.53: builds the cozy family into the game from cozy_data.py.
Writes source/app/src/main/java/app/wakemethere/CatalogCozy.java (monsters, items) and source/app/src/main/assets/cozy-data.js
(looks, moves, lore, seasons). Run from anywhere: python3 notes/stage4/cozygen.py"""
import json, os, sys, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import cozy_data as d
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
JAVA = os.path.join(ROOT, "source/app/src/main/java/app/wakemethere/CatalogCozy.java")
MONJS = os.path.join(ROOT, "source/app/src/main/assets/monsters.js")
LOREJS = os.path.join(ROOT, "source/app/src/main/assets/lore.js")

# base stats at Lv 1 by tier (medians from the existing set, notes MONSTER_SPEC.md)
BASE = {1: (45, 9, 5, 5, 13), 2: (80, 13, 7, 9, 10), 3: (100, 14, 9, 10, 13), 4: (180, 15, 14, 11, 10)}
SH = {1: 2, 2: 3, 3: 4, 4: 5}
# existing monsters that already look friendly: they join the cozy family (day) and carry the days until the new art arrives
OLD_COZY = ["slime", "gleam", "bee", "mossling", "mushroom", "sprite", "sunbird", "sunlion", "windkite", "jackalope", "tortoise",
            "emberfox", "lavapup", "pixiu", "qilin", "sarimanok", "bennu", "domovoi", "leprechaun", "monaciello", "duwende", "diwata",
            "frogprince", "seahorse", "selkie", "bubblefish", "pearlclam", "sagewisp", "cait"]

def h(s): return zlib.crc32(s.encode())

def stats(cid, tier, style, boss):
    j = lambda k, n: 1 + ((h(cid + k) % 1000) / 1000 - .5) * n  # a steady per-monster wobble
    if boss:
        hp, atk, mag, df, spd = 880, 18, 16, 13, 10
        hp = int(round(hp * j("hp", .16) / 10) * 10)
    else:
        hp, atk, mag, df, spd = BASE[tier]
        hp = int(round(hp * j("hp", .16)))
    a, m = (atk, mag) if style == "p" else (max(3, round(atk * .65)), round(atk * 1.15))
    return {"hp": hp, "atk": max(3, round(a * j("atk", .14))), "mag": max(2, round(m * j("mag", .14))), "def": max(3, round(df * j("def", .14))),
            "spd": max(4, round(spd * j("spd", .2)))}

mons, look, moves, lore, seas = {}, {}, {}, {}, {}
for r in d.C:
    cid, name, origin, area, tier, style, weak, shape, col, mv, ex, lr, art = r
    boss = bool(ex.get("boss"))
    m = {"name": name, "e": "", "area": area}
    m.update(stats(cid, tier, style, boss))
    m["weak"] = weak; m["sh"] = 7 if boss else SH[tier]; m["tier"] = 5 if boss else tier
    m["cozy"] = True; m["fresh"] = True
    if not os.path.exists(os.path.join(ROOT, "source/app/src/main/assets/art/hd", cid + ".webp")): m["wip"] = True  # no art yet: kept out of the world
    if origin: m["origin"] = origin
    if ex.get("night"): m["nightok"] = True
    if ex.get("only"): m["only"] = [list(w) for w in ex["only"]]
    if ex.get("boost"): m["boost"] = [list(w) for w in ex["boost"]]
    if ex.get("winter"): m["winter"] = True
    if ex.get("rumor"): m["rumor"] = True
    mons[cid] = m
    look[cid] = [shape, {"A": col[0], "B": col[1], "E": col[2], "W": col[3]}]
    moves[cid] = [[x[0], x[1], x[2], x[3]] + ([x[4]] if len(x) > 4 else []) + ([x[5]] if len(x) > 5 else []) for x in mv]
    lore[cid] = lr
    if ex.get("only") or ex.get("boost") or ex.get("winter"): seas[cid] = {k: ex[k] for k in ("only", "boost", "winter") if k in ex}

items = {
    "i_twilure": {"kind": "item", "name": "Twilight Lure", "lure": True, "twi": True, "price": 60,
                  "about": "Calls 3 monsters of day or night right to you for 10 minutes."},
    "i_bell": {"kind": "item", "name": "Twilight Bell", "bell": True, "price": 400,
               "about": "For 30 minutes, creatures of day and night both roam the map around you."},
}
cat = {"monsters": mons, "items": items, "oldCozy": OLD_COZY}
js = json.dumps(cat, ensure_ascii=False, separators=(",", ":"))
# Java string literal in chunks
parts = [js[i:i + 140].replace("\\", "\\\\").replace('"', '\\"') for i in range(0, len(js), 140)]
body = "\n".join('            + "' + p + '"' for p in parts)
open(JAVA, "w").write('''package app.wakemethere;

/** v0.53: the cozy family: 80 friendly creatures from folklore, holidays and rumours around the world (made by notes/stage4/cozygen.py).
 *  They roam by day; the older, darker monsters come out at night. "origin" is the land each one comes from (seen more often there, not only
 *  there); "wip" keeps one out of the world until its art arrives; "only" is a holiday window, "boost" a window it is seen more often. */
final class CatalogCozy {
    private CatalogCozy() {}
    static String json() { return JSON; }
    static final String JSON = ""
''' + body + ''';
}
''')

BEGIN, END = "/* v0.53 cozy family (Chat B, made by notes/stage4/cozygen.py): begin */", "/* v0.53 cozy family: end */"
def put_block(path, lines):
    """Write the block at the end of the file (COORDINATION.md: one new block at the end, existing lines untouched); a rerun replaces it."""
    src = open(path).read()
    if BEGIN in src: src = src[:src.index(BEGIN)].rstrip("\n") + "\n"
    open(path, "w").write(src.rstrip("\n") + "\n" + "\n".join([BEGIN] + lines + [END]) + "\n")
put_block(MONJS, ["Object.assign(MONSTER_LOOK, " + json.dumps(look, ensure_ascii=False) + ");",
                  "Object.assign(ABIL_OWN, " + json.dumps(moves, ensure_ascii=False) + ");"])
put_block(LOREJS, ["Object.assign(LORE, " + json.dumps(lore, ensure_ascii=False) + ");"])
print(len(mons), "monsters;", len(js), "bytes of catalog;", len(seas), "seasonal")
