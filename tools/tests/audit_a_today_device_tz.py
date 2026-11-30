"""🌏 기기 시간대가 한국이 아닌 기기에서 한국 아침에 끝낸 Daily 30 — 공부의 「오늘」이 한국 날짜인지 (audit 1차 · v742)

무엇을 보나
  기기 시간대가 UTC 인 갤럭시 탭(800×1280, 진짜 터치) — 외국에서 산 기기 · 시간대 자동 설정이 꺼진 기기.
  한국 시각 목요일 아침 8시 30분(KST 2026-11-19 08:30 = UTC 11-18 23:30)에 첫 화면 「이어서 하기」를 터치해
  Daily 30 Stage 하나를 처음부터 끝까지 진짜 터치로 푼다.
  이 아이는 어제(수요일) 저녁에 이 기기로 공부했다(저장 넣기 — 저녁이라 UTC 날짜도 한국 날짜도 수요일):
    · 🔥 어제까지 5일 연속 (days.last = 수요일)
    · 🏡 어제 저녁에 서로 다른 Stage 2개 (tw = 수요일 · 2개)
  한국 날짜로는 오늘(목요일) 처음 하는 공부이므로, 고쳐진 앱이라면
    · Study.today() = 한국 날짜 번호(WStat.today · HyBoss.dayOf · 📅 HyDay 와 같은 날)
    · days.last = 목요일, 🔥 연속 5 → 6 (끝 화면 「🔥 6일째 공부 중!」)
    · 🏡 My Town 셈 = 오늘 1개 (「My Town 까지 Stage 2개 더」) — 어제 저녁 2개는 안 섞임
    · 📅 오늘 한 아이 기록 /hy/day/2026-11-19 (FB 는 이 기기 흉내 local — 진짜 서버에 안 감)

버그가 있으면
  「BAD UTC 기기 · 한국 11/19(목) 08:30 에 Stage 끝: Study.today()=2026-11-18 ≠ 한국 2026-11-19 · 🔥 연속 5 → 5 …
    · 🏡 My Town 셈 3 (오늘 1판인데 어제 저녁 2판이 섞여 열림) · 📅 기록은 2026-11-19 칸」
  — Study.today()(index.html Study 모듈)가 (Date.now() − getTimezoneOffset)/하루 = 기기 시간대 날짜라서,
    한국 아침 9시 전 공부가 「어제」 칸에 들어간다(🔥·🏡·하루 판 수·복습 날). 📅 HyDay·미션·서버는 한국 날짜라 서로 갈린다.
  고쳐지면 「OK …」 (exit 0). 콘솔 오류는 「errs [...]」.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, datetime

START_UTC = datetime.datetime(2026, 11, 18, 23, 30, 0, tzinfo=datetime.timezone.utc)   # = KST 11/19(목) 08:30
KST_DAY, PREV_DAY = "2026-11-19", "2026-11-18"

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
# 📅 더하기를 엿봄 (가로채지 않고 그대로 보냄 — 이 기기 흉내 FB 에 실제로 쌓임)
SPY = """()=>{ if(window._hySpy) return; window._hySpy=1; window._dayInc=[]; const o=FB.inc;
  FB.inc=(p,a,pl)=>{ if(/^\\/hy\\/day\\//.test(p)) window._dayInc.push(p); return o(p,a,pl); }; }"""
# 날짜 셈 넷: 공부(Study) · 단어 기록(WStat, 한국) · 보스/하루 기록(HyBoss.dayOf, 한국) · 미션(DM.day)
NOW = """()=>({study:Study.today(), kst:WStat.today(), hb:HyBoss.dayOf(Date.now()), dm:(()=>{ try{ return DM.day(); }catch(e){ return null; } })(),
  tz:new Date().getTimezoneOffset(), now:new Date().toString().slice(0,24)})"""
ymd = lambda n: (datetime.date(1970, 1, 1) + datetime.timedelta(days=int(n))).isoformat() if n is not None else None

async def tap(pg, sel, what):
    c = await pg.evaluate(XY, sel)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"])
    return c["hit"]

async def answer(pg, max_taps=900, miss=None):
    """진짜 터치로 맞는 답을 누름 — 끝 화면까지"""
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

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감; errs = []; bad = []
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True, timezone_id="UTC", locale="ko-KR")
            await ctx.clock.install(time=START_UTC)
            # 저장 넣기 준비: 이 기기 아이 별명 + 마지막에 한 것 = 공부 (첫 화면 「이어서 하기」) · 🏡 문 셈을 시험에서도 켬(끝 화면 My Town 줄)
            await ctx.add_init_script("window.HY_TOWN_GATE=true; try{ if(!localStorage.getItem('hyeng_dev')){ localStorage.setItem('hyeng_dev','qa1234'); localStorage.setItem('hyeng_nick','QA'); localStorage.setItem('hyeng_last_kind','study'); } }catch(e){}")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg); await pg.wait_for_timeout(600)
            await pg.evaluate(SPY)
            t0 = await pg.evaluate(NOW); print("켬 (기기 UTC):", t0, "· Study =", ymd(t0["study"]), "· 한국 =", ymd(t0["kst"]))
            if t0["hb"] != KST_DAY or ymd(t0["kst"]) != KST_DAY: raise RuntimeError("시험 시계가 한국 11/19 가 아님 " + json.dumps(t0, ensure_ascii=False))
            if t0["tz"] != 0: raise RuntimeError("기기 시간대가 UTC 가 아님 " + json.dumps(t0, ensure_ascii=False))
            K = t0["kst"]
            # 저장 넣기: 어제(수요일, 한국 날짜) 저녁까지 5일 연속 · 어제 저녁 서로 다른 Stage 2개
            await pg.evaluate("(K)=>{ const s=Study.load(); s.days={last:K-1, n:5, hs:5, hb:5, tot:20}; s.tw={d:K-1, k:{'yA-0':1, 'yB-0':1}}; Study.save(); }", K)
            pre = await pg.evaluate("(K)=>({streakKST:Study.streak(K), streakNow:Study.streak(), town:TownGate.n()})", K)
            print("   어제(수) 저녁까지 🔥 5일 · 🏡 2판 →", pre)

            # 첫 화면 「이어서 하기」 진짜 터치 → Daily 30 시작 (한국 목 08:30)
            tx = await pg.evaluate("()=>{ const b=document.getElementById('btnResume'); return b && b.style.display!=='none' ? b.innerText.replace(/\\n/g,' ') : ''; }")
            if not tx: raise RuntimeError("첫 화면에 「이어서 하기」가 없음")
            await tap(pg, "#btnResume", "이어서 하기"); await pg.wait_for_timeout(700)
            st = await pg.evaluate("()=>({n:(StudyUI.qs||[]).length, set:StudyUI.set, kst:HyBoss.dayOf(StudyUI.t0||Date.now())})")
            print("첫 화면", repr(tx), "→ 시작", st)
            miss = []
            r = await answer(pg, miss=miss); await pg.wait_for_timeout(1000)
            if r != "done": raise RuntimeError("끝 화면까지 못 감 (%s)" % r)

            R = await pg.evaluate("""()=>{ const s=Study.load(); return {today:Study.today(), kst:WStat.today(), days:s.days, streak:Study.streak(), tw:s.tw, town:TownGate.n(), dl:Object.keys(s.dl||{}),
                 inc:window._dayInc||[], done:(document.getElementById('stDoneIn')||{}).innerText||'', who:(HyDay.who()||{}).id, hd:HyDay.key()}; }""")
            D = await pg.evaluate("()=>FB.get('/hy/day').then(D=>{ const o={}; Object.keys(D||{}).forEach(d=>{ o[d]=Object.keys(D[d]||{}).filter(k=>k[0]!=='_'); }); return o; })")
            lines = [l for l in R["done"].split("\n") if "🔥" in l or "🏡" in l]
            print("끝 (한국 목 아침):", await pg.evaluate(NOW), "· 덮여서 빗나간 터치", miss[:4])
            print("   Study.today()", ymd(R["today"]), "· 한국 날짜", ymd(R["kst"]), "· 📅 HyDay.key", R["hd"])
            print("   days", R["days"], "· last =", ymd((R["days"] or {}).get("last")), "· streak()", R["streak"])
            print("   🏡 tw", {"d": ymd((R["tw"] or {}).get("d")), "k": list(((R["tw"] or {}).get("k") or {}).keys())}, "· TownGate.n()", R["town"], "· 하루 판 수 날", [ymd(k) for k in R["dl"]])
            print("   끝 화면 🔥/🏡 줄:", lines or "(없음)")
            print("   📅 보낸 경로", R["inc"], "· 이 기기 /hy/day", D)

            if R["today"] != R["kst"]:
                bad.append("Study.today()=%s ≠ 한국 %s (📅 HyDay %s)" % (ymd(R["today"]), ymd(R["kst"]), R["hd"]))
            if (R["days"] or {}).get("last") != K or R["streak"] < 6:
                bad.append("🔥 연속 5 → %d (days.last %s)" % (R["streak"], ymd((R["days"] or {}).get("last"))))
            if R["town"] != 1 or ((R["tw"] or {}).get("d")) != K:
                bad.append("🏡 My Town 셈 %d (오늘 1판인데 어제 저녁 판이 섞임 · tw.d %s)" % (R["town"], ymd((R["tw"] or {}).get("d"))))
            if [k for k in R["dl"] if int(k) != K]:
                bad.append("하루 판 수 %s 칸" % ",".join(ymd(k) for k in R["dl"]))
            if bad:
                hd = "·".join(d for d in D if R["who"] in D[d]) or "없음"
                bad.append("📅 기록은 %s 칸" % hd)
            await ctx.close()
        finally:
            await br.close()
        print("errs", real_errs(errs)[:4])
        if bad:
            print("BAD UTC 기기 · 한국 11/19(목) 08:30 에 Stage 끝: " + " · ".join(bad))
            sys.exit(1)
        print("OK UTC 기기에서도 공부의 오늘 = 한국 날짜 — 🔥 5→6 · 🏡 오늘 1판 · 📅 같은 11/19")
asyncio.run(main())
