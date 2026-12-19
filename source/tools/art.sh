#!/bin/sh
# Encrypts or decrypts the private art. The key is the ART_KEY secret.
#   ART_KEY=... tools/art.sh pack     put the private art into app/private-art.enc
#   ART_KEY=... tools/art.sh unpack   take it back out before building
set -e
cd "$(dirname "$0")/.."
[ -n "$ART_KEY" ] || { echo "ART_KEY is not set" >&2; exit 1; }
list=$(grep -v '^#' tools/private-art.txt | grep .)
case "$1" in
  pack)   tar -cf - $list | gzip -9n | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:ART_KEY -out app/private-art.enc ;;
  unpack) openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:ART_KEY -in app/private-art.enc | gunzip | tar -xf - ;;
  *) echo "usage: tools/art.sh pack|unpack" >&2; exit 1 ;;
esac
