import sys, numpy as np
from PIL import Image
def finish(im, size):
    a = np.array(im.convert('RGBA')).copy(); H, W = a.shape[:2]; r, g, b, al = [a[:, :, i].astype(int) for i in range(4)]
    op = al > 0
    pinkish = op & (r > 140) & (b > 120) & (g < r - 50) & (g < b - 40)   # magenta bled into the edge
    a[pinkish, 3] = 0
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    light_blue = (r * .3 + g * .59 + b * .11 > 120) & ((mx - mn) < mx * .45)
    for y in range(int(H * .8), H):  # the template's foot line
        row = op[y] & light_blue[y]
        if row.sum() >= W * .3: a[y, row, 3] = 0
    op = a[:, :, 3] > 0
    # a clean dark outline where the bleed was removed
    out = a.copy()
    for y in range(H):
        for x in range(W):
            if op[y, x]: continue
            nb = [(y + dy, x + dx) for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= y + dy < H and 0 <= x + dx < W and op[y + dy, x + dx]]
            if nb and pinkish[y, x]:
                c = a[nb[0]][:3].astype(int); out[y, x, :3] = (c * .3 + 8).astype(np.uint8); out[y, x, 3] = 255
    im = Image.fromarray(out, 'RGBA'); bb = im.getbbox()
    canvas = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    if bb:
        spr = im.crop(bb); w, h = spr.size
        # feet on the same line for every monster: 2 px above the bottom, centred
        canvas.paste(spr, ((size - w) // 2, size - 2 - h), spr)
    return canvas
