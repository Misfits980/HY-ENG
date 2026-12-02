"""(audit 1차 · v742) 「이어서 하기」 뒤에 🔼 다음 학년 도전(점수 밖) 문제가 보통 문제로 채점되는지 보는 재현 시험

무엇을 보나
  갤럭시 탭(800×1280 · 진짜 터치)에서 G3-4 아이가 Daily 30 → Stage 1-1 「✍️ ★3 써 보기」를 한다.
  준비(evaluate)는 저장 넣기만: G3-4 책을 고르고 Stage 1-1 을 ★1(단어 다 봄)·★2 확인까지 끝낸 아이로 둠
  (그래서 ★3 써 보기가 열림) · 📒 문법 카드는 전에 다 본 아이로 둠(카드 이어 하기는 다른 시험 audit_a_resume_gl_card).
  시작 화면 「게임 시작」 → 「📚 Daily 30」 → Stage 동그라미 → 「✍️ ★3 써 보기」 까지 진짜 터치.
  ★3 판 맨 끝에는 「🔼 초5-6 도전 · 틀려도 괜찮아요 · 맞히면 💎+2」 문제가 붙는다(점수·복습 밖).
  이번 판에 그 문제가 없으면 ✕ 를 진짜로 눌러 나갔다가 같은 Stage 를 다시 시작(진짜 터치).
    ① 앞 문제 2개를 진짜 터치로 맞힘 → 3번째 문제 화면에서 ✕(그만하기) 진짜 터치 → 앱을 닫았다 다시 켬(새로 고침)
    ② 첫 화면 「이어서 하기」 진짜 터치 → 판 맨 끝 🔼 문제가 아직 🔼(up·upk)인지 읽음
    ③ 🔼 문제까지 진짜 터치로 맞히며 감 → 🔼 문제에서
       [틀림 판] 틀린 보기를 진짜 터치 → 처음 틀림·틀림·문제 수가 그대로여야 함(「틀려도 괜찮아요」)
       [맞힘 판] 정답 보기를 진짜 터치 → 💎+2 를 받고 Wallet.paid(upk) 가 켜지고, 「한 번에 맞힘」은 안 올라야 함
  (StudyUI.saveCur 의 저장 목록에 up·upk·upNm 이 없음 — tg(「틀려도 괜찮아요 · 맞히면 💎+2」 글)만 저장됨
   → 이어 한 판에서는 🔼 문제가 보통 문제로 채점됨)
  진짜로 누를 곳을 못 찾는 문제만 SOLVE 로 넘김(몇 번인지 찍음). 진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 「이어서 하기」 뒤 🔼 도전 문제가 보통 문제로 채점됨 … (up 1→없음 · 처음 틀림 a→a+1 · 문제 n→n+2 · 💎 +0 …)」
  이 찍히고 exit 1 (판마다 ✕ 전 · 이어 한 뒤 · 🔼 문제 화면 · 누른 뒤 상태 줄이 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0 (이어 해도 up·upk 그대로 · 틀려도 점수 밖 · 맞히면 💎+2)
시험 준비가 안 되면(🔼 문제가 붙는 판을 못 만남 · 이어서 하기 단추가 없음 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

SET, STG_I = "elem", 0          # G3-4 Stage 1-1
TRIES = 8                       # 🔼 문제가 붙는 판이 나올 때까지 다시 시작하는 횟수
WANTS = ["wrong", "right"]      # 🔼 문제에서 누를 것 (판마다 하나씩 — 새 기기로)
NAME = {"wrong": "틀림 판", "right": "맞힘 판"}
UPTG = "맞히면 💎+2"            # 🔼 문제의 아래 글(tg) — 저장에 남아서 이어 한 뒤에도 이 글로 그 문제를 찾음

ST = """(tg)=>{ const U=StudyUI, Q=U.qs||[], q=Q[U.i]||{}, f=document.getElementById('stFoot'), k=document.querySelector('#stQ .stKind'), vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  const ui=Q.findIndex(z=>String(z.tg||'').indexOf(tg)>=0 && !z.retry), uq=Q[ui]||{};
  return {set:U.set, n:U.les && U.les.n, tier:U.tier|0, i:U.i, nq:Q.length, t:q.t||null, hd:q.hd||'', en:(q.w||{}).en||null, locked:!!U.locked,
    done:U.done|0, first:U.first|0, wrong:U.wrong|0, fw:U._fw|0, acc1:(()=>{ try{ return U.acc1(); }catch(e){ return null; } })(),
    ui, up:uq.up==null ? null : uq.up, upk:uq.upk||null, upNm:uq.upNm||null, tg:uq.tg||null, retryN:Q.filter(z=>z.retry).length, againN:Q.filter(z=>z.again).length,
    onUp:U.i===ui, upLbl:!!document.querySelector('#stQ .stUp'), kind:k ? k.innerText.replace(/\\s+/g,' ').trim().slice(0,70) : '',
    foot:f ? f.innerText.replace(/\\s+/g,' ').trim().slice(0,90) : '', gems:Wallet.gems(),
    lesson:vis('stLesson') && document.getElementById('scStudy').classList.contains('on'), cur:!!localStorage.getItem(U.CUR)}; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치) · 🔼 문제면 멈춤
