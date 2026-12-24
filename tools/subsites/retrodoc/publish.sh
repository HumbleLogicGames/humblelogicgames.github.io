#!/bin/bash
# RetroDoc(리퍼닥) 웹 올리기 — retrodoc.humblelogicgames.com (공유 배포 E9J6GG9P8BB1L, 버킷 hlg-sites-367836725145/retrodoc/)
# /play/ 는 이 배포에서 파인폴드 전용 경로 규칙(hlg-sites-play)이 쓰고 있어 초대 웹은 /ask/ 에 둔다.
#   RL_VERSION=<버전> RL_WHY="…" ./publish.sh ask [폴더]    친구 초대 웹 → /ask/ (올린 뒤 releaselog 에 한 줄 적음)
#     (repairpuzzle이 빌드할 때마다 돌림. 기본 폴더 ~/Projects/repairpuzzle-retrodoc/build/share_web)
#   ./publish.sh models [폴더]  앱이 받는 모델 → /models/<sha256>.bin (repairpuzzle. 기본 폴더 ~/Projects/repairpuzzle-retrodoc/build/content_store)
#     이름 = 내용 SHA-256 이라 한 번 올린 파일은 안 바뀐다. 옛 앱이 옛 파일을 계속 받으므로 지우지 않는다(무효화도 없음).
#   ./publish.sh home          출시 전 홈페이지 → / (webgames) (build_home.py 로 만들어 올림. 이전 판은 ~/Projects/hlg-web-backup/retrodoc-home-20261219)
#   ./publish.sh hometest      커밍순 새 페이지 시험 주소(build_home.py --test → 무작위 폴더, 검색 막음)
# 캐시 무효화 경로는 라우터가 바꾼 뒤의 경로(/retrodoc/ask/*)여야 한다 — 겉 주소(/ask/*)로 하면 캐시가 안 지워진다(12-19 191 때 옛 m/ 이 나옴).
# ask: index.html 에 공유 미리보기(ask_og.html)를 끼워 올리고, .gz 는 Content-Encoding 없이(페이지가 직접 품),
#       m/ 는 이름 그대로·목록 막힘(403), 폴더에 없는 옛 파일은 지움. 끝나면 캐시 무효화가 끝날 때까지 기다리고 라이브와 대조한다.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
B=hlg-sites-367836725145; DIST=E9J6GG9P8BB1L; RG=ap-northeast-2; HOST=https://retrodoc.humblelogicgames.com
# DNS 가 아직 없으면 배포 IP 로 바로 붙는다(--resolve, 인증서는 *.humblelogicgames.com)
if host retrodoc.humblelogicgames.com >/dev/null 2>&1; then RES=(); else IP=$(dig +short d2ohvc6lscz9ic.cloudfront.net | grep -E '^[0-9.]+$' | head -1); RES=(--resolve retrodoc.humblelogicgames.com:443:$IP); fi
get() { curl -s ${RES[@]+"${RES[@]}"} "$HOST$1" "${@:2}"; }

invalidate() {
  local id; id=$(aws cloudfront create-invalidation --distribution-id $DIST --paths "$@" --query Invalidation.Id --output text)
  echo "캐시 무효화 $id … 기다리는 중"; aws cloudfront wait invalidation-completed --distribution-id $DIST --id "$id"; echo "캐시 무효화 끝"
}

case "${1:-}" in
ask)
  # 밖으로 나가는 배포는 releaselog 에 적는다(release, 용우 12-22). 올리기 전에 값을 받아 두고 다 올린 뒤 적는다.
  #   RL_VERSION=<게임 버전> RL_WHY="무엇을 왜" [RL_SESSION=<요청 세션>] [RL_OK=<결정 번호·근거>] 를 앞에 붙여 돌린다.
  : "${RL_VERSION:?RL_VERSION=<게임 버전> 이 필요합니다(releaselog)}" "${RL_WHY:?RL_WHY=\"무엇을 왜\" 가 필요합니다(releaselog)}"
  RL_GAME=retrodoc
  D=s3://$B/retrodoc/ask; INV="/retrodoc/ask/*"; URL=$HOST/ask; G=(${RES[@]+"${RES[@]}"})
  getp() { curl -s ${G[@]+"${G[@]}"} "$URL$1" "${@:2}"; }
  S=${2:-$HOME/Projects/repairpuzzle-retrodoc/build/share_web}; S=${S%/}
  for f in index.html index.js index.wasm.gz index.pck.gz; do [ -f "$S/$f" ] || { echo "❌ $S/$f 없음"; exit 1; }; done
  [ -d "$S/m" ] || { echo "❌ $S/m 없음"; exit 1; }
  bad=$(find "$S" -type f \( -iname '*key*' -o -iname '*.json' -o -name '.*' \) | head -5)
  [ -z "$bad" ] || { echo "❌ 올리면 안 되는 파일:"; echo "$bad"; exit 1; }
  extra=$(find "$S" -type f ! -path "$S/m/*.bin" ! -name 'index.html' ! -name 'index.js' ! -name 'index.wasm.gz' ! -name 'index.pck.gz' ! -name 'index.audio.worklet.js' ! -name 'index.worker.js' | head -5)
  [ -z "$extra" ] || { echo "❌ 모르는 파일(이 스크립트가 형식을 모름) — webgames에 알려 주세요:"; echo "$extra"; exit 1; }
  T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
  python3 - "$S/index.html" "$HERE/ask_og.html" "$T/index.html" <<'PY'
