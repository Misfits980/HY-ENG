"""🏡 My Town 문 — ★1 을 끝낸 Stage 를 같은 날 「🔁 연습하기 (별 없음)」 하면 My Town 칸이 하나 더 차는지 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭(800×1280, 진짜 터치)으로 처음 켠 아이 기기에서:
  첫 화면 ▶ → 🏡 My Town 카드(잠김) → 잠금 창 「📚 Daily 30 하러 가기」 → 책 메뉴 G3-4 → Stage 1-1 → 「▶ ★1 배우기」 끝까지
  → 「스테이지로」 → 같은 Stage 1-1 → 「🔁 연습하기 (별 없음)」 끝까지 → ✕ 메뉴로 → 첫 화면 ▶ → 🏡 My Town 카드 · 잠금 창.
  잠금 창에는 「같은 Stage 를 다시 하면 1개로 세요」라고 쓰여 있다 → Stage 하나만 했으니 My Town 칸은 1 그대로여야 한다
  (연습 판은 별도 없고, 🪱 미끼도 안 주는 판).
  답 고르기·글자 타일·확인 단추는 모두 진짜 터치(touchscreen.tap). evaluate 는 「다음에 누를 맞는 답」 표시와 결과 읽기에만 씀.
  진짜 서버(시트·Firebase)에는 안 감 — harness route 가 바깥 주소를 막음.

버그가 있으면
  「BAD ★1 끝 → 칸 1 · 같은 Stage 연습(별 없음) 끝 → 칸 2 (['elem-101-1', 'elem-101-5']) …」 — index.html finish 의
     Study.townTick(열쇠 = 반-번호-단계) 가 연습 판(단계 5)을 다른 판으로 셈. 끝 화면 「My Town 까지 Stage 1개 더」,
     첫 화면 카드 「🔒 2 / 3」 처럼 아이에게도 그렇게 보임 (Stage 하나 + 연습 + 복습 한 판이면 My Town 이 열림).
  고쳐지면 「OK …」 (exit 0). 콘솔 오류는 「errs [...]」.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json

# 지금 문제에서 「다음에 누를 것」 하나(맞는 답)를 골라 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로
NEXT = r"""()=>{ const U=StudyUI, $=id=>document.getElementById(id);
  document.querySelectorAll('[data-hyt]').forEach(e=>e.removeAttribute('data-hyt'));
  const mk=(el, kind)=>{ if(!el) return {kind:'none', why:kind, i:U.i, t:(U.qs[U.i]||{}).t}; el.setAttribute('data-hyt','1'); return {kind, i:U.i}; };
  const done=$('stDone'); if(done && done.style.display!=='none') return {kind:'done'};
  if(!$('stLesson') || $('stLesson').style.display==='none') return {kind:'off'};
  const ck=$('stCheck');
  if(U._brk) return mk(ck,'brk');
  const q=U.qs[U.i]; if(!q) return {kind:'noq'};
  if(U.locked) return mk(ck,'cont');
  const opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  if(q.t==='intro'){
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=q.ws.find(o=>!q.pick[o.en]); if(w){ const i=q.ws.indexOf(w); return mk(document.querySelector('[data-sr="'+CSS.escape(w.en)+'"][data-sv="'+(i%3===0?'s':'c')+'"]'),'sort'); } return mk(ck,'intro'); }
    return mk(ck,'intro'); }
  if(q.so) return mk(opt(q.opts.indexOf(q.ans)),'opt');
  if(q.t==='order'){ const pk=q.pk||[]; if(pk.length<q.x.ch.length){ const c=q.x.ch[pk.length]; const k=q.tiles.findIndex((ci,j)=>q.x.ch[ci]===c && pk.indexOf(j)<0); return mk(document.querySelector('.odT[data-o="'+k+'"]'),'order'); } return mk(ck,'check'); }
  if(q.t==='kdict'){ const A=q.kans||q.w.en, g=q.got||''; if(g.length<A.length) return mk(document.querySelector('.kdK[data-kk="'+CSS.escape(A[g.length])+'"]'),'key'); return mk(ck,'check'); }
  if(q.t==='match'){ q.ok=q.ok||{}; const w=q.ws.find(o=>!q.ok[o.en]); if(!w) return {kind:'wait'}; if(q.pick!==w.en) return mk(document.querySelector('.stM.en[data-en="'+CSS.escape(w.en)+'"]'),'mEn'); return mk(document.querySelector('.stM.ko[data-ko="'+CSS.escape(w.en)+'"]'),'mKo'); }
  if(q.t==='drag'){ q.done=q.done||{}; const w=q.ws.find(o=>!q.done[o.en]); if(!w) return {kind:'wait'}; if(q.pick && q.pick.dataset && q.pick.dataset.en===w.en) return mk(document.querySelector('.dgT[data-en="'+CSS.escape(w.en)+'"]'),'dgT'); return mk(document.querySelector('.dgChip[data-en="'+CSS.escape(w.en)+'"]'),'dgChip'); }
  if(q.t==='blend') return mk(opt(q.opts.indexOf(q.mid)),'opt');
  if(q.t==='sentp') return mk(opt(q.opts.indexOf(q.form)),'opt');
  if(q.t==='past') return mk(opt(q.opts.indexOf(q.w.en)),'opt');
  if(q.t==='find') return mk(opt(q.toks.findIndex(o=>o.ok)),'opt');
  if(q.t==='spell'||q.t==='dict'){ const A=q.w.en, g=q.got||''; if(g.length<A.length){ const b=[...document.querySelectorAll('#stQ .stTile')].find(x=>!x.disabled && x.textContent===A[g.length]); return mk(b,'tile'); } return mk(ck,'check'); }
  if(q.t==='ox'||q.t==='oxs') return mk(opt(q.truth?0:1),'opt');
  return mk(opt(q.opts.findIndex(o=>o.en===q.w.en)),'opt'); }"""
# 가운데 좌표 (덮여 있으면 hit=false)
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; el.scrollIntoView({block:'center'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none'}; }"""
# 결과 읽기 (조작 아님)
TOWN = """()=>({n:Study.townN(), k:Study.townK(), gate:TownGate.n(), line:((document.querySelector('#stDoneIn .twLine')||{}).textContent||'').trim()})"""
CARD = """()=>{ const t=document.querySelector('#selRule .c-town'); if(!t) return null; return {lock:t.classList.contains('twLock'), tag:((t.querySelector('.townTag')||{}).textContent||'').trim()}; }"""

