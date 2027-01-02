"""HY ENG 테스트 공용 — 저장소 파일을 그대로 깃허브 주소처럼 열어 준다 (복사 필요 없음).
   from harness import *  →  route, ORIGIN, SITE, OUT, SOLVE, boot(pg), real_errs(errs)"""
import asyncio, os, mimetypes, json, sys
from playwright.async_api import async_playwright
HERE=os.path.dirname(os.path.abspath(__file__))
# (v700) 이 기기(2코어)에서 3D 시험을 같이 돌리면 페이지 열기가 30초를 넘겨 「Page.goto: Timeout 30000ms」로 실패하던 것(guest695·isle528·nb693 …)
#        → 페이지 열기·다시 불러오기 기본 기다림 120초 (시험이 직접 timeout 을 주면 그대로)
try:
    from playwright.async_api import Page as _HyPage
    if not getattr(_HyPage, "_hy_nav", False):
        _hy_goto, _hy_reload = _HyPage.goto, _HyPage.reload
        async def _goto(self, url, **kw):
            kw.setdefault("timeout", 120000)
            if os.environ.get("HY_LAZY") and not getattr(self, "_hy_lazy", False):   # (v753) 📦 HY_LAZY=1 → 나눈 묶음을 미리 넣지 않음(진짜 나중 받기 길)
                self._hy_lazy = True; await self.add_init_script("window.HY_LAZY=1;")
            return await _hy_goto(self, url, **kw)
        async def _reload(self, **kw):
            kw.setdefault("timeout", 120000); return await _hy_reload(self, **kw)
        _HyPage.goto, _HyPage.reload, _HyPage._hy_nav = _goto, _reload, True
except Exception as _e:
    print("harness: 페이지 기다림 늘리기 건너뜀", _e)
