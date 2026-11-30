"""(audit 1차 · v742) 첫 화면 「이어서 하기 · 📌 Stage N」 번호가 지도(Daily 30 길)의 Stage 번호와 같은지 보는 재현 시험

무엇을 보나
  G3-4(🎒 Grade 3-4 · elem) 아이. 지도의 Stage 번호는 「1-1 · 1-2 · 1-3 · 🚩1-4 · 2-1 …」 처럼 붙는다 (Study.stageNo).
  준비(저장 넣기만 evaluate): Stage 1-1 ~ 1-3 은 어제까지 끝냄(별 1개) · 책 = G3-4 · 마지막에 한 것 = 공부(hyeng_last_kind=study —
  보통 Stage 를 풀면 앱이 넣는 값. 🚩 마지막 시험 판은 이 값을 안 넣어서 준비로 넣음).
  진짜 조작(갤럭시 탭 800×1280 · 진짜 터치):
    ① 첫 화면 「게임 시작」 → 「📚 Daily 30」 → 지도의 Stage 1-4(🚩) → 「배우기」 → 문제를 진짜 터치로 끝까지
       (누를 곳을 못 찾은 문제만 SOLVE · 몇 번인지 찍음) → 끝 화면 「🗺️ 스테이지로」 → 지도 ◀ 첫 화면
    ② 앱을 다시 엶(새로 고침 = 다음에 아이가 패드를 켬) → 첫 화면 「이어서 하기 · 📚 📌 … Stage ?」 글을 읽음
    ③ 그 「이어서 하기」를 진짜 터치 → 열린 문제 화면의 Stage (StudyUI.les)
    ④ 문제 화면 ✕ → 지도에서 그 Stage 동그라미에 적힌 번호를 읽음 (아이·선생님이 찾는 번호)
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  첫 화면은 「📌 🎒 Grade 3-4 Stage 5」 (앞에서 몇 번째인지 = i+1) 인데, 눌러서 열린 Stage 의 지도 번호는 「2-1」 →
  「BAD 첫 화면 「… 📌 … Stage 5」 ≠ 눌러서 열린 Stage 의 지도 번호 「2-1」 …」 이 찍히고 exit 1
고쳐지면 「OK 첫 화면 📌 Stage 번호 = 지도 번호 2-1 …」 · exit 0
시험 준비가 안 되면(판을 못 끝냄 · 첫 화면 단추가 안 나옴 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, re
from playwright.async_api import async_playwright

SET, BOOK, DONE_BEFORE = "elem", "g34", 3     # G3-4 · Stage 1-1 ~ 1-3 은 이미 끝냄 → 오늘 1-4 를 진짜로 풂

PREP = """([set, book, k])=>{ const s=Study.load(), L=Study.lessons(set); for(let i=0;i<k;i++) s.lv[set+'-'+L[i].n]=Math.max(s.lv[set+'-'+L[i].n]||0, 1);
  s.book=book; s.set=set; s.last=s.last||{}; s.last[set]=L[k-1].n; s.sub=s.sub||{}; s.sub[book]=set; Study.save(); localStorage.setItem('hyeng_last_kind','study');
  return {n:L.length, sn:L.slice(0,7).map(x=>Study.stageNo(set,x.n)), ws:L[k].ws.length, fin:!!L[k].fin}; }"""

ST = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; }, b=document.getElementById('btnResume');
  return {start:document.getElementById('scStart').classList.contains('on'), study:document.getElementById('scStudy').classList.contains('on'),
    path:document.getElementById('scStudy').classList.contains('on') && vis('stPath'), lesson:document.getElementById('scStudy').classList.contains('on') && vis('stLesson'),
    done:document.getElementById('scStudy').classList.contains('on') && vis('stDone'),
    btn: b && b.style.display!=='none' ? b.innerText.replace(/\\s+/g,' ').trim() : '', kind:(b||{dataset:{}}).dataset.kind||'',
    qs:(U.qs||[]).length, i:U.i|0, nd:U.done|0, set:U.set, lesN:U.les && U.les.n, lesSn:U.les && U.les.n!=null && U.set ? String(Study.stageNo(U.set, U.les.n)) : null,
    lk:localStorage.getItem('hyeng_last_kind')}; }"""

