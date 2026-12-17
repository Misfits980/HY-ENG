"""(v748) 💬 학원 친구들 채팅 · 🔑 영어+숫자 비밀번호 자판 · ⚔️ 주간 보스 카드 자리 · 🏡 My Town 이어짐
   진짜 Code.gs(가짜 시트) + 가짜 Firebase(규칙 흉내 — /kchat 은 로그인 기기만) = fake_acct_srv.js · 진짜 서버에는 안 감
   ① 비밀번호 화면 = 영어+숫자 자판 · 방금 누른 글자 잠깐 · 👁 꾹 보기 · 6글자 전엔 「들어가기」 못 누름 · ⌫ 꾹 = 다 지우기
   ② 로그인한 초등 아이 = 왼쪽 위 캡슐에 💬 (주간 보스 고리 없음) · 보스는 「게임 시작 → 무엇을 할까요?」 아래 카드
   ③ 처음 열면 「채팅 약속」 → 약속하면 열림 · 보내기 → 서버 /kchat/a/<날>/<id> (u · 이름 · 반 이름 · 얼굴)
   ④ 다른 아이(B) = 💬 빨간 수 → 열면 A 말이 보임 · 나쁜 말 *** + 원래 글은 /kchat/r (아이는 못 읽음) · 3초 안에 또 보내면 막힘
   ⑤ A 가 B 말을 꾹 → 🚩 선생님께 알리기 = /kchat/rep · 🙈 숨기기 = 안 보임
   ⑥ 선생님 chatGet = 두 말 · 원래 글 · 신고 1 · 관리 화면 🎯 기록 → 💬 채팅 카드
   ⑦ 유치부 계정 = 💬 없음 · 🔑 비밀번호 바꾸기 없음 · 밤(22~7)엔 읽기만
   ⑧ 🔑 비밀번호 바꾸기(초등) = 지금 → 새(영어+숫자) → 한 번 더 → 서버 v31 · 새 비밀번호로 로그인됨
   ⑨ My Town: 💬 말하기 = 같은 채팅 창 · 학원 채팅 글 → 마을 친구 머리 위 말풍선 · 아래 띠
      (v753) 옛 기기(가볍게 2단계) 마을 = 친구가 낮은 도형 — 학원 채팅 글 말풍선이 그 친구 머리 위에"""
import asyncio, sys, os, subprocess, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, typeId, pin, PORT, FBH
from audit_c_acct_mine_stuck import gs, approve, wait_ui, settle
from playwright.async_api import async_playwright

ROSTER = {"k": {"r1": {"n": "김토토", "t": "t1"}, "r2": {"n": "이별", "t": "t1"}, "r9": {"n": "박새싹", "t": "t9"}},
          "t": {"t1": {"n": "돌고래반", "e": "🐬"}, "t9": {"n": "새싹반", "e": "🌱", "g": "k"}}}
OUTD = OUT + "chat748/"; os.makedirs(OUTD, exist_ok=True)

async def wire(pg):
    async def gsr(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if p.startswith("/hy/roster"):
            path = p.split(".json")[0]; v = ROSTER
            for k in [x for x in path.split("/") if x][2:]: v = (v or {}).get(k)
            return await r.fulfill(status=200, body=json.dumps(v), content_type="application/json")
        if not (p.startswith("/kacct") or p.startswith("/kdev") or p.startswith("/kchat")): return await r.fallback()
        path, _, q = p.partition("?")   # (v754 P4-B) 쿼리(orderBy · limitToLast · startAt · print=silent …)도 그대로 — 가짜 서버가 판정기로 처리 (예전엔 auth 만 넘겨서 limitToLast 가 안 먹었음)
        st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gsr)
    await pg.route(FBH + "/**", fbr)

