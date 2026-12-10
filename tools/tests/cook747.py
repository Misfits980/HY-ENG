"""(v747) 🍳 요리 모드 — 사용자: 「올리기 전에 우리 요리 모드랑 음식 재료 · 낚시하는 생선 그 외 것들을 추가해 보자」
   ① 요리 목록 — 📖 도감 · 🔒 eel rice bowl (Rosa ❤️ 3) · 새 요리 16 (모두 29)
   ② 손맛 놀이 — 재료 듣기(Put in) → Chop → Stir (curry) · 끝까지 해야 재료를 씀 · ✕ = 재료 그대로
   ③ 완성 — ★ 별 · 가방에 curry + dq 별 · 📖 첫 요리 🪙 +10 · 먹으면 별만큼 🍀 lucky
   ④ 다른 동사 — Mix · Flip (pancake) · Fry (grilled fish = 🐟) · Bake (butter cookie) 끝까지 됨
   ⑤ Rosa 식당 — 주문 3 · ★ 모자라면 못 줌 · 주면 🪙 + 선물 + ❤️ · ❤️3 = eel rice bowl 배움 · eel 은 가방의 장어를 씀
   ⑥ 🍄 줍기 — 버섯 2 · 하루 한 번 · 밤은 가을만
   ⑦ 🛒 마트 — 🥚🥛🧀🧈🧂 + 새 씨앗 6 · 밭에 rice 심기 · 다 자란 모양
   ⑧ (v747b) 사용자 「요리를 못하면 탄 요리가 나와야지 · 감탄사도」 — Fry 계속 누르면 탐 → burnt food (재료는 씀) · 「Oh no!」 · 먹으면 Yuck · 감탄사 3단계"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright
bad = []; errs = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
SETUP = """()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('QAFS1')); localStorage.setItem('hyeng_nick', '포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); localStorage.setItem('hyeng_proto_bait', '30'); localStorage.setItem('hyeng_proto_baitok','1'); }"""
async def put_steps(pg):
    """재료 듣기 단계 = 맞는 것 누르기"""
    for _ in range(12):
        s = await pg.evaluate("()=>{ const S=COOKX._s(); const st=S.steps[S.si]; return st ? st.k : null; }")
        if s != "put": return
        si0 = await pg.evaluate("()=>COOKX._s().si")
        await pg.evaluate("()=>{ const S=COOKX._s(), n=S.steps[S.si].n, nm=n==='🐟'?'fish':n; const b=[...document.querySelectorAll('#ckStage [data-w]')].find(b=>b.dataset.w===nm); if(b) b.click(); else console.log('PUTMISS', nm, document.getElementById('ckStage') && document.getElementById('ckStage').innerHTML.slice(0,200)); }")
        for _ in range(20):   # (v747b) 느린 시험 기계 — 다음 단계가 될 때까지
            await pg.wait_for_timeout(150)
            if await pg.evaluate("(s)=>COOKX._s().si!==s", si0): break
async def verb(pg, shot=None):
    k = await pg.evaluate("()=>{ const S=COOKX._s(); const st=S.steps[S.si]; return st ? st.k : null; }")
    si0 = await pg.evaluate("()=>COOKX._s().si")
    if shot: await pg.screenshot(path=OUT + shot)
    if k == "chop":
        for _ in range(6):
            await pg.evaluate("()=>{ const t=document.querySelector('#ckStage .ckIng.tg'); const r=t.getBoundingClientRect(); t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true, clientX:r.left+r.width/2, clientY:r.top+r.height/2})); }")
            await pg.wait_for_timeout(120)
    elif k == "mix":
        for _ in range(12):
            await pg.evaluate("()=>{ const s=document.getElementById('ckStage'); s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true, clientX:10, clientY:10})); }")
            await pg.wait_for_timeout(60)
    elif k == "stir":
        await pg.evaluate("""()=>{ const s=document.getElementById('ckStage'), p=document.getElementById('ckPot').getBoundingClientRect(), cx=p.left+p.width/2, cy=p.top+p.height/2;
            s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true, clientX:cx+60, clientY:cy, pointerId:1}));
            for(let i=1;i<=80;i++){ const a=i/80*3.3*6.283; s.dispatchEvent(new PointerEvent('pointermove',{bubbles:true, clientX:cx+Math.cos(a)*60, clientY:cy+Math.sin(a)*60, pointerId:1})); } }""")
    elif k == "fry":
        await pg.evaluate("()=>{ document.getElementById('ckHold').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }")
        for _ in range(60):
            h = await pg.evaluate("()=>{ const e=document.getElementById('ckHt'); return e ? parseFloat(e.style.left)||0 : -1; }")
            if h < 0: break
            ev = "pointerup" if h > 68 else "pointerdown"
            if ev: await pg.evaluate("(e)=>{ const b=document.getElementById('ckHold'); if(b) b.dispatchEvent(new PointerEvent(e,{bubbles:true})); }", ev)
            await pg.wait_for_timeout(120)
            if await pg.evaluate("()=>!document.getElementById('ckHold')"): break
    elif k == "flip":
        for _ in range(2):   # (v747b) 두 번 다 놓치면 탐 → 페이지 안에서 바늘이 초록 칸일 때 바로 톡
            await pg.evaluate("()=>new Promise(res=>{ const t0=performance.now(), cnt=()=>document.querySelectorAll('#ckDots i.on').length, c0=cnt(); const f=()=>{ const n=document.getElementById('ckNd'), b=document.getElementById('ckT'); if(!n||!b) return res(-1); if(cnt()>c0) return res(1); const x=parseFloat(n.style.left)||0; if(x>=45 && x<=55 || performance.now()-t0>8000) b.click(); if(cnt()>c0 || performance.now()-t0>9000) return res(x); requestAnimationFrame(f); }; f(); })")
            await pg.wait_for_timeout(200)
    elif k == "bake":
        await pg.evaluate("()=>new Promise(res=>{ const t0=performance.now(); const f=()=>{ const n=document.getElementById('ckNd'), b=document.getElementById('ckT'); if(!n||!b) return res(-1); const x=parseFloat(n.style.left)||0; if(x>=66 && x<=78 || performance.now()-t0>9000){ b.click(); return res(x); } requestAnimationFrame(f); }; f(); })")
    for _ in range(60):   # (v747b) 감탄사 말풍선 0.85초 뒤 다음 단계 — 느린 시험 기계에선 타이머가 늦음 → 단계가 바뀔 때까지
        await pg.wait_for_timeout(150)
        if await pg.evaluate("(s)=>COOKX._s().si!==s || !!document.querySelector('#ckC .ckDone')", si0): break
    await pg.wait_for_timeout(300)
    return k
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 820, "height": 1180}, has_touch=True)
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1"); await pg.wait_for_timeout(400)
        await pg.evaluate(SETUP); await pg.reload(); await pg.wait_for_timeout(2600)
        await pg.evaluate("()=>HOUSE.exitRoom()")
        for _ in range(280):
            if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"): break
            await pg.wait_for_timeout(250)
        await pg.evaluate("()=>{ HOUSE.setWx(false); bagCap=60; mats={rice:3, potato:2, carrot:2, onion:2, wheat:4, egg:4, milk:2, butter:1, salt:3, cheese:1}; bag=[{en:'fish',at:Date.now(),cm:20},{en:'eel',at:Date.now(),cm:60},{en:'koi',at:Date.now(),cm:40}]; saveFarm(); saveBag(); store('hyeng_proto_cookdex',{}); store('hyeng_proto_rosa',{}); dq={}; }")
        await pg.wait_for_timeout(600)
        # ① 목록
        await pg.evaluate("()=>openCraft('cook')"); await pg.wait_for_timeout(400)
        r = await pg.evaluate("""()=>({n:COOK.length, top:(document.querySelector('#craftBody .ckTop')||{}).innerText||'', lk:!!document.querySelector('#craftBody .sRow.lk [data-make="eel rice bowl"]'),
            curry:!document.querySelector('[data-make="curry"]').disabled, first:document.querySelector('#craftBody .sRow [data-make]').dataset.make})""")
        ok(r["n"] == 29, "① 요리 29가지 (새 16) %s" % r["n"])
        ok("요리 도감" in r["top"] and "0" in r["top"], "① 📖 요리 도감 · ❤️ 줄 %s" % r["top"].replace("\n", " "))
        ok(r["lk"], "① 🍱 eel rice bowl = 🔒 (Rosa ❤️ 3)")
        ok(r["curry"], "① curry 만들 수 있음 (rice · potato · carrot · onion)")
        await pg.screenshot(path=OUT + "cook747_list.png")
        # ② 손맛 놀이 — ✕ 로 그만두면 재료 그대로
        await pg.click('[data-make="curry"]'); await pg.wait_for_timeout(500)
        on = await pg.evaluate("()=>document.getElementById('ckX').classList.contains('on')")
        ok(on, "② 손맛 놀이 창이 열림")
        await pg.screenshot(path=OUT + "cook747_put.png")
        await pg.click("#ckQ"); await pg.wait_for_timeout(300)
        r = await pg.evaluate("()=>({rice:mats.rice, on:document.getElementById('ckX').classList.contains('on'), curry:mats.curry|0})")
        ok(r["rice"] == 3 and not r["on"] and r["curry"] == 0, "② ✕ = 재료 그대로 %s" % r)
        # 다시 — 끝까지
        await pg.evaluate("()=>openCraft('cook')"); await pg.wait_for_timeout(300)
        await pg.click('[data-make="curry"]'); await pg.wait_for_timeout(500)
        steps = await pg.evaluate("()=>COOKX._s().steps.map(s=>s.k+(s.n?':'+s.n:''))")
        ok(steps[:2] == ["put:rice", "put:potato"] and steps[2:] == ["chop", "stir"], "② 단계 = 듣기 2 + Chop + Stir %s" % steps)
        await put_steps(pg)
        k1 = await verb(pg, "cook747_chop.png"); k2 = await verb(pg, "cook747_stir.png")
        await pg.wait_for_timeout(700)
        await pg.screenshot(path=OUT + "cook747_done.png")
        r = await pg.evaluate("""()=>({done:!!document.querySelector('#ckC .ckDone'), st:document.querySelectorAll('#ckC .ckStars span.on').length, title:(document.querySelector('#ckC .ckTitle')||{}).innerText, nw:!!document.querySelector('#ckC .ckNew'),
            curry:mats.curry|0, rice:mats.rice, dq:dq.curry, cd:store('hyeng_proto_cookdex'), sc:COOKX._s().scores})""")
        ok(k1 == "chop" and k2 == "stir" and r["done"], "② Chop → Stir → 완성 화면 %s %s" % (k1, k2))
        ok(r["st"] >= 2 and r["dq"] == [r["st"]], "③ 빠르게 = ★%d · 가방 dq %s · 점수 %s" % (r["st"], r["dq"], [round(x, 2) for x in r["sc"]]))
        ok(r["curry"] == 1 and r["rice"] == 2, "③ 재료를 씀 · curry 1 (rice %s)" % r["rice"])
        ok(r["nw"] and r["cd"].get("curry", {}).get("n") == 1, "③ 📖 새 요리 · 도감 기록 %s" % r["cd"])
        c0 = await pg.evaluate("()=>TECO.coins()")
        await pg.click("#ckEat"); await pg.wait_for_timeout(400)
        r = await pg.evaluate("()=>({curry:mats.curry|0, mins:Math.round((buffUntil-now())/60e3)})")
        exp = [10, 10, 15, 20][await pg.evaluate("()=>(store('hyeng_proto_cookdex').curry||{}).b")]
        ok(r["curry"] == 0 and abs(r["mins"] - exp) <= 1, "③ 먹기 → 🍀 lucky %s분 (★ 맞음 %s분)" % (r["mins"], exp))
        # ④ 다른 동사 — pancake(Mix · Flip) · grilled fish(Fry · Flip) · butter cookie(Mix · Bake)
        for rid, shots in [("pancake", ["cook747_mix.png", "cook747_flip.png"]), ("grilled fish", ["cook747_fry.png", None]), ("butter cookie", [None, "cook747_bake.png"])]:
            await pg.evaluate("()=>openCraft('cook')"); await pg.wait_for_timeout(300)
            can = await pg.evaluate("(id)=>!document.querySelector('[data-make=\"'+id+'\"]').disabled", rid)
            if not can: ok(False, "④ %s 만들 수 없음" % rid); continue
            await pg.click('[data-make="%s"]' % rid); await pg.wait_for_timeout(500)
            await put_steps(pg)
            ks = []
            for sh in shots: ks.append(await verb(pg, sh))
            await pg.wait_for_timeout(600)
            r = await pg.evaluate("(id)=>({done:!!document.querySelector('#ckC .ckDone'), n:mats[id]|0, st:document.querySelectorAll('#ckC .ckStars span.on').length})", rid)
            ok(r["done"] and r["n"] == 1 and r["st"] >= 1, "④ %s — %s → ★%d" % (rid, " · ".join(ks), r["st"]))
            await pg.click("#ckBag"); await pg.wait_for_timeout(300)
        r = await pg.evaluate("()=>({fish:bag.filter(b=>b.en==='fish').length, eel:bag.filter(b=>b.en==='eel').length, koi:bag.filter(b=>b.en==='koi').length})")
        ok(r["fish"] == 0 and r["eel"] == 1 and r["koi"] == 1, "④ grilled fish = 🐟 하나 씀 (장어·비단잉어는 그대로) %s" % r)
        # ⑧ (v747b) 🔥 탄 요리 — Fry 를 놓지 않으면 탐 · 재료는 씀 · burnt food · 감탄사 「Oh no!」
        await pg.evaluate("()=>{ bag.push({en:'fish',at:Date.now(),cm:22}); saveBag(); }")
        await pg.evaluate("()=>openCraft('cook')"); await pg.wait_for_timeout(300)
        g0 = await pg.evaluate("()=>mats['grilled fish']|0")
        await pg.click('[data-make="grilled fish"]'); await pg.wait_for_timeout(500)
        await put_steps(pg)
        k = await pg.evaluate("()=>{ const S=COOKX._s(); return S.steps[S.si].k; }")
        await pg.evaluate("()=>{ document.getElementById('ckHold').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); }")
        cheer = ""; mid = ""
        for i in range(160):
            c = await pg.evaluate("()=>{ const b=document.querySelector('#ckC .ckCheer'); return b ? b.className+'|'+b.innerText.replace(/\\s+/g,' ') : ''; }")
            if c: cheer = c
            if c and not mid:
                mid = c; await pg.screenshot(path=OUT + "cook747_ohno.png")
            if await pg.evaluate("()=>!!document.querySelector('#ckC .ckDone.burnt')"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(700)
        await pg.screenshot(path=OUT + "cook747_burnt.png")
        r = await pg.evaluate("()=>({burnt:!!document.querySelector('#ckC .ckDone.burnt'), t:(document.querySelector('#ckC .ckTitle')||{}).innerText||'', bf:mats['burnt food']|0, g:mats['grilled fish']|0, fish:bag.filter(b=>b.en==='fish').length, toss:!!document.getElementById('ckToss'), cd:(store('hyeng_proto_cookdex')||{})._burnt|0, dex:(store('hyeng_proto_cookdex')||{})['grilled fish']})")
        ok(k == "fry" and r["burnt"] and "Burnt grilled fish" in r["t"] and r["toss"], "⑧ Fry 를 계속 누르면 탐 → 「Burnt grilled fish!」 · 🗑 버리기 %s" % r["t"])
        ok(r["bf"] == 1 and r["g"] == g0 and r["fish"] == 0 and r["cd"] == 1, "⑧ 재료(🐟)는 씀 · 🍘 burnt food 1 · grilled fish 안 늚 · 탄 횟수 %s" % r)
        ok("bad" in cheer and "Oh no" in cheer, "⑧ 감탄사 「Oh no!」 말풍선 %r" % cheer)
        await pg.click("#ckBag"); await pg.wait_for_timeout(300)
        r = await pg.evaluate("()=>{ const b0=buffUntil; const st=eatFood('burnt food'); return {st, same:buffUntil===b0, bf:mats['burnt food']|0, t:document.getElementById('toast').innerText, p:matP('burnt food')}; }")
        ok(r["st"] == 0 and r["same"] and r["bf"] == 0 and "Yuck" in r["t"] and r["p"] == 1, "⑧ 탄 요리 먹기 = 🤢 Yuck! · 🍀 없음 · 팔면 🪙1 %s" % r)
        r = await pg.evaluate("()=>{ const st=eatFood('pancake'); return {st, t:document.getElementById('toast').innerText}; }")
        ok(r["st"] >= 1 and "Yummy" in r["t"], "⑧ 잘 만든 요리 먹기 = 😋 Yummy! %r" % r["t"][:30])
        r = await pg.evaluate("()=>{ const a=COOKX.cheer(.95), b=COOKX.cheer(.6), c=COOKX.cheer(.3); const L=[...document.querySelectorAll('#ckC .ckCheer')].map(e=>e.className.split(' ')[1]); return {a:a[0], b:b[0], c:c[0], L}; }")
        ok(r["a"] in ("Wow!", "Awesome!", "Perfect!", "Super!") and r["b"] in ("Nice!", "Good job!", "Great!") and r["c"] in ("Oops!", "Uh-oh!", "Okay!") and r["L"][:3] == ["top", "mid", "low"], "⑧ 감탄사 — 잘함 %s · 보통 %s · 아쉬움 %s" % (r["a"], r["b"], r["c"]))
        await pg.evaluate("()=>{ try{ document.getElementById('ckQ').click(); }catch(e){} document.getElementById('ckX').classList.remove('on'); }"); await pg.wait_for_timeout(300)
        # ⑤ Rosa 식당
        await pg.evaluate("()=>COOKX.openRest()"); await pg.wait_for_timeout(400)
        L = await pg.evaluate("()=>COOKX.orders().map(o=>({id:o.id, min:o.min, coin:o.coin, gift:o.gift[0]}))")
        n = await pg.evaluate("()=>document.querySelectorAll('#rsC .rsO').length")
        ok(n == 3 and len(L) == 3 and L[0]["min"] == 1 and L[1]["min"] == 2, "⑤ 주문 3개 · ★ 1 · 2 · 2~3 %s" % [(o["id"], o["min"]) for o in L])
        await pg.screenshot(path=OUT + "cook747_rosa.png")
        o = L[1]
        await pg.evaluate("(id)=>{ mats[id]=0; delete dq[id]; addMat(id,1); dqAdd(id,1); COOKX.drawRest(); }", o["id"])
        g = await pg.evaluate("()=>!!document.querySelector('#rsC [data-give=\"1\"]')")
        ok(not g, "⑤ ★ 모자란 요리(★1)는 못 줌 (주문 ★%d)" % o["min"])
        await pg.evaluate("(id)=>{ addMat(id,1); dqAdd(id,3); COOKX.drawRest(); }", o["id"])
        c0 = await pg.evaluate("()=>TECO.coins()")
        await pg.click('#rsC [data-give="1"]'); await pg.wait_for_timeout(500)
        r = await pg.evaluate("(id)=>({c:TECO.coins(), h:rosaHeart(), dq:dq[id], n:mats[id]|0, done:store('hyeng_proto_rosa').done})", o["id"])
        ok(r["c"] - c0 == o["coin"] and r["h"] == 1 and r["dq"] == [1] and r["done"][1] == 1, "⑤ 주면 🪙 +%d · ❤️ 1 · ★3 을 줌(★1 은 남음) %s" % (r["c"] - c0, r))
        await pg.evaluate("()=>{ const s=store('hyeng_proto_rosa'); s.h=2; store('hyeng_proto_rosa', s); }")
        o = L[0]
        await pg.evaluate("(id)=>{ addMat(id,1); dqAdd(id,2); COOKX.drawRest(); }", o["id"])
        await pg.click('#rsC [data-give="0"]'); await pg.wait_for_timeout(1800)
        r = await pg.evaluate("()=>({h:rosaHeart(), lk:cookLocked(COOK.find(r=>r.id==='eel rice bowl')), info:document.getElementById('info').classList.contains('on') ? document.getElementById('infoT').innerText : ''})")
        ok(r["h"] == 3 and not r["lk"] and "eel rice bowl" in r["info"], "⑤ ❤️ 3 → 🍱 eel rice bowl 배움 %s" % r["info"].replace("\n", " ")[:60])
        await pg.evaluate("()=>{ document.getElementById('info').classList.remove('on'); document.getElementById('rsX').classList.remove('on'); }")
        await pg.evaluate("()=>{ addMat('rice',1); make.st=2; make.quiet=1; window.__ok=make('cook','eel rice bowl'); make.st=0; make.quiet=0; }")
        r = await pg.evaluate("()=>({ok:window.__ok, eel:bag.filter(b=>b.en==='eel').length, koi:bag.filter(b=>b.en==='koi').length, n:mats['eel rice bowl']|0})")
        ok(r["ok"] and r["eel"] == 0 and r["koi"] == 1 and r["n"] == 1, "⑤ eel rice bowl = 가방의 🐍 eel 을 씀 %s" % r)
        # ⑥ 줍기
        r = await pg.evaluate("()=>{ const a=mats.mushroom|0; COOKX.forage('mushroom'); const b=mats.mushroom|0; COOKX.forage('mushroom'); const c=mats.mushroom|0; const m=kMon(); const h0=mats.chestnut|0; COOKX.forage('chestnut'); return {a,b,c,m,ch:(mats.chestnut|0)-h0, vis:ISLE.G.userData.fg.mushroom.rdy.visible}; }")
        aut = r["m"] in (9, 10, 11)
        ok(r["b"] - r["a"] == 2 and r["c"] == r["b"] and not r["vis"], "⑥ 🍄 버섯 +2 · 하루 한 번 · 주우면 버섯이 숨음 %s" % r)
        ok((r["ch"] == 2) if aut else (r["ch"] == 0), "⑥ 🌰 밤 = 가을만 (지금 %d월 → +%d)" % (r["m"], r["ch"]))
        # ⑦ 마트 · 밭
        r = await pg.evaluate("()=>{ const c=HLIFE && SHOPUI ? null : null; const L=Object.keys(SEEDS); return {seeds:L.length, has:['rice','onion','cabbage','cucumber','chili','bean'].every(n=>L.includes(n)), mat:['egg','milk','cheese','butter','salt'].every(n=>MAT[n] && MAT[n].e)}; }")
        ok(r["seeds"] == 14 and r["has"] and r["mat"], "⑦ 씨앗 14 (새 6) · 마트 재료 5 %s" % r)
        await pg.evaluate("()=>HLIFE.openMart()"); await pg.wait_for_timeout(500)
        t = await pg.evaluate("()=>document.body.innerText")
        await pg.evaluate("()=>{ const b=[...document.querySelectorAll('button')].find(b=>/요리 재료/.test(b.innerText) && b.offsetParent); if(b) b.click(); }"); await pg.wait_for_timeout(400)
        t2 = await pg.evaluate("()=>document.body.innerText")
        ok("rice seeds" in t and "cheese" in t2 and "butter" in t2, "⑦ 🛒 마트에 rice seeds · 🧀 cheese · 🧈 butter")
        await pg.screenshot(path=OUT + "cook747_mart.png")
        await pg.evaluate("()=>{ try{ SHOPUI.close(); }catch(e){} document.querySelectorAll('.sheet.on').forEach(e=>e.classList.remove('on')); }")
        await br.close()
    ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:2])
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
