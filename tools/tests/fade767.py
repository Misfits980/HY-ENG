"""(v767) 🏠 나를 가린 건물이 흐려질 때 — 사용자 12-25 「그래픽깨지는거 모순적인 부분들도 찾아서 해줘 마이타운」
   전: 흐려진 건물의 안쪽 벽·기둥·지붕이 겹겹이 비쳐 깨진 유리처럼 보임 (학교 · 생선 가게 · 시내 건물)
   ① 건물 뒤(문 앞)에 서면 그 건물만 흐려짐 · 조각마다 「깊이만 먼저 그리는 짝」이 붙음(색 안 칠함 · 깊이 씀 · 흐린 조각보다 먼저 그림) · 흐린 조각 = 0.36 · 깊이 안 씀
   ② 자리를 뜨면 원래대로: 짝이 하나도 안 남음 (쌓이지 않음) — 세 번 되풀이
   ③ 짝은 누르기(광선)에 안 걸림 · 페이지 오류 없음"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

WARP = """([x,z])=>{ const R=ISLE.reachFrom(ISLE.plazaCell()[0],ISLE.plazaCell()[1]); let best=null, bd=1e9; for(let dx=-6;dx<=6;dx++) for(let dz=-6;dz<=6;dz++){ const cx=Math.round(x)+dx, cz=Math.round(z)+dz; if(cx<0||cz<0||cx>=ISLE.N||cz>=ISLE.N) continue; if(R[cx*ISLE.N+cz]){ const d=dx*dx+dz*dz; if(d<bd){ bd=d; best=[cx,cz]; } } } TFAC.warp(best[0],best[1]); return best; }"""
LOOK = """()=>{ const out={n:faded.size, objs:[]}; faded.forEach((L,obj)=>{ let meshes=0, tw=0, bad=[]; obj.traverse(m=>{ if(!m.isMesh) return; if(m.userData.fadeTwin){ tw++; const t=[].concat(m.material)[0]; if(t.colorWrite!==false || t.depthWrite!==true || !t.transparent) bad.push('짝 재질'); if(!(m.renderOrder<m.parent.renderOrder)) bad.push('순서'); const h=[]; m.raycast(new THREE.Raycaster(), h); if(h.length) bad.push('광선'); return; }
      meshes++; const g=[].concat(m.material)[0]; if(!g.transparent || g.depthWrite!==false || Math.abs(g.opacity-0.36)>.001) bad.push('흐린 재질 '+g.opacity); if(!m.isInstancedMesh && !m.isSkinnedMesh && !m.userData.fadeTw) bad.push('짝 없음'); });
    out.objs.push({meshes, tw, bad:[...new Set(bad)]}); }); return out; }"""
COUNT = """()=>{ let tw=0, ro=0, tr=0, n=0; ISLE.G.traverse(m=>{ if(!m.isMesh) return; n++; if(m.userData.fadeTwin) tw++; if(m.userData.fadeTw) tw++; }); return {tw, n, faded:faded.size}; }"""

async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 960, "height": 720}, service_workers="block"); pg = await ctx.new_page(); pg.set_default_timeout(150000)
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
        miss = []; pg.on("response", lambda r: miss.append(r.url.split("/")[-1]) if r.status >= 400 and "/assets/town/tex/" in r.url else None)
        await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&v5=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('FADE7')); localStorage.setItem('hyeng_nick','몽글'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }")
        await pg.reload(); await pg.wait_for_timeout(3000)
        await pg.evaluate("()=>{ try{ HOUSE.exitRoom(); }catch(e){} }"); await pg.wait_for_function("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy", timeout=60000)
        await pg.evaluate("()=>{ try{ HOUSE.setWx(false); }catch(e){} }"); await pg.wait_for_timeout(1500)
        E = pg.evaluate
        await E(WARP, [140, 146]); await pg.wait_for_timeout(2500); c0 = await E(COUNT)
        ok(c0["faded"] == 0 and c0["tw"] == 0, f"처음(광장): 흐려진 건물 0 · 짝 0 {c0}")
        # ①-가: 흐려질 수 있는 건물(따로 둔 것) 세 채를 바로 흐려 봄 — 가림 검사가 0.1초마다 되돌리므로 한 번에 보고 끔
        r = await E("""()=>{ const S=ISLE.G.children.filter(o=>o.userData.solo && !o.userData.noFade && !o.userData.npc); const pick=[]; for(const o of S){ let n=0; o.traverse(m=>{ if(m.isMesh) n++; }); if(n) pick.push(o); if(pick.length>=3) break; }
          const LOOK=%s; const out=[]; for(const o of pick){ setFade(o,true); const L=LOOK(); const mine=L.objs[L.objs.length-1]; setFade(o,false); let left=0; o.traverse(m=>{ if(m.userData.fadeTwin || m.userData.fadeTw) left++; }); out.push({meshes:mine.meshes, tw:mine.tw, bad:mine.bad, left, ro:(()=>{ let r=0; o.traverse(m=>{ if(m.isMesh) r=Math.max(r, m.renderOrder||0); }); return r; })()}); }
          return {solo:S.length, out}; }""" % LOOK)
        ok(r["solo"] >= 10 and len(r["out"]) == 3 and all(o["tw"] == o["meshes"] and o["tw"] >= 1 and not o["bad"] for o in r["out"]), f"① 따로 둔 건물 {r['solo']}채 중 3채를 흐림: 조각마다 깊이 짝 · 재질·순서 맞음 {[(o['meshes'], o['tw'], o['bad']) for o in r['out']]}")
        ok(all(o["left"] == 0 and o["ro"] < 4 for o in r["out"]), f"② 끄면 짝이 안 남고 그리는 순서도 원래대로 {[(o['left'], o['ro']) for o in r['out']]}")
        # ①-나: 진짜로 걸어 들어갔을 때 (시내 건물 뒤) — 세 번
        for rnd in range(3):
            await E(WARP, [170, 100])
            try: await pg.wait_for_function("()=>faded.size>0", timeout=15000)
            except Exception: pass
            await pg.wait_for_timeout(600); r = await E(LOOK)
            ok(r["n"] >= 1 and all(o["tw"] >= 1 and not o["bad"] for o in r["objs"]), f"① 시내 건물 뒤({rnd+1}번째): 흐려진 건물 {r['n']} · 조각/짝 {[(o['meshes'], o['tw']) for o in r['objs']]} · 틀린 것 {[o['bad'] for o in r['objs'] if o['bad']]}")
            await E(WARP, [140, 146])
            try: await pg.wait_for_function("()=>faded.size===0", timeout=15000)
            except Exception: pass
            await pg.wait_for_timeout(400); c = await E(COUNT)
            ok(c["faded"] == 0 and c["tw"] == 0, f"② 광장으로({rnd+1}번째): 흐려진 건물 0 · 남은 짝 0 (쌓이지 않음) {c}")
        # ④ 오락실 집 = 집마다 따로 (가리면 그 집만 흐려짐) · ⑤ 가게 산타 모자는 그 가게에 붙음 · ⑥ 겨울 가로수 = 서리 낀 옅은 색 · ⑦ 없는 그림을 안 찾음
        r = await E("""()=>{ const G=ISLE.G, gs=G.children.filter(o=>/^mgGate_/.test(o.name||'')); let hats=0, hatOk=0; G.traverse(o=>{ if(o.userData && o.userData.xhat){ hats++; if(o.userData.xhatOn && o.parent!==G && o.parent.userData.solo) hatOk++; } });
          let win=false; try{ win=hySeason()==='winter'; }catch(e){}
          return {gates:gs.map(o=>[o.name, !!o.userData.solo, !!o.userData.noFade]), old:!!G.getObjectByName('mgGates'), hats, hatOk, win, xmas:!!(window.XMAS||window.TXM) }; }""")
        ok(len(r["gates"]) >= 6 and all(g[1] and not g[2] for g in r["gates"]) and r["old"], f"④ 오락실 집 {len(r['gates'])}채가 따로 (가리면 그 집만 흐려짐) · 옛 이름 mgGates 도 남음")
        ok(r["hats"] == 0 or r["hatOk"] == r["hats"], f"⑤ 가게 산타 모자 {r['hats']}개가 모두 제 가게에 붙음 ({r['hatOk']}) — 크리스마스 때만")
        ok(not miss, f"⑦ 없는 마을 그림을 찾지 않음 (전: 8번 헛걸음) {miss[:4]}")
        e = real_errs(errs); ok(not e, f"③ 페이지 오류 없음 {e[:2]}")
        await br.close()
    print("전체 통과 (깔끔하게 흐려짐 v767)" if not bad else f"BAD: {len(bad)}")
    sys.exit(1 if bad else 0)

asyncio.run(main())
