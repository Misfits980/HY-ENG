"""🔁 한 판 안에서 자정을 넘기면 새 단어 복습 칸이 두 번 오르나 · 「며칠 뒤 기억」에 거짓 맞힘이 들어가나 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭(800×1280, 진짜 터치, 기기 시간대 = 한국)에서 화요일 밤 11시 58분(KST 2026-12-01 23:58)에
  첫 화면 「이어서 하기」로 Daily 30 G1-2 Stage 1 ★1(처음 배우는 새 단어 판)을 시작한다. 복습 칸(srs)은 비어 있다.
  절반쯤 진짜 터치로 맞히다가 시계를 3분 앞으로 → 자정을 넘겨 수요일 00:01 쯤에 같은 단어 문제를 또 맞히며 끝까지 푼다.
  모두 3분 전에 처음 배운 단어이니
    · 복습 칸은 모두 1 (첫 복습 = 다음 날)이어야 하고 — 「하루에 한 칸만」(v622)
    · 며칠 뒤 기억 기록(Study rt · 시트 rvo/rvn = StudyUI.rvN)은 비어 있어야 한다 — 「복습 날에 처음 푼 결과만」(v650)
  (시계 · 저장 넣기 · 맞는 답 찾기만 evaluate · 누르기는 모두 touchscreen.tap. Study.mark 는 엿보기만 하고 그대로 부름)

버그가 있으면
  「BAD 화 23:58 첫 맞힘 → 수 00:01 또 맞힘: 새 단어 head·mouth… 칸 1 → 2 (첫 복습이 금요일로 — 배운 다음 날 복습 건너뜀)
       · rt {"20789": {"1": [4, 4]}} = 3분 전에 배운 단어 4개가 「1~2일 뒤 기억」 맞힘 …」 를 찍고 exit 1.
  — index.html Study.mark 의 막기(r[1]>t)가 「오늘」만 봐서, 자정이 지나면 r[1](=다음 날)<=t 가 되어 한 번 더 오르고,
    Study.ret 도 r[1]<=t 이면 「며칠 뒤 첫 번」으로 적는다.
  고쳐지면 「OK …」 (exit 0). 콘솔 오류는 「errs [...]」.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime

START_UTC = datetime.datetime(2026, 12, 1, 14, 58, 0, tzinfo=datetime.timezone.utc)   # = KST 12/1(화) 23:58
START_DAY, NEXT_DAY = "2026-12-01", "2026-12-02"
HALF = 12          # 이만큼 맞히면 자정 넘기기

# 지금 문제에서 「다음에 누를 것」 하나(맞는 답)를 골라 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로 (audit_a_midnight_streak 와 같은 방식)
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
# Study.mark 를 엿봄 (그대로 부름 — 누가 언제(어느 날) 몇 번 맞혔는지만 적음)
SPY = """()=>{ if(window._hySpy) return; window._hySpy=1; window._mk=[]; const o=Study.mark;
  Study.mark=(en, ok)=>{ window._mk.push([en, !!ok, Study.today(), new Date(Date.now()+9*3600e3).toISOString().slice(0,10)]); return o(en, ok); }; }"""   # (v754) 자정 전·뒤는 한국 달력 날짜로 가름 (고친 앱은 공부 날이 새벽 6시에 바뀌어 Study.today() 가 그대로일 수 있음 · 판정은 그대로)
NOW = """()=>({today:Study.today(), kst:HyBoss.dayOf(Date.now()), now:new Date().toString().slice(0,24)})"""
ymd = lambda n: (datetime.date(1970, 1, 1) + datetime.timedelta(days=int(n))).isoformat() if n is not None else None

async def tap(pg, sel, what):
    c = await pg.evaluate(XY, sel)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"])
    return c["hit"]

async def answer(pg, until_ok=None, max_taps=900, miss=None):
    """진짜 터치로 맞는 답을 누름 — until_ok 만큼 맞히면 멈춤 / None 이면 끝 화면까지"""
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

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"}); errs = []; bad = []   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.clock.install(time=START_UTC)
            # 저장 넣기 준비: 이 기기 아이 별명(지어낸 것) + 마지막에 한 것 = 공부 (첫 화면에 「이어서 하기 📌 Stage 1」)
            await ctx.add_init_script("try{ if(!localStorage.getItem('hyeng_dev')){ localStorage.setItem('hyeng_dev','qa1234'); localStorage.setItem('hyeng_nick','QA'); localStorage.setItem('hyeng_last_kind','study'); } }catch(e){}")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg); await pg.wait_for_timeout(600)
            await pg.evaluate(SPY)
            t0 = await pg.evaluate(NOW); print("켬:", t0)
            if t0["kst"] != START_DAY: raise RuntimeError("시험 시계가 화요일이 아님 " + json.dumps(t0, ensure_ascii=False))
            s0 = await pg.evaluate("()=>{ const s=Study.load(); return {srs:Object.keys(s.srs||{}).length, rt:Object.keys(s.rt||{}).length}; }")
            print("   시작 전 복습 칸 단어 수", s0["srs"], "· rt 날 수", s0["rt"])
            if s0["srs"] or s0["rt"]: raise RuntimeError("시작 전 저장이 비어 있지 않음 " + json.dumps(s0))

            # 첫 화면 「이어서 하기」 진짜 터치 → Daily 30 시작 (화 23:58)
            tx = await pg.evaluate("()=>{ const b=document.getElementById('btnResume'); return b && b.style.display!=='none' ? b.innerText.replace(/\\n/g,' ') : ''; }")
            if not tx: raise RuntimeError("첫 화면에 「이어서 하기」가 없음")
            await tap(pg, "#btnResume", "이어서 하기"); await pg.wait_for_timeout(700)
            st = await pg.evaluate("()=>({n:(StudyUI.qs||[]).length, set:StudyUI.set, les:StudyUI.les&&StudyUI.les.n, tier:StudyUI.tier, kst:HyBoss.dayOf(StudyUI.t0||0), today:Study.today()})")
            print("첫 화면", repr(tx), "→ 시작", st)
            if st["kst"] != START_DAY: raise RuntimeError("판이 화요일에 시작되지 않음 " + json.dumps(st, ensure_ascii=False))
            D0 = st["today"]
            miss = []
            r = await answer(pg, until_ok=HALF, miss=miss)
            mid = await pg.evaluate("()=>({i:StudyUI.i, nOk:StudyUI.nOk|0, srs:Study.load().srs||{}})")
            print("   진짜 터치로 반쯤:", r, {"i": mid["i"], "nOk": mid["nOk"]}, await pg.evaluate(NOW))
            print("   자정 전 복습 칸:", json.dumps(mid["srs"], ensure_ascii=False))
            if r != "stop": raise RuntimeError("반쯤까지 못 감 (%s)" % r)

            # 시계 3분 앞으로 → 자정 넘김 (수 00:01 쯤)
            await pg.clock.fast_forward("03:00")
            t1 = await pg.evaluate(NOW); print("   ⏰ 3분 지남 →", t1)
            if t1["kst"] != NEXT_DAY: raise RuntimeError("자정을 안 넘김 " + json.dumps(t1, ensure_ascii=False))
            r = await answer(pg, None, miss=miss); await pg.wait_for_timeout(1000)
            if r != "done": raise RuntimeError("끝 화면까지 못 감 (%s)" % r)

            R = await pg.evaluate("""()=>{ const s=Study.load(); return {today:Study.today(), srs:s.srs||{}, rt:s.rt||{}, rw:s.rw||{}, mk:window._mk||[],
                 rvN:StudyUI.rvN|0, rvOk:StudyUI.rvOk|0, done:(document.getElementById('stDoneIn')||{}).innerText||''}; }""")
            due = [l for l in R["done"].split("\n") if "복습" in l]
            print("끝 (수):", await pg.evaluate(NOW), "· 덮여서 빗나간 터치", miss[:4])
            print("   복습 칸 (단어: [칸, 다음 복습 날])", {en: [v[0], ymd(v[1])] for en, v in R["srs"].items()})
            print("   며칠 뒤 기억 rt", json.dumps(R["rt"]), "· rw", R["rw"], "· 시트로 갈 rvo/rvn =", R["rvOk"], "/", R["rvN"])
            print("   끝 화면 복습 줄:", due or "(없음)")

            # 자정 전·뒤 모두 맞힌 단어 (이 시험이 자정 넘김을 정말 지났는지)
            pre = {m[0] for m in R["mk"] if m[1] and (m[3] if len(m) > 3 else None) == START_DAY}
            post = {m[0] for m in R["mk"] if m[1] and (m[3] if len(m) > 3 else None) == NEXT_DAY}
            both = sorted(pre & post)
            print("   자정 전에도 뒤에도 맞힌 새 단어", both)
            if not both: raise RuntimeError("자정 전·뒤로 같은 단어를 맞힌 것이 없어 판정 못 함")
            up = {en: v for en, v in R["srs"].items() if v[0] >= 2}
            if up:
                bad.append("새 단어 %s 칸 1 → 2 (첫 복습이 %s 로 — 배운 다음 날 %s 복습 건너뜀)" % (
                    "·".join(sorted(up)), "·".join(sorted({ymd(v[1]) for v in up.values()})), ymd(D0 + 1)))
            if R["rt"] or R["rvN"]:
                bad.append("rt %s = 3분 전에 배운 단어 %d개가 「1~2일 뒤 기억」 맞힘 (시트 rvo/rvn %d/%d)" % (json.dumps(R["rt"]), R["rvN"], R["rvOk"], R["rvN"]))
            await ctx.close()
        finally:
            await br.close()
        print("errs", real_errs(errs)[:4])
        if bad:
            print("BAD 화 23:58 첫 맞힘 → 수 00:01 또 맞힘: " + " · ".join(bad))
            sys.exit(1)
        print("OK 자정을 넘겨도 새 단어 칸은 1 그대로 · 며칠 뒤 기억 기록 없음")
asyncio.run(main())
