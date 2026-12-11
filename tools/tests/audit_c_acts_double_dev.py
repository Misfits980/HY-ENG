"""(audit 1차 · v742) C. 계정·저장 — 선생님 조치 💎 가 같은 계정의 기기마다 또 들어오는지

   무엇을 보나
   - 아이 계정 토토 하나를 기기 두 대(A = 예전부터 쓰던 태블릿 · B = 폰)에서 같이 씀. 지갑(💎)은 /kacct 로 두 기기가 같이 씀.
   - 선생님이 관리 화면 👥 아이 카드의 💎 를 두 번 눌러 토토에게 💎 +10 을 보냄 (진짜 Code.gs actAdd → 가짜 시트 「조치」 줄).
   - ① A 가 켜져서 받음(+10) → 저장 → B(새 폰)가 로그인·승인 → 계정 기록을 받아 옴 → B 가 같은 줄을 또 받음?
   - ② (보고서 그대로의 순서) 선생님이 💎 +10 을 한 번 더 → A 가 받고 저장 → 나중에 B(이미 쓰던 폰)를 켬
        → B 가 계정 기록을 받아 오고(새로 켜짐) → 같은 줄을 또 받음?
        (Apps Script 조치 답이 계정 기록 받기보다 늦게 오는 순서 — 실제 Apps Script 는 1~3초 · Firebase 는 짧음.
         답이 먼저 오면 B 것이 맡김(park)으로 가고 +10 은 한 번만 남음 = 반박 담당 메모 5번)
   - 서버(Code.gs actsFor_)는 「처리」 칸에 이 기기 dev 가 있을 때만 줄을 빼고, 게임은 기기에만 있는 hyeng_acts_v1(Move.SKIP)만 봄.

   버그가 있으면
   - 「BAD ① 새 기기 …」 / 「BAD ② 다시 켠 폰 …」 — 선생님이 한 번 보낸 💎 +10 이 계정 지갑에 +20 으로 들어감(서버 /kacct 💎 · A·B 화면 💎 · 시트 「처리」 칸에 기기 2대).
   - 고쳐지면 두 경우 모두 +10 한 번만 → 「OK …」 · exit 0.

   진짜 Code.gs + 가짜 시트 + 가짜 Firebase(fake_acct_srv.js) 를 node 로 띄움. fake_acct_srv.js 는 POST 만 받으므로
   이 시험이 node -e 로 GET(doGet: act=1 · notice=1) 길을 하나 더 붙여서 띄움 (저장소 파일은 안 고침 · 임시 파일 없음).
   cd tools/tests && python3 audit_c_acts_double_dev.py"""
import asyncio, sys, os, subprocess, json, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from acct723 import http, db, wire, ui, typeId, pin, PORT, ROSTER
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
FAKE = os.path.join(HERE, "fake_acct_srv.js")
# fake_acct_srv.js 를 그대로 읽어서 GET /gsget(= Code.gs doGet) · GET /acts(= 시트 「조치」) 길만 붙여 돌림
SRV_JS = r"""
const fs = require("fs"), path = require("path"); const F = process.env.HY_FAKE; let s = fs.readFileSync(F, "utf8");
const hook = 'if (u.pathname === "/gs"){'; if (s.indexOf(hook) < 0) throw new Error("fake_acct_srv.js 모양이 바뀜");
s = s.replace(hook, 'if (u.pathname === "/gsget"){ const P = {}; u.searchParams.forEach((v, k)=>{ P[k] = v; }); res.end(ctx.doGet({parameter:P}).getContent()); return; }'
  + ' if (u.pathname === "/acts"){ res.end(JSON.stringify(book["조치"] ? book["조치"].d : [])); return; } ' + hook);
new Function("require", "__dirname", "process", s)(require, path.dirname(F), {argv:["node", F, process.env.HY_PORT]});
"""
# ② 에서만: B 의 Apps Script 조치 답(GET act=1)을 「계정 기록 받기(새로 켜짐)」보다 늦게 줌 — 실제 Apps Script 는 1~3초(처음엔 더) · Firebase 는 짧음.
#    이 기기 시험은 무거워서 계정 확인이 3초 넘게 걸리기도 해서, 초 대신 「한 번 새로 켜질 때까지(최대 8초)」 잡아 둠
NAV = {}      # 기기 → 화면이 새로 켜진 횟수
HOLD = {}     # 기기 → 이 횟수가 될 때까지 조치 답을 잡아 둠
LOG = []; T0 = [time.time()]
def lg(m): LOG.append("%.1fs %s" % (time.time() - T0[0], m))

