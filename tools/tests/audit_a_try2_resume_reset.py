"""(audit 1차 · v742) 🤔 「한 번 더」(처음 틀림) 화면에서 뒤로 가기 / 앱 닫기 → 「이어서 하기」 하면 틀린 것이 지워지는지 보는 재현 시험

무엇을 보나
  휴대폰(390×844 · 진짜 터치)에서 Daily 30 → G1-2 Stage 1-1(처음 배우는 판) 을 연다.
  시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길 화면 Stage 동그라미 → 「★1 배우기」 단추까지 진짜 터치로 누르고,
  문제도 진짜 터치(touchscreen.tap)로 푼다. 준비로만 evaluate 를 씀(G1-2 책을 고른 저장 · 화면에서 누를 곳의 좌표·상태 읽기).
  진짜로 누를 곳을 못 찾은 문제(짝 맞추기·끌기 등)만 SOLVE 로 넘김(몇 번인지 찍음).
  보기 3개 이상인 고르기 문제(「한 번 더」가 되는 문제)를 만나면:
    ① 틀린 보기를 진짜 터치 → 「🤔 앗, 아니에요! 한 번 더 골라 볼까요?」 (틀림 +1 · 처음 틀림 +1 · 그 문제는 두 번째 시도)
    ② 그 화면에서 그대로 나감 — [뒤로] 안드로이드 뒤로 단추(history.back) → 앞으로 (다시 들어옴)
                                  [닫기] 앱을 닫았다 다시 켬(새로 고침)
    ③ 첫 화면 「이어서 하기」를 진짜 터치 → 같은 문제가 나오면 두 번째 시도로 남아 있는지 · 틀림·처음 틀림 수가 그대로인지
    ④ 이번엔 정답 보기를 진짜 터치 → 「한 번에 맞힘」(first) 이 오르면 안 됨 (실제로는 한 번 틀렸으니까)
  (v337 은 result() 에서 채점 직후 저장해서 「틀리고 닫기」를 막았지만, v624 try2() 는 saveCur 를 안 부른다 —
   그래서 문제를 보여 줄 때 저장한 옛 상태가 다시 나온다)
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 「한 번 더」 뒤 [뒤로]·[닫기] → 이어 하기 하면 틀린 것이 지워짐 …(틀림 2→1 · 처음 틀림 · 한 번에 맞힘 n→n+1)」 이 찍히고 exit 1
  (나가기 방법마다 「① 틀림 뒤 · ③ 다시 들어옴 · ④ 맞힌 뒤」 상태 줄이 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0  (다시 들어와도 그 문제는 두 번째 시도 · 틀림·처음 틀림 그대로 · 한 번에 맞힘 안 오름)
시험 준비가 안 되면(「한 번 더」 문제를 못 만남 · 이어서 하기 단추가 없음 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio
from playwright.async_api import async_playwright

SET, STG_I = "basic", 0          # G1-2 Stage 1-1
HOWS = ["back", "close"]         # 나가기 방법 (차례로 한 번씩)
NAME = {"back": "뒤로(history.back→앞으로)", "close": "닫기(새로 고침)"}

ST = """()=>{ const U=StudyUI, q=(U.qs||[])[U.i]||{}, f=document.getElementById('stFoot'), vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  return {i:U.i, n:(U.qs||[]).length, t:q.t||null, en:(q.w||{}).en||null, t2:!!q.t2, again:!!q.again, retry:!!q.retry, locked:!!U.locked,
    done:U.done|0, nOk:U.nOk|0, first:U.first|0, wrong:U.wrong|0, fw:U._fw|0, acc1:(()=>{ try{ return U.acc1(); }catch(e){ return null; } })(),
    tried:document.querySelectorAll('#stQ .stOpt.tried').length, foot:f ? f.innerText.replace(/\\s+/g,' ').trim().slice(0,34) : '',
    lesson:vis('stLesson') && document.getElementById('scStudy').classList.contains('on')}; }"""

# 지금 문제가 「한 번 더」가 되는 고르기 문제인가 (보기 3개 이상 · 객체 보기 · 첫 시도) — 앱의 try2Ok 를 그대로 물어봄(sel 만 잠깐 넣었다 되돌림, 읽기만)
IS_T2 = """(minI)=>{ const U=StudyUI, q=U.qs[U.i]; if(!q || U.locked || U._brk || U.i<minI) return false;
  if(!Array.isArray(q.opts) || q.opts.length<3 || !q.opts[0] || typeof q.opts[0]!=='object' || q.so || !q.w) return false;
  if(!document.querySelector('#stQ .stOpt[data-k="0"]')) return false;
  const s=U.sel; U.sel=0; let ok=false; try{ ok=U.try2Ok(q); }catch(e){} U.sel=s; return ok; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치)
