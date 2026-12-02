"""팀 대항전 우승 💎10 · 짝 퀘스트 💎15 를 공용 패드마다 · 그리고 내 기기에서 또 받는지 (audit 1차 · v742)

무엇을 보나
  지난주 우승 팀 아이(지어낸 별명 「별이」 · 이번 주 짝 퀘스트도 다 채움)가
    ① 학원 공용 패드1(한양패드1): 🧭 오늘의 코스 → Daily 30 → 「나는 누구?」 별이 → 🤝 짝 칩 → 「🎁 💎15 받기」
       → ✕ 메뉴 → 실시간 줄 → 🏆 전체 랭킹 → 🎲 팀 대항 탭(지난주 우승 💎10)
    ② 공용 패드2(한양패드2)에서 똑같이
    ③ 집 내 기기(별이)를 켜서 📦 「수업에서 받은 것」 받았어요 → Daily 30 🤝 짝 칩 → 받기 → 🏆 랭킹 → 🎲 팀 대항 탭
  를 실제로 눌렀을 때(page.click) 우승 💎(Cup.prize) · 짝 💎(PairQ.claim) 가 모두 몇 번 주어지는지 센다.
  둘 다 「아이마다 한 번」이어야 한다 → 우승 💎 합 10 · 짝 💎 합 15 여야 통과.

버그가 있으면
  공용 패드 손님 칸 지갑(hyeng_wallet_v1@<아이>)마다 「받았음」 표시(paid: cup-<월>-<아이> · pq-<주>)가 따로라 패드마다 또 주고,
  그 💎 가 아이 기기로 배달된 뒤 아이 기기에서도 또 줌 → 「BAD … 우승 💎30 (3번) · 짝 퀘스트 💎45 (3번) …」 찍고 exit 1.
  고쳐지면(서버에 한 번만 쓰기 · 또는 손님 패드는 못 받게) 「OK …」 exit 0.

준비만 evaluate·저장 넣기로: 가짜 서버(HY_FB_LOCAL) 안의 명단·지난주 점수 · 선생님이 켠 주간 보스(HyBoss.setup — 공용 패드 Daily 30 에서
  「나는 누구?」 창이 뜨는 조건) · 순위 서버가 별이에게 준 답(hyeng_board: 실시간 줄 + me.pq 짝 퀘스트 — 순위 서버는 바깥 주소라 막힘).
  기기 사이의 「서버」는 hyeng_fb_local 을 다음 기기에 옮겨 넣어 흉내 낸다. 누르기는 모두 page.click.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime
from playwright.async_api import async_playwright

KST = datetime.timezone(datetime.timedelta(hours=9))
today = datetime.datetime.now(KST).date()
THIS_MON = today - datetime.timedelta(days=today.weekday())
LAST_MON = THIS_MON - datetime.timedelta(days=7)
WED = (LAST_MON + datetime.timedelta(days=2)).isoformat()          # 지난주 수요일 — 별이만 50문제 → 별이 팀 우승
WS = int(datetime.datetime(THIS_MON.year, THIS_MON.month, THIS_MON.day, tzinfo=KST).timestamp() * 1000)   # 이번 주 월요일 0시(한국) — 짝 퀘스트 주
ROSTER = {"t": {"a1": {"n": "A1", "e": "🍎"}},
          "k": {"k1": {"n": "하늘", "t": "a1"}, "k2": {"n": "별이", "t": "a1"}, "k3": {"n": "바다", "t": "a1"},
                "k4": {"n": "구름", "t": "a1"}, "k5": {"n": "달이", "t": "a1"}}}
FB0 = {"hy": {"roster": ROSTER, "day": {WED: {"k2": {"so": 50}}}}}
PQ = {"ws": WS, "goal": 6, "sum": 6, "mem": [{"n": "별이", "c": 3, "me": 1}, {"n": "하늘", "c": 3}], "ch": []}
BOARD = {"t": 0, "boards": {"study": [{"nick": "하늘", "score": 120, "mv": 0}], "words": [], "run": [],
                            "me": {"pq": PQ}, "who": "별이", "ws": WS}}
KID = "k2"

async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            async def dev(nick, fb, name):
                ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True)
                init = ("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
                        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_fb_local', %s);"
                        " const b=%s; b.t=Date.now(); localStorage.setItem('hyeng_board', JSON.stringify(b)); } }catch(e){}"
                        % (json.dumps(nick), json.dumps(fb), json.dumps(BOARD)))
                await ctx.add_init_script(init)
                pg = await ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(name + ": " + str(e)))
                pg.on("console", lambda m: errs.append(name + ": " + m.text) if m.type == "error" else None)
                await boot(pg)
                return ctx, pg

            async def pair(pg, name):
                """Daily 30 위 막대의 🤝 짝 칩 → 「🎁 💎15 받기」 → 닫기"""
                try:
                    await pg.wait_for_selector("#sbChips .sbChip[data-sbk=pq]", timeout=10000)
                except Exception:
                    print("  [%s] 🤝 짝 칩이 안 뜸" % name); return
                await pg.click("#sbChips .sbChip[data-sbk=pq]"); await pg.wait_for_selector("#pqMt [data-rw]", timeout=8000)
                b = await pg.evaluate("()=>{ const b=document.querySelector('#pqMt [data-rw]'); return [b.disabled, b.textContent]; }")
                if not b[0]:
                    await pg.click("#pqMt [data-rw]"); await pg.wait_for_timeout(400)
                print("  [%s] 🤝 짝 퀘스트: %s → %s" % (name, b[1], await pg.evaluate("()=>(document.querySelector('#pqMt [data-rw]')||{}).textContent||''")))
                await pg.click("#pqMt [data-x]"); await pg.wait_for_timeout(200)

            async def cup_tab(pg, name):
                """첫 화면 실시간 줄 → 🏆 전체 랭킹 → 🎲 팀 대항 (「○○ 맞아요?」 가 뜨면 네)"""
                await pg.wait_for_selector("#lrBar:not([hidden])", timeout=15000)
                await pg.click("#lrBar"); await pg.wait_for_selector("#lrPanel [data-all]", timeout=8000)
                await pg.click("#lrPanel [data-all]"); await pg.wait_for_selector("#scRank.on", timeout=8000)
                await pg.click("#selRankDiff .opt[data-v=cup]")
                for _ in range(60):
                    if await pg.locator("#kidAsk [data-ka=y]").count():
                        await pg.click("#kidAsk [data-ka=y]")
                    if await pg.locator("#scRank .cupHd").count(): break
                    await pg.wait_for_timeout(150)
                await pg.wait_for_timeout(300)
                pz = await pg.evaluate("()=>{ const e=document.querySelector('#scRank .cpPrize'); return e ? e.textContent : ''; }")
                me = await pg.evaluate("()=>{ const e=document.querySelector('#scRank .cpMe'); return e ? e.textContent.slice(0,60) : ''; }")
                print("  [%s] 🎲 팀 대항 탭: %s | %s" % (name, pz or "(우승 💎 줄 없음)", me))

            async def wins(pg):
                """이 기기 지금 지갑(공용 패드면 손님 칸)에 적힌 [우승 💎 합, 짝 💎 합]"""
                return await pg.evaluate("""()=>{ const L=Wallet.log(), s=re=>L.filter(r=>re.test(String(r[2]||''))).reduce((a,r)=>a+(r[1]|0),0);
                  return [s(/^팀 대항전 우승/), s(/짝 퀘스트/)]; }""")

            async def pad_turn(ctx, pg, name):
                await pg.click("#crsBtn")                                    # 🧭 오늘의 코스 「📚 공부부터 가요」 → Daily 30
                await pg.wait_for_selector("#kidPick .kpK[data-kp=%s]" % KID, timeout=15000)
                await pg.click("#kidPick .kpK[data-kp=%s]" % KID)             # 👤 나는 누구? → 별이
                await pg.wait_for_timeout(600)
                g = await pg.evaluate("()=>{ const g=Kid.guest(); return [g && g.id, Kid.k('hyeng_wallet_v1')]; }")
                print("  [%s] 고른 손님: %s" % (name, g))
                await pair(pg, name)
                await pg.click("#scStudy .sbX"); await pg.wait_for_selector("#scStart.on", timeout=8000)   # ✕ 메뉴로
                await cup_tab(pg, name)
                w = await wins(pg)
                await pg.wait_for_timeout(3600)                              # 📦 Gift.add 가 3초 뒤 서버로 보냄
                gift = await pg.evaluate("()=>FB.get('/hy/gift/%s').then(G=>Object.values(G||{}).map(v=>[v.g|0, v.from]))" % KID)
                print("  [%s] 손님 지갑 [우승 💎, 짝 💎] = %s · 서버 배달 칸 %s" % (name, w, gift))
                st = await pg.evaluate("()=>localStorage.getItem('hyeng_fb_local')")
                await ctx.close()
                return w, st

            # ── ① 공용 패드1 ──
            print("① 공용 패드1")
            c1, A = await dev("한양패드1", json.dumps(FB0), "패드1")
            # 준비: 선생님이 켠 주간 보스 (공용 패드 Daily 30 에서 「나는 누구?」 창이 뜨는 조건)
            await A.evaluate("()=>HyBoss.refresh(true).then(()=>HyBoss.setup({on:true, team:false, split:'eq', restart:true})).then(()=>HyBoss.refresh(true))")
            print("  지난주 월요일:", await A.evaluate("()=>HyBoss.monday(Date.now()-7*864e5)"), "(파이썬 셈 %s)" % LAST_MON)
            w1, fb = await pad_turn(c1, A, "패드1")
            # ── ② 공용 패드2 ──
            print("② 공용 패드2")
            c2, P2 = await dev("한양패드2", fb, "패드2")
            w2, fb = await pad_turn(c2, P2, "패드2")

            # ── ③ 별이 내 기기 ──
            print("③ 별이 내 기기")
            c3, B = await dev("별이", fb, "별이 기기")
            got = 0
            try:
                await B.wait_for_selector("#actNote.on button", timeout=20000)   # 📦 수업에서 받은 것 (켤 때 저절로)
                got = await B.evaluate("()=>{ const t=document.querySelector('#actNote').textContent; const m=t.match(/💎 보석 \\+(\\d+)/); return m ? +m[1] : 0; }")
                print("  📦 배달:", await B.evaluate("()=>document.querySelector('#actNote').textContent.replace(/\\s+/g,' ').slice(0,90)"))
                await B.click("#actNote.on button")                            # 받았어요!
            except Exception as e:
                print("  📦 배달 창이 안 뜸:", str(e)[:80])
            await B.wait_for_timeout(400)
            print("  내 기기 =", await B.evaluate("()=>{ const m=Kid.me(); return [m && m.id, Kid.personal()]; }"))
            await B.click("#crsBtn")                                           # Daily 30
            await B.wait_for_selector("#scStudy.on", timeout=10000); await B.wait_for_timeout(600)
            await pair(B, "별이 기기")
            await B.click("#scStudy .sbX"); await B.wait_for_selector("#scStart.on", timeout=8000)
            await cup_tab(B, "별이 기기")
            w3 = await wins(B)
            total = await B.evaluate("()=>Wallet.gems()")
            log = await B.evaluate("()=>Wallet.log().map(r=>[r[1], String(r[2]||'')])")
            print("  별이 기기 지갑 💎 %s · 기록 %s" % (total, log))
            await c3.close()

            W = [w1, w2, w3]
            cup = sum(w[0] for w in W); pq = sum(w[1] for w in W)
            ncup = sum(1 for w in W if w[0] > 0); npq = sum(1 for w in W if w[1] > 0)
            print("우승 💎: 패드1 %s · 패드2 %s · 내 기기 %s → 합 %s (%s번)" % (w1[0], w2[0], w3[0], cup, ncup))
            print("짝 💎  : 패드1 %s · 패드2 %s · 내 기기 %s → 합 %s (%s번)" % (w1[1], w2[1], w3[1], pq, npq))
            print("별이 기기 지갑 💎 %s (배달로 받은 💎 %s 포함)" % (total, got))
            print("errs", real_errs(errs)[:6])
            if cup > 10 or pq > 15:
                print("BAD 「아이마다 한 번」 보상을 기기마다 또 받음 — 지난주 우승 💎%s (%s번) · 짝 퀘스트 💎%s (%s번) · 별이 지갑 💎%s (공용 패드 손님 칸 · 내 기기 지갑마다 「받았음」 표시가 따로)" % (cup, ncup, pq, npq, total))
                return 1
            if cup < 10 or pq < 15:
                print("FAIL 시험 준비 — 우승 💎%s · 짝 💎%s 를 한 번도 못 받음 (화면 흐름이 바뀌었는지 확인)" % (cup, pq))
                return 2
            print("OK 지난주 우승 💎10 · 짝 퀘스트 💎15 는 기기 셋을 거쳐도 한 번씩만")
            return 0
        finally:
            await br.close()

sys.exit(asyncio.run(main()))
