"""(audit 1차 · v742) 👂 「잘 듣고 빈칸 소리를 골라요」(단모음 듣고 모음 고르기 · vhear)에서
   sun(s _ n)의 보기에 o 가 나오는지 보는 재현 시험 — o 를 넣으면 son, sun 과 소리가 같다 (앱의 HOMO 목록에도 son/sun 짝이 있음)

무엇을 보나
  ① 진짜 화면 — 유치원 파닉스 「단모음」 Stage 6-1(짧은 u · sun run fun bun bus)을 ★1 까지 한 아이(저장만 evaluate 로 넣음)가
     길 화면 Stage 동그라미 → 「▶ ★2 첫소리·읽기」 를 누르고, 문제를 진짜로 눌러(탭) 풀어 가다가
     🔊 sun 을 들려주는 「👂 잘 듣고 빈칸 소리를 골라요  s _ n」 문제에 닿으면 화면 보기(모음 3개)를 읽는다.
     (★2 는 문제 모양을 무작위로 골라서 sun 이 이 문제가 아니거나 보기에 o 가 없으면 ✕ 로 나가 다시 시작 — 아이도 할 수 있는 조작)
     보기에 o 가 있으면 들은 대로(son 도 같은 소리) o 를 진짜로 탭해서 틀림이 되는지(틀린 수 +1 · 「한 번 더」) 본다.
  ② 숫자 — (가) 같은 아이 상태로 Stage 6-1 ★2·★3 판(Study.build)을 300번씩 만들어 sun 듣고 모음 고르기 중 o 보기가 몇 번인지
           (나) 공통 안내 씨앗 A_vhear 그대로: 단모음 세트 모든 Stage·단어로 vhear 를 60번씩 만들어
                보기 모음으로 만든 낱말이 앱의 HOMO 짝(index.html 의 HOMO 목록을 그대로 읽음)인 경우를 센다. 고쳐지면 0.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음).

버그가 있으면
  「BAD ...」 줄에 — 화면에 🔊 sun · s _ n · 보기 「u | o | …」 가 보임 · 들은 대로 o 를 누르면 틀림(틀린 수 0→1) ·
  ★2 판 300번 중 sun 문제 몇 번에 o · 씨앗 검사 몇 문제 중 몇 개 — 가 찍히고 exit 1
고쳐지면 「OK ...」 한 줄 · exit 0  (시험 준비가 안 되면 exit 2)
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); import gamesrc   # (v753) 0-2c: 게임 글 = index.html + js/ + css/ (관리·시험지·문법은 js/ 로 나감)
import asyncio, json, re
from playwright.async_api import async_playwright

SET, STG_I, TGT, BADV = "short", 26, "sun", "o"     # 유치원 단모음 Stage 6-1 (lessons('short')[26]) · s_n 에 o = son
NB = 300            # ②(가) 판 만들기 횟수
NQ = 60             # ②(나) 단어마다 vhear 만들기 횟수
TRIES = 40          # ① 화면 시도 횟수 (★2 판을 다시 시작)

def homo_groups():
    """index.html 의 HOMO 목록을 그대로 읽는다 (고치는 사람이 목록을 바꿔도 시험이 따라감)"""
    src = gamesrc.read(SITE)   # (v753) index.html + js/ + css/
    m = re.search(r"const HOMO=\{\}; (\[\[.*?\]\])\s*\.forEach\(g=>g\.forEach", src, re.S)
    return json.loads(m.group(1)) if m else None

# 지금 문제에서 「다음에 누를 것」 하나를 골라 표시(data-hyc) — 누름은 파이썬 page.tap / page.click (진짜 터치·마우스)
PLAN = """(tgt)=>{ const U=StudyUI, vis=id=>{ const e=document.getElementById(id); return !!e && e.style.display!=='none'; };
  if(vis('stDone')) return {k:'done'};
  if(!vis('stLesson')) return {k:'away'};
  document.querySelectorAll('[data-hyc]').forEach(e=>e.removeAttribute('data-hyc'));
  const tag=el=>{ if(!el) return null; el.setAttribute('data-hyc','1'); return '[data-hyc="1"]'; };
  if(U._brk || U.locked) return {k:'next', s:tag(document.getElementById('stCheck'))};
  const q=U.qs[U.i]; if(!q) return {k:'none'};
  if(q.t==='blend' && q.aud && q.w && q.w.en===tgt) return {k:'target', i:U.i};
  if(q.t==='intro') return {k:'intro', s:tag(document.getElementById('stCheck'))};
  if(q.t==='spell' || q.t==='dict'){ const got=q.got||'';
    if(got.length>=q.w.en.length) return {k:'check', s:tag(document.getElementById('stCheck'))};
    const c=q.w.en[got.length], el=[...document.querySelectorAll('#stQ .stTile')].find(b=>!b.disabled && b.textContent===c);
    return el ? {k:'tile', s:tag(el)} : {k:'auto', t:q.t}; }
  const k = q.t==='blend' ? (q.opts||[]).indexOf(q.mid) : q.so ? (q.opts||[]).indexOf(q.ans) : (q.opts||[]).findIndex(o=>o && o.en===q.w.en);
  const el = k>=0 && document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  return el ? {k:'tap', t:q.t, s:tag(el)} : {k:'auto', t:q.t}; }"""

async def to_target(pg, cap=80):
    """sun 듣고 모음 고르기 문제까지 진짜로 탭해서 푼다 — 돌려줌: (마지막 상태, 진짜 누름 수, SOLVE 수)"""
    taps = auto = 0; last = None
    for _ in range(cap):
        p = await pg.evaluate(PLAN, TGT); last = p["k"]
        if p["k"] in ("done", "away", "none", "target"): break
        if p.get("s"):
            try:
                await pg.tap(p["s"], timeout=3000); taps += 1
            except Exception:
                await pg.evaluate("()=>window.__solve(false)"); auto += 1
        else:
            await pg.evaluate("()=>window.__solve(false)"); auto += 1
        await pg.wait_for_timeout(80)
    return last, taps, auto

async def back_to_path(pg):
    await pg.click("#stQuit")
    await pg.wait_for_function("()=>document.getElementById('stPath').style.display!=='none'", timeout=8000)

async def main():
    bad = []; oops = []; errs = []   # oops = 시험 준비가 안 된 것 (버그 아님)
    H = homo_groups()
    if not H: oops.append("index.html 에서 HOMO 목록을 못 읽음")
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, has_touch=True)   # 갤럭시 탭 정도 · 터치
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            await pg.evaluate("(s)=>{ window.__solve=new Function('return ('+s+')')(); }", SOLVE)
            # 준비: 소리 나는 기기로(헤드리스 크롬은 목소리가 없어 소리 문제가 다른 문제로 바뀜)
            await pg.evaluate("()=>{ Voice.canListen=()=>true; try{ Online.on=()=>false; }catch(e){} }")

            # 준비: 유치원 아이 — 단모음 Stage 1-1 ~ 6-1 ★1 끝냄 (단어는 다 봄) · 6-1 은 ★2 차례
            info = await pg.evaluate("""([set, i])=>{ const L=Study.lessons(set), x=L[i], s=Study.load();
                s.book='k'; s.set=set; s.lv=s.lv||{}; s.seen=s.seen||{};
                L.slice(0, i+1).forEach(z=>{ s.lv[Study.key(set,z.n)]=1; z.ws.forEach(w=>{ s.seen[w.en]=1; }); });
                (s.last=s.last||{})[set]=x.n; Study.save();
                return {n:x.n, stage:Study.stageNo(set, x.n), hl:x.hl, words:x.ws.map(w=>w.en).join(','), lv:Study.lv(set, x.n), kid:Study.isKid(set)}; }""", [SET, STG_I])
            if TGT not in info["words"].split(",") or info["hl"] != "u": oops.append(f"Stage 자리가 바뀜({info})")

            # ── ② 숫자 (먼저 — 빠름) ──
            num = await pg.evaluate("""([set, n, tgt, bv, NB])=>{ const out={};
              const s=Study.load(), k=Study.key(set, n), v0=s.lv[k];
              [1,2].forEach(v=>{ s.lv[k]=v; Study.save(); let vq=0, hit=0, ex='';
                for(let r=0;r<NB;r++){ const qs=Study.build(set, n)||[]; qs.forEach(q=>{ if(q.t==='blend' && q.aud && q.w && q.w.en===tgt){ vq++; if(q.opts.indexOf(bv)>=0){ hit++; ex=q.pre+'_'+q.post+' 보기 '+q.opts.join(','); } } }); }
                out['v'+v]={vq, hit, ex, tg:((Study.build(set, n)||[])[0]||{}).tg||''}; });
              s.lv[k]=v0; Study.save(); return out; }""", [SET, info["n"], TGT, BADV, NB])
            a2, a3 = num["v1"], num["v2"]
            print(f"② (가) Stage {info['stage']} 판 {NB}번 — sun 👂 듣고 모음 고르기 중 보기에 o")
            print(f"   ★2 [{a2['tg']}] sun 문제 {a2['vq']}개 중 {a2['hit']}개 (예: {a2['ex']})")
            print(f"   ★3 [{a3['tg']}] sun 문제 {a3['vq']}개 중 {a3['hit']}개 (예: {a3['ex']})")
            if a2["vq"] + a3["vq"] == 0: oops.append("★2·★3 판에 sun 듣고 모음 고르기가 안 나옴")
            if a2["hit"] + a3["hit"]: bad.append(f"★2 판 sun 문제 {a2['hit']}/{a2['vq']} · ★3 {a3['hit']}/{a3['vq']} 에 o(=son) 보기")

            seed = await pg.evaluate("""([set, G, NQ])=>{ const HO={}; G.forEach(g=>g.forEach(a=>{ HO[a]=(HO[a]||[]).concat(g.filter(b=>b!==a)); }));
              const same=(a,b)=>!!(HO[a] && HO[a].indexOf(b)>=0);
              let tot=0, n=0; const c={}, ex=[];
              Study.lessons(set).forEach(x=>x.ws.forEach(w=>{ for(let i=0;i<NQ;i++){ const q=Study._q('vhear', w, set, x.ws); if(!q || !q.aud) continue; tot++;
                q.opts.forEach(v=>{ if(v===q.mid) return; const en=q.pre+v+q.post; if(same(w.en, en)){ n++; const key=w.en+'→'+en; c[key]=(c[key]||0)+1; if(ex.length<3) ex.push(set+':'+Study.stageNo(set,x.n)+' '+q.pre+'_'+q.post+' 보기 '+q.opts.join(',')); } }); } }));
              return {tot, n, c, ex}; }""", [SET, H or [], NQ])
            print(f"② (나) 씨앗 A_vhear — 단모음 세트 모든 단어 × {NQ}번: 듣고 모음 고르기 {seed['tot']}문제 중 보기로 HOMO 짝이 되는 것 {seed['n']}개 {seed['c']} 예: {seed['ex']}")
            if seed["tot"] == 0: oops.append("씨앗 검사에서 듣고 모음 고르기가 하나도 안 만들어짐")
            if seed["n"]: bad.append(f"씨앗 검사 {seed['tot']}문제 중 {seed['n']}개 보기가 HOMO 짝 ({', '.join(f'{k} {v}' for k, v in seed['c'].items())})")

            # ── ① 진짜 화면: 단모음 Stage 6-1 ★2 첫소리·읽기 ──
            await pg.evaluate("()=>{ StudyUI.open(); }")
            await pg.wait_for_timeout(1500)
            print(f"① 진짜 화면 — 유치원 단모음 Stage {info['stage']} (짧은 {info['hl']}) 단어 {info['words']} · lv {info['lv']} (1 = ★2 차례)")
            seen = None; nv = nvo = 0; att = 0
            for att in range(1, TRIES + 1):
                if oops: break
                dot = f"#stPath .stDot[data-s='{SET}'][data-i='{STG_I}']"
                await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)   # 길 화면을 손가락으로 내려 보는 대신
                await pg.wait_for_timeout(250)
                await pg.click(dot, timeout=5000, force=True)   # 동그라미가 통통 튀어서 force (누름은 진짜 마우스)
                go = f"#stPop [data-act='go'][data-i='{STG_I}']"
                await pg.wait_for_selector(go, timeout=5000)
                lbl = (await pg.inner_text(go)).strip()
                await pg.tap(go)
                await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
                has = await pg.evaluate("(t)=>{ const q=StudyUI.qs.find(z=>z.w && z.w.en===t && z.t!=='intro'); return {tg:(StudyUI.qs[0]||{}).tg||'', n:StudyUI.qs.length, t:q?q.t:null, aud:!!(q&&q.aud), opts:q&&q.t==='blend'?q.opts:null}; }", TGT)
                if att == 1: print(f"   「{lbl}」 → [{has['tg']}] {has['n']}문제")
                if "★2" not in has["tg"]:
                    oops.append(f"「{lbl}」 눌렀는데 ★2 판이 아님({has['tg']})"); break
                if not (has["t"] == "blend" and has["aud"]):
                    await back_to_path(pg); continue
                nv += 1
                if BADV not in has["opts"]:
                    await back_to_path(pg); continue   # 이번 판 sun 보기에는 o 가 없음 — 다시
                nvo += 1
                last, taps, auto = await to_target(pg)
                if last != "target":
                    print(f"   시도 {att}: sun 문제 전에 끝남({last})"); await back_to_path(pg); continue
                await pg.wait_for_timeout(400)
                await pg.tap("#stQ .stBig[data-say]")   # 🔊 다시 듣기 (진짜 탭)
                scr = await pg.evaluate("""()=>{ const Q=document.getElementById('stQ');
                    const q=StudyUI.qs[StudyUI.i]||{};
                    return {kind:((Q.querySelector('.stKind')||{}).textContent||'').replace(q.tg||'@@','').trim(), say:(Q.querySelector('.stBig[data-say]')||{dataset:{}}).dataset.say||'',
                      row:[...Q.querySelectorAll('#bdRow .bdT')].map(e=>e.textContent.trim()).join(' '), opts:[...Q.querySelectorAll('.stOpt')].map(b=>b.textContent.trim()),
                      pic:!!Q.querySelector('.stPic'), ko:!!Q.querySelector('.stKo'), wrong:StudyUI.wrong, first:StudyUI.first}; }""")
                seen = dict(scr, att=att, taps=taps, auto=auto, lbl=lbl)
                await pg.screenshot(path=OUT + "audit_a_vhear_son.png")   # 🔊 · s ? n · 보기 화면
                print(f"   시도 {att}: 「{lbl}」 → 진짜 탭 {taps} · SOLVE {auto} → {scr['kind']} 🔊{scr['say']} 「{scr['row']}」 보기 {scr['opts']} · 그림 {scr['pic']} · 뜻 {scr['ko']}")
                if BADV in scr["opts"]:
                    k = scr["opts"].index(BADV)
                    await pg.tap(f"#stQ .stOpt[data-k='{k}']")   # 들은 대로(son 도 같은 소리) 「o」 를 탭
                    await pg.wait_for_timeout(600)
                    res = await pg.evaluate("""(k)=>{ const Q=document.getElementById('stQ'), b=[...Q.querySelectorAll('.stOpt')], q=StudyUI.qs[StudyUI.i]||{};
                        return {wrong:StudyUI.wrong, first:StudyUI.first, t2:!!q.t2, row:[...Q.querySelectorAll('#bdRow .bdT')].map(e=>e.textContent.trim()).join(''),
                          cls:b.map(x=>x.textContent.trim()+'='+x.className.replace(/stOpt|bdO/g,'').trim()).join(' / '), toast:((document.querySelector('.hyToast, #hyToast, .toast')||{}).textContent||'').trim().slice(0,60)}; }""", k)
                    seen["after"] = res
                    print(f"   「{BADV}」 탭 → 틀린 수 {scr['wrong']}→{res['wrong']} · 한 번 더(t2) {res['t2']} · 칸 「{res['row']}」 · 보기 모양 {res['cls']} · 알림 「{res['toast']}」")
                break
            print(f"   ({att}번 시작 · sun 이 듣고 모음 고르기였던 판 {nv} · 그중 보기에 o {nvo})")
            if not seen:
                if nv and not nvo:
                    print(f"   화면: sun 듣고 모음 고르기 판 {nv}번 모두 보기에 o 없음 (고쳐진 모양)")
                elif not oops:
                    print("   (참고) 화면에서 sun 듣고 모음 고르기 문제를 못 만남")
                    if not bad: oops.append("화면에서 sun 듣고 모음 고르기를 못 만남")
            else:
                if seen["say"] == TGT and BADV in seen["opts"] and "u" in seen["opts"]:
                    a = seen.get("after") or {}
                    wrong = bool(a) and a.get("wrong", 0) > seen["wrong"]
                    bad.append(f"화면: ★2 「{seen['kind']}」 🔊{TGT} 「{seen['row']}」 보기 {' | '.join(seen['opts'])} (그림·뜻 없음) — o 를 넣으면 son(같은 소리)"
                               + (f" · 들은 대로 o 탭하면 틀림(틀린 수 {seen['wrong']}→{a.get('wrong')})" if wrong else ""))
                else:
                    print("   이번 화면 보기에는 o 가 없음 (화면에서는 안 생김)")
        finally:
            await br.close()
    e = real_errs(errs)
    print("errs", e[:3])
    if oops: print("(시험 준비 문제 — 버그 판정과 별개)", " · ".join(oops))
    if bad:
        print("BAD 👂 sun(s_n) 듣고 모음 고르기 보기에 o — son 은 같은 소리라 o 를 고른 아이가 틀림 · " + " · ".join(bad))
        sys.exit(1)
    if oops:
        print("시험을 끝까지 못 함 — OK 로 보지 않음"); sys.exit(2)
    print(f"OK 👂 듣고 모음 고르기 보기에 소리 같은 모음(s_n 의 o = son)이 안 나옴 — 판 {NB}×2 · 씨앗 {seed['tot']}문제 · 화면 {att}번")
    sys.exit(0)

asyncio.run(main())