PLAN = """(want)=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const at=el=>{ if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const chk=document.getElementById('stCheck');
  if(U._brk || U.locked) return {k:'next', p:at(chk)};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(want==='wrong' || want==='right'){   // 목표 문제: 틀린 보기 / 정답 보기
    const k = want==='right' ? q.opts.findIndex(o=>o.en===q.w.en) : q.opts.findIndex((o,j)=>o.en!==q.w.en && (()=>{ const e=document.querySelector('#stQ .stOpt[data-k="'+j+'"]'); return e && !e.disabled && !e.classList.contains('tried'); })());
    const el = k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
    return el ? {k:'opt', p:at(el), pick:(q.opts[k]||{}).en, ans:q.w.en} : {k:'none'}; }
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
  if(q.t==='ox' || q.t==='oxs'){ const el=document.querySelector('#stQ .stOpt[data-k="'+(q.truth?0:1)+'"]'); if(el) return {k:'opt', p:at(el)}; }
  const objOpts = Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object' && !q.so;
  if(objOpts){ const k=q.opts.findIndex(o=>o.en===q.w.en), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]'); if(el) return {k:'opt', p:at(el)}; }
  if(q.so){ const k=q.opts.indexOf(q.ans), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]'); if(el) return {k:'opt', p:at(el)}; }
  return {k:'auto', t:q.t}; }"""

async def tap(pg, p):
    await pg.touchscreen.tap(p["x"], p["y"])

async def tap_sel(pg, sel, timeout=8000):
    """보이는 단추를 진짜 터치 (locator.tap = 터치 이벤트)"""
    loc = pg.locator(sel).first
    await loc.wait_for(state="visible", timeout=timeout)
    await loc.scroll_into_view_if_needed()
    await loc.tap()

async def to_lesson(pg):
    """시작 화면 「게임 시작」 → 「📚 Daily 30」 → Stage 동그라미 → 「★1 배우기」 (모두 진짜 터치)"""
    await tap_sel(pg, "#btnGo")
    await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
    await pg.wait_for_timeout(300)
    await tap_sel(pg, "#selRule [data-v='daily']")
    await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
    await pg.wait_for_timeout(600)
    dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
    await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
    await pg.wait_for_timeout(300)
    await pg.locator(dot).tap(force=True)        # 동그라미가 통통 튀어서 force (누름은 진짜 터치)
    go = f"#stPop [data-act='go'][data-i='{STG_I}']"
    await pg.wait_for_selector(go, timeout=5000)
    lbl = (await pg.inner_text(go)).strip()
    await pg.locator(go).tap()
    await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
    await pg.wait_for_timeout(500)
    return lbl

async def play_to_target(pg, min_i, cnt):
    """「한 번 더」가 되는 고르기 문제(U.i >= min_i)까지 진짜 터치로 맞히며 감"""
    for step in range(300):
        if await pg.evaluate(IS_T2, min_i):
            await pg.wait_for_timeout(250)          # 문제를 읽는 시간
            if await pg.evaluate(IS_T2, min_i): return True
        pl = await pg.evaluate(PLAN, "")
        if pl["k"] in ("done", "away", "none"): return False
        if pl.get("p"):
            await tap(pg, pl["p"]); cnt["tap"] += 1
        else:
            await pg.evaluate("()=>window.__solve(false)"); cnt["auto"] += 1
        await pg.wait_for_timeout(1100 if pl["k"] == "opt" else 150 if pl["k"] in ("next", "intro", "intro-pick", "tile", "check") else 80)
    return False

async def come_back(pg, how, cnt):
    """[뒤로] history.back → 앞으로 · [닫기] 새로 고침 → 첫 화면 「이어서 하기」 진짜 터치. 돌려줌 = 어떻게 돌아왔나"""
    if how == "back":
        await pg.go_back(); await pg.wait_for_timeout(600)
        await pg.go_forward(); await settle(pg, 900)
    else:
        await pg.reload(); await settle(pg, 900)
    if await pg.evaluate("()=>typeof StudyUI!=='undefined' && (StudyUI.qs||[]).length>0 && document.getElementById('scStudy').classList.contains('on') && document.getElementById('stLesson').style.display!=='none'"):
        return "그대로(페이지가 안 꺼짐)"
    if await pg.locator("#btnNewsOk").is_visible():
        await tap_sel(pg, "#btnNewsOk"); cnt["tap"] += 1; await pg.wait_for_timeout(300)
    await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)   # 새 페이지에 도우미 다시 (못 누르는 문제만)
    sub = (await pg.inner_text("#btnResume")).replace("\n", " ").strip() if await pg.locator("#btnResume").is_visible() else ""
    await tap_sel(pg, "#btnResume"); cnt["tap"] += 1
    await pg.wait_for_function("()=>document.getElementById('stLesson') && document.getElementById('stLesson').style.display!=='none' && (StudyUI.qs||[]).length>0", timeout=10000)
    await pg.wait_for_timeout(500)
    return "이어서 하기 「" + sub[:40] + "」"

