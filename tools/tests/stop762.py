"""(v762) 사용자: 「나가기를 누르거나 막 누르다 보면 앱이 렉 걸리는 거 같아 멈춰지고 특히 오락실이든 뭐든 다 그러고 있어」 · 「그림 맞히기는 혼자 하기 하면 중간에 멈추고」
   ① 집에서 나갈 때 섬을 매번 다시 짓지 않음 (바뀐 게 없으면 그대로 · 땅 주인이 바뀌면 다시 지음)
   ② 걸을 수 있는 칸 셈이 예전 방식과 같음
   ③ 게임이 열리다 실패해도 화면이 안 남고 다음에 다시 열림 (전엔 나가기도 안 들음)
   ④ 나가기·단추를 막 눌러도 깨끗이 나감
   ⑤ 그림 맞히기 혼자: 가만히 있어도 멈춰 있지 않고 끝까지 감 · 자판을 누르면 기다려 줌
   ⑥ 마을 → 게임: 누르는 순간 「가는 중」 화면 · 되돌아오면 걷힘
   ⑧ 새 버전 뒤 첫 마을(저장본 없음)이 느려도 엉뚱한 「첫 화면」이 마을 주소에 뜨지 않음 (전엔 영영 멈춤) · 인터넷이 없으면 「다시 해 보기」 카드
   ⑦ 느린 와이파이(8초)에서 마을 ↔ 게임을 오가도 저장본으로 바로 (서비스 워커) · 밖에서 새로 켤 때는 예전 3초 규칙 그대로"""
