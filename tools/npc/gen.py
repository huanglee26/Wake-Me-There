"""Original NPC walking sprites for Wake Me There, drawn from code (no outside art).
Same layout as art/srw.png: each character is 48x80 (3 frames x 16 px, 4 directions x 20 px: down, left, right, up),
8 characters per row. Parts are layered masks; the dark outline is added around the filled pixels."""
from PIL import Image
import json, sys

W, H = 16, 20
# ---------- base body masks (fills only; '.' empty). S skin, s skin shade, E eye, C cloth, A belt, P pants, B boots ----------
DOWN = [
"................",
"................",
"................",
".....SSSSSS.....",
"....SSSSSSSS....",
"...SSSSSSSSSS...",
"...SSSSSSSSSS...",
"...SSSSSSSSSS...",
"...SSEESSEESS...",
"...SSEESSEESS...",
"....SSSSSSSS....",
".....ssssss.....",
"....CCCCCCCC....",
"...SCCCCCCCCS...",
"...SCCAAAACCS...",
"....CCCCCCCC....",
"....PPPPPPPP....",
"....PPP..PPP....",
"....BBB..BBB....",
"................"]
UP = [
"................",
"................",
"................",
".....SSSSSS.....",
"....SSSSSSSS....",
"...SSSSSSSSSS...",
"...SSSSSSSSSS...",
"...SSSSSSSSSS...",
"...SSSSSSSSSS...",
"...SSSSSSSSSS...",
"....SSSSSSSS....",
".....ssssss.....",
"....CCCCCCCC....",
"...SCCCCCCCCS...",
"...SCCAAAACCS...",
"....CCCCCCCC....",
"....PPPPPPPP....",
"....PPP..PPP....",
"....BBB..BBB....",
"................"]
LEFT = [
"................",
"................",
"................",
"......SSSSSS....",
".....SSSSSSSS...",
"....SSSSSSSSSS..",
"....SSSSSSSSSS..",
"....SSSSSSSSSS..",
"....SEESSSSSSS..",
"....SEESSSSSSS..",
".....SSSSSSSS...",
"......sssss.....",
".....CCCCCCC....",
".....CCSCCCC....",
".....CASAAAC....",
".....CCCCCCC....",
".....PPPPPPP....",
".....PPP.PPP....",
".....BBB.BBB....",
"................"]
# ---------- hair: H hair, h shade. Each style: down, left, up overlays drawn on top of the head ----------
HAIR = {
 "short": (
["....HHHHHH......"[0:0]+".....HHHHHH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "...HhHHHHHHhH...", "...H........H..."],
[".....HHHHHH.....", "....HHHHHHHHH...", "....HHHHHHHHHH..", "...HHHHHHhHHHH..", "........HHHHH..."],
[".....HHHHHH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "...HHHHHHHHHH...", "...HhHHHHHHhH...", "...HHHHHHHHHH...", "...HHHHHHHHHH...", "....hHHHHHHh...."]),
 "long": (
[".....HHHHHH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "..HHhHHHHHHhHH..", "..HH........HH..", "..HH........HH..", "..HH........HH..", "..Hh........hH..", "..hh........hh.."],
[".....HHHHHH.....", "....HHHHHHHHH...", "....HHHHHHHHHH..", "...HHHHHHhHHHH..", "........HHHHHH..", "........HHHHHH..", ".........HHHHH..", ".........hHHHh..", "..........hhh..."],
[".....HHHHHH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..hHHHHHHHHHHh..", "...hHHHHHHHHh..."]),
 "spiky": (
["....H.HH.H......"[0:0]+"...H.H.HH.H.H...", "...HHHHHHHHHH...", "..HHHHHHHHHHHH..", "...HhHHHHHHhH...", "...H........H..."],
["....H.H.HH......", "...HHHHHHHHHH...", "....HHHHHHHHHHH.", "...HHHHHHhHHHH..", "........HHHHH..."],
["...H.H.HH.H.H...", "...HHHHHHHHHH...", "..HHHHHHHHHHHH..", "...HHHHHHHHHH...", "...HhHHHHHHhH...", "...HHHHHHHHHH...", "...HHHHHHHHHH...", "....hHHHHHHh...."]),
 "bun": (
["......HHHH......", ".....HHHHHH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "...HhHHHHHHhH...", "...H........H..."],
[".........HHH....", ".....HHHHHHHH...", "....HHHHHHHHH...", "....HHHHHHHHHH..", "...HHHHHHhHHHH..", "........HHHHH..."],
["......HHHH......", ".....HhhhhH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "...HHHHHHHHHH...", "...HhHHHHHHhH...", "...HHHHHHHHHH...", "...HHHHHHHHHH...", "....hHHHHHHh...."]),
 "flow": (
[".....HHHHHH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "..HHhHHHHHHhHH..", "..HH........HH..", "..HH........HH..", "..HH........HH..", "..HH........HH..", ".HHH........HHH.", ".HHh........hHH.", ".Hhh........hhH.", ".hh..........hh."],
[".....HHHHHH.....", "....HHHHHHHHH...", "....HHHHHHHHHH..", "...HHHHHHhHHHH..", "........HHHHHH..", "........HHHHHHH.", ".........HHHHHH.", ".........HHHHHH.", "..........HHHHH.", "..........hHHHh.", "...........hhh..", "................"],
[".....HHHHHH.....", "....HHHHHHHH....", "...HHHHHHHHHH...", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", ".HHHHHHHHHHHHHH.", ".HHHHHHhHHHHHHH.", ".hHHHHHHHHHHHHh.", "..hhHHHHHHHHhh..", "...hhhhhhhhhh..."]),
 "bald": ([], [], []),
}
# rows where each hair overlay starts (it is drawn from that row down)
HAIR_TOP = {"short": 3, "long": 3, "spiky": 2, "bun": 1, "bald": 3, "flow": 3}
# ---------- hats: T hat, t shade, K band ----------
HATS = {
 "cap": (["....TTTTTTTT....", "...TTTTTTTTTT...", "...KKKKKKKKKK...", "..TTTTTTTTTTTT.."],
         ["......TTTTTT....", ".....TTTTTTTT...", ".....KKKKKKKKK..", "..TTTTTTTTTTTT.."],
         ["....TTTTTTTT....", "...TTTTTTTTTT...", "...KKKKKKKKKK...", "...TTTTTTTTTT..."], 2),
 "wizard": (["........T.......", ".......TT.......", "......TTTT......", ".....TTtTTT.....", "....TTTTtTTT....", "...KKKKKKKKKK...", ".TTTTTTTTTTTTTT."],
            [".........T......", "........TT......", ".......TTTT.....", "......TTtTTT....", ".....TTTTtTTT...", ".....KKKKKKKKK..", "..TTTTTTTTTTTTT."],
            ["........T.......", ".......TT.......", "......TTTT......", ".....TTTtTT.....", "....TTTtTTTT....", "...KKKKKKKKKK...", ".TTTTTTTTTTTTTT."], 0),
 "hood": (["....TTTTTTTT....", "...TTTTTTTTTT...", "..TTTTTTTTTTTT..", "..TTt......tTT..", "..TT........TT..", "..TT........TT..", "..TT........TT..", "..tT........Tt..", "...TTTTTTTTTT..."],
          [".....TTTTTTT....", "....TTTTTTTTT...", "...TTTTTTTTTTT..", "...Tt.....TTTT..", "...T......TTTT..", "...T......TTTT..", "...T.....TTTTT..", "...TT....TTTt...", "....TTTTTTTT...."],
          ["....TTTTTTTT....", "...TTTTTTTTTT...", "..TTTTTTTTTTTT..", "..TTTTTTTTTTTT..", "..TTTTTTtTTTTT..", "..TTTTTTtTTTTT..", "..TTTTTTTTTTTT..", "..tTTTTTTTTTTt..", "...TTTTTTTTTT..."], 2),
 "straw": ([".....TTTTTT.....", "....TTTTTTTT....", "....KKKKKKKK....", ".TTTTTTTTTTTTTT."],
           [".....TTTTTT.....", ".....TTTTTTT....", ".....KKKKKKK....", ".TTTTTTTTTTTTTT."],
           [".....TTTTTT.....", "....TTTTTTTT....", "....KKKKKKKK....", ".TTTTTTTTTTTTTT."], 1),
 "helm": (["....TTTTTTTT....", "...TTTTTTTTTT...", "...TTTtTTtTTT...", "...TT......TT...", "...TK......KT..."],
          [".....TTTTTTT....", "....TTTTTTTTT...", "....TTTTtTTTTT..", "....T....TTTTT..", "....K....KTTTT.."],
          ["....TTTTTTTT....", "...TTTTTTTTTT...", "...TTTTtTTTTT...", "...TTTTTTTTTT...", "...TKKKKKKKKT..."], 2),
 "chef": (["....TTTTTTTT....", "...TTTTTTTTTT...", "...TTTTTTTTTT...", "....tTTTTTTt....", "...KKKKKKKKKK..."],
          [".....TTTTTTT....", "....TTTTTTTTT...", "....TTTTTTTTT...", ".....tTTTTTTt...", ".....KKKKKKKKK.."],
          ["....TTTTTTTT....", "...TTTTTTTTTT...", "...TTTTTTTTTT...", "....tTTTTTTt....", "...KKKKKKKKKK..."], 0),
 "crown": (["...K..K..K..K...", "...KTKKTKKTKKK..", "...TTTTTTTTTTT..", "...TTtTTTTtTTT.."[0:0]+"...TTKTTTTKTTT.."],
           ["......K..K..K...", ".....KKTKKTKKK..", ".....TTTTTTTTT..", ".....TTKTTTKTT.."],
           ["...K..K..K..K...", "...KTKKTKKTKKK..", "...TTTTTTTTTTT..", "...TTTTTTTTTTT.."], 0),
 "tophat": (["....TTTTTTTT....", "....TTTTTTTT....", "....TTtTTTTT....", "....KKKKKKKK....", "..TTTTTTTTTTTT.."],
            [".....TTTTTTTT...", ".....TTTTTTTT...", ".....TTtTTTTT...", ".....KKKKKKKK...", "...TTTTTTTTTTTT."],
            ["....TTTTTTTT....", "....TTTTTTTT....", "....TTTTTtTT....", "....KKKKKKKK....", "..TTTTTTTTTTTT.."], 0),
 "coral": (["..K.K......K.K..", "...KKK.TT.KKK...", "....KTTTTTTK....", "....TTTTTTTT...."],
           [".......K.K.K....", "......KKKKKK....", ".....KTTTTTT....", ".....TTTTTTTT..."],
           ["..K.K......K.K..", "...KKK.TT.KKK...", "....KTTTTTTK....", "....TTTTTTTT...."], 1),
 "tricorn": ([".TTT........TTT.", "..TTTTTTTTTTTT..", "...TTTTTTTTTT...", "...KKKKKKKKKK..."],
             ["...TTTT....TT...", "....TTTTTTTTTT..", ".....TTTTTTTTT..", ".....KKKKKKKKK.."],
             [".TTT........TTT.", "..TTTTTTTTTTTT..", "...TTTTTTTTTT...", "...KKKKKKKKKK..."], 1),
 "bandana": ([".....TTTTTT.....", "....TTTTTTTT....", "...TTTTTTTTTT..."],
             [".....TTTTTTT....", "....TTTTTTTTT...", "....TTTTTTTTTTT."],
             [".....TTTTTT.....", "....TTTTTTTT....", "...TTTTTTTTTT...", "........TT......", ".........T......"], 3),
}
# ---------- outfits on top of the body: robe (long, covers legs), apron (W), cape (behind, X) ----------
def outfit_robe(m, d):
    for r in (16, 17):
        m[r] = m[r].replace("P", "C")
    m[17] = m[17][:4] + "CCCCCCCC" + m[17][12:] if d != "left" else m[17][:5] + "CCCCCCC" + m[17][12:]
    return m
def outfit_apron(m, d):
    if d == "down":
        for r in range(13, 17): m[r] = m[r][:5] + "WWWWWW" + m[r][11:]
    elif d == "left":
        for r in range(13, 17): m[r] = m[r][:5] + "WW" + m[r][7:]
    return m
def outfit_coat(m, d):
    # a long coat: down to the boots, open in the middle at the front
    if d == "down":
        for r in (16, 17): m[r] = m[r][:3] + "CC" + m[r][5:11] + "CC" + m[r][13:]
    elif d == "up":
        for r in (16, 17): m[r] = m[r][:3] + "CCCCCCCCCC" + m[r][13:]
    else:
        for r in (16, 17): m[r] = m[r][:9] + "CCCC" + m[r][13:]
    return m
def cape_behind(d, big=False):
    back = [["."] * W for _ in range(H)]
    if d == "up":
        for r in range(12, 19 if big else 18):
            for c in range(3 - (big and r > 14), 13 + (big and r > 14)): back[r][c] = "X"
    elif d == "left":
        for r in range(12, 19 if big else 18):
            for c in range(10, 13 if r < 15 else 14 + big): back[r][c] = "X"
    else:
        for r in range(12, 18 if big else 17):
            back[r][3] = "X"; back[r][12] = "X"
            if big and r > 14: back[r][2] = "X"; back[r][13] = "X"
    return back

def hexc(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def shade(c, k=.72): return tuple(max(0, int(v * k)) for v in c[:3]) + (255,)
def light(c, k=1.25): return tuple(min(255, int(v * k + 12)) for v in c[:3]) + (255,)
OUT = hexc("#1c1018")

def frame(d, step, npc):
    """One 16x20 frame. d: down/left/up (right = mirrored left); step: -1, 0, 1."""
    base = {"down": DOWN, "up": UP, "left": LEFT}[d]
    m = [list(r) for r in base]
    # walking: the step frames bob one pixel up, one leg reaches forward and the hands swing
    if step:
        m = m[1:] + [list("." * W)]
        if d == "left":
            legs = [".....PPP.PPP....", "....PPP...PPP...", "...BBB.....BBB.."] if step < 0 else [".....PPPPPPP....", ".....PPP.PPP....", "....BBB...BBB..."]
        else:
            legs = ["....PPP..PPP....", "....PPP..BBB....", "....BBB........."] if step < 0 else ["....PPP..PPP....", "....BBB..PPP....", ".........BBB...."]
        for k, row in enumerate(legs): m[16 + k] = list(row)
        if d != "left":  # hands: the one on the forward leg's side swings back
            a, b = (3, 12) if step < 0 else (12, 3)
            if m[12][a] == "S": m[12][a] = "C"; m[11][a] = "S" if m[11][a] == "." else m[11][a]
            if m[12][b] == "S": m[13][b] = "S"
    o = npc.get("outfit")
    rows = ["".join(r) for r in m]
    if o == "robe": rows = outfit_robe(rows, d)
    if o == "apron": rows = outfit_apron(rows, d)
    if o == "coat": rows = outfit_coat(rows, d)
    m = [list(r) for r in rows]
    # hair, then hat (drawn over the head)
    hs = npc.get("hair", "short")
    if hs in HAIR:
        ov = HAIR[hs][{"down": 0, "left": 1, "up": 2}[d]]
        top = HAIR_TOP[hs]
        for i, row in enumerate(ov):
            for c, ch in enumerate(row):
                if ch != "." and 0 <= top + i < H: m[top + i][c] = ch
    hat = npc.get("hat")
    if hat:
        hv = HATS[hat]; ov = hv[{"down": 0, "left": 1, "up": 2}[d]]; top = hv[3]
        for i, row in enumerate(ov):
            for c, ch in enumerate(row):
                if ch != "." and 0 <= top + i < H: m[top + i][c] = ch
    if d != "up":  # a little blush under the eyes
        for c in ((4, 11) if d == "down" else (4,)):
            r = 11 if step else 10
            if 0 <= r < H and m[r][c] == "S": m[r][c] = "b"
    if npc.get("beard") and d != "up":
        cols = range(5, 11) if d == "down" else range(5, 9)
        for r in (10, 11):
            for c in cols:
                if m[r][c] in "Ss": m[r][c] = "H"
    # colours
    pal = {k: hexc(v) for k, v in npc["pal"].items()}
    col = {"b": tuple(min(255, int(a * .55 + b2 * .45)) for a, b2 in zip(pal["skin"][:3], (240, 120, 130))) + (255,), "S": pal["skin"], "s": shade(pal["skin"], .85), "E": hexc("#2a1a22"), "H": pal["hair"], "h": shade(pal["hair"]),
           "C": pal["cloth"], "A": pal.get("belt", shade(pal["cloth"], .55)), "P": pal.get("pants", hexc("#4a3a5a")), "B": pal.get("boots", hexc("#5a3a22")),
           "T": pal.get("hat", pal["cloth"]), "t": shade(pal.get("hat", pal["cloth"])), "K": pal.get("band", shade(pal.get("hat", pal["cloth"]), .55)),
           "W": pal.get("apron", hexc("#efe6d2")), "Q": hexc("#f8f2e2"), "q": pal.get("cardc", hexc("#c83a3a")), "X": pal.get("cape", shade(pal["cloth"], .8))}
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); px = img.load()
    if npc.get("card") and d != "up":  # a duel card held up in the hand
        cc = [(13, 13), (12, 13), (12, 14), (13, 14)] if d == "down" else [(12, 4), (11, 4), (11, 3), (12, 3)]
        for i, (r, c) in enumerate(cc): m[r][c] = "Q" if i < 2 else "q"
    if npc.get("cape"):
        bk = cape_behind(d, npc.get("cape") == "long")
        for r in range(H):
            for c in range(W):
                if bk[r][c] == "X" and m[r][c] == ".": m[r][c] = "X"
    for r in range(H):
        for c in range(W):
            ch = m[r][c]
            if ch == ".": continue
            v = col.get(ch, (255, 0, 255, 255))
            # soft shading: the right side and bottom edge of each colour area are darker; the top-left catches light
            if ch in "CPTHX" and (c + 1 >= W or m[r][c + 1] != ch): v = shade(v, .8)
            elif ch in "CTH" and (r > 0 and m[r - 1][c] != ch) and (c > 0 and m[r][c - 1] != ch): v = light(v, 1.12)
            px[c, r] = v
    # eye shine
    if d != "up":
        for r in range(H):
            for c in range(W):
                if m[r][c] == "E" and r > 0 and m[r - 1][c] != "E" and (c == 0 or m[r][c - 1] != "E"): px[c, r] = hexc("#f6f0ff")
    # outline around everything
    out = img.copy(); po = out.load()
    for r in range(H):
        for c in range(W):
            if px[c, r][3]: continue
            if any(0 <= c + dc < W and 0 <= r + dr < H and px[c + dc, r + dr][3] for dc, dr in ((1, 0), (-1, 0), (0, 1), (0, -1))): po[c, r] = hexc(npc["outline"]) if npc.get("outline") else OUT
    if step and d != "left":  # a tiny bob: the stepping frames sit one pixel lower
        pass
    return out

def character(npc):
    sheet = Image.new("RGBA", (48, 80), (0, 0, 0, 0))
    for di, d in enumerate(["down", "left", "right", "up"]):
        for fi, st in enumerate([-1, 0, 1]):
            f = frame("left" if d == "right" else d, st, npc)
            if d == "right": f = f.transpose(Image.FLIP_LEFT_RIGHT)
            sheet.alpha_composite(f, (fi * 16, di * 20))
    return sheet

if __name__ == "__main__":
    npcs = json.load(open(sys.argv[1]))
    n = len(npcs); rows = (n + 7) // 8
    sheet = Image.new("RGBA", (384, rows * 80), (0, 0, 0, 0))
    for i, npc in enumerate(npcs): sheet.alpha_composite(character(npc), ((i % 8) * 48, (i // 8) * 80))
    sheet.save(sys.argv[2])
    print("saved", sys.argv[2], n, "characters")
