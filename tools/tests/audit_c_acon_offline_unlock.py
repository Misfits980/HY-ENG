"""(audit 1차 · v742) C. 계정·저장 — 켤 때 Firebase(/hy/acon)를 못 읽으면 게스트 잠금이 풀림

무엇을 보나
  계정을 켠(/hy/acon on) 반의 아이 개인 기기(갤럭시 탭 모양 · 터치)에서 로그인 없이 노는 아이(게스트).
  ① 인터넷이 될 때 켜면: 로그인 화면이 뜨고 → 「🙋 로그인 없이 해 보기」를 누르면 게스트 잠금
     (Acct.locked · hyeng_acct_glock=1 · 🎮 수업 게임 카드를 누르면 로그인 화면) — 이건 정상이어야 함.
  ② 같은 기기를 Firebase 가 안 닿을 때(와이파이 끊김 · 비행기 모드 — 전에 연결된 적 있어 hyeng_fb_url 있음) 새로 켜면:
     잠금이 그대로여야 함 (locked · glock 남음 · 🎮 수업 게임 카드를 누르면 로그인 화면 · 🏡 My Town 카드 「🔒 로그인」).
  ③ 그 뒤 인터넷이 돌아오면(online · 화면 다시 보기) 잠금이 돌아와야 함.

버그가 있으면
  「BAD ② …」: Firebase 를 못 읽은 채 켜면 Acct.acon=false → locked=false · glock 지워짐 · 칩 없음 ·
               수업 게임 카드를 누르면 로그인 화면 대신 방 번호 창(#rdJoin)이 그냥 열림 · My Town 카드도 잠금 없음.
  「BAD ③ …」: 인터넷이 돌아와도 acon 을 다시 안 읽어서 그 세션 내내 잠금 없음.
  고쳐지면 「OK …」 만 찍히고 exit 0.

준비만 evaluate 로(저장 비우기 = 새로 켜기 · 상태 읽기). 누르기는 진짜 터치(locator.tap).
계정 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase) — 진짜 Firebase·시트에는 안 감.
"""
import asyncio, sys, os, subprocess, json, socket, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

FBH = "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"
ROSTER = {"k": {"r1": {"n": "토토", "t": "t1"}, "r2": {"n": "별사탕", "t": "t1"}}, "t": {"t1": {"n": "돌고래반", "e": "🐬"}}}

def free_port():
    base = 9300 + (os.getpid() % 300)   # 다른 점검자와 겹치지 않게 프로세스마다 다름 · 쓰고 있으면 다음 번호
    for p in range(base, base + 60):
        s = socket.socket()
        try:
            s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError:
            s.close()
    raise RuntimeError("빈 포트 없음")
PORT = free_port()

def http(method, path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), data=(body.encode() if isinstance(body, str) else body), method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as r: return r.status, r.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()

NET = {"fb": True}   # False = Firebase 가 안 닿음 (요청이 인터넷 끊김으로 실패)
NREQ = {"ok": 0, "cut": 0}

async def wire(pg):
    async def gs(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        if not NET["fb"]:
            NREQ["cut"] += 1; return await r.abort("internetdisconnected")
        NREQ["ok"] += 1
        p = r.request.url[len(FBH):]; path, _, q = p.partition("?")
        st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gs)
    await pg.route(FBH + "/**", fbr)

async def ui(pg): return await pg.evaluate("()=>{ const u=document.getElementById('acctUI'); if(!u || !u.classList.contains('on')) return ''; const s=u.querySelector('.acS.on'); return s ? s.dataset.s : '?'; }")
ST = """()=>({acon:Acct.acon, locked:Acct.locked(), glock:localStorage.getItem('hyeng_acct_glock'), fbmode:FB.mode ? FB.mode() : '?',
  chip:!!document.getElementById('acChip'), town:((document.querySelector('#selRule .c-town')||{}).innerText||'').replace(/\\n/g,' '),
  join:((document.querySelector('#selRule [data-v=join]')||{}).innerText||'').replace(/\\n/g,' ')})"""

async def tap_join(pg):
    """🎮 수업 게임 카드를 손가락으로 누름 → 무엇이 열렸나 (로그인 화면 / 방 번호 창)"""
    if not await pg.locator('#selRule [data-v="join"]').is_visible():
        await pg.locator("#btnGo").tap()   # 첫 화면 「게임 시작」 → 놀이 고르기
        await pg.wait_for_selector('#selRule [data-v="join"]', state="visible", timeout=10000); await pg.wait_for_timeout(300)
    await pg.locator('#selRule [data-v="join"]').scroll_into_view_if_needed()
    await pg.locator('#selRule [data-v="join"]').tap(); await pg.wait_for_timeout(900)
    return {"ui": await ui(pg), "rdJoin": await pg.evaluate("()=>!!document.getElementById('rdJoin')")}

async def close_all(pg):
    await pg.evaluate("()=>{ try{ RaidJoin.close(); }catch(e){} const j=document.getElementById('rdJoin'); if(j) j.remove(); }")
    if await ui(pg):
        b = pg.locator('#acctUI .acS.on [data-go="skip"]').first
        if await b.count(): await b.tap(); await pg.wait_for_timeout(400)