import asyncio, sys, os, json, subprocess, tempfile, shutil, socket
os.environ["HY_REAL3D"] = "1"
HERE = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, HERE)
from harness import *
from fakefb import fake
from draw635 import boot
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
INIT = "()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QASTP')); localStorage.setItem('hyeng_nick','포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }"
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True); pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1"); await pg.wait_for_timeout(500); await pg.evaluate(INIT); await pg.reload(); await pg.wait_for_timeout(4000)
        async def isle():
            for _ in range(60):
                if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): return True
                await pg.wait_for_timeout(400)
            return False
        if await pg.evaluate("()=>HOUSE.place()!=='isle'"): await pg.evaluate("()=>HOUSE.exitRoom()")
        await isle(); await pg.wait_for_timeout(1500)
        async def round_():
            await pg.evaluate("()=>{ window.__sea=ISLE.G.userData.sea; ISLE.G.userData.at-=60000; ISLE.enterHome(); }"); await pg.wait_for_timeout(2500)
            await pg.evaluate("()=>{ window.__L=[]; window.__po&&__po.disconnect(); window.__po=new PerformanceObserver(l=>l.getEntries().forEach(e=>__L.push(Math.round(e.duration)))); __po.observe({entryTypes:['longtask']}); ISLE.enter(); }"); await pg.wait_for_timeout(2500); await isle()
            return await pg.evaluate("()=>[ISLE.G.userData.sea===window.__sea, Math.max(0,...__L)]")
        await round_(); r = await round_(); ok(r[0], f"① 바뀐 게 없으면 섬을 다시 안 지음 · 나올 때 가장 긴 멈칫 {r[1]}ms")
        r = await pg.evaluate("""()=>{ const N=ISLE.N, C=ISLE.colL(), d=ISLE.doorCell(), R=ISLE.reachFrom(d[0],d[1]); let bad=0, n=0; for(let x=0;x<N;x+=2) for(let z=1;z<N;z+=2){ const hit=C.some(([cx,cz,r])=>Math.hypot(x+.5-cx,z+.5-cz)<r); if(hit){ n++; if(R[x*N+z]) bad++; } } return [n, bad]; }""")
        ok(r[0] > 300 and r[1] <= 12, f"② 막힌 칸 {r[0]}개 가운데 걸을 수 있다고 한 칸 {r[1]} (문 앞처럼 일부러 연 칸만)")
        await pg.evaluate("()=>{ const L=ISLE.lots.find(l=>!l.owner); window.__lot=L.id; return NET.put('/hy/isle/lot2/'+L.id, {k:'c:ZZZZ', c:'ZZZZ', n:'콩콩', at:1}); }"); r = await round_()
        ok(not r[0] and await pg.evaluate("()=>!!ISLE.lots.find(l=>l.id===__lot).owner"), f"① 친구가 새 땅을 고르면 다시 지음 · 새 주인 보임 · 가장 긴 멈칫 {r[1]}ms")
        # ③ 열리다 실패
        r = await pg.evaluate("""async()=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)); await MG.need('c4'); const D=MG.GM.c4, st=D.start; D.start=()=>{ throw new Error('시험'); }; MG.enter('c4',{}); await W(900); const a=[MG.on, !!document.getElementById('mgUI'), document.body.classList.contains('mgOn'), document.getElementById('mgCur').className]; D.start=st; MG.enter('c4',{}); await W(1500); const b=[MG.on, !!MG.run, !!document.getElementById('mgUI')];
            D.start=()=>{ throw new Error('시험2'); }; MG.run.menuGo('easy'); document.querySelector('#mgUI') && MG.api && 0; const ap=MG.restart; D.start=st; return [a,b]; }""")
        ok(r[0] == [False, False, False, ""] and r[1] == [True, True, True], f"③ 실패 → 화면 안 남음 {r[0]} · 다시 열림 {r[1]}")
        r = await pg.evaluate("""async()=>{ const W=ms=>new Promise(r=>setTimeout(r,ms)); const out=[]; for(const k of ['c4','fruit','draw']){ await MG.need(k); if(!MG.on){ MG.enter(k,{}); await W(1200); } for(let i=0;i<6;i++){ MG.exit(); await W(30); } await W(150); MG.enter(k,{}); await W(1500); out.push([k, MG.on, document.querySelectorAll('#mgUI').length, document.getElementById('mgCur').className]); if(MG.on){ MG.exit(); MG.exit(); } await W(900); out.push([MG.on, document.querySelectorAll('#mgUI').length, document.body.classList.contains('mgOn'), +sun.intensity.toFixed(2)>0]); } return out; }""")
        ok(all(x == [False, 0, False, True] for x in r[1::2]) and all(x[2] <= 1 and x[3] == "" for x in r[0::2]), f"④ 나가기 연타 뒤 깨끗함 {r}")
        # ⑥ 가는 중
        await pg.evaluate("()=>{ window.__nav=0; addEventListener('click',()=>{}, true); }"); b = await pg.evaluate("()=>{ const r=document.querySelector('a.back').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.width]; }")
        if b[2] < 4: await pg.evaluate("()=>{ document.querySelector('a.back').click(); }")
        else: await pg.touchscreen.tap(b[0], b[1])
        r = None
        for _ in range(12):
            try: r = await pg.evaluate("()=>[!!document.getElementById('hyGo'), location.pathname.split('/').pop()]")
            except Exception: break
            if r[0] or r[1] != "house.html": break
            await pg.wait_for_timeout(15)
        ok(r and (r[0] or r[1] != "house.html"), f"⑥ 누르자마자 「가는 중」 {r}")
        ok(not errs, f"마을 오류 0 {errs[:3]}"); await ctx.close()
        # ⑤ 혼자 하기
        ctx, pg, errs = await boot(br, "포포", "STOP762", vp={"width": 390, "height": 844}, isle=False); await pg.evaluate("()=>MG.enter('draw',{})"); await pg.wait_for_function("()=>MG.on && MG.run && MG.run.menuGo", timeout=40000); await pg.wait_for_timeout(1200)
        r = await pg.evaluate("""()=>{ window.requestAnimationFrame=()=>0; MG.run.menuGo('solo'); let t=0, last='', same=0, mx=0; while(MG.run.mode==='solo' && t<1500){ MG.step(.05,false); t+=.05; const S=MG.run.S, k=[S.cur,S.done,S.pop,S.hint,S.wait,S.left].join(); if(k===last) same+=.05; else { mx=Math.max(mx,same); same=0; last=k; } } return [MG.run.mode, Math.round(t), +mx.toFixed(1)]; }""")
        ok(r[0] != "solo" and r[2] <= 8, f"⑤ 아무것도 안 눌러도 끝까지 감 {r[1]}초 · 아무 일 없는 시간 최대 {r[2]}초")
        r = await pg.evaluate("""()=>{ MG.run.menuGo('solo'); const S0=MG.run.S.cur; for(let i=0;i<320;i++) MG.step(.05,false); const h0=MG.run.S.hint; for(let q=0;q<30;q++){ MG.run.key(q%2?'bs':'a'); for(let i=0;i<40;i++) MG.step(.05,false); } return [MG.run.S.cur===S0, MG.run.S.hint-h0]; }""")
        ok(r[0] and r[1] == 0, f"⑤ 자판을 누르고 있으면 60초도 기다려 줌 {r}"); ok(not errs, f"그림 오류 0 {errs[:2]}"); await ctx.close(); await br.close()
        # ⑦ 서비스 워커
        d = tempfile.mkdtemp(); CTL = os.path.join(d, "ctl.json"); FAKE = os.path.join(d, "three.js"); open(FAKE, "w").write("/* 가짜 */"); json.dump({}, open(CTL, "w")); s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
        srv = subprocess.Popen([sys.executable, os.path.join(HERE, "slowsrv.py"), SITE, str(port), CTL, os.path.join(SITE, "three.min.js")])
        try:
            await asyncio.sleep(1.2); br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}); ctx = await br.new_context(viewport={"width": 390, "height": 844}); pg = await ctx.new_page(); U = f"http://127.0.0.1:{port}/index.html"
            await pg.goto(U, wait_until="domcontentloaded"); await pg.evaluate(INIT)
            for _ in range(80):
                if await pg.evaluate("()=>!!(navigator.serviceWorker&&navigator.serviceWorker.controller)"): break
                await pg.wait_for_timeout(500)
            await pg.wait_for_timeout(3000)
            json.dump({"index.html": {"hdr": 8}, "proto/house.html": {"hdr": 8}}, open(CTL, "w"))
            async def nav(js, want):
                t0 = asyncio.get_event_loop().time(); await pg.evaluate(js)
                for _ in range(200):
                    try:
                        if await pg.evaluate("(w)=>location.pathname.indexOf(w)>=0 && !!document.body && document.body.children.length>3", want): break
                    except Exception: pass
                    await asyncio.sleep(.05)
                await pg.wait_for_timeout(1500); return await pg.evaluate("()=>{ const n=performance.getEntriesByType('navigation')[0]; return +(n.responseEnd/1000).toFixed(2); }")
            t1 = await nav("()=>{ setTimeout(()=>HYGO('proto/house.html'),0); }", "house.html"); t2 = await nav("()=>{ setTimeout(()=>HYGO('../index.html'),0); }", "index.html")
            ok(t1 < 1.5 and t2 < 1.5, f"⑦ 서버가 8초 걸려도 화면을 받는 시간 게임→마을 {t1}초 · 마을→게임 {t2}초 (전엔 3초씩)")
            r = await pg.evaluate("async()=>{ const c=await caches.open((await caches.keys()).find(k=>/^hyeng-v/.test(k))); const h=!!(await c.match(new URL('./proto/house.html',location.href).href)), m=!!(await c.match(new URL('./proto/mg-draw.js',location.href).href)); for(const k of await caches.keys()){ const q=await caches.open(k); await q.delete(new URL('./proto/house.html',location.href).href); } return [h,m]; }"); ok(r == [True, True], f"⑧ 마을·오락실 파일을 설치 때 미리 받아 둠 {r}")
            json.dump({"proto/house.html": {"hdr": 5}}, open(CTL, "w")); await pg.evaluate("()=>{ setTimeout(()=>{ location.href='proto/house.html'; },0); }"); await pg.wait_for_timeout(12000); r = [await pg.title(), await pg.evaluate("()=>typeof HOUSE")]
            ok(r == ["My Town", "object"], f"⑧ 저장본이 없고 서버가 5초 걸려도 진짜 마을이 열림 {r}")
            await pg.evaluate("async()=>{ for(const k of await caches.keys()){ const q=await caches.open(k); await q.delete(new URL('./house.html',location.href).href); } }"); await ctx.set_offline(True); pg3 = await ctx.new_page()
            try: await pg3.goto(U.replace("index.html", "proto/house.html"), wait_until="domcontentloaded")
            except Exception as e: pass
            r = await pg3.evaluate("()=>document.body.innerText"); ok("다시 해 보기" in r, f"⑧ 인터넷이 없으면 안내 카드 {r[:24]!r}"); await pg3.close(); await ctx.set_offline(False); json.dump({"index.html": {"hdr": 8}}, open(CTL, "w"))
            t0 = asyncio.get_event_loop().time(); pg2 = await ctx.new_page(); await pg2.goto(U, wait_until="commit"); t3 = round(asyncio.get_event_loop().time() - t0, 1); ok(2.5 <= t3 <= 5, f"⑦ 밖에서 새로 켤 때는 예전처럼 3초까지 새것을 기다림 {t3}초")
            await br.close()
        finally: srv.kill(); shutil.rmtree(d, ignore_errors=True)
    print("실패", len(bad), bad); sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())
