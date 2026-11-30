"""공용 패드 — 이번 주 보스가 없거나 Firebase 에 못 닿으면 이름을 안 묻고 Daily 30 이 시작되나 (audit 1차 · v742)

무엇을 보나
  공용 패드(이름 「한양패드1」)에 반 명단(아이A·아이B)이 있을 때, 아이가 시작 → Daily 30 을 누르면
  「👤 나는 누구?」 이름 고르기 창(#kidPick)이 떠야 한다. 이름을 안 고르면 그 판의 ★·💎 가 아이가 아닌 패드 칸으로 간다.
  지금 코드는 이름 묻기(v304)가 StudyUI.bossCard 안에서 「이번 주 보스가 있고 HyBoss.on()」 일 때만 돈다
  (index.html bossCard: `if(!B || !HyBoss.on()) return` 이 이름 묻기보다 앞에 있음).
  세 경우를 차례로 연다 (브라우저 하나 · 경우마다 새 기기):
    대조  Firebase 닿음(가짜 로컬) · 명단 있음 · 이번 주 보스 켜짐   → 이름 창이 떠야 함 (안 뜨면 시험 준비가 틀린 것 → exit 2)
    ①    Firebase 닿음(가짜 로컬) · 명단 있음 · 선생님이 이번 주 보스를 안 켬 → 이름 창이 떠야 함
    ②    Firebase 못 닿음(학원 와이파이) · 어제 받아 둔 명단 · 보스 없음 → 이름 창이 떠야 함
         이어서 Stage 1-1 을 손가락(touchscreen.tap)으로 끝까지 풀고, ★·💎·시트 이름이 누구에게 갔는지 본다.
         (이름 창이 뜨면 아이A 를 눌러 고르고 품 → ★·💎 가 아이A 칸 · 시트 이름 👤아이A 여야 함)
버그가 있으면
  「BAD ① … 이름 고르기 창이 안 뜸」 「BAD ② …」 줄과, ②에서 「BAD ★ 가 패드 칸 …」 「BAD 💎 …」 「BAD 시트 이름 = 한양패드1」 이 찍히고 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0.
진짜 Firebase·시트에는 요청하지 않음: ①·대조는 window.HY_FB_LOCAL(이 기기 안 가짜 Firebase) · ②는 harness route 가 Firebase 주소를 막음 ·
시트(Apps Script) 요청은 이 파일이 받아서 내용만 모음. 준비(명단·보스 설정·시계 넣기)만 evaluate/init_script, 누르기는 모두 진짜 터치.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
NOW = datetime(2026, 11, 18, 15, 0, 0, tzinfo=KST)        # 수요일 오후 3시 (한국) — 이번 주 월요일 = 2026-11-16
ROSTER = {"t": {"a1": {"n": "1반", "e": "🍎"}}, "k": {"k1": {"n": "아이A", "t": "a1"}, "k2": {"n": "아이B", "t": "a1"}}}
BOSS_ON = {"v": 2, "on": True, "from": "2026-11-02", "team": False, "split": "eq"}
POSTS = []

async def sheet(r):
    """구글 시트(Apps Script) 요청은 밖으로 안 보내고 여기서 받기만 (보낸 내용을 모음) · 나머지는 harness route (Firebase 는 막힘)"""
    u = r.request.url
    if "script.google.com" in u or "script.googleusercontent.com" in u:
        if r.request.method == "POST":
            try: POSTS.append(json.loads(r.request.post_data or "{}"))
            except Exception: pass
            return await r.fulfill(status=200, body='{"ok":true}', content_type="application/json")
        return await r.fulfill(status=200, body='{"ok":true,"list":[],"boards":{},"me":{}}', content_type="application/json")
    return await route(r)

# 지금 눌러야 할 곳 하나를 찾아 화면 좌표로 돌려줌 (정답은 상태에서 읽기만 · 누르기는 파이썬이 진짜 터치로) — audit_b_pad_idle_reward 와 같음
NEXT_TAP = """()=>{ const U=StudyUI, $=id=>document.getElementById(id);
  const done=$('stDone'); if(done && done.style.display!=='none' && done.offsetParent!==null) return {done:1};
  const at=(el, what)=>{ if(!el) return {wait:'no-el '+what}; try{ el.scrollIntoView({block:'center', inline:'center'}); }catch(e){}
    const r=el.getBoundingClientRect(); if(!(r.width>0 && r.height>0)) return {wait:'hidden '+what};
    const x=r.left+r.width/2, y=r.top+r.height/2, top=document.elementFromPoint(x,y);
    return {x, y, what, hit: !!(top && (top===el || el.contains(top)))}; };
  if(U._brk) return at($('stCheck'), 'brk');
  const q=U.qs && U.qs[U.i]; if(!q) return {wait:'no-q'};
  if(U.locked) return at($('stCheck'), 'cont');
  if(q.t==='intro' && q.hd==='sort') return {fallback:'sort'};
  if(q.t==='intro') return at($('stCheck'), 'intro');
  if(q.so){ const k=q.opts.indexOf(q.ans); return at(document.querySelector('#stQ .stOpt[data-k="'+k+'"]'), 'so'); }
  if(q.t==='spell'||q.t==='dict'){ const got=q.got||''; if(got.length>=q.w.en.length) return at($('stCheck'), q.t+'-check');
    const c=q.w.en[got.length], b=[...document.querySelectorAll('.stTile')].find(x=>!x.disabled && x.textContent===c); return at(b, q.t+' '+c); }
  if(q.t==='kdict'){ const a=q.kans||q.w.en, got=q.got||''; if(got.length>=a.length) return at($('stCheck'), 'kdict-check');
    return at(document.querySelector('.kdK[data-kk="'+a[got.length]+'"]'), 'kdict'); }
  if(q.t==='blend'){ return at(document.querySelector('.stOpt[data-k="'+q.opts.indexOf(q.mid)+'"]'), 'blend'); }
  if(q.t==='sentp'){ return at(document.querySelector('.stOpt[data-k="'+q.opts.indexOf(q.form)+'"]'), 'sentp'); }
  if(q.t==='past'){ return at(document.querySelector('.stOpt[data-k="'+q.opts.indexOf(q.w.en)+'"]'), 'past'); }
  if(q.t==='find'){ return at(document.querySelector('#stQ .stOpt[data-k="'+q.toks.findIndex(o=>o.ok)+'"]'), 'find'); }
  if(q.t==='order'||q.t==='match'||q.t==='drag') return {fallback:q.t};
  const k=(q.t==='ox'||q.t==='oxs') ? (q.truth?0:1) : (q.opts||[]).findIndex(o=>o.en===q.w.en);
  return at(document.querySelector('.stOpt[data-k="'+k+'"]'), q.t); }"""

STATE = "()=>({shared:Kid.shared(), roster:Object.keys(HyBoss.kids()).length, B:!!HyBoss.B, on:HyBoss.on(), mode:FB.mode(), pick:!!document.getElementById('kidPick'), kid:(Kid.get()||{}).id||null})"

def init_js(local, boss):
    """새 기기 준비 — 공용 패드 이름 · (local) 이 기기 안 가짜 Firebase 에 명단(·보스 설정) / (아니면) 어제 받아 둔 명단 캐시(hyeng_hb2)"""
    s = "try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1'); localStorage.setItem('hyeng_nick','한양패드1');"
    if local:
        hy = {"roster": ROSTER}
        if boss: hy["boss"] = boss
        s += " localStorage.setItem('hyeng_fb_local', %s);" % json.dumps(json.dumps({"hy": hy}))
    else:
        s += " localStorage.setItem('hyeng_hb2', %s);" % json.dumps(json.dumps({"R": ROSTER, "C": boss, "D": {}, "PD": {}}))
    s += " } }catch(e){}"
    return ("window.HY_FB_LOCAL=true; " if local else "") + s

async def open_daily(br, label, local, boss, errs):
    """새 기기 하나 → 시작 → Daily 30 (진짜 터치) → 이름 창이 뜨는지 3초 기다려 봄"""
    ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True, timezone_id="Asia/Seoul")
    await ctx.add_init_script(init_js(local, boss))
    pg = await ctx.new_page()
    pg.on("pageerror", lambda e: errs.append(label + ": " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(label + ": " + m.text[:200]) if m.type == "error" else None)
    await pg.clock.install(time=NOW)
    await pg.route("**/*", sheet); await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    try:
        if await pg.locator("#btnNewsOk").is_visible(): await pg.locator("#btnNewsOk").tap()
    except Exception: pass
    await pg.evaluate("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")   # 다른 시험과 같게 '너무 빨리 누름' 막기만 끔
    assert await pg.evaluate("()=>Kid.shared()"), label + ": 공용 패드로 안 켜짐 (시험 준비 실패)"
    await pg.locator("#btnGo").tap(); await pg.wait_for_timeout(600)
    await pg.locator("#selRule [data-v=daily]").tap()
    st = None
    for _ in range(12):                                   # 이름 창은 0.3초 뒤에 뜸 — 3초 넘게 기다림 (Firebase 못 닿음 = 5초 기다림이 끝난 뒤일 수도)
        await pg.wait_for_timeout(500)
        st = await pg.evaluate(STATE)
        if st["pick"]: break
    if not st["pick"]:
        await pg.wait_for_timeout(5500); st = await pg.evaluate(STATE)   # 한 번 더 (FB.ready 5초)
    print(f"[{label}] Daily 30 열림 →", json.dumps(st, ensure_ascii=False), flush=True)
    return ctx, pg, st

async def play_stage(pg, info):
    """Stage 1-1 → 끝까지 진짜 터치로 (정렬·순서·짝 맞추기만 SOLVE 로 넘김)"""
    await pg.locator("#stPath .stDot[data-i='0']").tap(force=True); await pg.wait_for_timeout(450)   # 지도 점은 늘 살짝 움직여서 force
    await pg.locator("#stPop [data-act=go]").tap(); await pg.wait_for_timeout(800)
    for _ in range(900):
        t = await pg.evaluate(NEXT_TAP)
        if t.get("done"): return True
        if t.get("fallback"):
            info["fallback"].append(t["fallback"]); await pg.evaluate(SOLVE, False); await pg.wait_for_timeout(160); continue
        if "x" not in t: await pg.wait_for_timeout(160); continue
        if not t.get("hit"): info["miss"] += 1
        await pg.touchscreen.tap(t["x"], t["y"]); info["tap"] += 1
        await pg.wait_for_timeout(110)
    return False

async def main():
    bad = []; errs = []; info = {"tap": 0, "fallback": [], "miss": 0}
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            # 대조 — 보스가 켜진 주에는 이름 창이 떠야 함 (안 뜨면 이 시험 준비가 틀린 것)
            ctx, pg, st = await open_daily(br, "대조 보스 켜짐", True, BOSS_ON, errs)
            await ctx.close()
            if not (st["shared"] and st["roster"] == 2 and st["B"] and st["pick"]):
                print("시험 준비 실패 — 보스가 켜진 주인데도 이름 창이 안 떠서 이 시험으로는 가를 수 없음", st)
                sys.exit(2)

            # ① 선생님이 이번 주 보스를 안 켬 (Firebase 는 닿음)
            ctx, pg, st = await open_daily(br, "① 보스 안 켬", True, None, errs)
            ok(st["pick"], f"① Firebase 닿음 · 명단 {st['roster']}명 · 이번 주 보스 없음(B={st['B']}) → 이름 고르기 창이 떠야 함 (pick={st['pick']} · kid={st['kid']})")
            await ctx.close()

            # ② Firebase 못 닿음 · 어제 받아 둔 명단 → 이름 창 · 그리고 판을 끝내면 기록이 누구에게?
            ctx, pg, st = await open_daily(br, "② Firebase 못 닿음", False, None, errs)
            ok(st["pick"], f"② Firebase 못 닿음(mode={st['mode']} · on={st['on']}) · 어제 명단 {st['roster']}명 → 이름 고르기 창이 떠야 함 (pick={st['pick']} · kid={st['kid']})")
            want = None
            if st["pick"]:
                await pg.locator("#kidPick [data-kp=k1]").tap(); await pg.wait_for_timeout(500)
                want = await pg.evaluate("()=>(Kid.get()||{}).id||null")
                assert want == "k1", f"이름 고르기(아이A) 실패 {want}"
            POSTS.clear()
            fin = await play_stage(pg, info)
            assert fin, f"판이 안 끝남 (i={await pg.evaluate('()=>StudyUI.i')})"
            await pg.wait_for_timeout(3500)   # 시트 보내기 기다림
            r = await pg.evaluate("""()=>{ const g=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){ return {}; } };
                const sum=o=>Object.values(o||{}).filter(v=>(v||0)>0).length;
                return {kid:(Kid.get()||{}).id||null, key:Kid.k('hyeng_study_v1'),
                  starA:sum(g('hyeng_study_v1@k1').lv), starPad:sum(g('hyeng_study_v1').lv),
                  gemA:(g('hyeng_wallet_v1@k1').gems|0), gemPad:(g('hyeng_wallet_v1').gems|0)}; }""")
            nk = [b.get("nick") for b in POSTS if not b.get("type") and b.get("diff") == "study"]
            print("② 판 끝낸 뒤:", json.dumps(r, ensure_ascii=False), "· 시트 공부 줄 이름:", nk, flush=True)
            print(f"   터치 {info['tap']}번 · 자동 풀이로 넘긴 문제 {info['fallback']} · 다른 요소에 맞은 터치 {info['miss']}", flush=True)
            ok(r["starA"] > 0 and r["starPad"] == 0, f"② ★(진도)는 아이 칸에 — 패드 칸이 아니어야 (아이A {r['starA']}칸 · 패드 칸 {r['starPad']}칸 · 저장 칸 {r['key']})")
            ok(r["gemA"] > 0 and r["gemPad"] == 0, f"② 💎 는 아이 칸에 — 패드 칸이 아니어야 (아이A {r['gemA']} · 패드 칸 {r['gemPad']})")
            ok(bool(nk) and all(n and n.startswith("👤") for n in nk), f"② 시트(랭킹) 공부 줄 이름 = 아이 이름 (패드 이름 「한양패드1」 아님) {nk}")
            await ctx.close()
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:6], flush=True)
    print("결과:", "통과" if not bad else f"실패 {len(bad)}개 — 공용 패드에서 이번 주 보스가 없거나 Firebase 에 못 닿으면 이름을 안 묻고 ★·💎·시트 이름이 패드로 감")
    sys.exit(1 if bad else 0)

asyncio.run(main())
