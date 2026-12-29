"""(v774) 💦 물총 아레나 상향 — 사용자 「물총게임도 이번에 상향해보자」 (규칙 · 조작 · 무기 힘 · 맵 부딪힘은 그대로)
   ① 상대 하얀 테두리 = 사람마다 6조각 · 그리기 한 번 · 안 보이는 사람은 없음 · 이름표는 멀수록 커짐
   ② 맞힌 숫자 = 한 사람에 하나(더해짐) · 둘을 맞히면 안 겹침
   ③ 새 무기 알림 = 화면 가운데(조준점)를 안 가림
   ④ 흠뻑 = 적신 친구를 비추고 이름·무기·남은 초 · 단추는 잠깐 숨음 · 2.6초 뒤 제자리
   ⑤ 저격으로 적신 뒤 다음 무기에서 확대가 풀림 (전: 판 끝까지 굳음)
   ⑥ 끝 = 3D 시상대 + 까만 판 · 단추 셋이 스크롤 없이 · 판이 시상대를 안 가림 · 4등 밖이면 나도 옆에
   ⑦ 한 판 더 = 보여 주던 몸 치움 · 그래픽 조각이 안 쌓임
   ⑧ 같이 하기 방 = 온 친구 수만큼 블록 사람 · 나가면 치움
   ⑨ 무기 수치 · 다시 나오기 시간 = v773 그대로"""
