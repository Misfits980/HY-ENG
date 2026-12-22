/* ═════════ 🟦 발판 게임 — 고유의 맛 그대로 다시 다듬은 시안 (2026-12-23)
   사용자: 「발판의 고유의맛은 버리지말자」 (12-22 의 방마다 다른 놀이 시안은 그만둠 — 외우기·노래·색칠은 다른 게임이라서)
   지금 발판과 똑같은 것: 🟦 파란 칸을 모두 밟으면 다음 판 · 🟥 빨강은 점프하거나 피하기 · 🟧 깜빡 = 곧 빨강 · 🟩 안전, 판이 갈수록 줄어듦 · 🟪 높은 벽은 틈으로 · 쉬움/보통/어려움 · 한 판 60초 · 빨강 무늬 9가지와 차례 (plan · hzAt 를 mg-grid.js 에서 그대로)
   그 안에서 더한 것: ① 파란 칸이 그림 모양 → 다 밟으면 그림이 켜짐(모으기) ② 이어 밟기 10번 = 번쩍 발(옆 칸까지 · 한 판에 한 번) ③ 빨강을 아슬하게 뛰어넘으면 「휙!」 + 이어 밟기가 안 끊김 ④ 5판마다 빨강 대장이 빨강을 직접 내리침 (이기는 법은 똑같이 파란 칸 다 밟기) */
