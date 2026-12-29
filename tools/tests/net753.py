"""(v753 P3-1) 🏝 섬 친구 자리 보내기·받기 + 구역 — 가짜 Firebase(fakefb) + 가짜 계속 받기(FAKE_ES) · 아이 3명(토토·콩콩·마루, 지어낸 별명)
   A 토토 = 가짜 계속 받기(FAKE_ES) · B 콩콩 = 계속 받기 없음 → 2초 받기 · V 마루 = ?vz=0 (예전 한 경로)
   ① 보내기 횟수(벽시계): 걷기 10초 = 20±4번 · 서기 30초 = 3~4번 · 멈추면 0.1초 안에 1번
   ② p 길이 8 (구역 = 정수 8개 · ?vz=0 = 소수 + 글자 동작) · 옛 받는 쪽(v752 lerp 흉내)도 앞 5칸으로 자리가 맞음
   ③ 늦게 온 옛 소식(p[4] 작음) 버림(계속 받기·2초 받기 둘 다) · 옛 기기(5칸) 친구는 예전처럼 따라감 · 2초 받기 겹침 0 (답이 2.6초 걸려도)
   ④ 워프(3.5m · tp) 뒤 친구 화면에서 미끄러지지 않고 바로 그 자리
   ⑤ 오락실 들어가면 섬 계속 받기 0개 · 나오면 1개 · 친구 화면 = 서 있는 모습 대신 문 위 「🎮 1」 · 10분 지나면 사라짐
   ⑥ 튄 거리(move753 ① 과 같은 셈 · 새 보내기 규칙 · 60장/초): 최대 ≤0.15m · 95% ≤0.06m · 늦음 평균 ≤0.6m
   ⑦ 광장 아이 ↔ 놀이 섬 아이는 서로 안 받음 · 같은 구역이면 보임
   ⑧ 경계 15칸 안이면 두 구역에 쓰고 옆 구역 아이가 봄 (반대쪽은 안 받음)
   ⑨ 구역 넘기: 6칸 들어가야 바뀜 · 멀어지면 옛 구역 칸 지움 · 친구가 사라졌다 다시 생기지 않음(같은 모습 그대로)
   ⑩ 얼음땡 둘이 그대로 됨(구역 경로 · vlP) · ?vz=0 = 예전 한 경로"""
import asyncio, sys, os, json, time, math
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from fakefb import fake
from playwright.async_api import async_playwright

FAKE_ES = """(()=>{ window.__fesL=[];
  class FES{ constructor(url){ this.url=url; this.readyState=0; this.L={}; this.first=true; this.closed=false; this.onerror=null; window.__fesL.push(this); setTimeout(()=>this.run(), 30); }
    addEventListener(k,f){ (this.L[k]=this.L[k]||[]).push(f); } close(){ this.closed=true; this.readyState=2; }
    emit(k,m){ (this.L[k]||[]).forEach(f=>{ try{ f({data:JSON.stringify(m)}); }catch(e){} }); }
    async run(){ this.readyState=1; while(!this.closed){ let d=null; try{ const r=await fetch(this.url+(this.url.indexOf('?')>=0?'&':'?')+'fes=1', {cache:'no-store'}); d=await r.json(); }catch(e){} if(this.closed) break; this.diff(d); await new Promise(r=>setTimeout(r,40)); } }
    diff(d){ const J=x=>JSON.stringify(x===undefined?null:x); if(this.first){ this.first=false; this.prev=JSON.parse(J(d)); this.emit('put',{path:'/',data:d}); return; }
      const P=this.prev||{}, N=d||{}; if(!d && this.prev){ this.emit('put',{path:'/',data:null}); this.prev=null; return; }
      new Set([...Object.keys(P),...Object.keys(N)]).forEach(k=>{ const a=P[k], b=N[k]; if(J(a)===J(b)) return;
        if(a && b && typeof a==='object' && typeof b==='object' && !Array.isArray(a) && !Array.isArray(b)){ new Set([...Object.keys(a),...Object.keys(b)]).forEach(kk=>{ if(J(a[kk])!==J(b[kk])) this.emit('put',{path:'/'+k+'/'+kk, data:b[kk]===undefined?null:b[kk]}); }); }
        else this.emit('put',{path:'/'+k, data:b===undefined?null:b}); });
      this.prev=JSON.parse(J(d)); } }
  window.EventSource=FES; window.__fesOpen=()=>window.__fesL.filter(e=>!e.closed && /\\/hy\\/day\\/i5/.test(e.url)).length; })();"""

