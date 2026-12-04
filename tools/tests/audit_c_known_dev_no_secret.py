"""(audit 1차 · v742) 🔐 「아는 기기」 로그인이 기기 비밀(ds)을 안 보고 기기 코드(dk)만 봄
   무엇을 보나:
     - acctLogin 은 dk 가 devs 에 있으면 ds 확인 없이 통과(Code.gs:1211 a.devs.some(dk) || acTrusted_).
     - dk 는 계정 전 ☁️ 백업(Cloud.save → /hy/acct/<명단 id>)에 적히고 /hy 는 누구나 읽기(firebase-rules).
     - 그래서 남의 기기 코드만 알면(아이디·생일도 쉬움) 다른 기기에서 승인 없이 들어감.
   버그가 있으면 찍히는 것:
     「BAD B 가 승인 없이 로그인 …」 — 처음 쓰는 기기 B 가 승인 기다림(wait) 없이 바로 토토 계정으로 들어감.
       (덤) acDevAdd_ 가 진짜 주인 기기 A 의 비밀을 새로 덮어 A 는 renew 때 'gone' 으로 쫓겨남.
   고쳐지면: B = 「선생님이 확인하고 있어요」(wait) → 「OK …」
   진짜 Code.gs + 가짜 시트 + 가짜 Firebase(tools/tests/fake_acct_srv.js) · 바깥 요청 없음."""
import asyncio, sys, os, subprocess, json, urllib.request, socket
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
FBH = "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"
ROSTER = {"k": {"r1": {"n": "토토", "t": "t1"}, "r2": {"n": "별사탕", "t": "t1"}}, "t": {"t1": {"n": "돌고래반", "e": "🐬"}}}
BD = "150309"   # 지어낸 생일

def free_port():
    base = 9300 + (os.getpid() % 400)
    for p in range(base, base + 250):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port()

def http(method, path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), data=(body.encode() if isinstance(body, str) else body), method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as r: return r.status, r.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()
def gs(o): return json.loads(http("POST", "/gs", json.dumps(dict({"key": "HYENG"}, **o)))[1])
def T(type_, **o): return gs(dict({"type": type_, "tk": "TK"}, **o))
def db(): return json.loads(http("GET", "/db")[1])["db"]

