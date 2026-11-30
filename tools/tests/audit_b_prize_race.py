"""(audit 1차 · v742) B. 보상·돈 새는 곳 — 🎁 진짜 상품 「사는 중…」 동안 다른 물건을 사면 상품 값 중 모자란 만큼이 공짜

무엇을 보나
  - 상품 이벤트 중 · 💎 가 상품 값(500)과 딱 같은 아이가 상점에서 「💎 500」 → 「💎500 정말 살까요?」 를 손가락으로 누른다.
  - 학원 와이파이가 느려서 서버 답이 3초 늦게 온다(「사는 중…」이 떠 있는 동안).
  - 그 사이 달리기 효과 「반짝이 발자국」(💎180) 을 「💎 180」 → 「💎180 정말 살까요?」 로 산다.
  - 서버 답이 온 뒤: 보석·산 물건·보석 기록을 본다.
  고쳐진 모습: 둘 중 하나만 사지거나(보석이 모자라요), 둘 다 사졌다면 낸 보석 = 500 + 180.
  지금 코드: Prize.act 가 서버 답을 기다린 뒤에야 Wallet.adjust(-500) 을 하는데,
            그 사이 상점 다른 단추가 막히지 않고, adjust 는 가진 보석(320)까지만 깎는다 → 💎0, 둘 다 가짐, 500 만 냄.

버그가 있으면
  BAD 💎500 으로 상품(500)+효과(180)=680 어치를 사고 500 만 냄 … 이 찍히고 exit 1.
  고쳐지면 OK … 가 찍히고 exit 0.

준비(evaluate 로만): 지금 파는 상품이 없어서(빼빼로 11/11 끝) 시험용 상품 「쿠키」를 PRIZES 에 넣음 · 보석 500 넣기 ·
  서버(FB.once) 답을 3초 늦게(느린 와이파이 흉내). Firebase 는 HY_FB_LOCAL(기기 안 가짜) — 진짜 서버에 안 감.
누르기는 모두 진짜 터치(touchscreen.tap — 단추 자리를 화면에서 찾아 손가락으로 톡).
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import asyncio, json, time
from playwright.async_api import async_playwright

PRICE = 500          # 시험용 상품 값
FX_ID, FX_PRICE = "fx-sparkle", 180
DELAY = 3000         # 서버 답 늦음 (ms) — 학원 와이파이가 느릴 때

async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 768, "height": 1024}, service_workers="block", has_touch=True, is_mobile=True,
                                       timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
                                      " localStorage.setItem('hyeng_nick','별님'); localStorage.setItem('hyeng_dev','qaprz742'); } }catch(e){}")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            await boot(pg); E = pg.evaluate
            async def tap(sel):   # 「정말 살까요?」 단추는 계속 흔들려서(애니메이션) locator.tap 이 기다리기만 함 → 화면에 보이게 한 뒤 그 자리를 손가락으로 톡
                await E("(s)=>{ const e=document.querySelector(s); if(e) e.scrollIntoView({block:'center'}); }", sel); await pg.wait_for_timeout(120)
                bx = await E("(s)=>{ const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2;"
                             " const h=document.elementFromPoint(x,y); return [x, y, !!(h && (h===e || e.contains(h)))]; }", sel)
                if not bx or not bx[2]: print("BAD 시험: 누를 단추가 없거나 가려짐", sel, bx); print("errs", real_errs(errs)[:4]); sys.exit(2)
                await pg.touchscreen.tap(bx[0], bx[1])

            # ── 준비: 시험용 상품 · 💎500 · 서버 답 3초 늦게 ──
            await E("""([price, delay])=>{ PRIZES.push({id:'t-cookie', name:'쿠키', emo:'🍪', price, to:'2099-12-31', note:'시험'});
                       Wallet.adjust(price-Wallet.gems(), '시험');
                       const o0=FB.once; FB.once=(p,v)=>new Promise(res=>setTimeout(()=>res(o0(p,v)), delay)); }""", [PRICE, DELAY])

            # ── 첫 화면 💎 상점 (진짜 터치) ──
            b = await E("()=>{ const e=document.getElementById('btnShop'); const r=e.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }")
            await pg.touchscreen.tap(b[0], b[1]); await pg.wait_for_timeout(800)
            st = await E("()=>({on:document.getElementById('shShop').classList.contains('on'), band:document.getElementById('shopPrize').style.display, g:Wallet.gems(), who:(Prize.who()||{}).id||null})")
            print("상점:", st, flush=True)
            if not st["on"] or st["band"] != "block" or st["g"] != PRICE or not st["who"]:
                print("BAD 시험 준비 실패 — 상점/상품 띠/보석/이름이 안 맞음", st); print("errs", real_errs(errs)[:4]); sys.exit(2)

            # ── 🎁 상품 「💎 500」 → 「💎500 정말 살까요?」 ──
            await tap("#shopPrize [data-act=pzarm][data-id=t-cookie]"); await pg.wait_for_timeout(400)
            await tap("#shopPrize [data-act=pzbuy][data-id=t-cookie]"); t0 = time.monotonic(); await pg.wait_for_timeout(150)
            m1 = await E("()=>document.getElementById('shopMsg').textContent")
            print("상품 누른 뒤:", m1, "💎", await E("()=>Wallet.gems()"), flush=True)

            # ── 「사는 중…」 동안: ✨ 달리기 탭 → 반짝이 발자국 「💎 180」 → 「💎180 정말 살까요?」 ──
            await tap("#shopTabs [data-tab=fx]"); await pg.wait_for_timeout(200)
            await tap(f"#shopFx [data-act=garm][data-id={FX_ID}]"); await pg.wait_for_timeout(400)
            fx_sure = await E("(s)=>!!document.querySelector(s)", f"#shopFx [data-act=gbuy][data-id={FX_ID}]")
            if fx_sure: await tap(f"#shopFx [data-act=gbuy][data-id={FX_ID}]")
            t1 = (time.monotonic() - t0) * 1000; await pg.wait_for_timeout(150)
            if t1 > DELAY - 300:   # 서버 답이 이미 왔을 수도 → 시험이 「사는 중」을 놓침 (버그 판정 아님)
                print(f"BAD 시험: 효과를 누르기 전에 서버 답 시간이 지남 ({t1:.0f}ms ≥ {DELAY-300}ms) — 기기가 느림, 다시 돌리기"); print("errs", real_errs(errs)[:4]); sys.exit(2)
            mid = await E("()=>({g:Wallet.gems(), busy:Prize._busy, msg:document.getElementById('shopMsg').textContent})")
            print("사는 중에 효과 누른 뒤:", mid, "| 효과 확인 단추 있었나:", bool(fx_sure), f"| 상품 누르고 {t1:.0f}ms 뒤", flush=True)

            # ── 서버 답이 온 뒤 ──
            await pg.wait_for_timeout(DELAY + 1500)
            r = await E("""(fx)=>{ const w=Prize.who(), pz=PRIZES.find(x=>x.id==='t-cookie');
                return FB.get('/hy/roster/pz/t-cookie').then(srv=>({g:Wallet.gems(), fx:Wallet.owns(fx), pz:Prize.bought(pz, w), srv:!!(srv && srv[w.id]),
                  log:Wallet.log().slice(-3).map(x=>[x[1], x[2]]), msg:document.getElementById('shopMsg').textContent})); }""", FX_ID)
            print(json.dumps(r, ensure_ascii=False), flush=True)
            print("errs", real_errs(errs)[:4])

            got = (PRICE if r["pz"] else 0) + (FX_PRICE if r["fx"] else 0)   # 손에 넣은 값어치
            spent = PRICE - r["g"]                                           # 실제로 낸 보석
            if got > spent:
                print(f"BAD 💎{PRICE} 으로 상품({PRICE})+효과({FX_PRICE})={got} 어치를 사고 {spent} 만 냄 — 「사는 중…」 동안 다른 물건 사기가 막히지 않고 상품 값을 모자란 만큼 덜 깎음 · 기록 {r['log']}")
                sys.exit(1)
            if got == 0:
                print(f"BAD 둘 다 안 사짐(시험 확인 필요) {r}"); sys.exit(1)
            print(f"OK 「사는 중…」 동안 다른 물건을 눌러도 낸 보석({spent}) = 산 값어치({got}) · 상품 {r['pz']} · 효과 {r['fx']}")
        finally:
            await br.close()

asyncio.run(main())
