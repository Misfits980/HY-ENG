"""(v759) 🍀 초3-4 단어 2 (elem2)
  ① 책 등록: G3-4 책 두 권 · 20과 × 30단어 = 80 Stage · 이름표(시트) 「G3-4」 그대로 · 새 책 「G3-4 단어 2」 · 다른 책 Stage 번호 · 단어가 안 바뀜(G5-6 예전 묶음)
  ② 그림 없음(초3 부터) · 발음 소리 600 다 있음 · 나라 · 명절 이름은 대문자로 보임
  ③ 예문 · 대화: 이 책을 볼 때만 data/b4.json · 다른 책은 예전 것
  ④ 짧은 글 20편 — Stage 마다 그 과 단어만
  ⑤ 봇이 풀기: HY_ALL=1 이면 80 Stage 전부, 아니면 몇 과 — ★1 → ★2 → ★3 → 🚩 끝까지, 화면 사진"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright
SH = {}
G56 = "58b3f0d485"   # main(v756) 의 G5-6 Stage 목록 지문
async def play(pg, i, shot, tag):
    await pg.evaluate("(i)=>{ StudyUI.start(i,false); }", i); await pg.wait_for_timeout(250); types = {}
    for k in range(260):
        s = await pg.evaluate("""()=>{ if(document.getElementById('stDone').style.display!=='none') return {end:1}; const U=StudyUI,q=U.qs[U.i]; const im=[...document.querySelectorAll('#stQ img.wimg')]; const box=document.getElementById('stQ').getBoundingClientRect();
          return {t:q ? q.t+(q.hd?':'+q.hd:'')+(q.opic?':pic':'') : null, lk:!!U.locked, broken:im.filter(x=>x.complete && !x.naturalWidth).map(x=>x.src), over:document.documentElement.scrollWidth>innerWidth+1, txt:document.getElementById('stQ').innerText.indexOf('<img')>=0, low:(document.getElementById('stQ').innerText.match(/\\b(korea|japan|china|america|england|france|germany|italy|spain|canada|mexico|brazil|india|vietnam|thailand|russia|australia|egypt|asia|europe|africa|korean|american|french|mars|venus|jupiter|christmas|santa|halloween|thanksgiving|easter)\\b/)||[])[0], off:[...document.querySelectorAll('#stQ .stOpt.pic .stStk')].some(b=>{ const i=b.querySelector('img'); if(!i) return false; const B=b.getBoundingClientRect(), I=i.getBoundingClientRect(); return Math.abs((B.left+B.right)-(I.left+I.right))>8; })}; }""")
        if s.get("end"): break
        if s["broken"]: return types, "그림 깨짐 " + str(s["broken"][:2])
        if s["over"]: return types, "가로로 넘침 " + str(s["t"])
        if s["low"]: return types, "소문자로 보임 " + s["low"] + " " + str(s["t"])
        if s["off"]: return types, "그림이 카드 가운데가 아님 " + str(s["t"])
        if s["txt"]: return types, "그림 글자가 그대로 보임 " + str(s["t"])
        t = s["t"]; types[t] = types.get(t, 0) + 1
        if shot and t and not s["lk"] and t not in SH.setdefault(tag, {}):
            await pg.wait_for_timeout(350); SH[tag][t] = 1; await pg.screenshot(path=OUT + f"b4_{tag}_{t.replace(':','_')}.png")
        await pg.evaluate(SOLVE, False); await pg.wait_for_timeout(12)
    else: return types, "안 끝남"
    return types, None
async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(); pg = await br.new_page(viewport={"width": 820, "height": 1180}); pg.on("pageerror", lambda e: errs.append(str(e))); await boot(pg); E = pg.evaluate
        await E("async ()=>{ await Promise.all([loadEasy(), loadTalk(), loadRd(), DexData.load(1), DexData.load(2)]); loadXt(); for(let i=0;i<100 && !Object.keys(XT.st).length;i++) await new Promise(z=>setTimeout(z,50)); }")
        r = await E("""()=>{ const L=Study.lessons('elem2'), B=Study.BOOKS.g34.sets, W=L.filter(x=>!x.fin).flatMap(x=>x.ws); return {sets:B, n:L.length, fin:L.filter(x=>x.fin).length, w:W.length, u:new Set(W.map(w=>w.en)).size, t:[...new Set(L.map(x=>x.title))], tag:[Study.tag('elem'),Study.tag('elem2')], lb:[Study.label('elem'),Study.label('elem2')], per:[...new Set(L.filter(x=>!x.fin).map(x=>x.ws.length))], pic:W.filter(w=>w.emoji).length, lv3:W.filter(w=>w.level===3).length, over:W.filter(w=>['kinder','basic','basic2','elem'].some(s=>Study.lessons(s).some(x=>x.ws.some(y=>y.en===w.en)))).map(w=>w.en),
          g56:Study.lessons('g56').map(x=>x.n+':'+x.ws.map(w=>w.en).join(',')).join('|')}; }""")
        ok(r["sets"] == ["elem", "elem2"] and r["n"] == 80 and r["fin"] == 20 and r["w"] == 600 and r["u"] == 600, f"① 책 {r['sets']} · Stage {r['n']} (🚩 {r['fin']}) · 단어 {r['w']}/{r['u']} · 한 판 {r['per']}")
        ok(r["tag"] == ["G3-4", "G3-4 단어 2"], f"① 시트 이름표 {r['tag']} · 화면 {r['lb']}"); ok(len(r["t"]) == 20, f"① 과 이름 {r['t']}"); ok(not r["over"], f"① 유치원 · 초1-2 · 단어 1 과 겹침 {r['over']}"); ok(not r["pic"] and not r["lv3"], f"② 그림 {r['pic']} · 중등 수준 표시 {r['lv3']} = 0")
        import hashlib; h=hashlib.md5(r["g56"].encode()).hexdigest()[:10]; ok(h == G56, f"① G5-6 Stage 번호 · 단어 그대로 {h}")
        r = await E("""async ()=>{ const L=new Set(await (await fetch('audio/list.json')).json()); return Study.lessons('elem2').filter(x=>x.fin).flatMap(x=>x.ws).filter(w=>!L.has(w.en.toLowerCase()) && !L.has(w.en.toLowerCase().replace(/[^a-z0-9]+/g,'_'))).map(w=>w.en); }""")
        ok(not r, f"② 발음 없는 단어 {r}")
        r = await E("""()=>{ const L=Study.lessons('elem2').filter(x=>!x.fin), W=L.flatMap(x=>x.ws), out={s:[],t:[],f:[]}; Study.ctx('elem2'); W.forEach(w=>{ const k=B4X[w.en.toLowerCase()]; if(!k) return out.s.push(w.en); const A=k.s.map(x=>x[0]); for(let i=0;i<4;i++){ const s=Study.sentOf(w), full=s && s.pre+(s.cap?w.en.charAt(0).toUpperCase()+w.en.slice(1):dispEn(w.en))+s.post; if(!s || A.map(x=>x.toLowerCase()).indexOf(full.toLowerCase())<0) out.s.push(w.en+':'+full); } if(Study.sentsFull(w).length!==2) out.f.push(w.en); });
          Study.ctx('g56'); const e=WORD_BANK.find(w=>w.en==='volcano'), s2=Study.sentOf(e); Study.ctx('elem2'); return Object.assign(out, {o:s2 && (s2.pre+'volcano'+s2.post)}); }""")
        ok(not r["s"] and not r["f"], f"③ 이 책 예문만 {r['s'][:5]} · 두 문장 {r['f'][:5]}"); ok(r["o"] and r["o"] not in ("The volcano is very hot inside.", "Smoke came out of the volcano."), f"③ 다른 책은 예전 예문 {r['o']!r}")
        r = await E("""()=>{ const s=Study.load(); s.rdd={}; const o={b:[]}; Study.lessons('elem2').forEach(x=>{ const g=Study.storyFor('elem2',x); if(!g) return o.b.push(x.n+' 없음'); const U=Study.lessons('elem2').find(y=>y.fin && y.pn===x.pn).ws.map(w=>w.en); g.st.ws.forEach(w=>{ if(U.indexOf(w)<0) o.b.push(x.n+' '+w); }); }); return o; }""")
        ok(not r["b"], f"④ 짧은 글 — 그 과 단어 {r['b']}")
        idx = list(range(80)) if os.environ.get("HY_ALL") else [0, 3, 25, 60, 63, 66, 71, 74, 79]
        await E("()=>{ const s=Study.load(); s.book='g34'; s.set='elem2'; Study.save(); StudyUI.open(); StudyUI.book='g34'; StudyUI.set='elem2'; StudyUI.path(); }"); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + "b4_pad_path.png")
        tot = {}
        for tier in (1, 2, 3):
            for i in idx:
                if tier > 1 and await E("(i)=>Study.lessons('elem2')[i].fin", i): continue
                ty, er = await play(pg, i, True, "pad"); 
                for k, v in ty.items(): tot[k] = tot.get(k, 0) + v
                lv = await E("(i)=>Study.lv('elem2', Study.lessons('elem2')[i].n)", i)
                if er or lv < 1: ok(False, f"⑤ ★{tier} Stage {i}: {er} · 별 {lv} · {ty}")
                await E("()=>{ StudyUI.path(); }"); await pg.wait_for_timeout(60)
        ok(True, f"⑤ 패드 {len(idx)} Stage × ★1~3 끝까지 · 문제 모양 {tot}")
        ph = await br.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True); ph.on("pageerror", lambda e: errs.append("폰 " + str(e))); await boot(ph)
        await ph.evaluate("async ()=>{ await Promise.all([loadEasy(), loadTalk()]); const s=Study.load(); s.book='g34'; s.set='elem2'; Study.save(); StudyUI.open(); StudyUI.book='g34'; StudyUI.set='elem2'; StudyUI.path(); }"); await ph.wait_for_timeout(500); await ph.screenshot(path=OUT + "b4_ph_path.png")
        for i in (60, 68, 74):
            ty, er = await play(ph, i, True, "ph"); ok(not er, f"⑤ 폰 Stage {i} {er or ''} {ty}"); await ph.evaluate("()=>StudyUI.path()"); await ph.wait_for_timeout(60)
        ok(not real_errs(errs), f"오류 {real_errs(errs)[:3]}")
        await br.close()
    print("=> " + ("모두 통과" if not bad else f"실패 {len(bad)}: {bad}")); sys.exit(1 if bad else 0)
asyncio.run(main())
