"""(v765) 사용자 12-24 사진·말 넷 — 휴대폰에서 「같이 하기」 화면이 안 맞던 것들 + 첫 화면 숫자 두 겹 + 새 하늘 타워 바람
   ① 「말도안되게작은데」 — 그림 맞히기 친구랑 · 갤럭시(360×800)에서 그림판이 화면 너비의 42~49% → 85% 넘게 (그리는 아이 · 맞히는 아이)
      · 도구(크레용 2줄 · 도구 한 줄 · 굵기+되돌리기+지우기 한 줄)가 화면 안 · 도구 글씨 안 잘림 · 가로로 든 휴대폰 = 아래로 안 넘침
   ② 「이런오류도생겼네」 — 첫 화면 「단어 도감 ✨245」 숫자가 두 겹 (단추의 글자 그림자를 배지가 물려받음)
   ③ 「물총아레나 같이하기할때 스크롤로 내려야」 — 가로로 든 휴대폰에서 방 창이 화면 절반 높이 → 「게임 시작」·「방 나가기」가 스크롤 없이 다 보임
   ④ 「새하늘타워 28층 도전 바람이 너무쌔서」 — 위 구역 돌풍 약하게 · 쉬는 틈 · 쉴 때 깃발이 처짐 · 이번 주 탑 모양은 그대로"""
import asyncio, sys, os, json
os.environ["HY_REAL3D"] = "1"
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from harness import *
from harness import boot as gboot
import fakefb
from fakefb import fake
from draw635 import menu
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
async def until(fn, sec):
    for _ in range(int(sec / .4)):
        if await fn(): return True
        await asyncio.sleep(.4)
    return False
