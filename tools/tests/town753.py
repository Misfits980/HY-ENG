"""(v754 P4-E·G·H) 🏝 My Town 채팅 쪽 — 진짜 3D(소프트웨어 그리기) · 진짜 Code.gs + 가짜 Firebase(진짜 규칙) = fake_acct_srv.js · 진짜 서버에는 안 감
   ① 📮 토토 → 별사탕(👫 My Town 친구 · 계정 있음): 「✏️ 내 말로 쓰기」/「🧩 영어 문장 만들기」 두 갈래 · 101자는 100에서 자름 · /kchat/m/<별사탕>
      · 나쁜 말 *** + 원래 글은 /kchat/mr(선생님만) · 같은 친구 두 번째는 「오늘 벌써」 · 하루 3통은 두 갈래 합쳐 셈 · 「생일」 문장 없음
   ② 별사탕 받은 편지 = 자유 글 그대로(한글이면 🔊 없음) · ✏️ 답장 → 토토 /kchat/m · 🙈 숨기기(기기에서만) · 선생님 chatGet kind m
   ③ 게스트(계정 없음) = ✏️ 갈래 없음(문장 만들기만)
   ④ 🐣 유치부 계정 = 말하기 판 글 칸 없음 · 스티커 → 큰 방(/kchat/a) · 학원 채팅 글이 마을 띠에 보임
   ⑤ 띠 글씨: 패드 820 ≥ 16px · 휴대폰 ≥ 14px · ⑥ 💬 말하기 빨간 수(HYCHAT.onBadge)
   ⑦ (P7 7-1c) 규칙 걸림 훑기: Firebase 전부 가짜 서버 + 진짜 규칙 → 알려진 것 말고 401 0개 (끝에 401 목록 출력)
   스크린샷: tools/tests/out/town753/"""
import asyncio, sys, os, subprocess, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ["HY_REAL3D"] = "1"
from harness import *
from acct723 import http, db, PORT, FBH
from audit_c_acct_mine_stuck import gs
from playwright.async_api import async_playwright

OUTD = OUT + "town753/"; os.makedirs(OUTD, exist_ok=True)
def kc(): return (db()["db"].get("kchat") or {})
ROSTER = {"k": {"r1": {"n": "김토토", "t": "t1"}, "r2": {"n": "이별", "t": "t2"}, "r9": {"n": "박새싹", "t": "t9"}},
          "t": {"t1": {"n": "돌고래반", "e": "🐬"}, "t2": {"n": "고래반", "e": "🐳"}, "t9": {"n": "새싹반", "e": "🌱", "g": "k"}}}

async def wire_all(pg):
    """시트 서버 → /gs · Firebase 전부 → 가짜 서버(쿼리 그대로 · 진짜 규칙)"""
    async def gsr(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        p = r.request.url[len(FBH):]; path, _, q = p.partition("?")
        if "text/event-stream" in (r.request.headers.get("accept") or ""): return await r.fulfill(status=503, body="{}")
        st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body or "", content_type="application/json")
    await pg.route("https://script.google.com/**", gsr)
    await pg.route(FBH + "/**", fbr)

def login(id_, pw, dev):
    r = gs({"type": "acctLogin", "id": id_, "pw": pw, "dev": dev, "n": "시험 기기"}); assert r.get("ok") and r.get("tok"), r
    a = dict(r.get("acct") or {}); a.update({"uid": r["uid"], "tok": r["tok"], "exp": r["exp"], "dk": dev, "ds": r.get("ds", "")})
    return a

