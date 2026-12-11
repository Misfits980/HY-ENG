"""(v749) 🏫 학원 패드 얼굴 로그인 — 사용자: 「공용패드에선 얼굴로 하고 비밀번호고 · 아이들 실제 계정은 아이들만의 패드에서 하는 거잖아」
   진짜 Code.gs(서버 v32 · 가짜 시트) + 가짜 Firebase(규칙 흉내) = fake_acct_srv.js · 진짜 서버에는 안 감
   ① 선생님: 예전 공용 패드(「한양패드1」 · 🧸 주인 새싹이 · 💎 777)에서 「학원 패드로 등록」 → 패드 기록 서버에 맡김(/hy/move/pad_<기기> · 주인 것 /hy/move/r9) · 패드 비움 · 이름 고르기 아님
   ② 첫 화면 = 🏫 반 칩 → 얼굴(게임 이름) · 휴대폰·패드 사진 · 「건너뛰기」 없음
   ③ 얼굴 → 비밀번호만(◀ 얼굴) → 선생님 승인 없이 들어감 · 캡슐 「🚪 다 했어요」 · 계정 목록(넷플릭스)에 안 남음
   ④ 다 했어요 → 저장 ✅ → 서버 기록 · /kdev 에서 패드 빠짐 · 패드 비움 → 3초 뒤 다음 친구(반 → 얼굴)
   ⑤ 10분(시험은 짧게) 안 만지면 「⏰ 아무도 없나요?」 10초 → 저절로 다 했어요
   ⑥ 🧸 주인(유치부 새싹이) 처음 로그인 = 맡긴 주인 패드 기록(💎 777)으로 시작 · 한 번만(done)
   ⑦ 얼굴 번호 = 서버에 (다음 목록에 내 캐릭터 얼굴)"""
import asyncio, sys, os, subprocess, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, pin, PORT, FBH
from audit_c_acct_mine_stuck import gs, wait_ui, settle
from playwright.async_api import async_playwright

ROSTER = {"k": {"r1": {"n": "김토토", "t": "t1"}, "r2": {"n": "이별", "t": "t1"}, "r9": {"n": "박새싹", "t": "t9"}},
          "t": {"t1": {"n": "돌고래반", "e": "🐬"}, "t9": {"n": "새싹반", "e": "🌱", "g": "k"}}}
OUTD = OUT + "pad749/"; os.makedirs(OUTD, exist_ok=True)

