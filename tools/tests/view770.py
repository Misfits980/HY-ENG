"""(v770) 👀 설명이 화면을 안 가림 — 타워 밖 (사용자 12-27 「설명때문에 화면이 안보이는경우도많아」 · 「확실하게 아이들이 시야를 방해하는 요소 설명으로인해 그런건없어?」)
  ① 마을 Mia 안내: 늘 한 줄(높이 54px 이하 · 휴대폰 화면의 5% 이하 · 화면 안) · 누르면 자세히, 다시 누르면 접힘 · ✕ = 그만
  ② 마을 알림: 두 줄까지 · 3초까지 (keep = 오류만 길게)
  ③ 수업 보스전: 규칙 줄이 단어 카드를 안 덮음 (휴대폰 · 패드 · 가로 패드)
  ④ 달리기: 문이 가까우면 구름이 걷힘 · 지역 이름이 뜬 동안 콤보 숨김 · 함정 안내가 뜨면 지역 이름이 비킴 · 안내가 화면 밖으로 안 넘침"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from playwright.async_api import async_playwright
BAD = 0
def ok(c, m):
    global BAD
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: BAD += 1
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        for vw, vh in ((390, 844), (820, 1180)):
            ctx = await br.new_context(viewport={"width": vw, "height": vh}, has_touch=True, service_workers="block"); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); E = pg.evaluate; nm = f"{vw}×{vh}"
            fakefb.DB.clear(); await pg.route("**/*", fakefb.fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1")
            await E("()=>{ localStorage.setItem('hyeng_proto_code',JSON.stringify('qzkt7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_proto_tut',JSON.stringify({s:7,b:0})); }")
            await pg.reload(); await pg.wait_for_function("()=>window.HOUSE&&HOUSE.exitRoom", timeout=90000); await pg.wait_for_timeout(2500); await E("()=>{ try{HOUSE.exitRoom();}catch(e){} }")
            for _ in range(100):
                if await E("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
                await pg.wait_for_timeout(250)
            await E("()=>HOUSE.setWx(false)"); await pg.wait_for_timeout(1200); out = []
            for s in (0, 1, 7, 8, 9):
                await E("(s)=>tutAdv(s)", s); await pg.wait_for_timeout(700)
                out.append(await E("()=>{ const c=document.getElementById('coach'), r=c.getBoundingClientRect(); return [c.classList.contains('on'), Math.round(r.height), +(r.width*r.height/innerWidth/innerHeight*100).toFixed(1), Math.round(Math.min(r.left, innerWidth-r.right)), [...c.querySelectorAll('button')].filter(b=>b.offsetParent).every(b=>{ const q=b.getBoundingClientRect(); return q.right<=r.right+1 && q.height>=34; })]; }"))
            ok(all(a[0] and a[1] <= 54 and a[2] <= 5 and a[3] >= 4 and a[4] for a in out), f"① {nm} Mia 안내 한 줄 [켜짐·높이·화면%·여백·단추 안] {out} (전 8~17%)")
            r = await E("""async()=>{ tutAdv(7); const c=document.getElementById('coach'), w=ms=>new Promise(r=>setTimeout(r,ms)); await w(300); const h=()=>Math.round(c.getBoundingClientRect().height); const a=h(); document.getElementById('coachT').click(); await w(200); const b=h(), t=c.innerText; document.getElementById('coachT').click(); await w(200); const d=h(); document.getElementById('coachSkip').click(); await w(400); return [a,b,d,/가방/.test(t),c.classList.contains('on')]; }""")
            ok(r[1] > r[0] and r[2] == r[0] and r[3] and not r[4], f"① {nm} 누르면 펼침 · 다시 접힘 · ✕ 그만 {r}")
            r = await E("""async()=>{ const e=document.getElementById('toast'), w=ms=>new Promise(r=>setTimeout(r,ms)); toast('시험 알림', 9000); await w(3250); const a=e.classList.contains('on') && /시험 알림/.test(e.innerText); toast('오류', 4000, 'keep'); await w(3250); const b=e.classList.contains('on'); return [a,b]; }""")
            ok(r == [False, True], f"② {nm} 알림은 3초까지 · 오류(keep)만 길게 {r}"); ok(not [e for e in errs if "ERR_" not in e], f"{nm} 오류 없음 {errs[:2]}"); await ctx.close()
        for vw, vh in ((390, 844), (820, 1180), (1180, 820)):
            ctx = await br.new_context(viewport={"width": vw, "height": vh}, service_workers="block", has_touch=True); await ctx.add_init_script("window.HY_FB_LOCAL=true;")
            host = await ctx.new_page(); await boot(host); room = await host.evaluate("()=>{ Raid.MIN=1000; return Raid.host('g34',['vest','cap','glove','beard','belt'], 0, null, 250); }")
            k = await ctx.new_page(); await boot(k); await k.evaluate(f"()=>{{ G.char='knight'; Raid.FAST=0; Raid.join('{room}','토토'); }}"); await k.wait_for_timeout(900); await host.evaluate("()=>Raid.hostAct('start')")
            await k.wait_for_function("()=>document.getElementById('blHint') && document.querySelectorAll('.arCard').length>=3", timeout=30000); await k.wait_for_timeout(500)
            r = await k.evaluate("()=>{ const h=document.getElementById('blHint').getBoundingClientRect(), o=e=>{ const c=e.getBoundingClientRect(); return !(c.right<=h.left||c.left>=h.right||c.bottom<=h.top||c.top>=h.bottom); }; return [Math.round(h.left),Math.round(h.top),Math.round(h.right),Math.round(h.bottom),[...document.querySelectorAll('.arCard')].filter(o).length,[...document.querySelectorAll('#bpCtl .blB')].filter(o).length]; }")
            ok(r[4] == 0 and r[5] == 0 and r[0] >= 0 and r[2] <= vw, f"③ {vw}×{vh} 보스 규칙 줄 {r[:4]} · 덮은 카드 {r[4]} · 단추 {r[5]}"); await ctx.close()
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block"); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); await boot(pg); E = pg.evaluate
        await E("()=>{ G.set='elem'; G.lesson=null; G.diff='normal'; G.rule='normal'; startGame(); G.stage=27; window.__k=setInterval(()=>{ try{ G.lives=G.maxLives; const s=activeSet(); if(s&&s.gates&&s.q){ P.x=s.gates[s.q.answer].root.position.x; P.vx=0; } }catch(e){} },30); }"); near = far = None
        for _ in range(420):
            r = await E("()=>{ const s=activeSet(); return s&&s.cloud&&!s.judged ? [(P.z-s.group.position.z)/G.spawnDist, s._cO||0] : null; }")
            if r and r[0] > .62: far = r
            if r and r[0] < .28: near = r
            if near and far: break
            await pg.wait_for_timeout(100)
        ok(bool(near and far) and far[1] > .85 and near[1] < .2, f"④ 구름: 멀 때 {far} → 가까울 때 {near}")
        r = await E("""async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)), z=document.getElementById('zoneTag'), c=document.getElementById('comboTag'); zoneBanner(zone()); await w(500); const a=[z.classList.contains('on'), +getComputedStyle(c).opacity]; TrapTip.show('⬆️ 위로 밀면 빨리 달려요 · ⚡ RUSH 점수'); await w(500); const t=TrapTip.el.getBoundingClientRect(); return a.concat([z.classList.contains('on'), document.body.classList.contains('zbOn'), Math.round(t.left), Math.round(innerWidth-t.right)]); }""")
        ok(r[0] and r[1] < .3 and not r[2] and not r[3] and r[4] >= 4 and r[5] >= 4, f"④ 지역 이름·콤보·함정 안내 안 겹침 {r}"); ok(not real_errs(errs), f"달리기 오류 없음 {errs[:2]}"); await br.close()
    print("BAD:", BAD); sys.exit(1 if BAD else 0)
asyncio.run(main())
