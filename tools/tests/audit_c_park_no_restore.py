"""(audit 1차 · v742) C. 계정·저장 — 「선생님께 맡겨 뒀어요」 기록(park)을 선생님이 보거나 되살릴 곳이 없음

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감):
   ① 토토 휴대폰(💎50): 🔑 로그인 → 아이디 자판 → 비밀번호 숫자판 → 「이 기기 기록 맞아요?」 ✅ → 서버에 토토 기록(💎50)
   ② 형제 태블릿(동생이 모은 💎300): 같은 아이디로 로그인 → 「🙅 동생 · 친구 거예요 · 지우지 않고 선생님께 맡겨요」 누름
      → 기기는 토토 기록(💎50)으로 바뀌고 「이 기기에 있던 기록은 선생님께 맡겨 뒀어요」 알림 → 서버 /kacct/<토토>/park 에 💎300 묶음 1개
   ③ 선생님 기기: 🔧 관리 → 👥 아이들 → 🔐 아이 계정 → 토토 줄을 눌러 엶 → 「맡긴 기록」을 보고 되살릴 칸이 있어야 함
      (칸이 생기면 「되살리기」를 눌러 보고 형제 태블릿을 다시 켜서 💎300 이 돌아오는지까지 봄)
   덧붙여 찍는 것(판정에는 안 씀): 선생님 열쇠·출입증 없이 /kacct/…/park 를 읽으면 규칙이 막는지 · 시트 서버에 park 명령이 있는지

   버그가 있으면: 「BAD 맡겨 둔 기록(💎300)이 서버에 있는데 선생님 화면에 볼 곳·되살릴 곳이 없음 …」 · exit 1
   고쳐지면: 「OK …」 · exit 0
   준비(계정 만들기 · 처음 기기 승인 없이 3일)만 가짜 서버에 바로 보내고, 💎 는 Wallet.adjust 로 넣음. 아이·선생님 쪽 누르기는 page.click
   관리 화면 열기는 acct723 처럼 Admin.open() (선생님 비밀번호 몸짓 대신)"""
import asyncio, sys, os, subprocess, json, re, socket
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import acct723 as A
from acct723 import http, db, wire, ui, typeId, pin, ROSTER
from playwright.async_api import async_playwright

def free_port():
    base = 9300 + (os.getpid() % 300)
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
A.PORT = free_port()   # acct723 의 http()·wire() 가 이 포트를 씀 (다른 점검자와 안 겹치게)

TOAST = """()=>{ window._toasts=[]; const grab=()=>document.querySelectorAll('#hyToast .hyT').forEach(e=>{ const s=e.textContent; if(s && window._toasts.indexOf(s)<0) window._toasts.push(s); });
  new MutationObserver(grab).observe(document, {childList:true, subtree:true}); }"""
PARKWORD = re.compile(r"맡긴|맡겨|📦|되살|돌려|park", re.I)

def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}

def kacct():
    D = (db()["db"].get("kacct") or {})
    return D

async def safe(pg, expr):
    for i in range(8):
        try: return await pg.evaluate(expr)
        except Exception as e:
            if any(k in str(e) for k in ("destroyed", "navigat", "detached", "is not defined")) and i < 7:
                await settle(pg); continue
            raise

async def wait_ui(pg, want, n=40, step=400):
    s = ""
    for _ in range(n):
        try: s = await ui(pg)
        except Exception: s = "?"
        if s in want: return s
        await pg.wait_for_timeout(step)
    return s

async def device(br, errs, tag, seed):
    ctx = await br.new_context(viewport={"width": 390, "height": 844}, has_touch=True); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await pg.add_init_script("(" + TOAST + ")()")
    await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    await pg.evaluate(seed)
    await pg.reload(); await pg.wait_for_timeout(2400)
    return ctx, pg

async def login_to_mine(pg, acct_id, pw):
    """🔑 로그인 → 아이디 → 비밀번호 — 모두 진짜 누르기 → 「이 기기 기록 맞아요?」"""
    s = await wait_ui(pg, ("home", "who"), 15)
    if s == "who": await pg.click('#acctUI .acS.on [data-go=id]'); await pg.wait_for_timeout(300)
    elif s == "home": await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
    else: return "첫 화면 없음 (%s)" % s
    await typeId(pg, acct_id); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    await pin(pg, pw)
    return await wait_ui(pg, ("wait", "mine", "wel"), 30)

