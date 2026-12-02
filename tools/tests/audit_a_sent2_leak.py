"""(audit 1차 · v742) 📝 「두 빈칸에 똑같이 들어갈 단어」(sent2) 예문에 답이 또 보이거나, 낱말 조각(Self-___)이 빈칸이 되는지 보는 재현 시험

무엇을 보나
  휴대폰(390×844 · 진짜 터치)에서 Daily 30 → 중등 책을 연다. 준비로만 evaluate 를 씀(중등 voca 1 을 고른 저장 넣기 ·
  막힌 수업 서버 안 기다림 · 화면에서 누를 곳의 좌표 읽기 · 판에 어떤 문제가 들었는지 읽기).
  ① 「중등 voca 1」 Stage 38 「마지막 시험」(🚩 · fare 가 든 판)을 진짜 터치로 연다(줄 → 「⏱ 마지막 시험 시작」).
     이번 판에 fare 의 「두 빈칸」 문제가 들었고 그 두 문장 중에 답이 보이는 것이 있으면, 앞 문제들을 정답 보기 진짜 터치로 풀어 그 문제까지 간다.
     (없으면 ✕ 로 나갔다가 다시 시작 — 문제는 판마다 섞여서 C 문제 5개에 fare 가 들 때만 나옴)
     그 문제 화면의 두 문장(빈칸 앞·뒤 글자)에 fare 가 또 보이는지 읽고, 화면에 보인 그 낱말 보기를 터치해 맞는지 본다.
  ② 책 고르기(▾) → 「중등 단어」 로 바꿔 Stage 23 「마지막 시험」(discipline)에서 같은 것 — 「Self-___」(붙임표 뒤 낱말 조각이 빈칸)이 화면에 나오는지.
  ③ (덧붙임 · 전수) 모든 책 Stage 단어의 예문 목록(sentsOf = 🚩 C 두 빈칸 · B 문장 빈칸 · 💜 심화 · 📄 시험지가 쓰는 것)에서
     빈칸 앞뒤에 답 낱말이 또 있는 것 · 빈칸 앞이 「-」로 끝나거나 뒤가 「-」로 시작하는 것을 센다.
     (sentOf 는 v337 「한 번만 나오는 예문만」 · v289 「붙임표·' 에 붙은 자리 건너뛰기」를 하는데 sentsOf 는 \\b 만 씀)
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD 두 빈칸 문제 화면에 답이 또 보임 …」(예: The train ___ was cheaper than the bus fare last weekend. → 보인 fare 를 누르니 정답) 이 찍히고 exit 1
  (전수에서 답 또 보임 N개 · 붙임표 조각 M개 와 예문도 같이 찍힘)
고쳐지면 「OK …」 한 줄 · exit 0  (화면·전수 모두 0건 — fare 는 남는 예문이 1개라 두 빈칸 문제가 안 나옴)
시험 준비가 안 되면(화면을 못 엶 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json, time
from playwright.async_api import async_playwright

TARGETS = [("mv0", "fare"), ("mid", "discipline")]   # (책 안 세트, 단어) — 둘 다 「마지막 시험」(🚩) 판에 든 단어
TRIES = 30                                            # 판을 다시 열어 볼 횟수 (한 번에 그 단어 두 빈칸이 들 확률 ≈ 22% · 24%)

# 빈칸 앞(pre)·뒤(post) 글자에서 답이 또 보이나 / 낱말 조각인가 — 화면 글자·문제 자료 둘 다 이 규칙으로
LEAK_JS = """const LEAK=(pre, post, en)=>{ const esc=String(en).replace(/[.*+?^${}()|[\\]\\\\]/g,"\\\\$&"), re=new RegExp("\\\\b"+esc+"\\\\b","i");
  pre=String(pre||"").replace(/\\u00a0/g," "); post=String(post||"").replace(/\\u00a0/g," ");
  return {dup:re.test(pre)||re.test(post), frag:/-$/.test(pre)||/^-[A-Za-z]/.test(post)}; };"""

READY = """()=>{ try{ return [1,2,3].every(b=>DexData.st[b]==='ok') && Object.keys(BEX).length>0 && Object.keys(MIDX).length>0 && Object.keys(EASY).length>0; }catch(e){ return false; } }"""

ST = """()=>{ const U=StudyUI, q=U.qs[U.i]||{}, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  return {i:U.i, n:(U.qs||[]).length, nOk:U.nOk||0, wrong:U.wrong||0, locked:!!U.locked, t:q.t||null, en:(q.w||{}).en||null, oly:!!U.oly,
    lesson:vis('stLesson'), path:vis('stPath'), done:vis('stDone'), set:U.set}; }"""

# 이번 판에 그 단어의 두 빈칸(sent2) 문제가 있나 · 그 두 문장에 답이 보이나 (문제 자료 읽기만)
FIND = "(en)=>{ " + LEAK_JS + """ const U=StudyUI, j=U.qs.findIndex(q=>q.t==='sent2' && q.w && q.w.en===en);
  const b=U.qs.findIndex(q=>q.t==='sent' && q.st && q.w && q.w.en===en);
  const r={j, b, n:U.qs.length, oly:!!U.oly}; if(j>=0){ const q=U.qs[j]; r.sts=q.sts.map(s=>s.pre+'___'+s.post); r.leak=q.sts.map(s=>LEAK(s.pre, s.post, en)); }
  if(b>=0){ const q=U.qs[b]; r.bst=q.st.pre+'___'+q.st.post; r.bleak=LEAK(q.st.pre, q.st.post, en); }
  return r; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치)
