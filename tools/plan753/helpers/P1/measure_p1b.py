"""P1 계획 측정 2 — 「서버를 vNN 으로」 안내가 새 서버(v33)인데도 나오는 경우 찾기
   A: 인터넷이 잠깐 끊김(시트 서버 확인 실패 v=-1) + 예전에 받은 반 기록(rep) 있음
   B: 확인 중(srv=null · 서버가 늦게 답함) — 기록 탭을 먼저 열었을 때
   C: 서버 v33 · acctList 가 nokey 로 답함(이 기기 열쇠가 서버에 없음) → 👥 아이들 「🔐 아이 계정」"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import measure_p1 as M
from playwright.async_api import async_playwright
REP = "()=>localStorage.setItem('hyeng_admin_rep', JSON.stringify({at:Date.now()-3600e3, d:{weekly:[['아이','들어온 날']], week:[['아이','월']]}}))"
ST = {"A": "()=>{ Notice.fetch=()=>Promise.resolve(null); }",
      "B": "()=>{ Notice.fetch=()=>new Promise(r=>setTimeout(()=>r({v:33, notices:[]}), 60000)); }",
      "C": "()=>{ Notice.fetch=()=>Promise.resolve({v:33, notices:[]}); const s0=Online.submit; Online.submit=(o)=>o && o.type==='acctList' ? Promise.resolve({ok:false, err:'nokey'}) : s0(o); }"}
async def run(br, st, tabs, res):
    ctx = await br.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
    await ctx.add_init_script("window.HY_FB_LOCAL=true;")
    pg = await ctx.new_page(); await pg.route("**/*", M.route); await pg.clock.set_fixed_time(M.NOW)
    os.environ["HY_ADM_PH"] = "1"; await M.boot(pg); os.environ.pop("HY_ADM_PH", None); E = pg.evaluate
    await E(M.SEED, M.K); await E(M.LOGIN, tabs[0]); await E(REP); await pg.reload(); await pg.wait_for_timeout(1500)
    await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }"); await E(M.MOCK0, M.K); await E(ST[st])
    await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1500)
    for t in tabs:
        sub=None
        if ":" in t: t, sub = t.split(":")
        await E("(t)=>Admin._tab(t)", t); await pg.wait_for_timeout(1200)
        if sub: await E("(v)=>{ const b=document.querySelector('#adBody .a2Seg [data-v=\"'+v+'\"]'); if(b) b.click(); }", sub); await pg.wait_for_timeout(400)
        r = await E(M.LOOK); k=f"{st}/{t}{(':'+sub) if sub else ''}"; res[k]={"warns":r["warns"], "up":r["up"]}
        print(k, "warns", r["warns"][:3], "up", r["up"][:6])
        if st in ("A","C") and t in ("rec","class"): await pg.screenshot(path=M.OUT+f"bug_{st}_{t}{('_'+sub) if sub else ''}.png", full_page=False)
    await ctx.close()
async def main():
    res={}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=M.DEAD)
        await run(br, "A", ["rec:sheet", "rec:word", "now", "more"], res)
        await run(br, "B", ["rec:sheet", "class", "now"], res)
        await run(br, "C", ["class"], res)
        await br.close()
    json.dump(res, open(M.OUT+"measure_p1b.json","w"), ensure_ascii=False, indent=1)
asyncio.run(main())
