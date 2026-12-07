"""(v751) 👫 친구 상태 · 🏫 학원 패드 채팅 스위치(선생님) · 「새로 열림」 없음 · ⌨️ 자판 A(금테 판 · 여유)
   진짜 Code.gs + 가짜 Firebase(규칙 흉내 — /kchat/on 은 로그인 기기 읽기 · 내 칸만 쓰기) = fake_acct_srv.js · 진짜 서버에는 안 감
   ① B(별) 첫 화면 → /kchat/on/<B> = {s:home, n, tn, f, at} · 유치부 계정은 안 씀
   ② A(토토) Daily 30 → s=d30 · B 가 채팅 창을 열면 「지금 접속한 친구」 얼굴 줄에 토토 📚 Daily 30
   ③ A 가 보낸 말 이름 옆에 📚 Daily 30
   ④ 친구가 My Town(s=town) → 「무엇을 할까요?」 My Town 카드 「👫 친구 1명 놀고 있어요」 · 「🎉 새로 열림」 없음
   ⑤ 2.5분 지난 상태는 안 보임 · 화면을 숨기면 at=0 → 다시 보이면 다시 씀
   ⑥ 규칙 흉내: 남의 칸 못 씀 · 정해진 상태(s) 말고는 못 씀
   ⑦ 선생님 관리 → 👥 아이 계정 → 🏫 학원 패드 보기 → 💬 학원 패드에서 채팅 켜기/끄기 = /hy/acon/pc
   ⑧ 자판 A: 금테 판(모서리 수정·반짝이 없음) · 패드 키 사이 12px 이상 · 넘침 없음"""
import asyncio, sys, os, subprocess, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, typeId, pin, PORT, FBH
from audit_c_acct_mine_stuck import gs, approve, wait_ui, settle
from chat748 import wire, device, login, ROSTER
from playwright.async_api import async_playwright