async def kid(br, nick, code, w, h, own=False):
    ctx = await br.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = await ctx.new_page(); errs = []; pg.set_default_timeout(120000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
    await pg.evaluate("([n,c,own])=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); if(own) localStorage.setItem('hyeng_proto_dwcol', JSON.stringify({x:'#112233', L:['#112233','#aa5500','#00aa88','#cc00cc']})); }", [nick, code, own])
    await pg.reload(); await pg.wait_for_timeout(2600); return ctx, pg, errs
DW = """()=>{ const q=s=>document.querySelector('#mgUI '+s), B=q('.dwBd').getBoundingClientRect(), W=q('.dwR'), tl=q('.dwTl:not(.dwPr)'), kb=q('.dwKb:not(.dwPr)'), sh=e=>e && getComputedStyle(e).display!=='none';
  let clip=0, out=0, rows=[]; if(sh(tl)){ tl.querySelectorAll('.dwTr button.m').forEach(b=>{ const s=b.querySelector('small'); if(s && s.scrollWidth>b.clientWidth+1) clip++; });
    tl.querySelectorAll('button,label').forEach(b=>{ const r=b.getBoundingClientRect(); if(r.width && (r.bottom>innerHeight+1 || r.right>innerWidth+1 || r.left<-1)) out++; if(r.width && rows.indexOf(Math.round(r.top/6))<0) rows.push(Math.round(r.top/6)); }); }
  if(sh(kb)) kb.querySelectorAll('button').forEach(b=>{ const r=b.getBoundingClientRect(); if(r.width && (r.bottom>innerHeight+1 || r.right>innerWidth+1 || r.left<-1)) out++; });
  const ud=tl && tl.querySelector('[data-t=undo]'), sz=tl && tl.querySelector('button.s');
  const cr=tl?[...tl.querySelectorAll('.r.cl > *')].filter(e=>e.getBoundingClientRect().width):[], ys=cr.map(e=>e.getBoundingClientRect().bottom).sort((a,b)=>a-b), crRows=ys.filter((y,i)=>!i || y-ys[i-1]>18).length;   /* 고른 크레용은 조금 올라와 있어서 아래 끝으로 셈 */
  return {w:Math.round(B.width), pct:Math.round(B.width/innerWidth*100), over:W.scrollHeight-W.clientHeight, tl:sh(tl)?Math.round(tl.getBoundingClientRect().height):0, kb:sh(kb)?Math.round(kb.getBoundingClientRect().height):0, clip, out, sameRow: ud&&sz ? Math.abs(ud.getBoundingClientRect().top-sz.getBoundingClientRect().top)<14 : null,
    crN:cr.length, crRows, bdIn:B.left>=-1 && B.right<=innerWidth+1 && B.bottom<=innerHeight+1, line:(q('.dwLine')&&getComputedStyle(q('.dwLine')).display!=='none')?q('.dwLine').offsetHeight:0}; }"""
async def draw(br, w, h):
    fakefb.DB.clear(); T = []
    for n, c in (("포포", "FA"), ("민수", "FB"), ("지우", "FC")):
        t = await kid(br, n, c, w, h, own=(w == 384 and c == "FA")); T.append(t); await menu(t[1])   # 384 = 그리는 아이가 「내 색」 3개를 모아 둔 경우 (크레용 19 + 색 고르기)
    A, B, C = (t[1] for t in T)
    await A.evaluate("()=>MG.run.menuGo('co')"); await A.wait_for_timeout(400); await A.evaluate("()=>MG.run.RM.make()"); await A.wait_for_timeout(700)
    for x in (B, C):
        await x.evaluate("()=>MG.run.menuGo('co')")
        async def seen():
            await x.evaluate("()=>MG.run.RM.list()"); return await x.evaluate("()=>document.querySelectorAll('#mgUI [data-j]').length")
        await until(seen, 15); await x.evaluate("()=>document.querySelector('#mgUI [data-j]').click()"); await x.wait_for_timeout(700)
    await A.wait_for_timeout(1200); await A.evaluate("()=>document.querySelector('#mgUI [data-st]').click()")
    async def play(): return all([await x.evaluate("()=>MG.run.mode==='co-play' && MG.run.G.ph==='pick'") for x in (A, B, C)])
    st = await until(play, 30); await A.evaluate("()=>MG.run.pick(0)")
    async def dr(): return all([await x.evaluate("()=>MG.run.G.ph==='draw'") for x in (A, B, C)])
    await until(dr, 12); await A.wait_for_timeout(1500)
    d = await A.evaluate(DW); g = await B.evaluate(DW)
    for t in T: await t[1].screenshot(path=OUT + f"fix765_draw_{w}x{h}_{'d' if t is T[0] else 'g'}.png") if t in T[:2] else None
    errs = sum([t[2] for t in T], [])
    for t in T: await t[0].close()
    return st, d, g, errs
ROOM = """()=>{ const P=document.querySelector('#mgUI .mgRoomP'); if(!P) return null; const r=P.getBoundingClientRect(), B=[...P.querySelectorAll('button')].map(b=>{ const q=b.getBoundingClientRect(); return {t:b.innerText.trim().slice(0,8), in:q.top>=Math.max(0,r.top)-1 && q.bottom<=Math.min(innerHeight,r.bottom)+1 && q.left>=-1 && q.right<=innerWidth+1 && q.height>=40}; });
  const s=[...P.querySelectorAll('.pl span')].map(e=>Math.round(e.getBoundingClientRect().top)); return {top:Math.round(r.top), bottom:Math.round(r.bottom), h:Math.round(r.height), sc:P.scrollHeight-P.clientHeight, B, rows:[...new Set(s)].length, seats:s.length, left:Math.round(r.left), H:innerHeight, W:innerWidth}; }"""
async def room(br, w, h):
    fakefb.DB.clear(); T = []
    for n, c in (("포포", "RA"), ("민수", "RB")):
        t = await kid(br, n, c, w, h); T.append(t); pg = t[1]
        await pg.evaluate("async()=>{ if(MG.need) await MG.need('arena'); MG.enter('arena',{}); }"); await pg.wait_for_function("()=>MG.on && MG.run && (MG.run.ready!==false)", timeout=60000); await pg.wait_for_timeout(700)
        await pg.evaluate("()=>{ const b=[...document.querySelectorAll('#mgUI button')].find(x=>/같이/.test(x.innerText)); b.click(); }"); await pg.wait_for_timeout(900)
    A, B = T[0][1], T[1][1]
    l0 = await A.evaluate(ROOM); await A.evaluate("()=>MG.run.NETR.make()"); await A.wait_for_timeout(1000)
    async def seen():
        await B.evaluate("()=>MG.run.NETR.list()"); return await B.evaluate("()=>document.querySelectorAll('#mgUI [data-j]').length")
    await until(seen, 15); l1 = await B.evaluate(ROOM); await B.evaluate("()=>document.querySelector('#mgUI [data-j]').click()"); await B.wait_for_timeout(1500)
    ra = await A.evaluate(ROOM); rb = await B.evaluate(ROOM); await A.screenshot(path=OUT + f"fix765_room_{w}x{h}.png", clip={"x": 0, "y": 0, "width": w, "height": h - 1})
    errs = T[0][2] + T[1][2]
    for t in T: await t[0].close()
    return l0, l1, ra, rb, errs
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        # ① 그림판 크기 — 갤럭시 세로
        for w, h in ((360, 800), (384, 854)):
            st, d, g, errs = await draw(br, w, h); nm = f"① {w}×{h}"
            ok(st, f"{nm}: 세 명이 같이 시작"); ok(d["pct"] >= 85 and g["pct"] >= 85, f"{nm}: 그림판이 화면 너비의 85% 넘음 (그리는 아이 {d['pct']}% · 맞히는 아이 {g['pct']}% · 전: 42% · 49%)")
            ok(d["over"] <= 1 and g["over"] <= 1 and d["out"] == 0 and g["out"] == 0 and d["bdIn"] and g["bdIn"], f"{nm}: 도구·자판·그림판이 화면 안 (넘침 {d['over']}·{g['over']} · 밖 단추 {d['out']}·{g['out']})")
            ok(0 < d["tl"] <= 250 and d["clip"] == 0 and d["sameRow"] is True and d["crRows"] == 2 and d["crN"] == (20 if w == 384 else 17), f"{nm}: 도구 높이 {d['tl']}px (전 336) · 도구 글씨 안 잘림 · 되돌리기가 굵기 줄에 · 크레용 {d['crN']}개 = {d['crRows']}줄")
            ok(g["kb"] >= 190 and g["tl"] == 0, f"{nm}: 맞히는 아이는 자판만 ({g['kb']}px)"); ok(not errs, f"{nm}: 페이지 오류 없음 {errs[:2]}")
        # 가로로 든 휴대폰 · 패드(그대로)
        for w, h, mw in ((740, 320, 300), (844, 390, 430)):   # 크롬 주소창이 있는 갤럭시 가로 · 아이폰 가로
            st, d, g, errs = await draw(br, w, h)
            ok(st and d["out"] == 0 and g["out"] == 0 and d["bdIn"] and g["bdIn"] and d["tl"] > 0 and g["kb"] > 0, f"① {w}×{h} 가로: 「✔ 확인」·굵기 줄·그림판이 화면 안 (밖 단추 {d['out']}·{g['out']} · 전 740×320 에서 확인 단추가 화면 아래)")
            ok(d["sameRow"] is True and d["w"] >= mw and g["w"] >= mw, f"① {w}×{h} 가로: 되돌리기·지우기가 굵기 줄에 · 그림판 {d['w']}px")
        st, d, g, errs = await draw(br, 820, 1180)
        ok(st and d["pct"] >= 90 and g["pct"] >= 90 and d["line"] > 30 and g["line"] > 30, f"① 820×1180 패드: 그림판 {d['pct']}% · {g['pct']}% · 빨랫줄 그림 그대로({d['line']}px)")
        # ③ 물총 방 창 — 가로로 든 휴대폰
        for w, h in ((800, 360), (740, 320), (360, 800)):
            l0, l1, ra, rb, errs = await room(br, w, h); nm = f"③ 물총 {w}×{h}"
            ok(all(x and all(b["in"] for b in x["B"]) and x["sc"] <= 2 and x["top"] >= 0 and x["bottom"] <= x["H"] + 1 for x in (l0, l1, ra, rb)), f"{nm}: 방 목록·기다리는 방의 단추가 스크롤 없이 다 보임 (방장 {[b['t'] for b in ra['B']]} · 창 {ra['top']}~{ra['bottom']} / {ra['H']})")
            ok(ra["seats"] == 6 and (ra["rows"] == 1 if w > h else ra["rows"] <= 2), f"{nm}: 자리 6개 = {ra['rows']}줄")
            if w > h: ok(ra["left"] >= ra["W"] * .45, f"{nm}: 창은 오른쪽 · 왼쪽은 무대 (창 왼쪽 {ra['left']})")
            ok(not errs, f"{nm}: 페이지 오류 없음 {errs[:2]}")
        # ② 첫 화면 배지
        ctx = await br.new_context(viewport={"width": 1180, "height": 820}); pg = await ctx.new_page(); await gboot(pg)
        r = await pg.evaluate("()=>{ const e=document.getElementById('dexBadge'); e.textContent='✨245'; e.style.display=''; const p=getComputedStyle(e.parentElement), s=getComputedStyle(e); return {ts:s.textShadow, par:p.textShadow, skin:document.body.classList.contains('ui-skin')}; }")
        ok(r["ts"] == "none", f"② 「단어 도감」 숫자 배지에 글자 그림자 없음 (배지 {r['ts']} · 단추 {r['par'][:28]})"); await ctx.close()
        # ④ 새 하늘 타워 돌풍
        from tower2_754 import boot as tboot, BOTJS
        ctx, pg, errs = await tboot(br, 400, 600); E = pg.evaluate
        await E("()=>{ localStorage.setItem('hyeng_proto_tw2', JSON.stringify({rules:1,w:{},dex:{},ti:{}})); HOUSE.setWx(false); HOUSE.TW.seed='2026-12-24'; HOUSE.twEnterGo('t2c'); }")
        for _ in range(100):
            if await E("()=>HOUSE.place()==='tower' && HOUSE.TW.on && !!HOUSE.TW.t2"): break
            await pg.wait_for_timeout(200)
        await pg.wait_for_timeout(600); await E(BOTJS)
        g = await E("()=>{ const T=HOUSE.TW.t2, gu=T.gusts[0]; return {G:TW2.GUST, T:TW2.GUSTT, n:T.gusts.length, fl:gu&&gu.fl, pw:gu?+Math.hypot(gu.push[0],gu.push[1]).toFixed(2):0, per:gu&&gu.per, on:gu&&gu.on, pv:!!(gu&&gu.flags[0].pv), lanes:T.lanes.map(L=>L.k+':'+L.f0+'-'+L.f1+':'+(L.strat||'')).join(' ')}; }")
        ok(g["G"] == [1.61, 2.0, 2.2, 2.4] and g["T"] == [2.6, 1.8], f"④ 돌풍 세기 {g['G']} · {g['T'][0]}초 중 {g['T'][1]}초 (전 3구역 2.76 · 2.2초 중 2.0초)")
        ok(g["n"] >= 1 and g["fl"] == 27 and g["pw"] == 2.2 and g["per"] == 2.6 and g["on"] == 1.8 and g["pv"], f"④ 이번 주 28층(안쪽 번호 27) 돌풍 = {g['pw']}m/초 · 깃발 축 있음")
        sh = await E("()=>{ let n=0, h=0; HOUSE.TW.t2.Sall.forEach(s=>{ if(s.min && isFinite(s.min.x) && s.mesh && !s.mv2 && !s.hw && !/spin|sweep|laser|pend|t2thud/.test(s.kind)){ n++; h=(h*31+Math.round((s.min.x+s.max.x)*50)+Math.round((s.min.z+s.max.z)*50)*7+Math.round(s.max.y*50)*13)>>>0; } }); return [n, h]; }")
        ok("gate:26-29:windR" in g["lanes"] and sh == [428, 380041463], f"④ 이번 주 탑 모양은 v764 와 똑같음 (움직이는 것 빼고 · v769 에서 레이저 빠르기만 바뀜) (발판 {sh[0]}개 · 자리 지문 {sh[1]} · 26~29층 문지기 + 바람 읽기)")
        fl = await E("""()=>{ const TW=HOUSE.TW, T=TW.t2, gu=T.gusts[0], f=gu.flags[0], z0=T.cz0, z1=T.cz1; T.cz0=0; T.cz1=99; const p=new THREE.Vector3(0,-50,0), v=new THREE.Vector3(), run=(tc)=>{ for(let i=0;i<90;i++) TW2.step(1/90, tc, p, v); return +f.pv.rotation.z.toFixed(2); };
          const lull=gu.per-gu.ph%gu.per+gu.on+0.3-gu.per*Math.floor((gu.on+0.3)/gu.per), tb=gu.per*3-gu.ph+0.4, tl=gu.per*3-gu.ph+gu.on+0.4; const a=run(tb), b=run(tl), c=run(tb); T.cz0=z0; T.cz1=z1; return {blow:a, rest:b, again:c}; }""")
        ok(abs(fl["blow"]) < 0.3 and fl["rest"] < -0.9 and abs(fl["again"]) < 0.3, f"④ 깃발: 불 때 펄럭({fl['blow']}) · 쉴 때 처짐({fl['rest']}) · 다시 불면 올라옴({fl['again']})")
        r = await E("""()=>{ const out=[]; for(let i=1;i<=6;i++){ const q=T2BOT({mode:'t2c', seed:'2026-12-24', from:26, to:30, stopFall:true, max:300, rnd:i+20, clk:i*2.3, kid:{e:0.35,lag:0.12,aim:0.15,wc:0.25}}); out.push((q.ev||[]).slice(0,1).map(e=>e[0]+':'+e[1]).join('')); } return out; }""")
        wf = sum(1 for x in r if "windR" in x)
        ok(wf <= 1, f"④ 바람을 조금만 버티는 아이 6번 중 바람에서 떨어짐 {wf}번 (전 8번 중 4번 넘게) — {r}"); ok(not errs, f"④ 페이지 오류 없음 {errs[:2]}"); await ctx.close()
        await br.close()
    print("\n" + ("전체 통과" if not bad else "실패 %d: " % len(bad) + " / ".join(bad))); sys.exit(1 if bad else 0)
asyncio.run(main())