async def gsget(pg, tag):
    """Apps Script GET(?act=1 · ?notice=1 …) 을 진짜 Code.gs doGet 으로 (acct723.wire 는 POST 만)"""
    async def h(r):
        if r.request.method != "GET": return await r.fallback()
        u = r.request.url; q = urllib.parse.urlparse(u).query
        act = "act=1" in q
        if act and NAV.get(tag, 0) < HOLD.get(tag, 0):
            lg("[%s] 조치 묻기 보냄" % tag); w = 0
            while NAV.get(tag, 0) < HOLD[tag] and w < 80: await asyncio.sleep(0.1); w += 1
        st, body = http("GET", "/gsget?" + q)
        if act:
            n = len((json.loads(body) or {}).get("list") or [])
            lg("[%s] 조치 답 %d줄" % (tag, n))
        try: await r.fulfill(status=200, body=body, content_type="application/json")
        except Exception: lg("[%s] (조치 답이 왔을 때 이미 새로 켜짐 → 버려짐)" % tag)
    await pg.route("https://script.google.com/**", h)
    def nav(f):
        if f == pg.main_frame and f.url.startswith(ORIGIN):
            NAV[tag] = NAV.get(tag, 0) + 1
            if tag in HOLD: lg("[%s] 새로 켜짐" % tag)
    pg.on("framenavigated", nav)

def acct():
    D = db()["db"].get("kacct", {}); uid = list(D.keys())[0] if D else ""
    m = D.get(uid, {}).get("main", {}) if uid else {}
    return m.get("rev"), (m.get("sm") or {}).get("g"), len(D.get(uid, {}).get("park", {}) or {}) if uid else 0

def acts_rows():
    try: return json.loads(http("GET", "/acts")[1])[1:]
    except Exception: return []

HIDE = """(h)=>{ if(h){ Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'}); }
  else { delete document.hidden; delete document.visibilityState; } document.dispatchEvent(new Event('visibilitychange')); }"""

async def gems(pg): return await eval_ok(pg, "()=>Wallet.gems()")

async def away(pg, tag):
    """아이가 앱을 내림(홈 버튼) → 게임이 계정에 저장 (acct.js visibilitychange) → 앱을 닫음"""
    r0 = acct()[0]
    await pg.evaluate(HIDE, True)
    for _ in range(25):
        await pg.wait_for_timeout(300)
        if acct()[0] != r0: break
    await pg.wait_for_timeout(300)
    await pg.goto("about:blank")
    rv, g, _ = acct(); print("   [%s] 앱 내림 → 저장 · 서버 rev %s → %s · 💎 %s" % (tag, r0, rv, g), flush=True)

async def note(pg):
    """선생님 소식 쪽지(📮)가 떴으면 글을 읽고 「확인」을 누름"""
    t = await eval_ok(pg, "()=>{ const e=document.getElementById('actNote'); return e && e.classList.contains('on') ? e.innerText.replace(/\\s+/g,' ') : ''; }")
    if t:
        try: await pg.click("#actNote button", timeout=3000)
        except Exception: pass
    return t

