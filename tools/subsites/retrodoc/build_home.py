#!/usr/bin/env python3
"""RetroDoc 커밍순 홈페이지 만들기 → build/ (시험 주소용은 --test: 검색 막음).
글: aso 스토어 글(marketing/aso/assets/retrodoc_listing, 용우 확정)·게임 손님 대사(game/data/story.json + locale/*.po).
그림: repairpuzzle-retrodoc 의 게임 그림. 사장님 그림은 DOC 한 줄만 바꾼다."""
import html, json, re, shutil, subprocess, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

HERE = Path(__file__).resolve().parent; OUT = HERE / 'build'; A = OUT / 'assets'
P = Path.home() / 'Projects'; RD = P / 'repairpuzzle-retrodoc'; CAST = RD / 'game/cast'; DEV = RD / 'build/store_src/devices'
TXT = P / 'marketing/aso/assets/retrodoc_listing'
DOC = HERE / 'src/doc.png'   # 팔짱 낀 사장님(용우 d1468 확정) = creative raw/doc_crossed/smile 첫 장. 영상 src/doc.webm·mp4 와 같은 자리
CAP8 = json.loads((TXT / 'langs8.json').read_text())
TEST = '--test' in sys.argv
LANGS = {'en': 'English', 'ko': '한국어', 'ja': '日本語', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文', 'es': 'Español', 'pt': 'Português', 'de': 'Deutsch', 'fr': 'Français', 'ru': 'Русский'}
SOON = {'en': 'Coming soon', 'ko': '곧 출시', 'ja': '近日公開', 'zh-Hans': '即将推出', 'zh-Hant': '即將推出', 'es': 'Próximamente', 'pt': 'Em breve', 'de': 'Bald erhältlich', 'fr': 'Bientôt disponible', 'ru': 'Скоро'}
# 제목 카드 두 줄(용우 12-25 "시대는 지금, 할아버지는 미래": 가게·손님은 지금, 닥만 2077년에서 옴). 스토어 긴 설명 첫 줄과 따로 둔다.
CARD = {'en': ('A repairman from 2077', 'Today, in a downtown back alley'), 'ko': ('2077년에서 온 수리공', '지금, 도시 뒷골목'),
        'ja': ('2077年から来た修理屋', 'いま、街の裏路地'), 'zh-Hans': ('来自2077年的修理师傅', '现在，城市后巷'), 'zh-Hant': ('來自2077年的修理師傅', '現在，城市後巷'),
        'es': ('Un reparador llegado de 2077', 'Hoy, en un callejón del centro'), 'pt': ('Um reparador vindo de 2077', 'Hoje, em um beco do centro'),
        'de': ('Ein Reparateur aus dem Jahr 2077', 'Heute, in einer Seitengasse der Innenstadt'), 'fr': ('Un réparateur venu de 2077', 'Aujourd’hui, dans une ruelle du centre-ville'),
        'ru': ('Мастер из 2077 года', 'Наши дни, переулок в центре города')}
GUESTS = ['Grandma left me this. The label says ‘Summer 1989.’', 'I used to put this on my shoulder and the whole block followed.',
          'I fed this little one every day in grade school. I found it in a drawer.', 'My first cell phone. It rode on my belt when I drove the bus.']


def po(lang):
    s = (RD / f'game/locale/{lang}.po').read_text(); d = {}
    for m in re.finditer(r'^msgid ((?:"(?:[^"\\]|\\.)*"\n?)+)msgstr ((?:"(?:[^"\\]|\\.)*"\n?)+)', s, re.M):
        a, b = (''.join(json.loads(x) for x in re.findall(r'"(?:[^"\\]|\\.)*"', g)) for g in m.groups()); d[a] = b
    return d


def korean():
    s = (RD / 'game/tools/story_script.py').read_text().split('\n'); d = {}
    for a, b in zip(s, s[1:]):
        if a.count('|') == 5 and b.count('|') == 2: d[b.split('|')[0]] = a.split('|')[3]
    return d


def texts(lang):
    s = (TXT / f'{lang}.txt').read_text()
    name = re.search(r'\[이름[^\]]*\]\n(.+)', s)[1]; lead = re.search(r'짧은 설명\]\n(.+)', s)[1]
    b = re.search(r'긴 설명[^\]]*\]\n(.*?)(?=\n\[|\Z)', s, re.S)[1].strip().split('\n\n')
    who, place = CARD[lang]
    # '열고, 닦고, 고치고'는 첫 줄만 둔다(용우 d1472 '그냥 둬')
    fix = b[6].split('\n'); story = b[7].split('\n')
    g = GUESTS if lang == 'en' else [(korean() if lang == 'ko' else po(lang))[x] for x in GUESTS]
    if lang == 'fr': g = [x.replace("'", '’') for x in g]
    cap = lambda t: t.capitalize() if t.isupper() else t
    caps = CAP8[lang]['cap'][6] if lang in CAP8 else None   # 독일어 명사 대문자가 살도록 aso 그림 제목을 씀
    return dict(lang=LANGS[lang], name=name, lead=lead, who=who, place=place, say=[x.replace('\n', '' if lang[:2] in ('ja', 'zh') else ' ') for x in (b[1], b[2])],
                last=b[3], hstory=''.join(caps) if caps and lang[:2] in ('ja', 'zh') else ' '.join(caps) if caps else cap(story[0]), hfix=cap(fix[0]), fix=[fix[1].lstrip('• ')], guests=g, soon=SOON[lang])


def save(src, name, w=None, h=None, q=84):
    i = Image.open(src); i = i.convert('RGBA' if i.mode in ('RGBA', 'LA', 'P') else 'RGB')
    if w or h: k = w / i.width if w else h / i.height; i = i.resize((round(i.width * k), round(i.height * k)), Image.LANCZOS)
    i.convert('RGB').save(A / name, quality=q, progressive=True) if name.endswith('.jpg') else i.save(A / name, quality=q, method=6)


if OUT.exists(): shutil.rmtree(OUT)
A.mkdir(parents=True)
T = {l: texts(l) for l in LANGS}
big = P / 'art/out/aso/title_bg_2x.png'; save(big if big.exists() else CAST / 'title_bg.png', 'shop.jpg', w=1536, q=82)
bg = Image.open(big if big.exists() else CAST / 'title_bg.png').convert('RGB'); k = bg.width / 1024
c = bg.crop([round(v * k) for v in (700, 300, 1024, 590)]).resize((820, 734), Image.LANCZOS); s = Image.new('RGB', (1640, 734)); s.paste(c, (0, 0)); s.paste(ImageOps.mirror(c), (820, 0)); s.save(A / 'city.jpg', quality=78)
d = Image.open(DOC).convert('RGBA'); m = d.split()[3].point(lambda v: 255 if v > 24 else 0)   # 몸에서 떨어진 점·잔티 지우기
ImageDraw.floodfill(m, (d.width // 2, d.height // 2), 128); m = m.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3))
d.putalpha(ImageChops.multiply(d.split()[3], m)); print('사장님', d.getbbox()); d.save(A / 'doc.webp', quality=86, method=6)
for v in ('doc.webm', 'doc.mp4'): shutil.copy(HERE / 'src' / v, A / v)
for n in ('neon_wrench_off', 'neon_tape_off'): save(CAST / f'{n}.webp', f'{n}.webp')
for l in LANGS: save(CAST / ('retrodoc.webp' if l == 'en' else f'retrodoc_{l}.webp'), f'logo_{l}.webp', q=90)
for n in ('diane', 'ray', 'jessica', 'frank'): save(CAST / f'{n}.webp', f'{n}.webp', w=620)
for n, f in (('cassette', 'cassette_clean'), ('boombox', 'boombox_clean'), ('digipet', 'digipet_on'), ('flipphone', 'flipphone_on')): save(DEV / f'{f}.png', f'{n}.webp', h=400)
save(DEV / 'cassette_clean.png', 'clean.webp', w=1100); save(DEV / 'cassette_dirty.png', 'dirty.webp', w=1100)
shutil.copy(HERE.parents[2] / 'assets/banner/promo/retrodoc.jpg', A / 'icon.jpg'); shutil.copy(HERE / 'src/og.jpg', A / 'og.jpg')
for b in ('googleplay.png', 'appstore.svg'): shutil.copy(HERE.parent / 'badges' / b, A / b)
use = ''.join(sorted(set(json.dumps([T['en'], T['ko']], ensure_ascii=False) + '0123456789→·' + ''.join(LANGS.values()))))
subprocess.run(['uvx', '--with', 'brotli', '--from', 'fonttools', 'pyftsubset', str(RD / 'fonts_src/DoHyeon-Regular.ttf'), f'--text={use}', '--flavor=woff2', f'--output-file={A}/dohyeon.woff2'], check=True)

U = 'https://retrodoc.humblelogicgames.com/'; e = html.escape; t, d = 'RetroDoc: Repair Game', T['en']['lead']
head = '<meta name="robots" content="noindex,nofollow">' if TEST else f'''<link rel="canonical" href="{U}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Humble Logic Games">
<meta property="og:url" content="{U}">
<meta property="og:title" content="RetroDoc: Repair Game">
<meta property="og:description" content="{e(d)}">
<meta property="og:image" content="{U}assets/og.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">'''
page = (HERE / 'src/page.html').read_text()
for a, b in (('TITLE', e(t)), ('DESC', e(d)), ('HEAD', head), ('DATA', json.dumps(T, ensure_ascii=False).replace('</', '<\\/'))): page = page.replace(f'@@{a}@@', b)
(OUT / 'index.html').write_text(page)
print('build/', round(sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file()) / 1e6, 2), 'MB', 'TEST' if TEST else '')
