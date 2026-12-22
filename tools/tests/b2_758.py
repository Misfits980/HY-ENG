"""(v758) 🍏 초1-2 단어 2 (basic2)
  ① 책 등록: G1-2 책 두 권 · 15과 × 20단어 = 45 Stage · 이름표(시트) 「G1-2」 그대로 · 새 책 「G1-2 단어 2」
  ② 그림 300장이 다 있고 실제로 그려짐(가로세로 > 0)
  ③ 예문 · 대화: 이 책을 볼 때만 data/b2.json · 다른 책은 예전 것 · 빈칸이 뜻에 맞게
  ④ 짧은 글 15편 — Stage 마다 그 과 단어만 · 중등 단어(mid) · 리스닝(jl)에는 voca 글이 안 나옴
  ⑤ 봇이 풀기: HY_ALL=1 이면 45 Stage 전부, 아니면 앞 · 가운데 · 끝 과 — ★1 → ★2 → 🚩 끝까지, 화면 사진"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright
SH = {}
async def play(pg, i, shot, tag):
    await pg.evaluate("(i)=>{ StudyUI.start(i,false); }", i); await pg.wait_for_timeout(250); types = {}
    for k in range(260):
        s = await pg.evaluate("""()=>{ if(document.getElementById('stDone').style.display!=='none') return {end:1}; const U=StudyUI,q=U.qs[U.i]; const im=[...document.querySelectorAll('#stQ img.wimg')]; const box=document.getElementById('stQ').getBoundingClientRect();
          return {t:q ? q.t+(q.hd?':'+q.hd:'')+(q.opic?':pic':'') : null, lk:!!U.locked, broken:im.filter(x=>x.complete && !x.naturalWidth).map(x=>x.src), over:document.documentElement.scrollWidth>innerWidth+1, txt:document.getElementById('stQ').innerText.indexOf('<img')>=0, low:(document.getElementById('stQ').innerText.match(/\\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|july|august|september|october|november|december)\\b/)||[])[0], off:[...document.querySelectorAll('#stQ .stOpt.pic .stStk')].some(b=>{ const i=b.querySelector('img'); if(!i) return false; const B=b.getBoundingClientRect(), I=i.getBoundingClientRect(); return Math.abs((B.left+B.right)-(I.left+I.right))>8; })}; }""")
        if s.get("end"): break
        if s["broken"]: return types, "그림 깨짐 " + str(s["broken"][:2])
        if s["over"]: return types, "가로로 넘침 " + str(s["t"])
        if s["low"]: return types, "소문자로 보임 " + s["low"] + " " + str(s["t"])
        if s["off"]: return types, "그림이 카드 가운데가 아님 " + str(s["t"])
        if s["txt"]: return types, "그림 글자가 그대로 보임 " + str(s["t"])
        t = s["t"]; types[t] = types.get(t, 0) + 1
        if shot and t and not s["lk"] and t not in SH.setdefault(tag, {}):
            await pg.wait_for_timeout(350); SH[tag][t] = 1; await pg.screenshot(path=OUT + f"b2_{tag}_{t.replace(':','_')}.png")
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
        r = await E("""()=>{ const L=Study.lessons('basic2'), B=Study.BOOKS.g12.sets, W=L.filter(x=>!x.fin).flatMap(x=>x.ws); return {sets:B, n:L.length, fin:L.filter(x=>x.fin).length, w:W.length, u:new Set(W.map(w=>w.en)).size, t:[...new Set(L.map(x=>x.title))], tag:[Study.tag('basic'),Study.tag('basic2')], lb:[Study.label('basic'),Study.label('basic2')], per:[...new Set(L.filter(x=>!x.fin).map(x=>x.ws.length))], noimg:W.filter(w=>!/class="wimg"/.test(w.emoji||'')).length, over:W.filter(w=>Study.lessons('basic').concat(Study.lessons('kinder')).some(x=>x.ws.some(y=>y.en===w.en))).map(w=>w.en)}; }""")
        ok(r["sets"] == ["basic", "basic2"] and r["n"] == 45 and r["fin"] == 15 and r["w"] == 300 and r["u"] == 300, f"① 책 {r['sets']} · Stage {r['n']} (🚩 {r['fin']}) · 단어 {r['w']}/{r['u']} · 한 판 {r['per']}")
        ok(r["tag"] == ["G1-2", "G1-2 단어 2"], f"① 시트 이름표 {r['tag']} · 화면 {r['lb']}"); ok(len(r["t"]) == 15, f"① 과 이름 {r['t']}"); ok(not r["over"], f"① 유치원 · 단어 1 과 겹침 {r['over']}")
        r = await E("""async ()=>{ const W=Study.lessons('basic2').filter(x=>!x.fin).flatMap(x=>x.ws), bad=[]; await Promise.all(W.map(async w=>{ const s=(w.emoji.match(/src="([^"]+)"/)||[])[1], i=new Image(); i.src=s; try{ await i.decode(); if(!i.naturalWidth) bad.push(w.en); }catch(e){ bad.push(w.en); } })); return bad; }""")
        ok(not r, f"② 그림 300장 {r or '모두 있음'}")
        r = await E("""()=>{ const L=Study.lessons('basic2').filter(x=>!x.fin), W=L.flatMap(x=>x.ws), out={s:[],t:[],f:[]}; Study.ctx('basic2'); W.forEach(w=>{ const k=B2X[w.en.toLowerCase()]; if(!k) return out.s.push(w.en); const A=k.s.map(x=>x[0]); for(let i=0;i<4;i++){ const s=Study.sentOf(w), full=s && s.pre+(s.cap?w.en.charAt(0).toUpperCase()+w.en.slice(1):dispEn(w.en))+s.post; if(!s || A.map(x=>x.toLowerCase()).indexOf(full.toLowerCase())<0) out.s.push(w.en+':'+full); } if(Study.sentsFull(w).length!==2) out.f.push(w.en); });
          Study.ctx('elem'); const e=byEnOf('easy'); const s2=Study.sentOf(e); Study.ctx('basic2'); return Object.assign(out, {elem:s2 && (s2.pre+'easy'+s2.post)}); function byEnOf(x){ return WORD_BANK.find(w=>w.en===x); } }""")
        ok(not r["s"] and not r["f"], f"③ 쉬운 예문만 {r['s'][:5]} · 두 문장 {r['f'][:5]}"); ok(r["elem"] and r["elem"] not in ("This game is easy.", "The test is easy for me."), f"③ 다른 책은 예전 예문 {r['elem']!r}")
        r = await E("""()=>{ const s=Study.load(); s.rdd={}; const o={b:[],m:0,j:0,v:0}; Study.lessons('basic2').forEach(x=>{ const g=Study.storyFor('basic2',x); if(!g) return o.b.push(x.n+' 없음'); const U=Study.lessons('basic2').find(y=>y.fin && y.pn===x.pn).ws.map(w=>w.en); g.st.ws.forEach(w=>{ if(U.indexOf(w)<0) o.b.push(x.n+' '+w); }); });
          Study.lessons('mid').forEach(x=>{ if(Study.storyFor('mid',x)) o.m++; }); Study.lessons('jl').forEach(x=>{ if(Study.storyFor('jl',x)) o.j++; }); Study.lessons('mv0').concat(Study.lessons('mv1')).forEach(x=>{ if(Study.storyFor(Study.lessons('mv0').indexOf(x)>=0?'mv0':'mv1',x)) o.v++; }); return o; }""")
        ok(not r["b"], f"④ 짧은 글 — 그 과 단어 {r['b']}"); ok(r["m"] == 0 and r["j"] == 0 and r["v"] > 100, f"④ 중등 단어 {r['m']} · 리스닝 {r['j']} = 0 · voca 두 책 {r['v']} Stage 그대로")
        idx = list(range(45)) if os.environ.get("HY_ALL") else [0, 2, 3, 13, 21, 41, 42, 44]
        await E("()=>{ const s=Study.load(); s.book='g12'; s.set='basic2'; Study.save(); StudyUI.open(); StudyUI.book='g12'; StudyUI.set='basic2'; StudyUI.path(); }"); await pg.wait_for_timeout(500); await pg.screenshot(path=OUT + "b2_pad_path.png")
        tot = {}
        for tier in (1, 2, 3):
            for i in idx:
                if tier > 1 and await E("(i)=>Study.lessons('basic2')[i].fin", i): continue
                ty, er = await play(pg, i, True, "pad"); 
                for k, v in ty.items(): tot[k] = tot.get(k, 0) + v
                lv = await E("(i)=>Study.lv('basic2', Study.lessons('basic2')[i].n)", i)
                if er or lv < 1: ok(False, f"⑤ ★{tier} Stage {i}: {er} · 별 {lv} · {ty}")
                await E("()=>{ StudyUI.path(); }"); await pg.wait_for_timeout(60)
        ok(True, f"⑤ 패드 {len(idx)} Stage × ★1~3 끝까지 · 문제 모양 {tot}")
        ph = await br.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True); ph.on("pageerror", lambda e: errs.append("폰 " + str(e))); await boot(ph)
        await ph.evaluate("async ()=>{ await Promise.all([loadEasy(), loadTalk()]); const s=Study.load(); s.book='g12'; s.set='basic2'; Study.save(); StudyUI.open(); StudyUI.book='g12'; StudyUI.set='basic2'; StudyUI.path(); }"); await ph.wait_for_timeout(500); await ph.screenshot(path=OUT + "b2_ph_path.png")
        for i in (12, 13, 14):
            ty, er = await play(ph, i, True, "ph"); ok(not er, f"⑤ 폰 Stage {i} {er or ''} {ty}"); await ph.evaluate("()=>StudyUI.path()"); await ph.wait_for_timeout(60)
        ok(not real_errs(errs), f"오류 {real_errs(errs)[:3]}")
        await br.close()
    print("=> " + ("모두 통과" if not bad else f"실패 {len(bad)}: {bad}")); sys.exit(1 if bad else 0)
asyncio.run(main())
