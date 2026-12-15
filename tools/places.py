"""Makes the offline place list: name, kind, town, latitude, longitude. One place per line."""
import gzip, math, sys
import osmium

KINDS = {  # (key, value) -> (kind, weight). A higher weight comes first in search.
    ('place', 'city'): ('City', 9), ('place', 'town'): ('Town', 8), ('place', 'municipality'): ('Town', 8),
    ('place', 'village'): ('Barangay', 5), ('place', 'suburb'): ('Barangay', 5), ('place', 'quarter'): ('Barangay', 4),
    ('place', 'neighbourhood'): ('Neighborhood', 3), ('place', 'hamlet'): ('Sitio', 3), ('place', 'island'): ('Island', 5),
    ('amenity', 'bus_station'): ('Terminal', 8), ('public_transport', 'station'): ('Station', 7),
    ('railway', 'station'): ('Train station', 8), ('railway', 'halt'): ('Train station', 6),
    ('amenity', 'ferry_terminal'): ('Port', 8), ('aeroway', 'aerodrome'): ('Airport', 8),
    ('highway', 'bus_stop'): ('Bus stop', 4), ('shop', 'mall'): ('Mall', 7), ('shop', 'department_store'): ('Store', 5),
    ('shop', 'supermarket'): ('Supermarket', 4), ('amenity', 'hospital'): ('Hospital', 6),
    ('amenity', 'university'): ('University', 6), ('amenity', 'college'): ('College', 5), ('amenity', 'school'): ('School', 4),
    ('amenity', 'marketplace'): ('Market', 6), ('amenity', 'townhall'): ('Hall', 4), ('amenity', 'place_of_worship'): ('Church', 3),
    ('amenity', 'fuel'): ('Gas station', 2), ('tourism', 'hotel'): ('Hotel', 3), ('tourism', 'attraction'): ('Attraction', 4),
    ('natural', 'beach'): ('Beach', 4), ('leisure', 'park'): ('Park', 4), ('leisure', 'resort'): ('Resort', 3),
}

class Places(osmium.SimpleHandler):
    def __init__(self):
        super().__init__()
        self.out, self.towns = [], []

    def add(self, tags, lat, lon):
        name = tags.get('name') or tags.get('name:en')
        if not name or len(name) > 90:
            return
        best = None
        for (k, v), kw in KINDS.items():
            if tags.get(k) == v and (best is None or kw[1] > best[1]):
                best = kw
        if best is None:
            return
        name = ' '.join(name.split())
        self.out.append((name, best[0], best[1], lat, lon))
        if best[0] in ('City', 'Town'):
            self.towns.append((name, lat, lon))

    def node(self, n):
        if len(n.tags) and n.location.valid():
            self.add(n.tags, n.location.lat, n.location.lon)

    def way(self, w):
        if not w.tags.get('name'):
            return
        pts = [(n.location.lat, n.location.lon) for n in w.nodes if n.location.valid()]
        if pts:
            self.add(w.tags, (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2,
                     (min(p[1] for p in pts) + max(p[1] for p in pts)) / 2)

h = Places()
h.apply_file(sys.argv[1], locations=True)
grid = {}
for t in h.towns:
    grid.setdefault((int(t[1] * 5), int(t[2] * 5)), []).append(t)

def town(lat, lon):
    best, near = '', 1e9
    a, b = int(lat * 5), int(lon * 5)
    for i in range(a - 2, a + 3):
        for j in range(b - 2, b + 3):
            for n, la, lo in grid.get((i, j), ()):
                d = math.hypot(la - lat, (lo - lon) * math.cos(math.radians(lat)))
                if d < near:
                    best, near = n, d
    return best

seen, rows = set(), []
for name, kind, weight, lat, lon in h.out:
    key = (name.lower(), round(lat, 2), round(lon, 2))  # the same place drawn twice
    if key in seen:
        continue
    seen.add(key)
    t = '' if kind in ('City', 'Town') else town(lat, lon)
    rows.append((-weight, name, f'{name}\t{kind}\t{t}\t{weight}\t{lat:.5f}\t{lon:.5f}\n'))
rows.sort()
with gzip.open(sys.argv[2], 'wt', encoding='utf-8', compresslevel=9) as f:
    f.writelines(r[2] for r in rows)
print(len(rows), 'places,', len(h.towns), 'towns')
