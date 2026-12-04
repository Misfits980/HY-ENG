/* 시안 전용 (게임 파일 아님) — 💦 물총 아레나: ① 두 손으로 잡은 1인칭 물총  ② 새 화면 UI
   Playwright 로 아레나를 켠 뒤 이 파일을 붙여 넣어 찍음 */
(function(){
const R=MG.run, VM=R.VM, VMG=VM.children[0];
const V3=THREE.Vector3;
const TM=c=>{ const m=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(), roughness:.7}); try{ TOON.mat(m); }catch(e){} return m; };
const OL=new THREE.MeshBasicMaterial({color:0x22304a, side:THREE.BackSide});
let AV={skin:0, top:1}; try{ AV=Object.assign(AV, av); }catch(e){}
const SKIN=(()=>{ try{ return AV_OPT.skin[AV.skin|0]; }catch(e){ return "#ffe0c2"; } })();
const TOP=(()=>{ try{ return AV_OPT.top[AV.top|0]; }catch(e){ return "#6ec3ff"; } })();
const mS=TM(SKIN), mSd=TM(new THREE.Color(SKIN).multiplyScalar(.86).getStyle()), mT=TM(TOP), mTd=TM(new THREE.Color(TOP).multiplyScalar(.78).getStyle()), mW=TM("#ffffff");
function out(m, k){ const o=new THREE.Mesh(m.geometry, OL); o.scale.setScalar(k||1.08); o.renderOrder=-1; m.add(o); return m; }
/* a → b 로 놓인 원기둥 (팔) */
function seg(a, b, r0, r1, mat, ol){ const d=new V3().subVectors(b,a), L=d.length(); const g=new THREE.CylinderGeometry(r1, r0, L, 18, 1); const m=new THREE.Mesh(g, mat);
  m.position.copy(a).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(new V3(0,1,0), d.clone().normalize()); if(ol!==false) out(m, ol||1.07); return m; }
function ball(p, r, mat, sc, ol){ const m=new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); m.position.copy(p); if(sc) m.scale.set(sc[0],sc[1],sc[2]); if(ol!==false) out(m, ol||1.1); return m; }
/* 손가락 = 마디 둘 (구부러짐) · p0 = 손가락 뿌리 · d1·d2 = 두 마디 방향 */
function finger(G, p0, d1, d2, r, L1, L2, mat){ const p1=p0.clone().addScaledVector(d1.clone().normalize(), L1), p2=p1.clone().addScaledVector(d2.clone().normalize(), L2);
  G.add(seg(p0, p1, r, r*.96, mat, 1.16)); G.add(ball(p1, r*.98, mat, null, 1.14)); G.add(seg(p1, p2, r*.96, r*.9, mat, 1.16)); G.add(ball(p2, r*.92, mat, null, 1.15)); return p2; }

