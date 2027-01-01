/* ═════════ (v521) 🏝 우리 마을 — 학원 전체가 같이 사는 섬 마을 (1단계: 땅·건물·조이스틱·이름 확인)
   사용자: "마을뿐만 아니라 타운을 다같이 쓰는 집처럼 · 집에서 나오면 다같이 보이면서 바로 이야기 · 밭은 다른 곳 · 마인크래프트처럼"
           → "학원전체로 · 이름을 플레이어로 한 사람은 못 들어가게 · 맵이 더 넓게 · 집이 늘어나기도 · 집짓기는 포기 (대신 고민해서)"
   · 모델 = KayKit Medieval Hexagon(CC0) 섬 묶음 assets/town/kk/isle.* (풀 색은 My Town 초록으로 바꿈)
   · 가운데 섬(광장·분수·시장 천막·같이 낚시터·가게 거리·학교·공원·하늘 타워·광산) + 동네 섬 3(집 터 18 · 내 집 ⭐) + 새 동네 자리 + 밭 섬 — 다리로 이음
   · 칸 = 1 (다른 장소와 같음) · 땅 그림은 육각 · 걸을 수 있는 칸은 육각 → 네모 칸으로 다시 계산 (BFS·이름표·친구 위치가 그대로 동작)
   · 정적 모델은 섬마다 하나로 합쳐 그림 (그리기 수 줄이기) · 조이스틱 + 점프 · 그림자는 나를 따라감
   · 테스트(자동 브라우저)에서는 기본 꺼짐 — ?isle=1 로 켬 (기존 마당 테스트가 그대로 돌게) */
const ISLE=(()=>{
  const q=new URLSearchParams(location.search);
  const ON = q.get("isle")==="1" || (q.get("isle")!=="0" && !navigator.webdriver);
  const GRD=(window.ISLE_MAP && ISLE_MAP.grid)||{N:196, OX:98, OZ:98}, S=1.05, N=GRD.N, OX=GRD.OX, OZ=GRD.OZ;   /* (v607~) 새 섬 5판 = 280칸 */   /* (v536) 하나로 이어진 큰 섬 (ISLE_MAP) · (v550) 3.5배 섬 → 196칸 */
  const MAP=window.ISLE_MAP;
  const G=new THREE.Group(); G.name="isle"; G.visible=false; scene.add(G);
  const W=new Uint8Array(N*N);              // 1 = 걸을 수 있음
  const cols=[];                            // 막는 동그라미 [x,z,r]
  const bridges=[];                         // [ax,az,bx,bz,반폭]
  const LANDS=[];                           // (v615) 다리 끝 발판 자리 — 길이 여기까지 이어짐
  const rects=[];                           // (v608) 막는 네모 [x0,z0,x1,z1] (격자 좌표) — 시내 건물
  let seed=7; const rnd=()=>{ seed=(seed*9301+49297)%233280; return seed/233280; };
  const MT={}; const LIN=c=>new THREE.Color(c).convertSRGBToLinear(); const MC=(c)=>MT[c]||(MT[c]=new THREE.MeshStandardMaterial({color:LIN(c), roughness:.85}));   /* (v528) 색은 sRGB → 선형 (안 바꾸면 허옇게 바램) */
  /* ── 합치기 — KayKit 모델 놓을 자리만 모아 두었다가 묶음마다 한 덩어리 ── */
  const bag={};   // key = 묶음|덩어리 → [{g, m}]
  const LAMPS=[];   /* (v575) 🌙 밤 불빛 — 가로등 자리 */
  /* (v786) 가로등이 만나는 다른 길 한가운데에 서던 것 (광장 남쪽 길 · 학교 길 · 시내 네거리 등 네 곳) → 찻길 위면 안 세움 */
  let RSEG=null; const inRoad=(x,z)=>{ if(!RSEG){ RSEG=[]; try{ Object.values(MAP.roads).forEach(r=>{ const Q=MAP.curve(r.p).Q; for(let i=1;i<Q.length;i++) RSEG.push([Q[i-1][0],Q[i-1][1],Q[i][0],Q[i][1],r.w/2]); }); }catch(e){} } return RSEG.some(([ax,az,bx,bz,h])=>{ const dx=bx-ax, dz=bz-az, t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1))); return Math.hypot(x-ax-dx*t,z-az-dz*t)<h; }); };
  function kk(pack,k,x,z,o){ o=o||{}; if(k==="streetlight" && inRoad(x,z)) return null; const R=KK.R[pack]; if(!R || !R.G[k]) return null; const g=R.G[k], bb=g.boundingBox; let s=(o.s||1)*S; if(k==="streetlight"){ let ny=false; try{ ny=!!(window.NYEAR && NYEAR.on()); }catch(e){} if(ny && !NYEAR.lampOk(x,z,LAMPS)) return null; LAMPS.push([x,z,(bb.max.y-bb.min.y)*s]); if(ny){ if(o.col) cols.push([x+OX, z+OZ, o.col]); return true; } }   /* (v779) 새해 = 가로등 자리에 청사초롱 기둥 하나만 (원래 가로등과 두 겹으로 서 있던 것) */
    const M4=new THREE.Matrix4().compose(new THREE.Vector3(x+OX, o.y||0, z+OZ), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), o.ry||0), new THREE.Vector3(s,s,s))
      .multiply(new THREE.Matrix4().makeTranslation(-(bb.min.x+bb.max.x)/2, -bb.min.y, -(bb.min.z+bb.max.z)/2));
    if(o.col) cols.push([x+OX, z+OZ, o.col]);
    if(o.solo){ const m=new THREE.Mesh(g, R.mat); m.matrixAutoUpdate=false; m.matrix.copy(M4); m.castShadow=true; m.receiveShadow=true; const W=new THREE.Group(); W.add(m); W.userData.solo=1; G.add(W); return W; }   /* (v525) 집·큰 건물 = 따로 (가리면 그것만 흐려짐) */
    /* (v536) 큰 섬 — 덩어리를 14칸 구역마다 나눔 (화면 밖 구역은 안 그림) */
    const key=pack+"|"+(o.chunk==="far" ? "far" : "g"+Math.floor((x+104)/26)+"_"+Math.floor((z+104)/26)); (bag[key]=bag[key]||[]).push({g, m:M4, cast:o.cast!==false}); return true; }
  function merge(){ Object.keys(bag).forEach(key=>{ const pack=key.split("|")[0], L=bag[key], R=KK.R[pack]; G.add(mergeList(L, R)); });
    Object.keys(bag).forEach(k=>delete bag[k]); }
  function mergeList(L, R){
      let nv=0, ni=0; L.forEach(e=>{ nv+=e.g.attributes.position.count; ni+=e.g.index.count; });
      const P=new Float32Array(nv*3), Nn=new Float32Array(nv*3), U=new Float32Array(nv*2), I=new Uint32Array(ni); let ov=0, oi=0; const v=new THREE.Vector3(), nm=new THREE.Matrix3();
      L.forEach(e=>{ const g=e.g, pa=g.attributes.position, na=g.attributes.normal, ua=g.attributes.uv, ix=g.index; nm.getNormalMatrix(e.m); const uk=(ua.normalized && ua.array instanceof Uint16Array) ? 1/65535 : 1;   /* r128 getX 는 정규화 안 함 */
        for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i).applyMatrix4(e.m); P.set([v.x,v.y,v.z],(ov+i)*3); v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize(); Nn.set([v.x,v.y,v.z],(ov+i)*3); U[(ov+i)*2]=ua.getX(i)*uk; U[(ov+i)*2+1]=ua.getY(i)*uk; }
        for(let i=0;i<ix.count;i++) I[oi+i]=ix.getX(i)+ov; ov+=pa.count; oi+=ix.count; });
      const geo=new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P,3)); geo.setAttribute("normal", new THREE.BufferAttribute(Nn,3)); geo.setAttribute("uv", new THREE.BufferAttribute(U,2)); geo.setIndex(new THREE.BufferAttribute(I,1)); geo.computeBoundingSphere();
      const m=new THREE.Mesh(geo, R.mat); m.castShadow=true; m.receiveShadow=true; return m; }
  function mesh(geo, col, x, y, z, o){ const m=new THREE.Mesh(geo, o&&o.basic ? new THREE.MeshBasicMaterial({color:LIN(col)}) : MC(col)); m.position.set(x+OX,y,z+OZ); m.castShadow=!(o&&o.nocast); m.receiveShadow=true; G.add(m); return m; }
  /* ── (v535) 작은 물건(울타리·꽃·바위·땅 판) = 색마다 한 덩어리로 합침 (그리는 횟수 ↓ — 집 96채여도 가볍게) ── */
  const pbag={};   // "색|f" → [{g,m}] (f = 그림자 안 드리움)
  function prim(geo,col,x,y,z,o){ o=o||{}; const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0,"YXZ"));
    const M=new THREE.Matrix4().compose(new THREE.Vector3(x+OX,y,z+OZ), q, new THREE.Vector3(o.sx||1,o.sy||1,o.sz||1)); const k=col+(o.flat?"|f":""); (pbag[k]=pbag[k]||[]).push({g:geo,m:M}); }
  function mergeP(){ Object.keys(pbag).forEach(key=>{ const L=pbag[key], col=+key.split("|")[0], flat=key.indexOf("|f")>0; let nv=0, ni=0;
      L.forEach(e=>{ nv+=e.g.attributes.position.count; ni+=e.g.index ? e.g.index.count : e.g.attributes.position.count; });
      const P=new Float32Array(nv*3), Nn=new Float32Array(nv*3), I=new Uint32Array(ni); let ov=0, oi=0; const v=new THREE.Vector3(), nm=new THREE.Matrix3();
      L.forEach(e=>{ const g=e.g, pa=g.attributes.position, na=g.attributes.normal, ix=g.index; nm.getNormalMatrix(e.m);
        for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i).applyMatrix4(e.m); P[(ov+i)*3]=v.x; P[(ov+i)*3+1]=v.y; P[(ov+i)*3+2]=v.z; v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize(); Nn[(ov+i)*3]=v.x; Nn[(ov+i)*3+1]=v.y; Nn[(ov+i)*3+2]=v.z; }
        const n=ix ? ix.count : pa.count; for(let i=0;i<n;i++) I[oi+i]=(ix ? ix.getX(i) : i)+ov; ov+=pa.count; oi+=n; });
      const geo=new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(P,3)); geo.setAttribute("normal", new THREE.BufferAttribute(Nn,3)); geo.setIndex(new THREE.BufferAttribute(I,1)); geo.computeBoundingSphere();
      let mat=MC(col); if(flat){ mat=mat.clone(); delete mat.userData.snow; delete mat.userData.toon; if([PATH,STONE,PAD,PADE,ROAD,LANE,ASPH].indexOf(col)>=0 || col===0xd4bd8a) mat.userData.dust=col===ASPH?1:2;   /* 겨울 = 길에 눈이 조금 덮임 */ mat.polygonOffset=true; mat.polygonOffsetFactor=-1; mat.polygonOffsetUnits=-4; }   /* (v572) 사용자 사진: 땅에 초록 줄무늬(깊이 겹침) — 바닥에 붙은 판(길·패드)은 땅보다 앞으로 */
      const m=new THREE.Mesh(geo, mat); m.castShadow=!flat; m.receiveShadow=true; G.add(m); delete pbag[key]; }); }
  const GEO={};   // 같은 모양은 한 번만 만듦
  const geo_=(k,f)=>GEO[k]||(GEO[k]=f());
  /* ── (v528) 섬 = 매끈한 땅 한 판 (사용자: "꼭 6각형 타일로 한 이유는?" → 판처럼 보여서 매끈한 땅 + 네모 땅 칸) ── */
  const ISL=[];   // {cx,cz,R,s,holes:[[x,z,rx,rz]]}
  const rr=(I,a)=>I.main ? MAP.edge(a) : I.R*(1+.035*Math.sin(3*a+I.s)+.025*Math.sin(5*a+I.s*2));
  function inIsle(I,x,z,m){ const dx=x-I.cx, dz=z-I.cz; return Math.hypot(dx,dz) < rr(I,Math.atan2(dz,dx))-(m||0); }
  const GRASS=0x86c96a, DIRT=0xa3714a, PATH=0xdcbf86, STONE=0xd2c7b0, PAD=0x9fd884, PADE=0xe0c896;
  function land(cx,cz,R,s,holes,main){ const I={cx,cz,R,s:s||0,holes:holes||[],main:!!main}; ISL.push(I); const sh=new THREE.Shape(), n=72;
    for(let i=0;i<=(main?160:n);i++){ const a=i/(main?160:n)*6.2832, r=rr(I,a); const x=Math.cos(a)*r, y=Math.sin(a)*r; i?sh.lineTo(x,y):sh.moveTo(x,y); }
    I.holes.forEach(([hx,hz,ax,az])=>{ const p=new THREE.Path(); for(let i=0;i<=48;i++){ const a=-i/48*6.2832; const x=hx-cx+Math.cos(a)*ax, y=hz-cz+Math.sin(a)*az; i?p.lineTo(x,y):p.moveTo(x,y); } sh.holes.push(p); });
    const geo=new THREE.ExtrudeGeometry(sh,{depth:1.25, bevelEnabled:true, bevelThickness:.12, bevelSize:.22, bevelSegments:2, curveSegments:6}); geo.rotateX(Math.PI/2);
    const m=new THREE.Mesh(geo,[MC(GRASS), MC(DIRT)]); m.position.set(cx+OX,-.12,cz+OZ); m.receiveShadow=true; G.add(m);
    I.holes.forEach(([hx,hz,ax,az])=>{ /* (v746) 호수 물 = 가장자리 옅은 청록 → 가운데 진한 파랑 (깊은 물 느낌 · 예전 한 가지 색 = 웅덩이 같음) */
      const wg=new THREE.RingGeometry(0,1,48,6), wp=wg.attributes.position, wc=new Float32Array(wp.count*3), C0=new THREE.Color(0x2c7fc0).convertSRGBToLinear(), C1=new THREE.Color(0x4fb6e4).convertSRGBToLinear(), C2=new THREE.Color(0x8fe3e6).convertSRGBToLinear(), cc=new THREE.Color();
      for(let i=0;i<wp.count;i++){ const r=Math.hypot(wp.getX(i),wp.getY(i)); if(r<.6) cc.copy(C0).lerp(C1, r/.6); else cc.copy(C1).lerp(C2, Math.min(1,(r-.6)/.4)); wc[i*3]=cc.r; wc[i*3+1]=cc.g; wc[i*3+2]=cc.b; }
      wg.setAttribute("color", new THREE.BufferAttribute(wc,3));
      const w=new THREE.Mesh(wg, new THREE.MeshStandardMaterial({color:0xffffff, vertexColors:true, roughness:.25})); w.material.userData.noSnow=1; w.rotation.x=-Math.PI/2; w.scale.set(ax,az,1); w.position.set(hx+OX,-.2,hz+OZ); G.add(w);
      /* (v747b) ❄️ 겨울 = 물가 둘레 살얼음 (가운데는 물 그대로 — 낚시 됨) · snowApply 가 켬 */
      { const IM=new THREE.MeshStandardMaterial({color:LIN(0xf2f9ff), roughness:.25}), IE=new THREE.MeshStandardMaterial({color:LIN(0x9fd0ee), roughness:.25}); IM.userData.noSnow=IE.userData.noSnow=1;   /* 낚시 찌·그림자 = 가운데 타원(.8) 안 → 얼음은 .8 바깥 */
        [[.815,1.0,IM,-.186],[.8,.818,IE,-.185]].forEach(([r0,r1,mt,y])=>{ const ice=new THREE.Mesh(new THREE.RingGeometry(r0,r1,48,1), mt); ice.rotation.x=-Math.PI/2; ice.scale.set(ax,az,1); ice.position.set(hx+OX,y,hz+OZ); ice.userData.ice=1; ice.visible=false; ice.raycast=()=>{}; ice.receiveShadow=true; G.add(ice); }); }
      const sd=new THREE.Mesh(new THREE.RingGeometry(.93,1.06,48), MC(0xe6d29a)); sd.rotation.x=-Math.PI/2; sd.scale.set(ax,az,1); sd.position.set(hx+OX,.012,hz+OZ); sd.receiveShadow=true; G.add(sd); });
    return I; }
  const water=(x,z)=>ISL.some(I=>I.holes.some(([hx,hz,ax,az])=>((x-hx)/ax)**2+((z-hz)/az)**2<=1.06));
  /* 길 · 광장 (평평한 판) */
  const paved=[];   // [ax,az,bx,bz,반폭] · [x,z,r]
  function strip(x1,z1,x2,z2,w,col){ const L=Math.hypot(x2-x1,z2-z1), a=Math.atan2(x2-x1,z2-z1); const p=new THREE.Mesh(new THREE.PlaneGeometry(w,L), MC(col||PATH)); p.rotation.set(-Math.PI/2,0,a); p.position.set((x1+x2)/2+OX,.01,(z1+z2)/2+OZ); p.material=poMat(col||PATH,-5); p.receiveShadow=true; G.add(p);
    [[x1,z1],[x2,z2]].forEach(([x,z])=>{ const c=new THREE.Mesh(new THREE.CircleGeometry(w/2,20), MC(col||PATH)); c.rotation.x=-Math.PI/2; c.position.set(x+OX,.011,z+OZ); c.receiveShadow=true; G.add(c); }); paved.push([x1,z1,x2,z2,w/2]); }
  /* (v575) 점검: 둥근 바닥(광장·캠퍼스·공원·OX·놀이터)이 멀리서 풀밭에 덮이고 줄무늬 — 판마다 polygonOffset · 겹치는 판은 lv 로 한 층 위 */
  const POM={}; const poMat=(col,u)=>{ const k=col+"|"+u; if(POM[k]) return POM[k]; const m=MC(col).clone(); delete m.userData.snow; delete m.userData.toon; if([PATH,STONE,PAD,PADE,ROAD,LANE,ASPH,0xe7dcc2,0xf1dca0].indexOf(col)>=0) m.userData.dust=col===ASPH?1:2;   /* (v757) 겨울 = 둥근 마당에도 눈 */ m.polygonOffset=true; m.polygonOffsetFactor=-1; m.polygonOffsetUnits=u; return POM[k]=m; };
  function disc(x,z,r,col,lv){ lv=lv|0; const c=new THREE.Mesh(new THREE.CircleGeometry(r,40), poMat(col||STONE,-6-lv*4)); c.rotation.x=-Math.PI/2; c.position.set(x+OX,.013+lv*.006,z+OZ); c.receiveShadow=true; G.add(c);
    const e=new THREE.Mesh(new THREE.RingGeometry(r-.12,r,40), poMat(0xb9ac94,-8-lv*4)); e.rotation.x=-Math.PI/2; e.position.set(x+OX,.016+lv*.006,z+OZ); G.add(e); paved.push([x,z,r]); }
  const onPave=(x,z,m)=>paved.some(p=>{ if(p.length===3) return Math.hypot(x-p[0],z-p[1])<p[2]+(m||0); const ax=p[0], az=p[1], bx=p[2], bz=p[3], w=p[4], R=w+(m||0); if(x<(ax<bx?ax:bx)-R || x>(ax>bx?ax:bx)+R || z<(az<bz?az:bz)-R || z>(az>bz?az:bz)+R) return false; const dx=bx-ax, dz=bz-az, L2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2)); return Math.hypot(x-ax-dx*t,z-az-dz*t)<w+(m||0); });
  const TR=["trees_A_large","trees_A_medium","trees_B_large","trees_B_medium","tree_single_A","tree_single_B","trees_A_small"];
  const busy=[];  // 나무를 심지 않을 자리 [x,z,r]
  function trees(I,n,chunk){ for(let k=0;k<n;k++){ const a=rnd()*6.2832, t=Math.sqrt(.25+rnd()*.75), r=rr(I,a)*t*.93, x=I.cx+Math.cos(a)*r, z=I.cz+Math.sin(a)*r;
      if(!inIsle(I,x,z,.7) || water(x,z) || onPave(x,z,.9) || busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br)) continue;
      const edge=t>.82, key=edge ? (rnd()<.7?"tree_single_A":"trees_A_small") : TR[Math.floor(rnd()*TR.length)], ry=rnd()*6;
      if(dcl(x,z,"t")){ busy.push([x,z,.9]); continue; }   /* (v753 P3-2 ③) 🚪 문 바로 앞 나무는 안 심음 (뽑는 수·순서는 그대로 → 다른 나무 자리는 안 바뀜 · 그 자리엔 덤불·바위도 안 옴) */
      kk("isle",key,x,z,{s:1.1,ry,chunk,col:.5}); busy.push([x,z,.9]); TREES.push([x,z]); } }
  /* 문 앞 비울 자리 (섬 좌표) — 가게 · 시설 · 버섯 마을 집 · 오락실 문 앞 점에서 바깥쪽 0.7m · 반지름 1.8 = 나오는 칸과 그 둘레 칸(조이스틱 옆으로 밀기)까지 (나무·덤불·바위를 놓기 전에 모음 · 아이 집 문은 v528 길 뚫기) */
  let DCLR=[];
  function dcl(x,z,kd){ if(!DCLR.some(([cx,cz,cr])=>Math.hypot(x-cx,z-cz)<cr)) return false; G.userData.dclr=(G.userData.dclr|0)+1; (G.userData.dclL=G.userData.dclL||[]).push([+(x+OX).toFixed(2), +(z+OZ).toFixed(2), kd]); return true; }   /* 문 앞 비울 자리면 true (뺀 수 = G.userData.dclr · 뺀 것 [월드 x, z, 나무 t·바위 r·덤불 b] = G.userData.dclL) */
  function doorClear(){ const L=[], put=(D,at)=>{ if(!D || !at) return; const f=unit(D[0]-at[0], D[1]-at[1]); L.push([D[0]+f[0]*.7-OX, D[1]+f[1]*.7-OZ, 1.8]); };
    (SPOT.shops||[]).forEach(S=>put(S.door, S.at));
    try{ if(window.TFAC) Object.keys(TFAC.SP).forEach(k=>{ const S=TFAC.SP[k]; if(S) put(S.door, S.at); }); }catch(e){}
    try{ if(window.VIL) VIL.NPC.forEach(n=>{ if(n.door && n.at) put([n.door[0]+OX, n.door[1]+OZ], [n.at[0]+OX, n.at[1]+OZ]); }); }catch(e){}
    try{ if(window.MG) Object.keys(MG.DOOR).forEach(k=>{ const D=MG.DOOR[k], f=mgF(k); if(f) put(D, [D[0]-f[0], D[1]-f[1]]); }); }catch(e){}
    return (DCLR=L); }
  /* 오락실 문 바깥쪽 = 문 판(DG[k].m)이 보는 쪽 — 볼링처럼 문이 건물 가운데에서 옆으로 비낀 곳도 맞음 (건물 가운데 → 문 방향은 15° 틀어짐) */
  function mgF(k){ try{ const m=MG.DG && MG.DG[k] && MG.DG[k].m; if(m) return [Math.sin(m.rotation.y), Math.cos(m.rotation.y)]; const s=MG.SPOT[k], D=MG.DOOR[k]; return s ? unit(D[0]-s[0], D[1]-s[2]) : null; }catch(e){ return null; } }
  function bridge(x1,z1,x2,z2,bw){ bw=bw||1.5; const hw=bw/2+.01, dx=x2-x1, dz=z2-z1, L=Math.hypot(dx,dz), a=Math.atan2(dx,dz); const B=new THREE.Group(); B.position.set(x1+OX,0,z1+OZ); B.rotation.y=a; G.add(B);
    /* (v613) 새 섬: 판·난간은 물 위만(+땅 쪽 0.7) · 양 끝 = 나무 발판 + 흙 자리 — 땅 위로 난간이 나와 이음새가 어색하던 것 (사용자 사진 6) */
    let s0=0, s1=L; { const onL=d=>{ const x=x1+dx*d/L, z=z1+dz*d/L; return ISL.some(I=>inIsle(I,x,z,0)); }; let a0=null, a1=null; for(let d=0;d<=L;d+=.2){ if(!onL(d)){ if(a0==null) a0=d; a1=d; } } if(a0!=null){ s0=Math.max(0,a0-.7); s1=Math.min(L,a1+.7); } }
    const SL=s1-s0, n=Math.max(2,Math.round(SL/0.46)); for(let i=0;i<n;i++){ const pl=new THREE.Mesh(new THREE.BoxGeometry(bw,.11,.42), MC(i%2?0xb07a4a:0x9a6a40)); pl.position.set(0,.025,s0+i*(SL/n)+.2); pl.receiveShadow=true; B.add(pl); }
    for(let i=0;i<=n;i+=3){ [-hw,hw].forEach(s=>{ const po=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.8,6), MC(0x7a4f2c)); po.position.set(s,.1,s0+i*(SL/n)); B.add(po); }); }
    [-hw,hw].forEach(s=>{ const rl=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,SL), MC(0x7a4f2c)); rl.position.set(s,.42,s0+SL/2); B.add(rl); });
    if(bw>2.2) for(let i=1;i<n-1;i+=4){ const d=new THREE.Mesh(new THREE.BoxGeometry(.12,.012,.9), MC(0xffd85a)); d.position.set(0,.085,s0+i*(SL/n)+.2); B.add(d); }   /* 넓은 다리 = 가운데 노란 점선 */
    if(s0>0 || s1<L) [[s0,-1],[s1,1]].forEach(([ss,sd])=>{ const lp=new THREE.Mesh(new THREE.BoxGeometry(bw+.5,.09,.9), MC(0x8a5a34)); lp.position.set(0,.02,ss+sd*.25); lp.receiveShadow=true; B.add(lp);
      [-1,1].forEach(q=>{ const po=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.95,8), MC(0x6a4430)); po.position.set(q*(hw+.12),.3,ss); B.add(po); const cap=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6), MC(0xffd23f)); cap.position.set(q*(hw+.12),.82,ss); B.add(cap); });
      const t2=ss/L; LANDS.push([x1+dx*t2, z1+dz*t2]); });   /* (v616) 발판 앞 둥근 흙 자리 뺌 — 사용자: 「동그라미 같은 게 생긴 건?」 (길이 발판까지 이어지니 필요 없음) */
    bridges.push([x1+OX,z1+OZ,x2+OX,z2+OZ,Math.max(1.0,bw/2-.15)]); }   /* 걷기 폭 넉넉히 (비스듬한 다리가 계단처럼 끊기지 않게) */
  /* 다리는 섬 가장자리(구불구불)를 지나 땅 안쪽 1칸까지 — 끊기지 않게 (v528 QA: 2·3동이 광장과 안 이어짐) */
  function edgeR(c,r,ang){ const I=ISL.find(I=>Math.abs(I.cx-c[0])<.01 && Math.abs(I.cz-c[1])<.01); return I ? rr(I,ang) : r; }
  function link(A,ra,B,rb){ const dx=B[0]-A[0], dz=B[1]-A[1], L=Math.hypot(dx,dz), ux=dx/L, uz=dz/L, ea=edgeR(A,ra,Math.atan2(uz,ux)), eb=edgeR(B,rb,Math.atan2(-uz,-ux));
    bridge(A[0]+ux*(ea-1.1),A[1]+uz*(ea-1.1),B[0]-ux*(eb-1.1),B[1]-uz*(eb-1.1));
    for(let s=0;s<=3;s+=.8){ busy.push([A[0]+ux*(ea-1.1-s),A[1]+uz*(ea-1.1-s),1.3]); busy.push([B[0]-ux*(eb-1.1-s),B[1]-uz*(eb-1.1-s),1.3]); } }   /* 다리 끝에는 나무를 심지 않음 */
  /* ── 동네 = 네모 땅 칸 16개 (십자 길 양옆) · 아이가 고름 · 바다 앞 2칸 = 좋은 자리(공부한 날) ── */
  const HC=["building_home_A_red","building_home_B_blue","building_home_A_yellow","building_home_B_green","building_home_A_blue","building_home_B_red","building_home_A_green","building_home_B_yellow"];
  const LOT=2.2, HOODR=9.4;
  /* (v535) 사용자: "안 한 것도 다 해 보자" — 🏡 집 모양(A·B)·색 4가지 = 아이가 고름 · 공부한 날만큼 집이 자람 (서버 땅 기록 h·t) */
  const HSH=["A","B","M"], HCOL=["red","blue","yellow","green"], HCOLK={red:"빨강",blue:"파랑",yellow:"노랑",green:"초록"};
  const TIER=[{d:0,s:1.62,t:"작은 집",ic:"🌱"},{d:3,s:1.78,t:"우체통·꽃",ic:"🌷"},{d:10,s:1.92,t:"울타리·덤불",ic:"🏡"},{d:25,s:2.04,t:"깃발·큰 집",ic:"🏰"}];
  const tierOf=d=>{ let t=1; TIER.forEach((T,i)=>{ if(d>=T.d) t=i+1; }); return t; };
  /* (v576) 점검: 1단계 집이 아이 키만 함(개집) → 모양마다 크기 따로 (A 뾰족 모델이 작음) · 땅 칸(2.2) 안 · 집은 조금 뒤로(HBK) 앞에 문 발판·우체통 자리 */
  const HSC={A:[1.95,2.02,2.09,2.15], B:[1.6,1.65,1.7,1.74], M:[1.05,1.09,1.13,1.17]}, HBK=.08;
  const hScale=(sty,t)=>(HSC[sty[0]]||HSC.A)[Math.max(0,Math.min(3,(t||1)-1))];
  function myStyle(){ return store("hyeng_proto_ihouse")||""; }   /* (v536) 아이마다 (같이 쓰는 패드) · 초기화에 같이 지워짐 */
  function styleOf(L){ const h=(L.me && myStyle()) || (L.rec && L.rec.h) || ""; if(/^[ABM]_(red|blue|yellow|green)$/.test(h)) return h; const k=HC[(L.n*3+L.hood.charCodeAt(0))%HC.length]; return k.replace("building_home_",""); }
  /* (v536) 층 = 집 안에서 연 2·3·4층 (HOMEX) · 친구 = 서버 기록 f · 사용자: "3층 4층 가능성도 · 모던한 하우스도 느낌 있게 정할 수 있게" */
  function floorsLot(L){ if(L.me){ try{ return HOMEX.floors(); }catch(e){ return 1; } } return Math.max(1, Math.min(4, +(L.rec && L.rec.f)||1)); }
  const HCV={red:[0xff6b6b,0xc94545],blue:[0x5aa7ff,0x2f6fc4],yellow:[0xffc93d,0xc9901a],green:[0x5cc46a,0x2f8f3f]};
  /* (v536) 집 조각 = 색을 꼭짓점에 넣어 한 덩어리 (집 하나 = 한 번 그리기) */
  function box(W,w,h,d,col,x,y,z,ry){ (W.userData.parts=W.userData.parts||[]).push([w,h,d,col,x,y,z,ry||0]); }
  const VCM=new THREE.MeshStandardMaterial({vertexColors:true, roughness:.85});
  function flush(W){ const P=W.userData.parts; if(!P || !P.length) return; delete W.userData.parts; let nv=0, ni=0; const B=new THREE.BoxGeometry(1,1,1); nv=B.attributes.position.count*P.length; ni=B.index.count*P.length;
    const pos=new Float32Array(nv*3), nor=new Float32Array(nv*3), colA=new Float32Array(nv*3), idx=new Uint32Array(ni), M4=new THREE.Matrix4(), nm=new THREE.Matrix3(), v=new THREE.Vector3(), c=new THREE.Color(); let ov=0, oi=0;
    P.forEach(([w,h,d,col,x,y,z,ry])=>{ M4.compose(new THREE.Vector3(x,y,z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),ry), new THREE.Vector3(w,h,d)); nm.getNormalMatrix(M4); c.set(col).convertSRGBToLinear();
      const pa=B.attributes.position, na=B.attributes.normal; for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i).applyMatrix4(M4); pos.set([v.x,v.y,v.z],(ov+i)*3); v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize(); nor.set([v.x,v.y,v.z],(ov+i)*3); colA.set([c.r,c.g,c.b],(ov+i)*3); }
      for(let i=0;i<B.index.count;i++) idx[oi+i]=B.index.getX(i)+ov; ov+=pa.count; oi+=B.index.count; });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3)); g.setAttribute("normal",new THREE.BufferAttribute(nor,3)); g.setAttribute("color",new THREE.BufferAttribute(colA,3)); g.setIndex(new THREE.BufferAttribute(idx,1)); g.computeBoundingSphere();
    const m=new THREE.Mesh(g, VCM); m.castShadow=true; m.receiveShadow=true; W.add(m); }
  /* (v550) 여러 조각 → 꼭짓점 색 한 덩어리 (그리기 1번) — [{g, col, m}] · m = Matrix4(없으면 그대로) */
  const VCM2=new THREE.MeshStandardMaterial({vertexColors:true, roughness:.9});
  const VCMF=new THREE.MeshStandardMaterial({vertexColors:true, roughness:.85}); VCMF.userData.noSnow=1;
  function vcMerge(L, mat){ const parts=L.map(e=>{ let g=e.g.index ? e.g.toNonIndexed() : e.g.clone(); if(e.m) g.applyMatrix4(e.m); if(!g.attributes.normal) g.computeVertexNormals(); return [g, new THREE.Color(e.col).convertSRGBToLinear()]; });
    let n=0; parts.forEach(([g])=>n+=g.attributes.position.count); const P=new Float32Array(n*3), Nn=new Float32Array(n*3), Cc=new Float32Array(n*3); let o=0;
    parts.forEach(([g,c])=>{ const k=g.attributes.position.count; P.set(g.attributes.position.array.subarray(0,k*3), o*3); Nn.set(g.attributes.normal.array.subarray(0,k*3), o*3); for(let i=0;i<k;i++){ Cc[(o+i)*3]=c.r; Cc[(o+i)*3+1]=c.g; Cc[(o+i)*3+2]=c.b; } o+=k; g.dispose(); });
    const G2=new THREE.BufferGeometry(); G2.setAttribute("position",new THREE.BufferAttribute(P,3)); G2.setAttribute("normal",new THREE.BufferAttribute(Nn,3)); G2.setAttribute("color",new THREE.BufferAttribute(Cc,3)); G2.computeBoundingSphere();
    const m=new THREE.Mesh(G2, mat||VCM2); m.castShadow=true; m.receiveShadow=true; return m; }
  function houseObj(L){ const fl=L.fl||1, sty=L.style, col=sty.slice(2), S2=hScale(sty,L.tier), hx=L.x-Math.sin(L.face)*HBK, hz=L.z-Math.cos(L.face)*HBK;
    if(sty[0]==="M"){ /* 🏢 모던 — 흰 상자 층마다 · 큰 유리창 · 나무 판 · 평평한 지붕 · 맨 위 유리 난간 · (v576) 층 높이 .86 → 1.38 (사람보다 큰 집) */
      const W=new THREE.Group(); W.userData.solo=1; W.position.set(hx+OX,0,hz+OZ); W.rotation.y=L.face; G.add(W); const k=S2, bw=1.62*k, bd=1.5*k, FH=1.38*k, ac=HCV[col]||HCV.blue;
      for(let i=0;i<fl;i++){ const y=i*FH, off=(i%2?.12:-.08)*k;
        box(W,bw,FH,bd, i%2?0xf1ebe0:0xfbf8f2, off,y+FH/2,0); box(W,bw*.62,FH*.55,.03, 0x7ab8dc, off-bw*.12,y+FH*.55,bd/2+.016); box(W,.04,FH*.55,.035, 0xffffff, off-bw*.12,y+FH*.55,bd/2+.03);   // 큰 창 (하늘빛)
        box(W,bw*.62+.08,.06,.07, ac[0], off-bw*.12,y+FH*.26,bd/2+.035); box(W,bw*.26,FH*.86,.04, 0xc98c55, off+bw*.33,y+FH*.48,bd/2+.02);   // 창 아래 색 띠 · 나무 판
        [-1,1].forEach(a=>box(W,.03,FH*.4,bd*.5, 0x7ab8dc, a*(bw/2+.016)+off,y+FH*.55,0));   // 옆 창
        box(W,bw+.16,.1,bd+.16, 0x8a8094, off,y+FH+.05,0); }
      box(W,.34,FH*.62,.05, ac[0], -bw*.12,FH*.31,bd/2+.035); box(W,bw*.5,.05,.32, ac[1], -bw*.12,FH*.72,bd/2+.16);   // 문 · 차양 (고른 색)
      const top=fl*FH+.08; for(let a=-1;a<=1;a+=2){ box(W,bw+.1,.28,.03, 0xbfe6ff, 0,top+.15,a*(bd/2+.05)); box(W,.03,.28,bd+.1, 0xbfe6ff, a*(bw/2+.05),top+.15,0); }   // 옥상 유리 난간
      box(W,.22,.36,.22, ac[0], bw*.3,top+.18,-bd*.2);   // 옥상 화분 상자
      flush(W); W.userData.lot=L; return W; }
    const W=kk("isle","building_home_"+sty,hx,hz,{s:S2,ry:L.face,solo:1}); if(!W) return null; if(fl<=1) return W;
    /* 🏡 오두막 + 층 — 지붕 집을 위로 올리고 아래에 층을 쌓음 */
    const g=KK.R.isle.G["building_home_"+sty], bb=g.boundingBox, sc=S*S2, bw=(bb.max.x-bb.min.x)*sc*.78, bd=(bb.max.z-bb.min.z)*sc*.78, FH=(bb.max.y-bb.min.y)*sc*.36;
    W.position.y=(fl-1)*FH; const ac=HCV[col]||HCV.red;
    for(let i=0;i<fl-1;i++){ const y=i*FH-W.position.y, Bx=new THREE.Group(); Bx.position.set(hx+OX,y,hz+OZ); Bx.rotation.y=L.face; W.add(Bx);
      box(Bx,bw,FH,bd, 0xfff1d8, 0,FH/2,0); box(Bx,bw+.08,.07,bd+.08, ac[1], 0,FH,0);
      [-1,1].forEach(a=>{ box(Bx,bw*.24,FH*.42,.03, 0x9fd6f5, a*bw*.24,FH*.55,bd/2+.016); box(Bx,bw*.28,FH*.5,.02, 0xffffff, a*bw*.24,FH*.55,bd/2+.008); });
      if(i===0) box(Bx,.3,FH*.66,.04, 0xa0683c, 0,FH*.33,bd/2+.03); flush(Bx); }
    return W; }
  function tierLot(L){ if(L.me) return tierOf(studyDays()); const t=+(L.rec && L.rec.t)||1; return Math.max(1,Math.min(4,t)); }
  const lots=[];   // {id,hood,n,x,z,face,prem,owner,me,obj}
  function hood(cx,cz,name,chunk){ const I=land(cx,cz,HOODR,cx*.3+cz*.1);
    disc(cx,cz,1.5,STONE); [[1,0],[-1,0],[0,1],[0,-1]].forEach(([ux,uz])=>strip(cx+ux*1.3,cz+uz*1.3,cx+ux*8.4,cz+uz*8.4,1.45,PATH));
    kk("city","streetlight",cx+.9,cz+.9,{s:1,chunk,col:.2}); kk("city","bench",cx-1.15,cz-1.15,{s:.9,ry:Math.PI/4,chunk,col:.35});
    const toP=[-cx,-cz], Lp=Math.hypot(toP[0],toP[1])||1; let far=null, fd=9;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([ux,uz])=>{ const d=(ux*toP[0]+uz*toP[1])/Lp; if(d<fd){ fd=d; far=[ux,uz]; } });
    let n=0; [[1,0],[-1,0],[0,1],[0,-1]].forEach(([ux,uz])=>{ [4.2,6.6].forEach(along=>{ [-1,1].forEach(side=>{ n++;
      const ox=ux*along+(uz!==0?side*1.95:0), oz=uz*along+(ux!==0?side*1.95:0), face=Math.atan2(-(ux!==0?0:side*1), -(uz!==0?0:side*1))*0+Math.atan2(ux!==0?0:-side, uz!==0?0:-side);
      const L={id:name.replace("동","")+"-"+n, hood:name, n, x:cx+ox, z:cz+oz, face, prem:!!(far && far[0]===ux && far[1]===uz && along===6.6), chunk};
      lots.push(L); busy.push([L.x,L.z,1.6]); }); }); });
    return I; }
  /* (v536) 동네 = ISLE_MAP 의 이름 있는 길 6개 · D = 길 가운데 (화면 이름·지도용) */
  const HOODS=MAP.hoods.map((h,i)=>[h.id,"d"+(i+1)]);
  const D={plaza:[0,0], farm:MAP.spots.farm.slice()}; MAP.hoods.forEach((h,i)=>{ const C=MAP.curve(h.p), A=MAP.at(C.Q,C.L,h.s0+3.5*MAP.GAP); D["d"+(i+1)]=[A.x,A.z]; });
  const hoodInfo=id=>MAP.hoods.find(h=>h.id===id)||MAP.hoods[0];
  const SPOT={};   // 이름표·문 자리
  const onB=[];    // 다 지은 뒤 (놀이 IPLAY 가 물건을 붙임)
  let myHouse=null;
  function studyDays(){ try{ const s=JSON.parse(localStorage.getItem("hyeng_study_v1")||"{}"), d=s.days||{}; return d.tot||d.n||0; }catch(e){ return 0; } }
  const PREM_DAYS=5;
  function myLotId(){ return store("hyeng_proto_ilot")||""; }
  /* ── (v528) 땅 = 서버 /hy/isle/lot/<땅> = {k:아이, c:집 코드, n:이름, at} · 먼저 고른 아이만 (쓰고 → 다시 읽어 내 것인지 확인) ── */
  const LOTP="/hy/isle/lot2";   /* (v536) 사용자: "싹 초기화 … 마을 땅도" → 새 땅 목록 (예전 lot 은 안 씀) */
  let SRV={}, srvAt=0, srvOk=false;
  function myKey(){ let k=""; try{ const K=kidInfo(); k=K.rid||""; }catch(e){} return String(k||("c:"+myCode)).replace(/[.#$\[\]\/]/g,"_").slice(0,48); }
  async function loadLots(){ try{ const v=await NET.get(LOTP); SRV=v||{}; srvOk=true; srvAt=Date.now(); }catch(e){ srvOk=false; } return SRV; }
  function owners(){ const me=myKey(); let mine=null;
    lots.forEach(L=>{ const s=SRV[L.id]; L.rec=s||null; L.me=!!(s && s.k===me); L.owner=s ? (L.me?"나":String(s.n||"친구").slice(0,8)) : ""; if(L.me) mine=L; });
    if(!mine && !srvOk){ let id=myLotId(); if(!id){ const F=lots.filter(L=>!L.owner && !L.prem); let h=0; for(const ch of myKey()) h=(h*31+ch.charCodeAt(0))>>>0; if(F.length) id=F[h%F.length].id; } const L=lots.find(L=>L.id===id && !L.owner); if(L){ L.me=true; L.owner="나"; } }   /* 서버가 안 될 때 = 기기에 적어 둔 내 땅 */ }
  async function claim(id){ const L=lots.find(L=>L.id===id); if(!L) return "none"; const me=myKey(), K=kidInfo(), rec={k:me, c:myCode, n:String(K.n||"친구").slice(0,10), at:Date.now()};
    if(!NET.on()){ await NET.ready(); } if(!NET.on()){ store("hyeng_proto_ilot", id); return "local"; }
    try{ const cur=await NET.get(LOTP+"/"+id); if(cur && cur.k!==me) return "taken";
      try{ await NET.put(LOTP+"/"+id, rec); }catch(e){ let c2=null; try{ c2=await NET.get(LOTP+"/"+id); }catch(_){} if(c2 && c2.k!==me) return "taken"; throw e; }   /* (v734 #2·#7) 서버 규칙이 남의 땅 덮어쓰기를 거부 → 「먼저 골랐어요」 */
      await new Promise(r=>setTimeout(r, 450)); const chk=await NET.get(LOTP+"/"+id); if(!chk || chk.k!==me) return "taken";
      await new Promise(r=>setTimeout(r, 900)); const chk2=await NET.get(LOTP+"/"+id); if(!chk2 || chk2.k!==me) return "taken";   /* (v734 #7) 한 번 더 확인 — 친구가 거의 같이 골라 늦게 도착한 기록이 내 것을 덮으면 그 친구 땅 (예전: 둘 다 「내 땅」) */
      const old=Object.keys(SRV).filter(k=>k!==id && SRV[k] && SRV[k].k===me); for(const k of old){ try{ await NET.del(LOTP+"/"+k); }catch(e){} }   /* 전에 살던 땅은 비움 */
      store("hyeng_proto_ilot", id); await loadLots(); return "ok"; }catch(e){ return "err"; } }
  /* 처음 나오면 — 서버에 내 땅이 없으면 빈 땅 하나를 저절로 (나중에 게시판에서 옮길 수 있음) */
  /* (v539) 처음 온 아이 = 튜토리얼에서 직접 고름 (자동 X) · 추천 땅 = 아이 코드로 정한 빈 땅 */
  function recLot(){ const F=lots.filter(L=>!L.owner && !L.prem); if(!F.length) return null; let h=0; for(const ch of myKey()) h=(h*31+ch.charCodeAt(0))>>>0; return F[h%F.length]; }
  async function autoClaim(){ if(lots.some(L=>L.me) || !srvOk) return false; try{ if(tut.s<1) return false; }catch(e){} const F=lots.filter(L=>!L.owner && !L.prem); if(!F.length) return false;
    let h=0; for(const ch of myKey()) h=(h*31+ch.charCodeAt(0))>>>0; for(let i=0;i<4;i++){ const L=F[(h+i*7)%F.length]; const r=await claim(L.id); if(r==="ok"){ toast("🏡 <b>"+L.hood+" "+L.n+"번 땅</b>이 내 집이 됐어요!<br><small>📋 광장 게시판에서 다른 땅으로 옮길 수 있어요</small>", 3600); return true; } } return false; }
  /* 동네 늘리기 — 빈 땅이 4칸 아래면 다음 동네 섬이 열림 (최대 6동 = 96칸) */
  function hoodCount(){ const n=Object.keys(SRV).length; let h=3; while(h<6 && h*16-n<4) h++; return h; }
  const LOTM={}; function lotMat(prem){ const k=prem?"p":"n"; if(LOTM[k]) return LOTM[k]; const c=document.createElement("canvas"); c.width=128; c.height=76; const g=c.getContext("2d"); g.fillStyle=prem?"#ffd23f":"#fff3d6"; g.fillRect(0,0,128,76); g.strokeStyle="#8a5a34"; g.lineWidth=6; g.strokeRect(3,3,122,70);
    g.fillStyle="#6b4a2e"; g.font="900 26px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(prem?"⭐ 좋은 땅":"🏠 빈 땅",64,40); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding;
    const plain=MC(prem?0xffd23f:0xfff3d6), face=new THREE.MeshStandardMaterial({map:t, roughness:.9}); return LOTM[k]=[plain,plain,plain,plain,face,face]; }
  /* (v714) 🐢 옛 아이패드 — 「빈 땅」 판이 재질 6개짜리라 판 하나에 그리기 6번(+그림자 6번) · 빈 땅 30곳이면 섬 그림자 그리기의 대부분
     → 옆면도 같은 그림의 바탕색 자리를 보게(UV) 해서 재질 1개 · 종류(보통/좋은 땅)마다 한 덩어리 = 그리기 2번 */
  const BOARDS={n:[], p:[]};
  const BDGEO=()=>geo_("lotBd1",()=>{ const g=new THREE.BoxGeometry(.62,.36,.06), uv=g.attributes.uv; for(let gi=0;gi<4;gi++){ const gr=g.groups[gi]; for(let k=gr.start;k<gr.start+gr.count;k++) uv.setXY(g.index.getX(k), .5, .86); } g.clearGroups(); return g; });
  function mergeBoards(){ ["n","p"].forEach(k=>{ const L=BOARDS[k]; if(!L.length) return; const m=mergeList(L, {mat:lotMat(k==="p")[4]}); m.userData.boards=k; G.add(m); L.length=0; }); }
  /* (v714) 🐢 움직이지 않는 묶음(다리 판자·기둥 · 가게 차양 · 무대 · 선착장 …)은 조각마다 따로 그려서 다리 하나에 그리기 186번 → 꼭짓점 색 한 덩어리
     · 재질 그림·투명·빛남·따로 누르기 막은 것(불꽃 등)·이름표가 붙은 조각은 그대로 둠 · 집·건물(흐려지는 것)·마을 사람·참조되는 묶음은 손대지 않음 */
  function bakeStatic(){ const keep=new Set(); Object.values(G.userData).forEach(v=>[].concat(v).forEach(o=>{ if(o && o.isObject3D) for(let q=o;q&&q!==G;q=q.parent) keep.add(q); }));
    G.children.slice().forEach(P=>{ if(P.isMesh || P.isSprite || !P.userData.noFade || P.userData.solo || P.name || keep.has(P) || P===GLOW || P===FLD || P.children.length<3) return; if(Object.keys(P.userData).some(k=>k!=="noFade")) return;
      if(P.children.some(m=>!m.isMesh || m.children.length)) return;
      const B={c:[], n:[]}; P.children.slice().forEach(m=>{ const t=m.material; if(!t || Array.isArray(t) || !t.isMeshStandardMaterial || t.map || t.transparent || t.vertexColors || t.side!==THREE.FrontSide || (t.emissive && t.emissive.getHex()) || Object.prototype.hasOwnProperty.call(m,"raycast") || Object.keys(m.userData).some(k=>k!=="noFade") || !m.geometry.attributes.normal || m.isInstancedMesh || !m.visible) return;
        m.updateMatrix(); (m.castShadow?B.c:B.n).push({g:m.geometry, col:t.color.clone().convertLinearToSRGB().getHex(), m:m.matrix.clone(), o:m}); });
      ["c","n"].forEach(k=>{ const L=B[k]; if(L.length<2) return; L.forEach(e=>P.remove(e.o)); const mm=vcMerge(L.map(e=>({g:e.g, col:e.col, m:e.m}))); mm.castShadow=k==="c"; mm.receiveShadow=true; mm.userData.baked=L.length; mm.userData.ys=[...new Set(L.map(e=>+e.o.position.y.toFixed(2)))]; P.add(mm);
        L.forEach(e=>{ if(!Object.values(GEO).includes(e.g)) e.g.dispose(); }); }); }); }
  function drawLots(){ owners();
    const gPad=geo_("pad",()=>{ const g=new THREE.PlaneGeometry(LOT,LOT); g.rotateX(-Math.PI/2); return g; }), gEd=geo_("ped",()=>{ const g=new THREE.RingGeometry(LOT*.66,LOT*.72,4,1); g.rotateZ(Math.PI/4); g.rotateX(-Math.PI/2); return g; });
    lots.forEach(L=>{ prim(gPad, L.owner?PAD:(L.prem?0xf3dc9a:PADE), L.x,.008,L.z,{flat:1}); prim(gEd, L.owner?0x6fae58:(L.prem?0xe0b040:0xc9a46a), L.x,.012,L.z,{flat:1});
      if(L.owner){ L.style=styleOf(L); L.tier=tierLot(L); L.fl=floorsLot(L); L.obj=houseObj(L); cols.push([L.x+OX,L.z+OZ,.9]); lotDeco(L);
        if(L.me){ const st=mesh(new THREE.OctahedronGeometry(.32), 0xffd23f, L.x,3.0,L.z,{basic:1,nocast:1}); G.userData.star=st; } }
      else { prim(geo_("lotPost",()=>new THREE.CylinderGeometry(.05,.05,.8,6)), 0x8a5a34, L.x,.4,L.z); BOARDS[L.prem?"p":"n"].push({g:BDGEO(), m:new THREE.Matrix4().compose(new THREE.Vector3(L.x+OX,.82,L.z+OZ), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), L.face), new THREE.Vector3(1,1,1))}); cols.push([L.x+OX,L.z+OZ,.2]); } });   /* (v575) 점검: 글씨 없는 흰 판 → 「빈 땅」 그림 (판 한 장 · 기둥은 합침) · (v714) 판도 종류마다 한 덩어리 */
    myHouse=lots.find(L=>L.me)||null;
    lots.forEach(L=>{ if(L.obj) L.obj.userData.lot=L; }); }
  /* (v535) 집 둘레 꾸밈 — 단계마다 하나씩 늘어남 (모두 땅 칸 안 · 걷는 길은 그대로) */
  function lotDeco(L){ const fx=Math.sin(L.face), fz=Math.cos(L.face), sx=fz, sz=-fx, P=(f,sd)=>[L.x+fx*f+sx*sd, L.z+fz*f+sz*sd], t=L.tier||1;
    { const [x,z]=P(.98,0); prim(geo_("mat",()=>{ const g=new THREE.BoxGeometry(.5,.03,.26); return g; }), 0xc9925c, x,.02,z,{ry:L.face,flat:1}); }   // 문 앞 발판
    if(t>=2){ const [x,z]=P(.97,.9);   /* (v576) 집이 커져서 우체통·꽃은 땅 앞 모서리로 */ prim(geo_("mbP",()=>new THREE.CylinderGeometry(.035,.035,.5,6)), 0x7a4f2c, x,.25,z); prim(geo_("mbB",()=>new THREE.BoxGeometry(.2,.16,.28)), [0xff6b6b,0x5aa7ff,0xffc93d,0x5cc46a][HCOL.indexOf(L.style.slice(2))]||0xff6b6b, x,.56,z,{ry:L.face});
      const [a,b]=P(.97,-.9); [[0,0,0xff7aa8],[.12,.08,0xffd23f],[-.1,.1,0xffffff],[.05,-.12,0xb28dff]].forEach(([u,w,c])=>{ prim(geo_("lf",()=>new THREE.ConeGeometry(.06,.2,5)), 0x4fa34a, a+u,.1,b+w); prim(geo_("bl",()=>new THREE.IcosahedronGeometry(.07,0)), c, a+u,.22,b+w); }); }
    if(t>=3){ const R=1.08; [[[.55,-R],[-R,-R]],[[-R,-R],[-R,R]],[[-R,R],[.55,R]]].forEach(([p1,p2])=>{ // 뒤·옆 울타리 (문 쪽은 열림)
        const A=P(p1[0],p1[1]), B=P(p2[0],p2[1]), dx=B[0]-A[0], dz=B[1]-A[1], len=Math.hypot(dx,dz), ry=Math.atan2(dx,dz);
        for(let i=0;i<=4;i++){ const u=i/4; prim(geo_("fp",()=>new THREE.BoxGeometry(.07,.36,.07)), 0xfff6e6, A[0]+dx*u,.18,A[1]+dz*u); }
        [.13,.27].forEach(y=>prim(geo_("fr"+len.toFixed(2),()=>new THREE.BoxGeometry(.04,.05,len)), 0xfff6e6, (A[0]+B[0])/2,y,(A[1]+B[1])/2,{ry})); });
      [.55,-.55].forEach(sd=>{ const [x,z]=P(.98,sd); shrub(x,z,.42,L.face); }); }   /* (v576) 주황 화분 같던 city bush → 초록 덤불 (문 발판 양옆) */
    if(t>=4){ const [x,z]=P(-.9,.98); kk("isle", L.style.slice(2)==="blue"||L.style.slice(2)==="green"?"flag_yellow":"flag_blue", x,z,{s:1.3,chunk:L.chunk}); } }
  /* (v535) 사용자: "땅도 조금 더 이쁘게" — 얕은 물 테 · 모래 해변 · 가장자리 바위 · 꽃밭 · 덤불 · 가로등 · 구름 */
  function shore(I){ // 얕은 물 (섬 둘레 밝은 청록) + 모래 띠(바다 쪽 일부만)
    const sh=new THREE.Shape(), n=72; for(let i=0;i<=n;i++){ const a=i/n*6.2832, r=rr(I,a)+1.7+.5*Math.sin(4*a+I.s); const x=Math.cos(a)*r, y=Math.sin(a)*r; i?sh.lineTo(x,y):sh.moveTo(x,y); }
    const g=new THREE.ShapeGeometry(sh,2); g.rotateX(Math.PI/2); const m=new THREE.Mesh(g, new THREE.MeshStandardMaterial({color:LIN(0x8fe0e6), roughness:.3})); m.position.set(I.cx+OX,-.735,I.cz+OZ); m.receiveShadow=true; G.add(m);
    const pos=[], idx=[]; const nn=96; for(let i=0;i<=nn;i++){ const a=i/nn*6.2832, ro=rr(I,a)-.06, w=Math.max(0, .15+.95*Math.sin(2*a+I.s*1.7)); pos.push(Math.cos(a)*ro,0,Math.sin(a)*ro, Math.cos(a)*(ro-w),0,Math.sin(a)*(ro-w)); if(i<nn){ const k=i*2; idx.push(k,k+1,k+2, k+1,k+3,k+2); } }
    const bg=new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(pos,3)); bg.setIndex(idx); bg.computeVertexNormals(); const nr=bg.attributes.normal; for(let i=0;i<nr.count;i++) nr.setXYZ(i,0,1,0);
    const b=new THREE.Mesh(bg, MC(0xf0dca8)); b.position.set(I.cx+OX,.006,I.cz+OZ); b.receiveShadow=true; G.add(b); }
  function rocks(I,n,chunk){ const RK=["rock_single_A","rock_single_B","rock_single_C","rock_single_D","rock_single_E"];
    for(let k=0;k<n;k++){ const a=rnd()*6.2832, out=rnd()<.45, r=rr(I,a)+(out?.9+rnd()*.8:-.35), x=I.cx+Math.cos(a)*r, z=I.cz+Math.sin(a)*r;
      if(!out && (onPave(x,z,.6) || busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br))) continue;
      const key=RK[Math.floor(rnd()*RK.length)], s=.7+rnd()*.7, ry=rnd()*6; if(!out && dcl(x,z,"r")) continue;   /* (v753 P3-2 ③) 🚪 문 바로 앞 바위는 안 둠 (뽑는 수·순서 그대로) */
      kk("nature",key,x,z,{s,ry,y:out?-.75:-.05,chunk,col:out?0:.45}); } }
  function bed(x,z,r,chunk){ // 동그란 꽃밭
    prim(geo_("bedS",()=>new THREE.CylinderGeometry(1,1.04,.1,22)), 0xd8cdb4, x,.05,z,{sx:r,sz:r});   // 돌 테두리
    prim(geo_("bedT",()=>new THREE.CylinderGeometry(1,1,.02,22)), 0x5aa845, x,.1,z,{sx:r*.88,sz:r*.88,flat:1});   // 풀 바닥
    const C=[0xff7aa8,0xffd23f,0xffffff,0xb28dff,0xff9a3d,0xff5d6c]; const n=Math.round(r*r*34);
    for(let i=0;i<n;i++){ const a=rnd()*6.283, d=Math.sqrt(rnd())*r*.8, px=x+Math.cos(a)*d, pz=z+Math.sin(a)*d, h=.18+rnd()*.12; prim(geo_("lf",()=>new THREE.ConeGeometry(.06,.2,5)), 0x4fa34a, px,.1+h/2,pz,{sy:h/.2}); prim(geo_("bl2",()=>new THREE.IcosahedronGeometry(.1,0)), C[i%6], px,.12+h,pz,{sy:.7}); }
    cols.push([x+OX,z+OZ,r+.1]); busy.push([x,z,r+.5]); }
  function bushes(I,n,chunk){ for(let k=0;k<n;k++){ const a=rnd()*6.2832, r=rr(I,a)*(.45+rnd()*.45), x=I.cx+Math.cos(a)*r, z=I.cz+Math.sin(a)*r;
      if(!inIsle(I,x,z,.8) || water(x,z) || onPave(x,z,.7) || busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br)) continue; const s=.8+rnd()*.5, ry=rnd()*6, fl=rnd()<.3;
      if(dcl(x,z,"b")){ busy.push([x,z,.8]); continue; }   /* (v753 P3-2 ③) 🚪 문 바로 앞 덤불은 안 둠 (뽑는 수·순서 그대로) */ shrub(x,z,s,ry,fl); cols.push([x+OX,z+OZ,.45]); busy.push([x,z,.8]); } }
  /* (v576) 점검: city 'bush' 모델이 풀밭에서 주황 화분처럼 보임 → 초록 둥근 덤불 (공 3~4개 · 색마다 한 덩어리) · 가끔 작은 꽃 */
  const SHC=[0x4f9e45,0x5cb852,0x6fcb5e];
  function shrub(x,z,s,ry,fl){ ry=ry||0; const c=Math.cos(ry), si=Math.sin(ry), P2=(u,v)=>[x+u*c+v*si, z-u*si+v*c];
    [[0,0,.42,.36,0],[.3,.12,.3,.28,1],[-.28,.1,.32,.27,1],[.04,-.04,.3,.6,2]].forEach(([u,v,r,y,k])=>{ const [px,pz]=P2(u*s,v*s); prim(geo_("shr",()=>new THREE.IcosahedronGeometry(1,1)), SHC[k], px,y*s,pz,{sx:r*s,sy:r*s*.85,sz:r*s,ry:ry+k}); });
    if(fl) [[.18,.3,.5],[-.2,.22,.42],[.02,-.25,.55]].forEach(([u,v,y],i)=>{ const [px,pz]=P2(u*s,v*s); prim(geo_("bl2",()=>new THREE.IcosahedronGeometry(.1,0)), [0xff7aa8,0xffffff,0xffd23f][i], px,y*s+.12,pz,{sy:.7}); }); }
  /* (v576) ⛺ 세모 텐트 — 앞(+z 로컬)에 문 · 지붕 판 2장(색) · 뒤판 · 열린 문 자락 · 꼭대기 막대 · 받침줄·말뚝 */
  function tent(x,z,ry,c1,c2){ const c=Math.cos(ry), si=Math.sin(ry), P2=(u,v)=>[x+u*c+v*si, z-u*si+v*c], W2=1.0, H=1.35, D2=1.05, sl=Math.atan2(W2,H), Ls=Math.hypot(W2,H);
    [-1,1].forEach(sd=>{ const [px,pz]=P2(sd*W2/2,0); prim(geo_("tnR",()=>new THREE.BoxGeometry(.06,1,2*D2)), sd<0?c1:c2, px,H/2,pz,{ry, rz:sd*sl, sy:Ls}); });   // 지붕 두 장
    const tri=geo_("tnT",()=>{ const sh=new THREE.Shape(); sh.moveTo(-W2,0); sh.lineTo(W2,0); sh.lineTo(0,H); sh.lineTo(-W2,0); const g=new THREE.ExtrudeGeometry(sh,{depth:.04,bevelEnabled:false}); g.translate(0,0,-.02); return g; });
    { const [px,pz]=P2(0,-D2+.03); prim(tri, c2, px,0,pz,{ry}); }   // 뒤판
    const door=geo_("tnD",()=>{ const sh=new THREE.Shape(); sh.moveTo(-.5,0); sh.lineTo(.5,0); sh.lineTo(0,1.0); sh.lineTo(-.5,0); const g=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}); return g; });
    { const [px,pz]=P2(0,D2-.06); prim(door, 0x5a3d2e, px,.01,pz,{ry}); }   // 어두운 문 안쪽
    { const [px,pz]=P2(.42,D2+.05); prim(geo_("tnF",()=>{ const sh=new THREE.Shape(); sh.moveTo(0,0); sh.lineTo(.5,0); sh.lineTo(0,1.05); sh.lineTo(0,0); return new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false}); }), c1, px,.01,pz,{ry:ry+.9}); }   // 열어 젖힌 문 자락
    [-1,1].forEach(e=>{ const [px,pz]=P2(0,e*(D2+.12)); prim(geo_("tnP",()=>new THREE.CylinderGeometry(.04,.04,1,6)), 0x8a5a34, px,(H+.12)/2,pz,{sy:H+.12}); prim(geo_("tnK",()=>new THREE.SphereGeometry(.07,8,6)), 0xffd23f, px,H+.14,pz); });   // 앞뒤 막대
    { const [px,pz]=P2(0,0); prim(geo_("tnB",()=>new THREE.CylinderGeometry(.035,.035,1,6)), 0x8a5a34, px,H+.02,pz,{ry, rx:Math.PI/2, sz:1, sy:2*D2+.3}); }   // 꼭대기 막대
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ const [kx,kz]=P2(a*(W2+.45),b*(D2-.2)), [tx2,tz2]=P2(a*W2*.55,b*(D2-.2)), dx=tx2-kx, dz=tz2-kz, L=Math.hypot(dx,dz), hy=H*.45, len=Math.hypot(L,hy);
      prim(geo_("tnG",()=>new THREE.CylinderGeometry(.012,.012,1,4)), 0xfff6e6, (kx+tx2)/2,hy/2,(kz+tz2)/2,{ry:Math.atan2(dx,dz), rx:Math.atan2(L,hy), sy:len}); prim(geo_("tnPg",()=>new THREE.BoxGeometry(.06,.18,.06)), 0x7a4f2c, kx,.05,kz); });   // 받침줄 · 말뚝
    { const [px,pz]=P2(0,D2+.45); prim(geo_("tnM",()=>new THREE.BoxGeometry(1,.03,.6)), 0xffffff, px,.02,pz,{ry, flat:1}); } }
  const TREES=[];   /* (v576) 심은 나무 자리 (검사용) */
  function clouds(){ for(let i=0;i<9;i++){ const a=i/9*6.283+.5, d=(MAP.farR?MAP.farR-30:104)+rnd()*30; kk("nature",i%2?"cloud_big":"cloud_small",Math.cos(a)*d,Math.sin(a)*d-18,{s:2.2+rnd()*1.6,y:9+rnd()*5,ry:rnd()*6,chunk:"far",cast:false}); } }
  /* (v536) 길 = 곡선을 짧은 판으로 (색마다 한 덩어리) · 테두리 한 줄 */
  const ROAD=0xe6d6b0, ROADE=0xc4ab7e, LANE=0xdcbf86, LANEE=0xbf9f6a, ASPH=0x6b7280, ASPHE=0xe9e3d6;
  function roadP(P,w,col,edge){ const UPL=geo_("upl",()=>{ const g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); return g; }), UCI=geo_("uci",()=>{ const g=new THREE.CircleGeometry(.5,18); g.rotateX(-Math.PI/2); return g; });
    const Q=MAP.cr(P,8); for(let i=1;i<Q.length;i++){ const a=Q[i-1], b=Q[i], L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(L<1e-3) continue; const ry=Math.atan2(b[0]-a[0],b[1]-a[1]), mx=(a[0]+b[0])/2, mz=(a[1]+b[1])/2;
      const AS=col===ASPH, yE=AS?.004:.003, yC=AS?.018:.011;   /* 흙길은 아스팔트보다 아래 (흙길이 큰길에서 시작하는 곳이 깨지던 것 — 사용자 사진 2) */   /* (v613) 새 섬: 가장자리와 길 높이 차를 넓힘 — 길끼리 만나는 곳에서 밝은 테두리가 아스팔트를 뚫고 깨져 보이던 것 */
      prim(UPL, edge, mx,yE,mz,{ry, sx:w+.34, sz:L+.02, flat:1}); prim(UPL, col, mx,yC,mz,{ry, sx:w, sz:L+.02, flat:1}); paved.push([a[0],a[1],b[0],b[1],w/2]); }
    Q.forEach((p,i)=>{ if(col!==ASPH && i%2 && i!==Q.length-1) return; prim(UCI, edge, p[0],col===ASPH?.0035:.0025,p[1],{sx:w+.34,sz:w+.34,flat:1}); prim(UCI, col, p[0],col===ASPH?.0175:.0105,p[1],{sx:w,sz:w,flat:1}); }); return Q; }
  /* 이름 있는 길 입구 — 나무 아치 + 이름판 (잠긴 길 = 🚧 공사 중 울타리) */
  function signTex(txt, bg, w){ const c=document.createElement("canvas"); c.width=w||512; c.height=128; const g=c.getContext("2d"); g.fillStyle=bg||"#fffdf7"; g.strokeStyle="#3b2433"; g.lineWidth=10;
    g.beginPath(); g.roundRect ? g.roundRect(8,10,c.width-16,108,54) : g.rect(8,10,c.width-16,108); g.fill(); g.stroke(); g.fillStyle="#3b2433"; g.font="bold 58px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(txt,c.width/2,68);
    const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return t; }
  function arch(h, i, open){ const C=MAP.curve(h.p), A=MAP.at(C.Q,C.L,Math.max(1.2,h.s0-2.3)), nx=-A.tz, nz=A.tx, ry=Math.atan2(-nz,nx);   /* (v757) 버그: 들보·울타리 가로대가 기둥 줄과 90° 어긋나 있었음(길 따라 누움) → 기둥에서 기둥으로 */
    if(open){ [-1,1].forEach(sd=>{ prim(geo_("arP",()=>new THREE.CylinderGeometry(.09,.11,2.5,8)), 0x99563a, A.x+nx*sd*1.25,1.25,A.z+nz*sd*1.25); prim(geo_("arS",()=>new THREE.BoxGeometry(.4,.3,.4)), 0xa7abb1, A.x+nx*sd*1.25,.15,A.z+nz*sd*1.25,{ry}); cols.push([A.x+nx*sd*1.25+OX, A.z+nz*sd*1.25+OZ, .2]); });
      prim(geo_("arB",()=>new THREE.BoxGeometry(2.9,.16,.16)), 0x99563a, A.x,2.45,A.z,{ry});
      const T={blossom:0xffb7d0, sun:0xffd23f, palm:0x5cc46a, clover:0x7be39a, maple:0xff8a4a, star:0xc7a6ff}[h.tree]||0xffd23f;
      for(let k=-3;k<=3;k++){ prim(geo_("arF",()=>new THREE.IcosahedronGeometry(.17,0)), k%2?T:0xffffff, A.x+nx*k*.4,2.6,A.z+nz*k*.4); } }
    else { for(let k=-2;k<=2;k++){ prim(geo_("fcP",()=>new THREE.BoxGeometry(.12,.8,.12)), 0xfff1c4, A.x+nx*k*.6,.4,A.z+nz*k*.6); cols.push([A.x+nx*k*.6+OX, A.z+nz*k*.6+OZ, .45]); }
      [.25,.6].forEach(y=>prim(geo_("fcR",()=>new THREE.BoxGeometry(2.6,.12,.06)), 0xff9a3d, A.x,y,A.z,{ry})); kk("isle","resource_lumber",A.x+A.tx*1.6,A.z+A.tz*1.6,{s:1.2,chunk:"m"}); }
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:signTex((open?"":"🚧 ")+h.ic+" "+h.id+" "+h.nm, open?"#fffdf7":"#ffd23f"), depthWrite:false})); sp.scale.set(3.0,.75,1); sp.position.set(A.x+OX, open?3.2:1.7, A.z+OZ); sp.renderOrder=2; G.add(sp); SIGNS.push(sp);
    return A; }
  /* 동네 나무 — 길마다 색 (🌸 벚꽃 · 🌻 해바라기 · 🌊 야자 · 🍀 클로버 · 🍁 단풍 · ⭐ 별빛) · 땅 뒤 마당 쪽 */
  function laneTrees(h){ const C=MAP.curve(h.p), end=C.L[C.L.length-1];
    /* (v767) 사용자 「모순적인 부분들도 찾아서」 — 눈이 쌓였는데 벚꽃·단풍·해바라기·야자가 한창 색이던 것 → 겨울에만 서리 낀 옅은 색 (동네마다 색은 남김) */
    const WN=isWinter(), FRO=new THREE.Color(0xf3f7ff), wc=c=>WN?new THREE.Color(c).lerp(FRO,.55).getHex():c;
    const ok=(x,z,r)=>MAP.inside(x,z,1.2) && !onPave(x,z,.7) && !water(x,z) && !busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br+(r||0)-.9) && !lots.some(L=>Math.abs(L.x-x)<1.5 && Math.abs(L.z-z)<1.5);
    if(h.tree==="sun"){ for(let s=h.s0-1; s<end; s+=1.35){ const A=MAP.at(C.Q,C.L,s); [-1,1].forEach(sd=>{ const x=A.x-A.tz*sd*4.15, z=A.z+A.tx*sd*4.15; if(!ok(x,z)) return;
        prim(geo_("snS",()=>new THREE.CylinderGeometry(.04,.05,1.1,5)), 0x4fa34a, x,.55,z); prim(geo_("snF",()=>new THREE.CylinderGeometry(.24,.24,.06,10)), wc(0xffc21a), x,1.12,z,{rx:1.2, ry:Math.atan2(A.tx,A.tz)}); prim(geo_("snC",()=>new THREE.CylinderGeometry(.11,.11,.08,8)), 0x8a5a34, x,1.13,z,{rx:1.2, ry:Math.atan2(A.tx,A.tz)}); }); } return; }
    /* (v536) 가로수 — 땅 사이 틈 길가 (집 뒤에 두면 집에서 나올 때 카메라를 가림) · 등과 번갈아 */
    const SP=[]; for(let k=-1;k<MAP.PER;k++){ if(k>=0 && k%2===0 && k<MAP.PER-1) continue; SP.push([h.s0+(k+.5)*MAP.GAP, (k+1)%4<2?1:-1]); SP.push([h.s0+(k+.5)*MAP.GAP, (k+1)%4<2?-1:1]); }
    SP.forEach(([s,sd])=>{ if(s<.8 || s>end) return; const A=MAP.at(C.Q,C.L,s); { const x=A.x-A.tz*sd*1.6, z=A.z+A.tx*sd*1.6; if(!MAP.inside(x,z,1) || water(x,z)) return; cols.push([x+OX,z+OZ,.3]);
        if(h.tree==="palm"){ const lean=.25; prim(geo_("pmT",()=>new THREE.CylinderGeometry(.1,.16,2.6,7)), 0xb08050, x,1.3,z,{rz:lean}); const tx=x-Math.sin(lean)*1.3, ty=2.55;
          for(let k=0;k<6;k++) prim(geo_("pmL",()=>{ const g=new THREE.ConeGeometry(.22,1.5,4); g.translate(0,.75,0); return g; }), wc(k%2?0x3fae4a:0x5cc46a), tx,ty,z,{ry:k*1.05, rz:1.9}); return; }
        if(h.tree==="clover"){ [[0,0],[.5,.3],[-.4,.35]].forEach(([a,b],k)=>prim(geo_("clv",()=>new THREE.IcosahedronGeometry(.42,1)), wc(k?0x7be39a:0x5cc46a), x+a,.32,z+b,{sy:.55})); return; }
        const col=({blossom:[0xffb7d0,0xff8fb8,0xfff0f5], maple:[0xff8a4a,0xe8572a,0xffc061], star:[0xc7a6ff,0x8f63ef,0xfff3a8]}[h.tree]||[0x5cc46a,0x3f9a4a,0x7be39a]).map(wc);
        prim(geo_("ttr",()=>new THREE.CylinderGeometry(.12,.17,1.2,7)), 0x8a5a34, x,.6,z);
        [[0,1.55,0,.85],[.45,1.35,.2,.6],[-.4,1.4,-.25,.62],[.05,2.0,-.1,.55]].forEach(([a,y,b,r],k)=>prim(geo_("tb"+k,()=>new THREE.IcosahedronGeometry(r,1)), col[k%col.length===2&&k===3?2:k%2], x+a,y,z+b));
        if(h.tree==="star") prim(geo_("tst",()=>new THREE.OctahedronGeometry(.22)), 0xffe27a, x,2.75,z); } }); }
  let SIGNS=[];   /* (v539) 길 팻말·가게 간판 — 카메라 바로 앞이면 흐려짐 (화면을 가리지 않게) */
  /* ══ (v608 · 4단계) 🌾 텃밭 섬 「내 밭」 ══
     사용자(11-06): 「농장 섬 밭으로 하자 · 대신 애들이 가깝게 갈 수 있게」 → 아이마다 텃밭 섬에 한 자리(5×4 = 20칸) · 친구 밭과 줄지어 (서로 보임)
     · 작물·칸 수·자라는 시간 = 예전 마당 밭 그대로(plots · plotN) — 마당 밭은 꾸미기 공간으로 남고 밭만 이사
     · 자리 = 내 땅 기록(lot2)의 fd · 친구 밭 모습 = fc(칸마다 한 글자) · 빈 밭 = 눌러서 내 밭으로
     · 내 밭 = 마당 밭 그림(drawPlot)을 재료별로 합쳐 한 덩어리씩 (그리기 횟수 ↓) */
  const FC={carrot:"c", wheat:"w", potato:"p", tomato:"t", strawberry:"s", pumpkin:"k", corn:"o", watermelon:"m"}, FCOL={c:0xff8a2a, w:0xe8c35a, p:0xb88a52, t:0xe8402a, s:0xe83a4a, k:0xff8a1a, o:0xf5d33d, m:0x4fae5a};
  let FLD=null, FLDME=null, fieldKey="";
  const fCell=(F,i)=>{ const C=MAP.fields, col=i%C.cols, row=Math.floor(i/C.cols), u=(col-(C.cols-1)/2)*C.cell, v=((C.rows-1)/2-row)*C.cell, c=Math.cos(F.face), si=Math.sin(F.face); return [F.x+u*c+v*si, F.z-u*si+v*c]; };
  function myFd(){ const r=myHouse && myHouse.rec; if(r && r.fd!=null && r.fd!=="") return +r.fd; const v=store("hyeng_proto_ifd"); return (typeof v==="number" && MAP.fields && MAP.fields.slots[v]) ? v : null; }
  function fieldOwners(){ const M={}; lots.forEach(L=>{ if(L.owner && L.rec && L.rec.fd!=null && L.rec.fd!=="" && !L.me) M[+L.rec.fd]={n:L.rec.n||"친구", fc:String(L.rec.fc||"")}; }); return M; }
  function fieldCode(){ try{ return plots.slice(0,plotN).map(pl=>{ if(!pl.s) return "."; const k=FC[pl.s]||"c", st=plotStage(pl); return st==="ripe" ? k.toUpperCase() : st==="sprout" ? "1" : k; }).join(""); }catch(e){ return ""; } }
  function mergeByMat(root){ root.updateMatrixWorld(true); const B=new Map(), nm=new THREE.Matrix3(), v=new THREE.Vector3();
    root.traverse(m=>{ if(!m.isMesh || !m.geometry || !m.material) return; const mat=Array.isArray(m.material)?m.material[0]:m.material; (B.get(mat)||B.set(mat,[]).get(mat)).push(m); });
    const out=[]; B.forEach((L,mat)=>{ const P=[], Nn=[], U=[]; let hasUV=true; L.forEach(m=>{ if(!m.geometry.attributes.uv) hasUV=false; });
      L.forEach(m=>{ const g=m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, pa=g.attributes.position, na=g.attributes.normal, ua=g.attributes.uv; nm.getNormalMatrix(m.matrixWorld);
        const nk=na && na.normalized ? (na.array instanceof Int8Array ? 1/127 : na.array instanceof Int16Array ? 1/32767 : 1) : 1, uk=ua && ua.normalized ? (ua.array instanceof Uint16Array ? 1/65535 : ua.array instanceof Uint8Array ? 1/255 : 1) : 1;
        for(let i=0;i<pa.count;i++){ v.fromBufferAttribute(pa,i).applyMatrix4(m.matrixWorld); P.push(v.x,v.y,v.z); if(na){ v.set(na.getX(i)*nk,na.getY(i)*nk,na.getZ(i)*nk).applyMatrix3(nm).normalize(); Nn.push(v.x,v.y,v.z); } else Nn.push(0,1,0); if(hasUV) U.push(ua.getX(i)*uk, ua.getY(i)*uk); }
        if(g!==m.geometry) g.dispose(); });
      const geo=new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P,3)); geo.setAttribute("normal", new THREE.Float32BufferAttribute(Nn,3)); if(hasUV) geo.setAttribute("uv", new THREE.Float32BufferAttribute(U,2)); geo.computeBoundingSphere();
      const mm=new THREE.Mesh(geo, mat); mm.castShadow=false; mm.receiveShadow=true; out.push(mm); }); return out; }
  function myFieldDraw(){ if(!FLD || typeof plots==="undefined") return; if(FLDME){ FLD.remove(FLDME); FLDME.traverse(m=>{ if(m.isMesh) m.geometry.dispose(); }); FLDME=null; }
    const fd=myFd(); if(fd==null) return; const F=MAP.fields.slots[fd]; if(!F) return; const root=new THREE.Group(), n=Math.min(MAP.fields.cols*MAP.fields.rows, Math.max(plotN, Math.min(LAND_MAX, plotN+2)));
    for(let i=0;i<n;i++){ const [x,z]=fCell(F,i), P=new THREE.Group(); P.position.set(x+OX,0,z+OZ); P.rotation.y=F.face+Math.PI; root.add(P); try{ drawPlotIn(i, P); }catch(e){ console.warn("field", e); } }
    FLDME=new THREE.Group(); mergeByMat(root).forEach(m=>FLDME.add(m)); FLDME.userData.noFade=1; FLD.add(FLDME); fieldKey=fieldCode()+"|"+plotN; try{ dirty=true; }catch(e){} }
  function fieldsBuild(){ if(!MAP.fields) return; if(FLD){ G.remove(FLD); FLD.traverse(m=>{ if(m.isMesh && m.geometry) m.geometry.dispose(); }); FLDME=null; }
    FLD=new THREE.Group(); FLD.userData.noFade=1; FLD.userData.noSnow=1; G.add(FLD);   /* (v747b) 밭 작물은 눈 안 덮음 */ const own=fieldOwners(), mine=myFd(), C=MAP.fields, L=[], E=new THREE.Euler(), Q=new THREE.Quaternion(), V=new THREE.Vector3(), Sv=new THREE.Vector3(1,1,1);
    const put=(geo,col,x,y,z,ry,sx,sy,sz)=>{ E.set(0,ry||0,0); Q.setFromEuler(E); V.set(x+OX,y,z+OZ); Sv.set(sx||1,sy||1,sz||1); L.push({g:geo, col, m:new THREE.Matrix4().compose(V.clone(),Q.clone(),Sv.clone())}); };
    const BX=geo_("fbx",()=>new THREE.BoxGeometry(1,1,1)), SPh=geo_("fsp",()=>new THREE.SphereGeometry(.5,8,6)), CN=geo_("fcn",()=>new THREE.ConeGeometry(.5,1,6));
    SPOT.fields=[];
    C.slots.forEach(F=>{ const c=Math.cos(F.face), si=Math.sin(F.face), W2=C.cols*C.cell/2+.3, D2=C.rows*C.cell/2+.3, at=(u,v)=>[F.x+u*c+v*si, F.z-u*si+v*c], ow=own[F.id], me=F.id===mine;
      /* 나무 울타리 (앞 가운데는 열림) · 팻말 */
      [[0,-D2,W2*2,.1],[-W2,0,.1,D2*2],[W2,0,.1,D2*2],[-W2*.62,D2,W2*.76,.1],[W2*.62,D2,W2*.76,.1]].forEach(([u,v,w,d])=>{ const [x,z]=at(u,v); put(BX,0x9a6a40,x,.16,z,F.face,w,.12,d); put(BX,0xb98252,x,.32,z,F.face,w,.06,d); });
      [[-W2,-D2],[W2,-D2],[-W2,D2],[W2,D2],[-W2*.24,D2],[W2*.24,D2]].forEach(([u,v])=>{ const [x,z]=at(u,v); put(BX,0x7a4f2c,x,.25,z,0,.16,.5,.16); });
      const [px,pz]=at(-W2-.15,D2+.35); put(BX,0x7a4f2c,px,.45,pz,0,.1,.9,.1); put(BX,me?0xffd23f:ow?0xfff3d6:0xe8dcc0,px,.95,pz,F.face,.85,.42,.06);
      if(!ow && !me){ /* 빈 밭 = 풀 + 작은 돌 */ for(let i=0;i<4;i++){ const [x,z]=at(-1.4+i*.95,(i%2?-.6:.5)); put(SPh,0x9fd884,x,.06,z,0,.5,.12,.5); } }
      if(ow){ const fc=ow.fc; for(let i=0;i<Math.min(fc.length, C.cols*C.rows);i++){ const ch=fc[i], [x,z]=fCell(F,i); put(BX,0x6e4a2e,x,.04,z,F.face,.84,.07,.84); if(ch===".") continue;
          if(ch==="1"){ put(SPh,0x5dbb63,x,.12,z,0,.16,.1,.2); continue; } const k=ch.toLowerCase(), ripe=ch!==k; put(CN,0x5dbb63,x,.2,z,0,.26,ripe?.3:.36,.26); if(ripe) put(SPh,FCOL[k]||0xff8a2a,x,.38,z,0,.3,.26,.3); } }
      const lp=at(0,D2+.6); SPOT.fields.push({id:F.id, me, n:ow?ow.n:"", p:[px+OX,1.5,pz+OZ], c:[F.x+OX,F.z+OZ], door:[Math.floor(lp[0]+OX), Math.floor(lp[1]+OZ)], empty:!ow && !me}); });
    if(L.length){ const m=vcMerge(L, VCMF); m.castShadow=false; FLD.add(m); }   /* (v747b) 집과 따로 (집 지붕 = 눈 · 친구 밭 작물 = 그대로) */
    myFieldDraw(); }
  function fieldAt(x,z){ if(!MAP.fields) return null; const C=MAP.fields; for(const F of C.slots){ const dx=x-OX-F.x, dz=z-OZ-F.z, c=Math.cos(F.face), si=Math.sin(F.face), u=dx*c-dz*si, v=dx*si+dz*c;
      if(Math.abs(u)<=C.cols*C.cell/2+.25 && Math.abs(v)<=C.rows*C.cell/2+.25){ const col=Math.max(0,Math.min(C.cols-1,Math.round(u/C.cell+(C.cols-1)/2))), row=Math.max(0,Math.min(C.rows-1,Math.round((C.rows-1)/2-v/C.cell))); return {F, i:row*C.cols+col}; } } return null; }
  let fdT=null; function fieldDirty(){ if(!FLD || place!==PLC) return; clearTimeout(fdT); fdT=setTimeout(()=>{ myFieldDraw(); syncMine(); }, 120); }
  function fieldTick(){ if(!FLD || myFd()==null) return; const k=fieldCode()+"|"+plotN; if(k!==fieldKey) myFieldDraw(); }
  async function claimField(F){ const L=myHouse; if(!L){ toast("🏠 먼저 마을에 <b>내 집</b>이 있어야 밭을 받아요 — 📋 게시판에서 땅 고르기", 2600); return; }
    if(myFd()!=null){ toast("🌱 이미 내 밭이 있어요 — 빈 밭은 새 친구 자리예요", 2000); return; }
    ask("🌱 <b>여기를 내 밭으로 할까요?</b><br><small>마당 밭에 심어 둔 작물·칸 수 그대로 이사해요<br>(한 번 고르면 바꾸기 어려워요)</small>", async ()=>{
      try{ await loadLots(); }catch(e){} if(fieldOwners()[F.id]){ toast("😮 방금 친구가 먼저 골랐어요 — 다른 빈 밭을 골라요", 2200); fieldsBuild(); return; }
      store("hyeng_proto_ifd", F.id); const L2=myHouse||L; [L,L2].forEach(x=>{ if(x.rec) x.rec.fd=F.id; }); if(L2.rec && srvOk){ try{ await NET.patch(LOTP+"/"+L2.id, {fd:F.id, fc:fieldCode()}); L2.rec.fc=fieldCode(); }catch(e){} }   /* loadLots 뒤엔 myHouse 가 새 것 */
      fieldsBuild(); try{ drawLabels(); }catch(e){} try{ SND.pop && SND.pop(); }catch(e){} try{ act("yay"); }catch(e){} toast("🌱 내 밭이 생겼어요! 빈 칸을 눌러 씨앗을 심어요", 2400); try{ tEv("field"); }catch(e){} return true; }); }
  function goField(){ const fd=myFd(); if(fd==null){ const F=(SPOT.fields||[]).find(f=>f.empty); toast("🌾 텃밭 섬에서 <b>빈 밭</b>을 골라 내 밭으로 해요", 2400); if(F) walkTo(F.door[0],F.door[1]); return; }
    const f=SPOT.fields.find(f=>f.id===fd); if(f) walkTo(f.door[0],f.door[1]); }
  function fieldTap(x,z){ const h=fieldAt(x,z); if(!h) return false; const fd=myFd(), F=h.F, i=h.i;
    if(F.id===fd){ const [cx,cz]=fCell(F,i), gx=Math.floor(cx+OX), gz=Math.floor(cz+OZ);
      walkTo(gx,gz,()=>{ if(i<plotN){ try{ onPlot(i); }catch(e){ console.warn(e); } fieldDirty(); } else { try{ askLand(); }catch(e){} } }); return true; }
    const own=fieldOwners()[F.id]; if(own){ toast("🌱 <b>"+esc(own.n)+"</b>의 밭이에요 — 남의 작물은 못 거둬요", 1800); return true; }
    claimField(F); return true; }
  function build(){ try{ if(window.TPACK) TPACK.boot(); }catch(e){}   /* (v754 P6-4) 다 찬 다리는 짓기 전에 이어 둠 */
    if(G.userData.built) return; G.userData.built=1; SIGNS=[];
    const sea=new THREE.Mesh(new THREE.CircleGeometry(400,48), new THREE.MeshStandardMaterial({color:LIN(0x6cc0dc), roughness:.35})); sea.material.userData.noSnow=1; sea.rotation.x=-Math.PI/2; sea.position.set(OX,-0.76,OZ); sea.receiveShadow=true; G.add(sea); G.userData.sea=sea;
    /* (v536) 사용자: "마을은 이쁘게 다시 만들어 줘야 해" → 하나로 이어진 큰 섬 (ISLE_MAP 설계도) — 광장 · 굽은 돌길 · 시장 거리 · 숲속 호수 · 언덕 학교 · 곶 타워 · 산 아래 광산 · 풍차 밭 · 공원 · 이름 있는 동네 길 */
    const LK=LKD, Sx=MAP.spots; const C=land(MAP.island.cx,MAP.island.cz,Math.max(MAP.island.ax,MAP.island.az),MAP.island.s,[],true);
    /* (v607~) 새 섬 5판 — 둘레 섬 · 다리 · 부서진 다리 */
    const ISX=[]; (MAP.isles||[]).forEach(I=>{ const L_=land(I.cx,I.cz,I.R,I.s,I.lake?[LK]:[]); L_.k=I.k; ISX.push(L_); });
    (MAP.links||[]).forEach(b=>{ bridge(b[0],b[1],b[2],b[3],b[4]); const ux=(b[2]-b[0]), uz=(b[3]-b[1]), l=Math.hypot(ux,uz)||1; for(let t=0;t<=3;t+=.8){ busy.push([b[0]-ux/l*t,b[1]-uz/l*t,(b[4]||1.5)*.7+.8]); busy.push([b[2]+ux/l*t,b[3]+uz/l*t,(b[4]||1.5)*.7+.8]); } });
    (MAP.broken||[]).forEach(b=>{ const dx=b[2]-b[0], dz=b[3]-b[1]; [[0,.28],[.72,1]].forEach(([t0,t1])=>{ const B=new THREE.Group(); B.position.set(b[0]+dx*t0+OX,0,b[1]+dz*t0+OZ); B.rotation.y=Math.atan2(dx,dz); G.add(B); const L_=Math.hypot(dx,dz)*(t1-t0); for(let i=0;i<L_/.46;i++){ const pl=new THREE.Mesh(new THREE.BoxGeometry(1.5,.11,.42), MC(i%2?0x9a7a5a:0x7a5a40)); pl.position.set((i%3-1)*.05,.02-(i%5)*.01,i*.46+.2); pl.rotation.z=(i%4-1.5)*.04; B.add(pl); } }); });
    const HN=hoodCount();
    /* (v550) 🗺 구역 — 바닥 색(부드러운 모양) · 입구 문 + 이름판 · 🚧 빈 자리 팻말 */
    { (MAP.zones||[]).forEach(Z=>{ const P=Z.poly, cx=P.reduce((a,p)=>a+p[0],0)/P.length, cz=P.reduce((a,p)=>a+p[1],0)/P.length;
      /* (v576) 점검: 공사장 3곳에 기둥+「새 구역 준비 중」 팻말이 공사장(town-eco site)과 겹침(기둥이 글씨를 뚫음) → 팻말은 공사장 게이지판이 맡음 · 여기는 울타리 막기(아이가 울타리 위에 서던 것)만 */
      if(Z.free){ busy.push([cx,cz,7]); const R=3.25; for(let t=-R;t<=R+.01;t+=.5){ [[t,-R],[t,R],[-R,t],[R,t]].forEach(([u,v])=>cols.push([cx+u+OX,cz+v+OZ,.5,1]));   /* (v753) 4번째 1 = 울타리 → 문 봇이 안 뚫음 */ } SPOT["free_"+Z.k]=[cx+OX,1.6,cz+OZ]; return; }
      /* (v613) 새 섬: 구역 바닥 색 없음 — 반듯한 색 판이 땅을 가르는 것처럼 보이던 것 (구역 = 문·이름판으로) · (v753) 옛 섬 v4 구역 바닥 색 지움 */
      if(Z.gate){ const [gx,gz]=Z.gate; let L=Math.hypot(gx,gz)||1, fx=gx/L, fz=gz/L;   /* (v608) 다리 끝 문 = 다리 방향 (비스듬한 다리에서 문이 틀어져 기둥이 물에 섬) */
        (MAP.links||[]).forEach(b=>{ [[b[0],b[1]],[b[2],b[3]]].forEach(([ex,ez])=>{ if(Math.hypot(ex-gx,ez-gz)<4){ const dl=Math.hypot(b[2]-b[0],b[3]-b[1])||1; fx=(b[2]-b[0])/dl; fz=(b[3]-b[1])/dl; } }); });
        const px=-fz, pz=fx, W2=2.5;
        let NYG=false; try{ NYG=Z.k==="center" && !!(window.NYEAR && NYEAR.on()); }catch(e){}
        if(NYG) [-1,1].forEach(sd=>{ const x=gx+px*W2*sd, z=gz+pz*W2*sd; cols.push([x+OX,z+OZ,.3]); busy.push([x,z,.9]); });   /* (v779) 새해 동안 도심 문 = 기와 문 (town-newyear.js 가 같은 자리에 그림) */
        else if(window.BLD && !BLD.off()){   /* (v757) 🏠 마을 건물과 같은 나무 문 — 돌 받침 · 나무 기둥 · 작은 기와 지붕 (구역마다 지붕 색) */
          const TB=0x99563a, TB2=0x7c432d, RC={lake:0x3f7fc0,park:0x7a5ab0,farm:0xc98a3a,adv:0x5d7a94,campus:0x4a8fd6}[Z.k]||0xd2574b, bry=Math.atan2(-pz,px);
          [-1,1].forEach(sd=>{ const x=gx+px*W2*sd, z=gz+pz*W2*sd; prim(geo_("gtS",()=>new THREE.BoxGeometry(.58,.42,.58)), 0xa7abb1, x,.21,z,{ry:bry}); prim(geo_("gtS2",()=>new THREE.BoxGeometry(.46,.14,.46)), 0xbcbfc2, x,.48,z,{ry:bry}); prim(geo_("gtP",()=>new THREE.BoxGeometry(.28,2.7,.28)), TB, x,1.4,z,{ry:bry});
            prim(geo_("gtD"+sd,()=>{ const g=new THREE.BoxGeometry(.13,.8,.13); g.rotateZ(sd*.75); return g; }), TB2, x-px*.36*sd,2.28,z-pz*.36*sd,{ry:bry}); prim(geo_("gtL",()=>new THREE.BoxGeometry(.2,.28,.2)), 0xffe9a0, x+fx*.28,1.75,z+fz*.28,{ry:bry}); prim(geo_("gtL2",()=>new THREE.BoxGeometry(.26,.06,.26)), 0x4a3a44, x+fx*.28,1.92,z+fz*.28,{ry:bry}); prim(geo_("gtL2",()=>new THREE.BoxGeometry(.26,.06,.26)), 0x4a3a44, x+fx*.28,1.58,z+fz*.28,{ry:bry});
            cols.push([x+OX,z+OZ,.3]); busy.push([x,z,.9]); });
          prim(geo_("gtB",()=>new THREE.BoxGeometry(5.7,.24,.24)), TB, gx,2.66,gz,{ry:bry}); prim(geo_("gtB2",()=>new THREE.BoxGeometry(5.0,.12,.16)), TB2, gx,2.44,gz,{ry:bry});
          [-1,1].forEach(q=>{ for(let i=0;i<3;i++) prim(geo_("gtR"+q+i,()=>{ const g=new THREE.BoxGeometry(6.2-i*.02,.075,.27); g.translate(0,.05*(i%2),q*(.12+i*.21)); g.rotateX(q*.62); return g; }), i%2?RC:BLD.sh(RC,-.1), gx,3.2,gz,{ry:bry}); }); prim(geo_("gtT",()=>{ const g=new THREE.BoxGeometry(6.26,.13,.13); g.rotateX(Math.PI/4); return g; }), BLD.sh(RC,-.22), gx,3.24,gz,{ry:bry});
          [-1,1].forEach(sd=>prim(geo_("gball",()=>new THREE.SphereGeometry(.2,10,8)), 0xf2b92e, gx+px*3.12*sd,3.3,gz+pz*3.12*sd,{sx:.7,sy:.7,sz:.7}));
        } else {
        [-1,1].forEach(sd=>{ const x=gx+px*W2*sd, z=gz+pz*W2*sd; prim(geo_("gpost",()=>new THREE.CylinderGeometry(.13,.15,2.8,10)), 0xfffdf7, x,1.4,z); prim(geo_("gball",()=>new THREE.SphereGeometry(.2,10,8)), 0xffd23f, x,2.9,z); cols.push([x+OX,z+OZ,.3]); busy.push([x,z,.9]); });
        prim(geo_("gbeam",()=>new THREE.BoxGeometry(5.5,.26,.26)), Z.k==="lake"?0x2f86c4:0xc94545, gx,2.62,gz,{ry:Math.atan2(-pz,px)}); }
        /* (v749) 🕹 오락실 문 — 사용자: 오락실 다듬기 · 들보 아래 네온 「오락실」 판(앞뒤 · 밤에도 빛남) + 안에 있는 게임 그림 줄 → 다리를 건너오면서 「여기가 오락실」 */
        if(Z.k==="park"){ const bry=Math.atan2(-pz,px); prim(geo_("gfB2",()=>new THREE.BoxGeometry(3.2,.9,.12)), 0x2a1d5c, gx,2.06,gz,{ry:bry}); [-1,1].forEach(sd=>prim(geo_("gfR",()=>new THREE.CylinderGeometry(.018,.018,.34,5)), 0xe8d2a6, gx+px*1.35*sd,2.45,gz+pz*1.35*sd));
          const c=document.createElement("canvas"); c.width=512; c.height=144; const g2=c.getContext("2d"); g2.fillStyle="#1d1442"; g2.fillRect(0,0,512,144);
          g2.strokeStyle="#ff5ce1"; g2.lineWidth=9; g2.shadowColor="#ff5ce1"; g2.shadowBlur=16; g2.strokeRect(10,10,492,124); g2.shadowBlur=0;
          g2.textAlign="center"; g2.textBaseline="middle"; g2.font="900 62px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.shadowColor="#ffd23f"; g2.shadowBlur=18; g2.fillStyle="#fff3a8"; g2.fillText("🕹 오락실",256,58); g2.shadowBlur=0;
          g2.font="30px 'Apple Color Emoji','Noto Color Emoji',sans-serif"; g2.fillText("💦 🟦 🃏 🎨 🍉 🔴 🎳",256,110);
          const tx=new THREE.CanvasTexture(c); tx.encoding=THREE.sRGBEncoding; const mat=new THREE.MeshBasicMaterial({map:tx, toneMapped:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-4});
          [0,Math.PI].forEach(t=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(3.05,.86), mat), fr=bry+t; m.position.set(gx+Math.sin(fr)*.065+OX,2.06,gz+Math.cos(fr)*.065+OZ); m.rotation.y=fr; m.name="arcSign"; G.add(m); });
          SPOT.parkGate=[gx+OX,2.06,gz+OZ]; }
        /* (v746) 🎣 호수 섬 문 = 낚시 문 — 파란 들보 · 매달린 「낚시터」 나무판(앞뒤 · 위 이름판 「🎣 호수 섬」과 이어 읽힘) · 부표 줄 */
        if(Z.k==="lake"){ const bry=Math.atan2(-pz,px); prim(geo_("gfB",()=>new THREE.BoxGeometry(2.9,.66,.1)), 0xc48a58, gx,2.08,gz,{ry:bry}); [-1,1].forEach(sd=>prim(geo_("gfR",()=>new THREE.CylinderGeometry(.018,.018,.34,5)), 0xe8d2a6, gx+px*1.25*sd,2.45,gz+pz*1.25*sd));
          const c=document.createElement("canvas"); c.width=512; c.height=118; const g2=c.getContext("2d"); g2.fillStyle="#fff6e0"; g2.fillRect(0,0,512,118); g2.strokeStyle="#8a5a34"; g2.lineWidth=10; g2.strokeRect(5,5,502,108);
          g2.fillStyle="#2b7fc4"; g2.beginPath(); g2.ellipse(70,59,34,19,0,0,6.283); g2.fill(); g2.beginPath(); g2.moveTo(100,59); g2.lineTo(128,38); g2.lineTo(128,80); g2.closePath(); g2.fill(); g2.fillStyle="#fff"; g2.beginPath(); g2.arc(56,53,6,0,6.283); g2.fill();
          g2.fillStyle="#3b2433"; g2.textAlign="center"; g2.textBaseline="middle"; g2.font="900 60px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText("낚시터",320,62);
          const tx=new THREE.CanvasTexture(c); tx.encoding=THREE.sRGBEncoding; const mat=new THREE.MeshStandardMaterial({map:tx, roughness:.9, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-4});
          [0,Math.PI].forEach(t=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(2.8,.62), mat), fr=bry+t; m.position.set(gx+Math.sin(fr)*.056+OX,2.08,gz+Math.cos(fr)*.056+OZ); m.rotation.y=fr; G.add(m); });
          for(let i=0;i<7;i++){ const t=-1+i/3, x=gx+px*2.3*t, z=gz+pz*2.3*t, y=2.42-(1-t*t)*.18; prim(geo_("gfF",()=>new THREE.SphereGeometry(.09,10,8)), i%2?0xfffdf7:0xff4d4d, x,y,z); } }
        const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:signTex(Z.nm, "#"+new THREE.Color(Z.c).lerp(new THREE.Color(0xffffff),.35).getHexString(), 512), depthWrite:false})); sp.scale.set(3.4,.85,1); sp.position.set(gx+OX,NYG?5.05:window.BLD && !BLD.off()?4.0:3.25,gz+OZ);   /* (v757) 기와 지붕이 이름판을 반쯤 가리던 것 */ sp.renderOrder=2; G.add(sp); SIGNS.push(sp); } });
    }
    /* 🎓 캠퍼스 마당 (학교·도서관·박물관이 봄) */
    if(Sx.campus){ disc(Sx.campus[0],Sx.campus[1],5.6,STONE); roadP([MAP.roads.school.p[MAP.roads.school.p.length-1], Sx.campus], 2.2, ROAD, ROADE); }
    // 길
    disc(0,0,MAP.plaza.r,STONE);
    const JUNC=[]; Object.entries(MAP.roads).forEach(([k,r])=>{ if(r.asph){ JUNC.push([r.p[0][0],r.p[0][1],k], [r.p[r.p.length-1][0],r.p[r.p.length-1][1],k]); } }); ((MAP.city||{}).cross||[]).forEach(c=>JUNC.push([c[0],c[1],"*"])); JUNC.push([0,0,"*"]);
    /* (v615) 사용자: 「안 이어지게 만들어야 해?」 — 길 끝이 다리 발판 앞에서 끊겨 풀밭이 비던 것 → 가까운(9칸) 다리 발판까지 길을 늘림 */
    const ROADS2={}; Object.entries(MAP.roads).forEach(([k,r])=>{ const p=r.p.map(q=>q.slice()); [0,1].forEach(e=>{ const q=e?p[p.length-1]:p[0]; let best=null, bd=9; LANDS.forEach(Lp=>{ const d=Math.hypot(Lp[0]-q[0],Lp[1]-q[1]); if(d<bd){ bd=d; best=Lp; } }); if(best && bd>.4){ if(e) p.push(best.slice()); else p.unshift(best.slice()); } }); ROADS2[k]=Object.assign({}, r, {p}); });
    Object.entries(ROADS2).forEach(([k,r])=>{ if(r.lane){ roadP(r.p, r.w, LANE, LANEE); return; } if(!r.asph){ roadP(r.p, r.w, ROAD, ROADE); return; } const Q=roadP(r.p, r.w, ASPH, ASPHE);   /* (v607~) 큰길 = 회색 아스팔트 + 노란 점선 + 넓은 인도 */
      const DSH=geo_("dash",()=>{ const g=new THREE.PlaneGeometry(.14,.9); g.rotateX(-Math.PI/2); return g; }); const L_=MAP.arc(Q); for(let s=1.2;s<L_[L_.length-1]-1;s+=2.2){ const A=MAP.at(Q,L_,s); if(JUNC.some(j=>j[2]!==k && Math.hypot(j[0]-A.x,j[1]-A.z)<(j[2]==="*"&&j[0]===0&&j[1]===0?9:3.2))) continue;   /* (v613) 길 만나는 곳엔 점선 X */
        prim(DSH, 0xffd85a, A.x,.024,A.z,{ry:Math.atan2(A.tx,A.tz), flat:1}); } });
    MAP.hoods.forEach((h,i)=>{ if(i<HN) roadP(h.p, 1.5, LANE, LANEE); else { const Q=MAP.cr(h.p,8); const UPL=geo_("upl",()=>null); for(let j=1;j<Q.length;j++){ const a=Q[j-1], b=Q[j], L=Math.hypot(b[0]-a[0],b[1]-a[1]); if(j%2) prim(UPL, 0xd4bd8a, (a[0]+b[0])/2,.006,(a[1]+b[1])/2,{ry:Math.atan2(b[0]-a[0],b[1]-a[1]), sx:1.2, sz:L*.9, flat:1}); paved.push([a[0],a[1],b[0],b[1],.75]); }
        MAP.hoodLots(h,i).forEach(L=>busy.push([L.x,L.z,1.4])); } });   /* 잠긴 길도 자리는 비워 둠 (나무 X) */
    // ⛲ 광장 — 큰 분수 · 벤치 · 가로등
    { const st=0xcfc8b8, k=1.3; mesh(new THREE.CylinderGeometry(1.45*k,1.55*k,.45,18), st, 0,.22,0); mesh(new THREE.CylinderGeometry(1.3*k,1.3*k,.1,28), 0x5cc4e8, 0,.43,0,{nocast:1}); mesh(new THREE.CylinderGeometry(.2,.27,1.3,10), st, 0,.95,0);
      mesh(new THREE.CylinderGeometry(.62,.44,.2,14), st, 0,1.6,0); mesh(new THREE.CylinderGeometry(.54,.54,.06,16), 0x7fd3ea, 0,1.7,0,{nocast:1}); mesh(new THREE.SphereGeometry(.22,10,8), 0xbfeaff, 0,1.92,0,{nocast:1}); cols.push([OX,OZ,1.95*k]); SPOT.fountain=[OX,1.2,OZ]; }
    [-112,-67,22,67,112,157,-157].forEach(d=>{ const a=d*Math.PI/180, x=Math.cos(a)*5.35, z=Math.sin(a)*5.35; if(!onPave(x,z,.3)) kk("city","streetlight",x,z,{s:1,chunk:"m",col:.2}); });
    [[-150,3.6],[135,3.6],[-30,3.6]].forEach(([d,r])=>{ const a=d*Math.PI/180; kk("city","bench",Math.cos(a)*r,Math.sin(a)*r,{s:.9,ry:-a-Math.PI/2,chunk:"m",col:.45}); });
    /* (v749) 🪧 광장 이정표 — 사용자: 오락실 다듬기 · 광장에서는 멀리 있는 🕹 오락실(놀이 섬)이 안 보임(안개) → 화살표 판(오락실 = 금색 맨 위) · 누르면 HY폰 지도(걸어가기·기차) */
    { const ZS=["park","lake","adv","farm"].map(k=>(MAP.zones||[]).find(z=>z.k===k && z.gate)).filter(Boolean);
      const onRoad=(x,z,m)=>paved.some(p=>{ if(p.length!==5) return false; const [ax,az,bx,bz,w]=p, dx=bx-ax, dz=bz-az, L2=dx*dx+dz*dz||1, t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2)); return Math.hypot(x-ax-dx*t,z-az-dz*t)<w+(m||0); });   /* 광장 돌바닥(원)은 괜찮음 · 길 위만 피함 */
      const far_=(x,z)=>Math.hypot(x-Sx.board[0],z-Sx.board[1])>2.2 && (!Sx.goal || Math.hypot(x-Sx.goal[0],z-Sx.goal[1])>2.2) && !LAMPS.some(l=>Math.hypot(l[0]-x,l[1]-z)<1.4);
      let at=null; for(const r of [6.5,6.0,7.0]){ for(let d=0; d<=80 && !at; d+=8) for(const sg of [-1,1]){ const A=(-12+sg*d)*Math.PI/180, x=Math.cos(A)*r, z=Math.sin(A)*r; if(!onRoad(x,z,.5) && far_(x,z)){ at=[x,z]; break; } } if(at) break; }   /* 놀이 섬 쪽(동쪽)부터 */
      if(at && ZS.length){ const [sx,sz]=at; /* (v786) 이름 sgP → sgpP: 낚시터 팻말 둘이 같은 이름을 써서 1.4m 말뚝 대신 이 3m 기둥이 꽂혀 글자를 가렸음 */ prim(geo_("sgpP",()=>new THREE.CylinderGeometry(.09,.11,3.0,8)), 0x8a5a34, sx,1.5,sz); prim(geo_("sgpB",()=>new THREE.SphereGeometry(.16,10,8)), 0xffd23f, sx,3.08,sz); cols.push([sx+OX,sz+OZ,.35]); busy.push([sx,sz,1.1]);
        const tex=(t, gold, left)=>{ const c=document.createElement("canvas"); c.width=448; c.height=104; const g2=c.getContext("2d"), L=left?1:0, x0=L?52:8, x1=L?440:396;
          g2.beginPath(); if(L){ g2.moveTo(8,52); g2.lineTo(52,8); g2.lineTo(440,8); g2.lineTo(440,96); g2.lineTo(52,96); } else { g2.moveTo(8,8); g2.lineTo(396,8); g2.lineTo(440,52); g2.lineTo(396,96); g2.lineTo(8,96); } g2.closePath();
          g2.fillStyle=gold?"#ffd23f":"#fff6e0"; g2.fill(); g2.lineWidth=8; g2.strokeStyle=gold?"#7a4a00":"#8a5a34"; g2.stroke();
          g2.fillStyle="#3b2433"; g2.textAlign="center"; g2.textBaseline="middle"; g2.font="900 "+(gold?50:44)+"px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText(t,(x0+x1)/2,56);
          const T=new THREE.CanvasTexture(c); T.encoding=THREE.sRGBEncoding; return T; };
        ZS.forEach((Z,i)=>{ const gold=Z.k==="park", t=gold ? "🕹 오락실 · 놀이 섬" : Z.nm, a=Math.atan2(Z.gate[0]-sx, Z.gate[1]-sz), ry=a-Math.PI/2, y=2.62-i*.46-(i?.08:0);   /* 판의 +x 가 그 섬 쪽 */
          [[0,false],[Math.PI,true]].forEach(([t2,left])=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(gold?2.3:1.6,gold?.56:.38), new THREE.MeshStandardMaterial({map:tex(t,gold,left), roughness:.85, side:THREE.FrontSide, alphaTest:.5}));
            const fr=ry+t2; m.position.set(sx+OX+Math.sin(fr)*.06+Math.sin(a)*(gold?1.24:.9), y, sz+OZ+Math.cos(fr)*.06+Math.cos(a)*(gold?1.24:.9)); m.rotation.y=fr; m.castShadow=false; m.name="sgBoard_"+Z.k; G.add(m); }); });
        SPOT.sgpost=[sx+OX,3.45,sz+OZ]; } }
    // 📋 게시판 (땅 고르기)
    { const [bx,bz]=Sx.board; const b=new THREE.Group(); b.position.set(bx+OX,0,bz+OZ); b.rotation.y=Math.PI*.25; const W_=MC(0x9a6a40); [-.55,.55].forEach(x=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(.1,1.3,.1),W_); p.position.set(x,.65,0); b.add(p); });
      const bd=new THREE.Mesh(new THREE.BoxGeometry(1.4,.85,.08),MC(0xc9925c)); bd.position.y=1.05; b.add(bd); [[-.3,1.15,0xfff3d6],[.25,1.0,0xdff3d6],[-.2,.88,0xffd9e6]].forEach(([x,y,c])=>{ const pp=new THREE.Mesh(new THREE.BoxGeometry(.38,.3,.02),MC(c)); pp.position.set(x,y,.05); b.add(pp); });
      b.traverse(m=>{ if(m.isMesh){ m.castShadow=true; } }); G.add(b); cols.push([bx+OX,bz+OZ,.5]); SPOT.board=[bx+OX,1.9,bz+OZ]; busy.push([bx,bz,1.2]); }
    /* (v571) 사용자: 「상점들 … 조금 더 이쁘게 · 차이점이 없어」 — 가게마다 지붕 위 큰 상징물 + 문 옆 소품 + 가게 색 차양
       로컬 좌표: +z = 길(앞) · x = 옆 · 지붕 ≈ 3.3 */
    /* (v589) 사용자: 「버섯 집은 이렇게 나올 수 있는데 왜 상점들은 모양이 다 똑같아? 위에 다는 거 말고는」 → 가게마다 파는 것이 멀리서도 보이는 건물
       🐟 통나무 오두막+큰 물고기 · 👕 쇼윈도 부티크+티셔츠 간판 · 🛒 유리 마트+큰 사과 · 💇 둥근 미용실+돔·이발소 기둥 · 🍦 아이스크림콘 · 🛋 통나무 창고+큰 의자 · 🐶 큰 개집+뼈다귀 · 📸 카메라
       앞(+z) = 길 쪽 · 문은 앞 가운데(사진관은 왼쪽) · 한 가게 = 한 덩어리(vcMerge) · 차양·문 옆 소품(shopDeco)은 그대로, 지붕 위 표시는 건물이 대신 */
    function shopBody(SH, x, z, nx, nz){ const k=SH[0], col=SH[3], L=[], E=new THREE.Euler(), Q=new THREE.Quaternion(), V=new THREE.Vector3(), Sv=new THREE.Vector3();
      const put=(geo,c,px,py,pz,o)=>{ o=o||{}; E.set(o.rx||0,o.ry||0,o.rz||0); Q.setFromEuler(E); V.set(px,py,pz); Sv.set(o.sx||1,o.sy||1,o.sz||1); L.push({g:geo, col:c, m:new THREE.Matrix4().compose(V.clone(),Q.clone(),Sv.clone())}); };
      const BX=(w,h,d,c,px,py,pz,o)=>put(new THREE.BoxGeometry(w,h,d),c,px,py+h/2,pz,o), CY=(rt,rb,h,c,px,py,pz,o,seg)=>put(new THREE.CylinderGeometry(rt,rb,h,seg||18),c,px,py+h/2,pz,o), SP=(r,c,px,py,pz,o)=>put(new THREE.SphereGeometry(r,16,12),c,px,py,pz,o);
      const gable=(w,d,h,c,py,ov)=>{ ov=ov||.2; const sh=new THREE.Shape(); sh.moveTo(-w/2-ov,0); sh.lineTo(0,h); sh.lineTo(w/2+ov,0); sh.lineTo(-w/2-ov,0); const g=new THREE.ExtrudeGeometry(sh,{depth:d+ov*2, bevelEnabled:false}); g.translate(0,0,-(d+ov*2)/2); put(g,c,0,py,0); };
      const door=(dx,c,h,w)=>{ BX(w||.62,h||1.05,.08,c||0x6a4430,dx||0,0,1.12); SP(.04,0xffd23f,(dx||0)+.2,(h||1.05)*.52,1.17); };
      const win=(px,py,pz,w,h,ry)=>{ BX(w+.1,h+.1,.06,0xffffff,px,py-.05,pz,{ry}); BX(w,h,.08,0xaee3ff,px,py,pz+.01,{ry}); };
      const D=1.1;   /* 앞면 z */
      /* (v757) 🏠 같은 부품으로 지은 몸 (town-bld.js) — 지붕 위 상징은 그대로 · ?bld=0 = 예전 모양 */
      if(window.BLD && !BLD.off()) try{ const K=BLD.kit((g,c,m)=>L.push({g, col:c, m}), {seed:11+k.charCodeAt(0)*7+k.length}); if(BLD.shop(k, K, col)){ const g=new THREE.Group(); g.position.set(x+OX,0,z+OZ); g.rotation.y=Math.atan2(-nx,-nz); g.userData.solo=1; g.add(BLD.ground(vcMerge(L))); const sm=BLD.signMesh(K.signs); if(sm) g.add(sm); G.add(g); try{ TOON.scan(g); }catch(e){} g.userData.shopK=k; return g; } }catch(e){ console.warn("bld", k, e); L.length=0; }
      if(k==="fish"){ BX(2.6,1.65,2.2,0xb98a5a,0,0,0); for(let j=0;j<7;j++) BX(.04,1.6,.02,0x8a5a34,-1.2+j*.4,0,D+.01); gable(2.6,2.2,1.0,0x3d6fb0,1.65,.22); BX(2.9,.12,.06,0xffffff,0,1.62,D+.24);
        SP(.62,0x5aa7ff,0,3.05,0,{sx:1.7,sy:.85,sz:.55}); put(new THREE.ConeGeometry(.45,.65,4),0x3d8be0,-1.2,3.05,0,{rz:Math.PI/2}); SP(.11,0xffffff,.7,3.2,.25); SP(.06,0x3b2433,.74,3.2,.3); CY(.05,.05,.45,0x8a8a96,0,2.55,0);
        win(.85,1.15,D+.02,.45,.4); door(-.15); put(new THREE.TorusGeometry(.24,.07,8,18),0xff5a5a,-.95,1.25,D+.06); put(new THREE.TorusGeometry(.24,.071,8,18),0xffffff,-.95,1.25,D+.065,{rz:Math.PI/4, sx:.98,sy:.98});
        CY(.22,.22,.3,0x8a5a34,1.15,0,D+.35,null,12); CY(.24,.24,.04,0xd9b07a,1.15,.3,D+.35,null,12); }
      else if(k==="clothes"){ BX(2.6,1.95,2.2,0xffd1e0,0,0,0); BX(2.8,.16,2.4,0xffffff,0,1.95,0); BX(2.6,.14,.1,col,0,2.11,D+.1);
        BX(1.25,1.1,.08,0xaee3ff,.55,.35,D+.02); BX(1.35,.08,.1,0xffffff,.55,1.45,D+.03); CY(.12,.15,.55,0xff9ac8,.35,.4,D-.1); SP(.11,0xf3d6c0,.35,1.07,D-.1); CY(.12,.15,.55,0x7fc8f8,.8,.4,D-.1); SP(.11,0xf3d6c0,.8,1.07,D-.1);
        door(-.75,0xb04a7a); BX(1.3,1.0,.14,col,0,2.32,0); BX(.42,.5,.14,col,-.82,2.62,0,{rz:.6}); BX(.42,.5,.14,col,.82,2.62,0,{rz:-.6}); BX(.5,.16,.15,0xffffff,0,3.25,0); }
      else if(k==="mart"){ BX(2.8,1.55,2.3,0xf6f6f2,0,0,0); BX(2.82,.22,2.32,0x5cc46a,0,1.25,0); BX(3.0,.12,2.5,0xffffff,0,1.55,0); BX(2.5,.95,.08,0xaee3ff,0,.12,D+.06); for(let j=-1;j<=1;j++) BX(.06,.95,.1,0xffffff,j*.62,.12,D+.08);
        door(0,0x3b8a3a,.95,.7); SP(.62,0xff4b4b,0,2.35,0,{sy:.92}); CY(.05,.05,.3,0x6a4430,0,2.9,0); SP(.2,0x5cc46a,.22,3.05,0,{sx:1.6,sy:.5,sz:.8,rz:-.4}); CY(.04,.04,.75,0x8a8a96,0,1.6,0);
        [[-1.05,0xff9a3d],[1.05,0x7fd36a]].forEach(([px,c])=>{ BX(.5,.28,.4,0xc48a58,px,0,D+.45); for(let q=0;q<3;q++) SP(.08,c,px-.13+q*.13,.34,D+.45); }); }
      else if(k==="hair"){ CY(1.2,1.25,1.75,0xf3d1ff,0,0,0,null,24); put(new THREE.SphereGeometry(1.3,24,12,0,Math.PI*2,0,Math.PI/2),0xff9ac8,0,1.72,0); CY(1.32,1.32,.12,0xffffff,0,1.68,0,null,24); SP(.18,0xffd23f,0,3.05,0);
        for(let j=0;j<7;j++) SP(.11,0xffffff,Math.cos(j/7*6.28)*1.05,2.15+Math.sin(j*1.3)*.1,Math.sin(j/7*6.28)*1.05,{sy:.5});
        door(0,0x9b5fc0); win(-.75,.95,.95,.38,.42,-.6); win(.75,.95,.95,.38,.42,.6);
        for(let q=0;q<6;q++) CY(.11,.11,.17,[0xff4b4b,0xffffff,0x5aa7ff][q%3],.98,.35+q*.17,.95,null,12); SP(.13,0xffffff,.98,1.4,.95);
        put(new THREE.TorusGeometry(.16,.05,8,16),0xc0c0cc,-.2,2.5,.95); put(new THREE.TorusGeometry(.16,.05,8,16),0xc0c0cc,.2,2.5,.95); BX(.07,.7,.05,0xc0c0cc,-.1,2.55,.95,{rz:-.35}); BX(.07,.7,.05,0xc0c0cc,.1,2.55,.95,{rz:.35}); }
      else if(k==="snack"){ put(new THREE.CylinderGeometry(1.15,.8,1.6,20),0xe8b46a,0,.8,0); for(let j=0;j<10;j++){ BX(.03,1.7,.03,0xc48a4a,Math.cos(j/10*6.28)*1.0,0,Math.sin(j/10*6.28)*1.0,{rz:.45,ry:-j/10*6.28}); }
        SP(1.3,0xffb6d1,0,2.05,0,{sy:.85}); for(let j=0;j<8;j++){ const a=j/8*6.28; SP(.26,0xffb6d1,Math.cos(a)*1.12,1.6,Math.sin(a)*1.12,{sy:1.3}); } SP(.85,0x9ff0d0,0,2.95,0,{sy:.85}); SP(.2,0xff4b4b,0,3.72,0); CY(.02,.02,.3,0x3b8a3a,.05,3.82,0,{rz:.4});
        for(let j=0;j<9;j++) BX(.12,.05,.05,[0xff4b4b,0xffd23f,0x5aa7ff][j%3],Math.cos(j*.7)*.8,2.5+Math.sin(j)*.3,Math.sin(j*.7)*.8+.3,{ry:j}); door(0,0xc94545,.95,.55); BX(.75,.08,.2,0xffffff,0,1.05,D-.05); }
      else if(k==="furn"){ BX(2.7,1.7,2.3,0xc98f5a,0,0,0); for(let j=0;j<6;j++) CY(.07,.07,2.72,0xa86e3e,0,.15+j*.28,D+.02,{rz:Math.PI/2},10); gable(2.7,2.3,1.05,0xc94545,1.7,.22); BX(.08,.9,.06,0xffffff,0,1.85,D+.27,{rz:.7}); BX(.08,.9,.06,0xffffff,0,1.85,D+.27,{rz:-.7});
        BX(1.1,1.15,.1,0x7a4a26,0,0,D+.04); BX(.5,1.1,.04,0x8a5a34,-.27,0,D+.1,{ry:.3}); BX(.5,1.1,.04,0x8a5a34,.27,0,D+.1,{ry:-.3});
        BX(1.3,.35,.75,col,0,2.85,0); BX(1.3,.65,.2,col,0,3.1,-.3); BX(.22,.5,.75,col,-.65,3.0,0); BX(.22,.5,.75,col,.65,3.0,0); CY(.04,.04,.35,0x8a8a96,0,2.5,0); }
      else if(k==="pet"){ BX(2.5,1.4,2.2,0xd9a066,0,0,0); const sh=new THREE.Shape(); sh.moveTo(-1.55,0); sh.lineTo(0,1.55); sh.lineTo(1.55,0); sh.lineTo(1.25,0); sh.lineTo(0,1.2); sh.lineTo(-1.25,0); sh.lineTo(-1.55,0); const rg=new THREE.ExtrudeGeometry(sh,{depth:2.6, bevelEnabled:false}); rg.translate(0,0,-1.3); put(rg,0xc94545,0,1.38,0);
        const ga=new THREE.Shape(); ga.moveTo(-1.25,0); ga.lineTo(0,1.2); ga.lineTo(1.25,0); ga.lineTo(-1.25,0); put(new THREE.ShapeGeometry(ga),0xd9a066,0,1.38,D+.01);
        const ar=new THREE.Shape(); ar.moveTo(-.38,0); ar.lineTo(-.38,.7); ar.absarc(0,.7,.38,Math.PI,0,true); ar.lineTo(.38,0); ar.lineTo(-.38,0); put(new THREE.ShapeGeometry(ar),0x3b2433,0,0,D+.02);
        CY(.1,.1,.75,0xffffff,0,1.85,D+.08,{rz:Math.PI/2}); [-.42,.42].forEach(o=>[-.09,.09].forEach(t2=>SP(.13,0xffffff,o,1.85+t2,D+.08))); [[-.85,.5],[-.65,.75],[.75,.45],[.9,.72]].forEach(([px,py])=>{ SP(.09,0x8a5a34,px,py,D+.02,{sz:.3}); }); BX(.5,.08,.35,0xff5a5a,1.0,0,D+.4); CY(.16,.13,.1,0x5aa7ff,1.0,.08,D+.4,null,12); }
      else if(k==="photo"){ BX(2.8,1.75,2.0,0x3b3b48,0,0,0); BX(2.82,.3,2.02,0xc0c0cc,0,1.75,0); BX(.8,.35,.6,0x3b3b48,-.7,2.05,0); BX(.5,.22,.08,0xfff6c4,-.7,2.13,.31); SP(.12,0xff4b4b,1.0,2.12,.5); BX(.9,.12,.5,0xc0c0cc,.6,2.05,0);
        CY(.82,.82,.35,0x2a2a33,.55,.95,D+.05,{rx:Math.PI/2},28); CY(.6,.6,.38,0x8ac8f0,.55,.95,D+.08,{rx:Math.PI/2},28); CY(.3,.3,.4,0x3b6fb0,.55,.95,D+.1,{rx:Math.PI/2},20); SP(.1,0xffffff,.4,1.12,D+.32);
        door(-.85,0x8a5a34,1.0,.55); BX(1.0,.1,.06,0xffd23f,-.85,1.2,D+.03); }
      else if(k==="rest"){ /* (v747) 🍳 Rosa 식당 — 크림 벽 · 분홍 지붕 · 지붕 위 큰 요리사 모자 · 창 2(식탁) · 굴뚝 */
        BX(2.7,1.75,2.3,0xfff1dc,0,0,0); BX(2.74,.34,2.34,col,0,0,0); gable(2.7,2.3,1.0,col,1.75,.24); BX(2.9,.12,.06,0xffffff,0,1.7,D+.24);
        BX(.34,.75,.34,0x9a6a40,.85,2.05,-.55); BX(.42,.1,.42,0x7a4f2c,.85,2.8,-.55);
        CY(.34,.38,.32,0xffffff,0,2.55,-.35); SP(.3,0xffffff,-.24,3.02,-.35); SP(.36,0xffffff,0,3.12,-.35); SP(.3,0xffffff,.24,3.02,-.35); SP(.24,0xffffff,0,3.38,-.35);
        win(-.82,.95,D+.02,.56,.48); win(.82,.95,D+.02,.56,.48); [-.82,.82].forEach(px=>{ BX(.36,.05,.05,0xff9ac8,px,.92,D+.08); SP(.07,0xff4b4b,px,1.04,D+.08); });
        door(0,0xc23a55,1.12,.66); CY(.27,.27,.05,0xffffff,0,1.37,D+.08,{rx:Math.PI/2},20); CY(.22,.22,.055,0xffd23f,0,1.37,D+.09,{rx:Math.PI/2},20); }
      else return null;
      const g=new THREE.Group(); g.position.set(x+OX,0,z+OZ); g.rotation.y=Math.atan2(-nx,-nz); g.userData.solo=1; const mm=vcMerge(L); g.add(mm); L.forEach(e=>e.g.dispose()); G.add(g); try{ TOON.scan(g); }catch(e){} g.userData.shopK=k; return g; }
    function shopDeco(SH, x, z, nx, nz){ const k=SH[0], col=SH[3], g=new THREE.Group(); g.position.set(x+OX,0,z+OZ); g.rotation.y=Math.atan2(-nx,-nz);
      const P=(geo,c,px,py,pz,rx,ry,rz,o)=>{ const m=new THREE.Mesh(geo, o&&o.basic?new THREE.MeshBasicMaterial({color:LIN(c)}):MC(c)); m.position.set(px,py,pz); m.rotation.set(rx||0,ry||0,rz||0); m.castShadow=true; g.add(m); return m; };
      const Bx=(w,h,d,c,px,py,pz)=>P(new THREE.BoxGeometry(w,h,d),c,px,py+h/2,pz), Sp=(r,c,px,py,pz,sx,sy,sz)=>{ const m=P(new THREE.SphereGeometry(r,12,10),c,px,py,pz); if(sx) m.scale.set(sx,sy,sz); return m; }, Cy=(rt,rb,h,c,px,py,pz,rx,rz)=>P(new THREE.CylinderGeometry(rt,rb,h,14),c,px,py,pz,rx,0,rz);
      /* 차양 (가게 색 줄무늬) — (v575) 가판대 처마에 붙이고 앞 기둥 2개로 받침 */ for(let j=0;j<5;j++){ const a=P(new THREE.BoxGeometry(.5,.05,1.0),j%2?0xffffff:col,-1+j*.5,1.78,1.55,.32); a.castShadow=false; }
      [-1.22,1.22].forEach(px=>Cy(.05,.05,1.62,(window.BLD && !BLD.off())?0x99563a:0xfffdf7,px,.8,1.98)); P(new THREE.BoxGeometry(2.6,.08,.06),col,0,1.6,2.0);
      const R=2.0, sx=-1.95, sz=1.9;   // 지붕 위(가게 지붕 ≈ 1.7) · 문 옆
      if(k==="rest"){ /* (v747) 메뉴판 (A자) · 허브 화분 */ const mb=Bx(.62,.78,.06,0x3b2433,sx,.18,sz); mb.rotation.x=-.12; [-.24,.24].forEach(o=>Cy(.025,.025,.9,0x8a5a34,sx+o,.45,sz-.08,.12,0));
        [[.58,.34],[.48,.24],[.36,.3],[.24,.22]].forEach(([y,w])=>Bx(w,.03,.012,0xfffdf7,sx,y,sz+.04)); Sp(.06,0xffd23f,sx-.2,.82,sz+.05); Cy(.14,.11,.22,0xc48a58,sx+.62,.11,sz); Sp(.16,0x5fb85a,sx+.62,.3,sz); }
      else if(k==="fish"){ const f=Sp(.55,0x5aa7ff,0,R+.4,0,1.6,.8,.6); Sp(.09,0xffffff,.62,R+.55,.28); Sp(.05,0x3b2433,.65,R+.55,.32); P(new THREE.ConeGeometry(.42,.6,4),0x3d8be0,-1.05,R+.4,0,0,0,Math.PI/2); Cy(.04,.04,.5,0x8a8a96,0,R-.05,0);
        Bx(.9,.45,.6,0xffffff,sx,0,sz); Bx(.8,.06,.5,0xbfeaff,sx,.45,sz); [[-.2,0xff9a3d],[.05,0x5aa7ff],[.25,0xc7a6ff]].forEach(([o,c])=>Sp(.08,c,sx+o,.55,sz,2,.7,.9)); }
      else if(k==="clothes"){ Cy(.05,.05,.5,0x8a8a96,0,R-.05,0); const t=Bx(1.1,.85,.12,col,0,R+.15,0); Bx(.3,.4,.12,col,-.7,R+.55,0).rotation.z=.6; Bx(.3,.4,.12,col,.7,R+.55,0).rotation.z=-.6; Bx(.5,.18,.13,0xffffff,0,R+.85,0);
        Cy(.14,.18,.75,0xff9ac8,sx,.42,sz); Sp(.14,0xf3d6c0,sx,1.0,sz); Cy(.03,.03,.3,0x8a8a96,sx,.12,sz); Cy(.12,.12,.04,0x8a8a96,sx,.02,sz); }
      else if(k==="mart"){ Cy(.05,.05,.5,0x8a8a96,0,R-.05,0); Bx(1.0,.55,.7,0xc48a58,0,R+.15,0); [[-.25,.1,0xff4b4b],[.05,-.12,0xffd23f],[.28,.12,0x7fd36a],[-.05,.15,0xff9a3d]].forEach(([a,b,c])=>Sp(.17,c,a,R+.78,b));
        [[0,0xff4b4b],[.55,0xffd23f]].forEach(([o,c])=>{ Bx(.5,.3,.42,0xc48a58,sx+o,0,sz); for(let q=0;q<3;q++) Sp(.08,c,sx+o-.13+q*.13,.36,sz); }); }
      else if(k==="hair"){ Cy(.05,.05,.5,0x8a8a96,0,R-.05,0); [0,1].forEach(s2=>{ const r=new THREE.Mesh(new THREE.TorusGeometry(.2,.06,8,18), MC(0xc0c0cc)); r.position.set(-.18+s2*.36,R+.35,0); g.add(r); }); Bx(.08,.9,.06,0xc0c0cc,-.12,R+.5,0).rotation.z=-.35; Bx(.08,.9,.06,0xc0c0cc,.12,R+.5,0).rotation.z=.35;
        for(let q=0;q<6;q++) Cy(.13,.13,.18,[0xff4b4b,0xffffff,0x5aa7ff][q%3],sx,.3+q*.18,sz); Sp(.15,0xffffff,sx,1.45,sz); }
      else if(k==="snack"){ P(new THREE.ConeGeometry(.38,.9,14),0xe8b46a,0,R+.4,0,Math.PI); Sp(.42,0xffb6d1,0,R+.95,0); Sp(.32,0x9ff0d0,0,R+1.32,0); Sp(.09,0xff4b4b,0,R+1.66,0);
        Cy(.3,.3,.05,0xffffff,sx,.62,sz); Cy(.04,.04,.6,0x7a4f2c,sx,.3,sz); Cy(.06,.06,1.5,0xffffff,sx,1.0,sz); P(new THREE.ConeGeometry(.75,.35,10),col,sx,1.85,sz); }
      else if(k==="furn"){ Bx(1.2,.3,.6,col,0,R,0); Bx(1.2,.45,.16,col,0,R+.3,-.22); Bx(.16,.35,.6,col,-.6,R+.25,0); Bx(.16,.35,.6,col,.6,R+.25,0);
        Bx(.8,.3,.5,0x7d8ff0,sx,.15,sz); Bx(.8,.35,.14,0x7d8ff0,sx,.4,sz-.2); Cy(.03,.03,1.2,0x3b2433,sx+.65,.6,sz); P(new THREE.CylinderGeometry(.12,.22,.26,14),0xffe9a8,sx+.65,1.3,sz,0,0,0,{basic:1}); }
      else if(k==="pet"){ Cy(.05,.05,.5,0x8a8a96,0,R-.05,0); Cy(.11,.11,.9,0xffffff,0,R+.35,0,0,Math.PI/2); [-.45,.45].forEach(o=>[-.1,.1].forEach(t2=>Sp(.14,0xffffff,o,R+.35+t2,0)));
        Bx(.7,.55,.65,0xd9a066,sx,0,sz); P(new THREE.ConeGeometry(.56,.38,4),0xc94545,sx,.74,sz,0,Math.PI/4); Bx(.26,.3,.02,0x3b2433,sx,.04,sz+.33); }
      else if(k==="photo"){ Bx(.95,.6,.5,0x3b2433,0,R+.05,0); Cy(.2,.22,.3,0x9fd8ff,0,R+.35,.32,Math.PI/2); Cy(.24,.24,.06,0x3b2433,0,R+.35,.48,Math.PI/2); Bx(.24,.14,.2,0x3b2433,-.28,R+.65,0); Sp(.07,0xffd23f,.3,R+.68,.1);
        [[-.18],[.18]].forEach(([o])=>Cy(.025,.025,.9,0x8a5a34,sx+o,.45,sz,.18*(o>0?1:-1))); Bx(.35,.25,.25,0x3b2433,sx,.92,sz); }
      g.children.slice().forEach(m=>{ if(Math.abs(m.position.z)<0.8) g.remove(m); });   /* (v589) 지붕 위 표시 → 건물 모양이 대신 */
      g.traverse(m=>{ if(m.isMesh) m.receiveShadow=true; }); G.add(g); }
    // 🏪 시장 거리 — 가게 6채가 길을 보고 마주 섬 · 사이사이 가로등 · 상자
    { const MK=["building_market_red","building_market_blue","building_market_yellow","building_market_green"], Cm=MAP.curve(MAP.roads.market.p); SPOT.shops=[];
      /* (v539) 가게 · (v550) 상점가 큰길 양옆 8채 (🍦 간식 · 🐶 펫 · 📸 사진관도 여기로) */
      MAP.shopLots().forEach((L,i)=>{ const SH=L.sh, nx=L.nx, nz=L.nz, x=L.x, z=L.z; if(!shopBody(SH,x,z,nx,nz)) kk("isle",MK[i%4],x,z,{s:1.9,ry:Math.atan2(-nx,-nz),chunk:"m",col:1.35,solo:1}); else cols.push([x+OX,z+OZ,1.35]); busy.push([x,z,2.4]);
        { const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:signTex(SH[1]+" "+SH[2], "#"+new THREE.Color(SH[3]).lerp(new THREE.Color(0xffffff),.55).getHexString(), 448), depthWrite:false})); sp.scale.set(2.5,.72,1); { const b=window.BLD && !BLD.off(), q=b?2.1:1.5; sp.position.set(x-nx*q+OX,b?3.3:3.1,z-nz*q+OZ); } sp.renderOrder=2; sp.userData.lbl=SH[0]; G.add(sp); SIGNS.push(sp); }
        SPOT.shops.push({k:SH[0], ic:SH[1], t:SH[2], p:[x-nx*2.3+OX,1.4,z-nz*2.3+OZ], door:[L.rx+nx*1.9+OX, L.rz+nz*1.9+OZ], at:[x+OX,z+OZ]});   /* (v753) at = 가게 가운데 (문 봇 · 문 자석의 바깥쪽) */
        const tx=-nz, tz=nx; kk("isle",(i%2)?"barrel":"crate_A_big",x-nx*.6+tx*1.9,z-nz*.6+tz*1.9,{s:.45,chunk:"m",col:.3});
        try{ shopDeco(SH, x, z, nx, nz); }catch(e){ console.warn("shopDeco", e); }
        if(SH[0]==="rest") try{ /* (v747) 👩‍🍳 Rosa — 식당 앞 (문 옆 · 길을 봄) */ const ry=Math.atan2(-nx,-nz), lu=1.62, lv=1.75, wx=x+lu*Math.cos(ry)+lv*Math.sin(ry), wz=z-lu*Math.sin(ry)+lv*Math.cos(ry);
          const N=(typeof NPCS!=="undefined" && NPCS.find(n=>n.id==="rosa")) || null, c=buildAvatar(N ? N.av : {skin:0, hair:"bun", hc:3, top:6, style:"dress", sc:2, hat:"none", acc:"ribbon"});
          c.g.position.set(wx+OX,0,wz+OZ); c.g.rotation.y=ry; c.armR.rotation.x=-.5; c.g.traverse(m=>{ m.userData.rosa=1; }); G.add(c.g); try{ TOON.scan(c.g); }catch(e){} G.userData.rosa=c; cols.push([wx+OX,wz+OZ,.4]); busy.push([wx,wz,.8]); }catch(e){ console.warn("rosa", e); } });
      for(let s2=6, k=0; s2<35; s2+=7.5, k++){ const A=MAP.at(Cm.Q,Cm.L,s2), sd=k%2?1:-1; kk("city","streetlight",A.x-A.tz*sd*2.0,A.z+A.tx*sd*2.0,{s:.95,chunk:"m",col:.2}); }
      SPOT.market=[Sx.market[0]+OX,1.7,Sx.market[1]+OZ];
      /* (v586) 🏘 「마을 사람들」(예전 마을) 팻말 없앰 — 사용자: 「예전에 없앴어야 했던 것들 다 정리」 */ }
    /* (v608) 🏙 시내 건물 블록 (새 섬 5판 · 3단계) — Kenney City Kit Commercial (CC0) · 길 쪽에 인도 + 건물 앞이 길을 봄 · 블록마다 한 덩어리(가리면 그 블록만 흐려짐) · 안쪽은 뒷마당(나무) */
    if(MAP.city && KK.R[MAP.city.pack]){ const CP=MAP.city, R_=KK.R[CP.pack], Ks=CP.s*S, SW=1.5;
      const POOL=[["building-a","building-b","building-c","building-d","building-e","building-h","building-k"],
                  ["building-f","building-g","building-i","building-j","building-l","building-a","building-n","building-h"],
                  ["building-l","building-m","building-n","building-skyscraper-a","building-skyscraper-e","building-j","building-skyscraper-c"]];
      let rs=11; const rn=()=>{ rs=(rs*16807)%2147483647; return rs/2147483647; };
      const SWG=geo_("swk",()=>new THREE.BoxGeometry(1,.06,1));
      /* 블록마다 파스텔 벽 — 원래 회색 벽·지붕(채도 낮은 색)만 그 색으로 (유리·흰 테·간판 색은 그대로) · 마을 가게들과 어울리게 */
      const BL_=!!(window.BLD && !BLD.off()), TINT=CP.tint||(BL_?[0xf6e2c4,0xd3e6cf,0xf3cfcf,0xcfdff0,0xf5e3ae,0xdccfee]:[0xffe9cf,0xcdeedd,0xffd6e2,0xcfe4ff,0xfff1b8,0xe4d8ff]), TM={};
      /* (v757) 🏠 시내 건물 = 꼭대기 자리를 재서 마을과 같은 기와 지붕을 얹고 · 아래층에 차양·꽃 상자 */
      const ROOFC=[0xd2574b,0x4a8fd6,0xc98a3a,0x5d9a94,0x7a5ab0,0xb5563f], TOPX={}, topOf=(k,g)=>{ if(TOPX[k]) return TOPX[k]; const P_=g.attributes.position, bb=g.boundingBox, yc=bb.max.y-(bb.max.y-bb.min.y)*.045; let x0=9,x1=-9,z0=9,z1=-9; for(let i=0;i<P_.count;i++) if(P_.getY(i)>yc){ const x=P_.getX(i), z=P_.getZ(i); if(x<x0) x0=x; if(x>x1) x1=x; if(z<z0) z0=z; if(z>z1) z1=z; } return TOPX[k]={x:(x0+x1)/2, z:(z0+z1)/2, w:x1-x0, d:z1-z0, y:bb.max.y}; };
      const dressCity=(Lg,bi)=>{ if(!BL_) return null; const out=[]; Lg.forEach((e,i)=>{ const t=topOf(e.k,e.g), K=BLD.kit((geo,col,m)=>out.push({g:geo, col, m:new THREE.Matrix4().multiplyMatrices(e.B,m)}), {seed:bi*17+i*5+3}), w=t.w*Ks, d=t.d*Ks, rc=ROOFC[(bi+i*2)%ROOFC.length];
          if(w>.7 && d>.7) K.at(-t.x*Ks+e.cx*Ks,(t.y-e.y0)*Ks-.04,-t.z*Ks+e.cz*Ks,0,()=>K.hip(w,d,Math.min(1.25,Math.min(w,d)*.36),0,{col:rc,ov:.14,n:4,fin:i%2?0:1}));
          const fw=e.w*.74, fz=e.d/2; K.awn(0,e.fy,fz+.02,fw,.5,rc,0xfff6ea,{tilt:.5}); [-1,1].forEach(s=>K.pot(s*(e.w/2-.22),fz+.3,{tall:(i+s)%2})); });
        return out; };
      const cityMat=(hex)=>{ if(TM[hex]) return TM[hex]; const c=document.createElement("canvas"); c.width=c.height=512; const tx=new THREE.CanvasTexture(c); tx.encoding=THREE.sRGBEncoding; tx.flipY=false; tx.anisotropy=4;
        const m=R_.mat.clone(); m.map=tx; TM[hex]=m; const col=new THREE.Color(hex), pr=col.r*255, pg=col.g*255, pb=col.b*255;
        const paint=(tries)=>{ const im=R_.tex.image; if(!im || !im.width){ if(tries<40) setTimeout(()=>paint(tries+1), 250); return; } const g=c.getContext("2d"); g.drawImage(im,0,0,512,512); const D=g.getImageData(0,0,512,512), a=D.data;
          for(let i=0;i<a.length;i+=4){ const r=a[i], gg=a[i+1], b=a[i+2], mx=Math.max(r,gg,b), mn=Math.min(r,gg,b); if(BL_ && b>r && gg>=r-6 && mx>=50 && mx-mn>mx*.08 && mx-mn<mx*.42){ if(mx>=112 && mx<172){ const k=.8+.24*(mx/172); a[i]=Math.min(255,150*k); a[i+1]=Math.min(255,86*k); a[i+2]=Math.min(255,60*k); continue; } if(gg-r<9 && mx<236){ const k=mx<112 ? .8+.08*(mx/112) : .9+.1*(mx/236); a[i]=Math.min(255,pr*k); a[i+1]=Math.min(255,pg*k); a[i+2]=Math.min(255,pb*k); continue; } }   /* (v757) 남색 띠·창틀 → 마을 나무색 */ if(mx<30 || mx>235 || (mx-mn)>mx*.2) continue; const l=mx/255, k=.6+.6*l; a[i]=Math.min(255,pr*k); a[i+1]=Math.min(255,pg*k); a[i+2]=Math.min(255,pb*k); }
          g.putImageData(D,0,0); tx.needsUpdate=true; try{ dirty=true; }catch(e){} }; paint(0); return m; };
      CP.blocks.forEach(B=>{ const L=[], occ=[], fit=(a,b,c,d)=>!occ.some(o=>a<o[2]-.05 && c>o[0]+.05 && b<o[3]-.05 && d>o[1]+.05);
        B.f.forEach(f=>{ let a,b,c,d; if(f==="N"){ a=B.x0; c=B.x1; b=B.z0; d=B.z0+SW; } else if(f==="S"){ a=B.x0; c=B.x1; b=B.z1-SW; d=B.z1; } else if(f==="W"){ a=B.x0; c=B.x0+SW; b=B.z0; d=B.z1; } else { a=B.x1-SW; c=B.x1; b=B.z0; d=B.z1; }
          prim(SWG, 0xd9d3c7, (a+c)/2,.03,(b+d)/2,{sx:c-a, sz:d-b, flat:1});
          paved.push(c-a>d-b ? [a,(b+d)/2,c,(b+d)/2,(d-b)/2] : [(a+c)/2,b,(a+c)/2,d,(c-a)/2]); });
        B.f.forEach(f=>{ const fx=f==="E"?1:f==="W"?-1:0, fz=f==="S"?1:f==="N"?-1:0, along=fx===0, s1=along?B.x1:B.z1, edge=f==="N"?B.z0:f==="S"?B.z1:f==="W"?B.x0:B.x1; let s=(along?B.x0:B.z0)+.4, tries=0;
          while(s<s1-1.5 && tries++<60){ const P=POOL[B.h||0], k=P[Math.floor(rn()*P.length)], g=R_.G[k]; if(!g) continue; const bb=g.boundingBox, w=(bb.max.x-bb.min.x)*Ks, d=(bb.max.z-bb.min.z)*Ks;
            if(s+w>s1-.3){ s+=.6; continue; }
            const inset=SW+.15+d/2, c1=s+w/2, cx=along?c1:edge-fx*inset, cz=along?edge-fz*inset:c1, hx=(along?w:d)/2, hz=(along?d:w)/2, a=cx-hx, c=cx+hx, b=cz-hz, dd=cz+hz;
            if(a<B.x0-.01||c>B.x1+.01||b<B.z0-.01||dd>B.z1+.01||!fit(a,b,c,dd)){ s+=.8; continue; }
            occ.push([a,b,c,dd]); const B0=new THREE.Matrix4().makeRotationY(Math.atan2(fx,fz)).setPosition(cx+OX,0,cz+OZ), M4=new THREE.Matrix4().compose(new THREE.Vector3(cx+OX,0,cz+OZ), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), Math.atan2(fx,fz)+Math.PI), new THREE.Vector3(Ks,Ks,Ks))   /* (v613) Kenney 상가 앞 = -z (사용자 사진: 건물이 길 반대쪽을 봄) */.multiply(new THREE.Matrix4().makeTranslation(-(bb.min.x+bb.max.x)/2, -bb.min.y, -(bb.min.z+bb.max.z)/2));
            L.push({g, m:M4, k, grp:f+Math.floor(L.filter(e=>e.f===f).length/3), f, B:B0, w, d, cx:(bb.min.x+bb.max.x)/2, cz:(bb.min.z+bb.max.z)/2, y0:bb.min.y, fy:.4*Ks}); rects.push([a+OX+.1,b+OZ+.1,c+OX-.1,dd+OZ-.1]); busy.push([cx,cz,Math.max(w,d)*.62+.5]); s+=w+.35; } });
        /* 가리면 흐려지는 단위 = 한 줄에 3채씩 (블록 통째로 흐려지지 않게) */
        [...new Set(L.map(e=>e.grp))].forEach(gk=>{ const Lg=L.filter(e=>e.grp===gk), W_=new THREE.Group(); W_.userData.solo=1; W_.userData.city=B.k; const mm=mergeList(Lg, R_); mm.material=cityMat(TINT[CP.blocks.indexOf(B)%TINT.length]); W_.add(mm); try{ const dl=dressCity(Lg, CP.blocks.indexOf(B)*3+gk.charCodeAt(0)); if(dl && dl.length) W_.add(vcMerge(dl)); }catch(e){ console.warn("dressCity", e); } G.add(W_); });
        if(L.length) (G.userData.cityInfo=G.userData.cityInfo||[]).push({k:B.k, n:L.length, b:L.map(e=>e.k)}); });
      /* 🦓 건널목 — 큰길이 만나는 곳 앞뒤 */
      const ZB=geo_("zeb",()=>{ const g=new THREE.PlaneGeometry(.32,1.1); g.rotateX(-Math.PI/2); return g; });
      (CP.cross||[]).forEach(([jx,jz])=>{ Object.values(MAP.roads).forEach(r=>{ if(!r.asph) return; const Q=MAP.cr(r.p,10), Lq=MAP.arc(Q); let bi=-1, bd=1e9; Q.forEach((q,i)=>{ const dd=Math.hypot(q[0]-jx,q[1]-jz); if(dd<bd){ bd=dd; bi=i; } }); if(bd>.9) return;
        [-1,1].forEach(dir=>{ const s2=Lq[bi]+dir*2.7; if(s2<.6 || s2>Lq[Lq.length-1]-.6) return; const A=MAP.at(Q,Lq,s2), ry=Math.atan2(A.tx,A.tz); for(let u=-r.w/2+.35;u<=r.w/2-.3;u+=.55) prim(ZB, 0xffffff, A.x+A.tz*u,.03,A.z-A.tx*u,{ry, flat:1}); }); }); });
      /* 🌅 가로길 끝 바다 전망 */
      if(CP.view){ const [vx,vz]=CP.view; disc(vx,vz,2.3,STONE); [-1,1].forEach(sd=>kk("city","bench",vx+.6,vz+sd*1.1,{s:.9,ry:-Math.PI/2,chunk:"m",col:.45})); busy.push([vx,vz,3]); }
    }
    // ⛏ 광산 (산 아래)
    { const mt=Sx.mountain||[Sx.mine[0]+3,Sx.mine[1]-4], re=MAP.roads.mine.p[MAP.roads.mine.p.length-1]; kk("nature","mountain_B_grass_trees",mt[0],mt[1],{s:5.5,chunk:"m",col:6.5}); busy.push([mt[0],mt[1],9]);
      kk("isle","building_mine_blue",Sx.mine[0],Sx.mine[1],{s:2.3,ry:Math.atan2(re[0]-Sx.mine[0],re[1]-Sx.mine[1]),chunk:"m",col:1.4,solo:1}); }
    SPOT.mine=[Sx.mine[0]+OX,2,Sx.mine[1]+OZ]; busy.push([Sx.mine[0]+1,Sx.mine[1]-1.5,5]);
    // 🗼 하늘 타워 (동쪽 곶)
    kk("isle","building_tower_B_blue",Sx.tower[0],Sx.tower[1],{s:3.3,chunk:"m",col:1.6,solo:1}); kk("isle","flag_blue",Sx.tower[0]-1.5,Sx.tower[1]+1.2,{s:1.6,chunk:"m"}); SPOT.tower=[Sx.tower[0]+OX,3.6,Sx.tower[1]+OZ]; busy.push([Sx.tower[0],Sx.tower[1],3.2]);
    // 🏫 학교 (언덕)
    { const [sx,sz]=Sx.school; prim(geo_("hill",()=>new THREE.CylinderGeometry(1,1.18,.34,28)), 0x7fc463, sx,.17,sz,{sx:4.2,sz:3.6}); /* (v575) 점검: 학교가 십자가 달린 교회 모델 → 꼭대기 십자가를 잘라 내고 금빛 종 */
      const R_=KK.R.isle, ryS=Math.atan2((MAP.spots.campus||[-31,-29])[0]-sx,(MAP.spots.campus||[-31,-29])[1]-sz); let sk="building_church_blue", nsc=false;
      if(window.BLD && !BLD.off() && BLD.SG.school) try{ const L=[], K=BLD.kit((g,c,m)=>L.push({g, col:c, m}), {seed:77}); if(BLD.fac("school", K, {w:4.2, d:2.5, h:1.86})){ const g=new THREE.Group(); g.position.set(sx+OX,.34,sz+OZ); g.rotation.y=ryS; g.userData.solo=1; g.add(BLD.ground(vcMerge(L))); const sm=BLD.signMesh(K.signs); if(sm) g.add(sm); G.add(g); try{ TOON.scan(g); }catch(e){} cols.push([sx+OX,sz+OZ,2.6]); nsc=true; g.name="school764"; } }catch(e){ console.warn("school bld", e); }   /* (v764) 다른 건물과 같은 부품으로 지은 학교 */
      if(!nsc){
      try{ if(R_ && R_.G.building_church_blue){ if(!R_.G.school_nc){ const g0=R_.G.building_church_blue, g=new THREE.BufferGeometry(), P=g0.attributes.position, ix=g0.index, bb=g0.boundingBox, yc=bb.min.y+(bb.max.y-bb.min.y)*.74, keep=[];
          ["position","normal","uv"].forEach(k=>{ if(g0.attributes[k]) g.setAttribute(k,g0.attributes[k]); }); for(let i=0;i<ix.count;i+=3){ const A=ix.getX(i),B=ix.getX(i+1),Cc=ix.getX(i+2); if(Math.max(P.getY(A),P.getY(B),P.getY(Cc))>yc) continue; keep.push(A,B,Cc); }
          g.setIndex(keep); g.boundingBox=bb.clone(); g.boundingSphere=g0.boundingSphere.clone(); R_.G.school_nc=g; } sk="school_nc";
        const bb=R_.G.building_church_blue.boundingBox, sc=2.5*S, lz=(.315-(bb.min.z+bb.max.z)/2)*sc, ly=1.0*sc+.34, bx=sx+Math.sin(ryS)*lz, bz=sz+Math.cos(ryS)*lz;
        mesh(new THREE.CylinderGeometry(.05,.22,.34,12), 0xffd23f, bx,ly+.12,bz); mesh(new THREE.SphereGeometry(.09,10,8), 0xffd23f, bx,ly+.34,bz); mesh(new THREE.TorusGeometry(.22,.035,6,16), 0xe0a800, bx,ly-.04,bz).rotation.x=Math.PI/2; } }catch(e){ console.warn("school", e); }
      kk("isle",sk,sx,sz,{s:2.5,y:.34,ry:ryS,chunk:"m",col:2.6,solo:1}); }
      SPOT.school=[sx+OX,nsc?5.5:3.2,sz+OZ]; busy.push([sx,sz,4.4]); [-1,1].forEach(a=>{ if(!nsc){ shrub(sx+a*3.2,sz+2.2,1.0,a); return; } const c=Math.cos(ryS), q=Math.sin(ryS), lx=a*3.15, lz=.35; shrub(sx+lx*c+lz*q, sz-lx*q+lz*c, 1.0, a); }); }   /* (v764) 덤불 하나가 문 앞을 막고 있었음 → 양옆으로 */
    // 🎪 무대 · 🔥 모닥불
    /* (v575) 점검: 무대가 「짓는 중」 모델(목재·돌 더미) → 진짜 무대: 단 · 계단 · 뒷벽 · 빨간 막 · 조명 기둥 · 별 장식 */
    { const [tx,tz]=Sx.stage, ry=Math.atan2(-tx,-tz), g=new THREE.Group(); g.position.set(tx+OX,0,tz+OZ); g.rotation.y=ry; const P_=(geo,c,x,y,z,o)=>{ const m=new THREE.Mesh(geo, o&&o.basic?new THREE.MeshBasicMaterial({color:LIN(c)}):MC(c)); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; g.add(m); return m; };
      P_(new THREE.BoxGeometry(4.2,.5,2.6),0xc48a58,0,.25,0); P_(new THREE.BoxGeometry(4.3,.06,2.7),0x8a5a34,0,.52,0); for(let i=0;i<2;i++) P_(new THREE.BoxGeometry(1.2,.17,.4),0xb07a4a,0,.085+i*.17,1.5-i*.36);
      P_(new THREE.BoxGeometry(4.2,2.4,.16),0x7a3b8f,0,1.7,-1.22); [-1,1].forEach(sd=>{ const c=P_(new THREE.BoxGeometry(1.1,2.2,.12),0xd9343f,sd*1.55,1.65,-1.08); c.scale.x=1; P_(new THREE.CylinderGeometry(.06,.06,2.6,8),0xfffdf7,sd*2.15,1.55,1.1); P_(new THREE.SphereGeometry(.16,10,8),0xffe9a8,sd*2.15,2.9,1.1,{basic:1}); });
      P_(new THREE.BoxGeometry(4.4,.3,.24),0xffd23f,0,2.95,-1.15); for(let i=0;i<5;i++){ const st=P_(new THREE.OctahedronGeometry(.16),[0xffd23f,0xff9ac8,0x7fd3ff][i%3],-1.6+i*.8,2.45,-1.1,{basic:1}); st.scale.z=.4; }
      P_(new THREE.CylinderGeometry(.03,.03,1.1,6),0x3b2433,.6,1.05,.3); P_(new THREE.SphereGeometry(.08,8,6),0x3b2433,.6,1.62,.3);
      G.add(g); cols.push([tx+OX,tz+OZ,2.0]); busy.push([tx,tz,2.6]); }
    /* (v576) 점검: 장작이 바람개비처럼 흩어짐 → 가운데로 기댄 장작(원뿔 모양) · 돌 테 · 불꽃 3겹(빨강·주황·노랑) 따로 일렁임 */
    { const [fx,fz]=Sx.camp, up=new THREE.Vector3(0,1,0); for(let i=0;i<6;i++){ const a=i/6*6.283+.3, b=new THREE.Vector3(Math.cos(a)*.62,.04,Math.sin(a)*.62), t=new THREE.Vector3(Math.cos(a)*.1,.62,Math.sin(a)*.1), d=t.clone().sub(b), q=new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()), e=new THREE.Euler().setFromQuaternion(q,"YXZ");
        prim(geo_("cfL",()=>new THREE.CylinderGeometry(.07,.09,1,7)), i%2?0x8a5a34:0xa06a3c, fx+(b.x+t.x)/2,(b.y+t.y)/2,fz+(b.z+t.z)/2,{rx:e.x, ry:e.y, rz:e.z, sy:d.length()}); }
      for(let i=0;i<9;i++){ const a=i/9*6.283; prim(geo_("cfS",()=>new THREE.DodecahedronGeometry(.16,0)), i%2?0x9a9aa6:0xb9b9c4, fx+Math.cos(a)*.86,.08,fz+Math.sin(a)*.86,{ry:a*3, sy:.7}); }
      const f1=mesh(new THREE.ConeGeometry(.34,.85,7), 0xff5a2a, fx,.42,fz,{basic:1,nocast:1}), f2=mesh(new THREE.ConeGeometry(.24,.66,7), 0xffa53a, fx,.38,fz,{basic:1,nocast:1}), f3=mesh(new THREE.ConeGeometry(.12,.44,6), 0xffe27a, fx,.33,fz,{basic:1,nocast:1});
      [f1,f2,f3].forEach(m=>{ m.material=m.material.clone(); m.material.transparent=true; m.material.opacity=.92; m.raycast=()=>{}; }); f1.material.opacity=.8; G.userData.fire=[f1,f2,f3]; cols.push([fx+OX,fz+OZ,.45]); SPOT.camp=[fx+OX,.9,fz+OZ]; busy.push([fx,fz,1.8]); }
    // 🎣 숲속 호수 — 부두 (물가에서 물로) + 🏕 낚시 캠프
    /* (v572) 사용자: 「나무판자 쪽에 캐릭터가 가라앉는 경우 · 낚시터 나무 안 예뻐」 — 넓게(1.8) · 아래 받침 · 기둥+밧줄 난간 · 끝에 등불 · 양동이 · 구명 튜브
       (v745) 사용자: 「낚시터라는 느낌이 아니야 · 의자·텐트도 있으면 · 같이 낚시하기 있는 곳이 어느 방향으로 보면 지지직 찢어짐」
       → 부두가 새 섬(v5)에서 물에서 4m 떨어진 풀밭 위에 있었음 (판 윗면 = 땅 높이 0 이라 풀과 같은 높이 = 깊이 겹침 줄무늬)
       → 길 끝(Sx.dock)에서 호수 가운데 쪽 물가를 찾아 부두를 물 위로 · 판 윗면 0.02 (땅·모래 띠와 안 겹침 · 발은 안 묻힘)
       → 물가에 캠핑 의자 2 · 아이스박스 · 낚싯대 걸이 · 텐트 · 「같이 낚시터」 팻말 · 갈대 · 작은 배 (색마다 한 덩어리 prim = 그리는 횟수 거의 안 늚) */
    { const [d0x,d0z]=Sx.dock, [lx,lz,rx,rz]=LK; let fx=lx-d0x, fz=lz-d0z; { const l=Math.hypot(fx,fz)||1; fx/=l; fz/=l; }
      const qa=(fx/rx)**2+(fz/rz)**2, qb=2*((d0x-lx)*fx/rx**2+(d0z-lz)*fz/rz**2), qc=((d0x-lx)/rx)**2+((d0z-lz)/rz)**2-1, tq=(-qb-Math.sqrt(Math.max(0,qb*qb-4*qa*qc)))/(2*qa);
      const sx=d0x+fx*tq, sz=d0z+fz*tq, nx=-fz, nz=fx, FY=Math.atan2(-fz,fx);   // 물가 점 · 옆 방향 · 부두 돌림(로컬 +x = 물 쪽)
      const P=(u,v)=>[sx+fx*u+nx*v, sz+fz*u+nz*v];   // u = 물 쪽(+) · v = 옆
      const DK=4.3, [ax,az]=P(-.75,0), [ex,ez]=P(-.75+DK-.25,0);
      const B=new THREE.Group(); B.position.set(ax+fx*.22+OX,0,az+fz*.22+OZ); B.rotation.y=FY;
      const P_=(geo,c,x,y,z,o)=>{ const m=new THREE.Mesh(geo, o&&o.basic?new THREE.MeshBasicMaterial({color:LIN(c)}):MC(c)); m.position.set(x,y,z); m.castShadow=!(o&&o.flat); m.receiveShadow=true; B.add(m); return m; };
      const PL=[0xc48a58,0xb07a4a,0xd09a66,0xb98252]; for(let i=0;i<9;i++){ P_(new THREE.BoxGeometry(.44,.1,1.8),PL[i%4],i*.47,-.03,0,{flat:1}); P_(new THREE.BoxGeometry(.03,.012,1.8),0x8a5a34,i*.47+.235,.026,0,{flat:1}); }
      [-.78,.78].forEach(z=>P_(new THREE.BoxGeometry(4.3,.14,.14),0x7a4f2c,1.88,-.15,z));
      [0,1.88,3.76].forEach(x=>[-.86,.86].forEach(z=>{ P_(new THREE.CylinderGeometry(.09,.1,1.15,8),0x8a5a34,x,-.13,z); P_(new THREE.SphereGeometry(.1,8,6),0x9a6a40,x,.47,z); }));
      [-.86,.86].forEach(z=>[[0,1.88],[1.88,3.76]].forEach(([a,b])=>{ const r=P_(new THREE.CylinderGeometry(.025,.025,b-a,6),0xe8d2a6,(a+b)/2,.34,z); r.rotation.z=Math.PI/2; }));
      [-1,1].forEach(sd=>{ const r=P_(new THREE.CylinderGeometry(.025,.025,.32,6),0xe8d2a6,3.76,.34,sd*.7); r.rotation.x=Math.PI/2; P_(new THREE.CylinderGeometry(.06,.07,.62,8),0x8a5a34,3.76,.2,sd*.54); P_(new THREE.SphereGeometry(.075,8,6),0x9a6a40,3.76,.52,sd*.54); }); { const e=P(3.05,0); (SPOT.tips=SPOT.tips||[]).push([e[0]+OX, e[1]+OZ, fx, fz, .3, "lake"]); }   /* (v784) 끝 난간 가운데를 비움 = 낚시하는 자리 */
      P_(new THREE.CylinderGeometry(.04,.04,1.3,6),0x3b2433,.25,.67,.62); P_(new THREE.BoxGeometry(.2,.26,.2),0x3b2433,.25,1.4,.62); (SPOT.bulbs=SPOT.bulbs||[]).push(P_(new THREE.BoxGeometry(.14,.18,.14),0xffd56a,.25,1.4,.62,{basic:1}));   /* (v780) 등불 = 부두 들어가는 쪽 (끝에 있으면 새 낚시 화면에서 찌 · 물고기를 가림 · 작은 부두 셋도 같음) */
      P_(new THREE.CylinderGeometry(.16,.13,.26,10),0x5aa7ff,.9,.15,-.55); P_(new THREE.TorusGeometry(.16,.015,6,12),0x3b2433,.9,.29,-.55).rotation.x=Math.PI/2;
      { const t=P_(new THREE.TorusGeometry(.24,.08,8,16),0xff6b6b,1.88,.24,-.93); t.rotation.y=Math.PI/2; }
      G.add(B); G.userData.dock=B; SPOT.posts=[]; [0,1.88,3.76].forEach(u=>[-.86,.86].forEach(v=>{ const q=P(u-.75+.22,v); SPOT.posts.push([q[0]+OX,q[1]+OZ]); }));   /* (v786) 부두 기둥 자리 — 낚시 카메라가 기둥을 반만 자르지 않게 (fish2.js nearFade) */
      bridges.push([ax+OX,az+OZ,ex+OX,ez+OZ,.8]); { const [lx2,lz2]=P(-.75+2.7,0); SPOT.lake=[lx2+OX,.6,lz2+OZ]; } { const [kx,kz]=P(-.75+DK-.9,0); SPOT.dockEnd=[Math.floor(kx+OX),Math.floor(kz+OZ)]; }
      { const [bx,bz]=P(1.2,0); busy.push([bx,bz,2.4]); busy.push([d0x,d0z,2.4]); }   /* 길 끝 ~ 부두 사이는 풀밭으로 비움 (예전 부두 자리) */
      /* 🏕 낚시 캠프 — prim(색마다 한 덩어리) · part(u,y,v) = 이 물건 앞(+u)이 ry 쪽 */
      const part=(geo,col,ox,oz,ry,u,y,v,o)=>{ const c=Math.cos(ry), si=Math.sin(ry); prim(geo,col, ox+u*c+v*si, y, oz-u*si+v*c, Object.assign({}, o||{}, {ry:ry+((o&&o.ry)||0)})); };
      const UPV=new THREE.Vector3(0,1,0);
      const rod=(col,ox,oz,ry,A_,B_,r)=>{ const c=Math.cos(ry), si=Math.sin(ry), A=new THREE.Vector3(ox+A_[0]*c+A_[2]*si, A_[1], oz-A_[0]*si+A_[2]*c), Bv=new THREE.Vector3(ox+B_[0]*c+B_[2]*si, B_[1], oz-B_[0]*si+B_[2]*c), d=Bv.clone().sub(A), e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UPV, d.clone().normalize()),"YXZ");
        prim(geo_("rod",()=>new THREE.CylinderGeometry(1,1,1,7)), col, (A.x+Bv.x)/2,(A.y+Bv.y)/2,(A.z+Bv.z)/2,{rx:e.x, ry:e.y, rz:e.z, sx:r, sz:r, sy:d.length()}); };
      const FR=0x3b2433, BOX=k=>geo_("fbx"+k,()=>new THREE.BoxGeometry(1,1,1));
      /* 🪑 캠핑 의자 2 — 물을 봄 (접이식: X 다리 · 천 앉는 판 · 기댄 등판 · 팔걸이 · 컵 꽂이) */
      [[1.95,0x3f7fe0],[-1.95,0xe5484d]].forEach(([v,col])=>{ const [cx,cz]=P(-1.35,v); const ry=FY+(v>0?-.18:.18);
        part(BOX("s"),col,cx,cz,ry,0,.4,0,{sx:.5,sy:.06,sz:.52}); part(BOX("b"),col,cx,cz,ry,-.27,.66,0,{sx:.06,sy:.5,sz:.52,rz:.2});
        [-.27,.27].forEach(w=>{ rod(FR,cx,cz,ry,[.24,0,w],[-.24,.4,w],.022); rod(FR,cx,cz,ry,[-.24,0,w],[.24,.4,w],.022); part(BOX("a"),FR,cx,cz,ry,.02,.56,w,{sx:.46,sy:.035,sz:.06}); rod(FR,cx,cz,ry,[.22,.4,w],[.22,.56,w],.02); rod(FR,cx,cz,ry,[-.24,.4,w],[-.3,.9,w],.022); });
        part(geo_("cup",()=>new THREE.CylinderGeometry(.045,.04,.09,10)),0xffd23f,cx,cz,ry,.12,.62,.27*(v>0?1:-1)); cols.push([cx+OX,cz+OZ,.42]); busy.push([cx,cz,1.0]); });
      /* 🧊 아이스박스 */
      { const [cx,cz]=P(-1.45,2.85); const ry=FY+.3; part(BOX("c"),0x3fa7ff,cx,cz,ry,0,.19,0,{sx:.36,sy:.36,sz:.56}); part(BOX("l"),0xfffdf7,cx,cz,ry,0,.41,0,{sx:.39,sy:.08,sz:.59});
        [-.17,.17].forEach(w=>part(BOX("h"),FR,cx,cz,ry,0,.5,w,{sx:.04,sy:.1,sz:.04})); part(BOX("hb"),FR,cx,cz,ry,0,.55,0,{sx:.05,sy:.04,sz:.38}); cols.push([cx+OX,cz+OZ,.36]); busy.push([cx,cz,.8]); }
      /* 🎣 낚싯대 걸이 — 기둥 2 · 가로대 · 낚싯대 3 (릴 · 색 손잡이) */
      { const [cx,cz]=P(-2.9,2.6); const ry=FY+Math.PI/2;
        [-.55,.55].forEach(w=>{ part(geo_("rkP",()=>new THREE.CylinderGeometry(.05,.06,1.05,8)),0x8a5a34,cx,cz,ry,0,.52,w); }); part(BOX("rk"),0x9a6a40,cx,cz,ry,0,.98,0,{sx:.08,sy:.08,sz:1.25});
        [[-.38,0xff6b6b],[0,0xffd23f],[.38,0x7fd36a]].forEach(([w,c2])=>{ rod(0xf3efe6,cx,cz,ry,[.42,.02,w],[-.4,1.9,w*.9],.016); rod(c2,cx,cz,ry,[.42,.02,w],[.256,.396,w],.032); part(geo_("rl",()=>new THREE.CylinderGeometry(.06,.06,.05,10)),0x9a9aa6,cx,cz,ry,.25,.5,w+.05,{rx:Math.PI/2}); });
        cols.push([cx+OX,cz+OZ,.7]); busy.push([cx,cz,1.3]); }
      /* ⛺ 텐트 — 문이 호수를 봄 */
      { const [tx,tz]=P(-4.2,-3.1); tent(tx,tz,Math.atan2(fx,fz)+.35,0x2fae8f,0xffd23f); cols.push([tx+OX,tz+OZ,1.05]); busy.push([tx,tz,2.1]); }   /* (텐트 앞 돗자리는 tent() 가 깔아 줌) */
      /* 🪧 「같이 낚시터」 팻말 — 길에서 오면 보임 */
      { const [gx,gz]=P(-2.3,-1.35); const ry=FY+Math.PI;   /* 앞(+u) = 길 쪽 */
        part(geo_("sgP",()=>new THREE.CylinderGeometry(.06,.07,1.4,8)),0x8a5a34,gx,gz,ry,-.1,.7,0);   /* (v786) 말뚝은 판 뒤에 (앞으로 뚫고 나와 「같이」를 가리던 것) */ part(BOX("sg"),0xc48a58,gx,gz,ry,0,1.3,0,{sx:.08,sy:.62,sz:1.4});
        const c=document.createElement("canvas"); c.width=512; c.height=224; const g2=c.getContext("2d"); g2.fillStyle="#fff6e0"; g2.fillRect(0,0,512,224); g2.strokeStyle="#8a5a34"; g2.lineWidth=14; g2.strokeRect(7,7,498,210);
        g2.fillStyle="#2b7fc4"; g2.beginPath(); g2.ellipse(96,112,46,26,0,0,6.283); g2.fill(); g2.beginPath(); g2.moveTo(138,112); g2.lineTo(172,84); g2.lineTo(172,140); g2.closePath(); g2.fill(); g2.fillStyle="#fff"; g2.beginPath(); g2.arc(76,104,7,0,6.283); g2.fill();
        g2.fillStyle="#3b2433"; g2.textAlign="center"; g2.textBaseline="middle"; g2.font="900 64px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText("같이 낚시터",340,92); g2.font="800 34px sans-serif"; g2.fillStyle="#2b7fc4"; g2.fillText("FISHING SPOT",340,158);
        const tx2=new THREE.CanvasTexture(c); tx2.encoding=THREE.sRGBEncoding; const sm=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.57), new THREE.MeshStandardMaterial({map:tx2, roughness:.9, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-4}));
        const cr=Math.cos(ry), sr=Math.sin(ry); sm.position.set(gx+.045*cr+OX,1.3,gz-.045*sr+OZ); sm.rotation.y=ry+Math.PI/2; G.add(sm); G.userData.fishSign=sm; cols.push([gx+OX,gz+OZ,.25]); busy.push([gx,gz,.8]); }
      /* 🛶 작은 배 — 부두 옆에 묶어 둠 (물 밑은 물에 가려 떠 보임) */
      { const [bx,bz]=P(2.35,-1.7); const ry=FY-.1;   /* (v784) 반대쪽 물 위로 (물가 얼음에 반쯤 묻혀 깨져 보이고 낚시 화면 앞을 가리던 것) */
        part(geo_("hull",()=>new THREE.SphereGeometry(1,18,8,0,6.283,Math.PI/2,Math.PI/2)),0xff9a3d,bx,bz,ry,0,-.06,0,{sx:1.05,sy:.36,sz:.46});
        part(geo_("hin",()=>new THREE.CircleGeometry(1,18)),0x8a5a34,bx,bz,ry,0,-.075,0,{rx:-Math.PI/2,sx:.97,sy:.41,sz:1});   /* 안쪽 바닥 (sy = 로컬 세로 = 옆) */
        part(BOX("bs"),0xc48a58,bx,bz,ry,.15,-.03,0,{sx:.16,sy:.05,sz:.86}); rod(0xc48a58,bx,bz,ry,[-.2,.0,.32],[.75,-.12,.62],.03);
        { const cr=Math.cos(ry), sr=Math.sin(ry), [px2,pz2]=P(-.53+1.88,-.86); rod(0xe8d2a6,0,0,0,[bx-.95*cr,.0,bz+.95*sr],[px2,.36,pz2],.012); }   /* 배 → 부두 기둥 밧줄 */
        (SPOT.boats=SPOT.boats||[]).push([bx+OX,bz+OZ]); busy.push([...P(1.9,1.55),1.6]); }   /* 나무 자리가 안 바뀌게 예전 자리 그대로 */
      /* 🌾 갈대 — 물가 몇 군데 (부두 옆 · 호수 둘레) */
      const reed=(ex2,ez2,n,sd)=>{ for(let i=0;i<n;i++){ const a=sd+i*2.399, r=.18+((i*37)%10)/22, x=ex2+Math.cos(a)*r, z=ez2+Math.sin(a)*r, h=.62+((i*53)%10)/22;
          prim(geo_("rdS",()=>new THREE.CylinderGeometry(.014,.02,1,5)),0x5d9b3e,x,-.2+h/2,z,{sy:h, rx:Math.cos(a)*.08, rz:Math.sin(a)*.08}); if(i%2===0) prim(geo_("rdH",()=>new THREE.CylinderGeometry(.04,.04,.16,7)),0x8a5a34,x,-.2+h+.02,z); } };
      [[.06,1.8],[.06,-1.65],[-.02,-4.2]].forEach(([u,v],k)=>{ const [rx2,rz2]=P(u,v); reed(rx2,rz2,7,k); });
      [.9,2.0,2.9,3.7,4.6,5.5].forEach((t,k)=>{ const a=Math.atan2(sz-lz,sx-lx)+t; reed(lx+Math.cos(a)*rx*.98, lz+Math.sin(a)*rz*.98, 6, k+3); });
      /* ═══ (v746) 사용자: 「호수 섬 자체가 뭔가 낚시를 위한 공간이라는 느낌이 안 들어」 — 섬 전체를 낚시터로 ═══
         호수 크게(지도 rx 11.5 · rz 8.5) · 물가 둘레 잔디(나무 안 심음) · 작은 낚시 자리 3곳(부두 · 등불 · 양동이 · 벤치) · 🧔 낚시꾼 Finn(부두 끝에 앉아 낚시 · 누르면 영어 한마디 + 팁)
         🐟 물고기 도감 오두막(어항) · 🏆 낚시 대회 게시판 · 🐟 큰 물고기 조각(입구) · 부표 · 배 하나 더 · 연잎 더 · 오리 · 튀어 오르는 물고기(tick)
         여기 무작위는 따로(LR) — 섬 전체 rnd() 순서(다른 섬 나무 자리)가 바뀌지 않게 */
      const LR=(()=>{ let q=746; return ()=>{ q=(q+0x6D2B79F5)|0; let t=Math.imul(q^q>>>15, 1|q); t=t+Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; })();
      const EP=(a,k)=>[lx+Math.cos(a)*rx*k, lz+Math.sin(a)*rz*k], A0=Math.atan2(sz-lz, sx-lx);
      for(let a=0;a<6.283;a+=.2){ const [x,z]=EP(a,1.22); busy.push([x,z,2.4]); }   /* 물가에서 3~4m 는 잔디 (나무가 물가를 막아 호수가 숲속 웅덩이처럼 보이던 것) */
      const canvasPlane=(w,h,draw,cw,ch)=>{ const c=document.createElement("canvas"); c.width=cw||512; c.height=ch||Math.round((cw||512)*h/w); const g2=c.getContext("2d"); draw(g2,c.width,c.height);
        const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshStandardMaterial({map:t, roughness:.9, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-4})); };
      const putPlane=(m,x,y,z,ry)=>{ m.position.set(x+OX,y,z+OZ); m.rotation.y=ry; G.add(m); return m; };
      const fishIcon=(g2,cx,cy,r,col)=>{ g2.fillStyle=col; g2.beginPath(); g2.ellipse(cx,cy,r,r*.56,0,0,6.283); g2.fill(); g2.beginPath(); g2.moveTo(cx+r*.9,cy); g2.lineTo(cx+r*1.6,cy-r*.6); g2.lineTo(cx+r*1.6,cy+r*.6); g2.closePath(); g2.fill(); g2.fillStyle="#fff"; g2.beginPath(); g2.arc(cx-r*.45,cy-r*.12,r*.16,0,6.283); g2.fill(); g2.fillStyle="#3b2433"; g2.beginPath(); g2.arc(cx-r*.48,cy-r*.12,r*.08,0,6.283); g2.fill(); };
      const fish3=(x,y,z,o)=>{ o=o||{}; const k=o.s||1, ry=o.ry||0, rz=o.rz||0, col=o.c||0xff9a3d, c=Math.cos(ry), si=Math.sin(ry), W=(u,yy,v)=>[x+u*c+v*si, y+yy, z-u*si+v*c];   /* 통통한 물고기 (앞 = +u) */
        const B0=W(0,0,0); prim(geo_("f3B",()=>new THREE.SphereGeometry(1,16,12)),col,B0[0],B0[1],B0[2],{ry, rz, sx:.62*k, sy:.36*k, sz:.26*k});
        const T0=W(-.62*k*Math.cos(rz),-.62*k*Math.sin(rz),0); prim(geo_("f3T",()=>new THREE.ConeGeometry(.3,.42,4)),col,T0[0],T0[1],T0[2],{ry, rz:rz-Math.PI/2, sx:k, sy:k, sz:.45*k});
        const D0=W(.02*k,.3*k,0); prim(geo_("f3D",()=>new THREE.ConeGeometry(.16,.26,4)),o.f||0xffd23f,D0[0],D0[1],D0[2],{ry, rz:rz+.5, sx:k, sy:k, sz:.3*k});
        [-1,1].forEach(sd=>{ const E0=W(.38*k*Math.cos(rz)-.05*k*Math.sin(rz),.38*k*Math.sin(rz)+.08*k,.2*k*sd); prim(geo_("f3E",()=>new THREE.SphereGeometry(1,10,8)),0xfffdf7,E0[0],E0[1],E0[2],{sx:.085*k,sy:.085*k,sz:.04*k}); const E1=W(.4*k*Math.cos(rz)-.05*k*Math.sin(rz),.4*k*Math.sin(rz)+.08*k,.23*k*sd); prim(geo_("f3E",()=>new THREE.SphereGeometry(1,10,8)),0x2a1d24,E1[0],E1[1],E1[2],{sx:.045*k,sy:.045*k,sz:.02*k}); }); };
      /* 🎣 작은 낚시 자리 (물가에서 호수 가운데 쪽으로 · 폭 1.36) */
      const PIERS=[];
      const pier=(a,len)=>{ const [ex,ez]=EP(a,1), ux=lx-ex, uz=lz-ez, ul=Math.hypot(ux,uz)||1, qx=ux/ul, qz=uz/ul, wx=-qz, wz=qx, ry=Math.atan2(-qz,qx), Q=(u,v)=>[ex+qx*u+wx*v, ez+qz*u+wz*v];
        const n=Math.round((len+.6)/.42); for(let i=0;i<n;i++){ const [x,z]=Q(-.6+i*.42+.21,0); part(BOX("pp"),[0xc48a58,0xb07a4a,0xd09a66][i%3],x,z,ry,0,-.03,0,{sx:.4,sy:.1,sz:1.36,flat:1}); }
        [[len-.55,-.6],[len-.55,.6],[len*.45,-.6],[len*.45,.6]].forEach(([u,v])=>{ const [x,z]=Q(u,v); (SPOT.posts=SPOT.posts||[]).push([x+OX,z+OZ]); prim(geo_("ppP",()=>new THREE.CylinderGeometry(.07,.08,1,8)),0x8a5a34,x,-.22,z); prim(geo_("ppK",()=>new THREE.SphereGeometry(.08,8,6)),0x9a6a40,x,.3,z); });
        { const [x,z]=Q(.1,.5); prim(geo_("plP",()=>new THREE.CylinderGeometry(.035,.035,1.25,6)),FR,x,.62,z); prim(BOX("plB"),FR,x,1.3,z,{sx:.18,sy:.22,sz:.18}); const lm=mesh(new THREE.BoxGeometry(.12,.15,.12),0xffd56a,x,1.3,z,{basic:1,nocast:1}); lm.raycast=()=>{}; (SPOT.bulbs=SPOT.bulbs||[]).push(lm); }
        { const [x,z]=Q(len*.45-.45,-.42); prim(geo_("pbk",()=>new THREE.CylinderGeometry(.14,.11,.22,10)),[0x5aa7ff,0xff9a3d,0x7fd36a][PIERS.length%3],x,.13,z); }
        { const [bx,bz]=Q(-1.5,1.55); const r2=ry+Math.PI;   /* 뿌리 옆 벤치 — 물을 봄 (부두 들어가는 길은 비움) */ part(BOX("bnS"),0xc48a58,bx,bz,r2,0,.42,0,{sx:.42,sy:.07,sz:1.3}); part(BOX("bnB"),0xb07a4a,bx,bz,r2,.2,.7,0,{sx:.06,sy:.36,sz:1.3,rz:-.12});
          [-.55,.55].forEach(w=>part(BOX("bnL"),0x7a4f2c,bx,bz,r2,0,.2,w,{sx:.36,sy:.4,sz:.08})); cols.push([bx+OX,bz+OZ,.45]); busy.push([bx,bz,1.2]); }
        const s0=Q(-.6,0), s1=Q(len,0); bridges.push([s0[0]+OX,s0[1]+OZ,s1[0]+OX,s1[1]+OZ,.78]);   /* .78 = 비스듬한 부두도 칸이 끊기지 않게 (.55 면 대각선에서 끊겨 끝까지 못 감) */ busy.push([...Q(len*.4,0), len*.6+1]);
        const o={a, len, Q, qx, qz, ry, end:Q(len-.75,0)}; PIERS.push(o); return o; };
      const P1=pier(A0+1.75,3.0), P2=pier(A0+3.25,3.4), P3=pier(A0-1.75,2.8);
      SPOT.piers=PIERS.map(o=>[Math.floor(o.end[0]+OX), Math.floor(o.end[1]+OZ)]); PIERS.forEach(o=>{ const F1=o===P2, e=o.Q(o.len-.24,F1?.36:0); (SPOT.tips=SPOT.tips||[]).push([e[0]+OX, e[1]+OZ, o.qx, o.qz, F1?0:.38, "lake"]); });   /* Finn 이 앉은 부두는 그 오른쪽 옆자리 */
      /* 🧔 낚시꾼 Finn — 가운데 건너편 부두 끝에 걸터앉아 낚시 (누르면 영어 한마디 + 낚시 팁) */
      try{ const [fx2,fz2]=P2.Q(P2.len-.42,-.44), fa=.42, fdx=P2.qx*Math.cos(fa)+P2.qz*Math.sin(fa), fdz=P2.qz*Math.cos(fa)-P2.qx*Math.sin(fa);   /* (v784) 왼쪽 끝에 앉아 왼쪽 물을 봄 = 아이가 옆에 나란히 (아이가 Finn 몸속에 서던 것) */ const c=buildAvatar({skin:2, hair:"short", hc:2, style:"overalls", top:3, pc:0, sc:0, hat:"cap", acc:"none"});
        c.g.position.set(fx2+OX,.04,fz2+OZ); c.g.rotation.y=Math.atan2(fdx,fdz); c.legL.rotation.x=c.legR.rotation.x=-1.3; c.armR.rotation.x=-1.05; c.armL.rotation.x=-.75; c.body.position.y=-AVB.leg;
        c.g.traverse(m=>{ m.userData.finn=1; }); G.add(c.g); try{ TOON.scan(c.g); }catch(e){} G.userData.finn=c;
        const H=[fx2+fdx*.3, .62, fz2+fdz*.3], T=[fx2+fdx*1.85, 1.55, fz2+fdz*1.85], Bb=[fx2+fdx*3.3, -.16, fz2+fdz*3.3];
        rod(0x3b2433,0,0,0,H,T,.022); rod(0xf3efe6,0,0,0,T,[Bb[0],Bb[1]+.06,Bb[2]],.006); prim(geo_("bbR",()=>new THREE.SphereGeometry(.07,10,8)),0xff4d4d,Bb[0],Bb[1]+.05,Bb[2],{sy:.8}); prim(geo_("bbW",()=>new THREE.SphereGeometry(.07,10,8)),0xfffdf7,Bb[0],Bb[1]-.02,Bb[2],{sy:.6});
        SPOT.finn=[fx2+OX,1.55,fz2+OZ]; SPOT.finnBob=[Bb[0]+OX,Bb[2]+OZ]; }catch(e){ console.warn("finn", e); }
      /* 🐟 물고기 도감 오두막 (어항) · 🏆 낚시 대회 게시판 — 캠프 건너편 (길에서 오면 보임) */
      { const [hx,hz]=P(-4.6,5.0); const ry=FY+Math.PI*.75, c=Math.cos(ry), si=Math.sin(ry), W=(u,v)=>[hx+u*c+v*si, hz-u*si+v*c];
        part(BOX("hF"),0x9a6a40,hx,hz,ry,0,.08,0,{sx:2.4,sy:.16,sz:2.9}); part(BOX("hW"),0xd09a66,hx,hz,ry,-1.12,1.05,0,{sx:.14,sy:1.9,sz:2.9});
        [-1.38,1.38].forEach(v=>part(BOX("hS"),0xc48a58,hx,hz,ry,-.1,1.05,v,{sx:2.2,sy:1.9,sz:.14}));
        part(BOX("hC"),0xb07a4a,hx,hz,ry,.95,.55,0,{sx:.55,sy:.95,sz:2.7}); part(BOX("hCt"),0xe8d2a6,hx,hz,ry,.95,1.05,0,{sx:.62,sy:.06,sz:2.8});
        part(BOX("aqF"),0x3b2433,hx,hz,ry,.9,1.42,0,{sx:.5,sy:.66,sz:1.7}); part(BOX("aqW"),0x7fd7f0,hx,hz,ry,.9,1.42,0,{sx:.46,sy:.6,sz:1.64});
        const aq=canvasPlane(1.6,.56,(g2,w,h)=>{ const gr=g2.createLinearGradient(0,0,0,h); gr.addColorStop(0,"#bff0ff"); gr.addColorStop(1,"#3fa7d8"); g2.fillStyle=gr; g2.fillRect(0,0,w,h);
          g2.fillStyle="#2f8f4f"; [[40,h],[70,h],[w-60,h]].forEach(([x])=>{ g2.beginPath(); g2.moveTo(x,h); g2.quadraticCurveTo(x-18,h*.55,x+6,h*.25); g2.quadraticCurveTo(x+4,h*.6,x+16,h); g2.fill(); });
          g2.fillStyle="#e8d2a6"; g2.fillRect(0,h-16,w,16); fishIcon(g2,150,70,30,"#ff9a3d"); fishIcon(g2,300,112,22,"#ffd23f"); fishIcon(g2,410,58,26,"#ff6b9a");
          g2.fillStyle="rgba(255,255,255,.8)"; [[120,30,5],[136,18,4],[330,80,4],[344,66,3]].forEach(([x,y,r])=>{ g2.beginPath(); g2.arc(x,y,r,0,6.283); g2.fill(); }); }, 512);
        { const [ax2,az2]=W(1.16,0); putPlane(aq,ax2,1.42,az2,ry+Math.PI/2); }
        /* 줄무늬 차양 + 지붕 + 지붕 위 큰 물고기 */
        for(let i=0;i<7;i++){ const v=-1.35+i*.45+.225; part(BOX("awn"),i%2?0xfffdf7:0x3f8fe8,hx,hz,ry,1.25,2.02,v,{sx:.9,sy:.05,sz:.45,rz:-.32}); }
        part(BOX("hR"),0x3f7fe0,hx,hz,ry,-.2,2.12,0,{sx:2.6,sy:.14,sz:3.1,rz:.12});
        { const [rx3,rz3]=W(-.2,0); fish3(rx3,2.75,rz3,{s:1.15,ry:ry+Math.PI/2,c:0xff9a3d}); }
        const sg=canvasPlane(2.0,.5,(g2,w,h)=>{ g2.fillStyle="#fff6e0"; g2.fillRect(0,0,w,h); g2.strokeStyle="#8a5a34"; g2.lineWidth=10; g2.strokeRect(5,5,w-10,h-10); fishIcon(g2,62,h/2,26,"#2b7fc4");
          g2.fillStyle="#3b2433"; g2.textAlign="center"; g2.textBaseline="middle"; g2.font="900 58px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText("물고기 도감",w/2+38,h/2+2); }, 512);
        { const [sx3,sz3]=W(1.62,0); putPlane(sg,sx3,2.42,sz3,ry+Math.PI/2); part(BOX("sgb"),0x8a5a34,hx,hz,ry,1.58,2.42,0,{sx:.05,sy:.56,sz:2.06}); }
        [[-1,-1.3],[-1,1.3],[1,-1.3],[1,1.3],[0,0],[0,-1],[0,1]].forEach(([u,v])=>{ const [x,z]=W(u,v); cols.push([x+OX,z+OZ,.55]); }); busy.push([hx,hz,3.0]);
        { const [lx3,lz3]=W(1.7,0); SPOT.fdex=[lx3+OX,1.9,lz3+OZ]; SPOT.fhut=[hx+OX,hz+OZ]; }
        /* 🏆 게시판 — 오두막 옆 */
        const [bx3,bz3]=W(.9,-2.6); const br=ry;
        [-.75,.75].forEach(v=>part(geo_("bdP",()=>new THREE.CylinderGeometry(.07,.08,2.0,8)),0x8a5a34,bx3,bz3,br,0,1.0,v)); part(BOX("bdB"),0xc48a58,bx3,bz3,br,0,1.35,0,{sx:.08,sy:1.0,sz:1.7}); part(BOX("bdR"),0x7a4f2c,bx3,bz3,br,0,1.92,0,{sx:.3,sy:.08,sz:1.9});
        const bd=canvasPlane(1.56,.9,(g2,w,h)=>{ g2.fillStyle="#fff6e0"; g2.fillRect(0,0,w,h); g2.fillStyle="#ffd23f"; g2.fillRect(0,0,w,74); g2.fillStyle="#3b2433"; g2.textAlign="center"; g2.textBaseline="middle";
          g2.font="900 46px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText("🏆 낚시 대회",w/2,40); g2.font="800 34px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText("오후 3:30 ~ 8:40",w/2,124); g2.fillText("매시 30분부터 10분",w/2,172);
          g2.fillStyle="#2b7fc4"; g2.font="800 30px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText("가장 큰 물고기를 잡아요!",w/2,228); fishIcon(g2,60,240,18,"#ff9a3d"); fishIcon(g2,w-90,240,18,"#ff6b9a"); }, 512);
        { const c2=Math.cos(br), s2=Math.sin(br); putPlane(bd,bx3+.045*c2,1.35,bz3-.045*s2,br+Math.PI/2); }
        cols.push([bx3+OX,bz3+OZ,.5]); { const [k1,k2]=W(.9,-3.3); cols.push([k1+OX,k2+OZ,.3]); } { const [k1,k2]=W(.9,-1.9); cols.push([k1+OX,k2+OZ,.3]); } busy.push([bx3,bz3,1.4]);
        { const c2=Math.cos(br), s2=Math.sin(br); SPOT.ftb=[bx3+.6*c2+OX,1.9,bz3-.6*s2+OZ]; } }
      /* 🐟 큰 물고기 조각 — 섬 문 안쪽 길가 (멀리서도 「여기 = 낚시」) */
      { const Z=(MAP.zones||[]).find(z=>z.k==="lake"), pth=(MAP.roads||{}).lakeIn; if(Z && Z.gate && pth){ const [gx,gz]=Z.gate, e=pth.p[pth.p.length-1], dx=e[0]-gx, dz=e[1]-gz, dl=Math.hypot(dx,dz)||1, nx2=dz/dl, nz2=-dx/dl;
        const px=gx+dx*.55+nx2*2.6, pz=gz+dz*.55+nz2*2.6; prim(geo_("stP",()=>new THREE.CylinderGeometry(.75,.85,.55,12)),0xb9b9c4,px,.27,pz); prim(geo_("stP2",()=>new THREE.CylinderGeometry(.6,.7,.12,12)),0x9a9aa6,px,.6,pz);
        prim(geo_("stR",()=>new THREE.CylinderGeometry(.05,.05,1.0,6)),0x8a8a96,px,1.1,pz); fish3(px,1.75,pz,{s:1.6,ry:Math.atan2(-dz,dx)+Math.PI/2,rz:.38,c:0x3fa7ff,f:0xff9a3d});
        cols.push([px+OX,pz+OZ,.85]); busy.push([px,pz,1.6]); } }
      /* 🔴 부표 · 🛶 배 하나 더 · 🪷 연잎 더 */
      /* (v784) 부표 = 노란 깃발 (빨강 · 하양 공이라 낚시찌와 똑같이 보이던 것) · 호수 가운데로 모음 */
      const buoy=(x,z,wl)=>{ prim(geo_("byC",()=>new THREE.CylinderGeometry(.1,.2,.2,12)),0xffc93d,x,wl+.06,z); prim(geo_("byS",()=>new THREE.CylinderGeometry(.205,.205,.05,12)),0x3b4a6b,x,wl-.01,z); prim(geo_("byP",()=>new THREE.CylinderGeometry(.014,.014,.5,6)),0x3b2433,x,wl+.38,z); prim(geo_("byF",()=>new THREE.BoxGeometry(.2,.13,.012)),0xffc93d,x+.1,wl+.56,z); };
      [[A0+.7,.16],[A0+2.8,.2],[A0-1.4,.2]].forEach(([a,k])=>{ const [x,z]=EP(a,k); buoy(x,z,-.18); });
      { const [bx,bz]=P3.Q(.9,1.3); const ry=P3.ry+.25; part(geo_("hull",()=>new THREE.SphereGeometry(1,18,8,0,6.283,Math.PI/2,Math.PI/2)),0x3fa7ff,bx,bz,ry,0,-.06,0,{sx:1.0,sy:.34,sz:.44}); part(geo_("hin",()=>new THREE.CircleGeometry(1,18)),0x8a5a34,bx,bz,ry,0,-.075,0,{rx:-Math.PI/2,sx:.92,sy:.39,sz:1}); part(BOX("bs"),0xc48a58,bx,bz,ry,0,-.03,0,{sx:.16,sy:.05,sz:.82}); (SPOT.boats=SPOT.boats||[]).push([bx+OX,bz+OZ]); busy.push([bx,bz,1.5]); }
      for(let i=0;i<14;i++){ const a=LR()*6.283, r=.35+Math.sqrt(LR())*.5; kk("isle",LR()<.5?"waterlily_A":"waterlily_B",lx+Math.cos(a)*rx*r,lz+Math.sin(a)*rz*r,{s:.7+LR()*.3,y:-.17,chunk:"m",cast:false}); }
      [A0+.5,A0+1.2,A0+2.2,A0+2.7,A0-1.1,A0-2.2,A0-2.8].forEach((a,k)=>{ const [x,z]=EP(a,.985); reed(x,z,5,k+20); });
      /* 🦆 오리 3마리 · 🐟 튀어 오르는 물고기 — 움직임은 tick (가벼운 모드면 안 움직임) */
      { const ducks=[]; [[.3,.12,0xffd84a,0xffd84a],[.46,-.09,0x9a6a40,0x2f8f4f],[.38,.1,0x9a6a40,0x2f8f4f]].forEach(([k,sp,bc,hc],i)=>{ const D=new THREE.Group();
          const add=(geo,col,x,y,z,o)=>{ const m=new THREE.Mesh(geo, MC(col)); m.position.set(x,y,z); if(o){ if(o.sx) m.scale.set(o.sx,o.sy,o.sz); if(o.rz) m.rotation.z=o.rz; } m.castShadow=false; m.raycast=()=>{}; D.add(m); return m; };
          add(geo_("dkB",()=>new THREE.SphereGeometry(1,12,10)),bc,0,.08,0,{sx:.24,sy:.15,sz:.17}); add(geo_("dkH",()=>new THREE.SphereGeometry(1,12,10)),hc,.17,.27,0,{sx:.1,sy:.1,sz:.1});
          add(geo_("dkN",()=>new THREE.CylinderGeometry(.05,.06,.14,8)),hc,.15,.18,0); add(geo_("dkK",()=>new THREE.ConeGeometry(.04,.11,6)),0xff9a3d,.29,.26,0,{sx:1,sy:1,sz:1,rz:-Math.PI/2});
          add(geo_("dkT",()=>new THREE.ConeGeometry(.06,.12,5)),bc,-.24,.15,0,{sx:1,sy:1,sz:1,rz:Math.PI/2+.7}); [-1,1].forEach(sd=>{ const w=add(geo_("dkW",()=>new THREE.SphereGeometry(1,10,8)),bc===0xfffdf7?0xf0ead8:0x7a4f2c,-.02,.12,.13*sd,{sx:.15,sy:.07,sz:.05}); });
          [-1,1].forEach(sd=>add(geo_("dkE",()=>new THREE.SphereGeometry(.018,6,5)),0x2a1d24,.23,.3,.06*sd));
          D.position.set(OX,-.19,OZ); G.add(D); try{ TOON.scan(D); }catch(e){} ducks.push({g:D, k, sp, a:A0+2+i*2.1, ph:i*1.7}); });
        const J=new THREE.Group(); { const m=new THREE.Mesh(geo_("jfB",()=>new THREE.SphereGeometry(1,12,10)), MC(0xffb347)); m.scale.set(.2,.1,.07); J.add(m); const t=new THREE.Mesh(geo_("jfT",()=>new THREE.ConeGeometry(.08,.12,4)), MC(0xffb347)); t.position.x=-.22; t.rotation.z=Math.PI/2; J.add(t); J.visible=false; J.traverse(o=>{ o.raycast=()=>{}; }); G.add(J); }
        const RG=[0,1].map(()=>{ const m=new THREE.Mesh(geo_("jfR",()=>{ const g=new THREE.RingGeometry(.12,.17,28); g.rotateX(-Math.PI/2); return g; }), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0, depthWrite:false})); m.visible=false; m.raycast=()=>{}; G.add(m); return {m, t:9}; });
        G.userData.lakeLife={ducks, J, RG, jt:3, j:null, rt:0, lx:lx+OX, lz:lz+OZ, rx, rz, cx:MAP.isles ? ((MAP.isles.find(I=>I.k==="lake")||{}).cx||lx)+OX : lx+OX, cz:MAP.isles ? ((MAP.isles.find(I=>I.k==="lake")||{}).cz||lz)+OZ : lz+OZ}; }
      /* ═══ (v747) 🍲 캠프 냄비 · 🍄 줍기 3곳(버섯 · 벌집 · 밤나무) · 🌊 해변 섬 바다 낚시터 ═══ */
      const freeAt=(x,z,r)=>!busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br+r) && !water(x,z) && !onPave(x,z,.5);
      const LI=ISX.find(I=>I.k==="lake");
      /* 🍲 캠프 냄비 — 캠프 옆 모닥불 + 세 발 받침 + 냄비 (누르면 🍳 요리) */
      { let pp=null, pd=1e9; const far=(x,z,S_,r)=>!S_ || Math.hypot(x+OX-S_[0], z+OZ-(S_.length>2?S_[2]:S_[1]))>r;
        for(let u=-1.5;u>=-8;u-=.5) for(let v=-7;v<=7;v+=.5){ const [x,z]=P(u,v); if(water(x,z) || !freeAt(x,z,.85) || (LI && !inIsle(LI,x,z,1.2)) || !far(x,z,SPOT.fhut,5) || !far(x,z,SPOT.ftb,3.6) || !far(x,z,SPOT.fdex,4.2)) continue; const d=Math.hypot(u+3.0,v+.4); if(d<pd){ pd=d; pp=[x,z]; } }   /* 캠프(의자·텐트) 가까이 빈 풀밭 · 도감 오두막·게시판과 떨어져 (이름표가 겹치지 않게) */
        if(pp){ const [cx,cz]=pp;
          for(let i=0;i<9;i++){ const a=i/9*6.283; prim(geo_("cpS",()=>new THREE.SphereGeometry(.11,7,5)),0x9a9aa6,cx+Math.cos(a)*.5,.05,cz+Math.sin(a)*.5,{sy:.6}); }
          [0,1.05,2.1].forEach(a=>prim(geo_("cpL",()=>new THREE.CylinderGeometry(.065,.065,.72,7)),0x7a4f2c,cx,.08,cz,{rz:Math.PI/2, ry:a}));
          const f1=mesh(geo_("cpF",()=>new THREE.ConeGeometry(.17,.44,7)),0xff8a2a,cx,.32,cz,{basic:1,nocast:1}), f2=mesh(geo_("cpF2",()=>new THREE.ConeGeometry(.09,.3,6)),0xffe14a,cx,.3,cz,{basic:1,nocast:1}); f1.raycast=f2.raycast=()=>{};
          [0,2.094,4.189].forEach(a=>rod(0x5a3a22,0,0,0,[cx+Math.cos(a)*.66,0,cz+Math.sin(a)*.66],[cx,1.34,cz],.03)); rod(0x3b2433,0,0,0,[cx,1.3,cz],[cx,.9,cz],.012);
          prim(geo_("cpP",()=>new THREE.CylinderGeometry(.3,.23,.34,14)),0x3b3b44,cx,.72,cz); prim(geo_("cpR",()=>new THREE.TorusGeometry(.3,.035,6,18)),0x55555f,cx,.89,cz,{rx:Math.PI/2});
          prim(geo_("cpT",()=>new THREE.CircleGeometry(.28,16)),0xffb347,cx,.875,cz,{rx:-Math.PI/2}); [[.08,.05],[-.09,-.04],[.02,-.11]].forEach(([a,b],i)=>prim(geo_("cpV",()=>new THREE.SphereGeometry(.05,8,6)),[0xff8a2a,0x7fd36a,0xfff6e0][i],cx+a,.89,cz+b,{sy:.5}));
          prim(geo_("cpH",()=>new THREE.TorusGeometry(.26,.012,5,14,Math.PI)),0x3b2433,cx,.9,cz,{ry:.6});
          { const [lx4,lz4]=[cx+1.05,cz+.2]; prim(geo_("cpSt",()=>new THREE.CylinderGeometry(.2,.22,.36,10)),0x9a6a40,lx4,.18,lz4); prim(geo_("cpSt2",()=>new THREE.CylinderGeometry(.19,.19,.02,10)),0xd9b07a,lx4,.37,lz4); cols.push([lx4+OX,lz4+OZ,.3]); }
          cols.push([cx+OX,cz+OZ,.6]); busy.push([cx,cz,1.4]); SPOT.camppot=[cx+OX,1.15,cz+OZ]; } }
      /* 🍄 줍기 — 호수 둘레 숲 (자리마다 하루 한 번 · 주운 날은 반짝이·열매가 숨음 · fgDraw) */
      { const FGG={}, used=[]; G.userData.fg=FGG;
        [["mushroom",A0+2.5],["honey",A0-2.6],["chestnut",A0+3.95]].forEach(([k,a0])=>{ let pt=null;
          for(let d=0; d<2.6 && !pt; d+=.12) for(const sg of [1,-1]){ for(const k2 of [1.4,1.52,1.3,1.62]){ const [x,z]=EP(a0+d*sg,k2); if(freeAt(x,z,1.2) && (!LI || inIsle(LI,x,z,1.6)) && !used.some(([ux,uz])=>Math.hypot(ux-x,uz-z)<5.5)){ pt=[x,z]; break; } } if(pt) break; }
          if(!pt) return; const [x,z]=pt; used.push(pt); const g=new THREE.Group(); g.position.set(x+OX,0,z+OZ); G.add(g); const rdy=new THREE.Group(); g.add(rdy);
          const add=(par,geo,col,px,py,pz,o)=>{ o=o||{}; const m=new THREE.Mesh(geo, o.basic?new THREE.MeshBasicMaterial({color:LIN(col)}):MC(col)); m.position.set(px,py,pz); if(o.s) m.scale.set(o.s[0],o.s[1],o.s[2]); if(o.r) m.rotation.set(o.r[0],o.r[1],o.r[2]); m.castShadow=!o.nc; m.receiveShadow=true; par.add(m); return m; };
          if(k==="mushroom"){ add(g, geo_("fgLog",()=>new THREE.CylinderGeometry(.22,.26,1.4,10)),0x8a5a34,0,.22,0,{r:[0,.5,Math.PI/2]}); add(g, geo_("fgLogE",()=>new THREE.CircleGeometry(.22,10)),0xd9b07a,Math.cos(.5)*.701,.22,-Math.sin(.5)*.701,{r:[0,.5+Math.PI/2,0]});
            add(g, geo_("fgMoss",()=>new THREE.SphereGeometry(.2,8,6)),0x5f9a3e,-.2,.38,.12,{s:[1.6,.4,1]});
            [[.38,.42,1.0],[.56,.3,.75],[-.3,-.45,.9],[-.05,-.62,.65],[.62,-.25,.6]].forEach(([px,pz,sc])=>{ add(rdy, geo_("fgMs",()=>new THREE.CylinderGeometry(.05,.065,.24,8)),0xfff6e0,px,.12*sc,pz,{s:[sc,sc,sc]}); add(rdy, geo_("fgMc",()=>new THREE.SphereGeometry(.17,12,8,0,6.283,0,Math.PI/2)),0xe5484d,px,.22*sc,pz,{s:[sc,sc*.9,sc]});
              [[.07,.05],[-.06,.08]].forEach(([a,b])=>add(rdy, geo_("fgMd",()=>new THREE.SphereGeometry(.03,6,5)),0xffffff,px+a*sc,.22*sc+.11*sc,pz+b*sc,{nc:1})); }); }
          if(k==="honey"){ add(g, geo_("fgSt",()=>new THREE.CylinderGeometry(.36,.42,.6,12)),0x8a5a34,0,.3,0); add(g, geo_("fgSt2",()=>new THREE.CylinderGeometry(.35,.35,.02,12)),0xd9b07a,0,.61,0);
            [[.28,.62,0xf2b33d],[.33,.78,0xffc94a],[.28,.94,0xf2b33d],[.2,1.07,0xffc94a]].forEach(([r,y,c])=>add(g, geo_("fgH"+r,()=>new THREE.SphereGeometry(r,14,8)),c,0,y,0,{s:[1,.42,1]})); add(g, geo_("fgHd",()=>new THREE.CircleGeometry(.07,10)),0x3b2433,0,.8,.31);
            add(rdy, geo_("fgDrip",()=>new THREE.SphereGeometry(.07,8,6)),0xffa51f,.24,.66,.18,{s:[1,1.5,1]}); [[.5,1.05,.1],[-.42,.9,.3],[.1,1.35,-.35]].forEach(([a,b,c2])=>{ add(rdy, geo_("fgBee",()=>new THREE.SphereGeometry(.055,8,6)),0xffd23f,a,b,c2,{s:[1.3,1,1],nc:1}); add(rdy, geo_("fgBeeW",()=>new THREE.SphereGeometry(.04,6,5)),0xffffff,a,b+.05,c2,{s:[1,.4,1.3],nc:1}); }); }
          if(k==="chestnut"){ add(g, geo_("fgTr",()=>new THREE.CylinderGeometry(.15,.22,1.7,8)),0x7a4f2c,0,.85,0); [[0,2.05,0,.9],[.45,1.8,.2,.62],[-.42,1.85,-.15,.66],[.05,1.75,-.5,.6]].forEach(([a,b,c2,r])=>add(g, geo_("fgCn"+r,()=>new THREE.SphereGeometry(r,12,10)),0x4f8f3a,a,b,c2));
            [[.55,1.6,.45],[-.5,1.62,.35],[.2,1.5,.7],[.66,1.95,-.2]].forEach(([a,b,c2])=>add(rdy, geo_("fgBur",()=>new THREE.IcosahedronGeometry(.13,0)),0x9ccf4a,a,b,c2,{nc:1}));
            [[.5,.4],[-.35,.55],[.15,-.6]].forEach(([a,c2])=>add(rdy, geo_("fgNut",()=>new THREE.SphereGeometry(.08,8,6)),0x7a3f1c,a,.06,c2,{s:[1,.8,1]})); }
          const sp=add(rdy, geo_("fgSp",()=>new THREE.OctahedronGeometry(.12,0)),0xfff3a0,0,k==="chestnut"?2.75:1.55,0,{basic:1,nc:1}); sp.userData.spin=1;
          g.traverse(m=>{ if(m.isMesh) m.raycast=()=>{}; });
          cols.push([x+OX,z+OZ,k==="chestnut"?.45:.62]); busy.push([x,z,1.8]); FGG[k]={g, rdy, p:[x+OX,k==="chestnut"?1.6:1.2,z+OZ]}; try{ TOON.scan(g); }catch(e){} });
        SPOT.fg=Object.keys(FGG).map(k=>({k, p:FGG[k].p})); setTimeout(fgDraw, 0); }
      /* 🌊 해변 섬 바다 낚시터 — 등대 모래섬 남쪽 끝에서 바다로 긴 부두 + 끝 넓은 판(벤치 · 등불 · 미끼 통 · 구명 튜브) · 「바다 낚시터」 팻말 · 바다 부표 */
      { const BI=ISX.find(I=>I.k==="beach"); if(BI){ const X=BI.cx, e=rr(BI,Math.PI/2), z0=BI.cz+e-1.7, z1=BI.cz+e+5.4, D2=2.4, ze=z1+D2/2;
        const PC=[0xc48a58,0xb07a4a,0xd09a66,0xb98252]; let i=0; for(let z=z0; z<z1-.01; z+=.42, i++) prim(BOX("spW"),PC[i%4],X,.02,z+.21,{sx:1.6,sy:.1,sz:.4,flat:1});
        for(let j=0; j*.42<D2-.01; j++) prim(BOX("spE"),PC[(j+1)%4],X,.02,z1+.21+j*.42,{sx:3.4,sy:.1,sz:.4,flat:1});
        for(let z=z0+.9; z<z1; z+=1.9) [-1,1].forEach(sd=>{ prim(geo_("spP",()=>new THREE.CylinderGeometry(.08,.09,1.5,8)),0x7a4f2c,X+sd*.86,-.58,z); prim(geo_("spPk",()=>new THREE.CylinderGeometry(.05,.05,.48,6)),0x8a5a34,X+sd*.86,.3,z); });
        [[-1.62,z1+.1],[1.62,z1+.1],[-1.62,z1+D2-.1],[1.62,z1+D2-.1],[-.8,z1+D2-.1],[.8,z1+D2-.1]].forEach(([dx,z])=>{ prim(geo_("spP",()=>new THREE.CylinderGeometry(.08,.09,1.5,8)),0x7a4f2c,X+dx,-.58,z); (SPOT.posts=SPOT.posts||[]).push([X+dx+OX,z+OZ]); prim(geo_("spPk",()=>new THREE.CylinderGeometry(.05,.05,.48,6)),0x8a5a34,X+dx,.3,z); });
        [-1,1].forEach(sd=>{ rod(0xe8d2a6,0,0,0,[X+sd*.86,.48,z0+.9],[X+sd*.86,.48,z1+.1],.022); rod(0xe8d2a6,0,0,0,[X+sd*1.62,.48,z1+.1],[X+sd*1.62,.48,z1+D2-.1],.022); rod(0xe8d2a6,0,0,0,[X+sd*.86,.48,z1+.1],[X+sd*1.62,.48,z1+.1],.022); });
        [-1,1].forEach(sd=>rod(0xe8d2a6,0,0,0,[X+sd*.8,.48,z1+D2-.1],[X+sd*1.62,.48,z1+D2-.1],.022));   /* (v784) 가운데는 난간을 비움 = 낚시하는 자리 (밧줄이 내 몸을 뚫고 지나가던 것) */
        { const lx5=X+1.42, lz5=z1+.3; prim(geo_("plP",()=>new THREE.CylinderGeometry(.035,.035,1.25,6)),FR,lx5,.65,lz5); prim(BOX("plB"),FR,lx5,1.33,lz5,{sx:.2,sy:.24,sz:.2}); const lm=mesh(new THREE.BoxGeometry(.13,.17,.13),0xffd56a,lx5,1.33,lz5,{basic:1,nocast:1}); lm.raycast=()=>{}; (SPOT.bulbs=SPOT.bulbs||[]).push(lm); }
        { const tb=prim(geo_("spTb",()=>new THREE.TorusGeometry(.26,.085,8,18)),0xff5a5a,X+.86,.62,z1-1.2,{ry:Math.PI/2}); prim(geo_("spTw",()=>new THREE.TorusGeometry(.26,.086,8,18,Math.PI/2)),0xffffff,X+.86,.62,z1-1.2,{ry:Math.PI/2}); }   /* (v784) 튜브 · 상자 = 낚시 카메라가 안 지나는 쪽 (유령처럼 비쳐 보이던 것) */
        prim(geo_("pbk",()=>new THREE.CylinderGeometry(.14,.11,.22,10)),0x5aa7ff,X+.62,.13,z1+.36); prim(geo_("spBx",()=>new THREE.BoxGeometry(.5,.3,.36)),0x3fa7ff,X+1.12,.17,z1+.36); prim(geo_("spBl",()=>new THREE.BoxGeometry(.53,.06,.39)),0xfffdf7,X+1.12,.34,z1+.36);
        { const r2=Math.PI, bx=X+1.3, bz=z1+1.35; part(BOX("bnS"),0xc48a58,bx,bz,r2,0,.42,0,{sx:.42,sy:.07,sz:1.2}); part(BOX("bnB"),0xb07a4a,bx,bz,r2,-.2,.7,0,{sx:.06,sy:.36,sz:1.2,rz:.12}); [-.5,.5].forEach(w=>part(BOX("bnL"),0x7a4f2c,bx,bz,r2,0,.2,w,{sx:.36,sy:.4,sz:.08})); cols.push([bx+OX,bz+OZ,.3]); }   /* (v780) 의자 = 옆 난간 쪽 (바다 쪽 끝에 있으면 낚시 화면을 가림) */
        /* 🪧 팻말 — 모래 위 (다리에서 오면 보임) */
        { const gx=X-1.7, gz=z0-.3; prim(geo_("sgP",()=>new THREE.CylinderGeometry(.06,.07,1.4,8)),0x8a5a34,gx,.7,gz+.11); prim(BOX("ssg"),0xc48a58,gx,1.3,gz,{sx:1.5,sy:.66,sz:.08});
          const sg=canvasPlane(1.42,.6,(g2,w,h)=>{ g2.fillStyle="#eafaff"; g2.fillRect(0,0,w,h); g2.strokeStyle="#2b7fc4"; g2.lineWidth=12; g2.strokeRect(6,6,w-12,h-12); g2.fillStyle="#7fd0f0"; g2.beginPath(); g2.moveTo(0,h-26); for(let x=0;x<=w;x+=32) g2.quadraticCurveTo(x+8,h-40,x+16,h-26), g2.quadraticCurveTo(x+24,h-12,x+32,h-26); g2.lineTo(w,h); g2.lineTo(0,h); g2.fill();
            fishIcon(g2,70,92,30,"#ff9a3d"); g2.fillStyle="#1f4f7a"; g2.textAlign="center"; g2.textBaseline="middle"; g2.font="900 62px 'Pretendard','Noto Sans CJK KR',sans-serif"; g2.fillText("바다 낚시터",300,80); g2.font="800 32px sans-serif"; g2.fillStyle="#2b7fc4"; g2.fillText("SEA FISHING",300,140); }, 512);
          putPlane(sg,gx,1.3,gz-.045,Math.PI); const sb=canvasPlane(1.42,.6,(g2,w,h)=>{ g2.fillStyle="#c48a58"; g2.fillRect(0,0,w,h); }, 64); putPlane(sb,gx,1.3,gz+.045,0); cols.push([gx+OX,gz+OZ,.3]); busy.push([gx,gz,.9]); }
        /* 바다 부표 */ [[-5.4,3.2],[5.2,4.2],[-3.6,9.6],[3.4,10.4]].forEach(([dx,dz])=>buoy(X+dx,z1+D2+dz,-.745));
        bridges.push([X+OX,z0-.5+OZ,X+OX,ze+OZ,.8]); [z1+.6, z1+1.8].forEach(zz=>bridges.push([X-1.3+OX,zz+OZ,X+1.3+OX,zz+OZ,.65])); busy.push([X,z0,2.2]);   /* 끝 판 = 두 줄로 걸음 (판 전체) */
        (SPOT.tips=SPOT.tips||[]).push([X+OX, z1+D2-.2+OZ, 0, 1, 1.05, "sea"]);   /* (v784) 🎣 서는 자리 = [x, z, 보는 쪽 x, z, 옆으로 비킬 수 있는 폭, 물] */ SPOT.sea=[X+OX,.9,z1+D2-.9+OZ]; SPOT.seaEnd=[Math.floor(X+OX), Math.floor(z1+D2-.9+OZ)]; SEA=[X+OX, z1+D2+3.1+OZ]; } }
      G.userData.fishCamp=1; G.userData.fishIsle=1; }
    for(let i=0;i<12;i++){ const a=rnd()*6.28, r=Math.sqrt(rnd())*.82; kk("isle",rnd()<.5?"waterlily_A":"waterlily_B",LK[0]+Math.cos(a)*LK[2]*r,LK[1]+Math.sin(a)*LK[3]*r,{s:.8,y:-.17,chunk:"m",cast:false}); }   /* (v575) 연꽃이 물(-0.2) 밑에 잠겨 안 보이던 것 */
    // 🌾 풍차 밭 (→ 내 마당)
    if(MAP.fields){ /* (v608 · 4단계) 텃밭 섬 = 아이들 「내 밭」 줄 (fieldsBuild) · 풍차 · 캠핑장 */
      const wm=Sx.windmill; kk("isle","building_windmill_yellow",wm[0],wm[1],{s:2.6,chunk:"m",col:1.2,solo:1}); busy.push([wm[0],wm[1],3]);
      const [cx,cz]=Sx.camp; [[cx-1.2,cz+3.6,.5,0xff9a3d,0xffd23f],[cx+1.6,cz-3.4,2.3,0x4fb8c4,0xfff1c4]].forEach(([tx,tz,ry,c1,c2])=>{ tent(tx,tz,ry,c1,c2); busy.push([tx,tz,2.0]); cols.push([tx+OX,tz+OZ,1.0]); }); G.userData.tents=2;
      MAP.fields.slots.forEach(F=>busy.push([F.x,F.z,3.6])); SPOT.farm=[Sx.farm[0]+OX,1.6,Sx.farm[1]+OZ]; }
    else { const [fx,fz]=Sx.farm; disc(fx+3.2,fz+4.6,1.6,PATH);
      for(let gx=0;gx<5;gx++) for(let gz=0;gz<3;gz++){ const x=fx-5.6+gx*2.8, z=fz-2.8+gz*2.8, col=[0xffd23f,0xff9a3d,0x7fd36a,0xff6b6b][(gx+gz*2)%4];
        prim(geo_("fld",()=>new THREE.BoxGeometry(2.0,.12,2.0)), 0x8a5a34, x,.06,z); busy.push([x,z,2.3]);   /* (v576) 점검: 밭 사이(2.8 간격)에 나무가 자람 → 밭 네모 전체를 비움 */ cols.push([x+OX,z+OZ,.95]);
        for(let a=-1;a<=1;a++) for(let b=-1;b<=1;b++){ prim(geo_("crL",()=>new THREE.ConeGeometry(.08,.28,5)), 0x5db95a, x+a*.56,.25,z+b*.56); prim(geo_("crF",()=>new THREE.SphereGeometry(.12,8,6)), col, x+a*.56,.42,z+b*.56); } }
      const wm=Sx.windmill||[fx-1.2,fz-5.2]; kk("isle","building_windmill_yellow",wm[0],wm[1],{s:2.6,chunk:"m",col:1.2,solo:1}); busy.push([wm[0],wm[1],3]); SPOT.farm=[fx+3.2+OX,1.6,fz+1.6+OZ];
      /* ⛺ 캠핑장 — 텐트 2 · 모닥불 자리 · (v576) 점검: KayKit 텐트가 탁자처럼 보임 → 세모 텐트(지붕 2장 · 열린 문 · 받침줄 · 말뚝) */
      [[fx+8,fz+6,-.3,0xff9a3d,0xffd23f],[fx+11,fz+3,.6,0x4fb8c4,0xfff1c4]].forEach(([tx,tz,ry,c1,c2])=>{ tent(tx,tz,ry,c1,c2); busy.push([tx,tz,2.0]); cols.push([tx+OX,tz+OZ,1.0]); });
      G.userData.tents=2; }
    /* 🎡 공원 — ⭕❌ OX 마당 · 🧊 놀이터 · 🎁 보물 상자 (v528 놀이 자리) */
    { const pk=Sx.park; if(!isWinter()) disc(pk.x,pk.z,pk.r,0xa8dc8a); }   /* 겨울 = 눈밭 (예전엔 혼자 초록) */
    { const ox=Sx.ox; SPOT.oxC=[ox[0]+OX,ox[1]+OZ]; busy.push([ox[0],ox[1],4.2]); disc(ox[0],ox[1],3.9,0xe7dcc2,1);
      [[-2,0x7fd3ff,"O"],[2,0xff9a9a,"X"]].forEach(([dx,col,ch])=>{ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"); g.fillStyle="#"+new THREE.Color(col).getHexString(); g.fillRect(0,0,128,128); g.fillStyle="#fff"; g.font="900 96px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(ch,64,70); g.strokeStyle="#3b2433"; g.lineWidth=8; g.strokeRect(4,4,120,120);
        const tx=new THREE.CanvasTexture(c); tx.encoding=THREE.sRGBEncoding; const m=new THREE.Mesh(new THREE.PlaneGeometry(3.1,3.1), new THREE.MeshStandardMaterial({map:tx, roughness:.9, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-16})); m.rotation.x=-Math.PI/2; m.position.set(ox[0]+dx+OX,.03,ox[1]+OZ); m.receiveShadow=true; G.add(m); G.userData["ox"+ch]=m; });
      SPOT.ox=[ox[0]+OX,1.4,ox[1]-2.6+OZ]; [-2.35,2.35].forEach(u=>cols.push([ox[0]+u+OX, ox[1]-4.55+OZ, .42])); }   /* (v787) 전광판 기둥 */
    /* (v576) 점검: 놀이터 = 분홍 상자 + 파란 판(미끄럼틀) · 난간 없는 막대 울타리 → 진짜 놀이 기구 4가지 (미끄럼틀 · 그네 · 시소 · 뺑뺑이) + 난간 울타리 (문 2곳)
       모두 prim(색마다 한 덩어리) · 기구는 얼음땡 마당(반지름 3.5) 밖 · 기둥·울타리만 막음 */
    { const pg=Sx.pg; SPOT.pgC=[pg[0]+OX,pg[1]+OZ]; busy.push([pg[0],pg[1],4]); disc(pg[0],pg[1],3.4,0xf1dca0,1);
      const FC=[0xff7aa8,0xffd23f,0x7fd3ff,0x86dc7c], FR=3.6, gap=i=>i===3||i===4||i===11||i===12, at=i=>{ const a=i/16*6.283; return [pg[0]+Math.cos(a)*FR, pg[1]+Math.sin(a)*FR]; };
      for(let i=0;i<16;i++){ if(gap(i)) continue; const [x,z]=at(i), j=(i+1)%16, gp=gap(j)||gap((i+15)%16), k=gp?1.5:1;   /* 문 양옆 기둥은 굵게 */
        prim(geo_("pgp",()=>new THREE.CylinderGeometry(.08,.08,.7,8)), FC[i%4], x,.35,z,{sx:k, sz:k, sy:gp?1.25:1}); prim(geo_("pgb",()=>new THREE.SphereGeometry(.12,10,8)), 0xfffdf7, x,gp?.98:.76,z,{sx:k,sy:k,sz:k}); cols.push([x+OX,z+OZ,.45]);
        if(gap(j)) continue; const [x2,z2]=at(j), m=(i+.5)/16*6.283, ry=Math.atan2(-Math.sin(m),Math.cos(m));
        [.28,.56].forEach(y=>prim(geo_("pgR",()=>new THREE.BoxGeometry(.06,.07,1.42)), 0xfff6e6, (x+x2)/2,y,(z+z2)/2,{ry})); cols.push([(x+x2)/2+OX,(z+z2)/2+OZ,.45]); }
      SPOT.pg=[pg[0]+OX,1.4,pg[1]+OZ];
      const part=(geo,col,ox,oz,ry,u,y,v,o)=>{ const c=Math.cos(ry), si=Math.sin(ry); prim(geo,col, ox+u*c+v*si, y, oz-u*si+v*c, Object.assign({}, o||{}, {ry:ry+((o&&o.ry)||0)})); };
      const UP=new THREE.Vector3(0,1,0);
      const rod=(col,ox,oz,ry,a,b,r)=>{ const c=Math.cos(ry), si=Math.sin(ry), A=new THREE.Vector3(ox+a[0]*c+a[2]*si, a[1], oz-a[0]*si+a[2]*c), B=new THREE.Vector3(ox+b[0]*c+b[2]*si, b[1], oz-b[0]*si+b[2]*c), d=B.clone().sub(A), e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()),"YXZ");
        prim(geo_("rod",()=>new THREE.CylinderGeometry(1,1,1,7)), col, (A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2,{rx:e.x, ry:e.y, rz:e.z, sx:r, sz:r, sy:d.length()}); };
      const spot=(a,r)=>[pg[0]+Math.cos(a)*r, pg[1]+Math.sin(a)*r];
      /* 🛝 미끄럼틀 — 기둥 4 · 발판 · 지붕 · 뒤 사다리 · 기울어진 미끄럼판(양옆 벽) · 끝 평평 */
      { const a=Math.PI*.82, [x,z]=spot(a,5.1), ry=Math.atan2(-Math.sin(a),Math.cos(a)), P=(g,c,u,y,v,o)=>part(g,c,x,z,ry,u,y,v,o);
        [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([p,q])=>rod(0xff7aa8,x,z,ry,[p*.38,0,q*.38],[p*.38,1.9,q*.38],.06));
        P(geo_("slP",()=>new THREE.BoxGeometry(.9,.1,.9)), 0xffd23f, 0,1.25,0); [-1,1].forEach(p=>P(geo_("slG",()=>new THREE.BoxGeometry(.05,.06,.86)), 0xff7aa8, p*.4,1.62,0));
        P(geo_("slRf",()=>new THREE.ConeGeometry(.78,.55,4)), 0x5aa7ff, 0,2.15,0,{ry:Math.PI/4});
        [-1,1].forEach(p=>rod(0xffd23f,x,z,ry,[p*.27,0,-.8],[p*.27,1.62,-.44],.04)); for(let k=1;k<=4;k++){ const t=k/5; P(geo_("slK",()=>new THREE.BoxGeometry(.54,.05,.06)), 0xfff6e6, 0,t*1.62,-.8+t*.36); }
        const v0=.45, y0=1.25, v1=2.3, y1=.2, dv=v1-v0, dy=y0-y1, L=Math.hypot(dv,dy), ph=Math.atan2(dy,dv), nv=Math.sin(ph)*.1, ny=Math.cos(ph)*.1;
        P(geo_("slC",()=>new THREE.BoxGeometry(.62,.06,1)), 0x46b3ff, 0,(y0+y1)/2,(v0+v1)/2,{rx:ph, sz:L}); [-1,1].forEach(p=>P(geo_("slW",()=>new THREE.BoxGeometry(.05,.18,1)), 0xffd23f, p*.33,(y0+y1)/2+ny,(v0+v1)/2+nv,{rx:ph, sz:L}));
        P(geo_("slE",()=>new THREE.BoxGeometry(.62,.06,.5)), 0x46b3ff, 0,y1-.01,v1+.24); [-1,1].forEach(p=>P(geo_("slEw",()=>new THREE.BoxGeometry(.05,.16,.5)), 0xffd23f, p*.33,y1+.07,v1+.24));
        rod(0xff7aa8,x,z,ry,[0,0,1.6],[0,.72,1.6],.05);
        { const c=Math.cos(ry), si=Math.sin(ry); cols.push([x+OX,z+OZ,.75]); cols.push([x+1.3*si+OX, z+1.3*c+OZ, .4]); } busy.push([x,z,2.6]); }
      /* 🪢 그네 — A자 다리 · 위 막대 · 의자 2 (줄 2개씩) */
      { const a=Math.PI*1.22, [x,z]=spot(a,5.1), ry=Math.atan2(-Math.cos(a),-Math.sin(a)), P=(g,c,u,y,v,o)=>part(g,c,x,z,ry,u,y,v,o);
        [-1.1,1.1].forEach(u=>{ [-1,1].forEach(q=>rod(0xff9a3d,x,z,ry,[u,0,q*.62],[u,1.9,0],.065)); rod(0xff9a3d,x,z,ry,[u,.55,-.45],[u,.55,.45],.035); });
        rod(0xff6b6b,x,z,ry,[-1.25,1.9,0],[1.25,1.9,0],.075);
        [[-.5,0x7fd36a],[.5,0xff7aa8]].forEach(([u,c])=>{ [-1,1].forEach(q=>rod(0x8a8a96,x,z,ry,[u+q*.17,1.88,0],[u+q*.17,.55,0],.014)); P(geo_("swS2",()=>new THREE.BoxGeometry(.42,.06,.24)), c, u,.52,0); });
        { const c=Math.cos(ry), si=Math.sin(ry); [-1.1,1.1].forEach(u=>cols.push([x+u*c+OX, z-u*si+OZ, .45])); } busy.push([x,z,2.3]); }
      /* ⚖️ 시소 — 세모 받침 · 기운 판 · 손잡이 · 앉는 자리 */
      { const a=Math.PI*1.85, [x,z]=spot(a,5.0), ry=-a, P=(g,c,u,y,v,o)=>part(g,c,x,z,ry,u,y,v,o), tl=.2;
        P(geo_("ssF",()=>new THREE.CylinderGeometry(.3,.3,.42,3)), 0xff6b6b, 0,.15,0,{rx:-Math.PI/2}); P(geo_("ssA",()=>new THREE.CylinderGeometry(.06,.06,.5,8)), 0x8a8a96, 0,.42,0,{rx:Math.PI/2});
        P(geo_("ssB",()=>new THREE.BoxGeometry(2.7,.08,.3)), 0xffd23f, 0,.47,0,{rz:tl});
        [-1,1].forEach(p=>{ const u=p*1.0, y=.47+Math.sin(tl)*u; P(geo_("ssH",()=>new THREE.CylinderGeometry(.03,.03,.32,6)), 0x3b2433, u*Math.cos(tl),y+.2,0); P(geo_("ssT",()=>new THREE.CylinderGeometry(.03,.03,.34,6)), 0x3b2433, u*Math.cos(tl),y+.36,0,{rx:Math.PI/2});
          const u2=p*1.22, y2=.47+Math.sin(tl)*u2; P(geo_("ssS",()=>new THREE.BoxGeometry(.32,.07,.34)), 0x5aa7ff, u2*Math.cos(tl),y2+.07,0,{rz:tl}); });
        cols.push([x+OX,z+OZ,.5]); busy.push([x,z,2.0]); }
      /* 🎠 뺑뺑이 — 둥근 받침 · 색 4조각 · 가운데 기둥 · 손잡이 4 */
      { const a=Math.PI*1.5, [x,z]=spot(a,5.0), P=(g,c,u,y,v,o)=>part(g,c,x,z,0,u,y,v,o);
        P(geo_("mgB",()=>new THREE.CylinderGeometry(1.0,1.05,.14,20)), 0x9a9aa6, 0,.07,0); [0xff6b6b,0xffd23f,0x5aa7ff,0x7fd36a].forEach((c,k)=>P(geo_("mgW"+k,()=>new THREE.CylinderGeometry(.96,.96,.08,6,1,false,k*Math.PI/2,Math.PI/2)), c, 0,.18,0));
        P(geo_("mgC",()=>new THREE.CylinderGeometry(.08,.1,.95,8)), 0xfffdf7, 0,.68,0); P(geo_("pgb",()=>new THREE.SphereGeometry(.12,10,8)), 0xffd23f, 0,1.18,0);
        for(let k=0;k<4;k++){ const b=k*Math.PI/2+Math.PI/4, cx=Math.cos(b)*.78, cz=Math.sin(b)*.78; rod(0xfffdf7,x,z,0,[cx,.22,cz],[cx,.7,cz],.04); rod(0xfffdf7,x,z,0,[cx,.7,cz],[Math.cos(b)*.1,1.0,Math.sin(b)*.1],.035); }
        cols.push([x+OX,z+OZ,1.05]); busy.push([x,z,2.0]); }
      G.userData.pgParts=4; }
    /* (v576) 점검: 보물 상자가 노란 테이프 두른 택배 상자 → 진짜 보물 상자: 둥근 뚜껑 · 쇠 띠 · 금테 · 자물쇠 판 · 틈새로 보이는 금화·보석 · 반짝 */
    { const [cx,cz]=Sx.chest; const ch=new THREE.Group(); ch.position.set(cx+OX,0,cz+OZ); ch.rotation.y=Math.PI*.25; ch.userData.v576=1;
      const W_=1.1, H_=.62, D_=.75, WOOD=0xa86b3c, WOOD2=0xc98c55, IRON=0x5f5a6e, GOLD=0xffc93d;
      const add=(par,geo,col,x,y,z,o)=>{ const m=new THREE.Mesh(geo, MC(col)); m.position.set(x,y,z); if(o){ m.rotation.set(o.rx||0,o.ry||0,o.rz||0); if(o.s) m.scale.set(o.s[0],o.s[1],o.s[2]); } par.add(m); return m; };
      const vm=par=>{ const L=[]; par.children.slice().forEach(m=>{ if(m.isMesh && !m.material.vertexColors){ m.updateMatrix(); L.push({g:m.geometry, col:m.material.color.clone().convertLinearToSRGB().getHex(), m:m.matrix.clone()}); par.remove(m); } }); if(L.length){ par.add(vcMerge(L)); L.forEach(e=>e.g.dispose()); } };
      const half=(r,l)=>{ const g=new THREE.CylinderGeometry(r,r,l,16,1,false,0,Math.PI); g.rotateZ(Math.PI/2); return g; };
      const body=new THREE.Group(); ch.add(body);
      add(body,new THREE.BoxGeometry(W_,H_,D_),WOOD,0,H_/2,0); [.2,.42].forEach(y=>add(body,new THREE.BoxGeometry(W_+.01,.025,D_+.01),0x7a4a26,0,y,0));
      [-.38,.38].forEach(x=>add(body,new THREE.BoxGeometry(.1,H_+.02,D_+.03),IRON,x,H_/2,0));
      add(body,new THREE.BoxGeometry(W_+.05,.07,D_+.05),GOLD,0,.035,0); add(body,new THREE.BoxGeometry(W_+.05,.05,D_+.05),GOLD,0,H_-.02,0);
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>add(body,new THREE.BoxGeometry(.13,.13,.13),GOLD,a*(W_/2-.04),.08,b*(D_/2-.04)));
      add(body,new THREE.BoxGeometry(.24,.28,.04),GOLD,0,.46,D_/2+.02); add(body,new THREE.CylinderGeometry(.035,.035,.03,10),0x3b2433,0,.5,D_/2+.045,{rx:Math.PI/2}); add(body,new THREE.BoxGeometry(.03,.08,.03),0x3b2433,0,.44,D_/2+.045);
      add(body,new THREE.SphereGeometry(.42,14,8),0xffd23f,0,H_-.06,0,{s:[1.15,.32,.75]});   // 안에 금화 더미 (열면 보임)
      [[-.2,.04,1.1],[.22,.06,-1.0],[.05,.03,1.3]].forEach(([x,dy,rx])=>add(body,new THREE.CylinderGeometry(.08,.08,.025,12),0xffd23f,x,H_+dy,D_/2-.02,{rx}));   // 틈새 금화
      [[-.36,0xff4b6b],[.34,0x5ad1ff],[-.05,0x7fe36a]].forEach(([x,c],i)=>add(body,new THREE.OctahedronGeometry(.075),c,x,H_+.04+i*.01,D_/2-.06,{s:[1,1.3,1]}));   // 보석
      vm(body);
      const lid=new THREE.Group(); lid.position.set(0,H_,-D_/2); ch.add(lid);
      add(lid,half(D_/2,W_),WOOD2,0,0,D_/2); add(lid,new THREE.BoxGeometry(W_,.02,D_),0x7a4a26,0,.01,D_/2);
      [-.38,.38].forEach(x=>add(lid,half(D_/2+.02,.1),IRON,x,0,D_/2)); [-.54,.54].forEach(x=>add(lid,half(D_/2+.015,.04),GOLD,x,0,D_/2));
      add(lid,new THREE.BoxGeometry(.13,.2,.035),GOLD,0,-.04,D_+.02); add(lid,new THREE.SphereGeometry(.05,10,8),GOLD,0,D_/2+.02,D_/2+.02,{s:[1,.6,1]});
      vm(lid);
      { const c=document.createElement("canvas"); c.width=c.height=64; const g=c.getContext("2d"), gr=g.createRadialGradient(32,32,1,32,32,30); gr.addColorStop(0,"rgba(255,255,230,1)"); gr.addColorStop(.25,"rgba(255,230,140,.7)"); gr.addColorStop(1,"rgba(255,220,120,0)"); g.fillStyle=gr; g.fillRect(0,0,64,64);
        g.fillStyle="rgba(255,255,240,.95)"; g.beginPath(); g.moveTo(32,2); g.lineTo(36,28); g.lineTo(62,32); g.lineTo(36,36); g.lineTo(32,62); g.lineTo(28,36); g.lineTo(2,32); g.lineTo(28,28); g.closePath(); g.fill();
        const mat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), blending:THREE.AdditiveBlending, depthWrite:false, transparent:true}); const SK=[];
        [[.36,.95,.3,.42],[-.3,.82,.32,.3]].forEach(([x,y,z,s])=>{ const sp=new THREE.Sprite(mat); sp.position.set(x,y,z); sp.scale.set(s,s,1); sp.raycast=()=>{}; sp.userData.s=s; sp.userData.noFade=1; ch.add(sp); SK.push(sp); }); G.userData.sparkle=SK; }
      ch.traverse(m=>{ if(m.isMesh) m.castShadow=true; }); ch.userData.noFade=1; G.add(ch); G.userData.chest=ch; G.userData.chestLid=lid; cols.push([cx+OX,cz+OZ,.7]); busy.push([cx,cz,1.3]); SPOT.chest=[cx+OX,1.4,cz+OZ]; }
    // 동네 땅 (열린 동네만) · 길 입구 아치 · 다음 동네 = 🚧
    MAP.hoods.slice(0,HN).forEach((h,i)=>MAP.hoodLots(h,i).forEach(L=>{ L.chunk="h"+i; lots.push(L); busy.push([L.x,L.z,1.6]); }));
    MAP.hoods.forEach((h,i)=>{ if(i<HN) arch(h,i,true); else if(i===HN){ const A=arch(h,i,false); SPOT.nu=[A.x+OX,1.4,A.z+OZ]; SPOT.nuName=h.ic+" "+h.id+" "+h.nm; } else arch(h,i,false); });
    /* (v544) 🏘 마을 시설 9곳 (proto/town-fac.js) — 나무보다 먼저 자리 잡음 */
    try{ if(window.TFAC) TFAC.build({G, OX, OZ, MAP, box, flush, prim, mesh, disc, kk, signTex, SIGNS, busy, cols, SPOT, MC, LIN, geo_, vcMerge}); }catch(e){ console.warn(e); }
    try{ if(window.VIL) VIL.build({G, OX, OZ, MAP, disc, kk, busy, cols, SPOT, MC, LIN, vcMerge}); }catch(e){ console.warn("VIL", e); }   /* (v587) 🍄 버섯 마을 */
    try{ if(window.GUEST) GUEST.build({G, OX, OZ}); }catch(e){ console.warn("GUEST", e); }   /* (v694) 🐾 단어 손님 — 광장 */
    try{ if(window.TPACK) TPACK.build({G, OX, OZ}); }catch(e){ console.warn("PACK", e); }   /* (v754 P6-4) 🤝 다 같이 채우기 상자 · 다리 이름 판 · 동물 숲 */
    try{ if(window.DAYR) DAYR.build({G, OX, OZ}); }catch(e){ console.warn("DAYR", e); }   /* (v696) 🍾 병 편지 · ✨ 반짝 땅 */
    try{ if(window.MG) MG.build({G, OX, OZ, MAP, disc, busy, cols, SPOT, vcMerge}); }catch(e){ console.warn("MG", e); }   /* (v590) 🎮 게임 타워 2채 */
    /* 얕은 물·해변 · 꽃밭 (나무보다 먼저 자리 잡음) */
    ISL.forEach(shore);
    const tryBed=(x,z,r)=>{ if(onPave(x,z,r+.25) || water(x,z) || !MAP.inside(x,z,1.5) || busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br+r*.6)) return; bed(x,z,r,"m"); };
    { for(let k=0;k<16;k++){ const a=k/16*6.283+.2; tryBed(Math.cos(a)*10.2, Math.sin(a)*10.2, .85); } [[14,-8],[-14,-6],[20,8],[-20,8],[8,-26],[-8,-30],[28,-12],[-34,-12],[40,10],[-44,8],[12,64],[-12,64],[46,-34],[-56,-2],[60,-4]].forEach(([x,z])=>tryBed(x,z,.9)); }   /* (v550) 광장 둘레 · 구역마다 꽃밭 */
    // 큰길 가로등
    Object.values(MAP.roads).forEach(r=>{ const Cc=MAP.curve(r.p), end=Cc.L[Cc.L.length-1]; for(let s=6, k=0; s<end-1; s+=6.5, k++){ const A=MAP.at(Cc.Q,Cc.L,s), sd=k%2?1:-1, x=A.x-A.tz*sd*(r.w/2+.45), z=A.z+A.tx*sd*(r.w/2+.45); if(!busy.some(([bx,bz,br])=>Math.hypot(x-bx,z-bz)<br) && !water(x,z)) kk("city","streetlight",x,z,{s:.9,chunk:"m",col:.2}); } });
    MAP.hoods.slice(0,HN).forEach((h)=>laneTrees(h)); MAP.hoods.slice(HN).forEach(h=>laneTrees(h));
    // 동네 길 가로등 (땅 사이 틈)
    MAP.hoods.slice(0,HN).forEach(h=>{ const Cc=MAP.curve(h.p); for(let k=0;k<MAP.PER-1;k+=2){ const s=h.s0+(k+.5)*MAP.GAP, A=MAP.at(Cc.Q,Cc.L,s), sd=(k/2)%2?1:-1; kk("city","streetlight",A.x-A.tz*sd*1.45,A.z+A.tx*sd*1.45,{s:.85,chunk:"m",col:.15}); } });
    doorClear();   /* (v753 P3-2 ③) 문 앞에 나무 안 심게 */
    const LOWD=typeof LOW!=="undefined" && LOW, OLDD=typeof OLDDEV!=="undefined" && OLDDEV; trees(C,OLDD?320:LOWD?520:950,"m"); ISX.forEach(I=>{ if(I.k==="beach") return; trees(I, Math.round(I.R*I.R*(OLDD?.28:LOWD?.45:.8)), "m"); });   /* 느린 기기 = 나무 줄임 · (v714) 옛 아이패드 = 더 줄임 (나무 꼭짓점이 섬의 1/3) */
    drawLots(); if(MAP.fields) fieldsBuild();
    if(myHouse){ const dx=Math.sin(myHouse.face), dz=Math.cos(myHouse.face); SPOT.home=[myHouse.x+OX+dx*1.25,1.3,myHouse.z+OZ+dz*1.25]; SPOT.homeIn=[myHouse.x+OX+dx*1.0,myHouse.z+OZ+dz*1.0]; }
    { const q=OLDD?.6:1; rocks(C, Math.round(200*q), "m"); bushes(C, Math.round(160*q), "m"); ISX.forEach(I=>{ rocks(I, Math.round(I.R*1.5*q), "m"); bushes(I, Math.round(I.R*1.2*q), "m"); }); } clouds();
    // 풀포기 · 들꽃 — (v536) 12칸 구역마다 (화면 밖은 안 그림)
    { const cells={}, CS=24; ISL.forEach(I=>{ for(let k=0;k<I.R*I.R*(OLDD?.25:(typeof LOW!=="undefined" && LOW)?.4:.75);k++){ const a=rnd()*6.28, r=Math.sqrt(rnd())*rr(I,a)*.95, x=I.cx+Math.cos(a)*r, z=I.cz+Math.sin(a)*r; if(water(x,z) || onPave(x,z,.1)) continue; const key=Math.floor(x/CS)+"_"+Math.floor(z/CS); (cells[key]=cells[key]||[]).push([x,z,rnd()]); } });
      const g0=new THREE.ConeGeometry(.05,.24,3); g0.translate(0,.11,0); const f0=new THREE.IcosahedronGeometry(.075,0), d=new THREE.Object3D(), col=new THREE.Color();
      Object.keys(cells).forEach(key=>{ const gs=cells[key], [ci,cj]=key.split("_").map(Number), cx=(ci+.5)*CS, cz=(cj+.5)*CS, sph=new THREE.Sphere(new THREE.Vector3(0,.2,0), CS*.75);
        const geo=g0.clone(); geo.boundingSphere=sph; const im=new THREE.InstancedMesh(geo, MC(0x5aa845), gs.length*3); im.position.set(cx+OX,0,cz+OZ); im.frustumCulled=true; im.userData.grassT=1; /* (v608) three r128 은 InstancedMesh 를 기본으로 안 걸러서(늘 그림) 풀 덩어리 147개가 다 그려지던 것 → 칸마다 둥근 범위로 거름 */ let k=0;
        gs.forEach(([x,z,r])=>{ for(let j=0;j<3;j++){ d.position.set(x-cx+(j-1)*.06,0,z-cz+(j%2)*.04); d.rotation.set((j-1)*.35,r*6,0); d.scale.setScalar(.8+r*.6); d.updateMatrix(); im.setMatrixAt(k++, d.matrix); } }); G.add(im);
        const fl=gs.filter(g=>g[2]<.4); if(!fl.length) return; const fg=f0.clone(); fg.boundingSphere=sph.clone(); const fm=new THREE.InstancedMesh(fg, MC(0xffffff), fl.length); fm.position.set(cx+OX,0,cz+OZ); fm.frustumCulled=true; fm.userData.grassT=2;
        fl.forEach(([x,z,r],i)=>{ d.position.set(x-cx+.15,.08,z-cz-.1); d.rotation.set(0,r*6,0); d.scale.setScalar(1); d.updateMatrix(); fm.setMatrixAt(i,d.matrix); fm.setColorAt(i,col.set([0xff7aa8,0xffd23f,0xffffff,0xb28dff][Math.floor(r*97)%4])); }); G.add(fm); }); }
    for(let i=0;i<10;i++){ const a=i/10*6.283+0.3, d=(MAP.farR||95)+rnd()*30; kk("nature",["mountain_A_grass_trees","mountain_B_grass_trees","hills_A_trees","hills_C_trees"][i%4],Math.cos(a)*d,Math.sin(a)*d,{s:1.6+rnd(),y:-0.76,chunk:"far",cast:false}); }
    merge(); mergeP(); mergeBoards(); walkmap(); lampGlow();
    G.children.forEach(o=>{ if(!o.userData.solo) o.userData.noFade=1; });
    bakeStatic();
    /* (v714) 옛 아이패드 메모리 — 큰 덩어리의 법선·UV·꼭짓점 색은 GPU 에 올린 뒤 JS 쪽 사본을 버림 (위치·순서는 가림 검사·누르기에 그대로 씀) · 그래픽이 끊겼다 돌아오면 다시 시작 카드 */
    if(OLDD) G.children.forEach(c=>{ if(!c.isMesh || c.isInstancedMesh || !c.geometry || !c.geometry.attributes.position || c.geometry.attributes.position.count<2000) return; ["normal","uv","color"].forEach(k=>{ const a=c.geometry.attributes[k]; if(a) a.onUpload(function(){ this.array=null; }); }); });
    setTimeout(syncMine, 600);
    G.userData.at=Date.now(); G.userData.sig=bSig(); onB.forEach(f=>{ try{ f(); }catch(e){ console.warn(e); } }); try{ TOON.scan(G); }catch(e){} try{ snowApply(); }catch(e){ console.warn("snow", e); } dirty=true; }
  /* ═══ (v747b) ❄️ 겨울 섬 — 사용자: 「겨울 시즌이니까 맵도 조금 있으면 변해야 해 · 그거에 대비도 해 줘」
     겨울(12~2월 · 한국 시간 · hySeason) 이면 땅·나무·지붕·바위 윗면에 눈(TOON 셰이더 uSnow — 위를 보는 면만 · 빨강·노랑·파랑처럼 진한 색은 남김 · 길은 그대로)
     · 풀포기·들꽃 숨김 · 호수 가장자리 살얼음 · 눈송이(town-fac) · 처음 오면 「It's snowing!」 한 번 · 봄(3월)이 되면 저절로 돌아옴 · ?season=winter 로 미리 보기 */
  function isWinter(){ try{ return hySeason()==="winter"; }catch(e){ return false; } }
  const TGF=()=>{ try{ return window.TGFX && !TGFX.off(); }catch(e){ return false; } };
  function snowApply(){ const on=isWinter(); G.userData.snow=on; try{ TOON.snow(on?1:0); }catch(e){}
    { const s=G.userData.sea; if(s){ if(!s.material.userData.c0) s.material.userData.c0=s.material.color.clone(); if(on) s.material.color.copy(LIN(0x5b9cc0)); else s.material.color.copy(s.material.userData.c0); } }   /* 겨울 바다 = 차분한 파랑 (형광 하늘색이던 것) */
    G.traverse(o=>{ if(!o.isMesh) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(m && m.isMeshStandardMaterial && !m.userData.win && (m.vertexColors || (m.map && m.map.isCanvasTexture)) && !m.transparent){ m.userData.win=1; m.needsUpdate=true; } }); });   /* 밤 창문 불빛 = 가게 · 시내 건물 재질만 */
    const NO=new Set([PATH,STONE,PAD,PADE,ROAD,ROADE,LANE,LANEE,ASPH,ASPHE,0xb9ac94,0xffd85a].map(c=>MT[c]).filter(Boolean));
    G.traverse(o=>{ if(o.userData.grassT){ o.visible=!on || (o.userData.grassT===1 && !!TGF()); if(o.userData.grassT===1){ if(!o.userData.m0) o.userData.m0=o.material; o.material=on?MC(0x86b09a):o.userData.m0; } } if(o.userData.ice) o.visible=on; });   /* 풀포기 = 서리 맞은 색으로 (예전엔 숨김) · 들꽃만 숨김 */
    if(on){ let toonOn=true; try{ toonOn=!!TOON.on; }catch(e){}
      if(!toonOn){ const g=MT[GRASS]; if(g && !g.userData.snow0){ g.userData.snow0=g.color.clone(); g.color.copy(LIN(0xe8eef3)); } }   /* 툰이 꺼진 기기 = 풀색만 눈색 */
      const skip=o=>{ for(let p=o; p && p!==G; p=p.parent) if(p.userData && p.userData.noSnow) return true; return false; };
      G.traverse(o=>{ if(!o.isMesh || o.isInstancedMesh || skip(o)) return; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ if(!m || !m.isMeshStandardMaterial || m.userData.snow || m.userData.noSnow || m.userData.leg || NO.has(m) || m.transparent || m.polygonOffset || (m.map && m.map.isCanvasTexture)) return; m.userData.snow=1; m.needsUpdate=true; }); }); }
    else { const g=MT[GRASS]; if(g && g.userData.snow0){ g.color.copy(g.userData.snow0); delete g.userData.snow0; } }
    try{ dirty=true; }catch(e){} return on; }
  let helloT=0;   /* 첫눈 알림이 떠 있는 동안 편지 알림은 기다림 (서로 덮어쓰지 않게) */
  function snowHello(){ if(!isWinter() || place!==PL.isle) return; const d=new Date(now()+9*3600e3), y=d.getUTCMonth()<2 ? d.getUTCFullYear()-1 : d.getUTCFullYear(), k="w"+y;   /* 겨울마다 한 번 (12월 · 1~2월 = 같은 겨울) */
    let sv=null; try{ sv=store("hyeng_proto_snow"); }catch(e){} if(sv===k) return; try{ store("hyeng_proto_snow", k); }catch(e){} helloT=performance.now()+5600;
    setTimeout(()=>{ try{ if(place!==PL.isle){ store("hyeng_proto_snow",""); helloT=0; return; } /* (v787) 동굴·집 안에서는 안 띄우고 섬에 나오면 다시 */ say("It's snowing!"); toast("❄️ <b>It's snowing!</b> 눈이 와요!", 2200); }catch(e){} }, 1800); }
  /* 다시 짓기 (땅을 옮겼을 때) */
  function rebuild(){ while(G.children.length){ const o=G.children.pop(); o.traverse(m=>{ if(m.isMesh && m.geometry && !Object.values(KK.R).some(R=>Object.values(R.G).indexOf(m.geometry)>=0)) m.geometry.dispose(); }); }
    [cols,bridges,rects,LANDS,ISL,paved,busy,lots,LAMPS,TREES].forEach(a=>a.length=0); GLOW=null; Object.keys(SPOT).forEach(k=>delete SPOT[k]); seed=7; G.userData={}; build(); }
  /* ── 걸을 수 있는 칸 ── */
  /* (v575) 점검: 밤에 섬에 불이 하나도 안 켜짐 → 가로등 머리에 부드러운 빛(스프라이트 · 빛 계산 없음) · 밤·저녁에만 */
  let GLOW=null; function lampGlow(){ if(GLOW) return; const c=document.createElement("canvas"); c.width=c.height=64; const g=c.getContext("2d"), gr=g.createRadialGradient(32,32,2,32,32,31); gr.addColorStop(0,"rgba(255,240,180,1)"); gr.addColorStop(.35,"rgba(255,214,120,.55)"); gr.addColorStop(1,"rgba(255,200,100,0)"); g.fillStyle=gr; g.fillRect(0,0,64,64);
    const mat=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c), blending:THREE.AdditiveBlending, depthWrite:false, transparent:true}); GLOW=new THREE.Group(); GLOW.visible=false;
    LAMPS.forEach(([x,z,h])=>{ const sp=new THREE.Sprite(mat); sp.scale.set(1.6,1.6,1); sp.position.set(x+OX,h*.93,z+OZ); sp.raycast=()=>{}; GLOW.add(sp);   /* 누르기·가림 검사에 안 걸리게 */ }); GLOW.userData.noFade=1; G.add(GLOW); }
  function night(on){ try{ if(window.VIL) VIL.night(on); }catch(e){} try{ if(TOON.glow) TOON.glow(on ? (tod()==="n"?1:.8) : 0); }catch(e){}   /* 밤 = 창문에 불 */ if(GLOW && GLOW.visible!==!!on){ GLOW.visible=!!on; try{ dirty=true; }catch(e){} } }
  function onBridge(x,z){ return bridges.some(([ax,az,bx,bz,w])=>{ const dx=bx-ax, dz=bz-az, L2=dx*dx+dz*dz, t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L2)), px=ax+dx*t, pz=az+dz*t; return Math.hypot(x-px,z-pz)<=w; }); }
  /* (v762) 🧊 사용자: 「나가기를 누르거나 막 누르다 보면 앱이 멈춘다」 — 집에서 나올 때마다(지은 지 20초 넘으면) 섬 전체를 다시 지어 PC 3초 · 옛 패드는 더 오래 화면이 굳었음
     → 섬 모양을 정하는 것(땅 주인·집 모양·내 집·계절·날짜·다리)이 바뀌었을 때만 다시 지음 */
  function bSig(){ const me=myKey(), day=Math.floor((Date.now()+9*3600e3)/864e5); let mine=[]; const t=f=>{ try{ return f(); }catch(e){ return null; } };
    const L=Object.keys(SRV||{}).sort().map(id=>{ const q=SRV[id]||{}; if(q.k===me){ mine=[id, String(q.n||""), q.fd==null?"":String(q.fd), String(q.fc||"")]; return [id,"me"]; } return [id, q.k, q.n, q.h||"", q.f||"", q.t||"", q.fd==null?"":String(q.fd), q.fc||""]; });
    return JSON.stringify([L, mine, me, !!srvOk, t(myLotId), t(myStyle), t(()=>HOMEX.floors()), t(()=>tierOf(studyDays())), t(isWinter), day, (MAP.broken||[]).length]); }
  function walkmap(){ W.fill(0);
    /* (v762) 막힌 동그라미는 둘레 칸만 표시 (전엔 칸 7만 8천 × 동그라미 1천 8백 = 1.8초) — 결과는 같음 */
    const CB=new Uint8Array(N*N); cols.forEach(([cx,cz,r])=>{ const x0=Math.max(0,Math.floor(cx-r-.5)), x1=Math.min(N-1,Math.ceil(cx+r-.5)), z0=Math.max(0,Math.floor(cz-r-.5)), z1=Math.min(N-1,Math.ceil(cz+r-.5)); for(let a=x0;a<=x1;a++) for(let b=z0;b<=z1;b++) if(!CB[a*N+b] && Math.hypot(a+.5-cx,b+.5-cz)<r) CB[a*N+b]=1; });
    for(let gx=0;gx<N;gx++) for(let gz=0;gz<N;gz++){ const x=gx+.5, z=gz+.5, lx=x-OX, lz=z-OZ; let ok=ISL.some(I=>inIsle(I,lx,lz,.45)) && !water(lx,lz);
      if(onBridge(x,z)) ok=true;
      if(ok && lots.some(L=>L.owner && Math.abs(lx-L.x)<.95 && Math.abs(lz-L.z)<.95)) ok=false;   // 집 자리
      if(ok && CB[gx*N+gz]) ok=false;
      if(ok && rects.length && rects.some(r=>x>r[0] && x<r[2] && z>r[1] && z<r[3])) ok=false;
      W[gx*N+gz]=ok?1:0; }
    if(SPOT.homeIn){ const a=[Math.floor(SPOT.homeIn[0]),Math.floor(SPOT.homeIn[1])]; W[a[0]*N+a[1]]=1; SPOT.door=a; }
    ensureDoors(); }
  /* (v528) 사용자: "나가는 길에 집이 있는 형태는 절대 안 돼 — 이러지도 저러지도 못해"
     → 모든 집 문 앞 칸에서 광장까지 걸어갈 수 있는지 길찾기로 확인 · 막혔으면 문에서 길 쪽으로 곧게 길을 틈 (집은 늘 길을 봄) */
  function reachFrom(sx,sz){ const seen=new Uint8Array(N*N), Q=[sx*N+sz]; if(!W[sx*N+sz]) return seen; seen[sx*N+sz]=1;
    for(let h=0;h<Q.length;h++){ const v=Q[h], x=Math.floor(v/N), z=v%N; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+a, nz=z+b; if(nx<0||nz<0||nx>=N||nz>=N) continue; const k=nx*N+nz; if(seen[k]||!W[k]) continue; seen[k]=1; Q.push(k); } } return seen; }
  function doorCellOf(L){ const dx=Math.sin(L.face), dz=Math.cos(L.face); for(let s=1.15;s<=3.2;s+=.25){ const x=Math.floor(L.x+OX+dx*s), z=Math.floor(L.z+OZ+dz*s); if(Math.abs(x+.5-L.x-OX)<.95 && Math.abs(z+.5-L.z-OZ)<.95) continue; return [x,z]; } return [Math.floor(L.x+OX+dx*1.5), Math.floor(L.z+OZ+dz*1.5)]; }
  function plazaCell(){ for(let r=3;r<8;r++){ const x=OX, z=OZ+r; if(W[x*N+z]) return [x,z]; } return [OX,OZ+4]; }
  function ensureDoors(){ const P=plazaCell(); let R=reachFrom(P[0],P[1]); const fixed=[]; DOORS=null;
    lots.filter(L=>L.owner).forEach(L=>{ const d=doorCellOf(L); L.door=d; if(R[d[0]*N+d[1]]) return;
      const dx=Math.sin(L.face), dz=Math.cos(L.face); for(let s=1.0;s<=6;s+=.3){ const x=Math.floor(L.x+OX+dx*s), z=Math.floor(L.z+OZ+dz*s); if(x<0||z<0||x>=N||z>=N) break; if(Math.abs(x+.5-L.x-OX)<.95 && Math.abs(z+.5-L.z-OZ)<.95) continue; if(!W[x*N+z]) (G.userData.carved=G.userData.carved||[]).push([x,z]); W[x*N+z]=1; if(R[x*N+z]) break; }
      fixed.push(L.id); R=reachFrom(P[0],P[1]); });
    if(myHouse && myHouse.door){ SPOT.door=myHouse.door; }
    /* (v753 P3-2 ③) 🚪 문 봇 — 아이 집뿐 아니라 가게 · 시설 · 버섯 마을 집 · 오락실 · 텃밭 밭 문도: 나오는 칸이 막혔거나 광장까지 못 가거나 둘레 트인 칸이 3개보다 적으면
       문 앞에서 광장 쪽 길까지 가장 적게 뚫음(0-1 길찾기 · 물·섬 밖·집 땅·시내 블록·큰 것(반지름 >0.55) 칸은 안 뚫음 — 나무·덤불·바위·가로등 같은 작은 것만) · 뚫은 칸과 걸린 것([반지름, x, z]) = G.userData.carveWhy */
    RCH=R; for(let pass=0; pass<2; pass++){ DOORS=null; let n=0; doors().forEach(d=>{ if(d.kind==="back") return; if(fixDoor(d)){ n++; if(fixed.indexOf(d.k)<0) fixed.push(d.k); } }); if(!n) break; }   /* 아이 집 문도 한 번 더 (위 v528 길 뚫기 뒤 · 둘레가 좁거나 문 바로 앞이 막힌 것만) · 돌아오는 자리는 backAt 이 좋은 칸을 고름 · 뚫은 뒤 나오는 칸이 바뀐 문(가게 doorAt 등)을 위해 한 번 더 */
    DOORS=null; G.userData.doorFix=fixed; return fixed; }
  function stuckDoors(){ const P=plazaCell(), R=reachFrom(P[0],P[1]); return lots.filter(L=>L.owner && L.door && !R[L.door[0]*N+L.door[1]]).map(L=>L.id); }
  const blocked=(x,z)=>x<0||z<0||x>=N||z>=N||!W[x*N+z];
  /* ── (v753 P3-2 ③) 🚪 문 목록 · 나오는 칸 · 뚫기 · 🧲 문 자석 ── */
  let DOORS=null, RCH=null;   /* DOORS = doors() 저장(섬을 다시 지으면 비움) · RCH = 광장에서 걸어갈 수 있는 칸(ensureDoors 끝 기준) */
  const N8=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
  function openN(x,z){ let o=0; for(const [a,b] of N8) if(!blocked(x+a,z+b)) o++; return o; }   /* 둘레 8칸 중 걸을 수 있는 칸 수 */
  function goodCell(x,z){ return !blocked(x,z) && openN(x,z)>=3 && (!RCH || !!RCH[x*N+z]); }   /* 나오기 좋은 칸 = 안 막힘 · 둘레 트인 칸 ≥3 · 광장까지 감 */
  const unit=(x,z)=>{ const l=Math.hypot(x,z); return l>1e-6 ? [x/l, z/l] : [0,0]; };
  /* 나오는 칸 = 문 점 칸이 안 막혔으면 그 칸 · 막혔으면(오락실 문 점은 제 건물 둘레 안일 때가 있음 · 버섯 마을 Joe 집 문 옆 = 공사장 울타리) 문 앞쪽(바깥쪽 −0.25m 넘게) 1.6m 안의 가장 가까운 안 막힌 칸 */
  function exitCell(D, f, soft){ const x0=Math.floor(D[0]), z0=Math.floor(D[1]), free=(x,z)=>!blocked(x,z) || (soft && !!carvable(x,z)); if(free(x0,z0)) return [x0,z0]; let best=null, bd=1.6;   /* soft = 뚫을 수 있는 칸도 (fixDoor 가 고를 때 — 뚫은 뒤 다시 골라도 같은 칸) */
    for(let dx=-2;dx<=2;dx++) for(let dz=-2;dz<=2;dz++){ const x=x0+dx, z=z0+dz; if(!free(x,z)) continue; const rx=x+.5-D[0], rz=z+.5-D[1], d=Math.hypot(rx,rz); if(d<bd && rx*f[0]+rz*f[1]>=-.25){ bd=d; best=[x,z]; } }
    return best || [x0,z0]; }
  /* 모든 문 — {k, kind, c:나오는 칸, D:문 앞 점(월드), f:바깥쪽 단위 벡터} · 시험(door753)이 원래 자료에서 따로 모은 목록과 수를 맞춰 봄 */
  function doors(){ if(DOORS) return DOORS; const out=[], F=Math.floor, add=(k,kind,c,D,f,ex)=>{ if(c) out.push({k, kind, c, D, f:f||[0,0], ex:!!ex}); };
    lots.filter(L=>L.owner).forEach(L=>{ const c=L.door||doorCellOf(L); add("lot_"+L.id, "lot", c, [c[0]+.5, c[1]+.5], [Math.sin(L.face), Math.cos(L.face)]); });
    if(SPOT.door && myHouse) add("home", "home", SPOT.door, [SPOT.door[0]+.5, SPOT.door[1]+.5], [Math.sin(myHouse.face), Math.cos(myHouse.face)]);
    (SPOT.shops||[]).forEach(S=>{ const f=S.at ? unit(S.door[0]-S.at[0], S.door[1]-S.at[1]) : [0,0]; let c=null; try{ if(window.SHOPIN && SHOPIN.has(S.k) && SHOPIN.doorAt) c=SHOPIN.doorAt(S); }catch(e){} add("shop_"+S.k, "shop", c||exitCell(S.door, f), S.door, f, !c); });
    try{ if(window.TFAC) Object.keys(TFAC.SP).forEach(k=>{ const S=TFAC.SP[k]; if(!S || !S.door) return; const f=S.at ? unit(S.door[0]-S.at[0], S.door[1]-S.at[1]) : [0,0]; add("fac_"+k, "fac", exitCell(S.door, f), S.door, f, 1); }); }catch(e){}
    try{ if(window.VIL) VIL.NPC.forEach(n=>{ if(!n.door) return; const D=[n.door[0]+OX, n.door[1]+OZ], f=n.at ? unit(n.door[0]-n.at[0], n.door[1]-n.at[1]) : [0,0]; add("npc_"+n.id, "npc", exitCell(D, f), D, f, 1); }); }catch(e){}
    try{ if(window.MG) Object.keys(MG.DOOR).forEach(k=>{ const D=MG.DOOR[k], f=mgF(k)||[0,0]; add("mg_"+k, "mg", exitCell(D, f), D, f, 1); }); }catch(e){}
    ["farm","market","mine","tower"].forEach(k=>{ const s=SPOT[k]; if(!s) return; const c=backAt(k); if(c) add("back_"+k, "back", c, [c[0]+.5, c[1]+.5], unit(c[0]+.5-s[0], c[1]+.5-s[2])); });
    (SPOT.fields||[]).forEach(fd=>{ if(!fd.door) return; const D=[fd.door[0]+.5, fd.door[1]+.5]; add("field_"+fd.id, "field", fd.door, D, fd.c ? unit(D[0]-fd.c[0], D[1]-fd.c[1]) : [0,0]); });
    return (DOORS=out); }
  /* 뚫어도 되는 칸 = 땅(또는 다리) · 집 땅 아님 · 시내 블록 아님 · 큰 것 둘레 아님 → 걸린 작은 것들 [반지름, x, z] 목록, 안 되면 null */
  function carvable(x,z){ if(x<0||z<0||x>=N||z>=N) return null; const cx=x+.5, cz=z+.5, lx=cx-OX, lz=cz-OZ;
    if(!((ISL.some(I=>inIsle(I,lx,lz,.45)) && !water(lx,lz)) || onBridge(cx,cz))) return null;
    if(lots.some(L=>L.owner && Math.abs(lx-L.x)<.95 && Math.abs(lz-L.z)<.95)) return null;
    if(rects.some(r=>cx>r[0] && cx<r[2] && cz>r[1] && cz<r[3])) return null;
    const by=[]; for(const [a,b,r,nc] of cols){ if(Math.hypot(cx-a,cz-b)<r){ if(r>BIGR || nc) return null; by.push([+r.toFixed(2), +a.toFixed(2), +b.toFixed(2)]); } } return by; }
  const BIGR=.55;   /* 이보다 큰 것(건물 · 분수 · 목표판 0.9 · 보물 상자 0.7 · 꽃밭 …)은 안 뚫음 — 나무 0.5 · 덤불·바위 0.45 · 상자 0.3 · 가로등 0.2 만 */
  function fixDoor(d){ const key=([x,z])=>x*N+z, ok=c=>goodCell(c[0],c[1]), nf=!(d.f[0]||d.f[1]);
    /* 문 앞 둘레 = 나오는 칸 둘레 8칸 중 건물 쪽(문 안쪽 ±107° 밖)만 뺀 5칸 — 여기에 작은 것(나무·덤불·바위·가로등)이 있으면 조이스틱을 옆으로 밀 때 걸림 */
    const small=c=>N8.filter(([a,b])=>nf || (a*d.f[0]+b*d.f[1])/Math.hypot(a,b)>-.3).map(([a,b])=>[c[0]+a, c[1]+b]).filter(([x,z])=>blocked(x,z) && carvable(x,z));
    let c=d.c; if(ok(c) && !small(c).length) return false;
    if(blocked(c[0],c[1]) && d.ex) c=exitCell(d.D, d.f, true);   /* 나오는 칸을 문 점에서 고르는 문(시설·버섯 집·오락실·가게 일부) = 뚫을 수 있는 칸까지 넣어 다시 고름 */
    if(blocked(c[0],c[1]) && !carvable(c[0],c[1])){ c=null; for(let s=0;s<=2.6 && !c;s+=.25){ const q=[Math.floor(d.D[0]+d.f[0]*s), Math.floor(d.D[1]+d.f[1]*s)]; if(!blocked(q[0],q[1]) || carvable(q[0],q[1])) c=q; } if(!c) return false; }   /* 문 점이 큰 것 안 → 바깥쪽 첫 칸부터 */
    const why=[], open=(x,z)=>{ if(W[x*N+z]) return; const by=carvable(x,z)||[]; W[x*N+z]=1; (G.userData.carved=G.userData.carved||[]).push([x,z]); why.push([x,z,by]); };
    /* 0-1 길찾기: 걸을 수 있는 칸 0 · 뚫을 칸 1 → 광장까지 가는 칸(RCH)에 닿는 가장 적게 뚫는 길 (문에서 10칸 안) */
    if(!RCH[key(c)]){ const dist=new Map(), prev=new Map(), Q=[key(c)], k0=key(c); dist.set(k0, blocked(c[0],c[1])?1:0); let hit=-1;
      for(let h=0; h<Q.length && Q.length<6000; h++){ const v=Q[h], x=Math.floor(v/N), z=v%N, dv=dist.get(v); if(RCH[v]){ if(hit<0 || dv<dist.get(hit)) hit=v; continue; } if(hit>=0 && dv>=dist.get(hit)) continue;
        for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+a, nz=z+b; if(Math.abs(nx-c[0])>10 || Math.abs(nz-c[1])>10) continue; const w=blocked(nx,nz) ? (carvable(nx,nz) ? 1 : -1) : 0; if(w<0) continue; const k=nx*N+nz, nd=dv+w; if(dist.has(k) && dist.get(k)<=nd) continue; dist.set(k,nd); prev.set(k,v); if(w===0) Q.splice(h+1,0,k); else Q.push(k); } }
      if(hit<0) return false;
      for(let v=hit; v!=null; v=prev.get(v)){ const x=Math.floor(v/N), z=v%N; if(blocked(x,z)) open(x,z); if(v===k0) break; } }
    /* 문 앞 둘레의 작은 것 치움 (문을 나서자마자 · 옆으로 밀어도 안 부딪히게) → 둘레 트인 칸 ≥3 이 모자라면 바깥쪽부터 더 */
    small(c).forEach(([x,z])=>open(x,z));
    if(openN(c[0],c[1])<3){ const L=N8.map(([a,b])=>[c[0]+a, c[1]+b, a*d.f[0]+b*d.f[1]]).filter(([x,z])=>blocked(x,z) && carvable(x,z)).sort((p,q)=>q[2]-p[2]); for(const [x,z] of L){ if(openN(c[0],c[1])>=3) break; open(x,z); } }
    if(why.length){ const P=plazaCell(); RCH=reachFrom(P[0],P[1]); (G.userData.carveWhy=G.userData.carveWhy||[]).push({k:d.k, cells:why}); }
    return why.length>0; }
  /* 🧲 문 자석 (정할 것 ⑱) — 문 앞 점 1.3m 안 · 문 바깥쪽 앞 · 미는 방향이 문 안쪽 ±50° → 옆으로 민 몫을 줄이고 문 가운데 줄로 살짝 당김 (빠르기는 그대로 · 방향만) */
  const MAG={off:false, r:1.3, cos:Math.cos(50*Math.PI/180), damp:.6, pull:1.6};
  function magnet(px, pz, ux, uz){ if(MAG.off) return null; const L=doors(); let d=null, bd=MAG.r;
    for(const q of L){ if(q.kind==="back" || !(q.f[0]||q.f[1])) continue;   /* 돌아오는 자리(타워·광산…)는 문이 아님 */ const dd=Math.hypot(px-q.D[0], pz-q.D[1]); if(dd<bd){ bd=dd; d=q; } }
    if(!d) return null; const fx=d.f[0], fz=d.f[1], a=-(ux*fx+uz*fz); if(a<MAG.cos) return null;
    const rx=px-d.D[0], rz=pz-d.D[1], al=rx*fx+rz*fz; if(al<-.3) return null;   /* 문보다 안쪽(건물 옆)이면 안 당김 */
    const qx=fz, qz=-fx, e=rx*qx+rz*qz, ul=ux*qx+uz*qz, w=Math.min(1, (MAG.r-bd)/.4);   /* 1.3m 끝에서는 살살 (0.4m 동안 세짐) */
    const lat=ul*(1-MAG.damp*w)-e*MAG.pull*w, ox=-fx*a+qx*lat, oz=-fz*a+qz*lat, l=Math.hypot(ox,oz)||1; return [ox/l, oz/l]; }
  /* ── 장소 ── */
  const PLC={key:"isle", N, g:G, h:3, name:"🏝 우리 마을", blocked, start:[OX-3,OZ-2], pitch:.55, follow:true, sky:0xa6dcf5};
  function doorCell(){ return SPOT.door || [OX-3,OZ-2]; }   /* 집이 없으면 = 광장 게시판 옆 (튜토리얼 시작) */
  /* 이름 확인 — 학원 전체가 같이 쓰므로 PLAYER·빈 이름은 들어갈 수 없음 */
  function nameOk(){ let n=""; try{ const k=kidInfo(); n=(k && k.n)||""; }catch(e){} if(!n){ try{ n=(localStorage.getItem("hyeng_nick")||"").trim(); }catch(e){} }
    n=String(n).replace(/^👤\s*/,"").trim(); return !!n && !/^player\d*$/i.test(n) && n!=="친구"; }
  /* (v684) QA: 이름 없는 아이는 「알겠어요」 하나뿐이라 방에서 못 나가고 막힘 (Mia 는 「밖으로 나가 볼까요?」) → 그 자리에서 이름 정하러 감
     내 기기 = 게임의 이름 정하기 창(../index.html#townname → 정하면 바로 마을로 돌아옴) · 공용 패드 = 「나는 누구?」 */
  function gate(){ let pad=false; try{ pad=!!PAD.shared; }catch(e){}
    ask('<div class="iBig">🏝</div><b>우리 마을에 들어가려면<br>내 이름이 필요해요</b><br><small>학원 친구들이 다 같이 사는 마을이에요.<br>'+(pad ? '「나는 누구?」에서 내 이름을 골라요.' : '친구들이 볼 <b>내 이름</b>을 지금 정할까요?')+'</small>',
      ()=>{ if(pad){ try{ openWho(true); }catch(e){} return; } try{ location.href="../index.html#townname"; }catch(e){} }); }
  /* 섬 그림은 처음 나갈 때 받음 (처음 열기를 가볍게) */
  function ready(){ return Promise.all([KK.load("isle"), KK.load("city"), KK.load("nature")].concat(MAP.city ? [KK.load(MAP.city.pack)] : [])); }
  function enter(o){ if(!ON) return false; if(!nameOk()){ gate(); return "gate"; }
    const run=async ()=>{ await loadLots(); if(G.userData.built && Date.now()-(G.userData.at||0)>20000){ if(bSig()!==G.userData.sig) rebuild(); else { lots.forEach(L=>{ L.rec=SRV[L.id]||null; }); G.userData.at=Date.now(); setTimeout(syncMine, 600); } } build(); if(await autoClaim()) rebuild();
      const d=doorCell(); go("isle", d, null, Object.assign({from:SPOT.homeIn||null}, o||{})); setTimeout(()=>faceOut(), 260); };
    if(!(KK.R.isle && KK.R.city && KK.R.nature && (!MAP.city || KK.R[MAP.city.pack]))) toast("🏝 우리 마을로 가는 중…", 1500); ready().then(run); return true; }
  /* 마당·시장·광산·타워에서 돌아오기 — 그곳으로 가는 다리·건물 앞에 */
  function back(from){ if(!nameOk()){ gate(); return; } const near={farm:"farm", market:"market", mine:"mine", tower:"tower"}[from]||"market";
    const run=async ()=>{ if(!G.userData.built){ await loadLots(); } build(); go("isle", backAt(from)); };
    if(KK.R.isle && KK.R.city && KK.R.nature && (!MAP.city || KK.R[MAP.city.pack])) run(); else ready().then(run); }
  /* 돌아오는 칸 — (v753 P3-2 ③ 문 봇) 막힌 칸이면 가까운 둘레부터 「나오기 좋은 칸」(안 막힘 · 둘레 트인 칸 ≥3 · 광장까지 감) 중 광장 쪽 · 없으면 예전처럼 안 막힌 칸 */
  function backAt(from){ const near={farm:"farm", market:"market", mine:"mine", tower:"tower"}[from]||"market"; const s=SPOT[near]; let at=s ? [Math.floor(s[0]), Math.floor(s[2])] : [OX,OZ+3];
    if(MAP.fields && from==='farm' && SPOT.door) at=SPOT.door.slice();   /* (v608) 새 섬: 마당 = 내 집 뒤 → 나오면 내 집 문 앞 (텃밭 섬이 아님) */
    const pick=f=>{ const L=[]; for(let r=1;r<8 && !L.length;r++) for(let dx=-r;dx<=r;dx++) for(let dz=-r;dz<=r;dz++) if(f(at[0]+dx,at[1]+dz)) L.push([at[0]+dx,at[1]+dz]); L.sort((a,b)=>Math.hypot(a[0]-OX,a[1]-OZ)-Math.hypot(b[0]-OX,b[1]-OZ)); return L[0]||null; };
    if(!goodCell(at[0],at[1])) at=pick(goodCell) || (blocked(at[0],at[1]) ? pick((x,z)=>!blocked(x,z)) : null) || at; return at; }
  /* ── 조이스틱 · 점프 ── */
  const J={on:false, x:0, y:0, id:null, home:null, key:{}, vy:0, y0:0, air:false, ax:0, ay:0, run:false, rot:0};
  /* (v753 P3-2) ⌨ 키는 e.code 로 읽음 — 한글 입력 상태(e.key 'ㅈ')에서도 WASD · 글 칸에 쓰는 중이거나 창이 떠 있으면 건너뜀(글 칸에선 스페이스도 안 막음) */
  const KEYC={KeyW:"w", KeyA:"a", KeyS:"s", KeyD:"d", ArrowUp:"arrowup", ArrowDown:"arrowdown", ArrowLeft:"arrowleft", ArrowRight:"arrowright"};
  const keyOf=e=>{ if(e.code) return KEYC[e.code]||null; const k=String(e.key||"").toLowerCase(); return /^([wasd]|arrow(up|down|left|right))$/.test(k) ? k : null; };   /* code 가 빈 옛 키보드만 key 로 */
  function typing(e){ let t=e && e.target; if(!t || t.nodeType!==1) t=document.activeElement; if(!t || t===document.body) return false; const n=t.tagName; return n==="INPUT" || n==="TEXTAREA" || n==="SELECT" || !!t.isContentEditable; }
  const keyOk=e=>place===PLC && !typing(e) && !e.ctrlKey && !e.metaKey && !e.altKey && !sheetOpen() && !dlg && !(window.MG && MG.on);   /* 🎮 오락실 게임 안에선 게임이 키를 받음 */
  function letGo(){ J.key={}; if(J.on || J.x || J.y){ J.on=false; J.x=J.y=0; } jzHome(); J.id=null; }   /* 창 포커스를 잃음 · 화면 숨김 · 페이지 떠남 → 키·조이스틱 모두 놓음 · 떠 있던 받침도 제자리로 */
  /* (v753 P3-2 ② 시안 P3-joy) 🕹 떠다니는 조이스틱 — 왼쪽 아래 구역 어디를 눌러도 엄지 자리에 받침이 생김
     · 구역 = 패드(짧은 변 ≥700) 폭 40%·높이 35%(💬 자리만 오목하게) · 휴대폰 폭 45%·높이 30%(💬 「말하기」 글자 아래에서 화면 끝까지만)
     · 오른쪽의 상황 단추·점프·🔧 앞에서 끝남 · 누른 것이 화면(#cv)이나 받침일 때만 시작 → 💬·점프·이름표는 그대로 눌림
     · 받침은 구역 안에만(가장자리면 안쪽으로 당김) · 방향은 처음 누른 자리에서 민 만큼 (당겨진 만큼 저절로 걷지 않음)
     · 살짝 밀면 걷기 60% · 70% 넘게 밀면 달리기 100%(바깥 고리 노랑 + 🏃) · 처음 3번만 흐린 구역 + 「👆 여기 아무 데나 눌러 걸어요」 */
  const JZ={t:0};
  function jzRect(el){ if(!el) return null; let r=el.getBoundingClientRect(); if(!r.width && getComputedStyle(el).display==="none"){ const d0=el.style.display, v0=el.style.visibility; el.style.visibility="hidden"; el.style.display="flex"; r=el.getBoundingClientRect(); el.style.display=d0; el.style.visibility=v0; } return r.width ? r : null; }   /* 숨은 상황 단추도 뜰 자리를 잼 */
  function zone(){ const W=innerWidth, H=innerHeight, pad=Math.min(W,H)>=700, S=pad?152:128;
    const z={l:0, t:H-Math.max(H*(pad?.35:.30), S+20), r:W*(pad?.40:.45), b:H, nR:0, nB:0, S, pad};
    ["ihAct","ijump","ihTool"].forEach(id=>{ const q=jzRect($(id)); if(q && q.bottom>z.t && q.top<z.b && q.left>S) z.r=Math.min(z.r, q.left-8); });   /* 오른쪽 단추 앞에서 끝 */
    const cb=$("ihChat"), c=jzRect(cb);
    if(c && c.bottom>z.t && c.top<z.b && c.left<z.r){ let R=c.right, B=c.bottom; const sp=cb.querySelector("span"); if(sp){ const q=sp.getBoundingClientRect(); if(q.width){ R=Math.max(R,q.right); B=Math.max(B,q.bottom); } }
      if(c.left>=S+8) z.r=Math.min(z.r, c.left-8);   /* 휴대폰 가로: 💬 가 받침 오른쪽 → 그 앞까지 */
      else if(z.r-(R+4)>=S){ z.nR=R+4; z.nB=B+4; }   /* 패드: 💬 자리만 오목하게 (ㄴ 모양) */
      else z.t=Math.max(z.t, B+4); }   /* 휴대폰: 💬 「말하기」 아래에서 화면 끝까지만 */
    return z; }
  const inZone=(z,x,y)=>x>=z.l && x<=z.r && y>=z.t && y<=z.b && !(x<z.nR && y<z.nB);
  function jzAt(z, x, y, r){ const cl=(v,a,b)=>a>b ? (a+b)/2 : Math.max(a, Math.min(b, v)), C=[[cl(x, Math.max(z.l,z.nR)+r, z.r-r), cl(y, z.t+r, z.b-r)]];
    if(z.nB) C.push([cl(x, z.l+r, z.r-r), cl(y, z.nB+r, z.b-r)]);
    C.sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y)); return C[0]; }   /* 받침 가운데 = 엄지 자리를 구역 안으로 */
  function jzHome(){ const j=$("ijoy"), kn=$("iknob"); if(kn) kn.style.transform="translate(-50%,-50%)"; if(j){ j.style.transform=""; j.classList.remove("on","run"); } J.run=false; }
  function jzDraw(){ const el=$("ijz"); if(!el) return; const z=zone(), w=z.r-z.l, h=z.b-z.t, nr=Math.max(0,z.nR-z.l), nb=Math.max(0,z.nB-z.t), k=14, i=1.5;
    el.style.left=z.l+"px"; el.style.top=z.t+"px"; el.style.width=w+"px"; el.style.height=h+"px";
    const d=nr ? "M"+i+" "+(h-i)+"V"+(nb-8)+"Q"+i+" "+nb+" "+(i+8)+" "+nb+"H"+(nr-8)+"Q"+nr+" "+nb+" "+nr+" "+(nb-8)+"V"+i+"H"+(w-k)+"Q"+(w-i)+" "+i+" "+(w-i)+" "+k+"V"+(h-i)+"Z"
      : "M"+i+" "+(h-i)+"V"+i+"H"+(w-k)+"Q"+(w-i)+" "+i+" "+(w-i)+" "+k+"V"+(h-i)+"Z";
    el.querySelectorAll("path").forEach(p=>p.setAttribute("d", d));
    const big=h>=z.S+70, b=$("ijzT"); b.style.left=(z.l+(nr+w)/2)+"px"; b.style.top=(z.t+(big ? 14 : h/2))+"px"; b.style.transform=big ? "translate(-50%,0)" : "translate(-50%,-50%)"; $("iUI").classList.toggle("jzSm", !big); }
  function jzHint(on){ const u=$("iUI"); if(!u) return; clearTimeout(JZ.t);
    if(!on){ u.classList.remove("jzH"); return; }
    let n=0; try{ n=+localStorage.getItem("hyeng_isle_jz")||0; }catch(e){} if(n>=3 || u.classList.contains("jzH")) return;
    try{ localStorage.setItem("hyeng_isle_jz", String(n+1)); }catch(e){}
    jzDraw(); u.classList.add("jzH"); JZ.t=setTimeout(()=>jzHint(false), 9000); }   /* 처음 3번만 · 9초 또는 조이스틱을 쓰면 사라짐 */
  function ui(){ if($("ijoy")) return; const d=document.createElement("div"); d.id="iUI";
    d.innerHTML='<div id="ijz"><svg aria-hidden="true"><path class="a"/><path class="b"/></svg></div><b id="ijzT">👆 여기 아무 데나<br>눌러 걸어요</b><div id="ijoy"><i id="iknob"><u id="irun">🏃</u></i></div><button id="ijump" aria-label="점프"><b>⬆</b><span>점프</span></button>'; document.body.appendChild(d);
    const joy=$("ijoy"), kn=$("iknob");
    const set=(e)=>{ const R=joy.getBoundingClientRect().width*.36; let dx=e.clientX-J.ax, dy=e.clientY-J.ay; const L=Math.hypot(dx,dy); if(L>R){ dx=dx/L*R; dy=dy/L*R; } J.x=dx/R; J.y=dy/R; kn.style.transform="translate(calc(-50% + "+dx+"px), calc(-50% + "+dy+"px))";
      const run=Math.hypot(J.x,J.y)>.7; if(run!==J.run){ J.run=run; joy.classList.toggle("run", run); } };   /* ⑭ 70% 넘게 = 달리기 → 노란 고리 + 🏃 */
    /* 창(window)에서 먼저 받음(capture) — 누른 것이 화면(#cv)·받침이고 구역 안이면 조이스틱 · 아니면 그대로(화면 끌기·이름표·단추·낚시 누르기) */
    addEventListener("pointerdown", e=>{ if(place!==PLC || J.on || !document.body.classList.contains("isleOn")) return; const tg=e.target, onJoy=tg===joy || tg===kn || joy.contains(tg);
      if(!(onJoy || tg===$("cv"))) return; if(F.st!=="idle" || dlg || trip.busy || sheetOpen() || (window.MG && MG.on)) return;
      const z=zone(); if(!onJoy && !inZone(z, e.clientX, e.clientY)) return;
      e.preventDefault(); e.stopPropagation();
      const r0=joy.getBoundingClientRect(), tf=getComputedStyle(joy).transform, q=tf && tf!=="none" ? tf.match(/-?[\d.]+(e-?\d+)?/g) : null, hx=r0.left+r0.width/2-(q ? +q[4]||0 : 0), hy=r0.top+r0.height/2-(q ? +q[5]||0 : 0), c=jzAt(z, e.clientX, e.clientY, r0.width/2);   /* 제자리 = 지금 자리 − 지금 옮김(돌아가는 중이어도) */
      joy.classList.add("on"); joy.style.transform="translate("+(c[0]-hx).toFixed(1)+"px,"+(c[1]-hy).toFixed(1)+"px)";
      J.on=true; J.id=e.pointerId; J.ax=e.clientX; J.ay=e.clientY; try{ joy.setPointerCapture(e.pointerId); }catch(_){} set(e); hero.path=[]; hero.then=null; jzHint(false); }, true);
    /* (v753 검토) 밀기·떼기는 창(window)에서 먼저 받음 — 눌린 곳은 화면(#cv)이고 받침으로 옮긴 잡기(setPointerCapture)가 안 먹는 브라우저에서도(움직임이 #cv 로 감) 손 뗌을 놓치지 않게 (놓치면 J.on 이 남아 조이스틱이 다시 안 됨) */
    addEventListener("pointermove", e=>{ if(J.on && e.pointerId===J.id){ e.preventDefault(); set(e); } }, true);
    const up=e=>{ if(e.pointerId!==J.id) return; J.on=false; J.x=J.y=0; J.id=null; jzHome(); };
    addEventListener("pointerup", up, true); addEventListener("pointercancel", up, true); joy.addEventListener("lostpointercapture", up);   /* (v753) 잡던 손가락을 놓침 = 손 뗌 */
    $("ijump").addEventListener("pointerdown", e=>{ e.preventDefault(); e.stopPropagation(); jump(); });
    addEventListener("keydown", e=>{ if(!keyOk(e)) return; const k=keyOf(e); if(k) J.key[k]=1; if(e.code==="Space" || (!e.code && e.key===" ")){ jump(); e.preventDefault(); } });
    addEventListener("keyup", e=>{ const k=keyOf(e); if(k) J.key[k]=0; if(e.key==="Meta") J.key={}; });   /* 맥 ⌘ 를 누른 채 뗀 키는 keyup 이 안 옴 */
    addEventListener("blur", letGo); addEventListener("pagehide", letGo); document.addEventListener("visibilitychange", letGo);
    addEventListener("resize", ()=>{ if($("iUI").classList.contains("jzH")) jzDraw(); });   /* 화면을 돌리면 안내 구역 다시 그림 */
    document.addEventListener("focusin", e=>{ if(typing(e)) J.key={}; }); }   /* 걷다가 글 칸을 누르면 키를 놓음 */
  function jump(){ if(place!==PLC || J.air || F.st!=="idle") return; J.air=true; J.vy=5.2; try{ SND.pop && SND.pop(); }catch(e){} }
  const SPD=3.4;
  let fTk=0;
  function tick(dt, rdt){ if(place!==PLC) return false; let anim=false; const p=hero.g.position;
    const rd=rdt>0 ? Math.min(.25, rdt) : dt;   /* (v753 P3-2) 실제 한 장 간격 — 느린 기기(4~6장/초)도 원래 빠르기로 걷기 · 점프 (부딪힘은 0.05초씩 나눠 봄 → 벽 안 뚫림) · 시험이 tick(dt) 만 부르면 dt */
    if(MAP.fields && (fTk+=dt)>2){ fTk=0; try{ fieldTick(); }catch(e){} }
    let jx=J.x, jy=J.y; const k=J.key; if(k.arrowleft||k.a) jx=-1; if(k.arrowright||k.d) jx=1; if(k.arrowup||k.w) jy=-1; if(k.arrowdown||k.s) jy=1;
    const busy=F.st!=="idle" || trip.busy || sheetOpen() || !!dlg || (window.IPLAY && IPLAY.frozen());
    const m=Math.hypot(jx,jy);
    if(m>.12 && !busy){ hero.path=[]; hero.then=null; if(hero.slide && !hero.slide.then) hero.slide=null; const fx=-Math.sin(yaw), fz=-Math.cos(yaw), rx=Math.cos(yaw), rz=-Math.sin(yaw), mx=rx*jx+fx*(-jy), mz=rz*jx+fz*(-jy), L=Math.hypot(mx,mz)||1, v=SPD*(window.TFAC?TFAC.spd():1)*(m>.7 ? 1 : .6), okc=(x,z)=>!blocked(Math.floor(x),Math.floor(z));
      for(let t=rd; t>1e-6; t-=.05){ const sp=v*Math.min(.05,t), mg=magnet(p.x, p.z, mx/L, mz/L), ux=mg ? mg[0] : mx/L, uz=mg ? mg[1] : mz/L, nx=p.x+ux*sp, nz=p.z+uz*sp;   /* (v753 P3-2 ③) 🧲 문 근처면 문 가운데 줄로 */
        if(okc(nx,nz)){ p.x=nx; p.z=nz; } else if(okc(nx,p.z)){ p.x=nx; } else if(okc(p.x,nz)){ p.z=nz; }
        else { const c=Math.SQRT1_2, R=[[ux*c-uz*c, ux*c+uz*c], [ux*c+uz*c, -ux*c+uz*c]]; if(J.rot<0) R.reverse();   /* 모서리에서 두 축이 다 막힘 → ±45° 돌린 방향 (지난번에 된 쪽 먼저 — 왔다 갔다 안 하게) */
          for(let i=0;i<2;i++){ const qx=p.x+R[i][0]*sp, qz=p.z+R[i][1]*sp; if(okc(qx,qz)){ p.x=qx; p.z=qz; J.rot=(i===0)===(J.rot>=0) ? 1 : -1; break; } } } }
      hero.face=Math.atan2(mx,mz); hero.cx=Math.floor(p.x); hero.cz=Math.floor(p.z); hero.moving=true; hero.joy=true; anim=true;
      /* (v528) 타워처럼 — 앞으로 밀면 카메라가 천천히 등 뒤로 (손으로 돌린 뒤 1.5초는 그대로) */
      if(performance.now()-(CAM.dragAt||0)>1500){ const want=hero.face+Math.PI, d=((want-yaw)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI, k=Math.min(1, rd*1.8*Math.max(0, -jy-.3)); if(k>0){ yaw+=d*k; yawTo=yaw; } } }
    else if(hero.joy){ hero.joy=false; if(!hero.path.length) hero.moving=false; anim=true; CAM.fast=performance.now()+300; }   /* (v753 P3-2 ②) 손 떼면 0.3초 동안 카메라가 빨리 따라옴 (updCam · 화면이 더 미끄러지지 않게) */
    /* (v753 P3-2 ②) 🌲 숲·가로수에 0.4초 넘게 가려지면(보라 실루엣 HGHOST) 카메라를 조금 들어 올림(+0.12 · 0.5초) — 가림이 풀리고 1.5m 넘게 걸어가면 되돌림 · 타워처럼 당겨 오지는 않음 */
    { const gh=!CAM.liftOff && !!(window.HGHOST && HGHOST.on()); CAM.ghT=gh ? (CAM.ghT||0)+rd : 0;
      if(gh && CAM.ghT>.4) CAM.liftAt=[p.x, p.z]; else if(CAM.liftAt && !gh && Math.hypot(p.x-CAM.liftAt[0], p.z-CAM.liftAt[1])>1.5) CAM.liftAt=null;
      const want=CAM.liftAt ? CAM.liftBy : 0, cur=CAM.lift||0; if(cur!==want){ CAM.lift=cur+Math.sign(want-cur)*Math.min(Math.abs(want-cur), rd*CAM.liftBy/.5); anim=true; } }
    if(J.air){ for(let t=rd; t>1e-6 && J.air; t-=.05){ const h=Math.min(.05,t); J.vy-=16*h; p.y=Math.max(0, p.y+J.vy*h); if(p.y<=0 && J.vy<0){ p.y=0; J.air=false; } } hero.act=J.air?"air":(hero.act==="air"?"idle":hero.act); anim=true; }
    // 그림자 상자는 나를 따라감
    /* (v576) 점검: 간판이 두 겹(3D 간판 + 이름표 말풍선) → 그곳 이름표가 펴져 보이면 3D 간판은 숨김 (멀리서는 3D 간판) */
    let NK=null; try{ if(typeof LBL!=="undefined" && !$("tls").classList.contains("off")){ NK=new Set(); LBL.forEach(L=>{ if(L.near && L.el.style.display!=="none") NK.add(L.d.k); }); } }catch(e){}
    const dh=camera.position.distanceTo(p); for(const sp of SIGNS){ let o=Math.max(0,Math.min(1,(sp.position.distanceTo(camera.position)-(dh-3.5))/3)); if(NK && sp.userData.lbl && NK.has(sp.userData.lbl)) o=0; if(Math.abs(sp.material.opacity-o)>.02){ sp.material.opacity=o; sp.visible=o>.03; anim=true; } }
    const s=sun.shadow.camera; sun.position.set(p.x-14, 26, p.z-7); sun.target.position.set(p.x,0,p.z); if(s.right!==16){ s.left=-16; s.right=16; s.top=16; s.bottom=-16; s.near=1; s.far=80; s.updateProjectionMatrix(); }
    if(!hero.joy && hero.moving && hero.path && hero.path.length && performance.now()-(CAM.dragAt||0)>1500){ const want=hero.face+Math.PI, d=((want-yaw)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI; yaw+=d*Math.min(1,dt*.9); yawTo=yaw; }
    const st=G.userData.star; if(st){ st.rotation.y+=dt*1.5; st.position.y=3.1+Math.sin(performance.now()*.003)*.12; anim=true; }
    const sk=G.userData.sparkle; if(sk){ const t=performance.now()*.004; sk.forEach((sp,i)=>{ const k=.55+.45*Math.max(0,Math.sin(t*(1+i*.6)+i*2)); sp.scale.set(sp.userData.s*k,sp.userData.s*k,1); sp.material.rotation=t*.3; }); }   /* (v576) 보물 상자 반짝 (다른 것이 움직일 때 같이) */
    const fi=G.userData.fire; if(fi){ const t=performance.now()*.012; fi.forEach((f,i)=>{ const k=1+i*.37; f.scale.set(1+Math.sin(t*k*.7+i)*.06,1+Math.sin(t*k+i*2)*.14,1+Math.cos(t*k*.8)*.06); f.rotation.y=t*.15*(i%2?-1:1); }); }   /* (v576) 불꽃 3겹이 따로 일렁임 */
    /* (v746) 🦆 오리 · 🐟 튀어 오르는 물고기 — 호수 섬 가까이 · 가벼운 모드(PLV 2+) 아닐 때만 · 그림은 1초에 10번(튀는 순간만 매 프레임) */
    const LL=G.userData.lakeLife; if(LL){ const dI=Math.hypot(p.x-LL.cx,p.z-LL.cz);
      if(!LL.seen && dI<17){ LL.seen=1; let was=null; try{ was=localStorage.getItem("hyeng_proto_fishisle"); }catch(e){} if(!was){ try{ localStorage.setItem("hyeng_proto_fishisle","1"); }catch(e){} try{ toast("🎣 <b>호수 섬 낚시터</b>에 왔어요!<br><small>물가 어디서나 🎣 낚시</small>", 2600); }catch(e){} } }
      if(dI<30 && PLV()<2){ const t=performance.now()/1000;
        LL.ducks.forEach(d=>{ d.a+=d.sp*dt*.5; const x=LL.lx+Math.cos(d.a)*LL.rx*d.k, z=LL.lz+Math.sin(d.a)*LL.rz*d.k; { const hid=!!(window.FISHX && FISHX.on() && FISHX.near(x,z)); d.dv=Math.max(0,Math.min(1,(d.dv||0)+(hid?1:-1)*dt*2.5)); d.g.visible=d.dv<.98; }   /* (v784) 낚시하는 물 앞에 오면 잠수 (물고기와 겹쳐 보이던 것) */ const sg=Math.sign(d.sp)||1, tx=-Math.sin(d.a)*LL.rx*sg, tz=Math.cos(d.a)*LL.rz*sg;
          d.g.position.set(x, -.19+Math.sin(t*2.2+d.ph)*.012, z); d.g.rotation.y=Math.atan2(-tz,tx); });
        const rip=(x,z)=>{ const r=LL.RG.slice().sort((a,b)=>b.t-a.t)[0]; r.t=0; r.m.position.set(x,-.185,z); r.m.visible=true; };
        LL.jt-=dt; if(!LL.j && LL.jt<=0){ const a=Math.random()*6.283, k=.12+Math.random()*.4, b=Math.random()*6.283; LL.j={t:0, x:LL.lx+Math.cos(a)*LL.rx*k, z:LL.lz+Math.sin(a)*LL.rz*k, dx:Math.cos(b), dz:Math.sin(b)}; LL.J.visible=true; rip(LL.j.x, LL.j.z); }
        if(LL.j){ const j=LL.j; j.t+=dt; const k=Math.min(1,j.t/.75), x=j.x+j.dx*1.1*k, z=j.z+j.dz*1.1*k; LL.J.position.set(x,-.2+Math.sin(k*Math.PI)*.75,z); LL.J.rotation.set(0,Math.atan2(-j.dz,j.dx),(.5-k)*2.2);
          if(k>=1){ LL.J.visible=false; LL.j=null; LL.jt=3+Math.random()*5; rip(x,z); } anim=true; }
        LL.RG.forEach(r=>{ if(r.t<1.1){ r.t+=dt; const k=Math.min(1,r.t/1.1); r.m.scale.setScalar(1+k*4); r.m.material.opacity=.75*(1-k); r.m.visible=k<1; anim=true; } });
        LL.rt+=dt; if(LL.rt>.1){ LL.rt=0; anim=true; } } }
    try{ if(window.IPLAY && IPLAY.tick(dt)) anim=true; }catch(e){ console.warn(e); }
    try{ if(window.IHUD && IHUD.tick(dt)) anim=true; }catch(e){ console.warn(e); }
    return anim; }
  function show(on){ ui(); camUI(); document.body.classList.toggle("isleOn", !!on); CAM.lift=0; CAM.liftAt=null; CAM.ghT=0; if(!on) jzHint(false); else setTimeout(()=>{ if(place===PLC && !J.on) jzHint(true); }, 700); if(on){ camHint(); fgDraw(); if(G.userData.built && G.userData.snow!==isWinter()) try{ snowApply(); }catch(e){} snowHello(); } }   /* (v747b) 계절이 바뀌었으면 다시 · ❄️ 첫눈 알림 */   /* (v747) 🍄 오늘 주울 수 있는지 다시 */
  /* ── 이름표 (가까이 가면) ── */
  /* (v746) 🧔 낚시꾼 Finn — 영어 한마디(읽어 줌) + 한국어 팁 · 모두 게임에서 진짜인 것만 */
  const FINN=[["Big shadow, big fish!","큰 그림자 = 큰 물고기! 그림자가 큰 쪽에 던져 봐"],["A golden shadow is a shiny fish!","금빛 그림자는 반짝이 물고기야"],["Rainy days bring penguins.","비 오는 날엔 펭귄이 잘 나와"],
    ["At night, I caught a crocodile here!","밤에는 악어가 잡히기도 해!"],["Check today's star fish in the fish book.","물고기 도감에서 오늘의 ⭐ 물고기를 봐 — 오늘 더 잘 잡혀"],["Contest time! Every hour at half past.","🏆 낚시 대회 = 오후 3:30~8:40 · 매시 30분부터 10분"],["No bait? Go study Daily 30!","미끼가 없으면 학교에서 Daily 30 을 해 봐 — 🪱 미끼를 받아"],
    ["Carp and koi live only in this lake!","잉어 · 비단잉어 · 메기 · 송어 · 장어 · 금붕어는 이 호수 섬에서만 잡혀"],["Go to the beach for sea fish!","🏖 등대 모래섬 끝 부두 = 🌊 바다 낚시터 — 연어 · 참치 · 고등어 · 해마 · 고래는 바다에서!"],
    ["Eels come out at night.","장어는 밤에, 비 오는 날 더 잘 나와"],["Rosa can cook your fish!","잡은 물고기로 요리해 봐 — 🍳 Rosa 식당 주문도 있어"]];   /* (v747) */
  let finnI=-1; function finnTalk(){ finnI=(finnI+1)%FINN.length; const [en,ko]=FINN[finnI]; try{ say(en); SND.pop(); }catch(e){} toast("🧔 <b>Finn</b>: \""+en+"\"<br><small>"+ko+"</small>", 3400);
    const c=G.userData.finn; if(c){ c.armL.rotation.x=-2.4; setTimeout(()=>{ try{ c.armL.rotation.x=-.75; dirty=true; }catch(e){} }, 900); try{ dirty=true; }catch(e){} } }
  function ftBoard(){ let s="", nx=null, cur=null; try{ cur=IPLAY.ftSlot(); nx=cur ? null : IPLAY.ftNext(); }catch(e){}
    const hm=t=>{ const d=new Date(t+9*3600e3), h=d.getUTCHours(), m=d.getUTCMinutes(); return (h<12?"오전 ":"오후 ")+(h%12||12)+":"+String(m).padStart(2,"0"); };
    if(cur) s="<b>지금 대회 중!</b> "+hm(cur.en)+" 까지 · 가장 큰 물고기를 잡아요"; else if(nx) s="다음 대회 <b>"+hm(nx.st)+"</b> 시작";
    info('<div class="iBig">🏆</div><b>낚시 대회</b><br>오후 3:30 ~ 8:40 · 매시 30분부터 10분<br><small>'+s+'<br>10분 동안 잡은 가장 큰 물고기(cm)로 순위 · 🪙 상금</small>', "알겠어요"); }
  function labels(){ const L=[];
    if(SPOT.home) L.push({k:"home", ic:"⭐", t:"내 집", p:SPOT.home, r:3, act:()=>walkTo(SPOT.door[0],SPOT.door[1],()=>enterHome())});
    if(SPOT.board) L.push({k:"board", ic:"📋", t:"땅 고르기", p:SPOT.board, r:3.4, act:()=>openLots()});
    (SPOT.shops||[]).forEach(S=>L.push({k:S.k, ic:S.ic, t:S.t, p:S.p, r:3, sign:1, act:()=>shopGo(S)}));
    if(SPOT.sgpost) L.push({k:"sgpost", ic:"🪧", t:"이정표 · 오락실 가는 길", p:SPOT.sgpost, r:2.6, lo:2.5, act:()=>{ try{ IHUD.openMap(); }catch(e){} }});   /* (v749) */
    if(SPOT.finn) L.push({k:"finn", ic:"🧔", t:"낚시꾼 Finn", p:SPOT.finn, r:2.8, act:()=>finnTalk()});   /* (v746) */
    if(SPOT.fdex) L.push({k:"fdex", ic:"🐟", t:"물고기 도감", p:SPOT.fdex, r:2.8, act:()=>{ try{ $("bDex").click(); }catch(e){} }});
    if(SPOT.ftb) L.push({k:"ftb", ic:"🏆", t:"낚시 대회 게시판", p:SPOT.ftb, r:2.4, act:()=>ftBoard()});
    if(SPOT.camppot) L.push({k:"camppot", ic:"🍲", t:"캠프 냄비", p:SPOT.camppot, r:2.4, act:()=>{ try{ openCraft("cook"); }catch(e){} }});   /* (v747) */
    (SPOT.fg||[]).forEach(f=>{ const F_=(typeof COOKX!=="undefined" && COOKX.FG[f.k])||{ic:"🍄", t:"줍기"}; L.push({k:"fg_"+f.k, ic:F_.ic, t:F_.t, p:f.p, r:2.4, act:()=>{ try{ COOKX.forage(f.k); }catch(e){} }}); });
    if(SPOT.sea) L.push({k:"sea", ic:"🌊", t:"바다 낚시", p:[SPOT.sea[0],2.35,SPOT.sea[2]], r:3, act:()=>fishSea()});
    if(SPOT.lake) L.push({k:"lake", ic:"🎣", t:"같이 낚시", p:[SPOT.lake[0],2.35,SPOT.lake[2]], r:3.2, act:()=>{ if(shoreHere()){ fishHere(); return; } const e=SPOT.dockEnd; if(e && !blocked(e[0],e[1])) walkTo(e[0], e[1], ()=>fishHere()); else { const L=lake(); fishTap(Math.floor(L.x), Math.floor(L.z), L.x, L.z); } }});   /* (v745) 물가에 있으면 그 자리에서 · 아니면 부두 끝으로 가서 */
    if(MAP.fields && SPOT.fields){ const fd=myFd(); SPOT.fields.forEach(f=>{ if(f.id===fd) L.push({k:"myfield", ic:"🌱", t:"내 밭", p:f.p, r:3.2, act:()=>goField()}); else if(f.n) L.push({k:"fd"+f.id, ic:"🌿", t:f.n+"의 밭", p:f.p, r:2.4, act:()=>toast("🌱 <b>"+esc(f.n)+"</b>의 밭이에요", 1400)}); else if(fd==null && myHouse) L.push({k:"fd"+f.id, ic:"🌱", t:"빈 밭", p:f.p, r:2.2, act:()=>claimField(MAP.fields.slots[f.id])}); }); }
    if(SPOT.school) L.push({k:"school", ic:"🏫", t:"학교 · 공부하기", p:SPOT.school, r:3.4, act:()=>ask("🏫 공부하러 갈까요?<br><small>Daily 30 을 하면 🪱 미끼를 받아요</small>", ()=>{ (window.HYGO||(u=>{ location.href=u; }))("../index.html"); })});
    if(SPOT.tower) L.push({k:"tower", ic:"🗼", t:"하늘 타워", p:SPOT.tower, r:3.6, act:()=>towerAsk()});
    if(SPOT.mine) L.push({k:"mine", ic:"⛏", t:"광산", p:SPOT.mine, r:3.4, act:()=>tripTo("mine")});
    if(SPOT.nu) L.push({k:"nu", ic:"🚧", t:(SPOT.nuName||"새 동네")+" (친구가 오면)", p:SPOT.nu, r:4, act:()=>toast("🚧 학원 친구가 늘면 <b>새 동네</b>가 여기에 생겨요!", 2600)});
    if(SPOT.camp) L.push({k:"camp", ic:"🔥", t:"모닥불", p:SPOT.camp, r:2.6, act:()=>{ hero.act="sit"; hero.actT=0; toast("🔥 따뜻해요 — 친구들이 모이는 곳이에요", 2200); }});
    try{ if(window.TFAC) TFAC.labels(L); }catch(e){ console.warn(e); }
    try{ if(window.VIL) VIL.labels(L); }catch(e){ console.warn(e); } try{ if(window.GUEST) GUEST.labels(L); }catch(e){ console.warn(e); } try{ if(window.TPACK) TPACK.labels(L); }catch(e){ console.warn(e); } try{ if(window.NYEAR) NYEAR.labels(L); }catch(e){ console.warn(e); } try{ if(window.XMAS) XMAS.labels(L); }catch(e){} try{ if(window.MG) MG.labels(L); }catch(e){ console.warn(e); }
    try{ if(window.DAYR) DAYR.labels(L); }catch(e){ console.warn(e); }   /* (v696) 맨 끝 — 밤엔 가게 이름표 = 닫힘 */
    return L; }
  /* (v539) 가게 — 문 앞까지 걸어가서 그 가게 창 */
  function shopGo(S){ const run=()=>{ const k=S.k; if(k==="fish") openShop(); else if(k==="furn") openFurn("furn"); else if(k==="clothes") openAv("clothes"); else if(k==="hair") openAv("hair"); else if(k==="mart"){ try{ HLIFE.openMart(); }catch(e){} } else if(k==="town") tripTo("village"); else if(window.TFAC && k==="snack") TFAC.openSnack(); else if(window.TFAC && k==="pet") TFAC.openPet(); else if(window.TFAC && k==="photo") TFAC.openPhoto(); else if(k==="rest"){ try{ COOKX.openRest(); }catch(e){ console.warn(e); } } try{ tEv("shop_"+k); }catch(e){} };
    const go_=(window.SHOPIN && SHOPIN.has(S.k)) ? ()=>{ if(!SHOPIN.enter(S, run)) run(); } : run;   /* (v572) 🏪 가게 안으로 들어가서 → 카운터에서 창 */
    const c=[Math.floor(S.door[0]), Math.floor(S.door[1])]; if(Math.hypot(hero.g.position.x-S.door[0], hero.g.position.z-S.door[1])<2.2 || blocked(c[0],c[1])) go_(); else walkTo(c[0],c[1],go_); }
  function tripTo(key){ const at=key==="yard" ? [DOOR[0],DOOR[1]] : key==="village" ? [V_GATE[0]+1,V_GATE[1]] : key==="mine" ? [M_GATE[0]-1,M_GATE[1]] : null; go(key, at); }
  /* (v525) 사용자: "화면을 돌릴 수도 없고 · 집이 동그랗게 있어서 보이지도 않아 · 화면의 자유가 없는데"
     → 빈 곳을 끌면 돌리기(좌우)·기울이기(위아래) · 두 손가락 벌리기 = 가까이/멀리 · 집에서 나오면 카메라가 내 뒤에서 마을 쪽을 봄 */
  const CAM={pitch:.6, zoom:1, drag:null, pts:new Map(), pinch:0, told:false, fast:0, lift:0, liftBy:.12, liftAt:null, ghT:0, liftOff:false};   /* (v753) fast = 손 뗀 뒤 빨리 따라오기 끝 시각 · lift = 가려질 때 들어 올린 기울기 */
  function faceOut(){ if(!myHouse) return; const a=myHouse.face+Math.PI; yaw=yawTo=a;   /* (v525) 사용자 요청: 나오면 내 뒤에서 마을 쪽 (집이 가리면 흐려짐) — v575 점검의 「집 앞에서」 안은 사용자 뜻과 달라 되돌림 */ try{ camSnap=true; }catch(e){} dirty=true;
    /* (v687) QA 의견: 문 앞에 서 있으면 카메라(내 뒤)와 나 사이에 집이 있어 반투명한 집이 캐릭터와 겹쳐 보임 → 길 쪽으로 두어 걸음 걸어 나감 (카메라가 지붕 너머로 · 내 뒤에서 마을 쪽은 그대로) */
    const H=myHouse, t0=performance.now(); (function step(){ try{ if(place!==PLC || myHouse!==H) return; if(trip.busy){ if(performance.now()-t0<9000) setTimeout(step, 120); return; } if(hero.joy || (hero.path && hero.path.length)) return;
      const dx=Math.sin(H.face), dz=Math.cos(H.face), x0=hero.g.position.x, z0=hero.g.position.z;
      for(let k=3.6;k>=1.4;k-=.4){ const x=Math.floor(x0+dx*k), z=Math.floor(z0+dz*k); if(!blocked(x,z)){ walkTo(x,z); return; } } }catch(e){} })(); }
  function camUI(){ const cv=$("cv"); if(cv.dataset.isleCam) return; cv.dataset.isleCam=1;
    cv.addEventListener("pointerdown", e=>{ if(place!==PLC) return; CAM.pts.set(e.pointerId,[e.clientX,e.clientY]); if(CAM.pts.size===1){ CAM.drag={x:e.clientX,y:e.clientY,moved:0}; if(e.pointerType==="mouse") try{ cv.setPointerCapture(e.pointerId); }catch(_){} }   /* (v687) PC 마우스: 끄는 길에 이름표가 지나가면 돌리기가 끊김 → 끄는 동안은 화면이 계속 받음 (손가락은 원래 그럼) */ else { CAM.drag=null; const P=[...CAM.pts.values()]; CAM.pinch=Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]); } });
    cv.addEventListener("pointermove", e=>{ if(place!==PLC || !CAM.pts.has(e.pointerId)) return; CAM.pts.set(e.pointerId,[e.clientX,e.clientY]);
      if(CAM.pts.size>=2){ const P=[...CAM.pts.values()], d=Math.hypot(P[0][0]-P[1][0],P[0][1]-P[1][1]); if(CAM.pinch>0){ CAM.zoom=Math.max(.55, Math.min(2.4, CAM.zoom*CAM.pinch/d)); } CAM.pinch=d; dirty=true; return; }
      const D=CAM.drag; if(!D) return; const dx=e.clientX-D.x, dy=e.clientY-D.y; D.x=e.clientX; D.y=e.clientY; D.moved+=Math.abs(dx)+Math.abs(dy); if(D.moved<10) return;
      yaw-=dx*.009; yawTo=yaw; CAM.dragAt=performance.now(); CAM.pitch=Math.max(.28, Math.min(1.15, CAM.pitch+dy*.005)); dirty=true;
      if(!CAM.told){ CAM.told=true; try{ localStorage.setItem("hyeng_isle_cam","1"); }catch(_){} } });
    const end=e=>{ CAM.pts.delete(e.pointerId); if(CAM.pts.size<2) CAM.pinch=0; if(!CAM.pts.size) CAM.drag=null; };
    ["pointerup","pointercancel","pointerleave"].forEach(ev=>cv.addEventListener(ev,end));
    cv.addEventListener("wheel", e=>{ if(place!==PLC) return; e.preventDefault(); CAM.zoom=Math.max(.55, Math.min(2.4, CAM.zoom*(e.deltaY>0?1.1:.9))); dirty=true; }, {passive:false});
    addEventListener("keydown", e=>{ if(!keyOk(e)) return; const c=e.code || ("Key"+String(e.key||"").toUpperCase()); if(c==="KeyQ"){ yawTo=yaw+Math.PI/4; } if(c==="KeyE"){ yawTo=yaw-Math.PI/4; } }); }   /* (v753) e.code — 한글 입력 상태(ㅂ/ㄷ)에서도 */
  function camHint(){ let t=false; try{ t=localStorage.getItem("hyeng_isle_cam")==="1"; }catch(e){} if(!t) setTimeout(()=>{ if(place===PLC) toast("👆 화면을 <b>끌면</b> 돌아가요 · 두 손가락으로 <b>벌리면</b> 가까이", 3200); }, 900); }
/* ── (v528) 🏡 땅 고르기 — 사용자: "아이들이 땅을 정할 수 있고 집의 위치를 정할 수 있는 혜택" ──
     게시판 → 동네 지도(1동·2동·3동) → 빈 땅 누르기 → 「여기로 할래요」 → 내 집이 그 땅으로 옮겨감
     · 바다 앞 ⭐ 좋은 자리 = 공부한 날 5일부터 · 친구 땅은 이름이 보임 · (2단계) 서버에서 먼저 고른 사람만 (트랜잭션) */
  let lotHood="1동", lotSel=null;
  function lotCSS(){ if($("lotP")) return; const st=document.createElement("style"); st.textContent=`
#lotP{position:fixed;inset:0;z-index:20;display:none;background:rgba(30,18,40,.42);align-items:flex-end;justify-content:center}
#lotP.on{display:flex}
#lotP .lb,#hsP .lb{width:min(560px,100%);max-height:92vh;overflow:auto;background:#fff8ea;border:3px solid #3b2433;border-bottom:0;border-radius:26px 26px 0 0;padding:12px 14px calc(14px + env(safe-area-inset-bottom));font-family:var(--kr);color:#3b2433}
#lotP h3,#hsP h3{margin:2px 4px 8px;font-weight:400;font-size:20px;display:flex;align-items:center;gap:8px} #lotP h3 small,#hsP h3 small{font-size:12.5px;color:#9a7e63;flex:1}
#lotP .x,#hsP .x{width:38px;height:38px;border-radius:50%;border:3px solid #3b2433;background:#fffdf7;box-shadow:0 3px 0 #3b2433;font-size:16px;color:#3b2433}
.lotT{display:flex;gap:6px;margin-bottom:8px}.lotT button{flex:1;height:42px;border-radius:14px;border:3px solid #3b2433;background:#fffdf7;font:16px var(--kr);color:#3b2433;box-shadow:0 3px 0 #3b2433}.lotT button.on{background:#ffd23f}
.lotT button em{font-style:normal;font-size:11.5px;color:#7a5b3a;margin-left:3px}
#lotMap{display:block;width:100%;height:auto;touch-action:manipulation}
.lotK{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12.5px;margin:6px 4px 8px;color:#6a5040}.lotK i{display:inline-block;width:14px;height:14px;border-radius:4px;border:2px solid #3b2433;vertical-align:-2px;margin-right:4px}
.lotSel{display:flex;align-items:center;gap:10px;background:#fffdf7;border:3px solid #3b2433;border-radius:18px;padding:8px 10px;box-shadow:0 3px 0 #3b2433;min-height:62px}
.lotSel b{font-weight:400;font-size:17px;display:block} .lotSel small{font-size:12.5px;color:#9a7e63}
.lotSel .go{margin-left:auto;height:46px;border-radius:14px;border:3px solid #3b2433;padding:0 16px;font:17px var(--kr);color:#fff;background:linear-gradient(180deg,#86dc7c,#4caf50);box-shadow:0 3px 0 #3b2433;text-shadow:0 1px 0 rgba(30,80,30,.45);white-space:nowrap}
.lotSel .go[disabled]{filter:grayscale(.8);opacity:.6}`; document.head.appendChild(st);
    const d=document.createElement("div"); d.id="lotP"; d.innerHTML='<div class="lb"><h3>🏡 땅 고르기<small>빈 땅을 누르면 내 집이 그리로 옮겨가요</small><button class="x" id="lotX" aria-label="닫기">✕</button></h3><div class="lotT" id="lotT"></div><svg id="lotMap" viewBox="-114 -82 228 164"></svg>'
      +'<div class="lotK"><span><i style="background:#ffd23f"></i>내 집</span><span><i style="background:#9fd884"></i>친구 집</span><span><i style="background:#fff;border-style:dashed"></i>빈 땅</span><span><i style="background:#fff3bf"></i>⭐ 바다 앞 좋은 자리</span></div><div class="lotSel" id="lotSel"></div></div>';
    document.body.appendChild(d);
    d.addEventListener("click", e=>{ if(e.target===d || e.target.id==="lotX"){ d.classList.remove("on"); return; }
      const tb=e.target.closest("[data-hood]"); if(tb){ lotHood=tb.dataset.hood; lotSel=null; drawLotP(); return; }
      const g=e.target.closest("[data-lot]"); if(g){ lotSel=g.dataset.lot; drawLotP(); try{ SND.pop && SND.pop(); }catch(_){} return; }
      if(e.target.id==="lotGo") pickLot(lotSel); });
    ["pointerdown","pointerup"].forEach(ev=>d.addEventListener(ev, e=>e.stopPropagation())); }
  function lotState(L){ const sd=studyDays(); return L.me ? "me" : L.owner ? "friend" : (L.prem && sd<PREM_DAYS) ? "lock" : "free"; }
  function drawLotP(){ const H=HOODS.slice(0,hoodCount()).map(h=>h[0]), cnt=h=>lots.filter(L=>L.hood===h && !L.owner).length;
    $("lotT").innerHTML=H.map(h=>{ const hi=hoodInfo(h); return '<button data-hood="'+h+'" class="'+(h===lotHood?"on":"")+'">'+hi.ic+' '+h+(myHouse&&myHouse.hood===h?" ⭐":"")+'<em>빈 '+cnt(h)+'</em></button>'; }).join("");
    /* (v536) 이름 있는 길 — 아이가 보기 쉽게 곧게 펼친 길 (위·아래 8칸씩) · 왼쪽 = 광장 쪽 · 오른쪽 끝 = ⭐ 좋은 자리 */
    const hi=hoodInfo(lotHood), HL=lots.filter(L=>L.hood===lotHood); const CW=24.6, X0=-98, Y0=-14;
    let s='<rect x="-112" y="-80" width="224" height="160" rx="20" fill="#86c96a" stroke="#3b2433" stroke-width="3"/>';
    s+='<rect x="-110" y="-9" width="220" height="18" fill="#dcbf86"/><rect x="-110" y="-10" width="220" height="2" fill="#bf9f6a"/><rect x="-110" y="8" width="220" height="2" fill="#bf9f6a"/>';
    s+='<text x="-104" y="4" font-size="8" fill="#6a5040">'+(hi.from?"🛣":"⛲")+'</text><text x="0" y="-66" font-size="11" text-anchor="middle" fill="#3b2433">'+hi.ic+' '+hi.id+' '+hi.nm+'</text>';
    s+='<text x="0" y="74" font-size="8" text-anchor="middle" fill="#3b2433">'+(hi.from?"← 큰길 쪽":"← 광장 쪽")+' · 끝 ⭐ = 좋은 자리 →</text>';
    const RC=!myHouse && recLot();
    HL.forEach(L=>{ const k=Math.floor((L.n-1)/2), up=L.n%2===1, w=22, x=X0+k*CW+w/2-4, y=up?-36:36, st=lotState(L), sel=lotSel===L.id;
      const fill=st==="me"?"#ffd23f":st==="friend"?"#9fd884":L.prem?"#fff3bf":"#fff", dash=(st==="free"||st==="lock")?' stroke-dasharray="4 3"':'';
      s+='<g data-lot="'+L.id+'" style="cursor:pointer"><rect x="'+(x-w/2)+'" y="'+(y-w/2)+'" width="'+w+'" height="'+w+'" rx="5" fill="'+fill+'" stroke="'+(sel?"#ff5d6c":"#3b2433")+'" stroke-width="'+(sel?3.5:2)+'"'+dash+'/>';
      s+='<rect x="'+(x-3)+'" y="'+(up?y+w/2:y-w/2-6)+'" width="6" height="6" fill="#c9a46a"/>';
      const ic=st==="me"?"⭐":st==="friend"?"🏠":st==="lock"?"🔒":L.prem?"⭐":"＋";
      s+='<text x="'+x+'" y="'+(y+(st==="friend"||st==="me"?0:4))+'" font-size="'+(st==="free"&&!L.prem?13:11)+'" text-anchor="middle" fill="#3b2433">'+ic+'</text>';
      if(st==="friend"||st==="me") s+='<text x="'+x+'" y="'+(y+(up?-14:19))+'" font-size="6.5" text-anchor="middle" fill="#3b2433">'+(st==="me"?"내 집":esc(L.owner))+'</text>';
      else if(RC && RC.id===L.id) s+='<text x="'+x+'" y="'+(y+(up?-14:19))+'" font-size="7" text-anchor="middle" fill="#e8572a">👍 추천</text>';
      s+='</g>'; });
    $("lotMap").innerHTML=s;
    const L=lots.find(L=>L.id===lotSel), sd=studyDays();
    $("lotSel").innerHTML = !L ? '<div><b>빈 땅을 눌러 보세요</b><small>'+(myHouse?'지금 내 집: '+myHouse.hood+' '+myHouse.n+'번 땅':'')+'</small></div>'
      : '<div><b>'+L.hood+' '+L.n+'번 땅'+(L.prem?' · ⭐ 바다 앞':'')+'</b><small>'+(lotState(L)==="friend"?esc(L.owner)+' 의 집이에요':lotState(L)==="me"?'지금 내 집이에요':lotState(L)==="lock"?'공부한 날 '+PREM_DAYS+'일부터 (지금 '+sd+'일) — Daily 30 을 해요':'여기로 이사할 수 있어요')+'</small></div>'
        +'<button class="go" id="lotGo"'+(lotState(L)==="free"?'':' disabled')+'>'+(myHouse?'여기로 할래요':'🔨 여기에 집 짓기')+'</button>'; }
  async function openLots(){ lotCSS(); await loadLots(); owners(); lotSel=null; if(myHouse) lotHood=myHouse.hood; else { const R=recLot(); if(R){ lotHood=R.hood; lotSel=R.id; } } drawLotP(); $("lotP").classList.add("on"); }
  function pickLot(id){ const L=lots.find(L=>L.id===id); if(!L || lotState(L)!=="free") return; const first=!myHouse;
    ask(first ? "🏡 <b>"+hoodInfo(L.hood).ic+" "+L.hood+" "+L.n+"번 땅</b>에 내 집을 지을까요?" : "🏡 <b>"+L.hood+" "+L.n+"번 땅</b>으로 이사할까요?"+(L.prem?"<br><small>⭐ 바다 앞 좋은 자리예요</small>":""), async ()=>{
      $("lotP").classList.remove("on"); toast(first?"🔨 집을 짓는 중…":"🚚 이사하는 중…", 1500); const r=await claim(id);
      if(first && (r==="ok"||r==="local")){ setTimeout(()=>{ rebuild(); try{ const d=doorCell(); hero.path=[]; hero.moving=false; hero.slide=null; hero.cx=d[0]; hero.cz=d[1]; hero.g.position.set(d[0]+.5,0,d[1]+.5); hero.face=myHouse.face+Math.PI; yaw=yawTo=myHouse.face; camSnap=true; placeCamera(); }catch(e){ console.warn(e); } drawLabels(); riseHouse();   /* 내 땅 앞으로 와서 집이 솟는 걸 봄 */ try{ if(!store("hyeng_proto_gift")) store("hyeng_proto_gift","due"); tEv("lot"); }catch(e){} try{ SND.big(); }catch(e){} toast("🎉 <b>내 집이 생겼어요!</b><br><small>"+hoodInfo(L.hood).ic+" "+L.hood+" "+hoodInfo(L.hood).nm+" "+L.n+"번 땅 · ⭐ 내 집을 눌러 들어가요</small>", 3400); }, 400); return; }
      if(r==="taken"){ toast("😮 방금 친구가 그 땅을 골랐어요 — 다른 땅을 골라 봐요", 2600); await loadLots(); rebuild(); drawLabels(); return; }
      if(r==="err"){ toast("📡 인터넷이 잠깐 안 돼요 — 다시 해 봐요", 2400); return; }
      setTimeout(()=>{ rebuild(); const d=doorCell(); hero.path=[]; hero.moving=false; hero.slide=null; hero.cx=d[0]; hero.cz=d[1]; hero.g.position.set(d[0]+.5,0,d[1]+.5); faceOut(); drawLabels(); placeCamera();
        try{ partyConf(); }catch(e){} toast("🎉 새 집이에요! <b>"+L.hood+" "+L.n+"번 땅</b>", 2600); }, 400); }); }
  /* (v777) 이사 축하 색종이 — 마을에는 confetti() 가 없어서 아무것도 안 나왔음 */
  function partyConf(){ if(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return; const C=["#ffd37a","#ff8f70","#8fe3ff","#9fe86b","#c8a8ff","#ff9ad5"];
    for(let i=0;i<36;i++){ const d=document.createElement("i"); d.style.cssText="position:fixed;top:-20px;left:"+(Math.random()*100)+"vw;width:"+(8+i%3*3)+"px;height:"+(13+i%4*3)+"px;border-radius:3px;z-index:60;pointer-events:none;background:"+C[i%C.length]; document.body.appendChild(d);
      const a=d.animate([{transform:"translate(0,0) rotate(0deg)",opacity:1},{transform:"translate("+((Math.random()-.5)*160|0)+"px,"+(innerHeight*(.75+Math.random()*.4)|0)+"px) rotate("+(300+Math.random()*500|0)+"deg)",opacity:.15}],{duration:1700+Math.random()*1100,delay:Math.random()*450,easing:"cubic-bezier(.25,.4,.6,1)",fill:"both"}); a.onfinish=()=>d.remove(); setTimeout(()=>d.remove(), 4200); } }
  /* (v539) 집이 생기는 순간 — 땅에서 쑥 올라오며 통통 + 먼지 */
  function riseHouse(){ const L=myHouse; if(!L || !L.obj) return; const W_=L.obj, y0=W_.position.y, t0=performance.now();
    const dust=[]; for(let i=0;i<10;i++){ const m=new THREE.Mesh(geo_("dust",()=>new THREE.IcosahedronGeometry(.25,0)), new THREE.MeshBasicMaterial({color:0xf3e2c0, transparent:true, opacity:.9})); const a=i/10*6.283; m.position.set(L.x+OX+Math.cos(a)*1.1,.2,L.z+OZ+Math.sin(a)*1.1); m.userData.v=[Math.cos(a)*1.4,1.2,Math.sin(a)*1.4]; G.add(m); dust.push(m); }
    const step=()=>{ const t=Math.min(1,(performance.now()-t0)/900), e=t<.7 ? t/.7 : 1+Math.sin((t-.7)/.3*Math.PI)*.08; W_.position.y=y0-2.6*(1-Math.min(1,e))+(t>=.7?(e-1)*1.2:0);
      dust.forEach(m=>{ const v=m.userData.v; m.position.x+=v[0]*.016; m.position.y+=v[1]*.016; m.position.z+=v[2]*.016; m.material.opacity=Math.max(0,.9-t); m.scale.setScalar(1+t); }); dirty=true;
      if(t<1) requestAnimationFrame(step); else { W_.position.y=y0; dust.forEach(m=>{ G.remove(m); m.material.dispose(); }); } }; step(); }
  /* (v535) 🏡 내 집 꾸미기 — 모양 A·B · 색 4 · 공부한 날만큼 자라는 단계 */
  function houseSVG(h, big){ const sh=h[0], c={red:["#ff6b6b","#c94545"],blue:["#5aa7ff","#2f6fc4"],yellow:["#ffc93d","#c9901a"],green:["#5cc46a","#2f8f3f"]}[h.slice(2)]||["#ff6b6b","#c94545"], W=big?120:64;
    if(sh==="M"){ const fl=big ? (()=>{ try{ return HOMEX.floors(); }catch(e){ return 1; } })() : 2, fh=Math.min(16, 40/fl); let g='';
      for(let i=0;i<fl;i++){ const y=56-(i+1)*fh, x=i%2?16:12; g+='<rect x="'+x+'" y="'+y+'" width="34" height="'+fh+'" fill="'+(i%2?"#ece6da":"#f7f4ee")+'" stroke="#3b2433" stroke-width="2"/><rect x="'+(x+3)+'" y="'+(y+fh*.22)+'" width="18" height="'+(fh*.5)+'" fill="#2c4a66"/><rect x="'+(x+25)+'" y="'+(y+2)+'" width="6" height="'+(fh-4)+'" fill="#b07a4a"/><rect x="'+(x-2)+'" y="'+(y-2.5)+'" width="38" height="3" fill="#4a4450"/>'; }
      g+='<rect x="18" y="'+(56-fh*.62)+'" width="6" height="'+(fh*.62)+'" fill="'+c[0]+'" stroke="#3b2433" stroke-width="1.4"/><rect x="'+(13)+'" y="'+(56-fh*fl-9)+'" width="38" height="6" fill="#bfe6ff" stroke="#3b2433" stroke-width="1.2" opacity=".85"/>';
      return '<svg viewBox="0 0 64 62" width="'+(big?120:64)+'" height="'+Math.round((big?120:64)*62/64)+'"><ellipse cx="32" cy="57" rx="27" ry="4" fill="#86c96a"/>'+g+'</svg>'; }
    const body=sh==="A" ? '<rect x="18" y="34" width="28" height="22" rx="2" fill="#fff6e6" stroke="#3b2433" stroke-width="2.5"/><path d="M12 36 L32 14 L52 36 Z" fill="'+c[0]+'" stroke="#3b2433" stroke-width="2.5" stroke-linejoin="round"/><rect x="28" y="44" width="8" height="12" rx="1.5" fill="#a0683c" stroke="#3b2433" stroke-width="2"/><rect x="38" y="40" width="6" height="6" fill="#bfeaff" stroke="#3b2433" stroke-width="1.6"/>'
      : '<rect x="12" y="34" width="40" height="22" rx="2" fill="#fff6e6" stroke="#3b2433" stroke-width="2.5"/><rect x="40" y="16" width="6" height="12" fill="'+c[1]+'" stroke="#3b2433" stroke-width="2"/><path d="M7 36 L20 20 L44 20 L57 36 Z" fill="'+c[0]+'" stroke="#3b2433" stroke-width="2.5" stroke-linejoin="round"/><rect x="28" y="44" width="8" height="12" rx="1.5" fill="#a0683c" stroke="#3b2433" stroke-width="2"/><rect x="16" y="40" width="7" height="7" fill="#bfeaff" stroke="#3b2433" stroke-width="1.6"/><rect x="41" y="40" width="7" height="7" fill="#bfeaff" stroke="#3b2433" stroke-width="1.6"/>';
    return '<svg viewBox="0 0 64 62" width="'+W+'" height="'+Math.round(W*62/64)+'"><ellipse cx="32" cy="57" rx="27" ry="4" fill="#86c96a"/>'+body+'</svg>'; }
  function hsCSS(){ if($("hsP")) return; lotCSS(); const st=document.createElement("style"); st.textContent=`
#hsP{position:fixed;inset:0;z-index:20;display:none;background:rgba(30,18,40,.42);align-items:flex-end;justify-content:center} #hsP.on{display:flex}
.hsTop{display:flex;align-items:center;gap:12px;background:#fffdf7;border:3px solid #3b2433;border-radius:20px;padding:8px 12px;box-shadow:0 3px 0 #3b2433;margin-bottom:10px}
.hsTop b{font-weight:400;font-size:18px;display:block}.hsTop small{font-size:12.5px;color:#9a7e63}
.hsL{font-size:14px;margin:10px 4px 6px;color:#6a5040}
.hsG{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.hsG button{border:3px solid #3b2433;border-radius:16px;background:#fffdf7;box-shadow:0 3px 0 #3b2433;padding:4px 0 2px;font:13px var(--kr);color:#3b2433;display:flex;flex-direction:column;align-items:center}
.hsG button.on{background:#fff3bf;outline:3px solid #ffd23f}
.hsT{display:flex;gap:6px;margin-top:4px}.hsT div{flex:1;border:2.5px solid #3b2433;border-radius:14px;padding:6px 2px;text-align:center;font-size:12px;background:#fffdf7;opacity:.55}
.hsT div.on{opacity:1;background:#eaffdf}.hsT div.now{outline:3px solid #4caf50}.hsT i{display:block;font-size:22px;font-style:normal}
.hsN{margin:10px 2px 0;font-size:13px;text-align:center;color:#6a5040}`; document.head.appendChild(st);
    const d=document.createElement("div"); d.id="hsP"; d.innerHTML='<div class="lb"><h3>🏡 내 집 꾸미기<small>누르면 바로 바뀌어요 · 친구들 화면에도</small><button class="x" id="hsX" aria-label="닫기">✕</button></h3><div id="hsB"></div></div>'; document.body.appendChild(d);
    d.addEventListener("click", e=>{ if(e.target===d || e.target.id==="hsX"){ d.classList.remove("on"); return; } const b=e.target.closest("[data-hs]"); if(b) setStyle(b.dataset.hs); });
    ["pointerdown","pointerup"].forEach(ev=>d.addEventListener(ev, e=>e.stopPropagation())); try{ SHEETS.push("hsP"); }catch(e){} }
  function drawHs(){ const L=myHouse, h=L ? styleOf(L) : (myStyle()||"A_red"), sd=studyDays(), t=tierOf(sd), nx=TIER[t];
    let s='<div class="hsTop">'+houseSVG(h,1)+'<div><b>'+(L?L.hood+' '+L.n+'번 땅':'내 집')+'</b><small>'+TIER[t-1].ic+' '+t+'단계 · '+TIER[t-1].t+'<br>🏢 '+(()=>{ try{ return HOMEX.floors(); }catch(e){ return 1; } })()+'층 (집 안 🏗 넓히기) · 공부한 날 '+sd+'일'+(nx?' · '+nx.ic+' '+(t+1)+'단계까지 '+(nx.d-sd)+'일':' · 가장 큰 집!')+'</small></div></div>';
    s+='<div class="hsL">🏠 모양 · 색</div><div class="hsG">'+HSH.map(a=>HCOL.map(c=>{ const k=a+"_"+c; return '<button data-hs="'+k+'" class="'+(k===h?"on":"")+'">'+houseSVG(k)+({A:"뾰족 ",B:"넓은 ",M:"모던 "})[a]+HCOLK[c]+'</button>'; }).join("")).join("")+'</div>';
    s+='<div class="hsL">🌱 공부하면 집이 자라요 <small>(Daily 30 한 날)</small></div><div class="hsT">'+TIER.map((T,i)=>'<div class="'+(i<t?"on":"")+(i===t-1?" now":"")+'"><i>'+T.ic+'</i>'+(i+1)+'단계<br><small>'+T.d+'일~</small><br>'+T.t+'</div>').join("")+'</div>';
    s+='<p class="hsN">집 모양은 언제든 바꿀 수 있어요 · 다른 땅으로 옮기려면 광장 📋 게시판</p>';
    $("hsB").innerHTML=s; }
  function openHouse(){ hsCSS(); drawHs(); $("hsP").classList.add("on"); }
  function setStyle(h){ if(!/^[ABM]_(red|blue|yellow|green)$/.test(h)) return; store("hyeng_proto_ihouse", h); const L=myHouse; try{ SND.pop && SND.pop(); }catch(_){}
    if(L && L.obj){ const W_=L.obj; if(W_.parent) W_.parent.remove(W_); try{ faded.delete && faded.delete(W_); }catch(e){} L.style=h; L.fl=floorsLot(L); L.obj=houseObj(L); if(L.obj) L.obj.userData.lot=L; try{ TOON.scan(L.obj); }catch(e){} dirty=true; }
    if(L && L.rec && srvOk){ NET.patch(LOTP+"/"+L.id, {h}).then(()=>{ L.rec.h=h; }).catch(()=>{}); }
    drawHs(); }
  function syncMine(){ const L=myHouse; if(!L || !L.rec || !srvOk) return; const up={}, t=tierOf(studyDays()), h=styleOf(L), f=floorsLot(L); if(+L.rec.t!==t) up.t=t; if(L.rec.h!==h) up.h=h; if((+L.rec.f||1)!==f) up.f=f; if(MAP.fields){ const fd=myFd(); if(fd!=null){ if(+L.rec.fd!==fd) up.fd=fd; const fc=fieldCode(); if(String(L.rec.fc||"")!==fc) up.fc=fc; } }
    if(Object.keys(up).length) NET.patch(LOTP+"/"+L.id, up).then(()=>Object.assign(L.rec, up)).catch(()=>{}); }
  /* 🎣 호수 (같이 낚시) — house.html pondCtx 가 씀 */
  const LKD=[MAP.spots.lake.x, MAP.spots.lake.z, MAP.spots.lake.rx, MAP.spots.lake.rz];
  function lake(){ return {x:LKD[0]+OX, z:LKD[1]+OZ, hw:LKD[2]*.8, hd:LKD[3]*.8, wl:-.18, g:G, ell:1}; }
  /* (v747) 🌊 바다 낚시터 — 부두 끝 앞 바다 (타원 · 물 높이 = 바다 -0.76) */
  let SEA=null;
  function sea(){ return SEA ? {x:SEA[0], z:SEA[1], hw:2.9, hd:2.1, wl:-.745, g:G, ell:1} : null; }
  function seaHere(){ try{ return place===PL.isle && !!SPOT.sea && Math.hypot(hero.g.position.x-SPOT.sea[0], hero.g.position.z-SPOT.sea[2])<1.5; }catch(e){ return false; } }
  function fishSea(){ if(!SPOT.sea || F.st!=="idle") return; const go=()=>{ try{ pondCtx("isle","sea"); }catch(e){} const L=sea(); if(!L) return; const ax=L.x+(Math.random()-.5)*2.2, az=L.z-L.hd*.35+(Math.random()-.5)*1.0;
      goFish(ax, az); };   /* (v780) 자리 잡고 겨누기부터 (카메라 = 내 뒤에서 바다 쪽 · fish2.js) */
    if(seaHere()) go(); else { const c=SPOT.seaEnd; walkTo(c[0], c[1], go); } }
  /* (v747) 🍄 줍기 자리 — 오늘 주울 수 있으면 열매·반짝이가 보임 */
  function fgDraw(){ const F_=G.userData.fg; if(!F_) return; Object.keys(F_).forEach(k=>{ let r=true; try{ r=COOKX.fgReady(k); }catch(e){} F_[k].rdy.visible=r; }); try{ dirty=true; }catch(e){} }   /* (v745) ell = 타원 호수 (그림자·찌가 네모 모서리 = 땅 위로 안 나가게) · .72 → .8 (물가에서 던져도 닿게) */
  /* (v745) 사용자: 「낚시를 할 때 한곳으로 무조건 이동해야 하더라 — 호수 근처에 가면 낚시할 수 있게」
     물가(옆 칸이 물)에 서 있으면 지금 자리에서 던짐 — 보는 쪽 물을 먼저 · 2~3칸 앞 */
  function shoreHere(){ try{ return place===PL.isle && nextToWater(hero.cx, hero.cz); }catch(e){ return false; } }
  function fishHere(){ try{ if(PKIND!=="lake") pondCtx("isle"); }catch(e){} const p=hero.g.position; let best=null, bs=1e9;   /* (v747) 바다에서 왔으면 호수로 */
    for(let a=-3;a<=3;a++) for(let b=-3;b<=3;b++){ const x=hero.cx+a, z=hero.cz+b; if(!waterCell(x,z) || onBridge(x+.5,z+.5)) continue;
      const dx=x+.5-p.x, dz=z+.5-p.z, d=Math.hypot(dx,dz); if(d<.5) continue; const df=Math.abs((((Math.atan2(dx,dz)-hero.face)%6.2832)+9.4248)%6.2832-3.1416), sc=d+df*.9; if(sc<bs){ bs=sc; best=[dx/d, dz/d, d]; } }
    if(!best || !nextToWater(hero.cx,hero.cz)){ const L=lake(), c=nearestFree(Math.floor(L.x), Math.floor(L.z), (x,z)=>nextToWater(x,z)); if(c) walkTo(c[0],c[1],()=>goFish()); return; }
    const k=Math.min(3, Math.max(best[2], 2.2)); goFish(p.x+best[0]*k, p.z+best[1]*k); }   /* (v780) 자리 잡고 겨누기부터 */
  function waterCell(x,z){ return water(x+.5-OX, z+.5-OZ); }
  function enterHome(){ go("room", null, ()=>{ try{ HOMEX.toLiving(); }catch(e){} PL.room.start=!roomBlocked(1,RN-1)?[1,RN-1]:[0,RN-1]; }, {from:()=>[0.05,RN-0.5], door:roomDoor}); }
  const tRay=new THREE.Raycaster(), tN=new THREE.Vector2();
  function houseAt(e){ tN.set(e.clientX/innerWidth*2-1, -(e.clientY/VH())*2+1); tRay.setFromCamera(tN, camera); const objs=lots.filter(L=>L.obj).map(L=>L.obj); const h=tRay.intersectObjects(objs, true)[0]; if(!h) return null; let o=h.object; while(o && !o.userData.lot) o=o.parent; return o ? o.userData.lot : null; }
  function doorOf(L){ return L.door || doorCellOf(L); }
  function visitLot(L){ if(!L || !L.rec) return; if(L.me){ const d=doorCell(); walkTo(d[0],d[1],()=>enterHome()); return; }
    /* (v528) 먼저 묻고 → 바로 놀러 감 (멀리 걸어가다 길이 막혀 아무 일도 안 일어나는 일 없음) */
    ask("🏠 <b>"+esc(L.owner)+"</b> 의 집에 놀러 갈까요?<br><small>좋아요 · 방명록에 스티커를 남길 수 있어요</small>", ()=>{ const d=L.door||doorOf(L); if(d && !blocked(d[0],d[1])){ hero.path=[]; hero.slide=null; hero.g.position.set(d[0]+.5,0,d[1]+.5); hero.cx=d[0]; hero.cz=d[1]; } visitCode(L.rec.c); }); }   /* 나올 때 = 친구 집 문 앞 */
  function tap(e){ if(F.st!=="idle"){ return; } if(window.IPLAY && IPLAY.frozen()){ toast("🧊 얼음! 친구가 와서 풀어 줘야 해요", 1500); return; } const L=houseAt(e); if(L){ visitLot(L); return; }
    if(MAP.fields){ const hp=floorPt(e); if(hp && fieldTap(hp.x, hp.z)) return; }
    const c=cellAt(e); if(!c) return; if(waterCell(c[0],c[1]) && blocked(c[0],c[1])){ try{ if(PKIND!=="lake") pondCtx("isle"); }catch(er){} const hp=floorPt(e); fishTap(c[0], c[1], hp&&hp.x, hp&&hp.z); return; } walkTo(c[0], c[1]); }   /* (v745) 부두(물 위 걷는 칸)를 누르면 걸어감 */
  /* 단추 모양 (시안 hud3: 굵은 테두리 #3b2433) */
  { const st=document.createElement("style"); st.textContent=`#iUI{display:none} body.isleOn #iUI{display:block}
#ijoy{position:fixed;left:calc(20px + env(safe-area-inset-left));bottom:calc(104px + env(safe-area-inset-bottom));width:128px;height:128px;border-radius:50%;background:rgba(59,36,51,.18);border:3px solid rgba(255,255,255,.92);z-index:3;touch-action:none}
#ijoy::before{content:"";position:absolute;inset:16px;border-radius:50%;border:2px dashed rgba(255,255,255,.55)}
#iknob{position:absolute;left:50%;top:50%;width:56px;height:56px;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle at 40% 35%,#fff,#efe6d6);border:3px solid #3b2433;box-shadow:0 4px 0 #3b2433;pointer-events:none}
#ijoy:not(.on){transition:transform .15s ease-out,opacity .25s}
#ijoy.run{border-color:#ffd23f;box-shadow:0 0 0 3px rgba(255,210,63,.6),0 0 18px 6px rgba(255,196,40,.7)} #ijoy.run::before{border-color:rgba(255,236,160,.9)}
#irun{position:absolute;right:-13px;top:-13px;width:27px;height:27px;border-radius:50%;background:#ffd23f;border:2.5px solid #3b2433;font-size:14px;line-height:22px;text-align:center;text-decoration:none;display:none}
#ijoy.run #irun{display:block}
#ijz{position:fixed;z-index:2;pointer-events:none;display:none}
#iUI.jzH #ijz,#iUI.jzH #ijzT{display:block}
#ijz svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
#ijz path.a{fill:rgba(240,238,250,.42);stroke:rgba(255,255,255,.95);stroke-width:3}
#ijz path.b{fill:none;stroke:rgba(110,100,130,.75);stroke-width:3;stroke-dasharray:10 7}
#ijzT{position:fixed;z-index:4;display:none;pointer-events:none;white-space:nowrap;padding:6px 12px;border-radius:14px;background:rgba(59,36,51,.8);color:#fff;font:400 14.5px/1.35 var(--kr);text-align:center}
#iUI.jzH.jzSm #ijoy{opacity:.55}
@media (min-width:700px) and (min-height:700px){ #ijzT{font-size:17px;padding:8px 16px} }
#ijump{position:fixed;right:calc(18px + env(safe-area-inset-right));bottom:calc(108px + env(safe-area-inset-bottom));width:96px;height:96px;border-radius:50%;z-index:3;touch-action:none;
  background:linear-gradient(180deg,#ffe58f 0%,#ffbf33 55%,#ffa51f 100%);border:3.5px solid #3b2433;box-shadow:inset 0 -7px 0 rgba(200,110,10,.45),inset 0 5px 0 rgba(255,255,255,.55),0 5px 0 #3b2433;color:#5a3000;font-family:var(--kr);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0}
#ijump b{font-size:30px;line-height:1} #ijump span{font-size:15px}
#ijump:active{transform:translateY(3px);box-shadow:inset 0 -5px 0 rgba(200,110,10,.45),0 2px 0 #3b2433}
body.isleOn #bEmo{bottom:calc(220px + env(safe-area-inset-bottom))}`; document.head.appendChild(st); }
  return {onBridge, vcMerge, shoreHere, fishHere, sea, seaHere, fishSea, fgDraw, snowApply, isWinter, snowOn:()=>!!G.userData.snow, lamps:()=>LAMPS, helloLeft:()=>Math.max(0, helloT-performance.now()), glowG:()=>GLOW, rects:()=>rects, colL:()=>cols, isl:()=>ISL, rr, S, fieldDirty, fieldTick, fieldTap, goField, fieldAt, fieldCode, myFd, fieldsBuild, claimField, SLOTS:()=>SPOT.fields||[], trees:()=>TREES, treeIn:(x0,z0,x1,z1)=>TREES.filter(([x,z])=>x>x0 && x<x1 && z>z0 && z<z1).length, night, riseHouse, recLot, openHouse, setStyle, styleOf, tierOf, TIER, syncMine, stuckDoors, ensureDoors, reachFrom, plazaCell, doorCellOf, onBuild:f=>onB.push(f), MC, W, ON, CAM, lake, waterCell, claim, loadLots, autoClaim, myKey, hoodCount, houseAt, visitLot, doorOf, SRV:()=>SRV, D, HOODS, LOT, HOODR, inIsle:(x,z)=>ISL.some(I=>inIsle(I,x-OX,z-OZ,.4)), onPave:(x,z)=>onPave(x-OX,z-OZ), busyAt:(x,z,r)=>busy.some(([bx,bz,br])=>Math.hypot(x-OX-bx,z-OZ-bz)<br+(r||0)), faceOut, back, ready, G, PLC, N, OX, OZ, S, build, enter, tick, show, labels, tap, blocked, nameOk, gate, SPOT, lots, rebuild, openLots, pickLot, lotState, studyDays, myHouse:()=>myHouse, W, J, doorCell, enterHome, tripTo, JZ:{zone, inZone, draw:jzDraw, hint:jzHint, home:jzHome}, doors, backAt, exitCell, goodCell, openN, MAG, magnet, COLS:()=>cols};
})();
window.ISLE=ISLE; PL.isle=ISLE.PLC; LBL_DEF.isle=ISLE.labels; LBL_NEAR.isle=1;
