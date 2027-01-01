/* ⛏ 새 광산 (v787) — 사용자(01-01): 「마이타운에 다른게임들도 업데이트된거랑 관리자모드랑 다 이번에 한번다시해줘」
   예전: 네모 판에 돌 8개 · 누르면 「+1」 글자 하나로 끝 · 판 바깥은 빈 보라색 · 섬에서 들어오면 카메라가 절벽 뒤에서 봄
   지금: 등불 켜진 동굴 + 바위 앞에 서면 카메라가 옆으로 내려앉고 — 금이 간 「약점」을 고리가 딱 맞을 때 톡!
     돌 · 석탄 = 하나씩 / 철 = 같은 자리 톡톡 / 은 = 두 군데 / 금 = 움직이는 약점 / 다이아 = 1 → 2 → 3 차례로
     때릴 때마다 바위 조각이 떨어지고, 다 깨지면 광석이 튀어나와 두 손으로 번쩍 (영어 이름 + 소리 · 솜씨 별 1~3)
   지킨 것: 나오는 광석 · 하루마다 바뀌는 자리 · 바위 하나에 3번 · 4시간마다 하나씩 다시 · 얻는 수(돌 2 · 나머지 1) · 곡괭이 필요 · 보석 보상 없음 · 영어 문제 없음
   house.html 이 mres(남은 수) · oreType(무슨 광석) · mineGive(가방에 넣기)를 갖고, 여기는 화면 · 손맛 · 동굴 그림 */
