"""(v753 P1-F) 📌 틀린 것으로 숙제 — 선생님 한 장(📕 단어 · 📒 문법) → /hy/hw/cur · 아이 Daily 30 지도 칩 · 두 번 맞히기 · 결과 /hy/hw/res
   시각은 2026-11-26(목) 15:00 고정 · 이름은 지어낸 별명 · 바깥 연결은 죽은 프록시(harness) · 서버는 HY_FB_LOCAL(이 브라우저 안 가짜)
   ① 선생님: 📊 기록 → 이번 주 「📌 이 단어로 숙제」 → 한 장 (탭 📕 단어 8 · 📒 문법 · 3반 칩 · ✕ 빼기 · 🔁 두 번 맞히기 · 마감 칩 셋)
      → 「📌 3반에 숙제 내기」 → {kind:'words', set:'@words', ws 8, goal 2, team t1, title '틀린 단어 8개', 금요일 마감} · Stage 숙제는 그대로
   ② 📒 문법 탭: 서버 v33(반마다 값 없음) → learn.gram 낮은 순 · 위 3개 골라 둠 · 회색 「반 전체 값」 · ★2 · 「📒 3반에 문법 숙제 내기」 → kind gram · set @gram
      learn.gramT[t1] 이 있으면 그 반 값 순 · 「반 전체 값」 없음
   ③ 아이 토토(3반): 지도 칩 「📌 단어 숙제 0/8」 · ▶ 「다음: 단어 숙제 / 틀린 단어 8개 · 금요일까지」 · 칩 → 16문제(단어마다 2) ·
      하나 틀림 → 7/8 · 「🔁 남은 단어 하기」 → 2문제 → 8/8 · 초록 「📌 단어 숙제 ✓ 8/8」 · /hy/hw/res {n, done 8, tot 8} · 휴대폰에서 칩 줄 두 줄(옆 넘침 0)
   ④ 옛 게임 눈: HyHW.live(단어 숙제) = false (WORD_SETS 에 '@words' 없음) · mine() = Stage 숙제
   ⑤ 콩콩(4반) 에게는 안 보임 · 선생님 📝 숙제 탭 표 = 토토 ✅ · 별사탕 0/8 · 🖨 쪽지에 「📋 알림 글 복사」 · 「부모님 확인」 없음
"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

NOW = "2026-11-26T15:00:00+09:00"     # 목요일
BAD = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: BAD.append(m)

ROSTER = {"t": {"t1": {"n": "3반", "e": "🐬"}, "t2": {"n": "4반", "e": "🦊"}}, "k": {"k1": {"n": "토토", "t": "t1"}, "k2": {"n": "별사탕", "t": "t1"}, "k3": {"n": "콩콩", "t": "t2"}}}
HEAD = ['아이', '들어온 날', '오늘의 30', '끝까지', '공부(분)', '정답률(%)', '달리기 판', '달리기 최고', '짧은 판', '새 도감', '자주 틀린 단어', '지난주보다 (공부)']
WEEK = [HEAD, ['토토', '3', '4', '4', '20', '80', '1', '900', '0', '1', 'apple, banana, library, because, enough', '+5'],
        ['별사탕', '2', '3', '3', '15', '70', '0', '800', '0', '0', 'apple, tomorrow, family, school, water, friend', '-5'],
        ['콩콩', '4', '5', '5', '25', '90', '2', '1000', '0', '2', 'window, garden', '+3']]
GRAM = [["중등 문법 · 수동태", 3, 5, 90], ["중등 문법 · 현재완료", 2, 3, 45], ["중등 문법 · to부정사", 2, 4, 60], ["중등 문법 · 🔀 섞어서", 1, 1, 10], ["G5-6 문법 · 없는 단원", 1, 1, 5], ["중등 문법 · 관계대명사", 1, 2, 75]]
REP = {"at": 0, "d": {"nicks": [], "weekly": WEEK, "learn": {"days": 14, "kids": [], "words": [], "gram": GRAM}}}
GRAMT = {"t1": [["중등 문법 · 현재완료", 2, 3, 70], ["중등 문법 · 수동태", 2, 2, 30], ["중등 문법 · to부정사", 1, 1, 50]], "t2": [["중등 문법 · 관계대명사", 1, 1, 20]]}
LOGIN = "()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'testkey'); sessionStorage.setItem('hyeng_admin_tab', 'rec'); localStorage.removeItem('hyeng_admin_v2'); localStorage.removeItem('hyeng_admin_v2s'); }"
MOCK = "(R)=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); window.confirm=()=>true; Online.on=()=>true; Online.submit=o=>Promise.resolve(o && o.type==='report' ? {ok:true, rep:R.d} : {ok:true}); Notice.fetch=()=>Promise.resolve({v:33, notices:[]}); }"
WBTN = "#adBody [data-ad=whOpen][data-m=w], #adBody [data-ad=wkHw]"   # P1-D 📕 카드를 합치면 data-ad=wkHw (wkHwGo → 이 한 장)
SHEET = "()=>{ const s=document.getElementById('adWh'); return s && s.classList.contains('on') ? s.innerText.replace(/\\s+/g,' ') : ''; }"
OVC = """(sel)=>{ const out=[]; document.querySelectorAll(sel).forEach(C=>{ const cr=C.getBoundingClientRect(); if(C.scrollWidth>C.clientWidth+1) out.push(sel+' x '+(C.scrollWidth-C.clientWidth));
  C.querySelectorAll('*').forEach(e=>{ const r=e.getBoundingClientRect(); if(!r.width || !e.offsetParent) return; if(r.right>innerWidth+1 || r.left<-1) out.push((e.className||e.tagName)+' '+Math.round(r.left)+'~'+Math.round(r.right)); }); }); return [...new Set(out)].slice(0,6); }"""


async def teacher(br, rep, errs):
    ctx = await br.new_context(viewport={"width": 1366, "height": 900}, device_scale_factor=1, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
    await ctx.add_init_script("window.HY_FB_LOCAL=true;")
    T = await ctx.new_page(); T.on("pageerror", lambda e: errs.append("T " + str(e)[:300])); await T.clock.set_fixed_time(NOW)
    await boot(T); E = T.evaluate
    await E("(r)=>{ r.at=Date.now(); localStorage.setItem('hyeng_admin_rep', JSON.stringify(r)); }", rep); await E(LOGIN)
    await T.reload(); await T.wait_for_timeout(1500)
    await E(MOCK, rep)
    await E("(r)=>FB.set('/hy/roster', r).then(()=>FB.set('/hy/hw/cur', {hw1:{id:'hw1', on:true, set:Study.BOOKS.mid.sets[0], from:0, to:3, goal:3, due:Date.now()+20*3600e3, title:'Stage 1~4', team:'t1', at:Date.now()-1}})).then(()=>Promise.all([HyBoss.refresh(true), Gram.load(), HyHW.check(true)]))", ROSTER)
    await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); Admin._tab('rec'); }"); await T.wait_for_timeout(1200)
    return ctx, T


async def main():
    errs = []
    async with async_playwright() as p:
        br = await p.chromium.launch()
        ctx, T = await teacher(br, REP, errs); E = T.evaluate
        # ── ① 📊 기록 → 이번 주 → 「📌 이 단어로 숙제」 ──
        await E("()=>{ const b=document.querySelector('#adBody .a2Seg [data-v=week]'); if(b) b.click(); }"); await T.wait_for_timeout(600)
        has = await E("(q)=>!!document.querySelector(q)", WBTN)
        ok(has, "① 📊 기록 · 이번 주 「📕 반이 많이 틀린 단어」 카드에 「📌 이 단어로 숙제」")
        await E("(q)=>document.querySelector(q).click()", WBTN); await T.wait_for_timeout(500)
        r = await E("""()=>{ const s=document.getElementById('adWh'); if(!s || !s.classList.contains('on')) return null; const q=x=>[...s.querySelectorAll(x)];
            return {tabs:q('.whTabs button').map(b=>b.innerText.replace(/\\s+/g,' ')), on:(s.querySelector('.whTabs .on')||{}).innerText, cls:q('.whC.on[data-ad=whT]').map(b=>b.textContent), ws:q('.whWs span').map(e=>e.firstChild.textContent),
              due:q('[data-ad=whDue]').map(b=>b.textContent.replace(' ✓','')), dueOn:(s.querySelector('[data-ad=whDue].on')||{}).dataset, way:(s.querySelector('.whWay')||{}).innerText||'', go:(s.querySelector('[data-ad=whGo]')||{}).textContent, dis:(s.querySelector('[data-ad=whGo]')||{}).disabled,
              box:(()=>{ const b=s.querySelector('.a3ShIn').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), Math.round(b.top), Math.round(b.bottom), innerWidth, innerHeight]; })()}; }""")
        ok(r is not None, "① 한 장이 열림 (#adWh)")
        if r:
            print("   ", json.dumps(r, ensure_ascii=False)[:400])
            ok(r["tabs"][0].startswith("📕 단어 8") and r["tabs"][1].startswith("📒 문법") and "단어" in r["on"], "① 탭 [📕 단어 8 | 📒 문법 n] · 단어 탭이 먼저 %s" % r["tabs"])
            ok(r["cls"] == ["🐬 3반 ✓"], "① 반 칩 = 🐬 3반 골라 둠 %s" % r["cls"])
            ok(len(r["ws"]) == 8 and r["ws"][0] == "apple" and "window" not in r["ws"] and "garden" not in r["ws"], "① 3반 아이들이 틀린 단어 8개 (많이 틀린 apple 먼저 · 4반 단어 없음) %s" % r["ws"])
            ok(r["due"] == ["금요일까지", "다음 주 월", "다음 주 금"] and r["dueOn"].get("v") == "fri", "① 마감 칩 셋 · 금요일까지 골라 둠 %s" % r["due"])
            ok("두 번 맞히기" in r["way"] and "16문제" in r["way"], "① 「🔁 두 번 맞히기 · 단어마다 2문제 · 16문제」 %s" % r["way"].replace("\n", " "))
            ok(r["go"] == "📌 3반에 숙제 내기" and not r["dis"], "① 단추 「📌 3반에 숙제 내기」 %s" % r["go"])
            b = r["box"]; ok(b[1] - b[0] == 560 and abs((b[0] + b[1]) / 2 - b[4] / 2) <= 2 and b[2] > 0 and b[3] < b[5], "① PC 1366 = 가운데 560 창 %s" % b)
        await T.screenshot(path=OUT + "hw753_sheet_1366.png")
        # P1-D 📕 카드 단추 모양 — data-c(반) · data-w(그 주 단어 · 쉼표) 그대로 (‹ 지난주 보기에서 누른 경우)
        await E("()=>{ const b=document.createElement('button'); b.id='tWkHw'; b.dataset.ad='whOpen'; b.dataset.m='w'; b.dataset.c='t1'; b.dataset.w='window,garden,zzqx,apple'; b.hidden=true; document.getElementById('adBody').appendChild(b); document.querySelector('#adWh [data-ad=whX]').click(); b.click(); }"); await T.wait_for_timeout(400)
        r = await E("()=>[[...document.querySelectorAll('#adWh .whWs span')].map(e=>e.firstChild.textContent), [...document.querySelectorAll('#adWh .whC.on[data-ad=whT]')].map(b=>b.textContent)]")
        ok(r[0] == ["window", "garden", "apple"] and r[1] == ["🐬 3반 ✓"], "① 단추가 준 반·단어(data-c · data-w) 그대로 · 게임에 없는 단어는 빠짐 %s" % r)
        await E("()=>{ document.querySelector('#adWh [data-ad=whX]').click(); document.getElementById('tWkHw').remove(); }"); await T.wait_for_timeout(200)
        await E("(q)=>document.querySelector(q).click()", WBTN); await T.wait_for_timeout(400)
        ok(await E("()=>document.querySelectorAll('#adWh .whWs span').length") == 8, "① 다시 📕 카드 단추 → 이번 주 3반 단어 8개")
        # ✕ 빼기 · 되돌리기
        await E("()=>document.querySelector('#adWh [data-ad=whRm][data-w=banana]').click()"); await T.wait_for_timeout(200)
        r = await E("()=>[[...document.querySelectorAll('#adWh .whWs span')].length, (document.querySelector('#adWh .whTabs button')||{}).innerText, (document.querySelector('#adWh [data-ad=whGo]')||{}).textContent, !!document.querySelector('#adWh [data-ad=whBack]')]")
        ok(r[0] == 7 and "7" in r[1] and r[3], "① ✕ → 7개 · 탭 숫자 7 · 「↩ 뺀 단어 다시 넣기」 %s" % r)
        await E("()=>document.querySelector('#adWh [data-ad=whBack]').click()"); await T.wait_for_timeout(200)
        ok(await E("()=>document.querySelectorAll('#adWh .whWs span').length") == 8, "① ↩ → 다시 8개")
        # 내기
        await E("()=>document.querySelector('#adWh [data-ad=whGo]').click()"); await T.wait_for_timeout(1500)
        cur = await E("()=>FB.get('/hy/hw/cur')") or {}
        wd = [c for c in cur.values() if c.get("kind") == "words"]
        due_ok = await E("(d)=>{ const x=new Date(d); return x.getDay()===5 && x.getDate()===27; }", wd[0]["due"]) if wd else False
        ok(len(wd) == 1 and wd[0]["set"] == "@words" and len(wd[0]["ws"]) == 8 and wd[0]["goal"] == 2 and wd[0]["team"] == "t1" and wd[0]["title"] == "틀린 단어 8개" and wd[0].get("on") and wd[0].get("at") and not wd[0].get("kid") and due_ok,
           "① 서버 /hy/hw/cur/<id> = {kind:'words', set:'@words', ws 8, goal 2, team t1, title '틀린 단어 8개', 금요일 마감} %s" % ({k: wd[0].get(k) for k in ("set", "team", "goal", "title")} if wd else cur))
        ok("hw1" in cur and cur["hw1"].get("on"), "① 같은 반 Stage 숙제는 그대로")
        ok(await E(SHEET) == "", "① 낸 뒤 한 장 닫힘")
        ok("3반에 단어 숙제를 냈어요" in await E("()=>(document.getElementById('adToast')||{}).textContent||''"), "① 「📌 3반에 단어 숙제를 냈어요」 알림")
        WID = wd[0]["id"] if wd else ""
        # 다시 열면 「지금 3반 단어 숙제 … 는 끝나고 이것으로 바뀌어요」
        await E("()=>{ const b=document.querySelector('#adBody .a2Seg [data-v=week]'); if(b) b.click(); }"); await T.wait_for_timeout(400)
        await E("(q)=>document.querySelector(q).click()", WBTN); await T.wait_for_timeout(400)
        ok("틀린 단어 8개" in await E("()=>(document.querySelector('#adWh .whNote')||{}).textContent||''"), "① 같은 반 단어 숙제가 있으면 「… 는 끝나고 이것으로 바뀌어요」 미리 적어 둠")
        # ── ② 📒 문법 탭 (서버 v33 = 반마다 값 없음) ──
        await E("()=>document.querySelector('#adWh .whTabs [data-m=g]').click()"); await T.wait_for_timeout(400)
        r = await E("""()=>{ const s=document.getElementById('adWh'), q=x=>[...s.querySelectorAll(x)]; return {rows:q('.whG').map(b=>[b.querySelector('b').textContent, b.querySelector('em').textContent, b.classList.contains('on')]),
            all:!!s.querySelector('.whAll'), goal:(s.querySelector('[data-ad=whGoal].on')||{}).dataset, due:(s.querySelector('[data-ad=whDue].on')||{}).dataset, go:(s.querySelector('[data-ad=whGo]')||{}).textContent, tab:(s.querySelector('.whTabs .on')||{}).innerText}; }""")
        print("   ", r)
        ok([x[0] for x in r["rows"]] == ["현재완료", "to부정사", "관계대명사", "수동태"] and [x[2] for x in r["rows"]] == [True, True, True, False], "② 낮은 순 (🔀 섞기 · 없는 단원은 빠짐) · 위 3개 골라 둠 %s" % r["rows"])
        ok(r["all"] and r["goal"].get("n") == "2" and r["due"].get("v") == "fri" and r["go"] == "📒 3반에 문법 숙제 내기" and "3" in r["tab"], "② 회색 「반 전체 값」 · ★2 · 금요일 · 「📒 3반에 문법 숙제 내기」 %s" % r["go"])
        await T.screenshot(path=OUT + "hw753_gram_1366.png")
        await E("()=>document.querySelector('#adWh .whG[data-g]:nth-child(3)').click()"); await T.wait_for_timeout(200)   # 관계대명사 빼기
        await E("()=>document.querySelector('#adWh [data-ad=whGo]').click()"); await T.wait_for_timeout(1500)
        cur = await E("()=>FB.get('/hy/hw/cur')") or {}
        g = [c for c in cur.values() if c.get("kind") == "gram"]
        ok(len(g) == 1 and g[0]["set"] == "@gram" and g[0]["team"] == "t1" and g[0]["goal"] == 2 and len(g[0]["gids"]) == 2 and "현재완료" in g[0]["title"] and "to부정사" in g[0]["title"] and WID in cur and "hw1" in cur,
           "② 서버 문법 숙제 {kind gram · set @gram · team t1 · ★2 · 단원 2개} · 단어·Stage 숙제 그대로 %s" % ({k: g[0].get(k) for k in ("team", "goal", "gids", "title")} if g else cur))
        await ctx.close()
        # 반마다 값(learn.gramT)이 있으면 그 반 순 · 「반 전체 값」 없음
        rep2 = json.loads(json.dumps(REP)); rep2["d"]["learn"]["gramT"] = GRAMT
        ctx, T = await teacher(br, rep2, errs); E = T.evaluate
        await E("()=>{ const b=document.querySelector('#adBody .a2Seg [data-v=sheet]'); if(b) b.click(); }"); await T.wait_for_timeout(500)
        ok(await E("()=>!!document.querySelector('#adBody [data-ad=whOpen][data-m=g]')"), "② 시트 표 「📒 문법별 정답률」 카드에 「📒 이 문법으로 숙제」")
        await E("()=>document.querySelector('#adBody [data-ad=whOpen][data-m=g]').click()"); await T.wait_for_timeout(500)
        r = await E("()=>{ const s=document.getElementById('adWh'); return [[...s.querySelectorAll('.whG')].map(b=>b.querySelector('b').textContent+' '+b.querySelector('em').textContent), !!s.querySelector('.whAll'), (s.querySelector('.whTabs .on')||{}).innerText]; }")
        ok(r[0] == ["수동태 30%", "to부정사 50%", "현재완료 70%"] and not r[1] and "문법" in r[2], "② gramT[t1] → 3반 값 순 · 「반 전체 값」 없음 · 문법 탭으로 열림 %s" % r)
        await E("()=>document.querySelector('#adWh [data-ad=whT][data-t=t2]').click()"); await T.wait_for_timeout(300)
        r = await E("()=>[[...document.querySelectorAll('#adWh .whG b')].map(b=>b.textContent), (document.querySelector('#adWh [data-ad=whGo]')||{}).textContent]")
        ok(r[0] == ["관계대명사"] and r[1] == "📒 4반에 문법 숙제 내기", "② 4반 칩 → 4반 값 · 「📒 4반에 문법 숙제 내기」 %s" % r)
        for w, h in ((390, 844), (820, 1180)):
            await T.set_viewport_size({"width": w, "height": h}); await T.wait_for_timeout(400)
            ov = await E(OVC, "#adWh .a3ShIn"); ok(not ov, "② %d 한 장 옆 넘침 0 %s" % (w, ov))
            b = await E("()=>{ const b=document.querySelector('#adWh .a3ShIn').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), Math.round(b.bottom), innerWidth, innerHeight]; }")
            ok(b[2] >= b[4] - 1 and ((b[0] <= 1 and b[1] >= b[3] - 1) if w < 640 else (b[1] - b[0] <= 680 and abs((b[0] + b[1]) / 2 - b[3] / 2) <= 2)), "② %d 아래에서 올라온 한 장 (패드는 가운데 680) %s" % (w, b))
            sm = await E("()=>[...document.querySelectorAll('#adWh button')].filter(b=>b.offsetParent && b.getBoundingClientRect().height<30).map(b=>b.textContent)")
            ok(not sm, "② %d 누르는 것 높이 30 넘음 %s" % (w, sm[:4]))
            await T.screenshot(path=OUT + "hw753_gram_%d.png" % w)
        await E("()=>document.querySelector('#adWh .whTabs [data-m=w]').click()"); await T.wait_for_timeout(300)
        await T.set_viewport_size({"width": 390, "height": 844}); await T.wait_for_timeout(300)
        await T.screenshot(path=OUT + "hw753_sheet_390.png")
        await E("()=>{ const e=new KeyboardEvent('keydown', {key:'Escape', bubbles:true}); document.dispatchEvent(e); }"); await T.wait_for_timeout(200)
        ok(await E(SHEET) == "", "② Esc → 한 장 닫힘")
        await ctx.close()

        # ── ③ 아이 토토 (3반) ──
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
        await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        K = await ctx.new_page(); K.on("pageerror", lambda e: errs.append("K " + str(e)[:300])); await K.clock.set_fixed_time(NOW)
        await boot(K); E = K.evaluate
        hw = {WID: wd[0], "hw1": {"id": "hw1", "on": True, "set": "", "from": 0, "to": 3, "goal": 3, "due": 0, "title": "Stage 1~4", "team": "t1", "at": 1}} if wd else {}
        await E("""(a)=>{ const [R, H]=a; H.hw1.set=Study.BOOKS.mid.sets[0]; H.hw1.due=Date.now()+20*3600e3; H.hw1.at=Date.now()-1; return FB.set('/hy/roster', R).then(()=>FB.set('/hy/hw/cur', H)).then(()=>HyBoss.refresh(true)); }""", [ROSTER, hw])
        await E("()=>{ localStorage.setItem('hyeng_me', JSON.stringify({id:'k1', at:Date.now()})); }")
        await E("()=>HyHW.check(true)"); await K.wait_for_timeout(300)
        await E("()=>{ StudyUI.book='mid'; StudyUI.set=Study.BOOKS.mid.sets[0]; StudyUI.open(); }"); await K.wait_for_timeout(900)
        CH = "()=>[...document.querySelectorAll('#sbChips .sbChip')].map(x=>[x.dataset.sbk, x.textContent, x.className])"
        r = await E(CH); print("   ", r)
        ww = [x for x in r if x[0] == "ww"]
        ok(ww and ww[0][1] == "📌 단어 숙제 0/8" and "hot" in ww[0][2] and "ww" in ww[0][2] and any(x[0] == "hw" for x in r), "③ 지도 칩 「📌 단어 숙제 0/8」 (노란 테 · 할 것) + 📌 Stage 숙제 칩 %s" % ww)
        nx = await E("()=>{ const n=document.querySelector('.sbNext'); return n ? [n.dataset.sbnext, n.innerText.replace(/\\s+/g,' ')] : null; }")
        ok(nx and nx[0] == "ww" and "다음: 단어 숙제" in nx[1] and "틀린 단어 8개 · 금요일까지" in nx[1], "③ ▶ 「다음: 단어 숙제 / 틀린 단어 8개 · 금요일까지」 %s" % nx)
        r = await E("()=>{ const C=document.getElementById('sbChips'); return [getComputedStyle(C).flexWrap, C.scrollWidth-C.clientWidth, C.classList.contains('more'), [...C.children].filter(c=>c.getBoundingClientRect().right>innerWidth).length, new Set([...C.children].map(c=>Math.round(c.getBoundingClientRect().top))).size]; }")
        ok(r[0] == "wrap" and r[1] <= 4 and not r[2] and r[3] == 0, "③ 390 칩 줄이 접혀 두 줄 (넘침 0 · 흐림 없음 · %d줄) %s" % (r[4], r))
        ok(await E("()=>HyHW.live(HyHW.L.find(c=>c.kind==='words'))") is False and await E("()=>HyHW.mine() && HyHW.mine().id") == "hw1", "④ 옛 게임 눈: live(단어 숙제) = false · mine() = Stage 숙제")
        await K.screenshot(path=OUT + "hw753_kid_390.png")
        # 칩 → 16문제
        await E("()=>document.querySelector('#sbChips [data-sbk=ww]').click()"); await K.wait_for_timeout(800)
        r = await E("()=>{ const U=StudyUI; return [U.qs.length, U.qs.every(q=>q.hw), new Set(U.qs.map(q=>q.w.en)).size, U.retryMode, (document.getElementById('stRnd')||{}).textContent, document.getElementById('stLesson').style.display!=='none']; }")
        ok(r[0] == 16 and r[1] and r[2] == 8 and r[3] and r[4] == "📌 단어 숙제 1/16" and r[5], "③ 칩 → 16문제 (8단어 × 2) · 위에 「📌 단어 숙제 1/16」 %s" % r)
        await K.screenshot(path=OUT + "hw753_kid_quiz_390.png")
        first = await E("()=>StudyUI.qs[0].w.en")
        async def solve(wrong_n):
            wn = 0
            for i in range(160):
                if await E("()=>document.getElementById('stDone').style.display!=='none'"): return True
                st2 = await E("()=>{ const U=StudyUI, q=U.qs[U.i]; return q ? [q.t, !!U.locked, !!U._brk] : null; }")
                if st2 and st2[0] != "intro" and not st2[1] and not st2[2] and wn < wrong_n:
                    await E("()=>{ StudyUI.sel=-1; StudyUI.result(false); }"); wn += 1
                else:
                    await E("()=>{ StudyUI._qAt=0; }"); await E(SOLVE, False)
                await K.wait_for_timeout(380)
            return False
        ok(await solve(1), "③ 16문제 끝까지 (첫 문제 하나 틀림)")
        dn = await E("()=>document.getElementById('stDoneIn').innerText.replace(/\\s+/g,' ')")
        ok("7 / 8" in dn and "남은 단어" in dn and "💎" not in dn, "③ 끝 화면 「📌 단어 숙제 7 / 8 · 남은 단어 1개」 (보석 없음) %s" % dn[:120])
        res = await E("(id)=>FB.get('/hy/hw/res/'+id+'/k1')", WID)
        ok(res and res.get("done") == 7 and res.get("tot") == 8 and res.get("n") == "토토" and res.get("t") == "t1", "③ /hy/hw/res/<id>/k1 = {n 토토, done 7, tot 8} %s" % res)
        await K.screenshot(path=OUT + "hw753_kid_done7_390.png")
        await E("()=>document.querySelector('#stDoneIn [data-hwwr]').click()"); await K.wait_for_timeout(800)
        r = await E("()=>[StudyUI.qs.length, [...new Set(StudyUI.qs.map(q=>q.w.en))]]")
        ok(r[0] == 2 and r[1] == [first], "③ 「🔁 남은 단어 하기」 → 틀린 단어(%s)만 2문제 %s" % (first, r))
        ok(await solve(0), "③ 남은 단어 끝")
        dn = await E("()=>document.getElementById('stDoneIn').innerText.replace(/\\s+/g,' ')")
        ok("단어 숙제 끝" in dn and "8 / 8" in dn and not await E("()=>!!document.querySelector('#stDoneIn [data-hwwr]')"), "③ 「🎉 단어 숙제 끝! · 8 / 8」 %s" % dn[:80])
        res = await E("(id)=>FB.get('/hy/hw/res/'+id+'/k1')", WID)
        ok(res and res.get("done") == 8 and res.get("tot") == 8 and len(res.get("n", "")) <= 10, "③ 결과 done 8 / tot 8 %s" % res)
        await E("()=>document.getElementById('stBack').click()"); await K.wait_for_timeout(800)
        r = await E(CH); ww = [x for x in r if x[0] == "ww"]
        ok(ww and ww[0][1] == "📌 단어 숙제 ✓ 8/8" and "ok" in ww[0][2] and "hot" not in ww[0][2] and r[0][0] == "ww", "③ 다 하면 초록 「📌 단어 숙제 ✓ 8/8」 · 맨 앞 그대로 (시안 P1-4e ③) %s" % ww)
        ok(await E("()=>getComputedStyle(document.querySelector('#sbChips [data-sbk=ww]')).backgroundImage.indexOf('gradient')>=0"), "③ 초록 칩 (그라데이션)")
        nx = await E("()=>{ const n=document.querySelector('.sbNext'); return n ? n.dataset.sbnext : ''; }")
        ok(nx != "ww", "③ ▶ 다음은 이제 단어 숙제가 아님 (%s)" % nx)
        await K.screenshot(path=OUT + "hw753_kid_ok_390.png")
        await K.set_viewport_size({"width": 820, "height": 1180}); await K.wait_for_timeout(400)
        r = await E("()=>{ const C=document.getElementById('sbChips'); return [getComputedStyle(C).flexWrap, C.scrollWidth-C.clientWidth]; }")
        ok(r[0] == "nowrap", "③ 820 패드는 칩 한 줄 그대로 %s" % r)
        await K.screenshot(path=OUT + "hw753_kid_820.png")
        # ── ⑤ 콩콩(4반) — 안 보임 ──
        await E("()=>{ localStorage.setItem('hyeng_me', JSON.stringify({id:'k3', at:Date.now()})); }"); await E("()=>HyHW.check(true)"); await E("()=>StudyUI.path()"); await K.wait_for_timeout(500)
        r = await E("()=>[document.querySelectorAll('#stPath .hwCard.ww').length, [...document.querySelectorAll('#sbChips .sbChip')].map(x=>x.dataset.sbk)]")
        ok(r[0] == 0 and "ww" not in r[1], "⑤ 콩콩(4반) 에게는 3반 단어 숙제가 안 보임 %s" % r)
        # P1-C 🔁 복습 (한 아이에게만 · HyNowT.hwWords 와 같은 모양) → 그 아이 칩 「📌 복습 0/3」 · 같은 반 다른 아이는 안 보임
        await E("()=>FB.set('/hy/hw/cur/rv1', {id:'rv1', kind:'words', set:'@words', ws:['window','garden','apple'], goal:2, from:0, to:2, kid:'k3', team:'t2', due:Date.now()+864e5, title:'🔁 복습 · 틀린 단어 3개', on:1, at:Date.now()})")
        await E("()=>HyHW.check(true)"); await E("()=>StudyUI.path()"); await K.wait_for_timeout(500)
        r = await E(CH); rv = [x for x in r if x[0] == "ww"]
        nx = await E("()=>{ const n=document.querySelector('.sbNext'); return n ? [n.dataset.sbnext, n.innerText.replace(/\\s+/g,' ')] : null; }")
        ok(rv and rv[0][1] == "📌 복습 0/3" and nx and nx[0] == "ww" and "다음: 복습 숙제" in nx[1], "⑤ 콩콩 한 명 복습 → 칩 「📌 복습 0/3」 · ▶ 「다음: 복습 숙제」 (P1-C 작은 창 글 「📌 복습」과 같음) %s %s" % (rv, nx))
        await E("()=>{ localStorage.setItem('hyeng_me', JSON.stringify({id:'k4', at:Date.now()})); }")
        await E("(R)=>{ R.k.k4={n:'마루', t:'t2'}; return FB.set('/hy/roster', R).then(()=>HyBoss.refresh(true)); }", ROSTER)
        await E("()=>HyHW.check(true)"); await E("()=>StudyUI.path()"); await K.wait_for_timeout(500)
        r = await E(CH)
        ok(not [x for x in r if x[0] == "ww"], "⑤ 같은 4반 마루에게는 콩콩 복습이 안 보임 %s" % r)
        await ctx.close()

        # ── ⑤ 선생님 📝 숙제 탭 표 · 🖨 쪽지 ──
        ctx, T = await teacher(br, REP, errs); E = T.evaluate
        await E("(a)=>FB.set('/hy/hw/cur/'+a[0], a[1]).then(()=>FB.set('/hy/hw/res/'+a[0]+'/k1', {n:'토토', t:'t1', done:8, tot:8, at:Date.now()}))", [WID, wd[0] if wd else {}])
        await E("()=>Admin._tab('work')"); await T.wait_for_timeout(1500)
        r = await E("(id)=>{ const el=document.getElementById('adHwRes_'+id); if(!el) return null; const c=el.closest('.hwCur'); return [[...el.querySelectorAll('.hwK')].map(x=>x.querySelector('b').textContent+':'+x.querySelector('small').textContent), c.querySelector('h3').innerText.replace(/\\s+/g,' '), (c.querySelector('.hwWs')||{}).textContent||'', !!c.querySelector('[data-ad=hwExam]')]; }", WID)
        ok(r and "토토:✅" in r[0] and "별사탕:0/8" in r[0] and not any("콩콩" in x for x in r[0]), "⑤ 📝 숙제 탭 표: 토토 ✅ · 별사탕 0/8 (4반 없음) %s" % (r and r[0]))
        ok(r and "두 번 맞히기" in r[1] and "3반" in r[1] and "apple" in r[2] and not r[3], "⑤ 단어 숙제 카드 = 🔁 두 번 맞히기 · 단어 목록 · 「📝 이 범위로 시험」 없음 %s" % (r and r[1]))
        ok(await E("()=>!!document.querySelector('#adBody .hwNext') && [...document.querySelectorAll('#adBody .hwNx b')].some(b=>/3반/.test(b.textContent))"), "⑤ ⚡ 다음 숙제에 3반 그대로 (단어 숙제가 Stage 숙제를 가리지 않음)")
        await E("(id)=>document.querySelector('[data-ad=hwSlip][data-id=\"'+id+'\"]').click()", WID); await T.wait_for_timeout(1500)
        r = await E("()=>{ const p=document.getElementById('paper'); return p ? [p.innerText.replace(/\\s+/g,' '), !!p.querySelector('[data-sl=copy]')] : null; }")
        ok(r and "단어 숙제" in r[0] and "두 번 맞히기" in r[0] and "부모님 확인" not in r[0] and "알림 글" not in r[0] and not r[1], "⑤ 🖨 쪽지 = 📌 단어 숙제 · 두 번 맞히기 · 「부모님 확인」 · 「📋 알림 글 복사」 없음 %s" % (r and r[0][:90]))
        await ctx.close()
        await br.close()
    e = real_errs(errs); ok(not e, "페이지 오류 없음 %s" % e[:3])
    print("FAIL " + str(len(BAD)) if BAD else "ALL OK"); sys.exit(1 if BAD else 0)

if __name__ == "__main__": asyncio.run(main())
