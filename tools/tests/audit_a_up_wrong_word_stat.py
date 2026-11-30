"""(audit 1차 · v742) 🔼 다음 학년 도전(점수 밖) 문제를 틀리면, 문제와 상관없는 Stage 첫 단어에 「틀림·헷갈린 단어」가 적히는지 보는 재현 시험

무엇을 보나
  갤럭시 탭(800×1280 · 진짜 터치)에서 G3-4 아이가 Daily 30 → Stage 1-1 「✍️ ★3 써 보기」를 한다.
  준비(evaluate)는 저장 넣기만: G3-4 책 · Stage 1-1 을 ★1(단어 다 봄)·★2 확인까지 끝낸 아이로 둠(그래서 ★3 써 보기가 열림)
  · 📒 문법 카드는 전에 다 본 아이로 둠 · 🔼 문제 은행(G5-6 문법 코스)을 미리 받아 둠.
  시작 화면 「게임 시작」 → 「📚 Daily 30」 → Stage 동그라미 → 「✍️ ★3 써 보기」 까지 진짜 터치.
  ★3 판 맨 끝에는 「🔼 초5-6 도전 · 틀려도 괜찮아요 · 맞히면 💎+2」 문제가 붙는다(점수·복습 밖).
  이번 판에 그 문제가 없거나, 문제 글에 그 기록 단어(q.w)가 들어 있으면 ✕ 를 진짜로 눌러 나갔다가 같은 Stage 를 다시 시작.
    ① 앞 문제를 모두 진짜 터치로 맞히며 🔼 문제까지 감
    ② 🔼 문제 화면에서 기록 단어(q.w = Stage 첫 단어)의 Rank 칸 · WStat(맞힘·틀림·최근·헷갈린 단어) · 이달의 나 틀림 수를 읽어 둠
    ③ 틀린 보기를 진짜 터치 → 같은 것들을 다시 읽음
    ④ 앱을 닫았다 다시 켬 → 「📖 단어 도감」 → 「🔍 사전」 → 그 단어를 키보드로 쳐서 찾고 줄을 진짜 터치
       → 자세히 보기의 「틀림 N」 · 「헷갈린 단어 …」 글을 읽음
  (StudyUI.check 가 q.up 이어도 Rank.record(q.w.en, …) 를 부름 → WStat.rec 가 고른 보기를 「헷갈린 단어」로 적음.
   result 의 복습 칸(rvNote·Study.mark)은 !q.up 으로 빠지는데 Rank 기록만 안 빠짐)
  진짜로 누를 곳을 못 찾는 문제만 SOLVE 로 넘김(몇 번인지 찍음). 진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 🔼 도전 문제를 틀렸더니 문제와 상관없는 Stage 첫 단어 <단어> 에 틀림이 적힘 — Rank a→0 · WStat 틀림 b→b+1 · 헷갈린 단어 → <고른 보기> …」
  이 찍히고 exit 1 (🔼 문제 글 · 고른 보기 · 전/뒤 기록 · 도감 자세히 글이 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0 (🔼 문제를 틀려도 그 단어의 Rank·WStat·이달의 나 틀림이 그대로)
시험 준비가 안 되면(🔼 문제가 붙는 판을 못 만남 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

SET, STG_I = "elem", 0          # G3-4 Stage 1-1
TRIES = 8                       # 🔼 문제가 붙는 판이 나올 때까지 다시 시작하는 횟수
UPTG = "맞히면 💎+2"            # 🔼 문제의 아래 글(tg)

ST = """(tg)=>{ const U=StudyUI, Q=U.qs||[], q=Q[U.i]||{}, f=document.getElementById('stFoot'), vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  const ui=Q.findIndex(z=>z.up || (String(z.tg||'').indexOf(tg)>=0 && !z.retry)), uq=Q[ui]||{};
  return {set:U.set, n:U.les && U.les.n, tier:U.tier|0, i:U.i, nq:Q.length, t:q.t||null, en:(q.w||{}).en||null, locked:!!U.locked,
    done:U.done|0, first:U.first|0, wrong:U.wrong|0, fw:U._fw|0, ui, up:uq.up==null ? null : uq.up, upNm:uq.upNm||null, upW:(uq.w||{}).en||null,
    first0:(U.les && U.les.ws && U.les.ws[0] || {}).en || null, upLbl:!!document.querySelector('#stQ .stUp'),
    foot:f ? f.innerText.replace(/\\s+/g,' ').trim().slice(0,90) : '', lesson:vis('stLesson')}; }"""

# 단어 하나의 기록 — Rank 칸 · WStat · 이달의 나(이번 달 틀림 수)
REC = """(en)=>{ let rk=null; try{ rk=(JSON.parse(localStorage.getItem(Kid.k('hyeng_rank_v1'))||'{}'))[en]; }catch(e){}
  let mw=null; try{ mw=MonthCard.cur().w|0; }catch(e){}
  const s=WStat.of(en); return {rank:rk==null ? null : rk, ws:s ? {r:s.r|0, w:s.w|0, l:s.l||'', c:s.c||null} : null, monW:mw}; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치) · 🔼 문제면 멈춤
