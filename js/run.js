"use strict";
/* (v753) 📦 run — tools/split753.py 가 index.html 에서 옮김 (필요할 때 HYMOD.need('run') 로 받음) · 이제부터는 이 파일을 고침 */
/* 서 있는 장애물 그림 — 한 장에 4칸 (초원·사막·얼음·밤하늘) */
const BLOCK_CELL = {tree:0, pillar:1, spike:2, crystal:3};
/* 얼음덩이 — 그림(ice-chunk)이 있으면 그림판, 없으면 반투명 얼음 */
function makeIceChunk(){
  const g=new THREE.Group(), Wd=CFG.LANE_W*0.9;
  if(TrapArt.has("ice-chunk")){
    const im=TrapArt.tex["ice-chunk"].image, r=(im && im.width) ? im.height/im.width : 0.662;   // 그림 비율 그대로
    const Hd=Wd*r, geo=new THREE.PlaneGeometry(Wd,Hd); geo.translate(0,Hd/2,0);
    const s=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TrapArt.tex["ice-chunk"], transparent:true, alphaTest:.06,
      side:THREE.DoubleSide, color:mulHex(0xf4f8ff, artTint())}));
    s.userData.noOutline=true; g.add(s); g.userData.sprite=true;
  } else {
    const m=new THREE.Mesh(new THREE.IcosahedronGeometry(Wd*0.4,0), new THREE.MeshStandardMaterial({color:0xcdeeff,
      roughness:.15, metalness:0, transparent:true, opacity:.88, emissive:0x3a6f9a, emissiveIntensity:.3, flatShading:true}));
    m.scale.set(1.1,0.8,0.9); m.position.y=Wd*0.32; m.userData.noOutline=true; g.add(m);
    const cap=new THREE.Mesh(new THREE.IcosahedronGeometry(Wd*0.22,0), new THREE.MeshStandardMaterial({color:0xf4fbff,roughness:.6,flatShading:true}));
    cap.scale.set(1.4,0.35,1.1); cap.position.y=Wd*0.62; cap.userData.noOutline=true; g.add(cap);   // 위에 쌓인 눈
  }
  const sh=new THREE.Mesh(new THREE.CircleGeometry(Wd*0.44,16),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false}));
  sh.rotation.x=-Math.PI/2; sh.position.y=.04; sh.scale.y=.55; sh.userData.noOutline=true; g.add(sh);
  return g;
}
function blockSprite(kind){
  const own = artFile("block-");                                         // 2장: 지대 장애물 한 장
  if(!own && (!(kind in BLOCK_CELL) || !TrapArt.has("blocks"))) return null;
  const f=(typeof VIEW!=="undefined" && VIEW.portrait) ? 0.68 : 0.76;   // 세로 화면은 더 작게 — 뒤를 가리지 않게
  const Wd=CFG.LANE_W*f, Hd=Wd*2;
  const geo=new THREE.PlaneGeometry(Wd,Hd); geo.translate(0,Hd/2,0);
  if(!own){ const k=BLOCK_CELL[kind], uv=geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,(k+uv.getX(i))/4); }
  const mat=new THREE.MeshBasicMaterial({map:TrapArt.tex[own||"blocks"], transparent:true, alphaTest:.06,
    side:THREE.DoubleSide, color:mulHex(0xf0f0f0, artTint())});
  const g=new THREE.Group();
  const s=new THREE.Mesh(geo,mat); s.userData.noOutline=true; g.add(s);
  g.userData.spr=s;                                   // 가까워지면 흐리게 할 때 쓴다
  const sh=new THREE.Mesh(new THREE.CircleGeometry(Wd*0.42,16),
    new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.3,depthWrite:false}));
  sh.rotation.x=-Math.PI/2; sh.position.y=.04; sh.scale.y=.55; sh.userData.noOutline=true; g.add(sh);
  g.userData.sprite=true;
  return g;
}
function makeHoleRim(){
  const kind = zone().prop;
  const g = new THREE.Group();
  const w = CFG.LANE_W-0.12, L = Ground.len-0.35;

  if(kind==="pillar" && TrapArt.has("quicksand-desert")){  // 사막 — 그림 유사가 천천히 돈다
    TrapArt.floorDecal(g, "quicksand-desert", w, L, null);
    g.userData.decalSpin = 0.55;
    return g;
  }
  if(kind==="crystal" && TrapArt.has("hole-night")){      // 밤하늘 — 별빛 틈이 천천히 돈다
    TrapArt.floorDecal(g, "hole-night", w, L, null);
    g.userData.decalSpin = 0.22;
    return g;
  }
  if(kind==="lava" && TrapArt.has("lava-pit")){             // 화산 — 용암 구덩이가 숨 쉬듯 빛난다
    TrapArt.floorDecal(g, "lava-pit", w, L, null);
    g.userData.decalGlow = true;
    return g;
  }
  if(kind==="tree" && TrapArt.has("hole-meadow")){      // 초원 — 그림으로 그린 돌 우물
    return TrapArt.floorDecal(g, "hole-meadow", w, L, null);
  }
  if(kind==="tree"){
    /* 초원 — 돌을 둘러 쌓은 우물 같은 구멍 */
    const stone = new THREE.MeshStandardMaterial({color:0x8b8b96, flatShading:true, roughness:1});
    const put=(px,pz,sw,sd)=>{
      const b=new THREE.Mesh(new THREE.BoxGeometry(sw,0.26+Math.random()*0.16,sd), stone);
      b.position.set(px, 0.12, pz);
      b.rotation.y=(Math.random()-.5)*0.6;
      g.add(b);
    };
    const nz=7, nx=3;
    for(let i=0;i<nz;i++){
      const pz=-L/2 + (i+0.5)*L/nz;
      put(-w/2+0.05, pz, 0.42, L/nz*0.92);
      put( w/2-0.05, pz, 0.42, L/nz*0.92);
    }
    for(let i=0;i<nx;i++){
      const px=-w/2 + (i+0.5)*w/nx;
      put(px, -L/2+0.05, w/nx*0.92, 0.42);
      put(px,  L/2-0.05, w/nx*0.92, 0.42);
    }
    // 흙벽과 깊은 바닥
    const wall=new THREE.Mesh(new THREE.BoxGeometry(w,2.4,L),
      new THREE.MeshStandardMaterial({color:0x2a1c10, roughness:1, side:THREE.BackSide}));
    wall.position.y=-1.2; g.add(wall);
    const pit=new THREE.Mesh(new THREE.PlaneGeometry(w,L),
      new THREE.MeshBasicMaterial({color:0x07050c}));
    pit.rotation.x=-Math.PI/2; pit.position.y=-2.3; g.add(pit);
  }
  else if(kind==="pillar"){
    /* 사막 — 유사(流沙). 구멍 전체를 모래로 덮고 가운데가 꺼지게 만든다 */
    const base=new THREE.Mesh(new THREE.PlaneGeometry(w,L),
      new THREE.MeshStandardMaterial({color:0xc9a970, roughness:1}));
    base.rotation.x=-Math.PI/2; base.position.y=.03; g.add(base);   // 뚫린 바닥을 먼저 덮는다

    const lipMat=new THREE.MeshStandardMaterial({color:0xb99860, flatShading:true, roughness:1});
    const nz=5, nx=2;
    for(let i=0;i<nz;i++){
      const pz=-L/2 + (i+.5)*L/nz;
      [-1,1].forEach(sx=>{
        const b=new THREE.Mesh(new THREE.BoxGeometry(.34,.12+Math.random()*.1,L/nz*.8), lipMat);
        b.position.set(sx*(w/2-.17), .08, pz); b.rotation.y=(Math.random()-.5)*.3; g.add(b);
      });
    }
    for(let i=0;i<nx;i++){
      const px=-w/2 + (i+.5)*w/nx;
      [-1,1].forEach(sz=>{
        const b=new THREE.Mesh(new THREE.BoxGeometry(w/nx*.8,.12+Math.random()*.1,.34), lipMat);
        b.position.set(px, .08, sz*(L/2-.17)); b.rotation.y=(Math.random()-.5)*.3; g.add(b);
      });
    }

    const shades=[0xd9bb84,0xc2a068,0xa8854f,0x8a6a3a,0x644a26,0x3d2c14];
    for(let i=0;i<shades.length;i++){
      const r=w*.48*(1-i/shades.length);
      const disc=new THREE.Mesh(new THREE.CircleGeometry(Math.max(r,.12),26),
        new THREE.MeshStandardMaterial({color:shades[i], roughness:1}));
      disc.rotation.x=-Math.PI/2; disc.position.y=.04-i*.22; disc.scale.y=Math.min(2.2, L/w);
      g.add(disc);
    }

    const arms=[];
    for(let k=0;k<3;k++){
      const arm=new THREE.Group();
      for(let i=0;i<8;i++){
        const t=i/8, r=w*.4*(1-t*.72), a=t*2.4;
        const seg=new THREE.Mesh(new THREE.BoxGeometry(.28*(1-t*.5),.02,.08),
          new THREE.MeshBasicMaterial({color:0xf2e0b4, transparent:true, opacity:.5-t*.34, depthWrite:false}));
        seg.position.set(Math.cos(a)*r, .05-t*.9, Math.sin(a)*r*1.2);
        seg.rotation.y=-a;
        arm.add(seg);
      }
      arm.rotation.y=k*2.094; arm.userData.sp=.55+k*.16;
      g.add(arm); arms.push(arm);
    }

    const grains=[];
    for(let i=0;i<12;i++){
      const gr=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.07),
        new THREE.MeshBasicMaterial({color:0xe6cf9a}));
      gr.userData={a:Math.random()*6.28, r:.3+Math.random()*w*.38, y:.1+Math.random()*.3};
      g.add(gr); grains.push(gr);
    }
    g.userData.quick={arms, grains, w, t:0};
    g.userData.spin=true;
  }
  else {
    const m = new THREE.MeshBasicMaterial({color:COL.coral});
    [-1,1].forEach(sx=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.18,L),m);
      b.position.set(sx*(w/2-0.07),0.06,0); g.add(b); });
    [-1,1].forEach(sz=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,0.18,0.3),m);
      b.position.set(0,0.06,sz*(L/2-0.15)); g.add(b); });
    const pit=new THREE.Mesh(new THREE.PlaneGeometry(w,L),
          new THREE.MeshBasicMaterial({color:0x05030f}));
    pit.rotation.x=-Math.PI/2; pit.position.y=-2.2; g.add(pit);
  }
  return g;
}
/* =====================================================================
   구역형 함정의 겉모습 — 글자 대신 생김새와 움직임으로 구분한다.
     빙판   : 하늘색 바닥 + 공중에 떠서 도는 얼음 결정
     물웅덩이: 짙은 파랑 + 계속 퍼져나가는 물결
     흔들다리: 검정·노랑 경고 줄무늬 + 덜덜 떨리는 돌조각
   (바닥 높이를 다르게 두어 두 구역이 겹쳐도 깜빡이지 않는다)
===================================================================== */
const ZONE_STYLE = {
  ice:     {y:0.04, face:0x5aa8d8, edge:0x9fd8ff, op:.26},
  puddle:  {y:0.08, face:0x2f77b5, edge:0x9fd8ff, op:.55},
  crumble: {y:0.12, face:0xc07a35, edge:0xffd24a, op:.48}
};
/* 금 그림 — 투명한 바탕에 금만 (지대 색) */
const _crackTex={};
function crackTex(zp){
  if(_crackTex[zp]!==undefined) return _crackTex[zp];
  let tex=null;
  try{
    const c=document.createElement("canvas"); c.width=c.height=512; const x=c.getContext && c.getContext("2d");
    if(x){
      const glow = zp==="hall" ? "rgba(255,170,60,0.95)" : zp==="lava" ? "rgba(255,120,30,0.95)" : zp==="crystal" ? "rgba(190,120,255,0.95)"
                 : zp==="spike" ? "rgba(150,220,255,0.9)" : "rgba(120,80,40,0.9)";
      const core = zp==="hall" ? "rgba(255,240,190,1)" : zp==="lava" ? "rgba(255,230,150,1)" : zp==="crystal" ? "rgba(240,210,255,1)"
                 : zp==="spike" ? "rgba(235,250,255,1)" : "rgba(60,40,20,1)";
      const lines=[];
      const walk=(px,py,a,steps,depth)=>{                      // 들쭉날쭉 갈라지는 금 (가지도 친다)
        const pts=[[px,py]];
        for(let s2=0;s2<steps;s2++){
          a+=(Math.random()-.5)*1.8; const L2=8+Math.random()*16;
          px+=Math.cos(a)*L2; py+=Math.sin(a)*L2; pts.push([px,py]);
          if(depth<2 && Math.random()<.16) walk(px,py,a+(Math.random()<.5?1:-1)*(0.7+Math.random()*.6), 4+Math.floor(Math.random()*6), depth+1);
        }
        lines.push({pts, depth});
      };
      for(let k=0;k<7;k++) walk(Math.random()*512, Math.random()*512, Math.random()*6.28, 14+Math.floor(Math.random()*8), 0);
      const draw=(w2,col)=>{ x.strokeStyle=col; x.lineCap="round"; x.lineJoin="round";
        lines.forEach(L3=>{ const pts=L3.pts, n2=pts.length;
          for(let i2=1;i2<n2;i2++){                            // 끝으로 갈수록 가늘게
            x.lineWidth=Math.max(0.6, w2*(1-0.75*i2/n2)*(L3.depth?0.6:1));
            x.beginPath(); x.moveTo(pts[i2-1][0],pts[i2-1][1]); x.lineTo(pts[i2][0],pts[i2][1]); x.stroke(); } }); };
      if(zp==="hall"){ draw(22,"rgba(0,0,0,0.85)"); x.shadowColor=glow; x.shadowBlur=14; draw(9,glow); x.shadowBlur=0; draw(3.2,core); }   // 어두운 대리석 — 굵은 금빛 금
      else { draw(11,"rgba(10,5,3,0.6)"); draw(4.2,glow); draw(1.4,core); }
      tex=new THREE.CanvasTexture(c); tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    }
  }catch(e){ tex=null; }
  _crackTex[zp]=tex; return tex;
}
function makeCrackZone(w, L, zp, cols, lane0){
  const g=new THREE.Group(), st=ZONE_STYLE.crumble, n=Math.max(1, cols||G.lanes), tw=w/n; lane0=lane0||0;
  const rows=Math.max(3,Math.round(L/(CFG.LANE_W*1.05))), tl=L/rows, tex=crackTex(zone().art==="hall" ? "hall" : zp);
  const tiles=[];
  for(let r=0;r<rows;r++) for(let c=0;c<n;c++){
    const geo=new THREE.PlaneGeometry(tw*0.96, tl*0.98), uv=geo.attributes.uv;
    const ou=Math.random(), ov=Math.random();                       // 칸마다 다른 금 모양
    for(let i=0;i<uv.count;i++) uv.setXY(i, ou+uv.getX(i)*0.55, ov+uv.getY(i)*0.55);
    const m=new THREE.Mesh(geo, tex ? new THREE.MeshBasicMaterial({map:tex, transparent:true, depthWrite:false, opacity:.95})
                                    : new THREE.MeshBasicMaterial({color:0x2a1408, transparent:true, opacity:.35, depthWrite:false}));
    m.rotation.x=-Math.PI/2; m.userData.noOutline=true;
    const x0=-w/2+tw*(c+.5), z0=-L/2+tl*(r+.5);
    m.position.set(x0, 0.035, z0);
    m.userData.tile={x:x0, z:z0, y0:0.035, lane:lane0+c, fall:false, vy:0, dropped:false};
    g.add(m); tiles.push(m);
  }
  g.userData={kind:"crumble", st, parts:[], cracks:[], t:0, tiles, rows, tl, crack:true};
  return g;
}
function makeZoneMesh(kind, w, L, cols, lane0){
  const st=ZONE_STYLE[kind], g=new THREE.Group(), parts=[], cracks=[];
  let faceMat;
  const zp=zone().prop;
  const zArt = kind==="crumble" ? (artFile("crumble-") ? artFile("crumble-") : zp==="lava" ? "crumble-volcano" : zp==="crystal" ? "crumble-night" : null)
             : kind==="ice" && zp==="crystal" ? "ice-night" : null;
  if(zArt && TrapArt.has(zArt)){
    // 흔들다리·빙판 그림 무늬를 구역 길이만큼 반복
    const t=TrapArt.tex[zArt].clone(); t.needsUpdate=true;
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/3.2, L/3.2);
    if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding;
    faceMat = kind==="ice"
      ? new THREE.MeshBasicMaterial({map:t, transparent:true, opacity:.9, depthWrite:false})
      : new THREE.MeshBasicMaterial({map:t, transparent:false});
    g.userData.artFace=true;
  } else {
    faceMat=new THREE.MeshBasicMaterial({color:st.face, transparent:true, opacity:st.op, depthWrite:false});
  }
  // 무너지는 바닥 — 새 바닥을 덮지 않는다. 원래 길 위에 빛나는 금만 그리고, 지나간 줄은 진짜 길 타일이 떨어진다
  if(kind==="crumble") return makeCrackZone(w, L, zp, cols, lane0);
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,L), faceMat);
  face.rotation.x=-Math.PI/2; face.position.y=st.y; g.add(face);

  if(kind==="crumble"){
    for(let side=-1; side<=1; side+=2){
      for(let i=0;i<Math.floor(L/1.1);i++){
        const b=new THREE.Mesh(new THREE.BoxGeometry(.55,.16,.55),
          new THREE.MeshBasicMaterial({color: i%2 ? 0xffd24a : 0x201206}));
        b.position.set(side*w/2, st.y+.04, -L/2 + i*1.1 + .55);
        b.rotation.y=Math.PI/4; g.add(b);
      }
    }
    // 덜덜 떨리는 대신 — 천천히 도는 돌조각
    for(let i=0;i<8;i++){
      const r=new THREE.Mesh(new THREE.IcosahedronGeometry(.16+Math.random()*.12,0),
        new THREE.MeshStandardMaterial({color:0x6b5334, flatShading:true, roughness:1}));
      r.position.set((Math.random()-.5)*w*.8, st.y+.16, (Math.random()-.5)*L*.8);
      r.userData={x0:r.position.x, y0:r.position.y, sp:.3+Math.random()*.5};
      g.add(r); parts.push(r);
    }
    // 맥동하는 균열
    for(let i=0;i<10;i++){
      const l=new THREE.Mesh(new THREE.BoxGeometry(.09,.03,1.9),
        new THREE.MeshBasicMaterial({color:0x2a1408, transparent:true, opacity:.75, depthWrite:false}));
      l.position.set((Math.random()-.5)*w*.85, st.y+.01, (Math.random()-.5)*L*.85);
      l.rotation.y=(Math.random()-.5)*1.6;
      l.userData={phase:Math.random()*6.28};
      g.add(l); cracks.push(l);
    }
  } else if(kind==="puddle"){
    for(let i=0;i<4;i++){
      const ring=new THREE.Mesh(new THREE.RingGeometry(1,1.14,28),
        new THREE.MeshBasicMaterial({color:0xcfefff, transparent:true, opacity:.5, side:THREE.DoubleSide}));
      ring.rotation.x=-Math.PI/2; ring.position.set((Math.random()-.5)*w*.3, st.y+.01, (Math.random()-.5)*L*.5);
      ring.userData={phase:i/4};
      g.add(ring); parts.push(ring);
    }
    const em=new THREE.MeshBasicMaterial({color:st.edge});
    [-1,1].forEach(sx=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.12,.1,L),em);
      b.position.set(sx*w/2,st.y+.02,0); g.add(b); });
  } else if(g.userData.artFace){                     // (v219) 그림 빙판(밤하늘) — 옛 빙판의 흰 줄·떠다니는 얼음 조각·굵은 테두리 없이, 가장자리만 은은하게
    const em=new THREE.MeshBasicMaterial({color:0xcbb8ff, transparent:true, opacity:.45, depthWrite:false});
    [-1,1].forEach(sz=>{ const b=new THREE.Mesh(new THREE.PlaneGeometry(w,.22),em); b.rotation.x=-Math.PI/2;
      b.position.set(0,st.y+.015,sz*L/2); g.add(b); });
  } else {
    for(let i=0;i<8;i++){
      const l=new THREE.Mesh(new THREE.BoxGeometry(w*.5,.02,.07),
        new THREE.MeshBasicMaterial({color:0xcfefff, transparent:true, opacity:.22}));
      l.position.set((Math.random()-.5)*w*.4, st.y+.01, (Math.random()-.5)*L*.85);
      l.rotation.y=(i%2?.7:-.7); g.add(l);
    }
    for(let i=0;i<6;i++){
      const c=new THREE.Mesh(new THREE.OctahedronGeometry(.3,0),
        new THREE.MeshStandardMaterial({color:0xcdf0ff, flatShading:true, roughness:.1,
          metalness:.3, transparent:true, opacity:.9}));
      c.position.set((Math.random()-.5)*w*.85, 1, (Math.random()-.5)*L*.85);
      c.userData={x0:c.position.x, y0:1+Math.random()*.6};
      g.add(c); parts.push(c);
    }
    const em=new THREE.MeshBasicMaterial({color:st.edge});
    [-1,1].forEach(sz=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(w,.1,.4),em);
      b.position.set(0,st.y+.02,sz*L/2); g.add(b); });
  }
  g.userData={kind, parts, cracks, t:0, artFace:!!g.userData.artFace};   // 그림 여부 유지
  return g;
}
function animateZone(mesh, dt){
  const u=mesh.userData; if(!u || !u.parts) return;
  u.t += dt;
  if(u.tiles){
    const gz=mesh.position.z, gx=mesh.position.x, lim=crumbleTime();
    const k=Math.min(1, (P.crumbT||0)/lim);
    u.tiles.forEach(m=>{
      const t=m.userData.tile, wz=gz+t.z;
      if(!t.fall && wz > P.z+2.2){                                   // 조금 더 지나간 줄 → 떨다가 가라앉는다
        t.fall=true; t.vy=0; t.delay=0.35;
        if(!t.dropped){ t.dropped=true; try{ Ground.collapseAt(t.lane, wz, true); }catch(e){} }
        if(Math.random()<.4 && typeof puff==="function") try{ puff(gx+t.x, .2, wz, 0x2a1f1a, 3, 1.6); }catch(e){}
      }
      if(t.fall && t.delay>0){ t.delay-=dt; m.position.x=t.x+(Math.random()-.5)*0.08; return; }
      if(t.fall){ t.vy -= 9*dt; m.position.y += t.vy*dt; m.material.opacity=Math.max(0,.95+(m.position.y-t.y0)/3);
        if(m.position.y < t.y0-6) m.visible=false; return; }
      const near = Math.abs(wz-P.z) < u.tl*0.6 && Math.abs(gx+t.x-P.x) < CFG.LANE_W*0.5;
      const amp = near ? 0.02+0.1*k*k : 0;                              // 서 있는 칸은 오래 설수록 떨리고
      m.position.x = t.x + (Math.random()-.5)*amp;
      const sc = 1+(near?0.12*k:0)+0.03*Math.sin(u.t*4+t.z);            // 금이 벌어진다
      m.scale.set(sc,sc,1);
      m.material.opacity = near ? Math.min(1,.8+.2*k+.15*Math.sin(u.t*20)*k) : .85+.1*Math.sin(u.t*2.5+t.x);
    });
    return;
  }
  if(u.kind==="ice"){
    u.parts.forEach((m,i)=>{ m.rotation.y+=dt*1.4; m.rotation.x+=dt*.7;
      m.position.y = m.userData.y0 + Math.sin(u.t*2+i)*.22; });
  } else if(u.kind==="puddle"){
    u.parts.forEach(m=>{
      const p=(u.t*.55 + m.userData.phase)%1, sc=.3+p*2.4;
      m.scale.set(sc,sc,1); m.material.opacity=.55*(1-p);
    });
  } else {
    // 흔들다리 — 돌조각은 천천히 돌고, 균열이 숨쉬듯 밝아졌다 어두워진다
    u.parts.forEach(m=>{
      m.rotation.y += dt*m.userData.sp;
      m.rotation.x += dt*m.userData.sp*.4;
    });
    if(u.cracks) u.cracks.forEach(c=>{
      c.material.opacity = .45 + Math.sin(u.t*2.2 + c.userData.phase)*.32;
    });
  }
}

function makeBlock(){
  const kind = zone().prop;
  { const sp=blockSprite(kind); if(sp) return sp; }   // 그림 장애물
  const g = new THREE.Group();
  const W = CFG.LANE_W-0.75;

  if(kind==="tree"){
    /* 초원 — 이끼 낀 비석 */
    const stone=new THREE.MeshStandardMaterial({color:0x9a9aa6, flatShading:true, roughness:1});
    const base=new THREE.Mesh(new THREE.BoxGeometry(W*1.15,0.22,0.9), stone);
    base.position.y=0.11; g.add(base);
    const slab=new THREE.Mesh(new THREE.BoxGeometry(W,1.25,0.35), stone);
    slab.position.y=0.85; g.add(slab);
    const top=new THREE.Mesh(new THREE.CylinderGeometry(W/2,W/2,0.35,14,1,false,0,Math.PI), stone);
    top.rotation.z=Math.PI/2; top.rotation.y=Math.PI/2; top.position.y=1.47; g.add(top);
    const moss=new THREE.Mesh(new THREE.BoxGeometry(W*0.92,0.18,0.37),
      new THREE.MeshStandardMaterial({color:0x4f8a46, roughness:1}));
    moss.position.set(0,0.45,0); g.add(moss);
    const line=new THREE.Mesh(new THREE.BoxGeometry(W*0.5,0.06,0.37),
      new THREE.MeshBasicMaterial({color:0x5a5a66}));
    line.position.set(0,1.05,0.01); g.add(line);
  }
  else if(kind==="pillar"){
    /* 사막 — 지키고 선 스핑크스 */
    const sand=new THREE.MeshStandardMaterial({color:0xd6b477, flatShading:true, roughness:1});
    const gold=new THREE.MeshStandardMaterial({color:0xe0a93c, flatShading:true, roughness:.6, metalness:.3});
    const body=new THREE.Mesh(new THREE.BoxGeometry(W*0.8,0.62,1.5), sand);
    body.position.set(0,0.35,0.1); g.add(body);
    [-1,1].forEach(sx=>{
      const paw=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.24,0.75), sand);
      paw.position.set(sx*W*0.26,0.12,-0.55); g.add(paw);
    });
    const chest=new THREE.Mesh(new THREE.BoxGeometry(W*0.72,0.7,0.55), sand);
    chest.position.set(0,0.85,-0.3); g.add(chest);
    const head=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.5,0.45), sand);
    head.position.set(0,1.42,-0.34); g.add(head);
    [-1,1].forEach(sx=>{                       // 네메스 머리 장식
      const nem=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.66,0.5), gold);
      nem.position.set(sx*0.33,1.3,-0.3); nem.rotation.z=sx*0.12; g.add(nem);
    });
    const crown=new THREE.Mesh(new THREE.BoxGeometry(0.66,0.16,0.5), gold);
    crown.position.set(0,1.72,-0.32); g.add(crown);
    const tail=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.09,0.8,6), sand);
    tail.position.set(0,0.5,0.9); tail.rotation.x=0.9; g.add(tail);
  }
  else if(kind==="spike"){
    /* 얼음 동굴 — 솟아오른 고드름 */
    const ice=new THREE.MeshStandardMaterial({color:0xbfe8ff, flatShading:true,
      roughness:.12, metalness:.25, transparent:true, opacity:.92});
    for(let i=0;i<4;i++){
      const h=0.9+Math.random()*1.3;
      const c=new THREE.Mesh(new THREE.ConeGeometry(0.16+Math.random()*0.17,h,6), ice);
      c.position.set((Math.random()-.5)*W*0.9, h/2, (Math.random()-.5)*0.7);
      c.rotation.z=(Math.random()-.5)*0.18;
      g.add(c);
    }
    const frost=new THREE.Mesh(new THREE.CircleGeometry(W*0.6,16),
      new THREE.MeshBasicMaterial({color:0xe8faff, transparent:true, opacity:.35}));
    frost.rotation.x=-Math.PI/2; frost.position.y=0.03; g.add(frost);
  }
  else if(kind==="lava" && TrapArt.has("salamander-volcano")){
    /* 화산 — 그림 불도롱뇽 (옆모습 2장으로 걷는다. 왼쪽으로 갈 땐 판을 뒤집어 뒷면 = 거울) */
    const tx=TrapArt.tex["salamander-volcano"].clone(); tx.needsUpdate=true; tx.repeat.set(0.5,1);
    const im=tx.image, asp=(im && im.width) ? (im.height/(im.width/2)) : 0.42;
    const Wd=CFG.LANE_W*0.78, Hd=Wd*asp;
    const body=new THREE.Group(); g.add(body);
    const geo=new THREE.PlaneGeometry(Wd,Hd); geo.translate(0,Hd/2-0.04,0);
    const pl=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:.05, side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())}));
    pl.userData.noOutline=true; body.add(pl);
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(Wd*1.1,Wd*0.5), new THREE.MeshBasicMaterial({map:Hazards._glowTex("white")||null, color:0xff6a2a, transparent:true, opacity:.45, depthWrite:false, blending:THREE.AdditiveBlending}));
    glow.rotation.x=-Math.PI/2; glow.position.y=.05; glow.userData.noOutline=true; g.add(glow);   // 발밑 용암 빛
    g.userData.sala={body, tail:new THREE.Group(), legs:[], t:Math.random()*6, tex:tx, glow, art:true};
    g.userData.sprite=true;                                   // 그림판 — 만화 셰이딩·외곽선을 씌우지 않는다 (씌우면 검은 네모가 된다)
  }
  else if(kind==="lava"){
    /* 화산 — 좌우로 기어다니는 불도롱뇽 */
    const skin=new THREE.MeshStandardMaterial({color:0xe2562b, flatShading:true, roughness:.7});
    const belly=new THREE.MeshStandardMaterial({color:0xffb45c, flatShading:true, roughness:.7});
    const dark=new THREE.MeshStandardMaterial({color:0x2a0c06, flatShading:true, roughness:1});
    const body=new THREE.Group(); g.add(body);
    const torso=new THREE.Mesh(new THREE.BoxGeometry(1.5,.34,.62), skin);
    torso.position.y=.3; body.add(torso);
    const under=new THREE.Mesh(new THREE.BoxGeometry(1.36,.12,.54), belly);
    under.position.y=.15; body.add(under);
    const head=new THREE.Mesh(new THREE.BoxGeometry(.5,.3,.52), skin);
    head.position.set(.92,.34,0); body.add(head);
    [-1,1].forEach(sz=>{                                    // 눈
      const e=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.1), dark);
      e.position.set(1.08,.44,sz*.17); body.add(e);
    });
    const tail=new THREE.Group(); tail.position.set(-.75,.28,0); body.add(tail);
    for(let i=0;i<4;i++){                                    // 꼬리 — 마디마다 흔들린다
      const t=new THREE.Mesh(new THREE.BoxGeometry(.34,.2-i*.035,.36-i*.06), skin);
      t.position.x=-.3*i; tail.add(t);
    }
    const legs=[];
    [[.45,1],[.45,-1],[-.45,1],[-.45,-1]].forEach(([lx,sz])=>{
      const l=new THREE.Mesh(new THREE.BoxGeometry(.16,.22,.16), skin);
      l.position.set(lx,.11,sz*.38); body.add(l); legs.push(l);
    });
    for(let i=0;i<5;i++){                                    // 등의 빛나는 반점
      const sp=new THREE.Mesh(new THREE.BoxGeometry(.13,.05,.13),
        new THREE.MeshBasicMaterial({color:0xffd24a}));
      sp.position.set(-.55+i*.28,.48,(i%2?.13:-.13)); body.add(sp);
    }
    g.userData.sala={body, tail, legs, t:Math.random()*6};
  }
  else {
    const b = new THREE.Mesh(new THREE.BoxGeometry(W,1.15,0.9),
          new THREE.MeshStandardMaterial({color:0x6a5cb0, roughness:.65}));
    b.position.y=0.6; g.add(b);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(CFG.LANE_W-0.6,0.18,1.0),
          new THREE.MeshBasicMaterial({color:COL.coral}));
    cap.position.y=1.22; g.add(cap);
  }
  return g;
}

