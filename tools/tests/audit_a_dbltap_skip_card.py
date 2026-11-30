"""(audit 1차 · v742) 👆👆 단추를 두 번 빠르게 누르면 새 단어 카드·정답 화면이 눈 깜짝할 새 지나가는지 보는 재현 시험

무엇을 보나
  갤럭시 탭 크기(800×1280 · 진짜 터치)에서 Daily 30 → G1-2 Stage 1-1 「★1 배우기」(처음 배우는 판)를 연다.
  시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길 화면 Stage 동그라미 → 「★1 배우기」 단추까지 진짜 터치로 누르고,
  문제도 진짜 터치(touchscreen.tap)로 푼다. 준비로만 evaluate 를 씀(G1-2 책 고른 저장 · 빠른 누름 막기 FAST 를 앱 기본값 700 으로 ·
  소리 나는 기기로 · 화면이 언제 바뀌었는지 적는 기록 걸기 · 누를 곳 좌표 읽기). 진짜로 누를 곳을 못 찾은 문제(짝짓기·끌기 등)만 SOLVE 로 넘김.
  ① 「🤔 짐작해 봐요」 화면에서 아래 띠 「모르겠어요 · 카드 보기 ▶」 를 50ms 간격으로 톡톡 두 번 (아이가 「들어갔나?」 하고 한 번 더 누르는 것)
     → 바로 뒤 새 단어 카드가 화면에 몇 ms 남았는지 · 카드를 건너뛰고 다음 짐작으로 갔는지 본다
  ② 철자 문제(④ 만져 보기)에서 글자를 틀린 순서로 넣고 「확인」 을 50ms 간격으로 톡톡 두 번
     → 「정답: …」 화면이 몇 ms 남았는지 · 정답을 못 본 채 「한 번 더」 문제로 갔는지 본다
  (카드·확인 단추와 다음 화면 단추가 같은 자리 #stCheck 인데, 막는 _guard 는 맞힌 뒤 저절로 넘어갈 때만 걸림)
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 아래 띠 단추를 50ms 간격 두 번 누르면 새 단어 카드 N번 중 M번이 …ms 만에 지나감 · 철자 「정답」 화면 N번 중 M번이 …ms 만에 지나감 …」
  이 찍히고 exit 1 — 두 번 누른 뒤 0.5초 동안 더 누르지 않았는데 카드·정답 화면이 사라졌으면 버그(두 번째 누름이 넘김 · 보통 0.1초 안)
  (시도마다 「카드/정답 화면이 남은 ms · 넘어간 문제 수 · 지금 문제」 가 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0  (두 번째 누름은 무시되고 카드·정답 화면이 그대로 남음)
시험 준비가 안 되면(짐작·철자 문제를 못 만남 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, time
from playwright.async_api import async_playwright

SET, STG_I = "basic", 0          # G1-2 Stage 1-1
GAP = 50                         # 두 번 누름 사이 (ms)
STILL = 9999                     # 두 번 누르고 0.5초 뒤에도 그 화면이 그대로 = 두 번째 누름이 무시됨
WANT_G, WANT_S = 2, 2            # 짐작→카드 시도 · 철자 틀림→정답 시도 수

ST = """()=>{ const U=StudyUI, q=U.qs[U.i]||{}; return {i:U.i, n:U.qs.length, t:q.t||null, hd:q.hd||'', card:!!q.card, en:(q.w||{}).en||null,
  gp:q.gp==null?null:q.gp, got:q.got||'', locked:!!U.locked, retry:!!q.retry, again:!!q.again, chk:!!q.chk, oly:!!U.oly, brk:!!U._brk,
  done:U.done||0, first:U.first||0, wrong:U.wrong||0,
  foot:(document.getElementById('stFoot')||{}).innerText||'', btn:((document.getElementById('stCheck')||{}).textContent||'').trim(),
  lesson:document.getElementById('stLesson').style.display!=='none'}; }"""

# 화면이 바뀐 때를 적는 기록 (보기만 함 — 앱 동작은 그대로)
HOOK = """()=>{ if(window.__dbl) return; window.__dbl=[]; const U=StudyUI, s0=U.show, r0=U.result;
  U.show=function(){ const q=this.qs[this.i]||{}; window.__dbl.push({k:'show', i:this.i, t:q.t||null, hd:q.hd||'', card:!!q.card, retry:!!q.retry, en:(q.w||{}).en||null, at:performance.now()}); return s0.apply(this, arguments); };
  U.result=function(ok){ const q=this.qs[this.i]||{}; window.__dbl.push({k:'result', ok:!!ok, i:this.i, t:q.t||null, en:(q.w||{}).en||null, at:performance.now()}); return r0.apply(this, arguments); }; }"""

AT = """(sel)=>{ const el=typeof sel==='string' ? document.querySelector(sel) : null; if(!el) return null; el.scrollIntoView({block:'center', inline:'center'});
  const r=el.getBoundingClientRect(), x=r.left+r.width/2, y=r.top+r.height/2, top=document.elementFromPoint(x,y);
  return {x, y, hit:!!top && (top===el || el.contains(top)), txt:el.textContent.trim().slice(0,30)}; }"""

# 지금 화면에서 「다음에 누를 것」(보통 진행용) — CSS 선택자를 돌려줌, 누름은 파이썬 touchscreen.tap
PLAN = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const chk=document.getElementById('stCheck');
  if(U._brk || U.locked) return {k:'next', s:'#stCheck'};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro'){
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=(q.ws||[]).find(w=>!q.pick[w.en]); if(w) return {k:'intro-pick', s:'#stQ [data-sr="'+CSS.escape(w.en)+'"][data-sv="c"]'}; }
    if(chk && !chk.disabled) return {k:'intro', s:'#stCheck', hd:q.hd||'', card:!!q.card};
    return {k:'auto', t:'intro-'+q.hd}; }
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||'';
    if(got.length>=q.w.en.length) return {k:'check', s:'#stCheck'};
    const c=q.w.en[got.length], T=[...document.querySelectorAll('#stQ .stTile')], j=T.findIndex(b=>!b.disabled && b.textContent===c);
    document.querySelectorAll('[data-dblp]').forEach(e=>e.removeAttribute('data-dblp')); if(j>=0) T[j].setAttribute('data-dblp','1');
    return j>=0 ? {k:'tile', s:'#stQ .stTile[data-dblp="1"]', j} : {k:'auto', t:q.t}; }
  const objOpts = Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object' && !q.so;
  if(objOpts){ const k=q.opts.findIndex(o=>o.en===q.w.en); if(k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]')) return {k:'opt', s:'#stQ .stOpt[data-k="'+k+'"]'}; }
  if(q.so){ const k=q.opts.indexOf(q.ans); if(k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]')) return {k:'opt', s:'#stQ .stOpt[data-k="'+k+'"]'}; }
  if(q.t==='ox'||q.t==='oxs'){ const k=q.truth?0:1; if(document.querySelector('#stQ .stOpt[data-k="'+k+'"]')) return {k:'opt', s:'#stQ .stOpt[data-k="'+k+'"]'}; }
  return {k:'auto', t:q.t}; }"""