async def tap(pg, sel, what, tries=8):
    """진짜 터치 — 덮여 있으면 잠깐 기다렸다 다시 (끝 화면 축하 그림 등)"""
    for i in range(tries):
        c = await pg.evaluate(XY, sel)
        if c and c["vis"] and c["hit"]:
            await pg.touchscreen.tap(c["x"], c["y"]); return True
        await pg.wait_for_timeout(250)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"]); return False

async def answer(pg, max_taps=1200):
    """진짜 터치로 맞는 답을 눌러 끝 화면까지"""
    last, same = None, 0
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return "done"
        if k in ("off", "noq"): return k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none": raise RuntimeError("누를 것을 못 찾음 " + json.dumps(n, ensure_ascii=False))
        cur = (n.get("i"), k)
        same = same + 1 if cur == last and k not in ("tile", "key", "order") else 0; last = cur
        if same > 12: raise RuntimeError("같은 곳에서 멈춤 " + json.dumps(n, ensure_ascii=False))
        await tap(pg, "[data-hyt]", k, tries=3)
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 70)
    return "max"

async def stage_pop(pg):
    """길 화면에서 Stage 1-1 동그라미를 눌러 창의 시작 단추 글을 읽음"""
    await tap(pg, '#stMap .stDot[data-i="0"]', "Stage 1-1"); await pg.wait_for_timeout(500)
    return await pg.evaluate("()=>{ const b=document.querySelector('#stPop.on .stGo'); return b ? b.innerText.replace(/\\s+/g,' ').trim() : ''; }")

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감; errs = []; bad = []
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
            # 준비: 자동 시험에서도 My Town 문을 켬(HY_TOWN_GATE — town678 과 같음) · 이 기기 아이 별명
            await ctx.add_init_script("window.HY_TOWN_GATE=true; try{ localStorage.setItem('hyeng_nick','QA'); }catch(e){}")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            day0 = await pg.evaluate("()=>Study.today()")

            # 첫 화면 ▶ → 🏡 My Town (잠김) → 잠금 창 → 📚 Daily 30 하러 가기
            await tap(pg, "#btnGo", "▶ 시작"); await pg.wait_for_timeout(500)
            c0 = await pg.evaluate(CARD)
            await tap(pg, '#selRule [data-v="town"]', "My Town 카드"); await pg.wait_for_timeout(500)
            mt = await pg.evaluate("()=>{ const d=document.getElementById('townMt'); return d ? d.innerText.replace(/\\s+/g,' ').trim() : ''; }")
            print("처음 카드:", c0, "· 잠금 창:", mt[:120])
            if "1개로 세요" not in mt: raise RuntimeError("잠금 창이 안 뜸 / 글이 다름: " + mt[:80])
            await tap(pg, "#townMt [data-d]", "Daily 30 하러 가기"); await pg.wait_for_timeout(800)

            # 책 메뉴 → G3-4
            await tap(pg, '[data-sb="book"]', "책 메뉴"); await pg.wait_for_timeout(400)
            await tap(pg, '#stTabs .stCat[data-b="g34"]', "G3-4"); await pg.wait_for_timeout(700)
            st = await pg.evaluate("()=>({book:StudyUI.book, set:StudyUI.set})")
            if st["book"] != "g34": raise RuntimeError("G3-4 를 못 고름 %s" % st)

            # ① ★1 배우기
            lb1 = await stage_pop(pg)
            print("① Stage 1-1 창:", lb1)
            if "★1" not in lb1: raise RuntimeError("처음 Stage 1-1 이 ★1 배우기가 아님: " + lb1)
            await tap(pg, "#stPop.on .stGo", "★1 배우기"); await pg.wait_for_timeout(600)
            t1 = await pg.evaluate("()=>({tier:StudyUI.tier, n:StudyUI.qs.length})")
            r = await answer(pg); await pg.wait_for_timeout(900)
            a = await pg.evaluate(TOWN)
            print("   진짜 터치로 끝:", r, t1, "→ My Town 칸", a)
            if r != "done": raise RuntimeError("★1 판 끝 화면까지 못 감 (%s)" % r)
            if a["n"] != 1: raise RuntimeError("★1 한 판인데 칸이 1 이 아님 %s" % a)

            # ② 같은 Stage → 🔁 연습하기 (별 없음)
            await tap(pg, "#stBack", "스테이지로"); await pg.wait_for_timeout(700)
            lb2 = await stage_pop(pg)
            print("② 같은 Stage 1-1 창:", lb2)
            if "연습" not in lb2: raise RuntimeError("★1 뒤 같은 Stage 가 연습하기가 아님: " + lb2)
            await tap(pg, "#stPop.on .stGo", "연습하기"); await pg.wait_for_timeout(600)
            t2 = await pg.evaluate("()=>({tier:StudyUI.tier, n:StudyUI.qs.length})")
            r = await answer(pg); await pg.wait_for_timeout(900)
            b = await pg.evaluate(TOWN)
            print("   진짜 터치로 끝:", r, t2, "→ My Town 칸", b)
            if r != "done": raise RuntimeError("연습 판 끝 화면까지 못 감 (%s)" % r)

            # ③ 첫 화면으로 돌아가 카드 · 잠금 창
            await tap(pg, "#stBack", "스테이지로"); await pg.wait_for_timeout(600)
            await tap(pg, '[data-sb="close"]', "✕ 메뉴로"); await pg.wait_for_timeout(600)
            await tap(pg, "#btnGo", "▶ 시작"); await pg.wait_for_timeout(500)
            c1 = await pg.evaluate(CARD)
            await tap(pg, '#selRule [data-v="town"]', "My Town 카드"); await pg.wait_for_timeout(500)
            mt1 = await pg.evaluate("()=>{ const d=document.getElementById('townMt'); return d ? [d.querySelectorAll('.twPips i.on').length, (d.querySelector('p')||{}).textContent||''] : null; }")
            print("③ 첫 화면 카드:", c1, "· 잠금 창 동그라미·글:", mt1)
            day1 = await pg.evaluate("()=>Study.today()")
            if day0 != day1:
                print("(한국 날짜가 시험 도중 바뀜 %s → %s — 다시 돌려 주세요)" % (day0, day1)); sys.exit(2)

            if b["n"] != a["n"] or b["gate"] != a["gate"]:
                bad.append("★1 끝 → 칸 %d · 같은 Stage 연습(별 없음, 단계 %s) 끝 → 칸 %d (%s) · 끝 화면 「%s」 · 첫 화면 카드 「%s」 — 잠금 창 「같은 Stage 를 다시 하면 1개로 세요」와 다름"
                           % (a["n"], t2["tier"], b["n"], b["k"], b["line"], (c1 or {}).get("tag")))
        finally:
            await br.close()
        print("errs", real_errs(errs)[:4])
        if bad:
            for m in bad: print("BAD", m)
            sys.exit(1)
        print("OK ★1 뒤 같은 Stage 연습(별 없음)을 해도 My Town 칸은 1 그대로 (같은 Stage = 1개)")
asyncio.run(main())
