"""(audit 1차 · v742) 「📒 처음 배우는 문법」 카드에서 나간 판을 「이어서 하기」 하면 풀던 판이 통째로 사라지는지 보는 재현 시험

무엇을 보나
  휴대폰(390×844 · 진짜 터치)에서 G3-4 아이가 Daily 30 → Stage 1-1 「✍️ ★3 써 보기」를 한다.
  준비(evaluate)는 저장 넣기만: G3-4 책을 고르고 Stage 1-1 을 ★1(단어 다 봄)·★2 확인까지 끝낸 아이로 둠 (그래서 ★3 써 보기가 열림).
  시작 화면 「게임 시작」 → 「📚 Daily 30」 → Stage 동그라미 → 「✍️ ★3 써 보기」 까지 진짜 터치.
  ★3 판은 맨 끝에 🔼 다음 학년 도전(과거형·진행형) 문제가 가끔(반쯤) 붙는다 — 이번 판에 그 문제가 없으면
  ✕ 를 진짜로 눌러 나갔다가 같은 Stage 를 다시 시작(진짜 터치)한다. 판 안 문제는 읽기만(evaluate).
  문제는 진짜 터치(touchscreen.tap)로 맞히며 간다 — 진짜로 누를 곳을 못 찾는 문제만 SOLVE 로 넘김(몇 번인지 찍음).
  그 문제 앞에 「📒 처음 배우는 문법 · 했어요 (과거형) 1 / 2」 카드가 끼어 나오면:
    ① 그 카드 화면에서 ✕(그만하기) 를 진짜 터치 (앱 닫기와 같은 자리 — 마지막 저장은 카드를 보여 줄 때 한 것)
    ② 앱을 닫았다 다시 켬(새로 고침) → 첫 화면 「이어서 하기」 를 진짜 터치
    ③ 같은 판(같은 Stage · ★3 · 같은 문제 자리)에서 카드가 다시 보이고, 푼 수·한 번에 맞힘 수가 그대로인지
  (StudyUI.saveCur 는 카드의 hd:'gl' 만 저장하고 카드 칸 gk·c·ci·cn·dc 는 안 저장 → 이어 하기에서 카드를 그리다
   GNote.card 가 c.h 를 읽다 깨짐 → resume 의 catch 가 이어 하기를 지우고 go() 가 다른(새) 판을 처음부터 시작)
  다시 켠 뒤 StudyUI.show 를 감싸서 그 안에서 난 오류를 「기록만」 한다 (동작은 그대로 · 오류는 다시 던짐).
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 📒 문법 카드에서 나간 판을 「이어서 하기」 하면 풀던 판이 사라짐 … (푼 수 a→0 · 문제 i→0 · 이어 하기 지움 · show 오류 …)」
  이 찍히고 exit 1 (카드 화면·저장된 지금 문제·이어 한 뒤 상태 줄이 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0 (같은 판·같은 자리에서 카드가 다시 보이고 푼 수·한 번에 맞힘 그대로)
시험 준비가 안 되면(카드가 끼는 판을 못 만남 · 이어서 하기 단추가 없음 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

SET, STG_I = "elem", 0          # G3-4 Stage 1-1
TRIES = 10                      # 카드가 끼는 판이 나올 때까지 다시 시작하는 횟수

ST = """()=>{ const U=StudyUI, q=(U.qs||[])[U.i]||{}, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; }, k=document.querySelector('#stQ .stKind');
  return {set:U.set, n:U.les && U.les.n, tier:U.tier|0, i:U.i, nq:(U.qs||[]).length, t:q.t||null, hd:q.hd||'', gk:q.gk||null, en:(q.w||{}).en||null,
    done:U.done|0, first:U.first|0, wrong:U.wrong|0, total:U.total|0,
    kind:k ? k.innerText.replace(/\\s+/g,' ').trim().slice(0,60) : '', card:!!document.querySelector('#stQ .stGlC'),
    lesson:vis('stLesson') && document.getElementById('scStudy').classList.contains('on'), cur:!!localStorage.getItem(U.CUR)}; }"""

# 이번 판에 처음 만나는 문법(📒 카드가 끼는 문제)이 있나 — 읽기만
HAS_GL = """()=>{ const U=StudyUI; return U.qs.findIndex(q=>{ try{ const g=GNote.keyOf(q); return !!g && !GNote.seen(g) && GNote.cards(g).length>0; }catch(e){ return false; } }); }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치)
PLAN = r"""()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const at=el=>{ if(!el || el.disabled) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); if(!r.width) return null; return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const chk=document.getElementById('stCheck'), opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro' && q.hd==='gl') return {k:'gl'};                       // 📒 문법 카드 — 여기서 멈춤
  if(U._brk || U.locked){ const p=at(chk); return p ? {k:'next', p} : {k:'wait'}; }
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

# 다시 켠 뒤 — show 안에서 난 오류 · 이어 하기를 지운 횟수를 「기록만」 (동작은 그대로)
SPY = """()=>{ window._glErr=null; window._glClr=0;
  const s0=StudyUI.show; StudyUI.show=function(){ try{ return s0.apply(this, arguments); }catch(e){ if(!window._glErr) window._glErr=String(e && (e.stack||e)).split('\\n').slice(0,3).join(' ← ').slice(0,260); throw e; } };
  const c0=StudyUI.clearCur; StudyUI.clearCur=function(){ window._glClr++; return c0.apply(this, arguments); }; }"""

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

async def play_to_card(pg, cnt):
    """📒 문법 카드가 화면에 나올 때까지 진짜 터치로 맞히며 감"""
    for step in range(500):
        pl = await pg.evaluate(PLAN)
        if pl["k"] == "gl": return True
        if pl["k"] in ("done", "away", "none"): return False
        if pl.get("p"):
            await tap(pg, pl["p"]); cnt["tap"] += 1
        elif pl["k"] == "auto":
            await pg.evaluate("()=>window.__solve(false)"); cnt["auto"] += 1; cnt["autoT"].add(pl.get("t"))
        await pg.wait_for_timeout(1100 if pl["k"] == "opt" else 450 if pl["k"] == "wait" else 160 if pl["k"] in ("next", "intro", "intro-pick", "check") else 90)
    return False

async def main():
    errs = []; oops = []; cnt = {"tap": 0, "auto": 0, "autoT": set()}
    card = saved = after = info = None
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            # 준비(저장 넣기): G3-4 책 · Stage 1-1 은 ★1 배움 + ★2 확인 통과 → 다음은 「✍️ ★3 써 보기」
            T = await pg.evaluate("""(a)=>{ const s=Study.load(); s.book='g34'; s.set=a.set; const L=Study.lessons(a.set), k=Study.key(a.set, L[a.i].n);
                s.lv[k]=1; s.ck=s.ck||{}; s.ck[k]=1; L[a.i].ws.forEach(w=>{ s.seen[w.en]=1; }); Study.save(); return Study.tierOf(a.set, L[a.i].n); }""", {"set": SET, "i": STG_I})
            if T != 2: oops.append(f"준비: Stage 1-1 이 ★3 써 보기가 아님 (tier {T})")
            await pg.evaluate("()=>GNote.load()")                         # 카드 자료 (앱도 켤 때 받음)
            await tap_sel(pg, "#btnGo"); cnt["tap"] += 1
            await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
            await pg.wait_for_timeout(300)
            await tap_sel(pg, "#selRule [data-v='daily']"); cnt["tap"] += 1
            k = -1; lbl = ""; t = 0
            for t in range(TRIES if not oops else 0):
                lbl = await open_stage(pg); cnt["tap"] += 2
                k = await pg.evaluate(HAS_GL)
                if k >= 0: break
                await tap_sel(pg, "#stQuit"); cnt["tap"] += 1             # 이번 판엔 카드가 없음 → ✕ 로 나가서 다시
            s0 = await pg.evaluate(ST)
            print(f"준비: 「{lbl}」 → 문제 {s0['nq']}개 · 카드가 낄 문제 {k}번 (시작 {t + 1}번째 판)")
            if k < 0 and not oops: oops.append(f"{TRIES}번 시작해도 📒 문법 카드가 끼는 판이 안 나옴")
            if not oops:
                if not await play_to_card(pg, cnt): oops.append("📒 문법 카드까지 못 감 (" + json.dumps(await pg.evaluate(ST), ensure_ascii=False)[:200] + ")")
            if not oops:
                await pg.wait_for_timeout(400)
                card = await pg.evaluate(ST)
                saved = await pg.evaluate("()=>{ const c=JSON.parse(localStorage.getItem(StudyUI.CUR)||'null'); if(!c) return null; const q=c.qs[c.i]||{}; return {i:c.i, done:c.done, first:c.first, n:c.n, tier:c.tier, q:Object.fromEntries(Object.entries(q).filter(([k,v])=>v!=null && v!==false && !(Array.isArray(v)&&!v.length) && k!=='idk'))}; }")
                print(f"① 카드 화면 : 문제 {card['i']}번 / {card['nq']} · 「{card['kind']}」 · 카드 그림={card['card']} · 푼 수 {card['done']}/{card['total']} · 한 번에 맞힘 {card['first']} · 틀림 {card['wrong']}")
                print(f"   저장된 지금 문제: {json.dumps(saved, ensure_ascii=False)[:300]}")
                await tap_sel(pg, "#stQuit"); cnt["tap"] += 1             # ✕ 진짜 터치
                await pg.wait_for_timeout(500)
                await pg.reload(); await settle(pg, 900)                  # ② 앱을 닫았다 다시 켬
                if await pg.locator("#btnNewsOk").is_visible():
                    await tap_sel(pg, "#btnNewsOk"); cnt["tap"] += 1; await pg.wait_for_timeout(300)
                await pg.evaluate("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")
                await pg.evaluate(SPY)
                if not await pg.locator("#btnResume").is_visible():
                    oops.append("다시 켰더니 「이어서 하기」 단추가 없음")
                else:
                    sub = (await pg.inner_text("#btnResume")).replace("\n", " ").strip()
                    print(f"② 다시 켬   : 「{sub[:60]}」")
                    await tap_sel(pg, "#btnResume"); cnt["tap"] += 1      # 「이어서 하기」 진짜 터치
                    await pg.wait_for_function("()=>document.getElementById('stLesson') && document.getElementById('stLesson').style.display!=='none' && (StudyUI.qs||[]).length>0", timeout=10000)
                    await pg.wait_for_timeout(600)
                    after = await pg.evaluate(ST)
                    info = await pg.evaluate("()=>({err:window._glErr, clr:window._glClr|0})")
                    print(f"③ 이어 한 뒤: Stage {after['set']}-{after['n']} ★tier {after['tier']} · 문제 {after['i']}번 / {after['nq']} · 「{after['kind']}」 · 카드 그림={after['card']} · 푼 수 {after['done']}/{after['total']} · 한 번에 맞힘 {after['first']} · 틀림 {after['wrong']}")
                    print(f"   show 오류: {info['err']} · 이어 하기 지운 횟수: {info['clr']}")
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()
    re = real_errs(errs)
    print("errs", re[:5])
    print(f"진짜 터치 {cnt['tap']}번 · SOLVE {cnt['auto']}번{(' ' + str(sorted(x for x in cnt['autoT'] if x))) if cnt['auto'] else ''}(진짜로 누를 곳을 못 찾은 문제만)")
    if after and card:
        why = []
        if (after["set"], after["n"], after["tier"]) != (card["set"], card["n"], card["tier"]): why.append(f"다른 판 (Stage {card['set']}-{card['n']} ★tier {card['tier']} → {after['set']}-{after['n']} ★tier {after['tier']})")
        if after["i"] < card["i"]: why.append(f"문제 {card['i']}번 → {after['i']}번")
        if after["done"] < card["done"]: why.append(f"푼 수 {card['done']} → {after['done']}")
        if after["first"] < card["first"]: why.append(f"한 번에 맞힘 {card['first']} → {after['first']}")
        if not after["card"] and after["i"] == card["i"]: why.append("카드가 안 보임")
        if info and info["clr"]: why.append(f"이어 하기 저장을 지움 {info['clr']}번")
        if info and info["err"]:
            fn = [x.split("(")[0].strip().replace("at Object.", "") for x in info["err"].split(" ← ")[1:]]
            why.append("show 오류 " + info["err"].split(" ← ")[0][:80] + (" · " + " ← ".join(fn) if fn else ""))
        if why:
            print("BAD 📒 처음 배우는 문법 카드에서 ✕ → 다시 켜서 「이어서 하기」 하면 풀던 판이 사라짐 (" + " · ".join(why) + ")"
                  + " — saveCur 가 카드 칸(gk·c·ci·cn)을 안 저장해서 카드를 그리다 깨지고, resume 의 catch 가 이어 하기를 지움 → 새 판이 처음부터")
            sys.exit(1)
        print(f"OK 📒 문법 카드에서 ✕ → 다시 켜서 「이어서 하기」 해도 같은 판 문제 {after['i']}번에서 카드가 다시 보이고 푼 수 {after['done']} · 한 번에 맞힘 {after['first']} 그대로")
        sys.exit(0)
    print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "이어 하기까지 못 감")
    sys.exit(2)

asyncio.run(main())
