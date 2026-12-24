"""v0.54: turn the owner's Gemini pictures of the cozy creatures (1024 px, plain cream background) into the game's four art sizes:
art/hd/<id>.webp 256 (cards, bestiary), art/bust/<id>.webp 192 (battle portraits), art/mon/<id>.png 64 and art/map/<id>.png 32 (pixel sprites).
Usage: python3 -I cozyart.py <folder of pictures> [--sheet out.png]   (each picture is named by the creature's id)"""
import os, sys, glob
import numpy as np
from PIL import Image
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
ART = os.path.abspath(os.path.join(HERE, "..", "..", "source/app/src/main/assets/art"))
sys.path.insert(0, HERE); import cozy_data as d
IDS = {r[0] for r in d.C}

def cutout(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    h, w, _ = im.shape
    edge = np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3), im[:, :6].reshape(-1, 3), im[:, -6:].reshape(-1, 3)])
    bg = np.median(edge, 0)
    dist = np.sqrt(((im - bg) ** 2).sum(2))
    lo, hi = 10.0, 30.0                                   # below lo: background; above hi: the creature; between: its soft edge
    near = dist < hi
    lab, n = ndimage.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bgm = np.isin(lab, list(border))
    # closed pockets of background (between legs, under an arm): large and very close to the background colour
    if n:
        sizes = ndimage.sum(np.ones_like(dist), lab, range(1, n + 1)); mean = ndimage.mean(dist, lab, range(1, n + 1))
        for i in range(n):
            if (i + 1) not in border and sizes[i] > 900 and mean[i] < 6.5: bgm |= lab == (i + 1)
    a = np.ones((h, w), np.float32)
    a[bgm] = np.clip((dist[bgm] - lo) / (hi - lo), 0, 1)
    a = ndimage.grey_closing(a, size=2) if False else a
    # drop specks: foreground bits under 60 px that are not part of the creature
    fg = a > .5; fl, fn = ndimage.label(fg)
    if fn > 1:
        fs = ndimage.sum(fg, fl, range(1, fn + 1))
        for i in range(fn):
            if fs[i] < 60: a[fl == (i + 1)] = 0
    # take the background colour back out of the soft edge
    aa = np.maximum(a, 1e-3)[..., None]
    rgb = np.clip((im - (1 - aa) * bg) / aa, 0, 255)
    out = np.dstack([rgb, a * 255]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")

def fit(img, size, pad, bottom):
    """Scale the creature to fit size-2*pad, centred; feet on the bottom pad line if bottom, else centred vertically."""
    bb = img.split()[3].point(lambda v: 255 if v > 24 else 0).getbbox(); img = img.crop(bb)
    room = size - 2 * pad; k = min(room / img.width, room / img.height)
    nw, nh = max(1, round(img.width * k)), max(1, round(img.height * k))
    sm = premul_resize(img, (nw, nh))
    can = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    x = (size - nw) // 2; y = size - pad - nh if bottom else (size - nh) // 2
    can.alpha_composite(sm, (x, y)); return can

def premul_resize(img, wh):
    a = np.asarray(img).astype(np.float32) / 255; a[..., :3] *= a[..., 3:4]
    r = np.dstack([np.asarray(Image.fromarray((a[..., i] * 255).astype(np.uint8)).resize(wh, Image.LANCZOS)).astype(np.float32) / 255 for i in range(4)])
    r[..., :3] /= np.maximum(r[..., 3:4], 1e-4); return Image.fromarray(np.clip(r * 255, 0, 255).astype(np.uint8), "RGBA")

def pixel(img, size, pad):
    """A small sprite: fitted like the others, then hard-edged alpha and a dark outline so it reads on the map."""
    s = np.asarray(fit(img, size, pad, True)).copy()
    al = s[..., 3] >= 110; s[..., 3] = np.where(al, 255, 0)
    ring = ndimage.binary_dilation(al) & ~al
    col = s[..., :3].astype(np.float32)
    # outline: a darkened copy of the neighbouring colour
    nb = np.zeros_like(col); cnt = np.zeros(al.shape, np.float32)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        sh = np.roll(np.roll(al, dy, 0), dx, 1); c = np.roll(np.roll(col, dy, 0), dx, 1)
        nb += c * sh[..., None]; cnt += sh
    nb /= np.maximum(cnt, 1)[..., None]
    s[ring, :3] = (nb[ring] * .32).astype(np.uint8); s[ring, 3] = 255
    return Image.fromarray(s, "RGBA")

def main():
    src = sys.argv[1]; sheet = sys.argv[sys.argv.index("--sheet") + 1] if "--sheet" in sys.argv else None
    done = []
    for f in sorted(glob.glob(os.path.join(src, "*.png")) + glob.glob(os.path.join(src, "*.jpg")) + glob.glob(os.path.join(src, "*.webp"))):
        cid = os.path.splitext(os.path.basename(f))[0].lower().strip()
        if cid not in IDS: print("skipped (not a cozy creature id):", os.path.basename(f)); continue
        cut = cutout(f)
        fit(cut, 256, 8, True).save(os.path.join(ART, "hd", cid + ".webp"), "WEBP", quality=90, method=4)
        fit(cut, 192, 6, False).save(os.path.join(ART, "bust", cid + ".webp"), "WEBP", quality=90, method=4)
        pixel(cut, 64, 1).save(os.path.join(ART, "mon", cid + ".png"))
        pixel(cut, 32, 1).save(os.path.join(ART, "map", cid + ".png"))
        done.append(cid)
    print("made art for", len(done), ":", " ".join(done))
    if sheet and done:
        W = 4 * 196 + 20; s = Image.new("RGBA", (W, 200 * len(done)), (74, 52, 110, 255))
        for i, cid in enumerate(done):
            y = i * 200
            s.alpha_composite(Image.open(os.path.join(ART, "hd", cid + ".webp")).resize((192, 192)), (4, y + 4))
            s.alpha_composite(Image.open(os.path.join(ART, "bust", cid + ".webp")), (200, y + 4))
            s.alpha_composite(Image.open(os.path.join(ART, "mon", cid + ".png")).resize((192, 192), Image.NEAREST), (396, y + 4))
            s.alpha_composite(Image.open(os.path.join(ART, "map", cid + ".png")).resize((128, 128), Image.NEAREST), (620, y + 36))
        s.save(sheet)
main()
