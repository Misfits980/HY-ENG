"""(audit 1차 · v742) 👆 맞힌 뒤 저절로 다음 문제로 넘어간 바로 그때(약 1초) 같은 자리를 또 누르면 새 문제 보기로 채점되는지 보는 재현 시험

무엇을 보나
  휴대폰(390×844 · 진짜 터치)에서 Daily 30 → G1-2 Stage 1-1(처음 배우는 판, ★2 확인·🚩 시험 아님)을 연다.
  시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길 화면 Stage 동그라미 → 「★1 배우기」 단추까지 진짜 터치로 누르고,
  문제도 진짜 터치(touchscreen.tap)로 푼다. 준비로만 evaluate 를 씀(G1-2 책 고른 저장 · 빠른 누름 막기 FAST 를 앱 기본값 700 으로 되돌림 ·
  소리 나는 기기로 · 화면에서 누를 곳의 좌표 읽기). 진짜로 누를 곳을 못 찾은 문제만 SOLVE 로 넘김(몇 번인지 찍음).
  보기 고르기 문제(문장 빈칸 · 대화 빈칸 · 뜻 보고 영어 고르기 · 듣고 고르기 …)마다:
    ① 정답 보기를 진짜 터치 → 0.85초 뒤 저절로 다음 문제가 뜬다
    ② 다음 문제가 뜨고 0.1초쯤 뒤(첫 터치에서 약 1초) 같은 자리를 한 번 더 터치 — 아이가 「들어갔나?」 하고 한 번 더 누르는 것
    ③ 그 자리에 새 문제의 보기가 있었으면, 새 문제가 그 터치로 채점됐는지(잠김 · 틀림 +1 · 맞힘 +1 · 「한 번 더」) 본다
  (v234 주석: 「저절로 넘어간 바로 뒤의 손가락은 무시」 — 그런데 _guard 는 확인 단추 #stCheck 에만 걸린다)
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 맞힌 뒤 약 1초 만의 같은 자리 터치가 새 문제 N번 중 M번 채점됨 (틀림 X번 …)」 이 찍히고 exit 1
  (각 시도 줄에 「첫 터치에서 몇 ms · 새 문제 종류 · 누른 보기 · 틀림/맞힘 바뀜」 이 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0  (새 문제는 잠기지 않고 틀림·맞힘·푼 수가 그대로)
시험 준비가 안 되면(보기 문제를 못 만남 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, time
from playwright.async_api import async_playwright

SET, STG_I = "basic", 0          # G1-2 Stage 1-1
WANT = 4                         # 새 문제 보기 위에 떨어진 두 번째 터치를 이만큼 모으면 끝

ST = """()=>{ const U=StudyUI, q=U.qs[U.i]||{}; return {i:U.i, n:U.qs.length, done:U.done||0, nOk:U.nOk||0, wrong:U.wrong||0, first:U.first||0, locked:!!U.locked,
  t:q.t||null, hd:q.hd||null, en:(q.w||{}).en||null, again:!!q.again, chk:!!q.chk, oly:!!U.oly,
  lesson:document.getElementById('stLesson').style.display!=='none', done2:(()=>{ const d=document.getElementById('stDone'); return !!d && d.style.display!=='none'; })()}; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치)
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
    if(el) return {k:'opt', t:q.t, p:at(el), i:U.i, ans:k}; }
  return {k:'auto', t:q.t}; }"""

# 두 번째 터치 직전 — 손가락 아래에 무엇이 있나 (새 문제의 보기인가)
UNDER = """([x,y])=>{ const U=StudyUI, q=U.qs[U.i]||{}, el=document.elementFromPoint(x,y), o=el && el.closest && el.closest('#stQ .stOpt');
  let ok=null; if(o && Array.isArray(q.opts)){ const k=+o.dataset.k, v=q.opts[k]; ok = v && typeof v==='object' ? v.en===(q.w||{}).en : (q.t==='ox'||q.t==='oxs') ? (k===0)===!!q.truth : null; }
  return {i:U.i, t:q.t||null, hd:q.hd||null, locked:!!U.locked, opt:!!o, dis:!!(o && (o.disabled||o.classList.contains('tried'))), txt:o ? o.textContent.trim().slice(0,24) : (el ? (el.className||el.tagName)+'' : ''), ok,
    shown:Date.now()-(U._qAt||0), guard:(U._guard||0)-Date.now()}; }"""

async def tap(pg, p):
    await pg.touchscreen.tap(p["x"], p["y"])

async def main():
    errs = []; oops = []; trials = []; taps = auto = 0
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            # 준비: harness boot 가 끈 「너무 빨리 누름」 막기를 앱 기본값으로 · 소리 나는 기기로(헤드리스엔 목소리가 없음) · 막힌 수업 서버 안 기다림
            await pg.evaluate("(s)=>{ StudyUI.FAST=700; window.__solve=new Function('return ('+s+')')(); Voice.canListen=()=>true; try{ Online.on=()=>false; }catch(e){} }", SOLVE)
            await pg.evaluate("()=>{ const s=Study.load(); s.book='g12'; s.set='basic'; Study.save(); }")   # G1-2 책을 고른 아이
            fast = await pg.evaluate("()=>StudyUI.FAST")
            # 시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길 화면
            await pg.locator("#btnGo").tap()
            await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
            await pg.wait_for_timeout(300)
            await pg.locator("#selRule [data-v='daily']").first.scroll_into_view_if_needed()
            await pg.locator("#selRule [data-v='daily']").first.tap()
            await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(600)
            dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
            await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
            await pg.wait_for_timeout(300)
            await pg.locator(dot).tap(force=True)        # 동그라미가 통통 튀어서 force (누름은 진짜 터치)
            go = f"#stPop [data-act='go'][data-i='{STG_I}']"
            await pg.wait_for_selector(go, timeout=5000)
            lbl = (await pg.inner_text(go)).strip()
            await pg.locator(go).tap()
            await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(500)
            s = await pg.evaluate(ST)
            print(f"준비: FAST={fast}ms · 「{lbl}」 → 문제 {s['n']}개 · 첫 문제 {s['t']}/{s['hd']} · ★2확인={s['chk']} · 🚩={s['oly']}")
            if s["chk"] or s["oly"]: oops.append("처음 배우는 판이 아님(★2 확인·🚩) — FAST 막기가 있는 판")

            for step in range(260):
                if len(trials) >= WANT: break
                pl = await pg.evaluate(PLAN)
                if pl["k"] in ("done", "away", "none"): break
                if pl["k"] == "opt":
                    await pg.wait_for_timeout(250)      # 문제를 읽는 시간 (위치 다시 잼 — scrollIntoView 뒤)
                    pl = await pg.evaluate(PLAN)
                    if pl["k"] != "opt": continue
                    s0 = await pg.evaluate(ST)
                    t0 = time.monotonic()
                    await tap(pg, pl["p"]); taps += 1      # ① 정답 보기 진짜 터치
                    try:   # 저절로 다음 문제가 뜰 때까지 (맞힌 뒤 0.85초)
                        await pg.wait_for_function("(i0)=>StudyUI.i!==i0", arg=s0["i"], polling="raf", timeout=4000)
                    except Exception:
                        s1 = await pg.evaluate(ST); print(f"   [{s0['i']}] {s0['t']} 정답 터치 뒤 안 넘어감 {s1}"); continue
                    adv = int((time.monotonic() - t0) * 1000)
                    await pg.wait_for_timeout(90)
                    u = await pg.evaluate(UNDER, [pl["p"]["x"], pl["p"]["y"]])
                    if not u["opt"] or u["dis"] or u["t"] in (None, "intro") or u["locked"]:
                        print(f"   [{s0['i']}] {s0['t']} {s0['en']} → {adv}ms 에 넘어감 · 새 문제 {u['t']}/{u['hd']} — 손가락 자리에 보기 없음({u['txt']}) · 건너뜀")
                        continue
                    s2 = await pg.evaluate(ST)
                    t1 = int((time.monotonic() - t0) * 1000)
                    await tap(pg, pl["p"]); taps += 1      # ② 같은 자리 한 번 더 (약 1초 뒤)
                    await pg.wait_for_timeout(150)
                    s3 = await pg.evaluate(ST)
                    graded = s3["i"] == s2["i"] and (s3["locked"] != s2["locked"] or s3["wrong"] != s2["wrong"] or s3["nOk"] != s2["nOk"] or s3["done"] != s2["done"] or s3["first"] != s2["first"])
                    graded = graded or s3["i"] != s2["i"]    # 새 문제가 그 터치로 맞힘 → 또 넘어감(곧) — 이것도 읽지 않고 채점된 것
                    trials.append(dict(i=s2["i"], t=s2["t"], en=s2["en"], ms=t1, shown=u["shown"], guard=u["guard"], txt=u["txt"], ok=u["ok"], graded=graded,
                                       dw=s3["wrong"] - s2["wrong"], dn=s3["nOk"] - s2["nOk"], dd=s3["done"] - s2["done"], lock=s3["locked"], again=s3["again"]))
                    r = trials[-1]
                    print(f"   시도 {len(trials)}: [{s0['i']}] {s0['t']} {s0['en']} 정답 터치 → {adv}ms 에 넘어감 → 첫 터치에서 {t1}ms(새 문제 뜬 지 {u['shown']}ms · _guard 남음 {u['guard']}ms) 같은 자리 터치"
                          f" → 새 문제 [{s2['i']}] {s2['t']} {s2['en']} 보기 「{u['txt']}」({'정답' if u['ok'] else '오답' if u['ok'] is False else '?'}) → "
                          + (f"채점됨 · 잠김={s3['locked']} · 틀림 {s2['wrong']}→{s3['wrong']} · 맞힘 {s2['nOk']}→{s3['nOk']} · 푼 수 {s2['done']}→{s3['done']}" if graded else "무시됨(그대로)"))
                    continue
                if pl.get("p"):
                    await tap(pg, pl["p"]); taps += 1
                else:
                    await pg.evaluate("()=>window.__solve(false)"); auto += 1
                await pg.wait_for_timeout(120 if pl["k"] in ("next", "intro", "intro-pick", "tile") else 60)
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()
    re = real_errs(errs)
    print("errs", re[:5])
    print(f"진짜 터치 {taps}번 · SOLVE {auto}번(진짜로 누를 곳을 못 찾은 문제만)")
    g = [r for r in trials if r["graded"]]
    if g:
        w = sum(1 for r in g if r["dw"] > 0)
        print(f"BAD 맞힌 뒤 약 1초(저절로 넘어간 직후) 같은 자리 터치가 새 문제 {len(trials)}번 중 {len(g)}번 채점됨 (그중 틀림 +1 {w}번 · 「{', '.join(r['t'] + ':' + str(r['en']) for r in g)}」) — 새 문제를 읽지도 않았는데 점수·틀림에 들어감")
        sys.exit(1)
    if oops or not trials:
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "새 문제 보기 위에 떨어진 두 번째 터치가 없음")
        sys.exit(2)
    print(f"OK 맞힌 뒤 약 1초 만의 같은 자리 터치 {len(trials)}번 모두 무시됨 (새 문제 안 잠김 · 틀림·맞힘·푼 수 그대로)")
    sys.exit(0)

asyncio.run(main())