PLAN = r"""(tg)=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const at=el=>{ if(!el || el.disabled) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); if(!r.width) return null; return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const chk=document.getElementById('stCheck'), opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(U._brk || U.locked){ const p=at(chk); return p ? {k:'next', p} : {k:'wait'}; }
  if(String(q.tg||'').indexOf(tg)>=0 && !q.retry) return {k:'up', i:U.i};           // 🔼 문제 — 여기서 멈춤
  if(q.t==='intro' && q.hd==='gl') return {k:'gl'};
  const P=(el, k)=>{ const p=at(el); return p ? {k, p} : {k:'auto', t:q.t}; };
  if(q.t==='intro'){
    if(q.hd==='think' && q.pick==null){ const b=document.querySelector('#stQ [data-thc]'); if(b) return P(b,'intro-pick'); }
    if(q.hd==='guess' && q.gp==null){ const b=document.querySelector('#stQ [data-g]'); if(b) return P(b,'intro-pick'); }
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=(q.ws||[]).find(w=>!q.pick[w.en]); if(w){ const i=q.ws.indexOf(w), b=document.querySelector('#stQ [data-sr="'+CSS.escape(w.en)+'"][data-sv="'+(i%3===0?'s':'c')+'"]'); if(b) return P(b,'intro-pick'); } }
    return P(chk, 'intro'); }
  if(q.so) return P(opt(q.opts.indexOf(q.ans)), 'opt');
  if(q.t==='order'){ q.pk=q.pk||[]; if(q.pk.length<q.x.ch.length){ const c=q.x.ch[q.pk.length], k=q.tiles.findIndex((ci,j)=>q.x.ch[ci]===c && q.pk.indexOf(j)<0); return P(document.querySelector('.odT[data-o="'+k+'"]'), 'tile'); } return P(chk, 'check'); }
  if(q.t==='kdict'){ const A=q.kans||q.w.en, g=q.got||''; if(g.length<A.length) return P(document.querySelector('.kdK[data-kk="'+CSS.escape(A[g.length])+'"]'), 'tile'); return P(chk, 'check'); }
  if(q.t==='match'){ q.ok=q.ok||{}; const w=q.ws.find(o=>!q.ok[o.en]); if(!w) return {k:'wait'}; if(q.pick!==w.en) return P(document.querySelector('.stM.en[data-en="'+CSS.escape(w.en)+'"]'), 'tile'); return P(document.querySelector('.stM.ko[data-ko="'+CSS.escape(w.en)+'"]'), 'tile'); }
  if(q.t==='blend') return P(opt(q.opts.indexOf(q.mid)), 'opt');
  if(q.t==='sentp') return P(opt(q.opts.indexOf(q.form)), 'opt');
  if(q.t==='past') return P(opt(q.opts.indexOf(q.w.en)), 'opt');
  if(q.t==='find') return P(opt(q.toks.findIndex(o=>o.ok)), 'opt');
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||''; if(got.length>=q.w.en.length) return P(chk, 'check');
    const c=q.w.en[got.length], el=[...document.querySelectorAll('#stQ .stTile')].find(b=>!b.disabled && b.textContent===c); return el ? P(el, 'tile') : {k:'auto', t:q.t}; }
  if(q.t==='ox' || q.t==='oxs') return P(opt(q.truth?0:1), 'opt');
  if(Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object'){ const k=q.opts.findIndex(o=>o.en===q.w.en); if(k>=0) return P(opt(k), 'opt'); }
  return {k:'auto', t:q.t}; }"""

