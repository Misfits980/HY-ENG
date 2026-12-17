"""🎡 오락실 🪙 「하루 3판」 — 서버 시계를 못 맞춘 동안 기기 날짜를 오늘(월)↔내일(화)로 오가면 날짜를 바꿀 때마다 또 3판씩 🪙 를 받는지 (audit 1차 · v742)

무엇을 보나
  아이 개인 갤럭시 탭(세로 820×1180 · 진짜 터치 · 한국 시간대). 진짜 날짜는 2026-11-30(월) 오후 4시 그대로 몇 분만 지나는 동안
  학원 와이파이가 Firebase 에 못 닿아 My Town 이 서버 시계를 못 맞춘 상태(TWN8.ok=false)에서
  아이가 태블릿 설정 → 날짜/시간 자동 끄기 → 날짜를 「내일(화)」 ↔ 「오늘(월)」로 바꾸고 앱을 다시 여는 것을 흉내 낸다
  (page.clock = 기기 시계 · 바꿀 때마다 다시 불러오기).
    ① 오늘(월) 4판(3판 🪙 + 4판째는 「오늘 상 끝」이어야)  ② 내일(화) 3판  ③ 다시 오늘(월) 3판  ④ 또 내일(화) 3판
  한 판 = 🍉 과일 합치기 시작 화면의 「시작!」 진짜 터치 → 판 위를 두 번 진짜 터치(과일 떨어뜨리기) → 판 끝 → 결과 창의 「☰ 메뉴」/「🏝 섬으로」 진짜 터치.
  준비(조작 아님):
    · house.html 은 가짜 3D 에서 첫 스크립트가 멈춰서(진짜 3D 는 이 점검에서 안 씀) 오락실 파일(mg-core.js · mg-ui.js · mg-fruit.js)만 작은 페이지에 올린다.
      그 페이지의 시계 코드(TWN8 · srvNow · twClock · now · dayKey · store)는 시험이 돌 때마다 house.html 에서 그대로 잘라 와 넣는다(베껴 쓰지 않음).
      Firebase 는 「못 닿음」으로 막아 둠(진짜 서버에 안 감) → twClock 이 실패해 TWN8.ok=false 가 그대로.
    · 과일 가게에 들어가기는 MG.lobby('fruit') (3D 섬이 없어 문 앞까지 걸어가기를 대신) · 판 끝은 시험 손잡이 MG.run.gameOver()
      (선 위까지 과일을 쌓으려면 한 판에 수십 번 떨어뜨려야 해서 — 🪙 는 그 뒤 진짜 결과 길 MG.result → finish → TECO.addCoin 으로 들어옴)
    · 🪙 지갑(TECO)은 숫자 하나만 세는 작은 대역.
  진짜로 쓰인 날짜는 월·화 이틀뿐 → 「하루 3판」이면 🪙 를 받은 판은 모두 합쳐 6판까지여야 통과.

버그가 있으면
  proto/mg-core.js rec() 가 날짜 하나(r.d)만 기억해서 오늘과 다르면 r.n={} 으로 지움 + house.html now()/dayKey 가 서버 시계를 못 맞춘 동안
  기기 시계를 그대로 씀 → 날짜를 바꿀 때마다 「오늘 🪙 상 3판 남음」이 다시 열림 →
  「BAD ③ 다시 오늘(월) … 🪙 또 받음 (그날 이미 3판)」 줄들과 마지막에
  「BAD 진짜로는 이틀(월·화)인데 🪙 받은 판 N판 (하루 3판이면 최대 6판) · 🪙 a→b」 를 찍고 exit 1.
  고쳐지면 「OK 날짜를 오가도 🪙 는 날마다 3판까지 — 모두 N판 (≤6)」 을 찍고 exit 0. 콘솔 오류는 real_errs 로 걸러 「errs [...]」.
  ① 오늘(월) 4판째에 🪙 가 또 들어오거나 판이 안 끝나면(결과 창 없음) 시험 준비 실패(exit 2) — 시험을 고쳐야 함.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, time
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
T0 = datetime(2026, 11, 30, 16, 0, 0, tzinfo=KST)        # 진짜 시각: 월요일 오후 4시 (한국) — 자정과 멀리
W0 = [time.time()]
def true_now(): return T0 + timedelta(seconds=time.time() - W0[0])
def dname(s):
    try:
        x = datetime.strptime(s, "%Y-%m-%d"); return f"{x:%m-%d}({'월화수목금토일'[x.weekday()]})"
    except Exception: return str(s)

def fail_setup(msg):
    print("SETUP " + msg + " — 시험을 고쳐야 함", flush=True); sys.exit(2)

# ── house.html 의 시계 코드를 그대로 잘라 옴 (고쳐지면 고친 코드가 그대로 들어옴) ──
def house_clock():
    src = open(os.path.join(SITE, "proto", "house.html"), encoding="utf-8").read()
    L = src.split("\n"); out = []
    def one(pat, what):
        for ln in L:
            if re.match(pat, ln): out.append(ln); return
        fail_setup("house.html 에서 " + what + " 를 못 찾음")
    one(r"^function skey\(", "skey")
    one(r"^function store\(", "store")
    one(r"^const TWN8\s*=", "TWN8")
    i = next((k for k, ln in enumerate(L) if re.match(r"^function srvNow\(", ln)), None)   # srvNow — 다음 function 줄 앞까지
    if i is None: fail_setup("house.html 에서 srvNow 를 못 찾음")
    j = i + 1
    while j < len(L) and not re.match(r"^(function |const |let |/\*)", L[j]): j += 1
    out += L[i:j]
    one(r"^let twCkBusy\b", "twCkBusy")
    one(r"^function twClock\(", "twClock")
    one(r"^setInterval\(.*twClock", "twClock 다시 맞추기(15초 · online · visibilitychange)")
    out.append("let tShift=0;")                                                            # house 3082 (맛보기 ⏩ 만 바꿈)
    one(r"^(const now\s*=|function now\()", "now")
    one(r"^(const dayKey\s*=|function dayKey\()", "dayKey")
    return "\n".join(out)

MOUNT = """<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>오락실 시험</title><body style="margin:0;background:#cde">
<div id=fade></div><script>
const PAD={}; let myCode="qaArc742"; function padSave(){}
/* Firebase 에 못 닿는 와이파이 — 서버 시계 맞추기(twClock)·랭킹이 모두 실패 (진짜 서버에 안 감) */
const NET={put:()=>Promise.reject(new Error("net: Firebase 에 못 닿음")), get:()=>Promise.reject(new Error("net: Firebase 에 못 닿음"))};
%s
const renderer={domElement:document.createElement("canvas"), getPixelRatio(){ return 1; }, setPixelRatio(){}, render(){}, setRenderTarget(){}, autoClear:true};
function tEv(){} function toast(){} function say(){}
/* 🪙 지갑 대역 — 숫자 하나만 셈 */
const TECO={addCoin(n){ if(!(n>0)) return 0; localStorage.setItem("qa_coin", (+(localStorage.getItem("qa_coin")||0))+n); return n; }, coins(){ return +(localStorage.getItem("qa_coin")||0); }};
window.HOUSE={TWN8, srvNow};
try{ twClock(); }catch(e){}   /* house 2586 처음 한 번 */
</script><script src="../three.min.js"></script><script src="mg-core.js"></script><script src="mg-ui.js"></script><script src="mg-fruit.js"></script>"""
PAGE = "proto/_audit_b_arcade.html"   # 저장소에 없는 주소 — route 로만 내어 줌

ST = """()=>{ const r=MG.rec(); return {day:dayKey(), left:MG.payLeft('fruit'), n:(r.n||{}).fruit|0, coin:TECO.coins(), ok:TWN8.ok, err:String(TWN8.err||'')}; }"""
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none' && getComputedStyle(el).visibility!=='hidden'}; }"""