(()=>{ if(typeof MG==="undefined" || typeof THREE==="undefined") return;
const V3=THREE.Vector3, N=12, NN=N*N, TS=1.62, HALF=N*TS/2, GRAV=24, JV=7.6, SPD=6.4, STAGE_T=60;
const C={off:0x4550a8, blue:0x2f8cff, green:0x2fd866, red:0xff2d55, hi:0xd23dff, warn:0xff9a3d, gold:0xffd23f, done:0x8c96dc, white:0xffffff};
const cx=i=>-HALF+TS*(i+.5), rnd=(a,b)=>a+Math.random()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const idxAt=(x,z)=>{ const i=Math.floor((x+HALF)/TS), j=Math.floor((z+HALF)/TS); return i<0||j<0||i>=N||j>=N?-1:j*N+i; };
/* 🖼 파란 칸 그림 — 12×12 글자 그림 (칸이 적은 것부터) */
const PAL_C={r:0xff4a6b,w:0xffffff,y:0xffd23f,k:0xfff6d8,s:0x63c8ff,o:0xff9f45,g:0x35c86a,p:0xff8fc4,c:0xffe2b8,b:0x7fd4ff,n:0xa9683c};
const PIC=(()=>{ const D={heart:["💗","하트","..........................rr....rr...r..r..r..r..r...rr...r..r........r...r......r.....r....r.......r..r.........rr............................."],
  candy:["🍭","지팡이 사탕","................rwwr.......r....r......w....w......r....r...........w...........r...........w...........r...........w...........r..............."],
  smile:["😊","웃는 얼굴","................yyyy......yy....yy...y........y..y.kk..kk.y..y........y..y.k....k.y..y..kkkk..y...yy....yy......yyyy............................"],
  fish:["🐟","물고기","........................................ssss...s..ss....s.ss.s.......s.s.s.k.....s.s.s.......s.s..ss....s.ss....ssss...s........................"],
  snow:["⛄","눈사람","....kkkk.......kkkkkk.......w..w.......wk.kw.......w.oow........w..w.......w.rr.w.....w...k..w....w...k..w.....w....w.......wwww................"],
  gift:["🎁","선물","................y..y.......y.yy.y....rrrrryrrrrr.r....y....r.rrrrryrrrrr..r...y...r...ryyyyyyyr...r...y...r...r...y...r...rrrryrrrr............."],
  flower:["🌸","꽃","....ppp........p...p.....ppp.y.ppp..p...yyy...p..ppp.y.ppp.....p.g.p........pgp..........g........gg.g.gg......gggg..........g.................."],
  house:["🏠","집",".....rr.........rrrr.......rr..rr.....rr....rr...rr......rr.rrrrrrrrrrrr..c......c....c.bb.n.c....c.bb.n.c....c....n.c....cccccccc.............."],
  cat:["🐱","고양이",".............o........o..oo......oo..o.oooooo.o..o........o..o.kk..kk.o..o.kk..kk.o..o...pp...o.w.o.k..k.o.w..o..kk..o.....oooooo..............."],
  tree:["🎄","크리스마스 트리",".....yy..........gg.........g..g.......gr..sg.....ggg..ggg.....g..y..g....gs....rg...gggg..gggg...g..r...g...gy....s..g.gggggggggggg....nnnn...."],
  rocket:["🚀","로켓",".....rr.........rrrr........w..w.......w.ss.w......w.ss.w......w....w.....rw....wr...rrw....wrr..r.wwwwww.r.....oyyo.........yy..........o......"],
  crown:["👑","왕관",".........................y...yy...y.yy..yyyy..yy.y..y..y..y..yy.y..y.yy..y.y....y.y..y..r..s..y..yyyyyyyyyy..y.r.s.r.y...yyyyyyyyyy............."],
  star:["⭐","별",".....yy..........yy.........y..y........y..y....yyyyy..yyyyy.y........y...y.k..k.y....y......y...y...yy...y..y.yy..yy.y..yy......yy............."],
  bolt:["⚡","번개","......yyy........yyy........yyy........yyy........yyyyyyy.........yyy........yyy........yyy........yyy.........yy.........yy..........y........."]}, o={}; Object.keys(D).forEach(k=>{ const [ic,nm,s]=D[k], px=new Array(NN); for(let q=0;q<NN;q++) if(s[q]!==".") px[q]=PAL_C[s[q]]; o[k]={k,ic,nm,px}; }); return o; })();
const PORD=["candy", "heart", "fish", "smile", "snow", "star", "flower", "rocket", "cat", "house", "tree", "crown", "gift"];
function RNG(seed){ let s=(seed>>>0)||0x9e3779b9; return ()=>{ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296; }; }
const mix=(a,b)=>{ let h=(a^0x45d9f3b)>>>0; h=Math.imul(h^(b+0x9e3779b9),0x85ebca6b)>>>0; h^=h>>>13; h=Math.imul(h,0xc2b2ae35)>>>0; return (h^(h>>>16))>>>0; };
const HZ_T=["🟥 줄 + ⭐ 금빛 칸","💓 심장 박동 고리","♟ 박자 스텝 (색 바꿔 밟기)","🎯 네 구역 룰렛","🌊 밀물이 밀려와요","🐍 뱀이 기어 다녀요","🌪 소용돌이 + 박자 스텝","🌊 밀물 + 🎯 룰렛 + 🌀","🔥 다 섞여요!"];
const SIG=[null,"pulse","checker","quad","flood","snake","spiral","flood",null];
const SPIRAL=(()=>{ const o=new Int16Array(N*N).fill(-1); let x0=0,y0=0,x1=N-1,y1=N-1,k=0; while(x0<=x1&&y0<=y1){ for(let i=x0;i<=x1;i++) o[y0*N+i]=k++; for(let j=y0+1;j<=y1;j++) o[j*N+x1]=k++; if(y1>y0) for(let i=x1-1;i>=x0;i--) o[y1*N+i]=k++; if(x1>x0) for(let j=y1-1;j>y0;j--) o[j*N+x0]=k++; x0++; y0++; x1--; y1--; } return o; })();
const DF={easy:{per:1.9, fl:.5, sp:.72, gap:1.45, hiAt:8, bandAt:5, g:4, goAt:6, goT:35, life:5, ic:"🐣", nm:"쉬움"}, normal:{per:1.5, fl:.6, sp:1, gap:1, hiAt:0, bandAt:0, g:0, goAt:3, goT:30, life:3, ic:"🙂", nm:"보통"}, hard:{per:1.2, fl:.68, sp:1.22, gap:.78, hiAt:0, bandAt:0, g:-1, goAt:2, goT:24, life:3, ic:"🔥", nm:"어려움"}};
function hEnd(H){ let e=0; for(const h of H){ const T=h.th||1; let d=h.w;
    if(h.k==="row"||h.k==="col"||h.k==="ring") d+=(N+2+T)/Math.max(.1,h.sp); else if(h.k==="blink"||h.k==="quad") d+=h.on; else if(h.k==="fan") d+=h.dur; else if(h.k==="checker") d+=h.n*h.per;
    else if(h.k==="flood"){ const F=Math.round(h.f*N); d+=2*F/Math.max(.1,h.sp)+h.hold; } else if(h.k==="snake") d+=(h.P.length+h.len)/Math.max(.1,h.sp); else if(h.k==="spiral") d+=N*N/h.rate+h.dur;
    e=Math.max(e, h.t0+d); } return e; }
function plan(seed, s, df){ const D=DF[df]||DF.normal; const R=RNG(mix(seed, s*7919+13)), ri=n=>Math.floor(R()*n), cell=new Uint8Array(N*N), G=[], boss=s%5===4, bn=Math.floor(s/5), sn=s-Math.floor((s+1)/5);   /* 5판마다 빨강 대장 · 나머지 판은 지금 발판의 차례 그대로 */
  const pic=PIC[boss?"bolt":PORD[Math.min(PORD.length-1, Math.min(sn,PORD.length-3)+ri(3))]];
  const put=(i,j)=>{ if(i>=0&&j>=0&&i<N&&j<N && !cell[j*N+i] && pic.px[j*N+i]==null){ cell[j*N+i]=2; G.push(j*N+i); } };
  const th=Math.min(sn, 8), M=N-1, c0=Math.floor(N/2);
  if(boss){ [[0,N-2],[N-2,N-2]].forEach(([a,b])=>{ put(a,b); put(a+1,b); put(a,b+1); put(a+1,b+1); }); }
  else if(th===0){ [[0,0],[N-2,0],[0,N-2],[N-2,N-2]].forEach(([a,b])=>{ put(a,b); put(a+1,b); put(a,b+1); put(a+1,b+1); }); put(c0-1,c0-1); put(c0,c0); put(c0-1,c0); put(c0,c0-1); }
  else if(th===1){ [[c0-1,c0-1],[c0,c0-1],[c0-1,c0],[c0,c0],[c0-2,c0-1],[c0+1,c0],[c0-1,c0-2],[c0,c0+1]].forEach(([a,b])=>put(a,b)); put(0,0); put(M,M); }
  else if(th===2){ for(let j=c0-2;j<=c0+1;j++){ put(0,j); put(M,j); } }
  else if(th===3){ let k=0, g=0; while(k<3 && g++<99){ const a=1+ri(N-3), b=1+ri(N-3); if([0,1].some(x=>[0,1].some(y=>cell[(b+y)*N+a+x]))) continue; put(a,b); put(a+1,b); put(a,b+1); put(a+1,b+1); k++; } }
  else if(th===4){ for(let i=1;i<N;i+=3){ put(i,i); put(M-i,i); } }
  else { const n=[0,0,0,0,0,6,5,4,3][th]-(s>8?Math.min(1,Math.floor((s-8)/2)):0); let g=0; while(G.length<Math.max(2,n) && g++<199) put(1+ri(N-2), 1+ri(N-2)); }
  { const need=[16,10,8,12,8,6,5,4,3][th]; let g=0; if(!boss) while(G.length<need && g++<400) put(ri(N), ri(N)); }   /* 그림 자리와 겹쳐 못 놓은 초록은 빈 곳으로 */
  if(D.g>0){ let g=0; const n0=G.length; while(G.length<n0+D.g && g++<199) put(ri(N), ri(N)); } else if(D.g<0 && G.length>3){ for(let z=0;z<-D.g;z++){ const q=G.pop(); cell[q]=0; } }
  let k=0; for(let q=0;q<N*N;q++) if(pic.px[q]!=null && !cell[q]){ cell[q]=1; k++; }   /* 파란 칸 = 그림 모양 */
  { const nx=boss?14:6+Math.min(16,sn*3); let g=0, n=0; while(n<nx && g++<900){ const q=ri(N*N), x=q%N, z=(q/N)|0; if(cell[q]) continue; let near=0; for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ const u=x+a, v=z+b; if(u>=0&&v>=0&&u<N&&v<N && cell[v*N+u]===1) near++; } if(near>(g>500?3:1)) continue; cell[q]=1; k++; n++; } }   /* + 여기저기 흩어진 파란 칸 (지금 발판처럼 빨강 사이를 가로질러 다니게) */
  /* 🟩 판 중간에 절반 꺼짐 (4판부터) */
  const GO=!boss && s>=D.goAt && G.length>2 ? {t:D.goT, L:G.filter((q,i)=>i%2===1)} : null;
  /* 빨강 시간표 (판 시작 뒤 초) */
  const PAL=[["row","col"],["ring","row","col","pulse"],["spin","row","col","checker"],["band","blink","row","quad"],["fan","ring","row","flood"],["wall","band","col","snake"],["hfan","band","row","checker","spiral"],["wall","fan","fan2","band","quad","flood"],["row","col","ring","blink","cross","spin","band","wall","fan","hfan","fan2","row2","pulse","checker","quad","flood","snake","spiral"]][th];
  const sp=Math.min(3.8, 1.7+sn*.2)*D.sp*.87,   /* 바닥이 14 → 12칸이라 건너오는 시간이 같게 */ w=Math.max(.75, 1.25-s*.05), H=[]; let t=2.6;
  const C=()=>[c0-.5+(R()-.5)*3, c0-.5+(R()-.5)*3];
  let first=SIG[th]; const GD=[];
  for(let gt=7+ri(5); gt<STAGE_T-4; gt+=11+ri(8)){ let q=ri(N*N), g=0; while(cell[q] && g++<40) q=ri(N*N); GD.push({t0:gt, q, dur:5}); }   /* ⭐ 금빛 칸 */
  if(boss){ const v=(1+bn*.12)*D.sp; let n=0; while(t<STAGE_T){ const m=n%5; if(m===0||m===2){ const c=ri(N-2); H.push({t0:t,k:"slam",s:c<N/2-1?0:1,c,w:1.25/Math.min(1.25,v),on:.4}); if(n>4||bn>0){ const c2=(c+4+ri(3))%(N-2); H.push({t0:t+.25,k:"slam",s:c<N/2-1?1:0,c:c2,w:1.25/Math.min(1.25,v),on:.4}); } t+=2.5*D.gap; }
      else if(m===1){ H.push({t0:t,k:"row",dir:1,sp:4.1*v,w:.9,th:1}); if(n>5) H.push({t0:t+1.4,k:"row",dir:1,sp:4.4*v,w:.6,th:1}); t+=3*D.gap; } else if(m===3){ H.push({t0:t,k:"ring",ci:N/2-1+ri(2),cj:2+ri(4),sp:3.6*v,w:1,th:1}); t+=2.7*D.gap; } else { H.push({t0:t,k:"fan",cx:(N-1)/2,cz:(N-1)/2,nb:bn>0?3:2,a:R()*6.28,sp:(R()<.5?-1:1)*.95*v,len:N*.6,dur:4.4,w:1.1}); t+=6*D.gap; } n++; } }
  while(t<STAGE_T){ const kd=first||PAL[ri(PAL.length)]; first=null; let gap=0, xt=0;
    if(kd==="pulse"){ const ci=2+ri(N-4), cj=2+ri(N-4); for(let r=0;r<3;r++) H.push({t0:t+r*1.15, k:"ring", ci, cj, sp:sp*.9, w:r?0:w+.3, th:1, sig:r?0:"pulse"}); xt=2; }
    else if(kd==="checker"){ t=Math.max(t, hEnd(H)+.4); H.push({t0:t, k:"checker", w:w+.6, per:D.per, n:6+Math.min(4,s), p0:ri(2), sig:"checker"}); xt=(6+Math.min(4,s))*D.per; }
    else if(kd==="quad"){ H.push({t0:t, k:"quad", w:2.3, on:2, safe:ri(4), sig:"quad"}); xt=3; }
    else if(kd==="flood"){ H.push({t0:t, k:"flood", w:1.8, side:ri(4), f:D.fl+(s>=8?.1:0), sp:sp*1.15, hold:2.2, sig:"flood"}); xt=5; }
    else if(kd==="snake"){ const P=[]; let x=ri(N), z=0, dx=0, dz=1; if(R()<.5){ z=ri(N); x=0; dx=1; dz=0; } for(let k2=0;k2<48;k2++){ P.push(z*N+x); if(R()<.28){ const tn=R()<.5?1:-1; const ndx=-dz*tn, ndz=dx*tn; dx=ndx; dz=ndz; } let nx=x+dx, nz=z+dz; if(nx<0||nz<0||nx>=N||nz>=N){ dx=-dx; dz=-dz; nx=x+dx; nz=z+dz; } x=nx; z=nz; }
      H.push({t0:t, k:"snake", w:w+.4, P, len:6+Math.min(4,s>>1), sp:sp*1.6, sig:"snake"}); xt=6; }
    else if(kd==="spiral"){ H.push({t0:t, k:"spiral", w:w+.5, rate:26*D.sp+s, dur:1.1, sig:"spiral"}); xt=5; }
    if(kd==="row"||kd==="col"){ H.push({t0:t, k:kd, dir:R()<.5?1:-1, sp, w, th:1}); }
    else if(kd==="band"){ H.push({t0:t, k:R()<.5?"row":"col", dir:R()<.5?1:-1, sp:sp*.75, w:w+.2, th:s<D.bandAt?1:s>=7?3:2}); }   /* 굵은 줄 = 점프로 못 넘음 */
    else if(kd==="wall"){ const g=1+ri(N-4); H.push({t0:t, k:R()<.5?"row":"col", dir:R()<.5?1:-1, sp:sp*.62, w:w+.35, th:1, hi:s>=D.hiAt?1:0, gap:[g,g+2]}); gap=1; }   /* 🟪 높은 벽 + 틈 3칸 */
    else if(kd==="row2"){ H.push({t0:t, k:"row", dir:1, sp, w, th:1}); H.push({t0:t, k:"row", dir:-1, sp, w, th:1}); }
    else if(kd==="cross"){ H.push({t0:t, k:"row", dir:1, sp:sp*.9, w, th:1}); H.push({t0:t, k:"col", dir:-1, sp:sp*.9, w, th:1}); }
    else if(kd==="ring"){ H.push({t0:t, k:"ring", ci:1+ri(N-2), cj:1+ri(N-2), sp:sp*.85, w, th:s>=5?2:1}); }
    else if(kd==="blink"){ const L=[]; const n=Math.min(36, 10+s*3); for(let q=0;q<n;q++){ const z=ri(N*N); if(cell[z]!==2) L.push(z); } H.push({t0:t, k:"blink", L, w:w+.25, on:1.3}); }
    else if(kd==="spin"){ const [x,z]=C(); H.push({t0:t, k:"fan", cx:x, cz:z, nb:2, a:R()*6.28, sp:(R()<.5?-1:1)*(.9+s*.05), len:N*.62, dur:6.5, w}); }
    else if(kd==="fan"||kd==="hfan"||kd==="fan2"){ const nb=s>=6?4:3, d=(R()<.5?-1:1); const one=(x,z,dd)=>H.push({t0:t, k:"fan", cx:x, cz:z, nb, a:R()*6.28, sp:dd*(.75+s*.045), len:kd==="fan2"?N*.34:N*.55, dur:8, w:w+.3, hi:kd==="hfan" && s>=D.hiAt?1:0});
      if(kd==="fan2"){ one(N*.27,N*.27,d); one(N*.73-1,N*.73-1,-d); } else { const [x,z]=C(); one(x,z,d); } }
    t+=Math.max(1.6, 4.4-sn*.3)*D.gap*1.12+(kd.indexOf("fan")>=0||kd==="spin"?3.5:0)+(gap?1:0)+(kd==="checker"?xt:xt*.6)+R()*.5; }   /* (v736) 박자 스텝 동안엔 다른 빨강이 겹치지 않게 */
  H.forEach(h=>{ if(!h.sig && h.w>0){ h.sig=h.hi?"wall":h.k==="fan"?"fan":(h.th||1)>1?"band":0; } });
  return {cell, G, H, GO, GD, blue:k, th, boss, bn, pic, say:s?HZ_T[th]:"파란 칸을 모두 밟아요"}; }
function hzAt(H, el, cell, red, warn, hi, wl, wo){ red.fill(0); warn.fill(0); if(hi) hi.fill(0); if(wl) wl.fill(0);
  const R1=(q,h)=>{ red[q]=1; if(h.hi && hi) hi[q]=1; };
  for(const h of H){ const t=el-h.t0; if(t<0) continue; const wu=t<h.w, u=t-h.w;
    if(h.k==="row"||h.k==="col"){ const T=h.th||1, pos=h.dir>0 ? -.5+u*h.sp : N-.5-u*h.sp; if(!wu && (pos<-1.5-T||pos>N+.5+T)) continue; const e=h.dir>0?0:N-1, g=h.gap;
      for(let a=0;a<N;a++){ if(g && a>=g[0] && a<=g[1]) continue; if(wu){ warn[h.k==="row"?e*N+a:a*N+e]=1; continue; }
        for(let z=0;z<T;z++){ const b=Math.round(pos)-h.dir*z; if(b<0||b>=N) continue; const q=h.k==="row"?b*N+a:a*N+b; R1(q, h); if(h.hi && wl){ wl[q]=h.k==="row"?2:1; if(wo) wo[q]=(pos-Math.round(pos))*TS; } } } }
    else if(h.k==="ring"){ const r=-.5+u*h.sp, T=h.th||1; if(!wu && r>N+1+T) continue; for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const d=Math.max(Math.abs(i-h.ci),Math.abs(j-h.cj)); if(wu){ if(d===0) warn[j*N+i]=1; } else if(d<=r+.5 && d>r-T+.5) R1(j*N+i, h); } }
    else if(h.k==="slam"){ if(!wu && u>h.on) continue; for(let j=0;j<N;j++) for(let a=0;a<3;a++){ const q=j*N+h.c+a; if(wu) warn[q]=1; else red[q]=1; } }   /* 대장 손바닥 = 세 줄 */
    else if(h.k==="blink"){ if(t>h.w+h.on) continue; h.L.forEach(id=>{ if(wu) warn[id]=1; else R1(id, h); }); }
    else if(h.k==="checker"){ const b=wu?-1:Math.floor(u/h.per); if(b>=h.n) continue; for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const par=(i+j)%2;
        if(wu){ if(par===h.p0) warn[j*N+i]=1; continue; } const pr=(b+h.p0)%2, ph=u-b*h.per, on=h.per*.5; if(par===pr){ if(ph<on) R1(j*N+i, h); } else if(ph>=on && b+1<h.n) warn[j*N+i]=1; } }
    /* (v736) 사용자: 「박자 형식 격자는 살 틈이 없어」 — 예전엔 빨간 반쪽이 박자 내내 켜져 있다가 바로 반대쪽으로 바뀌어서, 옮겨 갈 칸이 늘 빨강(점프 말고는 못 삶)
       → 박자 앞 반 = 빨강 · 뒤 반 = 다 꺼지고 다음 빨강이 주황으로 깜빡 (그동안 방금 꺼진 칸으로 콩) · 박자도 느리게(쉬움 1.9 · 보통 1.5 · 어려움 1.2초) */
    else if(h.k==="quad"){ if(!wu && u>h.on) continue; const hf=N/2; for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const qd=(i>=hf?1:0)+(j>=hf?2:0); if(qd===h.safe) continue; if(wu){ if(t>h.w*.35) warn[j*N+i]=1; } else R1(j*N+i, h); } }
    else if(h.k==="flood"){ const F=Math.round(h.f*N), fr=Math.min(F, u*h.sp), bk=Math.max(0, (u-F/h.sp-h.hold)*h.sp); if(!wu && bk>=F) continue;
      for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const a=h.side===0?i:h.side===1?N-1-i:h.side===2?j:N-1-j; if(a>=F) continue; if(wu) warn[j*N+i]=1; else if(a<fr && a>=bk) R1(j*N+i, h); } }
    else if(h.k==="snake"){ const P=h.P; if(wu){ warn[P[0]]=1; warn[P[1]]=1; continue; } const ix=Math.floor(u*h.sp); if(ix-h.len>=P.length) continue; for(let k=Math.max(0,ix-h.len+1);k<=Math.min(ix,P.length-1);k++) R1(P[k], h); }
    else if(h.k==="spiral"){ if(wu){ for(let q=0;q<N*N;q++) if(SPIRAL[q]<N*4-4) warn[q]=1; continue; } if(u>N*N/h.rate+h.dur) continue; for(let q=0;q<N*N;q++){ const tt=u-SPIRAL[q]/h.rate; if(tt>=0 && tt<h.dur) R1(q, h); } }
    else if(h.k==="fan"){ if(t>h.w+h.dur) continue; const a0=h.a+(wu?0:h.sp*u);
      for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const x=i-h.cx, z=j-h.cz, r=Math.hypot(x,z); if(r>h.len+.3) continue;
        for(let b=0;b<h.nb;b++){ const a=a0+b*Math.PI*2/h.nb, ca=Math.cos(a), sa=Math.sin(a), along=x*ca+z*sa, perp=Math.abs(-x*sa+z*ca); if(along>-.4 && perp<.62){ if(wu) warn[j*N+i]=1; else R1(j*N+i, h); break; } }
        if(r<.75){ if(wu) warn[j*N+i]=1; else R1(j*N+i, h); } } } }
  for(let q=0;q<N*N;q++) if(cell[q]===2){ red[q]=0; warn[q]=0; if(hi) hi[q]=0; if(wl) wl[q]=0; } }