# (v753) 시험 브라우저는 늘 바깥으로 못 나가게 — 죽은 프록시(127.0.0.1:9 · 로컬 127.0.0.1/localhost 만 통과 · slowsrv 는 됨).
#        harness 를 부르는 시험 모두에 걸림 · 시험이 proxy 를 직접 주면 그것을 씀(load752 처럼)
DEAD_PROXY={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"}
try:
    from playwright.async_api import BrowserType as _HyBT
    if not getattr(_HyBT, "_hy_proxy", False):
        _hy_launch=_HyBT.launch
        async def _launch(self, *a, **kw):
            if kw.get("proxy") is None: kw["proxy"]=DEAD_PROXY
            return await _hy_launch(self, *a, **kw)
        _HyBT.launch, _HyBT._hy_proxy = _launch, True
except Exception as _e:
    print("harness: 죽은 프록시 건너뜀", _e)
# (v789) HY_SAFE=1 — 저장 지킴이(guard.js HYSAFE)를 켠 채로 아무 시험이나 돌려 봄 (자동 시험은 보통 꺼져 있음 · 아이들 기기에서는 늘 켜짐)
if os.environ.get("HY_SAFE"):
    from playwright.async_api import Browser as _HyB
    if not getattr(_HyB, "_hy_safe", False):
        _nc, _np = _HyB.new_context, _HyB.new_page
        async def _ctx(self, *a, **kw):
            c = await _nc(self, *a, **kw); await c.add_init_script("window.HY_SAFE_T=1;"); return c
        async def _pg(self, *a, **kw):
            g = await _np(self, *a, **kw); await g.add_init_script("window.HY_SAFE_T=1;"); return g
        _HyB.new_context, _HyB.new_page, _HyB._hy_safe = _ctx, _pg, True
SITE=os.path.abspath(os.path.join(HERE, "..", ".."))          # 저장소 맨 위 (index.html 이 있는 곳)
ORIGIN="https://misfits980.github.io/HY-ENG/"
OUT=os.path.join(HERE, "out")+os.sep                          # 스크린샷 (git 에 안 올림)
os.makedirs(OUT, exist_ok=True)
async def route(r):
    url=r.request.url
    if url.startswith(ORIGIN):
        p=url[len(ORIGIN):].split("?")[0] or "index.html"; f=os.path.join(SITE,p)
        if p=="three.min.js" and not os.environ.get("HY_REAL3D"): f=os.path.join(HERE,"fake_three.js")   # 테스트용 가짜 3D 엔진 (그림 없이 게임 로직만) — (v289) 저장소에 진짜 three.min.js 가 생겨도 기본은 가짜 (HY_REAL3D=1 이면 진짜)
        if p.startswith("lib/") and not os.environ.get("HY_REAL3D"): return await r.fulfill(status=404, body="nf")   # 가짜 엔진에는 빛 번짐 스크립트를 안 붙인다
        # (v753) 옛 섬 v4 를 지움 — HY_V4(옛 섬)·HY_V5(새 섬 켜기) 스위치 없음 · 늘 새 섬
        if os.path.isfile(f): return await r.fulfill(path=f, content_type="image/webp" if f.endswith(".webp") else (mimetypes.guess_type(f)[0] or "text/html"))
        return await r.fulfill(status=404, body="nf")
    await r.abort()                                           # 바깥 주소(CDN·구글 시트)는 막는다 → 콘솔의 'Failed to load' 는 정상
def real_errs(errs):
    """콘솔/페이지 오류 중 바깥 주소를 막아서 생긴 것은 뺀다"""
    return [e for e in errs if "Failed to load" not in e and "unknown error occurred when fetching the script" not in e]
async def boot(pg, news=True, iso=None):
    """iso = 이 탭만의 저장 칸 이름 — 같은 브라우저 탭 여러 개를 기기 여러 대처럼 (v559 부터 지갑이 탭끼리 바로 같이 바뀌어서, 💎 를 먼저 끝난 탭만 받던 것)"""
    await pg.route("**/*", route); await pg.goto(ORIGIN+"index.html"); await pg.wait_for_timeout(1200)
    if iso is not None: await pg.evaluate("(t)=>{ const k0=Kid.k.bind(Kid); Kid.k=b=>k0(b)+'@t'+t; }", str(iso))
    if news: await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    # (v728) 📱 관리 화면 휴대폰 모양(아래 탭 5개)은 adm728 시험만 — 다른 시험은 390 폭이어도 예전 탭 6개(#adTabs)로 (☰ 더보기 「예전 모양으로 보기」와 같은 값)
    if not os.environ.get("HY_ADM_PH"): await pg.evaluate("()=>{ try{ localStorage.setItem('hyeng_admin_ph','0'); }catch(e){} }")
    await pg.evaluate("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")   # (v301) 테스트는 '너무 빨리 누름' 막기를 끈다
    await pg.evaluate(PAT_SOLVE)   # (v390) 보스 공격 패턴을 푸는 도우미 window.patSolve(good)
    if os.environ.get("HY_CSSSCAN"): await css_scan(pg)
# (v671) 이름이 겹친 CSS 찾기 — HY_CSSSCAN=<파일> 로 테스트를 돌리면, 보드게임·미니게임 화면 안 요소에 걸린 「짧은 이름 하나짜리 선택자」(.pp · .pop · .on …)를 파일에 모음
#   (땅따먹기 칸이 종이 인쇄용 .pp{width:210mm;height:297mm} 에 걸려 한 칸이 판 전체를 덮던 버그를 이렇게 찾음)
CSS_SCAN = """()=>{ if(window._cssScan) return; const M={}; for(const sh of document.styleSheets){ let R; try{ R=sh.cssRules; }catch(e){ continue; } const walk=(rules)=>{ for(const ru of rules){ if(ru.cssRules && !ru.selectorText){ walk(ru.cssRules); continue; } if(!ru.selectorText) continue;
      ru.selectorText.split(',').forEach(s=>{ s=s.trim(); const m=/^[a-zA-Z]*((?:\\.[\\w-]+)+)(::?[\\w-]+(\\([^)]*\\))?)*$/.exec(s); if(!m) return; const cs=m[1].split('.').filter(Boolean); if(!cs.every(c=>/^[a-z]{1,5}[0-9]?$/.test(c))) return;
        const base=s.replace(/::?[\\w-]+(\\([^)]*\\))?$/,''); (M[cs[0]]=M[cs[0]]||[]).push([s, base, ru.style.cssText.slice(0,140)]); }); } }; walk(R); }
  const seen={}; window._cssScan=()=>{ document.querySelectorAll('#board, #bdMG, #bpMG, #bdTvMG, #tg, .mgG').forEach(root=>{ root.querySelectorAll('*').forEach(el=>{ const cl=el.classList; if(!cl || !cl.length) return; for(const c of cl){ const L=M[c]; if(!L) continue; for(const [s,base,css] of L){ if(seen[s]) continue; let ok=false; try{ ok=el.matches(base); }catch(e){} if(ok){ seen[s]=1; try{ window.hyCssHit(JSON.stringify({s, css, on:el.tagName.toLowerCase()+'.'+[...cl].join('.'), root:root.id||root.className})); }catch(e){} } } } }); }); };
  setInterval(window._cssScan, 150); }"""
async def css_scan(pg):
    f = os.environ.get("HY_CSSSCAN")
    try: await pg.expose_function("hyCssHit", lambda t: open(f, "a", encoding="utf-8").write(t + "\n"))
    except Exception: pass
    await pg.evaluate(CSS_SCAN)
# (v392) ⚔️ 실시간 보스전(BossLive) — liveAtk(): 보스 공격을 지금 시작 · patSolve(good): 지금 공격을 한 번에 (good = 맞는 순간 🛡 / 아니면 방패 없이 그 칸에 서 있기)
PAT_SOLVE="""()=>{ try{ BossLive.manual=true; }catch(e){} window.liveAtk=()=>{ const S=BossLive.S; if(!S) return false; S.hold=false; S.A=null; BossLive.clear(); BossLive.launch(performance.now()); return !!S.A; };   // 하던 공격은 버리고 새로
  window.patSolve=(good)=>{ const S=BossLive.S, A=S && S.A; if(!A) return 'none';
  if(!good && A.kind==='sweep') S.pos=1;
  A.hits.forEach((h,i)=>{ if(A.done[i]) return; if(A.kind==='burst' && h.aim==null) h.aim=S.pos; if(!good && A.kind==='slam') S.pos=h.z[0]; S.sh = good ? h.t : -1e9; BossLive.judge(A, i); });
  BossLive.tick(A.hits[A.hits.length-1].t+1); return A.kind; }; }"""
# Daily 30 문제 하나를 정답(wrongFirst=true 면 처음엔 오답)으로 푸는 코드 — page.evaluate(SOLVE, wrongFirst)
SOLVE="""(wrongFirst)=>{ const U=StudyUI; if(U._brk){ document.getElementById('stCheck').click(); return 'brk'; }
  const q=U.qs[U.i]; if(!q) return 'none';
  if(U.locked){ document.getElementById('stCheck').click(); return 'cont'; }
  if(q.t==='intro' && q.hd==='sort'){ q.pick=q.pick||{}; q.ws.forEach((w,k)=>{ if(!q.pick[w.en]) q.pick[w.en]=(k%3===0?'s':'c'); }); U.check(); return 'intro'; }   // (v301) 세 칸 나누기
  if(q.t==='intro'){ document.getElementById('stCheck').click(); return 'intro'; }
  if(q.so){ let k=q.opts.indexOf(q.ans); if(wrongFirst && !q.again) k=(k+(q.t2?2:1))%q.opts.length; document.querySelector('#stQ .stOpt[data-k="'+k+'"]').click(); return q.t; }
  if(q.t==='order'){ const used=[]; q.x.ch.forEach(c=>{ const k=q.tiles.findIndex((ci,j)=>q.x.ch[ci]===c && used.indexOf(j)<0); used.push(k); document.querySelector('.odT[data-o="'+k+'"]').click(); }); document.getElementById('stCheck').click(); return 'order'; }
  if(q.t==='kdict'){ for(const c of (q.kans||q.w.en).slice((q.got||'').length)) document.querySelector('.kdK[data-kk="'+c+'"]').click(); document.getElementById('stCheck').click(); return 'kdict'; }
  if(q.t==='match'){ q.ws.forEach(w=>{ document.querySelector('.stM.en[data-en="'+w.en+'"]').click(); document.querySelector('.stM.ko[data-ko="'+w.en+'"]').click(); }); document.getElementById('stCheck').click(); return 'match'; }
  if(q.t==='drag'){ q.ws.forEach(w=>{ q.pick=document.querySelector('.dgChip[data-en="'+w.en+'"]'); document.querySelector('.dgT[data-en="'+w.en+'"]').click(); }); return 'drag'; }
  if(q.t==='blend'){ let k=q.opts.indexOf(q.mid); if(wrongFirst && !q.again) k=(k+(q.t2?2:1))%(q.t==='ox'?2:q.opts.length); document.querySelector('.stOpt[data-k="'+k+'"]').click(); return 'blend'; }
  if(q.t==='sentp'){ let k=q.opts.indexOf(q.form); if(wrongFirst && !q.again) k=(k+(q.t2?2:1))%q.opts.length; document.querySelector('.stOpt[data-k="'+k+'"]').click(); return 'sentp'; }
  if(q.t==='past'){ let k=q.opts.indexOf(q.w.en); if(wrongFirst && !q.again) k=(k+(q.t2?2:1))%q.opts.length; document.querySelector('.stOpt[data-k="'+k+'"]').click(); return 'past'; }
  if(q.t==='find'){ let k=q.toks.findIndex(o=>o.ok); if(wrongFirst && !q.again) k=q.toks.findIndex(o=>!o.ok); document.querySelector('#stQ .stOpt[data-k="'+k+'"]').click(); return 'find'; }
  if(q.t==='spell'||q.t==='dict'){ for(const c of q.w.en.slice((q.got||'').length)){ const b=[...document.querySelectorAll('.stTile')].find(x=>!x.disabled && x.textContent===c); b.click(); } document.getElementById('stCheck').click(); document.getElementById('stCheck').click(); return q.t; }
  let k= (q.t==='ox'||q.t==='oxs') ? (q.truth?0:1) : q.opts.findIndex(o=>o.en===q.w.en); if(wrongFirst && !q.again) k=(k+(q.t2?2:1))%((q.t==='ox'||q.t==='oxs')?2:q.opts.length);
  document.querySelector('.stOpt[data-k="'+k+'"]').click(); return q.t; }"""

# (v536) My Town 은 빈 방에서 시작 — 예전 테스트(가구 7개·창문 2·그림 1 기준)는 이 방을 넣고 시작 (새 문 자리 피해서)
LEGACY_ROOM = """localStorage.setItem('hyeng_proto_room', JSON.stringify({p:[["rug",2,2,0,0],["bed",5,1,0,0],["shelf",2,0,0,0],["plant",5,0,0,0],["desk",2,4,0,0],["chair",3,3,2,0],["chest",0,3,3,0]], wl:[["window",0,2,0],["window",3,3,1],["painting",3,4,0]], f:0, w:0, rn:6, s:{chair:1, shelf:1, plant:1, lamp:1, sofa:1}}));"""

# (v738) 새로 고침(location.reload · 「다시 열기」 단추 · 서버 기록 받기)이 끼는 시험 — 고정 2초 기다림은 여럿 같이 돌 때
#        「Execution context was destroyed」 로 깨졌다 (perf373 · exp376 · joy378 · aud377 · acct723) → 다 뜰 때까지 기다림
async def settle(pg, extra=600, timeout=90000):
    """다시 불러온 페이지가 다 뜰 때까지 (load + 게임 스크립트 + 첫 화면)"""
    try: await pg.wait_for_load_state("load", timeout=timeout)
    except Exception: pass
    for _ in range(3):
        try:
            await pg.wait_for_function("()=>document.readyState==='complete' && typeof startGame==='function' && !!document.getElementById('scStart')", timeout=timeout); break
        except Exception as e:
            if "destroyed" not in str(e) and "navigat" not in str(e): raise
            await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(extra)
async def reload_by(pg, expr, arg=None, timeout=90000):
    """expr 를 하면 페이지가 새로 고쳐지는 경우 — 새로 고침이 끝나고 다 뜰 때까지
       (v738) 옛 페이지에 표시를 해 두고 표시가 없는 새 페이지가 뜰 때까지 기다림 — evaluate 가 「destroyed」로 끊기면
       expect_navigation 도 같이 빠져나와, 아직 안 바뀐 옛 페이지를 다 뜬 것으로 보고 읽던 흔들림(exp376)"""
    try: await pg.evaluate("()=>{ window.__hyOld=1; }")
    except Exception: pass
    try:
        async with pg.expect_navigation(timeout=timeout):
            await (pg.evaluate(expr) if arg is None else pg.evaluate(expr, arg))
    except Exception as e:
        m = str(e)   # 눌러 바로 새로 고쳐지면 evaluate 자체가 「destroyed」 · 앞 이동이 끊기면 ERR_ABORTED — 둘 다 새로 고침이 된 것
        if not any(k in m for k in ("destroyed", "ERR_ABORTED", "navigat", "detached")): raise
    for _ in range(int(timeout / 250)):
        try:
            if await pg.evaluate("()=>!window.__hyOld"): break
        except Exception: pass
        await pg.wait_for_timeout(250)
    await settle(pg)
async def eval_ok(pg, expr, arg=None, tries=6):
    """도중에 새로 고쳐질 수 있는 evaluate — 깨지면 다 뜰 때까지 기다렸다 다시"""
    for i in range(tries):
        try: return await (pg.evaluate(expr) if arg is None else pg.evaluate(expr, arg))
        except Exception as e:
            m = str(e)
            if not ("destroyed" in m or "navigat" in m or "is not defined" in m) or i == tries - 1: raise
            await settle(pg)
