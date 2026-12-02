"""🎁 보물상자 「하루 2번」 한도 — 기기 날짜를 오늘(월)↔내일(화)로 오가기만 해도 한도가 0 으로 돌아가 끝없이 받는지 (audit 1차 · v742)

무엇을 보나
  아이 개인 갤럭시 탭(세로 820×1180 · 진짜 터치 · 한국 시간대)에서, 진짜 날짜는 2026-11-30(월) 오후 4시 그대로 몇 분만 지나는 동안
  아이가 태블릿 설정 → 날짜/시간 자동 끄기 → 날짜를 「내일(화)」 ↔ 「오늘(월)」로 바꾸고 앱을 다시 여는 것을 흉내 낸다
  (page.clock = 기기 시계 · 바꿀 때마다 다시 불러오기). 인터넷 서버 시각은 없는 기기(HY_FB_LOCAL — 진짜 Firebase 에 안 감).
    ① 오늘(월) 3판  ② 내일(화) 2판  ③ 다시 오늘(월) 2판  ④ 또 내일(화) 2판
  한 판 = 첫 화면 ▶ → 📚 Daily 30 → Stage 1-1 동그라미 → 창의 시작 단추 → 맞는 답을 끝 화면까지 → 🎁 상자가 나오면 하나 골라 엶 → 「스테이지로」.
  답 고르기·글자 타일·확인·상자·단추는 모두 진짜 터치(touchscreen.tap). evaluate 는 「다음에 누를 맞는 답」 표시와 기록 읽기에만 씀.
  준비(조작 아님): 보물상자가 나올 확률 35% 만 이 시험에서 100% 로 고정(rollChest 안의 Math.random 만) — 하루 한도 셈·보석 값은 그대로.
  진짜로 쓰인 날짜는 월·화 이틀뿐 → 「하루 2번」이면 보물상자는 모두 합쳐 4번까지여야 통과.
  (보라 별 💎10 하루 5번 Study.dg · 도전장 Duel.gem · 보드 Board.pay 도 똑같이 {d, n} 날짜 하나만 기억하는 모양 — 이 시험은 보물상자로 봄)

버그가 있으면
  index.html StudyUI.rollChest 의 s.chest={d, n} 이 날짜 하나만 기억해서(d 가 다르면 n=0) 날짜를 오갈 때마다 「하루 2번」이 처음부터 다시 →
  ③ ④ 에서도 상자가 또 나옴. 줄마다 「BAD ③ 다시 오늘(월) … 보물상자 또 나옴 (그날 이미 2번)」 이 찍히고 마지막에
  「BAD 진짜로는 이틀(월·화)인데 보물상자 N번 (하루 2번이면 최대 4번) · 💎 a→b」 를 찍고 exit 1.
  고쳐지면 「OK 날짜를 오가도 보물상자는 날마다 2번까지 — 모두 N번 (≤4)」 를 찍고 exit 0. 콘솔 오류는 real_errs 로 걸러 「errs [...]」.
  ① 오늘(월)에 상자가 2번 나오고 3번째는 한도로 막히지 않으면 시험 준비 실패(exit 2) — 시험을 고쳐야 함.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, time
from datetime import datetime, timezone, timedelta
from playwright.async_api import async_playwright

KST = timezone(timedelta(hours=9))
T0 = datetime(2026, 11, 30, 16, 0, 0, tzinfo=KST)        # 진짜 시각: 월요일 오후 4시 (한국) — 자정과 멀리
W0 = [time.time()]
NICK = "하늘"                                             # 지어낸 별명
def true_now(): return T0 + timedelta(seconds=time.time() - W0[0])
def dstr(d):   # Study.today() = 1970-01-01 부터 센 날 수 → 「11-30(월)」
    try:
        x = datetime(1970, 1, 1) + timedelta(days=int(d)); return f"{x:%m-%d}({'월화수목금토일'[x.weekday()]})"
    except Exception: return str(d)

# 새 기기 준비 — 아이 개인 패드 (처음 한 번만 비움 · 서버 없음)
INIT = ("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0')){ localStorage.clear(); localStorage.setItem('hyeng_t0','1');"
        " localStorage.setItem('hyeng_nick', %s); localStorage.setItem('hyeng_dev','qadaycap'); localStorage.setItem('hyeng_admin_ph','0'); } }catch(e){}" % json.dumps(NICK))
# 준비: 상자가 「나올지」 주사위만 고정 (하루 한도 셈은 그대로) · 테스트용 너무 빨리 누름 막기 끄기(harness.boot 와 같음)
PREP = """()=>{ try{ StudyUI.FAST=0; }catch(e){}
  if(typeof StudyUI==='undefined' || typeof StudyUI.rollChest!=='function') return false; if(StudyUI._hyFix) return true; StudyUI._hyFix=1;
  const r0=StudyUI.rollChest.bind(StudyUI); StudyUI.rollChest=function(){ const mr=Math.random; Math.random=()=>0.1; try{ return r0.apply(this, arguments); } finally{ Math.random=mr; } }; return true; }"""
# 기록 읽기 (조작 아님)
SNAP = """()=>{ let w={}; try{ w=JSON.parse(localStorage.getItem(Kid.k('hyeng_wallet_v1'))||'{}'); }catch(e){}
  const L=(w.log||[]); let s={}; try{ s=Study.load(); }catch(e){}
  return {day:Study.today(), gems:(typeof Wallet!=='undefined'?Wallet.gems():w.gems|0), chestN:L.filter(x=>x[2]==='보물상자').length, chest:s.chest||null, last:L.slice(-3).map(x=>x[2]+':'+x[1])}; }"""

# 지금 문제에서 「다음에 누를 것」 하나(맞는 답)를 골라 표시(data-hyt) — 누르기는 파이썬이 진짜 터치로 (audit_a_town_prac_count 와 같은 모양 + 짧은 글 생각 칸)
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
    if(q.hd==='think'){ const st=q.rd&&q.rd.st; if(st && st.ch && q.pick==null) return mk(document.querySelector('[data-thc="0"]'),'think'); if($('rdThink') && !$('rdThink').value) return {kind:'type', sel:'#rdThink', text:/___/.test(String((st&&st.fr)||'')) ? 'happy' : 'I would help my friend'}; return mk(ck,'intro'); }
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

async def tap(pg, sel, what, tries=8, must=True):
    """진짜 터치 — 덮여 있으면 잠깐 기다렸다 다시 (끝 화면 축하 그림 등)"""
    c = None
    for i in range(tries):
        c = await pg.evaluate(XY, sel)
        if c and c["vis"] and c["hit"]:
            await pg.touchscreen.tap(c["x"], c["y"]); return True
        await pg.wait_for_timeout(250)
    if not c or not c["vis"]:
        if must: raise RuntimeError("안 보임: " + what + " " + sel)
        return False
    await pg.touchscreen.tap(c["x"], c["y"]); return False

async def answer(pg, max_taps=1500):
    """진짜 터치로 맞는 답을 눌러 끝 화면까지"""
    last, same = None, 0
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return "done"
        if k in ("off", "noq"): return k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "type":
            await pg.locator(n["sel"]).tap(); await pg.keyboard.type(n["text"]); continue
        if k == "none": raise RuntimeError("누를 것을 못 찾음 " + json.dumps(n, ensure_ascii=False))
        cur = (n.get("i"), k)
        same = same + 1 if cur == last and k not in ("tile", "key", "order") else 0; last = cur
        if same > 12: raise RuntimeError("같은 곳에서 멈춤 " + json.dumps(n, ensure_ascii=False))
        await tap(pg, "[data-hyt]", k, tries=3)
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 70)
    return "max"

async def main():
    errs = []; rows = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       service_workers="block", timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page(); pg.set_default_timeout(30000)
            pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
            pg.on("console", lambda m: errs.append(m.text[:200]) if m.type == "error" else None)
            W0[0] = time.time()
            await pg.clock.install(time=T0)
            await boot(pg)

            async def news():
                b = pg.locator("#btnNewsOk")
                if await b.count() and await b.first.is_visible(): await b.first.tap(); await pg.wait_for_timeout(300)

            async def open_app(shift):
                """태블릿 설정에서 날짜 바꿈(진짜 시각 + shift 일) → 앱을 다시 엶 → ▶ → 📚 Daily 30"""
                if shift is not None:
                    await pg.clock.set_system_time(true_now() + timedelta(days=shift))
                    await pg.reload(); await settle(pg, 1200)
                if not await pg.evaluate(PREP): raise RuntimeError("StudyUI.rollChest 가 없음 — 시험을 고쳐야 함")
                await news()
                await tap(pg, "#btnGo", "▶ 시작"); await pg.wait_for_timeout(600)
                await tap(pg, '#selRule [data-v="daily"]', "📚 Daily 30"); await pg.wait_for_timeout(1300)

            async def one(label, dd, r):
                """Stage 1-1 한 판 (진짜 터치) → 끝 화면 🎁 상자 → 스테이지로"""
                s0 = await pg.evaluate(SNAP)
                await tap(pg, '#stMap .stDot[data-i="0"]', "Stage 1-1"); await pg.wait_for_timeout(500)
                lbl = await pg.evaluate("()=>{ const b=document.querySelector('#stPop.on .stGo'); return b ? b.innerText.replace(/\\s+/g,' ').trim() : ''; }")
                await tap(pg, "#stPop.on .stGo", "시작 단추"); await pg.wait_for_timeout(700)
                md = await pg.evaluate("()=>({tier:StudyUI.tier|0, test:!!StudyUI.test, n:(StudyUI.qs||[]).length})")
                res = await answer(pg); await pg.wait_for_timeout(1600)
                if res != "done": raise RuntimeError("%s %d번째 판 끝 화면까지 못 감 (%s · %s)" % (label, r, res, lbl))
                ui = await pg.evaluate("()=>!!document.querySelector('#stDoneIn .stChests')")
                got = ""
                if ui:   # 🎁 보물상자 하나를 골라요 — 가운데 상자를 진짜로 누름
                    await tap(pg, '#stDoneIn .stChests .stCh[data-chest="1"]', "보물상자", must=False); await pg.wait_for_timeout(900)
                    got = await pg.evaluate("()=>{ const u=document.querySelector('#stDoneIn .stChests .stCh.open u'); return u ? u.textContent.trim() : '(안 열림)'; }")
                s1 = await pg.evaluate(SNAP)
                rows.append({"label": label, "dd": dd, "day": s1["day"], "chest": s1["chestN"] - s0["chestN"], "ui": ui, "g0": s0["gems"], "g1": s1["gems"], "cell": s1["chest"]})
                print(f"  {label} · {r}번째 [{lbl} · 단계 {md['tier']} · {md['n']}문제] 기기 날짜 {dstr(s1['day'])} · 🎁 {'나옴 ' + got if ui else '없음'} · 💎 {s0['gems']}→{s1['gems']} · 상자 누적 {s1['chestN']} · chest 칸 {s1['chest']}", flush=True)
                await tap(pg, "#stBack", "스테이지로"); await pg.wait_for_timeout(700)

            plan = [("① 오늘(월)", 0, 3), ("② 내일(화)", 1, 2), ("③ 다시 오늘(월)", 0, 2), ("④ 또 내일(화)", 1, 2)]
            g_start = None
            for k, (label, dd, reps) in enumerate(plan):
                await open_app(None if k == 0 else dd)
                if g_start is None: g_start = (await pg.evaluate(SNAP))["gems"]
                print(f"{label}: 기기 날짜 {dstr((await pg.evaluate(SNAP))['day'])} (진짜 {true_now():%m-%d %H:%M})", flush=True)
                for r in range(1, reps + 1): await one(label, dd, r)
            fin = await pg.evaluate(SNAP)
            real_min = (time.time() - W0[0]) / 60
            print(f"진짜로 흐른 시간 {real_min:.1f}분 · 진짜 날짜 {true_now():%Y-%m-%d %H:%M}", flush=True)
        finally:
            await br.close()

    E = real_errs(errs)
    print("errs", E[:6])
    mon1 = [r for r in rows if r["label"].startswith("①")]
    if [r["chest"] for r in mon1] != [1, 1, 0]:
        print("BAD 시험 준비 실패 — ① 오늘(월)에 상자가 2번 나오고 3번째에 한도로 막혀야 하는데", [r["chest"] for r in mon1], "(시험을 고쳐야 함)"); sys.exit(2)
    # 날짜별로 센 보물상자 — 하루 2번 넘게 나온 판을 BAD 로
    per = {}; extra = []
    for r in rows:
        per[r["day"]] = per.get(r["day"], 0) + r["chest"]
        if r["chest"] and per[r["day"]] > 2: extra.append((r, per[r["day"]]))
    for r, n in extra:
        print(f"BAD {r['label']} (기기 날짜 {dstr(r['day'])}) — 보물상자 또 나옴 (그날 이미 2번 · 이번이 그날 {n}번째) · 💎 {r['g0']}→{r['g1']} · chest 칸 {r['cell']}")
    total = sum(r["chest"] for r in rows); days = sorted(per)
    if total > 2 * len(days):
        print(f"BAD 진짜로는 {real_min:.0f}분 · 기기 날짜는 {len(days)}일({'·'.join(dstr(d) for d in days)})뿐인데 보물상자 {total}번 (하루 2번이면 최대 {2 * len(days)}번) · 💎 {g_start}→{fin['gems']}"
              f" — rollChest 의 s.chest={{d, n}} 이 날짜 하나만 기억해 날짜를 오갈 때마다 「하루 2번」이 0 부터 다시 (보라 별 s.dg · Duel.gem · Board.pay 도 같은 모양)")
        sys.exit(1)
    print(f"OK 날짜를 오가도 보물상자는 날마다 2번까지 — 모두 {total}번 (≤{2 * len(days)}) · 날짜별 { {dstr(d): n for d, n in per.items()} } · 💎 {g_start}→{fin['gems']}")
    sys.exit(0)

asyncio.run(main())