async def main():
    errs = []; oops = []; res = []; cnt = {"tap": 0, "auto": 0}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, timezone_id="Asia/Seoul", locale="ko-KR")
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await pg.route("**/*", route); await pg.goto(ORIGIN + "nf.html")     # 앞 페이지 하나 (뒤로 단추로 갈 곳)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            await pg.evaluate("()=>{ const s=Study.load(); s.book='g12'; s.set='basic'; Study.save(); }")   # G1-2 책을 고른 아이
            lbl = await to_lesson(pg)
            s = await pg.evaluate(ST)
            print(f"준비: 「{lbl}」 → 문제 {s['n']}개 · 첫 문제 {s['t']}")
            min_i = 0
            for how in HOWS:
                if not await play_to_target(pg, min_i, cnt):
                    oops.append(f"[{NAME[how]}] 「한 번 더」가 되는 고르기 문제를 못 만남"); break
                before = await pg.evaluate(ST)
                pl = await pg.evaluate(PLAN, "wrong")
                if pl["k"] != "opt": oops.append(f"[{NAME[how]}] 틀린 보기를 못 찾음"); break
                await tap(pg, pl["p"]); cnt["tap"] += 1                     # ① 틀린 보기 진짜 터치
                await pg.wait_for_timeout(400)
                mid = await pg.evaluate(ST)
                print(f"[{NAME[how]}] 문제 {before['i']}번 {before['t']} 「{before['en']}」 — 틀린 보기 「{pl['pick']}」 터치")
                print(f"   ① 틀림 뒤   : 두 번째 시도={mid['t2']} · 틀림 {before['wrong']}→{mid['wrong']} · 처음 틀림 {before['fw']}→{mid['fw']} · 한 번에 맞힘 {mid['first']} · 흐린 보기 {mid['tried']} · 「{mid['foot']}」")
                if not mid["t2"] or mid["i"] != before["i"]:
                    oops.append(f"[{NAME[how]}] 「한 번 더」가 안 나옴 ({mid['foot']})"); break
                back = await come_back(pg, how, cnt)                          # ② 나갔다 ③ 다시 들어옴
                after = await pg.evaluate(ST)
                print(f"   ③ 다시 들어옴({back}): 문제 {after['i']}번 「{after['en']}」 · 두 번째 시도={after['t2']} · 틀림 {after['wrong']} · 처음 틀림 {after['fw']} · 한 번에 맞힘 {after['first']} · 흐린 보기 {after['tried']} · 「{after['foot']}」")
                same = after["i"] == before["i"] and after["en"] == before["en"]
                fin = None
                if same and not after["locked"]:
                    pr = await pg.evaluate(PLAN, "right")
                    if pr["k"] == "opt":
                        await tap(pg, pr["p"]); cnt["tap"] += 1               # ④ 정답 보기 진짜 터치
                        await pg.wait_for_timeout(300)
                        fin = await pg.evaluate(ST)
                        print(f"   ④ 정답 터치 : 한 번에 맞힘 {before['first']}→{fin['first']} · 맞힘 {before['nOk']}→{fin['nOk']} · 틀림 {fin['wrong']} · 처음 틀림 {fin['fw']} · 한 번에 맞힘% {fin['acc1']}")
                        await pg.wait_for_timeout(1100)                       # 저절로 다음 문제
                why = []
                if same and not after["t2"]: why.append("두 번째 시도가 처음 시도로 돌아감")
                if after["wrong"] < mid["wrong"]: why.append(f"틀림 {mid['wrong']}→{after['wrong']}")
                if after["fw"] < mid["fw"]: why.append(f"처음 틀림 {mid['fw']}→{after['fw']}")
                if fin and fin["first"] > before["first"]: why.append(f"한 번에 맞힘 {before['first']}→{fin['first']}")
                res.append(dict(how=how, why=why, back=back, same=same))
                if not same: print(f"   (다시 들어오니 다른 문제 — {before['i']}번 → {after['i']}번)")
                min_i = (await pg.evaluate("()=>StudyUI.i")) + 2
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()
    re = real_errs(errs)
    print("errs", re[:5])
    print(f"진짜 터치 {cnt['tap']}번 · SOLVE {cnt['auto']}번(진짜로 누를 곳을 못 찾은 문제만)")
    bad = [r for r in res if r["why"]]
    if bad:
        print("BAD 「한 번 더」(처음 틀림) 뒤 " + " / ".join(f"[{NAME[r['how']]}] → 이어 하기 하면 틀린 것이 지워짐 ({' · '.join(r['why'])})" for r in bad)
              + " — try2() 가 저장을 안 해서 문제를 보여 줄 때의 옛 상태가 나옴 · 실제론 한 번 틀렸는데 「한 번에 맞힘」으로 셈")
        sys.exit(1)
    if oops or len(res) < len(HOWS):
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "나가기 시험을 다 못 함")
        sys.exit(2)
    print("OK 「한 번 더」 뒤 " + " · ".join(NAME[r["how"]] for r in res) + " → 이어 하기 해도 그 문제는 두 번째 시도 · 틀림·처음 틀림 그대로 · 한 번에 맞힘 안 오름")
    sys.exit(0)

asyncio.run(main())
