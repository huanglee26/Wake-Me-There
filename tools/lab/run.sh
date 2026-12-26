#!/bin/sh
# Starts the lab: the game page served at http://127.0.0.1:${LAB_PORT:-5810}/ with the real Hero.java behind Phone.game.
# Needs Java 17+. org.json comes from LAB_JSON_SRC (a folder of org/json sources) or is downloaded once from Maven Central.
# Optional: LAB_MAP=path/to/philippines.pmtiles for the sharp map. Run from anywhere.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); REPO=$(cd "$HERE/../.." && pwd)
SRC="$REPO/source/app/src/main/java/app/wakemethere"; OUT="$HERE/.out"; CACHE="$HERE/.cache"; PORT=${LAB_PORT:-5810}
mkdir -p "$OUT" "$CACHE"
CP="$OUT"
if [ -n "$LAB_JSON_SRC" ]; then
  JSONSRC=$(find "$LAB_JSON_SRC/org/json" -name '*.java')
else
  JAR="$CACHE/json-20240303.jar"
  [ -s "$JAR" ] || curl -fsSL --retry 3 -o "$JAR" https://repo1.maven.org/maven2/org/json/json/20240303/json-20240303.jar
  CP="$OUT:$JAR"; JSONSRC=""
fi
# the real game rules, with the lab's stand-ins for the phone parts
javac -nowarn -encoding UTF-8 -d "$OUT" -cp "$CP" $JSONSRC \
  "$HERE"/java/android/content/*.java "$HERE"/java/android/location/*.java "$HERE"/java/app/wakemethere/*.java \
  "$SRC"/Hero.java "$SRC"/Catalog*.java "$SRC"/Passives.java "$SRC"/Scatter.java "$SRC"/SupCards.java "$SRC"/MapFile.java 2>&1 | grep -v "^Note:" || true
pkill -f "app.wakemethere.Lab .* $PORT" 2>/dev/null || true; sleep 1
nohup java -cp "$CP" app.wakemethere.Lab "$REPO/source/app/src/main/assets" "$PORT" > "$OUT/lab.log" 2>&1 &
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do
  sleep 1
  [ "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$PORT/")" = 200 ] && { echo "lab up on $PORT"; exit 0; }
done
echo "the lab did not start:"; cat "$OUT/lab.log"; exit 7