import asyncio, sys, os, json, hashlib
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
START = """(m)=>{ window.requestAnimationFrame=()=>1; const R=MG.run; const el=document.querySelector('#mgUI .puR'); if(el) el.remove(); document.getElementById('mgUI').classList.remove('aEnd'); if(R.MAPK!==m) R.setMap(m); R.SET.auto=0; R.SET.map=m; R.beginSolo(); let n=0; while((R.phase!=='play'||R.time.cd>0)&&n++<400) MG.step(.05,false); window.__still=()=>{ R.ACT.forEach(a=>{ if(a.bot){ a.prot=0; a.v.set(0,0,0); } }); }; const me=R.me; me.prot=0; return [R.phase, R.time.cd<=0]; }"""
AT = "(d)=>{ const R=MG.run, me=R.me, b=R.ACT.filter(a=>a.bot); b.forEach((a,i)=>{ a.alive=true; a.soak=0; a.G.visible=true; a.p.set(me.p.x-Math.sin(me.yaw)*d+(i-2)*1.6*Math.cos(me.yaw), me.p.y, me.p.z-Math.cos(me.yaw)*d-(i-2)*1.6*Math.sin(me.yaw)); }); me.pitch=0; MG.step(.001,true); return b.map(a=>+a.tag.scale.x.toFixed(2)); }"
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"], proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})
        for W, H in ((820, 1180), (1180, 820), (844, 390), (390, 844)):
            nm = f"{W}×{H}"; first = W == 820
            ctx, P, errs = await boot(br, W, H); E = P.evaluate
            await E("()=>MG.enter('arena',{md:'gun'})"); await P.wait_for_function("()=>MG.on && MG.run && MG.run.demo && MG.run.demo.bk===7", timeout=60000); await P.wait_for_timeout(600)
            r = await E(START, "pool"); ok(r == ["play", True], f"{nm} 시작 {r}")
            if first:
                near = await E(AT, 5); n = await E("()=>[MG.run.ol, MG.run.ACT.filter(a=>a.bot&&a.G.visible).length]"); ok(n[0] == n[1] * 6 and n[1] == 7, f"① 테두리 조각 {n[0]} = 보이는 사람 {n[1]} × 6 (한 번에 그림)")
                far = await E(AT, 20); ok(min(far) > max(near) * 1.6 and max(far) < 6, f"① 이름표: 5칸 {near[2]} → 20칸 {far[2]} (멀수록 크게)")
                fp = await E("()=>[MG.run.RESP, MG.run.WP.map(w=>Object.keys(w).filter(k=>typeof w[k]==='number' && k!=='col' && k!=='tk').sort().map(k=>k+w[k]).join())]")
                h = hashlib.md5(json.dumps(fp).encode()).hexdigest()[:10]; ok(h == "341a4d5a9a" and fp[0] == 2.6, f"⑨ 무기 수치·2.6초 = 그대로 ({h})")
            # ② 숫자
            r = await E("()=>{ const R=MG.run, me=R.me, b=R.ACT.filter(a=>a.bot); for(let i=0;i<40;i++){ __still(); MG.step(.05,false); } me.alive=true; me.soak=0; b.forEach((a,i)=>{ a.alive=true; a.G.visible=true; a.prot=0; a.soak=0; a.p.set(me.p.x-Math.sin(me.yaw)*9+(i-2)*.9*Math.cos(me.yaw), me.p.y, me.p.z-Math.cos(me.yaw)*9-(i-2)*.9*Math.sin(me.yaw)); }); me.pitch=0; for(let k=0;k<5;k++) R.hurt(b[2],11,me,2,false,me.p); const n1=document.querySelectorAll('#mgUI .aDmg').length, t1=document.querySelector('#mgUI .aDmg').textContent; R.hurt(b[1],8,me,2,false,me.p); R.hurt(b[3],8,me,2,true,me.p); MG.step(.001,true); const L=[...document.querySelectorAll('#mgUI .aDmg')].filter(e=>e.style.visibility!=='hidden').map(e=>[parseFloat(e.style.left),parseFloat(e.style.top)]); let hit=0; for(let i=0;i<L.length;i++) for(let j=0;j<i;j++) if(Math.abs(L[i][0]-L[j][0])<30 && Math.abs(L[i][1]-L[j][1])<24) hit++; return [n1,t1,L.length,hit]; }")
            ok(r[0] == 1 and r[1] == "55" and r[2] == 3 and r[3] == 0, f"② {nm} 다섯 번 맞힘 = 숫자 하나 「{r[1]}」 · 셋 맞혀도 안 겹침 {r}")
            # ③ 새 무기 알림
            await E("()=>{ const R=MG.run; R.me.wi=2; R.up(R.me); R.up(R.me); }"); await P.wait_for_timeout(420)
            r = await E("()=>{ const e=document.querySelector('#mgUI .aLv'), q=e.getBoundingClientRect(), cx=innerWidth/2, cy=innerHeight/2; const hit=!(q.right<cx-55||q.left>cx+55||q.bottom<cy-55||q.top>cy+55); const bs=[...document.querySelectorAll('#mgUI .mgB')].map(b=>b.getBoundingClientRect()).filter(b=>b.width&&!(b.right<=q.left||b.left>=q.right||b.bottom<=q.top||b.top>=q.bottom)).length; return [e.classList.contains('on'), e.textContent, hit, q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight, bs]; }")
            ok(r[0] and "저격" in r[1] and "5 / 8" in r[1] and not r[2] and r[3] and r[4] == 0, f"③ {nm} 새 무기 알림 = 조준점·단추 안 가림 {r}")
            # ⑤ 저격 확대
            r = await E("()=>{ const R=MG.run, me=R.me; for(let i=0;i<10;i++){ __still(); MG.step(.05,false); } me.alive=true; me.soak=0; me.wi=4; R.vmSet(4); MG.I.fire=1; for(let i=0;i<16;i++){ me.soak=0; MG.step(1/30,false); } const z0=R.zoom; MG.I.fire=0; R.up(me); for(let i=0;i<20;i++){ me.soak=0; MG.step(1/30,false); } return [+z0.toFixed(2), me.wi, +R.zoom.toFixed(2)]; }")
            ok(r[0] > .9 and r[1] == 5 and r[2] == 0, f"⑤ {nm} 저격 확대 {r[0]} → 다음 무기에서 풀림 {r[2]}")
            # ④ 흠뻑
            await E("()=>{ const R=MG.run, me=R.me, b=R.ACT.filter(a=>a.bot); me.alive=true; me.soak=0; me.prot=0; b.forEach((a,i)=>{ a.alive=true; a.soak=0; }); const a=b[0]; a.p.set(me.p.x+Math.sin(me.yaw)*6, me.p.y, me.p.z+Math.cos(me.yaw)*6); window.__k=a; R.hurt(me,300,a,2,false,a.p,true); for(let i=0;i<24;i++){ a.p.set(me.p.x+Math.sin(me.yaw)*6, me.p.y, me.p.z+Math.cos(me.yaw)*6); a.alive=true; MG.step(1/30,i===23); } }"); await P.wait_for_timeout(500)
            r = await E("()=>{ const R=MG.run, a=__k, d=document.querySelector('#mgUI .aDead .kc'), q=d.getBoundingClientRect(), v=new THREE.Vector3(a.p.x,a.p.y+1.1,a.p.z).project(R.cam); return [!R.me.alive, d.querySelector('b').textContent===a.nm, /물대포/.test(d.textContent), +d.querySelector('i').textContent, v.z<1 && Math.abs(v.x)<.6 && Math.abs(v.y)<.6, q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight, +getComputedStyle(document.querySelector('#mgUI .mgB')).opacity, R.kc&&R.kc.r]; }")
            ok(r[:3] == [True, True, True] and r[3] == 2 and r[4] and r[5] and r[6] == 0, f"④ {nm} 흠뻑 = 적신 친구가 화면에 · 이름·무기·{r[3]}초 · 단추 숨음 {r}")
            await P.screenshot(path=OUT + f"arena774_soak_{W}.png")
            r = await E("()=>{ const R=MG.run; let n=24; while(!R.me.alive && n++<200) MG.step(1/30,false); MG.step(1/30,true); const e=R.cam.position; return [+(n/30).toFixed(1), Math.hypot(e.x-R.me.p.x,e.z-R.me.p.z)<.2, !R.kc, document.getElementById('mgUI').classList.contains('aDd'), +R.cam.fov.toFixed(0)>50]; }"); ok(abs(r[0] - 2.6) < .15 and r[1:4] == [True, True, False], f"④ {nm} {r[0]}초 뒤 내 눈으로 돌아옴 {r}")
            # ⑥ 시상대
            six = W in (1180, 390)
            await E("(six)=>{ const R=MG.run, b=R.ACT.filter(a=>a.bot); b.forEach((a,i)=>{ a.wi=six?Math.min(6,i+2):0; a.kills=six?i+2:0; }); R.me.wi=six?0:7; R.me.kills=six?0:9; R.win(six?b[4]:R.me); }", six); await P.wait_for_timeout(1900)
            await E("()=>{ for(let i=0;i<20;i++) MG.step(1/30,i===19); }"); await P.wait_for_timeout(1000); await E("()=>{ for(let i=0;i<4;i++) MG.step(1/30,i===3); }")
            r = await E("""()=>{ const R=MG.run, el=document.querySelector('#mgUI .puR.rb'), bx=el.querySelector('.box'), q=bx.getBoundingClientRect(), O=R.pod; const vis=['.again','.menu','.out'].map(c=>{ const b=el.querySelector(c).getBoundingClientRect(); return b.width>0 && b.top>=0 && b.bottom<=innerHeight+1 && b.left>=0 && b.right<=innerWidth+1 && b.bottom<=q.bottom+1; });
                const cov=O.by.slice(0,3).map(b=>{ const v=new THREE.Vector3(b.G.position.x,b.y0+1,b.G.position.z).project(R.cam), x=(v.x+1)/2*innerWidth, y=(1-v.y)/2*innerHeight; return x>0&&x<innerWidth&&y>0&&y<innerHeight&&!(x>q.left&&x<q.right&&y>q.top&&y<q.bottom); }); return [O.n, vis, cov, R.VM.visible, R.ACT.filter(a=>a.G&&a.G.visible&&a.bot).length, el.querySelector('.rib').textContent, el.querySelectorAll('.puRank div').length]; }""")
            ok(r[0] == (4 if six else 3) and all(r[1]) and all(r[2]) and not r[3] and r[4] == 0 and r[6] == 6, f"⑥ {nm} 시상대 {r[0]}명 · 단추 셋 다 보임 · 안 가림 「{r[5]}」 {r}")
            await P.screenshot(path=OUT + f"arena774_pod_{W}.png")
            if first:
                # ⑦ 한 판 더 ×6 (판마다 물통·보급이 달라 오르내림 → 20판 재서 153~182 · 안 늚)
                G = []
                for _ in range(6):
                    await E("()=>{ const b=document.querySelector('#mgUI .puR .again'); if(b) b.click(); }"); await P.wait_for_timeout(900); await P.wait_for_function("()=>MG.on && MG.run && MG.run.phase && MG.run.ACT.filter(a=>a.bot&&a.bk).length===7", timeout=60000)
                    x = await E("()=>{ const R=MG.run; const x0=[R.xb, !!R.pod]; let n=0; while((R.phase!=='play'||R.time.cd>0)&&n++<400) MG.step(.05,false); R.me.prot=0; R.hurt(R.me,300,R.ACT.find(a=>a.bot),1,false,null,true); for(let i=0;i<90;i++) MG.step(1/30,i%30===0); R.me.wi=7; R.win(R.me); return x0; }"); await P.wait_for_timeout(1900); await E("()=>{ for(let i=0;i<6;i++) MG.step(1/30,true); }")
                    G.append((x, await E("()=>{ let r=null; try{ r=renderer; }catch(e){} return r?[r.info.memory.geometries, r.info.memory.textures]:null; }")))
                ok(all(g[0] == [0, False] for g in G), f"⑦ 한 판 더 = 시상대·내 몸 치움 {[g[0] for g in G]}")
                g = [x[1] for x in G]; ok(not g[0] or (max(q[0] for q in g) <= 205 and max(q[1] for q in g) <= 42), f"⑦ 그래픽 조각이 안 쌓임 {g}")
                # ⑧ 방
                await E("()=>{ const b=document.querySelector('#mgUI .puR .menu'); b.click(); }"); await P.wait_for_timeout(900); await P.wait_for_function("()=>MG.on && MG.run && MG.run.demo && MG.run.demo.bk===7", timeout=60000)
                await E("()=>{ window.requestAnimationFrame=()=>1; const R=MG.run; R.goCo(); for(let i=0;i<14;i++) MG.step(.05,true); }"); n1 = await E("()=>[MG.run.rb, MG.run.phase]")
                await E("()=>{ const N=MG.run.NETR, t=N.now(); N.list=async()=>{}; N.phase='wait'; N.d={h:{c:N.code,n:'포포',map:'pool',hb:t}, p:{[N.code]:{n:'포포',t}, ZA:{n:'콩콩',t:t+9e6}, ZB:{n:'젤리',t:t+9e6}}}; for(let i=0;i<14;i++) MG.step(.05,true); }"); n2 = await E("()=>[MG.run.rb, MG.run.xb]")
                await P.screenshot(path=OUT + "arena774_room.png")
                await E("()=>{ const N=MG.run.NETR; delete N.d.p.ZA; for(let i=0;i<14;i++) MG.step(.05,true); }"); n3 = await E("()=>MG.run.rb"); await E("()=>{ document.querySelector('#mgUI .mgRoomP [data-bk]').click(); MG.step(.05,true); }"); n4 = await E("()=>[MG.run.rb, MG.run.xb]")
                ok(n1[0] == 1 and n2 == [3, 3] and n3 == 2 and n4 == [0, 0], f"⑧ 방: 나 1 → 친구 둘 오면 3 → 하나 나가면 2 → 첫 화면 0 {n1, n2, n3, n4}")
            ok(not errs, f"{nm} 오류 없음 {errs[:3]}"); await ctx.close()
        await br.close()
    print("\nBAD", len(bad)); [print("BAD", b) for b in bad]; sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())
