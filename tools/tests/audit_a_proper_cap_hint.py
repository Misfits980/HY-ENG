"""(audit 1차 · v742) 🔠 빈칸 정답이 고유명사(Chinese · English · June · Easter · Rome …)일 때 보기 4개 중 대문자가 정답 하나뿐인지 보는 재현 시험

무엇을 보나
  ① 진짜 화면 — G3-4 Stage 4-1(chinese · english 가 든 Stage)의 ★1 을 어제 끝낸 아이(저장만 evaluate 로 넣음)가
     길 화면 Stage 동그라미 → 「✅ ★2 확인 시작」 을 누르고, 문제를 진짜로 눌러 풀어 가다가
     chinese/english 가 정답인 「📝 빈칸에 들어갈 단어는?」 문제에 닿으면 화면 보기 4개의 글자를 읽는다.
     (★2 확인은 문제 모양을 무작위로 골라서 빈칸 문제가 아니면 ✕ 로 나가 다시 시작 — 아이도 할 수 있는 조작)
     그 화면에서 「대문자로 시작하는 보기」 하나만 진짜로 눌러(뜻·문장은 안 봄) 맞힘이 되는지도 본다.
  ② 숫자 — 모든 책에서 정답이 고유명사(PROPER)인 빈칸 문제를 만든다:
       ★2 확인·📝 시험 빈칸(Study.paperQ 'sent' · 'sent2' = strictOpts) · ★1 배우기 빈칸(Study._q 'sent') ·
       ★2/★3 판(Study._bt — 대화 빈칸 talk 포함)
     그중 「대문자로 시작하는 보기가 딱 하나 = 정답」 인 문제가 몇 개인지 센다(고쳐지면 0).
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD ...」 줄에 — 화면: 「My cousin is learning ___ at school.」 보기 「paper | child | Chinese | student」 처럼 대문자 보기가 정답 하나뿐 ·
  대문자 보기만 눌러도 맞힘 · 숫자: 「대문자 보기 1개 = 정답 312/330 (95%)」 — 가 찍히고 exit 1
고쳐지면 「OK ...」 한 줄 · exit 0  (시험 준비가 안 되면 exit 2)
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

SET, STG_I = "elem", 12          # G3-4 Stage 4-1 (lessons('elem')[12]) — chinese · english 가 듦
TGTS = ["chinese", "english"]     # 이 Stage 의 고유명사 단어

# 지금 문제에서 「다음에 누를 것」 하나를 골라 표시(data-hyc) — 누름은 파이썬 page.click (진짜 마우스)
PLAN = """(tg)=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  document.querySelectorAll('[data-hyc]').forEach(e=>e.removeAttribute('data-hyc'));
  const tag=el=>{ if(!el) return null; el.setAttribute('data-hyc','1'); return '[data-hyc="1"]'; };
  if(U._brk || U.locked) return {k:'next', s:tag(document.getElementById('stCheck'))};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro') return {k:'intro', s:tag(document.getElementById('stCheck'))};
  if((q.t==='sent' || q.t==='sent2' || q.t==='talk') && q.w && tg.indexOf(q.w.en)>=0) return {k:'target', i:U.i};
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||'';
    if(got.length>=q.w.en.length) return {k:'check', s:tag(document.getElementById('stCheck'))};
    const c=q.w.en[got.length], el=[...document.querySelectorAll('#stQ .stTile')].find(b=>!b.disabled && b.textContent===c);
    return el ? {k:'tile', s:tag(el)} : {k:'auto', t:q.t}; }
  if(q.so){ const k=q.opts.indexOf(q.ans), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]'); return el ? {k:'tap', t:q.t, s:tag(el)} : {k:'auto', t:q.t}; }
  const k=(q.opts||[]).findIndex(o=>o && o.en===q.w.en), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  return el ? {k:'tap', t:q.t, s:tag(el)} : {k:'auto', t:q.t}; }"""

# ② 숫자 — 정답이 고유명사인 빈칸 문제를 많이 만들어 「대문자 보기 1개 = 정답」 을 센다
COUNT = """()=>{ const cap=o=>/^[A-Z]/.test(dispEn(o && o.en!=null ? o.en : o)), src={}, ex=[], per={};
  const see=(name, q, set)=>{ if(!q || !q.opts || !q.w || !isProper(q.w.en)) return; if(['sent','sent2','talk'].indexOf(q.t)<0) return;
    const S=src[name]=src[name]||{n:0, hint:0}; S.n++;
    const C=q.opts.filter(cap); if(C.length===1 && (C[0].en||C[0])===q.w.en){ S.hint++; per[q.w.en]=(per[q.w.en]||0)+1;
      if(ex.length<8 && !ex.some(e=>e.indexOf(' '+q.w.en+' ')>=0)){ const blank=q.t==='talk' ? q.tk.pre+'___'+q.tk.post : q.t==='sent2' ? q.sts[0].pre+'___'+q.sts[0].post : q.st.pre+'___'+q.st.post;
        ex.push(set+' ['+name+'] '+q.w.en+' 「'+blank.trim()+'」 '+q.opts.map(o=>dispEn(o.en)).join(' | ')); } } };
  for(const s of Study.SETS){ if(Study.isKid(s)) continue; const done={};
    Study.lessons(s).forEach((x,i)=>{ const P=x.ws.filter(w=>isProper(w.en) && !done[w.en]); if(!P.length) return; P.forEach(w=>done[w.en]=1);
      const own=x.ws.map(w=>w.en);
      P.forEach(w=>{ for(let k=0;k<4;k++){ see('★2확인 sent', Study.paperQ('sent', w.en, s, own), s); see('★1 sent', Study._q('sent', w, s, x.ws), s); }
        for(let k=0;k<3;k++) see('시험 sent2', Study.paperQ('sent2', w.en, s, own), s); });
      for(let k=0;k<2;k++){ let qs=[]; try{ qs=Study._bt(s, i, 2)||[]; }catch(e){} qs.forEach(q=>see('★2/★3판 '+q.t, q, s)); } }); }
  Study.setTier(0);
  let n=0, hint=0; Object.values(src).forEach(S=>{ n+=S.n; hint+=S.hint; });
  return {n, hint, src, ex, words:Object.keys(per).length, top:Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,8).map(a=>a[0]+' '+a[1])}; }"""

async def to_target(pg, cap=200):
    """chinese/english 빈칸 문제까지 진짜로 눌러 푼다 — 돌려줌: (마지막 상태, 진짜 누름 수, SOLVE 수)"""
    taps = auto = 0; last = None
    for _ in range(cap):
        p = await pg.evaluate(PLAN, TGTS); last = p["k"]
        if p["k"] in ("done", "away", "none", "target"): break
        if p.get("s"):
            try:
                await pg.click(p["s"], timeout=3000); taps += 1
            except Exception:
                await pg.evaluate("()=>window.__solve(false)"); auto += 1
        else:
            await pg.evaluate("()=>window.__solve(false)"); auto += 1
        await pg.wait_for_timeout(60)
    return last, taps, auto

async def main():
    bad = []; oops = []; errs = []; notes = []   # oops = 시험 준비가 안 된 것 (버그 아님)
    num = None; seen = None; hint_seen = None
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            pg = await br.new_page(viewport={"width": 800, "height": 1280})   # 갤럭시 탭 정도
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            # 준비: 소리 나는 기기로(헤드리스 크롬은 목소리가 없어 듣기 문제가 글자 문제로 바뀜) · 사전·대화 데이터 기다림
            await pg.evaluate("()=>{ Voice.canListen=()=>true; try{ Online.on=()=>false; }catch(e){} }")
            for _ in range(80):
                if await pg.evaluate("()=>{ try{ return [1,2,3].every(b=>DexData.st[b]==='ok') && Object.keys(BEX).length>0 && Object.keys(TALK).length>0; }catch(e){ return false; } }"): break
                await pg.wait_for_timeout(500)

            # 준비: ★1 을 어제 끝낸 G3-4 아이 (Stage 1-1~4-1 ★1 · 4-1 은 ★2 확인 아직 · 단어는 어제 배움) → 공부 화면 열기
            info = await pg.evaluate("""([set, i])=>{ const L=Study.lessons(set), x=L[i], s=Study.load(), k=Study.key(set, x.n), y=Study.today()-1;
                s.book=Study.bookOf(set); s.set=set; s.lv=s.lv||{}; s.ck=s.ck||{}; s.d1=s.d1||{}; s.seen=s.seen||{}; s.sd=s.sd||{};
                L.slice(0, i+1).forEach(z=>{ s.lv[Study.key(set,z.n)]=1; s.ck[Study.key(set,z.n)]=1; z.ws.forEach(w=>{ s.seen[w.en]=1; s.sd[w.en]=y; }); });
                delete s.ck[k]; s.d1[k]=y; (s.last=s.last||{})[set]=x.n; Study.save(); StudyUI.open();
                return {stage:Study.stageNo(set, x.n), words:x.ws.map(w=>w.en).join(','), tier:Study.tierOf(set, x.n), book:s.book}; }""", [SET, STG_I])
            await pg.wait_for_timeout(1500)

            # ── ② 숫자 (먼저 — 빠름) ──
            num = await pg.evaluate(COUNT)
            print(f"② 숫자 — 정답이 고유명사인 빈칸 문제 {num['n']}개 중 「대문자 보기 1개 = 정답」 {num['hint']}개"
                  + (f" ({round(100*num['hint']/num['n'])}%)" if num['n'] else "") + f" · 단어 {num['words']}개")
            for k, S in sorted(num["src"].items()):
                print(f"   {k:14s} {S['hint']:4d}/{S['n']:<4d}")
            print("   많이 나온 단어:", " · ".join(num["top"]))
            for e in num["ex"]: print("   예:", e)
            if num["n"] < 300: oops.append(f"고유명사 빈칸 문제를 {num['n']}개밖에 못 만듦(300개 목표)")
            if num["hint"]: bad.append(f"숫자: 고유명사 빈칸 {num['n']}개 중 {num['hint']}개({round(100*num['hint']/max(1,num['n']))}%)는 대문자 보기가 정답 하나뿐")

            # ── ① 진짜 화면: G3-4 Stage 4-1 ★2 확인 ──
            print("① 진짜 화면 — G3-4 Stage", info["stage"], "단어", info["words"], "· tier", info["tier"], "(4 = ★2 확인)")
            if info["tier"] != 4: oops.append(f"★2 확인 상태가 아님(tier {info['tier']})")
            tries = 0; met = 0; ready = info["tier"] == 4
            for att in range(1, 31):
                if not ready: break
                tries = att
                dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
                await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)   # 길 화면을 손가락으로 내려 보는 대신
                await pg.wait_for_timeout(250)
                await pg.click(dot, timeout=5000, force=True)   # 동그라미가 통통 튀어서 force (누름은 진짜 마우스)
                await pg.wait_for_selector(f"#stPop [data-act='go'][data-i='{STG_I}']", timeout=5000)
                lbl = (await pg.inner_text(f"#stPop [data-act='go'][data-i='{STG_I}']")).strip()
                await pg.click(f"#stPop [data-act='go'][data-i='{STG_I}']")
                await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
                has = await pg.evaluate("(tg)=>({tier:StudyUI.tier, ts:StudyUI.qs.filter(q=>q.w && tg.indexOf(q.w.en)>=0 && q.t!=='intro').map(q=>q.w.en+':'+q.t)})", TGTS)
                if has["tier"] != 4:
                    oops.append(f"「{lbl}」 눌렀는데 ★2 확인 판이 아님(tier {has['tier']})"); ready = False; break
                if not any(t.split(":")[1] in ("sent", "sent2", "talk") for t in has["ts"]):
                    await pg.click("#stQuit"); await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=8000)
                    continue
                last, taps, auto = await to_target(pg)
                if last != "target":
                    print(f"   시도 {att}: 고유명사 빈칸 문제 전에 끝남({last})"); await pg.click("#stQuit"); continue
                met += 1
                await pg.wait_for_timeout(1500)   # 앞 문제 맞힘 그림(칼 휘두르기)이 문장을 덮고 있다가 걷힐 때까지
                scr = await pg.evaluate("""()=>{ const q=StudyUI.qs[StudyUI.i]||{}; const b=[...document.querySelectorAll('#stQ .stOpt')];
                    return {ans:q.w ? q.w.en : '', t:q.t, kind:((document.querySelector('#stQ .stKind')||{}).textContent||'').trim(),
                      sent:((document.querySelector('#stQ .stSent, #stQ .stTalk')||{}).textContent||'').trim(),
                      opts:b.map(x=>x.textContent.trim()), caps:b.map((x,k)=>/^[A-Z]/.test(x.textContent.trim()) ? k : -1).filter(k=>k>=0),
                      tt:b.map(x=>getComputedStyle(x).textTransform), first:StudyUI.first}; }""")
                capn = len(scr["caps"])
                print(f"   시도 {att}: 「{lbl}」 → 진짜 누름 {taps} · SOLVE {auto} → [{scr['t']}] 정답 {scr['ans']} · 「{scr['sent']}」 보기 {scr['opts']} · 대문자 보기 {capn}개 (글자 꾸밈 {set(scr['tt'])})")
                if seen is None: seen = dict(scr, att=att)
                if capn == 1:
                    k = scr["caps"][0]
                    await pg.screenshot(path=OUT + "audit_a_proper_cap_hint.png")   # 보기 4개 중 대문자 하나 화면
                    await pg.click(f"#stQ .stOpt[data-k='{k}']")   # 뜻·문장은 안 보고 「대문자 보기」 만 누른다
                    await pg.wait_for_timeout(500)
                    res = await pg.evaluate("""(k)=>{ const b=[...document.querySelectorAll('#stQ .stOpt')]; return {first:StudyUI.first, cls:(b[k]||{}).className||'',
                        u:((document.querySelector('#stQ .stSent u, #stQ .stTalk u')||{}).className||'')}; }""", k)
                    hint_seen = dict(scr, att=att, after=res, picked=scr["opts"][k])
                    print(f"   대문자 보기 「{scr['opts'][k]}」 누름 → 맞힌 수 {scr['first']} → {res['first']} · 보기 모양 「{res['cls']}」 · 빈칸 「{res['u']}」")
                    break
                # 대문자 보기가 둘 이상(english 가 오답으로 같이 나옴 등) — 이번엔 힌트 아님 → 나가서 다시
                await pg.click("#stQuit")
                try: await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=8000)
                except Exception: pass
                if met >= 6: break
            if hint_seen:
                a = hint_seen["after"]; right = (a["first"] or 0) > (hint_seen["first"] or 0) or " ok" in (" " + a["cls"]) or a["u"] == "ok"
                bad.append(f"화면: ★2 확인 「{hint_seen['sent']}」 보기 {' | '.join(hint_seen['opts'])} — 대문자 보기는 정답 {hint_seen['picked']} 하나뿐"
                           + (f" · 뜻 안 보고 대문자 보기만 눌러도 맞힘(맞힌 수 {hint_seen['first']}→{a['first']})" if right else ""))
            elif met:
                print(f"   (참고) 고유명사 빈칸 화면을 {met}번 봤는데 대문자 보기가 하나뿐인 화면은 없었음")
            else:
                notes.append(f"{tries}번 시작해도 chinese/english 가 빈칸 문제로 안 나옴 — 화면 확인은 못 함")
        finally:
            await br.close()
    e = real_errs(errs)
    print("errs", e[:3])
    for n in notes: print("(참고)", n)
    if oops: print("(시험 준비 문제 — 버그 판정과 별개)", " · ".join(oops))
    if bad:
        print("BAD 🔠 고유명사 빈칸 보기에서 대문자 보기가 정답 하나뿐(뜻 몰라도 대문자만 누르면 맞음) — " + " · ".join(bad))
        sys.exit(1)
    if oops:
        print("시험을 끝까지 못 함 — OK 로 보지 않음"); sys.exit(2)
    print(f"OK 🔠 고유명사 빈칸 {num['n'] if num else 0}개에서 대문자 보기가 정답 하나뿐인 문제 없음" + (" · 화면 보기도 같은 꼴" if seen else " · (화면에서는 고유명사 빈칸이 안 나옴)"))
    sys.exit(0)

asyncio.run(main())
