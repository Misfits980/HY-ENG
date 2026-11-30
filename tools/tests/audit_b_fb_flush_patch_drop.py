"""교실 배틀 — 들어온 직후 아이 패드 와이파이가 잠깐 끊겼다 다시 붙으면, 서버 아이 줄에 이름이 남나 (audit 1차 · v742)

무엇을 보나
  선생님 TV 가 교실 배틀 방을 엶 → 아이 패드(갤럭시 탭 크기)가 「게임 시작 → 🎮 수업 게임」을 손가락으로 누르고
  이름을 자판으로 치고 숫자판으로 방 번호 4자리를 누름(= 들어가기).
  방을 찾은 바로 뒤 와이파이가 흔들려서 「내 아이 줄(/battle/방/p/나)」 읽기·쓰기가 실패함(가짜 Firebase 가 그 줄 요청만 끊음)
    → 들어오기 쓰기 {n 이름, e, c, t, dv, at} 가 실패해 기기 큐로 감
    → 20초마다 쓰는 접속 표시 {at} 도 실패해 큐로 감
    → 선생님이 TV 의 「시작」을 누르고, 아이는 정답 3개를 진짜 터치로 누름(점수 더하기 .sv 도 큐로)
  그다음 와이파이가 완전히 끊겼다가(오프라인) 돌아옴(진짜 'online' 이벤트) → 큐에 모아 둔 쓰기를 서버로 보냄(FB.flush).
  통과 = 서버 아이 줄에 이름(n)이 있음 · TV 트랙에 그 아이 이름이 보임 · 서버 점수 = 아이 화면 점수.
버그가 있으면
  FB.flush 가 PATCH(합치기)도 PUT 처럼 「같은 경로·같은 merge 면 마지막 것만」 남겨서 앞의 들어오기 {n,…} 를 버리고 {at} 만 보냄
  → 「BAD 다시 연결된 뒤 서버 아이 줄에 이름 None …」 · 「BAD TV 트랙에 그 아이가 안 보임 …」 이 찍히고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0.
준비(방 열기 · 고장 넣기)만 evaluate / 가짜 서버 · 아이 쪽 누르기는 모두 진짜 터치(locator.tap) · 자판(keyboard) ·
TV 「시작」은 page.click. 정답 번호는 화면 상태에서 읽기만 함.
FLUSH_CTRL=1 로 돌리면 대조(와이파이 흔들림 없음 → 늘 OK 여야 · TV 이름 확인이 헛돌지 않는지 보는 용).
진짜 Firebase·시트에는 안 감 (Firebase 주소는 이 파일의 가짜 서버가 받고, 나머지 바깥 주소는 harness.route 가 막음).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, re, time, random
from playwright.async_api import async_playwright

KID = "솔이"            # 지어낸 별명
CTRL = bool(os.environ.get("FLUSH_CTRL"))
DB = {}; FAIL = {"K": None}; LOG = []   # LOG = (기기, 방식, 경로, 몸, 결과)

# ── 가짜 Firebase (실시간 = 지금 값을 put 한 번 보내고 끊음 · 0.3초 뒤 다시 붙음) ──
def db_get(path):
    o = DB
    for k in [x for x in path.split("/") if x]:
        if not isinstance(o, dict) or k not in o: return None
        o = o[k]
    return o
def db_put(path, v):
    ks = [x for x in path.split("/") if x]; o = DB
    if not ks: DB.clear(); DB.update(v or {}); return
    for k in ks[:-1]:
        if not isinstance(o.get(k), dict): o[k] = {}
        o = o[k]
    if v is None: o.pop(ks[-1], None)
    else: o[ks[-1]] = v
def sv(path, v):
    if isinstance(v, dict) and ".sv" in v:
        s = v[".sv"]
        if s == "timestamp": return int(time.time() * 1000)
        if isinstance(s, dict) and "increment" in s:
            cur = db_get(path); return (cur if isinstance(cur, (int, float)) else 0) + s["increment"]
    if isinstance(v, dict): return {k: sv(path + "/" + k, x) for k, x in v.items()}
    return v
def mk_fake(tag):
    async def fake(r):
        url = r.request.url
        if "firebasedatabase.app" in url or "firebaseio.com" in url:
            full = re.sub(r"^https://[^/]+", "", url); path = full.split("?")[0]; qs = full.split("?")[1] if "?" in full else ""
            path = path[:-5] if path.endswith(".json") else path
            m = r.request.method; es = "text/event-stream" in (r.request.headers.get("accept") or "")
            body = None
            if m in ("PUT", "PATCH"):
                try: body = json.loads(r.request.post_data or "null")
                except Exception: body = None
            rx = FAIL.get(tag)
            if rx and not es and re.search(rx, path):
                LOG.append((tag, m, path, body, "끊김")); return await r.abort()
            LOG.append((tag, "ES" if es else m, path, body, "ok"))
            if es:
                v = db_get(path)
                b = "retry: 300\n\nevent: put\ndata: " + json.dumps({"path": "/", "data": v}) + "\n\n"
                return await r.fulfill(status=200, body=b, headers={"content-type": "text/event-stream", "cache-control": "no-cache"})
            if path == "/hy/ok": return await r.fulfill(status=200, body="true", content_type="application/json")
            if m == "GET":
                v = db_get(path)
                if "shallow=true" in qs and isinstance(v, dict): v = {k: True for k in v}
                return await r.fulfill(status=200, body=json.dumps(v), content_type="application/json")
            if m in ("PUT", "PATCH"):
                if m == "PATCH" and isinstance(body, dict):
                    out = {}
                    for k, x in body.items(): out[k] = sv(path + "/" + k, x); db_put(path + "/" + k, out[k])
                else: out = sv(path, body); db_put(path, out)
                return await r.fulfill(status=200, body=json.dumps(out), content_type="application/json")
            if m == "POST":
                k = "-T%d%04d" % (int(time.time() * 1000), random.randint(0, 9999)); db_put(path + "/" + k, json.loads(r.request.post_data or "null"))
                return await r.fulfill(status=200, body=json.dumps({"name": k}), content_type="application/json")
            if m == "DELETE": db_put(path, None); return await r.fulfill(status=200, body="null", content_type="application/json")
            return await r.fulfill(status=400, body="x")
        return await route(r)
    return fake

async def device(br, tag, errs, **kw):
    ctx = await br.new_context(service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR", **kw)
    await ctx.route("**/*", mk_fake(tag))
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(tag + " " + m.text[:200]) if m.type == "error" else None)
    await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    b = pg.locator("#btnNewsOk")
    if await b.count() and await b.first.is_visible():
        await b.first.click(); await pg.wait_for_timeout(300)
    return ctx, pg

# 지금 문제의 정답 단추 번호 (상태에서 읽기만) — 아직 못 누를 때면 -1
ANS = """()=>{ const B=Battle, q=B.q; if(!q || q.done || !B.running() || B.left()<=0) return -1; if(B.now()-B.qAt < B.FAST+150 || B.now()<B.lockTo) return -1;
  const i = q.ans!=null ? q.ans : (q.opts||[]).findIndex(o=>o && o.en===q.w.en); return i; }"""

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            # ── 선생님 TV: 교실 배틀 방 (준비) ──
            cT, T = await device(br, "T", errs, viewport={"width": 1280, "height": 720})
            room = await T.evaluate("()=>{ try{ Battle.FR=false; }catch(e){} return freeRoom().then(r=>Battle.host({set:'g56', from:0, to:2, dur:300, lbl:'audit', lvl:'easy', qt:['mean']}, r)); }")
            await T.wait_for_timeout(1000)
            print("방", room, flush=True)
            # ── 아이 패드 (갤럭시 탭 · 터치) ──
            cK, K = await device(br, "K", errs, viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
            await K.evaluate("()=>{ try{ Battle.FR=false; }catch(e){} }")
            await K.locator("#btnGo").tap()
            await K.wait_for_selector("#selRule [data-v='join']", state="visible", timeout=10000); await K.wait_for_timeout(300)
            await K.locator("#selRule [data-v='join']").first.scroll_into_view_if_needed()
            await K.locator("#selRule [data-v='join']").first.tap()
            await K.wait_for_selector("#rdJoin", state="visible", timeout=10000); await K.wait_for_timeout(400)
            if await K.locator("#rdNameIn").count():
                await K.locator("#rdNameIn").tap()
                await K.keyboard.press("Control+A"); await K.keyboard.press("Backspace")
                await K.keyboard.type(KID, delay=60)
            else:
                print("   (이름 칸 없음 — 기기 이름으로 들어감)", flush=True)
            # 방을 찾은 뒤(아이 줄 = /battle/방/p/…) 부터 와이파이가 흔들림
            if not CTRL: FAIL["K"] = r"^/battle/%s/p/[^/]+(/.*)?$" % room
            for d in room:
                await K.locator('[data-rjk="%s"]' % d).first.tap(); await K.wait_for_timeout(120)
            for _ in range(60):
                await K.wait_for_timeout(250)
                if await K.evaluate("()=>Battle.role==='kid' && !!Battle.me"): break
            me = await K.evaluate("()=>Battle.me")
            ok(bool(me), f"아이 패드가 방에 들어감 (me={me})")
            if not me: raise SystemExit
            rowp = "/battle/%s/p/%s" % (room, me)
            # 들어오기 쓰기(n 있음)가 끊긴 뒤에 접속 표시 {at} 도 끊겨야 (최대 30초 기다림 — 접속 표시는 20초마다)
            t0 = time.time(); seen = False
            while not CTRL and time.time() - t0 < 32:
                L = [x for x in LOG if x[0] == "K" and x[1] == "PATCH" and x[2] == rowp and x[4] == "끊김"]
                iN = next((i for i, x in enumerate(L) if isinstance(x[3], dict) and "n" in x[3]), None)
                if iN is not None and any(isinstance(x[3], dict) and set(x[3]) == {"at"} for x in L[iN + 1:]): seen = True; break
                await K.wait_for_timeout(500)
            print(f"   들어오기 쓰기 뒤 접속 표시도 끊김: {seen} ({time.time()-t0:.1f}초)", flush=True)
            # 선생님이 TV 「시작」 → 아이가 정답 3개를 터치
            await T.click("[data-bth='start']"); await T.wait_for_timeout(4200)
            taps = 0
            for _ in range(80):
                if taps >= 3: break
                i = await K.evaluate(ANS)
                if i is None or i < 0: await K.wait_for_timeout(200); continue
                await K.locator('#scRaid [data-btk="%d"]' % i).first.tap(); taps += 1
                await K.wait_for_timeout(500)
            kq = await K.evaluate("()=>({sc:Battle.sc, ok:Battle.ok, pend:(FB.pending ? FB.pending() : null)})")
            print(f"   정답 터치 {taps}번 · 아이 화면 점수 {kq['sc']} · 끊긴 동안 서버 아이 줄 {db_get(rowp)}", flush=True)
            # 와이파이가 완전히 끊겼다가 돌아옴 (진짜 offline → online 이벤트 → 모아 둔 쓰기를 보냄)
            await cK.set_offline(True); await K.wait_for_timeout(1200)
            FAIL["K"] = None
            await cK.set_offline(False); await K.wait_for_timeout(4500)
            row = db_get(rowp) or {}
            sent = [x[3] for x in LOG if x[0] == "K" and x[1] == "PATCH" and x[2] == rowp and x[4] == "ok"]
            print("   다시 연결된 뒤 서버로 간 아이 줄 쓰기:", [sorted(b) if isinstance(b, dict) else b for b in sent], flush=True)
            print("   서버 아이 줄", {k: row.get(k) for k in ("n", "e", "c", "dv", "sc", "ok", "at")}, flush=True)
            ok(row.get("n") == KID, f"다시 연결된 뒤 서버 아이 줄에 이름 {row.get('n')!r} (들어오기 {{n,e,c,t,dv}} 쓰기가 남아야)")
            await T.wait_for_timeout(1500)
            tv = await T.evaluate("()=>[...document.querySelectorAll('#brTrk .brTag span, .btRow b')].map(b=>b.textContent)")
            print("   TV 이름 목록", tv, flush=True)
            ok(KID in tv, f"TV 트랙·순위에 그 아이({KID})가 보임 {tv}")
            k2 = await K.evaluate("()=>Battle.sc")
            ok((row.get("sc") or 0) == k2, f"서버 점수 {row.get('sc')} = 아이 화면 점수 {k2}")
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:8], flush=True)
    if bad:
        print("BAD 끊겼다 다시 붙으면 FB.flush 가 같은 아이 줄의 앞 PATCH(들어오기 n…)를 버림 —", len(bad), "건", flush=True)
        sys.exit(1)
    print("OK 다시 연결된 뒤에도 서버 아이 줄에 이름이 남고 TV 에 보임", flush=True)

asyncio.run(main())
