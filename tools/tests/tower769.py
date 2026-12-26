"""(v769) 🗼 하늘 타워 그림 · 어려움 — 사용자 12-26 「하늘타워하나씩 다 고쳐봐 그래픽부터해서 전부다」
   ① 그림을 입혀도 부딪힘(TW.S 의 min/max · 켜짐)은 그대로 — 새 탑 2 · 옛 탑 4 (그림 끔과 견줌)
   ② 입히다 난 오류 0 · 그리기 호출이 많지 않음 · 느린 기기용 세모 수
   ③ 층마다 트로피가 서 있지 않음 (꼭대기에만)
   ④ 새 면에 올라서면 카메라가 새 길 쪽으로 저절로 돎 · 손으로 돌리는 중이면 안 건드림
   ⑤ 그림 파일을 못 받아도 들어가짐 (예전 모습)
   ⑥ 고르는 창: 그림 카드 · 글씨가 창 밖으로 안 나감 (패드 · 휴대폰)
   ⑦ 다시 지어도 그물이 쌓이지 않음 · 나가면 하늘·섬이 숨음
   ⑧ 박자 발판: 꺼지기 전에 0.25초 더 버팀 · 이번 주 33~35층을 보통 아이 봇이 넘을 수 있음"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from tower2_754 import boot, BOTJS
from playwright.async_api import async_playwright

ENTER = "(m)=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{}})); HOUSE.setWx(false); HOUSE.TW.seed='2026-12-26'; HOUSE.TW.t2wind='calm'; HOUSE.twEnterGo(m); }"
FP = """(m)=>{ const f=()=>{ HOUSE.twBuild(m); return HOUSE.TW.S.map(s=>[s.kind, s.on?1:0].concat(s.min&&isFinite(s.min.x)?[s.min.x,s.min.y,s.min.z,s.max.x,s.max.y,s.max.z].map(v=>v.toFixed(3)):[]).join(',')).join('|'); };
  T2ART.on=false; const a=f(); T2ART.on=true; const b=f(); const bad=HOUSE.TW.S.filter(s=>s.mesh && s.mesh.userData.art).length; return {same:a===b, n:HOUSE.TW.S.length, art:bad, err:T2ART.err||0, ms:T2ART.ms}; }"""

async def waitT(pg, m):
    for _ in range(120):
        if await pg.evaluate("(m)=>HOUSE.place()==='tower' && HOUSE.TW.on && HOUSE.TW.mode===m && HOUSE.TW.S.length>5", m): return True
        await pg.wait_for_timeout(200)
    return False

async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx, pg, errs = await boot(br, 820, 1180); E = pg.evaluate
        # ⑥ 고르는 창
        await E("()=>towerAsk()"); await pg.wait_for_timeout(900)
        q = "()=>{ const L=['tw2Go','twK','twS'].map(i=>document.getElementById(i)); const W=innerWidth; return {img:L.map(b=>{ const i=b&&b.querySelector('img'); return i?i.naturalWidth:0; }), fit:L.every(b=>{ const r=b.getBoundingClientRect(); return r.left>=0 && r.right<=W && [...b.querySelectorAll('span,b,small,i')].every(e=>{ const q=e.getBoundingClientRect(); return q.left>=r.left-1 && q.right<=r.right+1; }); }), h:L.map(b=>Math.round(b.getBoundingClientRect().height))}; }"
        r = await E(q); ok(min(r["img"]) > 100, f"⑥ 그림 카드 셋 {r['img']}"); ok(r["fit"] and min(r["h"]) >= 48, f"⑥ 패드: 글씨가 카드 안 · 누르기 충분 {r['h']}")
        await pg.set_viewport_size({"width": 360, "height": 740}); await pg.wait_for_timeout(500); r = await E(q); ok(r["fit"], f"⑥ 휴대폰 360: 글씨가 카드 안 {r['h']}")
        await pg.set_viewport_size({"width": 820, "height": 1180}); await E("()=>document.getElementById('info').classList.remove('on')")
        # 새 탑
        await E(ENTER, "t2c"); ok(await waitT(pg, "t2c"), "새 탑에 들어감"); await pg.wait_for_timeout(800)
        r = await E("()=>[!!window.T2ART, T2ART.err||0, HOUSE.TW.t2.isl.filter(Boolean).length, HOUSE.TW.t2.isl.filter(m=>m&&m.visible).length]"); ok(r == [True, 0, 2, 1], f"② 들어갈 때 1·2구역만 입힘 · 지금 구역 섬만 보임 {r}")
        # ④ 카메라
        r = await E("""async()=>{ const T=HOUSE.TW; const go=f=>{ const c=T.cps[f]; T.p.set((c.min.x+c.max.x)/2, c.max.y+.05, (c.min.z+c.max.z)/2); T.v.set(0,0,0); }; const d=(a,b)=>Math.abs(((a-b+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI);
          T.dragAt=0; const y0=T.yaw; go(1); await new Promise(r=>setTimeout(r,2200)); const a=[T.cp, +d(T.yaw,y0).toFixed(2)]; T.dragAt=performance.now()+3000; const y1=T.yaw; go(2); await new Promise(r=>setTimeout(r,1500)); return a.concat([T.cp, +d(T.yaw,y1).toFixed(2)]); }""")
        ok(r[0] == 1 and abs(r[1]-1.57) < .15, f"④ 새 면에 올라서면 카메라가 90도 돎 {r[:2]}"); ok(r[2] == 2 and r[3] < .05, f"④ 손으로 돌리는 중이면 그대로 {r[2:]}")
        await E(BOTJS)
        r = await E("""async()=>{ const T=HOUSE.TW; let mx=0; for(const f of [0,1,6,12]){ TW2.padSpawn(f,true); for(let i=0;i<8;i++){ await new Promise(r=>setTimeout(r,150)); mx=Math.max(mx, faded.size); } } return mx; }"""); ok(r == 0, f"④ 한 층이 통째로 반투명해지지 않음 (마을 가림 처리 {r})")
        # ② 그리기 · ⑦ 쌓임
        mx = [0, 0]
        for f in (0, 5, 12, 22, 31, 38):
            r = await E("""(f)=>{ T2BOT({mode:'t2c',seed:'2026-12-26',wind:'calm',from:f,to:f+1,max:1.2,keep:true}); const T=HOUSE.TW; T.on=true; T.fin=false; renderer.info.autoReset=false; renderer.info.reset(); renderer.render(scene,camera); const i=renderer.info.render, o=[i.calls,i.triangles]; renderer.info.autoReset=true; return o; }""", f); mx = [max(mx[0], r[0]), max(mx[1], r[1])]
        ok(mx[0] <= 170 and mx[1] <= 190000, f"② 가장 무거운 층: 그리기 {mx[0]}번 · 세모 {mx[1]}"); ok(await E("()=>T2ART.err||0") == 0, "② 입히다 난 오류 0 (네 구역)")
        r = await E("()=>{ const L=[]; for(let i=0;i<4;i++){ HOUSE.twBuild('t2c'); renderer.render(scene,camera); L.push(renderer.info.memory.geometries); } return L; }"); ok(r[3]-r[1] < 30, f"⑦ 다시 지어도 그물이 안 쌓임 {r}")
        # ① 부딪힘 그대로
        for m in ("t2c", "t2p", "easy", "hard", "sky", "kid"):
            r = await E(FP, m); ok(r["same"] and r["err"] == 0 and r["art"] > 5, f"① {m}: 부딪힘 상자 {r['n']}개 그대로 · 입힌 것 {r['art']} · 오류 {r['err']} · {r['ms']}ms")
            if m in ("easy", "sky"):
                c = await E("()=>HOUSE.TW.cps.filter(s=>s.trophy).length"); ok(c == 1, f"③ {m}: 트로피는 꼭대기에만 ({c})")
        # ⑧ 박자 · 어려운 층
        r = await E("""()=>{ T2BOT({mode:'t2c',seed:'2026-12-26',wind:'calm',from:0,to:0,max:.01}); const T=HOUSE.TW, Q=T.t2, bt=Q.beats[0]; T2BOT({mode:'t2c',seed:'2026-12-26',wind:'calm',from:bt.fl,to:bt.fl,max:.01,keep:true}); T.on=true; let both=0, one=0; for(let i=0;i<260;i++){ HOUSE.twStep(1/90); const n=bt.L.filter(s=>s.on).length; if(n===bt.L.length) both++; else if(n) one++; } return [both,one]; }""")
        ok(r[0] > 20 and r[1] > r[0], f"⑧ 박자가 바뀔 때 잠깐 둘 다 켜짐 {r}")
        r = await E("""()=>{ const L=(()=>{ T2BOT({mode:'t2c',seed:'2026-12-26',wind:'calm',from:0,to:0,max:.01}); return HOUSE.TW.t2.lanes.find(l=>l.k==='sweep3'); })(); let w=0; for(let i=0;i<10;i++){ const q=T2BOT({mode:'t2c',seed:'2026-12-26',wind:'calm',from:L.f0,to:L.f1+1,max:90,rnd:11+i*7,kid:{e:.35,lag:.12,aim:.15},stopFall:true}); if(HOUSE.TW.cp>=L.f1+1 || q.done || q.ok) w++; } return [L.f0,L.f1,w]; }""")
        ok(r[2] >= 3, f"⑧ {r[0]+1}~{r[1]+1}층(세 바늘 + 박자)을 보통 아이 봇이 10번에 {r[2]}번 (전 1번쯤)")
        await E("()=>{ HOUSE.TW.bot=false; }"); await E("()=>{ try{ twLeave(); }catch(e){} }"); await pg.wait_for_timeout(2500)
        r = await E("()=>[HOUSE.place(), !!(window.towerG && towerG.visible)]"); ok(r[0] != "tower", f"⑦ 나가기 {r}")
        ok(not real_errs(errs), f"페이지 오류 없음 {real_errs(errs)[:2]}"); await ctx.close()
        # ⑤ 그림 파일을 못 받음
        ctx, pg, errs = await boot(br, 820, 1180)
        async def no(route): await route.abort()
        await pg.route("**/proto/tower2-art.js*", no); await pg.evaluate(ENTER, "t2c"); a = await waitT(pg, "t2c"); r = await pg.evaluate("()=>[!!window.T2ART, HOUSE.TW.S.length]"); ok(a and not r[0] and r[1] > 100, f"⑤ 그림 파일 없이도 새 탑에 들어감 {r}")
        await pg.evaluate("()=>{ try{ twLeave(); }catch(e){} }"); await pg.wait_for_timeout(2500); await pg.evaluate(ENTER, "kid"); ok(await waitT(pg, "kid"), "⑤ 그림 파일 없이도 쉬움 탑에 들어감"); ok(not real_errs(errs), f"⑤ 오류 없음 {real_errs(errs)[:2]}")
        await br.close()
    print("전체 통과 (하늘 타워 그림 v769)" if not bad else f"BAD: {len(bad)}")
    sys.exit(1 if bad else 0)

asyncio.run(main())
