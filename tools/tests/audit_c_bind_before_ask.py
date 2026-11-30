"""🔐 형이 쓰던 기기에 동생이 처음 로그인할 때 — 「이 기기 기록 맞아요?」를 묻기도 전에 이 기기 이름·명단 아이를 동생 것으로 바꾸고,
   「🙅 동생·친구 거예요」를 골라 선생님께 맡긴 기록에도 형(원래 주인)이 아니라 동생이 주인으로 적히는지 (audit 1차 · v742)

무엇을 보나
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙). 진짜 서버에는 아무 요청도 안 감.
  0) 선생님: 동생 「토토」(명단 r1) 계정 toto 를 만들고 「처음 기기 승인 없이 3일」 (가짜 시트 서버에 바로)
  1) 갤럭시 탭 한 대 = 형 「별사탕」(명단 r2)이 계정 없이(옛 방식) 쓰던 기기: 이름 별사탕 · 명단 연결 r2 · 기기 태그 · 💎555
     (준비로만 localStorage · Wallet · Tag.sync · Kid.bindTo('r2') = 옛 「나는 누구?」에서 별사탕을 고른 것 — 태그는 가짜 시트 서버가 별사탕 줄로 줌)
  2) 동생이 🔑 로그인(손가락 탭) → 자판으로 toto → 숫자판으로 생일 → 「📦 이 기기에 있던 기록 · 이게 토토 기록이 맞아요?」
     ① 아직 아무것도 고르지 않은 이 순간 — 이 기기 hyeng_nick · hyeng_me(명단 아이)가 그대로 형(별사탕 · r2)인지
  3) 「🙅 동생 · 친구 거예요」를 손가락으로 탭 → 기록이 선생님께 맡겨짐(/kacct/<toto>/park, why=other)
     ② 맡긴 묶음에 원래 주인(형 별사탕 · r2)이 적혀 있는지 — 묶음 안 hyeng_me · 묶음의 다른 칸(이름·rid 등) 어디든
  (참고로만 찍음 · 판정 안 함: 묻는 화면 글에 「별사탕」이 보이는지 · 묻는 순간 기기 태그가 누구 것인지 — 태그는 bind 가 아니라
   로그인 순간 Acct.won() 이 바꿈 · 묻는 화면은 처음부터 💎·Stage·📖 숫자만 보여 줌)

버그가 있으면
  「BAD ① 아직 대답 안 했는데 이 기기 이름·명단 아이가 벌써 동생 것 …」
  「BAD ② 「동생·친구 거예요」로 맡긴 기록에 원래 주인(별사탕 · r2)이 없음 — 묶음 hyeng_me = r1(토토) …」
  을 찍고 exit 1. 고쳐지면 「OK …」 · exit 0. 준비가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
  페이지 오류는 real_errs 로 걸러 「errs [...]」.
진짜 조작: 🔑 로그인 · 「동생 · 친구 거예요」(touchscreen.tap), 아이디 자판 · 숫자판 · 다음(page.click).
준비로만 evaluate: 명단·계정 켜기(가짜 FB) · 형 기기 기록(localStorage · Wallet · Tag.sync · Kid.bindTo · Kid.me) · 읽기(localStorage · 화면 글 · 가짜 서버 /db).
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_bind_before_ask.py"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket
import acct723
from acct723 import http, db, ui, typeId, pin, FBH
from playwright.async_api import async_playwright

def free_port():
    base = 11400 + (os.getpid() % 150)     # acct723(8790~) · first_fail(10100~) 등과 안 겹치게 · 프로세스마다 다름
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port(); acct723.PORT = PORT   # http()/db() 가 이 포트를 씀
OUTD = OUT + "audit_c_bind_before_ask/"; os.makedirs(OUTD, exist_ok=True)
ROSTER = {"k": {"r1": {"n": "토토", "t": "t1"}, "r2": {"n": "별사탕", "t": "t1"}}, "t": {"t1": {"n": "돌고래반", "e": "🐬"}}}   # 지어낸 별명 · r2 = 형

def gs(o):
    st, b = http("POST", "/gs", json.dumps(dict(o, key="HYENG", tk="TK")))   # 앱 공용 값 · 가짜 선생님 열쇠 (비밀 아님)
    try: return json.loads(b)
    except Exception: return {"ok": False, "raw": b[:200]}

STATE = """()=>{ const g=k=>{ try{ return localStorage.getItem(k); }catch(e){ return null; } }; let me=null; try{ me=JSON.parse(g('hyeng_me')||'null'); }catch(e){}
  let gems=null; try{ gems=Wallet.gems(); }catch(e){}
  return {nick:g('hyeng_nick'), me:me && me.id, tag:g('hyeng_tag'), gems, on:(()=>{ try{ return Acct.on(); }catch(e){ return null; } })()}; }"""

async def tap(pg, sel):
    loc = pg.locator(sel).first
    await loc.wait_for(state="visible", timeout=10000)
    b = await loc.bounding_box()
    await pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)

async def main():
    bad = []; errs = []
    class Prep(Exception): pass
    def need(c, m):
        print(("ok   준비: " if c else "FAIL 준비: ") + m, flush=True)
        if not c: raise Prep(m)
    def judge(c, good, badm):
        print(("OK  " + good) if c else ("BAD " + badm), flush=True)
        if not c: bad.append(badm)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None; code = 0
    try:
        # ── 0) 선생님: 동생 토토 계정 · 처음 기기 승인 없이 3일 ──
        r = gs({"type": "acctMake", "list": [{"rid": "r1", "n": "토토", "t": "t1", "id": "toto", "bd": "150309"}]})
        need(r.get("ok") and r.get("made") == 1, "계정 toto(토토 · r1) 만듦 %s" % {k: r.get(k) for k in ("ok", "made", "err")})
        uid = [x for x in r.get("res", []) if x.get("ok")][0]["uid"]
        need(gs({"type": "acctOpen", "days": 3}).get("ok"), "선생님: 처음 기기 승인 없이 3일")
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, service_workers="block", has_touch=True, is_mobile=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append("pg " + str(e)[:200]))
            pg.on("console", lambda m: errs.append("console " + m.text[:200]) if m.type == "error" else None)
            await pg.add_init_script("window.HY_FB_LOCAL=1")
            await boot(pg)
            async def gsr(rq):
                st, out = http("POST", "/gs", rq.request.post_data or "{}"); await rq.fulfill(status=200, body=out, content_type="application/json")
            async def fbr(rq):
                pth = rq.request.url[len(FBH):]
                if not (pth.startswith("/kacct") or pth.startswith("/kdev")): return await rq.fallback()
                path, _, q = pth.partition("?")
                st, out = http(rq.request.method, "/fb" + path + ("?" + q if q else ""), rq.request.post_data)
                await rq.fulfill(status=st, body=out, content_type="application/json")
            await pg.route("https://script.google.com/**", gsr); await pg.route(FBH + "/**", fbr)

            # ── 1) 형 별사탕이 계정 없이 쓰던 기기 (계정 켜기 전 = 옛 방식) ──
            await pg.evaluate("(R)=>FB.ready().then(()=>FB.set('/hy/roster', R))", ROSTER)
            await pg.evaluate("()=>{ localStorage.setItem('hyeng_nick','별사탕'); Wallet.adjust(555, '시험'); return Tag.sync(); }")
            await pg.reload(); await settle(pg, 1500)
            await pg.evaluate("()=>{ try{ if(!localStorage.getItem('hyeng_me')) Kid.bindTo('r2'); Kid.me(); }catch(e){} }")   # 옛 「나는 누구?」에서 형이 명단 별사탕(r2)을 고른 기기 (준비)
            b0 = await pg.evaluate(STATE)
            need(b0["nick"] == "별사탕" and b0["me"] == "r2" and len(b0["tag"] or "") == 4 and b0["gems"] == 555,
                 "형 기기: 이름 별사탕 · 명단 r2 · 태그 #%s · 💎%s %s" % (b0["tag"], b0["gems"], b0))
            tg = [x for x in db()["tags"] if str(x[0]) == b0["tag"]]
            need(tg and tg[0][3] == "별사탕", "가짜 시트 태그 줄 #%s = 별사탕" % b0["tag"])
            # 선생님이 계정을 켬 → 다시 켜면 로그인 첫 화면
            await pg.evaluate("()=>FB.set('/hy/acon', {on:1})")
            await pg.reload(); await settle(pg, 2000)
            for _ in range(20):
                if await ui(pg) == "home": break
                await pg.wait_for_timeout(300)
            need(await ui(pg) == "home", "계정 켜짐 → 켜면 로그인 첫 화면 (%s)" % await ui(pg))
            b1 = await pg.evaluate(STATE)
            need(b1["nick"] == "별사탕" and b1["me"] == "r2" and b1["tag"] == b0["tag"], "로그인 전 그대로: 별사탕 · r2 · #%s" % b1["tag"])

            # ── 2) 동생 토토가 로그인 (손가락) ──
            await tap(pg, '#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(500)
            need(await ui(pg) == "id", "🔑 로그인 탭 → 아이디 화면 (%s)" % await ui(pg))
            await typeId(pg, "toto"); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
            need(await ui(pg) == "pw", "다음 → 비밀번호 화면 (%s)" % await ui(pg))
            await pin(pg, "150309")
            for _ in range(40):
                if await ui(pg) in ("mine", "wel", "wait"): break
                await pg.wait_for_timeout(300)
            need(await ui(pg) == "mine", "로그인 → 「📦 이 기기에 있던 기록 · 맞아요?」 (%s)" % await ui(pg))
            await pg.wait_for_timeout(400)
            q = await pg.evaluate(STATE)
            txt = await pg.evaluate("()=>{ const s=document.querySelector('#acctUI [data-s=mine]'); return s ? s.innerText.replace(/\\s+/g,' ') : ''; }")
            await pg.screenshot(path=OUTD + "mine.png")
            need("토토" in txt and "555" in txt and q["on"], "묻는 화면: 「이게 토토 기록이 맞아요?」 · 이 기기 💎555")
            # ① 아직 대답 전 — 이 기기 이름 · 명단 아이는 형 것 그대로여야
            judge(q["nick"] == "별사탕" and q["me"] == "r2",
                  "① 대답 전엔 이 기기 이름·명단 아이가 그대로 형 것 (이름 %s · 명단 %s)" % (q["nick"], q["me"]),
                  "① 아직 대답 안 했는데 이 기기 이름·명단 아이가 벌써 동생 것 — hyeng_nick %s→%s · hyeng_me %s→%s (UI.enter 가 Acct.bind 를 먼저 부름)" % (b1["nick"], q["nick"], b1["me"], q["me"]))
            print("참고  묻는 화면 글에 형 이름 「별사탕」이 %s: %s" % ("보임" if "별사탕" in txt else "안 보임", txt[:140]), flush=True)
            print("참고  묻는 순간 기기 태그 #%s (로그인 전 #%s · 토토 계정 태그 #%s) — 태그는 로그인 순간 Acct.won() 이 바꿈"
                  % (q["tag"], b1["tag"], await pg.evaluate("()=>(Acct.get()||{}).tag")), flush=True)

            # ── 3) 「🙅 동생 · 친구 거예요」 (손가락) → 선생님께 맡김 ──
            await pg.evaluate("()=>{ window.__hyOld=1; }")
            await tap(pg, '#acctUI [data-mine=other]')
            for _ in range(60):
                try:
                    if await pg.evaluate("()=>!window.__hyOld"): break
                except Exception: pass
                await pg.wait_for_timeout(250)
            await settle(pg, 1200)
            K = (db()["db"].get("kacct") or {}).get(uid) or {}
            P = [v for v in (K.get("park") or {}).values() if isinstance(v, dict) and v.get("why") == "other"]
            need(len(P) == 1, "「동생 · 친구 거예요」 → /kacct/<toto>/park 에 맡김 1개 (why=other) — %d개" % len(P))
            pk = P[0]
            data = {}
            try: data = json.loads(pk.get("d") or "{}").get("data") or {}
            except Exception: pass
            need((pk.get("sm") or {}).get("g") == 555, "맡긴 묶음 = 형 기록 (💎%s)" % (pk.get("sm") or {}).get("g"))
            pme = None
            try: pme = (json.loads(data.get("hyeng_me") or "null") or {}).get("id")
            except Exception: pass
            top = {k: v for k, v in pk.items() if k != "d"}
            topj = json.dumps(top, ensure_ascii=False)
            owner = pme == "r2" or data.get("hyeng_nick") == "별사탕" or "별사탕" in topj or '"r2"' in topj
            print("참고  맡긴 묶음: 묶음 안 hyeng_me=%s · hyeng_nick=%s · hyeng_tag=%s · 바깥 칸=%s"
                  % (pme, data.get("hyeng_nick"), data.get("hyeng_tag"), sorted(top.keys())), flush=True)
            judge(owner,
                  "② 맡긴 기록에 원래 주인(별사탕 · r2)이 적혀 있음 (hyeng_me=%s)" % pme,
                  "② 「동생·친구 거예요」로 맡긴 기록에 원래 주인(별사탕 · r2)이 없음 — 묶음 hyeng_me = %s(%s) · 이름·태그 칸 없음 · 바깥 칸 %s → 선생님이 누구 기록인지 모르고, 동생 것으로 보임"
                  % (pme, {"r1": "토토", "r2": "별사탕"}.get(pme, "?"), sorted(top.keys())))
            a = await eval_ok(pg, STATE)
            print("참고  고른 뒤 이 기기: 이름 %s · 명단 %s · 태그 #%s · 💎%s · 로그인 %s" % (a["nick"], a["me"], a["tag"], a["gems"], a["on"]), flush=True)
            await pg.screenshot(path=OUTD + "after.png")
            await ctx.close()
    except Prep:
        code = 2
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.kill()
    E = real_errs(errs)
    print("errs %s" % E[:5], flush=True)
    if code == 2:
        print("FAIL 준비 — 시험이 끝까지 못 감 (버그 판정 아님)"); sys.exit(2)
    if bad: print("== 버그 %d개" % len(bad)); sys.exit(1)
    print("== 다 OK"); sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
