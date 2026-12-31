# v778 데일리 30 그래픽 — 글자판 ⌫ · 답한 뒤에도 전투 그림이 그대로 · 밝은 화면의 안 보이던 글자 · 빈칸 뒤 쉼표 · 짝 단어 빈칸 · 리본 한 줄 · 연속 정답 그림
import asyncio, sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import qa_d30
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: bad.append(m)
# 글자와 그 밑 바탕의 밝기 차이(4.5 가 글, 3 이 큰 글) — 바탕은 색이 있는 첫 부모 (그림 바탕은 못 봄 → 기본값 bg)
CON = """([sel, bg])=>{ const e=document.querySelector(sel); if(!e) return null; const P=c=>{ const m=(c.match(/[\\d.]+/g)||[]).map(Number); return m.length>3?m:[...m,1]; };
  const L=c=>{ const f=c.slice(0,3).map(v=>{ v/=255; return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4); }); return .2126*f[0]+.7152*f[1]+.0722*f[2]; };
  let b=bg; if(!b){ let n=e; while(n){ const c=P(getComputedStyle(n).backgroundColor); if(c[3]>.9){ b=c; break; } n=n.parentElement; } b=b||[255,255,255,1]; }
  const x=L(P(getComputedStyle(e).color)), y=L(b); return Math.round((Math.max(x,y)+.05)/(Math.min(x,y)+.05)*100)/100; }"""
WOOD = [226, 172, 116, 1]
STRIP = """()=>{ const B=document.getElementById('stBt'), F=document.getElementById('stFoot').getBoundingClientRect(), r=B.getBoundingClientRect();
  const cut=[...document.querySelectorAll('#stQ .stOpt, #stQ .stPrompt')].filter(e=>e.getBoundingClientRect().bottom>F.top+4).length;
  return {on:getComputedStyle(B).display!=='none' && r.height>40, cut, h:[...document.querySelectorAll('#stQ .stOpt')].map(e=>Math.round(e.getBoundingClientRect().height))[0]||0, t:(StudyUI.qs[StudyUI.i]||{}).t, lk:!!StudyUI.locked, brk:!!StudyUI._brk}; }"""
