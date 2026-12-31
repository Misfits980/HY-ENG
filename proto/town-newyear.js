/* 🌅 새해 마을 — 사용자(12-31): 「새해에 맞는 마을 풍경으로 변경되어야해 우리 마을이 크리스마스는 너무 잘되었어」
   · 크리스마스 마을과 같은 원칙: 길 · 가게 · 집 · 놀이 자리는 하나도 안 옮기고 「옷」만 입힘 → 날짜가 지나면 저절로 벗음(눈은 봄까지 그대로)
   · 큰 트리 자리 = 새해 종각(누르면 통나무로 종을 침 → 하늘에 불꽃 2027) · 종각 둘레를 도는 양 여섯(2027 = 양띠 해) · 과자 집 자리 = 큰 떡국
     · 가게 거리 = 기와 문 + 청사초롱 줄 · 가게 지붕 = 갓 · 족두리 · 복주머니 · 눈사람 자리 = 양과 갓 쓴 눈사람 · 가로등 = 청사초롱 · 아이들 집 앞 등불
     · 놀이 섬 얼음판 팽이 · 광장 옆 해님 풍선(밧줄로 묶임) · 밤 = 저절로 불꽃놀이
   · 날짜: 1/1 ~ 1/17 · 설날 앞뒤(2027 = 2/3 ~ 2/10)
   · 가볍게: 등불 = InstancedMesh · 불꽃 = 점 한 덩어리(셰이더가 움직임) · 나머지는 칸마다 한 덩어리 · 새로 받는 모델 없음
   · 보석 · 뽑기 없음 · 날마다 뜨는 창 없음 · 옛 아이패드(사파리 15) 문법만
   · 미리 보기: ?newyear=1 / ?newyear=0 */
