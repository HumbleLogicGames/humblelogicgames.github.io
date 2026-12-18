# 공용 웹 배너

웹게임 위쪽에 도는 배너가 읽는 게임 목록. **`games.json` 한 곳만 고치면** 이 목록을 쓰는 웹게임(파인폴드 = `appbanner.js`, 도미노 = 자기 배너)에 함께 반영된다(캐시 최대 10분쯤). 게임 쪽은 다시 게시하지 않아도 된다.

## 새 게임 추가
1. `promo/<key>.jpg` — 96×96 JPG. `key` 는 영어 소문자·숫자.
2. `games.json` 의 `games` 에 한 줄: `{"key": "...", "name": "영문 이름", "play": "Android 패키지", "ios": "App Store 숫자 id", "rating": 0, "titles": {}}`
   - 그 스토어에 아직 안 나왔으면 `play`·`ios` 를 빈 문자열로 둔다(카드가 안 나온다). 출시되면 채운다.
   - `rating` = App Store 평점, 0 이면 "More games" 로 표시. `titles` = 언어별 이름(`a` Google Play, `i` App Store), 없으면 `name`.
3. 확인: `python3 -m json.tool assets/banner/games.json > /dev/null`(오류 없어야 함) → 그림과 목록을 **같은 커밋**으로 push.

push 하면 바로 모든 게임에 나간다. 이름·아이콘이 바뀔 때도 같은 파일만 고친다.

## 공용 배너를 게임에 붙이는 법
`appbanner.js` 맨 위 주석(script 태그와 `data-*`). 띠는 기본 화면 위, `data-pos="bottom"` 이면 아래(RetroDoc 웹, 12-18). 목록이나 아이콘을 못 불러오면 자기 게임 카드만 나오고 게임은 그대로 돈다.
