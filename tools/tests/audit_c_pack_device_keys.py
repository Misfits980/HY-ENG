"""(audit 1차 · v742) C. 계정·저장 — 기기 설정(소리 · 그래픽 자동 낮춤 · 렉 단계 · 켜짐 표시)이 계정 묶음에 들어가 다른 기기로 옮겨짐

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감):
   같은 계정(지어낸 아이 「토토」)을 두 기기에서 씀 — 📟 학원 옛 아이패드(X · 768×1024) · 📱 아이 휴대폰(Q · 390×844)
   ① 아이패드 X: 이 기기가 느려서 스스로 「가볍게」로 내린 기억(hyeng_qual_auto_v1=low · hyeng_perf_lv=3 — 준비만 저장 넣기)
      → 🔑 로그인(아이디 자판 · 숫자판 진짜 누르기) → 첫 화면 → ⚙ 설정 → 🔔 효과음 막대를 키보드 Home 으로 0% → 닫기
      → 앱을 뒤로 보냄(스스로 저장) → 서버 /kacct/<토토>/main 묶음에 이 기기 칸이 들어갔는지
   ② 휴대폰 Q: 효과음 100% 로 쓰던 휴대폰 (준비만 저장 넣기) → 🔑 로그인(진짜 누르기) → 서버 기록 받아 옴(새로 켜짐)
      → ⚙ 설정을 열어 효과음 % · 그래픽 품질(선택된 칸)을 봄 · 렉 단계(GUARD.lv · 마을 가볍게 단계)
      → 아이가 휴대폰에서 「보통」 · 효과음 100% 로 다시 고침(진짜 누르기 · 키보드 End) → 뒤로 보냄(스스로 저장)
   ③ 아이패드 X 를 다시 켬(같은 저장 그대로 · 그새 아무것도 안 함) → 서버 기록을 받아 옴
      → 아이패드의 「가볍게」 기억 · 효과음 0% 가 남아 있는지 · 선생님께 맡김(park why=conflict)이 쓸데없이 생겼는지

   버그가 있으면: 「BAD …」 줄이 찍히고 exit 1
     - ① 서버 묶음에 hyeng_qual_auto_v1 · hyeng_perf_lv · hyeng_sound_v1 같은 기기 칸이 들어 있음
     - ② 휴대폰 효과음이 100% → 0% (아이패드 값) · 빠른 휴대폰이 「가볍게」 · 렉 단계 3
     - ③ 아이패드가 휴대폰에서 고른 「보통」 · 효과음 100% 로 바뀜 (자동 「가볍게」 기억이 사라짐)
     - ③ 아이패드에서 한 게 없는데(바뀐 칸 = 기기 칸뿐) park(why=conflict) 가 생김
   고쳐지면: 「OK …」 · exit 0
   준비(계정 만들기 · 승인 없이 3일 · 기기 기억 저장 넣기 · 숨김/보임 흉내)만 evaluate/가짜 서버로, 아이 쪽 누르기는 page.click / keyboard"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, time, socket, re
import acct723
from acct723 import http, db, wire, ui, typeId, pin, ROSTER
from playwright.async_api import async_playwright

# 포트 — 프로세스마다 다르게 · 다른 점검자가 쓰는 중이면 다음 칸
def free_port(start):
    for p in range(start, start + 200):
        s = socket.socket()
        try:
            s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError:
            s.close()
    return start
PORT = free_port(9300 + (os.getpid() % 400) * 2)
acct723.PORT = PORT   # http()/db() 가 이 포트로

def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}

# 앱을 뒤로 보냄 / 다시 앞으로 — document.hidden · visibilityState 를 바꾸고 visibilitychange(bubbles) 를 보냄
VIS = """(h)=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});
  document.dispatchEvent(new Event('visibilitychange', {bubbles:true})); }"""
# 이 기기 지금 상태 (읽기만)
DEV = """()=>{ const S=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}'); let snd=null; try{ snd=JSON.parse(localStorage.getItem('hyeng_sound_v1')); }catch(e){}
  return {rev:S.rev, on:Acct.on(), qa:localStorage.getItem('hyeng_qual_auto_v1'), q:localStorage.getItem('hyeng_qual_v1'), perf:localStorage.getItem('hyeng_perf_lv'),
    res:Quality.resolved(), gd:(window.GUARD?GUARD.lv:null), sfx:Math.round(SoundPref.sfx*100), snd}; }"""
# 기기 칸 (보고의 고칠 방법 목록과 같은 모양) — 아이 기록이 아니라 그 기기에만 맞는 값
DEVKEY = re.compile(r"^hyeng_(sound_v1|qual\w*|perf\w*|exp\w*|isle_v5|mic_off|runvoice|fb_auth|alive_\w+|me|rkc_\w+|board\w*|cup_\w+|notice\w*|news_seen|pp_\w+|bt_last|tv_room|cls_log|use_v1)$")

async def boot_dev(br, errs, tag, vp, seed=None, state=None):
    """기기 하나 켜기 — state 가 있으면 그 저장 그대로 다시 켬(꺼 뒀던 기기)"""
    kw = dict(viewport=vp, has_touch=True)
    if state: kw["storage_state"] = state
    ctx = await br.new_context(**kw); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    await pg.add_init_script("window.HY_FB_LOCAL=1")
    if state:
        # 다시 켤 때는 처음 열 때부터 가짜 서버로 (harness boot 는 연 다음에 이어 붙여서, 첫 켜짐이 서버를 못 봄)
        await pg.route("**/*", route); await wire(pg); await pg.goto(ORIGIN + "index.html")
        await pg.evaluate("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")
        return ctx, pg
    await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
    if seed: await pg.evaluate(seed)
    await pg.reload(); await pg.wait_for_timeout(2400)
    return ctx, pg

async def login(pg, acct_id="toto", bd="150309"):
    """🔑 로그인 → 아이디 자판 → 다음 → 비밀번호 숫자판 (모두 진짜 누르기) → 「어서 와!」 면 「게임 시작」 · 서버 기록을 받으면 새로 켜짐"""
    for _ in range(15):
        if await ui(pg) in ("home", "who"): break
        await pg.wait_for_timeout(300)
    await pg.click('#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
    await typeId(pg, acct_id); await pg.click("#acIdNext"); await pg.wait_for_timeout(400)
    await pin(pg, bd)
    s = ""
    for _ in range(40):
        try: s = await ui(pg)
        except Exception: s = "nav"   # 새로 켜지는 중
        if s in ("wel", "mine", "wait"): break
        try:
            if s == "" and await pg.evaluate("()=>!!Acct.on() && !!localStorage.getItem('hyeng_acct_sync')"): break   # 받아 와서 새로 켜짐
        except Exception: pass
        await pg.wait_for_timeout(400)
    if s == "wel":
        await pg.wait_for_timeout(600); await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500)
    else:
        await settle(pg, 1500)
    return s

async def settings(pg):
    """⚙ 설정을 열고 보이는 것: 효과음 % · 선택된 그래픽 품질 칸"""
    await pg.click("#btnGear"); await pg.wait_for_timeout(500)
    return await pg.evaluate("()=>({on:document.getElementById('shSettings').classList.contains('on'), sfx:document.getElementById('valSfx').textContent, "
                             "q:[...document.querySelectorAll('#setQual .tile.sel')].map(t=>t.dataset.v).join(',')})")

async def set_sfx(pg, key):
    """효과음 막대를 누르고 키보드로 맨 끝(Home=0% · End=100%)"""
    await pg.click("#rngSfx"); await pg.keyboard.press(key); await pg.wait_for_timeout(200)

async def wait_rev(uid, want, n=40):
    m = {}
    for _ in range(n):
        m = (db()["db"].get("kacct") or {}).get(uid, {}).get("main") or {}
        if (m.get("rev") or 0) >= want: return m
        await asyncio.sleep(0.25)
    return m

def data_of(m):
    try: return json.loads(m["d"])["data"]
    except Exception: return {}

async def main():
    bad = []; errs = []; info = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        r = gs({"type": "acctMake", "tk": "TK", "list": [{"id": "toto", "n": "토토", "t": "t1", "rid": "r1", "bd": "150309"}]})
        assert r.get("ok") and r.get("made") == 1, "계정 만들기 실패 " + str(r)[:200]
        uid = r["res"][0]["uid"]
        assert gs({"type": "acctOpen", "tk": "TK", "days": 3}).get("ok"), "승인 없이 3일 실패"   # 처음 기기도 선생님 승인 없이 (옮겨 가는 주)
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            # ── ① 옛 아이패드 X ──
            xctx, X = await boot_dev(br, errs, "X", {"width": 768, "height": 1024},
                                     "()=>{ localStorage.setItem('hyeng_qual_auto_v1','low'); localStorage.setItem('hyeng_perf_lv','3'); }")   # 이 기기가 느려서 스스로 내린 기억
            s = await login(X)
            m1 = await wait_rev(uid, 1)
            if m1.get("rev") != 1: raise SystemExit("BAD 시험 준비 실패 — 아이패드 로그인 뒤 서버 기록이 없음 (%s)" % s)
            st = await settings(X)
            if not st["on"]: raise SystemExit("BAD 시험 준비 실패 — 아이패드 ⚙ 설정이 안 열림")
            await set_sfx(X, "Home")
            st = await X.evaluate("()=>({sfx:document.getElementById('valSfx').textContent, q:[...document.querySelectorAll('#setQual .tile.sel')].map(t=>t.dataset.v).join(',')})")
            await X.click("#btnSetDone"); await X.wait_for_timeout(400)
            x1 = await X.evaluate(DEV)
            info.append("① 아이패드 로그인(%s) · 설정 화면 효과음 %s · 품질 %s · 기기 %s" % (s, st["sfx"], st["q"], x1))
            if st["sfx"] != "0%" or x1["res"] != "low": raise SystemExit("BAD 시험 준비 실패 — 아이패드 효과음 0% / 가볍게 가 아님 %s %s" % (st, x1))
            await X.evaluate("()=>{ try{ Wallet.addGems(1, '시험 준비'); }catch(e){} }")   # (v754 P2) 준비: 계정 칸 하나도 바꿈 — 기기 칸만 바뀌면 v744 부터 안 올림(맞음) · 올릴 때 묶음에 기기 칸이 끼는지 보려고
            await X.evaluate(VIS, True)   # 앱을 뒤로 → 스스로 저장
            m2 = await wait_rev(uid, 2)
            if m2.get("rev") != 2: raise SystemExit("BAD 시험 준비 실패 — 아이패드가 뒤로 갈 때 저장 안 됨 (rev %s)" % m2.get("rev"))
            d2 = data_of(m2)
            have = {k: d2.get(k) for k in ("hyeng_qual_auto_v1", "hyeng_perf_lv", "hyeng_sound_v1", "hyeng_qual_v1", "hyeng_alive_game", "hyeng_me") if k in d2}
            info.append("① 서버 묶음(rev 2) 칸 %d개 · 그중 기기 칸 %s" % (len(d2), sorted(k for k in d2 if DEVKEY.match(k))))
            ok(not any(k in d2 for k in ("hyeng_qual_auto_v1", "hyeng_perf_lv", "hyeng_sound_v1")),
               "① 계정 묶음에 기기 설정이 안 들어감 — 지금 서버 /kacct/<토토>/main 에 %s" % json.dumps(have, ensure_ascii=False)[:220])
            xstate = await xctx.storage_state()   # 아이패드를 끔 (저장은 그대로)
            xdk = await X.evaluate("()=>Acct.get().dk")
            await xctx.close()

            # ── ② 아이 휴대폰 Q ──
            qctx, Q = await boot_dev(br, errs, "Q", {"width": 390, "height": 844},
                                     "()=>{ localStorage.setItem('hyeng_sound_v1', JSON.stringify({bgm:0.7, sfx:1})); }")   # 이 휴대폰은 효과음 100% 로 씀
            q0 = await Q.evaluate(DEV)
            s = await login(Q)
            q1 = await eval_ok(Q, DEV)
            if not q1["on"] or q1["rev"] != 2: raise SystemExit("BAD 시험 준비 실패 — 휴대폰이 서버 기록을 못 받음 %s %s" % (s, q1))
            st = await settings(Q)
            info.append("② 휴대폰 로그인 전 %s → 받아 온 뒤 설정 화면 효과음 %s · 품질 칸 %s · 기기 %s" % (
                {k: q0[k] for k in ("sfx", "res", "gd", "qa")}, st["sfx"], st["q"], {k: q1[k] for k in ("sfx", "res", "gd", "qa", "perf")}))
            ok(st["sfx"] == "100%", "② 휴대폰 효과음은 휴대폰 것(100%%) 그대로 — 지금 설정 화면 %s (아이패드 값 0%% 가 옴)" % st["sfx"])
            ok(q1["res"] != "low" and st["q"] != "low", "② 빠른 휴대폰 그래픽은 휴대폰 것(보통) — 지금 %s · 설정 화면 「%s」 칸 (아이패드의 자동 가볍게 기억 %s 가 옴)" % (q1["res"], st["q"], q1["qa"]))
            ok(q1["gd"] == 0, "② 휴대폰 렉 단계(마을 가볍게)는 0 — 지금 GUARD.lv %s (아이패드의 hyeng_perf_lv %s 가 옴)" % (q1["gd"], q1["perf"]))
            # 아이가 휴대폰에서 다시 고침: 품질 「보통」 · 효과음 100%
            await Q.click("#setQual .tile[data-v=mid]"); await Q.wait_for_timeout(200)
            await set_sfx(Q, "End")
            st = await Q.evaluate("()=>({sfx:document.getElementById('valSfx').textContent, q:[...document.querySelectorAll('#setQual .tile.sel')].map(t=>t.dataset.v).join(',')})")
            await Q.click("#btnSetDone"); await Q.wait_for_timeout(400)
            await Q.evaluate("()=>{ try{ Wallet.addGems(1, '시험 준비'); }catch(e){} }")   # (v754 P2) 준비: 계정 칸 하나도 바꿈 (위와 같은 까닭)
            await Q.evaluate(VIS, True)
            m3 = await wait_rev(uid, 3)
            info.append("② 휴대폰에서 다시 고침 → 설정 화면 효과음 %s · 품질 %s → 뒤로 → 서버 rev %s" % (st["sfx"], st["q"], m3.get("rev")))
            if m3.get("rev") != 3: raise SystemExit("BAD 시험 준비 실패 — 휴대폰이 뒤로 갈 때 저장 안 됨 (rev %s)" % m3.get("rev"))
            park0 = set(((db()["db"]["kacct"][uid]).get("park") or {}).keys())
            await qctx.close()

            # ── ③ 아이패드 X 다시 켬 (그새 아이패드에서는 아무것도 안 함) ──
            xctx, X = await boot_dev(br, errs, "X2", {"width": 768, "height": 1024}, state=xstate)
            x3 = None
            for _ in range(60):
                try:
                    x3 = await X.evaluate(DEV)
                    if x3["rev"] == 3: break
                except Exception: pass
                await X.wait_for_timeout(500)
            await settle(X, 1500)
            x3 = await eval_ok(X, DEV)
            if x3["rev"] != 3: raise SystemExit("BAD 시험 준비 실패 — 다시 켠 아이패드가 서버 기록(rev 3)을 안 받아 옴 %s" % x3)
            st = await settings(X)
            info.append("③ 아이패드 다시 켬 → 받아 온 뒤 설정 화면 효과음 %s · 품질 칸 %s · 기기 %s" % (st["sfx"], st["q"], {k: x3[k] for k in ("sfx", "res", "gd", "qa", "q", "perf")}))
            ok(x3["res"] == "low" and x3["qa"] == "low",
               "③ 옛 아이패드의 자동 「가볍게」 기억이 남음 — 지금 품질 %s · hyeng_qual_auto_v1 %s · 설정 화면 「%s」 칸 (휴대폰에서 고른 「보통」이 옴)" % (x3["res"], x3["qa"], st["q"]))
            ok(st["sfx"] == "0%", "③ 아이패드 효과음은 아이패드 것(0%%) 그대로 — 지금 설정 화면 %s (휴대폰 값이 옴)" % st["sfx"])
            K = db()["db"]["kacct"][uid]; P = K.get("park") or {}
            newp = [(k, v) for k, v in P.items() if k not in park0 and k.startswith(xdk + "_")]
            if newp:
                d_park = data_of(newp[0][1]); keys = set(d_park) | set(d2)
                diff = sorted(k for k in keys if d_park.get(k) != d2.get(k))
                kidd = [k for k in diff if not DEVKEY.match(k)]
                info.append("③ 아이패드 park %s · rev 2 묶음과 다른 칸 %s (기기 칸 아닌 것 %s)" % ([v.get("why") for k, v in newp], diff, kidd))
                ok(bool(kidd), "③ 아이패드에서 한 게 없으면 선생님께 맡기지(park) 않음 — 지금 park(why=%s) %d개 · 바뀐 칸 = 기기 칸뿐 %s" % (newp[0][1].get("why"), len(newp), diff))
            else:
                ok(True, "③ 아이패드에서 한 게 없으니 park 없이 받아 옴")
            await xctx.close()
            await br.close(); br = None
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
    for t in info: print("   ", t)
    re_ = real_errs(errs); print("errs", re_[:5])
    print("== 문제 %d" % len(bad))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    asyncio.run(main())
