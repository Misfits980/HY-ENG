"""(audit 1차 · v742) C. 계정·저장 — rev 검사가 「읽고 나서 따로 쓰기」라 두 기기가 거의 같이 저장하면 한쪽 기록이 맡겨지지도(park) 않고 서버에서 덮임

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감):
   같은 아이(토토) 계정을 기기 여러 대에서 씀. 로그인은 모두 진짜 누르기(🔑 → 아이디 자판 → 비밀번호 숫자판 → 「✅ 네, 제 기록이에요」).
   ① 저장이 겹침: 기기 P·Q 가 둘 다 rev 1 에 맞춰진 채 각자 💎 를 받음(P +7 = 지갑 기록 표 mkP7 · Q +30 = mkQ30)
      → 「60초 저장 시계」가 두 기기에서 같이 돎(모바일처럼 읽기 답이 0.8초 늦게 옴)
      (가) 저장 바로 뒤: 서버와 「맞춤」(내 rev = 서버 rev · 그 뒤 바뀐 것 없음)으로 아는 기기의 💎 는 서버 main 에 있거나,
           진 쪽 기록은 park 에 있어야 함
      (나) Q 만 한 번 더 저장 → P 가 앱을 다시 켬 → mkP7 이 main·park·P 기기 어딘가에 남아 있어야 함
   ② 새 기기 첫 로그인: 기기 R(💎50)이 「이 기기 기록 맞아요?」를 보는 동안 Q 가 💎+20(mkQ20)을 받고 60초 저장(rev 4)
      → R 이 「✅ 네, 제 기록이에요」를 누름
      (가) 누른 바로 뒤: Q 는 「맞춤」(rev 4 = 서버 rev 4)인데 mkQ20 이 main 이나 park 에 있어야 함
      (나) R 이 한 판 더 저장 → Q 가 앱을 다시 켬 → mkQ20 이 main·park·Q 기기 어딘가에 남아 있어야 함
   버그가 있으면: ①(가) 두 기기 모두 rev 2 「맞춤」 · park 비어 있음 · 먼저 쓴 기기 💎 가 main 에 없음
                 ②(가) R 의 쓰기가 Q 의 rev 4 를 덮음(park 에는 그 전 rev 3 만) · Q 는 「맞춤」으로 앎
                 → 「BAD …」 를 찍고 exit 1
                 (나) 는 v742 에서는 다시 켤 때 기록이 park(conflict)로 가서 「어디에도 없음」까지는 안 감
                 (guard.js 의 hyeng_alive_game 이 20초마다 바뀌어 묶음 hash 가 늘 달라 changed=true) — 그래도 어디에도 없으면 BAD
   고쳐지면: 「OK …」 · exit 0
   준비만 evaluate/직접: 계정 만들기·승인 없이 3일(가짜 서버에 바로) · 💎 넣기(Wallet.adjust = 저장 넣기) · 시계(ctx.clock 으로 60초 앞으로)
   · 느린 인터넷(가짜 Firebase 앞에서 GET 답을 늦춤). 가짜 Firebase 앞에서 진짜 Firebase REST 의 ETag/if-match(412)도 흉내 냄
   (fake_acct_srv.js 는 머리글을 안 봐서) — 앱이 조건부 쓰기로 고쳐지면 이 시험이 OK 가 되게."""
import asyncio, sys, os, subprocess, json, socket, hashlib, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import ui, typeId, pin, ROSTER
from playwright.async_api import async_playwright

def free_port(start):
    for p in range(start, start + 300):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return start
PORT = free_port(9400 + (os.getpid() % 400))   # acct723(8790~8989)·다른 점검자와 안 겹치게 프로세스마다
FBH = "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"
NET = {"lag": 0.0, "log": []}

def http(method, path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), data=(body.encode() if isinstance(body, str) else body), method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as r: return r.status, r.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()
def db(): return json.loads(http("GET", "/db")[1])
def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}
def etag(v): return "null_etag" if v is None else hashlib.sha1(json.dumps(v, sort_keys=True, ensure_ascii=False).encode()).hexdigest()

