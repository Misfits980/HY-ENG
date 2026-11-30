"""✅ ★2 확인(「하루 지나도 기억나는지」)이 자정만 넘으면 몇 분 뒤에도 열리는지 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭(800×1280, 진짜 터치, 기기 시간대 = 한국)에서 일요일 밤 11시 50분(KST 2026-11-29 23:50)에
  Daily 30 → Stage 1-1 「★1 배우기」를 진짜 터치로 끝까지 푼다 (★1 받음 = d1 에 오늘 날짜 번호가 적힘).
  · 바로 그 자리에서는 Stage 창이 「⏳ ★2 확인은 내일」(Study.tierOf = 5 확인 기다림)이어야 한다 (시험 준비 확인).
  · 시계를 11분 앞으로 → 월요일 00:01. Stage 1-1 동그라미를 진짜로 눌러 창을 본다.
    「하루 지나도 기억나는지」 보는 시험이라 11분 뒤에는 아직 「확인 기다림」(tierOf 5)이어야 한다.
  · (고쳐졌을 때만) 시계를 월요일 오후 4시로 → 이번에는 「✅ ★2 확인 시작」(tierOf 4)이 열려야 한다
    (고친 뒤에 확인이 영영 안 열리는 것을 막는 짝 확인).
  (FB 는 이 기기 흉내(local) — 진짜 서버에 안 감. 저장 넣기는 아이 별명·기기 이름만)

버그가 있으면
  「BAD 일 23:50 ★1 → 11분 뒤 월 00:01 에 ★2 확인이 열림 (tierOf 4 · 창 「✅ ★2 확인 시작 …」) → 진짜로 풀어 끝내니 ★2 · 💎 a→b」
  — index.html Study.ckReady = today()>d1 (날짜 번호만 비교) 이라 자정만 넘으면 바로 열린다.
  고쳐지면 「OK …」 (exit 0). 콘솔 오류는 「errs [...]」.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime

UTC = datetime.timezone.utc
SUN_2350 = datetime.datetime(2026, 11, 29, 14, 50, 0, tzinfo=UTC)   # = KST 11/29(일) 23:50
MON_0001 = datetime.datetime(2026, 11, 29, 15, 1, 0, tzinfo=UTC)    # = KST 11/30(월) 00:01  (11분 뒤)
MON_1600 = datetime.datetime(2026, 11, 30, 7, 0, 0, tzinfo=UTC)     # = KST 11/30(월) 16:00  (16시간 10분 뒤 · 짝 확인)
SUN, MON = "2026-11-29", "2026-11-30"

# 지금 문제에서 「다음에 누를 것」 하나(맞는 답)를 골라 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로 (audit_a_midnight_streak 와 같은 방식)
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
# Stage 1-1 의 상태 — 날짜 번호 · lv · d1 · ck · tierOf · 💎 · Stage 창 글
ST = """()=>{ const set=StudyUI.set, x=Study.lessons(set)[0], k=Study.key(set, x.n), s=Study.load();
  const pop=document.getElementById('stPop'), on=pop && pop.classList.contains('on');
  return {now:new Date().toString().slice(0,24), kst:HyBoss.dayOf(Date.now()), today:Study.today(), set, n:x.n, key:k, lv:Study.lv(set, x.n),
    d1:(s.d1||{})[k], ck:(s.ck||{})[k]|0, tier:Study.tierOf(set, x.n), gems:Wallet.gems(),
    pop: on ? pop.innerText.replace(/\\s+/g,' ').trim().slice(0,160) : '', go: on ? ((pop.querySelector('[data-act=go]')||{}).innerText||'').replace(/\\s+/g,' ').trim() : ''}; }"""

async def tap(pg, sel, what):
    c = await pg.evaluate(XY, sel)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"])
    return c["hit"]

async def answer(pg, max_taps=900, miss=None):
    """진짜 터치로 맞는 답을 눌러 끝 화면까지"""
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return "done"
        if k in ("off", "noq"): return k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none": raise RuntimeError("누를 것을 못 찾음 " + json.dumps(n, ensure_ascii=False))
        if k == "type":
            await tap(pg, n["sel"], "글칸"); await pg.keyboard.type(n["text"]); continue
        hit = await tap(pg, "[data-hyt]", k)
        if not hit and miss is not None: miss.append(k)
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 70)
    return "max"

async def open_stage(pg):
    """Stage 1-1 동그라미를 진짜로 눌러 Stage 창을 연다"""
    await tap(pg, "#stPath .stDot[data-i='0']", "Stage 1-1 동그라미"); await pg.wait_for_timeout(600)
    return await pg.evaluate(ST)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"}); errs = []; bad = []; ok_msg = ""   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.clock.install(time=SUN_2350)
            # 저장 넣기 준비: 이 기기 아이 별명(지어낸 것) · 기기 이름 — 나머지는 새 아이
            await ctx.add_init_script("try{ if(!localStorage.getItem('hyeng_dev')){ localStorage.setItem('hyeng_dev','qack2'); localStorage.setItem('hyeng_nick','QA'); } }catch(e){}")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg); await pg.wait_for_timeout(600)
            kst = await pg.evaluate("()=>HyBoss.dayOf(Date.now())")
            if kst != SUN: raise RuntimeError("시험 시계가 일요일이 아님 " + str(kst))

            # ① 일 23:50 — 첫 화면 → Daily 30 → Stage 1-1 「★1 배우기」 진짜 터치로 끝까지
            await tap(pg, "#btnGo", "시작"); await pg.wait_for_timeout(700)
            await tap(pg, "#selRule [data-v=daily]", "Daily 30"); await pg.wait_for_timeout(1300)
            a0 = await open_stage(pg)
            print("① 일 23:50 Stage 창:", a0["now"], "· tierOf", a0["tier"], "·", repr(a0["go"]))
            if a0["tier"] != 1 or a0["lv"] != 0: raise RuntimeError("새 아이 Stage 1-1 이 「★1 배우기」가 아님 " + json.dumps(a0, ensure_ascii=False))
            await tap(pg, "#stPop [data-act=go]", "★1 배우기"); await pg.wait_for_timeout(900)
            miss = []
            r = await answer(pg, miss=miss); await pg.wait_for_timeout(900)
            if r != "done": raise RuntimeError("★1 판 끝 화면까지 못 감 (%s)" % r)
            a1 = await pg.evaluate(ST)
            print("   ★1 끝:", a1["now"], "· lv", a1["lv"], "· d1", a1["d1"], "(오늘", a1["today"], ") · tierOf", a1["tier"], "· 💎", a1["gems"], "· 덮인 터치", miss[:4])
            if a1["lv"] != 1 or a1["d1"] is None: raise RuntimeError("★1 을 못 받음 " + json.dumps(a1, ensure_ascii=False))
            if a1["tier"] != 5: raise RuntimeError("★1 받은 바로 그때 ★2 확인이 기다림(5)이 아님 — 시험 준비 문제 " + json.dumps(a1, ensure_ascii=False))
            await tap(pg, "#stBack", "스테이지로 돌아가기"); await pg.wait_for_timeout(800)

            # ② 11분 뒤 — 월 00:01 · Stage 1-1 창
            await pg.clock.set_system_time(MON_0001); await pg.wait_for_timeout(500)
            b = await open_stage(pg)
            print("② 월 00:01 (11분 뒤) Stage 창:", b["now"], "· kst", b["kst"], "· 오늘", b["today"], "· tierOf", b["tier"])
            print("   창 글:", b["pop"])
            if b["kst"] != MON: raise RuntimeError("자정을 안 넘김 " + json.dumps(b, ensure_ascii=False))
            opened = b["tier"] == 4 or "★2 확인 시작" in b["go"]
            if opened:
                # 정말로 끝까지 할 수 있는지 — 진짜 터치로 ★2 확인 판을 풀어 💎·★2 를 받는지
                g0 = b["gems"]
                await tap(pg, "#stPop [data-act=go]", "★2 확인 시작"); await pg.wait_for_timeout(900)
                r = await answer(pg, miss=miss); await pg.wait_for_timeout(900)
                c = await pg.evaluate(ST)
                log = await pg.evaluate("()=>{ try{ return (JSON.parse(localStorage.getItem(Kid.k('hyeng_wallet_v1')))||{}).log.slice(-3).map(x=>x[2]+':'+x[1]); }catch(e){ return []; } }")
                print("   ★2 확인 판:", r, "· 끝", c["now"], "· ck", c["ck"], "· tierOf", c["tier"], "· 💎", g0, "→", c["gems"], "· 지갑 기록", log)
                bad.append("일 23:50 ★1 → 11분 뒤 월 00:01 에 ★2 확인이 열림 (tierOf %s · 창 「%s」)" % (b["tier"], b["go"])
                           + (" → 진짜로 풀어 끝내니 ★2(ck=%d) · 💎 %d→%d" % (c["ck"], g0, c["gems"]) if r == "done" else " (판은 %s)" % r))
            else:
                # 고쳐진 경우 — 다음 날 오후에는 열려야 (영영 안 열리면 안 됨)
                await tap(pg, "#stPop [data-popx]", "창 닫기"); await pg.wait_for_timeout(400)
                await pg.clock.set_system_time(MON_1600); await pg.wait_for_timeout(500)
                d = await open_stage(pg)
                print("③ 월 16:00 (16시간 10분 뒤) Stage 창:", d["now"], "· tierOf", d["tier"], "·", repr(d["go"]))
                if d["tier"] != 4 or "★2 확인 시작" not in d["go"]:
                    bad.append("고친 뒤 다음 날 오후 4시(16시간 뒤)에도 ★2 확인이 안 열림 (tierOf %s · 「%s」)" % (d["tier"], d["go"]))
                else:
                    ok_msg = "일 23:50 ★1 → 월 00:01 은 아직 「확인 기다림」(tierOf %s) · 월 16:00 에 「✅ ★2 확인 시작」" % b["tier"]
            await ctx.close()
        finally:
            await br.close()
        print("errs", real_errs(errs)[:4])
        if bad:
            print("BAD " + " · ".join(bad))
            sys.exit(1)
        print("OK " + ok_msg)
asyncio.run(main())
