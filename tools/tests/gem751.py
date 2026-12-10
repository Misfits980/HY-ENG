"""(v751) 💎 보석 장부 — 서버 계정으로 옮겨 가는 길마다 보석 수가 정확한지 (진짜 Code.gs + 가짜 Firebase 규칙 흉내 · 진짜 서버 안 감)
   사용자(12-07): 「애들 보석 옮겨지는 거 확인 다 한 거야? 오류 없이? 우리 이제 서버로 돌아가는 거라 확인 꼼꼼히」
   ① 개인 패드 A: 로그인 전 기기 기록 💎500 → 처음 로그인 「내 기록 맞아요」 → 서버 💎500
   ② 새 휴대폰 B: 같은 계정 로그인(선생님 승인) → 💎500 받아 옴
   ③ B 에서 +30 → 저장 → A 가 첫 화면으로 오면 받아 옴 → 둘 다 💎530
   ④ 동시에: A +10(저장 전) · B +20 저장 → A 저장 때 부딪힘 → A 것(💎540)은 📦 선생님 맡김 · A 는 서버 것(💎550) → 맡긴 기록에 💎540 이 남음
   ⑤ 학원 패드 P: 등록 → 토토 얼굴 로그인 → 서버 💎550 받아 옴 → 기다리던 수업 선물 🎁💎100 받음(💎650 · 서버 선물 칸 지움) → +25 → 다 했어요 → 서버 💎675 · 패드 비움
   ⑥ 다음 친구 별 = 별 기록(💎0) · 토토 💎 안 보임 · 공용 패드 시절 쌓인 수업 선물 💎500×6 = 💎3000 → 한 번에 💎2000 + 남은 💎1000 은 서버에 남았다가 다음에 (예전엔 넘친 것을 지움) → 다 했어요 💎3007
   ⑦ 휴대폰 B 첫 화면 → 💎675 받아 옴 · A 도 💎675
   ⑧ 학원 패드에서 선생님이 그 기기를 뺌(저장 못 함) → 다 했어요 = 기록을 /hy/move 에 맡기고 비움 → 다시 로그인하면 📦 선생님 맡김(💎3012)
   ⑨ 기기를 잃은 아이(민트): 계정·새 기기 둘 다 비었고 예전 ☁️ 백업 💎880 → 처음 로그인 때 그걸로 시작
   ⑩ 💎 받은 기록(earned)도 같이 · 페이지 오류 없음"""
import asyncio, sys, os, subprocess, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, typeId, pin, PORT, FBH
from audit_c_acct_mine_stuck import gs, approve, wait_ui, settle
from chat748 import wire, device, login, ROSTER
from playwright.async_api import async_playwright

OUTD = OUT + "gem751/"; os.makedirs(OUTD, exist_ok=True)
def srv(uid):
    m = (((db()["db"].get("kacct") or {}).get(uid) or {}).get("main") or {})
    d = json.loads(m.get("d") or "{}").get("data", {}) if m else {}
    W = json.loads(d.get("hyeng_wallet_v1") or "null") or {}
    return {"rev": m.get("rev"), "g": W.get("gems"), "e": W.get("earned"), "sm": (m.get("sm") or {}).get("g")}
async def gems(pg): return await pg.evaluate("()=>({g:Wallet.gems(), e:(JSON.parse(localStorage.getItem('hyeng_wallet_v1')||'{}')||{}).earned|0})")
async def uid(pg): return await pg.evaluate("()=>(JSON.parse(localStorage.getItem('hyeng_acct')||'{}')||{}).uid")
async def home(pg):
    await pg.evaluate("()=>{ try{ StudyUI.close(); }catch(e){} show('scStart'); }"); await pg.wait_for_timeout(300)
async def acct_idle(pg, secs=20):
    """(v753 P0) 계정이 조용해질 때까지 — 켤 때 타이머(1.5초 rev 보기 · 3.2초 선물)가 다 돌았고 · 저장 중이 아니고 · 이 기기 기록이 서버와 같음.
       ⑧ 에서 기기를 빼기 전에 기다림: 로그인 뒤 저절로 하는 저장(Acct.check → 1.5초 뒤 save)이 기기를 뺀 뒤에 돌면
       앱이 먼저 「로그인 풀림」(kicked → 📦 맡기고 비움 · #acPop 닫힘)으로 가서 「👋 네, 다 했어요」 단추가 사라짐 (빠른 기기에서 늘 실패하던 것)"""
    for _ in range(secs * 4):
        if await pg.evaluate("()=>{ try{ return performance.now()>3600 && Acct.on() && !Acct.busy && HYSYNC.same(JSON.parse(localStorage.getItem(HYSYNC.AS)||'{}')); }catch(e){ return false; } }"): return True
        await pg.wait_for_timeout(250)
    return False
