"""(audit 1차 · v742) 🔐 없는 아이디 60번 → 학원 전체 아이 로그인이 10분 막힘 (맞는 아이디·생일도)
   무엇을 보나:
     진짜 Code.gs(가짜 시트) + 가짜 Firebase = tools/tests/fake_acct_srv.js 를 띄우고, 아이 화면에서 진짜로 눌러 로그인한다.
     ① (비교) 기기 B 에서 토토가 아이디·생일을 맞게 누름 → 서버가 받음(「선생님이 확인하고 있어요」)
     ② 누가 공개된 시트 주소로 없는 아이디 로그인을 59번 보냄 (다른 기기 코드들 — 준비라서 evaluate)
     ③ 공용 패드(기기 A)에서 별사탕이 아이디를 한 글자 틀리게 누름(byull) → 「아이디가 없어요」 (= 60번째)
     ④ 같은 아이가 ⌫ 로 고쳐서 맞는 아이디(byul) + 맞는 생일을 누름
     ⑤ 기기 B 의 토토도 다시 맞게 누름
   버그가 있으면: ④·⑤ 맞는 아이디·생일인데 서버가 {ok:false, err:'wait'} → 화면에 「잠깐 쉬었다가 다시 해요」
     → 「BAD …」 찍고 exit 1.  (server/Code.gs acBad_/acBadWait_ 가 학원 전체 한 칸 ac_bad 를 세고, acctLogin 맨 앞에서 막음)
   고쳐지면(기기별·아이디별로 세거나 맞는 비밀번호는 통과): ④·⑤ 서버가 받음 → 「OK …」 exit 0"""
import asyncio, sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, ui, typeId, pin, PORT, ROSTER, FBH
from playwright.async_api import async_playwright

LOG = []   # 서버로 간 아이 로그인 (id, dev 앞 4글자, 답)
async def wire2(pg, tag):
    """acct723.wire 와 같음 + acctLogin 요청·답을 적어 둠"""
    async def gs(r):
        body_in = r.request.post_data or "{}"
        st, body = http("POST", "/gs", body_in)
        try:
            q = json.loads(body_in)
            if q.get("type") == "acctLogin":
                a = json.loads(body); LOG.append({"tag": tag, "id": q.get("id"), "dev": str(q.get("dev", ""))[:4], "ok": a.get("ok"), "err": a.get("err"), "wait": a.get("wait")})
        except Exception: pass
        await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gs)
    await pg.route(FBH + "/**", fbr)

async def device(br, errs, tag):
    ctx = await br.new_context(viewport={"width": 390, "height": 844}, has_touch=True); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " " + m.text) if m.type == "error" else None)
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire2(pg, tag)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    await pg.reload(); await pg.wait_for_timeout(2200)
    return ctx, pg

async def msg(pg): return await pg.evaluate("()=>(document.getElementById('acMsg')||{}).innerText||''")

async def to_id(pg):
    """지금 화면에서 「아이디」 화면으로 (빈 칸) — 진짜 누르기"""
    s = await ui(pg)
    if s == "wait": await pg.click('#acctUI [data-s=wait] [data-go=back]'); await pg.wait_for_timeout(400); s = await ui(pg)
    if s == "home": await pg.click('#acctUI [data-s=home] .acGold')
    elif s == "who": await pg.click('#acctUI [data-s=who] [data-go=id]')
    await pg.wait_for_timeout(400)
    return await ui(pg)

async def after_pin(pg):
    """6자리를 누른 뒤 서버 답이 화면에 나올 때까지"""
    for _ in range(30):
        s = await ui(pg); m = await msg(pg)
        if s in ("wait", "mine", "wel") or (s == "pw" and m and "확인하는 중" not in m and "6자리를 눌러요" not in m): return s, m
        await pg.wait_for_timeout(250)
    return await ui(pg), await msg(pg)

async def login(pg, idv, pw):
    s = await to_id(pg)
    if s != "id": return "noid-screen:" + s, ""
    await typeId(pg, idv); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    if await ui(pg) != "pw": return "nopw:" + await ui(pg), ""
    await pin(pg, pw)
    return await after_pin(pg)

