"""(v757) 💬 채팅 하나로 — My Town 의 옛 「마을에서 말하기」 창·공개 줄(/hy/day/vc) 없앰 (사용자 12-22: 「채팅 마이타운이랑 합치고」)
   진짜 3D(소프트웨어 그리기) · 진짜 Code.gs + 가짜 Firebase(진짜 규칙) = fake_acct_srv.js · 진짜 서버에는 안 감
   ① 섬에서 💬 = 게임과 같은 창이 위쪽에 작게(#hyc.tw) — 조이스틱·점프는 안 가림 · 마을이 보임 · 한 번 더 누르면 닫힘 · 옛 창(#vcPane) 없음
   ② 마을에서 쓴 말 = 큰 방 /kchat/a → 게임 첫 화면 친구에게 그대로 · 게임에서 쓴 말 = 마을 창 + 아래 띠 + 말풍선
   ③ 정해진 말 한 벌(겹치는 말 없음 · 마을 말은 마을에서만) · 🌟 스티커 = 머리 위 크게
   ④ 접속한 친구 누름 = 👫 둘이 말하기 · (게임) 🏝 My Town 가기
   ⑤ 집 안에서도 💬 · 안 읽은 수 · 🐣 유치부 = 글 칸 없이 스티커 · 로그인 안 한 기기 = 안내만
   ⑥ 🎣 큰 물고기 소식 = 채팅 가운데 작은 줄 · 보통 말은 소식으로 못 보냄 · 밤에는 안 보냄
   ⑦ 어디에도 /hy/day/vc 로 읽기·쓰기 0번 · 401 0번 · 오류 0
   스크린샷: tools/tests/out/chat757/"""
import asyncio, sys, os, subprocess, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ["HY_REAL3D"] = "1"
from harness import *
from acct723 import http, db, PORT, FBH
from audit_c_acct_mine_stuck import gs
import town753 as T7
from playwright.async_api import async_playwright
OUTD = OUT + "chat757/"; os.makedirs(OUTD, exist_ok=True)
ROSTER = T7.ROSTER; kc = T7.kc; VC = []; bad = []; errs = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True); (None if c else bad.append(m))
def spy(pg): pg.on("request", lambda r: VC.append(r.method + " " + r.url[-60:]) if "/hy/day/vc" in r.url else None)
async def isle(pg):
    await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_nick', (JSON.parse(localStorage.getItem('hyeng_acct')||'{}')||{}).n||'손님'); localStorage.setItem('hyeng_proto_snow', JSON.stringify('w2026')); }")
    await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1&perf=0"); await pg.wait_for_timeout(3500); await pg.evaluate("()=>HOUSE.exitRoom()")
    for _ in range(240):
        if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
        await pg.wait_for_timeout(250)
    ok(await pg.evaluate("()=>HOUSE.place()")=='isle', '섬에 들어감'); await pg.wait_for_timeout(1500); await pg.evaluate("()=>{ HOUSE.setWx(false); if(typeof coachOff==='function') coachOff(); document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); }")