import sys, re
html = open(sys.argv[1], encoding='utf-8').read(); og = open(sys.argv[2], encoding='utf-8').read().strip()
if 'property="og:' in html: sys.exit('❌ index.html 에 이미 og 태그가 있음 — 미리보기는 ask_og.html 한 곳에서만')
m = re.search(r'</title>', html, re.I)
if not m: sys.exit('❌ index.html 에 <title> 이 없어 미리보기를 끼울 자리가 없음')
open(sys.argv[3], 'w', encoding='utf-8').write(html[:m.end()] + '\n' + og + html[m.end():])
PY
  aws s3 cp "$T/index.html" $D/index.html --content-type "text/html; charset=utf-8" --cache-control no-cache --region $RG >/dev/null
  for f in index.js index.audio.worklet.js index.worker.js; do [ -f "$S/$f" ] && aws s3 cp "$S/$f" $D/$f --content-type application/javascript --cache-control "public, max-age=300" --region $RG >/dev/null; done
  for f in index.wasm.gz index.pck.gz; do aws s3 cp "$S/$f" $D/$f --content-type application/octet-stream --cache-control "public, max-age=300" --region $RG >/dev/null; done
  aws s3 sync "$S/m" $D/m --delete --exact-timestamps --exclude '*' --include '*.bin' --content-type application/octet-stream --cache-control "public, max-age=300" --region $RG --only-show-errors
  # 루트 쪽 옛 파일 정리(m/ 와 위에서 올린 것 말고)
  aws s3 ls $D/ --region $RG | awk '$1!="PRE"{print $4}' | while read -r f; do [ -f "$S/$f" ] || { aws s3 rm "$D/$f" --region $RG >/dev/null; echo "  지움 $f"; }; done
  invalidate "$INV"
  n=0; for f in index.js index.wasm.gz index.pck.gz; do getp /$f | cmp -s - "$S/$f" || { echo "❌ 라이브 $f 가 원본과 다름"; n=1; }; done
  getp / | cmp -s - "$T/index.html" || { echo "❌ 라이브 index.html 이 올린 것과 다름"; n=1; }
  m=0; for f in $(ls "$S/m"); do getp /m/$f | cmp -s - "$S/m/$f" || m=$((m+1)); done; [ $m = 0 ] || { echo "❌ m/ 파일 $m 개가 원본과 다름"; n=1; }
  enc=$(getp /index.pck.gz -o /dev/null -D - | grep -ic '^content-encoding' || true); [ "$enc" = 0 ] || { echo "❌ .gz 에 Content-Encoding 이 붙음"; n=1; }
  c=$(getp /m/ -o /dev/null -w '%{http_code}'); [ "$c" = 403 ] || { echo "❌ m/ 목록이 $c (403 이어야 함)"; n=1; }
  [ $n = 0 ] || exit 1
  echo "✅ 올림: $URL/  (m/ $(ls "$S/m" | wc -l | tr -d ' ')개, 목록 403, .gz 그대로)"
  releaselog add --game "$RL_GAME" --on web --version "$RL_VERSION" --status live --why "$RL_WHY" ${RL_SESSION:+--session "$RL_SESSION"} ${RL_OK:+--ok "$RL_OK"} \
    || echo "⚠ releaselog 기록 실패 — 직접: releaselog add --game $RL_GAME --on web --version $RL_VERSION --status live --why \"…\""
  ;;
