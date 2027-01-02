# (v789) 🍔 변신 숨바꼭질 시험판 — proto/mg-hide.js
# 배치(막힌 길 없음) · 변신 · 들킴(하트 2) · 술래 편 되기 · 헛치기 · 세 판 끝까지 · 화면 겹침 · 나갔다 오기
import os, asyncio
os.environ["HY_REAL3D"] = "1"
from harness import *
from draw635 import boot
from playwright.async_api import async_playwright

BAD = []
def ck(n, ok, x=""):
    print(("OK  " if ok else "BAD ") + n, x)
    if not ok: BAD.append(n)

STEP = "window.S=(n)=>{ for(let i=0;i<n;i++) MG.step(1/30,false); }; window.till=(p,n)=>{ let i=0; while(MG.run.st.ph!==p && i++<(n||3000)) MG.step(1/30,false); return MG.run.st.ph===p; };"
LAY = """()=>{ const r=MG.run, W=r.W, GW=54, GH=36, bad=[]; document.querySelectorAll('.hdMn').forEach(e=>e.remove()); r.st.first='h';
 for(let s=0;s<60;s++){ r.st.seed=s*104729+17; r.st.round=s%3; r.newRound(); const b=r.blk, seen=new Uint8Array(b.length), q=[]; for(let k=0;k<3;k++){ const i=r.ci(-.8+k*.5,1.3); if(!b[i]){ q.push(i); seen[i]=1; break; } }
  while(q.length){ const i=q.pop(), x=i%GW, y=i/GW|0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,c])=>{ const X=x+a, Y=y+c; if(X<0||Y<0||X>=GW||Y>=GH) return; const j=Y*GW+X; if(!b[j]&&!seen[j]){ seen[j]=1; q.push(j); } }); }
  let un=0; for(let k=0;k<b.length;k++) if(!b[k]&&!seen[k]) un++; if(un) bad.push([s,un]); if(W.props.length<66) bad.push([s,'적음',W.props.length]); } return bad; }"""
OVER = """()=>{ const V=e=>{ const r=e.getBoundingClientRect(), c=getComputedStyle(e); return r.width>2 && c.display!=='none' && c.visibility!=='hidden' ? r : null; }; const q=['.mgX','.hdTm','.hdPl','.hdLo','.hdBt'].map(s=>[s,V(document.querySelector('#mgUI '+s))]).filter(x=>x[1]); const o=[]; for(let i=0;i<q.length;i++) for(let j=i+1;j<q.length;j++){ const a=q[i][1], b=q[j][1]; if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1) o.push(q[i][0]+' x '+q[j][0]); } const small=[...document.querySelectorAll('#mgUI .mgB,#mgUI .hdGo')].map(e=>V(e)).filter(r=>r&&(r.width<48||r.height<48)).length; const out=q.filter(([,r])=>r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1).map(x=>x[0]); return {o, small, out}; }"""