PLAN = """()=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  const at=el=>{ if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const chk=document.getElementById('stCheck');
  if(U._brk || U.locked) return {k:'next', p:at(chk)};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro'){ if(chk && !chk.disabled) return {k:'intro', p:at(chk)}; return {k:'auto', t:'intro-'+q.hd}; }
  const objOpts = Array.isArray(q.opts) && q.opts[0] && typeof q.opts[0]==='object' && !q.so;
  if(objOpts){ const k=q.opts.findIndex(o=>o.en===q.w.en), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
    if(el) return {k:'opt', t:q.t, p:at(el), i:U.i}; }
  return {k:'auto', t:q.t}; }"""

# 지금 화면의 문장 빈칸 글자 (빈칸 <u> 앞·뒤) + 보기 글자
SCREEN = "(en)=>{ " + LEAK_JS + """ const out={kind:(document.querySelector('#stQ .stKind')||{}).textContent||'', sts:[], opts:[]};
  document.querySelectorAll('#stQ .stSent').forEach(d=>{ const u=d.querySelector('u:not(.koU)'); let pre='', post='', seen=false;
    d.childNodes.forEach(n=>{ if(n===u){ seen=true; return; } if(seen) post+=n.textContent; else pre+=n.textContent; });
    out.sts.push({pre:pre.replace(/\\u00a0/g,' '), post:post.replace(/\\u00a0/g,' '), leak:LEAK(pre, post, en)}); });
  document.querySelectorAll('#stQ .stOpt').forEach(b=>{ const r=b.getBoundingClientRect(); out.opts.push({k:+b.dataset.k, txt:b.textContent.trim(), x:r.left+r.width/2, y:r.top+r.height/2}); });
  return out; }"""

# (덧붙임) 전수 — 모든 책 Stage 단어의 sentsOf 예문
SCAN = "()=>{ " + LEAK_JS + """ const sets=[]; Object.keys(Study.BOOKS).forEach(b=>(Study.BOOKS[b].sets||[]).forEach(s=>{ if(sets.indexOf(s)<0) sets.push(s); }));
  const seen={}, out={sets:0, words:0, sents:0, dup:[], frag:[], apos:0};
  for(const set of sets){ let L=[]; try{ Study.ctx(set); L=Study.lessons(set)||[]; }catch(e){ continue; } out.sets++;
    L.forEach(les=>(les.ws||[]).forEach(w=>{ const k=set+'|'+w.en; if(seen[k]) return; seen[k]=1; out.words++;
      let S=[]; try{ S=Study.sentsAll(w)||[]; }catch(e){}
      S.forEach(s=>{ out.sents++; const r=LEAK(s.pre, s.post, w.en), tx=s.pre+'___'+s.post;
        if(r.dup) out.dup.push([set, w.en, S.length, tx]); if(r.frag) out.frag.push([set, w.en, S.length, tx]); if(/^'[A-Za-z]/.test(s.post)) out.apos++; }); })); }
  return out; }"""