models)
  # models/ 에는 repairpuzzle 의 events.json(이벤트 목록, tools/event_up.sh 가 올림)도 있다. .bin 만 다루고 --delete 를 쓰지 말 것.
  D=s3://$B/retrodoc/models; S=${2:-$HOME/Projects/repairpuzzle-retrodoc/build/content_store}; S=${S%/}
  [ -d "$S" ] || { echo "❌ $S 폴더 없음"; exit 1; }
  bad=$(find "$S" -mindepth 1 | sed "s|^$S/||" | grep -vE '^[0-9a-f]{64}\.bin$' | head -5 || true)
  [ -z "$bad" ] || { echo "❌ <sha256>.bin 이 아닌 것이 있음:"; echo "$bad"; exit 1; }
  N=$(find "$S" -type f | wc -l | tr -d ' '); [ "$N" -gt 0 ] || { echo "❌ 올릴 파일 없음"; exit 1; }
  bad=$(cd "$S" && shasum -a 256 *.bin | awk '$1".bin"!=$2{print $2}' | head -5)
  [ -z "$bad" ] || { echo "❌ 이름과 내용의 SHA-256 이 다름:"; echo "$bad"; exit 1; }
  aws s3 sync "$S" $D --size-only --exclude '*' --include '*.bin' --content-type application/octet-stream --cache-control "public, max-age=31536000, immutable" --region $RG --only-show-errors
  # 라이브 대조: 받은 내용의 SHA-256 = 이름
  export HOST R0="${RES[0]:-}" R1="${RES[1]:-}"
  bad=$(cd "$S" && ls | xargs -P 6 -I{} bash -c 'h=$(curl -s --retry 2 ${R0:+"$R0" "$R1"} "$HOST/models/$1" | shasum -a 256 | cut -c1-64); [ "$h.bin" = "$1" ] || echo "$1"' _ {})
  n=0; [ -z "$bad" ] || { echo "❌ 라이브가 원본과 다름 $(echo "$bad" | wc -l | tr -d ' ')개:"; echo "$bad" | head -5; n=1; }
  h=$(get "/models/$(ls "$S" | head -1)" -o /dev/null -D - | tr -d '\r')
  echo "$h" | grep -qi '^cache-control:.*immutable' || { echo "❌ Cache-Control immutable 이 없음"; n=1; }
  ! echo "$h" | grep -qi '^content-encoding' || { echo "❌ Content-Encoding 이 붙음"; n=1; }
  c=$(get /models/ -o /dev/null -w '%{http_code}'); [ "$c" = 403 ] || { echo "❌ models/ 목록이 $c (403 이어야 함)"; n=1; }
  [ $n = 0 ] && echo "✅ 올림: $HOST/models/  (이번 폴더 ${N}개 모두 라이브와 같음, 목록 403, 옛 파일은 그대로 둠)" || exit 1
  ;;
home)
  D=s3://$B/retrodoc; python3 "$HERE/build_home.py"
  aws s3 sync "$HERE/build" $D/ --delete --exclude '*' --include '*.html' --exclude 'ask/*' --exclude 'models/*' --cache-control no-cache --content-type "text/html; charset=utf-8" --region $RG
  aws s3 sync "$HERE/build" $D/ --delete --exclude '*.html' --exclude '.*' --exclude 'ask/*' --exclude 'models/*' --cache-control "public, max-age=86400" --region $RG
  invalidate "/retrodoc/" "/retrodoc/index.html" "/retrodoc/assets/*"
  get / | cmp -s - "$HERE/build/index.html" && echo "✅ 올림: $HOST/" || { echo "❌ 라이브 홈이 다름"; exit 1; }
  ;;
hometest)
  F=d2ohvc6lscz9ic/$(cat "$HERE/hometest_folder.txt"); python3 "$HERE/build_home.py" --test
  aws s3 sync "$HERE/build" s3://$B/$F/ --delete --exclude '*' --include '*.html' --cache-control no-cache --content-type "text/html; charset=utf-8" --region $RG --only-show-errors
  aws s3 sync "$HERE/build" s3://$B/$F/ --delete --exclude '*.html' --exclude '.*' --cache-control "public, max-age=300" --region $RG --only-show-errors
  invalidate "/$F/*"; U=https://${F%%/*}.cloudfront.net/${F#*/}/
  curl -s "$U" | cmp -s - "$HERE/build/index.html" && echo "✅ 시험 주소: $U" || { echo "❌ 라이브가 다름 (403이면 방화벽 IP 제한: 5분 뒤 다시)"; exit 1; }
  ;;
*) sed -n 2,9p "$0"; exit 1 ;;
esac
