"""공용 패드에서 채운 도감 빙고 줄·판·앨범 💎 를 집 내 기기에서 또 받는지 (audit 1차 · v742)

무엇을 보나
  아이(지어낸 별명 「별이」)의 집 기기는 전에 📖 도감을 한 번 연 적이 있다(평소 쓰던 기기).
    ① 학원 공용 패드(한양패드1): 🧭 오늘의 코스 → Daily 30 → 「나는 누구?」 별이 →  ✕ 메뉴
       → 달리기에서 「🧩 여러 단어」(3~4학년) 앨범 6단어를 모음(닫힌 ✨ 카드)
       → 📖 단어 도감 → 3~4학년 탭 → 🧩 여러 단어 → 「✨ 새 카드 6장 열기」 → 뜻 문제 6개를 눌러 맞힘
       → 빙고 2줄 + 판 완성 + 앨범 완성 💎 가 패드 손님 칸에 들어오고, 그 💎 와 단어 6개가 별이에게 배달됨(/hy/gift)
    ② 집 내 기기(별이)를 켬 → 📦 「수업에서 받은 것」 받았어요 → 📖 단어 도감 열기
  ② 에서 「도감 빙고 …」 💎 가 또 들어오는지 본다. 같은 줄·판·앨범 💎 는 이미 ① 에서 받아 배달됐으므로 0 이어야 통과.

버그가 있으면
  배달된 단어는 내 기기에 「열린 카드」로 들어가는데(Gift.recv → Dex.add(en,true)), 내 기기 지갑에는 그 줄·판·앨범의
  「받았음」 키(br-·bf-·da-)가 없어서 도감을 열 때 Dex.settle 이 또 준다
  → 「BAD 패드에서 받아 배달된 도감 💎14 를 내 기기에서 또 💎14 …」 찍고 exit 1.
  고쳐지면(받은 키도 같이 배달 · 또는 recv 로 넣은 단어의 줄은 보석 없이 받은 것으로) 「OK …」 exit 0.

준비만 evaluate·저장 넣기로: 가짜 서버(HY_FB_LOCAL) 안의 명단 · 선생님이 켠 주간 보스(HyBoss.setup — 공용 패드 Daily 30 에서
  「나는 누구?」 창이 뜨는 조건) · 달리기로 모은 단어(Dex.add(en) = 달리기가 단어를 주울 때 부르는 것 · 닫힌 카드 · 3D 달리기는 쓰지 않음).
  기기 사이의 「서버」는 hyeng_fb_local 을 다음 기기에 옮겨 넣어 흉내 낸다. 누르기(이름·도감·카드·뜻·받았어요)는 모두 page.click.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

ROSTER = {"t": {"a1": {"n": "A1", "e": "🍎"}},
          "k": {"k1": {"n": "하늘", "t": "a1"}, "k2": {"n": "별이", "t": "a1"}, "k3": {"n": "바다", "t": "a1"}}}
FB0 = {"hy": {"roster": ROSTER}}
KID = "k2"
ALB = "g34-more"        # 3~4학년 「🧩 여러 단어」 — 6단어(가로 2줄 · 판 1 · 앨범 1) — 가장 작은 앨범
BINGO = "/^도감 (빙고|보상)/"

async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            async def mkctx(nick, fb, name):
                ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True)
                init = ("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
                        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_fb_local', %s); } }catch(e){}"
                        % (json.dumps(nick), json.dumps(fb)))
                await ctx.add_init_script(init)
                return ctx

            async def newpage(ctx, name):
                pg = await ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(name + ": " + str(e)))
                pg.on("console", lambda m: errs.append(name + ": " + m.text) if m.type == "error" else None)
                await boot(pg)
                return pg

            async def bingo_sum(pg):
                return await pg.evaluate("()=>Wallet.log().filter(r=>%s.test(String(r[2]||''))).map(r=>[r[1], r[2]])" % BINGO)

            # ── ⓪ 집 내 기기(별이) — 평소 쓰던 기기: 📖 도감을 한 번 열어 봄 ──
            print("⓪ 집 내 기기 (전에 도감을 연 적 있음)")
            cB = await mkctx("별이", json.dumps(FB0), "내기기")
            B = await newpage(cB, "내기기")
            await B.wait_for_function("()=>{ const m=Kid.me(); return !!(m && m.id==='%s'); }" % KID, timeout=20000)
            await B.click("#btnDex"); await B.wait_for_selector("#shDex.on", timeout=8000); await B.wait_for_timeout(400)
            await B.click("#btnDexClose"); await B.wait_for_timeout(300)
            print("  내 기기 이름:", await B.evaluate("()=>[Kid.me().id, Kid.personal(), JSON.parse(localStorage.getItem('hyeng_dex_v1')||'{}').lay, Wallet.gems()]"))
            fb = await B.evaluate("()=>localStorage.getItem('hyeng_fb_local')")
            await B.close()

            # ── ① 공용 패드 ──
            print("① 공용 패드 (한양패드1)")
            cA = await mkctx("한양패드1", fb, "패드")
            A = await newpage(cA, "패드")
            # 준비: 선생님이 켠 주간 보스 (공용 패드 Daily 30 에서 「나는 누구?」 창이 뜨는 조건)
            await A.evaluate("()=>HyBoss.refresh(true).then(()=>HyBoss.setup({on:true, team:false, split:'eq', restart:true})).then(()=>HyBoss.refresh(true))")
            await A.wait_for_selector("#crsBtn:not([hidden])", timeout=15000)
            await A.click("#crsBtn")                                              # 🧭 오늘의 코스 「📚 공부부터 가요」 → Daily 30
            await A.wait_for_selector("#kidPick .kpK[data-kp=%s]" % KID, timeout=15000)
            await A.click("#kidPick .kpK[data-kp=%s]" % KID)                       # 👤 나는 누구? → 별이
            await A.wait_for_timeout(600)
            g = await A.evaluate("()=>{ const g=Kid.guest(); return [g && g.id, Kid.k('hyeng_wallet_v1'), Kid.k('hyeng_dex_v1')]; }")
            print("  고른 손님:", g)
            if g[0] != KID:
                print("SETUP-FAIL 공용 패드에서 별이 손님이 안 됨", g); sys.exit(2)
            await A.click("#scStudy .sbX"); await A.wait_for_selector("#scStart.on", timeout=8000)   # ✕ 메뉴로
            # 준비: 달리기에서 앨범 단어를 주움 (달리기가 부르는 Dex.add — 닫힌 ✨ 카드 · 단어는 별이에게 배달 줄에 들어감)
            words = await A.evaluate("(id)=>{ const A=Dex.album(id); A.words.forEach(w=>Dex.add(w.en)); return A.words.map(w=>w.en); }", ALB)
            print("  달리기로 모은 단어(닫힌 카드):", words, await A.evaluate("()=>Dex.sealedCount()"), "장")
            g0 = await A.evaluate("()=>Wallet.gems()")
            # 📖 단어 도감 → 3~4학년 탭 → 🧩 여러 단어 → ✨ 새 카드 열기 → 뜻 맞히기
            await A.click("#btnDex"); await A.wait_for_selector("#shDex.on", timeout=8000)
            grade = await A.evaluate("(id)=>Dex.album(id).g", ALB)
            await A.click("#dexGr [data-g=%s]" % grade); await A.wait_for_timeout(200)
            await A.click("#dexShelf [data-a='%s']" % ALB); await A.wait_for_selector("#dexGrid [data-openall]", timeout=5000)
            await A.click("#dexGrid [data-openall]")
            n_ok = 0
            for i in range(len(words)):
                await A.wait_for_selector("#coQ.on", timeout=8000)
                ko = await A.evaluate("()=>CardOpen.cur && CardOpen.cur.ko")      # 지금 카드의 뜻 (읽기만)
                await A.locator("#cOpenIn .coOpts button", has_text=ko).first.click()
                await A.wait_for_selector("#coFoot [data-next]", timeout=5000)
                msg = await A.evaluate("()=>document.getElementById('coMsg').textContent")
                if "정답" in msg: n_ok += 1
                if "빙고" in msg or "앨범" in msg: print("  카드 %d 뒤: %s" % (i + 1, msg[:90]))
                await A.click("#coFoot [data-next]"); await A.wait_for_timeout(250)
            pb = await bingo_sum(A)
            pad_bingo = sum(r[0] for r in pb)
            print("  카드 정답 %d/%d · 패드 손님 칸 도감 💎 기록 %s · 지갑 %d → %d" % (n_ok, len(words), pb, g0, await A.evaluate("()=>Wallet.gems()")))
            await A.click("#btnDexClose"); await A.wait_for_timeout(3600)       # 📦 Gift.add 가 3초 뒤 서버로 보냄
            gift = await A.evaluate("()=>FB.get('/hy/gift/%s').then(G=>Object.values(G||{}).map(v=>({g:v.g|0, p:v.p|0, dx:String(v.dx||'').split(',').filter(Boolean).length, from:v.from})))" % KID)
            print("  서버 배달 칸 /hy/gift/%s: %s" % (KID, gift))
            fb = await A.evaluate("()=>localStorage.getItem('hyeng_fb_local')")
            await cA.close()
            if not pad_bingo or not gift or not any(x["g"] > 0 for x in gift):
                print("SETUP-FAIL 패드에서 도감 💎 가 안 생겼거나 배달 칸이 비었음", pb, gift); sys.exit(2)

            # ── ② 집 내 기기를 켬 (서버 = 패드가 쓴 것) ──
            print("② 집 내 기기를 다시 켬")
            await cB.add_init_script("try{ if(!localStorage.getItem('t_fb2')){ localStorage.setItem('t_fb2','1'); localStorage.setItem('hyeng_fb_local', %s); } }catch(e){}" % json.dumps(fb))
            B = await newpage(cB, "내기기")
            await B.wait_for_selector("#actNote.on", timeout=20000)             # 켠 지 3초쯤 📦 수업에서 받은 것
            print("  📦:", (await B.evaluate("()=>document.getElementById('actNote').innerText")).replace("\n", " | "))
            await B.click("#actNote button"); await B.wait_for_timeout(300)     # 받았어요!
            gB1 = await B.evaluate("()=>Wallet.gems()")                         # 📦 배달 받은 뒤
            await B.click("#btnDex"); await B.wait_for_selector("#shDex.on", timeout=8000); await B.wait_for_timeout(500)
            dm = await B.evaluate("()=>document.getElementById('dexMsg').textContent")
            gB2 = await B.evaluate("()=>Wallet.gems()")
            bb = await bingo_sum(B)
            my_bingo = sum(r[0] for r in bb)
            log = await B.evaluate("()=>Wallet.log().map(r=>[r[1], r[2]])")
            print("  내 기기 💎 (📦 받은 뒤) %d → (📖 도감 연 뒤) %d · 도감 안내: %s" % (gB1, gB2, dm[:80]))
            print("  내 기기 보석 기록:", log)
            await cB.close()

            e = real_errs(errs)
            print("errs", e[:6])
            if my_bingo > 0:
                print("BAD 공용 패드에서 받아 배달된 도감 줄·판·앨범 💎%d 를 내 기기에서 도감을 열자 또 💎%d (%s) — 같은 보상 두 번"
                      % (pad_bingo, my_bingo, " · ".join(r[1] for r in bb)))
                sys.exit(1)
            print("OK 패드에서 받은 도감 💎%d 는 배달로 한 번만 — 내 기기에서 도감을 열어도 또 안 줌" % pad_bingo)
        finally:
            try: await br.close()
            except Exception: pass

asyncio.run(main())
