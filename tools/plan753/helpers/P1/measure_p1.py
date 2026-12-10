"""P1 계획 측정 — 지금 관리 화면을 harness(가짜 서버 · HY_FB_LOCAL)로 열어 탭마다:
   ① 화면 옆 넘침 · 표(.adTbl) 옆으로 잘림  ② 경고/「서버를 vNN」 안내 글이 몇 탭에 반복되나  ③ 지금 화면 사진(시안 담당 기준)
   서버 상태 3가지: ok(v33) · off(시트 서버 연결 실패 + 예전에 받은 기록) · badkey(v33 · 이 기기 연결 안 됨)
   저장소는 안 고침 · 결과 = plan/P1/out/*.json · *.png"""
import asyncio, sys, os, json
os.environ.pop("HY_ADM_PH", None)
sys.path.insert(0, "/home/user/HY-ENG/tools/tests")
from harness import route, boot, ORIGIN, real_errs
from playwright.async_api import async_playwright

OUT = os.path.dirname(os.path.abspath(__file__)) + "/out/"
os.makedirs(OUT, exist_ok=True)
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
NOW = "2026-11-26T15:00:00+09:00"   # 목요일 오후 3시 (adm735 와 같은 시각)
K = [("r1","토토","t1",45,[1,1,1,1,1],92,12),("r2","별사탕","t1",80,[1,0,1,1,1],84,7),("r3","콩콩","t1",3,[1,1,0,1,1],88,9),("r4","몽글","t1",None,[1,0,0,0,0],81,3),("r5","뭉치","t1",None,[0,0,0,0,0],None,0),
     ("r6","젤리","t2",120,[1,1,1,0,1],68,6),("r7","쿠키","t2",None,[1,0,1,1,1],90,8),("r8","마루","t2",6,[0,1,1,1,1],95,10),("r9","포포","t2",None,[0,1,1,1,1],86,5),("r10","방울","t2",None,[1,0,0,0,0],77,2)]
src = open("/home/user/HY-ENG/tools/tests/adm735.py", encoding="utf-8").read()
ns = {}
exec(src.split("async def main():")[0].split("from playwright.async_api import async_playwright")[1], ns)
SEED, MOCK0 = ns["SEED"], ns["MOCK"]
# 서버 상태 바꾸기 (MOCK0 다음에)
STATE = {
  "ok": "()=>{ Notice.fetch=()=>Promise.resolve({v:33, notices:[]}); }",
  "off": "()=>{ Notice.fetch=()=>Promise.resolve(null); localStorage.setItem('hyeng_admin_rep', JSON.stringify({at:Date.now()-3600e3, d:{weekly:[], week:[]}})); }",
  "badkey": "()=>{ Notice.fetch=()=>Promise.resolve({v:33, notices:[]}); const s0=Online.submit; Online.submit=(o)=>o && o.type==='check' ? Promise.resolve({ok:false, err:'badkey'}) : s0(o); }",
}
LOGIN = "(t)=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'testkey'); sessionStorage.setItem('hyeng_admin_tab', t); }"
LOOK = r"""()=>{ const sc=document.querySelector('#shAdmin .sheetIn'), vw=innerWidth;
  const tbl=[...document.querySelectorAll('#adBody .adTbl')].filter(t=>t.offsetParent).map(t=>({h:((t.closest('.adCard')||{}).querySelector||(()=>null)).call(t.closest('.adCard')||document, 'h3') ? (t.closest('.adCard').querySelector('h3').textContent||'').slice(0,18) : '', sw:t.scrollWidth, cw:t.clientWidth, cut:t.scrollWidth-t.clientWidth}));
  const wide=[...document.querySelectorAll('#adBody *')].filter(e=>{ if(!e.offsetParent) return false; const r=e.getBoundingClientRect(); return r.right>vw+1 && !e.closest('.adTbl') && !e.closest('.a2Chips') && !e.closest('.kCls'); }).slice(0,6).map(e=>(e.className||e.tagName)+'');
  const txt=document.getElementById('adBody').innerText;
  const warns=[...document.querySelectorAll('#adBody .adSrv, #adBody .dyWarn, #adBody .adSetupCard h3, #adBody .acNote.bad')].filter(e=>e.offsetParent).map(e=>e.innerText.replace(/\s+/g,' ').slice(0,70));
  const up=(txt.match(/(서버[^\n]{0,20}v\d+ ?(으로|로) (올리|바꾸)[^\n]{0,12}|새 Code\.gs \(v\d+\)|v\d+ 로 올려야)/g)||[]).map(s=>s.slice(0,60));
  const top=document.querySelector('#shAdmin .adTop'), nav=document.getElementById('adNav');
  return {over:sc.scrollWidth-sc.clientWidth, sheetW:Math.round(sc.getBoundingClientRect().width), tbl, wide, warns, up, cards:document.querySelectorAll('#adBody section.adCard').length,
    topH:top?Math.round(top.getBoundingClientRect().height):0, navH:nav&&nav.offsetParent?Math.round(nav.getBoundingClientRect().height):0, h:sc.scrollHeight}; }"""