# 철자 문제 — 틀린 순서(남은 글자 칸 중 맨 끝)로 한 글자
WRONG_TILE = """()=>{ const U=StudyUI, q=U.qs[U.i]; if(!q || (q.got||'').length>=q.w.en.length) return null;
  const T=[...document.querySelectorAll('#stQ .stTile')]; let j=-1; for(let k=T.length-1;k>=0;k--){ if(!T[k].disabled){ j=k; break; } }
  if(j<0) return null; T[j].setAttribute('data-dbl','1'); return '#stQ .stTile[data-dbl="1"]'; }"""

async def tap_sel(pg, sel):
    c = await pg.evaluate(AT, sel)
    if not c: return None
    await pg.touchscreen.tap(c["x"], c["y"])
    return c

async def main():
    errs = []; oops = []; g_trials = []; s_trials = []; taps = auto = 0
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            # 준비: harness boot 가 끈 「너무 빨리 누름」 막기를 앱 기본값으로 · 소리 나는 기기로(헤드리스엔 목소리가 없음) · 막힌 수업 서버 안 기다림
            await pg.evaluate("(s)=>{ StudyUI.FAST=700; window.__solve=new Function('return ('+s+')')(); Voice.canListen=()=>true; try{ Online.on=()=>false; }catch(e){} }", SOLVE)
            await pg.evaluate("()=>{ const s=Study.load(); s.book='g12'; s.set='basic'; Study.save(); }")   # G1-2 책을 고른 아이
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
            await pg.evaluate(HOOK)
            s = await pg.evaluate(ST)
            print(f"준비: 탭 800×1280 · 「{lbl}」 → 문제 {s['n']}개 · 첫 화면 {s['t']}/{s['hd']} · ★2확인={s['chk']} · 🚩={s['oly']} · 두 번 누름 간격 {GAP}ms")
            if s["chk"] or s["oly"]: oops.append("처음 배우는 판(★1)이 아님")

            for step in range(400):
                if len(g_trials) >= WANT_G and len(s_trials) >= WANT_S: break
                s = await pg.evaluate(ST)
                if not s["lesson"]: break
                # ① 짐작 화면 — 「모르겠어요 · 카드 보기 ▶」 톡톡 두 번
                if len(g_trials) < WANT_G and s["t"] == "intro" and s["hd"] == "guess" and s["gp"] is None and not s["locked"] and not s["brk"]:
                    await pg.wait_for_timeout(400)      # 짐작 화면을 읽는 시간
                    nx = await pg.evaluate("()=>{ const q=StudyUI.qs[StudyUI.i+1]||{}; return {t:q.t||null, hd:q.hd||'', card:!!q.card, en:(q.w||{}).en||null}; }")
                    c = await pg.evaluate(AT, "#stCheck")
                    if not c or not c["hit"]: oops.append(f"짐작 화면 단추를 못 누름 {c}"); break
                    n0 = await pg.evaluate("()=>window.__dbl.length")
                    await pg.touchscreen.tap(c["x"], c["y"]); taps += 1
                    await pg.wait_for_timeout(GAP)
                    await pg.touchscreen.tap(c["x"], c["y"]); taps += 1
                    await pg.wait_for_timeout(500)
                    s2 = await pg.evaluate(ST)
                    log = (await pg.evaluate("()=>window.__dbl"))[n0:]
                    card_ev = next((k for k, e in enumerate(log) if e["k"] == "show" and e["i"] == s["i"] + 1), None)
                    if card_ev is None: stay = None
                    elif card_ev + 1 < len(log): stay = round(log[card_ev + 1]["at"] - log[card_ev]["at"])
                    else: stay = STILL   # 아직 카드가 화면에 있음
                    g_trials.append(dict(i=s["i"], en=s["en"], nx=nx, adv=s2["i"] - s["i"], stay=stay, now=(s2["t"], s2["hd"], s2["en"]), btn=c["txt"]))
                    print(f"   짐작 시도 {len(g_trials)}: [{s['i']}] 🤔 {s['en']} 「{c['txt']}」 톡톡 → 다음 화면 [{s['i']+1}] {nx['t']}{'(새 단어 카드)' if nx['card'] else '/' + nx['hd']} {nx['en']}"
                          f" 이 {('아직 화면에 있음' if stay == STILL else str(stay) + 'ms 만에 지나감') if stay is not None else '안 보임'} · {s2['i'] - s['i']}칸 넘어감 · 지금 [{s2['i']}] {s2['t']}/{s2['hd']} {s2['en']}")
                    if stay == STILL:     # 고쳐진 경우 — 카드를 읽고 한 번 눌러 넘어감
                        await pg.wait_for_timeout(400)
                        if await tap_sel(pg, "#stCheck"): taps += 1
                        await pg.wait_for_timeout(200)
                    continue
                # ② 철자 문제 — 틀린 순서로 글자를 넣고 「확인」 톡톡 두 번
                if len(s_trials) < WANT_S and s["t"] == "spell" and not s["locked"] and not s["retry"] and not s["again"] and not s["brk"]:
                    await pg.wait_for_timeout(300)
                    for _ in range(20):
                        sel = await pg.evaluate(WRONG_TILE)
                        if not sel: break
                        if await tap_sel(pg, sel): taps += 1
                        await pg.evaluate("()=>document.querySelectorAll('[data-dbl]').forEach(e=>e.removeAttribute('data-dbl'))")
                        await pg.wait_for_timeout(130)
                    s1 = await pg.evaluate(ST)
                    if s1["got"] == s1["en"] or len(s1["got"]) < len(s1["en"] or ""):
                        print(f"   철자 [{s1['i']}] {s1['en']} — 틀리게 못 넣음({s1['got']}) · 그냥 진행");
                        if s1["got"] == s1["en"]:
                            if await tap_sel(pg, "#stCheck"): taps += 1
                            await pg.wait_for_timeout(200)
                        continue
                    c = await pg.evaluate(AT, "#stCheck")
                    if not c or not c["hit"]: oops.append(f"철자 확인 단추를 못 누름 {c}"); break
                    n0 = await pg.evaluate("()=>window.__dbl.length")
                    await pg.touchscreen.tap(c["x"], c["y"]); taps += 1
                    await pg.wait_for_timeout(GAP)
                    await pg.touchscreen.tap(c["x"], c["y"]); taps += 1
                    await pg.wait_for_timeout(500)
                    s2 = await pg.evaluate(ST)
                    log = (await pg.evaluate("()=>window.__dbl"))[n0:]
                    rk = next((k for k, e in enumerate(log) if e["k"] == "result"), None)
                    if rk is None: stay = None
                    elif rk + 1 < len(log): stay = round(log[rk + 1]["at"] - log[rk]["at"])
                    else: stay = STILL
                    ok = log[rk]["ok"] if rk is not None else None
                    s_trials.append(dict(i=s1["i"], en=s1["en"], got=s1["got"], ok=ok, stay=stay, adv=s2["i"] - s1["i"], now=(s2["t"], s2["retry"], s2["en"]), foot=s2["foot"].replace("\n", " ")[:60]))
                    print(f"   철자 시도 {len(s_trials)}: [{s1['i']}] {s1['en']} 을 「{s1['got']}」 로 넣고 「{c['txt']}」 톡톡 → 채점 {'맞음' if ok else '틀림' if ok is False else '없음'} · 「정답」 화면이 "
                          f"{('아직 화면에 있음' if stay == STILL else str(stay) + 'ms 만에 지나감') if stay is not None else '안 뜸'} · 지금 [{s2['i']}] {s2['t']}{' (한 번 더)' if s2['retry'] else ''} {s2['en']} · 아래 띠 「{s_trials[-1]['foot']}」")
                    continue
                # 보통 진행 — 한 번씩 진짜 터치
                pl = await pg.evaluate(PLAN)
                if pl["k"] in ("done", "away", "none"): break
                if pl.get("s"):
                    c = await tap_sel(pg, pl["s"])
                    if c: taps += 1
                    else:
                        await pg.evaluate("()=>window.__solve(false)"); auto += 1
                else:
                    await pg.evaluate("()=>window.__solve(false)"); auto += 1
                # 맞힌 뒤 저절로 넘어가는 것(0.85초~)을 기다림 — 잠긴 채 「계속」 을 바로 누르지 않게
                if pl["k"] in ("opt", "check"):
                    try: await pg.wait_for_function("(i0)=>StudyUI.i!==i0 || !StudyUI.locked", arg=s["i"], timeout=4000)
                    except Exception: pass
                await pg.wait_for_timeout(450 if pl["k"] in ("next", "intro", "opt", "check") else 140)
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()
    re = real_errs(errs)
    print("errs", re[:5])
    print(f"진짜 터치 {taps}번 · SOLVE {auto}번(진짜로 누를 곳을 못 찾은 문제만)")
    # 두 번 누른 뒤엔 더 누르지 않았으므로, 카드·정답 화면이 사라졌으면 두 번째 누름이 넘긴 것 (기기가 바쁘면 ms 는 늘 수 있음)
    gb = [r for r in g_trials if r["stay"] is not None and r["stay"] != STILL]
    sb = [r for r in s_trials if r["stay"] is not None and r["stay"] != STILL]
    nv = [r for r in g_trials + s_trials if r["stay"] is None]
    if nv: oops.append(f"카드·정답 화면이 아예 안 뜬 시도 {len(nv)}번")
    if gb or sb:
        parts = []
        if g_trials: parts.append(f"새 단어 카드 {len(g_trials)}번 중 {len(gb)}번이 {', '.join(str(r['stay']) + 'ms' for r in gb) or '-'} 만에 지나감(「{', '.join(str(r['nx']['en']) for r in gb)}」 카드를 못 봄)")
        if s_trials: parts.append(f"철자 「정답」 화면 {len(s_trials)}번 중 {len(sb)}번이 {', '.join(str(r['stay']) + 'ms' for r in sb) or '-'} 만에 지나감(「{', '.join(str(r['en']) for r in sb)}」 정답을 못 보고 다시 풀기)")
        print(f"BAD 아래 띠 단추를 {GAP}ms 간격 두 번 누르면 " + " · ".join(parts) + f" — 화면을 손으로 바꾼 뒤엔 두 번째 누름을 막지 않음(_guard 는 저절로 넘어갈 때만)")
        sys.exit(1)
    if oops or len(g_trials) < 1 or len(s_trials) < 1:
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or f"짐작 시도 {len(g_trials)}번 · 철자 시도 {len(s_trials)}번 (둘 다 1번 넘게 있어야 함)")
        sys.exit(2)
    print(f"OK 두 번 빠르게 눌러도 새 단어 카드 {len(g_trials)}번 · 철자 정답 화면 {len(s_trials)}번 모두 그대로 남음 (두 번째 누름 무시)")
    sys.exit(0)

asyncio.run(main())