async def main():
    css = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "css", "hy.css"), encoding="utf-8").read()
    ok(len(re.findall(r"@keyframes bdPop\b", css)) == 1 and len(re.findall(r"@keyframes stHop\b", css)) == 1, "움직임 이름이 겹치지 않음 (bdPop · stHop)")
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        async def page(w, h):
            pg = await b.new_page(viewport={"width": w, "height": h}, has_touch=True, is_mobile=True); pg.on("pageerror", lambda e: errs.append(str(e)[:160])); await boot(pg); return pg
        # ① 패드 — 답해도 전투 그림이 안 사라지고 · 보기가 안 가리고 · 크게 안 줄어듦
        for w, h in ((820, 1180), (1180, 820)):
            pg = await page(w, h); E = pg.evaluate; lost = []; cut = []; shr = []; n = 0
            for st in ("t1", "t4", "t3"):
                await E(qa_d30.SETUP, ["elem", st]); await E("()=>StudyUI.start(0,false)"); await pg.wait_for_timeout(700); seen = {}
                for k in range(45):
                    a = await E(STRIP)
                    if a["brk"] or a["lk"] or not a["t"] or a["t"] == "intro" or seen.get(a["t"], 0) >= 2: await E(SOLVE, False); await pg.wait_for_timeout(60); continue
                    seen[a["t"]] = seen.get(a["t"], 0) + 1; await pg.wait_for_timeout(120); a = await E(STRIP); await E(SOLVE, False); await pg.wait_for_timeout(260); c = await E(STRIP)
                    if c["t"] != a["t"] or not c["lk"]: continue
                    n += 1
                    if a["on"] and not c["on"]: lost.append(a["t"])
                    if c["cut"]: cut.append(a["t"])
                    if a["h"] and c["h"] < a["h"] * .8: shr.append((a["t"], a["h"], c["h"]))
            ok(n >= 8 and not lost, f"{w}×{h}: 답한 뒤에도 전투 그림이 그대로 ({n}문제) {lost[:4]}")
            ok(not cut, f"{w}×{h}: 아래 띠가 보기 · 문제를 안 가림 {cut[:4]}"); ok(not shr, f"{w}×{h}: 보기가 확 줄지 않음 {shr[:3]}")
            await pg.close()
        # ② 글자판 ⌫ — 다른 글자와 같은 높이 (G1-2 · G3-4 · 중등)
        pg = await page(390, 844); E = pg.evaluate
        for S in ("basic", "elem", "mv0"):
            await E(qa_d30.SETUP, [S, "t3"]); await E("()=>StudyUI.start(0,false)"); await pg.wait_for_timeout(600); r = None
            for k in range(60):
                r = await E("()=>{ const a=document.querySelector('.kdK:not(.bk):not(.sp)'), b=document.querySelector('.kdK.bk'); return a&&b&&!StudyUI.locked ? [a.offsetHeight,b.offsetHeight,Math.round(a.getBoundingClientRect().top)-0,Math.round(b.getBoundingClientRect().left)] : null; }")
                if r: break
                await E(SOLVE, False); await pg.wait_for_timeout(60)
            ok(r and abs(r[0] - r[1]) <= 2, f"{S}: ⌫ 가 다른 글자와 같은 높이 {r}")
        # ③ 연속 정답 그림이 다음 문제를 안 덮음 · 쉼표는 빈칸에 붙음 · 짝 단어 빈칸이 채워짐
        r = await E("()=>{ const C=document.getElementById('stCut'); C.classList.add('on'); StudyUI.show(); return C.classList.contains('on'); }"); ok(not r, "연속 정답 그림은 다음 문제에서 꺼짐")
        await E("async ()=>{ await loadBex(); }")
        r = await E("""()=>{ const Q=document.getElementById('stQ'), w=Study.word('yesterday')||Study.lessons('g56')[0].ws[0]; StudyUI.set='g56'; StudyUI.qs=[{t:'sent', w, opts:[w,w,w,w], st:{pre:'It rained really hard on the ', post:', so we played inside.', ko:'비'}, so:0}]; StudyUI.i=0; StudyUI._brk=false; StudyUI.locked=false;
          try{ StudyUI.show(); }catch(e){ return 'err '+e.message; } const n=Q.querySelector('.stSent .uNb'); return n ? [n.textContent.trim().slice(-1), getComputedStyle(n).whiteSpace] : Q.querySelector('.stSent') && Q.querySelector('.stSent').innerHTML; }""")
        ok(isinstance(r, list) and r == [",", "nowrap"], f"빈칸 뒤 쉼표가 빈칸과 한 덩어리 {r}")
        await E(qa_d30.SETUP, ["mv0", "t4"]); await E("()=>StudyUI.start(0,false)"); await pg.wait_for_timeout(600)
        for k in range(8):
            r = await E("()=>{ const L=[]; Study.lessons('mv0').slice(0,30).forEach((x,i)=>{ if(!x.fin && !L.length) (Study._bt('mv0',i,1)||[]).concat(Study._bt('mv0',i,3)||[]).forEach(q=>{ if(q.t==='rel' && q.x && q.x.kd==='f') L.push(q); }); }); if(!L.length) return 0; StudyUI.qs=[L[0]]; StudyUI.i=0; StudyUI._brk=false; StudyUI.locked=false; StudyUI.show(); return 1; }")
            if r: break
        if r:
            await pg.wait_for_timeout(200); a = await E("()=>{ const u=document.querySelector('.xfU'); return u && getComputedStyle(u).color; }"); await E(SOLVE, False); await pg.wait_for_timeout(300)
            c = await E("()=>{ const u=document.querySelector('.xfU'); return u && [u.textContent, StudyUI.qs[0].ans]; }"); ok(a and a.endswith(", 0)") and c and c[0] == c[1], f"짝 단어 빈칸: 밑줄 하나 → 답한 뒤 채워짐 {a} {c}")
        else: ok(False, "짝 단어 문제를 못 찾음")
        # ④ 밝은 화면에서 안 보이던 글자
        for S, sel, bg in (("mv0", ".stSay.rdAll", None), ("mv0", ".rdAgain summary", [255, 255, 255, 1]), ("basic", ".rdAgain summary", WOOD), ("basic", ".stKoHint", WOOD)):
            v = await E("""([S, sel])=>{ StudyUI.set=S; StudyUI.book=Study.bookOf(S); StudyUI.view('stLesson'); const Q=document.getElementById('stQ');
              Q.innerHTML='<div class="stPrompt sent"><button class="stSay rdAll">🔊 전체 듣기</button><details class="rdAgain"><summary>📖 글 다시 보기</summary></details><div class="stKoHint">💡 빈칸</div></div>'; return document.getElementById('scStudy').className; }""", [S, sel])
            await pg.wait_for_timeout(80); c = await E(CON, [sel, bg]); ok(c and c >= 3, f"{S} {sel} 글자가 보임 (대비 {c})")
        # ⑤ 그려 둔 그림이 있는 단어(finger)도 그림과 글자가 한 줄
        r = await E("""()=>{ const Q=document.getElementById('stQ'); Q.innerHTML='<div class="stOpts"><button class="stOpt en sfs"><i><img class="wimg" src="assets/words/toe.webp"></i>toe</button></div>'; const b=Q.querySelector('.stOpt'), i=b.querySelector('i').getBoundingClientRect(), g=document.createRange(); g.selectNode(b.lastChild); const t=g.getBoundingClientRect(); return [Math.round(i.left), Math.round(i.right), Math.round(t.left), Math.round(Math.abs((i.top+i.bottom)/2-(t.top+t.bottom)/2))]; }""")
        ok(r[2] >= r[1] - 1 and r[3] <= 14, f"그림 옆에 글자 (한 줄) {r}")
        # ⑤-2 긴 단어 둘(짝 단어)이 가운데서 끊기지 않음 · 사이트 워드 짧은 단어 연잎이 홀쭉하지 않음
        r = await E("""()=>{ StudyUI.set='mv0'; StudyUI.book='mid'; StudyUI.view('stLesson'); const w={...Study.lessons('mv0')[0].ws[0], en:'communicate'}; StudyUI.qs=[{t:'rel',w,so:1,ans:'communication',opts:['communication','work','camp','free'],x:{kd:'f',ako:'의사소통',why:''}}]; StudyUI.i=0; StudyUI.locked=false; StudyUI._brk=false; StudyUI.show(); StudyUI.xfFill(StudyUI.qs[0],true);
          const e=document.querySelector('.stEn.xf'), u=e.querySelector('u'), g=document.createRange(); g.selectNodeContents(e.firstChild); const P=e.closest('.stPrompt').getBoundingClientRect(), R=u.getBoundingClientRect(); return [g.getClientRects().length, u.getClientRects().length, R.left>=P.left && R.right<=P.right]; }""")
        ok(r == [1, 1, True], f"짝 단어: 긴 단어가 가운데서 안 끊김 {r}")
        r = await E("""()=>{ StudyUI.set='sight'; StudyUI.book='k'; StudyUI.view('stLesson'); const Q=document.getElementById('stQ'); Q.innerHTML='<div class="stFind"><button class="stOpt fw">I</button><button class="stOpt fw">a</button></div><div class="stSentKo">해석</div>'; const s=getComputedStyle(Q.querySelector('.stSentKo')).color; return [...Q.querySelectorAll('.fw')].map(b=>b.offsetWidth).concat(s); }""")
        ok(r[0] >= 70 and r[1] >= 70 and r[2] == "rgb(255, 255, 255)", f"사이트 워드 연잎 너비 · 해석 색 {r}")
        await pg.close()
        # ⑤-3 (v779) 아주 긴 단어 — 머리 단어 · 글자 칸 · 짝 카드 · 돌
        MK = """([S, m])=>{ const P=Study.lessons(S)[0].ws, W=e=>({...P[0], en:e, ko:'뜻'}); StudyUI.set=S; StudyUI.book=Study.bookOf(S); StudyUI.view('stLesson');
          const q = m==='head' ? {t:'e2k', w:W('misunderstanding'), opts:P.slice(0,4)} : m==='slot' ? {t:'kdict', w:W(S==='mv0'?'misunderstanding':'traffic light'), cz:{pre:'It is a ', post:'.', ko:'뜻'}} : m==='grp' ? {t:'intro', hd:'grp', w:P[0], ws:[P[0]], x:{rows:[['unfortunately','↔ 반대말','fortunately (다행히도)'],['misunderstanding','≈ 비슷한 말','confusion']]}} : {t:'listen', w:W('police car'), opts:['police car','calm down','skateboard','according to'].map(W)};
          StudyUI.qs=[q]; StudyUI.i=0; StudyUI.locked=false; StudyUI._brk=false; StudyUI.show(); }"""
        CUT = """()=>{ const bad=[]; document.querySelectorAll('#stQ .stEn, #stQ .grpR b, #stQ .grpR span').forEach(e=>{ const w=document.createTreeWalker(e, 4); let n; while((n=w.nextNode())){ const re=/[A-Za-z]{6,}/g; let m; while((m=re.exec(n.data))){ const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[0].length); const L=[...r.getClientRects()].filter(x=>x.width>1); if(L.length>1 && Math.abs(L[L.length-1].top-L[0].top)>4) bad.push(m[0]); } } }); return bad; }"""
        for w, h in ((390, 844), (360, 640), (820, 1180), (1180, 820)):
            pg = await page(w, h); E = pg.evaluate
            for S, m in (("mv0", "head"), ("mv0", "slot"), ("basic2", "slot"), ("mv0", "grp"), ("basic2", "stone")):
                await E(qa_d30.SETUP, [S, "t1"]); await E("()=>StudyUI.start(0,false)"); await pg.wait_for_timeout(250); await E(MK, [S, m]); await pg.wait_for_timeout(250)
                if m == "slot": r = await E("()=>{ const L=[...document.querySelectorAll('#stSlots span:not(.kkCur):not(.sp)')].map(x=>x.getBoundingClientRect()); return [L.length, new Set(L.map(x=>Math.round(x.top/6))).size, L[0].left>=0 && L[L.length-1].right<=innerWidth]; }"); ok(r[0] >= 12 and r[1] == 1 and r[2], f"{w}×{h} {S}: 긴 단어 글자 칸이 한 줄 {r}")
                elif m == "stone": r = await E("()=>[...document.querySelectorAll('#stQ .stOpt')].map(b=>{ const c=b.getBoundingClientRect(), r=document.createRange(); r.selectNodeContents(b); return Math.round(r.getBoundingClientRect().width/Math.min(c.width, c.height*260/157)*100); })"); ok(len(r) == 4 and max(r) <= 80, f"{w}×{h} {S}: 긴 단어가 돌 안 {r}")
                else: r = await E(CUT); ok(not r, f"{w}×{h} {S} {m}: 단어가 가운데서 안 끊김 {r}")
            await pg.close()
        # ⑥ 끝 화면 리본 — 「보라 별 2!」도 한 줄 · 리본 안
        for w, h in ((390, 844), (360, 640), (1024, 768)):
            pg = await page(w, h); E = pg.evaluate
            for S in ("basic", "g56", "mv0"):
                await E(qa_d30.SETUP, [S, "t3"]); await E("()=>StudyUI.start(0,false)"); await pg.wait_for_timeout(400)
                for k in range(70):
                    if await E("()=>document.getElementById('scStudy').classList.contains('vDone')"): break
                    await E(SOLVE, False); await pg.wait_for_timeout(40)
                await pg.wait_for_timeout(900)
                r = await E("()=>{ const t=document.querySelector('#stDone .stBigT'), b=t&&t.closest('.vRib'); if(!b) return null; const g=document.createRange(); g.selectNodeContents(t); const x=[...g.getClientRects()], z=b.getBoundingClientRect(), y=g.getBoundingClientRect(); const tops=[...new Set(x.map(q=>Math.round(q.top/8)))]; return [t.textContent, Math.round(y.height), parseFloat(getComputedStyle(t).fontSize), y.left>=z.left+4 && y.right<=z.right-4, z.left>=-2 && z.right<=innerWidth+2]; }")
                ok(r and r[1] < r[2] * 2.2 * (1.6 if w > 700 else 1) and r[3] and r[4], f"{w}×{h} {S}: 리본 한 줄 {r}")
            await pg.close()
        ok(not errs, f"페이지 오류 {errs[:2]}"); await b.close()
    print("=> 모두 통과" if not bad else f"=> 실패 {len(bad)}"); sys.exit(1 if bad else 0)
asyncio.run(main())