OUTD = OUT + "chat751/"; os.makedirs(OUTD, exist_ok=True)
def kon(): return ((db()["db"].get("kchat") or {}).get("on") or {})
async def uid(pg): return await pg.evaluate("()=>(JSON.parse(localStorage.getItem('hyeng_acct')||'{}')||{}).uid")
async def tok(pg): return await pg.evaluate("()=>(JSON.parse(localStorage.getItem('hyeng_acct')||'{}')||{}).tok")

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"},
            {"id": "byul", "n": "별", "t": "t1", "rid": "r2", "bd": "141201"}, {"id": "sprout", "n": "새싹이", "t": "t9", "rid": "r9", "bd": "200101"}]})
        assert r.get("ok") and r.get("made") == 3, r
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})
            # ── ⑧ 자판 A (로그인 전 화면) ──
            kctx, K = await device(br, errs, "K", 820, 1180)
            await K.click('#acctUI [data-s=home] .acGold'); await K.wait_for_timeout(300); await typeId(K, "toto"); await K.click("#acIdNext"); await K.wait_for_timeout(700)
            kb = await K.evaluate("""()=>{ const S=document.querySelector('#acctUI [data-s=pw]'), T=S.querySelector('.acTray'), a=S.querySelector('[data-k=a]').getBoundingClientRect(), b=S.querySelector('[data-k=b]').getBoundingClientRect();
                return {cr:T.querySelectorAll('.cr,.spk').length, ttl:(T.querySelector('.ttl')||{}).textContent||'', gap:Math.round(b.left-a.right), k:Math.round(a.width), over:S.scrollHeight>S.clientHeight+1, mid:S.classList.contains('mid')}; }""")
            ok(kb["cr"] == 0 and "비밀 주문" in kb["ttl"] and kb["gap"] >= 12 and 52 <= kb["k"] <= 66 and not kb["over"], "⑧ 자판 A: 금테 판(수정·반짝이 없음) · 키 사이 %spx · 키 %spx · 넘침 없음 %s" % (kb["gap"], kb["k"], kb))
            await K.screenshot(path=OUTD + "kb_pad.png"); await kctx.close()
            # ── ① B 첫 화면 ──
            bctx, B = await device(br, errs, "B")
            await login(B, "byul", "141201"); await B.evaluate("()=>{ localStorage.setItem('hyeng_chat_ok','1'); }"); await B.wait_for_timeout(1200)
            ub = await uid(B); o = kon().get(ub) or {}
            ok(o.get("s") == "home" and o.get("n") == "별" and o.get("tn") == "돌고래반" and isinstance(o.get("f"), int) and o.get("at", 0) > 0, "① B 첫 화면 → /kchat/on/<B> = 쉬는 중(home) · 이름 · 반 · 얼굴 %s" % o)
            # ── ② A Daily 30 ──
            actx, A = await device(br, errs, "A", 820, 1180)
            await login(A, "toto", "150309"); await A.wait_for_timeout(800)
            ua = await uid(A)
            ok((kon().get(ua) or {}).get("s") == "home", "② A 로그인 → 쉬는 중")
            await A.evaluate("()=>{ const s=Study.load(); s.book='g34'; try{ Study.save(s); }catch(e){} StudyUI.open(); }"); await A.wait_for_timeout(1200)
            await A.evaluate("()=>HYCHAT.onPut()"); await A.wait_for_timeout(700)
            ok((kon().get(ua) or {}).get("s") == "d30" and await A.evaluate("()=>HYCHAT.stNow()") == "d30", "② A Daily 30 → s=d30 (%s)" % (kon().get(ua) or {}).get("s"))
            await B.evaluate("()=>HYCHAT.open()"); await B.wait_for_timeout(2000)
            st = await B.evaluate("()=>({t:(document.getElementById('hycOn')||{}).innerText||'', n:document.querySelectorAll('#hycOn .pc').length})")
            ok(st["n"] == 1 and "토토" in st["t"] and "Daily 30" in st["t"] and "1명" in st["t"], "② B 채팅 창 = 「지금 접속한 친구 1명」 토토 · Daily 30 (나는 안 보임) %s" % st["t"].replace("\n", " "))
            await B.screenshot(path=OUTD + "b_on.png")
            # ── ③ 이름 옆 상태 ──
            await A.evaluate("()=>HYCHAT.send('공부 중이야 📚')"); await B.wait_for_timeout(5000)
            em = await B.evaluate("()=>[...document.querySelectorAll('#hycList .m:not(.me) .n em')].map(e=>e.textContent)")
            ok(any("Daily 30" in e for e in em), "③ A 가 보낸 말 이름 옆 📚 Daily 30 %s" % em)
            await B.evaluate("()=>HYCHAT.close()")
            # ── ④ My Town 카드 ──
            now = int(time.time() * 1000)
            st1, _ = http("PUT", "/fb/kchat/on/k_town1.json?auth=TESTSECRET", json.dumps({"n": "하늘", "tn": "돌고래반", "f": 3, "s": "town", "at": now}))
            st2, _ = http("PUT", "/fb/kchat/on/k_old1.json?auth=TESTSECRET", json.dumps({"n": "옛친구", "tn": "돌고래반", "f": 2, "s": "town", "at": now - 200000}))
            await A.evaluate("()=>{ try{ StudyUI.close(); }catch(e){} show('scStart'); }"); await A.wait_for_timeout(500)
            await A.click("#btnGo"); await A.wait_for_timeout(1800)
            tc = await A.evaluate("()=>{ const t=document.querySelector('#selRule .c-town'); return {t:t?t.innerText:'', g:t && t.querySelector('.hycTown') ? t.querySelector('.hycTown').textContent : ''}; }")
            ok("친구 1명 놀고 있어요" in tc["g"] and "새로 열림" not in tc["t"], "④ 「무엇을 할까요?」 My Town 카드 = 👫 친구 1명 (2.5분 지난 친구는 안 셈) · 「새로 열림」 없음 %s" % tc)
            await A.screenshot(path=OUTD + "a_menu.png")
            fr = await A.evaluate("()=>HYCHAT.friends().map(v=>v.n+':'+v.s)")
            ok("하늘:town" in fr and not any("옛친구" in x for x in fr) and "별:home" in fr, "⑤ 친구 목록 = 2.5분 안만 %s" % fr)
            # ── ⑤ 숨기면 at=0 → 다시 ──
            await A.evaluate("()=>{ Object.defineProperty(document, 'hidden', {configurable:true, get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); }"); await A.wait_for_timeout(800)
            ok((kon().get(ua) or {}).get("at") == 0, "⑤ 화면 숨기면 내 상태 at=0 (%s)" % (kon().get(ua) or {}).get("at"))
            await A.evaluate("()=>{ Object.defineProperty(document, 'hidden', {configurable:true, get:()=>false}); document.dispatchEvent(new Event('visibilitychange')); }"); await A.wait_for_timeout(900)
            ok((kon().get(ua) or {}).get("at", 0) > 0 and (kon().get(ua) or {}).get("s") == "home", "⑤ 다시 보이면 다시 씀 (무엇을 할까요? = 쉬는 중) %s" % kon().get(ua))
            # ── ⑥ 규칙 흉내 ──
            ta = await tok(A)
            s6a, _ = http("PUT", "/fb/kchat/on/%s.json?auth=%s" % (ub, ta), json.dumps({"n": "별", "s": "town", "at": now}))
            s6b, _ = http("PUT", "/fb/kchat/on/%s.json?auth=%s" % (ua, ta), json.dumps({"n": "토토", "s": "hack", "at": now}))
            s6c, _ = http("PUT", "/fb/kchat/on/%s.json?auth=%s" % (ua, ta), json.dumps({"n": "토토", "s": "run", "at": now, "x": 1}))
            ok(s6a == 401 and s6b == 401 and s6c == 401, "⑥ 남의 칸 · 이상한 상태 · 모르는 칸 = 못 씀 (%s %s %s)" % (s6a, s6b, s6c))
            # ── ① 유치부 ──
            sctx, Sp = await device(br, errs, "S", 820, 1180)
            await login(Sp, "sprout", "200101"); await Sp.wait_for_timeout(1500); us = await uid(Sp)
            ok(us and us not in kon(), "① 유치부 계정은 친구 상태를 안 씀")
            await sctx.close()
            # ── ⑦ 선생님 스위치 ──
            tctx = await br.new_context(viewport={"width": 1100, "height": 900}); tp = await tctx.new_page(); tp.on("pageerror", lambda e: errs.append("T " + str(e)))
            await tp.add_init_script("window.HY_FB_LOCAL=1"); await boot(tp); await wire(tp)
            await tp.evaluate("""(R)=>FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>FB.set('/hy/acon', {on:1})).then(()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'TK'); localStorage.setItem('hyeng_teacher_dev','1'); })""", ROSTER)
            await tp.reload(); await tp.wait_for_timeout(2000)
            await tp.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); Admin.open(); }"); await tp.wait_for_timeout(800)
            await tp.evaluate("()=>{ const b=document.querySelector('#shAdmin [data-ad=tab][data-t=class]'); if(b) b.click(); }"); await tp.wait_for_timeout(1500)
            await tp.click("#acAdm [data-acx=pads]"); await tp.wait_for_timeout(1500)
            t0 = await tp.evaluate("()=>(document.querySelector('#acAdm .acPads')||{}).innerText||''")
            ok("학원 패드에서 채팅" in t0 and "꺼짐" in t0, "⑦ 선생님 🏫 학원 패드 보기 = 「💬 학원 패드에서 채팅 · 꺼짐」 " + t0[:90].replace("\n", " "))
            await tp.click("#acAdm [data-acx=padChat]"); await tp.wait_for_timeout(900)
            v1 = await tp.evaluate("()=>FB.get('/hy/acon/pc')"); t1 = await tp.evaluate("()=>(document.querySelector('#acAdm .acPads')||{}).innerText||''")
            ok(v1 == 1 and "켜짐" in t1 and await tp.evaluate("()=>FB.get('/hy/acon/on')") == 1, "⑦ 켜기 → /hy/acon/pc = 1 (계정 켜짐 on 은 그대로) %s" % v1)
            await tp.screenshot(path=OUTD + "teacher.png")
            await tp.click("#acAdm [data-acx=padChat]"); await tp.wait_for_timeout(900)
            ok(await tp.evaluate("()=>FB.get('/hy/acon/pc')") == 0, "⑦ 끄기 → 0")
            await tctx.close(); await actx.close(); await bctx.close()
    finally:
        node.kill()
    re_ = real_errs(errs); ok(not re_, "페이지 오류 없음 " + str(re_[:3]))
    print("FAIL " + str(len(bad)) if bad else "ALL OK"); sys.exit(1 if bad else 0)

if __name__ == "__main__": asyncio.run(main())
