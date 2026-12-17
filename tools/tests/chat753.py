"""(v754 P4) 💬 채팅 2주차 — 진짜 Code.gs + 가짜 Firebase(진짜 server/firebase-rules.json 을 판정기로) = fake_acct_srv.js · 진짜 서버에는 안 감
   ① 부하: 첫 화면 peek = 마지막 글 1개만(새 글이 왔을 때만 10개) · 창(실시간 없음) = 처음 30개 → 10초마다 「마지막 키 다음」 새 글만 · 친구 상태 쓰기 print=silent · 보내기 = a + last 한 번에(PATCH)
   ② 🔒 수업 중 잠금: 지금 수업 반(/hy/roster/now) = 토토 반 → 잠금 카드(반 · 몇 시) · 보내기·스티커 막힘 · 빨간 수·미리보기 없음 · 캡슐 🔒 · 다른 반(별사탕)은 됨
   ③ 선생님 스위치 끔(Code.gs chatCfg cl=0) → 잠금 없음
   ④ 🔇 쉬기(chatMute 10분) → 별사탕 「… 까지」 줄 · 보내기 막힘 · 규칙도 401 · 풀기(0) → 됨
   ⑤ 🚩 큰 방 꾹 → 알리기 → 선생님 chatRep 1 → chatRepOk 뒤 0
   ⑥ 🙈 숨긴 친구 말 = 창 · 빨간 수 · 마을 콜백(watch) 모두 없음 · 📜 약속 카드 「숨긴 친구 1명 · 다시 보기」 → 다시 보임
   ⑦ 🌟 스티커 20(우체국 8개 순서 그대로 앞) · 누르면 바로 보냄 · 말풍선 없이 크게(56px)
   ⑨ 👫 둘이 방: 서로 My Town 친구(토토·별사탕) → 👫 탭 → 보내기 → 별사탕 탭 빨간 수 1 → 열면 0 · 친구 아닌 콩콩은 목록에 없고 직접 써도 401 · 선생님 chatGet kind d · 7일 지난 글 안 보임
   스크린샷: tools/tests/out/chat753/"""
import asyncio, sys, os, subprocess, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, PORT
from audit_c_acct_mine_stuck import gs
import chat748
from chat748 import device, login
from playwright.async_api import async_playwright

OUTD = OUT + "chat753/"; os.makedirs(OUTD, exist_ok=True)
chat748.ROSTER["t"]["t2"] = {"n": "고래반", "e": "🐳"}
chat748.ROSTER["k"]["r2"]["t"] = "t2"; chat748.ROSTER["k"]["r3"] = {"n": "최콩콩", "t": "t1"}
def kc(): return (db()["db"].get("kchat") or {})
def logq(clear=False):
    st, body = http("GET", "/log?full=1" + ("&clear=1" if clear else "")); return json.loads(body)["list"]
