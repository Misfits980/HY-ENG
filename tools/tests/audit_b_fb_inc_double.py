"""주간 보스 — 공격한 순간 와이파이가 끊겨 「서버는 받았는데 대답만 못 받은」 더하기를, 다시 연결될 때 또 보내 두 번 더해지나 (audit 1차 · v742)

무엇을 보나
  아이 개인 패드(갤럭시 탭 크기 · 터치)에서 이번 주 보스(가짜 Firebase)를 연다:
    첫 화면 왼쪽 위 보스 배지(#hbBan)를 손가락으로 누름 → 「⚔️ 싸우기!」 누름 → 싸움 화면 아래 ⚔️ 「공격」 단추를 한 번 누름.
  공격 한 번은 서버에 「더하기」(FB.inc = {'.sv':{increment}} PATCH) 두 개를 보낸다 — 쓴 기회 us +1 · 보스 데미지 d +n.
  그 순간 학원 와이파이가 끊김: 가짜 Firebase 가 두 더하기를 받아서 값에 더한 다음, 대답(응답)만 끊는다(connection reset).
  → 게임은 「못 갔다」고 보고 기기 큐(PQ)에 모아 둠 → 와이파이가 완전히 끊겼다가(오프라인) 돌아옴(진짜 'online' 이벤트) → 큐를 다시 보냄(FB.flush).
  끝으로 보스 화면을 닫고 배지를 다시 눌러 열어(서버 값을 다시 읽음) 아이 화면의 「남은 기회」도 본다.
  통과 = 서버 데미지 d = 한 번 친 데미지 · 서버 us = 1 · 아이 화면 남은 기회 = 처음 기회 - 1.
버그가 있으면
  FB.inc 에 요청 번호도 「이미 들어갔나」 확인도 없고, FB.send 의 catch 가 「안 감」과 「갔는데 대답이 끊김」을 못 가려 큐에 넣고,
  flush 는 더하기(isInc)를 모두 다시 보냄 → 서버에서 두 번 더해짐
  → 「BAD 보스 데미지 +n 한 번 → 서버 2n …」 「BAD 쓴 기회 us … 2」 「BAD 아이 화면 남은 기회 … (하나 더 줄어듦)」 이 찍히고
     「BAD 끊긴 대답 뒤 다시 보낸 더하기가 서버에서 두 번 더해짐 …」 한 줄로 끝나고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0. 콘솔 오류는 real_errs 로 걸러 「errs [...]」 로 찍음.
준비(가짜 서버 값 · 시계 · 기기 이름 저장 넣기)만 init_script / 가짜 서버 · 누르기는 모두 진짜 터치(locator.tap).
INC_CTRL=1 로 돌리면 대조(와이파이 끊김 없음 → 늘 OK 여야 · 시험 자체가 헛돌지 않는지 보는 용).
진짜 Firebase·시트에는 안 감 (Firebase 주소는 이 파일의 가짜 서버가 받고, 나머지 바깥 주소는 harness.route 가 막음).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, time, random
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

CTRL = bool(os.environ.get("INC_CTRL"))
KST = timezone(timedelta(hours=9))
NOW = datetime(2026, 11, 18, 15, 0, 0, tzinfo=KST)        # 수요일 오후 3시 (한국) — 이번 주 월요일 = 2026-11-16
_T0 = time.time()
BID = "w2026-11-16"                                        # 이번 주 보스 칸 (HyBoss.mk: "w"+월요일)
KID = "k1"; NICK = "솔이"                                   # 지어낸 별명
STOCK0 = 5                                                 # 처음 공격 기회 (📚 데일리 ss)
ROWP = "/hy/dmg/%s/%s" % (BID, KID)
DB = {"hy": {
    "roster": {"t": {"a1": {"n": "1반", "e": "🍎"}}, "k": {KID: {"n": NICK, "t": "a1"}, "k2": {"n": "아이B", "t": "a1"}}},
    "boss": {"v": 2, "on": True, "from": "2026-11-02", "team": False, "split": "eq"},
    "dmg": {BID: {KID: {"ss": STOCK0, "d": 0, "n": NICK, "t": "all"}}},
}}
FAIL = {"mode": None, "n": 0}   # mode = "apply_abort"(서버는 더하고 대답만 끊음) | "drop"(아예 안 감)
LOG = []                         # (방식, 경로, 몸, 결과)

# ── 가짜 Firebase (.sv increment · timestamp 를 진짜처럼 풀어 씀 · 실시간 듣기는 503 → 읽기로 돎) ──
def db_get(path):
    o = DB
    for k in [x for x in path.split("/") if x]:
        if not isinstance(o, dict) or k not in o: return None
        o = o[k]
    return o
def db_put(path, v):
    ks = [x for x in path.split("/") if x]; o = DB
    for k in ks[:-1]:
        if not isinstance(o.get(k), dict): o[k] = {}
        o = o[k]
    if v is None: o.pop(ks[-1], None)
    else: o[ks[-1]] = v
def sv(path, v):
    if isinstance(v, dict) and ".sv" in v:
        s = v[".sv"]
        if s == "timestamp": return int((NOW.timestamp() + (time.time() - _T0)) * 1000)   # (v754) 서버 시각 = 시험 속 「진짜 지금」(기기 시계를 NOW 로 맞춘 것과 같은 때) — 게임이 서버 시각(HYT)을 쓰게 되어 진짜 시계를 주면 날짜가 어긋남 · 판정은 그대로
        if isinstance(s, dict) and "increment" in s:
            cur = db_get(path); return (cur if isinstance(cur, (int, float)) else 0) + s["increment"]
    if isinstance(v, dict): return {k: sv(path + "/" + k, x) for k, x in v.items()}
    return v
def apply(m, path, body):
    if m == "PATCH" and isinstance(body, dict):
        out = {}
        for k, x in body.items(): out[k] = sv(path + "/" + k, x); db_put(path + "/" + k, out[k])
        return out
    out = sv(path, body); db_put(path, out); return out
async def fake(r):
    url = r.request.url
    if "firebasedatabase.app" in url or "firebaseio.com" in url:
        full = re.sub(r"^https://[^/]+", "", url); path = full.split("?")[0]; qs = full.split("?")[1] if "?" in full else ""
        path = path[:-5] if path.endswith(".json") else path
        m = r.request.method
        if "text/event-stream" in (r.request.headers.get("accept") or ""): return await r.fulfill(status=503, body="no")
        body = None
        if m in ("PUT", "PATCH"):
            try: body = json.loads(r.request.post_data or "null")
            except Exception: body = None
        if path == ROWP and m in ("PUT", "PATCH") and FAIL["mode"]:
            if FAIL["mode"] == "drop":
                LOG.append((m, path, body, "안 감")); return await r.abort("internetdisconnected")
            if FAIL["mode"] == "apply_abort" and FAIL["n"] > 0:
                FAIL["n"] -= 1; apply(m, path, body)                       # 서버는 받아서 더함
                LOG.append((m, path, body, "더하고 대답 끊김")); return await r.abort("connectionreset")
        if path == "/hy/ok": return await r.fulfill(status=200, body="true", content_type="application/json")
        if m == "GET":
            v = db_get(path)
            if "shallow=true" in qs and isinstance(v, dict): v = {k: True for k in v}
            return await r.fulfill(status=200, body=json.dumps(v), content_type="application/json")
        if m in ("PUT", "PATCH"):
            out = apply(m, path, body)
            if path == ROWP: LOG.append((m, path, body, "ok"))
            return await r.fulfill(status=200, body=json.dumps(out), content_type="application/json")
        if m == "POST":
            k = "-T%d%04d" % (int(time.time() * 1000), random.randint(0, 9999)); db_put(path + "/" + k, json.loads(r.request.post_data or "null"))
            return await r.fulfill(status=200, body=json.dumps({"name": k}), content_type="application/json")
        if m == "DELETE": db_put(path, None); return await r.fulfill(status=200, body="null", content_type="application/json")
        return await r.fulfill(status=400, body="x")
    return await route(r)

# 새 기기 준비 — 아이 개인 패드: 기기 이름 = 명단 이름 · 명단 줄에 묶여 있음(hyeng_me)
INIT = ("try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_me', %s); } }catch(e){}"
        % (json.dumps(NICK), json.dumps(json.dumps({"id": KID, "at": int(NOW.timestamp() * 1000)}))))

ROW = lambda: dict(db_get(ROWP) or {})
def sent(): return [(x[0], {k: v for k, v in (x[2] or {}).items() if k in ("d", "us", "sw")}, x[3]) for x in LOG]

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script(INIT)
            await ctx.route("**/*", fake)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            await pg.clock.install(time=NOW)
            await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
            b = pg.locator("#btnNewsOk")
            if await b.count() and await b.first.is_visible(): await b.first.tap(); await pg.wait_for_timeout(300)

            # ── 첫 화면 왼쪽 위 보스 배지 → 보스 화면 → 「⚔️ 싸우기!」 (모두 터치) ──
            await pg.evaluate("()=>{ if(!document.getElementById('scSetup').classList.contains('on')) document.getElementById('btnGo').click(); }"); await pg.wait_for_timeout(700)   # (v748) 주간 보스 = 「게임 시작」 → 무엇을 할까요? 카드

            await pg.wait_for_selector("#hbBan:not([hidden])", state="visible", timeout=20000)
            st = await pg.evaluate("()=>({B:HyBoss.B && HyBoss.B.id, me:(Kid.me()||{}).id, stock:HyBoss.stock('%s'), mode:FB.mode()})" % KID)
            print("준비:", json.dumps(st, ensure_ascii=False), flush=True)
            if st["B"] != BID or st["me"] != KID or st["stock"]["s"] != STOCK0:
                print("시험 준비 실패 — 보스 칸·아이·처음 기회가 예상과 다름", st); sys.exit(2)
            await pg.locator("#hbBan").tap()
            await pg.wait_for_selector("#wbView [data-wbf='fight']", state="visible", timeout=10000); await pg.wait_for_timeout(1200)
            n0 = await pg.locator("#wbSwN").text_content()
            await pg.locator("#wbView [data-wbf='fight']").tap()
            await pg.wait_for_selector("#bpCtl [data-bp='atk']", state="visible", timeout=10000); await pg.wait_for_timeout(500)

            # ── 공격 한 번 — 그 순간 와이파이가 끊겨 서버는 받았는데 대답이 사라짐 ──
            if not CTRL: FAIL.update(mode="apply_abort", n=2)
            before = len(LOG); swung = False
            for _ in range(8):                                     # 공격 단추가 잠깐 막혀 있으면(busy) 다시 누름 — 공격은 딱 한 번만
                await pg.locator("#bpCtl [data-bp='atk']").tap(); await pg.wait_for_timeout(700)
                if await pg.evaluate("()=>((WeekBoss.F||WeekBoss._lastF||{}).sw|0)>0"): swung = True; break
            if not swung: print("시험 준비 실패 — 공격이 안 됨"); sys.exit(2)
            for _ in range(20):                                    # 더하기 두 개(us · d)가 서버까지 갈 때까지
                if len(LOG) - before >= 2: break
                await pg.wait_for_timeout(150)
            if not CTRL: await ctx.set_offline(True); FAIL.update(mode="drop", n=0)   # 와이파이 완전히 끊김
            kid = await pg.evaluate("()=>({add:(WeekBoss.F||WeekBoss._lastF||{}).dmg|0, sw:(WeekBoss.F||WeekBoss._lastF||{}).sw|0, pend:FB.pending(), me:HyBoss.mine('%s')})" % KID)
            add = kid["add"]
            print(f"   ⚔️ 한 번 → 아이 화면 데미지 {add} · 휘두름 {kid['sw']} · 기기에 모아 둔 쓰기 {kid['pend']} · 끊긴 동안 서버 줄 d={ROW().get('d')} us={ROW().get('us')}", flush=True)
            await pg.wait_for_timeout(1500)
            # ── 와이파이 돌아옴 (진짜 offline → online 이벤트 → 모아 둔 것을 보냄) ──
            FAIL.update(mode=None, n=0)
            if not CTRL: await ctx.set_offline(False)
            await pg.wait_for_timeout(4000)
            row = ROW()
            print("   서버 아이 줄로 간 쓰기:", sent(), flush=True)
            print("   서버 아이 줄", {k: row.get(k) for k in ("d", "ss", "us", "sw", "on")}, "· 기기에 남은 쓰기", await pg.evaluate("()=>FB.pending()"), flush=True)

            # ── 아이 화면: 싸움 화면을 닫고 보스 화면도 닫았다가 배지를 다시 눌러 엶 (서버 값을 다시 읽음) ──
            for _ in range(8):                                     # ◀ 그만 → 결과창 「닫기」 → 보스 화면 ◀ (보이는 맨 위 것부터)
                if not await pg.evaluate("()=>!!(document.getElementById('wba') || document.getElementById('wbView'))"): break
                for sel in ("#wbRes [data-wbf='rx']", "#wba [data-wbf='quit']", "#wbView [data-wb='x']"):
                    loc = pg.locator(sel)
                    if await loc.count() and await loc.first.is_visible():
                        try: await loc.first.tap(timeout=3000)
                        except Exception: continue
                        await pg.wait_for_timeout(600); break
            await pg.evaluate("()=>{ if(!document.getElementById('scSetup').classList.contains('on')) document.getElementById('btnGo').click(); }"); await pg.wait_for_timeout(700)   # (v748) 주간 보스 = 「게임 시작」 → 무엇을 할까요? 카드

            await pg.wait_for_selector("#hbBan:not([hidden])", state="visible", timeout=10000)
            await pg.locator("#hbBan").tap()
            await pg.wait_for_selector("#wbSwN", state="visible", timeout=10000); await pg.wait_for_timeout(2500)
            n1 = await pg.locator("#wbSwN").text_content()
            stk = await pg.evaluate("()=>HyBoss.stock('%s')" % KID)
            print(f"   아이 화면 「{n0}」 → 공격 한 번 → 다시 열어 보니 「{n1}」 (기회 {stk})", flush=True)

            ok(add > 0, f"공격 한 번이 들어감 (데미지 {add})")
            ok((row.get("d") or 0) == add, f"보스 데미지 +{add} 한 번 → 서버 값 {row.get('d')} (한 번만 더해져야 {add})")
            ok((row.get("us") or 0) == 1, f"쓴 기회 us 한 번 → 서버 값 {row.get('us')} (1 이어야)")
            ok((row.get("sw") or 0) == 1, f"휘두른 수 sw 한 번 → 서버 값 {row.get('sw')} (1 이어야 · 보상 자격 ⚔️3번에 셈)")
            ok(stk["r"] + stk["s"] == STOCK0 - 1, f"아이 화면 남은 기회 {stk['r'] + stk['s']} (처음 {STOCK0} - 공격 1 = {STOCK0 - 1} 이어야) 「{n1}」")
            await ctx.close()
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:8], flush=True)
    if bad:
        print("BAD 끊긴 대답 뒤 다시 보낸 더하기(FB.inc)가 서버에서 두 번 더해짐 — 보스 데미지·쓴 기회·휘두른 수가 부풀음 (%d건)" % len(bad), flush=True)
        sys.exit(1)
    print("OK 대답이 끊긴 더하기를 다시 보내도 서버에는 한 번만 더해짐", flush=True)

asyncio.run(main())
