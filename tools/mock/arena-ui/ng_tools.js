/* 시안 전용 — 새 물총: 여러 각도 그림 · 무기 그림 · 내 화면 총에 끼우기 */
(function(){
const V3=THREE.Vector3;
let RN=null;   /* 그리기 판은 하나만 (여러 개 만들면 브라우저 한도를 넘어 게임 화면이 꺼짐) */
function rn(w,h,bg){ if(!RN){ RN=new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); RN.setPixelRatio(1); RN.outputEncoding=THREE.sRGBEncoding; RN.dispose0=RN.dispose; RN.dispose=()=>{}; }
  RN.setSize(w,h); if(bg) RN.setClearColor(bg, 1); else RN.setClearColor(0x000000, 0); return RN; }
function stage(){ const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff,0x8899bb,.65)); const l=new THREE.DirectionalLight(0xffffff,.95); l.position.set(.6,2,1.2); sc.add(l); return sc; }
function frame(G, cam, dir, k){ G.updateMatrixWorld(true); const bb=new THREE.Box3(); G.traverse(o=>{ if(o.isMesh && o.visible && o.material!==NEWGUN.OL) bb.union(new THREE.Box3().setFromObject(o)); }); const c=bb.getCenter(new V3()), s=bb.getSize(new V3()), d=Math.max(s.x,s.y,s.z)*(k||2.6);
  cam.position.copy(c).add(new V3(...dir).normalize().multiplyScalar(d)); cam.lookAt(c); }
window.NGT={
  views(k){ const r=rn(360,270,0xffffff), sc=stage(), cam=new THREE.PerspectiveCamera(28,360/270,.01,20); const G=NEWGUN.B[k](); sc.add(G); const out=[];
    [[1,0,0.0001],[ .7,.35,-.75],[ -.75,.3,.6]].forEach(d=>{ frame(G, cam, d, d[0]===1?3.0:2.8); r.render(sc, cam); out.push(r.domElement.toDataURL("image/png")); }); r.dispose(); return out; },
  icon(k){ const r=rn(360,270), sc=stage(), cam=new THREE.PerspectiveCamera(28,360/270,.01,20); const G=NEWGUN.B[k](); G.rotation.y=-Math.PI/2+.35; sc.add(G); frame(G, cam, [0,.18,1], 1.75); r.render(sc, cam); const u=r.domElement.toDataURL("image/png"); r.dispose(); return u; },
  hold(k, L, long){ const VMG=FPM.VMG; VMG.children.slice().forEach(o=>{ if(o.userData.ng) VMG.remove(o); }); VMG.traverse(o=>{ if(o.isMesh && !o.userData.fp && !o.userData.ng) o.visible=false; });
    const G=NEWGUN.fit(NEWGUN.B[k](), L); G.userData.ng=1; G.traverse(o=>o.userData.ng=1); VMG.add(G); window.__LONG=long?1:0; FPM.buildArms(); return true; }
};
})();