async def pull(pg):
    """첫 화면에서 서버 확인 → 다른 기기 기록이면 받아 와서 새로 켬"""
    await home(pg); await pg.evaluate("()=>Acct.check()"); await pg.wait_for_timeout(1500); await settle(pg, 800)
    await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}, {"id": "byul", "n": "별", "t": "t1", "rid": "r2", "bd": "141201"}, {"id": "mint", "n": "민트", "t": "t1", "rid": "r3", "bd": "160505"}]})
        assert r.get("ok") and r.get("made") == 3, r
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})
            # ── ① 개인 패드 A ──
            actx, A = await device(br, errs, "A", 820, 1180)
            await A.evaluate("()=>{ localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:500, earned:600, log:[]})); localStorage.setItem('hyeng_nick','토토'); }")
            await A.reload(); await A.wait_for_timeout(2200)
            ok((await gems(A))["g"] == 500, "① A 로그인 전 기기 💎500")
            await login(A, "toto", "150309"); await A.wait_for_timeout(800)
            U = await uid(A); s = srv(U)
            ok(s["g"] == 500 and s["e"] == 600 and s["sm"] == 500 and (await gems(A))["g"] == 500, "① 처음 로그인 → 서버 💎500 (받은 기록 600 · 요약 sm 500) %s" % s)
            # ── ② 새 휴대폰 B ──
            bctx, B = await device(br, errs, "B")
            await login(B, "toto", "150309"); await B.wait_for_timeout(800)
            ok((await gems(B)) == {"g": 500, "e": 600}, "② 새 휴대폰 B 로그인 → 💎500 받아 옴 %s" % await gems(B))
            # ── ③ B +30 → A 받아 옴 ──
            await B.evaluate("()=>Wallet.addGems(30, '시험')"); r3 = await B.evaluate("()=>Acct.save()")
            s = srv(U); ok(r3 and s["g"] == 530 and s["e"] == 630, "③ B +30 저장 → 서버 💎530 %s" % s)
            await pull(A)
            ok((await gems(A)) == {"g": 530, "e": 630}, "③ A 첫 화면 → 💎530 받아 옴 %s" % await gems(A))
            # ── ④ 동시에 ──
            await A.evaluate("()=>Wallet.addGems(10, '시험 A')"); await B.evaluate("()=>Wallet.addGems(20, '시험 B')")
            await B.evaluate("()=>Acct.save()"); s = srv(U)
            ok(s["g"] == 550, "④ B +20 먼저 저장 → 서버 💎550 %s" % s)
            await home(A); await A.evaluate("()=>Acct.save()"); await A.wait_for_timeout(1500); await settle(A, 800)
            ga = await gems(A); P4 = (((db()["db"].get("kacct") or {}).get(U) or {}).get("park") or {})
            pk = [v for v in P4.values() if v.get("why") == "conflict"]
            pg_ = [json.loads(json.loads(v["d"])["data"].get("hyeng_wallet_v1") or "{}").get("gems") for v in pk]
            ok(ga["g"] == 550 and srv(U)["g"] == 550, "④ A 저장 때 부딪힘 → A 는 서버 것 💎550 %s" % ga)
            ok(540 in pg_, "④ A 에서 번 것(💎540 기록)은 📦 선생님 맡김에 남음 (지워지지 않음) %s" % pg_)
            pl = gs({"type": "acctPark", "tk": "TK", "uid": U}); L4 = pl.get("list") or []
            ok(pl.get("ok") and any(((x.get("sm") or {}).get("g")) == 540 for x in L4), "④ 선생님 📦 맡긴 기록 목록에 💎540 보임 %s" % [((x.get("sm") or {}).get("g"), x.get("why")) for x in L4])
            # ── ⑤ 학원 패드 P ──
            pctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True); P = await pctx.new_page(); P.on("pageerror", lambda e: errs.append("P " + str(e)))
            await P.add_init_script("window.HY_FB_LOCAL=1; window.HY_CHAT_POLL=1;"); await boot(P); await wire(P)
            await P.evaluate("(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))", ROSTER)
            await P.reload(); await P.wait_for_timeout(1800)
            rr = await P.evaluate("()=>hyPadReg('TK', '한양패드1')"); ok(rr.get("ok"), "⑤ 학원 패드 등록 %s" % rr)
            await P.evaluate("()=>FB.set('/hy/gift/r1/g1', {at:Date.now(), from:'수업 레이드', n:'토토', g:100})")
            await P.goto(ORIGIN + "index.html"); await P.wait_for_timeout(2600); await wait_ui(P, ("pad",), 20)
            await P.click('#acPadP [data-pk="toto"]'); await P.wait_for_timeout(300); await pin(P, "150309")
            s5 = await wait_ui(P, ("wel", ""), 30)
            if s5 == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(500)
            await settle(P, 800); await P.wait_for_timeout(5000)   # 켤 때 3.2초 뒤 선물 받기
            await P.evaluate("()=>{ const e=document.getElementById('actNote'); if(e) e.classList.remove('on'); const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
            g5 = await gems(P); gift = await P.evaluate("()=>FB.get('/hy/gift/r1')")
            ok(g5["g"] == 650 and not gift, "⑤ 패드 토토 = 서버 💎550 + 수업 선물 💎100 = 💎650 · 서버 선물 칸 지움 %s · 선물 %s" % (g5, gift))
            await P.evaluate("()=>Wallet.addGems(25, '패드에서')"); await P.wait_for_timeout(300)
            await P.click('#acDone'); await P.wait_for_timeout(300); await P.click('#acPop [data-pop=bye]'); await P.wait_for_timeout(1500)
            s = srv(U); ok(s["g"] == 675 and s["e"] == 775, "⑤ 다 했어요 → 서버 💎675 (550+100+25 · 받은 기록 650+100+25 = 775) %s" % s)
            await P.wait_for_timeout(3200); await settle(P, 800); await wait_ui(P, ("pad",), 20)
            ok(not await P.evaluate("()=>localStorage.getItem('hyeng_wallet_v1')") and not await P.evaluate("()=>Acct.on()"), "⑤ 패드 비움 (토토 💎 기록 없음)")
            # ── ⑥ 다음 친구 별 + 쌓인 수업 선물 💎3000 ──
            await P.evaluate("()=>Promise.all([1,2,3,4,5,6].map(i=>FB.set('/hy/gift/r2/s'+i, {at:Date.now()+i, from:'공용 패드', n:'별', g:500})))")
            await P.click('#acPadP [data-pk="byul"]'); await P.wait_for_timeout(300); await pin(P, "141201")
            s6 = await wait_ui(P, ("wel", ""), 30)
            if s6 == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(500)
            await settle(P, 800); await P.wait_for_timeout(5000)
            g6 = await gems(P); left = await P.evaluate("()=>FB.get('/hy/gift/r2')") or {}
            ok(g6["g"] == 2000 and await P.evaluate("()=>Acct.get().id") == "byul" and sum((v or {}).get("g", 0) for v in left.values()) == 1000, "⑥ 별 = 토토 💎 안 보임 · 선물 한 번에 💎2000 · 남은 💎1000 은 서버에 그대로 %s · 남은 %s" % (g6, {k: v.get("g") for k, v in left.items()}))
            await P.evaluate("()=>{ const e=document.getElementById('actNote'); if(e) e.classList.remove('on'); }")
            await P.evaluate("()=>Gift.recv()"); await P.wait_for_timeout(800); await P.evaluate("()=>{ const e=document.getElementById('actNote'); if(e) e.classList.remove('on'); }")
            g6b = await gems(P); left = await P.evaluate("()=>FB.get('/hy/gift/r2')")
            ok(g6b["g"] == 3000 and not left, "⑥ 다음 받기(1분 뒤) → 남은 💎1000 도 받음 = 💎3000 · 선물 칸 비움 %s" % g6b)
            await P.evaluate("()=>Wallet.addGems(7, '별')"); await P.click('#acDone'); await P.wait_for_timeout(300); await P.click('#acPop [data-pop=bye]'); await P.wait_for_timeout(1500)
            UB = next(x["uid"] for x in gs({"type": "acctList", "tk": "TK"}).get("list") if x["id"] == "byul")
            ok(srv(UB)["g"] == 3007 and srv(U)["g"] == 675, "⑥ 별 다 했어요 → 별 💎3007 · 토토 그대로 💎675 (섞이지 않음) 별 %s" % srv(UB))
            await P.wait_for_timeout(3200); await settle(P, 800); await wait_ui(P, ("pad",), 20)
            # ── ⑧ 서버가 패드를 막음 → 맡기고 비움 ──
            await P.click('#acPadP [data-pk="byul"]'); await P.wait_for_timeout(300); await pin(P, "141201")
            s8 = await wait_ui(P, ("wel", ""), 30)
            if s8 == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(500)
            await settle(P, 800); await P.evaluate("()=>{ const e=document.getElementById('actNote'); if(e) e.classList.remove('on'); }")
            ok((await gems(P))["g"] == 3007, "⑧ 별 다시 로그인 → 💎3007")
            ok(await acct_idle(P), "⑧ 로그인 뒤 저절로 하는 저장까지 끝남 (기기를 빼기 전)")
            await P.evaluate("()=>Wallet.addGems(5, '막히기 전')")
            dk = await P.evaluate("()=>Acct.get().dk"); rd = gs({"type": "acctDev", "tk": "TK", "uid": UB, "dk": dk}); ok(rd.get("ok"), "⑧ 선생님이 별 기기 목록에서 이 패드를 뺌 (acctDev)")
            await P.click('#acDone'); await P.click('#acPop [data-pop=bye]', timeout=5000); await P.wait_for_timeout(2500)   # (v753 P0) 단추가 보이면 바로 (저장 시계 3초 안에)
            mv = await P.evaluate("()=>FB.get('/hy/move/r2')") or {}
            mg = (json.loads(json.loads(mv.get("d") or "{}").get("data", {}).get("hyeng_wallet_v1") or "{}") or {}).get("gems")
            ok(mg == 3012 and not mv.get("done") and srv(UB)["g"] == 3007, "⑧ 저장 못 함(서버가 막음) → 별 기록 💎3012 를 /hy/move/r2 에 맡김 · 서버 계정은 그대로 💎3007 (%s)" % mg)
            await P.wait_for_timeout(3200); await settle(P, 800); await wait_ui(P, ("pad",), 20)
            ok(not await P.evaluate("()=>localStorage.getItem('hyeng_wallet_v1')"), "⑧ 패드는 비움")
            await P.click('#acPadP [data-pk="byul"]'); await P.wait_for_timeout(300); await pin(P, "141201")
            s8b = await wait_ui(P, ("wel", ""), 30)
            if s8b == "wel": await P.click('#acctUI [data-s=wel] [data-go=done]'); await P.wait_for_timeout(500)
            await settle(P, 800)
            pl = gs({"type": "acctPark", "tk": "TK", "uid": UB}); L8 = pl.get("list") or []
            ok(any(((x.get("sm") or {}).get("g")) == 3012 and x.get("why") == "pad" for x in L8) and (await P.evaluate("()=>FB.get('/hy/move/r2/done')")), "⑧ 다시 로그인 → 맡긴 💎3012 는 📦 선생님 맡김(pad) · 계정은 💎3007 %s" % [((x.get("sm") or {}).get("g"), x.get("why")) for x in L8])
            await P.click('#acDone'); await P.wait_for_timeout(300); await P.click('#acPop [data-pop=bye]'); await P.wait_for_timeout(1500)
            # ── ⑦ 휴대폰 B · 패드 A ──
            await pull(B); await pull(A)
            ok((await gems(B))["g"] == 675 and (await gems(A))["g"] == 675, "⑦ B · A 첫 화면 → 💎675 받아 옴 (B %s · A %s)" % (await gems(B), await gems(A)))
            # ── ⑨ 기기를 잃은 아이 민트 = 예전 ☁️ 백업으로 시작 ──
            cctx, C = await device(br, errs, "C")
            await C.evaluate("()=>FB.set('/hy/acct/r3', {at:Date.now()-86400000, dev:'olddev1', n:'민트', v:'v700', sm:{g:880, e:900, st:3, dx:12}, d:JSON.stringify({hyeng:'v700', data:{hyeng_wallet_v1:JSON.stringify({gems:880, earned:900, log:[]}), hyeng_dex_v1:'{\"cat\":1}'}})})")
            await login(C, "mint", "160505"); await C.wait_for_timeout(1200); await settle(C, 800)
            UM = next(x["uid"] for x in gs({"type": "acctList", "tk": "TK"}).get("list") if x["id"] == "mint")
            ok((await gems(C))["g"] == 880 and srv(UM)["g"] == 880, "⑨ 민트 새 기기 처음 로그인 → 예전 ☁️ 백업 💎880 으로 시작 · 서버 💎880 (기기 %s · 서버 %s)" % (await gems(C), srv(UM)))
            await cctx.close(); await pctx.close(); await actx.close(); await bctx.close()
    finally:
        node.kill()
    re_ = real_errs(errs); ok(not re_, "⑩ 페이지 오류 없음 " + str(re_[:3]))
    print("FAIL " + str(len(bad)) if bad else "ALL OK"); sys.exit(1 if bad else 0)

if __name__ == "__main__": asyncio.run(main())
