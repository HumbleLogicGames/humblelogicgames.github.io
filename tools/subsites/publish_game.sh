#!/bin/bash
# Upload a Godot HTML5 export to <host>.humblelogicgames.com/game/ (12-18: public playable links for the
# YouTube Playables application). publish.py keeps game/* (KEEP), so intro-page publishes never delete it.
#   usage: tools/subsites/publish_game.sh <host> <export dir with index.html/js/wasm/pck>
#   spider/sudoku/mahjong/solitaire = own bucket root distribution (needs the hlg-index function for /game/),
#   other hosts = shared bucket folder (router.js maps /game/ -> <host>/game/index.html).
set -euo pipefail
HOST=$1; SRC=$2
REGION=ap-northeast-2
case "$HOST" in
  spider)   B=spider-web-367836725145;   P=game;          DIST=EQ6YP7SAQAAPS ;;
  sudoku)   B=sudoku-web-367836725145;   P=game;          DIST=E16SPKJZ4ADGVX ;;
  mahjong)  B=mahjong-web-367836725145;  P=game;          DIST=E1ALF6TALPDIXQ ;;
  solitaire) B=solitaire-web-367836725145; P=game;        DIST=E1SWA1JRXDQF4B ;;
  *)        B=hlg-sites-367836725145;    P="$HOST/game";  DIST=E9J6GG9P8BB1L ;;
esac
cd "$SRC"
[ -s index.html ] && [ -s index.wasm ] && [ -s index.pck ] || { echo "no Godot export in $SRC"; exit 1; }
put() { aws s3 cp "$1" "s3://$B/$P/$1" --content-type "$2" --region "$REGION" ${3:+--cache-control "$3"} >/dev/null; echo "  $1"; }
# CloudFront does not compress objects over 10MB or octet-stream, so gzip in advance
putgz() { local t; t=$(mktemp); gzip -9 -c "$1" > "$t"; aws s3 cp "$t" "s3://$B/$P/$1" --content-type "$2" --content-encoding gzip --cache-control "public, max-age=300" --region "$REGION" >/dev/null; echo "  $1 (gzip $(du -k "$t" | cut -f1)KB)"; rm -f "$t"; }
put index.html "text/html; charset=utf-8" no-cache
put index.js application/javascript "public, max-age=300"
[ -f index.audio.worklet.js ] && put index.audio.worklet.js application/javascript "public, max-age=300"
putgz index.wasm application/wasm
putgz index.pck application/octet-stream
for f in index.png index.icon.png index.apple-touch-icon.png; do [ -f "$f" ] && put "$f" image/png "public, max-age=86400"; done
# invalidate the path after the router rewrite (shared hosts: /<host>/game/*), not the viewer path
aws cloudfront create-invalidation --distribution-id "$DIST" --paths "/$P/*" --query Invalidation.Id --output text
echo "https://$HOST.humblelogicgames.com/game/"
