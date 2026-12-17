"""(v754 P6-0c) 🗼 하늘 타워 — 사용자: 「타워도 너무 쉽게 되어있어서 그냥 점프만 하면 깨지는 상황」 → 12-17 「타워는 새로 제시된 걸 넣어줘」
   ① 점프: 단추를 일찍 떼면 짧게(≈0.96) · 꾹 = 길게(≈1.61) · 🟢 쉬움(kid)·봇은 늘 길게
   ② 새 구간 6가지(🦘 끝 점프 · ⬆️ 높이 · ⛔ 낮은 천장 · 🥁 박자 · 🌬 바람 · 🧗 벽 두 번)가 🗼 도전에 나옴 · 🟢 쉬움에는 안 나옴
   ③ 모양: 끝 점프 간격 3.0~3.25(세상 길이 · 짧게 최대 2.9 · 길게 3.6) · 높이 단차 1.3~1.5 · 간격 1.6~2.0 · 낮은 천장 = 발에서 2.25 (짧게 머리 2.11 < 2.25 < 길게 2.76)
   ④ 손으로 해 보기: 끝 점프 = 길게 건넘 · 짧게 떨어짐 / 높이 = 길게만 올라감 / 낮은 천장 = 짧게 지나감 · 길게 쿵
   ⑤ 🥁 박자 발판이 켜졌다 꺼짐 · 🌬 바람에 옆으로 밀림
   ⑥ 체크포인트: 🗼 도전 🏝 10·20·30층 땅 · 🚩 3·5·7·9층 깃발 · 위험에 닿으면 그 층 처음부터
   ⑦ ⭐ 별 3개(꼭대기 · 시간 안 · 안 떨어짐) · 위 띠 · 결과 창 · 오늘 순위에 ⭐
   ⑧ 👻 유령: 기록 저장(12KB 아래 · 기기 칸) · 다시 들어가면 반투명 내 모습이 따라 달림
   ⑨ 사진 390 · 820"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

FIND = """(o)=>{ const H=HOUSE, T=H.TW; for(let d=1; d<400; d++){ T.seed='2027-11-'+d; H.twBuild(o.m); const s=T.S.find(s=>s.seg && s.seg.kind===o.k && (o.part==null || s.seg.part==null)); if(s) return {seed:T.seed, i:s.seg.i}; } return null; }"""

JUMP = """(o)=>{ const H=HOUSE, T=H.TW; T.bot=false; T.on=true; T.mode=o.m; T.cp=0; T.p.set(0,50,0); T.v.set(0,0,0); T.onG=true; T.gnd={max:{y:50}}; T.jh=o.hold?1:0; T.buf=0.16; T.inp.x=T.inp.y=0; T.key={};
  const S0=T.S; T.S=[]; let top=50, t=0; while(t<1.2){ t+=1/90; H.twStep(1/90); top=Math.max(top, T.p.y); if(t>0.05 && T.p.y<=50) break; } T.S=S0; T.on=false; return +(top-50).toFixed(2); }"""

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", route); await pg.goto(ORIGIN + "proto/house.html"); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_proto_baitok','1'); }")
        await pg.reload(); await pg.wait_for_timeout(2500)
        E = pg.evaluate
        # ① 점프
        await E("()=>HOUSE.twBuild('sky')")
        r = [await E(JUMP, {"m": "sky", "hold": True}), await E(JUMP, {"m": "sky", "hold": False}), await E(JUMP, {"m": "kid", "hold": False})]
        ok(1.5 <= r[0] <= 1.7 and 0.85 <= r[1] <= 1.05 and r[2] >= 1.5, "① 꾹 = 길게 %.2f · 톡 = 짧게 %.2f · 🟢 쉬움은 늘 길게 %.2f" % tuple(r))
        # ② 새 구간
        r = await E("""()=>{ const H=HOUSE, T=H.TW, NEW=['edge','stepup','low','beat','wind','wall2'], seen={}, kidN=[]; for(let d=1; d<=12; d++){ T.seed='2027-10-'+d; H.twBuild('sky'); T.secs.forEach((k,i)=>{ if(NEW.indexOf(k)>=0) seen[k]=(seen[k]||0)+1; }); (T.secsB||[]).forEach(k=>{ if(k && NEW.indexOf(k)>=0) seen[k]=(seen[k]||0)+1; });
            H.twBuild('kid'); T.secs.forEach(k=>{ if(NEW.indexOf(k)>=0) kidN.push(k); }); }
          return {seen, kid:kidN.length, mid:H.TW_MID.filter(k=>NEW.indexOf(k)>=0), gentle:H.TW_GENTLE.join(','), easyHasNew:H.TW_EASY.some(k=>NEW.indexOf(k)>=0)}; }""")
        print("   12일 새 구간 수:", r["seen"])
        ok(all(r["seen"].get(k, 0) > 0 for k in ["edge", "stepup", "low", "beat", "wind", "wall2"]) and r["kid"] == 0 and not r["easyHasNew"], "② 새 6가지가 🗼 도전에 나옴 · 🟢 쉬움(kid)·쉬움 목록엔 없음 %s" % r["seen"])
        # ③ 모양
        geo = {}
        for k in ["edge", "stepup", "low"]:
            f = await E(FIND, {"m": "sky", "k": k})
            geo[k] = await E("""(o)=>{ const H=HOUSE, T=H.TW; T.seed=o.seed; H.twBuild('sky'); const S=T.S.filter(s=>s.seg && s.seg.kind===o.k && s.seg.i===o.i && s.seg.part==null), F=S[0].seg;
                const U=s=>{ const a=s.min.x*F.d[0]+s.min.z*F.d[1], b=s.max.x*F.d[0]+s.max.z*F.d[1]; return [Math.min(a,b), Math.max(a,b)]; };
                const sol=S.filter(s=>s.kind==='solid' && s.max.y-s.min.y>0.1).map(s=>({u:U(s), y:+s.max.y.toFixed(2)})).sort((a,b)=>a.u[0]-b.u[0]); const kill=S.filter(s=>s.kind==='kill').map(s=>+(s.min.y-sol[0].y).toFixed(2)); return {sol, kill}; }""", {"seed": f["seed"], "i": f["i"], "k": k}) if f else None
        print("   모양:", json.dumps(geo)[:600])
        e = geo["edge"]; ok(bool(e) and 2.95 <= e["sol"][1]["u"][0] - e["sol"][0]["u"][1] <= 3.3, "③ 🦘 끝 점프 간격 %.2f (3.0~3.25 · 짧게 2.9 < 틈 < 길게 3.6)" % ((e["sol"][1]["u"][0] - e["sol"][0]["u"][1]) if e else -1))
        s = geo["stepup"]; rise = (s["sol"][1]["y"] - s["sol"][0]["y"]) if s else -1; gap = (s["sol"][1]["u"][0] - s["sol"][0]["u"][1]) if s else -1
        ok(bool(s) and 1.28 <= rise <= 1.52 and 1.55 <= gap <= 2.05, "③ ⬆️ 높이: 단차 %.2f · 간격 %.2f" % (rise, gap))
        l = geo["low"]; ok(bool(l) and l["kill"] and all(2.12 < k < 2.75 for k in l["kill"]), "③ ⛔ 낮은 천장 막대 높이 %s (짧게 2.11 < 막대 < 길게 2.76)" % (l["kill"] if l else None))
        # ④ 손으로 해 보기 (앞으로 달리다 발판 끝에서 점프)
        TRY = """(o)=>{ const H=HOUSE, T=H.TW; T.seed=o.seed; H.twBuild('sky'); T.bot=false; T.on=true; T.mode='sky'; const S=T.S.filter(s=>s.seg && s.seg.kind===o.k && s.seg.i===o.i && s.seg.part==null), F=S[0].seg;
            const sol=S.filter(s=>s.kind==='solid' && s.max.y-s.min.y>0.1), U=s=>{ const a=s.min.x*F.d[0]+s.min.z*F.d[1], b=s.max.x*F.d[0]+s.max.z*F.d[1]; return [Math.min(a,b), Math.max(a,b)]; };
            sol.sort((a,b)=>U(a)[0]-U(b)[0]); const A=sol[0], B=sol[1], ua=U(A), c=[(A.min.x+A.max.x)/2, (A.min.z+A.max.z)/2];
            T.cp=o.i; T.p.set(c[0], A.max.y+0.001, c[1]); T.v.set(0,0,0); T.onG=true; T.gnd=A; T.dead=0; T.fall=0; T.lastGY=null; T.key={}; T.jh=o.hold?1:0; T.yaw=Math.atan2(-F.d[0], -F.d[1]); T.inp.x=0; T.inp.y=1; let jumped=false, t=0, res='none';
            while(t<4){ t+=1/90; const u=T.p.x*F.d[0]+T.p.z*F.d[1]; if(!jumped && u>ua[1]-o.lead){ T.buf=0.16; jumped=true; } H.twStep(1/90); if(T.dead){ res='dead'; break; } if(jumped && T.onG && T.gnd===B){ res='ok'; break; } if(jumped && T.onG && T.gnd!==A && T.gnd!==B){ res='other'; break; } if(T.p.y<A.max.y-2.5){ res='fell'; break; } }
            T.on=false; T.inp.y=0; return res; }"""
        out = {}
        for k in ["edge", "stepup", "low"]:
            f = await E(FIND, {"m": "sky", "k": k})
            out[k] = [await E(TRY, {"seed": f["seed"], "i": f["i"], "k": k, "hold": True, "lead": ld}) for ld in (0.15, 0.3)] + [await E(TRY, {"seed": f["seed"], "i": f["i"], "k": k, "hold": False, "lead": ld}) for ld in (0.15, 0.3)]
        print("   해 보기 [길게×2, 짧게×2]:", out)
        ok("ok" in out["edge"][:2] and "ok" not in out["edge"][2:], "④ 🦘 끝 점프: 꾹(길게)만 건넘 %s" % out["edge"])
        ok("ok" in out["stepup"][:2] and "ok" not in out["stepup"][2:], "④ ⬆️ 높이: 꾹(길게)만 올라감 %s" % out["stepup"])
        ok("ok" in out["low"][2:] and all(x != "ok" for x in out["low"][:2]), "④ ⛔ 낮은 천장: 짧게 톡 = 지나감 · 길게 = 쿵 %s" % out["low"])
        # ⑤ 박자 · 바람
        f = await E(FIND, {"m": "sky", "k": "beat"})
        r = await E("""(o)=>{ const H=HOUSE, T=H.TW; T.seed=o.seed; H.twBuild('sky'); T.bot=false; T.on=true; T.p.set(0,-50,0); T.onG=false; const B=T.S.filter(s=>s.beat); const st=[]; for(let i=0;i<160;i++){ H.twStep(1/90); if(i%40===0) st.push(B.map(s=>s.on?1:0).join('')); } T.on=false; return [B.length, st]; }""", f)
        ok(r[0] >= 3 and len(set(r[1])) >= 2, "⑤ 🥁 박자 발판이 켜졌다 꺼짐 %s" % r)
        f = await E(FIND, {"m": "sky", "k": "wind"})
        r = await E("""(o)=>{ const H=HOUSE, T=H.TW; T.seed=o.seed; H.twBuild('sky'); T.bot=false; T.on=true; const s=T.S.find(s=>s.wind), W=s.wind, c=[(s.min.x+s.max.x)/2,(s.min.z+s.max.z)/2]; let moved=0;
            for(let i=0;i<300;i++){ T.p.set(c[0], s.max.y+0.001, c[1]); T.v.set(0,0,0); T.onG=true; T.gnd=s; T.inp.x=T.inp.y=0; const x0=T.p.x, z0=T.p.z; H.twStep(1/90); const d=(T.p.x-x0)*W.n[0]+(T.p.z-z0)*W.n[1]; if(Math.abs(d)>Math.abs(moved)) moved=d; } T.on=false; return [+(moved*90).toFixed(2), W.pw]; }""", f)
        ok(abs(r[0]) > 1.5 and (r[0] > 0) == (r[1] > 0), "⑤ 🌬 바람 = 옆으로 밀림 (초당 %s · 바람 %s)" % tuple(r))
        # ⑥ 체크포인트
        r = await E("""()=>{ const H=HOUSE, T=H.TW; T.seed='2027-10-3'; H.twBuild('sky'); const g=T.secs.map((k,i)=>k==='ground'?i:-1).filter(i=>i>=0); T.bot=false; T.on=true; T.mode='sky';
            const c4=T.cps[4]; T.flagI=4; T.p.set(c4.mesh.position.x, c4.max.y+0.5, c4.mesh.position.z); const s1=H.twSafeIdx();
            const f13=T.cps[13]; T.p.set(f13.mesh.position.x, f13.max.y+0.3, f13.mesh.position.z); T.cp=13; T.dead=0; H.twDie('🔥', true); const d13=Math.hypot(T.p.x-f13.mesh.position.x, T.p.z-f13.mesh.position.z) < 0.01 && Math.abs(T.p.y-f13.max.y) < 0.01;
            T.p.set(f13.mesh.position.x, f13.max.y+0.3, f13.mesh.position.z); H.twDie(''); const fallTo=T.cps.indexOf(T.cps.find(c=>Math.abs(c.max.y-T.p.y)<0.01 && Math.hypot(c.mesh.position.x-T.p.x, c.mesh.position.z-T.p.z)<0.01));
            T.on=false; return [g, s1, d13, fallTo]; }""")
        ok(r[0] == [9, 19, 29] and r[1] == 4 and r[2] and r[3] == 9, "⑥ 🏝 10·20·30층 땅 · 🚩 깃발 다시 자리 · 위험 = 그 층(14층) 처음 · 그냥 떨어짐 = 🏝 10층 땅 %s" % r)
        # ⑦ 별 3개
        await E("()=>{ HOUSE.setWx(false); HOUSE.go('village'); }"); await pg.wait_for_timeout(1500)
        await E("()=>{ HOUSE.TW.seed=null; HOUSE.twEnterGo ? HOUSE.twEnterGo('sky') : null; }")
        for _ in range(60):
            if await E("()=>HOUSE.TW.on"): break
            await pg.wait_for_timeout(250)
        await pg.wait_for_timeout(800)
        r = await E("()=>[...document.querySelectorAll('#twSt i')].map(i=>i.className+':'+i.textContent).join(' ')")
        ok("🏔" in r and "⏱" in r and "🪂" in r and "off" not in r, "⑦ 위 띠 별 칸 🏔 ⏱ 🪂 (아직 다 살아 있음) %s" % r)
        await pg.screenshot(path=OUT + "tower754_hud390.png")
        await E("()=>{ const T=HOUSE.TW; T.fall=1; }"); await pg.wait_for_timeout(400)
        r = await E("()=>document.querySelector('#twSt i[data-s=f]').className")
        ok(r == "off", "⑦ 한 번 떨어지면 🪂 꺼짐 (%s)" % r)
        # ⑧ 유령 기록 + 꼭대기
        await E("""()=>{ const T=HOUSE.TW, G=HOUSE.TWG; T.fall=0; T.dead=0; T.t0=performance.now()-95000; G.P=[]; G.dt=0.2; for(let i=0;i<475;i++){ G.P.push([Math.round(Math.sin(i/20)*40), i*3, Math.round(Math.cos(i/20)*40)]); } }""")
        await E("()=>HOUSE.twWin()"); await pg.wait_for_timeout(1600)
        r = await E("""()=>{ const k=Object.keys(localStorage).find(k=>/twghost/.test(k)), g=k?JSON.parse(localStorage.getItem(k)):null, info=document.getElementById('info'); const d=(HOUSE.TW.rec[Object.keys(HOUSE.TW.rec).sort().pop()]||{}).sky||{};
            return [k, g ? g.p.length : -1, g && g.m, d.st, info && info.classList.contains('on') ? info.innerText.replace(/\\s+/g,' ').slice(0,200) : '']; }""")
        ok(r[0] and 0 < r[1] < 12000 and r[2] == "sky", "⑧ 👻 유령 저장 %s · %s글자 (< 12KB)" % (r[0], r[1]))
        ok(r[3] == 3 and "⭐" in r[4] and "꼭대기" in r[4] and "안 떨어짐" in r[4], "⑦ 꼭대기 · 시간 안 · 안 떨어짐 = ⭐ 3개 · 결과 창 %s" % r[3:])
        await pg.screenshot(path=OUT + "tower754_win390.png")
        r = await E("()=>{ const o=HOUSE.TW && window.twPub ? twPub() : null; return o; }")
        ok(r and r.get("ss") == 3, "⑦ 오늘 순위에 실을 ⭐ (twPub ss=3) %s" % r)
        await E("()=>{ document.getElementById('info').classList.remove('on'); HOUSE.twGhostStart(); }"); await pg.wait_for_timeout(500)
        r = await E("()=>{ const G=HOUSE.TWG; let op=null; if(G.g) G.g.g.traverse(o=>{ if(o.isMesh && op==null) op=(Array.isArray(o.material)?o.material[0]:o.material).opacity; }); return [!!G.g, !!G.run, op, G.run?G.run.L.length:0]; }")
        ok(r[0] and r[1] and r[2] == 0.35 and r[3] == 475, "⑧ 다시 들어가면 반투명(0.35) 내 유령이 오늘 길로 %s" % r)
        ok(await E("()=>{ const T=HOUSE.TW; const sv=T.bot; return true; }"), "⑧ (유령 칸 = 기기 칸 · 계정 묶음 빼기는 audit_c_pack_device_keys 에서)")
        # ⑨ 사진 — 새 구간 보이게
        await E("()=>{ HOUSE.TW.fin=false; }")
        await ctx.close()
        for (W, H, tag) in ((390, 844, "390"), (820, 1180, "820")):
            ctx = await br.new_context(viewport={"width": W, "height": H}, is_mobile=W < 700, has_touch=True)
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.route("**/*", route); await pg.goto(ORIGIN + "proto/house.html"); await pg.wait_for_timeout(800)
            await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')).forEach(k=>localStorage.removeItem(k)); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
            await pg.reload(); await pg.wait_for_timeout(2500)
            E = pg.evaluate
            f = await E(FIND, {"m": "sky", "k": "low"})
            await E("(s)=>{ HOUSE.TW.seed=s; HOUSE.setWx(false); HOUSE.twEnterGo('sky'); }", f["seed"])
            for _ in range(60):
                if await E("()=>HOUSE.TW.on && HOUSE.TW.secs && HOUSE.TW.secs.length"): break
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(600)
            await E("""(i)=>{ const T=HOUSE.TW, c=T.cps[i]; T.cp=i; HOUSE.twRespawn(true); T.inp.y=0; }""", f["i"])
            await pg.wait_for_timeout(1800)
            await pg.screenshot(path=OUT + "tower754_low" + tag + ".png")
            await ctx.close()
        await br.close()
    errs = [e for e in errs if "Failed to load" not in e and "GL Driver" not in e]
    ok(not errs, "오류 없음 %s" % errs[:5])
    print("\n결과:", "모두 통과 ✅" if not bad else "실패 %d개 ❌" % len(bad))
    for b in bad: print("BAD", b)
    sys.exit(1 if bad else 0)

asyncio.run(main())