async def device(br, errs, tag, w=390, h=844):
    ctx = await br.new_context(viewport={"width": w, "height": h}, is_mobile=w < 700, has_touch=True); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    await pg.add_init_script("window.HY_FB_LOCAL=1; window.HY_CHAT_POLL=1; window.HY_CHAT_NIGHT=false;   /* 밤 10시~아침 7시엔 채팅이 쉼 — 시험은 시각과 상관없이 */"); await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    await pg.reload(); await pg.wait_for_timeout(2200)
    return ctx, pg

async def login(pg, acct_id, pw):
    s = await wait_ui(pg, ("home", "who"), 15)
    await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(300)
    await typeId(pg, acct_id); await pg.click("#acIdNext"); await pg.wait_for_timeout(300)
    await pin(pg, pw)
    s = await wait_ui(pg, ("wait", "mine", "wel", ""), 25)
    if s == "wait": approve(acct_id); s = await wait_ui(pg, ("mine", "wel", ""), 40, 500)
    if s == "mine": await pg.click('#acctUI [data-mine=mine]'); s = await wait_ui(pg, ("wel", ""), 25)
    if s == "wel": await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500)
    await settle(pg, 800)
    await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    await pg.evaluate("()=>HYCHAT.boot()"); await pg.wait_for_timeout(700)
    return await ui(pg)

