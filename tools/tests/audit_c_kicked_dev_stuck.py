"""(audit 1차 · v742) C. 계정·저장 — 선생님이 기기를 내보내거나(👋 기기 빼기) 계정을 닫으면(졸업) 그 기기는 서버가 거절(401)하는데도
   출입증을 다시 확인하지 않음 → 저장은 조용히 안 되고, 🚪 로그아웃(2초 꾹)도 「인터넷을 확인해요」로 막혀 다른 아이가 그 기기로 못 들어옴

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감):
   (가) 새 기기 · 🔑 로그인(아이디 자판 · 비밀번호 숫자판 진짜 누르기) → 「게임 시작」 → 💎 조금 모음
        → 선생님이 그 기기를 내보냄(acctDev) → 앱을 다시 켬 → 첫 화면 칩 → 내 계정 → 🚪 로그아웃 2초 꾹(진짜 마우스 누르고 있기)
   (나) 같은 흐름인데 선생님이 계정을 닫음(acctClose · 졸업)
   (다) (서버만) 한 아이가 기기 6대로 로그인 → 1번 기기가 출입증을 새로 받음(acctRenew = 지금 쓰는 중) → 7번째 기기 로그인
        → 주석 「가장 오래 안 쓴 기기 빼기」대로라면 2번 기기가 빠져야 함
   버그가 있으면:
     (가)(나) 「BAD … 로그아웃 2초 꾹 → ⚠️ … 인터넷을 확인해요 · 로그인 그대로」 — 그때까지 서버는 401 로 거절했는데 acctRenew 0번 ·
              다시 켜도 칩 이름·hyeng_me(명단 아이)·hyeng_tag 그대로 · 내 계정 카드 「계속 로그인 ✅」 · 💎 는 서버에 안 올라감 도 같이 찍힘
     (다)    「BAD … 방금 출입증을 새로 받은 1번 기기가 밀려남」
     → exit 1
   고쳐지면: 「OK …」 · exit 0  (내보낸 기기가 401 을 받으면 로그인이 풀리거나, 로그아웃이 되면 OK)
   준비(계정 만들기 · 승인 없이 기간 · 선생님 내보내기/닫기 · 💎 넣기 · (다) 서버 호출)만 가짜 서버/evaluate 로, 아이 쪽 조작은 진짜 누르기"""
import asyncio, sys, os, subprocess, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, ui, typeId, pin, PORT, ROSTER, FBH
from playwright.async_api import async_playwright

PW = "150309"
ST = """()=>{ const a=Acct.get(); let me=null; try{ me=JSON.parse(localStorage.getItem('hyeng_me')||'null'); }catch(e){}
  return {on:Acct.on(), n:a ? a.n : '', meId:me && me.id, tag:!!localStorage.getItem('hyeng_tag'), nick:localStorage.getItem('hyeng_nick'),
          chip:((document.getElementById('acChip')||{}).innerText||'').replace(/\\s+/g,' '), g:(()=>{ try{ return Wallet.gems(); }catch(e){ return -1; } })(),
          toast:((document.getElementById('hyToast')||{}).innerText||'').slice(0,80)}; }"""

def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}

async def wire(pg, calls):
    """acct723.wire 와 같음 + 시트 서버로 간 요청 종류(type)를 적어 둠 · Firebase 401 수도 셈"""
    async def gsr(r):
        b = r.request.post_data or "{}"
        try: calls.append(json.loads(b).get("type"))
        except Exception: calls.append("?")
        st, body = http("POST", "/gs", b); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        if st == 401: calls.append("FB401")
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gsr)
    await pg.route(FBH + "/**", fbr)

async def safe(pg, expr):
    for i in range(4):
        try: return await pg.evaluate(expr)
        except Exception as e:
            if not any(k in str(e) for k in ("destroyed", "navigat", "detached")) or i == 3: raise
            await settle(pg)

async def wait_ui(pg, want, n=40, step=400):
    s = ""
    for _ in range(n):
        try: s = await ui(pg)
        except Exception: s = "?"
        if s in want: return s
        await pg.wait_for_timeout(step)
    return s

async def device(br, errs, tag, calls):
    ctx = await br.new_context(viewport={"width": 390, "height": 844}); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg, calls)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    await pg.reload(); await settle(pg, 1800)
    return ctx, pg

async def long_press(pg, sel, ms=2600):
    """진짜 누르고 있기 (pointerdown → ms 기다림 → pointerup)"""
    bb = await pg.locator(sel).bounding_box()
    x, y = bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2
    await pg.mouse.move(x, y); await pg.mouse.down(); await pg.wait_for_timeout(ms); await pg.mouse.up()

