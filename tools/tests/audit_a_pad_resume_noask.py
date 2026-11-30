"""(audit 1차 · v742) 👥 공용 패드 첫 화면 「이어서 하기」가 「OO 맞아요?」를 묻지 않고 앞 아이 판을 이어 하는지 보는 재현 시험

무엇을 보나
  반 이름 「한양1패드」인 공용 패드(갤럭시 탭 800×1280 · 진짜 터치). 명단은 지어낸 두 아이(토토 · 모모)만 넣어 둔다
  (명단 칸 localStorage hyeng_hb2 — 인터넷이 안 될 때 앱이 쓰는 저장 칸).
  ① 아이 A(토토): 「👤 나는 누구?」 창에서 자기 이름을 진짜 터치로 고르고 → 「게임 시작」 → 「📚 Daily 30」 →
     G1-2 Stage 동그라미 → 「배우기」 → 문제 몇 개를 진짜 터치로 풀고 → ✕ 로 판 중간에 닫는다 (푸는 판이 저장됨).
  ② 시계를 5분 앞으로 (이름을 고른 지 3분이 넘음 = 앱이 「토토 맞아요?」 를 물어야 하는 때). 패드를 다시 연다(새로 고침 —
     같은 탭이라 고른 이름은 20분 동안 남음). 다음 아이 B 가 첫 화면 「이어서 하기 · 📚 … 푸는 중」 을 진짜 터치.
     → 「👤 토토 맞아요?」(#kidAsk) 가 떠야 하고, 「네」 를 누르기 전에는 문제 화면이 열리면 안 된다.
  ③ (비교) 같은 상태에서 같은 첫 화면의 「게임 시작」(→ 📚 Daily 30 카드로 가는 길)을 누르면 #kidAsk 가 뜨는지 (시험 준비가 맞는지 확인).
  ④ 푸는 판이 없을 때(「📌 … Stage N」) 첫 화면 「이어서 하기」 → #kidAsk 가 뜨는 것만이 아니라, 답하기 전에
     창 뒤에서 앞 아이의 Stage 가 벌써 시작되지 않는지(문제 화면 · StudyUI.qs).
  준비로만 evaluate 를 씀: 시계(Date 를 앞으로) · 공용 패드 이름 · 명단 저장 칸 · 이름 고르기 창 띄우기 · 책(G1-2) 고르기 ·
  ④의 「푸는 판 지우기」. 문제를 진짜로 누를 곳을 못 찾은 것만 SOLVE 로 넘김(몇 번인지 찍음).
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 공용 패드 첫 화면 「이어서 하기」 … 「토토 맞아요?」 없이 앞 아이(토토) 판이 열림 …」 이 찍히고 exit 1
  (② 푸는 판 이어 하기에서 #kidAsk 없음 · ④ 📌 에서 창 뒤에 Stage 가 이미 시작됨 — 둘 중 하나라도)
고쳐지면 「OK …」 한 줄 · exit 0 (② ④ 모두 #kidAsk 가 뜨고, 답하기 전에는 문제 화면이 안 열림)
시험 준비가 안 되면(③ 「게임 시작」 에서도 안 물음 · 푸는 판이 저장 안 됨 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio
from playwright.async_api import async_playwright

SET, STG_I = "basic", 0          # G1-2 Stage 1-1
A_DONE = 3                       # 아이 A 가 이만큼 풀고 ✕

# 시계 — Date 를 통째로 앞으로 (앞당긴 양은 이 탭 sessionStorage 에 둬서 새로 고침해도 그대로 · 타이머는 진짜 시간)
CLOCK = """(()=>{ const RD=Date, N=RD.now.bind(RD); let off=0; try{ off=+sessionStorage.getItem('__hyOff')||0; }catch(e){}
  function D(...a){ if(!new.target) return RD(); return a.length ? new RD(...a) : new RD(N()+off); }
  D.prototype=RD.prototype; D.now=()=>N()+off; D.UTC=RD.UTC; D.parse=RD.parse;
  window.Date=D; window.__hyJump=ms=>{ off+=ms; try{ sessionStorage.setItem('__hyOff', String(off)); }catch(e){} return off; }; })();"""

ROSTER = {"t": {"tA": {"n": "꿈반", "e": "🌟"}}, "k": {"k1": {"n": "토토", "t": "tA"}, "k2": {"n": "모모", "t": "tA"}}}
PREP = """(R)=>{ localStorage.setItem('hyeng_nick','한양1패드'); localStorage.removeItem('hyeng_tag'); localStorage.removeItem('hyeng_pad_owner');
  localStorage.setItem('hyeng_hb2', JSON.stringify({R, C:null, D:{}, PD:{}})); HyBoss.R=R; try{ sessionStorage.removeItem('hyeng_kid'); }catch(e){}
  return {shared:Kid.shared(), kids:Object.keys(HyBoss.kids()).length}; }"""

ST = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; }, k=Kid.get()||{};
  return {ask:!!document.getElementById('kidAsk'), askTxt:((document.querySelector('#kidAsk b')||{}).textContent||''), pick:!!document.getElementById('kidPick'),
    study:document.getElementById('scStudy').classList.contains('on'), start:document.getElementById('scStart').classList.contains('on'),
    lesson:document.getElementById('scStudy').classList.contains('on') && vis('stLesson'), path:document.getElementById('scStudy').classList.contains('on') && vis('stPath'),
    qs:(U.qs||[]).length, i:U.i|0, done:U.done|0, who:k.n||null, pkMin:k.pk ? Math.round((Date.now()-k.pk)/600)/100 : null, ok:!!k.ok,
    shared:Kid.shared(), kids:Object.keys(HyBoss.kids()).length, cur:!!StudyUI.getCur(), curKey:StudyUI.CUR,
    btn:(()=>{ const b=document.getElementById('btnResume'); return b && b.style.display!=='none' ? b.innerText.replace(/\\s+/g,' ').trim() : ''; })(),
    kind:(document.getElementById('btnResume')||{dataset:{}}).dataset.kind||''}; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 (audit_a_fast_tap_next 와 같은 방식) — 누름은 파이썬 touchscreen.tap
PLAN = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const at=el=>{ if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const chk=document.getElementById('stCheck');
  if(U._brk || U.locked) return {k:'next', p:at(chk)};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro'){
    if(q.hd==='think' && q.pick==null){ const b=document.querySelector('#stQ [data-thc]'); if(b) return {k:'intro-pick', p:at(b)}; }
    if(q.hd==='guess' && q.gp==null){ const b=document.querySelector('#stQ [data-g]'); if(b) return {k:'intro-pick', p:at(b)}; }
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=(q.ws||[]).find(w=>!q.pick[w.en]); if(w){ const b=document.querySelector('#stQ [data-sr="'+w.en.replace(/"/g,'&quot;')+'"]'); if(b) return {k:'intro-pick', p:at(b)}; } }
    if(chk && !chk.disabled) return {k:'intro', p:at(chk)};
    return {k:'auto', t:'intro-'+q.hd}; }
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||'';
    if(got.length>=q.w.en.length) return {k:'check', p:at(chk)};
    const c=q.w.en[got.length], el=[...document.querySelectorAll('#stQ .stTile')].find(b=>!b.disabled && b.textContent===c);
    return el ? {k:'tile', p:at(el)} : {k:'auto', t:q.t}; }
  const objOpts = Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object' && !q.so;
  if(objOpts){ const k=q.opts.findIndex(o=>o.en===q.w.en), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
    if(el) return {k:'opt', t:q.t, p:at(el)}; }
  if(q.so){ const k=q.opts.indexOf(q.ans), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]'); if(el) return {k:'opt', t:q.t, p:at(el)}; }
  if(q.t==='ox' || q.t==='oxs'){ const el=document.querySelector('#stQ .stOpt[data-k="'+(q.truth?0:1)+'"]'); if(el) return {k:'opt', t:q.t, p:at(el)}; }
  return {k:'auto', t:q.t}; }"""

