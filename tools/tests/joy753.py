"""(v753 P3-2) 🕹 섬 걷기 — 키보드 · 느린 기기에서도 실제 빠르기 (진짜 3D · swiftshader · 가짜 Firebase · 죽은 프록시)
   ① 한글 입력 상태(key 'ㅈ' · code KeyW) 0.7초 누르면 ≥2m · q/e(code KeyQ/KeyE)도 한글 상태에서 카메라 돌림
   ② 누른 채 창 포커스를 잃으면(blur) 멈춤 · pagehide · visibilitychange 도 · 조이스틱을 민 채 blur → 멈춤 · lostpointercapture = 손 뗌
   ③ 💬 글 칸에 "wwww dddd" → 글 그대로(띄어쓰기 있음) · 나는 안 움직이고 점프도 안 함 · 창이 떠 있으면 키를 안 받음(닫은 뒤 키가 눌린 채 남지 않음)
   ④ 6장/초 흉내(requestAnimationFrame 을 0.16초마다만): 1초 걸으면 ≥3m · 물(막힌 칸) 뚫기 0 (6장/초로 물 쪽 걷기 + 0.25초 한 장 × 여러 방향)
      · 손 뗀 뒤 카메라가 나를 따라와 멈추기까지(숫자) · 키 → 처음 움직인 장 ms(숫자)
   ⑤ (S5) 받침 크기: 패드 820×1180 = 152px · 휴대폰 390×844 = 128px · 처음 3번만 흐린 구역 안내
   ⑥ (S5) 왼쪽 아래 구역 아무 데나 누르면 그 자리에 받침(떠다니기) · 💬 단추·오목한 자리·구역 밖은 조이스틱이 안 됨
      · 두 단계 밀기: 살짝(40%) = 걷기 60% · 끝까지 = 달리기 100% + 노란 고리(.run) + 🏃
   ⑦ (S5) 60장/초: 조이스틱을 떼고 카메라가 멈출 때까지 ≤0.5초 (0.3초 동안 2배 빠르게 · 예전 빠르기 숫자도)
   ⑧ (S5) 숲 뒤에 서면 0.6초 안에 카메라가 들리고(+0.12) 보라 실루엣 시간이 줄어듦 · 걸어 나가면 되돌림
      · 화면 8가지(360×640 ~ 1366×1024): 구역·받침(제자리·누른 자리)이 💬·점프·상황 단추와 안 겹침 · 사진 out/joy753_<크기>.png
   쓰는 법: cd tools/tests && python3 joy753.py   (진짜 3D 라 무거움 — 한 번에 하나)"""
import asyncio, sys, os, json, math
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

POS = "()=>{ const P=HOUSE.hero().g.position; return [P.x, P.z, P.y]; }"
KEY = "([t,k,c])=>dispatchEvent(new KeyboardEvent(t,{key:k, code:c, bubbles:true, cancelable:true}))"
# 막힌 칸이 없는 곧은 길(앞으로 7칸 · 양옆 1칸)을 찾아 그 위에 세움 · 카메라 yaw=0 → 앞(W) = -z
SPOT = """()=>{ const h=HOUSE.hero(), p=h.g.position, B=ISLE.blocked, ox=ISLE.OX, oz=ISLE.OZ;
  const free=(x,z)=>{ for(let k=0;k<=7;k++) for(let s=-1;s<=1;s++) if(B(x+s, z-k)) return false; return true; };
  for(let r=0;r<40;r++) for(let dx=-r;dx<=r;dx++) for(let dz=-r;dz<=r;dz++){ if(Math.max(Math.abs(dx),Math.abs(dz))!==r) continue; const x=ox+dx, z=oz+dz;
    if(free(x,z)){ h.path=[]; h.then=null; h.slide=null; h.moving=false; p.set(x+.5, 0, z+.5); h.cx=x; h.cz=z; yaw=0; yawTo=0; ISLE.CAM.dragAt=0; ISLE.J.air=false; return [x,z]; } }
  return null; }"""
# 매 장(ISLE.tick)마다: 장 수 · 막힌 칸에 들어간 장 수 · (rec 이면) 시각과 자리
HOOK = """()=>{ if(window.__T) return true; window.__T={n:0, bad:0, rec:false, log:[]}; const o=ISLE.tick;
  ISLE.tick=function(){ const r=o.apply(this, arguments); const p=HOUSE.hero().g.position; __T.n++;
    if(ISLE.blocked(Math.floor(p.x), Math.floor(p.z))) __T.bad++; if(__T.rec) __T.log.push([performance.now(), p.x, p.z]); return r; }; return true; }"""
# 6장/초 흉내 — requestAnimationFrame 을 0.16초가 지난 뒤에만 부름 (CPU 를 쓰지 않고 장 간격만 늘림)
SLOW = """(ms)=>{ if(!window.__raf0) window.__raf0=window.requestAnimationFrame.bind(window); let lastT=0;
  window.requestAnimationFrame = ms>0 ? (cb=>window.__raf0(function st(t){ if(t-lastT<ms){ window.__raf0(st); return; } lastT=t; cb(t); })) : window.__raf0; return true; }"""