# 섬 자리 옮기기 (지도 좌표 → 세상 좌표 = +OX/OZ) — 한 번에 옮기면 순간이동(tp)
TP = """([x,z])=>{ const G=ISLE_MAP5.grid, h=HOUSE.hero(); h.path=[]; h.moving=false; h.g.position.set(x+G.OX,0,z+G.OZ); h.cx=Math.floor(x+G.OX); h.cz=Math.floor(z+G.OZ); return [h.g.position.x, h.g.position.z]; }"""
# 조금씩 걸어가듯 옮기기 (한 프레임 1m 아래 → 순간이동 아님) · 가는 길의 구역을 적음
SLIDE = """async ([x,z,st])=>{ const G=ISLE_MAP5.grid, h=HOUSE.hero(), P=h.g.position, tx=x+G.OX, tz=z+G.OZ, n=Math.ceil(Math.hypot(tx-P.x, tz-P.z)/(st||0.8)), x0=P.x, z0=P.z, fr=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  for(let i=1;i<=n;i++){ P.set(x0+(tx-x0)*i/n, 0, z0+(tz-z0)*i/n); h.cx=Math.floor(P.x); h.cz=Math.floor(P.z); await fr(); } return VLN.zone; }"""
WRAP = """()=>{ if(window.__slOn) return; window.__slOn=1; window.__sl=[]; const w=f=>function(p,v){ __sl.push([performance.now(), p, JSON.stringify(v)]); return f.apply(this, arguments); }; NET.putQ=w(NET.putQ); NET.patchQ=w(NET.patchQ); }"""

# ⑥ — move753 ① 과 같은 셈 (가짜 친구 1명 · 새 보내기 규칙 · 그물 60~250ms · 6% 700ms · 순서 그대로) → vlApply → 매 프레임 VLN.peers 자리
SIM = r"""(cfg)=>new Promise(res=>{ const DUR=cfg.dur, PATH=cfg.path, K=cfg.key; let s=11; const rnd=()=>{ s=(s*9301+49297)%233280; return s/233280; };
  const hp=HOUSE.hero().g.position, cx=hp.x+3, cz=hp.z+3, R=4, V=3.4;
  const truth=t=>{ if(PATH==="circle"){ const cyc=4.5; let walked=Math.floor(t/cyc)*3+Math.min(3, t%cyc); const a=walked*V/R, w=(t%cyc)<3; return {x:cx+Math.cos(a)*R, z:cz+Math.sin(a)*R, w, vx:w?-Math.sin(a)*V:0, vz:w?Math.cos(a)*V:0}; }
    const cyc=4.5, k=Math.floor(t/cyc), u=t%cyc, sg=(k%2===0?1:-1), ox=(k%2===0?cx:cx+2*V), oz=(k%2===0?cz:cz+V); let x, z, vx=0, vz=0, w=true;
    if(u<2){ x=ox+sg*V*u; z=oz; vx=sg*V; } else if(u<3){ x=ox+sg*V*2; z=oz+sg*V*(u-2); vz=sg*V; } else { x=ox+sg*V*2; z=oz+sg*V; w=false; }
    return {x, z, w, vx, vz}; };
  VLN.tree[K]={i:{n:"젤리", av:{}, at:Date.now()}}; VLN.seen[K]=performance.now();
  const q=[]; let sendT=9, sent=null, lastArr=0, sentN=0, sentHead=null, t0=performance.now(), lastF=t0, frames=[], prev=null, prevT=null;
  function step(now){ const t=(now-t0)/1000, dtR=(now-lastF)/1000; lastF=now; const T=truth(t), act=T.w?"walk":"idle";
    sendT+=dtR; const moved=!sent || Math.abs(sent[0]-T.x)+Math.abs(sent[1]-T.z)>0.05 || sent[2]!==act, stChg=sent && sent[2]!==act;
    const head=T.w?Math.atan2(T.vx,T.vz):null; let turn=false; if(head!=null && sentHead!=null){ let d=Math.abs(head-sentHead); if(d>Math.PI) d=2*Math.PI-d; turn=d>0.52; }
    const go=(moved && sendT>0.5) || (stChg && sendT>0.05) || (turn && sendT>0.2) || sendT>10;
    if(go){ sendT=0; sentN++; const v=[+T.x.toFixed(2), +T.z.toFixed(2), 0, act, Date.now(), +T.vx.toFixed(1), +T.vz.toFixed(1), 0]; sent=[v[0],v[1],act]; sentHead=head;
      const lat=(rnd()<.06?700:60+rnd()*190); const arr=Math.max(lastArr, now+lat); lastArr=arr; q.push([arr, v]); }
    while(q.length && q[0][0]<=now){ const v=q.shift()[1]; vlApply("/"+K+"/p", VLN.zoned ? vlEnc(v) : v, false); }   /* 구역이면 실제처럼 정수 8칸으로 */
    VLN.seen[K]=performance.now();
    const c=VLN.peers[K]; if(c && c.g.visible){ const P=c.g.position; if(prev && t>2){ const st=Math.hypot(P.x-prev[0],P.z-prev[1]), trs=Math.hypot(T.x-prevT[0], T.z-prevT[1]); frames.push([st, trs, Math.hypot(P.x-T.x,P.z-T.z), T.w?1:0, dtR]); } prev=[P.x,P.z]; prevT=[T.x,T.z]; }
    if(t<DUR) requestAnimationFrame(step); else { delete VLN.tree[K]; res({frames, sentN, dur:DUR}); } }
  requestAnimationFrame(step); })"""

