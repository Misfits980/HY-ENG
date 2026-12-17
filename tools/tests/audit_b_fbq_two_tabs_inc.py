"""주간 보스 — 와이파이가 끊긴 채 공격해 기기에 모아 둔 더하기(hyeng_fb_q)를, 크롬이 게임 탭 두 개를 같이 되살리면 두 탭이 다 보내나 (audit 1차 · v742)

무엇을 보나
  아이 개인 갤럭시 탭(800×1280 · 터치)에서 이번 주 보스(가짜 Firebase)를 연다:
    첫 화면 왼쪽 위 보스 배지(#hbBan)를 손가락으로 누름 → 「⚔️ 싸우기!」 누름 → 싸움 화면이 뜸.
  ① 그 순간 와이파이가 끊김(브라우저 오프라인) → ⚔️ 「공격」 단추를 한 번 누름.
     공격 한 번은 서버에 「더하기」(FB.inc = {'.sv':{increment}} PATCH) — 쓴 기회 us +1 · 보스 데미지 d +n · 휘두름 sw +1.
     못 가서 기기의 보낼 줄(localStorage hyeng_fb_q)에 모임.
  ② 와이파이가 끊긴 채 크롬을 닫음(탭을 닫음) → 와이파이가 돌아옴 → 크롬을 다시 켜니 게임 탭 두 개가 같이 되살아남
     (크롬 「탭 되살리기」 · 또는 홈 화면 앱 + 크롬 탭). 두 탭이 동시에 열림.
  ③ 끝나고 가짜 서버의 아이 줄(d · us · sw)과, 한 탭에서 보스 배지를 다시 눌러 연 화면의 「남은 기회」를 봄.
  통과 = 서버 데미지 d = 한 번 친 데미지 · us = 1 · sw = 1 · 아이 화면 남은 기회 = 처음 기회 - 1 · 두 탭이 보낸 d 더하기가 모두 1번.
버그가 있으면
  index.html FB 는 탭을 켤 때 한 번만 보낼 줄을 읽고(PQ=JSON.parse(localStorage hyeng_fb_q)) flush 직전에 다시 읽지 않음
  → 두 탭이 같은 줄을 나눠 가져 둘 다 보냄 → 서버에서 두 번 더해짐
  → 「BAD 끊긴 동안 모아 둔 데미지 더하기 d +n 를 서버로 보낸 수 2 …」 「BAD 보스 데미지 … 서버 2n」 「BAD 쓴 기회 us … 2」 「BAD 아이 화면 남은 기회 …」 가 찍히고
     「BAD 두 탭이 같이 켜지면 기기에 모아 둔 더하기를 두 탭이 다 보냄 …」 한 줄로 끝나고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0. 시험 준비가 틀리면 exit 2. 콘솔 오류는 real_errs 로 걸러 「errs [...]」 로 찍음.
준비(가짜 서버 값 · 시계 · 기기 이름 저장 넣기)만 init_script / 가짜 서버 · 누르기는 모두 진짜 터치(locator.tap).
TWOTAB_CTRL=1 로 돌리면 대조(②에서 탭 하나만 되살아남 → 늘 OK 여야 · 시험 자체가 헛돌지 않는지 보는 용).
진짜 Firebase·시트에는 안 감 (Firebase 주소는 이 파일의 가짜 서버가 받고, 나머지 바깥 주소는 harness.route 가 막음).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, time, random
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

CTRL = bool(os.environ.get("TWOTAB_CTRL"))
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
LOG = []                         # (탭, 방식, 경로, 몸, 결과) — 아이 줄로 간 쓰기만
WIFI = {"off": False}            # 와이파이 끊김 — 가짜 Firebase 가 모든 요청을 「인터넷 끊김」으로 끊음 (브라우저 오프라인은 가로챈 요청을 안 막아서)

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
def mk_fake(tag):
    async def fake(r):
        url = r.request.url
        if "firebasedatabase.app" in url or "firebaseio.com" in url:
            full = re.sub(r"^https://[^/]+", "", url); path = full.split("?")[0]; qs = full.split("?")[1] if "?" in full else ""
            path = path[:-5] if path.endswith(".json") else path
            m = r.request.method
            if WIFI["off"]:
                if path == ROWP: LOG.append((tag, m, path, None, "끊김"))
                return await r.abort("internetdisconnected")
            if "text/event-stream" in (r.request.headers.get("accept") or ""): return await r.fulfill(status=503, body="no")
            body = None
            if m in ("PUT", "PATCH"):
                try: body = json.loads(r.request.post_data or "null")
                except Exception: body = None
            if path == "/hy/ok": return await r.fulfill(status=200, body="true", content_type="application/json")
            if m == "GET":
                v = db_get(path)
                if "shallow=true" in qs and isinstance(v, dict): v = {k: True for k in v}
                return await r.fulfill(status=200, body=json.dumps(v), content_type="application/json")
            if m in ("PUT", "PATCH"):
                out = apply(m, path, body)
                if path == ROWP: LOG.append((tag, m, path, body, "ok"))
                return await r.fulfill(status=200, body=json.dumps(out), content_type="application/json")
            if m == "POST":
                k = "-T%d%04d" % (int(time.time() * 1000), random.randint(0, 9999)); db_put(path + "/" + k, json.loads(r.request.post_data or "null"))
                return await r.fulfill(status=200, body=json.dumps({"name": k}), content_type="application/json")
            if m == "DELETE": db_put(path, None); return await r.fulfill(status=200, body="null", content_type="application/json")
            return await r.fulfill(status=400, body="x")
        return await route(r)
    return fake

# 새 기기 준비 — 아이 개인 패드: 기기 이름 = 명단 이름 · 명단 줄에 묶여 있음(hyeng_me) (처음 한 번만 · 되살아난 탭은 그대로)
INIT = ("try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_me', %s); } }catch(e){}"
        % (json.dumps(NICK), json.dumps(json.dumps({"id": KID, "at": int(NOW.timestamp() * 1000)}))))

ROW = lambda: dict(db_get(ROWP) or {})
def incs(key):
    """아이 줄로 간 쓰기 중 key 를 더하는(.sv increment) 것 — (탭, 더한 값)"""
    o = []
    for tag, m, path, body, res in LOG:
        if res != "ok": continue
        x = (body or {}).get(key)
        if isinstance(x, dict) and isinstance(x.get(".sv"), dict) and "increment" in x[".sv"]: o.append((tag, x[".sv"]["increment"]))
    return o

async def news_ok(pg):
    b = pg.locator("#btnNewsOk")
    if await b.count() and await b.first.is_visible(): await b.first.tap(); await pg.wait_for_timeout(300)

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    def watch_errs(pg, tag):
        pg.on("pageerror", lambda e: errs.append(tag + ": " + str(e)[:200]))
        pg.on("console", lambda m: errs.append(tag + ": " + m.text[:200]) if m.type == "error" else None)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script("window.HY_TAB_LOCK=1")   # (v754 P2 2-1-0) v751 탭 덮개를 자동 브라우저에서도 켬 (audit_c_two_tab_stale 과 같게 · 판정은 그대로)
            await ctx.add_init_script(INIT)
            await ctx.clock.install(time=NOW)

            # ── ① 한 탭: 보스 배지 → 「⚔️ 싸우기!」 → 와이파이 끊김 → ⚔️ 공격 한 번 (모두 터치) ──
            pa = await ctx.new_page(); watch_errs(pa, "A"); await pa.route("**/*", mk_fake("A"))
            await pa.goto(ORIGIN + "index.html"); await pa.wait_for_timeout(1500)
            await news_ok(pa)
            await pa.evaluate("()=>{ if(!document.getElementById('scSetup').classList.contains('on')) document.getElementById('btnGo').click(); }"); await pa.wait_for_timeout(700)   # (v748) 주간 보스 = 「게임 시작」 → 무엇을 할까요? 카드

            await pa.wait_for_selector("#hbBan:not([hidden])", state="visible", timeout=20000)
            st = await pa.evaluate("()=>({B:HyBoss.B && HyBoss.B.id, me:(Kid.me()||{}).id, stock:HyBoss.stock('%s'), mode:FB.mode(), q:localStorage.getItem('hyeng_fb_q')})" % KID)
            print("준비:", json.dumps(st, ensure_ascii=False), flush=True)
            if st["B"] != BID or st["me"] != KID or st["stock"]["s"] != STOCK0 or st["mode"] != "fb":
                print("시험 준비 실패 — 보스 칸·아이·처음 기회·연결이 예상과 다름", st); sys.exit(2)
            await pa.locator("#hbBan").tap()
            await pa.wait_for_selector("#wbView [data-wbf='fight']", state="visible", timeout=10000); await pa.wait_for_timeout(1200)
            n0 = await pa.locator("#wbSwN").text_content()
            await pa.locator("#wbView [data-wbf='fight']").tap()
            await pa.wait_for_selector("#bpCtl [data-bp='atk']", state="visible", timeout=10000); await pa.wait_for_timeout(500)

            WIFI["off"] = True; await ctx.set_offline(True)         # 학원 와이파이가 끊김
            swung = False
            for _ in range(8):                                     # 공격 단추가 잠깐 막혀 있으면(busy) 다시 누름 — 공격은 딱 한 번만
                await pa.locator("#bpCtl [data-bp='atk']").tap(); await pa.wait_for_timeout(700)
                if await pa.evaluate("()=>((WeekBoss.F||WeekBoss._lastF||{}).sw|0)>0"): swung = True; break
            if not swung: print("시험 준비 실패 — 공격이 안 됨"); sys.exit(2)
            await pa.wait_for_timeout(1500)
            kid = await pa.evaluate("""()=>{ let q=[]; try{ q=JSON.parse(localStorage.getItem('hyeng_fb_q'))||[]; }catch(e){}
                return {add:(WeekBoss.F||WeekBoss._lastF||{}).dmg|0, sw:(WeekBoss.F||WeekBoss._lastF||{}).sw|0, pend:FB.pending(),
                        q:q.filter(x=>String(x[0]).indexOf('%s')>=0).map(x=>JSON.stringify(x[1]).slice(0,120))}; }""" % ROWP.lstrip("/"))
            add = kid["add"]
            print(f"   ① 끊긴 채 ⚔️ 한 번 → 아이 화면 데미지 {add} · 휘두름 {kid['sw']} · 기기에 모아 둔 쓰기 {kid['pend']}", flush=True)
            print(f"      보낼 줄(hyeng_fb_q)의 아이 줄 더하기: {kid['q']}", flush=True)
            if add <= 0 or not kid["q"] or incs("d"):
                print("시험 준비 실패 — 끊긴 공격이 보낼 줄에 안 모였거나 서버에 이미 감", kid, LOG); sys.exit(2)

            # ── ② 끊긴 채 크롬을 닫음 → 와이파이 돌아옴 → 크롬을 켜니 게임 탭 두 개가 같이 되살아남 ──
            await pa.close()
            WIFI["off"] = False; await ctx.set_offline(False)
            tabs = ["B"] if CTRL else ["B", "C"]
            pgs = []
            for t in tabs:
                pg = await ctx.new_page(); watch_errs(pg, t); await pg.route("**/*", mk_fake(t)); pgs.append(pg)
            await asyncio.gather(*[pg.goto(ORIGIN + "index.html") for pg in pgs])
            for _ in range(40):                                    # 모아 둔 것이 다 나갈 때까지 (최대 8초)
                await pgs[0].wait_for_timeout(200)
                pend = [await pg.evaluate("()=>FB.pending()") for pg in pgs]
                if any(x[1] > 0 for x in incs("d")) and not any(pend): break
            await pgs[0].wait_for_timeout(2000)                    # 늦게 나가는 것까지
            pend = [await pg.evaluate("()=>[FB.mode(), FB.pending(), localStorage.getItem('hyeng_fb_q')]") for pg in pgs]
            row = ROW()
            print(f"   ② 되살아난 탭 {tabs} — 각 탭 [연결, 남은 쓰기, 보낼 줄]: {pend}", flush=True)
            print(f"      서버 아이 줄로 간 d 더하기 (탭, 값): {incs('d')} · us: {incs('us')} · sw: {incs('sw')}", flush=True)
            print("      서버 아이 줄", {k: row.get(k) for k in ("d", "ss", "us", "sw")}, flush=True)

            # ── ③ 아이 화면: 되살아난 첫 탭에서 보스 배지를 눌러 엶 (서버 값을 다시 읽음) ──
            pb = pgs[0]
            await news_ok(pb)
            await pb.evaluate("()=>{ if(!document.getElementById('scSetup').classList.contains('on')) document.getElementById('btnGo').click(); }"); await pb.wait_for_timeout(700)   # (v748) 주간 보스 = 「게임 시작」 → 무엇을 할까요? 카드

            await pb.wait_for_selector("#hbBan:not([hidden])", state="visible", timeout=20000)
            await pb.locator("#hbBan").tap()
            await pb.wait_for_selector("#wbSwN", state="visible", timeout=10000); await pb.wait_for_timeout(2500)
            n1 = await pb.locator("#wbSwN").text_content()
            stk = await pb.evaluate("()=>HyBoss.stock('%s')" % KID)
            print(f"   ③ 아이 화면 「{n0}」 → 공격 한 번 → 다시 켜서 열어 보니 「{n1}」 (기회 {stk})", flush=True)

            dd = [x for x in incs("d") if x[1] > 0]               # (d +0 은 기회 카운터 쓰기에 붙는 것 — 데미지 더하기만 셈)
            ok(len(dd) == 1, f"끊긴 동안 모아 둔 데미지 더하기 d +{add} 를 서버로 보낸 수 {len(dd)} (탭, 값) {dd} (1번이어야)")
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
        print("BAD 두 탭이 같이 켜지면 기기에 모아 둔 더하기(hyeng_fb_q)를 두 탭이 다 보냄 — 보스 데미지·쓴 기회·휘두른 수가 두 번 더해짐 (%d건)" % len(bad), flush=True)
        sys.exit(1)
    print("OK 탭 두 개가 같이 켜져도 기기에 모아 둔 더하기는 서버에 한 번만 감", flush=True)

asyncio.run(main())
