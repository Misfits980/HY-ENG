"""☁️ 백업 — 오래 안 켠 옛 기기(폰)가 켜지면 새 기기(태블릿) 백업을 덮어쓰는지 (audit 1차 · v742)

무엇을 보나
  계정 없이 옛 방식(이름)으로 쓰는 아이 한 명 · 폰과 태블릿 두 대.
  1) 10월: 폰에서 공부(💎5 · Stage 1) → 켜고 30초 뒤 자동 백업 → 서버 /hy/acct/<아이> = 💎5
  2) 11월: 태블릿으로 옮겨 계속 공부(💎50 · Stage 3) → 자동 백업 → 서버 = 💎50
  3) 11월 30일: 서랍 속 옛 폰을 잠깐(30초) 켬 → 켜고 30초 뒤 자동 백업이 돈다
  4) 그 뒤 태블릿 기록이 지워져(사파리 정리·새 태블릿) 이름을 다시 넣고 켜면 「☁️ 예전 기록 가져올까요?」 → 「📥 가져오기」를 누름
  서버 백업은 3) 뒤에도 💎50 이어야 하고, 4) 에서 가져온 기록도 💎50 이어야 한다.

버그가 있으면
  「BAD 옛 폰이 켜지자 서버 백업이 💎50 → 💎5 로 덮임 …」 (Cloud.save 가 서버 백업의 sm·at 과 비교하지 않고 FB.set)
  「BAD 가져오기를 누르니 💎5 …」 (새 기기 기록을 잃음)
고쳐지면 「OK …」 · exit 0

가짜 서버 = HY_FB_LOCAL (cloud418 방식): 기기마다 hyeng_fb_local 칸을 「서버」로 쓰고, 이 시험이 기기 사이에 그 칸을 옮겨 같은 서버처럼.
시계 = 기기(브라우저 창)마다 page.clock — 켜고 30초는 clock.fast_forward 로. 진짜 Firebase·시트에는 아무 요청도 안 감(harness route 가 막음).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime
from playwright.async_api import async_playwright

NICK = "하늘별"                      # 지어낸 별명
KID = "k7"                           # 명단 아이 id (지어낸 것)
ROSTER = {"t": {"a1": {"n": "A1", "e": "🍎"}}, "k": {KID: {"n": NICK, "t": "a1"}}}
KST = datetime.timezone(datetime.timedelta(hours=9))
def kst(y, m, d, hh, mm=0): return datetime.datetime(y, m, d, hh, mm, tzinfo=KST)

SERVER = "{}"                        # 가짜 서버(hyeng_fb_local) — 기기를 켤 때 넣고, 끌 때 다시 읽어 둔다
errs = []

def backup():
    try: v = (json.loads(SERVER or "{}").get("hy") or {}).get("acct") or {}
    except Exception: v = {}
    return v.get(KID) or {}

async def main():
    global SERVER
    bad = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감

        async def open_dev(name, when, state=None, nick=True):
            """기기 하나를 켬 — when = 그 기기 시계(한국 시각) · state = 그 기기에 남아 있던 저장(지난번에 끈 그대로)"""
            ctx = await br.new_context(viewport={"width": 800, "height": 1180} if "태블릿" in name else {"width": 390, "height": 844},
                                       service_workers="block", storage_state=state, has_touch=True)
            # 켤 때 한 번만 「서버」를 지금 것으로 (같은 창에서 다시 불러오면 그 기기가 쓴 것 그대로)
            init = ("window.HY_FB_LOCAL=true; try{ if(!sessionStorage.getItem('hy_srv')){ sessionStorage.setItem('hy_srv','1'); localStorage.setItem('hyeng_fb_local', %s); %s } }catch(e){}"
                    % (json.dumps(SERVER), ("localStorage.setItem('hyeng_nick', %s);" % json.dumps(NICK)) if nick else ""))
            await ctx.add_init_script(init)
            await ctx.clock.install(time=when)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(name + ": " + str(e)[:200]))
            pg.on("console", lambda m: m.type == "error" and errs.append(name + ": " + m.text[:200]))
            await boot(pg)
            return ctx, pg

        async def wait30(pg):
            """켜 둔 채 30초 (자동 백업 setTimeout 30000) — 시계를 앞으로"""
            await pg.clock.fast_forward(31000); await pg.wait_for_timeout(1200)

        async def close_dev(ctx, pg):
            """기기를 끔 — 서버 칸을 읽어 두고, 기기 저장은 다음에 켤 때 쓰게 남김"""
            global SERVER
            SERVER = await pg.evaluate("()=>localStorage.getItem('hyeng_fb_local')||'{}'")
            st = await ctx.storage_state(); await ctx.close(); return st

        async def me(pg):
            return await pg.evaluate("()=>{ const m=Cloud.who(); const W=Wallet.raw(); return [m&&m.id, W.gems|0, Cloud.sum()]; }")

        # ── 1) 10월 20일: 폰 (명단은 선생님이 넣어 둔 것 = 서버 준비)
        P, pp = await open_dev("폰", kst(2026, 10, 20, 16))
        await pp.evaluate("(R)=>FB.set('/hy/roster', R).then(()=>HyBoss.refresh(true))", ROSTER)
        await pp.evaluate("()=>{ Wallet.addGems(5,'t'); Study.setLv('basic',101,1); }")     # 10월에 폰으로 한 공부 (저장 넣기)
        await wait30(pp)
        r = await me(pp); print("폰(10월):", r)
        phone_state = await close_dev(P, pp)
        b = backup(); print("  서버 백업:", b.get("sm"), "dev", (b.get("dev") or "")[:6])
        if (b.get("sm") or {}).get("g") != 5:
            print("BAD 시험 준비 실패 — 폰 자동 백업(💎5)이 안 올라감", b.get("sm")); await br.close(); sys.exit(1)

        # ── 2) 11월 29일: 태블릿 (11월 내내 태블릿으로 공부 → 💎50 · Stage 3)
        T, tp = await open_dev("태블릿", kst(2026, 11, 29, 17))
        await tp.evaluate("()=>{ Wallet.addGems(50,'t'); Study.setLv('basic',101,3); Study.setLv('basic',102,3); Study.setLv('basic',103,1); }")
        await tp.wait_for_timeout(3000)
        if await tp.evaluate("()=>!!document.getElementById('moveAsk')"):   # 서버에 폰 기록이 있어 묻는 창이 뜨면 「아니요」
            await tp.click("#moveAsk [data-mv=n]")
        await wait30(tp)
        r = await me(tp); print("태블릿(11월):", r)
        await close_dev(T, tp)
        b = backup(); print("  서버 백업:", b.get("sm"))
        if (b.get("sm") or {}).get("g") != 50:
            print("BAD 시험 준비 실패 — 태블릿 자동 백업(💎50)이 안 올라감", b.get("sm")); await br.close(); sys.exit(1)
        tab_at = b.get("at")

        # ── 3) 11월 30일: 서랍 속 옛 폰을 켜서 30초 (아무것도 안 하고 화면만)
        P, pp = await open_dev("폰", kst(2026, 11, 30, 15), state=phone_state, nick=False)
        r = await me(pp); print("폰(11월 30일) 켬:", r)
        await wait30(pp)
        await close_dev(P, pp)
        b = backup(); sm = b.get("sm") or {}
        print("  옛 폰을 켠 뒤 서버 백업:", sm, "at", "태블릿 것 그대로" if b.get("at") == tab_at else "바뀜")
        g_after = sm.get("g")

        # ── 4) 태블릿 기록이 지워짐 → 새로 켜고 이름 넣음 → 「☁️ 예전 기록 가져올까요?」 → 📥 가져오기 (손가락으로)
        T, tp = await open_dev("태블릿(지워진 뒤)", kst(2026, 11, 30, 18))
        try:
            await tp.wait_for_selector("#moveAsk", timeout=15000)
        except Exception:
            pass
        ask = await tp.evaluate("()=>{ const e=document.getElementById('moveAsk'); return e ? e.innerText.replace(/\\s+/g,' ') : ''; }")
        print("  묻는 창:", ask[:120])
        got = None
        if ask:
            box = await tp.locator("#moveAsk [data-mv=y]").bounding_box()
            try:
                async with tp.expect_navigation(timeout=20000):
                    await tp.touchscreen.tap(box["x"] + box["width"] / 2, box["y"] + box["height"] / 2)
                    await tp.clock.fast_forward(1000)          # 가져온 뒤 0.6초 뒤 새로 고침
            except Exception as e:
                print("  (새로 고침 기다림:", str(e)[:80], ")")
            await settle(tp)
            got = await tp.evaluate("()=>[Wallet.raw().gems|0, Cloud.sum()]")
            print("  가져온 뒤 이 태블릿:", got)
        await T.close()
        await br.close()

    E = real_errs(errs)
    print("errs", E[:5])
    if g_after != 50:
        bad.append(f"옛 폰이 켜지자 서버 백업이 💎50 → 💎{g_after} 로 덮임 (Stage {sm.get('st')}) — 새 기기 기록을 옛 기록이 덮음")
    if not ask:
        bad.append("지워진 태블릿에서 「☁️ 예전 기록 가져올까요?」 창이 안 뜸")
    elif got is None or got[0] != 50:
        bad.append(f"「📥 가져오기」를 누르니 💎{got and got[0]} (태블릿에서 모은 💎50 · Stage 3 을 잃음) · 창: {ask[:60]}")
    for m in bad: print("BAD " + m)
    if bad: sys.exit(1)
    print("OK 옛 폰을 켜도 서버 백업은 태블릿 것(💎50) 그대로 · 가져와도 💎50")
    sys.exit(0)

asyncio.run(main())