async def wire(pg, tag):
    async def gsr(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); qs = ("?" + q) if q else ""; m = r.request.method
        if m == "OPTIONS":
            return await r.fulfill(status=204, headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,PUT,PATCH,DELETE,POST", "Access-Control-Allow-Headers": "*", "Access-Control-Expose-Headers": "ETag"})
        h = {k.lower(): v for k, v in r.request.headers.items()}
        hdr = {"Access-Control-Allow-Origin": "*", "Access-Control-Expose-Headers": "ETag"}
        im = h.get("if-match")
        if m != "GET" and im is not None:   # 진짜 Firebase REST 조건부 쓰기 흉내 — 그새 바뀌었으면 412 + 지금 값
            s0, cur = http("GET", "/fb" + path + qs)
            if s0 == 200 and etag(json.loads(cur)) != im:
                NET["log"].append((tag, m, path, 412)); hdr["ETag"] = etag(json.loads(cur))
                return await r.fulfill(status=412, body=cur, headers=hdr, content_type="application/json")
        st, body = http(m, "/fb" + path + qs, r.request.post_data)
        if st == 200 and (h.get("x-firebase-etag") == "true" or im is not None):
            try: hdr["ETag"] = etag(json.loads(body))
            except Exception: pass
        NET["log"].append((tag, m, path.split("/")[-1], st))
        lag = NET["lag"] if (m == "GET" and path.startswith("/kacct")) else 0
        if lag: await asyncio.sleep(lag)   # 답이 늦게 옴 (서버 값은 물어본 때의 것)
        await r.fulfill(status=st, body=body, headers=hdr, content_type="application/json")
    await pg.route("https://script.google.com/**", gsr)
    await pg.route(FBH + "/**", fbr)

def seed_js(n, mk): return "()=>{ try{ Wallet.adjust(%d, '%s'); }catch(e){} }" % (n, mk)
ST = """()=>{ const S=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}'); let same=null; try{ same=Acct.hash(JSON.stringify(Acct.pack()))===S.h; }catch(e){}
  let w=''; try{ w=localStorage.getItem('hyeng_wallet_v1')||''; }catch(e){}
  return {on:Acct.on(), g:Wallet.gems(), rev:S.rev|0, same, w}; }"""

def acc():
    D = (db()["db"].get("kacct") or {})
    if not D: return {"rev": None, "g": None, "d": "", "park": []}
    m = D[next(iter(D))]; main = m.get("main") or {}
    park = [{"why": v.get("why"), "g": (v.get("sm") or {}).get("g"), "rev": v.get("rev"), "d": v.get("d") or ""} for v in (m.get("park") or {}).values()]
    return {"rev": main.get("rev"), "g": (main.get("sm") or {}).get("g"), "d": main.get("d") or "", "park": park}
def where(mk, a, local=""):
    o = []
    if mk in a["d"]: o.append("서버 main")
    for x in a["park"]:
        if mk in x["d"]: o.append("park(%s)" % x["why"])
    if mk in (local or ""): o.append("기기")
    return o
def show(a): return "rev %s · 💎%s · park %s" % (a["rev"], a["g"], [(x["why"], x["g"]) for x in a["park"]])

async def safe(pg, expr, tries=8):
    for i in range(tries):
        try: return await pg.evaluate(expr)
        except Exception as e:
            if not any(k in str(e) for k in ("destroyed", "navigat", "detached", "is not defined")) or i == tries - 1: raise
            await settle(pg)

async def wait_ui(pg, want, n=40, step=400):
    s = ""
    for _ in range(n):
        try: s = await ui(pg)
        except Exception: s = "?"
        if s in want: return s
        await pg.wait_for_timeout(step)
    return s

async def wait_srv(rev, n=40):
    for _ in range(n):
        a = acc()
        if a["rev"] is not None and a["rev"] >= rev: return a
        await asyncio.sleep(0.25)
    return acc()

async def device(br, errs, tag, seed=None):
    ctx = await br.new_context(viewport={"width": 390, "height": 844})
    await ctx.clock.install()   # 시계는 그대로 흐름 · 「60초 저장 시계」만 앞으로 감음
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg, tag)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    if seed: await pg.evaluate(seed)
    await pg.reload(); await settle(pg, 1500)
    return ctx, pg

async def login(pg, label, stop_at_mine=False):
    """🔑 로그인 → 아이디 → 비밀번호 — 모두 진짜 누르기. 「이 기기 기록 맞아요?」면 ✅ (stop_at_mine 이면 거기서 멈춤)"""
    s = await wait_ui(pg, ("home", "who"), 20)
    if s == "who": await pg.click('#acctUI .acS.on [data-go=id]'); await pg.wait_for_timeout(300)
    elif s != "home": return "첫 화면 없음(%s)" % s
    await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
    await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    await pin(pg, "150309")
    for _ in range(40):
        try: s = await ui(pg)
        except Exception: s = "reload"
        if s == "mine":
            if stop_at_mine: return "mine"
            await pg.click("#acctUI [data-mine=mine]")
        elif s == "wel":
            await pg.wait_for_timeout(400); await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500); return "wel"
        elif s == "wait": return "wait"
        elif s == "" :
            try:
                if await pg.evaluate("()=>Acct.on() && !!JSON.parse(localStorage.getItem('hyeng_acct_sync')||'null')"): await settle(pg, 800); return "load"
            except Exception: pass
        await pg.wait_for_timeout(400)
    return "?" + s

