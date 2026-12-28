"""(v754) ☁️ 새 하늘 타워 — 새 모드 (옛 쉬움·어려움·도전·유치부 탑은 그대로)
사용자: 「1번은 2단계까지 2번은 새로운 신규모드로 도입하자」 · 정한 것: 떨어지면 구역 쉼터부터 + 구름 방울 · 시간 제한 없음(목표 시간 안이면 별) ·
        한 주 같은 탑에 바람만 날마다 · 점프 간격은 점프의 70~95% · 함정 하나를 긴 길에서 3~6번 · 사라지는 발판 0.6초 · 역피라미드(1구역 10m → 꼭대기 34m)
  ① 짓기 (여러 주 · 도전/연습): 층 수 · 역피라미드 · 칸마다 함정 2개 이상(대부분 3개 이상) · 면 끝 1.6m 비움 · len()=make() 길이 ·
     발판끼리 겹침 없음 · 별 받침이 길과 안 겹침 · 쉼터 구름판 밑 = 아래 네 면 어디서 뛰어도 머리 안 닿음(≥2.95) · 작전 6가지 · 깜짝 함정 7가지 모두 나옴
  ② 점프: 톡 = 낮게 · 꾹 = 높게 · 틈 = 꾹 점프 거리의 70~95%
  ③ 🌀 빙글 막대: 막대 둘 사이 기다리는 자리 ≥ 0.8m · 꼬기(두 막대) 높은 막대는 가운데가 비어 있음
  ④ 똑똑한 선수: 도전 1주 완주 · 연습 완주 · 옆바람 구역 하나 · 막힘 0
  ⑤ 점프만 누르는 선수: 박자 함정 칸(막대·레이저·공·바늘) 한 번에 깨기 ≤ 30% · 똑똑한 선수는 ≥ 60%
  ⑥ 성능: 꼭대기에서 내려다봐도 그리기 호출 ≤ 600 (구역만 그림)
  ⑦ 화면: 고르기 · HUD · 떨어짐 · 결과 (휴대폰·패드) · 페이지 오류 0
  ⑧ 옛 하늘 타워 그대로 (sky 짓기 · TW.t2 없음)"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

_D = os.path.dirname(os.path.abspath(__file__))
BOTJS = open(os.path.join(_D, "nwplay.js"), encoding="utf-8").read() + "\n" + open(os.path.join(_D, "t2bot.js"), encoding="utf-8").read()   # (v773) 41층부터는 새 기믹 선수가 같이
WEEKS = ["2026-12-17", "2027-01-07", "2027-02-04", "2027-03-11"]

async def boot(br, W, H):
    ctx = await br.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, is_mobile=True, has_touch=True, service_workers="block")
    pg = await ctx.new_page(); pg.set_default_timeout(900000); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html"); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_proto_baitok','1'); }")
    await pg.reload(); await pg.wait_for_timeout(2500)
    return ctx, pg, errs

async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "FAIL ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        ctx, pg, errs = await boot(br, 400, 600); E = pg.evaluate
        await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{}})); HOUSE.setWx(false); HOUSE.TW.seed='2026-12-17'; HOUSE.twEnterGo('t2c'); }")
        for _ in range(100):
            if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(600); await E(BOTJS)

        # ① 짓기
        r = await E("""(WK)=>{ const out={n:{}, R:[], lanes:[], over:[], lenBad:[], ov:[], star:[], shel:[], strat:{}, sur:{}}; const {E:EE,ST,XS,FR}=TW2;
            let sd=1; const Rn=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
            for(const m of ['t2c','t2p']) for(const wk of WK){ T2BOT({mode:m, seed:wk, from:0, to:0, max:0.01}); const T=HOUSE.TW, Q=T.t2; out.n[m]=Q.n;
              if(m==='t2c' && wk===WK[0]) out.R=[0,10,20,30,39].map(f=>+FR(f).R.toFixed(2));
              Q.lanes.forEach(L=>{ out.lanes.push(L.items.length); }); Q.fEnd.forEach((e,f)=>{ if(e && e[0]>e[1]+0.01) out.over.push([wk,m,f]); });
              Q.tags.forEach(t=>{ if(t.v!=null) out.strat[t.k]=1; }); Q.sur.forEach(x=>{ out.sur[x.k]=1; });
              const S=Q.Sall.filter(s=>s.min && s.max && s.onRt && s.kind!=='cp' && !s.t2sh && !s.hw);
              for(let i=0;i<S.length;i++) for(let j=i+1;j<S.length;j++){ const a=S[i], b=S[j]; if(Math.abs((a.rti||0)-(b.rti||0))<=1) continue; const ox=Math.min(a.max.x,b.max.x)-Math.max(a.min.x,b.min.x), oy=Math.min(a.max.y,b.max.y)-Math.max(a.min.y,b.min.y), oz=Math.min(a.max.z,b.max.z)-Math.max(a.min.z,b.min.z); if(ox>0.12 && oy>0.05 && oz>0.12) out.ov.push([wk,m,a.fl,b.fl]); }
              const SP=Q.Sall.filter(s=>s.starPad); SP.forEach(st=>{ if(Q.Sall.some(s=>s!==st && s.min && s.onRt && s.max.y>st.min.y-1.2 && s.min.y<st.max.y+2.2 && s.max.x>st.min.x && s.min.x<st.max.x && s.max.z>st.min.z && s.min.z<st.max.z)) out.star.push([wk,m,st.fl]); });
              Object.keys(Q.shelters).forEach(f=>{ f=+f; const pl=Q.Sall.filter(s=>s.t2sh && s.fl===f-1 || s.t2sh && s.fl===f); const bot=Math.min(...Q.Sall.filter(s=>s.t2sh).filter(s=>Math.abs(s.max.y-T.cps[f].max.y)<0.01).map(s=>s.min.y)); let hi=-99; Q.Sall.forEach(s=>{ if(s.onRt && s.kind!=='cp' && s.fl>=f-4 && s.fl<f) hi=Math.max(hi, s.max.y); }); out.shel.push(+(bot-hi).toFixed(2)); }); }
            for(const [nm,obj] of [['E',EE],['ST',ST],['XS',XS]]) for(const k of Object.keys(obj)) for(let z=0;z<4;z++) for(let ph=0;ph<(nm==='E'?3:1);ph++){ let mx=-1; for(let t=0;t<6;t++){ const f=z*10+5, W={F:FR(f), v:5, y:300+t*0.01, z, R:Rn, f, wf:1}; obj[k].make(W, ph); mx=Math.max(mx, W.v-5); } const L=obj[k].len(z,ph); if(mx>L+0.01) out.lenBad.push([nm,k,z,ph,+L.toFixed(2),+mx.toFixed(2)]); }
            return out; }""", WEEKS)
        ok(r["n"].get("t2c") == 80 and r["n"].get("t2p") == 20, f"① 도전 80층 · 연습 20층 {r['n']}")
        ok(abs(r["R"][0] - 5) < 0.01 and r["R"][-1] > 16.5 and all(a < b for a, b in zip(r["R"], r["R"][1:])), f"① 역피라미드 반지름 (1층 10m → 꼭대기 ~34m) {r['R']}")
        ok(min(r["lanes"]) >= 2 and sum(1 for x in r["lanes"] if x >= 3) >= 0.8 * len(r["lanes"]), f"① 칸마다 함정 2개 이상 · 80% 이상은 3개 이상 (v769 기믹이 길어짐) (min {min(r['lanes'])} · {len(r['lanes'])}칸)")
        ok(not r["over"] and not r["lenBad"], f"① 면 끝 1.6m 비움 {r['over'][:4]} · len()=make() {r['lenBad'][:4]}")
        ok(not r["ov"] and not r["star"], f"① 길 발판끼리 겹침 {r['ov'][:4]} · 별 받침 겹침 {r['star'][:4]}")
        ok(min(r["shel"]) >= 2.95, f"① 쉼터 구름판 밑 머리 높이 ≥ 2.95 (점프 머리 2.81) {sorted(set(r['shel']))}")
        ok(set(r["strat"]) >= {"fork", "windR", "color", "hole", "seesaw", "beat", "hole2"} and len(r["sur"]) == 7, f"① 작전 {sorted(r['strat'])} · 깜짝 함정 {sorted(r['sur'])}")

        # ② 점프 (톡 · 꾹) · 틈
        r = await E("""()=>{ const H=HOUSE, T=H.TW; T2BOT({mode:'t2c', seed:'2026-12-17', from:0, to:0, max:0.01}); const s=T.cps[0], c=[(s.min.x+s.max.x)/2,(s.min.z+s.max.z)/2];
            const hop=(hold)=>{ T.p.set(c[0], s.max.y, c[1]); T.v.set(0,0,0); T.onG=true; T.gnd=s; T.inp.x=T.inp.y=0; T.buf=0.16; T.jh=hold?1:0; let top=0; for(let i=0;i<90;i++){ if(!hold && i===1) T.jh=0; H.twStep(1/90); top=Math.max(top, T.p.y-s.max.y); } T.jh=0; return +top.toFixed(2); };
            return [hop(false), hop(true), TW2.GAP, TW2.JMAX]; }""")
        ok(0.9 < r[0] < 1.15 and 1.55 < r[1] < 1.75, f"② 톡 = 낮게 {r[0]}m · 꾹 = 높게 {r[1]}m")
        ok(all(0.68 * 3.62 <= g <= 0.96 * 3.62 for g in r[2]), f"② 틈 = 점프(3.62m)의 70~95% {r[2]}")

        # ③ 빙글 막대 기다리는 자리 · 꼬기 가운데 빔
        r = await E("""()=>{ const res=[]; for(const wk of ['2027-01-07','2027-01-14','2027-02-11']){ T2BOT({mode:'t2c', seed:wk, from:0, to:0, max:0.01}); const Q=HOUSE.TW.t2; const SP=Q.Sall.filter(s=>s.kind==='spin'); const lo=SP.filter(s=>!s.r0), hi=SP.filter(s=>s.r0);
              for(let i=0;i<lo.length;i++) for(let j=i+1;j<lo.length;j++){ const a=lo[i], b=lo[j]; if(Math.abs(a.y0-b.y0)>0.05) continue; const d=Math.hypot(a.c[0]-b.c[0], a.c[1]-b.c[1]); if(d>0.1 && d<7) res.push(+(d-a.len-b.len-2*(0.09+0.24)).toFixed(2)); }
              res.push(hi.every(s=>s.r0>=0.7) ? 'hollow' : 'solid'); } return res; }""")
        gaps = [x for x in r if isinstance(x, float)]
        ok(gaps and min(gaps) >= 0.8 and "solid" not in r, f"③ 🌀 막대 둘 사이 안전 자리 ≥ 0.8m {sorted(set(gaps))[:4]} · 높은 막대 가운데 빔 {r.count('hollow')}주")

        # ④ 똑똑한 선수
        r = await E("""()=>{ const a=T2BOT({mode:'t2c', seed:'2027-02-04', max:1500}), b=T2BOT({mode:'t2p', seed:'2027-01-14', max:800}), c=T2BOT({mode:'t2c', seed:'2027-03-11', wind:'side', from:20, to:30, max:400});
            const f=x=>[x.fin||x.ok, x.t, x.falls, x.stuck.length]; return [f(a), f(b), f(c)]; }""")
        ok(r[0][0] and r[0][3] == 0 and r[0][2] <= 3 and r[0][1] < 1200, f"④ 도전 80층 완주 (시간 {r[0][1]}초 · 떨어짐 {r[0][2]} · 막힘 {r[0][3]})")
        ok(r[1][0] and r[1][3] == 0 and r[1][2] <= 2, f"④ 연습 20층 완주 {r[1]}")
        ok(r[2][0] and r[2][3] == 0 and r[2][2] <= 3, f"④ 옆바람 3구역(21~30층) {r[2]}")

        # ⑤ 점프만 누르는 선수 vs 똑똑한 선수 (박자 함정 칸 · 한 번에 깨기)
        r = await E("""()=>{ const out={}; for(const sd of ['2027-01-14','2027-03-11']){ T2BOT({mode:'t2c', seed:sd, from:0, to:0, max:0.01}); const lanes=HOUSE.TW.t2.lanes.filter(L=>['spinner','laser','pend','sweep','sweep3'].includes(L.k)).map(L=>({k:L.k, f0:L.f0, f1:L.f1}));
              for(const L of lanes){ let cd=0, cs=0; for(let i=1;i<=8;i++){ const r=T2BOT({mode:'t2c', seed:sd, from:L.f0, to:L.f1+1, max:120, dumb:true, rnd:i, clk:i*3.7, stopFall:true}); if(r.ok && !r.ev.length) cd++; }
                for(let i=1;i<=3;i++){ const r=T2BOT({mode:'t2c', seed:sd, from:L.f0, to:L.f1+1, max:240, rnd:i, clk:i*3.7, stopFall:true}); if(r.ok && !r.ev.length) cs++; }
                const o=out[L.k]=out[L.k]||[0,0,0,0]; o[0]+=cd; o[1]+=8; o[2]+=cs; o[3]+=3; } } return out; }""")
        dumb = sum(v[0] for v in r.values()) / max(1, sum(v[1] for v in r.values())); smart = sum(v[2] for v in r.values()) / max(1, sum(v[3] for v in r.values()))
        ok(dumb <= 0.30 and smart >= 0.6, f"⑤ 점프만 누르는 선수 {dumb:.0%} · 똑똑한 선수 {smart:.0%} (한 번에 깨기) {r}")

        # ⑥ 성능 — 꼭대기에서 내려다보기
        r = await E("""()=>{ const H=HOUSE, T=H.TW, cam=H.camera; T2BOT({mode:'t2c', seed:'2026-12-17', from:0, to:0, max:0.01});
            const look=(f, up, back, down)=>{ TW2.padSpawn(f, true); const p=T.p, dx=p.x-H.TWC, dz=p.z-H.TWC, d=Math.hypot(dx,dz)||1; cam.position.set(p.x+dx/d*back, p.y+up, p.z+dz/d*back); cam.lookAt(p.x-dx/d*2, p.y-down, p.z-dz/d*2); cam.updateMatrixWorld();
              renderer.info.autoReset=false; renderer.info.reset(); renderer.render(scene, cam); const c=renderer.info.render.calls; renderer.info.autoReset=true; return c; };
            return [look(40, 4, 6, 30), look(30, 4, 6, 20), look(0, 2.5, 6, 0)]; }""")
        ok(max(r) <= 600, f"⑥ 그리기 호출 — 꼭대기에서 내려다보기 {r[0]} · 31층 {r[1]} · 1층 {r[2]} (≤ 600)")
        errs0 = list(errs); await ctx.close()

        # ⑦ 화면 (휴대폰 · 패드)
        for W, H, tag in [(390, 844, "phone"), (820, 1180, "pad")]:
            ctx, pg, errs = await boot(br, W, H); E = pg.evaluate
            await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{lid:2},ti:{0:1}})); }")
            await E("()=>HOUSE.TW2need().then(()=>TW2.ask())"); await pg.wait_for_timeout(700)
            sel = await E("()=>{ const s=document.getElementById('t2Sel'); return !!s && getComputedStyle(s).display!=='none' && !!document.getElementById('t2Go'); }")
            await E("()=>document.getElementById('t2Go').click()")
            for _ in range(100):
                if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"): break
                await pg.wait_for_timeout(200)
            await pg.wait_for_timeout(1200)
            hud = await E("()=>{ const h=document.getElementById('t2H'); if(!h) return null; const b=h.getBoundingClientRect(); return [getComputedStyle(h).display!=='none', Math.round(b.width)]; }")
            await E("()=>TW2.die('🔥')"); await pg.wait_for_timeout(300)
            await E("()=>{ const T=HOUSE.TW.t2; T.zt=[200,260,310,420]; T.zf=[0,1,2,4]; HOUSE.TW.t0=performance.now()-590000; TW2.win(); }"); await pg.wait_for_timeout(1500)
            res = await E("()=>{ const r=document.getElementById('t2Res'); return !!r && getComputedStyle(r).display!=='none' && r.getBoundingClientRect().height>100; }")
            await pg.screenshot(path=f"/tmp/tower2_754_res_{tag}.png")
            ok(sel and hud and hud[0] and res and not errs, f"⑦ {tag}: 고르기 {sel} · HUD {hud} · 결과 {res} · 오류 {errs[:2]}")
            await ctx.close()

        # ⑧ 옛 하늘 타워
        ctx, pg, errs = await boot(br, 400, 600); E = pg.evaluate
        r = await E("()=>{ const T=HOUSE.TW; T.seed='2026-12-17'; HOUSE.twBuild('sky'); const a=[T.cps.length, !!T.t2, T.S.length]; HOUSE.twBuild('kid'); return a.concat([T.cps.length, !!T.t2]); }")
        ok(r[0] > 30 and not r[1] and not r[4] and r[3] > 5, f"⑧ 옛 하늘 타워 그대로 (sky 깃발 {r[0]} · kid {r[3]} · 새 탑 꺼짐) {r}")
        await ctx.close(); await br.close()
        ok(not errs0, f"페이지 오류 0 {errs0[:3]}")
    print("\n" + ("ALL OK" if not bad else f"{len(bad)} FAIL"))
    sys.exit(1 if bad else 0)

if __name__ == "__main__": asyncio.run(main())
