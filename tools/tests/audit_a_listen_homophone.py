"""(audit 1차 · v742) 👂 「듣고 고르세요」 보기에 소리가 같은 말(board/bored · weather/whether · ant/aunt …)이 같이 나오는지 보는 재현 시험

무엇을 보나
  ① 진짜 화면 — G1-2 Stage 4-1(board 가 든 Stage)의 ★1 을 어제 끝낸 아이(저장만 evaluate 로 넣음)가
     길 화면 Stage 동그라미 → 「✅ ★2 확인 시작」 을 누르고, 문제를 진짜로 눌러 풀어 가다가
     🔊 board 를 들려주는 「듣고 고르세요」 문제에 닿으면 화면 보기 4개를 읽는다.
     (★2 확인은 문제 모양을 무작위로 골라서 board 가 듣기 문제가 아니면 ✕ 로 나가 다시 시작 — 아이도 할 수 있는 조작)
     그 문제에서 소리가 같은 「bored」 를 진짜로 눌러 틀림이 되는지도 본다.
  ② 숫자 — ★2 확인·📝 주간 시험의 듣기 보기(Study._opts = strictOpts)와 ★1 두 번째 만남 듣기(Study._q('listen'))를
     소리 같은 짝 18쌍(세트·단어)마다 40번씩 만들어 짝이 보기에 몇 번 나오는지 센다.
     비교: HOMO 목록에 든 짝(meat/meet · week/weak …)은 0번이어야 한다(거르는 장치 자체는 됨).
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD ...」 줄에 — 화면에 🔊 board 와 보기 「… board … bored …」 가 같이 보임 · bored 를 누르면 틀림 ·
  짝별 「strictOpts 40/40 · listen 40/40」 같은 숫자 — 가 찍히고 exit 1
고쳐지면 「OK ...」 한 줄 · exit 0
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

# (세트, 단어, 소리 같은 짝) — HOMO 에 없는 짝. desert/dessert(강세 다름) · close/clothes(발음 조금 다름)는 뺌
CASES = [("basic", "board", "bored"), ("basic", "aunt", "ant"), ("basic", "ant", "aunt"),
         ("elem", "waist", "waste"), ("elem", "role", "roll"), ("elem", "fair", "fare"), ("elem", "weather", "whether"),
         ("g56", "die", "dye"), ("g56", "site", "sight"), ("g56", "stair", "stare"), ("rd1", "weather", "whether"), ("rd1", "bored", "board"),
         ("mv0", "maid", "made"), ("mv0", "bare", "bear"), ("mv0", "sum", "some"), ("mv0", "sole", "soul"),
         ("mv1", "flu", "flew"), ("mid", "principal", "principle")]
# 비교 — HOMO 목록에 든 짝 (이건 지금도 0번이어야 함)
CONTROL = [("meat", "meet"), ("week", "weak"), ("tail", "tale"), ("sail", "sale"), ("flower", "flour"), ("right", "write"), ("hear", "here")]
N = 40
SET, STG_I, TGT, PART = "basic", 9, "board", "bored"     # 진짜 화면 — G1-2 Stage 4-1 (lessons('basic')[9])

# 지금 문제에서 「다음에 누를 것」 하나를 골라 표시(data-hyc) — 누름은 파이썬 page.click (진짜 마우스)
PLAN = """(tgt)=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  document.querySelectorAll('[data-hyc]').forEach(e=>e.removeAttribute('data-hyc'));
  const tag=el=>{ if(!el) return null; el.setAttribute('data-hyc','1'); return '[data-hyc="1"]'; };
  if(U._brk || U.locked) return {k:'next', s:tag(document.getElementById('stCheck'))};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='intro') return {k:'intro', s:tag(document.getElementById('stCheck'))};
  if(q.t==='listen' && q.w.en===tgt) return {k:'target', i:U.i};
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||'';
    if(got.length>=q.w.en.length) return {k:'check', s:tag(document.getElementById('stCheck'))};
    const c=q.w.en[got.length], el=[...document.querySelectorAll('#stQ .stTile')].find(b=>!b.disabled && b.textContent===c);
    return el ? {k:'tile', s:tag(el)} : {k:'auto', t:q.t}; }
  const k=(q.opts||[]).findIndex(o=>o.en===q.w.en), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  return el ? {k:'tap', t:q.t, s:tag(el)} : {k:'auto', t:q.t}; }"""

async def to_target(pg, cap=200):
    """board 듣기 문제까지 진짜로 눌러 푼다 — 돌려줌: (마지막 상태, 진짜 누름 수, SOLVE 수)"""
    taps = auto = 0; last = None
    for _ in range(cap):
        p = await pg.evaluate(PLAN, TGT); last = p["k"]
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
    bad = []; oops = []; errs = []   # oops = 시험 준비가 안 된 것 (버그 아님)
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            pg = await br.new_page(viewport={"width": 800, "height": 1280})   # 갤럭시 탭 정도
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            # 준비: 소리 나는 기기로(헤드리스 크롬은 목소리가 없어 듣기 문제가 글자 문제로 바뀜) · 사전 데이터 기다림
            await pg.evaluate("()=>{ Voice.canListen=()=>true; try{ Online.on=()=>false; }catch(e){} }")
            for _ in range(80):
                if await pg.evaluate("()=>{ try{ return [1,2,3].every(b=>DexData.st[b]==='ok'); }catch(e){ return false; } }"): break
                await pg.wait_for_timeout(500)

            # 준비: ★1 을 어제 끝낸 G1-2 아이 (Stage 1-1~4-1 ★1 · 4-1 은 ★2 확인 아직 · 단어는 어제 배움) → 공부 화면 열기
            info = await pg.evaluate("""([set, i])=>{ const L=Study.lessons(set), x=L[i], s=Study.load(), k=Study.key(set, x.n), y=Study.today()-1;
                s.book='g12'; s.set=set; s.lv=s.lv||{}; s.ck=s.ck||{}; s.d1=s.d1||{}; s.seen=s.seen||{}; s.sd=s.sd||{};
                L.slice(0, i+1).forEach(z=>{ s.lv[Study.key(set,z.n)]=1; s.ck[Study.key(set,z.n)]=1; z.ws.forEach(w=>{ s.seen[w.en]=1; s.sd[w.en]=y; }); });
                delete s.ck[k]; s.d1[k]=y; (s.last=s.last||{})[set]=x.n; Study.save(); StudyUI.open();
                return {stage:Study.stageNo(set, x.n), words:x.ws.map(w=>w.en).join(','), tier:Study.tierOf(set, x.n)}; }""", [SET, STG_I])
            await pg.wait_for_timeout(1500)

            # ── ② 숫자 (먼저 — 빠름) ──
            rows = await pg.evaluate("""([C, K, N])=>{ const out=[], ctl=[];
              const find=en=>{ for(const s of Study.SETS){ if(Study.isKid(s)) continue; const x=Study.lessons(s).find(y=>y.ws.some(w=>w.en===en)); if(x) return [s,x]; } return null; };
              const cnt=(s, x, en, pt)=>{ const w=x.ws.find(y=>y.en===en); let a=0, b=0, lq=0, ex='';
                for(let i=0;i<N;i++){ const o=Study._opts(w, s, x.ws); if(o.indexOf(pt)>=0){ a++; ex=o.join(' | '); } }
                for(let i=0;i<N;i++){ const q=Study._q('listen', w, s, x.ws); if(q && q.t==='listen'){ lq++; if(q.opts.some(o=>o.en===pt)) b++; } }
                return {a, b, lq, ex, stage:Study.stageNo(s, x.n), homo:Study.hasHomo(en)}; };
              C.forEach(([s,en,pt])=>{ const x=Study.lessons(s).find(y=>y.ws.some(w=>w.en===en)); if(!x || !Study.word(pt)){ out.push({s, en, pt, miss:1}); return; } out.push(Object.assign({s, en, pt}, cnt(s, x, en, pt))); });
              K.forEach(([en,pt])=>{ const f=find(en); if(!f || !Study.word(pt)) return; ctl.push(Object.assign({s:f[0], en, pt}, cnt(f[0], f[1], en, pt))); });
              return {out, ctl}; }""", [CASES, CONTROL, N])
            hit = 0; hitN = 0
            print(f"② 숫자 — 소리 같은 짝이 듣기 보기에 나온 횟수 ({N}번 중)  [strictOpts = ★2 확인·📝 주간 시험 · listen = ★1 두 번째 만남]")
            for r in rows["out"]:
                if r.get("miss"): print(f"   {r['s']:5s} {r['en']:10s} — 세트에 단어 없음(건너뜀)"); continue
                print(f"   {r['s']:5s} {r['stage']:>5s} {r['en']:10s}↔{r['pt']:10s} strictOpts {r['a']:2d}/{N} · listen {r['b']:2d}/{r['lq']} · HOMO={r['homo']} · 예: {r['ex']}")
                if r["a"] or r["b"]: hit += 1; hitN += r["a"] + r["b"]
            ctl = 0
            print("   비교(HOMO 에 든 짝):", " · ".join(f"{r['en']}↔{r['pt']}({r['s']}) {r['a']}/{N},{r['b']}/{r['lq']}" for r in rows["ctl"]))
            for r in rows["ctl"]: ctl += r["a"] + r["b"]
            if hit: bad.append(f"짝 {hit}/{len([r for r in rows['out'] if not r.get('miss')])}쌍이 듣기 보기에 같이 나옴(모두 {hitN}번)")
            if ctl: print("   (참고) HOMO 에 든 짝도 보기에 나옴 — 거르는 장치 자체가 고장", ctl)

            # ── ① 진짜 화면: G1-2 Stage 4-1 ★2 확인 ──
            print("① 진짜 화면 — G1-2 Stage", info["stage"], "단어", info["words"], "· tier", info["tier"], "(4 = ★2 확인)")
            if info["tier"] != 4: oops.append(f"★2 확인 상태가 아님(tier {info['tier']})")
            seen = None; tries = 0; plain = 0
            for att in range(1, 31):
                tries = att
                dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
                await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)   # 길 화면을 손가락으로 내려 보는 대신
                await pg.wait_for_timeout(250)
                await pg.click(dot, timeout=5000, force=True)   # 동그라미가 통통 튀어서 force (누름은 진짜 마우스)
                await pg.wait_for_selector(f"#stPop [data-act='go'][data-i='{STG_I}']", timeout=5000)
                lbl = await pg.inner_text(f"#stPop [data-act='go'][data-i='{STG_I}']")
                await pg.click(f"#stPop [data-act='go'][data-i='{STG_I}']")
                await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
                has = await pg.evaluate("(t)=>({tier:StudyUI.tier, ts:StudyUI.qs.filter(q=>q.w && q.w.en===t && q.t!=='intro').map(q=>q.t)})", TGT)
                if has["tier"] != 4:
                    oops.append(f"「{lbl.strip()}」 눌렀는데 ★2 확인 판이 아님(tier {has['tier']})"); break
                if "listen" not in has["ts"]:
                    await pg.click("#stQuit"); await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=8000)
                    continue
                last, taps, auto = await to_target(pg)
                if last != "target":
                    print(f"   시도 {att}: board 듣기 문제 전에 끝남({last})"); await pg.click("#stQuit"); continue
                await pg.wait_for_timeout(400)
                await pg.click("#stQ .stBig[data-say]")   # 🔊 다시 듣기 (진짜 누름)
                scr = await pg.evaluate("""()=>({kind:((document.querySelector('#stQ .stKind')||{}).textContent||'').replace((StudyUI.qs[StudyUI.i]||{}).tg||'@@','').trim(), say:(document.querySelector('#stQ .stBig[data-say]')||{dataset:{}}).dataset.say||'',
                    opts:[...document.querySelectorAll('#stQ .stOpt')].map(b=>b.textContent.trim()), first:StudyUI.first, tg:(StudyUI.qs[StudyUI.i]||{}).tg||''})""")
                seen = dict(scr, att=att, taps=taps, auto=auto, btn=lbl)
                await pg.screenshot(path=OUT + "audit_a_listen_homophone.png")   # 🔊 board · 보기 4개 화면
                print(f"   시도 {att}: 「{lbl.strip()}」 → 진짜 누름 {taps} · SOLVE {auto} → [{scr['tg']}] {scr['kind']} 🔊{scr['say']} 보기 {scr['opts']}")
                if PART in scr["opts"]:
                    k = scr["opts"].index(PART)
                    await pg.click(f"#stQ .stOpt[data-k='{k}']")   # 들은 대로 「bored」 를 누른다
                    await pg.wait_for_timeout(500)
                    res = await pg.evaluate("""(f0)=>{ const b=[...document.querySelectorAll('#stQ .stOpt')]; return {first:StudyUI.first, f0, locked:!!StudyUI.locked,
                        cls:b.map(x=>x.textContent.trim()+'='+x.className.replace(/stOpt|en/g,'').trim()).join(' / ')}; }""", scr["first"])
                    seen["after"] = res
                    print(f"   「{PART}」 누름 → 맞힌 수 {res['first'] - 0} (누르기 전 {res['f0']}) · 보기 모양 {res['cls']}")
                else:
                    plain += 1
                break
            if not seen:
                print(f"   (참고) {tries}번 시작해도 board 가 듣기 문제로 안 나옴 — 화면 확인은 못 함"); oops.append("화면에서 board 듣기 문제를 못 만남")
            else:
                if seen["say"] == TGT and TGT in seen["opts"] and PART in seen["opts"]:
                    a = seen.get("after") or {}
                    wrong = bool(a) and a.get("first") == seen["first"]
                    bad.append(f"화면: ★2 확인 「{seen['kind']}」 🔊{TGT} 보기 {' | '.join(seen['opts'])} — {TGT}·{PART} 같이 보임"
                               + (f" · 들은 대로 {PART} 누르면 틀림(맞힌 수 그대로 {a.get('first')})" if wrong else ""))
                else:
                    print(f"   이번 화면 보기에는 {PART} 가 없음 (화면에서는 안 생김)")
        finally:
            await br.close()
    e = real_errs(errs)
    print("errs", e[:3])
    if oops: print("(시험 준비 문제 — 버그 판정과 별개)", " · ".join(oops))
    if bad:
        print("BAD 👂 듣고 고르기 보기에 소리 같은 말이 같이 나옴 — " + " · ".join(bad))
        sys.exit(1)
    if oops:
        print("시험을 끝까지 못 함 — OK 로 보지 않음"); sys.exit(2)
    print("OK 👂 듣고 고르기 보기에 소리 같은 짝(board/bored · weather/whether …)이 안 나옴")
    sys.exit(0)

asyncio.run(main())
