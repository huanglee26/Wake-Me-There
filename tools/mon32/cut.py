import sys, numpy as np
from PIL import Image
def boxes(a):
    mag = (a[:, :, 0] > 200) & (a[:, :, 1] < 90) & (a[:, :, 2] > 200)
    def spans(v, minlen):
        out, s = [], None
        for i, x in enumerate(v):
            if x and s is None: s = i
            if not x and s is not None:
                if i - s >= minlen: out.append((s, i))
                s = None
        if s is not None and len(v) - s >= minlen: out.append((s, len(v)))
        return out
    blk = (a.sum(2) < 120)
    cols = spans(~(blk.mean(0) > .85), 50); rows = spans(~(blk.mean(1) > .85), 50)
    trim = lambda sp, v: [(s0 + int(np.argmax(v[s0:s1])), s1 - int(np.argmax(v[s0:s1][::-1]))) for s0, s1 in sp]
    cols = trim(cols, mag.mean(0) > .02); rows = trim(rows, mag.mean(1) > .02)
    return [(x0, y0, x1, y1) for (y0, y1) in rows for (x0, x1) in cols], mag
def pitch(a, x0, y0, x1, y1):
    sub = a[y0:y1, x0:x1].astype(int)
    dx = (np.abs(np.diff(sub, axis=1)).sum(2) > 60).sum(0); dy = (np.abs(np.diff(sub, axis=0)).sum(2) > 60).sum(1)
    best = None
    for p10 in range(60, 260):
        p = p10 / 10; score = 0
        for prof in (dx, dy):
            idx = np.arange(len(prof)); ph = (idx + 1) % p
            # edges should sit on multiples of p: count edges near a boundary, against all edges
            near = np.minimum(ph, p - ph) < .9
            score += prof[near].sum() / max(1, prof.sum()) - near.mean()
        if best is None or score > best[0]: best = (score, p)
    return best[1]
def snap(a, mag, box, p, n=None):
    x0, y0, x1, y1 = box
    w = x1 - x0; n = n or int(round(w / p)); p = w / n
    out = np.zeros((n, n, 4), np.uint8)
    for j in range(n):
        for i in range(n):
            cx0, cy0 = x0 + i * p, y0 + j * p
            blk = a[int(cy0 + p * .3):int(cy0 + p * .7) + 1, int(cx0 + p * .3):int(cx0 + p * .7) + 1].reshape(-1, 3)
            m = mag[int(cy0 + p * .3):int(cy0 + p * .7) + 1, int(cx0 + p * .3):int(cx0 + p * .7) + 1].reshape(-1)
            if m.mean() > .5: continue
            c = np.median(blk[~m], 0)
            # the blue foot line is part of the template, not the monster
            if c[2] > 150 and c[0] < 190 and c[1] > 120 and abs(int(c[0]) - int(c[1])) < 60 and c[2] - c[0] > 25 and j >= n * .9: continue
            out[j, i, :3] = c; out[j, i, 3] = 255
    return out, n
if __name__ == '__main__':
    f, tag = sys.argv[1], sys.argv[2]; force = int(sys.argv[3]) if len(sys.argv) > 3 else None
    a = np.array(Image.open(f).convert('RGB')); bx, mag = boxes(a)
    for k, b in enumerate(bx):
        p = pitch(a, *b); s, n = snap(a, mag, b, p, force)
        Image.fromarray(s, 'RGBA').save('%s_%d.png' % (tag, k)); print(k, b, 'pitch %.1f' % p, '->', n)

def pitch_score(a, box, p):
    x0, y0, x1, y1 = box; sub = a[y0:y1, x0:x1].astype(int)
    dx = (np.abs(np.diff(sub, axis=1)).sum(2) > 60).sum(0); dy = (np.abs(np.diff(sub, axis=0)).sum(2) > 60).sum(1)
    sc = 0
    for prof in (dx, dy):
        idx = np.arange(len(prof)); ph = (idx + 1) % p; near = np.minimum(ph, p - ph) < .9
        sc += prof[near].sum() / max(1, prof.sum()) - near.mean()
    return sc
def pitch2(a, box):
    """The art's pixel size in screen pixels: the best grid, then the smallest of its fractions that fits nearly as well."""
    cands = [p / 10 for p in range(45, 260)]
    sc = {p: pitch_score(a, box, p) for p in cands}
    best = max(sc, key=sc.get)
    for k in (4, 3, 2):
        q = best / k
        if q >= 4.5:
            qq = max((c for c in cands if abs(c - q) <= .35), key=lambda c: sc[c], default=None)
            if qq and sc[qq] >= .8 * sc[best]: return qq
    return best
