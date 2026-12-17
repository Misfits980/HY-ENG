"""(audit 1차 · v742) 🗂💎 같은 기기 두 탭 — 먼저 열어 둔 탭이 옛 공부 기록으로 ★·🔥 연속 날·🏡 My Town 셈을 덮어쓰고,
   하루 한도 보상(🎁 보물상자 하루 2번)을 탭마다 따로 세는지 보는 재현 시험

무엇을 보나
  갤럭시 탭(800×1280 · 진짜 터치) 한 대에서 같은 아이로 게임을 탭 둘로 연다
  (홈 화면 앱 + 크롬 탭, 또는 크롬이 되살린 탭 둘 = 같은 기기 저장 localStorage 를 같이 씀).
  준비(evaluate 는 여기만): G1-2 책을 고른 아이 · 어제까지 🔥 4일 연속 공부한 기록을 저장에 넣음 · 막힌 수업 서버 안 기다림 ·
       보물상자 운(35%)을 「늘 나옴」으로 고정(두 탭 똑같이 — 운을 빼고 하루 2번 한도만 보려고) · 탭 숨김/보임 신호 흉내 · 저장 읽기.
  ① 탭 B 를 먼저 엶: 「게임 시작」 → 「📚 Daily 30」 → 길(지도) 화면을 열어 둔 채 다른 탭으로 감 (B 는 이때 공부 기록을 한 번 읽어 들고 있음)
  ② 탭 A: 「게임 시작」 → 「📚 Daily 30」 → Stage 1-1 「배우기」 끝까지 → 「🗺️ 스테이지로」 → Stage 1-2 끝까지 (모두 진짜 터치)
     → 저장: 두 Stage ★1 · 🏡 오늘 Stage 2개 · 🔥 5일째 · 보물상자 2번(오늘 한도 다 씀)
  ③ 탭 B 로 돌아옴(화면이 다시 보임 신호) → 지도에서 세 번째 동그라미(Stage 1-3 🚩)를 한 번 누름 → 그 순간 저장을 읽음
  ④ 탭 B 에서 뜬 「⏱ 마지막 시험 시작」 → 끝까지 (진짜 터치) → 저장·지갑 기록을 읽음
  ⑤ 탭 A 를 새로 고침 → 탭 A 가 보는 Stage 1-1·1-2 별 · 🏡 오늘 Stage 수
  진짜로 누를 곳을 못 찾은 문제만 SOLVE 로 넘김(몇 번인지 찍음). 진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 막음).

버그가 있으면
  「BAD 먼저 열어 둔 탭 B 가 옛 공부 기록으로 덮어씀: ③ 동그라미 하나 누르자 Stage 1-1 ★1→0 · Stage 1-2 ★1→0 · 🏡 오늘 Stage 2→0 ·
   🔥 5→4일 · 만난 단어 20→0 · 🎁 오늘 보물상자 셈 2→0 · ④ B 가 Stage 를 끝낸 뒤 Stage 1-1 ★0(A 가 딴 ★1) · … · 🏡 오늘 Stage 1개(3개여야) ·
   🎁 보물상자 오늘 3번 받음(한도 2번) …」 이 찍히고 exit 1 (v742 에서 두 번 돌려 두 번 다 이렇게 나옴)
  — Study.load()(index.html Study 모듈)가 한 번 읽은 m 을 같은 열쇠면 끝까지 쓰고, 다른 탭이 바꿔도 다시 읽지 않아서
    B 의 지도 동그라미(Study.save) · Stage 끝(setLv·townTick·rollChest·dgLeft/dgUse …)이 옛 m 통째로 저장을 덮음.
    지갑(Wallet)만 storage·pageshow·visibilitychange 때 다시 읽게 고쳐져 있음 → 💎 는 그대로라 「st-」 받은 표시 때문에
    같은 Stage 를 다시 해도 💎 가 안 나오고, 반대로 하루 한도(보물상자 하루 2번 · 💜 보라 별 💎10 하루 5번 = Study.dgLeft/dgUse,
    같은 m 을 씀 — 이 시험은 보물상자만 진짜로 돌림)는 탭 수만큼 받음.
고쳐지면 「OK …」 한 줄 · exit 0 (Study 가 storage·visibilitychange 때 m=null 로 다시 읽게 흉내 고친 index.html 로 OK 를 확인함).  콘솔 오류는 「errs [...]」.  시험 준비가 안 되면 「OOPS …」 · exit 2.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

SET = "basic"     # G1-2
INIT = ("window.HY_FB_LOCAL=true; try{ if(!localStorage.getItem('hyeng_t0_b2t')){ localStorage.clear(); localStorage.setItem('hyeng_t0_b2t','1');"
        " localStorage.setItem('hyeng_nick','QA'); } }catch(e){}")

# 준비: G1-2 책 · 어제까지 🔥 4일 연속 (저장 넣기)
SEED = """()=>{ const s=Study.load(), t=Study.today(); s.book='g12'; s.set='basic'; s.days={last:t-1, n:4, hs:4, hb:4, tot:9}; Study.save(); return t; }"""
# 준비: 수업 서버 안 기다림 · 보물상자 운 고정(나올 수 있으면 늘 💎1) — 하루 2번 한도는 그대로 게임이 셈
PREP = """()=>{ try{ Online.on=()=>false; }catch(e){}
  const f=StudyUI.rollChest; if(!f._qa){ const g=function(){ const r=Math.random; Math.random=()=>0; try{ return f.apply(this, arguments); } finally{ Math.random=r; } }; g._qa=1; StudyUI.rollChest=g; } }"""

# 지금 문제에서 「다음에 누를 것」(맞는 답) 하나를 표시(data-hyt) — 누르기는 파이썬 touchscreen.tap (진짜 터치)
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
    if(q.hd==='guess' && q.gp==null){ const b=document.querySelector('#stQ [data-g]'); if(b) return mk(b,'guess'); }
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
# 누를 것의 가운데 (덮여 있으면 hit=false)
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none'}; }"""
# 탭이 숨음/보임 — 진짜 기기는 탭을 바꿀 때 visibilitychange 가 나지만 헤드리스는 안 나서 흉내 (지갑 Wallet 이 쓰는 신호)
VIS = """(h)=>{ try{ Object.defineProperty(document,'hidden',{configurable:true, get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true, get:()=>h?'hidden':'visible'}); }catch(e){}
  document.dispatchEvent(new Event('visibilitychange')); }"""