async def house(br, errs, tag, acct, code, team, w=390, h=844, extra=""):
    ctx = await br.new_context(viewport={"width": w, "height": h}, is_mobile=w < 700, has_touch=True); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    await pg.add_init_script("window.HY_CHAT_POLL=1; window.HY_CHAT_NIGHT=false;" + extra); await boot(pg); await wire_all(pg)
    await pg.evaluate("""([a, c, tm])=>{ if(a) localStorage.setItem('hyeng_acct', JSON.stringify(a)); localStorage.setItem('hyeng_chat_ok','1'); localStorage.setItem('hyeng_proto_code', JSON.stringify(c));
        if(tm) localStorage.setItem('hyeng_chat_team', JSON.stringify({t:tm.t, at:Date.now(), v:tm.v})); localStorage.setItem('hyeng_setup_v1', JSON.stringify({name:(a&&a.n)||'손님', char:'hero'})); }""", [acct, code, team])
    await pg.goto(ORIGIN + "proto/house.html")
    for _ in range(80):
        if await pg.evaluate("()=>!!window.HOUSE && !!window.TFAC"): break
        await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1500)
    return ctx, pg

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    try:
        http("PUT", "/fb/hy/roster.json?auth=TESTSECRET", json.dumps(ROSTER))
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"},
            {"id": "byul", "n": "별사탕", "t": "t2", "rid": "r2", "bd": "141201"}, {"id": "sprout", "n": "새싹이", "t": "t9", "rid": "r9", "bd": "200101"}]})
        assert r.get("ok") and r.get("made") == 3, r
        http("PUT", "/fb/hy/acon.json?auth=TESTSECRET", json.dumps({"on": 1, "open": int(time.time() * 1000) + 864e5}))
        gs({"type": "acctOpen", "tk": "TK", "days": 1})
        TO, BY, SP = login("toto", "150309", "devToto01"), login("byul", "141201", "devByul01"), login("sprout", "200101", "devSprt01")
        ut, ub = TO["uid"], BY["uid"]
        for c, u in (("TOTO2", ut), ("BYUL3", ub)): http("PUT", "/fb/kchat/cu/%s.json?auth=TESTSECRET" % c, json.dumps(u))
        now = int(time.time() * 1000)
        http("PUT", "/fb/hy/life/fr/TOTO2.json?auth=TESTSECRET", json.dumps({"BYUL3": {"n": "별사탕", "at": now}}))
        http("PUT", "/fb/hy/life/fr/BYUL3.json?auth=TESTSECRET", json.dumps({"TOTO2": {"n": "토토", "at": now}}))
        async with async_playwright() as p:
            br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
            # ── ① 토토 편지 ──
            actx, A = await house(br, errs, "A", TO, "TOTO2", {"t": "t1", "v": ROSTER["t"]["t1"]})
            sent = await A.evaluate("()=>TFAC.SENT.map(s=>s.join(' '))")
            ok(not any("생일" in s or "birthday" in s.lower() for s in sent) and any("You make me happy!" in s for s in sent), "① 편지 문장에 「생일」 없음 · 「You make me happy!」")
            await A.evaluate("()=>TFAC.openPost('out')"); await A.wait_for_timeout(2500)
            to = await A.evaluate("()=>[...document.querySelectorAll('#tfTo [data-c]')].map(b=>b.dataset.c+':'+b.innerText.replace(/\\s+/g,' '))")
            ok(any(x.startswith("BYUL3:") and "👫" in x for x in to), "① 받는 사람에 👫 My Town 친구 별사탕 %s" % to[:4])
            await A.click('#tfTo [data-c=BYUL3]'); await A.wait_for_timeout(2500)
            two = await A.evaluate("()=>{ const f=document.querySelector('#tfPoB [data-w=free]'), s=document.querySelector('#tfPoB [data-w=sent]'); return {f:!!f && !f.disabled, s:!!s, t:(document.getElementById('tfPoB')||{}).innerText||''}; }")
            ok(two["f"] and two["s"], "① 두 갈래 ✏️ 내 말로 쓰기 · 🧩 영어 문장 만들기 %s" % two["t"][:60].replace("\n", " "))
            await A.screenshot(path=OUTD + "post_two_phone.png")
            await A.click('#tfPoB [data-w=free]'); await A.wait_for_timeout(500)
            long = "별사탕아 오늘 낚시터에서 큰 물고기 잡았어 " * 4
            await A.fill('#tfFx', long[:101]); await A.wait_for_timeout(200)
            ln = await A.evaluate("()=>document.getElementById('tfFx').value.length"); ok(ln <= 100, "① 글 칸 100자까지 (%d)" % ln)
            await A.screenshot(path=OUTD + "post_free_phone.png")
            await A.click('#tfFs [data-st="2"]'); await A.click('#tfPoB [data-send]'); await A.wait_for_timeout(2500)
            box = (kc().get("m") or {}).get(ub) or {}; L = list(box.values())
            ok(len(L) == 1 and len(L[0]["m"]) <= 100 and L[0].get("c") == "TOTO2" and L[0].get("st") == 2 and L[0]["u"] == ut, "① /kchat/m/<별사탕> 자유 편지 1통 (≤100자 · 집 코드 · 스티커)")
            ok("보냈어요" in await A.evaluate("()=>document.getElementById('tfPoB').innerText"), "① 보냈어요 화면")
            await A.evaluate("()=>TFAC.openPost('out')"); await A.wait_for_timeout(2000)
            ok(await A.evaluate("()=>{ const b=document.querySelector('#tfTo [data-c=BYUL3]'); return !!b && b.disabled; }"), "① 같은 친구 두 번째 = 오늘 보냄(막힘)")
            # 나쁜 말 · 하루 3통 — NPC 문장 편지 2통 더 → 3통
            for npc in ("npc:Leo", "npc:Rosa"):
                await A.evaluate("(c)=>{ TFAC.openPost('out'); }", npc); await A.wait_for_timeout(1500)
                await A.evaluate("(c)=>{ const b=document.querySelector('#tfTo [data-c=\"'+c+'\"]'); if(b) b.click(); }", npc); await A.wait_for_timeout(500)
                await A.evaluate("()=>document.querySelector('#tfPoB [data-s=\"3\"]').click()"); await A.wait_for_timeout(300)
                await A.evaluate("""()=>{ const words="Thank you!".split(" "); words.forEach(w=>{ const b=[...document.querySelectorAll('#tfPoB [data-t]')].find(b=>b.textContent===w); if(b) b.click(); }); }""")
                await A.wait_for_timeout(1200); await A.evaluate("()=>{ const b=document.querySelector('#tfPoB [data-send]'); if(b) b.click(); }"); await A.wait_for_timeout(800)
            await A.evaluate("()=>TFAC.openPost('out')"); await A.wait_for_timeout(1500)
            ok("3통 다 보냈어요" in await A.evaluate("()=>document.getElementById('tfPoB').innerText"), "① 하루 3통 = 자유 1 + 문장 2 합쳐 셈")
            # 나쁜 말 (하루 수를 풀고 다시)
            await A.evaluate("()=>{ localStorage.removeItem('hyeng_proto_tfd'); localStorage.removeItem('hyeng_proto_mails'); }")
            await A.wait_for_timeout(3100)
            r = await A.evaluate("(u)=>HYCHAT.mailSend(u, '내 번호는 010-1234-5678 이야 바보', 0, 'TOTO2')", ub)
            box = (kc().get("m") or {}).get(ub) or {}; raw = (kc().get("mr") or {}).get(ub) or {}
            ok(r.get("ok") and r.get("bad") and "***" in r.get("m", "") and any("010" in (v.get("m") or "") for v in raw.values()) and not any("010-1234" in v.get("m", "") for v in box.values()), "① 나쁜 말·전화번호 *** · 원래 글은 /kchat/mr (선생님만)")
            await actx.close()
            # ── ② 별사탕 받은 편지 · 답장 ──
            bctx, B = await house(br, errs, "B", BY, "BYUL3", {"t": "t2", "v": ROSTER["t"]["t2"]}, 820, 1180)
            await B.evaluate("()=>TFAC.openPost('in')"); await B.wait_for_timeout(3000)
            lst = await B.evaluate("()=>[...document.querySelectorAll('#tfPoB [data-m]')].map(b=>b.dataset.m+'|'+b.innerText.replace(/\\s+/g,' '))")
            ok(sum(1 for x in lst if x.startswith("k:") and "토토" in x) == 2, "② 받은 편지에 토토 자유 편지 2통 %s" % lst[:3])
            await B.evaluate("()=>{ const b=[...document.querySelectorAll('#tfPoB [data-m]')].find(b=>b.dataset.m.startsWith('k:') && !/\\*\\*\\*/.test(b.innerText)); (b||document.querySelector('#tfPoB [data-m^=\"k:\"]')).click(); }"); await B.wait_for_timeout(800)
            rd = await B.evaluate("()=>{ const B=document.getElementById('tfPoB'); return {free:(B.querySelector('.free')||{}).textContent||'', say:!!B.querySelector('[data-say]'), reply:!!B.querySelector('[data-reply]'), rep:!!B.querySelector('[data-rep]'), hide:!!B.querySelector('[data-hide]')}; }")
            ok(rd["free"] and not rd["say"] and rd["reply"] and rd["rep"] and rd["hide"], "② 자유 글 그대로 · 한글이라 🔊 없음 · ✏️ 답장 · 🚩 · 🙈 %s" % rd)
            await B.screenshot(path=OUTD + "post_read_pad.png")
            await B.click('#tfPoB [data-reply]'); await B.wait_for_timeout(2500)
            ok(await B.evaluate("()=>{ const f=document.querySelector('#tfPoB [data-w=free]'); return !!f && !f.disabled; }"), "② 답장 = 두 갈래 (✏️ 바로 됨 · 보낸 아이 uid)")
            await B.click('#tfPoB [data-w=free]'); await B.wait_for_timeout(400); await B.fill('#tfFx', 'Thanks Toto! See you at the lake.'); await B.click('#tfPoB [data-send]'); await B.wait_for_timeout(2500)
            tb = list(((kc().get("m") or {}).get(ut) or {}).values())
            ok(len(tb) == 1 and tb[0]["u"] == ub and "Thanks Toto" in tb[0]["m"], "② ✏️ 답장 → /kchat/m/<토토>")
            day = time.strftime("%Y%m%d", time.gmtime(time.time() + 9 * 3600))
            r = gs({"type": "chatGet", "tk": "TK", "day": day, "kind": "m"}); tos = sorted(g["to"] for g in (r.get("rooms") or []))
            ok(r.get("ok") and tos == sorted([ut, ub]), "② 선생님 chatGet kind m = 받은 아이별 2묶음")
            await B.evaluate("()=>TFAC.openPost('in')"); await B.wait_for_timeout(2500)
            await B.evaluate("()=>document.querySelector('#tfPoB [data-m^=\"k:\"]').click()"); await B.wait_for_timeout(500)
            await B.click('#tfPoB [data-hide]'); await B.wait_for_timeout(800)
            n2 = await B.evaluate("()=>document.querySelectorAll('#tfPoB [data-m^=\"k:\"]').length")
            ok(n2 == 1 and len((kc().get("m") or {}).get(ub) or {}) == 2, "② 🙈 숨기기 = 이 기기 목록에서만 빠짐 (서버 편지는 그대로 · 시트 기록)")
            # ── ⑤ 띠 글씨 (패드) · ⑥ 빨간 수 ──
            fs = await B.evaluate("()=>{ const V=HOUSE.VLN; V.on=true; V.feed=[]; HOUSE.vcHy({u:'k_other', n:'콩콩', c:'KONG4', m:'낚시터에서 만나!', at:Date.now()}); const d=document.querySelector('#vcFeed div'); return d ? parseFloat(getComputedStyle(d).fontSize) : 0; }")
            ok(fs >= 16, "⑤ 패드 띠 글씨 %spx ≥ 16" % fs)
            await B.evaluate("()=>{ HYCHAT.S.un=2; HYCHAT.badge(); }"); await B.wait_for_timeout(200)
            bd = await B.evaluate("()=>{ const u=document.querySelector('#ihChat u, #bChat u'); return u && !u.hidden ? u.textContent : ''; }")
            ok(bd == "2", "⑥ 💬 말하기 빨간 수 2 (%s)" % bd)
            await B.screenshot(path=OUTD + "strip_badge_pad.png")
            await bctx.close()
            # ── ③ 게스트 · ⑤ 휴대폰 띠 ──
            gctx, Gp = await house(br, errs, "G", None, "GUES5", None)
            await Gp.evaluate("()=>TFAC.openPost('out')"); await Gp.wait_for_timeout(2000)
            await Gp.evaluate("()=>{ const b=document.querySelector('#tfTo [data-c=\"npc:Leo\"]'); if(b) b.click(); }"); await Gp.wait_for_timeout(500)
            ok(await Gp.evaluate("()=>!document.querySelector('#tfPoB [data-w=free]') && !!document.querySelector('#tfPoB [data-s]')"), "③ 게스트 = ✏️ 갈래 없음 (문장 만들기만)")
            fs = await Gp.evaluate("()=>{ const V=HOUSE.VLN; V.on=true; V.feed=[]; HOUSE.vcHy({u:'k_other', n:'콩콩', c:'KONG4', m:'안녕!', at:Date.now()}); const d=document.querySelector('#vcFeed div'); return d ? parseFloat(getComputedStyle(d).fontSize) : 0; }")
            ok(fs >= 14, "⑤ 휴대폰 띠 글씨 %spx ≥ 14" % fs)
            await gctx.close()
            # ── ④ 유치부 ──
            sctx, S = await house(br, errs, "S", SP, "SPRT6", {"t": "t9", "v": ROSTER["t"]["t9"]}, 820, 1180)
            st = await S.evaluate("()=>({can:HYCHAT.can(), read:HYCHAT.canRead(), k:HYCHAT.kinder()})")
            ok(not st["can"] and st["read"] and st["k"], "④ 유치부 = 채팅 창은 없고 읽기만 %s" % st)
            await S.evaluate("()=>{ GUARD.setLevel(2); HOUSE.go('village'); }")
            for _ in range(80):
                if await S.evaluate("()=>HOUSE.place()==='village' && !HOUSE.trip().busy"): break
                await S.wait_for_timeout(500)
            await S.evaluate("()=>HOUSE.vcOpen()"); await S.wait_for_timeout(800)
            kd = await S.evaluate("()=>{ const b=document.querySelector('#vcPane .vcBox'); return {on:document.getElementById('vcPane').classList.contains('on'), kd:b.classList.contains('kd'), inp:getComputedStyle(document.querySelector('#vcPane .vcIn')).display}; }")
            ok(kd["on"] and kd["kd"] and kd["inp"] == "none", "④ 말하기 판 = 글 칸 없음 (스티커 · 정해진 말) %s" % kd)
            await S.screenshot(path=OUTD + "kinder_pane_pad.png")
            await S.evaluate("()=>{ const b=document.querySelector('#vcEmo [data-e]'); b.click(); }"); await S.wait_for_timeout(1500)
            A_ = (kc().get("a") or {}).get(day) or {}
            ok(any(v.get("u") == SP["uid"] and v.get("m") in ("😀", "😆", "😍", "😢", "😮", "👍", "💖", "🎉") for v in A_.values()), "④ 유치부 스티커 → 큰 방 /kchat/a")
            r = await S.evaluate("()=>HYCHAT.sendK('나는 자유 글')"); ok(r is False, "④ 유치부 자유 글은 안 됨(sendK)")
            await sctx.close()
            # ── ⑦ (P7 7-1c) 규칙 걸림(401) 훑기 — 이 시험은 Firebase 를 모두 가짜 서버(진짜 규칙 판정기)로 보냄 · 알려진 것 말고 0 ──
            st, body = http("GET", "/deny"); dn = json.loads(body).get("deny") or []
            KNOWN = []   # 알려진 거부(일부러 막히는 것)가 생기면 (메서드, 경로 앞부분) 으로 여기에
            un = [d for d in dn if not any(d["m"] == m and d["p"].startswith(p) for m, p in KNOWN)]
            print("401 목록:", json.dumps([(d["m"], d["p"], d.get("who"), d.get("why")) for d in dn][:30], ensure_ascii=False))
            ok(not un, "⑦ 규칙 걸림(401) = 0 (게임·My Town·편지·채팅·유치부 길 · 진짜 규칙) %s" % [(d["m"], d["p"]) for d in un][:6])
            ok(not errs, "페이지 오류 없음 %s" % errs[:3])
    finally:
        node.terminate()
    print("ALL OK" if not bad else "BAD %d" % len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