# (덧붙임) 「두 빈칸」 문제를 100번씩 만들어 보기 — 💜 심화(_mk) · 📄 시험지(paperQ)
MK = "()=>{ " + LEAK_JS + """ const out=[]; for(const [en,set] of [['fare','mv0'],['as','g56'],['greek','mv1'],['discipline','mid']]){ let n=0, bad=0, pn=0, pb=0;
    const bd=q=>q.sts.some(s=>{ const r=LEAK(s.pre, s.post, en); return r.dup||r.frag; });
    for(let i=0;i<100;i++){ let q=null; try{ q=Study._mk('sent2', en, set, 3); }catch(e){} if(q && q.t==='sent2'){ n++; if(bd(q)) bad++; } }
    for(let i=0;i<100;i++){ let q=null; try{ q=Study.paperQ('sent2', en, set, []); }catch(e){} if(q && q.sts){ pn++; if(bd(q)) pb++; } }
    out.push([en, set, n, bad, pn, pb]); } return out; }"""

async def tap(pg, p):
    await pg.touchscreen.tap(p["x"], p["y"])

async def tap_el(pg, sel):
    """요소를 화면 가운데로 굴린 뒤 그 자리를 진짜 터치"""
    await pg.wait_for_selector(sel, state="attached", timeout=10000)
    await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", sel)
    await pg.wait_for_timeout(250)
    b = await pg.locator(sel).first.bounding_box()
    if not b: raise RuntimeError("안 보임: " + sel)
    await pg.touchscreen.tap(b["x"] + b["width"] / 2, b["y"] + min(b["height"] / 2, 28))

async def open_oly(pg, set_, li):
    """길 화면 → 그 Stage 줄 터치 → 창의 「⏱ 마지막 시험 시작」 터치 → 문제 화면"""
    await pg.wait_for_function("()=>{ const e=document.getElementById('stPath'); return e && e.style.display!=='none'; }", timeout=10000)
    await tap_el(pg, f"#stPath .stDot[data-s='{set_}'][data-i='{li}']")
    await pg.wait_for_timeout(250)
    if not await pg.evaluate("()=>{ const e=document.getElementById('stLesson'); return e && e.style.display!=='none'; }"):
        go = f"#stPop.on [data-act='go'][data-i='{li}']"
        await pg.wait_for_selector(go, state="visible", timeout=5000)
        lbl = (await pg.inner_text(go)).strip()
        await tap_el(pg, go)
    else:
        lbl = "(줄의 시작하기)"
    await pg.wait_for_function("()=>{ const e=document.getElementById('stLesson'); return e && e.style.display!=='none' && StudyUI.qs && StudyUI.qs.length>1; }", timeout=15000)
    await pg.wait_for_timeout(200)
    return lbl

async def quit_lesson(pg):
    await tap_el(pg, "#stQuit")
    await pg.wait_for_function("()=>{ const e=document.getElementById('stPath'); return e && e.style.display!=='none'; }", timeout=10000)
    await pg.wait_for_timeout(200)

async def play_to(pg, j, stats):
    """정답 보기 진짜 터치로 j 번째 문제까지 풀어 간다"""
    for step in range(400):
        s = await pg.evaluate(ST)
        if s["i"] == j and not s["locked"]: return True
        if s["done"] or not s["lesson"] or s["i"] > j: return False
        pl = await pg.evaluate(PLAN)
        if pl["k"] in ("done", "away", "none"): return False
        if pl["k"] == "opt":
            await pg.wait_for_timeout(200)
            pl = await pg.evaluate(PLAN)
            if pl["k"] != "opt": continue
            i0 = pl["i"]
            await tap(pg, pl["p"]); stats["taps"] += 1
            try: await pg.wait_for_function("(i0)=>StudyUI.i!==i0 || StudyUI.locked", arg=i0, polling="raf", timeout=4000)
            except Exception: pass
            continue
        if pl.get("p"):
            await tap(pg, pl["p"]); stats["taps"] += 1
            await pg.wait_for_timeout(250)
        else:
            await pg.evaluate("(s)=>new Function('return ('+s+')')()(false)", SOLVE); stats["auto"] += 1
            await pg.wait_for_timeout(150)
    return False

