// HLG 공용 모바일 웹 롤링 배너 — humblelogicgames.com/assets/banner/appbanner.js (12-03 용우: "게임 레포에 게임별로 배너가 들어가는 건 별로" → 공용으로)
// 원본은 paperjigsaw web/appbanner.js(도미노 배너와 같은 방식). 고도 웹(index.html 의 #canvas)에 끼워 씀. 휴대폰(안드로이드·iOS)에서만, 가로 모드에선 숨김.
// 쓰는 법: <script src="https://humblelogicgames.com/assets/banner/appbanner.js" data-self="pinefold" data-name="Pinefold" data-name-ko="파인폴드"
//            data-play="<그 게임 Android 패키지>" data-ios="<App Store id>" data-ref="pinefold_web"></script>
//   data-pos="bottom" 이면 띠를 화면 아래에 둔다(기본 위). RetroDoc 웹: 게임 안 광고 배너 자리가 아래라서(12-18 용우, repairpuzzle 전달).
//   data-self 게임의 앱 카드를 맨 앞에(그 스토어 칸이 있을 때만), games.json 에서 자기 자신은 뺌. 그 밖에는 HLG 다른 게임을 30초마다 롤링.
//   아이콘 = 이 스크립트 옆 promo/<키>.jpg(96x96). 새 게임·이름·스토어 변경은 games.json 한 줄 + promo 그림 하나(README.md).
// 강제(데스크톱 확인용): ?banner=android | ?banner=ios | ?banner=mac
// Mac(12-04 용우 d946): Apple 칩 Mac 이면 자기 게임 App Store 카드만(iPad 앱을 Mac 에서 받음 — Intel Mac 은 못 받음). 칩은 WebGL 그래픽 이름(Apple M…)으로 가림.
//   Safari 처럼 이름을 숨기면 안 띄움. 다른 게임 카드는 Mac 에서 되는지 모르므로 넣지 않음. 가로 화면에서도 보임.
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
  var POS = D.pos === 'bottom' ? 'bottom' : 'top';
  var REF = '&referrer=utm_source%3D' + encodeURIComponent(D.ref || (SELF + '_web')) + '%26utm_medium%3Dbanner';
  var lang = (navigator.language || 'en').slice(0, 2).toLowerCase();
  // 게임 목록(이름·아이콘·스토어 주소) = 공용 games.json 한 곳(12-03 용우 d852). 못 불러오면 자기 게임 카드만 나온다
  function loadGames(cb) {
    fetch(BASE + 'games.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
      cb(d.games.filter(function (g) {
        return g && /^[a-z0-9]+$/.test(g.key) && typeof g.name === 'string' && /^[\w.]*$/.test(g.play || '') && /^\d*$/.test(g.ios || '');
      }));
    }).catch(function () {});
  }
  function appleChip() {
    try {
      var gl = document.createElement('canvas').getContext('webgl');
      var ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
      return !!ext && /Apple M\d/.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || '');
    } catch (e) { return false; }
  }
  function nm(g, store) { var d = g.titles && g.titles[store] || {}; return d[lang] || d.en || g.name; }

  var q = new URLSearchParams(location.search);
  var ua = navigator.userAgent;
  var os = q.get('banner') || (/Android/i.test(ua) ? 'android'
    : (/iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) ? 'ios' : 'desktop');
  if (os === 'desktop' && /Mac/.test(navigator.platform) && !(navigator.maxTouchPoints > 1) && appleChip()) os = 'mac';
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
  if (os === 'android' && PF_PLAY) cards.push([BASE + 'promo/' + SELF + '.jpg', pfName, t[0] + ' · Google Play', t[1], playLink(PF_PLAY), SELF, true]);
  if (os === 'ios' && PF_IOS) cards.push([BASE + 'promo/' + SELF + '.jpg', pfName, t[0] + ' · App Store', t[1], APPSTORE + PF_IOS, SELF, true]);
  }
  if (os === 'mac' && PF_IOS) cards.push([BASE + 'promo/' + SELF + '.jpg', (lang === 'ko' && D.nameKo) || D.name || SELF, t[0] + ' · Mac App Store', t[1], APPSTORE + PF_IOS, SELF, true]);
  function addGames(games) {
    var list = games.filter(function (g) { return g.key !== SELF; });
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = list[i]; list[i] = list[j]; list[j] = tmp; }
    list.forEach(function (g) {
      var ic = BASE + 'promo/' + g.key + '.jpg';
      if (os === 'ios' && g.ios) cards.push([ic, nm(g, 'i'), (g.rating ? '★ ' + (+g.rating).toFixed(1) : t[2]) + ' · App Store', t[1], APPSTORE + g.ios, g.key]);
      else if (os === 'android' && g.play) cards.push([ic, nm(g, 'a'), t[2] + ' · Google Play', t[1], playLink(g.play), g.key]);
    });
  }

  function ev(name, game) { try { if (window.gtag) gtag('event', name, { plat: os, game: game }); } catch (e) {} }

  var canvas = document.getElementById('canvas');
  var bar = null;
  // 캔버스를 배너만큼 줄인다(GODOT_CONFIG canvasResizePolicy 0 — 엔진은 canvas.width/height 를 따라감)
  function fit() {
    var on = !!bar && (os === 'mac' || !(window.innerWidth > window.innerHeight)); // 휴대폰은 가로 모드에선 숨김(세로로 돌리면 다시), Mac 은 늘 보임
    if (bar) bar.style.display = on ? 'flex' : 'none';
    var h = on ? H : 0;
    var r = window.devicePixelRatio || 1;
    var w = window.innerWidth, ch = Math.max(1, window.innerHeight - h);
    document.body.style[POS === 'top' ? 'paddingTop' : 'paddingBottom'] = h + 'px';
    if (canvas.style.width !== w + 'px' || canvas.style.height !== ch + 'px' || canvas.width !== Math.round(w * r)) {
      canvas.style.width = w + 'px'; canvas.style.height = ch + 'px';
      canvas.width = Math.round(w * r); canvas.height = Math.round(ch * r);
    }
  }

  // 자기 카드가 없으면(예: 그 스토어에 아직 없음) 아이콘이 있는 첫 카드로 띠를 연다
  function dropBad() {
    if (bar || !cards.length) return;
    var im = new Image();
    im.onload = function () { mount(); fit(); };
    im.onerror = function () { cards.shift(); dropBad(); };
    im.src = cards[0][0];
  }
  function mount() {
  if (bar || !cards.length) return;
  var st = document.createElement('style');
  st.textContent =
    '#hlg-bar{position:fixed;left:0;right:0;' + POS + ':0;height:' + H + 'px;z-index:10000;display:flex;align-items:center;gap:10px;' +
    'padding:0 10px;box-sizing:border-box;background:#1d4f5c;border-' + (POS === 'top' ? 'bottom' : 'top') + ':1px solid rgba(0,0,0,.35);font:600 14px/1.2 system-ui,sans-serif;color:#fff;text-align:left}' +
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
      img.style.visibility = ''; img.src = d[0]; bar.querySelector('b').textContent = d[1]; bar.querySelector('span').textContent = d[2];
      a.textContent = d[3]; a.href = d[4]; a.dataset.game = d[5];
      if (/^https:/.test(d[4])) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); }
    }
    // 다음 카드는 아이콘을 받은 뒤에만 넘긴다. 아이콘이 없으면 그 카드를 빼고 다음 것
    function roll() {
      if (cards.length < 2) return;
      var k = (idx + 1) % cards.length, d = cards[k], im = new Image();
      function go() {
        c.style.opacity = 0;
        setTimeout(function () { idx = k; show(k); c.style.opacity = 1; }, 350);
      }
      im.onload = go;
      im.onerror = function () { if (d[6]) { go(); return; } cards.splice(k, 1); if (k < idx) idx--; roll(); };
      im.src = d[0];
    }
    img.onerror = function () { img.style.visibility = 'hidden'; };
    show(0);
    setInterval(function () { if (!document.hidden) roll(); }, ROLL_MS);
  a.addEventListener('click', function () { ev('app_banner_click', a.dataset.game); });
  // 터치가 캔버스로 새지 않게
  ['touchstart', 'touchend', 'mousedown', 'mouseup', 'pointerdown', 'pointerup'].forEach(function (n) { bar.addEventListener(n, function (e) { e.stopPropagation(); }); });
  document.body.appendChild(bar);
  ev('app_banner_show', cards[0][5]);
  }
  mount();
  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { setTimeout(fit, 300); });
  setInterval(fit, 500); // iOS 툴바 접힘 등 resize 없이 바뀌는 높이
  try { if (phone) loadGames(function (g) { addGames(g); dropBad(); }); } catch (e) {} // 맨 끝 — 목록이 실패해도 캔버스 맞추기(fit)는 이미 돌고 있다
})();