# 기기 저장(이 아이 칸) 그대로 읽기 — 탭 메모리가 아니라 localStorage
RAW = """(ns)=>{ const K=Kid.k('hyeng_study_v1'), WK=Kid.k('hyeng_wallet_v1'); let s={}, w={}; try{ s=JSON.parse(localStorage.getItem(K))||{}; }catch(e){} try{ w=JSON.parse(localStorage.getItem(WK))||{}; }catch(e){}
  const t=Study.today(), lv=s.lv||{}, d=s.days||{};
  const fire = !d.last ? 0 : (d.last===t || t-d.last<=1) ? (d.hs||d.n||0) : 0;
  return { lv: ns.map(n=>lv['basic-'+n]||0), tw: (s.tw && s.tw.d===t) ? Object.keys(s.tw.k||{}).length : 0, seen: Object.keys(s.seen||{}).length,
    fire, fireToday: d.last===t, chest: (typeof HYC!=='undefined') ? HYC.get(s.chest, t) : ((s.chest && s.chest.d===t) ? (s.chest.n|0) : 0),
    gems: w.gems|0, chestLog: (w.log||[]).filter(x=>x[2]==='보물상자').length, log: (w.log||[]).map(x=>x[2]+':'+x[1]) }; }"""
ST = """()=>{ const U=StudyUI; return {i:U.i, n:(U.qs||[]).length, nOk:U.nOk|0, wrong:U.wrong|0}; }"""

async def tap(pg, sel, what):
    c = await pg.evaluate(XY, sel)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"])
    return c["hit"]

async def open_map(pg):
    """시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길(지도) 화면 — 진짜 터치"""
    await pg.locator("#btnGo").tap()
    await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
    await pg.wait_for_timeout(300)
    await pg.locator("#selRule [data-v='daily']").first.scroll_into_view_if_needed()
    await pg.locator("#selRule [data-v='daily']").first.tap()
    await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
    await pg.wait_for_timeout(600)

async def tap_dot(pg, i):
    """지도에서 Stage 동그라미 하나 — 진짜 터치 (동그라미가 통통 튀어서 force) · 뜬 「배우기」 단추 글자"""
    dot = f"#stPath .stDot[data-s='{SET}'][data-i='{i}']"
    await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
    await pg.wait_for_timeout(300)
    await pg.locator(dot).tap(force=True)
    go = f"#stPop [data-act='go'][data-i='{i}']"
    await pg.wait_for_selector(go, timeout=5000)
    return (await pg.inner_text(go)).strip().replace("\n", " ")

