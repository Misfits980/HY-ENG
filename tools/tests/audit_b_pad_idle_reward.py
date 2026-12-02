"""공용 패드 — 한 판(Stage) 도중 20분 넘게 쉬면 그 판의 ★·💎·배달·시트 이름이 누구에게 가나 (audit 1차 · v742)

무엇을 보나
  공용 패드(이름 「한양패드1」)에서 Daily 30 → 이름 고르기(아이A) → Stage 1-1 시작 → 몇 문제 풂
  → 21분 동안 안 누름(선생님 설명·쉬는 시간) → 돌아와 나머지 문제를 손가락으로 눌러 끝냄.
  이 판은 아이A 가 시작해서 끝낸 판이므로
    ① ★(진도)는 아이A 칸(hyeng_study_v1@k1)에 · 패드 칸(hyeng_study_v1)은 비어 있어야
    ② 💎 도 아이A 칸(hyeng_wallet_v1@k1)에 · 패드 칸 💎 0
    ③ 아이A 에게 보낼 배달(/hy/gift/k1)이 생겨야
    ④ 시트에 가는 공부 줄 이름 = 「👤아이A」 (「한양패드1」 이 아니어야)
버그가 있으면
  Kid.get 의 20분 규칙이 판 도중에 이름을 지워서(돌아와 첫 터치 = pointerdown → Kid.touch)
  「BAD …」 줄이 찍히고(★·💎 가 패드 칸 · 배달 없음 · 시트 이름 한양패드1) 끝에 exit 1.
  고쳐지면 「OK …」 만 찍히고 exit 0.
문제 풀기는 정답을 상태에서 읽기만 하고, 누르기는 모두 진짜 터치(touchscreen.tap)로 한다.
준비(시계·명단 넣기)만 evaluate.  PAD_IDLE_MIN=10 으로 돌리면 대조(10분 쉼 = 20분 안 → 늘 OK 여야).
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
IDLE_MIN = float(os.environ.get("PAD_IDLE_MIN", "21"))
POSTS = []

async def sheet(r):
    """구글 시트(Apps Script) 요청은 밖으로 안 보내고 여기서 받기만 (보낸 내용을 모음)"""
    u = r.request.url
    if "script.google.com" in u or "script.googleusercontent.com" in u:
        if r.request.method == "POST":
            try: POSTS.append(json.loads(r.request.post_data or "{}"))
            except Exception: pass
            return await r.fulfill(status=200, body='{"ok":true}', content_type="application/json")
        return await r.fulfill(status=200, body='{"ok":true,"list":[],"boards":{},"me":{}}', content_type="application/json")
    return await route(r)

# 지금 눌러야 할 곳 하나를 찾아 화면 좌표로 돌려줌 (정답은 상태에서 읽기만 · 누르기는 파이썬이 진짜 터치로)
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

async def main():
    bad = []; errs = []; info = {"tap": 0, "fallback": [], "miss": 0}
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, service_workers="block", has_touch=True, timezone_id="Asia/Seoul")
            await ctx.add_init_script("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1'); localStorage.setItem('hyeng_nick','한양패드1'); } }catch(e){}")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            await pg.clock.install(time=datetime(2026, 11, 18, 15, 0, 0, tzinfo=KST))   # 수요일 오후 3시 (한국)
            await pg.route("**/*", sheet); await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
            E = pg.evaluate

            async def tap_sel(sel, force=False):
                loc = pg.locator(sel).first
                await loc.wait_for(state="visible", timeout=8000)
                await loc.tap(force=force)

            async def step():
                """문제 하나 단계 하나 — 진짜 터치. 반환: 'done' / 'tap' / 'wait' / 'fb'"""
                t = await E(NEXT_TAP)
                if t.get("done"): return "done"
                if t.get("fallback"):
                    info["fallback"].append(t["fallback"]); await E(SOLVE, False); return "fb"
                if "x" not in t: return "wait"
                if not t.get("hit"): info["miss"] += 1
                await pg.touchscreen.tap(t["x"], t["y"]); info["tap"] += 1
                return "tap"

            # 준비 — 소식 창 닫기 · 너무 빨리 누름 막기 끄기(다른 시험과 같게) · 반 명단 (로컬 가짜 Firebase)
            try:
                if await pg.locator("#btnNewsOk").is_visible(): await tap_sel("#btnNewsOk")
            except Exception: pass
            await E("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")
            await E("()=>FB.set('/hy/roster',{t:{a1:{n:'1반',e:'🍎'}}, k:{k1:{n:'아이A',t:'a1'}, k2:{n:'아이B',t:'a1'}}}).then(()=>HyBoss.refresh(true))")
            assert await E("()=>Kid.shared()"), "공용 패드로 안 켜짐"

            # Daily 30 → 이름 고르기(아이A)
            await tap_sel("#btnGo"); await pg.wait_for_timeout(600)
            await tap_sel("#selRule [data-v=daily]"); await pg.wait_for_timeout(1500)
            if not await E("()=>!!document.getElementById('kidPick')"):
                kp = pg.locator("[data-kidpick]:visible")
                if await kp.count(): await kp.first.tap()
                else: await E("()=>KidPick.open(()=>{})")   # 저절로 안 뜨면 이름 고르기 창만 연다 (준비)
                await pg.wait_for_timeout(400)
            await tap_sel("#kidPick [data-kp=k1]"); await pg.wait_for_timeout(500)
            kid0 = await E("()=>{ const v=Kid.get(); return v && v.id; }")
            assert kid0 == "k1", f"이름 고르기 실패 {kid0}"

            # Stage 1-1 시작 → 몇 문제 풀기
            await tap_sel("#stPath .stDot[data-i='0']", force=True); await pg.wait_for_timeout(450)   # 지도 점은 늘 살짝 움직여서 force
            await tap_sel("#stPop [data-act=go]"); await pg.wait_for_timeout(800)
            for _ in range(60):
                if await E("()=>StudyUI.i>=6"): break
                await step(); await pg.wait_for_timeout(90)
            before = await E("()=>({kid:Kid.get()&&Kid.get().id, key:Kid.k('hyeng_study_v1'), i:StudyUI.i, n:StudyUI.qs.length})")
            print("쉬기 전:", json.dumps(before, ensure_ascii=False), flush=True)
            assert before["kid"] == "k1" and before["key"] == "hyeng_study_v1@k1", "쉬기 전부터 아이A 가 아님 (시험 준비 실패)"

            # 쉬기 — 아무것도 안 누르고 시계만 앞으로 (그동안 돌 타이머도 한 번씩 돔)
            await pg.clock.fast_forward(int(IDLE_MIN * 60000)); await pg.wait_for_timeout(400)
            print(f"{IDLE_MIN:g}분 쉼 → 돌아와 다시 누름", flush=True)

            # 돌아와 나머지를 진짜 터치로 끝냄
            fin = False
            for _ in range(900):
                r = await step()
                if r == "done": fin = True; break
                await pg.wait_for_timeout(110 if r == "tap" else 160)
            assert fin, f"판이 안 끝남 (i={await E('()=>StudyUI.i')})"
            await pg.wait_for_timeout(4500)   # 배달(Gift) 3초 모음 · 시트 보내기 기다림

            r = await E("""async ()=>{ const g=k=>{ try{ return JSON.parse(localStorage.getItem(k)||'{}')||{}; }catch(e){ return {}; } };
                let gift=null; try{ gift=await FB.get('/hy/gift/k1'); }catch(e){}
                return {kid:Kid.get()&&Kid.get().id, key:Kid.k('hyeng_study_v1'),
                  lvA:g('hyeng_study_v1@k1').lv||{}, lvPad:g('hyeng_study_v1').lv||{},
                  gemA:(g('hyeng_wallet_v1@k1').gems|0), gemPad:(g('hyeng_wallet_v1').gems|0),
                  gift:gift ? Object.values(gift).map(v=>({g:v.g|0, st:v.st||''})) : []}; }""")
            nk = [b.get("nick") for b in POSTS if not b.get("type") and b.get("diff") == "study"]
            print("끝낸 뒤:", json.dumps(r, ensure_ascii=False), "· 시트 이름:", nk, flush=True)
            print(f"터치 {info['tap']}번 · 자동 풀이로 넘긴 문제 {info['fallback']} · 다른 요소에 맞은 터치 {info['miss']}", flush=True)

            ok(any((v or 0) > 0 for v in r["lvA"].values()) and not any((v or 0) > 0 for v in r["lvPad"].values()),
               f"★ 는 아이A 칸에 (아이A {r['lvA']} · 패드 칸 {r['lvPad']})")
            ok(r["gemA"] > 0 and r["gemPad"] == 0, f"💎 는 아이A 칸에 (아이A {r['gemA']} · 패드 칸 {r['gemPad']})")
            ok(len(r["gift"]) > 0, f"아이A 에게 보낼 배달(/hy/gift/k1) 생김 ({r['gift']})")
            ok(nk == ["👤아이A"], f"시트 공부 줄 이름 = 👤아이A ({nk})")
            re_ = real_errs(errs)
            print("errs", re_[:6], flush=True)
        finally:
            await br.close()
    print("결과:", "통과" if not bad else f"실패 {len(bad)}개 — 공용 패드에서 판 도중 {IDLE_MIN:g}분 쉬면 그 판 보상이 아이A 가 아닌 곳으로 감")
    sys.exit(1 if bad else 0)

asyncio.run(main())
