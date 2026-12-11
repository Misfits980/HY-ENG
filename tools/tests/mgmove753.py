"""(v753 P3-3) 🎮 오락실 같이 하기 움직임 — 계획 P3 · S7 (가짜 Firebase + 가짜 계속 받기 · 죽은 프록시 · 서비스 워커 막음)
   ① 🔫 아레나 봇 움직임 — S7 (나) 담당이 채움 (아래 「①② 자리」): 뒤집기 ≤6/분 · 점프 ≤7/분 · 달리는 방향 바뀜 ≤75°/초 · 1초 멈춤 ≤1/분 · 4초 넘게 멈춘 봇 0
   ② 🔫 난이도 그대로 — S7 (나) 담당이 채움: 가만히 선 나를 봇이 맞힌 수 · 고정 조준으로 봇을 맞힌 비율이 전후 ±20% 안
   ③ 🟦 발판 같이 하기: 판 넘길 때 친구 화면에서 미끄러짐 0 (tp 가 바뀌면 지난 자리를 버리고 바로 그 자리) · 판 시작 자리 겹침 0 (자리 번호마다 다른 초록 칸)
      · 옛 버전 친구(tp 없음)는 예전처럼 이어 그림 · 순간이동 전 옛 자리가 늦게 오면 버림
   ④ 🟦 발판 대기 바닥: 3명이 서로 다른 칸 (2칸씩 떨어진 줄 · 친구가 서 있는 칸은 건너뜀) · 친구 화면에도 그 자리
   쓰는 법: python3 mgmove753.py [--only 3,4]   (3D 라 한 번에 하나: flock …/3d.lock)"""
import asyncio, sys, os, math
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
import fakefb
from fakefb import fake
from playwright.async_api import async_playwright

def arg(k, d=None):
    if k in sys.argv:
        i = sys.argv.index(k)
        if i + 1 < len(sys.argv): return sys.argv[i + 1]
    return d
ONLY = [x.strip() for x in (arg("--only", "1,2,3,4") or "").replace("①", "1").replace("②", "2").replace("③", "3").replace("④", "4").split(",") if x.strip()]

# 가짜 계속 받기 (mgnet714 와 같은 것: 40ms 마다 GET 해서 바뀐 칸만 put)
FAKE_ES = """(()=>{ class FES{ constructor(url){ this.url=url; this.readyState=0; this.L={}; this.first=true; this.closed=false; this.onerror=null; setTimeout(()=>this.run(), 30); }
    addEventListener(k,f){ (this.L[k]=this.L[k]||[]).push(f); } close(){ this.closed=true; this.readyState=2; }
    emit(k,m){ (this.L[k]||[]).forEach(f=>{ try{ f({data:JSON.stringify(m)}); }catch(e){} }); }
    async run(){ this.readyState=1; while(!this.closed){ let d=null; try{ const r=await fetch(this.url+(this.url.indexOf('?')>=0?'&':'?')+'fes=1', {cache:'no-store'}); d=await r.json(); }catch(e){} if(this.closed) break; this.diff(d); await new Promise(r=>setTimeout(r,40)); } }
    diff(d){ const J=x=>JSON.stringify(x===undefined?null:x); if(this.first){ this.first=false; this.prev=JSON.parse(J(d)); this.emit('put',{path:'/',data:d}); return; }
      const P=this.prev||{}, N=d||{}; if(!d && this.prev){ this.emit('put',{path:'/',data:null}); this.prev=null; return; }
      new Set([...Object.keys(P),...Object.keys(N)]).forEach(k=>{ const a=P[k], b=N[k]; if(J(a)===J(b)) return;
        if(a && b && typeof a==='object' && typeof b==='object' && !Array.isArray(a) && !Array.isArray(b) && k!=='h'){ new Set([...Object.keys(a),...Object.keys(b)]).forEach(kk=>{ if(J(a[kk])!==J(b[kk])) this.emit('put',{path:'/'+k+'/'+kk, data:b[kk]===undefined?null:b[kk]}); }); }
        else this.emit('put',{path:'/'+k, data:b===undefined?null:b}); });
      this.prev=JSON.parse(J(d)); } }
  window.EventSource=FES; })();"""

