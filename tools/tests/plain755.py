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
        # (v757) A 🧩 오늘의 퍼즐 → 퍼즐 길 로 바뀜 = plain757 A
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
