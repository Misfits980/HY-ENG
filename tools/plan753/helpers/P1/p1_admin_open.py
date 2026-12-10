"""P1 시안 담당용 — 지금 관리 화면을 가짜 명단·가짜 서버로 여는 도우미 (저장소 안 고침 · 바깥 연결 막힘)

    import sys; sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P1')
    from p1_admin_open import admin_page
    async with admin_page(390, 844, 'today') as pg:          # 휴대폰(아래 탭 5개) · 'class' · 'rec' · 'now' · 'more' · 'prize' · 'send' · 'set' · 'work'
        await pg.screenshot(path=...)
    async with admin_page(390, 844, 'rec', view='week') as pg: ...     # 📊 기록 보기: today · week · word · chat · sheet
    async with admin_page(1366, 900, 'class', kid='r3') as pg: ...     # 아이 한 명(PC·패드 = 오른쪽 서랍 · 휴대폰 = 한 장)

  - 시각 고정 2026-11-26(목) 15:00 · 아이 10명(지어낸 별명 · 🐬 3반 / 🦊 4반) · 숙제 1개 · 시트 기록 가짜(adm735 와 같음)
  - green=True(기본) → 「연결 문제」 빨간 점 대신 「연결 좋음」 (HY_FB_LOCAL 이라 빨갛게 나오는 것 · 사진용)
  - mgr=True → 👥 아이들 「🏫 반 관리」 펼침 + 겹친 줄(👤토토) · 반 없는 아이(몽실) 넣어 🧹 정리 카드가 보이게
  - room=True → ⚔️ 수업 「📡 열린 방」에 진행 중 교실 배틀 1개(방 4321 · 3반 · 들어온 아이 3)
  - offline=True → 1-7 버그 재현: 시트 서버 확인 실패(인터넷 잠깐 끊김) + 예전에 받은 반 기록 → 📊 기록 「시트 표」에 「서버를 v23/v21/v19/v20 으로」 안내 4개 · 수업·더보기에 같은 경고
  - acct=True → 「🔐 아이 계정」 카드에 가짜 계정 목록(6명 · 승인 대기 1)
"""
import os, sys, contextlib
sys.path.insert(0, "/home/user/HY-ENG/tools/tests")
sys.path.insert(0, "/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753")
from harness import boot as _boot  # noqa: E402
from mockkit import _route, DEAD   # noqa: E402  (시안 HTML __mock/ 도 같이 됨)
from playwright.async_api import async_playwright  # noqa: E402

NOW = "2026-11-26T15:00:00+09:00"
K = [("r1","토토","t1",45,[1,1,1,1,1],92,12),("r2","별사탕","t1",80,[1,0,1,1,1],84,7),("r3","콩콩","t1",3,[1,1,0,1,1],88,9),("r4","몽글","t1",None,[1,0,0,0,0],81,3),("r5","뭉치","t1",None,[0,0,0,0,0],None,0),
     ("r6","젤리","t2",120,[1,1,1,0,1],68,6),("r7","쿠키","t2",None,[1,0,1,1,1],90,8),("r8","마루","t2",6,[0,1,1,1,1],95,10),("r9","포포","t2",None,[0,1,1,1,1],86,5),("r10","방울","t2",None,[1,0,0,0,0],77,2)]
