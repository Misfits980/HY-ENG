"""(v754 P2 2-2 J) 사파리 15.0~15.3 흉내 화면 투어 — dvh · :has() · color-mix() 를 못 읽는 브라우저에서 화면 높이가 무너지는지

   무엇을 보나 (가짜 서버만 · 바깥 막음 · service worker 막음 · sf15.py):
   옛 아이패드 세로(768×1024)와 가로(1024×768)에서 같은 화면을 두 번 엶 — ① 보통 크롬 ② 그 세 가지를 뺀 크롬(옛 사파리 흉내)
   화면: 첫 화면 · ⚙ 설정 · ❓ 도움말 · 💎 상점 · 📖 도감 · 📊 통계 · Daily 30 지도 · Daily 30 문제
   id 가 있는 보이는 요소의 높이를 견줘, ② 에서 높이가 0 이 되거나 절반 아래로 줄거나, 화면 높이를 넘어 아래가 잘리는(스크롤 안 됨) 것을 찾음
   버그가 있으면: 「BAD <화면> #id 높이 …」 · exit 1 / 없으면 「OK …」 · exit 0 · 사진: out/audit_j_sf15_tour/
   쓰는 법: cd tools/tests && timeout 900 python3 audit_j_sf15_tour.py"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from sf15 import sf15_route, SF15_INIT
from playwright.async_api import async_playwright

OUTD = OUT + "audit_j_sf15_tour/"; os.makedirs(OUTD, exist_ok=True)
SCREENS = [
    ("start", "()=>{ show('scStart'); }"),
    ("settings", "()=>{ show('scStart'); openSettings(); }"),
    ("help", "()=>{ show('scStart'); document.getElementById('btnHelp').click(); }"),
    ("shop", "()=>{ show('scStart'); ShopUI.open(); }"),
    ("dex", "()=>{ show('scStart'); DexUI.open(); }"),
    ("stats", "()=>{ show('scStart'); document.getElementById('btnStats').click(); }"),
    ("d30map", "()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); const s=Study.load(); s.book='g34'; s.set='elem'; Study.save(); StudyUI.open(); }"),
    ("d30q", "()=>{ StudyUI.start(0,false); }"),
]
MEASURE = """()=>{ const V={w:innerWidth,h:innerHeight}; const o={};
  document.querySelectorAll('[id]').forEach(e=>{ const r=e.getBoundingClientRect(); if(r.width<2 || r.height<0) return; const cs=getComputedStyle(e); if(cs.display==='none' || cs.visibility==='hidden') return;
    let p=e, vis=true; while(p && p!==document.body){ const c=getComputedStyle(p); if(c.display==='none'){ vis=false; break; } p=p.parentElement; } if(!vis) return;
    const sc=/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight>e.clientHeight+2;
    o[e.id]={h:Math.round(r.height), t:Math.round(r.top), b:Math.round(r.bottom), sc, ov:cs.overflowY}; });
  const doc=document.scrollingElement; return {V, o, docH:doc.scrollHeight, bodyOv:getComputedStyle(document.body).overflowY}; }"""

async def tour(br, vp, sf, tag, errs):
    ctx = await br.new_context(viewport=vp, has_touch=True, service_workers="block")
    if sf: await ctx.add_init_script(SF15_INIT)
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    if sf:
        await pg.route("**/*", sf15_route()); await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
        try: await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b && b.offsetParent) b.click(); }")
        except Exception: pass
        await pg.wait_for_timeout(600)
    else:
        await boot(pg)
    res = {}
    for name, js in SCREENS:
        try: await pg.evaluate(js)
        except Exception as e: res[name] = {"err": str(e)[:120]}; continue
        await pg.wait_for_timeout(900)
        res[name] = await pg.evaluate(MEASURE)
        await pg.screenshot(path=OUTD + "%s_%s.png" % (tag, name))
    await ctx.close()
    return res

async def main():
    bad = []; errs = []; info = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        for vp, vn in (({"width": 768, "height": 1024}, "port"), ({"width": 1024, "height": 768}, "land")):
            A = await tour(br, vp, False, vn + "_cr", errs)
            B = await tour(br, vp, True, vn + "_sf15", errs)
            for name, _ in SCREENS:
                a, b = A.get(name) or {}, B.get(name) or {}
                if "o" not in a or "o" not in b: info.append("%s %s 못 엶 %s %s" % (vn, name, a.get("err"), b.get("err"))); continue
                H = a["V"]["h"]
                for k, x in a["o"].items():
                    y = b["o"].get(k)
                    if x["h"] < 40: continue
                    if not y:
                        if x["b"] > 0 and x["t"] < H: bad.append("%s %s #%s — 옛 사파리 흉내에서 안 보임 (보통 크롬 높이 %d)" % (vn, name, k, x["h"]))
                        continue
                    if y["h"] < x["h"] * 0.5 and x["t"] < H:
                        bad.append("%s %s #%s 높이 %d → %d (절반 아래로)" % (vn, name, k, x["h"], y["h"]))
                    elif y["b"] > H + 4 and x["b"] <= H + 4 and not y["sc"] and b["docH"] <= H + 4:
                        bad.append("%s %s #%s 아래가 화면 밖으로 잘림 (아래 끝 %d > 화면 %d · 스크롤 없음)" % (vn, name, k, y["b"], H))
        await br.close()
    for x in info: print("   " + x)
    print("errs", real_errs(errs)[:5])
    if bad:
        seen = set(); bb = [b for b in bad if not (b in seen or seen.add(b))]
        for b in bb[:40]: print("BAD " + b)
        if len(bb) > 40: print("BAD … 더 %d건" % (len(bb) - 40))
        sys.exit(1)
    print("OK 옛 사파리 흉내(dvh · :has · color-mix 뺌)에서도 화면 높이가 무너지지 않음"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