async def go_stage(pg, i):
    await pg.locator(f"#stPop [data-act='go'][data-i='{i}']").tap()
    await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
    await pg.wait_for_timeout(500)

async def answer(pg, max_taps=900):
    """진짜 터치로 맞는 답을 끝까지 누름 → (누른 수, SOLVE 로 넘긴 수, 끝 모양)"""
    taps = auto = 0
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return taps, auto, "done"
        if k in ("off", "noq"): return taps, auto, k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none":
            await pg.evaluate("(s)=>{ (new Function('return ('+s+')'))()(false); }", SOLVE); auto += 1
            await pg.wait_for_timeout(120); continue
        if k == "type":
            await tap(pg, n["sel"], "글칸"); await pg.keyboard.type(n["text"]); continue
        await tap(pg, "[data-hyt]", k); taps += 1
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 80)
    return taps, auto, "max"

async def play(pg, i, who, oops, lbl=None):
    if lbl is None: lbl = await tap_dot(pg, i)      # 동그라미 → 뜬 「배우기」 (lbl 이 있으면 이미 뜬 것)
    await go_stage(pg, i)
    nq = (await pg.evaluate(ST))["n"]
    taps, auto, how = await answer(pg)
    s = await pg.evaluate(ST)
    print(f"   {who}: Stage 동그라미 {i + 1} 「{lbl}」 문제 {nq}개 → {how} (진짜 터치 {taps}번 · SOLVE {auto}번 · 맞힘 {s['nOk']} 틀림 {s['wrong']})", flush=True)
    if how != "done": oops.append(f"{who} 가 Stage {i + 1} 을 못 끝냄 ({how})")
    await pg.wait_for_timeout(700)

def show(r, sn):
    return (f"★ {' · '.join(f'{sn[j]}={r['lv'][j]}' for j in range(len(sn)))} · 🏡 오늘 Stage {r['tw']} · 🔥 {r['fire']}일"
            f"{'(오늘 함)' if r['fireToday'] else ''} · 만난 단어 {r['seen']} · 🎁 보물상자 오늘 {r['chest']}번(지갑 기록 {r['chestLog']}번) · 💎 {r['gems']}")