# 🔼 문제에서 누를 보기 (want = 'wrong' 틀린 보기 · 'right' 정답 보기) — 좌표만 (누름은 진짜 터치)
TGT = r"""(want)=>{ const U=StudyUI, q=U.qs[U.i]; if(!q || U.locked) return null;
  const at=el=>{ if(!el || el.disabled) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); if(!r.width) return null; return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const n=document.querySelectorAll('#stQ .stOpt').length; let right=-1, lab=k=>String(k);
  if(q.so){ right=q.opts.indexOf(q.ans); lab=k=>q.opts[k]; }
  else if(q.t==='ox' || q.t==='oxs'){ right=q.truth?0:1; lab=k=>k?'X':'O'; }
  else if(q.t==='past'){ right=q.opts.indexOf(q.w.en); lab=k=>q.opts[k]; }
  else if(q.t==='sentp'){ right=q.opts.indexOf(q.form); lab=k=>q.opts[k]; }
  else if(q.t==='blend'){ right=q.opts.indexOf(q.mid); lab=k=>q.opts[k]; }
  else if(Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object'){ right=q.opts.findIndex(o=>o.en===q.w.en); lab=k=>(q.opts[k]||{}).en; }
  if(right<0 || n<2) return {why:'보기 없는 문제 ('+q.t+')'};
  let k=right; if(want==='wrong'){ k=-1; for(let j=0;j<n;j++){ if(j!==right && document.querySelector('#stQ .stOpt[data-k="'+j+'"]')){ k=j; break; } } }
  const p=at(document.querySelector('#stQ .stOpt[data-k="'+k+'"]')); if(!p) return {why:'보기를 못 찾음'};
  const pre=(q.st && q.st.pre)||'', post=(q.st && q.st.post)||'';
  return {p, pick:lab(k), ans:lab(right), t:q.t, sent:(pre+'___'+post).replace(/\s+/g,' ').trim().slice(0,70)}; }"""

async def tap(pg, p):
    await pg.touchscreen.tap(p["x"], p["y"])

async def tap_sel(pg, sel, timeout=8000, force=False):
    """보이는 단추를 진짜 터치 (locator.tap = 터치 이벤트)"""
    loc = pg.locator(sel).first
    await loc.wait_for(state="visible", timeout=timeout)
    await loc.scroll_into_view_if_needed()
    await loc.tap(force=force)

async def open_stage(pg):
    """길 화면 Stage 동그라미 → 「✍️ ★3 써 보기」 (진짜 터치)"""
    await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
    await pg.wait_for_timeout(600)
    dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
    await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
    await pg.wait_for_timeout(300)
    await pg.locator(dot).tap(force=True)        # 동그라미가 통통 튀어서 force (누름은 진짜 터치)
    go = f"#stPop [data-act='go'][data-i='{STG_I}']"
    await pg.wait_for_selector(go, timeout=5000)
    lbl = (await pg.inner_text(go)).strip().replace("\n", " ")
    await pg.locator(go).tap()
    await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none' && (StudyUI.qs||[]).length>0", timeout=10000)
    await pg.wait_for_timeout(500)
    return lbl

