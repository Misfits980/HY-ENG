"""(audit 1차 · v742) 📝 선생님 시험 — 문제마다 ⏱ 시간이 줄 때 새로고침하면 같은 문제에 시간이 처음부터 다시 주어지는지

무엇을 보나
  · 선생님이 연 📝 시험(G3-4 단어 12개 · 「열어 두기」)을 아이 기기(갤럭시 탭 크기 · 터치)에서 봄
  · 「📝 시험 시작」을 진짜 터치 → 안내 카드 「확인」 터치 → 첫 문제 ⏱ 이 보임
  · 아무것도 안 고르고 4.5초 기다림 (⏱ 7 → ⏱ 3 쯤)
  · 새로고침(갤럭시 탭 크롬 화면 끌어내리기와 같음) → 다시 뜬 「📝 시험 시작」을 터치 → 이어서(exResume)
  · 같은 문제가 다시 나오면, 남은 시간이 「새로고침 전에 남았던 만큼(또는 그보다 적게)」이어야 함
    (시험은 앱을 숨겨도 시간이 가게 해 두었음 — 「사전 보고 오기 막기」 · 다시 불러오기도 같아야)
버그가 있으면
  · 「BAD 새로고침 뒤 같은 문제(…)에 ⏱7 이 다시 가득 …」 을 찍고 exit 1
  · 고쳐지면(남은 시간만 주거나 바로 시간 끝 처리) 「OK …」 를 찍고 exit 0
준비만 evaluate 로: 가짜(이 기기 안) 서버에 선생님이 연 시험 넣기 · 새 소식 창 닫기 · 화면 글자 읽기
진짜 Firebase·시트에는 안 감 (window.HY_FB_LOCAL — 이 기기 저장 칸이 서버 대신 · 바깥 주소는 harness route 가 막음)
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

EXID = "exT742"

# 선생님이 연 시험 (관리 화면 「📝 시험 열기」가 만드는 모양 — G3-4(elem) Stage 1~4 · 12문제 · 열어 두기)
SEED = """(id)=>{ const now=Date.now(), set='elem';
  const c={id, rng:'stage', team:'all', set, from:0, to:3, n:12, P:Study.olyProf(set), title:'단원 시험', on:1, seed:742742, mode:'open', st:'run', at:now, t0:now, until:now+3*3600e3};
  return FB.set('/hy/exam/open/'+id, c).then(()=>FB.get('/hy/exam/open/'+id)).then(x=>!!(x && x.on)); }"""

KID = "()=>{ localStorage.setItem('hyeng_dev','qa742t'); localStorage.setItem('hyeng_nick','QA'); }"
NEWS = "()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }"

# 지금 화면 — 문제 번호 · 단어 · 정해진 시간 · ⏱ 글자 · 보기 순서
TM = """()=>{ const U=StudyUI, q=U.qs[U.i]||{}, b=document.querySelector('#stQ .stTimer b');
  const les=document.getElementById('stLesson');
  return {on: !!les && les.style.display!=='none', ex: !!U.ex, i:U.i, t:q.t||'', hd:q.hd||'', en:(q.w&&q.w.en)||'', sec:q.sec||0, r:(q._r==null?null:q._r), locked:!!U.locked,
    timer: b ? b.textContent.trim() : null, opts:[...document.querySelectorAll('#stQ .stOpt')].map(x=>x.innerText.trim().slice(0,14)), now:Date.now()}; }"""


async def tap(pg, sel, timeout=15000):
    """진짜 터치 — 그 요소 가운데를 손가락으로"""
    loc = pg.locator(sel).first
    await loc.wait_for(state="visible", timeout=timeout)
    await loc.scroll_into_view_if_needed()
    bb = await loc.bounding_box()
    await pg.touchscreen.tap(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2)


def secs_of(t):
    try: return int(str(t).replace("⏱", "").strip())
    except Exception: return None


async def wait_timer(pg, timeout=8000):
    """⏱ 가 붙은 문제가 뜰 때까지"""
    for _ in range(int(timeout / 100)):
        s = await pg.evaluate(TM)
        if s["on"] and s["timer"] and s["t"] != "intro": return s
        await pg.wait_for_timeout(100)
    return await pg.evaluate(TM)


async def start_exam(pg, tag):
    """「📝 시험이 열렸어요!」 창이 뜨면 「📝 시험 시작」을 터치 (창은 앱이 스스로 서버를 읽고 띄움)"""
    try:
        await pg.wait_for_selector('#exAsk [data-ex="go"]', state="visible", timeout=20000)
    except Exception:
        # 앱이 2.5초 · 12초마다 스스로 읽음 — 그래도 안 뜨면 바로 한 번 읽게 (서버 응답이 늦게 온 것과 같음)
        await pg.evaluate("()=>{ try{ show('scStart'); }catch(e){} return HyExam.check(true); }")
        await pg.wait_for_selector('#exAsk [data-ex="go"]', state="visible", timeout=10000)
    await tap(pg, '#exAsk [data-ex="go"]')
    print(f"  [{tag}] 「📝 시험 시작」 터치")


async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script("window.HY_FB_LOCAL=true;")   # 서버 대신 이 기기 저장 칸 (새로고침해도 남음)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)

            await boot(pg)
            await pg.evaluate(KID)
            ok_seed = await pg.evaluate(SEED, EXID)
            print("선생님이 연 시험 넣음:", ok_seed)

            # ① 시험 시작 → 안내 카드 「확인」 → 첫 문제
            await start_exam(pg, "처음")
            await pg.wait_for_function("()=>!!StudyUI.ex && document.getElementById('stLesson').style.display!=='none'", timeout=15000)
            s0 = await pg.evaluate(TM)
            if s0["t"] == "intro":
                await tap(pg, "#stCheck")
            a = await wait_timer(pg)
            print("① 첫 문제:", {k: a[k] for k in ("i", "t", "en", "sec", "timer", "opts")})
            if not a["timer"]:
                print("BAD 시험을 만들지 못함 — ⏱ 가 있는 문제가 안 나옴 (시험 실수일 수도)", a); sys.exit(2)
            sec = a["sec"] or secs_of(a["timer"])

            # ② 안 고르고 4.5초
            await pg.wait_for_timeout(4500)
            b = await pg.evaluate(TM)
            used = (b["now"] - a["now"]) / 1000
            print(f"② {used:.1f}초 뒤 (안 고름):", {k: b[k] for k in ("i", "en", "timer", "r")})
            left_before = secs_of(b["timer"])

            # ③ 새로고침 → 다시 「📝 시험 시작」 터치 → 이어서
            t_rl = await pg.evaluate("()=>Date.now()")
            await pg.reload(); await settle(pg, extra=300)
            await pg.evaluate(NEWS)
            await start_exam(pg, "새로고침 뒤")
            await pg.wait_for_function("()=>!!StudyUI.ex && document.getElementById('stLesson').style.display!=='none'", timeout=15000)
            await pg.wait_for_timeout(150)
            c = await pg.evaluate(TM)
            gap = (c["now"] - t_rl) / 1000
            print(f"③ 새로고침 → 이어서 ({gap:.1f}초 걸림):", {k: c[k] for k in ("i", "t", "en", "timer", "r", "opts")})
            left_after = secs_of(c["timer"])

            # ④ 또 4.5초 — 같은 문제를 얼마나 오래 보나
            await pg.wait_for_timeout(4500)
            d = await pg.evaluate(TM)
            print("④ 또 4.5초 뒤:", {k: d[k] for k in ("i", "en", "timer", "r", "locked")})

            same = c["i"] == a["i"] and c["en"] == a["en"] and c["r"] is None
            should = max(0, sec - used)   # 새로고침 전에 이미 쓴 시간을 빼면 남아야 할 시간 (새로고침에 든 시간은 안 셈 — 너그럽게)
            seen = used + (4.5 if (d["i"] == a["i"] and d["r"] is None) else 0)
            if same and left_after is not None and left_after > should + 1:
                print(f"BAD 새로고침 뒤 같은 문제({a['en']})에 ⏱{left_after} 이 다시 가득 — 새로고침 전 {used:.1f}초 지나 ⏱{left_before} 이었음"
                      f" (남아야 할 시간 ≤ {should:.1f}초) → 이 문제를 {seen:.1f}초 넘게 봄 (제한 {sec}초) · 보기 순서도 그대로 {c['opts'] == a['opts']}")
                code = 1
            elif same and left_after is None:
                print("BAD 새로고침 뒤 같은 문제가 나왔는데 ⏱ 가 없음 — 시간 제한 없이 봄", c); code = 1
            else:
                why = "같은 문제는 시간 끝으로 처리됨" if not same else f"남은 시간만 줌 ⏱{left_after} (남아야 할 시간 {should:.1f}초)"
                print(f"OK 새로고침 뒤 {why} — 문제 {a['i']}→{c['i']} · 처음 답 {c['r']}"); code = 0

            print("errs", real_errs(errs)[:5])
        finally:
            await br.close()
    sys.exit(code)

asyncio.run(main())