/* 총 모양에서 손잡이 · 앞 손 자리 찾기 (VMG 안 좌표) */
function gunPts(){ VMG.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(VMG.matrixWorld).invert(); const P=[]; const v=new V3();
  VMG.traverse(o=>{ if(!o.isMesh || o.userData.fp || o.material===OL || !o.visible) return; if(o.geometry.type==="SphereGeometry" && Math.abs((o.geometry.parameters.radius||0)-.07)<1e-3) return; if(o.material && o.material.transparent) return;
    const pa=o.geometry.attributes.position; const M=new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); const st=Math.max(1, Math.floor(pa.count/3000)); for(let i=0;i<pa.count;i+=st){ v.fromBufferAttribute(pa,i).applyMatrix4(M); P.push(v.clone()); } });
  const bb=new THREE.Box3().setFromPoints(P), L=bb.max.z-bb.min.z, H=bb.max.y-bb.min.y, zc=(bb.min.z+bb.max.z)/2;
  const rear=P.filter(p=>p.z>bb.max.z-L*.55), lowR=Math.min(...rear.map(p=>p.y));
  const band=(y0,y1)=>{ const Q=rear.filter(p=>p.y>=y0 && p.y<y1); if(!Q.length) return null; const zs=Q.map(p=>p.z), xs=Q.map(p=>p.x); const c=new V3((Math.min(...xs)+Math.max(...xs))/2, (y0+y1)/2, (Math.min(...zs)+Math.max(...zs))/2); c.rx=(Math.max(...xs)-Math.min(...xs))/2; c.rz=(Math.max(...zs)-Math.min(...zs))/2; return c; };
  const gb=band(lowR+H*.04, lowR+H*.16), gt=band(lowR+H*.26, lowR+H*.36) || gb;   /* 손잡이 아래 · 위 단면 */
  const front=P.filter(p=>p.z<zc-L*.05 && p.z>bb.min.z+L*.1), lowF=front.length?Math.min(...front.map(p=>p.y)):bb.min.y;
  const fq=front.filter(p=>p.y<lowF+H*.16), fz=fq.length? fq.reduce((a,p)=>a+p.z,0)/fq.length : zc-L*.3;
  const fs=front.filter(p=>Math.abs(p.z-fz)<L*.06), fxs=fs.map(p=>p.x), fys=fs.map(p=>p.y);
  const fore=new V3(0, lowF, fz); fore.rx=fs.length?(Math.max(...fxs)-Math.min(...fxs))/2:.04; fore.top=fs.length?Math.max(...fys):lowF+.06;
  return {bb, L, H, gb, gt, lowR, fore}; }

/* 둘레 띠 (손가락이 감싼 모양) — c 중심 · a 축 · ex/ez = 단면 방향 · θ0→θ1 · rx/rz 반지름 · r 굵기 */
function wrap(G, c, ex, ez, th0, th1, rx, rz, r, mat){ const pts=[]; const n=10; for(let i=0;i<=n;i++){ const t=(th0+(th1-th0)*i/n)*Math.PI/180; pts.push(c.clone().addScaledVector(ex, Math.cos(t)*rx).addScaledVector(ez, Math.sin(t)*rz)); }
  const cur=new THREE.CatmullRomCurve3(pts); const m=new THREE.Mesh(new THREE.TubeGeometry(cur, 24, r, 10, false), mat); G.add(m);
  const o=new THREE.Mesh(new THREE.TubeGeometry(cur, 24, r*1.2, 10, false), OL); o.renderOrder=-1; G.add(o);   /* 테두리 = 같은 길 · 조금 굵게 (크기만 키우면 자리가 어긋남) */
  G.add(ball(pts[0], r*.98, mat, null, 1.13)); G.add(ball(pts[n], r*.98, mat, null, 1.13)); return pts; }
function basis(a){ a=a.clone().normalize(); let ex=new V3(1,0,0); ex.addScaledVector(a, -ex.dot(a)).normalize(); const ez=new V3().crossVectors(a, ex).normalize(); return [ex, ez]; }

function sleeve(A, w, dir, S, k){ k=k||1;   /* 손목 → 팔뚝(살) → 흰 띠 → 래시가드 소매(내 옷 색) */
  A.add(seg(w, w.clone().addScaledVector(dir,.04*S), .034*S*k, .038*S*k, mSd));
  const c0=w.clone().addScaledVector(dir,.035*S);
  A.add(seg(c0, c0.clone().addScaledVector(dir,.03*S), .047*S*k, .049*S*k, mW, 1.06));
  A.add(seg(c0.clone().addScaledVector(dir,.026*S), c0.clone().addScaledVector(dir,.9), .049*S*k, .075*S*k, mT, 1.05));
  A.add(seg(c0.clone().addScaledVector(dir,.13*S), c0.clone().addScaledVector(dir,.16*S), .056*S*k, .058*S*k, mTd, false)); }