async def play(pg, cnt, stop):
    """진짜 터치로 맞히며 감 — stop(pl, st) 가 참이면 멈춤. 돌려줌 = 마지막 PLAN"""
    pl = {}
    for step in range(600):
        pl = await pg.evaluate(PLAN, UPTG)
        if pl["k"] in ("done", "away", "none", "gl", "up"): return pl
        if await stop(pg, pl): return pl
        if pl.get("p"):
            await tap(pg, pl["p"]); cnt["tap"] += 1
        elif pl["k"] == "auto":
            await pg.evaluate("()=>window.__solve(false)"); cnt["auto"] += 1; cnt["autoT"].add(pl.get("t"))
        await pg.wait_for_timeout(1100 if pl["k"] == "opt" else 450 if pl["k"] == "wait" else 160 if pl["k"] in ("next", "intro", "intro-pick", "check") else 90)
    return pl

def line(s):
    return (f"문제 {s['i']}번/{s['nq']} · 🔼 자리 {s['ui']}번 up={s['up']} upk={s['upk']} · 푼 수 {s['done']} · 한 번에 맞힘 {s['first']} · 틀림 {s['wrong']} · 처음 틀림 {s['fw']}"
            f" · 한 번에 맞힘% {s['acc1']} · 💎 {s['gems']} · 다시 문제 {s['retryN']}/{s['againN']}")

