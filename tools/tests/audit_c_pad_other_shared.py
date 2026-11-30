"""(audit 1차 · v742) 공용 패드 — 달리기 최고 점수(hyeng_best_v1)·학습 기록(hyeng_stats_v1)이 아이마다 따로인지 보는 재현 시험

무엇을 보나
  계정이 켜진 학원(진짜 Code.gs + 가짜 시트 + 가짜 Firebase = fake_acct_srv.js)의 공용 패드
  (이름 「한양1반」 · 갤럭시 탭 800×1280 · 진짜 터치 · 한국 시간)에서
  ① 공용 패드는 계정 로그인 창이 안 뜨고 예전처럼 이름 고르기를 쓰는지 (그래서 아래 기록은 기기 저장 칸에만 있음)
  ② 아이 A(토토)가 이름 고르기 창에서 자기 이름을 누르고 「게임 시작」 → Adventure → Normal → Grade 3-4 → START
     → 달리다가 ❚❚ → 「그만하기」. A 결과 = 🏆 최고 기록 (첫 판)
  ③ 4분 뒤(시계만 앞으로) 다음 아이 B(별사탕)가 같은 패드에서 「게임 시작」 → 「토토 맞아요?」 → 「바꾸기」 → 자기 이름.
     B 는 아직 아무것도 안 했는데
       · 🎯 오늘의 미션 → 📊 이달의 나 달력에 「공부한 날」이 생겼는지 (A 가 달린 날)
       (📊 학습 기록 단추는 첫 화면에서 숨겨져 있어 판정에서 뺌 — 값만 참고로)
  ④ B 가 처음 달린 판(A 보다 점수 낮음)이 「🏆 최고 기록」(왕관 메달)인지 — 앞 아이 A 의 900점과 비교되면 안 됨
  준비로만 evaluate: 공용 패드 이름·명단(지어낸 아이 둘)·계정 켜기 · 첫 이름 고르기 창 열기(보스가 없으면 길 화면에 이름 단추가 없음)
  · 시계 앞으로 · 달리는 중 점수 넣기(실제로 달려 점수를 내는 건 길어서 G.score 만) · 값 읽기.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음 · HY_FB_LOCAL · 시트 주소·/kacct 는 가짜 node 로).
  보고의 나머지(도전장 💎 hyeng_duel_gem · 레이드 이름 hyeng_raid_name · 마지막 한 것 hyeng_last_kind · 캐릭터 열림 hyeng_unlock_v1)는
  화면 영향이 작거나 긴 준비(다른 기기의 도전장)가 필요해 판정에 넣지 않고 저장 칸만 「참고」로 찍음.

버그가 있으면 (Best·Stats 가 Kid.k 를 안 써서 패드 하나에 한 칸)
  「BAD 공용 패드 달리기 최고 점수·학습 기록이 아이별이 아님 — …」 이 찍히고 exit 1
고쳐지면 「OK …」 한 줄 · exit 0
시험 준비가 안 되면(이름이 안 바뀜 · 달리기가 안 시작됨 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, subprocess, urllib.request
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = 10300 + (os.getpid() % 300)          # 다른 점검자(acct723 = 8790~8989 · pad_use_time = 9400~9799)와 겹치지 않게 프로세스마다 다르게
FBH = "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"
_W = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out"); os.makedirs(_W, exist_ok=True)   # git 에 안 올리는 out/ 아래
SHOT = (_W + "/pad_other_shared_") if os.path.isdir(_W) else None   # 스크린샷은 out/ 아래(git 에 안 올림)

ROSTER = {"k": {"r1": {"n": "토토", "t": "t1"}, "r2": {"n": "별사탕", "t": "t1"}}, "t": {"t1": {"n": "돌고래반", "e": "🐬"}}}   # 지어낸 별명

def http(method, path, body=None):
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), data=(body.encode() if isinstance(body, str) else body), method=method)
    try:
        with urllib.request.urlopen(req, timeout=10) as r: return r.status, r.read().decode()
    except urllib.error.HTTPError as e: return e.code, e.read().decode()

async def wire(pg):
    """시트 서버 주소 → 가짜 node(진짜 Code.gs) · Firebase /kacct·/kdev → 가짜 Firebase (나머지 /hy 는 HY_FB_LOCAL)"""
    async def gs(r):
        st, body = http("POST", "/gs", r.request.post_data or "{}"); await r.fulfill(status=200, body=body, content_type="application/json")
    async def fbr(r):
        u = r.request.url; p = u[len(FBH):]
        if not (p.startswith("/kacct") or p.startswith("/kdev")): return await r.fallback()
        path, _, q = p.partition("?"); st, body = http(r.request.method, "/fb" + path + ("?" + q if q else ""), r.request.post_data)
        await r.fulfill(status=st, body=body, content_type="application/json")
    await pg.route("https://script.google.com/**", gs)
    await pg.route(FBH + "/**", fbr)

# 시계 — Date 만 앞으로 (타이머는 진짜 시간 · 앞당긴 양은 이 탭 sessionStorage 에)
CLOCK = """(()=>{ const RD=Date, N=RD.now.bind(RD); let off=0; try{ off=+sessionStorage.getItem('__hyOff')||0; }catch(e){}
  function D(...a){ if(!new.target) return RD(); return a.length ? new RD(...a) : new RD(N()+off); }
  D.prototype=RD.prototype; D.now=()=>N()+off; D.UTC=RD.UTC; D.parse=RD.parse;
  window.Date=D; window.__hyJump=ms=>{ off+=ms; try{ sessionStorage.setItem('__hyOff', String(off)); }catch(e){} return off; }; })();"""
SEED = """(()=>{ if(sessionStorage.getItem('_sd')) return; sessionStorage.setItem('_sd','1');
  localStorage.setItem('hyeng_nick','한양1반'); localStorage.removeItem('hyeng_tag'); localStorage.removeItem('hyeng_pad_owner'); })();"""

ST = """()=>{ const k=Kid.get()||{}, ui=document.getElementById('acctUI');
  return {who:k.n||null, kid:k.id||null, shared:Kid.shared(), acct:Acct.usable(), login:!!(ui && ui.classList.contains('on')), kk:Kid.k('hyeng_best_v1'),
    keys:Object.keys(localStorage).filter(x=>/^hyeng_(best_v1|stats_v1|bookbest_v1|unlock_v1|last_kind|duel_gem|raid_name|mon_v1|setup_v1|gems_v1|wallet)/.test(x)).sort()}; }"""
RES = """()=>{ const h=document.getElementById('oHighlight'), m=document.getElementById('oMedal');
  return {on:document.getElementById('scOver') ? document.getElementById('scOver').classList.contains('on') : null, hl:(h.innerText||'').trim(), hlc:h.className,
    crown:!!m && m.style.display!=='none' && /^100%/.test(m.style.backgroundPosition||''), medal:m ? m.style.backgroundPosition : '', score:(document.getElementById('oScore')||{}).innerText||''}; }"""

async def tap(pg, sel, timeout=8000):
    await pg.wait_for_selector(sel, state="visible", timeout=timeout)
    loc = pg.locator(sel).first
    await loc.scroll_into_view_if_needed()
    await loc.tap()

async def run_once(pg, score, stage, right, wrong, tag):
    """첫 화면 「게임 시작」 → Adventure → Normal → Grade 3-4 → 전부 섞어서 → START → ❚❚ → 그만하기 (점수만 evaluate 로 넣음)"""
    await tap(pg, "#selRule [data-v=normal]"); await pg.wait_for_timeout(500)
    await tap(pg, "#selDiff [data-v=normal]"); await pg.wait_for_timeout(250)
    await tap(pg, "#btnStepNext"); await pg.wait_for_timeout(500)
    await tap(pg, "#selSet [data-v=elem]"); await pg.wait_for_timeout(500)
    await tap(pg, "#bkGo"); await pg.wait_for_timeout(600)
    await tap(pg, "#btnStart")
    await pg.wait_for_function("()=>G.running===true", timeout=20000); await pg.wait_for_timeout(1500)
    await pg.evaluate("(o)=>{ G.score=o.s; G.stage=o.st; G.right=o.r; G.wrong=o.w; }", {"s": score, "st": stage, "r": right, "w": wrong})   # 준비: 이만큼 달렸다
    await tap(pg, "#pauseBtn"); await pg.wait_for_timeout(500)
    await tap(pg, "#btnGiveUp")
    await pg.wait_for_function("()=>!G.running && (document.getElementById('oScore')||{}).innerText!==''", timeout=15000); await pg.wait_for_timeout(1800)
    r = await pg.evaluate(RES)
    if SHOT: await pg.screenshot(path=SHOT + tag + ".png")
    return r

async def main():
    errs = []; oops = []; info = {}
    node = subprocess.Popen(["node", os.path.join(HERE, "fake_acct_srv.js"), str(PORT)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    try:
        line = node.stdout.readline()
        if "READY" not in line: raise RuntimeError("가짜 서버가 안 뜸: " + line)
        async with async_playwright() as p:
            br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
            try:
                ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
                await ctx.add_init_script("window.HY_FB_LOCAL=1;")
                await ctx.add_init_script(CLOCK); await ctx.add_init_script(SEED)
                pg = await ctx.new_page()
                pg.on("pageerror", lambda e: errs.append(str(e)))
                pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
                await boot(pg); await wire(pg)
                await pg.evaluate("(R)=>FB.ready().then(()=>Promise.all([FB.set('/hy/roster', R), FB.set('/hy/acon', {on:1})]))", ROSTER)   # 준비: 명단 · 🔐 계정 켜기
                await pg.reload(); await settle(pg, 2200)
                await pg.evaluate("()=>{ const s=document.getElementById('shNews'); if(s && s.classList.contains('on')) document.getElementById('btnNewsOk').click(); try{ Voice.supported=()=>false; }catch(e){} }")
                s0 = await pg.evaluate(ST); info["s0"] = s0
                print("① 공용 패드(한양1반) · 계정 켜짐 →", {k: s0[k] for k in ("shared", "acct", "login")}, "· 명단", await pg.evaluate("()=>Object.keys(HyBoss.kids()).length"), "명")
                if not s0["shared"] or s0["acct"] or s0["login"]: oops.append("공용 패드가 아님 / 로그인 창이 뜸 %s" % s0)

                # ② 아이 A(토토) — 이름 고르기 창 → 토토 (진짜 터치)
                await pg.evaluate("()=>KidPick.open(()=>{})")   # 준비: 보스가 없으면 길 화면 이름 단추가 없어서 창만 엶
                await tap(pg, "#kidPick .kpK[data-kp='r1']"); await pg.wait_for_timeout(300)
                await tap(pg, "#btnGo"); await pg.wait_for_timeout(400)
                if await pg.evaluate("()=>!!document.getElementById('kidAsk')"): oops.append("A 가 방금 골랐는데 「맞아요?」가 뜸")
                a = await run_once(pg, 900, 6, 12, 2, "A_result")
                sa = await pg.evaluate(ST); info["a"] = a
                print(f"② A({sa['who']}) 첫 판 결과: 점수 {a['score']} · 왕관 {a['crown']} · 「{a['hl']}」 · 저장 칸 {sa['keys']}")
                if sa["kid"] != "r1": oops.append("A 로 안 골라짐 %s" % sa["kid"])
                if not a["crown"]: oops.append("A 첫 판이 최고 기록이 아님 (시험 준비 확인) %s" % a)
                await tap(pg, "#btnMain"); await pg.wait_for_timeout(600)

                # ③ 4분 뒤 — 다음 아이 B(별사탕): 「게임 시작」 → 「토토 맞아요?」 → 「바꾸기」 → 별사탕
                await pg.evaluate("()=>window.__hyJump(4*60000)")
                await tap(pg, "#btnGo")
                await pg.wait_for_selector("#kidAsk [data-ka='c']", timeout=6000)
                ask = await pg.evaluate("()=>(document.querySelector('#kidAsk b')||{}).textContent||''")
                await tap(pg, "#kidAsk [data-ka='c']")
                await tap(pg, "#kidPick .kpK[data-kp='r2']"); await pg.wait_for_timeout(500)
                sb = await pg.evaluate(ST); info["sb"] = sb
                print(f"③ 「{ask}」 → 바꾸기 → B({sb['who']}) · B 저장 칸 이름 예: {sb['kk']}")
                if sb["kid"] != "r2": oops.append("B 로 안 바뀜 %s" % sb["kid"])
                await tap(pg, "#btnBack"); await pg.wait_for_timeout(500)          # 고르기 화면 → 첫 화면
                await pg.wait_for_function("()=>document.getElementById('scStart').classList.contains('on')", timeout=8000)
                res_vis = await pg.evaluate("()=>{ const b=document.getElementById('btnResume'); return !!b && b.style.display!=='none' ? b.innerText.replace(/\\n/g,' ') : ''; }")
                print(f"   (참고) B 로 바꾼 직후 첫 화면 「이어서 하기」: {res_vis or '안 보임'} · B 의 LastSetup: {await pg.evaluate('()=>JSON.stringify(LastSetup.get())')}")

                # B: 🎯 오늘의 미션 → 📊 이달의 나
                await tap(pg, "#dmBtn"); await pg.wait_for_timeout(500)
                await tap(pg, "#dmView [data-dmmon]"); await pg.wait_for_timeout(600)
                mon = await pg.evaluate("""()=>{ const d=document.getElementById('monMt'); if(!d) return null; const e=d.querySelector('.mnCal em');
                  return {title:(d.querySelector('h3')||{}).innerText||'', days:e ? e.innerText : '', stars:d.querySelectorAll('.mnG i.on').length, msg:(d.querySelector('.mnMsg')||{}).innerText||''}; }""")
                info["mon"] = mon
                print(f"   B 📊 이달의 나: {mon}")
                if SHOT: await pg.screenshot(path=SHOT + "B_month.png")
                await tap(pg, "#monMt [data-mn=x]"); await pg.wait_for_timeout(300)

                # (📊 학습 기록 drawStats 도 hyeng_stats_v1 을 바로 읽지만 첫 화면에서 단추가 숨겨져 있어(#scStart #btnStats display:none) 아이에게는 안 보임 → 판정에서 뺌)
                info["stt"] = await pg.evaluate("()=>({games:Stats.all().games|0})")
                # ④ B 첫 판 (A 보다 낮은 500점)
                await tap(pg, "#btnGo"); await pg.wait_for_timeout(400)
                if await pg.evaluate("()=>!!document.getElementById('kidAsk')"): oops.append("B 가 방금 골랐는데 「맞아요?」가 뜸")
                b = await run_once(pg, 500, 4, 8, 2, "B_result")
                sb2 = await pg.evaluate(ST); info["b"] = b; info["sb2"] = sb2
                print(f"   (참고) B 가 달리기 전에 보는 Stats 누적 판수 {info['stt']['games']} (0 이어야 · 1 이면 A 판 — 📊 학습 기록 화면은 숨겨져 판정에서 뺌)")
                print(f"④ B({sb2['who']}) 첫 판 결과: 점수 {b['score']} · 왕관 {b['crown']} · 「{b['hl']}」")
                print("   (참고) 판이 끝난 뒤 저장 칸:", sb2["keys"])
                print("   (참고) 패드 한 칸 그대로인 다른 것:", await pg.evaluate("()=>({last_kind:localStorage.getItem('hyeng_last_kind'), duel_gem:localStorage.getItem('hyeng_duel_gem'), raid_name:localStorage.getItem('hyeng_raid_name'), unlock:!!localStorage.getItem('hyeng_unlock_v1') })"))
                if sb2["kid"] != "r2": oops.append("B 판이 B 이름이 아님 %s" % sb2["kid"])
            except Exception as e:
                oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
            finally:
                await br.close()
    finally:
        node.kill()
        try: node.wait(5)
        except Exception: pass

    re_ = real_errs(errs)
    print("errs", re_[:5])
    if oops or not all(k in info for k in ("a", "mon", "stt", "b")):
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "A·B 상태를 못 봄"); sys.exit(2)

    why = []
    mon, stt, b = info["mon"] or {}, info["stt"], info["b"]
    try: nd = int("".join(ch for ch in (mon.get("days") or "0") if ch.isdigit()) or 0)
    except Exception: nd = -1
    if nd != 0 or (mon.get("stars") or 0) > 0:
        why.append(f"아무것도 안 한 B 의 📊 이달의 나 = 공부한 날 {mon.get('days')} · ⭐ {mon.get('stars')}칸 「{mon.get('msg')}」 (A 가 달린 날 — hyeng_stats_v1 을 합침)")
    games = stt.get("games")
    if not b["crown"] or "최고 기록" not in b["hl"]:
        why.append(f"B 의 첫 달리기(500점)가 🏆 최고 기록이 아님 — 왕관 {b['crown']} · 「{b['hl']}」 (A 의 900점과 비교 — hyeng_best_v1 이 패드 한 칸)")
    if why:
        print("BAD 공용 패드 달리기 최고 점수(hyeng_best_v1)·학습 기록(hyeng_stats_v1 → 이달의 나 달력)이 아이별이 아님 — " + " / ".join(why) + f" · 저장 칸 {info['sb2']['keys']} (B 칸 이름은 {info['sb']['kk']} 이어야)")
        sys.exit(1)
    print(f"OK 공용 패드 아이마다 따로 — B 이달의 나 {mon.get('days')} · (B 가 보는 Stats 누적 {games}판) · B 첫 판 🏆 최고 기록 (「{b['hl']}」)")
    sys.exit(0)

asyncio.run(main())
