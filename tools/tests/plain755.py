"""(v755 P6-0d) 수수한 놀이 — 사용자 12-11 M-P6-12 「물총 아레나 때처럼 가벼우면서 · 아이들이 재밌게 할 정도로 안 거슬리게」
   A 🔴 4줄 팡 🧩 오늘의 퍼즐: 메뉴 카드 · 날마다 같은 판 · 내 알 2번 만에 4줄(봇이 어디를 막아도) · 못 풀면 같은 판 다시 · 두 번 못 풀면 💡
     · 풀면 🪙(하루 3판 안 · 같은 날 다시 풀면 상 없음) · 시계 없음
   B ⛏ 박자 고리: 캐면 고리 → 0.85초쯤 같은 바위를 한 번 더 = 한 개 더 · 바로/늦게 누르면 그대로 · 바위 횟수(3번) 그대로
   C 🐛 벌레 잡기: 자라는 밭에 가끔 애벌레 → 누르면 +1시간 · 같은 3시간엔 한 번 · 그림에 보임"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from draw635 import boot
from playwright.async_api import async_playwright
OUTD=OUT+"plain755/"; os.makedirs(OUTD, exist_ok=True)
STEP = """async (n)=>{ for(let i=0;i<n;i++){ MG.step(.05,false); await null; await null; } }"""

async def enter(pg):
    for _ in range(30):
        if not await pg.evaluate("()=>MG.on"): break
        await pg.wait_for_timeout(200)
    await pg.evaluate("()=>MG.lobby('c4')")
    for _ in range(80):
        if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(500)

CHECK = """(seeds)=>{ const R=MG.run, L4=R.line4, C=7, H=6, out=[];
  const wn=(bd,p)=>{ for(let c=0;c<C;c++){ if(bd[c].length>=H) continue; bd[c].push(p); const w=L4(bd,c,bd[c].length-1); bd[c].pop(); if(w) return true; } return false; };
  for(const sd of seeds){ const t0=performance.now(), P=R.puzzle(sd), ms=performance.now()-t0; if(!P){ out.push([sd,'none',ms]); continue; }
    const bd=Array.from({length:C},()=>[]); let bad=''; P.mv.forEach((c,i)=>{ bd[c].push(i%2); if(L4(bd,c,bd[c].length-1)) bad='win-in-setup'; });
    const p=P.mv.length%2; if(p!==P.p) bad='who'; if(wn(bd,p)) bad='win1'; if(wn(bd,1-p)) bad='must-block';
    const good=[]; for(let c=0;c<C;c++){ if(bd[c].length>=H) continue; bd[c].push(p); let all=!L4(bd,c,bd[c].length-1);
      for(let d=0;d<C && all;d++){ if(bd[d].length>=H) continue; bd[d].push(1-p); if(L4(bd,d,bd[d].length-1) || !wn(bd,p)) all=false; bd[d].pop(); } bd[c].pop(); if(all) good.push(c); }
    if(good.join()!==P.keys.join()) bad=bad||('keys '+good.join()+' vs '+P.keys.join()); if(good.length<1 || good.length>2) bad=bad||'n-keys';
    const P2=R.puzzle(sd); if(JSON.stringify(P2)!==JSON.stringify(P)) bad=bad||'not-same';
    out.push([sd, bad, Math.round(ms), P.mv.length]); }
  return out; }"""

async def main():
    bad=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        # ══ A 🔴 오늘의 퍼즐 ══
        ctx,pg,errs=await boot(br,"포포","PZ755A", isle=False, vp={"width":820,"height":1180})
        await enter(pg)
        r=await pg.evaluate("()=>{ const M=document.querySelector('#mgUI .puM'), b=M.querySelector('.c4Pz'); return [MG.run.mode, [...M.querySelectorAll('[data-m]')].map(b=>b.dataset.m).join(','), b?b.innerText.replace(/\\s+/g,' '):'']; }")
        ok(r[0]=="menu" and r[1]=="puz,easy,normal,hard,co" and "오늘의 퍼즐" in r[2] and "오늘 새 판" in r[2], f"A 메뉴에 🧩 오늘의 퍼즐 카드 {r}")
        await pg.screenshot(path=OUTD+"menu_pad.png")
        seeds=[f"2026-{m:02d}-{d:02d}" for m in (1,6,12) for d in range(1,29,2)]
        res=await pg.evaluate(CHECK, seeds)
        fails=[x for x in res if x[1]]; slow=max(x[2] for x in res)
        ok(not fails and len(res)==len(seeds), f"A 퍼즐 {len(seeds)}날 모두 만들어짐 · 한 번에 이김/막아야 함 없음 · 이기는 첫 칸 1~2개(따로 셈과 같음) · 날마다 같음 · 가장 느린 {slow}ms {fails[:3]}")
        ok(slow<1500, f"A 퍼즐 만들기 {slow}ms (옛 패드에서도 짧게)")
        c0=await pg.evaluate("()=>TECO.coins()")
        await pg.evaluate("()=>{ MG.run.fast=true; MG.run.menuGo('puz'); }"); await pg.evaluate(STEP, 30)
        r=await pg.evaluate("()=>{ const R=MG.run, z=R.pz; return [R.mode, R.mv.length===z.mv.length, JSON.stringify(R.mv)===JSON.stringify(z.mv), R.turn===R.me, R.me===z.p, getComputedStyle(document.querySelector('#mgUI .c4Tm')).display, getComputedStyle(document.querySelector('#mgUI .c4PzTag')).display, document.querySelector('#mgUI .c4PzTag').textContent, R.board.children.length]; }")
        ok(r[0]=="puz" and r[1] and r[2] and r[3] and r[4] and r[5]=="none" and r[6]!="none" and "2번" in r[7], f"A 퍼즐 판이 놓인 채 시작 · 내 차례 · 시계 없음 · 「내 알 2번 남음」 {r[:8]}")
        await pg.screenshot(path=OUTD+"puzzle_pad.png")
        PLAYBAD = """()=>{ const R=MG.run, z=R.pz, L4=R.line4; const free=[0,1,2,3,4,5,6].filter(c=>R.bd[c].length<6);
            const nowin=free.filter(c=>{ const b=R.bd.map(x=>x.slice()); b[c].push(R.me); return !L4(b,c,b[c].length-1); });
            const pick=(R.pz.my===0 ? nowin.filter(c=>z.keys.indexOf(c)<0) : nowin)[0]; R.play(pick); return pick; }"""
        async def wait_me(n=60):
            for _ in range(n):
                st=await pg.evaluate("()=>[MG.run.over, MG.run.turn===MG.run.me, MG.run.falling]")
                if st[0] or (st[1] and not st[2]): return st
                await pg.evaluate(STEP, 4)
            return st
        async def fail_once():
            await pg.evaluate(PLAYBAD); await wait_me()
            if not await pg.evaluate("()=>MG.run.over"): await pg.evaluate(PLAYBAD)
            await pg.evaluate(STEP, 20)
            for _ in range(40):
                if await pg.evaluate("()=>MG.run.mode==='puz' && !MG.run.over && MG.run.pz.my===0"): break
                await pg.evaluate(STEP, 4)
        mv0=await pg.evaluate("()=>JSON.stringify(MG.run.pz.mv)")
        await fail_once()
        r=await pg.evaluate("(mv0)=>{ const R=MG.run; return [R.pz.tries, R.pz.hint, JSON.stringify(R.mv)===mv0, R.mode, !document.querySelector('#mgUI .puR')]; }", mv0)
        ok(r==[1,False,True,"puz",True], f"A 못 풀면 벌 없이 같은 판 다시 (결과 창 없음) {r}")
        await fail_once()
        r=await pg.evaluate("()=>{ const R=MG.run, h=R.board.children.find(o=>o.isMesh && o.geometry.type==='PlaneGeometry' && o.material.color && o.material.color.getHex()===0xfff27a); R.tick(.05); return [R.pz.tries, R.pz.hint, !!h && h.visible, h ? Math.abs(h.position.x - (R.pz.keys[0]-3)) < .01 : false, document.querySelector('#mgUI .c4Say').textContent]; }")
        ok(r[0]==2 and r[1] and r[2] and r[3] and "💡" in r[4], f"A 두 번 못 풀면 💡 이기는 칸이 반짝 {r}")
        await pg.evaluate(STEP, 6); await pg.screenshot(path=OUTD+"hint_pad.png")
        # 풀기: 이기는 첫 칸 → 봇 → 바로 이기는 칸
        await pg.evaluate("()=>MG.run.play(MG.run.pz.keys[0])"); await wait_me()
        r=await pg.evaluate("()=>{ const R=MG.run, L4=R.line4; if(R.over) return 'over-early'; for(let c=0;c<7;c++){ if(R.bd[c].length>=6) continue; const b=R.bd.map(x=>x.slice()); b[c].push(R.me); if(L4(b,c,b[c].length-1)){ R.play(c); return c; } } return 'no-win'; }")
        await pg.evaluate(STEP, 60)
        for _ in range(40):
            if await pg.evaluate("()=>!!document.querySelector('#mgUI .puR')"): break
            await pg.evaluate(STEP, 6)
        rr=await pg.evaluate("(c0)=>{ const el=document.querySelector('#mgUI .puR'), rec=JSON.parse(localStorage.getItem('hyeng_proto_c4r')||'{}'); return [!!el, el?el.innerText.replace(/\\s+/g,' '):'', TECO.coins()-c0, rec.pz===dayKey(), rec.pzn, MG.payLeft('c4')]; }", c0)
        ok(isinstance(r,int) and rr[0] and "퍼즐 성공" in rr[1] and rr[2]>0 and rr[3] and rr[4]==1 and rr[5]==2, f"A 이기는 칸 → 봇이 막아도 다음에 4줄 → 「퍼즐 성공」 · 🪙 +{rr[2]} · 기록 {r} {rr}")
        await pg.screenshot(path=OUTD+"solved_pad.png")
        # 같은 날 다시 풀면 상 없음 · 메뉴 카드 ✅
        await pg.evaluate("()=>{ document.querySelector('#mgUI .puR').remove(); MG.run.menuShow(); }"); await pg.wait_for_timeout(300)
        t=await pg.evaluate("()=>document.querySelector('#mgUI .c4Pz').innerText.replace(/\\s+/g,' ')")
        ok("풀었어요" in t, f"A 메뉴 카드 = ✅ 풀었어요 {t!r}")
        c1=await pg.evaluate("()=>TECO.coins()")
        await pg.evaluate("()=>{ MG.run.menuGo('puz'); }"); await pg.evaluate(STEP, 30)
        await pg.evaluate("()=>MG.run.play(MG.run.pz.keys[0])"); await wait_me()
        await pg.evaluate("()=>{ const R=MG.run, L4=R.line4; for(let c=0;c<7;c++){ if(R.bd[c].length>=6) continue; const b=R.bd.map(x=>x.slice()); b[c].push(R.me); if(L4(b,c,b[c].length-1)){ R.play(c); return; } } }")
        for _ in range(40):
            if await pg.evaluate("()=>!!document.querySelector('#mgUI .puR')"): break
            await pg.evaluate(STEP, 6)
        r=await pg.evaluate("(c1)=>[TECO.coins()-c1, MG.payLeft('c4'), (document.querySelector('#mgUI .puR')||{}).innerText||'']", c1)
        ok(r[0]==0 and r[1]==2 and "이미" in r[2], f"A 같은 날 두 번째는 상 없음 · 하루 판 수도 안 씀 {r[:2]}")
        # 휴대폰 화면 메뉴
        await pg.set_viewport_size({"width":390,"height":844}); await pg.evaluate("()=>{ document.querySelector('#mgUI .puR') && document.querySelector('#mgUI .puR').remove(); MG.run.menuShow(); }"); await pg.wait_for_timeout(600)
        r=await pg.evaluate("()=>{ const b=document.querySelector('#mgUI .c4Pz').getBoundingClientRect(), M=document.querySelector('#mgUI .puM'); return [Math.round(b.left), Math.round(b.right), Math.round(b.height), innerWidth]; }")
        ok(r[0]>=0 and r[1]<=r[3] and r[2]>=48, f"A 휴대폰 메뉴 카드 안 잘림 · 누르기 쉬움(48px+) {r}")
        await pg.screenshot(path=OUTD+"menu_phone.png")
        ok(not real_errs(errs), f"A 오류 0 {real_errs(errs)[:3]}")
        await ctx.close()

        # ══ B ⛏ 박자 고리 ══
        ctx=await br.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", route); await pg.goto(ORIGIN+"proto/house.html"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')).forEach(k=>localStorage.removeItem(k)); "+LEGACY_ROOM+" }")
        await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ HOUSE.go('village'); }"); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>HOUSE.go('mine')"); await pg.wait_for_timeout(1200)
        await pg.evaluate("()=>{ HOUSE.setPick(true); HOUSE.ffwd(13); HOUSE.regenMine(); }")
        HIT3 = """async ([i, gap])=>{ const t=HOUSE.oreType(i), m=()=>HOUSE.mats()[t]|0, a=m(); HOUSE.mineHit(i); const ring=!!document.querySelector('.mBeat');
            await new Promise(r=>setTimeout(r, gap)); const b=m(); HOUSE.mineHit(i); const c=m(); return [t, b-a, c-b, ring, HOUSE.mres().n[i]]; }"""
        base=lambda t: 2 if t=="stone" else 1
        r=await pg.evaluate(HIT3, [0, 10])
        ok(r[1]==base(r[0]) and r[2]==base(r[0]) and r[3] and r[4]==1, f"B 바로 또 누르면 그대로 (고리는 나옴) {r}")
        r=await pg.evaluate(HIT3, [1, 840])
        t=await pg.evaluate("()=>document.getElementById('toast').innerText")
        ok(r[1]==base(r[0]) and r[2]==base(r[0])+1 and r[4]==1 and "딱" in t, f"B 고리가 흰 원에 닿을 때(0.84초) = 💥 딱! 한 개 더 · 바위 횟수는 그대로 {r} {t!r}")
        r=await pg.evaluate(HIT3, [2, 1400])
        ok(r[2]==base(r[0]), f"B 늦게 누르면 그대로 (벌 없음) {r}")
        # 고리 사진 · 화면 안
        await pg.evaluate("()=>{ HOUSE.ffwd(13); HOUSE.regenMine(); HOUSE.mineHit(3); }"); await pg.wait_for_timeout(450)
        r=await pg.evaluate("()=>{ const e=document.querySelector('.mBeat'); if(!e) return null; const b=e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), innerWidth, innerHeight]; }")
        ok(r and 0<r[0]<r[2] and 0<r[1]<r[3], f"B 고리가 화면 안(바위 위) {r}")
        await pg.screenshot(path=OUTD+"mine_ring.png")
        await pg.wait_for_timeout(1400)
        ok(await pg.evaluate("()=>!document.querySelector('.mBeat')"), "B 고리는 저절로 사라짐")
        ok(not errs, f"B 오류 0 {errs[:3]}")
        await ctx.close()

        # ══ C 🐛 벌레 잡기 ══
        ctx=await br.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", fake); await pg.goto(ORIGIN+"proto/house.html?isle=1"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('BUG55')); localStorage.setItem('hyeng_nick','포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
        await pg.reload(); await pg.wait_for_timeout(2800)
        r=await pg.evaluate("""()=>{ for(let i=0;i<plotN;i++){ plots[i]={s:'carrot', g:0, wt:now(), le:now()}; } saveFarm(); let n=0, i=-1;
            for(let k=0;k<16 && i<0;k++){ i=plots.slice(0,plotN).findIndex((pl,j)=>plotBug(pl,j)); if(i<0){ HOUSE.ffwd(3); plots.forEach(pl=>{ if(pl.s){ pl.g=0; pl.wt=now(); pl.le=now(); } }); n++; } }
            const all=plots.slice(0,plotN).filter((pl,j)=>plotBug(pl,j)).length; return [i, n, all, plotN]; }""")
        i=r[0]
        ok(i>=0 and r[2]<r[3], f"C 자라는 밭 몇 칸에만 애벌레 (모두는 아님) {r}")
        r=await pg.evaluate("(i)=>{ checkPlots(); const P=scene.userData.plotG[i]; return [P.userData.st, plots[i].g]; }", i)
        ok(r[0].endswith("b"), f"C 애벌레가 밭 그림에 보임 {r}")
        r=await pg.evaluate("(i)=>{ const g0=plots[i].g||0; onPlot(i); const t=document.getElementById('toast').innerText; const g1=plots[i].g||0; return [Math.round((g1-g0)*100)/100, t, plotBug(plots[i],i), scene.userData.plotG[i].userData.st]; }", i)
        ok(abs(r[0]-1)<.05 and "애벌레" in r[1] and r[2] is False and not r[3].endswith("b"), f"C 누르면 잡음 → 쑥쑥 +1시간 · 그림에서 사라짐 {r}")
        r=await pg.evaluate("(i)=>{ const g0=plots[i].g||0; onPlot(i); return [Math.round(((plots[i].g||0)-g0)*100)/100, document.getElementById('toast').innerText]; }", i)
        ok(r[0]<.05 and "애벌레" not in r[1], f"C 같은 3시간엔 한 번만 (다시 누르면 보통 안내) {r}")
        r=await pg.evaluate("(i)=>{ saveFarm(); const L=JSON.parse(localStorage.getItem('hyeng_proto_plots')||'[]'); return [!!(L[i] && L[i].bug), L[i] && L[i].bug===bugSlot()]; }", i)
        ok(r==[True,True], f"C 잡은 기록 저장 (다시 열어도 같은 3시간엔 또 안 나옴) {r}")
        r=await pg.evaluate("""()=>{ plots[0]={s:'carrot', g:999, wt:0}; return [plotBug(plots[0],0), plotStage(plots[0])]; }""")
        ok(r==[False,"ripe"], f"C 다 자란 밭엔 애벌레 없음 {r}")
        ok(not errs, f"C 오류 0 {errs[:3]}")
        await ctx.close()
        await br.close()
    print("BAD:", len(bad)); sys.exit(1 if bad else 0)
if __name__=="__main__": asyncio.run(main())