async def flow(br, want, cnt):
    """새 기기 하나로 한 판 — 돌려줌 = 판 기록(dict) 또는 OOPS 글"""
    errs = []
    ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
    try:
        pg = await ctx.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        await boot(pg)
        await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
        # 준비(저장 넣기): G3-4 책 · Stage 1-1 은 ★1 배움 + ★2 확인 통과 → 다음은 「✍️ ★3 써 보기」 · 📒 문법 카드는 전에 다 봄
        T = await pg.evaluate("""(a)=>{ const s=Study.load(); s.book='g34'; s.set=a.set; const L=Study.lessons(a.set), k=Study.key(a.set, L[a.i].n);
            s.lv[k]=1; s.ck=s.ck||{}; s.ck[k]=1; L[a.i].ws.forEach(w=>{ s.seen[w.en]=1; }); Study.save(); return Study.tierOf(a.set, L[a.i].n); }""", {"set": SET, "i": STG_I})
        if T != 2: return f"[{NAME[want]}] 준비: Stage 1-1 이 ★3 써 보기가 아님 (tier {T})"
        await pg.evaluate("()=>GNote.load()")
        await pg.evaluate("()=>{ Object.keys(GNote.NM).forEach(k=>GNote.see(k)); }")
        await tap_sel(pg, "#btnGo"); cnt["tap"] += 1
        await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
        await pg.wait_for_timeout(300)
        await tap_sel(pg, "#selRule [data-v='daily']"); cnt["tap"] += 1
        lbl = ""; u = -1; t = 0
        for t in range(TRIES):
            lbl = await open_stage(pg); cnt["tap"] += 2
            await pg.wait_for_timeout(300)
            u = (await pg.evaluate(ST, UPTG))["ui"]
            if u >= 0: break
            await tap_sel(pg, "#stQuit"); cnt["tap"] += 1                 # 이번 판엔 🔼 문제가 없음 → ✕ 로 나가서 다시
        s0 = await pg.evaluate(ST, UPTG)
        print(f"[{NAME[want]}] 「{lbl}」 → 문제 {s0['nq']}개 · 🔼 문제 {u}번 (시작 {t + 1}번째 판) · up={s0['up']} upk={s0['upk']} 「{s0['upNm']} · {s0['tg']}」")
        if u < 0: return f"[{NAME[want]}] {TRIES}번 시작해도 🔼 문제가 붙는 판이 안 나옴"
        # ① 앞 문제 2개를 진짜 터치로 맞히고, 3번째 문제 화면에서 ✕
        async def two_done(pg, pl):
            s = await pg.evaluate(ST, UPTG)
            return s["done"] >= 2 and not s["locked"] and s["t"] != "intro"
        pl = await play(pg, cnt, two_done)
        if pl.get("k") in ("done", "away", "none", "gl"): return f"[{NAME[want]}] 앞 문제를 풀다 멈춤 ({pl.get('k')})"
        await pg.wait_for_timeout(300)
        q1 = await pg.evaluate(ST, UPTG)
        sv = await pg.evaluate("(u)=>{ const c=JSON.parse(localStorage.getItem(StudyUI.CUR)||'null'); if(!c) return null; const q=c.qs[u]||{}; return {i:c.i, up:q.up==null?null:q.up, upk:q.upk||null, upNm:q.upNm||null, tg:q.tg||null}; }", u)
        print(f"   ① ✕ 전     : {line(q1)}")
        print(f"      이어 하기 저장의 {u}번 문제: {json.dumps(sv, ensure_ascii=False)}")
        await tap_sel(pg, "#stQuit"); cnt["tap"] += 1                     # ✕ 진짜 터치
        await pg.wait_for_timeout(500)
        await pg.reload(); await settle(pg, 900)                          # 앱을 닫았다 다시 켬
        if await pg.locator("#btnNewsOk").is_visible():
            await tap_sel(pg, "#btnNewsOk"); cnt["tap"] += 1; await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")
        await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
        if not await pg.locator("#btnResume").is_visible(): return f"[{NAME[want]}] 다시 켰더니 「이어서 하기」 단추가 없음"
        sub = (await pg.inner_text("#btnResume")).replace("\n", " ").strip()
        await tap_sel(pg, "#btnResume"); cnt["tap"] += 1                  # ② 「이어서 하기」 진짜 터치
        await pg.wait_for_function("()=>document.getElementById('stLesson') && document.getElementById('stLesson').style.display!=='none' && (StudyUI.qs||[]).length>0", timeout=10000)
        await pg.wait_for_timeout(600)
        q2 = await pg.evaluate(ST, UPTG)
        print(f"   ② 이어 한 뒤 : 「{sub[:40]}」 → {line(q2)}")
        if (q2["set"], q2["n"], q2["tier"]) != (q1["set"], q1["n"], q1["tier"]) or q2["i"] < q1["i"]:
            return f"[{NAME[want]}] 이어서 하기가 같은 판으로 안 감 ({q1['set']}-{q1['n']} ★tier {q1['tier']} {q1['i']}번 → {q2['set']}-{q2['n']} ★tier {q2['tier']} {q2['i']}번)"
        # ③ 🔼 문제까지 진짜 터치로 맞히며 감
        async def never(pg, pl): return False
        pl = await play(pg, cnt, never)
        if pl.get("k") != "up": return f"[{NAME[want]}] 🔼 문제까지 못 감 ({pl.get('k')} · " + json.dumps(await pg.evaluate(ST, UPTG), ensure_ascii=False)[:200] + ")"
        await pg.wait_for_timeout(400)                                    # 문제를 읽는 시간
        q3 = await pg.evaluate(ST, UPTG)
        tg = await pg.evaluate(TGT, want)
        print(f"   ③ 🔼 문제 화면: 「{q3['kind']}」 · 🔼 글자 보임={q3['upLbl']} · 「{tg.get('sent', '') if tg else ''}」 · {line(q3)}")
        if not tg or not tg.get("p"): return f"[{NAME[want]}] 🔼 문제에서 누를 보기를 못 찾음 ({(tg or {}).get('why')})"
        upk0 = s0["upk"]
        await tap(pg, tg["p"]); cnt["tap"] += 1                           # 🔼 문제 보기 진짜 터치
        await pg.wait_for_timeout(300)
        ck = await pg.evaluate("()=>{ const c=document.getElementById('stCheck'); return c ? {dis:c.disabled, txt:c.innerText} : null; }")
        if ck and not ck["dis"] and "확인" in ck["txt"] and not await pg.evaluate("()=>StudyUI.locked"):
            await tap_sel(pg, "#stCheck"); cnt["tap"] += 1
        await pg.wait_for_timeout(500)
        q4 = await pg.evaluate(ST, UPTG)
        paid = await pg.evaluate("(k)=>{ try{ return !!k && Wallet.paid(k); }catch(e){ return null; } }", upk0)
        print(f"   ④ {'틀린' if want == 'wrong' else '정답'} 보기 「{tg['pick']}」(정답 「{tg['ans']}」) 터치 → {line(q4)} · paid({upk0})={paid}")
        print(f"      아래 글: 「{q4['foot']}」")
        why = []
        if q2["up"] != 1: why.append(f"이어 한 뒤 up {s0['up']}→{q2['up']}")
        if q2["upk"] != upk0: why.append(f"upk {upk0}→{q2['upk']}")
        if not q3["upLbl"]: why.append("🔼 글자가 화면에서 사라짐(아래 글은 「틀려도 괜찮아요」 그대로)")
        if want == "wrong":
            if q4["fw"] > q3["fw"]: why.append(f"처음 틀림 {q3['fw']}→{q4['fw']}")
            if q4["wrong"] > q3["wrong"]: why.append(f"틀림 {q3['wrong']}→{q4['wrong']}")
            if q4["nq"] > q3["nq"]: why.append(f"문제 {q3['nq']}→{q4['nq']}개(다시 나옴)")
            if q4["acc1"] is not None and q3["acc1"] is not None and q4["acc1"] < q3["acc1"]: why.append(f"한 번에 맞힘% {q3['acc1']}→{q4['acc1']}")
            if "한 번 더" in q4["foot"] or "또 나와요" in q4["foot"]: why.append("「🔁 바로 한 번 더」 글")
        else:
            if q4["gems"] - q3["gems"] < 2: why.append(f"💎 {q3['gems']}→{q4['gems']}(+{q4['gems'] - q3['gems']}, +2 이어야)")
            if not paid: why.append(f"Wallet.paid({upk0}) 안 켜짐")
            if q4["first"] > q3["first"]: why.append(f"한 번에 맞힘 {q3['first']}→{q4['first']}(점수 밖인데 셈)")
        return dict(want=want, why=why, errs=real_errs(errs))
    finally:
        await ctx.close()

