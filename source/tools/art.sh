#!/bin/sh
# Encrypts or decrypts the private art. The key is the ART_KEY secret.
#   ART_KEY=... tools/art.sh pack     put the private art into app/private-art.enc
#   ART_KEY=... tools/art.sh unpack   take it back out before building (also opens the sealed packs below)
#   tools/art.sh seal NAME PATH...    seal new private art into app/private-art-NAME.enc with the public key
#                                     (tools/art-rsa.pub): no ART_KEY needed. Add the PATHs to .gitignore.
# Sealed packs: a random password wrapped with the RSA key (app/private-art-NAME.key), and the art encrypted
# with that password. The RSA private key is kept only in tools/art-rsa.key.enc, encrypted with ART_KEY.
set -e
cd "$(dirname "$0")/.."
case "$1" in
  seal)
    name=$2; shift 2; [ -n "$name" ] && [ -n "$1" ] || { echo "usage: tools/art.sh seal NAME PATH..." >&2; exit 1; }
    [ -f tools/art-rsa.pub ] || { echo "No tools/art-rsa.pub yet: run the 'Art key pair' workflow once" >&2; exit 1; }
    pw=$(openssl rand -hex 32)
    printf %s "$pw" | openssl pkeyutl -encrypt -pubin -inkey tools/art-rsa.pub -pkeyopt rsa_padding_mode:oaep -out "app/private-art-$name.key"
    tar -cf - "$@" | gzip -9n | PW="$pw" openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:PW -out "app/private-art-$name.enc"
    echo "sealed into app/private-art-$name.enc" ;;
  pack|unpack)
    [ -n "$ART_KEY" ] || { echo "ART_KEY is not set" >&2; exit 1; }
    list=$(grep -v '^#' tools/private-art.txt | grep .)
    if [ "$1" = pack ]; then tar -cf - $list | gzip -9n | openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:ART_KEY -out app/private-art.enc; exit 0; fi
    openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:ART_KEY -in app/private-art.enc | gunzip | tar -xf -
    for f in app/private-art-*.enc; do
      [ -f "$f" ] || continue
      k=$(mktemp); openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:ART_KEY -in tools/art-rsa.key.enc -out "$k"
      PW=$(openssl pkeyutl -decrypt -inkey "$k" -pkeyopt rsa_padding_mode:oaep -in "${f%.enc}.key") openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:PW -in "$f" | gunzip | tar -xf -
      rm -f "$k"; echo "opened $f"
    done ;;
  *) echo "usage: tools/art.sh pack|unpack|seal" >&2; exit 1 ;;
esac
