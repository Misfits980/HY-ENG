"""🔥 자정을 넘겨 끝낸 Daily 30 — 연속 날 · 📅 오늘 한 아이 기록이 「시작한 날」로 들어가는지 (audit 1차 · v742)

무엇을 보나
  갤럭시 탭(800×1280, 진짜 터치, 기기 시간대 = 한국)에서 화요일 밤 11시 58분(KST 2026-12-01 23:58)에
  첫 화면 「이어서 하기」로 Daily 30 을 시작한다. 이 아이는 어제(월요일)까지 5일 연속 공부했다(저장 넣기).
  절반쯤 진짜 터치로 풀다가 시계를 3분 앞으로 → 자정을 넘겨 수요일 00:01 쯤에 끝까지 푼다.
  아이는 화요일에 시작해 화요일 밤에 공부했으니
    · Study days.last = 화요일, 🔥 연속(streak) 은 5 → 6 으로 이어져야 하고 (끝 화면 「🔥 6일째 공부 중!」)
    · 📅 오늘 한 아이 기록은 /hy/day/2026-12-01 (화요일 칸)에 들어가야 한다.
  (FB 는 이 기기 흉내(local) — 진짜 서버에 안 감. 기록은 이 기기 저장의 /hy/day 를 그대로 읽음)

버그가 있으면
  「BAD 화 23:58 시작 → 수 00:01 끝: days.last 가 수요일 · 🔥 연속 5 → 1 · 📅 기록이 2026-12-02 칸 …」
  — StudyUI.finish 가 Study.dayTick/didToday/townTick 과 HyDay.add(log) 를 「끝낸 시각」의 오늘로 셈.
    화요일(평일)을 건너뛴 것으로 보아 연속이 1 로 돌아가고, 선생님 화요일 「오늘 한 아이」에 안 나온다.
  고쳐지면 「OK …」 (exit 0). 콘솔 오류는 「errs [...]」.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime

START_UTC = datetime.datetime(2026, 12, 1, 14, 58, 0, tzinfo=datetime.timezone.utc)   # = KST 12/1(화) 23:58
START_DAY, NEXT_DAY = "2026-12-01", "2026-12-02"
HALF = 12          # 이만큼 맞히면 자정 넘기기

# 지금 문제에서 「다음에 누를 것」 하나(맞는 답)를 골라 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로 (audit_a_day_resume_count 와 같은 방식)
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
# 📅 더하기를 엿봄 (가로채지 않고 그대로 보냄 — 이 기기 흉내 FB 에 실제로 쌓임)
SPY = """()=>{ if(window._hySpy) return; window._hySpy=1; window._dayInc=[]; const o=FB.inc;
  FB.inc=(p,a,pl)=>{ if(/^\\/hy\\/day\\//.test(p)) window._dayInc.push(p); return o(p,a,pl); }; }"""
# 지금 시각 · 오늘 (한국)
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
            # 저장 넣기 준비: 이 기기 아이 별명 + 마지막에 한 것 = 공부 (첫 화면에 「이어서 하기 📌 Stage 1」)
            await ctx.add_init_script("try{ if(!localStorage.getItem('hyeng_dev')){ localStorage.setItem('hyeng_dev','qa1234'); localStorage.setItem('hyeng_nick','QA'); localStorage.setItem('hyeng_last_kind','study'); } }catch(e){}")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg); await pg.wait_for_timeout(600)
            await pg.evaluate(SPY)
            t0 = await pg.evaluate(NOW); print("켬:", t0)
            if t0["kst"] != START_DAY: raise RuntimeError("시험 시계가 화요일이 아님 " + json.dumps(t0, ensure_ascii=False))
            # 저장 넣기: 어제(월요일)까지 5일 연속
            await pg.evaluate("()=>{ const s=Study.load(), t=Study.today(); s.days={last:t-1, n:5, hs:5, hb:5, tot:20}; Study.save(); }")
            sk0 = await pg.evaluate("()=>Study.streak()"); print("   어제(월)까지 연속 → 지금 🔥", sk0)

            # 첫 화면 「이어서 하기」 진짜 터치 → Daily 30 시작 (화 23:58)
            tx = await pg.evaluate("()=>{ const b=document.getElementById('btnResume'); return b && b.style.display!=='none' ? b.innerText.replace(/\\n/g,' ') : ''; }")
            if not tx: raise RuntimeError("첫 화면에 「이어서 하기」가 없음")
            await tap(pg, "#btnResume", "이어서 하기"); await pg.wait_for_timeout(700)
            st = await pg.evaluate("()=>({t0:StudyUI.t0, n:(StudyUI.qs||[]).length, set:StudyUI.set, kst:HyBoss.dayOf(StudyUI.t0||0), today:Study.today()})")
            print("첫 화면", repr(tx), "→ 시작", st)
            if st["kst"] != START_DAY: raise RuntimeError("판이 화요일에 시작되지 않음 " + json.dumps(st, ensure_ascii=False))
            miss = []
            r = await answer(pg, until_ok=HALF, miss=miss)
            mid = await pg.evaluate("()=>({i:StudyUI.i, nOk:StudyUI.nOk|0})")
            print("   진짜 터치로 반쯤:", r, mid, await pg.evaluate(NOW))
            if r != "stop": raise RuntimeError("반쯤까지 못 감 (%s)" % r)

            # 시계 3분 앞으로 → 자정 넘김 (수 00:01 쯤)
            await pg.clock.fast_forward("03:00")
            t1 = await pg.evaluate(NOW); print("   ⏰ 3분 지남 →", t1)
            if t1["kst"] != NEXT_DAY: raise RuntimeError("자정을 안 넘김 " + json.dumps(t1, ensure_ascii=False))
            r = await answer(pg, None, miss=miss); await pg.wait_for_timeout(1000)
            if r != "done": raise RuntimeError("끝 화면까지 못 감 (%s)" % r)

            R = await pg.evaluate("""()=>{ const s=Study.load(); return {today:Study.today(), days:s.days, streak:Study.streak(), tw:s.tw&&s.tw.d, dl:Object.keys(s.dl||{}),
                 inc:window._dayInc||[], done:(document.getElementById('stDoneIn')||{}).innerText||'', who:(HyDay.who()||{}).id}; }""")
            D = await pg.evaluate("()=>FB.get('/hy/day').then(D=>{ const o={}; Object.keys(D||{}).forEach(d=>{ o[d]=Object.keys(D[d]||{}).filter(k=>k[0]!=='_'); }); return o; })")
            fire = [l for l in R["done"].split("\n") if "🔥" in l]
            print("끝 (수):", await pg.evaluate(NOW), "· 덮여서 빗나간 터치", miss[:4])
            print("   days", R["days"], "· last =", ymd(R["days"].get("last")), "· streak()", R["streak"])
            print("   dayTick 날", [ymd(k) for k in R["dl"]], "· townTick 날", ymd(R["tw"]))
            print("   끝 화면 🔥 줄:", fire or "(없음)")
            print("   📅 보낸 경로", R["inc"], "· 이 기기 /hy/day", D)

            start_n = st["today"]; who = R["who"]
            if R["days"].get("last") != start_n:
                bad.append("days.last 가 %s (시작한 날 %s)" % (ymd(R["days"].get("last")), START_DAY))
            if R["streak"] < sk0 + 1:
                bad.append("🔥 연속 %d → %d" % (sk0, R["streak"]))
            if who not in (D.get(START_DAY) or []) or who in (D.get(NEXT_DAY) or []):
                bad.append("📅 오늘 한 아이 기록이 %s 칸 (화요일 %s 칸엔 %s)" % ("·".join(d for d in D if who in D[d]) or "없음", START_DAY, "있음" if who in (D.get(START_DAY) or []) else "없음"))
            if [k for k in R["dl"] if int(k) != start_n] or (R["tw"] is not None and R["tw"] != start_n):
                bad.append("하루 판 수·🏡 Stage 셈도 %s 로" % ymd(R["dl"][-1] if R["dl"] else R["tw"]))
            await ctx.close()
        finally:
            await br.close()
        print("errs", real_errs(errs)[:4])
        if bad:
            print("BAD 화 23:58 시작 → 수 00:01 끝: " + " · ".join(bad))
            sys.exit(1)
        print("OK 자정 넘겨 끝내도 시작한 화요일로 셈 — 🔥 연속 이어짐 · 📅 화요일 칸에 기록")
asyncio.run(main())