var Hazards = {
  list:[],
  /* 게이트 세트가 생성될 때 함께 배치 */
  /* 이 문 뒤편은 문을 지나면(정답이면) 다음 단계 구간 — 새 지대 첫 문제면 새 지대 함정으로 놓는다
     (전에는 지금 지대로 놓아서 사막 첫 구간에 해바라기가 나오는 식이었다). 장이 바뀌는 곳은 장 넘김이 함정을 비우므로 제외 */
  spawnAhead(gateZ, answerLane, setSpeed){
    let zi=G.zone||0;
    try{ const n=zoneIndex(G.stage+1), bossOn=(typeof Boss!=="undefined" && Boss.active);
      if(!bossOn && ZONES[n] && (ZONES[n].ch||1)===(zone().ch||1)) zi=n; }catch(e){}
    if(zi===G.zone) return this.spawnFor(gateZ, answerLane, setSpeed);
    const keep=G.zone; G.zone=zi;
    try{ this.spawnFor(gateZ, answerLane, setSpeed); } finally { G.zone=keep; }
  },
  spawnFor(gateZ, answerLane, setSpeed){
    this._ans = answerLane;                         // 도롱뇽이 정답 길로 들어가지 않게
    if(G.rule==="endless" || G.rule==="mine") return;   // 무한 질주·철자 지뢰 — 단어만 나온다
    let nHoles = ramped("holes"), nBlocks = ramped("blocks");
    if(G.gentle){
      // 유치원 — 난이도에 따라 구멍·장애물·빙판만, 그것도 한참 뒤부터
      const g = GENTLE[G.diff] || GENTLE.normal;
      nHoles  = (g.holeFrom  && G.stage>=g.holeFrom)  ? 1 : 0;
      nBlocks = (g.blockFrom && G.stage>=g.blockFrom) ? 1 : 0;
      if(!nHoles && !nBlocks && !(g.iceFrom && G.stage>=g.iceFrom)) return;
    }
    else if(G.stage < HAZARD_FROM_STAGE) return;
    if(!G.gentle && DIFF[G.diff].grid){ this.spawnGrid(gateZ, answerLane, setSpeed); return; }
    const used = [answerLane];              // ★ 정답 레인 제외
    const nStart = this.list.length;        // 이번 문제에서 새로 놓은 함정 (기사 줄 둘레를 비울 때)
    const zs = [], zones = [];
    /* ★ 문을 지나자마자 함정에 부딪히지 않게
       - 앞 문을 지나고 1.1초 동안은 어떤 함정도 두지 않는다
       - 빠져나온 줄(앞 문제의 정답 줄)은 2.2초 동안 비워 둔다 */
    // 이 문제의 실제 속도와 지금 바닥 속도 중 빠른 쪽 기준 (박자·밀림 여유 12%)
    const spd = Math.max(setSpeed||0, G.groundSpeed||0, G.spawnDist/Math.max(0.6, approachTime(G.stage))) * 1.25;
    let prevZ = (typeof P!=="undefined") ? P.z : 0, exitLane = G.lane;
    G.sets.forEach(st=>{
      const z=st.group.position.z;
      if(z > gateZ+1 && z < prevZ){ prevZ=z; exitLane=st.q.answer; }
    });
    // 앞 문을 지나 1.1초 + 생겨나는 순간 플레이어로부터 최소 1.5초 앞 (코앞에 갑자기 생기지 않게)
    const zMax = Math.min(prevZ - spd*1.1, ((typeof P!=="undefined")?P.z:0) - spd*1.5), exitUntil = prevZ - spd*2.2;
    // 구멍·장애물은 같은 줄이라도 충분히 떨어져 있으면 또 놓을 수 있다 (예전에는 한 문제에 한 줄당 하나뿐이라 함정이 적었다)
    const usedZ = [], laneGap = G.spawnDist*0.26;
    const crumbAt = (l,z)=>zones.some(v=>v.lane===l && Math.abs(z-v.z) < v.len/2 + 3);
    const laneFor = z=>{
      const c=[]; for(let j=0;j<G.lanes;j++)
        if(used.indexOf(j)<0 && !(j===exitLane && z>exitUntil) && !usedZ.some(u=>u.l===j && Math.abs(u.z-z)<laneGap) && !crumbAt(j,z)) c.push(j);
      return c.length ? rnd(c) : -1;
    };
    // 쓰러지는 석상 — 왼쪽·오른쪽 가운데 정답 줄·막 나온 줄·다른 함정이 없는 쪽을 고른다 (전에는 한쪽을 먼저 정해 자주 취소됐다 — 광장 13%)
    const pickFall = z=>{
      const opts=[[true,[0,1]],[false,[G.lanes-1,G.lanes-2]]].filter(([lf,L])=>!L.some(l=>l===answerLane || used.indexOf(l)>=0 || (l===exitLane && z>exitUntil)
        || usedZ.some(u=>u.l===l && Math.abs(u.z-z)<laneGap) || crumbAt(l,z)));
      return opts.length ? rnd(opts) : null;
    };
    const freeLane = ()=>{
      const c=[]; for(let j=0;j<G.lanes;j++) if(used.indexOf(j)<0) c.push(j);
      return c.length ? rnd(c) : -1;
    };
    const freeZ = ()=>{
      // 난이도가 높을수록 함정을 촘촘히, 놓는 구간도 넓게
      const sep = G.spawnDist*(DIFF[G.diff].hazGap || 0.17);
      const lo = DIFF[G.diff].hazFrom || 0.38, span = DIFF[G.diff].hazSpan || 0.34;
      // 안전 구간 끝부터 다음 문 바로 앞까지 — 빈 구간을 뺀 나머지를 다 쓴다
      const far  = gateZ + G.spawnDist*0.20;          // 문 바로 앞도 비워 둔다 (속도 차로 문을 추월하지 않게)
      const near = Math.min(zMax, gateZ + G.spawnDist*Math.max(lo+span, 0.72));
      if(near <= far) return null;
      for(let k=0;k<24;k++){
        const z = far + Math.random()*(near-far);
        if(zones.some(v=>v.lane===undefined && Math.abs(z-v.z) < v.len/2 + 5)) continue;   // 구역 안에는 두지 않는다 (2장·3장 금 간 줄은 그 줄만 피한다 — crumbAt)
        if(zs.every(v=>Math.abs(v-z)>sep)){ zs.push(z); return z; }
      }
      return null;
    };
    /* 구역형 함정(빙판·물웅덩이·흔들다리)은 한 문제에 하나만.
       26스테이지부터 드물게 두 개까지. 겹쳐도 높이가 달라 서로 가리지 않는다. */
    const Z = zone();
    if(!zoneAllows("hole"))  nHoles = 0;          // 지대에 없는 함정은 나오지 않는다
    if(!zoneAllows("block")) nBlocks = 0;
    const zoneKinds = [];
    if(G.gentle){
      const g = GENTLE[G.diff] || GENTLE.normal;
      if(g.iceFrom && G.stage>=g.iceFrom && zoneAllows("ice") && !zone().iceAll) zoneKinds.push("ice");
    } else {
      if(ramped("crumble")>0 && zoneAllows("crumble")) zoneKinds.push("crumble");
      if(ramped("ice")>0     && zoneAllows("ice") && !zone().iceAll) zoneKinds.push("ice");
      // 그 지대의 대표 함정은 확률을 올린다
      if(zoneKinds.length===1) zoneKinds.push(zoneKinds[0]);
      if(zoneAllows("block") && Z.traps && Z.traps.indexOf("block")>=0)
        nBlocks = Math.min(nBlocks+1, 3);
    }
    const zoneMax = (typeof Boss!=="undefined" && Boss.active) ? 0 : (G.stage>=26 ? 2 : 1);   // 보스전에는 빙판·흔들다리 없음
    for(let zi=0; zi<zoneMax && zoneKinds.length; zi++){
      if(Math.random() >= (zi===0 ? 0.8 : 0.35)) break;
      const kind = zoneKinds.splice(Math.floor(Math.random()*zoneKinds.length),1)[0];
      for(let k=zoneKinds.length-1;k>=0;k--) if(zoneKinds[k]===kind) zoneKinds.splice(k,1);
      const z = gateZ + G.spawnDist*(0.14+Math.random()*0.32);
      const zlen = kind==="crumble" ? CRUMBLE.LEN : (kind==="puddle" ? PUDDLE.LEN : ICE.LEN);
      if(z + zlen/2 > zMax) continue;                   // 앞 문 바로 뒤까지 뻗지 않게
      if(kind==="crumble"){                                    // 금 간 줄 — 정답이 아닌 한 줄만
        const cand=[]; for(let j=0;j<G.lanes;j++) if(j!==answerLane) cand.push(j);
        const l=cand[Math.floor(Math.random()*cand.length)], w=CFG.LANE_W, cx=laneX(l,G.lanes);
        const mesh=makeZoneMesh("crumble", w-0.2, CRUMBLE.LEN, 1, l);
        mesh.position.set(cx,0,z); scene.add(mesh);
        this.list.push({type:"crumble", lane:l, cx, halfW:w/2, z, mesh,
                        len:CRUMBLE.LEN, tile:null, done:false});
        zones.push((Z.ch || Z.prop==="lava") ? {z, len:CRUMBLE.LEN, lane:l} : {z, len:CRUMBLE.LEN});   // 2장·3장·화산 — 금 간 줄 옆 줄에는 다른 함정을 놓아도 된다
        // (v219) 화산은 흔들다리가 자주 나와 그 앞뒤 구간을 통째로 비우는 바람에 도롱뇽·장애물이 들어갈 자리가 없었다 (보통 화산 도롱뇽 0개, 함정 1.8개/문제)
      } else if(kind==="puddle"){
        const span=2, start=Math.floor(Math.random()*(G.lanes-span+1));
        const mesh=makeZoneMesh("puddle", CFG.LANE_W*span-0.2, PUDDLE.LEN);
        const cx=(laneX(start,G.lanes)+laneX(start+span-1,G.lanes))/2;
        mesh.position.set(cx,0,z); scene.add(mesh);
        this.list.push({type:"puddle", lane:start, cx, halfW:CFG.LANE_W*span/2, z, mesh,
                        len:PUDDLE.LEN, tile:null, done:false});
        zones.push({z, len:PUDDLE.LEN});
      } else {
        // 빙판은 트랙 전체를 덮는다 — 피할 수 없고 온 트랙이 미끄러워진다
        const w=CFG.LANE_W*G.lanes;
        const mesh=makeZoneMesh("ice", w-0.2, ICE.LEN);
        mesh.position.set(0,0,z); scene.add(mesh);
        this.list.push({type:"ice", lane:0, cx:0, halfW:w/2,
                        z, mesh, len:ICE.LEN, tile:null, done:false});
        zones.push({z, len:ICE.LEN});
      }
    }
    // 화산 — 도롱뇽이 대표 함정이라 따로 더 자주 등장시킨다
    if(zone().prop==="lava" && zoneAllows("block") && !G.gentle && Math.random()<(G.diff==="normal" ? 0.8 : 0.55)){
      for(let t=0;t<3;t++){                                            // (v219) 자리가 안 맞으면 몇 번 더 — 보통 화산에 도롱뇽이 거의 안 나왔다
        const z=freeZ(); if(z===null) break;
        const l=laneFor(z);                                             // 막 나온 줄은 laneFor 가 뺀다
        if(l>=0){ this._avoid = z>exitUntil ? exitLane : -1;            // 순찰 범위(옆 칸)도 막 나온 줄은 넘보지 않게
          this.addBlock(l,z); this._avoid=-1; used.push(l); break; }
        zs.splice(zs.indexOf(z),1);                                     // 못 쓴 자리는 돌려준다
        // (전에는 "앞 문에서 2.2초 넘게 떨어진 자리"에만 놓았는데, 보통 31단계쯤부터는 빨라져서 그런 자리가 거의 없었다)
      }
    }
    // 보통 — 1장 지대의 대표 함정을 약하게 하나 (지대 4번째 단계부터, 두 문제에 하나꼴, 보스전 제외)
    if(!G.gentle && G.diff==="normal" && !Z.ch && !(typeof Boss!=="undefined" && Boss.active) && G.stage>=Z.from+3 && Math.random()<0.75)
    for(let tryN=0, placed=false; tryN<4 && !placed; tryN++){       // 자리가 안 맞으면 몇 번 더 찾아본다
      const nBefore=this.list.length;
      const z=freeZ();
      if(z!==null){
        const pair=()=>{ const c=[]; for(let j=0;j+1<G.lanes;j++){
            if(used.indexOf(j)>=0 || used.indexOf(j+1)>=0) continue;
            if((j===exitLane || j+1===exitLane) && z>exitUntil) continue; c.push(j); }
          return c.length ? rnd(c) : -1; };
        const last=()=>this.list[this.list.length-1];
        if(Z.prop==="tree"){                                   // 초원 — 해바라기만 (벌떼·나무는 어려움부터)
          const a=pair(); if(a>=0){ this.addFlower(a,a+1,z); used.push(a,a+1); } }
        else if(Z.prop==="spike"){                             // 얼음 — 얼음덩이, 느리게
          const a=pair(); if(a>=0){ this.addChunk(a,z,a+1); const h=last(); if(h && h.mesh.userData.patrol) h.mesh.userData.patrol.sp*=0.6; used.push(a,a+1); } }
        else if(Z.prop==="lava"){                              // 화산 — 분출, 경고를 길게
          const l=laneFor(z); if(l>=0){ this.addGeyser(l,z); const h=last(), q=h && h.mesh.userData.geo; if(q){ q.warn=1.4; q.rest=1.9; } used.push(l); } }
        else if(Z.prop==="crystal"){                           // 밤하늘 — 깜빡이 발판 (꺼져 있는 시간을 늘림)
          const l=laneFor(z); if(l>=0){ this.addBlink(l,z); const h=last(), b=h && h.mesh.userData.blink; if(b){ b.off=0.95; b.warn=0.5; } usedZ.push({l,z}); } }
        else if(Z.prop==="pillar" && G.stage>=Z.from+4){        // 사막 — 스핑크스 벽, 틈 두 칸 (정답 줄 + 한 칸)
          const others=[]; for(let j=0;j<G.lanes;j++) if(j!==answerLane) others.push(j);
          const second = (z>exitUntil && exitLane!==answerLane) ? exitLane : rnd(others);   // 앞 문에서 막 나온 줄은 열어 둔다
          const gaps=[answerLane, second];
          for(let j=0;j<G.lanes;j++) if(gaps.indexOf(j)<0){ this.addBlock(j,z); const h=last(); if(h) h.sphinx=true; }
        }
      }
      placed = this.list.length>nBefore;
    }
    // 밤하늘 (보통) — 정답 줄은 그대로 비우고, 앞 정답 줄에서 새 정답 줄로 "건너가는 길목"을 노린다
    if(!G.gentle && G.diff==="normal" && Z.prop==="crystal" && !Z.ch && !(typeof Boss!=="undefined" && Boss.active)){
      const lo=Math.min(exitLane,answerLane), hi=Math.max(exitLane,answerLane), path=[];
      for(let j=lo+1;j<hi;j++) path.push(j);                     // 사이에 낀 줄 = 반드시 지나가는 줄
      const crossFar=gateZ+G.spawnDist*0.30;                      // 건너는 시간대: 앞 문 지나고 1.2~2.4초쯤
      const zA=zMax-spd*0.1, zB=Math.max(crossFar, zMax-spd*1.3);
      const nPath=Math.min(path.length, 2);
      for(let k=0;k<nPath;k++){
        const l=path.splice(Math.floor(Math.random()*path.length),1)[0];
        let z=null; for(let tr=0;tr<10 && z===null;tr++){ const c=zB+Math.random()*Math.max(0,zA-zB);
          if(!usedZ.some(u=>Math.abs(u.z-c)<G.spawnDist*0.08) && !zones.some(v=>Math.abs(c-v.z)<v.len/2+3)) z=c; }
        if(z===null || z>zMax) continue;
        if(Math.random()<0.6){ this.addMeteor(l,z); }
        else { this.addBlink(l,z); const h=this.list[this.list.length-1], b=h && h.mesh.userData.blink; if(b){ b.off=0.95; b.warn=0.5; } }
        usedZ.push({l,z}); zs.push(z);
      }
      // 정답 줄에도 별똥별 — 단, 문 앞 1.3초는 언제나 비운다 (보통 밤하늘만의 규칙, 어려움은 0.9초). 정답 줄에 일찍 가서 버티기만 하면 맞는다
      { const spdB=spd/1.25, zFar=gateZ+spdB*NIGHT_ANS_CLEAR;     // 문 앞 1.3초는 언제나 비운다
        // 정답 줄이 앞 문에서 나온 줄과 다르면, 아이는 옮겨 와야 닿으므로 앞 문 0.75초 뒤부터 놓아도 된다 (도착해서 기다리는 아이 앞에 떨어진다)
        const zTop=(answerLane===exitLane) ? Math.min(zMax, exitUntil) : Math.min(prevZ-spdB*0.75, ((typeof P!=="undefined")?P.z:0)-spd*1.5);   // 밤하늘 보통은 문 통과 보호가 0.6초라 그 뒤부터
        const nAns = Math.random()<0.4 ? 2 : 1;
        for(let k=0;k<nAns;k++){
          let z=null; for(let tr=0;tr<12 && z===null;tr++){ const c=zFar+Math.random()*0.45*Math.max(0,zTop-zFar);   // 늦은 쪽 — 정답 줄에 도착해 기다리는 때
            if(zTop<=zFar) break;
            if(usedZ.some(u=>Math.abs(u.z-c)<G.spawnDist*0.12 && Math.abs(u.l-answerLane)<=1)) continue;   // 옆으로 비킬 자리를 남긴다
            if(zones.some(v=>Math.abs(c-v.z)<v.len/2+3)) continue;
            z=c; }
          if(z===null) break;
          this.addMeteor(answerLane,z); const h=this.list[this.list.length-1]; if(h) h.ansEarly=true;
          usedZ.push({l:answerLane,z}); zs.push(z);
        }
      }
      for(let k=0;k<2;k++){                                     // 별똥별 — 밤하늘의 대표 함정 (문제마다 2개)
        const z=freeZ(), l=(z!==null)?laneFor(z):-1;
        if(l>=0){ this.addMeteor(l,z); usedZ.push({l,z}); }
      }
    }
    // 2장 대표 함정 (보통) — 성문 거리: 무너지는 돌 / 성벽: 수정 가시 / 광장: 쓰러지는 석상 (안 되면 가시)
    if(!G.gentle && G.diff==="normal" && Z.ch && Z.sig && !(typeof Boss!=="undefined" && Boss.active) && Math.random()<0.75){
      const last=()=>this.list[this.list.length-1];
      let done=false;
      if(Z.sig==="fall" && Math.random()<0.6){             // 길 가장자리 두 줄 — 정답 줄·막 나온 줄은 덮지 않는다
        const z=freeZ();
        if(z!==null){ const sides=pickFall(z); if(sides){ const [left,L]=sides;
          this.addTree(L.slice().sort((a,b)=>a-b), left, z, "statue"); used.push(...L); done=true; } }
      }
      if(!done){ const z=freeZ(), l=(z!==null)?laneFor(z):-1, sg=(Z.sig2 && Math.random()<0.45) ? Z.sig2 : Z.sig;   // 3장 회랑: 샹들리에 또는 수정 가시
        if(l>=0){ if(sg==="rubble"||sg==="chandelier") this.addMeteor(l,z,sg);
          else { this.addSpike(l,z); const h=last(); if(h){ h.boss=false; h.trapSpike=true; } }
          usedZ.push({l,z}); } }
    }
    // 3장 회랑 (보통) — 수정 가시를 하나 더 + 갑옷 석상이 길가 두 줄로 쓰러진다
    if(!G.gentle && G.diff==="normal" && Z.sig2 && !(typeof Boss!=="undefined" && Boss.active)){
      if(Math.random()<0.6){ const z=freeZ(), l=(z!==null)?laneFor(z):-1;
        if(l>=0){ this.addSpike(l,z); const h=this.list[this.list.length-1]; if(h){ h.boss=false; h.trapSpike=true; } usedZ.push({l,z}); } }
      if(Z.fallP && Math.random()<Z.fallP){ const z=freeZ();
        if(z!==null){ const sides=pickFall(z); if(sides){ const [left,L]=sides;
          this.addTree(L.slice().sort((a,b)=>a-b), left, z, "statue"); used.push(...L); } } }
    }
    // 2장 (보통) — 정답 줄에도 무너지는 돌·수정 가시. 문 앞 1.3초는 언제나 비우고, 옆으로 비킬 자리를 남긴다 (밤하늘과 같은 규칙)
    if(!G.gentle && G.diff==="normal" && Z.ch && Z.sig && Math.random()<((typeof Boss!=="undefined" && Boss.active)?0.5:0.8)){   // 보스전에도 — 정답 줄만 늘 비어 있으면 읽지 않고도 답이 보인다
      const spdB=spd/1.25, zFar=gateZ+spdB*NIGHT_ANS_CLEAR;
      const zTop=(answerLane===exitLane) ? Math.min(zMax, exitUntil) : Math.min(prevZ-spdB*0.75, ((typeof P!=="undefined")?P.z:0)-spd*1.5);
      let z=null; for(let tr=0;tr<12 && z===null && zTop>zFar;tr++){ const c=zFar+Math.random()*0.45*(zTop-zFar);
        if(usedZ.some(u=>Math.abs(u.z-c)<G.spawnDist*0.12 && Math.abs(u.l-answerLane)<=1)) continue;
        if(zones.some(v=>(v.lane===undefined || v.lane===answerLane) && Math.abs(c-v.z)<v.len/2+3)) continue; z=c; }
      if(z!==null){
        const kind = (Z.sig==="rubble"||Z.sig==="chandelier") ? Z.sig : "spike";
        if(kind!=="spike") this.addMeteor(answerLane,z,kind);
        else { this.addSpike(answerLane,z); const h=this.list[this.list.length-1]; if(h){ h.boss=false; h.trapSpike=true; } }
        const h=this.list[this.list.length-1]; if(h) h.ansEarly=true;
        usedZ.push({l:answerLane,z}); zs.push(z);
      }
    }
    // 2장 — 석상 기사 (창이 옆 칸을 박자에 맞춰 내리찍는다). 석상 줄과 찍는 줄 모두 정답 줄이 아니게
    if(Z.traps && Z.traps.indexOf("statue")>=0 && !G.gentle && Math.random()<0.8){   // "all"(밤하늘)에는 안 나온다
      const z=freeZ(), l=(z!==null) ? laneFor(z) : -1;
      if(l>=0){ const c=[l-1,l+1].filter(j=>j>=0 && j<G.lanes && used.indexOf(j)<0 && !(j===exitLane && z>exitUntil) && !crumbAt(j,z));
        if(c.length){ const o=rnd(c); this.addStatue(l,z,o); used.push(l,o); } }
    }
    // 구멍·장애물은 구역을 피해서 배치한다
    for(let i=0;i<nHoles;i++){
      const z=freeZ(); if(z===null) break;
      const l=laneFor(z); if(l<0) continue;
      this.addHole(l,z);
      // 타일이 짧아진 만큼 후반에는 구멍을 연달아 두 칸 판다 (둘째 칸도 규칙을 지킨다)
      const d=DIFF[G.diff], z2=z+Ground.len;
      const twin = !G.gentle && G.stage >= (d.twinHole||999) && Math.random()<0.45
                   && z2<=zMax && !(l===exitLane && z2>exitUntil);
      if(twin) this.addHole(l, z2);
      usedZ.push({l,z}); if(twin) usedZ.push({l,z:z2});
    }
    for(let i=0;i<nBlocks;i++){
      const z=freeZ(); if(z===null) break;
      const l=laneFor(z); if(l<0) continue;
      this.addBlock(l,z); usedZ.push({l,z});
    }
    if(!G.gentle && Z.knight && !(typeof Boss!=="undefined" && Boss.active)) this._knightRows(gateZ, prevZ, spd, answerLane, nStart);
  },
  /* 기사 돌진 줄 놓기 — 보통 문제의 90%, 어려움 매 문제, 지대 후반엔 두 번 (보통 25% · 어려움 40% · 극한 55%).
     · 앞 문 지나고 잠깐 뒤부터, 문 앞 약 1초 전까지 (보통 기준 — 정답 문 바로 앞에서는 오지 않는다)
     · 기사 줄 앞뒤 0.3초의 다른 함정은 치운다 — 피할 칸을 언제나 남긴다 */
  _knightRows(gateZ, prevZ, spd, answerLane, nStart){
    const T=this.knightTimes(), pz=(typeof P!=="undefined")?P.z:0;
    const late = G.stage >= zone().from+4;                                        // 지대 후반(85~)엔 두 기사가 이어 달리기도
    const two = late ? ({normal:0.25, hard:0.4, extreme:0.55}[G.diff]||0) : (G.diff==="extreme" ? 0.35 : 0);
    const want = (G.diff==="normal" && Math.random()>=0.9) ? 0 : (Math.random()<two ? 2 : 1);
    const W=T.win, zNear=Math.min(prevZ-spd*W[0], pz-spd*(T.tele+T.run)), zFar=gateZ+spd*W[1];
    if(!want || zNear<=zFar) return;
    const zOf=h=>h.tile ? h.tile.logicZ : h.z, band=spd*0.3;
    const near=z=>{ const o=[]; for(let i=nStart;i<this.list.length;i++){ const h=this.list[i];
        if(h.type==="ice"||h.type==="puddle"||h.type==="crumble"||h.type==="knight") continue;
        if(Math.abs(zOf(h)-z) < band+(h.len||2)/2) o.push(i); } return o; };
    const rows=[];
    for(let k=0;k<want;k++){ let best=null, bs=1e9;                    // 다른 함정과 덜 겹치는 자리를 고른다
      for(let tr=0;tr<12;tr++){ const z=zFar+Math.random()*(zNear-zFar);
        if(rows.some(r=>Math.abs(r-z)<spd*0.7)) continue;
        const sc=near(z).length; if(sc<bs){ bs=sc; best=z; } }
      if(best!==null) rows.push(best); }
    rows.forEach(z=>{
      // 기사 줄 앞뒤 0.3초에는 다른 함정을 하나까지만 남긴다 (정답 줄 함정을 먼저 남김) — 비킬 칸이 늘 남는다
      const o=near(z).sort((i,j)=>(this.list[j].ansEarly?1:0)-(this.list[i].ansEarly?1:0));
      o.slice(1).sort((i,j)=>j-i).forEach(i=>this.remove(i));
      const dir=Math.random()<.5?1:-1;
      const nearGate = (z-gateZ) < spd*1.2;                                    // 문 앞이 가까우면 정답 줄은 겨누지 않는다 (비켰다 돌아올 시간)
      const others=[]; for(let j=0;j<G.lanes;j++) if(j!==answerLane) others.push(j);
      const target=(!nearGate && Math.random()<0.6) ? answerLane : rnd(others);   // 60%는 정답 줄을 노린다
      this.addKnight(z, dir, target);
    });
  },

  /* =================================================================
     어려움·극한 — 시간 줄 배치
     · 앞 문을 지나 gateSafe 초 뒤부터, 문 바로 앞 0.35초 전까지
     · rowGap 초마다 한 줄, 한 줄에 1~2개 (빨라질수록 촘촘해진다)
     · 정답 줄은 "문 앞 ansClear 초"만 비운다 — 그 전에는 정답 줄에도 함정
     · 빠져나온 줄은 exitClear 초 동안 비운다
     · 마지막에 길 찾기 검사 — 앞 문에서 정답 줄까지 갈 길이 없으면 하나씩 뺀다
  ================================================================= */
  spawnGrid(gateZ, answerLane, setSpeed){
    const d=DIFF[G.diff], n=G.lanes, Z=zone();
    const spd=Math.max(setSpeed||0, G.groundSpeed||0, G.spawnDist/Math.max(0.6, approachTime(G.stage)));
    let prevZ=(typeof P!=="undefined")?P.z:0, exitLane=G.lane;
    G.sets.forEach(st=>{ const z=st.group.position.z; if(z>gateZ+1 && z<prevZ){ prevZ=z; exitLane=st.q.answer; } });
    const tTotal=(prevZ-gateZ)/spd;
    const pz=(typeof P!=="undefined")?P.z:0;
    const tPop=(prevZ-(pz-spd*1.5))/spd;               // 생길 때 플레이어로부터 1.5초 이상 앞
    const gSafe=Math.min(d.gateSafe||0.9, tTotal*0.28), aClear=Math.max(0.9, Math.min(d.ansClear||1.5, tTotal*0.42));   // 문 앞 정답 줄은 최소 0.9초 비움
    const tStart=Math.max(gSafe, tPop), tEnd=tTotal-0.35;
    if(tEnd-tStart<0.3) return;
    // 지대별 함정 비율
    const W = Z.W ? Z.W
            : Z.prop==="tree"    ? {hole:5, block:1, flower:3}
            : Z.prop==="pillar"  ? {hole:4, block:6}
            : Z.prop==="spike"   ? {block:6, chunk:4}
            : Z.prop==="lava"    ? {hole:3, block:3, geyser:4}
            :                      {hole:2, block:1, blink:4, meteor:4};   // 밤하늘 — 별똥별·깜빡이 발판 위주
    const kinds=Object.keys(W).filter(k=> (k==="geyser"||k==="chunk"||k==="flower"||k==="blink"||k==="meteor"||k==="rubble"||k==="chandelier"||k==="spike") ? true : zoneAllows(k));
    const pick=()=>{ let tot=0; kinds.forEach(k=>tot+=W[k]); let r=Math.random()*tot;
      for(const k of kinds){ r-=W[k]; if(r<=0) return k; } return kinds[0]; };
    if(!kinds.length) return;
    // 흔들다리 구간 (화산·밤하늘) — 트랙 전체, 그 안에는 다른 함정을 두지 않는다
    let crumble=null;
    const cp = Z.crumbleP!==undefined ? Z.crumbleP : (Z.prop==="lava" ? 0.55 : (Z.prop==="crystal" ? 0.35 : 0));
    if(cp>0 && zoneAllows("crumble") && ramped("crumble")>0 && !(typeof Boss!=="undefined" && Boss.active) && Math.random()<cp){
      const lenT=CRUMBLE.LEN/spd, t0=tStart+Math.random()*Math.max(0.01,(tEnd-tStart)-lenT);
      const k=(G.diff==="extreme" && n>=4) ? 2 : 1, cand=[];
      for(let j=0;j+k<=n;j++){ let ok=true; for(let q=0;q<k;q++){ const l=j+q;
          if(l===answerLane) ok=false; if(l===exitLane && t0<Math.min(d.exitClear||1.0, tTotal*0.34)) ok=false; }
        if(ok) cand.push(j); }
      if(t0+lenT<=tEnd && cand.length){ const l0=cand[Math.floor(Math.random()*cand.length)], L=[]; for(let q=0;q<k;q++) L.push(l0+q);
        crumble={t0, t1:t0+lenT, lanes:L}; }
    }
    // 줄마다 함정 고르기
    const two=(d.twoPerRow||0)*Math.min(1, Math.max(0.35,(G.stage-4)/20));
    const items=[];
    for(let t=tStart; t<=tEnd; t+=(d.rowGap||0.46)*(0.85+Math.random()*0.3)){
      const cnt = Math.random()<two ? 2 : 1;
      const ok=[];
      for(let j=0;j<n;j++){
        if(crumble && crumble.lanes.indexOf(j)>=0 && t>crumble.t0-0.25 && t<crumble.t1+0.25) continue;   // 금 간 줄 위엔 두지 않는다
        if(j===exitLane && t<Math.min(d.exitClear||1.0, tTotal*0.34)) continue;
        if(j===answerLane && (tTotal-t)<aClear+0.3) continue;              // 구멍은 바닥 타일에 붙으며 조금 밀릴 수 있어 여유 0.3초
        ok.push(j);
      }
      const rowUsed=[];                                       // 한 줄 안에서 이미 쓴 칸 (석상 창·해바라기가 찍는 옆 칸 포함) — 겹쳐 놓지 않는다
      for(let c=0;c<cnt && ok.length;c++){
        const j=ok.splice(Math.floor(Math.random()*ok.length),1)[0];
        if(rowUsed.indexOf(j)>=0) continue;
        rowUsed.push(j);
        let k=pick();
        if(k==="flower"){                                     // 해바라기 — 두 줄 경계에 서서 양쪽을 번갈아 막는다
          const other=(j+1<n) ? j+1 : j-1;
          if(other===answerLane && (tTotal-t)<aClear) continue;
          if(other===exitLane && t<Math.min(d.exitClear||1.0, tTotal*0.34)) continue;
          if(rowUsed.indexOf(other)>=0 && other!==j) continue;
          items.push({t, lane:Math.min(j,other), kind:"flower", also:Math.max(j,other)}); rowUsed.push(other); { const oi=ok.indexOf(other); if(oi>=0) ok.splice(oi,1); }
        } else
        if((k==="block" && Z.prop==="lava") || k==="chunk" || k==="statue"){   // 도롱뇽·얼음덩이·석상(창이 옆 칸을 찍음)은 옆 칸까지 — 정답 줄은 넘보지 않게
          const free=x=>x>=0 && x<n && x!==answerLane && rowUsed.indexOf(x)<0;
          const other= free(j+1) ? j+1 : (free(j-1) ? j-1 : -1);
          if(other<0 && k==="statue") k="block";                    // 창을 찍을 옆 칸이 없으면 그냥 장애물
          items.push({t, lane:j, kind:k, also:other}); if(other>=0){ rowUsed.push(other); const oi=ok.indexOf(other); if(oi>=0) ok.splice(oi,1); }
        } else items.push({t, lane:j, kind:k, also:-1});
      }
    }
    // 숨 쉴 자리 — 어느 순간(0.35초 안)이든 빈 칸이 minFree 개 이상 남게, 문제당 maxPerQ 개까지
    {
      const minFree = n<=4 ? 2 : (d.minFree||3), maxQ=d.maxPerQ||99;   // 휴대폰 세로(4줄)는 빈 칸 2개
      items.sort((a,b)=>a.t-b.t);
      const kept=[];
      items.forEach(it=>{
        const lanes=new Set();
        kept.forEach(k=>{ if(Math.abs(k.t-it.t)<0.35){ lanes.add(k.lane); if(k.also>=0) lanes.add(k.also); } });
        lanes.add(it.lane); if(it.also>=0) lanes.add(it.also);
        if(n-lanes.size >= minFree) kept.push(it);
      });
      while(kept.length>maxQ) kept.splice(Math.floor(Math.random()*kept.length),1);
      items.length=0; kept.forEach(k=>items.push(k));
    }
    // 초원 — 쓰러지는 나무: 길 가장자리에서 2~3줄을 막는다 (앞뒤 0.5초 비움)
    let treeFall=null;
    const tp = Z.prop==="tree" ? (G.diff==="extreme" ? 0.35 : 0.25) : (Z.fallP ? Z.fallP*(G.diff==="extreme" ? 1.15 : 1) : 0);   // 초원 나무 · 광장 석상
    const tf0=tStart+0.4, tf1=tTotal-aClear-0.3;
    if(tp>0 && tf1>tf0 && Math.random()<tp){
      const k2 = n>=6 ? 3 : 2, left=Math.random()<.5;
      const lanesT=[]; for(let q2=0;q2<k2;q2++) lanesT.push(left ? q2 : n-1-q2);
      const tf=tf0+Math.random()*(tf1-tf0);
      const exitBad = lanesT.indexOf(exitLane)>=0 && tf<Math.min(d.exitClear||1.0, tTotal*0.34);
      if(!exitBad){
        for(let i=items.length-1;i>=0;i--) if(Math.abs(items[i].t-tf)<0.5) items.splice(i,1);
        treeFall={t:tf, lanes:lanesT, left};
        lanesT.forEach(l=>items.push({t:tf, lane:l, kind:"treeseg", also:-1}));
      }
    }
    // 초원 — 벌떼: 내 줄을 따라오므로 앞뒤 0.6초는 비워 피할 자리를 남긴다
    let swarmT=null;
    const sp = Z.prop==="tree" ? (G.diff==="extreme" ? 0.55 : 0.4) : 0;
    const ts0=tStart+0.3, ts1=tTotal-aClear-0.2;
    if(sp>0 && ts1>ts0 && Math.random()<sp){
      swarmT=ts0+Math.random()*(ts1-ts0);
      for(let i=items.length-1;i>=0;i--) if(Math.abs(items[i].t-swarmT)<0.6) items.splice(i,1);
    }
    // 밤하늘 — 유성우: 별똥별 3~4개가 옆 줄로 이어지며 줄줄이 떨어진다 (정답 줄·막 나온 줄 규칙은 그대로, 길 찾기 검사도 받는다)
    const showerP = (Z.prop==="crystal" && !Z.ch) ? (G.diff==="extreme" ? 0.5 : 0.35) : 0;
    const sh0=tStart+0.3, sh1=tTotal-aClear-0.6;
    if(showerP>0 && sh1>sh0 && Math.random()<showerP){
      const len=(G.diff==="extreme" && n>=5) ? 4 : 3, dir=Math.random()<.5?1:-1;
      const t0=sh0+Math.random()*(sh1-sh0), start=dir>0 ? Math.floor(Math.random()*Math.max(1,n-len+1)) : n-1-Math.floor(Math.random()*Math.max(1,n-len+1));
      for(let i=items.length-1;i>=0;i--) if(items[i].t>t0-0.3 && items[i].t<t0+len*0.22+0.3) items.splice(i,1);
      for(let q2=0;q2<len;q2++){ const l=start+dir*q2, t=t0+q2*0.22;
        if(l<0||l>=n) continue;
        if(l===answerLane && (tTotal-t)<aClear+0.3) continue;
        if(l===exitLane && t<Math.min(d.exitClear||1.0, tTotal*0.34)) continue;
        items.push({t, lane:l, kind:"meteor", also:-1}); }
    }
    // 얼음덩이가 오가는 두 칸 앞뒤 0.55초에는 다른 함정을 두지 않는다 (겹치지 않게)
    const chunks=items.filter(it=>it.kind==="chunk");
    for(let i=items.length-1;i>=0;i--){
      const it=items[i];
      const clash=chunks.some(c=> c!==it && Math.abs(c.t-it.t)<0.55 &&
        ([c.lane,c.also].indexOf(it.lane)>=0 || (it.also>=0 && [c.lane,c.also].indexOf(it.also)>=0)));
      if(clash) items.splice(i,1);
    }
    // 길 찾기 검사 — 한 칸 옮기는 데 0.32초로 넉넉히 잡는다
    const step=Math.max(0.28, 2.1*CFG.LANE_W/Math.max(6,CFG.MOVE_X));  // 한 칸 옮기는 시간의 2.1배 — 아이 반응 속도 기준
    const halfT=it=> it.kind==="geyser" ? 0.40 : it.kind==="treeseg" ? 0.35 : it.kind==="flower" ? 0.40 : (it.kind==="meteor"||it.kind==="rubble"||it.kind==="chandelier") ? 0.32 : it.kind==="spike" ? 0.30
      : it.kind==="blink" ? (Ground.len/2)/spd+0.12
      : ((it.kind==="block"||it.kind==="chunk"||it.kind==="wall"||it.kind==="statue") ? (it.also>=0?0.45:0.30) : (Ground.len/2)/spd+0.12);
    const blockedIn=(list,lane,t)=>list.some(it=>(it.lane===lane || it.also===lane) && Math.abs(it.t-t)<halfT(it));
    let extra=[];
    const blocked=(lane,t)=>blockedIn(items,lane,t)||blockedIn(extra,lane,t);
    const reachable=()=>{
      let cur=new Set([exitLane]);
      for(let t=0; t<tTotal; t+=step){
        const nx=new Set(), t2=Math.min(tTotal,t+step);
        cur.forEach(l=>{ for(let dl=-1;dl<=1;dl++){ const m=l+dl; if(m<0||m>=n) continue;
          if(blocked(m,t2) || blocked(m,(t+t2)/2) || (dl!==0 && blocked(l,(t+t2)/2))) continue; nx.add(m); } });
        if(!nx.size) return false; cur=nx;
      }
      return cur.has(answerLane);
    };
    let guard=0;
    // 스핑크스 벽 (사막) — 한 줄을 막고 틈은 한 칸. 앞 문 → 틈 → 정답 줄로 갈 수 있는 틈만 고른다
    const wp = Z.prop==="pillar" ? (G.diff==="extreme" ? 0.4 : 0.3) : 0;
    const tw0=tStart+0.25, tw1=tTotal-0.55;
    if(wp>0 && tw1>tw0 && Math.random()<wp){
      const tw=tw0+Math.random()*(tw1-tw0);
      for(let i=items.length-1;i>=0;i--) if(Math.abs(items[i].t-tw)<0.45) items.splice(i,1);   // 벽 둘레는 비운다
      let gaps=[]; for(let j=0;j<n;j++) gaps.push(j);
      for(let i=gaps.length-1;i>0;i--){ const r=Math.floor(Math.random()*(i+1)); [gaps[i],gaps[r]]=[gaps[r],gaps[i]]; }
      if(tTotal-tw < aClear) gaps=[answerLane];          // 문에 가까운 벽은 틈이 곧 정답 줄 — 문 앞 정답 줄은 항상 비어 있다
      for(const gp of gaps){
        extra=[]; for(let j=0;j<n;j++) if(j!==gp) extra.push({t:tw, lane:j, kind:"wall", also:-1});
        if(reachable()){ items.push(...extra); this.lastWall={gap:gp, t:tw}; break; }
        extra=[];
      }
      extra=[];
    }
    while(items.length && !reachable() && guard++<160){
      // 길을 막는 줄 가운데 가장 늦은 것부터 뺀다
      items.sort((a,b)=>a.t-b.t);
      const cand=items.map((it,i)=>i).filter(i=>items[i].kind!=="wall" && items[i].kind!=="treeseg");
      if(!cand.length){ for(let i=items.length-1;i>=0;i--) if(items[i].kind==="wall"||items[i].kind==="treeseg") items.splice(i,1); treeFall=null; continue; }
      items.splice(cand[cand.length-1-Math.floor(Math.random()*Math.min(3,cand.length))],1);
    }
    if(items.length && !reachable()){ items.length=0; treeFall=null; this.lastWall=null; }   // 끝내 길이 없으면 이번 문제는 함정을 비운다 (절대 막힌 길을 만들지 않는다)
    this.lastCheck={items:items.length, ok:reachable()};
    // 실제로 놓기
    if(crumble){
      const z=prevZ-((crumble.t0+crumble.t1)/2)*spd, k=crumble.lanes.length, w=CFG.LANE_W*k;
      const cx=(laneX(crumble.lanes[0],n)+laneX(crumble.lanes[k-1],n))/2;
      const mesh=makeZoneMesh("crumble", w-0.2, CRUMBLE.LEN, k, crumble.lanes[0]);
      mesh.position.set(cx,0,z); scene.add(mesh);
      this.list.push({type:"crumble", lane:crumble.lanes[0], cx, halfW:w/2, z, mesh, len:CRUMBLE.LEN, tile:null, done:false});
    }
    this._ans=answerLane;
    const nStart=this.list.length;
    items.forEach(it=>{
      const z=prevZ-it.t*spd;
      if(it.kind==="hole") this.addHole(it.lane, z);
      else if(it.kind==="geyser") this.addGeyser(it.lane, z);
      else if(it.kind==="chunk") this.addChunk(it.lane, z, it.also);
      else if(it.kind==="flower") this.addFlower(it.lane, it.also, z);
      else if(it.kind==="blink") this.addBlink(it.lane, z);
      else if(it.kind==="meteor") this.addMeteor(it.lane, z);
      else if(it.kind==="rubble") this.addMeteor(it.lane, z, "rubble");
      else if(it.kind==="chandelier") this.addMeteor(it.lane, z, "chandelier");
      else if(it.kind==="spike"){ this.addSpike(it.lane, z); const h=this.list[this.list.length-1]; if(h){ h.boss=false; h.trapSpike=true; } }
      else if(it.kind==="statue") this.addStatue(it.lane, z, it.also);
      else if(it.kind==="treeseg") {}                              // 나무는 아래에서 한 그루로
      else { this.addBlock(it.lane, z); if(it.kind==="wall"){ const h=this.list[this.list.length-1]; if(h) h.sphinx=true; } }
    });
    if(treeFall && items.some(it=>it.kind==="treeseg")) this.addTree(treeFall.lanes, treeFall.left, prevZ-treeFall.t*spd, Z.fallP ? "statue" : null);
    if(swarmT!==null) this.addSwarm(prevZ-swarmT*spd);
    if(Z.knight && !(typeof Boss!=="undefined" && Boss.active)) this._knightRows(gateZ, prevZ, spd*1.1, answerLane, nStart);
  },
  /* 깜빡이는 발판 (밤하늘) — 진짜 바닥 타일이 있다가 → 깜빡이고 → 사라진다. 사라졌을 때 밟으면 떨어진다 */
  addBlink(lane, z){
    let tile=null, bd=1e9;
    for(let i=0;i<Ground.tiles.length;i++){ const t=Ground.tiles[i];
      if(t.lane!==lane || t.hidden || t.fall) continue; const d=Math.abs(t.logicZ-z); if(d<bd){ bd=d; tile=t; } }
    if(!tile) return;
    tile.hidden=true;                                         // 다른 함정이 이 칸을 쓰지 않게
    const g=new THREE.Group(), w=CFG.LANE_W*0.96, L=Ground.len*0.96, glow=this._glowTex("white");
    const rim=new THREE.Mesh(new THREE.PlaneGeometry(w,L), new THREE.MeshBasicMaterial({map:glow||null, color:0xb48cff,
      transparent:true, opacity:.55, depthWrite:false, blending:THREE.AdditiveBlending}));
    rim.rotation.x=-Math.PI/2; rim.position.y=.07; rim.userData.noOutline=true; g.add(rim);   // 돌판 위로 번지는 보라 빛 (둥근 빛, 네모 아님)
    const edge=null;                                          // (v129) 네모 테두리는 인위적이라 뺐다 — 돌판 자체가 떨리고 가라앉는다
    g.position.set(laneX(lane,G.lanes),0,tile.logicZ);
    g.userData.blink={t:Math.random()*2.6, on:1.3, warn:0.45, off:0.9, rim, edge, gone:false};
    scene.add(g);
    this.list.push({type:"blink", lane, tile, mesh:g, len:Ground.len-1.6, done:false});
  },
  /* 석상 기사 (2장) — 길 위에 선 돌 기사. 쉬다가(1.6초) → 눈이 빛나며 창을 들고(0.9초) → 옆 줄을 쾅 찍어 가시가 솟는다(0.7초)
     석상 자체는 장애물, 찍히는 옆 줄은 가시가 솟아 있을 때만 막힌다 (분출과 같은 박자) */
  addStatue(lane, z, also){
    const w=CFG.LANE_W, g=new THREE.Group();
    let body=null, spear=null, eye=null;
    if(TrapArt.has("statue-castle")){
      const tx=TrapArt.tex["statue-castle"], im=tx.image, r=(im&&im.width)? im.height/im.width : 1.6, Wd=w*0.95, Hd=Wd*r;
      const geo=new THREE.PlaneGeometry(Wd,Hd); geo.translate(0,Hd/2,0);
      body=new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:.05, side:THREE.DoubleSide}));
      body.userData.noOutline=true; g.add(body);
    } else {                                                 // 임시 — 돌로 쌓은 기사 모양
      body=new THREE.Group(); const st=MAT(0x4a4e6e,.9), dk=MAT(0x2c2f48,.9);
      const ped=new THREE.Mesh(new THREE.BoxGeometry(w*0.62,0.35,1.1), dk); ped.position.y=0.18; body.add(ped);
      const legs=new THREE.Mesh(new THREE.BoxGeometry(w*0.36,1.0,0.6), st); legs.position.y=0.85; body.add(legs);
      const torso=new THREE.Mesh(new THREE.BoxGeometry(w*0.5,0.95,0.7), st); torso.position.y=1.8; body.add(torso);
      const pad=new THREE.Mesh(new THREE.BoxGeometry(w*0.66,0.25,0.75), dk); pad.position.y=2.25; body.add(pad);
      const head=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.6,0.55), st); head.position.y=2.65; body.add(head);
      const crown=new THREE.Mesh(new THREE.ConeGeometry(0.32,0.5,5), dk); crown.position.y=3.15; body.add(crown);
      g.add(body);
    }
    eye=new THREE.Mesh(new THREE.PlaneGeometry(0.5,0.16), new THREE.MeshBasicMaterial({map:this._glowTex("white")||null, color:0xb48cff,
      transparent:true, opacity:.25, depthWrite:false, blending:THREE.AdditiveBlending}));
    { const tx=TrapArt.tex["statue-castle"], im=tx&&tx.image, r=(im&&im.width)? im.height/im.width : 1.6;
      eye.position.set(0, TrapArt.has("statue-castle") ? w*0.95*r*0.80 : 2.7, 0.4); }   // 그림 석상: 눈 높이 = 그림 높이의 80%
    eye.userData.noOutline=true; g.add(eye);
    const dir = also>=0 ? Math.sign(also-lane) : 1;
    spear=new THREE.Group(); spear.position.set(dir*w*0.32, 1.9, 0.2);
    const shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,2.6,6), MAT(0x2c2f48,.8)); shaft.position.y=0.9; spear.add(shaft);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(0.16,0.5,4), MAT(0x9a8ad0,.4)); tip.position.y=2.4; spear.add(tip);
    g.add(spear);
    const art=TrapArt.has("statue-castle");
    if(art) spear.visible=false;                              // 그림 석상은 창을 들고 있다 — 몸을 기울여 찍는 느낌만 준다
    g.position.set(laneX(lane,G.lanes),0,z); scene.add(g);
    const st={t:Math.random()*3.2, rest:1.6, warn:0.9, act:0.7, eye, spear, dir, on:false, strike:null, body:art?body:null};
    g.userData.statue=st;
    this.list.push({type:"block", lane, tile:null, mesh:g, z, len:1.9, done:false, statueBody:true});
    if(also>=0){                                             // 창이 찍는 옆 줄 — 바닥 갈라짐 + 솟는 가시
      const s2=new THREE.Group(); let crack=null;
      const ck = TrapArt.has("crack-castle") ? "crack-castle" : (TrapArt.has("crumble-night") ? "crumble-night" : null);
      if(ck){ TrapArt.floorDecal(s2,ck,w*0.9,2.6,null); crack=s2.userData.decal; }
      else { crack=new THREE.Mesh(new THREE.PlaneGeometry(w*0.85,2.4), new THREE.MeshBasicMaterial({color:0x6a4bb0, transparent:true, depthWrite:false}));
        crack.rotation.x=-Math.PI/2; crack.position.y=.05; s2.add(crack); }
      crack.material.transparent=true; crack.material.opacity=0.15;
      let sp;
      if(TrapArt.has("boss-spike")){ const tx=TrapArt.tex["boss-spike"], im=tx.image, r=(im&&im.width)? im.height/im.width : 0.71, Wd=w*0.95, Hd=Wd*r;
        const geo=new THREE.PlaneGeometry(Wd,Hd); geo.translate(0,Hd/2-0.12,0);
        sp=new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:.05, side:THREE.DoubleSide})); }
      else { sp=new THREE.Mesh(new THREE.ConeGeometry(w*0.28,1.8,5), MAT(0x9a6ae0,.5)); sp.geometry.translate(0,0.9,0); }
      sp.userData.noOutline=true; sp.visible=false; s2.add(sp);
      s2.position.set(laneX(also,G.lanes),0,z); scene.add(s2);
      st.strike={crack, sp};
      s2.userData.statueStrike=st;
      this.list.push({type:"statue", lane:also, tile:null, mesh:s2, z, len:1.9, done:false});
    }
  },
  /* 두 번째 문지기의 철퇴 — 정해진 줄들(lo~hi) 위를 진자처럼 왔다 갔다. 바닥에 청록 띠로 쓸고 다닐 범위가 먼저 보인다 */
  addMace(lo, hi, z, fast){
    const g=new THREE.Group(), w=CFG.LANE_W, x0=laneX(lo,G.lanes), x1=laneX(hi,G.lanes);
    const band=new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1-x0)+w*0.95, 1.6), new THREE.MeshBasicMaterial({color:0x48e8e0, transparent:true, opacity:0, depthWrite:false}));
    band.rotation.x=-Math.PI/2; band.position.set((x0+x1)/2,.07,0); band.userData.noOutline=true; g.add(band);
    const ball=new THREE.Group();                            // 방패 모양 충격파 — 방패를 휘두를 때 날아가는 청록 빛
    ball.add(Hazards._shieldWave(w));
    ball.position.set(x0,0,0); g.add(ball);
    g.position.set(0,0,z); scene.add(g);
    g.userData.mace={ball, band, x0, x1, t:Math.random()*6, per: fast?1.5:1.9};
    this.list.push({type:"mace", lane:lo, tile:null, mesh:g, z, len:1.4, done:false, mx:x0, boss:true});
  },
  _shieldWave(w){                                   // 방패 윤곽 빛판 (캔버스) — 테두리는 밝게, 속은 은은하게
    if(!this._swTex){ try{ const c=document.createElement("canvas"); c.width=256; c.height=320; const x=c.getContext("2d");
        const path=()=>{ x.beginPath(); x.moveTo(30,20); x.lineTo(226,20); x.lineTo(226,190); x.quadraticCurveTo(226,270,128,305); x.quadraticCurveTo(30,270,30,190); x.closePath(); };
        const g=x.createRadialGradient(128,150,10,128,150,170); g.addColorStop(0,"rgba(160,255,250,.55)"); g.addColorStop(1,"rgba(40,180,190,.12)");
        path(); x.fillStyle=g; x.fill(); x.lineWidth=16; x.strokeStyle="rgba(120,250,240,.95)"; path(); x.stroke();
        x.lineWidth=5; x.strokeStyle="rgba(230,255,255,1)"; path(); x.stroke();
        x.fillStyle="rgba(230,255,255,.9)"; x.beginPath(); x.moveTo(128,95); x.lineTo(150,150); x.lineTo(128,205); x.lineTo(106,150); x.closePath(); x.fill();
        this._swTex=new THREE.CanvasTexture(c); }catch(e){ this._swTex=null; } }
    const H=w*1.25, m=new THREE.Mesh(new THREE.PlaneGeometry(H*0.8,H), new THREE.MeshBasicMaterial({map:this._swTex||null, color:this._swTex?0xffffff:0x48e8e0,
      transparent:true, opacity:.95, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending}));
    m.geometry.translate(0,H/2,0); m.userData.noOutline=true; return m;
  },
  /* 두 번째 문지기의 쇠창살 — 그림자가 짙어지다가, 가까워지면 위에서 쾅 떨어진다. 떨어진 뒤에만 막는다 */
  addBars(lane, z){
    const g=new THREE.Group(), w=CFG.LANE_W;
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(w*0.95,1.2), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0, depthWrite:false}));
    sh.rotation.x=-Math.PI/2; sh.position.y=.06; sh.userData.noOutline=true; g.add(sh);
    let bars;
    if(TrapArt.has("boss-gate-bars")){ const tx=TrapArt.tex["boss-gate-bars"], im=tx.image, r=(im&&im.width)? im.height/im.width : 1.33, Wd=w*0.98, Hd=Math.min(Wd*r, 4.0);   // 너무 길면 문 글씨를 가린다 — 높이 4.0까지
      const geo=new THREE.PlaneGeometry(Wd,Hd); geo.translate(0,Hd/2-0.22,0);          // 창끝이 바닥에 살짝 박힌다
      bars=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:.05, side:THREE.DoubleSide})); bars.userData.noOutline=true; }
    else { bars=new THREE.Group(); const iron=MAT(0x2c2f48,.5);
      for(let i=0;i<5;i++){ const b=new THREE.Mesh(new THREE.BoxGeometry(0.12,3.2,0.12), iron); b.position.set((i-2)*w*0.2,1.6,0); bars.add(b);
        const tip=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.35,4), MAT(0x48e8e0,.4)); tip.position.set((i-2)*w*0.2,-0.05,0); tip.rotation.x=Math.PI; bars.add(tip); }
      [0.8,2.5].forEach(y=>{ const h=new THREE.Mesh(new THREE.BoxGeometry(w*0.9,0.14,0.14), iron); h.position.y=y; bars.add(h); }); }
    bars.position.y=7; bars.visible=false; g.add(bars);
    g.position.set(laneX(lane,G.lanes),0,z); scene.add(g);
    g.userData.bars={state:0, t:0, sh, bars};
    this.list.push({type:"bars", lane, tile:null, mesh:g, z, len:1.3, done:false, boss:true});
  },
  /* 수정 가시 (보스 — 창 내리찍기) — 바닥이 갈라지며 빛나다가, 가까워지면 가시가 솟는다. 솟은 뒤에만 부딪힌다 */
  addSpike(lane, z){
    const g=new THREE.Group(), w=CFG.LANE_W;
    let crack=null;
    const dk = (zone().ch && TrapArt.has("crack-castle")) ? "crack-castle" : "crumble-night";   // 2장은 성 바닥 금
    if(TrapArt.has(dk)){ TrapArt.floorDecal(g, dk, w*0.95, 3.2, null); crack=g.userData.decal; }
    else { crack=new THREE.Mesh(new THREE.PlaneGeometry(w*0.9,3), new THREE.MeshBasicMaterial({color:0x6a4bb0, transparent:true, depthWrite:false}));
      crack.rotation.x=-Math.PI/2; crack.position.y=.05; g.add(crack); }
    crack.material.transparent=true; crack.material.opacity=0; crack.userData.noOutline=true;
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(w*1.15,3.6), new THREE.MeshBasicMaterial({map:this._glowTex("white")||null,
      color:(zone().art==="hall" ? 0xffa53a : 0xd06cff), transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending}));   // 회랑은 어두운 보라 바닥이라 금빛으로
    glow.rotation.x=-Math.PI/2; glow.position.y=.08; glow.userData.noOutline=true; g.add(glow);
    let sp;
    if(TrapArt.has("boss-spike")){
      const tx=TrapArt.tex["boss-spike"], im=tx.image, r=(im&&im.width)? im.height/im.width : 0.71, W=w*1.1, H=W*r;
      const geo=new THREE.PlaneGeometry(W,H); geo.translate(0,H/2-0.15,0);
      sp=new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:.05, side:THREE.DoubleSide}));
    } else { sp=new THREE.Mesh(new THREE.ConeGeometry(w*0.3,2.2,5), MAT(0x9a6ae0,.5)); sp.geometry.translate(0,1.1,0); }
    sp.userData.noOutline=true; sp.visible=false; sp.scale.set(1,0.01,1); g.add(sp);
    g.position.set(laneX(lane,G.lanes),0,z); scene.add(g);
    g.userData.spike={state:0, t:0, crack, glow, sp, warned:false};
    this.list.push({type:"spike", lane, tile:null, mesh:g, z, len:2.2, done:false, boss:true});
  },
  /* 별똥별 (밤하늘) — 바닥 표적이 밝아지다가, 가까워지면 떨어져 수정 바위가 된다. 떨어진 뒤에만 부딪힌다 */
  /* 3장 왕궁 회랑 — 기사 돌진: 길 가장자리에 나타나 눈이 빛나고(바닥 줄이 가는 쪽으로 차오름) → 길 전체를 가로질러 반대편 끝까지 달린다.
     그 줄이 플레이어에게 닿을 때 기사가 있는 칸만 위험하다. 이미 지나간 줄, 아직 안 온 줄은 안전 (건널목처럼).
     target = 줄이 닿을 때 기사가 있을 칸. 거기에 맞춰 출발 시각을 정한다 */
  KNIGHT:{ normal:{run:1.1, tele:1.0, win:[0.5,0.8]}, hard:{run:0.9, tele:0.85, win:[0.4,0.7]}, extreme:{run:0.75, tele:0.75, win:[0.35,0.6]} },   // win = 앞 문 뒤 · 다음 문 앞 비우는 시간
  knightTimes(){ const k=this.KNIGHT[G.diff]||this.KNIGHT.normal; return k; },
  addKnight(z, dir, target){
    const n=G.lanes, roadW=CFG.LANE_W*n, W=CFG.LANE_W*2.0, H=W*576/1024;
    const g=new THREE.Group(), tex=TrapArt.tex["knight-hall"];
    const sx=-dir*(roadW/2+W*0.32), ex=dir*(roadW/2+W*0.62);         // 출발 · 도착 (길 밖)
    const geo=new THREE.PlaneGeometry(W,H); geo.translate(-dir*W*0.06, H/2, 0);
    if(tex){ const uv=geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,(uv.getX(i)+(dir>0?0:1))/2); }
    const body=new THREE.Mesh(geo, tex ? new THREE.MeshBasicMaterial({map:tex, transparent:true, alphaTest:.12, side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())})
                                        : MAT(0x3a3450,.6));
    body.userData.noOutline=true; body.visible=false; body.position.x=sx; g.add(body);
    const ghosts=[];
    for(let i=0;i<3;i++){                                             // 보라 잔상
      const m=new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:tex||null, color:0xa070ff, transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending}));
      m.userData.noOutline=true; m.visible=false; m.position.set(sx,0,-0.05-i*0.04); g.add(m); ghosts.push(m); }
    const glow=this._glowTex("white");
    const eye=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.3), new THREE.MeshBasicMaterial({map:glow||null, color:0xc9a0ff, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending}));
    eye.userData.noOutline=true; eye.position.set(sx+dir*W*0.17, H*0.8, 0.1); g.add(eye);
    const lgeo=new THREE.PlaneGeometry(roadW,0.7); lgeo.translate(roadW/2,0,0);   // 바닥 줄 — 가는 쪽으로 차오른다
    const line=new THREE.Mesh(lgeo, new THREE.MeshBasicMaterial({color:0x9a6bff, transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending}));
    line.rotation.x=-Math.PI/2; line.position.set(-dir*roadW/2, .07, 0); line.scale.x=dir*0.001; line.userData.noOutline=true; g.add(line);
    const tx=laneX(target,n), frac=Math.max(0.05, Math.min(0.95, (tx-sx)/(ex-sx)));
    const T=this.knightTimes();
    g.position.set(0,0,z);
    g.userData.knight={state:0, t:0, dir, sx, ex, kx:sx, body, ghosts, eye, line, W, H, run:T.run, tele:T.tele, tRun:T.run*frac, v:(ex-sx)/T.run, trail:[]};
    scene.add(g);
    this.list.push({type:"knight", lane:laneOfX(sx,n), tile:null, mesh:g, z, len:1.4, done:false, kx:sx, target});
  },
  addMeteor(lane, z, style){
    const chand = style==="chandelier" && TrapArt.has("chandelier-hall");   // 3장 — 떨어지는 수정 샹들리에 (그림 없으면 돌)
    const rubble = style==="rubble" || style==="chandelier";  // 2장 — 무너지는 성벽 돌
    const g=new THREE.Group(), glow=this._glowTex("white"), jet=this._glowTex("jet");
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(CFG.LANE_W*1.1, CFG.LANE_W*1.1), new THREE.MeshBasicMaterial({map:glow||null,
      color:0xb48cff, transparent:true, opacity:0, depthWrite:false, blending:THREE.AdditiveBlending}));
    ring.rotation.x=-Math.PI/2; ring.position.y=.09; ring.userData.noOutline=true; g.add(ring);
    const star=new THREE.Mesh(new THREE.PlaneGeometry(2.2,2.2), new THREE.MeshBasicMaterial({map:glow||null, color:0xeadcff,
      transparent:true, depthWrite:false, blending:THREE.AdditiveBlending}));
    star.visible=false; star.userData.noOutline=true; g.add(star);
    const trail=new THREE.Mesh(new THREE.PlaneGeometry(1.1,6), new THREE.MeshBasicMaterial({map:jet||null, color:0xc9b0ff,
      transparent:true, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending}));
    trail.visible=false; trail.userData.noOutline=true; g.add(trail);
    let rock=null;
    if(rubble){ ring.material.color.setHex(0x1a1426); ring.material.blending=THREE.NormalBlending; star.scale.setScalar(0.001); }   // 표적 대신 짙어지는 그림자
    if(chand){ ring.material.color.setHex(0xffb24a); ring.material.blending=THREE.AdditiveBlending; }   // 회랑은 바닥이 어두워 그림자 대신 촛불 빛이 모인다
    let warn=null;
    if(rubble && !chand){                                    // 2장 바닥도 어두워 그림자만으로는 안 보였다 — 그림자 둘레에 빛나는 경고 고리
      warn=new THREE.Mesh(new THREE.RingGeometry(CFG.LANE_W*0.40, CFG.LANE_W*0.50, 40), new THREE.MeshBasicMaterial({color:0xff9a4a,
        transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending}));
      warn.rotation.x=-Math.PI/2; warn.position.y=.1; warn.userData.noOutline=true; g.add(warn);
    }
    if(chand){                                               // 떨어진 자리 — 부서진 샹들리에 (납작하게 기울어 누움)
      const r=CFG.LANE_W*0.56, geo=new THREE.PlaneGeometry(r*2,r*2); geo.translate(0,r*0.62,0);
      rock=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TrapArt.tex["chandelier-hall"], transparent:true, alphaTest:.06, side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())}));
      rock.scale.y=0.62; rock.rotation.z=0.14;
    } else
    if(rubble && TrapArt.has("rock-castle")){                // 떨어진 자리 — 돌무더기
      const r=CFG.LANE_W*0.44, geo=new THREE.PlaneGeometry(r*2,r*2); geo.translate(0,r*0.9,0);
      rock=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TrapArt.tex["rock-castle"], transparent:true, alphaTest:.06, side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())}));
    } else
    if(TrapArt.has("rocks")){                                // 떨어진 자리 — 보라 수정 바위
      const r=CFG.LANE_W*0.4, geo=new THREE.PlaneGeometry(r*2,r*2); geo.translate(0,r,0);
      const uv=geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,(4+uv.getX(i))/5);
      rock=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TrapArt.tex["rocks"], transparent:true, alphaTest:.06, side:THREE.DoubleSide}));
    } else rock=new THREE.Mesh(new THREE.IcosahedronGeometry(CFG.LANE_W*0.36,0), MAT(0x6a4bb0,.6));
    rock.visible=false; rock.userData.noOutline=true; g.add(rock);
    let art=null;                                          // 크리스털 별똥별 그림 — 덩어리가 아래, 꼬리가 위
    if(chand){ art=new THREE.Group(); const r=CFG.LANE_W*0.56, geo=new THREE.PlaneGeometry(r*2,r*2); geo.translate(0,r*0.2,0);
      const fall=new THREE.Mesh(geo, rock.material); fall.userData.noOutline=true; art.add(fall); art.visible=false; g.add(art); }   // 매달린 모습 그대로 떨어진다
    else if(rubble){ art=new THREE.Group(); const fall=rock.clone(); fall.visible=true; fall.rotation.z=0.6; art.add(fall); art.visible=false; g.add(art); }   // 같은 돌이 위에서 떨어진다
    else if(TrapArt.has("geyser-night")){
      const tx=TrapArt.tex["geyser-night"], im=tx.image, asp=(im&&im.height)? im.width/im.height : 1/3;
      const H=5.4, W=H*asp, geo=new THREE.PlaneGeometry(W,H); geo.translate(0, H/2 - H*0.14, 0);   // 덩어리 가운데가 기준점
      art=new THREE.Group();
      const pl=new THREE.Mesh(geo, new THREE.MeshBasicMaterial({map:tx, transparent:true, alphaTest:.02, depthWrite:false, side:THREE.DoubleSide}));
      pl.userData.noOutline=true; art.add(pl); art.visible=false; g.add(art);
      star.scale.setScalar(0.8);                             // 빛은 덩어리 뒤 후광으로만
    }
    g.position.set(laneX(lane,G.lanes),0,z);
    g.userData.meteor={state:0, t:0, ring, star, trail, rock, art, sx: rubble ? 0 : (Math.random()<.5?-1:1)*4, rubble, chand, warn};
    scene.add(g);
    this.list.push({type:"meteor", lane, tile:null, mesh:g, z, len:1.8, done:false, rubble, chand:style==="chandelier"});
  },
  /* 해바라기 — 두 줄 경계에 서서 꽃머리를 좌우로 천천히 돌린다 (양 끝에서 잠깐 멈춘다) */
  addFlower(a, b, z){
    const g=new THREE.Group(), xb=(laneX(a,G.lanes)+laneX(b,G.lanes))/2, Hf=3.0;   // 꽃머리 중심 높이
    const pivot=new THREE.Group(); g.add(pivot);
    if(TrapArt.has("sunflower")){
      const im=TrapArt.tex["sunflower"].image, r=(im&&im.width)? im.width/im.height : 0.55;
      const H2=Hf/0.73, W2=H2*r, geo=new THREE.PlaneGeometry(W2,H2); geo.translate(0,H2/2,0);   // 그림에서 꽃머리는 73% 높이
      const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TrapArt.tex["sunflower"], transparent:true, alphaTest:.06,
        side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())}));
      m.userData.noOutline=true; pivot.add(m);
    } else {                                                        // 그림이 오기 전 임시 모양
      const st=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,Hf,6), MAT(0x4f9a3a,.8)); st.position.y=Hf/2; pivot.add(st);
      const hd=new THREE.Mesh(new THREE.CircleGeometry(1.0,20), new THREE.MeshBasicMaterial({color:0xffc933, side:THREE.DoubleSide}));
      hd.position.y=Hf; pivot.add(hd);
      const cn=new THREE.Mesh(new THREE.CircleGeometry(.5,16), new THREE.MeshBasicMaterial({color:0x6b3e1a, side:THREE.DoubleSide}));
      cn.position.set(0,Hf,.02); pivot.add(cn);
      [-1,1].forEach(sx=>{ const lf=new THREE.Mesh(new THREE.CircleGeometry(.4,10), MAT(0x5fb040,.8)); lf.scale.set(1.4,.6,1); lf.position.set(sx*.4,Hf*0.45,0); pivot.add(lf); });
    }
    const sh=new THREE.Mesh(new THREE.CircleGeometry(CFG.LANE_W*0.35,16), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.24, depthWrite:false}));
    sh.rotation.x=-Math.PI/2; sh.position.y=.04; sh.scale.y=.5; g.add(sh);
    g.position.set(xb,0,z);
    const A=Math.asin(Math.min(0.95,(CFG.LANE_W*0.5)/Hf));
    g.userData.flower={pivot, sh, t:Math.random()*6.28, A, Hf, xb, w:2*Math.PI/2.6};
    scene.add(g);
    this.list.push({type:"flower", lane:a, tile:null, mesh:g, z, len:1.6, done:false, headX:xb});
  },
  /* 쓰러지는 나무 — 길 가장자리에 서 있다가 흔들린 뒤 길 쪽으로 쓰러진다 */
  addTree(lanes, left, z, kind){
    const statue = kind==="statue" && TrapArt.has("statue-castle");   // 2장 광장 — 쓰러지는 왕의 석상
    const n=G.lanes, k=lanes.length, span=k*CFG.LANE_W;
    const baseX = left ? laneX(0,n)-CFG.LANE_W*0.5-0.25 : laneX(n-1,n)+CFG.LANE_W*0.5+0.25;
    const g=new THREE.Group(), pivot=new THREE.Group(); g.add(pivot);
    const H=span*1.08, Wd=H*0.5;
    if(statue){
      const im=TrapArt.tex["statue-castle"].image, r=(im&&im.height)? im.width/im.height : 0.6, W3=H*r;
      const geo=new THREE.PlaneGeometry(W3,H); geo.translate(0,H/2,0);
      const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TrapArt.tex["statue-castle"], transparent:true, alphaTest:.06,
        side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())}));
      m.userData.noOutline=true; pivot.add(m);
    } else
    if(TrapArt.has("props-meadow")){
      const geo=new THREE.PlaneGeometry(Wd,H); geo.translate(0,H/2,0);
      const uv=geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,(0+uv.getX(i))/4);   // 키 큰 소나무 칸
      const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:TrapArt.tex["props-meadow"], transparent:true, alphaTest:.06,
        side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())}));
      m.userData.noOutline=true; pivot.add(m);
    } else {
      const tr=new THREE.Mesh(new THREE.CylinderGeometry(.25,.35,H*0.35,8), MAT(0x6b4424,.8)); tr.position.y=H*0.175; pivot.add(tr);
      const cr=new THREE.Mesh(new THREE.ConeGeometry(Wd*0.45,H*0.7,8), MAT(0x2f7a3a,.8)); cr.position.y=H*0.62; pivot.add(cr);
    }
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0, depthWrite:false}));
    sh.rotation.x=-Math.PI/2; sh.position.set((left?1:-1)*span/2, .04, 0); sh.scale.set(span, CFG.LANE_W*0.5, 1); g.add(sh);
    g.position.set(baseX,0,z);
    g.userData.tree={pivot, sh, left, state:0, t:0, lanes, statue};
    scene.add(g);
    this.list.push({type:"tree", lane:lanes[0], tile:null, mesh:g, z, len:1.8, done:false, statueFall:statue});
  },
  /* 벌떼 — 길가에서 날아와 내 줄을 천천히 따라온다. 부딪히기 0.45초 전부터는 방향을 고정 */
  addSwarm(z){
    const g=new THREE.Group(), n=7, half=CFG.LANE_W*G.lanes/2;
    const art=TrapArt.has("bee");
    let matA=null, matB=null;
    if(art){
      const mk=off=>{ const t=TrapArt.tex["bee"].clone(); t.needsUpdate=true; t.repeat.set(0.5,1); t.offset.set(off,0);
        return new THREE.MeshBasicMaterial({map:t, transparent:true, alphaTest:.06, side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())}); };
      matA=mk(0); matB=mk(0.5);
    }
    const bees=[];
    for(let i=0;i<n;i++){
      let m;
      if(art){ const sz=CFG.LANE_W*(0.30+Math.random()*0.10); m=new THREE.Mesh(new THREE.PlaneGeometry(sz,sz), matA); }
      else { m=new THREE.Mesh(new THREE.SphereGeometry(0.16,8,6), new THREE.MeshBasicMaterial({color:0xffcc33})); }
      m.userData.noOutline=true;
      m.userData.orb={r:0.25+Math.random()*0.6, sp:2.2+Math.random()*2.2, ph:Math.random()*6.28, y:0.9+Math.random()*0.9, bob:Math.random()*6.28};
      g.add(m); bees.push(m);
    }
    const sh=new THREE.Mesh(new THREE.CircleGeometry(CFG.LANE_W*0.38,16),
      new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.22, depthWrite:false}));
    sh.rotation.x=-Math.PI/2; sh.position.y=.04; sh.scale.y=.6; sh.userData.noOutline=true; g.add(sh);
    const side=Math.random()<.5 ? -1 : 1;
    g.position.set(side*(half-CFG.LANE_W*0.2), 0, z);          // 트랙 가장자리 풀숲에서 시작
    g.userData.swarm={bees, matA, matB, t:0, buzz:0, lock:false, vx:0, x:g.position.x};   // 줄이 없으니 위치를 따로 기억
    scene.add(g);
    this.list.push({type:"swarm", lane:-1, tile:null, mesh:g, z, len:1.7, done:false});
  },
  /* 얼음덩이 — 두 칸을 천천히 미끄러져 오간다 */
  addChunk(lane, z, other){
    const g=makeIceChunk(), n=G.lanes;
    const x1=laneX(lane,n), x2= other>=0 ? laneX(other,n) : x1;
    g.userData.patrol={mid:(x1+x2)/2, half: other>=0 ? Math.abs(x2-x1)/2 : CFG.LANE_W*0.2, sp:0.85+Math.random()*0.35};
    g.userData.chunk={t:Math.random()*6.28};
    g.position.set(g.userData.patrol.mid+Math.sin(g.userData.chunk.t)*g.userData.patrol.half, 0, z);
    scene.add(g);
    this.list.push({type:"block", lane, tile:null, mesh:g, z, len:1.9, done:false});
  },
  /* 부드러운 빛 — 단색 도형 대신 번지는 빛으로 (바닥 그림과 어울리게) */
  _glowTex(kind){
    this._gt=this._gt||{};
    if(this._gt[kind]!==undefined) return this._gt[kind];
    let tex=null;
    try{
      const c=document.createElement("canvas"), W=kind==="jet"?64:128, H=kind==="jet"?256:128;
      c.width=W; c.height=H; const x=c.getContext && c.getContext("2d");
      if(x){
        if(kind==="jet"){                            // 아래는 하얗게 뜨겁고 위로 갈수록 주황 → 사라짐
          const g=x.createLinearGradient(0,H,0,0);
          g.addColorStop(0,"rgba(255,244,200,1)"); g.addColorStop(0.25,"rgba(255,170,60,0.95)");
          g.addColorStop(0.7,"rgba(240,80,20,0.55)"); g.addColorStop(1,"rgba(200,40,10,0)");
          x.fillStyle=g; x.fillRect(0,0,W,H);
          const m=x.createLinearGradient(0,0,W,0);   // 좌우 가장자리는 흐리게
          m.addColorStop(0,"rgba(0,0,0,1)"); m.addColorStop(0.5,"rgba(0,0,0,0)"); m.addColorStop(1,"rgba(0,0,0,1)");
          x.globalCompositeOperation="destination-out"; x.fillStyle=m; x.fillRect(0,0,W,H);
        } else if(kind==="white"){                   // 흰 빛 — 색을 입혀 쓴다
          const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);
          g.addColorStop(0,"rgba(255,255,255,1)"); g.addColorStop(0.35,"rgba(255,255,255,0.55)"); g.addColorStop(1,"rgba(255,255,255,0)");
          x.fillStyle=g; x.fillRect(0,0,W,H);
        } else {                                     // 바닥 경고 빛 — 가운데 밝고 바깥으로 번짐
          const g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);
          g.addColorStop(0,"rgba(255,220,120,0.95)"); g.addColorStop(0.45,"rgba(255,120,40,0.6)"); g.addColorStop(1,"rgba(255,60,10,0)");
          x.fillStyle=g; x.fillRect(0,0,W,H);
        }
        tex=new THREE.CanvasTexture(c);
      }
    }catch(e){ tex=null; }
    this._gt[kind]=tex; return tex;
  },
  /* 용암 분출 — 금이 쉬다가 → 빛나며 경고 → 솟는다 */
  addGeyser(lane, z){
    const g=new THREE.Group(), w=CFG.LANE_W*0.72, L=Math.min(Ground.len*0.8, 3.2);
    if(TrapArt.has("lava-pit")) TrapArt.floorDecal(g, "lava-pit", w, L, null);
    else { const m=new THREE.Mesh(new THREE.CircleGeometry(w*0.45,20), new THREE.MeshBasicMaterial({color:0xff6a1a}));
      m.rotation.x=-Math.PI/2; m.position.y=0.06; g.add(m); g.userData.decal=m; }
    const glow=this._glowTex("glow"), jet=this._glowTex("jet");
    let ring, col;
    if(glow && jet){                                  // 번지는 빛 (더하기 섞기)
      ring=new THREE.Mesh(new THREE.PlaneGeometry(w*1.5,w*1.5), new THREE.MeshBasicMaterial({map:glow, transparent:true,
        opacity:0, depthWrite:false, blending:THREE.AdditiveBlending}));
      ring.rotation.x=-Math.PI/2; ring.position.y=0.09; g.add(ring);
      col=new THREE.Group();
      [0, Math.PI/2].forEach(r=>{                     // 엇갈린 두 장 — 어느 쪽에서 봐도 기둥
        const pl=new THREE.Mesh(new THREE.PlaneGeometry(w*0.9,4.8), new THREE.MeshBasicMaterial({map:jet, transparent:true,
          depthWrite:false, side:THREE.DoubleSide, blending:THREE.AdditiveBlending}));
        pl.position.y=2.4; pl.rotation.y=r; pl.userData.noOutline=true; col.add(pl);
      });
      col.visible=false; g.add(col);
    } else {                                          // 캔버스를 못 쓰면 예전 모양
      ring=new THREE.Mesh(new THREE.RingGeometry(w*0.42,w*0.55,28),
        new THREE.MeshBasicMaterial({color:0xffc04a, transparent:true, opacity:0, depthWrite:false}));
      ring.rotation.x=-Math.PI/2; ring.position.y=0.08; g.add(ring);
      col=new THREE.Mesh(new THREE.CylinderGeometry(w*0.28, w*0.42, 4.6, 14, 1, true),
        new THREE.MeshBasicMaterial({color:0xff7a2a, transparent:true, opacity:0.88, side:THREE.DoubleSide, depthWrite:false}));
      col.position.y=2.3; col.visible=false; g.add(col);
    }
    g.position.set(laneX(lane,G.lanes),0,z);
    g.userData.geo={t:Math.random()*3.2, rest:1.6, warn:0.9, act:0.7, ring, col, on:false, puffT:0};
    scene.add(g);
    this.list.push({type:"geyser", lane, tile:null, mesh:g, z, len:1.9, done:false});
  },
  addHole(lane, z){
    // 그 자리의 바닥 타일을 숨겨서 진짜 구멍을 만든다
    let tile=null, bd=1e9;
    for(let i=0;i<Ground.tiles.length;i++){
      const t=Ground.tiles[i];
      if(t.lane!==lane || t.hidden || t.fall) continue;
      const d=Math.abs(t.logicZ - z);
      if(d<bd){ bd=d; tile=t; }
    }
    if(!tile) return;
    tile.hidden=true; tile.mesh.visible=false;
    const mesh=makeHoleRim();
    if(mesh.userData.decal) tile.mesh.visible=true;   // 그림 구멍은 바닥 위에 붙여 경계가 안 생기게
    mesh.position.set(laneX(lane,G.lanes),0,tile.logicZ);
    scene.add(mesh);
    this.list.push({type:"hole", lane, tile, mesh, len:Ground.len-1.6, done:false});
  },
  addBlock(lane, z){
    const mesh=makeBlock();
    if(!mesh.userData.sprite) stylize(mesh, 1.06);
    mesh.position.set(laneX(lane,G.lanes),0,z);
    if(mesh.userData.sala){                         // 순찰 범위 — 정답 길을 뺀 이웃 두 칸
      const ans=this._ans, n=G.lanes;
      let other = -1;
      const av=(this._avoid!=null) ? this._avoid : -1;
      if(lane+1<n && lane+1!==ans && lane+1!==av) other=lane+1;
      else if(lane-1>=0 && lane-1!==ans && lane-1!==av) other=lane-1;
      const x1=laneX(lane,n), x2= other>=0 ? laneX(other,n) : x1;
      mesh.userData.patrol={mid:(x1+x2)/2, half: other>=0 ? Math.abs(x2-x1)/2 : CFG.LANE_W*0.22,
                            sp: 1.1+Math.random()*0.5};
      const pt=mesh.userData.patrol;               // 처음부터 순찰 경로 위에 둔다 (순간이동 방지)
      mesh.position.x = pt.mid + Math.sin(mesh.userData.sala.t)*pt.half;
      mesh.userData.placedX = true;
    }
    if(!mesh.userData.placedX) mesh.position.set(laneX(lane,G.lanes),0,z);
    else mesh.position.z = z;
    scene.add(mesh);
    this.list.push({type:"block", lane, tile:null, mesh, z:z, len:1.8, done:false});
  },
  update(dt, speed){
    const back = camera.position.z + 3;
    P.onIce = false; P.onPuddle = false; P.onCrumble = false;
    for(let i=this.list.length-1;i>=0;i--){
      const h=this.list[i];
      let z;
      if(h.mesh.userData.decalSpin && h.mesh.userData.decal){   // 그림 유사 — 천천히 돈다
        h.mesh.userData.decal.rotation.z += h.mesh.userData.decalSpin*dt;
      }
      if(h.mesh.userData.decalGlow && h.mesh.userData.decal){   // 용암 구덩이 — 숨 쉬듯 밝아진다
        const k=0.82+Math.sin(performance.now()*0.003 + h.z)*0.18;
        h.mesh.userData.decal.material.color.setRGB(k,k,k);
      }
      if(h.mesh.userData.spin){                        // 유사 — 소용돌이와 모래알
        const q=h.mesh.userData.quick;
        if(q){
          q.t += dt;
          q.arms.forEach(a=>{ a.rotation.y += a.userData.sp*dt; });
          q.grains.forEach(gr=>{
            const u=gr.userData;
            u.a += dt*(1.5 + (1-u.r/q.w)*2.4);          // 안쪽일수록 빠르게 돈다
            u.r -= dt*0.5;
            u.y -= dt*0.32;
            if(u.r < 0.14){ u.r = q.w*0.45; u.y = .14+Math.random()*.26; }
            gr.position.set(Math.cos(u.a)*u.r, u.y, Math.sin(u.a)*u.r*0.85);
          });
        }
      }
      if(h.tile){ z = h.tile.logicZ; h.mesh.visible = !h.tile.fall; }
      else { h.z += speed*dt; z = h.z; }
      h.mesh.position.z = z;
      if(!h._tip) TrapTip.check(h, z);
      if(h.mesh.userData.spr){                    // 비석이 캐릭터 옆을 지나 카메라 쪽으로 오면 흐려진다
        const d=z-P.z, o = d>-2 ? Math.max(0.28, 1-(d+2)/2.6) : 1;
        h.mesh.userData.spr.material.opacity=o;
      }
      if(h.type==="blink"){                         // 있다 → 깜빡 → 사라짐
        const b=h.mesh.userData.blink, per=b.on+b.warn+b.off; b.t=(b.t+dt)%per;
        const warn=b.t>=b.on && b.t<b.on+b.warn; b.gone=b.t>=b.on+b.warn;
        if(h.tile && !h.tile.fall){                   // 돌판: 있을 땐 제자리, 경고 땐 부르르, 사라질 땐 아래로 가라앉음
          const tm=h.tile.mesh, bx=laneX(h.tile.lane,G.lanes);
          if(!b.gone){ tm.visible=true; tm.position.y += (0-tm.position.y)*Math.min(1,dt*16);
            tm.position.x = bx + (warn ? (Math.random()-.5)*0.14 : 0); }
          else { tm.position.x=bx; tm.position.y = Math.max(-3, tm.position.y - dt*10); if(tm.position.y<-2.6) tm.visible=false; }
        }
        b.rim.material.opacity = b.gone ? 0.3 : (warn ? (Math.sin(b.t*30)>0 ? 0.55 : 0.2) : 0.1+0.06*Math.sin(b.t*3));
        if(!b.gone) h.done=false;
      }
      if(h.type==="knight"){                        // 기사 돌진 — 나타남 → 노려봄 → 가로질러 달림
        const u=h.mesh.userData.knight, sp8=Math.max(0.1, speed||G.groundSpeed||1), eta=(P.z-z)/sp8;
        u.t+=dt;
        if(u.state===0 && eta<=u.tRun+u.tele){ u.state=1; u.t=0; u.body.visible=true;
          try{ SFX.tone(70,.6,"sawtooth",.035,52); }catch(e){} }
        if(u.state===1){ const k=Math.min(1,u.t/0.25), c=Math.min(1,u.t/Math.max(0.2,u.tele));
          u.body.material.opacity=k; u.body.position.y=Math.abs(Math.sin(u.t*18))*0.06;          // 발을 구른다
          u.eye.material.opacity=(0.55+0.45*Math.sin(u.t*20))*k;
          u.line.material.opacity=0.22+0.3*c; u.line.scale.x=u.dir*Math.max(0.001,c);
          if(eta<=u.tRun){ u.state=2; u.t=0; u.body.position.y=0;
            try{ SFX.tone(260,.4,"sawtooth",.03,820); }catch(e){} } }
        if(u.state===2){
          u.kx+=u.dir*u.v*dt; h.kx=u.kx; h.lane=laneOfX(u.kx,G.lanes);
          u.body.position.x=u.kx; u.body.position.y=Math.abs(Math.sin(u.t*22))*0.12;
          u.body.material.opacity = (z-P.z)>1 ? Math.max(0.3, 1-(z-P.z-1)/2.5) : 1;    // 캐릭터 뒤(카메라 쪽)로 오면 흐리게
          u.eye.position.x=u.kx+u.dir*u.W*0.17; u.eye.material.opacity=0.9;
          u.trail.unshift(u.kx); if(u.trail.length>12) u.trail.length=12;
          u.ghosts.forEach((m,i)=>{ const tx=u.trail[Math.min(u.trail.length-1,(i+1)*3)]; m.visible=true; m.position.x=tx; m.material.opacity=0.34-i*0.1; });
          u.line.material.opacity=0.55;
          if((u.kx-u.ex)*u.dir>=0){ u.state=3; u.t=0; u.body.visible=false; u.eye.material.opacity=0; } }
        if(u.state===3){ u.line.material.opacity=Math.max(0,u.line.material.opacity-dt*1.5);
          u.ghosts.forEach(m=>{ m.material.opacity=Math.max(0,m.material.opacity-dt*1.2); }); }
        if(u.state===2 && !h.done && !G.falling && G.running && G.inv<=0 && !(G.passSafe>0) &&
           Math.abs(z-P.z)<h.len/2 && Math.abs(P.x-u.kx)<CFG.LANE_W*0.5){
          h.done=true;
          if(trapHurts(h)) trapHit(h);
          else { hitBlock(null); verdict("쾅!", "기사에게 부딪혔어요", COL.coral, "rgba(180,140,255,.22)"); }
        }
      }
      if(h.type==="meteor"){                        // 표적이 밝아지다 → 떨어져 → 수정 바위
        const m=h.mesh.userData.meteor, spd4=Math.max(0.1, speed||G.groundSpeed||1), tHit=(P.z-z)/spd4;
        if(m.state===0){ const k=Math.max(0,Math.min(1,(3.2-tHit)/1.6));
          if(m.chand){ m.ring.material.opacity=k*(0.6+0.3*Math.sin(tHit*14)); m.ring.scale.setScalar(0.5+0.6*k); }
          else if(m.rubble){ m.ring.material.opacity=k*0.7; m.ring.scale.setScalar(0.5+0.6*k);
            if(m.warn){ m.warn.material.opacity=k*(0.55+0.35*Math.sin(tHit*14)); m.warn.scale.setScalar(1.25-0.25*k); } if(k>0 && !m.dust){ m.dust=1; try{ puff(h.mesh.position.x,.3,z,0x8a7f72,4,1.5); }catch(e){} } }   // 그림자가 커지며 짙어진다
          else { m.ring.material.opacity=k*(0.55+0.35*Math.sin(tHit*14)); m.ring.scale.setScalar(1.2-0.35*k); }
          if(tHit<1.75){ if(h.boss) Boss.pose("attack",0.6); m.state=1; m.t=0; m.star.visible=true; m.trail.visible=!m.art; if(m.art) m.art.visible=true; } }
        if(m.state===1){ m.t+=dt; const e=Math.min(1,m.t/0.55);
          const y=16*(1-e), x=m.sx*(1-e);
          m.star.position.set(x,y+0.6,0); m.trail.position.set(x+m.sx*0.18,y+3.4,0); m.trail.rotation.z=Math.atan2(m.sx,16)*-1;
          if(m.art){ m.art.position.set(x,y+0.6,0.05); m.art.rotation.z=Math.atan2(m.sx,16)*-1; }
          m.ring.material.opacity=m.rubble?0.75:0.9; if(m.warn) m.warn.material.opacity=0.9;
          if(m.chand && m.art) m.art.rotation.z=Math.sin(m.t*9)*0.08;      // 샹들리에는 흔들리며 곧장 떨어진다
          else if(m.rubble && m.art) m.art.rotation.z=0.6+e*2.4;
          if(e>=1){ m.state=2; m.star.visible=false; m.trail.visible=false; if(m.art) m.art.visible=false; m.rock.visible=true;
            if(typeof burst==="function") try{ burst(h.mesh.position.x,.6,z,m.chand?0xc9a0ff:m.rubble?0x9a8f86:0xc9b0ff,m.chand?22:16); }catch(e){}
            if(m.chand) try{ SFX.tone(1320,.25,"triangle",.035,1760); SFX.tone(990,.3,"triangle",.03,1480); }catch(e){}   // 유리 깨지는 소리
            if(typeof puff==="function") try{ puff(h.mesh.position.x,.3,z,0x9a7ad8,10,3.5); }catch(e){}
            G.shake=Math.max(G.shake||0,.2); try{ SFX.tone(90,.2,"sine",.05); }catch(e){} } }
        if(m.state===2){ m.ring.material.opacity=Math.max(0,m.ring.material.opacity-dt*2); if(m.warn) m.warn.material.opacity=Math.max(0,m.warn.material.opacity-dt*3); }
      }
      if(h.type==="mace"){                           // 철퇴 — 진자처럼 흔들리며 다가온다
        const u=h.mesh.userData.mace, sp6=Math.max(0.1, speed||G.groundSpeed||1), tHit=(P.z-z)/sp6;
        u.t+=dt; const ph=(Math.sin(u.t*2*Math.PI/u.per)+1)/2, mx=u.x0+(u.x1-u.x0)*ph;
        u.ball.position.x=mx; u.ball.rotation.z=Math.cos(u.t*2*Math.PI/u.per)*0.18; u.ball.scale.x=0.85+0.15*Math.abs(Math.cos(u.t*2*Math.PI/u.per)); h.mx=mx;
        h.lane=laneOfX(mx,G.lanes);
        u.band.material.opacity=Math.max(0,Math.min(0.35,(4.5-tHit)/4));
        if(!u.posed && tHit<3.2 && Boss.active){ u.posed=true; Boss.pose("attack",0.8); Boss.swing((u.x0+u.x1)/2>=0?1:-1); }
      }
      if(h.type==="bars"){                           // 쇠창살 — 그림자 → 쾅 떨어짐
        const u=h.mesh.userData.bars, sp7=Math.max(0.1, speed||G.groundSpeed||1), tHit=(P.z-z)/sp7;
        if(u.state===0){ u.sh.material.opacity=Math.max(0,Math.min(0.5,(3.0-tHit)/2.2));
          if(tHit<2.3 && !u.raised){ u.raised=true; if(Boss.active) Boss.raise(); }                 // 방패를 치켜든다
          if(tHit<1.7){ u.state=1; u.t=0; u.bars.visible=true; if(Boss.active){ Boss.pose("slam",0.45); Boss.shieldSlam(); } } }
        if(u.state===1){ u.t+=dt; const e=Math.min(1,u.t/0.18); u.bars.position.y=7*(1-e*e);
          if(e>=1){ u.state=2; G.shake=Math.max(G.shake||0,.3); try{ SFX.tone(80,.25,"square",.05,45); puff(h.mesh.position.x,.3,z,0x6a6e88,8,4); }catch(e){} } }
      }
      if(h.statueBody){                             // 석상 기사 — 눈이 빛나며 창을 들었다가 옆 줄을 찍는다
        const st=h.mesh.userData.statue, per=st.rest+st.warn+st.act; st.t=(st.t+dt)%per;
        const warn=st.t>=st.rest && st.t<st.rest+st.warn, on=st.t>=st.rest+st.warn, k=warn?(st.t-st.rest)/st.warn:0;
        st.eye.material.opacity = warn ? 0.35+0.6*k : (on?0.9:0.22);
        st.spear.rotation.z = st.dir*(warn ? -0.25-0.9*k : (on ? 0.55 : -0.25));       // 들었다가 → 옆으로 내리찍기
        if(st.body) st.body.rotation.z = st.dir*(warn ? 0.06*k : (on ? -0.09 : 0));   // 그림 석상: 뒤로 젖혔다가 옆으로 기울며 찍기
        if(st.strike){
          st.strike.crack.material.opacity = warn ? 0.2+0.7*k*(0.6+0.4*Math.sin(st.t*30)) : (on?0.95:0.15);
          st.strike.sp.visible=on; if(on){ const e=(st.t-st.rest-st.warn)/st.act; st.strike.sp.scale.y=Math.min(1,e*6)*(1-Math.max(0,e-0.8)*3); }
        }
        if(on && !st.on){ st.on=true; G.shake=Math.max(G.shake||0,.12); try{ SFX.tone(80,.18,"square",.04,50); }catch(e){} }
        if(!on) st.on=false;
      }
      if(h.type==="statue"){ const st=h.mesh.userData.statueStrike; if(!st.on) h.done=false; }   // 다음 찍기 때 다시 맞을 수 있다
      if(h.type==="spike"){                          // 갈라짐 예고 → 가시가 솟음 → 막힘
        const u=h.mesh.userData.spike, sp5=Math.max(0.1, speed||G.groundSpeed||1), tHit=(P.z-z)/sp5;
        if(u.state===0 && h.wall && !u.forceRise){       // 보스 가시 벽 — 창을 들어 올리는 동안 모든 줄이 갈라지며 빛난다
          const sq=Boss.seq, live=sq && sq.s && sq.s.q===h.slamQ, k=live ? Math.min(1,sq.t/0.6) : 0;
          u.crack.material.opacity=k; u.glow.material.opacity=k*(0.3+0.3*Math.max(0,Math.sin(sq?sq.t*20:0)));
          if(tHit<1.2 && !h.done){ h.done=true; h.mesh.visible=false; }   // 내리찍기가 끝내 없었으면 솟지 않는다
        }
        else if(u.state===0){ const k=Math.max(0,Math.min(1,(3.0-tHit)/1.2));
          u.crack.material.opacity=k; u.glow.material.opacity=k*(0.3+0.3*Math.max(0,Math.sin(tHit*16)));
          if(k>0 && !u.warned){ u.warned=true; }
          if(tHit<1.7 || u.forceRise){ u.state=1; u.t=0; u.sp.visible=true; if(Boss.active && !u.forceRise) Boss.pose("slam",0.45);
            G.shake=Math.max(G.shake||0,.3); try{ SFX.tone(70,.28,"square",.05,40); }catch(e){}
            try{ burst(h.mesh.position.x,.6,z,0xd06cff,14); puff(h.mesh.position.x,.3,z,0x5a5a8a,10,4); }catch(e){} } }
        if(u.state>=1){ u.t+=dt; const e=Math.min(1,u.t/0.16);
          u.sp.scale.set(1, e<1 ? e*1.15 : Math.max(1, 1.15-(u.t-0.16)*2), 1); if(e>=1) u.state=2;
          u.glow.material.opacity=Math.max(0,u.glow.material.opacity-dt*1.2); }
      }
      if(h.type==="flower"){
        const u=h.mesh.userData.flower; u.t+=dt;
        const a=u.A*Math.max(-1,Math.min(1,Math.sin(u.t*u.w)*1.6));    // 양 끝에서 잠깐 멈춘다
        u.pivot.rotation.z=a;
        h.headX = u.xb - Math.sin(a)*u.Hf;                                // 꽃머리가 있는 곳 = 막히는 곳
        u.sh.position.x = h.headX - u.xb;
      }
      if(h.type==="tree"){
        const u=h.mesh.userData.tree, spd3=Math.max(0.1, speed||G.groundSpeed||1), tHit=(P.z-z)/spd3;
        if(u.state===0 && tHit<2.9){ u.state=1; u.t=0; try{ SFX.tone(120,.25,"sawtooth",.02); }catch(e){} }   // 삐걱
        if(u.state===1){ u.t+=dt; u.pivot.rotation.z=(u.left?-1:1)*Math.sin(u.t*38)*0.05*Math.min(1,u.t*3);
          if(u.t>0.45){ u.state=2; u.t=0; } }
        if(u.state===2){ u.t+=dt; const e=Math.min(1,u.t/0.55), k3=e*e;             // 점점 빨리 쓰러진다
          u.pivot.rotation.z=(u.left?-1:1)*k3*Math.PI/2;
          u.pivot.scale.x = 1-0.45*k3;                                               // 누우면 납작하게
          u.sh.material.opacity=0.3*k3;
          if(e>=1){ u.state=3; if(typeof puff==="function") try{ puff(h.mesh.position.x+(u.left?1:-1)*CFG.LANE_W*u.lanes.length/2, .3, z, u.statue?0x8a8494:0x7a6a4a, u.statue?18:12, 3.2); }catch(e){}
            if(u.statue) try{ SFX.crash(); }catch(e){}
            G.shake=Math.max(G.shake||0,.25); } }
      }
      if(h.type==="swarm"){
        const u=h.mesh.userData.swarm, spd2=Math.max(0.1, speed||G.groundSpeed||1);
        u.t+=dt;
        const tHit=(P.z - z)/spd2;                               // 나에게 닿기까지 남은 시간
        if(tHit<0.45) u.lock=true;                                // 막판에는 방향 고정 — 비키면 피한다
        if(!u.lock){
          const dx=P.x - u.x, max=4.2;                           // 따라오는 속도 (좌우 이동의 약 1/4)
          u.vx += (Math.max(-max,Math.min(max,dx*1.4)) - u.vx)*Math.min(1,dt*3);
        } else u.vx *= Math.max(0,1-dt*6);
        u.x += u.vx*dt; h.mesh.position.x = u.x;
        const flap=Math.floor(u.t*24)%2;
        u.bees.forEach((b,i)=>{ const o=b.userData.orb, a=o.ph+u.t*o.sp;
          b.position.set(Math.cos(a)*o.r, o.y+Math.sin(u.t*5+o.bob)*0.12, Math.sin(a)*o.r*0.5);
          if(u.matA){ b.material = ((flap+i)%2) ? u.matB : u.matA; b.scale.x = (u.vx<-0.2) ? -1 : 1; } });
        if(tHit>0 && tHit<1.1){                                   // 가까우면 윙—
          u.buzz-=dt; if(u.buzz<=0){ u.buzz=0.13; try{ SFX.tone(210+Math.random()*40, .07, "sawtooth", .012*(1.2-tHit)); }catch(e){} }
        }
      }
      if(h.type==="geyser"){
        const q=h.mesh.userData.geo, per=q.rest+q.warn+q.act; q.t=(q.t+dt)%per;
        const warn=q.t>=q.rest && q.t<q.rest+q.warn, on=q.t>=q.rest+q.warn;
        const k=warn ? (q.t-q.rest)/q.warn : 0;
        q.ring.material.opacity = warn ? 0.25+0.7*k*(0.6+0.4*Math.sin(q.t*30)) : (on?0.9:0);
        if(h.mesh.userData.decal){ const sc=1+(warn?0.18*k:0)+(on?0.22:0); h.mesh.userData.decal.scale.set(sc,sc,sc); }
        q.col.visible=on; if(on){ const e=(q.t-q.rest-q.warn)/q.act; q.col.scale.y=Math.min(1,e*4)*(1-Math.max(0,e-0.8)*3); }
        if(on && !q.on){ q.on=true; if(typeof puff==="function") try{ puff(h.mesh.position.x,.4,z,0xff7a2a,10,4.5); }catch(e){} }
        if(!on){ q.on=false; h.done=false; }                   // 다음 분출 때 다시 맞을 수 있다
      }
      // 생겨날 때: 비석은 땅에서 솟고, 구멍은 벌어진다 (0.35초)
      if(h.emerge===undefined && (h.type==="block" || h.type==="hole")){
        h.emerge=0.35; h.baseY=h.mesh.position.y;
        if(typeof puff==="function") try{ puff(h.mesh.position.x, .3, z, h.type==="hole"?0x2a2238:0x9a8f7a, 8, 1.6); }catch(e){}
      }
      if(h.emerge>0){
        h.emerge=Math.max(0,h.emerge-dt);
        const k=1-h.emerge/0.35, e=1-Math.pow(1-k,3);                 // 끝에서 부드럽게 멈춤
        if(h.type==="block"){ h.mesh.position.y = h.baseY - (1-e)*2.2; }
        else { const sc=0.05+0.95*e; h.mesh.scale.set(sc,1,sc); }
      }
      if(h.type!=="swarm" && h.type!=="flower" && h.type!=="tree") h.mesh.position.x = (h.cx!==undefined) ? h.cx : laneX(h.lane, G.lanes);   // 구역형은 자기 중심에   // 벌떼·해바라기·나무는 자기 위치를 따로 가진다

      if(h.mesh.userData.chunk){                     // 얼음덩이 — 미끄러지듯 오간다
        const u=h.mesh.userData; u.chunk.t += dt*u.patrol.sp;
        h.mesh.position.x = u.patrol.mid + Math.sin(u.chunk.t)*u.patrol.half;
        h.mesh.rotation.z = Math.cos(u.chunk.t)*0.04;
        u.chunk.fx = (u.chunk.fx||0) - dt;                       // 미끄러질 때 바닥 눈가루
        if(u.chunk.fx<=0 && Math.abs(Math.cos(u.chunk.t))>0.5){
          u.chunk.fx=0.32;
          if(typeof puff==="function") try{ puff(h.mesh.position.x, .15, h.mesh.position.z, 0xe8faff, 3, 1.4); }catch(e){}
        }
      }
      else if(h.mesh.userData.patrol && h.mesh.userData.sala){   // 도롱뇽 — 좌우로 기어다닌다
        const u=h.mesh.userData, pt=u.patrol, sa=u.sala;
        sa.t += dt*pt.sp;
        const nx = pt.mid + Math.sin(sa.t)*pt.half;
        const dir = Math.cos(sa.t)>=0 ? 1 : -1;
        h.mesh.position.x = nx;
        h.mesh.rotation.y = dir>0 ? 0 : Math.PI;     // 가는 쪽을 바라본다
        sa.legs.forEach((l,i)=>{ l.rotation.z = Math.sin(sa.t*7 + i*1.6)*0.6; });
        sa.tail.rotation.y = Math.sin(sa.t*5)*0.45;
        sa.body.position.y = Math.abs(Math.sin(sa.t*7))*0.03;
        if(sa.art){                                  // 그림 — 2장 번갈아(걷기) · 살짝 출렁 · 발밑 불씨
          sa.tex.offset.x = (Math.floor(sa.t*7/Math.PI)%2) ? 0.5 : 0;
          sa.body.position.y = Math.abs(Math.sin(sa.t*7))*0.07;
          sa.body.scale.set(1+0.03*Math.sin(sa.t*14), 1-0.03*Math.sin(sa.t*14), 1);
          sa.glow.material.opacity = 0.35+0.15*Math.sin(sa.t*9);
          sa.fx=(sa.fx||0)-dt; if(sa.fx<=0){ sa.fx=0.18; try{ puff(h.mesh.position.x-dir*0.9, .12, h.mesh.position.z, 0xff7a2a, 2, 1.2); }catch(e){} }
        }
      }
      if(h.mesh.userData.knock > 0){               // 맞은 장애물의 반동
        const u=h.mesh.userData;
        u.knock = Math.max(0, u.knock - dt*2.2);
        h.mesh.rotation.z = u.dir * u.knock * 0.42;
        h.mesh.position.y = Math.sin(u.knock*3.14)*0.12;
      }
      if(h.type==="ice" || h.type==="puddle" || h.type==="crumble"){
        animateZone(h.mesh, dt);
        if(Math.abs(z-P.z) < h.len/2 && Math.abs(P.x-h.cx) < h.halfW){
          if(h.type==="ice") P.onIce = true;
          else if(h.type==="puddle") P.onPuddle = true;
          else P.onCrumble = true;
        }
      }
      else if(!h.done && !G.falling && G.running && G.inv<=0 && !(G.passSafe>0) && h.type!=="knight" &&
         (h.type!=="geyser" || h.mesh.userData.geo.on) &&
         (h.type!=="tree" || (h.mesh.userData.tree.state===3 && h.mesh.userData.tree.lanes.indexOf(G.lane)>=0)) &&
         (h.type!=="blink" || h.mesh.userData.blink.gone) &&
         (h.type!=="meteor" || h.mesh.userData.meteor.state===2) &&
         (h.type!=="spike" || h.mesh.userData.spike.state>=1) &&
         (h.type!=="statue" || h.mesh.userData.statueStrike.on) &&
         (h.type!=="bars" || h.mesh.userData.bars.state===2) &&
         Math.abs(z - P.z) < h.len/2 &&
         (h.type==="tree" || Math.abs(P.x - (h.type==="flower" ? h.headX : h.type==="mace" ? h.mx : (h.mesh.userData.patrol || h.type==="swarm") ? h.mesh.position.x : laneX(h.lane,G.lanes))) < CFG.LANE_W*0.38)){
        h.done = true;
        if(h.type==="hole" || h.type==="blink") hitHole();
        else if(h.type==="geyser"){ hitBlock(null); verdict("앗 뜨거!", "용암이 솟았어요", COL.coral, "rgba(255,122,102,.22)"); }
        else if(h.type==="swarm"){ hitBlock(null); verdict("앗 따가워!", "벌떼에 쏘였어요", COL.edge, "rgba(255,204,51,.22)"); }
        else if(h.type==="flower"){ hitBlock(null); verdict("앗!", "해바라기에 부딪혔어요", COL.edge, "rgba(255,204,51,.22)"); }
        else if(h.type==="tree"){ hitBlock(null); verdict("쿵!", h.statueFall ? "쓰러진 석상에 걸렸어요" : "쓰러진 나무에 걸렸어요", COL.coral, "rgba(255,122,102,.22)"); }
        else if(trapHurts(h)){ trapHit(h); }                                             // 예고하고 내리치는 함정 — 하트 하나 (보통부터)
        else if(h.type==="meteor"){ hitBlock(null); if(h.rubble) verdict("쿵!", "무너진 돌에 맞았어요", COL.coral, "rgba(255,122,102,.22)"); else verdict("쾅!", "별똥별이 떨어졌어요", COL.edge, "rgba(180,140,255,.22)"); }
        else if(h.type==="spike"){ hitBlock(null); verdict("쾅!", "수정 가시에 막혔어요", COL.edge, "rgba(180,140,255,.22)"); }
        else if(h.type==="statue"){ hitBlock(null); verdict("쾅!", "석상의 창에 막혔어요", COL.edge, "rgba(230,194,122,.22)"); }
        else if(h.type==="mace"){ hitBlock(null); verdict("쾅!", "방패 충격파에 맞았어요", COL.edge, "rgba(72,232,224,.22)"); }
        else if(h.type==="bars"){ hitBlock(null); verdict("쾅!", "쇠창살에 막혔어요", COL.edge, "rgba(72,232,224,.22)"); }
        else hitBlock(h);
      }
      if(z > back){ this.remove(i); }
    }
  },
  remove(i){
    { const sw=this.list[i] && this.list[i].mesh && this.list[i].mesh.userData.swarm; if(sw) [sw.matA,sw.matB].forEach(m=>{ if(m && m.map) m.map.dispose(); }); }
    const h=this.list[i];
    if(h.tile){ h.tile.hidden=false; h.tile.mesh.visible=true;
      if(h.type==="blink"){ h.tile.mesh.position.y=0; h.tile.mesh.position.x=laneX(h.tile.lane,G.lanes); } }
    scene.remove(h.mesh);
    h.mesh.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); });
    this.list.splice(i,1);
  },
  clear(){ for(let i=this.list.length-1;i>=0;i--) this.remove(i); if(typeof G!=="undefined"){ G.preHazQ=null; } try{ Loot.clearItems(); }catch(e){} },   // (v492) 별·상자도 함께
  /* 길 검사 — 한 문제 구간에 새로 놓인 함정(보스 공격 포함)으로 앞 문 → 정답 문 길이 막히면 하나씩 뺀다.
     보통(spawnFor)은 이런 검사가 없어서, 정답 줄 함정 + 옆 줄 함정 + 쇠창살·석상이 겹치면 지나갈 틈이 0.1초뿐인 문제가 생겼다 (v202 점검: 2·3장 보통 약 7%).
     한 칸 옮기는 시간은 어려움·극한 시간 줄 배치와 같은 "아이 반응 기준"(2.1배)으로 넉넉히 잡는다. 움직이는 함정(기사·방패 휘두르기·벌떼)과 구역(빙판·흔들다리)은 따지지 않는다 */
  ensurePath(newH, gateZ, ans, spd, slow){
    if(!newH || !newH.length || G.gentle) return 0;
    /* (v322) 보스 저주(좌우 느려짐)가 걸릴 문제 — 한 칸 옮기는 데 그만큼 더 걸린다고 보고 검사 (slow = 저주 배율, 지금 저주 중이어도) */
    try{ if(!(slow>0) && G.curseT>0) slow=CURSE_SLOW[G.diff]||0.6; }catch(e){}
    if(!(slow>0 && slow<1)) slow=1;
    spd=Math.max(0.1, spd||G.groundSpeed||10);
    let prevZ=(typeof P!=="undefined")?P.z:0, exitLane=G.lane;
    G.sets.forEach(st=>{ const z=st.group.position.z; if(z>gateZ+1 && z<prevZ){ prevZ=z; exitLane=st.q.answer; } });
    const n=G.lanes, tTotal=(prevZ-gateZ)/spd, SKIP={mace:1,knight:1,swarm:1,crumble:1,ice:1,puddle:1};
    const zOf=h=>h.tile?h.tile.logicZ:h.z;
    const lanesOf=h=>{ if(h.type==="tree"){ const u=h.mesh.userData.tree; return u?u.lanes:[h.lane]; }
      if(h.type==="flower") return [h.lane, Math.min(n-1,h.lane+1)];
      const pt=h.mesh && h.mesh.userData.patrol; if(pt){ const a=laneOfX(pt.mid-pt.half,n), b=laneOfX(pt.mid+pt.half,n), L=[]; for(let j=Math.min(a,b);j<=Math.max(a,b);j++) L.push(j); return L; }
      return [h.lane]; };
    const halfT=h=>{ const t=h.type; if(t==="hole"||t==="blink") return (Ground.len/2)/spd+0.12;
      if(t==="geyser"||t==="flower") return 0.40; if(t==="tree") return 0.35; if(t==="meteor") return 0.32;
      if(t==="block" && (h.statueBody || (h.mesh && h.mesh.userData.patrol))) return 0.45; return 0.30; };
    // 후보 묶음 — 석상 기사(몸 + 창 줄)는 함께 다룬다
    const live=newH.filter(h=>this.list.indexOf(h)>=0 && !SKIP[h.type] && !h.wall);
    const groups=[]; live.forEach(h=>{
      if(h.type==="statue"){ const g=groups.find(g=>g.hs[0].statueBody && Math.abs(zOf(g.hs[0])-zOf(h))<0.05); if(g){ g.hs.push(h); return; } }
      if(h.statueBody){ const g=groups.find(g=>g.hs[0].type==="statue" && Math.abs(zOf(g.hs[0])-zOf(h))<0.05); if(g){ g.hs.unshift(h); return; } }
      groups.push({hs:[h]}); });
    groups.forEach(g=>{ g.t=(prevZ-zOf(g.hs[0]))/spd; g.ht=Math.max(...g.hs.map(halfT)); g.lanes=[].concat(...g.hs.map(lanesOf));
      g.pri = g.hs[0].type==="bars" ? 3 : g.hs.some(h=>h.ansEarly) ? 2 : 1; });   // 먼저 빼는 순서: 보통 함정 → 정답 줄 함정 → 쇠창살
    const step=Math.max(0.28, 2.1*CFG.LANE_W/Math.max(6,CFG.MOVE_X))/slow;
    const ok=(G2)=>{ const blocked=(l,t)=>G2.some(g=>g.lanes.indexOf(l)>=0 && Math.abs(g.t-t)<g.ht);
      let cur=new Set([exitLane]);
      for(let t=0;t<tTotal;t+=step){ const nx=new Set(), t2=Math.min(tTotal,t+step);
        cur.forEach(l=>{ for(let d=-1;d<=1;d++){ const m=l+d; if(m<0||m>=n) continue;
          if(blocked(m,t2)||blocked(m,(t+t2)/2)||(d!==0&&blocked(l,(t+t2)/2))) continue; nx.add(m); } });
        if(!nx.size) return false; cur=nx; }
      return cur.has(ans); };
    let cur=groups.slice(), removed=0, guard=0;
    while(cur.length && !ok(cur) && guard++<14){
      const order=cur.slice().sort((a,b)=>a.pri-b.pri || b.t-a.t);
      let pick=order.find(g=>ok(cur.filter(x=>x!==g))) || order[0];       // 하나만 빼서 풀리면 그것, 아니면 가장 먼저 뺄 것
      cur=cur.filter(x=>x!==pick);
      pick.hs.forEach(h=>{ const i=this.list.indexOf(h); if(i>=0){ this.remove(i); removed++; } });
    }
    this.lastFix=removed; return removed;
  },
  /* 미끼 빈 줄 (v216) — 문 앞에서 "함정 없는 줄 = 정답 줄 하나뿐"이면 빈 줄만 보고 답을 맞힐 수 있다.
     문까지 WIN초 안쪽에 오답 줄이 모두 막혔으면, 오답 줄 하나의 함정을 빼서 빈 줄을 둘 이상으로 만든다.
     (스핑크스 벽도 줄마다 한 조각이라, 문 가까운 벽은 정답 틈 + 미끼 틈 두 칸이 된다)
     쉬움·씨앗(gentle)은 그대로 — 어린아이에게는 빈 줄이 힌트다. 움직이는 함정(기사·벌떼·철퇴)과 보스 가시 벽은 따지지 않는다 */
  decoyLane(gateZ, ans, spd){
    if(G.gentle || G.diff==="easy" || !(G.lanes>=3)) return -1;
    spd=Math.max(0.1, spd||G.groundSpeed||10);
    const n=G.lanes, WIN=2.2, MOVE={knight:1, swarm:1, mace:1};
    const zOf=h=>h.tile?h.tile.logicZ:h.z;
    const lanesOf=h=>{ if(h.cx!=null && h.halfW!=null){ const L=[]; for(let l=0;l<n;l++) if(Math.abs(laneX(l,n)-h.cx)<h.halfW-0.05) L.push(l); if(L.length) return L; }
      if(h.type==="tree"){ const u=h.mesh && h.mesh.userData.tree; return u&&u.lanes ? u.lanes : [h.lane]; }
      if(h.type==="flower") return [h.lane, Math.min(n-1,h.lane+1)];
      const pt=h.mesh && h.mesh.userData.patrol; if(pt){ const a=laneOfX(pt.mid-pt.half,n), b=laneOfX(pt.mid+pt.half,n), L=[]; for(let j=Math.min(a,b);j<=Math.max(a,b);j++) L.push(j); return L; }
      return h.lane>=0 ? [h.lane] : []; };
    const near=this.list.filter(h=>{ if(MOVE[h.type] || h.wall) return false; const z=zOf(h); return z!=null && z>gateZ+0.3 && z<gateZ+WIN*spd; });
    const busy={}; near.forEach(h=>lanesOf(h).forEach(l=>{ (busy[l]=busy[l]||[]).push(h); }));
    if(busy[ans]) return -1;                                   // 정답 줄에도 함정이 있으면 단서가 아니다
    const wrong=[]; for(let l=0;l<n;l++) if(l!==ans) wrong.push(l);
    if(wrong.some(l=>!busy[l])) return -1;                     // 이미 빈 오답 줄이 있다
    // 빼기 쉬운 줄부터 (함정 수가 적은 줄), 같으면 아무 줄이나
    const pick=wrong.slice().sort((a,b)=>busy[a].length-busy[b].length || Math.random()-.5)[0];
    const drop=busy[pick].slice();
    drop.slice().forEach(h=>{ if(h.statueBody || h.type==="statue")           // 석상 기사는 몸과 창을 함께 뺀다 (하나만 남으면 이상해 보임)
      this.list.forEach(o=>{ if(o!==h && (o.statueBody || o.type==="statue") && Math.abs(zOf(o)-zOf(h))<0.05 && drop.indexOf(o)<0) drop.push(o); }); });
    drop.forEach(h=>{ const i=this.list.indexOf(h); if(i>=0) this.remove(i); });
    this.lastDecoy=pick; return pick;
  },
  dropTile(lane,z){
    Ground.collapseAt(lane,z);
    // 무너지는 바닥 — 발밑 조각도 떨어진다
    const x=laneX(lane,G.lanes);
    this.list.forEach(h=>{ const u=h.mesh && h.mesh.userData; if(!u || !u.tiles) return;
      u.tiles.forEach(m=>{ const t=m.userData.tile;
        if(Math.abs(h.mesh.position.z+t.z-z)<u.tl*0.6 && Math.abs(h.mesh.position.x+t.x-x)<CFG.LANE_W*0.6){ t.fall=true; t.vy=0; } }); });
  },
  /* 아직 플레이어 앞에 남아 있는 함정이 그 레인에 있는가 */
  laneHasPending(lane){
    for(let i=0;i<this.list.length;i++){
      const h=this.list[i];
      const z = h.tile ? h.tile.logicZ : h.z;
      if(h.lane===lane && !h.done && z < P.z) return true;
    }
    return false;
  }
};