async def flow(br, errs, label, acct_id, rid, kick, bad, info):
    calls = []
    ctx, pg = await device(br, errs, label, calls)
    try:
        # ── 로그인 (진짜 누르기) ──
        s = await wait_ui(pg, ("home", "who"), 15)
        if s != "home": bad.append("%s 첫 화면 로그인이 안 뜸 (%s) — 시험 준비 실패" % (label, s)); return
        await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
        await typeId(pg, acct_id); await pg.click("#acIdNext"); await pg.wait_for_timeout(400); await pin(pg, PW)
        s = await wait_ui(pg, ("wel", "mine", "wait"), 30)
        if s != "wel": bad.append("%s 로그인 뒤 「어서 와」가 안 뜸 (%s) — 시험 준비 실패" % (label, s)); return
        await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500)
        st0 = await safe(pg, ST)
        a = await pg.evaluate("()=>{ const a=Acct.get(); return {uid:a.uid, dk:a.dk}; }")
        if not (st0["on"] and st0["meId"] == rid and st0["tag"]): bad.append("%s 로그인이 덜 됨 %s — 시험 준비 실패" % (label, st0)); return
        rev0 = ((db()["db"].get("kacct") or {}).get(a["uid"]) or {}).get("main", {}).get("rev")
        print("   %s 로그인 됨: 칩 %r · hyeng_me=%s · 태그 %s · 서버 rev %s" % (label, st0["chip"], st0["meId"], st0["tag"], rev0), flush=True)
        # 💎 조금 모음 (공부 대신 · 준비)
        await pg.evaluate("()=>Wallet.adjust(50, '공부')")
        # ── 선생님: 내보내기 / 계정 닫기 (관리 화면 대신 가짜 서버에 바로) ──
        r = kick(a); info.append("%s 선생님 %s → %s" % (label, r[0], r[1]))
        n_kdev = len(((db()["db"].get("kdev") or {}).get(a["uid"]) or {}))
        calls.clear()
        # ── 아이: 앱을 다시 켬 (켤 때 check → 서버 rev 읽기) ──
        await pg.reload(); await settle(pg, 2500)
        vis = await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); return !!(b && b.offsetParent); }")
        if vis: await pg.click("#btnNewsOk"); await pg.wait_for_timeout(600)   # 새 소식 「확인했어요」 (진짜 누르기)
        try: await pg.wait_for_selector("#acChip", timeout=4000)
        except Exception:
            # 다시 켠 첫 화면에 칩이 없는 것은 다른 버그(audit_c_chip_gone_reopen) — 아이처럼 「게임 시작」 → 「◀ 뒤로」 갔다 와서 칩을 띄움
            if await pg.evaluate("()=>Acct.on()"):
                info.append("%s (다시 켠 첫 화면에 칩 없음 = audit_c_chip_gone_reopen · 게임 시작 → 뒤로 갔다 옴)" % label)
                await pg.click("#btnGo"); await pg.wait_for_timeout(700); await pg.click("#btnBack"); await pg.wait_for_timeout(700)
                try: await pg.wait_for_selector("#acChip", timeout=4000)
                except Exception: pass
        st1 = await safe(pg, ST)
        print("   %s 다시 켬: %s" % (label, st1), flush=True)
        if not st1["on"]:
            info.append("%s 다시 켜니 로그인이 풀림 (toast %r · hyeng_me %s · 태그 %s) — 고쳐짐" % (label, st1["toast"], st1["meId"], st1["tag"]))
            if st1["meId"] == rid or st1["tag"]: bad.append("%s 로그인은 풀렸는데 hyeng_me(%s)·hyeng_tag(%s) 가 남음" % (label, st1["meId"], st1["tag"]))
            return
        # ── 칩 → 내 계정 → 🚪 로그아웃 2초 꾹 ──
        await pg.click("#acChip"); await pg.wait_for_timeout(500)
        if await ui(pg) != "me": bad.append("%s 칩을 눌러도 내 계정이 안 열림 (%s) — 시험 준비 실패" % (label, await ui(pg))); return
        card = await pg.evaluate("()=>(document.getElementById('acMeC')||{}).innerText.replace(/\\s+/g,' ')")
        await long_press(pg, "#acOut")
        await pg.wait_for_timeout(2500)
        try: msg = await pg.evaluate("()=>(document.getElementById('acOutH')||{}).innerText||''")
        except Exception: msg = "(새로 켜짐)"
        st2 = await safe(pg, ST)
        await pg.screenshot(path=OUT + "audit_c_kicked_%s.png" % ("dev" if "가" in label else "close"))
        srv = ((db()["db"].get("kacct") or {}).get(a["uid"]) or {}).get("main", {})
        nr, n401 = calls.count("acctRenew"), calls.count("FB401")
        print("   %s 로그아웃 꾹 뒤: 안내 %r · %s · 계정 요청 %s · Firebase 401 %d번" % (label, msg, st2, [c for c in calls if c and c.startswith("acct")], n401), flush=True)
        info.append("%s 내 계정 카드: %s" % (label, card))
        info.append("%s 서버 기록: rev %s · 💎 %s (이 기기 💎 %s) · 이 계정 /kdev 기기 %d대" % (label, srv.get("rev"), (srv.get("sm") or {}).get("g"), st2["g"], n_kdev))
        if st2["on"]:
            bad.append("%s 서버는 401 로 거절(%d번)하는데 출입증 확인(acctRenew) %d번 → 다시 켜도 로그인 그대로(칩 %r · hyeng_me=%s · 태그 %s · 카드 「계속 로그인 ✅」) · "
                       "🚪 로그아웃 2초 꾹 → %r — 로그아웃이 막혀 다른 아이가 이 기기로 못 들어옴 · 💎 는 서버에 안 올라감(서버 💎 %s · 이 기기 💎 %s)"
                       % (label, n401, nr, st2["chip"], st2["meId"], st2["tag"], msg, (srv.get("sm") or {}).get("g"), st2["g"]))
        else:
            info.append("%s 로그아웃 됨 (안내 %r) — 고쳐짐" % (label, msg))
            if "인터넷" in msg: bad.append("%s 로그아웃은 됐지만 안내가 「인터넷」 (%r)" % (label, msg))
    finally:
        await ctx.close()