function css(){ if(document.getElementById("flCss")) return; const s=document.createElement("style"); s.id="flCss"; s.textContent=`
#mgUI .flTop{position:absolute;left:0;right:0;top:calc(8px + env(safe-area-inset-top));padding:0 10px 0 104px;display:flex;flex-direction:column;align-items:center;gap:7px;pointer-events:none}
#mgUI .flRow{display:flex;gap:7px;align-items:center;justify-content:center;flex-wrap:wrap}
#mgUI .flP{background:#fff9ee;color:#4a3228;border:2.5px solid #4A2E1F;border-radius:999px;box-shadow:0 4px 0 rgba(74,46,31,.45);padding:2px 11px;font-size:17px;min-height:32px;display:flex;align-items:center;gap:5px;white-space:nowrap}
#mgUI .flHt{display:flex;gap:1px} #mgUI .flHt>*{width:22px;height:22px} #mgUI .flHt .x{filter:grayscale(1) brightness(1.5);opacity:.5} #mgUI .flHt .pop{animation:flPop .45s}
@keyframes flPop{35%{transform:scale(1.7) rotate(-14deg)}}
#mgUI .flWay{display:flex;align-items:center;gap:0} #mgUI .flWay i{width:26px;height:26px;border-radius:50%;background:#262b63;border:2.5px solid #7f8ae0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:14px;color:#cfd6ff} #mgUI .flWay u{width:9px;height:4px;background:#7f8ae0}
#mgUI .flWay i.ok{background:#2fd866;border-color:#fff;color:#fff} #mgUI .flWay i.on{background:#ffd23f;border-color:#fff;color:#4a3228;transform:scale(1.22);box-shadow:0 0 12px rgba(255,210,63,.8)}
#mgUI .flGoal{position:relative;width:min(300px,calc(100vw - 222px));height:30px;border-radius:999px;background:#1a1d4e;border:2.5px solid #4A2E1F;box-shadow:0 0 0 2px #fff,0 4px 0 2px rgba(74,46,31,.35);overflow:hidden}
#mgUI .flGoal i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#6fb8ff,#2f8cff);transition:width .18s} #mgUI .flGoal.g i{background:linear-gradient(#ffe37a,#ffb52e)} #mgUI .flGoal.r i{background:linear-gradient(#ff8098,#ff2d55)}
#mgUI .flGoal i.b2{background:#ffb52e;left:auto} #mgUI .flGoal i.b3{background:#ff6ec7;left:auto}
#mgUI .flGoal b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:400;color:#fff;font-size:16px;-webkit-text-stroke:4px #0D0F33;paint-order:stroke fill}
#mgUI .flTm b{font-family:var(--en);font-weight:900;font-size:19px;min-width:22px;text-align:center} #mgUI .flTm.low{background:#ff5a4e;color:#fff}
#mgUI .flSc b,#mgUI .flSg b{font-weight:400}
#mgUI .flCb{position:absolute;left:50%;top:calc(118px + env(safe-area-inset-top));transform:translateX(-50%) rotate(-3deg);font-size:26px;color:#ffe14d;-webkit-text-stroke:6px #0D0F33;paint-order:stroke fill;pointer-events:none;opacity:0;transition:opacity .2s;white-space:nowrap}
#mgUI .flCb small{display:none} #mgUI .flCb.fire{font-size:30px;text-align:center;margin-top:-5px} #mgUI .flCb.fire small{display:block;width:max-content;margin:21px auto 0;background:#fff9ee;color:#4a3228;-webkit-text-stroke:0;border:2.5px solid #4A2E1F;border-radius:999px;padding:2px 12px;font-size:15px;line-height:1.4}
#mgUI .flFire{position:absolute;left:50%;top:calc(156px + env(safe-area-inset-top));transform:translateX(-50%);width:130px;height:12px;border-radius:8px;background:#1a1d4e;border:2.5px solid #fff;overflow:hidden;opacity:0;transition:opacity .2s} #mgUI .flFire i{display:block;height:100%;background:linear-gradient(90deg,#9fe8ff,#ffe14d)}
#mgUI .flSh{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(30,24,60,.55);padding:16px;pointer-events:auto} #mgUI .flSh>div{background:#fff9ee;color:#4a3228;border:2.5px solid #e2c49a;border-radius:24px;box-shadow:0 7px 0 rgba(90,55,30,.35);padding:14px 16px;width:min(100%,420px);max-height:100%;overflow:auto;font-size:16px;line-height:1.45}
#mgUI .flSh h4{margin:0 0 10px;font-size:23px;font-weight:400;text-align:center} #mgUI .flSh p{margin:0 0 9px;display:flex;gap:10px;align-items:center} #mgUI .flSh p.c{justify-content:center;text-align:center;margin-top:10px} #mgUI .flSh p i{flex:none;width:34px;height:34px;border-radius:9px;border:2.5px solid #4A2E1F;display:flex;align-items:center;justify-content:center;font-style:normal}
#mgUI .flSh .gr{display:grid;grid-template-columns:repeat(4,1fr);gap:9px} #mgUI .flSh .gr span{background:#262b63;border-radius:14px;padding:8px 4px 5px;display:flex;flex-direction:column;align-items:center;gap:3px} #mgUI .flSh .gr span.no{background:#e9e3f4} #mgUI .flSh .gr canvas{width:52px;height:52px} #mgUI .flSh .gr small{font-size:12px;color:#fff;text-align:center;line-height:1.15} #mgUI .flSh .gr .no small{color:#9a90b0} #mgUI .flSh .paBtn{display:block;margin:12px auto 0;font-size:19px;padding:8px 28px;min-height:48px}
#mgUI .flHurt{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center, rgba(255,45,85,0) 40%, rgba(255,45,85,.6) 100%);opacity:0;transition:opacity .15s}
#mgUI .flBig{position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);text-align:center;pointer-events:none;opacity:0;transition:opacity .22s;width:94vw}
#mgUI .flBig.top{top:21%} #mgUI .flBig canvas{width:64px;height:64px;filter:drop-shadow(0 2px 0 #0D0F33) drop-shadow(0 0 5px rgba(13,15,51,.7))} #mgUI .flBig.on{opacity:1} #mgUI .flBig .i{font-size:58px;line-height:1} #mgUI .flBig .t{font-size:46px;color:#ffd860;-webkit-text-stroke:9px #0D0F33;paint-order:stroke fill;transform:rotate(-3deg);line-height:1.15} #mgUI .flBig .s{display:inline-block;margin-top:6px;background:#fff9ee;color:#4a3228;border:2.5px solid #4A2E1F;border-radius:999px;padding:4px 16px;font-size:18px}
#mgUI .flBig.on.hit .t{animation:flHit .4s cubic-bezier(.34,1.56,.64,1)} @keyframes flHit{from{transform:rotate(-3deg) scale(2.1)}}
#mgUI .flBig .st{display:flex;gap:6px;justify-content:center;margin-top:4px} #mgUI .flBig .st>*{width:52px;height:52px} #mgUI .flBig .st .x{filter:grayscale(1) brightness(.8);opacity:.6}
#mgUI .flF{position:absolute;transform:translate(-50%,-50%);font-family:var(--kr);font-size:24px;color:#fff;-webkit-text-stroke:5px #0D0F33;paint-order:stroke fill;pointer-events:none;animation:flF .8s ease-out forwards;white-space:nowrap;z-index:3} #mgUI .flF.g{color:#ffe14d;font-size:32px} #mgUI .flF.r{color:#ff8a9c;font-size:28px}
@keyframes flF{0%{transform:translate(-50%,-50%) scale(.5)}20%{transform:translate(-50%,-90%) scale(1.2)}100%{transform:translate(-50%,-240%) scale(1);opacity:0}}
#mgUI .mgB[data-b=jump]{right:max(22px,calc(env(safe-area-inset-right) + 14px));bottom:calc(36px + env(safe-area-inset-bottom));width:108px;height:108px;font-size:21px;font-family:var(--kr);background:linear-gradient(#ffd87a,#f0a33a);color:#5a3208;border:4px solid #4A2E1F;box-shadow:0 0 0 4px #fff,inset 0 -9px 0 rgba(74,46,31,.14),0 7px 0 4px rgba(74,46,31,.4);opacity:.94}
#mgUI .mgB[data-b=jump].dn{transform:translateY(5px) scale(.96)} #mgUI .mgB[data-b=jump] small{width:38px;height:38px;margin:-4px 0 0;order:-1;opacity:1} #mgUI .mgB[data-b=jump] small svg{width:100%;height:100%;display:block}
#mgUI.flMenu .mgB,#mgUI.flMenu .mgJoy,#mgUI.flMenu .mgJoyH,#mgUI.flMenu .flTop,#mgUI.flMenu .flBig{display:none!important}
#mgUI .flSkip{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%)}
@media (min-width:700px) and (min-height:900px),(min-width:1000px) and (min-height:700px){ #mgUI .flTop{zoom:1.4;padding-left:84px;padding-right:84px} #mgUI .flBig{zoom:1.5} #mgUI .flCb,#mgUI .flFire,#mgUI .flSh>div{zoom:1.35} #mgUI .mgB[data-b=jump]{width:140px;height:140px;font-size:32px} #mgUI .flF{font-size:34px} }
@media (orientation:landscape) and (max-height:520px){ #mgUI .flTop{flex-direction:row;justify-content:center;gap:8px} #mgUI .flGoal{width:200px} #mgUI .flCb{top:58px;left:22%} #mgUI .flFire{top:96px;left:22%} #mgUI .flBig .i{display:none} #mgUI .flBig .t{font-size:34px} #mgUI .flBig .s{font-size:15px} }
@media (orientation:landscape) and (min-height:521px){ #mgUI .flCb{left:14%} #mgUI .flFire{left:14%} #mgUI .flBig.top{top:25%} #mgUI .flBig canvas{display:none} }
@media (prefers-reduced-motion:reduce){ #mgUI .flBig.on.hit .t,#mgUI .flHt .pop{animation:none} }`; document.head.appendChild(s); }

