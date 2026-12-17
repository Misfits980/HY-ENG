"""시제품 2 개발 확인: 상자 크기 · 줄 수 · 돌리기(틀 고정) · 2단계 · 가까운 카메라 · 밤 · 물결
쓰는 법: flock .../3d.lock python3 d1.py 390x844 [steps=yard,plaza,rot,lv2,close,night,bowl]"""
import sys, asyncio, json, os, time
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain/py')
from rk import *  # noqa
from mockkit import town  # noqa
D = R + 'dev/'
TWO_RAF = "()=>new Promise(r=>{ try{ dirty=true; }catch(e){} requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))); })"

async def raf(pg):
    await pg.evaluate(TWO_RAF)

async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else '390x844'
    steps = (sys.argv[2] if len(sys.argv) > 2 else 'yard,plaza,rot,lv2,close,night,bowl').split(',')
    season = os.environ.get('SEASON', 'summer'); tag = os.environ.get('TAG', '')
    w, h = map(int, size.split('x')); errs = []; cons = []; out = {}
    t0 = time.time()
    async with town(w, h, errs=errs, before=DAY, query='isle=1&v5=1&season=' + season) as pg:
        pg.on('console', lambda m: cons.append(m.type + ': ' + m.text[:300]) if m.type in ('error', 'warning') else None)
        await settle(pg, 15); await pg.add_style_tag(content=HIDE); await pg.evaluate(HOOK)
        await pg.evaluate("()=>{ try{ GUARD.frame=function(){}; if(GUARD.lv!==0){ GUARD.lv=0; perfApply(0); } }catch(e){} }")
        await pg.evaluate("()=>HOUSE.setWx(true)"); await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{ window.RAIN_PROTO=0; }")
        await pg.add_script_tag(path=RAINJS)
        async def st(k):
            out[k] = await pg.evaluate("()=>RAIN.stats(false)"); print(k, json.dumps(out[k], ensure_ascii=False), flush=True)
        for s in steps:
            if s in ('yard', 'plaza', 'town'):
                await go(pg, s); await pg.evaluate("()=>RAIN.proto(true)"); await pg.wait_for_timeout(1800)
                await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, D + f'{s}_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
                await st(s)
                out[s + '_cam'] = await pg.evaluate("()=>({cd:camera.position.distanceTo(camC), y:camera.position.y, fog:scene.fog?[scene.fog.near,scene.fog.far]:null, yaw:yaw})")
            elif s == 'rot':
                # (1) 시간을 멈추고 카메라만 6° 씩: 방울 세계 자리가 그대로인지(probe) + 그림
                await pg.evaluate("()=>RAIN.clock(7.0)"); await raf(pg)
                y0 = await pg.evaluate("()=>yaw")
                P0 = await pg.evaluate("()=>{ const n=RAIN.S.n|0, L=[]; for(let k=0;k<60;k++) L.push(RAIN.probe(Math.floor(k*n/60))); return L; }")
                mv = []
                for i, dg in enumerate((0, 6, 12, 18)):
                    await pg.evaluate("(a)=>{ yaw=a; yawTo=a; dirty=true; }", y0 - dg * 3.14159 / 180); await raf(pg); await raf(pg)
                    await snap(pg, D + f'rot{i}_{w}{tag}.png')
                    P1 = await pg.evaluate("()=>{ const n=RAIN.S.n|0, L=[]; for(let k=0;k<60;k++) L.push(RAIN.probe(Math.floor(k*n/60))); return L; }")
                    mv.append(round(max([((a[0]-b[0])**2 + (a[1]-b[1])**2 + (a[2]-b[2])**2) ** .5 for a, b in zip(P0, P1) if a[4] > 0.1 and b[4] > 0.1] or [0]), 4))
                out['rot_frozen_maxmove_m'] = mv; print('rot_frozen maxmove', mv, flush=True)
                await st('rot_frozen')
                await pg.evaluate("(a)=>{ yaw=a; yawTo=a; dirty=true; }", y0); await raf(pg); await raf(pg)
                # (2) 끌어 돌리기 흉내(초당 30 단계 · 비 시간도 같이): 바닥→위로 돌아가는 것 말고 「공중에서 옆으로 튄」 방울 수
                for dps in (15, 45, 120):
                    r = await pg.evaluate("""async (dps)=>{ const raf=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
                        let t=RAIN.S.T+0.01; RAIN.clock(t); await raf(); await raf();
                        for(let k=0;k<45;k++){ t+=1/30; RAIN.clock(t); await raf(); }   // 2초 가만히 = 바꾸는 중인 틀 끝냄
                        RAIN.stats(true);
                        const n=RAIN.S.n|0, ids=[]; for(let k=0;k<120;k++) ids.push(Math.floor(k*n/120));
                        let prev=ids.map(i=>RAIN.probe(i)), jumps=0, wraps=0, tot=0;
                        for(let st=0; st<60; st++){ t+=1/30; yaw-=dps/30*Math.PI/180; yawTo=yaw; RAIN.clock(t); await raf();
                          const cur=ids.map(i=>RAIN.probe(i));
                          const V=new THREE.Vector3(), on=(p)=>{ if(p[4]<0.1) return false; V.set(p[0],p[1],p[2]).project(camera); return Math.abs(V.x)<1 && Math.abs(V.y)<1 && V.z<1; };
                          for(let q=0;q<ids.length;q++){ const a=prev[q], b=cur[q]; if(b[1]>a[1]+0.5){ wraps++; continue; } const vis=on(a)||on(b); if(!vis) continue; tot++; const d=Math.hypot(b[0]-a[0], b[2]-a[2]); if(d>0.15) jumps++; }
                          prev=cur; }
                        const s=RAIN.stats(false); RAIN.clock(null); return {dps, jumps, wraps, tot, jumpPct:+(100*jumps/tot).toFixed(2), soft:s.soft, hard:s.hard, turnDps:s.turnDps}; }""", dps)
                    out[f'rot_drag_{dps}'] = r; print('rot_drag', json.dumps(r), flush=True)
                    await pg.evaluate("(a)=>{ yaw=a; yawTo=a; dirty=true; }", y0); await pg.wait_for_timeout(1500)
            elif s == 'lv2':
                await pg.evaluate("()=>{ GUARD.lv=2; perfApply(2); }"); await pg.wait_for_timeout(2500)
                await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, D + f'lv2_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
                await st('lv2')
                await pg.evaluate("()=>{ GUARD.lv=0; perfApply(0); }"); await pg.wait_for_timeout(1500)
            elif s == 'close':
                # 섬 확대(줌 0.55) · 마당 옷장(avOpen)
                await pg.evaluate("()=>{ ISLE.CAM.zoom=0.55; dirty=true; }"); await pg.wait_for_timeout(2500)
                await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, D + f'zoom_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
                await st('zoom')
                await pg.evaluate("()=>{ ISLE.CAM.zoom=1; dirty=true; }"); await pg.wait_for_timeout(1500)
                await go(pg, 'yard'); await pg.wait_for_timeout(1500)
                ok = await pg.evaluate("()=>{ try{ HOUSE.openAv(); return avOpen; }catch(e){ return String(e); } }")
                await pg.wait_for_timeout(3000)
                await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, D + f'av_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
                await st('av'); out['av_ok'] = ok
                await pg.evaluate("()=>{ try{ HOUSE.closeAv(); }catch(e){} }"); await pg.wait_for_timeout(2000)
            elif s == 'night':
                for nm, hh in (('eve', 3.2), ('night', 6.2)):
                    await pg.evaluate("(h)=>{ tShift+=h*3600e3; envApply(true); }", hh); await pg.wait_for_timeout(2500)
                    await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, D + f'{nm}_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
                    await pg.evaluate("(h)=>{ tShift-=h*3600e3; envApply(true); }", hh); await pg.wait_for_timeout(800)
                    await st(nm)
            elif s == 'bowl':
                for i, t in enumerate((3.2, 3.6, 4.0, 4.4, 4.8, 5.2)):
                    await pg.evaluate("(t)=>RAIN.clock(t)", t); await raf(pg); await snap(pg, D + f'bowl{i}_{w}{tag}.png')
                await pg.evaluate("()=>RAIN.clock(null)")
            elif s == 'edge':
                await pg.evaluate("()=>{ TOON.edge=true; dirty=true; }"); await pg.wait_for_timeout(1500)
                await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, D + f'edge_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
                out['edge'] = await pg.evaluate("()=>TOON.edge"); await pg.evaluate("()=>{ TOON.edge=false; dirty=true; }")
        out['secs'] = round(time.time() - t0); out['errs'] = errs[:5]; out['cons'] = [c for c in cons if '503' not in c and '404' not in c][:8]
        print('errs', errs[:5]); print('cons', out['cons'])
    json.dump(out, open(D + f'd1_{w}{tag}.json', 'w'), ensure_ascii=False, indent=1)

asyncio.run(main())
