"""Puts finished Gemini sheets into turn-based battles:
    python3 -I tools/mon32/import.py SHEET NN [box ...]
SHEET is batch NN as Gemini drew it (any size, PNG or JPG). Each box is cut at the black lines, sampled onto a
64 x 64 grid (the middle of each cell, so JPEG noise and uneven pixels even out), reduced to 24 colours, cleared of
the magenta and the blue foot line, and saved as source/app/src/main/assets/art/mon32/<id>.png with its feet 2 px
above the bottom. Give box numbers (1-9) to import only those. mon32list.js is rewritten to list every sprite there."""
import sys, os, json, numpy as np
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import cut, clean, finish
OUT = os.path.join(here, '../../source/app/src/main/assets/art/mon32'); N = 64
def import_sheet(f, nn, only=()):
    ids = json.load(open(os.path.join(here, 'batches.json')))['%02d' % int(nn)]
    a = np.array(Image.open(f).convert('RGB')); boxes, mag = cut.boxes(a)
    boxes = [b for b in boxes if mag[b[1]:b[3], b[0]:b[2]].mean() > .2]  # a short last row leaves empty black cells
    if len(boxes) != len(ids): raise SystemExit('%s: found %d boxes, batch %s has %d monsters' % (f, len(boxes), nn, len(ids)))
    done = []
    for k, (b, mid) in enumerate(zip(boxes, ids)):
        if only and k + 1 not in only: continue
        s, _ = cut.snap(a, mag, b, 0, N)
        im = finish.finish(clean.clean(Image.fromarray(s, 'RGBA'), 24), N); im.save(os.path.join(OUT, mid + '.png')); map_icon(im, mid); done.append(mid)
    return done
def map_icon(im, mid):
    """The 32 x 32 copy for the overworld map: each 2 x 2 block becomes one pixel; an outline wins over fill, so edges stay dark."""
    a = np.array(im.convert('RGBA')); H, W = a.shape[:2]; o = np.zeros((H // 2, W // 2, 4), np.uint8)
    for y in range(H // 2):
        for x in range(W // 2):
            blk = a[y * 2:y * 2 + 2, x * 2:x * 2 + 2].reshape(-1, 4); op = blk[blk[:, 3] > 0]
            if len(op) < 2: continue
            lum = op[:, :3].astype(int) @ np.array([30, 59, 11]) // 100
            pick = op[lum < 60] if (lum < 60).sum() >= 2 else op
            o[y, x, :3] = pick[:, :3].mean(0); o[y, x, 3] = 255
    os.makedirs(os.path.join(OUT, 'map'), exist_ok=True); Image.fromarray(o, 'RGBA').save(os.path.join(OUT, 'map', mid + '.png'))
def write_list():
    have = sorted(x[:-4] for x in os.listdir(OUT) if x.endswith('.png'))
    open(os.path.join(OUT, '../../mon32list.js'), 'w').write('// made by tools/mon32/import.py: monsters with a turn-based battle sprite in art/mon32\nvar MON32_IDS = ' + json.dumps(have) + ';\n')
    return have
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    print(import_sheet(sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]))
    print(len(write_list()), 'monsters have new sprites')
