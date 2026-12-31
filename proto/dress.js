/* (v764) 👗 나 꾸미기 = 옷장 방(전용 무대) — 전엔 서 있던 자리에서 그대로 확대해서 「빈 땅」 팻말 · 지붕 · 전구 · 나무가 내 얼굴을 가리고, 밤이면 캐릭터가 어두웠음
   · 어디서 열어도(섬 · 집 · 마당 · 가게) 나 + 옷장 방만 그림: 방·나·빛만 층(layer) 5 에 두고 카메라가 5번 층만 봄 → 다른 물건은 하나도 안 건드림 · 그리는 횟수도 크게 줄어 옛 패드에서 가벼움
   · 옆으로 밀면 내가 빙글 돌아서 뒷모습(머리 · 배낭)도 볼 수 있음 · 가로 화면은 왼쪽 = 나, 오른쪽 = 고르는 창
   · 빛은 늘 낮 · 닫으면 envApply(true) 로 원래 빛 */
const DRESS=(()=>{
  const LY=5, D={on:false}; let G=null, mode="", heroG=null, spin=0, spinAt=0, drag=null, scanT=0, P0=null, STAR=null, starT=9, hint=0;
  const PAL={home:{a:0xffe9c4,b:0xffdba6,w:0xfffaf0,w2:0xe9b45e,rug:0x6fb7bd,cur:0xe8636b,bg:0xf3c88e,fl:0xe7bd86,fl2:0xd3a267},
    clothes:{a:0xffe3ea,b:0xffcbd8,w:0xffffff,w2:0xff8fab,rug:0xff9fb8,cur:0x8f7be0,bg:0xf3c39a,fl:0xeac596,fl2:0xd7ab76},
    hair:{a:0xeee2ff,b:0xdccbfb,w:0xffffff,w2:0xb18cf0,rug:0xa88be8,cur:0xff8fc0,bg:0xe9c7a4,fl:0xe6c39a,fl2:0xd2a878}};
  const land=()=>innerWidth>VH() && innerWidth>=600;
  const panW=()=>{ const e=$("avP"); let w=0; try{ w=e.getBoundingClientRect().width; }catch(x){} return (w>100 && w<innerWidth*.8 ? w : Math.min(600,innerWidth*.54))+14; };
  const css=document.createElement("style"); css.textContent=`
body.dress #yGd,body.dress #hBait,body.dress #hQ,body.dress #hFull,body.dress #hEnv,body.dress #iUI,body.dress #iUI *,body.dress #ihChat,body.dress #ihAct,body.dress #coach,body.dress .tl,body.dress .vcB,body.dress .bar.bot,body.dress #ttl{visibility:hidden!important}
@media (orientation:landscape) and (min-width:600px){ body.dress #avP.sheet,body.tui.dress #avP.sheet{left:auto;right:10px;top:10px;bottom:10px;width:calc(min(600px,54vw) / var(--wz,1));max-height:none!important;border-radius:26px;border:3px solid var(--line2)} }
#dressH{position:fixed;left:50%;top:calc(50vh - 46px);transform:translateX(-50%);z-index:5;display:flex;align-items:center;gap:6px;height:32px;padding:0 14px;border-radius:99px;background:rgba(60,34,30,.62);color:#fff;font:800 14px var(--kr,sans-serif);pointer-events:none;opacity:0;transition:opacity .35s}
#dressH.on{opacity:1} @media (orientation:landscape) and (min-width:600px){ #dressH{left:22vw;top:auto;bottom:16px} }`; document.head.appendChild(css);

  function build(m){
    if(G){ scene.remove(G); G.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } }); G=null; }
    const C=PAL[m]||PAL.home, L=[], LB=[], K=BLD.kit((g,c,mt)=>L.push({g,col:c,m:mt}),{seed:77}), LO=K.LO, KB=BLD.kit((g,c,mt)=>LB.push({g,col:c,m:mt}),{seed:7}), Y=-.12, gold=0xf2b92e, R=K.R, sh=K.sh;
    const tri=new THREE.CylinderGeometry(.13,.13,.02,3), tor=(a,b)=>new THREE.TorusGeometry(a,b,LO?6:8,LO?20:30);
    /* 바닥 — 나무 널 · 둥근 깔개 · 무대 */
    K.cyl(13,13,.1,C.fl,0,Y-.1,0,null,40); for(let z=-2.6,i=0;z<4;z+=.42,i++){ K.box(12,.006,.022,C.fl2,0,Y,z); if(!LO) for(let x=-4+(i%2)*.8;x<4;x+=1.6) K.box(.022,.006,.42,C.fl2,x,Y,z+.21); }
    K.cyl(1.78,1.78,.02,C.w,0,Y,.05,null,44); K.cyl(1.66,1.66,.026,C.rug,0,Y,.05,null,44); K.cyl(1.36,1.36,.031,sh(C.rug,.16),0,Y,.05,null,44);
    K.cyl(.98,1.04,.075,0xfff4dc,0,Y,0,null,40); K.cyl(1.0,1.0,.03,gold,0,Y+.07,0,null,40); K.cyl(.93,.93,.02,0xfffaf0,0,Y+.095,0,null,40); for(let i=0;i<18;i++){ const a=i/18*6.283; KB.sph(.032,i%2?0xfff1b8:0xffd76a,Math.cos(a)*1.035,Y+.05,Math.sin(a)*1.035,null,8); }
    /* 벽 — 둥글게 두른 줄무늬 벽지 · 아래 흰 판 */
    const N=24, RR=2.95, zc=.45, A0=-1.45, dA=2.9/N, w=2*RR*Math.tan(dA/2)+.012, wall=(i,fn)=>{ const a=A0+(i+.5)*dA; K.at(Math.sin(a)*RR,0,zc-Math.cos(a)*RR,-a,fn); };
    for(let i=0;i<N;i++) wall(i,()=>{ K.box(w,3.6,.08,i%2?C.a:C.b,0,Y,-.04); K.box(w,.56,.05,C.w,0,Y,.02); K.box(w*.72,.34,.02,sh(C.w,-.05),0,Y+.12,.045); K.box(w,.06,.09,C.w2,0,Y+.56,.03); K.box(w,.09,.08,sh(C.w,-.09),0,Y,.03); });
    /* 커튼 — 양옆 주름 */
    [-1,1].forEach(s=>{ for(let i=0;i<9;i++){ const a=s*(1.02+i*.05), r=RR-.2+(i%2)*.07; K.cyl(.1,.125,3.4,sh(C.cur,i%2?-.1:.03),Math.sin(a)*r,Y+.02,zc-Math.cos(a)*r,null,10); } const a=s*1.2; K.put(tor(.33,.045),gold,Math.sin(a)*(RR-.17),.72,zc-Math.cos(a)*(RR-.17),{rx:Math.PI/2,sy:.62}); });
    /* 거울 (왼쪽) — 전구 테 */
    K.at(-1.42,Y,-1.42,.62,()=>{ K.box(.96,1.72,.1,C.w,0,.05,0); K.box(1.04,.07,.16,C.w2,0,1.75,0); K.box(1.0,.09,.3,C.w2,0,0,0); K.box(.72,1.48,.02,0xbfe3f7,0,.17,.05); [[-.14,1.05,.6],[.1,.62,.42]].forEach(([x,y,h])=>K.box(.055,h,.012,0xf4fbff,x,y-h/2,.062,{rz:-.55})); });
    KB.at(-1.42,Y,-1.42,.62,()=>{ for(let i=0;i<6;i++) [-1,1].forEach(s=>KB.sph(.042,0xfff0b0,s*.425,.24+i*.275,.075,null,9)); [-1,0,1].forEach(k=>KB.sph(.042,0xfff0b0,k*.2,1.7,.075,null,9)); });
    /* 옷걸이 (오른쪽) — 셔츠 · 원피스 · 위 선반에 모자 · 아래 신발 */
    K.at(1.42,Y,-1.42,-.62,()=>{ const T=K.P.tim2, W0=0xc98d55; [-1,1].forEach(s=>{ K.box(.07,1.72,.07,W0,s*.62,0,0); K.box(.1,.06,.5,W0,s*.62,0,0); }); K.box(1.36,.06,.42,W0,0,1.7,0); K.put(new THREE.CylinderGeometry(.02,.02,1.24,8),0xb9bdc8,0,1.41,0,{rz:Math.PI/2}); K.box(1.24,.05,.36,W0,0,.2,0);
      [[0xff6f7d,0],[0x58b7f2,0],[0xffcf45,1],[0x6fd08a,0],[0xb48cf2,1]].forEach(([c,dr],i)=>{ const x=-.44+i*.22, top=1.36; K.put(tor(.035,.008),0x8a8f99,x,top+.05,0); if(dr){ K.cyl(.09,.24,.56,c,x,top-.74,0,{sx:.62},12); K.box(.13,.2,.2,c,x,top-.2,0); K.box(.15,.035,.22,sh(c,.35),x,top-.24,0); } else { K.box(.13,.44,.3,c,x,top-.46,0); [-1,1].forEach(s=>K.box(.11,.2,.12,sh(c,-.07),x,top-.24,s*.2,{rx:-s*.5})); K.box(.135,.05,.302,sh(c,.4),x,top-.3,0); } });
      [[-.36,0xff5d6c],[0,0x3f4a63],[.36,0xffd23f]].forEach(([x,c])=>[-1,1].forEach(s=>{ K.box(.1,.08,.22,c,x+s*.07,.25,.02); K.box(.105,.03,.23,0xffffff,x+s*.07,.24,.02); }));
      K.cyl(.24,.24,.025,0xf2d27a,-.3,1.76,0,null,20); K.cyl(.13,.14,.13,0xf2d27a,-.3,1.78,0,null,16); K.cyl(.142,.142,.035,0xe8636b,-.3,1.785,0,null,16); K.put(new THREE.SphereGeometry(.15,14,8,0,6.284,0,1.57),0x58b7f2,.3,1.76,0); K.box(.2,.02,.17,0x3f8fd0,.3,1.76,.17); K.sph(.025,0xffffff,.3,1.92,0); void T; });
    /* 화분 · 모자 상자 · 동그란 의자 (넓은 화면에서 보임) */
    K.at(-2.15,Y,-.55,0,()=>{ K.cyl(.2,.15,.32,0xe07a4e,0,0,0,null,14); K.cyl(.22,.22,.06,0xc9633a,0,.3,0,null,14); for(let i=0;i<9;i++){ const a=i*2.4, q=.1+.09*(i%3); K.sph(.13,[0x4fae5b,0x6cc46b,0x3f9a55][i%3],Math.cos(a)*q,.5+(i%4)*.13,Math.sin(a)*q,{sx:.8,sy:1.25,sz:.8},9); } });
    K.at(2.12,Y,-.5,0,()=>{ [[.24,.2,0xff9fb8,0],[.2,.17,0x8fd3f4,.24],[.16,.14,0xffe08a,.45]].forEach(([r,h,c,y])=>{ K.cyl(r,r,h,c,0,y,0,null,18); K.cyl(r+.02,r+.02,.045,sh(c,-.14),0,y+h,0,null,18); K.box(.04,h+.05,r*2+.045,0xffffff,0,y,0); }); });
    /* 세모 깃발 */
    { const cs=[0xff6f7d,0xffcf45,0x58b7f2,0x6fd08a,0xb48cf2]; for(let i=0;i<17;i++){ const a=-1.0+i*.125, y=2.12-Math.abs(Math.sin(i*.785))*.1, r=RR-.09; K.put(tri,cs[i%5],Math.sin(a)*r,y,zc-Math.cos(a)*r,{ry:-a,rx:Math.PI/2}); } }
    /* 🎄 크리스마스 때는 벽에 화환 줄 · 작은 나무 */
    let xm=false; try{ xm=!!(window.XMAS && XMAS.on()); }catch(e){}
    /* 🌅 새해 때는 청사초롱 줄 · 복주머니 */
    let ny=false; try{ ny=!!(window.NYEAR && NYEAR.on()); }catch(e){}
    if(ny){ const r=RR-.12; for(let i=0;i<13;i++){ const t=i/12, a=-1.0+t*2, y=1.62-Math.abs(Math.sin(t*Math.PI*4))*.13, x=Math.sin(a)*r, z=zc-Math.cos(a)*r; if(i%2){ K.sph(.05,i%4===1?0xffcf45:0xff6f7d,x,y+.05,z,null,8); continue; } K.cyl(.05,.05,.025,0xf2b632,x,y+.1,z,null,10); K.cyl(.075,.085,.11,0xe8413c,x,y,z,null,10); K.cyl(.088,.088,.018,0xffdf7a,x,y-.012,z,null,10); K.cyl(.085,.075,.1,0x2f7fd6,x,y-.112,z,null,10); K.cyl(.05,.05,.022,0xf2b632,x,y-.134,z,null,10); K.cyl(.011,.011,.09,0xe8413c,x,y-.224,z,null,6); }
      K.at(-1.02,Y,-1.95,0,()=>{ K.sph(.3,0xe8413c,0,.24,0,{sx:1.1,sy:.85,sz:.9},14); K.cyl(.13,.15,.12,0xe8413c,0,.44,0,null,12); K.cyl(.22,.13,.12,0xe8413c,0,.54,0,null,12); K.cyl(.155,.155,.04,0xf2b632,0,.48,0,null,12); K.sph(.1,0xf2b632,0,.26,.25,{sz:.35},12); }); K.at(-1.42,Y,-1.6,0,()=>{ K.sph(.2,0x2f7fd6,0,.16,0,{sx:1.1,sy:.85,sz:.9},12); K.cyl(.09,.1,.08,0x2f7fd6,0,.3,0,null,10); K.cyl(.15,.09,.08,0x2f7fd6,0,.37,0,null,10); K.cyl(.105,.105,.03,0xf2b632,0,.33,0,null,10); K.sph(.065,0xf2b632,0,.18,.165,{sz:.35},10); }); }
    if(xm){ for(let i=0;i<(LO?48:66);i++){ const t=i/(LO?47:65), a=-1.0+t*2, y=1.6-Math.abs(Math.sin(t*Math.PI*4))*.17, r=RR-.1; K.sph(LO?.088:.075,i%2?0x3f9a55:0x2f8248,Math.sin(a)*r,y,zc-Math.cos(a)*r,{sy:.9},7); if(i%3===0) KB.sph(.036,[0xff5d6c,0xffd23f,0x6fc6ff][(i/3)%3],Math.sin(a)*(r-.07),y-.02,zc-Math.cos(a)*(r-.07),null,8); }
      K.at(-.98,Y,-1.95,0,()=>{ K.cyl(.08,.1,.16,0x8a5a34,0,0,0,null,10); [[.42,.5,.14],[.33,.44,.44],[.23,.38,.72]].forEach(([r,h,y],i)=>K.cyl(.02,r,h,[0x2f8a4e,0x379a57,0x41a962][i],0,y,0,null,16)); }); KB.at(-.98,Y,-1.95,0,()=>{ for(let i=0;i<16;i++){ const a=i*2.4, t=i/16; KB.sph(.032,[0xff5d6c,0xffd23f,0x6fc6ff,0xffffff][i%4],Math.cos(a)*(.38-t*.3),.24+t*.72,Math.sin(a)*(.38-t*.3),null,8); } KB.sph(.07,0xffd23f,0,1.14,0,null,8); }); }
    const mt=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}); mt.userData.lin=1; try{ TOON.mat(mt); }catch(e){}
    const mb=new THREE.MeshBasicMaterial({vertexColors:true}); G=new THREE.Group(); G.name="dressRoom"; const a=ISLE.vcMerge(L,mt), b=ISLE.vcMerge(LB,mb); a.castShadow=false; b.castShadow=b.receiveShadow=false; G.add(a,b); tri.dispose();
    /* 나를 비추는 동그란 빛 */
    { const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"), q=g.createRadialGradient(64,64,4,64,64,63); q.addColorStop(0,"rgba(255,255,255,.95)"); q.addColorStop(.45,"rgba(255,255,255,.5)"); q.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=q; g.fillRect(0,0,128,128); const t=new THREE.CanvasTexture(c), mk=(op)=>new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity:op,color:0xfffbe8});
      const w1=new THREE.Mesh(new THREE.PlaneGeometry(3.3,3.1),mk(.62)); w1.position.set(0,.92,-1.95); const f1=new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.6),mk(.34)); f1.rotation.x=-Math.PI/2; f1.position.set(0,Y+.036,.1); w1.renderOrder=1; f1.renderOrder=1; G.add(w1,f1);
      const c2=document.createElement("canvas"); c2.width=c2.height=64; const g2=c2.getContext("2d"), q2=g2.createRadialGradient(32,32,3,32,32,31); q2.addColorStop(0,"rgba(90,56,40,.62)"); q2.addColorStop(.55,"rgba(90,56,40,.3)"); q2.addColorStop(1,"rgba(90,56,40,0)"); g2.fillStyle=q2; g2.fillRect(0,0,64,64); const sh1=new THREE.Mesh(new THREE.PlaneGeometry(.95,.62),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c2),transparent:true,depthWrite:false})); sh1.rotation.x=-Math.PI/2; sh1.position.set(0,.004,.02); sh1.renderOrder=2; G.add(sh1); }   /* 발밑 그늘 */
    /* 갈아입을 때 반짝 */
    { const s=new THREE.Shape(); for(let i=0;i<8;i++){ const a=i*Math.PI/4, r=i%2?.028:.1; s[i?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r); } STAR=new THREE.InstancedMesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color:0xffe37a,transparent:true,depthWrite:false,side:THREE.DoubleSide}),14); STAR.frustumCulled=false; STAR.visible=false; STAR.renderOrder=3; G.add(STAR); }
    G.traverse(o=>o.layers.set(LY)); mode=m; D.bg=C.bg; }
  const lay=(o)=>o.traverse(x=>x.layers.enable(LY));
  function env(){ if(!D.on) return; scene.background=new THREE.Color(D.bg).convertSRGBToLinear(); hemiL.intensity=.74; hemiL.color.setHex(0xfff6ea); hemiL.groundColor.setHex(0x8a7078); sun.color.setHex(0xffeed4); sun.intensity=.86; document.body.classList.remove("night","rain","xmN"); try{ TOON.light(); }catch(e){} dirty=true; }
  D.env=env;
  D.open=function(m){ if(TW.on || (window.MG && MG.on) || !window.BLD || !window.ISLE || !ISLE.vcMerge) return false; if(!G || mode!==m) build(m); if(hero.seat) try{ standUp(); }catch(e){}
    scene.add(G); D.on=true; P0=place; spin=0; drag=null; heroG=null; scanT=9; camera.layers.set(LY); scene.traverse(o=>{ if(o.isLight) o.layers.enable(LY); }); document.body.classList.add("dress"); camC.set(hero.g.position.x,hero.g.position.y+.72,hero.g.position.z); camD=6.6; camPitch=.3; env(); tick(0);
    if(hint<2){ hint++; let h=$("dressH"); if(!h){ h=document.createElement("div"); h.id="dressH"; h.textContent="↔ 밀면 빙글 돌아요"; document.body.appendChild(h); } setTimeout(()=>D.on && h.classList.add("on"),500); setTimeout(()=>h.classList.remove("on"),3600); }
    return true; };
  D.close=function(){ if(!D.on) return; D.on=false; scene.remove(G); camera.layers.set(0); document.body.classList.remove("dress"); const h=$("dressH"); if(h) h.classList.remove("on"); hero.face=yaw; try{ setShadow(); }catch(e){} try{ envApply(true); }catch(e){} try{ TOON.light(); }catch(e){} camSnap=true; dirty=true; };
  D.view=()=>{ const l=land(), y=hero.g.position.y; return {y, land:l, h:l?1.62:1.56, b:l?[1,-.66,.8]:[.84,.09,.95], pitch:.13}; };
  D.off=()=>land() ? [panW()/2, VH()*.02] : [0, VH()*.26];
  function pop(){ starT=0; STAR.visible=true; }
  const M4=new THREE.Matrix4(), QQ=new THREE.Quaternion(), VV=new THREE.Vector3(), SS=new THREE.Vector3();
  function tick(dt){ if(!D.on) return false; if(place!==P0 || !avOpen){ if(avOpen) closeAv(); D.close(); return true; }   /* 다른 곳으로 가면 창도 같이 닫힘 */
    const p=hero.g.position; let ch=false; if(heroG!==hero.g){ if(heroG) pop(); heroG=hero.g; lay(heroG); ch=true; } scanT+=dt; if(scanT>.25){ scanT=0; lay(heroG); }
    if(!drag && spin && performance.now()-spinAt>2600){ const t=Math.round(spin/(Math.PI*2))*Math.PI*2; spin+=(t-spin)*Math.min(1,dt*5); if(Math.abs(t-spin)<.01) spin=0; ch=true; }
    hero.face=yaw+spin; heroG.rotation.y=hero.face; G.position.copy(p); G.rotation.y=yaw;
    const s=Math.sin(yaw), c=Math.cos(yaw), lx=-3.2, lz=5.2; sun.position.set(p.x+lx*c+lz*s, p.y+7, p.z-lx*s+lz*c); sun.target.position.copy(p); const q=sun.shadow.camera; if(q.right!==2.6){ q.left=-2.6; q.right=2.6; q.top=2.6; q.bottom=-2.6; q.near=1; q.far=20; q.updateProjectionMatrix(); }
    if(starT<.8){ starT+=dt; const k=Math.min(1,starT/.75), e=1-(1-k)*(1-k); for(let i=0;i<14;i++){ const a=i*2.4, r=.35+e*(.45+(i%3)*.14); VV.set(Math.cos(a)*r, .25+(i/14)*1.15+e*.16, .35+Math.sin(a)*r*.4); QQ.setFromAxisAngle(SS.set(0,0,1), a+e*1.5); SS.setScalar(Math.sin(Math.min(1,k*1.05)*Math.PI)*(.75+(i%3)*.35)+.001); M4.compose(VV,QQ,SS); STAR.setMatrixAt(i,M4); } STAR.instanceMatrix.needsUpdate=true; if(k>=1) STAR.visible=false; ch=true; }
    if(ch) dirty=true; return ch; }
  D.tick=tick; D.spin=()=>spin; D.g=()=>G;
  /* 밀어서 돌리기 — 살짝 톡 누르면 예전처럼 창이 닫힘(그대로 지나감) */
  addEventListener("pointerdown",e=>{ if(D.on && e.target===$("cv")) drag={id:e.pointerId,x:e.clientX}; },true);
  addEventListener("pointermove",e=>{ if(!D.on || !drag || e.pointerId!==drag.id) return; e.stopImmediatePropagation(); spin+=(e.clientX-drag.x)*.0125; drag.x=e.clientX; spinAt=performance.now(); dirty=true; const h=$("dressH"); if(h) h.classList.remove("on"); },true);
  ["pointerup","pointercancel"].forEach(v=>addEventListener(v,e=>{ if(drag && e.pointerId===drag.id){ drag=null; spinAt=performance.now(); } },true));
  addEventListener("wheel",e=>{ if(D.on && e.target===$("cv")) e.stopImmediatePropagation(); },{capture:true,passive:true});
  return D; })();
window.DRESS=DRESS;
