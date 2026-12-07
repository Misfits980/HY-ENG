"""(audit 1차 · v742) C. 계정·저장 — 뒤에 둔 앱(탭)을 다시 켜도 서버 기록을 안 봄 → 그 뒤 이 기기에서 한 공부가 통째로 「선생님께 맡겨짐(park)」

   무엇을 보나 (진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js · 진짜 서버에는 안 감):
   같은 계정(지어낸 아이 「토토」)을 두 기기에서 씀 — 📱 휴대폰(A) · 📲 집 패드(B)
   ① 패드 B: 🔑 로그인(아이디 자판 · 비밀번호 숫자판 · 진짜 누르기) → 「어서 와!」 → 첫 화면
   ② 패드 B 를 뒤로 보냄(다른 앱으로 · visibilitychange) → 앱이 스스로 저장
   ③ 휴대폰 A: 같은 아이디로 로그인 → 서버 기록 받아 옴 → 휴대폰에서 공부해 💎 50 (준비: Wallet.adjust) → 뒤로 보냄 → 앱이 스스로 저장 (서버 rev +1)
   ④ 패드 B 를 다시 켬(보임) → 3초 안에 서버에 rev 를 묻는지 · 휴대폰 💎 50 을 받아 오는지
   ⑤ 패드 B 에서 아이가 「게임 시작 → 📚 Daily 30 → Stage 1-1 → 시작」을 누르고 끝까지 풂 (보기·OX·다음 = page.click · 줄 세우기 같은 몇 가지만 SOLVE)
      → 잠깐 다른 앱 갔다 옴 → 「🗺️ 스테이지로」 → 「✕ 메뉴로」 눌러 첫 화면
   ⑥ 끝에: 패드에서 딴 Stage 1-1 별이 서버 main 과 패드에 남아 있는지 (선생님께 맡김 park 에만 있으면 아이에게는 사라진 것)

   버그가 있으면: 「BAD …」 줄이 찍히고 exit 1
     - ④ 다시 보였는데 서버 요청 0개 · 💎 그대로(휴대폰 💎 50 못 받음)
     - ⑥ Stage 1-1 별이 서버 main 에도 패드에도 없고 park(why=conflict · 패드 기기)에만 있음 · 「여기서 한 것은 선생님께 맡겨 뒀어요」
   고쳐지면: 「OK …」 · exit 0
   준비(계정 만들기 · 승인 없이 3일 · 휴대폰 💎 · 숨김/보임 흉내)만 evaluate/가짜 서버로, 아이 쪽 누르기는 page.click"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, subprocess, json, time
from acct723 import http, db, wire, ui, typeId, pin, PORT, ROSTER
from playwright.async_api import async_playwright

FBH = "hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"

def gs(o):
    st, body = http("POST", "/gs", json.dumps(dict(o, key="HYENG")))   # 게임 공용 KEY (Online.KEY 와 같은 값 · 비밀 아님)
    try: return json.loads(body)
    except Exception: return {"ok": False, "raw": body[:200]}

# 앱을 뒤로 보냄 / 다시 앞으로 — 진짜 기기처럼 document.hidden · visibilityState 를 바꾸고 visibilitychange(bubbles) 를 보냄
VIS = """(h)=>{ Object.defineProperty(document,'hidden',{configurable:true,get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'});
  document.dispatchEvent(new Event('visibilitychange', {bubbles:true})); }"""
ST = """()=>{ const S=JSON.parse(localStorage.getItem('hyeng_acct_sync')||'{}'); let lv=-1; try{ const set=Study.load().set||'basic', L=Study.lessons(set); lv=Study.lv(set, L[0].n); }catch(e){}
  return {rev:S.rev, gems:Wallet.gems(), lv, home:document.getElementById('scStart').classList.contains('on'), pend:Acct.pend|0}; }"""

# 지금 문제에서 「다음에 누를 것」 하나를 골라 표시(data-hyc) — 진짜 누름은 파이썬 page.click (audit_a_duel_quit_leak.py 와 같은 방식)
PLAN = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  document.querySelectorAll('[data-hyc]').forEach(e=>e.removeAttribute('data-hyc'));
  const tag=el=>{ if(!el) return null; el.setAttribute('data-hyc','1'); return '[data-hyc="1"]'; };
  if(U._brk || U.locked) return {k:'next', s:tag(document.getElementById('stCheck'))};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro' && !q.hd) return {k:'intro', s:tag(document.getElementById('stCheck'))};
  let k=null, root=document;
  if(q.so){ k=q.opts.indexOf(q.ans); root=document.getElementById('stQ'); }
  else if(q.t==='blend') k=q.opts.indexOf(q.mid);
  else if(q.t==='sentp') k=q.opts.indexOf(q.form);
  else if(q.t==='past') k=q.opts.indexOf(q.w.en);
  else if(q.t==='find'){ k=q.toks.findIndex(o=>o.ok); root=document.getElementById('stQ'); }
  else if(['order','kdict','match','drag','spell','dict','intro'].indexOf(q.t)<0) k=(q.t==='ox'||q.t==='oxs') ? (q.truth?0:1) : (q.opts||[]).findIndex(o=>o.en===q.w.en);
  if(k==null || k<0) return {k:'auto', t:q.t};
  const el=root && root.querySelector('.stOpt[data-k="'+k+'"]');
  return el ? {k:'tap', t:q.t, s:tag(el)} : {k:'auto', t:q.t}; }"""

async def play(pg, cap=500):
    """끝 화면까지 푼다 — 돌려줌: (진짜 누름 수, SOLVE 수, 마지막 상태)"""
    await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
    taps = auto = 0; last = None
    for _ in range(cap):
        p = await pg.evaluate(PLAN); last = p["k"]
        if p["k"] in ("done", "away", "none"): break
        if p.get("s"):
            try:
                await pg.click(p["s"], timeout=3000); taps += 1
            except Exception:
                await pg.evaluate("()=>window.__solve(false)"); auto += 1
        else:
            r = await pg.evaluate("()=>window.__solve(false)"); auto += 1
            if r == "drag": await pg.wait_for_timeout(450)
        await pg.wait_for_timeout(40)
    return taps, auto, last

async def device(br, errs, tag, vp, log):
    ctx = await br.new_context(viewport=vp); pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
    pg.on("console", lambda m: errs.append(tag + " console " + m.text) if m.type == "error" else None)
    def req(r):
        u = r.url
        if FBH in u and "/kacct/" in u: log.append((time.time(), r.method, u.split(".app", 1)[1].split(".json")[0]))
    pg.on("request", req)
    await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg)
    await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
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
        try: done = s == "" and await pg.evaluate("()=>typeof Acct!=='undefined' && !!Acct.on() && !!localStorage.getItem('hyeng_acct_sync')")
        except Exception: done = False   # (v751) 새로 켜지는 순간(acct.js 가 아직 안 실림)엔 다음 바퀴
        if done: break   # 받아 와서 새로 켜짐
        await pg.wait_for_timeout(400)
    if s == "wel":
        await pg.wait_for_timeout(600); await pg.click('#acctUI [data-s=wel] [data-go=done]'); await pg.wait_for_timeout(500)
    else:
        await settle(pg, 1200)
    return s

async def wait_rev(want, uid, n=40):
    m = {}
    for _ in range(n):
        m = (db()["db"].get("kacct") or {}).get(uid, {}).get("main") or {}
        if (m.get("rev") or 0) >= want: return m
        await asyncio.sleep(0.25)
    return m

def main_lv(m):
    """서버 main 묶음 안의 Daily 30 Stage 1-1 별"""
    try:
        d = json.loads(json.loads(m["d"])["data"]["hyeng_study_v1"]); return d
    except Exception: return None

async def main():
    bad = []; info = []; errs = []; log = []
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
            # ① 패드 B 로그인
            blog = []
            bctx, bp = await device(br, errs, "B", {"width": 820, "height": 1180}, blog)
            s = await login(bp); m = await wait_rev(1, uid)
            info.append("① 패드 로그인 → %s · 서버 rev %s" % (s, m.get("rev")))
            if m.get("rev") != 1: raise SystemExit("BAD 시험 준비 실패 — 패드 로그인 뒤 서버 기록이 없음 (%s)" % s)
            bdk = await bp.evaluate("()=>Acct.get().dk")
            # ② 패드를 뒤로 → 스스로 저장
            await bp.evaluate(VIS, True); await bp.wait_for_timeout(1200)
            m = (db()["db"]["kacct"][uid]["main"]); rb = m["rev"]
            sb = await bp.evaluate(ST)
            info.append("② 패드 뒤로 → 서버 rev %s · 패드가 맞춘 rev %s" % (rb, sb["rev"]))
            if sb["rev"] != rb: raise SystemExit("BAD 시험 준비 실패 — 패드가 서버 rev 와 안 맞음 %s %s" % (sb, rb))
            # ③ 휴대폰 A — 로그인 → 받아 옴 → 💎 50 → 뒤로 (저장)
            alog = []
            actx, ap = await device(br, errs, "A", {"width": 390, "height": 844}, alog)
            s = await login(ap); sa = await eval_ok(ap, ST)
            info.append("③ 휴대폰 로그인 → %s · 휴대폰 rev %s" % (s or "받아 와서 새로 켜짐", sa["rev"]))
            if sa["rev"] != rb: raise SystemExit("BAD 시험 준비 실패 — 휴대폰이 서버 기록을 못 받음 %s" % sa)
            await ap.evaluate("()=>{ Wallet.adjust(50, '휴대폰에서 공부'); }")
            await ap.evaluate(VIS, True)
            m = await wait_rev(rb + 1, uid); ra = m.get("rev")
            info.append("③ 휴대폰 뒤로 → 서버 rev %s · 💎 %s" % (ra, (m.get("sm") or {}).get("g")))
            if ra != rb + 1 or (m.get("sm") or {}).get("g") != 50: raise SystemExit("BAD 시험 준비 실패 — 휴대폰 저장이 서버에 안 감 %s" % m.get("sm"))
            await actx.close()
            # ④ 패드 다시 보임
            g0 = sb["gems"]; n0 = len(blog); t0 = time.time()
            await bp.evaluate("()=>{ window.__hyOld=1; }")
            await bp.evaluate(VIS, False); await bp.wait_for_timeout(3000)
            if not await eval_ok(bp, "()=>!!window.__hyOld"): await settle(bp, 1500)   # 받아 와서 새로 켜졌으면 다 뜰 때까지
            asked = [x[1:] for x in blog[n0:] if x[0] - t0 < 3.5]
            s4 = await eval_ok(bp, ST)
            info.append("④ 패드 다시 보임 → 3초 안 서버 요청 %s · 💎 %s → %s · 패드 rev %s (서버 %s)" % (asked, g0, s4["gems"], s4["rev"], ra))
            pulled = s4["gems"] >= 50 and s4["rev"] == ra
            if not asked and not pulled:
                bad.append("④ 패드를 다시 켰는데 서버에 rev 를 묻지 않음(요청 0개) — 휴대폰에서 모은 💎 50 을 못 받고 💎 %s 그대로 · 서버 rev %s 인데 패드는 rev %s" % (s4["gems"], ra, s4["rev"]))
            elif not pulled:
                bad.append("④ 패드가 다시 보일 때 서버에 물었지만 휴대폰 기록(💎 50)을 안 받아 옴 %s" % s4)
            # ⑤ 패드에서 아이가 Daily 30 Stage 1-1 을 끝까지
            await bp.click("#btnGo"); await bp.wait_for_timeout(800)
            await bp.click("#selRule [data-v=daily]"); await bp.wait_for_timeout(1500)
            st = await bp.evaluate("()=>({set:StudyUI.set, pop:document.getElementById('stPop').classList.contains('on')})")
            if not st["pop"]:
                await bp.click("#stPath .stDot[data-s='%s'][data-i='0']" % st["set"], timeout=5000, force=True)   # 지금 할 Stage 동그라미는 통통 튀어서 「멈춤」 기다림은 건너뜀 — 누름은 진짜 마우스
            await bp.wait_for_selector("#stPop [data-act='go'][data-i='0']", timeout=5000)
            await bp.click("#stPop [data-act='go'][data-i='0']")
            await bp.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
            taps, auto, last = await play(bp)
            await bp.wait_for_timeout(1200)
            s5 = await bp.evaluate(ST)
            info.append("⑤ 패드 Stage 1-1 풀이 (진짜 누름 %d · SOLVE %d · %s) → 별 lv %s · 💎 %s" % (taps, auto, last, s5["lv"], s5["gems"]))
            if last != "done" or s5["lv"] < 1: raise SystemExit("BAD 시험 준비 실패 — Stage 1-1 을 끝까지 못 풂 %s %s" % (last, s5))
            # 잠깐 다른 앱 → 돌아옴 → 스테이지로 → 메뉴로(첫 화면)
            n1 = len(blog)
            await bp.evaluate(VIS, True); await bp.wait_for_timeout(1200)
            await bp.evaluate(VIS, False); await bp.wait_for_timeout(1500)
            info.append("⑤ 끝 화면에서 다른 앱 갔다 옴 → 요청 %s · pend %s" % ([x[1:] for x in blog[n1:]], await bp.evaluate("()=>Acct.pend|0")))
            n2 = len(blog)
            await bp.evaluate("()=>{ window.__hyOld=1; }")
            await bp.click("#stDone #stBack"); await bp.wait_for_timeout(700)
            await bp.click("#sbBar [data-sb=close]"); await bp.wait_for_timeout(3000)
            if not await eval_ok(bp, "()=>!!window.__hyOld"): await settle(bp, 2000)
            toast = await eval_ok(bp, "()=>[...document.querySelectorAll('.hyToast, #hyToast, .toast')].map(e=>e.innerText).join(' | ').slice(0,160)")
            s6 = await eval_ok(bp, ST)
            info.append("⑥ 첫 화면 → 요청 %s · 패드 별 lv %s · 💎 %s · 알림 %r" % ([x[1:] for x in blog[n2:]], s6["lv"], s6["gems"], toast))
            await bp.wait_for_timeout(1500)
            K = db()["db"]["kacct"][uid]; mm = K.get("main") or {}
            sd = main_lv(mm) or {}
            mlv = sum(1 for v in (sd.get("lv") or {}).values() if v and v > 0)
            parks = [(k, v.get("why"), (v.get("sm") or {})) for k, v in (K.get("park") or {}).items() if v.get("dev") == bdk]
            pk_lv = [k for k, v in (K.get("park") or {}).items() if v.get("dev") == bdk and (v.get("sm") or {}).get("st", 0) >= 1]
            info.append("⑥ 서버 main rev %s · 💎 %s · 별 Stage 수 %s · 패드 기기 park %s" % (mm.get("rev"), (mm.get("sm") or {}).get("g"), mlv, parks))
            if s6["lv"] < 1 and mlv < 1:
                bad.append("⑥ 패드에서 끝낸 Stage 1-1 별(⭐)이 사라짐 — 패드 lv %s · 서버 main 에 별 Stage %s개%s · 「여기서 한 것은 선생님께 맡겨 뒀어요」 (되살릴 화면 없음)"
                           % (s6["lv"], mlv, " · park(conflict)에만 있음 " + str(pk_lv) if pk_lv else ""))
            elif s6["lv"] < 1 or mlv < 1:
                bad.append("⑥ Stage 1-1 별이 한쪽에만 남음 — 패드 lv %s · 서버 main 별 Stage %s개" % (s6["lv"], mlv))
            if s6["gems"] < 50 or (mm.get("sm") or {}).get("g", 0) < 50:
                bad.append("⑥ 휴대폰에서 모은 💎 50 이 빠짐 — 패드 💎 %s · 서버 💎 %s" % (s6["gems"], (mm.get("sm") or {}).get("g")))
            await br.close(); br = None
    except SystemExit as e:
        bad.append(str(e).replace("BAD ", "", 1))
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.terminate()
        try: node.wait(timeout=5)
        except Exception: node.kill()
    for x in info: print("   " + x, flush=True)
    print("errs", real_errs(errs)[:5])
    if bad:
        for b in bad: print("BAD " + b)
        sys.exit(1)
    print("OK 뒤에 둔 패드를 다시 켜면 서버 기록(휴대폰 💎 50)을 받아 오고, 그 뒤 패드에서 끝낸 Stage 1-1 별도 서버·패드에 남음")
    sys.exit(0)

if __name__ == "__main__":
    asyncio.run(main())
