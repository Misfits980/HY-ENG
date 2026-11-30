"""(audit 1차 · v742) ⚔️ 도전장 판을 ✕ 로 그만두면, 다음에 하는 보통 Stage 가 「도전장 결과」로 끝나는지 보는 재현 시험

무엇을 보나
  1) 첫 화면 「⚔️ 도전장이 왔어요!」 알약을 눌러 받은 도전장 창을 열고 「도전!」 을 누른다 (친구 = G3-4 Stage 2)
  2) 도전장 문제 3개를 진짜로 눌러 푼 뒤 ✕ (#stQuit) 로 그만둔다
  3) 길 화면에서 내 책(G1-2) Stage 1 동그라미 → 「시작」 을 눌러 보통 Stage 를 끝까지 푼다
     (보기 고르기·OX·다음 단추는 page.click 으로 진짜 누름 · 줄 세우기·글자 맞추기·끌기 같은 몇 가지만 SOLVE 로)
  4) 끝 화면이 보통 Stage 끝 화면인지, Stage 1 별(lv)이 1 이상인지, 친구에게 duelDone 결과가 안 가는지,
     시트로 보통 공부 「끝까지 함」 줄이 가는지, 이어 하기(CUR)가 지워졌는지 본다
  서버(구글 시트)는 페이지 안에서 Online.submit 을 바꿔치기한 가짜(duelBox·duelDone·duelFriends) — 진짜 서버에는 요청 안 함

버그가 있으면
  「BAD ...」 줄에 — 끝 화면이 「🏆 이겼어요! ⚔️ G3-4 Stage 2 … VS …」 로 나옴 · Stage 1 별 0 그대로 ·
  duelDone 이 친구에게 감 · 보통 Stage 기록 줄 없음 · 이어 하기 안 지워짐 — 가 찍히고 exit 1
고쳐지면 「OK ...」 한 줄 · exit 0
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

# 가짜 시트 서버 (페이지 안) — 받은 도전장 1장 · 보낸 기록은 window._posts 에
MOCK = """(row)=>{ window._posts=[]; Online.on=()=>true;
  try{ Tag.get=()=>'0006'; Tag.pad=()=>false; }catch(e){}
  try{ document.getElementById('nick').value='가온'; }catch(e){}
  const S={rows:[row]};
  Online.submit=o=>{ window._posts.push(JSON.parse(JSON.stringify(o))); const v=17;
    if(o.type==='duelBox') return Promise.resolve({ok:true, v, inbox:S.rows.filter(r=>r.st==='wait'), sent:[], got:S.rows.filter(r=>r.st!=='wait')});
    if(o.type==='duelDone'){ const r=S.rows.find(x=>x.id===o.id); if(r) Object.assign(r, {tsc:o.sc, ttot:o.tot, tms:o.ms, st:'done', dat:Date.now()}); return Promise.resolve({ok:true, v}); }
    if(o.type==='duelFriends') return Promise.resolve({ok:true, v, list:[]});
    return Promise.resolve({ok:true, v}); };
  try{ FB.inc=()=>Promise.resolve(true); FB.set=()=>Promise.resolve(true); }catch(e){}
  Duel.sv=0; Duel._bT=0; Duel.fr=null; }"""

# 지금 문제에서 「다음에 누를 것」 하나를 골라 표시(data-hyc)해 준다 — 진짜 누름은 파이썬 page.click
PLAN = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  document.querySelectorAll('[data-hyc]').forEach(e=>e.removeAttribute('data-hyc'));
  const tag=el=>{ if(!el) return null; el.setAttribute('data-hyc','1'); return '[data-hyc="1"]'; };
  if(U._brk || U.locked) return {k:'next', s:tag(document.getElementById('stCheck'))};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro' && !q.hd) return {k:'intro', s:tag(document.getElementById('stCheck'))};
  let k=null, root=document;
  if(q.so){ k=q.opts.indexOf(q.ans); root=document.getElementById('stQ'); }
  else if(q.t==='blend') k=q.opts.indexOf(q.mid);
  else if(q.t==='sentp') k=q.opts.indexOf(q.form);
  else if(q.t==='past') k=q.opts.indexOf(q.w.en);
  else if(q.t==='find'){ k=q.toks.findIndex(o=>o.ok); root=document.getElementById('stQ'); }
  else if(['order','kdict','match','drag','spell','dict','intro'].indexOf(q.t)<0) k=(q.t==='ox'||q.t==='oxs') ? (q.truth?0:1) : (q.opts||[]).findIndex(o=>o.en===q.w.en);
  if(k==null || k<0) return {k:'auto', t:q.t};
  const el=root && root.querySelector('.stOpt[data-k="'+k+'"]');
  return el ? {k:'tap', t:q.t, s:tag(el)} : {k:'auto', t:q.t}; }"""