def seven(bad, info):
    """(다) 서버만 — 기기 6대 로그인 → 1번 기기 출입증 새로 받기(지금 쓰는 중) → 7번째 기기 로그인 → 누가 빠지나"""
    ds = {}
    for k in range(1, 7):
        r = gs({"type": "acctLogin", "id": "byul", "pw": "150410", "dev": "auditdev%d" % k, "n": "기기%d" % k})
        if not (r.get("ok") and r.get("tok")): bad.append("(다) 기기%d 로그인 실패 %s — 시험 준비 실패" % (k, {x: r.get(x) for x in ("ok", "err", "wait")})); return
        ds[k] = r["ds"]; uid = r["uid"]; time.sleep(0.02)
    time.sleep(0.05)
    r = gs({"type": "acctRenew", "uid": uid, "dev": "auditdev1", "ds": ds[1]})
    if not r.get("ok"): bad.append("(다) 1번 기기 출입증 새로 받기 실패 %s — 시험 준비 실패" % r.get("err")); return
    time.sleep(0.05)
    r = gs({"type": "acctLogin", "id": "byul", "pw": "150410", "dev": "auditdev7", "n": "기기7"})
    if not r.get("ok"): bad.append("(다) 7번째 기기 로그인 실패 %s — 시험 준비 실패" % r.get("err")); return
    left = sorted(((db()["db"].get("kdev") or {}).get(uid) or {}).keys())
    gone = [("auditdev%d" % k) for k in range(1, 8) if ("auditdev%d" % k) not in left]
    r1 = gs({"type": "acctRenew", "uid": uid, "dev": "auditdev1", "ds": ds[1]})
    print("   (다) 7번째 기기 뒤 /kdev 에서 빠진 기기: %s · 1번 기기 출입증 다시 받기 → %s" % (gone, r1.get("err") or "ok"), flush=True)
    if gone == ["auditdev1"]:
        bad.append("(다) 7번째 기기 로그인 때 방금 출입증을 새로 받은(지금 쓰는) 1번 기기가 밀려남 — 서버는 기기 u(로그인 때만 적힘)로 골라서 "
                   "주석 「가장 오래 안 쓴 기기 빼기」와 다름 (2번 기기는 그 뒤로 안 썼는데 남음) · 밀려난 1번 기기는 (가)처럼 됨")
    elif gone == ["auditdev2"]:
        info.append("(다) 가장 오래 안 쓴 2번 기기가 빠짐 — 고쳐짐")
    else:
        info.append("(다) 빠진 기기 %s (예상 밖)" % gone)

async def main():
    bad = []; info = []; errs = []
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": PW},
                                                         {"id": "kongkong", "n": "콩콩", "t": "t1", "rid": "r3", "bd": PW},
                                                         {"id": "byul", "n": "별사탕", "t": "t1", "rid": "r2", "bd": "150410"}]})
        assert r.get("ok") and r.get("made") == 3, "계정 만들기 실패 " + str(r)[:200]
        r = gs({"type": "acctOpen", "tk": "TK", "days": 3}); assert r.get("ok"), "승인 없이 기간 실패 " + str(r)[:200]   # 처음 기기도 승인 없이 (옮겨 가는 주)
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            def kick_dev(a):
                r = gs({"type": "acctDev", "tk": "TK", "uid": a["uid"], "dk": a["dk"]}); return ("👋 기기 내보내기(acctDev)", "ok" if r.get("ok") else r.get("err"))
            def close_acct(a):
                r = gs({"type": "acctClose", "tk": "TK", "uid": a["uid"]}); return ("🎓 계정 닫기(acctClose)", "ok" if r.get("ok") else r.get("err"))
            await flow(br, errs, "(가)", "toto", "r1", kick_dev, bad, info)
            await flow(br, errs, "(나)", "kongkong", "r3", close_acct, bad, info)
            await br.close(); br = None
        seven(bad, info)
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    for x in info: print("   " + x)
    print("errs", real_errs(errs)[:5])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 내보낸 기기 · 닫은 계정 기기는 401 을 받으면 로그인이 풀리거나 로그아웃이 됨 · 7번째 기기는 가장 오래 안 쓴 기기를 뺌")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
