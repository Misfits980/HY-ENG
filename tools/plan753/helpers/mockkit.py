"""big753 시안 도구 — 진짜 게임(저장소 파일 · 가짜 서버)을 켜서 지금 화면을 찍고, 그 위에 새 화면을 얹어 찍고, 나란히 붙인다.

쓰는 법 (시안 담당):
    import sys; sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
    from mockkit import *
    async with game(390, 844) as pg:            # 게임 켜기(harness.boot) · 바깥 연결 막힘
        await pg.evaluate("()=>Admin.open()")    # 지금 화면으로 가기
        await snap(pg, CUR + 'p1/admin_now_390.png')
        await inject(pg, html, css)              # 새 화면 얹기(맨 위 고정 겹 · 또는 into='#adBody' 등 안에 넣기)
        await snap(pg, MOCK + 'p1/admin_new_390.png')
    pair(CUR+'p1/admin_now_390.png', MOCK+'p1/admin_new_390.png', MOCK+'p1/P1-1_390.png', title='P1-1 지금 접속')

- 게임에 아직 없는 화면(새 놀이 등)은 `page_html(w, h, html_file)` 로 연다: html_file 은 MOCK 안에 두고, 그림은
  상대 주소 `../../assets/...`(= 게임 주소 기준) 대신 `ASSET('chars/char-cheer.webp')` 처럼 게임 주소로 쓴다.
- 저장소 파일은 절대 고치지 않는다. 결과 PNG 는 B/mock/<묶음>/ · 지금 화면은 B/cur/<묶음>/.
"""
import asyncio, os, sys, contextlib
HERE = os.path.dirname(os.path.abspath(__file__))
B = HERE + '/'
CUR = B + 'cur/'
MOCK = B + 'mock/'
sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
from harness import route as _hroute, ORIGIN, boot as _boot, real_errs  # noqa: E402
from playwright.async_api import async_playwright  # noqa: E402

DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
FONT_R = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'

def ASSET(p):
    """게임 그림 주소(route 가 저장소 파일로 돌려줌)"""
    return ORIGIN + 'assets/' + p.lstrip('/')

async def _route(r):
    url = r.request.url
    if url.startswith(ORIGIN + '__mock/'):          # 시안 HTML(작업 폴더) — 게임 주소 아래로 열어 그림·글꼴을 그대로 씀
        p = url[len(ORIGIN + '__mock/'):].split('?')[0]
        f = os.path.join(MOCK, p)
        if os.path.isfile(f):
            ct = 'text/html' if f.endswith('.html') else ('text/css' if f.endswith('.css') else None)
            return await r.fulfill(path=f, content_type=ct) if ct else await r.fulfill(path=f)
        return await r.fulfill(status=404, body='nf')
    return await _hroute(r)

@contextlib.asynccontextmanager
async def browser(dsf=1.5):
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        try:
            yield br, dsf
        finally:
            await br.close()

@contextlib.asynccontextmanager
async def game(w, h, dsf=1.5, touch=None, boot=True, before=None, path='index.html', errs=None):
    """게임을 w×h 로 켠다(harness.boot). before = 켜기 전에 넣을 JS(localStorage 준비 등 · add_init_script)."""
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        try:
            ctx = await br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf,
                                       has_touch=(w < 1000) if touch is None else touch, service_workers='block',
                                       locale='ko-KR', timezone_id='Asia/Seoul')
            if before:
                await ctx.add_init_script(before)
            pg = await ctx.new_page()
            if errs is not None:
                pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('**/*', _route)
            if boot and path == 'index.html':
                await _boot(pg)
                await pg.wait_for_timeout(800)
            else:
                await pg.goto(ORIGIN + path)
                await pg.wait_for_timeout(1500)
            yield pg
        finally:
            await br.close()

@contextlib.asynccontextmanager
async def page_html(w, h, rel, dsf=1.5, touch=None):
    """MOCK/rel 의 시안 HTML 을 게임 주소 아래(ORIGIN/__mock/rel)로 연다 — 게임 그림·글꼴이 그대로 됨"""
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        try:
            ctx = await br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf,
                                       has_touch=(w < 1000) if touch is None else touch, service_workers='block')
            pg = await ctx.new_page()
            await pg.route('**/*', _route)
            await pg.goto(ORIGIN + '__mock/' + rel)
            await pg.wait_for_timeout(700)
            yield pg
        finally:
            await br.close()

INJ = """([html, css, into, pos, mark])=>{
  document.querySelectorAll('[data-mock753="'+mark+'"]').forEach(e=>e.remove());
  if(css){ const s=document.createElement('style'); s.setAttribute('data-mock753', mark); s.textContent=css; document.head.appendChild(s); }
  const d=document.createElement('div'); d.setAttribute('data-mock753', mark); d.innerHTML=html;
  if(into){ const t=document.querySelector(into); if(!t) return 'no target '+into; t.insertAdjacentElement(pos||'afterbegin', d); }
  else { d.style.cssText='position:fixed;inset:0;z-index:2147483000;overflow:auto;'; document.body.appendChild(d); }
  return 'ok'; }"""