/* =====================================================================
   §10 BOULDER — 뒤에서 떨어져 굴러오는 바위
   좌우로는 피할 수 없다. 빨리 맞히고 앞으로 나아가야 거리가 벌어진다.
===================================================================== */
/* 낙석 여러 개를 동시에 굴릴 수 있는 관리자.
   [수정] 예전에는 플레이어를 2.2 지나친 뒤에도 맞는 판정이 남아 있었다.
          이제 지나가는 순간(gap<=0) 판정과 경고 표시가 함께 꺼진다. */
/* 지대별 돌 그림 (rocks.webp 5칸: 초원·사막·얼음·화산·밤하늘) */
const ROCK_CELL = {tree:0, pillar:1, spike:2, lava:3, crystal:4};
const ROCK_DUST = {tree:0xa89272, pillar:0xd8b27a, spike:0xe8faff, lava:0xff7a2a, crystal:0x9a7ad8};
function newRockArt(){
  const own = artFile("rock-");                                           // 2장: 굴러오는 성벽 돌
  const k=ROCK_CELL[zone().prop]; if(!own && (k===undefined || !TrapArt.has("rocks"))) return null;
  const geo=new THREE.PlaneGeometry(2,2); geo.translate(0,0,0);
  if(!own){ const uv=geo.attributes.uv; for(let i=0;i<uv.count;i++) uv.setX(i,(k+uv.getX(i))/5); }
  const mat=new THREE.MeshBasicMaterial({map:TrapArt.tex[own||"rocks"], transparent:true, alphaTest:.06,
    side:THREE.DoubleSide, color:mulHex(0xffffff, artTint())});
  const g=new THREE.Group(); const spr=new THREE.Mesh(geo,mat); spr.userData.noOutline=true; g.add(spr);
  let glow=null;                                     // 화산 돌 — 금이 숨 쉬듯 빛난다
  if(zone().prop==="lava" && Hazards._glowTex){ const gt=Hazards._glowTex("glow");
    if(gt){ glow=new THREE.Mesh(new THREE.PlaneGeometry(2.8,2.8), new THREE.MeshBasicMaterial({map:gt, transparent:true,
      opacity:.35, depthWrite:false, blending:THREE.AdditiveBlending})); glow.position.z=-0.05; glow.userData.noOutline=true; g.add(glow); } }
  const root=new THREE.Group(); root.add(g); scene.add(root);
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(1,20), new THREE.MeshBasicMaterial({color:0x000000,
    transparent:true, opacity:.34, depthWrite:false}));
  shadow.rotation.x=-Math.PI/2; shadow.userData.noOutline=true; scene.add(shadow);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({color:0xff5a45, transparent:true, opacity:.2, depthWrite:false}));
  beam.rotation.x = -Math.PI/2; beam.position.y = .07; scene.add(beam);
  return {root, body:g, beam, shadow, glow, art:true, lane:0, z:0, drop:0, spin:0, spent:false, dustC:ROCK_DUST[zone().prop]};
}
function newRock(){
  const art=newRockArt(); if(art) return art;        // 그림이 있으면 그림 돌
  const g = new THREE.Group();
  const snow = zone().prop==="spike";               // 얼음 동굴에서는 눈덩이가 굴러온다
  const body = new THREE.Mesh(
    snow ? new THREE.SphereGeometry(1.0,14,11) : new THREE.IcosahedronGeometry(1.0,0),
    new THREE.MeshStandardMaterial({color: snow?0xf2fbff:0x6b6480,
      flatShading:!snow, roughness:snow?.6:.95}));
  g.add(body);
  const bump = new THREE.Mesh(
    snow ? new THREE.SphereGeometry(.5,10,8) : new THREE.IcosahedronGeometry(.55,0),
    new THREE.MeshStandardMaterial({color: snow?0xd8eefc:0x574f70,
      flatShading:!snow, roughness:snow?.6:.95}));
  bump.position.set(.5,.5,.35); g.add(bump);
  const root = new THREE.Group(); root.add(g); scene.add(root);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({color:0xff5a45, transparent:true, opacity:.2, depthWrite:false}));
  beam.rotation.x = -Math.PI/2; beam.position.y = .07; scene.add(beam);
  return {root, body:g, beam, lane:0, z:0, drop:0, spin:0, spent:false};
}

