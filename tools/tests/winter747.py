"""(v747b) ❄️ 겨울 섬 — 사용자: 「겨울 시즌이니까 맵도 조금 있으면 변해야 해 · 그거에 대비도 해 줘」
   ① ?season=winter → 땅·나무·지붕 재질에 눈 표시(TOON uSnow) · 길·물·밭은 그대로 · 풀포기는 서리 색(v757) · 들꽃 숨김 · 호수 가장자리 살얼음
   ② 섬에서만 uSnow=1 (집 안 = 0) · 첫눈 알림 「It's snowing!」 한 번(다시 와도 안 뜸)
   ③ ?season=spring → 눈 없음 · 얼음 숨김 · 풀 보임 · hySeason() 달 규칙(12~2월 = 겨울)"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
bad = []; errs = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
SETUP = """()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QAWN1')); localStorage.setItem('hyeng_nick', '포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }"""
STATE = """()=>{ const G=ISLE.G; let snowM=0, road=0, water=0, grassVis=0, grassN=0, iceVis=0, iceN=0, fld=0; const seen=new Set();
  G.traverse(o=>{ if(o.userData.grassT){ grassN++; if(o.visible) grassVis++; } if(o.userData.ice){ iceN++; if(o.visible) iceVis++; }
    if(!o.isMesh) return; [].concat(o.material).forEach(m=>{ if(!m || seen.has(m)) return; seen.add(m); if(m.userData.snow){ snowM++; if(m.polygonOffset) road++; if(m.userData.noSnow) water++; } }); });
  return {snowM, road, water, grassVis, grassN, iceVis, iceN, on:ISLE.snowOn(), u:TOON.snowV(), season:hySeason()}; }"""
async def to_isle(pg):
    await pg.evaluate("()=>HOUSE.exitRoom()")
    for _ in range(280):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(900)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True)
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1&season=winter"); await pg.wait_for_timeout(400)
        await pg.evaluate(SETUP); await pg.reload(); await pg.wait_for_timeout(2600)
        u0 = await pg.evaluate("()=>TOON.snowV()")
        # (v757) 느린 기기에서도 놓치지 않게 — 뜬 알림을 모두 적어 둠
        await pg.evaluate("()=>{ window._ts=[]; const f=()=>document.querySelectorAll('#toast,.toast').forEach(e=>{ const t=e.innerText; if(t && _ts[_ts.length-1]!==t) _ts.push(t); }); new MutationObserver(f).observe(document.body,{childList:true,subtree:true,characterData:true}); }")
        await to_isle(pg)
        await pg.evaluate("()=>{ HOUSE.setWx(false); }")
        s = await pg.evaluate(STATE)
        ok(s["season"] == "winter" and s["on"] and s["snowM"] >= 5, "① 겨울 = 눈 재질 %d개 %s" % (s["snowM"], s))
        ok(s["road"] == 0 and s["water"] == 0, "① 길(바닥 판)·물 = 눈 안 덮음")
        gv = await pg.evaluate("()=>{ let g1=0,g1v=0,g2=0,g2v=0,fr=0; ISLE.G.traverse(o=>{ const t=o.userData.grassT; if(!t) return; if(t===1){ g1++; if(o.visible) g1v++; if(o.material!==o.userData.m0) fr++; } else { g2++; if(o.visible) g2v++; } }); return {g1,g1v,g2,g2v,fr}; }")
        ok(gv["g1"] > 0 and gv["g1v"] == gv["g1"] == gv["fr"] and gv["g2v"] == 0, "① 풀포기 = 서리 색 (v757) · 들꽃 숨김 %s" % gv)
        ok(s["iceN"] > 0 and s["iceVis"] == s["iceN"], "① 호수 가장자리 살얼음 (%d)" % s["iceN"])
        ok(u0 == 0 and s["u"] == 1, "② 눈 = 섬에서만 (방 %s → 섬 %s)" % (u0, s["u"]))
        r = await pg.evaluate("()=>{ const g=ISLE.G; let gm=null; g.traverse(o=>{ if(!gm && o.isMesh && Array.isArray(o.material) && o.material[0].userData.snow) gm=o.material[0]; }); const f=g.children.find(o=>o.userData.noSnow && o.type==='Group'); let fs=0; if(f) f.traverse(o=>{ if(o.isMesh && [].concat(o.material).some(m=>m.userData.snow)) fs++; }); return {ground:!!gm, key:gm?gm.customProgramCacheKey():'', field:fs}; }")
        ok(r["ground"] and r["key"].endswith("s") and r["field"] == 0, "① 땅 = 눈 셰이더(캐시 키 s) · 밭 = 그대로 %s" % r)
        t = await pg.evaluate("()=>{ const t=document.getElementById('toast'); return t ? t.innerText : ''; }")
        await pg.wait_for_timeout(2100)
        t = await pg.evaluate("()=>_ts.join(' | ')")
        sv = await pg.evaluate("()=>store('hyeng_proto_snow')")
        ok("snowing" in t and str(sv).startswith("w"), "② 첫눈 알림 「It's snowing!」 %r · %s" % (t[:160], sv))
        # 사진 — 광장·마을 둘레 (위에서 조금 비스듬히)
        await pg.evaluate("()=>{ try{ document.querySelectorAll('#toast,.toast').forEach(e=>e.classList.remove('on')); }catch(e){} }")
        await pg.wait_for_timeout(800)
        await pg.screenshot(path=OUT + "winter747_isle.png")
        await pg.evaluate("()=>{ const L=ISLE.lake ? ISLE.lake() : null; const s=ISLE.SPOT.fhut||ISLE.SPOT.fish; if(s) TFAC.warp(s[0], s[2]); }")
        await pg.wait_for_timeout(1600)
        await pg.screenshot(path=OUT + "winter747_lake.png")
        # ② 같은 겨울엔 알림 한 번만
        await pg.evaluate("()=>{ document.querySelectorAll('#toast,.toast').forEach(e=>e.innerText=''); ISLE.show(true); }"); await pg.wait_for_timeout(2200)
        t2 = await pg.evaluate("()=>[...document.querySelectorAll('#toast,.toast')].map(e=>e.innerText).join(' | ')")
        ok("snowing" not in t2, "② 같은 겨울 = 알림 한 번만 %r" % t2[:40])
        # ③ 봄
        await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1&season=spring"); await pg.wait_for_timeout(2600)
        await to_isle(pg)
        s = await pg.evaluate(STATE)
        ok(s["season"] == "spring" and not s["on"] and s["u"] == 0 and s["iceVis"] == 0 and s["grassVis"] == s["grassN"] and s["grassN"] > 0, "③ 봄 = 눈 없음 · 얼음 숨김 · 풀 보임 %s" % s)
        await pg.screenshot(path=OUT + "winter747_spring.png")
        r = await pg.evaluate("""()=>{ const q=history.replaceState(null,'',location.pathname+'?isle=1&v5=1'); const out={}; [1,2,3,6,9,11,12].forEach(m=>{ const base=Date.UTC(2026,m-1,15,3)-9*3600e3; tShift=base-Date.now(); out[m]=hySeason(); }); tShift=0; return out; }""")
        ok(r.get("12") == "winter" and r.get("1") == "winter" and r.get("2") == "winter" and r.get("3") == "spring" and r.get("11") == "autumn", "③ 달 규칙 12·1·2월 = 겨울 · 3월 = 봄 %s" % r)
        await br.close()
    ok(not errs, "오류 없음 %s" % errs[:2])
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