async def enter(pg, o=None):
    await pg.evaluate("(o)=>MG.enter('hide',o||{})", o)
    await pg.wait_for_function("MG.on && MG.run && MG.run.st && MG.run.st.ready", timeout=90000)

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, pg, errs = await boot(br, "포포", "HIDE7", vp={"width": 820, "height": 1180}, isle=False); pg.set_default_timeout(120000)
        pe = []; pg.on("pageerror", lambda e: pe.append(str(e)[:200]))
        await pg.goto(ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(1500)
        await pg.wait_for_function("window.MG && MG.GM && MG.GM.hide", timeout=60000)
        await pg.evaluate(STEP + "window.__w=[]; const w=console.warn; console.warn=(...a)=>{ __w.push((a.map(String).join(' ')+(a[0]==null?' @'+new Error().stack.split('\\n').slice(2,5).join('|'):'')).slice(0,400)); w(...a); }; 0;")
        await enter(pg)
        ck("① 메뉴 · 난이도 셋 · 시작 단추 둘", await pg.evaluate("document.querySelectorAll('.hdMn [data-df]').length===3 && document.querySelectorAll('.hdMn .hdGo').length===2"))
        b = await pg.evaluate(LAY); ck("② 배치 60가지: 못 가는 칸 없음 · 물건 66개 이상", not b, b[:4])
        # 숨는 쪽
        await pg.evaluate("()=>{ MG.run.st.seed=4242; MG.run.begin('h'); S(5); }")
        r = await pg.evaluate("""()=>{ const r=MG.run, m=r.me, p=r.W.props.find(q=>q.rm===3); const t=r.path(m.x,m.z,p.x,p.z), e=t[t.length-1]; m.x=e[0]; m.z=e[1]; S(3); MG.I.jumpP=1; S(1); const k=m.k; S(30); const y0=m.dg.position.y; MG.I.mx=.6; MG.I.my=.3; let hop=0; for(let i=0;i<20;i++){ S(1); hop=Math.max(hop,m.dg.position.y); } MG.I.mx=MG.I.my=0; S(20); return {k, vis:m.dg.visible&&!m.P.g.visible, y0, hop, y1:m.dg.position.y, eye:m.ey.visible}; }""")
        ck("③ 변신: 물건이 되고 가만히 = 안 뜀 · 움직이면 통통", bool(r["k"]) and r["vis"] and abs(r["y0"]) < .01 and r["hop"] > .05 and abs(r["y1"]) < .01, r)
        ck("④ 숨는 시간엔 술래가 안 보임", await pg.evaluate("MG.run.PL.filter(c=>c.team==='s').length===1 && MG.run.PL.filter(c=>c.team==='s').every(c=>!c.show)"))
        r = await pg.evaluate("""()=>{ const r=MG.run, m=r.me; till('seek'); m.x=0; m.z=4.5; r.st.evq=[]; const s=r.PL.find(c=>c.team==='s'); const hit=()=>{ s.x=m.x-1; s.z=m.z; s.face=Math.PI/2; s.cd=0; s.stun=0; s.en=6; s.swing=0; s.ai.path=null; s.ai.goal=null; s.ai.tgt=null; s.ai.wait=99; r.PL.forEach(c=>{ if(c!==s&&c!==m&&c.team==='h'){ c.x=-12; c.z=-8; } }); r.W.props.length && 0; r.swing(s); const A=r.aim; for(let i=0;i<14;i++) S(1); };
          const P=r.W.props.slice(); r.W.props.length=0; hit(); const a={hp:m.hp,k:m.k,boost:m.boost>0,team:m.team}; S(40); m.hp=1; m.inv=0; m.out=0; m.team='h'; hit(); const b={hp:m.hp,out:m.out>0,sc:s.sc}; hit(); b.sc2=s.sc; b.hp2=m.hp; S(60); const c={team:m.team,ham:getComputedStyle(document.querySelector('[data-b=bal]')).display!=='none',boo:getComputedStyle(document.querySelector('[data-b=jump]')).display==='none'}; P.forEach(p=>r.W.props.push(p)); return {a,b,c}; }""")
        ck("⑤ 처음 들킴 = 하트 1 · 풀림 · 빨라짐", r["a"]["hp"] == 1 and r["a"]["k"] == "" and r["a"]["boost"] and r["a"]["team"] == "h", r["a"])
        ck("⑥ 두 번째 = 술래 편 · 뿅망치 단추", r["b"]["hp"] == 0 and r["b"]["hp2"] == 0 and r["b"]["sc2"] == r["b"]["sc"] and r["c"]["team"] == "s" and r["c"]["ham"] and r["c"]["boo"], r)
        # 술래 쪽
        r = await pg.evaluate("""()=>{ const r=MG.run, m=r.me; r.begin('s'); S(4); const look=r.PL.filter(c=>!c.me).every(c=>!c.show); const d=till('dark'); S(3); const dk=document.querySelector('.hdDk').classList.contains('on'); till('seek'); S(2); const hid=r.PL.filter(c=>!c.me).every(c=>c.k && c.show); const same=r.PL.filter(c=>!c.me).every(c=>!c.ey.visible);
          const tag=r.PL.filter(c=>!c.me&&c.k).every(c=>c.tag.style.display==='none'); const p=r.W.props.find(q=>r.PL.every(c=>c.me||Math.hypot(c.x-q.x,c.z-q.z)>3) && !r.blk[r.ci(q.x-q.r-.5,q.z)]); m.x=p.x-p.r-.5; m.z=p.z; m.face=Math.PI/2; m.en=6; m.cd=m.stun=0; const A=r.aim(m); const e0=m.en; r.swing(m); S(8); return {look,d,dk,hid,same,tag,real:A&&!A.who,de:+(e0-m.en).toFixed(1)}; }""")
        ck("⑦ 술래: 외우기 → 눈 감기 → 다 변신해 있음 · 눈·이름표로 안 들킴", all(r[k] for k in ("look", "d", "dk", "hid", "same", "tag")), r)
        ck("⑧ 진짜 물건을 치면 망치 힘 한 칸", r["real"] and .7 < r["de"] <= 1, r["de"])
        # 특기 여섯 · 사건 셋 · 탈출 문 · 임무 · 도감
        r = await pg.evaluate("""()=>{ const r=MG.run, m=r.me, o={}; r.st.seed=777; r.begin('h'); S(3); till('seek'); S(2); const s=r.PL.find(c=>c.team==='s'); const KP=r.W.props.slice(); r.W.props.length=0; r.PL.forEach(c=>{ if(c!==m && c!==s){ c.x=-12; c.z=-4; c.ai.next=99; c.ai.booT=99; } }); r.st.evq=[];
          const put=(k,dx)=>{ m.hp=2; m.team='h'; m.out=m.inv=0; m.x=0; m.z=4.5; m.boost=0; r.disguise(m,k,true); m.pcd=0; s.x=dx; s.z=4.5; s.stun=0; s.dz=0; s.kv=0; s.dash=0; s.swing=0; s.cd=9; s.out=0; s.ai.tgt=null; s.ai.path=null; s.ai.goal=null; s.ai.wait=99; s.ai.sus={}; s.face=Math.PI; s.slipT=0; S(1); };
          put('donut',2.2); const d0=m.dn; MG.I.mx=1; MG.I.slideP=1; S(1); MG.I.mx=0; const x0=m.x; S(20); o.roll=m.x-x0>1.5 && m.dn>d0 && s.kv<7; S(40);
          put('chair',1.6); MG.I.slideP=1; S(6); const up=m.dg.position.y; S(20); o.slam=up>.6 && s.x>2;
          put('burger',3); MG.I.slideP=1; S(2); const f=r.W.pd[0]; s.x=f.x+.2; s.z=f.z; S(2); o.slip=f.t>0 && s.stun>0; f.t=0; f.m.visible=false; S(40);
          put('lamp',5); MG.I.slideP=1; S(20); o.dark=r.st.dkv>.9 && +r.H.nt.style.opacity>.9; r.st.dk=0; S(30); o.light=r.st.dkv===0;
          put('bucket',2); MG.I.slideP=1; S(12); o.push=s.x>3.4; S(30);
          put('gift',3); MG.I.slideP=1; S(1); const k=r.W.fk.find(q=>q.on); o.fake=!!k && k.k==='gift'; if(k){ const g=m.sc; m.x=-4; s.x=k.x+k.r+.6; s.z=k.z; s.face=-Math.PI/2; s.cd=0; s.en=6; s.stun=0; r.swing(s); S(7); o.fake2=!k.on && m.sc>g && s.en<5; }
          o.cd=m.pcd>0; KP.forEach(p=>r.W.props.push(p));
          r.evStart('dance'); const M=new THREE.Matrix4(), q=r.W.props[0]; S(5); const ys=[]; for(let i=0;i<12;i++){ S(1); r.W.inst[q.k].getMatrixAt(q.i,M); ys.push(M.elements[13]); } o.dance=Math.max(...ys)-Math.min(...ys)>.08; r.st.ev.t=.01; S(2); r.W.inst[q.k].getMatrixAt(q.i,M); const y1=M.elements[13]; S(5); r.W.inst[q.k].getMatrixAt(q.i,M); o.calm=Math.abs(M.elements[13]-y1)<1e-6 && !r.st.ev;
          r.evStart('candy'); S(90); o.candy=r.W.star.filter(x=>x.on).length>=4; r.st.ev=null;
          r.disguise(m,'cake',true); m.x=0; m.z=4; s.x=-12; s.z=-8; r.st.left=20.01; S(2); o.gate=!!r.st.gp && r.RM.GATE.length===4; const c0=m.sc; m.x=r.st.gp[0]; m.z=r.st.gp[1]; S(2); o.esc=m.team==='e' && m.sc-c0>=40 && getComputedStyle(r.H.bt).display==='none'; till('end'); o.end=true; o.book=Object.keys(r.BK).length>=6; return o; }""")
        ck("⑨ 특기 여섯 · 가짜 · 춤 · 별사탕 · 탈출 문 · 도감", all(r.values()), r)
        r = await pg.evaluate("""()=>{ const r=MG.run, m=r.me, o={}; r.begin('s'); S(4); till('seek'); S(2); r.st.evq=[]; const h=r.PL.find(c=>c.team==='h'); const KP=r.W.props.slice(); r.W.props.length=0; r.PL.forEach(c=>{ c.ai.next=99; c.ai.booT=99; c.ai.nerv=99; }); m.x=-2; m.z=4.5; h.x=1.3; h.z=4.5; h.pcd=99; m.face=Math.PI/2; m.en=6; MG.I.mx=1; MG.I.slideP=1; S(1); MG.I.mx=0; S(24); o.dash=h.hp===1 && m.sc>=15; o.cd=m.dcd>0; MG.I.fireP=1; S(2); o.ear=m.rcd>0; KP.forEach(p=>r.W.props.push(p)); return o; }""")
        ck("⑨ 술래: 돌진해서 맞힘 · 쫑긋", all(r.values()), r)
        # 세 판 끝까지
        r = await pg.evaluate("""async()=>{ const r=MG.run; r.st.auto=true; r.st.seed=99; r.begin('h'); const ro=[]; let n=0, last=''; while(r.st.ph!=='done' && n++<16000){ MG.step(1/30,false); const k=r.st.round+r.st.first; if(r.st.ph==='seek' && last!==r.st.round+''){ last=r.st.round+''; ro.push(r.me.team); } if(n%800===0) await new Promise(q=>setTimeout(q,0)); } return {ph:r.st.ph, rd:r.st.round, rows:document.querySelectorAll('#mgRes.on tr').length, nan:r.PL.some(c=>!isFinite(c.sc+c.x+c.z)), n}; }""")
        ck("⑨ 세 판 끝까지 → 결과 6줄", r["ph"] == "done" and r["rd"] == 2 and r["rows"] == 6 and not r["nan"], r)
        await pg.evaluate("document.querySelector('#mgRes .go').click()"); await pg.wait_for_function("MG.run && MG.run.st && MG.run.st.ready && MG.run.st.ph==='hide'", timeout=60000)
        ck("⑩ 한 판 더 = 바로 새 판", await pg.evaluate("MG.run.PL.every(c=>c.sc===0) && !document.querySelector('#mgRes.on')"))
        # 화면 세 크기 — 겹침
        for nm, w, h in (("폰", 390, 844), ("작은 폰", 360, 640), ("패드", 820, 1180), ("패드 가로", 1180, 820), ("폰 가로", 844, 390)):
            await pg.set_viewport_size({"width": w, "height": h}); await pg.wait_for_timeout(250)
            for role in ("h", "s"):
                await pg.evaluate("(r)=>{ MG.run.begin(r); S(6); if(r==='h'){ const m=MG.run.me; MG.run.disguise(m,'burger'); S(4); } }", role)
                o = await pg.evaluate(OVER); ck("⑪ %s · %s: 겹침·잘림 없음 · 단추 48 이상" % (nm, role), not o["o"] and not o["out"] and not o["small"], o if (o["o"] or o["out"] or o["small"]) else "")
        # 나갔다 오기
        G = []
        for i in range(4):
            await pg.evaluate("MG.exit()"); await pg.wait_for_timeout(900); G.append(await pg.evaluate("[renderer.info.memory.geometries, document.querySelectorAll('.hdTg,.hdMn,.hdDk').length, MG.on]"))
            await enter(pg); await pg.wait_for_timeout(300)
        ck("⑫ 나갔다 와도 안 쌓임", len({tuple(g) for g in G[1:]}) == 1 and G[-1][1] == 0 and not G[-1][2], G)
        w = await pg.evaluate("__w"); ck("⑬ 오류 · 경고 없음", not pe and not w, (pe + w)[:4])
        await br.close()
    print("실패 %d" % len(BAD)); sys.exit(1 if BAD else 0)

import sys
asyncio.run(main())