function start(api){
  const MENU=!api.opt.mode, REDU=!!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  if(MENU) api.menu=true; try{ PUI.css(); }catch(e){} css();
  const scene=new THREE.Scene(); scene.fog=new THREE.Fog(0x5a49c4, 70, 150); const disp=[];
  { const cv=document.createElement("canvas"); cv.width=4; cv.height=256; const g=cv.getContext("2d"), gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,"#2b2a80"); gr.addColorStop(.45,"#5a49c4"); gr.addColorStop(.78,"#a06be0"); gr.addColorStop(1,"#f0a0d8"); g.fillStyle=gr; g.fillRect(0,0,4,256); const tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; scene.background=tx; disp.push(tx); }
  const cam=new THREE.PerspectiveCamera(42, 1, .3, 220);
  scene.add(new THREE.HemisphereLight(0xe6ebff, 0x3a3470, .78)); const sun=new THREE.DirectionalLight(0xffffff, .9); sun.position.set(-7,22,11); scene.add(sun); scene.add(sun.target);
  if(!api.low){ sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); const c=sun.shadow.camera; c.left=c.bottom=-13; c.right=c.top=13; c.near=1; c.far=55; sun.shadow.bias=-0.001; }
  const toon=m=>{ try{ TOON.mat(m); }catch(e){} return m; }, mat=(c,o)=>toon(new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:.85}, o||{}))), glowM=c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).convertSRGBToLinear()});
  const add=(G,g,m,x,y,z)=>{ const o=new THREE.Mesh(g,m); o.position.set(x||0,y||0,z||0); G.add(o); disp.push(g); return o; };
  const rb=(w,h,d,r)=>{ try{ return rbox(w,h,d,r||.1).clone(); }catch(e){ return new THREE.BoxGeometry(w,h,d); } };

  /* ── 무대: 떠 있는 네온 놀이방 ── */
  const W=N*TS+1.6, M1=mat(0x5560cf), M2=mat(0x2b3080), M3=mat(0x7f8bf0), NE=[glowM(0x7fe0ff), glowM(0xff6bd6), glowM(0xffd23f)];
  const SLAB=new THREE.Group(); scene.add(SLAB); add(SLAB, rb(W-.6,1.3,W-.6,.3), M2, 0,-1.0,0); add(SLAB, rb(W-3,1.4,W-3,.5), M2, 0,-2.3,0);
  [[0,W/2-.35,W,.7],[0,-W/2+.35,W,.7],[W/2-.35,0,.7,W],[-W/2+.35,0,.7,W]].forEach(([x,z,w,d])=>{ add(scene, rb(w,1.5,d,.3), M1, x,-.86,z); add(scene, rb(w+.3,.45,d+.3,.2), M3, x,-1.5,z); });
  [[0,W/2-.28,W-.5,.12],[0,-W/2+.28,W-.5,.12],[W/2-.28,0,.12,W-.5],[-W/2+.28,0,.12,W-.5]].forEach(([x,z,w,d],i)=>add(scene, new THREE.BoxGeometry(w,.12,d), NE[i%2], x,-.06,z));
  /* 뒤 무대 (대장이 서는 곳) · 양옆 스피커 · 별 */
  add(scene, rb(W*.86,1.2,5,.35), M3, 0,-.7,-W/2-2.9); add(scene, new THREE.BoxGeometry(W*.82,.1,.12), NE[1], 0,-.02,-W/2-.52);
  [-1,1].forEach(s=>{ const G=new THREE.Group(); G.position.set(s*(W/2-.4),0,-W/2-2.6); scene.add(G); add(G, rb(2.6,5.4,2.2,.3), M2, 0,2.4,0); [[3.5,.66],[1.6,1]].forEach(([y,r],k)=>{ add(G, new THREE.CircleGeometry(r,24), M1, 0,y,1.12); const q=add(G, new THREE.RingGeometry(r*.8,r,24), NE[s>0?1:0], 0,y,1.14); q.userData.sp=1; }); });
  const ORB=[]; { const g=new THREE.SphereGeometry(1,10,8); disp.push(g); for(let i=0;i<26;i++){ const a=i/26*6.283, r=17+(i%5)*3, o=new THREE.Mesh(g, NE[i%3]); o.position.set(Math.cos(a)*r, -5+((i*37)%17), Math.sin(a)*r-3); o.scale.setScalar(.1+((i*7)%5)*.05); scene.add(o); ORB.push(o); } }
  const BEAMS=[]; if(!api.low) for(let i=0;i<4;i++){ const L=20, g=new THREE.ConeGeometry(3,L,16,1,true); g.translate(0,-L/2,0); disp.push(g); const p=new THREE.Group(); p.position.set((i-1.5)*5.4,15,-W/2-2); p.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({color:[0x7fe0ff,0xff6bd6,0xffd23f,0x8cffb0][i], transparent:true, opacity:.07, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide, fog:false}))); scene.add(p); BEAMS.push(p); }

  /* ── LED 칸 ── */
  const TX=(()=>{ const cv=document.createElement("canvas"); cv.width=cv.height=64; const g=cv.getContext("2d"), rr=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }; g.fillStyle="#6a6a6a"; g.fillRect(0,0,64,64); const gr=g.createRadialGradient(32,28,4,32,32,46); gr.addColorStop(0,"#ffffff"); gr.addColorStop(.7,"#dcdcdc"); gr.addColorStop(1,"#b4b4b4"); g.fillStyle=gr; rr(3,3,58,58,11); g.fill(); g.strokeStyle="rgba(255,255,255,.75)"; g.lineWidth=3; rr(6,6,52,52,9); g.stroke(); const t=new THREE.CanvasTexture(cv); t.encoding=THREE.sRGBEncoding; disp.push(t); return t; })();
  const TG=rb(TS*.93,.5,TS*.93,.16); { const P0=TG.attributes.position, uv=new Float32Array(P0.count*2); for(let i=0;i<P0.count;i++){ uv[i*2]=clamp(P0.getX(i)/(TS*.93)+.5,.02,.98); uv[i*2+1]=P0.getY(i)<.1?.03:clamp(P0.getZ(i)/(TS*.93)+.5,.02,.98); } TG.setAttribute("uv",new THREE.BufferAttribute(uv,2)); } disp.push(TG);   /* 윗면에 무늬 한 장 · 옆면은 가장자리 색(어둡게) */ const TM=new THREE.MeshBasicMaterial({color:0xffffff, map:TX}), T=new THREE.InstancedMesh(TG, TM, NN); T.instanceMatrix.setUsage(THREE.DynamicDrawUsage); T.frustumCulled=false; scene.add(T);
  const _m=new THREE.Matrix4(), _c=new THREE.Color(), _w=new THREE.Color(), _q=new THREE.Quaternion(), _s=new V3(), _p=new V3(), CL={}; const lin=h=>CL[h]||(CL[h]=new THREE.Color(h).convertSRGBToLinear());
  const cur=new Float32Array(NN*3), ty=new Float32Array(NN), tv=new Float32Array(NN); for(let q=0;q<NN;q++){ _m.makeTranslation(cx(q%N),-.22,cx((q/N)|0)); T.setMatrixAt(q,_m); T.setColorAt(q,lin(C.off)); } T.instanceColor.setUsage(THREE.DynamicDrawUsage);
  let GL=null; if(!api.low){ const cv=document.createElement("canvas"); cv.width=cv.height=64; const g=cv.getContext("2d"), gr=g.createRadialGradient(32,32,2,32,32,32); gr.addColorStop(0,"rgba(255,255,255,.85)"); gr.addColorStop(.45,"rgba(255,255,255,.3)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.fillRect(0,0,64,64); const tx=new THREE.CanvasTexture(cv); disp.push(tx); const gg=new THREE.PlaneGeometry(TS*1.9,TS*1.9); gg.rotateX(-Math.PI/2); disp.push(gg);
    GL=new THREE.InstancedMesh(gg, new THREE.MeshBasicMaterial({map:tx, transparent:true, blending:THREE.AdditiveBlending, depthWrite:false, fog:false}), NN); GL.renderOrder=2; GL.frustumCulled=false; for(let q=0;q<NN;q++){ _m.makeTranslation(cx(q%N),.1,cx((q/N)|0)); GL.setMatrixAt(q,_m); GL.setColorAt(q,_c.setHex(0)); } GL.instanceColor.setUsage(THREE.DynamicDrawUsage); scene.add(GL); }

  /* ── 손맛 ── */
  const FX=[], PN=90, PT=[]; let pI=0; const ripple=(q,hex,pw,L)=>{ if(q<0) return; FX.push({i:q%N,j:(q/N)|0,t:0,c:hex==null?null:lin(hex),p:pw||1,L:L||.7}); if(FX.length>9) FX.shift(); };
  const PMG=new THREE.BoxGeometry(.32,.32,.32); disp.push(PMG); const PM=new THREE.InstancedMesh(PMG, new THREE.MeshBasicMaterial({color:0xffffff}), PN); PM.frustumCulled=false; for(let i=0;i<PN;i++){ PT.push({l:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,r:0}); _m.makeScale(0,0,0); PM.setMatrixAt(i,_m); PM.setColorAt(i,lin(C.white)); } scene.add(PM);
  const burst=(x,y,z,hex,n,up)=>{ for(let k=0;k<n;k++){ const p=PT[pI], a=Math.random()*6.283, v=1.5+Math.random()*3.6; p.l=.6+Math.random()*.4; p.x=x+rnd(-.4,.4); p.y=y; p.z=z+rnd(-.4,.4); p.vx=Math.cos(a)*v; p.vz=Math.sin(a)*v; p.vy=(up||5)+Math.random()*3.5; p.r=Math.random()*6; PM.setColorAt(pI,lin(hex)); pI=(pI+1)%PN; } PM.instanceColor.needsUpdate=true; };
  const partT=dt=>{ for(let i=0;i<PN;i++){ const p=PT[i]; if(p.l<=0){ if(p.l>-1){ p.l=-1; _m.makeScale(0,0,0); PM.setMatrixAt(i,_m); } continue; } p.l-=dt; p.vy-=16*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; p.r+=dt*9; const k=clamp(p.l*3,.01,1); _q.setFromAxisAngle(_p.set(.6,.5,.62).normalize(),p.r); _m.compose(_p.set(p.x,p.y,p.z),_q,_s.set(k,k,k)); PM.setMatrixAt(i,_m); } PM.instanceMatrix.needsUpdate=true; };
  const hud=api.hud; hud.innerHTML='<div class="flHurt"></div><div class="flTop"><div class="flRow"><span class="flP flSg"></span><span class="flP flHt"></span><span class="flP flTm"><b></b></span></div><div class="flRow"><div class="flGoal"><i></i><b></b></div><span class="flP flSc"></span></div></div><div class="flCb"></div><div class="flFire"><i></i></div><div class="flBig"></div>';
  const Q=s=>hud.querySelector(s), eSg=Q(".flSg"), eSc=Q(".flSc"), eHt=Q(".flHt"), eGo=Q(".flGoal"), eGi=eGo.querySelector("i"), eGt=eGo.querySelector("b"), eTm=Q(".flTm"), eTb=eTm.querySelector("b"), eBig=Q(".flBig"), eHurt=Q(".flHurt"), eCb=Q(".flCb"), eFire=Q(".flFire");
  api.ui.classList.toggle("flMenu", MENU);
  const IC=(n,px)=>{ try{ return PUI.ic(n,px)||""; }catch(e){ return ""; } };
  const fly=(x,y,z,t,cl)=>{ try{ const v=_p.set(x,y,z).project(cam), el=document.createElement("div"); el.className="flF "+(cl||""); el.textContent=t; el.style.left=((v.x+1)/2*api.ui.clientWidth)+"px"; el.style.top=((1-v.y)/2*api.ui.clientHeight)+"px"; hud.appendChild(el); setTimeout(()=>el.remove(),800); }catch(e){} };
  let bigT=0; const big=(ic,t,s,sec,stars)=>{ eBig.innerHTML=(ic?'<div class="i">'+ic+'</div>':'')+'<div class="t">'+t+'</div>'+(stars!=null?'<div class="st">'+[0,1,2].map(k=>'<span class="'+(k<stars?"":"x")+'">'+(IC("star",52)||"⭐")+'</span>').join("")+'</div>':'')+(s?'<div class="s">'+s+'</div>':''); eBig.classList.remove("on","hit","top"); void eBig.offsetWidth; eBig.classList.add("on","hit"); bigT=sec||1.8; };

  /* ── 캐릭터 ── */
  const AVS=2.5, mkAv=(o,s)=>{ let c=null; try{ c=buildAvatar(o||{}); c.t=Math.random()*4; c.blinkT=2; c.face=0; c.act="idle"; c.g.scale.setScalar(s||AVS); c.g.traverse(m=>{ if(m.isMesh && !m.userData.ol) m.castShadow=!api.low; }); scene.add(c.g); }catch(e){ c=null; } return c; };
  const me=mkAv(api.av), P={p:new V3(0,0,cx(N-3)), vy:0, onG:true, inv:0, face:Math.PI, sq:0, fall:0, bx:0, bz:0, bt:0, safe:-1};
  const RG=add(scene, new THREE.RingGeometry(.66,.92,32), new THREE.MeshBasicMaterial({color:0xffd23f, transparent:true, opacity:.95, depthWrite:false})); RG.rotation.x=-Math.PI/2; RG.renderOrder=3;
  const SD=add(scene, new THREE.CircleGeometry(.62,20), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.32, depthWrite:false})); SD.rotation.x=-Math.PI/2; SD.renderOrder=3;
  const sprite=(tx,w,h)=>{ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx, transparent:true, depthWrite:false})); s.scale.set(w,h,1); s.renderOrder=5; s.visible=false; scene.add(s); return s; };
  const emoTx={}; const eTx=t=>{ if(emoTx[t]) return emoTx[t]; const cv=document.createElement("canvas"); cv.width=cv.height=128; const g=cv.getContext("2d"); g.font="96px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.shadowColor="rgba(10,14,50,.6)"; g.shadowBlur=9; g.fillText(t,64,70); const x=new THREE.CanvasTexture(cv); x.encoding=THREE.sRGBEncoding; disp.push(x); return emoTx[t]=x; };
  const PK=[sprite(eTx("⭐"),1.7,1.7)];

  /* ── 🤖 빨강 대장 (우리 그림) ── */
  const BO=(()=>{ const G=new THREE.Group(); G.position.set(0,-9,-W/2-3.1); scene.add(G); const R1=mat(0xd9213f), R2=mat(0xa3152f), GY=mat(0x5a6090), YL=mat(0xffc93d), up=new THREE.Group(); G.add(up);
    add(up, rb(5.4,4.2,3.2,.9), R1, 0,2.6,0); add(up, rb(3.6,1.9,.5,.3), R2, 0,2.3,1.5); const core=add(up, new THREE.SphereGeometry(.62,18,14), glowM(0x7fe0ff), 0,2.35,1.72); core.scale.z=.5; [-1,1].forEach(s=>add(up, rb(1.5,1.3,1.8,.4), GY, s*1.5,.3,0));
    const hd=new THREE.Group(); hd.position.y=6.1; up.add(hd); add(hd, rb(6.2,3.7,3.4,1), R1, 0,0,0); add(hd, rb(5.1,2.6,.4,.5), mat(0x15173f), 0,-.05,1.62); [-1,1].forEach(s=>{ const e=add(hd, new THREE.CylinderGeometry(.75,.75,.6,18), YL, s*3.25,0,0); e.rotation.z=Math.PI/2; });
    add(hd, new THREE.CylinderGeometry(.14,.18,1.2,10), GY, 0,2.3,0); const bulb=add(hd, new THREE.SphereGeometry(.42,16,12), glowM(0xffd23f), 0,3.1,0);
    const cv=document.createElement("canvas"); cv.width=256; cv.height=128; const tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; disp.push(tx); add(hd, new THREE.PlaneGeometry(4.7,2.35), new THREE.MeshBasicMaterial({map:tx, transparent:true}), 0,-.05,1.84); let fk="";
    const face=k=>{ if(fk===k) return; fk=k; const g=cv.getContext("2d"); g.clearRect(0,0,256,128); g.lineCap=g.lineJoin="round"; g.lineWidth=11; g.strokeStyle=g.fillStyle=k==="happy"?"#7dffb0":k==="hurt"?"#ffe14d":k==="tired"?"#9fd4ff":"#ff6b86"; const L=p=>{ g.beginPath(); p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.stroke(); }, el=(x,y,a,b)=>{ g.beginPath(); g.ellipse(x,y,a,b,0,0,7); g.fill(); };
      if(k==="mad"){ L([[48,30],[92,46]]); L([[208,30],[164,46]]); el(76,62,13,16); el(180,62,13,16); L([[98,98],[113,90],[128,98],[143,90],[158,98]]); } else if(k==="hurt"){ L([[56,40],[88,58],[56,76]]); L([[200,40],[168,58],[200,76]]); g.beginPath(); g.ellipse(128,96,18,12,0,0,7); g.stroke(); } else if(k==="tired"){ L([[54,58],[94,58]]); L([[162,58],[202,58]]); g.beginPath(); g.ellipse(128,94,12,9,0,0,7); g.stroke(); } else { g.beginPath(); g.arc(74,66,20,Math.PI,0); g.stroke(); g.beginPath(); g.arc(182,66,20,Math.PI,0); g.stroke(); g.beginPath(); g.arc(128,82,24,.15,Math.PI-.15); g.stroke(); } tx.needsUpdate=true; };
    const hand=s=>{ const H=new THREE.Group(); scene.add(H); add(H, rb(3.1,1.5,2.5,.6), R1, 0,.75,0); [-1,0,1].forEach(k=>add(H, rb(.86,1.1,.9,.36), R2, k*.98,.6,1.35)); add(H, new THREE.CylinderGeometry(.72,.8,.6,16), YL, 0,1.7,0); H.traverse(o=>{ if(o.isMesh) o.castShadow=!api.low; }); H.visible=false; H.userData={x:s*7.4,y:3,z:-W/2-1.2}; return H; };
    G.traverse(o=>{ if(o.isMesh) o.castShadow=!api.low; }); G.visible=false; return {G, up, hd, core, bulb, face, H:[hand(-1),hand(1)], y:-9, ty:-9, sh:0}; })();
  const BOLT=add(scene, new THREE.CylinderGeometry(.35,.7,1,8,1,true), new THREE.MeshBasicMaterial({color:0xfff2a0, transparent:true, opacity:.9, blending:THREE.AdditiveBlending, depthWrite:false, fog:false})); BOLT.visible=false;
  /* 대장: 손은 판 계획(H)의 slam 을 따라 내려침 · 파란 칸을 1/3 밟을 때마다 번개 · 다 밟으면 이김 */
  { let zt=-1, last=false, wn=-1; const H=BO.H, done=new Set();
    BO.on=v=>{ BO.ty=v?0:-9; zt=wn=-1; last=false; done.clear(); BOLT.visible=false; H.forEach((h,s)=>{ h.visible=!!v; const D=h.userData; if(v){ D.x=(s?1:-1)*7.6; D.y=9; D.z=-W/2-1; h.position.set(D.x,D.y,D.z); } }); if(v) BO.face("mad"); };
    BO.zap=()=>{ zt=0; last=false; }; BO.win=()=>{ zt=0; last=true; };
    BO.tick=dt=>{ BO.y+=(BO.ty-BO.y)*Math.min(1,dt*3.2); BO.G.position.y=BO.y; BO.G.visible=BO.y>-8.6; if(!BO.G.visible) return; const B=!!(st.pl && st.pl.boss); BO.bulb.scale.setScalar(1+.15*Math.sin(st.t*8)); const cs=1+.08*Math.sin(st.t*6); BO.core.scale.set(cs,cs,.5);
      if(zt>=0){ const z0=zt; zt+=dt; if(z0<.12 && zt>=.12){ BOLT.visible=true; BOLT.position.set(0,8,-W/2-2.6); BOLT.scale.set(2.4,18,2.4); st.shake=REDU?0:.55; BO.sh=.8; BO.face("hurt"); api.sfx.noise(.5,.12,900,.6,200); api.sfx.tone(90,.5,"sawtooth",.06,50); burst(0,6,-W/2-1.4,0xffe14d,24,9); fly(0,8,-W/2-1,"찌릿!","g"); } if(zt>.42) BOLT.visible=false; if(zt>1.3){ zt=-1; if(last){ wn=0; BO.face("happy"); } else BO.face("mad"); } }
      if(wn>=0) wn+=dt; const A=B && st.ph==="play" ? st.pl.H.filter(h=>h.k==="slam" && st.el>=h.t0 && st.el<h.t0+h.w+.8) : [];
      A.forEach(h=>{ if(st.el>=h.t0+h.w && !done.has(h)){ done.add(h); st.shake=Math.max(st.shake,REDU?0:.32); api.sfx.noise(.25,.1,200,.6,80); for(let j=1;j<N;j+=3) burst(cx(h.c+1),.3,cx(j),0xff5a7a,4,4); } });
      H.forEach((h,s)=>{ const a=A.find(o=>o.s===s), D=h.userData, u=a?st.el-a.t0:0; let x=(s?1:-1)*7.8, y=3+Math.sin(st.t*2+s)*.3, z=-W/2-1; if(wn>=0){ y=6+Math.sin(st.t*9+s*3)*1.2; x=(s?1:-1)*5.4; } else if(a){ x=cx(a.c+1); y=u<a.w-.12?5.2+Math.sin(st.t*30)*.08:u<a.w+.4?.3:4; } const k=Math.min(1,dt*(a&&u>a.w-.12?30:7)); D.x+=(x-D.x)*k; D.y+=(y-D.y)*k; D.z+=(z-D.z)*k; h.position.set(D.x,D.y,D.z); });
      BO.sh=Math.max(0,BO.sh-dt); BO.up.rotation.z=wn>=0?Math.sin(st.t*7)*.14:0; BO.up.position.x=BO.sh>0?Math.sin(st.t*60)*.25*BO.sh:0; BO.hd.rotation.y=wn>=0?0:clamp(P.p.x*.045,-.4,.4); BO.up.scale.y=1+Math.sin(st.t*3)*.015; }; }

  /* ── 판 상태 ── */
  const DFKEY="hyeng_proto_griddf"; let DFK=DF[api.opt.df]?api.opt.df:(()=>{ try{ const v=localStorage.getItem(DFKEY); return DF[v]?v:"normal"; }catch(e){ return "normal"; } })();
  const st={t:0, ph:"menu", phT:0, stage:0, el:0, left:STAGE_T, hp:DF[DFK].life, blue:0, blue0:1, combo:0, comboT:0, best:0, fire:0, score:0, steps:0, hitN:0, perf:0, over:false, flash:0, shake:0, wipe:9, show:0, seed:(Math.random()*4294967296)>>>0, pl:null, beat:0, bn:0, pics:[], hop:0, bhit:0};
  const cell=new Uint8Array(NN), red=new Float32Array(NN), warn=new Float32Array(NN), hi=new Float32Array(NN), wl=new Uint8Array(NN), wo=new Float32Array(NN), GT=new Set();   /* 0 꺼짐 · 1 파랑 · 2 초록 · 3 밟은 칸 (지금 발판과 같음) */
  const near=q=>Math.hypot(cx(q%N)-P.p.x, cx((q/N)|0)-P.p.z), HM=()=>DF[DFK].life;
  function hearts(pop){ const im=IC("heart",22)||"❤️"; eHt.innerHTML=Array.from({length:HM()},(_,i)=>'<span class="'+(i<st.hp?"":"x")+(pop===i?" pop":"")+'">'+im+'</span>').join(""); }
  function hudDraw(){ eSg.textContent=(st.stage+1)+" 판"; const n=st.blue0-st.blue; eGi.style.width=(n/Math.max(1,st.blue0)*100)+"%"; const t=st.pl && st.pl.boss ? "🤖 빨강 대장  "+n+" / "+st.blue0 : "🟦 "+n+" / "+st.blue0; if(eGt.textContent!==t) eGt.textContent=t; eGo.className="flGoal"+(st.pl && st.pl.boss?" r":""); eSc.textContent=st.score.toLocaleString(); }
  const picGot=()=>{ try{ return store("hyeng_proto_floorpic")||{}; }catch(e){ return {}; } }, picAdd=k=>{ const o=picGot(), nw=!o[k]; o[k]=1; try{ store("hyeng_proto_floorpic",o); }catch(e){} return nw; };

  function newStage(s, first){ st.stage=s; st.pl=plan(st.seed, s, DFK); cell.set(st.pl.cell); st.blue=st.blue0=st.pl.blue; st.el=0; st.left=STAGE_T; st.wipe=0; st.show=0; st.hitN=0; st.bhit=0; st.goS=0; st.fired=0; st.fire=0; eTb.textContent=String(STAGE_T); eTm.classList.remove("low"); GT.clear(); red.fill(0); warn.fill(0); hi.fill(0); wl.fill(0); st.ph="ready"; st.phT=st.pl.boss?2.4:1.7; if(me) me.act="idle";
    if(first){ const g=greenNear(); P.p.set(g[0],0,g[1]); P.face=Math.PI; } const B=st.pl.boss; BO.on(B);
    big(B?"🤖":"", B?"빨강 대장이 왔다!":(s+1)+" 판", B?"파란 칸을 다 밟으면 번개가 쳐요":st.pl.say, st.phT-.15); api.sfx.up(); hearts(); hudDraw(); }
  function greenNear(){ const G=st.pl.G; let b=G[0], bd=1e9; G.forEach(q=>{ const d=near(q); if(d<bd){ bd=d; b=q; } }); return [cx(b%N), cx((b/N)|0)]; }
  function hurt(){ if(P.inv>0 || st.over || st.ph!=="play") return; st.hp--; st.hitN++; P.inv=1.6; st.combo=0; st.fire=0; st.flash=.45; st.shake=.45; P.sq=-.35; api.sfx.bad(); hearts(st.hp); const q=idxAt(P.p.x,P.p.z); ripple(q,C.red,1.3,.8); burst(P.p.x,.4,P.p.z,0xff5a7a,12,6); fly(P.p.x,4.2,P.p.z,"−❤","r"); if(me){ try{ emote(me,"💦"); }catch(e){} } if(st.hp<=0){ st.hp=0; end(); } }
  /* 파란 칸 밟기 — 이어 밟을수록 점수 · 10번 이으면 「번쩍 발」: 옆 칸까지 같이 밟힘 (3초 · 한 판에 한 번 — 너무 쉬워지지 않게) */
  let cbK="";
  function clearTile(q, side){ cell[q]=3; st.blue--; st.steps++; if(!side){ st.combo=st.comboT>0?st.combo+1:1; st.comboT=1.25; if(st.combo>st.best) st.best=st.combo; api.sfx.tile(st.combo); if(st.combo>=10 && st.fire<=0 && !st.fired){ st.fired=1; st.fire=3; api.sfx.up(); if(me){ try{ emote(me,"⭐"); }catch(e){} } } }
    const x=cx(q%N), z=cx((q/N)|0), f=st.fire>0; ripple(q, f?0xfff2a0:0x9fd4ff, side?.4:.6, .5); burst(x,.3,z, f?0xffe14d:0x6fc0ff, side?4:f?8:5, 4); const pt=10+Math.min(10,(st.combo-1)*2); st.score+=pt; if(!side && (st.combo<3 || st.combo%5===0)) fly(x,1.8,z, st.combo>=5?"×"+st.combo+"!":"+"+pt, st.combo>=5?"g":"");
    if(f && !side){ const i=q%N, j=(q/N)|0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([a,b])=>{ const u=i+a, v=j+b; if(u>=0&&v>=0&&u<N&&v<N && cell[v*N+u]===1) clearTile(v*N+u, 1); }); }
    if(st.pl.boss){ const w=Math.floor((1-st.blue/st.blue0)*3+1e-6); if(w>st.bhit && st.blue>0){ st.bhit=w; BO.zap(); } } hudDraw(); }
  const goldAt=q=>{ const L=st.pl && st.pl.GD; if(!L || st.ph!=="play") return -1; for(let i=0;i<L.length;i++){ const g=L[i]; if(g.q===q && st.el>=g.t0 && st.el<g.t0+g.dur && !GT.has(i) && cell[q]!==2) return i; } return -1; }, isHeart=i=>i===1 && st.stage>=1 && st.hp<HM();
  function takeGold(i){ const h=isHeart(i), q=st.pl.GD[i].q, x=cx(q%N), z=cx((q/N)|0); GT.add(i); api.sfx.clear(); ripple(q, h?0xff7aa8:C.gold, 1.2, .9); burst(x,.4,z, h?0xff7aa8:0xffe14d, 16, 7); fly(x,2.4,z, h?"❤ +1":"⭐ +50", h?"r":"g"); if(h){ st.hp++; hearts(st.hp-1); } else st.score+=50; hudDraw(); }
  function stageClear(){ if(st.ph!=="play") return; st.ph="clear"; st.show=0; st.phT=st.pl.boss?3.6:2.7; red.fill(0); warn.fill(0); hi.fill(0); wl.fill(0); const pf=st.hitN===0, b=Math.ceil(st.left)*2+20; st.score+=b+(pf?100:0); const hu=pf && st.hp<HM(); if(hu){ st.hp++; hearts(st.hp-1); } if(pf) st.perf++; if(me) me.act="yay"; const p=st.pl.pic, nw=picAdd(p.k); if(st.pics.indexOf(p.k)<0) st.pics.push(p.k); api.sfx.clear(); if(st.pl.boss){ BO.win(); api.sfx.win(); }
    big(st.pl.boss?"":'<canvas width="96" height="96"></canvas>', st.pl.boss?"대장을 이겼다!":p.nm+"!", (nw?"새 그림이에요 · ":"")+(pf?"안 맞고 깼어요 "+(hu?"❤️ +1":"⭐ +"+(b+100)):"남은 시간 ⭐ +"+b), st.phT-.3); eBig.classList.add("top"); const cv=eBig.querySelector("canvas"); if(cv) picDraw(cv,p,1); st.comboT=0; st.fire=0; hudDraw(); }
  function end(){ if(st.over) return; st.over=true; st.ph="over"; st.phT=0; const s=st.stage+1; big("",st.left<=0?"시간 끝!":"❤️ 를 다 썼어요","",1.3); if(me) me.act="idle";
    setTimeout(()=>{ if(st.gone) return; let b0={}; try{ b0=Object.assign({},MG.rec().b.floor||{}); }catch(e){} const coins=s>=5?15:s>=3?10:5; let got=0; try{ got=PUI.award(api,{title:s+" 판까지",sub:"⭐ "+st.score,rows:null,coins,upd:b=>{ if(st.score>(b.sc|0)) b.sc=st.score; if(s>(b.st|0)) b.st=s; }}); }catch(e){} api.ui.classList.add("flMenu"); let left=3; try{ left=MG.payLeft("floor"); }catch(e){}
      PUI.result(hud,{res:s>=2?"win":"lose", stars:s>=6?3:s>=4?2:s>=2?1:0, title:s+" 판까지!", av:api.av, sub:st.pics.map(k=>PIC[k].ic).join(" ")||"파란 칸을 이어서 밟아 봐요", rewards:[["star",st.score.toLocaleString(),"점수",st.score>(b0.sc|0)],["🔥","×"+st.best,"최고 이어 밟기"],["🖼",Object.keys(picGot()).length+" / "+PORD.length,"모은 그림"]], extra:s>(b0.st|0)?'🏆 <b style="color:#c2560a">최고 기록! '+s+' 판</b>':s<5?'5판에 가면 <b style="color:#c2560a">빨강 대장</b>이 나와요':"", prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3}, onAgain:()=>api.restart({mode:"solo",df:DFK}), onMenu:()=>api.restart({})}); },1300); }

  /* ── 움직임 (지금 발판과 같은 규칙) ── */
  function step(dt){ const I=api.I, play=st.ph==="play"; let mx=I.mx, mz=-I.my; const m=Math.hypot(mx,mz); if(m>1){ mx/=m; mz/=m; } if(st.ph==="over") mx=mz=0;
    P.p.x+=mx*SPD*dt; P.p.z+=mz*SPD*dt; if(m>.1) P.face=Math.atan2(mx,mz); const lim=HALF-.35; P.p.x=clamp(P.p.x,-lim,lim); P.p.z=clamp(P.p.z,-lim,lim); P.mv=m>.1 && P.onG;
    if((I.jumpP||I.jump) && P.onG && st.ph!=="over"){ P.vy=JV; P.onG=false; P.sq=.3; st.hop=0; api.sfx.jump(); }
    if(!P.onG){ P.vy-=GRAV*dt; P.p.y+=P.vy*dt; if(P.p.y<=0){ P.p.y=0; P.vy=0; P.onG=true; P.sq=-.3; api.sfx.land(); ripple(idxAt(P.p.x,P.p.z),null,.4,.4); } }
    P.sq*=Math.max(0,1-dt*9); P.inv=Math.max(0,P.inv-dt); st.fire=Math.max(0,st.fire-dt); if(!play || st.over) return; st.comboT=Math.max(0,st.comboT-dt); wallPush(); if(st.over) return;
    const q=idxAt(P.p.x,P.p.z); if(q<0) return;
    if(P.onG){ if(cell[q]===1) clearTile(q); const g=goldAt(q); if(g>=0) takeGold(g); }
    if(red[q] && cell[q]!==2 && !wl[q]){ if(P.onG || (hi[q] && P.p.y<1.9)) hurt(); else if(!hi[q] && !st.hop && P.p.y>.1){ st.hop=1; st.score+=20; st.comboT=Math.max(st.comboT,1.25); st.hopT=.35; api.sfx.tone(880,.12,"sine",.04,1500); fly(P.p.x,P.p.y+3.6,P.p.z,"휙! +20","g"); hudDraw(); } } }
  function wallPush(){ const H=st.pl.H; if(P.inv>0) return; const id0=idxAt(P.p.x,P.p.z); if(id0>=0 && cell[id0]===2) return; const lim=HALF-.35, r=.4;
    for(const h of H){ if(!h.hi || (h.k!=="row" && h.k!=="col")) continue; const t=st.el-h.t0; if(t<h.w) continue; const u=t-h.w, T2=h.th||1, pos=h.dir>0?-.5+u*h.sp:N-.5-u*h.sp; if(pos<-1.5-T2 || pos>N+.5+T2) continue;
      const row=h.k==="row", lat=Math.floor(((row?P.p.x:P.p.z)+HALF)/TS); if(h.gap && lat>=h.gap[0] && lat<=h.gap[1]) continue;
      const F=-HALF+TS*(pos+.5+h.dir*.5), Bk=-HALF+TS*(pos-h.dir*(T2-1)+.5-h.dir*.5), lo=Math.min(F,Bk), up=Math.max(F,Bk); let a=row?P.p.z:P.p.x; if(a+r<=lo || a-r>=up) continue;
      if((a-(lo+up)/2)*h.dir<0){ a=h.dir>0?Math.min(a,Bk-r):Math.max(a,Bk+r); } else { a=h.dir>0?F+r:F-r; if(Math.abs(a)>lim){ hurt(); return; } }
      if(row) P.p.z=a; else P.p.x=a; } }
  function greenOff(){ const GO=st.pl.GO; if(!GO || st.goS || st.el<GO.t) return; st.goS=1; GO.L.forEach(q=>{ if(cell[q]===2) cell[q]=0; }); api.msg('🟩 초록 칸이 줄었어요!',1300); api.sfx.bad(); }
  function beat(dt){ if(st.ph!=="play") return; st.beat-=dt; if(st.beat>0) return; st.beat+=Math.max(.2,.33-st.stage*.012); const n=st.bn++; if(n%4===0) api.sfx.tone(82,.12,"sine",.05,48); if(n%4===2) api.sfx.noise(.05,.016,3200,.8); if(n%8===6) api.sfx.tone(82,.1,"sine",.035,52); }
  /* 자동 시험·시범용: 다음에 갈 자리 */
  function aim(){ let b=-1,bd=1e9; const q0=idxAt(P.p.x,P.p.z); if(q0>=0 && (warn[q0]||red[q0]) && cell[q0]!==2){ for(let q=0;q<NN;q++){ if(red[q]||warn[q]) continue; const d=near(q)-(cell[q]===1?.8:0); if(d<bd){ bd=d; b=q; } } if(b>=0) return [cx(b%N),cx((b/N)|0)]; } for(let q=0;q<NN;q++){ if(red[q]||warn[q]) continue; const g=goldAt(q)>=0; if(cell[q]!==1 && !g) continue; const d=near(q)-(g?2:0); if(d<bd){ bd=d; b=q; } } if(b<0 || (red[q0]&&0)) for(let q=0;q<NN;q++) if(cell[q]===2){ const d=near(q); if(d<bd){ bd=d; b=q; } } return b<0?null:[cx(b%N),cx((b/N)|0)]; }

  /* ── 한 장면 ── */
  const camT=new V3(); let cz=0, paused=false; const BLK=new Int32Array(NN);
  function tick(dt0){ if(paused) return; st.hopT=Math.max(0,(st.hopT||0)-dt0); const dt=dt0*(st.hopT>0 && !REDU?.45:1); st.t+=dt; if(bigT>0){ bigT-=dt0; if(bigT<=0) eBig.classList.remove("on"); }
    if(st.ph==="ready"){ st.phT-=dt; if(st.phT<=0){ st.ph="play"; st.el=0; } } else if(st.ph==="play"){ st.el+=dt; st.left=Math.max(0,STAGE_T-st.el); const s=String(Math.ceil(st.left)); if(eTb.textContent!==s) eTb.textContent=s; eTm.classList.toggle("low",st.left<10); greenOff(); hzAt(st.pl.H, st.el, cell, red, warn, hi, wl, wo); if(st.blue<=0) stageClear(); else if(st.left<=0) end(); }
    else if(st.ph==="clear"){ st.show+=dt; st.phT-=dt; if(st.phT<=0) newStage(st.stage+1); }
    if(!MENU) step(dt); if(st.ph==="play" && st.blue<=0) stageClear(); beat(dt); BO.tick(dt); st.wipe+=dt; for(let k=FX.length-1;k>=0;k--){ FX[k].t+=dt; if(FX[k].t>FX[k].L) FX.splice(k,1); }
    const blk=Math.sin(st.t*18)>0, pc=st.pl && st.pl.pic, me0=idxAt(P.p.x,P.p.z);
    for(let q=0;q<NN;q++){ const i=q%N, j=(q/N)|0; let hx=C.off, g=.03, y=0, tall=0, br=1; const R1=!!red[q];
      if(st.ph==="clear" && pc){ const f=st.show*13-(Math.abs(i-5.5)+Math.abs(j-5.5)); const h=pc.px[q]; hx=f>0 && h!=null?h:C.off; g=f>0 && h!=null?.8:.02; y=f>0 && h!=null?.22+.35*Math.max(0,1-Math.abs(f-1.2)/1.6)+.07*Math.sin(st.t*6+i*.6+j*.6):-.05; br=f>0 && h==null?.55:1; }
      else if(!st.pl || MENU){ g=.08+.1*Math.sin(st.t*1.8-Math.hypot(i-5.5,j-5.5)*.9); }
      else { const G=goldAt(q);
        if(R1 && !hi[q]){ hx=C.red; g=.95; y=.24; } else if(R1){ hx=C.hi; g=.85; tall=1; } else if(warn[q] && blk){ hx=C.warn; g=.6; } else if(G>=0){ hx=isHeart(G)?0xff7aa8:C.gold; g=.9; y=.1; } else if(cell[q]===1){ hx=C.blue; g=.55+.12*Math.sin(st.t*5+(i+j)*.4); } else if(cell[q]===2){ hx=C.green; g=.55; } else if(cell[q]===3){ hx=C.done; g=.16; } }
      const c=lin(hx), k=Math.min(1,dt*(R1||warn[q]?28:14)), z=q*3; cur[z]+=(c.r-cur[z])*k; cur[z+1]+=(c.g-cur[z+1])*k; cur[z+2]+=(c.b-cur[z+2])*k; _c.setRGB(cur[z],cur[z+1],cur[z+2]).multiplyScalar(hx===C.off?br:.82+Math.min(.5,Math.max(0,g)*.55)); let gg=Math.max(0,g);
      if(st.wipe<1.1){ const f=st.wipe*20-(i+j)*.6; if(f<0) _c.multiplyScalar(.35); else if(f<1.6){ _c.lerp(lin(C.white),.7*(1-f/1.6)); gg=Math.max(gg,.6); y+=.25*(1-f/1.6); } }
      for(let n=0;n<FX.length;n++){ const r=FX[n], d=Math.hypot(i-r.i,j-r.j), w=1-Math.abs(d-r.t*11)/1.25; if(w>0){ const f=Math.min(.85,w*(1-r.t/r.L)*r.p); _c.lerp(r.c||lin(C.white),r.c?f:f*.7); gg=Math.max(gg,f*.7); y+=f*.22; } }
      if(P.onG && !MENU && q===me0) y-=.09; ty[q]+=(y-ty[q])*Math.min(1,dt*16); tv[q]+=((tall?1:0)-tv[q])*Math.min(1,dt*22); const w1=tall && wl[q], ox=w1===1?wo[q]:0, oz=w1===2?wo[q]:0;
      if(tv[q]>.02){ _m.makeTranslation(cx(i)+ox,-.22+ty[q]+tv[q]*1.5,cx(j)+oz); _m.scale(_s.set(1,1+tv[q]*6.2,1)); } else _m.makeTranslation(cx(i),-.22+ty[q],cx(j)); T.setMatrixAt(q,_m); T.setColorAt(q,_c); if(GL) GL.setColorAt(q,_w.copy(_c).multiplyScalar(gg*.6)); }
    T.instanceMatrix.needsUpdate=T.instanceColor.needsUpdate=true; if(GL) GL.instanceColor.needsUpdate=true; partT(dt);
    { let sp=null; if(st.ph==="play" && st.pl.GD) for(let i=0;i<st.pl.GD.length;i++){ const g=st.pl.GD[i]; if(goldAt(g.q)===i){ sp=[i,g]; break; } } const s=PK[0]; s.visible=!!sp; if(sp){ const tx=eTx(isHeart(sp[0])?"❤️":"⭐"); if(s.material.map!==tx){ s.material.map=tx; s.material.needsUpdate=true; } s.position.set(cx(sp[1].q%N),1.5+Math.sin(st.t*5)*.2,cx((sp[1].q/N)|0)); } }
    BEAMS.forEach((p,i)=>{ p.rotation.x=.5+Math.sin(st.t*.7+i*1.3)*.28; p.rotation.z=Math.sin(st.t*.5+i*2.1)*.5; }); NE[0].color.setHSL((.53+st.t*.02)%1,.95,.66).convertSRGBToLinear();
    if(st.fire>0 && P.mv && Math.random()<dt*40) burst(P.p.x,.2,P.p.z,Math.random()<.5?0xffe14d:0x9fe8ff,1,3); eFire.style.opacity=st.fire>0?1:0; if(st.fire>0) eFire.firstChild.style.width=(st.fire/3*100)+"%"; { const f=st.fire>0, on=f || (st.combo>=3 && st.comboT>0), k=f?"f":on?st.combo:""; if(k!==cbK){ if(on) eCb.innerHTML=f?'번쩍 발!<small>옆 칸까지 밟혀요</small>':"이어 밟기 ×"+st.combo; eCb.classList.toggle("fire",f); cbK=k; } eCb.style.opacity=on?1:0; }
    if(me){ me.g.position.copy(P.p); me.face=P.face; me.moving=!!P.mv; try{ animChar(me,dt); }catch(e){} if(!P.onG) me.armL.rotation.x=me.armR.rotation.x=-1.1; me.g.visible=!MENU && !(P.inv>0 && st.ph==="play" && Math.sin(st.t*30)>.2); const s=P.sq||0; me.g.scale.set(AVS*(1-s*.45),AVS*(1+s),AVS*(1-s*.45)); }
    RG.position.set(P.p.x,.1,P.p.z); RG.scale.setScalar((1+Math.sin(st.t*5)*.05)*(st.fire>0?1.25:1)); RG.visible=SD.visible=!MENU; SD.position.set(P.p.x,.09,P.p.z); SD.scale.setScalar(1-Math.min(.5,P.p.y*.2)); st.flash=Math.max(0,st.flash-dt); eHurt.style.opacity=st.flash>0?1:0;
    const asp=cam.aspect||1, port=asp<1, bs=!!(st.pl && st.pl.boss) && st.ph!=="over", pit=bs?(port?.68:.52):(port?.88:.74), hw=HALF+(asp<.6?.4:1.4), tv2=Math.tan(cam.fov*Math.PI/360), d=clamp(Math.max(hw/(tv2*asp),(HALF*Math.sin(pit)+(bs?(port?3.5:5):port?1.6:3.4))/tv2)+HALF*.55,18,66), tx=P.p.x*(asp<.6?.1:.06), tz=(port?.6:-1.3)+(bs?(port?-3.2:-3.6):0)+P.p.z*.05; if(!cz){ cz=1; camT.set(tx,0,tz); camT.d=d; camT.pt=pit; } const kk=Math.min(1,dt*2.6); camT.x+=(tx-camT.x)*kk; camT.z+=(tz-camT.z)*kk; camT.d+=(d-camT.d)*kk; camT.pt+=(pit-camT.pt)*kk;
    st.shake=Math.max(0,st.shake-dt); const sk=REDU?0:st.shake*st.shake*2, sx=sk*Math.sin(st.t*71), sy=sk*Math.cos(st.t*83); cam.position.set(camT.x+sx,Math.sin(camT.pt)*camT.d+sy,camT.z+Math.cos(camT.pt)*camT.d); cam.lookAt(camT.x+sx*.6,bs?1.2:0,camT.z); }

  function sheet(html){ const el=document.createElement("div"); el.className="flSh gHow"; el.innerHTML='<div>'+html+'<button class="paBtn">닫기</button></div>'; el.addEventListener("pointerdown",e=>e.stopPropagation()); el.querySelector(".paBtn").onclick=()=>el.remove(); hud.appendChild(el); return el; }
  function picDraw(cv,p,ok){ const x=cv.getContext("2d"), u=cv.width/N; for(let q=0;q<NN;q++) if(p.px[q]!=null){ x.fillStyle=ok?"#"+p.px[q].toString(16).padStart(6,"0"):"#cfd3ee"; x.fillRect((q%N)*u,((q/N)|0)*u,u*.9,u*.9); } }
  function picShow(){ const g=picGot(), L=PORD.concat("bolt"); const el=sheet('<h4>그림 모음 '+L.filter(k=>g[k]).length+' / '+L.length+'</h4><div class="gr">'+L.map(k=>'<span class="'+(g[k]?"":"no")+'"><canvas width="48" height="48" data-k="'+k+'"></canvas><small>'+(g[k]?PIC[k].nm:"?")+'</small></span>').join("")+'</div><p class="c">판을 깨면 파란 칸이 그림으로 바뀌어요</p>'); el.querySelectorAll("canvas").forEach(cv=>picDraw(cv,PIC[cv.dataset.k],g[cv.dataset.k])); }
  function howShow(){ const s=(c,t)=>'<i style="background:'+c+'">'+(t||"")+'</i>'; sheet('<h4>놀이 방법</h4><p>'+s("#2f8cff")+'<span><b>파란 칸</b>을 모두 밟으면 다음 판</span></p><p>'+s("#ff2d55")+'<span><b>빨간 칸</b>이 오면 점프하거나 피해요</span></p><p>'+s("#ff9a3d")+'<span><b>주황 깜빡</b> = 곧 빨강이 와요</span></p><p>'+s("#2fd866")+'<span><b>초록 칸</b>은 안전해요. 판이 갈수록 줄어요</span></p><p>'+s("#d23dff")+'<span><b>높은 벽</b>은 점프로 못 넘어요. 틈으로!</span></p><p>'+s("#ffe14d","⚡")+'<span>쉬지 않고 <b>10칸</b>을 이으면 번쩍 발</span></p>'); }
  function menuShow(){ let b={}; try{ b=MG.rec().b.floor||{}; }catch(e){} PUI.menu(hud,{g:"grid", title:"발판 게임", sub:"파란 칸은 밟고, 빨간 칸은 피해요!", av:api.av, nick:api.nick, stats:[["trophy",(b.st|0)+"판","내 최고"],["star",(b.sc|0).toLocaleString(),"최고 점수"]],
      seg:{items:Object.keys(DF).map(k=>[k,DF[k].ic+" "+DF[k].nm]), on:DFK, pick:k=>{ if(!DF[k]) return; DFK=k; try{ localStorage.setItem(DFKEY,k); }catch(e){} menuShow(); }}, primary:{k:"solo", label:"시작하기", ic:"play"}, primaryTop:true, n:3,
      tiles:[{k:"pics", emoji:"🖼", bg:"#dbe9ff", nm:"그림 모음", sub:""},{k:"boss", emoji:"🤖", bg:"#ffd9d9", nm:"대장 판 보기", sub:""},{k:"how", emoji:"❓", pic:PUI.ic3("how"), bg:"#e4e8ff", nm:"놀이 방법", sub:""}], pay:(()=>{ try{ return MG.payLeft("floor"); }catch(e){ return 0; } })(),
      onPick:k=>{ if(k==="how"){ howShow(); return; } if(k==="pics"){ picShow(); return; } try{ api.sfx.up(); }catch(e){} api.restart({mode:"solo",df:DFK,from:k==="boss"?4:0}); }}); }
  if(MENU) menuShow(); else { try{ api.ui.classList.remove("puOn"); }catch(e){} newStage(api.opt.from|0, true); }
  return {scene, cam, tick, dispose(){ st.gone=true; try{ api.ui.classList.remove("flMenu"); }catch(e){} disp.forEach(x=>{ try{ x.dispose(); }catch(e){} }); }, pause:v=>{ paused=!!v; }, st, P, red, warn, hi, wl, cell, api, N, idxAt, cx, aim, peek:(el,r,h)=>hzAt(st.pl.H,el,cell,r,r._w||(r._w=new Float32Array(NN)),h), plan, newStage, menuShow, picShow, howShow, BO}; }

MG.reg("floor", {menu:true, ic:"🟦", nm:"발판 게임", tag:"파란 칸을 밟고 빨간 칸은 피해요", bg:"linear-gradient(135deg,#252a5c,#10123a)", big:"🟦🟥🟩", how:[["🟦","파란 칸을 모두 밟으면 다음 판"],["🟥","빨간 칸은 피하거나 점프"],["🟩","초록 칸은 안전"]], opts:[], payTxt:"5판 🪙15", bestTxt:b=>"🏆 "+(b.st|0)+"판",
  ui:{look:false, btns:[{b:"jump", ic:"점프", t:'<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 34 20H26V34H14V20H6Z" fill="#5a3208"/></svg>'}]}, start});
})();
