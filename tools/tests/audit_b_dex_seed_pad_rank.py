"""공용 패드 도감 — 손님 아이가 패드 바탕 칸(주인)의 익힌 단어를 자기 도감·빙고 💎 로 받는지 (audit 1차 · v742)

무엇을 보나:
  공용 패드 「한양 배려 패드」 의 🧸 주인 = 도담. 도담가 달리기로 앨범 3권 단어를 두 번씩 맞혀 둠(바탕 칸 hyeng_rank_v1).
  ① 아침에 도담가 📖 단어 도감을 열어 봄 (주인 것 — 정상)
  ② 수업 시간에 같은 패드에서 「게임 시작」 → 「도담 맞아요?」 → 「바꾸기」 → 콩콩 고름 (새로고침 없음) → 📖 도감
  ③ 몇 분 뒤 다음 아이 별사탕이 같은 방법으로 바꿔 고름 → 📖 도감
  ④ 패드를 새로 켬(새로고침) → 초코가 고름 → 📖 도감
  손님 아이들은 이 패드에서 한 번도 달리지 않았으니 도감 0장 · 💎 0 · 집 기기로 보낼 💎(Gift) 0 이어야 함.

버그가 있으면:
  Dex.load 의 「처음 한 번 옮기기」가 아이 칸(Kid.k)이 아니라 패드 바탕 칸 hyeng_rank_v1 을 읽어
  손님 도감에 도담 단어가 들어가고, 같은 화면이면(앨범을 이미 만든 뒤) 다 찬 줄·판·앨범 💎 까지 받아
  /hy/gift/<손님> 으로 배달됨 → 「BAD 손님 도감·💎 …」 를 찍고 exit 1.
  고쳐지면 「OK …」 를 찍고 exit 0.
조작: 단추는 모두 진짜 터치(locator.tap). evaluate 는 준비(명단·주인·바탕 칸 넣기, 「몇 분 지남」 = 고른 시각 앞당기기)와 읽기에만.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import asyncio, json
from playwright.async_api import async_playwright

ROSTER = {"k": {"r1": {"n": "도담", "t": "t1"}, "r2": {"n": "콩콩", "t": "t1"}, "r3": {"n": "별사탕", "t": "t1"}, "r4": {"n": "초코", "t": "t1"}},
          "t": {"t1": {"n": "돌고래반", "e": "🐬"}}}
NAMES = {"r2": "콩콩", "r3": "별사탕", "r4": "초코"}

# 첫 페이지 열기에서 한 번만 비움 (새로고침에서는 그대로)
INIT = ("window.HY_FB_LOCAL=true; try{ if(!sessionStorage.getItem('_bdx')){ sessionStorage.setItem('_bdx','1'); localStorage.clear();"
        " localStorage.setItem('hyeng_nick','한양 배려 패드'); } }catch(e){}")

# 준비: 명단 · 🧸 주인 도담 · 바탕 칸(주인 달리기 기록) = 앨범 3권 단어 두 번씩 맞힘
SETUP = """(R)=>FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>{
  Kid.setOwner({id:'r1', n:'도담', t:'t1'});
  const A=Dex.albums().slice(0,3), rk={}; A.forEach(a=>a.words.forEach(w=>{ rk[w.en]=2; }));
  Object.keys(localStorage).filter(k=>/^hyeng_(dex_v1|wallet_v1|rank_v1)/.test(k)).forEach(k=>localStorage.removeItem(k));
  localStorage.setItem('hyeng_rank_v1', JSON.stringify(rk));
  return {words:Object.keys(rk).length, albums:A.map(a=>a.id+':'+a.words.length)}; })"""

# 읽기만 — 아이 칸(…@아이)의 도감 장 수 · 지갑 💎 · 집 기기로 보낼(또는 보낸) 💎
READ = """(id)=>FB.get('/hy/gift/'+id).then(G=>{ const J=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
  const d=J('hyeng_dex_v1@'+id)||{}, w=J('hyeng_wallet_v1@'+id)||{}; let sent=0; Object.values(G||{}).forEach(v=>{ sent+=(v&&v.g)|0; });
  const q=(Gift.q[id]||{}).g|0;
  return {cards:Object.keys(d.got||{}).length, gems:w.gems|0, gift:sent+q, log:(w.log||[]).slice(-1).map(l=>l[1]+' '+l[2]).join(''),
          shown:($('dexGems')||{}).textContent||'', head:(($('dexHead')||{}).innerText||'').replace(/\\s+/g,' ').slice(0,60)}; })"""
OWNER = """()=>{ const J=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return null; } };
  return {cards:Object.keys((J('hyeng_dex_v1')||{}).got||{}).length, me:(Kid.me()||{}).n, own:Kid.ownerMode()}; }"""


async def tap(pg, sel, t=8000):
    loc = pg.locator(sel).first
    await loc.wait_for(state="visible", timeout=t)
    await loc.scroll_into_view_if_needed()
    await loc.tap()


async def pick(pg, kid):
    """첫 화면 「게임 시작」 → 「○○ 맞아요?」 → 바꾸기 → 명단에서 kid → 뒤로 → 📖 단어 도감"""
    await tap(pg, "#btnGo")
    await tap(pg, "#kidAsk [data-ka='c']")
    await pg.wait_for_selector("#kidPick", timeout=8000)
    await pg.wait_for_timeout(900)   # 명단 다시 받기(창을 한 번 새로 그릴 수 있음)
    await tap(pg, f"#kidPick .kpK[data-kp='{kid}']")
    await pg.wait_for_timeout(500)
    who = await pg.evaluate("()=>{ const g=Kid.get(); return g ? g.id : null; }")
    await tap(pg, "#btnBack")
    await pg.wait_for_timeout(400)
    await tap(pg, "#btnDex")
    await pg.wait_for_selector("#shDex.on", timeout=8000)
    await pg.wait_for_timeout(700)
    return who


async def close_dex(pg):
    await tap(pg, "#btnDexClose")
    await pg.wait_for_timeout(400)


async def minutes_pass(pg):
    """다음 아이가 오기까지 몇 분 — 이름을 고른 시각(pk)을 4분 앞당김 (3분 넘으면 「○○ 맞아요?」를 다시 물음)"""
    await pg.evaluate("()=>{ const v=JSON.parse(sessionStorage.getItem('hyeng_kid')); v.pk=Date.now()-4*60000; sessionStorage.setItem('hyeng_kid', JSON.stringify(v)); }")


async def main():
    errs = []
    res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, is_mobile=True, has_touch=True,
                                       timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            await boot(pg)
            s = await pg.evaluate(SETUP, ROSTER)
            print("준비: 🧸 주인 도담 · 바탕 칸 단어", s["words"], "개", s["albums"])
            await pg.reload(); await pg.wait_for_timeout(3000)
            await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
            await pg.wait_for_timeout(300)

            # ① 주인 도담가 아침에 도감을 열어 봄 (주인 자기 것)
            await tap(pg, "#btnDex"); await pg.wait_for_selector("#shDex.on", timeout=8000); await pg.wait_for_timeout(700)
            o = await pg.evaluate(OWNER)
            print("① 주인 도담 도감:", o)
            await close_dex(pg)

            # ② 수업 — 콩콩이 이름을 고름 (새로고침 없음) → 도감
            who = await pick(pg, "r2")
            await pg.wait_for_timeout(300)
            res["r2"] = await pg.evaluate(READ, "r2"); res["r2"]["who"] = who
            print("② 손님 콩콩:", res["r2"])
            await close_dex(pg)

            # ③ 몇 분 뒤 별사탕 (같은 화면) → 도감 · 이름이 바뀌면 콩콩 몫이 서버로 감(Gift.flush)
            await minutes_pass(pg)
            who = await pick(pg, "r3")
            await pg.wait_for_timeout(300)
            res["r3"] = await pg.evaluate(READ, "r3"); res["r3"]["who"] = who
            res["r2b"] = await pg.evaluate(READ, "r2")
            print("③ 손님 별사탕:", res["r3"])
            print("   콩콩 집 기기로 보낸 💎(/hy/gift/r2):", res["r2b"]["gift"])
            await close_dex(pg)

            # ④ 패드를 새로 켬 → 초코 → 도감
            await pg.reload(); await pg.wait_for_timeout(2500)
            await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
            await minutes_pass(pg)
            who = await pick(pg, "r4")
            await pg.wait_for_timeout(300)
            res["r4"] = await pg.evaluate(READ, "r4"); res["r4"]["who"] = who
            print("④ 새로고침 뒤 손님 초코:", res["r4"])
            await close_dex(pg)
            await ctx.close()
        finally:
            await br.close()

    re_ = real_errs(errs)
    print("errs", re_[:5])
    # 시험이 제대로 돌았나 (고른 이름이 맞게 들어갔나)
    for k in ("r2", "r3", "r4"):
        if res.get(k, {}).get("who") != k:
            print("BAD 시험 준비 실패 — 이름 고르기가", NAMES[k], "로 안 됨", res.get(k))
            sys.exit(2)
    bad = []
    for k, tag in (("r2", "콩콩(같은 화면 첫 손님)"), ("r3", "별사탕(같은 화면 다음 손님)"), ("r4", "초코(새로고침 뒤)")):
        r = res[k]
        if r["cards"] or r["gems"] or r["gift"]:
            bad.append(f"{tag} 도감 {r['cards']}장 · 💎{r['gems']} · 배달 💎{r['gift']}")
    if res["r2b"]["gift"]:
        bad.append(f"콩콩 집 기기로 보낸 💎{res['r2b']['gift']}")
    if bad:
        print("BAD 공용 패드 손님이 한 번도 안 달렸는데 주인(바탕 칸) 단어로 도감·빙고 💎 를 받음 — " + " / ".join(bad))
        sys.exit(1)
    print("OK 공용 패드 손님 도감 0장 · 💎0 · 배달 없음 (주인 바탕 칸 단어가 안 옮겨 옴)")
    sys.exit(0)


asyncio.run(main())
