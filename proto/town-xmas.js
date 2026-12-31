/* 🎄 크리스마스 마을 — 사용자(12-22): 「그래픽 업데이트하는 건 좋은데 고유성을 깨면 안 된다 · 아이들 크리스마스야, 마이타운을 그래픽 업데이트해 주고 싶어」
   · 길 · 가게 · 집 · 놀이 자리는 하나도 안 옮기고 「옷」만 입힘 → 1월 1일이 되면 저절로 벗고 새해 마을로(눈은 봄까지 그대로)
   · 광장 옆 큰 트리(별 · 구슬 · 도는 장난감 기차 · 선물) · 과자 집 · 눈사람 · 가게 거리 지팡이 사탕 아치 · 가게 상징물에 산타 모자 · 가로등 빨간 리본
     · 아이들 집 앞 작은 트리 + 불빛 줄 · 다리 난간 불빛 · 길가 눈 둑 · 바다 얼음 조각 · 밤 창문 불빛(셰이더) · 썰매 탄 산타가 가끔 지나감
   · 가볍게: 불빛 = 점(Points) 한 덩어리 · 같은 것은 InstancedMesh · 나머지는 구역마다 꼭짓점 색 한 덩어리 · 모델 = KayKit Holiday(CC0) 묶음 xmas 하나
   · 보석 · 뽑기 없음 · 날마다 뜨는 창 없음 · 옛 아이패드(사파리 15) 문법만
   · 미리 보기: ?xmas=1 / ?xmas=0 */