const NYEAR=(()=>{
  const SPAN=[[101,117]], SEOL={2027:[203,210], 2028:[122,129], 2029:[209,216], 2030:[130,206]};   /* 설날: 2027 2/7 · 2028 1/27 · 2029 2/13 · 2030 2/3 */
  function on(){ let t; try{ t=srvNow(); }catch(e){ t=Date.now(); } return onAt(t); }
  function onAt(t){ const q=new URLSearchParams(location.search).get("newyear"); if(q==="1") return true; if(q==="0") return false; try{ if(hySeason()!=="winter") return false; }catch(e){ return false; }
    const d=new Date(t+9*3600e3), k=(d.getUTCMonth()+1)*100+d.getUTCDate(), L=SPAN.concat(SEOL[d.getUTCFullYear()]?[SEOL[d.getUTCFullYear()]]:[]); return L.some(a=>k>=a[0] && k<=a[1]); }
  const year=()=>{ let t; try{ t=srvNow(); }catch(e){ t=Date.now(); } const d=new Date(t+9*3600e3); return d.getUTCFullYear()+(d.getUTCMonth()>=10?1:0); };   /* 미리 보기(12월)에서도 다가오는 해 */
  let RM=false; try{ RM=matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  let C=null, K=null, X=null, T=0, nightV=-1;
  const BAL=[-17.4,.6], BELL=[9.8,-7.6], BRY=-.62, SOUP=[-10.4,-8.2], RD=0xe8413c, BU=0x2f7fd6, YE=0xffcf3d, GR=0x35b26a, WH=0xffffff, GD=0xf2b632, SK5=[RD,YE,BU,GR,WH];
  const HOLD=[[-6.3,3.4,.5,0],[-6.0,-1.9,1.3,1]];   /* 0 = 갓 쓴 눈사람 · 1 = 양 (연은 뺌 — 내려다보는 화면이라 어디에 띄워도 가게 · 글자를 가림) */
  const GATE=[{x:0,z:-9.6,w:2.5,own:1},{x:0,z:-40.4,w:2.35}];   /* 첫 문 = 원래 「도심」 나무 문 자리 (그동안 나무 문은 안 그림 · isle.js) → 문이 두 겹으로 안 겹침 */

  /* ── 자리 잡기 (town-fac decorate 가 섬을 지을 때 부름) ── */
  function reserve(ctx){ C=ctx; K=XMAS.kit(ctx); const c=(x,z,r,b)=>{ C.busy.push([x,z,b||r+.8]); C.cols.push([x+C.OX,z+C.OZ,r]); };
    c(BELL[0],BELL[1],2.05,4.1); c(SOUP[0],SOUP[1],1.75,2.9); c(K.IGL[0],K.IGL[1],1.35,2.2); C.busy.push([K.RINK[0],K.RINK[1],3.0]); c(K.RINK[0]+2.6,K.RINK[1]+1.9,.45,.9);
    HOLD.forEach(p=>c(p[0],p[1],.45,.9)); GATE.forEach(a=>{ if(!a.own){ c(a.x-a.w,a.z,.2,.6); c(a.x+a.w,a.z,.2,.6); } }); c(BAL[0],BAL[1],.5,1.6); }

  /* ── 모양 도우미: par 자리에 조각 담기 ── */
  let TG=""; const DBG=/[?&]nydbg=1/.test(location.search);   /* 겹침 재기용 꼬리표 (시험에서만) */
  const sub=(B,par)=>(g,c,x,y,z,o)=>{ B.L.push({g, col:c, m:par.clone().multiply(K.M4(x,y,z,o)), tg:TG}); };
  /* 기와 지붕 겉면 — fn(u,t) 를 세로줄로 나눠 짝 · 홀을 다른 색으로 */
  function strips(fn, nu, nt, pick, flip){ const P=[]; const v=new THREE.Vector3(), put=(u,t)=>{ const a=fn(u,t); P.push(a[0],a[1],a[2]); };
    for(let i=0;i<nu;i++){ if(!pick(i)) continue; for(let j=0;j<nt;j++){ const a=[i/nu,j/nt], b=[(i+1)/nu,j/nt], c=[(i+1)/nu,(j+1)/nt], d=[i/nu,(j+1)/nt]; (flip?[a,b,c,a,c,d]:[a,c,b,a,d,c]).forEach(q=>put(q[0],q[1])); } }
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.computeVertexNormals(); return g; }
  const SEG=K0=>Math.PI*2/K0;
  /* 여덟 모 지붕 한 층 */
  function roof8(put, y0, r0, r1, H, lift, snow){ const N=8, A=SEG(N), pt=(s,u,t,dy)=>{ const a=s*A+A/2, b=a+A, c=Math.abs(2*u-1), rr=r0+(r1-r0)*t, k=1+.07*Math.pow(c,4)*t; const x=(Math.sin(a)*(1-u)+Math.sin(b)*u)*rr*k, z=(Math.cos(a)*(1-u)+Math.cos(b)*u)*rr*k; return [x, y0+H*Math.pow(1-t,1.55)+lift*Math.pow(c,3)*t*t*t+(dy||0), z]; };
    for(let s=0;s<N;s++){ const f=(u,t)=>pt(s,u,t); put(strips(f,9,6,i=>i%2===0,false),0x46536b); put(strips(f,9,6,i=>i%2===1,false),0x5b6a86); put(strips((u,t)=>pt(s,u,t,-.1),4,3,()=>true,true),0x2f9a80);
      put(strips((u,t)=>{ const p=pt(s,u,1), q=pt(s,u,1,-.12); return t<.5?p:q; },9,2,i=>i%2===0,false),0x7f8ea8); put(strips((u,t)=>{ const p=pt(s,u,1), q=pt(s,u,1,-.12); return t<.5?p:q; },9,2,i=>i%2===1,false),0x39445a);
      if(snow) put(strips((u,t)=>{ const e=snow*(.86+.14*Math.sin(u*9+s*2.1)); return pt(s,u,t*e,.045); },6,3,()=>true,false),0xf4f9ff);
      const P=[]; for(let j=0;j<=6;j++){ const p=pt(s,0,j/6,.045); P.push(new THREE.Vector3(p[0],p[1],p[2])); } put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),7,.055,5,false),0x8392ad); const e=pt(s,0,1,.09); put(K.SPH(8,6),0xdfe6f2,e[0],e[1],e[2],{s:.085}); }
  }
  /* 맞배 지붕 (기와 문) — 길이 L(x) · 깊이 D(z) */
  function roofG(put, y0, L, D, H, lift){ const f=(sg,dy)=>(u,t)=>{ const x=(u-.5)*L, c=Math.abs(2*u-1); return [x, y0+H*Math.pow(1-t,1.5)+lift*c*c*(.35+.65*t)+(dy||0), sg*D/2*t]; };
    [1,-1].forEach(sg=>{ const fl=sg<0; put(strips(f(sg),26,5,i=>i%2===0,fl),0x46536b); put(strips(f(sg),26,5,i=>i%2===1,fl),0x5b6a86); put(strips(f(sg,-.09),6,2,()=>true,!fl),0x2f9a80); put(strips((u,t)=>{ const p=f(sg)(u,1); return [p[0],p[1]-(t<.5?0:.11),p[2]]; },26,2,i=>i%2===0,fl),0x8a98b2); put(strips((u,t)=>{ const e=.42+.1*Math.sin(u*17+sg); return f(sg,.04)(u,t*e); },14,3,()=>true,fl),0xf4f9ff); });
    const P=[]; for(let i=0;i<=8;i++){ const p=f(1)(i/8,0); P.push(new THREE.Vector3(p[0]*1.01,p[1]+.05,0)); } put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),12,.085,6,false),0xdfe6f2); [-1,1].forEach(s=>put(K.SPH(8,6),GD,s*L*.505,y0+H+lift*.35+.09,0,{s:.12})); }
  /* 복주머니 */
  function pouch(a,x,y,z,s,col,ry){ const q=(g,c,px,py,pz,o)=>{ const cs=Math.cos(ry||0), sn=Math.sin(ry||0); o=Object.assign({},o||{}); const S=o.s||1; delete o.s; a(g,c,x+(px*cs+pz*sn)*s,y+py*s,z+(-px*sn+pz*cs)*s,Object.assign(o,{ry:(o.ry||0)+(ry||0),sx:(o.sx||1)*S*s,sy:(o.sy||1)*S*s,sz:(o.sz||1)*S*s})); };
    q(K.SPH(14,10),col,0,.4,0,{sx:.52,sy:.42,sz:.4}); q(K.CYL(12),col,0,.76,0,{sx:.25,sy:.16,sz:.2}); q(K.ge("fr10",()=>new THREE.CylinderGeometry(1,.6,1,10)),col,0,.92,0,{sx:.4,sy:.2,sz:.3}); q(K.ge("trp",()=>new THREE.TorusGeometry(1,.17,6,14)),GD,0,.78,0,{rx:Math.PI/2,sx:.25,sy:.2,sz:.26});
    q(K.CYL(14),GD,0,.4,.375,{rx:Math.PI/2,sx:.17,sy:.05,sz:.17}); for(let i=0;i<5;i++){ const t=i/5*6.283+.3; q(K.SPH(6,5),WH,Math.cos(t)*.09,.4+Math.sin(t)*.09,.41,{sx:.05,sy:.05,sz:.025}); } q(K.SPH(6,5),RD===col?YE:RD,0,.4,.42,{s:.035});
    [-1,1].forEach(i=>{ q(K.CYL(5),GD,i*.13,.62,.3,{rz:i*.35,sx:.022,sy:.3,sz:.022}); q(K.CON(6),GD,i*.19,.45,.35,{sx:.05,sy:.14,sz:.05}); }); }
  /* 양 — 앞 = +z · 키 약 .85 · 색동 조끼 · 목에 복주머니 */
  function sheep(a,o){ o=o||{}; const wl=o.w||0xfffaf0, fc=o.f||0xffe2cc; a(K.SPH(14,10),wl,0,.5,0,{sx:.29,sy:.26,sz:.36}); const F=[[0,.72,-.2,.15],[0,.74,.06,.15],[.2,.6,-.26,.14],[-.2,.6,-.26,.14],[0,.52,-.36,.15],[.24,.46,.2,.12],[-.24,.46,.2,.12],[.2,.36,-.24,.13],[-.2,.36,-.24,.13],[0,.6,.27,.15],[.17,.68,-.02,.12],[-.17,.68,-.02,.12]]; F.forEach(p=>a(K.SPH(9,7),wl,p[0],p[1],p[2],{s:p[3]}));
    if(o.v!==0) for(let i=0;i<5;i++) a(K.CYL(18),SK5[(i+(o.i||0))%5],0,.51,-.15+i*.075,{rx:Math.PI/2,sx:.315,sy:.076,sz:.29});
    a(K.SPH(14,10),fc,0,.8,.43,{sx:.17,sy:.175,sz:.19}); a(K.SPH(10,8),fc,0,.75,.55,{sx:.11,sy:.09,sz:.1}); [[0,.98,.36,.12],[.09,.95,.4,.09],[-.09,.95,.4,.09],[0,.95,.46,.08]].forEach(p=>a(K.SPH(8,6),wl,p[0],p[1],p[2],{s:p[3]}));
    [-1,1].forEach(s=>{ a(K.SPH(6,5),0x3b2433,s*.085,.83,.585,{sx:.026,sy:.034,sz:.02}); a(K.SPH(6,5),0xff9aa8,s*.115,.765,.565,{sx:.035,sy:.024,sz:.02}); a(K.SPH(8,6),fc,s*.2,.8,.38,{rz:-s*.5,sx:.1,sy:.045,sz:.06}); if(o.h!==0) a(K.ge("horn",()=>new THREE.TorusGeometry(.075,.032,6,12,4.6)),0xe0b070,s*.165,.9,.36,{ry:Math.PI/2,rz:-.5}); [-.18,.2].forEach(z=>a(K.CYL(8),0x7a5a4a,s*.14,.14,z,{sx:.05,sy:.28,sz:.05})); });
    a(K.SPH(6,5),0xd98a7a,0,.77,.645,{sx:.03,sy:.02,sz:.02}); if(o.p!==0){ a(K.ge("neck",()=>new THREE.TorusGeometry(.15,.028,6,16)),o.p||RD,0,.67,.4,{rx:1.05}); a(K.SPH(8,6),o.p||RD,0,.55,.52,{sx:.075,sy:.07,sz:.06}); a(K.CYL(8),GD,0,.615,.52,{sx:.036,sy:.03,sz:.03}); }
    if(o.gat) gat(a,0,1.03,.38,.42); }
  /* 갓 */
  function gat(a,x,y,z,s,rz){ const o=q=>Object.assign({rz:rz||0},q); a(K.CYL(24),0x22242e,x,y,z,o({sx:.82*s,sy:.045*s,sz:.82*s})); a(K.ge("gc",()=>new THREE.CylinderGeometry(.82,1,1,18)),0x2b2e3a,x-Math.sin(rz||0)*.3*s,y+.3*s,z,o({sx:.4*s,sy:.58*s,sz:.4*s})); a(K.CYL(18),RD,x-Math.sin(rz||0)*.08*s,y+.08*s,z,o({sx:.41*s,sy:.1*s,sz:.41*s})); }
  /* 청사초롱 (위 빨강 · 아래 파랑) — 같은 모양 여러 개 */
  /* 광장 줄 기둥 넷 (town-fac 깃발 줄 끝) */
  const PPOLE=()=>{ const r=((window.ISLE_MAP5||{}).plaza||{r:6.5}).r*.86; return [0,1,2,3].map(k=>{ const a=k/4*6.283+.6; return [Math.cos(a)*r, Math.sin(a)*r]; }); };
  /* 가로등을 여기 세울까 (isle.js 가 물음) — 다른 가로등 · 광장 줄 기둥과 붙으면 안 세움 → 등불이 두세 개 뭉쳐 보이던 것 */
  const lampOk=(x,z,L)=>!L.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.9) && !PPOLE().some(q=>Math.hypot(q[0]-x,q[1]-z)<1.7);
  let LN=[]; const lan=(x,y,z,s)=>{ LN.push([x,z,y,s||1,TG]); K.bl().push([x,y+.02*(s||1),z,6,.24*(s||1)]); };
  function lanGeo(){ const q=K.Bag(), a=(g,c,x,y,z,o)=>q.add(g,c,x,y,z,o), F=K.ge("lf",()=>new THREE.CylinderGeometry(1,1.08,1,8)), F2=K.ge("lf2",()=>new THREE.CylinderGeometry(1.08,1,1,8)); a(K.CYL(8),GD,0,.255,0,{sx:.1,sy:.05,sz:.1}); a(F,0xff4a3d,0,.12,0,{sx:.15,sy:.22,sz:.15}); a(K.CYL(8),0xffdf7a,0,.005,0,{sx:.168,sy:.03,sz:.168}); a(F2,0x2f86ea,0,-.1,0,{sx:.15,sy:.19,sz:.15}); a(K.CYL(8),GD,0,-.215,0,{sx:.1,sy:.045,sz:.1}); a(K.CYL(5),0xff5a4a,0,-.32,0,{sx:.022,sy:.18,sz:.022}); a(K.CYL(4),0x5a3a30,0,.32,0,{sx:.01,sy:.12,sz:.01}); return q.mesh().geometry; }
  /* 가로등 자리 — 옛 자리 가운데 서로 붙어 있는 것(1.7 안)은 하나만 → 등불이 두세 개 뭉쳐 보이던 것 */
  function lampU(){ const L=[]; K.lampSpots().forEach(q=>{ if(!L.some(a=>Math.hypot(a[0]-q[0],a[1]-q[1])<1.7)) L.push(q); }); return L; }
  /* 등불 세우개 (문 양옆 · 집 앞) */
  function stand(A,x,z,h,dx,dz){ A(K.CYL(8),0x7a3b22,x,h/2,z,{sx:.04,sy:h,sz:.04}); A(K.CYL(8),0x9aa3b4,x,.05,z,{sx:.13,sy:.1,sz:.13}); A(K.BOX(),0x7a3b22,x+dx*.13,h-.03,z+dz*.13,{ry:Math.atan2(-dz,dx),sx:.34,sy:.045,sz:.045}); A(K.SPH(8,6),GD,x,h+.03,z,{s:.06}); lan(x+dx*.26,h-.38,z+dz*.26,.74); }

  /* ── 🔔 종각 ── */
  function pavil(G,B){ const par=K.M4(BELL[0]+C.OX,0,BELL[1]+C.OZ,{ry:BRY}), a=sub(B,par), N=8, A8=Math.PI/4, put=(g,c,x,y,z,o)=>a(g,c,x||0,y||0,z||0,o), CR=1.72, OCT=(k,rt)=>K.ge("oc"+k,()=>{ const g=new THREE.CylinderGeometry(rt||.96,1,1,8); g.rotateY(Math.PI/8); return g; });
    a(OCT("a"),0xb9b3a8,0,.13,0,{sx:2.28,sy:.26,sz:2.28}); a(OCT("a"),0xd8d2c6,0,.36,0,{sx:2.02,sy:.2,sz:2.02}); a(OCT("a"),0xb98a5a,0,.475,0,{sx:1.86,sy:.05,sz:1.86}); a(K.BOX(),0xc9c3b7,0,.12,2.2,{sx:1.1,sy:.24,sz:.5}); a(K.SPH(20,6),0xeaf3fc,0,-.02,0,{sx:2.75,sy:.1,sz:2.75});
    for(let i=0;i<N;i++){ const t=i*A8+A8/2, x=Math.sin(t)*CR, z=Math.cos(t)*CR; a(K.CYL(10),0xcfc9bd,x,.52,z,{sx:.2,sy:.12,sz:.2}); a(K.CYL(12),0xc8372e,x,2.05,z,{sx:.125,sy:3.0,sz:.125}); a(K.CYL(12),0x2f9a80,x,3.42,z,{sx:.135,sy:.34,sz:.135}); a(K.CYL(12),YE,x,3.23,z,{sx:.14,sy:.05,sz:.14}); a(K.BOX(),BU,x*1.08,3.66,z*1.08,{ry:t,sx:.26,sy:.16,sz:.36}); a(K.BOX(),YE,x*1.16,3.66,z*1.16,{ry:t,sx:.12,sy:.1,sz:.14});
      /* 단청 들보 */
      const m=i*A8, mr=CR*Math.cos(A8/2), mx=Math.sin(m)*mr, mz=Math.cos(m)*mr, len=2*CR*Math.sin(A8/2), pb=(c,u,y,w,h,d)=>a(K.BOX(),c,mx+Math.cos(m)*u+Math.sin(m)*(d||0),y,mz-Math.sin(m)*u+Math.cos(m)*(d||0),{ry:m,sx:w,sy:h,sz:.16});
      pb(0x2f9a80,0,3.5,len,.26); pb(0xc8372e,0,3.72,len,.16); [-1,1].forEach(s=>{ pb(RD,s*len*.36,3.5,.12,.262,.012); pb(YE,s*len*.27,3.5,.05,.262,.012); pb(BU,s*len*.2,3.5,.08,.262,.012); }); a(K.CYL(10),YE,mx*1.055,3.5,mz*1.055,{ord:"YXZ",ry:m,rx:Math.PI/2,sx:.085,sy:.03,sz:.085}); a(K.CYL(10),RD,mx*1.066,3.5,mz*1.066,{ord:"YXZ",ry:m,rx:Math.PI/2,sx:.045,sy:.03,sz:.045});
      if(i%2===0 && i){ [-1,1].forEach(()=>{}); pb(0xa93027,0,.95,len,.07); pb(0xa93027,0,.72,len,.05); for(let q=-2;q<=2;q++) pb(0xc8372e,q*.2,.74,.045,.42); } }
    roof8(put,3.78,.95,2.72,1.12,.42,.42);
    a(OCT("a"),0xc8372e,0,4.98,0,{sx:.98,sy:.62,sz:.98}); for(let i=0;i<N;i++){ const m=i*A8, mr=.93*Math.cos(A8/2); a(K.BOX(),0xffe9a8,Math.sin(m)*mr,4.98,Math.cos(m)*mr,{ry:m,sx:.42,sy:.34,sz:.05}); a(K.BOX(),0x7a3b22,Math.sin(m)*(mr+.012),4.98,Math.cos(m)*(mr+.012),{ry:m,sx:.035,sy:.34,sz:.05}); a(K.BOX(),0x7a3b22,Math.sin(m)*(mr+.012),4.98,Math.cos(m)*(mr+.012),{ry:m,sx:.42,sy:.035,sz:.05}); }
    a(OCT("a"),0x2f9a80,0,5.3,0,{sx:1.12,sy:.12,sz:1.12}); roof8(put,5.36,.1,1.75,1.05,.32,.5);
    [[6.42,.17],[6.68,.13],[6.87,.09]].forEach(([y,s])=>a(K.SPH(12,9),GD,0,y,0,{s})); a(K.CON(10),GD,0,7.08,0,{sx:.06,sy:.32,sz:.06});
    /* 처마 끝 등불 · 이름판 */
    { const cs=Math.cos(BRY), sn=Math.sin(BRY); for(let i=0;i<N;i++){ const t=i*A8+A8/2, q=2.62, lx=Math.sin(t)*q, lz=Math.cos(t)*q; lan(BELL[0]+lx*cs+lz*sn,3.62,BELL[1]-lx*sn+lz*cs,1.05); } }
    /* 종 (따로 = 흔들림) */
    const W=new THREE.Group(); W.position.set(BELL[0]+C.OX,3.3,BELL[1]+C.OZ); W.rotation.y=BRY; W.userData.solo=1; W.userData.noSnow=1; W.name="nyBell"; G.add(W); const S=new THREE.Group(); W.add(S);
    const q=K.Bag(), b=(g,c,x,y,z,o)=>q.add(g,c,x,y,z,o), BZ=0xc99a45, LG=K.ge("bell",()=>new THREE.LatheGeometry([[.001,1.72],[.2,1.72],[.42,1.66],[.58,1.5],[.68,1.2],[.735,.8],[.765,.4],[.78,.12],[.79,0],[.7,0],[.68,.3],[.6,1.1],[.001,1.5]].map(p=>new THREE.Vector2(p[0],p[1])),28)); b(LG,BZ,0,-2.2,0,{sx:1.08,sz:1.08});
    [[.1,.855,.05,0xe9c46a],[.24,.85,.025,0xe9c46a],[1.24,.74,.045,0xe9c46a]].forEach(([y,r,d,c])=>b(K.ge("bt"+y,()=>new THREE.TorusGeometry(r,d,6,30)),c,0,-2.2+y,0,{rx:Math.PI/2})); [0,1,2,3].forEach(i=>{ const t=i*Math.PI/2; b(K.CYL(16),0xe9c46a,Math.sin(t)*.83,-1.76,Math.cos(t)*.83,{ord:"YXZ",ry:t,rx:Math.PI/2-.05,sx:.19,sy:.05,sz:.19}); b(K.CYL(12),BZ,Math.sin(t)*.855,-1.76,Math.cos(t)*.855,{ord:"YXZ",ry:t,rx:Math.PI/2-.05,sx:.11,sy:.05,sz:.11}); b(K.SPH(8,6),0xffe39a,Math.sin(t)*.88,-1.76,Math.cos(t)*.88,{s:.05}); const u=t+Math.PI/4; for(let j=0;j<9;j++){ const du=((j%3)-1)*.13, dy=(Math.floor(j/3)-1)*.1; b(K.SPH(6,5),0xffe39a,Math.sin(u+du)*.765,-1.16+dy,Math.cos(u+du)*.765,{s:.032}); } });
    b(K.ge("hook",()=>new THREE.TorusGeometry(.14,.05,7,16)),0xe9c46a,0,-.36,0,{}); b(K.CYL(8),0x5b4a3a,0,-.12,0,{sx:.04,sy:.34,sz:.04}); const bm=q.mesh(); S.add(bm); X.bell=S; a(K.BOX(),0x7a3b22,0,3.36,0,{sx:3.1,sy:.16,sz:.2});
    /* 당목 (통나무) */
    const L=K.Bag(), l=(g,c,x,y,z,o)=>L.add(g,c,x,y,z,o); l(K.CYL(12),0xa8703f,-1.55,-1.72,0,{rz:Math.PI/2,sx:.12,sy:1.2,sz:.12}); [-1.0,-2.1].forEach(x=>{ l(K.CYL(12),GD,x,-1.72,0,{rz:Math.PI/2,sx:.128,sy:.06,sz:.128}); l(K.CYL(5),0xe8d9b8,x+.08,-.86,0,{sx:.016,sy:1.66,sz:.016}); }); l(K.CYL(12),0xe9cf9a,-.955,-1.72,0,{rz:Math.PI/2,sx:.1,sy:.02,sz:.1}); const lm=L.mesh(); const LW=new THREE.Group(); LW.add(lm); W.add(LW); X.log=LW; }

  /* ── 🍲 큰 떡국 ── */
  function soup(G,B){ const ry=Math.atan2(-SOUP[0],-SOUP[1]), a=sub(B,K.M4(SOUP[0]+C.OX,0,SOUP[1]+C.OZ,{ry})), oc=K.ge("oct",()=>{ const g=new THREE.CylinderGeometry(1,1,1,8); g.rotateY(Math.PI/8); return g; }), hf=K.ge("bowl",()=>new THREE.LatheGeometry([[.001,0],[.42,0],[.46,.08],[.78,.22],[1.0,.5],[1.06,.78],[1.0,.78],[.94,.5],[.001,.3]].map(p=>new THREE.Vector2(p[0],p[1])),30));
    a(K.SPH(20,6),0xeaf3fc,0,-.02,0,{sx:2.1,sy:.1,sz:2.1}); a(oc,0x8a3b25,0,.42,0,{sx:1.78,sy:.12,sz:1.78}); a(oc,0xb0522f,0,.485,0,{sx:1.62,sy:.03,sz:1.62}); for(let i=0;i<8;i++){ const t=i*Math.PI/4; a(K.BOX(),0x8a3b25,Math.sin(t)*1.63,.52,Math.cos(t)*1.63,{ry:t,sx:1.36,sy:.09,sz:.06}); if(i%2) a(K.CYL(8),0x7a3220,Math.sin(t)*1.3,.18,Math.cos(t)*1.3,{ord:"YXZ",ry:t,rx:.12,sx:.12,sy:.38,sz:.12}); }
    a(hf,WH,0,.5,-.1); a(K.ge("br",()=>new THREE.TorusGeometry(1.03,.035,6,34)),BU,0,1.27,-.1,{rx:Math.PI/2}); a(K.ge("br2",()=>new THREE.TorusGeometry(.93,.02,6,34)),BU,0,.88,-.1,{rx:Math.PI/2}); for(let i=0;i<8;i++){ const t=i/8*6.283; a(K.SPH(7,5),BU,Math.sin(t)*1.0,1.05,-.1+Math.cos(t)*1.0,{ord:"YXZ",ry:t,sx:.07,sy:.09,sz:.03}); }
    a(K.CYL(30),0xfff0cf,0,1.17,-.1,{sx:.985,sy:.03,sz:.985}); const RC=[]; for(let i=0;i<15;i++){ const t=i*2.4, r=.2+.68*Math.sqrt((i+.5)/15); RC.push([Math.cos(t)*r,Math.sin(t)*r,t]); } RC.forEach((p,i)=>{ a(K.CYL(16),0xffffff,p[0],1.2+(i%3)*.012,-.1+p[1],{ry:p[2],rx:(i%2?.12:-.1),sx:.21,sy:.045,sz:.14}); });
    for(let i=0;i<6;i++) a(K.BOX(),i%2?0xffd84a:0xffc21f,-.18+i*.07,1.27+(i%2)*.02,-.2+(i%3)*.05,{ry:.5+i*.16,sx:.05,sy:.035,sz:.42}); [[.32,-.42,.3],[.45,.12,1.1],[-.42,-.4,2]].forEach(([x,z,r])=>a(K.BOX(),0x23402f,x,1.26,-.1+z,{ry:r,sx:.24,sy:.02,sz:.16})); [[-.35,.28],[-.2,.4],[-.45,.12],[.1,.42]].forEach(([x,z],i)=>a(K.SPH(8,6),0x8a5233,x,1.26,-.1+z,{sx:.1,sy:.05,sz:.075,ry:i})); [[.2,.3],[.05,-.5],[-.6,-.1],[.62,-.18],[.35,.5],[-.1,.12]].forEach(([x,z],i)=>a(K.ge("on",()=>new THREE.TorusGeometry(.05,.02,5,10)),0x5fbf4a,x,1.27,-.1+z,{rx:Math.PI/2})); [[.12,-.2,.4],[.24,-.05,1.3]].forEach(([x,z,r])=>a(K.BOX(),0xe8413c,x,1.31,-.1+z,{ry:r,sx:.018,sy:.018,sz:.24}));
    /* 숟가락 · 젓가락 · 김치 · 전 */
    a(K.SPH(12,8),GD,1.24,.56,.42,{sx:.13,sy:.05,sz:.18}); a(K.BOX(),GD,1.24,.56,-.1,{sx:.05,sy:.035,sz:.95}); [1.42,1.5].forEach(x=>a(K.CYL(6),0xd9a441,x,.56,.1,{rx:Math.PI/2,sx:.02,sy:1.2,sz:.02}));
    a(K.ge("dish",()=>new THREE.CylinderGeometry(1,.7,1,18)),WH,-1.08,.57,.92,{sx:.3,sy:.13,sz:.3}); [[-.08,.02],[.08,-.05],[.02,.1],[-.03,-.1]].forEach(([x,z],i)=>a(K.BOX(),i%2?0xe8512f:0xd93a26,-1.08+x,.66+i*.012,.92+z,{ry:i*.7,sx:.2,sy:.06,sz:.13})); a(K.ge("dish",()=>0),WH,-.2,.57,1.25,{sx:.3,sy:.1,sz:.26}); [0,1,2].forEach(i=>{ a(K.CYL(14),0xffd76a,-.28+i*.09,.64+i*.035,1.25,{sx:.13,sy:.035,sz:.13}); a(K.SPH(5,4),i%2?GR:RD,-.28+i*.09,.665+i*.035,1.25,{sx:.03,sy:.015,sz:.03}); });
    /* 김 */
    const cv=document.createElement("canvas"); cv.width=cv.height=64; const c=cv.getContext("2d"), gr=c.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,"rgba(255,255,255,.9)"); gr.addColorStop(1,"rgba(255,255,255,0)"); c.fillStyle=gr; c.fillRect(0,0,64,64); const tx=new THREE.CanvasTexture(cv); X.steam=[]; for(let i=0;i<(K.LOWD()?2:4);i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthWrite:false,opacity:0})); s.position.set(SOUP[0]+C.OX,1.4,SOUP[1]+C.OZ); s.raycast=()=>{}; s.userData.noFade=1; G.add(s); X.steam.push(s); } }

  /* ── 🪧 기와 문 · 이름판 ── */
  function gates(G,B){ GATE.forEach(g=>{ const a=sub(B,K.M4(g.x+C.OX,0,g.z+C.OZ)), put=(q,c,x,y,z,o)=>a(q,c,x||0,y||0,z||0,o), w=g.w; [-1,1].forEach(s=>{ a(K.BOX(),0xc9c3b7,s*w,.13,0,{sx:.52,sy:.26,sz:.52}); a(K.CYL(14),0xc8372e,s*w,1.75,0,{sx:.17,sy:3.1,sz:.17}); a(K.CYL(14),0x2f9a80,s*w,3.05,0,{sx:.18,sy:.36,sz:.18}); a(K.CYL(14),YE,s*w,2.84,0,{sx:.185,sy:.06,sz:.185}); a(K.CYL(14),YE,s*w,.42,0,{sx:.185,sy:.06,sz:.185}); a(K.BOX(),BU,s*w,3.4,0,{sx:.34,sy:.16,sz:.62}); });
      a(K.BOX(),0x2f9a80,0,3.36,0,{sx:w*2+.6,sy:.22,sz:.26}); a(K.BOX(),0xc8372e,0,3.55,0,{sx:w*2+.8,sy:.16,sz:.3}); a(K.BOX(),0x2f9a80,0,2.62,0,{sx:w*2,sy:.13,sz:.18}); for(let i=-3;i<=3;i++) if(i) a(K.BOX(),SK5[(i+3)%4],i*.72,3.36,0,{sx:.16,sy:.225,sz:.28}); roofG(put,3.66,w*2+1.5,1.35,.6,.26);
      [-1,1].forEach(s=>lan(g.x+s*(w-.5),2.16,g.z,1.0)); });
    const cv=document.createElement("canvas"); cv.width=1024; cv.height=232; const c=cv.getContext("2d"); c.fillStyle="#7d1f1a"; c.fillRect(0,0,1024,232); c.fillStyle="#b52c24"; c.fillRect(14,14,996,204); c.strokeStyle="#ffcf3d"; c.lineWidth=8; c.strokeRect(24,24,976,184); c.fillStyle="#ffe27a"; c.textAlign="center"; c.textBaseline="middle"; c.lineJoin="round"; c.font="900 98px 'Baloo 2','Jua',sans-serif"; c.strokeStyle="#6b1410"; c.lineWidth=14; const tt="HAPPY NEW YEAR"; c.strokeText(tt,512,122,880); c.fillText(tt,512,122,880);
    const tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; tx.anisotropy=4; const g0=new THREE.PlaneGeometry(2.7,.6), im=new THREE.InstancedMesh(g0,new THREE.MeshBasicMaterial({map:tx}),4), d=new THREE.Object3D(); GATE.forEach((g,i)=>[0,1].forEach(k=>{ d.position.set(g.x+C.OX,2.99,g.z+C.OZ+(k?-.11:.11)); d.rotation.set(0,k?Math.PI:0,0); d.updateMatrix(); im.setMatrixAt(i*2+k,d.matrix); })); im.frustumCulled=false; im.userData.noSnow=1; im.userData.solo=1; G.add(im); X.sign=im;
    GATE.forEach(g=>{ const a=sub(B,K.M4(g.x+C.OX,0,g.z+C.OZ)); a(K.BOX(),0x5e1814,0,2.99,0,{sx:2.86,sy:.7,sz:.19}); }); }

  const yawC=()=>{ try{ const e=camera.matrixWorld.elements; return Math.atan2(-e[2],e[0]); }catch(e){ return 0; } };   /* 카메라 오른쪽 방향 → 글자 · 하트가 늘 바로 보이게 */

  /* ── 🎆 불꽃 — 점 한 덩어리 · 움직임은 셰이더 ── */
  const NB=10, FCOL=[0xff5148,0xffd23f,0x46b1ff,0x5fe08a,0xff8ad0,0xffffff,0xffa53d,0xb58bff];
  const FU={uT:{value:0}, uPx:XMAS.US.uPx, uN:XMAS.US.uN, uYaw:{value:0}, uO:{value:Array.from({length:NB},()=>new THREE.Vector4(0,-99,0,-99))}, uK:{value:Array.from({length:NB},()=>new THREE.Vector4(1,1,1,1))}};
  function fwMesh(low){ const np=low?80:150, nt=low?200:300, dir=[], inf=[], rnd=()=>Math.random();
    for(let b=0;b<NB-1;b++){ const kind=b%5; for(let i=0;i<np;i++){ let x,y,z; if(kind===3){ const t=i/np*6.283; x=16*Math.pow(Math.sin(t),3)/17; y=(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/17; z=(rnd()-.5)*.08; } else if(kind===4){ const t=i/np*10, k=Math.floor(t), f=t-k, r=q=>q%2?.42:1, a0=k/10*6.283+1.5708, a1=(k+1)/10*6.283+1.5708; x=Math.cos(a0)*r(k)*(1-f)+Math.cos(a1)*r(k+1)*f; y=Math.sin(a0)*r(k)*(1-f)+Math.sin(a1)*r(k+1)*f; z=(rnd()-.5)*.08; } else { const u=rnd()*2-1, t=rnd()*6.283, q=Math.sqrt(1-u*u), r=kind===1?(i%2?1:.5):.82+rnd()*.2; x=Math.cos(t)*q*r; y=u*r; z=Math.sin(t)*q*r; } dir.push(x,y,z); inf.push(b,rnd(),kind>=3?1:0); } }
    /* 마지막 = 해 숫자 */
    { const arc=(cx,cy,rx,ry,a0,a1,n)=>Array.from({length:n+1},(_,i)=>{ const a=(a0+(a1-a0)*i/n)*Math.PI; return [cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]; });
      const DG={0:[arc(.5,.8,.5,.8,0,2,28)], 1:[[[.15,1.25],[.55,1.6],[.55,0]]], 2:[arc(.5,1.12,.47,.48,1,-.18,16).concat([[0,0],[1,0]])], 3:[arc(.45,1.2,.45,.4,.85,-.5,14).concat(arc(.45,.42,.52,.42,.5,-.85,16))], 4:[[[.72,0],[.72,1.6],[0,.5],[1,.5]]], 5:[[[.95,1.6],[.15,1.6],[.08,.92]].concat(arc(.46,.52,.5,.52,.72,-.85,18))], 6:[arc(.5,.5,.5,.5,0,2,22), [[.02,.6],[.3,1.25],[.75,1.6]]], 7:[[[0,1.6],[1,1.6],[.38,0]]], 8:[arc(.5,1.18,.42,.42,0,2,20), arc(.5,.4,.5,.4,0,2,22)], 9:[arc(.5,1.1,.5,.5,0,2,22), [[.98,1.0],[.7,.35],[.25,0]]]};
      const Y=String(year()).split(""), seg=[]; let tot=0; Y.forEach((d,k)=>(DG[d]||[]).forEach(L=>{ for(let i=1;i<L.length;i++){ const l=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]); seg.push([k*1.42+L[i-1][0],L[i-1][1],k*1.42+L[i][0],L[i][1],l]); tot+=l; } })); const wd=Y.length*1.42-.42;
      let q=0, at=0; for(let i=0;i<nt;i++){ const t=(i+.5)/nt*tot; while(q<seg.length-1 && at+seg[q][4]<t){ at+=seg[q][4]; q++; } const e=seg[q], u=Math.min(1,(t-at)/Math.max(.001,e[4])); dir.push(((e[0]+(e[2]-e[0])*u)-wd/2)*4/wd+(rnd()-.5)*.03, ((e[1]+(e[3]-e[1])*u)-.8)*4/wd+(rnd()-.5)*.03, (rnd()-.5)*.03); inf.push(NB-1,rnd(),2); } }
    const n=dir.length/3, g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute("dir",new THREE.Float32BufferAttribute(dir,3)); g.setAttribute("inf",new THREE.Float32BufferAttribute(inf,3));
    const m=new THREE.ShaderMaterial({uniforms:FU, transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendEquation:THREE.AddEquation,
      vertexShader:"attribute vec3 dir; attribute vec3 inf; uniform float uT,uPx,uYaw,uN; uniform vec4 uO["+NB+"]; uniform vec4 uK["+NB+"]; varying vec3 vK; varying float vA,vO; void main(){ vO=step(1.5,inf.z); int b=int(inf.x+.5); vec4 O=uO[b], C=uK[b]; float a=uT-O.w; vec3 p=O.xyz; vA=0.; float sz=.13; if(a>0. && a<5.4){ if(a<.55){ float k=a/.55, lag=inf.y*2.2; float q=clamp(k-lag,0.,1.); p.y-=(1.-q*(2.-q))*3.2; p.x+=sin(q*9.+O.w)*.05; vA=inf.y<.13?(1.-lag*3.2)*step(lag+.01,k)*.9:0.; sz=.05*(1.-lag*2.2); vO=-1.; } else { float t=a-.55, R=C.w, s=1.-exp(-3.2*t); vec3 d=dir; if(inf.z>.5){ float c=cos(uYaw), n=sin(uYaw); d=vec3(d.x*c+d.z*n,d.y,-d.x*n+d.z*c); } p+=d*R*s; float hold=inf.z>1.5?2.2:0.; p.y-=.28*t*t*(inf.z>.5?.25:1.); float life=(inf.z>.5?1.9:1.55)+hold+inf.y*.6; float f=1.-smoothstep(life*.45,life,t); float tw=.62+.38*sin(uT*(14.+inf.y*16.)+inf.y*60.); vA=f*mix(1.,tw,smoothstep(.35,1.1,t))*smoothstep(.05,.24,t); sz=mix(.15,.1,min(1.,t))*(inf.z>1.5?mix(1.75,1.25,uN):1.); } sz*=clamp(C.w/1.5,.3,1.3); } vec4 q=viewMatrix*vec4(p,1.); gl_Position=vA>.01?projectionMatrix*q:vec4(2.,2.,2.,1.); vK=vO<-.5?vec3(1.,.72,.25):mix(C.rgb,vec3(1.,.96,.8),inf.y<.22?.75:0.); vO=max(vO,0.); gl_PointSize=clamp(sz*uPx/max(.1,-q.z)*mix(1.25,2.6,uN),2.,60.); }",
      fragmentShader:"uniform float uN; varying vec3 vK; varying float vA,vO; void main(){ float d=length(gl_PointCoord-.5)*2.; float core=1.-smoothstep(mix(.62,mix(.22,.34,vO),uN),mix(.98,mix(.44,.56,vO),uN),d); float halo=pow(max(0.,1.-d),2.)*uN*.75; vec3 c=mix(vK,vK*.6+vec3(.55),uN*.55*(1.-vO*.6))*core+vK*halo; c=mix(c,vec3(.42,.03,.02)*core,vO*(1.-uN)*smoothstep(.5,.62,d)); float a=core*vA; if(a+halo*vA<.01) discard; gl_FragColor=vec4(c*vA,a);\n#include <encodings_fragment>\n}"});
    const p=new THREE.Points(g,m); p.frustumCulled=false; p.raycast=()=>{}; p.renderOrder=9; p.userData.noFade=1; p.visible=false; return p; }
  const BV=new THREE.Vector3(), CC=new THREE.Color(); let fi=0;
  /* 화면 위쪽(sx,sy = -1~1)에 보이는 자리를 골라 터뜨림 */
  function boom(sx,sy,R,delay,slot,col){ if(!X || !X.fw) return; const b=slot==null?(fi=(fi+1)%(NB-1)):slot; BV.set(sx,sy,.5).unproject(camera).sub(camera.position).normalize(); let d=11.5; if(BV.y<0){ const m=(camera.position.y-2.9)/-BV.y; d=Math.max(5.5,Math.min(d,m)); } const O=FU.uO.value[b], k=FU.uK.value[b]; O.set(camera.position.x+BV.x*d, camera.position.y+BV.y*d, camera.position.z+BV.z*d, T+(delay||0)); CC.set(col==null?FCOL[Math.floor(Math.random()*FCOL.length)]:col).convertSRGBToLinear(); k.set(CC.r,CC.g,CC.b,R*d/11.5); X.fw.visible=true; X.fwT=Math.max(X.fwT||0,T+(delay||0)+5.5); pop((delay||0)+.55, R); }
  /* 📐 카메라 = 세로 화면(휴대폰 · 패드 세로)에서는 좁으니 덜 벌림 */
  function show(){ if(!X) return; const pt=camera.aspect<1, w=pt?.62:.72; [[-.6,.62],[.55,.7],[-.15,.8],[.7,.48],[-.75,.42],[.2,.6]].forEach((p,i)=>boom(p[0]*w/.72,p[1],pt?1.35:1.9,i*.3,null,FCOL[i])); boom(0,.5,Math.min(2.3,4.4*Math.tan(camera.fov*Math.PI/360)*camera.aspect),2.0,NB-1,0xffd23f); [[-.78,.72],[.78,.72],[0,.86]].forEach((p,i)=>boom(p[0]*w/.72,p[1],pt?.8:1.2,3.0+i*.3,null,FCOL[(i*2+1)%8])); }

  /* ── 짓기 ── */
  function build(){ X=null; if(!on() || !C || !ISLE.G) return; K=XMAS.kit(C); LN=[]; const G=ISLE.G, n0=G.children.length, OX=C.OX, OZ=C.OZ, low=K.LOWD(); X={G, fwN:4};
    const B=K.Bag(), A=(g,col,x,y,z,o)=>{ B.add(g,col,x+OX,y,z+OZ,o); B.L[B.L.length-1].tg=TG; }, AT=(x,z,ry,s,y)=>sub(B,K.M4(x+OX,y||0,z+OZ,{ry:ry||0,s:s||1})), BL=K.bl();
    TG="종각"; pavil(G,B); TG="떡국"; soup(G,B); TG="문"; gates(G,B); TG="";
    /* 🐑 종각 둘레를 도는 양 여섯 (짝 · 홀이 번갈아 폴짝) */
    { X.par=[0,1].map(k=>{ const q=K.Bag(); for(let i=k;i<4;i+=2){ const t=i/4*6.283, r=3.05; sheep(sub(q,K.M4(Math.cos(t)*r,0,Math.sin(t)*r,{ry:-t,s:.86})),{i, p:[RD,BU,GR,YE,RD,BU][i], gat:i===0, w:i===3?0xffe4d6:0xfffaf0}); } const m=q.mesh(), W=new THREE.Group(); W.position.set(BELL[0]+OX,0,BELL[1]+OZ); W.add(m); W.userData.solo=1; W.userData.noSnow=1; W.name="nySheep"+k; G.add(W); return W; }); }
    /* ⛄ 갓 쓴 눈사람 · 🐑 양 */
    { TG="풍선"; const a=AT(BAL[0],BAL[1],0,1); a(K.CYL(12),0x8a5a34,0,.1,0,{sx:.42,sy:.2,sz:.42}); a(K.CYL(12),0xf4f9ff,0,.21,0,{sx:.4,sy:.05,sz:.4}); [[-.3,-.2],[.3,-.2],[0,.33]].forEach(([x,z])=>a(K.CYL(5),0xc9a46a,x*.8,.95,z*.8,{sx:.018,sy:1.6,sz:.018})); }
    HOLD.forEach((p,i)=>{ TG="눈사람·양"+i; const a=AT(p[0],p[1],p[2],p[3]?1.02:1); if(p[3]) sheep(a,{i, p:i%2?BU:RD, gat:true}); else snowman(a,i); });
    /* 🎁 떡국 옆 복주머니 */
    TG="떡국 복주머니"; pouch(sub(B,K.M4(OX,0,OZ)),SOUP[0]+2.15,0,SOUP[1]+.55,.58,RD,.8);
    /* 🎏 가게 거리 — 가로지르는 색 전구 줄 (크리스마스 때와 같은 촘촘한 줄 · 큰 등불을 매달면 줄은 안 보이고 등불만 차양 · 길 위에 떠 보였음) */
    [[-17.3,3.1],[-25.2,3.1],[-32.6,3.3]].forEach(([z,w])=>{ TG="거리 줄"+z; K.strand([-w,4.0,z],[w,4.0,z],15,.6,{s:.11}); [-w,w].forEach(x=>{ A(K.CYL(10),0x9aa3b4,x,.06,z,{sx:.17,sy:.12,sz:.17}); A(K.CYL(10),0xd8d2c6,x,.15,z,{sx:.11,sy:.08,sz:.11}); /* (v785) 받침돌 — 눈 위에 막대만 꽂힌 것처럼 보였음 */ A(K.CYL(8),0xc8372e,x,2.0,z,{sx:.055,sy:4.0,sz:.055}); A(K.CYL(8),0x2f9a80,x,3.8,z,{sx:.068,sy:.3,sz:.068}); [[.55,WH],[.68,BU],[.81,YE],[.94,GR]].forEach(([y,c])=>A(K.CYL(8),c,x,y,z,{sx:.067,sy:.1,sz:.067})); A(K.SPH(8,6),GD,x,4.06,z,{s:.11}); }); });
    /* 🎏 광장 — 줄 = 오방색 깃발 + 작은 전구(town-fac 의 줄) · 줄 기둥 넷 = 청사초롱 기둥 (줄에 매단 큰 등불은 바닥 위에 떠 보여서 뺌) */
    { TG=""; PPOLE().forEach(([ex,ez],k)=>{ const l=Math.hypot(ex,ez), ux=ex/l, uz=ez/l; for(let i=1;i<16;i++){ const t=i/16; K.bulb(ex*t,3.8-.5*t-Math.sin(t*Math.PI)*.35+.02,ez*t,i%5,.09); }
      [[.5,RD],[.62,YE],[.74,BU]].forEach(([y,c])=>A(K.CYL(8),c,ex,y,ez,{sx:.09,sy:.1,sz:.09})); A(K.BOX(),0x5a2a1c,ex+ux*.17,2.2,ez+uz*.17,{ry:Math.atan2(-uz,ux),sx:.42,sy:.05,sz:.05}); TG="광장 기둥 등불"; lan(ex+ux*.33,1.86,ez+uz*.33,.95); TG=""; }); }
    /* 🏪 가게마다: 차양 끝 불빛 · 고드름 · 지붕에 갓/족두리/복주머니 */
    const XH=[], HAT={mart:["p",0,2.72,0,1.0,YE], fish:["p",.35,3.3,0,.85,BU], photo:["p",-.7,2.2,0,.8,GR], pet:["p",0,2.66,.2,.95,RD]};   /* 넷만 — 지붕마다 얹으니 어지러움 · 갓은 위에서 보면 까만 접시라 모두 복주머니로 */
    C.MAP.shopLots().forEach(L=>{ const k=L.sh[0]; TG="가게 "+k; const par=K.M4(L.x+OX,0,L.z+OZ,{ry:Math.atan2(-L.nx,-L.nz)}), at=(x,y,z)=>{ const v=new THREE.Vector3(x,y,z).applyMatrix4(par); return [v.x-OX,v.y,v.z-OZ]; }, h=HAT[k];
      if(h){ const b=K.Bag(), a=sub(b,par); if(h[0]==="g") gat(a,h[1],h[2],h[3],h[4]*.95,h[5]); else pouch(a,h[1],h[2],h[3],h[4],h[5]||RD,0); const hm=b.mesh(); hm.userData.noSnow=1; hm.userData.xhat=[L.x+OX, L.z+OZ]; XH.push(hm); }
      for(let i=0;i<8;i++){ const p=[-1.15+i*.33+(i%3)*.05,1.5,1.98], l=.16+((i*7)%5)*.05; B.L.push({g:K.CON(5),col:0xdff2ff,m:par.clone().multiply(K.M4(p[0],p[1]-l/2,p[2],{rx:Math.PI,sx:.045,sy:l,sz:.045}))}); } });
    /* 🏮 가로등 = 청사초롱 */
    TG="가로등"; const lamps=(X.lamps=lampU()); { const q=K.Bag(), a=(g,c,x,y,z,o)=>q.add(g,c,x,y,z,o), DK=0x5a2a1c; a(K.CYL(8),0x9aa3b4,0,.07,0,{sx:.14,sy:.14,sz:.14}); a(K.CYL(8),DK,0,1.05,0,{sx:.045,sy:2.0,sz:.045}); [[.5,RD],[.62,YE],[.74,BU]].forEach(([y,c])=>a(K.CYL(8),c,0,y,0,{sx:.056,sy:.1,sz:.056})); a(K.BOX(),DK,0,1.98,.16,{sx:.05,sy:.05,sz:.46}); a(K.SPH(8,6),GD,0,2.08,0,{s:.065});
      const m0=q.mesh(); K.instCells(G, m0.geometry, m0.material, lamps, (d,L)=>{ d.rotation.y=L[3]; }, 48); lamps.forEach(L=>lan(L[0]+Math.sin(L[3])*.32,1.64,L[1]+Math.cos(L[3])*.32,.86));
      try{ const gg=ISLE.glowG(); if(gg) gg.children.forEach(sp=>{ sp.position.y=1.62; sp.scale.set(2.6,2.6,1); sp.material.opacity=.34; sp.material.color.setHex(0xffa56a); }); }catch(e){} }
    /* 🌉 다리 난간 */
    (C.MAP.links||[]).forEach(L=>{ const dx=L[2]-L[0], dz=L[3]-L[1], len=Math.hypot(dx,dz), w=(L[4]||2)/2+.01, nx=-dz/len*w, nz=dx/len*w, st=low?1.5:.95; for(let s=1.2,i=0;s<len-1;s+=st,i++){ const x=L[0]+dx*s/len, z=L[1]+dz*s/len; K.bulb(x+nx,.52,z+nz,[0,1,3][i%3],.1); K.bulb(x-nx,.52,z-nz,[0,1,3][(i+1)%3],.1); } });
    /* 🏡 아이들 집 앞 — 등불 하나 · 복주머니 · 울타리 불빛 */
    const LP=lampU(); (ISLE.lots||[]).forEach((L,i)=>{ if(!L.owner) return; TG="집"+L.n; const fx=Math.sin(L.face), fz=Math.cos(L.face), sx=fz, sz=-fx, p=[L.x+fx*1.14-sx*1.12, L.z+fz*1.14-sz*1.12]; if(!LP.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<2.6)) stand(A,p[0],p[1],1.2,fx,fz); { const d=[L.x+fx*.95, L.z+fz*.95]; BL.push([d[0],.95,d[1],6,.1]); } });   /* 우체통 · 꽃 · 덤불이 있는 집 앞은 비워 두고 땅 모서리에 하나만 */
    /* 🚪 시설 · 오락실 문 양옆 등불 */
    { const D=K.doorList(); D.forEach((d,i)=>[-1,1].forEach(s=>{ TG="문 등불"+i; const x=d[0]-d[2]*d[5]+d[3]*s*d[4], z=d[1]-d[3]*d[5]-d[2]*s*d[4]; if(PPOLE().some(q=>Math.hypot(q[0]-d[0],q[1]-d[1])<3.2) || lamps.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.6)) return; stand(A,x,z,1.15,-d[3]*s,d[2]*s); }));   /* 광장 줄 기둥 · 가로등 옆이면 안 세움 (뭉침) */ X.doors=D.length; }
    /* 🎪 오락실 지붕 둘레 전구 */
    { const D={card:[2.42,3.16,2.12],draw:[2.32,3.12,2.02],c4:[2.16,2.4,1.76],bowl:[2.22,2.72,1.86],fruit:[2.4,2.74,0],arena:[2.24,2.72,0]}, SPm=C.MAP.spots; Object.keys(D).forEach(k=>{ const q=D[k], c0=SPm["mg"+k.charAt(0).toUpperCase()+k.slice(1)], m=window.MG && MG.DG && MG.DG[k] && MG.DG[k].m; if(!c0 || !m) return; const f=m.rotation.y, c=Math.cos(f), s=Math.sin(f), put=(u,v,i)=>BL.push([c0[0]+u*c+v*s, q[1], c0[1]-u*s+v*c, i%2?0:1, .13, i*.9]);
      if(q[2]){ const per=[[-q[0],q[2],q[0],q[2]],[q[0],q[2],q[0],-q[2]],[q[0],-q[2],-q[0],-q[2]],[-q[0],-q[2],-q[0],q[2]]]; let i=0; per.forEach(p=>{ const l=Math.hypot(p[2]-p[0],p[3]-p[1]), n=Math.round(l/.42); for(let j=0;j<n;j++) put(p[0]+(p[2]-p[0])*j/n, p[1]+(p[3]-p[1])*j/n, i++); }); } else { const n=Math.round(q[0]*6.283/.42/2)*2; for(let i=0;i<n;i++) put(Math.cos(i/n*6.283)*q[0], Math.sin(i/n*6.283)*q[0], i); } }); }
    /* 🛖 이글루 · ⛸ 얼음판 — 팽이 돌리기 */
    TG="이글루"; K.ice2(G,A,(rx,rz)=>{ TG="얼음판"; snowman(AT(rx+2.6,rz+1.9,-2.2+Math.PI),2); [[-2.9,-.9],[-2.4,1.8]].forEach(([u,v])=>stand(A,rx+u,rz+v,1.3,1,0));
      const q=K.Bag(), a=(g,c,x,y,z,o)=>q.add(g,c,x,y,z,o), cn=K.ge("top",()=>new THREE.CylinderGeometry(1,.12,1,18)); a(cn,0xd9a066,0,.3,0,{sx:.34,sy:.44,sz:.34}); [[.34,.53,RD],[.27,.545,YE],[.2,.56,BU],[.12,.575,WH]].forEach(([r,y,c])=>a(K.CYL(20),c,0,y,0,{sx:r,sy:.03,sz:r})); a(K.SPH(8,6),0x8a93a4,0,.06,0,{s:.05}); [0,1,2].forEach(i=>a(K.BOX(),WH,Math.cos(i*2.09)*.27,.42,Math.sin(i*2.09)*.27,{ry:-i*2.09,sx:.1,sy:.16,sz:.06})); const m=q.mesh(); m.position.set(rx+OX,.03,rz+OZ); m.userData.solo=1; m.userData.noSnow=1; G.add(m); X.top=m;
      const s=K.Bag(); sheep(sub(s,new THREE.Matrix4()),{i:2,p:BU,gat:true}); [-1,1].forEach(k=>s.add(K.BOX(),0x9aa3b4,k*.14,-.02,.02,{sx:.03,sy:.05,sz:.6})); const sm=s.mesh(), W=new THREE.Group(); W.add(sm); W.userData.solo=1; W.userData.noSnow=1; W.position.set(rx+OX,.07,rz+OZ); G.add(W); X.sk=W; X.skc=[rx+OX,rz+OZ]; });
    /* 🌲 길가 나무 — 금빛 불빛 */
    { const near=(ISLE.trees?ISLE.trees():[]).filter(([x,z])=>{ try{ return ISLE.onPave(x+OX+2.2,z+OZ)||ISLE.onPave(x+OX-2.2,z+OZ)||ISLE.onPave(x+OX,z+OZ+2.2)||ISLE.onPave(x+OX,z+OZ-2.2); }catch(e){ return false; } }).filter((t,i)=>i%(low?4:2)===0).slice(0,low?24:60); near.forEach(([x,z],i)=>{ for(let j=0;j<8;j++){ const a=j*2.4+i, t=j/8, y=.32+t*1.05, q=.46*(1-t*.86); if(j%2) continue; K.bulb(x+Math.cos(a)*q,y,z+Math.sin(a)*q,1,.07); } }); }
    if(DBG) X.dbg={L:B.L.filter(e=>e.tg).map(e=>{ if(!e.g.boundingBox) e.g.computeBoundingBox(); const b=e.g.boundingBox; return [e.tg, Array.from(e.m.elements), b.min.toArray(), b.max.toArray()]; }), LN:LN.map(q=>q.slice())}; TG="";
    K.floes(G,low); K.hookHats(G,XH);
    { const e4=e=>e.m.elements; K.cells(B.L, e=>e4(e)[12]-OX, e=>e4(e)[14]-OZ, 40).forEach(c=>{ const b=K.Bag(); c.L.forEach(e=>b.L.push(e)); const b1=b.mesh(); b1.userData.solo=1; b1.userData.noSnow=1; G.add(b1); }); }
    /* 등불 (여러 개 한 번에) */
    { const g=lanGeo(); X.lm=new THREE.MeshBasicMaterial({vertexColors:true}); K.instCells(G, g, X.lm, LN, (d,L)=>{ d.position.y=L[2]; d.scale.setScalar(L[3]); d.rotation.y=(L[0]*7+L[1]*3)%6; }, 48); X.nl=LN.length; }
    X.bulbs=K.bulbMesh(BL); X.bulbs.position.set(OX,0,OZ); G.add(X.bulbs); const WR=K.wr();
    if(WR.length){ const lg=new THREE.BufferGeometry(); lg.setAttribute("position",new THREE.Float32BufferAttribute(WR,3)); const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x4a3a44})); ln.position.set(OX,0,OZ); ln.raycast=()=>{}; ln.userData.noFade=1; G.add(ln); }
    X.flakes=K.flakes(low); G.add(X.flakes); X.fw=fwMesh(low); G.add(X.fw); X.bal=balloon(); G.add(X.bal);
    for(let i=n0;i<G.children.length;i++) G.children[i].userData.part=G.children[i].userData.part||"xmas";
    X.n={bulbs:BL.length, lamps:lamps.length, lan:X.nl}; LN=[]; K.done(); paint(true); }
  function snowman(a,i){ a(K.SPH(16,12),0xf6fbff,0,.34,0,{sx:.4,sy:.37,sz:.4}); a(K.SPH(16,12),0xffffff,0,.88,0,{sx:.29,sy:.28,sz:.29}); a(K.CON(8),0xff8a3d,0,.88,.36,{rx:Math.PI/2,sx:.045,sy:.2,sz:.045}); [-1,1].forEach(s=>{ a(K.SPH(6,5),0x2b2433,s*.1,.95,.255,{s:.034}); a(K.SPH(6,5),0xffa3b0,s*.16,.85,.22,{sx:.045,sy:.03,sz:.025}); a(K.CYL(5),0x7a4f2c,s*.46,.5,0,{rz:-s*.95,sx:.02,sy:.36,sz:.02}); }); a(K.ge("scf",()=>new THREE.TorusGeometry(.23,.06,7,18)),i%2?BU:RD,0,.68,0,{rx:Math.PI/2}); a(K.BOX(),i%2?BU:RD,.14,.52,.31,{rx:-.2,sx:.1,sy:.28,sz:.04}); [0,1].forEach(k=>a(K.SPH(6,5),0x2b2433,0,.46-k*.13,.385-k*.0,{s:.03})); gat(a,0,1.1,0,.52,.08); }
  /* 🎈 해님 풍선 탄 양 */
  function balloon(){ const W=new THREE.Group(), B=K.Bag(), a=(g,c,x,y,z,o)=>B.add(g,c,x,y,z,o); W.scale.setScalar(.95); W.userData.solo=1; W.userData.noSnow=1; W.name="nyBalloon"; a(K.SPH(20,16),0xff6a3d,0,2.5,0,{s:.95}); a(K.CYL(24),0xffcf3d,0,2.5,0,{sx:.965,sy:.3,sz:.965}); for(let i=0;i<14;i++){ const t=i/14*6.283; a(K.CON(6),i%2?0xffcf3d:0xff9a3d,Math.cos(t)*1.1,2.5+Math.sin(t)*1.1,0,{rz:t-Math.PI/2,sx:.17,sy:.42,sz:.1}); } [1,-1].forEach(f=>{ [-1,1].forEach(s=>{ a(K.SPH(8,6),0x3b2433,s*.27,2.68,f*.89,{sx:.07,sy:.1,sz:.05}); a(K.SPH(8,6),0xff9aa8,s*.48,2.44,f*.83,{sx:.13,sy:.08,sz:.04}); }); a(K.ge("smile",()=>new THREE.TorusGeometry(.2,.035,6,14,Math.PI)),0x9c2b1a,0,2.48,f*.93,{rz:Math.PI}); });
    [-1,1].forEach(s=>[-1,1].forEach(q=>a(K.CYL(4),0x7a5a4a,s*.36,1.25,q*.3,{rz:s*.09,sx:.016,sy:.95,sz:.016}))); a(K.BOX(),0xc98b4a,0,.55,0,{sx:.95,sy:.5,sz:.8}); a(K.BOX(),0x9c6230,0,.8,0,{sx:1.02,sy:.08,sz:.87}); SK5.slice(0,4).forEach((c,i)=>a(K.BOX(),c,-.36+i*.24,.55,0,{sx:.12,sy:.4,sz:.83})); [-1,1].forEach((s,i)=>sheep(sub(B,K.M4(s*.22,.42,0,{ry:s*.5,s:.62})),{i,v:0,p:i?BU:RD,gat:i===0})); [[-.62,RD],[.62,YE]].forEach(([x,c])=>pouch(a,x,.12,.1,.4,c,0)); const m=B.mesh(); m.receiveShadow=false; W.add(m); return W; }

  /* ── 매 프레임 ── */
  function paint(force){ const ti=(()=>{ try{ return tod(); }catch(e){ return "d"; } })(), n=ti==="n"?1:ti==="e"?.8:0; if(!force && n===nightV) return; nightV=n; XMAS.US.uN.value=n; try{ TOON.glow(n); }catch(e){} if(X && X.lm) X.lm.color.setScalar(n?1.12:.96); if(X && X.sign) X.sign.material.color.setScalar(n?.9:1); }
  const VS=new THREE.Vector2(), VH3=new THREE.Vector3(); let pt=0;
  /* (v785) 새해 마을에 처음 온 날 한 번만 — 한복이 공짜인 걸 아이들이 모름 (날마다 뜨는 창 아님) */
  let hbT=0; function hint(dt){ if(hbT<0) return; hbT+=dt; if(hbT<5) return; try{ if(trip.busy || F.st!=="idle" || avOpen || (window.MG && MG.on) || $("toast").classList.contains("on") || document.querySelector(".sheet.on")) return; }catch(e){} hbT=-1; let k="hyeng_ny_hb_"+year(); try{ k=TECO.kk(k); }catch(e){} try{ if(localStorage.getItem(k) || av.style==="hanbok" || av.style==="hanbokp") return; localStorage.setItem(k,"1"); }catch(e){ return; } try{ toast("🎎 <b>새해 동안 한복이 공짜!</b><br><small>왼쪽 위 내 얼굴 → 나 꾸미기에서 입어요</small>",3000); }catch(e){} }
  function tick(dt){ if(!X || !X.G || !X.G.visible) return false; let isl=false; try{ isl=place===PL.isle; }catch(e){} if(!isl) return false; hint(dt); T+=RM?dt*.25:dt; const US=XMAS.US; US.uT.value=T; FU.uT.value=T; FU.uYaw.value=yawC(); pt+=dt; if(pt>.5){ pt=0; paint(); }
    try{ renderer.getDrawingBufferSize(VS); US.uPx.value=VS.y/(2*Math.tan(camera.fov*Math.PI/360)); US.uF.value.set(FOG.near,FOG.far); }catch(e){} { const v=VH3.copy(hero.g.position); v.y+=.6; const d=camera.position.distanceTo(v); v.project(camera); US.uH.value.set(v.x,v.y,d-1.2,camera.aspect); }
    if(US.uFl.value>0) US.uFl.value=Math.max(0,US.uFl.value-dt*.7);
    const h=hero.g.position; X.flakes.material.uniforms.uC.value.set(h.x,0,h.z);
    X.par.forEach((W,i)=>{ W.rotation.y=-T*.3; W.position.y=Math.abs(Math.sin(T*3.4+i*1.57))*.13; }); if(X.top) X.top.rotation.y=T*9; if(X.top) X.top.rotation.z=Math.sin(T*1.7)*.07;
    if(X.sk){ const t=T*.55, x=Math.sin(t)*1.7, z=Math.sin(t*2)*1.0; X.sk.position.set(X.skc[0]+x,.07,X.skc[1]+z); X.sk.rotation.y=Math.atan2(Math.cos(t)*1.7,Math.cos(t*2)*2.0); X.sk.rotation.z=Math.sin(t*2)*.12; }
    if(X.steam) X.steam.forEach((s,i)=>{ const u=((T*.22+i/X.steam.length)%1); s.position.y=1.35+u*1.5; s.position.x=SOUP[0]+C.OX+Math.sin(u*5+i*2)*.16+(i%2?.22:-.2); s.scale.setScalar(.5+u*.9); s.material.opacity=Math.sin(u*Math.PI)*.42; });
    /* 종 치기 */
    if(X.rg!=null){ const t=(X.rg+=dt); X.log.position.x=t<.42?-Math.sin(t/.42*Math.PI/2)*.42:t<.6?-.42+(t-.42)/.18*.5:.08*Math.exp(-(t-.6)*2)*Math.cos((t-.6)*5)-.0; if(t>=.6){ if(!X.hit){ X.hit=1; gong(); US.uFl.value=1; if(!RM) show(); } X.bell.rotation.z=.075*Math.exp(-(t-.6)*.7)*Math.sin((t-.6)*5.2); } if(t>7.5){ X.rg=null; X.hit=0; X.bell.rotation.z=0; X.log.position.x=0; } }
    /* 밤 불꽃놀이 (저절로 · 조용히) */
    if(nightV>.5 && !RM && X.rg==null){ X.fwN-=dt; if(X.fwN<=0){ X.fwN=2.4+Math.random()*3.2; const p=camera.aspect<1; boom((Math.random()*2-1)*(p?.55:.7),.45+Math.random()*.38,p?1.1+Math.random()*.4:1.5+Math.random()*.6,0); } }
    if(X.fw.visible && T>X.fwT) X.fw.visible=false;
    { const S=X.bal; S.position.set(BAL[0]+C.OX+Math.sin(T*.5)*.12, 1.55+Math.sin(T*.8)*.14, BAL[1]+C.OZ+Math.cos(T*.4)*.1); S.rotation.set(0,Math.sin(T*.25)*.35+.75,Math.sin(T*.9)*.03); }   /* 광장 옆 빈 눈밭에 밧줄로 묶여 둥실 */
    return true; }

  /* ── 소리 ── */
  function AC(){ try{ if(typeof sndOn!=="undefined" && !sndOn) return null; const A=window.AudioContext||window.webkitAudioContext; if(!A) return null; const ac=AC.c||(AC.c=new A()); if(ac.state==="suspended") ac.resume(); return ac; }catch(e){ return null; } }
  function gong(){ const ac=AC(); if(!ac) return; try{ const t0=ac.currentTime+.01; [[98,.16,5],[196,.1,4],[236,.06,3.2],[294,.045,2.6],[412,.03,1.8],[590,.016,1.1]].forEach(([f,v,d],i)=>{ const o=ac.createOscillator(), g=ac.createGain(); o.type="sine"; o.frequency.setValueAtTime(f*1.012,t0); o.frequency.exponentialRampToValueAtTime(f,t0+.25); g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(v,t0+.012); g.gain.exponentialRampToValueAtTime(.0001,t0+d); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0+d+.05); }); }catch(e){} }
  let NBUF=null, lastPop=0; function pop(delay,R){ const ac=AC.c; if(!ac || ac.state!=="running" || (typeof sndOn!=="undefined" && !sndOn)) return; try{ if(!NBUF){ NBUF=ac.createBuffer(1,Math.floor(ac.sampleRate*.5),ac.sampleRate); const d=NBUF.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.6); } const s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=NBUF; s.playbackRate.value=.5+Math.random()*.3; f.type="lowpass"; f.frequency.value=900; g.gain.value=X && X.rg!=null?.07:.025; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(ac.currentTime+delay); }catch(e){} }
  function ring(){ if(!X || X.rg!=null) return; AC(); X.rg=0; X.hit=0; try{ hero.act="yay"; hero.actT=0; }catch(e){} setTimeout(()=>{ try{ tts("Happy New Year!"); }catch(e){} try{ toast("🔔 <b>Happy New Year!</b><br><small>새해 복 많이 받으세요!</small>",2600); }catch(e){} },900); }
  function eat(){ if(!X) return; try{ hero.act="yay"; hero.actT=0; }catch(e){} try{ emote(hero,"😋"); }catch(e){} try{ SND.pop && SND.pop(); }catch(e){} try{ tts("Rice cake soup!"); }catch(e){} try{ toast("🍲 <b>rice cake soup</b><br><small>떡국 — 새해 아침에 먹는 국이에요</small>",2400); }catch(e){} }
  function labels(L){ if(!X || !C) return; const cs=Math.cos(BRY), sn=Math.sin(BRY); L.push({k:"ny_bell", ic:"🔔", t:"새해 종 치기", b:"종 치기", p:[BELL[0]+C.OX+sn*.4,2.5,BELL[1]+C.OZ+cs*.4], r:5, act:ring}, {k:"ny_soup", ic:"🍲", t:"떡국", p:[SOUP[0]+C.OX+1.5,1.9,SOUP[1]+C.OZ+1.4], r:3, act:eat}); }
  try{ ISLE.onBuild(()=>{ if(!on()){ X=null; return; } try{ build(); TOON.scan(ISLE.G); ISLE.snowApply(); dirty=true; }catch(e){ console.warn("NYEAR", e); try{ GUARD.report("nyear", e && e.message); }catch(_){} } }); }catch(e){ console.warn("NYEAR",e); }
  return {on, onAt, lampOk, reserve, tick, labels, ring, show, eat, X:()=>X, FU};
})();
window.NYEAR=NYEAR;