async def mg_boot(br, nick, code, errs):
    ctx = await br.new_context(viewport={"width": 480, "height": 320}, device_scale_factor=1, service_workers="block")
    await ctx.add_init_script(FAKE_ES)
    pg = await ctx.new_page(); pg.set_default_timeout(240000)
    pg.on("pageerror", lambda e: errs.append(nick + ": " + str(e)[:200]))
    pg.on("console", lambda m: errs.append(nick + ": " + m.text[:200]) if "MG tick" in m.text else None)   # 게임 한 장면 오류는 MG.step 이 잡아 console.warn 으로만 남김
    await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
    await pg.evaluate("([n,c])=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }", [nick, code])
    await pg.reload(); await pg.wait_for_timeout(2400)
    return ctx, pg

# ═════ ①② 자리 — 🔫 아레나 봇 (S7 (나) 담당이 자기 가지에서 여기에 채움 · 합치기 때 이 두 함수만 바꾸면 됨) ═════
async def part1(br, ok, errs):
    print("--  ① 아레나 봇 움직임: 아직 없음 (S7 (나) 담당이 채움)", flush=True)

async def part2(br, ok, errs):
    print("--  ② 아레나 난이도: 아직 없음 (S7 (나) 담당이 채움)", flush=True)

# ═════ ③④ 🟦 발판 같이 하기 (S7 (가)) ═════
MYPOS = "()=>{ const R=MG.run, P=R.P; return {ph:R.st.phase, st:R.st.stage, x:+P.p.x.toFixed(3), z:+P.p.z.toFixed(3), q:R.idxAt(P.p.x,P.p.z), c:R.cell[R.idxAt(P.p.x,P.p.z)], tp:R.st.tp|0, slot:R.slotOf(R.code), code:R.code}; }"
VIEW = "()=>{ const R=MG.run, o={}; Object.keys(R.R.peers).forEach(k=>{ const p=R.R.peers[k]; o[k]=[+p.x.toFixed(3), +p.z.toFixed(3), p.tp]; }); return o; }"

def pair_min(L):
    m = 1e9
    for i in range(len(L)):
        for j in range(i + 1, len(L)): m = min(m, math.hypot(L[i]["x"] - L[j]["x"], L[i]["z"] - L[j]["z"]))
    return round(m, 2)

