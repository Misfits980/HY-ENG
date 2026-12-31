"""v786 — 마을 · 낚시 영상을 한 장면씩 보고 고친 것
  ① 같은 이름을 쓰는 다른 모양 없음 (낚시터 팻말에 3m 기둥이 꽂혀 글자를 가리던 것) · 팻말 말뚝은 판 뒤
  ② 종 앞 = 「종 치기」 (이정표가 아니라) · 이정표 앞 = 이정표 · 떡국 앞 = 떡국
  ③ 새해 문 밑을 지나면 그 문만 흐려짐 (이름판 · 등불까지) · 종각은 그대로
  ④ 종 칠 때 종각이 통째로 화면 안 · 이름표 숨김 · 걸으면 돌아옴 · 멀리 가면 돌아옴
  ⑤ 가로등이 찻길 위에 없음
  ⑥ 낚시: 비우는 끝이 부두 기둥에 안 걸림 · 날아오는 물고기는 줄이 입에 · 그만 = 물결이 스르르
  ⑦ 패드 · 휴대폰: 소식 글이 조이스틱 · 단추와 안 겹침 · 걸을 때 대회 표시 흐림"""
import asyncio, sys, os, re
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
def geokeys(f):
    s = open(f, encoding="utf-8").read(); D = {}
    for m in re.finditer(r'geo_\("([A-Za-z0-9_]+)",\(\)=>', s):
        i = j = m.end(); d = 0
        while j < len(s):
            c = s[j]
            if c in "([{": d += 1
            elif c in ")]}":
                if d == 0: break
                d -= 1
            j += 1
        b = re.sub(r"\s", "", s[i:j])
        if b not in ("0", "null"): D.setdefault(m.group(1), set()).add(b)
    return [k for k, v in D.items() if len(v) > 1]