async def main():
    bad = []; errs = []; NUM = {}
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await br.new_context(viewport={"width": 900, "height": 700}, device_scale_factor=1, service_workers="block")
        pg = await ctx.new_page(); pg.set_default_timeout(150000)
        pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
        await pg.route("**/*", fake)
        await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
        await pg.evaluate("""()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
            localStorage.setItem('hyeng_acct', JSON.stringify({uid:'k_joy00753', tok:'x', dk:'d', exp:Date.now()+864e5, n:'토토'})); localStorage.setItem('hyeng_chat_ok','1');   /* (v757) 채팅 = 로그인 아이 */
            localStorage.setItem('hyeng_proto_code', JSON.stringify('TOTO7')); localStorage.setItem('hyeng_nick','토토'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99}));
            localStorage.setItem('hyeng_proto_full', JSON.stringify({h:3, t:Date.now()})); }""")   # 배부름 3 → 빠르기 ×1 (3.4m/초)
        await pg.reload(); await pg.wait_for_timeout(2200)
        await pg.evaluate("()=>ISLE.enter()")
        async def until(js, n=240):
            for _ in range(n):
                try:
                    if await pg.evaluate(js): return True
                except Exception: pass
                await pg.wait_for_timeout(250)
            return False
        ok(await until("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && VLN.on"), "🏝 섬에 들어감")
        await pg.wait_for_timeout(1500)
        await until("()=>{ const h=HOUSE.hero(); return !h.slide && !(h.path && h.path.length); }", 40)
        await pg.evaluate("()=>{ window.__rr0=renderer.render; renderer.render=()=>{}; }")   # 그리기는 끔 (가볍게 · 시간 재기는 그대로 · ⑧ 사진 때 되돌림)
        sp = await pg.evaluate("()=>TFAC.spd()")
        ok(abs(sp - 1) < 1e-6, f"빠르기 ×{sp} (배부름 3)")
        await pg.evaluate(HOOK)
        async def dist(a, b): return math.hypot(b[0] - a[0], b[1] - a[1])
        async def press(k, c, ms):
            await pg.evaluate(KEY, ["keydown", k, c]); await pg.wait_for_timeout(ms); await pg.evaluate(KEY, ["keyup", k, c])
        async def lat_walk(k, c, ms):
            """키 누름 → 처음 움직인 장(ms) · 걸은 거리"""
            await pg.evaluate("()=>{ __T.log=[]; __T.rec=true; }")
            a = await pg.evaluate(POS)
            t0 = await pg.evaluate("([k,c])=>{ const t=performance.now(); dispatchEvent(new KeyboardEvent('keydown',{key:k, code:c, bubbles:true, cancelable:true})); return t; }", [k, c])
            await pg.wait_for_timeout(ms); await pg.evaluate(KEY, ["keyup", k, c]); await pg.wait_for_timeout(350)
            b = await pg.evaluate(POS)
            first = await pg.evaluate("([t0,x,z])=>{ __T.rec=false; const f=__T.log.find(e=>e[0]>=t0 && Math.hypot(e[1]-x,e[2]-z)>1e-4); return f ? +(f[0]-t0).toFixed(1) : null; }", [t0, a[0], a[1]])
            return round(await dist(a, b), 3), first

        # ① 한글 입력 상태 — key 'ㅈ' · code KeyW
        ok(await pg.evaluate(SPOT) is not None, "곧은 빈 길 찾음")
        d1, l1 = await lat_walk("ㅈ", "KeyW", 700)
        NUM["①한글W_0.7초_m"] = d1; NUM["①키→첫움직임_ms(보통)"] = l1
        ok(d1 >= 2.0, f"① 한글 입력 상태 W(ㅈ/KeyW) 0.7초 → {d1}m (≥2m · 첫 움직임 {l1}ms)")
        L = []
        for i in range(5):
            await pg.evaluate(SPOT); L.append((await lat_walk("w", "KeyW", 300))[1])
        NUM["①키w→첫움직임_ms(보통 5번)"] = L
        y0 = await pg.evaluate("()=>yawTo")
        await press("ㅂ", "KeyQ", 30); y1 = await pg.evaluate("()=>yawTo")
        await pg.wait_for_timeout(900); await pg.evaluate("()=>{ yaw=yawTo; }")   # 돌던 것이 다 돌았다고 보고
        await press("ㄷ", "KeyE", 30); y2 = await pg.evaluate("()=>yawTo")
        await pg.evaluate("()=>{ yaw=yawTo=0; }")
        ok(abs((y1 - y0) - math.pi / 4) < 0.05 and abs((y2 - y1) + math.pi / 4) < 0.05, f"① 한글 상태 q/e(ㅂ·ㄷ = KeyQ/KeyE) → 카메라 돌림 {y0:.2f}→{y1:.2f}→{y2:.2f}")

        # ② 누른 채 포커스 잃음 → 멈춤
        async def held_then(ev_js, label, k="d", c="KeyD"):
            await pg.evaluate(SPOT)
            await pg.evaluate(KEY, ["keydown", k, c]); await pg.wait_for_timeout(400)
            a = await pg.evaluate(POS)
            await pg.evaluate(ev_js); await pg.wait_for_timeout(1200)
            b = await pg.evaluate(POS); keys = await pg.evaluate("()=>Object.keys(ISLE.J.key).filter(k=>ISLE.J.key[k])")
            await pg.evaluate(KEY, ["keyup", k, c])
            m = round(await dist(a, b), 3)
            ok(m < 0.25 and not keys, f"② 키 누른 채 {label} → 멈춤 (뒤에 {m}m · 남은 키 {keys})")
            return m
        NUM["②blur뒤_m"] = await held_then("()=>dispatchEvent(new Event('blur'))", "blur")
        await held_then("()=>dispatchEvent(new Event('pagehide'))", "pagehide", "a", "KeyA")
        await held_then("()=>document.dispatchEvent(new Event('visibilitychange'))", "visibilitychange", "ArrowUp", "ArrowUp")
        box = await pg.evaluate("()=>{ const r=document.getElementById('ijoy').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.width]; }")
        cx, cy, w = box
        async def joy_then(ev_js, label):
            await pg.evaluate(SPOT)
            await pg.mouse.move(cx, cy - w * 0.3); await pg.mouse.down(); await pg.wait_for_timeout(400)
            a = await pg.evaluate(POS); on0 = await pg.evaluate("()=>ISLE.J.on")
            await pg.evaluate(ev_js); await pg.wait_for_timeout(900)
            b = await pg.evaluate(POS); st = await pg.evaluate("()=>[ISLE.J.on, ISLE.J.x, ISLE.J.y]")
            await pg.mouse.up(); await pg.wait_for_timeout(200)
            m = round(await dist(a, b), 3)
            ok(on0 and m < 0.25 and st == [False, 0, 0], f"② 조이스틱 민 채 {label} → 멈춤 (뒤에 {m}m · J {st})")
        await joy_then("()=>dispatchEvent(new Event('blur'))", "blur")
        await joy_then("()=>{ const j=document.getElementById('ijoy'); j.dispatchEvent(new PointerEvent('lostpointercapture',{pointerId:ISLE.J.id, bubbles:true})); }", "lostpointercapture")

        # ③ 💬 글 칸에 쓰기 → 글 그대로 · 안 움직임
        await pg.evaluate(SPOT)
        r0 = await pg.evaluate("()=>{ window.HY_CHAT_NIGHT=0; try{ HOUSE.vcOpen(); }catch(e){ return 'noopen '+e; } const t=document.getElementById('hycTx'); if(!t) return 'notxt'; t.value=''; t.focus(); return document.activeElement===t; }")
        ok(r0 is True, f"③ 💬 글 칸 열림·포커스 {r0}")
        a = await pg.evaluate(POS)
        await pg.keyboard.type("wwww dddd", delay=110); await pg.wait_for_timeout(400)
        r = await pg.evaluate("()=>({val:document.getElementById('hycTx').value, air:ISLE.J.air, keys:Object.keys(ISLE.J.key).filter(k=>ISLE.J.key[k])})")
        b = await pg.evaluate(POS); m = round(await dist(a, b), 3)
        NUM["③글칸_걸음_m"] = m; NUM["③글칸_글"] = r["val"]
        ok(r["val"] == "wwww dddd", f"③ 글 그대로(띄어쓰기 있음) {r['val']!r}")
        ok(m < 0.05 and not r["air"] and b[2] == 0, f"③ 쓰는 동안 나는 안 움직임 {m}m · 점프 {r['air']} · 높이 {b[2]}")
        await pg.evaluate("()=>{ const t=document.getElementById('hycTx'); t.value=''; t.blur(); HYCHAT.close(); }")
        # 창이 떠 있으면 키를 안 받음 → 닫은 뒤에도 키가 남지 않음
        a = await pg.evaluate(POS)
        await pg.evaluate("()=>document.getElementById('bagP').classList.add('on')")
        await pg.evaluate(KEY, ["keydown", "w", "KeyW"]); await pg.wait_for_timeout(500)
        k1 = await pg.evaluate("()=>Object.keys(ISLE.J.key).filter(k=>ISLE.J.key[k])")
        await pg.evaluate("()=>document.getElementById('bagP').classList.remove('on')"); await pg.wait_for_timeout(500)
        b = await pg.evaluate(POS); await pg.evaluate(KEY, ["keyup", "w", "KeyW"]); m = round(await dist(a, b), 3)
        ok(m < 0.05 and not k1, f"③ 창(가방)이 떠 있을 때 누른 W → 안 받음 · 닫은 뒤에도 안 걸음 ({m}m · 키 {k1})")

        # ④ 6장/초 흉내
        await pg.evaluate(SLOW, 160); await pg.wait_for_timeout(800)
        n0 = await pg.evaluate("()=>__T.n"); await pg.wait_for_timeout(1000); n1 = await pg.evaluate("()=>__T.n")
        NUM["④장/초"] = n1 - n0
        await pg.evaluate(SPOT)
        d4, l4 = await lat_walk("w", "KeyW", 1000)
        NUM["④6장_1초_m"] = d4; NUM["④키→첫움직임_ms(6장)"] = l4
        ok(d4 >= 3.0, f"④ 6장/초({n1-n0}장/초 잼)에서 1초 → {d4}m (≥3m · 첫 움직임 {l4}ms)")
        L = []
        for i in range(5):
            await pg.evaluate(SPOT); await pg.wait_for_timeout(37 * i); L.append((await lat_walk("w", "KeyW", 300))[1])
        NUM["④키w→첫움직임_ms(6장 5번)"] = L
        # 손 뗀 뒤 카메라가 따라와 멈추기까지 (6장/초)
        await pg.evaluate(SPOT); await pg.wait_for_timeout(600)
        await pg.evaluate(KEY, ["keydown", "w", "KeyW"]); await pg.wait_for_timeout(1000)
        cam = await pg.evaluate("""()=>new Promise(res=>{ dispatchEvent(new KeyboardEvent('keyup',{key:'w', code:'KeyW', bubbles:true})); const t0=performance.now(), P=HOUSE.hero().g.position;
            (function chk(){ if(Math.hypot(camC.x-P.x, camC.z-P.z)<0.03) return res(+(performance.now()-t0).toFixed(0)); if(performance.now()-t0>5000) return res(null); setTimeout(chk, 20); })(); })""")
        NUM["④손뗀뒤_카메라_ms(6장)"] = cam
        ok(cam is not None and cam < 1300, f"④ 손 뗀 뒤 카메라가 {cam}ms 에 따라옴 (6장/초 · <1.3초)")
        # 물(막힌 칸) 쪽으로 6장/초 걷기 → 뚫기 0
        await pg.evaluate("""()=>{ const h=HOUSE.hero(), p=h.g.position, lk=ISLE.lake(); let sx=Math.floor(lk.x); while(sx>0 && ISLE.blocked(sx, Math.floor(lk.z))) sx--;
            h.path=[]; h.slide=null; p.set(sx+.5, 0, Math.floor(lk.z)+.5); yaw=yawTo=-Math.PI/2; ISLE.CAM.dragAt=performance.now()+1e5; __T.bad=0; }""")
        await press("w", "KeyW", 1500)
        await pg.evaluate(KEY, ["keydown", "w", "KeyW"]); await press("d", "KeyD", 900); await pg.evaluate(KEY, ["keyup", "w", "KeyW"])
        await pg.evaluate(KEY, ["keydown", "w", "KeyW"]); await press("a", "KeyA", 900); await pg.evaluate(KEY, ["keyup", "w", "KeyW"])
        await pg.wait_for_timeout(300)
        wb = await pg.evaluate("()=>__T.bad")
        r = await pg.evaluate("""()=>{ const h=HOUSE.hero(), p=h.g.position, lk=ISLE.lake(); let sx=Math.floor(lk.x); while(sx>0 && ISLE.blocked(sx, Math.floor(lk.z))) sx--; let wet=0, n=0;
            for(const [jx,jy] of [[1,0],[1,-1],[1,1],[0,-1],[0,1],[-1,0],[.7,-.7],[.7,.7]]){ p.set(sx+.5, 0, Math.floor(lk.z)+.5); yaw=yawTo=-Math.PI/2; ISLE.J.x=jx; ISLE.J.y=jy;
              for(let i=0;i<24;i++){ ISLE.tick(0.05, 0.25); n++; if(ISLE.blocked(Math.floor(p.x), Math.floor(p.z))) wet++; } }
            ISLE.J.x=0; ISLE.J.y=0; ISLE.tick(0.05); ISLE.CAM.dragAt=0; return [wet, n, !ISLE.blocked(Math.floor(p.x), Math.floor(p.z))]; }""")
        NUM["④물뚫기(6장 걷기)"] = wb; NUM["④물뚫기(0.25초 장)"] = r[0]
        ok(wb == 0, f"④ 6장/초로 물 쪽 걷기 → 막힌 칸에 들어간 장 {wb}")
        ok(r[0] == 0 and r[2], f"④ 0.25초 한 장 × 8방향 {r[1]}장 → 막힌 칸 {r[0]}")
        await pg.evaluate(SLOW, 0)

        # ⑦ 60장/초 — 조이스틱으로 달리다 손 떼면 카메라가 멈출 때까지
        Z = "()=>{ const z=ISLE.JZ.zone(); return [z.l,z.t,z.r,z.b,z.nR,z.nB,z.S,z.pad]; }"
        z = await pg.evaluate(Z)
        zx, zy = (max(z[0], z[4]) + z[2]) / 2, (z[1] + z[3]) / 2   # 구역 오른쪽 몸통 가운데
        # 손 떼기(pointerup)를 페이지 안에서 바로 보내고 그때부터 잼 · clear = 빨리 따라오기를 막음(예전 빠르기)
        CAMSTOP = """(clear)=>new Promise(res=>{ const C=ISLE.CAM; if(clear) Object.defineProperty(C, 'fast', {get:()=>0, set:()=>{}, configurable:true});
            document.getElementById('ijoy').dispatchEvent(new PointerEvent('pointerup', {pointerId:ISLE.J.id, bubbles:true}));
            const t0=performance.now(), P=HOUSE.hero().g.position; let ok=0;
            const done=v=>{ if(clear){ delete C.fast; C.fast=0; } res(v); };
            (function chk(){ if(Math.hypot(camC.x-P.x, camC.z-P.z)<0.03){ if(++ok>=3) return done(+(performance.now()-t0).toFixed(0)); } else ok=0; if(performance.now()-t0>5000) return done(null); requestAnimationFrame(chk); })(); })"""
        async def run_release(clear):
            await pg.evaluate(SPOT); await pg.wait_for_timeout(500)
            await pg.mouse.move(zx, zy); await pg.mouse.down(); await pg.mouse.move(zx, zy - 80, steps=3)
            await pg.wait_for_timeout(1100)
            st = await pg.evaluate("()=>[ISLE.J.on, ISLE.J.run, HOUSE.hero().joy]")
            c = await pg.evaluate(CAMSTOP, clear)
            await pg.mouse.up(); await pg.wait_for_timeout(200)
            return st, c
        fps = await pg.evaluate("()=>new Promise(r=>{ let n=0; const t0=performance.now(); (function f(){ n++; if(performance.now()-t0<1000) requestAnimationFrame(f); else r(n); })(); })")
        st, c_old = await run_release(True)
        st2, c_new = await run_release(False)
        NUM["⑦장/초"] = fps; NUM["⑦손뗀뒤_카메라_ms(예전 빠르기)"] = c_old; NUM["⑦손뗀뒤_카메라_ms"] = c_new
        ok(st2 == [True, True, True], f"⑦ 구역에서 끝까지 밀어 달림 {st2}")
        ok(c_new is not None and c_new <= 500, f"⑦ {fps}장/초 · 손 떼고 카메라가 {c_new}ms 에 멈춤 (≤500ms · 예전 빠르기면 {c_old}ms)")

        # ⑧ 숲 뒤 — 카메라 들어 올리기 · 실루엣 시간
        #   먼저 제자리에서 훑기: 나무 뒤 자리 중 기울기 0.6 에서 가려지는 곳 → 들어 올리면(+0.12) 풀리는 비율 (숫자)
        #   그다음 「풀리는 자리」 하나에서 진짜 시간으로: 가려지고 0.6초 안에 들기 시작 · 실루엣 시간 줄어듦 · 안 가려지는 곳으로 가면 되돌림
        scan = await pg.evaluate("""()=>{ const h=HOUSE.hero(), p=h.g.position, B=ISLE.blocked, T=ISLE.trees(), ox=ISLE.OX, oz=ISLE.OZ, C=ISLE.CAM; C.liftOff=true; C.lift=0; C.liftAt=null;
            yaw=yawTo=Math.PI/4; C.pitch=.6; C.zoom=1; C.dragAt=performance.now()+1e6; const sx=Math.sin(yaw), sz=Math.cos(yaw);
            const occ=(x,z,l)=>{ C.lift=l; h.path=[]; h.slide=null; p.set(x,0,z); h.cx=Math.floor(x); h.cz=Math.floor(z); camSnap=true; updCam(0); updOcclude(0.2); return HGHOST.on(); };
            const Ls=T.map(t=>[t[0]+ox, t[1]+oz]).sort((a,b)=>Math.hypot(a[0]-ox,a[1]-oz)-Math.hypot(b[0]-ox,b[1]-oz));
            let n=0, hid=0, clr=0, good=null, open=null;
            for(const [tx,tz] of Ls){ if(n>700) break; for(const d of [1.3,1.9,2.5]){ const x=Math.floor(tx-sx*d)+.5, z=Math.floor(tz-sz*d)+.5; if(B(Math.floor(x),Math.floor(z))) continue; n++;
                if(!occ(x,z,0)) continue; hid++; if(!occ(x,z,.12)){ clr++; if(!good) good=[x,z]; } } }
            if(good) for(let r=4;r<30 && !open;r++) for(let dx=-r;dx<=r && !open;dx++) for(let dz=-r;dz<=r && !open;dz++){ if(Math.max(Math.abs(dx),Math.abs(dz))!==r) continue; const x=Math.floor(good[0])+dx+.5, z=Math.floor(good[1])+dz+.5; if(B(Math.floor(x),Math.floor(z))) continue; if(!occ(x,z,0) && !occ(x,z,.12)) open=[x,z]; }
            C.lift=0; return {n, hid, clr, good, open, trees:T.length}; }""")
        NUM["⑧나무뒤_가려짐→+0.12로_풀림"] = f"{scan['clr']}/{scan['hid']}"
        ok(scan["good"] is not None and scan["open"] is not None, f"⑧ 나무 뒤 {scan['n']}자리 중 가려짐 {scan['hid']} · +0.12 로 풀림 {scan['clr']} · 고른 자리 {scan['good']} · 안 가려지는 곳 {scan['open']}")
        SAMPLE = """(ms)=>new Promise(res=>{ const t0=performance.now(), S=[]; let firstLift=null, ghOn=null;
            (function f(){ const t=performance.now()-t0, g=HGHOST.on(); if(g && ghOn===null) ghOn=t; if(ISLE.CAM.lift>0.004 && firstLift===null) firstLift=t; S.push([t, g?1:0, camPitch]);
              if(t<ms) setTimeout(f, 30); else { let on=0, tot=0; for(let i=1;i<S.length;i++){ const dt=S[i][0]-S[i-1][0]; tot+=dt; if(S[i-1][1]) on+=dt; }
                res({frac:+(on/tot).toFixed(2), ghOn:ghOn===null?null:+ghOn.toFixed(0), lift:firstLift===null?null:+firstLift.toFixed(0), p0:+S[0][2].toFixed(3), p1:+camPitch.toFixed(3), L:+ISLE.CAM.lift.toFixed(3)}); } })(); })"""
        PUT = "([x,z])=>{ const h=HOUSE.hero(), p=h.g.position; h.path=[]; h.slide=null; p.set(x,0,z); h.cx=Math.floor(x); h.cz=Math.floor(z); camSnap=true; }"
        if scan["good"] and scan["open"]:
            G, O = scan["good"], scan["open"]
            await pg.evaluate(PUT, G); r_old = await pg.evaluate(SAMPLE, 2500)   # 들어 올리기 끔 (예전)
            await pg.evaluate(PUT, O); await pg.evaluate("()=>{ ISLE.CAM.liftOff=false; }"); await pg.wait_for_timeout(700)
            await pg.evaluate("()=>{ ISLE.CAM.lift=0; ISLE.CAM.liftAt=null; ISLE.CAM.ghT=0; }")
            await pg.evaluate(PUT, G); r_new = await pg.evaluate(SAMPLE, 2500)
            NUM["⑧실루엣_시간(예전)"] = r_old["frac"]; NUM["⑧실루엣_시간"] = r_new["frac"]; NUM["⑧가림→들기_ms"] = (r_new["lift"] - r_new["ghOn"]) if r_new["lift"] is not None and r_new["ghOn"] is not None else None
            NUM["⑧기울기"] = [r_new["p0"], r_new["p1"]]
            ok(r_new["lift"] is not None and r_new["ghOn"] is not None and r_new["lift"] - r_new["ghOn"] <= 600 and r_new["L"] > 0.1 and r_new["p1"] - r_new["p0"] > 0.08,
               f"⑧ 가려지고 {NUM['⑧가림→들기_ms']}ms 에 카메라가 들리기 시작 (≤600ms) · 기울기 {r_new['p0']}→{r_new['p1']} · lift {r_new['L']}")
            ok(r_new["frac"] < r_old["frac"] - 0.3, f"⑧ 실루엣 시간 {r_old['frac']} → {r_new['frac']} (줄어듦)")
            r_old2 = await pg.evaluate("()=>[ISLE.CAM.liftAt!==null, +ISLE.CAM.lift.toFixed(3)]")
            # 안 가려지는 곳으로 가면(1.5m 넘게) 되돌림
            await pg.evaluate(PUT, O); await pg.wait_for_timeout(1400)
            back = await pg.evaluate("()=>[ISLE.CAM.liftAt, +ISLE.CAM.lift.toFixed(3), HGHOST.on()]")
            ok(r_old2[0] and back[0] is None and back[1] < 0.02 and not back[2], f"⑧ 안 가려지는 곳으로 가면 되돌림 {r_old2} → {back}")
        await pg.evaluate("()=>{ ISLE.CAM.dragAt=0; ISLE.CAM.liftOff=false; }")

        # ⑤ 받침 크기 · 처음 3번 안내
        await pg.evaluate("()=>{ window.__rr0 && (renderer.render=window.__rr0); }")   # 사진을 위해 그리기 되돌림
        await pg.evaluate("()=>TFAC.warp(ISLE.OX, ISLE.OZ+3)")
        sizes = {}
        for (w, h) in [(820, 1180), (390, 844)]:
            await pg.set_viewport_size({"width": w, "height": h}); await pg.wait_for_timeout(700)
            sizes[f"{w}x{h}"] = await pg.evaluate("()=>Math.round(document.getElementById('ijoy').getBoundingClientRect().width)")
        NUM["⑤받침_px"] = sizes
        ok(sizes == {"820x1180": 152, "390x844": 128}, f"⑤ 받침 크기 패드 152 · 휴대폰 128 {sizes}")
        hint = []
        await pg.evaluate("()=>{ localStorage.removeItem('hyeng_isle_jz'); }")
        for i in range(4):
            await pg.evaluate("()=>{ ISLE.JZ.hint(false); ISLE.show(true); }"); await pg.wait_for_timeout(1000)
            hint.append(await pg.evaluate("()=>document.getElementById('iUI').classList.contains('jzH') && getComputedStyle(document.getElementById('ijz')).display!=='none' && /아무 데나/.test(document.getElementById('ijzT').textContent)"))
        await pg.evaluate("()=>ISLE.JZ.hint(false)")
        ok(hint == [True, True, True, False], f"⑤ 처음 3번만 흐린 구역 + 「👆 여기 아무 데나 눌러 걸어요」 {hint}")

        # ⑥ 떠다니는 받침 · 💬 · 두 단계 밀기 (패드 820×1180)
        await pg.set_viewport_size({"width": 820, "height": 1180}); await pg.wait_for_timeout(700)
        z = await pg.evaluate(Z)
        JST = "()=>{ const r=document.getElementById('ijoy').getBoundingClientRect(); return [ISLE.J.on, Math.round(r.left+r.width/2), Math.round(r.top+r.height/2), ISLE.J.run, document.getElementById('ijoy').classList.contains('run')]; }"
        await pg.evaluate(SPOT)
        px, py = z[2] - 90, z[1] + 120     # 구역 오른쪽 위쪽 (받침 반지름 76 안쪽)
        h0 = await pg.evaluate(JST)
        await pg.mouse.move(px, py); await pg.mouse.down(); await pg.wait_for_timeout(250)
        a = await pg.evaluate(JST)
        await pg.mouse.up(); await pg.wait_for_timeout(900)
        for _ in range(16):   # (v757) 소프트웨어 그리기는 한 장이 0.7초까지 걸려 0.15초 움직임이 늦게 끝남 → 다 돌아올 때까지 (최대 4초)
            b = await pg.evaluate(JST)
            if abs(b[1] - h0[1]) <= 2 and abs(b[2] - h0[2]) <= 2: break
            await pg.wait_for_timeout(250)
        b = await pg.evaluate(JST); tf = await pg.evaluate("()=>document.getElementById('ijoy').style.transform")
        ok(a[0] and abs(a[1] - px) <= 2 and abs(a[2] - py) <= 2 and not b[0] and tf == "" and abs(b[1] - h0[1]) <= 2 and abs(b[2] - h0[2]) <= 2,
           f"⑥ 구역 안 ({px:.0f},{py:.0f}) 누름 → 그 자리에 받침 {a} · 떼면 제자리 {h0[1:3]} → {b[1:3]}")
        # 구역 가장자리(왼쪽 아래 끝)를 누르면 받침은 구역 안으로 · 저절로 걷지 않음
        await pg.evaluate(SPOT); p0 = await pg.evaluate(POS)
        await pg.mouse.move(z[2] - 4, z[3] - 4); await pg.mouse.down(); await pg.wait_for_timeout(500)
        a = await pg.evaluate(JST); jj = await pg.evaluate("()=>[ISLE.J.x, ISLE.J.y]"); p1 = await pg.evaluate(POS)
        await pg.mouse.up(); await pg.wait_for_timeout(200)
        inside = z[0] + 74 <= a[1] <= z[2] - 74 and z[1] + 74 <= a[2] <= z[3] - 74
        ok(a[0] and inside and jj == [0, 0] and await dist(p0, p1) < 0.05, f"⑥ 구역 끝을 누르면 받침은 구역 안 {a} · 조이스틱 {jj} · 안 걸음")
        # 💬 단추 · 오목한 자리 · 구역 밖
        ch = await pg.evaluate("()=>{ const r=document.getElementById('ihChat').getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2, r.right, r.top]; }")
        await pg.mouse.move(ch[0], ch[1]); await pg.mouse.down(); await pg.wait_for_timeout(250)
        c1 = await pg.evaluate("()=>[ISLE.J.on, HYCHAT.isOpen()]")
        await pg.mouse.up(); await pg.wait_for_timeout(300)
        c1b = await pg.evaluate("()=>[ISLE.J.on, HYCHAT.isOpen()]")
        await pg.evaluate("()=>{ HYCHAT.close(); const t=document.getElementById('hycTx'); if(t) t.blur(); }"); await pg.wait_for_timeout(200)
        await pg.mouse.move(ch[0], ch[3] - 30); await pg.mouse.down(); await pg.wait_for_timeout(200)   # 💬 위 오목한 자리
        c2 = await pg.evaluate("()=>ISLE.J.on"); await pg.mouse.up(); await pg.wait_for_timeout(200)
        await pg.mouse.move(z[2] + 60, z[3] - 60); await pg.mouse.down(); await pg.wait_for_timeout(200)   # 구역 밖(오른쪽)
        c3 = await pg.evaluate("()=>ISLE.J.on"); await pg.mouse.up(); await pg.wait_for_timeout(200)
        ok(not c1[0] and c1b[1] and not c2 and not c3, f"⑥ 💬 단추 → 조이스틱 안 됨·말하기 열림 {c1}/{c1b} · 💬 위 오목한 자리 {c2} · 구역 밖 {c3}")
        await pg.evaluate("()=>{ HYCHAT.close(); const t=document.getElementById('hycTx'); if(t) t.blur(); }")
        # (v753 검토) 구역 안에 떠 있는 이름표(화면 #cv 가 아닌 것)를 누르면 조이스틱이 안 됨 — 이름표 흉내(.tl)를 구역 안 (px,py) 에 놓고 진짜로 누름
        await pg.evaluate("([x,y])=>{ const d=document.createElement('div'); d.id='__tlz'; d.className='tl'; d.textContent='🏠'; d.style.cssText='position:fixed;left:'+(x-40)+'px;top:'+(y-22)+'px;width:80px;height:44px;z-index:5;background:#fff;border-radius:12px;transform:none';   /* .tl 은 원래 위로 옮겨 그림(transform) → 여기선 끔 (누를 자리를 덮게) */ document.body.appendChild(d); }", [px, py])
        await pg.mouse.move(px, py); await pg.mouse.down(); await pg.wait_for_timeout(200)
        c4 = await pg.evaluate("([x,y])=>[ISLE.J.on, (document.elementFromPoint(x,y)||{}).id, getComputedStyle(document.getElementById('ijoy')).transform]", [px, py])
        await pg.mouse.up(); await pg.wait_for_timeout(250); await pg.evaluate("()=>document.getElementById('__tlz').remove()")
        ok(c4[1] == "__tlz" and not c4[0] and c4[2] in ("none", "matrix(1, 0, 0, 1, 0, 0)"), f"⑥ 구역 안 이름표를 누르면 조이스틱 안 됨 · 받침도 안 옮김 {c4}")
        # (v753 검토) 받침으로 옮긴 잡기(setPointerCapture)가 안 먹는 브라우저 흉내 — 누른 뒤 밀기·떼기가 눌린 곳(#cv)으로 감 → 그래도 밀리고 떼어짐
        await pg.evaluate(SPOT); await pg.mouse.move(px, py); await pg.mouse.down(); await pg.wait_for_timeout(150)
        c5 = await pg.evaluate("""([x,y])=>{ const cv=document.getElementById('cv'), id=ISLE.J.id, on0=ISLE.J.on;
            cv.dispatchEvent(new PointerEvent('pointermove', {pointerId:id, clientX:x, clientY:y-70, bubbles:true, cancelable:true})); const y1=+ISLE.J.y.toFixed(2);
            cv.dispatchEvent(new PointerEvent('pointerup', {pointerId:id, clientX:x, clientY:y-70, bubbles:true, cancelable:true})); return [on0, y1, ISLE.J.on, ISLE.J.id]; }""", [px, py])
        await pg.mouse.up(); await pg.wait_for_timeout(250)
        ok(c5[0] and c5[1] <= -0.9 and c5[2] is False and c5[3] is None, f"⑥ 밀기·떼기가 #cv 로 가도(잡기 안 먹음) 조이스틱이 밀리고 떼어짐 [누름, J.y, 뗀 뒤 J.on, J.id] {c5}")
        # 두 단계 밀기 — 40% = 걷기 60% · 100% = 달리기 100%
        PT = "()=>{ const P=HOUSE.hero().g.position; return [P.x, P.z, performance.now()]; }"
        async def push(frac, ms=900):
            await pg.evaluate(SPOT); await pg.wait_for_timeout(300)
            R = 152 * 0.36
            await pg.mouse.move(px, py); await pg.mouse.down(); await pg.mouse.move(px, py - R * frac, steps=2); await pg.wait_for_timeout(200)
            a = await pg.evaluate(PT); await pg.wait_for_timeout(ms); b = await pg.evaluate(PT); s_ = await pg.evaluate(JST)   # 걷는 중 두 때의 자리 · 페이지 시각으로 나눔
            await pg.mouse.up(); await pg.wait_for_timeout(250)
            return round(math.hypot(b[0] - a[0], b[1] - a[1]) / ((b[2] - a[2]) / 1000), 2), s_[3], s_[4]
        await pg.evaluate("()=>GUARD.setLevel(3)"); await pg.wait_for_timeout(1200)   # (v757) 빠르기만 재는 곳 — 그래픽 카드 없는 기계는 한 장이 0.6초라 0.9초 사이에 1~2장뿐 → 가볍게 3단계로
        w40 = await push(0.4, 1500); w100 = await push(1.2, 1500); await pg.evaluate("()=>GUARD.setLevel(0)"); await pg.wait_for_timeout(600)
        NUM["⑥걷기40%_m/초"] = w40[0]; NUM["⑥달리기_m/초"] = w100[0]
        ok(1.7 <= w40[0] <= 2.3 and not w40[1] and not w40[2], f"⑥ 살짝(40%) 밀면 걷기 {w40[0]}m/초 (3.4×0.6=2.04 · 고리 없음 {w40[1:]})")
        ok(3.0 <= w100[0] <= 3.7 and w100[1] and w100[2], f"⑥ 끝까지 밀면 달리기 {w100[0]}m/초 · 노란 고리 {w100[1:]}")
        await pg.mouse.move(px, py); await pg.mouse.down(); await pg.mouse.move(px + 60, py - 60, steps=2); await pg.wait_for_timeout(300)
        rv = await pg.evaluate("()=>{ const u=document.getElementById('irun'), j=document.getElementById('ijoy'); return [getComputedStyle(u).display, getComputedStyle(j).borderTopColor]; }")
        await pg.screenshot(path=OUT + "joy753_run.png")
        await pg.mouse.up(); await pg.wait_for_timeout(250)
        ok(rv[0] == "block" and "255, 210, 63" in rv[1], f"⑥ 달릴 때 🏃 표시 · 바깥 고리 노랑 {rv}")

        # ⑧ 화면 8가지 — 구역 · 받침(제자리 · 누른 자리) vs 💬 · 점프 · 상황 단추
        OVS = """()=>{ const R=id=>{ const e=document.getElementById(id); if(!e) return null; const r=e.getBoundingClientRect(); return r.width ? r : null; };
            const z=ISLE.JZ.zone(), cb=document.getElementById('ihChat'), c=R('ihChat'), sp=cb.querySelector('span').getBoundingClientRect();
            const btn={chat:[c.left, c.top, Math.max(c.right,sp.right), Math.max(c.bottom,sp.bottom)]}; ['ijump','ihAct','ihTool'].forEach(id=>{ const r=R(id); if(r) btn[id]=[r.left,r.top,r.right,r.bottom]; });
            const ov=(a,b)=>Math.min(a[2],b[2])-Math.max(a[0],b[0])>0.5 && Math.min(a[3],b[3])-Math.max(a[1],b[1])>0.5;
            const inZ=a=>ov(a,[z.l,z.t,z.r,z.b]) && !(a[2]<=z.nR+0.5 && a[3]<=z.nB+0.5) && !(a[0]>=z.l && a[2]<=z.nR && a[1]>=z.t && a[3]<=z.nB);
            const zoneRects=[[Math.max(z.l,z.nR), z.t, z.r, z.b]].concat(z.nB ? [[z.l, z.nB, z.r, z.b]] : []);
            const bad=[]; Object.keys(btn).forEach(k=>{ if(zoneRects.some(q=>ov(q, btn[k]))) bad.push('구역×'+k); });
            const j=R('ijoy'), jr=[j.left,j.top,j.right,j.bottom]; Object.keys(btn).forEach(k=>{ if(ov(jr, btn[k])) bad.push('받침×'+k); });
            if(jr[0]<-1 || jr[1]<-1 || jr[2]>innerWidth+1 || jr[3]>innerHeight+1) bad.push('받침 화면 밖');
            return {z:[z.l,z.t,z.r,z.b,z.nR,z.nB].map(v=>Math.round(v)), S:z.S, joy:jr.map(Math.round), bad}; }"""
        SZ = [(360, 640), (390, 844), (412, 915), (844, 390), (768, 1024), (820, 1180), (1024, 1366), (1366, 1024)]
        for (w, h) in SZ:
            await pg.set_viewport_size({"width": w, "height": h}); await pg.wait_for_timeout(900)
            await pg.evaluate("()=>{ const a=document.getElementById('ihAct'); a.querySelector('i').textContent='🚪'; a.querySelector('span').textContent='들어가기'; a.classList.add('on'); a.style.animation='none'; }")
            await pg.wait_for_timeout(200)
            r0 = await pg.evaluate(OVS)
            zz = r0["z"]; bad_p = []
            # 구역 네 끝·가운데를 눌러 봄 → 받침이 단추와 안 겹침 · 화면 안
            QS = [(zz[2] - 3, zz[1] + 3), (zz[2] - 3, zz[3] - 3), (max(zz[0], zz[4]) + 3, zz[1] + 3), ((max(zz[0], zz[4]) + zz[2]) / 2, (zz[1] + zz[3]) / 2), (zz[0] + 3, zz[3] - 3)]
            for qi, (qx, qy) in enumerate(QS):
                await pg.mouse.move(qx, qy); await pg.mouse.down(); await pg.wait_for_timeout(120)
                rr = await pg.evaluate(OVS); on = await pg.evaluate("()=>ISLE.J.on")
                if not on and not await pg.evaluate("([x,y])=>{ const e=document.elementFromPoint(x,y); return !!(e && e.closest && e.closest('.tl,#info')); }", [qx, qy]): bad_p.append(f"({qx:.0f},{qy:.0f}) 안 됨")
                bad_p += [f"({qx:.0f},{qy:.0f}) {x}" for x in rr["bad"]]
                if qi < len(QS) - 1: await pg.mouse.up(); await pg.wait_for_timeout(150)
            await pg.mouse.move(zz[0] + 3 + 60, zz[3] - 3 - 60, steps=2); await pg.wait_for_timeout(150)   # 마지막(왼쪽 아래 끝)은 누른 채 오른쪽 위로 밀어 달리기 모습으로 사진
            await pg.evaluate("()=>{ ISLE.JZ.draw(); document.getElementById('iUI').classList.add('jzH'); }"); await pg.wait_for_timeout(500)
            await pg.screenshot(path=OUT + f"joy753_{w}x{h}.png")
            await pg.mouse.up(); await pg.evaluate("()=>{ ISLE.JZ.hint(false); const a=document.getElementById('ihAct'); a.classList.remove('on'); a.style.animation=''; }"); await pg.wait_for_timeout(200)
            NUM[f"⑧{w}x{h}"] = {"구역": zz, "받침": r0["S"]}
            ok(not r0["bad"] and not bad_p, f"⑧ {w}×{h} 구역 {zz} · 받침 {r0['S']} — 겹침 없음 {r0['bad'] + bad_p}")

        e = real_errs(errs)
        ok(not e, f"페이지 오류 없음 {e[:3]}")
        await br.close()
    print("NUM", json.dumps(NUM, ensure_ascii=False))
    print("ALL OK" if not bad else f"BAD {len(bad)}")
    return 0 if not bad else 1

if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
