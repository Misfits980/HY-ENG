"""주간 보스 — 싸움을 「그만 → 닫기 → 다시 싸우기」로 새로 시작할 때마다 반격 한도(휘두른 수×2+2)가 처음부터 다시 시작되나 (audit 1차 · v742)

무엇을 보나
  아이 개인 패드(갤럭시 탭 크기 · 터치)에서 이번 주 보스(가짜 Firebase)를 연다. 공부로 모은 ⚔️ 공격 기회는 딱 1개.
    첫 화면 왼쪽 위 보스 배지(#hbBan)를 손가락으로 누름 → 「⚔️ 싸우기!」 누름
    → 보스가 내려찍기(그림자) 공격을 하면, 맞기 직전에 🛡 「막기」 단추를 손가락으로 누름 (2번)
    → 「그만 ✕」 누름 → 결과창 「닫기」 누름 → 다시 「⚔️ 싸우기!」 … (모두 4번)
  ⚔️ 「공격」 단추는 한 번도 누르지 않는다 (휘두름 0번 · 기회는 그대로 1개).
  v393 주석의 약속: 「기회를 안 쓰고 막기만으로 하루 상한까지 깎던 것 → 반격은 휘두른 수 × 2 (+2) 번까지」.
  통과 = 그날 휘두름 0번이면 반격은 모두 합쳐 2번까지 → 서버에 쌓인 보스 데미지 d ≤ 반격 2번 몫(완벽 막기 30 × 2 = 60).
버그가 있으면
  WeekBoss.fight() 가 싸울 때마다 cn=0·sw=0 인 새 싸움(F)을 만들고 기회는 쓰지 않는다 → 한도 2*F.sw+2 가 싸움마다 다시 2번
  → 싸움마다 반격 2번씩 들어가 「BAD 휘두름 0번인데 반격 데미지 합 240 …」 처럼 찍히고(기회는 끝까지 1개)
     「BAD 싸움을 다시 시작하면 반격 한도가 처음부터 …」 한 줄로 끝나고 exit 1.
  (곁가지로 찍히는 것: 서버 sw 칸이 휘두름 0번인데 1~3 — HyBoss.add 의 「sw 칸 없는 예전 기록 어림값 d÷8」이 반격에도 붙음. 이 시험의 판정은 결과창 「휘두름」 합으로 함)
  고쳐지면 「OK …」 만 찍히고 exit 0. 콘솔 오류는 real_errs 로 걸러 「errs [...]」 로 찍음.
준비(가짜 서버 값 · 시계 · 기기 이름 저장 넣기)는 init_script / 가짜 서버로, 보스 공격을 「지금 시작」하는 것만 evaluate(harness 의 liveAtk 와 같은 일 ·
  boot 가 BossLive.manual 을 켜는 것처럼 보스가 저절로 치지 않게 함). 아이가 하는 일(배지 · 싸우기 · 🛡 막기 · 그만 · 닫기)은 모두 진짜 터치.
진짜 Firebase·시트에는 안 감 (Firebase 주소는 이 파일의 가짜 서버가 받고, 나머지 바깥 주소는 harness.route 가 막음).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, time, random
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
NOW = datetime(2026, 11, 18, 15, 0, 0, tzinfo=KST)        # 수요일 오후 3시 (한국) — 이번 주 월요일 = 2026-11-16
_T0 = time.time()
DAY = "2026-11-18"
BID = "w2026-11-16"                                        # 이번 주 보스 칸 (HyBoss.mk: "w"+월요일)
KID = "k1"; NICK = "솔이"                                   # 지어낸 별명
STOCK0 = 1                                                 # 공부로 모은 공격 기회 딱 1개 (📚 데일리 ss)
FIGHTS = 4                                                 # 싸우기 → 막기 2번 → 그만 → 닫기 를 몇 번
BLOCKS = 2                                                 # 싸움 하나에서 막을 보스 공격 수 (v393 한도: 휘두름 0번이면 2번까지)
ROWP = "/hy/dmg/%s/%s" % (BID, KID)
DB = {"hy": {
    "roster": {"t": {"a1": {"n": "1반", "e": "🍎"}}, "k": {KID: {"n": NICK, "t": "a1"}, "k2": {"n": "아이B", "t": "a1"}}},
    "boss": {"v": 2, "on": True, "from": "2026-11-02", "team": False, "split": "prop"},
    "dmg": {BID: {KID: {"ss": STOCK0, "d": 0, "n": NICK, "t": "all"}}},
}}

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
        if path == "/hy/ok": return await r.fulfill(status=200, body="true", content_type="application/json")
        if m == "GET":
            v = db_get(path)
            if "shallow=true" in qs and isinstance(v, dict): v = {k: True for k in v}
            return await r.fulfill(status=200, body=json.dumps(v), content_type="application/json")
        if m in ("PUT", "PATCH"):
            out = apply(m, path, body)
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

# 보스가 지금 내려찍기(그림자 = 내 칸) 공격을 시작 → 맞는 시각(performance.now 기준)까지 남은 ms
LAUNCH = """()=>{ const S=BossLive.S; if(!S) return null; S.hold=false; S.A=null; BossLive.clear(); BossLive.launch(performance.now(), 'slam'); const A=S.A; window._auHt = A ? A.hits[0].t : 0; return A ? A.hits[0].t-performance.now() : null; }"""
# 맞기 「lead」 ms 전까지 기다렸다가 돌아옴 (돌아오자마자 파이썬이 🛡 를 터치)
WAIT_TO = """async(lead)=>{ const S=BossLive.S, A=S && S.A; if(!A) return null; const h=A.hits[0]; const w=h.t-performance.now()-lead; if(w>0) await new Promise(r=>setTimeout(r, w)); return h.t-performance.now(); }"""
JUDGED = """()=>{ const S=BossLive.S, A=S && S.A; if(A && !A.done[0]) return 0; const e=document.getElementById('bpRes'); return (e ? e.textContent : '?')+' '+Math.round(window._auHt-BossLive.S.sh)+'ms'; }"""   # 판정 뒤 화면에 뜬 글 (✨ 완벽! · 🛡 막았다! · 💥 앗!)

async def tap_sel(pg, sel, timeout=10000):
    await pg.wait_for_selector(sel, state="visible", timeout=timeout)
    await pg.locator(sel).first.tap()

async def main():
    errs = []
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
            await pg.evaluate("()=>{ try{ BossLive.manual=true; }catch(e){} }")   # boot() 와 같음 — 보스가 저절로 치지 않음 (공격은 시험이 하나씩 시작)

            await pg.evaluate("()=>{ if(!document.getElementById('scSetup').classList.contains('on')) document.getElementById('btnGo').click(); }"); await pg.wait_for_timeout(700)   # (v748) 주간 보스 = 「게임 시작」 → 무엇을 할까요? 카드

            await pg.wait_for_selector("#hbBan:not([hidden])", state="visible", timeout=20000)
            st = await pg.evaluate("()=>({B:HyBoss.B && HyBoss.B.id, me:(Kid.me()||{}).id, stock:HyBoss.stock('%s'), left:HyBoss.left('%s','study'), mode:FB.mode()})" % (KID, KID))
            print("준비:", json.dumps(st, ensure_ascii=False), flush=True)
            if st["B"] != BID or st["me"] != KID or st["stock"]["s"] != STOCK0:
                print("시험 준비 실패 — 보스 칸·아이·처음 기회가 예상과 다름", st); sys.exit(2)

            # ── 첫 화면 보스 배지 → 보스 화면(대기실) ──
            await pg.locator("#hbBan").tap()
            await pg.wait_for_selector("#wbView [data-wbf='fight']", state="visible", timeout=10000); await pg.wait_for_timeout(1200)

            per = []   # 싸움마다 (막기 결과들, 결과창 「깎은 체력」, 결과창 「휘두름」, 서버 d, 남은 기회)
            for fi in range(FIGHTS):
                await tap_sel(pg, "#wbView [data-wbf='fight']")
                await pg.wait_for_selector("#bpCtl [data-bp='shield']", state="visible", timeout=15000); await pg.wait_for_timeout(700)
                sh = await pg.locator("#bpCtl [data-bp='shield']").bounding_box()
                sx, sy = sh["x"] + sh["width"] / 2, sh["y"] + sh["height"] / 2
                res = []
                for bi in range(BLOCKS):
                    t = await pg.evaluate(LAUNCH)
                    if t is None: print("시험 준비 실패 — 보스 공격을 시작하지 못함"); sys.exit(2)
                    await pg.evaluate(WAIT_TO, 210)                    # 맞기 0.21초 전 (터치가 닿기까지 0.1초쯤 걸림 → 완벽(±0.15초) 또는 막기(0~0.34초 전))
                    await pg.touchscreen.tap(sx, sy)                   # 🛡 막기 (진짜 터치)
                    r = None
                    for _ in range(30):
                        r = await pg.evaluate(JUDGED)
                        if r and r != 0: break
                        await pg.wait_for_timeout(60)
                    res.append(r)
                    await pg.wait_for_timeout(1100)                    # 방패 다시 쓸 때까지 (0.72초) + 여유
                # ── 「그만 ✕」 → 결과창 → 「닫기」 ──
                await tap_sel(pg, "#bpCtl [data-bp='end']")
                await pg.wait_for_selector("#wbRes", state="visible", timeout=10000); await pg.wait_for_timeout(400)
                nums = await pg.locator("#wbRes .wbResS b").all_text_contents()
                await tap_sel(pg, "#wbRes [data-wbf='rx']")
                await pg.wait_for_selector("#wba", state="detached", timeout=10000)
                await pg.wait_for_timeout(1500)                        # 더하기(PATCH)가 서버에 닿을 때까지
                row = ROW(); stk = await pg.evaluate("()=>HyBoss.stock('%s')" % KID)
                per.append((res, nums, row.get("d"), stk["r"] + stk["s"]))
                print(f"   싸움 {fi + 1}: 🛡 막기 {res} · 결과창 [휘두름, 깎은 체력, 막음, 맞음] = {nums} · 서버 d={row.get('d')} sw={row.get('sw')} us={row.get('us')} 오늘 on={((row.get('on') or {}).get(DAY))} · 남은 기회 {stk['r'] + stk['s']}", flush=True)
                if fi == 0 and not (row.get("d") or 0) > 0:
                    print("시험 준비 실패 — 첫 싸움에서 막기 반격이 한 번도 안 들어감 (터치 시각이 어긋남?)", res); sys.exit(2)

            row = ROW()
            d = row.get("d") or 0; ssw = row.get("sw") or 0; us = row.get("us") or 0
            sw = sum(int(x[1][0]) for x in per)                # 진짜 휘두른 수 = 결과창 「휘두름」 합 (⚔️ 공격 단추는 안 누름)
            left = await pg.evaluate("()=>HyBoss.left('%s','study')" % KID)
            stk = await pg.evaluate("()=>HyBoss.stock('%s')" % KID)
            lobby = await pg.locator("#wbView").inner_text()
            print("   대기실 글:", " ".join(lobby.split())[:160], flush=True)
            await ctx.close()
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:8], flush=True)
    cap = 2 * sw + 2                                    # v393 한도 (반격 횟수)
    one = 2 * 15 * 2                                    # 완벽 막기 반격 30 × 2번 = 60 (그날 휘두름 0번이면 이게 끝)
    print(f"   모두: 싸움 {FIGHTS}번 · 결과창 휘두름 합 {sw} (서버 sw 칸 {ssw} — 반격만 했는데 예전 기록 어림값 d÷8 이 붙음) · 쓴 기회 us={us} · 남은 기회 {stk['r'] + stk['s']} · 보스 데미지 d={d} (반격 한도 {cap}번 ≈ 최대 {one}) · 오늘 남은 하루 한도 {left}", flush=True)
    if sw != 0: print("시험 준비 실패 — 공격 단추를 안 눌렀는데 결과창 휘두름이", sw); sys.exit(2)
    if d > one:
        print(f"BAD 휘두름 0번인데 반격 데미지 합 {d} — 반격 {cap}번 몫(최대 {one})을 넘음 · 기회는 끝까지 {stk['r'] + stk['s']}개 그대로", flush=True)
        print(f"BAD 싸움을 다시 시작하면 반격 한도(휘두른 수×2+2)가 처음부터 — 기회 1개·휘두름 0번으로 싸움 {FIGHTS}번에 {d} 깎음 (이대로면 하루 400 까지)", flush=True)
        sys.exit(1)
    print(f"OK 싸움을 다시 시작해도 그날 반격은 휘두른 수×2+2 번까지 — 휘두름 {sw}번 · 데미지 합 {d}", flush=True)

asyncio.run(main())
