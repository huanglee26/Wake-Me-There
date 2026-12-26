"""Driftward-style monster sprites for Wake Me There (owner's request, 26 Dec 2026).

From each 64 x 64 sprite in art/mon32 (the owner's Gemini art), the same steps Driftward uses (Driftward tools/2_sprites.py):
remove the magenta fringe, guide lines and stray bits, shrink it to a height set by the monster's tier with a k-centroid
downscale (each block keeps its most common colour, so pixels stay crisp), and draw a 1 px dark outline.
Each result stands at the bottom centre of a 64 x 64 frame, so small monsters look small and legends fill the frame,
without any change to the battle or map layout. Output: art/mondw/<id>.png (64 x 64, battles) and art/mondw/map/<id>.png (32 x 32, the map).

Usage: python3 -I tools/mondw/build.py CATALOG.json   (the lab's /api/catalog, for the tiers)
"""
import json, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import label, binary_dilation

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
ART = os.path.join(ROOT, "source/app/src/main/assets/art")
SRC, OUT = os.path.join(ART, "mon32"), os.path.join(ART, "mondw")
# Sprite height by tier, the outline adds 2. Driftward uses 30, 34, 40, 50, 62 and shows each art pixel about 3 times larger
# than Wake Me There's battle boxes do, so its small monsters would be tiny here: the spread is kept narrower.
SZ = {1: 36, 2: 40, 3: 46, 4: 54, 5: 62}
SZ_MAP = {k: v // 2 for k, v in SZ.items()}  # the map icons: half the height in a 32 x 32 frame, chunkier pixels
OUTLINE = (43, 31, 61, 255)                 # Driftward's dark purple outline

def clean(im):
    a = np.array(im.convert("RGBA")).astype(int); m = a[..., 3] > 127
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; edge = m & binary_dilation(~m, iterations=1)
    m &= ~(edge & (r > g + 45) & (b > g + 45) & (abs(r - b) < 70) & (r > 110))       # magenta fringe left by the cut-out
    up = np.roll(m, 1, 0); dn = np.roll(m, -1, 0); thin = m & ~up & ~dn; thin[:46] = False; m &= ~thin  # thin guide lines
    l, n = label(m, np.ones((3, 3)))
    if n > 1:                                                                          # small leftovers under the body
        c = np.bincount(l.ravel()); c[0] = 0; big = c.max(); bot = np.where(l == c.argmax())[0].max(); keep = c >= max(5, big * .03)
        for k in range(1, n + 1):
            if k != c.argmax() and np.where(l == k)[0].min() >= bot - 1: keep[k] = False
        keep[0] = False; m &= keep[l]
    a[~m] = 0; a[m, 3] = 255; return a

def kc(a, h2):
    m = a[..., 3] > 0; ys, xs = np.where(m); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = a.shape[:2]
    s = h2 / 64; H = max(6, round(h * s)); W = max(6, round(w * s))
    q = Image.fromarray(a[..., :3].astype(np.uint8)).quantize(20, kmeans=2)
    pal = np.array(q.getpalette()[:60] + [0] * 60)[:60].reshape(-1, 3); q = np.array(q); o = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            y0, y1 = int(y * h / H), max(int(y * h / H) + 1, int(np.ceil((y + 1) * h / H)))
            x0, x1 = int(x * w / W), max(int(x * w / W) + 1, int(np.ceil((x + 1) * w / W)))
            al = a[y0:y1, x0:x1, 3] > 0
            if al.mean() >= .45: o[y, x, :3] = pal[np.bincount(q[y0:y1, x0:x1][al]).argmax()]; o[y, x, 3] = 255
    p = np.zeros((H + 2, W + 2, 4), np.uint8); p[1:-1, 1:-1] = o
    mm = p[..., 3] > 0; ol = binary_dilation(mm) & ~mm; p[ol] = OUTLINE; return p

def framed(p, size):
    h, w = p.shape[:2]
    if w > size or h > size: p = np.array(Image.fromarray(p).resize((min(size, w), min(size, h)), Image.NEAREST)); h, w = p.shape[:2]
    frame = np.zeros((size, size, 4), np.uint8); x0 = (size - w) // 2; y0 = size - h  # stands on the frame's bottom edge
    frame[y0:y0 + h, x0:x0 + w] = p; return frame

def main():
    cat = json.load(open(sys.argv[1])); mons = cat["monsters"]
    os.makedirs(os.path.join(OUT, "map"), exist_ok=True); n = 0; sizes = {}
    for f in sorted(os.listdir(SRC)):
        if not f.endswith(".png"): continue
        i = f[:-4]
        if i not in mons: print("not in the catalog:", i); continue
        t = int(mons[i].get("tier") or 2)
        c = clean(Image.open(os.path.join(SRC, f)))
        Image.fromarray(framed(kc(c, SZ[t]), 64)).save(os.path.join(OUT, f))
        Image.fromarray(framed(kc(c, SZ_MAP[t]), 32)).save(os.path.join(OUT, "map", f)); n += 1; sizes[t] = sizes.get(t, 0) + 1
    print("made", n, "sprites; by tier", dict(sorted(sizes.items())))

main()
