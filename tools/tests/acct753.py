"""(v753 P1-G) 🏫 학원 패드 「🚪 모두 종료」 · 🙋 게스트 단추 — 진짜 Code.gs(가짜 시트) + 가짜 Firebase(진짜 규칙 판정) = fake_acct_srv.js · 바깥은 죽은 프록시
   ① (P1 고침) 기기는 /hy/acon 에 못 씀(진짜 규칙 = 401 · 누구나 쓰면 아무 기기가 모든 패드를 나가게 함) · 선생님 = 시트 서버 acctAcon(out = 서버 시각 · gst 0/1)
      (② ~ ⑤ 의 선생님 쓰기는 브라우저 안 흉내(HY_FB_LOCAL)의 같은 칸 — 패드가 읽는 길은 그대로)
   ② 학원 패드 토토 로그인 → 선생님 「모두 종료」(/hy/acon/out = 누른 시각) → 「🚪 선생님이 「모두 종료」를 눌렀어요」 10초(만져도 안 멈춤)
      → 저장 ✅ → 다음 친구 화면 · 누른 때부터 40초 안 · 서버 토토 기록에 💎
   ③ 저장이 안 되면(가짜 서버 /kacct 503) 나가지 않음 · 「저장이 안 돼서 아직 안 나갔어요」 · 같은 값으로 다시 안 물음
   ④ 로그인 전에 누른 「모두 종료」는 다음 친구에게 안 걸림
   ⑤ 🙋 게스트: 꺼짐(없음) = 단추 없음 · 켬 = 「🙋 게스트로 하기」 → 잠금(My Town · 수업 게임 · 상점 🔒 · 채팅 없음) · 10분 시계
      → 「모두 종료」/로그인 단추 = 패드 비우고 다음 친구 화면 · 끄면 다음부터 단추 없음
   이름은 지어낸 별명만 (토토 · 콩콩) · 진짜 서버에는 안 감"""
import asyncio, sys, os, subprocess, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, pin, PORT, FBH
from audit_c_acct_mine_stuck import gs, wait_ui, settle
from playwright.async_api import async_playwright

ROSTER = {"k": {"r1": {"n": "토토", "t": "t1"}, "r3": {"n": "콩콩", "t": "t1"}}, "t": {"t1": {"n": "3반", "e": "🐬"}}}
OUTD = OUT + "acct753/"; os.makedirs(OUTD, exist_ok=True)
FAIL = {"kacct": False}
LK = "()=>({town:(()=>{ const t=document.querySelector('#selRule [data-v=town]'); return !!t && t.classList.contains('twLock'); })(), join:(()=>{ const t=document.querySelector('#selRule [data-v=join]'); return !!t && t.classList.contains('acLkC'); })(), shop:!!document.querySelector('#btnShop.acLk'), locked:Acct.locked(), on:Acct.on(), chat:!!(window.HYCHAT && HYCHAT.can && HYCHAT.can())})"
IDLE = "()=>{ const e=document.getElementById('acIdle'); return e ? [e.className, e.innerText.replace(/\\s+/g,' ').trim()] : null; }"

async def wire(pg):
    async def gsr(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev") or p.startswith("/kchat")): return await r.fallback()
        if FAIL["kacct"] and p.startswith("/kacct"): return await r.fulfill(status=503, body='{"error":"down"}', content_type="application/json")   # ③ 저장 못 함 흉내
        path, _, q = p.partition("?"); q = "&".join(x for x in q.split("&") if x.startswith("auth="))
        st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gsr)
    await pg.route(FBH + "/**", fbr)

