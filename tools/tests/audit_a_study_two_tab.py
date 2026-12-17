"""(audit 1차 · v742) 🗂 두 탭(창)에서 공부하면 한쪽에 남은 옛 기록이 새 별·복습 칸을 덮는지 보는 재현 시험

무엇을 보나
  휴대폰(390×844 · 진짜 터치) 한 대에서 같은 게임을 탭 둘로 연다 (홈 화면 앱 + 브라우저 탭, 또는 PC 탭 둘 = 같은 기기 저장).
  ① 탭 A: 「게임 시작」 → 「📚 Daily 30」 → 다른 Stage(2-1) 를 한 문제만 풀고 ✕ → 길(지도) 화면을 열어 둔 채 다른 탭으로 감
     (A 는 공부 기록·단어별 기록을 한 번 읽어 들고 있음)
  ② 탭 B: 「게임 시작」 → 「📚 Daily 30」 → G1-2 Stage 1-1 → 「★1 배우기」 → 문제를 진짜 터치로 끝까지 풀어 별을 받음
     (별 lv · 복습 칸 srs · 본 단어 seen 이 기기 저장 hyeng_study_v1 에, 단어별 기록이 hyeng_wstat_v1 에 들어감)
  ③ 탭 A 로 돌아옴(화면이 다시 보임 — 헤드리스는 이 신호가 안 나서 visibilitychange 만 흉내) → 지도에서 Stage 1-2 를 누르고
     「배우기」 → 첫 문제 하나를 진짜 터치로 풂
  ④ 기기 저장과, 탭 B 를 다시 연 지도에서 Stage 1-1 의 별·복습 칸·본 단어·단어별 기록이 ② 그대로 남았는지 본다
  준비로만 evaluate 를 씀(G1-2 책 고른 저장 · 막힌 수업 서버 안 기다림 · 누를 곳 좌표 읽기 · 탭 보임/숨김 신호 · 저장 읽기).
  진짜로 누를 곳을 못 찾은 문제만 SOLVE 로 넘김(몇 번인지 찍음). 진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 막음).

버그가 있으면
  「BAD 탭 A(지도를 열어 둔 옛 탭)에서 Stage 하나를 누르고 풀자 탭 B 에서 받은 기록이 지워짐: Stage 1-1 별 lv 1→0 · 복습 칸 10→0 단어 ·
   본 단어 10→0 · 단어별 맞힘(WStat) 27→0 …」 이 찍히고 exit 1 (v742 에서 이렇게 나옴)
  — Study.load()(index.html Study 모듈)가 한 번 읽은 m 을 같은 열쇠면 끝까지 쓰고 다른 탭이 바꿔도 다시 읽지 않아서,
    A 의 Study.touch → save() 가 옛 m 통째로 저장을 덮음 (WStat.load/save 도 같은 모양). 지갑(Wallet)은 storage·pageshow·
    visibilitychange 때 다시 읽게 고쳐져 있음.
고쳐지면 「OK …」 한 줄 · exit 0 (Study·WStat 이 storage·visibilitychange 때 다시 읽게 흉내 고친 index.html 로 OK 를 확인함).  콘솔 오류는 「errs [...]」.  시험 준비가 안 되면 「OOPS …」 · exit 2.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

SET = "basic"     # G1-2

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
# 표시한 것의 가운데 (덮여 있으면 hit=false)
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none'}; }"""
# 탭이 숨음/보임 — 진짜 기기는 탭을 바꿀 때 visibilitychange 가 나지만 헤드리스는 안 나서 흉내 (지갑 Wallet 이 쓰는 신호)
VIS = """(h)=>{ try{ Object.defineProperty(document,'hidden',{configurable:true, get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true, get:()=>h?'hidden':'visible'}); }catch(e){}
  document.dispatchEvent(new Event('visibilitychange')); }"""
# 기기 저장(이 아이 칸) 그대로 읽기 — 탭 메모리가 아니라 localStorage
RAW = """(key)=>{ const K=Kid.k('hyeng_study_v1'), W=Kid.k('hyeng_wstat_v1'); let s={}, w={}; try{ s=JSON.parse(localStorage.getItem(K))||{}; }catch(e){} try{ w=JSON.parse(localStorage.getItem(W))||{}; }catch(e){}
  return {lv:(s.lv||{})[key]||0, srs:s.srs||{}, seen:s.seen||{}, last:(s.last||{}).basic||null, wst:w}; }"""
ST = """()=>{ const U=StudyUI; return {i:U.i, n:(U.qs||[]).length, done:U.done|0, nOk:U.nOk|0, wrong:U.wrong|0}; }"""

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

