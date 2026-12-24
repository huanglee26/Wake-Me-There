"""Puts a finished Gemini sheet into the game: python3 tools/mon32/import.py batch_NN_done.png NN [box ...]
Cuts each box, snaps it to the 32 x 32 grid, drops the magenta and the foot line, and saves
source/app/src/main/assets/art/mon32/<id>.png. Give box numbers (1-9) to import only those."""
import sys, os, json, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import cut, clean, finish
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '../../source/app/src/main/assets/art/mon32')
f, nn = sys.argv[1], '%02d' % int(sys.argv[2]); only = [int(x) for x in sys.argv[3:]]
ids = json.load(open(os.path.join(here, 'batches.json')))[nn]
a = np.array(Image.open(f).convert('RGB')); boxes, mag = cut.boxes(a)
if len(boxes) != len(ids): sys.exit('found %d boxes, batch %s has %d monsters' % (len(boxes), nn, len(ids)))
for k, (b, mid) in enumerate(zip(boxes, ids)):
    if only and k + 1 not in only: continue
    s, _ = cut.snap(a, mag, b, 0, 32)
    finish.finish(clean.clean(Image.fromarray(s, 'RGBA')), 32).save(os.path.join(out, mid + '.png')); print(k + 1, mid)
# the list the game reads, so a monster switches to its new sprite as soon as its file is here
have = sorted(x[:-4] for x in os.listdir(out) if x.endswith('.png'))
open(os.path.join(out, '../../mon32list.js'), 'w').write('// made by tools/mon32/import.py: monsters with a turn-based battle sprite in art/mon32\nvar MON32_IDS = ' + json.dumps(have) + ';\n')
print(len(have), 'monsters have new sprites')