async def inject(pg, html, css='', into=None, pos='afterbegin', mark='m'):
    """새 화면 얹기. into 가 없으면 화면 전체를 덮는 겹(position:fixed). into 가 있으면 그 요소 안/옆에 넣음.
    pos = 'beforebegin' | 'afterbegin' | 'beforeend' | 'afterend'"""
    r = await pg.evaluate(INJ, [html, css, into, pos, mark])
    await pg.wait_for_timeout(250)
    return r

async def snap(pg, path, full=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    await pg.screenshot(path=path, full_page=full)
    return path

def pair(cur, new, out, title='', labels=('지금', '바꾼 뒤 (시안)'), note=''):
    """지금 | 바꾼 뒤 를 나란히. cur 가 None 이면 바꾼 뒤만(새 화면)."""
    from PIL import Image, ImageDraw, ImageFont
    ims = [Image.open(p).convert('RGB') for p in ([cur] if cur else []) + [new]]
    labs = list(labels) if cur else [labels[1] if len(labels) > 1 else '시안']
    H = max(i.height for i in ims)
    pad, top = 28, 120 if title else 76
    W = sum(i.width for i in ims) + pad * (len(ims) + 1)
    bot = 56 if note else 0
    can = Image.new('RGB', (W, H + top + pad + bot), (246, 244, 238))
    d = ImageDraw.Draw(can)
    f1 = ImageFont.truetype(FONT, 40); f2 = ImageFont.truetype(FONT, 30); f3 = ImageFont.truetype(FONT_R, 26)
    if title:
        d.text((pad, 18), title, font=f1, fill=(30, 30, 40))
    x = pad
    for im, lb in zip(ims, labs):
        d.text((x, top - 46), lb, font=f2, fill=(90, 80, 60) if lb == labs[0] and cur else (20, 110, 60))
        can.paste(im, (x, top))
        d.rectangle([x - 1, top - 1, x + im.width, top + im.height], outline=(200, 195, 185), width=2)
        x += im.width + pad
    if note:
        d.text((pad, top + H + 14), note, font=f3, fill=(70, 70, 80))
    os.makedirs(os.path.dirname(out), exist_ok=True)
    can.save(out, optimize=True)
    return out

def row(paths, out, title='', labels=None, note=''):
    """여러 장을 한 줄로(같은 화면의 휴대폰·패드·PC 등)"""
    from PIL import Image, ImageDraw, ImageFont
    ims = [Image.open(p).convert('RGB') for p in paths]
    labels = labels or [''] * len(ims)
    H = max(i.height for i in ims); pad = 28; top = 120 if title else 76; bot = 56 if note else 0
    W = sum(i.width for i in ims) + pad * (len(ims) + 1)
    can = Image.new('RGB', (W, H + top + pad + bot), (246, 244, 238)); d = ImageDraw.Draw(can)
    f1 = ImageFont.truetype(FONT, 40); f2 = ImageFont.truetype(FONT, 30); f3 = ImageFont.truetype(FONT_R, 26)
    if title: d.text((pad, 18), title, font=f1, fill=(30, 30, 40))
    x = pad
    for im, lb in zip(ims, labels):
        d.text((x, top - 46), lb, font=f2, fill=(20, 110, 60)); can.paste(im, (x, top))
        d.rectangle([x - 1, top - 1, x + im.width, top + im.height], outline=(200, 195, 185), width=2); x += im.width + pad
    if note: d.text((pad, top + H + 14), note, font=f3, fill=(70, 70, 80))
    os.makedirs(os.path.dirname(out), exist_ok=True); can.save(out, optimize=True); return out

def shrink(path, max_w=2600):
    """너무 큰 PNG 는 줄임(보내기 · 읽기 쉽게)"""
    from PIL import Image
    im = Image.open(path)
    if im.width > max_w:
        im = im.resize((max_w, int(im.height * max_w / im.width)), Image.LANCZOS); im.save(path, optimize=True)
    return path

# ───────────── (추가) 진짜 3D My Town · 여러 크기 한 장으로 ─────────────
SW3D = ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]

def town_prep(code='TOTO7', nick='토토', extra=None):
    """My Town localStorage 준비 JS (튜토리얼 끝 · 새 섬 · 타워 밤 닫힘 피하기). extra = {키: 값(JSON 으로 넣음)}"""
    import json as _j
    ex = ''.join("localStorage.setItem(%s, %s);" % (_j.dumps(k), _j.dumps(v if isinstance(v, str) else _j.dumps(v)))
                 for k, v in (extra or {}).items())
    return ("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));"
            " localStorage.setItem('hyeng_proto_code', JSON.stringify(%s)); localStorage.setItem('hyeng_nick', %s);"
            " localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1');"
            " localStorage.setItem('hyeng_proto_twnight', JSON.stringify(Date.now()+864e5)); %s }") % (_j.dumps(code), _j.dumps(nick), ex)

