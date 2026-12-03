// HLG 공용 모바일 웹 롤링 배너 — humblelogicgames.com/assets/banner/appbanner.js (12-03 용우: "게임 레포에 게임별로 배너가 들어가는 건 별로" → 공용으로)
// 원본은 paperjigsaw web/appbanner.js(도미노 배너와 같은 방식). 고도 웹(index.html 의 #canvas)에 끼워 씀. 휴대폰(안드로이드·iOS)에서만, 가로 모드에선 숨김.
// 쓰는 법: <script src="https://humblelogicgames.com/assets/banner/appbanner.js" data-self="pinefold" data-name="Pinefold" data-name-ko="파인폴드"
//            data-play="<그 게임 Android 패키지>" data-ios="<App Store id>" data-ref="pinefold_web"></script>
//   data-self 게임의 앱 카드를 맨 앞에(그 스토어 칸이 있을 때만), 아래 GAMES 에서 자기 자신은 뺌. 그 밖에는 HLG 다른 게임을 30초마다 롤링.
//   아이콘 = 이 스크립트 옆 promo/<키>.jpg(96x96). 새 게임은 GAMES 한 줄 + promo 그림 하나.
// 강제(데스크톱 확인용): ?banner=android | ?banner=ios
(function () {
  var ME = document.currentScript || {};
  var D = ME.dataset || {};
  var BASE = (ME.src || '').replace(/[^\/]*$/, '');
  var SELF = D.self || '';
  var PF_PLAY = D.play || '';
  var PF_IOS = D.ios || '';
  var PLAY = 'https://play.google.com/store/apps/details?id=';
  var APPSTORE = 'https://apps.apple.com/app/id';
  var H = 56, ROLL_MS = 30000;
  var REF = '&referrer=utm_source%3D' + encodeURIComponent(D.ref || (SELF + '_web')) + '%26utm_medium%3Dbanner';
  // [아이콘 키, 이름, Android 패키지, iOS id, iOS 평점(0 = 표시 안 함)]
  var GAMES = [
    ['pinefold', 'Pinefold: Jigsaw Stories', 'com.humblelogicgames.go.paperjigsaw', '6839054953', 0],
    ['dominoes', 'Dominoes LoFi', 'humblelogic.dominoes.lofi3d', '6831823534', 0],
    ['wordsolitaire', 'Word Solitaire: Bloom', 'humblelogic.word.solitaire.an', '6760325086', 4.8],
    ['nutsbolts', 'Nuts and Bolts: Screw Puzzle', 'humblelogic.nuts.bolts.screw.an', '6478472426', 4.7],
    ['tilematch', 'Tile Match Sweet', 'com.humblelogicgames.tilematch', '1520359617', 4.8],
    ['amazeout', 'Amaze OUT!', 'humblelogic.arrows.out.escape.puzzle.an', '6763499048', 4.9],
    ['solitaire', 'Solitaire: Humble Classic', 'com.humblelogicgames.solitaire', '1611285518', 5.0],
    ['spider', 'Spider Solitaire', 'com.humblelogicgames.spider', '1623506030', 4.9],
    ['sudoku', 'Sudoku: Humble Classic', 'com.humblelogicgames.sudoku', '1378548068', 4.9],
    ['bubblepop', 'Bubble Pop Burst', 'com.humblelogicgames.go.bubblepop', '6447500106', 4.7],
    ['decodit', 'DECODiT: Decrypt Crossword', '', '6476165996', 5.0],
    ['mahjong', 'Mahjong Solitaire Classic', 'com.humblelogicgames.mahjong', '', 0],
    ['onet', 'Onet Connect', 'com.humblelogicgames.onet', '', 0],
    ['freecell', 'FreeCell Solitaire: Classic', 'com.humblelogicgames.go.freecell', '', 0]
  ];
  // 게임 이름 현지화(스토어 등록 제목 — 도미노 배너에서 복사, 2026-11-12 수집). a = Google Play, i = App Store
  var TITLES = {"dominoes":{"a":{"en":"Dominoes LoFi: Domino Online","pt":"Dominó LoFi: Clássico Online","es":"Dominó LoFi: Clásico y Online","de":"Domino LoFi: Brettspiel","fr":"Dominos LoFi : Jeu Classique","it":"Domino LoFi: Gioco Classico","ru":"Домино LoFi: Классика","id":"Domino LoFi: Domino Online","tr":"Domino LoFi: Domino Online","ja":"ドミノ LoFi: ボードゲーム","zh":"多米诺骨牌 LoFi: 经典桌游","ko":"도미노 LoFi: 클래식 보드게임"},"i":{}},"wordsolitaire":{"a":{"en":"Word Solitaire : Bloom","pt":"Paciência de Palavras: Bloom","es":"Solitario de Palabras: Bloom","de":"Wortspiel Solitär: Bloom","fr":"Solitaire de Mots: Bloom","ru":"Пасьянс Ассоциации: Bloom","ja":"単語連想カードゲーム: Bloom","zh":"单词接龙纸牌: Bloom","ko":"연관단어 솔리테어 : Bloom"},"i":{"en":"Word Solitaire : Bloom","pt":"Paciência de Palavras: Bloom","es":"Solitario de Palabras: Bloom","de":"Wortspiel Solitär: Bloom","fr":"Solitaire de Mots: Bloom","it":"Word Solitaire : Bloom","ru":"Пасьянс Ассоциации: Bloom","id":"Word Solitaire : Bloom","tr":"Word Solitaire : Bloom","ja":"単語連想カードゲーム: Bloom","ko":"단어 연상 카드게임: Bloom"}},"nutsbolts":{"a":{"en":"Nuts and Bolts : Screw Puzzle","de":"Mutter Bolzen Schraubenpuzzle","fr":"Noix Boulon bois Puzzle à vis","ja":"ナットとボルト：ねじパズル","ko":"볼트 퍼즐: Nuts and Bolts Puzzle"},"i":{"en":"Nuts and Bolts Puzzle: Screw","pt":"Nuts and Bolts Puzzle: Screw","es":"Nuts and Bolts Puzzle: Screw","de":"Nuts and Bolts Puzzle: Screw","fr":"Nuts and Bolts Puzzle: Screw","it":"Nuts and Bolts Puzzle: Screw","ru":"Nuts and Bolts Puzzle: Screw","id":"Nuts and Bolts Puzzle: Screw","tr":"Nuts and Bolts Puzzle: Screw","ja":"ナットとボルト：ねじパズル","ko":"너트 & 볼트 퍼즐 : Nuts and Bolts"}},"tilematch":{"a":{"en":"Tile Match Sweet -Triple Match","pt":"Tile Match Sweet -Triple Match","es":"Tile Match Sweet -Triple Match","de":"Tile Match Sweet -Triple Match","fr":"Tile Match Sweet -Triple Match","it":"Tile Match Sweet -Triple Match","ru":"Плитка Match Sweet","id":"Tile Match Sweet -Triple Match","ja":"TileMatch Sweet: マジャンゲームのマスター","ko":"타일매치 스윗 - 클래식 짝맞추기 매치 퍼즐"},"i":{"en":"Tile Match Sweet: Triple Match","pt":"Tile Match Sweet: Triple Match","es":"Tile Match Sweet: Triple Match","de":"Tile Match Sweet: Triple Match","fr":"Tile Match Sweet: Triple Match","it":"Tile Match Sweet: Triple Match","ru":"Tile Match Sweet: Triple Match","id":"Tile Match Sweet: Triple Match","tr":"Tile Match Sweet: Triple Match","ja":"Tile Match Sweet: Triple Match","ko":"Tile Match Sweet: Triple Match"}},"amazeout":{"a":{"en":"Amaze OUT!","pt":"Amaze OUT!","es":"Amaze OUT!","de":"Amaze OUT!","fr":"Amaze OUT!","it":"Amaze OUT!","ru":"Amaze OUT!","id":"Amaze OUT!","tr":"Amaze OUT!","ja":"Amaze OUT!","zh":"Amaze OUT!","ko":"Amaze OUT!"},"i":{"en":"Amaze OUT!","pt":"Amaze OUT! - Puzzle Setas","es":"Amaze OUT! - Puzzle Flechas","de":"Amaze OUT! - Pfeil-Rätsel","fr":"Amaze OUT! - Puzzle Flèches","it":"Amaze OUT! - Puzzle Frecce","ru":"Amaze OUT! - Стрелки-пазл","id":"Amaze OUT!","tr":"Amaze OUT!","ja":"Amaze OUT!: 矢印パズル","ko":"Amaze OUT!: 화살표 퍼즐"}},"solitaire":{"a":{"en":"Solitaire : Classic Card Games","pt":"Paciência -Solitário Português","es":"Solitario - Español","de":"Solitär - Humble Klassisch","fr":"Solitaire - Français","it":"Solitario Italiano","ru":"Пасьянс - Русский","id":"Pertapa - Solitaire Indonesia","tr":"Solitaire - Türkçe","ja":"ソリティア日本","zh":"纸牌接龙","ko":"솔리테어"},"i":{"en":"Solitaire : Humble Classic","pt":"Paciência : Humble Classic","es":"Solitario : Humble Classic","de":"Solitär - Humble Klassisch","fr":"Solitaire : Humble Classique","it":"Solitario : Humble Classic","ru":"Пасьянс : Humble Classic","id":"Solitaire : Humble Classic","tr":"Solitaire : Humble Classic","ja":"ソリティア : Humble Classic","ko":"솔리테어 : Humble 클래식"}},"spider":{"a":{"en":"Spider Solitaire","pt":"Paciência Spider","es":"Solitario Spider","de":"Spider Solitär","fr":"Spider Solitaire","it":"Solitario Spider","ru":"Пасьянс Паук","ja":"スパイダーソリティア","zh":"蜘蛛纸牌","ko":"스파이더 솔리테어"},"i":{"en":"Spider Solitaire : HumbleLogic","pt":"Spider Solitaire : HumbleLogic","es":"Spider Solitaire : HumbleLogic","de":"Spider Solitaire : HumbleLogic","fr":"Spider Solitaire : HumbleLogic","it":"Spider Solitaire : HumbleLogic","ru":"Пасьянс Паук: HumbleLogic","id":"Spider Solitaire : HumbleLogic","tr":"Spider Solitaire : HumbleLogic","ja":"スパイダー : HumbleLogic","ko":"스파이더 솔리테어 : HumbleLogic"}},"sudoku":{"a":{"en":"Sudoku - Classic Sudoku Puzzle","pt":"Sudoku : Humble Clássico","es":"Sudoku : Humble Clásico","de":"Sudoku : Humble Klassiker","fr":"Sudoku : Humble Classique","ja":"ナンプレ : Humble Classic","ko":"스도쿠 : Humble Classic"},"i":{"en":"Sudoku : Humble Classic","pt":"Sudoku : Humble Clássicos","es":"Sudoku : Humble Clásicos","de":"Sudoku : Humble Klassische","fr":"Sudoku : Humble Classiques","it":"Sudoku : Humble Classic","ru":"Sudoku : Humble Classic","id":"Sudoku : Humble Classic","tr":"Sudoku : Humble Classic","ja":"ナンプレ : Humble Classic","ko":"스도쿠 : Humble 클래식"}},"bubblepop":{"a":{"en":"Bubble Pop Burst: Bubble Shoot","es":"Tirador de Burbujas : Burst","de":"Bubble Pop Burst: Bubble Shoot","fr":"Bubble Pop Burst :Tir à bulles","it":"Bubble Pop Burst: Sparabolle","ja":"Bubble Pop Burst: Bubble Shoot","ko":"Bubble Pop Burst : 클래식 버블 슈터"},"i":{"en":"Bubble Pop Burst: Bubble Shoot","pt":"Bubble Pop Burst: Bubble Shoot","es":"Tirador de Burbujas : Burst","de":"Bubble Pop Burst: Bubble Shoot","fr":"Bubble Pop Burst :Tir à bulles","it":"Bubble Pop Burst: Bubble Shoot","ru":"Bubble Pop Burst: Bubble Shoot","id":"Bubble Pop Burst: Bubble Shoot","tr":"Bubble Pop Burst: Bubble Shoot","ja":"バブルポップバースト：クラシックバブルシューター","ko":"버블팝 버스트 : 클래식 버블 슈터"}},"decodit":{"a":{},"i":{"en":"DECODiT - Decrypt Crossword","pt":"DECODiT - Decrypt Crossword","es":"DECODiT - Decrypt Crossword","de":"DECODiT - Decrypt Crossword","fr":"DECODiT - Decrypt Crossword","it":"DECODiT - Decrypt Crossword","ru":"DECODiT - Decrypt Crossword","id":"DECODiT - Decrypt Crossword","tr":"DECODiT - Decrypt Crossword","ja":"DECODiT - Decrypt Crossword","ko":"DECODiT - Decrypt Crossword"}},"mahjong":{"a":{"en":"Mahjong Solitaire Classic","es":"Mahjong Solitaire Classic","de":"Mahjong Solitaire Classic","fr":"Mahjong Solitaire Classique","ru":"Пасьянс Маджонг Классический","ja":"麻雀クラシック：上海マッチング","ko":"마작 클래식 : 상하이 짝맞추기"},"i":{}},"onet":{"a":{"en":"Onet Connect - Pair Matching","pt":"Onet Connect - Pair Matching","de":"Onet Connect : Paare Matching","fr":"Onet Connect - Paire Matching","ru":"Плитка Connect - Pair Matching","ja":"タイルコネクト：ブロークペアパズル","ko":"타일 커넥트 : 짝맞추기 게임(Tile Connect)"},"i":{}}};
  var lang = (navigator.language || 'en').slice(0, 2).toLowerCase();
  function nm(k, store, def) { var d = TITLES[k] && TITLES[k][store] || {}; return d[lang] || d.en || def; }

  var q = new URLSearchParams(location.search);
  var ua = navigator.userAgent;
  var os = q.get('banner') || (/Android/i.test(ua) ? 'android'
    : (/iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) ? 'ios' : 'desktop');
  var phone = os === 'android' || os === 'ios'; // 배너는 모바일 웹에서만(11-29 용우 "모바일 웹에서 플레이할 때"). 캔버스 맞추기(fit)는 어디서나 — canvasResizePolicy 0 이라 안 하면 캔버스가 안 커짐

  var L = {
    en: ['Play in the app — free', 'GET', 'More games'], pt: ['Jogue no app — grátis', 'BAIXAR', 'Mais jogos'],
    es: ['Juega en la app — gratis', 'OBTENER', 'Más juegos'], de: ['In der App spielen – gratis', 'LADEN', 'Mehr Spiele'],
    fr: ["Jouez dans l'appli — gratuit", 'OBTENIR', 'Plus de jeux'], it: ["Gioca nell'app — gratis", 'OTTIENI', 'Altri giochi'],
    ru: ['Играйте в приложении — бесплатно', 'СКАЧАТЬ', 'Другие игры'], id: ['Main di aplikasi — gratis', 'UNDUH', 'Game lainnya'],
    tr: ['Uygulamada oyna — ücretsiz', 'AL', 'Diğer oyunlar'], ja: ['アプリで遊ぶ（無料）', '入手', 'ほかのゲーム'],
    zh: ['在应用中玩（免费）', '获取', '更多游戏'], ko: ['앱에서 하기 (무료)', '받기', '다른 게임']
  };
  var t = L[lang] || L.en;
  function playLink(pkg) {
    var gp = PLAY + pkg + REF;
    // 안드로이드: Play 앱으로 바로(설치돼 있으면 Play 화면에 '열기'), Play 앱이 없으면 웹
    return 'intent://details?id=' + pkg + REF + '#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=' + encodeURIComponent(gp) + ';end';
  }

  // 카드: [아이콘 src, 제목, 부제, 버튼, 링크, 이벤트 키]
  var cards = [];
  if (phone) {
  var pfName = (lang === 'ko' && D.nameKo) || D.name || SELF;
  if (os === 'android' && PF_PLAY) cards.push([BASE + 'promo/' + SELF + '.jpg', pfName, t[0] + ' · Google Play', t[1], playLink(PF_PLAY), SELF]);
  if (os === 'ios' && PF_IOS) cards.push([BASE + 'promo/' + SELF + '.jpg', pfName, t[0] + ' · App Store', t[1], APPSTORE + PF_IOS, SELF]);
  var list = GAMES.filter(function (g) { return g[0] !== SELF; });
  for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = list[i]; list[i] = list[j]; list[j] = tmp; }
  list.forEach(function (g) {
    if (os === 'ios' && g[3]) cards.push([BASE + 'promo/' + g[0] + '.jpg', nm(g[0], 'i', g[1]), (g[4] ? '★ ' + g[4].toFixed(1) : t[2]) + ' · App Store', t[1], APPSTORE + g[3], g[0]]);
    else if (os === 'android' && g[2]) cards.push([BASE + 'promo/' + g[0] + '.jpg', nm(g[0], 'a', g[1]), t[2] + ' · Google Play', t[1], playLink(g[2]), g[0]]);
  });
  }

  function ev(name, game) { try { if (window.gtag) gtag('event', name, { plat: os, game: game }); } catch (e) {} }

  var canvas = document.getElementById('canvas');
  var bar = null;
  // 캔버스를 배너만큼 줄인다(GODOT_CONFIG canvasResizePolicy 0 — 엔진은 canvas.width/height 를 따라감)
  function fit() {
    var on = !!bar && !(window.innerWidth > window.innerHeight); // 가로 모드에선 숨김(세로로 돌리면 다시)
    if (bar) bar.style.display = on ? 'flex' : 'none';
    var h = on ? H : 0;
    var r = window.devicePixelRatio || 1;
    var w = window.innerWidth, ch = Math.max(1, window.innerHeight - h);
    document.body.style.paddingTop = h + 'px';
    if (canvas.style.width !== w + 'px' || canvas.style.height !== ch + 'px' || canvas.width !== Math.round(w * r)) {
      canvas.style.width = w + 'px'; canvas.style.height = ch + 'px';
      canvas.width = Math.round(w * r); canvas.height = Math.round(ch * r);
    }
  }

  if (cards.length) {
  var st = document.createElement('style');
  st.textContent =
    '#hlg-bar{position:fixed;left:0;right:0;top:0;height:' + H + 'px;z-index:10000;display:flex;align-items:center;gap:10px;' +
    'padding:0 10px;box-sizing:border-box;background:#1d4f5c;border-bottom:1px solid rgba(0,0,0,.35);font:600 14px/1.2 system-ui,sans-serif;color:#fff;text-align:left}' +
    '#hlg-bar .c{flex:1;min-width:0;display:flex;align-items:center;gap:10px;transition:opacity .35s}' +
    '#hlg-bar img{width:40px;height:40px;border-radius:9px;flex:none}' +
    '#hlg-bar .tx{flex:1;min-width:0}#hlg-bar b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#hlg-bar span{display:block;color:#cfe3e6;font-weight:400;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#hlg-bar a{flex:none;background:#f0705a;color:#fff;text-decoration:none;font-weight:800;font-size:13px;padding:8px 14px;border-radius:999px}';
  document.head.appendChild(st);
  bar = document.createElement('div');
  bar.id = 'hlg-bar';
  bar.innerHTML = '<div class="c"><img alt=""><div class="tx"><b></b><span></span></div><a></a></div>';
  var c = bar.querySelector('.c'), img = bar.querySelector('img'), a = bar.querySelector('a');
  var idx = 0;
  function show(k) {
    var d = cards[k];
    img.src = d[0]; bar.querySelector('b').textContent = d[1]; bar.querySelector('span').textContent = d[2];
    a.textContent = d[3]; a.href = d[4]; a.dataset.game = d[5];
    if (/^https:/.test(d[4])) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); }
  }
  function roll() {
    c.style.opacity = 0;
    setTimeout(function () {
      idx = (idx + 1) % cards.length; show(idx); c.style.opacity = 1;
      new Image().src = cards[(idx + 1) % cards.length][0]; // 다음 아이콘 미리 받기
    }, 350);
  }
  show(0);
  if (cards.length > 1) setInterval(function () { if (!document.hidden) roll(); }, ROLL_MS);
  a.addEventListener('click', function () { ev('app_banner_click', a.dataset.game); });
  // 터치가 캔버스로 새지 않게
  ['touchstart', 'touchend', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(function (n) { bar.addEventListener(n, function (e) { e.stopPropagation(); }); });
  document.body.appendChild(bar);
  ev('app_banner_show', cards[0][5]);
  }
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 300); });
  setInterval(fit, 500); // iOS 툴바 접힘 등 resize 없이 바뀌는 높이
})();