function buildArms(){ const old=VMG.getObjectByName("fpArms"); if(old) VMG.remove(old);
  VMG.children.forEach(o=>{ if(o.isMesh && o.geometry.type==="SphereGeometry" && Math.abs((o.geometry.parameters.radius||0)-.07)<1e-3) o.visible=false; });   /* 예전 살색 공 손 */
  const g=gunPts(), A=new THREE.Group(); A.name="fpArms"; A.userData.fp=1;
  const k=R.WP[R.me.wi].k, LONG=window.__LONG!=null ? !!window.__LONG : !/pistol|duo|hammer/.test(k), S=1;
  /* ── 오른손: 손잡이를 감싸 쥠 ── 손바닥 = 오른쪽 뒤 · 손가락 = 앞을 돌아 왼쪽(내 눈 쪽) · 엄지 = 왼쪽 위 · 검지 = 방아쇠 */
  const gb=g.gb, gt=g.gt, ax=new V3().subVectors(gt, gb).normalize(), [ex, ez]=basis(ax);   /* ex = 총 오른쪽 · ez = 앞 */
  const fr=.019, rx=Math.min(.04, Math.max(gb.rx, .018))+fr*.85, rz=Math.min(.042, Math.max(gb.rz, .02))+fr*.85;
  const hgt=gt.y-gb.y;
  [0,1,2].forEach(i=>{ const c=gb.clone().addScaledVector(ax, hgt*(.12+i*.3)); wrap(A, c, ex, ez, -15, 205, rx*(1-.04*i), rz*(1-.04*i), fr*(1-.06*i), mS); });
  { const c=gb.clone().addScaledVector(ax, hgt*1.05); wrap(A, c, ex, ez, 0, 125, rx*1.05, rz*1.25, fr*.9, mS); }   /* 검지 = 방아쇠 앞 */
  const palm=gb.clone().addScaledVector(ax, hgt*.42).addScaledVector(ex, rx*.75).addScaledVector(ez, -rz*.95);
  A.add(ball(palm, .045, mS, [1, 1.45, 1.05]));
  { const t0=gb.clone().addScaledVector(ax, hgt*1.02).addScaledVector(ex, -rx*1.05).addScaledVector(ez, -rz*.55); A.add(ball(t0, fr*1.15, mS)); const t1=t0.clone().addScaledVector(ez, .055).addScaledVector(ax, .012); A.add(seg(t0, t1, fr*1.15, fr*1.02, mS, 1.14)); A.add(ball(t1, fr*1.03, mS)); }   /* 엄지 */
  const wr=palm.clone().addScaledVector(ax, -.03).addScaledVector(ez, -.02);
  sleeve(A, wr, new V3(.36,-.58,.73).normalize(), S);
  /* ── 왼손 ── */
  if(LONG){ const f=g.fore, fa=new V3(0,0,-1), b=basis(fa), lx=b[0], lz=b[1];   /* lz = 아래 */
    const rr=Math.min(.036, Math.max(f.rx, .022))+fr*.9, c=new V3(0, f.y+rr*.62, f.z);   /* 앞 손잡이 굵기만큼 (예전: 물통 높이까지 재서 큰 고리가 됨) */
    [-1,0,1].forEach(i=>wrap(A, c.clone().add(new V3(0,0,i*fr*2.05)), lx, lz, 172, -38, rr*(1+.03*Math.abs(i)), rr, fr*.98, mS));   /* 왼쪽 → 아래 → 오른쪽 위로 감쌈 (손바닥이 밑을 받침) */
    const lp=c.clone().addScaledVector(lx, -rr*.8).addScaledVector(lz, rr*.85).add(new V3(0,0,.012)); A.add(ball(lp, .043, mS, [1.1, .9, 1.35]));
    { const t0=c.clone().addScaledVector(lx, -rr*1.05).addScaledVector(lz, -rr*.1).add(new V3(0,0,.03)); const t1=t0.clone().add(new V3(.004,.01,-.06)); A.add(ball(t0, fr*1.1, mS)); A.add(seg(t0, t1, fr*1.1, fr, mS, 1.14)); A.add(ball(t1, fr, mS)); }
    sleeve(A, lp.clone().add(new V3(-.02,-.03,.03)), new V3(-.5,-.62,.6).normalize(), S, .96); }
  else { /* 권총 = 왼손이 오른손을 아래에서 받쳐 감쌈 */
    const c=gb.clone().addScaledVector(ax, hgt*.25).addScaledVector(ez, -.004);
    [0,1,2].forEach(i=>wrap(A, c.clone().addScaledVector(ax, hgt*(i*.28-.05)), ex, ez, 75, 235, rx+fr*1.7, rz+fr*1.7, fr*.97, mS));
    const lp=gb.clone().addScaledVector(ax, -hgt*.05).addScaledVector(ex, -rx*1.6).addScaledVector(ez, -rz*.2); A.add(ball(lp, .044, mS, [1.2, 1.2, 1]));
    sleeve(A, lp.clone().add(new V3(-.02,-.03,.03)), new V3(-.42,-.66,.62).normalize(), S, .96); }
  A.traverse(o=>{ o.userData.fp=1; if(o.isMesh){ o.renderOrder=o.material===OL?2:3; } });
  VMG.add(A); return g; }