const MINEX=(()=>{
  let RM=false; try{ RM=matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  const V=(x,y,z)=>new THREE.Vector3(x||0,y||0,z||0), PI=Math.PI, cl=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,k)=>a+(b-a)*k, low=()=>{ try{ return PLV()>=2; }catch(e){ return false; } }, C=h=>new THREE.Color(h).convertSRGBToLinear();
  let sd=11; const rs=s=>{ sd=s; }, rn=(a,b)=>{ sd=(sd*16807)%2147483647; return a+(b-a)*(sd/2147483647); };
  /* hp = 약점을 맞힌 힘 · T = 고리가 줄어드는 시간(초) · pat = 약점이 나오는 모양 */
  const ORE={ stone:{ko:"돌",hp:3,T:1.0,pat:"one",b:0x9c948b,b2:0x7d766e}, coal:{ko:"석탄",hp:3.6,T:.98,pat:"one",b:0x6a6470,b2:0x4f4a56}, iron:{ko:"철",hp:5,T:.98,pat:"two",b:0x9a7a68,b2:0x7a5d4e},
    silver:{ko:"은",hp:5.4,T:1.02,pat:"pair",b:0x8f98a8,b2:0x707889}, gold:{ko:"금",hp:5.4,T:.95,pat:"slide",b:0x9a825a,b2:0x7a6442}, diamond:{ko:"다이아몬드",hp:6.4,T:1.0,pat:"seq",b:0x77839f,b2:0x5a6484} };
  const S={on:false, i:-1, t:"stone", st:"", T:0, sp:[], hp:0, mx:1, hit:0, pf:0, miss:0, combo:0, sw:9, shake:0, ch:null, y0:null, yk:null, az:[0,0], lock:0, show:0, cut:0};
  let K=null, U=null, ART=null;

  /* ── 🎨 한 덩어리로 굽기 (꼭짓점 색 · 아래 → 위로 색이 바뀜) ── */
  function bake(L, mat){ const P=[], N=[], Q=[], a=V(), b=V(), c=V(), n=V(), k=new THREE.Color();
    L.forEach(e=>{ const g=e.g.index ? e.g.toNonIndexed() : e.g, A=g.attributes.position, c1=C(e.c), c2=C(e.c2==null?e.c:e.c2), y0=e.y0||0, y1=e.y1||1;
      for(let i=0;i<A.count;i+=3){ a.fromBufferAttribute(A,i).applyMatrix4(e.m); b.fromBufferAttribute(A,i+1).applyMatrix4(e.m); c.fromBufferAttribute(A,i+2).applyMatrix4(e.m); n.copy(b).sub(a).cross(c.clone().sub(a)).normalize();
        const gl=e.gl ? .62+.3*Math.max(0,n.y)+.22*Math.max(0,n.x*.6+n.z*.5) : 1;
        [a,b,c].forEach(v=>{ P.push(v.x,v.y,v.z); N.push(n.x,n.y,n.z); k.copy(c1).lerp(c2,cl((v.y-y0)/(y1-y0),0,1)); Q.push(k.r*gl,k.g*gl,k.b*gl); }); } });
    const G=new THREE.BufferGeometry(); G.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); G.setAttribute("normal",new THREE.Float32BufferAttribute(N,3)); G.setAttribute("color",new THREE.Float32BufferAttribute(Q,3)); G.computeBoundingSphere(); return new THREE.Mesh(G,mat); }
  const E3=new THREE.Euler(), Q4=new THREE.Quaternion();
  const mx=(x,y,z,sx,sy,sz,rx,ry,rz)=>{ E3.set(rx||0,ry||0,rz||0); Q4.setFromEuler(E3); return new THREE.Matrix4().compose(V(x,y,z), Q4, V(sx,sy==null?sx:sy,sz==null?sx:sz)); };
  /* 울퉁불퉁한 바위 세 가지 (돌려씀) */
  const RG=[]; function rockG(i){ i%=3; if(RG[i]) return RG[i]; const g=new THREE.IcosahedronGeometry(1,1), A=g.attributes.position, m={}; for(let j=0;j<A.count;j++){ const k=[A.getX(j),A.getY(j),A.getZ(j)].map(v=>v.toFixed(2)).join(); if(m[k]==null) m[k]=.84+((Math.sin((j+1)*(i+2)*12.9898)*43758.5453)%1+1)%1*.3; A.setXYZ(j,A.getX(j)*m[k],A.getY(j)*m[k],A.getZ(j)*m[k]); } return RG[i]=g; }
  let GM=null; const gemG=()=>GM||(GM=(()=>{ const a=new THREE.CylinderGeometry(.62,1,.42,8).toNonIndexed(), b=new THREE.ConeGeometry(1,1.1,8).toNonIndexed(); a.translate(0,.21,0); b.rotateX(PI); b.translate(0,-.55,0); const P=[...a.attributes.position.array,...b.attributes.position.array], g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); return g; })());
  let GK=null; const cryG=()=>GK||(GK=(()=>{ const a=new THREE.CylinderGeometry(.8,1,1.5,6).toNonIndexed(), b=new THREE.ConeGeometry(.8,.8,6).toNonIndexed(); a.translate(0,.75,0); b.translate(0,1.9,0); const P=[...a.attributes.position.array,...b.attributes.position.array], g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); return g; })());
  let OC=null; const octG=()=>OC||(OC=new THREE.OctahedronGeometry(1,0)); let BXG=null; const boxG=()=>BXG||(BXG=new THREE.BoxGeometry(1,1,1));

  /* ── 광석 모양 — L 에 넣음 (k = 크기) ── */
  function bit(L,t,x,y,z,k,j){ const a=j*1.7, M=(s,sy,sz,rx,ry,rz)=>mx(x,y,z,k*s,k*(sy==null?s:sy),k*(sz==null?s:sz),rx,ry,rz);
    if(t==="coal") L.push({g:rockG(j),m:M(1,.85,.95,a,a*2,0),c:0x2b2833,c2:0x4a4658,y0:y-k,y1:y+k});
    else if(t==="iron") L.push({g:rockG(j),m:M(1,.8,.9,a,a,0),c:0xc46a3a,c2:0xf0a266,y0:y-k,y1:y+k});
    else if(t==="silver") L.push({g:octG(),m:M(1,1.25,1,.3+a*.2,a,.4),c:0xb7c4d6,c2:0xffffff,y0:y-k,y1:y+k,gl:1});
    else if(t==="gold") L.push({g:rockG(j),m:M(1.05,.82,.95,a,a,0),c:0xf09a12,c2:0xffe05a,y0:y-k,y1:y+k,gl:1});
    else if(t==="diamond") L.push({g:gemG(),m:M(1,1,1,.35*Math.cos(a),a,.35*Math.sin(a)),c:0x35c4ef,c2:0xc8fbff,y0:y-k,y1:y+k*.5,gl:1});
    else L.push({g:rockG(j),m:M(1,.8,.95,a,a*2,0),c:0xa8a097,c2:0xc9c2b8,y0:y-k,y1:y+k}); }
  /* 바위 조각 여덟 (가운데 광석을 감쌈) — [x,y,z,크기] */
  const CH=[[0,.62,.02,.33],[.3,.42,.2,.31],[-.3,.42,.18,.31],[.24,.4,-.27,.32],[-.26,.42,-.25,.31],[.36,.17,-.02,.33],[-.36,.17,.02,.33],[0,.2,.36,.33],[.02,.2,-.34,.33]];
  const VB=[[.3,.62,.28],[-.34,.56,.26],[.06,.86,.1],[-.12,.3,.52],[.5,.32,.14],[-.5,.34,-.12],[.1,.62,-.38],[.34,.3,-.42]];   /* 겉으로 삐져나온 광석 자리 */
  let MT=null; const MS=()=>MT||(MT={r:new THREE.MeshStandardMaterial({vertexColors:true, roughness:.92}), g:new THREE.MeshBasicMaterial({vertexColors:true})});
  function chunkL(L,t,i,o){ const q=CH[i], O=ORE[t]; L.push({g:rockG(i+(o||0)),m:mx(q[0],q[1],q[2],q[3]*1.02,q[3]*.94,q[3],i*1.3+(o||0),i*2.1,i*.7),c:O.b2,c2:O.b,y0:0,y1:.9}); }
  /* 서 있는 바위 한 개 (n = 남은 수 · 0 = 부스러기) */
  function rock(i,t,n){ const G=new THREE.Group(), R=[], B=[]; rs(97+i*131);
    if(n<=0){ for(let k=0;k<7;k++){ const a=k/7*6.28, d=rn(.1,.42), s=rn(.07,.15); R.push({g:rockG(k),m:mx(Math.cos(a)*d,s*.5,Math.sin(a)*d,s,s*.7,s,a,a*2,0),c:0x6f675f,c2:0x938b82,y0:0,y1:.2}); } }
    else { for(let k=0;k<CH.length;k++) chunkL(R,t,k,i); if(t!=="stone") VB.slice(0,2+n*2).forEach((q,k)=>bit(t==="coal"||t==="iron"?R:B,t,q[0],q[1],q[2],t==="diamond"?.105:.115,k+i)); }
    const m=bake(R,MS().r); m.castShadow=true; m.receiveShadow=true; G.add(m); if(B.length) G.add(bake(B,MS().g)); const s=n>0?.84+n*.09:1; G.scale.setScalar(s); G.rotation.y=i*.9; G.userData.sh=s; return G; }
  function draw(i,t,n){ const R=scene.userData.oreG[i]; while(R.children.length){ const c=R.children[0]; c.traverse(m=>{ if(m.geometry) m.geometry.dispose(); }); R.remove(c); } R.add(rock(i,t,n)); dirty=true; }

  /* ── 🕳 동굴 (처음 들어올 때 한 번만 만듦) ── */
  function floorTex(){ const W=1024, c=document.createElement("canvas"); c.width=c.height=W; const g=c.getContext("2d"), u=W/26, X=v=>(v+8)*u; rs(5); g.fillStyle="#17111f"; g.fillRect(0,0,W,W);
    let q=g.createRadialGradient(X(5),X(5),u*3,X(5),X(5),u*9.2); q.addColorStop(0,"#8d6f56"); q.addColorStop(.5,"#7d614d"); q.addColorStop(.78,"#54414a"); q.addColorStop(1,"#17111f"); g.fillStyle=q; g.fillRect(0,0,W,W);
    for(let i=0;i<420;i++){ const x=rn(0,W), y=rn(0,W), d=Math.hypot(x-X(5),y-X(5))/u; if(d>8.6) continue; const r=rn(2,11); g.fillStyle=rn(0,1)<.5?"rgba(255,226,186,.07)":"rgba(40,20,30,.11)"; g.beginPath(); g.ellipse(x,y,r*1.5,r,rn(0,3),0,7); g.fill(); }
    for(let i=0;i<120;i++){ const x=X(rn(-.5,10.5)), y=X(rn(-.5,10.5)), r=rn(2.5,6.5); g.fillStyle="rgba(50,32,36,.35)"; g.beginPath(); g.ellipse(x+1.5,y+2.5,r*1.2,r,0,0,7); g.fill(); g.fillStyle=["#a58a72","#93796a","#b59a80"][i%3]; g.beginPath(); g.ellipse(x,y,r*1.15,r*.92,0,0,7); g.fill(); }
    g.strokeStyle="rgba(46,28,34,.3)"; g.lineWidth=3; for(let i=0;i<16;i++){ let x=X(rn(0,10)), y=X(rn(0,10)); g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ x+=rn(-26,26); y+=rn(-26,26); g.lineTo(x,y); } g.stroke(); }
    [[2.9,.6],[6,.6],[.6,4.3],[.6,7.7],[9,.6],[9.4,5.4],[5,5.2]].forEach(([x,z])=>{ const r=g.createRadialGradient(X(x),X(z),0,X(x),X(z),u*2.7); r.addColorStop(0,"rgba(255,196,96,.55)"); r.addColorStop(.5,"rgba(255,170,80,.2)"); r.addColorStop(1,"rgba(255,160,70,0)"); g.fillStyle=r; g.fillRect(0,0,W,W); });   /* 등불 빛 웅덩이 */
    [[1.2,.5,"120,90,255"],[6.9,.5,"80,210,255"],[.5,2.4,"255,120,200"],[.5,6,"80,210,255"]].forEach(([x,z,k])=>{ const r=g.createRadialGradient(X(x),X(z),0,X(x),X(z),u*1.7); r.addColorStop(0,"rgba("+k+",.42)"); r.addColorStop(1,"rgba("+k+",0)"); g.fillStyle=r; g.fillRect(0,0,W,W); });
    const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; }
  const glowT=(()=>{ let t=null; return ()=>t||(t=(()=>{ const c=document.createElement("canvas"); c.width=c.height=64; const g=c.getContext("2d"), r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,"rgba(255,255,255,.9)"); r.addColorStop(.35,"rgba(255,255,255,.35)"); r.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=r; g.fillRect(0,0,64,64); return new THREE.CanvasTexture(c); })()); })();
  function glow(G,c,x,y,z,s,o){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT(), color:C(c), transparent:true, opacity:o||.6, depthWrite:false, blending:THREE.AdditiveBlending})); m.position.set(x,y,z); m.scale.setScalar(s); m.raycast=()=>{}; G.add(m); return m; }
  function art(){ if(ART) return; ART=new THREE.Group(); const G=ART, B=[]; let L=[]; const L0=L, FR=[], CT=[], CB=[]; (scene.userData.mineOld||[]).forEach(m=>{ m.visible=false; });
    try{
    const sep=(a,b)=>{ const g=new THREE.Group(); [[a,MS().r],[b,MS().g]].forEach(([q,t])=>{ if(!q.length) return; const m=bake(q,t); m.castShadow=m.receiveShadow=t===MS().r; m.raycast=()=>{}; m.userData.noFade=true; g.add(m); }); G.add(g); return g; }; const PR=ART.userData.props=[], prop=(x,z,fn)=>{ const l=L, a=[], b=[]; L=a; const g=new THREE.Group(); fn(b,g); L=l; g.add(sep(a,b)); G.add(g); PR.push({g,x,z}); };
    const f=new THREE.PlaneGeometry(26,26); f.rotateX(-PI/2); const fm=new THREE.Mesh(f,new THREE.MeshStandardMaterial({map:floorTex(), roughness:1})); fm.position.set(5,0,5); fm.receiveShadow=true; G.add(fm);
    /* 벽 — 뒤쪽 두 면 세 겹 · 가운데에 갱도 */
    const WB=0x86684f, WT=0x3d3050, wall=(x,y,z,s,k)=>L.push({g:rockG(k),m:mx(x,y,z,s*rn(.95,1.2),s*rn(.85,1.1),s*rn(.85,1.05),rn(0,3),rn(0,6),rn(0,3)),c:WB,c2:WT,y0:.1,y1:3.6}); rs(23); let k=0;
    for(let r=0;r<4;r++) for(let u=-2.2;u<13;u+=.92-r*.03){ const o=rn(-.16,.16), y=.3+r*.92, d=-.85-r*.1; if(!(Math.abs(u-4.2)<1.05 && r<2)) wall(u+o,y,d+rn(-.2,.1),rn(.66,.86),k++); if(!(Math.abs(u-9.5)<1.05 && r<2)) wall(d+rn(-.2,.1),y,u+o,rn(.66,.86),k++); }
    /* 천장에서 내려온 돌고드름 · 바닥 죽순돌 */
    rs(41); for(let i=0;i<9;i++){ const u=rn(0,10), h=rn(.5,1.1), on=i%2; L.push({g:new THREE.ConeGeometry(.2,1,6),m:on?mx(u,3.5,-.1,1,h,1,PI,0,0):mx(-.1,3.5,u,1,h,1,PI,0,0),c:0x6a5563,c2:0x4a3b58,y0:2.4,y1:3.6}); } [[.35,4.9,.55],[.5,5.3,.34],[8.2,.35,.6],[7.75,.3,.36],[2.3,.25,.4]].forEach(([x,z,h])=>L.push({g:new THREE.ConeGeometry(.17,1,7),m:mx(x,h/2,z,1,h,1,0,x,0),c:0x7d6150,c2:0xa08470,y0:0,y1:.7}));
    /* 앞쪽 = 낮은 바위만 (화면을 안 가림) */
    rs(77); L=FR; for(let i=0;i<22;i++){ const u=-.5+i*.55, s=rn(.24,.46); wall(u,s*.3,10.75+rn(-.1,.35),s,k++); if(Math.abs(u-5.5)>1.3) wall(10.75+rn(-.1,.35),s*.3,u,s,k++); }
    L=L0;
    /* 갱도 둘 — 나무 버팀목 + 까만 안쪽 */
    const wd=0x9a6638, wd2=0xc48a52, W=(x,y,z,a,b,c,ry,rz)=>L.push({g:boxG(),m:mx(x,y,z,a,b,c,0,ry||0,rz||0),c:wd,c2:wd2,y0:y-b/2,y1:y+b/2}), dark=new THREE.MeshBasicMaterial({color:0x0c0812});
    { const d=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.9),dark); d.position.set(4.2,.9,-.52); G.add(d); [-.86,.86].forEach(q=>W(4.2+q,.95,-.34,.2,1.9,.22)); W(4.2,1.92,-.34,2.2,.24,.26); W(4.2,.62,-.28,1.75,.17,.06,0,.24); W(4.2,1.12,-.27,1.75,.17,.06,0,-.2); }   /* 막아 둔 갱도 */
    { const d=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.9),dark); d.rotation.y=PI/2; d.position.set(-.52,.9,9.5); G.add(d); [-.86,.86].forEach(q=>W(-.34,.95,9.5+q,.22,1.9,.2)); W(-.34,1.92,9.5,.26,.24,2.2); }   /* 철길이 나오는 갱도 */
    /* 철길 + 수레 (수레에는 오늘 나오는 광석) */
    for(let x=-.4;x<10;x+=.42) W(x,.03,9.5,.14,.06,.86); [9.24,9.76].forEach(z=>L.push({g:boxG(),m:mx(4.75,.09,z,10.3,.06,.06),c:0x77808e,c2:0xb9c2cf,y0:.06,y1:.12}));
    L=CT; L.push({g:boxG(),m:mx(5,.46,9.5,1.36,.1,.7),c:0x5b6472,c2:0x6f7989,y0:.4,y1:.5}); [[5,.68,9.13,1.5,.5,.08],[5,.68,9.87,1.5,.5,.08],[4.28,.68,9.5,.08,.5,.8],[5.72,.68,9.5,.08,.5,.8]].forEach(q=>W(...q)); [[5,.94,9.11,1.58,.08,.12],[5,.94,9.89,1.58,.08,.12],[4.26,.94,9.5,.12,.08,.88],[5.74,.94,9.5,.12,.08,.88]].forEach(q=>L.push({g:boxG(),m:mx(...q),c:0x5b6472,c2:0x8a95a6,y0:.9,y1:1}));
    [4.55,5.45].forEach(x=>[9.18,9.82].forEach(z=>L.push({g:new THREE.CylinderGeometry(.17,.17,.08,14),m:mx(x,.24,z,1,1,1,PI/2,0,0),c:0x3c424e,c2:0x6b7482,y0:.05,y1:.4}))); ["coal","gold","iron","silver","diamond","coal","iron"].forEach((t,j)=>bit(t==="coal"||t==="iron"?L:CB,t,4.5+j*.17,.92+(j%2)*.1,9.34+(j*.37%1)*.34,.17,j));
    L=L0;
    /* 상자 · 통 */
    prop(9.1,.9,()=>{ [[9.5,.5],[8.5,.5],[.5,9.5]].forEach(([x,z],j)=>{ if(j===2) return; const ry=j*.2; W(x,.33,z,.78,.62,.78,ry); [-.3,.3].forEach(q=>L.push({g:boxG(),m:mx(x+Math.cos(ry)*q,.33,z-Math.sin(ry)*q,.1,.66,.82,0,ry,0),c:0x6f4526,c2:0x8a5a34,y0:0,y1:.7})); L.push({g:boxG(),m:mx(x,.66,z,.84,.07,.84,0,ry,0),c:0x8a5a34,c2:0xb9824c,y0:.6,y1:.7}); }); L.push({g:new THREE.CylinderGeometry(.3,.26,.66,14),m:mx(9.15,.33,1.35,1,1,1),c:0x8a5a34,c2:0xc48a52,y0:0,y1:.66}); [.16,.5].forEach(y=>L.push({g:new THREE.CylinderGeometry(.315,.315,.05,14),m:mx(9.15,y,1.35,1,1,1),c:0x5b6472})); });
    /* 등불 = 벽에 걸림 (예전처럼 바닥에 기둥을 세우면 캐는 동안 나와 바위를 가림) · 철길 옆 하나만 기둥 */
    [[2.9,-.12,0],[6.0,-.12,0],[-.12,4.3,1],[-.12,7.7,1],[9.0,-.1,0]].forEach(([x,z,w])=>prop(x,z,(B,G)=>{ const a=w?0:PI/2, ox=w?.34:0, oz=w?0:.34, lx=x+ox, lz=z+oz; L.push({g:boxG(),m:mx(x+ox*.45,1.94,z+oz*.45,w?.5:.08,.08,w?.08:.5),c:wd,c2:wd2,y0:1.9,y1:2}); L.push({g:boxG(),m:mx(lx,1.86,lz,.025,.14,.025),c:0x3c424e}); [[1.79,.17],[1.49,.2]].forEach(([y,q])=>L.push({g:new THREE.CylinderGeometry(q*.5,q*.62,.05,8),m:mx(lx,y,lz,1,1,1),c:0x3c424e})); B.push({g:new THREE.CylinderGeometry(.08,.09,.25,8),m:mx(lx,1.64,lz,1,1,1),c:0xffb63a,c2:0xfff3b8,y0:1.5,y1:1.78}); glow(G,0xffb040,lx,1.64,lz,1.9,.66); }));
    /* 수정 무리 */
    rs(61); [[1.15,-.15,0x7a5bff,0xd9c8ff],[6.9,-.15,0x2aa8ff,0xc8f6ff],[-.15,2.4,0xff5fb4,0xffd3ec],[-.15,6.0,0x2aa8ff,0xc8f6ff]].forEach(([x,z,c,c2],j)=>{ for(let i=0;i<7;i++){ const h=rn(.16,.36)*(i?1:1.35), a=i*.95+j, d=i?rn(.14,.36):0, tx=Math.sin(a)*.5*(i?1:0), tz=-Math.cos(a)*.5*(i?1:0); B.push({g:cryG(),m:mx(x+Math.cos(a)*d,.02,z+Math.abs(Math.sin(a))*d*(x<0?0:1)+(x<0?Math.sin(a)*d:0),h*.3,h,h*.3,tx*.7,a,tz*.7),c,c2,y0:0,y1:.85,gl:1}); } glow(G,c,x+(x<0?.3:0),.55,z+(x<0?0:.3),2.1,.5); });
    /* 나가는 문으로 들어오는 햇빛 */
    { const g=new THREE.PlaneGeometry(1.1,2.4), c=document.createElement("canvas"); c.width=8; c.height=64; const q=c.getContext("2d"), r=q.createLinearGradient(0,0,0,64); r.addColorStop(0,"rgba(255,236,180,.0)"); r.addColorStop(.4,"rgba(255,236,180,.3)"); r.addColorStop(1,"rgba(255,236,180,.1)"); q.fillStyle=r; q.fillRect(0,0,8,64); const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide})); m.rotation.y=PI/2; m.position.set(10.55,1.1,5.5); m.raycast=()=>{}; const q2=new THREE.Group(); q2.add(m); glow(q2,0xffe2a0,10.7,.7,5.5,2.0,.22); G.add(q2); PR.push({g:q2,x:9.5,z:5.5}); if(scene.userData.mGateObj) PR.push({g:scene.userData.mGateObj,x:9.5,z:5.5}); }   /* 마을 문도 카메라 앞을 막으면 숨김 (다이아를 캘 때 기둥이 화면 가운데를 가렸음) */
    const m1=bake(L,MS().r); m1.castShadow=true; m1.receiveShadow=true; m1.raycast=()=>{}; m1.userData.noFade=true; G.add(m1); const m2=bake(B,MS().g); m2.raycast=()=>{}; m2.userData.noFade=true; G.add(m2);
    ART.userData.front=sep(FR,[]); ART.userData.cart=sep(CT,CB);
    /* 떠다니는 먼지 */
    if(!low()){ const n=46, P=new Float32Array(n*3); for(let i=0;i<n;i++){ P[i*3]=rn(0,10); P[i*3+1]=rn(.3,3); P[i*3+2]=rn(0,10); } const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(P,3)); ART.userData.dust=new THREE.Points(g,new THREE.PointsMaterial({map:glowT(), color:C(0xffdf9a), size:.07, transparent:true, opacity:.7, depthWrite:false, blending:THREE.AdditiveBlending})); ART.userData.dust.raycast=()=>{}; G.add(ART.userData.dust); }
    }catch(e){ console.warn("mine art", e); }
    mineG.add(G); dirty=true; }
  /* 광산에 들어올 때 · 나갈 때 (house.html go) — 카메라를 벽이 뒤에 오게 돌림 (섬에서 보던 방향 그대로라 절벽 뒤통수만 보였음) */
  function enter(){ art(); if(S.y0==null) S.y0=yaw; yaw=yawTo=PI/4; document.body.classList.add("inMine"); ui(); }
  function exit(){ document.body.classList.remove("inMine"); if(S.on) leave(true); if(S.y0!=null){ yaw=yawTo=S.y0; S.y0=null; } }

  /* ── 조각 튀기 ── */
  function kit(){ if(K) return K; K={}; K.n=low()?40:90; K.m=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0), new THREE.MeshStandardMaterial({color:0xffffff, roughness:.8}), K.n); K.m.frustumCulled=false; K.m.raycast=()=>{}; K.z=new THREE.Matrix4().makeScale(0,0,0); const w=new THREE.Color(1,1,1); for(let i=0;i<K.n;i++){ K.m.setMatrixAt(i,K.z); K.m.setColorAt(i,w); } K.p=Array.from({length:K.n},()=>({l:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,s:0,r:0})); K.i=0; scene.add(K.m);
    K.fl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT(), color:0xffffff, transparent:true, opacity:0, depthWrite:false, depthTest:false, blending:THREE.AdditiveBlending})); K.fl.visible=false; K.fl.raycast=()=>{}; K.fl.renderOrder=8; scene.add(K.fl); return K; }
  function burst(p,n,c,v){ kit(); n=Math.round(n*(low()?.5:1)*(RM?.5:1)); const col=Array.isArray(c)?c:[c]; for(let i=0;i<n;i++){ const j=K.i=(K.i+1)%K.n, d=K.p[j], a=Math.random()*6.283, w=(v||1)*(.5+Math.random()*1.3); d.l=1; d.x=p.x; d.y=p.y; d.z=p.z; d.vx=Math.cos(a)*w; d.vz=Math.sin(a)*w; d.vy=1+Math.random()*2.4*(v||1); d.s=.022+Math.random()*.042; d.r=Math.random()*6; K.m.setColorAt(j,C(col[i%col.length])); } if(K.m.instanceColor) K.m.instanceColor.needsUpdate=true; }
  function parts(dt){ if(!K) return false; let on=false; const M=parts.m||(parts.m=new THREE.Matrix4()); K.p.forEach((d,i)=>{ if(d.l<=0) return; on=true; d.vy-=9*dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.z+=d.vz*dt; d.r+=dt*9; if(d.y<.03){ if(d.vy<-1.2){ d.y=.03; d.vy*=-.35; d.vx*=.5; d.vz*=.5; } else { d.l-=dt*2.4; d.y=.03; d.vy=0; d.vx*=.8; d.vz*=.8; } } const s=d.l>0?d.s*Math.min(1,d.l*1.6):0; M.copy(mx(d.x,d.y,d.z,s,s,s,d.r,d.r*.7,0)); K.m.setMatrixAt(i,d.l>0?M:K.z); }); if(on||K.was) K.m.instanceMatrix.needsUpdate=true; K.was=on; K.m.visible=on;
    if(K.fl.visible){ K.fl.userData.t+=dt; const u=K.fl.userData.t/.28; if(u>=1) K.fl.visible=false; else { K.fl.material.opacity=(1-u)*.95; K.fl.scale.setScalar(K.fl.userData.s*(.5+u)); on=true; } } return on; }
  function flash(p,s,c){ kit(); K.fl.position.copy(p); K.fl.material.color.copy(C(c||0xfff0b0)); K.fl.userData={t:0,s}; K.fl.visible=true; }

  /* ⛏ 곡괭이 — 카메라 쪽 손에 (마을 몸짓용 작은 곡괭이는 먼 쪽 손이라 몸에 가려 안 보였음) */
  function toolOn(){ toolOff(); const th=Math.atan2(-S.d[0],-S.d[1]), nr=Math.cos(th)*Math.sin(S.yc)-Math.sin(th)*Math.cos(S.yc)>0, A=nr?hero.armR:hero.armL, I=A.children[0]; if(!I || !I.add) return; const L=[], g=new THREE.Group(); L.push({g:new THREE.CylinderGeometry(.024,.03,.74,9),m:mx(0,.2,0,1,1,1),c:0x9a5f30,c2:0xcf9152,y0:-.1,y1:.5}); L.push({g:boxG(),m:mx(0,.55,0,.085,.1,.1),c:0x5a6472,c2:0x7c8797,y0:.5,y1:.6});
    [-1,1].forEach(q=>{ L.push({g:new THREE.CylinderGeometry(.03,.046,.2,7),m:mx(0,.545,q*.14,1,1,1,q*(PI/2+.16),0,0),c:0x8f9bab,c2:0xe4ebf3,y0:.45,y1:.62}); L.push({g:new THREE.ConeGeometry(.031,.18,7),m:mx(0,.49,q*.315,1,1,1,q*(PI/2+.42),0,0),c:0x9aa6b6,c2:0xf3f7fb,y0:.42,y1:.55}); }); const m=bake(L,MS().r); m.castShadow=true; g.add(m); g.position.set(0,-.222,.012); g.rotation.x=1.5; I.add(g); S.tool=g; S.to=hero; }
  function toolOff(){ const g=S.tool; S.tool=null; if(g){ if(g.parent) g.parent.remove(g); g.children[0].geometry.dispose(); } }
  /* 카메라와 나 사이를 막는 다른 바위는 잠깐 안 그림 */
  const camD2=(x,z)=>Math.hypot(camera.position.x-x,camera.position.z-z), cut=()=>Math.min(camD2(hero.g.position.x,hero.g.position.z),camD2(S.c[0],S.c[1]));
  function others(on){ scene.userData.oreG.forEach((g,i)=>{ if(!on || i===S.i){ g.visible=true; return; } const d=camD2(g.position.x,g.position.z); g.visible=d>cut()+.15; }); const A=ART && ART.userData; if(A && A.front){ A.front.visible=!on; A.cart.visible=!on || camD2(5,9.5)>cut()+.4; const c=on?cut():0; A.props.forEach(p=>{ p.g.visible=!on || camD2(p.x,p.z)>c+.7; }); } }

  /* ── 시작 · 끝 ── */
  const snd=(k,a)=>{ try{ SND[k] && SND[k](a); }catch(e){} };
  function begin(i){ if(S.on || F.st!=="idle" || !hero || place!==PL.mine) return false; const t=oreType(i), q=ORE_AT[i]; kit(); ui(); S.on=true; F.st="mine"; S.i=i; S.T=0; S.n=mres.n[i]; S.combo=0; S.cut=0; S.got=0; S.shake=0; S.hx=[hero.g.position.x,hero.g.position.z];
    S.c=[q[0]+.5,q[1]+.5]; let dx=S.hx[0]-S.c[0], dz=S.hx[1]-S.c[1]; const l=Math.hypot(dx,dz)||1; dx/=l; dz/=l; S.d=[dx,dz]; const a=Math.atan2(dx,dz);
    /* 카메라는 옆에서 — 트인 쪽(벽이 등 뒤로 가게) */
    const y=[a-1.02,a+1.02].sort((m,n)=>(Math.sin(n)+Math.cos(n))-(Math.sin(m)+Math.cos(m)))[0]; if(S.yk==null) S.yk=yaw; yawTo=yaw+Math.atan2(Math.sin(y-yaw),Math.cos(y-yaw)); S.yc=y;
    const b=[S.c[0]+dx*.98, S.c[1]+dz*.98]; hero.path=[]; hero.moving=false; hero.slide=Math.hypot(b[0]-S.hx[0],b[1]-S.hx[1])>.05 ? {a:S.hx.slice(), b, t:0, d:.28} : null; hero.face=Math.atan2(-dx,-dz); hero.act="idle";
    document.body.classList.add("mining"); if(K) K.m.visible=false; try{ toolOn(); }catch(e){ console.warn(e); } layer(t); return true; }
  /* 바위 한 겹 (광석 하나) */
  function layer(t){ S.t=t; const O=ORE[t], R=scene.userData.oreG[S.i]; S.mx=S.hp=O.hp; S.hit=S.pf=S.miss=0; S.sp=[]; S.st="dig"; S.wait=S.cut?.35:.75; S.sh=9; S.seen=!!((mres.k||{})[t]);
    while(R.children.length) R.remove(R.children[0]); const G=new THREE.Group(), s=.98+S.n*.05; G.scale.setScalar(s); G.rotation.y=S.i*.9; R.add(G); S.G=G; S.sc=s; S.ch=[];
    const L=[], B=[]; for(let k=0;k<5;k++) bit(t==="coal"||t==="iron"||t==="stone"?L:B,t,Math.cos(k*1.26)*.15,.34+(k%3)*.15,Math.sin(k*1.26)*.15,t==="diamond"?.17:.16,k); [L,B].forEach((q,j)=>{ if(q.length) G.add(bake(q,j?MS().g:MS().r)); });
    for(let k=0;k<CH.length;k++){ const q=[]; chunkL(q,t,k,S.i); const g=new THREE.Group(), m=bake(q,MS().r); m.geometry.translate(-CH[k][0],-CH[k][1],-CH[k][2]); m.castShadow=true; g.position.set(CH[k][0],CH[k][1],CH[k][2]); g.add(m); if(t!=="stone" && k<8){ const v=VB[k], e=[]; bit(e,t,v[0]-CH[k][0],v[1]-CH[k][1],v[2]-CH[k][2],t==="diamond"?.1:.11,k); g.add(bake(e,t==="coal"||t==="iron"?MS().r:MS().g)); } G.add(g); S.ch.push({g,v:null,k}); }
    /* 화면 쪽 조각부터 떨어지게 */
    const cx=Math.sin(S.yc-G.rotation.y), cz=Math.cos(S.yc-G.rotation.y); S.ch.sort((a,b)=>(CH[b.k][0]*cx+CH[b.k][2]*cz+CH[b.k][1]*.4)-(CH[a.k][0]*cx+CH[a.k][2]*cz+CH[a.k][1]*.4)); U.Card.classList.remove("on"); paint(true); dirty=true; }
  function leave(fast){ if(!S.on) return; S.on=false; toolOff(); others(false); S.sp=[]; spots(); if(S.ore){ mineG.remove(S.ore); S.ore=null; } document.body.classList.remove("mining"); U.Card.classList.remove("on"); U.Word.className=""; F.st="idle"; S.P=null; try{ hero.armL.rotation.z=hero.armR.rotation.z=0; hero.act="idle"; hero.body.rotation.x=0; }catch(e){}
    const i=S.i, R=scene.userData.oreG[i]; if(R){ while(R.children.length){ const c=R.children[0]; c.traverse(m=>{ if(m.geometry && m.geometry.type==="BufferGeometry") m.geometry.dispose(); }); R.remove(c); } R.userData.k=null; drawOre(i); R.scale.setScalar(1); R.position.set(S.c[0],0,S.c[1]); }
    if(S.yk!=null){ if(!fast) yawTo=yaw+Math.atan2(Math.sin(S.yk-yaw),Math.cos(S.yk-yaw)); S.yk=null; }
    if(!fast){ const p=hero.g.position; hero.slide=Math.hypot(p.x-S.hx[0],p.z-S.hx[1])>.04 ? {a:[p.x,p.z], b:S.hx.slice(), t:0, d:.25} : null; } try{ setGroups(); }catch(e){} dirty=true; }
  const early=()=>S.on && S.st==="show" && S.show<.55;
  function quit(){ if(S.on) leave(); }

  /* ── 약점 ── 바위 겉면의 한 점(카메라 쪽) · 고리가 1 이 될 때가 딱 */
  function pt(s){ const y=S.yc+s.u, r=.64*S.sc, ce=Math.cos(s.v); return V(S.c[0]+Math.sin(y)*ce*r, .4*S.sc+Math.sin(s.v)*r*.86, S.c[1]+Math.cos(y)*ce*r); }
  function spawn(){ const O=ORE[S.t], side=Math.sign(S.d[0]*Math.cos(S.yc)-S.d[1]*Math.sin(S.yc))||1;   /* 내 몸이 서 있는 쪽은 피함 (+1 = 오른쪽) */
    const U1=()=>-side*(Math.random()*1.0-.12), V1=()=>.02+Math.random()*.72, far=(a,b)=>Math.hypot((a.u-b.u),(a.v-b.v))>.62, mk=(o)=>Object.assign({u:U1(),v:V1(),t:0,T:O.T*(S.ez?1.25:1),need:1,n:0,w:0},o||{}); const L=[];
    if(O.pat==="two") L.push(mk({need:2})); else if(O.pat==="slide"){ const a=mk(); a.u=-side*.02; a.du=-side*.62; L.push(a); }
    else if(O.pat==="pair"||O.pat==="seq"){ const pr=O.pat==="pair", P=(pr?[[[-.3,.72],[.9,.1]],[[-.3,.08],[.9,.66]],[[.3,.95],[.35,-.05]]]:[[[-.42,.1],[.3,.98],[1.05,.1]],[[-.42,.75],[.3,-.08],[1.05,.75]]])[Math.random()*(pr?3:2)|0].slice(); for(let i=P.length-1;i>0;i--){ const j=Math.random()*(i+1)|0; [P[i],P[j]]=[P[j],P[i]]; } P.forEach((q,i)=>{ const c=mk({u:-side*(q[0]+Math.random()*.1-.05), v:q[1]+Math.random()*.08-.04}); if(!pr){ c.no=i+1; c.T=O.T*(.95+i*.5); } L.push(c); }); }
    else { const c=mk(); let g=0; while(S.last && !far(S.last,c) && g++<20) Object.assign(c,{u:U1(),v:V1()}); L.push(c); S.last=c; }
    S.sp=L; spots(); }
  function spots(){ if(!U) return; const n=S.sp.length; while(U.sp.length<n){ const d=document.createElement("div"); d.className="mxS"; d.innerHTML='<i></i><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M33 6 L27 24 L38 30 L24 45 L30 58 M27 24 L12 20 M38 30 L53 25 M24 45 L11 50 M33 41 L49 48" fill="none" stroke="#3b1f12" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 6 L27 24 L38 30 L24 45 L30 58 M27 24 L12 20 M38 30 L53 25 M24 45 L11 50 M33 41 L49 48" fill="none" stroke="#fff3a8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><b></b>'; U.Sp.appendChild(d); U.sp.push(d); } U.sp.forEach((d,i)=>{ const s=S.sp[i]; d.style.display=s?"":"none"; if(s){ d.className="mxS"+(s.need>1?" two":"")+(s.no?" no":""); d.querySelector("b").textContent=s.no||(s.need>1?"×2":""); } }); }
  function place3(){ const w=innerWidth, h=VH(); S.sp.forEach((s,i)=>{ const d=U.sp[i], p=pt(s).project(camera); s.x=(p.x+1)/2*w; s.y=(1-p.y)/2*h; const q=s.t/s.T, r=q<1?1+(1-q)*1.2:Math.max(.72,1-(q-1)*.5); d.style.transform="translate("+s.x.toFixed(1)+"px,"+s.y.toFixed(1)+"px)"; d.firstChild.style.transform="scale("+r.toFixed(3)+")"; d.classList.toggle("now",Math.abs(q-1)*s.T<.16); d.classList.toggle("wt",!!(s.no && s.no>S.nx)); d.style.opacity=s.no && s.no>S.nx ? .8 : q>1.35 ? Math.max(.15,1-(q-1.35)*4) : Math.min(1,s.t*7); }); }
  const big=()=>Math.min(innerWidth,VH())>=700;
  /* 손가락 하나 */
  function tap(x,y){ if(!S.on) return; if(S.st==="show"){ if(!early()) next(); return; } if(S.st!=="dig" || S.T<S.lock) return; let b=null, bd=big()?84:64; S.sp.forEach(s=>{ const d=Math.hypot(s.x-x,s.y-y); if(d<bd && !(s.no && s.no!==S.nx)){ bd=d; b=s; } });
    if(!b){ if(!S.sp.length) return; S.miss++; S.combo=0; S.lock=S.T+.16; S.sw=0; S.sh=.5; snd("ting"); const q=S.sp[0]; if(q) burst(pt(q).add(V(0,.2,0)),4,0xffd98a,.6); word("팅!","soft"); paint(); return; }
    const e=(b.t/b.T-1)*b.T, a=Math.abs(e), pf=a<=.14, gd=a<=.34 || (e>0 && a<.5); S.sw=0;
    if(b.need>1 && b.n===0){ b.n=1; { const d=U.sp[S.sp.indexOf(b)]; if(d) d.querySelector("b").textContent="×1"; } b.e0=pf?2:gd?1:0; b.w=.62; S.sh=.3; snd("rock",S.combo); burst(pt(b),5,[ORE[S.t].b,0xffe9b0],.7); return; }   /* 톡톡의 첫 번째 */
    const lv=b.need>1 ? (b.e0>=1?(b.e0===2?2:1):0) : pf?2:gd?1:0; S.hit++; if(lv===2) S.pf++; S.combo=lv?S.combo+1:0; const P=pt(b), dm=(lv===2?1.55:lv===1?1:.55)*(b.need>1?1.25:1)*(S.combo>=6?1.2:1); S.hp-=dm; S.sh=lv===2?1:.6; S.shake=lv===2?.7:.32;
    setTimeout(()=>{ if(!S.on) return; snd("rock",S.combo+(lv===2?2:0)); if(lv===2) snd("pop"); flash(P,lv===2?1.5:.9,lv===2?0xffe27a:0xffffff); burst(P,lv===2?16:9,[ORE[S.t].b,ORE[S.t].b2,lv===2?0xffe27a:ORE[S.t].b],lv===2?1.25:.85); chip(); },60);
    word(lv===2?["딱!","완벽해!","좋았어!"][S.pf%3]:lv?"좋아!":e<0?"조금 일찍!":"조금 늦게!", lv===2?"pf":lv?"":"soft"); if(b.no) S.nx++; S.sp=S.sp.filter(s=>s!==b); spots(); if(!S.sp.length) S.wait=.2; if(S.hp<=.02){ S.sp=[]; spots(); S.st="break"; S.bt=.16; } paint(); }
  /* 맞은 만큼 조각이 떨어져 나감 */
  function chip(){ const want=Math.ceil((1-Math.max(0,S.hp)/S.mx)*(CH.length-2)); let k=S.ch.filter(c=>c.v).length; for(const c of S.ch){ if(k>=want) break; if(c.v) continue; fling(c,1); k++; } }
  function fling(c,v){ const w=c.g.position.clone().applyAxisAngle(V(0,1,0),S.G.rotation.y), l=Math.hypot(w.x,w.z)||1; c.v=[(w.x/l)*(1+Math.random())*v, 1.5+Math.random()*1.2*v, (w.z/l)*(1+Math.random())*v]; const f=[Math.sin(S.yc),Math.cos(S.yc)], d=c.v[0]*f[0]+c.v[2]*f[1]; if(d>.35){ const o=d-.35, q=(Math.random()<.5?-1:1)*o*.8; c.v[0]+=-f[0]*o+f[1]*q; c.v[2]+=-f[1]*o-f[0]*q; } c.r=[Math.random()*8-4,Math.random()*8-4]; c.l=.95; }
  /* 다 깨짐 → 광석이 튀어나옴 */
  function breakOpen(){ const c=V(S.c[0],.45,S.c[1]); S.ch.forEach(q=>{ if(!q.v) fling(q,1.25); }); snd("crack"); flash(c,3.2,S.t==="diamond"?0xa8f4ff:0xffe9a0); burst(c,30,[ORE[S.t].b,ORE[S.t].b2],1.5); S.shake=1; const got=mineGive(S.i); S.pf3=S.hit?S.pf/S.hit:0; S.star=1+(S.pf3>=.45?1:0)+(S.miss===0 && S.pf3>=.45 && S.hit>0?1:0);
    if(!got){ leave(); return; } S.got++; S.n=mres.n[S.i]; const k=mres.k||(mres.k={}), nw=!k[got.t]; if((k[got.t]|0)<S.star) k[got.t]=S.star; const ct=mres.c||(mres.c={}); ct[got.t]=(ct[got.t]|0)+got.k; store("hyeng_proto_mine",mres);
    const L=[], B=[], t=got.t; if(t==="diamond") bit(B,t,0,0,0,.26,0); else [[0,0,0,.2],[.2,-.05,.05,.15],[-.19,-.04,.06,.14],[.02,-.03,-.17,.13],[.03,.15,.02,.12]].forEach((q,j)=>bit(t==="coal"||t==="iron"||t==="stone"?L:B,t,q[0],q[1],q[2],q[3],j)); const g=new THREE.Group(); [L,B].forEach((q,j)=>{ if(q.length) g.add(bake(q,j?MS().g:MS().r)); }); glow(g,t==="gold"?0xffcf4a:t==="diamond"?0x7fe9ff:0xfff0c8,0,0,-.05,1.3,t==="stone"||t==="coal"?.25:.6); g.position.copy(c); mineG.add(g); S.ore=g; S.nw=nw; S.gk=got.k; S.st="fly"; S.ft=0; S.fr=c; S.combo=0; }
  function flyTick(dt){ S.ft+=dt; const k=Math.min(1,S.ft/.62), p=hero.g.position, e=V(p.x,1.66,p.z), g=S.ore; if(k>.3) hero.face=S.yc; g.position.lerpVectors(S.fr,e,k*k*(3-2*k)); g.position.y+=Math.sin(k*PI)*.75; g.rotation.y+=dt*9; g.scale.setScalar(.7+.3*k); if(k>=1){ S.st="show"; S.show=0; card(); } }
  function card(){ const O=ORE[S.t], more=S.n>0; say(S.t); snd(S.t==="gold"||S.t==="diamond"?"big":"win"); for(let i=0;i<S.star;i++) setTimeout(()=>snd("star",i),200+i*150); if(S.t==="gold"||S.t==="diamond"||S.t==="silver") burst(S.ore.position.clone(),14,[0xffe27a,0xffffff,0x9ef0ff],1);
    U.Card.innerHTML='<div class="st">'+[1,2,3].map(i=>'<i class="'+(i<=S.star?"on":"")+'" style="animation-delay:'+(.1+i*.14)+'s"></i>').join("")+'</div><b>'+S.t+'</b><span>'+O.ko+' <u>+'+S.gk+'</u>'+(S.nw?' <em>처음!</em>':'')+'</span><small>'+(more?'이 바위에 <b>'+S.n+'</b>개 더 있어요':'다 캤어요 · '+leftTx(S.i))+'</small>'; U.Card.classList.add("on"); S.hold=more?(S.nw?2.4:1.5):2.6; }
  function next(){ U.Card.classList.remove("on"); if(S.ore){ mineG.remove(S.ore); S.ore.traverse(m=>{ if(m.geometry && m.isMesh) m.geometry.dispose(); }); S.ore=null; } if(S.n<=0 || S.st!=="show"){ leave(); return; } if(!canAdd(S.t,S.t==="stone"?2:1)){ leave(); fullMsg(); return; } hero.face=Math.atan2(-S.d[0],-S.d[1]); S.cut++; layer(S.t); }
  /* 언제 다시 생기나 */
  function leftTx(i){ const ms=Math.max(0, mres.at[i]+4*3600e3-now()), m=Math.ceil(ms/60000); return (m>=60?Math.floor(m/60)+"시간 ":"")+(m%60?m%60+"분 ":"")+"뒤에 하나 생겨요"; }

  /* ── 자세 · 카메라 ── */
  const POSE={la:0,ra:0,ll:0,lr:0,bob:0,hop:0};
  function pose(t){ const q=POSE, s=S.sw; q.hop=0; q.ll=.2; q.lr=-.2; q.bob=Math.sin(t*2)*.005; let z=[.28,-.28];
    if(S.st==="fly"){ q.la=q.ra=-2.2; q.ll=q.lr=0; z=[0,0]; q.tl=null; } else if(S.st==="show"){ q.la=q.ra=-2.72+Math.sin(t*5)*.04; z=[-.12,.12]; q.ll=.05; q.lr=-.05; q.hop=RM||S.show>.8?0:Math.abs(Math.sin(S.show*9.4))*.11*(1-S.show/.8); q.tl=null; }
    else { q.tl=null; const up=-2.15+Math.sin(t*2.2)*.06; q.ra=s<.07?mix(-2.5,-.55,s/.07):s<.17?-.55:s<.42?mix(-.55,up,(s-.17)/.25):up; q.la=q.ra*.94; if(s<.2) q.bob=-.03; }
    S.pz=z; return q; }
  function focus(p){ if(!S.on) return null; const A=[], R=[Math.cos(S.yc),-Math.sin(S.yc)], pt1=camera.aspect<.8, add=(x,y,z)=>A.push(V(x,y,z)), sh=S.st==="fly"||S.st==="show";
    if(sh){ const c=V(p.x*.72+S.c[0]*.28,.92,p.z*.72+S.c[1]*.28); [-.62,.62].forEach(v=>{ add(p.x+R[0]*v,0,p.z+R[1]*v); add(p.x+R[0]*v,2.05,p.z+R[1]*v); }); return {c, C:A, b:pt1?[.86,-.34,.74]:camera.aspect>1.1?[.5,-.72,.84]:[.7,-.42,.8], pitch:.16}; }
    const c=V(mix(p.x,S.c[0],.64),.62,mix(p.z,S.c[1],.64)); [-.5,.5].forEach(v=>{ add(p.x+R[0]*v,0,p.z+R[1]*v); add(p.x+R[0]*v,1.5,p.z+R[1]*v); }); [-.86,.86].forEach(v=>{ add(S.c[0]+R[0]*v,0,S.c[1]+R[1]*v); add(S.c[0]+R[0]*v,1.25,S.c[1]+R[1]*v); }); return {c, C:A, b:pt1?[.93,-.46,.56]:[.8,-.66,.66], pitch:.27}; }
  function post(){ others(true); if(S.tool){ S.tool.visible=S.st==="dig"||S.st==="break"; if(S.to!==hero) toolOn(); } if(S.shake>.001 && !RM){ const k=S.shake; camera.position.x+=Math.sin(S.T*71)*.06*k; camera.position.y+=Math.sin(S.T*83+1)*.06*k; camera.updateMatrixWorld(); } }

  /* ── 매 장 ── */
  function tick(dt){ if(ART && ART.userData.dust && place===PL.mine){ const P=ART.userData.dust.geometry.attributes.position; for(let i=0;i<P.count;i++){ let y=P.getY(i)+dt*.07; if(y>3.1) y=.2; P.setY(i,y); } P.needsUpdate=true; }
    const pa=parts(dt); if(!S.on) return pa; if(place!==PL.mine){ leave(true); return true; } S.T+=dt; S.sw+=dt; S.shake*=Math.exp(-dt*9); S.sh*=Math.exp(-dt*11);
    { const k=Math.min(1,dt*13), z=S.pz||[0,0]; S.az[0]+=(z[0]-S.az[0])*k; S.az[1]+=(z[1]-S.az[1])*k; hero.armL.rotation.z=S.az[0]; hero.armR.rotation.z=S.az[1]; if(S.st==="dig"||S.st==="break"){ const q=POSE; if(S.sw<.42){ hero.armR.rotation.x=q.ra; hero.armL.rotation.x=q.la; } hero.body.rotation.x=S.sw<.3?.16*Math.sin(Math.min(1,S.sw/.3)*PI):0; } }
    if(S.G && S.st!=="fly" && S.st!=="show"){ const w=S.sh>.01&&!RM?S.sh:0; S.G.rotation.z=Math.sin(S.T*64)*.05*w; S.G.position.x=Math.sin(S.T*71)*.03*w; }
    S.ch && S.ch.forEach(c=>{ if(!c.v || c.l<=0) return; c.v[1]-=9*dt; const a=-S.G.rotation.y, x=c.v[0]*Math.cos(a)+c.v[2]*Math.sin(a), z=-c.v[0]*Math.sin(a)+c.v[2]*Math.cos(a); c.g.position.x+=x*dt; c.g.position.z+=z*dt; c.g.position.y+=c.v[1]*dt; c.g.rotation.x+=c.r[0]*dt; c.g.rotation.z+=c.r[1]*dt; if(c.g.position.y<.08 && c.v[1]<0){ c.g.position.y=.08; c.v=[c.v[0]*.4,-c.v[1]*.25,c.v[2]*.4]; c.r=[0,0]; } c.l-=dt; if(c.l<.35) c.g.scale.setScalar(Math.max(.001,c.l/.35)); if(c.l<=0) c.g.visible=false; });
    if(S.st==="dig"){ S.ez=!S.seen && S.cut===0; if(!S.sp.length){ S.wait-=dt; if(S.wait<=0 && !hero.slide){ S.nx=1; spawn(); } }
      S.sp.forEach(s=>{ s.t+=dt; if(s.du) s.u+=s.du*dt/s.T; if(s.n && (s.w-=dt)<=0){ s.n=0; s.t=s.T*.55; spots(); } }); const dead=S.sp.filter(s=>!s.n && s.t>s.T*1.6+(s.no?.25:0)); if(dead.length){ S.combo=0; S.miss++; S.sp=S.sp.filter(s=>dead.indexOf(s)<0); if(dead.some(s=>s.no)) S.sp=[]; spots(); if(!S.sp.length) S.wait=.25; word("놓쳤어요","soft"); } place3(); }
    else if(S.st==="break"){ S.bt-=dt; if(S.bt<=0) breakOpen(); }
    else if(S.st==="fly") flyTick(dt);
    else if(S.st==="show"){ S.show+=dt; if(S.ore){ const p=hero.g.position; S.ore.position.set(p.x,1.66+hero.body.position.y,p.z); S.ore.rotation.y+=dt*1.6; } if(S.show>S.hold) next(); }
    if(S.on) paint(); return true; }

  /* ── 🖐 화면 ── */
  const $q=id=>document.getElementById(id);
  function ui(){ if(U) return U; const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st); const v=document.createElement("div"); v.id="mxVig"; document.body.appendChild(v); const d=document.createElement("div"); d.id="mx2"; d.innerHTML='<div id="mxPad"></div><div id="mxSp"></div><button id="mxQuit" aria-label="그만하기"><b>‹</b><span>그만</span></button><div id="mxTop"><span id="mxLeft"></span><span id="mxCombo" hidden></span></div><div id="mxTip"></div><div id="mxHp"><i><s></s></i></div><div id="mxWord"></div><div id="mxCard"></div>'; document.body.appendChild(d); U={d, sp:[]}; ["Pad","Sp","Quit","Left","Combo","Tip","Hp","Word","Card"].forEach(k=>U[k]=$q("mx"+k)); U.hp=U.Hp.querySelector("s");
    U.Pad.addEventListener("pointerdown",e=>{ if(!S.on) return; e.preventDefault(); tap(e.clientX,e.clientY); }); U.Pad.addEventListener("touchmove",e=>e.preventDefault(),{passive:false}); ["contextmenu","selectstart"].forEach(k=>d.addEventListener(k,e=>e.preventDefault())); U.Quit.onclick=e=>{ e.stopPropagation(); quit(); };
    addEventListener("keydown",e=>{ if(!S.on || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; if(e.key===" "||e.key==="Enter"){ e.preventDefault(); if(e.repeat) return; if(S.st==="show"){ if(!early()) next(); return; } const s=S.sp.slice().sort((a,b)=>(a.no||0)-(b.no||0)||b.t-a.t)[0]; if(s) tap(s.x,s.y); } else if(e.key==="Escape") quit(); }); return U; }
  function word(t,c){ if(!U) return; const w=U.Word; w.textContent=t; w.className=""; void w.offsetWidth; w.className="on "+(c||""); }
  const TIP={one:"고리가 <b>딱 맞을 때</b> 톡!", two:"같은 자리를 <b>톡톡</b> 두 번!", pair:"약점이 <b>두 군데</b>예요", slide:"움직이는 약점을 <b>따라가며</b> 톡!", seq:"<b>1 → 2 → 3</b> 차례로 톡!"};
  function paint(f){ if(!U) return; const k=S.st+S.t+S.n+(S.combo>=3?S.combo:0)+Math.max(0,S.hp).toFixed(1); if(!f && U.k===k) { hpAt(); return; } U.k=k; U.Left.innerHTML='⛏ <b>'+S.n+'</b>'; U.Combo.hidden=S.combo<3; if(S.combo>=3){ U.Combo.innerHTML='🔥 <b>'+S.combo+'</b> 연속'; U.Combo.classList.toggle("hot",S.combo>=6); } const dig=S.st==="dig"||S.st==="break"; U.Tip.innerHTML=TIP[ORE[S.t].pat]; U.Tip.classList.toggle("off",!dig); U.Hp.classList.toggle("off",!dig); U.hp.style.transform="scaleX("+cl(1-S.hp/S.mx,0,1).toFixed(3)+")"; U.Word.classList.toggle("off",!dig); hpAt(); }
  function hpAt(){ const p=V(S.c?S.c[0]:0,1.34*(S.sc||1),S.c?S.c[1]:0).project(camera); U.Hp.style.transform="translate("+((p.x+1)/2*innerWidth).toFixed(1)+"px,"+Math.max(VH()<560?74:VH()>=700&&innerWidth>=700?160:140,(1-p.y)/2*VH()).toFixed(1)+"px) translate(-50%,-50%)"; }
  const CSS=`#mxVig{position:fixed;inset:0;z-index:1;pointer-events:none;display:none;background:radial-gradient(ellipse at 50% 46%,rgba(20,10,30,0) 42%,rgba(20,10,30,.5) 100%)}
body.inMine #mxVig{display:block}
#mx2{position:fixed;inset:0;z-index:16;display:none;font-family:var(--kr);color:#fff;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
body.mining #mx2{display:block}
body.mining>*:not(#cv):not(#mx2):not(#mxVig):not(#toast):not(#fade):not(#info):not(#ask):not(#who):not(#tint):not(.gdCard):not(#gdCard){visibility:hidden!important;opacity:0!important;pointer-events:none!important}
#mxPad{position:absolute;inset:0;touch-action:none}
#mxSp{position:absolute;inset:0;pointer-events:none}
.mxS{position:absolute;left:0;top:0;width:0;height:0;will-change:transform}
.mxS svg{position:absolute;left:-31px;top:-31px;width:62px;height:62px;filter:drop-shadow(0 0 7px rgba(255,214,90,.95))}
.mxS i{position:absolute;left:-36px;top:-36px;width:72px;height:72px;box-sizing:border-box;border-radius:50%;border:6px solid #fff;box-shadow:0 0 0 2px rgba(59,36,51,.55),inset 0 0 0 2px rgba(59,36,51,.35);will-change:transform}
.mxS:before{content:"";position:absolute;left:-38px;top:-38px;width:76px;height:76px;border-radius:50%;background:rgba(40,22,36,.42);box-shadow:0 0 0 3px rgba(255,236,160,.9)}
.mxS.now i{border-color:#ffe24a;box-shadow:0 0 0 3px #3b2433,0 0 22px 4px rgba(255,226,74,.9)}
.mxS.now:before{background:rgba(255,206,60,.5)}
.mxS b{position:absolute;left:-40px;width:80px;top:-13px;text-align:center;font-size:20px;line-height:26px;color:#fff;text-shadow:0 2px 0 #3b2433,0 -2px 0 #3b2433,2px 0 0 #3b2433,-2px 0 0 #3b2433}
.mxS.no b{font:900 38px/40px var(--en);top:-20px} .mxS.two b{left:20px;top:-46px;width:44px;height:34px;border-radius:17px;background:#ff5a4d;border:3px solid #fff;box-sizing:border-box;font:900 20px/28px var(--en);text-shadow:none} .mxS.no svg{opacity:.35} .mxS.wt i{opacity:0}
#mxQuit{position:absolute;left:calc(12px + env(safe-area-inset-left));top:calc(12px + env(safe-area-inset-top));height:50px;padding:0 18px 0 12px;border:3px solid #3b2433;border-radius:25px;background:#fffdf7;color:#3b2433;font:18px var(--kr);display:flex;align-items:center;gap:7px;box-shadow:0 4px 0 #3b2433} #mxQuit b{font-size:24px;line-height:1;margin-top:-3px} #mxQuit:active{transform:translateY(3px);box-shadow:0 1px 0 #3b2433}
#mxTop{position:absolute;right:calc(12px + env(safe-area-inset-right));top:calc(14px + env(safe-area-inset-top));display:flex;flex-direction:column;align-items:flex-end;gap:8px;pointer-events:none} #mxTop span{padding:7px 16px;border-radius:22px;background:rgba(38,26,48,.66);font-size:18px} #mxTop b{font:900 21px var(--en)} #mxTop [hidden]{display:none} #mxCombo.hot{background:linear-gradient(#ff9a2e,#e2482e)}
#mxTip{position:absolute;left:50%;top:calc(78px + env(safe-area-inset-top));transform:translateX(-50%);max-width:92vw;padding:9px 20px 11px;border-radius:24px;background:rgba(38,26,48,.74);font-size:20px;white-space:nowrap;pointer-events:none;transition:opacity .2s} #mxTip b{color:#ffe24a;font-weight:400} .off{opacity:0!important}
#mxHp{position:absolute;left:0;top:0;width:132px;pointer-events:none;transition:opacity .2s} #mxHp i{display:block;height:15px;border-radius:9px;background:rgba(38,26,48,.8);border:3px solid #fffdf7;overflow:hidden} #mxHp s{display:block;height:100%;background:linear-gradient(#ffe24a,#ff9a2e);transform-origin:0 50%;transition:transform .15s}
#mxWord{position:absolute;left:0;right:0;top:21%;text-align:center;font-size:40px;color:#fff;text-shadow:0 3px 0 #3b2433,0 -2px 0 #3b2433,3px 0 0 #3b2433,-3px 0 0 #3b2433,0 6px 0 rgba(59,36,51,.5);opacity:0;pointer-events:none} #mxWord.pf{color:#ffe24a;font-size:48px} #mxWord.soft{font-size:28px;color:#ffe9d0} #mxWord.on{animation:mxW .62s ease-out both} @keyframes mxW{0%{opacity:0;transform:scale(.5) rotate(-4deg)}22%{opacity:1;transform:scale(1.14) rotate(-3deg)}40%{transform:scale(1) rotate(-3deg)}75%{opacity:1}100%{opacity:0;transform:translateY(-16px) rotate(-3deg)}}
#mxCard{position:absolute;left:50%;bottom:calc(34px + env(safe-area-inset-bottom));width:min(340px,88vw);margin-left:calc(min(340px,88vw)/-2);padding:34px 18px 18px;box-sizing:border-box;border:4px solid #3b2433;border-radius:28px;background:#fff8ea;color:#3b2433;text-align:center;box-shadow:0 6px 0 #3b2433;opacity:0;transform:translateY(40px) scale(.94);pointer-events:none} #mxCard.on{opacity:1;transform:none;transition:transform .34s cubic-bezier(.34,1.56,.64,1),opacity .16s}
#mxCard>b{display:block;font:900 42px/1.1 var(--en)} #mxCard>span{display:block;margin-top:4px;font-size:21px;color:#7a5f4c} #mxCard u{text-decoration:none;color:#2f9e44;font:900 24px var(--en);margin-left:4px} #mxCard em{font-style:normal;margin-left:6px;padding:2px 10px;border-radius:12px;background:#ffe24a;color:#3b2433;font-size:16px} #mxCard small{display:block;margin-top:10px;font-size:16px;color:#8a705c} #mxCard small b{font:900 18px var(--en);color:#e2482e}
#mxCard .st{position:absolute;left:0;right:0;top:-30px;display:flex;justify-content:center;gap:6px} #mxCard .st i{width:50px;height:50px;background:#d9cbb4;clip-path:polygon(50% 2%,63% 36%,99% 38%,70% 60%,81% 96%,50% 75%,19% 96%,30% 60%,1% 38%,37% 36%);animation:mxSt .4s cubic-bezier(.34,1.56,.64,1) both} #mxCard .st i.on{background:#ffc21f} #mxCard .st i:nth-child(2){width:60px;height:60px;margin-top:-8px} @keyframes mxSt{from{transform:scale(0) rotate(-60deg)}}
@media (max-height:560px){ #mxTip{top:calc(14px + env(safe-area-inset-top));font-size:18px} #mxCard{left:auto;right:calc(20px + env(safe-area-inset-right));margin:0;width:270px;bottom:50%;transform:translateY(60%)} #mxCard.on{transform:translateY(50%)} #mxWord{top:16%;font-size:32px} #mxWord.pf{font-size:38px} }
@media (min-width:700px) and (min-height:700px){ #mxTip{font-size:25px;padding:12px 26px 14px} .mxS{zoom:1} .mxS svg{left:-42px;top:-42px;width:84px;height:84px} .mxS i{left:-48px;top:-48px;width:96px;height:96px;border-width:8px} .mxS:before{left:-50px;top:-50px;width:100px;height:100px} #mxWord{font-size:56px} #mxWord.pf{font-size:68px} #mxHp{width:180px} #mxHp i{height:20px} #mxCard{width:420px;margin-left:-210px;bottom:70px;padding-top:42px} #mxCard>b{font-size:54px} #mxCard>span{font-size:25px} #mxCard small{font-size:19px} .mxS.two b{left:28px;top:-62px;width:56px;height:42px;border-radius:21px;font-size:26px;line-height:36px} .mxS.no b{font-size:50px;top:-24px} #mxQuit{height:60px;font-size:22px} #mxTop span{font-size:22px} #mxTop b{font-size:26px} }
@media (prefers-reduced-motion:reduce){ #mxWord.on{animation-duration:.4s} #mxCard .st i{animation:none} }`;
  return {S, ORE, kit:{bake,mx,boxG,rockG,C}, fx:{burst,parts,flash}, art, enter, exit, draw, begin, leave, quit, tap, pose, focus, post, tick, early, next, leftTx, on:()=>S.on, pt};
})();
window.MINEX=MINEX;