PLAN = r"""(tg)=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const at=el=>{ if(!el || el.disabled) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); if(!r.width) return null; return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const chk=document.getElementById('stCheck'), opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(U._brk || U.locked){ const p=at(chk); return p ? {k:'next', p} : {k:'wait'}; }
  if((q.up || String(q.tg||'').indexOf(tg)>=0) && !q.retry) return {k:'up', i:U.i};           // 🔼 문제 — 여기서 멈춤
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

# 🔼 문제에서 누를 틀린 보기 — 좌표만 (누름은 진짜 터치) · 문제 글(빈칸 문장·보기)에 기록 단어가 들어 있는지도
TGT = r"""()=>{ const U=StudyUI, q=U.qs[U.i]; if(!q || U.locked) return null;
  const at=el=>{ if(!el || el.disabled) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); if(!r.width) return null; return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const n=document.querySelectorAll('#stQ .stOpt').length; let right=-1, lab=k=>String(k);
  if(q.so){ right=q.opts.indexOf(q.ans); lab=k=>q.opts[k]; }
  else if(q.t==='ox' || q.t==='oxs'){ right=q.truth?0:1; lab=k=>k?'X':'O'; }
  else if(q.t==='past'){ right=q.opts.indexOf(q.w.en); lab=k=>q.opts[k]; }
  else if(q.t==='sentp'){ right=q.opts.indexOf(q.form); lab=k=>q.opts[k]; }
  else if(q.t==='blend'){ right=q.opts.indexOf(q.mid); lab=k=>q.opts[k]; }
  else if(Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object'){ right=q.opts.findIndex(o=>o.en===q.w.en); lab=k=>(q.opts[k]||{}).en; }
  if(right<0 || n<2) return {why:'보기 없는 문제 ('+q.t+')'};
  let k=-1; for(let j=0;j<n;j++){ if(j!==right && document.querySelector('#stQ .stOpt[data-k="'+j+'"]')){ k=j; break; } }
  const p=at(document.querySelector('#stQ .stOpt[data-k="'+k+'"]')); if(!p) return {why:'보기를 못 찾음'};
  const pre=(q.st && q.st.pre)||'', post=(q.st && q.st.post)||'', en=(q.w||{}).en||'';
  const txt=(document.getElementById('stQ').innerText||'')+' '+pre+' '+post+' '+(q.ans||'')+' '+(Array.isArray(q.opts)?q.opts.map(o=>typeof o==='string'?o:(o||{}).en).join(' '):'');
  const inQ = !!en && new RegExp('\\b'+en.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es|ed|d|ing)?\\b','i').test(txt);
  return {p, pick:lab(k), ans:lab(right), t:q.t, en, inQ, sent:(pre+'___'+post).replace(/\s+/g,' ').trim().slice(0,80)}; }"""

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

async def play(pg, cnt):
    """진짜 터치로 맞히며 🔼 문제까지. 돌려줌 = 마지막 PLAN"""
    pl = {}
    for step in range(600):
        pl = await pg.evaluate(PLAN, UPTG)
        if pl["k"] in ("done", "away", "none", "gl", "up"): return pl
        if pl.get("p"):
            await tap(pg, pl["p"]); cnt["tap"] += 1
        elif pl["k"] == "auto":
            await pg.evaluate("()=>window.__solve(false)"); cnt["auto"] += 1; cnt["autoT"].add(pl.get("t"))
        await pg.wait_for_timeout(1100 if pl["k"] == "opt" else 450 if pl["k"] == "wait" else 160 if pl["k"] in ("next", "intro", "intro-pick", "check") else 90)
    return pl

def rl(r):
    w = r["ws"]
    return (f"Rank {r['rank']} · WStat " + (f"맞힘 {w['r']} 틀림 {w['w']} 최근 「{w['l']}」 헷갈린 단어 {w['c']}" if w else "없음") + f" · 이달의 나 틀림 {r['monW']}")

async def dex_detail(pg, en, cnt):
    """시작 화면 → 📖 단어 도감 → 🔍 사전 → en 을 키보드로 → 그 줄 진짜 터치 → 자세히 보기 글"""
    await tap_sel(pg, "#btnDex"); cnt["tap"] += 1
    await pg.wait_for_function("()=>document.getElementById('shDex').classList.contains('on')", timeout=8000)
    await pg.wait_for_timeout(400)
    await tap_sel(pg, "#dexMode [data-m='dic']"); cnt["tap"] += 1
    await pg.wait_for_timeout(300)
    await tap_sel(pg, "#dexQ"); cnt["tap"] += 1
    await pg.keyboard.type(en, delay=40)
    await pg.wait_for_timeout(500)
    row = f"#dexList [data-en='{en}']"
    if not await pg.locator(row).count(): return None
    await tap_sel(pg, row); cnt["tap"] += 1
    await pg.wait_for_timeout(500)
    return await pg.evaluate("()=>{ const b=document.getElementById('dexDet'); const s=b && b.querySelector('.wStats'); return s ? s.innerText.replace(/\\s+/g,' ').trim() : null; }")

async def flow(br, cnt):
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
        if T != 2: return f"준비: Stage 1-1 이 ★3 써 보기가 아님 (tier {T})"
        await pg.evaluate("()=>Promise.all([GNote.load(), Gram.load()]).catch(()=>null)")   # 📒 카드 · 🔼 문제 은행(G5-6 문법 코스) 받기
        await pg.evaluate("()=>{ Object.keys(GNote.NM).forEach(k=>GNote.see(k)); }")
        await tap_sel(pg, "#btnGo"); cnt["tap"] += 1
        await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
        await pg.wait_for_timeout(300)
        await tap_sel(pg, "#selRule [data-v='daily']"); cnt["tap"] += 1
        tg = None; s3 = None; lbl = ""; tries = []
        for t in range(TRIES):
            lbl = await open_stage(pg); cnt["tap"] += 2
            await pg.wait_for_timeout(300)
            s0 = await pg.evaluate(ST, UPTG)
            if s0["ui"] < 0:
                tries.append("🔼 없음"); await tap_sel(pg, "#stQuit"); cnt["tap"] += 1; continue
            pl = await play(pg, cnt)                                       # ① 🔼 문제까지 진짜 터치로 맞히며 감
            if pl.get("k") != "up":
                return f"🔼 문제까지 못 감 ({pl.get('k')} · " + json.dumps(await pg.evaluate(ST, UPTG), ensure_ascii=False)[:200] + ")"
            await pg.wait_for_timeout(400)                                # 문제를 읽는 시간
            s3 = await pg.evaluate(ST, UPTG)
            tg = await pg.evaluate(TGT)
            if tg and tg.get("p") and not tg["inQ"]: break
            tries.append(f"🔼 문제 글에 기록 단어 {(tg or {}).get('en')} 가 들어 있음" if tg and tg.get("p") else f"보기 없음({(tg or {}).get('why')})")
            tg = None; await tap_sel(pg, "#stQuit"); cnt["tap"] += 1
            await pg.wait_for_timeout(400)
        if not tg: return f"{TRIES}번 시작해도 쓸 만한 🔼 문제가 안 나옴 ({' / '.join(tries)})"
        en = tg["en"]
        print(f"「{lbl}」 · 시작 {len(tries) + 1}번째 판 · 문제 {s3['nq']}개 · 🔼 문제 {s3['ui']}번 「{s3['upNm']} 도전」 · 🔼 글자 보임={s3['upLbl']}")
        print(f"   🔼 문제: 「{tg['sent']}」 정답 「{tg['ans']}」 · 기록 단어 q.w = {en} (Stage 첫 단어 {s3['first0']}) · 문제 글에 {en} 있음={tg['inQ']}")
        b = await pg.evaluate(REC, en)                                     # ② 누르기 전 기록
        print(f"   ② 누르기 전 {en}: {rl(b)}")
        await tap(pg, tg["p"]); cnt["tap"] += 1                            # ③ 틀린 보기 진짜 터치
        await pg.wait_for_timeout(300)
        ck = await pg.evaluate("()=>{ const c=document.getElementById('stCheck'); return c ? {dis:c.disabled, txt:c.innerText} : null; }")
        if ck and not ck["dis"] and "확인" in ck["txt"] and not await pg.evaluate("()=>StudyUI.locked"):
            await tap_sel(pg, "#stCheck"); cnt["tap"] += 1
        await pg.wait_for_timeout(800)                                     # 이달의 나는 0.4초 뒤에 저장
        s4 = await pg.evaluate(ST, UPTG)
        a = await pg.evaluate(REC, en)
        print(f"   ③ 틀린 보기 「{tg['pick']}」 터치 → {en}: {rl(a)}")
        print(f"      판 점수: 처음 틀림 {s3['fw']}→{s4['fw']} · 틀림 {s3['wrong']}→{s4['wrong']} · 아래 글 「{s4['foot']}」")
        # ④ 앱을 닫았다 다시 켬 → 도감 사전에서 그 단어 자세히
        await pg.reload(); await settle(pg, 900)
        if await pg.locator("#btnNewsOk").is_visible():
            await tap_sel(pg, "#btnNewsOk"); cnt["tap"] += 1; await pg.wait_for_timeout(300)
        det = None
        try: det = await dex_detail(pg, en, cnt)
        except Exception as e: det = "(도감 열기 실패: " + str(e).split("\n")[0][:120] + ")"
        print(f"   ④ 도감 🔍 사전 → {en} 자세히: 「{det}」")
        why = []
        bw, aw = b["ws"] or {"r": 0, "w": 0, "l": "", "c": None}, a["ws"] or {"r": 0, "w": 0, "l": "", "c": None}
        if a["rank"] != b["rank"]: why.append(f"Rank {b['rank']}→{a['rank']}")
        if aw["w"] != bw["w"]: why.append(f"WStat 틀림 {bw['w']}→{aw['w']}")
        if aw["l"] != bw["l"]: why.append(f"최근 「{bw['l']}」→「{aw['l']}」")
        if aw["c"] != bw["c"]: why.append(f"헷갈린 단어 {bw['c']}→{aw['c']}")
        if (a["monW"] or 0) != (b["monW"] or 0): why.append(f"이달의 나 틀림 {b['monW']}→{a['monW']}")
        if isinstance(det, str) and tg["pick"] and ("헷갈린 단어 " + tg["pick"]) in det and bw["c"] != tg["pick"]:
            why.append(f"도감 자세히에 「헷갈린 단어 {tg['pick']}」")
        return dict(en=en, pick=tg["pick"], ans=tg["ans"], sent=tg["sent"], first0=s3["first0"], why=why, errs=real_errs(errs))
    finally:
        await ctx.close()

async def main():
    cnt = {"tap": 0, "auto": 0, "autoT": set()}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            try: r = await flow(br, cnt)
            except Exception as e: r = "시험 진행 실패: " + str(e).split("\n")[0][:200]
        finally:
            await br.close()
    print("errs", (r["errs"] if isinstance(r, dict) else [])[:5])
    print(f"진짜 터치 {cnt['tap']}번 · SOLVE {cnt['auto']}번{(' ' + str(sorted(x for x in cnt['autoT'] if x))) if cnt['auto'] else ''}(진짜로 누를 곳을 못 찾은 문제만)")
    if isinstance(r, str):
        print("OOPS 시험 준비 안 됨:", r); sys.exit(2)
    if r["why"]:
        print(f"BAD 🔼 도전 문제(「{r['sent']}」 정답 {r['ans']})를 틀렸더니 문제와 상관없는 Stage 첫 단어 {r['en']} 에 틀림이 적힘 — "
              + " · ".join(r["why"]) + " — StudyUI.check 가 q.up 이어도 Rank.record(q.w.en) → WStat.rec(고른 보기)")
        sys.exit(1)
    print(f"OK 🔼 도전 문제를 틀려도 {r['en']} 의 Rank·WStat(틀림·헷갈린 단어)·이달의 나 틀림이 그대로")
    sys.exit(0)

asyncio.run(main())
