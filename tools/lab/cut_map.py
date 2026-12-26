"""Cuts a small piece out of a .pmtiles map, for the lab and the smoke test.

    python3 tools/lab/cut_map.py BIG.pmtiles OUT.pmtiles west south east north [maxzoom]

Keeps every tile from zoom 0 to maxzoom (default: the source's) that touches the box, unchanged."""
import math, sys
from pmtiles.reader import Reader, MmapSource
from pmtiles.writer import Writer
from pmtiles.tile import zxy_to_tileid, Compression

def tiles(w, s, e, n, z):
    def xy(lon, lat):
        x = (lon + 180) / 360 * 2 ** z
        la = math.radians(lat); y = (1 - math.log(math.tan(la) + 1 / math.cos(la)) / math.pi) / 2 * 2 ** z
        return int(x), int(y)
    x0, y0 = xy(w, n); x1, y1 = xy(e, s)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1): yield x, y

src, out, w, s, e, n = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:7])
with open(src, "rb") as f:
    r = Reader(MmapSource(f)); head = r.header(); meta = r.metadata()
    zmax = int(sys.argv[7]) if len(sys.argv) > 7 else head["max_zoom"]
    found = []
    for z in range(head["min_zoom"], zmax + 1):
        for x, y in tiles(w, s, e, n, z):
            t = r.get(z, x, y)
            if t: found.append((zxy_to_tileid(z, x, y), t))
    found.sort()
    with open(out, "wb") as o:
        wr = Writer(o)
        for tid, t in found: wr.write_tile(tid, t)
        h = dict(head); h.update(min_lon_e7=int(w * 1e7), min_lat_e7=int(s * 1e7), max_lon_e7=int(e * 1e7), max_lat_e7=int(n * 1e7), max_zoom=zmax,
                 center_lon_e7=int((w + e) / 2 * 1e7), center_lat_e7=int((s + n) / 2 * 1e7), center_zoom=min(zmax, 14))
        wr.finalize(h, meta)
print(len(found), "tiles")