RECT = """()=>{ const R=e=>{ if(!e || !e.getClientRects().length) return null; const b=e.getBoundingClientRect(); return [b.left,b.top,b.right,b.bottom].map(Math.round); }; const q=s=>document.querySelector(s); return {box:R(q('#hyc .box')), joy:R(q('#ijoy')), jump:R(q('#ijump')), chat:R(q('#ihChat')), inp:R(q('#hycTx')), list:R(q('#hycList')), W:innerWidth, H:innerHeight, over:q('#hyc .box').scrollWidth-q('#hyc .box').clientWidth}; }"""
hit = lambda a, b: bool(a and b and a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3])
async def main():
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    try:
        http("PUT", "/fb/hy/roster.json?auth=TESTSECRET", json.dumps(ROSTER))
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}, {"id": "byul", "n": "별사탕", "t": "t2", "rid": "r2", "bd": "141201"}, {"id": "sprout", "n": "새싹이", "t": "t9", "rid": "r9", "bd": "200101"}]}); assert r.get("made") == 3, r
        http("PUT", "/fb/hy/acon.json?auth=TESTSECRET", json.dumps({"on": 1, "open": int(time.time() * 1000) + 864e5})); gs({"type": "acctOpen", "tk": "TK", "days": 1})
        TO, BY, SP = T7.login("toto", "150309", "devToto01"), T7.login("byul", "141201", "devByul01"), T7.login("sprout", "200101", "devSprt01"); ut, ub = TO["uid"], BY["uid"]
        for c, u in (("TOTO2", ut), ("BYUL3", ub)): http("PUT", "/fb/kchat/cu/%s.json?auth=TESTSECRET" % c, json.dumps(u))
        now = int(time.time() * 1000)
        http("PUT", "/fb/hy/life/fr/TOTO2.json?auth=TESTSECRET", json.dumps({"BYUL3": {"n": "별사탕", "at": now}})); http("PUT", "/fb/hy/life/fr/BYUL3.json?auth=TESTSECRET", json.dumps({"TOTO2": {"n": "토토", "at": now}}))
        day = time.strftime("%Y%m%d", time.gmtime(time.time() + 9 * 3600)); A_ = lambda: (kc().get("a") or {}).get(day) or {}
        demo = [("k_demo01", "콩콩", "고래반", "안녕 얘들아 👋"), ("k_demo02", "몽글", "돌고래반", "나 오늘 Stage 5개 했어!"), ("k_demo01", "콩콩", "고래반", "우와 👏"), ("k_demo03", "젤리", "고래반", "🎣 🐟 salmon 71cm — 🐋 대물!"), ("k_demo02", "몽글", "돌고래반", "🌟"), ("k_demo03", "젤리", "고래반", "트리 앞에서 만나자")]
        for i, (u, n, tn, m) in enumerate(demo): http("PUT", "/fb/kchat/a/%s/%s.json?auth=TESTSECRET" % (day, "0demo%02d" % i), json.dumps({"u": u, "n": n, "tn": tn, "m": m, "at": now - (9 - i) * 60000, "f": i % 9}))
        for u, n, s, f in (("k_demo01", "콩콩", "town", 0), ("k_demo02", "몽글", "d30", 3), ("k_demo03", "젤리", "town", 5)): http("PUT", "/fb/kchat/on/%s.json?auth=TESTSECRET" % u, json.dumps({"n": n, "s": s, "at": int(time.time() * 1000) + 90000, "f": f}))
        async with async_playwright() as p:
            br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
            actx, A = await T7.house(br, errs, "A", TO, "TOTO2", {"t": "t1", "v": ROSTER["t"]["t1"]}); spy(A); await isle(A); E = A.evaluate
            ok(await E("()=>!document.getElementById('vcPane') && !HOUSE.vcSay"), "① 옛 「마을에서 말하기」 창 없음")
            for nm, w, h in (("phone", 390, 844), ("small", 360, 640), ("pad", 820, 1180), ("land", 844, 390), ("padland", 1180, 820)):
                await A.set_viewport_size({"width": w, "height": h}); await A.wait_for_timeout(900)
                await E("()=>{ if(!HYCHAT.isOpen()) document.getElementById('ihChat').click(); }"); await A.wait_for_timeout(1800); q = await E(RECT); await A.screenshot(path=OUTD + "town_%s.png" % nm)
                b = q["box"]; ok(b and b[0] >= 0 and b[1] >= 0 and b[2] <= w and b[3] <= h and q["over"] <= 1 and not hit(b, q["joy"]) and not hit(b, q["jump"]) and (q["list"][3] - q["list"][1]) >= 70 and q["inp"][3] <= b[3], "① %s %dx%d 창이 화면 안 · 조이스틱·점프 안 가림 · 글 칸 보임 %s" % (nm, w, h, q))
                await E("()=>document.getElementById('ihChat').click()"); await A.wait_for_timeout(250); ok(not await E("()=>HYCHAT.isOpen()"), "① %s 한 번 더 누르면 닫힘" % nm)
            await A.set_viewport_size({"width": 390, "height": 844}); await A.wait_for_timeout(600)
            # ② 마을 → 게임
            await E("()=>vcOpen()"); await A.wait_for_timeout(900); await A.fill("#hycTx", "마을에서 인사해!"); await A.click('#hyc [data-c=go]'); await A.wait_for_timeout(1500)
            m = [v for v in A_().values() if v.get("m") == "마을에서 인사해!"]; ok(len(m) == 1 and m[0]["u"] == ut and m[0].get("c") == "TOTO2", "② 마을에서 쓴 말 → 큰 방 1개 (집 코드 함께)")
            sb = await E("()=>[!!HOUSE.hero().say, HOUSE.hero().say && HOUSE.hero().say.el.textContent, getComputedStyle(document.getElementById('vcFeed')).display]"); ok(sb[0] and sb[1] == "마을에서 인사해!" and sb[2] == "none", "② 내 머리 위 말풍선 · 창이 열린 동안 띠는 숨음 %s" % sb)
            bctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True); B = await bctx.new_page(); B.on("pageerror", lambda e: errs.append("B " + str(e))); spy(B)
            await B.add_init_script("window.HY_CHAT_POLL=1; window.HY_CHAT_NIGHT=false;"); await boot(B); await T7.wire_all(B)
            await B.evaluate("([a,tm])=>{ localStorage.setItem('hyeng_acct', JSON.stringify(a)); localStorage.setItem('hyeng_chat_ok','1'); localStorage.setItem('hyeng_chat_team', JSON.stringify({t:tm.t, at:Date.now(), v:tm.v})); localStorage.setItem('hyeng_setup_v1', JSON.stringify({name:'별사탕', char:'mage'})); }", [BY, {"t": "t2", "v": ROSTER["t"]["t2"]}])
            await B.reload(); await B.wait_for_timeout(2600); await B.evaluate("()=>HYCHAT.boot()"); await B.wait_for_timeout(1500); await B.evaluate("()=>HYCHAT.open()"); await B.wait_for_timeout(2500)
            tx = await B.evaluate("()=>[document.getElementById('hycList').innerText, document.getElementById('hyc').className, document.querySelectorAll('#hyc .sy').length]"); ok("마을에서 인사해!" in tx[0] and "tw" not in tx[1].split() and tx[2] == 1, "② 게임 첫 화면 = 같은 글 · 큰 창 · 🎣 소식 줄 1 %s" % tx[1:])
            # ④ 친구 누름
            w = await B.evaluate("()=>{ const b=document.querySelector('#hycOn [data-on=k_demo01]'); if(!b) return null; b.click(); const r=document.querySelector('#hycOn .pzW'); return r ? r.innerText.replace(/\\s+/g,' ') : ''; }"); ok(bool(w) and "콩콩" in w and "둘이 말하기" in w and "My Town 가기" in w, "④ 게임에서 섬 친구를 누름 → 👫 · 🏝 (%s)" % w); await B.screenshot(path=OUTD + "game_pad.png")
            w = await B.evaluate("()=>{ document.querySelector('#hycOn [data-on=k_demo02]').click(); return document.querySelector('#hycOn .pzW').innerText.replace(/\\s+/g,' '); }"); ok("몽글" in w and "My Town 가기" not in w, "④ 공부 중인 친구 = 🏝 단추 없음 (%s)" % w)
            await B.fill("#hycTx", "게임에서 대답!"); await B.click('#hyc [data-c=go]'); await B.wait_for_timeout(1200)
            await E("()=>HYCHAT.close()"); await A.wait_for_timeout(11500); f = await E("()=>document.getElementById('vcFeed').innerText"); ok("게임에서 대답!" in f, "② 게임에서 쓴 말 → 마을 아래 띠 (%s)" % f.replace("\n", " ")[-60:]); await A.screenshot(path=OUTD + "town_strip.png")
            # ③
            Q = await E("()=>HYCHAT.quick().map(q=>q[0])"); QB = await B.evaluate("()=>HYCHAT.quick().map(q=>q[0])"); k = lambda L: [x.lower().strip(" !👋👍.") for x in L]
            ok("Let's go fishing!" in Q and "Let's go fishing!" not in QB and len(set(k(Q))) == len(Q) and len(set(k(QB))) == len(QB), "③ 정해진 말 한 벌: 마을 %d · 게임 %d (겹침 없음)" % (len(Q), len(QB)))
            await A.wait_for_timeout(500); await E("()=>{ vcOpen(); }"); await A.wait_for_timeout(700); await E("()=>{ document.querySelector('#hyc [data-c=emo]').click(); document.querySelector('#hyc .em [data-e=\"🌟\"]').click(); }"); await A.wait_for_timeout(700)
            ok(await E("()=>!!HOUSE.hero().say && HOUSE.hero().say.el.classList.contains('stk')"), "③ 스티커 = 머리 위 크게(말풍선 테두리 없음)")
            # ⑥
            await A.wait_for_timeout(3200); r = await E("()=>Promise.all([HYCHAT.sys('🎣 🐟 salmon 80cm — 🐋 대물!'), HYCHAT.sys('아무 말이나 소식으로')])"); await A.wait_for_timeout(900)
            ok(r == [True, False] and any(v.get("m", "").startswith("🎣 🐟 salmon 80cm") for v in A_().values()), "⑥ 🎣 소식 = 정한 모양만 큰 방으로 %s" % r)
            await A.wait_for_timeout(3200); r = await E("()=>{ window.HY_CHAT_NIGHT=true; return HYCHAT.sys('🎣 🐟 salmon 81cm — 🐋 대물!').then(x=>{ window.HY_CHAT_NIGHT=false; return x; }); }"); ok(r is False, "⑥ 밤에는 소식도 쉼")
            await E("()=>HYCHAT.close()")
            # ⑤ 집 안
            await E("()=>HOUSE.go('room')");
            for _ in range(60):
                if await E("()=>HOUSE.place()==='room' && !HOUSE.trip().busy"): break
                await A.wait_for_timeout(300)
            await A.wait_for_timeout(2500); fb = await E("()=>{ const f=document.getElementById('hycFab'); if(!f) return null; const b=f.getBoundingClientRect(); const o=[...document.querySelectorAll('button')].filter(x=>x!==f && !x.closest('#coach:not(.on)') && x.offsetParent!==null && getComputedStyle(x).visibility!=='hidden').filter(x=>{ const c=x.getBoundingClientRect(); return c.width && c.left<b.right && b.left<c.right && c.top<b.bottom && b.top<c.bottom; }).map(x=>x.id||x.className); return {r:[b.left,b.top,b.right,b.bottom].map(Math.round), o}; }")
            await A.screenshot(path=OUTD + "room_phone.png"); ok(bool(fb) and not fb["o"], "⑤ 집 안에서도 💬 (다른 단추와 안 겹침) %s" % fb)
            await E("()=>document.getElementById('hycFab').click()"); await A.wait_for_timeout(900); ok(await E("()=>HYCHAT.isOpen() && !document.getElementById('hycFab')"), "⑤ 집 안 💬 → 같은 창"); await E("()=>HYCHAT.close()"); await A.screenshot(path=OUTD + "room_phone2.png")
            await A.set_viewport_size({"width": 820, "height": 1180}); await A.wait_for_timeout(1500); await A.screenshot(path=OUTD + "room_pad.png")
            await actx.close(); await bctx.close()
            sctx, S = await T7.house(br, errs, "S", SP, "SPRT6", {"t": "t9", "v": ROSTER["t"]["t9"]}, 820, 1180); spy(S); await isle(S)
            await S.evaluate("()=>vcOpen()"); await S.wait_for_timeout(1500); r = await S.evaluate("()=>{ const v=s=>{ const e=document.querySelector(s); return !!e && getComputedStyle(e).display!=='none'; }; return {on:HYCHAT.isOpen(), kd:document.getElementById('hyc').classList.contains('kd'), inp:v('#hyc .in'), em:v('#hyc .em'), dm:v('#hyc [data-tab=d]'), t:document.getElementById('hycList').innerText.length}; }")
            ok(r["on"] and r["kd"] and not r["inp"] and r["em"] and not r["dm"] and r["t"] > 20, "⑤ 🐣 유치부 = 같은 창 · 글 칸 없음 · 스티커 %s" % r); await S.screenshot(path=OUTD + "kinder_pad.png")
            await S.evaluate("()=>document.querySelector('#hyc .em [data-e=\"🐶\"]').click()"); await S.wait_for_timeout(1200); ok(any(v.get("u") == SP["uid"] and v.get("m") == "🐶" for v in A_().values()), "⑤ 유치부 스티커 → 큰 방"); ok(await S.evaluate("()=>HYCHAT.sendK('내 말로 쓰기')") is False, "⑤ 유치부 자유 글은 안 됨"); await sctx.close()
            gctx, G = await T7.house(br, errs, "G", None, "GUES5", None); spy(G); await isle(G); r = await G.evaluate("()=>[vcOpen(), document.getElementById('toast').textContent, !!document.getElementById('hycFab')]"); ok(r[0] is False and "로그인" in r[1] and not r[2], "⑤ 로그인 안 한 기기 = 안내 한 줄 %s" % r); await gctx.close()
            ok(not VC, "⑦ 옛 마을 공개 줄(/hy/day/vc) 0번 %s" % VC[:3]); st, body = http("GET", "/deny"); dn = json.loads(body).get("deny") or []; ok(not dn, "⑦ 규칙 걸림(401) 0 %s" % [(d["m"], d["p"]) for d in dn][:5]); ok(not errs, "⑦ 오류 없음 %s" % errs[:3]); await br.close()
    finally:
        node.terminate()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())