async def wire(pg):
    async def gsr(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev") or p.startswith("/kchat")): return await r.fallback()
        path, _, q = p.partition("?"); q = "&".join(x for x in q.split("&") if x.startswith("auth="))
        st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gsr)
    await pg.route(FBH + "/**", fbr)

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
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True); P = await ctx.new_page()
            P.on("pageerror", lambda e: errs.append("P " + str(e)))
            await P.add_init_script("window.HY_FB_LOCAL=1; window.HY_CHAT_POLL=1; window.HY_CHAT_NIGHT=false;"); await boot(P); await wire(P)
            # ── ① 예전 공용 패드 (이름 「한양패드1」 · 🧸 주인 새싹이 · 주인 💎 777 · 다른 아이 수업 칸 @r1) ──
            await P.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})])).then(()=>{
                localStorage.setItem('hyeng_nick','한양패드1'); localStorage.setItem('hyeng_tag','0003');
                localStorage.setItem('hyeng_pad_owner', JSON.stringify({k:'r9', n:'새싹이', t:'t9', at:Date.now()}));
                localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:777, earned:900, log:[]}));
                localStorage.setItem('hyeng_dex_v1@r1', '{"cat":1}'); localStorage.setItem('hyeng_sound_v1', '{"m":0.3}'); })""", ROSTER)
            await P.reload(); await P.wait_for_timeout(2200)
            st = await P.evaluate("()=>({shared:Kid.shared(), pad:!!Kid.acPad(), usable:Acct.usable(), ui:(document.querySelector('#acctUI.on .acS.on')||{dataset:{}}).dataset.s||''})")
            ok(st["shared"] and not st["pad"] and not st["usable"], "① 등록 전 = 예전 공용 패드(이름 고르기) %s" % st)
            dev = await P.evaluate("()=>Online.dev()")
            r = await P.evaluate("()=>hyPadReg('TK', '한양패드1')")
            ok(r.get("ok") and r.get("owner") == "새싹이", "① 「학원 패드로 등록」 %s" % r)
            mv = await P.evaluate("(d)=>FB.ready().then(()=>Promise.all([FB.get('/hy/move/pad_'+d.toLowerCase()), FB.get('/hy/move/r9')]))", dev)
            allp = json.loads(mv[0]["d"])["data"] if mv[0] else {}; own = json.loads(mv[1]["d"])["data"] if mv[1] else {}
            ok("hyeng_dex_v1@r1" in allp and "hyeng_wallet_v1" in allp, "① 패드 기록 통째로 서버에 맡김 (/hy/move/pad_기기)")
            ok('"gems":777' in own.get("hyeng_wallet_v1", ""), "① 🧸 주인 새싹이 기록 → /hy/move/r9 (💎 777)")
            ls = await P.evaluate("()=>{ const o={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); o[k]=1; } return o; }")
            ok("hyeng_wallet_v1" not in ls and "hyeng_dex_v1@r1" not in ls and "hyeng_pad_owner" not in ls and "hyeng_nick" not in ls and "hyeng_sound_v1" in ls and "hyeng_dev" in ls and "hyeng_acpad" in ls,
               "① 패드 비움 (기기 칸·기기 코드·등록만 남음)")
            pads = gs({"type": "acctPadList", "tk": "TK"}).get("list") or []
            ok(len(pads) == 1 and pads[0]["n"] == "한양패드1", "① 서버 학원 패드 목록 1대")
            # ── ② 첫 화면 = 반 → 얼굴 ──
            await P.goto(ORIGIN + "index.html"); await P.wait_for_timeout(2600)
            s = await wait_ui(P, ("pad",), 20)
            st = await P.evaluate("()=>({shared:Kid.shared(), teacher:Kid.teacher(), pad:Kid.acPad() && Kid.acPad().n, chips:[...document.querySelectorAll('#acCls button')].map(b=>b.textContent), faces:[...document.querySelectorAll('#acPadP [data-pk] b')].map(b=>b.textContent), skip:!!document.querySelector('#acctUI [data-s=pad] [data-go=skip]')})")
            ok(s == "pad" and not st["shared"] and not st["teacher"] and st["pad"] == "한양패드1", "② 켜면 🏫 학원 패드 화면 (공용·선생님 기기 아님) %s" % st)
            ok(len(st["chips"]) == 2 and "돌고래반" in st["chips"][0] and st["faces"] == ["별", "토토"], "② 반 칩 2 · 돌고래반 얼굴 = 별 · 토토 (게임 이름 · 실제 이름 아님) %s" % st)
            ok(not st["skip"], "② 「로그인 없이」 단추 없음")
            ok(await P.evaluate("()=>HYNOW.who()") is None, "② (v753 P1-B) 로그인 전 학원 패드 = 🟢 지금 접속(/hy/now) 안 씀")
            await P.screenshot(path=OUTD + "pad_820.png")
            await P.click('#acCls button:nth-child(2)'); await P.wait_for_timeout(250)
            ok(await P.evaluate("()=>[...document.querySelectorAll('#acPadP [data-pk] b')].map(b=>b.textContent)") == ["새싹이"], "② 새싹반 칩 → 새싹이")
            await P.set_viewport_size({"width": 390, "height": 844}); await P.wait_for_timeout(300); await P.screenshot(path=OUTD + "pad_390.png")
            ov = await P.evaluate("()=>{ const W=innerWidth; return [...document.querySelectorAll('#acctUI [data-s=pad] button')].filter(b=>{ const r=b.getBoundingClientRect(); return r.width && (r.right>W+1 || r.left<-1) && !b.closest('#acCls'); }).length; }")
            ok(ov == 0, "② 휴대폰 폭에서 밖으로 나가는 단추 없음")
            await P.set_viewport_size({"width": 820, "height": 1180}); await P.wait_for_timeout(200)
            await P.click('#acCls button:nth-child(1)'); await P.wait_for_timeout(200)
            # ── ③ 얼굴 → 비밀번호만 → 승인 없이 ──
            await P.click('#acPadP [data-pk="toto"]'); await P.wait_for_timeout(400)
            pw = await P.evaluate("()=>({s:(document.querySelector('#acctUI .acS.on')||{dataset:{}}).dataset.s, n:document.getElementById('acPwName').textContent, back:document.getElementById('acPwBack').textContent})")
            ok(pw["s"] == "pw" and pw["n"] == "토토" and "얼굴" in pw["back"], "③ 얼굴 → 비밀번호 화면 (토토 · ◀ 얼굴) %s" % pw)
            ok("생일" not in await P.evaluate("()=>document.querySelector('#acctUI [data-s=pw]').innerText"), "③ 비밀번호 화면에 「생일」 글자 없음")
            await P.screenshot(path=OUTD + "pw_820.png")
            await pin(P, "150309")
            s = await wait_ui(P, ("wait", "mine", "wel", ""), 30)
            ok(s in ("wel", ""), "③ 선생님 승인 없이 들어감 (%s)" % s)
            if s == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(500)
            await settle(P, 800); await P.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
            st = await P.evaluate("()=>({on:Acct.on(), nick:localStorage.getItem('hyeng_nick'), done:!!document.querySelector('#topPl #acDone'), list:Acct.list().length, idle:HYPAD.Idle.on})")
            ok(st["on"] and st["nick"] == "토토" and st["done"] and st["list"] == 0 and st["idle"], "③ 로그인 · 캡슐에 「🚪 다 했어요」 · 계정 목록에 안 남음 · 10분 시계 켜짐 %s" % st)
            hw = await P.evaluate("()=>HYNOW.who()")
            ok(hw and hw.get("id") == "r1" and hw.get("n") == "토토" and hw.get("t") == "t1", "③ (v753 P1-B) 🟢 지금 접속 = 로그인한 아이 id(명단 r1 · HyDay 와 같음) %s" % hw)
            await P.wait_for_timeout(1200)
            ok(not await P.evaluate("()=>!!document.getElementById('hycBtn') || HYCHAT.can()"), "③ (v751) 학원 패드 채팅 = 기본 끔 (선생님이 안 켜면 💬 없음)")
            await P.evaluate("()=>FB.update('/hy/acon', {pc:1}).then(()=>HYCHAT.padCfg()).then(()=>HYCHAT.mount(document.getElementById('topPl')))")
            for _ in range(10):
                if await P.evaluate("()=>!!document.getElementById('hycBtn')"): break
                await P.wait_for_timeout(300)
            ok(await P.evaluate("()=>!!document.querySelector('#topPl #hycBtn') && HYCHAT.can()"), "③ (v751) 선생님이 켜면(/hy/acon/pc) 캡슐에 💬 · 새로고침·boot 없이 (반 정보 HyBoss)")
            await P.screenshot(path=OUTD + "start_820.png")
            L = gs({"type": "acctList", "tk": "TK"}).get("list") or []; T = next(x for x in L if x["id"] == "toto")
            ok(any("한양패드1" in d["n"] for d in T["devs"]), "③ 토토 기기 목록 = 🏫 한양패드1")
            # 💎 벌기 + 캐릭터 고르기
            await P.evaluate("()=>{ const W=JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{\"gems\":0,\"earned\":0,\"log\":[]}'); W.gems=(W.gems|0)+55; W.earned=(W.earned|0)+55; localStorage.setItem('hyeng_wallet_v1', JSON.stringify(W)); const S=JSON.parse(localStorage.getItem('hyeng_setup_v1')||'{}'); S.char='cat'; localStorage.setItem('hyeng_setup_v1', JSON.stringify(S)); }")
            await P.evaluate("()=>HYPAD.Acct.face()"); await P.wait_for_timeout(600)
            # ── ④ 다 했어요 ──
            await P.click('#acDone'); await P.wait_for_timeout(300)
            ok(await P.evaluate("()=>!!document.querySelector('#acPop [data-pop=bye]')"), "④ 「다 했어요」 → 한 번 묻기 (👋 네, 다 했어요 · ◀ 더 할래요)")
            rw = await P.evaluate("()=>[...document.querySelectorAll('#acPop .rw > div')].map(d=>d.innerText.replace(/\\s+/g,' '))")
            ok(len(rw) == 3 and "toto" in rw[0] and "한양패드1" in rw[2] and "다 하면 나가요" in rw[2], "④ 계정 카드 = 아이디 toto · 🏫 한양패드1 · 다 하면 나가요 %s" % rw)
            await P.screenshot(path=OUTD + "bye_ask_820.png")
            await P.click('#acPop [data-pop=bye]'); await P.wait_for_timeout(1200)
            by = await P.evaluate("()=>({s:(document.querySelector('#acctUI .acS.on')||{dataset:{}}).dataset.s, t:document.getElementById('acByeT').textContent, h:document.getElementById('acByeH').textContent})")
            ok(by["s"] == "bye" and "토토" in by["t"] and "저장했어요" in by["h"], "④ 👋 잘 했어요 · 저장했어요 ✅ %s" % by)
            await P.screenshot(path=OUTD + "bye_820.png")
            D = db()["db"]; uid = T["uid"]
            main_d = json.loads(((D.get("kacct") or {}).get(uid) or {}).get("main", {}).get("d", "{}")).get("data", {})
            ok('"gems":55' in main_d.get("hyeng_wallet_v1", ""), "④ 서버 토토 기록에 💎 55")
            ok(not ((D.get("kdev") or {}).get(uid) or {}).get(dev), "④ /kdev 에서 패드 빠짐 (패드에 남은 출입증 못 씀)")
            await P.wait_for_timeout(3200); await settle(P, 800)
            s = await wait_ui(P, ("pad",), 20)
            st = await P.evaluate("()=>({on:Acct.on(), w:localStorage.getItem('hyeng_wallet_v1'), nick:localStorage.getItem('hyeng_nick')||''})")
            ok(s == "pad" and not st["on"] and not st["w"] and not st["nick"], "④ 3초 뒤 = 다음 친구 화면 · 패드에 토토 기록 없음 %s" % st)
            fst = await P.evaluate("()=>{ const b=document.querySelector('#acPadP [data-pk=toto] i'); return b ? b.getAttribute('style') : ''; }")
            ok("87.5%" in fst, "⑦ 다음 목록 = 토토 얼굴이 고른 캐릭터(🐱 cat) %s" % fst[-40:])
            # ── ⑤ 10분 안 만지면 (시험 = 1.5초) ──
            await P.click('#acPadP [data-pk="byul"]'); await P.wait_for_timeout(300); await pin(P, "141201")
            s = await wait_ui(P, ("wel", ""), 30)
            if s == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(400)
            await settle(P, 600)
            ok(await P.evaluate("()=>Acct.on() && Acct.get().id==='byul'"), "⑤ 별 로그인")
            await P.evaluate("()=>{ window.HY_PAD_IDLE=1500; HYPAD.Idle.last=Date.now()-2000; HYPAD.Idle.tick(); }"); await P.wait_for_timeout(1500)
            ok(await P.evaluate("()=>!!document.getElementById('acIdle')"), "⑤ 「⏰ 아무도 없나요?」 10초 세기")
            await P.screenshot(path=OUTD + "idle_820.png")
            await P.mouse.click(400, 900); await P.wait_for_timeout(300)
            ok(await P.evaluate("()=>!document.getElementById('acIdle') && Acct.on()"), "⑤ 화면을 만지면 계속 (나가지 않음)")
            await P.evaluate("()=>{ HYPAD.Idle.last=Date.now()-2000; HYPAD.Idle.tick(); }"); await P.wait_for_timeout(11500)
            s = await wait_ui(P, ("bye", "pad"), 10)
            ok(s in ("bye", "pad"), "⑤ 10초 지나면 저절로 다 했어요 (%s)" % s)
            await P.wait_for_timeout(3500); await settle(P, 600); s = await wait_ui(P, ("pad",), 20)
            ok(s == "pad" and not await P.evaluate("()=>Acct.on()"), "⑤ 다음 친구 화면")
            # ── ⑥ 🧸 주인 새싹이 처음 로그인 = 맡긴 기록으로 ──
            await P.click('#acCls button:nth-child(2)'); await P.wait_for_timeout(200)
            await P.click('#acPadP [data-pk="sprout"]'); await P.wait_for_timeout(300); await pin(P, "200101")
            await P.wait_for_timeout(2500); await settle(P, 1200)
            s = await wait_ui(P, ("wel", ""), 20)
            if s == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(400)
            st = await P.evaluate("()=>({on:Acct.on(), id:(Acct.get()||{}).id, g:(JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}').gems|0)})")
            ok(st["on"] and st["id"] == "sprout" and st["g"] == 777, "⑥ 🧸 새싹이 = 주인 패드 기록(💎 777)으로 시작 %s" % st)
            mvd = await P.evaluate("()=>FB.get('/hy/move/r9/done')")
            ok(bool(mvd), "⑥ 맡긴 기록은 한 번만 (done)")
            L = gs({"type": "acctList", "tk": "TK"}).get("list") or []; S9 = next(x for x in L if x["id"] == "sprout")
            sm = ((db()["db"].get("kacct") or {}).get(S9["uid"]) or {}).get("main", {})
            ok('"gems":777' in json.loads(sm.get("d", "{}")).get("data", {}).get("hyeng_wallet_v1", ""), "⑥ 서버 새싹이 계정에도 💎 777")
            await P.screenshot(path=OUTD + "owner_820.png")
            ok(not errs, "화면 오류 없음 %s" % errs[:3])
            await br.close()
    finally:
        node.kill()
    print("BAD %d" % len(bad) if bad else "ALL OK"); sys.exit(1 if bad else 0)

asyncio.run(main())