var Rocks = {
  list:[], wait:2.5,
  active(){ const d=DIFF[G.diff];
    if(G.rule==="endless" || G.rule==="mine") return false;
    if(G.chapterBreak) return false;                 // 장 넘김 연출 중에는 쉰다
    if(!zoneAllows("rock")) return false;
    const Z=zone(), own = Z.traps && Z.traps.indexOf("rock")>=0;   // 낙석이 이 지대의 대표 함정인가
    if(G.gentle){
      // 유치원 어려움 — 얼음 동굴에서만 느린 눈덩이
      return (G.diff==="hard"||G.diff==="extreme") && Z.prop==="spike";
    }
    if(!d.boulder) return false;
    // 대표 함정이면 지대에 들어서자마자 나온다 (보통 난이도에서 눈덩이를 못 보던 문제)
    const from = own ? Math.min(d.rockFrom || BOULDER.FROM_STAGE, Z.from) : (d.rockFrom || BOULDER.FROM_STAGE);
    return G.stage >= from; },
  maxCount(){ return G.gentle ? 1 : 1 + ramped("rocks") + ((G.diff==="normal" && (zone().ch||1)>=2) ? 1 : 0); },   // 보통 2장부터 바위 둘까지 (어려움은 셋)
  interval(){
    const boost = 1 + 0.45*ramped("rockRate");
    return Math.max(BOULDER.WAIT_MIN, (BOULDER.WAIT - G.stage*0.05) / (boost * (zone().rockMul||1)));
  },
  speed(){
    const v = Math.min(BOULDER.SPEED_MAX, BOULDER.SPEED + G.stage*BOULDER.SPEED_UP);
    return G.gentle ? v*0.6 : v;                    // 유치원은 천천히 굴러온다
  },
  /* 새 문이 생겼을 때: 그 문과 거의 같은 때 정답 줄로 도착할 바위는 옆 줄로 옮기거나 거둔다 */
  dodgeAnswer(set){
    if(!set || !this.list.length) return;
    const sp=this.speed(), ans=laneOfX(set.gates[set.q.answer].root.position.x, G.lanes);
    const tGate=(P.z - set.group.position.z)/Math.max(0.1, set.speed||1);
    this.list.forEach(r=>{
      if(r.spent || r.lane!==ans) return;
      const tHit=(r.z - P.z - BOULDER.HIT)/sp;
      if(Math.abs(tHit - tGate) > 1.3) return;
      if(r.z - P.z > VIEW.camZ*0.8){                     // 아직 화면 밖 — 다른 줄로
        const used={}; this.list.forEach(o=>{ if(o!==r) used[o.lane]=1; });
        const c=[]; for(let j=0;j<G.lanes;j++) if(j!==ans && !used[j]) c.push(j);
        if(c.length){ r.lane=rnd(c); return; }
      }
      r.spent=true;                                      // 이미 보이면 부딪히지 않게
    });
  },
  spawn(){
    // 곧 도착할 문의 정답 길과, 이미 다른 돌이 굴러오는 길은 피한다
    const ban = {};
    const act = activeSet();
    if(act){
      const left = (P.z - act.group.position.z)/act.speed;
      if(left < 2.6) ban[laneOfX(act.gates[act.q.answer].root.position.x, G.lanes)] = 1;
    }
    this.list.forEach(r=>{ if(r.z > P.z) ban[r.lane]=1; });
    ban[G.lane] = ban[G.lane] || (G.passSafe>0 ? 1 : 0);   // 막 빠져나온 줄
    // 이 바위가 플레이어를 따라잡는 시각 — 그 앞뒤 1.5초에 도착하는 문의 정답 줄은 피한다
    const tCatch=(VIEW.camZ + BOULDER.BEHIND - BOULDER.HIT)/Math.max(0.1,this.speed());
    G.sets.forEach(st=>{
      if(st.judged) return;
      const left=(P.z - st.group.position.z)/Math.max(0.1, st.speed||1);
      if(left < tCatch+1.5) ban[laneOfX(st.gates[st.q.answer].root.position.x, G.lanes)] = 1;
    });
    const free = [];
    for(let j=0;j<G.lanes;j++) if(!ban[j]) free.push(j);
    if(!free.length) return;

    const r = newRock();
    r.lane = rnd(free);
    r.z = P.z + VIEW.camZ + BOULDER.BEHIND;
    r.drop = 15;
    const sc = CFG.LANE_W*0.42;
    r.body.scale.set(sc,sc,sc); r.sc=sc;
    r.beam.scale.set(CFG.LANE_W-0.5, 1, 1);
    this.list.push(r);
  },
  remove(i){
    const r = this.list[i];
    scene.remove(r.root); scene.remove(r.beam);
    if(r.shadow){ scene.remove(r.shadow); r.shadow.geometry.dispose(); r.shadow.material.dispose(); }
    r.root.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); });
    r.beam.geometry.dispose(); r.beam.material.dispose();
    this.list.splice(i,1);
  },
  stop(){ for(let i=this.list.length-1;i>=0;i--) this.remove(i); this.wait = 2.5; setWarn(0); },
  /* HUD 표시용 — 아직 다가오는 중이면서 가장 가까운 돌 */
  threat(){
    let best=null;
    for(let i=0;i<this.list.length;i++){
      const r=this.list[i], g=r.z-P.z;
      if(g<=0) continue;
      if(!best || g < best.z-P.z) best=r;
    }
    return best;
  },
  inLane(r){ return Math.abs(P.x - laneX(r.lane,G.lanes)) < CFG.LANE_W*BOULDER.LANE; },
  update(dt){
    if(!G.running || !this.active()){ if(this.list.length) this.stop(); return; }
    if(!G.falling && !G.dead && this.list.length < this.maxCount()){
      this.wait -= dt;
      if(this.wait<=0){ this.spawn(); this.wait = this.interval(); }
    }
    const sp = this.speed();
    let danger = 0;
    for(let i=this.list.length-1;i>=0;i--){
      const r = this.list[i];
      r.z -= sp*dt;
      if(r.drop>0){
        r.drop = Math.max(0, r.drop - 26*dt);
        if(r.drop===0) burst(laneX(r.lane,G.lanes), .6, r.z, r.dustC||0x6b6480, 12);
      }
      r.spin -= dt*sp*0.85;
      const lx = laneX(r.lane,G.lanes);
      if(r.drop===0){                                   // 굴러가며 먼지와 자국을 남긴다
        r.dust = (r.dust||0) - dt;
        if(r.dust<=0){
          r.dust = 0.11;
          const snow = zone().prop==="spike";
          puff(lx, .25, r.z, r.dustC || (snow?0xe8faff:0xa89272), 3, 2.2);
          groundMark(lx, r.z, snow?0x9fd8ff:0x241a10, 1.0, 1.1);
        }
      }
      if(r.art){
        const ph=-r.spin*1.35, hop=Math.abs(Math.sin(ph))*CFG.LANE_W*0.10;       // 통통 튀기
        const land=1-Math.min(1,hop/(CFG.LANE_W*0.10));
        const sq=1+land*0.08;                                                      // 닿을 때 살짝 납작
        r.root.position.set(lx, CFG.LANE_W*0.42*(2-sq) + r.drop + hop, r.z);
        r.body.scale.set(sq*(r.sc||1), (2-sq)*(r.sc||1), (r.sc||1));
        r.body.rotation.z = Math.sin(ph*0.5)*0.17;                                 // 좌우로 조금만 흔들기
        const up=r.drop+hop, k=Math.max(0.25, 1-up/6);
        r.shadow.position.set(lx, .05, r.z);
        r.shadow.scale.set(CFG.LANE_W*0.40*k, CFG.LANE_W*0.24*k, 1);
        r.shadow.material.opacity = 0.36*k;
        if(r.glow) r.glow.material.opacity = 0.22+0.2*(0.5+0.5*Math.sin(r.spin*-2.2));
      } else {
        r.root.position.set(lx, CFG.LANE_W*0.42 + r.drop, r.z);
        r.body.rotation.x = r.spin;
      }

      const gap = r.z - P.z;
      // 아직 뒤에 있을 때만 위험 표시 — 지나간 돌은 즉시 경고를 끈다
      if(gap > 0.2 && !r.spent){
        const len = Math.max(4, gap + 12);
        r.beam.visible = true;
        r.beam.scale.set(CFG.LANE_W-0.5, len, 1);
        r.beam.position.set(lx, .07, r.z - len/2);
        const near = clamp(1 - (gap-BOULDER.HIT)/14, 0, 1);
        r.beam.material.opacity = .12 + near*.30;
        const d = this.inLane(r) ? near : near*0.22;
        if(d > danger) danger = d;
        if(gap < BOULDER.HIT && this.inLane(r) && !G.falling && !G.dead && G.inv<=0 && !(G.passSafe>0)){ r.spent = true; crushed(); }
      } else {
        r.spent = true;                 // 지나감 → 더 이상 판정도 경고도 없음
        r.beam.visible = false;
      }
      if(gap < -BOULDER.GONE) this.remove(i);
    }
    setWarn(danger);
    if(danger>0.6) G.shake = Math.max(G.shake,(danger-0.6)*0.5);
  }
};