/* 물통 안 물 높이 · 공기방울 (투명 물통 안) */
function tankWater(){ const old=VMG.getObjectByName("fpWater"); if(old) VMG.remove(old); const W=new THREE.Group(); W.name="fpWater";
  VMG.traverse(o=>{ if(o.isMesh && o.material && o.material.transparent && o.geometry.type==="CylinderGeometry" && !o.userData.fp){ const p=o.geometry.parameters, r=p.radiusTop;
      const wm=new THREE.MeshStandardMaterial({color:0x2a9dff, roughness:.2, transparent:true, opacity:.9}); const w=new THREE.Mesh(new THREE.CylinderGeometry(r*.86, r*.86, p.height*.98, 18, 1, false, -Math.PI*.15, Math.PI*1.3), wm); w.quaternion.copy(o.quaternion); w.position.copy(o.position); w.position.y-=r*.12; o.parent.add(w); w.userData.fp=1;
      for(let i=0;i<5;i++){ const b=new THREE.Mesh(new THREE.SphereGeometry(r*(.09+Math.random()*.08), 8, 6), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.85})); b.position.copy(o.position).add(new V3((Math.random()-.5)*r*.8, (Math.random()-.4)*r*.7, (Math.random()-.5)*p.height*.8)); o.parent.add(b); b.userData.fp=1; } } }); }

/* 내 화면 총 자세 (조금 비스듬히 · 가운데 쪽으로) */
function pose(k, o){ o=o||{}; VMG.rotation.set((o.rx||0)+(k||0)*.16, o.ry||0, o.rz!=null?o.rz:-.03); VMG.position.set(o.x!=null?o.x:-.02, (o.y!=null?o.y:.06)+(k||0)*.012, (k||0)*.05); if(o.s) VMG.scale.setScalar(o.s); }

/* 무기 그림 (3D 모양을 작은 그림으로) */
function icons(){ const out={}, rn=new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); rn.setSize(360,270); rn.setPixelRatio(1); rn.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff,0x8899bb,.75)); const l=new THREE.DirectionalLight(0xffffff,1.0); l.position.set(.4,1,1.4); sc.add(l);
  const cam=new THREE.PerspectiveCamera(28, 360/270, .01, 10); const wi0=R.me.wi;
  for(let w=0;w<R.WP.length;w++){ R.vmSet(w); const G=VMG.clone(true); G.traverse(o=>{ if(o.userData.fp) o.visible=false; if(o.isMesh && o.geometry.type==="SphereGeometry" && Math.abs((o.geometry.parameters.radius||0)-.07)<1e-3) o.visible=false; });
    G.position.set(0,0,0); G.rotation.set(0, -Math.PI/2+.35, 0); sc.add(G); G.updateMatrixWorld(true); const bb=new THREE.Box3(); G.traverse(o=>{ if(o.isMesh && o.visible){ const b=new THREE.Box3().setFromObject(o); bb.union(b); } });
    const c=bb.getCenter(new V3()), s=bb.getSize(new V3()), d=Math.max(s.x*1.25, s.y*1.7, s.z)*1.75; cam.position.set(c.x, c.y+d*.18, c.z+d); cam.lookAt(c); rn.render(sc, cam); out[R.WP[w].k]=rn.domElement.toDataURL("image/png"); sc.remove(G); }
  R.vmSet(wi0); rn.dispose(); return out; }