async def wire(pg):
    async def g(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def f(r):
        p = r.request.url[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", g)
    await pg.route(FBH + "/**", f)

async def ui(pg):
    try: return await pg.evaluate("()=>{ const u=document.getElementById('acctUI'); if(!u || !u.classList.contains('on')) return ''; const s=u.querySelector('.acS.on'); return s ? s.dataset.s : '?'; }")
    except Exception: return "~"
async def typeId(pg, s):
    for c in s: await pg.click('#acKb button[data-l="%s"]' % c); await pg.wait_for_timeout(40)
async def pin(pg, s):
    for c in s: await pg.click('#acKeys button[data-k="%s"]' % c); await pg.wait_for_timeout(60)
    # (v748) 영어+숫자 자판 — 글자 수가 정해져 있지 않아 6글자가 넘으면 「들어가기 ▶」를 누름
    if await pg.evaluate("()=>{ const g=document.querySelector('#acKeys [data-k=go]'); return !!(g && !g.disabled); }"): await pg.click('#acKeys button[data-k="go"]')
async def safe(pg, expr, dflt=None):
    try: return await pg.evaluate(expr)
    except Exception: return dflt

async def device(br, errs, tag, seed=None):
    ctx = await br.new_context(viewport={"width": 390, "height": 844}); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    if seed: await pg.evaluate(seed)
    await pg.reload(); await settle(pg, 1500)
    return ctx, pg

async def login_click(pg, who):
    """화면으로만: 🔑 로그인 → 아이디 자판 → 다음 → 비밀번호 6자리"""
    await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(300)
    await typeId(pg, who); await pg.click("#acIdNext"); await pg.wait_for_timeout(300)
    await pin(pg, BD)

async def main():
    errs = []; bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(HERE, "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    if "READY" not in node.stdout.readline():
        print("시험 준비 실패: 가짜 서버가 안 뜸"); node.kill(); sys.exit(2)
    try:
        # firebase-rules: /hy 누구나 읽기 (기기 코드가 공개되는 곳)
        rules = json.load(open(os.path.join(HERE, "..", "..", "server", "firebase-rules.json"), encoding="utf-8"))
        print("(준비) firebase-rules /hy .read =", rules["rules"]["hy"].get(".read"), flush=True)
        # 선생님: 계정 2개 만들고 켜기 (gs = 선생님 쪽 · 바깥 요청 없음)
        mk = T("acctMake", list=[{"rid": "r1", "n": "토토", "t": "돌고래반", "id": "toto", "bd": BD},
                                 {"rid": "r2", "n": "별사탕", "t": "돌고래반", "id": "byul", "bd": "150410"}])
        uid = next((x["uid"] for x in mk.get("res", []) if x.get("id") == "toto"), "")
        if not uid: print("시험 실수: 토토 계정 uid 없음", mk); sys.exit(2)
        T("acctOn", on=1)

        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            try:
                # ── 기기 A: 계정 전부터 명단 토토(r1)에 묶여 쓰던 기기 → ☁️ 백업이 기기 코드를 /hy/acct/r1 에 적음 ──
                # (닉네임은 안 줌 → 태그 줄이 안 생겨 acTrusted_ 로 새지 않게 · acctLogin 의 devs 경로만 보려고)
                actx, ap = await device(br, errs, "A",
                    "()=>{ localStorage.setItem('hyeng_me', JSON.stringify({id:'r1', at:Date.now()})); }")
                await ap.evaluate("()=>Cloud.save(true)"); await ap.wait_for_timeout(500)
                # 기기 코드가 공개된 /hy/acct 에 적혔는지 — 규칙상 누구나 읽을 수 있는 자리
                dk = await safe(ap, "()=>FB.get('/hy/acct/'+Gift.sid('r1')).then(v=>(v&&v.dev)||'')", "")
                a_dk = await safe(ap, "()=>localStorage.getItem('hyeng_dev')")
                ok(bool(dk) and dk == a_dk, "① 계정 전 ☁️ 백업이 /hy/acct/r1 에 기기 코드를 적음 (누구나 읽는 /hy · 길이 %d)" % len(dk or ""))

                # A 가 화면으로 계정 로그인 → 처음 기기라 승인 대기 줄이 서버에 생김 → 선생님 승인 → 로그인됨
                await login_click(ap, "toto")
                pid = ""
                for _ in range(24):
                    pend = [pp for r in T("acctList")["list"] if r["uid"] == uid for pp in r.get("pend", [])]
                    if pend: pid = pend[0]["pid"]; break
                    await ap.wait_for_timeout(300)
                ok(bool(pid), "② A: 처음 쓰는 기기 → 서버에 승인 대기 줄이 생김 (화면: %s)" % (await ui(ap)))
                T("acctApprove", uid=uid, pid=pid, yes=True)
                for _ in range(24):
                    if await safe(ap, "()=>!!(window.Acct && Acct.on())"): break
                    await ap.wait_for_timeout(500)
                # A 가 첫 화면 「이 기기 기록 맞아요?」가 뜨면 네 (A 로컬은 비어 있어 바로 넘어갈 수 있음)
                if await ui(ap) == "mine":
                    await ap.click("#acctUI [data-mine=mine]"); await ap.wait_for_timeout(1500)
                await ap.evaluate("()=>{ try{ Wallet.adjust(600, '시험'); Acct.save(true); }catch(e){} }"); await ap.wait_for_timeout(800)
                a_on = await safe(ap, "()=>!!Acct.on()")
                ok(a_on, "② A: 승인되어 로그인됨 (이 기기는 devs 에 들어감)")
                # 서버 devs(시트)에 A 기기 코드가 들어갔는지 확인
                srv_devs = [x.get("dk") for r in T("acctList")["list"] if r["uid"] == uid for x in r.get("devs", [])]
                ok(dk in srv_devs, "② 서버 devs 에 A 기기 코드가 들어감 %s" % srv_devs)

                # ── 기기 B: A 기기 코드만 심고(기기 비밀 없음) 화면으로 같은 아이디·생일 로그인 ──
                bctx, bp = await device(br, errs, "B")
                await bp.evaluate("(d)=>{ localStorage.setItem('hyeng_dev', d); }", dk)
                await bp.reload(); await settle(bp, 1500)
                b_dk = await safe(bp, "()=>localStorage.getItem('hyeng_dev')")
                ok(b_dk == dk, "③ 기기 B 에 A 기기 코드만 심음 (기기 비밀값 ds 는 없음)")
                await login_click(bp, "toto")
                # 판정: 처음 쓰는 기기 B 는 승인 기다림(wait)이어야 함. 승인 없이 들어가면 버그.
                res = ""
                for _ in range(26):
                    u = await ui(bp)
                    on = await safe(bp, "()=>!!(window.Acct && Acct.on())", False)
                    if on:
                        res = "won"; break
                    if u == "wait":
                        res = "wait"
                    await bp.wait_for_timeout(500)
                if res == "won":
                    # B 가 토토 계정 기록(/kacct)을 실제로 읽을 수 있나 — 승인 통과가 진짜 출입증이라는 증거
                    acc = await safe(bp, "()=>Acct.on() ? Acct.fb('/kacct/'+Acct.get().uid+'/main/rev','GET').then(r=>r.ok?('rev='+(r.v|0)):('err='+r.err)) : 'off'", "?")
                    ok(False, "B 가 승인 없이 토토 계정으로 로그인(아는 기기) — 기기 코드(ds 없음)만 보고 통과 · B 가 계정 기록 읽음(%s)" % acc)
                else:
                    ok(res == "wait", "B 는 승인 기다림(wait) — 아는 기기도 기기 비밀을 봄 (res=%s)" % (res or await ui(bp)))

                # 덤: B 가 이겼으면 A 는 다음 renew 때 쫓겨나는지 (확인용)
                if res == "won":
                    kicked = await safe(ap, """()=>{ try{ const a=JSON.parse(localStorage.getItem('hyeng_acct')); a.exp=0; localStorage.setItem('hyeng_acct', JSON.stringify(a)); }catch(e){}
                        return Acct.tok().then(()=>!Acct.on()); }""", None)
                    print("   (덤) B 가 이긴 뒤 A renew → 쫓겨남 =", kicked, flush=True)
            finally:
                await br.close()
    finally:
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    re_ = real_errs(errs)
    if re_: print("errs", re_[:3], flush=True)
    print("ALL OK" if not bad else "FAIL %d" % len(bad), flush=True)
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())