async def tap(pg, sel, what, tries=20):
    """진짜 터치 — 덮여 있거나 아직 움직이면(결과 창이 튀어나오는 중) 멈출 때까지 기다렸다 누름"""
    c = prev = None
    for _ in range(tries):
        c = await pg.evaluate(XY, sel)
        if c and c["vis"] and c["hit"] and prev and abs(prev["x"] - c["x"]) < 0.5 and abs(prev["y"] - c["y"]) < 0.5:
            await pg.touchscreen.tap(c["x"], c["y"]); return True
        prev = c
        await pg.wait_for_timeout(150)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"]); return False

async def wait_js(pg, js, ms=9000):
    for _ in range(int(ms / 150)):
        try:
            if await pg.evaluate(js): return True
        except Exception: pass
        await pg.wait_for_timeout(150)
    return False

async def main():
    errs = []; bad = []; paid = []      # paid = (단계, 그날 몇째 판, 🪙)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            pg = await ctx.new_page(); pg.set_default_timeout(30000)
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            body = MOUNT % house_clock()
            async def mroute(r):
                if r.request.url.split("?")[0] == ORIGIN + PAGE: return await r.fulfill(status=200, body=body, content_type="text/html")
                return await route(r)
            await pg.route("**/*", mroute)
            W0[0] = time.time()
            await pg.clock.install(time=T0)
            await pg.goto(ORIGIN + PAGE); await pg.wait_for_timeout(800)
            if not await pg.evaluate("()=>typeof MG==='object' && !!MG.GM.fruit && typeof dayKey==='function'"): fail_setup("오락실(MG · 과일)이 안 올라옴")
            await pg.evaluate("()=>{ localStorage.clear(); localStorage.setItem('hyeng_nick','하늘'); }")   # 지어낸 별명 · 새 기기
            await pg.reload(); await pg.wait_for_timeout(800)

            async def open_app(shift, label):
                """태블릿 설정에서 날짜 바꿈(진짜 시각 + shift 일) → 앱을 다시 엶"""
                await pg.clock.set_system_time(true_now() + timedelta(days=shift))
                await pg.reload(); await pg.wait_for_timeout(900)
                s = await pg.evaluate(ST)
                print(f"\n[{label}] 기기 날짜 {dname(s['day'])} · 서버 시계 맞춤={s['ok']} ({s['err'][:40].replace('Error:', '못 함:')}) · 남은 🪙 판 {s['left']} · 🪙 {s['coin']}", flush=True)
                return s

            async def one_round(label, r, last):
                """한 판: (메뉴) 「시작!」 진짜 터치 → 판 위 두 번 터치 → 판 끝 → 결과 창 「☰ 메뉴」/「🏝 섬으로」 진짜 터치"""
                if not await pg.evaluate("()=>MG.on"):
                    await wait_js(pg, "()=>!MG.on && !document.body.classList.contains('mgOn')", 4000)
                    await pg.evaluate("()=>MG.lobby('fruit')")     # 과일 가게 문으로 들어감 (3D 섬 대신)
                if not await wait_js(pg, "()=>!!(MG.on && MG.run && MG.run.ready && MG.run.phase==='title')"): raise RuntimeError(f"{label} {r}판: 시작 화면이 안 뜸")
                pay = await pg.evaluate("()=>{ const e=document.querySelector('#mgUI .puM .puRow .pay'); return e ? e.innerText.replace(/\\s+/g,' ').trim() : ''; }")
                s0 = await pg.evaluate(ST)
                await tap(pg, "#mgUI .puM [data-m=go]", "시작!")
                if not await wait_js(pg, "()=>MG.run && MG.run.phase==='play'"): raise RuntimeError(f"{label} {r}판: 「시작!」을 눌러도 판이 안 시작됨")
                for k in range(2):
                    c = await pg.evaluate("()=>{ const c=document.querySelector('#mgUI .frBox canvas'); if(!c) return null; const r=c.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height*0.35]; }")
                    if c: await pg.touchscreen.tap(c[0] + (k * 40 - 20), c[1])
                    await pg.wait_for_timeout(650)
                await pg.evaluate("()=>MG.run.gameOver()")          # 판 끝 (시험 손잡이)
                if not await wait_js(pg, "()=>!!document.querySelector('#mgUI .puR .bt .out')", 6000): fail_setup(f"{label} {r}판: 결과 창이 안 뜸")
                rw = await pg.evaluate("()=>{ const e=document.querySelector('#mgUI .puR .rw .it'); return e ? e.innerText.replace(/\\s+/g,' ').trim() : ''; }")
                s1 = await pg.evaluate(ST)
                got = s1["coin"] - s0["coin"]
                await tap(pg, "#mgUI .puR .bt .out" if last else "#mgUI .puR .bt .menu", "섬으로" if last else "메뉴")
                await pg.wait_for_timeout(500)
                return pay, rw, got, s1

            async def stage(label, shift, n, already):
                """already = 그 진짜 날짜에 이미 🪙 받은 판 수 (월·화 따로)"""
                await open_app(shift, label)
                gots = []
                for r in range(1, n + 1):
                    pay, rw, got, s1 = await one_round(label, r, r == n)
                    gots.append(got)
                    print(f"  {r}판: 시작 화면 「{pay}」 → 결과 🪙 「{rw}」 · 받은 🪙 {got} · 🪙 합 {s1['coin']} · 기록 {dname(s1['day'])} {s1['n']}판", flush=True)
                    if got > 0:
                        paid.append((label, r, got))
                        if already + sum(1 for g in gots if g > 0) > 3:
                            m = f"{label} {r}판: 🪙 +{got} 또 받음 (그날 이미 {already + sum(1 for g in gots[:-1] if g > 0)}판 받음 · 하루 3판)"
                            print("BAD " + m, flush=True); bad.append(m)
                return gots

            c0 = (await pg.evaluate(ST))["coin"]
            mon = await stage("① 오늘(월)", 0, 4, 0)
            if mon[3] > 0: fail_setup("① 오늘(월) 4판째에도 🪙 — 하루 3판 한도 자체가 안 걸림")
            mon_paid = sum(1 for g in mon if g > 0)
            tue = await stage("② 내일(화)", 1, 3, 0)
            tue_paid = sum(1 for g in tue if g > 0)
            await stage("③ 다시 오늘(월)", 0, 3, mon_paid)
            await stage("④ 또 내일(화)", 1, 3, tue_paid)
            c1 = (await pg.evaluate(ST))["coin"]
            re_ = real_errs(errs)
            print("errs", re_[:4], flush=True)
            n = len(paid)
            print(f"\n🪙 받은 판: {n}판 ({', '.join(f'{a} {b}판 +{c}' for a, b, c in paid)})", flush=True)
            if n > 6 or bad:
                print(f"BAD 진짜로는 이틀(월·화)인데 🪙 받은 판 {n}판 (하루 3판이면 최대 6판) · 🪙 {c0}→{c1}", flush=True)
                sys.exit(1)
            print(f"OK 날짜를 오가도 🪙 는 날마다 3판까지 — 모두 {n}판 (≤6) · 🪙 {c0}→{c1}", flush=True)
            sys.exit(0)
        except RuntimeError as e:
            fail_setup(str(e))
        finally:
            try: await br.close()
            except Exception: pass

asyncio.run(main())