MAPDOT = """([set, i])=>{ const d=document.querySelector('#stPath .stDot[data-s="'+set+'"][data-i="'+i+'"]'); if(!d) return null;
  const r=d.getBoundingClientRect(); return {i, txt:d.textContent.replace(/\\s+/g,' ').trim(), cls:d.className, seen:r.width>0 && r.height>0}; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 (audit_a_pad_resume_noask 와 같은 방식) — 누름은 파이썬 touchscreen.tap
PLAN = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const at=el=>{ if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const chk=document.getElementById('stCheck');
  if(U._brk || U.locked) return {k:'next', p:at(chk)};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro'){
    if(q.hd==='think' && q.pick==null){ const b=document.querySelector('#stQ [data-thc]'); if(b) return {k:'intro-pick', p:at(b)}; }
    if(q.hd==='guess' && q.gp==null){ const b=document.querySelector('#stQ [data-g]'); if(b) return {k:'intro-pick', p:at(b)}; }
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=(q.ws||[]).find(w=>!q.pick[w.en]); if(w){ const b=document.querySelector('#stQ [data-sr="'+w.en.replace(/"/g,'&quot;')+'"]'); if(b) return {k:'intro-pick', p:at(b)}; } }
    if(chk && !chk.disabled) return {k:'intro', p:at(chk)};
    return {k:'auto', t:'intro-'+q.hd}; }
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||'';
    if(got.length>=q.w.en.length) return {k:'check', p:at(chk)};
    const c=q.w.en[got.length], el=[...document.querySelectorAll('#stQ .stTile')].find(b=>!b.disabled && b.textContent===c);
    return el ? {k:'tile', p:at(el)} : {k:'auto', t:q.t}; }
  const objOpts = Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object' && !q.so;
  if(objOpts){ const k=q.opts.findIndex(o=>o.en===q.w.en), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
    if(el) return {k:'opt', t:q.t, p:at(el)}; }
  if(q.so){ const k=q.opts.indexOf(q.ans), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]'); if(el) return {k:'opt', t:q.t, p:at(el)}; }
  if(q.t==='ox' || q.t==='oxs'){ const el=document.querySelector('#stQ .stOpt[data-k="'+(q.truth?0:1)+'"]'); if(el) return {k:'opt', t:q.t, p:at(el)}; }
  return {k:'auto', t:q.t}; }"""

NEWS = "()=>{ const b=document.getElementById('btnNewsOk'); if(b && b.offsetParent) b.click(); }"


async def tap_sel(pg, sel, force=False):
    loc = pg.locator(sel).first
    await loc.scroll_into_view_if_needed()
    await loc.tap(force=force)