async def tick60(*pgs):
    """60초 저장 시계 (acct.js loop: setInterval 60000 → Acct.save()) — 기기들에서 같이"""
    await asyncio.gather(*[p.clock.fast_forward(60000) for p in pgs])

async def reopen(pg):
    """아이가 앱을 닫았다가 다시 켬 → 켤 때 Acct.check() (서버 기록을 받으면 한 번 더 새로 켜짐)"""
    await pg.reload(); await settle(pg, 1500)
    await pg.wait_for_timeout(2500); await settle(pg, 1500)
    return await safe(pg, ST)

async def main():
    bad = []; info = []; errs = []
    def say(m): print("   " + m, flush=True)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}]})
        assert r.get("ok"), "계정 만들기 실패 " + str(r)[:200]
        assert gs({"type": "acctOpen", "tk": "TK", "days": 3}).get("ok"), "승인 없이 3일 실패"   # 새 기기 승인은 이 버그와 상관없음
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # ── 준비: P(💎100)가 먼저 로그인 → rev 1 · Q(빈 기기)가 로그인 → 받아 옴 ──
            cP, P = await device(br, errs, "P", seed_js(100, "mk100"))
            s = await login(P, "P"); a = acc(); say("P 로그인: %s · 서버 %s" % (s, show(a)))
            if a["rev"] != 1 or a["g"] != 100: bad.append("시험 준비 실패 — P 첫 저장 (%s)" % show(a)); raise SystemExit
            cQ, Q = await device(br, errs, "Q")
            s = await login(Q, "Q"); await Q.wait_for_timeout(800); q = await safe(Q, ST); p0 = await safe(P, ST)
            say("Q 로그인: %s · Q 💎%s rev %s · P 💎%s rev %s 그대로 맞음 %s" % (s, q["g"], q["rev"], p0["g"], p0["rev"], p0["same"]))
            if not (q["on"] and q["rev"] == 1 and q["g"] == 100): bad.append("시험 준비 실패 — Q 가 서버 기록을 못 받음 (%s)" % {k: q[k] for k in ("on", "g", "rev")}); raise SystemExit

            # ── ① 두 기기가 거의 같이 저장 ──
            await P.evaluate(seed_js(7, "mkP7")); await Q.evaluate(seed_js(30, "mkQ30"))   # 각자 한 판 (💎 넣기)
            NET["lag"] = 0.8; NET["log"].clear()
            await tick60(P, Q); await asyncio.sleep(4.0)
            NET["lag"] = 0.0
            a1 = acc(); p1 = await safe(P, ST); q1 = await safe(Q, ST)
            say("① 같이 저장 뒤: 서버 %s · P rev %s(맞음 %s) · Q rev %s(맞음 %s) · 요청 %s" % (show(a1), p1["rev"], p1["same"], q1["rev"], q1["same"], NET["log"][:8]))
            for nm, d, mk in (("P", p1, "mkP7"), ("Q", q1, "mkQ30")):
                if d["rev"] == a1["rev"] and d["same"] and not where(mk, a1):
                    bad.append("①(가) 두 기기가 같이 저장(둘 다 rev 1 을 읽고 rev 2 로 씀) → P rev %s · Q rev %s 둘 다 서버와 「맞춤」인데 서버 main 에는 %s 의 💎(%s)가 없고 park 도 %d개 — "
                               "rev 검사가 겹친 저장을 못 알아챔 (서버 %s)" % (p1["rev"], q1["rev"], nm, mk, len(a1["park"]), show(a1)))
            await Q.evaluate(seed_js(1, "mkQ1")); await tick60(Q); a2 = await wait_srv((a1["rev"] or 0) + 1, 24)
            say("① Q 만 한 번 더 저장: 서버 %s" % show(a2))
            await P.screenshot(path=OUT + "audit_c_rev_race_P_before.png")
            p3 = await reopen(P); a3 = acc()
            say("① P 앱 다시 켬: P 💎%s rev %s · 서버 %s" % (p3["g"], p3["rev"], show(a3)))
            wP = where("mkP7", a3, p3["w"])
            if not wP:
                bad.append("①(나) 두 기기가 같이 저장(둘 다 rev 1 → rev 2) → 둘 다 「맞춤」(P rev %s · Q rev %s · park %d개) → Q 만 한 번 더 저장 → P 를 다시 켜면 "
                           "P 에서 받은 💎+7(mkP7)이 서버 main·park·P 기기 어디에도 없음 (P 💎%s · 서버 %s)" % (p1["rev"], q1["rev"], len(a1["park"]), p3["g"], show(a3)))
            else: info.append("①(나) P 를 다시 켜면 P 의 +7 은 %s 로 감 (영영 사라지지는 않음 — 켤 때 hyeng_alive_game 이 바뀌어 changed=true)" % wP)
            await cP.close()

            # ── ② 새 기기 R 이 「이 기기 기록 맞아요?」를 보는 동안 Q 가 저장 ──
            cR, R = await device(br, errs, "R", seed_js(50, "mkR50"))
            s = await login(R, "R", stop_at_mine=True); b0 = acc()
            cmp = await R.evaluate("()=>((document.getElementById('acCmp')||{}).innerText||'').replace(/\\s+/g,' ')")
            say("② R 로그인 → %s (%s) · 서버 %s" % (s, cmp, show(b0)))
            if s != "mine": bad.append("② 시험 준비 실패 — R 에 「이 기기 기록 맞아요?」가 안 뜸 (%s)" % s); raise SystemExit
            q4 = await safe(Q, ST)
            await Q.evaluate(seed_js(20, "mkQ20")); await tick60(Q); b1 = await wait_srv((b0["rev"] or 0) + 1, 24)
            say("② R 이 보는 동안 Q 저장 (Q 는 rev %s 에 맞춰 있었음): 서버 %s" % (q4["rev"], show(b1)))
            if (b1["rev"] or 0) <= (b0["rev"] or 0): bad.append("② 시험 준비 실패 — Q 가 저장을 안 함 (%s)" % show(b1)); raise SystemExit
            await R.screenshot(path=OUT + "audit_c_rev_race_R_mine.png")
            await R.click("#acctUI [data-mine=mine]")   # 「✅ 네, 제 기록이에요」
            s = await wait_ui(R, ("wel", ""), 30)
            if s == "wel": await R.wait_for_timeout(400); await R.click('#acctUI [data-s=wel] [data-go=done]'); await R.wait_for_timeout(500)
            b2 = acc(); q5 = await safe(Q, ST)
            say("② R ✅ 뒤: 서버 %s · Q rev %s(서버와 같아 「맞춤」으로 앎: %s) · mkQ20 있는 곳 %s" % (show(b2), q5["rev"], q5["rev"] == b2["rev"], where("mkQ20", b2)))
            if q5["rev"] == b2["rev"] and q5["same"] and not where("mkQ20", b2):
                bad.append("②(가) R 이 「이 기기 기록 맞아요?」를 보는 사이 Q 가 rev %s 로 저장 → R 의 ✅ 가 처음 읽은 rev %s +1 로 그 위에 씀(park 에는 그 전 💎%s 만) → "
                           "Q 는 rev %s 「맞춤」인데 Q 의 💎+20(mkQ20)이 서버 main 에도 park 에도 없음 (서버 %s)" % (b1["rev"], b0["rev"], b0["g"], q5["rev"], show(b2)))
            r6 = await safe(R, ST)
            await R.evaluate(seed_js(1, "mkR1")); await tick60(R); b3 = await wait_srv((b2["rev"] or 0) + 1, 24)
            say("② R 한 판 더 저장: 서버 %s" % show(b3))
            q7 = await reopen(Q); b4 = acc()
            say("② Q 앱 다시 켬: Q 💎%s rev %s · 서버 %s" % (q7["g"], q7["rev"], show(b4)))
            wQ = where("mkQ20", b4, q7["w"])
            if not wQ:
                bad.append("②(나) R 이 「이 기기 기록 맞아요?」를 보는 사이 Q 가 rev %s 로 저장 → R 의 ✅ 가 처음 읽은 rev %s +1 로 덮음(park 에는 그 전 💎%s 만) → "
                           "Q 는 「맞춤」 → R 저장 → Q 를 다시 켜면 Q 에서 받은 💎+20(mkQ20)이 서버 main·park·Q 기기 어디에도 없음 (Q 💎%s · 서버 %s)"
                           % (b1["rev"], b0["rev"], b0["g"], q7["g"], show(b4)))
            else: info.append("②(나) Q 를 다시 켜면 Q 의 +20 은 %s 로 감 (영영 사라지지는 않음 — 같은 까닭)" % wQ)
            await R.screenshot(path=OUT + "audit_c_rev_race_R_after.png")
            await cR.close(); await cQ.close()
            await br.close(); br = None
    except SystemExit:
        pass
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    for x in info: print("   " + x)
    print("errs", real_errs(errs)[:5])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 두 기기가 같이 저장해도 · 새 기기 「이 기기 기록 맞아요?」 동안 다른 기기가 저장해도 「맞춤」인 기기 기록은 서버 main 에 · 진 쪽은 park 에 남음")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
