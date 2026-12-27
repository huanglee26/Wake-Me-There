#!/bin/sh
# Starts the lab: the game page served at http://127.0.0.1:${LAB_PORT:-5810}/ with the real Hero.java behind Phone.game.
# Needs Java 17+. Nothing is downloaded.
# The sharp map uses LAB_MAP=path/to/philippines.pmtiles, or else testmap/legazpi.pmtiles: a small cut of Legazpi and Daraga
# (OpenStreetMap data, see testmap/README.md), enough for the smoke test's town checks. Run from anywhere.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); REPO=$(cd "$HERE/../.." && pwd)
SRC="$REPO/source/app/src/main/java/app/wakemethere"; OUT="$HERE/.out"; CACHE="$HERE/.cache"; PORT=${LAB_PORT:-5810}
mkdir -p "$OUT" "$CACHE"
[ -n "$LAB_MAP" ] || { LAB_MAP="$HERE/testmap/legazpi.pmtiles"; export LAB_MAP; }
CP="$OUT"
# org.json: the public-domain JSON-java sources in java/org/json (Android has its own copy built in)
JSONSRC=$(find "$HERE/java/org/json" -name '*.java')
# the real game rules, with the lab's stand-ins for the phone parts
javac -nowarn -encoding UTF-8 -d "$OUT" -cp "$CP" $JSONSRC \
  "$HERE"/java/android/content/*.java "$HERE"/java/android/location/*.java "$HERE"/java/app/wakemethere/*.java \
  "$SRC"/Hero.java "$SRC"/Catalog*.java "$SRC"/Passives.java "$SRC"/Scatter.java "$SRC"/SupCards.java "$SRC"/MapFile.java "$SRC"/MonKinds.java 2>&1 | grep -v "^Note:" || true
pkill -f "app.wakemethere.Lab .* $PORT" 2>/dev/null || true; sleep 1
nohup java -cp "$CP" app.wakemethere.Lab "$REPO/source/app/src/main/assets" "$PORT" > "$OUT/lab.log" 2>&1 &
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  sleep 1
  [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")" = 200 ] && { echo "lab up on $PORT"; exit 0; }
done
echo "the lab did not start:"; cat "$OUT/lab.log"; exit 7