def kchat(): return (db()["db"].get("kchat") or {})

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
            # ── ① 자판 ──
            actx, A = await device(br, errs, "A")
            await A.click('#acctUI [data-s=home] .acGold'); await A.wait_for_timeout(300); await typeId(A, "toto"); await A.click("#acIdNext"); await A.wait_for_timeout(400)
            k = await A.evaluate("()=>{ const K=document.getElementById('acKeys'); return {n:K.querySelectorAll('button[data-k]').length, d:[...K.querySelectorAll('.dg button')].map(b=>b.dataset.k).join(''), go:K.querySelector('[data-k=go]').disabled}; }")
            ok(k["n"] == 39 and k["d"] == "1234567890" and k["go"], "① 비밀번호 = 영어+숫자 자판(숫자 10 · 영어 26 · 보기·지우기·들어가기) · 6글자 전엔 「들어가기」 못 누름 %s" % k)
            await A.click('#acKeys button[data-k="1"]'); await A.click('#acKeys button[data-k="a"]'); await A.wait_for_timeout(120)
            sl = await A.evaluate("()=>{ const S=[...document.querySelectorAll('#acGems .acSl')]; return {ch:S.filter(x=>x.classList.contains('ch')).map(x=>x.textContent), on:document.querySelectorAll('#acGems .acDm.on').length, vis:S.filter(x=>!x.classList.contains('x')).length}; }")
            ok(sl["ch"] == ["a"] and sl["on"] == 2 and sl["vis"] == 6, "방금 누른 글자만 잠깐 보임(a) · 보석 2 · 칸 6 %s" % sl)
            await A.screenshot(path=OUTD + "kb_typing.png")
            await A.wait_for_timeout(800); sl = await A.evaluate("()=>[...document.querySelectorAll('#acGems .acSl.ch')].length"); ok(sl == 0, "0.7초 뒤엔 보석으로 가려짐")
            b = await A.query_selector('#acKeys button[data-k="peek"]'); bb = await b.bounding_box()
            await A.mouse.move(bb["x"] + 20, bb["y"] + 20); await A.mouse.down(); await A.wait_for_timeout(150)
            pk = await A.evaluate("()=>[...document.querySelectorAll('#acGems .acSl.ch')].map(x=>x.textContent).join('')"); await A.mouse.up(); await A.wait_for_timeout(150)
            pk2 = await A.evaluate("()=>[...document.querySelectorAll('#acGems .acSl.ch')].length")
            ok(pk == "1a" and pk2 == 0, "👁 꾹 누르는 동안만 다 보임 (%s)" % pk)
            b = await A.query_selector('#acKeys button[data-k="del"]'); bb = await b.bounding_box()
            await A.mouse.move(bb["x"] + 20, bb["y"] + 20); await A.mouse.down(); await A.wait_for_timeout(800); await A.mouse.up(); await A.wait_for_timeout(200)
            ok(await A.evaluate("()=>document.querySelectorAll('#acGems .acDm.on').length") == 0, "⌫ 꾹(0.6초) = 다 지우기")
            for c in "150309": await A.click('#acKeys button[data-k="%s"]' % c)
            ok(not await A.evaluate("()=>document.querySelector('#acKeys [data-k=go]').disabled"), "6글자 → 「들어가기」 켜짐")
            await A.click('#acKeys button[data-k="go"]')
            s = await wait_ui(A, ("wait", "mine", "wel", ""), 25)
            if s == "wait": approve("toto"); s = await wait_ui(A, ("mine", "wel", ""), 40, 500)
            if s == "mine": await A.click('#acctUI [data-mine=mine]'); s = await wait_ui(A, ("wel", ""), 25)
            if s == "wel": await A.click('#acctUI [data-s=wel] [data-go=done]'); await A.wait_for_timeout(500)
            await settle(A, 800); await A.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }"); await A.evaluate("()=>HYCHAT.boot()"); await A.wait_for_timeout(800)
            ok(await A.evaluate("()=>Acct.on()"), "생일 6자리를 자판으로 → 로그인")
            # ── ② 캡슐 💬 · 보스 카드 ──
            cap = await A.evaluate("()=>{ const w=document.getElementById('topPl'); return {chat:!!(w && w.querySelector('#hycBtn')), boss:!!(w && w.querySelector('#hbBan')), par:(document.getElementById('hbBan')||{parentNode:{}}).parentNode.id||(document.getElementById('hbBan').parentNode.className)}; }")
            ok(cap["chat"] and not cap["boss"], "② 왼쪽 위 캡슐 = 내 얼굴 + 💬 (보스 고리 없음) %s" % cap)
            await A.screenshot(path=OUTD + "start.png")
            await A.click("#btnGo"); await A.wait_for_timeout(900)
            hb = await A.evaluate("()=>{ const h=document.getElementById('hbBan'); return {in:!!h.closest('#scSetup'), wide:h.classList.contains('hbWide'), rule:!!h.closest('#selRule')}; }")
            ok(hb["in"] and hb["wide"] and hb["rule"], "⚔️ 주간 보스 = 「무엇을 할까요?」 안 넓은 카드 %s" % hb)
            await A.evaluate("()=>{ const h=document.getElementById('hbBan'); h._h='t'; h.innerHTML='<span class=\"hbRing\" style=\"--hp:72\"><img src=\"assets/boss/hb1.webp\" alt=\"\"><b class=\"hbChip\">⚔️3</b></span><span class=\"hbW\"><small>⚔️ 이번 주 보스</small><b>슬라임 킹</b><em>남은 체력 72% · ⏰ 2일</em></span><span class=\"hbGo\">도전!<small>남은 공격 3</small></span>'; h.hidden=false; h.classList.add('hot'); }")
            await A.wait_for_timeout(300); await A.screenshot(path=OUTD + "setup_boss.png")
            gb = await A.evaluate("()=>{ const h=document.getElementById('hbBan').getBoundingClientRect(); return {b:Math.round(h.bottom), w:Math.round(h.width), vh:innerHeight, vw:innerWidth}; }")
            ok(gb["w"] > 250 and gb["w"] <= gb["vw"], "보스 카드 폭 %s" % gb)
            await A.click("#btnBack"); await A.wait_for_timeout(500)
            # ── ③ 약속 → 보내기 ──
            await A.click("#hycBtn"); await A.wait_for_timeout(400)
            st = await A.evaluate("()=>{ const d=document.getElementById('hyc'); return {on:d.classList.contains('on'), pro:d.classList.contains('pro')}; }")
            ok(st["on"] and st["pro"], "③ 처음 열면 「채팅 약속」 카드 %s" % st)
            await A.screenshot(path=OUTD + "promise.png")
            await A.click('#hyc [data-c=ok]'); await A.wait_for_timeout(300)
            ok(not await A.evaluate("()=>document.getElementById('hyc').classList.contains('pro')"), "약속할게요 → 채팅이 열림")
            await A.fill("#hycTx", "안녕 친구들! 마이타운 낚시 가자 🎣"); await A.click('#hyc [data-c=go]'); await A.wait_for_timeout(900)
            K = kchat(); day = list((K.get("a") or {}).keys())[0] if K.get("a") else ""; msgs = (K.get("a") or {}).get(day, {})
            m1 = next((v for v in msgs.values() if v.get("m", "").startswith("안녕 친구들")), {})
            ok(m1 and m1.get("n") == "토토" and m1.get("tn") == "돌고래반" and isinstance(m1.get("f"), int) and m1.get("u", "").startswith("k_"), "보낸 말 → 서버 /kchat/a/%s (이름 · 반 이름 · 얼굴 · 계정) %s" % (day, m1))
            ok("안녕 친구들" in await A.evaluate("()=>document.getElementById('hycList').innerText"), "내 화면에도 바로 (오른쪽 노란 말풍선)")
            s, body = http("GET", "/fb/kchat/a/%s.json" % day); ok(s == 401, "출입증 없이 /kchat 못 읽음 (규칙 흉내 %s)" % s)
            await A.click('#hyc [data-c=x]'); await A.wait_for_timeout(300)
            # ── ④ B ──
            bctx, B = await device(br, errs, "B")
            await login(B, "byul", "141201")
            await B.evaluate("()=>HYCHAT.boot()"); await B.wait_for_timeout(1200)
            bd = await B.evaluate("()=>{ const b=document.querySelector('#hycBtn .bd'); return b && !b.hidden ? b.textContent : ''; }")
            ok(bd == "1", "④ B 첫 화면 💬 에 안 읽은 말 1 (%r)" % bd)
            await B.click("#hycBtn"); await B.wait_for_timeout(300); await B.click('#hyc [data-c=ok]'); await B.wait_for_timeout(600)
            t = await B.evaluate("()=>document.getElementById('hycList').innerText")
            ok("안녕 친구들" in t and "토토" in t and "돌고래반" in t, "B 가 열면 A 말이 보임 (이름 · 반)")
            await B.fill("#hycTx", "야 씨발 졌다 내 번호 010-1234-5678"); await B.click('#hyc [data-c=go]'); await B.wait_for_timeout(900)
            K = kchat(); msgs = K["a"][day]; mb = next((kv for kv in msgs.items() if kv[1].get("n") == "별"), None)
            ok(mb and "씨발" not in mb[1]["m"] and "1234" not in mb[1]["m"] and mb[1].get("b") == 1, "나쁜 말·전화번호 *** (보이는 글: %s)" % (mb[1]["m"] if mb else None))
            ok(mb and "씨발" in ((K.get("r") or {}).get(day, {}).get(mb[0], {}).get("m", "")), "원래 글은 /kchat/r 에만 (선생님용)")
            s2, _ = http("GET", "/fb/kchat/r/%s.json" % day); ok(s2 == 401, "아이도 원래 글 칸은 못 읽음 (규칙 흉내)")
            n0 = len(K["a"][day]); await B.fill("#hycTx", "또 말해요"); await B.click('#hyc [data-c=go]'); await B.wait_for_timeout(500)
            ok(len(kchat()["a"][day]) == n0, "3초 안에 또 보내면 막힘 (🐢)")
            await B.screenshot(path=OUTD + "b_chat.png")
            # ── ⑤ A 가 신고 · 숨기기 ──
            await A.click("#hycBtn"); await A.wait_for_timeout(5000)
            row = A.locator('#hycList .m:not(.me)').last
            await row.click(); await A.wait_for_timeout(300)
            ok(await A.evaluate("()=>!!document.querySelector('#hyc .pop')"), "⑤ 친구 말을 누르면 🚩 알리기 · 🙈 숨기기")
            await A.screenshot(path=OUTD + "a_report.png")
            await A.click('#hyc [data-p=rep]'); await A.wait_for_timeout(700)
            rep = (kchat().get("rep") or {}).get(day, {}); ok(mb and mb[0] in rep and len(rep[mb[0]]) == 1, "🚩 → /kchat/rep/<날>/<id>/<A 계정>")
            await row.click(); await A.wait_for_timeout(200); await A.click('#hyc [data-p=hide]'); await A.wait_for_timeout(300)
            ok("010" not in await A.evaluate("()=>document.getElementById('hycList').innerText") and "별" not in await A.evaluate("()=>[...document.querySelectorAll('#hycList .m .n')].map(x=>x.textContent).join(',')"), "🙈 숨기면 그 친구 말이 안 보임")
            await A.click('#hyc [data-c=x]')
            # ── ⑥ 선생님 ──
            T = gs({"type": "chatGet", "tk": "TK", "day": day}); L = T.get("list") or []
            tb = next((x for x in L if x.get("n") == "별"), {})
            ok(T.get("ok") and len(L) == 2 and "씨발" in tb.get("r", "") and tb.get("rep") == 1 and tb.get("aid") == "byul", "⑥ 선생님 chatGet = 두 말 · 원래 글 · 신고 1 · 아이디")
            tctx = await br.new_context(viewport={"width": 1100, "height": 900}); tp = await tctx.new_page(); tp.on("pageerror", lambda e: errs.append("T " + str(e)))
            await tp.add_init_script("window.HY_FB_LOCAL=1"); await boot(tp); await wire(tp)
            await tp.evaluate("""(R)=>FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'TK'); sessionStorage.setItem('hyeng_admin_tab','rec'); localStorage.setItem('hyeng_teacher_dev','1'); })""", ROSTER)
            await tp.reload(); await tp.wait_for_timeout(1800)
            await tp.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); Admin.open(); }"); await tp.wait_for_timeout(900)
            await tp.evaluate("()=>{ const b=document.querySelector('#shAdmin [data-ad=tab][data-t=rec]'); if(b) b.click(); }"); await tp.wait_for_timeout(600)
            await tp.evaluate("()=>{ const b=document.querySelector('#shAdmin [data-ad=v2Rv][data-v=chat]'); if(b) b.click(); }"); await tp.wait_for_timeout(1500)
            at = await tp.evaluate("()=>(document.getElementById('adCh')||{}).innerText||''")
            ok("아이들 채팅" in at and "씨발" in at and "신고 1" in at and "김토토" not in at or "명단" in at, "관리 🎯 기록 → 💬 채팅 카드 (원래 글 · 신고) " + at[:120].replace("\n", " "))
            await tp.screenshot(path=OUTD + "admin.png", full_page=False)
            r = gs({"type": "chatArc", "tk": "TK"}); ok(r.get("ok") and r.get("added") == 0, "📄 시트로: 10분 안 된 말은 아직 안 옮김 %s" % r)
            await tctx.close()
            # ── ⑦ 유치부 · 밤 ──
            kctx, Kp = await device(br, errs, "K")
            await login(Kp, "sprout", "200101"); await Kp.evaluate("()=>HYCHAT.boot()"); await Kp.wait_for_timeout(800)
            kk = await Kp.evaluate("()=>({on:Acct.on(), can:HYCHAT.can(), kin:HYCHAT.kinder(), btn:!!document.getElementById('hycBtn')})")
            ok(kk["on"] and not kk["can"] and kk["kin"] and not kk["btn"], "⑦ 유치부 = 💬 없음 %s" % kk)
            await Kp.click("#acChip"); await Kp.wait_for_timeout(300)
            ok(not await Kp.evaluate("()=>!!document.querySelector('#acPop [data-pop=pw]')"), "유치부 내 계정 카드엔 🔑 비밀번호 바꾸기 없음")
            await kctx.close()
            await B.evaluate("()=>{ window.HY_CHAT_NIGHT=true; HYCHAT.close(); HYCHAT.open(); }"); await B.wait_for_timeout(300)
            ng = await B.evaluate("()=>({d:document.getElementById('hycTx').disabled, n:getComputedStyle(document.querySelector('#hyc .ngt')).display})")
            ok(ng["d"] and ng["n"] != "none", "밤(22~7) = 읽기만 · 🌙 안내 %s" % ng)
            await B.evaluate("()=>{ window.HY_CHAT_NIGHT=false; HYCHAT.close(); }")
            # ── ⑧ 🔑 비밀번호 바꾸기 ──
            await A.click("#acChip"); await A.wait_for_timeout(300)
            ok(await A.evaluate("()=>!!document.querySelector('#acPop [data-pop=pw]')"), "⑧ 초등 내 계정 카드에 🔑 비밀번호 바꾸기")
            await A.screenshot(path=OUTD + "pop_pw.png")
            await A.click('#acPop [data-pop=pw]'); await A.wait_for_timeout(500); ok(await ui(A) == "cp", "→ 비밀번호 바꾸기 화면")
            async def keys(s):
                for c in s: await A.click('#acKeys2 button[data-k="%s"]' % c)
                await A.click('#acKeys2 button[data-k="go"]'); await A.wait_for_timeout(350)
            await keys("150309"); st = await A.evaluate("()=>document.querySelector('#acCpStp .cur').dataset.i"); ok(st == "1", "① 지금 비밀번호 → ② 새 비밀번호")
            await keys("123456"); await A.wait_for_timeout(1300); t = await A.evaluate("()=>document.getElementById('acCpMsg').innerText"); ok("쉬워요" in t or "다른" in t or "새 비밀번호" in t, "쉬운 비밀번호는 기기에서 바로 막음 (%s)" % t)
            await keys("sky2026"); await A.screenshot(path=OUTD + "cp_again.png"); await keys("sky2026"); await A.wait_for_timeout(1200)
            t = await A.evaluate("()=>document.getElementById('acCpMsg').innerText"); ok("바꿨어요" in t, "③ 한 번 더 → 바꿨어요 (%s)" % t)
            r = gs({"type": "acctLogin", "id": "toto", "pw": "sky2026", "dev": "devZZZZ99", "n": "x"}); ok(r.get("ok"), "서버: 새 비밀번호(sky2026)로 로그인 됨 %s" % {k: r.get(k) for k in ("ok", "wait", "err")})
            # ── ⑨ My Town ──
            os.environ["HY_REAL3D"] = "1"   # My Town 은 진짜 3D(소프트웨어 그리기)로
            br3 = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9"})
            hctx = await br3.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True); H = await hctx.new_page(); H.on("pageerror", lambda e: errs.append("H " + str(e)))
            acc = await A.evaluate("()=>localStorage.getItem('hyeng_acct')")
            await H.add_init_script("window.HY_CHAT_POLL=1; window.HY_CHAT_NIGHT=false;"); await boot(H); await wire(H)
            await H.evaluate("(a)=>{ localStorage.setItem('hyeng_acct', a); localStorage.setItem('hyeng_chat_ok','1'); localStorage.setItem('hyeng_chat_team', JSON.stringify({t:'t1', at:Date.now(), v:{n:'돌고래반', e:'🐬'}})); localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO1')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); window.HY_CHAT_POLL=1; }", acc)
            await H.goto(ORIGIN + "proto/house.html")
            for _ in range(60):
                if await H.evaluate("()=>!!window.HOUSE"): break
                await H.wait_for_timeout(500)
            hh = await H.evaluate("()=>({chat:!!window.HYCHAT, can:window.HYCHAT && HYCHAT.can()})")
            ok(hh["chat"] and hh["can"], "⑨ My Town 도 같은 채팅(chat.js) · 로그인 아이 %s" % hh)
            await H.evaluate("()=>HOUSE.vcOpen()"); await H.wait_for_timeout(2500)
            ho = await H.evaluate("()=>({hyc:(document.getElementById('hyc')||{classList:{contains:()=>false}}).classList.contains('on'), old:document.getElementById('vcPane').classList.contains('on'), t:(document.getElementById('hycList')||{}).innerText||''})")
            ok(ho["hyc"] and not ho["old"] and "안녕 친구들" in ho["t"], "💬 말하기 = 같은 학원 채팅 창 (게임에서 한 말이 그대로)")
            await H.screenshot(path=OUTD + "town_chat.png")
            await H.evaluate("()=>HYCHAT.close()")
            fe = await H.evaluate("()=>{ const V=HOUSE.VLN; V.on=true; V.feed=[]; HOUSE.vcHy({u:'k_other', n:'별', c:'BYUL1', m:'낚시터에서 만나!', at:Date.now()}); return document.getElementById('vcFeed').innerText; }")
            ok("낚시터에서 만나" in fe, "학원 채팅 글 → 마을 아래 띠에 (친구가 마을에 보이면 머리 위 말풍선도) " + fe.replace("\n", " "))
            # (v753) 옛 기기(가볍게 2단계) 마을: 친구 = 낮은 도형 · 학원 채팅 글 말풍선이 그 친구 머리 위에 (마을 친구 자리는 서버 대신 바로 넣음)
            await H.evaluate("()=>{ GUARD.setLevel(2); HOUSE.go('village'); }")
            for _ in range(40):
                if await H.evaluate("()=>HOUSE.place()==='village' && HOUSE.VLN.on && !HOUSE.trip().busy"): break
                await H.wait_for_timeout(250)
            await H.evaluate("()=>{ const V=HOUSE.VLN, h=HOUSE.hero().g.position, now=Date.now(); V.tree.BYUL1={i:{n:'별', av:{hat:'cap'}, at:now}, p:[+(h.x+1.2).toFixed(2), +(h.z-0.6).toFixed(2), 0, 'idle', now]}; V.seen.BYUL1=performance.now(); }")
            for _ in range(30):
                if await H.evaluate("()=>!!(HOUSE.VLN.peers.BYUL1 && HOUSE.VLN.peers.BYUL1.lo)"): break
                await H.wait_for_timeout(200)
            await H.evaluate("()=>HOUSE.vcHy({u:'k_other', n:'별', c:'BYUL1', m:'같이 놀자!', at:Date.now()})"); await H.wait_for_timeout(500)
            bb = await H.evaluate("""()=>{ const c=HOUSE.VLN.peers.BYUL1; if(!c) return null; const el=c.say && c.say.el, m=el && /translate\\((-?[\\d.]+)px,\\s*(-?[\\d.]+)px\\)/.exec(el.style.transform||'');
                const v=new THREE.Vector3(); c.g.getWorldPosition(v); v.y+=1.2; v.project(HOUSE.camera); return {lo:!!c.lo, say:!!el, txt:el?el.textContent:'', disp:el?el.style.display:'', by:m?+m[2]:null, hy:Math.round((1-v.y)/2*VH()), feed:document.getElementById('vcFeed').innerText}; }""")
            ok(bool(bb) and bb["lo"] and bb["say"] and "같이 놀자" in bb["txt"] and bb["disp"] != "none" and bb["by"] is not None and bb["by"] <= bb["hy"] + 2 and "같이 놀자" in bb["feed"], "(v753) 옛 기기 마을: 낮은 도형 친구 머리 위에 학원 채팅 말풍선 %s" % bb)
            await H.screenshot(path=OUTD + "town_lo_bubble.png")
            await hctx.close(); await br3.close(); os.environ.pop("HY_REAL3D", None)
            await actx.close(); await bctx.close()
    finally:
        node.kill()
    re_ = real_errs(errs); ok(not re_, "페이지 오류 없음 " + str(re_[:3]))
    print("FAIL " + str(len(bad)) if bad else "ALL OK"); sys.exit(1 if bad else 0)

if __name__ == "__main__": asyncio.run(main())