ACT = "()=>{ const b=document.getElementById('ihAct'); return b.classList.contains('on')?b.textContent:''; }"
async def main():
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "proto")
    k = geokeys(os.path.join(root, "isle.js")); ok(not k, "① 이름이 겹치는 모양 없음 %s" % k)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "T786", vp={"width": 820, "height": 1180}, isle=False); E = pg.evaluate; pg.set_default_timeout(120000)
        await pg.goto(ORIGIN + "proto/house.html?isle=1&season=winter&newyear=1"); await pg.wait_for_timeout(2600)
        await E("()=>{ window.tod=()=>'d'; HOUSE.setWx(false); HOUSE.setRush(false); store('hyeng_proto_baitok',1); casts=20; setBait(20); HOUSE.exitRoom(); }")
        async def until(js, n=300, ms=100):
            for _ in range(n):
                if await E(js): return True
                await pg.wait_for_timeout(ms)
            return False
        await until("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy"); await E("()=>envApply(true)"); await pg.wait_for_timeout(1200)
        async def act(k):
            for _ in range(40):
                r = await E(ACT)
                if k in r: break
                await pg.wait_for_timeout(150)
            return r
        async def at(x, z, y=0): await E("([x,z,y])=>{ TFAC.warp(x,z); yaw=yawTo=y; camSnap=true; dirty=true; }", [x, z, y]); await pg.wait_for_timeout(1300)
        r = await E("()=>{ const s=ISLE.G.userData.fishSign, R=new THREE.Raycaster(), n=new THREE.Vector3(Math.sin(s.rotation.y),0,Math.cos(s.rotation.y)), o=[]; const ms=ISLE.G.children.filter(c=>c.isMesh && !c.isInstancedMesh); [-.4,-.2,0,.2,.4].forEach(u=>[-.2,0].forEach(v=>{ const q=s.position.clone().add(new THREE.Vector3(Math.cos(s.rotation.y)*u,v,-Math.sin(s.rotation.y)*u)); R.set(q.clone().addScaledVector(n,.6), n.clone().negate()); R.far=.9; const h=R.intersectObjects(ms,false)[0]; o.push(h && h.object===s); })); return o; }"); ok(all(r), "① 낚시터 팻말 글자를 가리는 것 없음 %s" % r)
        B = await E("()=>{ const L=[]; NYEAR.labels(L); return L.map(l=>[l.k,l.p]); }"); bell = [b[1] for b in B if b[0] == "ny_bell"][0]
        await at(148.6, 136.6); r = await act("종"); ok("종" in r, "② 종 앞 단추 = %s" % r)
        await at(146.5, 138.5); r = await act("이정표"); ok("이정표" in r, "② 이정표 앞 단추 = %s" % r)
        await at(131.5, 134.5); r = await act("떡국"); ok("떡국" in r, "② 떡국 앞 단추 = %s" % r)
        # ③
        await at(140.5, 126.5); await until("()=>faded.size>0", 40)
        r = await E("()=>{ const F=[...faded.keys()]; const g=F.find(o=>o.name==='ny_문0'); let n=0, op=0; if(g) g.traverse(m=>{ if(m.isMesh && !m.userData.fadeTwin){ n++; if(m.material.opacity<.5) op++; } }); return [F.map(o=>o.name),n,op]; }"); ok("ny_문0" in r[0] and "ny_종각" not in r[0] and r[1] >= 3 and r[1] == r[2], "③ 그 문만 통째로 흐려짐 %s" % r)
        await at(140.5, 145); await until("()=>faded.size===0", 60); ok(await E("()=>{ let o=1; ISLE.G.children.filter(c=>/^ny_/.test(c.name)).forEach(g=>g.traverse(m=>{ if(m.isMesh && m.material.opacity<o) o=m.material.opacity; })); return o===1 && ISLE.G.children.filter(c=>/^ny_/.test(c.name)).length>=4; }"), "③ 지나가면 원래대로")
        # ④
        await at(148.6, 136.6); await E("()=>NYEAR.ring()"); await until("()=>NYEAR.X().rg>1.6", 200, 60)
        r = await E("()=>{ const g=ISLE.G.children.find(c=>c.name==='ny_종각'), b=new THREE.Box3().setFromObject(g.children[0]); let m=0; for(const x of [b.min.x,b.max.x]) for(const y of [.2,b.max.y]) for(const z of [b.min.z,b.max.z]){ const v=new THREE.Vector3(x,y,z).project(camera); m=Math.max(m,Math.abs(v.x),Math.abs(v.y)); } return [+m.toFixed(2), document.body.classList.contains('nyRing'), +getComputedStyle(document.getElementById('tls')).opacity]; }"); ok(r[0] <= 1.1 and r[1], "④ 종각이 다 보임 · 이름표 숨김 %s" % r)
        ok(await E("()=>{ const v=NYEAR.view(); hero.joy=true; const w=NYEAR.view(); hero.joy=false; return !!v && w===null && !document.body.classList.contains('nyRing') && NYEAR.view()===null; }"), "④ 걸으면 바로 돌아옴")
        await until("()=>NYEAR.X().rg==null", 300, 60); await E("()=>NYEAR.ring()"); await at(200, 140); ok(await E("()=>NYEAR.view()===null && !document.body.classList.contains('nyRing')"), "④ 멀리 가면 돌아옴")
        # ⑤
        r = await E("()=>{ const M=window.ISLE_MAP5, S=[]; Object.values(M.roads).forEach(r=>{ const Q=M.curve(r.p).Q; for(let i=1;i<Q.length;i++) S.push([Q[i-1],Q[i],r.w/2]); }); return ISLE.lamps().filter(L=>S.some(([a,b,h])=>{ const dx=b[0]-a[0], dz=b[1]-a[1], t=Math.max(0,Math.min(1,((L[0]-a[0])*dx+(L[1]-a[1])*dz)/(dx*dx+dz*dz||1))); return Math.hypot(L[0]-a[0]-dx*t,L[1]-a[1]-dz*t)<h-.02; })).map(L=>[L[0],L[1]]); }"); ok(not r, "⑤ 찻길 위 가로등 없음 %s" % r)
        # ⑥
        await E("()=>{ const e=ISLE.SPOT.dockEnd; TFAC.warp(e[0]+.5,e[1]+.5); }"); await pg.wait_for_timeout(500); await E("()=>ISLE.fishHere()"); await until("()=>F.st==='aim' && FISHX.S.T>1.2", 200)
        r = await E("()=>{ const n=TOON.nearV()-1000, c=camera.position; return [+n.toFixed(2), FISHX.S.posts.length, Math.min(...FISHX.S.posts.map(p=>Math.abs(Math.hypot(p[0]-c.x,p[1]-c.z)-n)))]; }"); ok(r[1] >= 6 and r[2] >= .12, "⑥ 비우는 끝이 기둥에 안 걸림 %s" % r)
        await E("()=>{ const a=FISHX.bestAim(); cast(a[0],a[1]); }"); await until("()=>F.st==='wait'||F.st==='bite'"); await E("()=>{ if(F.st==='wait') bite(); F.fish=FISH_BY['carp']; F.cm=70; F.v=.6; F.sh=0; F.t=.1; tapWhileFishing(); }"); await until("()=>F.st==='fight'", 40); await E("()=>winFight()"); await until("()=>F.st==='reel'||F.st==='jump'||F.st==='quiz'"); await E("()=>{ FISHX.S.pull=true; }")
        r = await E("""async()=>{ let m=9, n=0; for(let i=0;i<400;i++){ const S=FISHX.S; if(S.fly && S.lineTo && S.fm){ const f=S.fm, d=S.lineTo.distanceTo(f.w.position); m=Math.min(m,d/f.L); n++; } if(F.st==='quiz') break; await new Promise(r=>setTimeout(r,16)); } return [n,+m.toFixed(2)]; }"""); ok(r[0] == 0 or .4 <= r[1] <= .6, "⑥ 날 때 줄 끝 = 입 %s" % r)
        await until("()=>F.st==='quiz'"); await pg.wait_for_timeout(900); await E("()=>FISHX.leave()"); a = await E("()=>{ const w=FISHX.kit().wt; return w?[w.visible,FISHX.kit().wm.uniforms.o.value]:[true,0]; }"); await pg.wait_for_timeout(400); z = await until("()=>{ const w=FISHX.kit().wt; return !w || !w.visible; }", 100); ok(a[0] and z, "⑥ 물결은 스르르 꺼짐 %s %s" % (a, z))
        # ⑦
        for vp in ((820, 1180), (390, 844)):
            await pg.set_viewport_size({"width": vp[0], "height": vp[1]}); await at(148.6, 136.6)
            await E("()=>vcFeed('포포','🎣 🦈 shark 190cm — 💎 희귀!',true)"); await pg.wait_for_timeout(400)
            r = await E("()=>{ const q=s=>{ const e=document.querySelector(s); if(!e) return null; const r=e.getBoundingClientRect(); return r.width?r:null; }, f=q('#vcFeed div'), hit=b=>b&&f&&!(b.right<=f.left||b.left>=f.right||b.bottom<=f.top||b.top>=f.bottom); return ['#ihAct','#ijump','#ijoy','#ihChat'].map(s=>[s,!!hit(q(s))]).concat([['글',!!f]]); }"); ok(r[-1][1] and not any(x[1] for x in r[:-1]), "⑦ %dx%d 소식 글이 단추와 안 겹침 %s" % (vp[0], vp[1], r))
        r = await E("()=>{ const b=document.getElementById('ipBan')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'ipBan'})); document.body.classList.add('isleOn','ihWalk'); b.style.transition='none'; const o=getComputedStyle(b).opacity; document.body.classList.remove('ihWalk'); return +o; }"); ok(r <= .3, "⑦ 걸을 때 대회 표시 흐림 %s" % r)
        ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:3]); await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