async def wait_boot(pg, want_ui=None, ms=12000):
    """Acct.boot 가 끝날 때까지 (켜고 0.6초 뒤 시작 · FB 읽기 최대 8초)"""
    for _ in range(ms // 250):
        st = await pg.evaluate("()=>({acon:Acct.acon, ui:(()=>{ const u=document.getElementById('acctUI'); return u && u.classList.contains('on') ? 'on' : ''; })()})")
        if st["acon"] is not None and (want_ui is None or st["ui"] == want_ui): return True
        await pg.wait_for_timeout(250)
    return False

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        # 선생님이 계정을 켬 (가짜 Firebase 에 바로) · 반 명단
        # (v753 · 7-1a) /hy/acon 은 규칙에 칸이 없어 Code.gs(acctOn · 서버 비밀)만 씀 → 가짜 서버가 진짜 규칙으로 따지므로 준비도 서버 비밀(가짜 TESTSECRET)로
        http("PUT", "/fb/hy/acon.json?auth=TESTSECRET", json.dumps({"on": 1})); http("PUT", "/fb/hy/roster.json", json.dumps(ROSTER, ensure_ascii=False))
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, has_touch=True, is_mobile=True)   # 갤럭시 탭 모양
            pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
            await boot(pg); await wire(pg)
            # ① 인터넷 됨 — 새로 켜기 (첫 boot 는 가짜 서버 연결 전이라 로컬 — 다시 켬)
            await pg.evaluate("()=>{ try{ sessionStorage.clear(); }catch(e){} }")
            await pg.reload(); await settle(pg)
            got = await wait_boot(pg, want_ui="on")
            s = await ui(pg)
            fu = await pg.evaluate("()=>localStorage.getItem('hyeng_fb_url')")
            ok(got and s == "home" and fu == FBH and await pg.evaluate("()=>FB.mode()") == "fb",
               "① 인터넷 됨: Firebase 연결(fb) · /hy/acon 켜짐 → 로그인 첫 화면 (ui=%s · fb_url 기억=%s)" % (s, fu == FBH))
            # 게스트: 「🙋 로그인 없이 해 보기」
            await pg.locator('#acctUI [data-s="home"] .acSlab[data-go="skip"]:not(.sm)').tap(); await pg.wait_for_timeout(500)
            s0 = await pg.evaluate(ST)
            ok(s0["acon"] is True and s0["locked"] is True and s0["glock"] == "1" and s0["chip"] and "로그인" in s0["town"] and "로그인" in s0["join"],
               "① 게스트 잠금 걸림 " + json.dumps(s0, ensure_ascii=False))
            j0 = await tap_join(pg)
            ok(j0["ui"] != "" and not j0["rdJoin"], "① 🎮 수업 게임 카드 터치 → 로그인 화면 %s" % j0)
            await close_all(pg)

            # ② Firebase 가 안 닿음 — 같은 기기를 새로 켬 (sessionStorage 비움 = 앱을 새로 켠 것)
            NET["fb"] = False; c0 = NREQ["cut"]
            await pg.evaluate("()=>{ try{ sessionStorage.clear(); }catch(e){} }")
            await pg.reload(); await settle(pg)
            await wait_boot(pg)
            await pg.wait_for_timeout(800)
            s1 = await pg.evaluate(ST); s1["ui"] = await ui(pg); s1["cut_reqs"] = NREQ["cut"] - c0
            print("   (② 켠 뒤 상태 %s)" % json.dumps(s1, ensure_ascii=False), flush=True)
            ok(s1["locked"] is True and s1["glock"] == "1",
               "② Firebase 못 읽은 채 켬: 게스트 잠금 그대로 (acon=%s · locked=%s · glock=%s · fbmode=%s)" % (s1["acon"], s1["locked"], s1["glock"], s1["fbmode"]))
            ok("로그인" in s1["town"] and "로그인" in s1["join"], "② 🏡 My Town · 🎮 수업 게임 카드에 🔒 로그인 (town=%r · join=%r)" % (s1["town"][:30], s1["join"][:30]))
            ok(s1["chip"], "② 첫 화면 🔑 로그인 칩이 있음 (chip=%s · 로그인 화면=%r)" % (s1["chip"], s1["ui"]))
            await close_all(pg)
            j1 = await tap_join(pg)
            ok(j1["ui"] != "" and not j1["rdJoin"], "② 🎮 수업 게임 카드 터치 → 로그인 화면이어야 함 (실제: 로그인 화면=%r · 방 번호 창 열림=%s)" % (j1["ui"], j1["rdJoin"]))
            await close_all(pg)

            # ③ 인터넷이 돌아옴 — online 알림 · 화면 다시 보기 (새로 켜지는 않음)
            NET["fb"] = True; o0 = NREQ["ok"]
            await ctx.set_offline(True); await pg.wait_for_timeout(300); await ctx.set_offline(False)   # 브라우저 offline → online 알림
            await pg.evaluate("()=>{ try{ document.dispatchEvent(new Event('visibilitychange')); }catch(e){} }")
            await pg.wait_for_timeout(4000)
            s2 = await pg.evaluate(ST)
            print("   (③ 다시 연결 뒤 상태 %s · Firebase 요청 %d개)" % (json.dumps(s2, ensure_ascii=False), NREQ["ok"] - o0), flush=True)
            ok(s2["locked"] is True and s2["glock"] == "1" and s2["chip"],
               "③ 인터넷이 돌아오면 잠금이 돌아옴 (acon=%s · locked=%s · glock=%s · chip=%s)" % (s2["acon"], s2["locked"], s2["glock"], s2["chip"]))
            await ctx.close()
            await br.close(); br = None
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    re = real_errs(errs)
    print("errs %s" % re[:4])
    if bad:
        print("BAD 계정 켠 반 게스트 — Firebase(/hy/acon)를 못 읽고 켜면 잠금이 풀림 (%d건)" % len(bad))
        sys.exit(1)
    print("OK 계정 켠 반 게스트 — Firebase 를 못 읽고 켜도 잠금 그대로 · 다시 연결돼도 잠금")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