NEWS = "()=>{ const b=document.getElementById('btnNewsOk'); if(b && b.offsetParent) b.click(); }"


async def reopen(pg):
    """패드를 다시 엶 (같은 탭 새로 고침 — sessionStorage 의 고른 이름·시계는 남음) · 명단은 저장 칸에서 (앱이 2.5초 뒤 HyBoss.start)"""
    await pg.reload(); await settle(pg, 400)
    await pg.evaluate(NEWS)
    await pg.wait_for_function("()=>Object.keys(HyBoss.kids()).length>0", timeout=15000)
    await pg.wait_for_timeout(500)


async def tap_sel(pg, sel, force=False):
    await pg.locator(sel).first.scroll_into_view_if_needed()
    await pg.locator(sel).first.tap(force=force)


async def main():
    errs = []; oops = []; res = {}; taps = auto = 0
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
            await ctx.add_init_script(CLOCK)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            print("준비: 공용 패드", await pg.evaluate(PREP, ROSTER))

            # ① 아이 A(토토) — 이름 고르기 창에서 진짜 터치로 고름
            await pg.evaluate("()=>KidPick.open(()=>{})")
            await pg.wait_for_selector("#kidPick .kpK[data-kp='k1']", timeout=5000)
            await tap_sel(pg, "#kidPick .kpK[data-kp='k1']"); taps += 1
            await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{ const s=Study.load(); s.book='g12'; s.set='basic'; Study.save(); }")   # G1-2 책을 고른 아이
            s = await pg.evaluate(ST)
            print(f"① A 이름 고름: who={s['who']} · 고른 지 {s['pkMin']}분 · 공용 패드={s['shared']} · 명단 {s['kids']}명")
            if s["who"] != "토토": oops.append("A 이름 고르기 실패")
            # 「게임 시작」 → 「📚 Daily 30」 → Stage 동그라미 → 배우기
            await tap_sel(pg, "#btnGo"); taps += 1
            await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000); await pg.wait_for_timeout(300)
            await tap_sel(pg, "#selRule [data-v='daily']"); taps += 1
            await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(600)
            s = await pg.evaluate(ST)
            if s["ask"]: oops.append("A 가 방금 이름을 골랐는데 Daily 30 에서 물음 (3분 규칙이 생각과 다름)")
            dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
            await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
            await pg.wait_for_timeout(300)
            await pg.locator(dot).tap(force=True); taps += 1        # 동그라미가 통통 튀어서 force (누름은 진짜 터치)
            go = f"#stPop [data-act='go'][data-i='{STG_I}']"
            await pg.wait_for_selector(go, timeout=5000)
            await pg.locator(go).tap(); taps += 1
            await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(500)
            for step in range(80):
                s = await pg.evaluate(ST)
                if s["done"] >= A_DONE and not await pg.evaluate("()=>!!StudyUI.locked||!!StudyUI._brk"): break
                pl = await pg.evaluate(PLAN)
                if pl["k"] in ("done", "away", "none"): break
                if pl.get("p"):
                    await pg.wait_for_timeout(250)
                    pl2 = await pg.evaluate(PLAN)
                    if pl2.get("p"): pl = pl2
                    await pg.touchscreen.tap(pl["p"]["x"], pl["p"]["y"]); taps += 1
                else:
                    await pg.evaluate("()=>window.__solve(false)"); auto += 1
                await pg.wait_for_timeout(1000 if pl["k"] == "opt" else 400)
            s = await pg.evaluate(ST)
            print(f"   A 가 푼 문제 {s['done']}개 · 문제 {s['i'] + 1}/{s['qs']} → ✕")
            await tap_sel(pg, "#stQuit"); taps += 1
            await pg.wait_for_timeout(400)
            s = await pg.evaluate(ST)
            print(f"   ✕ 뒤: 지도={s['path']} · 푸는 판 저장={s['cur']} ({s['curKey']})")
            if not s["cur"]: oops.append("A 의 푸는 판이 저장 안 됨")
            for sel in ("#stClose", "#scStudy [data-sb='close']"):      # ◀ 첫 화면으로 (A 는 패드를 내려놓음) — 책 모양에 따라 단추가 다름
                if await pg.locator(sel).first.is_visible():
                    await tap_sel(pg, sel); taps += 1; break
            await pg.wait_for_timeout(300)

            # ② 5분 뒤 — 패드를 다시 열고 아이 B 가 첫 화면 「이어서 하기」
            await pg.evaluate("()=>window.__hyJump(5*60000)")
            await reopen(pg)
            s0 = await pg.evaluate(ST)
            print(f"② 5분 뒤 첫 화면: 단추 「{s0['btn']}」(kind={s0['kind']}) · 기록 이름 {s0['who']} · 고른 지 {s0['pkMin']}분 · 「네」 함={s0['ok']}")
            if s0["kind"] != "study" or "푸는 중" not in s0["btn"]: oops.append("첫 화면에 「이어서 하기 · 푸는 중」 단추가 없음")
            else:
                await tap_sel(pg, "#btnResume"); taps += 1
                await pg.wait_for_timeout(700)
                s1 = await pg.evaluate(ST); res["resume"] = s1
                print(f"   B 가 「이어서 하기」 터치 → 「맞아요?」 창={s1['ask']}({s1['askTxt']}) · 문제 화면={s1['lesson']} · 문제 {s1['qs']}개(지금 {s1['i'] + 1}번) · 기록 이름={s1['who']}")

            # ③ (비교) 같은 상태(5분 · 「네」 안 함)에서 같은 첫 화면의 「게임 시작」 (Daily 30 카드로 가는 길 · Kid.confirm 을 거침)
            await reopen(pg)
            await tap_sel(pg, "#btnGo"); taps += 1
            await pg.wait_for_timeout(700)
            s2 = await pg.evaluate(ST); res["daily"] = s2
            print(f"③ (비교) 같은 첫 화면 「게임 시작」 터치 → 「맞아요?」 창={s2['ask']}({s2['askTxt']}) · 고르는 화면으로 넘어감={not s2['start']}")
            if not s2["ask"]: oops.append("비교: 「게임 시작」 에서도 「맞아요?」 가 안 뜸 — 시험 준비(3분 규칙)가 안 맞음")

            # ④ 푸는 판이 없을 때(📌) — 첫 화면 「이어서 하기」
            await pg.evaluate("()=>{ localStorage.removeItem(StudyUI.CUR); localStorage.setItem('hyeng_last_kind','study'); }")
            await reopen(pg)
            s0 = await pg.evaluate(ST)
            print(f"④ 푸는 판 없음 첫 화면: 단추 「{s0['btn']}」(kind={s0['kind']}) · 기록 이름 {s0['who']} · 고른 지 {s0['pkMin']}분")
            if s0["kind"] != "study" or "📌" not in s0["btn"]: oops.append("첫 화면에 「이어서 하기 · 📌」 단추가 없음")
            else:
                await tap_sel(pg, "#btnResume"); taps += 1
                await pg.wait_for_timeout(700)
                s3 = await pg.evaluate(ST); res["pin"] = s3
                print(f"   B 가 「이어서 하기(📌)」 터치 → 「맞아요?」 창={s3['ask']}({s3['askTxt']}) · 창 뒤 문제 화면={s3['lesson']} · 문제 {s3['qs']}개 · 기록 이름={s3['who']}")
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
            try:
                await pg.screenshot(path=OUT + "audit_a_pad_resume_noask_fail.png")
                print("   (실패 때 화면)", await pg.evaluate(ST), await pg.evaluate("()=>[...document.querySelectorAll('.rdJoin,[id$=Pop].on,.on')].slice(0,8).map(e=>e.id||e.className).join(' | ')"))
            except Exception: pass
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:5])
    print(f"진짜 터치 {taps}번 · SOLVE {auto}번(진짜로 누를 곳을 못 찾은 문제만)")
    bad = []
    r = res.get("resume")
    if r:
        if not r["ask"] and (r["lesson"] or r["qs"]):
            bad.append(f"② 푸는 판 「이어서 하기」 → 「{r['who']} 맞아요?」 없이 앞 아이({r['who']}) 판이 바로 열림 (문제 {r['i'] + 1}/{r['qs']}번)")
        elif r["ask"] and r["lesson"]:
            bad.append(f"② 「맞아요?」 창은 떴지만 창 뒤에서 앞 아이 판이 이미 열림 (문제 {r['qs']}개)")
        elif not r["ask"]:
            bad.append("② 「이어서 하기」 → 「맞아요?」 창이 안 뜸")
    q = res.get("pin")
    if q:
        if not q["ask"] and (q["lesson"] or q["qs"]):
            bad.append(f"④ 📌 「이어서 하기」 → 「맞아요?」 없이 앞 아이({q['who']}) Stage 가 바로 시작됨")
        elif q["ask"] and (q["lesson"] or q["qs"]):
            bad.append(f"④ 📌 「이어서 하기」 → 「{q['who']} 맞아요?」 창 뒤에서 답하기 전에 앞 아이 Stage 가 벌써 시작됨 (문제 화면={q['lesson']} · 문제 {q['qs']}개)")
        elif not q["ask"]:
            bad.append("④ 📌 「이어서 하기」 → 「맞아요?」 창이 안 뜸")
    if bad and "daily" in res and res["daily"]["ask"]:
        print("BAD 공용 패드 첫 화면 「이어서 하기」(이름 고른 지 5분 · 같은 첫 화면 「게임 시작」 은 「맞아요?」 를 물음) — " + " / ".join(bad) + " → 다음 아이가 푼 것이 앞 아이 기록·별·공격 기회로 감")
        sys.exit(1)
    if oops or "resume" not in res or "pin" not in res:
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "확인할 단계를 못 끝냄")
        if bad: print("   (참고) " + " / ".join(bad))
        sys.exit(2)
    print("OK 공용 패드 첫 화면 「이어서 하기」(푸는 판 · 📌) 둘 다 「맞아요?」 를 먼저 묻고, 답하기 전에는 문제 화면이 안 열림")
    sys.exit(0)

asyncio.run(main())
