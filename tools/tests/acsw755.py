"""(v755) 🔁 계정 바꾸기 — 💎 보석 · 🪙 마을 코인 · 🐷 저금이 그 아이 계정을 따라가는지 (진짜 Code.gs + 가짜 시트 + 규칙 흉내 가짜 Firebase · 진짜 서버 안 감)
   사용자(12-21): 「계정 바꿀 때 보석이랑 코인 정보들이 옮겨지는 거 확인했어?」
   한 패드(820×1180 · 터치)를 두 아이(지어낸 별명 토토 · 별사탕)가 번갈아 쓰고, 휴대폰으로도 들어감.
   ① 패드: 토토 처음 로그인(진짜 화면) → 이 기기 기록 💎100 · 🪙500 · 🐷 저금 200 이 계정에 올라감
   ② 토토가 💎 +30 · 🪙 650 이 됨 → 「로그아웃 2초 꾹」(진짜 단추) → 서버 = 💎130 · 🪙650 · 🐷200 · 패드엔 토토 💎·🪙 안 남음
   ③ 같은 패드에서 별사탕 로그인 → 토토 💎·🪙 이 안 보임(새 계정) → 💎 +7 · 🪙 40 → 로그아웃 → 서버 별사탕 = 💎7 · 🪙40
   ④ 같은 패드에서 토토 다시 로그인 → 💎130 · 🪙650 · 🐷200 그대로 → 🏡 My Town 으로 들어가면 HUD 🪙 650
   ⑤ 휴대폰: 토토 로그인 → 💎130 · 🪙650 · 🐷200 → 로그아웃 → 별사탕 로그인 → 💎7 · 🪙40
   ⑥ 선생님 맡김(📦 park) 안 생김 · 페이지 오류 없음"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, time, subprocess
import acct723 as A
from acct727 import login
import audit_c_town_no_acct_save as T
from playwright.async_api import async_playwright

def setup_fail(m):
    print("SETUP " + m, flush=True); raise SystemExit(2)

SEED = dict(T.SEED); SEED["hyeng_proto_bank"] = json.dumps({"sv": 200, "st": 0, "svm": 0, "lk": [], "gm": []})
LS = """()=>{ const g=k=>{ try{ return JSON.parse(localStorage.getItem(k)); }catch(e){ return localStorage.getItem(k); } };
  const w=g('hyeng_wallet_v1')||{}, b=g('hyeng_proto_bank')||{}; return {on:(window.Acct && Acct.on()) ? (Acct.get()||{}).id||1 : 0, gems:w.gems==null?null:w.gems, earned:w.earned==null?null:w.earned, coin:g('hyeng_proto_coin'), sv:b.sv==null?null:b.sv}; }"""

def acct_rec(uid):
    D = A.db()["db"].get("kacct", {}) or {}
    return D.get(uid) or {}
def srv(uid):
    m = (acct_rec(uid).get("main") or {})
    d = T.data_of(m); j = lambda k, dv: json.loads(d.get(k) or dv)
    w = j("hyeng_wallet_v1", "{}") or {}; b = j("hyeng_proto_bank", "{}") or {}
    return {"rev": m.get("rev"), "gems": w.get("gems"), "earned": w.get("earned"), "coin": j("hyeng_proto_coin", "null"), "sv": b.get("sv")}
async def logout(pg, tag):
    for _ in range(6):
        await T.tap(pg, "#acChip", tag + " 칩"); await pg.wait_for_timeout(900)
        if await pg.evaluate("()=>!!document.querySelector('#acPop [data-pop=out]')"): break
        await pg.wait_for_timeout(1000)
    else: setup_fail(tag + ": 칩 → 내 계정 창(로그아웃 단추)이 안 열림")
    ob = await pg.locator("#acPop [data-pop=out]").bounding_box()
    await pg.mouse.move(ob["x"] + ob["width"] / 2, ob["y"] + ob["height"] / 2); await pg.mouse.down(); await pg.wait_for_timeout(2400); await pg.mouse.up()
    for _ in range(40):
        await pg.wait_for_timeout(400)
        try:
            if not await pg.evaluate("()=>Acct.on()"): break
        except Exception: pass
    await pg.wait_for_load_state("load"); await settle(pg, 1200)

async def login_wait(pg, idv, pw, want_gems, tag):
    await login(pg, idv, pw); await settle(pg, 1000)
    await T.wait_js(pg, "()=>Acct.on() && ((JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}').gems|0)===%d)" % want_gems, 25000)
    try: await pg.wait_for_load_state("load")
    except Exception: pass
    await settle(pg, 900)
    return await pg.evaluate(LS)

async def save_now(pg, uid, rev0):
    for _ in range(5):
        await pg.evaluate(T.HIDE); await pg.wait_for_timeout(1500); await pg.evaluate(T.SHOW); await pg.wait_for_timeout(300)
        if (srv(uid)["rev"] or 0) > (rev0 or 0): return True
    return False

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(HERE, "fake_acct_srv.js"), str(A.PORT)], stdout=subprocess.PIPE, text=True)
    try:
        if "READY" not in (node.stdout.readline() or ""): setup_fail("가짜 계정 서버가 안 뜸")
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})
            tctx = await T.new_dev(br, (1100, 900)); tp = await T.open_page(tctx, errs, "T", [])
            r = await tp.evaluate("()=>Online.submit({type:'acctMake', tk:'TK', list:[{rid:'r1', n:'토토', t:'t1', id:'toto', bd:'150309'}, {rid:'r2', n:'별사탕', t:'t1', id:'byul', bd:'160412'}]})")
            if not (r and r.get("made") == 2): setup_fail("계정을 못 만듦 " + str(r))
            r = await tp.evaluate("()=>Online.submit({type:'acctOpen', tk:'TK', days:3})")
            if not (r and r.get("ok")): setup_fail("승인 없이 열기 실패 " + str(r))
            await tctx.close()

            # ① 패드 D — 토토 처음 로그인
            ctxD = await T.new_dev(br, (820, 1180)); pd = await T.open_page(ctxD, errs, "D", [])
            await pd.evaluate("""(o)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', o.R), FB.set('/hy/acon', {on:1})])).then(()=>{ Object.keys(o.S).forEach(k=>localStorage.setItem(k, o.S[k])); })""", {"R": A.ROSTER, "S": SEED})
            await pd.reload(); await settle(pd, 2000)
            s = await login_wait(pd, "toto", "150309", 100, "D 토토")
            K = A.db()["db"].get("kacct", {}) or {}; uT = next(iter(K), None)
            if not uT: setup_fail("토토 계정 기록이 서버에 없음")
            v = srv(uT); print(f"① 패드 토토 로그인: 기기 {s} · 서버 {v}", flush=True)
            ok(s["gems"] == 100 and s["coin"] == 500 and s["sv"] == 200 and v["gems"] == 100 and v["coin"] == 500 and v["sv"] == 200, "① 토토 처음 로그인 → 계정에 💎100 · 🪙500 · 🐷200 (기기 %s · 서버 %s)" % (s, v))

            # ② 토토 💎+30 · 🪙650 → 로그아웃
            rv = v["rev"]
            await pd.evaluate("()=>{ Wallet.adjust(30, '시험'); localStorage.setItem('hyeng_proto_coin', '650'); }")
            await save_now(pd, uT, rv)
            await logout(pd, "D 토토")
            v = srv(uT); s = await pd.evaluate(LS)
            print(f"② 토토 로그아웃: 서버 {v} · 패드에 남은 것 {s}", flush=True)
            ok(v["gems"] == 130 and v["coin"] == 650 and v["sv"] == 200, "② 로그아웃 → 서버 토토 💎130 · 🪙650 · 🐷200 (%s)" % v)
            ok(not s["on"] and s["gems"] in (None, 0) and s["coin"] in (None, 0) and s["sv"] in (None, 0), "② 패드에 토토 💎·🪙·저금이 안 남음 (%s)" % s)

            # ③ 같은 패드 — 별사탕
            s = await login_wait(pd, "byul", "160412", 0, "D 별사탕")
            K = A.db()["db"].get("kacct", {}) or {}; uB = next((k for k in K if k != uT), None)
            print(f"③ 패드 별사탕 로그인: 기기 {s} · 서버 {srv(uB) if uB else None}", flush=True)
            ok(s["on"] and (s["gems"] or 0) == 0 and s["coin"] != 650 and s["sv"] != 200, "③ 별사탕 화면에 토토 💎130 · 🪙650 · 🐷200 이 안 보임 (%s)" % s)
            if uB:
                rv = srv(uB)["rev"]
            else: rv = 0
            await pd.evaluate("()=>{ Wallet.adjust(7, '시험'); localStorage.setItem('hyeng_proto_coin', '40'); }")
            K = A.db()["db"].get("kacct", {}) or {}; uB = next((k for k in K if k != uT), None)
            if uB: await save_now(pd, uB, rv)
            await logout(pd, "D 별사탕")
            K = A.db()["db"].get("kacct", {}) or {}; uB = next((k for k in K if k != uT), None)
            vB = srv(uB) if uB else {}; vT = srv(uT)
            print(f"   별사탕 로그아웃: 서버 별사탕 {vB} · 토토 {vT}", flush=True)
            ok(vB.get("gems") == 7 and vB.get("coin") == 40, "③ 서버 별사탕 = 💎7 · 🪙40 (%s)" % vB)
            ok(vT["gems"] == 130 and vT["coin"] == 650 and vT["sv"] == 200, "③ 그동안 토토 서버 기록은 그대로 (%s)" % vT)

            # ④ 같은 패드 — 토토 다시 → My Town
            s = await login_wait(pd, "toto", "150309", 130, "D 토토 다시")
            print(f"④ 패드 토토 다시 로그인: {s}", flush=True)
            ok(s["gems"] == 130 and s["earned"] is not None and s["coin"] == 650 and s["sv"] == 200, "④ 토토 다시 → 💎130 · 🪙650 · 🐷200 그대로 (%s)" % s)
            await pd.evaluate("()=>{ try{ localStorage.setItem('hyeng_town_ok', String(Study.today())); }catch(e){} }")
            await T.tap(pd, "#btnGo", "게임 시작"); await pd.wait_for_timeout(700)
            await T.tap(pd, "#selRule [data-v=town]", "🏡 My Town 카드")
            try: await pd.wait_for_url("**/proto/house.html*", timeout=60000)
            except Exception: setup_fail("My Town 으로 안 넘어감 " + pd.url)
            if not await T.wait_js(pd, T.HOUSE_UP, 60000): setup_fail("My Town 이 끝까지 안 뜸 " + str(real_errs(errs)[:3]))
            await pd.wait_for_timeout(1500)
            hud = await pd.evaluate("()=>{ const c=document.querySelector('#hCoin b'); return {coin:c ? c.textContent.replace(/[^0-9]/g,'') : null, ls:+JSON.parse(localStorage.getItem('hyeng_proto_coin')||'0'), gems:(JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}')).gems}; }")
            print(f"   🏡 My Town HUD: {hud}", flush=True)
            ok(hud["coin"] == "650" and hud["gems"] == 130, "④ My Town HUD 🪙 650 · 💎 130 (%s)" % hud)
            await ctxD.close()

            # ⑤ 휴대폰 E — 토토 → 로그아웃 → 별사탕
            ctxE = await T.new_dev(br, (390, 844)); pe = await T.open_page(ctxE, errs, "E", [])
            await pe.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", A.ROSTER)
            await pe.reload(); await settle(pe, 2000)
            s = await login_wait(pe, "toto", "150309", 130, "E 토토")
            print(f"⑤ 휴대폰 토토 로그인: {s}", flush=True)
            ok(s["gems"] == 130 and s["coin"] == 650 and s["sv"] == 200, "⑤ 휴대폰 토토 = 💎130 · 🪙650 · 🐷200 (%s)" % s)
            await logout(pe, "E 토토")
            s = await login_wait(pe, "byul", "160412", 7, "E 별사탕")
            print(f"   휴대폰 별사탕 로그인: {s}", flush=True)
            ok(s["gems"] == 7 and s["coin"] == 40, "⑤ 휴대폰 별사탕 = 💎7 · 🪙40 (%s)" % s)
            await ctxE.close()

            # ⑥ 맡김 · 오류
            pk = {u: list((acct_rec(u).get("park") or {}).keys()) for u in (uT, uB) if u}
            ok(all(not v for v in pk.values()), "⑥ 선생님 맡김(📦 park) 안 생김 %s" % pk)
            re_ = real_errs(errs); ok(not re_, "⑥ 페이지 오류 없음 %s" % re_[:3])
            await br.close()
    finally:
        node.terminate()
    print("ALL OK" if not bad else "FAIL %d" % len(bad), flush=True)
    return 1 if bad else 0

if __name__ == "__main__":
    try: rc = asyncio.run(main())
    except SystemExit as e: rc = e.code if isinstance(e.code, int) else 2
    sys.exit(rc)