async def main():
    errs = []; oops = []; seen = []; stats = {"taps": 0, "auto": 0}; scan = None; mk = None
    t_start = time.monotonic()
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            # 준비: 중등 voca 1 을 고른 아이 · 막힌 수업 서버 안 기다림
            await pg.evaluate("()=>{ try{ Online.on=()=>false; }catch(e){} const s=Study.load(); s.book='mid'; s.sub=s.sub||{}; s.sub.mid='mv0'; s.set='mv0'; Study.save(); }")
            # 시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길 화면
            await pg.locator("#btnGo").tap()
            await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
            await pg.wait_for_timeout(300)
            await pg.locator("#selRule [data-v='daily']").first.scroll_into_view_if_needed()
            await pg.locator("#selRule [data-v='daily']").first.tap()
            await pg.wait_for_function("()=>{ const e=document.getElementById('stPath'); return e && e.style.display!=='none'; }", timeout=10000)
            for _ in range(80):     # 도감·교재·중등 예문을 다 받을 때까지 (예문이 덜 오면 문제가 달라짐)
                if await pg.evaluate(READY): break
                await pg.wait_for_timeout(500)
            else:
                oops.append("예문 자료(DexData·BEX·MIDX·EASY)를 다 못 받음")

            for ti, (set_, en) in enumerate(TARGETS):
                if oops: break
                if ti > 0:   # 책 고르기 ▾ → 그 세트 (진짜 터치)
                    await tap_el(pg, "#sbBar [data-sb='book']")
                    await pg.wait_for_timeout(300)
                    await tap_el(pg, f".stSubB[data-sub='{set_}']")
                    await pg.wait_for_function("(s)=>StudyUI.set===s && !!document.querySelector('#stPath .stDot[data-s=\"'+s+'\"]')", arg=set_, timeout=10000)
                    await pg.wait_for_timeout(400)
                li = await pg.evaluate("([s,en])=>Study.lessons(s).findIndex(x=>x.fin && Study.olyOn(s,x) && x.ws.some(w=>w.en===en))", [set_, en])
                sn = await pg.evaluate("([s,i])=>Study.stageNo(s, Study.lessons(s)[i].n)", [set_, li]) if li >= 0 else None
                if li < 0: oops.append(f"{set_} 에 {en} 가 든 🚩 판이 없음"); break
                got = None; n_s2 = 0; n_b = 0; lbl = ""
                for k in range(TRIES):
                    lbl = await open_oly(pg, set_, li)
                    f = await pg.evaluate(FIND, en)
                    if not f["oly"]: oops.append(f"{set_} Stage {sn} 이 🚩 시험으로 안 열림"); break
                    if f["b"] >= 0 and (f["bleak"]["dup"] or f["bleak"]["frag"]): n_b += 1
                    if f["j"] >= 0:
                        n_s2 += 1
                        if any(x["dup"] or x["frag"] for x in f["leak"]):
                            got = (k, f); break
                    await quit_lesson(pg)
                if oops: break
                print(f"[{en}] {set_} Stage {sn} 「{lbl}」 판 {k + 1}번 열어 봄 · {en} 두 빈칸 든 판 {n_s2}번 · (B 한 문장 빈칸에 답 보임 든 판 {n_b}번)")
                if not got:
                    seen.append(dict(en=en, set=set_, sn=sn, found=False, n_s2=n_s2, n_b=n_b))
                    continue
                k, f = got
                print(f"   {k + 1}번째 판: 문제 {f['n']}개 중 {f['j']}번째가 {en} 두 빈칸 → 앞 문제를 정답 터치로 풀어 감")
                ok = await play_to(pg, f["j"], stats)
                if not ok:
                    s = await pg.evaluate(ST); oops.append(f"{en} 두 빈칸 문제까지 못 감 {s}"); break
                await pg.wait_for_timeout(500)
                sc = await pg.evaluate(SCREEN, en)
                shot = OUT + f"audit_sent2_{en}.png"
                await pg.screenshot(path=shot)
                for st in sc["sts"]:
                    print(f"   화면: 「{st['pre']}___{st['post']}」 답 또 보임={st['leak']['dup']} · 낱말 조각={st['leak']['frag']}")
                print(f"   보기: {[o['txt'] for o in sc['opts']]} · 그림 {shot}")
                # 화면 문장에 보인 낱말과 같은 보기를 진짜 터치 → 정답인가 (공짜로 맞음)
                free = None
                vis_dup = any(st["leak"]["dup"] for st in sc["sts"])
                if vis_dup:
                    o = next((o for o in sc["opts"] if o["txt"].lower() == en.lower()), None)
                    if o:
                        s0 = await pg.evaluate(ST)
                        await tap(pg, o); stats["taps"] += 1
                        await pg.wait_for_timeout(400)
                        s1 = await pg.evaluate(ST)
                        free = (s1["nOk"] > s0["nOk"]) or (s1["i"] != s0["i"] and s1["wrong"] == s0["wrong"])
                        print(f"   화면에 보인 「{o['txt']}」 보기를 터치 → {'정답 (맞힘 '+str(s0['nOk'])+'→'+str(s1['nOk'])+')' if free else '정답 아님'}")
                seen.append(dict(en=en, set=set_, sn=sn, found=True, n_s2=n_s2, n_b=n_b, sc=sc, free=free,
                                 dup=vis_dup, frag=any(st["leak"]["frag"] for st in sc["sts"])))
                s = await pg.evaluate(ST)
                if s["lesson"]: await quit_lesson(pg)

            if not oops:
                scan = await pg.evaluate(SCAN)
                mk = await pg.evaluate(MK)
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()

    re_ = real_errs(errs)
    print("errs", re_[:5])
    print(f"진짜 터치 {stats['taps']}번 · SOLVE {stats['auto']}번(진짜로 누를 곳을 못 찾은 문제만) · {int(time.monotonic() - t_start)}초")
    if scan:
        print(f"전수: 책 {scan['sets']}개 · Stage 단어 {scan['words']}개 · 예문 {scan['sents']}개 → 답 또 보임 {len(scan['dup'])}개 · 붙임표 조각 {len(scan['frag'])}개 (참고: 뒤가 's 인 것 {scan['apos']}개)")
        for x in (scan["dup"] + scan["frag"])[:12]: print("   ", x)
    if mk:
        for en, set_, n, bad, pn, pb in mk:
            print(f"   100번 만들기 {en}({set_}): 💜 심화 두 빈칸 {n}번 중 답 보임·조각 {bad}번 · 📄 시험지 {pn}번 중 {pb}번")
    if oops:
        print("OOPS " + " / ".join(oops)); sys.exit(2)

    ui_bad = [x for x in seen if x.get("found") and (x["dup"] or x["frag"])]
    sc_bad = (len(scan["dup"]) + len(scan["frag"])) if scan else 0
    if ui_bad or sc_bad:
        parts = []
        for x in ui_bad:
            st = next((s for s in x["sc"]["sts"] if s["leak"]["dup"] or s["leak"]["frag"]), x["sc"]["sts"][0])
            if x["dup"]:
                parts.append(f"{x['en']}(Stage {x['sn']} 🚩) 「{st['pre']}___{st['post']}」 — 답이 문장에 그대로" + (" · 보인 낱말을 누르니 정답" if x["free"] else ""))
            else:
                parts.append(f"{x['en']}(Stage {x['sn']} 🚩) 「{st['pre']}___{st['post']}」 — 붙임표 뒤 낱말 조각이 빈칸")
        if scan: parts.append(f"전수 예문 답 또 보임 {len(scan['dup'])}개 · 붙임표 조각 {len(scan['frag'])}개")
        print("BAD 두 빈칸 문제 화면에 답이 또 보이거나 낱말 조각이 빈칸 — " + " / ".join(parts))
        sys.exit(1)
    print("OK 🚩 마지막 시험 두 빈칸 문제 화면에 답이 또 보이거나 조각이 빈칸인 것 0번 (" + ", ".join(f"{x['en']} 두 빈칸 든 판 {x['n_s2']}번" for x in seen) + f") · 전수 예문 0건")
    sys.exit(0)

asyncio.run(main())