async def play(pg, answers=None, cap=500):
    """문제를 푼다 — answers 개수만큼 답하면 멈춤(None = 끝 화면까지). 돌려줌: (진짜 누름 수, SOLVE 수, 답한 수, 마지막 상태)"""
    taps = auto = ans = 0; last = None
    for _ in range(cap):
        p = await pg.evaluate(PLAN); last = p["k"]
        if p["k"] in ("done", "away", "none"): break
        if answers is not None and ans >= answers and p["k"] != "next": break
        if p["k"] in ("tap", "auto"): ans += 1
        if p.get("s"):
            try:
                await pg.click(p["s"], timeout=3000); taps += 1
            except Exception:
                await pg.evaluate("()=>window.__solve(false)"); auto += 1
        else:
            r = await pg.evaluate("()=>window.__solve(false)"); auto += 1
            if r == "drag": await pg.wait_for_timeout(450)
        await pg.wait_for_timeout(40)
    return taps, auto, ans, last

async def main():
    bad = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감; errs = []
        try:
            pg = await br.new_page(viewport={"width": 390, "height": 844})
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            # 받은 도전장 1장 (지어낸 친구 「별이」 · G3-4 Stage 2 · 친구 점수 3/20)
            row = await pg.evaluate("""()=>{ const L=Study.lessons('elem'); return {id:'dq1', from:'#0007', to:'#0006', fnick:'별이', tnick:'가온', set:'elem', n:L[1].n,
                seed:24680, fsc:3, ftot:20, fms:90000, label:Duel.label('elem', L[1].n), st:'wait', at:Date.now()}; }""")
            await pg.evaluate(MOCK, row)
            await pg.evaluate("()=>Duel.poll(true)"); await pg.wait_for_timeout(400)

            # ① 첫 화면 ⚔️ 알약 → 받은 도전장 창 → 도전!
            await pg.click("#btnDuel", timeout=5000)
            await pg.wait_for_selector("#duelMt [data-go='dq1']", timeout=5000)
            await pg.click("#duelMt [data-go='dq1']")
            await pg.wait_for_function("()=>!!StudyUI.duel && document.getElementById('stLesson').style.display!=='none'", timeout=15000)
            await pg.wait_for_timeout(300)
            r0 = await pg.evaluate("()=>({set:StudyUI.set, back:StudyUI._dBack, n:StudyUI.qs.length, label:StudyUI.duel.label})")
            print("① 도전장 판 시작", r0)

            # ② 3문제 풀고 ✕
            t1 = await play(pg, answers=3)
            print("② 도전장 3문제 (진짜 누름, SOLVE, 답, 끝 상태)", t1)
            await pg.click("#stQuit"); await pg.wait_for_timeout(500)
            r1 = await pg.evaluate("()=>({path:document.getElementById('stPath').style.display!=='none', duel:!!StudyUI.duel, set:StudyUI.set, back:StudyUI._dBack, book:StudyUI.book})")
            print("   ✕ 뒤", r1)
            mark = await pg.evaluate("()=>window._posts.length")

            # ③ 길 화면에서 내 책 Stage 1 → 시작 → 끝까지
            b0 = await pg.evaluate("()=>{ const L=Study.lessons('basic'); return {lv:Study.lv('basic', L[0].n), gems:Wallet.gems(), town:Study.townN()}; }")
            await pg.click("#stPath .stDot[data-s='basic'][data-i='0']", timeout=5000, force=True)   # 📌 지금 할 Stage 동그라미는 계속 통통 튀어서(애니메이션) 「멈춤」 기다림은 건너뜀 — 누름은 진짜 마우스
            await pg.wait_for_selector("#stPop [data-act='go'][data-i='0']", timeout=5000)
            await pg.click("#stPop [data-act='go'][data-i='0']")
            await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
            r2 = await pg.evaluate("()=>({set:StudyUI.set, stage:Study.stageNo(StudyUI.set, StudyUI.les.n), duelLeft:!!StudyUI.duel, n:StudyUI.qs.length})")
            print("③ 보통 Stage 시작", r2)
            t2 = await play(pg)
            await pg.wait_for_timeout(1200)
            a = await pg.evaluate("""()=>{ const L=Study.lessons('basic'); return {lv:Study.lv('basic', L[0].n), gems:Wallet.gems(), town:Study.townN(),
                done:(document.getElementById('stDoneIn').innerText||'').replace(/\\s+/g,' ').slice(0,90), first:StudyUI.first, total:StudyUI.total,
                cur:!!StudyUI.getCur(), duel:!!StudyUI.duel}; }""")
            posts = await pg.evaluate("(m)=>window._posts.slice(m).map(o=>({type:o.type||'', rule:o.rule||'', end:o.end||'', clear:o.clear, set:o.set||'', sc:o.sc}))", mark)
            print("   풀이 (진짜 누름, SOLVE, 답, 끝 상태)", t2)
            print("   전", b0, "→ 후", {k: a[k] for k in ("lv", "gems", "town", "cur", "duel")})
            print("   끝 화면", a["done"], "·", a["first"], "/", a["total"])
            print("   ✕ 뒤 서버로 간 것", json.dumps(posts, ensure_ascii=False)[:400])

            finished = t2[3] == "done"
            if not finished: bad.append(f"보통 Stage 를 끝까지 못 풂(시험 문제일 수 있음) 끝 상태={t2[3]}")
            if r1["duel"]: print("   (까닭) ✕ 로 그만둔 뒤에도 StudyUI.duel 이 남아 있음")
            if "VS" in a["done"] or "이겼어요" in a["done"] or "졌어요" in a["done"] or "비겼어요" in a["done"]:
                bad.append("보통 Stage 1 을 다 풀었는데 끝 화면이 도전장 결과: " + a["done"][:60])
            if a["lv"] < 1: bad.append(f"Stage 1 별 lv {b0['lv']}→{a['lv']} (안 올라감)")
            dd = [x for x in posts if x["type"] == "duelDone"]
            if dd: bad.append(f"✕ 로 그만둔 도전장의 결과(duelDone sc={dd[0]['sc']})가 친구에게 감")
            if not any(x["type"] == "" and x["rule"].startswith("study") and x["end"] == "clear" for x in posts): bad.append("보통 Stage 「끝까지 함」 기록 줄이 시트로 안 감")
            if a["cur"]: bad.append("이어 하기(CUR)가 안 지워짐")
        finally:
            await br.close()
    e = real_errs(errs)
    print("errs", e[:3])
    if bad:
        print("BAD ⚔️ 도전장 ✕ 뒤 보통 Stage 가 도전장 판으로 끝남 — " + " · ".join(bad))
        sys.exit(1)
    print("OK ⚔️ 도전장을 ✕ 로 그만둬도 다음 보통 Stage 는 보통 끝 화면·별·기록이 남음")
    sys.exit(0)

asyncio.run(main())