function setWarn(v){
  const el=document.getElementById("rumble");
  if(el) el.style.opacity = v.toFixed(2);
  const tag=document.getElementById("rockTag");
  if(!tag) return;
  const th = Rocks.threat();
  if(th && G.running){
    tag.style.display="block";
    const hit = Rocks.inLane(th);
    document.getElementById("rockDist").textContent =
      (th.lane+1)+"번째 길 · "+Math.max(0,Math.round(th.z-P.z))+"m"
      + (Rocks.list.length>1 ? "  (+"+(Rocks.list.length-1)+")" : "");
    tag.style.borderColor = hit ? "rgba(255,122,102,.95)" : "rgba(255,122,102,.35)";
    tag.style.background  = hit ? "rgba(120,26,26,.85)" : "rgba(28,19,58,.75)";
  } else tag.style.display="none";
}
function trapHurts(h){
  if(G.gentle || G.diff==="easy") return false;
  const hard = G.diff==="hard" || G.diff==="extreme";
  if(h.type==="meteor") return h.rubble || !h.boss;
  if(h.type==="statue" || h.type==="spike" || h.type==="geyser" || h.type==="mace" || h.type==="knight") return true;
  if(h.type==="tree") return hard;
  return false;
}
const HURT_MSG = { chandelier:["쨍그랑!","샹들리에에 맞았어요 — 바닥에 빛이 모이면 피하세요"], knight:["쾅!","기사에게 부딪혔어요 — 기사가 지나간 줄로 피하세요"],
  meteor:["쾅!","별똥별에 맞았어요 — 빛나는 표적은 피하세요"], rubble:["쿵!","무너진 돌에 맞았어요 — 빛나는 고리는 피하세요"],
  statue:["쾅!","석상의 창에 맞았어요 — 눈이 빛나면 옆 줄을 피하세요"], spike:["쾅!","수정 가시에 찔렸어요 — 빛나는 금은 피하세요"],
  geyser:["앗 뜨거!","용암이 솟았어요 — 빛나는 바닥은 피하세요"], mace:["쾅!","방패 충격파에 맞았어요"], tree:["쿵!","쓰러진 나무에 깔렸어요"], statueFall:["쿵!","쓰러진 석상에 깔렸어요"] };
