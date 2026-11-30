"""📅 오늘 한 아이 · 반 대항전 점수 — ✕ 로 나간 Daily 30 판을 「이어 하기」로 끝낼 때 한 판이 한 번만 들어가는지 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭(800×1280, 진짜 터치)으로 Daily 30 한 판을 하다가 위 ✕ 로 나갔다가 「이어 하기」로 끝까지 한다.
  선생님 화면 📅 오늘 한 아이와 반 대항전(Cup) 점수는 /hy/day/<날>/<아이> 의 s(판 수)·so(맞힌 수)를 그대로 쓴다.
  한 판을 했으니 s 합 = 1, so 합 = 끝 화면의 맞힌 수(nOk) 여야 한다.
  ① 새로고침 있음: 4문제 맞힘 → ✕ → 앱 다시 켬 → 첫 화면 「이어서 하기」 → 바로 ✕ (이것 2번) → 다시 켬 → 이어서 끝까지
  ② 새로고침 없음: 5문제 맞힘 → ✕ → 길 화면 「▶ 이어 하기」 → 끝까지
  (FB 는 이 기기 흉내(local) — 진짜 서버에 안 감. 기록은 이 기기 저장(hyeng_fb_local)의 /hy/day 를 그대로 읽음)

버그가 있으면
  「BAD ① 한 판이 s=… 번 · so … (실제 …)」 — 이어 하기 저장에 「이 판은 이미 보냄」 표시(_dy)가 없어서
     새로고침 뒤에는 ✕ 할 때마다·끝낼 때마다 또 더하고, 그때마다 so 는 「지금까지 맞힌 수 전체」 (공부 없이 점수가 오름)
  「BAD ② … so … (실제 …)」 — 새로고침 없이 이어 하면 _dy===t0 라 끝낼 때 안 보내서 나머지 맞힌 수가 빠짐
  고쳐지면 「OK …」 (exit 0). 콘솔 오류는 「errs [...]」.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json

# 지금 문제에서 「다음에 누를 것」 하나(맞는 답)를 골라 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로
NEXT = r"""()=>{ const U=StudyUI, $=id=>document.getElementById(id);
  document.querySelectorAll('[data-hyt]').forEach(e=>e.removeAttribute('data-hyt'));
  const mk=(el, kind)=>{ if(!el) return {kind:'none', why:kind, i:U.i}; el.setAttribute('data-hyt','1'); return {kind, i:U.i}; };
  const done=$('stDone'); if(done && done.style.display!=='none') return {kind:'done'};
  if(!$('stLesson') || $('stLesson').style.display==='none') return {kind:'off'};
  const ck=$('stCheck');
  if(U._brk) return mk(ck,'brk');
  const q=U.qs[U.i]; if(!q) return {kind:'noq'};
  if(U.locked) return mk(ck,'cont');
  const opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  if(q.t==='intro'){
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=q.ws.find(o=>!q.pick[o.en]); if(w){ const i=q.ws.indexOf(w); return mk(document.querySelector('[data-sr="'+CSS.escape(w.en)+'"][data-sv="'+(i%3===0?'s':'c')+'"]'),'sort'); } return mk(ck,'intro'); }
    if(q.hd==='think'){ const st=q.rd&&q.rd.st; if(st && st.ch && q.pick==null) return mk(document.querySelector('[data-thc="0"]'),'think'); if($('rdThink') && !$('rdThink').value) return {kind:'type', sel:'#rdThink', text:'happy'}; return mk(ck,'intro'); }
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
# 표시한 것의 가운데 (덮여 있으면 hit=false)
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; el.scrollIntoView({block:'nearest'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none'}; }"""
# 📅 더하기를 엿봄 (가로채지 않고 그대로 보냄 — 기록은 이 기기 흉내 FB 에 실제로 쌓임)
SPY = """()=>{ if(window._hySpy) return; window._hySpy=1; window._dayInc=[]; const o=FB.inc;
  FB.inc=(p,a,pl)=>{ if(/^\\/hy\\/day\\//.test(p)) window._dayInc.push({s:a.s|0, so:a.so|0, sw:a.sw|0}); return o(p,a,pl); }; }"""
# 이 기기에 쌓인 /hy/day 전부 (날 넘김에도 안 흔들리게 모든 날 합침) — 반 대항전 점수 = so+rr (Cup.week 와 같은 셈)
DAY = """()=>FB.get('/hy/day').then(D=>{ let s=0, so=0, sw=0, cup=0; Object.values(D||{}).forEach(K=>Object.keys(K||{}).forEach(k=>{ if(k[0]==='_') return; const x=K[k]||{}; s+=x.s|0; so+=x.so|0; sw+=x.sw|0; cup+=(x.so|0)+(x.rr|0); })); return {s, so, sw, cup}; })"""
ST = """()=>{ const U=StudyUI; return {i:U.i, n:(U.qs||[]).length, done:U.done|0, nOk:U.nOk|0, wrong:U.wrong|0, t0:U.t0}; }"""

async def tap(pg, sel, what):
    c = await pg.evaluate(XY, sel)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"])
    return c["hit"]

async def open_app(pg, first=False):
    """앱을 켬(첫 번은 boot · 다음부터 새로고침) → 소식 닫기 → 엿보기"""
    if first: await boot(pg)
    else:
        await pg.reload(); await settle(pg, 900)
        await pg.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    await pg.evaluate("()=>{ try{ StudyUI.FAST=0; }catch(e){} }")   # harness boot 와 같이 「너무 빨리 누름」 막기만 끔
    await pg.evaluate(SPY)

async def harvest(pg, ALL):
    ALL.extend(await pg.evaluate("()=>window._dayInc||[]")); await pg.evaluate("()=>{ window._dayInc=[]; }")

async def answer(pg, until_ok=None, max_taps=900, miss=None):
    """진짜 터치로 맞는 답을 누름 — until_ok 만큼 맞히면 멈춤(그 문제 「계속」까지 누르고) / None 이면 끝 화면까지"""
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return "done"
        if k in ("off", "noq"): return k
        if until_ok is not None and k != "cont" and (await pg.evaluate("()=>StudyUI.nOk|0")) >= until_ok: return "stop"
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none": raise RuntimeError("누를 것을 못 찾음 " + json.dumps(n, ensure_ascii=False))
        if k == "type":
            await tap(pg, n["sel"], "글칸"); await pg.keyboard.type(n["text"]); continue
        hit = await tap(pg, "[data-hyt]", k)
        if not hit and miss is not None: miss.append(k)
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 70)
    return "max"

async def resume_home(pg, what):
    """첫 화면 「이어서 하기」를 진짜로 누름"""
    tx = await pg.evaluate("()=>{ const b=document.getElementById('btnResume'); return b && b.style.display!=='none' ? b.innerText.replace(/\\n/g,' ') : ''; }")
    if not tx: raise RuntimeError("첫 화면에 「이어서 하기」가 없음 (" + what + ")")
    await tap(pg, "#btnResume", "이어서 하기"); await pg.wait_for_timeout(600)
    return tx

async def quit_x(pg):
    await tap(pg, "#stQuit", "✕"); await pg.wait_for_timeout(500)

async def new_kid(br):
    ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
    pg = await ctx.new_page(); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    await open_app(pg, first=True)
    # 저장 넣기 준비: 이 기기 아이 별명 + 마지막에 한 것 = 공부 (첫 화면에 「이어서 하기 📌 Stage 1」이 나오게)
    await pg.evaluate("()=>{ localStorage.setItem('hyeng_dev','qa1234'); localStorage.setItem('hyeng_nick','QA'); localStorage.setItem('hyeng_last_kind','study'); }")
    await open_app(pg)
    return ctx, pg, errs

async def case_reload(br):
    ALL, miss = [], []
    ctx, pg, errs = await new_kid(br)
    tx = await resume_home(pg, "처음"); print("① 첫 화면:", tx)
    r = await answer(pg, until_ok=4, miss=miss); s1 = await pg.evaluate(ST)
    print("   진짜 터치로 맞힘:", r, {k: s1[k] for k in ("i", "done", "nOk", "wrong")}, "→ ✕")
    await quit_x(pg)
    for c in range(2):
        await harvest(pg, ALL); await open_app(pg)
        tx = await resume_home(pg, "다시 켬 %d" % (c + 1)); s = await pg.evaluate(ST)
        print("   앱 다시 켬 → 첫 화면", tx, "→", {k: s[k] for k in ("i", "done", "nOk")}, "· 같은 판", s["t0"] == s1["t0"], "→ 바로 ✕")
        await quit_x(pg)
    await harvest(pg, ALL); await open_app(pg)
    tx = await resume_home(pg, "마지막"); print("   앱 다시 켬 → 첫 화면", tx, "→ 끝까지")
    r = await answer(pg, None, miss=miss); await pg.wait_for_timeout(800)
    fin = await pg.evaluate(ST); await harvest(pg, ALL); day = await pg.evaluate(DAY)
    print("   끝:", r, {k: fin[k] for k in ("done", "nOk", "wrong")})
    print("   📅 더하기:", ["s%d so%d" % (x["s"], x["so"]) for x in ALL])
    print("   📅 이 기기 기록 /hy/day 합:", day, "· 덮여서 빗나간 터치", miss[:4])
    e = real_errs(errs); await ctx.close()
    return r, fin, day, e

async def case_path(br):
    ALL, miss = [], []
    ctx, pg, errs = await new_kid(br)
    tx = await resume_home(pg, "처음"); print("② 첫 화면:", tx)
    r = await answer(pg, until_ok=5, miss=miss); s1 = await pg.evaluate(ST)
    print("   진짜 터치로 맞힘:", r, {k: s1[k] for k in ("i", "done", "nOk", "wrong")}, "→ ✕")
    await quit_x(pg)
    has = await pg.evaluate("()=>!!document.querySelector('#stPath [data-resume]')")
    if not has: raise RuntimeError("길 화면에 「이어 하기」 단추가 없음")
    await tap(pg, "#stPath [data-resume]", "▶ 이어 하기"); await pg.wait_for_timeout(500)
    s = await pg.evaluate(ST); print("   길 화면 「▶ 이어 하기」 →", {k: s[k] for k in ("i", "done", "nOk")}, "· 같은 판", s["t0"] == s1["t0"], "→ 끝까지")
    r = await answer(pg, None, miss=miss); await pg.wait_for_timeout(800)
    fin = await pg.evaluate(ST); await harvest(pg, ALL); day = await pg.evaluate(DAY)
    print("   끝:", r, {k: fin[k] for k in ("done", "nOk", "wrong")})
    print("   📅 더하기:", ["s%d so%d" % (x["s"], x["so"]) for x in ALL])
    print("   📅 이 기기 기록 /hy/day 합:", day, "· 덮여서 빗나간 터치", miss[:4])
    e = real_errs(errs); await ctx.close()
    return r, fin, day, e

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감; bad = []; errs = []
        try:
            r1, f1, d1, e1 = await case_reload(br); errs += e1
            if r1 != "done": bad.append("① 끝 화면까지 못 감 (%s)" % r1)
            elif d1["s"] != 1 or d1["so"] != f1["nOk"]:
                bad.append("① 새로고침 뒤 이어 하기: 한 판이 s=%d 번 · so %d (실제 맞힌 수 %d) · 반 대항전 %d점" % (d1["s"], d1["so"], f1["nOk"], d1["cup"]))
            r2, f2, d2, e2 = await case_path(br); errs += e2
            if r2 != "done": bad.append("② 끝 화면까지 못 감 (%s)" % r2)
            elif d2["s"] != 1 or d2["so"] != f2["nOk"]:
                bad.append("② 길 화면 이어 하기: s=%d · so %d (실제 맞힌 수 %d) — 나머지 맞힌 수가 안 들어감" % (d2["s"], d2["so"], f2["nOk"]))
        finally:
            await br.close()
        print("errs", errs[:4])
        if bad:
            for b in bad: print("BAD", b)
            sys.exit(1)
        print("OK ✕ 로 나갔다 이어 해도 📅 오늘 기록에 한 판(s=1) · 맞힌 수 그대로 (①·②)")
asyncio.run(main())
