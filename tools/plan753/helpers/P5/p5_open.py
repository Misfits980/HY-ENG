"""P5 시안 담당용 — 유치부 파닉스 화면을 지금 코드 그대로 여는 도우미 (저장소 안 고침 · 바깥 연결 막힘 · 가짜 서버)

    import sys; sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P5')
    from p5_open import kid_page, goto_q
    async with kid_page(820, 1180, set='short', view='path') as pg: ...            # 파닉스 길(World 지도) · set = abc|short|long|digr|vowel2|sight
    async with kid_page(820, 1180, set='short', view='card', title='-at', word='cat') as pg: ...   # 새 단어 카드(소리 조각 · HY_SB=1)
    async with kid_page(820, 1180, set='digr', view='q', title='sh- (앞)', word='ship', t='blend') as pg: ...  # 문제 하나(blend·first·rpic·hpic·vhear·svs·make·sfs)
    async with kid_page(820, 1180, set='short', view='card', title='-at', word='cat', sb=False) as pg: ...  # 예전 카드(한글 소리·발음 기호·예문 보임)
    async with kid_page(820, 1180, set='short', view='q', title='-at', t='blend', lv=1) as pg: ...        # 👂 듣고 모음 고르기(vhear = blend + aud)
    async with kid_page(820, 1180, set='vowel2', view='path') as pg: await pg.evaluate(SCROLL, 3)          # World 4 로 내리기 (0부터)
    관리 화면은 plan/P1/p1_admin_open.py 의 admin_page(1366, 900, 'set') · admin_page(390, 844, 'more')

  - Stage 이름 목록: plan/P5/stage_titles.txt (title 그대로 넣기 · 「c (크)」 처럼 괄호까지)

  - Stage 는 title(판 이름 · PH_WORLDS 의 st[0]) 로 고름. 같은 이름이 여럿이면 wd(World 번호)도 줌.
  - 별명 「토토」 · 유치부(book k) · 오늘 복습 건너뜀 · 소리 조각 켬(HY_SB=1) — webdriver 라 기본은 꺼져 있음.
"""
import os, sys, contextlib
sys.path.insert(0, "/home/user/HY-ENG/tools/tests")
sys.path.insert(0, "/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753")
from harness import boot as _boot  # noqa: E402
from mockkit import _route, DEAD   # noqa: E402
from playwright.async_api import async_playwright  # noqa: E402

PREP = """([set, sb])=>{ window.HY_SB = sb ? 1 : 0; try{ Voice.broken=false; Voice.noVoice=false; }catch(e){}
  const S=Study.load(); S.srs={}; S.seen={}; S.lv={}; S.cp={}; S.wuSkip=Study.today(); S.book='k'; S.set=set; Study.save();
  StudyUI.set=set; StudyUI.book='k'; StudyUI.open(); return Study.lessons(set).length; }"""
SCROLL = "(k)=>{ const w=document.querySelectorAll('#stMap .stWorld')[k]; if(!w) return 'no'; w.scrollIntoView({block:'start'}); return document.querySelectorAll('#stMap .stWorld').length; }"
FIND = """([set, title, wd])=>{ const L=Study.lessons(set); return L.findIndex(x=>x.title===title && (!wd || x.wd===wd)); }"""
# 지금 판을 진짜로 만들고(Study.build) 그 안에서 원하는 문제(t · 단어)를 찾아 맨 앞으로 — 없으면 다시 만들기 30번 (무작위)
# lv = 그 판 별 단계(0 = ★1 새 단어 판 · 1 = ★2 kidStar · 2 = ★3 kidStar) · t='card' = 새 단어 카드 · t='any' = 첫 문제 그대로
GOTO = """([set, i, en, t, lv])=>{ const U=StudyUI, L=Study.lessons(set), les=L[i];
  const S=Study.load(); S.lv={}; S.seen={}; if(lv){ S.lv[Study.key(set, les.n)]=lv; les.ws.forEach(x=>S.seen[x.en]=1); } Study.save();
  for(let k=0;k<30;k++){ U.start(i, false); if(t==='any') return U.qs[U.i] && U.qs[U.i].t;
    const j=U.qs.findIndex(q=> (t==='card' ? (q.t==='intro' && q.card) : q.t===t) && (!en || (q.w && q.w.en===en)));
    if(j>=0){ const q=U.qs.splice(j,1)[0]; U.qs.splice(U.i,0,q); U.show(); return q.t+':'+(q.w&&q.w.en); } }
  return 'noq'; }"""

@contextlib.asynccontextmanager
async def kid_page(w, h, set='short', view='path', title=None, wd=None, word=None, t='card', lv=0, sb=True, dsf=1.5, errs=None):
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        try:
            ctx = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=dsf, has_touch=w < 1000, is_mobile=w < 500,
                                       service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
            await ctx.add_init_script("window.HY_SB=%d; try{ localStorage.setItem('hyeng_nick','토토'); }catch(e){}" % (1 if sb else 0))
            pg = await ctx.new_page()
            if errs is not None: pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
            await pg.route("**/*", _route)
            await _boot(pg)
            await pg.wait_for_timeout(600)
            await pg.evaluate(PREP, [set, sb])
            await pg.wait_for_timeout(700)
            if view in ('card', 'q'):
                i = await pg.evaluate(FIND, [set, title, wd]) if title else 0
                if i < 0: raise RuntimeError('Stage 이름 없음: %s %s' % (set, title))
                r = await goto_q(pg, set, i, word, 'card' if view == 'card' else t, lv)
                if r == 'noq': raise RuntimeError('문제를 못 만듦')
                await pg.wait_for_timeout(900)
            yield pg
        finally:
            await br.close()

async def goto_q(pg, set, i, en, t, lv=0):
    return await pg.evaluate(GOTO, [set, i, en, t, lv])