async def grid_coop(br, ok, errs):
    fakefb.DB.clear()
    # 코드 순서를 일부러 섞음: 방장 MMMM1 이 먼저 서 있고, 나중에 들어온 BBBB2 가 자리 번호 0 → 0번 칸엔 방장이 있으니 다음 빈 칸으로
    who = [("토토", "MMMM1"), ("콩콩", "BBBB2"), ("젤리", "CCCC3")]
    cs = []; pgs = []
    for nk, cd in who:
        c, p = await mg_boot(br, nk, cd, errs); cs.append(c); pgs.append(p)
    A, B, C = pgs
    try:
        for x in pgs: await x.evaluate("()=>MG.enter('grid',{mode:'co'})")
        await A.wait_for_timeout(2500)
        for x in pgs: await x.evaluate("()=>{ renderer.render=()=>{}; }")   # 그리기 끔 (느린 swiftshader) — 계산·받기는 그대로
        await A.evaluate("()=>MG.run.mkRoom()"); await A.wait_for_timeout(1500)
        rid = None
        for _ in range(60):
            await B.evaluate("()=>MG.run.listRooms()"); await B.wait_for_timeout(500)
            rid = await B.evaluate("()=>{ const L=MG.run.R.rooms; return L && L.length ? L[0].id : null; }")
            if rid: break
        ok(bool(rid), f"방 목록에 방장 방 {rid}")
        if not rid: return
        await B.evaluate("(id)=>MG.run.joinRoom(id)", rid); await B.wait_for_timeout(2500)
        await C.evaluate("(id)=>MG.run.joinRoom(id)", rid); await C.wait_for_timeout(2000)
        # ── ④ 대기 바닥
        me = [await x.evaluate(MYPOS) for x in pgs]
        waitc = await A.evaluate("()=>MG.run.WAITC")
        cells = [m["q"] for m in me]
        ok(all(m["ph"] == "wait" for m in me) and len(set(cells)) == 3 and all(q in waitc for q in cells) and pair_min(me) >= 3.5,
           f"④ 대기 바닥 3명이 서로 다른 칸 (2칸씩 떨어진 줄) 칸 {cells} · 가장 가까운 둘 {pair_min(me)}m · 자리 번호 {[m['slot'] for m in me]}")
        ok(all(m["tp"] >= 1 for m in me), f"④ 대기 바닥으로 옮길 때 tp 올림 {[m['tp'] for m in me]}")
        # 거의 같이 들어와 같은 칸을 고른 경우 (들어온 뒤 8초 안): C 화면에 코드가 앞인 가짜 친구를 C 칸에 세움 → C 만 다음 빈 칸으로 (tp 올림) · 가짜 친구 지우면 끝
        r = await C.evaluate("""()=>{ const G=MG.run, R=G.R, D=R.d, P=G.P, x0=P.p.x, z0=P.p.z, tp0=G.st.tp, t=srvNow(), wt=Date.now()-(R.wqT||0);
            D.p.AAAA0={n:'포포', x:x0, z:z0, y:0, f:0, l:3, o:0, tp:1, t}; G.applyRoom(); const a=[+P.p.x.toFixed(2), +P.p.z.toFixed(2), G.st.tp-tp0, G.idxAt(P.p.x,P.p.z)];
            G.applyRoom(); a.push(G.st.tp-tp0); delete D.p.AAAA0; G.applyRoom(); a.push(Math.hypot(a[0]-x0, a[1]-z0)); a.push(wt); return a; }""")
        others = [m["q"] for m in me[:2]]
        ok(r[2] == 1 and r[4] == 1 and r[5] > 3.5 and r[3] in waitc and r[3] not in others,
           f"④ 같은 칸에 겹치면 코드가 뒤인 아이만 다음 빈 칸으로: 옮긴 거리 {r[5]:.2f}m · 새 칸 {r[3]} (A·B 칸 {others}) · tp +{r[2]} · 한 번 더 받아도 +{r[4]} (또 안 옮김) · 들어온 뒤 {r[6]/1000:.1f}초")
        # 걸어서 지나가는 친구는 안 밀어냄: B 화면에서 코드가 앞인 가짜 친구가 B 칸 가운데에서 0.4m 옆에 서도 (대기 칸 한가운데가 아님) B 는 그대로
        r = await B.evaluate("""()=>{ const G=MG.run, R=G.R, D=R.d, P=G.P, x0=P.p.x, z0=P.p.z, tp0=G.st.tp, t=srvNow(), wq=R.wq;
            if(!wq) return null; D.p.AAAA0={n:'포포', x:x0+.4, z:z0, y:0, f:0, l:3, o:0, tp:1, t}; G.applyRoom(); const a=[Math.hypot(P.p.x-x0, P.p.z-z0), G.st.tp-tp0]; delete D.p.AAAA0; G.applyRoom(); return a; }""")
        ok(r is not None and r[0] < 0.01 and r[1] == 0, f"④ 친구가 걸어서 내 칸 옆을 지나가면 안 옮겨짐 (옮긴 거리 · tp) {r}")
        await A.wait_for_timeout(1500)
        me = [await x.evaluate(MYPOS) for x in pgs]
        vw = [await x.evaluate(VIEW) for x in pgs]
        far = 0; seen = 0
        for i, v in enumerate(vw):
            for k, xy in v.items():
                j = [m["code"] for m in me].index(k) if k in [m["code"] for m in me] else -1
                if j < 0: continue
                seen += 1; far = max(far, math.hypot(xy[0] - me[j]["x"], xy[1] - me[j]["z"]))
        ok(seen == 6 and far < 0.3, f"④ 친구 화면에도 그 칸에 서 있음 (C 가 옮긴 뒤 · 보이는 친구 {seen}/6 · 어긋남 최대 {far:.2f}m)")
        # ── 시작 (진짜 10초 기다림 — 시계를 건너뛰면 잠깐 친구가 「오래됨」으로 빠져 자리 번호가 흔들림)
        await A.evaluate("()=>MG.run.startRoom()")
        st = False
        for _ in range(120):
            ph = [await x.evaluate("()=>MG.run && MG.run.st && MG.run.st.phase") for x in pgs]
            if ph == ["play"] * 3: st = True; break
            await A.wait_for_timeout(250)
        ok(st, f"③ 셋 다 게임 시작 {ph}")
        if not st: return
        me = [await x.evaluate(MYPOS) for x in pgs]
        cells = [m["q"] for m in me]
        ok(len(set(cells)) == 3 and all(m["c"] == 2 for m in me) and pair_min(me) >= 1.0 and len(set(m["slot"] for m in me)) == 3,
           f"③ 1판 시작 자리 겹침 0: 서로 다른 초록 칸 {cells} (칸 값 {[m['c'] for m in me]}) · 가장 가까운 둘 {pair_min(me)}m · 자리 번호 {[m['slot'] for m in me]}")
        # 판 넘김: 방장 A 가 남은 파란 칸을 0 으로 → 2.6초 뒤 모두 다음 판 = 각자 새 시작 칸으로 순간이동 · B·C 화면의 A 를 rAF 마다 기록
        #   순간이동이 꼭 생기게: A 를 다음 판 시작 칸에서 먼 1판 초록 칸에 미리 세워 둠 (걸어간 것처럼 · 친구 화면이 따라올 때까지 기다림)
        #   구경 뒤 다시: C 는 ❤️ 를 다 써서 구경 중 → 다음 판에 다시 들어올 때 tp 가 올라 친구 화면에도 바로 그 자리
        far = await A.evaluate("""()=>{ const G=MG.run, P=G.P, N=G.N, s1=G.plan(G.st.seed, 1, G.DFK), S=G.startCells(s1.G), q1=S[G.slotOf(G.code)%S.length], x1=G.cx(q1%N), z1=G.cx((q1-q1%N)/N);
            let best=null, bd=-1; G.st.pl.G.forEach(q=>{ if(G.cell[q]!==2) return; const x=G.cx(q%N), z=G.cx((q-q%N)/N), d=Math.hypot(x-x1, z-z1); if(d>bd){ bd=d; best=[x,z]; } });
            if(best) P.p.set(best[0], 0, best[1]); return [best, +bd.toFixed(2)]; }""")
        await C.evaluate("()=>{ const s=MG.run.st; s.lives=0; s.out=true; }")
        await A.wait_for_timeout(2500)
        acode = me[0]["code"]; ccode = me[2]["code"]
        vo = await A.evaluate("(k)=>{ const p=MG.run.R.peers[k]; return p ? !!p.o : null; }", ccode)
        ok(vo is True, f"③ 구경 중인 친구(C) = 방장 화면에서 구경 표시 {vo} · A 를 다음 판 시작 칸에서 {far[1]}m 떨어진 초록 칸에 세움")
        await A.evaluate("""()=>{ const R=MG.run, P=R.P; window.__A={st0:R.st.stage, log:[], stageT:null}; const f=()=>{ const t=Date.now(); __A.log.push([t, P.p.x, P.p.z]); if(R.st.stage!==__A.st0 && __A.stageT==null) __A.stageT=t; if(__A.log.length<4000) requestAnimationFrame(f); }; f(); }""")
        for x in (B, C):
            await x.evaluate("""(k)=>{ const R=MG.run; window.__V={log:[], tp:[]}; const f=()=>{ const pp=R.R.peers[k]; if(pp){ __V.log.push([Date.now(), pp.x, pp.z]); } if(__V.log.length<4000) requestAnimationFrame(f); }; f(); }""", acode)
        await A.wait_for_timeout(1200)
        await A.evaluate("()=>{ MG.run.st.blue=0; }")
        await A.wait_for_timeout(7000)
        la = await A.evaluate("()=>window.__A")
        ok(bool(la["stageT"]), f"③ 판이 넘어감 (방장이 다음 판) stageT={la['stageT']}")
        if la["stageT"]:
            T0 = la["stageT"]; AL = la["log"]
            pre = [p for p in AL if p[0] < T0 - 50]; old = pre[-1] if pre else AL[0]; fin = AL[-1]
            tele = math.hypot(fin[1] - old[1], fin[2] - old[2])
            for nm_, x in (("B", B), ("C", C)):
                lv = await x.evaluate("()=>window.__V.log")
                seg = [p for p in lv if T0 - 200 <= p[0] <= T0 + 4000]
                steps = [math.hypot(seg[i][1] - seg[i-1][1], seg[i][2] - seg[i-1][2]) for i in range(1, len(seg))]
                path = sum(steps); mx = max(steps or [0])
                mid = [p for p in seg if math.hypot(p[1] - old[1], p[2] - old[2]) > 0.5 and math.hypot(p[1] - fin[1], p[2] - fin[2]) > 0.5]
                aft = [p for p in seg if p[0] >= T0 + 1500]
                over = max([math.hypot(p[1] - fin[1], p[2] - fin[2]) for p in aft] or [0])
                ok(len(seg) > 60 and tele > 1.0 and not mid and path - mx <= 0.3 and over < 0.3,
                   f"③ 판 넘길 때 {nm_} 화면의 친구 미끄러짐 0: 진짜 옮겨짐 {tele:.2f}m · 그려진 길 {path:.2f}m (한 번에 {mx:.2f}m · 나머지 {path - mx:.2f}m) · 중간에 그려진 프레임 {len(mid)}/{len(seg)} · 1.5초 뒤 어긋남 최대 {over:.2f}m")
        me = [await x.evaluate(MYPOS) for x in pgs]
        cells = [m["q"] for m in me]
        ok(all(m["st"] == 1 for m in me) and len(set(cells)) == 3 and all(m["c"] == 2 for m in me) and pair_min(me) >= 1.0 and all(m["tp"] >= 3 for m in me),
           f"③ 2판 시작 자리 겹침 0: 서로 다른 초록 칸 {cells} · 가장 가까운 둘 {pair_min(me)}m · tp {[m['tp'] for m in me]}")
        co = await C.evaluate("()=>[MG.run.st.out, MG.run.st.lives]")
        vc = await A.evaluate("(k)=>{ const p=MG.run.R.peers[k]; return p ? [+p.x.toFixed(3), +p.z.toFixed(3), !!p.o, p.tp] : null; }", ccode)
        dc = math.hypot(vc[0] - me[2]["x"], vc[1] - me[2]["z"]) if vc else 99
        ok(co[0] is False and co[1] > 0 and vc and vc[2] is False and dc < 0.3 and vc[3] == me[2]["tp"],
           f"③ 구경 뒤 다시: C 가 다음 판에 다시 들어옴 [구경, ❤️] {co} · 방장 화면의 C = 그 자리 (어긋남 {dc:.2f}m · 구경 표시 {vc and vc[2]} · tp {vc and vc[3]}/{me[2]['tp']})")
        # ── ③ 받는 쪽 규칙 (방장 화면에서 가짜 친구 둘: 옛 버전 = tp 없음 · 새 버전 = tp 있음)
        r = await A.evaluate("""()=>{ const G=MG.run, R=G.R, D=R.d, t=srvNow(), nd=(x,o)=>Object.assign({n:'포포', x, z:0, y:0, f:0, l:3, o:0}, o);
            D.p.ZOLD8=nd(0,{t}); D.p.ZNEW9=nd(0,{t, tp:1}); G.applyRoom(); MG.step(1/60,false);
            D.p.ZOLD8=nd(6,{t:t+150}); D.p.ZNEW9=nd(6,{t:t+150, tp:2}); G.applyRoom(); MG.step(1/60,false);
            const a=[+R.peers.ZOLD8.x.toFixed(2), +R.peers.ZNEW9.x.toFixed(2), R.peers.ZNEW9.trk ? R.peers.ZNEW9.trk.b.length : -1];
            D.p.ZNEW9=nd(0,{t:t+100, tp:1}); G.applyRoom(); MG.step(1/60,false); a.push(+R.peers.ZNEW9.x.toFixed(2));
            delete D.p.ZOLD8; delete D.p.ZNEW9; G.applyRoom(); a.push(!!R.peers.ZOLD8 || !!R.peers.ZNEW9); return a; }""")
        ok(r[0] < 3 and abs(r[1] - 6) < 0.01 and r[2] == 1 and abs(r[3] - 6) < 0.01 and not r[4],
           f"③ 받는 쪽: tp 가 바뀐 친구 = 지난 자리 버리고 바로 6m (그린 자리 {r[1]} · 남은 자리 {r[2]}개) · tp 없는 옛 버전 친구 = 이어 그림 ({r[0]}m) · 순간이동 전 옛 자리가 늦게 옴 = 버림 ({r[3]}m)")
    finally:
        for x in pgs:
            try: await x.evaluate("()=>MG.exit()")
            except Exception: pass
        for c in cs:
            try: await c.close()
            except Exception: pass

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        if "1" in ONLY: await part1(br, ok, errs)
        if "2" in ONLY: await part2(br, ok, errs)
        if "3" in ONLY or "4" in ONLY: await grid_coop(br, ok, errs)
        await br.close()
    ok(not real_errs(errs), f"페이지 오류 없음 {real_errs(errs)[:3]}")
    print("\nALL OK" if not bad else f"\nBAD {len(bad)}"); sys.exit(1 if bad else 0)

if __name__ == "__main__": asyncio.run(main())