const XMAS=(()=>{
  const FROM=1215, TO=1231;   /* 한국 날짜 12월 15일 ~ 12월 31일 · (v778) 1월 1일부터는 🌅 새해 마을(town-newyear.js) */
  function on(){ let t; try{ t=srvNow(); }catch(e){ t=Date.now(); } return onAt(t); }
  function onAt(t){ const q=new URLSearchParams(location.search).get("xmas"); if(q==="1") return true; if(q==="0" || new URLSearchParams(location.search).get("newyear")==="1") return false; try{ if(hySeason()!=="winter") return false; }catch(e){ return false; }
    const d=new Date(t+9*3600e3), k=(d.getUTCMonth()+1)*100+d.getUTCDate(); return k>=FROM && k<=TO; }
  const LOWD=()=>{ try{ return LOW || OLDDEV || PLV()>=2; }catch(e){ return false; } };
  let RM=false; try{ RM=matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){}
  let C=null, X=null, X_M=null, T=0, nightV=0, seed=5; const R=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  const TREE=[9.8,-7.6], GB=[-10.4,-8.2], IGL=[103.6,13.4], RINK=[112.6,12.9], CV=[0xff3b4e,0xffc93d,0x35c46a,0x3ea2ff,0xff7ac0,0xfff2c4,0xffb648];

  /* ── 자리 잡기 (town-fac decorate 가 섬을 지을 때 부름 → 나무·덤불이 안 자라고 걸어서 못 뚫음) ── */
  function reserve(ctx){ C=ctx; const c=(x,z,r,b)=>{ C.busy.push([x,z,b||r+.8]); C.cols.push([x+C.OX,z+C.OZ,r]); };
    c(TREE[0],TREE[1],1.9,3.9); c(GB[0],GB[1],1.75,2.9); c(IGL[0],IGL[1],1.35,2.2); C.busy.push([RINK[0],RINK[1],3.0]); c(RINK[0]+2.6,RINK[1]+1.9,.45,.9);
    snowmen().forEach(p=>c(p[0],p[1],.45,.9)); arches().forEach(a=>{ c(a.x-a.w,a.z,.16,.6); c(a.x+a.w,a.z,.16,.6); }); }
  function snowmen(){ return [[-4.6,4.7,.5,"snowman_B"],[4.9,-4.9,-.5,"snowman_A"],[-6.0,-1.9,1.3,"snowman_A"],[13.6,-4.2,-.4,"snowman_B"]]; }
  function arches(){ return [{x:0,z:-17.75,w:2.2},{x:0,z:-40.4,w:2.2}]; }

  /* ── 조각 모으기 ── */
  const M4=(x,y,z,o)=>{ o=o||{}; const s=o.s||1; return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,o.ord||"XYZ")), new THREE.Vector3(s*(o.sx||1),s*(o.sy||1),s*(o.sz||1))); };
  function Bag(){ const L=[]; return {L, add(g,col,x,y,z,o){ let m=M4(x,y,z,o); if(o && o.par) m=o.par.clone().multiply(m); L.push({g, col, m}); return this; },
    mesh(){ if(!L.length) return null; const m=C.vcMerge(L); if(!X_M){ X_M=m.material.clone(); X_M.userData={noSnow:1}; } m.material=X_M; m.castShadow=true; m.receiveShadow=true; return m; }}; }
  /* 여러 칸(48m)으로 나눠 담음 → 화면 밖 칸은 안 그림 */
  function cells(L, px, pz, CS){ const M={}; L.forEach(e=>{ const k=Math.floor(px(e)/CS)+"_"+Math.floor(pz(e)/CS); (M[k]=M[k]||[]).push(e); }); return Object.keys(M).map(k=>{ const a=k.split("_"); return {L:M[k], x:(+a[0]+.5)*CS, z:(+a[1]+.5)*CS}; }); }
  function instCells(G, geo, mat, L, set, CS){ const d=new THREE.Object3D(), sph=new THREE.Sphere(new THREE.Vector3(0,.5,0), CS*.78); let first=true; cells(L, e=>e[0], e=>e[1], CS).forEach(c=>{ const g=first?geo:geo.clone(); first=false; g.boundingSphere=sph; const im=new THREE.InstancedMesh(g, mat, c.L.length); im.position.set(c.x+C.OX,0,c.z+C.OZ); c.L.forEach((e,i)=>{ d.position.set(e[0]-c.x,0,e[1]-c.z); d.rotation.set(0,0,0); d.scale.set(1,1,1); set(d,e); d.updateMatrix(); im.setMatrixAt(i,d.matrix); }); im.frustumCulled=true; im.castShadow=false; im.receiveShadow=true; im.userData.noSnow=1; G.add(im); }); }
  const GE={}; const ge=(k,f)=>GE[k]||(GE[k]=f());
  const SPH=(a,b)=>ge("s"+a+"_"+b,()=>new THREE.SphereGeometry(1,a||10,b||8)), CYL=(n)=>ge("c"+n,()=>new THREE.CylinderGeometry(1,1,1,n||10)), CON=(n)=>ge("n"+n,()=>new THREE.ConeGeometry(1,1,n||12)), BOX=()=>ge("b",()=>new THREE.BoxGeometry(1,1,1));
  /* KayKit 조각 여러 개 → 한 덩어리 */
  function kkMerge(list){ const K=KK.R.xmas; if(!K) return null; let nv=0, ni=0; list=list.filter(e=>K.G[e.k]); list.forEach(e=>{ const g=K.G[e.k]; nv+=g.attributes.position.count; ni+=g.index.count; }); if(!nv) return null;
    const P=new Float32Array(nv*3), N=new Float32Array(nv*3), U=new Float32Array(nv*2), I=new Uint32Array(ni), v=new THREE.Vector3(), nm=new THREE.Matrix3(); let o=0, q=0;
    list.forEach(e=>{ const g=K.G[e.k], bb=g.boundingBox, a=g.attributes; const m=e.m.clone().multiply(new THREE.Matrix4().makeTranslation(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2)); nm.getNormalMatrix(m);
      for(let i=0;i<a.position.count;i++){ v.fromBufferAttribute(a.position,i).applyMatrix4(m); P[(o+i)*3]=v.x; P[(o+i)*3+1]=v.y; P[(o+i)*3+2]=v.z; v.set(a.normal.array[i*3],a.normal.array[i*3+1],a.normal.array[i*3+2]).applyMatrix3(nm).normalize(); N[(o+i)*3]=v.x; N[(o+i)*3+1]=v.y; N[(o+i)*3+2]=v.z; U[(o+i)*2]=a.uv.array[i*2]/65535; U[(o+i)*2+1]=a.uv.array[i*2+1]/65535; }
      for(let i=0;i<g.index.count;i++) I[q+i]=g.index.array[i]+o; o+=a.position.count; q+=g.index.count; });
    const G=new THREE.BufferGeometry(); G.setAttribute("position",new THREE.BufferAttribute(P,3)); G.setAttribute("normal",new THREE.BufferAttribute(N,3)); G.setAttribute("uv",new THREE.BufferAttribute(U,2)); G.setIndex(new THREE.BufferAttribute(I,1)); G.computeBoundingSphere();
    const mm=new THREE.Mesh(G,K.mat); mm.castShadow=true; mm.receiveShadow=true; return mm; }

  /* ── 💡 불빛 = 점 한 덩어리 (낮 = 색 구슬 · 밤 = 빛무리) ── */
  let BL=[], WR=[]; const bulb=(x,y,z,c,s)=>BL.push([x,y,z,c==null?Math.floor(R()*5):c,s||.11]);
  function strand(a,b,n,sag,o){ o=o||{}; let p=a; for(let i=0;i<=n;i++){ const t=i/n, x=a[0]+(b[0]-a[0])*t, z=a[2]+(b[2]-a[2])*t, y=a[1]+(b[1]-a[1])*t-Math.sin(t*Math.PI)*sag; if(i){ WR.push(p[0],p[1],p[2],x,y,z); } p=[x,y,z]; if(!o.skipEnds || (i && i<n)) bulb(x,y-.05,z,o.c!=null?o.c:(i%5),o.s); } }
  const US={uT:{value:0}, uN:{value:0}, uPx:{value:900}, uF:{value:new THREE.Vector2(60,110)}, uFl:{value:0}, uH:{value:new THREE.Vector4(0,0,1e3,1)}};
  function bulbMesh(L){ const n=L.length, P=new Float32Array(n*3), K=new Float32Array(n*3), A=new Float32Array(n*2), c=new THREE.Color(); L.forEach((b,i)=>{ P[i*3]=b[0]; P[i*3+1]=b[1]; P[i*3+2]=b[2]; c.set(CV[b[3]]).convertSRGBToLinear(); K[i*3]=c.r; K[i*3+1]=c.g; K[i*3+2]=c.b; A[i*2]=b[4]; A[i*2+1]=b[5]==null?R()*6.283:-b[5]; });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(P,3)); g.setAttribute("kol",new THREE.BufferAttribute(K,3)); g.setAttribute("inf",new THREE.BufferAttribute(A,2));
    const m=new THREE.ShaderMaterial({uniforms:US, transparent:true, depthWrite:false, blending:THREE.CustomBlending, blendSrc:THREE.OneFactor, blendDst:THREE.OneMinusSrcAlphaFactor, blendEquation:THREE.AddEquation,
      vertexShader:"attribute vec3 kol; attribute vec2 inf; uniform float uT,uN,uPx,uFl; uniform vec2 uF; uniform vec4 uH; varying vec3 vK; varying float vB,vG; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vG=1.-step(.17,inf.x); if(vG<.5) p.z+=.22; gl_Position=projectionMatrix*p; float tw=.78+.22*sin(uT*1.7+inf.y)+uFl*.5; vK=kol; vB=tw*(1.-smoothstep(uF.x,uF.y,-p.z)); if(-p.z<uH.z){ vec2 q=(gl_Position.xy/gl_Position.w-uH.xy)*vec2(uH.w,1.); vB*=mix(.1,1.,smoothstep(.09,.24,length(q))); } gl_PointSize=clamp(inf.x*uPx/max(.1,-p.z)*mix(2.,5.2,uN),2.,110.); }",
      fragmentShader:"uniform float uN; varying vec3 vK; varying float vB,vG; void main(){ float d=length(gl_PointCoord-.5)*2.; float core=(1.-smoothstep(mix(.82,.3,uN),mix(1.,.4,uN),d))*vG; float hi=1.-smoothstep(0.,.45,length(gl_PointCoord-vec2(.38,.34))*mix(2.,5.2,uN)); float halo=pow(max(0.,1.-d),2.2)*uN*mix(.34,.62,vG)*vB; vec3 kc=mix(vK, vK*1.15+vec3(.32,.26,.16), uN*.75); vec3 col=(kc+hi*.55)*core*mix(1.,vB,uN*.7)+vK*halo; float a=core*vB; if(a+halo<.01) discard; gl_FragColor=vec4(col*min(1.,vB+.0),a);\n#include <encodings_fragment>\n}"});
    const p=new THREE.Points(g,m); p.frustumCulled=false; p.raycast=()=>{}; p.renderOrder=3; p.userData.noFade=1; return p; }

  /* ── 🎄 큰 트리 ── */
  function tierGeo(r,h,n,wav,droop){ /* 물결 치마 원뿔 — 끝이 살짝 처지고 눈이 얹힘 */ const P=[], I=[], col=[], RR=[0,.42,.78,1,.9], YY=[h,h*.52,h*.17,-droop,-droop-.1], cols=[0x2f9a57,0x27894c,0x1f7a42,0xf4f9ff,0x17603a], c=new THREE.Color();
    for(let j=0;j<5;j++) for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2, w=j<2?1:(1+(i%2?-wav:wav*.6)*(j===2?.6:1)), q=RR[j]*r*w; P.push(Math.cos(a)*q, YY[j]+(j>=3 && i%2?.09*r:0), Math.sin(a)*q); c.set(cols[j]).convertSRGBToLinear(); col.push(c.r,c.g,c.b); }
    for(let j=0;j<4;j++) for(let i=0;i<n;i++){ const a=j*(n+1)+i, b=a+n+1; I.push(a,a+1,b, a+1,b+1,b); }
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(col,3)); g.setIndex(I); const f=g.toNonIndexed(); f.computeVertexNormals(); return f; }
  function starGeo(r,d){ const s=new THREE.Shape(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2+Math.PI/2, q=i%2?r*.45:r; i?s.lineTo(Math.cos(a)*q,Math.sin(a)*q):s.moveTo(Math.cos(a)*q,Math.sin(a)*q); } s.closePath(); const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:d*.7,bevelSize:r*.1,bevelSegments:1}); g.translate(0,0,-d/2); return g; }
  const TI=[[2.75,2.3,1.0],[2.4,2.1,2.25],[2.02,1.9,3.45],[1.62,1.7,4.6],[1.2,1.5,5.7],[.78,1.35,6.75]];   /* 반지름 · 높이 · 바닥 y */
  const surf=y=>{ for(let k=TI.length-1;k>=0;k--){ const [r,h,b]=TI[k]; if(y>=b-.15) return r*Math.max(.08,1-(y-b)/h*.95); } return TI[0][0]; };
  function bigTree(G){ const W=new THREE.Group(); W.position.set(TREE[0]+C.OX,0,TREE[1]+C.OZ); W.userData.solo=1; W.userData.noSnow=1; W.name="xTree"; G.add(W);
    const gs=TI.map(([r,h,y],k)=>{ const g=tierGeo(r,h,26-k*2,.09,.2); g.rotateY(k*.5); g.translate(0,y,0); return g; }); let n=0; gs.forEach(g=>n+=g.attributes.position.count); const P=new Float32Array(n*3), N=new Float32Array(n*3), K=new Float32Array(n*3); let o=0; gs.forEach(g=>{ P.set(g.attributes.position.array,o); N.set(g.attributes.normal.array,o); K.set(g.attributes.color.array,o); o+=g.attributes.position.count*3; g.dispose(); });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(P,3)); g.setAttribute("normal",new THREE.BufferAttribute(N,3)); g.setAttribute("color",new THREE.BufferAttribute(K,3)); const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}); mt.userData.noSnow=1; const tm=new THREE.Mesh(g,mt); tm.castShadow=true; tm.receiveShadow=true; W.add(tm);
    /* 줄기 · 구슬 · 빨간 리본 · 눈 언덕 */
    const B=Bag(); B.add(CYL(12),0x7a4f2c,0,.55,0,{sx:.42,sy:1.1,sz:.42}); B.add(SPH(20,8),0xeaf3fc,0,-.02,0,{sx:2.5,sy:.34,sz:2.5});
    const OC=[0xff3b4e,0xffc93d,0x3ea2ff,0xffffff,0xff7ac0,0xb26bff]; let k=0; TI.forEach(([r,h,y],t)=>{ const m=Math.max(5,11-t); for(let i=0;i<m;i++){ const a=(i+(t%2)*.5)/m*Math.PI*2+t*.3, yy=y+.02+(i%2)*.42, q=surf(yy)*.98, s=.2-t*.012; B.add(SPH(10,8),OC[k++%6],Math.cos(a)*q,yy-.08,Math.sin(a)*q,{s}); if(!LOWD()) B.add(CYL(6),0xe8b93a,Math.cos(a)*q,yy+s*.9-.06,Math.sin(a)*q,{sx:.05,sy:.09,sz:.05}); } });
    [[0,2.1],[2.1,3.3],[4.2,2.6],[1.0,4.6],[3.4,5.2]].forEach(([a,y])=>{ const q=surf(y)*1.0, x=Math.cos(a)*q, z=Math.sin(a)*q, ry=-a+Math.PI/2; [-1,1].forEach(s=>B.add(SPH(8,6),0xe02f45,x-Math.sin(a)*s*.2,y,z+Math.cos(a)*s*.2,{ry,sx:.2,sy:.14,sz:.08})); B.add(SPH(8,6),0xffc93d,x,y,z,{s:.09}); });
    const bm=B.mesh(); bm.material=mt; W.add(bm);
    /* 금빛 구슬 줄 + 불빛 */
    const ox=TREE[0], oz=TREE[1]; const n2=LOWD()?90:170; for(let i=0;i<n2;i++){ const t=i/n2, y=1.05+t*6.7, a=t*Math.PI*2*7.5, q=surf(y)*1.04+.04; BL.push([ox+Math.cos(a)*q,y,oz+Math.sin(a)*q,i%3===0?5:(i%5),.12]); }
    /* 별 */
    const st=new THREE.Mesh(starGeo(.62,.16), new THREE.MeshBasicMaterial({color:C.LIN(0xffd84a)})); st.position.y=8.55; W.add(st); W.userData.star=st;
    const cv=document.createElement("canvas"); cv.width=cv.height=128; const c2=cv.getContext("2d"), gr=c2.createRadialGradient(64,64,4,64,64,62); gr.addColorStop(0,"rgba(255,236,160,.95)"); gr.addColorStop(.3,"rgba(255,214,110,.42)"); gr.addColorStop(1,"rgba(255,190,80,0)"); c2.fillStyle=gr; c2.fillRect(0,0,128,128);
    const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true})); hl.position.y=8.55; hl.scale.set(3.4,3.4,1); hl.raycast=()=>{}; W.add(hl); W.userData.halo=hl; return W; }

  /* ── 짓기 (섬이 다 지어진 뒤) ── */
  function build(){ X=null; if(!on() || !C || !ISLE.G) return; const G=ISLE.G, n0=G.children.length, OX=C.OX, OZ=C.OZ, low=LOWD(); seed=5; BL=[]; WR=[]; X={G, spin:[], nx:20};
    const B=Bag(), kL=[], K=(k,x,z,s,ry,y)=>kL.push({k, m:M4(x+OX,y||0,z+OZ,{s,ry:ry||0})}), A=(g,col,x,y,z,o)=>B.add(g,col,x+OX,y,z+OZ,o);
    X.tree=bigTree(G);
    /* 🚂 트리 둘레 기차 */
    { const r=3.15, S=2.3, kt=[]; const TR=Bag(); [-.17,.17].forEach(d=>TR.add(ge("rail"+d,()=>new THREE.TorusGeometry(r+d*1.4,.035,5,56)),0x9aa3b4,0,.1,0,{rx:Math.PI/2})); for(let i=0;i<34;i++){ const a=i/34*Math.PI*2; TR.add(BOX(),0x8a5a34,Math.cos(a)*r,.05,Math.sin(a)*r,{ry:-a,sx:.78,sy:.06,sz:.16}); }
      const rm=TR.mesh(); rm.position.set(TREE[0]+OX,0,TREE[1]+OZ); rm.userData.solo=rm.userData.deco=1; G.add(rm);
      const car=(k,a)=>kt.push({k, m:M4(Math.cos(a)*r,.12,Math.sin(a)*r,{s:S*.82,ry:-a+Math.PI})}); car("train_locomotive",0); car("train_tender_presents_A",-.62); car("train_wagon",-1.24); car("train_wagon",-1.92);
      const tm=kkMerge(kt); if(tm){ const W=new THREE.Group(); W.position.set(TREE[0]+OX,0,TREE[1]+OZ); W.add(tm); W.userData.solo=1; W.userData.noSnow=1; G.add(W); X.train=W; } }
    /* 🎁 트리 밑 선물 */
    [["present_D_yellow",1.45,.3,1.0,.2],["present_A_red",.95,1.05,1.15,.5],["present_C_blue",1.75,1.2,1.0,-.4],["present_B_green",.2,1.75,.95,.1],["present_A_green",-.65,1.65,1.05,.8],["present_F_red",-1.55,1.05,.7,-.6],["present_E_white",-1.5,.1,.9,1.4],["present_B_green",1.3,-1.1,.95,.3],["present_D_yellow",-1.0,-1.35,.9,.7],["present_A_red",.2,-1.75,1.0,.2]].forEach(p=>K(p[0],TREE[0]+p[1]*1.12,TREE[1]+p[2]*1.12,p[3]*.82,p[4],.12));
    /* 🍪 과자 집 */
    K("gingerbread_house_decorated",GB[0],GB[1],2.35,Math.atan2(-GB[0],-GB[1])); [[-2.0,1.9,.4],[1.9,2.1,-.3]].forEach(([dx,dz,ry])=>K("candycane_large",GB[0]+dx,GB[1]+dz,.5,ry)); K("present_A_red",GB[0]+1.9,GB[1]+1.0,.8,.4);
    snowmen().forEach(p=>K(p[3],p[0],p[1],.62,p[2])); K("snowball_pile",6.0,5.9,.5,.4); K("snowball_pile",-2.4,6.5,.45,1.2);
    /* 🍭 가게 거리 아치 — 지팡이 사탕 둘이 마주 봄 + 불빛 줄 + 종 */
    arches().forEach((a,i)=>{ [-1,1].forEach(s=>K("candycane_large",a.x+s*(a.w-.35),a.z,1.0,s>0?0:Math.PI)); const y=3.05; strand([a.x-a.w+.2,y,a.z],[a.x+a.w-.2,y,a.z],10,.35,{s:.12}); K("bell_decorated",a.x,a.z,.62,0,2.35); });
    /* ✨ 가게 거리 — 가로지르는 불빛 줄 (아치 사이) */
    [-13.6,-22.4,-29.8,-35.4].forEach((z,i)=>{ strand([-3.6,4.0,z-.6],[3.6,4.0,z+.6],16,.7,{s:.11}); [[-3.6,z-.6],[3.6,z+.6]].forEach(([x,zz])=>{ A(CYL(8),0xfffdf7,x,2.0,zz,{sx:.055,sy:4.0,sz:.055}); A(SPH(8,6),0xffc93d,x,4.05,zz,{s:.12}); }); });
    /* 🎏 광장 깃발 줄에 불빛 (town-fac 과 같은 줄) */
    { const PR=C.MAP.plaza.r; for(let k=0;k<4;k++){ const a=k/4*6.283+.6, ex=Math.cos(a)*PR*.86, ez=Math.sin(a)*PR*.86; for(let i=1;i<16;i++){ const t=i/16; bulb(ex*t,3.8-.5*t-Math.sin(t*Math.PI)*.35+.02,ez*t,i%5,.1); } } }
    /* 🏪 가게마다: 차양 끝 불빛 + 고드름 · 상징물에 산타 모자 */
    let HT=B.L; const XH=[];   /* (v767) 모자는 가게마다 따로 만들어 그 가게에 붙임 — 가게가 흐려질 때 모자만 둥둥 떠 보이던 것 */
    const hat=(par,x,y,z,s,rz)=>{ const o=(q)=>Object.assign({par},q); const H=par.clone().multiply(M4(x,y,z,{s,rz:rz||0})); const h=(g,c,px,py,pz,q)=>HT.push({g,col:c,m:H.clone().multiply(M4(px,py,pz,q))}); h(CYL(16),0xffffff,0,.1,0,{sx:.56,sy:.2,sz:.56}); h(CON(16),0xe02f45,0,.62,0,{sx:.5,sy:.95,sz:.5}); h(CON(12),0xe02f45,.2,1.05,0,{sx:.2,sy:.5,sz:.2,rz:-.9}); h(SPH(10,8),0xffffff,.42,1.16,0,{s:.17}); };
    const HAT={mart:[.0,2.86,0,1.0,-.12], fish:[.35,3.5,0,.85,-.15], hair:[0,2.95,0,.95,0], photo:[-.7,2.36,0,.8,.1], pet:[0,2.72,.2,.85,0], furn:[0,3.7,-.3,.8,0], clothes:[0,3.4,0,.8,0]};
    C.MAP.shopLots().forEach(L=>{ const k=L.sh[0], par=M4(L.x+OX,0,L.z+OZ,{ry:Math.atan2(-L.nx,-L.nz)}), at=(x,y,z)=>{ const v=new THREE.Vector3(x,y,z).applyMatrix4(par); return [v.x-OX,v.y,v.z-OZ]; };
      const h=HAT[k]; if(h){ const HL=[]; HT=HL; hat(par,h[0],h[1],h[2],h[3],h[4]); HT=B.L; try{ const b=Bag(); HL.forEach(e=>b.L.push(e)); const hm=b.mesh(); hm.userData.noSnow=1; hm.userData.xhat=[L.x+OX, L.z+OZ]; XH.push(hm); }catch(e){ HL.forEach(e=>B.L.push(e)); } }
      for(let i=0;i<=9;i++){ const p=at(-1.26+i*.28,1.56,2.06); bulb(p[0],p[1],p[2],i%5,.1); }
      for(let i=0;i<8;i++){ const p=[-1.15+i*.33+(i%3)*.05,1.5,1.98], l=.16+((i*7)%5)*.05; B.L.push({g:CON(5),col:0xdff2ff,m:par.clone().multiply(M4(p[0],p[1]-l/2,p[2],{rx:Math.PI,sx:.045,sy:l,sz:.045}))}); } });
    /* 🏮 크리스마스 가로등 — 아이 키만 한 옛 가로등 자리에 등불 + 리본 (같은 모양 여러 개 · 그리기 1번) */
    const lamps=(X.lamps=lampSpots()); { const q=Bag(), a=(g,c,x,y,z,o)=>q.add(g,c,x,y,z,o), DK=0x3a4152; a(CYL(8),DK,0,.06,0,{sx:.13,sy:.12,sz:.13}); a(CYL(6),DK,0,.8,0,{sx:.045,sy:1.5,sz:.045}); for(let i=0;i<3;i++) a(CYL(5),0xe02f45,0,.36+i*.32,0,{sx:.056,sy:.13,sz:.056}); a(CYL(6),DK,0,1.55,0,{sx:.13,sy:.05,sz:.13}); a(CYL(6),0xffe7a6,0,1.73,0,{sx:.1,sy:.3,sz:.1}); [0,1,2].forEach(i=>{ const t=i/3*6.283; a(CYL(4),DK,Math.cos(t)*.115,1.73,Math.sin(t)*.115,{sx:.014,sy:.32,sz:.014}); }); a(CON(6),DK,0,1.98,0,{sx:.19,sy:.2,sz:.19}); a(CON(6),0xf4f9ff,0,2.02,0,{sx:.15,sy:.15,sz:.15});
      a(ge("wr",()=>new THREE.TorusGeometry(.13,.045,4,8)),0x2f9a57,0,1.36,.08,{}); [-1,1].forEach(s=>{ a(SPH(5,4),0xe02f45,s*.075,1.28,.13,{sx:.08,sy:.055,sz:.035,rz:s*.35}); a(BOX(),0xc9263b,s*.035,1.18,.13,{sx:.036,sy:.15,sz:.015,rz:s*.28}); }); a(SPH(5,4),0xffc93d,0,1.28,.15,{s:.032});
      const m0=q.mesh(); instCells(G, m0.geometry, m0.material, lamps, (d,L)=>{ d.rotation.y=L[3]; }, 48); lamps.forEach(L=>BL.push([L[0],1.73,L[1],6,.13]));
      try{ const gg=ISLE.glowG(); if(gg) gg.children.forEach(sp=>{ sp.position.y=1.73; sp.scale.set(2.6,2.6,1); sp.material.opacity=.34; sp.material.color.setHex(0xffc77a); }); }catch(e){} }
    /* 🌉 다리 난간 불빛 */
    (C.MAP.links||[]).forEach(L=>{ const dx=L[2]-L[0], dz=L[3]-L[1], len=Math.hypot(dx,dz), w=(L[4]||2)/2+.01, nx=-dz/len*w, nz=dx/len*w, st=low?1.5:.95; for(let s=1.2,i=0;s<len-1;s+=st,i++){ const x=L[0]+dx*s/len, z=L[1]+dz*s/len; bulb(x+nx,.52,z+nz,i%5,.1); bulb(x-nx,.52,z-nz,(i+2)%5,.1); } });
    /* 🏡 아이들 집 앞 — 작은 트리 · 눈사람은 광장에만 · 울타리 불빛 줄 */
    (ISLE.lots||[]).forEach((L,i)=>{ if(!L.owner) return; const fx=Math.sin(L.face), fz=Math.cos(L.face), sx=fz, sz=-fx, at=(u,v)=>[L.x+fx*v+sx*u, L.z+fz*v+sz*u];
      const sd=L.n%2?1:-1, p=at(sd*.86,.62); miniTree(B,p[0]+OX,p[1]+OZ,.62,i); for(let j=0;j<9;j++){ const a=j*2.4, y=.3+j*.085, q=.3*(1-j/10); bulb(p[0]+Math.cos(a)*q,y,p[1]+Math.sin(a)*q,j%5,.07); }
      { const q=at(0,.95); BL.push([q[0],.95,q[1],6,.1]); }   /* 문 등 */
      const c0=at(-1.02,1.04), c1=at(1.02,1.04), h=.95; [c0,c1].forEach(c=>{ A(CYL(8),0xffffff,c[0],h/2,c[1],{sx:.045,sy:h,sz:.045}); for(let q=0;q<3;q++) A(CYL(8),0xe02f45,c[0],.2+q*.3,c[1],{sx:.049,sy:.12,sz:.049}); A(SPH(8,6),0xe02f45,c[0],h+.05,c[1],{s:.08}); }); const g0=at(-1.02,1.04), g1=at(1.02,1.04);
      strand([g0[0],h,g0[1]],[g0[0]+(L.x+fx*-.9+sx*-1.02-g0[0]),h+.1,g0[1]+(L.z+fz*-.9+sz*-1.02-g0[1])],7,.22,{s:.07}); strand([g1[0],h,g1[1]],[L.x+fx*-.9+sx*1.02,h+.1,L.z+fz*-.9+sz*1.02],7,.22,{s:.07}); });
    /* 🎡 놀이 섬 — 둥근 마당 둘레 기둥 + 불빛 · 가운데 쪽 지팡이 사탕 */
    { const P=C.MAP.spots.park, n=14, r=P.r-.4; const pt=[]; for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+.22, x=P.x+Math.cos(a)*r, z=P.z+Math.sin(a)*r; pt.push([x,z]); A(CYL(8),0xffffff,x,1.35,z,{sx:.06,sy:2.7,sz:.06}); for(let q=0;q<4;q++) A(CYL(8),0xe02f45,x,.35+q*.62,z,{sx:.066,sy:.26,sz:.066}); A(SPH(8,6),0xffc93d,x,2.78,z,{s:.13}); }
      for(let i=0;i<n;i++){ const a=pt[i], b=pt[(i+1)%n]; const m=Math.atan2((a[1]+b[1])/2-P.z,(a[0]+b[0])/2-P.x); if(Math.abs(m)>Math.PI-.3) continue; strand([a[0],2.65,a[1]],[b[0],2.65,b[1]],10,.55,{s:.12}); } }
    /* 🚪 시설 · 오락실 문 양옆 작은 트리 */
    { const D=doorList();
      D.forEach((d,i)=>[-1,1].forEach(s=>{ const x=d[0]-d[2]*d[5]+d[3]*s*d[4], z=d[1]-d[3]*d[5]-d[2]*s*d[4]; miniTree(B,x+OX,z+OZ,.62,i); for(let j=0;j<9;j++){ const a=j*2.4, y=.3+j*.085, q=.3*(1-j/10); bulb(x+Math.cos(a)*q,y,z+Math.sin(a)*q,(i+j)%5,.08); } })); X.doors=D.length; }
    /* 🎪 오락실 지붕 둘레 전구 — 차례로 반짝 (건물 모양은 그대로) */
    { const D={card:[2.42,3.16,2.12],draw:[2.32,3.12,2.02],c4:[2.16,2.4,1.76],bowl:[2.22,2.72,1.86],fruit:[2.4,2.74,0],arena:[2.24,2.72,0]}, SPm=C.MAP.spots; Object.keys(D).forEach(k=>{ const q=D[k], c0=SPm["mg"+k.charAt(0).toUpperCase()+k.slice(1)], m=window.MG && MG.DG && MG.DG[k] && MG.DG[k].m; if(!c0 || !m) return; const f=m.rotation.y, c=Math.cos(f), s=Math.sin(f), put=(u,v,i)=>BL.push([c0[0]+u*c+v*s, q[1], c0[1]-u*s+v*c, i%2?5:1, .13, i*.9]);
      if(q[2]){ const per=[[-q[0],q[2],q[0],q[2]],[q[0],q[2],q[0],-q[2]],[q[0],-q[2],-q[0],-q[2]],[-q[0],-q[2],-q[0],q[2]]]; let i=0; per.forEach(p=>{ const l=Math.hypot(p[2]-p[0],p[3]-p[1]), n=Math.round(l/.42); for(let j=0;j<n;j++) put(p[0]+(p[2]-p[0])*j/n, p[1]+(p[3]-p[1])*j/n, i++); }); } else { const n=Math.round(q[0]*6.283/.42/2)*2; for(let i=0;i<n;i++) put(Math.cos(i/n*6.283)*q[0], Math.sin(i/n*6.283)*q[0], i); } }); }
    ice2(G,A,(rx,rz)=>{ K("snowman_B",rx+2.6,rz+1.9,.6,-2.2+Math.PI); [[-2.9,-.9],[-2.4,1.8]].forEach(([u,v],i)=>{ miniTree(B,rx+u+OX,rz+v+OZ,.62,i); for(let j=0;j<9;j++){ const a=j*2.4, y=.3+j*.085, q=.3*(1-j/10); bulb(rx+u+Math.cos(a)*q,y,rz+v+Math.sin(a)*q,j%5,.08); } }); });
    /* 🌲 길가 나무 반짝이 */
    { const near=(ISLE.trees?ISLE.trees():[]).filter(([x,z])=>{ try{ return ISLE.onPave(x+OX+2.2,z+OZ)||ISLE.onPave(x+OX-2.2,z+OZ)||ISLE.onPave(x+OX,z+OZ+2.2)||ISLE.onPave(x+OX,z+OZ-2.2); }catch(e){ return false; } }).filter((t,i)=>i%(low?4:2)===0).slice(0,low?24:60); X.litTrees=near.length;
      near.forEach(([x,z],i)=>{ for(let j=0;j<10;j++){ const a=j*2.4+i, t=j/10, y=.32+t*1.05, q=.46*(1-t*.86); bulb(x+Math.cos(a)*q,y,z+Math.sin(a)*q,(i+j)%5,.075); } }); }
    /* 🧊 바다 얼음 조각 (길가 눈 둑은 town-gfx) */
    floes(G,low);
    const k1=kkMerge(kL); if(k1){ k1.userData.solo=1; k1.userData.noSnow=1; G.add(k1); }
    hookHats(G,XH);
    { const e4=e=>e.m.elements; cells(B.L, e=>e4(e)[12]-OX, e=>e4(e)[14]-OZ, 40).forEach(c=>{ const b=Bag(); c.L.forEach(e=>b.L.push(e)); const b1=b.mesh(); b1.userData.solo=1; b1.userData.noSnow=1; G.add(b1); }); }
    X.bulbs=bulbMesh(BL); X.bulbs.position.set(OX,0,OZ); G.add(X.bulbs);
    if(WR.length){ const lg=new THREE.BufferGeometry(); lg.setAttribute("position",new THREE.Float32BufferAttribute(WR,3)); const ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0x4a3a44})); ln.position.set(OX,0,OZ); ln.raycast=()=>{}; ln.userData.noFade=1; G.add(ln); }
    X.flakes=flakes(low); G.add(X.flakes); X.sl=sleigh(); G.add(X.sl); for(let i=n0;i<G.children.length;i++) G.children[i].userData.part=G.children[i].userData.part||"xmas";
    X.n={bulbs:BL.length, lamps:lamps.length}; BL=[]; WR=[]; paint(true); }
  /* 🛖 놀이 섬 이글루 · ⛸ 얼음판 (새해 마을도 같이 씀 — side = 얼음판 둘레에 세울 것) */
  function ice2(G,A,side){ const OX=C.OX, OZ=C.OZ, [ix,iz]=IGL, sh=[0xf6fbff,0xe3eefa,0xd6e5f6], rows=5; for(let j=0;j<rows;j++){ const t0=j/rows*Math.PI/2*.94, rr=1.28*Math.cos(t0), y=1.28*Math.sin(t0)+.13, n=Math.max(4,Math.round(rr*6.283/.44)); for(let i=0;i<n;i++){ const a=(i+(j%2)*.5)/n*Math.PI*2, dz=Math.atan2(Math.sin(a),Math.cos(a))-(-Math.PI/2); if(j<2 && Math.abs(dz)<.36) continue; A(BOX(),sh[(i*3+j)%3],ix+Math.cos(a)*rr,y,iz+Math.sin(a)*rr,{ord:"YXZ",ry:-a,rz:t0*.0,sx:.24,sy:.3,sz:rr*6.283/n*.94}); } } A(SPH(12,6),0xf6fbff,ix,1.2,iz,{sx:.5,sy:.22,sz:.5}); A(SPH(14,8),0x9fc0e6,ix,.1,iz,{sx:1.1,sy:1.15,sz:1.1});
      for(let i=0;i<7;i++){ const a=i/6*Math.PI; [0,1].forEach(q=>A(BOX(),sh[(i+q)%3],ix+Math.cos(a)*.52,.02+Math.sin(a)*.72,iz-1.42-q*.26,{rz:a,sx:.2,sy:.32,sz:.24})); } if(on()) bulb(ix,1.62,iz-1.55,1,.14); if(on()) A(ge("ms2",()=>starGeo(.2,.05)),0xffc93d,ix,1.0,iz-1.72,{});
      if(on()) strand([ix-1.15,.72,iz-.95],[ix+1.15,.72,iz-.95],7,-.55,{s:.09});
      const [rx,rz]=RINK, cv=document.createElement("canvas"); cv.width=cv.height=512; const g=cv.getContext("2d"); const gr=g.createRadialGradient(256,256,20,256,256,256); gr.addColorStop(0,"#9fc6dc"); gr.addColorStop(.8,"#8db9d3"); gr.addColorStop(1,"#b4cfdd"); g.fillStyle=gr; g.fillRect(0,0,512,512); g.lineCap="round"; for(let i=0;i<46;i++){ g.strokeStyle="rgba(255,255,255,"+(.14+R()*.3)+")"; g.lineWidth=1.5+R()*2.5; g.beginPath(); const x=60+R()*390, y=60+R()*390, q=40+R()*120, a=R()*6.28; g.arc(x,y,q,a,a+.6+R()*1.6); g.stroke(); } g.strokeStyle="rgba(255,255,255,.5)"; g.lineWidth=5; g.beginPath(); for(let i=0;i<=60;i++){ const t=i/60*6.283; g.lineTo(256+Math.sin(t)*120,256+Math.sin(t*2)*62); } g.stroke();
      const tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; const im=new THREE.MeshStandardMaterial({map:tx,roughness:.2,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-12}); im.userData.noSnow=1; const ice=new THREE.Mesh(new THREE.CircleGeometry(1,40),im); ice.rotation.x=-Math.PI/2; ice.scale.set(2.7,2.15,1); ice.position.set(rx+OX,.022,rz+OZ); ice.receiveShadow=true; ice.raycast=()=>{}; ice.userData.noSnow=1; ice.userData.noFade=1; G.add(ice);
      for(let i=0;i<34;i++){ const a=i/34*Math.PI*2; A(SPH(9,5),i%3?0xeef5fd:0xdde9f6,rx+Math.cos(a)*2.74,.02,rz+Math.sin(a)*2.2,{sx:.3+R()*.1,sy:.12+R()*.07,sz:.24+R()*.08,ry:-a}); } side(rx,rz); }
  function hookHats(G,XH){
    try{ G.updateMatrixWorld(true); const cv=new THREE.Vector3();   /* 가게 찾기 = 건물마다 둥근 범위 한 번만 (그릴 때도 쓰는 값이라 덤으로 드는 일이 없음 · 전: 모자마다 건물 57채의 상자를 다시 재서 마을이 늦게 열림) */
      const cand=[]; G.children.forEach(o=>{ if(!o.userData.solo || o.userData.noSnow || o.userData.npc) return; let m=null; o.traverse(q=>{ if(!m && q.isMesh && q.geometry) m=q; }); if(!m) return; if(!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const bs=m.geometry.boundingSphere; cv.copy(bs.center).applyMatrix4(m.matrixWorld); cand.push([o, cv.x, cv.z, bs.radius*Math.max(m.matrixWorld.getMaxScaleOnAxis(),1e-6)]); });
      XH.forEach(hm=>{ const p=hm.userData.xhat; let best=null, bd=1e9; cand.forEach(([o,x,z,r])=>{ const d=Math.hypot(x-p[0], z-p[1]); if(d<=Math.min(r,6) && d<bd){ bd=d; best=o; } });
        G.add(hm); if(best){ hm.updateMatrixWorld(true); best.attach(hm); hm.userData.xhatOn=1; } else hm.userData.solo=1; }); }catch(e){ console.warn("xhat", e); } }
  function doorList(){ const OX=C.OX, OZ=C.OZ, D=[]; try{ Object.keys(TFAC.SP).forEach(k=>{ const S=TFAC.SP[k]; if(!S.door || !S.at) return; const dx=S.door[0]-S.at[0], dz=S.door[1]-S.at[1], l=Math.hypot(dx,dz)||1; D.push([S.door[0]-OX,S.door[1]-OZ,dx/l,dz/l,1.0,.25]); }); }catch(e){} try{ Object.keys(MG.DOOR).forEach(k=>{ const d=MG.DOOR[k], m=MG.DG[k] && MG.DG[k].m; if(!m) return; D.push([d[0]-OX,d[1]-OZ,Math.sin(m.rotation.y),Math.cos(m.rotation.y),1.05,.3]); }); }catch(e){} return D; }
  function miniTree(B,x,z,s,i){ B.add(CYL(8),0x7a4f2c,x,.1*s/.62,z,{sx:.07,sy:.2,sz:.07}); [[.36,.5,.36],[.28,.44,.62],[.18,.38,.86]].forEach(([r,h,y])=>B.add(CON(9),0x23824a,x,y,z,{sx:r,sy:h,sz:r,ry:i})); [[.37,.36],[.29,.62],[.19,.86]].forEach(([r,y])=>B.add(CON(9),0xf1f8ff,x,y-.17,z,{sx:r*.96,sy:.12,sz:r*.96,ry:i})); B.add(ge("ms",()=>starGeo(.11,.03)),0xffc93d,x,1.14,z,{}); }
  function lampSpots(){ const L=[], rn=(ISLE.lamps?ISLE.lamps():[]); rn.forEach(([x,z,h],i)=>L.push([x,z,h,Math.atan2(-x,-z)])); return L; }
  function floes(G,low){ const L=[], OX=C.OX, OZ=C.OZ, N=low?90:240; let t=0; while(L.length<N && t++<N*30){ const a=R()*Math.PI*2, r=14+R()*78, x=Math.cos(a)*r, z=Math.sin(a)*r; let ok=true; try{ if(ISLE.inIsle(x+OX,z+OZ)) ok=false; for(let j=0;j<6 && ok;j++){ const b=j/6*6.283; if(ISLE.inIsle(x+OX+Math.cos(b)*1.6,z+OZ+Math.sin(b)*1.6)) ok=false; } if(ok){ let near=false; for(let j=0;j<8 && !near;j++){ const b=j/8*6.283; if(ISLE.inIsle(x+OX+Math.cos(b)*6.5,z+OZ+Math.sin(b)*6.5)) near=true; } if(!near) ok=false; } }catch(e){} if(!ok) continue; if((C.MAP.links||[]).some(k=>{ const dx=k[2]-k[0], dz=k[3]-k[1], q=Math.max(0,Math.min(1,((x-k[0])*dx+(z-k[1])*dz)/(dx*dx+dz*dz))); return Math.hypot(x-k[0]-dx*q,z-k[1]-dz*q)<k[4]/2+1.3; })) continue; const sz=.22+R()*R()*.75; if(L.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+sz+.12)) continue; L.push([x,z,sz,R()*6]); }
    const g=new THREE.CylinderGeometry(1,1.04,.13,6), m=new THREE.MeshStandardMaterial({color:C.LIN(0xcfe6f5),roughness:.7}); m.userData.noSnow=1; const im=new THREE.InstancedMesh(g,m,Math.max(1,L.length)), d=new THREE.Object3D(); im.count=L.length; L.forEach((p,i)=>{ d.position.set(p[0]+OX,-.73,p[1]+OZ); d.rotation.set(0,p[3],0); d.scale.set(p[2],1,p[2]*(.6+((i*7)%5)*.1)); d.updateMatrix(); im.setMatrixAt(i,d.matrix); }); im.frustumCulled=false; im.userData.noSnow=1; G.add(im); }
  /* ❄️ 눈송이 — 위치 계산은 셰이더가 함 (내 둘레 상자 안을 계속 돎) */
  function flakes(low){ const n=low?160:420, a=new Float32Array(n*4); for(let i=0;i<n*4;i++) a[i]=Math.random(); const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3)); g.setAttribute("rnd",new THREE.BufferAttribute(a,4));
    const m=new THREE.ShaderMaterial({uniforms:{uT:US.uT,uPx:US.uPx,uC:{value:new THREE.Vector3()}}, transparent:true, depthWrite:false, vertexShader:"attribute vec4 rnd; uniform float uT,uPx; uniform vec3 uC; varying float vA; void main(){ vec3 S=vec3(34.,13.,34.); vec3 p=rnd.xyz*S; p.y-=uT*(.55+rnd.w*.55); p.x+=sin(uT*.6+rnd.w*40.)*.7+uT*.22; p=mod(p-uC,S)-S*.5+uC; p.y+=S.y*.5-uC.y; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; vA=smoothstep(2.2,5.,-q.z)*smoothstep(-.1,.7,p.y); gl_PointSize=clamp((.05+rnd.w*.07)*uPx/max(.1,-q.z),1.5,16.); }", fragmentShader:"varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(.5,1.,d))*vA*.92; if(a<.02) discard; gl_FragColor=vec4(1.,1.,1.,a); }"});
    const p=new THREE.Points(g,m); p.frustumCulled=false; p.raycast=()=>{}; p.renderOrder=4; p.userData.noFade=1; return p; }
  /* 🛷 썰매 탄 산타 */
  function sleigh(){ const W=new THREE.Group(), B=Bag(), a=(g,c,x,y,z,o)=>B.add(g,c,x,y,z,o); W.visible=false; W.userData.solo=1; W.userData.noSnow=1; W.name="xSanta";
    /* 앞 = -z */
    a(BOX(),0xc9263b,0,.42,.2,{sx:.9,sy:.42,sz:1.5}); a(BOX(),0xc9263b,0,.8,.88,{sx:.9,sy:.62,sz:.16,rx:-.2}); a(BOX(),0xffc93d,0,.64,.2,{sx:.96,sy:.07,sz:1.52}); a(SPH(12,8),0xc9263b,0,.5,-.62,{sx:.45,sy:.34,sz:.36}); [-1,1].forEach(s=>{ a(BOX(),0xffc93d,s*.42,.08,.1,{sx:.07,sy:.07,sz:1.9}); a(ge("run",()=>new THREE.TorusGeometry(.2,.035,6,10,Math.PI)),0xffc93d,s*.42,.27,-.85,{ry:Math.PI/2,rx:0}); [-.4,.6].forEach(z=>a(CYL(6),0xffc93d,s*.42,.2,z,{sx:.03,sy:.24,sz:.03})); });
    a(SPH(12,9),0x8a5a34,0,1.05,.55,{sx:.44,sy:.5,sz:.4}); a(SPH(8,6),0xffc93d,0,1.5,.55,{sx:.14,sy:.1,sz:.14}); [["0",0x3ea2ff,-.22,.95,.1],["1",0x35c46a,.24,.95,.16]].forEach(([k,c,x,y,z])=>a(BOX(),c,x,y,z,{s:.26,ry:.4}));
    a(SPH(14,10),0xe02f45,0,.98,-.2,{sx:.38,sy:.42,sz:.34}); a(CYL(16),0xffffff,0,.76,-.2,{sx:.385,sy:.08,sz:.35}); a(SPH(14,10),0xf6cfb2,0,1.5,-.2,{s:.27}); a(SPH(12,9),0xffffff,0,1.4,-.32,{sx:.25,sy:.24,sz:.2}); a(SPH(8,6),0xff8f7a,0,1.53,-.47,{s:.05}); [-1,1].forEach(s=>{ a(SPH(6,5),0x3b2433,s*.1,1.58,-.43,{s:.032}); a(SPH(8,6),0xe02f45,s*.36,1.0,-.42,{sx:.12,sy:.12,sz:.26}); a(SPH(8,6),0x3b2433,s*.34,.98,-.66,{s:.1}); });
    a(CYL(16),0xffffff,0,1.68,-.2,{sx:.27,sy:.1,sz:.27}); a(CON(14),0xe02f45,0,1.92,-.17,{sx:.24,sy:.44,sz:.24,rx:.25}); a(SPH(8,6),0xffffff,0,2.12,-.06,{s:.09});
    [[-.42,-2.1],[.42,-2.1],[0,-3.5]].forEach(([x,z],i)=>{ const br=0xa8703f; a(SPH(12,9),br,x,.85,z,{sx:.26,sy:.28,sz:.5}); a(SPH(8,6),0xf4e3cf,x,.86,z+.46,{sx:.1,sy:.12,sz:.08}); a(CYL(8),br,x,1.1,z-.42,{sx:.12,sy:.45,sz:.12,rx:-.5}); a(SPH(10,8),br,x,1.36,z-.62,{sx:.17,sy:.17,sz:.25}); a(SPH(8,6),i===2?0xff3b4e:0x3b2433,x,1.35,z-.86,{s:i===2?.085:.05}); [-1,1].forEach(s=>{ a(SPH(6,5),0x3b2433,x+s*.13,1.42,z-.72,{s:.03}); a(CYL(5),0x7a4f2c,x+s*.14,1.66,z-.55,{sx:.022,sy:.36,sz:.022,rz:-s*.45}); a(CYL(5),0x7a4f2c,x+s*.25,1.74,z-.55,{sx:.018,sy:.2,sz:.018,rz:-s*1.1}); [-.28,.26].forEach((q,j)=>a(CYL(6),0x8a5a34,x+s*.13,.45,z+q,{sx:.05,sy:.5,sz:.05,rx:j?.55:-.55})); }); a(ge("col",()=>new THREE.TorusGeometry(.14,.035,6,12)),0xe02f45,x,1.12,z-.44,{rx:1.1}); });
    [-1,1].forEach(s=>a(CYL(5),0x6a4430,s*.2,.8,-1.7,{sx:.018,sy:3.0,sz:.018,rx:Math.PI/2}));
    const m=B.mesh(); m.receiveShadow=false; W.add(m); return W; }

  /* ── 매 프레임 ── */
  function paint(force){ const ti=(()=>{ try{ return tod(); }catch(e){ return "d"; } })(), n=ti==="n"?1:ti==="e"?.8:0; if(!force && n===nightV) return; nightV=n; US.uN.value=n; try{ TOON.glow(n); }catch(e){} if(X && X.tree){ X.tree.userData.halo.material.opacity=n?1:.35; } }
  const VS=new THREE.Vector2(), VH3=new THREE.Vector3(); let pt=0;
  function tick(dt){ if(!X || !X.G || !X.G.visible) return false; let isl=false; try{ isl=place===PL.isle; }catch(e){} if(!isl) return false; T+=RM?dt*.25:dt; US.uT.value=T; pt+=dt; if(pt>.5){ pt=0; paint(); }
    try{ renderer.getDrawingBufferSize(VS); US.uPx.value=VS.y/(2*Math.tan(camera.fov*Math.PI/360)); US.uF.value.set(FOG.near,FOG.far); }catch(e){} { const v=VH3.copy(hero.g.position); v.y+=.6; const d=camera.position.distanceTo(v); v.project(camera); US.uH.value.set(v.x,v.y,d-1.2,camera.aspect); }   /* 내 얼굴 앞을 지나는 불빛은 흐리게 */
    if(US.uFl.value>0) US.uFl.value=Math.max(0,US.uFl.value-dt*.7);
    const h=hero.g.position; X.flakes.material.uniforms.uC.value.set(h.x,0,h.z);
    if(X.train) X.train.rotation.y=-T*.42; if(X.tree) X.tree.userData.star.rotation.y=Math.sin(T*.9)*.6;
    X.nx-=dt; const S=X.sl; if(X.nx<=0 && !X.fly && !RM){ X.fly={t:0, d:Math.random()<.5?1:-1, x:h.x, z:h.z}; S.visible=true; try{ jingle(.35); }catch(e){} }
    if(X.fly){ const f=X.fly; f.t+=dt; const D=11, u=f.t/D, x=(u*2-1)*26*f.d; S.position.set(f.x+x, 3.7+Math.sin(u*Math.PI)*1.1+Math.sin(T*2)*.12, f.z-3.4-Math.sin(u*Math.PI)*1.2); S.rotation.set(0,-f.d*Math.PI/2,0); S.rotation.z=Math.cos(u*Math.PI)*.12; if(u>=1){ X.fly=null; X.nx=55+Math.random()*30; S.visible=false; } }
    return true; }
  /* 🔔 징글벨 (1857년 노래) — 종소리 · 소리는 작게 */
  function jingle(v){ try{ const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; if(typeof sndOn!=="undefined" && !sndOn) return; const ac=jingle.ac||(jingle.ac=new AC()); if(ac.state==="suspended") ac.resume(); const t0=ac.currentTime+.03; [[659,0],[659,.22],[659,.44],[659,.88],[659,1.1],[659,1.32],[659,1.76],[784,1.98],[523,2.2],[587,2.5],[659,2.64]].forEach(([f,t],i,L)=>{ [1,2.76].forEach((q,j)=>{ const o=ac.createOscillator(), g=ac.createGain(); o.frequency.value=f*q*2; o.type="sine"; g.gain.setValueAtTime(0,t0+t); g.gain.linearRampToValueAtTime((v||1)*(j?.018:.05),t0+t+.008); g.gain.exponentialRampToValueAtTime(.0001,t0+t+(j?.25:.7)); o.connect(g); g.connect(ac.destination); o.start(t0+t); o.stop(t0+t+.8); }); }); }catch(e){} }
  function ring(){ US.uFl.value=1; jingle(1); try{ hero.act="yay"; hero.actT=0; }catch(e){} try{ tts("Merry Christmas!"); }catch(e){} try{ toast("🎄 <b>Merry Christmas!</b><br><small>메리 크리스마스!</small>",2200); }catch(e){} }
  function labels(L){ if(!X || !C) return; L.push({k:"x_tree", ic:"🎄", t:"종 울리기", p:[TREE[0]+C.OX,2.4,TREE[1]+C.OZ+2.6], r:4.2, act:ring}); }
  if(on()) KK.load("xmas"); try{ ISLE.onBuild(()=>{ const go=()=>{ try{ build(); TOON.scan(ISLE.G); ISLE.snowApply(); dirty=true; }catch(e){ console.warn("XMAS", e); } }; if(!on()){ X=null; try{ TOON.glow(0); }catch(e){} return; } if(KK.R.xmas) go(); else KK.load("xmas").then(go); }); }catch(e){ console.warn("XMAS",e); }
  /* 🌅 새해 마을이 같이 쓰는 부품 (불빛 · 여러 개 그리기 · 이글루 · 눈송이 · 얼음 조각 · 가게 위 물건 붙이기) */
  function kit(ctx){ C=ctx; BL=[]; WR=[]; seed=5; return {M4, Bag, cells, instCells, ge, SPH, CYL, CON, BOX, starGeo, bulb, strand, bulbMesh, US, flakes, floes, ice2, hookHats, doorList, lampSpots, LOWD, R, IGL, RINK, bl:()=>BL, wr:()=>WR, done(){ BL=[]; WR=[]; }}; }
  return {on, onAt, reserve, tick, labels, ring, X:()=>X, fly(){ if(X) X.nx=0; }, US, kit};
})();
window.XMAS=XMAS;