async def main():
    errs = []; oops = []; res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
            await ctx.add_init_script("window.HY_TAB_LOCK=1")   # (v754 P2 2-1-0) v751 탭 덮개를 자동 브라우저에서도 켬 (audit_c_two_tab_stale 과 같게 · 판정은 그대로)
            await ctx.add_init_script(INIT)
            A = await ctx.new_page()
            A.on("pageerror", lambda e: errs.append("A " + str(e)))
            A.on("console", lambda m: errs.append("A " + m.text) if m.type == "error" else None)
            await boot(A)
            await A.evaluate(SEED)
            L = await A.evaluate("()=>{ const L=Study.lessons('basic'); return [0,1,2].map(i=>({n:L[i].n, sn:Study.stageNo('basic',L[i].n)})); }")
            ns = [x["n"] for x in L]; sn = ["Stage " + str(x["sn"]) for x in L]

            # ① 탭 B 를 먼저 열어 지도를 보고 둠
            B = await ctx.new_page()
            B.on("pageerror", lambda e: errs.append("B " + str(e)))
            B.on("console", lambda m: errs.append("B " + m.text) if m.type == "error" else None)
            await boot(B); await B.evaluate(PREP)
            await open_map(B)
            r0 = await B.evaluate(RAW, ns)
            print("① 탭 B: Daily 30 지도를 열어 둠 → 다른 탭으로 · 저장:", show(r0, sn), flush=True)
            await B.evaluate(VIS, True)

            # ② 탭 A — Stage 1-1, 1-2 를 끝까지
            await A.bring_to_front(); await A.evaluate(VIS, False); await A.evaluate(PREP)
            print("② 탭 A:", flush=True)
            await open_map(A)
            await play(A, 0, "탭 A", oops)
            await tap(A, "#stBack", "스테이지로"); await A.wait_for_timeout(900)
            await play(A, 1, "탭 A", oops)
            ra = await A.evaluate(RAW, ns)
            print("   저장:", show(ra, sn), flush=True)
            if ra["lv"][0] < 1 or ra["lv"][1] < 1 or ra["tw"] < 2: oops.append(f"탭 A 에서 별·🏡 셈이 안 생김 {ra['lv']} tw={ra['tw']}")
            if ra["chest"] < 2: oops.append(f"탭 A 에서 보물상자가 2번 안 나옴 ({ra['chest']})")
            await tap(A, "#stBack", "스테이지로"); await A.wait_for_timeout(600)
            await A.evaluate(VIS, True)

            # ③ 탭 B 로 돌아와 지도 동그라미 한 번
            await B.bring_to_front(); await B.wait_for_timeout(300)
            await B.evaluate(VIS, False); await B.wait_for_timeout(300)
            lbl = await tap_dot(B, 2)
            await B.wait_for_timeout(400)
            rb1 = await B.evaluate(RAW, ns)
            print(f"③ 탭 B 로 돌아와 {sn[2]} 동그라미 한 번 (「{lbl}」 뜸) → 저장:", show(rb1, sn), flush=True)

            # ④ 탭 B 에서 Stage 1-3 끝까지
            print("④ 탭 B:", flush=True)
            await play(B, 2, "탭 B", oops, lbl)
            rb2 = await B.evaluate(RAW, ns)
            print("   저장:", show(rb2, sn), flush=True)
            print("   지갑 기록:", rb2["log"], flush=True)

            # ⑤ 탭 A 새로 고침 → 아이가 보는 별·🏡
            await B.evaluate(VIS, True)
            await A.bring_to_front(); await A.reload(); await settle(A, 900)
            ka = await A.evaluate("(ns)=>({lv:ns.map(n=>Study.lv('basic', n)), town:TownGate.n(), fire:Study.streak()})", ns)
            print(f"⑤ 탭 A 새로 고침: {sn[0]} ★{ka['lv'][0]} · {sn[1]} ★{ka['lv'][1]} · {sn[2]} ★{ka['lv'][2]} · 🏡 오늘 Stage {ka['town']} · 🔥 {ka['fire']}일", flush=True)
            res = dict(ra=ra, rb1=rb1, rb2=rb2, ka=ka)
        except Exception as e:
            oops.append("시험 중 오류: " + str(e)[:300])
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:4])
    if oops:
        print("OOPS " + " · ".join(oops)); sys.exit(2)
    ra, rb1, rb2, ka = res["ra"], res["rb1"], res["rb2"], res["ka"]
    lost = []
    for j in (0, 1):
        if rb1["lv"][j] < ra["lv"][j]: lost.append(f"{sn[j]} ★{ra['lv'][j]}→{rb1['lv'][j]}")
    if rb1["tw"] < ra["tw"]: lost.append(f"🏡 오늘 Stage {ra['tw']}→{rb1['tw']}")
    if rb1["fire"] < ra["fire"]: lost.append(f"🔥 {ra['fire']}→{rb1['fire']}일")
    if rb1["seen"] < ra["seen"]: lost.append(f"만난 단어 {ra['seen']}→{rb1['seen']}")
    if rb1["chest"] < ra["chest"]: lost.append(f"🎁 오늘 보물상자 셈 {ra['chest']}→{rb1['chest']}")
    after = []
    for j in (0, 1):
        if min(rb2["lv"][j], ka["lv"][j]) < ra["lv"][j]: after.append(f"{sn[j]} ★{min(rb2['lv'][j], ka['lv'][j])}(A 가 딴 ★{ra['lv'][j]})")
    if min(rb2["tw"], ka["town"]) < ra["tw"] + 1: after.append(f"🏡 오늘 Stage {min(rb2['tw'], ka['town'])}개({ra['tw'] + 1}개여야)")
    if rb2["chestLog"] > 2: after.append(f"🎁 보물상자 오늘 {rb2['chestLog']}번 받음(한도 2번)")
    if lost or after:
        msg = "BAD 먼저 열어 둔 탭 B 가 옛 공부 기록으로 덮어씀:"
        if lost: msg += " ③ 동그라미 하나 누르자 " + " · ".join(lost)
        if after: msg += " · ④ B 가 Stage 를 끝낸 뒤 " + " · ".join(after)
        print(msg + " — Study 가 처음 읽은 기록(m)을 들고 있다가 통째로 저장 (지갑만 다시 읽음)"); sys.exit(1)
    print(f"OK 탭 B 에서 눌러도 탭 A 의 기록이 그대로 (★ {ka['lv']} · 🏡 {ka['town']} · 🔥 {ka['fire']}) · 보물상자 오늘 {rb2['chestLog']}번")
    sys.exit(0)

asyncio.run(main())
