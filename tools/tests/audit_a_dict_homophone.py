"""(audit 1차 · v742) 🎧 「듣고 철자를 맞춰요」(받아쓰기)에서 소리가 같은 말(board/bored · whether/weather …)인데
   뜻이 안 보이고, 들은 대로 짝 철자로 쓰면 틀림이 되는지 보는 재현 시험

무엇을 보나
  ① 진짜 화면 — G5-6 Stage 17-2(board 가 든 Stage)를 ★2 까지 마친 아이(저장만 evaluate 로 넣음)가
     길 화면 Stage 동그라미 → 「✍️ ★3 써 보기」 를 누르고, 문제를 진짜로 눌러 풀어 가다가
     🔊 board 를 들려주는 「🎧 듣고 철자를 맞춰요」 문제에 닿으면
     · 화면에 「뜻:」 이 있는지 · 글자 타일이 무엇인지(★3 은 단어에 없는 글자 2개를 더 줌) 읽고
     · 들은 대로 타일 b-o-r-e-d 를 진짜로 눌러 「확인」 → 틀림이 되는지, 오답 기록(WStat)에 bored 가 쌓이는지 본다.
     (★3 은 문제 모양을 무작위로 골라서 board 가 받아쓰기가 아니면 ✕ 로 나가 다시 시작 — 아이도 할 수 있는 조작)
  ② 숫자 — 소리 같은 짝(세트·단어)마다 ★3/💜 받아쓰기 문제(Study._mk('dict', …, 2) = 여분 글자 2개)를 만들어
     · 「뜻:」 이 나오는지(Study.hasHomo) · 타일로 짝 철자를 칸 수 그대로 만들 수 있는지 센다.
     또 ★3 판(Study._bt(set, i, 2))을 여러 번 만들어 그 단어가 받아쓰기로 나오는 횟수도 센다.
     비교: HOMO 목록에 든 짝(meat/meet …)은 「뜻:」 이 나와야 한다(장치 자체는 됨).
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD ...」 줄에 — 화면에 🔊 board 만 있고 「뜻:」 없음 · 타일 [b o a r d e i] 로 bored 를 만들 수 있음 ·
  bored 를 누르고 확인하면 틀림(틀린 수 +1 · 오답 기록 c=bored) · 짝 몇 쌍이 같은 모양인지 — 가 찍히고 exit 1
고쳐지면(뜻이 보이거나, 짝 철자를 만들 수 없는 타일) 「OK ...」 한 줄 · exit 0
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from collections import Counter
from playwright.async_api import async_playwright

# (세트, 단어, 소리 같은 짝) — HOMO 에 없는 짝 (★3 써 보기가 있는 학년 세트)
CASES = [("g56", "board", "bored"), ("rd1", "bored", "board"), ("g56", "whether", "weather"), ("elem", "weather", "whether"),
         ("elem", "waist", "waste"), ("g56", "waste", "waist"), ("elem", "fair", "fare"), ("g56", "fair", "fare"), ("mv0", "fare", "fair"),
         ("g56", "site", "sight"), ("g56", "sew", "so"), ("g56", "wrap", "rap")]
CONTROL = [("meat", "meet"), ("week", "weak"), ("tail", "tale"), ("sail", "sale"), ("right", "write")]
NB = 30                                                    # ★3 판을 몇 번 만들어 볼지
SET, STG_I, TGT, PART = "g56", 65, "board", "bored"        # 진짜 화면 — G5-6 Stage 17-2 (lessons('g56')[65])

def can_make(tiles, word):
    """타일(글자 목록)로 word 를 칸 수 그대로 만들 수 있나"""
    c = Counter(tiles)
    return all(c[ch] >= n for ch, n in Counter(word).items())

# 지금 문제에서 「다음에 누를 것」 하나를 골라 표시(data-hyc) — 누름은 파이썬 page.click (진짜 마우스)
PLAN = """(tgt)=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  document.querySelectorAll('[data-hyc]').forEach(e=>e.removeAttribute('data-hyc'));
  const tag=el=>{ if(!el) return null; el.setAttribute('data-hyc','1'); return '[data-hyc="1"]'; };
  if(U._brk || U.locked) return {k:'next', s:tag(document.getElementById('stCheck'))};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='dict' && q.w && q.w.en===tgt) return {k:'target', i:U.i};
  if(q.t==='intro') return {k:'intro', s:tag(document.getElementById('stCheck'))};
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||'';
    if(got.length>=q.w.en.length) return {k:'check', s:tag(document.getElementById('stCheck'))};
    const c=q.w.en[got.length], el=[...document.querySelectorAll('#stQ .stTile')].find(b=>!b.disabled && b.textContent===c);
    return el ? {k:'tile', s:tag(el)} : {k:'auto', t:q.t}; }
  const k=(q.opts||[]).findIndex(o=>o && o.en===q.w.en), el=k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  return el ? {k:'tap', t:q.t, s:tag(el)} : {k:'auto', t:q.t}; }"""

async def to_target(pg, cap=220):
    """board 받아쓰기 문제까지 진짜로 눌러 푼다 — 돌려줌: (마지막 상태, 진짜 누름 수, SOLVE 수)"""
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
            # 준비: 소리 나는 기기로(헤드리스 크롬은 목소리가 없어 듣기·받아쓰기 문제가 안 나옴) · 사전 데이터 기다림
            await pg.evaluate("()=>{ Voice.canListen=()=>true; try{ Online.on=()=>false; }catch(e){} }")
            for _ in range(80):
                if await pg.evaluate("()=>{ try{ return [1,2,3].every(b=>DexData.st[b]==='ok'); }catch(e){ return false; } }"): break
                await pg.wait_for_timeout(500)

            # ── ② 숫자 (먼저 — 빠름 · 진짜 판 열기 전에) ──
            rows = await pg.evaluate("""([C, K, NB])=>{ const out=[], ctl=[];
              const find=en=>{ for(const s of Study.SETS){ if(Study.isKid(s)) continue; const L=Study.lessons(s), i=L.findIndex(y=>y.ws.some(w=>w.en===en)); if(i>=0) return [s,i]; } return null; };
              C.forEach(([s,en,pt])=>{ const L=Study.lessons(s), i=L.findIndex(y=>y.ws.some(w=>w.en===en));
                if(i<0 || !Study.word(pt)){ out.push({s, en, pt, miss:1}); return; }
                const x=L[i], q=Study._mk('dict', en, s, 2);
                let nd=0; for(let k=0;k<NB;k++){ const qs=Study._bt(s, i, 2)||[]; if(qs.some(z=>z.t==='dict' && z.w && z.w.en===en)) nd++; }
                out.push({s, en, pt, i, stage:Study.stageNo(s, x.n), tierLes:Study.tierLes(s, x), homo:Study.hasHomo(en), t:q && q.t, tiles:q && q.tiles ? q.tiles.slice() : [], nd}); });
              K.forEach(([en,pt])=>{ const f=find(en); if(!f) return; ctl.push({s:f[0], en, pt, homo:Study.hasHomo(en)}); });
              return {out, ctl}; }""", [CASES, CONTROL, NB])
            print(f"② 숫자 — ★3/💜 받아쓰기(여분 글자 2개)에서 소리 같은 짝  [뜻 = 화면에 「뜻:」 · 짝 = 타일로 짝 철자를 칸 수 그대로 만들 수 있나 · ★3 = ★3 판 {NB}번 중 그 단어 받아쓰기 나온 판]")
            hit = []; nohint = 0
            for r in rows["out"]:
                if r.get("miss"): print(f"   {r['s']:5s} {r['en']:8s} — 세트에 단어 없음(건너뜀)"); continue
                if r["t"] != "dict": print(f"   {r['s']:5s} {r['en']:8s} — 받아쓰기 문제가 안 만들어짐({r['t']}) 건너뜀"); continue
                mk = len(r["pt"]) == len(r["en"]) and can_make(r["tiles"], r["pt"])
                if not r["homo"]: nohint += 1
                if not r["homo"] and mk: hit.append(f"{r['en']}→{r['pt']}")
                print(f"   {r['s']:5s} {r['stage']:>5s} {r['en']:8s}↔{r['pt']:8s} 뜻 {'보임' if r['homo'] else '없음'} · 타일 [{' '.join(r['tiles'])}] · 짝 {'만들 수 있음' if mk else '못 만듦'} · ★3 {r['nd']:2d}/{NB}")
            print("   비교(HOMO 에 든 짝):", " · ".join(f"{r['en']}↔{r['pt']}({r['s']}) 뜻 {'보임' if r['homo'] else '없음'}" for r in rows["ctl"]))
            if any(not r["homo"] for r in rows["ctl"]): print("   (참고) HOMO 에 든 짝도 뜻이 안 나옴 — 장치 자체가 고장")
            if hit: bad.append(f"짝 {len(hit)}쌍은 뜻 없이 소리만 + 여분 글자로 짝 철자를 만들 수 있음({', '.join(hit)})")

            # 준비: G5-6 아이 — Stage 1~17-2 는 ★1·★2(확인)까지, 17-2 는 ★3 써 보기 차례 · 단어는 며칠 전 배움 → 공부 화면 열기
            info = await pg.evaluate("""([set, i])=>{ const L=Study.lessons(set), x=L[i], s=Study.load(), y=Study.today()-3;
                s.book='g56'; s.set=set; s.lv=s.lv||{}; s.ck=s.ck||{}; s.d1=s.d1||{}; s.seen=s.seen||{}; s.sd=s.sd||{};
                L.slice(0, i+1).forEach(z=>{ const k=Study.key(set,z.n); s.lv[k]=1; s.ck[k]=1; s.d1[k]=y; z.ws.forEach(w=>{ s.seen[w.en]=1; s.sd[w.en]=y; }); });
                (s.last=s.last||{})[set]=x.n; Study.save(); StudyUI.open();
                return {stage:Study.stageNo(set, x.n), words:x.ws.map(w=>w.en).join(','), tier:Study.tierOf(set, x.n)}; }""", [SET, STG_I])
            await pg.wait_for_timeout(1500)

            # ── ① 진짜 화면: G5-6 Stage 17-2 ★3 써 보기 ──
            print("① 진짜 화면 — G5-6 Stage", info["stage"], "단어", info["words"], "· tier", info["tier"], "(2 = ★3 써 보기)")
            if info["tier"] != 2: oops.append(f"★3 써 보기 상태가 아님(tier {info['tier']})")
            seen = None; tries = 0
            for att in range(1, 41):
                if oops: break
                tries = att
                dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
                await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)   # 길 화면을 손가락으로 내려 보는 대신
                await pg.wait_for_timeout(250)
                await pg.click(dot, timeout=5000, force=True)   # 동그라미가 통통 튀어서 force (누름은 진짜 마우스)
                go = f"#stPop [data-act='go'][data-i='{STG_I}']"
                await pg.wait_for_selector(go, timeout=5000)
                lbl = (await pg.inner_text(go)).strip()
                await pg.click(go)
                await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
                has = await pg.evaluate("(t)=>({tier:StudyUI.tier, ts:StudyUI.qs.filter(q=>q.w && q.w.en===t && q.t!=='intro').map(q=>q.t)})", TGT)
                if has["tier"] != 2:
                    oops.append(f"「{lbl}」 눌렀는데 ★3 써 보기 판이 아님(tier {has['tier']})"); break
                if "dict" not in has["ts"]:
                    await pg.click("#stQuit"); await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=8000)
                    continue
                last, taps, auto = await to_target(pg)
                if last != "target":
                    print(f"   시도 {att}: board 받아쓰기 전에 끝남({last})"); await pg.click("#stQuit")
                    await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=8000); continue
                await pg.wait_for_timeout(400)
                await pg.click("#stQ .stBig[data-say]")   # 🔊 다시 듣기 (진짜 누름)
                scr = await pg.evaluate("""()=>{ const Q=document.getElementById('stQ'), q=StudyUI.qs[StudyUI.i]||{};
                    return {kind:((Q.querySelector('.stKind')||{}).textContent||'').replace(q.tg||'@@','').trim(), say:(Q.querySelector('.stBig[data-say]')||{dataset:{}}).dataset.say||'',
                      ko:[...Q.querySelectorAll('.stPrompt .stKo')].map(e=>e.textContent.trim()).join(' / '), prompt:((Q.querySelector('.stPrompt')||{}).textContent||'').replace(/\\s+/g,' ').trim(),
                      tiles:[...Q.querySelectorAll('.stTile')].map(b=>b.textContent.trim()), slots:(document.getElementById('stSlots')||{children:[]}).children.length,
                      tg:q.tg||'', wrong:StudyUI.wrong|0, first:StudyUI.first|0}; }""")
                seen = dict(scr, att=att, taps=taps, auto=auto, btn=lbl)
                print(f"   시도 {att}: 「{lbl}」 → 진짜 누름 {taps} · SOLVE {auto} → [{scr['tg']}] {scr['kind']} · 화면 글 「{scr['prompt']}」 · 뜻 「{scr['ko']}」 · 칸 {scr['slots']} · 타일 {scr['tiles']}")
                # 들은 대로 b-o-r-e-d 를 타일에서 진짜로 누른다
                typed = ""
                for ch in PART:
                    k = await pg.evaluate("(c)=>[...document.querySelectorAll('#stQ .stTile')].findIndex(b=>!b.disabled && b.textContent.trim()===c)", ch)
                    if k < 0: break
                    await pg.click(f"#stQ .stTile[data-t='{k}']"); typed += ch
                    await pg.wait_for_timeout(80)
                seen["typed"] = typed
                await pg.screenshot(path=OUT + "audit_a_dict_homophone.png")   # 🔊 · 뜻 없음 · 칸에 bored 가 들어간 화면
                if typed == PART:
                    en = await pg.evaluate("()=>!document.getElementById('stCheck').disabled")
                    if en:
                        await pg.click("#stCheck")   # 확인 (진짜 누름)
                        await pg.wait_for_timeout(600)
                    res = await pg.evaluate("""([t, w0, f0])=>{ let ws=null; try{ ws=WStat.of(t); }catch(e){}
                        return {checked:!!StudyUI.locked, wrong:StudyUI.wrong|0, first:StudyUI.first|0, w0, f0, missed:!!(StudyUI.missed||{})[t], ws,
                          slots:[...document.querySelectorAll('#stSlots span')].map(s=>s.textContent+(s.className.indexOf('bad')>=0?'✗':'')).join('')}; }""", [TGT, scr["wrong"], scr["first"]])
                    seen["after"] = res
                    print(f"   타일 {'-'.join(PART)} 누르고 확인 → 판정됨 {res['checked']} · 틀린 수 {res['w0']}→{res['wrong']} · 맞힌 수 {res['f0']}→{res['first']} · 틀린 단어 {res['missed']} · 오답 기록 {res['ws']}")
                else:
                    print(f"   타일로 {PART} 를 다 못 누름(누른 것 「{typed}」) — 짝 철자를 만들 수 없음")
                break
            if not seen and not oops:
                print(f"   (참고) {tries}번 시작해도 board 가 받아쓰기로 안 나옴 — 화면 확인은 못 함"); oops.append("화면에서 board 받아쓰기를 못 만남")
            elif seen:
                no_ko = "뜻" not in seen["ko"] and "뜻:" not in seen["prompt"]
                a = seen.get("after") or {}
                wrong = bool(a) and a.get("checked") and a.get("wrong", 0) > a.get("w0", 0) and a.get("first") == a.get("f0")
                if seen["say"] == TGT and no_ko and seen["typed"] == PART and wrong:
                    ws = a.get("ws") or {}
                    bad.append(f"화면: ★3 「{seen['kind']}」 🔊{TGT} 만 있고 뜻 없음 · 칸 {seen['slots']} · 타일 [{' '.join(seen['tiles'])}] 로 {PART} 를 만들 수 있음 · "
                               f"{PART} 넣고 확인 → 틀림(틀린 수 {a['w0']}→{a['wrong']}"
                               + (f" · 오답 기록 c={ws.get('c')}" if ws.get("c") else "") + ")")
                elif not no_ko:
                    print(f"   이번 화면에는 뜻이 보임(「{seen['ko']}」) — 화면에서는 안 생김")
                else:
                    print(f"   화면에서 버그 모양이 다 나오지는 않음 (뜻 없음 {no_ko} · 누른 것 {seen['typed']} · 틀림 {wrong})")
        finally:
            await br.close()
    e = real_errs(errs)
    print("errs", e[:3])
    if oops: print("(시험 준비 문제 — 버그 판정과 별개)", " · ".join(oops))
    if bad:
        print("BAD 🎧 받아쓰기에서 소리 같은 말인데 뜻이 안 보이고, 짝 철자로 쓰면 틀림 — " + " · ".join(bad))
        sys.exit(1)
    if oops:
        print("시험을 끝까지 못 함 — OK 로 보지 않음"); sys.exit(2)
    print("OK 🎧 받아쓰기에서 소리 같은 짝(board/bored · whether/weather …)은 뜻이 보이거나 짝 철자를 만들 수 없음")
    sys.exit(0)

asyncio.run(main())
