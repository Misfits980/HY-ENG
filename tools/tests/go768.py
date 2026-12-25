"""(v768) 🚉 가는 곳의 「앞」에 서기 — 사용자 12-25 「기차를 갈때 기차역 앞에 가는게 아니라 그냥 머리 박고있더라 이런것들도 신경써서 확인해주고」
   전: 지도 「🚉 기차역으로」= 역 가운데에서 가장 가까운 빈칸(옆·뒤 벽)으로 걸어감 · 기차가 학교·타워·광산 「가운데에서 가장 가까운 빈칸」에 내려 줘서 건물 뒤에 서 있음
   ① 지도 → 먼 곳 → 「🚉 기차역으로」: 역 문 앞에 서서 역을 보고, 표 창이 열림 (역에 가려지지 않음)
   ② 기차 → 학교·타워·광산·내 집: 단추가 켜지는 자리 · 건물에 가려지지 않음 · 건물을 보고 카메라는 내 뒤
   ③ 기차 → 버섯 마을·농장: 울타리 모서리에 끼지 않음 (둘레 8칸이 빈 칸)
   ④ 지도 → 광산 「🚶 걸어가기」: 바위 뒤가 아니라 앞 · 도착하면 광산을 봄
   ⑤ 페이지 오류 없음"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

ST = """(t)=>{ const p=hero.g.position, a=document.getElementById('ihAct'), d=((yaw-(hero.face+Math.PI))%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI;
  const cx=Math.floor(p.x), cz=Math.floor(p.z); let nb=0; for(let dx=-1;dx<=1;dx++) for(let dz=-1;dz<=1;dz++) if((dx||dz) && ISLE.blocked(cx+dx,cz+dz)) nb++;
  let dot=null, dist=null; if(t){ const dx=t[0]-p.x, dz=t[1]-p.z, L=Math.hypot(dx,dz)||1; dot=(Math.sin(hero.face)*dx+Math.cos(hero.face)*dz)/L; dist=L; }
  return {x:+p.x.toFixed(1), z:+p.z.toFixed(1), cam:+Math.abs(d).toFixed(3), act:(a&&a.classList.contains('on'))?(a.textContent||'').trim().slice(0,14):'', fad:faded.size, nb, dot:dot==null?null:+dot.toFixed(2), dist:dist==null?null:+dist.toFixed(1)}; }"""
NEAR = "(x,z)=>{ const bx=Math.floor(x), bz=Math.floor(z); for(let r=0;r<10;r++) for(let dx=-r;dx<=r;dx++) for(let dz=-r;dz<=r;dz++){ if(Math.max(Math.abs(dx),Math.abs(dz))!==r) continue; if(!ISLE.blocked(bx+dx,bz+dz)) return [bx+dx,bz+dz]; } return null; }"

async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 960, "height": 720}, service_workers="block"); pg = await ctx.new_page(); pg.set_default_timeout(150000)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('GO768')); localStorage.setItem('hyeng_nick','콩콩'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }")
        await pg.reload(); await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>{ try{ HOUSE.exitRoom(); }catch(e){} }"); await pg.wait_for_function("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy", timeout=60000)
        await pg.evaluate("()=>{ try{ HOUSE.setWx(false); }catch(e){} }"); await pg.wait_for_timeout(1500)

        # ① 지도 → 「🚉 기차역으로」 (역 옆·뒤 = 옛 도착 칸에서 출발 · 먼 곳 = 호수 섬)
        S = await pg.evaluate("()=>{ const s=TFAC.SP.station; return {door:s.door, at:s.at}; }")
        await pg.evaluate("()=>{ const near=" + NEAR + "; const st=ISLE_MAP.spots.station, c=near(st[0]+ISLE.OX, st[1]+ISLE.OZ); TFAC.warp(c[0]+.5, c[1]+.5); }"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>IHUD.goZone('lake')"); await pg.wait_for_timeout(500)
        n = await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#ask [data-gz]')]; const t=b.find(x=>/기차역/.test(x.textContent)); if(t){ t.click(); return b.length; } return 0; }")
        ok(n == 2, f"① 먼 곳을 고르면 「걸어가기 / 기차역으로」 두 단추 ({n})")
        try: await pg.wait_for_function("()=>{ const e=document.getElementById('tfSt'); return !!e && (e.classList.contains('on') || e.offsetParent!==null) && !hero.moving; }", timeout=45000); opened = True
        except Exception: opened = False
        ok(opened, "① 역에 닿으면 표 창이 열림")
        await pg.wait_for_timeout(1500); r = await pg.evaluate(ST, S["at"])
        dd = ((r["x"] - S["door"][0]) ** 2 + (r["z"] - S["door"][1]) ** 2) ** .5
        ok(dd < 1.5, f"① 역 문 앞에 섬 (문까지 {dd:.1f})")
        ok(r["dot"] is not None and r["dot"] > .7, f"① 역을 봄 ({r['dot']})"); sf = await pg.evaluate("()=>[...faded.keys()].some(o=>o.userData.fac==='station')"); ok(not sf, "① 역에 가려지지 않음 (역이 흐려지지 않음)"); ok(r["cam"] < .06, f"① 카메라는 내 뒤 ({r['cam']})")
        await pg.evaluate("()=>{ try{ document.querySelectorAll('#tfSt .mx, #tfSt [data-x], #tfSt .x').forEach(b=>b.click()); }catch(e){} const e=document.getElementById('tfSt'); if(e) e.classList.remove('on'); }"); await pg.wait_for_timeout(300)

        # ② 기차 → 건물 앞
        for k, kw in (("school", "학교"), ("tower", "타워"), ("mine", "광산"), ("home", "내 집")):
            await pg.evaluate("()=>{ const c=ISLE.plazaCell(); TFAC.warp(c[0]+.5, c[1]+.5); }"); await pg.wait_for_timeout(400)
            await pg.evaluate("(k)=>TFAC.ride(TFAC.DEST.find(d=>d[0]===k), true)", k); await pg.wait_for_timeout(3000)
            await pg.evaluate("(k)=>{ const b=document.querySelector('[data-a=\"'+k+'\"]'); if(b) b.click(); }", k); await pg.wait_for_timeout(2600)
            t = await pg.evaluate("(k)=>{ const s=ISLE.SPOT[k]; return s ? [s[0], s[2]] : null; }", k); r = await pg.evaluate(ST, t)
            ok(kw in r["act"], f"② 기차 → {k}: 단추가 켜지는 자리 ({r['act']})"); ok(r["fad"] == 0, f"② 기차 → {k}: 건물에 가려지지 않음 ({r['fad']})"); ok(r["cam"] < .06, f"② 기차 → {k}: 카메라는 내 뒤 ({r['cam']})")
            if t: ok(r["dot"] > .7, f"② 기차 → {k}: 건물을 봄 ({r['dot']})")
        # ③ 기차 → 넓은 땅
        for k in ("vil", "farm"):
            await pg.evaluate("()=>{ const c=ISLE.plazaCell(); TFAC.warp(c[0]+.5, c[1]+.5); }"); await pg.wait_for_timeout(400)
            await pg.evaluate("(k)=>TFAC.ride(TFAC.DEST.find(d=>d[0]===k), true)", k); await pg.wait_for_timeout(3000)
            await pg.evaluate("(k)=>{ const b=document.querySelector('[data-a=\"'+k+'\"]'); if(b) b.click(); }", k); await pg.wait_for_timeout(2200)
            r = await pg.evaluate(ST, None); ok(r["nb"] == 0, f"③ 기차 → {k}: 끼지 않음 (막힌 이웃 칸 {r['nb']})")

        # ④ 지도 → 광산 걸어가기 (바위 뒤 = 옛 도착 칸에서 출발)
        M = await pg.evaluate("()=>{ const s=ISLE.SPOT.mine; return [s[0], s[2]]; }")
        await pg.evaluate("(m)=>{ const near=" + NEAR + "; const c=near(m[0], m[1]); TFAC.warp(c[0]+.5, c[1]+.5); }", M); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>IHUD.goZone('mine')"); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{ const b=document.querySelector('#ask [data-gz=\"0\"]'); if(b) b.click(); }"); await pg.wait_for_timeout(600)
        try: await pg.wait_for_function("()=>!hero.moving", timeout=45000)
        except Exception: pass
        await pg.wait_for_timeout(2000); r = await pg.evaluate(ST, M)
        ok("광산" in r["act"], f"④ 지도 → 광산: 단추가 켜지는 자리 ({r['act']})"); ok(r["fad"] == 0, f"④ 광산 바위에 가려지지 않음 ({r['fad']})"); ok(r["dot"] > .7, f"④ 광산을 봄 ({r['dot']})")

        e = real_errs(errs); ok(not e, f"⑤ 페이지 오류 없음 {e[:2]}")
        await br.close()
    print("전체 통과 (가는 곳의 앞에 서기 v768)" if not bad else f"BAD: {len(bad)}")
    sys.exit(1 if bad else 0)

asyncio.run(main())