async def open_stage(pg, i):
    """지도에서 Stage 동그라미 → 「배우기」 단추 — 진짜 터치. 단추 글자를 돌려줌"""
    dot = f"#stPath .stDot[data-s='{SET}'][data-i='{i}']"
    await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
    await pg.wait_for_timeout(300)
    await pg.locator(dot).tap(force=True)        # 동그라미가 통통 튀어서 force (누름은 진짜 터치)
    go = f"#stPop [data-act='go'][data-i='{i}']"
    await pg.wait_for_selector(go, timeout=5000)
    lbl = (await pg.inner_text(go)).strip().replace("\n", " ")
    await pg.locator(go).tap()
    await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
    await pg.wait_for_timeout(500)
    return lbl

async def answer(pg, until_done=True, max_taps=900):
    """진짜 터치로 맞는 답을 누름 — until_done=False 면 문제 하나를 맞히고(「계속」까지) 멈춤. (누른 수, SOLVE 로 넘긴 수)"""
    taps = auto = 0; s0 = await pg.evaluate(ST); a0 = s0["nOk"] + s0["wrong"]
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return taps, auto, "done"
        if k in ("off", "noq"): return taps, auto, k
        if not until_done and k != "cont":
            s1 = await pg.evaluate(ST)
            if s1["nOk"] + s1["wrong"] > a0: return taps, auto, "one"
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none":
            await pg.evaluate("(s)=>{ (new Function('return ('+s+')'))()(false); }", SOLVE); auto += 1
            await pg.wait_for_timeout(120); continue
        if k == "type":
            await tap(pg, n["sel"], "글칸"); await pg.keyboard.type(n["text"]); continue
        await tap(pg, "[data-hyt]", k); taps += 1
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 80)
    return taps, auto, "max"

def cnt_srs(srs, words): return sum(1 for w in words if (srs.get(w) or [0])[0] > 0)
def cnt_seen(seen, words): return sum(1 for w in words if seen.get(w))
def cnt_wst(wst, words): return sum(((wst.get(w) or {}).get("r") or 0) for w in words)

