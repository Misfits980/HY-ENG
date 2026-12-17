"""(시제품 2) 지금 | 새 비 — 진짜 3D 섬에서 같은 자리 · 같은 크기로 찍기 + 2초 움직이는 그림 프레임(24장) + 숫자
쓰는 법: flock .../3d.lock python3 cap.py 390x844 [곳들=yard,town,plaza] [프레임=1] [태그=]
저장소 파일은 안 고침 · 새 비는 page.add_script_tag(rain753.js) 로만 · 죽은 프록시(mockkit.town)."""
import sys, asyncio, json, os, time
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain/py')
from rk import *  # noqa
from mockkit import town  # noqa

SEASON = os.environ.get('SEASON', 'summer')
NF = 24; FPS = 12
FRAMES_AT = os.environ.get('FRAMES_AT', 'plaza').split(',')

TWO_RAF = "()=>new Promise(r=>{ try{ dirty=true; }catch(e){} requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))); })"
CSS_T = "(t)=>{ const an=document.getAnimations().filter(a=>a.animationName==='rainA'); an.forEach(a=>{ a.pause(); a.currentTime=t*1000; }); return an.length; }"
CSS_PLAY = "()=>{ document.getAnimations().filter(a=>a.animationName==='rainA').forEach(a=>a.play()); }"
MEM = """()=>{ const I=renderer.info; return {geos:I.memory.geometries, tex:I.memory.textures, progs:(I.programs||[]).length}; }"""
ACCESS = """()=>({ winScene: typeof window.scene, lexScene: typeof scene, lexCamera: typeof camera, lexRenderer: typeof renderer, houseCamera: !!(HOUSE.camera && HOUSE.camera===camera),
  heroFn: typeof HOUSE.hero, camC: typeof camC, camD: typeof camD, toonDraw: typeof TOON.draw, dirty: typeof dirty, isleG: !!(ISLE.G && ISLE.G.parent===scene),
  gl2: renderer.capabilities.isWebGL2, three: THREE.REVISION, lv: PLV(), pr: renderer.getPixelRatio(), edge: TOON.edge, shadow: sun.castShadow,
  season: (typeof hySeason==='function') ? hySeason() : null, snow: ISLE.snowOn ? ISLE.snowOn() : null })"""

async def raf(pg):
    await pg.evaluate(TWO_RAF)

async def frames(pg, kind, base):
    """2초 · 24장. kind='now'(CSS 줄무늬 시간을 손으로) | 'new'(RAIN.clock)"""
    os.makedirs(base, exist_ok=True)
    t0 = 3.0
    for i in range(NF):
        t = t0 + i / FPS
        if kind == 'now':
            await pg.evaluate(CSS_T, t)
        else:
            await pg.evaluate("(t)=>RAIN.clock(t)", t)
        await raf(pg)
        await pg.screenshot(path=f'{base}/{i:02d}.png')
    if kind == 'now':
        await pg.evaluate(CSS_PLAY)
    else:
        await pg.evaluate("()=>RAIN.clock(null)")

