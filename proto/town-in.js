/* (v757) 🛋 집 안 · 가게 안 그림 — 사용자: 「집 꾸미는 거랑 싹 다 그래픽 업데이트 되는 거잖아 … 마이타운 이번에 A-Z까지 업데이트 해 보자」
   · 배경 = 밋밋한 한 색 → 부드러운 빛 + 방 밑 그늘 · 벽 위 = 마을 집과 같은 나무 테 · 구석·벽 밑 그늘 · 가구 발밑 그늘
   · 창밖 풍경(낮 = 언덕과 구름 / 밤 = 달과 별 · 겨울이면 눈 덮인 언덕) · 낮엔 바닥에 햇살 · 저녁·밤엔 방이 살짝 어두워지고 램프 둘레가 환함 · 거울에 비친 빛
   · 물건 자리·크기·막힘은 하나도 안 바뀜 · 끄기 ?in=0 */
const INN=(()=>{
  const off=()=>/[?&]in=0/.test(location.search);
  const T={}; const tex=(k,w,h,f)=>{ if(T[k]) return T[k]; const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return T[k]=t; };
  const winter=()=>{ try{ return hySeason()==="winter"; }catch(e){ return false; } };
  const dusk=()=>{ try{ const t=tod(); return t==="n"||t==="e"; }catch(e){ return false; } };
  const LAMP=/^(lamp|floorlamp|heartlamp|pumpkinlamp|kk_flamp|kk_lamp|candle|lantern|fireplace|kotatsu|neon|starlight|xmastree)/;
  const FLAT=/rug|carpet|mat$|partition|archway|stairs|cushion/;
  const ov=(t,o)=>new THREE.MeshBasicMaterial(Object.assign({map:t, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4}, o||{}));
  const quiet=m=>{ m.raycast=()=>{}; m.castShadow=false; m.receiveShadow=false; m.userData.noFade=1; m.userData.inn=1; return m; };
  /* 바닥 가장자리 그늘 */
  const floorAO=()=>tex("fao",256,256,(g,w,h)=>{ const e=(x0,y0,x1,y1,a)=>{ const q=g.createLinearGradient(x0,y0,x1,y1); q.addColorStop(0,"rgba(70,38,30,"+a+")"); q.addColorStop(.35,"rgba(70,38,30,"+a*.28+")"); q.addColorStop(1,"rgba(70,38,30,0)"); g.fillStyle=q; g.fillRect(0,0,w,h); }; e(0,0,46,0,.42); e(0,0,0,46,.42); e(w,0,w-30,0,.16); e(0,h,0,h-30,.16); });
  const wallAO=()=>tex("wao",128,256,(g,w,h)=>{ let q=g.createLinearGradient(0,h,0,h*.62); q.addColorStop(0,"rgba(70,38,30,.30)"); q.addColorStop(1,"rgba(70,38,30,0)"); g.fillStyle=q; g.fillRect(0,0,w,h); q=g.createLinearGradient(0,0,0,h*.2); q.addColorStop(0,"rgba(70,38,30,.22)"); q.addColorStop(1,"rgba(70,38,30,0)"); g.fillStyle=q; g.fillRect(0,0,w,h);
    [[0,w*.1],[w,w*.9]].forEach(([a,b])=>{ q=g.createLinearGradient(a,0,b,0); q.addColorStop(0,"rgba(70,38,30,.26)"); q.addColorStop(1,"rgba(70,38,30,0)"); g.fillStyle=q; g.fillRect(0,0,w,h); }); });
  const blob=()=>tex("blob",128,128,(g,w,h)=>{ g.filter="none"; const N=9; for(let i=0;i<N;i++){ const k=i/(N-1), p=4+k*22, r=26-k*8; g.fillStyle="rgba(60,30,28,.085)"; g.beginPath(); if(g.roundRect) g.roundRect(p,p,w-p*2,h-p*2,r); else g.rect(p,p,w-p*2,h-p*2); g.fill(); } });
  const glow=()=>tex("glow",128,128,(g,w,h)=>{ const q=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2); q.addColorStop(0,"rgba(255,214,130,.95)"); q.addColorStop(.35,"rgba(255,196,104,.42)"); q.addColorStop(1,"rgba(255,180,90,0)"); g.fillStyle=q; g.fillRect(0,0,w,h); });
  const beam=()=>tex("beam",128,128,(g,w,h)=>{ g.filter="none"; const p=14; for(let x=0;x<2;x++) for(let y=0;y<2;y++){ const s=(w-p*2-6)/2, X=p+x*(s+6), Y=p+y*(s+6); for(let i=0;i<5;i++){ g.fillStyle="rgba(255,236,176,.17)"; g.fillRect(X-4+i*2,Y-4+i*2,s+8-i*4,s+8-i*4); } } });
  /* 🪟 창밖 */
  const view=(night)=>tex("view"+(night?"n":"d")+(winter()?"w":""),128,136,(g,w,h)=>{ const W=winter(), q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,night?"#141c44":"#7cc4f0"); q.addColorStop(.7,night?"#33427c":"#d5effa"); g.fillStyle=q; g.fillRect(0,0,w,h);
    if(night){ g.fillStyle="#fff3c4"; g.beginPath(); g.arc(92,32,13,0,7); g.fill(); g.fillStyle="#18214d"; g.beginPath(); g.arc(86,28,11,0,7); g.fill(); for(let i=0;i<16;i++){ g.fillStyle=i%4?"rgba(255,255,255,.85)":"#ffe58a"; g.beginPath(); g.arc((i*37+9)%w,(i*23+7)%70,i%4?1.1:1.8,0,7); g.fill(); } } else { g.fillStyle="#ffffff"; [[26,30],[88,44]].forEach(([x,y])=>[[0,0,9],[10,-4,8],[19,0,8]].forEach(([a,b,r])=>{ g.beginPath(); g.arc(x+a,y+b,r,0,7); g.fill(); })); }
    const hl=(c,y,a)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(0,h); for(let x=0;x<=w;x+=8) g.lineTo(x,y+Math.sin(x/w*3.1+a)*9); g.lineTo(w,h); g.fill(); }; hl(night?(W?"#56689e":"#2b4a5a"):(W?"#dfe9f4":"#a4d68a"),92,.6); hl(night?(W?"#7284b8":"#243e4c"):(W?"#f3f8fd":"#86c46c"),106,3.4);
    [[20,104,13],[42,110,10],[108,108,15]].forEach(([x,y,r])=>{ g.fillStyle=night?"#1f3a44":"#3f8f55"; [0,1,2].forEach(i=>{ g.beginPath(); g.moveTo(x,y-r*1.9+i*r*.5); g.lineTo(x-r*(.45+i*.2),y-r*.8+i*r*.5); g.lineTo(x+r*(.45+i*.2),y-r*.8+i*r*.5); g.fill(); }); if(W){ g.fillStyle="#fff"; g.beginPath(); g.moveTo(x,y-r*1.9); g.lineTo(x-r*.28,y-r*1.25); g.lineTo(x+r*.28,y-r*1.25); g.fill(); } });
    if(W){ g.fillStyle="rgba(255,255,255,.9)"; for(let i=0;i<20;i++){ g.beginPath(); g.arc((i*53+11)%w,(i*31+5)%h,1.3+(i%3)*.4,0,7); g.fill(); } } });
  const mirr=()=>tex("mirr",64,64,(g,w,h)=>{ const q=g.createLinearGradient(0,0,w,h); q.addColorStop(0,"#eaf7ff"); q.addColorStop(.5,"#b9def2"); q.addColorStop(1,"#dcecf6"); g.fillStyle=q; g.fillRect(0,0,w,h); g.strokeStyle="rgba(255,255,255,.95)"; g.lineWidth=7; g.beginPath(); g.moveTo(12,46); g.lineTo(44,10); g.stroke(); g.lineWidth=3; g.beginPath(); g.moveTo(24,54); g.lineTo(54,20); g.stroke(); });
  /* 배경 — 가운데가 밝은 부드러운 빛 + 아주 옅은 무늬 */
  const BG={}; function bg(hex, night){ const k=hex+(night?"n":""); if(BG[k]) return BG[k]; const c=document.createElement("canvas"); c.width=256; c.height=384; const g=c.getContext("2d"), a=new THREE.Color(hex), b=a.clone().offsetHSL(.0,.04,-.10), d=a.clone().offsetHSL(0,0,.03); if(night){ [a,b,d].forEach((q,i)=>q.lerp(new THREE.Color(0x34327c),[.62,.78,.5][i])); }
    const q=g.createRadialGradient(128,170,20,128,190,260); q.addColorStop(0,"#"+d.getHexString()); q.addColorStop(.55,"#"+a.getHexString()); q.addColorStop(1,"#"+b.getHexString()); g.fillStyle=q; g.fillRect(0,0,256,384); g.fillStyle=night?"rgba(255,255,255,.05)":"rgba(255,255,255,.20)"; for(let y=0;y<9;y++) for(let x=0;x<6;x++){ const X=x*46+(y%2)*23+12, Y=y*46+14; g.beginPath(); g.arc(X,Y,3.2,0,7); g.fill(); }
    const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; return BG[k]=t; }
  const TIM=0xa9653f, PG=()=>T.pg||(T.pg=new THREE.PlaneGeometry(1,1));   /* 판 하나를 같이 씀 */
  /* 방 껍데기 — g = 방 묶음 · walls = [{g(벽 묶음 · 안쪽 +z)}] */
  function shell(g, N, H, WT, walls){ if(off()) return; g.children.filter(c=>c.userData.inn).forEach(c=>{ g.remove(c); });
    const f=quiet(new THREE.Mesh(PG(), ov(floorAO()))); f.rotation.x=-Math.PI/2; f.scale.set(N,N,1); f.position.set(N/2,.006,N/2); f.renderOrder=0; g.add(f);
    const s=quiet(new THREE.Mesh(PG(), new THREE.MeshBasicMaterial({map:blob(), transparent:true, depthWrite:false, opacity:.75}))); s.rotation.x=-Math.PI/2; s.scale.set(N*1.36,N*1.36,1); s.position.set(N/2+.25,-.62,N/2+.25); s.renderOrder=-1; g.add(s);
    walls.forEach(w=>{ const a=quiet(new THREE.Mesh(PG(), ov(wallAO()))); a.scale.set(N,H-.18,1); a.position.set(0,H/2+.09,WT/2+.004); w.add(a);
      const cap=new THREE.Mesh(new THREE.BoxGeometry(N+WT+.1,.16,WT+.16), M(TIM)); cap.position.set(0,H+.02,0); cap.castShadow=true; w.add(cap); const rl=new THREE.Mesh(new THREE.BoxGeometry(N,.05,.05), M(TIM)); rl.position.set(0,H-.16,WT/2+.02); w.add(rl);
      [-1,1].forEach(q=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(.13,H,.13), M(TIM)); p.position.set(q*(N/2+.0),H/2,WT/2+.01); p.castShadow=false; p.receiveShadow=true; w.add(p); }); }); }
  /* 놓은 물건 하나 — 발밑 그늘 · 창밖 · 램프 빛 · 거울 */
  function item(p){ if(off() || !p || !p.obj) return; try{ const id=p.id, o=p.obj, it=ITEMS[id]||{}; try{ yLin(o); }catch(e){}   /* 가구 색 = 적은 색 그대로 (물 빠진 듯 연하던 것 → KayKit 가구와 같은 진하기) */
    if(p.wall){ if(id==="window"){ const gl=o.children.find(m=>m.material && m.material.isMeshBasicMaterial); if(gl){ gl.material.dispose(); gl.material=new THREE.MeshBasicMaterial({color:0xffffff}); gl.visible=false; } const v=quiet(new THREE.Mesh(PG(), new THREE.MeshBasicMaterial({map:view(dusk())}))); v.scale.set(.72,.76,1); v.position.set(0,1.55,.054); v.userData.view=1; o.add(v);
          const b=quiet(new THREE.Mesh(PG(), ov(beam(),{blending:THREE.AdditiveBlending, opacity:.5}))); b.rotation.x=-Math.PI/2; b.scale.set(1.15,1.5,1); b.position.set(.42,.017,1.5); b.userData.beam=1; b.visible=!dusk(); o.add(b); }
      else if(id==="mirror"){ const m=o.children[1]; if(m){ m.material=new THREE.MeshBasicMaterial({map:mirr()}); } } return; }
    const sz=it.sz||[1,1]; if(!FLAT.test(id)){ const s=quiet(new THREE.Mesh(PG(), ov(blob(),{opacity:.8}))); s.rotation.x=-Math.PI/2; s.scale.set(sz[0]*1.12,sz[1]*1.12,1); s.position.set(0,.011,0); s.userData.sh=1; o.add(s); }
    if(LAMP.test(id)){ const bb=new THREE.Box3().setFromObject(o), top=Math.min(1.5,(bb.max.y-bb.min.y)*.82)||1; const q=quiet(new THREE.Mesh(PG(), ov(glow(),{blending:THREE.AdditiveBlending, opacity:.55}))); q.rotation.x=-Math.PI/2; q.scale.set(3.2,3.2,1); q.position.set(0,.02,0); q.userData.lampG=1; q.visible=dusk() && !p.off; o.add(q);
      const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, opacity:.6})); sp.scale.set(1.25,1.25,1); sp.position.set(0,top,0); sp.raycast=()=>{}; sp.userData.lampG=1; sp.userData.inn=1; sp.visible=dusk() && !p.off; o.add(sp); }
  }catch(e){ console.warn("INN item", p && p.id, e); } }
  /* 낮 ↔ 밤이 바뀌거나 램프를 끄고 켤 때 */
  function sync(){ if(off()) return; const n=dusk(); try{ wplaced.forEach(p=>p.obj.traverse(m=>{ if(m.userData.view){ const t=view(n); if(m.material.map!==t){ m.material.map=t; m.material.needsUpdate=true; } } if(m.userData.beam) m.visible=!n; })); placed.forEach(p=>p.obj.traverse(m=>{ if(m.userData.lampG) m.visible=n && !p.off; })); dirty=true; }catch(e){} }
  /* 집 안 · 가게 안 빛 (envApply 가 부름) — 저녁·밤엔 조금 어둡고 따뜻하게 */
  function env(sky, inShop){ if(off()) return false; const n=dusk() && !inShop; scene.background=bg(sky, n); hemiL.intensity=n?.5:.72; sun.color.setHex(n?0xffc48a:0xffe8c8); sun.intensity=n?.5:.85; sync(); return true; }
  return {off, shell, item, sync, env, bg, dusk, view};
})();
window.INN=INN;