async def uid(pg): return await pg.evaluate("()=>(JSON.parse(localStorage.getItem('hyeng_acct')||'{}')||{}).uid")

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"},
            {"id": "byul", "n": "별사탕", "t": "t2", "rid": "r2", "bd": "141201"}, {"id": "kong", "n": "콩콩", "t": "t1", "rid": "r3", "bd": "150511"}]})
        assert r.get("ok") and r.get("made") == 3, r
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
            actx, A = await device(br, errs, "A", 820, 1180); await login(A, "toto", "150309")
            bctx, B = await device(br, errs, "B"); await login(B, "byul", "141201")
            for pg in (A, B): await pg.evaluate("()=>{ localStorage.setItem('hyeng_chat_ok','1'); }")
            ua, ub = await uid(A), await uid(B)
            # ── ① 부하 ──
            await A.evaluate("()=>{ show('scStart'); }"); await A.wait_for_timeout(400)
            await A.evaluate("()=>HYCHAT.peek()"); await A.wait_for_timeout(400)
            logq(True)
            await A.evaluate("()=>HYCHAT.peek()"); await A.wait_for_timeout(300); await A.evaluate("()=>HYCHAT.peek()"); await A.wait_for_timeout(300)
            L = [x for x in logq(True) if x["m"] == "GET" and x["p"].startswith("/kchat/a/") and x["who"] == ua]
            ok(len(L) == 2 and all("limitToLast" in x["q"] for x in L) and all(x["b"] < 300 for x in L), "① 첫 화면 peek 2번 · 새 글 없음 = 마지막 1개만 %s" % [(x["q"], x["b"]) for x in L])
            ok(await B.evaluate("()=>HYCHAT.send('안녕 토토!')"), "① 별사탕 보내기")
            await A.wait_for_timeout(300); await A.evaluate("()=>HYCHAT.peek()"); await A.wait_for_timeout(500)
            L = [x for x in logq(True) if x["m"] == "GET" and x["p"].startswith("/kchat/a/") and x["who"] == ua]
            ok(len(L) == 2, "① 새 글이 오면 peek = 1개 + 10개 (%d번)" % len(L))
            k = kc(); last = (k.get("last") or {}).get(ub)
            ok(isinstance(last, (int, float)) and last > 0, "① 보내기 = 큰 방 글 + /kchat/last/<나>(서버 시각) 한 번에 (PATCH)")
            await B.evaluate("()=>HYCHAT.onPut(true)"); await B.wait_for_timeout(400)
            PO = [x for x in logq(True) if x["p"].startswith("/kchat/on/")]
            ok(PO and all("print" in x["q"] and x["b"] == 0 for x in PO if x["m"] == "PUT"), "① 친구 상태 쓰기 = print=silent (응답 0B) %s" % [(x["m"], x["q"], x["b"]) for x in PO])
            await B.evaluate("()=>HYCHAT.open()"); await B.wait_for_timeout(1500)
            G1 = [x for x in logq(True) if x["m"] == "GET" and x["p"].startswith("/kchat/a/") and x["who"] == ub]   # 별사탕 기기만 (토토 첫 화면 peek 는 빼고)
            ok(G1 and "limitToLast" in G1[0]["q"], "① 창 열기(실시간 없음) = 처음 limitToLast 30 %s" % [x["q"] for x in G1])
            await B.wait_for_timeout(10600)
            G2 = [x for x in logq(True) if x["m"] == "GET" and x["p"].startswith("/kchat/a/") and x["who"] == ub]
            ok(G2 and all("startAt" in x["q"] for x in G2), "① 10초 뒤 = 「마지막 키 다음」 새 글만(startAt) %s" % [x["q"] for x in G2])
            await B.evaluate("()=>HYCHAT.close()")
            # ── ② 🔒 수업 중 잠금 ──
            await A.evaluate("()=>FB.set('/hy/roster/now', {t:'t1', at:Date.now(), until:Date.now()+3600e3})")
            await A.evaluate("()=>HYCHAT.cfg(true)"); await A.evaluate("()=>{ const w=document.getElementById('topPl'); if(w) HYCHAT.mount(w); HYCHAT.badge(); }")
            lk = await A.evaluate("()=>HYCHAT.locked()")
            ok(lk and lk.get("t") == "t1" and "돌고래반" in lk.get("tn", ""), "② 토토(돌고래반) = 수업 중 잠금 %s" % lk)
            await A.evaluate("()=>HYCHAT.open()"); await A.wait_for_timeout(900)
            card = await A.evaluate("()=>{ const d=document.getElementById('hyc'), c=document.getElementById('hycLk'); return {lk:d.classList.contains('lk'), t:c?c.innerText:'', list:getComputedStyle(document.getElementById('hycList')).display, inp:getComputedStyle(d.querySelector('.in')).display}; }")
            ok(card["lk"] and "수업 시간" in card["t"] and "돌고래반" in card["t"] and "열려요" in card["t"] and card["list"] == "none" and card["inp"] == "none", "② 잠금 카드(반 · 몇 시) · 글·글 칸 숨김 %s" % card["t"].replace("\n", " "))
            await A.screenshot(path=OUTD + "lock_pad.png")
            ok(not await A.evaluate("()=>HYCHAT.send('수업 중 몰래')") and not await A.evaluate("()=>HYCHAT.send('🐟')"), "② 잠금 중 글·스티커 보내기 막힘")
            await A.evaluate("()=>HYCHAT.close()")
            await B.wait_for_timeout(3100); ok(await B.evaluate("()=>HYCHAT.send('다른 반은 돼요')"), "② 다른 반(별사탕 · 고래반) = 보내기 됨")
            await A.evaluate("()=>{ HYCHAT.S.pk=''; return HYCHAT.peek(); }"); await A.wait_for_timeout(600)
            st = await A.evaluate("()=>{ const b=document.getElementById('hycBtn'); return {un:HYCHAT.S.un, bd:b?b.querySelector('.bd').hidden:null, lk:!!(b&&b.querySelector('.lk')), tip:!!(document.getElementById('hycTip')||{classList:{contains:()=>false}}).classList.contains('on')}; }")
            ok(st["un"] == 0 and st["bd"] in (True, None) and st["lk"] and not st["tip"], "② 잠금 중 빨간 수 0 · 미리보기 없음 · 캡슐 🔒 %s" % st)
            await A.screenshot(path=OUTD + "lock_cap.png")
            # ── ③ 선생님 스위치 끔 ──
            r = gs({"type": "chatCfg", "tk": "TK", "cl": 0}); ok(r.get("ok") and r["cfg"]["cl"] == 0, "③ 선생님 chatCfg cl=0")
            ok(await A.evaluate("()=>HYCHAT.cfg(true).then(()=>!HYCHAT.locked())"), "③ 스위치 끄면 잠금 없음")
            gs({"type": "chatCfg", "tk": "TK", "cl": 1}); await A.evaluate("()=>FB.set('/hy/roster/now', null)"); await A.evaluate("()=>HYCHAT.cfg(true)")
            # ── ④ 🔇 쉬기 ──
            r = gs({"type": "chatMute", "tk": "TK", "uid": ub, "min": 10}); ok(r.get("ok") and r["until"] > 0, "④ 선생님 chatMute 10분")
            await B.evaluate("()=>HYCHAT.open()"); await B.wait_for_timeout(1200)
            mu = await B.evaluate("()=>{ const d=document.getElementById('hyc'); return {mu:d.classList.contains('mu'), t:(document.getElementById('hycMu')||{}).textContent||'', dis:document.getElementById('hycTx').disabled}; }")
            ok(mu["mu"] and "까지" in mu["t"] and "쉬게" in mu["t"] and mu["dis"], "④ 별사탕 「🔇 … 까지」 · 글 칸 막힘 %s" % mu)
            await B.screenshot(path=OUTD + "mute_phone.png")
            await B.wait_for_timeout(3100); ok(not await B.evaluate("()=>HYCHAT.send('쉬는 중')"), "④ 쉬는 중 보내기 막힘")
            day = await B.evaluate("()=>HYCHAT.S.day")
            r = await B.evaluate("(d)=>HYCHAT.fb('/kchat/a/'+d+'/'+Date.now().toString(36)+'_zzzzzz', 'PUT', {u:JSON.parse(localStorage.getItem('hyeng_acct')).uid, n:'별사탕', m:'몰래', at:Date.now()})", day)
            ok(not r["ok"] and r["err"] == "deny", "④ 쉬는 중 직접 쓰기 = 규칙 401 %s" % r)
            gs({"type": "chatMute", "tk": "TK", "uid": ub, "min": 0})
            await B.evaluate("()=>HYCHAT.muGet(true)"); await B.wait_for_timeout(3100)
            ok(await B.evaluate("()=>HYCHAT.send('풀렸다!')"), "④ 풀기 → 보내기 됨")
            await B.evaluate("()=>HYCHAT.close()")
            # ── ⑤ 🚩 ──
            await A.evaluate("()=>HYCHAT.open()"); await A.wait_for_timeout(11500)
            ids = await A.evaluate("()=>[...document.querySelectorAll('#hycList .m:not(.me)')].map(e=>e.dataset.id)")
            ok(len(ids) >= 2, "⑤ 토토 창에 별사탕 말 %d개" % len(ids))
            await A.click('#hycList .m[data-id="%s"] .bb' % ids[-1]); await A.wait_for_timeout(300)
            await A.click('#hyc .pop [data-p=rep]'); await A.wait_for_timeout(800)
            r = gs({"type": "chatRep", "tk": "TK"}); ok(r.get("ok") and r.get("n") == 1 and r["list"][0]["kind"] == "a" and r["list"][0]["aid"] == "byul", "⑤ 🚩 → 선생님 chatRep 1 (큰 방 · byul) %s" % {k: r.get(k) for k in ("n",)})
            r2 = gs({"type": "chatRepOk", "tk": "TK", "day": r["list"][0]["day"], "rk": r["list"][0]["key"], "how": "ok"})
            ok(r2.get("ok") and gs({"type": "chatRep", "tk": "TK"}).get("n") == 0, "⑤ ✓ 괜찮아요(chatRepOk) → 목록 0")
            # ── ⑥ 🙈 숨기기 ──
            await A.evaluate("()=>{ window.__w=[]; window.__cb=(v)=>window.__w.push(v.m); HYCHAT.watch(window.__cb); }")
            await A.click('#hycList .m[data-id="%s"] .bb' % ids[-1]); await A.wait_for_timeout(300)
            await A.click('#hyc .pop [data-p=hide]'); await A.wait_for_timeout(400)
            n_after = await A.evaluate("()=>document.querySelectorAll('#hycList .m:not(.me)').length")
            ok(n_after == 0, "⑥ 숨긴 친구 말 = 창에서 없음 (%d)" % n_after)
            await A.evaluate("()=>HYCHAT.close()")
            await B.wait_for_timeout(3100); await B.evaluate("()=>HYCHAT.send('숨겨진 말')"); await A.wait_for_timeout(11000)
            w = await A.evaluate("()=>window.__w")
            ok("숨겨진 말" not in w, "⑥ 마을 콜백(watch)에도 안 감 %s" % w)
            await A.evaluate("()=>{ HYCHAT.unwatch(window.__cb); HYCHAT.S.pk=''; return HYCHAT.peek(); }"); await A.wait_for_timeout(600)
            ok(await A.evaluate("()=>HYCHAT.S.un") == 0, "⑥ 빨간 수에도 안 셈")
            await A.evaluate("()=>HYCHAT.open()"); await A.wait_for_timeout(500); await A.click('#hycTabs [data-c=pro]'); await A.wait_for_timeout(300)
            uh = await A.evaluate("()=>{ const b=document.querySelector('#hyc [data-c=unhide]'); return b && !b.hidden ? b.textContent : ''; }")
            ok("숨긴 친구 1명" in uh and "다시 보기" in uh, "⑥ 📜 약속 카드 「%s」" % uh)
            await A.screenshot(path=OUTD + "promise_unhide.png")
            await A.click('#hyc [data-c=unhide]'); await A.wait_for_timeout(300); await A.click('#hyc [data-c=ok]'); await A.wait_for_timeout(300)
            ok(await A.evaluate("()=>document.querySelectorAll('#hycList .m:not(.me)').length") >= 1, "⑥ 다시 보기 → 별사탕 말이 다시 보임")
            # ── ⑦ 🌟 스티커 ──
            stk = await A.evaluate("()=>HYCHAT.HY_STK")
            ok(len(stk) == 20 and stk[:8] == ["🌟", "💖", "🌈", "🐶", "🍦", "🎉", "🌸", "⚽"] and len(set(stk)) == 20, "⑦ 스티커 20 · 우체국 8개 순서 그대로 앞")
            await A.click('#hyc [data-c=emo]'); await A.wait_for_timeout(300)
            ne = await A.evaluate("()=>document.querySelectorAll('#hyc .em [data-e]').length")
            ok(ne == 20, "⑦ 🌟 판 = 스티커 20 (%d)" % ne)
            await A.screenshot(path=OUTD + "stk_panel.png")
            await A.click('#hyc .em [data-e="🐟"]'); await A.wait_for_timeout(700)
            big = await A.evaluate("()=>{ const e=[...document.querySelectorAll('#hycList .m.me .bb')].pop(); return e ? {t:e.textContent, stk:e.classList.contains('stk'), fs:parseFloat(getComputedStyle(e).fontSize), bg:getComputedStyle(e).backgroundImage+getComputedStyle(e).backgroundColor} : null; }")
            ok(big and big["t"] == "🐟" and big["stk"] and big["fs"] >= 50 and "none" in big["bg"], "⑦ 누르면 바로 보냄 · 말풍선 없이 크게 %s" % big)
            ok(any(v.get("m") == "🐟" for v in ((kc().get("a") or {}).get(day) or {}).values()), "⑦ 서버 글 m = 🐟 (새 칸 없음)")
            await A.screenshot(path=OUTD + "stk_big.png")
            await A.evaluate("()=>HYCHAT.close()")
            # ── ⑨ 👫 둘이 방 ──
            await A.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('AAAA2')); return FB.set('/hy/life/fr/AAAA2', {BBBB3:{n:'별사탕', at:Date.now()}}); }")
            await B.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('BBBB3')); return FB.set('/hy/life/fr/BBBB3', {AAAA2:{n:'토토', at:Date.now()}}); }")
            await B.evaluate("()=>HYCHAT.open()"); await B.wait_for_timeout(500)
            ok(await B.evaluate("()=>!document.querySelector('#hycTabs [data-tab=d]').hidden"), "⑨ 👫 둘이 방 탭 보임")
            await B.click('#hycTabs [data-tab=d]'); await B.wait_for_timeout(1500)
            await A.evaluate("()=>HYCHAT.open()"); await A.wait_for_timeout(500); await A.click('#hycTabs [data-tab=d]'); await A.wait_for_timeout(1500)
            fr = await A.evaluate("()=>[...document.querySelectorAll('#hycDm .fr b')].map(e=>e.textContent)")
            ok(fr == ["별사탕"], "⑨ 토토 👫 목록 = 별사탕 %s" % fr)
            await B.evaluate("()=>HYCHATKIT.showList && HYCHATKIT.friends2(true).then(()=>HYCHATKIT.showList())"); await B.wait_for_timeout(1200)
            await A.screenshot(path=OUTD + "dm_list_pad.png")
            await A.click('#hycDm .fr'); await A.wait_for_timeout(1500)
            ok(await A.evaluate("()=>HYCHATKIT.K.ok===true && !document.getElementById('hycDmTx').disabled"), "⑨ 둘 다 dk → 방 열림 · 글 칸 됨")
            await A.wait_for_timeout(3100); await A.fill('#hycDmTx', '별사탕아 낚시 가자'); await A.click('#hycDm [data-k=go]'); await A.wait_for_timeout(800)
            pair = "~".join(sorted([ua, ub])); dm = ((kc().get("d") or {}).get(pair) or {})
            ok(any(v.get("m") == "별사탕아 낚시 가자" for v in dm.values()) and ((kc().get("dl") or {}).get(ub) or {}).get(pair), "⑨ 둘이 방 글 + 별사탕 알림(dl)")
            await A.screenshot(path=OUTD + "dm_room_pad.png")
            await B.evaluate("()=>{ HYCHAT.tab('a'); HYCHAT.close(); return HYCHAT.dmPeek(true); }"); await B.wait_for_timeout(600)
            ok(await B.evaluate("()=>HYCHAT.S.dun") == 1, "⑨ 별사탕 👫 안 읽음 1")
            await B.evaluate("()=>HYCHAT.open()"); await B.wait_for_timeout(500)
            tb = await B.evaluate("()=>{ const b=document.querySelector('#hycTabs [data-tab=d] .bd'); return b && !b.hidden ? b.textContent : ''; }")
            ok(tb == "1", "⑨ 👫 탭 빨간 수 1 (%s)" % tb)
            await B.click('#hycTabs [data-tab=d]'); await B.wait_for_timeout(1500); await B.click('#hycDm .fr'); await B.wait_for_timeout(1500)
            ok("별사탕아 낚시 가자" in await B.evaluate("()=>document.getElementById('hycDmR').innerText"), "⑨ 별사탕 방에 토토 말")
            await B.evaluate("()=>HYCHAT.dmPeek(true)"); await B.wait_for_timeout(400)
            ok(await B.evaluate("()=>HYCHAT.S.dun") == 0, "⑨ 열면 안 읽음 0")
            await B.screenshot(path=OUTD + "dm_room_phone.png")
            # 친구 아닌 콩콩
            cctx, C = await device(br, errs, "C"); await login(C, "kong", "150511"); await C.evaluate("()=>localStorage.setItem('hyeng_chat_ok','1')")
            uc = await uid(C)
            await C.evaluate("()=>HYCHAT.open()"); await C.wait_for_timeout(400); await C.click('#hycTabs [data-tab=d]'); await C.wait_for_timeout(1500)
            ok(await C.evaluate("()=>document.querySelectorAll('#hycDm .fr').length") == 0, "⑨ 콩콩(친구 아님) 👫 목록 비어 있음")
            r = await C.evaluate("(p)=>HYCHAT.fb('/kchat/d/'+p, 'GET')", pair); ok(not r["ok"] and r["err"] == "deny", "⑨ 콩콩이 남의 둘이 방 읽기 = 401")
            r = await C.evaluate("(p)=>{ const u=JSON.parse(localStorage.getItem('hyeng_acct')).uid; return HYCHAT.fb('/kchat', 'PATCH', {['d/'+p+'/'+Date.now().toString(36)+'_cccccc']:{u, n:'콩콩', m:'끼어들기', at:Date.now()}, ['last/'+u]:{'.sv':'timestamp'}}); }", pair)
            ok(not r["ok"] and r["err"] == "deny", "⑨ 콩콩이 직접 써도 401")
            await cctx.close()
            r = gs({"type": "chatGet", "tk": "TK", "kind": "d", "day": day}); ok(r.get("ok") and len(r["rooms"]) == 1 and r["rooms"][0]["pair"] == pair, "⑨ 선생님 chatGet kind d = 이 방")
            # 7일 지난 글
            old = int(time.time() * 1000) - 8 * 864e5
            http("PUT", "/fb/kchat/d/%s/%s_oldold.json?auth=TESTSECRET" % (pair, format(int(old), "x")), json.dumps({"u": ua, "n": "토토", "m": "아주 옛날 말", "at": old}))
            await B.click('#hycDm [data-k=back]'); await B.wait_for_timeout(800); await B.click('#hycDm .fr'); await B.wait_for_timeout(1500)
            ok("아주 옛날 말" not in await B.evaluate("()=>document.getElementById('hycDmR').innerText"), "⑨ 7일 지난 글 안 보임")
            ok(not errs, "페이지 오류 없음 %s" % errs[:3])
    finally:
        node.terminate()
    print("ALL OK" if not bad else "BAD %d" % len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