@contextlib.asynccontextmanager
async def town(w, h, dsf=1.5, touch=None, code='TOTO7', nick='토토', extra=None, query='isle=1', before=None, errs=None, island=True):
    """진짜 3D(swiftshader) My Town 을 켜서 섬에 선 채로 넘겨 줌(약 20~40초). 무거우니 한 번에 하나만.
    extra = localStorage 더 넣을 것 · before = 켜기 전 JS(add_init_script) · island=False 면 섬 들어가기를 안 기다림"""
    os.environ["HY_REAL3D"] = "1"
    sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
    from fakefb import fake as _fake
    async def _r(r):
        if r.request.url.startswith(ORIGIN + '__mock/'):
            return await _route(r)
        return await _fake(r)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD, args=SW3D)
        try:
            ctx = await br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf,
                                       has_touch=(w < 1000) if touch is None else touch, is_mobile=w < 700,
                                       service_workers='block', locale='ko-KR', timezone_id='Asia/Seoul')
            if before:
                await ctx.add_init_script(before)
            pg = await ctx.new_page(); pg.set_default_timeout(180000)
            if errs is not None:
                pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.route('**/*', _r)
            await pg.goto(ORIGIN + 'proto/house.html?' + query); await pg.wait_for_timeout(300)
            await pg.evaluate(town_prep(code, nick, extra)); await pg.reload(wait_until='load')
            for _ in range(400):
                if await pg.evaluate("()=>!!(window.HOUSE && window.ISLE && window.MG && window.renderer && renderer.info.render.frame>2)"):
                    break
                await pg.wait_for_timeout(250)
            if island:
                await pg.evaluate("()=>{ try{ if(HOUSE.place()!=='isle') ISLE.enter(); }catch(e){} }")
                for _ in range(200):
                    if await pg.evaluate("()=>{ try{ return HOUSE.place()==='isle' && !HOUSE.trip().busy; }catch(e){ return false; } }"):
                        break
                    await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(2000)
            yield pg
        finally:
            await br.close()

def sheet(rows, out, title='', note='', max_w=2400):
    """한 시안 = 한 장. rows = [(줄 이름, [(칸 이름, png), ...]), ...] — 보통 줄마다 크기 하나(휴대폰·패드·PC), 칸 = 지금 | 시안.
    줄마다 폭을 max_w 아래로 줄여 위아래로 쌓음. out = MOCK+'final/<id>.png' 로."""
    from PIL import Image, ImageDraw, ImageFont
    f1 = ImageFont.truetype(FONT, 44); f2 = ImageFont.truetype(FONT, 30); f3 = ImageFont.truetype(FONT_R, 28)
    pad = 26; strips = []
    for rlab, cells in rows:
        ims = [Image.open(p).convert('RGB') for _, p in cells]
        H = max(i.height for i in ims); W = sum(i.width for i in ims) + pad * (len(ims) + 1)
        top = 96
        can = Image.new('RGB', (W, H + top + pad), (246, 244, 238)); d = ImageDraw.Draw(can)
        d.text((pad, 8), rlab, font=f2, fill=(60, 60, 80))
        x = pad
        for (clab, _), im in zip(cells, ims):
            new = not clab.startswith('지금')
            d.text((x, 50), clab, font=f2, fill=(20, 110, 60) if new else (110, 90, 50))
            can.paste(im, (x, top)); d.rectangle([x - 1, top - 1, x + im.width, top + im.height], outline=(200, 195, 185), width=2)
            x += im.width + pad
        if can.width > max_w:
            can = can.resize((max_w, int(can.height * max_w / can.width)), Image.LANCZOS)
        strips.append(can)
    W = max(s.width for s in strips); th = 90 if title else 0
    nl = []
    if note:   # 설명은 폭에 맞춰 줄바꿈
        import textwrap
        for para in note.split('\n'):
            nl += textwrap.wrap(para, width=max(20, W // 30)) or ['']
    nh = (len(nl) * 40 + 30) if nl else 0
    can = Image.new('RGB', (W, th + sum(s.height for s in strips) + nh), (246, 244, 238)); d = ImageDraw.Draw(can)
    if title:
        d.text((pad, 18), title, font=f1, fill=(30, 30, 40))
    y = th
    for s in strips:
        can.paste(s, (0, y)); y += s.height
    for i, ln in enumerate(nl):
        d.text((pad, y + 12 + i * 40), ln, font=f3, fill=(70, 70, 80))
    os.makedirs(os.path.dirname(out), exist_ok=True); can.save(out, optimize=True)
    return out
