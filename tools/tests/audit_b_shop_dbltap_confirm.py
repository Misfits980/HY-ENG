"""상점 「정말 살까요?」 를 같은 자리 톡톡 두 번으로 건너뛰나 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭 크기 화면 · 진짜 터치(touchscreen.tap)로
  ① 상점 → ✨ 달리기 → 「반짝이 발자국 💎 180」 단추를 0.08초 사이로 두 번 톡 (💎200)
     → 첫 톡은 「💎180 정말 살까요?」 를 보여 주기만 해야 하고, 💎200 · 산 물건 없음 이어야 한다.
  ② 🎁 진짜 상품(시험용 상품 하나 · 💎500 · Firebase 는 기기 안 가짜 HY_FB_LOCAL) 「💎 500」 을
     0.09초 사이로 두 번 톡 (💎600) → 💎600 · 산 기록 없음 · 「정말 살까요?」 가 보여야 한다.
  (참고) 고쳐진 뒤에도 보통 흐름(톡 → 1초 쉼 → 「정말 살까요?」 톡)은 사져야 한다 — 시험이 맞는지 확인용.
버그가 있으면
  첫 톡이 같은 자리에 「정말 살까요?」 단추를 다시 그리고, 두 번째 톡이 그 단추를 눌러 확인 없이 사진다.
  「BAD ① 반짝이 발자국 … 💎200→20 …」 · 「BAD ② 진짜 상품 … 💎600→100 …」 줄이 찍히고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0.
누르기는 모두 진짜 터치. 준비(지갑 💎 넣기 · 시험용 상품 넣기)만 evaluate.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

INIT = """window.HY_FB_LOCAL=true;
try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');
  localStorage.setItem('hyeng_nick','QA토끼'); localStorage.setItem('hyeng_dev','qaauditb');
  localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:200, earned:200, pts:0, owned:[], wear:{}, paid:{}})); } }catch(e){}"""

TEST_PRIZE = {"id": "t-cookie", "name": "쿠키", "emo": "🍪", "price": 500, "to": "2099-12-31", "note": "시험용"}

# 지갑·화면 상태 읽기 (읽기만)
STATE = """(pid)=>{ const p=PRIZES.find(x=>x.id===pid);
  const sh=document.getElementById('shShop'), sure=[...sh.querySelectorAll('.sBtn.sure, [data-act$=buy]')].filter(e=>e.offsetParent!==null).map(e=>e.innerText.replace(/\\s+/g,' ').trim());
  return {gems:Wallet.gems(), owned:Wallet.owned(), log:Wallet.log().slice(-3).map(x=>x[2]+':'+x[1]),
    msg:(document.getElementById('shopMsg')||{}).textContent||'', sure, ask:/정말|살까요/.test(sh.innerText),
    prizeBought: p ? Prize.bought(p, Prize.who()) : null }; }"""

# 단추 가운데 좌표 + 그 자리에 정말 그 단추가 맨 위에 있는지
BOX = """(s)=>{ const e=document.querySelector(s); if(!e) return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect();
  const x=r.left+r.width/2, y=r.top+r.height/2, t=document.elementFromPoint(x,y);
  return {x, y, txt:e.innerText.replace(/\\s+/g,' ').trim(), hit: !!t && (t===e || e.contains(t))}; }"""


async def tap_sel(pg, sel, wait=700):
    b = await pg.evaluate(BOX, sel)
    if not b: return None
    await pg.wait_for_timeout(150)
    b = await pg.evaluate(BOX, sel)
    await pg.touchscreen.tap(b["x"], b["y"]); await pg.wait_for_timeout(wait)
    return b


async def dbl_tap(pg, sel, gap):
    b = await pg.evaluate(BOX, sel)
    if not b: return None
    await pg.wait_for_timeout(200)
    b = await pg.evaluate(BOX, sel)          # 스크롤이 멈춘 뒤 좌표
    await pg.touchscreen.tap(b["x"], b["y"]); await pg.wait_for_timeout(gap); await pg.touchscreen.tap(b["x"], b["y"])
    return b


async def main():
    errs, bad = [], []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1.5, service_workers="block",
                                       has_touch=True, is_mobile=True, timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            await boot(pg); E = pg.evaluate
            # 준비: 시험용 진짜 상품 하나 (지금은 파는 중인 상품이 없음) · 💎200
            await E("(p)=>{ PRIZES.push(p); Wallet.adjust(200-Wallet.gems(), '시험 준비'); }", TEST_PRIZE)

            # ── ① 달리기 효과 「💎 180」 톡톡 ──
            b = await tap_sel(pg, "#btnShop", 900)
            if not b: print("BAD 시험 실수: 상점 단추를 못 찾음"); sys.exit(2)
            s0 = await E(STATE, TEST_PRIZE["id"])
            sel = "#shShop [data-act=garm][data-id=fx-sparkle]"
            b = await dbl_tap(pg, sel, 80)
            if not b: print("BAD 시험 실수: 「반짝이 발자국」 가격 단추가 없음", s0); sys.exit(2)
            await pg.wait_for_timeout(700)
            s1 = await E(STATE, TEST_PRIZE["id"])
            print("① 누른 단추:", b["txt"], "· 맨 위:", b["hit"], "· 전 💎", s0["gems"], flush=True)
            print("   톡톡(0.08초) 뒤:", json.dumps(s1, ensure_ascii=False), flush=True)
            if s1["gems"] != s0["gems"] or "fx-sparkle" in s1["owned"]:
                bad.append("① 반짝이 발자국 「💎 180」 톡톡 두 번 → 「정말 살까요?」 없이 사짐: 💎%d→%d · owned %s · 기록 %s"
                           % (s0["gems"], s1["gems"], s1["owned"], s1["log"][-1:]))
            else:
                print("   (확인 단계 보임:", s1["sure"], ")", flush=True)
                # 참고: 보통 흐름 — 1초 쉬고 「정말 살까요?」 를 톡 → 사져야 (시험이 진짜 단추를 누르고 있는지)
                await pg.wait_for_timeout(1000)
                c = await tap_sel(pg, "#shShop [data-id=fx-sparkle].sure, #shShop [data-act=gbuy][data-id=fx-sparkle]", 700)
                s1b = await E(STATE, TEST_PRIZE["id"])
                print("   (참고) 1초 뒤 「정말 살까요?」 톡:", c and c["txt"], "→ 💎", s1b["gems"], s1b["owned"], flush=True)

            # ── ② 🎁 진짜 상품 「💎 500」 톡톡 ──
            await tap_sel(pg, "#btnShopClose", 400)
            await E("()=>{ Wallet.adjust(600-Wallet.gems(), '시험 준비'); }")
            await tap_sel(pg, "#btnShop", 900)
            s2 = await E(STATE, TEST_PRIZE["id"])
            sel = "#shShop [data-act=pzarm][data-id=t-cookie]"
            b = await dbl_tap(pg, sel, 90)
            if not b: print("BAD 시험 실수: 진짜 상품 가격 단추가 없음", s2); sys.exit(2)
            await pg.wait_for_timeout(1500)
            s3 = await E(STATE, TEST_PRIZE["id"])
            print("② 누른 단추:", b["txt"], "· 맨 위:", b["hit"], "· 전 💎", s2["gems"], flush=True)
            print("   톡톡(0.09초) 뒤:", json.dumps(s3, ensure_ascii=False), flush=True)
            if s3["gems"] != s2["gems"] or s3["prizeBought"]:
                bad.append("② 🎁 진짜 상품 「💎 500」 톡톡 두 번 → 「정말 살까요?」 없이 사짐: 💎%d→%d · 산 표시 %s · 기록 %s · 안내 「%s」"
                           % (s2["gems"], s3["gems"], s3["prizeBought"], s3["log"][-1:], s3["msg"]))
            else:
                print("   (확인 단계 보임:", s3["sure"], ")", flush=True)
        finally:
            await br.close()
    e = real_errs(errs)
    print("errs", e[:5])
    if bad:
        for x in bad: print("BAD", x)
        sys.exit(1)
    print("OK 상점 가격 단추를 톡톡 두 번 눌러도 「정말 살까요?」 에서 멈춤 (달리기 효과 · 진짜 상품 둘 다 💎 그대로)")


asyncio.run(main())