_src = open("/home/user/HY-ENG/tools/tests/adm735.py", encoding="utf-8").read()
_ns = {}; exec(_src.split("async def main():")[0].split("from playwright.async_api import async_playwright")[1], _ns)
SEED, MOCK = _ns["SEED"], _ns["MOCK"]
LOGIN = "(t)=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'testkey'); sessionStorage.setItem('hyeng_admin_tab', t); localStorage.removeItem('hyeng_admin_v2'); localStorage.removeItem('hyeng_admin_v2s'); }"
SRV = "()=>{ Notice.fetch=()=>Promise.resolve({v:33, notices:[]}); }"
MGR = "()=>Promise.all([FB.set('/hy/roster/k/x1', {n:'👤토토', t:'t1'}), FB.set('/hy/roster/k/x2', {n:'몽실'})])"
ACCT = """()=>{ const s0=Online.submit; Online.submit=(o)=>o && o.type==='acctList' ? Promise.resolve({ok:true, open:0, fb:{code:200, on:true}, list:[
  {uid:'k_a1', id:'toto', n:'토토', t:'t1', rid:'r1', st:'ok', devs:[{n:'갤럭시 탭', at:Date.now()-3600e3}], pend:[]},
  {uid:'k_a2', id:'byeolsatang', n:'별사탕', t:'t1', rid:'r2', st:'ok', devs:[{n:'아이패드', at:Date.now()-7200e3}], pend:[{pid:'p1', n:'휴대폰', at:Date.now()-300e3}]},
  {uid:'k_a3', id:'kongkong', n:'콩콩', t:'t1', rid:'r3', st:'ok', devs:[], pend:[]},
  {uid:'k_a6', id:'jelly', n:'젤리', t:'t2', rid:'r6', st:'ok', devs:[], pend:[]},
  {uid:'k_a7', id:'cookie', n:'쿠키', t:'t2', rid:'r7', st:'ok', devs:[], pend:[]},
  {uid:'k_a8', id:'maru', n:'마루', t:'t2', rid:'r8', st:'ok', devs:[], pend:[]}]}) : s0(o); }"""
ROOM = """()=>{ const now=Date.now(); return Promise.all([FB.set('/hy/roster/live/4321', {k:'battle', lbl:'🏫 G5-6 6단원 5분', cls:'t1', at:now-60000, s:'run'}),
  FB.set('/battle/4321', {st:{s:'run', t0:now-46000}, cfg:{dur:300, cls:'t1'}, p:{a1:{n:'토토',sc:1200,at:now}, a2:{n:'콩콩',sc:900,at:now}, a3:{n:'별사탕',sc:700,at:now}}})]); }"""
REP_OLD = "()=>localStorage.setItem('hyeng_admin_rep', JSON.stringify({at:Date.now()-3600e3, d:{weekly:[['아이','들어온 날']], week:[['아이','월']]}}))"
OFFLINE = "()=>{ Notice.fetch=()=>Promise.resolve(null); }"
GREEN = "()=>{ try{ FB.mode=()=>'fb'; }catch(e){} try{ Admin.redraw(); }catch(e){} }"

@contextlib.asynccontextmanager
async def admin_page(w, h, tab="today", view=None, kid=None, ph=None, green=True, mgr=False, acct=False, room=False, offline=False, dsf=1.5, errs=None):
    ph = (w <= 640) if ph is None else ph
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        try:
            ctx = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=dsf, has_touch=w < 1000, is_mobile=w < 500,
                                       service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
            await ctx.add_init_script("window.HY_FB_LOCAL=true;")
            pg = await ctx.new_page()
            if errs is not None: pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await pg.route("**/*", _route); await pg.clock.set_fixed_time(NOW)
            if ph: os.environ["HY_ADM_PH"] = "1"
            try: await _boot(pg)
            finally: os.environ.pop("HY_ADM_PH", None)
            E = pg.evaluate
            await E(SEED, K)
            if mgr: await E(MGR)
            if offline: await E(REP_OLD); green = False
            await E(LOGIN, tab); await pg.reload(); await pg.wait_for_timeout(1500)
            await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
            await E(MOCK, K); await E(OFFLINE if offline else SRV)
            if acct: await E(ACCT)
            if room: await E(ROOM); await pg.wait_for_timeout(300)
            await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1800)
            await E("(t)=>Admin._tab(t)", tab); await pg.wait_for_timeout(1400)
            if green: await E(GREEN); await pg.wait_for_timeout(400)
            if view: await E("(v)=>{ const b=document.querySelector('#adBody .a2Seg [data-v=\"'+v+'\"]'); if(b) b.click(); }", view); await pg.wait_for_timeout(500)
            if mgr: await E("()=>{ const m=document.getElementById('a2Mgr'); if(m){ m.open=true; m.scrollIntoView({block:'start'}); } }"); await pg.wait_for_timeout(500)
            if kid: await E("(k)=>{ const b=document.querySelector('#a2KList .a2KR[data-k=\"'+k+'\"], #a2Care .a2Who[data-k=\"'+k+'\"] .a2Av'); if(b) b.click(); }", kid); await pg.wait_for_timeout(600)
            yield pg
        finally:
            await br.close()