async def wait_home(pg, ms=6000):
    """새로 켜짐(계정 기록 받기)이 끝나고 조치 처리까지 기다림"""
    await pg.wait_for_timeout(ms)
    try: await pg.wait_for_load_state("load")
    except Exception: pass
    await pg.wait_for_timeout(1200)

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    env = dict(os.environ, HY_FAKE=FAKE, HY_PORT=str(PORT))
    node = subprocess.Popen(["node", "-e", SRV_JS], stdout=subprocess.PIPE, text=True, env=env)
    assert "READY" in node.stdout.readline()
    br = None
    try:
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            def hook(pg, tag):
                pg.on("pageerror", lambda e: errs.append(tag + " " + str(e)))
                pg.on("console", lambda m: errs.append(tag + " " + m.text) if m.type == "error" else None)
            # ── 선생님 기기: 계정 만들기 · 켜기 ──
            tctx = await br.new_context(viewport={"width": 1100, "height": 900}); tp = await tctx.new_page(); hook(tp, "T")
            await tp.add_init_script("window.HY_FB_LOCAL=1"); await boot(tp); await wire(tp); await gsget(tp, "T")
            await tp.evaluate("""(R)=>FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'TK'); localStorage.setItem('hyeng_teacher_dev','1'); })""", ROSTER)
            await tp.reload(); await tp.wait_for_timeout(2000)
            await tp.evaluate("()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); Admin.open(); }"); await tp.wait_for_timeout(800)
            await tp.evaluate("()=>{ Admin._tab('acct'); }"); await tp.wait_for_timeout(1500)   # (v753 P1-F) 🔐 아이 계정 = ⚙️ 설정 → 🔐 계정 (👥 아이들 아래에서 옮김)
            await tp.click("#acAdm [data-acx=mk]"); await tp.wait_for_timeout(300)
            await tp.fill('#acAdm [data-mki="r1"]', "toto"); await tp.fill('#acAdm [data-mkb="r1"]', "150309")
            await tp.fill('#acAdm [data-mki="r2"]', "byul"); await tp.fill('#acAdm [data-mkb="r2"]', "150410")
            await tp.fill('#acAdm [data-mki="r3"]', ""); await tp.fill('#acAdm [data-mkb="r3"]', "")
            await tp.click("#acAdm [data-acx=mkgo]"); await tp.wait_for_timeout(1500)
            await tp.click("#acAdm [data-acx=on]"); await tp.wait_for_timeout(900)

            async def kid(tag, seed=None):
                ctx = await br.new_context(viewport={"width": 390, "height": 844}); pg = await ctx.new_page(); hook(pg, tag)
                await pg.add_init_script("window.HY_FB_LOCAL=1"); await boot(pg); await wire(pg); await gsget(pg, tag)
                await pg.evaluate("""(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))""", ROSTER)
                if seed: await pg.evaluate(seed)
                await pg.reload(); await pg.wait_for_timeout(2200)
                return ctx, pg
            async def until(pg, s, n=25):
                for _ in range(n):
                    if await ui(pg) == s: return True
                    await pg.wait_for_timeout(400)
                return False

            # ── A: 예전부터 쓰던 태블릿 (💎100 · 태그 있음) → 토토 로그인 ──
            actx, ap = await kid("A", "()=>{ localStorage.setItem('hyeng_nick','토토'); Wallet.adjust(100, '시험'); return Tag.sync(); }")
            await ap.click('#acctUI [data-s=home] .acGold'); await typeId(ap, "toto"); await ap.click("#acIdNext"); await pin(ap, "150309")
            # (v753 P0) 서버 v33(v751)부터 태그 있는 기기도 처음 로그인은 선생님 승인 (태그 믿기는 「승인 없이 N일」 때만) → A 도 기다리는 화면 → 선생님 ✅ → 「이 기기 기록 맞아요?」
            for _ in range(40):
                if await ui(ap) in ("wait", "mine"): break
                await ap.wait_for_timeout(400)
            if await ui(ap) == "wait":
                await tp.click("#acAdm [data-acx=re]"); await tp.wait_for_timeout(1500)
                await tp.click("#acAdm [data-acx=ap]"); await tp.wait_for_timeout(500)
            if not await until(ap, "mine", 50): ok(False, "준비 실패: A 로그인 → 「이 기기 기록 맞아요?」가 안 뜸 (%s)" % await ui(ap)); raise SystemExit
            await ap.click("#acctUI [data-mine=mine]")
            await until(ap, "wel"); await ap.click('#acctUI [data-go=done]'); await ap.wait_for_timeout(500)
            rv, g, _ = acct(); print("A 로그인 · 서버 rev %s · 💎 %s" % (rv, g), flush=True)
            if g != 100: ok(False, "준비 실패: A 기록이 서버에 안 올라감 (rev %s 💎 %s)" % (rv, g)); raise SystemExit
            await ap.goto("about:blank")   # A 는 닫아 둠

            # ── 선생님: 👥 토토 카드 💎 두 번 → 💎 +10 ──
            async def praise(want):
                await tp.evaluate("()=>{ Admin._tab('class'); }"); await tp.wait_for_timeout(1200)   # (v753 P1-F) 👥 아이들 = 💎 카드 · 🔐 계정은 ⚙️ 설정이라 갔다가 돌아옴
                await tp.click('#shAdmin [data-ad=kdGem1][data-k=r1]'); await tp.wait_for_timeout(400)
                await tp.click('#shAdmin [data-ad=kdGem1][data-k=r1]'); await tp.wait_for_timeout(1500)
                m = await tp.evaluate("()=>(document.getElementById('adMsg')||{}).innerText||''")
                rows = acts_rows(); print("선생님 💎 → 「%s」 · 시트 조치 %d줄" % (m.strip()[:40], len(rows)), flush=True)
                if len(rows) != want: ok(False, "준비 실패: 선생님 💎 가 시트 「조치」에 안 들어감 (%d줄)" % len(rows)); raise SystemExit
                await tp.evaluate("()=>{ Admin._tab('acct'); }"); await tp.wait_for_timeout(1200)
            await praise(1)

            # ── ① A 가 켜져서 받음 → 저장 → B(새 폰)가 로그인·승인 ──
            await ap.goto(ORIGIN + "index.html"); await wait_home(ap)
            na = await note(ap); ga = await gems(ap); print("A 켬: 쪽지 「%s」 · A 💎 %s" % (na[:50], ga), flush=True)
            if ga != 110: ok(False, "준비 실패: A 가 조치를 못 받음 (💎 %s)" % ga); raise SystemExit
            await away(ap, "A")
            g1 = acct()[1]
            bctx, bp = await kid("B")
            await bp.click('#acctUI [data-s=home] .acGold'); await typeId(bp, "toto"); await bp.click("#acIdNext"); await pin(bp, "150309")
            await until(bp, "wait"); await bp.click('#acctUI [data-go=guest]'); await bp.wait_for_timeout(300)
            await tp.click("#acAdm [data-acx=re]"); await tp.wait_for_timeout(1500)
            await tp.click("#acAdm [data-acx=ap]"); await tp.wait_for_timeout(500)
            for _ in range(40):      # 승인 → 계정 기록 받기 → 새로 켜짐
                try:
                    if await bp.evaluate("()=>Acct.on() && Wallet.gems()") >= 110: break
                except Exception: pass
                await bp.wait_for_timeout(500)
            await wait_home(bp)
            nb = await note(bp); gb = await gems(bp)
            print("B 승인 뒤: 쪽지 「%s」 · B 💎 %s" % (nb[:50], gb), flush=True)
            await away(bp, "B")
            g2 = acct()[1]
            ok(gb == 110 and g2 == g1 == 110, "① 새 기기: 선생님 💎 +10 한 번 → B 💎 %s · 서버 💎 %s → %s (A 가 이미 받은 줄을 B 가 또 받으면 120)" % (gb, g1, g2))

            # ── ② 보고서 순서: 💎 +10 한 번 더 → A(태블릿) 받고 저장 → 나중에 B(이미 쓰던 폰)를 켬 ──
            await ap.goto(ORIGIN + "index.html"); await wait_home(ap, 7000)   # A 를 켬 → B 가 저장한 계정 기록을 받아 옴(새로 켜짐)
            await note(ap); print("A 켬(받아 옴): A 💎 %s" % await gems(ap), flush=True)
            await praise(2)
            await ap.reload(); await wait_home(ap)                             # 학원에서 태블릿을 다시 켬 → 새 조치
            na = await note(ap); ga = await gems(ap); print("A 다시 켬: 쪽지 「%s」 · A 💎 %s" % (na[:50], ga), flush=True)
            await away(ap, "A")
            g3 = acct()[1]
            HOLD["B"] = NAV.get("B", 0) + 2; LOG.clear(); T0[0] = time.time()   # 켜짐(+1) → 계정 기록 받고 새로 켜짐(+2) 전에 물은 조치는 그 뒤에 답
            bp.on("request", lambda rq: lg("[B] 계정 " + rq.method + " " + rq.url.split(".json")[0].split("/kacct/")[-1][-12:]) if "/kacct/" in rq.url else None)
            await bp.goto(ORIGIN + "index.html"); await wait_home(bp, 9000)
            nb = await note(bp); gb = await gems(bp)
            print("B 다시 켬: 쪽지 「%s」 · B 💎 %s" % (nb[:50], gb), flush=True)
            for l in LOG: print("   " + l)
            await away(bp, "B")
            g4 = acct()[1]
            ok(g3 is not None and g4 is not None and g4 - g3 == 0 and ga - g2 == 10, "② 다시 켠 폰: 선생님 💎 +10 → A 받고 저장(서버 💎 %s → %s) → B 를 켜서 받아 옴 → 서버 💎 %s (B 가 또 받으면 +10 더)" % (g2, g3, g4))

            await ap.goto(ORIGIN + "index.html"); await wait_home(ap, 7000)
            gA = await gems(ap); rv, gS, pk = acct()
            rows = acts_rows()
            done = [str(r[5]).count("(") for r in rows]
            print("끝: 선생님이 보낸 💎 +10 × 2번 (100 → 120 이어야 함) · 서버 💎 %s · A 💎 %s · 맡김 %s개 · 시트 「처리」 칸 기기 수 %s" % (gS, gA, pk, done), flush=True)
            ok(gS == 120 and gA == 120, "계정 지갑 = 💎 100 + 10 + 10 = 120 (지금 서버 %s · A %s)" % (gS, gA))
    except SystemExit:
        pass
    finally:
        try:
            if br: await br.close()
        except Exception: pass
        node.kill()
    re_ = real_errs(errs); re_ = [e for e in re_ if "net::" not in e and "favicon" not in e]
    print("errs", re_[:5])
    if bad:
        print("BAD 선생님 조치 💎 가 같은 계정의 기기마다 또 들어옴 — " + bad[0]); sys.exit(1)
    print("OK 선생님 조치 💎 는 계정에 한 번만 들어옴 (기기 2대)"); sys.exit(0)

if __name__ == "__main__": asyncio.run(main())