async def main():
    errs = []; oops = []; res = {}; taps = auto = 0
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        pg = None
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            pr = await pg.evaluate(PREP, [SET, BOOK, DONE_BEFORE])
            print(f"준비: G3-4 Stage {pr['n']}개 · 지도 번호 앞 7개 {pr['sn']} · Stage 1-1~1-{DONE_BEFORE} 별 · 오늘 풀 Stage {pr['sn'][DONE_BEFORE]}{' (🚩 마지막 시험)' if pr['fin'] else ''} 단어 {pr['ws']}개")

            # ① 「게임 시작」 → 「📚 Daily 30」 → Stage 1-4(🚩) → 「배우기」 → 끝까지 풂
            await tap_sel(pg, "#btnGo"); taps += 1
            await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000); await pg.wait_for_timeout(300)
            await tap_sel(pg, "#selRule [data-v='daily']"); taps += 1
            await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(700)
            dot = f"#stPath .stDot[data-s='{SET}'][data-i='{DONE_BEFORE}']"
            await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
            await pg.wait_for_timeout(300)
            await pg.locator(dot).tap(force=True); taps += 1        # 동그라미가 통통 튀어서 force (누름은 진짜 터치)
            go = f"#stPop [data-act='go'][data-i='{DONE_BEFORE}']"
            await pg.wait_for_selector(go, timeout=5000)
            await pg.locator(go).tap(); taps += 1
            await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(500)
            s = await pg.evaluate(ST)
            print(f"① 지도에서 고른 판: Stage {s['lesSn']} · 문제 {s['qs']}개")
            for step in range(400):
                pl = await pg.evaluate(PLAN)
                if pl["k"] in ("done", "away", "none"): break
                if pl.get("p"):
                    await pg.wait_for_timeout(200)
                    pl2 = await pg.evaluate(PLAN)
                    if pl2["k"] in ("done", "away", "none"): break
                    if pl2.get("p"): pl = pl2
                    await pg.touchscreen.tap(pl["p"]["x"], pl["p"]["y"]); taps += 1
                else:
                    await pg.evaluate("()=>window.__solve(false)"); auto += 1
                await pg.wait_for_timeout(700 if pl["k"] == "opt" else 300)
            await pg.wait_for_timeout(1200)
            s = await pg.evaluate(ST)
            lv = await pg.evaluate("([set,k])=>Study.lv(set, Study.lessons(set)[k].n)", [SET, DONE_BEFORE])
            print(f"   판 끝: 끝 화면={s['done']} · 푼 문제 {s['nd']} · 그 Stage 별 {lv}")
            if not s["done"] or lv < 1: oops.append(f"Stage {pr['sn'][DONE_BEFORE]} 을 끝내지 못함 (끝 화면 {s['done']} · 별 {lv})")
            await tap_sel(pg, "#stBack", force=True); taps += 1          # 「🗺️ 스테이지로」
            await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(500)
            for sel in ("#stClose", "#scStudy [data-sb='close']"):     # 지도 ◀ 첫 화면 (책 모양에 따라 단추가 다름)
                if await pg.locator(sel).first.is_visible():
                    await tap_sel(pg, sel); taps += 1; break
            await pg.wait_for_timeout(300)

            # ② 다음에 아이가 패드를 켬 (새로 고침) → 첫 화면 「이어서 하기」
            await pg.reload(); await settle(pg, 600)
            await pg.evaluate(NEWS)
            await pg.wait_for_timeout(400)
            s0 = await pg.evaluate(ST); res["home"] = s0
            print(f"② 다시 연 첫 화면: 「{s0['btn']}」 (kind={s0['kind']})")
            if s0["kind"] != "study" or "📌" not in s0["btn"]: oops.append(f"첫 화면에 「이어서 하기 · 📌」 단추가 없음 「{s0['btn']}」")
            else:
                # ③ 「이어서 하기」 진짜 터치 → 열린 Stage
                await tap_sel(pg, "#btnResume"); taps += 1
                await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
                await pg.wait_for_timeout(500)
                s1 = await pg.evaluate(ST); res["open"] = s1
                k = await pg.evaluate("([set,n])=>Study.lessons(set).findIndex(x=>x.n===n)", [s1["set"], s1["lesN"]])
                print(f"③ 「이어서 하기」 터치 → 열린 문제 화면 = {s1['set']} 앞에서 {k + 1}번째 Stage (번호 {s1['lesSn']})")
                # ④ ✕ → 지도에서 그 Stage 동그라미의 번호
                await tap_sel(pg, "#stQuit"); taps += 1
                await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=10000)
                await pg.wait_for_timeout(500)
                m = await pg.evaluate(MAPDOT, [s1["set"], k]); res["map"] = m
                print(f"④ ✕ 뒤 지도의 그 Stage 동그라미: 「{(m or {}).get('txt')}」 (보임={(m or {}).get('seen')})")
                if not m or not m["txt"]: oops.append(f"지도에서 그 Stage 동그라미 번호를 못 읽음 {m}")
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
            try:
                await pg.screenshot(path=OUT + "audit_a_stage_label_num_fail.png")
                print("   (실패 때 화면)", await pg.evaluate(ST))
            except Exception: pass
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:5])
    print(f"진짜 터치 {taps}번 · SOLVE {auto}번(진짜로 누를 곳을 못 찾은 문제만)")
    if oops:
        print("OOPS " + " / ".join(oops)); sys.exit(2)
    home, mp, op = res["home"], res["map"], res["open"]
    mt = re.search(r"Stage\s+([0-9]+(?:-[0-9]+)?)", home["btn"])
    hn = mt.group(1) if mt else None
    want = mp["txt"]
    if hn != want:
        print(f"BAD 첫 화면 「이어서 하기 · 📌 … Stage {hn}」 ≠ 눌러서 열린 Stage 의 지도 번호 「{want}」 (문제 화면 Stage {op['lesSn']}) — 지도에 「Stage {hn}」 가 없어 아이·선생님이 헷갈림 (index.html refreshResume \"Stage \"+(i+1))")
        sys.exit(1)
    if re_:
        print(f"BAD 콘솔 오류 {re_[:3]}"); sys.exit(1)
    print(f"OK 첫 화면 📌 Stage 번호 = 지도 번호 {want} (눌러서 열린 문제 화면도 Stage {op['lesSn']})")
    sys.exit(0)

asyncio.run(main())
