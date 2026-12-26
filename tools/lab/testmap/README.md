# Test map

`legazpi.pmtiles` is a small cut (about 1.4 MB, zoom 0 to 14) of the game's offline Philippines map, covering
Legazpi City, Daraga and Mayon Volcano, Albay (west 123.62, south 13.11, east 123.80, north 13.30). The lab serves it when
`LAB_MAP` is not set, so the smoke test can check the adventure map on real streets in CI.

Map data © OpenStreetMap contributors, available under the Open Database Licence (ODbL),
https://www.openstreetmap.org/copyright. Tiles in the OpenMapTiles schema, https://openmaptiles.org.

Made with `python3 tools/lab/cut_map.py philippines.pmtiles legazpi.pmtiles 123.62 13.11 123.80 13.30`.