def last(tag, idv):
    L = [x for x in LOG if x["tag"] == tag and x["id"] == idv]
    return L[-1] if L else {}

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # 기기 A = 학원 공용 패드 · 선생님이 계정 2개 만들어 둔 상태 (준비 — 선생님 열쇠는 가짜 서버의 시험 값)
            actx, A = await device(br, errs, "A")
            r = await A.evaluate("""()=>Acct.call({type:'acctMake', tk:'TK', list:[{rid:'r1', n:'토토', t:'t1', id:'toto', bd:'150309'}, {rid:'r2', n:'별사탕', t:'t1', id:'byul', bd:'150410'}]})""")
            print("준비: 계정 만들기", {k: r.get(k) for k in ("ok", "made", "err")}, flush=True)
            if not (r.get("ok") and "toto" in json.dumps(http("GET", "/db")[1])):
                print("BAD 준비 실패 — 계정이 안 만들어짐 (시험 문제)"); sys.exit(2)
            bctx, B = await device(br, errs, "B")
            if await ui(B) != "home" or await ui(A) != "home":
                print("BAD 준비 실패 — 로그인 첫 화면이 안 뜸 A=%s B=%s" % (await ui(A), await ui(B))); sys.exit(2)
            # ① 비교: 막히기 전 — 기기 B 토토 맞게 → 서버가 받음
            s, m = await login(B, "toto", "150309")
            print("① 막히기 전 기기 B 토토:", s, m.replace("\n", " ")[:40], last("B", "toto"), flush=True)
            if s != "wait":
                print("BAD 준비 실패 — 막히기 전에도 토토 로그인이 안 됨 (%s) — 시험 문제" % s); sys.exit(2)
            # ② 누가 공개된 주소로 없는 아이디 59번 (기기 코드를 바꿔 가며)
            res = await A.evaluate("""async ()=>{ const out=[]; for(let i=0;i<59;i++){ const r=await Acct.call({type:'acctLogin', id:'nobody', pw:'111111', dev:'xx'+String(1000+i)+'yyyy', n:'x'}); out.push(r && r.err); } return out; }""")
            print("② 없는 아이디 59번 → 서버 답:", {e: res.count(e) for e in set(res)}, flush=True)
            # ③ 공용 패드 A: 별사탕이 아이디 한 글자 틀림 (byull) — 진짜 누르기
            s, m = await login(A, "byull", "150410")
            print("③ 기기 A 오타 byull:", s, m.replace("\n", " ")[:40], last("A", "byull"), flush=True)
            await A.wait_for_timeout(1600)   # 「아이디가 없어요」 → 아이디 화면으로 돌아감
            # ④ 같은 아이가 ⌫ 로 고쳐서 맞는 아이디 + 맞는 생일
            if await ui(A) == "id":
                await A.click('#acKb button[data-l="del"]'); await A.wait_for_timeout(80)
                typed = await A.evaluate("()=>[...document.querySelectorAll('#acIdT .acGt')].map(s=>s.textContent).join('')")
                await A.click("#acIdNext"); await A.wait_for_timeout(400)
                await pin(A, "150410"); sA, mA = await after_pin(A)
            else:
                typed = "?"; sA, mA = await login(A, "byul", "150410")
            rA = last("A", "byul")
            print("④ 기기 A 고친 아이디 %s + 맞는 생일:" % typed, sA, mA.replace("\n", " ")[:40], rA, flush=True)
            await A.screenshot(path=OUT + "audit_c_login_global_wait_A.png")
            # ⑤ 기기 B 토토 다시 맞게
            sB, mB = await login(B, "toto", "150309"); rB = last("B", "toto")
            print("⑤ 기기 B 토토 다시 맞게:", sB, mB.replace("\n", " ")[:40], rB, flush=True)
            await B.screenshot(path=OUT + "audit_c_login_global_wait_B.png")
            okA = bool(rA.get("ok")) and sA in ("wait", "mine", "wel")
            okB = bool(rB.get("ok")) and sB in ("wait", "mine", "wel")
            ok(okA, "④ 공용 패드: 오타 하나 뒤 맞는 아이디 byul + 맞는 생일 → 서버가 받아야 함 (지금 답 %s · 화면 %s 「%s」)" % (rA.get("err") or "ok", sA, mA.replace("\n", " ")[:30]))
            ok(okB, "⑤ 다른 기기 B: 맞는 아이디 toto + 맞는 생일 → 서버가 받아야 함 (지금 답 %s · 화면 %s 「%s」)" % (rB.get("err") or "ok", sB, mB.replace("\n", " ")[:30]))
            await actx.close(); await bctx.close(); await br.close(); br = None
    finally:
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    re_ = real_errs(errs)
    print("errs", re_[:5])
    if bad:
        print("BAD 없는 아이디 60번(59번 + 공용 패드 오타 1번) 뒤 맞는 아이디·생일 로그인도 「wait」 — 기기 A(같은 기기)·기기 B(다른 기기) 모두 「잠깐 쉬었다가 다시 해요」 (Code.gs acBad_ 학원 전체 한 칸)" if len(bad) == 2
              else "BAD " + " / ".join(bad))
        sys.exit(1)
    print("OK 없는 아이디 60번 뒤에도 맞는 아이디·생일 로그인은 들어감 (같은 기기 · 다른 기기)")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
