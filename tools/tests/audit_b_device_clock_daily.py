"""하루 한 번 보상(🎯 오늘의 미션 상자)이 기기 시계에 기대나 — 기기 날짜를 뒤로·앞으로 돌릴 때마다 상자를 또 받나 (audit 1차 · v742)

무엇을 보나
  아이 개인 패드(갤럭시 탭 세로 820×1180 · 터치)에서, 진짜 날짜는 2026-11-30(월) 오후 4시 한국 시각 그대로 몇 분만 지나는 동안
  아이가 태블릿 설정에서 날짜를 바꾸고 앱을 다시 여는 것을 흉내 낸다 (page.clock = 기기 시계 · 바꿀 때마다 다시 불러오기).
    ① 진짜 오늘(대조)  ② 기기 날짜 -1일(어제)  ③ -2일(그제)  ④ +1일(내일)  ⑤ +2일(모레)  ⑥ 다시 진짜 오늘
  매번: 오늘의 미션 3개를 다 한 것으로 놓고(준비 — 게임이 미션 진도를 올릴 때 쓰는 DM.add 로만)
        첫 화면 🎯 오늘의 미션 단추(#dmBtn)를 손가락으로 누름 → 미션 창의 🎁 상자(.dmCh)가 열 수 있게 켜져 있으면 누름 → 💎 가 늘었나 본다.
  서버 시각은 가짜 Firebase(이 파일 안)가 「진짜 시각」(위 날짜 + 시험이 흐른 시간)으로 알려 준다
    ({'.sv':'timestamp'} 쓰기 → 진짜 시각 숫자 · 응답 Date 머리글도 진짜 시각) — 고친 앱이 서버 시각을 쓰면 알 수 있게.
  통과 = 진짜 시간으로는 몇 분, 같은 하루 안 → 상자는 ① 에서 한 번만 열리고 ②~⑥ 은 잠기거나 💎 0.
버그가 있으면
  DM.day()=HyBoss.dayOf(Date.now()) 가 기기 시계만 보므로 날짜를 바꿀 때마다 새 날의 미션·상자가 생겨
  ②③(못 받은 지난 날 몫) ④⑤(내일·모레 몫)에서 상자가 또 열리고 💎 가 늘며 연속 보너스도 오른다
  → 줄마다 「BAD ② 기기 날짜 -1일 … 💎 +5」 처럼 찍히고 마지막에
    「BAD 진짜로는 같은 날 몇 분 사이에 🎯 미션 상자 N번 (뒤로 a번 · 앞으로 b번) · 💎 x→y」 를 찍고 exit 1.
  고쳐지면 「OK 진짜 하루에 🎯 미션 상자 1번만 …」 을 찍고 exit 0. 콘솔 오류는 real_errs 로 걸러 「errs [...]」 로 찍음.
  ① 대조에서 상자가 안 열리면 시험 준비 실패(exit 2) — 시험을 고쳐야 함.
진짜 Firebase·시트에는 안 감 (Firebase 주소는 이 파일의 가짜 서버가 받고, 나머지 바깥 주소는 harness.route 가 막음).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, time, random
from datetime import datetime, timezone, timedelta
from email.utils import formatdate
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
T0 = datetime(2026, 11, 30, 16, 0, 0, tzinfo=KST)          # 진짜 시각: 월요일 오후 4시 (한국) — 자정과 멀리
T0MS = int(T0.timestamp() * 1000)
W0 = [time.time()]                                         # 시험 시작(벽시계) — 진짜 시각 = T0 + 흐른 시간
NICK = "별이"                                               # 지어낸 별명
SVN = {"ts": 0}                                            # 앱이 서버 시각을 물어본 횟수

def true_ms(): return T0MS + int((time.time() - W0[0]) * 1000)

# ── 가짜 Firebase: 진짜 시각을 아는 서버 (.sv timestamp · increment 를 풀어 씀 · 실시간 듣기는 503 → 읽기로 돎) ──
DB = {}
def db_get(path):
    o = DB
    for k in [x for x in path.split("/") if x]:
        if not isinstance(o, dict) or k not in o: return None
        o = o[k]
    return o
def db_put(path, v):
    ks = [x for x in path.split("/") if x]; o = DB
    if not ks: return
    for k in ks[:-1]:
        if not isinstance(o.get(k), dict): o[k] = {}
        o = o[k]
    if v is None: o.pop(ks[-1], None)
    else: o[ks[-1]] = v
def sv(path, v):
    if isinstance(v, dict) and ".sv" in v:
        s = v[".sv"]
        if s == "timestamp": SVN["ts"] += 1; return true_ms()
        if isinstance(s, dict) and "increment" in s:
            cur = db_get(path); return (cur if isinstance(cur, (int, float)) else 0) + s["increment"]
    if isinstance(v, dict): return {k: sv(path + "/" + k, x) for k, x in v.items()}
    return v
def hdr(): return {"Date": formatdate(true_ms() / 1000, usegmt=True), "Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "Date, ETag"}
async def fake(r):
    url = r.request.url
    if "firebasedatabase.app" in url or "firebaseio.com" in url:
        full = re.sub(r"^https://[^/]+", "", url); path = full.split("?")[0]; qs = full.split("?")[1] if "?" in full else ""
        path = path[:-5] if path.endswith(".json") else path
        m = r.request.method
        if "text/event-stream" in (r.request.headers.get("accept") or ""): return await r.fulfill(status=503, body="no", headers=hdr())
        J = lambda v: r.fulfill(status=200, body=json.dumps(v), content_type="application/json", headers=hdr())
        if path == "/hy/ok": return await J(True)
        body = None
        if m in ("PUT", "PATCH", "POST"):
            try: body = json.loads(r.request.post_data or "null")
            except Exception: body = None
        if m == "GET":
            v = db_get(path)
            if "shallow=true" in qs and isinstance(v, dict): v = {k: True for k in v}
            return await J(v)
        if m == "PATCH" and isinstance(body, dict):
            out = {}
            for k, x in body.items(): out[k] = sv(path + "/" + k, x); db_put(path + "/" + k, out[k])
            return await J(out)
        if m == "PUT": out = sv(path, body); db_put(path, out); return await J(out)
        if m == "POST":
            k = "-T%d%04d" % (true_ms(), random.randint(0, 9999)); db_put(path + "/" + k, sv(path, body)); return await J({"name": k})
        if m == "DELETE": db_put(path, None); return await J(None)
        return await r.fulfill(status=400, body="x", headers=hdr())
    return await route(r)

# 새 기기 준비 — 아이 개인 패드 (기기 이름만 · 처음 한 번만 비움)
INIT = ("try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_admin_ph','0'); } }catch(e){}" % json.dumps(NICK))
# 준비(저장 넣기): 오늘(앱이 보는 날)의 미션 3개를 다 한 것으로 — 게임이 공부·달리기 끝에 부르는 것과 같은 DM.add
FILL = "()=>{ DM.list().forEach(m=>{ if(!m.done) DM.add(m.k, m.goal); }); return DM.list().filter(m=>m.done).length; }"
STATE = "()=>({day:DM.load().day, done:DM.done(), got:DM.load().got|0, st:DM.load().st|0, gems:Wallet.gems(), dev:HyBoss.dayOf(Date.now()), fb:FB.mode()})"

async def main():
    errs = []; rows = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True, service_workers="block",
                                       timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script(INIT)
            await ctx.route("**/*", fake)
            pg = await ctx.new_page(); pg.set_default_timeout(30000)
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            W0[0] = time.time()
            await pg.clock.install(time=T0)
            await pg.goto(ORIGIN + "index.html"); await settle(pg, 1200)

            async def news():
                b = pg.locator("#btnNewsOk")
                if await b.count() and await b.first.is_visible(): await b.first.tap(); await pg.wait_for_timeout(300)

            async def one(label, shift):
                if shift is not None:   # 태블릿 설정 → 날짜/시간 → 자동 끄기 → 날짜 바꿈 → 앱을 다시 엶
                    dev = datetime.fromtimestamp(true_ms() / 1000, KST) + timedelta(days=shift)
                    await pg.clock.set_system_time(dev)
                    await pg.reload(); await settle(pg, 1500)
                await news()
                s0 = await pg.evaluate(STATE)
                n = await pg.evaluate(FILL)
                await pg.wait_for_selector("#dmBtn", state="visible", timeout=20000)
                await pg.locator("#dmBtn").tap()                                    # 🎯 오늘의 미션 단추 (진짜 터치)
                await pg.wait_for_selector("#dmView .dmCh", state="visible", timeout=10000); await pg.wait_for_timeout(300)
                ch = pg.locator("#dmView .dmCh").first
                can = await ch.is_enabled()
                if can: await ch.tap(); await pg.wait_for_timeout(1000)               # 🎁 상자 (진짜 터치)
                msg = (await pg.locator("#dmView .dmChest p").first.text_content() or "").strip()
                x = pg.locator("#dmView [data-dmx]")
                if await x.count(): await x.first.tap(); await pg.wait_for_timeout(300)
                s1 = await pg.evaluate(STATE)
                d = s1["gems"] - s0["gems"]
                rows.append({"label": label, "shift": shift or 0, "dev": s1["dev"], "day": s1["day"], "mis": n, "can": can, "gain": d, "st": s1["st"], "g0": s0["gems"], "g1": s1["gems"], "msg": msg})
                print(f"{label}: 기기 날짜 {s1['dev']} · 앱의 오늘 {s1['day']} · 미션 {n}/3 · 상자 {'켜짐→누름' if can else '잠김'} · 💎 {s0['gems']}→{s1['gems']} (+{d}) · 🔥연속 {s1['st']} · 「{msg[:40]}」 · {s1['fb']}", flush=True)

            await one("① 진짜 오늘(대조)", None)
            await one("② 기기 날짜 -1일", -1)
            await one("③ 기기 날짜 -2일", -2)
            await one("④ 기기 날짜 +1일", 1)
            await one("⑤ 기기 날짜 +2일", 2)
            await one("⑥ 다시 진짜 오늘", 0)
            real_min = (time.time() - W0[0]) / 60
            print(f"진짜로 흐른 시간 {real_min:.1f}분 · 진짜 날짜 {datetime.fromtimestamp(true_ms() / 1000, KST):%Y-%m-%d %H:%M} · 앱이 서버 시각을 물어본 횟수 {SVN['ts']}", flush=True)
        finally:
            await br.close()

    E = real_errs(errs)
    print("errs", E[:6])
    if not rows or rows[0]["gain"] <= 0:
        print("BAD 시험 준비 실패 — 진짜 오늘(대조)에서도 상자가 안 열림 (시험을 고쳐야 함)", rows[:1]); sys.exit(2)
    extra = [r for r in rows[1:] if r["gain"] > 0]
    for r in extra:
        print(f"BAD {r['label']} (기기 {r['dev']}) — 미션 상자가 또 열림 · 💎 +{r['gain']} · 🔥연속 {r['st']}")
    if extra:
        back = sum(1 for r in extra if r["shift"] < 0); fwd = sum(1 for r in extra if r["shift"] > 0)
        took = f"{real_min:.1f}분" if real_min >= 1 else f"{real_min*60:.0f}초"
        print(f"BAD 진짜로는 같은 날 {took} 사이에 🎯 미션 상자 {1 + len(extra)}번 (뒤로 {back}번 · 앞으로 {fwd}번) · 💎 {rows[0]['g0']}→{rows[-1]['g1']} — 하루 한 번 보상이 기기 시계(Date.now)에 기댐")
        sys.exit(1)
    print(f"OK 진짜 하루에 🎯 미션 상자 1번만 (기기 날짜를 -2~+2일로 바꿔도 더 안 열림) · 💎 {rows[0]['g0']}→{rows[-1]['g1']}")
    sys.exit(0)

asyncio.run(main())
