"""(v753 P3-2) 🕹 섬 걷기 — 키보드 · 느린 기기에서도 실제 빠르기 (진짜 3D · swiftshader · 가짜 Firebase · 죽은 프록시)
   ① 한글 입력 상태(key 'ㅈ' · code KeyW) 0.7초 누르면 ≥2m · q/e(code KeyQ/KeyE)도 한글 상태에서 카메라 돌림
   ② 누른 채 창 포커스를 잃으면(blur) 멈춤 · pagehide · visibilitychange 도 · 조이스틱을 민 채 blur → 멈춤 · lostpointercapture = 손 뗌
   ③ 💬 글 칸에 "wwww dddd" → 글 그대로(띄어쓰기 있음) · 나는 안 움직이고 점프도 안 함 · 창이 떠 있으면 키를 안 받음(닫은 뒤 키가 눌린 채 남지 않음)
   ④ 6장/초 흉내(requestAnimationFrame 을 0.16초마다만): 1초 걸으면 ≥3m · 물(막힌 칸) 뚫기 0 (6장/초로 물 쪽 걷기 + 0.25초 한 장 × 여러 방향)
      · 손 뗀 뒤 카메라가 나를 따라와 멈추기까지(숫자) · 키 → 처음 움직인 장 ms(숫자)
   ⑤~⑧ 자리: 다음 단계(S5 — 떠다니는 조이스틱 · 두 단계 밀기 · 문 자석 …)에서 더함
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
        await pg.evaluate("()=>{ renderer.render=()=>{}; }")   # 그리기는 끔 (가볍게 · 시간 재기는 그대로)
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
        r0 = await pg.evaluate("()=>{ try{ HOUSE.vcOpen(); }catch(e){ return 'noopen '+e; } const t=document.getElementById('vcTxt'); if(!t) return 'notxt'; t.value=''; t.focus(); return document.activeElement===t; }")
        ok(r0 is True, f"③ 💬 글 칸 열림·포커스 {r0}")
        a = await pg.evaluate(POS)
        await pg.keyboard.type("wwww dddd", delay=110); await pg.wait_for_timeout(400)
        r = await pg.evaluate("()=>({val:document.getElementById('vcTxt').value, air:ISLE.J.air, keys:Object.keys(ISLE.J.key).filter(k=>ISLE.J.key[k])})")
        b = await pg.evaluate(POS); m = round(await dist(a, b), 3)
        NUM["③글칸_걸음_m"] = m; NUM["③글칸_글"] = r["val"]
        ok(r["val"] == "wwww dddd", f"③ 글 그대로(띄어쓰기 있음) {r['val']!r}")
        ok(m < 0.05 and not r["air"] and b[2] == 0, f"③ 쓰는 동안 나는 안 움직임 {m}m · 점프 {r['air']} · 높이 {b[2]}")
        await pg.evaluate("()=>{ const t=document.getElementById('vcTxt'); t.value=''; t.blur(); document.getElementById('vcPane').classList.remove('on'); }")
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
        # ⑤~⑧ — 다음 단계(S5)에서 더함

        e = real_errs(errs)
        ok(not e, f"페이지 오류 없음 {e[:3]}")
        await br.close()
    print("NUM", json.dumps(NUM, ensure_ascii=False))
    print("ALL OK" if not bad else f"BAD {len(bad)}")
    return 0 if not bad else 1

if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