async def login(P, pk, pw):
    await P.evaluate("()=>{ const c=document.querySelector('#acCls button'); if(c) c.click(); }"); await P.wait_for_timeout(200)
    await P.click('#acPadP [data-pk="%s"]' % pk); await P.wait_for_timeout(400); await pin(P, pw)
    s = await wait_ui(P, ("wel", ""), 30)
    if s == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(400)
    await settle(P, 800); await P.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    try:
        # ── ① 규칙: 기기는 /hy/acon 에 못 씀 · 선생님 = 시트 서버 acctAcon (P1 고침) ──
        now = int(time.time() * 1000)
        st = [http("PATCH", "/fb/hy/acon.json", json.dumps(b))[0] for b in ({"out": now}, {"gst": 1}, {"gst": 0}, {"pc": 1}, {"on": 0})]
        ok(all(s == 401 for s in st), "① 기기가 /hy/acon out · gst · pc · on 바로 쓰기 = 401 (규칙에 칸 없음) %s" % st)
        ok(not (db()["db"].get("hy") or {}).get("acon"), "① 그래서 /hy/acon 은 비어 있음")
        ro = gs({"type": "acctAcon", "tk": "TK", "k": "out", "v": 1}); rg = gs({"type": "acctAcon", "tk": "TK", "k": "gst", "v": 1}); rz = gs({"type": "acctAcon", "tk": "TK", "k": "zz", "v": 1})
        A = (db()["db"].get("hy") or {}).get("acon") or {}
        ok(ro.get("ok") and rg.get("ok") and not rz.get("ok") and abs((A.get("out") or 0) - now) < 5000 and A.get("gst") == 1 and "zz" not in A, "① 시트 서버 acctAcon out(서버 시각) · gst 1 = 씀 · zz 거부 %s" % A)
        http("PUT", "/fb/hy/acon.json?auth=TESTSECRET", "null")

        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}, {"id": "kong", "n": "콩콩", "t": "t1", "rid": "r3", "bd": "141201"}]})
        assert r.get("ok") and r.get("made") == 2, r
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True, service_workers="block"); P = await ctx.new_page()
            P.on("pageerror", lambda e: errs.append("P " + str(e)))
            await P.add_init_script("window.HY_FB_LOCAL=1; window.HY_CHAT_POLL=1; window.HY_CHAT_NIGHT=false;"); await boot(P); await wire(P)
            await P.evaluate("(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))", ROSTER)
            await P.reload(); await P.wait_for_timeout(1800)
            r = await P.evaluate("()=>hyPadReg('TK', '1층 패드')")
            assert r.get("ok"), r
            dev = await P.evaluate("()=>Online.dev()")
            await P.goto(ORIGIN + "index.html"); await P.wait_for_timeout(2400)
            s = await wait_ui(P, ("pad",), 20)
            ok(s == "pad" and await P.evaluate("()=>!!Kid.acPad()"), "② 학원 패드 = 얼굴 화면 (%s)" % s)
            await P.wait_for_timeout(600)
            ok(await P.evaluate("()=>document.getElementById('acPadG').hidden"), "⑤ 게스트 꺼짐(/hy/acon/gst 없음) = 「🙋 게스트로 하기」 없음")
            # ④ 로그인 전에 누른 「모두 종료」는 안 걸림
            await P.evaluate("()=>FB.update('/hy/acon', {out:Date.now()-60e3})")

            # ── ② 토토 로그인 → 모두 종료 → 40초 안에 저장하고 나감 ──
            await login(P, "toto", "150309")
            st = await P.evaluate("()=>({on:Acct.on(), id:(Acct.get()||{}).id, idle:HYPAD.Idle.on, pin:+localStorage.getItem('hyeng_pad_in')||0})")
            ok(st["on"] and st["id"] == "toto" and st["idle"] and st["pin"] > 0, "② 토토 로그인 · 10분 시계 · 들어온 때 기록 %s" % st)
            await P.evaluate("()=>{ const W=JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{\"gems\":0,\"earned\":0,\"log\":[]}'); W.gems=(W.gems|0)+55; W.earned=(W.earned|0)+55; localStorage.setItem('hyeng_wallet_v1', JSON.stringify(W)); }")
            await P.evaluate("()=>{ HYPAD.Idle.outAt=0; HYPAD.Idle.tick(); }"); await P.wait_for_timeout(800)
            ok(await P.evaluate(IDLE) is None and await P.evaluate("()=>Acct.on()"), "④ 로그인 전에 누른 「모두 종료」는 안 걸림")
            await P.wait_for_timeout(1500)
            t0 = time.time()
            await P.evaluate("()=>FB.update('/hy/acon', {out:Date.now()})")   # 선생님 「🚪 모두 종료」 (관리 화면 mcOutGo 와 같은 칸)
            d = None
            for _ in range(80):
                d = await P.evaluate(IDLE)
                if d: break
                await P.wait_for_timeout(500)
            t1 = time.time() - t0
            ok(d and d[0] == "out" and "모두 종료" in d[1] and "저장하고 나가요" in d[1] and "계속할게요" not in d[1] and t1 <= 26.5, "② %.1f초 뒤 「🚪 선생님이 「모두 종료」를 눌렀어요 · 10 · 하던 것은 저장하고 나가요」 (계속 단추 없음) %s" % (t1, d))
            await P.screenshot(path=OUTD + "out_820.png")
            await P.mouse.click(400, 900); await P.wait_for_timeout(400)
            ok(await P.evaluate(IDLE) is not None, "② 화면을 만져도 안 멈춤")
            by = None
            for _ in range(60):
                by = await P.evaluate("()=>{ const u=document.getElementById('acctUI'); const s=u && u.classList.contains('on') && u.querySelector('.acS.on'); return s && s.dataset.s==='bye' ? document.getElementById('acByeH').textContent : null; }")
                if by and "저장했어요" in by: break
                await P.wait_for_timeout(500)
            t2 = time.time() - t0
            ok(by and "저장했어요" in by and t2 <= 40, "② 누른 때부터 %.1f초 = 「☁️ 저장했어요 ✅」 (40초 안) %s" % (t2, by))
            T = next(x for x in (gs({"type": "acctList", "tk": "TK"}).get("list") or []) if x["id"] == "toto")
            D = db()["db"]; main_d = json.loads(((D.get("kacct") or {}).get(T["uid"]) or {}).get("main", {}).get("d", "{}")).get("data", {})
            ok('"gems":55' in main_d.get("hyeng_wallet_v1", ""), "② 서버 토토 기록에 💎 55 (저장하고 나감)")
            ok(not ((D.get("kdev") or {}).get(T["uid"]) or {}).get(dev), "② /kdev 에서 패드 빠짐")
            await P.wait_for_timeout(3300); await settle(P, 800); s = await wait_ui(P, ("pad",), 20)
            ok(s == "pad" and not await P.evaluate("()=>Acct.on() || !!localStorage.getItem('hyeng_wallet_v1')"), "② 다음 친구 화면 · 패드에 토토 기록 없음 (%s)" % s)

            # ── ③ 저장이 안 되면 안 나감 ──
            await login(P, "kong", "141201")
            ok(await P.evaluate("()=>Acct.on() && Acct.get().id==='kong'"), "③ 콩콩 로그인")
            await P.evaluate("()=>{ window.HY_PAD_OUT_MS=800; const W=JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{\"gems\":0,\"earned\":0,\"log\":[]}'); W.gems=(W.gems|0)+7; localStorage.setItem('hyeng_wallet_v1', JSON.stringify(W)); }")
            FAIL["kacct"] = True
            await P.wait_for_timeout(1200)
            await P.evaluate("()=>FB.update('/hy/acon', {out:Date.now()})")
            for _ in range(30):
                if await P.evaluate(IDLE): break
                await P.wait_for_timeout(400)
            ok((await P.evaluate(IDLE) or [""])[0] == "out", "③ 「모두 종료」 창")
            by = None
            for _ in range(50):
                by = await P.evaluate("()=>{ const h=document.getElementById('acByeH'); return h ? h.textContent : ''; }")
                if "안 나갔어요" in by: break
                await P.wait_for_timeout(400)
            await P.wait_for_timeout(1500)
            st = await P.evaluate("()=>({on:Acct.on(), id:(Acct.get()||{}).id, g:(JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}').gems|0), back:getComputedStyle(document.getElementById('acByeB')).display!=='none'})")
            ok("저장이 안 돼서 아직 안 나갔어요" in by and st["on"] and st["id"] == "kong" and st["g"] == 7 and st["back"], "③ 저장 실패 → 안 나감 · 콩콩 그대로 · 💎 그대로 · 돌아가기 단추 %s %s" % (by, st))
            await P.screenshot(path=OUTD + "nosave_820.png")
            await P.click("#acByeB"); await P.wait_for_timeout(2500)
            ok(await P.evaluate(IDLE) is None and await P.evaluate("()=>Acct.on()"), "③ 같은 「모두 종료」로 다시 안 물음 (선생님이 다시 누르면 다시)")
            FAIL["kacct"] = False
            await P.evaluate("()=>HYPAD.UI.bye(false)")
            for _ in range(30):
                by = await P.evaluate("()=>{ const h=document.getElementById('acByeH'); return h ? h.textContent : ''; }")
                if "저장했어요" in by: break
                await P.wait_for_timeout(400)
            ok("저장했어요" in by, "③ 인터넷이 돌아오면 「다 했어요」 → 저장하고 나감 %s" % by)
            await P.wait_for_timeout(3300); await settle(P, 800); s = await wait_ui(P, ("pad",), 20)

            # ── ⑤ 🙋 게스트 켬 → 단추 → 잠금 → 「모두 종료」 = 패드 비우고 다음 친구 ──
            await P.evaluate("()=>FB.update('/hy/acon', {gst:1})")
            await P.evaluate("()=>HYPAD.UI.drawPad()"); await P.wait_for_timeout(700)
            g = await P.evaluate("()=>{ const b=document.getElementById('acPadG'); return b && !b.hidden ? [b.innerText.replace(/\\s+/g,' '), Math.round(b.getBoundingClientRect().height)] : null; }")
            ok(g and "게스트로 하기" in g[0] and g[1] >= 44, "⑤ 선생님이 켜면 「🙋 게스트로 하기」 %s" % g)
            await P.screenshot(path=OUTD + "pad_gst_820.png")
            await P.set_viewport_size({"width": 390, "height": 844}); await P.wait_for_timeout(300)
            ov = await P.evaluate("()=>{ const W=innerWidth; return [...document.querySelectorAll('#acctUI [data-s=pad] button')].filter(b=>{ const r=b.getBoundingClientRect(); return r.width && (r.right>W+1 || r.left<-1) && !b.closest('#acCls'); }).length; }")
            ok(ov == 0, "⑤ 휴대폰 폭에서도 단추가 안 넘침")
            await P.screenshot(path=OUTD + "pad_gst_390.png")
            await P.set_viewport_size({"width": 820, "height": 1180}); await P.wait_for_timeout(200)
            await P.click("#acPadG"); await P.wait_for_timeout(900)
            L = await P.evaluate(LK)
            st = await P.evaluate("()=>({ui:(document.getElementById('acctUI')||{}).className||'', gs:+localStorage.getItem('hyeng_pad_gst')||0, idle:HYPAD.Idle.on, nick:localStorage.getItem('hyeng_nick')||''})")
            ok("on" not in st["ui"].split() and st["gs"] > 0 and st["idle"] and not st["nick"], "⑤ 게스트 시작 = 로그인 화면 닫힘 · 10분 시계 · 이름 없음 %s" % st)
            ok(L["locked"] and not L["on"] and L["town"] and L["join"] and L["shop"] and not L["chat"], "⑤ 게스트 잠금 = My Town · 수업 게임 · 상점 🔒 · 채팅 없음 %s" % L)
            await P.evaluate("()=>{ if(window.ShopUI) ShopUI.open(); }"); await P.wait_for_timeout(500)
            ok(not await P.evaluate("()=>!!document.querySelector('#shShop.on, .sheet.on#shShop')"), "⑤ 상점을 눌러도 안 열림")
            await P.evaluate("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); const u=document.getElementById('acctUI'); if(u) u.classList.remove('on'); }")
            await P.screenshot(path=OUTD + "guest_820.png")
            await P.evaluate("()=>{ localStorage.setItem('hyeng_dex_v1', '{\"dog\":1}'); }")   # 게스트가 하던 것 (패드에 안 남아야 함)
            await P.evaluate("()=>{ window.HY_PAD_OUT_MS=800; HYPAD.Idle.outAt=0; }")
            await P.evaluate("()=>FB.update('/hy/acon', {out:Date.now()+1})")
            for _ in range(30):
                if await P.evaluate(IDLE): break
                await P.wait_for_timeout(400)
            ok((await P.evaluate(IDLE) or [""])[0] == "out", "⑤ 게스트도 「모두 종료」 창")
            await P.wait_for_timeout(11500); await settle(P, 800); s = await wait_ui(P, ("pad",), 20)
            st = await P.evaluate("()=>({gs:localStorage.getItem('hyeng_pad_gst'), dex:localStorage.getItem('hyeng_dex_v1'), on:Acct.on()})")
            ok(s == "pad" and not st["gs"] and "dog" not in (st["dex"] or "") and not st["on"], "⑤ 10초 뒤 패드 비우고 다음 친구 화면 (게스트 기록 안 남음) %s %s" % (s, st))
            # 로그인 단추로 끝내기 · 끄면 다음부터 없음
            await P.click("#acPadG"); await P.wait_for_timeout(700)
            await P.evaluate("()=>{ localStorage.setItem('hyeng_dex_v1', '{\"cat\":1}'); document.getElementById('acChip').click(); }"); await P.wait_for_timeout(1500); await settle(P, 800)
            s = await wait_ui(P, ("pad",), 20)
            ok(s == "pad" and not await P.evaluate("()=>localStorage.getItem('hyeng_pad_gst') || /cat/.test(localStorage.getItem('hyeng_dex_v1')||'')"), "⑤ 게스트가 로그인 단추 → 패드 비우고 얼굴 화면 (%s)" % s)
            await P.evaluate("()=>FB.update('/hy/acon', {gst:0})")
            await P.evaluate("()=>HYPAD.UI.drawPad()"); await P.wait_for_timeout(700)
            ok(await P.evaluate("()=>document.getElementById('acPadG').hidden"), "⑤ 선생님이 끄면 다음부터 단추 없음")
            await P.evaluate("()=>{ document.getElementById('acPadG').hidden=false; }"); await P.click("#acPadG")
            for _q in range(20):   # (v789) 느린 기기에서 서버 답이 늦을 수 있어 최대 6초 기다림
                await P.wait_for_timeout(300)
                if await P.evaluate("()=>/꺼 뒀어요/.test(document.getElementById('acPadH').innerText)"): break
            ok(await P.evaluate("()=>!localStorage.getItem('hyeng_pad_gst') && /꺼 뒀어요/.test(document.getElementById('acPadH').innerText)"), "⑤ 끈 뒤 남은 단추를 눌러도 게스트 안 됨 (서버에서 다시 확인)")
            ok(not errs, "화면 오류 없음 %s" % errs[:3])
            await br.close()
    finally:
        node.kill()
    print("BAD %d" % len(bad) if bad else "ALL OK"); sys.exit(1 if bad else 0)

asyncio.run(main())
