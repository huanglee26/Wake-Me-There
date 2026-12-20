# Assets kept for the trading card game (not used in the app yet)

- `assets/components/`: Ultimate Game Component Pack 1 by Rad Potato (PIXEL PERFECT). CC0: free to use, edit and ship; credit appreciated.
  Dice (1-6, 0-9, A-Z, colours, isometric), playing cards, chess, dominoes, bingo, pool, golf, player tokens.
- `assets/fantasy-dice.zip.enc`: Fantasy Dices Pack by Aeynit (d4 to d20 in many colours, with the PSD). Its read-me gives no
  licence, so it is kept encrypted with the ART_KEY secret, like the other licence-restricted art. Check the licence on
  aeynit.itch.io or opengameart.org/users/aeynit before shipping it.
  Unpack: `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:ART_KEY -in assets/fantasy-dice.zip.enc -out fantasy-dice.zip`

Card data for the game itself: see `notes/tcg-schema.md`.