/* 쏘는 순간 — 총구에서 물줄기가 뿜어져 나감 (내 화면 총 장면 안 · 총구 위치에서 시작) */
function jet(on){ const old=VMG.getObjectByName("fpJet"); if(old) VMG.remove(old); if(!on) return; const g=gunPts(), J=new THREE.Group(); J.name="fpJet";
  const P=[]; VMG.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(VMG.matrixWorld).invert(), v=new V3();
  VMG.traverse(o=>{ if(!o.isMesh || o.userData.fp || o.material===OL || !o.visible || (o.material && o.material.transparent)) return; const pa=o.geometry.attributes.position, M=new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); for(let i=0;i<pa.count;i+=3){ v.fromBufferAttribute(pa,i).applyMatrix4(M); if(v.z<g.bb.min.z+g.L*.05) P.push(v.clone()); } });
  const nz=P.length? P.reduce((a,p)=>a.add(p), new V3()).multiplyScalar(1/P.length) : new V3(0, g.bb.min.y+g.H*.6, g.bb.min.z); nz.z=g.bb.min.z-.01;
  const mW2=new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.95}), mA=new THREE.MeshStandardMaterial({color:0x3fc8ff, transparent:true, opacity:.88, roughness:.15}); try{ TOON.mat(mA); }catch(e){}
  for(let i=0;i<16;i++){ const t=i/15, p=nz.clone().add(new V3((Math.random()-.5)*.008, -t*t*.03, -t*.95)); const r=.022+t*.028; const m=new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mA); m.position.copy(p); m.scale.set(1,1,1.8); J.add(m); if(i%2===0){ const c=new THREE.Mesh(new THREE.SphereGeometry(r*.42, 8, 6), mW2); c.position.copy(p).add(new V3(-r*.25, r*.35, 0)); J.add(c); } }
  for(let i=0;i<9;i++){ const a=i/9*Math.PI*2, m=new THREE.Mesh(new THREE.SphereGeometry(.012+Math.random()*.01, 8, 6), i%3?mA:mW2); m.position.copy(nz).add(new V3(Math.cos(a)*.05, Math.sin(a)*.045, -.02-Math.random()*.06)); J.add(m); }
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.04, .009, 8, 20), mW2); ring.position.copy(nz).add(new V3(0,0,-.03)); J.add(ring);
  J.traverse(o=>{ o.userData.fp=1; if(o.isMesh) o.renderOrder=4; }); VMG.add(J); }
window.FPM={R, VM, VMG, buildArms, tankWater, pose, icons, gunPts, jet};
})();
/* 디버그: 총+손을 여러 각도에서 */
window.FPM.views=function(){ const rn=new THREE.WebGLRenderer({alpha:false, antialias:true, preserveDrawingBuffer:true}); rn.setSize(420,320); rn.setPixelRatio(1); rn.outputEncoding=THREE.sRGBEncoding; rn.setClearColor(0xdfe9f3);
  const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff,0x8899bb,.6)); const l=new THREE.DirectionalLight(0xffffff,.9); l.position.set(.6,2,1.2); sc.add(l);
  const G=FPM.VMG.clone(true); G.position.set(0,0,0); G.rotation.set(0,0,0); G.scale.setScalar(1); sc.add(G); G.updateMatrixWorld(true);
  const bb=new THREE.Box3(); G.traverse(o=>{ if(o.isMesh && o.visible && o.material.type!=="MeshBasicMaterial"){ bb.union(new THREE.Box3().setFromObject(o)); } }); const c=new THREE.Vector3(0,-.12,-.05);
  const cam=new THREE.PerspectiveCamera(40, 420/320, .01, 10); const out=[];
  [[-.9,.15,.25],[-.35,.25,.95],[.9,.1,.1],[0,1,0.01],[0,-.05,-1],[.3,-.6,.6]].forEach(d=>{ const v=new THREE.Vector3(...d).normalize().multiplyScalar(.85); cam.position.copy(c).add(v); cam.lookAt(c); rn.render(sc, cam); out.push(rn.domElement.toDataURL("image/png")); });
  rn.dispose(); return out; };