async def main():
    oops = []; res = []; cnt = {"tap": 0, "auto": 0, "autoT": set()}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            for want in WANTS:
                try:
                    r = await flow(br, want, cnt)
                except Exception as e:
                    r = f"[{NAME[want]}] 시험 진행 실패: " + str(e).split("\n")[0][:200]
                if isinstance(r, str): oops.append(r); print("   OOPS", r)
                else: res.append(r)
        finally:
            await br.close()
    errs = [e for r in res for e in r["errs"]]
    print("errs", errs[:5])
    print(f"진짜 터치 {cnt['tap']}번 · SOLVE {cnt['auto']}번{(' ' + str(sorted(x for x in cnt['autoT'] if x))) if cnt['auto'] else ''}(진짜로 누를 곳을 못 찾은 문제만)")
    bad = [r for r in res if r["why"]]
    if bad:
        print("BAD 「이어서 하기」 뒤 🔼 다음 학년 도전(점수 밖) 문제가 보통 문제로 채점됨 — "
              + " / ".join(f"[{NAME[r['want']]}] " + " · ".join(r["why"]) for r in bad)
              + " — StudyUI.saveCur 가 up·upk·upNm 을 저장 안 함 (tg 글만 남아 화면엔 「틀려도 괜찮아요」)")
        sys.exit(1)
    if oops or len(res) < len(WANTS):
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "판을 다 못 함")
        sys.exit(2)
    print("OK 「이어서 하기」 뒤에도 🔼 도전 문제는 up·upk 그대로 · 틀려도 처음 틀림·틀림·문제 수 그대로 · 맞히면 💎+2 (한 번에 맞힘은 안 셈)")
    sys.exit(0)

asyncio.run(main())
