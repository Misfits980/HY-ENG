/* ⭕❌ OX 단어 마당 — 무대 (v787) — 사용자(01-01): 「마이타운에 다른게임들도 업데이트된거랑 … 이번에 한번다시해줘」
   예전: 바닥에 납작한 판 두 장 · 문제는 위쪽 작은 띠 글씨 · 카메라가 내 발밑만 봐서 X 판이 화면 밖 · 틀리면 순간이동
   지금: 큰 전광판에 문제(그림 · 낱말 · 남은 시간) + 두 판이 한눈에 보이는 카메라 + 동물 친구 넷이 같이 뜀
         맞으면 판이 번쩍 · 꽃가루 / 틀린 판은 땅속으로 쑥 → 「뿅」 하고 밖으로 튀어나옴 / 🪙 까지 점 다섯 개
   지킨 것: 12초마다 모두 같은 문제 · 판 위에 서서 답하기 · 연속 기록 · 오늘 순위 · 5연속마다 🪙10 (하루 한도 그대로)
   문제 · 판정 · 기록 = isle-play.js (IPLAY) · 여기는 그림과 움직임만 */
const OXX=(()=>{
  let RM=false; try{ RM=matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  const V=(x,y,z)=>new THREE.Vector3(x||0,y||0,z||0), PI=Math.PI, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), C=h=>new THREE.Color(h).convertSRGBToLinear(), low=()=>{ try{ return PLV()>=2; }catch(e){ return false; } };
  const PX=1.86, PW=3.05;   /* 판 가운데 · 너비 (판정 선 dx ±.45 안쪽은 「가운데」 그대로) */
  const S={G:null, on:false, T:0, q:null, i:-1, st:"", sec:-1, res:null, out:null, fr:[], pl:{}, near:false, dr:""};
  const cen=()=>window.ISLE && ISLE.SPOT && ISLE.SPOT.oxC;
  const canv=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; return c; };
  const tex=c=>{ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; };
  function rr(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

  /* ── 🎨 무대 ── */
  function floorC(){ const W=1024, c=canv(W,W), g=c.getContext("2d"), m=W/2; g.beginPath(); g.arc(m,m,m-4,0,7); g.fillStyle="#3b2433"; g.fill(); g.beginPath(); g.arc(m,m,m-22,0,7); g.fillStyle="#ffd24a"; g.fill(); g.save(); g.beginPath(); g.arc(m,m,m-54,0,7); g.clip();
    g.fillStyle="#fff3d6"; g.fillRect(0,0,W,W); for(let i=0;i<24;i++){ if(i%2) continue; g.beginPath(); g.moveTo(m,m); g.arc(m,m,W,i/24*6.2832,(i+1)/24*6.2832); g.closePath(); g.fillStyle="#ffe7b0"; g.fill(); }
    g.fillStyle="#ff8fa3"; for(let i=0;i<9;i++){ const y=90+i*105; if(Math.abs(y-m)<30) continue; g.save(); g.translate(m,y); star(g,24); g.restore(); } g.restore();
    g.fillStyle="#fff"; for(let i=0;i<40;i++){ const a=i/40*6.2832; g.beginPath(); g.arc(m+Math.cos(a)*(m-38),m+Math.sin(a)*(m-38),8,0,7); g.fill(); } return c; }
  function star(g,r){ g.beginPath(); for(let i=0;i<10;i++){ const a=-PI/2+i*PI/5, q=i%2?r*.45:r; g.lineTo(Math.cos(a)*q,Math.sin(a)*q); } g.closePath(); g.fill(); }
  function plateC(o){ const W=512, c=canv(W,W), g=c.getContext("2d"), a=o?["#35b6ff","#1f86e6","#0d5cb8"]:["#ff7a7a","#ef4a55","#b82a3c"]; g.fillStyle=a[2]; g.fillRect(0,0,W,W); const q=g.createLinearGradient(0,0,0,W); q.addColorStop(0,a[0]); q.addColorStop(1,a[1]); rr(g,26,26,W-52,W-52,44); g.fillStyle=q; g.fill(); g.lineWidth=8; g.strokeStyle="rgba(255,255,255,.55)"; rr(g,44,44,W-88,W-88,34); g.stroke();
    g.lineCap="round"; [["rgba(0,0,0,.18)",12],["#fff",0]].forEach(([k,d])=>{ g.strokeStyle=k; g.lineWidth=58; if(o){ g.beginPath(); g.arc(256,256+d,118,0,7); g.stroke(); } else { g.beginPath(); g.moveTo(152,152+d); g.lineTo(360,360+d); g.moveTo(360,152+d); g.lineTo(152,360+d); g.stroke(); } }); return c; }
  function build(){ const c=cen(); if(!c || !window.MINEX || !MINEX.kit) return; if(S.G){ if(S.G.parent) S.G.parent.remove(S.G); S.G.traverse(m=>{ if(m.material && m.material.map) m.material.map.dispose(); }); } const U=ISLE.G.userData, K=MINEX.kit, {bake,mx,boxG}=K; [U.oxO,U.oxX].forEach(m=>{ if(m) m.visible=false; }); const G=S.G=new THREE.Group(); G.position.set(c[0],0,c[1]); S.fr=[]; S.pl={}; S.i=-1; S.dr="";
    try{
    const f=new THREE.Mesh(new THREE.CircleGeometry(4.25,48), new THREE.MeshStandardMaterial({map:tex(floorC()), roughness:.95, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-26})); f.material.userData.noSnow=1; f.rotation.x=-PI/2; f.position.y=.024; f.receiveShadow=true; f.raycast=()=>{}; G.add(f);
    /* 두 판 — 밑에 구멍(판이 내려가면 보임) */
    const hole=(()=>{ const k=canv(128,128), g=k.getContext("2d"), r=g.createRadialGradient(64,64,8,64,64,64); r.addColorStop(0,"#0e0716"); r.addColorStop(.75,"#2a1740"); r.addColorStop(1,"#5b3a86"); g.fillStyle=r; g.fillRect(0,0,128,128); g.strokeStyle="rgba(190,140,255,.5)"; g.lineWidth=4; for(let i=0;i<3;i++){ g.beginPath(); for(let a=0;a<9;a+=.3) g.lineTo(64+Math.cos(a+i*2.1)*a*6,64+Math.sin(a+i*2.1)*a*6); g.stroke(); } return tex(k); })();
    [["O",-PX,1],["X",PX,0]].forEach(([k,x,o])=>{ const h=new THREE.Mesh(new THREE.PlaneGeometry(PW-.12,PW-.12), new THREE.MeshBasicMaterial({map:hole, polygonOffset:true, polygonOffsetFactor:-3, polygonOffsetUnits:-40})); h.rotation.x=-PI/2; h.position.set(x,.03,0); h.raycast=()=>{}; h.visible=false; G.add(h);
      const P=new THREE.Group(); P.position.set(x,0,0); G.add(P); const mt=new THREE.MeshStandardMaterial({map:tex(plateC(o)), roughness:.7, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-60}); mt.userData.noSnow=1; const t=new THREE.Mesh(new THREE.PlaneGeometry(PW,PW), mt); t.rotation.x=-PI/2; t.position.y=.062; t.receiveShadow=true; t.raycast=()=>{}; P.add(t); const sd=bake([{g:boxG(),m:mx(0,0,0,PW-.1,.115,PW-.1),c:o?0x0d4a98:0x94202f}],new THREE.MeshStandardMaterial({vertexColors:true, roughness:.9})); sd.material.userData.noSnow=1; sd.raycast=()=>{}; P.add(sd); S.pl[k]={P,t,h,k:0,v:0,gl:0}; });
    /* 전광판 */
    const B=new THREE.Group(); B.position.set(0,0,-4.55); G.add(B); const L=[], wd=0x6b3fa0, wd2=0x8d5bd0; [-2.35,2.35].forEach(x=>{ L.push({g:new THREE.CylinderGeometry(.12,.15,1.35,10),m:mx(x,.67,0,1,1,1),c:0xff5a6e,c2:0xff8a6a,y0:0,y1:1.3}); [.35,.75,1.1].forEach(y=>L.push({g:new THREE.CylinderGeometry(.14,.14,.12,10),m:mx(x,y,0,1,1,1),c:0xfff3d6})); L.push({g:new THREE.CylinderGeometry(.34,.4,.16,12),m:mx(x,.08,0,1,1,1),c:0x4a2f66,c2:0x6b4a8a,y0:0,y1:.2}); });
    L.push({g:boxG(),m:mx(0,2.45,-.02,5.75,2.5,.22),c:wd,c2:wd2,y0:1.2,y1:3.7}); [[0,1.2],[0,3.7]].forEach(([x,y])=>L.push({g:boxG(),m:mx(x,y,.02,5.9,.16,.34),c:0xffc63a,c2:0xffe27a,y0:y-.08,y1:y+.08})); [-2.9,2.9].forEach(x=>L.push({g:boxG(),m:mx(x,2.45,.02,.16,2.62,.34),c:0xffc63a,c2:0xffe27a,y0:1.2,y1:3.7}));
    /* 꼭대기 — 별 + 스피커 */ const sh=new THREE.Shape(); for(let i=0;i<10;i++){ const a=-PI/2+i*PI/5+PI, q=i%2?.2:.44; i?sh.lineTo(Math.sin(a)*q,Math.cos(a)*-q):sh.moveTo(Math.sin(a)*q,Math.cos(a)*-q); } const sg=new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:false}); L.push({g:sg,m:mx(0,4.12,-.06,1,1,1,0,0,PI),c:0xffb21f,c2:0xffe97a,y0:3.7,y1:4.5});
    [-2.3,2.3].forEach(x=>{ L.push({g:boxG(),m:mx(x,4.02,0,.72,.5,.4),c:0x33264a,c2:0x4a3a68,y0:3.8,y1:4.3}); L.push({g:new THREE.CylinderGeometry(.17,.17,.05,16),m:mx(x-.0,4.02,.21,1,1,1,PI/2,0,0),c:0xcabbe6}); L.push({g:new THREE.CylinderGeometry(.08,.08,.06,12),m:mx(x,4.02,.22,1,1,1,PI/2,0,0),c:0x33264a}); });
    const bd=bake(L,new THREE.MeshStandardMaterial({vertexColors:true, roughness:.8})); bd.castShadow=true; bd.raycast=()=>{}; B.add(bd);
    S.cv=canv(1024,432); S.tx=tex(S.cv); const sc=new THREE.Mesh(new THREE.PlaneGeometry(5.5,2.32), new THREE.MeshBasicMaterial({map:S.tx})); sc.position.set(0,2.45,.11); sc.raycast=()=>{}; B.add(sc);
    S.bar=new THREE.Mesh(new THREE.PlaneGeometry(1,1), new THREE.MeshBasicMaterial({color:C(0xffd23a)})); S.bar.raycast=()=>{}; S.bar.position.set(0,1.45,.13); B.add(S.bar);
    /* 전구 두 묶음 (번갈아 깜빡) */
    S.bl=[0,1].map(j=>{ const q=[]; let n=0; const put=(x,y)=>{ if((n++)%2===j) q.push({g:new THREE.SphereGeometry(.072,8,6),m:mx(x,y,.2,1,1,1),c:0xffffff}); }; for(let i=0;i<=14;i++) put(-2.8+i*.4,3.7); for(let i=1;i<6;i++) put(2.9,3.7-i*.417); for(let i=14;i>=0;i--) put(-2.8+i*.4,1.2); for(let i=5;i>0;i--) put(-2.9,3.7-i*.417); const m=bake(q,new THREE.MeshBasicMaterial({color:C(0xfff3b0)})); m.raycast=()=>{}; B.add(m); return m; });
    /* 깃발 줄 (무대 뒤 양쪽) */
    const F=[], fc=[0xff5a6e,0xffc63a,0x3fc47a,0x35a6ff,0xa86bff]; [-1,1].forEach(s=>{ F.push({g:new THREE.CylinderGeometry(.06,.08,2.3,8),m:mx(s*4.1,1.15,-1.6,1,1,1),c:0xfff3d6,c2:0xff8a6a,y0:0,y1:2.3}); F.push({g:new THREE.SphereGeometry(.13,10,8),m:mx(s*4.1,2.36,-1.6,1,1,1),c:0xffc63a}); for(let i=0;i<7;i++){ const u=(i+.5)/7, x=s*(4.1-(4.1-2.95)*u), z=-1.6-2.9*u, y=2.3+1.3*u-Math.sin(u*PI)*.42; const t=new THREE.ConeGeometry(.17,.34,3); F.push({g:t,m:mx(x,y-.17,z,1,1,.16,PI,s*(PI/2+.4),0),c:fc[i%5]}); } }); const fm=bake(F,new THREE.MeshStandardMaterial({vertexColors:true, roughness:.9, side:THREE.DoubleSide})); fm.castShadow=true; fm.raycast=()=>{}; G.add(fm);
    ISLE.G.add(G); G.traverse(m=>{ m.userData.noFade=true; }); }catch(e){ console.warn("ox stage", e); }
    pets(); draw(null); dirty=true; }
  /* 🐰 같이 뛰는 동물 친구 (말 없는 마을 동물 — 다른 아이인 척하지 않음 · 이름표 없음) */
  const PT=[["bunny",1.25],["chick",1.35],["panda",1.45],["cat",1.25]];
  function pets(){ S.fr=[]; PT.slice(0,low()?2:4).forEach(([k,s],i)=>{ let m=null; try{ m=TFAC.petMesh(k); }catch(e){} if(!m) return; const g=new THREE.Group(); try{ yLin(m); }catch(e){} m.scale.setScalar(s); g.add(m); S.G.add(g); const h=home(i); g.position.set(h[0],0,h[1]); S.fr.push({g,m,i,x:h[0],z:h[1],a:h,b:h,t:9,d:1,go:0,say:null,st:"idle",ph:i*1.7}); }); }
  const home=i=>[[-.28,1.15],[.3,-1.2],[-.3,-.5],[.26,.45]][i], seat=(i,o)=>{ const s=o?-1:1; return [[s*3.0,-.95],[s*.98,-1.05],[s*3.0,.98],[s*2.05,-1.12]][i]; };

  /* ── 📺 전광판 그림 ── */
  const EM='"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif', KR=()=>getComputedStyle(document.documentElement).getPropertyValue("--kr")||"sans-serif", EN=()=>getComputedStyle(document.documentElement).getPropertyValue("--en")||"sans-serif";
  function fit(g,t,f,s,w){ let k=s; do{ g.font=f.replace("$",k); k-=6; }while(g.measureText(t).width>w && k>30); }
  function draw(o){ if(!S.cv) return; const g=S.cv.getContext("2d"), W=1024, H=432; const bg=g.createLinearGradient(0,0,0,H); if(o && o.a){ bg.addColorStop(0,o.yes?"#1c5fb8":"#a32b3f"); bg.addColorStop(1,o.yes?"#123f82":"#6e1a2b"); } else { bg.addColorStop(0,"#2b2050"); bg.addColorStop(1,"#1a1236"); } g.fillStyle=bg; g.fillRect(0,0,W,H); g.fillStyle="rgba(255,255,255,.05)"; for(let y=0;y<H;y+=9) g.fillRect(0,y,W,3); g.textAlign="center"; g.textBaseline="middle"; g.fillStyle="#fff";
    if(!o){ g.fillStyle="#ffe27a"; g.font="86px "+KR(); g.fillText("OX 단어 마당",W/2,150); g.fillStyle="#fff"; g.font="48px "+KR(); g.fillText("안으로 들어오면 시작!",W/2,275); }
    else if(o.a){ g.lineCap="round"; g.strokeStyle="#fff"; g.lineWidth=44; if(o.yes){ g.beginPath(); g.arc(210,206,106,0,7); g.stroke(); } else { g.beginPath(); g.moveTo(124,120); g.lineTo(296,292); g.moveTo(296,120); g.lineTo(124,292); g.stroke(); } g.font="130px "+EM; g.fillText(o.w[2],510,190); g.fillStyle="#ffe27a"; fit(g,o.w[0],"900 $px "+EN(),124,360); g.fillText(o.w[0],790,182); g.fillStyle="#fff"; g.font="52px "+KR(); g.fillText(o.w[1],650,318); }
    else { if(o.kind){ g.fillStyle="#fff"; fit(g,o.w[1],"$px "+KR(),136,360); g.fillText(o.w[1],232,182); } else { g.font="196px "+EM; g.fillText(o.w[2],232,190); } g.fillStyle="#ffe27a"; g.font="900 110px "+EN(); g.fillText("=",456,176); g.fillStyle="#fff"; fit(g,o.s+" ?","900 $px "+EN(),150,470); g.fillText(o.s+" ?",760,180); }
    S.tx.needsUpdate=true; dirty=true; }

  /* ── 📷 카메라 — 마당 안에서는 두 판 + 전광판이 한 화면에 ── */
  function focus(p){ if(!S.on || !S.G) return null; const c=cen(); if(!c) return null; const A=[], pt=camera.aspect<.8, x=pt?3.45:3.7; [-x,x].forEach(u=>{ A.push(V(c[0]+u,0,c[1]+1.7)); A.push(V(c[0]+u*.86,4.1,c[1]-4.55)); }); A.push(V(c[0],0,c[1]+2.9)); return {c:V(c[0],1.45,c[1]-1.1), C:A, b:pt?[.97,-.5,.66]:camera.aspect>1.2?[.86,-.84,.72]:[.9,-.6,.72], pitch:.44}; }

  /* ── 판정 (IPLAY 가 부름) ── at = 서 있던 판 · yes = 정답이 O · b = 밖으로 나올 자리 */
  function judge(right, yes, at, b){ S.res={t:0, yes, right}; const g=S.pl[yes?"O":"X"], w=S.pl[yes?"X":"O"]; if(g) g.gl=1; if(w) w.dn=1;
    if(right){ const c=cen(), F=MINEX.fx, col=[0xffd23a,0xff6a8a,0x49d0ff,0x6fe07a,0xffffff]; if(F){ const x=c[0]+(yes?-PX:PX); [-1.2,0,1.2].forEach(u=>F.burst(V(x+u,.5,c[1]-.9),low()?6:12,col,1.25)); } }
    else if(at!=="mid" && !RM){ const p=hero.g.position; F.st="oxout"; hero.path=[]; hero.moving=false; hero.slide=null; const o=S.out={t:0, a:[p.x,p.z], b}; setTimeout(()=>{ if(S.out===o) outEnd(); },2600);   /* 혹시 그림이 멈춰도 잠금은 꼭 풀림 */ try{ SND.slide ? SND.slide() : SND.plop(); }catch(e){} return true; }
    return false; }
  const out=()=>!!S.out;
  function outTick(dt){ const o=S.out; if(!o) return; o.t+=dt; const p=hero.g.position, k=cl((o.t-.42)/.62,0,1); if(o.t>=.42 && !o.p){ o.p=1; try{ SND.pop(); }catch(e){} } p.x=o.a[0]+(o.b[0]-o.a[0])*k; p.z=o.a[1]+(o.b[1]-o.a[1])*k; if(k>=1 || place!==PL.isle) outEnd(); }
  function outEnd(){ const o=S.out; if(!o) return; S.out=null; if(F.st==="oxout") F.st="idle"; if(place===PL.isle){ hero.g.position.x=o.b[0]; hero.g.position.z=o.b[1]; hero.cx=Math.floor(o.b[0]); hero.cz=Math.floor(o.b[1]); hero.act="idle"; try{ if(MINEX.fx) MINEX.fx.burst(V(o.b[0],.1,o.b[1]),8,[0xffffff,0xe7dcc2],.7); }catch(e){} } }
  /* 영웅 자세 (house.html) — 쑥 빠졌다가 뿅 */
  function pose(){ const o=S.out; if(!o) return null; if(o.t<.42){ const k=o.t/.42; return {la:-2.7,ra:-2.7,ll:Math.sin(o.t*40)*.5,lr:-Math.sin(o.t*40)*.5,bob:0,hop:-1.75*k*k,tl:null}; } const k=cl((o.t-.42)/.62,0,1); return {la:-2.2+k,ra:-2.2+k,ll:.5*(1-k),lr:-.5*(1-k),bob:0,hop:k<1?-1.75*(1-k)*(1-k)+Math.sin(k*PI)*1.5:0,tl:null}; }

  /* ── 매 장 ── */
  function tick(dt){ if(!S.G || !S.G.parent || place!==PL.isle){ if(S.on) leave(); if(S.out) outEnd(); return false; } const c=cen(), p=hero.g.position, d=Math.hypot(p.x-c[0],p.z-c[1]); S.near=d<16; S.T+=dt; S.fr.forEach(f=>{ f.g.visible=S.near; }); if(!S.near){ if(S.on) leave(); return false; }
    const at=IPLAY.oxIn(), on=(!!at || !!S.out) && !avOpen && !talkN; if(on!==S.on){ if(on) enter(); else if(d>4.4) leave(); }
    if(S.on){ const q=Math.atan2(Math.sin(yaw),Math.cos(yaw)); yaw=yawTo=q*Math.exp(-dt*7); }   /* 무대에서는 카메라가 늘 전광판 쪽 (걷는 쪽으로 저절로 돌면 전광판이 비스듬해지고 시장 지붕이 앞을 가림) */
    if(S.out) outTick(dt); const now=IPLAY.T(), P=12000, J=10000, i=Math.floor(now/P), ph=now-i*P, Q=IPLAY.oxQ(i), jd=ph>=J;
    if(S.i!==i){ S.i=i; S.res=null; Object.keys(S.pl).forEach(k=>{ const q=S.pl[k]; q.dn=0; q.gl=0; }); S.fr.forEach(f=>{ const ok=Math.random()<.74; f.say=(ok?Q.yes:!Q.yes); f.go=1.2+Math.random()*5.6; f.was=f.st; }); }
    /* 들어와 있지 않아도 판은 움직임 (구경) */
    if(jd && !S.res){ IPLAY.oxNow(); if(!S.res) judge0(Q.yes); }
    const key=(S.on||d<8)?(jd?"a":"q")+i:"idle"; if(S.dr!==key){ S.dr=key; draw(key==="idle"?null:jd?{a:1,w:Q.w,yes:Q.yes}:{w:Q.w,s:Q.shown[0],kind:Q.kind}); if(S.on && !jd) try{ SND.click(); }catch(e){} }
    const lf=cl(1-ph/J,0,1); S.bar.visible=key!=="idle"&&!jd; S.bar.scale.set(5.1*lf+.001,.16,1); S.bar.position.x=-2.55*(1-lf); const hot=lf<.3; if(S.hot!==hot){ S.hot=hot; S.bar.material.color.copy(C(hot?0xff5a4d:0xffd23a)); }
    const bk=Math.floor(S.T*(jd?9:S.on?3:1.4))%2; if(S.bk!==bk){ S.bk=bk; S.bl.forEach((m,j)=>m.material.color.copy(C(j===bk?0xfff3b0:0xb0762a))); }
    /* 판 */
    Object.keys(S.pl).forEach(k=>{ const q=S.pl[k], tg=q.dn?1:0; q.k+=(tg-q.k)*Math.min(1,dt*(tg?13:7)); if(Math.abs(tg-q.k)<.002) q.k=tg; const st=!jd && at===k?1:0; q.s=(q.s||0)+(st-(q.s||0))*Math.min(1,dt*12); q.P.position.y=-1.1*q.k+(q.gl&&S.res?Math.max(0,Math.sin(Math.min(1,S.res.t/.4)*PI))*.1:0); q.P.visible=q.k<.98; q.h.visible=q.k>.02; const e=q.gl&&S.res?.16+.13*Math.sin(S.T*14):q.s*.07; if(Math.abs((q.e||0)-e)>.01){ q.e=e; q.t.material.emissive=q.t.material.emissive||new THREE.Color(); q.t.material.emissive.setRGB(e,e,e*.7); } });
    if(S.res) S.res.t+=dt;
    /* 동물 친구 */
    const el=ph/1000; S.fr.forEach(f=>{ const mv=(b,d)=>{ f.a=[f.x,f.z]; f.b=b; f.t=0; f.d=d||Math.max(.35,Math.hypot(b[0]-f.x,b[1]-f.z)/3.2); }; if(f.st==="fall"){ f.t+=dt; const k=f.t/.4; if(k<1) f.m.position.y=-1.3*k*k; else { const u=cl((f.t-.4)/.6,0,1), b=f.o; f.x=f.fx+(b[0]-f.fx)*u; f.z=f.fz+(b[1]-f.fz)*u; f.m.position.y=-1.3*(1-u)*(1-u)+Math.sin(u*PI)*1.3; f.m.rotation.x=-u*PI*2; if(u>=1){ f.st="out"; f.m.rotation.x=0; f.m.position.y=0; } } }
      else { if(!jd && el>f.go && f.st!=="on"){ f.st="on"; mv(seat(f.i,f.say)); } if(jd && S.res && S.res.t>.05*f.i && f.st==="on"){ if(f.say!==Q.yes){ f.st="fall"; f.t=0; f.fx=f.x; f.fz=f.z; f.o=[(f.say?-1:1)*(3.2+f.i*.25),3.1+f.i*.22]; } else f.st="yay"; } if(!jd && f.st==="yay"){ f.st="idle"; mv(home(f.i)); }
        if(f.t<f.d){ f.t+=dt; const k=cl(f.t/f.d,0,1); f.x=f.a[0]+(f.b[0]-f.a[0])*k; f.z=f.a[1]+(f.b[1]-f.a[1])*k; f.m.position.y=Math.abs(Math.sin(k*PI*Math.max(1,Math.round(f.d/.28))))*.3*(k<1?1:0); f.rt=Math.atan2(f.b[0]-f.a[0],f.b[1]-f.a[1]); } else { f.rt=f.st==="yay"?0:PI; f.m.position.y=f.st==="yay"?Math.abs(Math.sin(S.T*9+f.ph))*.34:Math.abs(Math.sin(S.T*2.2+f.ph))*.03; } }
      f.g.position.set(f.x,0,f.z); const r=f.rt==null?PI:f.rt; f.g.rotation.y+=Math.atan2(Math.sin(r-f.g.rotation.y),Math.cos(r-f.g.rotation.y))*Math.min(1,dt*10); });
    if(MINEX.fx) MINEX.fx.parts(dt); hud(jd,lf,at,Q); return true; }
  function judge0(yes){ S.res={t:0, yes}; const g=S.pl[yes?"O":"X"], w=S.pl[yes?"X":"O"]; if(g) g.gl=1; if(w) w.dn=1; }
  function enter(){ S.on=true; document.body.classList.add("oxin"); const t=Math.atan2(Math.sin(-yaw),Math.cos(-yaw)); yawTo=yaw+t; ui(); }
  function leave(){ S.on=false; document.body.classList.remove("oxin"); if(U){ U.k=""; } }

  /* ── 🖐 화면 글 ── */
  let U=null;
  function ui(){ if(U) return U; const s=document.createElement("style"); s.textContent=CSS; document.head.appendChild(s); const d=document.createElement("div"); d.id="oxH"; d.innerHTML='<div class="p"></div><div class="c"></div>'; document.body.appendChild(d); return U={d,p:d.firstChild,c:d.lastChild,k:"",cd:-1}; }
  function hud(jd,lf,at,Q){ if(!S.on || !U) return; const X=IPLAY.S.ox, n=X.st, left=IPLAY.oxCoin(), top=(X.board||[])[0], k=[n,left,top?top.s:0,at==="mid"?1:0,jd?1:0].join(); if(U.k!==k){ U.k=k; U.p.innerHTML='<b>🔥 '+n+'</b><span>연속</span>'+(left>0?'<i>'+[0,1,2,3,4].map(j=>'<u class="'+(j<n%5||(n&&n%5===0&&jd)?"on":"")+'"></u>').join("")+'<em>🪙</em></i>':"")+(top?'<small>오늘 1등 '+top.s+'</small>':""); }
    const cd=jd?0:Math.ceil(lf*10), sh=!jd&&cd<=3&&cd>0?cd:at==="mid"&&!jd&&lf<.86?-1:0; if(U.cd!==sh){ U.cd=sh; const e=U.c; e.className="c"; void e.offsetWidth; e.textContent=sh>0?sh:sh<0?"⭕ ❌ 판 위로!":""; if(sh) e.className=sh>0?"c num":"c msg"; if(sh>0){ try{ SND.tick ? SND.tick() : SND.click(); }catch(x){} } } }
  const CSS=`#oxH{position:fixed;left:0;right:0;top:0;bottom:0;z-index:5;pointer-events:none;display:none;font-family:var(--kr);color:#3b2433}
body.oxin #oxH{display:block} body.oxin #ipBan{display:none!important}
body.oxin #toast{top:64%;bottom:auto}
#oxH .p{position:absolute;left:50%;top:calc(102px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:7px;height:42px;padding:0 15px 0 12px;box-sizing:border-box;white-space:nowrap;border:3px solid #3b2433;border-radius:21px;background:#fffdf7;box-shadow:0 4px 0 #3b2433;font-size:16px}
#oxH .p b{font:900 20px var(--en)} #oxH .p i{display:flex;align-items:center;gap:4px;margin-left:5px;font-style:normal} #oxH .p u{width:12px;height:12px;border-radius:50%;box-sizing:border-box;border:2px solid #3b2433;background:#eadfca} #oxH .p u.on{background:#ffc21f} #oxH .p em{font-style:normal;font-size:18px;margin-left:1px} #oxH .p small{margin-left:6px;padding-left:9px;border-left:2px solid #e5d8c0;font-size:14px;color:#7a5f4c}
#oxH .c{position:absolute;left:0;right:0;top:47%;text-align:center;opacity:0;color:#fff;text-shadow:0 4px 0 #3b2433,0 -3px 0 #3b2433,4px 0 0 #3b2433,-4px 0 0 #3b2433}
#oxH .num{font:900 92px/1 var(--en);opacity:1;animation:oxN .9s ease-out both} #oxH .msg{font-size:27px;opacity:1;top:60%;animation:oxM .3s ease-out both} @keyframes oxN{0%{transform:scale(1.7);opacity:0}18%{transform:scale(1);opacity:1}70%{opacity:1}100%{opacity:0}} @keyframes oxM{from{transform:scale(.8);opacity:0}}
@media (min-width:700px) and (min-height:700px){ #oxH .p{height:54px;border-radius:27px;font-size:20px;padding:0 20px 0 16px} #oxH .p b{font-size:26px} #oxH .p u{width:16px;height:16px} #oxH .p small{font-size:17px} #oxH .num{font-size:140px} #oxH .msg{font-size:36px} }
@media (max-height:560px){ #oxH .p{top:calc(10px + env(safe-area-inset-top))} #oxH .num{font-size:72px;top:42%} }
@media (prefers-reduced-motion:reduce){ #oxH .num,#oxH .msg{animation:none} }`;
  try{ if(window.ISLE && ISLE.onBuild) ISLE.onBuild(()=>build()); }catch(e){}
  return {S, build, tick, focus, judge, pose, out, on:()=>S.on, draw};
})();
window.OXX=OXX;
