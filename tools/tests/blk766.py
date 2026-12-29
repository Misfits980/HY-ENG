"""(v766) 🧱 물총 아레나 = 블록 사람 — 사용자 「중등도 하는거라 좀더 로블록같은느낌이면좋겠어」 → 「모션 블럭 맘에들긴하네」 → 「B로 하고 치명적인단점들이 없는지」
   ① 혼자 하기: 봇 5명 모두 블록 사람 (옷 입은 캐릭터·임시 기둥 없음) · 스킨 5가지 서로 다름 · 좀비 없음 · 총은 블록 팔에 · 맞는 자리 = 블록 사람용
   ② 맞으면 움찔 → 돌아옴 · 젖으면 색이 어두워짐 · 흠뻑 = 벌러덩 → 다시 나오면 서 있고 색도 처음대로
   ③ 봇끼리 40초 싸워도 오류 없음 · 다리가 움직임 · 새 판을 다시 시작해도 사람 수·모양 그대로(쌓이지 않음)
   ④ 한 사람 = 그리는 조각 6개 + 총 (옷 입은 캐릭터보다 가벼움)
   ⑤ 같이 하기: 두 패드에서 서로의 모습이 「자리 순서」 스킨 그대로 · 봇 모습도 두 화면이 같음
   ⑥ 블록 파일을 못 받으면 옷 입은 캐릭터로 (예비) · 판은 그대로 됨
   ⑦ 새 첫 화면(화면 5가지): 진짜 맵 + 블록 사람 물싸움이 뒤에 · 굵은 로고 · 단추 모두 화면 안·스크롤 없음 · 무기 8칸 · 시작하면 보여 주기 끝"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from arena599 import boot
from arenahost753 import boot2
from fakefb import fake
from playwright.async_api import async_playwright

PLAY = """(df)=>{ const R=MG.run; if(df) R.SET.diff=df; R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<90 && R.time.cd>0;i++) MG.step(.05,false); return R.phase; }"""
LOOK = """()=>{ const R=MG.run, B=R.ACT.filter(a=>a.bot); const up=(o,t)=>{ let q=o; while(q){ if(q===t) return true; q=q.parent; } return false; };
  return B.map(a=>({i:a.i, seat:a.seat, bk:!!a.bk, k:a.bk&&a.bk.k, c:!!a.c, ph:!!a.ph, gun:!!(a.bk && up(a.gun, a.bk.armR)), hb:a.hb&&a.hb.h, vis:a.G.visible, kids:a.G.children.length, meshes:(()=>{ let n=0; a.bk && a.bk.g.traverse(o=>{ if(o.isMesh && !up(o, a.gun)) n++; }); return n; })()})); }"""

async def solo(br, ok):
    ctx, P, errs = await boot(br, 844, 390); E = P.evaluate
    await E("async()=>{ await MG.need('arena'); MG.enter('arena',{md:'gun'}); }"); await P.wait_for_function("()=>MG.on && MG.run", timeout=60000); await P.wait_for_timeout(1500)
    ph = await E(PLAY, "easy")
    await P.wait_for_function("()=>MG.run.ACT.filter(a=>a.bot).length===7 && MG.run.ACT.filter(a=>a.bot).every(a=>a.bk)", timeout=20000)
    L = await E(LOOK); ks = [b["k"] for b in L]
    ok(ph == "play" and len(L) == 7 and all(b["bk"] and not b["c"] and not b["ph"] and b["vis"] for b in L), f"① 혼자 하기 봇 7명 모두 블록 사람 · 옷 입은 캐릭터·임시 기둥 없음 {[(b['i'], b['k']) for b in L]}")
    ok(len(set(ks)) == 7 and "o" not in ks and ks == ["g", "d", "e", "b", "n", "b2", "e2"], f"① 스킨 7가지 서로 다름 · 좀비 없음 · 자리 순서대로 {ks}")
    ok(all(b["gun"] and abs((b["hb"] or 0) - 1.53) < .01 for b in L), f"① 총은 블록 팔에 · 맞는 자리 = 블록 사람용(머리 높이 1.53) {[b['hb'] for b in L]}")
    ok(all(b["meshes"] == 6 for b in L), f"④ 한 사람 = 그리는 조각 6개 (총 빼고) {[b['meshes'] for b in L]}")
    # ② 맞음 → 움찔 · 젖음 색 · 흠뻑 → 다시 나옴
    r = await E("""()=>{ const R=MG.run, b=R.ACT.find(a=>a.bot), me=R.me, V3=THREE.Vector3; b.prot=0; const c0=b.bk.mat.color.r; R.hurt(b, 40, me, 0, false, new V3(me.p.x,1.4,me.p.z));
      const fl0=b.fl; MG.step(.05,false); const sq=b.bk.g.scale.x/.667, soak=b.soak; for(let i=0;i<12;i++) MG.step(.05,false); const fl1=b.fl, sc1=b.bk.g.scale.x/.667, c1=b.bk.mat.color.r;
      b.prot=0; R.hurt(b, 400, me, 0, false, new V3(me.p.x,1.4,me.p.z)); const dead=!b.alive; for(let i=0;i<8;i++) MG.step(.05,false); const rx=b.bk.g.rotation.x;
      let n=0; while(!b.alive && n<400){ MG.step(.05,false); n++; } for(let i=0;i<4;i++) MG.step(.05,false);
      return {fl0, sq:+sq.toFixed(3), soak, fl1:+(fl1||0).toFixed(2), sc1:+sc1.toFixed(3), c0, c1:+c1.toFixed(3), dead, rx:+rx.toFixed(2), back:b.alive, n, rx2:+b.bk.g.rotation.x.toFixed(2), vis:b.G.visible, c2:+b.bk.mat.color.r.toFixed(3), soak2:b.soak}; }""")
    ok(r["fl0"] > 0 and r["sq"] > 1.01 and r["fl1"] <= 0 and abs(r["sc1"] - 1) < .005, f"② 맞으면 움찔(옆으로 {r['sq']}배) → 0.6초 뒤 제 모양 {r['sc1']}")
    ok(r["soak"] > 20 and r["c1"] < r["c0"] - .03, f"② 젖으면 색이 어두워짐 {r['c0']} → {r['c1']} (젖음 {r['soak']})")
    ok(r["dead"] and r["rx"] < -.5 and r["back"] and r["vis"] and abs(r["rx2"]) < .4 and r["c2"] > .97, f"② 흠뻑 = 벌러덩({r['rx']}) → 다시 나오면 서 있고({r['rx2']}) 색도 처음대로({r['c2']}) {r}")
    # ③ 40초 싸움 · 새 판 다시
    await E("()=>{ renderer.render=()=>{}; }")
    r3 = await E("""()=>{ const R=MG.run, B=R.ACT.filter(a=>a.bot), p0=B.map(a=>[a.p.x,a.p.z]); let leg=0; R.me.prot=999; for(let i=0;i<800;i++){ MG.step(.05,false); R.me.soak=0; R.me.prot=999; if(R.time.over) break; B.forEach(a=>{ leg=Math.max(leg, Math.abs(a.bk.legL.rotation.x)); }); }
      return {moved:B.filter((a,i)=>Math.hypot(a.p.x-p0[i][0], a.p.z-p0[i][1])>2).length, leg:+leg.toFixed(2), over:!!R.time.over, kills:B.reduce((s,a)=>s+a.kills,0)}; }""")
    ok(r3["moved"] >= 3 and r3["leg"] > .3, f"③ 봇끼리 40초: 움직인 봇 {r3['moved']}명 · 다리 흔들림 {r3['leg']} · 잡은 수 {r3['kills']}")
    await E("()=>{ try{ MG.run.pause && MG.run.pause(false); }catch(e){} }")
    ph2 = await E(PLAY, "easy"); L2 = await E(LOOK)
    ok(ph2 == "play" and [b["k"] for b in L2] == ks and [b["kids"] for b in L2] == [b["kids"] for b in L] and all(b["meshes"] == 6 for b in L2), f"③ 새 판을 다시 시작해도 모습·조각 수 그대로 (쌓이지 않음) {[b['kids'] for b in L2]}")
    e = real_errs(errs); ok(not e, f"③ 페이지 오류 없음 {e[:2]}")
    await ctx.close()

async def co(br, ok):
    errs = []
    cA, A = await boot2(br, "토토", "AAAA5", errs); cB, B = await boot2(br, "콩콩", "BBBB6", errs)
    await A.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await B.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await A.wait_for_timeout(1800)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-mk]').click()"); await A.wait_for_timeout(1500)
    for _ in range(40):
        if await B.evaluate("()=>document.querySelectorAll('#mgUI .mgRoomP [data-j]').length"): break
        await B.wait_for_timeout(300)
    await B.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-j]').click()"); await B.wait_for_timeout(2500)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-st]').click()")
    st = False
    for _ in range(140):
        if [await x.evaluate("()=>MG.run.NETR && MG.run.NETR.phase") for x in (A, B)] == ["play", "play"]: st = True; break
        await A.wait_for_timeout(250)
    for x in (A, B): await x.evaluate("()=>{ renderer.render=()=>{}; }")
    await A.wait_for_timeout(2500)
    V = """()=>{ const R=MG.run, h=R.NETR.d.h||{}, ro=h.ro||[]; return {ro, me:R.NETR.code, seat:R.me.seat, peers:R.ACT.filter(a=>a.net).map(a=>[a.code, a.seat, a.bk&&a.bk.k, !!a.c]), bots:R.ACT.filter(a=>a.bot).map(a=>[a.i, a.seat, a.bk&&a.bk.k, !!a.c])}; }"""
    va = await A.evaluate(V); vb = await B.evaluate(V); BKS = ["h", "g", "d", "e", "b", "n"]
    ro = va["ro"]; exp = {k: BKS[i] for i, k in enumerate(ro)}
    ok(st and len(ro) == 2 and va["ro"] == vb["ro"], f"⑤ 둘이 같이 시작 · 자리 순서가 두 화면에서 같음 {ro}")
    ok(len(va["peers"]) == 1 and len(vb["peers"]) == 1 and va["peers"][0][2] == exp.get(va["peers"][0][0]) and vb["peers"][0][2] == exp.get(vb["peers"][0][0]) and not va["peers"][0][3] and not vb["peers"][0][3],
       f"⑤ 서로의 모습 = 자리 순서 스킨 · 토토 화면의 콩콩 {va['peers']} · 콩콩 화면의 토토 {vb['peers']} (기대 {exp})")
    ok(va["bots"] == vb["bots"] and len(va["bots"]) == 4 and [b[2] for b in va["bots"]] == BKS[2:6], f"⑤ 봇 4명 모습도 두 화면이 같음 · 사람과 안 겹침 {[b[2] for b in va['bots']]}")
    for x in (A, B): await x.evaluate("()=>MG.exit()")
    await cA.close(); await cB.close()
    e = real_errs(errs); ok(not e, f"⑤ 페이지 오류 없음 {e[:2]}")

async def fallback(br, ok):
    errs = []
    ctx = await br.new_context(viewport={"width": 480, "height": 320}, device_scale_factor=1, service_workers="block")
    pg = await ctx.new_page(); pg.set_default_timeout(150000); pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    await pg.route("**/*", fake); await pg.route("**/blocky.json", lambda r: r.abort())
    await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('FFFF7')); localStorage.setItem('hyeng_nick','몽글'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }")
    await pg.reload(); await pg.wait_for_timeout(2400)
    await pg.evaluate("async()=>{ await MG.need('arena'); MG.enter('arena',{md:'gun'}); }"); await pg.wait_for_function("()=>MG.on && MG.run", timeout=60000); await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{ renderer.render=()=>{}; }")
    ph = await pg.evaluate(PLAY, "easy"); L = await pg.evaluate(LOOK)
    r = await pg.evaluate("()=>{ const R=MG.run; for(let i=0;i<100;i++) MG.step(.05,false); return R.ACT.filter(a=>a.bot && a.alive!==undefined).length; }")
    ok(ph == "play" and len(L) == 7 and all(b["c"] and not b["bk"] and not b["ph"] for b in L) and r == 7, f"⑥ 블록 파일을 못 받으면 옷 입은 캐릭터 5명으로 · 판은 그대로 됨 {[(b['c'], b['bk']) for b in L]}")
    e = [x for x in real_errs(errs) if "blocky" not in x]; ok(not e, f"⑥ 페이지 오류 없음 {e[:2]}")
    await ctx.close()

MENU = """()=>{ const m=document.querySelector('#mgUI .puM'), vis=e=>{ if(!e) return false; const r=e.getBoundingClientRect(), cs=getComputedStyle(e); return r.width>0 && r.height>0 && cs.visibility!=='hidden' && cs.display!=='none'; };
  const inside=e=>{ const r=e.getBoundingClientRect(); return r.left>=-1 && r.top>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1; };
  const B=[...m.querySelectorAll('[data-m=solo],[data-m=co],.puSeg button,.puTile,.puBtn.out')], h2=m.querySelector('.puTtl h2'), q=m.querySelector('.puPanel'), hot=[...m.querySelectorAll('.aHot i')];
  return {cls:m.className, mst:!!(window.MST && MST.on), nb:B.length, out:B.filter(e=>!vis(e) || !inside(e)).length, small:B.filter(e=>{ const r=e.getBoundingClientRect(); return Math.min(r.width,r.height)<38; }).length, h2:vis(h2) && inside(h2), h2r:(()=>{ const r=h2.getBoundingClientRect(); return [r.left,r.top,r.right,r.bottom].map(Math.round); })(), h2c:getComputedStyle(h2).color,
    scroll:m.scrollHeight>m.clientHeight+1 || q.scrollHeight>q.clientHeight+1, hot:hot.length, hotVis:hot.filter(vis).length, hotOut:hot.filter(e=>vis(e) && !inside(e)).length, hero:m.querySelectorAll('.puHero img').length, demo:MG.run.demo}; }"""

async def menu(br, ok):
    for w, h in ((820, 1180), (390, 844), (844, 390), (740, 320), (1180, 820)):
        ctx, P, errs = await boot(br, w, h); E = P.evaluate
        await E("async()=>{ await MG.need('arena'); MG.enter('arena',{md:'gun'}); }"); await P.wait_for_function("()=>MG.on && MG.run", timeout=60000)
        await P.wait_for_function("()=>MG.run.demo.on && MG.run.demo.bk===7", timeout=20000); await P.wait_for_timeout(1200)
        r = await E(MENU); p0 = r["demo"]["p"]; await P.wait_for_timeout(900); p1 = (await E("()=>MG.run.demo"))["p"]
        mv = sum(1 for a, b in zip(p0, p1) if abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) > .02)
        ok(" rb" in r["cls"] and not r["mst"] and r["hero"] == 0 and r["h2"] and r["h2c"] == "rgb(255, 255, 255)", f"⑦ {w}×{h} 새 첫 화면: 작은 무대·옷 입은 캐릭터 그림 없이 진짜 맵이 뒤에 · 흰 굵은 로고가 화면 안 {r['h2r']}")
        ok(r["nb"] == 9 and r["out"] == 0 and r["small"] == 0 and not r["scroll"], f"⑦ {w}×{h} 단추 9개(혼자·같이·맵 3·무기/기록/설정·나가기) 모두 화면 안 · 38px 이상 · 스크롤 없음 {[r['nb'], r['out'], r['small'], r['scroll']]}")
        short = w > h and h <= 520
        ok(r["hot"] == 8 and r["hotOut"] == 0 and r["hotVis"] == (0 if short else 8), f"⑦ {w}×{h} 무기 8칸 {'(낮은 가로 화면에서는 숨김)' if short else '모두 보임'} {[r['hot'], r['hotVis'], r['hotOut']]}")
        ok(r["demo"]["on"] and r["demo"]["vis"] == 3 and r["demo"]["tags"] == 0 and mv >= 2, f"⑦ {w}×{h} 메뉴 뒤 블록 사람 3명이 물싸움(이름표 없음) · 0.9초 사이 움직인 사람 {mv}명")
        if (w, h) == (820, 1180):
            await E(PLAY, "easy"); d = await E("()=>{ const R=MG.run, B=R.ACT.filter(a=>a.bot); return {on:R.demo.on, tags:R.demo.tags, vis:R.demo.vis, wi:B.map(a=>a.wi), soak:B.map(a=>a.soak), n:R.ACT.length, near:B.filter(a=>B.some(o=>o!==a && Math.hypot(a.p.x-o.p.x, a.p.z-o.p.z)<1.2)).length}; }")
            ok(not d["on"] and d["tags"] == 7 and d["vis"] == 7 and d["n"] == 8 and d["wi"] == [0] * 7 and d["soak"] == [0] * 7 and d["near"] == 0, f"⑦ 「혼자 하기」를 시작하면 보여 주기는 끝 · 봇 5명 이름표 다시 · 1단계·안 젖음 · 제 자리에서 시작 {d}")
        e = real_errs(errs); ok(not e, f"⑦ {w}×{h} 페이지 오류 없음 {e[:2]}")
        await ctx.close()

async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        which = sys.argv[1:] or ["solo", "co", "fallback", "menu"]
        if "solo" in which: await solo(br, ok)
        if "co" in which: await co(br, ok)
        if "fallback" in which: await fallback(br, ok)
        if "menu" in which: await menu(br, ok)
        await br.close()
    print("전체 통과 (블록 사람 v766)" if not bad else f"BAD: {len(bad)}")
    sys.exit(1 if bad else 0)

asyncio.run(main())
