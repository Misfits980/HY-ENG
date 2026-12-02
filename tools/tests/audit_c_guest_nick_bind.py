"""🔐 게스트(로그인 안 한 아이)가 설정 이름만 친구 이름으로 적으면 — 명단 친구로 저절로 묶여 친구 앞으로 온 수업 보석을 가져가는지 (audit 1차 · v742)

무엇을 보나
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙) · /hy 는 HY_FB_LOCAL(브라우저 안 가짜).
  진짜 Firebase·시트·Apps Script·사이트에는 아무 요청도 안 감.
  0) 준비: 명단(토토 r1 · 별사탕 r2 · 콩콩 r3 — 지어낸 별명) · 선생님이 계정을 켬(/hy/acon on) ·
     수업에서 별사탕(r2) 앞으로 보낸 수업 보석 💎120 이 서버에 기다리는 중(/hy/gift/r2/g1)
  1) 처음 쓰는 갤럭시 탭(친구·형제 기기) — 켜면 로그인 첫 화면 → 「🙋 로그인 없이 해 보기」(손가락 탭) = 게스트
     이때 Acct.locked()=true · 이 기기 아이 = 임시 id(d…) · 💎0
  2) ⚙ 설정(탭) → 이름 칸(탭) → 자판으로 「별사탕」 → 「이 이름으로 정하기」(탭) — 처음 정하는 이름이라 무료, 게스트도 막힘 없음
     ① 이름만 바꿨을 뿐인데 이 기기가 명단 별사탕(r2)으로 묶이는지 (localStorage hyeng_me · Kid.me().id)
  3) 「닫기」(탭) → 다음 날처럼 앱을 다시 켬(reload) → 켤 때 Online.warm 이 Gift.recv 를 부름
     ② 별사탕 앞 수업 보석 💎120 을 이 게스트 기기가 받아 가고 서버 칸(/hy/gift/r2)을 지우는지 → 진짜 별사탕은 못 받음
  (참고로만 찍음: 같은 기기에서 「나는 누구?」 명단 고르기(KidPick)는 v727 잠금으로 막혀 있음 — 이름 길로는 그 잠금이 새는 것)

버그가 있으면
  「BAD ① 게스트가 이름만 「별사탕」으로 적었는데 명단 별사탕(r2)으로 묶임 …」
  「BAD ② 게스트 기기가 별사탕 앞 수업 보석 💎120 을 가져감 · 서버 칸 비워짐 …」
  을 찍고 exit 1. 고쳐지면 「OK …」 · exit 0. 준비가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
  페이지 오류는 real_errs 로 걸러 「errs [...]」.
진짜 조작: 「로그인 없이 해 보기」 · ⚙ · 이름 칸 · 「이 이름으로 정하기」 · 「닫기」(touchscreen.tap), 이름 글자(keyboard.type).
준비로만 evaluate: 명단·계정 켜기·수업 보석(브라우저 안 가짜 FB) · 읽기(localStorage · Kid.me · Wallet.gems · FB.get).
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_guest_nick_bind.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket
import acct723
from acct723 import http, ui, FBH
from playwright.async_api import async_playwright

def free_port():
    base = 12600 + (os.getpid() % 150)     # acct723(8790~) · bind_before_ask(11400~) 등과 안 겹치게 · 프로세스마다 다름
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port(); acct723.PORT = PORT   # http() 가 이 포트를 씀
OUTD = OUT + "audit_c_guest_nick_bind/"; os.makedirs(OUTD, exist_ok=True)
ROSTER = {"k": {"r1": {"n": "토토", "t": "t1"}, "r2": {"n": "별사탕", "t": "t1"}, "r3": {"n": "콩콩", "t": "t1"}}, "t": {"t1": {"n": "돌고래반", "e": "🐬"}}}   # 지어낸 별명
GIFT = {"from": "수업", "n": "별사탕", "g": 120}

# localStorage 를 먼저 읽고(앱이 스스로 묶었는지) 그다음 Kid.me()
STATE = """()=>{ const g=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }; const raw=g('hyeng_me'); let bound=null; try{ bound=(JSON.parse(raw||'null')||{}).id||null; }catch(e){}
  let me=null; try{ const m=Kid.me()||{}; me={id:m.id||null, n:m.n||null, tmp:!!m.tmp}; }catch(e){}
  let gems=null; try{ gems=Wallet.gems(); }catch(e){}
  const q=(f)=>{ try{ return f(); }catch(e){ return null; } };
  return {raw, bound, me, gems, nick:g('hyeng_nick'), tag:g('hyeng_tag'), locked:q(()=>Acct.locked()), on:q(()=>Acct.on()), hyok:q(()=>!!HyBoss.ok)}; }"""

async def tap(pg, sel):
    loc = pg.locator(sel).first
    await loc.wait_for(state="visible", timeout=10000)
    b = await loc.bounding_box()
    await pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)

async def main():
    bad = []; errs = []
    class Prep(Exception): pass
    def need(c, m):
        print(("ok   준비: " if c else "FAIL 준비: ") + m, flush=True)
        if not c: raise Prep(m)
    def judge(c, good, badm):
        print(("OK  " + good) if c else ("BAD " + badm), flush=True)
        if not c: bad.append(badm)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None; code = 0
    try:
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, service_workers="block", has_touch=True, is_mobile=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append("pg " + str(e)[:200]))
            pg.on("console", lambda m: errs.append("console " + m.text[:200]) if m.type == "error" else None)
            await pg.add_init_script("window.HY_FB_LOCAL=1")
            await boot(pg)
            async def gsr(rq):
                st, out = http("POST", "/gs", rq.request.post_data or "{}"); await rq.fulfill(status=200, body=out, content_type="application/json")
            async def fbr(rq):
                pth = rq.request.url[len(FBH):]
                if not (pth.startswith("/kacct") or pth.startswith("/kdev")): return await rq.fallback()
                path, _, q = pth.partition("?")
                st, out = http(rq.request.method, "/fb" + path + ("?" + q if q else ""), rq.request.post_data)
                await rq.fulfill(status=st, body=out, content_type="application/json")
            await pg.route("https://script.google.com/**", gsr); await pg.route(FBH + "/**", fbr)

            # ── 0) 준비: 명단 · 계정 켜기 · 별사탕 앞 수업 보석 ──
            await pg.evaluate("""([R, G])=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1}), FB.set('/hy/gift/r2/g1', Object.assign({at:Date.now()}, G))]))""", [ROSTER, GIFT])
            await pg.reload(); await settle(pg, 1500)
            for _ in range(30):
                if await ui(pg) == "home": break
                await pg.wait_for_timeout(300)
            need(await ui(pg) == "home", "계정 켜짐 · 처음 기기 → 켜면 로그인 첫 화면 (%s)" % await ui(pg))

            # ── 1) 「🙋 로그인 없이 해 보기」 = 게스트 ──
            await tap(pg, '#acctUI [data-s=home] button.acSlab[data-go=skip]:not(.sm)'); await pg.wait_for_timeout(600)
            need(await ui(pg) == "", "「로그인 없이 해 보기」 탭 → 게임 첫 화면 (%s)" % await ui(pg))
            await pg.wait_for_timeout(1500)
            s0 = await pg.evaluate(STATE)
            need(s0["locked"] is True and s0["on"] is False and s0["hyok"] and s0["me"] and str(s0["me"]["id"] or "").startswith("d") and s0["bound"] is None and s0["gems"] == 0,
                 "게스트: 잠금 %s · 이 기기 아이 %s(임시) · 묶임 %s · 💎%s" % (s0["locked"], (s0["me"] or {}).get("id"), s0["bound"], s0["gems"]))
            g0 = await pg.evaluate("()=>FB.get('/hy/gift/r2')")
            need(bool(g0) and (g0.get("g1") or {}).get("g") == 120, "서버에 별사탕(r2) 앞 수업 보석 💎120 기다리는 중")

            # ── 2) ⚙ 설정 → 이름 칸에 「별사탕」 → 「이 이름으로 정하기」 ──
            await tap(pg, '#btnGear'); await pg.wait_for_timeout(600)
            need(await pg.evaluate("()=>document.getElementById('shSettings').classList.contains('on')"), "⚙ 탭 → 설정 열림")
            ro = await pg.evaluate("()=>document.getElementById('nick').readOnly")
            btn = await pg.evaluate("()=>{ const b=document.querySelector('#nmRow [data-nm=ok]'); return b ? b.textContent : ''; }")
            need(not ro and "정하기" in btn, "이름 칸 열림(처음 이름) · 단추 「%s」" % btn)
            await tap(pg, '#nick'); await pg.wait_for_timeout(200)
            await pg.keyboard.type("별사탕", delay=60); await pg.wait_for_timeout(200)
            need(await pg.evaluate("()=>document.getElementById('nick').value") == "별사탕", "자판으로 「별사탕」을 적음")
            await tap(pg, '#nmRow [data-nm=ok]'); await pg.wait_for_timeout(1500)
            await pg.screenshot(path=OUTD + "named.png")
            s1 = await pg.evaluate(STATE)
            need(s1["nick"] == "별사탕", "이름 정해짐 (hyeng_nick=%s · 💎%s)" % (s1["nick"], s1["gems"]))
            print("참고  이름 정한 뒤: 잠금 %s · 로그인 %s · hyeng_me=%s · Kid.me=%s · 태그 #%s" % (s1["locked"], s1["on"], s1["raw"], s1["me"], s1["tag"]), flush=True)
            got_r2 = s1["bound"] == "r2" or (s1["me"] or {}).get("id") == "r2"
            judge(not got_r2,
                  "① 게스트는 이름을 「별사탕」으로 적어도 명단 별사탕(r2)으로 안 묶임 (hyeng_me=%s · Kid.me=%s)" % (s1["raw"], (s1["me"] or {}).get("id")),
                  "① 게스트(Acct.locked()=%s · 로그인 안 함)가 이름만 「별사탕」으로 적었는데 명단 별사탕(r2)으로 묶임 — hyeng_me %s→%s · Kid.me().id %s→%s (Kid.dev→Kid.bind 가 잠금을 안 봄 · KidPick 잠금 우회)"
                  % (s1["locked"], s0["raw"], s1["raw"], (s0["me"] or {}).get("id"), (s1["me"] or {}).get("id")))
            await tap(pg, '#btnSetDone'); await pg.wait_for_timeout(500)

            # ── 3) 앱을 다시 켬 → 켤 때 수업 보석 받기(Online.warm → Gift.recv) ──
            await pg.evaluate("()=>{ window.__hyOld=1; }")
            await pg.reload(); await settle(pg, 1000)
            s2 = None; left = g0
            for _ in range(40):
                s2 = await eval_ok(pg, STATE)
                left = await eval_ok(pg, "()=>FB.get('/hy/gift/r2')")
                if s2["gems"] != 0 or not left: break
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(1500)   # 받는 쪽이 늦게 끝나도 마지막 값으로
            s2 = await eval_ok(pg, STATE); left = await eval_ok(pg, "()=>FB.get('/hy/gift/r2')")
            await pg.screenshot(path=OUTD + "reopen.png")
            note = await pg.evaluate("()=>{ const e=document.getElementById('actNote'); return e && e.classList.contains('on') ? e.innerText.replace(/\\s+/g,' ') : ''; }")
            print("참고  다시 켠 뒤: 잠금 %s · Kid.me=%s · 💎%s · /hy/gift/r2=%s · 알림 「%s」" % (s2["locked"], (s2["me"] or {}).get("id"), s2["gems"], json.dumps(left, ensure_ascii=False), note[:80]), flush=True)
            took = (s2["gems"] or 0) > 0 or not left
            judge(not took,
                  "② 게스트 기기는 별사탕 앞 수업 보석을 안 받음 (💎%s · 서버 칸 그대로)" % s2["gems"],
                  "② 게스트 기기(잠금 %s)가 별사탕(r2) 앞 수업 보석을 가져감 — 💎 %s→%s · 서버 /hy/gift/r2 %s → 진짜 별사탕은 못 받음 (Gift.recv 가 Kid.me().id=r2 앞 선물을 받고 지움)"
                  % (s2["locked"], s0["gems"], s2["gems"], "비워짐" if not left else "남음 " + json.dumps(left, ensure_ascii=False)))
            # 참고: 같은 기기에서 「나는 누구?」 명단 고르기(KidPick)는 잠겨 있음 (v727) — 맨 끝에 한 번만 (로그인 창이 뜸)
            kp = await pg.evaluate("()=>{ try{ KidPick.open(()=>{}); }catch(e){ return 'err '+e; } return !!document.getElementById('kidPick'); }")
            await pg.wait_for_timeout(300)
            print("참고  같은 게스트 기기에서 KidPick(나는 누구?) 창 열림=%s · 로그인 창=%s (v727 잠금은 이 길만 막음)" % (kp, await ui(pg)), flush=True)
            await ctx.close()
    except Prep:
        code = 2
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.kill()
    E = real_errs(errs)
    print("errs %s" % E[:5], flush=True)
    if code == 2:
        print("FAIL 준비 — 시험이 끝까지 못 감 (버그 판정 아님)"); sys.exit(2)
    if bad: print("== 버그 %d개" % len(bad)); sys.exit(1)
    print("== 다 OK"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