async def main():
    bad = []; info = []; errs = []
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(A.PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None; setup = []
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}]})
        assert r.get("ok") and r.get("made") == 1, "계정 만들기 실패 " + str(r)[:200]
        o = gs({"type": "acctOpen", "tk": "TK", "days": 3}); assert o.get("ok"), "승인 없이 3일 실패 " + str(o)[:200]
        uid = r["res"][0]["uid"]
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # ── ① 토토 휴대폰 (💎50) ──
            ca, pa = await device(br, errs, "토토폰", "()=>{ Wallet.adjust(50, '시험'); }")
            s = await login_to_mine(pa, "toto", "150309")
            if s == "mine":
                await pa.click('#acctUI [data-mine=mine]'); s = await wait_ui(pa, ("wel", ""), 25)
            if s == "wel": await pa.click('#acctUI [data-s=wel] [data-go=done]'); await pa.wait_for_timeout(500)
            m = (kacct().get(uid) or {}).get("main") or {}
            print("   ① 토토폰 로그인 뒤 서버 main: rev=%s 💎=%s" % (m.get("rev"), (m.get("sm") or {}).get("g")), flush=True)
            if (m.get("sm") or {}).get("g") != 50: setup.append("① 토토 휴대폰 기록(💎50)이 서버에 안 올라감 (%s · 창 %s)" % (m.get("sm"), s))
            await ca.close()
            # ── ② 형제 태블릿 (동생 💎300) → 「동생 · 친구 거예요」 ──
            if not setup:
                cb, pb = await device(br, errs, "형제패드", "()=>{ Wallet.adjust(300, '동생이 모음'); }")
                s = await login_to_mine(pb, "toto", "150309")
                if s != "mine": setup.append("② 형제 태블릿에서 「이 기기 기록 맞아요?」가 안 뜸 (%s)" % s)
                else:
                    cmp_ = await pb.evaluate("()=>(document.getElementById('acCmp')||{}).innerText.replace(/\\s+/g,' ')")
                    btn = await pb.evaluate("()=>(document.querySelector('#acctUI [data-mine=other]')||{}).innerText.replace(/\\s+/g,' ')")
                    print("   ② 묻는 화면:", cmp_, "| 누를 단추:", btn, flush=True)
                    await pb.click('#acctUI [data-mine=other]')
                    await pb.wait_for_timeout(1500); await settle(pb, 2500)
                    toasts = []
                    for _ in range(15):
                        toasts = await safe(pb, "()=>window._toasts||[]")
                        if any("맡겨" in t for t in toasts): break
                        await pb.wait_for_timeout(300)
                    g = await safe(pb, "()=>Wallet.gems()")
                    print("   ② 다시 켜진 형제 태블릿: 💎=%s · 알림=%s" % (g, toasts), flush=True)
                    K = kacct().get(uid) or {}; P = K.get("park") or {}
                    pk = [(k, v.get("why"), (v.get("sm") or {}).get("g")) for k, v in P.items()]
                    print("   ② 서버 /kacct/<토토>/park: %s" % pk, flush=True)
                    info.append("형제 태블릿 알림: %s · 지금 💎 %s (동생 💎300 은 기기에서 사라짐)" % ([t for t in toasts if "맡겨" in t], g))
                    if not any(why == "other" and gg == 300 for _, why, gg in pk): setup.append("② park(💎300 · other) 가 안 생김 %s" % pk)
                    await pb.screenshot(path=OUT + "audit_c_park_kid.png")
                    if not setup:
                        # ── ③ 선생님 기기 ──
                        tctx = await br.new_context(viewport={"width": 1100, "height": 900}); tp = await tctx.new_page()
                        tp.on("pageerror", lambda e: errs.append("선생님 " + str(e)))
                        await tp.add_init_script("window.HY_FB_LOCAL=1"); await boot(tp); await wire(tp)
                        await tp.evaluate("""(R)=>FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'TK'); localStorage.setItem('hyeng_teacher_dev','1'); })""", ROSTER)
                        await tp.reload(); await tp.wait_for_timeout(2000)
                        await tp.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); Admin.open(); }"); await tp.wait_for_timeout(800)
                        try: await tp.click('#shAdmin [data-ad=tab][data-t=class]', timeout=4000)
                        except Exception: await tp.evaluate("()=>{ const b=document.querySelector('#shAdmin [data-ad=tab][data-t=class]'); if(b) b.click(); }")
                        for _ in range(20):
                            t0 = await tp.evaluate("()=>(document.getElementById('acAdm')||{}).innerText||''")
                            if "toto" in t0: break
                            await tp.wait_for_timeout(400)
                        await tp.click('#acAdm [data-acx=op][data-u="%s"]' % uid); await tp.wait_for_timeout(600)
                        t1 = await tp.evaluate("()=>(document.getElementById('acAdm')||{}).innerText||''")
                        btns = await tp.evaluate("()=>[...document.querySelectorAll('#acAdm button')].map(b=>b.innerText.replace(/\\s+/g,' ').trim())")
                        await tp.screenshot(path=OUT + "audit_c_park_teacher.png")
                        try:   # (v744) 📦 맡긴 기록 칸만 크게 (눈으로 보는 용)
                            await tp.wait_for_selector('#acAdm .acPk [data-acx=pku]', timeout=4000); pkel = await tp.query_selector('#acAdm .acPk')
                            await pkel.scroll_into_view_if_needed(); await pkel.screenshot(path=OUT + "audit_c_park_teacher_pk.png")
                        except Exception: pass
                        print("   ③ 선생님 토토 줄 단추: %s" % btns, flush=True)
                        seen = PARKWORD.findall(t1)
                        L = gs({"type": "acctList", "tk": "TK"}).get("list") or []
                        row = next((x for x in L if x.get("uid") == uid), {})
                        info.append("acctList 토토 줄 칸: %s (park 개수 칸 %s)" % (sorted(row.keys()), "있음" if any("park" in k.lower() for k in row) else "없음"))
                        tried = {}
                        for ty in ("acctPark", "acctParks", "acctParkList", "acctParkUse", "acctRestore"):
                            tried[ty] = gs({"type": ty, "tk": "TK", "uid": uid}).get("err") or "ok"
                        info.append("시트 서버 park 명령 시도: %s" % tried)
                        st1, _ = http("GET", "/fb/kacct/%s/park.json" % uid); st2, _ = http("GET", "/fb/kacct/%s/park.json?auth=TK" % uid)
                        info.append("출입증 없이 · 선생님 열쇠로 /kacct/<토토>/park 읽기: %s · %s (401 = 규칙이 막음)" % (st1, st2))
                        if not seen:
                            bad.append("맡겨 둔 기록(💎300 · why=other)이 서버 /kacct/<토토>/park 에 있는데 선생님 🔐 아이 계정 · 토토 줄에 볼 곳·되살릴 곳이 없음 — 아이는 「선생님께 맡겨 뒀어요」만 듣고 돌려받을 길이 없음")
                        else:
                            info.append("선생님 화면에 park 관련 글: %s" % seen)
                            rb = await tp.evaluate("()=>{ const b=[...document.querySelectorAll('#acAdm button')].find(b=>/되살|돌려|복구|이어/.test(b.innerText)); if(!b) return ''; b.setAttribute('data-audit-rs','1'); return b.innerText; }")
                            if not rb:
                                bad.append("선생님 화면에 맡긴 기록 글(%s)은 있지만 되살리기 단추가 없음" % seen)
                            else:
                                await tp.click('#acAdm [data-audit-rs="1"]'); await tp.wait_for_timeout(1500)
                                try: await tp.click('#acAdm [data-audit-rs="1"]', timeout=1500); await tp.wait_for_timeout(1500)   # 「한 번 더 누르면」 모양이면
                                except Exception: pass
                                m2 = ((kacct().get(uid) or {}).get("main") or {}).get("sm") or {}
                                await pb.reload(); await settle(pb, 3000)
                                g2 = 0
                                for _ in range(10):
                                    g2 = await safe(pb, "()=>Wallet.gems()")
                                    if g2 >= 300: break
                                    await pb.wait_for_timeout(600)
                                info.append("되살리기(%s) 뒤 서버 main 💎 %s · 형제 태블릿 다시 켠 뒤 💎 %s" % (rb, m2.get("g"), g2))
                                if not ((m2.get("g") or 0) >= 300 or g2 >= 300):
                                    bad.append("「%s」를 눌러도 맡겨 둔 💎300 이 계정·기기로 안 돌아옴 (서버 main 💎 %s · 기기 💎 %s)" % (rb, m2.get("g"), g2))
                        await tctx.close()
                await cb.close()
            await br.close(); br = None
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    for x in info: print("   " + x)
    re_ = real_errs(errs); print("errs", re_[:5])
    if setup:
        for x in setup: print("SETUP " + x)
        print("시험 준비가 안 됨 — 버그 판정 못 함"); sys.exit(2)
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 맡겨 둔 기록(park)을 선생님 화면에서 보고 되살리면 아이 계정·기기로 돌아옴")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
