"""(audit 1차 · v742) 📌 앱을 막 켜고 첫 화면 「이어서 하기 📚 📌 … Stage」를 바로 누르면 문장·대화 문제가 빠지는지 보는 재현 시험

무엇을 보나
  휴대폰(390×844 · 진짜 터치)에서 G3-4(elem) Stage 1 을 할 차례인 아이(푸는 중인 판은 없음, 마지막에 한 것 = 공부).
  준비만 evaluate 로 함(공부 저장 칸에 G3-4 책·elem 고름 · hyeng_last_kind=study · 푸는 중 판 지우기 · 문제 종류 세기).
  ① 앱을 새로 켬(reload) → 첫 화면 「이어서 하기 📌 G3-4 Stage 1」 을 진짜 터치 → 나온 판의 문제 종류를 셈.
     (StudyUI.go() 는 예문·도감·대화 자료 data/dex*·easy·bex·talk·mid·xtra 를 「받기 시작」만 하고 그 자리에서 바로 판을 만든다)
  ② 견줄 것: 앱을 다시 켬 → 「게임 시작」 → 「📚 Daily 30」 → 길 화면(여기서 자료를 받기 시작) → 자료가 다 오면
     같은 Stage 동그라미 → 「★1 배우기」 를 진짜 터치 → 문제 종류를 셈.
  문장·대화 문제(sent · talk · sent2 · order · sentp · conf · oxs · stk · gram)가 ①에 몇 개, ②에 몇 개인지 견준다.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 첫 화면 이어서 하기로 들어간 판은 문장·대화 문제 0개 (길 화면에서 들어간 같은 판은 N개) …」 이 찍히고 exit 1
  (위에 ① 누를 때 자료 상태 {dex · easy · talk · bex} 와 ①·② 판의 문제 종류 개수가 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0  (첫 화면 단추로 들어간 판에도 문장·대화 문제가 있음)
시험 준비가 안 되면(단추가 안 보임 · 판이 안 열림 · ②에도 문장 문제가 없음 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio
from playwright.async_api import async_playwright

SET, BOOK = "elem", "g34"
SENT = ("sent", "talk", "sent2", "order", "sentp", "conf", "oxs", "stk", "gram")

PREP = """([set, book])=>{ const s=Study.load(), L=Study.lessons(set); s.set=set; s.book=book; s.last=Object.assign(s.last||{}, {[set]:L[0].n}); Study.save();
  localStorage.setItem('hyeng_last_kind','study'); try{ StudyUI.clearCur(); }catch(e){} localStorage.removeItem('hyeng_study_cur_v1');
  return {cur:Study.cur(set), n:L.length}; }"""
DATA = """()=>({dex:JSON.stringify(DexData.st||{}), easy:Object.keys(EASY).length, talk:Object.keys(TALK).length, bex:Object.keys(BEX).length})"""
READY = """()=>[1,2,3].every(b=>(DexData.st||{})[b]==='ok') && Object.keys(EASY).length>0 && Object.keys(TALK).length>0 && Object.keys(BEX).length>0"""
LESSON = """()=>{ const e=document.getElementById('stLesson'); return !!e && e.style.display!=='none' && Array.isArray(StudyUI.qs) && StudyUI.qs.length>0; }"""
TYPES = """()=>{ const c={}; StudyUI.qs.forEach(q=>{ if(q.t!=='intro') c[q.t]=(c[q.t]||0)+1; }); return {c, tier:StudyUI.tier, set:StudyUI.set, n:(StudyUI.les||{}).n, i:(StudyUI._sel||{}).i}; }"""

def nsent(c):
    return sum(v for k, v in c.items() if k in SENT)

async def news(pg):
    try:
        b = pg.locator("#btnNewsOk")
        if await b.count() and await b.first.is_visible(): await b.first.tap(); await pg.wait_for_timeout(300)
    except Exception: pass

async def fresh(pg):
    """앱을 새로 켬 — 자바스크립트 안의 자료(EASY·TALK·BEX·도감)는 비어서 시작"""
    await pg.reload(); await settle(pg, 900); await news(pg)

async def main():
    errs = []; oops = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            st = await pg.evaluate(PREP, [SET, BOOK])
            print(f"준비: {BOOK}/{SET} · 할 차례 Stage 인덱스 {st['cur']} (Stage {st['n']}개) · 푸는 중 판 없음")

            # ① 앱을 막 켜고 첫 화면 「이어서 하기」 진짜 터치
            await fresh(pg)
            await pg.evaluate("()=>{ try{ refreshResume(); }catch(e){} }")
            btn = pg.locator("#btnResume")
            vis = await btn.is_visible()
            lbl = (await btn.inner_text()).replace("\n", " ").strip() if vis else ""
            kind = await pg.evaluate("()=>document.getElementById('btnResume').dataset.kind")
            pre = await pg.evaluate(DATA)
            print(f"① 켠 직후 첫 화면 단추 「{lbl}」 kind={kind} · 자료 {pre}")
            cold = None
            if not vis or kind != "study" or "📌" not in lbl:
                oops.append("첫 화면 「이어서 하기 📌 Stage」 단추가 안 보임")
            else:
                await btn.tap()
                try:
                    await pg.wait_for_function(LESSON, timeout=10000)
                    await pg.wait_for_timeout(300)
                    cold = await pg.evaluate(TYPES)
                    print(f"   → 판 열림 tier ★{cold['tier']} · {cold['set']} Stage 인덱스 {cold['i']} · 문제 종류 {cold['c']}")
                except Exception as e:
                    oops.append("첫 화면 단추로 판이 안 열림 " + str(e)[:80])
            try:
                await pg.wait_for_function(READY, timeout=20000)
                print(f"   (판이 열린 뒤 자료는 다 옴 {await pg.evaluate(DATA)})")
            except Exception:
                print(f"   (판이 열린 뒤에도 자료가 덜 옴 {await pg.evaluate(DATA)})")

            # ② 견줄 것: 다시 켬 → 게임 시작 → Daily 30 → 길 화면 → 자료가 다 오면 같은 Stage ★1 배우기
            await pg.evaluate("()=>{ try{ StudyUI.clearCur(); }catch(e){} localStorage.removeItem('hyeng_study_cur_v1'); }")
            await fresh(pg)
            warm = None
            try:
                await pg.locator("#btnGo").tap()
                await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
                await pg.wait_for_timeout(300)
                await pg.locator("#selRule [data-v='daily']").first.scroll_into_view_if_needed()
                await pg.locator("#selRule [data-v='daily']").first.tap()
                await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
                await pg.wait_for_function(READY, timeout=20000)     # 길 화면이 받기 시작한 자료가 다 올 때까지
                ci = cold["i"] if cold and cold.get("i") is not None else st["cur"]
                dot = f"#stPath .stDot[data-s='{SET}'][data-i='{ci}']"
                await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
                await pg.wait_for_timeout(300)
                await pg.locator(dot).tap(force=True)        # 동그라미가 통통 튀어서 force (누름은 진짜 터치)
                go = f"#stPop [data-act='go'][data-i='{ci}']"
                await pg.wait_for_selector(go, timeout=5000)
                glbl = (await pg.inner_text(go)).replace("\n", " ").strip()
                await pg.locator(go).tap()
                await pg.wait_for_function(LESSON, timeout=10000)
                await pg.wait_for_timeout(300)
                warm = await pg.evaluate(TYPES)
                print(f"② 길 화면 「{glbl}」 → 판 열림 tier ★{warm['tier']} · {warm['set']} Stage 인덱스 {warm['i']} · 문제 종류 {warm['c']}")
            except Exception as e:
                oops.append("길 화면에서 같은 판을 못 엶 " + str(e)[:120])
        finally:
            await br.close()

    re_ = real_errs(errs)
    print("errs", re_[:5])
    if cold is None or warm is None:
        print("OOPS " + " · ".join(oops)); sys.exit(2)
    if cold["tier"] != warm["tier"] or cold["n"] != warm["n"]:
        print(f"OOPS ①과 ②가 다른 판 (① ★{cold['tier']} {cold['n']} · ② ★{warm['tier']} {warm['n']})"); sys.exit(2)
    nc, nw = nsent(cold["c"]), nsent(warm["c"])
    print(f"문장·대화 문제: ① 첫 화면 이어서 하기 {nc}개 · ② 길 화면 {nw}개")
    if nw == 0:
        print("OOPS 길 화면에서 들어간 판에도 문장·대화 문제가 없음 — 견줄 수 없음"); sys.exit(2)
    if nc == 0:
        print(f"BAD 첫 화면 이어서 하기로 들어간 판은 문장·대화 문제 0개 (길 화면에서 들어간 같은 ★{warm['tier']} 판은 {nw}개) — "
              f"자료(예문·대화) {pre} 가 오기 전에 판을 만듦 (① {cold['c']} · ② {warm['c']})")
        sys.exit(1)
    print(f"OK 첫 화면 이어서 하기로 들어간 판에도 문장·대화 문제 {nc}개 (길 화면 {nw}개)")
    sys.exit(0)

asyncio.run(main())