async def main():
    errs = []; oops = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True,
                                       timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
            await ctx.add_init_script("window.HY_TAB_LOCK=1")   # (v754 P2 2-1-0) v751 탭 덮개를 자동 브라우저에서도 켬 (audit_c_two_tab_stale 과 같게 · 판정은 그대로)
            A = await ctx.new_page()
            for pg in (A,):
                pg.on("pageerror", lambda e: errs.append("A " + str(e)))
                pg.on("console", lambda m: errs.append("A " + m.text) if m.type == "error" else None)
            await boot(A)
            # 준비: G1-2 책을 고른 아이 (저장 넣기) · 막힌 수업 서버 안 기다림
            await A.evaluate("()=>{ try{ localStorage.setItem('hyeng_nick','QA'); }catch(e){} const s=Study.load(); s.book='g12'; s.set='basic'; Study.save(); try{ Online.on=()=>false; }catch(e){} }")
            st0 = await A.evaluate("()=>{ const L=Study.lessons('basic'); return {n0:L[0].n, n1:L[1].n, sn0:Study.stageNo('basic',L[0].n), sn1:Study.stageNo('basic',L[1].n), i2:L.findIndex((x,i)=>i>=2 && !x.fin), sn2:Study.stageNo('basic',L[L.findIndex((x,i)=>i>=2 && !x.fin)].n), w0:L[0].ws.map(w=>w.en)}; }")
            key0 = f"{SET}-{st0['n0']}"
            # ① 탭 A — 다른 Stage(2-1) 를 한 문제만 해 보고 ✕ 로 지도에 나와 그대로 둠
            await open_map(A)
            lbl3 = await open_stage(A, st0['i2'])
            t0_, a0_, h0_ = await answer(A, until_done=False, max_taps=60)
            await tap(A, "#stQuit", "✕"); await A.wait_for_timeout(600)
            onmap = await A.evaluate("()=>document.getElementById('stPath').style.display!=='none'")
            a0 = await A.evaluate("(k)=>({mem:Study.lv('basic', +k.split('-')[1]), dot:(document.querySelector(\"#stPath .stDot[data-i='0']\")||{}).textContent||''})", key0)
            print(f"① 탭 A: Stage {st0['sn2']} 「{lbl3}」 문제 하나 {h0_}(터치 {t0_}) → ✕ → 지도(보임={onmap}) 열어 둠 · Stage {st0['sn0']} 별 lv={a0['mem']} (동그라미 「{a0['dot']}」) → 다른 탭으로")
            if not onmap: oops.append("탭 A 가 ✕ 뒤 지도로 안 돌아옴")
            await A.evaluate(VIS, True)

            # ② 탭 B — Stage 1-1 을 끝까지 진짜 터치로
            B = await ctx.new_page()
            B.on("pageerror", lambda e: errs.append("B " + str(e)))
            B.on("console", lambda m: errs.append("B " + m.text) if m.type == "error" else None)
            await boot(B)
            await B.evaluate("()=>{ try{ Online.on=()=>false; }catch(e){} }")
            await open_map(B)
            lbl = await open_stage(B, 0)
            nq = (await B.evaluate(ST))["n"]
            taps, auto, how = await answer(B, until_done=True)
            sB = await B.evaluate(ST)
            rawB = await B.evaluate(RAW, key0)
            W = st0["w0"]
            b = dict(lv=rawB["lv"], srs=cnt_srs(rawB["srs"], W), seen=cnt_seen(rawB["seen"], W), wst=cnt_wst(rawB["wst"], W))
            print(f"② 탭 B: Stage {st0['sn0']} 「{lbl}」 문제 {nq}개 → {how} (진짜 터치 {taps}번 · SOLVE {auto}번 · 맞힘 {sB['nOk']} 틀림 {sB['wrong']})")
            print(f"   기기 저장: 별 lv={b['lv']} · 복습 칸 {b['srs']}/{len(W)} 단어 · 본 단어 {b['seen']}/{len(W)} · 단어별 맞힘 합 {b['wst']}")
            if how != "done": oops.append(f"탭 B 에서 Stage 를 못 끝냄 ({how})")
            if b["lv"] < 1 or b["srs"] < 1: oops.append(f"탭 B 에서 별·복습 칸이 안 생김 lv={b['lv']} srs={b['srs']}")

            # ③ 탭 A 로 돌아옴 → Stage 1-2 누름 → 첫 문제 하나 풂
            await B.evaluate(VIS, True)
            await A.bring_to_front(); await A.wait_for_timeout(300)
            await A.evaluate(VIS, False); await A.wait_for_timeout(300)
            memA = await A.evaluate("(n)=>Study.lv('basic', n)", st0["n0"])
            lblA = await open_stage(A, 1)
            mid = await A.evaluate(RAW, key0)
            t2, a2, how2 = await answer(A, until_done=False, max_taps=60)
            rawA = await A.evaluate(RAW, key0)
            a = dict(lv=rawA["lv"], srs=cnt_srs(rawA["srs"], W), seen=cnt_seen(rawA["seen"], W), wst=cnt_wst(rawA["wst"], W))
            print(f"③ 탭 A 로 돌아옴: 탭 A 가 보는 Stage {st0['sn0']} 별 lv={memA} → Stage {st0['sn1']} 「{lblA}」 누름 (그 순간 저장 lv={mid['lv']}) → 문제 하나 {how2} (터치 {t2} · SOLVE {a2})")
            print(f"   기기 저장: 별 lv={a['lv']} · 복습 칸 {a['srs']}/{len(W)} · 본 단어 {a['seen']}/{len(W)} · 단어별 맞힘 합 {a['wst']}")

            # ④ 탭 B 를 다시 엶 → 지도에서 Stage 1-1 동그라미
            await A.evaluate(VIS, True)
            await B.bring_to_front()
            await B.reload(); await settle(B, 900)
            await B.evaluate("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); try{ StudyUI.FAST=0; Online.on=()=>false; }catch(e){} }")
            await open_map(B)
            d = await B.evaluate("(n)=>{ const el=document.querySelector(\"#stPath .stDot[data-i='0']\"), lb=el && el.parentElement.querySelector('.stWS, .stLbl'); let k=0; if(lb){ const c=lb.cloneNode(true); c.querySelectorAll('u').forEach(u=>u.remove()); k=(c.textContent.match(/★/g)||[]).length; } return {lv:Study.lv('basic', n), dot:el?el.textContent:'', stars:k}; }", st0["n0"])
            print(f"④ 탭 B 다시 엶: Stage {st0['sn0']} 별 lv={d['lv']} · 동그라미 「{d['dot']}」 · 채운 별 {d['stars']}개")
        except Exception as e:
            oops.append("시험 중 오류: " + str(e)[:300]); a = b = d = None
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:4])
    if oops:
        print("OOPS " + " · ".join(oops)); sys.exit(2)
    lost = []
    if a["lv"] < b["lv"] or d["lv"] < b["lv"]: lost.append(f"Stage {st0['sn0']} 별 lv {b['lv']}→{min(a['lv'], d['lv'])}")
    if a["srs"] < b["srs"]: lost.append(f"복습 칸 {b['srs']}→{a['srs']} 단어")
    if a["seen"] < b["seen"]: lost.append(f"본 단어 {b['seen']}→{a['seen']}")
    if a["wst"] < b["wst"]: lost.append(f"단어별 맞힘(WStat) {b['wst']}→{a['wst']}")
    if lost:
        print(f"BAD 탭 A(지도를 열어 둔 옛 탭)에서 Stage 하나를 누르고 풀자 탭 B 에서 받은 기록이 지워짐: " + " · ".join(lost)
              + " — Study·WStat 이 한 번 읽은 기록을 들고 있다가 통째로 저장"); sys.exit(1)
    print(f"OK 탭 A 에서 Stage 를 누르고 풀어도 탭 B 의 기록이 그대로 (별 lv {d['lv']} · 복습 칸 {a['srs']} · 본 단어 {a['seen']} · 단어별 맞힘 {a['wst']})")
    sys.exit(0)

asyncio.run(main())