async def one(br, w, h, ph, state, tabs, shots, res):
    ctx = await br.new_context(viewport={"width": w, "height": h}, has_touch=w < 1000, is_mobile=(w < 500), service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul", device_scale_factor=1)
    await ctx.add_init_script("window.HY_FB_LOCAL=true;")
    pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await pg.route("**/*", route); await pg.clock.set_fixed_time(NOW)
    if ph: os.environ["HY_ADM_PH"] = "1"
    await boot(pg); os.environ.pop("HY_ADM_PH", None)
    E = pg.evaluate
    await E(SEED, K); await E(LOGIN, tabs[0]); await pg.reload(); await pg.wait_for_timeout(1500)
    await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }"); await E(MOCK0, K); await E(STATE[state])
    await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1800)
    for t in tabs:
        sub = None
        if ":" in t: t, sub = t.split(":")
        await E("(t)=>Admin._tab(t)", t); await pg.wait_for_timeout(1400)
        if sub:   # 📊 기록 보기 넷
            await E("(v)=>{ const b=document.querySelector('#adBody .a2Seg [data-v=\"'+v+'\"]'); if(b) b.click(); }", sub); await pg.wait_for_timeout(500)
        r = await E(LOOK); key = f"{w}x{h}/{state}/{t}{(':'+sub) if sub else ''}"; res[key] = r
        print(key, "over", r["over"], "tblcut", [x["cut"] for x in r["tbl"] if x["cut"] > 0], "wide", r["wide"][:2], "warns", r["warns"][:3], "up", r["up"][:3])
        if shots:
            await pg.screenshot(path=OUT + f"cur_{w}_{t}{('_'+sub) if sub else ''}_{state}.png")
    res[f"{w}x{h}/{state}/errs"] = real_errs(errs)[:5]
    await ctx.close()

async def main():
    res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        T_PH = ["today", "class", "rec:today", "rec:week", "rec:word", "rec:chat", "rec:sheet", "now", "more", "prize", "set"]
        T_WD = ["today", "class", "rec:week", "rec:sheet", "now", "prize", "send", "set"]
        await one(br, 390, 844, True, "ok", T_PH, True, res)
        await one(br, 820, 1180, False, "ok", T_WD, True, res)
        await one(br, 1366, 900, False, "ok", T_WD, True, res)
        await one(br, 390, 844, True, "off", ["today", "class", "rec:week", "rec:word", "rec:sheet", "now", "more"], False, res)
        await one(br, 390, 844, True, "badkey", ["today", "class", "rec:week", "rec:sheet", "now", "more", "set"], False, res)
        await br.close()
    json.dump(res, open(OUT + "measure_p1.json", "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__": asyncio.run(main())