async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else '390x844'
    wheres = (sys.argv[2] if len(sys.argv) > 2 else 'yard,town,plaza').split(',')
    dofr = (sys.argv[3] if len(sys.argv) > 3 else '1') == '1'
    tag = sys.argv[4] if len(sys.argv) > 4 else ''
    w, h = map(int, size.split('x')); errs = []; cons = []; R = {'size': size, 'season': SEASON, 'places': {}}
    t_start = time.time()
    async with town(w, h, errs=errs, before=DAY, query='isle=1&v5=1&season=' + SEASON) as pg:
        pg.on('console', lambda m: cons.append(m.type + ': ' + m.text[:300]) if m.type in ('error', 'warning') else None)
        await settle(pg, 15); await pg.add_style_tag(content=HIDE); await pg.evaluate(HOOK)
        # 가볍게 단계 고정(소프트웨어 렌더가 느려 저절로 올라가는 것 막기) → 0단계
        R['lvBoot'] = await pg.evaluate("()=>PLV()")
        await pg.evaluate("()=>{ try{ GUARD.frame=function(){}; if(GUARD.lv!==0){ GUARD.lv=0; perfApply(0); } }catch(e){} }")
        await pg.evaluate("()=>HOUSE.setWx(true)"); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{ window.RAIN_PROTO=0; }")
        await pg.add_script_tag(path=RAINJS)
        R['access'] = await pg.evaluate(ACCESS)
        print('access', json.dumps(R['access'], ensure_ascii=False), flush=True)
        for where in wheres:
            await go(pg, where)
            P = {}
            # ── 지금 (CSS 줄무늬) ──
            await pg.evaluate("()=>RAIN.proto(false)"); await pg.wait_for_timeout(700); await raf(pg)
            await pg.evaluate(CSS_T, 3.2); await raf(pg)
            await snap(pg, OUT + f'now_{where}_{w}{tag}.png'); await pg.evaluate(CSS_PLAY)
            P['now'] = {'st': await pg.evaluate("()=>window.__st"), 'mem': await pg.evaluate(MEM), 'info': await pg.evaluate(INFO)}
            if dofr and where in FRAMES_AT:
                await frames(pg, 'now', FR + f'now_{where}_{w}{tag}')
            # ── 새 비 ──
            await pg.evaluate("()=>RAIN.proto(true)"); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>RAIN.stats(true)"); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg)
            await snap(pg, OUT + f'new_{where}_{w}{tag}.png')
            await pg.evaluate("()=>RAIN.clock(null)")
            P['new'] = {'st': await pg.evaluate("()=>window.__st"), 'mem': await pg.evaluate(MEM), 'rain': await pg.evaluate("()=>RAIN.stats(true)")}
            if where == 'yard' and os.environ.get('PERF', '1') == '1':
                P['draws2s_new'] = await frames_per(pg, 2000)
                await pg.evaluate("()=>RAIN.proto(false)"); await pg.wait_for_timeout(600)
                P['draws2s_now'] = await frames_per(pg, 2000)
                await pg.evaluate("()=>RAIN.proto(true)"); await pg.wait_for_timeout(800)
            if dofr and where in FRAMES_AT:
                await frames(pg, 'new', FR + f'new_{where}_{w}{tag}')
            R['places'][where] = P
            print(where, json.dumps(P, ensure_ascii=False), flush=True)
        # ── 숫자: 섬 광장(마지막 곳)에서 프레임 시간 · JS 시간 · 가볍게 2단계 ──
        if os.environ.get('PERF', '1') == '1':
            M = {}
            await pg.evaluate("()=>{ RAIN.proto(false); RAIN.dispose(); }"); await pg.wait_for_timeout(600)
            M['lv0_now_ft'] = await frame_time(pg, 4000); M['lv0_now_st'] = await pg.evaluate("()=>window.__st"); M['lv0_now_mem'] = await pg.evaluate(MEM)
            await pg.evaluate("()=>RAIN.proto(true)"); await pg.wait_for_timeout(800); await pg.evaluate("()=>RAIN.stats(true)")
            M['lv0_new_ft'] = await frame_time(pg, 4000); M['lv0_new_st'] = await pg.evaluate("()=>window.__st"); M['lv0_new_mem'] = await pg.evaluate(MEM)
            M['lv0_new_js'] = await pg.evaluate("()=>RAIN.stats(true)")
            # 가볍게 2단계 흉내 (옛 아이패드 = OLDDEV 와 같은 단계)
            await pg.evaluate("()=>{ GUARD.lv=2; perfApply(2); }"); await pg.wait_for_timeout(1500)
            await pg.evaluate("()=>RAIN.proto(false)"); await pg.wait_for_timeout(600)
            M['lv2_now_ft'] = await frame_time(pg, 4000); M['lv2_now_st'] = await pg.evaluate("()=>window.__st")
            await snap(pg, OUT + f'now_lv2_{w}{tag}.png')
            await pg.evaluate("()=>RAIN.proto(true)"); await pg.wait_for_timeout(1600); await pg.evaluate("()=>RAIN.stats(true)")
            M['lv2_new_ft'] = await frame_time(pg, 4000); M['lv2_new_st'] = await pg.evaluate("()=>window.__st"); M['lv2_new_js'] = await pg.evaluate("()=>RAIN.stats(true)")
            await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, OUT + f'new_lv2_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
            M['lv2_pr'] = await pg.evaluate("()=>renderer.getPixelRatio()")
            # 가만히 있을 때 2초에 몇 번 그리나(새 비 = 계속 그림 · 2단계는 초당 30번까지)
            M['lv2_new_draws2s'] = await frames_per(pg, 2000)
            await pg.evaluate("()=>RAIN.proto(false)"); await pg.wait_for_timeout(500)
            M['lv2_now_draws2s'] = await frames_per(pg, 2000)
            # 움직임 줄이기
            await pg.evaluate("()=>{ GUARD.lv=0; perfApply(0); }")
            await pg.emulate_media(reduced_motion='reduce'); await pg.wait_for_timeout(300)
            await pg.evaluate("()=>RAIN.proto(true)"); await pg.wait_for_timeout(1600)
            await pg.evaluate("()=>RAIN.clock(3.2)"); await raf(pg); await snap(pg, OUT + f'new_rm_{w}{tag}.png'); await pg.evaluate("()=>RAIN.clock(null)")
            M['rm'] = await pg.evaluate("()=>RAIN.stats(true)")
            await pg.emulate_media(reduced_motion='no-preference')
            # 실내로 들어가면 바로 꺼지는지 (마당 → 집)
            R['perf'] = M
            print('perf', json.dumps(M, ensure_ascii=False), flush=True)
        R['cons'] = cons[:10]; R['errs'] = errs[:6]; R['secs'] = round(time.time() - t_start)
        print('errs', errs[:5]); print('cons', [c for c in cons if '503' not in c and '404' not in c][:8])
    json.dump(R, open(OUT + f'cap_{w}{tag}.json', 'w'), ensure_ascii=False, indent=1)

asyncio.run(main())
