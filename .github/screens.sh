#!/bin/bash
# Runs on the emulator: install, place it in Sipocot, open each scene, take a screenshot.
set -x
mkdir -p shots
APK=$(ls apk/*.apk | head -1)
PKG=app.wakemethere.test
adb install -r -g "$APK"
adb shell appops set $PKG SYSTEM_ALERT_WINDOW allow || true
adb shell pm grant $PKG android.permission.ACCESS_FINE_LOCATION || true
adb shell pm grant $PKG android.permission.POST_NOTIFICATIONS || true
fix() { adb emu geo fix 122.9786 13.7686 15; }
fix
shot() { # scene, file, wait
  fix
  adb shell am start -n $PKG/app.wakemethere.MainActivity --es scene "$1"
  sleep "$3"
  fix
  adb exec-out screencap -p > "shots/$2.png"
}
adb shell am start -n $PKG/app.wakemethere.MainActivity; sleep 25; fix; sleep 5
adb exec-out screencap -p > shots/00-start.png
shot adventure:18 10-adventure-z18 40
shot adventure:17 11-adventure-z17 25
shot adventure:15 12-adventure-z15 30
shot adventure:13 13-adventure-z13 30
shot adventure:9 14-adventure-z9 25
shot adventure:6 15-adventure-z6 25
shot adventure:17 16-adventure-z17-again 25
adb shell settings put secure immersive_mode_confirmations confirmed
shot battle 20-battle 22
adb logcat -d -s chromium:I | grep -i "error\|uncaught" | tail -40 > shots/console.txt || true
ls -la shots