function trapHit(h){
  if(G.char==="knight" && G.guardZone!==G.zone){             // 기사 — 방패로 한 번 막는다 (지대마다)
    G.guardZone=G.zone; G.inv=Math.max(G.inv,0.9); G.hitStop=0.06; G.shake=.35;
    try{ SFX.tone(1100,.1,"square",.04,1500); SFX.tone(550,.16,"triangle",.04); }catch(e){}
    burst(P.x, 1.3, P.z-0.5, 0xffe08a, 22);
    verdict("🛡️ 막았다!", "", COL.mint, "rgba(255,224,138,.22)");
    return;
  }
  const k = h.chand ? "chandelier" : h.rubble ? "rubble" : h.statueFall ? "statueFall" : h.type;
  const m = HURT_MSG[k] || ["쾅!","함정에 맞았어요"];
  G.combo = 0; SFX.crash(); G.hitStop = 0.1;
  verdict(m[0], m[1], COL.coral, "rgba(255,122,102,.3)");
  G.shake = .8;
  burst(P.x, 1.2, P.z, h.type==="meteor" && !h.rubble ? 0xc9b0ff : 0x8a8494, 26);
  startFall(); P.vy = -16;
  updateHUD();
}
function crushed(){
  G.combo = 0; SFX.crash(); G.hitStop = 0.1;
  verdict("Crash!", "바위는 옆으로 피하세요", COL.coral, "rgba(255,122,102,.3)");
  G.shake = .8;
  burst(P.x, 1.2, P.z, 0x6b6480, 26);
  startFall(); P.vy = -16;                        // 바닥으로 처박힘
  updateHUD();
}
/* 단계별 문지기 — 같은 기사단, 다른 무기·공격. 그림 이름·눈빛 색·공격 목록이 다르다 */
const BOSS_DEF = {
  50:{ id:"knight", name:"첫 번째 문지기", tex:["boss-knight","boss-knight-2"], parts:"boss-knight-parts",
       eye:[0xb070ff,0xff5fc0], eyeV:0.837, p1:["slam","shard"], p2:["slam","shard","stomp","curse"] },
  80:{ id:"shield", name:"두 번째 문지기", tex:["boss-shield","boss-shield-2"], parts:"boss-warden",
       // 성문의 방패 수호자 — 조각 묶음 그림 boss-warden.webp (몸·머리·양팔·방패+주먹·견갑 × 1·2페이즈)
       // P: [그림 속 x, y, 너비, 높이, 원래 자리 x, y]  PV: 어깨·목 축  WRIST: 방패를 쥔 손목(방패가 따라가는 점)  SK: 방패가 팔 각도를 따라 기우는 비율
       rig:{"kind":"multi","AW":2048,"AH":1168,"IW":716,"IH":1075,"P":{"body1":[657,0,655,952,42,104],"head1":[1036,975,105,161,329,19],"shield":[1314,0,206,552,42,242],"armL1":[1305,975,76,64,177,242],"armR1":[1522,0,147,282,487,274],"paul1":[0,975,459,193,147,124],"body2":[0,0,655,973,42,83],"head2":[929,975,105,163,329,17],"armL2":[1143,975,160,129,112,257],"armR2":[1671,0,147,282,487,274],"paul2":[461,975,466,193,147,124]},"PV":{"armL1":[231.0,283.5],"armR1":[542.5,294.0],"armL2":[241.5,294.0],"armR2":[542.5,294.0],"head1":[381.5,178.5],"head2":[381.5,178.5]},"WRIST":[187.6,278.6],"SBOT":[143.5,777.0],"SC":[143.5,525.0],"FACE":[55,300,234,766],"EYE":[382.2,143.5],"CHEST":[358.4,392.0],"SK":0.3},
       eye:[0x48e8e0,0xa8fff8], eyeV:0.8665, eyeP:[[0.5338,0.8665],[0.5338,0.8665]], chestP:[0.5006,0.6353], p1:["sweep","bars"], p2:["sweep","bars","stomp","curse"],
       hp:20, rageAt:10,                              // 체력 20 — 앞 10은 방패가 받아 내고(금이 감), 방패가 깨지면 나머지 10은 몸으로
       shieldBox:[0.08,0.46,0.33,0.72] }               // (조각 그림이 없을 때만 씀)
};
/* 기술 예고 — 기술마다 눈빛 색과 소리가 다르다 (대사 없이 "무엇이 오는지" 배우게) */
const BOSS_TELL = {
  slam:  {col:0xb070ff, snd:()=>{ SFX.tone(220,.35,"triangle",.05,440); setTimeout(()=>SFX.tone(330,.3,"triangle",.04,660),160); }},
  shard: {col:0x7fd8ff, snd:()=>{ [1200,1500,1800].forEach((f,i)=>setTimeout(()=>SFX.tone(f,.12,"sine",.035),i*90)); }},
  stomp: {col:0xff9a3c, snd:()=>{ SFX.tone(62,.22,"square",.06,48); setTimeout(()=>SFX.tone(58,.22,"square",.06,44),230); }},
  curse: {col:0xff4fd8, snd:()=>{ SFX.tone(98,1.0,"triangle",.05,74); SFX.tone(147,1.0,"sine",.02,111); }},
  sweep: {col:0x48e8e0, snd:()=>{ SFX.tone(300,.45,"sawtooth",.025,900); }},
  bars:  {col:0xffd24a, snd:()=>{ SFX.tone(660,.12,"square",.04); setTimeout(()=>SFX.tone(990,.14,"square",.035),130); setTimeout(()=>SFX.tone(660,.12,"square",.03),260); }}
};
var Boss = {
  active:false, done:false, hp:0, max:0, phase:1, used:{}, won:false, def:BOSS_DEF[50], doneAt:{},
  root:null, body:null, main:null, parts:null, eye:null, fx:[], wfx:[], t:0, last:null, darkT:0, darkEl:null,
  poseName:"idle", poseT:0, deadT:0, enterT:0, rageT:0, texA:null, texB:null, texP:null, asp:2/3,
  armA:0, armT:0, seq:null, flashT:0, flashCol:null,
  allowed(){ return G.rule==="normal" && G.diff!=="easy" && !G.gentle && !G.versus; },   // 쉬움·유치원·2인용에는 보스 없음
  reset(){
    this.active=false; this.done=false; this.won=false; this.hp=0; this.max=0; this.phase=1; this.used={}; this.doneAt={};
    this.poseName="idle"; this.poseT=0; this.deadT=0; this.enterT=0; this.rageT=0; this.seq=null; this.armA=0; this.armT=0; this.flashT=0; this.transT=0; this._lastFrom=null;
    this.fx.forEach(f=>this._drop(f.m)); this.fx=[];
    this.wfx.forEach(f=>this._drop(f.m)); this.wfx=[]; this.last=null; this.darkT=0;
    if(this.darkEl) this.darkEl.style.opacity="0";
    G.curseT=0; this.tellT=0; if(this.curseRing){ this._drop(this.curseRing); this.curseRing=null; }
    if(this.root) this.root.visible=false;
    G.bossWin=false; G.bossDmg=0;
  },
  check(){
    const d=BOSS_DEF[G.stage];
    if(!d || this.doneAt[G.stage] || this.active || !this.allowed()) return;
    this.start(d);
  },
  _artKey(d){ d=d||this.def; return d ? d.id+":"+d.tex.concat(d.parts?[d.parts]:[]).map(n=>TrapArt.has(n)?1:0).join("") : ""; },
  /* 보스 그림이 싸움 도중에 도착하면 — 체력·페이즈는 그대로 두고 그림만 새로 짓는다 */
  refreshArt(){
    if(!this.active || !this.root || !this.def || this.deadT>0) return;
    const key=this._artKey(); if(key===this._key) return;
    const wasVis=this.root.visible;
    camera.remove(this.root); this.root.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); });
    this.root=null; this.parts=null; this.rig2=null; this.crack=null; this.sseq=null; this._key=key;
    this.build(); this.setTex(this.phase===2 && (this.transSwapped || !(this.transT>0)) ? 2 : 1);
    this.root.visible=wasVis; this.body.position.set(0,0,0); this.body.rotation.set(0,0,0); this.body.scale.set(1,1,1);
    if(this.phase===1 && this.crackLv>0 && this.def.shieldBox) try{ this._drawCrack(); }catch(e){}
  },
  start(d){
    d=d||BOSS_DEF[50]; this.def=d; this.stageAt=G.stage;
    this.active=true; this.won=false; this.used={}; this.phase=1; this.seq=null; this.armA=0; this.transT=0;
    this.max=this.hp=(d.hp||BOSS.HP); G.bossDmg=0; G.bossName=d.name; this.crackLv=0; if(this.crack) this.crack.visible=false;
    const key=d.id+":"+d.tex.concat(d.parts?[d.parts]:[]).map(n=>TrapArt.has(n)?1:0).join("");
    if(this.root && this._key!==key){ camera.remove(this.root); this.root.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); }); this.root=null; this.parts=null; this.rig2=null; this.crack=null; }
    this._key=key;
    this.build(); this.setTex(1);
    this.root.visible=true; this.enterT=1.6; this.deadT=0; this.pose("idle");
    this._mats().forEach(m=>{ m.opacity=1; m.color.setRGB(1,1,1); });
    this.body.position.set(0,0,0); this.body.rotation.set(0,0,0); this.body.scale.set(1,1,1); this.sseq=null; this.jolt=0;
    const el=document.getElementById("zoneTag");
    if(el){
      el.innerHTML='<b>'+d.name+'</b><span>'+BOSS.SUB+'</span>';
      el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
      setTimeout(()=>el.classList.remove("on"), 2600);
    }
    try{ SFX.tone(70,1.1,"sawtooth",.06,45); SFX.tone(140,.8,"square",.025,90); }catch(e){}
    G.shake=Math.max(G.shake||0,.5);
  },
  hit(){                                              // 정답 — 1 데미지. true 면 이번 정답으로 쓰러뜨림
    if(!this.active) return false;
    this.hp=Math.max(0,this.hp-perk("arrows")); G.bossDmg=this.max-this.hp;
    this.arrow();
    if(this.hp<=0){ this.win(); return true; }
    return false;
  },
  win(){
    this.active=false; this.done=true; this.won=true; G.bossWin=true; this.seq=null; this.doneAt[this.stageAt||G.stage]=true;
    G.bossWins=(G.bossWins||0)+1; G.bossName=this.def.name;
    const gain=Math.round(BOSS.WIN_BONUS*(DIFF[G.diff].scoreMul||1));
    G.score+=gain;
    setTimeout(()=>{ if(G.running) try{ popScore("+"+gain, "BOSS CLEAR", "#c9a8ff", 30); }catch(e){} updateHUD(); }, 900);
  },
  taunt(){ if(this.active && !this.seq) this.pose("attack",0.6); },
  word(){                                             // 보스전 단어 — 이번 판에 틀린 단어부터 (한 번씩)
    if(!this.active || !G.wrongWords || !G.wrongWords.length) return null;
    for(const w of G.wrongWords){
      if(this.used[w.en]) continue;
      const f=findWord(w.en); if(!f) continue;
      this.used[w.en]=1; return f;
    }
    return null;
  },
  /* ---------- 공격 계획 — 다음 문제 구간에 무엇을 할지 정한다 ---------- */
  attack(gateZ, nextAns, curAns){
    if(!this.active || G.gentle) return;
    const q=G.nextQ, d=G.diff, ph=this.phase;
    let pool = (ph===1 ? this.def.p1 : this.def.p2).slice();
    if(pool.length>2 && this.last) pool=pool.filter(p=>p!==this.last);          // 같은 공격 두 번 연속은 피한다
    const n = d==="extreme" ? 2 : (d==="hard" && ph===2 ? 2 : 1);             // 보통 1 · 어려움 1→2 · 극한 2
    const picks=[];
    for(let i=0;i<n && pool.length;i++){ const j=Math.floor(Math.random()*pool.length); picks.push(pool[j]); pool.splice(j,1); }
    if(!picks.length || !q) return;
    this.last=picks[picks.length-1];
    q._tell=picks.slice();
    picks.sort((a,b)=>(a==="slam"?-1:0)-(b==="slam"?-1:0));                     // 내리찍기를 먼저 — 옮겨 갈 칸을 비워 둔다
    this._avoid=[];
    picks.forEach(p=>{
      if(p==="slam") this._planSlam(q, gateZ, nextAns, curAns);
      else if(p==="shard") this._shards(gateZ,nextAns,curAns);
      else if(p==="sweep") this._planSweep(gateZ, nextAns, curAns);
      else if(p==="bars") this._planBars(q, gateZ, nextAns);
      else (q._bossFx=q._bossFx||[]).push(p);
    });
    this._avoid=[];
  },
  _planSlam(q, gateZ, nextAns, curAns){               // 정답 문이 옮겨 갈 옆 칸을 미리 정하고, 그 칸 함정을 치운다
    const span=G.spawnDist, inQ=h=>{ const z=h.tile?h.tile.logicZ:h.z; return z<gateZ && z>gateZ-span-4; };
    const solid=h=>!(h.type==="ice"||h.type==="puddle"||h.type==="crumble");
    const far = G.lanes>=5 && Math.random()<0.5;            // 줄이 넉넉하면 절반은 두 칸 멀리 — 바로 옆만 보면 되는 걸 막는다
    let cand=(far?[nextAns-2,nextAns+2]:[nextAns-1,nextAns+1]).filter(k=>k>=0 && k<G.lanes);
    if(!cand.length) cand=[nextAns-1,nextAns+1,nextAns-2,nextAns+2].filter(k=>k>=0 && k<G.lanes);
    if(!cand.length) return;
    cand.sort((a,b)=>Hazards.list.filter(h=>h.lane===a&&inQ(h)).length-Hazards.list.filter(h=>h.lane===b&&inQ(h)).length || Math.random()-.5);
    const k=cand[0];
    for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i]; if(h.lane===k && inQ(h) && solid(h)) Hazards.remove(i); }
    (q._bossFx=q._bossFx||[]).push("slam"); q._slamTo=k; this._avoid=[k];
    // 수정 가시 벽 — 문 앞 22% 지점, 모든 줄에 묻어 둔다. 쾅 하는 순간 정답 문이 간 줄만 빼고 솟는다 (스핑크스 벽처럼 길이 하나만 남음)
    const zw=(gateZ-span)+span*0.22;
    for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i], z=h.tile?h.tile.logicZ:h.z; if(solid(h) && Math.abs(z-zw)<3.5) Hazards.remove(i); }
    for(let j=0;j<G.lanes;j++){ try{ Hazards.addSpike(j, zw); const h=Hazards.list[Hazards.list.length-1]; if(h){ h.wall=true; h.slamQ=q; } }catch(e){} }
  },
  /* 두 번째 문지기 ① 방패 휘두르기 — 방패 모양 충격파가 정답 줄 한쪽의 줄들을 왔다 갔다 쓸고 다닌다. 정답 줄에는 절대 안 들어간다
     (철퇴가 닿는 끝이 늘 정답 바로 옆이면 정답이 들키므로, 반쯤은 한 칸 더 일찍 멈춘다) */
  _planSweep(gateZ, nextAns, curAns){
    const n=G.lanes;
    const early = this.phase===2 || Math.random()<0.5;                       // 이른 휩쓸기 — 정답 줄을 포함한 2~3칸 (1단계 절반 · 2단계 언제나)
    let zE=null;
    if(early){ const f=this._ansF(nextAns, curAns);
      if(f!==null){ const w=Math.min(n-1, (this.phase===2 || n>=7) ? 3 : 2);
        let a=nextAns-Math.floor(Math.random()*w); a=Math.max(0, Math.min(n-w, a));
        zE=gateZ-G.spawnDist*f;
        for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i], hz=h.tile?h.tile.logicZ:h.z;
          if(h.lane>=a && h.lane<a+w && Math.abs(hz-zE)<4 && !(h.type==="ice"||h.type==="puddle"||h.type==="crumble")) Hazards.remove(i); }
        try{ Hazards.addMace(a, a+w-1, zE, this.phase===2); const h=Hazards.list[Hazards.list.length-1]; if(h) h.ansEarly=true; }catch(e){}
        if(this.phase===1) return;
      } }
    const L=[], R=[];
    for(let j=0;j<nextAns;j++) L.push(j); for(let j=nextAns+1;j<n;j++) R.push(j);
    const useL = (L.length&&R.length) ? Math.random()<.5 : !!L.length;
    let side=(useL?L:R).slice(); if(!side.length) return;
    if(side.length>=2 && Math.random()<.5){ if(useL) side.pop(); else side.shift(); }
    let z=gateZ-G.spawnDist*(0.45+Math.random()*0.12);
    if(zE!==null){ z=gateZ-G.spawnDist*(0.60+Math.random()*0.06); if(Math.abs(z-zE)<6) return; }   // 이른 휩쓸기와 겹치지 않게
    for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i], hz=h.tile?h.tile.logicZ:h.z;
      if(side.indexOf(h.lane)>=0 && Math.abs(hz-z)<4 && !(h.type==="ice"||h.type==="puddle"||h.type==="crumble")) Hazards.remove(i); }
    try{ Hazards.addMace(side[0], side[side.length-1], z, this.phase===2); }catch(e){}
    if(this.phase===2 && zE===null){                 // 2단계인데 이른 휩쓸기를 못 놓았을 때만: 반대쪽도 휩쓴다 (정답 줄과 그 옆 한 칸은 비운다)
      let other=(useL?R:L).slice(); if(other.length>=2){ if(useL) other.shift(); else other.pop(); } else other=[];
      if(other.length){ for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i], hz=h.tile?h.tile.logicZ:h.z;
          if(other.indexOf(h.lane)>=0 && Math.abs(hz-z)<4 && h.type!=="mace" && !(h.type==="ice"||h.type==="puddle"||h.type==="crumble")) Hazards.remove(i); }
        try{ Hazards.addMace(other[0], other[other.length-1], z, true); }catch(e){} }
    }
  },
  /* 두 번째 문지기 ② 방패 쿵 — 성문 쇠창살이 위에서 떨어져 줄을 막는다. 틈은 두 칸(정답 + 다른 한 칸)이라 틈만 보고는 정답을 모른다 */
  _planBars(q, gateZ, nextAns){
    const n=G.lanes, span=G.spawnDist, zb=(gateZ-span)+span*0.24;
    const others=[]; for(let j=0;j<n;j++) if(j!==nextAns) others.push(j);
    for(let i=others.length-1;i>0;i--){ const r=Math.floor(Math.random()*(i+1)); const t=others[i]; others[i]=others[r]; others[r]=t; }
    const gaps=[nextAns].concat(others.slice(0, n>=5 ? 2 : 1));              // 틈 3칸 (줄이 적으면 2칸) — 틈만 보고는 정답을 모른다
    for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i], hz=h.tile?h.tile.logicZ:h.z;
      if(Math.abs(hz-zb)<3.5 && !(h.type==="ice"||h.type==="puddle"||h.type==="crumble")) Hazards.remove(i); }
    for(let j=0;j<n;j++) if(gaps.indexOf(j)<0){ try{ Hazards.addBars(j, zb); }catch(e){} }
  },
  _ansF(nextAns, curAns){
    const T=Math.max(1.6, approachTime(G.stage))*0.86;                       // 박자가 빨라져도 안전하게 (가장 짧은 경우)
    const clear={normal:1.3, hard:1.0, extreme:0.9}[G.diff]||1.3;
    const tA=(nextAns===curAns) ? 1.0 : 0.75;                                // 지금 서 있는 줄이면 피할 시간을 조금 더
    const lo=tA/T, hi=1-clear/T;
    return hi>lo ? lo+Math.random()*(hi-lo) : null;
  },
  _ansShard(gateZ, nextAns, curAns){                  // 정답 줄에도 일찍 파편 하나 — "아무것도 안 오는 줄 = 정답"을 막는다
    const f=this._ansF(nextAns,curAns); if(f===null) return;
    const z=gateZ-G.spawnDist*f;
    if(Hazards.list.some(h=>h.lane===nextAns && Math.abs((h.tile?h.tile.logicZ:h.z)-z)<5)) return;
    try{ Hazards.addMeteor(nextAns, z); const h=Hazards.list[Hazards.list.length-1]; if(h){ h.boss=true; h.ansEarly=true; } }catch(e){}
  },
  _free(nextAns,curAns){
    const bad=[nextAns,curAns].concat(this._avoid||[]), a=[];
    for(let j=0;j<G.lanes;j++) if(bad.indexOf(j)<0) a.push(j);
    return a;
  },
  _shards(gateZ,nextAns,curAns){
    let n=(BOSS.METEOR[G.diff]||1) + (this.phase===2?BOSS.RAGE_PLUS:0);
    let lanes=this._free(nextAns,curAns); const span=G.spawnDist;
    for(let k=0;k<n;k++){
      if(!lanes.length) lanes=this._free(nextAns,curAns);
      if(!lanes.length) break;
      const f=0.40+0.40*(n===1?0.5:k/(n-1)), z=gateZ-span*f;
      const li=Math.floor(Math.random()*lanes.length), lane=lanes[li]; lanes.splice(li,1);
      if(Hazards.list.some(h=>h.lane===lane && Math.abs((h.tile?h.tile.logicZ:h.z)-z)<5)) continue;   // 구멍·깜빡이 발판은 h.z 가 없고 타일 자리
      try{ Hazards.addMeteor(lane, z); const h=Hazards.list[Hazards.list.length-1]; if(h) h.boss=true; }catch(e){}
    }
    if(Math.random() < (this.phase===2 ? 0.8 : 0.6)) this._ansShard(gateZ, nextAns, curAns);
  },
  /* ① 창 내리찍기 — 들어 올림(0.5초) → 부르르(0.3초) → 쾅 → 문이 흔들려 자리를 바꾼다 */
  slam(s){ this.seq={kind:"slam", t:0, s, fired:false}; this.pose("windup",0.8);
    try{ SFX.tone(110,.5,"triangle",.03,160); }catch(e){} },
  _slamImpact(s){
    this.pose("slam",0.45); this.flashT=0.3; this.flashCol=[1.35,1.25,1.5];
    G.shake=Math.max(G.shake||0,.55);
    try{ SFX.crash(); SFX.tone(62,.5,"sawtooth",.07,38); }catch(e){}
    this._ring();
    if(s && s.judged && s.q){                         // 이미 지나간 문제 — 가시 벽은 그냥 치운다
      for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i]; if(h.wall && h.slamQ===s.q) Hazards.remove(i); }
    }
    if(s && !s.judged && s.gates && s.q){            // 문 섞기 — 정답 문과 함께 다른 문들도 한꺼번에 자리를 바꾼다
      const n=s.gates.length, a=s.gates[s.q.answer], j=a.slot, gz=s.group.position.z;
      const zone=h=>h.type==="ice"||h.type==="puddle"||h.type==="crumble";
      const inWay=(h,k)=>{ if(h.lane!==k || h.done || zone(h)) return false; const z=h.tile?h.tile.logicZ:h.z; return z<P.z+1 && z>gz-2; };
      const blocked=k=>Hazards.list.some(h=>inWay(h,k));
      const order=[s.q._slamTo, j-1, j+1, j-2, j+2].filter((k,i,arr)=>k>=0 && k<n && k!==j && Math.abs(k-j)<=2 && arr.indexOf(k)===i);
      let k=order.find(x=>!blocked(x));
      if(k===undefined && order.length){                 // 갈 곳마다 함정 — 아직 멀리 있는 것만 치우고, 가까우면 정답은 그대로
        k=order[0]; const far=P.z - s.speed*1.3;
        for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i]; if(inWay(h,k) && (h.tile?h.tile.logicZ:h.z) < far) Hazards.remove(i); }
        if(blocked(k)) k=undefined;
      }
      const moving = s.gates.some(g=>g.anim);
      if(!moving){
        const perm=this._shuffle(n, j, k===undefined ? j : k);   // perm[옛 칸] = 새 칸
        if(perm){
          const old=s.gates.map(g=>({g, from:g.slot, x:g.root.position.x}));
          old.forEach(o=>{ const to=perm[o.from]; if(to===o.from) return;
            const d=to-o.from; o.g.slot=to;
            o.g.anim={from:o.x, t:0, dur:0.5+0.12*Math.abs(d), zoff:(d>0?1:-1)*(1.0+0.5*Math.abs(d))*(o.from%2?1:0.7)}; });
        }
      }
      s.swapsLeft=0;
      // 가시 벽의 틈 — 정답 문이 간 줄 + 아무 줄 1~2개 (움직인 문과 상관없이). 틈만 보고는 정답을 알 수 없다
      const ns=a.slot, others=[]; for(let x=0;x<n;x++) if(x!==ns) others.push(x);
      for(let x=others.length-1;x>0;x--){ const r=Math.floor(Math.random()*(x+1)); const t=others[x]; others[x]=others[r]; others[r]=t; }
      const gaps=[ns].concat(others.slice(0, n>=5 ? 2 : 1));
      for(let i=Hazards.list.length-1;i>=0;i--){ const h=Hazards.list[i];
        if(!h.wall || h.slamQ!==s.q) continue;
        if(gaps.indexOf(h.lane)>=0) Hazards.remove(i);
        else h.mesh.userData.spike.forceRise=true; }
    }
    this._lastFrom=null;
  },
  _shuffle(n, j, k){
    const want = Math.min(n, G.diff==="extreme" ? n : G.diff==="hard" ? 5 : 4);
    let best=null;
    for(let t=0;t<400;t++){
      const free=[]; for(let x=0;x<n;x++) if(x!==j) free.push(x);
      const perm=new Array(n); perm[j]=k;
      const targets=[]; for(let x=0;x<n;x++) if(x!==k) targets.push(x);
      for(let x=targets.length-1;x>0;x--){ const r=Math.floor(Math.random()*(x+1)); const tt=targets[x]; targets[x]=targets[r]; targets[r]=tt; }
      let ok=true; free.forEach((f,i)=>{ perm[f]=targets[i]; if(Math.abs(targets[i]-f)>2) ok=false; });
      if(!ok) continue;
      const mv=perm.filter((v,i)=>v!==i).length;
      if(mv>=want){ return perm; }
      if(!best || mv>best.mv) best={perm, mv};
    }
    return best ? best.perm : null;
  },
  _ring(){                                            // 창끝이 닿은 돌섬 자리에서 퍼지는 보라 고리
    if(!this.root) return;
    const m=new THREE.Mesh(new THREE.RingGeometry(0.82,1,40), new THREE.MeshBasicMaterial({color:0xc07aff, transparent:true, opacity:.9,
      depthWrite:false, fog:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide}));
    m.userData.noOutline=true; m.renderOrder=7; this.root.add(m);
    const bx=(BOSS.BUTT.u-0.5)*this.asp, by=BOSS.BUTT.v;
    this.fx.push({m, t:0, life:0.55, kind:"ring", x:bx, y:by});
  },
  stomp(){                                            // ③ 발 구르기
    if(this.rig2 && this.rig2.kind==="multi") this._move(this._MV.pound);     // 두 번째 문지기 — 주먹으로 땅을 내려찍는다
    this.pose("stomp",0.7); G.shake=Math.max(G.shake||0,.55);
    try{ SFX.tone(55,.6,"sawtooth",.07,35); SFX.crash(); }catch(e){}
    const w=CFG.LANE_W*G.lanes;
    const ring=new THREE.Mesh(new THREE.PlaneGeometry(w*1.2, 2.4), new THREE.MeshBasicMaterial({map:Hazards._glowTex("white")||null,
      color:0xc07aff, transparent:true, opacity:.9, depthWrite:false, blending:THREE.AdditiveBlending}));
    ring.rotation.x=-Math.PI/2; ring.position.set(0,.12,P.z-34); ring.userData.noOutline=true; scene.add(ring);
    this.wfx.push({m:ring, t:0, life:0.55, kind:"wave", z0:P.z-34});
    const dir=Math.random()<.5?"left":"right";
    setTimeout(()=>{ if(!G.running || !this.active) return;
      Wind.type=dir; Wind.t=1.3; Wind.show(true, dir==="left"?"←←←":"→→→"); }, 520);
  },
  curse(s){                                           // ④ 저주 — 발이 무거워진다: 그 문을 지날 때까지 좌우 이동이 느려진다
    if(this.rig2 && this.rig2.kind==="multi") this._move(this._MV.roar);
    this.pose("curse",1.4); this.darkT=1.0;
    const left = s ? (P.z - s.group.position.z)/Math.max(0.1,s.speed) : 3;
    G.curseT = left + 0.25;
    try{ SFX.tone(98,1.0,"triangle",.05,65); SFX.tone(196,.5,"sine",.03,120); }catch(e){}
    try{ burst(P.x, 1.0, P.z, 0xff4fd8, 18); }catch(e){}
  },
  _curseFx(dt){                                       // 저주에 걸린 동안 — 발밑에 보라 고리 + 사슬 같은 보라 불씨
    if(G.curseT>0) G.curseT-=dt;
    const on = G.curseT>0 && G.running && !G.falling;
    if(on && !this.curseRing){
      const m=new THREE.Mesh(new THREE.RingGeometry(0.9,1.35,36), new THREE.MeshBasicMaterial({color:0xff4fd8, transparent:true, opacity:.8,
        depthWrite:false, blending:THREE.AdditiveBlending, side:THREE.DoubleSide}));
      m.rotation.x=-Math.PI/2; m.userData.noOutline=true; scene.add(m); this.curseRing=m;
    }
    if(this.curseRing){
      const m=this.curseRing;
      if(!on){ this._drop(m); this.curseRing=null; return; }
      m.position.set(P.x, 0.1, P.z); m.rotation.z+=dt*2.2;
      const k=Math.min(1, G.curseT*2); m.material.opacity=(0.55+0.3*Math.sin(this.t*9))*k; m.scale.setScalar(1+0.08*Math.sin(this.t*6));
      this.curseP=(this.curseP||0)-dt;
      if(this.curseP<=0){ this.curseP=0.08; try{ puff(P.x+(Math.random()-.5)*1.4, .3, P.z, 0xd060ff, 2, 1.2); }catch(e){} }
    }
  },
  tell(kind){                                         // 기술 예고 — 눈빛 색 + 소리
    const T=BOSS_TELL[kind]; if(!T) return;
    this.tellCol=T.col; this.tellT=1.3;
    try{ T.snd(); }catch(e){}
  },
  pose(name,dur){ this.poseName=name; this.poseT=dur||0; if(name==="attack" && !this.seq) this.armT=0.6; },
  _events(){                                          // 지금 풀고 있는 문제에 걸린 공격을 알맞은 때에 발동
    if(!this.active) return;
    const s=activeSet(); if(!s || !s.q) return;
    const left=(P.z - s.group.position.z)/Math.max(0.1,s.speed);
    if(s.q._tell && !s._tellDone && left < (s.time||4)-0.25){ s._tellDone=true;
      s.q._tell.forEach((k,i)=>setTimeout(()=>{ if(this.active) this.tell(k); }, i*650)); }
    if(!s.q._bossFx) return;
    if(s.q._bossFx.indexOf("slam")>=0 && !s._slamDone && !this.seq && left<3.2){ s._slamDone=true; this.slam(s); }
    if(s.q._bossFx.indexOf("curse")>=0 && !s._curseDone && left<3.4){ s._curseDone=true; this.curse(s); }
    if(s.q._bossFx.indexOf("stomp")>=0 && !s._stompDone && left<2.6){ s._stompDone=true; this.stomp(); }
  },
  _drop(m){ if(!m) return; if(m.parent) m.parent.remove(m); if(m.geometry) m.geometry.dispose(); if(m.material) m.material.dispose(); },
  _mats(){ const a=[]; if(this.main) a.push(this.main.material); if(this.parts) Object.values(this.parts).forEach(m=>a.push(m.material)); if(this.rig2) this.rig2.meshes.forEach(m=>a.push(m.material)); return a; },
  /* ---------- 그림 ---------- */
  setTex(p){
    if(this.rig2){ const r=this.rig2; Object.keys(r.p).forEach(k=>{ r.p[k].visible = (k==="shield") ? p===1 : k.slice(-1)===String(p); });
      r.p.shield.material.opacity=1; this.main.visible=false; this.tint=[1,1,1]; return; }
    const useParts = p===1 && !!this.parts;
    if(this.parts) Object.values(this.parts).forEach(m=>m.visible=useParts);
    const t = p===2 ? (this.texB||this.texA) : this.texA;
    this.main.visible = !useParts && !!t;
    if(t){ this.main.material.map=t; this.main.material.needsUpdate=true; }
    this.tint = (p===2 && !this.texB) ? [1,0.75,0.9] : [1,1,1];                // 2단계 그림이 없으면 색으로만 표시
  },
  _plane(cell, pivot){                                // 조각 한 칸 — 너비 asp, 높이 1, 기준점은 발밑 가운데(또는 pivot)
    const g=new THREE.PlaneGeometry(this.asp,1);
    g.translate(pivot ? -(pivot.u-0.5)*this.asp : 0, pivot ? 0.5-pivot.v : 0.5, 0);
    if(cell!=null){ const uv=g.attributes.uv, nc=this.cells||5; for(let i=0;i<uv.count;i++) uv.setX(i,(cell+uv.getX(i))/nc); }
    return g;
  },
  build(){
    if(this.root) return;
    if(!camera.parent) scene.add(camera);             // 카메라에 붙여 화면 위쪽에 둔다
    this.root=new THREE.Group(); this.root.visible=false; camera.add(this.root);
    const load=n=>{ if(!TrapArt.has(n)) return null; const t=TrapArt.tex[n]; if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding; return t; };
    const D=this.def, draw = p => D.id==="shield" ? this._canvasShield(p) : this._canvasKnight(p);
    this.texA = load(D.tex[0]) || draw(1);
    this.texB = load(D.tex[1]) || (TrapArt.has(D.tex[0]) ? null : draw(2));
    this.texP = D.parts ? load(D.parts) : null;
    this.cells=D.cells||5; this.rig2=null;
    const im=(this.texP||this.texA||{}).image; this.asp = (im && im.width && im.height) ? (this.texP ? im.width/this.cells : im.width)/im.height : 2/3;
    const mat=map=>new THREE.MeshBasicMaterial({map, transparent:true, alphaTest:.02, depthWrite:false, fog:false, toneMapped:false, side:THREE.DoubleSide});
    this.body=new THREE.Group(); this.root.add(this.body);                       // 몸 전체를 움직이는 틀
    this.main=new THREE.Mesh(this._plane(null), mat(this.texA)); this.main.renderOrder=1; this.body.add(this.main);
    if(this.texP && D.rig && D.rig.kind==="multi"){ // 두 번째 문지기 — 몸·머리·양팔·방패·견갑을 따로 그려 움직인다
      const R=D.rig, S=this.rig2={kind:"multi", meshes:[], p:{}}; this.asp=R.IW/R.IH;
      S.g=new THREE.Group(); this.body.add(S.g);                                  // 몸 전체 기울기·낮춤
      const mk=(k,pv,ro)=>{ const q=R.P[k], ax=q[0], ay=q[1], w=q[2], h=q[3], ox=q[4], oy=q[5], H=R.IH;
        const g=new THREE.PlaneGeometry(w/H, h/H), cx=ox+w/2, cy=oy+h/2, px=pv?pv[0]:cx, py=pv?pv[1]:cy;
        g.translate((cx-px)/H, -(cy-py)/H, 0);
        const uv=g.attributes.uv, u0=ax/R.AW, u1=(ax+w)/R.AW, v1=1-ay/R.AH, v0=1-(ay+h)/R.AH;
        uv.setXY(0,u0,v1); uv.setXY(1,u1,v1); uv.setXY(2,u0,v0); uv.setXY(3,u1,v0); uv.needsUpdate=true;
        const m=new THREE.Mesh(g, mat(this.texP)); m.renderOrder=ro; m.userData.noOutline=true;
        m.position.set((px-R.IW/2)/H, (H-py)/H, ro*0.0004); m.userData.bx=m.position.x; m.userData.by=m.position.y;
        S.g.add(m); S.meshes.push(m); S.p[k]=m; return m; };
      mk("body1",null,1); mk("head1",R.PV.head1,2); mk("armL1",R.PV.armL1,3); mk("shield",R.WRIST,4); mk("armR1",R.PV.armR1,5); mk("paul1",null,6);
      mk("body2",null,1); mk("head2",R.PV.head2,2); mk("armR2",R.PV.armR2,4); mk("armL2",R.PV.armL2,5); mk("paul2",null,6);
    }
    else if(this.texP){
      const B=BOSS, P5=this.parts={};
      P5.body   =new THREE.Mesh(this._plane(0), mat(this.texP)); P5.body.renderOrder=1;
      P5.spear  =new THREE.Mesh(this._plane(1), mat(this.texP)); P5.spear.renderOrder=2;
      P5.forearm=new THREE.Mesh(this._plane(2,B.ELBOW), mat(this.texP)); P5.forearm.renderOrder=3;
      P5.forearm.position.set((B.ELBOW.u-0.5)*this.asp, B.ELBOW.v, 0);
      P5.fist   =new THREE.Mesh(this._plane(3), mat(this.texP)); P5.fist.renderOrder=4;
      P5.pad    =new THREE.Mesh(this._plane(4), mat(this.texP)); P5.pad.renderOrder=5;
      Object.values(P5).forEach(m=>{ m.userData.noOutline=true; this.body.add(m); });
    }
    this.main.userData.noOutline=true;
    this.eye=new THREE.Mesh(new THREE.PlaneGeometry(0.17,0.075), new THREE.MeshBasicMaterial({map:Hazards._glowTex("white")||null,
      color:0xb070ff, transparent:true, opacity:.4, depthWrite:false, fog:false, blending:THREE.AdditiveBlending}));
    this.eye.userData.noOutline=true; this.eye.renderOrder=6; this.root.add(this.eye);
    if(!this.darkEl){
      const el=document.createElement("div"); el.id="bossDark";
      el.style.cssText="position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;"+
        "background:radial-gradient(ellipse at 50% 62%, rgba(8,3,20,0) 26%, rgba(8,3,20,.55) 58%, rgba(8,3,20,.9) 100%)";
      const cv=document.getElementById("c");                 // 게임 화면 바로 위 · 질문판과 점수판 아래 (글자는 가리지 않는다)
      if(cv && cv.parentNode) cv.parentNode.insertBefore(el, cv.nextSibling); else document.body.appendChild(el);
      this.darkEl=el;
    }
    if(!this.flashEl){
      const f=document.createElement("div"); f.id="bossFlash";
      f.style.cssText="position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 30%, rgba(255,190,240,.95), rgba(255,90,190,.55) 45%, rgba(120,20,90,0) 80%)";
      const cv=document.getElementById("c"); if(cv && cv.parentNode) cv.parentNode.insertBefore(f, cv.nextSibling); else if(document.body.appendChild) document.body.appendChild(f);
      this.flashEl=f;
    }
  },
  _canvasKnight(phase){                               // 임시 기사 — 그림이 없을 때
    try{
      const W=256, H=384, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
      const out="#120c24", stone=phase===2?"#3a2c5c":"#2c2f58", cry=phase===2?"#ff7ac8":"#a98bff", eye=phase===2?"#ffe0f4":"#cdb6ff";
      x.lineJoin="round"; x.lineWidth=6; x.strokeStyle=out;
      const poly=(pts,fill)=>{ x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=fill; x.fill(); x.stroke(); };
      poly([[58,318],[198,318],[176,352],[128,376],[82,352]], "#23264a");
      poly([[70,318],[92,300],[164,300],[186,318]], "#34386a");
      poly([[96,300],[88,190],[168,190],[160,300]], stone);
      poly([[80,196],[92,132],[164,132],[176,196],[128,214]], stone);
      poly([[112,150],[128,138],[144,150],[128,188]], cry);
      poly([[56,150],[92,124],[100,164],[70,178]], cry); poly([[200,150],[164,124],[156,164],[186,178]], cry);
      poly([[98,128],[100,76],[128,62],[156,76],[158,128]], stone);
      poly([[120,66],[128,16],[136,66]], cry);
      x.fillStyle="#07050f"; x.fillRect(104,96,48,12);
      x.fillStyle=eye; x.shadowColor=eye; x.shadowBlur=10; x.fillRect(110,99,10,6); x.fillRect(136,99,10,6); x.shadowBlur=0;
      x.lineWidth=7; x.beginPath(); x.moveTo(210,340); x.lineTo(210,70); x.stroke();
      x.lineWidth=6; poly([[210,24],[222,74],[210,86],[198,74]], cry);
      return new THREE.CanvasTexture(c);
    }catch(e){ return null; }
  },
  _canvasShield(phase){                              // 임시 방패의 문지기 — 그림이 오기 전까지
    try{
      const W=256, H=384, c=document.createElement("canvas"); c.width=W; c.height=H; const x=c.getContext("2d");
      const out="#0c1424", stone=phase===2?"#2c4a58":"#2c3558", cry=phase===2?"#9ffcff":"#48e8e0", gold="#c9a85a";
      x.lineJoin="round"; x.lineWidth=6; x.strokeStyle=out;
      const poly=(pts,fill)=>{ x.beginPath(); pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.closePath(); x.fillStyle=fill; x.fill(); x.stroke(); };
      poly([[40,318],[216,318],[190,352],[128,378],[66,352]], "#23264a");
      poly([[86,300],[76,196],[180,196],[170,300]], stone);
      poly([[70,200],[84,136],[172,136],[186,200],[128,218]], stone);
      poly([[100,132],[102,82],[128,66],[154,82],[156,132]], stone); poly([[118,70],[128,30],[138,70]], gold);
      x.fillStyle="#05080f"; x.fillRect(106,98,44,12); x.fillStyle=cry; x.fillRect(112,101,9,6); x.fillRect(135,101,9,6);
      if(phase===1){                                   // 1단계: 돌 껍질의 거대한 탑 방패
        poly([[22,130],[112,122],[116,312],[26,306]], "#3a4068"); x.strokeStyle=gold; x.lineWidth=4; x.strokeRect(36,142,66,152);
        x.strokeStyle=out; x.lineWidth=6; poly([[68,190],[80,170],[92,190],[80,210]], cry);
      } else {                                         // 2단계: 껍질이 깨지고 드러난 청록 수정 방패 — 높이 치켜듦
        poly([[150,60],[236,70],[232,230],[192,262],[150,224]], "#1f6f78"); x.strokeStyle=cry; x.lineWidth=5;
        [[160,80],[226,90],[222,220],[192,248],[160,214]].forEach((p,i,arr)=>{ const q=arr[(i+1)%arr.length]; x.beginPath(); x.moveTo(p[0],p[1]); x.lineTo(q[0],q[1]); x.stroke(); });
        x.strokeStyle=out; x.lineWidth=6; poly([[236,70],[252,52],[244,96]], cry); poly([[150,60],[138,40],[160,70]], cry); poly([[192,262],[192,292],[204,258]], cry);
        x.strokeStyle=cry; x.lineWidth=3; [[100,150,118,200],[150,170,136,230],[96,240,110,290]].forEach(l=>{ x.beginPath(); x.moveTo(l[0],l[1]); x.lineTo(l[2],l[3]); x.stroke(); });
      }
      return new THREE.CanvasTexture(c);
    }catch(e){ return null; }
  },
  arrow(){                                            // 빛 화살 — 화면 아래에서 기사 가슴으로
    if(!this.root) return;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(0.05,0.16), new THREE.MeshBasicMaterial({map:Hazards._glowTex("white")||null,
      color:0xfff0d0, transparent:true, depthWrite:false, fog:false, blending:THREE.AdditiveBlending}));
    m.userData.noOutline=true; m.renderOrder=8; this.root.add(m);
    this.fx.push({m, t:0, life:0.34, kind:"arrow"});
    try{ SFX.tone(660,.16,"triangle",.05,990); }catch(e){}
  },
  _shieldUp(){ return !!(this.def.shieldBox && this.phase===1); },
  _target(){                                        // 빛 화살이 꽂힐 곳 — 방패가 있으면 방패, 아니면 가슴
    const b=this.body, sb=this.def.shieldBox;
    if(this._shieldUp()){ const q=this._shieldPt("SC"); if(q) return [b.position.x+q[0]*b.scale.x, b.position.y+q[1]*b.scale.y];
      return [b.position.x+((sb[0]+sb[2])/2-0.5)*this.asp*b.scale.x, b.position.y+((sb[1]+sb[3])/2)*b.scale.y]; }
    const cp=(this.phase===2&&this.def.chestP)||null;
    return cp ? [b.position.x+(cp[0]-0.5)*this.asp*b.scale.x, b.position.y+cp[1]*b.scale.y] : [b.position.x, b.position.y+0.6*b.scale.y];
  },
  _impact(){
    const rageAt=this.def.rageAt||BOSS.RAGE_AT, rage = this.phase===1 && this.hp<=rageAt && this.hp>0;
    if(this.hp<=0){ this.die(); return; }
    const tg=this._target();
    if(this._shieldUp()){                            // 방패가 받아 낸다 — 팅! 청록 불꽃, 방패에 금이 점점 번진다
      this.pose("guard",0.35); this.flashT=0.18; this.flashCol=[1.2,1.6,1.6]; this.jolt=0.22;
      G.shake=Math.max(G.shake||0,.12);
      try{ SFX.tone(1320,.09,"square",.035,1760); SFX.tone(660,.14,"triangle",.03); }catch(e){}
      this.shards(7, 0x7ff8f0, false, tg); this.shards(2, 0, true, tg);
      this.crackLv=Math.min(1,(this.max-this.hp)/(this.max-rageAt)); this._drawCrack();
      if(rage){ this.shieldBreak(); this.transform(); }
      return;
    }
    if(!this.seq) this.pose("hurt",0.4);
    if(this.rig2 && this.rig2.kind==="multi" && !this.sseq) this._move(this._MV.knock);
    this.jolt=0.3;
    this.flashT=0.25; this.flashCol=[1.6,1.6,1.6];
    G.shake=Math.max(G.shake||0,.16);
    try{ SFX.tone(180,.18,"square",.04,120); }catch(e){}
    this.shards(6, 0, true, tg); this.shards(3, this.def.id==="shield"?0x5ff0e8:0xb48cff, false, tg);
    if(rage) this.transform();                       // 반피 — 2단계로 변신 (연출)
  },
  /* 방패 금 — 맞을수록 금이 늘어난다 (그림 위에 겹쳐 그림, 방패 자리에만) */
  _drawCrack(){
    const sb=this.def.shieldBox; if(!sb || !this.body) return;
    if(!this.crack){
      const c=document.createElement("canvas"); c.width=256; c.height=384; this.crackCv=c;
      this.crackTex=new THREE.CanvasTexture(c);
      this.crack=new THREE.Mesh(new THREE.PlaneGeometry(1,1), new THREE.MeshBasicMaterial({map:this.crackTex, transparent:true, depthWrite:false, fog:false, toneMapped:false}));
      this.crack.userData.noOutline=true; this.crack.renderOrder=5; (this.rig2 ? (this.rig2.p ? this.rig2.p.shield : this.rig2.shield) : this.body).add(this.crack);   // 조각이 있으면 방패를 따라 움직인다
      this.crackSeed=[]; for(let i=0;i<9;i++){ const pts=[[0.5,0.45]]; let x=0.5,y=0.45,a=Math.random()*Math.PI*2;
        for(let k=0;k<6;k++){ a+=(Math.random()-.5)*1.1; x+=Math.cos(a)*0.09; y+=Math.sin(a)*0.07; pts.push([x,y]); } this.crackSeed.push(pts); }
    }
    const w=(sb[2]-sb[0])*this.asp, h=(sb[3]-sb[1]);
    if(this.rig2 && this.rig2.kind==="multi"){ const R=this.def.rig, F=R.FACE, H=R.IH;
      this.crack.scale.set((F[2]-F[0])/H,(F[3]-F[1])/H,1); this.crack.position.set(((F[0]+F[2])/2-R.WRIST[0])/H, -((F[1]+F[3])/2-R.WRIST[1])/H, 0.004); }
    else { this.crack.scale.set(w,h,1); this.crack.position.set(((sb[0]+sb[2])/2-0.5)*this.asp, (sb[1]+sb[3])/2, 0.004); }
    const x=this.crackCv.getContext("2d"), W=256, H=384; x.clearRect(0,0,W,H);
    const lines=Math.ceil(this.crackLv*this.crackSeed.length);
    x.lineCap="round"; x.lineJoin="round";
    for(let i=0;i<lines;i++){ const pts=this.crackSeed[i], seg=Math.max(2,Math.ceil(pts.length*Math.min(1,this.crackLv*1.4)));
      [[26,"rgba(72,232,224,.35)"],[11,"rgba(170,255,250,.95)"],[4,"rgba(20,30,50,.9)"]].forEach(([lw,col])=>{
        x.strokeStyle=col; x.lineWidth=lw; x.beginPath(); pts.slice(0,seg).forEach((p,k)=>{ const px=p[0]*W, py=(1-p[1])*H; k?x.lineTo(px,py):x.moveTo(px,py); }); x.stroke(); }); }
    this.crackTex.needsUpdate=true; this.crack.visible=this.crackLv>0;
  },
  /* 방패가 깨진다 — 방패 자리에서 돌과 청록 수정이 크게 터져 나간다 (이어서 변신) */
  shieldBreak(){
    const tg=this._target();
    try{ SFX.crash(); SFX.tone(1500,.25,"square",.05,300); }catch(e){}
    this.shards(26, 0, true, tg); this.shards(26, 0x7ff8f0, false, tg);
    G.shake=Math.max(G.shake||0,.8);
  },
  /* 변신 — 1.8초 동안 세상이 느려진다. 떨림(0.6초) → 번쩍! 그림이 바뀌고 충격파 → 몸이 부풀며 포효(1.2초) */
  transform(){
    this.phase=2; this.seq=null; this.sseq=null; this.armA=0; this.transT=1.8; this.transSwapped=false;
    G.hitStop=Math.max(G.hitStop||0, 1.8); this.darkT=Math.max(this.darkT,2.1);
    try{ SFX.tone(45,0.7,"sawtooth",.06,140); }catch(e){}
  },
  _transformTick(dt){
    if(!(this.transT>0)) return 1;
    const before=this.transT; this.transT-=dt;
    if(this.transT>1.2){                              // 떨림 — 하얗게 깜빡이며 점점 세게
      const k=(1.8-this.transT)/0.6; this.flashT=0.06*(Math.sin(this.t*40)>0?1:0); this.flashCol=[1.5+k*0.3,1.4,1.6];
      this.body.rotation.z=Math.sin(this.t*55)*0.05*k; G.shake=Math.max(G.shake||0,0.15+0.25*k);
    }
    if(before>1.2 && this.transT<=1.2 && !this.transSwapped){   // 번쩍! — 그림이 바뀐다
      this.transSwapped=true; this.setTex(2); if(this.crack) this.crack.visible=false; this.flashT=0.8; this.flashCol = this.def.id==="shield" ? [1.1,1.8,1.8] : [1.8,1.1,1.7];
      if(this.flashEl){ this.flashEl.style.transition="none"; this.flashEl.style.opacity="0.85"; void this.flashEl.offsetWidth; this.flashEl.style.transition="opacity .7s"; this.flashEl.style.opacity="0"; }
      G.shake=Math.max(G.shake||0,.9);
      try{ SFX.crash(); SFX.tone(60,1.2,"sawtooth",.08,30); SFX.tone(220,.9,"square",.035,880); }catch(e){}
      this.shards(14, 0, true); this.shards(22, this.def.id==="shield" ? 0x5ff0e8 : 0xff6fb5); this._ring(); this.pose("curse",1.2);
      if(this.rig2 && this.rig2.kind==="multi") this._move(this._MV.roar, [], false, true);   // 방패를 잃고 양팔을 벌려 포효
    }
    if(this.transT<=1.2 && this.transT>0){            // 부풀며 포효
      const p=(1.2-this.transT)/1.2; return 1+0.16*Math.sin(p*Math.PI);
    }
    return 1;
  },
  die(){                                             // 쓰러짐 — 갑옷이 부서지며 떨어진다
    this.deadT=1.8; this.flashT=0.5; this.flashCol=[1.6,1.6,1.6]; this.seq=null;
    G.shake=Math.max(G.shake||0,.9);
    try{ SFX.crash(); SFX.tone(90,1.0,"sawtooth",.06,40); }catch(e){}
    this.shards(44, 0, true); this.shards(14, 0xb48cff);
    try{ confetti(); }catch(e){}
  },
  shards(n,col,stone,at){                            // 조각이 튀어나간다 (루트 기준 좌표, at=[x,y] 이면 그 자리에서)
    for(let i=0;i<n;i++){
      const m=new THREE.Mesh(new THREE.PlaneGeometry(0.03+Math.random()*0.03,0.05+Math.random()*0.05), new THREE.MeshBasicMaterial({
        color: stone ? [0x3a3b62,0x4b4c78,0x2c2d52][i%3] : col, transparent:true, depthWrite:false, fog:false,
        blending: stone ? THREE.NormalBlending : THREE.AdditiveBlending}));
      m.userData.noOutline=true; m.renderOrder=8;
      if(at) m.position.set(at[0]+(Math.random()-.5)*0.12, at[1]+(Math.random()-.5)*0.15, 0.02);
      else m.position.set((Math.random()-.5)*0.3, 0.35+Math.random()*0.4, 0.02);
      this.root.add(m);
      const a=Math.random()*Math.PI*2, sp=0.4+Math.random()*0.9;
      this.fx.push({m, t:0, life:0.8+Math.random()*0.6, kind:"shard", vx:Math.cos(a)*sp, vy:Math.sin(a)*sp+0.3, vr:(Math.random()-.5)*12});
    }
  },
  /* ---------- 두 번째 문지기 방패 동작 ----------
     키프레임 [시간, 각도(도, +는 반시계), 들림(키 비율)] 사이를 부드럽게 잇는다.
     1단계: 탑실드를 손으로 짚은 채 팔꿈치를 축으로 — 옆으로 밀어치기 / 들었다가 바닥에 쿵
     2단계: 수정 방패를 든 팔을 어깨를 축으로 — 크게 휘두르기 / 치켜들었다가 내리찍기 */
  _p2art(){ return this.phase===2 && this.transSwapped; },
  /* 키프레임 [시간, 왼팔(방패 쪽), 오른팔, 머리, 몸 기울기(rad), 몸 낮춤, 이 구간의 움직임]
     팔 각도는 "바깥으로 들기"가 + (양쪽 같음) · 머리는 + 가 화면에서 반시계 */
  _MV:{
    bash:  [[0,0,0,0,0,0],[0.35,-10,4,4,-0.02,0.010,"io"],[0.5,40,-6,-5,0.035,0.004,"out"],[0.85,40,-6,-5,0.035,0.004,"io"],[1.5,0,0,0,0,0,"io"]],
    raise: [[0,0,0,0,0,0],[0.2,-4,4,2,0,0.015,"io"],[0.55,60,24,-7,-0.03,-0.01,"io"]],
    slam:  [[0,0,0,0,0,0],[0.1,-8,-12,7,0.02,0.03,"in"],[0.45,-8,-12,7,0.02,0.03,"io"],[1.1,0,0,0,0,0,"io"]],
    knock: [[0,0,0,0,0,0],[0.06,-5,3,-6,-0.015,0,"out"],[0.4,0,0,0,0,0,"io"]],
    pound: [[0,0,0,0,0,0],[0.4,4,80,-7,0.02,-0.012,"io"],[0.55,0,-30,9,0.03,0.04,"in"],[0.85,0,-30,9,0.03,0.04,"io"],[1.5,0,0,0,0,0,"io"]],
    roar:  [[0,0,0,0,0,0],[0.3,-5,-5,6,0,0.015,"io"],[0.6,40,40,-8,0,-0.012,"out"],[1.4,40,40,-8,0,-0.012,"io"],[2.0,0,0,0,0,0,"io"]],
    bash2: [[0,0,0,0,0,0],[0.3,-12,-4,5,-0.025,0.012,"io"],[0.45,50,-8,-6,0.045,0.004,"out"],[0.8,50,-8,-6,0.045,0.004,"io"],[1.4,0,0,0,0,0,"io"]],
    raise2:[[0,0,0,0,0,0],[0.2,-6,-6,3,0,0.02,"io"],[0.55,75,75,-10,0,-0.015,"io"]],
    slam2: [[0,0,0,0,0,0],[0.1,-25,-25,9,0,0.05,"in"],[0.45,-25,-25,9,0,0.05,"io"],[1.1,0,0,0,0,0,"io"]]
  },
  _mv(n){ return (this._p2art() && this._MV[n+"2"]) || this._MV[n]; },
  _move(keys, ev, hold, force){ if(!this.rig2 || this.deadT>0 || (this.transT>0 && !force)) return false;
    const c=this._swNow||[0,0,0,0,0]; keys=keys.map(k=>k.slice()); for(let i=1;i<6;i++) keys[0][i]=c[i-1];
    this.sseq={keys, ev:ev||[], t:0, hold:!!hold}; return true; },
  /* 방패의 한 점(SC 가운데 · SBOT 밑동)이 지금 몸 안에서 어디 있는지 — 몸 기준 좌표 */
  _shieldPt(key){
    const r=this.rig2, R=this.def.rig; if(!r || r.kind!=="multi" || !R[key]) return null;
    const sh=r.p.shield, H=R.IH, lx=(R[key][0]-R.WRIST[0])/H, ly=-(R[key][1]-R.WRIST[1])/H, a=sh.rotation.z;
    return [sh.position.x+lx*Math.cos(a)-ly*Math.sin(a), sh.position.y+lx*Math.sin(a)+ly*Math.cos(a)+r.g.position.y];
  },
  swing(dir){                                       // 휘두르기 — 1페이즈 방패 / 2페이즈 왼팔 후려치기 (충격파와 함께)
    if(!this.rig2 || (this.sseq && this.sseq.t<0.9)) return;
    this._move(this._mv("bash"), [[this._p2art()?0.45:0.5,()=>this._shieldHit(0.3,0.25)]]);
    try{ SFX.tone(200,.25,"sawtooth",.025,520); }catch(e){}
  },
  raise(){                                          // 쇠창살 — 1페이즈 방패를 번쩍 / 2페이즈 양주먹을 치켜든다 (내리찍기를 기다린다)
    if(!this.rig2 || (this.sseq && this.sseq.hold)) return;
    this._move(this._mv("raise"), [], true);
    try{ SFX.tone(110,.45,"triangle",.03,170); }catch(e){}
  },
  shieldSlam(){                                     // 쾅 — 쇠창살이 떨어지는 순간 (몸이 내려앉는다)
    if(!this.rig2 || (this.sseq && !this.sseq.hold && this.sseq.t<0.5)) return;
    this._move(this._mv("slam"), [[0.10,()=>this._shieldHit(0.5,0.4)]]);
  },
  _shieldHit(shake, big){                            // 방패 밑동(2페이즈는 주먹)이 닿는 순간 — 청록 불꽃과 돌 부스러기
    G.shake=Math.max(G.shake||0, shake); this.flashT=Math.max(this.flashT||0,0.15); this.flashCol=[1.15,1.5,1.5];
    const b=this.body, R=this.def.rig;
    let q = this._p2art() ? null : this._shieldPt("SBOT");
    if(!q){ const arm=this.rig2.p.armL2, a=arm.rotation.z, lx=-0.10, ly=-0.01;          // 2페이즈 — 왼주먹 자리
      q=[arm.position.x+lx*Math.cos(a)-ly*Math.sin(a), arm.position.y+lx*Math.sin(a)+ly*Math.cos(a)+this.rig2.g.position.y]; }
    const at=[b.position.x+q[0]*b.scale.x, b.position.y+q[1]*b.scale.y];
    this.shards(Math.round(10*big+4), 0x7ff8f0, false, at); this.shards(Math.round(6*big+2), 0, true, at);
    try{ SFX.tone(70,.3,"square",.05,40); SFX.tone(900,.12,"triangle",.03,1400); }catch(e){}
  },
  _srig(dt){
    const r=this.rig2; if(!r) return;
    const R=this.def.rig, E={io:u=>u*u*(3-2*u), in:u=>u*u*u, out:u=>1-Math.pow(1-u,3)}, D2R=Math.PI/180;
    let v=[0,0,0,0,0];
    const q=this.sseq;
    if(q){
      const before=q.t; q.t+=dt; const K=q.keys, T=K[K.length-1][0];
      q.ev.forEach(e=>{ if(before<e[0] && q.t>=e[0]) try{ e[1](); }catch(err){} });
      if(q.t>=T){ v=K[K.length-1].slice(1,6);
        if(q.hold){ v[0]+=Math.sin(this.t*55)*0.6; v[1]+=Math.sin(this.t*51)*0.6; if(q.t>T+1.8) this._move([[0,0,0,0,0,0],[0.9,0,0,0,0,0,"io"]]); }   // 내리찍기가 안 오면 천천히 내린다
        else this.sseq=null; }
      else { let j=0; while(j<K.length-2 && q.t>K[j+1][0]) j++;
        const k0=K[j], k1=K[j+1], u=Math.min(1,Math.max(0,(q.t-k0[0])/Math.max(1e-4,k1[0]-k0[0]))), e=(E[k1[6]]||E.io)(u);
        for(let i=0;i<5;i++) v[i]=k0[i+1]+(k1[i+1]-k0[i+1])*e; }
    }
    this._swNow=v.slice();
    const p2=this._p2art(), s=p2?"2":"1", t=this.t;
    let aL=v[0]+Math.sin(t*1.2)*(p2?2.5:1), aR=v[1]+Math.sin(t*1.1+1)*(p2?3:1.5), hd=v[2]+Math.sin(t*0.7)*1.5;    // 숨 쉬듯 조금씩
    if(this.jolt>0){ this.jolt-=dt; const j=this.jolt, w=Math.sin(j*70)*Math.min(1,j*5); aL+=w*(p2?4:2); aR+=w*1.5; hd+=w*3; }   // 맞으면 움찔
    const armL=r.p["armL"+s], armR=r.p["armR"+s], head=r.p["head"+s], sh=r.p.shield;
    armL.rotation.z=-aL*D2R; armR.rotation.z=aR*D2R; head.rotation.z=hd*D2R;
    head.position.x=head.userData.bx; head.position.y=head.userData.by;
    if(!p2){                                          // 방패(+주먹)는 손목을 따라가고, 팔 각도의 일부만 기운다
      const H=R.IH, wx=(R.WRIST[0]-R.PV.armL1[0])/H, wy=-(R.WRIST[1]-R.PV.armL1[1])/H, a=-aL*D2R;
      sh.position.x=sh.userData.bx+(wx*Math.cos(a)-wy*Math.sin(a))-wx; sh.position.y=sh.userData.by+(wx*Math.sin(a)+wy*Math.cos(a))-wy;
      sh.rotation.z=a*R.SK;
      if(this.phase===2 && this.transT>1.2){          // 변신 직전 — 깨진 방패가 손에서 떨어진다
        const k=Math.min(1,(1.8-this.transT)/0.6); sh.position.y-=k*k*0.35; sh.position.x-=k*0.04; sh.rotation.z+=k*0.7; sh.material.opacity=1-k*0.5; }
    }
    if(this.deadT>0){                                 // 쓰러짐 — 투구·팔이 따로 무너진다
      const p=1-Math.max(0,this.deadT)/1.8;
      head.position.y-=p*p*0.3; head.position.x+=p*0.05; head.rotation.z+=p*1.4;
      armL.rotation.z-=p*0.8; armR.rotation.z+=p*0.8;
    }
    r.g.rotation.z=v[3]; r.g.position.y=-v[4];
  },
  /* 팔 — 팔뚝은 팔꿈치에서 꺾이고, 창과 주먹은 기울지 않은 채 손목을 따라간다 */
  _arm(dt){
    const rig = !!(this.parts && this.parts.forearm.visible);
    let target = Math.sin(this.t*1.6)*1.2;             // 숨 쉬듯 아주 조금
    const q=this.seq;
    if(q && q.kind==="slam"){
      q.t+=dt; const t=q.t, E=v=>v*v*(3-2*v);
      if(t<0.5) target=BOSS.LIFT*E(t/0.5);
      else if(t<0.8) target=BOSS.LIFT+(Math.sin(t*90)>0?2:-2);
      else if(t<0.88) target=BOSS.LIFT+(6-BOSS.LIFT)*((t-0.8)/0.08);
      else if(t<1.25) target=6*(1-E((t-0.88)/0.37));
      else { target=0; this.seq=null; }
      if(t>=0.86 && !q.fired){ q.fired=true; this._slamImpact(q.s); }
      if(!rig && t<0.8) this.pose("windup",0.2);          // 조각 그림이 없으면(2단계) 몸 전체로 들었다가 찍는다
      this.armA = target;
    } else {
      if(this.armT>0){ this.armT-=dt; target=BOSS.LIFT*0.75; }                 // 파편 비 — 창을 치켜듦
      this.armA += (target-this.armA)*Math.min(1,dt*(this.armT>0?9:5));
    }
    if(!rig) return;
    const B=BOSS, a=this.armA*Math.PI/180, P5=this.parts;
    P5.forearm.rotation.z=a;
    const ex=(B.ELBOW.u-0.5)*this.asp, ey=B.ELBOW.v, wx=(B.WRIST.u-0.5)*this.asp-ex, wy=B.WRIST.v-ey;
    const dx=wx*Math.cos(a)-wy*Math.sin(a)-wx, dy=wx*Math.sin(a)+wy*Math.cos(a)-wy;
    P5.spear.position.set(dx,dy,0); P5.fist.position.set(dx,dy,0);
  },
  update(dt){
    if(!this.root) return;
    if(!this.active && G.curseT>0) G.curseT=0;                // 문지기가 쓰러지면 저주도 풀린다
    this._curseFx(dt);
    const show = G.running && (this.active || this.deadT>0 || this.fx.length>0);
    if(!G.running && this.darkEl) this.darkEl.style.opacity="0";
    this.root.visible = show;
    if(!show) return;
    this.t+=dt;
    // 발(돌섬 끝)은 길이 끝나는 지평선, 머리는 화면 맨 위 근처 — 질문판이 몸 가운데를 가려도 얼굴은 보인다
    const D=BOSS.DIST, hv=Math.tan((camera.fov||60)*Math.PI/360)*D;
    const pitch=Math.atan2(Math.max(0,camera.position.y-2.2), Math.max(1,VIEW.camZ+20));
    const feet=Math.min(hv*0.2, D*Math.tan(pitch));
    let S=Math.max(hv*0.5, hv*0.93-feet);
    if(this.enterT>0) this.enterT=Math.max(0,this.enterT-dt);
    const k=1-this.enterT/1.6, e=k*k*(3-2*k);
    const bob=Math.sin(this.t*1.1)*0.012*S;
    this.root.position.set(0, feet + bob - (1-e)*hv*0.8, -D);
    this.root.scale.setScalar(S);
    if(this.poseT>0){ this.poseT-=dt; if(this.poseT<=0) this.poseName="idle"; }
    const b=this.body;
    if(this.active) Wind.next=Math.max(Wind.next,4);           // 보스전에는 저절로 부는 돌풍을 막는다
    this._events();
    this._arm(dt); this._srig(dt);
    const mats=this._mats(), tint=this.tint||[1,1,1];
    if(this.deadT<=0){
      // 자세: [높이, 기울기, 크기, 눈빛] — 조각 그림이 있으면 몸은 덜 움직이고 팔이 움직인다
      const soft = ((this.parts && this.parts.forearm.visible) || this.rig2) ? 0.4 : 1;
      const PO={idle:[0,0,1,0], windup:[0.03*soft,-0.04*soft,1+0.03*soft,0.7], slam:[-0.035,0.025*soft,1.05,1], attack:[-0.02*soft,0.03*soft,1+0.05*soft,0.5],
                hurt:[0,0,1,0.2], stomp:[-0.06,0,1.05,0.8], curse:[0.012,0,1.03,1.4], guard:[-0.01,0.035,1.02,0.4]}[this.poseName]||[0,0,1,0];
      const breathe=Math.sin(this.t*1.6)*0.008;
      const rz = this.poseName==="hurt" ? Math.sin(this.t*45)*0.04 : PO[1]+Math.sin(this.t*0.8)*0.01;
      if(!(this.transT>1.2)) b.rotation.z += (rz - b.rotation.z)*Math.min(1,dt*10);
      const pump = this._transformTick(dt);
      const sc = (PO[2] + breathe + (this.rageT>0 ? Math.sin(this.rageT*30)*0.03 : 0)) * pump;
      b.scale.set(sc, sc, 1); b.position.y += (PO[0] - b.position.y)*Math.min(1,dt*(this.poseName==="slam"||this.poseName==="stomp"?22:8));
      if(this.rageT>0) this.rageT-=dt;
      if(this.eye){
        const ep=this.def.eyeP ? this.def.eyeP[(this.phase===2&&this.transSwapped)?1:0] : null;   // 그림마다 눈 자리가 다르다
        this.eye.position.set(b.position.x+(ep?(ep[0]-0.5)*this.asp*b.scale.x:0), b.position.y+(ep?ep[1]:(this.def.eyeV||BOSS.EYE_V))*b.scale.y, 0.02);
        if(this.tellT>0) this.tellT-=dt;
        const tl = this.tellT>0 ? Math.min(1,this.tellT*2.5) : 0;            // 기술 예고 — 그 기술 색으로 눈이 크게 빛난다
        this.eye.material.color.setHex(tl>0 ? this.tellCol : this.def.eye[this.phase===2?1:0]);
        const glow = 0.35+0.2*Math.sin(this.t*3.2) + PO[3]*0.6 + tl*(0.7+0.3*Math.sin(this.t*24));
        this.eye.material.opacity=Math.min(1,glow); this.eye.scale.setScalar(1+PO[3]*0.9+tl*1.6);
        this.eye.visible=true;
      }
      mats.forEach(m=>m.opacity=1);
    } else {                                          // 쓰러지는 중
      this.deadT-=dt; const p=1-Math.max(0,this.deadT)/1.8;
      b.rotation.z=Math.sin(this.t*30)*0.05*(1-p) + p*0.25; b.position.y=-p*p*0.6;
      mats.forEach(m=>m.opacity=Math.max(0,1-p*1.2));
      if(this.eye) this.eye.visible=false;
    }
    // 번쩍임 — 그림 색을 잠깐 밝게 (조각 모두 함께)
    let f=0, fc=this.flashCol||[1.5,1.5,1.5];
    if(this.flashT>0){ this.flashT-=dt; f=Math.min(1,this.flashT*3); }
    else if(this.poseName==="attack" && !(this.parts && this.parts.forearm.visible) && !this.rig2) { f=0.25; fc=[1.3,1.2,1.5]; }
    mats.forEach(m=>m.color.setRGB(tint[0]*(1+(fc[0]-1)*f), tint[1]*(1+(fc[1]-1)*f), tint[2]*(1+(fc[2]-1)*f)));
    for(let i=this.wfx.length-1;i>=0;i--){            // 충격파 (발 구르기)
      const w=this.wfx[i]; w.t+=dt; const p=Math.min(1,w.t/w.life);
      w.m.position.z=w.z0+(P.z+6-w.z0)*p; w.m.material.opacity=0.9*(1-p*0.6); w.m.scale.y=1+p*1.5;
      if(p>=1){ this._drop(w.m); this.wfx.splice(i,1); }
    }
    if(this.darkEl){
      if(this.darkT>0) this.darkT-=dt;
      this.darkEl.style.opacity = this.darkT>0 ? String(Math.min(1,this.darkT*2)) : "0";
    }
    for(let i=this.fx.length-1;i>=0;i--){
      const q=this.fx[i]; q.t+=dt; const p=Math.min(1,q.t/q.life);
      if(q.kind==="arrow"){
        const y0=(-hv*0.9)/S, tg=this._target();
        q.m.position.set(tg[0]*p, y0+(tg[1]-y0)*p, 0.05); q.m.rotation.z=-Math.atan2(tg[0],tg[1]-y0)*0.6;
        if(p>=1){ this._drop(q.m); this.fx.splice(i,1); this._impact(); }
      } else if(q.kind==="shard"){
        q.m.position.x+=q.vx*dt; q.m.position.y+=q.vy*dt; q.vy-=1.2*dt; q.m.rotation.z+=q.vr*dt;
        q.m.material.opacity=1-p;
        if(p>=1){ this._drop(q.m); this.fx.splice(i,1); }
      } else if(q.kind==="ring"){
        const r=0.04+p*0.34; q.m.scale.set(r, r*0.28, 1);
        q.m.position.set(b.position.x+q.x*b.scale.x, b.position.y+q.y*b.scale.y, 0.03); q.m.material.opacity=0.9*(1-p);
        if(p>=1){ this._drop(q.m); this.fx.splice(i,1); }
      }
    }
  }
};