LOG = []          # [시각, 페이지, 방법, 경로, print=silent]
GC = {"B": {"conc": 0, "max": 0, "n": 0, "delay": 0.0}}
def counter(who):
    async def rt(r):
        u = r.request.url
        if "firebasedatabase.app" in u and "/hy/day/i5" in u and "fes=1" not in u:
            m = r.request.method; path = u.split(".app", 1)[1].split("?")[0]
            LOG.append([time.time(), who, m, path, "print=silent" in u])
            es = "text/event-stream" in (r.request.headers.get("accept") or "")   # 계속 받기 여는 요청(가짜 서버 503)은 2초 받기 수에서 뺌
            if m == "GET" and who in GC and not es:
                g = GC[who]; g["n"] += 1; g["conc"] += 1; g["max"] = max(g["max"], g["conc"])
                try:
                    if g["delay"]: await asyncio.sleep(g["delay"])
                    return await fake(r)
                finally: g["conc"] -= 1
        return await fake(r)
    return rt

def zones_of(code):
    """가짜 서버에서 이 아이 칸이 있는 구역 경로들"""
    day = fakefb.DB.get("hy", {}).get("day", {})
    return sorted(k for k, v in day.items() if k.startswith("i5") and isinstance(v, dict) and code in v)

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    fakefb.DB.clear()
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        async def boot(nick, code, es, extra=""):
            ctx = await br.new_context(viewport={"width": 480, "height": 360}, device_scale_factor=1, service_workers="block")
            if es: await ctx.add_init_script(FAKE_ES)
            pg = await ctx.new_page(); pg.set_default_timeout(240000)
            pg.on("pageerror", lambda e: errs.append(nick + ": " + str(e)[:200]))
            await pg.route("**/*", counter(code[0] if code[0] in "ABV" else {"T": "A", "K": "B", "M": "V"}[code[0]]))
            await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off&iplay=test" + extra); await pg.wait_for_timeout(300)
            await pg.evaluate("""([c,n])=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_')).forEach(k=>localStorage.removeItem(k));
                localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }""", [code, nick])
            await pg.reload(); await pg.wait_for_timeout(2200)
            for _ in range(900):
                try:
                    if await pg.evaluate("()=>!!(window.HOUSE && window.ISLE && renderer && renderer.info.render.frame>2)"): break
                except Exception: pass
                await pg.wait_for_timeout(200)
            if await pg.evaluate("()=>HOUSE.place()") != "isle": await pg.evaluate("()=>ISLE.enter()")
            for _ in range(600):
                try:
                    if await pg.evaluate("()=>HOUSE.place()==='isle' && !HOUSE.trip().busy && VLN.on"): break
                except Exception: pass
                await pg.wait_for_timeout(250)
            await pg.evaluate("()=>{ renderer.render=()=>{}; }")   # 그림 끔 (계산·보내기·받기는 그대로) — 3D 페이지 여럿이 CPU 를 덜 씀
            return ctx, pg
        async def until(pg, js, n=60, arg=None):
            for _ in range(n):
                try:
                    if await (pg.evaluate(js, arg) if arg is not None else pg.evaluate(js)): return True
                except Exception: pass
                await pg.wait_for_timeout(250)
            return False

        t00 = time.time()
        cA, A = await boot("토토", "TOTO7", True)
        cB, B = await boot("콩콩", "KONG1", False)
        print("두 아이 섬 들어감 %.0fs" % (time.time() - t00), flush=True)
        st = await A.evaluate("()=>({zoned:VLN.zoned, zone:VLN.zone, path:VLN.path, putQ:typeof NET.putQ, nm:!!window.NMOVE, nz:(ISLE_MAP5.NZ||[]).length})")
        ok(st["zoned"] and st["putQ"] == "function" and st["nm"] and st["nz"] == 10, f"준비: 구역 켜짐 · NET.putQ · NMOVE · 구역 10개 {st}")
        await A.evaluate(WRAP)

        # ── ⑦ 광장 ↔ 놀이 섬: 서로 안 받음 → 같은 구역이면 보임
        door = await A.evaluate("()=>{ const D=MG.DOOR.arena, G=ISLE_MAP5.grid; return [D[0]-G.OX, D[1]-G.OZ]; }")
        await A.evaluate(TP, [0, 3]); await B.evaluate(TP, [door[0] + 2.5, door[1] + 2.5])
        await A.wait_for_timeout(3500)
        za, zb = await A.evaluate("()=>VLN.zone"), await B.evaluate("()=>VLN.zone")
        ra = await A.evaluate("()=>[!!VLN.tree.KONG1, !!VLN.peers.KONG1]"); rb = await B.evaluate("()=>[!!VLN.tree.TOTO7, !!VLN.peers.TOTO7]")
        ok(za == "plaza" and zb == "park", f"⑦ 구역: 토토 {za} · 콩콩 {zb}")
        zt, zk = zones_of("TOTO7"), zones_of("KONG1")
        ok(ra == [False, False] and rb == [False, False] and len(zt) == 1 and zt[0].endswith("zplaza") and len(zk) == 1 and zk[0].endswith("zpark"),
           f"⑦ 광장 ↔ 놀이 섬 서로 안 받음 A{ra} B{rb} · 서버 칸 {zt} {zk}")
        await B.evaluate(TP, [2.5, 3])
        s1 = await until(A, "()=>!!(VLN.peers.KONG1 && VLN.peers.KONG1.g.visible)", 40); s2 = await until(B, "()=>!!(VLN.peers.TOTO7 && VLN.peers.TOTO7.g.visible)", 40)
        ok(s1 and s2 and await B.evaluate("()=>VLN.zone") == "plaza", f"⑦ 같은 구역(광장)이면 서로 보임 (A 계속 받기 {s1} · B 2초 받기 {s2}) · 근처 친구 {await A.evaluate('()=>HOUSE.vlCount()')}명")

        # ── ④ 워프 3.5m → 친구 화면에서 바로 그 자리 (미끄러짐 없음)
        tp0 = await A.evaluate("()=>VLN.tp")
        p0 = await A.evaluate("()=>[HOUSE.hero().g.position.x, HOUSE.hero().g.position.z]")
        await until(B, "(p)=>{ const c=VLN.peers.TOTO7; return !!c && Math.hypot(c.g.position.x-p[0], c.g.position.z-p[1])<0.15; }", 20, p0)   # 먼저 B 화면에서 제자리
        await B.evaluate("""()=>{ window.__wl=[]; const f=()=>{ const c=VLN.peers.TOTO7; if(c) __wl.push([performance.now(), c.g.position.x, c.g.position.z]); window.__wr=requestAnimationFrame(f); }; f(); }""")
        await A.evaluate(TP, [-3.5, 3])
        p1 = await A.evaluate("()=>[HOUSE.hero().g.position.x, HOUSE.hero().g.position.z]")
        arrived = await until(B, "(p)=>{ const c=VLN.peers.TOTO7; return !!c && Math.hypot(c.g.position.x-p[0], c.g.position.z-p[1])<0.15; }", 40, p1)
        await B.wait_for_timeout(400)
        wl = await B.evaluate("()=>{ cancelAnimationFrame(window.__wr); return window.__wl; }")
        mid = [w for w in wl if math.hypot(w[1] - p0[0], w[2] - p0[1]) > 0.6 and math.hypot(w[1] - p1[0], w[2] - p1[1]) > 0.6]
        tp1 = await A.evaluate("()=>VLN.tp")
        ok(arrived and len(mid) == 0 and tp1 == tp0 + 1, f"④ 워프 3.5m(옛 받기면 미끄러짐) → 친구 화면에 바로 그 자리 (중간 프레임 {len(mid)}개 · tp {tp0}→{tp1} · 그린 프레임 {len(wl)})")

        # ── ③ 늦게 온 옛 소식 버림 · 2초 받기 겹침 0
        r = await A.evaluate("""()=>{ const now=Date.now(); vlApply('/OLD9', {i:{n:'뭉치',av:{}}, p:[1,1,0,'idle',now]}); vlApply('/OLD9/p', [5,5,0,'walk',now-800]); const a=VLN.tree.OLD9.p[0];
            vlApply('/', Object.assign({}, VLN.tree, {OLD9:{i:{n:'뭉치',av:{}}, p:[7,7,0,'idle',now-500]}})); const b=VLN.tree.OLD9.p[0]; vlApply('/OLD9/p', [9,9,0,'idle',now+300]); const c=VLN.tree.OLD9.p[0];
            vlApply('/OLD9', {i:{n:'뭉치',av:{}}, p:[20,20,0,'idle',now-90000]}); const d=VLN.tree.OLD9.p[0]; vlApply('/OLD9', null); return [a,b,c,d]; }""")
        ok(r == [1, 1, 9, 20], f"③ 옛 소식 버림: 늦게 온 것 그대로 · 2초 받기(전체)에서도 · 새것은 받음 · 1분 넘게 옛것 = 새로 켠 기기로 받음 {r}")
        # 옛 기기(v752 · 빠르기 없는 5칸)가 보낸 자리 = 예전 받기(따라가기 ×6) 그대로 — 새 받기의 「틈 메우기 2.5m/s」 에 걸려 뒤처지지 않음
        r = await A.evaluate("""async ()=>{ const now=Date.now(), hp=HOUSE.hero().g.position, x0=hp.x+2, z0=hp.z+2; vlApply('/OLD8', {i:{n:'쿠키',av:{}}, p:[x0, z0, 0, 'idle', now]});
            for(let i=0;i<40 && !VLN.peers.OLD8;i++) await new Promise(r=>setTimeout(r,50)); const c=VLN.peers.OLD8; if(!c) return null;
            vlApply('/OLD8/p', [x0+4, z0, 0, 'walk', now+250]); await new Promise(r=>setTimeout(r,700)); const a=c.g.position.x-x0;
            await new Promise(r=>setTimeout(r,1600)); const b=c.g.position.x-x0, o=!!(c.nv && c.nv.old); vlApply('/OLD8', null); return {o, a:+a.toFixed(2), b:+b.toFixed(2)}; }""")
        ok(bool(r) and r["o"] and r["a"] > 3.0 and abs(r["b"] - 4) < 0.05, f"③ 옛 기기(5칸) 친구 = 예전처럼 따라감 (0.7초에 4m 중 {r and r['a']}m · 끝 {r and r['b']}m) {r}")
        GC["B"].update(n=0, max=0, delay=2.6)
        await B.wait_for_timeout(9000)
        g = dict(GC["B"]); GC["B"]["delay"] = 0.0
        ok(g["max"] == 1 and g["n"] >= 2, f"③ 2초 받기: 답이 2.6초 걸려도 겹친 요청 0 (동시 최대 {g['max']} · {g['n']}번)")

        # ── ① 보내기 횟수 (벽시계) — 시내 거리 북쪽으로 10초 걷기 → 멈춤 → 30초 서기
        await A.evaluate(TP, [0, -8]); await A.evaluate("()=>{ yaw=0; yawTo=0; }"); await A.wait_for_timeout(1500)
        w0 = await A.evaluate("()=>{ ISLE.J.y=-1; window.__w0=performance.now(); const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        await A.wait_for_timeout(10000)
        w1 = await A.evaluate("()=>{ ISLE.J.y=0; window.__w1=performance.now(); const P=HOUSE.hero().g.position; return [P.x,P.z]; }")
        await A.wait_for_timeout(31000)
        r = await A.evaluate("""()=>{ const L=__sl.filter(x=>/\\/TOTO7(\\/p)?$/.test(x[1])), w0=window.__w0, w1=window.__w1, uniq=A=>{ const s=new Set(); A.forEach(x=>{ const j=JSON.parse(x[2]); s.add(JSON.stringify(Array.isArray(j)?j:j.p)); }); return s.size; };
            const walk=L.filter(x=>x[0]>=w0 && x[0]<w1), after=L.filter(x=>x[0]>=w1), stand=L.filter(x=>x[0]>w1+500 && x[0]<w1+30500);
            const first=after[0]; let p=null; try{ const j=JSON.parse(first[2]); p=j.p||j; }catch(e){}
            return {walkSends:uniq(walk), walkPuts:walk.length, standSends:uniq(stand), stopMs:first?Math.round(first[0]-w1):null, stopAct:p?p[3]:null, zone:VLN.zone, last:JSON.parse(L[L.length-1][2])}; }""")
        dist = math.hypot(w1[0] - w0[0], w1[1] - w0[1])
        print("①", json.dumps(r, ensure_ascii=False), "걸은 거리 %.1fm" % dist, flush=True)
        ok(16 <= r["walkSends"] <= 24 and dist > 20, f"① 걷기 10초 = 보내기 {r['walkSends']}번 (PUT {r['walkPuts']}번 · 구역 겹침 포함) · {dist:.1f}m 걸음")
        ok(r["stopMs"] is not None and r["stopMs"] <= 100 and r["stopAct"] == 0, f"① 멈추면 {r['stopMs']}ms 안에 1번 (동작 번호 {r['stopAct']} = idle)")
        ok(3 <= r["standSends"] <= 4, f"① 서기 30초 = {r['standSends']}번")
        last = r["last"]; last = last.get("p", last) if isinstance(last, dict) else last
        ok(isinstance(last, list) and len(last) == 8 and all(isinstance(x, int) for x in last), f"② 구역 p = 정수 8개 {last}")
        dec = await A.evaluate("()=>{ const P=HOUSE.hero().g.position; return [P.x, P.z, VLN.path]; }")
        rec = fakefb.db_get(dec[2].replace(".json", "") + "/TOTO7/p")
        pv = await A.evaluate("(p)=>vlP({p})", rec) if rec else None
        ok(pv and abs(pv[0] - dec[0]) < 0.06 and abs(pv[1] - dec[1]) < 0.06 and pv[3] == "idle" and abs(pv[4] / 1000 - time.time()) < 15, f"② 서버의 정수 p → vlP = 내 자리 {pv} vs {dec[:2]}")
        silent = [l for l in LOG if l[1] == "A" and ((l[2] == "PUT" and l[3].endswith("/p.json")) or l[2] == "PATCH")]
        ok(silent and all(l[4] for l in silent), f"① 자리 쓰기는 모두 ?print=silent ({len(silent)}번)")

        # ── ⑧ 경계 15칸 안 = 두 구역에 씀 · 옆 구역 아이가 봄
        await A.evaluate(TP, [0, -20]); await B.evaluate(TP, [0, -45])
        await A.wait_for_timeout(1200)
        s1 = await until(B, "()=>!!(VLN.peers.TOTO7 && VLN.peers.TOTO7.g.visible)", 40)
        za, zb = await A.evaluate("()=>VLN.zone"), await B.evaluate("()=>VLN.zone")
        await A.wait_for_timeout(2500)
        ra = await A.evaluate("()=>!!VLN.tree.KONG1")
        zt, zk = zones_of("TOTO7"), zones_of("KONG1")
        ok(za == "plaza" and zb == "north" and len(zt) == 2 and any(k.endswith("zplaza") for k in zt) and any(k.endswith("znorth") for k in zt) and len(zk) == 1, f"⑧ 경계 5칸 안(광장 쪽) = 광장·북쪽 두 곳에 씀 {zt} · 북쪽 깊이 = 한 곳 {zk}")
        ok(s1 and not ra, f"⑧ 북쪽 아이(2초 받기)가 광장 쪽 친구를 봄 {s1} · 반대는 안 받음 {not ra}")

        # ── ⑨ 구역 넘기 — 6칸 · 옛 구역 칸 지움 · 친구가 사라졌다 다시 생기지 않음
        await B.evaluate(TP, [3, -31])
        s1 = await until(A, "()=>!!(VLN.peers.KONG1 && VLN.peers.KONG1.g.visible)", 40)
        await A.evaluate("""()=>{ window.__pl={n:0, miss:0, ids:new Set()}; window.__pc=VLN.peers.KONG1; const f=()=>{ const c=VLN.peers.KONG1; __pl.n++; if(!c || !c.g.visible || !c.g.parent) __pl.miss++; else __pl.ids.add(c===window.__pc ? 'same' : 'new'); window.__pr=requestAnimationFrame(f); }; f(); }""")
        # x=0 줄에서 북쪽 구역 안으로 2칸 · 4.5칸 · 8칸 들어간 자리 (경계는 기준점에 따라 정해짐 → 페이지의 vlZone·vzIn 으로 찾음)
        DEPTH = "(d)=>{ const G=ISLE_MAP5.grid; for(let z=-15; z>-60; z-=0.05){ const x=G.OX, zz=z+G.OZ, a=vlZone(x,zz); if(a[2]==='north' && vzIn(x,zz,a,'plaza')>=d) return +z.toFixed(2); } return null; }"
        zz = [await A.evaluate(DEPTH, d) for d in (2, 4.5, 8)]
        zs = []
        for z in zz:
            zs.append(await A.evaluate(SLIDE, [0, z, 0.8])); await A.wait_for_timeout(300)
        await A.wait_for_timeout(1500)
        zs.append(await A.evaluate(SLIDE, [0, -45, 0.8])); await A.wait_for_timeout(2500)
        pl = await A.evaluate("()=>{ cancelAnimationFrame(window.__pr); return {n:__pl.n, miss:__pl.miss, ids:[...__pl.ids], tp:VLN.tp}; }")
        zt = zones_of("TOTO7")
        ok(s1 and zs[:3] == ["plaza", "plaza", "north"], f"⑨ 북쪽 구역 안으로 2칸·4.5칸 = 그대로 광장 · 8칸 = 북쪽으로 바뀜 {zs} (z {zz})")
        ok(len(zt) == 1 and zt[0].endswith("znorth"), f"⑨ 광장 경계에서 15칸 넘게 멀어지면 옛 구역(광장) 칸 지움 {zt}")
        ok(pl["miss"] == 0 and pl["ids"] == ["same"] and pl["n"] > 20, f"⑨ 구역 넘는 동안 친구 콩콩이 한 번도 안 사라짐 · 같은 모습 그대로 {pl}")
        # (검토) 이미 쓰던 옆 구역은 17칸까지 계속 씀 (15칸 줄에서 왔다 갔다 할 때 지우기·다시 쓰기 반복 막기) · 처음이면 15칸
        hy = await A.evaluate("""()=>{ const G=ISLE_MAP5.grid, x=G.OX; let zz=null; for(let z=-15; z>-70; z-=0.05){ const a=vlZone(x, z+G.OZ); if(a[2]==='north' && vzIn(x, z+G.OZ, a, 'plaza')>=16.5){ zz=z+G.OZ; break; } }
            const P=VLN.base+'zplaza', had=VLN.wz[P], r=[]; VLN.wz[P]=1; r.push(vlWriteSet(x, zz).indexOf('plaza')>=0); delete VLN.wz[P]; r.push(vlWriteSet(x, zz).indexOf('plaza')>=0); if(had) VLN.wz[P]=had; return r; }""")
        ok(hy == [True, False], f"⑨ 경계에서 16.5칸: 이미 쓰던 옆 구역이면 계속 씀 · 처음이면 안 씀 {hy}")

        # ── ⑤ 오락실: 받기 멈춤 · 친구 화면 = 문 위 🎮
        await A.evaluate(TP, [door[0] + 2, door[1] + 2.5]); await B.evaluate(TP, [door[0] + 4, door[1] + 3.5])
        s1 = await until(B, "()=>!!(VLN.peers.TOTO7 && VLN.peers.TOTO7.g.visible)", 40)
        n0 = await A.evaluate("()=>window.__fesOpen()")
        await A.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})")
        inn = await until(A, "()=>MG.on && VLN.paused", 40)
        await A.wait_for_timeout(600)
        n1 = await A.evaluate("()=>window.__fesOpen()")
        mg = await until(B, "()=>!!(VLN.tree.TOTO7 && VLN.tree.TOTO7.p[3]==='mg' && !VLN.peers.TOTO7 && Object.keys(VLN.mgM).length===1)", 40)
        chip = await B.evaluate("()=>{ const k=Object.keys(VLN.mgM)[0], m=k && VLN.mgM[k], D=MG.DOOR.arena; return m ? {k, n:m.n, d:Math.hypot(m.s.position.x-D[0], m.s.position.z-D[1]), y:m.s.position.y, vis:m.s.visible, inG:m.s.parent===VLN.g} : null; }")
        keep = await B.evaluate("""()=>{ const d=VLN.tree.TOTO7, p0=d.p; d.p=p0.slice(); d.p[4]=Date.now()-9*60000; vlTick(0.016); const a=Object.keys(VLN.mgM).length; d.p[4]=Date.now()-11*60000; vlTick(0.016); const b=Object.keys(VLN.mgM).length; d.p=p0; vlTick(0.016); return [a,b, Object.keys(VLN.mgM).length]; }""")
        ok(s1 and inn and n0 == 1 and n1 == 0, f"⑤ 오락실 들어가면 섬 계속 받기 {n0}개 → {n1}개")
        ok(mg and chip and chip["n"] == 1 and chip["d"] < 0.5 and chip["vis"] and chip["inG"], f"⑤ 친구 화면: 서 있는 모습 없음 · 문 위 「🎮 1」 {chip}")
        ok(keep == [1, 0, 1], f"⑤ 「🎮」 는 10분까지 · 지나면 사라짐 {keep}")
        await A.evaluate("()=>MG.exit()")
        out = await until(A, "()=>!MG.on && !VLN.paused && window.__fesOpen()===1", 40)
        back = await until(B, "()=>!!(VLN.peers.TOTO7 && VLN.peers.TOTO7.g.visible) && Object.keys(VLN.mgM).length===0", 40)
        ok(out and back, f"⑤ 나오면 계속 받기 1개 · 친구 화면에 다시 서 있는 모습 · 🎮 사라짐 ({out} {back})")

        # ── ⑩ 얼음땡 둘이 (놀이 섬 구역 · vlP)
        PG_ = "(k)=>{ const c=ISLE.SPOT.pgC, h=HOUSE.hero(); const o={A:[-0.8,0],B:[0.8,0]}[k]; h.g.position.set(c[0]+o[0],0,c[1]+o[1]); h.cx=Math.floor(h.g.position.x); h.cz=Math.floor(h.g.position.z); h.path=[]; }"
        for _ in range(100):
            if await A.evaluate("()=>{ const t=IPLAY.T()%60000; return t>1500 && t<38000; }"): break
            await A.wait_for_timeout(500)
        await A.evaluate(PG_, "A"); await B.evaluate(PG_, "B")
        TGJS = "()=>{ const L=IPLAY.tagPlayers(), r=Math.floor(IPLAY.T()/60000), t=IPLAY.tagger(L,r); return [L.length, t && (t.me ? myCode : t.k), VLN.zone]; }"
        tg = None
        for _ in range(60):
            tg = [await A.evaluate(TGJS), await B.evaluate(TGJS)]
            if all(x[0] == 2 for x in tg) and tg[0][1] == tg[1][1]: break
            await A.wait_for_timeout(300)
        ok(all(x[0] == 2 for x in tg) and tg[0][1] == tg[1][1] and tg[0][2] == "park", f"⑩ 얼음땡: 둘 다 서로 보고 같은 술래 {tg}")
        T = {"TOTO7": A, "KONG1": B}; tc = tg[0][1]; vc = [k for k in T if k != tc][0]
        vp = await T[vc].evaluate("()=>[HOUSE.hero().g.position.x, HOUSE.hero().g.position.z]")
        await T[tc].evaluate("(p)=>{ const h=HOUSE.hero(); h.g.position.set(p[0]+.3,0,p[1]); }", vp)
        fz = await until(T[vc], "()=>IPLAY.frozen()", 60)
        ok(fz, f"⑩ 술래 {tc} 가 잡으면 {vc} 얼음 (/z 를 구역 경로 친구 칸에 씀)")

        # ── ⑥ 튄 거리 (move753 ① 과 같은 셈 · 60장/초 · 새 규칙)
        await A.evaluate("()=>{ const og=NET.get; window.__fakeTree=()=>Object.assign({}, VLN.tree); NET.get=function(p){ if(p===VLN.path) return Promise.resolve(window.__fakeTree()); return og.apply(this, arguments); }; }")
        await cB.close()
        for path in ("circle", "tee"):
            rr = await A.evaluate(SIM, {"dur": 20, "path": path, "key": "JELL3"})
            fr = rr["frames"]; J = sorted(max(0, f[0] - f[1]) for f in fr); E = [f[2] for f in fr]
            jm, j95, lm = max(J), J[int(len(J) * .95)], sum(E) / len(E)
            fps = len(fr) / max(1e-9, sum(f[4] for f in fr))
            ok(jm <= 0.15 and j95 <= 0.06 and lm <= 0.6, f"⑥ {path}: 튄 거리 최대 {jm:.3f}m · 95% {j95:.3f}m · 늦음 평균 {lm:.2f}m (목표 0.15 · 0.06 · 0.6) · {fps:.0f}장/초 · 보낸 {rr['sentN']}번/{rr['dur']}초")
            await A.wait_for_timeout(500)

        # ── ⑩ ?vz=0 = 예전 한 경로 · ② 옛 받는 쪽도 앞 5칸으로 자리가 맞음
        cV, V = await boot("마루", "MARU5", False, "&vz=0")
        st = await V.evaluate("()=>({zoned:VLN.zoned, path:VLN.path, base:VLN.base})")
        await V.evaluate(TP, [0, -12]); await V.evaluate("()=>{ yaw=0; yawTo=0; ISLE.J.y=-1; }"); await V.wait_for_timeout(1500)
        await V.evaluate("()=>{ ISLE.J.y=0; }"); await V.wait_for_timeout(1200)
        hp = await V.evaluate("()=>[HOUSE.hero().g.position.x, HOUSE.hero().g.position.z]")
        rec = fakefb.db_get(st["path"] + "/MARU5/p")
        old = await V.evaluate("""(p)=>{ /* v752 받는 쪽: tgt=(p[0],p[1]) · lerp(dt×6) · 5m 넘으면 순간이동 */ let P=[p[0]-3, p[1]+2]; for(let i=0;i<120;i++){ const d=Math.hypot(p[0]-P[0], p[1]-P[1]); if(d>5) P=[p[0],p[1]]; else { const k=Math.min(1, 0.05*6); P=[P[0]+(p[0]-P[0])*k, P[1]+(p[1]-P[1])*k]; } } return P; }""", rec) if rec else None
        ok(not st["zoned"] and st["path"] == st["base"] and "z" not in st["path"].split("i5")[-1] and zones_of("MARU5") == [st["path"].split("/")[-1]], f"⑩ ?vz=0 = 예전 한 경로 {st} · 서버 {zones_of('MARU5')}")
        ok(rec and len(rec) == 8 and isinstance(rec[3], str) and old and abs(old[0] - hp[0]) < 0.06 and abs(old[1] - hp[1]) < 0.06, f"② 한 경로 p = 8칸(소수·글자 동작) {rec} · 옛 받는 쪽(앞 5칸 · lerp) 자리 {old} = 내 자리 {hp}")
        # (검토) 페이지가 숨겨졌다(pagehide · 칸 지움) 되살아나면(뒤로 가기 캐시) 다음 쓰기에서 이름(i)까지 다시 씀 — 예전엔 p 만 써서 친구 화면에 안 보였음
        await V.evaluate("()=>{ window.__vt=vlTick; window.vlTick=()=>false; dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true})); }")
        await V.wait_for_timeout(1200)
        gone = fakefb.db_get(st["path"] + "/MARU5")
        await V.evaluate("()=>{ window.vlTick=window.__vt; }")
        back = await until(V, "()=>Object.keys(VLN.wz).length===1", 20)
        await V.wait_for_timeout(1200)
        node = fakefb.db_get(st["path"] + "/MARU5")
        ok(gone is None and back and isinstance(node, dict) and node.get("i") and isinstance(node.get("p"), list) and len(node["p"]) == 8,
           f"⑩ pagehide 뒤 되살아나면 이름(i)+자리(p) 다시 씀 (지운 뒤 {gone} · 다시 {sorted(node.keys()) if isinstance(node, dict) else node})")
        await cV.close(); await cA.close()
        await br.close()
    e = real_errs(errs)
    ok(not e, f"페이지 오류 없음 {e[:3]}")
    print("걸린 시간 %.0fs" % (time.time() - t00))
    print("ALL OK" if not bad else "BAD %d" % len(bad))
    sys.exit(1 if bad else 0)

asyncio.run(main())
