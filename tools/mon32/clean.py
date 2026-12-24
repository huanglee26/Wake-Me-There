import sys, numpy as np
from PIL import Image
def clean(im, k=16):
    a = np.array(im); al = a[:, :, 3] > 0
    q = Image.fromarray(a[:, :, :3]).quantize(colors=k, method=Image.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    o = np.array(q); out = np.zeros_like(a); out[al, :3] = o[al]; out[al, 3] = 255
    # lone pixels left by the cut: drop any opaque pixel with no opaque neighbour
    H, W = al.shape
    for y in range(H):
        for x in range(W):
            if al[y, x] and not any(0 <= y + dy < H and 0 <= x + dx < W and al[y + dy, x + dx] for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1))): out[y, x] = 0
    return Image.fromarray(out, 'RGBA')