/* =====================================================================
   장 넘김 — 1장 끝 문지기를 쓰러뜨리면
   ① 함정·문제를 멈추고 문지기가 무너지는 걸 보여 준다
   ② 길 끝에 커다란 성문이 나타나고, 달리기가 빨라지며 쇠창살이 올라간다
   ③ 성문을 지나는 순간 하얗게 번쩍 — 그 사이 2장 바닥·장식·하늘로 바꿔 둔다
   ④ "2장 · 몰락한 수정 왕국" 제목을 보여 준 뒤 51단계 첫 문제
===================================================================== */
var Chapter = {
  on:false, t:0, gate:null, bars:null, phase:0,
  next(stage){ const zi=zoneIndex(stage), z=ZONES[zi];                      // 이 단계가 새 장의 첫 단계면 그 지대 번호
    return (z && z.ch && z.from===stage && zoneIndex(stage-1)!==zi) ? zi : null; },
  reset(){ this.on=false; this.phase=0; this.shook=false; G.chapterBreak=false; this._drop();
    const f=document.getElementById("chFlash"), c=document.getElementById("chTag");
    if(f){ f.style.transition="none"; f.style.opacity="0"; } if(c) c.classList.remove("on");
    const pc=document.getElementById("prompt"); if(pc) pc.style.visibility=""; },
  begin(zi){
    this.on=true; this.t=0; this.phase=0; this.zi=zi; this.sp0=G.groundSpeed||10; this.shook=false;
    G.chapterBreak=true; G.finishing=true; G.inv=99;
    G.nextQ=null; G.preHazQ=null; Hazards.clear(); Rocks.stop();
    G.sets.forEach(s=>{ s.judged=true; });
    const pc=document.getElementById("prompt"); if(pc) pc.style.visibility="hidden";   // 문제 카드는 잠시 숨긴다
  },
  _drop(){ if(this.gate){ scene.remove(this.gate); this.gate.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); }); }
    this.gate=null; this.bars=null; },
  _build(){
    const roadW=CFG.LANE_W*G.lanes, g=new THREE.Group();
    const za=(ZONES[this.zi]||{}).art, tA=TrapArt.tex["gate-"+za]||TrapArt.tex["gate-castle"], tB=TrapArt.tex["boss-gate-bars"];
    const aw=roadW*1.25, ah=aw*1.6; this.ah=ah;
    if(tA){ const geo=new THREE.PlaneGeometry(aw,ah); geo.translate(0,ah/2,0);
      g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tA, transparent:true, alphaTest:.3, side:THREE.DoubleSide}))); }
    else { const st=MAT(0x4a4668,.8);
      [-1,1].forEach(sd=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(roadW*0.14,ah*0.8,1.4),st); p.position.set(sd*(roadW*0.57),ah*0.4,0); g.add(p); });
      const top=new THREE.Mesh(new THREE.BoxGeometry(roadW*1.3,ah*0.14,1.4),st); top.position.y=ah*0.8; g.add(top); }
    let bars;
    if(tB){ const im=tB.image, r=(im&&im.width)?im.height/im.width:1.48, bw=roadW*0.98, bh=Math.min(bw*r, ah*0.62);
      const geo=new THREE.PlaneGeometry(bw,bh); geo.translate(0,bh/2,0);
      bars=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tB, transparent:true, alphaTest:.05, side:THREE.DoubleSide})); bars.position.z=0.2; }
    else { bars=new THREE.Group(); const iron=MAT(0x2c2f48,.5);
      for(let i=0;i<9;i++){ const b=new THREE.Mesh(new THREE.BoxGeometry(0.16,ah*0.55,0.16),iron); b.position.set((i-4)*roadW*0.11,ah*0.275,0.2); bars.add(b); } }
    g.add(bars); this.bars=bars;
    g.traverse(o=>{ o.userData.noOutline=true; });
    g.position.set(0,0,P.z-G.spawnDist*0.95); scene.add(g); this.gate=g;
    try{ SFX.tone(70,1.4,"sawtooth",.04,55); }catch(e){}
  },
  update(dt){
    if(!this.on) return;
    this.t+=dt; const T=this.t;
    Wind.next=Math.max(Wind.next||0,4);
    if(this.phase===0){                                   // 문지기가 무너지는 동안 그대로 달린다
      if(T>=1.2){ this.phase=1; this._build(); }
      return;
    }
    if(this.phase===1){                                   // 성문으로 돌진 — 바닥이 점점 빨라진다
      const k=Math.min(1,(T-1.2)/1.0);
      G.groundSpeed=this.sp0*(1+0.9*k);
      const g=this.gate; if(!g){ this.phase=2; this.t2=0; return; }
      g.position.z += G.groundSpeed*dt*1.15;
      const d=P.z-g.position.z;                           // 남은 거리
      if(this.bars){ const open=Math.min(1,Math.max(0,1-(d-6)/(G.spawnDist*0.45)));   // 가까워질수록 쇠창살이 올라간다
        this.bars.position.y=open*open*this.ah*0.75; }
      if(d<6 && !this.shook){ this.shook=true; G.shake=Math.max(G.shake||0,.35); try{ SFX.crash(); }catch(e){} }
      if(d<1.5 || T>9){ this.phase=2; this.t2=0;
        const f=document.getElementById("chFlash"); if(f){ f.style.transition="opacity .22s ease-in"; f.style.opacity="1"; }
        try{ SFX.tone(520,.9,"triangle",.06,1040); }catch(e){} }
      return;
    }
    if(this.phase===2){ this.t2+=dt;
      if(this.t2>=0.24){                                  // 하얀 화면 뒤에서 2장으로 바꾼다
        this.phase=3; this.t3=0;
        this._drop(); clearSets();
        G.stage++; applyZone(this.zi,false); zoneHeal(); try{ BGM.tune(); }catch(e){}
        G.groundSpeed=this.sp0; updateHUD();
        const z=ZONES[this.zi], c=document.getElementById("chTag");
        if(c){ c.innerHTML='<i>CHAPTER '+(z.ch||2)+'</i><b>'+(CH_TITLE[z.ch]||"")+'</b><span>'+z.name+'</span>'+(G.healTag?'<em>💗 이제부터 새 지대 두 곳마다 하트가 하나 차요</em>':''); G.healTag=false; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); }
        const f=document.getElementById("chFlash"); if(f){ f.style.transition="opacity .9s ease-out"; f.style.opacity="0"; }
        try{ confetti(); }catch(e){}
      }
      return;
    }
    if(this.phase===3){ this.t3+=dt;
      if(this.t3>=2.3){ const c=document.getElementById("chTag"); if(c) c.classList.remove("on"); }
      if(this.t3>=2.6){                                    // 51단계 첫 문제
        this.on=false; this.phase=0; G.chapterBreak=false; G.finishing=false; G.inv=1.0; this.shook=false;
        const pc=document.getElementById("prompt"); if(pc) pc.style.visibility="";
        Boss.check(); updateHUD(); spawnSet();
      }
    }
  }
};
try{ if(typeof Perf!=="undefined" && Perf.wrapHaz) Perf.wrapHaz(); }catch(e){}   /* (v753) 0-2g: ?perf 로 재는 중이면 진짜 함정에도 시간 재기 */
try{ HYMOD.ran("run"); }catch(e){}
