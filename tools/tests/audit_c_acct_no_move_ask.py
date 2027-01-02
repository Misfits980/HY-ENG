"""🔐 계정으로 로그인한 새 기기는 ☁️ 예전 백업(/hy/acct)을 「가져올까요?」라고 끝까지 안 묻는지 (audit 1차 · v742)

무엇을 보나
  가짜 서버 = tools/tests/fake_acct_srv.js (진짜 Code.gs + 가짜 시트 + 가짜 Firebase /kacct · /kdev 규칙). /hy/… 는 HY_FB_LOCAL(이 브라우저 안 가짜 서버).
  진짜 Firebase · 시트 · Apps Script · 실제 사이트에는 아무 요청도 안 감. 아이 이름은 지어낸 별명(토토 r1 · 별사탕 r2).
  0) 선생님이 계정 toto(r1) · byul(r2)을 만들고 「처음 기기 승인 없이 3일」을 켬 (가짜 시트 서버에 바로)
  1) 대조(준비 확인): 서버에 토토 ☁️ 예전 백업 /hy/acct/r1(💎 3210 · ⭐ Stage 1)만 있음 · 로그인 안 한 기기(이름 토토)를 켜면
     「☁️ 토토 예전 기록 … 가져올까요?」가 뜨는지 → 안 뜨면 서버 기록을 잘못 넣은 것(시험 문제) = FAIL 준비 · exit 2
  2) 【판정】 사파리 정리로 비워진 토토 휴대폰(새 기기 id) · 같은 서버 기록 → 로그인 화면이 저절로 뜸 → 🔑 로그인 → 자판으로 아이디 →
     숫자판으로 생일(손가락 탭) → 「어서 와, 토토!」 → 「게임 시작」 → 몇 초 → 앱을 껐다 켬(새로 고침) → 켤 때 묻는 때(3.2초 뒤 Cloud.check)를 넘겨 기다림
     → 어디서든 「가져올까요?」(#moveAsk 또는 로그인 화면 안 「가져오기」 단추)가 떠야 함
     (고친 판이면 📥 가져오기를 진짜로 눌러 💎 3210 이 들어오고 /kacct main sm.g 3210 인지까지 봄)
  3) (참고 · 판정 안 함) 별사탕이 🎓 졸업한 기록 /hy/move/r2 만 있을 때 새 기기 로그인 — 첫 세션에 묻는지 · 다시 켜면 묻는지 찍기만
     (v742: 첫 세션에는 안 묻고, 다시 켜면 물음 — 켤 때 index.html 끝의 refreshResume → Acts.poll → Move.check 가 acct.js 보다 먼저 돌아
      `window.Acct && Acct.on()` 막기가 안 걸리기 때문. 그래서 보고의 「🎓 졸업 기록은 가져올 길이 없음」은 틀림)

버그가 있으면
  「BAD 계정으로 로그인한 새 기기에 ☁️ 예전 백업 「가져올까요?」가 끝까지 안 뜸(로그인 · 게임 시작 · 다시 켬 모두) — 서버 /hy/acct/r1(💎 3210 …)이
       있는데 💎 0 빈 기록으로 시작 · /kacct main rev 1 sm.g 0 …」 를 찍고 exit 1.
  고쳐지면 「OK …」 · exit 0. 준비(계정 · 로그인 · 대조)가 안 되면 「FAIL 준비: …」 · exit 2 (시험 문제 · 버그 아님).
  페이지 오류는 real_errs 로 걸러 「errs [...]」.
진짜 조작: 로그인 🔑 · 자판 · 숫자판 · 「게임 시작」 · (고친 판) 📥 가져오기 — 모두 locator.tap (손가락 탭).
준비로만 evaluate: 서버 기록 넣기(FB.set /hy/roster · /hy/acon · /hy/acct · /hy/move) · 대조 기기 이름(hyeng_nick) · 읽기(Wallet · Kid · FB.get) · 시계(고친 판 60초 저장만).
쓰는 법: cd tools/tests && timeout 600 python3 audit_c_acct_no_move_ask.py   (MOVE=0 이면 3) 참고를 건너뜀)"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, socket
import acct723
from acct723 import http, db, ui, ROSTER, FBH
from playwright.async_api import async_playwright

def free_port():
    base = 12300 + (os.getpid() % 150)     # acct723(8790~) · two_tab(8590~) · park(9300~) · lost_ack(9640~) · first_fail(10100~) · 11400~ 과 안 겹치게
    for p in range(base, base + 60):
        s = socket.socket()
        try: s.bind(("127.0.0.1", p)); s.close(); return p
        except OSError: s.close()
    return base
PORT = free_port(); acct723.PORT = PORT   # http()/db() 가 이 포트를 씀
OUTD = OUT + "audit_c_acct_no_move_ask/"; os.makedirs(OUTD, exist_ok=True)
GEMS = 3210
DO_MOVE = os.environ.get("MOVE", "1") != "0"

def gs(o):
    st, b = http("POST", "/gs", json.dumps(dict(o, key="HYENG", tk="TK")))   # 앱 공용 값 · 가짜 선생님 열쇠 (비밀 아님)
    try: return json.loads(b)
    except Exception: return {"ok": False, "raw": b[:200]}

def srv(uid):
    """서버 /kacct/<uid>/main 의 rev · 💎 · ⭐ (없으면 rev None)"""
    m = (((db()["db"].get("kacct") or {}).get(uid) or {}).get("main")) or {}
    return {"rev": m.get("rev"), "g": (m.get("sm") or {}).get("g"), "st": (m.get("sm") or {}).get("st")}

# 서버에 남아 있는 그 아이 기록 — Cloud.save(☁️ 백업) · Move.grad(🎓 졸업)가 쓰는 것과 같은 모양
SEED = """(a)=>{ const [R, G, kind, rid, nm]=a; const data={hyeng_wallet_v1: JSON.stringify({gems:G, earned:5000, own:[], log:[]}), hyeng_study_v1: JSON.stringify({lv:{"1":3}})};
  const at=Date.now()-2*86400e3, body={at, n:nm, v:GAME_VER, d:JSON.stringify({hyeng:GAME_VER, data})}, W=[FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})];
  return FB.ready().then(()=>{
    if(kind==='acct') W.push(FB.set('/hy/acct/'+rid, Object.assign({}, body, {dev:'olddev', sm:{g:G, e:5000, st:1, dx:0}})));     // ☁️ 예전 기기가 올린 백업
    else W.push(FB.set('/hy/move/'+rid, Object.assign({}, body, {from:'도담패드'})));                                              // 🎓 공용 패드 졸업
    return Promise.all(W); }); }"""
# 「가져올까요?」 창 — 지금은 #moveAsk 하나뿐 · 고친 판이 로그인 화면 안에서 물을 수도 있어서 그쪽 「가져오」 단추도 봄
ASK = """()=>{ const m=document.getElementById('moveAsk'); if(m) return {on:true, where:'moveAsk', t:(m.innerText||'').replace(/\\s+/g,' ').slice(0,120)};
  const u=document.getElementById('acctUI'); const s=u && u.classList.contains('on') && u.querySelector('.acS.on');
  if(s && /가져오|가져올/.test(s.innerText||'')) return {on:true, where:'acctUI:'+s.dataset.s, t:(s.innerText||'').replace(/\\s+/g,' ').slice(0,120)};
  return {on:false}; }"""
STATE = """()=>{ let g=null, me=null, on=null; try{ g=Wallet.gems(); }catch(e){} try{ me=(Kid.me()||{}).id||null; }catch(e){} try{ on=Acct.on(); }catch(e){}
  return {g, me, on}; }"""
GETP = "(p)=>FB.ready().then(()=>FB.get(p)).then(v=>({has:!!(v && v.d), done:(v && v.done) || null}))"

async def main():
    bad = []; errs = []; info = []
    class Prep(Exception): pass
    def need(c, m):                    # 준비 — 안 되면 시험이 잘못된 것 (버그 아님) → exit 2
        print(("ok   준비: " if c else "FAIL 준비: ") + m, flush=True)
        if not c: raise Prep(m)
    def judge(c, good, badm):          # 판정 — 고쳐지면 OK <good> · 버그면 BAD <badm>
        print(("OK  " + good) if c else ("BAD " + badm), flush=True)
        if not c: bad.append(badm)
    node = subprocess.Popen(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, text=True)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        # ── 0) 선생님: 계정 만들기 · 처음 기기 승인 없이 3일 ──
        r = gs({"type": "acctMake", "list": [{"rid": "r1", "n": "토토", "t": "t1", "id": "toto", "bd": "150309"},
                                            {"rid": "r2", "n": "별사탕", "t": "t1", "id": "byul", "bd": "150417"}]})
        need(r.get("ok") and r.get("made") == 2, "계정 toto · byul 만듦 (시트 서버) %s" % {k: r.get(k) for k in ("ok", "made", "err")})
        U = {x.get("id"): x.get("uid") for x in r.get("res", []) if x.get("ok")}
        if len(U) < 2:   # res 에 id 가 없으면 만든 차례대로
            L = [x.get("uid") for x in r.get("res", []) if x.get("ok")]; U = {"toto": L[0], "byul": L[1] if len(L) > 1 else None}
        need(gs({"type": "acctOpen", "days": 3}).get("ok"), "선생님: 처음 기기 승인 없이 3일")
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            async def device(tag, kind, rid, nm, pre=None, clock=False):
                ctx = await br.new_context(viewport={"width": 390, "height": 844}, service_workers="block", has_touch=True, is_mobile=True)
                if clock: await ctx.clock.install()      # 시계는 그대로 흐름 · (고친 판) 60초 저장만 fast_forward 로 당김
                pg = await ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)[:200]))
                pg.on("console", lambda m: errs.append(tag + " console " + m.text[:200]) if m.type == "error" else None)
                await pg.add_init_script("window.HY_FB_LOCAL=1")
                await boot(pg); await acct723.wire(pg)
                await pg.evaluate(SEED, [ROSTER, GEMS, kind, rid, nm])
                if pre: await pg.evaluate(pre)
                await pg.reload(); await settle(pg, 1500)
                return ctx, pg
            async def tap(pg, sel):            # 진짜 손가락 탭
                await pg.locator(sel).first.tap(); await pg.wait_for_timeout(60)
            async def wait_ask(pg, n=10):
                for _ in range(n):
                    a = await eval_ok(pg, ASK)
                    if a["on"]: return a
                    await pg.wait_for_timeout(500)
                return None
            async def login_flow(pg, tag, idv, bd):
                """새 기기 로그인 → 어서 와 → 게임 시작 → 몇 초 → 다시 켬 · 어느 때에 「가져올까요?」가 떴는지 [(때, 창)]"""
                need(await ui(pg) == "home", "%s: 빈 새 기기를 켜면 로그인 첫 화면이 저절로 뜸 (%s)" % (tag, await ui(pg)))
                s0 = await eval_ok(pg, STATE)
                need(s0["g"] == 0 and not s0["on"], "%s: 새 기기는 비어 있음 (💎 %s · 로그인 %s)" % (tag, s0["g"], s0["on"]))
                await tap(pg, '#acctUI [data-s=home] .acGold'); await pg.wait_for_timeout(400)
                for c in idv: await tap(pg, '#acKb button[data-l="%s"]' % c)
                await tap(pg, "#acIdNext"); await pg.wait_for_timeout(400)
                for c in bd: await tap(pg, '#acKeys button[data-k="%s"]' % c)
                await tap(pg, '#acKeys button[data-k="go"]')   # (v748) 영어+숫자 자판 = 「들어가기 ▶」
                seen = []; s = ""
                for _ in range(40):
                    try: s = await ui(pg)
                    except Exception: s = ""   # (v754) ☁️ 저절로 가져옴 = 새로 켜지는 중
                    a = await eval_ok(pg, ASK)
                    if a["on"]: seen.append(("로그인 중", a)); return seen
                    if s in ("wel", "mine", "wait"): break
                    st = await eval_ok(pg, STATE)   # (v754 P2) v751 cloudIn: 계정·기기 둘 다 비었으면 묻지 않고 ☁️ 백업으로 시작(새로 켜짐) — 이것도 「가져옴」
                    if st["on"] and st["g"] == GEMS:
                        seen.append(("로그인 중", {"on": True, "where": "auto", "t": "☁️ 묻지 않고 저절로 가져옴 (계정·기기 둘 다 빔)"})); return seen
                    await pg.wait_for_timeout(400)
                need(s == "wel", "%s: 탭으로 아이디 · 생일 → 「어서 와!」 (%s)" % (tag, s))
                wel = await pg.evaluate("()=>((document.getElementById('acWelS')||{}).innerText||'').replace(/\\s+/g,' ')")
                print("   %s 어서 와 화면: %r" % (tag, wel), flush=True)
                await pg.screenshot(path=OUTD + tag + "_wel.png")
                await tap(pg, '#acctUI [data-go=done]'); await pg.wait_for_timeout(700)
                a = await wait_ask(pg, 10)            # 「게임 시작」 뒤 몇 초 (첫 세션)
                if a: seen.append(("첫 세션", a)); return seen
                s2 = await eval_ok(pg, STATE)
                need(s2["on"] and s2["me"], "%s: 로그인됨 · 이 기기 = 명단 아이로 묶임 (on=%s · me=%s)" % (tag, s2["on"], s2["me"]))
                await pg.reload(); await settle(pg, 800)
                a = await wait_ask(pg, 14)            # 켤 때 3.2초 뒤 Move.check · Cloud.check + 서버 읽기
                if a: seen.append(("다시 켬", a))
                return seen

            # ── 1) 대조: ☁️ 백업만 · 로그인 안 한 기기(이름 토토) — 묻는지 (시험이 맞는지) ──
            cctx, cp = await device("C", "acct", "r1", "토토", "()=>{ localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_me', JSON.stringify({id:'r1', at:Date.now()})); sessionStorage.setItem('hyeng_acct_skip','1'); }")   # (v789) v782 부터 계정이 켜지면 이름만 적은 기기는 그 아이로 안 묶임 → 예전에 묶인 기기로 대조
            ca = await wait_ask(cp, 20) or {"on": False, "t": ""}
            cs = await eval_ok(cp, STATE)
            print("   대조 기기:", cs, ca, flush=True)
            need(ca["on"] and ca["where"] == "moveAsk" and "☁️" in ca["t"] and "3210" in ca["t"],
                 "대조: 로그인 안 한 기기(이름 토토)는 같은 ☁️ 서버 기록으로 「%s」 창이 뜸 → 서버 기록은 제대로 들어감" % ca.get("t", "")[:50])
            await cp.screenshot(path=OUTD + "1_ctrl_ask.png")
            await cctx.close()

            # ── 2) 【판정】 ☁️ 백업만 · 비워진 휴대폰에서 toto 로그인 ──
            ctx, pg = await device("A", "acct", "r1", "토토", clock=True)
            seen = await login_flow(pg, "A", "toto", "150309")
            await pg.screenshot(path=OUTD + "2_after.png")
            s3 = await eval_ok(pg, STATE); ac = await eval_ok(pg, GETP, "/hy/acct/r1"); k3 = srv(U["toto"])
            print("   A 끝:", s3, "· /hy/acct/r1:", ac, "· /kacct main:", k3, "· 창:", seen, flush=True)
            if not seen:
                judge(False, "",
                      "계정으로 로그인한 새 기기에 ☁️ 예전 백업 「가져올까요?」가 끝까지 안 뜸(로그인 · 게임 시작 · 다시 켬 모두) — 서버 /hy/acct/r1(💎 %d · ⭐ Stage 1)이 "
                      "있는데 💎 %s 빈 기록으로 시작 · /kacct main rev %s sm.g %s (같은 기록을 로그인 안 한 기기는 「☁️ 토토 예전 기록」으로 물음)"
                      % (GEMS, s3["g"], k3["rev"], k3["g"]))
            else:
                where, a = seen[0]
                print("   A 「가져올까요?」 뜸 (%s · %s): %s" % (where, a["where"], a["t"]), flush=True)
                await pg.screenshot(path=OUTD + "2_ask.png")
                if a["where"] == "auto": pass
                elif a["where"] == "moveAsk": await tap(pg, '#moveAsk [data-mv=y]')
                else: await pg.locator('#acctUI .acS.on button', has_text="가져오").first.tap()
                await pg.wait_for_timeout(1500); await settle(pg, 1500)
                s4 = await eval_ok(pg, STATE); k4 = srv(U["toto"])
                if k4["g"] != GEMS:       # 계정 60초 저장 시계 (acct.js loop) 를 당김
                    for _ in range(2):
                        await ctx.clock.fast_forward(61000); await pg.wait_for_timeout(2500)
                    k4 = srv(U["toto"])
                print("   A 가져오기 뒤:", s4, "· /kacct main:", k4, flush=True)
                judge(s4["g"] == GEMS and s4["on"] and k4["g"] == GEMS,
                      "계정으로 로그인한 새 기기에 ☁️ 「가져올까요?」가 뜨고(%s) 📥 가져오기 → 💎 %s · /kacct main sm.g %s" % (where, s4["g"], k4["g"]),
                      "☁️ 「가져올까요?」는 떴지만(%s) 📥 가져오기 뒤 💎 %s · 로그인 %s · /kacct main sm.g %s" % (where, s4["g"], s4["on"], k4["g"]))
            await ctx.close()

            # ── 3) (참고 · 판정 안 함) 🎓 졸업 기록만 · 새 기기에서 byul 로그인 ──
            if DO_MOVE:
                mctx, mp = await device("M", "move", "r2", "별사탕")
                try:
                    ms = await login_flow(mp, "M", "byul", "150417")
                    mv = await eval_ok(mp, GETP, "/hy/move/r2")
                    when = [w for w, _ in ms]
                    info.append("참고(🎓 /hy/move/r2 만): 「가져올까요?」 뜬 때 = %s · /hy/move/r2 %s — %s"
                                % (when or "없음", mv,
                                   "첫 세션에는 안 묻고 다시 켜면 물음 (켤 때 refreshResume→Acts.poll→Move.check 가 acct.js 보다 먼저 돌아 Acct.on() 막기가 안 걸림) → 🎓 는 아이가 다음에 켜면 받을 수 있음"
                                   if when == ["다시 켬"] else "v742 와 다르게 움직임 — 확인 필요"))
                except Exception as e:
                    info.append("참고(🎓) 못 봄: " + str(e)[:120])
                await mctx.close()
            await br.close(); br = None
    except Prep as e:
        print("준비가 안 돼서 판정 못 함 (시험 문제 · 버그 아님):", e); print("errs", real_errs(errs)[:5])
        sys.exit(2)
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
        print("BAD " + str(len(bad)) + "건 — 계정 로그인 기기는 ☁️ 예전 백업(/hy/acct)을 아이 쪽에서 가져올 길이 없음 (Cloud.who 가 Acct.on() 이면 null)")
        sys.exit(1)
    print("OK 계정으로 로그인한 새 기기도 ☁️ 예전 백업을 「가져올까요?」로 받아 옴")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
